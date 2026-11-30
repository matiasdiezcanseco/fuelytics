import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { useSQLiteContext } from "expo-sqlite";
import {
  countBackupRecords,
  readBackupData,
  replaceBackupData,
  type BackupCounts,
} from "../db/backup-repository";
import { createDatabase } from "../db/database";
import { parseBackup, serializeBackup } from "../domain";
import { useAppStore } from "./app-store";

const jsonMimeType = "application/json";

function backupFilename(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `fuelytics-backup-${year}-${month}-${day}.json`;
}

export function useExportBackup() {
  const db = createDatabase(useSQLiteContext());

  return useMutation({
    mutationFn: async () => {
      if (!(await isAvailableAsync())) {
        throw new Error("File sharing is unavailable on this device.");
      }

      const exportedAt = new Date();
      const file = new File(Paths.cache, "backups", String(exportedAt.getTime()), backupFilename(exportedAt));
      try {
        const contents = serializeBackup(readBackupData(db), exportedAt);
        file.create({ intermediates: true });
        file.write(contents);
        await shareAsync(file.uri, { mimeType: jsonMimeType, dialogTitle: "Export backup" });
      } catch {
        throw new Error("The Backup couldn’t be created or shared. Try again.");
      }
      return exportedAt;
    },
  });
}

async function pickBackupContents() {
  try {
    // Providers can report a JSON document as plain text or a generic file.
    const result = await getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
    if (result.canceled) return null;

    const copy = new File(result.assets[0].uri);
    try {
      return await copy.text();
    } finally {
      try {
        copy.delete();
      } catch {
        // The OS can clear remaining cache files.
      }
    }
  } catch {
    throw new Error("The selected file couldn’t be opened. Try choosing it again.");
  }
}

export function useImportBackup() {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  const applySettings = useAppStore((state) => state.applySettings);

  return useMutation({
    scope: { id: "settings" },
    mutationFn: async (confirm: (counts: BackupCounts) => Promise<boolean>) => {
      const contents = await pickBackupContents();
      if (contents === null) return null;
      const backup = parseBackup(contents);

      try {
        if (!(await confirm(countBackupRecords(db)))) return null;
        return replaceBackupData(db, backup);
      } catch {
        throw new Error("The Backup couldn’t be imported. Your existing data is unchanged.");
      }
    },
    onSuccess: (settings) => {
      if (!settings) return;
      applySettings(settings);
      return queryClient.invalidateQueries();
    },
  });
}

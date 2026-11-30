import { useEffect, useRef, useState } from "react";
import type { BackupCounts } from "../domain";
import { useExportBackup, useImportBackup } from "../state/backup-queries";
import { Button, Dialog, ListRow, Panel, Section, Text } from "./ui";

function backupCountLines(counts: BackupCounts) {
  const records = [
    [counts.vehicles, "Vehicle"],
    [counts.drives, "Drive"],
    [counts.refuels, "Refuel"],
  ] as const;
  return records.map(([count, label]) =>
    `${count.toLocaleString()} ${label}${count === 1 ? "" : "s"}`,
  ).join("\n");
}

export function BackupSection() {
  const exportBackup = useExportBackup();
  const importBackup = useImportBackup();
  const busy = exportBackup.isPending || importBackup.isPending;
  const [confirmation, setConfirmation] = useState<BackupCounts | null>(null);
  const [notice, setNotice] = useState<{ title: string; message?: string } | null>(null);
  const mounted = useRef(false);
  const resolveConfirmation = useRef<((confirmed: boolean) => void) | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      resolveConfirmation.current?.(false);
      resolveConfirmation.current = null;
    };
  }, []);

  function confirmImport(counts: BackupCounts) {
    if (!mounted.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      resolveConfirmation.current = resolve;
      setConfirmation(counts);
    });
  }

  function finishConfirmation(confirmed: boolean) {
    const resolve = resolveConfirmation.current;
    resolveConfirmation.current = null;
    setConfirmation(null);
    resolve?.(confirmed);
  }

  return (
    <Section heading="Backup" description="Your data lives only on this phone.">
      <Panel padding="list">
        <ListRow
          label="Export backup"
          accessibilityLabel="Export backup"
          detail="Save a copy or move to a new phone"
          accessibilityHint="Save a copy or move to a new phone"
          icon="export"
          iconTone="value"
          busy={exportBackup.isPending}
          disabled={busy}
          divider
          onPress={() => exportBackup.mutate(undefined, {
            onError: (error) => setNotice({ title: "Couldn’t export backup", message: error.message }),
          })}
        />
        <ListRow
          label="Import backup"
          accessibilityLabel="Import backup"
          detail="Replaces all data on this phone"
          accessibilityHint="Replaces all data on this phone"
          icon="import"
          iconTone="value"
          busy={importBackup.isPending}
          disabled={busy}
          onPress={() => importBackup.mutate(confirmImport, {
            onSuccess: (settings) => {
              if (settings) setNotice({ title: "Backup imported" });
            },
            onError: (error) => setNotice({ title: "Couldn’t import backup", message: error.message }),
          })}
        />
      </Panel>
      {confirmation && (
        <Dialog title="Replace all data?" onClose={() => finishConfirmation(false)} dismissOnBackdrop>
          <Text>Importing this Backup will replace your settings and all records on this phone.</Text>
          <Text>{backupCountLines(confirmation)}</Text>
          <Button label="Replace all data" variant="destructive" onPress={() => finishConfirmation(true)} />
          <Button label="Cancel" variant="secondary" onPress={() => finishConfirmation(false)} />
        </Dialog>
      )}
      {notice && (
        <Dialog title={notice.title} onClose={() => setNotice(null)}>
          {notice.message && <Text>{notice.message}</Text>}
          <Button label="OK" onPress={() => setNotice(null)} />
        </Dialog>
      )}
    </Section>
  );
}

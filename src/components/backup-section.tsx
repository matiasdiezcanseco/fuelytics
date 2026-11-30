import { Alert } from "react-native";
import type { BackupCounts } from "../domain";
import { useExportBackup, useImportBackup } from "../state/backup-queries";
import { ListRow, Panel, Section } from "./ui";

function confirmImport(counts: BackupCounts) {
  const records = [
    [counts.vehicles, "Vehicle"],
    [counts.drives, "Drive"],
    [counts.refuels, "Refuel"],
  ] as const;
  const lines = records.map(([count, label]) =>
    `${count.toLocaleString()} ${label}${count === 1 ? "" : "s"}`,
  );

  return new Promise<boolean>((resolve) => {
    Alert.alert(
      "Replace all data?",
      `Importing this Backup will replace your settings and all records on this phone.\n\n${lines.join("\n")}`,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: "Replace all data", style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

export function BackupSection() {
  const exportBackup = useExportBackup();
  const importBackup = useImportBackup();
  const busy = exportBackup.isPending || importBackup.isPending;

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
            onError: (error) => Alert.alert("Couldn’t export backup", error.message),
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
              if (settings) Alert.alert("Backup imported");
            },
            onError: (error) => Alert.alert("Couldn’t import backup", error.message),
          })}
        />
      </Panel>
    </Section>
  );
}

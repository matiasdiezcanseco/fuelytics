import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import type { BackupCounts } from "../db/backup-repository";
import { useExportBackup, useImportBackup } from "../state/backup-queries";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";
import { SettingsPanel, SettingsSection } from "./settings-section";

const tray = "M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6";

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
  const [lastExportedAt, setLastExportedAt] = useState<Date>();
  const busy = exportBackup.isPending || importBackup.isPending;
  const lastExport = lastExportedAt?.toLocaleDateString(undefined, {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <SettingsSection
      title="Backup"
      description="Your data lives only on this phone. Export a backup to keep a copy or move to a new phone."
    >
      <SettingsPanel>
        <BackupAction
          label="Export backup"
          detail={lastExport ? `Last exported ${lastExport}` : undefined}
          path={`M12 15V3M7 8l5-5 5 5 ${tray}`}
          busy={exportBackup.isPending}
          disabled={busy}
          divider
          onPress={() => exportBackup.mutate(undefined, {
            onSuccess: setLastExportedAt,
            onError: (error) => Alert.alert("Couldn’t export backup", error.message),
          })}
        />
        <BackupAction
          label="Import backup"
          detail="Replaces all data on this phone"
          path={`M12 3v12M7 10l5 5 5-5 ${tray}`}
          busy={importBackup.isPending}
          disabled={busy}
          onPress={() => importBackup.mutate(confirmImport, {
            onSuccess: (settings) => {
              if (settings) Alert.alert("Backup imported");
            },
            onError: (error) => Alert.alert("Couldn’t import backup", error.message),
          })}
        />
      </SettingsPanel>
    </SettingsSection>
  );
}

function BackupAction({
  label, detail, path, busy, disabled, divider, onPress,
}: {
  label: string;
  detail?: string;
  path: string;
  busy: boolean;
  disabled: boolean;
  divider?: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={detail}
      accessibilityState={{ busy, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[64px] flex-row items-center gap-[14px] px-[16px] py-[8px] active:bg-raised dark:active:bg-raised-dark ${
        divider ? "border-b border-border dark:border-border-dark" : ""
      }`}
    >
      <LineIcon size={22} color={colors["strong-muted"]} path={path} />
      <View className="flex-1">
        <Text className="font-app-medium text-[16px] text-primary dark:text-primary-dark">
          {label}
        </Text>
        {detail && (
          <Text className="font-app-body text-[14px] text-secondary dark:text-secondary-dark">
            {detail}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

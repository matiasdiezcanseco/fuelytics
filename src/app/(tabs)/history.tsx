import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, SectionList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddEntryButton } from "../../components/add-entry-button";
import { DriveHistoryRow } from "../../components/drive-history-row";
import { confirmEntryDeletion } from "../../components/entry-actions";
import { FlowButton } from "../../components/flow-controls";
import { RefuelHistoryRow } from "../../components/refuel-history-row";
import type { Drive } from "../../db/drive-repository";
import type { Refuel } from "../../db/refuel-repository";
import { useAppStore } from "../../state/app-store";
import { useDeleteDrive, useDrivesQuery } from "../../state/drive-queries";
import { useDeleteRefuel, useRefuelsQuery } from "../../state/refuel-queries";
import { useAppTheme } from "../../theme";

const filters = ["All", "Drives", "Refuels"] as const;
type HistoryEntry =
  | { kind: "drive"; record: Drive }
  | { kind: "refuel"; record: Refuel };
type HistoryDay = { key: string; title: string; data: HistoryEntry[] };

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric" });
const olderDayFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });

function groupByDay(entries: HistoryEntry[]): HistoryDay[] {
  const now = new Date();
  const today = now.toDateString();
  const days = new Map<string, HistoryDay>();

  for (const entry of entries) {
    const date = entry.record.recordedAt;
    const key = date.toDateString();
    const section = days.get(key);
    if (section) {
      section.data.push(entry);
    } else {
      const format = date.getFullYear() === now.getFullYear() ? dayFormat : olderDayFormat;
      days.set(key, { key, title: key === today ? "Today" : format.format(date), data: [entry] });
    }
  }

  return Array.from(days.values());
}

export default function HistoryScreen() {
  const router = useRouter();
  const vehicleId = useAppStore((state) => state.activeVehicleId);
  const units = useAppStore((state) => state.displayUnits);
  const currency = useAppStore((state) => state.currency);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const drives = useDrivesQuery(vehicleId);
  const refuels = useRefuelsQuery(vehicleId);
  const deleteDrive = useDeleteDrive();
  const deleteRefuel = useDeleteRefuel();
  const { colors } = useAppTheme();
  const queries = filter === "All" ? [drives, refuels] : [filter === "Drives" ? drives : refuels];
  const loading = vehicleId !== null && queries.some((query) => query.isPending);
  const failed = queries.filter((query) => query.isError);
  const entries: HistoryEntry[] = [];
  if (filter !== "Refuels") {
    for (const record of drives.data ?? []) entries.push({ kind: "drive", record });
  }
  if (filter !== "Drives") {
    for (const record of refuels.data ?? []) entries.push({ kind: "refuel", record });
  }
  entries.sort((a, b) =>
    b.record.recordedAt.getTime() - a.record.recordedAt.getTime()
    || b.record.createdAt.getTime() - a.record.createdAt.getTime()
    || b.record.id.localeCompare(a.record.id),
  );
  const emptyLabel = filter === "All" ? "No drives or refuels yet" : `No ${filter.toLowerCase()} yet`;

  return (
    <SafeAreaView edges={["left", "right"]} className="flex-1 bg-background dark:bg-background-dark">
      <SectionList
        key={vehicleId}
        sections={groupByDay(entries)}
        keyExtractor={(entry) => `${entry.kind}:${entry.record.id}`}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 92 }}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View className="flex-row flex-wrap gap-[8px]" accessibilityLabel="Filter History">
            {filters.map((option) => {
              const selected = filter === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setFilter(option)}
                  className={`min-h-[44px] items-center justify-center rounded-full border px-[18px] ${
                    selected
                      ? "border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark"
                      : "border-control-border dark:border-control-border-dark"
                  }`}
                >
                  <Text className={selected
                    ? "font-app-semibold text-base text-background dark:text-background-dark"
                    : "font-app-medium text-base text-strong-muted dark:text-strong-muted-dark"}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" className="mb-[6px] mt-[20px] font-app-semibold text-[15px] text-secondary dark:text-secondary-dark">
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => {
          const { kind, record } = item;
          const entry = { id: record.id, vehicleId: record.vehicleId };
          const remove = kind === "drive" ? deleteDrive : deleteRefuel;
          const deleting = remove.isPending && remove.variables?.id === record.id;
          const requestDelete = () => confirmEntryDeletion(kind, () => remove.mutateAsync(entry));
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityHint={`Opens this ${kind} for editing`}
              accessibilityState={{ disabled: deleting }}
              accessibilityActions={[{ name: "delete", label: `Delete ${kind}` }]}
              onAccessibilityAction={({ nativeEvent }) => {
                if (!deleting && nativeEvent.actionName === "delete") requestDelete();
              }}
              disabled={deleting}
              onPress={() => router.push({ pathname: kind === "drive" ? "/drive" : "/refuel", params: { id: record.id } })}
              onLongPress={requestDelete}
              className="active:opacity-80"
            >
              {kind === "drive"
                ? <DriveHistoryRow drive={record} units={units} />
                : <RefuelHistoryRow refuel={record} volumeUnit={units.volume} currency={currency} />}
            </Pressable>
          );
        }}
        ListFooterComponent={
          <View className="items-center gap-[12px]">
            {loading && (
              <View className="pt-[32px]">
                <ActivityIndicator accessibilityLabel="Loading History" color={colors.accent} />
              </View>
            )}
            {failed.length > 0 && (
              <View className="pt-[20px]">
                <FlowButton
                  label="Retry loading History"
                  variant="outline"
                  onPress={() => void Promise.all(failed.map((query) => query.refetch()))}
                />
              </View>
            )}
            {!loading && failed.length === 0 && entries.length === 0 && (
              <Text className="pt-[32px] font-app-body text-base text-secondary dark:text-secondary-dark">{emptyLabel}</Text>
            )}
          </View>
        }
      />
      <AddEntryButton />
    </SafeAreaView>
  );
}

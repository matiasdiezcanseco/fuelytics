import { useRouter } from "expo-router";
import { useState } from "react";
import { useEntryDeletion } from "../../components/entry-actions";
import { HistoryRow, type HistoryEntry } from "../../components/history-row";
import {
  Button, LoadingIndicator, Panel, Presence, ScreenList, Section, SegmentedControl, Stack, Text,
} from "../../components/ui";
import { useAppStore } from "../../state/app-store";
import { useDeleteDrive, useDrivesQuery } from "../../state/drive-queries";
import { useDeleteRefuel, useRefuelsQuery } from "../../state/refuel-queries";

const filters = ["All", "Drives", "Refuels"] as const;
const filterOptions = filters.map((value) => ({ label: value, value }));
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
  // Only the entry being deleted fades out; a filter change swaps rows without exits.
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const drives = useDrivesQuery(vehicleId);
  const refuels = useRefuelsQuery(vehicleId);
  const deleteDrive = useDeleteDrive();
  const deleteRefuel = useDeleteRefuel();
  const { confirmEntryDeletion, deletionDialog } = useEntryDeletion();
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

  function renderEntry(entry: HistoryEntry, divider: boolean) {
    const { kind, record } = entry;
    const remove = kind === "drive" ? deleteDrive : deleteRefuel;
    const deleting = remove.isPending && remove.variables?.id === record.id;
    const key = `${kind}:${record.id}`;
    const requestDelete = () => confirmEntryDeletion(kind, () => {
      setRemovingKey(key);
      return remove.mutateAsync({ id: record.id, vehicleId: record.vehicleId }).catch((error: unknown) => {
        // The row stays, so it must not fade out on a later filter change.
        setRemovingKey((current) => current === key ? null : current);
        throw error;
      });
    });

    return (
      <Presence key={key} exit={key === removingKey}>
        <HistoryRow
          entry={entry}
          units={units}
          currency={currency}
          divider={divider}
          accessibilityHint={`Opens this ${kind} for editing`}
          accessibilityActions={[{ name: "delete", label: `Delete ${kind}` }]}
          onAccessibilityAction={({ nativeEvent }) => {
            if (!deleting && nativeEvent.actionName === "delete") requestDelete();
          }}
          disabled={deleting}
          onPress={() => router.push({ pathname: kind === "drive" ? "/drive" : "/refuel", params: { id: record.id } })}
          onLongPress={requestDelete}
        />
      </Presence>
    );
  }

  return (
    <>
      <ScreenList
        key={vehicleId}
        safeArea="sides"
        animateItems
        data={groupByDay(entries)}
        // A new filter remounts the days so they fade in together.
        keyExtractor={(day) => `${filter}:${day.key}`}
        ListHeaderComponent={
          <SegmentedControl options={filterOptions} value={filter} onChange={setFilter} accessibilityLabel="Filter History" />
        }
        renderItem={({ item: day }) => (
          <Presence enter>
            <Section heading={day.title} variant="group">
              <Panel padding="list" animateLayout>
                {day.data.map((entry, index) => renderEntry(entry, index < day.data.length - 1))}
              </Panel>
            </Section>
          </Presence>
        )}
        ListFooterComponent={loading || failed.length > 0 || entries.length === 0 ? (
          <Stack>
            {loading && <LoadingIndicator accessibilityLabel="Loading History" />}
            {failed.length > 0 && (
              <Button
                label="Retry loading History"
                variant="secondary"
                onPress={() => void Promise.all(failed.map((query) => query.refetch()))}
              />
            )}
            {!loading && failed.length === 0 && entries.length === 0 && (
              <Text variant="secondary" align="center">{emptyLabel}</Text>
            )}
          </Stack>
        ) : undefined}
      />
      {deletionDialog}
    </>
  );
}

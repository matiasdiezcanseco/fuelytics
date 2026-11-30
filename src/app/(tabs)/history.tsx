import { ActivityIndicator, SectionList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddEntryButton } from "../../components/add-entry-button";
import { DriveHistoryRow } from "../../components/drive-history-row";
import { FlowButton } from "../../components/flow-controls";
import type { Drive } from "../../db/drive-repository";
import { useAppStore } from "../../state/app-store";
import { useDrivesQuery } from "../../state/drive-queries";
import { useAppTheme } from "../../theme";

type DriveDay = { key: string; title: string; data: Drive[] };

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric" });
const olderDayFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });

function groupByDay(drives: Drive[]): DriveDay[] {
  const now = new Date();
  const today = now.toDateString();
  const days = new Map<string, DriveDay>();

  for (const drive of drives) {
    const date = drive.recordedAt;
    const key = date.toDateString();
    const section = days.get(key);
    if (section) {
      section.data.push(drive);
    } else {
      const format = date.getFullYear() === now.getFullYear() ? dayFormat : olderDayFormat;
      days.set(key, { key, title: key === today ? "Today" : format.format(date), data: [drive] });
    }
  }

  return Array.from(days.values());
}

export default function HistoryScreen() {
  const vehicleId = useAppStore((state) => state.activeVehicleId);
  const units = useAppStore((state) => state.displayUnits);
  const drives = useDrivesQuery(vehicleId);
  const { colors } = useAppTheme();

  return (
    <SafeAreaView edges={["left", "right"]} className="flex-1 bg-background dark:bg-background-dark">
      <SectionList
        key={vehicleId}
        sections={groupByDay(drives.data ?? [])}
        extraData={units}
        keyExtractor={(drive) => drive.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 92 }}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" className="mb-[6px] mt-[20px] font-app-semibold text-[15px] text-secondary dark:text-secondary-dark">
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => <DriveHistoryRow drive={item} units={units} />}
        ListEmptyComponent={
          <View className="items-center gap-[12px] pt-[32px]">
            {drives.isPending ? (
              <ActivityIndicator accessibilityLabel="Loading Drives" color={colors.accent} />
            ) : drives.isError ? (
              <FlowButton label="Retry loading Drives" variant="outline" onPress={() => void drives.refetch()} />
            ) : (
              <Text className="font-app-body text-base text-secondary dark:text-secondary-dark">No drives yet</Text>
            )}
          </View>
        }
      />
      <AddEntryButton />
    </SafeAreaView>
  );
}

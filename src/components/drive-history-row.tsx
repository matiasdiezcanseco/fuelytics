import { Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { Drive } from "../db/drive-repository";
import { consumptionFromLitresPer100Km, distanceFromKm, type Units } from "../domain";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";

const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const minutesFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const paddedMinutesFormat = new Intl.NumberFormat(undefined, { minimumIntegerDigits: 2 });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function formatDuration(minutes: number) {
  const rounded = Math.round(minutes);
  if (rounded === 0) return `${minutesFormat.format(minutes)} min`;
  const hours = Math.floor(rounded / 60);
  if (hours === 0) return `${rounded.toLocaleString()} min`;
  return `${hours.toLocaleString()} h ${paddedMinutesFormat.format(rounded % 60)} min`;
}

export function DriveHistoryRow({ drive, units }: { drive: Drive; units: Units }) {
  const { colors } = useAppTheme();
  const distance = distanceFromKm(drive.distanceKm, units.distance);
  const consumption = consumptionFromLitresPer100Km(drive.consumptionLitresPer100Km, units.consumption);
  const angle = ((150 + 240 * Math.min(drive.consumptionLitresPer100Km / 20, 1)) * Math.PI) / 180;
  const needleX = Math.cos(angle);
  const needleY = Math.sin(angle);

  return (
    <View className="min-h-[72px] flex-row items-center gap-[14px] border-b border-track px-[4px] py-[8px] dark:border-track-dark">
      <Svg width={44} height={44} viewBox="0 0 44 44" accessible={false}>
        <Circle cx={22} cy={22} r={22} fill={colors.surface} />
        <Path d="M9 31.5 A15 15 0 1 1 35 31.5" fill="none" stroke={colors.raised} strokeWidth={3} strokeLinecap="round" />
        <Path
          d={`M${22 - needleX * 3} ${24 - needleY * 3} L${22 + needleX * 13} ${24 + needleY * 13}`}
          stroke={colors.accent}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Circle cx={22} cy={24} r={2.5} fill={colors.accent} />
      </Svg>
      <View className="flex-1">
        <Text className="font-app-semibold text-base tabular-nums text-primary dark:text-primary-dark">
          {readingFormat.format(distance)} {units.distance} in {formatDuration(drive.durationMinutes)}
        </Text>
        <View className="flex-row flex-wrap items-center gap-[6px]">
          <Text className="font-app-body text-sm tabular-nums text-secondary dark:text-secondary-dark">
            {timeFormat.format(drive.recordedAt)}
          </Text>
          {drive.acOn && <LineIcon size={14} color={colors["ac-on"]} path="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />}
          <Text className="font-app-body text-sm text-secondary dark:text-secondary-dark">
            {drive.acOn ? "AC on" : "AC off"}
          </Text>
        </View>
      </View>
      <View className="max-w-[38%] items-end">
        <Text className="text-right font-app-readout-semibold text-[22px] tabular-nums text-primary dark:text-primary-dark">
          {consumption === null ? "—" : readingFormat.format(consumption)}
        </Text>
        <Text className="text-right font-app-body text-[12px] text-secondary dark:text-secondary-dark">
          {units.consumption}
        </Text>
      </View>
    </View>
  );
}

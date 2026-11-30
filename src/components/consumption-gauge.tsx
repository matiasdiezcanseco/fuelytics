import { Text, View } from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import {
  consumptionFromLitresPer100Km,
  consumptionToLitresPer100Km,
  type ConsumptionUnit,
  type DrivingSummary,
} from "../domain";
import { fonts, useAppTheme } from "../theme";

const center = 160;
const trackRadius = 138;
const scaleMax = 20;
const tickLabelValues = [0, 4, 8, 12, 16, 20];
const tickFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function point(radius: number, value: number): [number, number] {
  const angle = (150 + 240 * (value / scaleMax)) * Math.PI / 180;
  return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)];
}

function arc(from: number, to: number) {
  const largeArc = to - from > scaleMax * 180 / 240 ? 1 : 0;
  return `M${point(trackRadius, from).join(" ")} A${trackRadius} ${trackRadius} 0 ${largeArc} 1 ${point(trackRadius, to).join(" ")}`;
}

function gaugePosition(value: number, unit: ConsumptionUnit) {
  // The same physical scale applies even when an inverse Display unit is selected.
  const metric = consumptionToLitresPer100Km(value, unit) ?? scaleMax;
  return Math.max(0, Math.min(scaleMax, metric));
}

let majorTicks = "";
let minorTicks = "";
for (let value = 0; value <= scaleMax; value++) {
  const major = value % 2 === 0;
  const segment = `M${point(128, value).join(" ")}L${point(major ? 112 : 120, value).join(" ")}`;
  if (major) majorTicks += segment;
  else minorTicks += segment;
}

type ConsumptionGaugeProps = Pick<DrivingSummary, "averageConsumption" | "consumptionRange"> & {
  unit: ConsumptionUnit;
};

export function ConsumptionGauge({ averageConsumption, consumptionRange, unit }: ConsumptionGaugeProps) {
  const { colors, isDark } = useAppTheme();
  const average = averageConsumption === null ? "—" : readingFormat.format(averageConsumption);
  const needle = averageConsumption === null ? null : gaugePosition(averageConsumption, unit);
  const band = consumptionRange === null
    ? null
    : [gaugePosition(consumptionRange.min, unit), gaugePosition(consumptionRange.max, unit)].sort((a, b) => a - b);
  const bandPoint = band && band[0] === band[1] ? point(trackRadius, band[0]) : null;

  return (
    <View className="items-center gap-[10px]">
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={needle === null ? "No average consumption for this Period" : `Average consumption ${average} ${unit}`}
        style={{ width: "100%", maxWidth: 320, aspectRatio: 320 / 256 }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 320 256" accessible={false}>
          <Path d={arc(0, scaleMax)} fill="none" stroke={colors.raised} strokeWidth={2} />
          {band && (bandPoint ? (
            <Circle cx={bandPoint[0]} cy={bandPoint[1]} r={4} fill={colors.accent} opacity={0.35} />
          ) : (
            <Path d={arc(band[0], band[1])} fill="none" stroke={colors.accent} strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" />
          ))}
          <Path d={minorTicks} fill="none" stroke={isDark ? "#4A5564" : colors["control-border"]} strokeWidth={1.5} />
          <Path d={majorTicks} fill="none" stroke={colors["strong-muted"]} strokeWidth={2.5} strokeLinecap="round" />
          {tickLabelValues.map((value) => {
            const [x, y] = point(95, value);
            const reading = consumptionFromLitresPer100Km(value, unit);
            return (
              <SvgText key={value} x={x} y={y + 5} textAnchor="middle" fill={colors.tertiary} fontFamily={fonts.medium} fontSize={13}>
                {tickFormat.format(reading ?? Infinity)}
              </SvgText>
            );
          })}
          {needle !== null && (
            <>
              <Path
                d={`M${point(-20, needle).join(" ")}L${point(116, needle).join(" ")}`}
                stroke={colors.accent}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <Circle cx={center} cy={center} r={9} fill={colors.background} stroke={colors.accent} strokeWidth={3} />
            </>
          )}
          <SvgText x={center} y={226} textAnchor="middle" fill={colors.primary} fontFamily={fonts["readout-semibold"]} fontSize={52}>
            {average}
          </SvgText>
          <SvgText x={center} y={250} textAnchor="middle" fill={colors.secondary} fontFamily={fonts.medium} fontSize={14}>
            {unit}
          </SvgText>
        </Svg>
      </View>
      <View className="items-center gap-[4px]">
        <Text className="text-center font-app-medium text-[15px] leading-[21px] text-primary dark:text-primary-dark">
          Average consumption, weighted by distance
        </Text>
        {consumptionRange && (
          <View className="flex-row items-center justify-center gap-[8px]">
            <View className="h-[6px] w-[18px] rounded-full bg-accent opacity-[0.35] dark:bg-accent-dark" />
            <Text className="shrink text-center font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark">
              Your drives ranged from {readingFormat.format(consumptionRange.min)} to {readingFormat.format(consumptionRange.max)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

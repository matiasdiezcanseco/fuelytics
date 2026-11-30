import { useState } from "react";
import { Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import type { DrivingSummary, PeriodType, Units } from "../domain";
import { fonts, useAppTheme } from "../theme";

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short" });
const readingFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const axisWidth = 34;
const plotInset = 8;

function TrendChart({
  trend,
  average,
  unit,
  periodType,
}: {
  trend: DrivingSummary["trend"];
  average: number;
  unit: Units["consumption"];
  periodType: PeriodType;
}) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(0);
  const plotWidth = width - axisWidth;
  const dateFormat = periodType === "year" ? monthFormat : dayFormat;
  const interval = periodType === "year" ? "Monthly" : "Daily";
  const readings = trend.flatMap(({ averageConsumption }) => averageConsumption === null ? [] : [averageConsumption]);
  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const pad = Math.max(0.1, (max - min) * 0.1);
  const lower = Math.max(0, Math.floor((min - pad) * 10) / 10);
  const step = Math.ceil((max + pad - lower) * 5) / 10;
  const upper = lower + step * 2;
  const lastIndex = trend.findLastIndex(({ averageConsumption }) => averageConsumption !== null);
  const data = trend.map(({ averageConsumption }, index) => ({
    value: averageConsumption === null ? undefined : averageConsumption - lower,
    hideDataPoint: index !== lastIndex,
  }));

  return (
    <>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${interval} average consumption, from ${readingFormat.format(min)} to ${readingFormat.format(max)} ${unit}. Latest average: ${readingFormat.format(readings[readings.length - 1])} ${unit}.`}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {plotWidth > plotInset * 2 && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
            <LineChart
              data={data}
              width={plotWidth}
              height={100}
              initialSpacing={plotInset}
              endSpacing={plotInset}
              spacing={(plotWidth - 2 * plotInset) / (trend.length - 1)}
              disableScroll
              interpolateMissingValues={readings.length > 1}
              extrapolateMissingValues={false}
              color={colors.primary}
              thickness={2}
              dataPointsColor={colors.accent}
              dataPointsRadius={3.5}
              noOfSections={2}
              stepValue={step}
              maxValue={step * 2}
              yAxisLabelTexts={[lower, lower + step, upper].map((value) => readingFormat.format(value))}
              yAxisLabelWidth={axisWidth}
              yAxisTextStyle={{ color: colors.tertiary, fontFamily: fonts.body, fontSize: 12 }}
              yAxisThickness={0}
              xAxisLabelsHeight={6}
              xAxisThickness={1}
              xAxisColor={colors.border}
              rulesColor={colors.border}
              showReferenceLine1
              referenceLine1Position={average - lower}
              referenceLine1Config={{ color: colors.accent, type: "dashed", dashWidth: 4, dashGap: 4, thickness: 1.5 }}
            />
            <View className="flex-row justify-between" style={{ marginLeft: axisWidth }}>
              {[0, Math.floor((trend.length - 1) / 2), trend.length - 1].map((index) => (
                <Text key={index} className="font-app-body text-[12px] text-tertiary dark:text-tertiary-dark">
                  {dateFormat.format(trend[index].start)}
                </Text>
              ))}
            </View>
          </View>
        )}
      </View>
      <View className="flex-row items-center gap-[8px]">
        <View className="w-[15px] border-t-2 border-dashed border-accent opacity-60 dark:border-accent-dark" />
        <Text className="flex-1 font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark">
          {interval} average in {unit}. The dashed line is the {periodType} average.
        </Text>
      </View>
    </>
  );
}

export function ConsumptionTrend({
  trend,
  averageConsumption,
  unit,
  periodType,
}: {
  trend: DrivingSummary["trend"];
  averageConsumption: number | null;
  unit: Units["consumption"];
  periodType: PeriodType;
}) {
  return (
    <View className="gap-[12px]">
      <Text accessibilityRole="header" className="font-app-semibold text-[18px] text-primary dark:text-primary-dark">Trend</Text>
      {averageConsumption !== null && trend.some(({ averageConsumption }) => averageConsumption !== null) ? (
        <TrendChart trend={trend} average={averageConsumption} unit={unit} periodType={periodType} />
      ) : (
        <Text className="font-app-body text-[14px] text-secondary dark:text-secondary-dark">No consumption data for this {periodType}.</Text>
      )}
    </View>
  );
}

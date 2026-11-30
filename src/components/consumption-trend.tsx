import { useState } from "react";
import { View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import Svg, { Line } from "react-native-svg";
import type { DrivingSummary, PeriodType, Units } from "../domain";
import { colors } from "../theme";
import { Divider, Fill, Inline, Panel, Section, Stack, Text } from "./ui";

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short" });
const readingFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const plotInset = 6;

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
  const [width, setWidth] = useState(0);
  const dateFormat = periodType === "year" ? monthFormat : dayFormat;
  const interval = periodType === "year" ? "Monthly" : "Daily";
  const averageReading = `${readingFormat.format(average)} ${unit}`;
  const readings = trend.flatMap(({ averageConsumption }) => averageConsumption === null ? [] : [averageConsumption]);
  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const pad = Math.max(0.1, (max - min) * 0.1);
  const lower = Math.max(0, Math.floor((min - pad) * 10) / 10);
  const step = Math.ceil((max + pad - lower) * 5) / 10;
  const lastIndex = trend.findLastIndex(({ averageConsumption }) => averageConsumption !== null);
  const data = trend.map(({ averageConsumption }, index) => ({
    value: averageConsumption === null ? undefined : averageConsumption - lower,
    hideDataPoint: index !== lastIndex,
  }));

  return (
    <Stack gap="medium">
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${interval} average consumption, from ${readingFormat.format(min)} to ${readingFormat.format(max)} ${unit}. Latest average: ${readingFormat.format(readings[readings.length - 1])} ${unit}.`}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {width > plotInset * 2 && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
            <LineChart
              data={data}
              width={width}
              height={100}
              initialSpacing={plotInset}
              endSpacing={plotInset}
              spacing={(width - 2 * plotInset) / (trend.length - 1)}
              disableScroll
              interpolateMissingValues={readings.length > 1}
              extrapolateMissingValues={false}
              color={colors.primary}
              thickness={1.75}
              dataPointsColor={colors.primary}
              dataPointsRadius={3}
              noOfSections={2}
              stepValue={step}
              maxValue={step * 2}
              hideYAxisText
              yAxisLabelWidth={0}
              yAxisThickness={0}
              xAxisLabelsHeight={12}
              xAxisThickness={1}
              xAxisColor={colors.border}
              rulesColor={colors.border}
              rulesType="solid"
              showReferenceLine1
              referenceLine1Position={average - lower}
              referenceLine1Config={{ color: colors.tertiary, type: "dashed", dashWidth: 3, dashGap: 5, thickness: 1.25 }}
            />
            <Inline justify="between">
              {[0, Math.floor((trend.length - 1) / 2), trend.length - 1].map((index) => (
                <Text key={index} variant="footnote">
                  {dateFormat.format(trend[index].start)}
                </Text>
              ))}
            </Inline>
          </View>
        )}
      </View>
      <Divider />
      <Inline gap="small">
        <Svg width={16} height={2} accessible={false}>
          <Line x1={0} y1={1} x2={16} y2={1} stroke={colors.tertiary} strokeWidth={1.5} strokeDasharray="3 2" />
        </Svg>
        <Fill>
          <Text
            variant="caption"
            accessibilityLabel={`${interval} average in ${unit}. The dashed line marks the ${periodType} average of ${averageReading}.`}
          >
            {interval} average against the {periodType} average of {averageReading}
          </Text>
        </Fill>
      </Inline>
    </Stack>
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
    <Section heading="Trend">
      <Panel>
        {averageConsumption !== null && trend.some(({ averageConsumption }) => averageConsumption !== null) ? (
          <TrendChart trend={trend} average={averageConsumption} unit={unit} periodType={periodType} />
        ) : (
          <Text variant="secondary">No consumption data for this {periodType}.</Text>
        )}
      </Panel>
    </Section>
  );
}

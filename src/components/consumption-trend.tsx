import { useState } from "react";
import { View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { useReducedMotion } from "react-native-reanimated";
import type { DrivingSummary, PeriodType, Units } from "../domain";
import { motion, trendChart } from "../theme";
import { formatConsumption } from "./drive-format";
import { ChartLegend, Divider, Inline, Panel, Section, Stack, Text } from "./ui";

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short" });
const { plotInset } = trendChart;
const sections = 2;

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
  const reduceMotion = useReducedMotion();
  const dateFormat = periodType === "year" ? monthFormat : dayFormat;
  const interval = periodType === "year" ? "Monthly" : "Daily";
  const averageReading = `${formatConsumption(average)} ${unit}`;
  const readings = trend.flatMap(({ averageConsumption }) => averageConsumption === null ? [] : [averageConsumption]);
  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const pad = Math.max(0.1, (max - min) * 0.1);
  const lower = Math.max(0, Math.floor((min - pad) * 10) / 10);
  const step = Math.ceil((max + pad - lower) * (10 / sections)) / 10;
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
        accessibilityLabel={`${interval} average consumption, from ${formatConsumption(min)} to ${formatConsumption(max)} ${unit}. Latest average: ${formatConsumption(readings[readings.length - 1])} ${unit}.`}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {width > plotInset * 2 && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
            <LineChart
              data={data}
              width={width}
              height={trendChart.height}
              initialSpacing={plotInset}
              endSpacing={plotInset}
              spacing={(width - 2 * plotInset) / (trend.length - 1)}
              disableScroll
              isAnimated={!reduceMotion}
              animationDuration={motion.slow * 2}
              animateOnDataChange={!reduceMotion}
              onDataChangeAnimationDuration={motion.slow}
              interpolateMissingValues={readings.length > 1}
              extrapolateMissingValues={false}
              color={trendChart.lineColor}
              thickness={trendChart.lineThickness}
              dataPointsColor={trendChart.lineColor}
              dataPointsRadius={trendChart.pointRadius}
              noOfSections={sections}
              stepValue={step}
              maxValue={step * sections}
              hideYAxisText
              yAxisLabelWidth={0}
              yAxisThickness={0}
              xAxisLabelsHeight={trendChart.axisLabelHeight}
              xAxisThickness={trendChart.axisThickness}
              xAxisColor={trendChart.gridColor}
              rulesColor={trendChart.gridColor}
              rulesType="solid"
              showReferenceLine1
              referenceLine1Position={average - lower}
              referenceLine1Config={trendChart.referenceLine}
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
      <ChartLegend
        label={`${interval} average against the ${periodType} average of ${averageReading}`}
        accessibilityLabel={`${interval} average in ${unit}. The dashed line marks the ${periodType} average of ${averageReading}.`}
      />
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

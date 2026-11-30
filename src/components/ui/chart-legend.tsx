import Svg, { Line } from "react-native-svg";
import { trendChart } from "../../theme";
import { Fill, Inline } from "./layout";
import { Text } from "./text";

export function ChartLegend({ label, accessibilityLabel }: { label: string; accessibilityLabel?: string }) {
  const { legend, referenceLine } = trendChart;
  const baseline = legend.height / 2;

  return (
    <Inline gap="small">
      <Svg width={legend.width} height={legend.height} accessible={false}>
        <Line
          x1={0}
          y1={baseline}
          x2={legend.width}
          y2={baseline}
          stroke={referenceLine.color}
          strokeWidth={legend.thickness}
          strokeDasharray={[referenceLine.dashWidth, legend.dashGap]}
        />
      </Svg>
      <Fill>
        <Text variant="caption" accessibilityLabel={accessibilityLabel}>{label}</Text>
      </Fill>
    </Inline>
  );
}

import Svg, { Circle, Path } from "react-native-svg";
import { tones } from "../../theme";

const paths = {
  summary: "M3.5 17a9 9 0 1 1 17 0M12 14l4.5-4.5",
  drive: "M3.5 17a9 9 0 1 1 17 0M12 14l3-4",
  history: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  settings: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1",
  refuel: "M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3",
  vehicle: "M5 16h14M3 16v-3.5L5.2 7.6A2 2 0 0 1 7 6.4h10a2 2 0 0 1 1.8 1.2L21 12.5V16M3 12.5h18M5.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M15.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0",
  plus: "M12 5v14M5 12h14",
  back: "M19 12H5M11 18l-6-6 6-6",
  close: "M6 6l12 12M18 6L6 18",
  chevronDown: "M6 9l6 6 6-6",
  chevronLeft: "M15 18l-6-6 6-6",
  chevronRight: "M9 18l6-6-6-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  acOn: "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7",
  acOff: "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M3 3l18 18",
  calculated: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  alert: "M12 6v8M12 18h.01",
  export: "M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  import: "M12 3v12M7 10l5 5 5-5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 10h18",
  clock: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
} as const;

export type IconName = keyof typeof paths;
export const iconNames = Object.keys(paths) as IconName[];

export type IconTone = keyof typeof tones;

export function Icon({ name, size = 20, tone = "primary" }: {
  name: IconName;
  size?: 12 | 13 | 16 | 18 | 20 | 22 | 24;
  tone?: IconTone;
}) {
  const strokeWidth = name === "alert" || name === "check" ? 3 : size <= 13 ? 2 : size >= 20 ? 1.6 : 1.75;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={tones[tone]}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      <Path d={paths[name]} />
      {name === "settings" && (
        <>
          <Circle cx={15} cy={6} r={2} />
          <Circle cx={9} cy={12} r={2} />
          <Circle cx={17} cy={18} r={2} />
        </>
      )}
    </Svg>
  );
}

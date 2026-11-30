import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../theme";

export function LineIcon({
  path,
  color,
  size,
  strokeWidth = 1.75,
}: {
  path: string;
  color: string;
  size: number;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      <Path d={path} />
    </Svg>
  );
}

export function SelectionMark({ selected }: { selected: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View
      className={`h-[24px] w-[24px] items-center justify-center rounded-full ${
        selected
          ? "bg-accent dark:bg-accent-dark"
          : "border-2 border-selection-ring dark:border-selection-ring-dark"
      }`}
    >
      {selected && (
        <LineIcon path="M5 12.5l4.5 4.5L19 7.5" color={colors["on-accent"]} size={14} strokeWidth={3} />
      )}
    </View>
  );
}

const buttonStyles = {
  accent: "bg-accent dark:bg-accent-dark",
  outline: "border border-control-border dark:border-control-border-dark",
  raised: "bg-raised dark:bg-raised-dark",
  destructive: "border border-destructive dark:border-destructive-dark",
};

const buttonTextStyles: Record<keyof typeof buttonStyles, string> = {
  accent: "font-app-semibold text-on-accent dark:text-on-accent-dark",
  outline: "font-app-medium text-primary dark:text-primary-dark",
  raised: "font-app-medium text-primary dark:text-primary-dark",
  destructive: "font-app-semibold text-destructive dark:text-destructive-dark",
};

export function FlowButton({
  label,
  onPress,
  disabled = false,
  variant = "accent",
  icon,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: keyof typeof buttonStyles;
  icon?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[54px] flex-row items-center justify-center gap-[8px] rounded-[16px] px-[8px] py-[8px] ${
        buttonStyles[variant]
      } ${disabled ? "opacity-50" : "active:opacity-80"}`}
    >
      {icon}
      <Text className={`shrink text-center text-[17px] ${buttonTextStyles[variant]}`}>
        {label}
      </Text>
    </Pressable>
  );
}

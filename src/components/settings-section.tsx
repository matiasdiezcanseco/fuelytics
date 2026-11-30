import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";

export function SettingsSection({
  title,
  description,
  children,
}: PropsWithChildren<{ title: string; description?: string }>) {
  return (
    <View className="gap-[10px]">
      <View className="gap-[2px]">
        <Text
          accessibilityRole="header"
          className="font-app-semibold text-[15px] leading-[21px] text-secondary dark:text-secondary-dark"
        >
          {title}
        </Text>
        {description && (
          <Text className="font-app-body text-[14px] leading-[20px] text-tertiary dark:text-tertiary-dark">
            {description}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

export function SettingsPanel({ children }: PropsWithChildren) {
  return (
    <View className="overflow-hidden rounded-[16px] border border-border bg-panel dark:border-border-dark dark:bg-panel-dark">
      {children}
    </View>
  );
}

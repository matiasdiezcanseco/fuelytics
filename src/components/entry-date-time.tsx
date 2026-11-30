import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Keyboard, Platform, Pressable, Text, View } from "react-native";
import { useAppTheme } from "../theme";
import { FlowButton, LineIcon } from "./flow-controls";

type PickerMode = "date" | "time";

const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const otherYearFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

export function EntryDateTime({
  value,
  onChange,
  disabled = false,
}: {
  value: Date;
  onChange: (date: Date) => void;
  disabled?: boolean;
}) {
  const { colors, isDark } = useAppTheme();
  const [mode, setMode] = useState<PickerMode | null>(null);
  const now = new Date();
  const dateLabel = value.toDateString() === now.toDateString()
    ? `Today, ${dateFormat.format(value)}`
    : (value.getFullYear() === now.getFullYear() ? dateFormat : otherYearFormat).format(value);
  const timeLabel = timeFormat.format(value);

  function applySelection(picker: PickerMode, selected: Date) {
    const updated = new Date(value);
    if (picker === "date") {
      updated.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    } else {
      updated.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    }
    onChange(updated);
  }

  function openPicker(picker: PickerMode) {
    Keyboard.dismiss();
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        mode: picker,
        value,
        onValueChange: (_, selected) => applySelection(picker, selected),
      });
    } else {
      setMode(picker);
    }
  }

  return (
    <View className="gap-[8px]">
      <View className="flex-row gap-[10px]">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Date, ${dateLabel}`}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => openPicker("date")}
          className="min-h-[48px] flex-[3] flex-row items-center gap-[10px] rounded-[14px] border border-control-border bg-surface px-[12px] dark:border-control-border-dark dark:bg-surface-dark"
        >
          <LineIcon path="M3 10h18M8 3v4M16 3v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" color={colors.secondary} size={20} />
          <Text className="shrink font-app-medium text-base text-primary dark:text-primary-dark">{dateLabel}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Time, ${timeLabel}`}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => openPicker("time")}
          className="min-h-[48px] flex-[2] flex-row items-center gap-[10px] rounded-[14px] border border-control-border bg-surface px-[12px] dark:border-control-border-dark dark:bg-surface-dark"
        >
          <LineIcon path="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2" color={colors.secondary} size={20} />
          <Text className="shrink font-app-medium text-base tabular-nums text-primary dark:text-primary-dark">{timeLabel}</Text>
        </Pressable>
      </View>
      {Platform.OS === "ios" && mode && !disabled && (
        <>
          <DateTimePicker
            key={mode}
            value={value}
            mode={mode}
            display="spinner"
            themeVariant={isDark ? "dark" : "light"}
            onValueChange={(_, selected) => applySelection(mode, selected)}
          />
          <FlowButton label="Done" variant="outline" onPress={() => setMode(null)} />
        </>
      )}
    </View>
  );
}

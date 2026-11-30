import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Keyboard, Platform } from "react-native";
import { useAppTheme } from "../theme";
import { Button, ListRow, Panel, Stack } from "./ui";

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
  const { isDark } = useAppTheme();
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
    <Stack gap="small">
      <Panel padding="list">
        <ListRow
          label="Date"
          value={dateLabel}
          accessibilityLabel={`Date, ${dateLabel}`}
          chevron
          divider
          disabled={disabled}
          onPress={() => openPicker("date")}
        />
        <ListRow
          label="Time"
          value={timeLabel}
          accessibilityLabel={`Time, ${timeLabel}`}
          chevron
          disabled={disabled}
          onPress={() => openPicker("time")}
        />
      </Panel>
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
          <Button label="Done" variant="secondary" onPress={() => setMode(null)} />
        </>
      )}
    </Stack>
  );
}

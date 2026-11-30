import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { BackupSection } from "../../components/backup-section";
import { LineIcon, SelectionMark } from "../../components/flow-controls";
import { SettingsPanel, SettingsSection } from "../../components/settings-section";
import { VehiclesSection } from "../../components/vehicles-section";
import type { UnitPreferences, Units } from "../../domain";
import { useUpdateSettingsPreferences } from "../../state/app-queries";
import { useAppStore } from "../../state/app-store";
import { useAppTheme } from "../../theme";

type UnitGroup = keyof UnitPreferences;
type UnitField = keyof Units;
type UnitValue = Units[UnitField];
type OpenPicker = { group: UnitGroup; field: UnitField };

const unitSections = {
  displayUnits: {
    title: "Display units",
    description: "How Summary and History show numbers.",
    volumeLabel: "Volume",
  },
  inputUnits: {
    title: "Input units",
    description:
      "What the drive and refuel forms ask for first. Each form can still switch units for one entry.",
    volumeLabel: "Refuel volume",
  },
};

const unitGroups: readonly UnitGroup[] = ["displayUnits", "inputUnits"];
const unitFields: readonly UnitField[] = ["distance", "volume", "consumption", "speed"];
const unitOptions: { [Field in UnitField]: readonly Units[Field][] } = {
  distance: ["km", "mi"],
  volume: ["L", "gal"],
  consumption: ["L/100 km", "km/L", "mpg"],
  speed: ["km/h", "mph"],
};

const unitLabels: Record<UnitValue, string> = {
  km: "km",
  mi: "mi",
  L: "litres",
  gal: "gallons",
  "L/100 km": "L/100 km",
  "km/L": "km/L",
  mpg: "mpg",
  "km/h": "km/h",
  mph: "mph",
};

const currencies = [
  { value: "PEN", label: "PEN, S/" },
  { value: "USD", label: "USD, $" },
] as const;

function unitFieldLabel(group: UnitGroup, field: UnitField) {
  const labels = {
    distance: "Distance",
    volume: unitSections[group].volumeLabel,
    consumption: "Consumption",
    speed: "Speed",
  };
  return labels[field];
}

export default function SettingsScreen() {
  const router = useRouter();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { colors } = useAppTheme();
  const displayUnits = useAppStore((state) => state.displayUnits);
  const inputUnits = useAppStore((state) => state.inputUnits);
  const currency = useAppStore((state) => state.currency);
  const preferences = { displayUnits, inputUnits };
  const update = useUpdateSettingsPreferences();
  const [picker, setPicker] = useState<OpenPicker | null>(null);

  useEffect(() => {
    if (section === "vehicles") {
      scroll.current?.scrollTo({ y: 0, animated: false });
      router.setParams({ section: undefined });
    }
  }, [router, section]);

  function closePicker() {
    if (update.isPending) return;
    setPicker(null);
    update.reset();
  }

  function selectUnit(value: UnitValue) {
    if (!picker || update.isPending) return;
    const { group, field } = picker;
    if (preferences[group][field] === value) {
      closePicker();
      return;
    }
    update.mutate({ group, units: { [field]: value } }, { onSuccess: () => setPicker(null) });
  }

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-background dark:bg-background-dark"
    >
      <ScrollView
        ref={scroll}
        contentContainerStyle={{ gap: 28, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 }}
      >
        <Text
          accessibilityRole="header"
          className="font-app-semibold text-[28px] leading-[39px] text-primary dark:text-primary-dark"
        >
          Settings
        </Text>

        <VehiclesSection />

        {unitGroups.map((group) => {
          const { title, description } = unitSections[group];
          return (
            <SettingsSection key={group} title={title} description={description}>
              <SettingsPanel>
                {unitFields.map((field, index) => {
                  const label = unitFieldLabel(group, field);
                  const value = unitLabels[preferences[group][field]];
                  return (
                    <Pressable
                      key={field}
                      accessibilityRole="button"
                      accessibilityLabel={`${title}, ${label}`}
                      accessibilityValue={{ text: value }}
                      accessibilityState={{ disabled: update.isPending }}
                      disabled={update.isPending}
                      onPress={() => {
                        update.reset();
                        setPicker({ group, field });
                      }}
                      className={`min-h-[52px] flex-row items-center gap-[12px] px-[16px] py-[8px] active:bg-raised dark:active:bg-raised-dark ${
                        index < unitFields.length - 1 ? "border-b border-border dark:border-border-dark" : ""
                      }`}
                    >
                      <Text className="flex-1 font-app-body text-[16px] text-primary dark:text-primary-dark">
                        {label}
                      </Text>
                      <Text className="font-app-medium text-[16px] text-strong-muted dark:text-strong-muted-dark">
                        {value}
                      </Text>
                      <LineIcon size={18} color={colors.tertiary} path="M9 18l6-6-6-6" strokeWidth={2} />
                    </Pressable>
                  );
                })}
              </SettingsPanel>
            </SettingsSection>
          );
        })}

        <SettingsSection title="Currency" description="Changes the label only. Amounts are not converted.">
          <View
            accessibilityRole="radiogroup"
            className="flex-row gap-[4px] rounded-[14px] border border-border bg-panel p-[4px] dark:border-border-dark dark:bg-panel-dark"
          >
            {currencies.map(({ value, label }) => {
              const selected = currency === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: update.isPending }}
                  disabled={update.isPending}
                  onPress={() => {
                    if (!selected) update.mutate({ currency: value });
                  }}
                  className={`min-h-[44px] flex-1 items-center justify-center rounded-[10px] px-[8px] py-[6px] active:opacity-80 ${
                    selected ? "bg-raised dark:bg-raised-dark" : ""
                  }`}
                >
                  <Text
                    className={`text-center text-[16px] ${
                      selected
                        ? "font-app-semibold text-primary dark:text-primary-dark"
                        : "font-app-medium text-secondary dark:text-secondary-dark"
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {!picker && update.isError && <SaveError />}
        </SettingsSection>
        <BackupSection />
      </ScrollView>

      {picker && (
        <UnitPicker
          title={unitFieldLabel(picker.group, picker.field)}
          options={unitOptions[picker.field]}
          value={preferences[picker.group][picker.field]}
          pending={update.isPending}
          failed={update.isError}
          onClose={closePicker}
          onSelect={selectUnit}
        />
      )}
    </SafeAreaView>
  );
}

function SaveError() {
  return (
    <Text accessibilityRole="alert" className="font-app-body text-[14px] text-warning-text dark:text-warning-text-dark">
      The change couldn’t be saved. Try again.
    </Text>
  );
}

function UnitPicker({
  title,
  options,
  value,
  pending,
  failed,
  onClose,
  onSelect,
}: {
  title: string;
  options: readonly UnitValue[];
  value: UnitValue;
  pending: boolean;
  failed: boolean;
  onClose: () => void;
  onSelect: (value: UnitValue) => void;
}) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(4, 6, 9, 0.74)" }]}
        />
        <View
          accessibilityViewIsModal
          className="gap-[18px] rounded-t-[24px] border-t border-control-border bg-surface pt-[10px] dark:border-control-border-dark dark:bg-surface-dark"
          style={{
            maxHeight: height * 0.9,
            paddingBottom: 28 + insets.bottom,
            paddingLeft: 20 + insets.left,
            paddingRight: 20 + insets.right,
          }}
        >
          <View className="h-[5px] w-[40px] self-center rounded-full bg-control-border dark:bg-[#4A5564]" />
          <View className="flex-row items-center justify-between gap-[12px]">
            <Text
              accessibilityRole="header"
              className="shrink font-app-semibold text-[20px] text-primary dark:text-primary-dark"
            >
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              accessibilityState={{ disabled: pending }}
              disabled={pending}
              onPress={onClose}
              className="h-[44px] w-[44px] items-center justify-center rounded-full bg-border dark:bg-border-dark"
            >
              <LineIcon size={18} color={colors.primary} path="M6 6l12 12M18 6L6 18" strokeWidth={2} />
            </Pressable>
          </View>
          <ScrollView
            accessibilityRole="radiogroup"
            className="shrink"
            contentContainerStyle={{ gap: 8 }}
          >
            {options.map((option) => {
              const selected = value === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: pending }}
                  disabled={pending}
                  onPress={() => onSelect(option)}
                  className={`min-h-[52px] flex-row items-center justify-between gap-[12px] rounded-[16px] border-2 bg-panel px-[16px] py-[8px] active:opacity-80 dark:bg-panel-dark ${
                    selected ? "border-accent dark:border-accent-dark" : "border-transparent"
                  }`}
                >
                  <Text className="shrink font-app-medium text-[16px] text-primary dark:text-primary-dark">
                    {unitLabels[option]}
                  </Text>
                  <SelectionMark selected={selected} />
                </Pressable>
              );
            })}
          </ScrollView>
          {failed && <SaveError />}
        </View>
      </View>
    </Modal>
  );
}

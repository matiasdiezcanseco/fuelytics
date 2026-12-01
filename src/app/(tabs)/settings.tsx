import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import type { ScrollView } from "react-native";
import { BackupSection } from "../../components/backup-section";
import {
  Banner, BottomSheet, ListRow, Panel, Screen, ScreenHeader, Section, SegmentedControl, SelectionIndicator,
} from "../../components/ui";
import { VehiclesSection } from "../../components/vehicles-section";
import { consumptionUnits, type UnitPreferences, type Units } from "../../domain";
import { useUpdateSettingsPreferences } from "../../state/app-queries";
import { useAppStore } from "../../state/app-store";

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
    description: "What the forms ask for first. Each entry can still switch.",
    volumeLabel: "Refuel volume",
  },
};

const unitGroups: readonly UnitGroup[] = ["displayUnits", "inputUnits"];
const unitFields: readonly UnitField[] = ["distance", "volume", "consumption", "speed"];
const unitOptions: { [Field in UnitField]: readonly Units[Field][] } = {
  distance: ["km", "mi"],
  volume: ["L", "gal"],
  consumption: consumptionUnits,
  speed: ["km/h", "mph"],
};

const unitLabels: Record<UnitValue, string> = {
  km: "km",
  mi: "mi",
  L: "litres",
  gal: "gallons",
  "L/100 km": "L/100 km",
  "km/L": "km/L",
  "km/gal": "km/gal",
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
  const displayUnits = useAppStore((state) => state.displayUnits);
  const inputUnits = useAppStore((state) => state.inputUnits);
  const currency = useAppStore((state) => state.currency);
  const preferences = { displayUnits, inputUnits };
  const update = useUpdateSettingsPreferences();
  const [picker, setPicker] = useState<OpenPicker | null>(null);
  // Keep the last picker's content while its sheet slides away.
  const [shownPicker, setShownPicker] = useState<OpenPicker | null>(null);
  if (picker && picker !== shownPicker) setShownPicker(picker);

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
    <>
      <Screen scrollRef={scroll} safeArea="tab">
        <ScreenHeader title="Settings" variant="page" />

        <VehiclesSection />

        {unitGroups.map((group) => {
          const { title, description } = unitSections[group];
          return (
            <Section key={group} heading={title} description={description}>
              <Panel padding="list">
                {unitFields.map((field, index) => {
                  const label = unitFieldLabel(group, field);
                  const value = unitLabels[preferences[group][field]];
                  return (
                    <ListRow
                      key={field}
                      label={label}
                      value={value}
                      chevron
                      divider={index < unitFields.length - 1}
                      accessibilityLabel={`${title}, ${label}`}
                      accessibilityValue={value}
                      disabled={update.isPending}
                      onPress={() => {
                        update.reset();
                        setPicker({ group, field });
                      }}
                    />
                  );
                })}
              </Panel>
            </Section>
          );
        })}

        <Section heading="Currency" description="Changes the label only. Amounts are not converted.">
          <SegmentedControl
            accessibilityLabel="Currency"
            options={currencies}
            value={currency}
            disabled={update.isPending}
            onChange={(value) => {
              if (value !== currency) update.mutate({ currency: value });
            }}
          />
          {!picker && update.isError && <SaveError />}
        </Section>
        <BackupSection />
      </Screen>

      {shownPicker && (
        <UnitPicker
          visible={picker !== null}
          title={unitFieldLabel(shownPicker.group, shownPicker.field)}
          options={unitOptions[shownPicker.field]}
          value={preferences[shownPicker.group][shownPicker.field]}
          pending={update.isPending}
          failed={update.isError}
          onClose={closePicker}
          onSelect={selectUnit}
        />
      )}
    </>
  );
}

function SaveError() {
  return <Banner tone="error" message="The change couldn’t be saved. Try again." />;
}

function UnitPicker({
  visible,
  title,
  options,
  value,
  pending,
  failed,
  onClose,
  onSelect,
}: {
  visible: boolean;
  title: string;
  options: readonly UnitValue[];
  value: UnitValue;
  pending: boolean;
  failed: boolean;
  onClose: () => void;
  onSelect: (value: UnitValue) => void;
}) {
  return (
    <BottomSheet visible={visible} title={title} onClose={onClose} closeDisabled={pending}>
      <Panel variant="sheet" padding="list" accessibilityRole="radiogroup">
        {options.map((option, index) => {
          const selected = value === option;
          return (
            <ListRow
              key={option}
              variant="choice"
              label={unitLabels[option]}
              selected={selected}
              trailing={<SelectionIndicator selected={selected} />}
              divider={index < options.length - 1}
              disabled={pending}
              onPress={() => onSelect(option)}
            />
          );
        })}
      </Panel>
      {failed && <SaveError />}
    </BottomSheet>
  );
}

import { useState, type ComponentProps } from "react";
import { Keyboard } from "react-native";
import { BottomSheet, InputRow, ListRow, Panel, SelectionIndicator } from "./ui";

type UnitInputProps<Unit extends string> = Omit<
  Extract<ComponentProps<typeof InputRow>, { fields?: never }>,
  "unit"
> & {
  unit: Unit;
  unitLabel: string;
  options: readonly Unit[];
  onUnitChange: (unit: Unit) => void;
};

export function EntryUnitInputRow<Unit extends string>({
  unit, unitLabel, options, onUnitChange, ...row
}: UnitInputProps<Unit>) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <InputRow
        {...row}
        unit={{
          label: unit,
          accessibilityLabel: `${unitLabel}: ${unit}. Change`,
          onPress: () => {
            Keyboard.dismiss();
            setOpen(true);
          },
        }}
      />
      {open && (
        <BottomSheet title={unitLabel} onClose={() => setOpen(false)}>
          <Panel variant="sheet" padding="list">
            {options.map((option, index) => (
              <ListRow
                key={option}
                variant="choice"
                label={option}
                selected={option === unit}
                trailing={<SelectionIndicator selected={option === unit} />}
                divider={index < options.length - 1}
                disabled={row.disabled}
                onPress={() => {
                  onUnitChange(option);
                  setOpen(false);
                }}
              />
            ))}
          </Panel>
        </BottomSheet>
      )}
    </>
  );
}

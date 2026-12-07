import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, type ScrollView } from "react-native";
import { createStore, useStore } from "zustand";
import { formatConsumptionInput } from "../components/drive-format";
import { useFieldChain } from "../components/field-chain";
import { DeleteEntryButton, EntryFormHeader, EntryLoadState, useEntryDeletion } from "../components/entry-actions";
import { EntryDateTime } from "../components/entry-date-time";
import { formatDraftReading, readDraftReading } from "../components/entry-readings";
import { EntryUnitInputRow } from "../components/entry-unit-input-row";
import { Banner, Button, InputRow, ListRow, Panel, Screen, Section, SegmentedControl, Stack, Text, ValueWithUnit, type TextInputHandle } from "../components/ui";
import {
  completeDrive,
  consumptionUnits,
  distanceFromKm,
  driveInputForEdit,
  speedFromKmh,
  volumeFromLitres,
  type Drive,
  type Units,
} from "../domain";
import { useAppStore } from "../state/app-store";
import { useDeleteDrive, useDrivesQuery, useSaveDrive } from "../state/drive-queries";

type DriveDraft = {
  recordedAt: Date;
  units: Units;
  distance: string;
  hours: string;
  minutes: string;
  speed: string;
  consumption: string;
  acOn?: boolean;
};

const readingFormat = new Intl.NumberFormat(undefined, { useGrouping: false, maximumFractionDigits: 1 });
const smallReadingFormat = new Intl.NumberFormat(undefined, {
  useGrouping: false,
  maximumSignificantDigits: 2,
});

function formatReading(value: number) {
  return (value > 0 && value < 0.1 ? smallReadingFormat : readingFormat).format(value);
}

function readDuration(hours: string, minutes: string) {
  const hourValue = readDraftReading(hours);
  const minuteValue = readDraftReading(minutes);
  if (hourValue === undefined && minuteValue === undefined) return undefined;
  const h = hourValue ?? 0;
  const min = minuteValue ?? 0;
  return Number.isInteger(h) && Number.isInteger(min) && h >= 0 && min >= 0 ? h * 60 + min : NaN;
}

export default function DriveScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const drives = useDrivesQuery(id === undefined ? null : activeVehicleId);
  const original = drives.data?.find((drive) => drive.id === id);
  if (id !== undefined && !original) {
    return (
      <EntryLoadState
        kind="drive"
        pending={activeVehicleId !== null && drives.isPending}
        retry={drives.isError ? () => void drives.refetch() : undefined}
      />
    );
  }
  return <DriveForm key={original?.id} original={original} />;
}

function DriveForm({ original }: { original?: Drive }) {
  const router = useRouter();
  const navigation = useNavigation();
  const inputUnits = useAppStore((state) => state.inputUnits);
  const fuelUnit = useAppStore((state) => state.displayUnits.volume);
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const vehicleId = original?.vehicleId ?? activeVehicleId;
  const [originalInput] = useState(() => original ? driveInputForEdit(original, inputUnits) : {});
  const [draftStore] = useState(() =>
    createStore<DriveDraft>(() => ({
      recordedAt: original?.recordedAt ?? new Date(),
      units: inputUnits,
      distance: formatDraftReading(originalInput.distance),
      hours: originalInput.durationMinutes === undefined ? "" : String(Math.floor(originalInput.durationMinutes / 60)),
      minutes: formatDraftReading(originalInput.durationMinutes === undefined ? undefined : originalInput.durationMinutes % 60),
      speed: formatDraftReading(originalInput.speed),
      consumption: formatConsumptionInput(originalInput.consumption),
      acOn: originalInput.acOn,
    })),
  );
  const draft = useStore(draftStore);
  const setDraft = draftStore.setState;
  const { units } = draft;
  const initialDraft = draftStore.getInitialState();
  const save = useSaveDrive();
  const remove = useDeleteDrive();
  const { confirmEntryDeletion, deletionDialog } = useEntryDeletion();
  const pending = save.isPending || remove.isPending;
  const writing = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [showErrors, setShowErrors] = useState(false);

  const result = completeDrive(
    {
      distance: readDraftReading(draft.distance, units.distance === initialDraft.units.distance ? originalInput.distance : undefined),
      durationMinutes: draft.hours === initialDraft.hours && draft.minutes === initialDraft.minutes
        ? originalInput.durationMinutes
        : readDuration(draft.hours, draft.minutes),
      speed: readDraftReading(draft.speed, units.speed === initialDraft.units.speed ? originalInput.speed : undefined),
      consumption: readDraftReading(
        draft.consumption,
        units.consumption === initialDraft.units.consumption ? originalInput.consumption : undefined,
        formatConsumptionInput,
      ),
      acOn: draft.acOn,
    },
    units,
  );
  const { drive, trip, calculatedField, warnings, fuelUsedLitres } = result;
  const errors = showErrors ? result.errors : {};
  const distance = calculatedField === "distance" && trip.distanceKm !== undefined
    ? formatReading(distanceFromKm(trip.distanceKm, units.distance))
    : undefined;
  const speed = calculatedField === "speed" && trip.speedKmh !== undefined
    ? formatReading(speedFromKmh(trip.speedKmh, units.speed))
    : undefined;
  const duration = calculatedField === "duration" ? trip.durationMinutes : undefined;
  const splitDuration = duration === undefined ? undefined : Number(duration.toFixed(1)) || duration;
  const hours = splitDuration === undefined ? undefined : Math.floor(splitDuration / 60);
  const minutes = splitDuration === undefined ? undefined : splitDuration % 60;

  const distanceInput = useRef<TextInputHandle>(null);
  const hoursInput = useRef<TextInputHandle>(null);
  const minutesInput = useRef<TextInputHandle>(null);
  const speedInput = useRef<TextInputHandle>(null);
  const consumptionInput = useRef<TextInputHandle>(null);
  // Calculated readings are left out so the chain only stops where the user has something to enter.
  const chainField = useFieldChain([
    { ref: distanceInput, skip: distance !== undefined },
    { ref: hoursInput, skip: duration !== undefined },
    { ref: minutesInput, skip: duration !== undefined },
    { ref: speedInput, skip: speed !== undefined },
    { ref: consumptionInput },
  ]);

  function saveDrive() {
    if (writing.current) return;
    Keyboard.dismiss();
    if (!drive || vehicleId === null) {
      setShowErrors(true);
      if (result.errors.trip || result.errors.distance || result.errors.duration || result.errors.speed) {
        scroll.current?.scrollTo({ y: 0, animated: true });
      }
      return;
    }

    writing.current = true;
    save.mutate(
      { ...drive, id: original?.id, vehicleId, recordedAt: draft.recordedAt },
      {
        onSuccess: () => router.dismissTo("/history"),
        onSettled: () => {
          writing.current = false;
        },
      },
    );
  }

  function requestDelete() {
    if (!original || writing.current) return;
    confirmEntryDeletion("drive", async () => {
      if (writing.current) return;
      writing.current = true;
      try {
        await remove.mutateAsync({ id: original.id, vehicleId: original.vehicleId });
        if (navigation.isFocused()) router.dismissTo("/history");
      } finally {
        writing.current = false;
      }
    });
  }

  return (
    <>
      <Screen
        variant="form"
        gap="form"
        scrollRef={scroll}
        header={<EntryFormHeader title={original ? "Edit drive" : "New drive"} vehicleId={vehicleId} disabled={pending} />}
        footer={
          <Stack gap="small">
            {save.isError && <Banner tone="error" message="Couldn’t save this Drive. Try again." />}
            <Button label={save.isPending ? "Saving drive…" : "Save drive"} onPress={saveDrive} disabled={pending} />
            {original && <DeleteEntryButton kind="drive" pending={remove.isPending} disabled={pending} onPress={requestDelete} />}
          </Stack>
        }
      >
        <EntryDateTime value={draft.recordedAt} onChange={(recordedAt) => setDraft({ recordedAt })} disabled={pending} />

        <Section heading="Trip" description="Enter any two. The third is worked out for you.">
          {errors.trip && (
            <Text variant="caption" tone="error" accessibilityRole="alert" accessibilityLiveRegion="polite">
              {errors.trip}
            </Text>
          )}
          <Panel padding="list">
            <EntryUnitInputRow
              label="Distance"
              field={{
                ...chainField(0),
                value: draft.distance,
                placeholder: distance ?? "—",
                onChangeText: (value) => setDraft({ distance: value }),
              }}
              calculated={distance !== undefined}
              unit={units.distance}
              unitLabel="Distance unit"
              options={["km", "mi"]}
              onUnitChange={(unit) => setDraft({ units: { ...units, distance: unit } })}
              error={errors.distance}
              disabled={pending}
              divider
            />
            <InputRow
              label="Driving time"
              fields={[
                {
                  ...chainField(1),
                  accessibilityLabel: "Hours",
                  value: draft.hours,
                  placeholder: hours === undefined ? "—" : formatReading(hours),
                  suffix: "h",
                  inputMode: "numeric",
                  onChangeText: (value) => setDraft({ hours: value }),
                },
                {
                  ...chainField(2),
                  accessibilityLabel: "Minutes",
                  value: draft.minutes,
                  placeholder: minutes === undefined ? "—" : formatReading(minutes),
                  suffix: "min",
                  inputMode: "numeric",
                  onChangeText: (value) => setDraft({ minutes: value }),
                },
              ]}
              calculated={duration !== undefined}
              error={errors.duration}
              disabled={pending}
              divider
            />
            <EntryUnitInputRow
              label="Average speed"
              field={{
                ...chainField(3),
                value: draft.speed,
                placeholder: speed ?? "—",
                onChangeText: (value) => setDraft({ speed: value }),
              }}
              calculated={speed !== undefined}
              unit={units.speed}
              unitLabel="Speed unit"
              options={["km/h", "mph"]}
              onUnitChange={(unit) => setDraft({ units: { ...units, speed: unit } })}
              error={errors.speed}
              warning={warnings.speed}
              disabled={pending}
            />
          </Panel>
        </Section>

        <Section heading="From the car">
          <Panel padding="list">
            <EntryUnitInputRow
              label="Consumption"
              field={{
                ...chainField(4),
                accessibilityLabel: "Consumption shown by the car",
                value: draft.consumption,
                placeholder: "—",
                onChangeText: (value) => setDraft({ consumption: value }),
              }}
              unit={units.consumption}
              unitLabel="Consumption unit"
              options={consumptionUnits}
              onUnitChange={(unit) => setDraft({ units: { ...units, consumption: unit } })}
              error={errors.consumption}
              warning={warnings.consumption}
              disabled={pending}
              divider
            />
            <ListRow
              variant="control"
              label="Air conditioning"
              error={errors.acOn}
              trailing={
                <SegmentedControl
                  variant="inline"
                  accessibilityLabel="Air conditioning"
                  options={[{ label: "On", value: "on" }, { label: "Off", value: "off" }]}
                  value={draft.acOn === undefined ? undefined : draft.acOn ? "on" : "off"}
                  onChange={(value) => setDraft({ acOn: value === "on" })}
                  disabled={pending}
                />
              }
            />
          </Panel>
        </Section>

        <Panel variant="outline" padding="list">
          <ListRow
            variant="outline"
            label="Fuel used on this drive"
            status={fuelUsedLitres === null ? undefined : "good"}
            trailing={
              <ValueWithUnit
                variant="result"
                value={fuelUsedLitres === null ? "—" : formatReading(volumeFromLitres(fuelUsedLitres, fuelUnit))}
                unit={fuelUsedLitres === null ? undefined : fuelUnit}
              />
            }
          />
        </Panel>
      </Screen>
      {deletionDialog}
    </>
  );
}

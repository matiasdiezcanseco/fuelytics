import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStore, useStore } from "zustand";
import { confirmEntryDeletion, DeleteEntryButton, EntryFormHeader, EntryLoadState } from "../components/entry-actions";
import {
  EntryField,
  EntryMessage,
  EntryReading,
  EntryUnitToggle,
  formatDraftReading,
  readDraftReading,
} from "../components/entry-fields";
import { EntryDateTime } from "../components/entry-date-time";
import { FlowButton, LineIcon } from "../components/flow-controls";
import type { Drive } from "../db/drive-repository";
import {
  completeDrive,
  distanceFromKm,
  driveInputForEdit,
  speedFromKmh,
  volumeFromLitres,
  type Units,
} from "../domain";
import { useAppStore } from "../state/app-store";
import { useDeleteDrive, useDrivesQuery, useSaveDrive } from "../state/drive-queries";
import { useAppTheme } from "../theme";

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
  const { colors } = useAppTheme();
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
      consumption: formatDraftReading(originalInput.consumption),
      acOn: originalInput.acOn,
    })),
  );
  const draft = useStore(draftStore);
  const setDraft = draftStore.setState;
  const { units } = draft;
  const initialDraft = draftStore.getInitialState();
  const save = useSaveDrive();
  const remove = useDeleteDrive();
  const pending = save.isPending || remove.isPending;
  const writing = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [showConsumptionUnits, setShowConsumptionUnits] = useState(false);

  const result = completeDrive(
    {
      distance: readDraftReading(draft.distance, units.distance === initialDraft.units.distance ? originalInput.distance : undefined),
      durationMinutes: draft.hours === initialDraft.hours && draft.minutes === initialDraft.minutes
        ? originalInput.durationMinutes
        : readDuration(draft.hours, draft.minutes),
      speed: readDraftReading(draft.speed, units.speed === initialDraft.units.speed ? originalInput.speed : undefined),
      consumption: readDraftReading(draft.consumption, units.consumption === initialDraft.units.consumption ? originalInput.consumption : undefined),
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
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <EntryFormHeader title={original ? "Edit drive" : "New drive"} disabled={pending} />

        <ScrollView
          ref={scroll}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, gap: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 }}
        >
          <EntryDateTime value={draft.recordedAt} onChange={(recordedAt) => setDraft({ recordedAt })} disabled={pending} />

          <View className="mt-[8px] gap-[18px] rounded-[18px] border border-border bg-panel px-[16px] pb-[18px] pt-[22px] dark:border-border-dark dark:bg-panel-dark">
            <Text accessibilityRole="header" className="absolute left-[16px] top-[-11px] bg-background px-[6px] font-app-semibold text-[15px] text-primary dark:bg-background-dark dark:text-primary-dark">
              Trip
            </Text>
            <Text className="font-app-body text-sm text-secondary dark:text-secondary-dark">
              Enter any two of these. The third is worked out for you.
            </Text>
            {errors.trip && <EntryMessage message={errors.trip} />}

            <EntryField
              label="Distance"
              calculatedFrom={distance === undefined ? undefined : "driving time and average speed"}
              error={errors.distance}
            >
              <View className="flex-row gap-[8px]">
                <EntryReading
                  label="Distance"
                  value={draft.distance}
                  calculated={distance}
                  editable={!pending}
                  onChange={(value) => setDraft({ distance: value })}
                />
                <EntryUnitToggle
                  label="Distance unit"
                  options={["km", "mi"]}
                  value={units.distance}
                  disabled={pending}
                  onChange={(unit) => setDraft({ units: { ...units, distance: unit } })}
                />
              </View>
            </EntryField>

            <EntryField
              label="Driving time"
              calculatedFrom={duration === undefined ? undefined : "distance and average speed"}
              error={errors.duration}
            >
              <View className="flex-row gap-[8px]">
                <EntryReading
                  label="Hours"
                  value={draft.hours}
                  suffix="h"
                  calculated={hours === undefined ? undefined : formatReading(hours)}
                  editable={!pending}
                  onChange={(value) => setDraft({ hours: value })}
                />
                <EntryReading
                  label="Minutes"
                  value={draft.minutes}
                  suffix="min"
                  calculated={minutes === undefined ? undefined : formatReading(minutes)}
                  editable={!pending}
                  onChange={(value) => setDraft({ minutes: value })}
                />
              </View>
            </EntryField>

            <EntryField
              label="Average speed"
              calculatedFrom={speed === undefined ? undefined : "distance and time"}
              error={errors.speed}
            >
              <View className="flex-row gap-[8px]">
                <EntryReading
                  label="Average speed"
                  value={draft.speed}
                  calculated={speed}
                  editable={!pending}
                  onChange={(value) => setDraft({ speed: value })}
                />
                <EntryUnitToggle
                  label="Speed unit"
                  options={["km/h", "mph"]}
                  value={units.speed}
                  disabled={pending}
                  onChange={(unit) => setDraft({ units: { ...units, speed: unit } })}
                />
              </View>
              {warnings.speed && <EntryMessage message={warnings.speed} warning />}
            </EntryField>
          </View>

          <EntryField label="Consumption shown by the car" error={errors.consumption}>
            <View className="flex-row gap-[8px]">
              <EntryReading
                label="Consumption shown by the car"
                value={draft.consumption}
                editable={!pending}
                onSurface
                onChange={(value) => setDraft({ consumption: value })}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Change consumption unit, ${units.consumption}`}
                accessibilityState={{ expanded: showConsumptionUnits, disabled: pending }}
                disabled={pending}
                onPress={() => setShowConsumptionUnits(!showConsumptionUnits)}
                className="min-h-[54px] flex-row items-center gap-[6px] rounded-[12px] border border-control-border bg-surface px-[12px] dark:border-control-border-dark dark:bg-surface-dark"
              >
                <Text className="font-app-semibold text-[15px] text-primary dark:text-primary-dark">{units.consumption}</Text>
                <LineIcon path="m6 9 6 6 6-6" color={colors.secondary} size={14} />
              </Pressable>
            </View>
            {showConsumptionUnits && (
              <EntryUnitToggle
                label="Consumption unit"
                options={["L/100 km", "km/L", "mpg"]}
                value={units.consumption}
                disabled={pending}
                onChange={(consumption) => {
                  setDraft({ units: { ...units, consumption } });
                  setShowConsumptionUnits(false);
                }}
              />
            )}
            {warnings.consumption && <EntryMessage message={warnings.consumption} warning />}
          </EntryField>

          <EntryField label="Air conditioning" error={errors.acOn}>
            <View className="flex-row gap-[8px]">
              {[true, false].map((acOn) => (
                <Pressable
                  key={String(acOn)}
                  accessibilityRole="radio"
                  accessibilityLabel={acOn ? "AC on" : "AC off"}
                  accessibilityState={{ checked: draft.acOn === acOn, disabled: pending }}
                  disabled={pending}
                  onPress={() => setDraft({ acOn })}
                  className={`min-h-[52px] flex-1 flex-row items-center justify-center gap-[8px] rounded-[14px] ${
                    draft.acOn === acOn
                      ? "border-2 border-primary bg-border dark:border-primary-dark dark:bg-border-dark"
                      : "border border-control-border bg-surface dark:border-control-border-dark dark:bg-surface-dark"
                  }`}
                >
                  {acOn && <LineIcon path="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" color={colors["ac-on"]} size={18} />}
                  <Text className="font-app-medium text-base text-primary dark:text-primary-dark">{acOn ? "On" : "Off"}</Text>
                </Pressable>
              ))}
            </View>
          </EntryField>

          <View className="flex-row items-center justify-between gap-[10px] rounded-[16px] border border-border bg-panel px-[18px] py-[14px] dark:border-border-dark dark:bg-panel-dark">
            <LineIcon path="M12 3c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 9 7 12 3Z" color={colors.accent} size={20} />
            <Text className="flex-1 font-app-body text-base text-strong-muted dark:text-strong-muted-dark">Fuel used on this drive</Text>
            <Text className="shrink text-right font-app-readout-semibold text-[26px] tabular-nums text-primary dark:text-primary-dark">
              {fuelUsedLitres === null ? "—" : formatReading(volumeFromLitres(fuelUsedLitres, fuelUnit))}
              {fuelUsedLitres !== null && (
                <Text className="font-app-body text-base text-secondary dark:text-secondary-dark"> {fuelUnit}</Text>
              )}
            </Text>
          </View>

          <View className="mt-auto gap-[8px]">
            {save.isError && <EntryMessage message="Couldn’t save this Drive. Try again." />}
            <FlowButton label={save.isPending ? "Saving drive…" : "Save drive"} onPress={saveDrive} disabled={pending} />
            {original && <DeleteEntryButton kind="drive" pending={remove.isPending} disabled={pending} onPress={requestDelete} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStore, useStore } from "zustand";
import { confirmEntryDeletion, DeleteEntryButton, EntryFormHeader, EntryLoadState } from "../components/entry-actions";
import { EntryDateTime } from "../components/entry-date-time";
import {
  EntryField,
  EntryMessage,
  EntryReading,
  EntryUnitToggle,
  formatDraftReading,
  readDraftReading,
} from "../components/entry-fields";
import { FlowButton, LineIcon } from "../components/flow-controls";
import { currencySymbol, formatRefuelPrice } from "../components/refuel-price";
import type { Refuel } from "../db/refuel-repository";
import { completeRefuel, refuelInputForEdit, volumeFromLitres, type VolumeUnit } from "../domain";
import { useAppStore } from "../state/app-store";
import { useDeleteRefuel, useRefuelsQuery, useSaveRefuel } from "../state/refuel-queries";
import { useAppTheme } from "../theme";

type RefuelDraft = {
  recordedAt: Date;
  volumeUnit: VolumeUnit;
  volume: string;
  totalPrice: string;
  pricePerGallon: string;
};

const readingFormat = new Intl.NumberFormat(undefined, {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const smallReadingFormat = new Intl.NumberFormat(undefined, {
  useGrouping: false,
  maximumSignificantDigits: 2,
});

function formatReading(value: number) {
  return (value < 0.01 ? smallReadingFormat : readingFormat).format(value);
}

function recentPricePerGallon(refuels: readonly Refuel[], recordedAt: Date, editedId?: string) {
  // The repository supplies the Active Vehicle's Refuels newest first.
  const prices: number[] = [];
  for (const refuel of refuels) {
    if (refuel.id === editedId || refuel.recordedAt > recordedAt) continue;
    prices.push(refuel.pricePerGallon);
    if (prices.length === 5) break;
  }

  if (prices.length === 0) return undefined;
  prices.sort((a, b) => a - b);
  const middle = Math.floor(prices.length / 2);
  return prices.length % 2 === 0
    ? prices[middle - 1] / 2 + prices[middle] / 2
    : prices[middle];
}

export default function RefuelScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const refuels = useRefuelsQuery(activeVehicleId);
  const original = refuels.data?.find((refuel) => refuel.id === id);
  if (id !== undefined && !original) {
    return (
      <EntryLoadState
        kind="refuel"
        pending={activeVehicleId !== null && refuels.isPending}
        retry={refuels.isError ? () => void refuels.refetch() : undefined}
      />
    );
  }
  return <RefuelForm key={original?.id} original={original} refuels={refuels.data ?? []} />;
}

function RefuelForm({ original, refuels }: { original?: Refuel; refuels: readonly Refuel[] }) {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const inputVolumeUnit = useAppStore((state) => state.inputUnits.volume);
  const currency = useAppStore((state) => state.currency);
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const vehicleId = original?.vehicleId ?? activeVehicleId;
  const [originalInput] = useState(() => original ? refuelInputForEdit(original, { volume: inputVolumeUnit }) : {});
  const [draftStore] = useState(() =>
    createStore<RefuelDraft>(() => ({
      recordedAt: original?.recordedAt ?? new Date(),
      volumeUnit: inputVolumeUnit,
      volume: formatDraftReading(originalInput.volume),
      totalPrice: formatDraftReading(originalInput.totalPrice),
      pricePerGallon: formatDraftReading(originalInput.pricePerGallon),
    })),
  );
  const draft = useStore(draftStore);
  const setDraft = draftStore.setState;
  const initialDraft = draftStore.getInitialState();
  const save = useSaveRefuel();
  const remove = useDeleteRefuel();
  const pending = save.isPending || remove.isPending;
  const writing = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [showErrors, setShowErrors] = useState(false);

  const recentPrice = recentPricePerGallon(refuels, draft.recordedAt, original?.id);
  const result = completeRefuel(
    {
      volume: readDraftReading(draft.volume, draft.volumeUnit === initialDraft.volumeUnit ? originalInput.volume : undefined),
      totalPrice: readDraftReading(draft.totalPrice, originalInput.totalPrice),
      pricePerGallon: readDraftReading(draft.pricePerGallon, originalInput.pricePerGallon),
    },
    { volume: draft.volumeUnit },
    recentPrice,
  );
  const { refuel, warning } = result;
  const errors = showErrors ? result.errors : {};
  const calculatedVolume = refuel?.calculatedField === "volume"
    ? formatReading(volumeFromLitres(refuel.volumeLitres, draft.volumeUnit))
    : undefined;
  const calculatedTotal = refuel?.calculatedField === "totalPrice" ? formatReading(refuel.totalPrice) : undefined;
  const calculatedPrice = refuel?.calculatedField === "pricePerGallon" ? formatReading(refuel.pricePerGallon) : undefined;
  const prefix = currencySymbol(currency);

  function saveRefuel() {
    if (writing.current) return;
    Keyboard.dismiss();
    if (!refuel || vehicleId === null) {
      setShowErrors(true);
      scroll.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    writing.current = true;
    save.mutate(
      { ...refuel, id: original?.id, vehicleId, recordedAt: draft.recordedAt },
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
    confirmEntryDeletion("refuel", async () => {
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
        <EntryFormHeader title={original ? "Edit refuel" : "New refuel"} disabled={pending} />

        <ScrollView
          ref={scroll}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, gap: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 }}
        >
          <EntryDateTime value={draft.recordedAt} onChange={(recordedAt) => setDraft({ recordedAt })} disabled={pending} />

          <View className="mt-[8px] gap-[18px] rounded-[18px] border border-border bg-panel px-[16px] pb-[18px] pt-[22px] dark:border-border-dark dark:bg-panel-dark">
            <Text accessibilityRole="header" className="absolute left-[16px] top-[-11px] bg-background px-[6px] font-app-semibold text-[15px] text-primary dark:bg-background-dark dark:text-primary-dark">
              Purchase
            </Text>
            <Text className="font-app-body text-sm text-secondary dark:text-secondary-dark">
              Enter any two of these, as the pump shows them. The third is worked out for you.
            </Text>
            {errors.purchase && <EntryMessage message={errors.purchase} />}

            <EntryField label="Fuel added" calculated={calculatedVolume !== undefined} error={errors.volume}>
              <View className="flex-row gap-[8px]">
                <EntryReading
                  label={`Fuel added, ${draft.volumeUnit}`}
                  value={draft.volume}
                  calculated={calculatedVolume}
                  editable={!pending}
                  onChange={(volume) => setDraft({ volume })}
                />
                <EntryUnitToggle
                  label="Volume unit"
                  options={["gal", "L"]}
                  value={draft.volumeUnit}
                  onChange={(volumeUnit) => setDraft({ volumeUnit })}
                  disabled={pending}
                />
              </View>
            </EntryField>

            <EntryField label="Total price" calculated={calculatedTotal !== undefined} error={errors.totalPrice}>
              <EntryReading
                label={`Total price, ${currency}`}
                value={draft.totalPrice}
                calculated={calculatedTotal}
                prefix={prefix}
                editable={!pending}
                onChange={(totalPrice) => setDraft({ totalPrice })}
              />
            </EntryField>

            <EntryField label="Price per gallon" calculated={calculatedPrice !== undefined} error={errors.pricePerGallon}>
              <EntryReading
                label={`Price per gallon, ${currency}`}
                value={draft.pricePerGallon}
                calculated={calculatedPrice}
                prefix={prefix}
                editable={!pending}
                onChange={(pricePerGallon) => setDraft({ pricePerGallon })}
              />
              {warning && refuel && recentPrice !== undefined && (
                <View
                  className="flex-row items-start gap-[10px] rounded-[12px] border bg-warning-fill px-[14px] py-[12px] dark:bg-warning-fill-dark"
                  style={{ borderColor: `${colors.warning}59` }}
                >
                  <LineIcon path="M12 3.5l9.5 16.5h-19L12 3.5zM12 10v4.5M12 17.5h.01" color={colors.warning} size={20} strokeWidth={1.9} />
                  <Text accessibilityLiveRegion="polite" className="flex-1 font-app-body text-sm text-warning-text dark:text-warning-text-dark">
                    {`${formatRefuelPrice(refuel.pricePerGallon, currency)} per gallon is far ${warning} your recent ${formatRefuelPrice(recentPrice, currency)}. Check the amounts. You can still save it as it is.`}
                  </Text>
                </View>
              )}
            </EntryField>
          </View>

          <View className="mt-auto gap-[8px]">
            {save.isError && <EntryMessage message="Couldn’t save this Refuel. Try again." />}
            <FlowButton label={save.isPending ? "Saving refuel…" : "Save refuel"} onPress={saveRefuel} disabled={pending} />
            {original && <DeleteEntryButton kind="refuel" pending={remove.isPending} disabled={pending} onPress={requestDelete} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

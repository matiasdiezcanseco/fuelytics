import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, type ScrollView } from "react-native";
import { createStore, useStore } from "zustand";
import { DeleteEntryButton, EntryFormHeader, EntryLoadState, useEntryDeletion } from "../components/entry-actions";
import { EntryDateTime } from "../components/entry-date-time";
import { formatDraftReading, readDraftReading } from "../components/entry-readings";
import { EntryUnitInputRow } from "../components/entry-unit-input-row";
import { currencySymbol, formatRefuelPrice } from "../components/refuel-price";
import { Banner, Button, InputRow, Panel, Screen, Section, Stack, Text } from "../components/ui";
import { completeRefuel, refuelInputForEdit, volumeFromLitres, type VolumeUnit, type Refuel } from "../domain";
import { useAppStore } from "../state/app-store";
import { useDeleteRefuel, useRefuelsQuery, useSaveRefuel } from "../state/refuel-queries";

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
  const { confirmEntryDeletion, deletionDialog } = useEntryDeletion();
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
    <>
      <Screen
        variant="form"
        gap="form"
        scrollRef={scroll}
        header={<EntryFormHeader title={original ? "Edit refuel" : "New refuel"} vehicleId={vehicleId} disabled={pending} />}
        footer={
          <Stack gap="small">
            {save.isError && <Banner tone="error" message="Couldn’t save this Refuel. Try again." />}
            <Button label={save.isPending ? "Saving refuel…" : "Save refuel"} onPress={saveRefuel} disabled={pending} />
            {original && <DeleteEntryButton kind="refuel" pending={remove.isPending} disabled={pending} onPress={requestDelete} />}
          </Stack>
        }
      >
        <EntryDateTime value={draft.recordedAt} onChange={(recordedAt) => setDraft({ recordedAt })} disabled={pending} />

        <Section heading="Purchase" description="Enter any two, as the pump shows them.">
          {errors.purchase && (
            <Text variant="caption" tone="error" accessibilityRole="alert" accessibilityLiveRegion="polite">
              {errors.purchase}
            </Text>
          )}
          <Panel padding="list">
            <EntryUnitInputRow
              label="Fuel added"
              field={{
                accessibilityLabel: `Fuel added, ${draft.volumeUnit}`,
                value: draft.volume,
                placeholder: calculatedVolume ?? "—",
                onChangeText: (volume) => setDraft({ volume }),
              }}
              calculated={calculatedVolume !== undefined}
              unit={draft.volumeUnit}
              unitLabel="Volume unit"
              options={["gal", "L"]}
              onUnitChange={(volumeUnit) => setDraft({ volumeUnit })}
              error={errors.volume}
              disabled={pending}
              divider
            />
            <InputRow
              label="Total price"
              field={{
                accessibilityLabel: `Total price, ${currency}`,
                value: draft.totalPrice,
                placeholder: calculatedTotal ?? "—",
                onChangeText: (totalPrice) => setDraft({ totalPrice }),
                size: "wide",
              }}
              calculated={calculatedTotal !== undefined}
              prefix={prefix}
              error={errors.totalPrice}
              disabled={pending}
              divider
            />
            <InputRow
              label="Price per gallon"
              field={{
                accessibilityLabel: `Price per gallon, ${currency}`,
                value: draft.pricePerGallon,
                placeholder: calculatedPrice ?? "—",
                onChangeText: (pricePerGallon) => setDraft({ pricePerGallon }),
                size: "wide",
              }}
              calculated={calculatedPrice !== undefined}
              prefix={prefix}
              error={errors.pricePerGallon}
              disabled={pending}
            />
          </Panel>
        </Section>

        {warning && refuel && recentPrice !== undefined && (
          <Banner
            title="Check the total price"
            message={`${formatRefuelPrice(refuel.pricePerGallon, currency)} per gallon is far ${warning} your recent ${formatRefuelPrice(recentPrice, currency)}. You can still save it as it is.`}
          />
        )}
      </Screen>
      {deletionDialog}
    </>
  );
}

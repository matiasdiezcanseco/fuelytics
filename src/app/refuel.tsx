import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStore, useStore } from "zustand";
import { EntryDateTime } from "../components/entry-date-time";
import { EntryField, EntryMessage, EntryReading, EntryUnitToggle } from "../components/entry-fields";
import { FlowButton, LineIcon } from "../components/flow-controls";
import { currencySymbol, formatRefuelPrice } from "../components/refuel-price";
import type { Refuel } from "../db/refuel-repository";
import { completeRefuel, parseDecimal, volumeFromLitres, type VolumeUnit } from "../domain";
import { useAppStore } from "../state/app-store";
import { useCreateRefuel, useRefuelsQuery } from "../state/refuel-queries";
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

function readDecimal(value: string) {
  return value.trim() === "" ? undefined : (parseDecimal(value) ?? NaN);
}

function recentPricePerGallon(refuels: readonly Refuel[], recordedAt: Date) {
  // The repository supplies the Active Vehicle's Refuels newest first.
  const prices: number[] = [];
  for (const refuel of refuels) {
    if (refuel.recordedAt > recordedAt) continue;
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
  const router = useRouter();
  const { colors } = useAppTheme();
  const inputVolumeUnit = useAppStore((state) => state.inputUnits.volume);
  const currency = useAppStore((state) => state.currency);
  const vehicleId = useAppStore((state) => state.activeVehicleId);
  const [draftStore] = useState(() =>
    createStore<RefuelDraft>(() => ({
      recordedAt: new Date(),
      volumeUnit: inputVolumeUnit,
      volume: "",
      totalPrice: "",
      pricePerGallon: "",
    })),
  );
  const draft = useStore(draftStore);
  const setDraft = draftStore.setState;
  const refuels = useRefuelsQuery(vehicleId);
  const save = useCreateRefuel();
  const saving = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [showErrors, setShowErrors] = useState(false);

  const recentPrice = recentPricePerGallon(refuels.data ?? [], draft.recordedAt);
  const result = completeRefuel(
    {
      volume: readDecimal(draft.volume),
      totalPrice: readDecimal(draft.totalPrice),
      pricePerGallon: readDecimal(draft.pricePerGallon),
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

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  function saveRefuel() {
    if (saving.current) return;
    Keyboard.dismiss();
    if (!refuel || vehicleId === null) {
      setShowErrors(true);
      scroll.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    saving.current = true;
    save.mutate(
      { ...refuel, vehicleId, recordedAt: draft.recordedAt },
      {
        onSuccess: () => router.dismissTo("/history"),
        onSettled: () => {
          saving.current = false;
        },
      },
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View className="flex-row items-center justify-between gap-[8px] px-[20px] pt-[16px]">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close without saving"
            accessibilityState={{ disabled: save.isPending }}
            disabled={save.isPending}
            onPress={close}
            className="h-[44px] w-[44px] items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
          >
            <LineIcon path="M6 6l12 12M18 6L6 18" color={colors.primary} size={18} strokeWidth={2} />
          </Pressable>
          <Text accessibilityRole="header" className="shrink text-center font-app-semibold text-[19px] text-primary dark:text-primary-dark">
            New refuel
          </Text>
          <View className="w-[44px]" />
        </View>

        <ScrollView
          ref={scroll}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, gap: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 }}
        >
          <EntryDateTime value={draft.recordedAt} onChange={(recordedAt) => setDraft({ recordedAt })} />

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
                  editable={!save.isPending}
                  onChange={(volume) => setDraft({ volume })}
                />
                <EntryUnitToggle
                  label="Volume unit"
                  options={["gal", "L"]}
                  value={draft.volumeUnit}
                  onChange={(volumeUnit) => setDraft({ volumeUnit })}
                  disabled={save.isPending}
                />
              </View>
            </EntryField>

            <EntryField label="Total price" calculated={calculatedTotal !== undefined} error={errors.totalPrice}>
              <EntryReading
                label={`Total price, ${currency}`}
                value={draft.totalPrice}
                calculated={calculatedTotal}
                prefix={prefix}
                editable={!save.isPending}
                onChange={(totalPrice) => setDraft({ totalPrice })}
              />
            </EntryField>

            <EntryField label="Price per gallon" calculated={calculatedPrice !== undefined} error={errors.pricePerGallon}>
              <EntryReading
                label={`Price per gallon, ${currency}`}
                value={draft.pricePerGallon}
                calculated={calculatedPrice}
                prefix={prefix}
                editable={!save.isPending}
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
            <FlowButton label={save.isPending ? "Saving refuel…" : "Save refuel"} onPress={saveRefuel} disabled={save.isPending} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

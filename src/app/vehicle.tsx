import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Alert, Keyboard, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStore, useStore } from "zustand";
import { EntryField, EntryMessage } from "../components/entry-fields";
import { FlowButton } from "../components/flow-controls";
import { VehicleDeleteDialog } from "../components/vehicle-delete-dialog";
import type { Vehicle } from "../db/vehicle-repository";
import { completeVehicleDetails, type VehicleDraft } from "../domain";
import { useSaveVehicle, useSetVehicleArchived, useVehiclesQuery } from "../state/app-queries";
import { useAppTheme } from "../theme";

const fields = [
  { key: "name", label: "Vehicle name" },
  { key: "make", label: "Make (optional)" },
  { key: "model", label: "Model (optional)" },
  { key: "year", label: "Year (optional)" },
  { key: "plate", label: "Plate (optional)" },
] as const;

export default function VehicleScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const vehicles = useVehiclesQuery();
  const vehicle = vehicles.data?.find((entry) => entry.id === id);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const hasOtherAvailableVehicle = vehicles.data?.some((entry) => entry.id !== id && !entry.archived) ?? false;

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace("/settings");
  }

  return (
    <SafeAreaView edges={["left", "right", "bottom"]} className="flex-1 bg-background dark:bg-background-dark">
      <Stack.Screen options={{ title: id === undefined ? "Add vehicle" : "Edit vehicle" }} />
      {id === undefined || vehicle ? (
        <VehicleForm
          key={id ?? "new"}
          vehicle={vehicle}
          hasOtherAvailableVehicle={hasOtherAvailableVehicle}
          onClose={close}
          onDelete={setDeletingVehicle}
        />
      ) : !deletingVehicle && (
        <View className="flex-1 items-center justify-center gap-[12px] px-[20px]">
          {vehicles.isPending ? (
            <ActivityIndicator accessibilityLabel="Loading Vehicle" color={colors.accent} />
          ) : vehicles.isError ? (
            <FlowButton label="Retry loading Vehicle" variant="outline" onPress={() => void vehicles.refetch()} />
          ) : (
            <EntryMessage message="This Vehicle is unavailable." />
          )}
        </View>
      )}
      {deletingVehicle && (
        <VehicleDeleteDialog
          vehicle={deletingVehicle}
          returnsToSetup={!deletingVehicle.archived && !hasOtherAvailableVehicle}
          onCancel={() => setDeletingVehicle(null)}
          onDeleted={close}
        />
      )}
    </SafeAreaView>
  );
}

function VehicleForm({
  vehicle,
  hasOtherAvailableVehicle,
  onClose,
  onDelete,
}: {
  vehicle?: Vehicle;
  hasOtherAvailableVehicle: boolean;
  onClose: () => void;
  onDelete: (vehicle: Vehicle) => void;
}) {
  const [draftStore] = useState(() => createStore<VehicleDraft>(() => ({
    name: vehicle?.name ?? "",
    make: vehicle?.make ?? "",
    model: vehicle?.model ?? "",
    year: vehicle?.year?.toString() ?? "",
    plate: vehicle?.plate ?? "",
  })));
  const draft = useStore(draftStore);
  const save = useSaveVehicle();
  const archive = useSetVehicleArchived();
  const [submitted, setSubmitted] = useState(false);
  const writing = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const busy = save.isPending || archive.isPending;
  const { details, errors } = completeVehicleDetails(draft);

  function saveDetails() {
    if (writing.current) return;
    setSubmitted(true);
    Keyboard.dismiss();
    if (!details) {
      scroll.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    writing.current = true;
    archive.reset();
    save.mutate({ id: vehicle?.id, details }, {
      onSuccess: onClose,
      onSettled: () => { writing.current = false; },
    });
  }

  function changeArchived() {
    if (!vehicle || writing.current) return;
    const archived = !vehicle.archived;
    Keyboard.dismiss();

    const applyChange = () => {
      if (writing.current) return;
      writing.current = true;
      save.reset();
      archive.mutate({ id: vehicle.id, archived }, {
        onSuccess: ({ activeVehicleId }) => {
          if (activeVehicleId !== null) onClose();
        },
        onSettled: () => { writing.current = false; },
      });
    };

    if (!archived) {
      applyChange();
      return;
    }

    const setupMessage = hasOtherAvailableVehicle ? "" : " You’ll return to setup to add an Active Vehicle.";
    Alert.alert(
      `Archive ${vehicle.name}?`,
      `Its Drives and Refuels will be kept. You can restore it in Settings.${setupMessage}`,
      [{ text: "Cancel", style: "cancel" }, { text: "Archive vehicle", onPress: applyChange }],
    );
  }

  return (
    <ScrollView
      ref={scroll}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 20, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 }}
    >
      <View className="gap-[16px] rounded-[18px] border border-border bg-panel p-[16px] dark:border-border-dark dark:bg-panel-dark">
        {fields.map(({ key, label }) => (
          <EntryField
            key={key}
            label={label}
            error={submitted && (key === "name" || key === "year") ? errors[key] : undefined}
          >
            <TextInput
              accessibilityLabel={label}
              autoCapitalize={key === "plate" ? "characters" : "words"}
              editable={!busy}
              inputMode={key === "year" ? "numeric" : "text"}
              onChangeText={(value) => draftStore.setState({ [key]: value })}
              value={draft[key]}
              className="min-h-[54px] rounded-[12px] border border-control-border bg-background px-[14px] font-app-body text-[16px] text-primary dark:border-control-border-dark dark:bg-background-dark dark:text-primary-dark"
            />
          </EntryField>
        ))}
      </View>
      {save.isError && <EntryMessage message="Couldn’t save this Vehicle. Try again." />}
      <FlowButton label={save.isPending ? "Saving…" : "Save vehicle"} disabled={busy} onPress={saveDetails} />
      {vehicle && (
        <View className="gap-[8px]">
          {archive.isError && <EntryMessage message="Couldn’t change this Vehicle’s archive status. Try again." />}
          <FlowButton
            label={vehicle.archived ? "Unarchive vehicle" : "Archive vehicle"}
            variant="outline"
            disabled={busy}
            onPress={changeArchived}
          />
          <FlowButton
            label="Delete vehicle…"
            variant="outline"
            disabled={busy}
            onPress={() => {
              Keyboard.dismiss();
              onDelete(vehicle);
            }}
          />
        </View>
      )}
    </ScrollView>
  );
}

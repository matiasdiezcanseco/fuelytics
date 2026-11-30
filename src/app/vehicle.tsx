import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, type ScrollView } from "react-native";
import { createStore, useStore } from "zustand";
import { Banner, Button, Dialog, InputRow, LoadingIndicator, Panel, Screen, ScreenHeader, Stack, Text } from "../components/ui";
import { VehicleDeleteDialog } from "../components/vehicle-delete-dialog";
import { completeVehicleDetails, type Vehicle, type VehicleDraft } from "../domain";
import { useSaveVehicle, useSetVehicleArchived, useVehiclesQuery } from "../state/app-queries";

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
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const vehicles = useVehiclesQuery();
  const vehicle = vehicles.data?.find((entry) => entry.id === id);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const hasOtherAvailableVehicle = vehicles.data?.some((entry) => entry.id !== id && !entry.archived) ?? false;

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace("/settings");
  }

  return (
    <>
      <Screen key={id ?? "new"} variant="form" gap="form" scrollRef={scroll}>
        <ScreenHeader title={id === undefined ? "Add vehicle" : "Edit vehicle"} onBack={close} />
        {id === undefined || vehicle ? (
          <VehicleForm
            vehicle={vehicle}
            hasOtherAvailableVehicle={hasOtherAvailableVehicle}
            onClose={close}
            onDelete={setDeletingVehicle}
            onInvalid={() => scroll.current?.scrollTo({ y: 0, animated: true })}
          />
        ) : !deletingVehicle && (
          vehicles.isPending ? (
            <LoadingIndicator accessibilityLabel="Loading Vehicle" />
          ) : vehicles.isError ? (
            <Button label="Retry loading Vehicle" variant="secondary" onPress={() => void vehicles.refetch()} />
          ) : (
            <Banner tone="error" message="This Vehicle is unavailable." />
          )
        )}
      </Screen>
      {deletingVehicle && (
        <VehicleDeleteDialog
          vehicle={deletingVehicle}
          returnsToSetup={!deletingVehicle.archived && !hasOtherAvailableVehicle}
          onCancel={() => setDeletingVehicle(null)}
          onDeleted={close}
        />
      )}
    </>
  );
}

function VehicleForm({
  vehicle,
  hasOtherAvailableVehicle,
  onClose,
  onDelete,
  onInvalid,
}: {
  vehicle?: Vehicle;
  hasOtherAvailableVehicle: boolean;
  onClose: () => void;
  onDelete: (vehicle: Vehicle) => void;
  onInvalid: () => void;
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
  const [confirmArchive, setConfirmArchive] = useState(false);
  const writing = useRef(false);
  const busy = save.isPending || archive.isPending;
  const { details, errors } = completeVehicleDetails(draft);

  function saveDetails() {
    if (writing.current) return;
    setSubmitted(true);
    Keyboard.dismiss();
    if (!details) {
      onInvalid();
      return;
    }

    writing.current = true;
    archive.reset();
    save.mutate({ id: vehicle?.id, details }, {
      onSuccess: onClose,
      onSettled: () => { writing.current = false; },
    });
  }

  function applyArchiveChange(archived: boolean) {
    if (!vehicle || writing.current) return;
    writing.current = true;
    setConfirmArchive(false);
    save.reset();
    archive.mutate({ id: vehicle.id, archived }, {
      onSuccess: ({ activeVehicleId }) => {
        if (activeVehicleId !== null) onClose();
      },
      onSettled: () => { writing.current = false; },
    });
  }

  function changeArchived() {
    if (!vehicle || writing.current) return;
    Keyboard.dismiss();
    if (vehicle.archived) applyArchiveChange(false);
    else setConfirmArchive(true);
  }

  return (
    <>
      <Panel padding="list">
        {fields.map(({ key, label }, index) => (
          <InputRow
            key={key}
            label={label}
            divider={index < fields.length - 1}
            disabled={busy}
            error={submitted && (key === "name" || key === "year") ? errors[key] : undefined}
            field={{
              size: "name",
              autoCapitalize: key === "plate" ? "characters" : "words",
              inputMode: key === "year" ? "numeric" : "text",
              onChangeText: (value) => draftStore.setState({ [key]: value }),
              value: draft[key],
              selectTextOnFocus: false,
            }}
          />
        ))}
      </Panel>
      {save.isError && <Banner tone="error" message="Couldn’t save this Vehicle. Try again." />}
      <Button label={save.isPending ? "Saving…" : "Save vehicle"} disabled={busy} onPress={saveDetails} />
      {vehicle && (
        <Stack gap="small">
          {archive.isError && <Banner tone="error" message="Couldn’t change this Vehicle’s archive status. Try again." />}
          <Button
            label={vehicle.archived ? "Unarchive vehicle" : "Archive vehicle"}
            variant="secondary"
            disabled={busy}
            onPress={changeArchived}
          />
          <Button
            label="Delete vehicle…"
            variant="destructive"
            disabled={busy}
            onPress={() => {
              Keyboard.dismiss();
              onDelete(vehicle);
            }}
          />
        </Stack>
      )}
      {confirmArchive && vehicle && (
        <Dialog title={`Archive ${vehicle.name}?`} onClose={() => setConfirmArchive(false)}>
          <Text>
            Its Drives and Refuels will be kept. You can restore it in Settings.
            {!hasOtherAvailableVehicle && " You’ll return to setup to add an Active Vehicle."}
          </Text>
          <Button label="Archive vehicle" onPress={() => applyArchiveChange(true)} />
          <Button label="Cancel" variant="secondary" onPress={() => setConfirmArchive(false)} />
        </Dialog>
      )}
    </>
  );
}

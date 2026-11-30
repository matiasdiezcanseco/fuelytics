import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard } from "react-native";
import { useVehiclesQuery } from "../state/app-queries";
import { Banner, Button, Dialog, Screen, ScreenHeader, Text } from "./ui";

type EntryKind = "drive" | "refuel";

export function EntryFormHeader({ title, vehicleId, disabled }: {
  title: string;
  vehicleId: string | null;
  disabled: boolean;
}) {
  const router = useRouter();
  const vehicles = useVehiclesQuery();
  const vehicleName = vehicles.data?.find((vehicle) => vehicle.id === vehicleId)?.name;
  return (
    <ScreenHeader
      title={title}
      subtitle={vehicleName}
      backLabel="Close without saving"
      backDisabled={disabled}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/");
      }}
    />
  );
}

export function useEntryDeletion() {
  const [confirmation, setConfirmation] = useState<{ kind: EntryKind; remove: () => Promise<unknown> } | null>(null);
  const [error, setError] = useState<EntryKind | null>(null);
  const currentConfirmation = useRef<typeof confirmation>(null);

  function confirmEntryDeletion(kind: EntryKind, remove: () => Promise<unknown>) {
    Keyboard.dismiss();
    const request = { kind, remove };
    currentConfirmation.current = request;
    setConfirmation(request);
  }

  function close() {
    currentConfirmation.current = null;
    setConfirmation(null);
    setError(null);
  }

  async function deleteEntry() {
    if (!confirmation || currentConfirmation.current !== confirmation) return;
    close();
    try {
      await confirmation.remove();
    } catch {
      setError(confirmation.kind);
    }
  }

  const deletionDialog = error ? (
    <Dialog title={`Couldn’t delete this ${error}`} onClose={close}>
      <Text>Try again.</Text>
      <Button label="OK" onPress={close} />
    </Dialog>
  ) : confirmation && (
    <Dialog title={`Delete ${confirmation.kind}?`} onClose={close} dismissOnBackdrop>
      <Text>This {confirmation.kind} will be permanently deleted.</Text>
      <Button label="Delete" variant="destructive" onPress={() => void deleteEntry()} />
      <Button label="Cancel" variant="secondary" onPress={close} />
    </Dialog>
  );

  return { confirmEntryDeletion, deletionDialog };
}

export function DeleteEntryButton({
  kind,
  pending,
  disabled,
  onPress,
}: {
  kind: EntryKind;
  pending: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      label={pending ? `Deleting ${kind}…` : `Delete ${kind}`}
      variant="destructive"
      disabled={disabled}
      onPress={onPress}
    />
  );
}

export function EntryLoadState({
  kind,
  pending,
  retry,
}: {
  kind: EntryKind;
  pending: boolean;
  retry?: () => void;
}) {
  const router = useRouter();
  return (
    <Screen variant="form" gap="form">
      {pending ? (
        <Text align="center" tone="secondary" accessibilityLiveRegion="polite">Loading {kind}…</Text>
      ) : (
        <Banner tone="error" message={retry ? `Couldn’t load this ${kind}.` : `This ${kind} is unavailable.`} />
      )}
      {retry && <Button label="Try again" onPress={retry} />}
      <Button label="Back to History" variant="secondary" onPress={() => router.dismissTo("/history")} />
    </Screen>
  );
}

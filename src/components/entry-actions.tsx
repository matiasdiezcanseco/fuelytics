import { useRouter } from "expo-router";
import { Alert, Keyboard } from "react-native";
import { useVehiclesQuery } from "../state/app-queries";
import { Banner, Button, Screen, ScreenHeader, Text } from "./ui";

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

export function confirmEntryDeletion(kind: EntryKind, remove: () => Promise<unknown>) {
  Keyboard.dismiss();
  Alert.alert(`Delete ${kind}?`, `This ${kind} will be permanently deleted.`, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: () => {
        void remove().catch(() => Alert.alert(`Couldn’t delete this ${kind}`, "Try again."));
      },
    },
  ], { cancelable: true });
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

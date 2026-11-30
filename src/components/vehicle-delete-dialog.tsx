import { useRef } from "react";
import { ActivityIndicator, Modal, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { VehicleEntryCountsChangedError, type Vehicle } from "../db/vehicle-repository";
import { useDeleteVehicle, useVehicleEntryCountsQuery } from "../state/app-queries";
import { useAppTheme } from "../theme";
import { EntryMessage } from "./entry-fields";
import { FlowButton } from "./flow-controls";

export function VehicleDeleteDialog({
  vehicle,
  returnsToSetup,
  onCancel,
  onDeleted,
}: {
  vehicle: Vehicle;
  returnsToSetup: boolean;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const { colors } = useAppTheme();
  const counts = useVehicleEntryCountsQuery(vehicle.id);
  const remove = useDeleteVehicle();
  const deleting = useRef(false);

  function confirmDelete() {
    if (deleting.current || counts.isFetching || counts.isError || !counts.data) return;
    deleting.current = true;
    remove.mutate({ id: vehicle.id, confirmedCounts: counts.data }, {
      onSuccess: ({ activeVehicleId }) => {
        if (activeVehicleId !== null) onDeleted();
      },
      onError: (error) => {
        if (error instanceof VehicleEntryCountsChangedError) void counts.refetch();
      },
      onSettled: () => { deleting.current = false; },
    });
  }

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={() => { if (!deleting.current) onCancel(); }}
    >
      <SafeAreaView
        accessibilityViewIsModal
        className="flex-1 justify-center px-[20px]"
        style={{ backgroundColor: colors.scrim }}
      >
        <View className="gap-[14px] rounded-[18px] border border-control-border bg-surface p-[20px] dark:border-control-border-dark dark:bg-surface-dark">
          <Text accessibilityRole="header" className="font-app-semibold text-[20px] text-primary dark:text-primary-dark">
            Delete vehicle?
          </Text>
          {counts.isFetching ? (
            <ActivityIndicator accessibilityLabel="Counting Drives and Refuels" color={colors.accent} />
          ) : counts.isError ? (
            <>
              <EntryMessage message="Couldn’t count this Vehicle’s Drives and Refuels." />
              <FlowButton label="Try again" variant="outline" onPress={() => void counts.refetch()} />
            </>
          ) : counts.data && (
            <Text className="font-app-body text-[16px] text-primary dark:text-primary-dark">
              {vehicle.name} and its {counts.data.drives.toLocaleString()} {counts.data.drives === 1 ? "Drive" : "Drives"} and{" "}
              {counts.data.refuels.toLocaleString()} {counts.data.refuels === 1 ? "Refuel" : "Refuels"} will be permanently deleted.
              {returnsToSetup && " You’ll return to setup to add an Active Vehicle."}
            </Text>
          )}
          {remove.isError && (
            <EntryMessage message={remove.error instanceof VehicleEntryCountsChangedError
              ? remove.error.message
              : "Couldn’t delete this Vehicle. Try again."}
            />
          )}
          <FlowButton
            label={remove.isPending ? "Deleting…" : "Delete permanently"}
            variant="destructive"
            disabled={remove.isPending || counts.isFetching || counts.isError || !counts.data}
            onPress={confirmDelete}
          />
          <FlowButton label="Cancel" variant="outline" disabled={remove.isPending} onPress={onCancel} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

import { useRef } from "react";
import { VehicleEntryCountsChangedError, type Vehicle } from "../domain";
import { useDeleteVehicle, useVehicleEntryCountsQuery } from "../state/app-queries";
import { Banner, Button, Dialog, LoadingIndicator, Text } from "./ui";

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
    <Dialog title="Delete vehicle?" onClose={() => { if (!deleting.current) onCancel(); }}>
      {counts.isFetching ? (
        <LoadingIndicator accessibilityLabel="Counting Drives and Refuels" />
      ) : counts.isError ? (
        <>
          <Banner tone="error" message="Couldn’t count this Vehicle’s Drives and Refuels." />
          <Button label="Try again" variant="secondary" onPress={() => void counts.refetch()} />
        </>
      ) : counts.data && (
        <Text>
          {vehicle.name} and its {counts.data.drives.toLocaleString()} {counts.data.drives === 1 ? "Drive" : "Drives"} and{" "}
          {counts.data.refuels.toLocaleString()} {counts.data.refuels === 1 ? "Refuel" : "Refuels"} will be permanently deleted.
          {returnsToSetup && " You’ll return to setup to add an Active Vehicle."}
        </Text>
      )}
      {remove.isError && (
        <Banner
          tone="error"
          message={remove.error instanceof VehicleEntryCountsChangedError
            ? remove.error.message
            : "Couldn’t delete this Vehicle. Try again."}
        />
      )}
      <Button
        label={remove.isPending ? "Deleting…" : "Delete permanently"}
        variant="destructive"
        disabled={remove.isPending || counts.isFetching || counts.isError || !counts.data}
        onPress={confirmDelete}
      />
      <Button label="Cancel" variant="secondary" disabled={remove.isPending} onPress={onCancel} />
    </Dialog>
  );
}

import { useRouter } from "expo-router";
import { useState } from "react";
import { useSelectActiveVehicle, useVehicleLastDrivesQuery, useVehiclesQuery } from "../state/app-queries";
import { useAppStore } from "../state/app-store";
import { AddEntryButton } from "./add-entry-button";
import {
  Banner, BottomSheet, Button, Fill, Inline, ListRow, LoadingIndicator, Panel,
  ScreenHeaderInset, SelectionIndicator, Stack, Text, VehicleTrigger,
} from "./ui";

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const olderDayFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });

function lastDriveLabel(date: Date, today: Date) {
  if (date.toDateString() === today.toDateString()) return "Last drive today";
  const format = date.getFullYear() === today.getFullYear() ? dayFormat : olderDayFormat;
  return `Last drive ${format.format(date)}`;
}

export function ActiveVehicleHeader({ title, detail }: { title?: string; detail?: string }) {
  const [visible, setVisible] = useState(false);
  const vehicles = useVehiclesQuery();
  const lastDrives = useVehicleLastDrivesQuery(visible);
  const selection = useSelectActiveVehicle();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const router = useRouter();

  const available = vehicles.data?.filter((vehicle) => !vehicle.archived) ?? [];
  const archivedCount = (vehicles.data?.length ?? 0) - available.length;
  const activeVehicle = available.find((vehicle) => vehicle.id === activeVehicleId);
  const today = new Date();
  const trigger = (
    <VehicleTrigger
      name={activeVehicle?.name ?? "Choose vehicle"}
      detail={activeVehicle ? detail : undefined}
      variant={title ? "compact" : "vehicle"}
      accessibilityLabel={activeVehicle ? undefined : "Choose Active Vehicle"}
      expanded={visible}
      onPress={() => {
        selection.reset();
        setVisible(true);
      }}
    />
  );

  function closeSheet() {
    if (!selection.isPending) setVisible(false);
  }

  return (
    <>
      {title ? (
        <ScreenHeaderInset>
          <Inline align="start" justify="between" gap="normal">
            <Fill>
              <Stack gap="tight">
                <Text variant="title" accessibilityRole="header">{title}</Text>
                {trigger}
              </Stack>
            </Fill>
            <AddEntryButton variant="inline" />
          </Inline>
        </ScreenHeaderInset>
      ) : trigger}

      <BottomSheet visible={visible} title="Choose vehicle" onClose={closeSheet} closeDisabled={selection.isPending}>
        {vehicles.isPending && <LoadingIndicator accessibilityLabel="Loading Vehicles" />}
        {vehicles.isError && !vehicles.data && (
          <Button label="Retry loading Vehicles" variant="secondary" onPress={() => void vehicles.refetch()} />
        )}
        {available.length > 0 && (
          <Panel variant="sheet" padding="list">
            {available.map((vehicle, index) => {
              const selected = vehicle.id === activeVehicleId;
              const lastDrive = lastDrives.data?.get(vehicle.id);
              return (
                <ListRow
                  key={vehicle.id}
                  variant="choice"
                  label={vehicle.name}
                  labelWeight="medium"
                  detail={lastDrive && lastDriveLabel(lastDrive, today)}
                  divider={index < available.length - 1}
                  selected={selected}
                  trailing={<SelectionIndicator selected={selected} />}
                  disabled={selection.isPending}
                  onPress={() => selection.mutate(vehicle.id, { onSuccess: () => setVisible(false) })}
                />
              );
            })}
          </Panel>
        )}
        {archivedCount > 0 && (
          <Text variant="secondary">
            {archivedCount === 1
              ? "One archived vehicle is hidden. You can restore it in Settings."
              : `${archivedCount.toLocaleString()} archived vehicles are hidden. You can restore them in Settings.`}
          </Text>
        )}
        {selection.isError && (
          <Banner tone="error" message="The Active Vehicle couldn’t be changed. Try again." />
        )}
        <Inline align="stretch">
          <Fill>
            <Button
              label="Manage vehicles"
              size="compact"
              variant="secondary"
              disabled={selection.isPending}
              onPress={() => {
                closeSheet();
                router.navigate({ pathname: "/settings", params: { section: "vehicles" } });
              }}
            />
          </Fill>
          <Fill>
            <Button
              label="Add vehicle"
              size="compact"
              disabled={selection.isPending}
              onPress={() => {
                closeSheet();
                router.push("/vehicle");
              }}
            />
          </Fill>
        </Inline>
      </BottomSheet>
    </>
  );
}

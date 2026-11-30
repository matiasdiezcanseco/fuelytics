import { useRouter } from "expo-router";
import { useVehiclesQuery } from "../state/app-queries";
import { useAppStore } from "../state/app-store";
import { ListRow, LoadingIndicator, Panel, Section, Text } from "./ui";

export function VehiclesSection() {
  const router = useRouter();
  const vehicles = useVehiclesQuery();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);

  return (
    <Section heading="Vehicles">
      <Panel padding="list">
        {vehicles.isPending && <LoadingIndicator accessibilityLabel="Loading Vehicles" />}
        {vehicles.isError && !vehicles.data && (
          <ListRow label="Retry loading Vehicles" divider onPress={() => void vehicles.refetch()} />
        )}
        {vehicles.data?.map((vehicle) => {
          const status = vehicle.archived ? "archived" : vehicle.id === activeVehicleId ? "active" : undefined;
          return (
            <ListRow
              key={vehicle.id}
              label={vehicle.name}
              labelTone={vehicle.archived ? "secondary" : undefined}
              trailing={status && (
                <Text variant="secondary" tone={status === "active" ? "value" : "secondary"}>
                  {status}
                </Text>
              )}
              status={status === "active" ? "good" : status}
              chevron={!status}
              divider
              accessibilityLabel={status ? `Edit ${vehicle.name}, ${status}` : `Edit ${vehicle.name}`}
              onPress={() => router.push({ pathname: "/vehicle", params: { id: vehicle.id } })}
            />
          );
        })}
        <ListRow
          label="Add vehicle"
          labelWeight="medium"
          icon="plus"
          iconTone="primary"
          onPress={() => router.push("/vehicle")}
        />
      </Panel>
    </Section>
  );
}

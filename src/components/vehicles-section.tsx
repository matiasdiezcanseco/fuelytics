import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useVehiclesQuery } from "../state/app-queries";
import { useAppStore } from "../state/app-store";
import { useAppTheme } from "../theme";
import { FlowButton, LineIcon } from "./flow-controls";
import { SettingsPanel, SettingsSection } from "./settings-section";

export function VehiclesSection() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const vehicles = useVehiclesQuery();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);

  return (
    <SettingsSection title="Vehicles">
      <SettingsPanel>
        {vehicles.isPending && (
          <ActivityIndicator accessibilityLabel="Loading Vehicles" color={colors.accent} className="my-[12px]" />
        )}
        {vehicles.isError && !vehicles.data && (
          <FlowButton label="Retry loading Vehicles" variant="outline" onPress={() => void vehicles.refetch()} />
        )}
        {vehicles.data?.map((vehicle) => {
          const badge = vehicle.archived ? "Archived" : vehicle.id === activeVehicleId ? "Active" : undefined;
          return (
            <Pressable
              key={vehicle.id}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${vehicle.name}`}
              accessibilityValue={badge ? { text: badge } : undefined}
              onPress={() => router.push({ pathname: "/vehicle", params: { id: vehicle.id } })}
              className="min-h-[56px] flex-row items-center gap-[12px] border-b border-border px-[16px] py-[8px] active:bg-raised dark:border-border-dark dark:active:bg-raised-dark"
            >
              <Text className={`flex-1 font-app-medium text-[16px] ${
                vehicle.archived ? "text-secondary dark:text-secondary-dark" : "text-primary dark:text-primary-dark"
              }`}>
                {vehicle.name}
              </Text>
              {badge && <VehicleBadge label={badge} />}
              <LineIcon size={18} color={colors.tertiary} path="M9 18l6-6-6-6" strokeWidth={2} />
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/vehicle")}
          className="min-h-[56px] flex-row items-center gap-[10px] px-[16px] py-[8px] active:bg-raised dark:active:bg-raised-dark"
        >
          <LineIcon size={18} color={colors.accent} path="M12 5v14M5 12h14" strokeWidth={2.25} />
          <Text className="font-app-semibold text-[16px] text-accent dark:text-accent-dark">
            Add vehicle
          </Text>
        </Pressable>
      </SettingsPanel>
    </SettingsSection>
  );
}

function VehicleBadge({ label }: { label: "Active" | "Archived" }) {
  const { colors } = useAppTheme();
  const active = label === "Active";
  return (
    <View
      className="rounded-[10px] px-[10px] py-[2px]"
      style={{ backgroundColor: active ? `${colors.accent}24` : colors.border }}
    >
      <Text className="font-app-semibold text-[13px]" style={{ color: active ? colors.calculated : colors.secondary }}>
        {label}
      </Text>
    </View>
  );
}

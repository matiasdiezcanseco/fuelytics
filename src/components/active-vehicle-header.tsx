import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelectActiveVehicle, useVehiclesQuery } from "../state/app-queries";
import { useAppStore } from "../state/app-store";
import { useAppTheme } from "../theme";
import { BottomSheet } from "./bottom-sheet";
import { FlowButton, LineIcon, SelectionMark } from "./flow-controls";
import { VehicleTrigger } from "./ui";

const carPath =
  "M5 16h14M3 16v-3.5L5.2 7.6A2 2 0 0 1 7 6.4h10a2 2 0 0 1 1.8 1.2L21 12.5V16M3 12.5h18" +
  "M5.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M15.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0";

export function ActiveVehicleHeader({ title, detail }: { title?: string; detail?: string }) {
  const [visible, setVisible] = useState(false);
  const vehicles = useVehiclesQuery();
  const selection = useSelectActiveVehicle();
  const activeVehicleId = useAppStore((state) => state.activeVehicleId);
  const { colors } = useAppTheme();
  const router = useRouter();

  const available = vehicles.data?.filter((vehicle) => !vehicle.archived) ?? [];
  const archivedCount = (vehicles.data?.length ?? 0) - available.length;
  const activeVehicle = available.find((vehicle) => vehicle.id === activeVehicleId);

  function closeSheet() {
    if (!selection.isPending) setVisible(false);
  }

  function openSheet() {
    selection.reset();
    setVisible(true);
  }

  const triggerLabel = activeVehicle ? `Change Active Vehicle, ${activeVehicle.name}` : "Choose Active Vehicle";
  const vehicleName = activeVehicle?.name ?? "Choose vehicle";

  return (
    <>
      {title ? (
        <SafeAreaView
          edges={["top", "left", "right"]}
          style={{ backgroundColor: colors.background }}
        >
          <View className="flex-row items-center justify-between gap-[12px] px-[20px] pt-[16px]">
            <Text accessibilityRole="header" className="font-app-semibold text-[28px] text-primary dark:text-primary-dark">
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={triggerLabel}
              accessibilityState={{ expanded: visible }}
              onPress={openSheet}
              className="min-h-[44px] shrink flex-row items-center gap-[10px] rounded-full border border-control-border bg-surface py-[8px] pl-[10px] pr-[14px] dark:border-control-border-dark dark:bg-surface-dark"
            >
              <LineIcon size={22} color={colors.accent} path={carPath} />
              <Text
                className="shrink font-app-semibold text-[17px] text-primary dark:text-primary-dark"
                numberOfLines={1}
              >
                {vehicleName}
              </Text>
              <LineIcon size={16} color={colors.secondary} path="m6 9 6 6 6-6" />
            </Pressable>
          </View>
        </SafeAreaView>
      ) : (
        <VehicleTrigger
          name={vehicleName}
          detail={detail}
          expanded={visible}
          accessibilityLabel={detail ? `${triggerLabel}, ${detail}` : triggerLabel}
          onPress={openSheet}
        />
      )}

      <BottomSheet visible={visible} onClose={closeSheet}>
        <View className="flex-row items-center justify-between gap-[12px]">
          <Text accessibilityRole="header" className="shrink font-app-semibold text-[20px] text-primary dark:text-primary-dark">
            Choose vehicle
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            accessibilityState={{ disabled: selection.isPending }}
            disabled={selection.isPending}
            onPress={closeSheet}
            className="h-[44px] w-[44px] items-center justify-center rounded-full bg-border dark:bg-border-dark"
          >
            <LineIcon size={18} color={colors.primary} path="M6 6l12 12M18 6L6 18" strokeWidth={2} />
          </Pressable>
        </View>
        {vehicles.isPending && <ActivityIndicator accessibilityLabel="Loading Vehicles" color={colors.accent} />}
        {vehicles.isError && !vehicles.data && (
          <FlowButton label="Retry loading Vehicles" variant="outline" onPress={() => void vehicles.refetch()} />
        )}
        {available.length > 0 && (
          <ScrollView className="shrink" contentContainerStyle={{ gap: 8 }}>
            {available.map((vehicle) => {
              const selected = vehicle.id === activeVehicleId;
              return (
                <Pressable
                  key={vehicle.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: selection.isPending }}
                  disabled={selection.isPending}
                  onPress={() => selection.mutate(vehicle.id, { onSuccess: () => setVisible(false) })}
                  className={`min-h-[72px] flex-row items-center gap-[14px] rounded-[16px] border-2 bg-sheet-option px-[16px] py-[8px] dark:bg-sheet-option-dark ${
                    selected ? "border-accent dark:border-accent-dark" : "border-transparent"
                  }`}
                >
                  <LineIcon size={26} color={selected ? colors.accent : colors.secondary} path={carPath} />
                  <View className="flex-1">
                    <Text className="font-app-semibold text-[17px] text-primary dark:text-primary-dark">
                      {vehicle.name}
                    </Text>
                  </View>
                  <SelectionMark selected={selected} />
                </Pressable>
              );
            })}
          </ScrollView>
        )}
        {archivedCount > 0 && (
          <Text className="font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark">
            {archivedCount === 1
              ? "One archived vehicle is hidden. You can restore it in Settings."
              : `${archivedCount.toLocaleString()} archived vehicles are hidden. You can restore them in Settings.`}
          </Text>
        )}
        {selection.isError && (
          <Text accessibilityRole="alert" className="font-app-body text-[14px] text-destructive dark:text-destructive-dark">
            The Active Vehicle couldn’t be changed. Try again.
          </Text>
        )}
        <View className="flex-row gap-[12px]">
          <View className="flex-1">
            <FlowButton
              label="Manage vehicles"
              variant="outline"
              disabled={selection.isPending}
              onPress={() => {
                closeSheet();
                router.navigate({ pathname: "/settings", params: { section: "vehicles" } });
              }}
            />
          </View>
          <View className="flex-1">
            <FlowButton
              label="Add vehicle"
              variant="raised"
              disabled={selection.isPending}
              onPress={() => {
                closeSheet();
                router.push("/vehicle");
              }}
              icon={<LineIcon size={18} color={colors.primary} path="M12 5v14M5 12h14" strokeWidth={2.25} />}
            />
          </View>
        </View>
      </BottomSheet>
    </>
  );
}

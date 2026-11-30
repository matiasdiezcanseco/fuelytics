import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../theme";
import { FlowButton, LineIcon } from "./flow-controls";

export function AddEntryButton() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);

  function openEntry(route: "/drive" | "/refuel") {
    setOpen(false);
    router.push(route);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add a drive or refuel"
        accessibilityState={{ expanded: open }}
        className="absolute bottom-[20px] right-[20px] h-[60px] w-[60px] items-center justify-center rounded-full bg-accent active:opacity-80 dark:bg-accent-dark"
        style={{ elevation: 6 }}
        onPress={() => setOpen(true)}
      >
        <LineIcon path="M12 5v14M5 12h14" size={28} strokeWidth={2.25} color={colors["on-accent"]} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end">
          <Pressable
            accessible={false}
            style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(4, 6, 9, 0.74)" }]}
            onPress={() => setOpen(false)}
          />
          <SafeAreaView
            accessibilityViewIsModal
            edges={["bottom", "left", "right"]}
            className="rounded-t-[24px] bg-surface dark:bg-surface-dark"
          >
            <View className="gap-[8px] p-[20px]">
              <FlowButton label="New drive" variant="raised" onPress={() => openEntry("/drive")} />
              <FlowButton label="New refuel" variant="raised" onPress={() => openEntry("/refuel")} />
              <FlowButton label="Cancel" variant="outline" onPress={() => setOpen(false)} />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

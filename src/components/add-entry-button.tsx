import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { useAppTheme } from "../theme";
import { BottomSheet } from "./bottom-sheet";
import { FlowButton, LineIcon } from "./flow-controls";
import { IconButton } from "./ui";

export function AddEntryButton({ variant = "floating" }: { variant?: "floating" | "inline" }) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);

  function openEntry(route: "/drive" | "/refuel") {
    setOpen(false);
    router.push(route);
  }

  return (
    <>
      {variant === "inline" ? (
        <IconButton
          icon="plus"
          accessibilityLabel="Add a drive or refuel"
          expanded={open}
          onPress={() => setOpen(true)}
        />
      ) : (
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
      )}
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <View className="gap-[8px]">
          <FlowButton label="New drive" variant="raised" onPress={() => openEntry("/drive")} />
          <FlowButton label="New refuel" variant="raised" onPress={() => openEntry("/refuel")} />
          <FlowButton label="Cancel" variant="outline" onPress={() => setOpen(false)} />
        </View>
      </BottomSheet>
    </>
  );
}

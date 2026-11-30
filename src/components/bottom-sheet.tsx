import type { PropsWithChildren } from "react";
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../theme";

export function BottomSheet({
  visible = true,
  onClose,
  children,
}: PropsWithChildren<{ visible?: boolean; onClose: () => void }>) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
        />
        <View
          accessibilityViewIsModal
          className="gap-[18px] rounded-t-[24px] border-t border-control-border bg-surface pt-[10px] dark:border-control-border-dark dark:bg-surface-dark"
          style={{
            maxHeight: height * 0.9,
            paddingBottom: 28 + insets.bottom,
            paddingLeft: 20 + insets.left,
            paddingRight: 20 + insets.right,
          }}
        >
          <View className="h-[5px] w-[40px] self-center rounded-full bg-sheet-handle dark:bg-sheet-handle-dark" />
          {children}
        </View>
      </View>
    </Modal>
  );
}

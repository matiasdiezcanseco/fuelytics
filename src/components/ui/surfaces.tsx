import type { PropsWithChildren } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, space } from "../../theme";
import { IconButton } from "./controls";
import { Icon } from "./icon";
import { Text } from "./text";

export function LoadingIndicator({ accessibilityLabel }: { accessibilityLabel: string }) {
  return <ActivityIndicator accessibilityLabel={accessibilityLabel} color={colors.accent} />;
}

export function BottomSheet({
  visible = true, onClose, title, children, closeDisabled = false,
}: PropsWithChildren<{
  visible?: boolean;
  onClose: () => void;
  title?: string;
  closeDisabled?: boolean;
}>) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const close = closeDisabled ? undefined : onClose;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={close}>
      <View style={styles.sheetHost}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={close}
          style={styles.scrim}
        />
        <View accessibilityViewIsModal style={[
          styles.sheet,
          {
            maxHeight: height * 0.9,
            paddingBottom: space.section + insets.bottom,
            paddingLeft: space.screen + insets.left,
            paddingRight: space.screen + insets.right,
          },
        ]}>
          <View style={styles.handle} />
          {title && (
            <View style={styles.sheetHeader}>
              <View style={styles.flex}>
                <Text variant="sheetTitle" accessibilityRole="header">{title}</Text>
              </View>
              <IconButton
                icon="close"
                size={16}
                accessibilityLabel="Close"
                variant="sheet"
                onPress={onClose}
                disabled={closeDisabled}
              />
            </View>
          )}
          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetContent}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function ScreenHeader({ title, subtitle, onBack, backLabel = "Back", variant = "centered" }: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  variant?: "centered" | "page";
}) {
  const centered = variant === "centered";
  return (
    <View style={styles.header}>
      {(onBack || centered) && (
        <View style={styles.headerSide}>
          {onBack && (
            <IconButton icon="back" size={22} align="start" onPress={onBack} accessibilityLabel={backLabel} variant="ghost" />
          )}
        </View>
      )}
      <View style={styles.flex}>
        <Text accessibilityRole="header" align={centered ? "center" : "left"} variant={centered ? "subtitle" : "title"}>
          {title}
        </Text>
        {subtitle && <Text variant="caption" align={centered ? "center" : "left"}>{subtitle}</Text>}
      </View>
      {centered && <View style={styles.headerSide} />}
    </View>
  );
}

export function Banner({ title, message, tone = "warning" }: {
  title?: string;
  message: string;
  tone?: "warning" | "error";
}) {
  const warning = tone === "warning";
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, !warning && styles.errorBanner]}
    >
      <View style={[styles.bannerIcon, warning ? styles.warningIcon : styles.errorIcon]}>
        <Icon name="alert" size={12} tone={warning ? "inverse" : "error"} />
      </View>
      <View style={styles.bannerCopy}>
        {title && <Text tone={warning ? "primary" : "error"}>{title}</Text>}
        <Text variant="secondary" tone={warning ? "secondary" : "error"}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sheetHost: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: {
    gap: 18,
    paddingTop: 10,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: colors["control-border"] },
  sheetHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  sheetScroll: { flexGrow: 0, flexShrink: 1 },
  sheetContent: { gap: 18 },
  header: { flexDirection: "row", alignItems: "center", minHeight: space.touch },
  headerSide: { width: space.touch },
  banner: { flexDirection: "row", gap: 12, padding: space.panel, backgroundColor: colors.panel, borderRadius: radius.panel },
  errorBanner: { borderWidth: 1, borderColor: colors.destructive },
  bannerCopy: { flex: 1, gap: 2 },
  bannerIcon: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  warningIcon: { backgroundColor: colors.warning },
  errorIcon: { borderWidth: 1, borderColor: colors.destructive },
});

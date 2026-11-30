import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { Modal, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, motion, radius, space } from "../../theme";
import { dropIn, easeIn, timing, useMotion } from "./motion";
import { IconButton } from "./controls";
import { Icon } from "./icon";
import { StatusDot } from "./metrics";
import { Text } from "./text";
import { Touchable } from "./touchable";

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
  // Stay mounted after `visible` turns false until the sheet has slid away.
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  const sheetHeight = useSharedValue(height);

  // The open animation starts in onShow once the Modal window is on screen,
  // unless the sheet is reopened while it's still sliding away.
  const shown = useRef(false);
  const hide = () => {
    shown.current = false;
    setMounted(false);
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
      if (shown.current) progress.value = withTiming(1, timing(motion.slow));
    } else {
      progress.value = withTiming(0, timing(motion.normal, easeIn), (finished) => {
        if (finished) runOnJS(hide)();
      });
    }
  }, [visible, progress]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * sheetHeight.value }],
  }));

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={close}
      onShow={() => {
        shown.current = true;
        progress.value = withTiming(1, timing(motion.slow));
      }}
    >
      <View style={styles.sheetHost} pointerEvents={visible ? "auto" : "none"}>
        <Animated.View style={[styles.scrim, scrimStyle]}>
          <Touchable
            accessible={false}
            importantForAccessibility="no"
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onLayout={({ nativeEvent }) => {
            sheetHeight.value = nativeEvent.layout.height;
          }}
          style={[
            styles.sheet,
            {
              maxHeight: height * 0.9,
              paddingBottom: space.section + insets.bottom,
              paddingLeft: space.screen + insets.left,
              paddingRight: space.screen + insets.right,
            },
            sheetStyle,
          ]}
        >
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
        </Animated.View>
      </View>
    </Modal>
  );
}

export function Dialog({ title, onClose, children, dismissOnBackdrop = false }: PropsWithChildren<{
  title: string;
  onClose: () => void;
  dismissOnBackdrop?: boolean;
}>) {
  // The Modal fades the backdrop; the card settles in from slightly smaller.
  const scale = useSharedValue(0.96);
  useEffect(() => {
    scale.value = withTiming(1, timing(motion.slow));
  }, [scale]);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.dialogHost}>
        {dismissOnBackdrop && (
          <Touchable
            accessible={false}
            importantForAccessibility="no"
            onPress={onClose}
            style={StyleSheet.absoluteFill}
          />
        )}
        <Animated.View accessibilityViewIsModal style={[styles.dialog, cardStyle]}>
          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.dialogContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text variant="sheetTitle" accessibilityRole="header">{title}</Text>
            {children}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

export function ScreenHeader({ title, subtitle, onBack, backLabel = "Back", backDisabled, variant = "centered" }: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  backDisabled?: boolean;
  variant?: "centered" | "page";
}) {
  const centered = variant === "centered";
  return (
    <View style={styles.header}>
      {(onBack || centered) && (
        <View style={styles.headerSide}>
          {onBack && (
            <IconButton
              icon="back"
              size={22}
              align="start"
              onPress={onBack}
              accessibilityLabel={backLabel}
              variant="ghost"
              disabled={backDisabled}
            />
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
  tone?: "info" | "warning" | "error";
}) {
  const warning = tone === "warning";
  const info = tone === "info";
  const entering = useMotion(dropIn);
  return (
    <Animated.View
      entering={entering}
      accessibilityRole={info ? undefined : "alert"}
      accessibilityLiveRegion={info ? undefined : "polite"}
      style={[styles.banner, info ? styles.infoBanner : !warning && styles.errorBanner]}
    >
      {info ? (
        <View style={styles.infoDot}><StatusDot /></View>
      ) : (
        <View style={[styles.bannerIcon, warning ? styles.warningIcon : styles.errorIcon]}>
          <Icon name="alert" size={12} tone={warning ? "inverse" : "error"} />
        </View>
      )}
      <View style={styles.bannerCopy}>
        {title && <Text tone={tone === "error" ? "error" : "primary"}>{title}</Text>}
        <Text variant="secondary" tone={info ? "value" : warning ? "secondary" : "error"}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sheetHost: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  dialogHost: { flex: 1, justifyContent: "center", backgroundColor: colors.scrim },
  dialog: {
    flexShrink: 1,
    margin: space.screen,
    overflow: "hidden",
    borderRadius: radius.panel,
    backgroundColor: colors.sheet,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dialogContent: { padding: space.screen, gap: 12 },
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
  infoBanner: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  infoDot: { marginTop: 6 },
  errorBanner: { borderWidth: 1, borderColor: colors.destructive },
  bannerCopy: { flex: 1, gap: 2 },
  bannerIcon: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  warningIcon: { backgroundColor: colors.warning },
  errorIcon: { borderWidth: 1, borderColor: colors.destructive },
});

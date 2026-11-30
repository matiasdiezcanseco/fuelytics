import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSlidingHighlight } from "./controls";
import { easeOut, layoutTransition, useMotion } from "./motion";
import { Touchable } from "./touchable";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, interactionOpacity, motion, radius, space } from "../../theme";
import { Icon, type IconName } from "./icon";
import { Text } from "./text";

// The label waits for the pill to reach the tab before it fades in.
const labelIn = FadeIn.duration(motion.fast).delay(motion.normal).easing(easeOut);

export type TabBarItem = {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
  onLongPress?: () => void;
};

export function TabBar({ items, activeKey, safeArea = true }: {
  items: readonly TabBarItem[];
  activeKey: string;
  safeArea?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const pill = useSlidingHighlight();
  const mounted = useRef(false);
  const itemLayout = useMotion(layoutTransition);
  const enterLabel = useMotion(labelIn);

  // The active item resizes as it takes the label, so its new frame only
  // arrives through onLayout. The pill glides there with the same timing.
  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <View style={[
      styles.region,
      {
        paddingBottom: space.screen + (safeArea ? insets.bottom : 0),
        paddingLeft: space.panel + (safeArea ? insets.left : 0),
        paddingRight: space.panel + (safeArea ? insets.right : 0),
      },
    ]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        <Animated.View pointerEvents="none" style={[styles.pill, pill.style]} />
        {items.map(({ key, label, icon, onPress, onLongPress }) => {
          const selected = key === activeKey;
          return (
            <Animated.View
              key={key}
              layout={itemLayout}
              onLayout={({ nativeEvent }) => {
                if (selected) pill.moveTo(nativeEvent.layout, mounted.current);
              }}
              style={[styles.slot, selected && styles.activeSlot]}
            >
              <Touchable
                accessibilityLabel={label}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={onPress}
                onLongPress={onLongPress}
                pressScale
                style={({ pressed }) => [styles.item, selected && styles.active, pressed && styles.pressed]}
              >
                <Icon name={icon} size={22} tone={selected ? "primary" : "secondary"} />
                {selected && (
                  <Animated.View entering={enterLabel} style={styles.label}>
                    <Text variant="secondary" tone="primary" weight="semibold" numberOfLines={1}>{label}</Text>
                  </Animated.View>
                )}
              </Touchable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  region: { backgroundColor: colors.background },
  bar: {
    minHeight: 64,
    paddingHorizontal: 8,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.tabBar,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 8,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 10 },
  },
  slot: { minWidth: space.touch, maxWidth: 72, flex: 1 },
  activeSlot: { flex: 0, flexShrink: 1, maxWidth: "65%" },
  item: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  active: { paddingHorizontal: 18, gap: 8 },
  label: { flexShrink: 1 },
  pill: { position: "absolute", top: 0, left: 0, borderRadius: 24, backgroundColor: colors.raised },
  pressed: { opacity: interactionOpacity },
});

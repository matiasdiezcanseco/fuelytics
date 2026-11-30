import { Touchable } from "./touchable";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, interactionOpacity, radius, space } from "../../theme";
import { Icon, type IconName } from "./icon";
import { Text } from "./text";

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
        {items.map(({ key, label, icon, onPress, onLongPress }) => {
          const selected = key === activeKey;
          return (
            <Touchable
              key={key}
              accessibilityLabel={label}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={onPress}
              onLongPress={onLongPress}
              style={({ pressed }) => [styles.item, selected && styles.active, pressed && styles.pressed]}
            >
              <Icon name={icon} size={22} tone={selected ? "primary" : "secondary"} />
              {selected && <Text variant="secondary" tone="primary" weight="semibold" numberOfLines={1}>{label}</Text>}
            </Touchable>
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
  item: {
    minWidth: space.touch,
    maxWidth: 72,
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  active: { flex: 0, flexShrink: 1, maxWidth: "65%", paddingHorizontal: 18, gap: 8, backgroundColor: colors.raised },
  pressed: { opacity: interactionOpacity },
});

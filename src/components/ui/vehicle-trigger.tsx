import { Touchable } from "./touchable";
import { StyleSheet, View } from "react-native";
import { interactionOpacity, space } from "../../theme";
import { Icon } from "./icon";
import { Text } from "./text";

export function VehicleTrigger({
  name, detail, variant = "vehicle", onPress, expanded, accessibilityLabel,
}: {
  name: string;
  detail?: string;
  variant?: "vehicle" | "compact";
  onPress: () => void;
  expanded?: boolean;
  accessibilityLabel?: string;
}) {
  const compact = variant === "compact";

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `Change active vehicle, ${name}${detail ? `, ${detail}` : ""}`}
      accessibilityState={{ expanded }}
      onPress={onPress}
      style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
    >
      <View style={styles.name}>
        <View style={styles.nameText}>
          <Text variant={compact ? "secondary" : "vehicle"}>{name}</Text>
        </View>
        <Icon name="chevronDown" size={compact ? 16 : 18} tone="secondary" />
      </View>
      {detail && <Text variant="secondary">{detail}</Text>}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  trigger: { minHeight: space.touch, justifyContent: "center", gap: 2, flexShrink: 1 },
  name: { flexDirection: "row", alignItems: "center", gap: 8 },
  nameText: { flexShrink: 1 },
  pressed: { opacity: interactionOpacity },
});

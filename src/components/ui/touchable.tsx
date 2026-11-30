import { useState } from "react";
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type TouchableStyle = StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);

export type TouchableProps = Omit<PressableProps, "style"> & { style?: TouchableStyle };

/**
 * Pressable that resolves a pressed-state style itself.
 *
 * NativeWind's interop wraps react-native's Pressable and drops a function `style`,
 * which left buttons and rows without backgrounds, borders or row layout on device.
 * Tracking the pressed state here and passing a plain style avoids that.
 */
export function Touchable({ style, onPressIn, onPressOut, ...props }: TouchableProps) {
  const [pressed, setPressed] = useState(false);
  const resolved = typeof style === "function" ? style({ pressed }) : style;

  return (
    <Pressable
      {...props}
      onPressIn={(event: GestureResponderEvent) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event: GestureResponderEvent) => {
        setPressed(false);
        onPressOut?.(event);
      }}
      style={resolved}
    />
  );
}

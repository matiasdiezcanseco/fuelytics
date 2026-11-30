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

/** Resolves pressed-state styles before passing them to the native control. */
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

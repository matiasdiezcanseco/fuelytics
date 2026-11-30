import { useState } from "react";
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { motion } from "../../theme";
import { timing } from "./motion";

type TouchableStyle = StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const release = { dampingRatio: 1, duration: motion.slow } as const;

export type TouchableProps = Omit<PressableProps, "style"> & {
  style?: TouchableStyle;
  /** Shrinks the control slightly while pressed. Use for compact controls, not full-width rows. */
  pressScale?: boolean;
};

/** Resolves pressed-state styles before passing them to the native control. */
export function Touchable({ style, onPressIn, onPressOut, pressScale = false, ...props }: TouchableProps) {
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const resolved = typeof style === "function" ? style({ pressed }) : style;
  const scaled = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      {...props}
      onPressIn={(event: GestureResponderEvent) => {
        setPressed(true);
        if (pressScale) scale.value = withTiming(motion.pressScale, timing(motion.fast));
        onPressIn?.(event);
      }}
      onPressOut={(event: GestureResponderEvent) => {
        setPressed(false);
        if (pressScale) scale.value = withSpring(1, release);
        onPressOut?.(event);
      }}
      style={pressScale ? [resolved, scaled] : resolved}
    />
  );
}

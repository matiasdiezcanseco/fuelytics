import { useEffect, useRef, type PropsWithChildren } from "react";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  Keyframe,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { motion } from "../../theme";
import { gaps, type Gap } from "./gaps";

/**
 * Shared motion vocabulary. Every animation in the app uses these curves and
 * durations so movement feels consistent. Reanimated follows the system
 * "Remove animations" setting, so each of these finishes instantly when the
 * user has reduced motion turned on.
 */
export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);

/**
 * Returns `animation` unless the user has reduced motion turned on. Wrap every
 * entering, exiting and layout animation in this: Reanimated skips them under
 * reduced motion but can leave the view at its starting opacity of 0.
 */
export function useMotion<Animation>(animation: Animation): Animation | undefined {
  return useReducedMotion() ? undefined : animation;
}

export function timing(duration: number = motion.normal, easing = easeOut) {
  return { duration, easing };
}

/** Moves views to a new layout position or size. */
export const layoutTransition = LinearTransition.duration(motion.normal).easing(easeOut);
/**
 * Moves list items into a gap left by a removed item. It waits for the
 * removed item to fade out first so the two never overlap.
 */
export const listLayoutTransition = LinearTransition.duration(motion.normal).delay(motion.fast).easing(easeOut);
export const fadeIn = FadeIn.duration(motion.normal).easing(easeOut);
export const fadeOut = FadeOut.duration(motion.fast).easing(easeOut);

/** Fades content in while lifting it by `distance` points. */
export function riseIn({ delay = 0, distance = motion.rise, duration = motion.slow }: {
  delay?: number;
  distance?: number;
  duration?: number;
} = {}) {
  return new Keyframe({
    0: { opacity: 0, transform: [{ translateY: distance }] },
    100: { opacity: 1, transform: [{ translateY: 0 }], easing: easeOut },
  }).duration(duration).delay(delay);
}

/** Fades content in while it settles down from just above its place. */
export const dropIn = riseIn({ distance: -motion.rise, duration: motion.normal });

/**
 * Fades and lifts its children in when they first mount. Pass an `index` to
 * stagger a column of cards.
 */
export function Reveal({ children, index = 0 }: PropsWithChildren<{ index?: number }>) {
  const entering = useMotion(riseIn({ delay: index * motion.stagger }));
  return <Animated.View entering={entering}>{children}</Animated.View>;
}

/**
 * Softly replays its children when `swapKey` changes, such as moving to
 * another Period. `direction` slides the content in from the side the user
 * navigated towards. Nothing animates on the first render.
 */
export function Swap({ children, swapKey, direction = 0, gap = "normal" }: PropsWithChildren<{
  swapKey: string;
  direction?: -1 | 0 | 1;
  gap?: Gap;
}>) {
  const progress = useSharedValue(1);
  const offset = useSharedValue(0);
  const previousKey = useRef(swapKey);

  useEffect(() => {
    if (previousKey.current === swapKey) return;
    previousKey.current = swapKey;
    progress.value = 0;
    offset.value = direction * motion.swapDistance;
    progress.value = withTiming(1, timing(motion.normal));
    offset.value = withTiming(0, timing(motion.normal));
  }, [swapKey, direction, progress, offset]);

  const animated = useAnimatedStyle(() => ({
    opacity: 0.4 + progress.value * 0.6,
    transform: [{ translateX: offset.value }],
  }));

  return <Animated.View style={[{ gap: gaps[gap] }, animated]}>{children}</Animated.View>;
}

/**
 * List item whose siblings slide into place when it moves. Set `enter` to
 * fade it in when it mounts, and `exit` to fade it out when it's removed.
 * Leave `exit` off for content that's replaced in the same place, so the old
 * and new copies don't overlap.
 */
export function Presence({ children, enter = false, exit = false }: PropsWithChildren<{
  enter?: boolean;
  exit?: boolean;
}>) {
  const entering = useMotion(enter ? fadeIn : undefined);
  const exiting = useMotion(exit ? fadeOut : undefined);
  const layout = useMotion(listLayoutTransition);
  return (
    <Animated.View entering={entering} exiting={exiting} layout={layout}>
      {children}
    </Animated.View>
  );
}

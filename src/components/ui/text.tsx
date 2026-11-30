import { Text as NativeText, type TextProps as NativeTextProps, type TextStyle } from "react-native";
import { fonts, tones } from "../../theme";

const variants = {
  hero: { fontFamily: fonts.light, fontSize: 84, lineHeight: 84, letterSpacing: -3 },
  title: { fontFamily: fonts.light, fontSize: 30, lineHeight: 36, letterSpacing: -0.5 },
  vehicle: { fontFamily: fonts.body, fontSize: 26, lineHeight: 36, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  value: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  secondary: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19 },
  footnote: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17 },
  tile: { fontFamily: fonts.body, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  input: { fontFamily: fonts.body, fontSize: 22, lineHeight: 30 },
  subtitle: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23 },
  sheetTitle: { fontFamily: fonts.body, fontSize: 20, lineHeight: 29 },
  heroUnit: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof variants;

export type TextTone = keyof typeof tones;
const defaultTones: Partial<Record<TextVariant, TextTone>> = {
  value: "value",
  secondary: "secondary",
  caption: "secondary",
  footnote: "secondary",
  heroUnit: "secondary",
};
const weights = { regular: fonts.body, medium: fonts.medium, semibold: fonts.semibold } as const;

export type TextProps = Pick<
  NativeTextProps,
  "children" | "numberOfLines" | "accessibilityRole" | "accessibilityLabel" | "accessibilityLiveRegion"
> & {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle["textAlign"];
  weight?: keyof typeof weights;
};

export function Text({ variant = "body", tone, align, weight, ...props }: TextProps) {
  return (
    <NativeText
      {...props}
      style={[
        variants[variant],
        {
          color: tones[tone ?? defaultTones[variant] ?? "primary"],
          fontVariant: ["tabular-nums"],
          includeFontPadding: false,
          textAlign: align,
        },
        weight && { fontFamily: weights[weight] },
      ]}
    />
  );
}

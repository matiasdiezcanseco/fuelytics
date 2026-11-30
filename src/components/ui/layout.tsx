import type { ComponentRef, PropsWithChildren, ReactNode, Ref } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { colors, radius, space } from "../../theme";
import { Text } from "./text";

const gaps = { tight: 4, small: 8, medium: 10, normal: 12, panel: 18, form: 22, section: space.section } as const;
type Gap = keyof typeof gaps;

export function Stack({ children, gap = "normal", fill = false }: PropsWithChildren<{
  gap?: Gap;
  fill?: boolean;
}>) {
  return <View style={[{ gap: gaps[gap] }, fill && styles.fill]}>{children}</View>;
}

export function Inline({
  children, gap = "medium", justify = "start", align = "center", wrap = false,
}: PropsWithChildren<{
  gap?: Gap;
  justify?: "start" | "center" | "between" | "end";
  align?: "center" | "start" | "baseline" | "stretch";
  wrap?: boolean;
}>) {
  const justification = { start: "flex-start", center: "center", between: "space-between", end: "flex-end" } as const;
  return (
    <View style={[
      styles.inline,
      {
        gap: gaps[gap],
        justifyContent: justification[justify],
        alignItems: align === "start" ? "flex-start" : align,
        flexWrap: wrap ? "wrap" : "nowrap",
      },
    ]}>
      {children}
    </View>
  );
}

export function Fill({ children }: PropsWithChildren) {
  return <View style={styles.fill}>{children}</View>;
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function LoadingIndicator({ accessibilityLabel }: { accessibilityLabel: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator accessibilityLabel={accessibilityLabel} color={colors.accent} />
    </View>
  );
}

export function Screen({
  children, header, footer, gap = "section", safeArea = "all", variant = "page", scrollRef, avoidKeyboard = false,
}: PropsWithChildren<{
  header?: ReactNode;
  footer?: ReactNode;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  gap?: Gap;
  safeArea?: "all" | "tab" | "sides";
  variant?: "page" | "form";
  avoidKeyboard?: boolean;
}>) {
  const edges: Record<typeof safeArea, Edge[]> = {
    all: ["top", "left", "bottom", "right"],
    tab: ["top", "left", "right"],
    sides: ["left", "right"],
  };

  const content = (
    <>
      {header && <View style={styles.screenHeader}>{header}</View>}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.screenContent,
          { gap: gaps[gap] },
          variant === "form" && styles.formContent,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </>
  );

  const keyboardAvoiding = avoidKeyboard || (variant === "form" && Platform.OS === "ios");
  return (
    <SafeAreaView style={styles.screen} edges={edges[safeArea]}>
      {keyboardAvoiding ? (
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {content}
        </KeyboardAvoidingView>
      ) : content}
    </SafeAreaView>
  );
}

const panelVariants = {
  default: { backgroundColor: colors.panel },
  sheet: { backgroundColor: colors["sheet-option"] },
  raised: { backgroundColor: colors.raised },
  outline: { borderWidth: 1, borderColor: colors.border },
} as const;

export function Panel({ children, variant = "default", padding = "all", accessibilityRole }: PropsWithChildren<{
  variant?: keyof typeof panelVariants;
  padding?: "all" | "list" | "none";
  accessibilityRole?: "radiogroup";
}>) {
  return (
    <View
      accessibilityRole={accessibilityRole}
      style={[
        styles.panel,
        panelVariants[variant],
        padding !== "none" && styles.panelHorizontal,
        padding === "all" && styles.panelVertical,
      ]}
    >
      {children}
    </View>
  );
}

export function Section({ heading, description, children, variant = "default" }: PropsWithChildren<{
  heading: string;
  description?: string;
  variant?: "default" | "group";
}>) {
  return (
    <View style={[styles.section, (description || variant === "group") && styles.sectionCompact]}>
      <View style={styles.sectionTitle}>
        <Text accessibilityRole="header" variant={variant === "group" ? "secondary" : "heading"} weight="medium">
          {heading}
        </Text>
        {description && <Text variant="secondary">{description}</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  inline: { flexDirection: "row" },
  divider: { height: 1, backgroundColor: colors.border },
  loading: { paddingVertical: space.panel },
  screen: { flex: 1, backgroundColor: colors.background },
  screenHeader: { paddingHorizontal: space.screen, paddingTop: space.screen },
  screenContent: { paddingHorizontal: space.screen, paddingTop: 28, paddingBottom: space.screen },
  formContent: { paddingTop: space.screen },
  footer: { paddingHorizontal: space.screen, paddingTop: 10, paddingBottom: 28 },
  panel: { borderRadius: radius.panel },
  panelHorizontal: { paddingHorizontal: space.panel },
  panelVertical: { paddingVertical: space.panel },
  section: { gap: 12 },
  sectionCompact: { gap: 10 },
  sectionTitle: { gap: 2 },
});

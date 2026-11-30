import type { ComponentRef, PropsWithChildren, ReactNode, Ref } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, ScrollView, StyleSheet, View, type FlatListProps } from "react-native";
import Animated, { LayoutAnimationConfig } from "react-native-reanimated";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { colors, radius, space } from "../../theme";
import { gaps, type Gap } from "./gaps";
import { listLayoutTransition, useMotion } from "./motion";
import { Text } from "./text";

const screenEdges = {
  all: ["top", "left", "bottom", "right"],
  tab: ["top", "left", "right"],
  sides: ["left", "right"],
} satisfies Record<string, Edge[]>;
type ScreenSafeArea = keyof typeof screenEdges;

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

export function CenteredScreen({ children }: PropsWithChildren) {
  return <SafeAreaView style={[styles.screen, styles.centeredScreen]}>{children}</SafeAreaView>;
}

export function Screen({
  children, header, footer, gap = "section", safeArea = "all", variant = "page", scrollRef,
}: PropsWithChildren<{
  header?: ReactNode;
  footer?: ReactNode;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  gap?: Gap;
  safeArea?: ScreenSafeArea;
  variant?: "page" | "form";
}>) {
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

  return (
    <SafeAreaView style={styles.screen} edges={screenEdges[safeArea]}>
      {variant === "form" ? (
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          {content}
        </KeyboardAvoidingView>
      ) : content}
    </SafeAreaView>
  );
}

export function ScreenList<Item>({
  safeArea = "all", animateItems = false, ...list
}: Pick<FlatListProps<Item>, "data" | "keyExtractor" | "renderItem" | "ListHeaderComponent" | "ListFooterComponent"> & {
  safeArea?: ScreenSafeArea;
  animateItems?: boolean;
}) {
  const itemLayout = useMotion(listLayoutTransition);
  const props = {
    ...list,
    contentContainerStyle: [styles.screenContent, styles.listContent],
    ListHeaderComponentStyle: styles.listHeader,
    ListFooterComponentStyle: list.data?.length ? styles.listFooter : undefined,
    ItemSeparatorComponent: ListSpacer,
  };

  return (
    <SafeAreaView style={styles.screen} edges={screenEdges[safeArea]}>
      {animateItems ? (
        // Items already on screen when the list opens appear without motion.
        <LayoutAnimationConfig skipEntering>
          <Animated.FlatList {...props} itemLayoutAnimation={itemLayout} />
        </LayoutAnimationConfig>
      ) : (
        <FlatList {...props} />
      )}
    </SafeAreaView>
  );
}

function ListSpacer() {
  return <View style={styles.listSpacer} />;
}

export function ScreenHeaderInset({ children }: PropsWithChildren) {
  return <SafeAreaView style={styles.screenHeaderInset} edges={screenEdges.tab}>{children}</SafeAreaView>;
}

const panelVariants = {
  default: { backgroundColor: colors.panel },
  sheet: { backgroundColor: colors["sheet-option"] },
  outline: { borderWidth: 1, borderColor: colors.border },
} as const;

export function Panel({
  children, variant = "default", padding = "all", accessibilityRole, animateLayout = false,
}: PropsWithChildren<{
  variant?: keyof typeof panelVariants;
  padding?: "all" | "list" | "none";
  accessibilityRole?: "radiogroup";
  animateLayout?: boolean;
}>) {
  const layout = useMotion(animateLayout ? listLayoutTransition : undefined);
  return (
    <Animated.View
      layout={layout}
      accessibilityRole={accessibilityRole}
      style={[
        styles.panel,
        panelVariants[variant],
        padding !== "none" && styles.panelHorizontal,
        padding === "all" && styles.panelVertical,
      ]}
    >
      {children}
    </Animated.View>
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
  centeredScreen: { alignItems: "center", justifyContent: "center", gap: space.panel, paddingHorizontal: space.screen },
  screenHeader: { paddingHorizontal: space.screen, paddingTop: space.screen },
  screenContent: { paddingHorizontal: space.screen, paddingTop: 28, paddingBottom: space.screen },
  screenHeaderInset: { backgroundColor: colors.background, paddingHorizontal: space.screen, paddingTop: 28 },
  listContent: { paddingTop: 18 },
  listHeader: { marginBottom: 24 },
  listFooter: { marginTop: 24 },
  listSpacer: { height: 24 },
  formContent: { paddingTop: space.screen },
  footer: { paddingHorizontal: space.screen, paddingTop: 10, paddingBottom: 28 },
  panel: { borderRadius: radius.panel },
  panelHorizontal: { paddingHorizontal: space.panel },
  panelVertical: { paddingVertical: space.panel },
  section: { gap: 12 },
  sectionCompact: { gap: 10 },
  sectionTitle: { gap: 2 },
});

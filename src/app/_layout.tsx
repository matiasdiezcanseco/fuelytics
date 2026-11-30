import "../../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { FlowButton } from "../components/flow-controls";
import { initializeDatabase } from "../db/database";
import { useSettingsQuery } from "../state/app-queries";
import { AppStoreProvider, useAppStore } from "../state/app-store";
import { fonts, useAppTheme } from "../theme";

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const { isDark, colors } = useAppTheme();
  const baseTheme = isDark ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          background: colors.background,
          border: colors.border,
          card: colors.surface,
          primary: colors.accent,
          text: colors.primary,
        },
      }}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <Suspense fallback={<OpeningApp />}>
        <SQLiteProvider
          databaseName="fuelytics.db"
          onInit={initializeDatabase}
          useSuspense
        >
          <QueryClientProvider client={queryClient}>
            <AppNavigation />
          </QueryClientProvider>
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
  );
}

function OpeningApp({ retry }: { retry?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background px-5 dark:bg-background-dark">
      {retry ? (
        <>
          <Text accessibilityRole="alert" className="font-app-body text-base text-primary dark:text-primary-dark">
            Fuelytics couldn’t load your settings.
          </Text>
          <FlowButton label="Try again" variant="outline" onPress={retry} />
        </>
      ) : (
        <ActivityIndicator accessibilityLabel="Opening Fuelytics" color={colors.accent} />
      )}
    </View>
  );
}

function AppNavigation() {
  const settings = useSettingsQuery();
  if (!settings.data) {
    return <OpeningApp retry={settings.isError ? () => void settings.refetch() : undefined} />;
  }

  return (
    <AppStoreProvider initialSettings={settings.data}>
      <AppStack />
    </AppStoreProvider>
  );
}

function AppStack() {
  const hasActiveVehicle = useAppStore((state) => state.activeVehicleId !== null);

  return (
    <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.semibold } }}>
      <Stack.Protected guard={hasActiveVehicle} redirectTo="/setup">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="drive" options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="refuel" options={{ title: "New refuel", presentation: "modal" }} />
        <Stack.Screen name="vehicle" options={{ title: "Add vehicle", presentation: "modal" }} />
      </Stack.Protected>
      <Stack.Protected guard={!hasActiveVehicle} redirectTo="/">
        <Stack.Screen name="setup" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

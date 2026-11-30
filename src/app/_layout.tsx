import "../../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Manrope_300Light } from "@expo-google-fonts/manrope/300Light";
import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { useFonts } from "expo-font";
import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Button, Text } from "../components/ui";
import { initializeDatabase } from "../db/database";
import { useSettingsQuery } from "../state/app-queries";
import { AppStoreProvider, useAppStore } from "../state/app-store";
import { fonts, useAppTheme } from "../theme";

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const { colors } = useAppTheme();
  const [fontsLoaded, fontError] = useFonts({
    [fonts.light]: Manrope_300Light,
    [fonts.body]: Manrope_400Regular,
    [fonts.medium]: Manrope_500Medium,
    [fonts.semibold]: Manrope_600SemiBold,
  });

  return (
    <ThemeProvider
      value={{
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          border: colors.border,
          card: colors.panel,
          primary: colors.accent,
          text: colors.primary,
        },
      }}
    >
      <StatusBar style="light" />
      <Suspense fallback={<OpeningApp />}>
        <SQLiteProvider
          databaseName="fuelytics.db"
          onInit={initializeDatabase}
          useSuspense
        >
          <QueryClientProvider client={queryClient}>
            {fontsLoaded || fontError ? <AppNavigation /> : <OpeningApp />}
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
          <Text accessibilityRole="alert" align="center">
            Fuelytics couldn’t load your settings.
          </Text>
          <Button label="Try again" variant="secondary" onPress={retry} />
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
        <Stack.Screen name="refuel" options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="vehicle" options={{ title: "Add vehicle", presentation: "modal" }} />
      </Stack.Protected>
      <Stack.Protected guard={!hasActiveVehicle} redirectTo="/">
        <Stack.Screen name="setup" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="ui-gallery" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Manrope_300Light } from "@expo-google-fonts/manrope/300Light";
import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { useFonts } from "expo-font";
import {
  DarkTheme,
  ErrorBoundary as RouterErrorBoundary,
  type ErrorBoundaryProps,
  Stack,
  ThemeProvider,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useEffect, useState } from "react";
import { Button, CenteredScreen, LoadingIndicator, Text } from "../components/ui";
import { initializeDatabase } from "../db/database";
import { useSettingsQuery } from "../state/app-queries";
import { AppStoreProvider, useAppStore } from "../state/app-store";
import { colors, fonts } from "../theme";

// Keep the native splash up while the database, fonts and settings load,
// instead of showing the in-app loading spinner.
void SplashScreen.preventAutoHideAsync();

// An uncaught error (e.g. opening the database) must not stay hidden behind the splash.
export function ErrorBoundary(props: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return <RouterErrorBoundary {...props} />;
}

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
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
  useEffect(() => {
    if (retry) SplashScreen.hide();
  }, [retry]);

  return (
    <CenteredScreen>
      {retry ? (
        <>
          <Text accessibilityRole="alert" align="center">
            Fuelytics couldn’t load your settings.
          </Text>
          <Button label="Try again" variant="secondary" onPress={retry} />
        </>
      ) : (
        <LoadingIndicator accessibilityLabel="Opening Fuelytics" />
      )}
    </CenteredScreen>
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

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.semibold } }}>
      <Stack.Protected guard={hasActiveVehicle} redirectTo="/setup">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="drive" options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="refuel" options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="vehicle" options={{ headerShown: false, presentation: "modal" }} />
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

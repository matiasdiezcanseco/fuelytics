import "../../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { initializeDatabase } from "../db/database";
import { AppStoreProvider } from "../state/app-store";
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
      <Suspense
        fallback={
          <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
            <ActivityIndicator
              accessibilityLabel="Opening Fuelytics"
              color={colors.accent}
            />
          </View>
        }
      >
        <SQLiteProvider
          databaseName="fuelytics.db"
          onInit={initializeDatabase}
          useSuspense
        >
          <QueryClientProvider client={queryClient}>
            <AppStoreProvider>
              <Stack
                screenOptions={{ headerTitleStyle: { fontFamily: fonts.semibold } }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="drive"
                  options={{ title: "New drive", presentation: "modal" }}
                />
                <Stack.Screen
                  name="refuel"
                  options={{ title: "New refuel", presentation: "modal" }}
                />
                <Stack.Screen name="setup" options={{ title: "Setup" }} />
              </Stack>
            </AppStoreProvider>
          </QueryClientProvider>
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
  );
}

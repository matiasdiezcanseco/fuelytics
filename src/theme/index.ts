import { useColorScheme } from "react-native";
import tokens from "./tokens.json";

export const fonts = tokens.fonts;

export function useAppTheme() {
  const isDark = useColorScheme() === "dark";

  return {
    isDark,
    colors: isDark ? tokens.colors.dark : tokens.colors.light,
  };
}

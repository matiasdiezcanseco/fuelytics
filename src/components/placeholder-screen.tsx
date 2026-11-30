import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../theme";

export function PlaceholderScreen({ title }: { title?: string }) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView
      edges={title ? ["top", "left", "right"] : ["left", "right"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      {title && (
        <Text
          accessibilityRole="header"
          className="mx-5 mt-4 font-app-semibold text-[28px] text-primary dark:text-primary-dark"
        >
          {title}
        </Text>
      )}
    </SafeAreaView>
  );
}

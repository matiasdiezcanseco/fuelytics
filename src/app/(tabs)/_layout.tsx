import { Tabs } from "expo-router/js-tabs";
import { Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { ActiveVehicleHeader } from "../../components/active-vehicle-header";
import { fonts, useAppTheme } from "../../theme";

const tabs = [
  {
    name: "index",
    title: "Summary",
    path: "M3.5 17a9 9 0 1 1 17 0M12 14l4.5-4.5",
  },
  {
    name: "history",
    title: "History",
    path: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  },
  {
    name: "settings",
    title: "Settings",
    path: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1",
  },
];

export default function TabLayout() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          backgroundColor: colors["tab-bar"],
          borderTopColor: colors.border,
          elevation: 0,
          height: 64 + Math.max(16, insets.bottom),
          paddingTop: 8,
          paddingHorizontal: 12,
          paddingBottom: Math.max(16, insets.bottom),
        },
      }}
    >
      {tabs.map(({ name, title, path }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            headerShown: name !== "settings",
            header: () => <ActiveVehicleHeader title={name === "history" ? title : undefined} />,
            tabBarLabel: ({ color, focused }) => (
              <Text
                style={{
                  color,
                  fontFamily: focused ? fonts.semibold : fonts.medium,
                  fontSize: 13,
                  marginTop: 4,
                }}
              >
                {title}
              </Text>
            ),
            tabBarIcon: ({ color }) => (
              <Svg
                width={24}
                height={24}
                viewBox="0 0 24 24"
                fill="none"
                stroke={color}
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                accessible={false}
              >
                <Path d={path} />
                {name === "settings" && (
                  <>
                    <Circle cx={15} cy={6} r={2} />
                    <Circle cx={9} cy={12} r={2} />
                    <Circle cx={17} cy={18} r={2} />
                  </>
                )}
              </Svg>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

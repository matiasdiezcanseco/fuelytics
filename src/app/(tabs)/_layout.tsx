import { Tabs } from "expo-router/js-tabs";
import type { ComponentProps } from "react";
import { ActiveVehicleHeader } from "../../components/active-vehicle-header";
import { ScreenHeaderInset, TabBar } from "../../components/ui";
import { createTabBarItems, tabs } from "../../navigation/tab-navigation";

type NavigatorBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

function NavigatorTabBar(props: NavigatorBarProps) {
  return <TabBar activeKey={props.state.routes[props.state.index].key} items={createTabBarItems(props)} />;
}

export default function TabLayout() {
  return (
    <Tabs tabBar={NavigatorTabBar} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{
        title: tabs.index.label,
        headerShown: true,
        header: () => (
          <ScreenHeaderInset>
            <ActiveVehicleHeader />
          </ScreenHeaderInset>
        ),
      }} />
      <Tabs.Screen name="history" options={{
        title: tabs.history.label,
        headerShown: true,
        header: () => <ActiveVehicleHeader title={tabs.history.label} />,
      }} />
      <Tabs.Screen name="settings" options={{ title: tabs.settings.label }} />
    </Tabs>
  );
}

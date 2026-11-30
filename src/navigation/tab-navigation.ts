import type { IconName, TabBarItem } from "../components/ui";

export const tabs = {
  index: { label: "Summary", icon: "summary" },
  history: { label: "History", icon: "history" },
  settings: { label: "Settings", icon: "settings" },
} as const satisfies Record<string, { label: string; icon: IconName }>;

type TabNavigation = {
  state: { index: number; routes: readonly { key: string; name: string }[] };
  emitter: {
    emit(event: { type: "tabPress" | "tabLongPress"; target: string; canPreventDefault?: true }): {
      type: string;
      defaultPrevented?: boolean;
    };
  };
  navigateToTab: (routeKey: string) => void;
};

export function createTabBarItems({ state, emitter, navigateToTab }: TabNavigation): TabBarItem[] {
  const activeKey = state.routes[state.index].key;

  return state.routes.flatMap(({ key, name }) => {
    const tab = tabs[name as keyof typeof tabs];
    if (!tab) return [];
    return [{
      ...tab,
      key,
      onPress: () => {
        const event = emitter.emit({ type: "tabPress", target: key, canPreventDefault: true });
        if (key !== activeKey && !event.defaultPrevented) navigateToTab(key);
      },
      onLongPress: () => emitter.emit({ type: "tabLongPress", target: key }),
    }];
  });
}

import { createContext, useContext, useState, type PropsWithChildren } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import type { Settings } from "../db/app-repository";

type AppState = Settings & {
  applySettings: (settings: Settings) => void;
};

const AppStoreContext = createContext<StoreApi<AppState> | null>(null);

export function AppStoreProvider({
  children,
  initialSettings,
}: PropsWithChildren<{ initialSettings: Settings }>) {
  const [store] = useState(() =>
    createStore<AppState>((set) => ({
      ...initialSettings,
      applySettings: (settings) => set(settings),
    })),
  );

  return (
    <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>
  );
}

export function useAppStore<T>(selector: (state: AppState) => T): T {
  const store = useContext(AppStoreContext);
  if (!store) {
    throw new Error("useAppStore requires AppStoreProvider");
  }
  return useStore(store, selector);
}

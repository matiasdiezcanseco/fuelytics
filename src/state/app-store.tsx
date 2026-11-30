import { createContext, useContext, useState, type PropsWithChildren } from "react";
import { createStore, useStore, type StoreApi } from "zustand";

type AppState = {
  activeVehicleId: string | null;
  setActiveVehicleId: (id: string | null) => void;
};

const AppStoreContext = createContext<StoreApi<AppState> | null>(null);

export function AppStoreProvider({ children }: PropsWithChildren) {
  const [store] = useState(() =>
    createStore<AppState>((set) => ({
      activeVehicleId: null,
      setActiveVehicleId: (id) => set({ activeVehicleId: id }),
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

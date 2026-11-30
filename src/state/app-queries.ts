import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import {
  completeSetup,
  listVehicles,
  loadSettings,
  selectActiveVehicle,
  updateSettingsPreferences,
  type Settings,
} from "../db/app-repository";
import { createDatabase, type Database } from "../db/database";
import { useAppStore } from "./app-store";

const settingsKey = ["settings"] as const;
export const vehiclesKey = ["vehicles"] as const;

export function useSettingsQuery() {
  const db = createDatabase(useSQLiteContext());
  return useQuery({ queryKey: settingsKey, queryFn: () => loadSettings(db) });
}

export function useVehiclesQuery() {
  const db = createDatabase(useSQLiteContext());
  return useQuery({ queryKey: vehiclesKey, queryFn: () => listVehicles(db) });
}

function useSettingsMutation<T>(
  write: (db: Database, input: T) => Settings,
  vehiclesChanged = false,
) {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  const applySettings = useAppStore((state) => state.applySettings);

  return useMutation({
    scope: { id: "settings" },
    mutationFn: async (input: T) => write(db, input),
    onSuccess: (settings) => {
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: settingsKey }),
      ];
      if (vehiclesChanged) {
        invalidations.push(queryClient.invalidateQueries({ queryKey: vehiclesKey }));
      }
      applySettings(settings);
      return Promise.all(invalidations);
    },
  });
}

export function useCompleteSetup() {
  return useSettingsMutation(completeSetup, true);
}

export function useSelectActiveVehicle() {
  return useSettingsMutation(selectActiveVehicle);
}

export function useUpdateSettingsPreferences() {
  return useSettingsMutation(updateSettingsPreferences);
}

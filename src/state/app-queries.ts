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
import { countVehicleEntries, deleteVehicle, saveVehicle, setVehicleArchived } from "../db/vehicle-repository";
import { useAppStore } from "./app-store";

const settingsKey = ["settings"] as const;
export const vehiclesKey = ["vehicles"] as const;
const vehicleEntryCountsKey = (id: string) => ["vehicle-entry-counts", id] as const;

export function useSettingsQuery() {
  const db = createDatabase(useSQLiteContext());
  return useQuery({ queryKey: settingsKey, queryFn: () => loadSettings(db) });
}

export function useVehiclesQuery() {
  const db = createDatabase(useSQLiteContext());
  return useQuery({ queryKey: vehiclesKey, queryFn: () => listVehicles(db) });
}

export function useVehicleEntryCountsQuery(id: string) {
  const db = createDatabase(useSQLiteContext());
  return useQuery({
    queryKey: vehicleEntryCountsKey(id),
    queryFn: () => countVehicleEntries(db, id),
  });
}

function useSettingsMutation<T>(
  write: (db: Database, input: T) => Settings,
  vehiclesChanged = false,
  deletedVehicleId?: (input: T) => string,
) {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  const applySettings = useAppStore((state) => state.applySettings);

  return useMutation({
    scope: { id: "settings" },
    mutationFn: async (input: T) => write(db, input),
    onSuccess: (settings, input) => {
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: settingsKey }),
      ];
      if (vehiclesChanged) {
        invalidations.push(queryClient.invalidateQueries({ queryKey: vehiclesKey }));
      }
      if (deletedVehicleId) {
        const id = deletedVehicleId(input);
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: ["drives", id] }),
          queryClient.invalidateQueries({ queryKey: ["refuels", id] }),
          queryClient.invalidateQueries({ queryKey: ["summary", id] }),
          queryClient.invalidateQueries({ queryKey: vehicleEntryCountsKey(id) }),
        );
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

export function useSaveVehicle() {
  return useSettingsMutation(saveVehicle, true);
}

export function useSetVehicleArchived() {
  return useSettingsMutation(setVehicleArchived, true);
}

export function useDeleteVehicle() {
  return useSettingsMutation(deleteVehicle, true, ({ id }) => id);
}

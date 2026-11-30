import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import {
  completeSetup,
  listVehicles,
  loadSettings,
  selectActiveVehicle,
  updateSettingsPreferences,
} from "../db/app-repository";
import { useDatabase, type Database } from "../db/database";
import { listVehicleLastDrives } from "../db/vehicle-last-drives";
import { countVehicleEntries, deleteVehicle, saveVehicle, setVehicleArchived } from "../db/vehicle-repository";
import type { Settings } from "../domain";
import { useAppStore } from "./app-store";
import { drivesKey, refuelsKey, vehiclesKey } from "./query-keys";

const settingsKey = ["settings"] as const;
const vehicleEntryCountsKey = (id: string) => ["vehicle-entry-counts", id] as const;

export function useSettingsQuery() {
  const db = useDatabase();
  return useQuery({ queryKey: settingsKey, queryFn: () => loadSettings(db) });
}

export function useVehiclesQuery() {
  const db = useDatabase();
  return useQuery({ queryKey: vehiclesKey, queryFn: () => listVehicles(db) });
}

export function useVehicleLastDrivesQuery(enabled: boolean) {
  const db = useDatabase();
  return useQuery({
    queryKey: [...vehiclesKey, "last-drives"],
    queryFn: () => listVehicleLastDrives(db),
    enabled,
  });
}

export function useVehicleEntryCountsQuery(id: string) {
  const db = useDatabase();
  return useQuery({
    queryKey: vehicleEntryCountsKey(id),
    queryFn: () => countVehicleEntries(db, id),
  });
}

function useSettingsMutation<T>(
  write: (db: Database, input: T) => Settings,
  invalidates?: (input: T) => readonly QueryKey[],
) {
  const db = useDatabase();
  const queryClient = useQueryClient();
  const applySettings = useAppStore((state) => state.applySettings);

  return useMutation({
    scope: { id: "settings" },
    mutationFn: async (input: T) => write(db, input),
    onSuccess: (settings, input) => {
      const keys = [settingsKey, ...(invalidates?.(input) ?? [])];
      const invalidations = keys.map((queryKey) => queryClient.invalidateQueries({ queryKey }));
      applySettings(settings);
      return Promise.all(invalidations);
    },
  });
}

export function useCompleteSetup() {
  return useSettingsMutation(completeSetup, () => [vehiclesKey]);
}

export function useSelectActiveVehicle() {
  return useSettingsMutation(selectActiveVehicle);
}

export function useUpdateSettingsPreferences() {
  return useSettingsMutation(updateSettingsPreferences);
}

export function useSaveVehicle() {
  return useSettingsMutation(saveVehicle, () => [vehiclesKey]);
}

export function useSetVehicleArchived() {
  return useSettingsMutation(setVehicleArchived, () => [vehiclesKey]);
}

export function useDeleteVehicle() {
  return useSettingsMutation(deleteVehicle, ({ id }) => [
    vehiclesKey,
    drivesKey(id),
    refuelsKey(id),
    vehicleEntryCountsKey(id),
  ]);
}

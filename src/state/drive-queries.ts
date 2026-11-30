import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { createDatabase } from "../db/database";
import { createDrive, listDrives, type NewDrive } from "../db/drive-repository";
import { vehiclesKey } from "./app-queries";

const drivesKey = (vehicleId: string | null) => ["drives", vehicleId] as const;

export function useDrivesQuery(vehicleId: string | null) {
  const db = createDatabase(useSQLiteContext());
  return useQuery({
    queryKey: drivesKey(vehicleId),
    queryFn: () => (vehicleId === null ? [] : listDrives(db, vehicleId)),
    enabled: vehicleId !== null,
  });
}

export function useCreateDrive() {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewDrive) => createDrive(db, input),
    onSuccess: (_, { vehicleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: drivesKey(vehicleId) }),
        queryClient.invalidateQueries({ queryKey: ["summary", vehicleId] }),
        queryClient.invalidateQueries({ queryKey: vehiclesKey }),
      ]),
  });
}

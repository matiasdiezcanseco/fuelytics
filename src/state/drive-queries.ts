import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDatabase, type Database } from "../db/database";
import { createDrive, deleteDrive, listDrives, updateDrive, type NewDrive } from "../db/drive-repository";
import type { Drive } from "../domain";
import { drivesKey, vehiclesKey } from "./query-keys";

export function useDrivesQuery(vehicleId: string | null) {
  const db = useDatabase();
  return useQuery({
    queryKey: drivesKey(vehicleId),
    queryFn: () => (vehicleId === null ? [] : listDrives(db, vehicleId)),
    enabled: vehicleId !== null,
  });
}

function useDriveMutation<Input extends { vehicleId: string }>(
  write: (db: Database, input: Input) => void,
) {
  const db = useDatabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Input) => write(db, input),
    onSuccess: (_, { vehicleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: drivesKey(vehicleId) }),
        queryClient.invalidateQueries({ queryKey: vehiclesKey }),
      ]),
  });
}

export function useSaveDrive() {
  return useDriveMutation((db, { id, ...input }: NewDrive & { id?: string }) => {
    if (id === undefined) createDrive(db, input);
    else updateDrive(db, id, input);
  });
}

export function useDeleteDrive() {
  return useDriveMutation((db, entry: Pick<Drive, "id" | "vehicleId">) => deleteDrive(db, entry));
}

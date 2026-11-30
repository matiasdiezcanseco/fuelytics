import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDatabase, type Database } from "../db/database";
import { createRefuel, deleteRefuel, listRefuels, updateRefuel, type NewRefuel } from "../db/refuel-repository";
import type { Refuel } from "../domain";
import { refuelsKey, vehiclesKey } from "./query-keys";

export function useRefuelsQuery(vehicleId: string | null) {
  const db = useDatabase();
  return useQuery({
    queryKey: refuelsKey(vehicleId),
    queryFn: () => (vehicleId === null ? [] : listRefuels(db, vehicleId)),
    enabled: vehicleId !== null,
  });
}

function useRefuelMutation<Input extends { vehicleId: string }>(
  write: (db: Database, input: Input) => void,
) {
  const db = useDatabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Input) => write(db, input),
    onSuccess: (_, { vehicleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: refuelsKey(vehicleId) }),
        queryClient.invalidateQueries({ queryKey: vehiclesKey }),
      ]),
  });
}

export function useSaveRefuel() {
  return useRefuelMutation((db, { id, ...input }: NewRefuel & { id?: string }) => {
    if (id === undefined) createRefuel(db, input);
    else updateRefuel(db, id, input);
  });
}

export function useDeleteRefuel() {
  return useRefuelMutation((db, entry: Pick<Refuel, "id" | "vehicleId">) => deleteRefuel(db, entry));
}

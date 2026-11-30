import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { createDatabase, type Database } from "../db/database";
import { createRefuel, deleteRefuel, listRefuels, updateRefuel, type Refuel, type NewRefuel } from "../db/refuel-repository";
import { vehiclesKey } from "./app-queries";

const refuelsKey = (vehicleId: string | null) => ["refuels", vehicleId] as const;

export function useRefuelsQuery(vehicleId: string | null) {
  const db = createDatabase(useSQLiteContext());
  return useQuery({
    queryKey: refuelsKey(vehicleId),
    queryFn: () => (vehicleId === null ? [] : listRefuels(db, vehicleId)),
    enabled: vehicleId !== null,
  });
}

function useRefuelMutation<Input extends { vehicleId: string }>(
  write: (db: Database, input: Input) => void,
) {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Input) => write(db, input),
    onSuccess: (_, { vehicleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: refuelsKey(vehicleId) }),
        queryClient.invalidateQueries({ queryKey: ["summary", vehicleId] }),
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

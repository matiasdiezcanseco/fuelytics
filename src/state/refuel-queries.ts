import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { createDatabase } from "../db/database";
import { createRefuel, listRefuels, type NewRefuel } from "../db/refuel-repository";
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

export function useCreateRefuel() {
  const db = createDatabase(useSQLiteContext());
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewRefuel) => createRefuel(db, input),
    onSuccess: (_, { vehicleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: refuelsKey(vehicleId) }),
        queryClient.invalidateQueries({ queryKey: ["summary", vehicleId] }),
        queryClient.invalidateQueries({ queryKey: vehiclesKey }),
      ]),
  });
}

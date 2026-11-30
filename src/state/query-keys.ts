export const vehiclesKey = ["vehicles"] as const;
export const drivesKey = (vehicleId: string | null) => ["drives", vehicleId] as const;
export const refuelsKey = (vehicleId: string | null) => ["refuels", vehicleId] as const;

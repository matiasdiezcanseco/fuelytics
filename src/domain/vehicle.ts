type VehicleAvailability = { id: string; archived: boolean };

export type VehicleDetails = {
  name: string;
  make: string | null;
  model: string | null;
  year: number | null;
  plate: string | null;
};

export type Vehicle = VehicleDetails & VehicleAvailability & { createdAt: Date };

export type VehicleEntryCounts = { drives: number; refuels: number };

export class VehicleEntryCountsChangedError extends Error {}

export type VehicleDraft = Record<keyof VehicleDetails, string>;

export function completeVehicleDetails(draft: VehicleDraft): {
  details: VehicleDetails | null;
  errors: Partial<Record<"name" | "year", string>>;
} {
  const name = draft.name.trim();
  if (!name) return { details: null, errors: { name: "Enter a Vehicle name." } };

  const year = draft.year.trim();
  if (year && !/^[1-9]\d{3}$/.test(year)) {
    return { details: null, errors: { year: "Enter a four-digit year." } };
  }

  return {
    details: {
      name,
      make: draft.make.trim() || null,
      model: draft.model.trim() || null,
      year: year ? Number(year) : null,
      plate: draft.plate.trim() || null,
    },
    errors: {},
  };
}

export function resolveActiveVehicleId(
  vehiclesByCreation: readonly VehicleAvailability[],
  activeVehicleId: string | null,
): string | null {
  const available = vehiclesByCreation.filter((vehicle) => !vehicle.archived);
  return available.find((vehicle) => vehicle.id === activeVehicleId)?.id ?? available[0]?.id ?? null;
}

import type { FuelSystem, PlannedVehicle, PowertrainType, Vehicle } from "@motor-aberto/schema";

export const VEHICLE_QUERY_PARAM = "veiculo";

export function resolveVehicleId(
  search: string,
  availableIds: readonly string[],
  defaultId: string,
): string {
  const requested = new URLSearchParams(search).get(VEHICLE_QUERY_PARAM);
  return requested && availableIds.includes(requested) ? requested : defaultId;
}

export function buildVehicleSearch(search: string, vehicleId: string, defaultId: string): string {
  const params = new URLSearchParams(search);
  if (vehicleId === defaultId) {
    params.delete(VEHICLE_QUERY_PARAM);
  } else {
    params.set(VEHICLE_QUERY_PARAM, vehicleId);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function vehiclePowertrainLabel(vehicle: Vehicle): string {
  if (vehicle.powertrain === "electric") {
    return "Elétrico";
  }
  if (vehicle.powertrain === "hybrid") {
    return vehicle.engine ? `Híbrido · ${vehicle.engine.family}` : "Híbrido";
  }
  return vehicle.engine?.family ?? "Combustão";
}

export function vehicleSubtitle(vehicle: Vehicle): string {
  return `${vehicle.make} ${vehicle.model} ${vehicle.trim} ${vehicle.year} · ${vehiclePowertrainLabel(vehicle)}`;
}

export function vehicleTitle(vehicle: Vehicle): string {
  return `${vehicle.make} ${vehicle.model} ${vehicle.trim} ${vehicle.year}`;
}

export function vehicleModelTrim(vehicle: Vehicle): string {
  return `${vehicle.model} ${vehicle.trim}`;
}

export function vehicle3DTitle(vehicle: Vehicle): string {
  if (vehicle.powertrain === "electric") {
    return "Sistema elétrico em 3D";
  }
  if (vehicle.powertrain === "hybrid") {
    return vehicle.engine
      ? `Sistema híbrido ${vehicle.engine.family} em 3D`
      : "Sistema híbrido em 3D";
  }
  return `Motor ${vehicle.engine?.family ?? "a combustão"} em 3D`;
}

export function vehicleDetailedTitle(vehicle: Vehicle): string {
  if (vehicle.powertrain === "electric") {
    return "Sistema elétrico";
  }
  if (vehicle.powertrain === "hybrid") {
    return vehicle.engine ? `Sistema híbrido ${vehicle.engine.family}` : "Sistema híbrido";
  }
  return `Motor ${vehicle.engine?.family ?? "a combustão"}`;
}

export const POWERTRAIN_LABELS: Record<PowertrainType, string> = {
  combustion: "Combustão",
  hybrid: "Híbrido",
  electric: "Elétrico",
};

export const FUEL_SYSTEM_LABELS: Record<FuelSystem, string> = {
  carburetor: "Carburador",
  single_point_injection: "Injeção monoponto",
  multi_point_injection: "Injeção multiponto",
  direct_injection: "Injeção direta",
  other: "Outro sistema",
};

export function plannedVehicleMeta(planned: PlannedVehicle): string {
  const parts = [planned.era, POWERTRAIN_LABELS[planned.powertrain]];
  if (planned.fuelSystem) {
    parts.push(FUEL_SYSTEM_LABELS[planned.fuelSystem]);
  }
  return parts.join(" · ");
}

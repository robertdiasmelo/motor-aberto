import type { Vec3 } from "./explode.js";
import {
  GOL_DETAILS_MODEL_URL,
  GOL_ENGINE_MODEL_URL,
  GOL_UNDERBODY_MODEL_URL,
  GOL_VEHICLE_MODEL_URL,
  GOL_WHEELS_MODEL_URL,
} from "./modelAssets.js";
import { PART_MODEL_BY_ID, type PartModel } from "./partModels.js";
import { PART_VIEW_BY_ID, PART_VIEWS, type PartView } from "./partViews.js";
import {
  BODY_GROUND_OFFSET,
  VEHICLE_SYSTEM_BY_ID,
  VEHICLE_SYSTEMS,
  type VehicleSystem,
} from "./vehicleSystems.js";

export type VehicleMaterialState = {
  opacity: number;
  emissive?: string;
  emissiveIntensity?: number;
};

/**
 * Perfil de cena 3D de um veículo.
 *
 * O catálogo, procedimentos e quiz são data-driven; esta é a camada que liga
 * um id de veículo aos modelos GLB, peças mapeadas e sistemas do carro. Para
 * adicionar um novo veículo com 3D próprio, crie um perfil como o do Gol,
 * registre o adaptador de carroceria em `vehicleSceneAdapters.ts` e o perfil
 * em `VEHICLE_VIEWER_PROFILES`. Veículos sem perfil continuam funcionando em
 * catálogo/quiz/procedimentos, com um estado "3D em preparação".
 */
export type VehicleViewerProfile = {
  vehicleId: string;
  /** Rótulo da cena detalhada (ex.: "Motor detalhado"). */
  detailedSceneLabel: string;
  /** GLB do conjunto detalhado (motor/energia) e manifesto de peças. */
  engineModelUrl: string;
  partModelsById: ReadonlyMap<string, PartModel>;
  partViews: readonly PartView[];
  partViewsById: ReadonlyMap<string, PartView>;
  /** Peças sem malha própria do motor que abrem um sistema no carro completo. */
  partSystemFocusById: ReadonlyMap<string, string>;
  vehicleScene: {
    vehicleModelUrl: string;
    detailsModelUrl?: string;
    wheelsModelUrl?: string;
    underbodyModelUrl: string;
    groundOffset: number;
    /** Posição e escala do conjunto motor no referencial do carro. */
    enginePlacement: { position: Vec3; scale: number };
    systems: readonly VehicleSystem[];
    systemsById: ReadonlyMap<string, VehicleSystem>;
    /** Chave do adaptador pesado em `vehicleSceneAdapters.ts`. */
    adapterId: string;
  };
};

/** Peças do catálogo expandido que não têm malha no motor: abrem o sistema no carro. */
const GOL_PART_SYSTEM_FOCUS_BY_ID: ReadonlyMap<string, string> = new Map([
  ["part.cooling.coolant-reservoir", "cooling"],
  ["part.cooling.radiator", "cooling"],
  ["part.cooling.radiator-fan", "cooling"],
  ["part.cooling.radiator-hoses", "cooling"],
  ["part.cooling.thermostat", "cooling"],
  ["part.ignition.coil", "ignition"],
  ["part.ignition.control-unit", "ignition"],
  ["part.ignition.distributor", "ignition"],
  ["part.ignition.eec-relay", "ignition"],
  ["part.ignition.lambda-sensor", "exhaust"],
  ["part.ignition.map-sensor", "ignition"],
  ["part.ignition.spark-plug", "ignition"],
  ["part.ignition.spark-plug-wires", "ignition"],
  ["part.fuel-exhaust.canister", "fuel"],
  ["part.fuel-exhaust.catalyst", "exhaust"],
  ["part.fuel-exhaust.fuel-filter", "fuel"],
  ["part.fuel-exhaust.fuel-lines", "fuel"],
  ["part.fuel-exhaust.fuel-pump", "fuel"],
  ["part.fuel-exhaust.tank", "fuel"],
  ["part.transmission.clutch-disc", "transmission"],
  ["part.transmission.clutch-pressure-plate", "transmission"],
  ["part.transmission.differential", "transmission"],
  ["part.transmission.gearbox", "transmission"],
  ["part.transmission.half-shafts", "transmission"],
  ["part.transmission.shift-linkage", "transmission"],
  ["part.wheels.rim", "wheels"],
  ["part.wheels.tire", "wheels"],
  ["part.wheels.wheel-nut", "wheels"],
  ["part.suspension.front-control-arm", "suspension"],
  ["part.suspension.front-spring", "suspension"],
  ["part.suspension.front-strut", "suspension"],
  ["part.suspension.rear-beam", "suspension"],
  ["part.suspension.rear-shock", "suspension"],
  ["part.suspension.steering-column", "suspension"],
  ["part.suspension.steering-rack", "suspension"],
  ["part.suspension.tie-rod-ends", "suspension"],
  ["part.brakes.brake-booster", "brakes"],
  ["part.brakes.brake-lines", "brakes"],
  ["part.brakes.front-disc", "brakes"],
  ["part.brakes.front-pad", "brakes"],
  ["part.brakes.master-cylinder", "brakes"],
  ["part.brakes.rear-drum", "brakes"],
  ["part.brakes.rear-shoe", "brakes"],
  ["part.brakes.rear-wheel-cylinder", "brakes"],
  ["part.body.bumpers", "body"],
  ["part.body.doors-hatch", "body"],
  ["part.body.floor-pan", "body"],
  ["part.body.shell", "body"],
  ["part.lubrication.oil-pressure-switch", "lubrication"],
  ["part.electrical.battery", "ignition"],
  ["part.electrical.fuse-box", "ignition"],
  ["part.electrical.ground-cables", "ignition"],
  ["part.electrical.starter-motor", "ignition"],
  ["part.ignition.alternator", "ignition"],
  ["part.lighting.brake-light-switch", "body"],
  ["part.lighting.headlights", "body"],
  ["part.lighting.license-plate-light", "body"],
  ["part.lighting.taillights", "body"],
  ["part.instrumentation.cluster", "body"],
  ["part.instrumentation.ignition-switch", "body"],
  ["part.instrumentation.speedometer-cable", "body"],
  ["part.hvac.blower-motor", "cooling"],
  ["part.hvac.controls", "cooling"],
  ["part.hvac.heater-core", "cooling"],
  ["part.wipers.washer-pump", "body"],
  ["part.wipers.washer-reservoir", "body"],
  ["part.wipers.wiper-blades", "body"],
  ["part.wipers.wiper-motor", "body"],
  ["part.cabin.front-seats", "body"],
  ["part.cabin.interior-trim", "body"],
  ["part.cabin.rear-seat", "body"],
  ["part.cabin.seat-belts", "body"],
  ["part.cabin.steering-wheel", "body"],
  ["part.comfort.door-locks", "body"],
  ["part.comfort.exterior-mirrors", "body"],
  ["part.comfort.radio", "body"],
  ["part.comfort.speakers", "body"],
  ["part.comfort.window-regulators", "body"],
]);

export const GOL_VIEWER_PROFILE: VehicleViewerProfile = {
  vehicleId: "gol-1995-cli-16",
  detailedSceneLabel: "Motor detalhado",
  engineModelUrl: GOL_ENGINE_MODEL_URL,
  partModelsById: PART_MODEL_BY_ID,
  partViews: PART_VIEWS,
  partViewsById: PART_VIEW_BY_ID,
  partSystemFocusById: GOL_PART_SYSTEM_FOCUS_BY_ID,
  vehicleScene: {
    vehicleModelUrl: GOL_VEHICLE_MODEL_URL,
    detailsModelUrl: GOL_DETAILS_MODEL_URL,
    wheelsModelUrl: GOL_WHEELS_MODEL_URL,
    underbodyModelUrl: GOL_UNDERBODY_MODEL_URL,
    groundOffset: BODY_GROUND_OFFSET,
    enginePlacement: { position: [-0.98, 0.55, 0], scale: 0.46 },
    systems: VEHICLE_SYSTEMS,
    systemsById: VEHICLE_SYSTEM_BY_ID,
    adapterId: "gol-g2",
  },
};

const PROFILES = new Map<string, VehicleViewerProfile>([
  [GOL_VIEWER_PROFILE.vehicleId, GOL_VIEWER_PROFILE],
]);

export function getVehicleViewerProfile(vehicleId: string): VehicleViewerProfile | undefined {
  return PROFILES.get(vehicleId);
}

export function registerVehicleViewerProfile(profile: VehicleViewerProfile): void {
  PROFILES.set(profile.vehicleId, profile);
}

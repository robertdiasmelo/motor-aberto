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
  ["part.cooling.radiator-cap", "cooling"],
  ["part.cooling.radiator-fan", "cooling"],
  ["part.cooling.radiator-hoses", "cooling"],
  ["part.cooling.thermostat", "cooling"],
  ["part.cooling.regulating-valve", "cooling"],
  ["part.cooling.fan-switch", "cooling"],
  ["part.cooling.coolant-temp-sensor", "cooling"],
  ["part.engine.air-filter", "engine"],
  ["part.engine.bearings", "engine"],
  ["part.engine.crankshaft-seals", "engine"],
  ["part.engine.valve-stem-seals", "engine"],
  ["part.engine.piston-rings", "engine"],
  ["part.engine.crankshaft-pulley", "engine"],
  ["part.lubrication.dipstick-tube", "lubrication"],
  ["part.ignition.tfi-module", "ignition"],
  ["part.ignition.distributor-cap", "ignition"],
  ["part.ignition.distributor-rotor", "ignition"],
  ["part.ignition.distributor-pickup", "ignition"],
  ["part.ignition.cfi-injector", "ignition"],
  ["part.ignition.tps-sensor", "ignition"],
  ["part.ignition.iac-actuator", "ignition"],
  ["part.ignition.fuel-pump-relay", "ignition"],
  ["part.fuel-exhaust.rear-muffler", "exhaust"],
  ["part.fuel-exhaust.exhaust-pipes", "exhaust"],
  ["part.fuel-exhaust.purge-valve", "fuel"],
  ["part.fuel-exhaust.fuel-pressure-regulator", "fuel"],
  ["part.lubrication.oil-pressure-switch", "lubrication"],
  ["part.lubrication.oil-relief-valve", "lubrication"],
  ["part.fuel-exhaust.canister", "fuel"],
  ["part.fuel-exhaust.fuel-filter", "fuel"],
  ["part.fuel-exhaust.fuel-lines", "fuel"],
  ["part.fuel-exhaust.fuel-pump", "fuel"],
  ["part.fuel-exhaust.tank", "fuel"],
  ["part.ignition.coil", "ignition"],
  ["part.ignition.control-unit", "ignition"],
  ["part.ignition.distributor", "ignition"],
  ["part.ignition.eec-relay", "ignition"],
  ["part.ignition.map-sensor", "ignition"],
  ["part.ignition.spark-plug", "ignition"],
  ["part.ignition.spark-plug-wires", "ignition"],
  ["part.fuel-exhaust.catalyst", "exhaust"],
  ["part.ignition.lambda-sensor", "exhaust"],
  ["part.transmission.clutch-disc", "transmission"],
  ["part.transmission.clutch-pressure-plate", "transmission"],
  ["part.transmission.differential", "transmission"],
  ["part.transmission.gearbox", "transmission"],
  ["part.transmission.half-shafts", "transmission"],
  ["part.transmission.shift-linkage", "transmission"],
  ["part.transmission.clutch-release-bearing", "transmission"],
  ["part.transmission.clutch-cable", "transmission"],
  ["part.transmission.internal-gears", "transmission"],
  ["part.suspension.front-control-arm", "suspension"],
  ["part.suspension.front-spring", "suspension"],
  ["part.suspension.front-strut", "suspension"],
  ["part.suspension.rear-beam", "suspension"],
  ["part.suspension.rear-shock", "suspension"],
  ["part.suspension.steering-column", "suspension"],
  ["part.suspension.steering-rack", "suspension"],
  ["part.suspension.tie-rod-ends", "suspension"],
  ["part.suspension.ball-joints", "suspension"],
  ["part.suspension.rear-springs", "suspension"],
  ["part.suspension.stabilizer-bars", "suspension"],
  ["part.suspension.power-steering", "suspension"],
  ["part.suspension.shock-internals", "suspension"],
  ["part.suspension.geometry", "suspension"],
  ["part.brakes.brake-booster", "brakes"],
  ["part.brakes.brake-lines", "brakes"],
  ["part.brakes.front-disc", "brakes"],
  ["part.brakes.front-pad", "brakes"],
  ["part.brakes.master-cylinder", "brakes"],
  ["part.brakes.rear-drum", "brakes"],
  ["part.brakes.rear-shoe", "brakes"],
  ["part.brakes.rear-wheel-cylinder", "brakes"],
  ["part.brakes.front-caliper", "brakes"],
  ["part.brakes.flexible-hoses", "brakes"],
  ["part.brakes.parking-brake-cable", "brakes"],
  ["part.brakes.master-servo-internals", "brakes"],
  ["part.brakes.rear-shoe-adjust", "brakes"],
  ["part.wheels.rim", "wheels"],
  ["part.wheels.tire", "wheels"],
  ["part.wheels.wheel-nut", "wheels"],
  ["part.wheels.wheel-bearings", "wheels"],
  ["part.wheels.wheel-caps", "wheels"],
  ["part.wheels.balance-geometry", "wheels"],
  ["part.electrical.battery", "electrical"],
  ["part.electrical.fuse-box", "electrical"],
  ["part.electrical.ground-cables", "electrical"],
  ["part.electrical.starter-motor", "electrical"],
  ["part.electrical.poly-v-belt", "electrical"],
  ["part.electrical.starter-solenoid", "electrical"],
  ["part.electrical.horn", "electrical"],
  ["part.ignition.alternator", "electrical"],
  ["part.lighting.brake-light-switch", "lighting"],
  ["part.lighting.headlights", "lighting"],
  ["part.lighting.headlight-reflector", "lighting"],
  ["part.lighting.license-plate-light", "lighting"],
  ["part.lighting.taillights", "lighting"],
  ["part.lighting.side-markers", "lighting"],
  ["part.lighting.interior-light", "lighting"],
  ["part.lighting.combination-switch", "lighting"],
  ["part.lighting.fog-lights", "lighting"],
  ["part.lighting.third-brake-light", "lighting"],
  ["part.instrumentation.cluster", "instrumentation"],
  ["part.instrumentation.ignition-switch", "instrumentation"],
  ["part.instrumentation.speedometer-cable", "instrumentation"],
  ["part.instrumentation.odometer", "instrumentation"],
  ["part.instrumentation.fuel-sender", "instrumentation"],
  ["part.hvac.blower-motor", "hvac"],
  ["part.hvac.blower-resistor", "hvac"],
  ["part.hvac.controls", "hvac"],
  ["part.hvac.heater-core", "hvac"],
  ["part.hvac.heater-valve", "hvac"],
  ["part.wipers.washer-pump", "wipers"],
  ["part.wipers.washer-reservoir", "wipers"],
  ["part.wipers.wiper-arms", "wipers"],
  ["part.wipers.wiper-blades", "wipers"],
  ["part.wipers.wiper-motor", "wipers"],
  ["part.wipers.wiper-timer", "wipers"],
  ["part.wipers.rear-wiper", "wipers"],
  ["part.wipers.motor-internals", "wipers"],
  ["part.cabin.center-console", "cabin"],
  ["part.cabin.door-trims", "cabin"],
  ["part.cabin.front-seats", "cabin"],
  ["part.cabin.headliner", "cabin"],
  ["part.cabin.interior-trim", "cabin"],
  ["part.cabin.rear-seat", "cabin"],
  ["part.cabin.seat-belts", "cabin"],
  ["part.cabin.seat-internals", "cabin"],
  ["part.cabin.steering-wheel", "cabin"],
  ["part.cabin.sun-visors-mirror", "cabin"],
  ["part.comfort.antenna", "comfort"],
  ["part.comfort.door-locks", "comfort"],
  ["part.comfort.exterior-mirrors", "comfort"],
  ["part.comfort.radio", "comfort"],
  ["part.comfort.speakers", "comfort"],
  ["part.comfort.rear-speakers", "comfort"],
  ["part.comfort.trunk-lock", "comfort"],
  ["part.comfort.window-regulators", "comfort"],
  ["part.body.bumpers", "body"],
  ["part.body.doors-hatch", "body"],
  ["part.body.floor-pan", "body"],
  ["part.body.front-fenders", "body"],
  ["part.body.grille", "body"],
  ["part.body.hood", "body"],
  ["part.body.roof", "body"],
  ["part.body.shell", "body"],
  ["part.body.side-rear-panels", "body"],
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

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

export const GOL_VIEWER_PROFILE: VehicleViewerProfile = {
  vehicleId: "gol-1995-cli-16",
  detailedSceneLabel: "Motor detalhado",
  engineModelUrl: GOL_ENGINE_MODEL_URL,
  partModelsById: PART_MODEL_BY_ID,
  partViews: PART_VIEWS,
  partViewsById: PART_VIEW_BY_ID,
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

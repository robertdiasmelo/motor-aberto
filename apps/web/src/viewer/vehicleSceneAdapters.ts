import type { Object3D } from "three";
import { applyGolMaterialState, type GolModelParts, prepareGolModel } from "./golModel.js";
import type { VehicleMaterialState } from "./vehicleProfiles.js";

/**
 * Adaptadores pesados de carroceria (Three.js). Ficam fora do bundle inicial:
 * só são importados pelo `VehicleBlockout`, que já vive no chunk lazy do
 * viewer. Novos veículos registram seu adaptador aqui e referenciam pelo
 * `adapterId` no perfil.
 */
export type VehicleSceneAdapter = {
  prepareVehicleModel: (source: Object3D) => GolModelParts;
  applyMaterialState: (group: Object3D, state: VehicleMaterialState) => void;
};

const ADAPTERS: Record<string, VehicleSceneAdapter> = {
  "gol-g2": {
    prepareVehicleModel: prepareGolModel,
    applyMaterialState: applyGolMaterialState,
  },
};

export function getVehicleSceneAdapter(adapterId: string): VehicleSceneAdapter | undefined {
  return ADAPTERS[adapterId];
}

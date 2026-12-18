import type { Vec3 } from "./explode.js";
import { GOL_UNDERBODY_MODEL_URL } from "./modelAssets.js";
import type { UnderbodySystemId } from "./underbodyModel.js";

export type UnderbodyPartModel = {
  url: string;
  /** Nó `part.*` dentro do GLB do underbody, compartilhado com o carro completo. */
  nodeName: string;
  systemId: UnderbodySystemId;
  /** Giro de enquadramento na prévia (o carro usa as coordenadas originais). */
  rotation?: Vec3;
};

/** Os modelos do carro olham para −X; na prévia giramos a face para a câmera (+Z). */
const FACE_CAMERA: Vec3 = [0, Math.PI / 2, 0];

function underbodyPart(
  partId: string,
  systemId: UnderbodySystemId,
  rotation?: Vec3,
): readonly [string, UnderbodyPartModel] {
  return [
    partId,
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: partId,
      systemId,
      ...(rotation ? { rotation } : {}),
    },
  ];
}

/**
 * Peças do catálogo cuja malha detalhada é exportada em nós `part.*` dentro de
 * `underbody.glb`. A prévia da ficha isola o nó; o carro completo reutiliza a
 * mesma geometria dentro do sistema correspondente.
 *
 * Ondas migradas: Lubrificação + Arrefecimento (piloto) e Ignição +
 * Alimentação/Escape.
 */
export const UNDERBODY_PART_MODEL_BY_ID: ReadonlyMap<string, UnderbodyPartModel> = new Map([
  // Lubrificação + Arrefecimento
  underbodyPart("part.cooling.coolant-reservoir", "cooling", FACE_CAMERA),
  underbodyPart("part.cooling.radiator", "cooling", FACE_CAMERA),
  underbodyPart("part.cooling.radiator-fan", "cooling", FACE_CAMERA),
  underbodyPart("part.cooling.radiator-hoses", "cooling"),
  underbodyPart("part.cooling.thermostat", "cooling", FACE_CAMERA),
  underbodyPart("part.lubrication.oil-pressure-switch", "lubrication", [0, -0.28, 0]),

  // Ignição
  underbodyPart("part.ignition.coil", "ignition", [0, -0.3, 0]),
  underbodyPart("part.ignition.control-unit", "ignition", [0, -0.32, 0]),
  underbodyPart("part.ignition.distributor", "ignition"),
  underbodyPart("part.ignition.eec-relay", "ignition", [0, -0.32, 0]),
  underbodyPart("part.ignition.map-sensor", "ignition", [0, -0.36, 0]),
  underbodyPart("part.ignition.spark-plug", "ignition"),
  underbodyPart("part.ignition.spark-plug-wires", "ignition"),
  underbodyPart("part.ignition.lambda-sensor", "exhaust", [0, -0.12, 0]),

  // Alimentação + Escape
  underbodyPart("part.fuel-exhaust.canister", "fuel", [0, -0.32, 0]),
  underbodyPart("part.fuel-exhaust.catalyst", "exhaust"),
  underbodyPart("part.fuel-exhaust.fuel-filter", "fuel"),
  underbodyPart("part.fuel-exhaust.fuel-lines", "fuel"),
  underbodyPart("part.fuel-exhaust.fuel-pump", "fuel", [0, -0.25, 0]),
  underbodyPart("part.fuel-exhaust.tank", "fuel", FACE_CAMERA),
]);

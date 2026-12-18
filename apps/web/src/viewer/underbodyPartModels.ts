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

/**
 * Peças do catálogo cuja malha detalhada é exportada em nós `part.*` dentro de
 * `underbody.glb`. A prévia da ficha isola o nó; o carro completo reutiliza a
 * mesma geometria dentro do sistema correspondente.
 *
 * Piloto de padronização 3D: Lubrificação (interruptor de pressão) +
 * Arrefecimento (radiador, ventoinha, mangueiras, reservatório e termostato).
 */
export const UNDERBODY_PART_MODEL_BY_ID: ReadonlyMap<string, UnderbodyPartModel> = new Map([
  [
    "part.cooling.coolant-reservoir",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.cooling.coolant-reservoir",
      systemId: "cooling",
      rotation: FACE_CAMERA,
    },
  ],
  [
    "part.cooling.radiator",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.cooling.radiator",
      systemId: "cooling",
      rotation: FACE_CAMERA,
    },
  ],
  [
    "part.cooling.radiator-fan",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.cooling.radiator-fan",
      systemId: "cooling",
      rotation: FACE_CAMERA,
    },
  ],
  [
    "part.cooling.radiator-hoses",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.cooling.radiator-hoses",
      systemId: "cooling",
    },
  ],
  [
    "part.cooling.thermostat",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.cooling.thermostat",
      systemId: "cooling",
      rotation: FACE_CAMERA,
    },
  ],
  [
    "part.lubrication.oil-pressure-switch",
    {
      url: GOL_UNDERBODY_MODEL_URL,
      nodeName: "part.lubrication.oil-pressure-switch",
      systemId: "lubrication",
      rotation: [0, -0.28, 0],
    },
  ],
]);

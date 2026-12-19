import type { Vec3 } from "./explode.js";
import {
  GOL_CATALOG_PARTS_MODEL_URL,
  GOL_UNDERBODY_MODEL_URL,
  GOL_WHEEL_CATALOG_MODEL_URL,
} from "./modelAssets.js";
import type { UnderbodySystemId } from "./underbodyModel.js";

export type ScenePartSystemId =
  UnderbodySystemId | "wheels" | "electrical" | "lighting" | "instrumentation" | "hvac" | "wipers";

export type ScenePartModel = {
  url: string;
  /** Nó `part.*` dentro do GLB de cena, compartilhado com o carro quando aplicável. */
  nodeName: string;
  systemId: ScenePartSystemId;
  /** Giro de enquadramento na prévia (o carro usa as coordenadas originais). */
  rotation?: Vec3;
};

/** Os modelos do carro olham para −X; na prévia giramos a face para a câmera (+Z). */
const FACE_CAMERA: Vec3 = [0, Math.PI / 2, 0];

function scenePart(
  partId: string,
  systemId: ScenePartSystemId,
  rotation?: Vec3,
  url: string = GOL_UNDERBODY_MODEL_URL,
): readonly [string, ScenePartModel] {
  return [
    partId,
    {
      url,
      nodeName: partId,
      systemId,
      ...(rotation ? { rotation } : {}),
    },
  ];
}

/**
 * Peças do catálogo cuja malha detalhada é exportada em nós `part.*` de GLBs
 * de cena (`underbody.glb`, `wheel-catalog.glb` ou `catalog-parts.glb`). A
 * prévia da ficha isola o nó; no carro completo, as peças do underbody
 * reutilizam a mesma geometria.
 *
 * Ondas migradas: Lubrificação + Arrefecimento; Ignição + Alimentação/Escape;
 * Transmissão + Suspensão + Freios + Rodas; Elétrica + Iluminação + Painel +
 * HVAC + Limpadores.
 */
export const SCENE_PART_MODEL_BY_ID: ReadonlyMap<string, ScenePartModel> = new Map([
  // Lubrificação + Arrefecimento
  scenePart("part.cooling.coolant-reservoir", "cooling", FACE_CAMERA),
  scenePart("part.cooling.radiator", "cooling", FACE_CAMERA),
  scenePart("part.cooling.radiator-fan", "cooling", FACE_CAMERA),
  scenePart("part.cooling.radiator-hoses", "cooling"),
  scenePart("part.cooling.thermostat", "cooling", FACE_CAMERA),
  scenePart("part.lubrication.oil-pressure-switch", "lubrication", [0, -0.28, 0]),

  // Ignição
  scenePart("part.ignition.coil", "ignition", [0, -0.3, 0]),
  scenePart("part.ignition.control-unit", "ignition", [0, -0.32, 0]),
  scenePart("part.ignition.distributor", "ignition"),
  scenePart("part.ignition.eec-relay", "ignition", [0, -0.32, 0]),
  scenePart("part.ignition.map-sensor", "ignition", [0, -0.36, 0]),
  scenePart("part.ignition.spark-plug", "ignition"),
  scenePart("part.ignition.spark-plug-wires", "ignition"),
  scenePart("part.ignition.lambda-sensor", "exhaust", [0, -0.12, 0]),

  // Alimentação + Escape
  scenePart("part.fuel-exhaust.canister", "fuel", [0, -0.32, 0]),
  scenePart("part.fuel-exhaust.catalyst", "exhaust"),
  scenePart("part.fuel-exhaust.fuel-filter", "fuel"),
  scenePart("part.fuel-exhaust.fuel-lines", "fuel"),
  scenePart("part.fuel-exhaust.fuel-pump", "fuel", [0, -0.25, 0]),
  scenePart("part.fuel-exhaust.tank", "fuel", FACE_CAMERA),

  // Transmissão
  scenePart("part.transmission.clutch-disc", "transmission", FACE_CAMERA),
  scenePart("part.transmission.clutch-pressure-plate", "transmission", [0, -Math.PI / 2, 0]),
  scenePart("part.transmission.differential", "transmission", FACE_CAMERA),
  scenePart("part.transmission.gearbox", "transmission"),
  scenePart("part.transmission.half-shafts", "transmission", FACE_CAMERA),
  scenePart("part.transmission.shift-linkage", "transmission", [0, 0.35, 0]),

  // Suspensão e direção
  scenePart("part.suspension.front-control-arm", "suspension", FACE_CAMERA),
  scenePart("part.suspension.front-spring", "suspension", FACE_CAMERA),
  scenePart("part.suspension.front-strut", "suspension", FACE_CAMERA),
  scenePart("part.suspension.rear-beam", "suspension", FACE_CAMERA),
  scenePart("part.suspension.rear-shock", "suspension", FACE_CAMERA),
  scenePart("part.suspension.steering-column", "suspension", [0, 0.45, 0]),
  scenePart("part.suspension.steering-rack", "suspension", FACE_CAMERA),
  scenePart("part.suspension.tie-rod-ends", "suspension", FACE_CAMERA),

  // Freios
  scenePart("part.brakes.brake-booster", "brakes"),
  scenePart("part.brakes.brake-lines", "brakes"),
  scenePart("part.brakes.front-disc", "brakes", [0, Math.PI + 0.85, 0]),
  scenePart("part.brakes.front-pad", "brakes", [0, 0.85, 0]),
  scenePart("part.brakes.master-cylinder", "brakes"),
  scenePart("part.brakes.rear-drum", "brakes", [0, Math.PI + 0.85, 0]),
  scenePart("part.brakes.rear-shoe", "brakes", [0, 0.85, 0]),
  scenePart("part.brakes.rear-wheel-cylinder", "brakes", [0, 0.8, 0]),

  // Rodas
  scenePart("part.wheels.rim", "wheels", [0, -0.25, 0], GOL_WHEEL_CATALOG_MODEL_URL),
  scenePart("part.wheels.tire", "wheels", [0, -0.78, 0], GOL_WHEEL_CATALOG_MODEL_URL),
  scenePart("part.wheels.wheel-nut", "wheels", [0, -0.6, 0.2], GOL_WHEEL_CATALOG_MODEL_URL),

  // Elétrica (bateria, caixa de fusíveis e cabos no underbody; alternador e partida no catálogo)
  scenePart("part.electrical.battery", "ignition", [0, -0.35, 0]),
  scenePart("part.electrical.fuse-box", "ignition", [0, -0.4, 0]),
  scenePart("part.electrical.ground-cables", "ignition", [0, 0.25, 0]),
  scenePart("part.ignition.alternator", "electrical", [0, -0.4, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.electrical.starter-motor",
    "electrical",
    [0, -0.4, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),

  // Iluminação
  scenePart("part.lighting.headlights", "lighting", [0, -0.18, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.lighting.taillights", "lighting", [0, -0.15, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.lighting.license-plate-light",
    "lighting",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),
  scenePart(
    "part.lighting.brake-light-switch",
    "lighting",
    [0, 0.4, 0.15],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),

  // Painel e instrumentação
  scenePart(
    "part.instrumentation.cluster",
    "instrumentation",
    [0, -0.28, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),
  scenePart(
    "part.instrumentation.ignition-switch",
    "instrumentation",
    [0, -0.35, 0.1],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),
  scenePart(
    "part.instrumentation.speedometer-cable",
    "instrumentation",
    [0.35, -0.3, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),

  // Ventilação e aquecimento
  scenePart("part.hvac.heater-core", "hvac", [0, -0.32, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.hvac.blower-motor", "hvac", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.hvac.controls", "hvac", [0, -0.28, 0], GOL_CATALOG_PARTS_MODEL_URL),

  // Limpadores e lavador
  scenePart("part.wipers.washer-reservoir", "cooling", [0, -0.35, 0]),
  scenePart("part.wipers.wiper-blades", "wipers", [0.1, -0.2, 0.95], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.wipers.wiper-motor", "wipers", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.wipers.washer-pump", "wipers", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
]);

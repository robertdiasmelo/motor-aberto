import type { Vec3 } from "./explode.js";
import {
  GOL_CATALOG_PARTS_MODEL_URL,
  GOL_DETAILS_MODEL_URL,
  GOL_UNDERBODY_MODEL_URL,
  GOL_WHEEL_CATALOG_MODEL_URL,
} from "./modelAssets.js";
import type { UnderbodySystemId } from "./underbodyModel.js";

export type ScenePartSystemId =
  | UnderbodySystemId
  | "wheels"
  | "electrical"
  | "lighting"
  | "instrumentation"
  | "hvac"
  | "wipers"
  | "cabin"
  | "comfort";

export type ScenePartModel = {
  url: string;
  /** Nó `part.*` ou `system.*` dentro do GLB de cena. */
  nodeName?: string;
  /** Alternativa para peças distribuídas em vários nós (ex.: interior no gol-details). */
  nodePrefixes?: readonly string[];
  nodeExcludes?: readonly string[];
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
  nodeName: string = partId,
): readonly [string, ScenePartModel] {
  return [
    partId,
    {
      url,
      nodeName,
      systemId,
      ...(rotation ? { rotation } : {}),
    },
  ];
}

function scenePartGroup(
  partId: string,
  systemId: ScenePartSystemId,
  url: string,
  nodePrefixes: readonly string[],
  options?: { nodeExcludes?: readonly string[]; rotation?: Vec3 },
): readonly [string, ScenePartModel] {
  return [
    partId,
    {
      url,
      nodePrefixes,
      ...(options?.nodeExcludes ? { nodeExcludes: options.nodeExcludes } : {}),
      systemId,
      ...(options?.rotation ? { rotation: options.rotation } : {}),
    },
  ];
}

/**
 * Peças do catálogo cuja malha detalhada é exportada em nós `part.*` de GLBs
 * de cena (`underbody.glb`, `wheel-catalog.glb`, `catalog-parts.glb` ou `gol-details.glb`). A
 * prévia da ficha isola o nó; no carro completo, as peças do underbody
 * reutilizam a mesma geometria.
 *
 * Ondas migradas: Lubrificação + Arrefecimento; Ignição + Alimentação/Escape;
 * Transmissão + Suspensão + Freios + Rodas; Elétrica + Iluminação + Painel +
 * HVAC + Limpadores; Cabine + Conforto + Carroceria.
 */
export const SCENE_PART_MODEL_BY_ID: ReadonlyMap<string, ScenePartModel> = new Map([
  // Lubrificação + Arrefecimento
  scenePart("part.cooling.coolant-reservoir", "cooling", FACE_CAMERA),
  scenePart("part.cooling.radiator", "cooling", FACE_CAMERA),
  scenePart(
    "part.cooling.radiator-cap",
    "cooling",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.cooling.radiator",
  ),
  scenePart("part.cooling.radiator-fan", "cooling", FACE_CAMERA),
  scenePart("part.cooling.radiator-hoses", "cooling"),
  scenePart("part.cooling.thermostat", "cooling", FACE_CAMERA),
  scenePart(
    "part.cooling.fan-switch",
    "cooling",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.cooling.radiator",
  ),
  scenePart(
    "part.cooling.coolant-temp-sensor",
    "cooling",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.cooling.thermostat",
  ),
  scenePart("part.lubrication.oil-pressure-switch", "lubrication", [0, -0.28, 0]),

  // Ignição
  scenePart("part.ignition.coil", "ignition", [0, -0.3, 0]),
  scenePart("part.ignition.control-unit", "ignition", [0, -0.32, 0]),
  scenePart("part.ignition.distributor", "ignition"),
  scenePart("part.ignition.eec-relay", "ignition", [0, -0.32, 0]),
  scenePart("part.ignition.map-sensor", "ignition", [0, -0.36, 0]),
  scenePart("part.ignition.spark-plug", "ignition"),
  scenePart("part.ignition.spark-plug-wires", "ignition"),
  scenePart(
    "part.ignition.tfi-module",
    "ignition",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.ignition.distributor",
  ),
  scenePart(
    "part.ignition.distributor-cap",
    "ignition",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.ignition.distributor",
  ),
  scenePart(
    "part.ignition.distributor-rotor",
    "ignition",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.ignition.distributor",
  ),
  scenePart(
    "part.ignition.fuel-pump-relay",
    "ignition",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.ignition.eec-relay",
  ),
  scenePart("part.ignition.lambda-sensor", "exhaust", [0, -0.12, 0]),

  // Alimentação + Escape
  scenePart("part.fuel-exhaust.canister", "fuel", [0, -0.32, 0]),
  scenePart("part.fuel-exhaust.catalyst", "exhaust"),
  scenePart("part.fuel-exhaust.fuel-filter", "fuel"),
  scenePart("part.fuel-exhaust.fuel-lines", "fuel"),
  scenePart("part.fuel-exhaust.fuel-pump", "fuel", [0, -0.25, 0]),
  scenePart("part.fuel-exhaust.tank", "fuel", FACE_CAMERA),
  scenePart(
    "part.fuel-exhaust.rear-muffler",
    "exhaust",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.fuel-exhaust.catalyst",
  ),
  scenePart(
    "part.fuel-exhaust.exhaust-pipes",
    "exhaust",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.fuel-exhaust.catalyst",
  ),
  scenePart(
    "part.fuel-exhaust.purge-valve",
    "fuel",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.fuel-exhaust.canister",
  ),

  // Transmissão
  scenePart("part.transmission.clutch-disc", "transmission", FACE_CAMERA),
  scenePart("part.transmission.clutch-pressure-plate", "transmission", [0, -Math.PI / 2, 0]),
  scenePart("part.transmission.differential", "transmission", FACE_CAMERA),
  scenePart("part.transmission.gearbox", "transmission"),
  scenePart("part.transmission.half-shafts", "transmission", FACE_CAMERA),
  scenePart("part.transmission.shift-linkage", "transmission", [0, 0.35, 0]),
  scenePart(
    "part.transmission.clutch-release-bearing",
    "transmission",
    [0, -Math.PI / 2, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.transmission.clutch-pressure-plate",
  ),
  scenePart(
    "part.transmission.clutch-cable",
    "transmission",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.transmission.gearbox",
  ),

  // Suspensão e direção
  scenePart("part.suspension.front-control-arm", "suspension", FACE_CAMERA),
  scenePart("part.suspension.front-spring", "suspension", FACE_CAMERA),
  scenePart("part.suspension.front-strut", "suspension", FACE_CAMERA),
  scenePart("part.suspension.rear-beam", "suspension", FACE_CAMERA),
  scenePart("part.suspension.rear-shock", "suspension", FACE_CAMERA),
  scenePart("part.suspension.steering-column", "suspension", [0, 0.45, 0]),
  scenePart("part.suspension.steering-rack", "suspension", FACE_CAMERA),
  scenePart("part.suspension.tie-rod-ends", "suspension", FACE_CAMERA),
  scenePart(
    "part.suspension.ball-joints",
    "suspension",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.suspension.front-control-arm",
  ),
  scenePart(
    "part.suspension.rear-springs",
    "suspension",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.suspension.front-spring",
  ),
  scenePart(
    "part.suspension.stabilizer-bars",
    "suspension",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "suspension.antiroll",
  ),
  scenePart(
    "part.suspension.power-steering",
    "suspension",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.suspension.steering-rack",
  ),

  // Freios
  scenePart("part.brakes.brake-booster", "brakes"),
  scenePart("part.brakes.brake-lines", "brakes"),
  scenePart("part.brakes.front-disc", "brakes", [0, Math.PI + 0.85, 0]),
  scenePart("part.brakes.front-pad", "brakes", [0, 0.85, 0]),
  scenePart("part.brakes.master-cylinder", "brakes"),
  scenePart("part.brakes.rear-drum", "brakes", [0, Math.PI + 0.85, 0]),
  scenePart("part.brakes.rear-shoe", "brakes", [0, 0.85, 0]),
  scenePart("part.brakes.rear-wheel-cylinder", "brakes", [0, 0.8, 0]),
  scenePart(
    "part.brakes.front-caliper",
    "brakes",
    [0, 0.85, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.brakes.front-pad",
  ),
  scenePart(
    "part.brakes.flexible-hoses",
    "brakes",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.brakes.brake-lines",
  ),
  scenePart(
    "part.brakes.parking-brake-cable",
    "brakes",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.brakes.rear-shoe",
  ),

  // Rodas
  scenePart("part.wheels.rim", "wheels", [0, -0.25, 0], GOL_WHEEL_CATALOG_MODEL_URL),
  scenePart("part.wheels.tire", "wheels", [0, -0.78, 0], GOL_WHEEL_CATALOG_MODEL_URL),
  scenePart("part.wheels.wheel-nut", "wheels", [0, -0.6, 0.2], GOL_WHEEL_CATALOG_MODEL_URL),
  scenePart(
    "part.wheels.wheel-bearings",
    "wheels",
    [0, -0.25, 0],
    GOL_WHEEL_CATALOG_MODEL_URL,
    "part.wheels.rim",
  ),
  scenePart(
    "part.wheels.wheel-caps",
    "wheels",
    [0, -0.4, 0],
    GOL_WHEEL_CATALOG_MODEL_URL,
    "part.wheels.rim",
  ),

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
  scenePart(
    "part.electrical.poly-v-belt",
    "electrical",
    [0, -0.4, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.ignition.alternator",
  ),
  scenePart(
    "part.electrical.starter-solenoid",
    "electrical",
    [0, -0.4, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.electrical.starter-motor",
  ),
  scenePart(
    "part.electrical.horn",
    "ignition",
    [0, 0.25, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.electrical.ground-cables",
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
  scenePart(
    "part.lighting.side-markers",
    "lighting",
    [0, -0.18, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.lighting.headlights",
  ),
  scenePart(
    "part.lighting.interior-light",
    "lighting",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.lighting.license-plate-light",
  ),
  scenePart(
    "part.lighting.combination-switch",
    "lighting",
    [0, -0.35, 0.1],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.instrumentation.ignition-switch",
  ),
  scenePart(
    "part.lighting.fog-lights",
    "lighting",
    [0, -0.18, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.lighting.headlights",
  ),
  scenePart(
    "part.lighting.third-brake-light",
    "lighting",
    [0, -0.15, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.lighting.taillights",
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
  scenePart(
    "part.instrumentation.fuel-sender",
    "fuel",
    [0, -0.25, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.fuel-exhaust.fuel-pump",
  ),

  // Ventilação e aquecimento
  scenePart("part.hvac.heater-core", "hvac", [0, -0.32, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.hvac.blower-motor", "hvac", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.hvac.controls", "hvac", [0, -0.28, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.hvac.blower-resistor",
    "hvac",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.hvac.blower-motor",
  ),
  scenePart(
    "part.hvac.heater-valve",
    "hvac",
    [0, -0.32, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.hvac.heater-core",
  ),

  // Limpadores e lavador
  scenePart("part.wipers.washer-reservoir", "cooling", [0, -0.35, 0]),
  scenePart("part.wipers.wiper-blades", "wipers", [0.1, -0.2, 0.95], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.wipers.wiper-motor", "wipers", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.wipers.washer-pump", "wipers", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.wipers.wiper-arms",
    "wipers",
    [0.1, -0.2, 0.95],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.wipers.wiper-blades",
  ),
  scenePart(
    "part.wipers.wiper-timer",
    "wipers",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.wipers.wiper-motor",
  ),
  scenePart(
    "part.wipers.rear-wiper",
    "wipers",
    [0.1, -0.2, 0.95],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.wipers.wiper-blades",
  ),

  // Cabine (geometria detalhada já existente no gol-details.glb)
  scenePartGroup(
    "part.cabin.front-seats",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-banco-dianteiro-"],
    { rotation: [0, Math.PI - 0.45, 0] },
  ),
  scenePartGroup(
    "part.cabin.rear-seat",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-banco-traseiro-"],
    { rotation: [0, Math.PI - 0.45, 0] },
  ),
  scenePartGroup(
    "part.cabin.steering-wheel",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-volante-"],
    { rotation: [0, -0.8, 0.1] },
  ),
  scenePartGroup(
    "part.cabin.door-trims",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-forracao-porta"],
    { rotation: [0, -0.4, 0] },
  ),
  scenePartGroup(
    "part.cabin.center-console",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-console-"],
    { rotation: [0.1, -0.5, 0] },
  ),
  scenePartGroup(
    "part.cabin.sun-visors-mirror",
    "cabin",
    GOL_DETAILS_MODEL_URL,
    ["interior-retrovisor"],
    { rotation: [0, -0.6, 0] },
  ),
  scenePart(
    "part.cabin.headliner",
    "cabin",
    [0, 2.3, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.body.shell",
  ),
  scenePartGroup("part.cabin.interior-trim", "cabin", GOL_DETAILS_MODEL_URL, ["interior-"], {
    nodeExcludes: [
      "interior-banco-",
      "interior-cinto-",
      "interior-volante-",
      "interior-radio-",
      "interior-alto-falante-",
      "interior-forracao-porta",
      "interior-console-",
      "interior-retrovisor",
    ],
    rotation: [0.35, -0.35, 0.15],
  }),

  // Cinto de segurança próprio (webbing, retrator, fecho e pretensionador)
  scenePart("part.cabin.seat-belts", "cabin", [0, -0.3, 0.05], GOL_CATALOG_PARTS_MODEL_URL),

  // Conforto (modelos próprios no catalog-parts.glb)
  scenePart("part.comfort.door-locks", "comfort", [0, -0.3, 0.1], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.comfort.window-regulators",
    "comfort",
    [0, -0.3, 0.05],
    GOL_CATALOG_PARTS_MODEL_URL,
  ),
  scenePart("part.comfort.exterior-mirrors", "comfort", [0, -0.32, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.comfort.radio", "comfort", [0, -0.35, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.comfort.speakers", "comfort", [0, -0.3, 0.05], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart(
    "part.comfort.trunk-lock",
    "comfort",
    [0, -0.3, 0.1],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.comfort.door-locks",
  ),
  scenePart(
    "part.comfort.antenna",
    "comfort",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.comfort.radio",
  ),

  // Carroceria (modelos próprios + assoalho do underbody)
  scenePart("part.body.shell", "body", [0, 2.3, 0], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.body.bumpers", "body", [0, -0.55, 0.08], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.body.floor-pan", "body", [1.15, 0.4, 0], GOL_UNDERBODY_MODEL_URL, "system.body"),
  scenePart("part.body.doors-hatch", "body", [0, -0.28, 0.08], GOL_CATALOG_PARTS_MODEL_URL),
  scenePart("part.body.hood", "body", [0, 2.3, 0], GOL_CATALOG_PARTS_MODEL_URL, "part.body.shell"),
  scenePart(
    "part.body.grille",
    "body",
    [0, 2.3, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.body.shell",
  ),
  scenePart(
    "part.body.front-fenders",
    "body",
    [0, 2.3, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.body.shell",
  ),

  // Nível 2 (oficina) — reaproveitamento de nós existentes, sem novos GLBs
  scenePart(
    "part.lubrication.oil-relief-valve",
    "lubrication",
    [0, -0.28, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.lubrication.oil-pressure-switch",
  ),
  scenePart(
    "part.transmission.internal-gears",
    "transmission",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.transmission.gearbox",
  ),
  scenePart(
    "part.wheels.balance-geometry",
    "wheels",
    [0, -0.25, 0],
    GOL_WHEEL_CATALOG_MODEL_URL,
    "part.wheels.rim",
  ),
  scenePart(
    "part.suspension.shock-internals",
    "suspension",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.suspension.rear-shock",
  ),
  scenePart(
    "part.suspension.geometry",
    "suspension",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.suspension.steering-rack",
  ),
  scenePart(
    "part.brakes.master-servo-internals",
    "brakes",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.brakes.master-cylinder",
  ),
  scenePart(
    "part.brakes.rear-shoe-adjust",
    "brakes",
    [0, 0.85, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.brakes.rear-shoe",
  ),
  scenePart(
    "part.lighting.headlight-reflector",
    "lighting",
    [0, -0.18, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.lighting.headlights",
  ),
  scenePart(
    "part.instrumentation.odometer",
    "instrumentation",
    [0, -0.28, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.instrumentation.cluster",
  ),
  scenePart(
    "part.wipers.motor-internals",
    "wipers",
    [0, -0.35, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.wipers.wiper-motor",
  ),
  scenePart(
    "part.body.side-rear-panels",
    "body",
    [0, 2.3, 0],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.body.shell",
  ),
  scenePart("part.body.roof", "body", [0, 2.3, 0], GOL_CATALOG_PARTS_MODEL_URL, "part.body.shell"),
  scenePartGroup("part.cabin.seat-internals", "cabin", GOL_DETAILS_MODEL_URL, ["interior-banco-"], {
    rotation: [0, Math.PI - 0.45, 0],
  }),
  // Nível 2 condicional/confirmar na unidade
  scenePart(
    "part.cooling.regulating-valve",
    "cooling",
    FACE_CAMERA,
    GOL_UNDERBODY_MODEL_URL,
    "part.cooling.thermostat",
  ),
  scenePart(
    "part.ignition.distributor-pickup",
    "ignition",
    undefined,
    GOL_UNDERBODY_MODEL_URL,
    "part.ignition.distributor",
  ),
  scenePart(
    "part.fuel-exhaust.fuel-pressure-regulator",
    "fuel",
    [0, -0.25, 0],
    GOL_UNDERBODY_MODEL_URL,
    "part.fuel-exhaust.fuel-pump",
  ),
  scenePart(
    "part.comfort.rear-speakers",
    "comfort",
    [0, -0.3, 0.05],
    GOL_CATALOG_PARTS_MODEL_URL,
    "part.comfort.speakers",
  ),
]);

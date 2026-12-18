import golVehicle from "../../../../content/vehicles/gol-1995-cli-16/vehicle.json";
import type { Vec3 } from "./explode.js";
import type { MeshSpec, Vec2 } from "./partViews.js";

const HALF_PI = Math.PI / 2;
const vehicleDimensions = golVehicle.dimensions;
const vehicleWheels = golVehicle.wheels;

/** Medidas públicas do Gol CLi 1.6 1995 (vehicle.json + fichas técnicas). */
export const VEHICLE_DIMENSIONS = {
  length: (vehicleDimensions?.lengthMm ?? 3807) / 1000,
  width: (vehicleDimensions?.widthMm ?? 1647) / 1000,
  height: (vehicleDimensions?.heightMm ?? 1411) / 1000,
  wheelbase: (vehicleDimensions?.wheelbaseMm ?? 2468) / 1000,
  frontTrack: (vehicleDimensions?.frontTrackMm ?? 1388) / 1000,
  rearTrack: (vehicleDimensions?.rearTrackMm ?? 1384) / 1000,
  frontOverhang: 0.76,
  rearOverhang:
    ((vehicleDimensions?.lengthMm ?? 3807) - (vehicleDimensions?.wheelbaseMm ?? 2468)) / 1000 -
    0.76,
  tireWidth: (vehicleWheels?.tireWidthMm ?? 175) / 1000,
  tireDiameter: (vehicleWheels?.tireDiameterMm ?? 575.2) / 1000,
  rimDiameter: (vehicleWheels?.rimDiameterMm ?? 330.2) / 1000,
  groundClearance: (vehicleDimensions?.groundClearanceMm ?? 120) / 1000,
} as const;

export const FRONT_AXLE_X = -VEHICLE_DIMENSIONS.length / 2 + VEHICLE_DIMENSIONS.frontOverhang;
export const REAR_AXLE_X = FRONT_AXLE_X + VEHICLE_DIMENSIONS.wheelbase;
export const WHEEL_RADIUS = VEHICLE_DIMENSIONS.tireDiameter / 2;
export const WHEEL_Y = WHEEL_RADIUS;
export const BODY_HALF_WIDTH = 0.79;
export const CABIN_HALF_WIDTH = 0.68;
export const BODY_GROUND_OFFSET = -0.95;

export type VehicleSystemStatus = "detailed" | "blockout";

export type VehicleSystem = {
  id: string;
  name: string;
  description: string;
  color: string;
  status: VehicleSystemStatus;
  labelPosition: Vec3;
  /** Ajuste opcional do rótulo apenas na vista explodida, em coordenadas locais. */
  labelExplodeOffset?: Vec3;
  meshes: MeshSpec[];
};

type Finish = {
  color?: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  envMapIntensity?: number;
};

type ExtrudeFinish = Finish & {
  bevel?: number;
  bevelSegments?: number;
};

function box(size: Vec3, position: Vec3, rotation?: Vec3, finish?: Finish): MeshSpec {
  return { type: "box", size, position, rotation, ...finish };
}

function roundedBox(
  size: Vec3,
  position: Vec3,
  radius = 0.03,
  rotation?: Vec3,
  finish?: Finish,
): MeshSpec {
  return { type: "roundedBox", size, position, rotation, radius, ...finish };
}

function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: Vec3,
  rotation?: Vec3,
  finish?: Finish,
): MeshSpec {
  return { type: "cylinder", radiusTop, radiusBottom, height, position, rotation, ...finish };
}

function torus(radius: number, tubeRadius: number, position: Vec3, finish?: Finish): MeshSpec {
  return { type: "torus", radius, tube: tubeRadius, position, ...finish };
}

function tube(points: Vec3[], radius: number, finish?: Finish): MeshSpec {
  return { type: "tube", points, radius, closed: false, ...finish };
}

function extrude(
  shape: Vec2[],
  depth: number,
  position: Vec3,
  rotation?: Vec3,
  finish?: ExtrudeFinish,
): MeshSpec {
  return { type: "extrude", shape, depth, position, rotation, ...finish };
}

function archTrimShape(outerRadius: number, innerRadius: number, segments = 18): Vec2[] {
  const points: Vec2[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * Math.PI;
    points.push([Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius]);
  }

  for (let index = segments; index >= 0; index -= 1) {
    const angle = (index / segments) * Math.PI;
    points.push([Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius]);
  }

  return points;
}

const lowerBodyProfile: Vec2[] = [
  [-1.9035, 0.76],
  [-1.84, 0.82],
  [-1.62, 0.87],
  [-1.25, 0.91],
  [-0.95, 0.95],
  [-0.3, 0.94],
  [0.7, 0.94],
  [1.15, 0.95],
  [1.72, 0.975],
  [1.84, 0.93],
  [1.895, 0.87],
  [1.9035, 0.78],
  [1.9, 0.56],
  [1.88, 0.3],
  [1.8, 0.2],
];

for (let index = 0; index <= 16; index += 1) {
  const angle = (index / 16) * Math.PI;
  lowerBodyProfile.push([REAR_AXLE_X + Math.cos(angle) * 0.36, WHEEL_Y + Math.sin(angle) * 0.36]);
}
lowerBodyProfile.push([REAR_AXLE_X - 0.36, 0.2], [FRONT_AXLE_X + 0.36, 0.2]);

for (let index = 0; index <= 16; index += 1) {
  const angle = (index / 16) * Math.PI;
  lowerBodyProfile.push([FRONT_AXLE_X + Math.cos(angle) * 0.36, WHEEL_Y + Math.sin(angle) * 0.36]);
}
lowerBodyProfile.push([FRONT_AXLE_X - 0.36, 0.2], [-1.8, 0.2], [-1.88, 0.3], [-1.9035, 0.5]);

const cabinProfile: Vec2[] = [
  [-0.95, 0.95],
  [-0.32, 1.38],
  [-0.16, 1.411],
  [1.2, 1.411],
  [1.32, 1.39],
  [1.85, 0.93],
  [1.15, 0.93],
];

const frontSideWindow: Vec2[] = [
  [-0.83, 0.96],
  [-0.43, 1.3],
  [0.12, 1.31],
  [0.55, 1.31],
  [0.57, 0.96],
];

const rearSideWindow: Vec2[] = [
  [0.67, 0.96],
  [0.69, 1.3],
  [1.1, 1.3],
  [1.38, 1.02],
  [1.34, 0.96],
];

const glassFinish: Finish = {
  color: "#09131c",
  metalness: 0.3,
  roughness: 0.08,
  clearcoat: 0.35,
  envMapIntensity: 0.25,
};
const bodyPaint: Finish = {
  color: "#a52620",
  metalness: 0.34,
  roughness: 0.3,
  clearcoat: 1,
};
const bodyHighlight: Finish = {
  color: "#b22d26",
  metalness: 0.34,
  roughness: 0.28,
  clearcoat: 1,
};
const bodyDark: Finish = { color: "#1c1e22", metalness: 0.25, roughness: 0.66 };
const bodyTrim: Finish = { color: "#15171a", metalness: 0.18, roughness: 0.76 };
const bodySeam: Finish = { color: "#56130f", metalness: 0.3, roughness: 0.5 };
const lightLens: Finish = {
  color: "#dfe4df",
  metalness: 0.28,
  roughness: 0.08,
  clearcoat: 1,
};
const tailRed: Finish = {
  color: "#9a1f19",
  metalness: 0.3,
  roughness: 0.12,
  clearcoat: 1,
};
const badgeSilver: Finish = { color: "#c8cdd1", metalness: 0.82, roughness: 0.28 };

/**
 * Metadados leves dos sistemas auxiliares; as malhas procedurais ficam em
 * `golAuxiliarySystems.ts`, carregado sob demanda com o chunk do viewer 3D.
 */
function auxiliarySystem(system: Omit<VehicleSystem, "status" | "meshes">): VehicleSystem {
  return { ...system, status: "detailed", meshes: [] };
}

/**
 * Blockout calibrado do Gol G2/AB9 1995, em metros e com o solo em Y=0.
 *
 * A silhueta segue a referência lateral do Gol G2 (getoutlines, CC BY 4.0),
 * mas as medidas usadas são as públicas do veículo: 3.807 × 1.647 × 1.411 m,
 * entre-eixos 2.468 m, bitolas 1.388/1.384 m e pneus 175/70 R13.
 */
export const VEHICLE_SYSTEMS: VehicleSystem[] = [
  {
    id: "engine",
    name: "Motor AP-1600",
    description:
      "Bloco, cabeçote, cárter e internos. Já disponível com peças detalhadas e procedimentos.",
    color: "#d93a2f",
    status: "detailed",
    labelPosition: [-1.0, 1.02, 0],
    meshes: [
      roundedBox([0.78, 0.42, 0.48], [-1.0, 0.51, 0], 0.045),
      roundedBox([0.72, 0.16, 0.44], [-1.0, 0.78, 0], 0.025),
      roundedBox([0.66, 0.08, 0.38], [-1.0, 0.9, 0], 0.02),
      tube(
        [
          [-1.08, 0.76, 0.27],
          [-0.88, 0.84, 0.28],
          [-0.7, 0.76, 0.2],
        ],
        0.035,
      ),
      tube(
        [
          [-1.12, 0.74, -0.24],
          [-0.9, 0.62, -0.3],
          [-0.68, 0.42, -0.34],
        ],
        0.03,
      ),
    ],
  },
  {
    id: "cooling",
    name: "Arrefecimento",
    description:
      "Radiador com aletas e tanques, ventoinha, mangueiras com abraçadeiras, termostato e reservatório.",
    color: "#4c9fe6",
    status: "detailed",
    labelPosition: [-1.56, 0.92, 0.05],
    meshes: [
      roundedBox([0.09, 0.46, 0.95], [-1.7, 0.58, 0], 0.02),
      cylinder(0.18, 0.18, 0.08, [-1.6, 0.58, 0], [0, 0, HALF_PI]),
      tube(
        [
          [-1.65, 0.8, 0.28],
          [-1.35, 0.88, 0.25],
          [-1.05, 0.8, 0.24],
        ],
        0.035,
      ),
      tube(
        [
          [-1.65, 0.38, -0.2],
          [-1.3, 0.36, -0.15],
          [-1.0, 0.48, -0.12],
        ],
        0.03,
      ),
      roundedBox([0.17, 0.17, 0.13], [-1.38, 0.86, -0.5], 0.02),
    ],
  },
  {
    id: "lubrication",
    name: "Lubrificação",
    description:
      "Cárter com parafusos e bujão, filtro de óleo, vareta com puxador, tubulações e sensor de pressão.",
    color: "#f0b35a",
    status: "detailed",
    labelPosition: [-0.78, 0.34, 0.3],
    meshes: [
      roundedBox([0.54, 0.13, 0.36], [-1.0, 0.3, 0], 0.025),
      cylinder(0.085, 0.085, 0.15, [-0.76, 0.46, 0.3], [HALF_PI, 0, 0]),
      cylinder(0.012, 0.012, 0.4, [-0.62, 0.58, 0.16], [0, 0, -0.2]),
      tube(
        [
          [-1.0, 0.28, 0.1],
          [-0.86, 0.35, 0.24],
          [-0.76, 0.42, 0.3],
        ],
        0.02,
      ),
    ],
  },
  {
    id: "fuel",
    name: "Alimentação (CFI/TBI)",
    description: "Tanque, linha de combustível, filtro de ar e corpo de borboleta.",
    color: "#e27a3f",
    status: "detailed",
    labelPosition: [1.05, 0.62, 0],
    meshes: [
      roundedBox([0.56, 0.22, 0.94], [1.15, 0.36, 0], 0.04),
      tube(
        [
          [0.88, 0.3, -0.25],
          [0.25, 0.28, -0.25],
          [-0.4, 0.32, -0.2],
          [-0.7, 0.58, -0.16],
        ],
        0.022,
      ),
      roundedBox([0.32, 0.13, 0.25], [-1.18, 0.84, 0.24], 0.02),
      tube(
        [
          [-1.34, 0.81, 0.45],
          [-1.25, 0.83, 0.34],
          [-1.18, 0.84, 0.28],
        ],
        0.035,
      ),
    ],
  },
  {
    id: "ignition",
    name: "Ignição e injeção CFI",
    description:
      "Bobina, distribuidor, velas, cabos de vela, central EEC-IV, sensor MAP e relé; elétrica, partida e carga em sistema próprio.",
    color: "#d5cf58",
    status: "detailed",
    labelPosition: [-1.3, 0.94, -0.45],
    meshes: [
      roundedBox([0.22, 0.17, 0.16], [-1.43, 0.7, -0.54], 0.02),
      cylinder(0.055, 0.055, 0.1, [-1.02, 0.94, -0.18]),
      cylinder(0.04, 0.04, 0.12, [-0.82, 0.92, -0.4]),
      cylinder(0.1, 0.1, 0.14, [-1.42, 0.52, -0.22], [0, 0, HALF_PI]),
      tube(
        [
          [-1.02, 0.96, -0.18],
          [-1.18, 0.92, -0.12],
          [-1.3, 0.88, -0.06],
        ],
        0.012,
      ),
      tube(
        [
          [-1.43, 0.63, -0.5],
          [-1.3, 0.56, -0.45],
          [-1.42, 0.48, -0.28],
        ],
        0.015,
      ),
    ],
  },
  {
    id: "exhaust",
    name: "Escape",
    description: "Coletor, tubulação, catalisador e silencioso.",
    color: "#a98670",
    status: "detailed",
    labelPosition: [1.12, 0.34, -0.06],
    meshes: [
      ...[-1.22, -1.06, -0.9, -0.74].map(
        (x): MeshSpec =>
          tube(
            [
              [x, 0.78, -0.24],
              [x, 0.58, -0.32],
              [-0.9, 0.3, -0.38],
            ],
            0.028,
          ),
      ),
      tube(
        [
          [-0.9, 0.3, -0.38],
          [0.1, 0.22, -0.42],
          [1.0, 0.22, -0.42],
        ],
        0.035,
      ),
      roundedBox([0.54, 0.15, 0.23], [1.3, 0.27, -0.42], 0.03),
      tube(
        [
          [1.5, 0.27, -0.42],
          [1.84, 0.24, -0.42],
        ],
        0.03,
      ),
    ],
  },
  {
    id: "transmission",
    name: "Transmissão e embreagem",
    description: "Embreagem, caixa de marchas, diferenciais e homocinéticas.",
    color: "#b08bd8",
    status: "detailed",
    labelPosition: [-0.35, 1.02, 0.1],
    meshes: [
      roundedBox([0.42, 0.36, 0.38], [-0.42, 0.5, 0], 0.04),
      cylinder(0.24, 0.24, 0.18, [-0.66, 0.54, 0], [0, 0, HALF_PI]),
      tube(
        [
          [-0.55, 0.42, 0.18],
          [-0.85, 0.34, 0.5],
          [FRONT_AXLE_X, WHEEL_Y, 0.69],
        ],
        0.025,
      ),
      tube(
        [
          [-0.55, 0.42, -0.18],
          [-0.85, 0.34, -0.5],
          [FRONT_AXLE_X, WHEEL_Y, -0.69],
        ],
        0.025,
      ),
      box([0.08, 0.3, 0.08], [-0.18, 0.72, 0.12], [0, 0, -0.25]),
    ],
  },
  {
    id: "suspension",
    name: "Suspensão e direção",
    description: "McPherson dianteiro, eixo de torção traseiro, buchas e direção.",
    color: "#5fbfae",
    status: "detailed",
    labelPosition: [1.05, 0.72, 0.45],
    meshes: [
      cylinder(0.035, 0.035, 0.52, [FRONT_AXLE_X, 0.55, 0.6]),
      cylinder(0.035, 0.035, 0.52, [FRONT_AXLE_X, 0.55, -0.6]),
      roundedBox([0.36, 0.05, 0.08], [FRONT_AXLE_X + 0.12, 0.24, 0.5], 0.015),
      roundedBox([0.36, 0.05, 0.08], [FRONT_AXLE_X + 0.12, 0.24, -0.5], 0.015),
      cylinder(0.045, 0.045, 1.15, [REAR_AXLE_X, 0.32, 0], [HALF_PI, 0, 0]),
      roundedBox([0.42, 0.07, 0.08], [REAR_AXLE_X - 0.18, 0.3, 0.55], 0.015),
      roundedBox([0.42, 0.07, 0.08], [REAR_AXLE_X - 0.18, 0.3, -0.55], 0.015),
      cylinder(0.035, 0.035, 1.1, [-0.55, 0.36, 0], [HALF_PI, 0, 0]),
    ],
  },
  {
    id: "brakes",
    name: "Freios",
    description: "Discos dianteiros, tambores traseiros, hidráulico e freio de mão.",
    color: "#e36a8c",
    status: "detailed",
    labelPosition: [-1.18, 0.62, 0.62],
    meshes: [
      cylinder(0.21, 0.21, 0.04, [FRONT_AXLE_X, WHEEL_Y, 0.66], [HALF_PI, 0, 0]),
      cylinder(0.21, 0.21, 0.04, [FRONT_AXLE_X, WHEEL_Y, -0.66], [HALF_PI, 0, 0]),
      cylinder(0.17, 0.17, 0.07, [REAR_AXLE_X, WHEEL_Y, 0.67], [HALF_PI, 0, 0]),
      cylinder(0.17, 0.17, 0.07, [REAR_AXLE_X, WHEEL_Y, -0.67], [HALF_PI, 0, 0]),
      cylinder(0.12, 0.12, 0.16, [-0.58, 0.66, -0.42], [0, 0, HALF_PI]),
    ],
  },
  {
    id: "wheels",
    name: "Rodas e pneus",
    description: "Quatro rodas 175/70 R13, aros 13'', cubo 57,1 mm e furação 4×100.",
    color: "#8d98a6",
    status: "detailed",
    labelPosition: [0.2, 0.62, 0.78],
    meshes: [FRONT_AXLE_X, REAR_AXLE_X].flatMap((x): MeshSpec[] =>
      [-1, 1].flatMap((side): MeshSpec[] => {
        const trackHalf =
          x === FRONT_AXLE_X ? VEHICLE_DIMENSIONS.frontTrack / 2 : VEHICLE_DIMENSIONS.rearTrack / 2;
        const z = side * trackHalf;
        const outerZ = z + (side * VEHICLE_DIMENSIONS.tireWidth) / 2;
        const hubcapZ = outerZ + side * 0.01;
        return [
          cylinder(
            WHEEL_RADIUS,
            WHEEL_RADIUS,
            VEHICLE_DIMENSIONS.tireWidth,
            [x, WHEEL_Y, z],
            [HALF_PI, 0, 0],
            {
              color: "#15171a",
              metalness: 0.05,
              roughness: 0.92,
            },
          ),
          torus(0.258, 0.024, [x, WHEEL_Y, outerZ - side * 0.01], {
            color: "#202226",
            metalness: 0.05,
            roughness: 0.86,
          }),
          cylinder(0.164, 0.164, 0.178, [x, WHEEL_Y, z], [HALF_PI, 0, 0], {
            color: "#b8bec6",
            metalness: 0.82,
            roughness: 0.3,
          }),
          cylinder(0.158, 0.158, 0.022, [x, WHEEL_Y, hubcapZ], [HALF_PI, 0, 0], {
            color: "#d2d6da",
            metalness: 0.8,
            roughness: 0.26,
            clearcoat: 0.6,
          }),
          cylinder(0.044, 0.044, 0.028, [x, WHEEL_Y, hubcapZ + side * 0.008], [HALF_PI, 0, 0], {
            color: "#e1e4e6",
            metalness: 0.85,
            roughness: 0.24,
          }),
          torus(0.044, 0.006, [x, WHEEL_Y, hubcapZ + side * 0.022], {
            color: "#6f767e",
            metalness: 0.8,
            roughness: 0.34,
          }),
          ...Array.from({ length: 4 }, (_, index): MeshSpec => {
            const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
            return cylinder(
              0.014,
              0.014,
              0.014,
              [
                x + Math.cos(angle) * 0.108,
                WHEEL_Y + Math.sin(angle) * 0.108,
                hubcapZ + side * 0.014,
              ],
              [HALF_PI, 0, 0],
              { color: "#3c4248", metalness: 0.6, roughness: 0.45 },
            );
          }),
        ];
      }),
    ),
  },
  auxiliarySystem({
    id: "electrical",
    name: "Elétrica, partida e carga",
    description:
      "Bateria, motor de partida, alternador com correia, caixa de fusíveis/relés e cabos de alimentação e terra.",
    color: "#f4c542",
    labelPosition: [-1.38, 1.02, -0.3],
    labelExplodeOffset: [-0.09, -0.09, -0.01],
  }),
  auxiliarySystem({
    id: "lighting",
    name: "Iluminação e sinalização",
    description:
      "Faróis, lanternas traseiras, luz da placa, interruptor de luz de freio e chicotes elétricos.",
    color: "#fff1a8",
    labelPosition: [0, 1.02, 0],
    labelExplodeOffset: [0.23, 0.72, -0.1],
  }),
  auxiliarySystem({
    id: "instrumentation",
    name: "Painel e instrumentação",
    description:
      "Mostradores com aros e ponteiros, cabo do velocímetro, chave de ignição/chave e chicote do painel.",
    color: "#5eead4",
    labelPosition: [-0.48, 1.14, 0.35],
    labelExplodeOffset: [0.23, 0.41, 0.02],
  }),
  auxiliarySystem({
    id: "hvac",
    name: "Ventilação e aquecimento",
    description:
      "Núcleo do aquecedor com mangueiras, ventoinha/soprador, comandos, difusores de ar e dutos sob o painel.",
    color: "#86efac",
    labelPosition: [-0.58, 0.99, -0.18],
    labelExplodeOffset: [-0.18, 0.69, -0.38],
  }),
  auxiliarySystem({
    id: "wipers",
    name: "Limpadores e lavador",
    description:
      "Palhetas e braços do limpador, motor e articulação, reservatório, bomba e mangueiras do lavador.",
    color: "#60a5fa",
    labelPosition: [-0.94, 1.14, 0],
    labelExplodeOffset: [0.07, -0.26, 0.19],
  }),
  auxiliarySystem({
    id: "cabin",
    name: "Cabine, segurança e acabamento",
    description:
      "Bancos dianteiros e traseiro, cintos de segurança, volante e coluna, painel, console, carpete, forrações e retrovisor interno.",
    color: "#e8b4b8",
    labelPosition: [0.35, 1.5, 0],
    labelExplodeOffset: [0.16, 0.4, 0],
  }),
  auxiliarySystem({
    id: "comfort",
    name: "Travas, vidros, retrovisores e áudio",
    description:
      "Fechaduras e maçanetas, máquinas de vidro com manivela, retrovisores externos/interno, rádio e alto-falantes.",
    color: "#c084fc",
    labelPosition: [0.02, 1.02, -0.86],
    labelExplodeOffset: [-0.28, 0.24, -0.29],
  }),
  {
    id: "body",
    name: "Carroceria e chassi",
    description: "Assoalho, carroceria, para-lamas, teto e fixações estruturais.",
    color: "#a82923",
    status: "detailed",
    labelPosition: [0.3, 1.58, 0],
    meshes: [
      extrude(lowerBodyProfile, BODY_HALF_WIDTH * 2, [0, 0, 0], undefined, {
        ...bodyPaint,
        bevel: 0.018,
        bevelSegments: 2,
      }),
      extrude(cabinProfile, CABIN_HALF_WIDTH * 2, [0, 0, 0], undefined, {
        ...bodyPaint,
        bevel: 0.018,
        bevelSegments: 2,
      }),
      roundedBox([1.36, 0.028, 1.3], [0.52, 1.397, 0], 0.015, undefined, {
        color: "#8f1f19",
        metalness: 0.32,
        roughness: 0.3,
        clearcoat: 1,
      }),
      roundedBox([0.88, 0.028, 1.3], [-1.39, 0.885, 0], 0.015, [0, 0, 0.14], bodyHighlight),
      roundedBox([1.34, 0.022, 0.016], [0.52, 1.392, 0.69], 0.006, undefined, bodyTrim),
      roundedBox([1.34, 0.022, 0.016], [0.52, 1.392, -0.69], 0.006, undefined, bodyTrim),
      extrude(frontSideWindow, 0.008, [0, 0, CABIN_HALF_WIDTH + 0.022], undefined, glassFinish),
      extrude(frontSideWindow, 0.008, [0, 0, -CABIN_HALF_WIDTH - 0.022], undefined, glassFinish),
      extrude(rearSideWindow, 0.008, [0, 0, CABIN_HALF_WIDTH + 0.022], undefined, glassFinish),
      extrude(rearSideWindow, 0.008, [0, 0, -CABIN_HALF_WIDTH - 0.022], undefined, glassFinish),
      roundedBox([0.032, 0.74, 1.28], [-0.652, 1.185, 0], 0.012, [0, 0, -0.972], glassFinish),
      roundedBox([0.028, 0.62, 1.2], [1.598, 1.176, 0], 0.012, [0, 0, 0.856], glassFinish),
      roundedBox([0.12, 0.024, 1.2], [-0.92, 0.958, 0], 0.01, undefined, bodyTrim),
      roundedBox([0.18, 0.17, 1.64], [-1.855, 0.42, 0], 0.045, undefined, bodyPaint),
      roundedBox([0.18, 0.17, 1.64], [1.855, 0.42, 0], 0.045, undefined, bodyPaint),
      roundedBox([0.14, 0.055, 1.58], [-1.85, 0.335, 0], 0.022, undefined, bodyDark),
      roundedBox([0.14, 0.055, 1.58], [1.85, 0.335, 0], 0.022, undefined, bodyDark),
      roundedBox([0.032, 0.115, 0.5], [-1.93, 0.72, 0], 0.012, undefined, bodyDark),
      box([0.012, 0.008, 0.44], [-1.948, 0.752, 0], undefined, {
        color: "#454b52",
        metalness: 0.72,
        roughness: 0.32,
      }),
      box([0.012, 0.008, 0.44], [-1.948, 0.688, 0], undefined, {
        color: "#454b52",
        metalness: 0.72,
        roughness: 0.32,
      }),
      cylinder(0.075, 0.075, 0.024, [-1.95, 0.72, 0], [0, 0, HALF_PI], {
        ...badgeSilver,
        clearcoat: 0.6,
      }),
      cylinder(0.045, 0.045, 0.028, [-1.956, 0.72, 0], [0, 0, HALF_PI], {
        color: "#5f666d",
        metalness: 0.82,
        roughness: 0.3,
      }),
      roundedBox([0.05, 0.16, 0.46], [-1.935, 0.72, 0.5], 0.03, undefined, lightLens),
      roundedBox([0.05, 0.16, 0.46], [-1.935, 0.72, -0.5], 0.03, undefined, lightLens),
      roundedBox([0.016, 0.08, 0.09], [-1.955, 0.72, 0.66], 0.015, undefined, {
        color: "#d6d9d1",
        metalness: 0.2,
        roughness: 0.25,
      }),
      roundedBox([0.016, 0.08, 0.09], [-1.955, 0.72, -0.66], 0.015, undefined, {
        color: "#d6d9d1",
        metalness: 0.2,
        roughness: 0.25,
      }),
      roundedBox([0.03, 0.055, 0.78], [-1.94, 0.36, 0], 0.014, undefined, bodyDark),
      roundedBox([0.024, 0.08, 0.3], [-1.948, 0.46, 0], 0.01, undefined, {
        color: "#131416",
        metalness: 0.2,
        roughness: 0.6,
      }),
      roundedBox([0.05, 0.36, 0.22], [1.93, 0.775, 0.59], 0.028, undefined, tailRed),
      roundedBox([0.05, 0.36, 0.22], [1.93, 0.775, -0.59], 0.028, undefined, tailRed),
      roundedBox([0.014, 0.1, 0.19], [1.959, 0.66, 0.59], 0.014, undefined, {
        color: "#b86a2f",
        metalness: 0.22,
        roughness: 0.32,
      }),
      roundedBox([0.014, 0.1, 0.19], [1.959, 0.66, -0.59], 0.014, undefined, {
        color: "#b86a2f",
        metalness: 0.22,
        roughness: 0.32,
      }),
      roundedBox([0.03, 0.02, 0.34], [1.75, 1.055, 0.14], 0.008, [0, 0, 0.856], bodyDark),
      cylinder(0.072, 0.072, 0.022, [1.938, 0.8, 0], [0, 0, HALF_PI], {
        ...badgeSilver,
        clearcoat: 0.6,
      }),
      cylinder(0.043, 0.043, 0.026, [1.943, 0.8, 0], [0, 0, HALF_PI], {
        color: "#5f666d",
        metalness: 0.82,
        roughness: 0.3,
      }),
      roundedBox([0.024, 0.08, 0.3], [1.935, 0.46, 0], 0.01, undefined, {
        color: "#131416",
        metalness: 0.2,
        roughness: 0.6,
      }),
      roundedBox(
        [1.68, 0.036, 0.022],
        [0.14, 0.6, BODY_HALF_WIDTH + 0.026],
        0.012,
        undefined,
        bodyTrim,
      ),
      roundedBox(
        [1.68, 0.036, 0.022],
        [0.14, 0.6, -BODY_HALF_WIDTH - 0.026],
        0.012,
        undefined,
        bodyTrim,
      ),
      box([0.008, 0.64, 0.012], [-0.7, 0.62, BODY_HALF_WIDTH + 0.022], undefined, bodySeam),
      box([0.008, 0.64, 0.012], [-0.7, 0.62, -BODY_HALF_WIDTH - 0.022], undefined, bodySeam),
      box([0.008, 0.64, 0.012], [0.63, 0.62, BODY_HALF_WIDTH + 0.022], undefined, bodySeam),
      box([0.008, 0.64, 0.012], [0.63, 0.62, -BODY_HALF_WIDTH - 0.022], undefined, bodySeam),
      roundedBox(
        [0.17, 0.04, 0.028],
        [0.4, 0.8, BODY_HALF_WIDTH + 0.03],
        0.012,
        undefined,
        bodyTrim,
      ),
      roundedBox(
        [0.17, 0.04, 0.028],
        [0.4, 0.8, -BODY_HALF_WIDTH - 0.03],
        0.012,
        undefined,
        bodyTrim,
      ),
      roundedBox([0.13, 0.13, 0.014], [1.05, 0.74, -BODY_HALF_WIDTH - 0.024], 0.02, undefined, {
        ...bodyPaint,
        color: "#8f201a",
      }),
      roundedBox([0.12, 0.09, 0.085], [-0.62, 0.99, 0.86], 0.03, undefined, bodyPaint),
      roundedBox([0.12, 0.09, 0.085], [-0.62, 0.99, -0.86], 0.03, undefined, bodyPaint),
      roundedBox([0.05, 0.035, 0.09], [-0.65, 0.955, 0.81], 0.012, undefined, bodyDark),
      roundedBox([0.05, 0.035, 0.09], [-0.65, 0.955, -0.81], 0.012, undefined, bodyDark),
      cylinder(0.006, 0.006, 0.38, [-1.05, 1.14, 0.74], [0.16, 0, -0.14], bodyDark),
      ...[-1, 1].flatMap((side): MeshSpec[] =>
        [FRONT_AXLE_X, REAR_AXLE_X].map((x) =>
          extrude(
            archTrimShape(0.39, 0.345),
            0.025,
            [x, WHEEL_Y, side * (BODY_HALF_WIDTH + 0.028)],
            undefined,
            { color: "#8b211b", metalness: 0.32, roughness: 0.34, clearcoat: 1 },
          ),
        ),
      ),
    ],
  },
];

export const VEHICLE_SYSTEM_BY_ID: ReadonlyMap<string, VehicleSystem> = new Map(
  VEHICLE_SYSTEMS.map((system) => [system.id, system]),
);

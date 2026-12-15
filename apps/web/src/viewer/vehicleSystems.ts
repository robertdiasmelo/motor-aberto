import { catalog } from "../content.js";
import type { Vec3 } from "./explode.js";
import type { MeshSpec, Vec2 } from "./partViews.js";

const HALF_PI = Math.PI / 2;
const vehicleDimensions = catalog.vehicle.dimensions;
const vehicleWheels = catalog.vehicle.wheels;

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
  meshes: MeshSpec[];
};

type Finish = {
  color?: string;
  metalness?: number;
  roughness?: number;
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
  [-1.9035, 0.74],
  [-1.84, 0.9],
  [-1.62, 1.0],
  [-1.25, 1.09],
  [-0.95, 1.15],
  [-0.55, 1.16],
  [1.15, 1.16],
  [1.65, 1.05],
  [1.82, 0.86],
  [1.9035, 0.8],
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
  [-0.95, 1.15],
  [-0.72, 1.38],
  [-0.55, 1.411],
  [0.55, 1.411],
  [0.95, 1.38],
  [1.35, 1.22],
  [1.65, 1.05],
  [1.15, 1.16],
];

const frontSideWindow: Vec2[] = [
  [-0.82, 1.16],
  [-0.58, 1.34],
  [0.15, 1.35],
  [0.18, 1.16],
];

const rearSideWindow: Vec2[] = [
  [0.28, 1.16],
  [0.26, 1.35],
  [0.86, 1.32],
  [1.12, 1.16],
];

const glassFinish: Finish = { color: "#111b27", metalness: 0.25, roughness: 0.16 };
const bodyDark: Finish = { color: "#24262a", metalness: 0.25, roughness: 0.62 };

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
    labelPosition: [-1.0, 1.12, 0],
    meshes: [
      roundedBox([0.78, 0.42, 0.48], [-1.0, 0.57, 0], 0.045),
      roundedBox([0.72, 0.16, 0.44], [-1.0, 0.84, 0], 0.025),
      roundedBox([0.66, 0.08, 0.38], [-1.0, 0.96, 0], 0.02),
      tube(
        [
          [-1.08, 0.82, 0.27],
          [-0.88, 0.9, 0.28],
          [-0.7, 0.82, 0.2],
        ],
        0.035,
      ),
      tube(
        [
          [-1.12, 0.78, -0.24],
          [-0.9, 0.65, -0.3],
          [-0.68, 0.42, -0.34],
        ],
        0.03,
      ),
    ],
  },
  {
    id: "cooling",
    name: "Arrefecimento",
    description: "Radiador, mangueiras, bomba d'água, termostato, reservatório e ventoinha.",
    color: "#4c9fe6",
    status: "blockout",
    labelPosition: [-1.68, 0.98, 0.05],
    meshes: [
      roundedBox([0.09, 0.48, 0.95], [-1.7, 0.62, 0], 0.02),
      cylinder(0.18, 0.18, 0.08, [-1.6, 0.62, 0], [0, 0, HALF_PI]),
      tube(
        [
          [-1.65, 0.84, 0.28],
          [-1.35, 0.94, 0.25],
          [-1.05, 0.84, 0.24],
        ],
        0.035,
      ),
      tube(
        [
          [-1.65, 0.4, -0.2],
          [-1.3, 0.38, -0.15],
          [-1.0, 0.5, -0.12],
        ],
        0.03,
      ),
      roundedBox([0.17, 0.17, 0.13], [-1.38, 0.92, -0.5], 0.02),
    ],
  },
  {
    id: "lubrication",
    name: "Lubrificação",
    description: "Bomba de óleo, filtro, vareta e galerias que levam o óleo aos mancais.",
    color: "#f0b35a",
    status: "blockout",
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
    status: "blockout",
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
      roundedBox([0.32, 0.13, 0.25], [-1.18, 0.94, 0.24], 0.02),
      tube(
        [
          [-1.34, 0.91, 0.45],
          [-1.25, 0.93, 0.34],
          [-1.18, 0.94, 0.28],
        ],
        0.035,
      ),
    ],
  },
  {
    id: "ignition",
    name: "Ignição e elétrica",
    description: "Bateria, distribuidor, bobina, velas, alternador e chicotes.",
    color: "#d5cf58",
    status: "blockout",
    labelPosition: [-1.3, 1.02, -0.45],
    meshes: [
      roundedBox([0.22, 0.17, 0.16], [-1.43, 0.7, -0.54], 0.02),
      cylinder(0.055, 0.055, 0.1, [-1.02, 1.04, -0.18]),
      cylinder(0.04, 0.04, 0.12, [-0.82, 1.0, -0.4]),
      cylinder(0.1, 0.1, 0.14, [-1.42, 0.52, -0.22], [0, 0, HALF_PI]),
      tube(
        [
          [-1.02, 1.06, -0.18],
          [-1.18, 1.02, -0.12],
          [-1.3, 0.98, -0.06],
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
    status: "blockout",
    labelPosition: [0.55, 0.42, -0.42],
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
    status: "blockout",
    labelPosition: [-0.35, 0.78, 0.1],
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
    status: "blockout",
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
    status: "blockout",
    labelPosition: [-1.05, 0.62, 0.62],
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
    status: "blockout",
    labelPosition: [0.2, 0.62, 0.78],
    meshes: [-1.1435, 1.3245].flatMap((x): MeshSpec[] =>
      [-1, 1].flatMap((side): MeshSpec[] => {
        const trackHalf =
          x === FRONT_AXLE_X ? VEHICLE_DIMENSIONS.frontTrack / 2 : VEHICLE_DIMENSIONS.rearTrack / 2;
        const z = side * trackHalf;
        const outerZ = z + (side * VEHICLE_DIMENSIONS.tireWidth) / 2;
        return [
          cylinder(
            WHEEL_RADIUS,
            WHEEL_RADIUS,
            VEHICLE_DIMENSIONS.tireWidth,
            [x, WHEEL_Y, z],
            [HALF_PI, 0, 0],
            {
              color: "#16181b",
              metalness: 0.05,
              roughness: 0.9,
            },
          ),
          cylinder(
            VEHICLE_DIMENSIONS.rimDiameter / 2,
            VEHICLE_DIMENSIONS.rimDiameter / 2,
            0.185,
            [x, WHEEL_Y, z],
            [HALF_PI, 0, 0],
            {
              color: "#b8bec6",
              metalness: 0.85,
              roughness: 0.28,
            },
          ),
          cylinder(0.065, 0.065, 0.195, [x, WHEEL_Y, z], [HALF_PI, 0, 0], {
            color: "#6f767e",
            metalness: 0.8,
            roughness: 0.34,
          }),
          torus(0.245, 0.032, [x, WHEEL_Y, outerZ], {
            color: "#202226",
            metalness: 0.05,
            roughness: 0.86,
          }),
          torus(0.15, 0.012, [x, WHEEL_Y, outerZ + side * 0.005], {
            color: "#d5dae0",
            metalness: 0.9,
            roughness: 0.22,
          }),
          ...Array.from({ length: 4 }, (_, index): MeshSpec => {
            const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
            return cylinder(
              0.012,
              0.012,
              0.02,
              [
                x + Math.cos(angle) * 0.045,
                WHEEL_Y + Math.sin(angle) * 0.045,
                outerZ + side * 0.008,
              ],
              [HALF_PI, 0, 0],
              { color: "#4f555c", metalness: 0.88, roughness: 0.3 },
            );
          }),
        ];
      }),
    ),
  },
  {
    id: "body",
    name: "Carroceria e chassi",
    description: "Assoalho, carroceria, para-lamas, teto e fixações estruturais.",
    color: "#a82923",
    status: "blockout",
    labelPosition: [0.3, 1.58, 0],
    meshes: [
      extrude(lowerBodyProfile, BODY_HALF_WIDTH * 2, [0, 0, 0], undefined, {
        color: "#a82923",
        metalness: 0.35,
        roughness: 0.42,
        bevel: 0.015,
        bevelSegments: 2,
      }),
      extrude(cabinProfile, CABIN_HALF_WIDTH * 2, [0, 0, 0], undefined, {
        color: "#a82923",
        metalness: 0.35,
        roughness: 0.42,
        bevel: 0.015,
        bevelSegments: 2,
      }),
      roundedBox([1.45, 0.03, 1.3], [0, 1.395, 0], 0.012, undefined, {
        color: "#7d1f1a",
        metalness: 0.35,
        roughness: 0.45,
      }),
      roundedBox([0.95, 0.03, 1.3], [-1.28, 1.075, 0], 0.012, [0, 0, 0.03], {
        color: "#b5352c",
        metalness: 0.35,
        roughness: 0.42,
      }),
      extrude(frontSideWindow, 0.012, [0, 0, CABIN_HALF_WIDTH + 0.006], undefined, glassFinish),
      extrude(frontSideWindow, 0.012, [0, 0, -CABIN_HALF_WIDTH - 0.018], undefined, glassFinish),
      extrude(rearSideWindow, 0.012, [0, 0, CABIN_HALF_WIDTH + 0.006], undefined, glassFinish),
      extrude(rearSideWindow, 0.012, [0, 0, -CABIN_HALF_WIDTH - 0.018], undefined, glassFinish),
      roundedBox([0.035, 0.36, 1.3], [-0.835, 1.265, 0], 0.015, [0, 0, -0.764], glassFinish),
      roundedBox([0.035, 0.8, 1.25], [1.3, 1.18, 0], 0.015, [0, 0, -2.09], glassFinish),
      roundedBox([0.16, 0.18, 1.6], [-1.84, 0.42, 0], 0.045, undefined, bodyDark),
      roundedBox([0.16, 0.18, 1.6], [1.84, 0.42, 0], 0.045, undefined, bodyDark),
      roundedBox([0.035, 0.18, 0.56], [-1.904, 0.72, 0], 0.015, undefined, bodyDark),
      roundedBox([0.04, 0.18, 0.42], [-1.9, 0.8, 0.52], 0.025, undefined, {
        color: "#e8e3cf",
        metalness: 0.15,
        roughness: 0.2,
      }),
      roundedBox([0.04, 0.18, 0.42], [-1.9, 0.8, -0.52], 0.025, undefined, {
        color: "#e8e3cf",
        metalness: 0.15,
        roughness: 0.2,
      }),
      roundedBox([0.045, 0.1, 0.12], [-1.905, 0.69, 0.7], 0.015, undefined, {
        color: "#d98b2b",
        metalness: 0.2,
        roughness: 0.3,
      }),
      roundedBox([0.045, 0.1, 0.12], [-1.905, 0.69, -0.7], 0.015, undefined, {
        color: "#d98b2b",
        metalness: 0.2,
        roughness: 0.3,
      }),
      roundedBox([0.04, 0.3, 0.18], [1.905, 0.86, 0.62], 0.025, undefined, {
        color: "#8e1f1a",
        metalness: 0.2,
        roughness: 0.28,
      }),
      roundedBox([0.04, 0.3, 0.18], [1.905, 0.86, -0.62], 0.025, undefined, {
        color: "#8e1f1a",
        metalness: 0.2,
        roughness: 0.28,
      }),
      box([2.9, 0.035, 0.02], [0.05, 1.16, BODY_HALF_WIDTH + 0.012], undefined, bodyDark),
      box([2.9, 0.035, 0.02], [0.05, 1.16, -BODY_HALF_WIDTH - 0.012], undefined, bodyDark),
      roundedBox([0.16, 0.1, 0.08], [-0.72, 1.14, 0.86], 0.025, undefined, bodyDark),
      roundedBox([0.16, 0.1, 0.08], [-0.72, 1.14, -0.86], 0.025, undefined, bodyDark),
      roundedBox(
        [0.14, 0.035, 0.025],
        [0.02, 1.04, BODY_HALF_WIDTH + 0.015],
        0.01,
        undefined,
        bodyDark,
      ),
      roundedBox(
        [0.14, 0.035, 0.025],
        [0.02, 1.04, -BODY_HALF_WIDTH - 0.015],
        0.01,
        undefined,
        bodyDark,
      ),
      ...[FRONT_AXLE_X, REAR_AXLE_X].flatMap((x): MeshSpec[] =>
        [-1, 1].flatMap((side): MeshSpec[] => [
          extrude(
            archTrimShape(0.39, 0.345),
            0.025,
            [x, WHEEL_Y, side * (BODY_HALF_WIDTH + 0.005)],
            undefined,
            { color: "#7d211d", metalness: 0.35, roughness: 0.5 },
          ),
        ]),
      ),
    ],
  },
];

export const VEHICLE_SYSTEM_BY_ID: ReadonlyMap<string, VehicleSystem> = new Map(
  VEHICLE_SYSTEMS.map((system) => [system.id, system]),
);

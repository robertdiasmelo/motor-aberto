import type { Vec3 } from "./explode.js";
import type { MeshSpec } from "./partViews.js";

const HALF_PI = Math.PI / 2;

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

function tube(points: Vec3[], radius: number, finish?: Finish): MeshSpec {
  return { type: "tube", points, radius, closed: false, ...finish };
}

/**
 * Sistemas do Gol CLi 1995 no referencial do veículo.
 *
 * O blockout é proposital: permite validar a cena completa e o destaque de
 * sistemas antes de todos os GLBs existirem. O motor mantém a cena detalhada
 * em PART_VIEWS; aqui ele aparece como um volume dentro do carro.
 */
export const VEHICLE_SYSTEMS: VehicleSystem[] = [
  {
    id: "engine",
    name: "Motor AP-1600",
    description:
      "Bloco, cabeçote, cárter e internos. Já disponível com peças detalhadas e procedimentos.",
    color: "#d93a2f",
    status: "detailed",
    labelPosition: [-0.85, 0.34, 0],
    meshes: [
      roundedBox([0.68, 0.42, 0.46], [-0.85, -0.28, 0], 0.045),
      roundedBox([0.62, 0.16, 0.43], [-0.85, -0.02, 0], 0.025),
      roundedBox([0.56, 0.08, 0.36], [-0.85, 0.09, 0], 0.02),
      tube(
        [
          [-0.95, -0.05, 0.28],
          [-0.78, -0.01, 0.28],
          [-0.66, -0.08, 0.2],
        ],
        0.035,
      ),
      tube(
        [
          [-1.02, -0.08, -0.24],
          [-0.8, -0.17, -0.3],
          [-0.62, -0.35, -0.32],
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
    labelPosition: [-1.55, 0.18, 0.05],
    meshes: [
      roundedBox([0.1, 0.42, 0.9], [-1.62, -0.18, 0], 0.02),
      cylinder(0.17, 0.17, 0.08, [-1.52, -0.18, 0], [0, 0, HALF_PI]),
      tube(
        [
          [-1.56, 0.02, 0.28],
          [-1.25, 0.12, 0.25],
          [-0.95, 0, 0.24],
        ],
        0.035,
      ),
      tube(
        [
          [-1.56, -0.38, -0.2],
          [-1.2, -0.35, -0.15],
          [-0.9, -0.25, -0.12],
        ],
        0.03,
      ),
      roundedBox([0.16, 0.16, 0.12], [-1.32, 0.12, -0.52], 0.02),
    ],
  },
  {
    id: "lubrication",
    name: "Lubrificação",
    description: "Bomba de óleo, filtro, vareta e galerias que levam o óleo aos mancais.",
    color: "#f0b35a",
    status: "blockout",
    labelPosition: [-0.75, -0.45, 0.28],
    meshes: [
      roundedBox([0.5, 0.12, 0.34], [-0.85, -0.56, 0], 0.025),
      cylinder(0.08, 0.08, 0.14, [-0.65, -0.45, 0.3], [HALF_PI, 0, 0]),
      cylinder(0.012, 0.012, 0.38, [-0.48, -0.2, 0.16], [0, 0, -0.2]),
      tube(
        [
          [-0.85, -0.5, 0.1],
          [-0.72, -0.46, 0.24],
          [-0.65, -0.42, 0.3],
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
    labelPosition: [0.8, -0.25, 0],
    meshes: [
      roundedBox([0.5, 0.18, 0.92], [1.12, -0.52, 0], 0.04),
      tube(
        [
          [0.85, -0.48, -0.25],
          [0.2, -0.48, -0.25],
          [-0.35, -0.35, -0.2],
          [-0.62, -0.2, -0.16],
        ],
        0.022,
      ),
      roundedBox([0.3, 0.12, 0.24], [-0.98, 0.06, 0.24], 0.02),
      tube(
        [
          [-1.12, 0.03, 0.45],
          [-1.05, 0.04, 0.34],
          [-0.98, 0.05, 0.28],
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
    labelPosition: [-1.05, 0.22, -0.4],
    meshes: [
      roundedBox([0.2, 0.16, 0.15], [-1.28, -0.2, -0.52], 0.02),
      cylinder(0.055, 0.055, 0.1, [-0.72, 0.16, -0.18]),
      cylinder(0.04, 0.04, 0.12, [-0.55, 0.12, -0.4]),
      cylinder(0.1, 0.1, 0.14, [-1.18, -0.18, -0.22], [0, 0, HALF_PI]),
      tube(
        [
          [-0.72, 0.18, -0.18],
          [-0.9, 0.16, -0.12],
          [-1.04, 0.12, -0.06],
        ],
        0.012,
      ),
      tube(
        [
          [-1.28, -0.13, -0.5],
          [-1.12, -0.06, -0.45],
          [-1.18, -0.12, -0.28],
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
    labelPosition: [0.55, -0.35, -0.42],
    meshes: [
      ...[-1.08, -0.92, -0.76, -0.6].map(
        (x): MeshSpec =>
          tube(
            [
              [x, -0.1, -0.23],
              [x, -0.28, -0.32],
              [-0.8, -0.42, -0.38],
            ],
            0.028,
          ),
      ),
      tube(
        [
          [-0.8, -0.42, -0.38],
          [0.1, -0.62, -0.42],
          [1.0, -0.62, -0.42],
        ],
        0.035,
      ),
      roundedBox([0.52, 0.14, 0.22], [1.25, -0.58, -0.42], 0.03),
      tube(
        [
          [1.45, -0.58, -0.42],
          [1.82, -0.62, -0.42],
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
    labelPosition: [-0.18, -0.02, 0.1],
    meshes: [
      roundedBox([0.38, 0.36, 0.36], [-0.28, -0.3, 0], 0.04),
      cylinder(0.24, 0.24, 0.18, [-0.5, -0.27, 0], [0, 0, HALF_PI]),
      tube(
        [
          [-0.28, -0.45, 0.18],
          [-0.75, -0.55, 0.5],
          [-1.1, -0.6, 0.7],
        ],
        0.025,
      ),
      tube(
        [
          [-0.28, -0.45, -0.18],
          [-0.75, -0.55, -0.5],
          [-1.1, -0.6, -0.7],
        ],
        0.025,
      ),
      box([0.08, 0.28, 0.08], [-0.04, -0.02, 0.12], [0, 0, -0.25]),
    ],
  },
  {
    id: "suspension",
    name: "Suspensão e direção",
    description: "McPherson dianteiro, eixo de torção traseiro, buchos e direção.",
    color: "#5fbfae",
    status: "blockout",
    labelPosition: [1.02, -0.1, 0.45],
    meshes: [
      cylinder(0.035, 0.035, 0.48, [-1.18, -0.32, 0.58]),
      cylinder(0.035, 0.035, 0.48, [-1.18, -0.32, -0.58]),
      roundedBox([0.34, 0.05, 0.08], [-1.05, -0.62, 0.5], 0.015),
      roundedBox([0.34, 0.05, 0.08], [-1.05, -0.62, -0.5], 0.015),
      cylinder(0.045, 0.045, 1.15, [1.18, -0.62, 0], [HALF_PI, 0, 0]),
      roundedBox([0.4, 0.07, 0.08], [1.0, -0.6, 0.55], 0.015),
      roundedBox([0.4, 0.07, 0.08], [1.0, -0.6, -0.55], 0.015),
      cylinder(0.035, 0.035, 1.1, [-0.35, -0.42, 0], [HALF_PI, 0, 0]),
    ],
  },
  {
    id: "brakes",
    name: "Freios",
    description: "Discos dianteiros, tambores traseiros, hidráulico e freio de mão.",
    color: "#e36a8c",
    status: "blockout",
    labelPosition: [-1.1, -0.2, 0.6],
    meshes: [
      cylinder(0.21, 0.21, 0.04, [-1.18, -0.63, 0.66], [HALF_PI, 0, 0]),
      cylinder(0.21, 0.21, 0.04, [-1.18, -0.63, -0.66], [HALF_PI, 0, 0]),
      cylinder(0.17, 0.17, 0.07, [1.18, -0.63, 0.67], [HALF_PI, 0, 0]),
      cylinder(0.17, 0.17, 0.07, [1.18, -0.63, -0.67], [HALF_PI, 0, 0]),
      cylinder(0.12, 0.12, 0.16, [-0.5, -0.12, -0.45], [0, 0, HALF_PI]),
    ],
  },
  {
    id: "body",
    name: "Carroceria e chassi",
    description: "Assoalho, carroceria, para-lamas, teto e fixações estruturais.",
    color: "#8792a3",
    status: "blockout",
    labelPosition: [0.3, 0.78, 0],
    meshes: [
      roundedBox([3.45, 0.12, 1.42], [0, -0.58, 0], 0.04),
      roundedBox([0.14, 0.36, 1.36], [-1.72, -0.27, 0], 0.04),
      roundedBox([0.14, 0.36, 1.36], [1.72, -0.27, 0], 0.04),
      roundedBox([3.35, 0.32, 0.09], [0, -0.28, 0.7], 0.03),
      roundedBox([3.35, 0.32, 0.09], [0, -0.28, -0.7], 0.03),
      roundedBox([1.05, 0.08, 1.3], [-1.05, -0.03, 0], 0.03),
      roundedBox([1.55, 0.07, 1.28], [0.3, 0.5, 0], 0.04),
      roundedBox([0.08, 0.52, 0.08], [-0.45, 0.22, 0.62], 0.02),
      roundedBox([0.08, 0.52, 0.08], [-0.45, 0.22, -0.62], 0.02),
      roundedBox([0.08, 0.52, 0.08], [1.05, 0.25, 0.62], 0.02),
      roundedBox([0.08, 0.52, 0.08], [1.05, 0.25, -0.62], 0.02),
      roundedBox([0.12, 0.14, 1.4], [-1.78, -0.45, 0], 0.03),
      roundedBox([0.12, 0.14, 1.4], [1.78, -0.45, 0], 0.03),
      ...[-1.18, 1.18].flatMap((x): MeshSpec[] =>
        [-0.78, 0.78].map((z) =>
          cylinder(0.32, 0.32, 0.2, [x, -0.63, z], [HALF_PI, 0, 0], {
            color: "#30353c",
            metalness: 0.15,
            roughness: 0.82,
          }),
        ),
      ),
    ],
  },
];

export const VEHICLE_SYSTEM_BY_ID: ReadonlyMap<string, VehicleSystem> = new Map(
  VEHICLE_SYSTEMS.map((system) => [system.id, system]),
);

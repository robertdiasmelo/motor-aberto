import type { Vec3 } from "./explode.js";

const HALF_PI = Math.PI / 2;

export type MeshSpec =
  | { type: "box"; size: Vec3; position?: Vec3; rotation?: Vec3 }
  | {
      type: "cylinder";
      radiusTop: number;
      radiusBottom: number;
      height: number;
      position?: Vec3;
      rotation?: Vec3;
      segments?: number;
    }
  | { type: "torus"; radius: number; tube: number; position?: Vec3; rotation?: Vec3 }
  | { type: "tube"; points: Vec3[]; radius: number; closed?: boolean }
  | { type: "sphere"; radius: number; position?: Vec3 };

export type PartView = {
  partId: string;
  position: Vec3;
  explode: Vec3;
  color: string;
  metalness?: number;
  roughness?: number;
  internal?: boolean;
  labelOffset?: Vec3;
  meshes: MeshSpec[];
};

const box = (size: Vec3, position?: Vec3, rotation?: Vec3): MeshSpec => ({
  type: "box",
  size,
  position,
  rotation,
});

const cylinder = (
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position?: Vec3,
  rotation?: Vec3,
  segments = 24,
): MeshSpec => ({
  type: "cylinder",
  radiusTop,
  radiusBottom,
  height,
  position,
  rotation,
  segments,
});

const torus = (radius: number, tube: number, position?: Vec3, rotation?: Vec3): MeshSpec => ({
  type: "torus",
  radius,
  tube,
  position,
  rotation,
});

const bore = (x: number): MeshSpec => cylinder(0.13, 0.13, 0.03, [x, 0.53, 0], undefined, 24);

const chamber = (x: number): MeshSpec => cylinder(0.12, 0.12, 0.02, [x, -0.11, 0], undefined, 24);

const bolt = (x: number, z: number): MeshSpec =>
  cylinder(0.025, 0.025, 0.12, [x, 0.72, z], undefined, 12);

const runner = (x: number, y: number, z: number): MeshSpec =>
  cylinder(0.07, 0.07, 0.45, [x, y, z], [HALF_PI, 0, 0], 16);

const valve = (x: number, z: number): MeshSpec =>
  cylinder(0.022, 0.022, 0.18, [x, 0.6, z], undefined, 8);

const beltPoints: Vec3[] = [
  [-0.88, -0.52, 0],
  [-0.88, -0.48, 0.26],
  [-0.88, 0.58, 0.26],
  [-0.88, 0.8, 0],
  [-0.88, 0.58, -0.26],
  [-0.88, -0.48, -0.26],
];

/**
 * Geometria esquemática do long block AP-1600.
 *
 * Eixos: X = frente (distribuição) → traseira (volante); Y = altura;
 * Z = lado da admissão (+) / escape (−).
 *
 * Isto NÃO é um modelo dimensional. Serve para validar explosão, seleção,
 * rótulos, câmera e o contrato entre conteúdo e viewer. Os modelos reais
 * entram depois da modelagem/fotogrametria.
 */
export const PART_VIEWS: PartView[] = [
  {
    partId: "part.engine.block",
    position: [0, 0, 0],
    explode: [0, 0, 0],
    color: "#6f747b",
    metalness: 0.7,
    roughness: 0.45,
    labelOffset: [0, 0.78, 0],
    meshes: [
      box([1.55, 0.92, 0.66]),
      box([1.6, 0.06, 0.7], [0, 0.49, 0]),
      bore(-0.6),
      bore(-0.2),
      bore(0.2),
      bore(0.6),
    ],
  },
  {
    partId: "part.engine.crankcase",
    position: [0, -0.6, 0],
    explode: [0, -1.0, 0],
    color: "#8b8f94",
    metalness: 0.65,
    roughness: 0.5,
    labelOffset: [0, -0.28, 0],
    meshes: [box([1.45, 0.28, 0.62]), box([1.2, 0.12, 0.5], [0, -0.18, 0])],
  },
  {
    partId: "part.engine.crankcase-plug",
    position: [0.2, -0.78, 0.2],
    explode: [0, -1.0, 0],
    color: "#c9a227",
    metalness: 0.8,
    roughness: 0.3,
    labelOffset: [0, -0.14, 0],
    meshes: [cylinder(0.05, 0.05, 0.06)],
  },
  {
    partId: "part.engine.crankcase-gasket",
    position: [0, -0.45, 0],
    explode: [0, -1.0, 0],
    color: "#262626",
    metalness: 0.1,
    roughness: 0.9,
    labelOffset: [0, -0.12, 0],
    meshes: [box([1.45, 0.02, 0.62])],
  },
  {
    partId: "part.engine.cylinder-head",
    position: [0, 0.68, 0],
    explode: [0, 0.8, 0],
    color: "#b9bcc1",
    metalness: 0.8,
    roughness: 0.35,
    labelOffset: [0, 0.2, 0],
    meshes: [box([1.55, 0.22, 0.68]), chamber(-0.6), chamber(-0.2), chamber(0.2), chamber(0.6)],
  },
  {
    partId: "part.engine.head-gasket",
    position: [0, 0.55, 0],
    explode: [0, 0.8, 0],
    color: "#2a2a2a",
    metalness: 0.1,
    roughness: 0.9,
    labelOffset: [0, 0.12, 0],
    meshes: [box([1.58, 0.015, 0.7])],
  },
  {
    partId: "part.engine.head-bolts",
    position: [0, 0, 0],
    explode: [0, 1.3, 0],
    color: "#7a7f86",
    metalness: 0.8,
    roughness: 0.3,
    labelOffset: [0, 0.95, 0],
    meshes: [
      bolt(-0.65, -0.27),
      bolt(-0.65, 0.27),
      bolt(-0.25, -0.27),
      bolt(-0.25, 0.27),
      bolt(0.25, -0.27),
      bolt(0.25, 0.27),
      bolt(0.65, -0.27),
      bolt(0.65, 0.27),
      bolt(-0.45, 0),
      bolt(0.45, 0),
    ],
  },
  {
    partId: "part.engine.valve-cover",
    position: [0, 0.92, 0],
    explode: [0, 1.5, 0],
    color: "#c8ccd2",
    metalness: 0.6,
    roughness: 0.4,
    labelOffset: [0, 0.25, 0],
    meshes: [box([1.4, 0.18, 0.6]), box([1.1, 0.04, 0.5], [0, 0.11, 0])],
  },
  {
    partId: "part.engine.valve-cover-gasket",
    position: [0, 0.82, 0],
    explode: [0, 1.5, 0],
    color: "#2a2a2a",
    metalness: 0.1,
    roughness: 0.9,
    labelOffset: [0, 0.12, 0],
    meshes: [box([1.42, 0.015, 0.62])],
  },
  {
    partId: "part.engine.camshaft",
    position: [0, 0.68, 0],
    explode: [0, 1.8, 0],
    color: "#aeb3ba",
    metalness: 0.8,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.2, 0],
    meshes: [
      cylinder(0.05, 0.05, 1.35, [0, 0, 0], [0, 0, HALF_PI], 16),
      box([0.08, 0.12, 0.08], [-0.6, 0.07, 0.02]),
      box([0.08, 0.12, 0.08], [-0.2, 0.07, 0.02]),
      box([0.08, 0.12, 0.08], [0.2, 0.07, 0.02]),
      box([0.08, 0.12, 0.08], [0.6, 0.07, 0.02]),
    ],
  },
  {
    partId: "part.engine.valves",
    position: [0, 0.58, 0],
    explode: [0, 1.2, 0],
    color: "#c8ccd2",
    metalness: 0.8,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.2, 0],
    meshes: [
      valve(-0.6, -0.15),
      valve(-0.6, 0.15),
      valve(-0.2, -0.15),
      valve(-0.2, 0.15),
      valve(0.2, -0.15),
      valve(0.2, 0.15),
      valve(0.6, -0.15),
      valve(0.6, 0.15),
    ],
  },
  {
    partId: "part.engine.timing-belt",
    position: [0, 0, 0],
    explode: [-1.2, 0.2, 0],
    color: "#1b1b1b",
    metalness: 0.1,
    roughness: 0.9,
    labelOffset: [-0.88, 0.95, 0],
    meshes: [
      { type: "tube", points: beltPoints, radius: 0.035, closed: true },
      cylinder(0.18, 0.18, 0.06, [-0.88, -0.3, 0], [0, 0, HALF_PI], 24),
      cylinder(0.12, 0.12, 0.06, [-0.88, 0.65, 0], [0, 0, HALF_PI], 24),
    ],
  },
  {
    partId: "part.engine.timing-tensioner",
    position: [-0.88, 0.1, 0.28],
    explode: [-1.2, 0.2, 0.4],
    color: "#8a8f96",
    metalness: 0.8,
    roughness: 0.35,
    labelOffset: [0, 0.2, 0],
    meshes: [
      cylinder(0.06, 0.06, 0.06, [0, 0, 0], [0, 0, HALF_PI], 16),
      cylinder(0.02, 0.02, 0.12, [0.05, 0, 0], [0, 0, HALF_PI], 8),
    ],
  },
  {
    partId: "part.engine.crankshaft",
    position: [0, -0.28, 0],
    explode: [0, -1.6, 0],
    color: "#b08d57",
    metalness: 0.8,
    roughness: 0.35,
    internal: true,
    labelOffset: [0, 0.25, 0],
    meshes: [
      cylinder(0.07, 0.07, 1.35, [0, 0, 0], [0, 0, HALF_PI], 16),
      box([0.12, 0.18, 0.12], [-0.6, -0.08, 0.08]),
      box([0.12, 0.18, 0.12], [-0.2, -0.08, 0.08]),
      box([0.12, 0.18, 0.12], [0.2, -0.08, 0.08]),
      box([0.12, 0.18, 0.12], [0.6, -0.08, 0.08]),
    ],
  },
  {
    partId: "part.engine.piston",
    position: [0, 0.18, 0],
    explode: [0, 1.1, 0],
    color: "#c8ccd2",
    metalness: 0.7,
    roughness: 0.35,
    internal: true,
    labelOffset: [0, 0.3, 0],
    meshes: [
      cylinder(0.13, 0.13, 0.22, [-0.6, 0, 0]),
      cylinder(0.13, 0.13, 0.22, [-0.2, 0, 0]),
      cylinder(0.13, 0.13, 0.22, [0.2, 0, 0]),
      cylinder(0.13, 0.13, 0.22, [0.6, 0, 0]),
    ],
  },
  {
    partId: "part.engine.connecting-rod",
    position: [0, -0.05, 0],
    explode: [0, -1.2, 0],
    color: "#9aa0a8",
    metalness: 0.8,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.3, 0],
    meshes: [
      box([0.06, 0.38, 0.06], [-0.6, 0, 0.06]),
      box([0.06, 0.38, 0.06], [-0.2, 0, 0.06]),
      box([0.06, 0.38, 0.06], [0.2, 0, 0.06]),
      box([0.06, 0.38, 0.06], [0.6, 0, 0.06]),
    ],
  },
  {
    partId: "part.engine.oil-pump",
    position: [0.35, -0.45, 0.1],
    explode: [0.5, -1.2, 0.3],
    color: "#8a8f96",
    metalness: 0.7,
    roughness: 0.4,
    internal: true,
    labelOffset: [0, 0.25, 0],
    meshes: [cylinder(0.12, 0.12, 0.14, [0, 0, 0]), cylinder(0.03, 0.03, 0.3, [0, -0.2, 0])],
  },
  {
    partId: "part.engine.oil-filter",
    position: [0.45, -0.42, 0.55],
    explode: [0.8, -0.8, 0.9],
    color: "#2e5f8a",
    metalness: 0.3,
    roughness: 0.6,
    labelOffset: [0, 0.2, 0],
    meshes: [cylinder(0.12, 0.12, 0.22, [0, 0, 0], [HALF_PI, 0, 0], 24)],
  },
  {
    partId: "part.engine.dipstick",
    position: [0.55, 0.25, 0.42],
    explode: [0.8, 0.5, 0.7],
    color: "#c9a227",
    metalness: 0.8,
    roughness: 0.3,
    labelOffset: [0, 0.55, 0],
    meshes: [
      cylinder(0.012, 0.012, 0.5, [0, 0.2, 0], undefined, 8),
      torus(0.05, 0.012, [0, 0.48, 0]),
    ],
  },
  {
    partId: "part.engine.water-pump",
    position: [-0.78, -0.15, 0.38],
    explode: [-1.1, -0.2, 0.7],
    color: "#9aa0a8",
    metalness: 0.8,
    roughness: 0.35,
    labelOffset: [0, 0.3, 0],
    meshes: [
      cylinder(0.14, 0.14, 0.16, [0, 0, 0], [0, 0, HALF_PI], 24),
      cylinder(0.1, 0.1, 0.04, [-0.1, 0, 0], [0, 0, HALF_PI], 24),
    ],
  },
  {
    partId: "part.engine.intake-manifold",
    position: [0, 0.35, 0.55],
    explode: [0, 0.2, 1.2],
    color: "#aeb3ba",
    metalness: 0.75,
    roughness: 0.35,
    labelOffset: [0, 0.5, 0.25],
    meshes: [
      box([1.25, 0.22, 0.25], [0, 0.2, 0.2]),
      runner(-0.6, 0.05, 0),
      runner(-0.2, 0.05, 0),
      runner(0.2, 0.05, 0),
      runner(0.6, 0.05, 0),
    ],
  },
  {
    partId: "part.engine.throttle-body",
    position: [0, 0.62, 0.55],
    explode: [0, 0.5, 1.4],
    color: "#8f949b",
    metalness: 0.8,
    roughness: 0.35,
    labelOffset: [0, 0.35, 0],
    meshes: [cylinder(0.13, 0.13, 0.12, [0, 0.08, 0]), box([0.18, 0.05, 0.18], [0, 0.17, 0])],
  },
  {
    partId: "part.engine.exhaust-manifold",
    position: [0, 0.3, -0.55],
    explode: [0, 0.2, -1.2],
    color: "#5c5f63",
    metalness: 0.3,
    roughness: 0.8,
    labelOffset: [0, 0.5, -0.25],
    meshes: [
      runner(-0.6, 0.2, 0),
      runner(-0.2, 0.2, 0),
      runner(0.2, 0.2, 0),
      runner(0.6, 0.2, 0),
      cylinder(0.08, 0.08, 1.2, [0, -0.1, -0.35], [0, 0, HALF_PI], 16),
    ],
  },
  {
    partId: "part.engine.engine-mount",
    position: [0.45, -0.2, -0.55],
    explode: [0.4, -0.6, -0.9],
    color: "#3a3a3a",
    metalness: 0.2,
    roughness: 0.8,
    labelOffset: [0, 0.3, 0],
    meshes: [box([0.25, 0.2, 0.18]), cylinder(0.05, 0.05, 0.25, [0, 0.15, 0], [0, 0, HALF_PI], 12)],
  },
  {
    partId: "part.engine.flywheel",
    position: [0.95, 0, 0],
    explode: [1.4, 0.1, 0],
    color: "#7d8288",
    metalness: 0.7,
    roughness: 0.4,
    labelOffset: [0, 0.55, 0],
    meshes: [
      cylinder(0.42, 0.42, 0.08, [0, 0, 0], [0, 0, HALF_PI], 32),
      torus(0.43, 0.04, [0, 0, 0], [0, HALF_PI, 0]),
    ],
  },
];

export const PART_VIEW_BY_ID: ReadonlyMap<string, PartView> = new Map(
  PART_VIEWS.map((view) => [view.partId, view]),
);

export const INTERNAL_PART_IDS: ReadonlySet<string> = new Set(
  PART_VIEWS.filter((view) => view.internal).map((view) => view.partId),
);

export const EXTERNAL_PART_COUNT = PART_VIEWS.length - INTERNAL_PART_IDS.size;

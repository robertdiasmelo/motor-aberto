import type { Vec3 } from "./explode.js";
import type { PartModel } from "./partModels.js";
import { PART_MODEL_BY_ID } from "./partModels.js";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;

export type Vec2 = [number, number];

type MeshFinish = {
  position?: Vec3;
  rotation?: Vec3;
  scale?: Vec3;
  color?: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  envMapIntensity?: number;
};

export type MeshSpec =
  | ({ type: "box"; size: Vec3 } & MeshFinish)
  | ({ type: "roundedBox"; size: Vec3; radius?: number; smoothness?: number } & MeshFinish)
  | ({
      type: "cylinder";
      radiusTop: number;
      radiusBottom: number;
      height: number;
      segments?: number;
      openEnded?: boolean;
    } & MeshFinish)
  | ({
      type: "torus";
      radius: number;
      tube: number;
      radialSegments?: number;
      tubularSegments?: number;
    } & MeshFinish)
  | ({
      type: "sphere";
      radius: number;
      widthSegments?: number;
      heightSegments?: number;
    } & MeshFinish)
  | ({
      type: "tube";
      points: Vec3[];
      radius: number;
      closed?: boolean;
      tubularSegments?: number;
      radialSegments?: number;
    } & MeshFinish)
  | ({
      type: "extrude";
      shape: Vec2[];
      holes?: Vec2[][];
      depth: number;
      bevel?: number;
      bevelSegments?: number;
      steps?: number;
      curveSegments?: number;
    } & MeshFinish)
  | ({ type: "lathe"; profile: Vec2[]; segments?: number } & MeshFinish)
  | ({
      type: "gear";
      radius: number;
      teeth: number;
      toothDepth: number;
      height: number;
      holeRadius?: number;
      bevel?: number;
    } & MeshFinish)
  | ({
      type: "belt";
      points: Vec3[];
      width: number;
      thickness: number;
      closed?: boolean;
    } & MeshFinish);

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
  /** Modelo GLB detalhado; as malhas procedurais continuam como fallback. */
  model?: PartModel;
};

const roundedBox = (
  size: Vec3,
  position?: Vec3,
  rotation?: Vec3,
  radius = 0.03,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "roundedBox",
  size,
  position,
  rotation,
  radius,
  ...finish,
});

const cylinder = (
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position?: Vec3,
  rotation?: Vec3,
  segments = 24,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "cylinder",
  radiusTop,
  radiusBottom,
  height,
  position,
  rotation,
  segments,
  ...finish,
});

const torus = (
  radius: number,
  tube: number,
  position?: Vec3,
  rotation?: Vec3,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "torus",
  radius,
  tube,
  position,
  rotation,
  ...finish,
});

const sphere = (radius: number, position?: Vec3, scale?: Vec3, finish?: MeshFinish): MeshSpec => ({
  type: "sphere",
  radius,
  position,
  scale,
  ...finish,
});

const tube = (points: Vec3[], radius: number, closed = false, finish?: MeshFinish): MeshSpec => ({
  type: "tube",
  points,
  radius,
  closed,
  ...finish,
});

type ExtrudeFinish = MeshFinish & {
  holes?: Vec2[][];
  bevel?: number;
  bevelSegments?: number;
  steps?: number;
  curveSegments?: number;
};

const extrude = (
  shape: Vec2[],
  depth: number,
  position?: Vec3,
  rotation?: Vec3,
  finish?: ExtrudeFinish,
): MeshSpec => ({
  type: "extrude",
  shape,
  depth,
  position,
  rotation,
  ...finish,
});

const lathe = (
  profile: Vec2[],
  position?: Vec3,
  rotation?: Vec3,
  segments = 32,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "lathe",
  profile,
  position,
  rotation,
  segments,
  ...finish,
});

const gear = (
  radius: number,
  teeth: number,
  toothDepth: number,
  height: number,
  holeRadius: number,
  position?: Vec3,
  rotation?: Vec3,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "gear",
  radius,
  teeth,
  toothDepth,
  height,
  holeRadius,
  position,
  rotation,
  ...finish,
});

const belt = (
  points: Vec3[],
  width: number,
  thickness: number,
  closed = true,
  finish?: MeshFinish,
): MeshSpec => ({
  type: "belt",
  points,
  width,
  thickness,
  closed,
  ...finish,
});

function roundedRectPoints(width: number, height: number, radius: number, segments = 4): Vec2[] {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const corners: Array<[number, number, number]> = [
    [w - r, h - r, 0],
    [-w + r, h - r, HALF_PI],
    [-w + r, -h + r, Math.PI],
    [w - r, -h + r, Math.PI * 1.5],
  ];
  const points: Vec2[] = [];

  for (const [cx, cy, start] of corners) {
    for (let index = 0; index <= segments; index += 1) {
      const angle = start + (index / segments) * HALF_PI;
      points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
  }

  return points;
}

function circlePoints(radius: number, cx = 0, cy = 0, segments = 18): Vec2[] {
  const points: Vec2[] = [];

  for (let index = 0; index < segments; index += 1) {
    const angle = (index / segments) * TAU;
    points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }

  return points;
}

function reversed(points: Vec2[]): Vec2[] {
  return [...points].reverse();
}

function camLobeShape(baseRadius: number, lift: number, phase: number, count = 24): Vec2[] {
  const points: Vec2[] = [];

  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * TAU;
    const bump = Math.max(0, Math.cos(angle - phase));
    const radius = baseRadius + lift * bump * bump;
    points.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
  }

  return points;
}

function coilPoints(radius: number, turns: number, height: number, segments = 40): Vec3[] {
  const points: Vec3[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const angle = t * turns * TAU;
    points.push([Math.cos(angle) * radius, -height / 2 + height * t, Math.sin(angle) * radius]);
  }

  return points;
}

function timingBeltLoop(
  x: number,
  bottomY: number,
  bottomRadius: number,
  topY: number,
  topRadius: number,
  arcSegments = 12,
): Vec3[] {
  const distance = topY - bottomY;
  const ny = (topRadius - bottomRadius) / distance;
  const nx = Math.sqrt(Math.max(0.0001, 1 - ny * ny));
  const thetaRight = Math.atan2(ny, nx);
  const thetaLeft = Math.PI - thetaRight;
  const points: Vec3[] = [];

  for (let index = 0; index <= arcSegments; index += 1) {
    const angle = thetaRight + ((thetaLeft - thetaRight) * index) / arcSegments;
    points.push([x, topY + Math.sin(angle) * topRadius, Math.cos(angle) * topRadius]);
  }

  const topLeft: Vec3 = [
    x,
    topY + Math.sin(thetaLeft) * topRadius,
    Math.cos(thetaLeft) * topRadius,
  ];
  const bottomLeft: Vec3 = [
    x,
    bottomY + Math.sin(thetaLeft) * bottomRadius,
    Math.cos(thetaLeft) * bottomRadius,
  ];

  for (let index = 1; index <= 3; index += 1) {
    const t = index / 4;
    points.push([
      x,
      topLeft[1] + (bottomLeft[1] - topLeft[1]) * t,
      topLeft[2] + (bottomLeft[2] - topLeft[2]) * t,
    ]);
  }

  for (let index = 0; index <= arcSegments; index += 1) {
    const angle = thetaLeft + ((TAU + thetaRight - thetaLeft) * index) / arcSegments;
    points.push([x, bottomY + Math.sin(angle) * bottomRadius, Math.cos(angle) * bottomRadius]);
  }

  const bottomRight: Vec3 = [
    x,
    bottomY + Math.sin(thetaRight) * bottomRadius,
    Math.cos(thetaRight) * bottomRadius,
  ];
  const topRight: Vec3 = [
    x,
    topY + Math.sin(thetaRight) * topRadius,
    Math.cos(thetaRight) * topRadius,
  ];

  for (let index = 1; index <= 3; index += 1) {
    const t = index / 4;
    points.push([
      x,
      bottomRight[1] + (topRight[1] - bottomRight[1]) * t,
      bottomRight[2] + (topRight[2] - bottomRight[2]) * t,
    ]);
  }

  return points;
}

const BORE_X = [-0.6, -0.2, 0.2, 0.6];
const HEAD_BOLT_POSITIONS: Vec2[] = [
  [-0.65, -0.27],
  [-0.65, 0.27],
  [-0.25, -0.27],
  [-0.25, 0.27],
  [0.25, -0.27],
  [0.25, 0.27],
  [0.65, -0.27],
  [0.65, 0.27],
  [-0.45, 0],
  [0.45, 0],
];

/**
 * Geometria procedural detalhada do long block AP-1600.
 *
 * Eixos: X = frente (distribuição) → traseira (volante); Y = altura;
 * Z = lado da admissão (+) / escape (−).
 *
 * Ainda NÃO é um modelo dimensional nem substitui os GLBs reais. As formas,
 * materiais e luzes foram trabalhados para dar leitura mecânica plausível
 * (bloco com galerias e nervuras, cárter estampado, cabeçote com dutos,
 * tampa de válvulas com respiro/tampa de óleo, correia dentada plana,
 * virabrequim/pistões/bielas/árvore de comando com proporções coerentes).
 */
export const PART_VIEWS: PartView[] = [
  {
    partId: "part.engine.block",
    position: [0, 0, 0],
    explode: [0, 0, 0],
    color: "#636970",
    metalness: 0.58,
    roughness: 0.62,
    labelOffset: [0, 0.8, 0],
    meshes: [
      roundedBox([1.54, 0.88, 0.64], [0, -0.01, 0], undefined, 0.045, {
        color: "#5d636a",
        metalness: 0.55,
        roughness: 0.66,
      }),
      roundedBox([1.62, 0.07, 0.72], [0, 0.46, 0], undefined, 0.025, {
        color: "#767c84",
        metalness: 0.62,
        roughness: 0.52,
      }),
      roundedBox([1.58, 0.055, 0.68], [0, -0.445, 0], undefined, 0.018, {
        color: "#555b62",
        metalness: 0.55,
        roughness: 0.68,
      }),
      ...[-0.52, -0.17, 0.18, 0.53].flatMap((x): MeshSpec[] => [
        roundedBox([0.055, 0.68, 0.032], [x, -0.01, 0.326], undefined, 0.014, {
          color: "#4f555c",
          metalness: 0.5,
          roughness: 0.72,
        }),
        roundedBox([0.055, 0.68, 0.032], [x, -0.01, -0.326], undefined, 0.014, {
          color: "#4f555c",
          metalness: 0.5,
          roughness: 0.72,
        }),
      ]),
      ...[-0.45, -0.12, 0.22, 0.5].flatMap((x): MeshSpec[] => [
        cylinder(0.055, 0.055, 0.024, [x, 0.1, 0.332], [HALF_PI, 0, 0], 20, {
          color: "#8f959d",
          metalness: 0.84,
          roughness: 0.3,
        }),
        cylinder(0.055, 0.055, 0.024, [x, 0.1, -0.332], [HALF_PI, 0, 0], 20, {
          color: "#8f959d",
          metalness: 0.84,
          roughness: 0.3,
        }),
      ]),
      ...BORE_X.flatMap((x): MeshSpec[] => [
        cylinder(0.136, 0.136, 0.012, [x, 0.504, 0], undefined, 32, {
          color: "#17181a",
          metalness: 0.25,
          roughness: 0.88,
        }),
        torus(0.143, 0.008, [x, 0.512, 0], [HALF_PI, 0, 0], {
          color: "#9aa0a8",
          metalness: 0.86,
          roughness: 0.26,
        }),
      ]),
      cylinder(0.09, 0.09, 0.05, [0.33, -0.04, 0.34], [HALF_PI, 0, 0], 24, {
        color: "#50565d",
        metalness: 0.6,
        roughness: 0.58,
      }),
      cylinder(0.045, 0.045, 0.055, [0.33, -0.04, 0.345], [HALF_PI, 0, 0], 18, {
        color: "#17181a",
        metalness: 0.2,
        roughness: 0.9,
      }),
    ],
  },
  {
    partId: "part.engine.crankcase",
    position: [0, -0.6, 0],
    explode: [0, -1.0, 0],
    color: "#8d949b",
    metalness: 0.68,
    roughness: 0.52,
    labelOffset: [0, -0.3, 0],
    meshes: [
      roundedBox([1.46, 0.055, 0.64], [0, 0.125, 0], undefined, 0.022, {
        color: "#969ca3",
        metalness: 0.72,
        roughness: 0.48,
      }),
      roundedBox([1.34, 0.16, 0.56], [0, 0.03, 0], undefined, 0.04, {
        color: "#8f969d",
        metalness: 0.66,
        roughness: 0.54,
      }),
      roundedBox([0.96, 0.135, 0.42], [-0.09, -0.1, 0], undefined, 0.04, {
        color: "#858c93",
        metalness: 0.62,
        roughness: 0.57,
      }),
      roundedBox([0.82, 0.034, 0.03], [-0.09, 0.035, 0.286], undefined, 0.012, {
        color: "#747b82",
        metalness: 0.6,
        roughness: 0.58,
      }),
      roundedBox([0.82, 0.034, 0.03], [-0.09, 0.035, -0.286], undefined, 0.012, {
        color: "#747b82",
        metalness: 0.6,
        roughness: 0.58,
      }),
      cylinder(0.058, 0.058, 0.036, [0.2, -0.176, 0.2], undefined, 20, {
        color: "#6b7178",
        metalness: 0.72,
        roughness: 0.44,
      }),
      ...[-0.64, -0.35, -0.06, 0.28, 0.58].flatMap((x): MeshSpec[] => [
        cylinder(0.022, 0.022, 0.022, [x, 0.162, 0.274], undefined, 6, {
          color: "#5a6067",
          metalness: 0.88,
          roughness: 0.3,
        }),
        cylinder(0.022, 0.022, 0.022, [x, 0.162, -0.274], undefined, 6, {
          color: "#5a6067",
          metalness: 0.88,
          roughness: 0.3,
        }),
      ]),
    ],
  },
  {
    partId: "part.engine.crankcase-plug",
    position: [0.2, -0.78, 0.2],
    explode: [0, -1.0, 0],
    color: "#8c9198",
    metalness: 0.85,
    roughness: 0.34,
    labelOffset: [0, -0.16, 0],
    meshes: [
      torus(0.052, 0.011, [0, -0.016, 0], [HALF_PI, 0, 0], {
        color: "#b87333",
        metalness: 0.86,
        roughness: 0.32,
      }),
      cylinder(0.038, 0.038, 0.032, [0, 0.012, 0], undefined, 6, {
        color: "#6d737a",
        metalness: 0.88,
        roughness: 0.3,
      }),
      cylinder(0.03, 0.03, 0.03, [0, -0.038, 0], undefined, 16, {
        color: "#555b62",
        metalness: 0.82,
        roughness: 0.38,
      }),
    ],
  },
  {
    partId: "part.engine.crankcase-gasket",
    position: [0, -0.45, 0],
    explode: [0, -1.0, 0],
    color: "#1d1e20",
    metalness: 0.05,
    roughness: 0.93,
    labelOffset: [0, -0.14, 0],
    meshes: [
      extrude(roundedRectPoints(1.45, 0.62, 0.075, 5), 0.014, [0, 0.005, 0], [-HALF_PI, 0, 0], {
        holes: [reversed(roundedRectPoints(1.28, 0.45, 0.055, 5))],
      }),
    ],
  },
  {
    partId: "part.engine.cylinder-head",
    position: [0, 0.68, 0],
    explode: [0, 0.8, 0],
    color: "#b9bec5",
    metalness: 0.8,
    roughness: 0.35,
    labelOffset: [0, 0.24, 0],
    meshes: [
      roundedBox([1.55, 0.21, 0.68], [0, 0, 0], undefined, 0.036, {
        color: "#b6bbc2",
        metalness: 0.8,
        roughness: 0.36,
      }),
      roundedBox([1.47, 0.034, 0.45], [0, 0.112, 0], undefined, 0.015, {
        color: "#c5cad0",
        metalness: 0.82,
        roughness: 0.3,
      }),
      ...BORE_X.flatMap((x): MeshSpec[] => [
        cylinder(0.08, 0.08, 0.045, [x, 0.01, 0.352], [HALF_PI, 0, 0], 24, {
          color: "#a0a6ae",
          metalness: 0.82,
          roughness: 0.34,
        }),
        cylinder(0.055, 0.055, 0.05, [x, 0.01, 0.358], [HALF_PI, 0, 0], 20, {
          color: "#1b1c1e",
          metalness: 0.25,
          roughness: 0.85,
        }),
        cylinder(0.068, 0.068, 0.04, [x, 0.01, -0.352], [HALF_PI, 0, 0], 22, {
          color: "#8e949c",
          metalness: 0.76,
          roughness: 0.42,
        }),
        cylinder(0.047, 0.047, 0.045, [x, 0.01, -0.358], [HALF_PI, 0, 0], 18, {
          color: "#1d1b19",
          metalness: 0.2,
          roughness: 0.88,
        }),
        cylinder(0.122, 0.122, 0.018, [x, -0.11, 0], undefined, 32, {
          color: "#4d5258",
          metalness: 0.55,
          roughness: 0.55,
        }),
      ]),
    ],
  },
  {
    partId: "part.engine.head-gasket",
    position: [0, 0.55, 0],
    explode: [0, 0.8, 0],
    color: "#555b62",
    metalness: 0.86,
    roughness: 0.32,
    labelOffset: [0, 0.13, 0],
    meshes: [
      extrude(roundedRectPoints(1.57, 0.69, 0.06, 5), 0.012, [0, 0, 0], [-HALF_PI, 0, 0], {
        holes: [
          ...BORE_X.map((x) => reversed(circlePoints(0.127, x, 0, 26))),
          ...HEAD_BOLT_POSITIONS.map(([x, z]) => reversed(circlePoints(0.019, x, z, 10))),
        ],
      }),
    ],
  },
  {
    partId: "part.engine.head-bolts",
    position: [0, 0, 0],
    explode: [0, 1.3, 0],
    color: "#666c73",
    metalness: 0.88,
    roughness: 0.3,
    labelOffset: [0, 0.98, 0],
    meshes: HEAD_BOLT_POSITIONS.flatMap(([x, z]): MeshSpec[] => [
      cylinder(0.018, 0.018, 0.13, [x, 0.71, z], undefined, 16, {
        color: "#5b6168",
        metalness: 0.86,
        roughness: 0.34,
      }),
      cylinder(0.032, 0.032, 0.008, [x, 0.778, z], undefined, 20, {
        color: "#7b8188",
        metalness: 0.9,
        roughness: 0.26,
      }),
      cylinder(0.028, 0.028, 0.03, [x, 0.796, z], undefined, 6, {
        color: "#6e747b",
        metalness: 0.9,
        roughness: 0.28,
      }),
    ]),
  },
  {
    partId: "part.engine.valve-cover",
    position: [0, 0.92, 0],
    explode: [0, 1.5, 0],
    color: "#cbd0d6",
    metalness: 0.85,
    roughness: 0.31,
    labelOffset: [0, 0.28, 0],
    meshes: [
      roundedBox([1.4, 0.06, 0.6], [0, -0.06, 0], undefined, 0.022, {
        color: "#bcc2c8",
        metalness: 0.84,
        roughness: 0.34,
      }),
      extrude(roundedRectPoints(1.27, 0.45, 0.075, 5), 0.115, [0, 0.025, 0], [-HALF_PI, 0, 0], {
        bevel: 0.012,
        bevelSegments: 2,
        color: "#ced3d9",
        metalness: 0.86,
        roughness: 0.29,
      }),
      ...[-0.105, 0, 0.105].map((z) =>
        roundedBox([1.06, 0.024, 0.045], [0, 0.096, z], undefined, 0.012, {
          color: "#d6dbe0",
          metalness: 0.86,
          roughness: 0.27,
        }),
      ),
      cylinder(0.06, 0.066, 0.035, [0.43, 0.09, -0.08], undefined, 24, {
        color: "#bcc2c8",
        metalness: 0.84,
        roughness: 0.34,
      }),
      cylinder(0.08, 0.075, 0.035, [0.43, 0.125, -0.08], undefined, 24, {
        color: "#242528",
        metalness: 0.3,
        roughness: 0.58,
      }),
      torus(0.06, 0.008, [0.43, 0.146, -0.08], [HALF_PI, 0, 0], {
        color: "#3d3f43",
        metalness: 0.4,
        roughness: 0.5,
      }),
      cylinder(0.044, 0.044, 0.075, [-0.53, 0.105, 0.11], undefined, 20, {
        color: "#292a2d",
        metalness: 0.25,
        roughness: 0.66,
      }),
      tube(
        [
          [-0.53, 0.14, 0.11],
          [-0.65, 0.175, 0.13],
          [-0.74, 0.165, 0.21],
        ],
        0.026,
        false,
        { color: "#1c1d1f", metalness: 0.1, roughness: 0.88 },
      ),
      ...[-0.58, -0.2, 0.2, 0.58].flatMap((x): MeshSpec[] => [
        torus(0.03, 0.008, [x, -0.025, 0.24], [HALF_PI, 0, 0], {
          color: "#1e1f21",
          metalness: 0.1,
          roughness: 0.9,
        }),
        cylinder(0.022, 0.022, 0.018, [x, -0.024, 0.24], undefined, 6, {
          color: "#7c8289",
          metalness: 0.9,
          roughness: 0.28,
        }),
        torus(0.03, 0.008, [x, -0.025, -0.24], [HALF_PI, 0, 0], {
          color: "#1e1f21",
          metalness: 0.1,
          roughness: 0.9,
        }),
        cylinder(0.022, 0.022, 0.018, [x, -0.024, -0.24], undefined, 6, {
          color: "#7c8289",
          metalness: 0.9,
          roughness: 0.28,
        }),
      ]),
    ],
  },
  {
    partId: "part.engine.valve-cover-gasket",
    position: [0, 0.82, 0],
    explode: [0, 1.5, 0],
    color: "#1e1f21",
    metalness: 0.05,
    roughness: 0.93,
    labelOffset: [0, 0.13, 0],
    meshes: [
      extrude(roundedRectPoints(1.4, 0.6, 0.075, 5), 0.018, [0, 0.005, 0], [-HALF_PI, 0, 0], {
        holes: [reversed(roundedRectPoints(1.22, 0.42, 0.055, 5))],
      }),
    ],
  },
  {
    partId: "part.engine.camshaft",
    position: [0, 0.68, 0],
    explode: [0, 1.8, 0],
    color: "#aab0b8",
    metalness: 0.86,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.22, 0],
    meshes: [
      cylinder(0.038, 0.038, 1.36, [0, 0, 0], [0, 0, HALF_PI], 24, {
        color: "#9fa5ad",
        metalness: 0.86,
        roughness: 0.3,
      }),
      ...[-0.62, -0.31, 0, 0.31, 0.62].map((x) =>
        cylinder(0.055, 0.055, 0.085, [x, 0, 0], [0, 0, HALF_PI], 24, {
          color: "#b3b9c1",
          metalness: 0.88,
          roughness: 0.26,
        }),
      ),
      ...[-0.58, -0.46, -0.23, -0.11, 0.12, 0.24, 0.47, 0.59].map((x, index) =>
        extrude(
          camLobeShape(0.052, 0.034, index % 2 === 0 ? 0 : Math.PI, 24),
          0.072,
          [x, 0, 0],
          [0, HALF_PI, 0],
          {
            bevel: 0.004,
            bevelSegments: 1,
            color: "#aeb4bc",
            metalness: 0.86,
            roughness: 0.29,
          },
        ),
      ),
      cylinder(0.032, 0.032, 0.12, [-0.75, 0, 0], [0, 0, HALF_PI], 18, {
        color: "#8e949c",
        metalness: 0.86,
        roughness: 0.32,
      }),
      cylinder(0.022, 0.022, 0.028, [-0.815, 0, 0], [0, 0, HALF_PI], 6, {
        color: "#686e75",
        metalness: 0.9,
        roughness: 0.28,
      }),
    ],
  },
  {
    partId: "part.engine.valves",
    position: [0, 0.58, 0],
    explode: [0, 1.2, 0],
    color: "#c4c9cf",
    metalness: 0.85,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.22, 0],
    meshes: BORE_X.flatMap((x) =>
      [-0.15, 0.15].flatMap((z): MeshSpec[] => {
        const isIntake = z > 0;
        const valveColor = isIntake ? "#c8cdd3" : "#989791";
        return [
          cylinder(0.014, 0.014, 0.21, [x, 0.085, z], undefined, 12, {
            color: valveColor,
            metalness: 0.86,
            roughness: 0.28,
          }),
          cylinder(0.018, 0.044, 0.03, [x, -0.015, z], undefined, 24, {
            color: valveColor,
            metalness: 0.86,
            roughness: 0.28,
          }),
          tube(coilPoints(0.024, 5, 0.105, 40), 0.0055, false, {
            position: [x, 0.1, z],
            color: "#5f656c",
            metalness: 0.8,
            roughness: 0.36,
          }),
          cylinder(0.031, 0.031, 0.012, [x, 0.16, z], undefined, 16, {
            color: "#8a9097",
            metalness: 0.84,
            roughness: 0.32,
          }),
        ];
      }),
    ),
  },
  {
    partId: "part.engine.timing-belt",
    position: [0, 0, 0],
    explode: [-1.2, 0.2, 0],
    color: "#17181a",
    metalness: 0.06,
    roughness: 0.88,
    labelOffset: [-0.88, 0.98, 0],
    meshes: [
      belt(timingBeltLoop(-0.88, -0.28, 0.16, 0.65, 0.115), 0.052, 0.022, true, {
        color: "#151618",
        metalness: 0.05,
        roughness: 0.9,
      }),
      gear(0.16, 20, 0.018, 0.055, 0.04, [-0.88, -0.28, 0], [0, HALF_PI, 0], {
        color: "#6d737a",
        metalness: 0.86,
        roughness: 0.32,
      }),
      gear(0.115, 18, 0.014, 0.05, 0.032, [-0.88, 0.65, 0], [0, HALF_PI, 0], {
        color: "#777d84",
        metalness: 0.86,
        roughness: 0.3,
      }),
      cylinder(0.028, 0.028, 0.03, [-0.835, 0.65, 0], [0, 0, HALF_PI], 6, {
        color: "#595f66",
        metalness: 0.9,
        roughness: 0.28,
      }),
    ],
  },
  {
    partId: "part.engine.timing-tensioner",
    position: [-0.88, 0.1, 0.28],
    explode: [-1.2, 0.2, 0.4],
    color: "#7e848b",
    metalness: 0.82,
    roughness: 0.36,
    labelOffset: [0, 0.22, 0],
    meshes: [
      roundedBox([0.045, 0.2, 0.085], [0.035, 0.035, -0.015], undefined, 0.018, {
        color: "#7b8188",
        metalness: 0.82,
        roughness: 0.4,
      }),
      gear(0.062, 16, 0.008, 0.05, 0.022, [0, 0, -0.09], [0, HALF_PI, 0], {
        color: "#858b93",
        metalness: 0.86,
        roughness: 0.34,
      }),
      cylinder(0.025, 0.025, 0.07, [0, 0, -0.09], [0, 0, HALF_PI], 18, {
        color: "#5b6168",
        metalness: 0.86,
        roughness: 0.36,
      }),
      cylinder(0.022, 0.022, 0.026, [0.06, 0, -0.09], [0, 0, HALF_PI], 6, {
        color: "#5a6067",
        metalness: 0.9,
        roughness: 0.28,
      }),
    ],
  },
  {
    partId: "part.engine.crankshaft",
    position: [0, -0.28, 0],
    explode: [0, -1.6, 0],
    color: "#8d939a",
    metalness: 0.86,
    roughness: 0.3,
    internal: true,
    labelOffset: [0, 0.28, 0],
    meshes: [
      ...[-0.64, -0.32, 0, 0.32, 0.64].map((x) =>
        cylinder(0.058, 0.058, 0.09, [x, 0, 0], [0, 0, HALF_PI], 24, {
          color: "#989ea6",
          metalness: 0.88,
          roughness: 0.28,
        }),
      ),
      ...[-0.58, -0.19, 0.19, 0.58].flatMap((x): MeshSpec[] => [
        cylinder(0.045, 0.045, 0.085, [x, -0.02, 0.055], [0, 0, HALF_PI], 22, {
          color: "#858b93",
          metalness: 0.88,
          roughness: 0.3,
        }),
        ...[-0.06, 0.06].flatMap((dx): MeshSpec[] => [
          cylinder(0.088, 0.088, 0.042, [x + dx, -0.015, 0.025], [0, 0, HALF_PI], 24, {
            color: "#747a82",
            metalness: 0.84,
            roughness: 0.34,
          }),
          roundedBox([0.042, 0.13, 0.095], [x + dx, 0.055, -0.05], undefined, 0.02, {
            color: "#6d737a",
            metalness: 0.82,
            roughness: 0.36,
          }),
        ]),
      ]),
      cylinder(0.042, 0.042, 0.13, [-0.73, 0, 0], [0, 0, HALF_PI], 20, {
        color: "#8c929a",
        metalness: 0.86,
        roughness: 0.32,
      }),
      cylinder(0.075, 0.075, 0.05, [0.72, 0, 0], [0, 0, HALF_PI], 28, {
        color: "#7a8088",
        metalness: 0.86,
        roughness: 0.34,
      }),
      cylinder(0.032, 0.032, 0.025, [-0.8, 0, 0], [0, 0, HALF_PI], 6, {
        color: "#5d636a",
        metalness: 0.9,
        roughness: 0.28,
      }),
    ],
  },
  {
    partId: "part.engine.piston",
    position: [0, 0.18, 0],
    explode: [0, 1.1, 0],
    color: "#c9ced4",
    metalness: 0.8,
    roughness: 0.32,
    internal: true,
    labelOffset: [0, 0.32, 0],
    meshes: BORE_X.flatMap((x): MeshSpec[] => [
      lathe(
        [
          [0.104, -0.115],
          [0.119, -0.098],
          [0.123, -0.045],
          [0.123, 0.062],
          [0.121, 0.092],
          [0.11, 0.106],
          [0.055, 0.11],
          [0, 0.11],
        ],
        [x, 0, 0],
        undefined,
        32,
        { color: "#c8cdd3", metalness: 0.8, roughness: 0.3 },
      ),
      ...[0.056, 0.031, 0.006].map((y) =>
        torus(0.122, 0.006, [x, y, 0], [HALF_PI, 0, 0], {
          color: "#2b2c2f",
          metalness: 0.35,
          roughness: 0.62,
        }),
      ),
      cylinder(0.032, 0.032, 0.16, [x, -0.03, 0], [0, 0, HALF_PI], 18, {
        color: "#9da3ab",
        metalness: 0.86,
        roughness: 0.3,
      }),
    ]),
  },
  {
    partId: "part.engine.connecting-rod",
    position: [0, -0.05, 0],
    explode: [0, -1.2, 0],
    color: "#8f959d",
    metalness: 0.84,
    roughness: 0.33,
    internal: true,
    labelOffset: [0, 0.3, 0],
    meshes: BORE_X.flatMap((x): MeshSpec[] => [
      roundedBox([0.044, 0.3, 0.052], [x, -0.065, 0.025], undefined, 0.016, {
        color: "#8d939b",
        metalness: 0.84,
        roughness: 0.34,
      }),
      torus(0.062, 0.018, [x, -0.24, 0.04], [0, HALF_PI, 0], {
        color: "#7c828a",
        metalness: 0.86,
        roughness: 0.32,
      }),
      torus(0.036, 0.013, [x, 0.11, 0.01], [0, HALF_PI, 0], {
        color: "#989ea6",
        metalness: 0.86,
        roughness: 0.3,
      }),
      roundedBox([0.085, 0.03, 0.075], [x, -0.24, 0.04], undefined, 0.012, {
        color: "#777d84",
        metalness: 0.84,
        roughness: 0.36,
      }),
    ]),
  },
  {
    partId: "part.engine.oil-pump",
    position: [0.35, -0.45, 0.1],
    explode: [0.5, -1.2, 0.3],
    color: "#8a9097",
    metalness: 0.78,
    roughness: 0.4,
    internal: true,
    labelOffset: [0, 0.28, 0],
    meshes: [
      cylinder(0.105, 0.105, 0.1, [0, 0, 0], [0, 0, HALF_PI], 28, {
        color: "#8d939a",
        metalness: 0.76,
        roughness: 0.42,
      }),
      cylinder(0.11, 0.11, 0.026, [-0.063, 0, 0], [0, 0, HALF_PI], 28, {
        color: "#a4aab1",
        metalness: 0.82,
        roughness: 0.34,
      }),
      gear(0.055, 14, 0.008, 0.038, 0.018, [-0.095, 0, 0], [0, HALF_PI, 0], {
        color: "#747a82",
        metalness: 0.86,
        roughness: 0.32,
      }),
      cylinder(0.036, 0.036, 0.085, [0.01, 0.08, 0], undefined, 18, {
        color: "#7c828a",
        metalness: 0.78,
        roughness: 0.38,
      }),
      tube(
        [
          [-0.015, -0.08, 0],
          [-0.045, -0.2, -0.02],
          [-0.05, -0.34, 0],
        ],
        0.021,
        false,
        { color: "#787e85", metalness: 0.76, roughness: 0.42 },
      ),
      cylinder(0.062, 0.072, 0.036, [-0.05, -0.355, 0], undefined, 22, {
        color: "#555b62",
        metalness: 0.62,
        roughness: 0.55,
      }),
      cylinder(0.019, 0.019, 0.018, [-0.078, 0.072, 0.072], [0, 0, HALF_PI], 6, {
        color: "#5c6269",
        metalness: 0.88,
        roughness: 0.3,
      }),
    ],
  },
  {
    partId: "part.engine.oil-filter",
    position: [0.45, -0.42, 0.55],
    explode: [0.8, -0.8, 0.9],
    color: "#2f5e8c",
    metalness: 0.34,
    roughness: 0.48,
    labelOffset: [0, 0.24, 0],
    meshes: [
      cylinder(0.112, 0.112, 0.19, [0, 0, 0], [HALF_PI, 0, 0], 32, {
        color: "#2f5e8c",
        metalness: 0.34,
        roughness: 0.48,
      }),
      sphere(0.113, [0, 0, -0.092], [1, 1, 0.36], {
        color: "#2d5985",
        metalness: 0.34,
        roughness: 0.5,
      }),
      cylinder(0.114, 0.114, 0.022, [0, 0, 0.102], [HALF_PI, 0, 0], 32, {
        color: "#9ba1a8",
        metalness: 0.84,
        roughness: 0.32,
      }),
      cylinder(0.028, 0.028, 0.02, [0, 0, 0.122], [HALF_PI, 0, 0], 6, {
        color: "#5f656c",
        metalness: 0.88,
        roughness: 0.3,
      }),
      ...[-0.05, 0, 0.05].map((z) =>
        torus(0.113, 0.005, [0, 0, z], [0, 0, 0], {
          color: "#264d74",
          metalness: 0.3,
          roughness: 0.55,
        }),
      ),
    ],
  },
  {
    partId: "part.engine.dipstick",
    position: [0.55, 0.25, 0.42],
    explode: [0.8, 0.5, 0.7],
    color: "#d1a32c",
    metalness: 0.6,
    roughness: 0.42,
    labelOffset: [0, 0.55, 0],
    meshes: [
      cylinder(0.011, 0.011, 0.5, [0, 0.2, 0], undefined, 10, {
        color: "#9aa0a7",
        metalness: 0.86,
        roughness: 0.3,
      }),
      torus(0.047, 0.012, [0, 0.48, 0], undefined, {
        color: "#d1a32c",
        metalness: 0.55,
        roughness: 0.45,
      }),
    ],
  },
  {
    partId: "part.engine.water-pump",
    position: [-0.78, -0.15, 0.38],
    explode: [-1.1, -0.2, 0.7],
    color: "#989ea5",
    metalness: 0.76,
    roughness: 0.4,
    labelOffset: [0, 0.32, 0],
    meshes: [
      cylinder(0.13, 0.13, 0.14, [0, 0, 0], [0, 0, HALF_PI], 30, {
        color: "#979da4",
        metalness: 0.76,
        roughness: 0.42,
      }),
      torus(0.122, 0.012, [0.01, 0, 0], [0, HALF_PI, 0], {
        color: "#858b92",
        metalness: 0.76,
        roughness: 0.42,
      }),
      cylinder(0.105, 0.105, 0.035, [-0.084, 0, 0], [0, 0, HALF_PI], 26, {
        color: "#a8aeb5",
        metalness: 0.8,
        roughness: 0.34,
      }),
      cylinder(0.03, 0.03, 0.045, [-0.117, 0, 0], [0, 0, HALF_PI], 16, {
        color: "#70767d",
        metalness: 0.84,
        roughness: 0.34,
      }),
      cylinder(0.112, 0.112, 0.048, [-0.15, 0, 0], [0, 0, HALF_PI], 32, {
        color: "#6b7178",
        metalness: 0.82,
        roughness: 0.38,
      }),
      torus(0.107, 0.006, [-0.172, 0, 0], [0, HALF_PI, 0], {
        color: "#5f656c",
        metalness: 0.84,
        roughness: 0.35,
      }),
      torus(0.107, 0.006, [-0.128, 0, 0], [0, HALF_PI, 0], {
        color: "#5f656c",
        metalness: 0.84,
        roughness: 0.35,
      }),
      ...(
        [
          [0.09, 0],
          [-0.09, 0],
          [0, 0.09],
          [0, -0.09],
        ] as Vec2[]
      ).flatMap(([y, z]): MeshSpec[] => [
        cylinder(0.018, 0.018, 0.026, [-0.068, y, z], [0, 0, HALF_PI], 6, {
          color: "#5b6168",
          metalness: 0.88,
          roughness: 0.3,
        }),
      ]),
      tube(
        [
          [0.055, 0.02, 0.075],
          [0.1, 0.115, 0.12],
          [0.12, 0.22, 0.19],
        ],
        0.031,
        false,
        { color: "#9fa5ac", metalness: 0.78, roughness: 0.38 },
      ),
    ],
  },
  {
    partId: "part.engine.intake-manifold",
    position: [0, 0.35, 0.55],
    explode: [0, 0.2, 1.2],
    color: "#adb3ba",
    metalness: 0.78,
    roughness: 0.36,
    labelOffset: [0, 0.52, 0.25],
    meshes: [
      roundedBox([1.26, 0.2, 0.26], [0, 0.2, 0.12], undefined, 0.06, {
        color: "#aeb4bb",
        metalness: 0.78,
        roughness: 0.36,
      }),
      roundedBox([1.46, 0.21, 0.035], [0, -0.04, -0.16], undefined, 0.02, {
        color: "#9da3aa",
        metalness: 0.78,
        roughness: 0.4,
      }),
      ...BORE_X.flatMap((x): MeshSpec[] => [
        tube(
          [
            [x, -0.01, -0.14],
            [x, 0.05, -0.06],
            [x, 0.13, 0.01],
            [x, 0.17, 0.1],
          ],
          0.057,
          false,
          { color: "#a7adb4", metalness: 0.78, roughness: 0.37 },
        ),
        cylinder(0.059, 0.059, 0.022, [x, -0.03, -0.175], [HALF_PI, 0, 0], 22, {
          color: "#1d1e20",
          metalness: 0.25,
          roughness: 0.86,
        }),
      ]),
      cylinder(0.094, 0.094, 0.03, [0, 0.306, 0.12], undefined, 26, {
        color: "#9fa5ac",
        metalness: 0.8,
        roughness: 0.35,
      }),
      cylinder(0.064, 0.064, 0.032, [0, 0.309, 0.12], undefined, 22, {
        color: "#1b1c1e",
        metalness: 0.25,
        roughness: 0.86,
      }),
    ],
  },
  {
    partId: "part.engine.throttle-body",
    position: [0, 0.62, 0.55],
    explode: [0, 0.5, 1.4],
    color: "#959ba3",
    metalness: 0.8,
    roughness: 0.36,
    labelOffset: [0, 0.37, 0],
    meshes: [
      cylinder(0.125, 0.132, 0.11, [0, 0.055, 0], undefined, 30, {
        color: "#989ea6",
        metalness: 0.8,
        roughness: 0.36,
      }),
      cylinder(0.146, 0.146, 0.024, [0, 0.004, 0], undefined, 30, {
        color: "#888e95",
        metalness: 0.8,
        roughness: 0.38,
      }),
      cylinder(0.145, 0.145, 0.024, [0, 0.12, 0], undefined, 30, {
        color: "#afb5bc",
        metalness: 0.82,
        roughness: 0.32,
      }),
      cylinder(0.075, 0.085, 0.1, [0, 0.178, 0], undefined, 26, {
        color: "#8d939b",
        metalness: 0.78,
        roughness: 0.4,
      }),
      cylinder(0.09, 0.09, 0.028, [0, 0.234, 0], undefined, 26, {
        color: "#2a2b2e",
        metalness: 0.3,
        roughness: 0.58,
      }),
      cylinder(0.014, 0.014, 0.03, [0, 0.258, 0], undefined, 12, {
        color: "#6e747b",
        metalness: 0.85,
        roughness: 0.34,
      }),
      cylinder(0.035, 0.035, 0.09, [0.105, 0.155, 0], [0, 0, HALF_PI], 18, {
        color: "#9aa0a8",
        metalness: 0.82,
        roughness: 0.34,
      }),
      tube(
        [
          [0.145, 0.155, 0],
          [0.185, 0.155, 0.035],
          [0.225, 0.13, 0.045],
        ],
        0.015,
        false,
        { color: "#7f858c", metalness: 0.82, roughness: 0.35 },
      ),
      roundedBox([0.055, 0.09, 0.06], [0.13, 0.05, 0.015], undefined, 0.012, {
        color: "#252629",
        metalness: 0.25,
        roughness: 0.62,
      }),
      cylinder(0.012, 0.012, 0.255, [0, 0.057, 0], [0, 0, HALF_PI], 12, {
        color: "#646a71",
        metalness: 0.86,
        roughness: 0.32,
      }),
      tube(
        [
          [-0.1, 0.08, 0.055],
          [-0.155, 0.14, 0.095],
          [-0.17, 0.19, 0.13],
        ],
        0.011,
        false,
        { color: "#222326", metalness: 0.2, roughness: 0.72 },
      ),
    ],
  },
  {
    partId: "part.engine.exhaust-manifold",
    position: [0, 0.3, -0.55],
    explode: [0, 0.2, -1.2],
    color: "#5b534d",
    metalness: 0.34,
    roughness: 0.86,
    labelOffset: [0, 0.52, -0.25],
    meshes: [
      ...BORE_X.flatMap((x): MeshSpec[] => [
        tube(
          [
            [x, 0.12, 0.16],
            [x, 0.065, 0.03],
            [x * 0.62, -0.045, -0.14],
            [x * 0.3, -0.105, -0.22],
          ],
          0.057,
          false,
          {
            color: x < 0 ? "#5d544d" : "#584f49",
            metalness: 0.34,
            roughness: 0.86,
          },
        ),
      ]),
      cylinder(0.063, 0.063, 1.24, [0, -0.11, -0.235], [0, 0, HALF_PI], 24, {
        color: "#514943",
        metalness: 0.32,
        roughness: 0.88,
      }),
      tube(
        [
          [0.1, -0.11, -0.235],
          [0.12, -0.21, -0.255],
          [0.1, -0.31, -0.275],
        ],
        0.054,
        false,
        { color: "#4c443e", metalness: 0.3, roughness: 0.9 },
      ),
      roundedBox([0.17, 0.028, 0.15], [0.1, -0.33, -0.275], undefined, 0.014, {
        color: "#655b53",
        metalness: 0.38,
        roughness: 0.84,
      }),
    ],
  },
  {
    partId: "part.engine.engine-mount",
    position: [0.45, -0.2, -0.55],
    explode: [0.4, -0.6, -0.9],
    color: "#303134",
    metalness: 0.22,
    roughness: 0.84,
    labelOffset: [0, 0.32, 0],
    meshes: [
      roundedBox([0.26, 0.04, 0.2], [0, -0.1, 0], undefined, 0.018, {
        color: "#7b8188",
        metalness: 0.82,
        roughness: 0.36,
      }),
      roundedBox([0.2, 0.13, 0.16], [0, -0.015, 0], undefined, 0.035, {
        color: "#202124",
        metalness: 0.08,
        roughness: 0.92,
      }),
      roundedBox([0.24, 0.045, 0.18], [0, 0.07, 0], undefined, 0.018, {
        color: "#8a9097",
        metalness: 0.84,
        roughness: 0.34,
      }),
      cylinder(0.045, 0.045, 0.2, [0, 0.02, 0], undefined, 18, {
        color: "#6b7178",
        metalness: 0.84,
        roughness: 0.34,
      }),
      cylinder(0.04, 0.04, 0.036, [0, 0.12, 0], undefined, 6, {
        color: "#9aa0a7",
        metalness: 0.88,
        roughness: 0.3,
      }),
      cylinder(0.026, 0.026, 0.23, [0, 0.02, 0], [0, 0, HALF_PI], 14, {
        color: "#727880",
        metalness: 0.84,
        roughness: 0.34,
      }),
    ],
  },
  {
    partId: "part.engine.flywheel",
    position: [0.95, 0, 0],
    explode: [1.4, 0.1, 0],
    color: "#7a8087",
    metalness: 0.84,
    roughness: 0.34,
    labelOffset: [0, 0.58, 0],
    meshes: [
      gear(0.44, 64, 0.022, 0.07, 0.365, [0, 0, 0], [0, HALF_PI, 0], {
        color: "#62686f",
        metalness: 0.86,
        roughness: 0.36,
      }),
      cylinder(0.365, 0.365, 0.075, [0, 0, 0], [0, 0, HALF_PI], 48, {
        color: "#9ba1a8",
        metalness: 0.9,
        roughness: 0.27,
      }),
      cylinder(0.1, 0.1, 0.11, [0, 0, 0], [0, 0, HALF_PI], 34, {
        color: "#7b8188",
        metalness: 0.86,
        roughness: 0.34,
      }),
      ...[0.3, 0.2].map((radius) =>
        torus(radius, 0.005, [-0.04, 0, 0], [0, HALF_PI, 0], {
          color: "#737980",
          metalness: 0.88,
          roughness: 0.32,
        }),
      ),
      ...Array.from({ length: 6 }, (_, index): MeshSpec => {
        const angle = (index / 6) * TAU;
        return cylinder(
          0.018,
          0.018,
          0.026,
          [-0.057, Math.cos(angle) * 0.07, Math.sin(angle) * 0.07],
          [0, 0, HALF_PI],
          6,
          { color: "#555b62", metalness: 0.88, roughness: 0.3 },
        );
      }),
    ],
  },
];

for (const view of PART_VIEWS) {
  const model = PART_MODEL_BY_ID.get(view.partId);
  view.model = model;
  if (model) {
    view.position = model.position;
    view.explode = [model.explode[0] * 0.62, model.explode[1] * 0.62, model.explode[2] * 0.62];
    view.labelOffset = model.labelOffset;
  }
}

export const PART_VIEW_BY_ID: ReadonlyMap<string, PartView> = new Map(
  PART_VIEWS.map((view) => [view.partId, view]),
);

export const INTERNAL_PART_IDS: ReadonlySet<string> = new Set(
  PART_VIEWS.filter((view) => view.internal).map((view) => view.partId),
);

export const EXTERNAL_PART_COUNT = PART_VIEWS.length - INTERNAL_PART_IDS.size;

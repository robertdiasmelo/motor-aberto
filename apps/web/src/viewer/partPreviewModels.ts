import type { Vec3 } from "./explode.js";
import type { MeshSpec } from "./partViews.js";

const H = Math.PI / 2;

type Fin = {
  color?: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  envMapIntensity?: number;
};

const steel: Fin = { color: "#aeb7c0", metalness: 0.82, roughness: 0.3 };
const darkSteel: Fin = { color: "#434c56", metalness: 0.74, roughness: 0.42 };
const castIron: Fin = { color: "#5b6672", metalness: 0.58, roughness: 0.62 };
const aluminum: Fin = { color: "#c1c9d0", metalness: 0.76, roughness: 0.34 };
const chrome: Fin = { color: "#dde3e8", metalness: 0.95, roughness: 0.12, envMapIntensity: 1.3 };
const plastic: Fin = { color: "#1c2025", metalness: 0.06, roughness: 0.66 };
const grayPlastic: Fin = { color: "#39414a", metalness: 0.08, roughness: 0.58 };
const rubber: Fin = { color: "#14171a", metalness: 0.02, roughness: 0.94 };
const red: Fin = { color: "#b22a22", metalness: 0.28, roughness: 0.34, clearcoat: 0.9 };
const amber: Fin = { color: "#e09a3e", metalness: 0.2, roughness: 0.34 };
const copper: Fin = { color: "#c4824b", metalness: 0.78, roughness: 0.32 };
const glass: Fin = { color: "#7fa8bd", metalness: 0.15, roughness: 0.08, clearcoat: 1 };
const seat: Fin = { color: "#8c7d6f", metalness: 0.02, roughness: 0.94 };
const seatInsert: Fin = { color: "#a59585", metalness: 0.02, roughness: 0.92 };
const darkTrim: Fin = { color: "#22272d", metalness: 0.04, roughness: 0.82 };
const blueLiquid: Fin = { color: "#4f9dd4", metalness: 0.05, roughness: 0.2, clearcoat: 0.5 };
const lightLens: Fin = { color: "#e8efe9", metalness: 0.1, roughness: 0.07, clearcoat: 1 };
const redLens: Fin = { color: "#c22b23", metalness: 0.18, roughness: 0.09, clearcoat: 1 };
const amberLens: Fin = { color: "#dd8a22", metalness: 0.16, roughness: 0.1, clearcoat: 1 };
const translucent: Fin = { color: "#c7d4dc", metalness: 0.05, roughness: 0.22, clearcoat: 0.6 };

function b(size: Vec3, position: Vec3, finish: Fin, rotation?: Vec3): MeshSpec {
  return { type: "box", size, position, rotation, ...finish };
}
function rb(size: Vec3, position: Vec3, finish: Fin, radius = 0.06, rotation?: Vec3): MeshSpec {
  return { type: "roundedBox", size, position, radius, rotation, ...finish };
}
function cy(
  top: number,
  bottom: number,
  height: number,
  position: Vec3,
  finish: Fin,
  rotation?: Vec3,
  segments = 24,
): MeshSpec {
  return {
    type: "cylinder",
    radiusTop: top,
    radiusBottom: bottom,
    height,
    position,
    rotation,
    segments,
    ...finish,
  };
}
function to(radius: number, tube: number, position: Vec3, finish: Fin, rotation?: Vec3): MeshSpec {
  return { type: "torus", radius, tube, position, rotation, ...finish };
}
function sp(radius: number, position: Vec3, finish: Fin, scale?: Vec3): MeshSpec {
  return { type: "sphere", radius, position, scale, ...finish };
}
function tu(points: Vec3[], radius: number, finish: Fin, closed = false): MeshSpec {
  return { type: "tube", points, radius, closed, ...finish };
}
function ex(
  shape: Array<[number, number]>,
  depth: number,
  position: Vec3,
  finish: Fin,
  rotation?: Vec3,
): MeshSpec {
  return { type: "extrude", shape, depth, position, rotation, ...finish };
}
function gr(
  radius: number,
  teeth: number,
  toothDepth: number,
  height: number,
  holeRadius: number,
  position: Vec3,
  finish: Fin,
  rotation?: Vec3,
): MeshSpec {
  return {
    type: "gear",
    radius,
    teeth,
    toothDepth,
    height,
    holeRadius,
    position,
    rotation,
    ...finish,
  };
}
function arc(
  outer: number,
  inner: number,
  segments = 16,
  start = 0,
  end = Math.PI,
): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = start + ((end - start) * i) / segments;
    points.push([Math.cos(a) * outer, Math.sin(a) * outer]);
  }
  for (let i = segments; i >= 0; i -= 1) {
    const a = start + ((end - start) * i) / segments;
    points.push([Math.cos(a) * inner, Math.sin(a) * inner]);
  }
  return points;
}
function coil(
  cx: number,
  bottom: number,
  top: number,
  radius: number,
  turns: number,
  tubeRadius: number,
  finish: Fin,
): MeshSpec {
  const points: Vec3[] = [];
  const steps = Math.round(turns * 22);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    points.push([
      cx + Math.cos(angle) * radius,
      bottom + (top - bottom) * t,
      Math.sin(angle) * radius,
    ]);
  }
  return tu(points, tubeRadius, finish);
}

function coilSpring(turns = 6): MeshSpec[] {
  return [
    coil(0, -0.55, 0.55, 0.3, turns, 0.055, steel),
    cy(0.36, 0.36, 0.05, [0, -0.58, 0], darkSteel),
    cy(0.36, 0.36, 0.05, [0, 0.58, 0], darkSteel),
  ];
}

export const PART_PREVIEW_MODELS: Readonly<Record<string, MeshSpec[]>> = {
  // Carroceria
  "part.body.shell": [
    rb([2.6, 0.48, 1.28], [0, 0, 0], red, 0.16),
    rb([1.45, 0.42, 1.04], [0.1, 0.44, 0], red, 0.16),
    rb([0.92, 0.22, 1.06], [0.04, 0.44, 0], glass, 0.1),
    rb([1.05, 0.04, 0.96], [0.18, 0.66, 0], red, 0.03),
    b([0.02, 0.2, 0.82], [-0.64, 0.38, 0], glass, [0, 0, -0.45]),
    b([0.02, 0.2, 0.82], [0.87, 0.36, 0], glass, [0, 0, 0.55]),
    rb([0.08, 0.1, 0.28], [-1.3, 0.02, 0.4], lightLens, 0.03),
    rb([0.08, 0.1, 0.28], [-1.3, 0.02, -0.4], lightLens, 0.03),
    rb([0.06, 0.13, 0.24], [1.3, 0.04, 0.42], redLens, 0.03),
    rb([0.06, 0.13, 0.24], [1.3, 0.04, -0.42], redLens, 0.03),
    rb([0.12, 0.13, 1.45], [-1.34, -0.18, 0], darkTrim, 0.04),
    rb([0.12, 0.13, 1.45], [1.34, -0.18, 0], darkTrim, 0.04),
    cy(0.28, 0.28, 0.15, [-0.78, -0.24, 0.58], rubber, [H, 0, 0]),
    cy(0.28, 0.28, 0.15, [-0.78, -0.24, -0.58], rubber, [H, 0, 0]),
    cy(0.28, 0.28, 0.15, [0.78, -0.24, 0.58], rubber, [H, 0, 0]),
    cy(0.28, 0.28, 0.15, [0.78, -0.24, -0.58], rubber, [H, 0, 0]),
  ],
  "part.body.bumpers": [
    rb([0.26, 0.22, 1.7], [-0.5, 0.02, 0], darkTrim, 0.08),
    rb([0.26, 0.22, 1.7], [0.5, 0.02, 0], darkTrim, 0.08),
    rb([0.3, 0.08, 1.62], [-0.5, -0.09, 0], grayPlastic, 0.04),
    rb([0.3, 0.08, 1.62], [0.5, -0.09, 0], grayPlastic, 0.04),
    b([0.25, 0.08, 0.12], [-0.65, 0.02, 0.45], darkSteel),
    b([0.25, 0.08, 0.12], [-0.65, 0.02, -0.45], darkSteel),
    b([0.25, 0.08, 0.12], [0.65, 0.02, 0.45], darkSteel),
    b([0.25, 0.08, 0.12], [0.65, 0.02, -0.45], darkSteel),
  ],
  "part.body.floor-pan": [
    rb([2.5, 0.08, 1.2], [0, 0, 0], steel, 0.04),
    rb([0.08, 0.22, 0.4], [0.15, 0.1, 0], darkSteel, 0.04),
    rb([1.9, 0.05, 0.08], [0.1, 0.08, 0.44], darkSteel, 0.02),
    rb([1.9, 0.05, 0.08], [0.1, 0.08, -0.44], darkSteel, 0.02),
    ...[-0.9, -0.45, 0, 0.45, 0.9].map(
      (x): MeshSpec => b([0.07, 0.1, 1.05], [x, -0.07, 0], darkSteel),
    ),
    cy(0.09, 0.09, 0.06, [1.05, 0.04, 0.35], rubber),
  ],
  "part.body.doors-hatch": [
    rb([0.92, 0.82, 0.07], [-0.55, 0.05, 0.38], red, 0.06),
    rb([0.92, 0.82, 0.07], [0.55, 0.05, 0.38], red, 0.06),
    rb([0.76, 0.26, 0.04], [-0.55, 0.28, 0.42], glass, 0.04),
    rb([0.76, 0.26, 0.04], [0.55, 0.28, 0.42], glass, 0.04),
    rb([0.1, 0.11, 0.03], [0.15, -0.02, 0.43], chrome, 0.03),
    rb([0.1, 0.11, 0.03], [0.85, -0.02, 0.43], chrome, 0.03),
    rb([1.1, 0.72, 0.07], [0.1, 0.17, -0.46], red, 0.07, [0.22, 0, 0]),
    rb([0.9, 0.3, 0.04], [0.1, 0.3, -0.49], glass, 0.04, [0.22, 0, 0]),
    cy(0.055, 0.055, 0.16, [-0.42, 0.42, -0.44], darkSteel),
    cy(0.055, 0.055, 0.16, [0.62, 0.42, -0.44], darkSteel),
  ],
  // Freios
  "part.brakes.front-disc": [
    cy(0.62, 0.62, 0.08, [0, 0, 0], steel, [H, 0, 0], 36),
    cy(0.43, 0.43, 0.09, [0, 0, 0], chrome, [H, 0, 0], 32),
    cy(0.2, 0.2, 0.16, [0, 0, 0], darkSteel, [H, 0, 0]),
    ...Array.from({ length: 8 }, (_, i): MeshSpec => {
      const a = (i / 8) * Math.PI * 2;
      return cy(
        0.045,
        0.045,
        0.1,
        [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0],
        darkSteel,
        [H, 0, 0],
        12,
      );
    }),
    rb([0.28, 0.62, 0.22], [0.52, 0.16, 0], red, 0.08),
    rb([0.115, 0.5, 0.085], [0.43, 0.16, 0.12], amber, 0.03),
    rb([0.115, 0.5, 0.085], [0.43, 0.16, -0.12], amber, 0.03),
    cy(0.045, 0.045, 0.3, [0.52, -0.36, 0], darkSteel),
  ],
  "part.brakes.front-pad": [
    rb([0.48, 0.16, 0.72], [-0.22, 0, 0], steel, 0.05),
    rb([0.42, 0.17, 0.6], [-0.4, 0, 0], amber, 0.05),
    rb([0.48, 0.16, 0.72], [0.22, 0, 0], steel, 0.05),
    rb([0.42, 0.17, 0.6], [0.4, 0, 0], amber, 0.05),
    b([0.02, 0.18, 0.12], [-0.4, 0, 0.12], darkTrim),
    b([0.02, 0.18, 0.12], [-0.4, 0, -0.12], darkTrim),
    b([0.02, 0.18, 0.12], [0.4, 0, 0.12], darkTrim),
    b([0.02, 0.18, 0.12], [0.4, 0, -0.12], darkTrim),
  ],
  "part.brakes.rear-drum": [
    cy(0.64, 0.64, 0.34, [0, 0, 0], darkSteel, [H, 0, 0], 32),
    cy(0.58, 0.58, 0.36, [0.02, 0, 0], steel, [H, 0, 0], 32),
    cy(0.28, 0.28, 0.42, [0, 0, 0], darkSteel, [H, 0, 0]),
    cy(0.12, 0.12, 0.46, [0, 0, 0], chrome, [H, 0, 0]),
    ...Array.from({ length: 5 }, (_, i): MeshSpec => {
      const a = (i / 5) * Math.PI * 2;
      return cy(0.055, 0.055, 0.06, [0.21, Math.cos(a) * 0.42, Math.sin(a) * 0.42], chrome, [
        H,
        0,
        0,
      ]);
    }),
  ],
  "part.brakes.rear-shoe": [
    ex(arc(0.64, 0.53, 18, -0.25, Math.PI * 1.1), 0.34, [0, 0, 0], steel),
    ex(arc(0.56, 0.51, 18, -0.2, Math.PI * 1.05), 0.4, [0, 0, 0], amber),
    cy(0.055, 0.055, 0.44, [-0.52, 0.02, 0], darkSteel),
    cy(0.055, 0.055, 0.44, [0.5, 0.08, 0], darkSteel),
    tu(
      [
        [-0.44, 0.08, 0.22],
        [0, 0.18, 0.25],
        [0.42, 0.12, 0.22],
      ],
      0.025,
      darkSteel,
    ),
  ],
  "part.brakes.master-cylinder": [
    cy(0.2, 0.2, 0.95, [0.32, 0, 0], steel, [0, 0, H], 28),
    cy(0.25, 0.25, 0.12, [-0.18, 0, 0], darkSteel, [0, 0, H], 28),
    rb([0.48, 0.3, 0.32], [-0.22, 0.26, 0], translucent, 0.07),
    rb([0.42, 0.12, 0.26], [-0.22, 0.23, 0], blueLiquid, 0.04),
    cy(0.1, 0.1, 0.07, [-0.22, 0.45, 0], plastic),
    tu(
      [
        [0.78, 0.08, 0],
        [0.98, 0.08, 0.12],
        [1.1, 0.08, 0.3],
      ],
      0.055,
      darkSteel,
    ),
    tu(
      [
        [0.78, -0.1, 0],
        [0.98, -0.1, -0.12],
        [1.1, -0.1, -0.3],
      ],
      0.055,
      darkSteel,
    ),
    cy(0.06, 0.06, 0.08, [0.98, 0.08, 0.12], amber),
    cy(0.06, 0.06, 0.08, [0.98, -0.1, -0.12], amber),
  ],
  "part.brakes.brake-booster": [
    cy(0.58, 0.58, 0.3, [-0.2, 0, 0], plastic, [0, 0, H], 36),
    cy(0.44, 0.44, 0.32, [-0.2, 0, 0], darkSteel, [0, 0, H], 32),
    cy(0.24, 0.24, 0.55, [0.4, 0, 0], steel, [0, 0, H], 28),
    rb([0.36, 0.24, 0.26], [0.38, 0.25, 0], translucent, 0.06),
    rb([0.3, 0.1, 0.2], [0.38, 0.22, 0], blueLiquid, 0.03),
    cy(0.08, 0.08, 0.22, [-0.72, 0.1, 0], darkSteel),
    tu(
      [
        [-0.7, 0.22, 0],
        [-0.9, 0.35, 0.14],
        [-1.08, 0.36, 0.26],
      ],
      0.055,
      rubber,
    ),
  ],
  "part.brakes.brake-lines": [
    tu(
      [
        [-0.9, 0.25, 0.1],
        [-0.4, 0.42, 0.24],
        [0.15, 0.1, 0.28],
        [0.72, 0.28, 0.12],
      ],
      0.035,
      steel,
    ),
    tu(
      [
        [-0.9, -0.25, -0.1],
        [-0.35, -0.46, -0.2],
        [0.22, -0.06, -0.28],
        [0.75, -0.3, -0.1],
      ],
      0.035,
      steel,
    ),
    tu(
      [
        [0.72, 0.28, 0.12],
        [0.92, 0.16, 0.08],
        [1.05, 0.18, 0.02],
      ],
      0.05,
      rubber,
    ),
    tu(
      [
        [0.75, -0.3, -0.1],
        [0.94, -0.18, -0.08],
        [1.06, -0.2, -0.02],
      ],
      0.05,
      rubber,
    ),
    cy(0.08, 0.08, 0.12, [-0.96, 0.25, 0.1], darkSteel, [0, 0, H]),
    cy(0.08, 0.08, 0.12, [-0.96, -0.25, -0.1], darkSteel, [0, 0, H]),
    cy(0.06, 0.06, 0.1, [1.1, 0.18, 0.02], amber),
    cy(0.06, 0.06, 0.1, [1.1, -0.2, -0.02], amber),
  ],
  "part.brakes.rear-wheel-cylinder": [
    cy(0.22, 0.22, 0.56, [0, 0, 0], steel, [0, 0, H], 24),
    cy(0.25, 0.25, 0.07, [-0.24, 0, 0], darkSteel, [0, 0, H]),
    cy(0.25, 0.25, 0.07, [0.24, 0, 0], darkSteel, [0, 0, H]),
    cy(0.15, 0.2, 0.16, [-0.38, 0, 0], rubber, [0, 0, H]),
    cy(0.15, 0.2, 0.16, [0.38, 0, 0], rubber, [0, 0, H]),
    cy(0.035, 0.035, 0.22, [-0.54, 0, 0], steel, [0, 0, H]),
    cy(0.035, 0.035, 0.22, [0.54, 0, 0], steel, [0, 0, H]),
    cy(0.05, 0.05, 0.09, [0, 0.22, 0], amber),
  ],
  // Cabine
  "part.cabin.front-seats": [
    ...[-0.42, 0.42].flatMap((z): MeshSpec[] => [
      rb([0.52, 0.14, 0.44], [0, -0.16, z], seat, 0.1),
      rb([0.34, 0.03, 0.24], [0, -0.075, z], seatInsert, 0.02),
      rb([0.15, 0.64, 0.44], [-0.25, 0.22, z], seat, 0.1, [0, 0, 0.1]),
      rb([0.03, 0.38, 0.23], [-0.17, 0.2, z], seatInsert, 0.02, [0, 0, 0.1]),
      rb([0.13, 0.2, 0.25], [-0.29, 0.6, z], seat, 0.07, [0, 0, 0.1]),
      cy(0.02, 0.02, 0.12, [-0.25, 0.48, z + 0.07], chrome),
      cy(0.02, 0.02, 0.12, [-0.25, 0.48, z - 0.07], chrome),
      rb([0.52, 0.04, 0.38], [0, -0.3, z], darkSteel, 0.02),
    ]),
  ],
  "part.cabin.rear-seat": [
    rb([0.54, 0.16, 1.3], [0, -0.14, 0], seat, 0.11),
    rb([0.36, 0.035, 0.98], [0.02, -0.05, 0], seatInsert, 0.02),
    rb([0.18, 0.62, 1.26], [-0.26, 0.22, 0], seat, 0.11, [0, 0, 0.14]),
    rb([0.035, 0.38, 0.92], [-0.15, 0.2, 0], seatInsert, 0.02, [0, 0, 0.14]),
    rb([0.14, 0.22, 0.3], [-0.33, 0.62, -0.4], seat, 0.07, [0, 0, 0.14]),
    rb([0.14, 0.22, 0.3], [-0.33, 0.62, 0.4], seat, 0.07, [0, 0, 0.14]),
    rb([0.56, 0.04, 1.24], [0, -0.3, 0], darkSteel, 0.02),
  ],
  "part.cabin.seat-belts": [
    b([0.05, 1.25, 0.018], [0, 0.05, 0.16], darkTrim, [0.35, 0, 0.12]),
    b([0.05, 0.8, 0.018], [-0.15, -0.28, 0.3], darkTrim, [0.56, 0, 0]),
    rb([0.16, 0.2, 0.08], [0.02, -0.35, 0.2], steel, 0.03),
    rb([0.08, 0.1, 0.04], [0.02, -0.35, 0.245], red, 0.02),
    cy(0.11, 0.11, 0.06, [0.15, 0.68, 0.32], darkSteel, [0, 0, H]),
    b([0.07, 1.25, 0.018], [0.6, 0.05, -0.16], darkTrim, [-0.35, 0, -0.12]),
    b([0.07, 0.8, 0.018], [0.75, -0.28, -0.3], darkTrim, [-0.56, 0, 0]),
    rb([0.16, 0.2, 0.08], [0.58, -0.35, -0.2], steel, 0.03),
    rb([0.08, 0.1, 0.04], [0.58, -0.35, -0.245], red, 0.02),
    cy(0.11, 0.11, 0.06, [0.45, 0.68, -0.32], darkSteel, [0, 0, H]),
  ],
  "part.cabin.steering-wheel": [
    to(0.62, 0.085, [-0.15, 0, 0], rubber, [0, H, 0]),
    to(0.4, 0.025, [-0.15, 0, 0], darkTrim, [0, H, 0]),
    rb([0.14, 0.3, 0.3], [-0.15, 0, 0], plastic, 0.07),
    cy(0.12, 0.12, 0.06, [-0.07, 0, 0], chrome, [0, 0, H]),
    b([0.085, 0.1, 0.45], [-0.15, 0, 0.3], darkTrim),
    b([0.085, 0.1, 0.45], [-0.15, 0, -0.3], darkTrim),
    b([0.085, 0.45, 0.1], [-0.15, -0.28, 0], darkTrim),
    cy(0.11, 0.11, 0.7, [-0.55, 0, 0], plastic, [0, 0, H]),
    cy(0.05, 0.05, 0.35, [-0.45, 0.06, 0.2], darkSteel, [0, 0.55, 0.2]),
  ],
  "part.cabin.interior-trim": [
    rb([0.5, 0.42, 1.4], [-0.55, 0.05, 0], darkTrim, 0.12),
    rb([0.42, 0.11, 1.34], [-0.52, 0.3, 0], plastic, 0.05),
    rb([0.35, 0.16, 1.24], [-0.18, -0.24, 0], darkTrim, 0.04),
    rb([0.22, 0.18, 0.28], [-0.28, 0.05, 0], grayPlastic, 0.04),
    rb([1.7, 0.05, 0.2], [0.18, 0.02, 0.46], darkTrim, 0.03),
    rb([1.7, 0.05, 0.2], [0.18, 0.02, -0.46], darkTrim, 0.03),
    rb([0.26, 0.08, 0.56], [-0.06, -0.18, 0.62], darkTrim, 0.05),
    rb([0.26, 0.08, 0.56], [-0.06, -0.18, -0.62], darkTrim, 0.05),
    rb([0.8, 0.12, 0.28], [0.4, -0.2, 0.2], grayPlastic, 0.04),
  ],
  // Conforto
  "part.comfort.door-locks": [
    rb([0.7, 0.62, 0.12], [-0.18, 0, 0], steel, 0.06),
    cy(0.19, 0.19, 0.18, [-0.35, 0.1, 0.12], chrome, [H, 0, 0]),
    rb([0.1, 0.18, 0.08], [-0.35, 0.1, 0.24], plastic, 0.03),
    rb([0.22, 0.2, 0.1], [0.28, 0.08, 0.08], plastic, 0.04),
    rb([0.26, 0.16, 0.08], [0.38, -0.08, 0.08], darkSteel, 0.03),
    tu(
      [
        [-0.2, 0.05, 0.04],
        [0.05, 0.16, 0.04],
        [0.25, 0.08, 0.06],
      ],
      0.035,
      steel,
    ),
    cy(0.05, 0.05, 0.2, [0.18, -0.22, 0], darkSteel),
  ],
  "part.comfort.window-regulators": [
    cy(0.31, 0.31, 0.1, [-0.15, 0, 0.08], steel, [H, 0, 0], 28),
    cy(0.18, 0.18, 0.14, [-0.15, 0, 0.08], darkSteel, [H, 0, 0]),
    b([1.05, 0.07, 0.035], [0.05, 0.24, 0.1], steel, [0, 0, 0.32]),
    b([1.05, 0.07, 0.035], [0.05, 0.24, 0.12], steel, [0, 0, -0.32]),
    rb([0.64, 0.5, 0.03], [0.08, 0.15, -0.04], glass, 0.03),
    cy(0.11, 0.11, 0.34, [-0.15, 0, 0.25], darkTrim, [H, 0, 0]),
    cy(0.035, 0.035, 0.2, [-0.15, 0.02, 0.42], steel, [H, 0.6, 0]),
    cy(0.07, 0.07, 0.07, [-0.15, -0.02, 0.5], chrome, [H, 0, 0]),
  ],
  "part.comfort.exterior-mirrors": [
    ...[-0.52, 0.52].flatMap((z): MeshSpec[] => [
      rb([0.42, 0.36, 0.3], [-0.28, 0.02, z], red, 0.13),
      rb([0.34, 0.26, 0.04], [-0.19, 0.02, z], glass, 0.06),
      rb([0.14, 0.12, 0.16], [-0.5, -0.12, z], darkTrim, 0.04),
      cy(0.055, 0.055, 0.22, [-0.44, -0.2, z], plastic),
    ]),
  ],
  "part.comfort.radio": [
    rb([1.15, 0.55, 0.28], [0, 0, 0], plastic, 0.06),
    rb([0.48, 0.22, 0.04], [-0.2, 0.08, 0.145], blueLiquid, 0.025),
    cy(0.095, 0.095, 0.06, [-0.4, -0.14, 0.16], darkSteel, [H, 0, 0]),
    cy(0.095, 0.095, 0.06, [0.4, -0.14, 0.16], darkSteel, [H, 0, 0]),
    ...[0.05, 0.15, 0.25, 0.35].map(
      (x): MeshSpec => b([0.07, 0.12, 0.03], [x - 0.2, -0.13, 0.15], amber),
    ),
    b([0.2, 0.055, 0.02], [-0.15, 0.21, 0.15], darkSteel),
    tu(
      [
        [-0.35, -0.1, -0.14],
        [-0.55, -0.2, -0.28],
        [-0.68, -0.36, -0.34],
      ],
      0.035,
      darkSteel,
    ),
  ],
  "part.comfort.speakers": [
    ...[-0.42, 0.42].flatMap((x): MeshSpec[] => [
      cy(0.36, 0.36, 0.1, [x, 0, 0], plastic, [H, 0, 0], 28),
      to(0.34, 0.04, [x, 0, 0.07], chrome, [0, 0, 0]),
      cy(0.25, 0.13, 0.11, [x, 0, 0.08], grayPlastic, [H, 0, 0], 28),
      sp(0.11, [x, 0, 0.11], darkSteel),
    ]),
    rb([0.26, 0.38, 0.12], [0, 0, -0.1], darkTrim, 0.04),
  ],
  // Arrefecimento
  "part.cooling.radiator": [
    rb([1.25, 0.92, 0.16], [0, 0, 0], darkSteel, 0.05),
    ...Array.from(
      { length: 11 },
      (_, i): MeshSpec => b([0.035, 0.78, 0.2], [-0.45 + i * 0.09, 0, 0], steel),
    ),
    rb([0.13, 1.02, 0.22], [-0.64, 0, 0], plastic, 0.04),
    rb([0.13, 1.02, 0.22], [0.64, 0, 0], plastic, 0.04),
    tu(
      [
        [-0.62, 0.4, 0],
        [-0.8, 0.58, 0.1],
        [-0.94, 0.68, 0.22],
      ],
      0.065,
      rubber,
    ),
    tu(
      [
        [0.62, -0.4, 0],
        [0.82, -0.56, -0.1],
        [0.95, -0.64, -0.24],
      ],
      0.065,
      rubber,
    ),
    cy(0.1, 0.1, 0.08, [-0.64, 0.52, 0], amber),
  ],
  "part.cooling.radiator-fan": [
    to(0.54, 0.06, [0, 0, 0], darkTrim, [0, 0, 0]),
    cy(0.46, 0.46, 0.12, [0, 0, 0], darkTrim, [H, 0, 0], 24),
    ...Array.from({ length: 5 }, (_, i): MeshSpec => {
      const a = (i / 5) * Math.PI * 2;
      return b([0.38, 0.22, 0.05], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.06], steel, [
        0,
        0,
        a + 0.5,
      ]);
    }),
    cy(0.15, 0.15, 0.2, [0, 0, 0.02], darkSteel, [H, 0, 0]),
    cy(0.06, 0.06, 0.24, [0, 0, 0.05], amber, [H, 0, 0]),
  ],
  "part.cooling.thermostat": [
    cy(0.36, 0.36, 0.34, [0, 0, 0], steel, [H, 0, 0], 28),
    cy(0.28, 0.28, 0.38, [0, 0, 0], darkSteel, [H, 0, 0], 28),
    cy(0.13, 0.13, 0.26, [0, 0, 0.15], aluminum, [H, 0, 0]),
    tu(
      [
        [-0.18, 0, -0.18],
        [-0.34, 0.08, -0.3],
        [-0.52, 0.1, -0.4],
      ],
      0.1,
      aluminum,
    ),
    cy(0.2, 0.2, 0.06, [-0.06, 0, 0.22], amber, [H, 0, 0]),
    coil(0, -0.2, 0.2, 0.13, 4, 0.025, chrome),
  ],
  "part.cooling.radiator-hoses": [
    tu(
      [
        [-0.85, 0.2, 0],
        [-0.45, 0.55, 0.1],
        [0.05, 0.05, 0.1],
        [0.55, 0.42, 0],
      ],
      0.11,
      rubber,
    ),
    tu(
      [
        [-0.85, -0.26, 0],
        [-0.3, -0.58, -0.08],
        [0.25, -0.2, -0.08],
        [0.85, -0.42, 0],
      ],
      0.095,
      rubber,
    ),
    cy(0.145, 0.145, 0.07, [-0.78, 0.17, 0.02], steel, [0.4, 0, 0.2]),
    cy(0.145, 0.145, 0.07, [0.5, 0.38, 0], steel, [0, 0, 0.3]),
    cy(0.125, 0.125, 0.07, [-0.78, -0.23, 0], steel, [-0.2, 0, 0.15]),
    cy(0.125, 0.125, 0.07, [0.78, -0.39, 0], steel, [0, 0, -0.25]),
  ],
  "part.cooling.coolant-reservoir": [
    rb([1.05, 0.78, 0.62], [0, 0, 0], translucent, 0.16),
    rb([0.9, 0.42, 0.48], [0, -0.12, 0], blueLiquid, 0.12),
    cy(0.17, 0.17, 0.11, [0, 0.46, 0], amber),
    cy(0.07, 0.07, 0.1, [0, 0.54, 0], darkSteel),
    b([0.02, 0.34, 0.4], [-0.53, -0.08, 0], red),
    b([0.02, 0.2, 0.4], [-0.53, -0.15, 0], blueLiquid),
  ],
  // Elétrica
  "part.ignition.alternator": [
    cy(0.48, 0.48, 0.78, [0, 0, 0], aluminum, [0, 0, H], 32),
    ...Array.from({ length: 8 }, (_, i): MeshSpec => {
      const a = (i / 8) * Math.PI * 2;
      return b([0.42, 0.07, 0.11], [-0.16, Math.cos(a) * 0.46, Math.sin(a) * 0.46], darkSteel, [
        a,
        0,
        0,
      ]);
    }),
    cy(0.36, 0.36, 0.16, [-0.55, 0, 0], darkSteel, [0, 0, H]),
    cy(0.25, 0.25, 0.2, [-0.66, 0, 0], steel, [0, 0, H]),
    to(0.25, 0.055, [-0.76, 0, 0], darkSteel, [0, H, 0]),
    cy(0.11, 0.11, 0.1, [-0.78, 0, 0], chrome, [0, 0, H]),
    cy(0.11, 0.11, 0.14, [0.25, 0.45, 0], copper),
    cy(0.11, 0.11, 0.14, [0.25, -0.45, 0], copper),
    rb([0.28, 0.24, 0.2], [0.15, 0.02, 0.45], darkSteel, 0.05),
  ],
  "part.electrical.battery": [
    rb([1.25, 0.8, 0.68], [0, 0, 0], plastic, 0.1),
    rb([1.18, 0.09, 0.62], [0, 0.39, 0], darkTrim, 0.04),
    cy(0.115, 0.115, 0.14, [-0.42, 0.5, 0], red),
    cy(0.115, 0.115, 0.14, [0.42, 0.5, 0], darkSteel),
    b([0.03, 0.36, 0.35], [0.63, 0.02, 0], lightLens),
    b([0.3, 0.045, 0.03], [0.63, 0.12, 0], red),
    b([0.3, 0.045, 0.03], [0.63, -0.04, 0], darkSteel),
    cy(0.05, 0.05, 0.55, [-0.42, 0.32, 0.15], darkSteel, [H, 0, 0]),
    cy(0.05, 0.05, 0.55, [-0.42, 0.32, -0.15], darkSteel, [H, 0, 0]),
    rb([1.36, 0.14, 0.76], [0, -0.44, 0], darkSteel, 0.04),
  ],
  "part.electrical.starter-motor": [
    cy(0.38, 0.38, 1.0, [0, 0, 0], darkSteel, [0, 0, H], 28),
    cy(0.4, 0.4, 0.12, [0.46, 0, 0], aluminum, [0, 0, H]),
    cy(0.24, 0.24, 0.3, [0.62, 0, 0], darkSteel, [0, 0, H]),
    gr(0.22, 12, 0.05, 0.18, 0.09, [0.82, 0, 0], steel, [0, H, 0]),
    rb([0.32, 0.34, 0.38], [-0.22, 0.38, 0], grayPlastic, 0.08),
    cy(0.07, 0.07, 0.14, [-0.42, 0.56, 0], copper),
    cy(0.07, 0.07, 0.14, [0.02, 0.56, 0], copper),
    rb([0.32, 0.38, 0.24], [0.44, 0, 0.28], darkSteel, 0.05),
  ],
  "part.electrical.fuse-box": [
    rb([1.15, 0.78, 0.42], [0, 0, 0], plastic, 0.09),
    rb([0.98, 0.1, 0.3], [0, 0.41, 0], grayPlastic, 0.03),
    ...[-0.35, -0.2, -0.05, 0.1, 0.25, 0.4].map(
      (x, i): MeshSpec =>
        rb(
          [0.09, 0.18, 0.12],
          [x, 0.5, 0.02],
          [amber, blueLiquid, red, grayPlastic, steel, amber][i] ?? amber,
          0.02,
        ),
    ),
    ...[-0.25, 0.0, 0.25].map(
      (x): MeshSpec => rb([0.18, 0.22, 0.2], [x, 0.47, -0.1], darkTrim, 0.03),
    ),
    tu(
      [
        [-0.45, -0.36, 0],
        [-0.65, -0.5, 0.12],
        [-0.82, -0.58, 0.24],
      ],
      0.07,
      rubber,
    ),
  ],
  "part.electrical.ground-cables": [
    tu(
      [
        [-0.75, 0.1, 0],
        [-0.35, 0.42, 0.12],
        [0.2, -0.05, 0.12],
        [0.72, 0.2, 0],
      ],
      0.085,
      rubber,
    ),
    tu(
      [
        [-0.7, -0.4, 0],
        [-0.25, -0.58, -0.08],
        [0.3, -0.24, -0.08],
        [0.78, -0.42, 0],
      ],
      0.075,
      rubber,
    ),
    to(0.15, 0.045, [-0.8, 0.1, 0], steel, [0, H, 0]),
    to(0.15, 0.045, [0.77, 0.2, 0], steel, [0, H, 0]),
    to(0.13, 0.04, [-0.75, -0.4, 0], steel, [0, H, 0]),
    to(0.13, 0.04, [0.82, -0.42, 0], steel, [0, H, 0]),
    b([0.03, 0.42, 0.24], [0.04, 0.28, 0], steel),
  ],
  // Alimentação e escape
  "part.fuel-exhaust.fuel-pump": [
    cy(0.34, 0.34, 0.78, [0, 0, 0], darkSteel, [0, 0, H], 28),
    cy(0.38, 0.38, 0.1, [-0.38, 0, 0], aluminum, [0, 0, H]),
    cy(0.38, 0.38, 0.1, [0.38, 0, 0], aluminum, [0, 0, H]),
    cy(0.16, 0.16, 0.18, [-0.16, 0.4, 0], plastic),
    cy(0.07, 0.07, 0.32, [-0.16, 0.6, 0], steel),
    cy(0.09, 0.09, 0.22, [0.34, -0.1, 0], copper, [0, 0, H]),
    tu(
      [
        [0.45, -0.1, 0],
        [0.62, -0.22, 0.12],
        [0.8, -0.3, 0.24],
      ],
      0.06,
      rubber,
    ),
  ],
  "part.fuel-exhaust.fuel-filter": [
    cy(0.3, 0.3, 0.86, [0, 0, 0], steel, [0, 0, H], 28),
    cy(0.22, 0.22, 0.9, [0, 0, 0], amber, [0, 0, H], 24),
    cy(0.2, 0.2, 0.14, [-0.49, 0, 0], darkSteel, [0, 0, H]),
    cy(0.2, 0.2, 0.14, [0.49, 0, 0], darkSteel, [0, 0, H]),
    cy(0.075, 0.075, 0.18, [-0.62, 0, 0], rubber, [0, 0, H]),
    cy(0.075, 0.075, 0.18, [0.62, 0, 0], rubber, [0, 0, H]),
  ],
  "part.fuel-exhaust.tank": [
    rb([1.55, 0.42, 0.95], [0, 0, 0], plastic, 0.16),
    rb([1.35, 0.08, 0.75], [0, 0.18, 0], grayPlastic, 0.04),
    cy(0.11, 0.11, 0.18, [-0.6, 0.28, 0.14], amber),
    tu(
      [
        [-0.62, 0.28, 0.14],
        [-0.84, 0.42, 0.22],
        [-0.96, 0.6, 0.26],
      ],
      0.075,
      rubber,
    ),
    rb([0.12, 0.5, 1.02], [-0.35, 0, 0], darkSteel, 0.03),
    rb([0.12, 0.5, 1.02], [0.35, 0, 0], darkSteel, 0.03),
    cy(0.11, 0.11, 0.09, [0.35, -0.23, 0], rubber),
  ],
  "part.fuel-exhaust.canister": [
    cy(0.36, 0.36, 0.82, [0, 0, 0], darkTrim, [0, 0, H], 28),
    cy(0.3, 0.3, 0.86, [0, 0, 0], plastic, [0, 0, H], 24),
    cy(0.13, 0.13, 0.16, [-0.35, 0.28, 0], amber),
    cy(0.13, 0.13, 0.16, [0.35, 0.28, 0], blueLiquid),
    tu(
      [
        [-0.35, 0.36, 0],
        [-0.64, 0.42, 0.18],
        [-0.86, 0.3, 0.28],
      ],
      0.055,
      rubber,
    ),
    tu(
      [
        [0.35, 0.36, 0],
        [0.64, 0.42, -0.18],
        [0.86, 0.3, -0.28],
      ],
      0.055,
      rubber,
    ),
  ],
  "part.fuel-exhaust.catalyst": [
    cy(0.38, 0.38, 1.45, [0, 0, 0], steel, [0, 0, H], 28),
    cy(0.42, 0.42, 0.7, [0, 0, 0], aluminum, [0, 0, H], 28),
    ...Array.from(
      { length: 5 },
      (_, i): MeshSpec => to(0.4, 0.035, [-0.3 + i * 0.15, 0, 0], darkSteel, [0, H, 0]),
    ),
    cy(0.13, 0.13, 0.36, [-0.9, 0, 0], darkSteel, [0, 0, H]),
    cy(0.13, 0.13, 0.36, [0.9, 0, 0], darkSteel, [0, 0, H]),
    rb([0.95, 0.06, 0.85], [0, 0.47, 0], steel, 0.04),
  ],
  "part.fuel-exhaust.fuel-lines": [
    tu(
      [
        [-0.82, 0.22, 0.1],
        [-0.35, 0.42, 0.24],
        [0.2, -0.15, 0.2],
        [0.74, 0.12, 0.05],
      ],
      0.06,
      amber,
    ),
    tu(
      [
        [-0.82, -0.26, -0.1],
        [-0.32, -0.5, -0.2],
        [0.24, -0.05, -0.28],
        [0.82, -0.32, -0.05],
      ],
      0.06,
      rubber,
    ),
    tu(
      [
        [-0.25, 0.28, 0.1],
        [0.15, 0.22, 0.06],
        [0.52, 0.05, 0.05],
      ],
      0.045,
      amber,
    ),
    cy(0.09, 0.09, 0.11, [-0.88, 0.22, 0.1], darkSteel, [0, 0, H]),
    cy(0.09, 0.09, 0.11, [-0.88, -0.26, -0.1], darkSteel, [0, 0, H]),
    cy(0.08, 0.08, 0.1, [0.82, 0.12, 0.05], darkSteel, [0, 0, H]),
    cy(0.08, 0.08, 0.1, [0.88, -0.32, -0.05], darkSteel, [0, 0, H]),
  ],
  // Ventilação e aquecimento
  "part.hvac.heater-core": [
    rb([0.95, 0.72, 0.34], [-0.05, 0, 0], darkSteel, 0.06),
    ...Array.from(
      { length: 9 },
      (_, i): MeshSpec => b([0.045, 0.62, 0.38], [-0.47 + i * 0.105, 0, 0], copper),
    ),
    cy(0.11, 0.11, 0.42, [-0.62, 0.16, 0], rubber, [0, 0, 0.55]),
    cy(0.11, 0.11, 0.42, [-0.62, -0.16, 0], rubber, [0, 0, -0.55]),
    cy(0.14, 0.14, 0.08, [-0.8, 0.3, 0], steel, [0, 0, 0.55]),
    cy(0.14, 0.14, 0.08, [-0.8, -0.3, 0], steel, [0, 0, -0.55]),
  ],
  "part.hvac.blower-motor": [
    cy(0.5, 0.5, 0.34, [0, 0, 0], plastic, [0, 0, H], 32),
    cy(0.36, 0.36, 0.38, [0, 0, 0], darkTrim, [0, 0, H], 28),
    ...Array.from({ length: 6 }, (_, i): MeshSpec => {
      const a = (i / 6) * Math.PI * 2;
      return b([0.06, 0.26, 0.26], [0.02, Math.cos(a) * 0.3, Math.sin(a) * 0.3], steel, [a, 0, 0]);
    }),
    cy(0.17, 0.17, 0.34, [0, 0, 0.04], darkSteel, [0, 0, H]),
    cy(0.09, 0.09, 0.12, [0, 0, 0.24], copper, [0, 0, H]),
    rb([0.36, 0.3, 0.28], [0.42, -0.3, 0], grayPlastic, 0.08),
  ],
  "part.hvac.controls": [
    rb([1.2, 0.62, 0.24], [0, 0, 0], darkTrim, 0.07),
    ...[-0.16, 0, 0.16].map((y): MeshSpec => b([0.92, 0.055, 0.05], [0, y, 0.13], darkSteel)),
    ...[-0.22, 0.02, 0.24].map(
      (x, i): MeshSpec => rb([0.16, 0.12, 0.09], [x, -0.16 + i * 0.16, 0.17], amber, 0.025),
    ),
    cy(0.11, 0.11, 0.1, [-0.45, -0.16, 0.16], darkSteel, [H, 0, 0]),
    cy(0.11, 0.11, 0.1, [0.45, -0.16, 0.16], darkSteel, [H, 0, 0]),
  ],
  // Ignição e injeção
  "part.ignition.control-unit": [
    rb([1.25, 0.72, 0.34], [0, 0, 0], darkSteel, 0.08),
    rb([0.84, 0.44, 0.05], [-0.12, 0.02, 0.18], grayPlastic, 0.03),
    b([0.56, 0.26, 0.035], [-0.12, 0.02, 0.21], blueLiquid),
    ...Array.from(
      { length: 6 },
      (_, i): MeshSpec => b([0.045, 0.18, 0.06], [-0.42 + i * 0.12, 0.02, 0.22], amber),
    ),
    rb([0.3, 0.38, 0.22], [0.65, -0.04, 0], grayPlastic, 0.04),
    ...Array.from(
      { length: 5 },
      (_, i): MeshSpec => b([0.04, 0.13, 0.1], [0.66 + (i - 2) * 0.065, -0.04, 0.11], copper),
    ),
    tu(
      [
        [-0.5, -0.35, 0],
        [-0.78, -0.5, 0.12],
        [-0.96, -0.4, 0.22],
      ],
      0.055,
      rubber,
    ),
  ],
  "part.ignition.distributor": [
    cy(0.42, 0.42, 0.42, [0, -0.2, 0], aluminum, undefined, 28),
    cy(0.48, 0.48, 0.28, [0, 0.12, 0], darkTrim, undefined, 28),
    ...Array.from({ length: 4 }, (_, i): MeshSpec[] => {
      const a = (i / 4) * Math.PI * 2 + 0.7;
      const x = Math.cos(a) * 0.43;
      const z = Math.sin(a) * 0.43;
      return [
        cy(0.065, 0.065, 0.15, [x, 0.32, z], copper),
        tu(
          [
            [x, 0.36, z],
            [x * 1.2, 0.58, z * 1.2],
            [x * 0.7, 0.76, z * 0.7],
          ],
          0.035,
          red,
        ),
      ];
    }).flat(),
    cy(0.09, 0.09, 0.3, [0, 0.3, 0], amber),
    cy(0.12, 0.12, 0.08, [0, 0.48, 0], darkSteel),
  ],
  "part.ignition.coil": [
    cy(0.34, 0.34, 0.9, [0, 0, 0], darkSteel, undefined, 28),
    ...Array.from(
      { length: 6 },
      (_, i): MeshSpec => to(0.35, 0.035, [0, -0.34 + i * 0.13, 0], copper),
    ),
    cy(0.2, 0.2, 0.2, [0, 0.54, 0], plastic),
    cy(0.1, 0.1, 0.16, [0, 0.72, 0], rubber),
    cy(0.08, 0.08, 0.14, [0.34, -0.22, 0], copper, [0, 0, H]),
    cy(0.08, 0.08, 0.14, [-0.34, -0.22, 0], copper, [0, 0, H]),
    b([0.15, 0.5, 0.48], [-0.3, -0.05, 0], darkSteel),
  ],
  "part.ignition.spark-plug": [
    cy(0.13, 0.13, 0.55, [0, 0.24, 0], lightLens, undefined, 24),
    cy(0.17, 0.17, 0.24, [0, -0.16, 0], steel, undefined, 6),
    cy(0.12, 0.12, 0.42, [0, -0.48, 0], darkSteel, undefined, 20),
    cy(0.16, 0.16, 0.08, [0, 0.56, 0], chrome),
    cy(0.055, 0.055, 0.18, [0, -0.78, 0], copper),
    b([0.045, 0.22, 0.045], [0.12, -0.86, 0], steel),
    b([0.18, 0.045, 0.045], [0.06, -0.96, 0], steel),
    b([0.075, 0.08, 0.075], [-0.02, 0.24, 0], red),
  ],
  "part.ignition.spark-plug-wires": [
    ...Array.from({ length: 4 }, (_, i): MeshSpec[] => {
      const x = -0.6 + i * 0.4;
      return [
        tu(
          [
            [x, -0.5, 0],
            [x - 0.15, 0.05, 0.12],
            [x + 0.1, 0.42, 0.04],
            [x + 0.2, 0.58, -0.08],
          ],
          0.085,
          red,
        ),
        cy(0.12, 0.12, 0.22, [x, -0.58, 0], darkTrim),
        cy(0.1, 0.1, 0.16, [x + 0.2, 0.66, -0.1], amber, [0, 0, H]),
      ];
    }).flat(),
    rb([1.6, 0.16, 0.46], [0, -0.72, 0], darkTrim, 0.05),
  ],
  "part.ignition.lambda-sensor": [
    cy(0.15, 0.15, 0.62, [0, -0.25, 0], steel, undefined, 22),
    cy(0.19, 0.19, 0.18, [0, 0.15, 0], darkSteel, undefined, 6),
    cy(0.12, 0.12, 0.3, [0, 0.4, 0], lightLens, undefined, 20),
    tu(
      [
        [0, 0.54, 0],
        [0.18, 0.74, 0.1],
        [0.44, 0.66, 0.18],
        [0.62, 0.5, 0.22],
      ],
      0.06,
      blueLiquid,
    ),
    rb([0.3, 0.2, 0.2], [0.72, 0.44, 0.24], amber, 0.04),
    b([0.05, 0.28, 0.05], [0, -0.68, 0], darkSteel),
  ],
  "part.ignition.map-sensor": [
    rb([0.8, 0.55, 0.42], [0, 0, 0], darkTrim, 0.1),
    cy(0.23, 0.23, 0.14, [-0.36, 0, 0.18], darkSteel, [H, 0, 0]),
    cy(0.11, 0.11, 0.16, [-0.36, 0, 0.24], steel, [H, 0, 0]),
    rb([0.34, 0.34, 0.24], [0.28, 0, 0.02], grayPlastic, 0.05),
    cy(0.06, 0.06, 0.16, [0.28, 0, 0.18], copper, [H, 0, 0]),
    tu(
      [
        [-0.36, 0, 0.18],
        [-0.62, 0.12, 0.2],
        [-0.84, 0.24, 0.26],
      ],
      0.065,
      rubber,
    ),
  ],
  "part.ignition.eec-relay": [
    rb([0.9, 0.62, 0.42], [0, 0, 0], darkSteel, 0.08),
    rb([0.64, 0.34, 0.06], [0, 0.06, 0.22], grayPlastic, 0.04),
    ...[-0.22, -0.07, 0.08, 0.23].map(
      (x, i): MeshSpec =>
        b([0.075, 0.22, 0.08], [x, 0.06, 0.25], [amber, blueLiquid, red, steel][i] ?? amber),
    ),
    ...[-0.28, 0, 0.28].map((x): MeshSpec => b([0.1, 0.28, 0.12], [x, -0.45, 0], copper)),
  ],
  // Painel e instrumentação
  "part.instrumentation.cluster": [
    rb([1.4, 0.74, 0.3], [0, 0, 0], darkTrim, 0.12),
    ...[-0.34, 0.34].flatMap((x): MeshSpec[] => [
      cy(0.28, 0.28, 0.12, [x, 0, 0.16], chrome, [H, 0, 0], 28),
      cy(0.245, 0.245, 0.13, [x, 0, 0.17], plastic, [H, 0, 0], 28),
      b([0.035, 0.03, 0.2], [x + 0.08, 0.07, 0.25], amber, [0, 0.6, 0.4]),
      cy(0.055, 0.055, 0.08, [x, 0, 0.24], amber, [H, 0, 0]),
    ]),
    b([0.34, 0.12, 0.02], [0, -0.27, 0.17], blueLiquid),
    ...[-0.6, -0.48, 0.48, 0.6].map(
      (x, i): MeshSpec =>
        cy(
          0.045,
          0.045,
          0.06,
          [x, 0.3 - (i % 2) * 0.6, 0.17],
          [red, amber, blueLiquid, steel][i] ?? amber,
          [H, 0, 0],
        ),
    ),
    rb([0.16, 0.1, 0.2], [0, 0.46, 0], plastic, 0.04),
  ],
  "part.instrumentation.speedometer-cable": [
    tu(
      [
        [-0.82, -0.1, 0],
        [-0.48, 0.34, 0.12],
        [-0.02, 0.08, 0.16],
        [0.42, 0.3, 0.12],
        [0.82, -0.08, 0],
      ],
      0.09,
      rubber,
    ),
    ...Array.from(
      { length: 7 },
      (_, i): MeshSpec =>
        to(0.092, 0.025, [-0.5 + i * 0.17, 0.18 - Math.sin(i * 0.8) * 0.08, 0.14], darkSteel, [
          H,
          0,
          0,
        ]),
    ),
    cy(0.16, 0.16, 0.2, [-0.88, -0.12, 0], darkSteel, [0, 0, H]),
    cy(0.16, 0.16, 0.2, [0.88, -0.1, 0], darkSteel, [0, 0, H]),
    cy(0.07, 0.07, 0.26, [-0.98, -0.12, 0], amber, [0, 0, H]),
    b([0.16, 0.16, 0.16], [0.96, -0.1, 0], amber),
  ],
  "part.instrumentation.ignition-switch": [
    cy(0.34, 0.34, 0.3, [0, 0, 0], darkTrim, [H, 0, 0], 28),
    cy(0.25, 0.25, 0.34, [0, 0, 0.02], chrome, [H, 0, 0], 28),
    cy(0.13, 0.13, 0.38, [0, 0, 0.06], darkSteel, [H, 0, 0]),
    b([0.6, 0.22, 0.055], [0.55, -0.02, 0.2], steel, [0, 0.45, 0.08]),
    b([0.28, 0.34, 0.09], [0.86, -0.28, 0.32], plastic, [0, 0.45, 0.08]),
    to(0.15, 0.035, [0.96, -0.46, 0.4], chrome, [0, 0.45, 0.08]),
    rb([0.36, 0.28, 0.24], [-0.36, 0, -0.04], grayPlastic, 0.04),
    tu(
      [
        [-0.5, -0.1, -0.04],
        [-0.72, -0.22, -0.12],
        [-0.88, -0.14, -0.2],
      ],
      0.05,
      blueLiquid,
    ),
  ],
  // Iluminação
  "part.lighting.headlights": [
    ...[-0.4, 0.4].flatMap((z): MeshSpec[] => [
      rb([0.26, 0.62, 0.66], [0, 0, z], chrome, 0.09),
      rb([0.16, 0.48, 0.5], [0.1, 0.02, z], lightLens, 0.07),
      cy(0.13, 0.13, 0.08, [0.14, 0.02, z], chrome, [0, 0, H]),
      rb([0.2, 0.16, 0.16], [0.08, -0.24, z], amberLens, 0.04),
      rb([0.3, 0.7, 0.72], [-0.14, 0, z], darkTrim, 0.09),
    ]),
    rb([0.18, 0.12, 1.5], [0, -0.2, 0], darkTrim, 0.04),
  ],
  "part.lighting.taillights": [
    ...[-0.32, 0.32].flatMap((z): MeshSpec[] => [
      rb([0.26, 0.96, 0.42], [0, 0, z], darkTrim, 0.08),
      rb([0.16, 0.38, 0.38], [0.1, 0.25, z], redLens, 0.05),
      rb([0.16, 0.2, 0.38], [0.1, -0.03, z], amberLens, 0.04),
      rb([0.16, 0.18, 0.38], [0.1, -0.25, z], lightLens, 0.04),
      b([0.03, 0.68, 0.4], [0.18, 0.04, z], grayPlastic),
    ]),
    rb([0.16, 1.06, 1.12], [-0.08, 0, 0], plastic, 0.05),
  ],
  "part.lighting.license-plate-light": [
    rb([0.9, 0.28, 0.38], [-0.2, 0.12, 0], darkTrim, 0.06),
    ...[-0.16, 0.16].flatMap((z): MeshSpec[] => [
      rb([0.24, 0.14, 0.2], [0.18, 0.08, z], lightLens, 0.04),
      cy(0.05, 0.05, 0.05, [0.24, 0.08, z], amber, [0, 0, H]),
    ]),
    rb([0.86, 0.46, 0.66], [0.4, -0.32, 0], lightLens, 0.04),
    b([0.78, 0.1, 0.52], [0.4, -0.32, 0], darkSteel),
    b([0.02, 0.18, 0.52], [0.4, -0.32, 0], blueLiquid),
  ],
  "part.lighting.brake-light-switch": [
    rb([0.44, 0.16, 0.16], [-0.35, 0.3, 0], darkSteel, 0.04),
    cy(0.09, 0.09, 0.14, [-0.15, 0.3, 0], grayPlastic, [0, 0, H]),
    cy(0.045, 0.045, 0.26, [0.02, 0.3, 0], steel, [0, 0, H]),
    cy(0.1, 0.1, 0.08, [-0.03, 0.3, 0], amber, [0, 0, H]),
    b([0.09, 1.0, 0.12], [0.1, -0.2, 0.02], darkSteel, [0, 0, 0.18]),
    rb([0.34, 0.26, 0.34], [0.2, -0.72, 0.04], rubber, 0.08, [0, 0, 0.18]),
    tu(
      [
        [-0.42, 0.3, 0],
        [-0.66, 0.2, 0.1],
        [-0.84, 0.02, 0.18],
      ],
      0.05,
      blueLiquid,
    ),
    rb([0.18, 0.18, 0.14], [-0.56, 0.3, 0], plastic, 0.04),
  ],
  // Suspensão e direção
  "part.suspension.front-strut": [
    cy(0.09, 0.09, 1.45, [0, 0, 0], chrome),
    coil(0, -0.5, 0.5, 0.29, 6, 0.055, steel),
    cy(0.36, 0.36, 0.12, [0, 0.65, 0], darkSteel),
    cy(0.14, 0.14, 0.16, [0, 0.78, 0], amber),
    cy(0.23, 0.23, 0.42, [0, -0.62, 0], plastic),
    cy(0.14, 0.14, 0.2, [0, -0.86, 0], darkSteel, [H, 0, 0]),
    rb([0.3, 0.16, 0.26], [0, -0.5, 0], darkSteel, 0.05),
  ],
  "part.suspension.front-spring": coilSpring(7),
  "part.suspension.rear-beam": [
    cy(0.16, 0.16, 1.55, [0.16, 0, 0], steel, [H, 0, 0], 24),
    rb([0.18, 0.14, 1.85], [0.46, 0, 0], darkSteel, 0.05),
    ...[-0.68, 0.68].flatMap((z): MeshSpec[] => [
      rb([0.72, 0.18, 0.18], [0.22, 0, z], steel, 0.05),
      cy(0.26, 0.26, 0.22, [0.58, -0.18, z], darkSteel, [H, 0, 0], 24),
      cy(0.13, 0.13, 0.28, [0.58, -0.18, z], steel, [H, 0, 0]),
      cy(0.24, 0.24, 0.16, [-0.1, -0.2, z], rubber, [0, 0, H]),
    ]),
    coil(0, -0.42, 0.1, 0.19, 4, 0.045, steel),
  ],
  "part.suspension.rear-shock": [
    cy(0.22, 0.22, 0.82, [0, -0.12, 0], plastic, undefined, 26),
    cy(0.09, 0.09, 0.62, [0, 0.46, 0], chrome),
    to(0.17, 0.05, [0, 0.82, 0], darkSteel, [0, H, 0]),
    to(0.17, 0.05, [0, -0.62, 0], darkSteel, [0, H, 0]),
    cy(0.16, 0.16, 0.14, [0, 0.14, 0], darkSteel),
    cy(0.1, 0.1, 0.24, [0, -0.12, 0], darkSteel),
  ],
  "part.suspension.steering-rack": [
    cy(0.23, 0.23, 1.05, [0, 0, 0], aluminum, [0, 0, H], 28),
    ...[-0.54, 0.54].flatMap((x): MeshSpec[] => [
      cy(0.17, 0.26, 0.32, [x, 0, 0], rubber, [0, 0, H]),
      cy(0.055, 0.055, 0.65, [x + Math.sign(x) * 0.38, 0, 0], chrome, [0, 0, H]),
      to(0.11, 0.04, [x + Math.sign(x) * 0.74, 0, 0], darkSteel, [0, H, 0]),
    ]),
    cy(0.15, 0.15, 0.34, [0, 0.34, 0], darkSteel),
    cy(0.2, 0.2, 0.1, [0, 0.55, 0], steel),
    to(0.16, 0.045, [0.56, 0.62, 0.24], darkTrim, [0.3, 0.2, 0]),
  ],
  "part.suspension.tie-rod-ends": [
    cy(0.075, 0.075, 1.15, [0, 0, 0], chrome, [0, 0, H]),
    ...[-0.62, 0.62].flatMap((x): MeshSpec[] => [
      sp(0.24, [x, 0, 0], darkSteel),
      cy(0.14, 0.14, 0.14, [x, 0.2, 0], steel),
      cy(0.085, 0.085, 0.38, [x, 0.4, 0], chrome),
      cy(0.15, 0.15, 0.12, [x, 0.62, 0], darkSteel),
      cy(0.12, 0.12, 0.18, [x - Math.sign(x) * 0.26, 0, 0], rubber, [0, 0, H]),
    ]),
    cy(0.16, 0.16, 0.22, [0, 0, 0], darkSteel, [0, 0, H]),
  ],
  "part.suspension.steering-column": [
    cy(0.075, 0.075, 1.55, [0.05, 0.02, 0], chrome, [0, 0, H]),
    cy(0.13, 0.13, 0.36, [-0.18, 0.02, 0], plastic, [0, 0, H]),
    sp(0.14, [0.38, -0.02, 0], darkSteel),
    sp(0.12, [0.66, -0.04, 0], darkSteel),
    to(0.48, 0.07, [-0.88, 0, 0], rubber, [0, H, 0]),
    rb([0.18, 0.26, 0.26], [-0.86, 0, 0], plastic, 0.06),
    b([0.075, 0.075, 0.38], [-0.58, 0.04, 0.25], darkSteel, [0, 0, 0.2]),
    rb([0.12, 0.12, 0.14], [-0.55, 0.04, 0.44], darkTrim, 0.04),
  ],
  "part.suspension.front-control-arm": [
    tu(
      [
        [-0.72, 0, 0.42],
        [-0.22, 0, 0.58],
        [0.64, 0, 0.18],
      ],
      0.1,
      steel,
    ),
    tu(
      [
        [-0.72, 0, -0.42],
        [-0.22, 0, -0.58],
        [0.64, 0, -0.18],
      ],
      0.1,
      steel,
    ),
    cy(0.18, 0.18, 0.32, [-0.72, 0, 0.42], darkSteel, [H, 0, 0]),
    cy(0.18, 0.18, 0.32, [-0.72, 0, -0.42], darkSteel, [H, 0, 0]),
    rb([0.36, 0.2, 0.42], [-0.22, 0, 0], darkSteel, 0.07),
    sp(0.24, [0.68, 0, 0], steel),
    cy(0.1, 0.1, 0.38, [0.68, 0.26, 0], chrome),
    cy(0.16, 0.16, 0.12, [0.68, 0.44, 0], darkSteel),
  ],
  // Transmissão
  "part.transmission.clutch-disc": [
    cy(0.62, 0.62, 0.084, [0, 0, 0], steel, [H, 0, 0], 36),
    cy(0.5, 0.5, 0.1, [0, 0, 0], amber, [H, 0, 0], 32),
    cy(0.46, 0.46, 0.11, [0, 0, 0], grayPlastic, [H, 0, 0], 32),
    cy(0.2, 0.2, 0.2, [0, 0, 0], darkSteel, [H, 0, 0], 28),
    to(0.2, 0.04, [0, 0, 0.08], steel, [0, 0, 0]),
    ...Array.from({ length: 4 }, (_, i): MeshSpec => {
      const a = (i / 4) * Math.PI * 2 + 0.6;
      return cy(0.09, 0.09, 0.16, [Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0], copper, [H, 0, 0]);
    }),
    ...[-0.11, 0, 0.11].map((z): MeshSpec => rb([0.055, 0.44, 0.03], [0, 0, z], chrome, 0.02)),
  ],
  "part.transmission.clutch-pressure-plate": [
    cy(0.64, 0.64, 0.22, [0, 0, 0], darkSteel, [H, 0, 0], 36),
    cy(0.52, 0.52, 0.24, [0, 0, 0], steel, [H, 0, 0], 32),
    ...Array.from({ length: 12 }, (_, i): MeshSpec => {
      const a = (i / 12) * Math.PI * 2;
      return b([0.07, 0.38, 0.035], [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.16], chrome, [
        0,
        0,
        a + H,
      ]);
    }),
    cy(0.24, 0.24, 0.22, [0, 0, 0], amber, [H, 0, 0]),
    ...Array.from({ length: 6 }, (_, i): MeshSpec => {
      const a = (i / 6) * Math.PI * 2;
      return cy(0.055, 0.055, 0.28, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], darkSteel, [
        H,
        0,
        0,
      ]);
    }),
  ],
  "part.transmission.gearbox": [
    rb([1.25, 0.68, 0.66], [0.1, 0, 0], aluminum, 0.14),
    cy(0.45, 0.36, 0.48, [-0.68, 0, 0], castIron, [0, 0, H], 28),
    cy(0.24, 0.24, 0.18, [0.8, 0, 0], darkSteel, [0, 0, H]),
    cy(0.15, 0.15, 0.34, [0.9, 0, 0], steel, [0, 0, H]),
    rb([0.32, 0.4, 0.28], [-0.05, 0.5, 0], darkSteel, 0.05),
    cy(0.07, 0.07, 0.42, [-0.05, 0.8, 0], chrome),
    cy(0.12, 0.12, 0.1, [-0.05, 1.04, 0], amber),
    rb([0.86, 0.12, 0.74], [0.1, -0.38, 0], darkSteel, 0.04),
    ...Array.from(
      { length: 6 },
      (_, i): MeshSpec => cy(0.04, 0.04, 0.06, [-0.42 + i * 0.2, 0.36, 0.24], darkSteel),
    ),
  ],
  "part.transmission.differential": [
    sp(0.56, [0, 0, 0], darkSteel, [1.15, 1, 1]),
    gr(0.48, 26, 0.055, 0.2, 0.2, [0.26, 0, 0], steel, [0, H, 0]),
    cy(0.22, 0.22, 1.25, [0, 0, 0], chrome, [H, 0, 0]),
    ...[-0.55, 0.55].flatMap((z): MeshSpec[] => [
      cy(0.28, 0.28, 0.2, [0, 0, z], darkSteel, [H, 0, 0]),
      sp(0.24, [0, 0, z + Math.sign(z) * 0.1], steel),
    ]),
  ],
  "part.transmission.half-shafts": [
    cy(0.09, 0.09, 1.55, [0, 0, 0], chrome, [0, 0, H]),
    ...[-0.72, 0.72].flatMap((x): MeshSpec[] => [
      cy(0.17, 0.29, 0.28, [x - Math.sign(x) * 0.25, 0, 0], rubber, [0, 0, H * Math.sign(x)]),
      cy(0.21, 0.21, 0.22, [x, 0, 0], darkSteel, [0, 0, H]),
      sp(0.24, [x + Math.sign(x) * 0.18, 0, 0], steel),
      cy(0.11, 0.11, 0.18, [x + Math.sign(x) * 0.38, 0, 0], chrome, [0, 0, H]),
    ]),
    ...Array.from(
      { length: 3 },
      (_, i): MeshSpec => to(0.15, 0.03, [-0.72 + i * 0.72, 0, 0], darkSteel, [0, H, 0]),
    ),
  ],
  "part.transmission.shift-linkage": [
    cy(0.075, 0.075, 0.95, [0, 0.2, 0], chrome, undefined, 18),
    sp(0.21, [0, 0.76, 0], plastic),
    cy(0.16, 0.16, 0.12, [0, 0.62, 0], darkSteel),
    sp(0.16, [0, -0.3, 0], darkSteel),
    tu(
      [
        [0, -0.3, 0],
        [0.34, -0.52, 0.2],
        [0.76, -0.36, 0.2],
        [0.94, -0.06, 0.1],
      ],
      0.055,
      steel,
    ),
    tu(
      [
        [0, -0.34, 0],
        [-0.34, -0.58, -0.16],
        [-0.74, -0.44, -0.14],
        [-0.9, -0.14, 0],
      ],
      0.055,
      darkSteel,
    ),
    cy(0.1, 0.1, 0.1, [0.94, -0.04, 0.1], amber, [H, 0, 0]),
    cy(0.1, 0.1, 0.1, [-0.9, -0.12, 0], amber, [H, 0, 0]),
    rb([0.32, 0.16, 0.3], [0.46, -0.56, 0.26], darkTrim, 0.04),
  ],
  // Rodas
  "part.wheels.tire": [
    to(0.62, 0.25, [0, 0, 0], rubber, [0, 0, 0]),
    cy(0.5, 0.5, 0.36, [0, 0, 0], darkTrim, [H, 0, 0], 32),
    ...Array.from({ length: 14 }, (_, i): MeshSpec => {
      const a = (i / 14) * Math.PI * 2;
      return b([0.12, 0.22, 0.28], [Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0], rubber, [
        0,
        0,
        a + H,
      ]);
    }),
  ],
  "part.wheels.rim": [
    cy(0.58, 0.58, 0.3, [0, 0, 0], steel, [H, 0, 0], 32),
    cy(0.5, 0.5, 0.32, [0, 0, 0], darkSteel, [H, 0, 0], 32),
    cy(0.14, 0.14, 0.38, [0, 0, 0], chrome, [H, 0, 0]),
    ...Array.from({ length: 4 }, (_, i): MeshSpec => {
      const a = (i / 4) * Math.PI * 2;
      return cy(
        0.11,
        0.11,
        0.36,
        [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0],
        rubber,
        [H, 0, 0],
        20,
      );
    }),
    ...Array.from({ length: 4 }, (_, i): MeshSpec => {
      const a = (i / 4) * Math.PI * 2 + 0.78;
      return cy(
        0.06,
        0.06,
        0.4,
        [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0],
        chrome,
        [H, 0, 0],
        12,
      );
    }),
  ],
  "part.wheels.wheel-nut": [
    cy(0.3, 0.3, 0.22, [0, 0, 0], chrome, undefined, 6),
    cy(0.34, 0.34, 0.05, [0, -0.14, 0], steel),
    cy(0.15, 0.15, 0.26, [0, 0.2, 0], darkSteel),
    to(0.09, 0.03, [0, 0.35, 0], darkSteel),
  ],
  // Limpadores e lavador
  "part.wipers.wiper-blades": [
    cy(0.16, 0.16, 0.22, [-0.58, 0, 0], darkSteel),
    b([0.09, 1.35, 0.06], [-0.3, 0.08, 0], darkSteel, [0, 0, -0.3]),
    b([1.25, 0.09, 0.06], [0.08, 0.42, 0], darkSteel, [0, 0, -0.16]),
    rb([1.32, 0.1, 0.11], [0.12, 0.48, 0], rubber, 0.03, [0, 0, -0.16]),
    b([0.28, 0.12, 0.1], [0.58, 0.32, 0], steel, [0, 0, -0.16]),
    b([0.55, 0.07, 0.08], [-0.12, 0.27, 0], steel, [0, 0, -0.18]),
  ],
  "part.wipers.wiper-motor": [
    cy(0.34, 0.34, 0.68, [0, 0, 0], darkSteel, [0, 0, H], 28),
    rb([0.52, 0.5, 0.42], [0.42, 0, 0], grayPlastic, 0.08),
    gr(0.28, 16, 0.05, 0.14, 0.1, [0.42, 0, 0.24], steel),
    cy(0.1, 0.1, 0.14, [0.42, 0, 0.32], amber, [H, 0, 0]),
    b([0.5, 0.07, 0.08], [0.62, 0.16, 0.16], steel, [0, 0, 0.4]),
    tu(
      [
        [-0.42, 0.2, 0],
        [-0.62, 0.34, 0.12],
        [-0.8, 0.26, 0.2],
      ],
      0.05,
      blueLiquid,
    ),
    rb([0.28, 0.28, 0.26], [-0.42, 0, 0], darkTrim, 0.06),
  ],
  "part.wipers.washer-pump": [
    cy(0.32, 0.32, 0.58, [0, 0, 0], darkSteel, [0, 0, H], 28),
    cy(0.25, 0.25, 0.62, [0, 0, 0], grayPlastic, [0, 0, H], 24),
    cy(0.16, 0.16, 0.16, [-0.38, 0, 0], plastic, [0, 0, H]),
    cy(0.07, 0.07, 0.22, [-0.54, 0, 0], blueLiquid, [0, 0, H]),
    cy(0.09, 0.09, 0.18, [0.32, 0.16, 0], plastic, [0, 0, 0.35]),
    tu(
      [
        [0.36, 0.25, 0],
        [0.54, 0.42, 0.14],
        [0.78, 0.38, 0.22],
      ],
      0.045,
      blueLiquid,
    ),
  ],
  "part.wipers.washer-reservoir": [
    rb([0.95, 0.95, 0.58], [0, 0, 0], translucent, 0.16),
    rb([0.82, 0.46, 0.46], [0, -0.2, 0], blueLiquid, 0.12),
    cy(0.2, 0.2, 0.12, [0, 0.55, 0], amber),
    cy(0.08, 0.08, 0.12, [0, 0.65, 0], darkSteel),
    tu(
      [
        [0.42, -0.2, 0],
        [0.68, -0.36, 0.1],
        [0.88, -0.5, 0.22],
      ],
      0.05,
      blueLiquid,
    ),
    rb([0.28, 0.26, 0.2], [0.6, -0.42, 0.14], darkTrim, 0.05),
  ],
  // Lubrificação
  "part.lubrication.oil-pressure-switch": [
    cy(0.32, 0.32, 0.28, [0, 0, 0], steel, undefined, 6),
    cy(0.24, 0.24, 0.26, [0, -0.24, 0], darkSteel),
    cy(0.18, 0.18, 0.26, [0, 0.28, 0], plastic),
    cy(0.07, 0.07, 0.16, [0, 0.48, 0], copper),
    tu(
      [
        [0.12, 0.32, 0],
        [0.38, 0.4, 0.8],
        [0.68, 0.3, 0.12],
      ],
      0.055,
      blueLiquid,
    ),
    rb([0.26, 0.16, 0.2], [0.8, 0.24, 0.14], amber, 0.04),
    cy(0.06, 0.06, 0.34, [0, -0.48, 0], darkSteel),
  ],
};

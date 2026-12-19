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
const chrome: Fin = { color: "#dde3e8", metalness: 0.95, roughness: 0.12, envMapIntensity: 1.3 };
const plastic: Fin = { color: "#1c2025", metalness: 0.06, roughness: 0.66 };
const grayPlastic: Fin = { color: "#39414a", metalness: 0.08, roughness: 0.58 };
const rubber: Fin = { color: "#14171a", metalness: 0.02, roughness: 0.94 };
const red: Fin = { color: "#b22a22", metalness: 0.28, roughness: 0.34, clearcoat: 0.9 };
const amber: Fin = { color: "#e09a3e", metalness: 0.2, roughness: 0.34 };
const glass: Fin = { color: "#7fa8bd", metalness: 0.15, roughness: 0.08, clearcoat: 1 };
const seat: Fin = { color: "#8c7d6f", metalness: 0.02, roughness: 0.94 };
const seatInsert: Fin = { color: "#a59585", metalness: 0.02, roughness: 0.92 };
const darkTrim: Fin = { color: "#22272d", metalness: 0.04, roughness: 0.82 };
const blueLiquid: Fin = { color: "#4f9dd4", metalness: 0.05, roughness: 0.2, clearcoat: 0.5 };
const lightLens: Fin = { color: "#e8efe9", metalness: 0.1, roughness: 0.07, clearcoat: 1 };
const redLens: Fin = { color: "#c22b23", metalness: 0.18, roughness: 0.09, clearcoat: 1 };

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
};

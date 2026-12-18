import type { Vec3 } from "./explode.js";

/**
 * Deslocamentos da vista explodida do carro inteiro (em metros, coordenadas
 * normalizadas: frente −X, largura Z, altura Y). Todos os valores positivos de
 * Y mantêm as peças acima do piso da cena (Y=0 local).
 */
export const VEHICLE_EXPLODE_OFFSETS: Record<string, Vec3> = {
  body: [0, 1.22, 0],
  bodyFloor: [0, 0.12, 0],
  wheels: [0, 0, 0],
  "front-left": [-0.26, 0.04, -0.5],
  "front-right": [-0.26, 0.04, 0.5],
  "rear-left": [0.26, 0.04, -0.5],
  "rear-right": [0.26, 0.04, 0.5],
  wheelsLabel: [0, 0.12, 0.45],
  engine: [-0.42, 0.1, 0],
  cooling: [-0.78, 0.04, 0],
  lubrication: [0.08, 0.16, 0.58],
  ignition: [0.5, 0.42, -0.58],
  exhaust: [0.06, 0.03, -0.64],
  fuel: [0.14, 0.06, 0.62],
  transmission: [0.1, 0.14, -0.34],
  suspension: [0.08, 0.4, 0],
  brakes: [0, 0.03, 0],
  electrical: [-0.35, 0.36, -0.5],
  lighting: [0, 0.4, 0],
  instrumentation: [0.05, 0.3, 0.72],
  hvac: [-0.15, 0.28, -0.7],
  wipers: [-0.1, 0.28, 0.78],
  cabin: [0.2, 0.02, 0.95],
  comfort: [0.25, 0.06, -0.88],
};

/**
 * Sub-explosão de subconjuntos internos (freios e suspensão), em relação ao
 * sistema já deslocado. Mantém a leitura em camadas do carro completo.
 */
export const VEHICLE_SUB_EXPLODE_OFFSETS: Record<string, Vec3> = {
  "suspension.front": [-0.22, 0.08, 0],
  "suspension.antiroll": [-0.05, -0.09, 0],
  "suspension.steering": [0.1, 0.12, -0.08],
  "suspension.rear": [0.22, 0.06, 0],
  "brakes.hydraulic": [0.05, 0.16, 0.14],
  "brakes.front": [-0.18, 0.02, 0],
  "brakes.rear": [0.18, 0.02, 0],
  "brakes.lines": [0, -0.1, 0],
};

export function vehicleSubExplodeOffset(subPartId: string, explode: number): Vec3 {
  const offset = VEHICLE_SUB_EXPLODE_OFFSETS[subPartId];
  const amount = Math.max(0, Math.min(1, explode));
  if (!offset || amount === 0) {
    return [0, 0, 0];
  }
  return [offset[0] * amount, offset[1] * amount, offset[2] * amount];
}

export function vehicleExplodeOffset(systemId: string, explode: number): Vec3 {
  const offset = VEHICLE_EXPLODE_OFFSETS[systemId];
  if (!offset) {
    return [0, 0, 0];
  }
  const amount = Math.max(0, Math.min(1, explode));
  return [offset[0] * amount, offset[1] * amount, offset[2] * amount];
}

export type VehicleFocusView = {
  target: Vec3;
  distance: number;
  /** Direção da câmera em relação ao alvo; ausente usa a câmera três-quartos dianteira. */
  direction?: Vec3;
};

/**
 * Enquadramento de foco por sistema (coordenadas locais do carro, antes do
 * groundOffset da cena). Usado só no modo foco (explodir = 0).
 */
export const VEHICLE_FOCUS_VIEWS: Record<string, VehicleFocusView> = {
  engine: { target: [-1.0, 0.56, 0], distance: 1.8 },
  cooling: { target: [-1.55, 0.61, -0.1], distance: 2.15 },
  lubrication: { target: [-0.98, 0.36, 0.05], distance: 1.45 },
  fuel: { target: [0.95, 0.32, 0], distance: 2.3 },
  ignition: { target: [-1.2, 0.78, -0.35], distance: 1.7 },
  exhaust: { target: [0.45, 0.25, -0.3], distance: 3.2 },
  transmission: { target: [-0.35, 0.4, 0], distance: 1.9 },
  suspension: { target: [-0.1, 0.42, 0], distance: 4.1 },
  brakes: { target: [0, 0.42, 0], distance: 4.6 },
  electrical: { target: [-1.27, 0.66, -0.08], distance: 2.8 },
  lighting: { target: [0, 0.76, 0], distance: 5.6 },
  instrumentation: {
    target: [-0.48, 0.94, 0.35],
    distance: 1.4,
    direction: [0.95, 0.45, 0.35],
  },
  hvac: {
    target: [-0.58, 0.78, -0.05],
    distance: 2.2,
    direction: [0.85, 0.42, 0.3],
  },
  wipers: { target: [-1.05, 0.92, 0], distance: 2.5 },
  cabin: {
    target: [0.28, 0.76, 0],
    distance: 4.2,
    direction: [0.62, 0.5, 0.58],
  },
  comfort: {
    target: [0.05, 0.78, 0],
    distance: 3.4,
    direction: [0.72, 0.42, 0.55],
  },
};

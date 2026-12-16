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
};

export function vehicleExplodeOffset(systemId: string, explode: number): Vec3 {
  const offset = VEHICLE_EXPLODE_OFFSETS[systemId];
  if (!offset) {
    return [0, 0, 0];
  }
  const amount = Math.max(0, Math.min(1, explode));
  return [offset[0] * amount, offset[1] * amount, offset[2] * amount];
}

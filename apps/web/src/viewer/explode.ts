export type Vec3 = [number, number, number];

/**
 * Posição de uma peça em um dado nível de explosão.
 * `amount` é normalizado entre 0 e 1.
 */
export function explodePosition(base: Vec3, vector: Vec3, amount: number): Vec3 {
  const t = Math.min(1, Math.max(0, amount));
  return [base[0] + vector[0] * t, base[1] + vector[1] * t, base[2] + vector[2] * t];
}

import { readVehicleStorage, type StorageLike, writeVehicleStorage } from "../storage";
import { createLearnerModel, type LearnerModel, parseLearnerModel } from "./engine";

export const LEARNING_STORAGE_KEY = "learning-v1";
export const LEGACY_QUIZ_BEST_KEY = "quiz-best";

type LoadOptions = {
  storage?: StorageLike | null;
  now?: Date;
};

function parseLegacyBest(raw: string | null): number | undefined {
  if (raw === null) {
    return undefined;
  }
  const numeric = Number(raw);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return undefined;
  }
  return Math.round(numeric);
}

/**
 * Carrega o LearnerModel v1 do veículo. Na primeira leitura, migra o melhor
 * placar do quiz antigo (`quiz-best`) para `legacyQuizBest` sem apagar a chave
 * antiga, preservando o backup existente.
 */
export function loadLearnerModel(vehicleId: string, options: LoadOptions = {}): LearnerModel {
  const storage = options.storage;
  const raw = readVehicleStorage(vehicleId, LEARNING_STORAGE_KEY, storage);
  const parsed = parseLearnerModel(raw, vehicleId);
  const legacyBest = parseLegacyBest(readVehicleStorage(vehicleId, LEGACY_QUIZ_BEST_KEY, storage));

  if (parsed) {
    if (parsed.legacyQuizBest === undefined && legacyBest !== undefined) {
      const migrated = { ...parsed, legacyQuizBest: legacyBest };
      saveLearnerModel(vehicleId, migrated, storage);
      return migrated;
    }
    return parsed;
  }

  let model = createLearnerModel(vehicleId);
  if (legacyBest !== undefined) {
    model = { ...model, legacyQuizBest: legacyBest };
    saveLearnerModel(vehicleId, model, storage);
  }
  return model;
}

export function saveLearnerModel(
  vehicleId: string,
  model: LearnerModel,
  storage?: StorageLike | null,
): void {
  try {
    writeVehicleStorage(vehicleId, LEARNING_STORAGE_KEY, JSON.stringify(model), storage);
  } catch {
    // Sem storage: o modelo vale só para esta sessão.
  }
}

/**
 * Mantém `quiz-best` atualizado para o painel de progresso/conquistas antigos
 * enquanto o LearnerModel v1 passa a ser a fonte principal de domínio.
 */
export function updateLegacyQuizBest(
  vehicleId: string,
  score: number,
  storage?: StorageLike | null,
): number {
  const current =
    parseLegacyBest(readVehicleStorage(vehicleId, LEGACY_QUIZ_BEST_KEY, storage)) ?? 0;
  const best = Math.max(current, Math.max(0, Math.round(score)));
  if (best > current) {
    writeVehicleStorage(vehicleId, LEGACY_QUIZ_BEST_KEY, String(best), storage);
  }
  return best;
}

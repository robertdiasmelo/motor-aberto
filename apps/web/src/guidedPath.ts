import type { GuidedPathStep } from "@motor-aberto/schema";
import { readVehicleStorage, writeVehicleStorage } from "./storage";

export const GUIDED_PATH_STORAGE_KEY = "guided-path-progress";

export type GuidedPathProgress = {
  completedStepIds: string[];
  activeStepId: string | null;
};

export function parseGuidedPathProgress(raw: string | null): GuidedPathProgress {
  if (!raw) {
    return { completedStepIds: [], activeStepId: null };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { completedStepIds: [], activeStepId: null };
    }
    const candidate = parsed as {
      completedStepIds?: unknown;
      activeStepId?: unknown;
    };
    const completedStepIds = Array.isArray(candidate.completedStepIds)
      ? candidate.completedStepIds.filter((id): id is string => typeof id === "string")
      : [];
    const activeStepId =
      typeof candidate.activeStepId === "string" && candidate.activeStepId.length > 0
        ? candidate.activeStepId
        : null;
    return { completedStepIds, activeStepId };
  } catch {
    return { completedStepIds: [], activeStepId: null };
  }
}

export function normalizeGuidedPathProgress(
  raw: string | null,
  steps: readonly GuidedPathStep[],
): GuidedPathProgress {
  const parsed = parseGuidedPathProgress(raw);
  const validIds = new Set(steps.map((step) => step.id));
  const completedStepIds = [...new Set(parsed.completedStepIds)].filter((id) => validIds.has(id));
  const completedSet = new Set(completedStepIds);
  const firstIncomplete =
    steps.find((step) => !completedSet.has(step.id))?.id ?? steps[0]?.id ?? null;
  const activeStepId =
    parsed.activeStepId && validIds.has(parsed.activeStepId)
      ? parsed.activeStepId
      : firstIncomplete;
  return { completedStepIds, activeStepId };
}

export function loadGuidedPathProgress(
  vehicleId: string,
  steps: readonly GuidedPathStep[],
): GuidedPathProgress {
  return normalizeGuidedPathProgress(readVehicleStorage(vehicleId, GUIDED_PATH_STORAGE_KEY), steps);
}

export function saveGuidedPathProgress(vehicleId: string, progress: GuidedPathProgress): void {
  writeVehicleStorage(vehicleId, GUIDED_PATH_STORAGE_KEY, JSON.stringify(progress));
}

export function nextIncompleteStepId(
  steps: readonly GuidedPathStep[],
  completedStepIds: readonly string[],
  fromOrder?: number,
): string | null {
  const completed = new Set(completedStepIds);
  const candidates =
    fromOrder === undefined ? steps : [...steps.filter((step) => step.order > fromOrder), ...steps];
  return candidates.find((step) => !completed.has(step.id))?.id ?? null;
}

export function setGuidedStepCompletion(
  progress: GuidedPathProgress,
  step: GuidedPathStep,
  steps: readonly GuidedPathStep[],
): GuidedPathProgress {
  const completed = new Set(progress.completedStepIds);
  const wasCompleted = completed.has(step.id);
  if (wasCompleted) {
    completed.delete(step.id);
  } else {
    completed.add(step.id);
  }
  const completedStepIds = steps.map((entry) => entry.id).filter((id) => completed.has(id));
  const activeStepId = wasCompleted
    ? step.id
    : (nextIncompleteStepId(steps, completedStepIds, step.order) ?? step.id);
  return { completedStepIds, activeStepId };
}

export function resetGuidedPathProgress(steps: readonly GuidedPathStep[]): GuidedPathProgress {
  return { completedStepIds: [], activeStepId: steps[0]?.id ?? null };
}

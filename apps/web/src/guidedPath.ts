import type { GuidedPathStep, LearningItem } from "@motor-aberto/schema";
import type { LearnerModel } from "./learning/engine";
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

export type StepMissionSummary = {
  stepId: string;
  items: LearningItem[];
  skillIds: string[];
  mastery: number;
  evidenceCount: number;
  practiced: boolean;
};

export type GuidedRecommendation = {
  stepId: string;
  mastery: number;
  practiced: boolean;
  reason: "start" | "weak" | "finish";
};

/** Itens curados vinculados à missão da etapa, na ordem do guided-path. */
export function missionForStep(
  step: GuidedPathStep,
  learningItems: readonly LearningItem[],
): LearningItem[] {
  const byId = new Map(learningItems.map((item) => [item.id, item]));
  return step.practiceItemIds
    .map((itemId) => byId.get(itemId))
    .filter((item): item is LearningItem => item !== undefined);
}

export function missionSkillIds(
  step: GuidedPathStep,
  learningItems: readonly LearningItem[],
): string[] {
  return [...new Set(missionForStep(step, learningItems).flatMap((item) => item.skillIds))];
}

export function summarizeMission(
  step: GuidedPathStep,
  learningItems: readonly LearningItem[],
  model: LearnerModel,
): StepMissionSummary {
  const items = missionForStep(step, learningItems);
  const skillIds = [...new Set(items.flatMap((item) => item.skillIds))];
  if (skillIds.length === 0) {
    return { stepId: step.id, items, skillIds, mastery: 0, evidenceCount: 0, practiced: false };
  }
  const states = skillIds.map((skillId) => model.skills[skillId]);
  const evidenceCount = states.reduce((sum, state) => sum + (state?.evidenceCount ?? 0), 0);
  const mastery = Math.round(
    states.reduce((sum, state) => sum + (state?.mastery ?? 0), 0) / skillIds.length,
  );
  return {
    stepId: step.id,
    items,
    skillIds,
    mastery,
    evidenceCount,
    practiced: evidenceCount > 0,
  };
}

/**
 * Recomenda a próxima missão pendente: percorre a ordem respeitando
 * pré-requisitos, mas pula etapas cujo domínio já foi demonstrado (>= 60)
 * quando ainda há uma habilidade mais fraca a praticar.
 */
export function recommendGuidedStep(
  steps: readonly GuidedPathStep[],
  learningItems: readonly LearningItem[],
  model: LearnerModel,
  completedStepIds: readonly string[],
): GuidedRecommendation | null {
  const completed = new Set(completedStepIds);
  const incomplete = steps.filter((step) => !completed.has(step.id));
  if (incomplete.length === 0) {
    return null;
  }
  const summaries = incomplete.map((step) => summarizeMission(step, learningItems, model));
  const weak = summaries.find((summary) => summary.mastery < 60);
  if (weak) {
    return {
      stepId: weak.stepId,
      mastery: weak.mastery,
      practiced: weak.practiced,
      reason: weak.practiced ? "weak" : "start",
    };
  }
  const first = summaries[0];
  if (!first) {
    return null;
  }
  return {
    stepId: first.stepId,
    mastery: first.mastery,
    practiced: first.practiced,
    reason: "finish",
  };
}

export function allMissionSkillIds(
  steps: readonly GuidedPathStep[],
  learningItems: readonly LearningItem[],
): string[] {
  return [
    ...new Set(
      steps.flatMap((step) => missionForStep(step, learningItems).flatMap((item) => item.skillIds)),
    ),
  ];
}

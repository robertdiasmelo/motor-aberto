import type {
  LearningItem,
  LearningOption,
  LearningSkill,
  ProcedureDecision,
  ProcedureDecisionOption,
} from "@motor-aberto/schema";
import { mulberry32, shuffle } from "../random";
import { type MasteryLevel, masteryLevel, skillState } from "./mastery";

export { type MasteryLevel, type MasteryLevelId, masteryLevel, skillState } from "./mastery";

export const LEARNER_MODEL_VERSION = 1 as const;
export const SESSION_SIZE = 10;
export const MAX_SESSIONS = 20;

/** 10 min → 1 dia → 3 dias → 7 dias → 21 dias → 60 dias. */
export const REVIEW_INTERVALS_MS = [
  10 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  21 * 24 * 60 * 60 * 1000,
  60 * 24 * 60 * 60 * 1000,
] as const;

export type LearnerSkillState = {
  mastery: number;
  evidenceCount: number;
  correctCount: number;
  lastPracticedAt: string;
  nextReviewAt: string;
  misconceptions: Record<string, number>;
};

export type LearnerItemState = {
  exposures: number;
  correct: number;
  lastResultAt?: string;
  nextReviewAt?: string;
  /** Acertos consecutivos; zera no erro e define o próximo intervalo. */
  streak: number;
};

export type LearnerCaseState = {
  attempts: number;
  bestScore?: number;
  completedAt?: string;
};

export type LearnerDecisionState = {
  attempts: number;
  failures: number;
  needsReview: boolean;
  lastResultAt?: string;
};

export type LearnerProcedureState = {
  attempts: number;
  completed: boolean;
  bestScore?: number;
  decisions: Record<string, LearnerDecisionState>;
};

export type LearnerBenchState = {
  attempts: number;
  completedAt?: string;
  safetyViolations: number;
  leftoverParts: number;
  wrongTorqueCount: number;
  reworkCount: number;
  bestScore?: number;
};

export type LearnerSessionSummary = {
  id: string;
  startedAt: string;
  finishedAt?: string;
  skillDeltas: Record<string, number>;
  mode?: LearningSessionMode;
  score?: number;
  total?: number;
};

export type LearnerModel = {
  version: typeof LEARNER_MODEL_VERSION;
  vehicleId: string;
  skills: Record<string, LearnerSkillState>;
  items: Record<string, LearnerItemState>;
  cases: Record<string, LearnerCaseState>;
  bench: Record<string, LearnerBenchState>;
  procedures: Record<string, LearnerProcedureState>;
  sessions: LearnerSessionSummary[];
  /** Melhor placar do quiz antigo (`quiz-best`), preservado na migração. */
  legacyQuizBest?: number;
};

export type LearningSessionMode = "quick" | "review";

export type SessionQuestion = {
  item: LearningItem;
  options: LearningOption[];
  correctIndex: number;
};

export type LearningSession = {
  id: string;
  mode: LearningSessionMode;
  startedAt: string;
  seed: number;
  questions: SessionQuestion[];
};

export type AnswerResult = {
  model: LearnerModel;
  correct: boolean;
  option: LearningOption;
  skillDeltas: Record<string, number>;
  nextReviewAt: string;
};

export function createLearnerModel(vehicleId: string): LearnerModel {
  return {
    version: LEARNER_MODEL_VERSION,
    vehicleId,
    skills: {},
    items: {},
    cases: {},
    bench: {},
    procedures: {},
    sessions: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nonNegativeInt(value: unknown): number {
  return Math.max(0, Math.round(finiteNumber(value, 0)));
}

function parseSkillState(value: unknown): LearnerSkillState | null {
  if (!isRecord(value)) {
    return null;
  }
  const misconceptions: Record<string, number> = {};
  if (isRecord(value.misconceptions)) {
    for (const [key, count] of Object.entries(value.misconceptions)) {
      const numeric = nonNegativeInt(count);
      if (numeric > 0) {
        misconceptions[key] = numeric;
      }
    }
  }
  return {
    mastery: Math.min(100, Math.max(0, Math.round(finiteNumber(value.mastery, 0)))),
    evidenceCount: nonNegativeInt(value.evidenceCount),
    correctCount: nonNegativeInt(value.correctCount),
    lastPracticedAt: typeof value.lastPracticedAt === "string" ? value.lastPracticedAt : "",
    nextReviewAt: typeof value.nextReviewAt === "string" ? value.nextReviewAt : "",
    misconceptions,
  };
}

function parseItemState(value: unknown): LearnerItemState | null {
  if (!isRecord(value)) {
    return null;
  }
  const state: LearnerItemState = {
    exposures: nonNegativeInt(value.exposures),
    correct: nonNegativeInt(value.correct),
    streak: nonNegativeInt(value.streak),
  };
  if (typeof value.lastResultAt === "string") {
    state.lastResultAt = value.lastResultAt;
  }
  if (typeof value.nextReviewAt === "string") {
    state.nextReviewAt = value.nextReviewAt;
  }
  return state;
}

/** Parse defensivo do modelo local; retorna null para dados inválidos/antigos. */
export function parseLearnerModel(raw: string | null, vehicleId: string): LearnerModel | null {
  if (!raw) {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || parsed.version !== LEARNER_MODEL_VERSION) {
    return null;
  }
  if (parsed.vehicleId !== vehicleId) {
    return null;
  }
  const skills: Record<string, LearnerSkillState> = {};
  if (isRecord(parsed.skills)) {
    for (const [id, value] of Object.entries(parsed.skills)) {
      const state = parseSkillState(value);
      if (state) {
        skills[id] = state;
      }
    }
  }
  const items: Record<string, LearnerItemState> = {};
  if (isRecord(parsed.items)) {
    for (const [id, value] of Object.entries(parsed.items)) {
      const state = parseItemState(value);
      if (state) {
        items[id] = state;
      }
    }
  }
  const cases: Record<string, LearnerCaseState> = {};
  if (isRecord(parsed.cases)) {
    for (const [id, value] of Object.entries(parsed.cases)) {
      if (isRecord(value)) {
        const state: LearnerCaseState = { attempts: nonNegativeInt(value.attempts) };
        if (typeof value.bestScore === "number" && Number.isFinite(value.bestScore)) {
          state.bestScore = value.bestScore;
        }
        if (typeof value.completedAt === "string") {
          state.completedAt = value.completedAt;
        }
        cases[id] = state;
      }
    }
  }
  const bench: Record<string, LearnerBenchState> = {};
  if (isRecord(parsed.bench)) {
    for (const [id, value] of Object.entries(parsed.bench)) {
      if (isRecord(value)) {
        const state: LearnerBenchState = {
          attempts: nonNegativeInt(value.attempts),
          safetyViolations: nonNegativeInt(value.safetyViolations),
          leftoverParts: nonNegativeInt(value.leftoverParts),
          wrongTorqueCount: nonNegativeInt(value.wrongTorqueCount),
          reworkCount: nonNegativeInt(value.reworkCount),
        };
        if (typeof value.bestScore === "number" && Number.isFinite(value.bestScore)) {
          state.bestScore = value.bestScore;
        }
        if (typeof value.completedAt === "string") {
          state.completedAt = value.completedAt;
        }
        bench[id] = state;
      }
    }
  }
  const procedures: Record<string, LearnerProcedureState> = {};
  if (isRecord(parsed.procedures)) {
    for (const [procedureId, value] of Object.entries(parsed.procedures)) {
      if (!isRecord(value)) {
        continue;
      }
      const decisions: Record<string, LearnerDecisionState> = {};
      if (isRecord(value.decisions)) {
        for (const [decisionId, rawDecision] of Object.entries(value.decisions)) {
          if (!isRecord(rawDecision)) {
            continue;
          }
          const state: LearnerDecisionState = {
            attempts: nonNegativeInt(rawDecision.attempts),
            failures: nonNegativeInt(rawDecision.failures),
            needsReview: rawDecision.needsReview === true,
          };
          if (typeof rawDecision.lastResultAt === "string") {
            state.lastResultAt = rawDecision.lastResultAt;
          }
          decisions[decisionId] = state;
        }
      }
      const state: LearnerProcedureState = {
        attempts: nonNegativeInt(value.attempts),
        completed: value.completed === true,
        decisions,
      };
      if (typeof value.bestScore === "number" && Number.isFinite(value.bestScore)) {
        state.bestScore = Math.round(value.bestScore);
      }
      procedures[procedureId] = state;
    }
  }
  const sessions: LearnerSessionSummary[] = [];
  if (Array.isArray(parsed.sessions)) {
    for (const value of parsed.sessions.slice(-MAX_SESSIONS)) {
      if (!isRecord(value) || typeof value.id !== "string" || typeof value.startedAt !== "string") {
        continue;
      }
      const skillDeltas: Record<string, number> = {};
      if (isRecord(value.skillDeltas)) {
        for (const [skillId, delta] of Object.entries(value.skillDeltas)) {
          if (typeof delta === "number" && Number.isFinite(delta)) {
            skillDeltas[skillId] = delta;
          }
        }
      }
      const session: LearnerSessionSummary = {
        id: value.id,
        startedAt: value.startedAt,
        skillDeltas,
      };
      if (typeof value.finishedAt === "string") {
        session.finishedAt = value.finishedAt;
      }
      if (value.mode === "quick" || value.mode === "review") {
        session.mode = value.mode;
      }
      if (typeof value.score === "number" && Number.isFinite(value.score)) {
        session.score = Math.round(value.score);
      }
      if (typeof value.total === "number" && Number.isFinite(value.total)) {
        session.total = Math.round(value.total);
      }
      sessions.push(session);
    }
  }
  const model: LearnerModel = {
    version: LEARNER_MODEL_VERSION,
    vehicleId,
    skills,
    items,
    cases,
    bench,
    procedures,
    sessions,
  };
  if (typeof parsed.legacyQuizBest === "number" && Number.isFinite(parsed.legacyQuizBest)) {
    model.legacyQuizBest = Math.max(0, Math.round(parsed.legacyQuizBest));
  }
  return model;
}

function applySkillOutcomes(
  currentSkills: Record<string, LearnerSkillState>,
  skillIds: readonly string[],
  correct: boolean,
  misconception: string | undefined,
  nowIso: string,
  nextReviewAt: string,
): { skills: Record<string, LearnerSkillState>; skillDeltas: Record<string, number> } {
  const skills = { ...currentSkills };
  const skillDeltas: Record<string, number> = {};
  for (const skillId of skillIds) {
    const previous = currentSkills[skillId] ?? {
      mastery: 0,
      evidenceCount: 0,
      correctCount: 0,
      lastPracticedAt: "",
      nextReviewAt: "",
      misconceptions: {},
    };
    const mastery = correct
      ? Math.min(100, Math.round(previous.mastery + Math.max(8, (100 - previous.mastery) * 0.28)))
      : Math.max(0, Math.round(previous.mastery - Math.max(10, previous.mastery * 0.22)));
    const misconceptions = { ...previous.misconceptions };
    if (!correct && misconception) {
      misconceptions[misconception] = (misconceptions[misconception] ?? 0) + 1;
    }
    skills[skillId] = {
      mastery,
      evidenceCount: previous.evidenceCount + 1,
      correctCount: previous.correctCount + (correct ? 1 : 0),
      lastPracticedAt: nowIso,
      nextReviewAt,
      misconceptions,
    };
    skillDeltas[skillId] = mastery - previous.mastery;
  }
  return { skills, skillDeltas };
}

export function answerItem(
  model: LearnerModel,
  item: LearningItem,
  optionId: string,
  now: Date = new Date(),
): AnswerResult {
  const option = item.options.find((candidate) => candidate.id === optionId);
  if (!option) {
    throw new Error(`Alternativa "${optionId}" não pertence ao item "${item.id}".`);
  }
  const previousItem = model.items[item.id] ?? { exposures: 0, correct: 0, streak: 0 };
  const correct = option.correct;
  const nowIso = now.toISOString();
  const streak = correct ? previousItem.streak + 1 : 0;
  const intervalIndex = correct ? Math.min(streak - 1, REVIEW_INTERVALS_MS.length - 1) : 0;
  const intervalMs = REVIEW_INTERVALS_MS[Math.max(0, intervalIndex)] ?? REVIEW_INTERVALS_MS[0];
  const nextReviewAt = new Date(now.getTime() + intervalMs).toISOString();

  const nextItem: LearnerItemState = {
    exposures: previousItem.exposures + 1,
    correct: previousItem.correct + (correct ? 1 : 0),
    lastResultAt: nowIso,
    nextReviewAt,
    streak,
  };

  const { skills, skillDeltas } = applySkillOutcomes(
    model.skills,
    item.skillIds,
    correct,
    option.misconception,
    nowIso,
    nextReviewAt,
  );

  return {
    model: {
      ...model,
      skills,
      items: { ...model.items, [item.id]: nextItem },
    },
    correct,
    option,
    skillDeltas,
    nextReviewAt,
  };
}

export type ProcedureDecisionResult = {
  model: LearnerModel;
  correct: boolean;
  option: ProcedureDecisionOption;
  skillDeltas: Record<string, number>;
  decisionState: LearnerDecisionState;
};

export function answerProcedureDecision(
  model: LearnerModel,
  procedureId: string,
  decision: ProcedureDecision,
  optionId: string,
  options: { mode?: "guided" | "challenge" | "review"; now?: Date } = {},
): ProcedureDecisionResult {
  const option = decision.options.find((candidate) => candidate.id === optionId);
  if (!option) {
    throw new Error(`Alternativa "${optionId}" não pertence à decisão "${decision.id}".`);
  }
  const now = options.now ?? new Date();
  const nowIso = now.toISOString();
  const correct = option.correct;
  const nextReviewAt = new Date(now.getTime() + REVIEW_INTERVALS_MS[0]).toISOString();
  const { skills, skillDeltas } = applySkillOutcomes(
    model.skills,
    decision.skillIds,
    correct,
    option.misconception,
    nowIso,
    nextReviewAt,
  );
  const previousProcedure = model.procedures[procedureId] ?? {
    attempts: 0,
    completed: false,
    decisions: {},
  };
  const previousDecision = previousProcedure.decisions[decision.id] ?? {
    attempts: 0,
    failures: 0,
    needsReview: false,
  };
  const needsReview =
    correct && options.mode === "review" ? false : correct ? previousDecision.needsReview : true;
  const decisionState: LearnerDecisionState = {
    attempts: previousDecision.attempts + 1,
    failures: previousDecision.failures + (correct ? 0 : 1),
    needsReview,
    lastResultAt: nowIso,
  };
  const procedureState: LearnerProcedureState = {
    ...previousProcedure,
    decisions: { ...previousProcedure.decisions, [decision.id]: decisionState },
  };
  return {
    model: {
      ...model,
      skills,
      procedures: { ...model.procedures, [procedureId]: procedureState },
    },
    correct,
    option,
    skillDeltas,
    decisionState,
  };
}

export function finishProcedureRun(
  model: LearnerModel,
  procedureId: string,
  options: { completed?: boolean; score?: number; countAttempt?: boolean } = {},
): LearnerModel {
  const previous = model.procedures[procedureId] ?? {
    attempts: 0,
    completed: false,
    decisions: {},
  };
  const attempts = previous.attempts + (options.countAttempt === false ? 0 : 1);
  const completed = previous.completed || options.completed === true;
  const bestScore =
    options.score === undefined
      ? previous.bestScore
      : Math.max(previous.bestScore ?? 0, options.score);
  const next: LearnerProcedureState = {
    attempts,
    completed,
    decisions: previous.decisions,
  };
  if (bestScore !== undefined) {
    next.bestScore = bestScore;
  }
  return {
    ...model,
    procedures: { ...model.procedures, [procedureId]: next },
  };
}

export function finishSession(model: LearnerModel, session: LearnerSessionSummary): LearnerModel {
  return {
    ...model,
    sessions: [...model.sessions, session].slice(-MAX_SESSIONS),
  };
}

function isWarmupItem(item: LearningItem): boolean {
  return item.tags.some(
    (tag) =>
      tag
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase() === "aquecimento",
  );
}

export type SelectSessionInput = {
  model: LearnerModel;
  items: readonly LearningItem[];
  mode?: LearningSessionMode;
  now?: Date;
  seed?: number;
  count?: number;
};

function averageSkillMastery(model: LearnerModel, item: LearningItem): number {
  if (item.skillIds.length === 0) {
    return 0;
  }
  const total = item.skillIds.reduce((sum, skillId) => sum + skillState(model, skillId).mastery, 0);
  return total / item.skillIds.length;
}

function isDueItem(model: LearnerModel, item: LearningItem, nowMs: number): boolean {
  const state = model.items[item.id];
  if (!state || state.exposures <= 0 || !state.nextReviewAt) {
    return false;
  }
  const due = Date.parse(state.nextReviewAt);
  return Number.isFinite(due) && due <= nowMs;
}

export function hasReviewHistory(model: LearnerModel, items: readonly LearningItem[]): boolean {
  return items.some((item) => (model.items[item.id]?.exposures ?? 0) > 0);
}

export function countDueItems(
  model: LearnerModel,
  items: readonly LearningItem[],
  now: Date = new Date(),
): number {
  return items.filter((item) => isDueItem(model, item, now.getTime())).length;
}

export function selectSession({
  model,
  items,
  mode = "quick",
  now = new Date(),
  seed = Date.now(),
  count = SESSION_SIZE,
}: SelectSessionInput): LearningSession | null {
  const available = items.filter((item) => item.status !== "draft");
  if (available.length === 0) {
    return null;
  }
  const nonWarmups = available.filter((item) => !isWarmupItem(item));
  let pool: LearningItem[];
  if (mode === "review") {
    pool = available.filter((item) => (model.items[item.id]?.exposures ?? 0) > 0);
    if (pool.length === 0) {
      return null;
    }
  } else {
    pool = nonWarmups.length >= count ? nonWarmups : available;
  }

  const random = mulberry32(seed);
  const shuffledPool = shuffle(pool, random);
  const tieOrder = new Map(shuffledPool.map((item, index) => [item.id, index]));
  const nowMs = now.getTime();
  const selected: LearningItem[] = [];
  const usedSkills = new Set<string>();
  const systemCounts = new Map<string, number>();
  const kindCounts = new Map<string, number>();
  const remaining = [...shuffledPool];

  const keyFor = (item: LearningItem): number[] => {
    const state = model.items[item.id];
    const due = isDueItem(model, item, nowMs) ? 0 : 1;
    const practiced = (state?.exposures ?? 0) > 0 ? 0 : 1;
    const mastery = averageSkillMastery(model, item);
    const systemCount = systemCounts.get(item.systemId) ?? 0;
    const kindCount = kindCounts.get(item.kind) ?? 0;
    const order = tieOrder.get(item.id) ?? 0;
    return mode === "review"
      ? [due, practiced, mastery, systemCount, kindCount, order]
      : [due, mastery, systemCount, kindCount, order];
  };

  const compareKeys = (left: number[], right: number[]): number => {
    const length = Math.max(left.length, right.length);
    for (let index = 0; index < length; index += 1) {
      const difference = (left[index] ?? 0) - (right[index] ?? 0);
      if (difference !== 0) {
        return difference;
      }
    }
    return 0;
  };

  const target = Math.min(count, pool.length);
  let allowSkillOverlap = false;
  while (selected.length < target && remaining.length > 0) {
    let bestIndex = -1;
    let bestKey: number[] | null = null;
    for (let index = 0; index < remaining.length; index += 1) {
      const candidate = remaining[index];
      if (!candidate) {
        continue;
      }
      if (!allowSkillOverlap && candidate.skillIds.some((skillId) => usedSkills.has(skillId))) {
        continue;
      }
      const key = keyFor(candidate);
      if (bestKey === null || compareKeys(key, bestKey) < 0) {
        bestKey = key;
        bestIndex = index;
      }
    }
    if (bestIndex < 0) {
      if (allowSkillOverlap) {
        break;
      }
      allowSkillOverlap = true;
      continue;
    }
    const [picked] = remaining.splice(bestIndex, 1);
    if (!picked) {
      break;
    }
    selected.push(picked);
    for (const skillId of picked.skillIds) {
      usedSkills.add(skillId);
    }
    systemCounts.set(picked.systemId, (systemCounts.get(picked.systemId) ?? 0) + 1);
    kindCounts.set(picked.kind, (kindCounts.get(picked.kind) ?? 0) + 1);
  }

  if (selected.length === 0) {
    return null;
  }

  const targetPositions = shuffle(
    Array.from({ length: selected.length }, (_, index) => index % 4),
    random,
  );

  const questions: SessionQuestion[] = [];
  selected.forEach((item, index) => {
    const correct = item.options.find((option) => option.correct);
    if (!correct) {
      return;
    }
    const distractors = shuffle(
      item.options.filter((option) => !option.correct),
      random,
    );
    const targetIndex = Math.min(3, targetPositions[index] ?? 0);
    const options = [...distractors];
    const position = Math.min(targetIndex, options.length);
    options.splice(position, 0, correct);
    questions.push({
      item,
      options,
      correctIndex: options.indexOf(correct),
    });
  });

  return {
    id: `session-${now.getTime()}-${seed}`,
    mode,
    startedAt: now.toISOString(),
    seed,
    questions,
  };
}

export function nextReviewAt(
  model: LearnerModel,
  items: readonly LearningItem[],
  itemIds?: readonly string[],
): string | null {
  const allowed = itemIds ? new Set(itemIds) : null;
  let earliest: { iso: string; ms: number } | null = null;
  for (const item of items) {
    if (allowed && !allowed.has(item.id)) {
      continue;
    }
    const iso = model.items[item.id]?.nextReviewAt;
    if (!iso) {
      continue;
    }
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) {
      continue;
    }
    if (!earliest || ms < earliest.ms) {
      earliest = { iso, ms };
    }
  }
  return earliest?.iso ?? null;
}

export type SkillSummary = {
  skill: LearningSkill;
  state: LearnerSkillState;
  level: MasteryLevel;
};

export function summarizeSkills(
  model: LearnerModel,
  skills: readonly LearningSkill[],
  skillIds?: readonly string[],
): SkillSummary[] {
  const allowed = skillIds ? new Set(skillIds) : null;
  return skills
    .filter((skill) => !allowed || allowed.has(skill.id))
    .map((skill) => {
      const state = skillState(model, skill.id);
      return { skill, state, level: masteryLevel(state.mastery, state.evidenceCount) };
    });
}

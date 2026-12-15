import type { Procedure, ProcedureStep } from "@motor-aberto/schema";
import { mulberry32, shuffle } from "../random";

export type ChallengeBest = {
  firstTry: number;
  total: number;
};

const MAX_SHUFFLE_ATTEMPTS = 12;

export function buildChallengeDeck(procedure: Procedure, seed = Date.now()): ProcedureStep[] {
  const canonical = procedure.steps;
  const steps = [...canonical];

  if (steps.length < 2) {
    return steps;
  }

  let deck = steps;

  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt += 1) {
    deck = shuffle(steps, mulberry32(seed + attempt * 7919));
    const isCanonical = deck.every((step, index) => step.id === canonical[index]?.id);

    if (!isCanonical) {
      return deck;
    }
  }

  const first = deck[0];
  return first ? [...deck.slice(1), first] : deck;
}

export function isNextChallengeStep(
  procedure: Procedure,
  completedCount: number,
  stepId: string,
): boolean {
  return procedure.steps[completedCount]?.id === stepId;
}

export function getChallengeProgress(totalSteps: number, completedCount: number): number {
  if (totalSteps <= 0) {
    return 0;
  }

  const safeCompleted = Math.min(Math.max(completedCount, 0), totalSteps);
  return Math.round((safeCompleted / totalSteps) * 100);
}

export function calculateChallengePercentage(firstTry: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  const safeFirstTry = Math.min(Math.max(firstTry, 0), total);
  return Math.round((safeFirstTry / total) * 100);
}

export function updateChallengeBest(
  previous: ChallengeBest | undefined,
  result: ChallengeBest,
): ChallengeBest {
  if (!previous || result.firstTry > previous.firstTry) {
    return result;
  }

  return previous;
}

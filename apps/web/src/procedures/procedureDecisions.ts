import type { Procedure, ProcedureDecision, ProcedureStep } from "@motor-aberto/schema";
import type { LearnerModel } from "../learning/engine";

export type DecisionRunState = {
  selectedOptionId: string | null;
  attempts: number;
  failures: number;
  correct: boolean;
};

export type ProcedureDecisionRef = {
  step: ProcedureStep;
  decision: ProcedureDecision;
};

export type Metric = {
  firstTry: number;
  total: number;
};

export type ProcedureReport = {
  safety: Metric;
  specifications: Metric;
  order: Metric;
  decisions: { firstTry: number; total: number; failed: number };
  autonomy: number;
};

export function getStepDecisions(step: ProcedureStep): ProcedureDecision[] {
  return step.decisions ?? [];
}

export function getProcedureDecisions(procedure: Procedure): ProcedureDecision[] {
  return procedure.steps.flatMap((step) => getStepDecisions(step));
}

export function countProcedureDecisions(procedure: Procedure): number {
  return getProcedureDecisions(procedure).length;
}

/** Decisões marcadas para revisão por terem falhado em execuções anteriores. */
export function procedureReviewCandidates(
  procedure: Procedure,
  model: LearnerModel,
): ProcedureDecisionRef[] {
  const stored = model.procedures[procedure.id]?.decisions ?? {};
  const candidates: ProcedureDecisionRef[] = [];
  for (const step of procedure.steps) {
    for (const decision of getStepDecisions(step)) {
      if (stored[decision.id]?.needsReview) {
        candidates.push({ step, decision });
      }
    }
  }
  return candidates;
}

export function buildProcedureReport(
  procedure: Procedure,
  decisionStates: Readonly<Record<string, DecisionRunState>>,
  options: {
    orderFirstTry?: number;
    orderTotal?: number;
    decisionIds?: readonly string[];
  } = {},
): ProcedureReport {
  const allowedDecisionIds = options.decisionIds ? new Set(options.decisionIds) : null;
  const decisions = getProcedureDecisions(procedure).filter(
    (decision) => allowedDecisionIds === null || allowedDecisionIds.has(decision.id),
  );
  const safety: Metric = { firstTry: 0, total: 0 };
  const specifications: Metric = { firstTry: 0, total: 0 };
  const order: Metric = { firstTry: options.orderFirstTry ?? 0, total: options.orderTotal ?? 0 };
  let failed = 0;

  for (const decision of decisions) {
    const state = decisionStates[decision.id];
    const firstTry = state?.correct === true && state.failures === 0;
    if (state && state.failures > 0) {
      failed += 1;
    }
    const buckets: Metric[] = [];
    if (decision.kind === "safety") {
      buckets.push(safety);
    } else if (decision.kind === "torque" || decision.kind === "verification") {
      buckets.push(specifications);
    } else {
      buckets.push(order);
    }
    for (const bucket of buckets) {
      bucket.total += 1;
      if (firstTry) {
        bucket.firstTry += 1;
      }
    }
  }

  const total = safety.total + specifications.total + order.total;
  const firstTry = safety.firstTry + specifications.firstTry + order.firstTry;
  return {
    safety,
    specifications,
    order,
    decisions: {
      firstTry: decisions.filter((decision) => {
        const state = decisionStates[decision.id];
        return state?.correct === true && state.failures === 0;
      }).length,
      total: decisions.length,
      failed,
    },
    autonomy: total === 0 ? 100 : Math.round((firstTry / total) * 100),
  };
}

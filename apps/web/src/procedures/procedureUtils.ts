import type { Procedure, ProcedureStep } from "@motor-aberto/schema";

export function getStepFocusParts(procedure: Procedure, step: ProcedureStep): string[] {
  return step.partIds.length > 0 ? step.partIds : procedure.partIds;
}

export function getProcedureProgress(
  procedure: Procedure,
  stepIndex: number,
  completed: boolean,
): number {
  if (completed) {
    return 100;
  }

  const safeIndex = Math.min(Math.max(stepIndex, 0), procedure.steps.length - 1);
  return Math.round(((safeIndex + 1) / procedure.steps.length) * 100);
}

export function isLastStep(procedure: Procedure, stepIndex: number): boolean {
  return stepIndex >= procedure.steps.length - 1;
}

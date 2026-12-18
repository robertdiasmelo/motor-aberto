import type { GuidedPathStep } from "@motor-aberto/schema";
import { describe, expect, it } from "vitest";
import {
  nextIncompleteStepId,
  normalizeGuidedPathProgress,
  parseGuidedPathProgress,
  resetGuidedPathProgress,
  setGuidedStepCompletion,
} from "./guidedPath";

function step(id: string, order: number): GuidedPathStep {
  return {
    id,
    order,
    level: 1,
    levelLabel: "Nível 1",
    title: `Etapa ${order}`,
    slug: `etapa-${order}`,
    summary: "Resumo",
    readMinutes: 2,
    explanation: ["Explicação"],
    goals: ["Objetivo"],
    checkpoint: "Pergunta",
    actions: [],
  };
}

const steps = [step("path.one", 1), step("path.two", 2), step("path.three", 3)];

describe("trilha guiada", () => {
  it("lê estado salvo inválido sem quebrar", () => {
    expect(parseGuidedPathProgress(null)).toEqual({
      completedStepIds: [],
      activeStepId: null,
    });
    expect(parseGuidedPathProgress("não é json")).toEqual({
      completedStepIds: [],
      activeStepId: null,
    });
    expect(
      parseGuidedPathProgress('{"completedStepIds":["path.one",4],"activeStepId":"path.two"}'),
    ).toEqual({ completedStepIds: ["path.one"], activeStepId: "path.two" });
  });

  it("mantém apenas etapas existentes e começa na primeira pendente", () => {
    const progress = normalizeGuidedPathProgress(
      JSON.stringify({
        completedStepIds: ["path.one", "path.one", "path.missing"],
        activeStepId: "path.missing",
      }),
      steps,
    );
    expect(progress).toEqual({
      completedStepIds: ["path.one"],
      activeStepId: "path.two",
    });
  });

  it("conclui, avança para a próxima pendente e reabre etapa", () => {
    const initial = resetGuidedPathProgress(steps);
    const doneFirst = setGuidedStepCompletion(initial, steps[0] as GuidedPathStep, steps);
    expect(doneFirst).toEqual({
      completedStepIds: ["path.one"],
      activeStepId: "path.two",
    });
    const doneLast = setGuidedStepCompletion(doneFirst, steps[2] as GuidedPathStep, steps);
    expect(doneLast.completedStepIds).toEqual(["path.one", "path.three"]);
    expect(doneLast.activeStepId).toBe("path.two");
    const reopened = setGuidedStepCompletion(doneFirst, steps[0] as GuidedPathStep, steps);
    expect(reopened).toEqual({ completedStepIds: [], activeStepId: "path.one" });
    expect(nextIncompleteStepId(steps, ["path.one", "path.two", "path.three"])).toBeNull();
  });

  it("reinicia a trilha", () => {
    expect(resetGuidedPathProgress(steps)).toEqual({
      completedStepIds: [],
      activeStepId: "path.one",
    });
  });
});

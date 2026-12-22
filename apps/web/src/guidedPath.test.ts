import type { GuidedPathStep, LearningItem } from "@motor-aberto/schema";
import { describe, expect, it } from "vitest";
import {
  allMissionSkillIds,
  missionSkillIds,
  nextIncompleteStepId,
  normalizeGuidedPathProgress,
  parseGuidedPathProgress,
  recommendGuidedStep,
  resetGuidedPathProgress,
  setGuidedStepCompletion,
  summarizeMission,
} from "./guidedPath";
import { createLearnerModel } from "./learning/engine";

function step(id: string, order: number, practiceItemIds: string[] = []): GuidedPathStep {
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
    modelAnswer: "Boa resposta.",
    practiceItemIds,
    actions: [],
  };
}

function learningItem(id: string, skillIds: string[]): LearningItem {
  return {
    id,
    vehicleId: "gol-1995-cli-16",
    systemId: "engine",
    kind: "explain-choice",
    skillIds,
    difficulty: 2,
    prompt: "Pergunta de teste?",
    evidence: [],
    options: [
      {
        id: "opt.a",
        text: "Alternativa correta",
        correct: true,
        feedback: "Feedback correto.",
        contentRefs: [],
        sourceIds: [],
      },
      {
        id: "opt.b",
        text: "Alternativa errada",
        correct: false,
        misconception: "teste",
        feedback: "Feedback errado.",
        contentRefs: [],
        sourceIds: [],
      },
      {
        id: "opt.c",
        text: "Outra alternativa",
        correct: false,
        misconception: "teste-dois",
        feedback: "Feedback errado.",
        contentRefs: [],
        sourceIds: [],
      },
    ],
    explanation: "Explicação de teste.",
    sourceIds: ["manual-ap1800-vw-ford"],
    status: "reviewed",
    confidence: "medium",
    tags: [],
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

describe("missões da trilha", () => {
  const missionSteps = [
    step("path.one", 1, ["learn.one"]),
    step("path.two", 2, ["learn.two"]),
    step("path.three", 3, ["learn.three"]),
  ];
  const missionItems = [
    learningItem("learn.one", ["skill.a"]),
    learningItem("learn.two", ["skill.b"]),
    learningItem("learn.three", ["skill.c"]),
  ];

  it("associa itens, habilidades e domínio médio da missão", () => {
    const model = createLearnerModel("gol-1995-cli-16");
    model.skills["skill.a"] = {
      mastery: 60,
      evidenceCount: 2,
      correctCount: 1,
      lastPracticedAt: "2026-12-22T12:00:00.000Z",
      nextReviewAt: "2026-12-23T12:00:00.000Z",
      misconceptions: {},
    };
    expect(missionSkillIds(missionSteps[0] as GuidedPathStep, missionItems)).toEqual(["skill.a"]);
    expect(summarizeMission(missionSteps[0] as GuidedPathStep, missionItems, model)).toMatchObject({
      mastery: 60,
      evidenceCount: 2,
      practiced: true,
    });
    expect(allMissionSkillIds(missionSteps, missionItems)).toEqual([
      "skill.a",
      "skill.b",
      "skill.c",
    ]);
  });

  it("recomenda a primeira missão fraca e pula etapa já demonstrada", () => {
    const model = createLearnerModel("gol-1995-cli-16");
    expect(recommendGuidedStep(missionSteps, missionItems, model, [])).toMatchObject({
      stepId: "path.one",
      mastery: 0,
      reason: "start",
    });
    model.skills["skill.a"] = {
      mastery: 75,
      evidenceCount: 2,
      correctCount: 2,
      lastPracticedAt: "2026-12-22T12:00:00.000Z",
      nextReviewAt: "2026-12-23T12:00:00.000Z",
      misconceptions: {},
    };
    expect(recommendGuidedStep(missionSteps, missionItems, model, [])).toMatchObject({
      stepId: "path.two",
      reason: "start",
    });
    model.skills["skill.b"] = {
      mastery: 65,
      evidenceCount: 1,
      correctCount: 1,
      lastPracticedAt: "2026-12-22T12:00:00.000Z",
      nextReviewAt: "2026-12-23T12:00:00.000Z",
      misconceptions: {},
    };
    model.skills["skill.c"] = {
      mastery: 70,
      evidenceCount: 1,
      correctCount: 1,
      lastPracticedAt: "2026-12-22T12:00:00.000Z",
      nextReviewAt: "2026-12-23T12:00:00.000Z",
      misconceptions: {},
    };
    expect(recommendGuidedStep(missionSteps, missionItems, model, [])).toMatchObject({
      stepId: "path.one",
      reason: "finish",
    });
    expect(
      recommendGuidedStep(missionSteps, missionItems, model, [
        "path.one",
        "path.two",
        "path.three",
      ]),
    ).toBeNull();
  });
});

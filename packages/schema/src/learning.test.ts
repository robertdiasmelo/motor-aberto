import { describe, expect, it } from "vitest";
import {
  LearningItemListSchema,
  LearningItemSchema,
  LearningSkillListSchema,
  LearningSkillSchema,
} from "./index.js";

const validSkill = {
  id: "skill.cooling.mixture",
  systemId: "cooling",
  title: "Preparar a mistura",
  description: "Usar 40% aditivo e 60% água.",
  prerequisiteIds: [],
};

const validItem = {
  id: "item.cooling.mix-ratio",
  vehicleId: "gol-1995-cli-16",
  systemId: "cooling",
  kind: "measurement-spec",
  skillIds: ["skill.cooling.mixture"],
  difficulty: 1,
  prompt: "Qual proporção usar?",
  context: "Preparo do líquido.",
  evidence: [
    {
      id: "ev.cooling.mix",
      label: "Referência",
      value: "40/60",
      sourceIds: ["manual-ap1800-vw-ford"],
      status: "reviewed",
    },
  ],
  options: [
    {
      id: "opt.a",
      text: "40% aditivo + 60% água",
      correct: true,
      feedback: "Correto: proporção do manual.",
      contentRefs: ["part.cooling.radiator"],
      sourceIds: [],
    },
    {
      id: "opt.b",
      text: "50% aditivo + 50% água",
      correct: false,
      misconception: "mistura-meio-a-meio",
      feedback: "Errado: não é a proporção do manual.",
      contentRefs: [],
      sourceIds: [],
    },
    {
      id: "opt.c",
      text: "100% aditivo concentrado",
      correct: false,
      misconception: "concentrado",
      feedback: "Errado: o aditivo precisa ser diluído.",
      contentRefs: [],
      sourceIds: [],
    },
  ],
  explanation: "A referência é 40% aditivo VW ou G11 e 60% água.",
  sourceIds: ["manual-ap1800-vw-ford"],
  status: "reviewed",
  confidence: "high",
  tags: [],
};

describe("LearningSkillSchema", () => {
  it("aceita skill válida com defaults", () => {
    const { prerequisiteIds: _ignored, ...minimal } = validSkill;
    const result = LearningSkillSchema.safeParse(minimal);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.prerequisiteIds).toEqual([]);
    expect(LearningSkillListSchema.safeParse([validSkill]).success).toBe(true);
  });

  it("rejeita skill sem descrição ou com campo extra", () => {
    expect(LearningSkillSchema.safeParse({ ...validSkill, description: "" }).success).toBe(false);
    expect(LearningSkillSchema.safeParse({ ...validSkill, extra: true }).success).toBe(false);
  });
});

describe("LearningItemSchema", () => {
  it("aceita item válido e listas", () => {
    const result = LearningItemSchema.safeParse(validItem);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.evidence[0]?.status).toBe("reviewed");
      expect(result.data.status).toBe("reviewed");
    }
    expect(LearningItemListSchema.safeParse([validItem, validItem]).success).toBe(true);
  });

  it("rejeita item sem skills, com tipo inválido ou fora de 3–4 opções", () => {
    expect(LearningItemSchema.safeParse({ ...validItem, skillIds: [] }).success).toBe(false);
    expect(LearningItemSchema.safeParse({ ...validItem, kind: "inventado" }).success).toBe(false);
    expect(
      LearningItemSchema.safeParse({ ...validItem, options: validItem.options.slice(0, 1) })
        .success,
    ).toBe(false);
    expect(
      LearningItemSchema.safeParse({
        ...validItem,
        options: [...validItem.options, ...validItem.options, ...validItem.options],
      }).success,
    ).toBe(false);
  });

  it("rejeita item sem fonte, sem feedback e com campo desconhecido", () => {
    expect(LearningItemSchema.safeParse({ ...validItem, sourceIds: [] }).success).toBe(false);
    const noFeedback = structuredClone(validItem);
    noFeedback.options[0] = { ...noFeedback.options[0], feedback: "" } as never;
    expect(LearningItemSchema.safeParse(noFeedback).success).toBe(false);
    expect(LearningItemSchema.safeParse({ ...validItem, extra: 1 }).success).toBe(false);
  });

  it("rejeita dificuldade fora de 1–5", () => {
    expect(LearningItemSchema.safeParse({ ...validItem, difficulty: 0 }).success).toBe(false);
    expect(LearningItemSchema.safeParse({ ...validItem, difficulty: 6 }).success).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { PartSchema, ProcedureSchema } from "./index.js";

const validPart = {
  id: "part.test.example",
  systemId: "engine",
  assemblyId: "asm.test.example",
  name: "Peça de teste",
  slug: "peca-de-teste",
  function: "Função de teste.",
  location: "Local de teste.",
  review: { status: "draft" },
  confidence: "medium",
};

const validProcedure = {
  id: "proc.test.example",
  vehicleId: "gol-1995-cli-16",
  systemId: "engine",
  title: "Procedimento de teste",
  slug: "procedimento-de-teste",
  difficulty: 1,
  estimatedMinutes: 10,
  steps: [
    {
      id: "proc.test.example.step-1",
      order: 1,
      title: "Passo de teste",
      instruction: "Faça algo simples.",
    },
  ],
  review: { status: "draft" },
};

describe("PartSchema", () => {
  it("aceita uma peça mínima válida", () => {
    const result = PartSchema.safeParse(validPart);
    expect(result.success).toBe(true);
  });

  it("rejeita peça sem função", () => {
    const { function: _ignored, ...withoutFunction } = validPart;
    const result = PartSchema.safeParse(withoutFunction);
    expect(result.success).toBe(false);
  });

  it("rejeita campo desconhecido", () => {
    const result = PartSchema.safeParse({ ...validPart, campoExtra: true });
    expect(result.success).toBe(false);
  });
});

describe("ProcedureSchema", () => {
  it("aceita um procedimento mínimo válido", () => {
    const result = ProcedureSchema.safeParse(validProcedure);
    expect(result.success).toBe(true);
  });

  it("rejeita procedimento sem passos", () => {
    const result = ProcedureSchema.safeParse({ ...validProcedure, steps: [] });
    expect(result.success).toBe(false);
  });

  it("rejeita passo fora do formato", () => {
    const result = ProcedureSchema.safeParse({
      ...validProcedure,
      steps: [{ id: "step", order: "um", title: "x", instruction: "y" }],
    });
    expect(result.success).toBe(false);
  });
});

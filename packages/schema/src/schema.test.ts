import { describe, expect, it } from "vitest";

import { OccurrenceSchema, PartSchema, ProcedureSchema, RelationSchema } from "./index.js";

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
    if (result.success) {
      expect(result.data.kind).toBe("other");
    }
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

describe("OccurrenceSchema", () => {
  it("aceita ocorrência mínima com quantidade padrão", () => {
    const result = OccurrenceSchema.safeParse({
      id: "occ.engine.example",
      assemblyId: "asm.engine.example",
      partId: "part.engine.example",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantity).toBe(1);
    }
  });

  it("rejeita quantidade zero", () => {
    const result = OccurrenceSchema.safeParse({
      id: "occ.engine.example",
      assemblyId: "asm.engine.example",
      partId: "part.engine.example",
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });
});

describe("RelationSchema", () => {
  it("aceita relação entre ocorrências", () => {
    const result = RelationSchema.safeParse({
      id: "rel.engine.example.seals",
      type: "sealsBetween",
      from: "occ.engine.gasket",
      to: ["occ.engine.block", "occ.engine.head"],
      description: "Veda o conjunto.",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita relação sem destino", () => {
    const result = RelationSchema.safeParse({
      id: "rel.engine.example.seals",
      type: "sealsBetween",
      from: "occ.engine.gasket",
      to: [],
    });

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

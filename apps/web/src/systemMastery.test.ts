import type { Diagnostic, Part, Procedure, System } from "@motor-aberto/schema";
import { describe, expect, it } from "vitest";
import { computeSystemMastery } from "./systemMastery";

function system(id: string, order: number): System {
  return {
    id,
    vehicleId: "test",
    name: id,
    slug: id,
    description: id,
    order,
    assemblies: [],
    occurrences: [],
    relations: [],
    fluidSpecs: [],
  };
}

function part(id: string, systemId: string): Part {
  return {
    id,
    systemId,
    assemblyId: "asm",
    kind: "other",
    name: id,
    slug: id,
    aliases: [],
    function: id,
    location: id,
    oemNumbers: [],
    serviceNotes: [],
    tools: [],
    warnings: [],
    media: [],
    sources: [],
    technicalFacts: [],
    kits: [],
    review: { status: "reviewed" },
    confidence: "medium",
    tags: [],
  };
}

function procedure(id: string, systemId: string): Procedure {
  return {
    id,
    vehicleId: "test",
    systemId,
    title: id,
    slug: id,
    difficulty: 1,
    estimatedMinutes: 5,
    tools: [],
    partIds: [],
    safety: [],
    steps: [],
    sources: [],
    review: { status: "reviewed" },
  };
}

function diagnostic(id: string, systemId: string): Diagnostic {
  return {
    id,
    vehicleId: "test",
    systemId,
    title: id,
    slug: id,
    symptom: id,
    summary: id,
    urgency: "medium",
    order: 1,
    checks: [],
    conclusion: id,
    sources: [],
    review: { status: "reviewed" },
  };
}

const systems = [system("cooling", 1)];
const parts = [part("part.a", "cooling"), part("part.b", "cooling")];
const procedures = [procedure("proc.a", "cooling")];
const diagnostics = [diagnostic("diag.a", "cooling")];

function compute(overrides: Partial<Parameters<typeof computeSystemMastery>[0]> = {}) {
  return computeSystemMastery({
    systems,
    parts,
    procedures,
    diagnostics,
    viewedPartIds: [],
    understoodPartIds: [],
    completedProcedureIds: [],
    viewedDiagnosticIds: [],
    ...overrides,
  });
}

describe("mapa de domínio por sistema", () => {
  it("começa sem explorar e aponta para a primeira peça", () => {
    const snapshot = compute();
    expect(snapshot.systems[0]?.state).toBe("none");
    expect(snapshot.nextStep).toMatchObject({ action: "part", targetId: "part.a" });
  });

  it("sobe para explorado, entendido e praticado", () => {
    expect(compute({ viewedPartIds: ["part.a"] }).systems[0]?.state).toBe("explored");
    expect(
      compute({ viewedPartIds: ["part.a"], understoodPartIds: ["part.a"] }).systems[0]?.state,
    ).toBe("understood");
    expect(
      compute({ viewedPartIds: ["part.a"], completedProcedureIds: ["proc.a"] }).systems[0]?.state,
    ).toBe("practiced");
  });

  it("avança para procedimento e diagnóstico quando as peças já foram vistas", () => {
    const viewedAll = compute({
      viewedPartIds: ["part.a", "part.b"],
      understoodPartIds: ["part.a", "part.b"],
    });
    expect(viewedAll.nextStep).toMatchObject({ action: "procedure", targetId: "proc.a" });
    const practiced = compute({
      viewedPartIds: ["part.a", "part.b"],
      understoodPartIds: ["part.a", "part.b"],
      completedProcedureIds: ["proc.a"],
    });
    expect(practiced.nextStep).toMatchObject({ action: "diagnostic", targetId: "diag.a" });
  });
});

import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";

import { getProcedureProgress, getStepFocusParts, isLastStep } from "./procedureUtils";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

const procedure = catalog.procedures[0];

if (!procedure) {
  throw new Error("Nenhum procedimento encontrado no catálogo.");
}

describe("procedureUtils", () => {
  it("usa as peças da etapa ou as peças do procedimento como fallback", () => {
    const firstStep = procedure.steps[0];
    const stepWithParts = procedure.steps.find((step) => step.partIds.length > 0);

    if (!firstStep || !stepWithParts) {
      throw new Error("Procedimento de teste sem etapas suficientes.");
    }

    expect(firstStep.partIds).toHaveLength(0);
    expect(getStepFocusParts(procedure, firstStep)).toEqual(procedure.partIds);
    expect(getStepFocusParts(procedure, stepWithParts)).toEqual(stepWithParts.partIds);
  });

  it("calcula o progresso da etapa e o estado concluído", () => {
    const lastIndex = procedure.steps.length - 1;

    expect(getProcedureProgress(procedure, 0, false)).toBe(
      Math.round(100 / procedure.steps.length),
    );
    expect(getProcedureProgress(procedure, lastIndex, false)).toBe(100);
    expect(getProcedureProgress(procedure, lastIndex, true)).toBe(100);
  });

  it("identifica a última etapa", () => {
    const lastIndex = procedure.steps.length - 1;

    expect(isLastStep(procedure, 0)).toBe(false);
    expect(isLastStep(procedure, lastIndex)).toBe(true);
  });
});

import type { Diagnostic, Part, Procedure, System } from "@motor-aberto/schema";
import {
  COMPLETED_PROCEDURES_KEY,
  UNDERSTOOD_PARTS_KEY,
  VIEWED_DIAGNOSTICS_KEY,
  VIEWED_PARTS_KEY,
} from "./progress";
import { readVehicleStorage } from "./storage";

export type SystemMasteryState = "none" | "explored" | "understood" | "practiced";

export type MasteryStep = {
  systemId: string;
  systemName: string;
  action: "part" | "procedure" | "diagnostic";
  targetId: string;
  label: string;
};

export type SystemMastery = {
  systemId: string;
  name: string;
  totalParts: number;
  viewedParts: number;
  understoodParts: number;
  completedProcedures: number;
  viewedDiagnostics: number;
  state: SystemMasteryState;
  nextStep: MasteryStep | null;
};

export type SystemMasterySnapshot = {
  systems: SystemMastery[];
  nextStep: MasteryStep | null;
};

export const MASTERY_STATE_LABELS: Record<SystemMasteryState, string> = {
  none: "não explorado",
  explored: "explorado",
  understood: "entendido",
  practiced: "praticado",
};

export type MasteryInput = {
  systems: readonly System[];
  parts: readonly Part[];
  procedures: readonly Procedure[];
  diagnostics: readonly Diagnostic[];
  viewedPartIds: readonly string[];
  understoodPartIds: readonly string[];
  completedProcedureIds: readonly string[];
  viewedDiagnosticIds: readonly string[];
};

export function computeSystemMastery(input: MasteryInput): SystemMasterySnapshot {
  const viewedParts = new Set(input.viewedPartIds);
  const understoodParts = new Set(input.understoodPartIds);
  const completedProcedures = new Set(input.completedProcedureIds);
  const viewedDiagnostics = new Set(input.viewedDiagnosticIds);
  const result: SystemMastery[] = [];

  for (const system of [...input.systems].sort((a, b) => a.order - b.order)) {
    const systemParts = input.parts.filter((part) => part.systemId === system.id);
    const systemProcedures = input.procedures.filter(
      (procedure) => procedure.systemId === system.id,
    );
    const systemDiagnostics = input.diagnostics.filter(
      (diagnostic) => diagnostic.systemId === system.id,
    );
    const viewed = systemParts.filter((part) => viewedParts.has(part.id));
    const understood = systemParts.filter((part) => understoodParts.has(part.id));
    const completed = systemProcedures.filter((procedure) => completedProcedures.has(procedure.id));
    const diagnosticsViewed = systemDiagnostics.filter((diagnostic) =>
      viewedDiagnostics.has(diagnostic.id),
    );
    const explored = viewed.length > 0;
    const understoodState = understood.length > 0;
    const practiced = completed.length > 0 || diagnosticsViewed.length > 0;
    const state: SystemMasteryState = practiced
      ? "practiced"
      : understoodState
        ? "understood"
        : explored
          ? "explored"
          : "none";

    const nextPart = systemParts.find((part) => !viewedParts.has(part.id));
    const nextUnderstood = systemParts.find(
      (part) => viewedParts.has(part.id) && !understoodParts.has(part.id),
    );
    const nextProcedure = systemProcedures.find(
      (procedure) => !completedProcedures.has(procedure.id),
    );
    const nextDiagnostic = systemDiagnostics.find(
      (diagnostic) => !viewedDiagnostics.has(diagnostic.id),
    );

    let nextStep: MasteryStep | null = null;
    if (nextPart) {
      nextStep = {
        systemId: system.id,
        systemName: system.name,
        action: "part",
        targetId: nextPart.id,
        label: `Explorar ${nextPart.name}`,
      };
    } else if (nextUnderstood) {
      nextStep = {
        systemId: system.id,
        systemName: system.name,
        action: "part",
        targetId: nextUnderstood.id,
        label: `Abrir a explicação de ${nextUnderstood.name}`,
      };
    } else if (nextProcedure) {
      nextStep = {
        systemId: system.id,
        systemName: system.name,
        action: "procedure",
        targetId: nextProcedure.id,
        label: `Praticar: ${nextProcedure.title}`,
      };
    } else if (nextDiagnostic) {
      nextStep = {
        systemId: system.id,
        systemName: system.name,
        action: "diagnostic",
        targetId: nextDiagnostic.id,
        label: `Investigar: ${nextDiagnostic.title}`,
      };
    }

    result.push({
      systemId: system.id,
      name: system.name,
      totalParts: systemParts.length,
      viewedParts: viewed.length,
      understoodParts: understood.length,
      completedProcedures: completed.length,
      viewedDiagnostics: diagnosticsViewed.length,
      state,
      nextStep,
    });
  }

  return {
    systems: result,
    nextStep: result.find((item) => item.nextStep !== null)?.nextStep ?? null,
  };
}

function readList(vehicleId: string, key: string): string[] {
  const raw = readVehicleStorage(vehicleId, key);
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export function readSystemMastery(
  vehicleId: string,
  systems: readonly System[],
  parts: readonly Part[],
  procedures: readonly Procedure[],
  diagnostics: readonly Diagnostic[],
): SystemMasterySnapshot {
  return computeSystemMastery({
    systems,
    parts,
    procedures,
    diagnostics,
    viewedPartIds: readList(vehicleId, VIEWED_PARTS_KEY),
    understoodPartIds: readList(vehicleId, UNDERSTOOD_PARTS_KEY),
    completedProcedureIds: readList(vehicleId, COMPLETED_PROCEDURES_KEY),
    viewedDiagnosticIds: readList(vehicleId, VIEWED_DIAGNOSTICS_KEY),
  });
}

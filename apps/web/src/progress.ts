import { parseDiagnosticChecks } from "./diagnostics/diagnosticChecks";
import { readMaintenanceLog } from "./maintenance/maintenanceLog";
import { readVehicleStorage, writeVehicleStorage } from "./storage";

export const PROGRESS_EVENT = "motor-aberto:progress";
export const VIEWED_PARTS_KEY = "viewed-parts";
export const UNDERSTOOD_PARTS_KEY = "understood-parts";
export const VIEWED_DIAGNOSTICS_KEY = "viewed-diagnostics";
export const COMPLETED_PROCEDURES_KEY = "completed-procedures";
export const QUIZ_BEST_KEY = "quiz-best";
export const QUIZ_TOTAL = 10;

export type ProgressTargets = {
  partIds: readonly string[];
  procedureIds: readonly string[];
  diagnosticIds: readonly string[];
  diagnosticCheckIds?: Readonly<Record<string, readonly string[]>>;
};

export type ProgressAchievement = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  current: number;
  target: number;
};

export type ProgressSummary = {
  partsViewed: number;
  partsTotal: number;
  proceduresCompleted: number;
  proceduresTotal: number;
  diagnosticsViewed: number;
  diagnosticsTotal: number;
  quizBest: number;
  quizTotal: number;
  maintenanceEntries: number;
  diagnosticChecksDone: number;
  diagnosticChecksTotal: number;
  achievements: ProgressAchievement[];
};

function readStringArray(vehicleId: string, key: string): string[] {
  const raw = readVehicleStorage(vehicleId, key);
  if (raw === null) {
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

function readQuizBest(vehicleId: string): number {
  const raw = readVehicleStorage(vehicleId, QUIZ_BEST_KEY);
  if (raw === null) {
    return 0;
  }
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.min(QUIZ_TOTAL, Math.floor(value)) : 0;
}

export function computeProgress(
  partsViewedIds: readonly string[],
  completedProcedureIds: readonly string[],
  viewedDiagnosticIds: readonly string[],
  quizBest: number,
  targets: ProgressTargets,
  maintenanceCount = 0,
  diagnosticChecksDone = 0,
  diagnosticChecksTotal = 0,
): ProgressSummary {
  const targetsPart = new Set(targets.partIds);
  const targetsProcedure = new Set(targets.procedureIds);
  const targetsDiagnostic = new Set(targets.diagnosticIds);
  const uniqueParts = new Set(partsViewedIds.filter((id) => targetsPart.has(id)));
  const uniqueProcedures = new Set(completedProcedureIds.filter((id) => targetsProcedure.has(id)));
  const uniqueDiagnostics = new Set(viewedDiagnosticIds.filter((id) => targetsDiagnostic.has(id)));
  const partsViewed = uniqueParts.size;
  const partsTotal = targetsPart.size;
  const proceduresCompleted = uniqueProcedures.size;
  const proceduresTotal = targetsProcedure.size;
  const diagnosticsViewed = uniqueDiagnostics.size;
  const diagnosticsTotal = targetsDiagnostic.size;
  const best = Math.max(0, Math.min(QUIZ_TOTAL, Math.floor(quizBest)));

  const achievements: ProgressAchievement[] = [
    {
      id: "part-first",
      title: "Primeira peça",
      description: "Abra a ficha de pelo menos 1 peça do catálogo.",
      unlocked: partsViewed >= 1,
      current: partsViewed,
      target: 1,
    },
    {
      id: "part-10",
      title: "Explorador",
      description: "Explore 10 peças do catálogo.",
      unlocked: partsViewed >= 10,
      current: partsViewed,
      target: 10,
    },
    {
      id: "part-25",
      title: "Familiar",
      description: "Explore 25 peças do catálogo.",
      unlocked: partsViewed >= 25,
      current: partsViewed,
      target: 25,
    },
    {
      id: "part-all",
      title: "Coleção completa",
      description: "Explore todas as peças do catálogo.",
      unlocked: partsTotal > 0 && partsViewed >= partsTotal,
      current: partsViewed,
      target: partsTotal,
    },
    {
      id: "proc-first",
      title: "Mão na massa",
      description: "Conclua pelo menos 1 procedimento guiado.",
      unlocked: proceduresCompleted >= 1,
      current: proceduresCompleted,
      target: 1,
    },
    {
      id: "proc-all",
      title: "Guia completo",
      description: "Conclua todos os procedimentos guiados.",
      unlocked: proceduresTotal > 0 && proceduresCompleted >= proceduresTotal,
      current: proceduresCompleted,
      target: proceduresTotal,
    },
    {
      id: "diag-first",
      title: "Sintoma investigado",
      description: "Consulte pelo menos 1 diagnóstico rápido.",
      unlocked: diagnosticsViewed >= 1,
      current: diagnosticsViewed,
      target: 1,
    },
    {
      id: "diag-all",
      title: "Plantão completo",
      description: "Consulte todos os diagnósticos rápidos.",
      unlocked: diagnosticsTotal > 0 && diagnosticsViewed >= diagnosticsTotal,
      current: diagnosticsViewed,
      target: diagnosticsTotal,
    },
    {
      id: "quiz-8",
      title: "Quiz 80%",
      description: "Acerte pelo menos 8 de 10 no quiz de identificação.",
      unlocked: best >= 8,
      current: best,
      target: 8,
    },
    {
      id: "quiz-10",
      title: "Gabarito",
      description: "Acerte as 10 perguntas do quiz.",
      unlocked: best >= 10,
      current: best,
      target: 10,
    },
    {
      id: "maintenance-first",
      title: "Diário iniciado",
      description: "Registre pelo menos 1 manutenção no diário.",
      unlocked: maintenanceCount >= 1,
      current: maintenanceCount,
      target: 1,
    },
    {
      id: "maintenance-3",
      title: "Histórico em dia",
      description: "Registre 3 manutenções no diário.",
      unlocked: maintenanceCount >= 3,
      current: maintenanceCount,
      target: 3,
    },
    {
      id: "checks-first",
      title: "Checklist iniciado",
      description: "Marque pelo menos 1 verificação de diagnóstico como concluída.",
      unlocked: diagnosticChecksDone >= 1,
      current: diagnosticChecksDone,
      target: 1,
    },
    {
      id: "checks-all",
      title: "Checklist completo",
      description: "Conclua todas as verificações de todas as árvores de diagnóstico.",
      unlocked: diagnosticChecksTotal > 0 && diagnosticChecksDone >= diagnosticChecksTotal,
      current: diagnosticChecksDone,
      target: diagnosticChecksTotal,
    },
  ];

  return {
    partsViewed,
    partsTotal,
    proceduresCompleted,
    proceduresTotal,
    diagnosticsViewed,
    diagnosticsTotal,
    quizBest: best,
    quizTotal: QUIZ_TOTAL,
    maintenanceEntries: Math.max(0, maintenanceCount),
    diagnosticChecksDone: Math.max(0, diagnosticChecksDone),
    diagnosticChecksTotal: Math.max(0, diagnosticChecksTotal),
    achievements,
  };
}

export function readProgressSummary(vehicleId: string, targets: ProgressTargets): ProgressSummary {
  const checksState = parseDiagnosticChecks(readVehicleStorage(vehicleId, "diagnostic-checks"));
  let checksDone = 0;
  let checksTotal = 0;
  for (const [diagnosticId, checkIds] of Object.entries(targets.diagnosticCheckIds ?? {})) {
    const marked = new Set(checksState[diagnosticId] ?? []);
    checksTotal += checkIds.length;
    checksDone += checkIds.filter((id) => marked.has(id)).length;
  }
  return computeProgress(
    readStringArray(vehicleId, VIEWED_PARTS_KEY),
    readStringArray(vehicleId, COMPLETED_PROCEDURES_KEY),
    readStringArray(vehicleId, VIEWED_DIAGNOSTICS_KEY),
    readQuizBest(vehicleId),
    targets,
    readMaintenanceLog(vehicleId).length,
    checksDone,
    checksTotal,
  );
}

function notifyProgress(): void {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }
}

export function markPartViewed(vehicleId: string, partId: string): void {
  const list = readStringArray(vehicleId, VIEWED_PARTS_KEY);
  if (list.includes(partId)) {
    return;
  }
  writeVehicleStorage(vehicleId, VIEWED_PARTS_KEY, JSON.stringify([...list, partId]));
  notifyProgress();
}

export function markPartUnderstood(vehicleId: string, partId: string): void {
  const list = readStringArray(vehicleId, UNDERSTOOD_PARTS_KEY);
  if (list.includes(partId)) {
    return;
  }
  writeVehicleStorage(vehicleId, UNDERSTOOD_PARTS_KEY, JSON.stringify([...list, partId]));
  notifyProgress();
}

export function markDiagnosticViewed(vehicleId: string, diagnosticId: string): void {
  const list = readStringArray(vehicleId, VIEWED_DIAGNOSTICS_KEY);
  if (list.includes(diagnosticId)) {
    return;
  }
  writeVehicleStorage(vehicleId, VIEWED_DIAGNOSTICS_KEY, JSON.stringify([...list, diagnosticId]));
  notifyProgress();
}

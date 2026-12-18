import { readVehicleStorage, writeVehicleStorage } from "../storage";

export const DIAGNOSTIC_CHECKS_KEY = "diagnostic-checks";

export type DiagnosticCheckState = Record<string, string[]>;

export function parseDiagnosticChecks(raw: string | null): DiagnosticCheckState {
  if (!raw) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: DiagnosticCheckState = {};
    for (const [diagnosticId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(value)) {
        continue;
      }
      const ids = [...new Set(value.filter((id): id is string => typeof id === "string"))];
      if (ids.length > 0) {
        result[diagnosticId] = ids;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function readDiagnosticChecks(vehicleId: string): DiagnosticCheckState {
  return parseDiagnosticChecks(readVehicleStorage(vehicleId, DIAGNOSTIC_CHECKS_KEY));
}

export function writeDiagnosticChecks(vehicleId: string, state: DiagnosticCheckState): void {
  writeVehicleStorage(vehicleId, DIAGNOSTIC_CHECKS_KEY, JSON.stringify(state));
}

export function toggleDiagnosticCheck(
  state: DiagnosticCheckState,
  diagnosticId: string,
  checkId: string,
): DiagnosticCheckState {
  const current = state[diagnosticId] ?? [];
  const next = current.includes(checkId)
    ? current.filter((id) => id !== checkId)
    : [...current, checkId];
  const updated = { ...state };
  if (next.length === 0) {
    delete updated[diagnosticId];
  } else {
    updated[diagnosticId] = next;
  }
  return updated;
}

export function clearDiagnosticChecks(
  state: DiagnosticCheckState,
  diagnosticId: string,
): DiagnosticCheckState {
  const updated = { ...state };
  delete updated[diagnosticId];
  return updated;
}

export function completedCheckCount(
  state: DiagnosticCheckState,
  diagnosticId: string,
  validCheckIds?: ReadonlySet<string>,
): number {
  const ids = state[diagnosticId] ?? [];
  return validCheckIds ? ids.filter((id) => validCheckIds.has(id)).length : ids.length;
}

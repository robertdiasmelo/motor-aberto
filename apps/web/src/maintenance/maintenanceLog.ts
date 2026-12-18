import { readVehicleStorage, writeVehicleStorage } from "../storage";

export const MAINTENANCE_LOG_KEY = "maintenance-log";
export const MAINTENANCE_NOTE_MAX = 600;

export type MaintenanceEntry = {
  id: string;
  date: string;
  km?: number;
  procedureId?: string;
  note?: string;
};

export type MaintenanceDraft = Omit<MaintenanceEntry, "id">;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidMaintenanceDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseMaintenanceLog(raw: string | null): MaintenanceEntry[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .flatMap((item) => {
        if (
          typeof item.id !== "string" ||
          typeof item.date !== "string" ||
          !isValidMaintenanceDate(item.date)
        ) {
          return [];
        }
        const entry: MaintenanceEntry = { id: item.id, date: item.date };
        if (typeof item.km === "number" && Number.isFinite(item.km) && item.km >= 0) {
          entry.km = Math.floor(item.km);
        }
        if (typeof item.procedureId === "string" && item.procedureId.trim()) {
          entry.procedureId = item.procedureId;
        }
        if (typeof item.note === "string" && item.note.trim()) {
          entry.note = item.note.trim().slice(0, MAINTENANCE_NOTE_MAX);
        }
        return [entry];
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  } catch {
    return [];
  }
}

export function validateMaintenanceDraft(draft: MaintenanceDraft): string | null {
  if (!isValidMaintenanceDate(draft.date)) {
    return "Informe uma data válida.";
  }
  if (draft.km !== undefined && (!Number.isFinite(draft.km) || draft.km < 0)) {
    return "Informe uma quilometragem válida.";
  }
  if (!draft.procedureId && !draft.note?.trim()) {
    return "Informe um procedimento ou uma observação.";
  }
  if ((draft.note?.length ?? 0) > MAINTENANCE_NOTE_MAX) {
    return `A observação deve ter no máximo ${MAINTENANCE_NOTE_MAX} caracteres.`;
  }
  return null;
}

export function addMaintenanceEntry(
  entries: readonly MaintenanceEntry[],
  draft: MaintenanceDraft,
  id: string,
): MaintenanceEntry[] {
  const entry: MaintenanceEntry = { id, date: draft.date };
  if (draft.km !== undefined) {
    entry.km = Math.floor(draft.km);
  }
  if (draft.procedureId) {
    entry.procedureId = draft.procedureId;
  }
  if (draft.note?.trim()) {
    entry.note = draft.note.trim().slice(0, MAINTENANCE_NOTE_MAX);
  }
  return [entry, ...entries].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
}

export function removeMaintenanceEntry(
  entries: readonly MaintenanceEntry[],
  id: string,
): MaintenanceEntry[] {
  return entries.filter((entry) => entry.id !== id);
}

export function readMaintenanceLog(vehicleId: string): MaintenanceEntry[] {
  return parseMaintenanceLog(readVehicleStorage(vehicleId, MAINTENANCE_LOG_KEY));
}

export function writeMaintenanceLog(vehicleId: string, entries: MaintenanceEntry[]): void {
  writeVehicleStorage(vehicleId, MAINTENANCE_LOG_KEY, JSON.stringify(entries));
}

export function todayIsoDate(now: Date = new Date()): string {
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function formatMaintenanceDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}/${month}/${year}` : iso;
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function maintenanceLogToCsv(
  entries: readonly MaintenanceEntry[],
  procedureTitles: ReadonlyMap<string, string> = new Map(),
): string {
  const titleFor = (id: string): string => procedureTitles.get(id) ?? id;
  const lines = ['"Data";"Km";"Procedimento";"Observação"'];
  for (const entry of [...entries].sort((a, b) => b.date.localeCompare(a.date))) {
    lines.push(
      [
        csvCell(formatMaintenanceDate(entry.date)),
        csvCell(entry.km !== undefined ? String(entry.km) : ""),
        csvCell(entry.procedureId ? titleFor(entry.procedureId) : ""),
        csvCell(entry.note ?? ""),
      ].join(";"),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

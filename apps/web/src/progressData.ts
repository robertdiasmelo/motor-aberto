export const PROGRESS_PREFIX = "motor-aberto:";
export const PROGRESS_BACKUP_VERSION = 1;

export type ProgressStorage = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key"> & {
  readonly length: number;
};

export type ProgressBackup = {
  app: "motor-aberto";
  version: 1;
  exportedAt: string;
  entries: Record<string, string>;
};

export type ParseProgressResult =
  { ok: true; entries: Record<string, string> } | { ok: false; error: string };

function defaultStorage(): ProgressStorage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function progressKeys(storage: ProgressStorage): string[] {
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key?.startsWith(PROGRESS_PREFIX)) {
      keys.push(key);
    }
  }
  return keys;
}

/** Coleta somente as chaves do app neste navegador (nunca dados de outros sites). */
export function collectProgressEntries(
  storage: ProgressStorage | null = defaultStorage(),
): Record<string, string> {
  if (!storage) {
    return {};
  }
  const entries: Array<[string, string]> = [];
  try {
    for (const key of progressKeys(storage)) {
      const value = storage.getItem(key);
      if (value !== null) {
        entries.push([key, value]);
      }
    }
  } catch {
    return {};
  }
  entries.sort(([left], [right]) => left.localeCompare(right));
  return Object.fromEntries(entries);
}

export function createProgressBackup(
  storage: ProgressStorage | null = defaultStorage(),
  now: Date = new Date(),
): ProgressBackup {
  return {
    app: "motor-aberto",
    version: PROGRESS_BACKUP_VERSION,
    exportedAt: now.toISOString(),
    entries: collectProgressEntries(storage),
  };
}

export function parseProgressBackup(raw: string): ParseProgressResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "O arquivo não parece ser um backup do Motor Aberto." };
  }

  const candidate = parsed as Record<string, unknown>;
  if (candidate.app !== "motor-aberto") {
    return { ok: false, error: "O arquivo não parece ser um backup do Motor Aberto." };
  }
  if (candidate.version !== PROGRESS_BACKUP_VERSION) {
    return { ok: false, error: "Versão de backup não suportada por este app." };
  }
  if (
    !candidate.entries ||
    typeof candidate.entries !== "object" ||
    Array.isArray(candidate.entries)
  ) {
    return { ok: false, error: "O backup não contém dados de progresso válidos." };
  }

  const entries: Record<string, string> = {};
  const rawEntries = Object.entries(candidate.entries as Record<string, unknown>);
  if (rawEntries.length > 200) {
    return { ok: false, error: "O backup tem dados demais para ser um progresso do app." };
  }

  let totalLength = 0;
  for (const [key, value] of rawEntries) {
    if (!key.startsWith(PROGRESS_PREFIX) || key.length > 200) {
      return { ok: false, error: "O backup contém uma chave desconhecida." };
    }
    if (typeof value !== "string" || value.length > 100_000) {
      return { ok: false, error: "O backup contém um valor inválido." };
    }
    totalLength += key.length + value.length;
    entries[key] = value;
  }

  if (totalLength > 500_000) {
    return { ok: false, error: "O backup é grande demais." };
  }

  return { ok: true, entries };
}

/** Substitui apenas os dados do Motor Aberto; outras chaves do site são preservadas. */
export function replaceProgress(
  entries: Record<string, string>,
  storage: ProgressStorage | null = defaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    for (const key of progressKeys(storage)) {
      storage.removeItem(key);
    }
    for (const [key, value] of Object.entries(entries)) {
      storage.setItem(key, value);
    }
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(storage: ProgressStorage | null = defaultStorage()): boolean {
  if (!storage) {
    return false;
  }
  try {
    for (const key of progressKeys(storage)) {
      storage.removeItem(key);
    }
    return true;
  } catch {
    return false;
  }
}

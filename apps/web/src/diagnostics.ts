export const DIAGNOSTICS_STORAGE_KEY = "motor-aberto:diagnostics-v1";

const MAX_ENTRIES = 10;
const MAX_MESSAGE_LENGTH = 260;
const MAX_REPORT_ENTRIES = 3;

export type DiagnosticKind = "error" | "unhandledrejection" | "render";

export type DiagnosticEntry = {
  at: string;
  kind: DiagnosticKind;
  context: string;
  message: string;
};

type DiagnosticsStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): DiagnosticsStorage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeMessage(error: unknown): string {
  let raw = "Erro desconhecido";
  if (error instanceof Error) {
    raw = error.message || error.name;
  } else if (typeof error === "string") {
    raw = error;
  } else if (error && typeof error === "object" && "message" in error) {
    raw = String((error as { message?: unknown }).message ?? raw);
  }
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE_LENGTH) || "Erro desconhecido";
}

export function readDiagnostics(
  storage: DiagnosticsStorage | null = defaultStorage(),
): DiagnosticEntry[] {
  if (!storage) {
    return [];
  }
  try {
    const raw = storage.getItem(DIAGNOSTICS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is DiagnosticEntry => {
      if (!item || typeof item !== "object") {
        return false;
      }
      const entry = item as Partial<DiagnosticEntry>;
      return (
        typeof entry.at === "string" &&
        (entry.kind === "error" ||
          entry.kind === "unhandledrejection" ||
          entry.kind === "render") &&
        typeof entry.context === "string" &&
        typeof entry.message === "string"
      );
    });
  } catch {
    return [];
  }
}

export function recordDiagnostic(
  kind: DiagnosticKind,
  context: string,
  error: unknown,
  storage: DiagnosticsStorage | null = defaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    const entry: DiagnosticEntry = {
      at: new Date().toISOString(),
      kind,
      context: context.slice(0, 80),
      message: sanitizeMessage(error),
    };
    const next = [...readDiagnostics(storage), entry].slice(-MAX_ENTRIES);
    storage.setItem(DIAGNOSTICS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Diagnóstico é melhor esforço: nunca deve quebrar o app.
  }
}

export function clearDiagnostics(storage: DiagnosticsStorage | null = defaultStorage()): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(DIAGNOSTICS_STORAGE_KEY);
  } catch {
    // Sem storage: nada a limpar.
  }
}

let installed = false;

/**
 * Captura erros globais apenas em memória/localStorage do aparelho, sem envio
 * automático para nenhum servidor. O relato é sempre manual e revisado pelo
 * usuário no cliente de e-mail.
 */
export function installGlobalDiagnostics(): () => void {
  if (installed || typeof window === "undefined") {
    return () => {};
  }
  installed = true;

  const handleError = (event: ErrorEvent) => {
    recordDiagnostic("error", "window.error", event.error ?? event.message);
  };
  const handleRejection = (event: PromiseRejectionEvent) => {
    recordDiagnostic("unhandledrejection", "window.unhandledrejection", event.reason);
  };

  window.addEventListener("error", handleError);
  window.addEventListener("unhandledrejection", handleRejection);
  return () => {
    window.removeEventListener("error", handleError);
    window.removeEventListener("unhandledrejection", handleRejection);
    installed = false;
  };
}

function currentEnvironment(): { page: string; userAgent: string } {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { page: "indisponível", userAgent: "indisponível" };
  }
  return {
    page: `${window.location.pathname}${window.location.search}`,
    userAgent: navigator.userAgent,
  };
}

export function buildProblemReportMailto(
  recipient: string,
  storage: DiagnosticsStorage | null = defaultStorage(),
): string {
  const entries = readDiagnostics(storage).slice(-MAX_REPORT_ENTRIES);
  const environment = currentEnvironment();
  const errorLines =
    entries.length > 0
      ? entries
          .map((entry) => `- [${entry.kind}] ${entry.context}: ${entry.message} (${entry.at})`)
          .join("\n")
      : "- Nenhum erro técnico registrado automaticamente.";

  const body = [
    "Olá! Encontrei um problema no Motor Aberto.",
    "",
    "Descreva o que aconteceu aqui:",
    "",
    "",
    "--- Diagnóstico técnico (revise antes de enviar) ---",
    `Página: ${environment.page}`,
    `Data: ${new Date().toISOString()}`,
    `Navegador: ${environment.userAgent.slice(0, 220)}`,
    "Últimos erros técnicos (registrados só neste aparelho):",
    errorLines,
  ].join("\n");

  return `mailto:${recipient}?subject=${encodeURIComponent("Problema no Motor Aberto")}&body=${encodeURIComponent(body)}`;
}

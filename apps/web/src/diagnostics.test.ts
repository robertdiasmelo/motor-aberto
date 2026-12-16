import { describe, expect, it } from "vitest";
import {
  buildProblemReportMailto,
  clearDiagnostics,
  DIAGNOSTICS_STORAGE_KEY,
  readDiagnostics,
  recordDiagnostic,
} from "./diagnostics";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

describe("diagnóstico local privacy-first", () => {
  it("mantém um ring buffer dos últimos erros, sem enviar nada", () => {
    const storage = memoryStorage();
    for (let index = 1; index <= 12; index += 1) {
      recordDiagnostic("error", "teste", new Error(`falha ${index}\nquebrada`), storage);
    }
    const entries = readDiagnostics(storage);
    expect(entries).toHaveLength(10);
    expect(entries[0]?.message).toBe("falha 3 quebrada");
    expect(entries.at(-1)?.message).toBe("falha 12 quebrada");
    expect(entries.every((entry) => entry.at && entry.kind === "error")).toBe(true);

    clearDiagnostics(storage);
    expect(readDiagnostics(storage)).toEqual([]);
    expect(storage.data.has(DIAGNOSTICS_STORAGE_KEY)).toBe(false);
  });

  it("ignora dados corrompidos no storage", () => {
    const storage = memoryStorage();
    storage.setItem(DIAGNOSTICS_STORAGE_KEY, "não é json");
    expect(readDiagnostics(storage)).toEqual([]);
    storage.setItem(DIAGNOSTICS_STORAGE_KEY, JSON.stringify([{ at: 1, kind: "x" }]));
    expect(readDiagnostics(storage)).toEqual([]);
  });

  it("monta um relato mailto revisável com os últimos erros", () => {
    const storage = memoryStorage();
    recordDiagnostic("render", "ViewerErrorBoundary", new Error("WebGL indisponível"), storage);

    const mailto = buildProblemReportMailto("contato@example.com", storage);
    expect(mailto.startsWith("mailto:contato@example.com?subject=")).toBe(true);
    const decoded = decodeURIComponent(mailto.split("&body=")[1] ?? "");
    expect(decoded).toContain("WebGL indisponível");
    expect(decoded).toContain("Descreva o que aconteceu");
  });
});

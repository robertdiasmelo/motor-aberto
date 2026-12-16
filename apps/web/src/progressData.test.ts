import { describe, expect, it } from "vitest";
import {
  clearProgress,
  collectProgressEntries,
  createProgressBackup,
  type ProgressStorage,
  parseProgressBackup,
  replaceProgress,
} from "./progressData";

class MemoryStorage implements ProgressStorage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

describe("backup de progresso local", () => {
  it("exporta apenas chaves do Motor Aberto, ordenadas", () => {
    const storage = new MemoryStorage();
    storage.setItem("motor-aberto:quiz-best", "8");
    storage.setItem("motor-aberto:gol-1995-cli-16:completed-procedures", "[]");
    storage.setItem("outro-site:token", "nao-exportar");

    const backup = createProgressBackup(storage, new Date("2026-12-16T12:00:00.000Z"));

    expect(backup).toEqual({
      app: "motor-aberto",
      version: 1,
      exportedAt: "2026-12-16T12:00:00.000Z",
      entries: {
        "motor-aberto:gol-1995-cli-16:completed-procedures": "[]",
        "motor-aberto:quiz-best": "8",
      },
    });
    expect(collectProgressEntries(null)).toEqual({});
  });

  it("valida backups importados e rejeita formatos inválidos", () => {
    expect(parseProgressBackup("não é json")).toMatchObject({ ok: false });
    expect(parseProgressBackup("[]")).toMatchObject({ ok: false });
    expect(
      parseProgressBackup(JSON.stringify({ app: "outro", version: 1, entries: {} })),
    ).toMatchObject({ ok: false });
    expect(
      parseProgressBackup(JSON.stringify({ app: "motor-aberto", version: 99, entries: {} })),
    ).toMatchObject({ ok: false });
    expect(
      parseProgressBackup(
        JSON.stringify({
          app: "motor-aberto",
          version: 1,
          entries: { "outro-site:token": "x" },
        }),
      ),
    ).toMatchObject({ ok: false });
    expect(
      parseProgressBackup(
        JSON.stringify({
          app: "motor-aberto",
          version: 1,
          entries: { "motor-aberto:quiz-best": 8 },
        }),
      ),
    ).toMatchObject({ ok: false });

    expect(
      parseProgressBackup(
        JSON.stringify({
          app: "motor-aberto",
          version: 1,
          entries: { "motor-aberto:quiz-best": "8" },
        }),
      ),
    ).toEqual({ ok: true, entries: { "motor-aberto:quiz-best": "8" } });
  });

  it("substitui e apaga somente os dados do app, preservando outras chaves", () => {
    const storage = new MemoryStorage();
    storage.setItem("motor-aberto:quiz-best", "4");
    storage.setItem("outro-site:preferencia", "manter");

    expect(replaceProgress({ "motor-aberto:quiz-best": "10" }, storage)).toBe(true);
    expect(storage.getItem("motor-aberto:quiz-best")).toBe("10");
    expect(storage.getItem("outro-site:preferencia")).toBe("manter");

    expect(clearProgress(storage)).toBe(true);
    expect(storage.getItem("motor-aberto:quiz-best")).toBeNull();
    expect(storage.getItem("outro-site:preferencia")).toBe("manter");
    expect(clearProgress(null)).toBe(false);
  });
});

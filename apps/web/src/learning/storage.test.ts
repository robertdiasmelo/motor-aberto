import { describe, expect, it } from "vitest";
import { collectProgressEntries, createProgressBackup, parseProgressBackup } from "../progressData";
import type { StorageLike } from "../storage";
import { loadLearningBank } from "./content";
import { answerItem, createLearnerModel, selectSession } from "./engine";
import {
  LEARNING_STORAGE_KEY,
  LEGACY_QUIZ_BEST_KEY,
  loadLearnerModel,
  saveLearnerModel,
  updateLegacyQuizBest,
} from "./storage";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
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

const vehicleId = "gol-1995-cli-16";
const storageKey = `motor-aberto:${vehicleId}:${LEARNING_STORAGE_KEY}`;

describe("persistência do LearnerModel v1", () => {
  it("salva e carrega o modelo por veículo", () => {
    const storage = new MemoryStorage();
    const model = createLearnerModel(vehicleId);
    model.skills["skill.engine.compression"] = {
      mastery: 42,
      evidenceCount: 2,
      correctCount: 1,
      lastPracticedAt: "2026-12-22T12:00:00.000Z",
      nextReviewAt: "2026-12-23T12:00:00.000Z",
      misconceptions: {},
    };
    saveLearnerModel(vehicleId, model, storage);
    expect(storage.getItem(storageKey)).toContain('"mastery":42');
    expect(loadLearnerModel(vehicleId, { storage })).toMatchObject({
      vehicleId,
      version: 1,
      skills: { "skill.engine.compression": { mastery: 42 } },
    });
    expect(loadLearnerModel("outro-veiculo", { storage }).skills).toEqual({});
  });

  it("migra o quiz-best legado sem apagar a chave antiga e persiste o modelo", () => {
    const storage = new MemoryStorage();
    storage.setItem("motor-aberto:quiz-best", "7");
    const model = loadLearnerModel(vehicleId, { storage });
    expect(model.legacyQuizBest).toBe(7);
    expect(storage.getItem(storageKey)).toContain('"legacyQuizBest":7');
    expect(storage.getItem("motor-aberto:quiz-best")).toBe("7");
    expect(loadLearnerModel(vehicleId, { storage }).legacyQuizBest).toBe(7);
    expect(updateLegacyQuizBest(vehicleId, 5, storage)).toBe(7);
    expect(updateLegacyQuizBest(vehicleId, 9, storage)).toBe(9);
    expect(storage.getItem(`motor-aberto:${vehicleId}:quiz-best`)).toBe("9");
  });

  it("tolera JSON corrompido e versão antiga voltando ao modelo padrão", () => {
    const storage = new MemoryStorage();
    storage.setItem(storageKey, "{invalido");
    const model = loadLearnerModel(vehicleId, { storage });
    expect(model).toEqual(createLearnerModel(vehicleId));

    storage.setItem(storageKey, JSON.stringify({ version: 0, vehicleId }));
    expect(loadLearnerModel(vehicleId, { storage })).toEqual(createLearnerModel(vehicleId));
  });

  it("registra respostas no modelo persistido e entra no backup exportável", async () => {
    const storage = new MemoryStorage();
    const bank = await loadLearningBank(vehicleId);
    const model = loadLearnerModel(vehicleId, { storage });
    const session = selectSession({
      model,
      items: bank.items,
      now: new Date("2026-12-22T12:00:00Z"),
      seed: 3,
    });
    const question = session?.questions[0];
    const correct = question?.options.find((option) => option.correct);
    if (!question || !correct) throw new Error("Sessão de teste ausente.");
    const next = answerItem(model, question.item, correct.id, new Date("2026-12-22T12:00:00Z"));
    saveLearnerModel(vehicleId, next.model, storage);

    const restored = loadLearnerModel(vehicleId, { storage });
    expect(restored.items[question.item.id]).toMatchObject({ exposures: 1, correct: 1 });
    expect(storage.getItem(`motor-aberto:${vehicleId}:${LEGACY_QUIZ_BEST_KEY}`)).toBeNull();

    const entries = collectProgressEntries(storage);
    expect(entries[storageKey]).toContain('"exposures":1');
    const backup = createProgressBackup(storage, new Date("2026-12-22T12:00:00Z"));
    expect(backup.entries[storageKey]).toBe(entries[storageKey]);
    const parsed = parseProgressBackup(JSON.stringify(backup));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.entries[storageKey]).toContain('"vehicleId":"gol-1995-cli-16"');
    }
  });
});

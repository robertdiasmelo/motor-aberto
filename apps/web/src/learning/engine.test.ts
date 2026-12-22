import { describe, expect, it } from "vitest";
import { loadLearningBank, loadLearningSkills } from "./content";
import {
  answerItem,
  countDueItems,
  createLearnerModel,
  finishSession,
  hasReviewHistory,
  masteryLevel,
  nextReviewAt,
  parseLearnerModel,
  REVIEW_INTERVALS_MS,
  SESSION_SIZE,
  selectSession,
  summarizeSkills,
} from "./engine";

const bank = await loadLearningBank("gol-1995-cli-16");
const items = bank.items;
const skills = bank.skills;
const now = new Date("2026-12-22T12:00:00.000Z");

function freshModel(vehicleId = "gol-1995-cli-16") {
  return createLearnerModel(vehicleId);
}

describe("banco de aprendizagem web", () => {
  it("carrega 30 habilidades e 43 itens curados sob demanda", async () => {
    expect(skills).toHaveLength(30);
    expect(items).toHaveLength(43);
    const cached = await loadLearningBank("gol-1995-cli-16");
    expect(cached).toBe(bank);
    const unknown = await loadLearningBank("veiculo-inexistente");
    expect(unknown).toEqual({ skills: [], items: [] });
  });

  it("carrega apenas as competências do veículo sob demanda", async () => {
    const skills = await loadLearningSkills("gol-1995-cli-16");
    expect(skills).toHaveLength(30);
    expect(await loadLearningSkills("gol-1995-cli-16")).toBe(skills);
    expect(await loadLearningSkills("veiculo-inexistente")).toEqual([]);
  });
});

describe("parseLearnerModel", () => {
  it("rejeita JSON inválido, versão errada e veículo diferente", () => {
    expect(parseLearnerModel(null, "gol-1995-cli-16")).toBeNull();
    expect(parseLearnerModel("{", "gol-1995-cli-16")).toBeNull();
    expect(parseLearnerModel("[]", "gol-1995-cli-16")).toBeNull();
    expect(parseLearnerModel(JSON.stringify({ version: 2 }), "gol-1995-cli-16")).toBeNull();
    expect(
      parseLearnerModel(JSON.stringify({ version: 1, vehicleId: "outro" }), "gol-1995-cli-16"),
    ).toBeNull();
  });

  it("faz parse defensivo de mapas, sessões e legacyBest", () => {
    const raw = JSON.stringify({
      version: 1,
      vehicleId: "gol-1995-cli-16",
      legacyQuizBest: 7,
      skills: {
        "skill.engine.compression": {
          mastery: 180,
          evidenceCount: 2,
          correctCount: 1,
          lastPracticedAt: "2026-12-22T12:00:00.000Z",
          nextReviewAt: "2026-12-23T12:00:00.000Z",
          misconceptions: { "ignorar-leitura": 1, zerado: 0 },
        },
        invalida: "não é objeto",
      },
      items: {
        "item.engine.x": {
          exposures: 2,
          correct: 1,
          streak: 1,
          nextReviewAt: "2026-12-23T12:00:00.000Z",
        },
        invalido: null,
      },
      cases: { "case.onde": { attempts: 1, bestScore: 80 } },
      bench: {
        "bench.valvulas": {
          attempts: 1,
          safetyViolations: 0,
          leftoverParts: 1,
          wrongTorqueCount: 0,
          reworkCount: 2,
          bestScore: 75,
        },
      },
      sessions: [
        { id: "s1", startedAt: "2026-12-22T12:00:00.000Z", skillDeltas: { a: 4, b: "x" } },
        { id: 2 },
      ],
    });
    const model = parseLearnerModel(raw, "gol-1995-cli-16");
    expect(model).not.toBeNull();
    if (!model) return;
    expect(model.legacyQuizBest).toBe(7);
    expect(model.skills["skill.engine.compression"]?.mastery).toBe(100);
    expect(model.skills["skill.engine.compression"]?.misconceptions).toEqual({
      "ignorar-leitura": 1,
    });
    expect(model.skills.invalida).toBeUndefined();
    expect(model.items["item.engine.x"]).toMatchObject({ exposures: 2, correct: 1, streak: 1 });
    expect(model.items.invalido).toBeUndefined();
    expect(model.cases["case.onde"]?.bestScore).toBe(80);
    expect(model.bench["bench.valvulas"]).toMatchObject({ leftoverParts: 1, reworkCount: 2 });
    expect(model.sessions).toHaveLength(1);
    expect(model.sessions[0]?.skillDeltas).toEqual({ a: 4 });
  });
});

describe("selectSession", () => {
  it("monta sessão rápida determinística com 10 itens, sem repetir item ou skill e sem aquecimento", () => {
    const first = selectSession({ model: freshModel(), items, now, seed: 42 });
    const second = selectSession({ model: freshModel(), items, now, seed: 42 });
    expect(first).not.toBeNull();
    if (!first) return;
    expect(first).toEqual(second);
    expect(first.questions).toHaveLength(SESSION_SIZE);
    expect(first.mode).toBe("quick");

    const itemIds = first.questions.map((question) => question.item.id);
    expect(new Set(itemIds).size).toBe(SESSION_SIZE);
    const usedSkills = first.questions.flatMap((question) => question.item.skillIds);
    expect(new Set(usedSkills).size).toBeGreaterThanOrEqual(SESSION_SIZE);
    expect(new Set(usedSkills).size).toBe(usedSkills.length);
    expect(
      first.questions.every((question) =>
        question.item.tags.every((tag) => tag.toLowerCase() !== "aquecimento"),
      ),
    ).toBe(true);
    expect(
      new Set(first.questions.map((question) => question.item.systemId)).size,
    ).toBeGreaterThanOrEqual(2);

    const positions = [0, 0, 0, 0];
    for (const question of first.questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map((option) => option.id)).size).toBe(4);
      expect(question.options.filter((option) => option.correct)).toHaveLength(1);
      expect(question.options[question.correctIndex]?.correct).toBe(true);
      positions[question.correctIndex] = (positions[question.correctIndex] ?? 0) + 1;
    }
    for (const count of positions) {
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(3);
    }
  });

  it("mantém as invariantes em 100 seeds (itens, skills, posições e sem vazamento de gabarito)", () => {
    for (let seed = 1; seed <= 100; seed += 1) {
      const session = selectSession({ model: freshModel(), items, now, seed });
      expect(session).not.toBeNull();
      if (!session) continue;
      expect(session.questions).toHaveLength(SESSION_SIZE);
      const itemIds = new Set(session.questions.map((question) => question.item.id));
      expect(itemIds.size).toBe(SESSION_SIZE);
      const usedSkillIds = session.questions.flatMap((question) => question.item.skillIds);
      expect(new Set(usedSkillIds).size).toBe(usedSkillIds.length);
      const positions = [0, 0, 0, 0];
      for (const question of session.questions) {
        expect(question.item.status).not.toBe("draft");
        expect(question.item.tags).not.toContain("aquecimento");
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options.map((option) => option.id)).size).toBe(4);
        expect(question.options.filter((option) => option.correct)).toHaveLength(1);
        positions[question.correctIndex] = (positions[question.correctIndex] ?? 0) + 1;
      }
      expect(Math.min(...positions)).toBeGreaterThanOrEqual(2);
      expect(Math.max(...positions)).toBeLessThanOrEqual(3);
    }
  });

  it("varia itens/opções com a seed mantendo as invariantes", () => {
    const a = selectSession({ model: freshModel(), items, now, seed: 1 });
    const b = selectSession({ model: freshModel(), items, now, seed: 2 });
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    if (!a || !b) return;
    expect(a).not.toEqual(b);
    for (const question of [...a.questions, ...b.questions]) {
      expect(question.options).toHaveLength(4);
      expect(question.options.filter((option) => option.correct)).toHaveLength(1);
      expect(question.options[question.correctIndex]?.correct).toBe(true);
    }
  });

  it("omite itens draft e respeita o limite de 20% de aquecimento quando o banco é pequeno", () => {
    const seedItem = items[0];
    if (!seedItem) throw new Error("Banco vazio.");
    const draft = { ...seedItem, id: "item.engine.draft", status: "draft" as const };
    const smallBank = [
      draft,
      ...items.filter((item) => item.tags.some((tag) => tag.toLowerCase() === "aquecimento")),
      ...items
        .filter((item) => !item.tags.some((tag) => tag.toLowerCase() === "aquecimento"))
        .slice(0, 2),
    ];
    const session = selectSession({
      model: freshModel(),
      items: smallBank,
      now,
      seed: 5,
      count: 4,
    });
    expect(session).not.toBeNull();
    if (!session) return;
    expect(session.questions.map((question) => question.item.id)).not.toContain(draft.id);
    expect(session.questions.length).toBeLessThanOrEqual(4);
  });

  it("não cria revisão sem histórico e prioriza itens praticados/fracos depois", () => {
    const model = freshModel();
    expect(hasReviewHistory(model, items)).toBe(false);
    expect(selectSession({ model, items, mode: "review", now, seed: 3 })).toBeNull();

    const quick = selectSession({ model, items, now, seed: 7 });
    expect(quick).not.toBeNull();
    if (!quick) return;
    const question = quick.questions[0];
    if (!question) return;
    const correct = question.options.find((option) => option.correct);
    const wrong = question.options.find((option) => !option.correct);
    if (!correct || !wrong) return;

    const answered = answerItem(model, question.item, wrong.id, now).model;
    expect(hasReviewHistory(answered, items)).toBe(true);
    const review = selectSession({ model: answered, items, mode: "review", now, seed: 8 });
    expect(review).not.toBeNull();
    if (!review) return;
    expect(review.mode).toBe("review");
    expect(review.questions[0]?.item.id).toBe(question.item.id);
    expect(
      review.questions.every((entry) => (answered.items[entry.item.id]?.exposures ?? 0) > 0),
    ).toBe(true);
  });

  it("coloca itens vencidos no topo ao revisar depois do intervalo", () => {
    const quick = selectSession({ model: freshModel(), items, now, seed: 11 });
    expect(quick).not.toBeNull();
    if (!quick) return;
    const first = quick.questions[0];
    if (!first) return;
    const correct = first.options.find((option) => option.correct);
    if (!correct) return;
    const practiced = answerItem(freshModel(), first.item, correct.id, now).model;
    expect(countDueItems(practiced, items, now)).toBe(0);
    const later = new Date(now.getTime() + REVIEW_INTERVALS_MS[0] + 1000);
    expect(countDueItems(practiced, items, later)).toBe(1);
    const dueSession = selectSession({
      model: practiced,
      items,
      mode: "review",
      now: later,
      seed: 12,
    });
    expect(dueSession?.questions[0]?.item.id).toBe(first.item.id);
  });

  it("retorna null para banco vazio", () => {
    expect(selectSession({ model: freshModel(), items: [], now, seed: 1 })).toBeNull();
  });
});

describe("answerItem e domínio", () => {
  it("aumenta domínio e agenda revisão crescente nos acertos", () => {
    const item = items.find((entry) => entry.kind === "measurement-spec");
    if (!item) throw new Error("Item de teste ausente.");
    const correct = item.options.find((option) => option.correct);
    const wrong = item.options.find((option) => !option.correct);
    if (!correct || !wrong) throw new Error("Opções de teste ausentes.");

    let model = freshModel();
    let result = answerItem(model, item, correct.id, now);
    expect(result.correct).toBe(true);
    expect(result.model.items[item.id]).toMatchObject({ exposures: 1, correct: 1, streak: 1 });
    expect(result.nextReviewAt).toBe(
      new Date(now.getTime() + REVIEW_INTERVALS_MS[0]).toISOString(),
    );
    const firstMastery = result.model.skills[item.skillIds[0] ?? ""]?.mastery ?? 0;
    expect(firstMastery).toBeGreaterThan(0);
    expect(result.skillDeltas[item.skillIds[0] ?? ""]).toBe(firstMastery);
    expect(result.option.id).toBe(correct.id);

    model = result.model;
    result = answerItem(model, item, correct.id, new Date(now.getTime() + REVIEW_INTERVALS_MS[0]));
    expect(result.model.items[item.id]?.streak).toBe(2);
    expect(result.nextReviewAt).toBe(
      new Date(now.getTime() + REVIEW_INTERVALS_MS[0] + REVIEW_INTERVALS_MS[1]).toISOString(),
    );
    expect(result.model.skills[item.skillIds[0] ?? ""]?.mastery).toBeGreaterThan(firstMastery);

    model = result.model;
    result = answerItem(model, item, wrong.id, new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000));
    expect(result.correct).toBe(false);
    expect(result.model.items[item.id]?.streak).toBe(0);
    expect(result.model.items[item.id]?.exposures).toBe(3);
    expect(result.model.items[item.id]?.correct).toBe(2);
    expect(result.nextReviewAt).toBe(
      new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000 + REVIEW_INTERVALS_MS[0]).toISOString(),
    );
    expect(result.model.skills[item.skillIds[0] ?? ""]?.mastery).toBeLessThan(100);
    expect(result.skillDeltas[item.skillIds[0] ?? ""]).toBeLessThan(0);
    expect(
      result.model.skills[item.skillIds[0] ?? ""]?.misconceptions[wrong.misconception ?? ""],
    ).toBe(1);
  });

  it("registra misconception também para habilidades derivadas e rejeita opção desconhecida", () => {
    const item = items.find((entry) => entry.skillIds.length > 1);
    if (!item) throw new Error("Item multi-skill ausente.");
    const wrong = item.options.find((option) => !option.correct);
    if (!wrong?.misconception) throw new Error("Distrator ausente.");
    const { model } = answerItem(freshModel(), item, wrong.id, now);
    for (const skillId of item.skillIds) {
      expect(model.skills[skillId]?.misconceptions[wrong.misconception]).toBe(1);
    }
    expect(() => answerItem(freshModel(), item, "opt.inexistente", now)).toThrow(
      /não pertence ao item/,
    );
  });

  it("limita o histórico a 20 sessões", () => {
    let model = freshModel();
    for (let index = 0; index < 25; index += 1) {
      model = finishSession(model, {
        id: `s${index}`,
        startedAt: now.toISOString(),
        finishedAt: now.toISOString(),
        skillDeltas: {},
      });
    }
    expect(model.sessions).toHaveLength(20);
    expect(model.sessions.at(-1)?.id).toBe("s24");
  });

  it("classifica níveis e resume habilidades e próxima revisão", () => {
    expect(masteryLevel(0, 0)).toEqual({ id: "not-started", label: "Não iniciado" });
    expect(masteryLevel(10, 1).id).toBe("recognizes");
    expect(masteryLevel(30, 1).id).toBe("understands");
    expect(masteryLevel(55, 1).id).toBe("diagnoses");
    expect(masteryLevel(75, 1).id).toBe("executes");
    expect(masteryLevel(90, 1).id).toBe("repairs");

    const item = items[0];
    const correct = item?.options.find((option) => option.correct);
    if (!item || !correct) throw new Error("Item de teste ausente.");
    const { model } = answerItem(freshModel(), item, correct.id, now);
    const summary = summarizeSkills(model, skills, item.skillIds);
    expect(summary).toHaveLength(item.skillIds.length);
    expect(summary[0]?.state.evidenceCount).toBe(1);
    expect(nextReviewAt(model, items)).toBe(
      new Date(now.getTime() + REVIEW_INTERVALS_MS[0]).toISOString(),
    );
    expect(nextReviewAt(model, items, ["item.inexistente"])).toBeNull();
  });
});

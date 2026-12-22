import { describe, expect, it } from "vitest";
import {
  hasAbsoluteClue,
  normalizeLearningText,
  optionLengthRatio,
  promptLeaksAnswer,
  validateLearning,
} from "./learning.js";
import { loadBundle } from "./load.js";
import { validateBundle } from "./validate.js";

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [copy[index], copy[target]] = [copy[target] as T, copy[index] as T];
  }
  return copy;
}

describe("helpers de learning lint", () => {
  it("normaliza acentos e detecta vazamento de resposta", () => {
    expect(normalizeLearningText("Ação Ñ 123")).toBe("acao n 123");
    expect(promptLeaksAnswer("Qual é o torque da tampa?", "Torque da tampa")).toBe(true);
    expect(promptLeaksAnswer("Qual é o torque da tampa?", "10 Nm em cruz")).toBe(false);
  });

  it("calcula razão de comprimento e pistas absolutas", () => {
    expect(optionLengthRatio([{ text: "abc" }, { text: "abcdef" }])).toBe(2);
    expect(hasAbsoluteClue("Sempre troque a peça")).toBe(true);
    expect(hasAbsoluteClue("Nunca faça isso")).toBe(true);
    expect(hasAbsoluteClue("Todas as alternativas acima")).toBe(true);
    expect(hasAbsoluteClue("Troque a junta seca em cruz")).toBe(false);
  });
});

describe("banco de itens curado — Bloco 1", () => {
  it("cobre Motor e Arrefecimento com 24–32 itens e pelo menos 8 operações", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const { skills, items } = bundle.learning;

    expect(skills).toHaveLength(30);
    expect(items).toHaveLength(43);
    expect(items.filter((item) => item.systemId === "engine")).toHaveLength(15);
    expect(items.filter((item) => item.systemId === "cooling")).toHaveLength(15);
    expect(items.filter((item) => item.systemId === "transmission")).toHaveLength(3);
    expect(items.filter((item) => item.systemId === "fuel-exhaust")).toHaveLength(3);
    expect(items.filter((item) => item.systemId === "electrical")).toHaveLength(4);
    expect(items.filter((item) => item.systemId === "cabin")).toHaveLength(3);
    expect(skills.filter((skill) => skill.systemId === "engine").length).toBeGreaterThanOrEqual(6);
    expect(skills.filter((skill) => skill.systemId === "cooling").length).toBeGreaterThanOrEqual(6);

    const kinds = new Set(items.map((item) => item.kind));
    expect(kinds.size).toBeGreaterThanOrEqual(8);
    for (const required of [
      "evidence-reading",
      "next-test",
      "cause-effect",
      "measurement-spec",
      "safety-trap",
      "procedure-decision",
      "order",
      "hypothesis-match",
      "cross-system",
      "explain-choice",
    ]) {
      expect(kinds.has(required as never)).toBe(true);
    }

    const warmups = items.filter((item) => item.tags.includes("aquecimento"));
    expect(warmups.length).toBeLessThanOrEqual(4);
    expect(warmups.length).toBeLessThanOrEqual(Math.floor(items.length * 0.2));
    expect(items.every((item) => item.status !== "draft")).toBe(true);
    expect(validateLearning(bundle, bundle.learning)).toEqual({ errors: [], warnings: [] });
  });

  it("prova ausência de vazamento, opções únicas/balanceadas e fontes válidas", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const sourceIds = new Set(bundle.sources.map((source) => source.id));
    let correctLongest = 0;
    const positions = [0, 0, 0, 0];

    for (const item of bundle.learning.items) {
      expect(item.options.length).toBe(4);
      const correct = item.options.filter((option) => option.correct);
      expect(correct).toHaveLength(1);
      const normalized = item.options.map((option) => normalizeLearningText(option.text));
      expect(new Set(normalized).size).toBe(normalized.length);
      expect(optionLengthRatio(item.options)).toBeLessThanOrEqual(1.25);
      for (const option of item.options) {
        expect(promptLeaksAnswer(item.prompt, option.text)).toBe(false);
        expect(hasAbsoluteClue(option.text)).toBe(false);
        expect(hasAbsoluteClue(option.feedback)).toBe(false);
        if (!option.correct) {
          expect(option.misconception).toBeTruthy();
        }
      }
      for (const sourceId of item.sourceIds) {
        expect(sourceIds.has(sourceId)).toBe(true);
      }
      const lengths = item.options.map((option) => option.text.trim().length);
      const maxLength = Math.max(...lengths);
      if (
        correct[0] &&
        correct[0].text.trim().length === maxLength &&
        lengths.filter((length) => length === maxLength).length === 1
      ) {
        correctLongest += 1;
      }
      positions[item.options.findIndex((option) => option.correct)] =
        (positions[item.options.findIndex((option) => option.correct)] ?? 0) + 1;
    }

    expect(correctLongest).toBeLessThan(bundle.learning.items.length * 0.5);
    for (const count of positions) {
      expect(count).toBeGreaterThanOrEqual(9);
      expect(count).toBeLessThanOrEqual(12);
    }
  });

  it("mantém posição da correta equilibrada em sessões embaralhadas por seed", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const totals = [0, 0, 0, 0];
    for (let seed = 1; seed <= 100; seed += 1) {
      const random = mulberry32(seed);
      for (const item of bundle.learning.items) {
        const options = shuffled(item.options, random);
        const correctIndex = options.findIndex((option) => option.correct);
        expect(correctIndex).toBeGreaterThanOrEqual(0);
        totals[correctIndex] = (totals[correctIndex] ?? 0) + 1;
      }
    }
    const total = totals.reduce((sum, value) => sum + value, 0);
    for (const count of totals) {
      expect(count / total).toBeGreaterThan(0.2);
      expect(count / total).toBeLessThan(0.3);
    }
  });

  it("integra os erros de learning ao validateBundle", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const item = broken.learning.items[0];
    if (!item) {
      throw new Error("Item de teste ausente.");
    }
    item.id = "item.engine.sem-fonte";
    item.sourceIds = ["fonte-inexistente"];
    const report = validateBundle(broken);
    expect(report.errors.join("\n")).toContain('fonte inexistente "fonte-inexistente"');
  });
});

describe("decisões de procedimento (Bloco 4)", () => {
  it("cobre 8 procedimentos-chave com decisões e fontes revisadas", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const withDecisions = bundle.procedures.filter((procedure) =>
      procedure.steps.some((step) => step.decisions.length > 0),
    );
    expect(withDecisions).toHaveLength(8);
    const decisions = withDecisions.flatMap((procedure) =>
      procedure.steps.flatMap((step) => step.decisions),
    );
    expect(decisions.length).toBeGreaterThanOrEqual(16);
    for (const decision of decisions) {
      expect(decision.sourceIds.length).toBeGreaterThan(0);
      expect(decision.options.filter((option) => option.correct)).toHaveLength(1);
      expect(
        decision.options
          .filter((option) => !option.correct)
          .every((option) => option.consequence && option.misconception),
      ).toBe(true);
    }
  });

  it("rejeita decisões sem fonte, com explicação repetida e referências inválidas", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const procedure = broken.procedures.find((candidate) =>
      candidate.steps.some((step) => step.decisions.length > 0),
    );
    const decision = procedure?.steps.flatMap((step) => step.decisions)[0];
    if (!procedure || !decision) throw new Error("Decisão de teste ausente.");
    const correct = decision.options.find((option) => option.correct);
    const wrong = decision.options.find((option) => !option.correct);
    if (!correct || !wrong) throw new Error("Alternativas de teste ausentes.");
    decision.sourceIds = [];
    decision.skillIds = ["skill.fantasma"];
    decision.explanation = correct.text;
    wrong.consequence = undefined;
    wrong.misconception = undefined;
    wrong.contentRefs = ["part.nao.existe"];
    const duplicateStep = procedure.steps.find((step) => step.id !== procedure.steps[0]?.id);
    if (duplicateStep) {
      duplicateStep.decisions = [decision];
    }
    const errors = validateBundle(broken).errors.join("\n");
    expect(errors).toContain("decisão exige pelo menos uma fonte");
    expect(errors).toContain('skill inexistente "skill.fantasma"');
    expect(errors).toContain("explicação repete o enunciado ou a alternativa correta");
    expect(errors).toContain("distrator exige consequence");
    expect(errors).toContain("distrator exige misconception");
    expect(errors).toContain('contentRef inexistente "part.nao.existe"');
    expect(errors).toContain("decisão duplicada");
  });
});

describe("learning lint em casos inválidos", () => {
  async function cloneLearning() {
    const bundle = await loadBundle("gol-1995-cli-16");
    return structuredClone(bundle);
  }

  it("rejeita vazamento da resposta no enunciado", async () => {
    const bundle = await cloneLearning();
    const item = bundle.learning.items[0];
    const correct = item?.options.find((option) => option.correct);
    if (!item || !correct) throw new Error("Item de teste ausente.");
    item.prompt = `Pergunta com resposta embutida: ${correct.text}. Qual escolher?`;
    const report = validateLearning(bundle, bundle.learning);
    expect(report.errors.join("\n")).toContain("enunciado vaza a alternativa correta");
  });

  it("rejeita distrator sem misconception, alternativa duplicada e múltiplas corretas", async () => {
    const bundle = await cloneLearning();
    const item = bundle.learning.items[0];
    if (!item) throw new Error("Item de teste ausente.");
    const wrong = item.options.find((option) => !option.correct);
    const other = item.options.find((option) => !option.correct && option.id !== wrong?.id);
    if (!wrong || !other) throw new Error("Alternativas de teste ausentes.");
    delete wrong.misconception;
    other.text = wrong.text;
    other.correct = true;
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain("distrator exige misconception");
    expect(errors).toContain("alternativas com texto equivalente");
    expect(errors).toContain("exatamente uma alternativa correta");
  });

  it("rejeita opções desbalanceadas, pista absoluta e explicação repetida", async () => {
    const bundle = await cloneLearning();
    const item = bundle.learning.items[0];
    if (!item) throw new Error("Item de teste ausente.");
    const option = item.options.find((candidate) => !candidate.correct);
    const correct = item.options.find((candidate) => candidate.correct);
    if (!option || !correct) throw new Error("Alternativas de teste ausentes.");
    option.text = `${option.text} com um complemento muito longo para desequilibrar comprimento de alternativas`;
    option.feedback = "Sempre faça isso.";
    item.explanation = correct.text;
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain("alternativas desbalanceadas");
    expect(errors).toContain("pista absoluta");
    expect(errors).toContain("explicação repete o enunciado ou a alternativa correta");
  });

  it("rejeita item draft, fonte, contentRef e evidência to-confirm inválidos", async () => {
    const bundle = await cloneLearning();
    const item = bundle.learning.items[0];
    if (!item) throw new Error("Item de teste ausente.");
    item.status = "draft";
    item.sourceIds = ["fonte-fantasma"];
    const firstOption = item.options[0];
    if (!firstOption) throw new Error("Alternativa de teste ausente.");
    firstOption.sourceIds = ["outra-fonte-fantasma"];
    firstOption.contentRefs = ["part.nao.existe"];
    item.evidence.push({
      id: "ev.teste.confirmar",
      label: "Confirmar",
      value: "1",
      sourceIds: [],
      status: "to-confirm",
    });
    item.evidence.push({
      id: "ev.teste.sem-fonte",
      label: "Sem fonte",
      value: "2",
      sourceIds: [],
      status: "reviewed",
    });
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain('status "reviewed" ou "verified"');
    expect(errors).toContain('fonte inexistente "fonte-fantasma"');
    expect(errors).toContain('fonte inexistente "outra-fonte-fantasma"');
    expect(errors).toContain('contentRef inexistente "part.nao.existe"');
    expect(errors).toContain("não pode fechar gabarito avaliável");
    expect(errors).toContain("evidência revisada exige pelo menos uma fonte");
  });

  it("rejeita ciclos e pré-requisitos inexistentes em skills", async () => {
    const bundle = await cloneLearning();
    const skills = bundle.learning.skills;
    const first = skills[0];
    const second = skills[1];
    if (!first || !second) throw new Error("Skills de teste ausentes.");
    first.prerequisiteIds = [second.id, "skill.inexistente"];
    second.prerequisiteIds = [first.id];
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain("ciclo nos pré-requisitos");
    expect(errors).toContain('pré-requisito inexistente "skill.inexistente"');
  });

  it("rejeita excesso de aquecimento e sistema com menos de 3 operações", async () => {
    const bundle = await cloneLearning();
    for (const item of bundle.learning.items) {
      item.tags = [...item.tags, "aquecimento"];
    }
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain("itens de aquecimento passam de 20%");

    const minimal = await cloneLearning();
    const onlyEngine = minimal.learning.items.filter((item) => item.systemId === "engine");
    minimal.learning.items = onlyEngine.slice(0, 2);
    const minimalErrors = validateLearning(minimal, minimal.learning).errors.join("\n");
    expect(minimalErrors).toContain("precisa de pelo menos 3 operações diferentes");
  });

  it("rejeita item com systemId, skill e veículo inválidos", async () => {
    const bundle = await cloneLearning();
    const item = bundle.learning.items[0];
    if (!item) throw new Error("Item de teste ausente.");
    item.systemId = "sistema-fantasma";
    item.vehicleId = "outro-veiculo";
    item.skillIds = ["skill.fantasma"];
    const errors = validateLearning(bundle, bundle.learning).errors.join("\n");
    expect(errors).toContain('systemId inexistente "sistema-fantasma"');
    expect(errors).toContain("vehicleId não corresponde ao veículo");
    expect(errors).toContain('skill inexistente "skill.fantasma"');
  });
});

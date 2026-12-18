import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";

import { buildQuiz } from "./quiz";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

const parts = catalog.parts;
const assemblies = catalog.system.assemblies;

describe("buildQuiz", () => {
  it("gera 10 perguntas com 4 opções e resposta válida", () => {
    const questions = buildQuiz(parts, assemblies, 10, 42);

    expect(questions).toHaveLength(10);

    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.answerIndex).toBeGreaterThanOrEqual(0);
      expect(question.answerIndex).toBeLessThan(4);
      expect(question.options[question.answerIndex]).toBeTruthy();
      expect(question.prompt.length).toBeGreaterThan(10);
    }
  });

  it("é determinístico para a mesma seed", () => {
    expect(buildQuiz(parts, assemblies, 8, 7)).toEqual(buildQuiz(parts, assemblies, 8, 7));
  });

  it("não repete a mesma peça", () => {
    const questions = buildQuiz(parts, assemblies, 10, 99);
    expect(new Set(questions.map((question) => question.partId)).size).toBe(questions.length);
  });

  it("mistura tipos de pergunta", () => {
    const kinds = new Set(buildQuiz(parts, assemblies, 10, 5).map((question) => question.kind));
    expect(kinds.size).toBeGreaterThan(1);
  });

  it("inclui perguntas de sistema quando os sistemas são informados", () => {
    const questions = buildQuiz(parts, assemblies, 10, 7, catalog.systems);
    const systemQuestions = questions.filter((question) => question.kind === "system");
    expect(systemQuestions.length).toBeGreaterThan(0);
    expect(systemQuestions[0]?.options).toHaveLength(4);
  });
});

import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";

import {
  buildChallengeDeck,
  buildChallengeHints,
  calculateChallengePercentage,
  getChallengeProgress,
  isNextChallengeStep,
  updateChallengeBest,
} from "./challenge";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

const procedure = catalog.procedures[0];

if (!procedure) {
  throw new Error("Nenhum procedimento encontrado no catálogo.");
}

describe("challenge", () => {
  it("embaralha as etapas sem perder itens e sem repetir a ordem canônica", () => {
    const deck = buildChallengeDeck(procedure, 42);

    expect(deck).toHaveLength(procedure.steps.length);
    expect(new Set(deck.map((step) => step.id))).toEqual(
      new Set(procedure.steps.map((step) => step.id)),
    );
    expect(deck.map((step) => step.id)).not.toEqual(procedure.steps.map((step) => step.id));
    expect(buildChallengeDeck(procedure, 42).map((step) => step.id)).toEqual(
      deck.map((step) => step.id),
    );
  });

  it("mantém a ordem quando há uma única etapa", () => {
    const singleStepProcedure = { ...procedure, steps: procedure.steps.slice(0, 1) };

    expect(buildChallengeDeck(singleStepProcedure, 7)).toEqual(singleStepProcedure.steps);
  });

  it("valida apenas a próxima etapa canônica", () => {
    const first = procedure.steps[0];
    const second = procedure.steps[1];

    if (!first || !second) {
      throw new Error("Procedimento de teste sem etapas suficientes.");
    }

    expect(isNextChallengeStep(procedure, 0, first.id)).toBe(true);
    expect(isNextChallengeStep(procedure, 0, second.id)).toBe(false);
    expect(isNextChallengeStep(procedure, 1, second.id)).toBe(true);
    expect(isNextChallengeStep(procedure, procedure.steps.length, second.id)).toBe(false);
  });

  it("calcula progresso e percentual de acertos de primeira", () => {
    expect(getChallengeProgress(0, 3)).toBe(0);
    expect(getChallengeProgress(8, 0)).toBe(0);
    expect(getChallengeProgress(8, 6)).toBe(75);
    expect(getChallengeProgress(8, 12)).toBe(100);
    expect(calculateChallengePercentage(0, 7)).toBe(0);
    expect(calculateChallengePercentage(5, 7)).toBe(71);
    expect(calculateChallengePercentage(7, 7)).toBe(100);
    expect(calculateChallengePercentage(3, 0)).toBe(0);
  });

  it("monta dicas progressivas a partir das etapas, sem depender da instrução", () => {
    const stepWithDetails = procedure.steps.find((step) => step.tools.length > 0 && step.warning);
    if (!stepWithDetails) {
      throw new Error("Procedimento de teste sem etapa com ferramentas e atenção.");
    }
    const hints = buildChallengeHints(stepWithDetails, ["Peça de teste"]);
    expect(hints.length).toBeGreaterThan(0);
    expect(hints.length).toBeLessThanOrEqual(3);
    expect(hints[0]).toContain("Ferramentas:");
    expect(new Set(hints).size).toBe(hints.length);

    const minimalStep = {
      ...stepWithDetails,
      tools: [],
      partIds: [],
      warning: undefined,
      torque: undefined,
      verification: undefined,
    };
    const fallback = buildChallengeHints(minimalStep, []);
    expect(fallback).toHaveLength(1);
    expect(fallback[0]).toContain("instrução começa");
  });

  it("guarda o melhor resultado do desafio", () => {
    const first = { firstTry: 5, total: 7 };
    const better = { firstTry: 6, total: 7 };
    const worse = { firstTry: 4, total: 7 };

    expect(updateChallengeBest(undefined, first)).toEqual(first);
    expect(updateChallengeBest(first, better)).toEqual(better);
    expect(updateChallengeBest(better, worse)).toEqual(better);
  });
});

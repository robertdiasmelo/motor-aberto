import { readdirSync, readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

export type ProcedureOptionFixture = {
  id: string;
  text: string;
  correct: boolean;
  misconception?: string;
  feedback: string;
  consequence?: string;
};

export type ProcedureDecisionFixture = {
  id: string;
  kind: string;
  prompt: string;
  options: ProcedureOptionFixture[];
};

export type ProcedureStepFixture = {
  id: string;
  title: string;
  instruction: string;
  decisions?: ProcedureDecisionFixture[];
};

export type ProcedureFixture = {
  id: string;
  title: string;
  steps: ProcedureStepFixture[];
};

const proceduresRoot = "content/vehicles/gol-1995-cli-16/procedures";
const procedures: ProcedureFixture[] = readdirSync(proceduresRoot)
  .filter((file) => file.endsWith(".json"))
  .flatMap(
    (file) => JSON.parse(readFileSync(`${proceduresRoot}/${file}`, "utf8")) as ProcedureFixture[],
  );
const procedureById = new Map(procedures.map((procedure) => [procedure.id, procedure]));

export function procedureFixture(procedureId: string): ProcedureFixture {
  const procedure = procedureById.get(procedureId);
  if (!procedure) {
    throw new Error(`Procedimento de teste não encontrado: ${procedureId}`);
  }
  return procedure;
}

export function procedureStepFixture(procedureId: string, stepId: string): ProcedureStepFixture {
  const step = procedureFixture(procedureId).steps.find((candidate) => candidate.id === stepId);
  if (!step) {
    throw new Error(`Etapa de teste não encontrada: ${stepId}`);
  }
  return step;
}

export function procedureDecisionFixture(
  procedureId: string,
  decisionId: string,
): ProcedureDecisionFixture {
  const decision = procedureFixture(procedureId)
    .steps.flatMap((step) => step.decisions ?? [])
    .find((candidate) => candidate.id === decisionId);
  if (!decision) {
    throw new Error(`Decisão de teste não encontrada: ${decisionId}`);
  }
  return decision;
}

export function decisionOption(
  decision: ProcedureDecisionFixture,
  which: "correct" | "wrong",
): ProcedureOptionFixture {
  const option = decision.options.find((candidate) =>
    which === "correct" ? candidate.correct : !candidate.correct,
  );
  if (!option) {
    throw new Error(`Alternativa ${which} ausente em ${decision.id}`);
  }
  return option;
}

export async function chooseDecisionOption(
  page: Page,
  procedureId: string,
  decisionId: string,
  which: "correct" | "wrong",
) {
  const decision = procedureDecisionFixture(procedureId, decisionId);
  const option = decisionOption(decision, which);
  const card = page.locator(
    `[data-testid="procedure-decision"][data-decision-id="${decision.id}"]`,
  );
  await expect(card).toBeVisible();
  await card
    .locator(`[data-testid="procedure-decision-option"][data-option-id="${option.id}"]`)
    .click();
  return { decision, option };
}

export async function answerStepDecisions(
  page: Page,
  procedureId: string,
  stepId: string,
  which: "correct" | "wrong" = "correct",
) {
  const step = procedureStepFixture(procedureId, stepId);
  const answers = [];
  for (const decision of step.decisions ?? []) {
    answers.push(await chooseDecisionOption(page, procedureId, decision.id, which));
  }
  return answers;
}

export async function retryDecision(page: Page, decisionId: string) {
  const card = page.locator(`[data-testid="procedure-decision"][data-decision-id="${decisionId}"]`);
  await card.getByTestId("procedure-decision-retry").click();
}

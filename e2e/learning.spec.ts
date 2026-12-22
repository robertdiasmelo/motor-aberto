import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  answerStepDecisions,
  chooseDecisionOption,
  procedureFixture,
  retryDecision,
} from "./procedure-fixtures";

type BankOption = {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
  misconception?: string;
};

type BankItem = {
  id: string;
  prompt: string;
  skillIds: string[];
  options: BankOption[];
};

const learningRoot = "content/vehicles/gol-1995-cli-16/learning/items";
const bankItems: BankItem[] = readdirSync(learningRoot)
  .filter((file) => file.endsWith(".json"))
  .flatMap((file) => JSON.parse(readFileSync(`${learningRoot}/${file}`, "utf8")) as BankItem[]);

function bankItem(itemId: string): BankItem {
  const item = bankItems.find((candidate) => candidate.id === itemId);
  if (!item) {
    throw new Error(`Item de aprendizagem não encontrado: ${itemId}`);
  }
  return item;
}

async function answerWithOption(
  page: import("@playwright/test").Page,
  itemId: string,
  which: "correct" | "wrong",
) {
  const item = bankItem(itemId);
  const option =
    which === "correct"
      ? item.options.find((candidate) => candidate.correct)
      : item.options.find((candidate) => !candidate.correct);
  if (!option) {
    throw new Error(`Opção ${which} ausente em ${itemId}`);
  }
  await page.getByTestId("quiz-option").filter({ hasText: option.text }).click();
  return { item, option };
}

test.describe("catálogo", () => {
  test("busca sem acento encontra o cárter", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Buscar peça").fill("carter");

    await expect(
      page.locator('[data-testid="part-card"][data-part-id="part.engine.crankcase"]'),
    ).toBeVisible();
  });
});

test.describe("lista de peças", () => {
  test("abre a lista do procedimento com OEM", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    await page.getByTestId("procedure-parts-toggle").click();

    const list = page.getByTestId("procedure-parts");
    await expect(list).toBeVisible();
    await expect(list).toContainText("Tampa de válvulas");
    await expect(list).toContainText("026 103 469 26");
  });
});

test.describe("modo desafio", () => {
  test("valida a ordem das etapas e salva o melhor resultado", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByTestId("challenge-start").first().click();

    const player = page.getByTestId("procedure-player");
    await expect(player).toHaveAttribute("data-mode", "challenge");
    await expect(page.getByTestId("challenge-board")).toBeVisible();
    await expect(page.getByTestId("challenge-option")).toHaveCount(7);
    await expect(page.locator(".procedure-steps")).toHaveCount(0);

    await page.getByTestId("challenge-option").filter({ hasText: "Confira o resultado" }).click();
    await expect(page.getByTestId("challenge-feedback")).toBeVisible();

    const steps = [
      "Prepare o carro",
      "Limpe a região",
      "Remova a tampa",
      "Remova a junta antiga",
      "Instale a junta nova",
      "Recoloque e aperte",
      "Confira o resultado",
    ];

    for (const title of steps) {
      await page.getByTestId("challenge-option").filter({ hasText: title }).click();
      if (title === "Prepare o carro") {
        await answerStepDecisions(
          page,
          "proc.engine.valve-cover-gasket",
          "proc.engine.valve-cover-gasket.step-1",
        );
      }
      if (title === "Recoloque e aperte") {
        await expect(page.getByTestId("challenge-decisions")).toBeVisible();
        await answerStepDecisions(
          page,
          "proc.engine.valve-cover-gasket",
          "proc.engine.valve-cover-gasket.step-6",
        );
      }
    }

    const result = page.getByTestId("challenge-result");
    await expect(result).toBeVisible();
    await expect(page.getByTestId("challenge-score")).toContainText("6");
    await expect(page.getByTestId("challenge-score")).toContainText("/7");

    await page.reload();
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    const card = page.locator(
      '[data-testid="procedure-card"][data-procedure-id="proc.engine.valve-cover-gasket"]',
    );
    await expect(card.getByTestId("challenge-best")).toContainText("6/7");
  });
});

test.describe("desafio de raciocínio", () => {
  test("responde 10 perguntas curadas e mostra o resultado", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-intro")).toContainText("Desafio de raciocínio");
    await expect(page.getByTestId("quiz-review-start")).toBeDisabled();
    await page.getByTestId("quiz-start").click();

    await expect(page.getByTestId("quiz-shell")).toHaveAttribute("data-question", "1");

    for (let index = 0; index < 10; index += 1) {
      await expect(page.getByTestId("quiz-option")).toHaveCount(4);
      await page.getByTestId("quiz-option").first().click();
      await expect(page.getByTestId("quiz-feedback")).toBeVisible();
      await page.getByTestId("quiz-next").click();
    }

    const result = page.getByTestId("quiz-result");
    await expect(result).toBeVisible();
    await expect(result).toContainText("/10");
    await expect(result.getByRole("heading", { level: 2 })).toBeFocused();
  });

  test("acerto/erro mostram feedback, competências, revisão e persistem com backup", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-start")).toBeVisible();
    await page.getByTestId("quiz-start").click();

    const shell = page.getByTestId("quiz-shell");
    await expect(shell).toHaveAttribute("data-question", "1");
    const missedItemId = await shell.getAttribute("data-item-id");
    if (!missedItemId) throw new Error("Item da primeira pergunta ausente.");
    const wrongChoice = await answerWithOption(page, missedItemId, "wrong");
    const feedback = page.getByTestId("quiz-feedback");
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText(wrongChoice.option.feedback);
    await expect(page.getByTestId("quiz-misconception")).toBeVisible();
    await expect(page.locator(".quiz-option.is-wrong")).toHaveCount(1);
    await expect(page.locator(".quiz-option.is-correct")).toHaveCount(1);
    await expect(page.getByTestId("quiz-content-link").first()).toBeVisible();
    await page.getByTestId("quiz-next").click();

    for (let index = 1; index < 10; index += 1) {
      await expect(shell).toHaveAttribute("data-question", String(index + 1));
      const itemId = await shell.getAttribute("data-item-id");
      if (!itemId) throw new Error("Item da pergunta ausente.");
      await answerWithOption(page, itemId, "correct");
      await expect(page.getByTestId("quiz-feedback")).toContainText("Correto.");
      await page.getByTestId("quiz-next").click();
    }

    const result = page.getByTestId("quiz-result");
    await expect(result).toBeVisible();
    await expect(page.getByTestId("quiz-result-score")).toContainText("9");
    await expect(result.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(page.getByTestId("quiz-competency-map")).toBeVisible();
    await expect(page.getByTestId("quiz-skill").first()).toBeVisible();
    await expect(page.getByTestId("quiz-next-review")).toContainText("Próxima revisão");
    await expect(page.getByTestId("quiz-review-list")).toContainText(bankItem(missedItemId).prompt);

    const learningKey = "motor-aberto:gol-1995-cli-16:learning-v1";
    const stored = await page.evaluate((key) => localStorage.getItem(key), learningKey);
    expect(stored).toContain('"version":1');
    expect(stored).toContain(missedItemId);
    const parsed = JSON.parse(stored ?? "{}") as {
      sessions?: unknown[];
      items?: Record<string, { exposures: number }>;
    };
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.items?.[missedItemId]?.exposures).toBe(1);

    await page.reload();
    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-practiced-count")).toContainText("10");
    await expect(page.getByTestId("quiz-intro-mastery")).toBeVisible();
    await expect(page.getByTestId("quiz-review-start")).toBeEnabled();

    await page.getByRole("button", { name: "Privacidade", exact: true }).click();
    const sheet = page.getByTestId("info-sheet");
    await expect(sheet).toBeVisible();
    const downloadPromise = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Exportar progresso" }).click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const backup = JSON.parse(readFileSync(filePath ?? "", "utf8")) as {
      entries: Record<string, string>;
    };
    expect(backup.entries[learningKey]).toContain('"version":1');
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    await page.getByTestId("quiz-review-start").click();
    await expect(shell).toHaveAttribute("data-session-mode", "review");
    await expect(shell).toHaveAttribute("data-item-id", missedItemId);
  });

  test("funciona no celular sem rolagem horizontal", async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-start")).toBeVisible();
    const noOverflow = async () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
    expect(await noOverflow()).toBe(true);

    await page.getByTestId("quiz-start").click();
    for (let index = 0; index < 10; index += 1) {
      await expect(page.getByTestId("quiz-option")).toHaveCount(4);
      await page.getByTestId("quiz-option").first().click();
      expect(await noOverflow()).toBe(true);
      await page.getByTestId("quiz-next").click();
    }
    await expect(page.getByTestId("quiz-result")).toBeVisible();
    expect(await noOverflow()).toBe(true);
  });

  test("migra o melhor resultado do quiz antigo sem perder o backup", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("motor-aberto:quiz-best", "7");
    });
    await page.reload();
    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-legacy-best")).toContainText("7/10");
    const stored = await page.evaluate(() =>
      localStorage.getItem("motor-aberto:gol-1995-cli-16:learning-v1"),
    );
    expect(stored).toContain('"legacyQuizBest":7');
    expect(await page.evaluate(() => localStorage.getItem("motor-aberto:quiz-best"))).toBe("7");
  });
});

test.describe("procedimentos com decisões", () => {
  const valveCover = "proc.engine.valve-cover-gasket";
  const prepareDecision = "dec.engine.valve-cover.prepare";
  const torqueDecision = "dec.engine.valve-cover.torque";
  const learningKey = "motor-aberto:gol-1995-cli-16:learning-v1";

  type StoredModel = {
    procedures?: Record<
      string,
      {
        attempts?: number;
        completed?: boolean;
        decisions?: Record<string, { failures: number; needsReview: boolean }>;
      }
    >;
    skills?: Record<string, { misconceptions?: Record<string, number>; mastery?: number }>;
  };

  async function readModel(page: import("@playwright/test").Page): Promise<StoredModel> {
    const raw = await page.evaluate((key) => localStorage.getItem(key), learningKey);
    return JSON.parse(raw ?? "{}") as StoredModel;
  }

  test("guiado mostra consequência, permite retry, relata competências e revisa erros", async ({
    page,
  }) => {
    test.slow();
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    const card = page.locator(`[data-testid="procedure-card"][data-procedure-id="${valveCover}"]`);
    await expect(card.getByTestId("procedure-decisions-count")).toContainText("2 decisões");
    await card.getByRole("button", { name: "Iniciar procedimento" }).click();

    const player = page.getByTestId("procedure-player");
    await expect(player).toHaveAttribute("data-mode", "guided");
    const prepareCard = page.locator(
      `[data-testid="procedure-decision"][data-decision-id="${prepareDecision}"]`,
    );
    await expect(prepareCard).toBeVisible();
    await expect(page.getByTestId("decision-required-note")).toBeVisible();
    await expect(page.getByRole("button", { name: "Próxima" })).toBeDisabled();

    const wrong = await chooseDecisionOption(page, valveCover, prepareDecision, "wrong");
    const feedback = prepareCard.getByTestId("procedure-decision-feedback");
    await expect(feedback).toContainText("Quase.");
    await expect(feedback).toContainText(wrong.option.feedback);
    await expect(feedback).toContainText(wrong.option.consequence ?? "");
    await expect(feedback).toContainText("Como corrigir:");
    await expect(prepareCard.getByTestId("procedure-decision-consequence")).toBeVisible();
    await expect(page.getByRole("button", { name: "Próxima" })).toBeDisabled();

    const afterWrong = await readModel(page);
    expect(afterWrong.procedures?.[valveCover]?.decisions?.[prepareDecision]?.failures).toBe(1);
    expect(afterWrong.procedures?.[valveCover]?.decisions?.[prepareDecision]?.needsReview).toBe(
      true,
    );
    expect(
      afterWrong.skills?.["skill.engine.valve-cover-torque"]?.misconceptions?.[
        "abrir-morno-sujeira"
      ],
    ).toBe(1);

    await retryDecision(page, prepareDecision);
    await expect(prepareCard.getByTestId("procedure-decision-feedback")).toHaveCount(0);
    await chooseDecisionOption(page, valveCover, prepareDecision, "correct");
    await expect(feedback).toContainText("Correto.");
    await expect(feedback).not.toContainText("Consequência:");
    await expect(page.getByTestId("decision-required-note")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Próxima" })).toBeEnabled();

    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(player).toHaveAttribute("data-step", "2");
    for (let index = 0; index < 4; index += 1) {
      await expect(page.getByRole("button", { name: "Próxima" })).toBeEnabled();
      await page.getByRole("button", { name: "Próxima" }).click();
    }
    await expect(player).toHaveAttribute("data-step", "6");
    await chooseDecisionOption(page, valveCover, torqueDecision, "correct");
    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(player).toHaveAttribute("data-step", "7");
    await page.getByRole("button", { name: "Concluir" }).click();

    const conclusion = page.getByRole("heading", { name: "Procedimento concluído" });
    await expect(conclusion).toBeVisible();
    await expect(conclusion).toBeFocused();
    const report = page.getByTestId("procedure-report");
    await expect(report).toBeVisible();
    await expect(page.getByTestId("report-safety")).toContainText("0/1");
    await expect(page.getByTestId("report-specifications")).toContainText("1/1");
    await expect(page.getByTestId("report-order")).toContainText("—");
    await expect(page.getByTestId("report-autonomy")).toContainText("50%");
    await expect(page.getByTestId("guided-decisions-summary")).toContainText(
      "Decisões de primeira: 1/2",
    );
    await expect(page.getByTestId("procedure-skills")).toContainText(
      "Apertar a tampa de válvulas sem deformar",
    );
    const resultReview = page.getByTestId("procedure-result-review");
    await expect(resultReview).toContainText("Revisar decisões erradas (1)");
    await resultReview.click();

    await expect(player).toHaveAttribute("data-mode", "review");
    await expect(page.getByTestId("review-badge")).toBeVisible();
    await expect(page.getByTestId("procedure-review-card")).toBeVisible();
    await expect(page.locator('[data-testid="procedure-decision"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="procedure-decision"]')).toHaveAttribute(
      "data-decision-id",
      prepareDecision,
    );
    await expect(page.getByTestId("review-next")).toBeDisabled();

    await chooseDecisionOption(page, valveCover, prepareDecision, "wrong");
    await expect(page.getByTestId("procedure-decision-consequence")).toBeVisible();
    await expect(page.getByTestId("review-next")).toBeDisabled();
    await retryDecision(page, prepareDecision);
    await chooseDecisionOption(page, valveCover, prepareDecision, "correct");
    await expect(page.getByTestId("review-next")).toBeEnabled();
    await expect(page.getByTestId("review-next")).toContainText("Concluir revisão");
    await page.getByTestId("review-next").click();

    const reviewResult = page.getByTestId("review-result");
    await expect(reviewResult).toBeVisible();
    await expect(reviewResult.getByRole("heading", { name: "Revisão concluída" })).toBeFocused();
    await expect(reviewResult.getByTestId("procedure-report")).toBeVisible();
    const afterReview = await readModel(page);
    expect(afterReview.procedures?.[valveCover]?.decisions?.[prepareDecision]?.needsReview).toBe(
      false,
    );
    await reviewResult.getByRole("button", { name: "Voltar aos procedimentos" }).click();
    await expect(page.getByTestId("procedure-list")).toBeVisible();
    await expect(card.getByTestId("procedure-review-start")).toHaveCount(0);
  });

  test("desafio de execução oferece dicas progressivas, cobra decisões e mostra relatório", async ({
    page,
  }) => {
    test.slow();
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    const card = page.locator(`[data-testid="procedure-card"][data-procedure-id="${valveCover}"]`);
    await card.getByTestId("challenge-start").click();

    const player = page.getByTestId("procedure-player");
    await expect(player).toHaveAttribute("data-mode", "challenge");
    await expect(page.getByTestId("challenge-board")).toBeVisible();
    await expect(page.getByTestId("challenge-hint")).toHaveCount(0);
    await page.getByTestId("challenge-hint-button").click();
    await expect(page.getByTestId("challenge-hint")).toHaveCount(1);
    await expect(page.getByTestId("challenge-hints")).toContainText("A instrução começa com:");
    await expect(page.getByTestId("challenge-hint-button")).toHaveCount(0);

    await page.getByTestId("challenge-option").filter({ hasText: "Prepare o carro" }).click();
    await expect(page.getByTestId("challenge-decisions")).toBeVisible();
    await expect(page.getByTestId("challenge-revealed-step")).toHaveCount(0);
    const wrong = await chooseDecisionOption(page, valveCover, prepareDecision, "wrong");
    await expect(page.getByTestId("procedure-decision-consequence")).toContainText(
      wrong.option.consequence ?? "",
    );
    await retryDecision(page, prepareDecision);
    await chooseDecisionOption(page, valveCover, prepareDecision, "correct");
    await expect(page.getByTestId("challenge-decisions")).toHaveCount(0);
    await expect(page.getByTestId("challenge-revealed-step")).toContainText("Prepare o carro");
    await expect(page.getByTestId("challenge-revealed-step")).toContainText(
      "Estacione em local plano",
    );

    await expect(page.getByTestId("challenge-hint")).toHaveCount(0);
    await page.getByTestId("challenge-hint-button").click();
    await expect(page.getByTestId("challenge-hint")).toHaveCount(1);
    await expect(page.getByTestId("challenge-hint-button")).toContainText("Outra dica");
    await page.getByTestId("challenge-hint-button").click();
    await expect(page.getByTestId("challenge-hint")).toHaveCount(2);
    await expect(page.getByTestId("challenge-hint-button")).toHaveCount(0);

    for (const title of [
      "Limpe a região",
      "Remova a tampa",
      "Remova a junta antiga",
      "Instale a junta nova",
      "Recoloque e aperte",
      "Confira o resultado",
    ]) {
      await page.getByTestId("challenge-option").filter({ hasText: title }).click();
      if (title === "Recoloque e aperte") {
        await expect(page.getByTestId("challenge-decisions")).toBeVisible();
        await chooseDecisionOption(page, valveCover, torqueDecision, "correct");
      }
    }

    const result = page.getByTestId("challenge-result");
    await expect(result).toBeVisible();
    await expect(page.getByTestId("challenge-score")).toContainText("7/7");
    await expect(page.getByTestId("procedure-report")).toBeVisible();
    await expect(page.getByTestId("report-safety")).toContainText("0/1");
    await expect(page.getByTestId("report-specifications")).toContainText("1/1");
    await expect(page.getByTestId("report-order")).toContainText("7/7");
    await expect(page.getByTestId("challenge-decisions-summary")).toContainText(
      "Decisões de primeira: 1/2",
    );
    await expect(page.getByTestId("procedure-skills")).toBeVisible();
    await expect(page.getByTestId("procedure-result-review")).toContainText(
      "Revisar decisões erradas (1)",
    );
  });

  test("procedimento sem decisões continua funcionando no guiado", async ({ page }) => {
    test.slow();
    const procedure = procedureFixture("proc.engine.air-filter");
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    const card = page.locator(
      '[data-testid="procedure-card"][data-procedure-id="proc.engine.air-filter"]',
    );
    await expect(card.getByTestId("procedure-decisions-count")).toHaveCount(0);
    await card.getByRole("button", { name: "Iniciar procedimento" }).click();
    await expect(page.locator('[data-testid="procedure-decision"]')).toHaveCount(0);
    await expect(page.getByTestId("decision-required-note")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Próxima" })).toBeEnabled();
    for (let index = 0; index < procedure.steps.length - 1; index += 1) {
      await page.getByRole("button", { name: "Próxima" }).click();
    }
    await page.getByRole("button", { name: "Concluir" }).click();
    await expect(page.getByRole("heading", { name: "Procedimento concluído" })).toBeVisible();
    await expect(page.getByTestId("procedure-report")).toHaveCount(0);
  });

  test("decisões funcionam no celular sem rolagem horizontal", async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    const noOverflow = async () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
    const decisionCard = page.locator(
      `[data-testid="procedure-decision"][data-decision-id="${prepareDecision}"]`,
    );
    await expect(decisionCard).toBeVisible();
    expect(await noOverflow()).toBe(true);
    await chooseDecisionOption(page, valveCover, prepareDecision, "wrong");
    const feedback = page.getByTestId("procedure-decision-feedback");
    await expect(feedback).toBeVisible();
    await expect(page.getByTestId("procedure-decision-consequence")).toBeVisible();
    expect(await noOverflow()).toBe(true);
    await retryDecision(page, prepareDecision);
    await chooseDecisionOption(page, valveCover, prepareDecision, "correct");
    await expect(feedback).toContainText("Correto.");
    expect(await noOverflow()).toBe(true);
    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(page.getByTestId("procedure-player")).toHaveAttribute("data-step", "2");
    expect(await noOverflow()).toBe(true);
  });
});

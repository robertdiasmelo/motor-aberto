import { readdirSync, readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

type BankOption = {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
};

type BankItem = {
  id: string;
  prompt: string;
  options: BankOption[];
};

const vehicleId = "gol-1995-cli-16";
const learningItemsDir = `content/vehicles/${vehicleId}/learning/items`;
const bankItems: BankItem[] = readdirSync(learningItemsDir)
  .filter((file) => file.endsWith(".json"))
  .flatMap((file) => JSON.parse(readFileSync(`${learningItemsDir}/${file}`, "utf8")) as BankItem[]);

function bankItem(itemId: string): BankItem {
  const item = bankItems.find((candidate) => candidate.id === itemId);
  if (!item) {
    throw new Error(`Item de prática não encontrado: ${itemId}`);
  }
  return item;
}

async function answerPractice(page: Page, itemId: string, which: "correct" | "wrong") {
  const item = bankItem(itemId);
  const option =
    which === "correct"
      ? item.options.find((candidate) => candidate.correct)
      : item.options.find((candidate) => !candidate.correct);
  if (!option) {
    throw new Error(`Opção ${which} ausente em ${itemId}`);
  }
  const card = page.locator(`[data-testid="guided-practice-item"][data-item-id="${itemId}"]`);
  await card.getByTestId("guided-practice-option").filter({ hasText: option.text }).click();
  return { item, option, card };
}

test.describe("trilha guiada", () => {
  test("missão exige prática, mostra resposta modelo, salva progresso e conecta catálogo, 3D e Desafio", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();

    const view = page.getByTestId("guided-path");
    await expect(view).toBeVisible();
    await expect(page.getByTestId("guided-recommendation")).toBeVisible();
    await expect(page.getByTestId("guided-continue")).toBeVisible();
    const progress = page.getByRole("progressbar", { name: "Etapas concluídas da trilha" });
    await expect(progress).toHaveAttribute("aria-valuenow", "0");
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.vehicle.overview",
    );
    await expect(page.getByRole("heading", { name: /Comece pelo carro inteiro/ })).toBeVisible();

    await page.getByTestId("guided-model-answer-toggle").click();
    await expect(page.getByTestId("guided-model-answer")).toContainText("sistemas interligados");

    await page.getByRole("button", { name: /Abrir a ficha do radiador/ }).click();
    await expect(page.getByRole("tab", { name: "Catálogo" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Radiador" }),
    ).toBeVisible();
    await expect(page.getByTestId("part-media")).toBeVisible();
    await expect(page.getByTestId("part-preview-3d")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("part-friendly")).toContainText("troca calor");

    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.vehicle.overview",
    );
    const practiceItem = page.getByTestId("guided-practice-item").first();
    await expect(practiceItem).toBeVisible();
    const itemId = await practiceItem.getAttribute("data-item-id");
    if (!itemId) throw new Error("Item de prática ausente.");
    await expect(page.getByTestId("guided-complete-button")).toBeDisabled();
    await answerPractice(page, itemId, "correct");
    await expect(page.getByTestId("guided-practice-feedback")).toContainText("Correto.");
    await expect(page.getByTestId("guided-complete-button")).toBeEnabled();
    await page.getByTestId("guided-complete-button").click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(page.getByTestId("guided-step-done")).toHaveCount(0);

    await page.reload();
    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );
    await expect(
      page.getByRole("progressbar", { name: "Etapas concluídas da trilha" }),
    ).toHaveAttribute("aria-valuenow", "1");

    await page.getByRole("button", { name: /Ver o motor em 3D/ }).click();
    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(shell).toHaveAttribute("data-selected-system", "engine");

    await page.getByRole("tab", { name: "Trilha" }).click();
    await page
      .locator('[data-testid="guided-path"] .guided-step-link[data-step-id="path.quiz.next"]')
      .click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute("data-step-id", "path.quiz.next");
    await page.getByRole("button", { name: /Ir para o Desafio de Raciocínio/ }).click();
    await expect(page.getByRole("tab", { name: "Quiz" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("quiz-start")).toBeVisible();
  });

  test("erro na prática mostra feedback, permite tentar de novo e entra no backup", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();
    const practiceItem = page.getByTestId("guided-practice-item").first();
    await expect(practiceItem).toBeVisible();
    const itemId = await practiceItem.getAttribute("data-item-id");
    if (!itemId) throw new Error("Item de prática ausente.");

    const wrong = await answerPractice(page, itemId, "wrong");
    const feedback = page.getByTestId("guided-practice-feedback");
    await expect(feedback).toContainText("Quase.");
    await expect(feedback).toContainText(wrong.option.feedback);
    await expect(page.getByTestId("guided-practice-misconception")).toBeVisible();
    await expect(page.getByTestId("guided-practice-retry")).toBeVisible();
    await expect(page.getByTestId("guided-complete-button")).toBeDisabled();

    await page.getByTestId("guided-practice-retry").click();
    await answerPractice(page, itemId, "correct");
    await expect(page.getByTestId("guided-practice-feedback")).toContainText("Correto.");
    await expect(page.getByTestId("guided-practice-done")).toBeVisible();
    await expect(page.getByTestId("guided-complete-button")).toBeEnabled();
    await page.getByTestId("guided-complete-button").click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );

    const progressKey = `motor-aberto:${vehicleId}:guided-path-progress`;
    const learningKey = `motor-aberto:${vehicleId}:learning-v1`;
    const storedProgress = await page.evaluate((key) => localStorage.getItem(key), progressKey);
    expect(JSON.parse(storedProgress ?? "{}")).toMatchObject({
      completedStepIds: ["path.vehicle.overview"],
      activeStepId: "path.engine.basics",
    });
    const storedLearning = await page.evaluate((key) => localStorage.getItem(key), learningKey);
    const learning = JSON.parse(storedLearning ?? "{}") as {
      items?: Record<string, { exposures: number; correct: number }>;
    };
    expect(learning.items?.[itemId]).toMatchObject({ exposures: 2, correct: 1 });

    await page.goto("/");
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
    expect(backup.entries[progressKey]).toContain("path.vehicle.overview");
    expect(backup.entries[learningKey]).toContain('"exposures":2');
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );
    await expect(
      page.getByRole("progressbar", { name: "Etapas concluídas da trilha" }),
    ).toHaveAttribute("aria-valuenow", "1");
  });

  test("conclusão mostra mapa de competências e próximos passos práticos", async ({ page }) => {
    const guidedPath = JSON.parse(
      readFileSync(`content/vehicles/${vehicleId}/guided-path.json`, "utf8"),
    ) as { steps: Array<{ id: string }> };
    const completedStepIds = guidedPath.steps.map((step) => step.id);
    const progress = { completedStepIds, activeStepId: completedStepIds[0] };
    const learning = {
      version: 1,
      vehicleId,
      skills: {
        "skill.cooling.mixture": {
          mastery: 70,
          evidenceCount: 2,
          correctCount: 2,
          lastPracticedAt: "2026-12-22T12:00:00.000Z",
          nextReviewAt: "2026-12-23T12:00:00.000Z",
          misconceptions: {},
        },
      },
      items: {},
      cases: {},
      bench: {},
      sessions: [],
    };

    await page.goto("/");
    await page.evaluate(
      ({ progressValue, learningValue, vehicle }) => {
        localStorage.setItem(
          `motor-aberto:${vehicle}:guided-path-progress`,
          JSON.stringify(progressValue),
        );
        localStorage.setItem(`motor-aberto:${vehicle}:learning-v1`, JSON.stringify(learningValue));
      },
      { progressValue: progress, learningValue: learning, vehicle: vehicleId },
    );
    await page.reload();
    await page.getByRole("tab", { name: "Trilha" }).click();

    await expect(page.getByTestId("guided-complete")).toBeVisible();
    await expect(page.getByTestId("guided-completion-map")).toBeVisible();
    await expect(page.getByTestId("guided-completion-skill").first()).toBeVisible();
    const mixtureSkill = page.locator(
      '[data-testid="guided-completion-skill"][data-skill-id="skill.cooling.mixture"]',
    );
    await expect(mixtureSkill).toHaveAttribute("data-mastery", "70");
    await expect(mixtureSkill).toContainText("70%");
    await expect(
      page.getByRole("progressbar", { name: "Etapas concluídas da trilha" }),
    ).toHaveAttribute("aria-valuenow", "10");

    await page.getByRole("button", { name: "Abrir diagnóstico de superaquecimento" }).click();
    await expect(page.getByRole("tab", { name: "Diagnóstico" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("tem leitura confortável e sem rolagem horizontal no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-path")).toBeVisible();
    await expect(page.getByTestId("guided-mission")).toBeVisible();
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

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

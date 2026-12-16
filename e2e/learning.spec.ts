import { expect, test } from "@playwright/test";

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

test.describe("quiz", () => {
  test("responde 10 perguntas e mostra o resultado", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Quiz" }).click();
    await page.getByTestId("quiz-start").click();

    await expect(page.getByTestId("quiz-shell")).toHaveAttribute("data-question", "1");

    for (let index = 0; index < 10; index += 1) {
      await page.getByTestId("quiz-option").first().click();
      await page.getByTestId("quiz-next").click();
    }

    const result = page.getByTestId("quiz-result");
    await expect(result).toBeVisible();
    await expect(result).toContainText("/10");
    await expect(result.getByRole("heading")).toBeFocused();
  });
});

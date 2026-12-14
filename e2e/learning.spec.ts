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
  });
});

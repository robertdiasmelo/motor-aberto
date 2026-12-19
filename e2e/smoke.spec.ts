import { expect, test } from "@playwright/test";

test.describe("smoke cross-browser", () => {
  test.use({ serviceWorkers: "block" });

  test("catálogo, busca, procedimentos e quiz funcionam", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(106);
    await page.getByRole("button", { name: "Pular tour" }).click();

    await page.getByLabel("Buscar peça").fill("carter");
    const crankcaseCard = page.locator(
      '[data-testid="part-card"][data-part-id="part.engine.crankcase"]',
    );
    await expect(crankcaseCard).toBeVisible();
    await expect(page.getByTestId("part-card")).not.toHaveCount(106);
    await crankcaseCard.click();
    await expect(page.getByRole("complementary", { name: "Detalhes de Cárter" })).toBeVisible();

    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await expect(page.getByTestId("procedure-list")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Trocar a junta da tampa de válvulas" }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Quiz" }).click();
    await page.getByTestId("quiz-start").click();
    await expect(page.getByTestId("quiz-shell")).toHaveAttribute("data-question", "1");
    await expect(page.getByTestId("quiz-option")).toHaveCount(4);
  });
});

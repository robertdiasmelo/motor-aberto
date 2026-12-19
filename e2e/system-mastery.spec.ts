import { expect, test } from "@playwright/test";

test.describe("mapa de domínio por sistema", () => {
  test("mostra estados e continua de onde parei abrindo a próxima peça", async ({ page }) => {
    await page.goto("/");
    const panel = page.getByTestId("system-mastery");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Domínio por sistema");

    const engineRow = page.locator('[data-testid="mastery-row"][data-system-id="engine"]');
    await expect(engineRow).toHaveAttribute("data-state", "none");

    await panel.getByTestId("mastery-continue").click();
    await expect(page.locator("aside.detail--part")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => localStorage.getItem("motor-aberto:gol-1995-cli-16:understood-parts")),
      )
      .not.toBeNull();
    await expect(engineRow).toHaveAttribute("data-state", "understood");
    await expect(panel).toContainText("0/17 praticados");
  });
});

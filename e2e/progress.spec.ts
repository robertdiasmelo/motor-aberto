import { expect, test } from "@playwright/test";

test.describe("trilha de progresso", () => {
  test("atualiza peças exploradas, diagnósticos e conquistas no aparelho", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});

    const panel = page.getByTestId("progress-panel");
    await expect(panel).toBeVisible();
    const partsBar = panel.getByRole("progressbar", { name: "Peças exploradas" });
    await expect(partsBar).toHaveAttribute("aria-valuenow", "0");
    await expect(
      panel.locator('[data-testid="achievement"][data-achievement-id="part-first"]'),
    ).not.toHaveClass(/is-unlocked/);

    await page.locator('[data-testid="part-card"]').first().click();
    await expect(partsBar).toHaveAttribute("aria-valuenow", "1");
    await expect(
      panel.locator('[data-testid="achievement"][data-achievement-id="part-first"]'),
    ).toHaveClass(/is-unlocked/);

    await page.getByRole("tab", { name: "Diagnóstico" }).click();
    const diagnosticsBar = panel.getByRole("progressbar", { name: "Diagnósticos" });
    await expect(diagnosticsBar).toHaveAttribute("aria-valuenow", "1");
    await expect(
      panel.locator('[data-testid="achievement"][data-achievement-id="diag-first"]'),
    ).toHaveClass(/is-unlocked/);

    const checksBar = panel.getByRole("progressbar", { name: "Verificações" });
    await expect(checksBar).toHaveAttribute("aria-valuenow", "0");
    await page
      .getByTestId("diagnostic-detail")
      .locator('.diagnostic-check input[type="checkbox"]')
      .first()
      .check();
    await expect(checksBar).toHaveAttribute("aria-valuenow", "1");
    await expect(
      panel.locator('[data-testid="achievement"][data-achievement-id="checks-first"]'),
    ).toHaveClass(/is-unlocked/);
  });
});

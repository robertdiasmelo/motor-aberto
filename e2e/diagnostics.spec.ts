import { expect, test } from "@playwright/test";

test.describe("diagnóstico rápido", () => {
  test("lista sintomas e mostra verificações ordenadas com conclusão", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("tab", { name: "Diagnóstico" }).click();

    await expect(page.getByTestId("diagnostic-card")).toHaveCount(4);
    const detail = page.getByTestId("diagnostic-detail");
    await expect(detail.getByRole("heading", { name: "Motor superaquece" })).toBeVisible();
    await expect(detail.getByTestId("diagnostic-check")).toHaveCount(5);
    await expect(detail).toContainText("40% aditivo VW N-052.774-A060");
    await expect(detail).toContainText("Conclusão");

    await page
      .locator(
        '[data-testid="diagnostic-card"][data-diagnostic-id="diag.lubrication.oil-pressure"]',
      )
      .click();
    await expect(
      detail.getByRole("heading", { name: "Luz de pressão de óleo acesa" }),
    ).toBeVisible();
    await expect(detail.getByTestId("diagnostic-check")).toHaveCount(4);
    await expect(detail).toContainText("2,0 bar a 2000 rpm");
  });
});

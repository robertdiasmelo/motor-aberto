import { expect, test } from "@playwright/test";

test.describe("sistema 3D ligado ao catálogo", () => {
  test("mostra peças, procedimento e diagnóstico do sistema selecionado", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="cooling"]').click();

    const parts = page.getByTestId("vehicle-system-parts");
    await expect(parts).toBeVisible();
    await expect(parts.getByRole("button")).toHaveCount(9);
    await expect(
      page
        .getByTestId("vehicle-system-procedures")
        .getByRole("button", { name: "Verificar e completar o fluido de arrefecimento" }),
    ).toBeVisible();
    await expect(
      page
        .getByTestId("vehicle-system-diagnostics")
        .getByRole("button", { name: "Motor superaquece" }),
    ).toBeVisible();

    await parts.getByRole("button", { name: "Radiador", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Catálogo" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Radiador", exact: true }),
    ).toBeVisible();
  });
});

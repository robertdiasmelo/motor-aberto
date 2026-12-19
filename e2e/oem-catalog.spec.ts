import { expect, test } from "@playwright/test";

test.describe("consulta ao catálogo OEM (Nível 3)", () => {
  test("aparece somente no modo Oficina e busca por número OEM", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await expect(page.getByTestId("oem-catalog-open")).toHaveCount(0);

    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();
    const detail = page.getByRole("complementary", { name: "Detalhes de Radiador" });
    await detail.getByRole("button", { name: "Oficina", exact: true }).click();

    const trigger = page.getByTestId("oem-catalog-open");
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Consulta ao catálogo OEM" });
    await expect(dialog).toBeVisible();
    const input = dialog.getByLabel("Buscar por número OEM ou descrição");
    await input.fill("026 100 066 50");
    const results = page.getByTestId("oem-results");
    await expect(results).toContainText("MOTOR COMPLETO AP 1.6L CFI");
    await expect(results).toContainText("505");
    await expect(dialog).toContainText("Página");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});

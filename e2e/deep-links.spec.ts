import { expect, test } from "@playwright/test";

test.describe("deep links", () => {
  test("abre aba, peça e sistema direto pela URL", async ({ page }) => {
    await page.goto("/?aba=diagnostico");
    await expect(page.getByTestId("progress-panel")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Diagnóstico" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.getByTestId("diagnostic-detail").getByRole("heading", { name: "Motor superaquece" }),
    ).toBeVisible();

    await page.goto("/?aba=3d&sistema=cooling");
    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    await expect(page.getByRole("tab", { name: "Vista 3D" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await page.goto("/?peca=part.cooling.coolant-reservoir");
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Reservatório de expansão" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/peca=part\.cooling\.coolant-reservoir/);

    await page.goto("/?aba=trilha");
    await expect(page.getByRole("tab", { name: "Trilha" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("guided-path")).toBeVisible();
  });
});

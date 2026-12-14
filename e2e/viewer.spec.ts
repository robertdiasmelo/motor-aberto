import { expect, test } from "@playwright/test";

test.describe("vista 3D", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
  });

  test("abre o viewer e mostra as peças mapeadas", async ({ page }) => {
    await expect(page.getByTestId("viewer-shell")).toBeVisible();
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("viewer-part-chip")).toHaveCount(25);
  });

  test("seleciona o cárter pela lista", async ({ page }) => {
    const shell = page.getByTestId("viewer-shell");

    await page
      .locator('[data-testid="viewer-part-chip"][data-part-id="part.engine.crankcase"]')
      .click();

    await expect(shell).toHaveAttribute("data-selected-part", "part.engine.crankcase");
    await expect(page.getByRole("heading", { name: "Cárter" })).toBeVisible();
  });

  test("explode, rótulos, internos e câmera", async ({ page }) => {
    const shell = page.getByTestId("viewer-shell");

    await page.getByLabel("Explodir o motor").press("End");
    await expect(shell).toHaveAttribute("data-explode", "100");

    await page.getByRole("button", { name: "Rótulos", exact: true }).click();
    await expect(shell).toHaveAttribute("data-labels", "true");

    await page.getByRole("button", { name: "Ver internos", exact: true }).click();
    await expect(shell).toHaveAttribute("data-transparent", "true");

    await page.getByRole("button", { name: "Frente", exact: true }).click();
    await expect(shell).toHaveAttribute("data-camera", "front");
  });

  test("abre uma peça do catálogo no 3D", async ({ page }) => {
    await page.getByRole("tab", { name: "Catálogo" }).click();
    await page.locator('[data-testid="part-card"][data-part-id="part.engine.crankcase"]').click();
    await page.getByRole("button", { name: "Ver no 3D" }).click();

    await expect(page.getByTestId("viewer-shell")).toHaveAttribute(
      "data-selected-part",
      "part.engine.crankcase",
    );
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("vista 3D abre no celular", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
  });
});

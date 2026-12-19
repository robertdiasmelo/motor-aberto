import { expect, test } from "@playwright/test";

test.describe("regressão visual", () => {
  test.use({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });

  test("catálogo inicial", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(129);
    await page.getByRole("button", { name: "Pular tour" }).click();
    await expect(page.getByTestId("onboarding-tour")).toBeHidden();
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("catalog.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.01,
      timeout: 20_000,
    });
  });

  test("cena 3D do motor em câmera fixa", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    const viewer = page.getByTestId("viewer-canvas");
    await expect(viewer).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();
    await expect(page.getByTestId("viewer-loading-overlay")).toBeHidden({ timeout: 20_000 });
    await page.waitForTimeout(800);

    await expect(viewer).toHaveScreenshot("viewer-3d.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.03,
      timeout: 20_000,
    });
  });
});

test.describe("regressão visual do carro completo", () => {
  test.use({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });

  test("carro sólido, explodido e sistema em foco", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await page.getByTestId("part-card").first().waitFor();
    await page.getByRole("button", { name: "Pular tour" }).click();
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    const viewer = page.getByTestId("viewer-canvas");
    await expect(viewer).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();
    await expect(page.getByTestId("viewer-loading-overlay")).toBeHidden({ timeout: 20_000 });
    await page.waitForTimeout(1500);

    await expect(viewer).toHaveScreenshot("vehicle-solid.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.03,
      timeout: 20_000,
    });

    await page.getByLabel("Explodir carro").press("End");
    await page.waitForTimeout(1200);
    await expect(viewer).toHaveScreenshot("vehicle-exploded.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.03,
      timeout: 20_000,
    });

    await page.getByLabel("Explodir carro").press("Home");
    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="suspension"]').click();
    await page.waitForTimeout(1200);
    await expect(viewer).toHaveScreenshot("vehicle-focus-suspension.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.03,
      timeout: 20_000,
    });
  });
});

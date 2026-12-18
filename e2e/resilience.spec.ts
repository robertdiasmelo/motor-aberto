import { expect, test } from "@playwright/test";

test.describe("resiliência do 3D", () => {
  test.use({ serviceWorkers: "block" });

  test("mostra carregamento enquanto o GLB baixa", async ({ page }) => {
    await page.route("**/models/**/ap1600.glb", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    });

    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();

    const overlay = page.getByTestId("viewer-loading-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay).toContainText("Carregando modelo 3D");
    await expect(overlay).toBeHidden({ timeout: 15_000 });
    await expect(page.locator("canvas")).toBeVisible();
  });

  test("mostra erro, tenta novamente e recupera quando o GLB falha", async ({ page }) => {
    let fail = true;
    await page.route("**/models/**/ap1600.glb", async (route) => {
      if (fail) {
        await route.abort("failed");
      } else {
        await route.continue();
      }
    });

    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();

    const error = page.getByTestId("viewer-error");
    await expect(error).toBeVisible({ timeout: 15_000 });
    await expect(error).toContainText("Não foi possível carregar o 3D.");

    fail = false;
    await error.getByRole("button", { name: "Tentar novamente" }).click();

    await expect(error).toBeHidden();
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("viewer-loading-overlay")).toBeHidden({ timeout: 15_000 });
  });

  test("abre esquema 2D interativo quando o 3D falha", async ({ page }) => {
    await page.route("**/models/**/ap1600.glb", (route) => route.abort("failed"));
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();

    const error = page.getByTestId("viewer-error");
    await expect(error).toBeVisible({ timeout: 15_000 });
    await error.getByRole("button", { name: "Abrir esquema 2D" }).click();

    const fallback = page.getByTestId("viewer-2d");
    await expect(fallback).toBeVisible();
    await expect(fallback.getByTestId("viewer-2d-part")).toHaveCount(19);
    await fallback.getByRole("button", { name: "Cárter", exact: true }).click();
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Cárter", exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Carro completo" }).click();
    await expect(fallback.getByTestId("viewer-2d-system")).toHaveCount(18);
  });
});

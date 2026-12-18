import { expect, test } from "@playwright/test";

test.describe("trilha guiada", () => {
  test("avança, salva o progresso e conecta com catálogo e 3D", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();

    const view = page.getByTestId("guided-path");
    await expect(view).toBeVisible();
    const progress = page.getByRole("progressbar", { name: "Etapas concluídas da trilha" });
    await expect(progress).toHaveAttribute("aria-valuenow", "0");
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.vehicle.overview",
    );
    await expect(page.getByRole("heading", { name: /Comece pelo carro inteiro/ })).toBeVisible();

    await page.getByRole("button", { name: /Abrir a ficha do radiador/ }).click();
    await expect(page.getByRole("tab", { name: "Catálogo" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Radiador" }),
    ).toBeVisible();
    await expect(page.getByTestId("part-media")).toBeVisible();
    await expect(page.getByTestId("part-preview-3d")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("part-friendly")).toContainText("troca calor");

    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.vehicle.overview",
    );
    await page.getByRole("button", { name: "Concluir etapa e avançar" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(page.getByTestId("guided-step-done")).toHaveCount(0);

    await page.reload();
    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute(
      "data-step-id",
      "path.engine.basics",
    );
    await expect(
      page.getByRole("progressbar", { name: "Etapas concluídas da trilha" }),
    ).toHaveAttribute("aria-valuenow", "1");

    await page.getByRole("button", { name: /Ver o motor em 3D/ }).click();
    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(shell).toHaveAttribute("data-selected-system", "engine");

    await page.getByRole("tab", { name: "Trilha" }).click();
    await page
      .locator('[data-testid="guided-path"] .guided-step-link[data-step-id="path.quiz.next"]')
      .click();
    await expect(page.getByTestId("guided-step")).toHaveAttribute("data-step-id", "path.quiz.next");
    await page.getByRole("button", { name: /Ir para o quiz de identificação/ }).click();
    await expect(page.getByRole("tab", { name: "Quiz" })).toHaveAttribute("aria-selected", "true");
  });

  test("tem leitura confortável e sem rolagem horizontal no celular", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: "Trilha" }).click();
    await expect(page.getByTestId("guided-path")).toBeVisible();
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

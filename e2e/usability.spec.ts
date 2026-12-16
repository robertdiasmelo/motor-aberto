import { expect, test } from "@playwright/test";

test.describe("ajuda", () => {
  test("abre a ajuda rápida e fecha pelo botão principal", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ajuda" }).click();

    const dialog = page.getByRole("dialog", { name: "Como usar o Motor Aberto" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Catálogo");
    await expect(dialog).toContainText("Vista 3D");
    await expect(dialog).toContainText("Procedimentos");

    await page.getByRole("button", { name: "Entendi" }).click();
    await expect(dialog).toBeHidden();
  });

  test("preferências de sons e vibração ficam salvas no aparelho", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ajuda" }).click();

    const dialog = page.getByRole("dialog", { name: "Como usar o Motor Aberto" });
    const sound = dialog.getByRole("checkbox", { name: /Sons de acerto/ });
    const vibration = dialog.getByRole("checkbox", { name: /Vibração nos acertos/ });
    await expect(sound).toBeChecked();
    await expect(vibration).toBeChecked();

    await sound.uncheck();
    await vibration.uncheck();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:feedback-v1")))
      .toBe('{"sound":false,"vibration":false}');

    await page.reload();
    await page.getByRole("button", { name: "Ajuda" }).click();
    await expect(dialog.getByRole("checkbox", { name: /Sons de acerto/ })).not.toBeChecked();
    await expect(dialog.getByRole("checkbox", { name: /Vibração nos acertos/ })).not.toBeChecked();
  });
});

test.describe("mobile-first", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("busca, filtros e ficha da peça viram painéis no celular", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByLabel("Buscar peça")).toBeHidden();
    await page.getByRole("button", { name: "Buscar e filtrar" }).click();
    await expect(page.getByLabel("Buscar peça")).toBeVisible();

    await page.getByLabel("Buscar peça").fill("carter");
    await page
      .getByRole("complementary", { name: "Sistemas e filtros" })
      .getByRole("button", { name: "Fechar busca e filtros" })
      .click();

    const card = page.locator('[data-testid="part-card"][data-part-id="part.engine.crankcase"]');
    await expect(card).toBeVisible();
    await card.click();

    const detail = page.getByRole("complementary", { name: "Detalhes de Cárter" });
    await expect(detail).toBeVisible();
    await expect(page.getByRole("button", { name: "Ver no 3D" })).toBeVisible();

    await page.getByRole("button", { name: "Fechar detalhes" }).click();
    await expect(detail).toBeHidden();
  });

  test("etapa do procedimento aparece antes do 3D no celular", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();

    const stepBox = await page.locator(".procedure-step").boundingBox();
    const viewerBox = await page.getByTestId("procedure-viewer").boundingBox();

    expect(stepBox).not.toBeNull();
    expect(viewerBox).not.toBeNull();
    if (stepBox && viewerBox) {
      expect(stepBox.y).toBeLessThan(viewerBox.y);
    }

    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

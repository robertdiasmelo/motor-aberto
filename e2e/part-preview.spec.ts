import { expect, test } from "@playwright/test";

test.describe("prévia 3D interativa da peça", () => {
  test("mostra a peça real do motor e permite girar com mouse e teclado", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.engine.crankshaft"]').click();

    const preview = page.getByTestId("part-preview-3d");
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "engine-part");
    await expect(preview.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("part-preview-fallback")).toHaveCount(0);
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Virabrequim/);

    await page.waitForTimeout(400);
    const initial = await preview.screenshot();

    const box = await preview.boundingBox();
    expect(box).not.toBeNull();
    if (!box) {
      return;
    }
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.28, box.y + box.height * 0.62, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const dragged = await preview.screenshot();
    expect(dragged.equals(initial)).toBe(false);

    await preview.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("+");
    await page.waitForTimeout(250);
    const keyboardRotated = await preview.screenshot();
    expect(keyboardRotated.equals(dragged)).toBe(false);

    await preview.getByRole("button", { name: "Centralizar" }).click();
    await page.waitForTimeout(250);
    const reset = await preview.screenshot();
    expect(reset.equals(keyboardRotated)).toBe(false);
  });

  test("mostra modelo 3D detalhado de peça de conforto (rádio)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.comfort.radio"]').click();

    const preview = page.getByTestId("part-preview-3d");
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview.locator("canvas")).toBeVisible();
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Rádio automotivo/);
  });

  test("reutiliza a malha detalhada do underbody nas peças do piloto de arrefecimento e lubrificação", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const preview = page.getByTestId("part-preview-3d");
    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Radiador/);
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview.locator("canvas")).toBeVisible();
    await page.waitForTimeout(350);
    const initial = await preview.screenshot();

    const box = await preview.boundingBox();
    expect(box).not.toBeNull();
    if (!box) {
      return;
    }
    await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.42);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.34, box.y + box.height * 0.64, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const dragged = await preview.screenshot();
    expect(dragged.equals(initial)).toBe(false);

    await page
      .locator('[data-testid="part-card"][data-part-id="part.lubrication.oil-pressure-switch"]')
      .click();
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Interruptor de pressão de óleo/,
    );
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview.locator("canvas")).toBeVisible();
  });

  test("reutiliza a malha do underbody nas peças de ignição e alimentação/escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const preview = page.getByTestId("part-preview-3d");
    await page.locator('[data-testid="part-card"][data-part-id="part.ignition.coil"]').click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Bobina de ignição/,
    );
    await expect(preview.locator("canvas")).toBeVisible();

    await page
      .locator('[data-testid="part-card"][data-part-id="part.fuel-exhaust.fuel-pump"]')
      .click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Bomba de combustível/,
    );
    await expect(preview.locator("canvas")).toBeVisible();
  });

  test("reutiliza malhas detalhadas de transmissão, freios e rodas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const preview = page.getByTestId("part-preview-3d");
    await page
      .locator('[data-testid="part-card"][data-part-id="part.transmission.clutch-disc"]')
      .click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Disco de embreagem/,
    );
    await expect(preview.locator("canvas")).toBeVisible();

    await page.locator('[data-testid="part-card"][data-part-id="part.brakes.front-disc"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Disco de freio dianteiro/,
    );

    await page.locator('[data-testid="part-card"][data-part-id="part.wheels.tire"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Pneu 175\/70 R13/);
    await page.waitForTimeout(350);
    const initial = await preview.screenshot();

    const box = await preview.boundingBox();
    expect(box).not.toBeNull();
    if (!box) {
      return;
    }
    await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.42);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.34, box.y + box.height * 0.64, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    expect((await preview.screenshot()).equals(initial)).toBe(false);

    await page.locator('[data-testid="part-card"][data-part-id="part.wheels.rim"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Roda de aço/);
    await expect(preview.locator("canvas")).toBeVisible();
  });

  test("reutiliza malhas detalhadas de iluminação, painel, HVAC e limpadores", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const preview = page.getByTestId("part-preview-3d");
    await page
      .locator('[data-testid="part-card"][data-part-id="part.lighting.headlights"]')
      .click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Faróis dianteiros/,
    );
    await expect(preview.locator("canvas")).toBeVisible();

    await page
      .locator('[data-testid="part-card"][data-part-id="part.instrumentation.cluster"]')
      .click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Painel de instrumentos/,
    );

    await page.locator('[data-testid="part-card"][data-part-id="part.wipers.wiper-motor"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Motor do limpador/,
    );

    await page
      .locator('[data-testid="part-card"][data-part-id="part.ignition.alternator"]')
      .click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Alternador/);
    await expect(preview.locator("canvas")).toBeVisible();
  });

  test("cobre as últimas peças de cabine, conforto e carroceria", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const preview = page.getByTestId("part-preview-3d");
    await page.locator('[data-testid="part-card"][data-part-id="part.body.doors-hatch"]').click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Portas e tampa traseira/,
    );
    await expect(preview.locator("canvas")).toBeVisible();

    await page.locator('[data-testid="part-card"][data-part-id="part.cabin.front-seats"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Bancos dianteiros/,
    );

    await page.locator('[data-testid="part-card"][data-part-id="part.comfort.speakers"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute("aria-label", /Modelo 3D interativo de Alto-falantes/);

    await page.locator('[data-testid="part-card"][data-part-id="part.cabin.seat-belts"]').click();
    await expect(preview).toHaveAttribute("data-preview-kind", "underbody-part");
    await expect(preview).toHaveAttribute(
      "aria-label",
      /Modelo 3D interativo de Cintos de segurança/,
    );
    await expect(preview.locator("canvas")).toBeVisible();
  });
});

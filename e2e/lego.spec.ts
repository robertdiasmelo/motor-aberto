import { expect, test } from "@playwright/test";

test.describe("modelo Lego", () => {
  test("ficha explica quantidade e conexões mecânicas", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.engine.head-bolts"]').click();

    await expect(page.getByRole("heading", { name: "Parafusos do cabeçote" })).toBeVisible();
    await expect(page.getByText("10 unidades", { exact: true })).toBeVisible();

    const detail = page.getByRole("complementary", { name: "Detalhes de Parafusos do cabeçote" });
    await detail.getByRole("tab", { name: "No carro" }).click();
    const connections = page.getByTestId("part-connections");
    await expect(connections).toContainText("Fixa");
    await expect(connections).toContainText("Cabeçote");
    await expect(connections).toContainText("Bloco do motor");
  });

  test("foco de sistema isola e enquadra a câmera no conjunto", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    const shell = page.getByTestId("viewer-shell");

    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();
    const overview = await page.evaluate(
      () => window.__motorAberto?.getState().cameraPosition ?? null,
    );

    const cooling = page.locator('[data-testid="vehicle-system-chip"][data-system-id="cooling"]');
    await cooling.click();
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toEqual(overview);
    await expect(page.locator(".vehicle-system-info h2")).toHaveText("Arrefecimento");

    await cooling.click();
    await expect(shell).toHaveAttribute("data-selected-system", "");
  });

  test("carro completo destaca sistemas e abre o motor detalhado", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();

    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(page.getByTestId("vehicle-system-chip")).toHaveCount(18);
    await expect(page.getByLabel("Explodir o motor")).toHaveCount(0);
    await expect(page.getByLabel("Explodir carro")).toBeVisible();

    await page.getByLabel("Explodir carro").press("End");
    await expect(shell).toHaveAttribute("data-explode", "100");
    await page.getByLabel("Explodir carro").press("Home");
    await expect(shell).toHaveAttribute("data-explode", "0");

    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="cooling"]').click();
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    const systemInfo = page.locator(".vehicle-system-info");
    await expect(systemInfo.getByRole("heading", { name: "Arrefecimento" })).toBeVisible();
    await expect(systemInfo).toContainText("Radiador");

    await page.getByRole("button", { name: "Traseira", exact: true }).click();
    await expect(shell).toHaveAttribute("data-camera", "rear");

    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="engine"]').click();
    await expect(shell).toHaveAttribute("data-selected-system", "engine");
    await page.getByRole("button", { name: "Abrir motor detalhado" }).click();

    await expect(shell).toHaveAttribute("data-scene", "system");
    await expect(page.getByTestId("viewer-part-chip")).toHaveCount(25);
    await expect(page.getByLabel("Explodir o motor")).toBeVisible();
  });
});

test.describe("sub-explosão de subconjuntos", () => {
  test("separa freios e suspensão e troca os sub-rótulos pelo sistema selecionado", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();
    await page.getByLabel("Explodir carro").press("End");

    const subLabels = page.locator(".viewer-label--sub");
    await expect(subLabels).toHaveCount(0);

    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="suspension"]').click();
    await expect(subLabels).toHaveCount(4, { timeout: 20_000 });
    await expect(
      page.locator(".viewer-label--sub", { hasText: "Suspensão dianteira" }),
    ).toBeVisible();
    await expect(page.locator(".viewer-label--sub", { hasText: "Eixo traseiro" })).toBeVisible();

    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="brakes"]').click();
    await expect(subLabels).toHaveCount(4, { timeout: 20_000 });
    await expect(
      page.locator(".viewer-label--sub", { hasText: "Freios dianteiros" }),
    ).toBeVisible();
    await expect(
      page.locator(".viewer-label--sub", { hasText: "Tambores traseiros" }),
    ).toBeVisible();
  });
});

test.describe("rótulos da vista explodida", () => {
  test("cabem no canvas e não se sobrepõem", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();
    await page.getByLabel("Explodir carro").press("End");
    await expect(page.locator(".viewer-label")).toHaveCount(18, { timeout: 20_000 });
    await page.waitForTimeout(900);

    const layout = await page.evaluate(() => {
      const canvas = document
        .querySelector('[data-testid="viewer-canvas"]')
        ?.getBoundingClientRect();
      const labels = [...document.querySelectorAll(".viewer-label")].map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          text: el.textContent ?? "",
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        };
      });
      return { canvas, labels };
    });

    expect(layout.canvas).toBeTruthy();
    const canvas = layout.canvas;
    if (!canvas) {
      return;
    }
    for (const label of layout.labels) {
      expect(label.left, `${label.text} à esquerda`).toBeGreaterThanOrEqual(canvas.left - 1);
      expect(label.right, `${label.text} à direita`).toBeLessThanOrEqual(canvas.right + 1);
      expect(label.top, `${label.text} acima`).toBeGreaterThanOrEqual(canvas.top - 1);
      expect(label.bottom, `${label.text} abaixo`).toBeLessThanOrEqual(canvas.bottom + 1);
    }
    for (let i = 0; i < layout.labels.length; i += 1) {
      const a = layout.labels[i];
      if (!a) {
        continue;
      }
      for (let j = i + 1; j < layout.labels.length; j += 1) {
        const b = layout.labels[j];
        if (!b) {
          continue;
        }
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        expect(overlapX > 1 && overlapY > 1, `${a.text} x ${b.text}`).toBe(false);
      }
    }
  });

  test("oculta os nomes na vista explodida sem perder a seleção dos sistemas", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();

    const shell = page.getByTestId("viewer-shell");
    const hideNames = page.getByRole("button", { name: "Ocultar nomes", exact: true });
    await expect(hideNames).toHaveCount(0);

    await page.getByLabel("Explodir carro").press("End");
    await expect(page.locator(".viewer-label")).toHaveCount(18, { timeout: 20_000 });
    await expect(hideNames).toBeVisible();
    await expect(hideNames).toHaveAttribute("aria-pressed", "false");
    await expect(shell).toHaveAttribute("data-exploded-labels", "true");

    await hideNames.click();
    await expect(hideNames).toHaveAttribute("aria-pressed", "true");
    await expect(shell).toHaveAttribute("data-exploded-labels", "false");
    await expect(page.locator(".viewer-label")).toHaveCount(0);

    const cooling = page.locator('[data-testid="vehicle-system-chip"][data-system-id="cooling"]');
    await cooling.click();
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    await expect(page.locator(".viewer-label")).toHaveCount(0);
    await cooling.click();
    await expect(shell).toHaveAttribute("data-selected-system", "");

    await hideNames.click();
    await expect(hideNames).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".viewer-label")).toHaveCount(18, { timeout: 20_000 });

    await page.getByLabel("Explodir carro").press("Home");
    await expect(hideNames).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Rótulos", exact: true })).toBeVisible();
  });
});

test.describe("catálogo expandido no 3D", () => {
  test("abre o sistema de arrefecimento em foco no carro completo", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();
    const open3D = page.getByRole("button", { name: "Ver sistema no 3D" });
    await expect(open3D).toBeVisible();
    await open3D.click();

    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    await expect(page.locator(".vehicle-system-info h2")).toHaveText("Arrefecimento");
  });
});

test.describe("modelo Lego mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("seleciona um sistema no carro sem rolagem horizontal", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="suspension"]').click();

    await expect(page.getByTestId("viewer-shell")).toHaveAttribute(
      "data-selected-system",
      "suspension",
    );
    await expect(page.locator(".vehicle-system-info")).toContainText("Suspensão e direção");

    await page.getByLabel("Explodir carro").press("End");
    await expect(page.getByTestId("viewer-shell")).toHaveAttribute("data-explode", "100");

    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

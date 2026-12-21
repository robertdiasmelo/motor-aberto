import { expect, test } from "@playwright/test";

test.describe("ajuda", () => {
  test("abre a ajuda rápida e fecha pelo botão principal", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();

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
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();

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
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();
    await expect(dialog.getByRole("checkbox", { name: /Sons de acerto/ })).not.toBeChecked();
    await expect(dialog.getByRole("checkbox", { name: /Vibração nos acertos/ })).not.toBeChecked();
  });

  test("preferência de qualidade do 3D fica salva e vale para o viewer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();

    const dialog = page.getByRole("dialog", { name: "Como usar o Motor Aberto" });
    const auto = dialog.getByRole("radio", { name: /Automático/ });
    const low = dialog.getByRole("radio", { name: /Econômica/ });
    const high = dialog.getByRole("radio", { name: /Alta qualidade/ });
    await expect(auto).toBeChecked();

    await low.check();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:viewer-v1")))
      .toBe('"low"');
    await page.getByRole("button", { name: "Entendi" }).click();
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().qualityPreference))
      .toBe("low");

    await page.reload();
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();
    await expect(dialog.getByRole("radio", { name: /Econômica/ })).toBeChecked();
    await high.check();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:viewer-v1")))
      .toBe('"high"');
    await page.getByRole("button", { name: "Entendi" }).click();
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toHaveAttribute(
      "data-quality-preference",
      "high",
    );
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().qualityPreference))
      .toBe("high");
  });

  test("painel de desempenho mostra resolução e metadados do viewer 3D", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();

    await page.getByRole("button", { name: "Ajuda", exact: true }).click();
    const perf = page
      .getByRole("dialog", { name: "Como usar o Motor Aberto" })
      .getByTestId("viewer-perf");
    await expect(perf).toBeVisible();
    await expect(perf).toContainText("Perfil efetivo");
    await expect(perf).toContainText("Resolução interna");
    await expect(perf).toContainText("Densidade de pixels");
    await expect(perf).toContainText(/\d+ × \d+/);
  });

  test("preferência de qualidade também vale para a prévia 3D da peça", async ({ page }) => {
    await page.goto("/?peca=part.engine.crankcase");
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    const preview = page.getByTestId("part-preview-3d");
    await expect(preview).toHaveAttribute("data-preview-tier", "high");

    await page.getByRole("button", { name: "Ajuda", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Como usar o Motor Aberto" })
      .getByRole("radio", { name: /Econômica/ })
      .check();
    await page.getByRole("button", { name: "Entendi" }).click();
    await expect(preview).toHaveAttribute("data-preview-tier", "low");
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

  test("navegação inferior usa rótulos curtos sem colisão no celular", async ({ page }) => {
    await page.goto("/");
    const tabs = page.locator(".mode-tabs button");
    await expect(tabs).toHaveCount(6);
    const layout = await tabs.evaluateAll((buttons) =>
      buttons.map((button) => {
        const rect = button.getBoundingClientRect();
        const short = button.querySelector(".mode-tabs__label--short");
        const full = button.querySelector(".mode-tabs__label--full");
        const shortRect = short?.getBoundingClientRect();
        return {
          label: button.getAttribute("aria-label"),
          text: short?.textContent ?? "",
          inside: Boolean(
            shortRect && shortRect.left >= rect.left - 0.5 && shortRect.right <= rect.right + 0.5,
          ),
          fullDisplay: full ? getComputedStyle(full).display : "",
        };
      }),
    );
    expect(layout.map((entry) => entry.label)).toEqual([
      "Catálogo",
      "Trilha",
      "Vista 3D",
      "Guias — Procedimentos",
      "Diag — Diagnóstico",
      "Quiz",
    ]);
    expect(layout.map((entry) => entry.text)).toEqual([
      "Catálogo",
      "Trilha",
      "Vista 3D",
      "Guias",
      "Diag",
      "Quiz",
    ]);
    for (const entry of layout) {
      expect(entry.inside, entry.label ?? "").toBe(true);
      expect(entry.fullDisplay).toBe("none");
    }
    await expect(page.locator(".brand__subtitle")).toBeHidden();
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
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

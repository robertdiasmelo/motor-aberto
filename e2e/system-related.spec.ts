import { expect, test } from "@playwright/test";

test.describe("sistema 3D ligado ao catálogo", () => {
  test("mostra peças, procedimento e diagnóstico do sistema selecionado", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    await page.locator('[data-testid="vehicle-system-chip"][data-system-id="cooling"]').click();

    const parts = page.getByTestId("vehicle-system-parts");
    await expect(parts).toBeVisible();
    await expect(parts.getByRole("button")).toHaveCount(9);
    await expect(
      page
        .getByTestId("vehicle-system-procedures")
        .getByRole("button", { name: "Verificar e completar o fluido de arrefecimento" }),
    ).toBeVisible();
    await expect(
      page
        .getByTestId("vehicle-system-diagnostics")
        .getByRole("button", { name: "Motor superaquece" }),
    ).toBeVisible();

    await parts.getByRole("button", { name: "Radiador", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Catálogo" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Radiador", exact: true }),
    ).toBeVisible();
  });

  test("modela e relaciona os sete sistemas auxiliares no carro completo", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await page.getByRole("button", { name: "Carro completo" }).click();
    const shell = page.getByTestId("viewer-shell");

    const systems = [
      {
        id: "electrical",
        title: "Elétrica, partida e carga",
        parts: 8,
        procedure: "Verificar bateria, terminais e carga do alternador",
        diagnostic: "Bateria não carrega",
      },
      {
        id: "lighting",
        title: "Iluminação e sinalização",
        parts: 9,
        procedure: "Revisar iluminação e sinalização",
        diagnostic: "Farol ou lanterna não acende",
      },
      {
        id: "instrumentation",
        title: "Painel e instrumentação",
        parts: 4,
        procedure: "Conferir painel e luzes de aviso",
        diagnostic: "Painel apagado ou mostradores falhando",
      },
      {
        id: "hvac",
        title: "Ventilação e aquecimento",
        parts: 5,
        procedure: "Testar ventilação, aquecimento e desembaçamento",
        diagnostic: "Sem ventilação, ar frio ou aquecimento fraco",
      },
      {
        id: "wipers",
        title: "Limpadores e lavador",
        parts: 7,
        procedure: "Inspecionar e trocar palhetas do limpador",
        diagnostic: "Limpador ou lavador não funciona",
      },
      {
        id: "cabin",
        title: "Cabine, segurança e acabamento",
        parts: 5,
        procedure: "Inspecionar cintos e fixações dos bancos",
        diagnostic: "Cinto travado ou banco solto",
      },
      {
        id: "comfort",
        title: "Travas, vidros, retrovisores e áudio",
        parts: 7,
        procedure: "Verificar travas, vidros, retrovisores e áudio",
        diagnostic: "Porta, vidro, retrovisor ou rádio com problema",
      },
    ];

    for (const system of systems) {
      const chip = page.locator(
        `[data-testid="vehicle-system-chip"][data-system-id="${system.id}"]`,
      );
      await chip.click();
      await expect(shell).toHaveAttribute("data-selected-system", system.id);
      await expect(page.locator(".vehicle-system-info h2")).toHaveText(system.title);
      await expect(page.getByTestId("vehicle-system-parts").getByRole("button")).toHaveCount(
        system.parts,
      );
      await expect(page.getByTestId("vehicle-system-procedures")).toContainText(system.procedure);
      await expect(page.getByTestId("vehicle-system-diagnostics")).toContainText(system.diagnostic);
      await chip.click();
      await expect(shell).toHaveAttribute("data-selected-system", "");
    }

    const fuelChip = page.locator('[data-testid="vehicle-system-chip"][data-system-id="fuel"]');
    await fuelChip.click();
    await expect(page.getByTestId("vehicle-system-parts").getByRole("button")).toHaveCount(6);
    await expect(page.getByTestId("vehicle-system-procedures")).toContainText(
      "Inspecionar alimentação e escape",
    );
    await expect(page.getByTestId("vehicle-system-diagnostics")).toContainText(
      "Cheiro de combustível ou vazamento",
    );
    await fuelChip.click();

    const exhaustChip = page.locator(
      '[data-testid="vehicle-system-chip"][data-system-id="exhaust"]',
    );
    await exhaustChip.click();
    await expect(page.getByTestId("vehicle-system-parts").getByRole("button")).toHaveCount(4);
    await expect(page.getByTestId("vehicle-system-diagnostics")).toContainText(
      "Cheiro de combustível ou vazamento",
    );
    await exhaustChip.click();
  });
});

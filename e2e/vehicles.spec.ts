import { expect, test } from "@playwright/test";

test.describe("coleção de veículos", () => {
  test("abre o seletor com o Gol ativo e os próximos laboratórios", async ({ page }) => {
    await page.goto("/");

    const switcher = page.getByTestId("vehicle-switcher");
    await expect(switcher).toContainText("Gol CLi");
    await expect(page.locator(".brand__subtitle")).toHaveText("Volkswagen Gol CLi 1995 · AP-1600");

    await switcher.click();
    const sheet = page.getByTestId("vehicle-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("heading", { name: "Escolha o laboratório" })).toBeVisible();

    const active = page.getByTestId("vehicle-option");
    await expect(active).toHaveCount(1);
    await expect(active.first()).toHaveAttribute("data-vehicle-id", "gol-1995-cli-16");
    await expect(active.first()).toContainText("Volkswagen Gol CLi 1995");

    const planned = page.getByTestId("planned-vehicle");
    await expect(planned).toHaveCount(4);
    for (const [id, text] of [
      ["planned-carbureted", "Carburado clássico"],
      ["planned-civic-g10", "Honda Civic G10"],
      ["planned-hybrid", "Híbrido (HEV)"],
      ["planned-electric", "Elétrico (BEV)"],
    ] as const) {
      const item = page.locator(`[data-testid="planned-vehicle"][data-planned-id="${id}"]`);
      await expect(item).toContainText(text);
    }
    await expect(sheet).toContainText("em breve");

    await page.getByRole("button", { name: "Fechar seletor de veículos" }).last().click();
    await expect(sheet).toBeHidden();
  });

  test("aceita link direto do veículo e ignora id desconhecido", async ({ page }) => {
    await page.goto("/?veiculo=gol-1995-cli-16");
    await expect(page.locator(".brand__subtitle")).toContainText("Volkswagen Gol CLi 1995");

    await page.goto("/?veiculo=planned-electric");
    await expect(page.getByTestId("vehicle-switcher")).toContainText("Gol CLi");
    await expect(page.locator(".brand__subtitle")).toContainText("Volkswagen Gol CLi 1995");

    await page.goto("/?veiculo=nao-existe");
    await expect(page.getByTestId("vehicle-switcher")).toContainText("Gol CLi");
  });
});

test.describe("coleção de veículos no celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("seletor de veículo vira folha inferior sem rolagem horizontal", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("vehicle-switcher").click();

    await expect(page.getByTestId("vehicle-sheet")).toBeVisible();
    await expect(page.getByTestId("planned-vehicle")).toHaveCount(4);

    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

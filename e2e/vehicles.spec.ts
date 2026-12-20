import { expect, test } from "@playwright/test";

test.describe("coleção de veículos", () => {
  test("mantém o foco no Gol G2 sem expor o planejamento de novos laboratórios", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator(".brand__subtitle")).toHaveText("Volkswagen Gol CLi 1995 · AP-1600");
    await expect(page.getByTestId("vehicle-switcher")).toHaveCount(0);
    await expect(page.getByTestId("vehicle-sheet")).toHaveCount(0);
    await expect(page.getByTestId("planned-vehicle")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Próximos laboratórios");
    await expect(page.locator("body")).not.toContainText("Honda Civic G10");
    await expect(page.locator("body")).not.toContainText("Carburado clássico");
  });

  test("aceita link direto do veículo e ignora id desconhecido", async ({ page }) => {
    await page.goto("/?veiculo=gol-1995-cli-16");
    await expect(page.locator(".brand__subtitle")).toContainText("Volkswagen Gol CLi 1995");

    await page.goto("/?veiculo=planned-electric");
    await expect(page.locator(".brand__subtitle")).toContainText("Volkswagen Gol CLi 1995");

    await page.goto("/?veiculo=nao-existe");
    await expect(page.locator(".brand__subtitle")).toContainText("Volkswagen Gol CLi 1995");
  });
});

test.describe("coleção de veículos no celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("cabeçalho sem seletor de veículo não cria rolagem horizontal", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(".brand__title")).toBeVisible();
    await expect(page.getByTestId("vehicle-switcher")).toHaveCount(0);

    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });
});

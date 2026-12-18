import { expect, test } from "@playwright/test";

test.describe("acessibilidade", () => {
  test("logo é link para a página inicial e limpa o estado do catálogo", async ({ page }) => {
    await page.goto("/");

    const brand = page.getByRole("link", {
      name: /Motor Aberto.*voltar à página inicial/,
    });
    await expect(brand).toHaveAttribute("href", "/");

    await page.getByLabel("Buscar peça").fill("carter");
    await expect(page.getByLabel("Buscar peça")).toHaveValue("carter");

    await brand.click();

    await expect(page.getByLabel("Buscar peça")).toHaveValue("");
    await expect(page.getByTestId("part-card")).toHaveCount(103);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("tab", { name: "Catálogo" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("link de pular leva o foco para o conteúdo principal", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(103);

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skip).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo-principal")).toBeFocused();
  });

  test("abas navegam com setas do teclado", async ({ page }) => {
    await page.goto("/");

    const catalogTab = page.getByRole("tab", { name: "Catálogo" });
    await catalogTab.focus();
    await page.keyboard.press("ArrowRight");

    const viewerTab = page.getByRole("tab", { name: "Vista 3D" });
    await expect(viewerTab).toHaveAttribute("aria-selected", "true");
    await expect(viewerTab).toBeFocused();
    await expect(page.getByTestId("viewer-shell")).toBeVisible();
  });

  test("fontes da peça viram links externos acessíveis", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.engine.crankcase"]').click();

    const detail = page.getByRole("complementary", { name: "Detalhes de Cárter" });
    const sourceLink = detail.getByRole("link", { name: /Catálogo de Peças Volkswagen Gol G2/ });
    await expect(sourceLink).toBeVisible();
    await expect(sourceLink).toHaveAttribute("target", "_blank");
    await expect(sourceLink).toHaveAttribute("href", /^https:\/\//);
    await expect(sourceLink).toContainText("abre em nova aba");
  });

  test("busca tem botão acessível de limpar e devolve o foco ao campo", async ({ page }) => {
    await page.goto("/");

    const search = page.getByLabel("Buscar peça");
    await search.fill("carter");
    await page.getByRole("button", { name: "Limpar busca" }).click();

    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
  });

  test("diálogo de ajuda prende o foco e devolve ao abrir/fechar", async ({ page }) => {
    await page.goto("/");

    const help = page.getByRole("button", { name: "Ajuda" });
    await help.click();

    const dialog = page.getByRole("dialog", { name: "Como usar o Motor Aberto" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Fechar ajuda" })).toBeFocused();
    await expect(page.locator(".header")).toHaveAttribute("inert", "");

    for (let index = 0; index < 10; index += 1) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => {
        const sheet = document.getElementById("help-sheet");
        return Boolean(sheet && document.activeElement && sheet.contains(document.activeElement));
      });
      expect(inside).toBe(true);
    }

    await dialog.getByRole("button", { name: "Entendi" }).click();
    await expect(dialog).toBeHidden();
    await expect(help).toBeFocused();
    await expect(page.locator(".header")).not.toHaveAttribute("inert", "");
  });

  test("seletor de veículo prende o foco e fecha com Esc devolvendo ao botão", async ({ page }) => {
    await page.goto("/");

    const switcher = page.getByTestId("vehicle-switcher");
    await switcher.click();
    const sheet = page.getByTestId("vehicle-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Fechar seletor de veículos" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(switcher).toBeFocused();
  });
});

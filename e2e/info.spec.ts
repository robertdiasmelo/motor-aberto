import { expect, test } from "@playwright/test";

test.describe("sobre, privacidade e créditos", () => {
  test("abre cada seção pelo rodapé, prende o foco e fecha com Esc", async ({ page }) => {
    await page.goto("/");

    for (const [buttonName, title, snippet] of [
      ["Sobre", "Um laboratório aberto de mecânica", "Gol CLi 1.6 1995"],
      ["Privacidade", "Seus dados ficam neste aparelho", "localStorage"],
      ["Créditos e licenças", "Quem fez e o que pode reusar", "Creative Commons"],
    ] as const) {
      const trigger = page.getByRole("button", { name: buttonName, exact: true });
      await trigger.click();

      const dialog = page.getByTestId("info-sheet");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("heading", { name: title })).toBeVisible();
      await expect(dialog).toContainText(snippet);
      await expect(dialog.getByRole("button", { name: /Fechar/ })).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  });

  test("créditos exibem atribuição CC BY do modelo do carro", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Créditos e licenças" }).click();

    const dialog = page.getByTestId("info-sheet");
    const sketchfab = dialog.getByRole("link", { name: /2000 Volkswagen Gol no Sketchfab/ });
    await expect(sketchfab).toHaveAttribute(
      "href",
      "https://sketchfab.com/3d-models/2000-volkswagen-gol-3cea48f13077441d9102f3ed39d0fd03",
    );
    await expect(sketchfab).toHaveAttribute("target", "_blank");
    await expect(
      dialog.getByRole("link", { name: /Creative Commons Attribution 4.0/ }),
    ).toBeVisible();
    await expect(dialog).toContainText("SIL Open Font License 1.1");
  });
});

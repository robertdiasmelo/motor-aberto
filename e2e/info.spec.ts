import { readFileSync } from "node:fs";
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

  test("exporta, importa e apaga o progresso local sem tocar em outras chaves", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("motor-aberto:quiz-best", "7");
      localStorage.setItem(
        "motor-aberto:gol-1995-cli-16:completed-procedures",
        JSON.stringify(["proc.engine.valve-cover-gasket"]),
      );
      localStorage.setItem("outro-app:dado", "preservar");
    });

    await page.getByRole("button", { name: "Privacidade", exact: true }).click();
    let sheet = page.getByTestId("info-sheet");

    const downloadPromise = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Exportar progresso" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("motor-aberto-progresso.json");
    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    const backup = JSON.parse(readFileSync(filePath ?? "", "utf8"));
    expect(backup.app).toBe("motor-aberto");
    expect(backup.entries["motor-aberto:quiz-best"]).toBe("7");
    expect(backup.entries["outro-app:dado"]).toBeUndefined();

    await sheet.locator('input[type="file"]').setInputFiles({
      name: "invalido.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"app":"outro"}'),
    });
    await expect(sheet.getByRole("alert")).toContainText("não parece ser um backup");

    const reloadAfterImport = page.waitForEvent("load");
    await sheet.locator('input[type="file"]').setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        JSON.stringify({
          app: "motor-aberto",
          version: 1,
          exportedAt: new Date().toISOString(),
          entries: { "motor-aberto:quiz-best": "10" },
        }),
      ),
    });
    await expect(sheet.getByRole("status")).toContainText("Progresso importado");
    await reloadAfterImport;
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:quiz-best")))
      .toBe("10");
    expect(await page.evaluate(() => localStorage.getItem("outro-app:dado"))).toBe("preservar");

    await page.getByRole("button", { name: "Privacidade", exact: true }).click();
    sheet = page.getByTestId("info-sheet");
    await sheet.getByRole("button", { name: "Apagar meu progresso" }).click();
    await expect(
      sheet.getByRole("group", { name: "Confirmar exclusão do progresso" }),
    ).toBeVisible();
    const reloadAfterClear = page.waitForEvent("load");
    await sheet.getByRole("button", { name: "Apagar tudo" }).click();
    await reloadAfterClear;
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:quiz-best")))
      .toBeNull();
    expect(await page.evaluate(() => localStorage.getItem("outro-app:dado"))).toBe("preservar");
  });

  test("registra erro local e monta relato por e-mail sem envio automático", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);

    await page.evaluate(() => {
      window.dispatchEvent(
        new ErrorEvent("error", {
          message: "Falha de teste",
          error: new Error("Falha de teste"),
        }),
      );
    });
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("motor-aberto:diagnostics-v1")))
      .toContain("Falha de teste");

    await page.getByRole("button", { name: "Sobre", exact: true }).click();
    const report = page.getByRole("link", { name: "Relatar um problema técnico" });
    const href = await report.getAttribute("href");
    expect(href).toMatch(/^mailto:crobertdmelo\+motoraberto@gmail\.com\?subject=/);
    const body = decodeURIComponent(href?.split("&body=")[1] ?? "");
    expect(body).toContain("Falha de teste");
    expect(body).toContain("Descreva o que aconteceu");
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

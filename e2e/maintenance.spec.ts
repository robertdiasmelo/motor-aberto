import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.describe("diário de manutenção", () => {
  test("registra, persiste após recarregar e remove entradas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("button", { name: "Diário de manutenção" }).click();

    const sheet = page.getByTestId("maintenance-sheet");
    await expect(sheet).toBeVisible();
    await sheet.getByRole("button", { name: "Registrar no diário" }).click();
    await expect(sheet.getByRole("alert")).toContainText("procedimento ou uma observação");

    await sheet.getByLabel("Quilometragem (opcional)").fill("125500");
    await sheet
      .getByLabel("Procedimento relacionado (opcional)")
      .selectOption("proc.engine.oil-change");
    await sheet.getByLabel("Observação (opcional)").fill("Óleo 15W-40 e filtro trocados.");
    await sheet.getByRole("button", { name: "Registrar no diário" }).click();

    const entry = sheet.getByTestId("maintenance-entry");
    await expect(entry).toHaveCount(1);
    await expect(entry).toContainText("125.500 km");
    await expect(entry).toContainText("Trocar o óleo e o filtro de óleo");
    await expect(entry).toContainText("Óleo 15W-40 e filtro trocados.");
    await expect(sheet.getByTestId("oil-change-hint")).toContainText("125.500 km");
    await expect(sheet.getByTestId("oil-change-hint")).toContainText("135.500 km");

    const downloadPromise = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Baixar CSV" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("motor-aberto-diario-manutencao.csv");
    const filePath = await download.path();
    const csv = readFileSync(filePath ?? "", "utf8");
    expect(csv).toContain('"Procedimento"');
    expect(csv).toContain("125500");
    expect(csv).toContain("Trocar o óleo e o filtro de óleo");

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.reload();
    await page.getByRole("button", { name: "Diário de manutenção" }).click();
    await expect(page.getByTestId("maintenance-entry")).toContainText("125.500 km");

    await page.getByRole("button", { name: /Remover registro/ }).click();
    await expect(page.getByTestId("maintenance-entry")).toHaveCount(0);
    await expect(page.getByText("Nenhum registro ainda.")).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";

test.describe("diagnóstico rápido", () => {
  test("lista sintomas e mostra verificações ordenadas com conclusão", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page.getByRole("tab", { name: "Diagnóstico" }).click();

    await expect(page.getByTestId("diagnostic-card")).toHaveCount(34);
    const detail = page.getByTestId("diagnostic-detail");
    await expect(detail.getByRole("heading", { name: "Motor superaquece" })).toBeVisible();
    await expect(detail.getByTestId("diagnostic-check")).toHaveCount(7);
    await expect(detail).toContainText("40% aditivo VW N-052.774-A060");
    await expect(detail).toContainText("Conclusão");
    const progress = page.getByTestId("diagnostic-progress");
    await expect(progress).toContainText("0/7 verificações concluídas");
    await detail.locator('.diagnostic-check input[type="checkbox"]').first().check();
    await expect(progress).toContainText("1/7 verificações concluídas");
    await progress.getByRole("button", { name: "Limpar verificações" }).click();
    await expect(progress).toContainText("0/7 verificações concluídas");

    await page
      .locator(
        '[data-testid="diagnostic-card"][data-diagnostic-id="diag.lubrication.oil-pressure"]',
      )
      .click();
    await expect(
      detail.getByRole("heading", { name: "Luz de pressão de óleo acesa" }),
    ).toBeVisible();
    await expect(detail.getByTestId("diagnostic-check")).toHaveCount(5);
    await expect(detail).toContainText("2,0 bar a 2000 rpm");
  });

  test("liga peça, diagnóstico e procedimento relacionados", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});
    await page
      .locator('[data-testid="part-card"][data-part-id="part.cooling.coolant-reservoir"]')
      .click();
    const detail = page.locator("aside.detail--part");
    await expect(detail.getByRole("heading", { name: "Reservatório de expansão" })).toBeVisible();
    await detail.getByRole("tab", { name: "No carro" }).click();
    await detail.getByRole("button", { name: "Motor superaquece" }).click();
    await expect(
      page.getByTestId("diagnostic-detail").getByRole("heading", { name: "Motor superaquece" }),
    ).toBeVisible();

    await page
      .getByTestId("diagnostic-detail")
      .getByRole("button", { name: "Reservatório de expansão" })
      .first()
      .click();
    await expect(detail.getByRole("heading", { name: "Reservatório de expansão" })).toBeVisible();
    await detail.getByRole("tab", { name: "No carro" }).click();
    await detail
      .getByRole("button", { name: "Verificar e completar o fluido de arrefecimento" })
      .click();
    await expect(page.getByTestId("procedure-player")).toBeVisible();
    await expect(page.getByTestId("procedure-player")).toContainText(
      "Verificar e completar o fluido de arrefecimento",
    );
  });

  test("abre o simulador de compressão em diagnóstico relacionado e avalia leituras", async ({
    page,
  }) => {
    await page.goto("/?aba=diagnostico&diagnostico=diag.engine.oil-smoke");
    const sim = page.getByTestId("compression-sim");
    await expect(sim).toBeVisible();
    await expect(sim).toContainText("Referência: 9–12 bar");

    for (const [cylinder, value] of [
      ["1", "11"],
      ["2", "11,2"],
      ["3", "10,8"],
      ["4", "11,1"],
    ] as const) {
      await sim.getByLabel(`Cilindro ${cylinder} (bar)`).fill(value);
    }
    await sim.getByRole("button", { name: "Avaliar leituras" }).click();
    await expect(sim.getByTestId("compression-result")).toContainText(
      "Dentro da faixa de referência",
    );

    await sim.getByLabel("Cilindro 2 (bar)").fill("6");
    await sim.getByRole("button", { name: "Avaliar leituras" }).click();
    await expect(sim.getByTestId("compression-result")).toContainText(
      "Compressão abaixo do mínimo",
    );
    await expect(sim.getByTestId("compression-result")).toContainText(
      "abaixo do mínimo de 7,5 bar",
    );

    await sim.getByLabel("Cilindro 1 (bar)").fill("");
    await sim.getByRole("button", { name: "Avaliar leituras" }).click();
    await expect(sim.getByTestId("compression-result")).toContainText(
      "Leituras incompletas ou inválidas",
    );
  });
});

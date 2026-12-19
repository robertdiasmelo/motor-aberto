import { expect, test } from "@playwright/test";

test.describe("ficha em camadas e dados de oficina", () => {
  test("piloto do radiador mostra fatos, insumos e kits na camada Oficina", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();

    const detail = page.getByRole("complementary", { name: "Detalhes de Radiador" });
    await expect(detail.getByRole("tab", { name: "Entender" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(detail.getByTestId("part-friendly")).toContainText("colmeia");

    await detail.getByRole("tab", { name: "No carro" }).click();
    await expect(detail.getByRole("heading", { name: "Onde fica" })).toBeVisible();
    await expect(detail.getByTestId("part-connections")).toContainText("Mangueiras do radiador");

    await detail.getByRole("tab", { name: "Oficina" }).click();
    const workshop = detail.getByTestId("part-technical-details");
    await expect(workshop.getByRole("heading", { name: "Dados técnicos" })).toBeVisible();
    await expect(
      workshop.getByText("Parafusos de fixação do radiador", { exact: true }),
    ).toBeVisible();
    await expect(workshop.locator(".fact-table").getByText("10 Nm", { exact: true })).toBeVisible();
    await expect(
      workshop.getByRole("heading", { name: "Insumos e capacidades do sistema" }),
    ).toBeVisible();
    await expect(workshop).toContainText("VW N-052.774-A060");
    await expect(workshop.getByRole("heading", { name: "Kits e micro-peças" })).toBeVisible();
    await expect(workshop).toContainText("Buchas, coxins e fixação do radiador");
  });

  test("modo Oficina fica salvo no aparelho e abre a camada Oficina", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();

    const detail = page.getByRole("complementary", { name: "Detalhes de Radiador" });
    await detail.getByRole("button", { name: "Oficina", exact: true }).click();
    await expect(detail.getByTestId("part-technical-details")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => localStorage.getItem("motor-aberto:gol-1995-cli-16:detail-density")),
      )
      .toBe("workshop");

    await page.reload();
    await page.locator('[data-testid="part-card"][data-part-id="part.cooling.radiator"]').click();
    const reloaded = page.getByRole("complementary", { name: "Detalhes de Radiador" });
    await expect(reloaded.getByTestId("part-technical-details")).toBeVisible();
    await expect(reloaded.getByRole("tab", { name: "Oficina" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("busca agrupada encontra micro-peças e medidas do piloto", async ({ page }) => {
    await page.goto("/");
    const search = page.getByLabel("Buscar peça");
    await search.fill("10 Nm");

    const related = page.getByTestId("search-related");
    await expect(related.getByRole("heading", { name: "Medidas e torques" })).toBeVisible();
    await related.getByRole("button", { name: /Parafusos de fixação do radiador/ }).click();

    const detail = page.getByRole("complementary", { name: "Detalhes de Radiador" });
    await expect(detail.getByRole("tab", { name: "Oficina" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("novas fichas de Arrefecimento abrem com fatos e fontes", async ({ page }) => {
    await page.goto("/");
    for (const [partId, name, expected] of [
      ["part.cooling.fan-switch", "Interruptor térmico da ventoinha (cebolinha)", "547 959 481"],
      [
        "part.cooling.coolant-temp-sensor",
        "Sensor de temperatura do líquido de arrefecimento",
        "027 919 501 1",
      ],
      ["part.cooling.radiator-cap", "Tampa do radiador", "1,20–1,35"],
      ["part.engine.air-filter", "Filtro de ar (elemento)", "551 129 620"],
    ] as const) {
      await page.locator(`[data-testid="part-card"][data-part-id="${partId}"]`).click();
      const detail = page.getByRole("complementary", { name: `Detalhes de ${name}` });
      await expect(detail).toBeVisible();
      await detail.getByRole("tab", { name: "Oficina" }).click();
      await expect(detail.getByTestId("part-technical-details")).toContainText(expected);
    }
  });
});

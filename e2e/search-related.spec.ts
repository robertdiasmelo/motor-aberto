import { expect, test } from "@playwright/test";

test.describe("busca em procedimentos e diagnósticos", () => {
  test("encontra e abre diagnóstico e procedimento pela busca", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Pular tour" })
      .click()
      .catch(() => {});

    const search = page.getByLabel("Buscar peça");
    await search.fill("superaquece");
    const related = page.getByTestId("search-related");
    await expect(related.getByRole("button", { name: "Motor superaquece" })).toBeVisible();
    await related.getByRole("button", { name: "Motor superaquece" }).click();
    await expect(page.getByRole("tab", { name: "Diagnóstico" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.getByTestId("diagnostic-detail").getByRole("heading", { name: "Motor superaquece" }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Catálogo" }).click();
    await search.fill("óleo");
    await expect(
      page.getByTestId("search-related").getByRole("button", {
        name: "Trocar o óleo e o filtro de óleo",
      }),
    ).toBeVisible();
    await page
      .getByTestId("search-related")
      .getByRole("button", { name: "Trocar o óleo e o filtro de óleo" })
      .click();
    await expect(page.getByTestId("procedure-player")).toContainText(
      "Trocar o óleo e o filtro de óleo",
    );
  });
});

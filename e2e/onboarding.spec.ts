import { expect, test } from "@playwright/test";

test.describe("onboarding guiado", () => {
  test("primeira visita mostra etapas com ilustrações e prática, e salva a conclusão", async ({
    page,
  }) => {
    await page.goto("/");

    const tour = page.getByTestId("onboarding-tour");
    await expect(tour).toBeVisible();
    await expect(tour).toHaveAttribute("data-step", "1");
    await expect(tour.getByText("Tour guiado · etapa 1 de 3")).toBeVisible();
    await expect(tour.getByRole("img", { name: /cartões de peças/ })).toBeVisible();

    await tour.getByRole("button", { name: "Próximo" }).click();
    await expect(tour).toHaveAttribute("data-step", "2");
    await expect(tour.getByRole("heading", { name: "Veja a peça no 3D" })).toBeVisible();
    await expect(tour.getByRole("img", { name: /vista explodida/ })).toBeVisible();

    await tour.getByRole("button", { name: "Próximo" }).click();
    await expect(tour).toHaveAttribute("data-step", "3");
    await expect(tour.getByRole("heading", { name: "Pratique com procedimentos" })).toBeVisible();
    await expect(tour.getByRole("img", { name: /roteiro de procedimento/ })).toBeVisible();

    await tour.getByRole("button", { name: "Concluir tour" }).click();
    await expect(tour).toBeHidden();
    await expect(
      page.getByRole("heading", { name: "Entenda a mecânica sem complicação" }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("onboarding-tour")).toBeHidden();
    await expect(
      page.getByRole("heading", { name: "Entenda a mecânica sem complicação" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Rever tutorial" }).click();
    await expect(page.getByTestId("onboarding-tour")).toHaveAttribute("data-step", "1");
  });

  test("prática da primeira etapa abre uma peça de exemplo e permite pular o tour", async ({
    page,
  }) => {
    await page.goto("/");

    const tour = page.getByTestId("onboarding-tour");
    await tour.getByRole("button", { name: "Abrir uma peça de exemplo" }).click();

    await expect(page.getByRole("heading", { name: "Cárter" })).toBeVisible();
    await expect(page.locator('[data-testid="part-card"][aria-pressed="true"]')).toHaveAttribute(
      "data-part-id",
      "part.engine.crankcase",
    );

    await tour.getByRole("button", { name: "Pular tour" }).click();
    await expect(tour).toBeHidden();
    await page.reload();
    await expect(page.getByTestId("onboarding-tour")).toBeHidden();
  });

  test("no celular o tour vira coluna única sem rolagem horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const tour = page.getByTestId("onboarding-tour");
    await expect(tour).toBeVisible();
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });
});

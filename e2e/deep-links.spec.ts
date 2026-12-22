import { expect, test } from "@playwright/test";
import { answerStepDecisions } from "./procedure-fixtures";

test.describe("deep links", () => {
  test("abre aba, peça e sistema direto pela URL", async ({ page }) => {
    await page.goto("/?aba=diagnostico");
    await expect(page.getByTestId("progress-panel")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Diagnóstico" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.getByTestId("diagnostic-detail").getByRole("heading", { name: "Motor superaquece" }),
    ).toBeVisible();

    await page.goto("/?aba=3d&sistema=cooling");
    const shell = page.getByTestId("viewer-shell");
    await expect(shell).toHaveAttribute("data-scene", "vehicle");
    await expect(shell).toHaveAttribute("data-selected-system", "cooling");
    await expect(page.getByRole("tab", { name: "Vista 3D" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await page.goto("/?peca=part.cooling.coolant-reservoir");
    await expect(
      page.locator("aside.detail--part").getByRole("heading", { name: "Reservatório de expansão" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/peca=part\.cooling\.coolant-reservoir/);

    await page.goto("/?aba=trilha");
    await expect(page.getByRole("tab", { name: "Trilha" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("guided-path")).toBeVisible();
  });

  test("abre e sincroniza procedimento com etapa, diagnóstico e etapa da trilha", async ({
    page,
  }) => {
    await page.goto("/?aba=procedimentos&procedimento=proc.engine.timing-belt&etapa=4");
    const player = page.getByTestId("procedure-player");
    await expect(player).toHaveAttribute("data-procedure-id", "proc.engine.timing-belt");
    await expect(player).toHaveAttribute("data-step", "4");
    await answerStepDecisions(page, "proc.engine.timing-belt", "proc.engine.timing-belt.step-4");

    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(player).toHaveAttribute("data-step", "5");
    await expect(page).toHaveURL(/aba=procedimentos/);
    await expect(page).toHaveURL(/procedimento=proc\.engine\.timing-belt/);
    await expect(page).toHaveURL(/etapa=5/, { timeout: 15_000 });

    await page.reload();
    await expect(page.getByTestId("procedure-player")).toHaveAttribute("data-step", "5");

    await page.goto("/?aba=diagnostico&diagnostico=diag.ignition.rough-idle");
    await expect(page.getByTestId("diagnostic-detail")).toContainText(
      "Marcha lenta irregular ou consumo alto",
    );
    await page.goto("/?aba=diagnostico&diagnostico=diag.cooling.overheat");
    await expect(
      page.getByTestId("diagnostic-detail").getByRole("heading", { name: "Motor superaquece" }),
    ).toBeVisible();
    await page.getByTestId("diagnostic-card").filter({ hasText: "Marcha lenta irregular" }).click();
    await expect(page).toHaveURL(/diagnostico=diag\.ignition\.rough-idle/);

    await page.goto("/?aba=trilha&trilha=path.engine.movement");
    const guidedStep = page.getByTestId("guided-step");
    await expect(page.getByTestId("guided-path")).toBeVisible();
    await expect(guidedStep).toHaveAttribute("data-step-id", "path.engine.movement");
    await page.getByRole("button", { name: /O que mantém o motor vivo/ }).click();
    await expect(guidedStep).toHaveAttribute("data-step-id", "path.engine.systems");
    await expect(page).toHaveURL(/trilha=path\.engine\.systems/);
  });
});

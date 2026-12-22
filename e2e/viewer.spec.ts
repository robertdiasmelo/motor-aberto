import { expect, test } from "@playwright/test";
import { answerStepDecisions } from "./procedure-fixtures";

test.describe("vista 3D", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
  });

  test("abre o viewer e mostra as peças mapeadas", async ({ page }) => {
    await expect(page.getByTestId("viewer-shell")).toBeVisible();
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("viewer-part-chip")).toHaveCount(25);
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().qualityTier))
      .toBe("low");
  });

  test("seleciona o cárter pela lista", async ({ page }) => {
    const shell = page.getByTestId("viewer-shell");

    await page
      .locator('[data-testid="viewer-part-chip"][data-part-id="part.engine.crankcase"]')
      .click();

    await expect(shell).toHaveAttribute("data-selected-part", "part.engine.crankcase");
    await expect(page.getByRole("heading", { name: "Cárter" })).toBeVisible();
  });

  test("explode, rótulos, internos e câmera", async ({ page }) => {
    const shell = page.getByTestId("viewer-shell");

    await page.getByLabel("Explodir o motor").press("End");
    await expect(shell).toHaveAttribute("data-explode", "100");

    await page.getByRole("button", { name: "Rótulos", exact: true }).click();
    await expect(shell).toHaveAttribute("data-labels", "true");

    await page.getByRole("button", { name: "Ver internos", exact: true }).click();
    await expect(shell).toHaveAttribute("data-transparent", "true");

    await page.getByRole("button", { name: "Frente", exact: true }).click();
    await expect(shell).toHaveAttribute("data-camera", "front");
  });

  test("câmera gira e aproxima pelo teclado", async ({ page }) => {
    const viewer = page.getByTestId("viewer-canvas");
    await viewer.focus();
    await expect(viewer).toBeFocused();

    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toBeNull();

    const initial = await page.evaluate(
      () => window.__motorAberto?.getState().cameraPosition ?? null,
    );
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toEqual(initial);

    const rotated = await page.evaluate(
      () => window.__motorAberto?.getState().cameraPosition ?? null,
    );
    await page.keyboard.press("+");
    await expect
      .poll(() => page.evaluate(() => window.__motorAberto?.getState().cameraPosition))
      .not.toEqual(rotated);
  });

  test("abre uma peça do catálogo no 3D", async ({ page }) => {
    await page.getByRole("tab", { name: "Catálogo" }).click();
    await page.locator('[data-testid="part-card"][data-part-id="part.engine.crankcase"]').click();
    await page.getByRole("button", { name: "Ver no 3D" }).click();

    await expect(page.getByTestId("viewer-shell")).toHaveAttribute(
      "data-selected-part",
      "part.engine.crankcase",
    );
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });

  test("vista 3D abre no celular com alta densidade de pixels", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Vista 3D" }).click();
    await expect(page.getByTestId("viewer-canvas")).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.devicePixelRatio)).toBe(3);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const canvas = document.querySelector('[data-testid="viewer-canvas"] canvas');
          if (!(canvas instanceof HTMLCanvasElement)) {
            return 0;
          }
          const rect = canvas.getBoundingClientRect();
          return rect.width > 0 ? canvas.width / rect.width : 0;
        }),
      )
      .toBeGreaterThanOrEqual(1.2);
  });

  test("procedimento abre no celular", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    await expect(page.getByTestId("procedure-player")).toBeVisible();
    await expect(page.getByTestId("procedure-viewer")).toBeVisible();
  });
});

test.describe("procedimentos", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
  });

  test("lista os procedimentos e inicia o guiado", async ({ page }) => {
    await expect(page.getByTestId("procedure-list")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Trocar a junta da tampa de válvulas" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();

    await expect(page.getByTestId("procedure-player")).toHaveAttribute(
      "data-procedure-id",
      "proc.engine.valve-cover-gasket",
    );
    await expect(page.getByText(/Etapa 1 de 7/)).toBeVisible();
    await expect(page.getByTestId("procedure-viewer")).toBeVisible();
  });

  test("avança, volta e conclui com progresso salvo", async ({ page }) => {
    test.slow();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    const player = page.getByTestId("procedure-player");
    await answerStepDecisions(
      page,
      "proc.engine.valve-cover-gasket",
      "proc.engine.valve-cover-gasket.step-1",
    );

    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(player).toHaveAttribute("data-step", "2");

    await page.getByRole("button", { name: "Anterior" }).click();
    await expect(player).toHaveAttribute("data-step", "1");

    for (let index = 0; index < 5; index += 1) {
      await page.getByRole("button", { name: "Próxima" }).click();
    }
    await expect(player).toHaveAttribute("data-step", "6");
    await answerStepDecisions(
      page,
      "proc.engine.valve-cover-gasket",
      "proc.engine.valve-cover-gasket.step-6",
    );
    await page.getByRole("button", { name: "Próxima" }).click();

    await expect(player).toHaveAttribute("data-step", "7");
    await page.getByRole("button", { name: "Concluir" }).click();
    const completion = page.getByRole("heading", { name: "Procedimento concluído" });
    await expect(completion).toBeVisible();
    await expect(completion).toBeFocused();

    await page.reload();
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await expect(page.getByText("concluído", { exact: true })).toBeVisible();
  });

  test("destaca a peça da etapa e mostra segurança e ferramentas", async ({ page }) => {
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    await answerStepDecisions(
      page,
      "proc.engine.valve-cover-gasket",
      "proc.engine.valve-cover-gasket.step-1",
    );
    await page.getByRole("button", { name: "Próxima" }).click();
    await page.getByRole("button", { name: "Próxima" }).click();

    await expect(page.getByTestId("procedure-viewer")).toHaveAttribute(
      "data-focus-parts",
      "part.engine.valve-cover",
    );
    const player = page.getByTestId("procedure-player");
    await expect(player.getByRole("heading", { name: "Segurança" })).toBeVisible();
    await expect(player.getByRole("heading", { name: "Ferramentas" })).toBeVisible();
  });

  test("abre o procedimento da correia dentada", async ({ page }) => {
    await page.getByRole("button", { name: "Iniciar procedimento" }).nth(2).click();

    await expect(page.getByTestId("procedure-player")).toHaveAttribute(
      "data-procedure-id",
      "proc.engine.timing-belt",
    );
    await expect(page.getByText(/Etapa 1 de 10/)).toBeVisible();
    await expect(page.getByTestId("procedure-viewer")).toBeVisible();
  });

  test("mostra o torque de referência da etapa", async ({ page }) => {
    test.slow();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    await answerStepDecisions(
      page,
      "proc.engine.valve-cover-gasket",
      "proc.engine.valve-cover-gasket.step-1",
    );

    for (let index = 0; index < 5; index += 1) {
      await page.getByRole("button", { name: "Próxima" }).click();
    }

    await expect(page.getByTestId("procedure-player")).toHaveAttribute("data-step", "6");
    await expect(page.getByTestId("step-torque")).toContainText("10 Nm");
    await expect(page.getByTestId("step-torque")).toContainText("Haynes");
  });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { chooseDecisionOption, retryDecision } from "./procedure-fixtures";

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    .analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        summary: node.failureSummary,
      })),
    }));
}

test.describe("axe — acessibilidade automatizada", () => {
  test.use({ serviceWorkers: "block" });

  test("catálogo, 3D, procedimentos, quiz e diálogos sem violações graves", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);

    const states: Array<[string, () => Promise<void>]> = [
      ["catálogo", async () => {}],
      [
        "ajuda",
        async () => {
          await page.getByRole("button", { name: "Ajuda", exact: true }).click();
        },
      ],
      [
        "fechar ajuda",
        async () => {
          await page.keyboard.press("Escape");
        },
      ],
      [
        "trilha guiada",
        async () => {
          await page.getByRole("tab", { name: "Trilha" }).click();
          await expect(page.getByTestId("guided-path")).toBeVisible();
        },
      ],
      [
        "trilha guiada — prática com feedback",
        async () => {
          await expect(page.getByTestId("guided-practice-option").first()).toBeVisible();
          await page.getByTestId("guided-practice-option").first().click();
          await expect(page.getByTestId("guided-practice-feedback")).toBeVisible();
        },
      ],
      [
        "vista 3D",
        async () => {
          await page.getByRole("tab", { name: "Vista 3D" }).click();
          await expect(page.getByTestId("viewer-canvas")).toBeVisible();
        },
      ],
      [
        "procedimentos",
        async () => {
          await page.getByRole("tab", { name: "Procedimentos" }).click();
        },
      ],
      [
        "procedimento aberto",
        async () => {
          await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
          await expect(page.getByTestId("procedure-player")).toBeVisible();
        },
      ],
      [
        "diagnóstico",
        async () => {
          await page.getByRole("tab", { name: "Diagnóstico" }).click();
        },
      ],
      [
        "diário de manutenção",
        async () => {
          await page.getByRole("button", { name: "Diário de manutenção" }).click();
          await expect(page.getByTestId("maintenance-sheet")).toBeVisible();
        },
      ],
      [
        "fechar diário",
        async () => {
          await page.keyboard.press("Escape");
        },
      ],
      [
        "quiz",
        async () => {
          await page.getByRole("tab", { name: "Quiz" }).click();
          await expect(page.getByTestId("quiz-start")).toBeVisible();
        },
      ],
      [
        "créditos",
        async () => {
          await page.getByRole("button", { name: "Créditos e licenças", exact: true }).click();
        },
      ],
      [
        "fechar créditos",
        async () => {
          await page.keyboard.press("Escape");
        },
      ],
      [
        "privacidade",
        async () => {
          await page.getByRole("button", { name: "Privacidade", exact: true }).click();
        },
      ],
      [
        "fechar privacidade",
        async () => {
          await page.keyboard.press("Escape");
        },
      ],
      [
        "peça com prévia 3D",
        async () => {
          await page.getByRole("tab", { name: "Catálogo" }).click();
          await page
            .locator('[data-testid="part-card"][data-part-id="part.engine.crankshaft"]')
            .click();
          await expect(page.getByTestId("part-preview-3d")).toBeVisible({ timeout: 20_000 });
        },
      ],
      [
        "peça na camada No carro",
        async () => {
          await page.locator("aside.detail--part").getByRole("tab", { name: "No carro" }).click();
          await expect(page.getByTestId("part-connections")).toBeVisible();
        },
      ],
      [
        "peça na camada Oficina",
        async () => {
          await page.locator("aside.detail--part").getByRole("tab", { name: "Oficina" }).click();
          await expect(page.getByTestId("part-technical-details")).toBeVisible();
        },
      ],
    ];

    const failures: Record<string, unknown> = {};
    for (const [name, action] of states) {
      await action();
      const violations = await seriousViolations(page);
      if (violations.length > 0) {
        failures[name] = violations;
      }
    }

    expect(failures).toEqual({});
  });

  test("procedimentos com decisões (erro, revisão e desafio) sem violações graves", async ({
    page,
  }) => {
    test.slow();
    await page.goto("/");
    await page.getByRole("tab", { name: "Procedimentos" }).click();
    await page.getByRole("button", { name: "Iniciar procedimento" }).first().click();
    const failures: Record<string, unknown> = {};
    const procedureId = "proc.engine.valve-cover-gasket";
    const decisionId = "dec.engine.valve-cover.prepare";

    await chooseDecisionOption(page, procedureId, decisionId, "wrong");
    await expect(page.getByTestId("procedure-decision-feedback")).toBeVisible();
    let violations = await seriousViolations(page);
    if (violations.length > 0) failures.guiadoErro = violations;

    await retryDecision(page, decisionId);
    await chooseDecisionOption(page, procedureId, decisionId, "correct");
    await expect(page.getByTestId("procedure-decision-feedback")).toContainText("Correto.");
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.guiadoAcerto = violations;

    await page.getByRole("button", { name: "Voltar aos procedimentos" }).click();
    const reviewStart = page.getByTestId("procedure-review-start");
    await expect(reviewStart).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.listaRevisao = violations;

    await reviewStart.click();
    await expect(page.getByTestId("procedure-review-card")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.revisao = violations;
    await page.getByRole("button", { name: "Voltar aos procedimentos" }).click();

    await page.getByTestId("challenge-start").first().click();
    await expect(page.getByTestId("challenge-board")).toBeVisible();
    await page.getByTestId("challenge-hint-button").click();
    await expect(page.getByTestId("challenge-hint")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.desafioDica = violations;

    await page.getByTestId("challenge-option").filter({ hasText: "Prepare o carro" }).click();
    await expect(page.getByTestId("challenge-decisions")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.desafioDecisao = violations;

    await chooseDecisionOption(page, procedureId, decisionId, "wrong");
    await expect(page.getByTestId("procedure-decision-feedback")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.desafioErro = violations;

    expect(failures).toEqual({});
  });

  test("desafio de raciocínio (intro, feedback e resultado) sem violações graves", async ({
    page,
  }) => {
    test.slow();
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);
    const failures: Record<string, unknown> = {};

    await page.getByRole("tab", { name: "Quiz" }).click();
    await expect(page.getByTestId("quiz-start")).toBeVisible();
    let violations = await seriousViolations(page);
    if (violations.length > 0) failures.intro = violations;

    await page.getByTestId("quiz-start").click();
    await expect(page.getByTestId("quiz-option")).toHaveCount(4);
    await page.getByTestId("quiz-option").first().click();
    await expect(page.getByTestId("quiz-feedback")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.feedback = violations;
    await page.getByTestId("quiz-next").click();

    for (let index = 1; index < 10; index += 1) {
      await page.getByTestId("quiz-option").first().click();
      await page.getByTestId("quiz-next").click();
    }
    await expect(page.getByTestId("quiz-result")).toBeVisible();
    violations = await seriousViolations(page);
    if (violations.length > 0) failures.result = violations;

    expect(failures).toEqual({});
  });

  test("catálogo e navegação mobile sem violações graves", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);

    const failures: Record<string, unknown> = {};
    let violations = await seriousViolations(page);
    if (violations.length > 0) {
      failures.catalogo = violations;
    }

    await page.getByRole("button", { name: "Buscar e filtrar" }).click();
    violations = await seriousViolations(page);
    if (violations.length > 0) {
      failures.filtros = violations;
    }

    expect(failures).toEqual({});
  });
});

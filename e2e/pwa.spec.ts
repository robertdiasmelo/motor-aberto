import { expect, test } from "@playwright/test";

test.describe("PWA e recursos locais", () => {
  test("carrega fontes auto-hospedadas sem requisições a terceiros", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin !== "http://127.0.0.1:4173") {
        externalRequests.push(request.url());
      }
    });

    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);

    const fontsLoaded = await page.evaluate(async () => {
      await Promise.all([
        document.fonts.load('16px "Saira"'),
        document.fonts.load('700 16px "Saira Condensed"'),
        document.fonts.load('400 12px "JetBrains Mono"'),
      ]);
      return {
        Saira: document.fonts.check('16px "Saira"'),
        SairaCondensed: document.fonts.check('700 16px "Saira Condensed"'),
        JetBrainsMono: document.fonts.check('400 12px "JetBrains Mono"'),
      };
    });

    expect(fontsLoaded).toEqual({ Saira: true, SairaCondensed: true, JetBrainsMono: true });
    expect(externalRequests).toEqual([]);
  });

  test("continua funcionando offline após a primeira visita", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.getByTestId("part-card")).toHaveCount(156);

    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise<void>((resolve) => {
          navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), {
            once: true,
          });
        });
      }
    });

    await context.setOffline(true);
    await page.reload();

    await expect(
      page.getByRole("link", { name: /Motor Aberto .* voltar à página inicial/ }),
    ).toBeVisible();
    await expect(page.getByTestId("part-card")).toHaveCount(156);
    await expect(
      page.getByText("Sem conexão — usando o conteúdo salvo neste aparelho."),
    ).toBeVisible();

    await context.setOffline(false);
  });

  test("mostra convite de instalação quando o navegador permite e dispensa", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt");
      Object.defineProperty(event, "prompt", {
        value: () => {
          (window as unknown as { __installPrompted?: boolean }).__installPrompted = true;
          return Promise.resolve();
        },
      });
      window.dispatchEvent(event);
    });
    const install = page.getByRole("button", { name: "Instalar app" });
    await expect(install).toBeVisible();
    await install.click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          Boolean((window as unknown as { __installPrompted?: boolean }).__installPrompted),
        ),
      )
      .toBe(true);
    await expect(install).toBeHidden();

    await page.evaluate(() => {
      window.dispatchEvent(new Event("beforeinstallprompt"));
    });
    const dismiss = page.getByRole("button", { name: "Dispensar convite de instalação" });
    await expect(dismiss).toBeVisible();
    await dismiss.click();
    await expect(dismiss).toBeHidden();
  });
});

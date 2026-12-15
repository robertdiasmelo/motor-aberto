import { expect, test } from "@playwright/test";

test.describe("identidade visual", () => {
  test("aplica logotipo, favicon, manifest e fontes no app", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
      "href",
      "/favicon.svg",
    );
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/site.webmanifest");

    const brandIcon = page.locator(".brand img.brand__mark");
    await expect(brandIcon).toBeVisible();
    await expect(brandIcon).toHaveAttribute("src", "/brand/icon.svg");
    await expect(page.locator(".brand__title")).toContainText("Motor");
    await expect(page.locator(".brand__title")).toContainText("Aberto");

    const faviconResponse = await page.request.get("/favicon.svg");
    expect(faviconResponse.status()).toBe(200);
    const manifest = (await (await page.request.get("/site.webmanifest")).json()) as {
      name?: string;
      icons?: Array<{ src: string }>;
    };
    expect(manifest.name).toBe("Motor Aberto");
    expect(manifest.icons?.map((icon) => icon.src)).toEqual(
      expect.arrayContaining(["/icons/icon-192.png", "/icons/icon-512.png"]),
    );

    const fontFamily = await page.locator(".brand__title").evaluate((element) => {
      return window.getComputedStyle(element).fontFamily;
    });
    expect(fontFamily).toContain("Saira Condensed");
  });
});

import { expect, test } from "@playwright/test";

// Entrada "/": idioma escolhido antes no seletor; senão o que o navegador pede; senão o inglês.
test.describe("entrada /", () => {
  test("com um idioma escolhido antes, vai para esse idioma", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("crwelding-lang", "nl"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/nl\/$/);
  });

  // A preferência guarda o id do idioma (`pt-BR`), mas o endereço o tem em minúsculas.
  test("a preferência pt-BR leva ao endereço em minúsculas", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("crwelding-lang", "pt-BR"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt-br\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  });

  test("uma preferência inválida é ignorada", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("crwelding-lang", "xx"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt-br\/$/); // locale do teste: pt-BR
  });

  test("sem preferência, segue o idioma do navegador", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "nl-BE" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/nl\/$/);
    await ctx.close();
  });

  test("sem preferência e com um idioma que o site não tem, vai para o inglês", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ locale: "fr-FR" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/$/);
    await ctx.close();
  });

  test("a entrada não é indexada e aponta para o idioma por defeito", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("crwelding-lang", "en"));
    // sem executar o redirecionamento: lê o HTML cru
    const html = await (await page.request.get("/")).text();
    expect(html).toContain('name="robots" content="noindex, follow"');
    expect(html).toMatch(/rel="canonical" href="[^"]*\/en\/"/);
  });
});

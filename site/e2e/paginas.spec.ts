import { expect, test } from "@playwright/test";
import { allPaths, hasHorizontalScroll, scrollThrough } from "./util";

// Cada página, em cada idioma: carrega sem erro, tem um h1, o <html lang> certo, nenhum erro no
// console, nenhuma rolagem horizontal (o holandês tem palavras longas) e nenhuma foto quebrada.
for (const path of allPaths) {
  test(`carrega e cabe na tela: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const lang = path.split("/")[1];
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "pt-br" ? "pt-BR" : lang);
    await scrollThrough(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    );
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("página inexistente dá 404 com os três idiomas", async ({ page }) => {
  const res = await page.goto("/pt-br/nao-existe/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("section[lang]")).toHaveCount(3);
});

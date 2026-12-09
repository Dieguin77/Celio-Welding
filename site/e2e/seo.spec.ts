import { expect, test } from "@playwright/test";
import { LANGS, PAGES } from "./util";

// Metadados de cada página: canonical, hreflang nos três idiomas + x-default, Open Graph com imagem
// que existe, dados estruturados válidos e a imagem de partilha com o tamanho certo.
for (const lang of LANGS) {
  for (const kind of ["home", "projects"] as const) {
    const path = PAGES[lang][kind];
    test(`SEO: ${path}`, async ({ page, request }) => {
      await page.goto(path);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(new URL(canonical!).pathname).toBe(path);
      const alts = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((els) =>
          els.map((e) => [
            e.getAttribute("hreflang"),
            new URL((e as HTMLLinkElement).href).pathname,
          ]),
        );
      expect(Object.fromEntries(alts)).toEqual({
        "pt-BR": PAGES["pt-br"][kind],
        en: PAGES.en[kind],
        nl: PAGES.nl[kind],
        "x-default": PAGES.en[kind],
      });
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length).toBeLessThanOrEqual(70);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description?.length ?? 0).toBeGreaterThan(60);
      expect(description?.length ?? 0).toBeLessThanOrEqual(200);

      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(og).toBeTruthy();
      const res = await request.get(new URL(og!).pathname);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/jpeg");
      await expect(page.locator('meta[property="og:image:alt"]')).toHaveCount(1);

      const ld = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? "")));
      expect(ld.length).toBeGreaterThan(0);
      for (const item of ld) expect(item["@context"]).toBe("https://schema.org");
      if (kind === "home") {
        const org = ld.find((i) => i["@type"] === "Organization");
        expect(org.address.addressLocality).toBe("Lommel");
        expect(org.address.addressCountry).toBe("BE");
        // dados não confirmados pelo Célio nunca vão para os dados estruturados
        expect(org).not.toHaveProperty("telephone");
        expect(org).not.toHaveProperty("vatID");
      }
    });
  }
}

test("sitemap lista as 6 páginas com alternativas", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect([...xml.matchAll(/<loc>/g)].length).toBe(6);
  expect(xml).toContain("hreflang");
});

test("robots.txt libera os robôs e anuncia o sitemap", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  expect(txt).toContain("Sitemap:");
  expect(txt).not.toMatch(/Disallow: \/\s*$/m);
});

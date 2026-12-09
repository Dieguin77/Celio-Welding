import type { Page } from "@playwright/test";

/** As páginas do protótipo, por idioma. Só as que existem (routes.ts → ready). */
export const LANGS = ["pt-br", "en", "nl"] as const;
export const PAGES = {
  "pt-br": { home: "/pt-br/", projects: "/pt-br/projetos/" },
  en: { home: "/en/", projects: "/en/projects/" },
  nl: { home: "/nl/", projects: "/nl/projecten/" },
} as const;
export const allPaths = LANGS.flatMap((l) => [PAGES[l].home, PAGES[l].projects]);

/** Rola a página até o fim, aos poucos, para as cortinas das fotos abrirem (como um visitante). */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await pause(40);
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await pause(600);
  });
}

/** A página tem rolagem horizontal? (conteúdo mais largo que a tela) */
export const hasHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

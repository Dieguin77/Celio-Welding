import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { languageAlternates, pageIds, pagePath } from "@/i18n/routes";
import { NOINDEX } from "@/lib/preview";
import { BASE_PATH, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const abs = (path: string) => `${SITE_URL}${BASE_PATH}${path}`;

// Uma entrada por URL e por idioma, cada uma com as alternativas (hreflang) e o x-default.
export default function sitemap(): MetadataRoute.Sitemap {
  // prévia para o cliente (NEXT_PUBLIC_NOINDEX=1): sitemap vazio
  if (NOINDEX) return [];
  return pageIds.flatMap((id) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates((lang) => pagePath(lang, id))).map(([k, v]) => [k, abs(v)]),
    );
    return locales.map((lang) => ({ url: abs(pagePath(lang, id)), alternates: { languages } }));
  });
}

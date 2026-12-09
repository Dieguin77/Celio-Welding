// Idiomas do site. Sem dependências: segue o guia de i18n do Next.js (segmento [lang]).
export const locales = ["pt-BR", "en", "nl"] as const;
export type Locale = (typeof locales)[number];

/**
 * Idioma de reserva: o da entrada por "/" quando o navegador não indica nenhum dos três e o
 * x-default do hreflang. Inglês, porque os clientes estão na Bélgica, na Holanda e na Alemanha.
 * Decisão do Diego: para mudar, basta trocar este valor.
 */
export const defaultLocale: Locale = "en";

/** Segmento do idioma no endereço: o id em minúsculas (`/pt-br/`, `/en/`, `/nl/`). */
export const localeSegment = (lang: Locale): string => lang.toLowerCase();

/** Idioma de um segmento do endereço (`pt-br` → `pt-BR`), sem distinguir maiúsculas. */
export const localeFromSegment = (segment: string): Locale | undefined =>
  locales.find((l) => localeSegment(l) === segment.toLowerCase());

/** Chave do localStorage com o idioma escolhido pelo visitante (gravada só pelo seletor). */
export const LOCALE_STORAGE_KEY = "crwelding-lang";

export const localeInfo: Record<
  Locale,
  { code: string; name: string; ogLocale: string; hrefLang: string }
> = {
  "pt-BR": { code: "PT", name: "Português", ogLocale: "pt_BR", hrefLang: "pt-BR" },
  en: { code: "EN", name: "English", ogLocale: "en_GB", hrefLang: "en" },
  nl: { code: "NL", name: "Nederlands", ogLocale: "nl_BE", hrefLang: "nl" },
};

/** Substitui {nome} no texto. */
export const fmt = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? `{${k}}`));

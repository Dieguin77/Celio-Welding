// Rotas localizadas. Só dados simples (sem textos), para poderem ser usados também em componentes
// cliente (seletor de idioma). As seis páginas do site final estão todas aqui, com os endereços
// definitivos nos três idiomas; `ready` diz quais já existem. Só as prontas entram nas rotas, no
// menu e no sitemap: uma página nova passa a existir ao trocar `ready` para `true` e criar o conteúdo.
import { defaultLocale, localeFromSegment, localeSegment, locales, type Locale } from "./config";

export type PageId = "home" | "company" | "services" | "projects" | "careers" | "contact";

type PageDef = {
  segment: Record<Locale, string>;
  /** a página já existe no protótipo */
  ready: boolean;
};

const pageDefs: Record<PageId, PageDef> = {
  home: { segment: { "pt-BR": "", en: "", nl: "" }, ready: true },
  // Empresa traz a qualidade e a segurança (#quality, #safety)
  company: { segment: { "pt-BR": "empresa", en: "company", nl: "bedrijf" }, ready: false },
  // Serviços traz os setores (#sectors)
  services: { segment: { "pt-BR": "servicos", en: "services", nl: "diensten" }, ready: false },
  projects: { segment: { "pt-BR": "projetos", en: "projects", nl: "projecten" }, ready: true },
  careers: { segment: { "pt-BR": "carreiras", en: "careers", nl: "werken-bij" }, ready: false },
  // Contato traz as perguntas frequentes (#faq)
  contact: { segment: { "pt-BR": "contato", en: "contact", nl: "contact" }, ready: false },
};

/** Páginas que já existem (rotas, menu, sitemap). */
export const pageIds = (Object.keys(pageDefs) as PageId[]).filter((id) => pageDefs[id].ready);

export const homePath = (lang: Locale) => `/${localeSegment(lang)}/`;

/** Caminho de uma página (sempre com / final: trailingSlash). */
export const pagePath = (lang: Locale, id: PageId) =>
  id === "home" ? homePath(lang) : `${homePath(lang)}${pageDefs[id].segment[lang]}/`;

export const projectsPath = (lang: Locale) => pagePath(lang, "projects");

/** Âncora do contato, no rodapé de todas as páginas. */
export const contactAnchor = (lang: Locale) => `${homePath(lang)}#contato`;

/** Resolve (idioma, segmento) para a página; undefined se não existir (ou não estiver pronta). */
export function resolvePage(lang: Locale, segment: string): PageId | undefined {
  return pageIds.find((id) => id !== "home" && pageDefs[id].segment[lang] === segment);
}

/** Pares (lang, section) das páginas internas a gerar na exportação estática. */
export function allSectionParams() {
  return pageIds
    .filter((id) => id !== "home")
    .flatMap((id) =>
      locales.map((lang) => ({ lang: localeSegment(lang), section: pageDefs[id].segment[lang] })),
    );
}

/**
 * Repõe o idioma do caminho na forma do endereço (`/PT-BR/` → `/pt-br/`): um alojamento pode servir
 * a mesma página com outra grafia, e o caminho do navegador deixava de coincidir com as rotas.
 */
export function canonicalPathname(pathname: string): string {
  const [, first = "", ...rest] = pathname.split("/");
  const lang = localeFromSegment(first);
  if (!lang || localeSegment(lang) === first) return pathname;
  return ["", localeSegment(lang), ...rest].join("/");
}

/** Caminho equivalente noutro idioma: a mesma página, ou a inicial se não houver equivalente. */
export function alternatePath(pathname: string, target: Locale): string {
  const [first, segment] = pathname.split("/").filter(Boolean);
  const from = first ? localeFromSegment(first) : undefined;
  if (!from) return homePath(target);
  if (!segment) return homePath(target);
  const id = resolvePage(from, segment);
  return id ? pagePath(target, id) : homePath(target);
}

/** Caminhos de cada idioma para o hreflang e o sitemap, mais o x-default. */
export function languageAlternates(pathFor: (lang: Locale) => string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((l) => [l, pathFor(l)])),
    "x-default": pathFor(defaultLocale),
  };
}

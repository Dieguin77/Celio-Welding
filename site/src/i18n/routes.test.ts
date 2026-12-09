import { describe, expect, it } from "vitest";
import { defaultLocale, localeFromSegment, localeSegment, locales } from "./config";
import {
  allSectionParams,
  alternatePath,
  canonicalPathname,
  contactAnchor,
  homePath,
  languageAlternates,
  pageIds,
  pagePath,
  resolvePage,
} from "./routes";

describe("idiomas", () => {
  it("o endereço leva o idioma em minúsculas e volta ao id", () => {
    expect(localeSegment("pt-BR")).toBe("pt-br");
    expect(localeFromSegment("pt-br")).toBe("pt-BR");
    expect(localeFromSegment("PT-BR")).toBe("pt-BR");
    expect(localeFromSegment("fr")).toBeUndefined();
  });
  it("o idioma por defeito existe", () => {
    expect(locales).toContain(defaultLocale);
  });
});

describe("rotas", () => {
  it("só as páginas prontas existem (protótipo: Início e Projetos)", () => {
    expect(pageIds).toEqual(["home", "projects"]);
  });
  it("caminhos terminam em / e usam o segmento do idioma", () => {
    expect(homePath("pt-BR")).toBe("/pt-br/");
    expect(pagePath("pt-BR", "projects")).toBe("/pt-br/projetos/");
    expect(pagePath("en", "projects")).toBe("/en/projects/");
    expect(pagePath("nl", "projects")).toBe("/nl/projecten/");
    expect(pagePath("nl", "home")).toBe("/nl/");
  });
  it("as páginas do site final já têm endereço definitivo nos três idiomas", () => {
    expect(pagePath("nl", "careers")).toBe("/nl/werken-bij/");
    expect(pagePath("pt-BR", "company")).toBe("/pt-br/empresa/");
    expect(pagePath("en", "services")).toBe("/en/services/");
  });
  it("«Pedir orçamento» aponta para o contato do rodapé", () => {
    expect(contactAnchor("en")).toBe("/en/#contato");
  });
  it("resolve o segmento de cada idioma e recusa páginas ainda não prontas", () => {
    expect(resolvePage("pt-BR", "projetos")).toBe("projects");
    expect(resolvePage("nl", "projecten")).toBe("projects");
    expect(resolvePage("en", "projetos")).toBeUndefined();
    expect(resolvePage("en", "services")).toBeUndefined(); // ready: false
  });
  it("gera um par (idioma, segmento) por idioma para as páginas internas prontas", () => {
    expect(allSectionParams()).toEqual([
      { lang: "pt-br", section: "projetos" },
      { lang: "en", section: "projects" },
      { lang: "nl", section: "projecten" },
    ]);
  });
});

describe("troca de idioma", () => {
  it("mantém a página", () => {
    expect(alternatePath("/pt-br/projetos/", "nl")).toBe("/nl/projecten/");
    expect(alternatePath("/en/projects/", "pt-BR")).toBe("/pt-br/projetos/");
    expect(alternatePath("/en/", "nl")).toBe("/nl/");
  });
  it("cai na página inicial se não houver equivalente", () => {
    expect(alternatePath("/en/servicos-que-nao-existem/", "nl")).toBe("/nl/");
    expect(alternatePath("/", "en")).toBe("/en/");
  });
  it("aceita o idioma em maiúsculas (hospedagem que não normaliza)", () => {
    expect(canonicalPathname("/PT-BR/projetos/")).toBe("/pt-br/projetos/");
    expect(canonicalPathname("/en/projects/")).toBe("/en/projects/");
  });
});

describe("hreflang", () => {
  it("lista os três idiomas e o x-default no idioma por defeito", () => {
    const alts = languageAlternates((l) => pagePath(l, "projects"));
    expect(Object.keys(alts).sort()).toEqual(["en", "nl", "pt-BR", "x-default"]);
    expect(alts["x-default"]).toBe(pagePath(defaultLocale, "projects"));
  });
});

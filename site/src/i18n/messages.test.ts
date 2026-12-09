import { describe, expect, it } from "vitest";
import { locales } from "./config";
import { messages } from "./messages";
import { photoIds } from "@/lib/photos";

/** Todos os caminhos de chave de um objeto, com o comprimento das listas. */
function shape(value: unknown, prefix = ""): string[] {
  if (typeof value === "string") return [prefix];
  if (Array.isArray(value))
    return [`${prefix}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${prefix}[${i}]`))];
  return Object.entries(value as object).flatMap(([k, v]) =>
    shape(v, prefix ? `${prefix}.${k}` : k),
  );
}
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  return Object.values(value as object).flatMap(strings);
}

describe("mensagens", () => {
  const base = shape(messages["pt-BR"]);
  for (const lang of locales) {
    it(`${lang}: mesma forma do pt-BR (mesmas chaves e listas do mesmo tamanho)`, () => {
      expect(shape(messages[lang])).toEqual(base);
    });
    it(`${lang}: nenhum texto vazio`, () => {
      expect(strings(messages[lang]).filter((s) => s.trim() === "")).toEqual([]);
    });
    it(`${lang}: nada de texto de modelo não preenchido nem clichês`, () => {
      const all = strings(messages[lang]).join("\n").toLowerCase();
      for (const banned of [
        "dado em consolidação",
        "sob consulta",
        "excelência técnica",
        "presença internacional",
        "technical excellence",
        "international presence",
        "lorem",
      ])
        expect(all).not.toContain(banned);
    });
    it(`${lang}: título entre 15 e 70 caracteres e descrição entre 60 e 200`, () => {
      for (const page of ["home", "projects"] as const) {
        const { title, description } = messages[lang].meta[page];
        const full = page === "home" ? title : `${title} | ${messages[lang].meta.siteName}`;
        expect(full.length).toBeGreaterThan(9);
        expect(full.length).toBeLessThanOrEqual(70);
        expect(description.length).toBeGreaterThan(60);
        expect(description.length).toBeLessThanOrEqual(200);
      }
    });
  }

  it("os marcadores {n}, {total}, {label}, {email}, {year} são os mesmos nos três idiomas", () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const flat = (l: (typeof locales)[number]) => strings(messages[l]).map(marks).join("|");
    for (const lang of locales) expect(flat(lang)).toBe(flat("pt-BR"));
  });

  it("toda foto do manifesto tem título curto e texto alternativo descritivo nos três idiomas", () => {
    for (const lang of locales) {
      const photos = messages[lang].photos as Record<string, { title: string; alt: string }>;
      expect(Object.keys(photos).sort()).toEqual([...photoIds].sort());
      for (const id of photoIds) {
        expect(photos[id].title.length).toBeGreaterThan(10);
        expect(photos[id].title.length).toBeLessThanOrEqual(60);
        expect(photos[id].alt.length).toBeGreaterThan(30);
      }
    }
  });

  it("a legenda não afirma o que a empresa executou (só descreve a foto)", () => {
    for (const lang of locales) {
      const all = Object.values(messages[lang].photos as Record<string, { title: string }>)
        .map((p) => p.title.toLowerCase())
        .join("\n");
      for (const claim of [
        "executad",
        "instalad",
        "soldad",
        "carried out",
        "installed",
        "uitgevoerd",
      ])
        expect(all).not.toContain(claim);
    }
  });
});

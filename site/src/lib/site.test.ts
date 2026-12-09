import { describe, expect, it } from "vitest";
import { organizationJsonLd, breadcrumbJsonLd, jsonLdString } from "./jsonld";
import { pendingItems } from "./pending";
import { company } from "./site";

describe("dados da empresa", () => {
  it("o que o Célio ainda não confirmou fica nulo (não entra no código nem nos dados estruturados)", () => {
    expect(company.phone).toBeNull();
    expect(company.legalName).toBeNull();
    expect(company.vatId).toBeNull();
    expect(company.tagline).toBeNull();
    const org = organizationJsonLd("en") as Record<string, unknown>;
    for (const key of ["telephone", "legalName", "vatID"]) expect(org).not.toHaveProperty(key);
  });
  it("endereço de Lommel e e-mail estão nos dados estruturados", () => {
    const org = organizationJsonLd("pt-BR") as { address: Record<string, string>; email: string };
    expect(org.address.addressLocality).toBe("Lommel");
    expect(org.address.addressCountry).toBe("BE");
    expect(org.email).toBe(company.email);
  });
  it("a lista de pendências tem ids únicos e cada item diz onde entra e o que falta", () => {
    const ids = pendingItems.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of pendingItems) {
      expect(p.onde.length).toBeGreaterThan(5);
      expect(p.nota.length).toBeGreaterThan(15);
    }
  });
});

describe("JSON-LD", () => {
  it("breadcrumb numera a partir de 1", () => {
    const b = breadcrumbJsonLd([
      { name: "A", path: "/a/" },
      { name: "B", path: "/b/" },
    ]) as { itemListElement: { position: number }[] };
    expect(b.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });
  it("escapa < para não fechar o <script>", () => {
    expect(jsonLdString({ x: "</script>" })).not.toContain("</script>");
  });
});

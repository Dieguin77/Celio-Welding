// Dados estruturados (JSON-LD): a empresa (`Organization`, só na página inicial) e o caminho de cada
// página (`BreadcrumbList`, nas internas). Só campos CONFIRMADOS: um dado `null` em lib/site.ts não
// é emitido.
import type { Locale } from "@/i18n/config";
import { homePath } from "@/i18n/routes";
import { BASE_PATH, SITE_URL, company } from "./site";

const abs = (path: string) => `${SITE_URL}${BASE_PATH}${path}`;
const when = (condition: unknown, value: object) => (condition ? value : {});

export function organizationJsonLd(lang: Locale) {
  const { address } = company;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    ...when(company.legalName, { legalName: company.legalName }),
    url: abs(homePath(lang)),
    logo: abs("/logo.png"),
    ...when(company.phone, { telephone: company.phone }),
    email: company.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.city,
      addressCountry: address.country,
    },
    ...when(company.vatId, { vatID: company.vatId }),
  };
}

/** BreadcrumbList: o caminho da página desde a inicial (caminhos internos, por ordem). */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: abs(path),
    })),
  };
}

/** JSON seguro para dentro de um <script>: `<` passa a <. */
export const jsonLdString = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

// Dados da empresa, independentes do idioma. Os TEXTOS vivem em src/i18n/messages/*.ts.
// `null` = dado ainda não confirmado pelo Célio (ver pending.json): o bloco fica oculto e o campo não
// entra nos dados estruturados. Não inventar dados.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://crwelding.be";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type Address = { street: string; postalCode: string; city: string; country: "BE" };

export const company = {
  name: "CR Welding",
  email: "info@crwelding.be",
  address: {
    street: "Lodewijk De Raetstraat 65",
    postalCode: "3920",
    city: "Lommel",
    country: "BE",
  } satisfies Address as Address,
  /** [pendente] ver pending.json → phone */
  phone: null as string | null,
  /** [pendente] ver pending.json → kbo */
  legalName: null as string | null,
  vatId: null as string | null,
  /** [pendente] ver pending.json → tagline */
  tagline: null as string | null,
};

export const addressLine = (a: Address) => `${a.street}, ${a.postalCode} ${a.city}`;

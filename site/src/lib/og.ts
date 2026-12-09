// Imagens de partilha (Open Graph): JPEG de 1200×630 em public/og/, gerados por scripts/fotos.mjs
// a partir da foto de cada página, com a linha de solda estática e sem texto.
export type OgImage = { url: string; alt: string };

/** Tamanho de todos os cartões (1,91:1: o recomendado pelo Facebook, LinkedIn e X). */
export const OG_SIZE = { width: 1200, height: 630 } as const;

export type OgPage = "home" | "projects";
export const ogImage = (page: OgPage, alt: string): OgImage => ({ url: `/og/${page}.jpg`, alt });

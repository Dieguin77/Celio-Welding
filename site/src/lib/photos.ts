// Fotos do cliente (assets/brand/foto-cr-NN.jpeg), exportadas por scripts/fotos.mjs para
// public/obras/ em WebP. A 07 não entra: é cópia byte a byte da 06 (scripts/check-fotos.mjs).
// O manifesto (photos.json) é lido também pelo script, por isso é JSON.
import manifest from "./photos.json";

export type PhotoId = keyof typeof manifest;
export const photoIds = Object.keys(manifest) as PhotoId[];

/** Larguras geradas (px), pela ordem; cada foto tem as que não ampliam o original. */
export const PHOTO_WIDTHS = [640, 828, 1200, 1600, 2400] as const;

/** Caminho da versão maior de uma foto (o loader escolhe o degrau pedido). */
export const photo = (id: PhotoId) => `/obras/${id}.webp`;

/** Maior largura gerada para a foto. */
export const photoMax = (id: string) =>
  manifest[id as PhotoId]?.max ?? PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1];

/** Ponto de foco (object-position) para os recortes. */
export const photoFocus = (id: PhotoId) => manifest[id].focus;

/** Foto do topo da página inicial (candidata a LCP). */
export const HERO_PHOTO: PhotoId = "11";

/** Trilho horizontal de Projetos: só fotos horizontais. */
export const railPhotos: PhotoId[] = ["01", "06", "10", "11", "09", "08", "03", "04", "02", "13"];
/** Detalhes verticais, fora do trilho. */
export const detailPhotos: PhotoId[] = ["05", "12"];
/** Ordem do lightbox de Projetos: trilho e depois os detalhes. */
export const projectPhotos: PhotoId[] = [...railPhotos, ...detailPhotos];

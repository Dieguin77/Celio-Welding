"use client";

import { PHOTO_WIDTHS, photoMax } from "./photos";

/**
 * Loader de imagens para a exportação estática (`images.loaderFile` em next.config.ts). Sem
 * otimizador, o Next só gera `srcset` com um loader próprio. As fotos existem em até 5 larguras
 * (scripts/fotos.mjs): `/obras/NN-<largura>.webp`. Escolhe a mais pequena que cobre a largura
 * pedida, sem passar da maior que existe para a foto. Qualquer outro caminho fica como está.
 */
const FOTO = /^\/obras\/(\d+)\.webp$/;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  const m = FOTO.exec(src);
  if (!m) return `${BASE}${src}`;
  const max = photoMax(m[1]);
  const step = PHOTO_WIDTHS.find((w) => w >= width && w <= max) ?? max;
  return `${BASE}/obras/${m[1]}-${step}.webp`;
}

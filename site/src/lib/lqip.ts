// Props do next/image para uma pré-visualização desfocada (LQIP), a partir do data URL gerado por
// scripts/fotos.mjs. O Next só lê o `objectFit` do `style`, não das classes.
export function lqip(url: string | undefined, fit: "cover" | "contain" = "cover") {
  return url ? ({ placeholder: "blur", blurDataURL: url, style: { objectFit: fit } } as const) : {};
}

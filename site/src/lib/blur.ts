// Pré-visualizações desfocadas das fotos (src/lib/blur-data.json, gerado por scripts/fotos.mjs).
// Só em componentes do servidor: um componente cliente que o importasse levaria todas no JavaScript.
import blurData from "./blur-data.json";
import { lqip } from "./lqip";
import type { PhotoId } from "./photos";

const data: Record<string, string> = blurData;

export const blurOf = (id: PhotoId): string | undefined => data[id];
export const blurProps = (id: PhotoId, fit: "cover" | "contain" = "cover") => lqip(data[id], fit);

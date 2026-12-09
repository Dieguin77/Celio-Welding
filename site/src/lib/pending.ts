// Dados que o Célio ainda não confirmou. Ficam OCULTOS no site (nada específico sobre eles entra no
// código: o repositório é público); a lista com o que falta está em pending.json e sai com
// `npm run pendentes`. Com NEXT_PUBLIC_SHOW_PENDING=1 a prévia mostra, só onde há espaço reservado,
// uma etiqueta tracejada «a confirmar» para a revisão com o cliente. Nunca publicar assim.
import list from "./pending.json";

export const SHOW_PENDING = process.env.NEXT_PUBLIC_SHOW_PENDING === "1";

export type PendingId = (typeof list)[number]["id"];
export const pendingItems = list;

import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * `next/link` sem prefetch por defeito: na exportação estática, o prefetch dos dados de rotas
 * dinâmicas ([lang], [section]) pede ficheiros que não existem e gera 404 na consola.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}

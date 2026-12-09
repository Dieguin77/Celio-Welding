"use client";

import { useEffect, useState, type ReactNode } from "react";

// Só a primeira página carregada fica sem transição (não atrasa o LCP). Nas navegações seguintes o
// conteúdo entra com um fade curto (.page-enter). No servidor `firstLoad` nunca muda, por isso o
// HTML inicial e a hidratação coincidem.
let firstLoad = true;

export default function Template({ children }: { children: ReactNode }) {
  const [animate] = useState(() => !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}

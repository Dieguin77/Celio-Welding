"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/*
 * Linha de solda do topo da página inicial: parte do símbolo no cabeçalho (`[data-weld-start]`),
 * desce pela margem esquerda com cantos de 90° e termina no botão de orçamento (`[data-weld-end]`).
 * Desenha-se uma vez por visita (~1,6 s, só CSS: stroke-dashoffset), com um ponto de arco brilhante
 * na ponta; depois fica parada e o botão acende. Com «reduzir movimento», ou se já foi desenhada nesta
 * visita, aparece completa e sem o ponto de arco. É decorativa (aria-hidden); sem JavaScript, não
 * aparece. A geometria é medida depois de `document.fonts.ready`; um ResizeObserver só a refaz.
 */
const R = 10; // raio dos cantos
const DROP = 22; // descida antes do primeiro canto
const OFFSET = 14; // distância da linha vertical à margem do texto
const PLAYED_KEY = "crwelding-weld-played";

function measure(host: HTMLElement): string | null {
  const root = host.parentElement;
  if (!root) return null;
  const rr = root.getBoundingClientRect();
  const start = document.querySelector<HTMLElement>("[data-weld-start]")?.getBoundingClientRect();
  const end = root.querySelector<HTMLElement>("[data-weld-end]")?.getBoundingClientRect();
  if (!start || !end || start.width === 0 || end.width === 0) return null;
  // O cabeçalho é fixo e o topo da página começa em y = 0: as coordenadas do início valem para o
  // topo da página, esteja a rolagem onde estiver.
  const sx = start.left + start.width / 2 - rr.left;
  const sy = start.bottom + 6;
  const ex = end.left - rr.left;
  const ey = end.top + end.height / 2 - rr.top;
  const lx = ex - OFFSET;
  if (!(sx - lx > 2 * R) || !(ey - R > sy + DROP + R)) return null;
  return [
    `M ${sx} ${sy}`,
    `V ${sy + DROP - R}`,
    `A ${R} ${R} 0 0 1 ${sx - R} ${sy + DROP}`,
    `H ${lx + R}`,
    `A ${R} ${R} 0 0 0 ${lx} ${sy + DROP + R}`,
    `V ${ey - R}`,
    `A ${R} ${R} 0 0 0 ${lx + R} ${ey}`,
    `H ${ex}`,
  ].join(" ");
}

type State = "off" | "draw" | "done";

export default function WeldLine() {
  const host = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [d, setD] = useState<string | null>(null);
  const [len, setLen] = useState(0);
  const [state, setState] = useState<State>("off");
  const mode = useRef<"draw" | "static" | null>(null);

  // 1. mede (depois das fontes) e refaz ao mudar o tamanho
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    const run = () => alive && setD(measure(el));
    document.fonts.ready.then(run);
    const ro = new ResizeObserver(run);
    ro.observe(el.parentElement as Element);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  // 2. com o caminho no DOM: comprimento e estado inicial (animar ou já pronta)
  useEffect(() => {
    if (!d || !path.current) return;
    setLen(path.current.getTotalLength());
    if (mode.current === null) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let played = false;
      try {
        played = sessionStorage.getItem(PLAYED_KEY) === "1";
      } catch {
        /* armazenamento bloqueado: desenha */
      }
      mode.current = reduced || played ? "static" : "draw";
      host.current?.parentElement?.setAttribute(
        "data-weld",
        mode.current === "draw" ? "drawing" : "static",
      );
      setState(mode.current === "draw" ? "draw" : "done");
    }
  }, [d]);

  const finish = (e: React.AnimationEvent) => {
    if (e.animationName !== "weld-draw") return;
    try {
      sessionStorage.setItem(PLAYED_KEY, "1");
    } catch {
      /* ignora */
    }
    host.current?.parentElement?.setAttribute("data-weld", "done");
    setState("done");
  };

  return (
    <div
      ref={host}
      className="weld"
      aria-hidden="true"
      data-state={state}
      style={{ "--len": len } as CSSProperties}
      onAnimationEnd={finish}
    >
      {d && (
        <>
          <svg>
            <path ref={path} d={d} />
          </svg>
          {state === "draw" && (
            <span className="weld__arc" style={{ offsetPath: `path("${d}")` }} />
          )}
        </>
      )}
    </div>
  );
}

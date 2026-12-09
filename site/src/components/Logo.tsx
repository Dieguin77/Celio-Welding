import mark from "@/lib/logo-mark.json";

/**
 * Símbolo (as duas formas do logotipo oficial, em vetor) e o nome em texto real, em Titillium Web:
 * o SVG oficial traz o nome como `<text>` em fonte do sistema, o que não é a fonte da marca. O nome
 * em texto é provisório até o Célio mandar o logotipo com o nome em curvas (lib/pending.json).
 */
export function LogoMark({
  className = "",
  weldStart = false,
}: {
  className?: string;
  weldStart?: boolean;
}) {
  return (
    <svg
      viewBox={mark.viewBox}
      aria-hidden="true"
      focusable="false"
      className={`logo__mark ${className}`}
      {...(weldStart ? { "data-weld-start": "" } : {})}
    >
      {mark.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export default function Logo({ weldStart = false }: { weldStart?: boolean }) {
  return (
    <span className="logo">
      <LogoMark weldStart={weldStart} />
      <span className="logo__word">CR Welding</span>
    </span>
  );
}

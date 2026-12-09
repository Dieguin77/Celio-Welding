import type { CSSProperties } from "react";

/**
 * O título do topo, palavra por palavra, cada uma dentro de uma máscara (`.w` em globals.css) de onde
 * sobe ao carregar. Só CSS: o texto é o mesmo para quem lê a página (as palavras ficam separadas por
 * espaço). Um hífen também é ponto de quebra («High-» e «integrity»), para uma palavra composta
 * comprida não estourar a largura do celular.
 */
export default function SplitTitle({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      {text.split(" ").map((word, wi, words) => (
        <span key={wi}>
          {word.split(/(?<=-)/).map((part, pi) => (
            <span key={pi} className="w">
              <span style={{ "--i": n++ } as CSSProperties}>{part}</span>
            </span>
          ))}
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

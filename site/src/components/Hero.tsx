import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { contactAnchor, projectsPath } from "@/i18n/routes";
import { blurProps } from "@/lib/blur";
import { HERO_PHOTO, photo, photoFocus } from "@/lib/photos";
import Link from "./Link";
import SplitTitle from "./SplitTitle";
import WeldLine from "./WeldLine";

/**
 * Topo da página inicial: foto em tela cheia (o LCP), título enorme, texto e o botão de orçamento.
 * Entrada: a foto assenta, o título sobe por palavras, a linha de solda se desenha do símbolo até o
 * botão (WeldLine) e o botão acende. Tudo visível desde o primeiro quadro; só CSS, menos a solda.
 */
export default function Hero({ lang, m }: { lang: Locale; m: Messages["home"]["hero"] }) {
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <div className="hero__photo">
        <Image
          src={photo(HERO_PHOTO)}
          {...blurProps(HERO_PHOTO)}
          alt={m.imageAlt}
          style={{ objectPosition: photoFocus(HERO_PHOTO) }}
          fill
          priority
          sizes="100vw"
        />
      </div>
      <div className="hero__veil" />
      <div className="wrap hero__inner">
        <h1 id="hero-titulo" className="t-display">
          <SplitTitle text={m.title} />
        </h1>
        <p className="hero__lead t-lead">{m.lead}</p>
        <div className="hero__actions">
          <Link href={contactAnchor(lang)} className="btn" data-weld-end>
            {m.quote}
          </Link>
          <Link href={projectsPath(lang)} className="link-line">
            {m.projects}
          </Link>
        </div>
        {/* marcador do <link rel="expect"> da página: o navegador só desenha depois de lê-lo */}
        <span id="hero-fim" />
      </div>
      <WeldLine />
    </section>
  );
}

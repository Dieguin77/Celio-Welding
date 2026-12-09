import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import Reveal from "@/components/Reveal";
import WeldStep from "@/components/WeldStep";
import { localeFromSegment } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { homePath, projectsPath } from "@/i18n/routes";
import { ogImage, pageMetadata } from "@/i18n/seo";
import { blurProps } from "@/lib/blur";
import { organizationJsonLd } from "@/lib/jsonld";
import { photo, photoFocus, type PhotoId } from "@/lib/photos";
import { company } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = localeFromSegment((await params).lang);
  if (!lang) return {};
  const m = getMessages(lang);
  return pageMetadata({
    lang,
    title: m.meta.home.title,
    absoluteTitle: true,
    description: m.meta.home.description,
    siteName: company.name,
    pathFor: homePath,
    image: ogImage("home", m.meta.home.ogAlt),
  });
}

/** As três fotos do trecho «Projetos»: da maior (esquerda) às duas menores (direita). */
const TEASER: PhotoId[] = ["06", "13", "03"];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = localeFromSegment((await params).lang);
  if (!lang) notFound();
  const m = getMessages(lang);
  const h = m.home;

  return (
    <>
      {/* Sem isto o navegador podia desenhar a página com o topo lido só em parte e o bloco, alinhado
          embaixo, subir à medida que crescia (CLS). O <link> pede para só desenhar depois de ler o
          fim do topo (#hero-fim); Chrome e Edge cumprem, os outros ignoram. Só na página inicial. */}
      <link rel="expect" href="#hero-fim" blocking="render" />
      <JsonLd data={organizationJsonLd(lang)} />

      <Hero lang={lang} m={h.hero} />

      <WeldStep />

      <section
        aria-labelledby="servicos-titulo"
        className="section"
        style={{ paddingTop: "clamp(3rem, 2rem + 4vw, 6rem)" }}
      >
        <div className="wrap grid12 split-services">
          <h2 id="servicos-titulo" className="t-h2 a sticky-a">
            {h.services.title}
          </h2>
          <ul className="b">
            {h.services.items.map((s) => (
              <li key={s.name} className="service">
                <h3 className="t-h3">{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <figure className="band-photo">
        <Reveal className="fill">
          <div className="fill">
            <Image
              src={photo("09")}
              {...blurProps("09")}
              alt={h.band.alt}
              fill
              sizes="100vw"
              style={{ objectFit: "cover", objectPosition: photoFocus("09") }}
            />
          </div>
        </Reveal>
        <figcaption className="wrap t-cap" style={{ color: "var(--color-fg)" }}>
          {h.band.caption}
        </figcaption>
      </figure>

      <section aria-labelledby="materiais-titulo" className="section bg-band">
        <div className="wrap grid12 split-materials">
          <div className="a">
            <h2 id="materiais-titulo" className="t-h3 t-muted">
              {h.materials.title}
            </h2>
            <ul style={{ marginTop: "clamp(1.5rem, 1rem + 2vw, 3rem)" }}>
              {h.materials.items.map((item) => (
                <li key={item} className="material t-h1">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="b" style={{ alignSelf: "end" }}>
            <p className="t-h3">{h.materials.marketsTitle}</p>
            <p className="t-muted mt-3">{h.materials.marketsText}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="projetos-titulo" className="section">
        <div className="wrap">
          <div
            className="grid12"
            style={{ alignItems: "end", marginBottom: "clamp(2rem, 1rem + 3vw, 4rem)" }}
          >
            <div style={{ gridColumn: "1 / -1" }}>
              <h2 id="projetos-titulo" className="t-h2">
                {h.teaser.title}
              </h2>
              <p className="t-lead t-muted measure mt-4">{h.teaser.text}</p>
            </div>
          </div>
          <div className="teaser">
            {TEASER.map((id, i) => (
              <Reveal key={id} className={`t${i + 1}`} delay={i * 120}>
                <Link
                  href={projectsPath(lang)}
                  aria-label={`${m.photos[id].title}: ${h.teaser.link}`}
                >
                  <div className="ph">
                    <Image
                      src={photo(id)}
                      {...blurProps(id)}
                      alt={m.photos[id].alt}
                      fill
                      sizes={
                        i === 0
                          ? "(min-width: 768px) 58vw, 100vw"
                          : "(min-width: 768px) 42vw, 100vw"
                      }
                      style={{ objectFit: "cover", objectPosition: photoFocus(id) }}
                    />
                  </div>
                  <p className="t-cap" style={{ marginTop: "0.85rem" }}>
                    {m.photos[id].title}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
          <p style={{ marginTop: "clamp(2rem, 1rem + 3vw, 4rem)" }}>
            <Link href={projectsPath(lang)} className="link-line t-lead">
              {h.teaser.link}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

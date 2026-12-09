import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProjectsGallery, { type GalleryPhoto } from "@/components/ProjectsGallery";
import WeldStep from "@/components/WeldStep";
import { localeFromSegment, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { allSectionParams, homePath, pagePath, resolvePage, type PageId } from "@/i18n/routes";
import { ogImage, pageMetadata } from "@/i18n/seo";
import { blurOf } from "@/lib/blur";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { detailPhotos, railPhotos, type PhotoId } from "@/lib/photos";
import { company } from "@/lib/site";

// Páginas internas localizadas (/{lang}/{segmento}/). O segmento muda com o idioma, por isso é um
// segmento dinâmico; só se geram os pares de `allSectionParams` (os outros dão 404). Cada página
// pronta em routes.ts (`ready`) tem aqui o seu título e a sua descrição.
export function generateStaticParams() {
  return allSectionParams();
}

export const dynamicParams = false;

function pageTexts(lang: Locale, id: PageId) {
  const m = getMessages(lang);
  switch (id) {
    case "projects":
      return {
        title: m.meta.projects.title,
        description: m.meta.projects.description,
        ogAlt: m.meta.projects.ogAlt,
      };
    default:
      return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[section]">): Promise<Metadata> {
  const p = await params;
  const lang = localeFromSegment(p.lang);
  const id = lang && resolvePage(lang, p.section);
  const texts = lang && id ? pageTexts(lang, id) : null;
  if (!lang || !id || !texts) return {};
  return pageMetadata({
    lang,
    title: texts.title,
    description: texts.description,
    siteName: company.name,
    pathFor: (l) => pagePath(l, id),
    image: ogImage("projects", texts.ogAlt),
  });
}

export default async function InnerPage({ params }: PageProps<"/[lang]/[section]">) {
  const p = await params;
  const lang = localeFromSegment(p.lang);
  const id = lang && resolvePage(lang, p.section);
  if (!lang || !id) notFound();
  const m = getMessages(lang);

  const toGallery = (ids: PhotoId[]): GalleryPhoto[] =>
    ids.map((photoId) => ({ id: photoId, ...m.photos[photoId], blur: blurOf(photoId) }));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: m.nav.home, path: homePath(lang) },
          { name: m.nav.projects, path: pagePath(lang, "projects") },
        ])}
      />
      <header className="page-hero">
        <div className="wrap">
          <h1 className="t-display">{m.projects.hero.title}</h1>
          <p className="t-lead">{m.projects.hero.lead}</p>
        </div>
        <div style={{ marginTop: "clamp(2rem, 1.25rem + 3vw, 3.5rem)" }}>
          <WeldStep split="calc(var(--gutter) + 8%)" />
        </div>
      </header>
      <ProjectsGallery
        rail={toGallery(railPhotos)}
        details={toGallery(detailPhotos)}
        railLabel={m.projects.railLabel}
        detailsTitle={m.projects.details.title}
        texts={m.gallery}
      />
    </>
  );
}

import type { Metadata } from "next";
import { ogImage, OG_SIZE, type OgImage } from "@/lib/og";
import { NOINDEX } from "@/lib/preview";
import { localeInfo, locales, type Locale } from "./config";
import { languageAlternates } from "./routes";

/**
 * Metadados de uma página localizada: canonical, hreflang (+ x-default), Open Graph e cartão do X.
 * `pathFor(lang)` devolve o caminho da MESMA página em cada idioma.
 */
export function pageMetadata({
  lang,
  title,
  absoluteTitle,
  description,
  siteName,
  pathFor,
  image,
}: {
  lang: Locale;
  title: string;
  /** true = não aplicar o modelo "%s | CR Welding" (página inicial) */
  absoluteTitle?: boolean;
  description: string;
  siteName: string;
  pathFor: (lang: Locale) => string;
  image: OgImage;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteName}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: pathFor(lang), languages: languageAlternates(pathFor) },
    openGraph: {
      type: "website",
      locale: localeInfo[lang].ogLocale,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeInfo[l].ogLocale),
      siteName,
      title: fullTitle,
      description,
      url: pathFor(lang),
      images: [{ ...OG_SIZE, url: image.url, alt: image.alt, type: "image/jpeg" }],
    },
    twitter: { card: "summary_large_image" },
    // prévia para o cliente (NEXT_PUBLIC_NOINDEX=1): fora dos motores de pesquisa
    ...(NOINDEX ? { robots: { index: false, follow: false } } : {}),
  };
}

export { ogImage };

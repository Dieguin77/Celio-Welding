import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header, { type NavItem } from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import { localeFromSegment, localeSegment, locales } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { contactAnchor, homePath, pageIds, pagePath } from "@/i18n/routes";
import { NOINDEX } from "@/lib/preview";
import { SITE_URL } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const dynamicParams = false;

// `lang` é o segmento do endereço (`pt-br`), não o id do idioma (`pt-BR`): ver `localeSegment`.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang: localeSegment(lang) }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = localeFromSegment((await params).lang);
  if (!lang) return {};
  const m = getMessages(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: m.meta.home.title, template: `%s | ${m.meta.siteName}` },
    description: m.meta.home.description,
    ...(NOINDEX ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = { themeColor: "#00010d", colorScheme: "dark" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = localeFromSegment((await params).lang);
  if (!lang) notFound();
  const m = getMessages(lang);
  // menu: só as páginas que já existem (routes.ts → ready)
  const nav: NavItem[] = pageIds.map((id) => ({
    id,
    href: pagePath(lang, id),
    label: m.nav[id as keyof typeof m.nav],
  }));

  return (
    <html lang={lang} className={fontVariables}>
      <body>
        {/* sem JavaScript, nada fica escondido à espera de uma animação */}
        <noscript>
          <style>
            {
              ".reveal>*,.reveal img{clip-path:none!important;transform:none!important;transition:none!important}.w>span,.hero__lead,.hero__actions>*{animation:none!important}"
            }
          </style>
        </noscript>
        <a href="#conteudo" className="skip">
          {m.header.skip}
        </a>
        <SmoothScroll />
        <Header
          lang={lang}
          labels={m.header}
          nav={nav}
          homeHref={homePath(lang)}
          quoteHref={contactAnchor(lang)}
        />
        <main id="conteudo">{children}</main>
        <Footer lang={lang} m={m.footer} header={m.header} nav={nav} />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { defaultLocale, localeInfo, locales } from "@/i18n/config";
import { homePath } from "@/i18n/routes";
import { SITE_URL } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

// Layout raiz só para "/": a página inicial verdadeira de cada idioma vive em app/[lang].
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CR Welding",
  // "/" não tem conteúdo próprio: fica fora dos resultados e aponta para a versão por defeito
  robots: { index: false, follow: true },
  alternates: {
    canonical: homePath(defaultLocale),
    languages: {
      ...Object.fromEntries(locales.map((l) => [localeInfo[l].hrefLang, homePath(l)])),
      "x-default": homePath(defaultLocale),
    },
  },
};

export const viewport: Viewport = { themeColor: "#00010d", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={defaultLocale} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}

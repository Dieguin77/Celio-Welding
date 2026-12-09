import type { Metadata, Viewport } from "next";
import Link from "@/components/Link";
import Logo from "@/components/Logo";
import WeldStep from "@/components/WeldStep";
import { defaultLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { homePath } from "@/i18n/routes";
import { fontVariables } from "./fonts";
import "./globals.css";

// Página 404 de todo o site (out/404.html, que o alojamento serve com o código 404 para qualquer
// endereço desconhecido). É um `global-not-found` (next.config.ts: `experimental.globalNotFound`)
// porque o site tem dois layouts raiz. Um endereço desconhecido não diz o idioma: mostra os três,
// cada bloco com o seu `lang`. Não passa por nenhum layout, por isso traz as fontes e o CSS.
export const metadata: Metadata = {
  title: `${getMessages(defaultLocale).notFound.title} | CR Welding`,
};
export const viewport: Viewport = { themeColor: "#00010d", colorScheme: "dark" };

export default function GlobalNotFound() {
  const blocks = [defaultLocale, ...locales.filter((l) => l !== defaultLocale)].map((lang) => ({
    lang,
    t: getMessages(lang).notFound,
  }));
  return (
    <html lang={defaultLocale} className={fontVariables}>
      <body>
        <main className="wrap" style={{ minHeight: "100dvh", paddingBlock: "4rem" }}>
          <Link href={homePath(defaultLocale)} aria-label="CR Welding">
            <Logo />
          </Link>
          <div style={{ marginBlock: "3rem" }}>
            <WeldStep />
          </div>
          <div className="grid12">
            {blocks.map(({ lang, t }, i) => (
              <section
                key={lang}
                lang={lang}
                style={{ gridColumn: i === 0 ? "1 / -1" : undefined }}
              >
                <h1 className={i === 0 ? "t-h1" : "t-h3"}>{t.title}</h1>
                <p className="t-muted" style={{ marginTop: "0.5rem" }}>
                  {t.text}
                </p>
                <Link
                  href={homePath(lang)}
                  hrefLang={lang}
                  className="link-line"
                  style={{ marginTop: "0.75rem" }}
                >
                  {t.home}
                </Link>
              </section>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}

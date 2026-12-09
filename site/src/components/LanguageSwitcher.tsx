"use client";

import Link from "@/components/Link";
import { usePathname, useRouter } from "next/navigation";
import { LOCALE_STORAGE_KEY, localeInfo, locales, type Locale } from "@/i18n/config";
import { alternatePath, canonicalPathname } from "@/i18n/routes";

/*
 * Idioma em três ligações (PT · EN · NL). Nomes acessíveis (WCAG 2.5.3): o nome contém o texto
 * visível («PT Português»); a lista tem o rótulo do idioma e o atual leva aria-current.
 * A escolha explícita é guardada e só é lida na entrada por «/».
 */
function remember(lang: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, lang);
  } catch {
    /* modo privado: a URL continua a mandar */
  }
}

export default function LanguageSwitcher({
  lang,
  label,
  onNavigate,
  className = "lang",
}: {
  lang: Locale;
  label: string;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = canonicalPathname(usePathname());
  const router = useRouter();
  return (
    <ul aria-label={label} className={className}>
      {locales.map((l) => {
        const href = alternatePath(pathname, l);
        return (
          <li key={l}>
            <Link
              href={href}
              hrefLang={localeInfo[l].hrefLang}
              lang={localeInfo[l].hrefLang}
              aria-current={l === lang ? "true" : undefined}
              onClick={(e) => {
                remember(l);
                onNavigate?.();
                const hash = window.location.hash;
                if (hash && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault();
                  router.push(href + hash);
                }
              }}
            >
              {localeInfo[l].code}
              <span className="sr-only"> {localeInfo[l].name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

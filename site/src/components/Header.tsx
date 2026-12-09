"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { canonicalPathname } from "@/i18n/routes";
import { lockScroll } from "@/lib/scroll";
import { CloseIcon, MenuIcon } from "./Icons";
import LanguageSwitcher from "./LanguageSwitcher";
import Link from "./Link";
import Logo from "./Logo";

export type NavItem = { id: string; href: string; label: string };

const same = (a: string, b: string) => a.replace(/\/$/, "") === b.replace(/\/$/, "");

/** Elementos focáveis visíveis e não inertes dentro de `root`, pela ordem do documento. */
function focusables(root: HTMLElement | null) {
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]"),
  );
}

/**
 * Cabeçalho: transparente sobre a foto do topo, sólido (carbono com desfoque) depois de rolar ou com
 * o menu aberto. No celular o menu abre em tela cheia: o resto da página fica inerte, Esc fecha e o
 * Tab dá a volta dentro do cabeçalho.
 */
export default function Header({
  lang,
  labels,
  nav,
  homeHref,
  quoteHref,
}: {
  lang: Locale;
  labels: Messages["header"];
  nav: NavItem[];
  homeHref: string;
  quoteHref: string;
}) {
  const pathname = canonicalPathname(usePathname());
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // menu aberto: sem rolagem da página
  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) burger.current?.focus();
  }, []);

  // foco no menu, fundo inerte, Esc fecha, Tab dá a volta
  useEffect(() => {
    if (!open) return;
    focusables(menu.current)[0]?.focus();
    const background = [...document.body.children].filter(
      (el) =>
        el !== header.current &&
        !/^(SCRIPT|NOSCRIPT|STYLE)$/.test(el.tagName) &&
        !el.localName.includes("-"),
    );
    for (const el of background) el.setAttribute("inert", "");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close(true);
      if (e.key !== "Tab") return;
      const items = focusables(header.current);
      if (items.length === 0) return;
      const [first, last] = [items[0], items[items.length - 1]];
      const outside = !header.current?.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      for (const el of background) el.removeAttribute("inert");
    };
  }, [open, close]);

  // a partir de md o menu do celular deixa de existir: fecha-o
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const onChange = () => wide.matches && close(false);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [close]);

  return (
    <header ref={header} className="site-header" data-solid={scrolled || open}>
      <div className="wrap site-header__row">
        <Link href={homeHref} aria-label={labels.home} onClick={() => close(false)}>
          <Logo weldStart />
        </Link>

        <nav aria-label={labels.mainNav} className="nav-desktop">
          {nav.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="nav-link"
              aria-current={same(pathname, item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <LanguageSwitcher lang={lang} label={labels.language} />
          <Link href={quoteHref} className="btn btn--sm">
            {labels.quote}
          </Link>
        </nav>

        <button
          ref={burger}
          type="button"
          className="burger"
          aria-label={open ? labels.closeMenu : labels.openMenu}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => (open ? close(true) : setOpen(true))}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <nav ref={menu} id="menu-mobile" aria-label={labels.mainNav} className="menu-mobile">
          {nav.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="item t-h2"
              aria-current={same(pathname, item.href) ? "page" : undefined}
              onClick={() => close(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-8">
            <Link href={quoteHref} className="btn" onClick={() => close(false)}>
              {labels.quote}
            </Link>
          </div>
          <LanguageSwitcher
            lang={lang}
            label={labels.language}
            className="lang mt-8"
            onNavigate={() => close(false)}
          />
        </nav>
      )}
    </header>
  );
}

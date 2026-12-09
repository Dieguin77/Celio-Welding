import { fmt, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { SHOW_PENDING } from "@/lib/pending";
import { company } from "@/lib/site";
import LanguageSwitcher from "./LanguageSwitcher";
import Link from "./Link";
import Logo from "./Logo";
import type { NavItem } from "./Header";
import WeldStep from "./WeldStep";

/**
 * Rodapé de todas as páginas, com o bloco de contato (#contato): para onde vai «Pedir orçamento».
 * O telefone fica oculto até o Célio confirmar o número (lib/pending.json); com
 * NEXT_PUBLIC_SHOW_PENDING=1 aparece uma etiqueta tracejada, só para a revisão com o cliente.
 */
export default function Footer({
  lang,
  m,
  header,
  nav,
}: {
  lang: Locale;
  m: Messages["footer"];
  header: Messages["header"];
  nav: NavItem[];
}) {
  const mail = `mailto:${company.email}?subject=${encodeURIComponent(m.mailSubject)}`;
  return (
    <footer className="footer">
      <WeldStep split="calc(var(--gutter) + 26%)" />
      <section id="contato" aria-labelledby="contato-titulo" className="section">
        <div className="wrap grid12 split-footer">
          <div className="a">
            <h2 id="contato-titulo" className="t-h1">
              {m.title}
            </h2>
            <p className="t-lead t-muted measure mt-6">{m.text}</p>
            <a href={mail} className="btn mt-10">
              {fmt(m.mailLabel, { email: company.email })}
            </a>
          </div>
          <dl className="b">
            <dt>{m.addressLabel}</dt>
            <dd>
              <address className="not-italic">
                {company.address.street}
                <br />
                {company.address.postalCode} {company.address.city}
              </address>
            </dd>
            <dt>{m.emailLabel}</dt>
            <dd>
              <a href={mail} className="link-line">
                {company.email}
              </a>
            </dd>
            {company.phone === null && SHOW_PENDING && (
              <dd>
                <span className="pending-tag">{m.pendingTag}</span>
              </dd>
            )}
          </dl>
        </div>
      </section>
      <div className="wrap">
        <div className="footer__bottom">
          <Link href={nav[0]?.href ?? "/"} aria-label={header.home}>
            <Logo />
          </Link>
          <nav aria-label={m.navLabel} className="footer__nav">
            {nav.map((item) => (
              <Link key={item.id} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <LanguageSwitcher lang={lang} label={header.language} />
          <p className="t-muted">{fmt(m.rights, { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}

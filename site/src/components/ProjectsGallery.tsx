"use client";

import Image, { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { lqip } from "@/lib/lqip";
import { photo, type PhotoId } from "@/lib/photos";
import { lockScroll, scrollToY } from "@/lib/scroll";
import { ChevronIcon, CloseIcon } from "./Icons";
import Reveal from "./Reveal";

export type GalleryPhoto = { id: PhotoId; title: string; alt: string; blur?: string };

// o trilho só anda na horizontal com computador, mouse e sem «reduzir movimento» (a mesma regra do CSS)
const RAIL_QUERY =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Projetos: um trilho de fotos grandes que, no computador, desliza na horizontal enquanto a página
 * rola (seção `position: sticky` com altura calculada no CSS, sem biblioteca de animação); no celular
 * é uma lista normal. Abaixo, os detalhes verticais. Qualquer foto abre o lightbox (todas, em ordem).
 */
export default function ProjectsGallery({
  rail,
  details,
  railLabel,
  detailsTitle,
  texts,
}: {
  rail: GalleryPhoto[];
  details: GalleryPhoto[];
  railLabel: string;
  detailsTitle: string;
  texts: Messages["gallery"];
}) {
  const all = [...rail, ...details];
  const [current, setCurrent] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDialogElement | null>(null);
  const touchX = useRef<number | null>(null);
  const open = current !== null;

  // ---- trilho horizontal ----
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const railOn = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia(RAIL_QUERY);
    let raf = 0;
    const update = () => {
      raf = 0;
      const t = track.current;
      const o = outer.current;
      if (!t || !o) return;
      if (!railOn.current) {
        t.style.transform = "";
        return;
      }
      const total = o.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -o.getBoundingClientRect().top / total)) : 0;
      const travel = Math.max(0, t.offsetWidth - document.documentElement.clientWidth);
      t.style.transform = `translate3d(${-p * travel}px, 0, 0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onChange = () => {
      railOn.current = mq.matches;
      schedule();
    };
    railOn.current = mq.matches;
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", onChange);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  // Foco pelo teclado num cartão que está fora da tela: a página rola até ele.
  const onCardFocus = (e: React.FocusEvent<HTMLElement>) => {
    const o = outer.current;
    const t = track.current;
    const card = e.currentTarget.closest("li");
    if (!railOn.current || !o || !t || !card) return;
    const travel = t.offsetWidth - document.documentElement.clientWidth;
    if (travel <= 0) return;
    const pad = parseFloat(getComputedStyle(t).paddingLeft) || 0;
    const shift = Math.min(travel, Math.max(0, card.offsetLeft - pad));
    const total = o.offsetHeight - window.innerHeight;
    scrollToY(o.getBoundingClientRect().top + window.scrollY + (shift / travel) * total);
  };

  // ---- lightbox ----
  const preloaded = useRef(new Set<string>());
  const preload = useCallback((id: PhotoId) => {
    if (preloaded.current.has(id)) return;
    preloaded.current.add(id);
    const { props } = getImageProps({ src: photo(id), alt: "", fill: true, sizes: "100vw" });
    const img = new window.Image();
    img.decoding = "async";
    if (props.sizes) img.sizes = props.sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
  }, []);
  useEffect(() => {
    if (current === null || all.length < 2) return;
    preload(all[(current + 1) % all.length].id);
    preload(all[(current - 1 + all.length) % all.length].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, preload]);

  const close = useCallback(() => {
    // sai do modo modal ANTES de focar o botão: com o <dialog> aberto o resto da página é inerte
    dialog.current?.close();
    opener.current?.focus();
    setCurrent(null);
  }, []);
  const go = useCallback(
    (dir: 1 | -1) => setCurrent((c) => (c === null ? c : (c + dir + all.length) % all.length)),
    [all.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Tab") {
        // o <dialog> já isola o fundo; isto só dá a volta no fim e no começo
        const buttons = [...(dialog.current?.querySelectorAll("button") ?? [])];
        const [first, last] = [buttons[0], buttons[buttons.length - 1]];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    lockScroll(true);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go]);

  const openAt = (i: number) => (e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    setCurrent(i);
  };

  return (
    <>
      <div ref={outer} className="rail" style={{ "--n": rail.length } as React.CSSProperties}>
        <div className="rail__sticky">
          <ul ref={track} className="rail__track" aria-label={railLabel}>
            {rail.map((p, i) => (
              <li key={p.id} className="rail__card">
                <figure>
                  <Reveal>
                    <button
                      type="button"
                      onClick={openAt(i)}
                      onFocus={onCardFocus}
                      onPointerEnter={() => preload(p.id)}
                      aria-label={fmt(texts.enlarge, {
                        n: i + 1,
                        total: all.length,
                        label: p.title,
                      })}
                    >
                      <Image
                        src={photo(p.id)}
                        {...lqip(p.blur)}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 1024px) 64vw, 100vw"
                        loading={i < 2 ? "eager" : undefined}
                      />
                    </button>
                  </Reveal>
                  <figcaption className="t-cap">{p.title}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className="rail__progress" aria-hidden="true">
            <span ref={bar} className="rail__bar" />
          </div>
        </div>
      </div>

      <section aria-labelledby="detalhes-titulo" className="section">
        <div className="wrap">
          <h2 id="detalhes-titulo" className="t-h2">
            {detailsTitle}
          </h2>
          <ul className="details" style={{ marginTop: "clamp(2rem, 1rem + 3vw, 4rem)" }}>
            {details.map((p, j) => {
              const i = rail.length + j;
              return (
                <li key={p.id} className={j === 0 ? "d1" : "d2"}>
                  <figure>
                    <Reveal delay={j * 120}>
                      <button
                        type="button"
                        onClick={openAt(i)}
                        onPointerEnter={() => preload(p.id)}
                        aria-label={fmt(texts.enlarge, {
                          n: i + 1,
                          total: all.length,
                          label: p.title,
                        })}
                      >
                        <Image
                          src={photo(p.id)}
                          {...lqip(p.blur)}
                          alt={p.alt}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                        />
                      </button>
                    </Reveal>
                    <figcaption className="t-cap">{p.title}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {current !== null && (
        // <dialog> nativo em modo modal: o foco fica preso no diálogo e o resto da página fica
        // inerte, sem código nosso. O ref abre-o antes da primeira pintura.
        <dialog
          ref={(el) => {
            dialog.current = el;
            if (el && !el.open) el.showModal();
          }}
          aria-label={texts.dialog}
          onCancel={(e) => {
            e.preventDefault(); // Esc: fecha pelo estado (desmonta e devolve o foco)
            close();
          }}
          className="lb"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="lb__bar">
            <span aria-live="polite">
              {fmt(texts.counter, { n: current + 1, total: all.length })}
            </span>
            <button type="button" onClick={close} aria-label={texts.close} className="lb__btn">
              <CloseIcon />
            </button>
          </div>
          <div className="lb__stage" onClick={close}>
            <Image
              key={all[current].id}
              src={photo(all[current].id)}
              {...lqip(all[current].blur, "contain")}
              alt={all[current].alt}
              fill
              sizes="100vw"
              priority
            />
          </div>
          <p className="lb__cap t-cap">{all[current].title}</p>
          {all.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={texts.previous}
                className="lb__btn lb__prev"
              >
                <ChevronIcon style={{ transform: "rotate(180deg)" }} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={texts.next}
                className="lb__btn lb__next"
              >
                <ChevronIcon />
              </button>
            </>
          )}
        </dialog>
      )}
    </>
  );
}

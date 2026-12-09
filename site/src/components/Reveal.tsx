"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// Um único observador para todos os elementos da página.
let observer: IntersectionObserver | null = null;
const pending = new Set<HTMLElement>();

function reveal(el: HTMLElement) {
  if (!pending.delete(el)) return;
  el.classList.add("is-visible");
  observer?.unobserve(el);
  // passada a animação, o clip-path sai (senão cortaria brilhos e foco)
  window.setTimeout(() => el.classList.add("is-done"), Number(el.dataset.wait) || 1800);
}

// Rede de segurança: quem saltou por uma âncora ou rolou depressa não viu o elemento entrar.
// Revela-o assim que fica acima da tela (já ninguém vê a animação).
let raf = 0;
function sweep() {
  raf = 0;
  for (const el of pending) if (el.getBoundingClientRect().bottom < 0) reveal(el);
}
function onScroll() {
  if (!raf && pending.size > 0) raf = requestAnimationFrame(sweep);
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  return observer;
}

/**
 * Cortina das fotos grandes: abre uma vez, ao entrar na tela. O CSS (.reveal em globals.css) fecha
 * o filho com `clip-path`; este componente só marca o elemento com .is-visible. Sem
 * IntersectionObserver, mostra tudo de imediato.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-visible", "is-done");
      return;
    }
    const io = getObserver();
    pending.add(el);
    io.observe(el);
    return () => {
      pending.delete(el);
      io.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-wait={delay + 1800}
      className={`reveal ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

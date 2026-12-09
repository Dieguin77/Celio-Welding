import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

/** Rola a página até `y` (px), com a rolagem suave se existir. */
export function scrollToY(y: number) {
  if (instance) instance.scrollTo(y, { immediate: false });
  else window.scrollTo({ top: y });
}

/** Bloqueia ou liberta a rolagem da página (menu e lightbox), com ou sem Lenis. */
export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? "hidden" : "";
  if (locked) instance?.stop();
  else instance?.start();
}

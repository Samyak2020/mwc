// shared bits for draft 6

/** section headings: Switzer semibold in mixed case, as the hero's H1 */
export const h2 = "font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance sm:text-[40px] lg:fs-u-48";

/** scroll to an element through Lenis, with a fallback */
export function lenisTo(id: string, offset = -100) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  const h = el.querySelector<HTMLElement>("h3 a, h3");
  h?.focus({ preventScroll: true });
}

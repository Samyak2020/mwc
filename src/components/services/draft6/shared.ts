// shared bits for draft 6

/** section headings: Switzer semibold in mixed case, as the hero's H1 */
export const h2 = "font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance sm:text-[40px] lg:fs-u-48";

/** scroll to a page position through Lenis, with a fallback */
export function scrollToY(y: number) {
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number) => void } }).__lenis;
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: "smooth" });
}

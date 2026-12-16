"use client";

import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { risingSky as t } from "@/lib/motion";

// The project heroes' backdrop (after unitedcarriers.com's hero): navy fading
// through the sky blue into the white page, in soft bands that bow down in
// the middle. On arrival the colour fills the whole screen; as the page
// scrolls the light climbs from below, its curve deepening, until the hero
// has dissolved into the page. Sits inside the hero (its parent) and reaches
// a little past its foot, behind the words that follow (which need `relative`).

const STOPS = 16;
const SKY_AT = 0.6; // where along the fade the pure sky blue sits

/** colour along the fade: gathers speed out of the navy, settles into the page */
const colour = (k: number) => {
  if (k <= SKY_AT) return `color-mix(in oklab, var(--color-navy), var(--color-sky) ${(100 * (k / SKY_AT) ** 1.5).toFixed(1)}%)`;
  return `color-mix(in oklab, var(--color-sky), var(--color-bg) ${(100 * (1 - (1 - (k - SKY_AT) / (1 - SKY_AT)) ** 1.7)).toFixed(1)}%)`;
};
const COLOURS = Array.from({ length: STOPS + 1 }, (_, i) => colour(i / STOPS));

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function RisingSky() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    const hero = el?.parentElement;
    if (!el || !hero) return;
    let w = 0;
    let h = 0;
    let vh = 0;
    let top = 0;
    let raf = 0;

    const draw = () => {
      raf = 0;
      const y = reduce ? 0 : Math.max(0, window.scrollY - top);
      if (y > h) return;
      const run = Math.max(1, h - vh); // scrolled this far, the sky's foot meets the screen's
      const p = reduce ? 0 : Math.min(1, y / run);
      const past = Math.max(0, y - run) * t.lift;
      // where the fade starts and ends, down the middle
      const end = h + (reduce ? 0 : vh * t.below * (1 - p)) - past;
      const start = mix(vh * t.from, h - vh * t.depth, p) - past;
      // the bands are arcs of one ellipse centred above, so they flatten as they descend
      const bow = Math.min(vh * mix(...t.bow, p), w * t.bowMax);
      const r = bow * 2.5;
      const ry = r + end - start;
      const rx = ((w / 2) * ry) / (0.8 * r);
      const stops = COLOURS.map((c, i) => `${c} ${((100 * (r + ((end - start) * i) / STOPS)) / ry).toFixed(2)}%`);
      el.style.backgroundColor = "transparent"; // else a hair of the navy shows along the foot
      el.style.backgroundImage = `radial-gradient(${rx.toFixed(1)}px ${ry.toFixed(1)}px at 50% ${(start - r).toFixed(1)}px, ${stops.join(", ")})`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const measure = () => {
      w = hero.clientWidth;
      h = el.offsetHeight;
      vh = window.innerHeight;
      top = hero.getBoundingClientRect().top + window.scrollY;
      draw();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, [reduce]);

  return <div ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -bottom-[20svh] -z-10 bg-navy" />;
}

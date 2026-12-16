"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { allServices as c } from "../allServicesData";
import { VisibilityGraphic } from "./VisibilityGraphics";
import { h2 } from "./shared";

// Cost and Schedule Visibility, after cantor8.io/products ("Institutional
// Stack"): a dark section with the heading and intro at the top and the six
// items as blue cards in a row below. On desktop the section pins and the
// page's scroll slides the row to the left; each card tilts and drops in
// proportion to its distance from the row's start, so the row runs along a
// gentle arc and every card straightens as it reaches the start. The cards
// carry circuit-trace drawings of what each item tracks. Below lg the row
// is a swipeable strip with no pinning.

// the reference's rule: a card `dist` px past the start turns dist / K degrees
// and drops 10% of its height per degree. K is set from the viewport width.
const K_PER_VW = 0.21;
const DROP_PER_DEG = 0.1; // of card height
const SCROLL_PER_PX = 1.15; // page scroll per px of row travel

// a card's height: its drawing (388 x 290) plus the words under it
const CARD_ART = 290 / 388;
const CARD_TEXT = 165;

type Geo = { card: number; gap: number; k: number; travel: number; shift: number; drop: number };

export function Draft6Visibility() {
  const v = c.visibility;
  const n = v.items.length;
  const outer = useRef<HTMLElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  // measure: cards are 26vw wide (clamped), larger when the window is tall
  // enough to leave room under them, and what is still spare is split above
  // and below; the row travels until
  // the last card reaches the start
  useLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const top = Math.max(330, Math.min(vw, 1440) / 4);
      const room = vh - top - 96;
      const base = Math.min(420, Math.max(300, vw * 0.26));
      const card = Math.max(base, Math.min(600, vw * 0.42, (room - CARD_TEXT) / CARD_ART));
      // cards grown for a tall window keep the same climb from one to the next,
      // so the one leaving stays clear of the heading
      const drop = ((base * CARD_ART + CARD_TEXT) * DROP_PER_DEG * base) / card;
      const shift = Math.max(0, (room - card * CARD_ART - CARD_TEXT) / 2);
      const gap = Math.round(Math.min(96, Math.max(48, vw * 0.055)));
      setGeo({ card, gap, k: vw * K_PER_VW, travel: (n - 1) * (card + gap), shift, drop });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [n]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (p) => -(geo?.travel ?? 0) * p);

  const intro = (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*560)] lg:items-end lg:gap-u-96">
      <h2 id="d6-visibility" className={`${h2} text-bg`}>
        {v.heading}
      </h2>
      <p className="text-lg leading-[1.55] text-bg/70">{v.intro}</p>
    </div>
  );

  return (
    <section
      ref={outer}
      data-nav-theme="dark"
      aria-labelledby="d6-visibility"
      className="transition-grid relative mt-24 bg-night text-bg lg:mt-u-160"
      // the pin: one screen plus the row's travel
      style={geo ? ({ ["--pin-h" as string]: `calc(100svh + ${Math.round(geo.travel * SCROLL_PER_PX)}px)` } as React.CSSProperties) : undefined}
    >
      {/* desktop: pinned, scroll-driven */}
      <div className="hidden lg:block lg:h-[var(--pin-h,100svh)]">
        <div className="transition-grid sticky top-0 h-svh overflow-hidden bg-night">
          <div className="shell pt-[calc(var(--u)*140)]" style={{ translate: `0 ${geo?.shift ?? 0}px` }}>
            {intro}
          </div>
          {geo && (
            <motion.ol
              style={{ x, marginTop: geo.shift }}
              className="absolute top-[max(330px,calc(var(--u)*360))] left-[30vw] flex"
              aria-label={v.heading}
            >
              {v.items.map((it, i) => (
                <TiltCard key={it.lead} i={i} n={n} lead={it.lead} text={it.text} x={x} geo={geo} />
              ))}
            </motion.ol>
          )}
        </div>
      </div>

      {/* phones and tablets: heading, then a swipeable row */}
      <div className="py-24 lg:hidden">
        <div className="shell">{intro}</div>
        <ol className="mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:scroll-px-8 [scrollbar-width:none] sm:px-8">
          {v.items.map((it, i) => (
            <li key={it.lead} className="w-[min(82vw,360px)] shrink-0 snap-start">
              <Card i={i} n={n} lead={it.lead} text={it.text} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TiltCard({ i, n, lead, text, x, geo }: { i: number; n: number; lead: string; text: string; x: MotionValue<number>; geo: Geo }) {
  const step = geo.card + geo.gap;
  const deg = useTransform(x, (v) => (i * step + v) / geo.k);
  const rotate = useTransform(deg, (d) => `${d}deg`);
  const y = useTransform(deg, (d) => d * geo.drop);
  return (
    <li className="shrink-0" style={{ width: geo.card, marginRight: geo.gap }}>
      <motion.div style={{ rotate, y }} className="h-full origin-center will-change-transform">
        <Card i={i} n={n} lead={lead} text={text} />
      </motion.div>
    </li>
  );
}

function Card({ i, n, lead, text }: { i: number; n: number; lead: string; text: string }) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[4px] bg-[linear-gradient(180deg,#1a6bd4_0%,#0c4cbb_100%)] text-bg">
      {/* the drawing on the light tile the Workstreams figures sit on */}
      <div className="relative grid aspect-[388/290] place-items-center bg-[#f4f6fa]">
        <VisibilityGraphic index={i} className="size-full" />
        <span className="absolute top-4 left-4 rounded-[2px] bg-navy/8 px-2 py-1 text-xs leading-none font-medium text-fg/65 tabular-nums">{`${i + 1}/${n}`}</span>
      </div>
      <div className="relative mt-auto p-5">
        <h3 className="text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-balance">{lead}</h3>
        <p className="mt-2 text-[15px] leading-[1.5] text-bg/80">{text}</p>
      </div>
    </article>
  );
}

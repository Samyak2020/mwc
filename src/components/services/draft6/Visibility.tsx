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

// a card's height: its drawing (388 x 290) plus the words under it, which
// scale with the card (their type is set in container units)
const CARD_ART = 290 / 388;
const CARD_TEXT = 0.46; // of card width, but never under TEXT_MIN px
const TEXT_MIN = 172; // what the words need at their smallest type
const cardH = (w: number) => w * CARD_ART + Math.max(w * CARD_TEXT, TEXT_MIN);
const CARD_MIN = 220;
const CARD_MAX = 600;

type Geo = { card: number; gap: number; k: number; travel: number; shift: number; drop: number; top: number };

/** how far the row's tilted cards reach above and below the row's top, over
 *  the whole scroll, counting only what is on screen */
function reach(card: number, gap: number, k: number, vw: number, start: number) {
  const h = cardH(card);
  const drop = h * DROP_PER_DEG;
  let lo = 0;
  let hi = h;
  // a card's left edge from just off the left of the screen to its right edge
  for (let left = -card; left <= vw; left += 8) {
    const deg = (left - start) / k;
    const a = (deg * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const cx = left + card / 2;
    const cy = h / 2 + deg * drop;
    const pt = (dx: number, dy: number) => ({ x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos });
    // the lowest and highest point of an edge that lies on screen
    const edge = (p: { x: number; y: number }, q: { x: number; y: number }, pick: (a: number, b: number) => number) => {
      const at = (x: number) => p.y + ((q.y - p.y) * (x - p.x)) / (q.x - p.x || 1);
      const x0 = Math.max(0, Math.min(p.x, q.x));
      const x1 = Math.min(vw, Math.max(p.x, q.x));
      return x0 > x1 ? null : pick(at(x0), at(x1));
    };
    const bottom = edge(pt(-card / 2, h / 2), pt(card / 2, h / 2), Math.max);
    const top = edge(pt(-card / 2, -h / 2), pt(card / 2, -h / 2), Math.min);
    if (bottom !== null) hi = Math.max(hi, bottom);
    if (top !== null) lo = Math.min(lo, top);
  }
  return { lo, hi };
}

export function Draft6Visibility() {
  const v = c.visibility;
  const n = v.items.length;
  const outer = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  // measure: the cards take the largest size (up to 42vw) at which every
  // tilted card stays on screen at every point of the scroll, between the
  // heading and the bottom of the window; what is still spare is split above
  // and below. The row travels until the last card reaches the start.
  useLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const h = head.current;
      const headBottom = h ? h.offsetTop + h.offsetHeight : 250;
      const top = headBottom + Math.min(96, Math.max(40, vh * 0.1));
      const floor = vh - Math.min(56, Math.max(24, vh * 0.05)); // lowest a card may reach
      const ceil = headBottom + 16; // highest a leaving card may reach
      const gap = Math.round(Math.min(96, Math.max(48, vw * 0.055)));
      const start = vw * 0.3;
      // the size the cards read best at; on a short window the arc gets
      // gentler (fewer degrees per px) before the cards get smaller than this
      const want = Math.min(420, Math.max(300, vw * 0.26));
      const fits = (w: number, k: number) => {
        const r = reach(w, gap, k, vw, start);
        return top + r.hi <= floor && top + r.lo >= ceil;
      };
      // 0 when even the smallest card would run off the screen
      const largest = (k: number) => {
        if (!fits(CARD_MIN, k)) return 0;
        let card = CARD_MIN;
        for (let lo = CARD_MIN, hi = Math.min(CARD_MAX, vw * 0.42); hi - lo > 2; ) {
          const mid = (lo + hi) / 2;
          if (fits(mid, k)) lo = card = mid;
          else hi = mid;
        }
        return card;
      };
      let k = vw * K_PER_VW;
      let card = largest(k);
      // up to twice as gentle for size; further only on a window so short
      // the smallest cards would otherwise run off it
      for (let m = 1.25; (card < want && m <= 2) || (card === 0 && m <= 6); m += 0.25) {
        k = vw * K_PER_VW * m;
        card = largest(k);
      }
      card = Math.round(card || CARD_MIN);
      const shift = Math.max(0, (floor - (top + reach(card, gap, k, vw, start).hi)) / 2);
      setGeo({ card, gap, k, travel: (n - 1) * (card + gap), shift, drop: cardH(card) * DROP_PER_DEG, top });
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
          <div ref={head} className="shell pt-[calc(var(--u)*140)]" style={{ translate: `0 ${geo?.shift ?? 0}px` }}>
            {intro}
          </div>
          {geo && (
            <motion.ol
              style={{ x, top: geo.top + geo.shift }}
              className="absolute left-[30vw] flex"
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
    <li className="shrink-0" style={{ width: geo.card, height: cardH(geo.card), marginRight: geo.gap }}>
      <motion.div style={{ rotate, y }} className="h-full origin-center will-change-transform">
        <Card i={i} n={n} lead={lead} text={text} />
      </motion.div>
    </li>
  );
}

function Card({ i, n, lead, text }: { i: number; n: number; lead: string; text: string }) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[4px] [container-type:inline-size] bg-[linear-gradient(180deg,#1a6bd4_0%,#0c4cbb_100%)] text-bg">
      {/* the drawing on the light tile the Workstreams figures sit on */}
      <div className="relative grid aspect-[388/290] place-items-center bg-[#f4f6fa]">
        <VisibilityGraphic index={i} className="size-full" />
        <span className="absolute top-4 left-4 rounded-[2px] bg-navy/8 px-2 py-1 text-xs leading-none font-medium text-fg/65 tabular-nums">{`${i + 1}/${n}`}</span>
      </div>
      <div className="relative mt-auto p-[clamp(14px,5.3cqw,20px)]">
        <h3 className="text-[clamp(17px,5.9cqw,22px)] leading-[1.2] font-medium tracking-[-0.01em] text-balance">{lead}</h3>
        <p className="mt-2 text-[clamp(13px,4cqw,15px)] leading-[1.5] text-bg/80">{text}</p>
      </div>
    </article>
  );
}

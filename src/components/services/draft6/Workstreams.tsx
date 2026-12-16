"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Rise } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";
import { Blueprint } from "@/components/nav/Blueprint";
import { HairlineFigure, type FigureName } from "./hairline/HairlineFigure";
import { h2, scrollToY } from "./shared";
import { WsDefs } from "./WsDefs";

// The Workstreams. On desktop the whole section pins: heading and intro on top,
// a list of the eight on a rail at the left marking the one being read, and a
// stage at the right where each Workstream's card slides up over the one before
// it as the page scrolls. A card holds the name and line beside a Hairline
// figure: an isometric drawing of what that Workstream does, which answers the
// pointer. Below that size (or in a very short window) the cards stick and
// overlap on their own as the page scrolls. The figures are shaded
// like the nav's industry drawings (pale gradient tops, darker sides, edges
// only hinted, grainy sky accents, a soft shadow, a faded blueprint below);
// the shading lives in globals.css under .ws-figure, the gradients in WsDefs. Phones
// drop the list and stack text over drawing.

const N = c.workstreams.items.length;
// the pinned scroll, in cards: each step holds for a moment, then the next card
// slides over it; the last one holds before the section lets go
const HOLD = 0.3;
const STEPS = N - 1 + HOLD;
const STEP = 62; // svh of scroll per card

const PIN = "(min-width: 1024px) and (min-height: 620px)"; // as the pin: variant in globals.css
const ids = c.workstreams.items.map((_, i) => `d6-ws-${i + 1}`);

// one Hairline figure per Workstream, in the doc's order
const FIGURES: FigureName[] = ["contract", "baseline", "schedule", "floors", "lockout", "docket", "review", "cutover"];

export function Draft6Workstreams() {
  const w = c.workstreams;
  const [active, setActive] = useState(0);
  // waiting cards sit at 112%, far enough down to take their shadow out of the stage
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  // slide the cards with the scroll when pinned; either way, mark the one being read
  useEffect(() => {
    const el = track.current;
    const cards = [...(list.current?.children ?? [])] as HTMLElement[];
    if (!el || !cards.length) return;
    const pin = window.matchMedia(PIN);
    let raf = 0;
    const update = () => {
      raf = 0;
      let on = 0;
      if (pin.matches) {
        const t = (-el.getBoundingClientRect().top / (el.offsetHeight - window.innerHeight)) * STEPS;
        cards.forEach((card, k) => {
          if (!k) return;
          const over = Math.min(1, Math.max(0, (t - (k - 1) - HOLD) / (1 - HOLD)));
          card.style.setProperty("--y", `${((1 - over) * 112).toFixed(2)}%`);
          if (over > 0.5) on = k;
        });
      } else {
        cards.forEach((card, k) => {
          if (card.getBoundingClientRect().top <= 180) on = k;
        });
      }
      setActive(on);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // where the page sits when card i is on top
  const go = (i: number) => {
    const el = track.current;
    const ol = list.current;
    if (!el || !ol) return;
    const top = (n: HTMLElement) => n.getBoundingClientRect().top + window.scrollY;
    const y = window.matchMedia(PIN).matches ? top(el) + ((el.offsetHeight - window.innerHeight) * (i + (i ? 0.1 : 0))) / STEPS : top(ol) + (ol.offsetHeight / N) * i - 96;
    scrollToY(y);
  };

  return (
    <section id="workstreams" data-nav-theme="light" aria-labelledby="d6-ws-heading" className="relative shell pt-24 lg:pt-u-160 pin:pt-[calc(var(--u)*48)]">
      <WsDefs />
      <div ref={track} className="pin:h-[calc(100svh+var(--run)*1svh)]" style={{ "--run": STEP * STEPS } as CSSProperties}>
        <div className="pin:sticky pin:top-0 pin:flex pin:h-svh pin:flex-col pin:justify-center pin:pt-[clamp(88px,12.5svh,124px)] pin:pb-[clamp(20px,4svh,48px)]">
          <div className="max-w-[720px] pin:grid pin:max-w-none pin:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] pin:items-end pin:gap-x-u-72">
            <h2 id="d6-ws-heading" className={h2}>
              {w.heading}
            </h2>
            <Rise as="p" order={1} className="mt-5 text-lg leading-[1.55] text-fg/65 lg:mt-6 pin:mt-0 pin:text-base">
              {w.intro}
            </Rise>
          </div>

          <div className="mt-12 grid gap-x-10 lg:mt-u-72 lg:grid-cols-[calc(var(--u)*220)_minmax(0,1fr)] lg:gap-x-u-48 pin:mt-[clamp(20px,4.5svh,48px)] pin:min-h-0 pin:flex-1">
            {/* the list: pinned on desktop */}
            <div className="hidden lg:block">
              {/* a rail down the left; each entry hangs off it on a tick, the one being
              read on a longer, darker tick with the rail darkened beside it */}
              <ol className="sticky top-[calc(var(--u)*120)] pin:static flex flex-col gap-1 border-l border-fg/15">
                {w.items.map((it, i) => {
                  const on = i === active;
                  return (
                    <li key={it.lead} className="relative">
                      <span
                        aria-hidden
                        className={`absolute top-0 bottom-0 -left-px w-[2px] origin-center bg-fg transition-transform duration-[var(--duration-base)] ${on ? "scale-y-100" : "scale-y-0"}`}
                      />
                      <a
                        href={`#${ids[i]}`}
                        aria-current={on ? "true" : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          e.nativeEvent.stopImmediatePropagation(); // or Lenis follows the #link too, to a card that has not risen yet
                          go(i);
                        }}
                        className={`group flex items-start gap-2.5 rounded-[2px] py-1.5 text-[15px] leading-[1.3] transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
                          on ? "text-fg" : "text-fg/50 hover:text-fg/80"
                        }`}
                      >
                        {/* the tick: a fixed slot, so the label holds still as its tick grows */}
                        <span aria-hidden className="mt-[9px] flex w-4 shrink-0">
                          <span className={`h-px transition-[width,background-color] duration-[var(--duration-base)] ${on ? "w-4 bg-fg" : "w-2.5 bg-fg/30 group-hover:bg-fg/55"}`} />
                        </span>
                        {it.lead}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* the cards: equal heights, so each covers the last whole */}
            <ol ref={list} className="grid auto-rows-fr gap-4 lg:gap-6 pin:relative pin:block pin:overflow-clip pin:rounded-[4px]">
              {w.items.map((it, i) => {
                return (
                  <li
                    key={it.lead}
                    id={ids[i]}
                    style={{ "--y": i ? "112%" : "0%" } as CSSProperties}
                    className="sticky top-16 grid content-start gap-4 overflow-hidden rounded-[4px] bg-bg shadow-[0_-6px_20px_-4px_rgb(0_20_64/0.05)] max-sm:-mx-4 max-sm:rounded-none md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:content-stretch md:gap-6 lg:top-24 pin:absolute pin:inset-0 pin:translate-y-(--y) pin:will-change-transform pin-tall:grid-cols-1 pin-tall:grid-rows-[auto_minmax(0,1fr)] pin-tall:gap-0"
                  >
                    <div className="px-4 pt-6 sm:px-0 md:py-9">
                      <p className="text-sm text-fg/50 tabular-nums">{`${i + 1}/${w.items.length}`}</p>
                      <h3 className="mt-3 text-[22px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance lg:text-[26px]">
                        <a
                          href={it.href}
                          onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(i)}
                          className="cta group inline-flex items-baseline gap-2 transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky"
                        >
                          {it.lead}
                          <span className="translate-y-px text-fg/50 transition-colors duration-[var(--duration-base)] group-hover:text-navy">
                            <Arrow width={16} />
                          </span>
                        </a>
                      </h3>
                      <p className="mt-4 max-w-[44ch] pin-tall:max-w-[62ch] text-base leading-[1.6] text-fg/65 sm:text-[17px]">{it.text}</p>
                    </div>
                    <div className="relative isolate grid min-h-[180px] place-items-center p-2 sm:p-4 md:min-h-[380px] lg:p-6 pin:min-h-0">
                      {/* the plans underneath, fading out to the panel's edges */}
                      <svg
                        viewBox="0 0 400 320"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden
                        className="absolute inset-0 -z-10 size-full md:[mask-image:linear-gradient(90deg,transparent,#000_35%)] pin-tall:[mask-image:linear-gradient(180deg,transparent,#000_25%)]"
                      >
                        <g mask="url(#wsg-mask)">
                          <Blueprint ox={200} oy={170} scale={1.3} variant={i} sheet={{ x0: -185, y0: -185, x1: 185, y1: 185 }} ink="#3f6db3" paper="#2089d8" paperOpacity={0.05} />
                        </g>
                      </svg>
                      <HairlineFigure name={FIGURES[i]} className="ws-figure w-full max-w-[520px] pin-tall:max-w-none max-md:mx-auto max-md:max-w-[min(100%,42svh)]" />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      <Rise className="mt-14 flex flex-col gap-3 border-t border-fg/15 pt-6 sm:flex-row sm:items-baseline sm:gap-10 lg:mt-u-72 lg:ml-[calc(var(--u)*268)]">
        <p className="text-base font-semibold">{w.alsoLabel}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {w.also.map((a) => (
            <li key={a.href}>
              <a
                href={a.href}
                className="inline-block py-0.5 text-base text-fg/65 underline decoration-fg/30 underline-offset-4 transition-[color,text-decoration-color] duration-[var(--duration-base)] hover:text-navy hover:decoration-current"
              >
                {a.label}
              </a>
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}

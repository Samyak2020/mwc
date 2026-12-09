"use client";

import { useEffect, useRef, useState } from "react";
import { Rise } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";
import { Blueprint } from "@/components/nav/Blueprint";
import { HairlineFigure, type FigureName } from "./hairline/HairlineFigure";
import { h2, lenisTo } from "./shared";

// The Workstreams (after the Concierge reference): heading and intro, then
// three columns. A list of the eight on a rail at the left stays pinned and
// marks the one being read; each entry's name and line sit in the middle, with a
// light panel to the right holding a Hairline figure: an isometric drawing of
// what that Workstream does, which answers the pointer. The figures are shaded
// like the nav's industry drawings (pale gradient tops, darker sides, edges
// only hinted, grainy sky accents, a soft shadow, a faded blueprint below);
// the shading lives in globals.css under .ws-figure, the gradients in WsDefs. Phones
// drop the list and stack entry over panel.

const ids = c.workstreams.items.map((_, i) => `d6-ws-${i + 1}`);

// one Hairline figure per Workstream, in the doc's order
const FIGURES: FigureName[] = ["contract", "baseline", "schedule", "floors", "lockout", "docket", "review", "cutover"];

// the gradients and grain the figures' CSS points at, as the nav's industry
// drawings define them (IndustryGraphic); drawn once for the whole section
function WsDefs() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <linearGradient id="wsg-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3e7ef" />
        </linearGradient>
        <linearGradient id="wsg-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9dee8" />
          <stop offset="1" stopColor="#b9c0cd" />
        </linearGradient>
        <linearGradient id="wsg-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd8ff" />
          <stop offset="0.55" stopColor="#3a9ff0" />
          <stop offset="1" stopColor="#2070d8" />
        </linearGradient>
        <linearGradient id="wsg-sky-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4ebff" />
          <stop offset="1" stopColor="#6ab8f5" />
        </linearGradient>
        <filter id="wsg-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -0.75" result="speck" />
          <feComposite in="speck" in2="SourceAlpha" operator="in" result="g" />
          <feComponentTransfer in="g" result="gs">
            <feFuncA type="linear" slope="0.22" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="gs" />
          </feMerge>
        </filter>
        <radialGradient id="wsg-fade" cx="50%" cy="55%" r="62%">
          <stop offset="0.4" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="wsg-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="320">
          <rect width="400" height="320" fill="url(#wsg-fade)" />
        </mask>
      </defs>
    </svg>
  );
}

export function Draft6Workstreams() {
  const w = c.workstreams;
  const [active, setActive] = useState(0);
  const raf = useRef(0);

  // the last entry whose top has passed just under the nav is the one being read
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const pick = () => {
      raf.current = 0;
      let i = 0;
      els.forEach((el, k) => {
        if (el.getBoundingClientRect().top <= 180) i = k;
      });
      setActive(i);
    };
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <section data-nav-theme="light" aria-labelledby="d6-ws-heading" className="relative shell pt-32 lg:pt-u-224">
      <WsDefs />
      <div className="max-w-[720px]">
        <h2 id="d6-ws-heading" className={h2}>
          {w.heading}
        </h2>
        <Rise as="p" order={1} className="mt-5 text-lg leading-[1.55] text-fg/65 lg:mt-6">
          {w.intro}
        </Rise>
      </div>

      <div className="mt-12 grid gap-x-10 lg:mt-u-72 lg:grid-cols-[calc(var(--u)*220)_minmax(0,1fr)] lg:gap-x-u-48">
        {/* the list: pinned on desktop */}
        <div className="hidden lg:block">
          {/* a rail down the left; each entry hangs off it on a tick, the one being
              read on a longer, darker tick with the rail darkened beside it */}
          <ol className="sticky top-[calc(var(--u)*120)] flex flex-col gap-1 border-l border-fg/15">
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
                      lenisTo(ids[i], -120);
                    }}
                    className={`group flex items-start gap-2.5 rounded-[2px] py-1.5 text-[15px] leading-[1.3] transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
                      on ? "text-fg" : "text-fg/50 hover:text-fg/80"
                    }`}
                  >
                    {/* the tick: a fixed slot, so the label holds still as its tick grows */}
                    <span aria-hidden className="mt-[9px] flex w-4 shrink-0">
                      <span
                        className={`h-px transition-[width,background-color] duration-[var(--duration-base)] ${on ? "w-4 bg-fg" : "w-2.5 bg-fg/30 group-hover:bg-fg/55"}`}
                      />
                    </span>
                    {it.lead}
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        {/* the entries, each with its panel */}
        <ol className="flex flex-col gap-4 lg:gap-6">
          {w.items.map((it, i) => {
            return (
              <li key={it.lead} id={ids[i]} className="grid scroll-mt-32 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-10 lg:gap-u-48">
                <div className="md:pt-8">
                  <p className="text-sm text-fg/50 tabular-nums">{`${i + 1}/${w.items.length}`}</p>
                  <h3 className="mt-3 text-[22px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance">
                    <a
                      href={it.href}
                      className="cta group inline-flex items-baseline gap-2 transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky"
                    >
                      {it.lead}
                      <span className="translate-y-px text-fg/50 transition-colors duration-[var(--duration-base)] group-hover:text-navy">
                        <Arrow width={16} />
                      </span>
                    </a>
                  </h3>
                  <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.6] text-fg/65">{it.text}</p>
                </div>
                {/* phones: the panel runs edge to edge so the drawing gets the full width */}
                <div className="relative isolate grid min-h-[260px] place-items-center overflow-hidden rounded-[4px] bg-[#f4f6fa] p-2 max-sm:-mx-4 max-sm:rounded-none sm:p-4 md:min-h-[400px] lg:p-6">
                  {/* the plans underneath, fading out to the panel's edges */}
                  <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 -z-10 size-full">
                    <g mask="url(#wsg-mask)">
                      <Blueprint ox={200} oy={170} scale={1.3} variant={i} sheet={{ x0: -185, y0: -185, x1: 185, y1: 185 }} ink="#3f6db3" paper="#2089d8" paperOpacity={0.05} />
                    </g>
                  </svg>
                  <HairlineFigure name={FIGURES[i]} className="ws-figure w-full max-w-[520px]" />
                </div>
              </li>
            );
          })}
        </ol>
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

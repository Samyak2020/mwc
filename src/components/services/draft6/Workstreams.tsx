"use client";

import { useEffect, useRef, useState } from "react";
import { Rise } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";
import { GRAPHICS } from "./Graphics";
import { h2, lenisTo } from "./shared";

// The Workstreams (after the Concierge reference): heading and intro, then
// three columns. A radio list of the eight on the left stays pinned and marks
// the one being read; each entry's name and line sit in the middle, with a
// dark panel to the right drawn in the Hark style: hairline diagrams and
// charts of what that Workstream does. Phones drop the list and stack entry
// over panel.

const ids = c.workstreams.items.map((_, i) => `d6-ws-${i + 1}`);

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
    <section data-nav-theme="light" aria-labelledby="d6-ws-heading" className="shell pt-24 lg:pt-u-160">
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
          <ol className="sticky top-[calc(var(--u)*120)] flex flex-col gap-1">
            {w.items.map((it, i) => {
              const on = i === active;
              return (
                <li key={it.lead}>
                  <a
                    href={`#${ids[i]}`}
                    aria-current={on ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      lenisTo(ids[i], -120);
                    }}
                    className={`group flex items-center gap-3 rounded-[2px] py-1.5 text-[15px] leading-[1.3] transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                      on ? "text-fg" : "text-fg/50 hover:text-fg/80"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`grid size-[14px] shrink-0 place-items-center rounded-full border transition-colors duration-[var(--duration-base)] ${on ? "border-fg" : "border-fg/30 group-hover:border-fg/55"}`}
                    >
                      <span className={`size-1.5 rounded-full bg-fg transition-transform duration-[var(--duration-base)] ${on ? "scale-100" : "scale-0"}`} />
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
            const Graphic = GRAPHICS[i];
            return (
              <li key={it.lead} id={ids[i]} className="grid scroll-mt-32 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-10 lg:gap-u-48">
                <div className="md:pt-8">
                  <p className="text-sm text-fg/45 tabular-nums">{`${i + 1}/${w.items.length}`}</p>
                  <h3 className="mt-3 text-[22px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance">
                    <a
                      href={it.href}
                      className="cta group inline-flex items-baseline gap-2 transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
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
                <div className="grid min-h-[260px] place-items-center rounded-[4px] bg-navy p-4 text-bg max-sm:-mx-4 max-sm:rounded-none sm:p-8 md:min-h-[400px] lg:p-10">
                  <div className="w-full max-w-[480px]">
                    <Graphic />
                  </div>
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
                className="inline-block py-0.5 text-base text-fg/75 underline decoration-fg/30 underline-offset-4 transition-[color,text-decoration-color] duration-[var(--duration-fast)] hover:text-navy hover:decoration-current"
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

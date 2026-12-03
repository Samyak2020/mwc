"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Lead } from "@/components/services/allServicesData";
import { duration, ease, scrollReveal } from "@/lib/motion";

// "From Kickoff to Closeout" drawn as a schedule: each step is an activity
// bar on a time grid, starting while the one before it is still under way.
// Sky dependency lines run down from inside one bar to the start of the next,
// so the seven steps read as one critical path. Bars draw in as they reach
// the viewport: the page's one orchestrated moment.

const STEP = 12; // % of the track between activity starts
const SPAN = 28; // % of the track each activity bar covers
const BAR_TOP = "calc(2rem + 6px)"; // aligned with the first line of the lead
const BAR_H = 14;

export function CriticalPath({ steps }: { steps: Lead[] }) {
  const reduce = useReducedMotion();
  const total = steps.length;
  const view = { once: true, margin: scrollReveal.margin };

  const draw = (delay = 0) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { scaleX: 0 },
          whileInView: { scaleX: 1 },
          viewport: view,
          transition: { duration: duration.slow, ease: ease.inOut, delay },
        };

  const drop = (delay = 0) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { scaleY: 0 },
          whileInView: { scaleY: 1 },
          viewport: view,
          transition: { duration: duration.base, ease: ease.out, delay },
        };

  return (
    <div className="relative mt-12 lg:mt-u-80">
      {/* the time grid: one hairline per activity start (desktop) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden grid-cols-12 gap-x-u-32 lg:grid">
        <div className="relative col-span-7 col-start-6">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="absolute inset-y-0 w-px bg-fg/[0.07]" style={{ left: `${i * STEP}%` }} />
          ))}
          <span className="absolute inset-y-0 right-0 w-px bg-fg/[0.07]" />
        </div>
      </div>

      <ol className="relative">
        {steps.map((s, i) => {
          const start = i * STEP;
          const next = (i + 1) * STEP;
          const last = i === total - 1;
          return (
            <li key={s.lead} className="grid grid-cols-1 border-t border-fg/10 lg:grid-cols-12 lg:gap-x-u-32 lg:border-t-0">
              <div className="py-8 lg:col-span-5 lg:border-t lg:border-fg/10">
                <p className="text-sm font-semibold text-navy tabular-nums">
                  {i + 1}/{total}
                </p>

                {/* mobile: the bar sits on its own small track */}
                <div aria-hidden className="relative mt-4 h-[10px] overflow-hidden rounded-[4px] bg-fg/[0.06] lg:hidden">
                  <motion.span
                    className="absolute inset-y-0 origin-left rounded-[4px] bg-navy"
                    style={{ left: `${start}%`, width: `${SPAN}%` }}
                    {...draw()}
                  />
                </div>

                <h3 className="mt-4 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.015em] text-fg lg:mt-3 lg:fs-u-26">
                  {s.lead}
                </h3>
                <p className="mt-3 max-w-[58ch] text-base leading-[1.6] text-fg/75 lg:fs-u-17">{s.text}</p>
              </div>

              {/* desktop: the activity on the time grid */}
              <div aria-hidden className="relative hidden lg:col-span-7 lg:col-start-6 lg:block">
                {i > 0 && (
                  <motion.span
                    className="absolute top-0 w-[2px] origin-top bg-sky"
                    style={{ left: `${start}%`, height: BAR_TOP }}
                    {...drop()}
                  />
                )}
                <motion.span
                  className="absolute origin-left rounded-[4px] bg-navy"
                  style={{ left: `${start}%`, width: `${SPAN}%`, top: BAR_TOP, height: BAR_H }}
                  {...draw(i > 0 ? duration.base * 0.5 : 0)}
                />
                {!last && (
                  <motion.span
                    className="absolute bottom-0 w-[2px] origin-top bg-sky"
                    style={{ left: `${next}%`, top: `calc(${BAR_TOP} + ${BAR_H}px)` }}
                    {...drop(duration.slow)}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

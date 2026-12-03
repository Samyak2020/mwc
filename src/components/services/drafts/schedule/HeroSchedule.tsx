"use client";

import { motion, useReducedMotion } from "motion/react";
import { duration, ease, heroSequence, stagger } from "@/lib/motion";
import { gridLines } from "./shared";

// Hero drawing: a quiet schedule, one row per workstream. Bars carry no
// dates or values; the critical ones are sky and joined by finish-to-start
// links, ending on a milestone. Bars draw left to right on load, then the
// links drop in. Decorative (the names are listed in full further down).

type Bar = { start: number; end: number; critical?: boolean };

// per workstream, in order: share of the track (%)
const BARS: Bar[] = [
  { start: 0, end: 100 },
  { start: 3, end: 97 },
  { start: 5, end: 34, critical: true },
  { start: 34, end: 78, critical: true },
  { start: 30, end: 82 },
  { start: 8, end: 70 },
  { start: 10, end: 38 },
  { start: 78, end: 93, critical: true },
];

// finish-to-start links between critical bars, at the predecessor's finish
const LINKS = [
  { from: 2, to: 3, x: 34 },
  { from: 3, to: 7, x: 78 },
];

const MILESTONE = 96; // % — the finish, after the last critical bar

export function HeroSchedule({ labels }: { labels: string[] }) {
  const reduce = useReducedMotion();
  const t0 = heroSequence.chromeDelay;
  const linksAt = t0 + BARS.length * stagger + duration.slow;
  const from = (v: Record<string, number>) => (reduce ? false : v);

  return (
    <div
      aria-hidden
      className="border-b border-bg/15 [--row:38px] sm:[--row:40px] lg:[--row:max(40px,calc(var(--u)*46))]"
    >
      {/* the time axis: ticks only */}
      <div className="flex h-5 border-t border-bg/25">
        <div className="w-[40%] shrink-0 sm:w-[32%] lg:w-u-360" />
        <div className="flex-1" style={gridLines(0.22)} />
      </div>

      {BARS.map((bar, i) => (
        <div key={labels[i]} className="flex h-[var(--row)] border-t border-bg/10">
          <div className="flex w-[40%] shrink-0 items-center pr-3 text-[12px] leading-[1.2] text-bg/70 sm:w-[32%] sm:text-[13px] lg:w-u-360 lg:text-sm">
            {labels[i]}
          </div>
          <div className="relative flex-1" style={gridLines(0.07)}>
            <div
              className="absolute top-[calc(50%-5px)] h-[10px]"
              style={{ left: `${bar.start}%`, width: `${bar.end - bar.start}%` }}
            >
              <motion.div
                className={`h-full origin-left rounded-[2px] ${
                  bar.critical ? "bg-sky" : "border border-bg/35 bg-bg/[0.06]"
                }`}
                initial={from({ scaleX: 0 })}
                animate={{ scaleX: 1 }}
                transition={{ duration: duration.slow, ease: ease.out, delay: t0 + i * stagger }}
              />
            </div>

            {LINKS.filter((l) => l.from === i).map((l) => (
              <motion.div
                key={l.to}
                className="absolute top-1/2 z-10 w-[1.5px] origin-top bg-sky"
                style={{ left: `calc(${l.x}% - 0.75px)`, height: `calc(var(--row) * ${l.to - l.from})` }}
                initial={from({ scaleY: 0 })}
                animate={{ scaleY: 1 }}
                transition={{ duration: duration.base, ease: ease.inOut, delay: linksAt + l.from * stagger }}
              />
            ))}

            {i === BARS.length - 1 && (
              <motion.div
                className="absolute top-[calc(50%-5px)] size-[10px] -translate-x-1/2 rotate-45 bg-sky"
                style={{ left: `${MILESTONE}%` }}
                initial={from({ opacity: 0, scale: 0 })}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: duration.base, ease: ease.out, delay: linksAt + duration.base * 2 }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

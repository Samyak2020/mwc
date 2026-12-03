"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Lead } from "@/components/services/allServicesData";
import { duration, ease, stagger } from "@/lib/motion";
import { Rise } from "@/components/motion/Rise";
import { gridLines } from "./shared";

// "From Kickoff to Closeout" as a schedule. Tablet and up: one bar per step,
// offset along an undated axis with a little overlap, and a sky critical path
// that runs along each bar and drops to the next where they overlap, ending
// on the finish milestone. Bars draw in as the chart enters, then the path
// threads through them. Choosing a row shows its step below. Phones: the
// steps stacked down a vertical critical path, all text shown.

// share of the track (%) per step: sequence and slight overlap, no durations
const BARS = [
  [0, 18],
  [14, 32],
  [27, 45],
  [40, 60],
  [55, 74],
  [69, 84],
  [80, 94],
] as const;
const MILESTONE = 97;

// where the path enters and leaves each bar: it drops to the next bar in the
// middle of their overlap; the last run continues to the milestone
function pathRuns(n: number) {
  const drop = (i: number) => (BARS[i + 1][0] + BARS[i][1]) / 2;
  return Array.from({ length: n }, (_, i) => ({
    from: i === 0 ? BARS[0][0] : drop(i - 1),
    to: i === n - 1 ? MILESTONE : drop(i),
  }));
}

const COLS = "grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

export function ProcessGantt({ steps }: { steps: Lead[] }) {
  const n = steps.length;
  const [sel, setSel] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chart = useRef<HTMLOListElement>(null);
  const inView = useInView(chart, { once: true, margin: "0px 0px -20% 0px" });
  const reduce = useReducedMotion();
  const runs = pathRuns(n);

  const drawn = reduce || inView;
  const barDelay = (i: number) => i * stagger * 1.5;
  // the path starts as the last bars land, one segment after another
  const pathStart = barDelay(n - 1) + duration.slow * 0.5;
  const seg = (k: number) => pathStart + k * duration.fast;
  const t = (delay: number, d: number = duration.fast) =>
    reduce ? { duration: 0 } : { duration: d, ease: ease.inOut, delay };

  const onKey = (e: KeyboardEvent, i: number) => {
    const to =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? (i + 1) % n
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    setSel(to);
    buttons.current[to]?.focus();
  };

  return (
    <>
      {/* ---------------------------------------------- tablet and up */}
      <div className="hidden [--row:64px] md:block lg:[--row:max(64px,calc(var(--u)*72))]">
        {/* time axis: ticks only */}
        <div aria-hidden className={`grid h-5 ${COLS} border-b border-bg/25`}>
          <span />
          <span style={gridLines(0.22)} />
        </div>

        <ol ref={chart} className="border-b border-bg/15">
          {steps.map((s, i) => {
            const on = i === sel;
            const [a, b] = BARS[i];
            const run = runs[i];
            return (
              <li key={s.lead}>
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={on}
                  aria-controls={`kickoff-step-${i}`}
                  onClick={() => setSel(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`group relative grid h-[var(--row)] w-full ${COLS} ${i > 0 ? "border-t border-bg/10" : ""} text-left transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] focus-visible:outline-offset-[-2px] ${
                    on ? "bg-bg/[0.06]" : "hover:bg-bg/[0.03]"
                  }`}
                >
                  <span className="flex items-center gap-4 pr-6 pl-3">
                    <span className="w-8 shrink-0 text-[13px] tabular-nums text-bg/60">
                      {i + 1}/{n}
                    </span>
                    <span
                      className={`text-[15px] leading-[1.3] transition-colors duration-[var(--duration-base)] lg:text-base ${
                        on ? "font-semibold text-bg" : "text-bg/75 group-hover:text-bg"
                      }`}
                    >
                      {s.lead}
                    </span>
                  </span>

                  <span aria-hidden className="relative block" style={gridLines(0.07)}>
                    {/* the activity bar */}
                    <span
                      className="absolute top-[calc(50%-11px)] block h-[22px]"
                      style={{ left: `${a}%`, width: `${b - a}%` }}
                    >
                      <motion.span
                        className={`block h-full origin-left rounded-[2px] border transition-colors duration-[var(--duration-base)] ${
                          on ? "border-bg bg-bg" : "border-bg/30 bg-navy group-hover:border-bg/70"
                        }`}
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={drawn ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={reduce ? { duration: 0 } : { duration: duration.slow, ease: ease.out, delay: barDelay(i) }}
                      />
                    </span>

                    {/* critical path: along the bar … */}
                    <motion.span
                      className="absolute top-[calc(50%-1px)] z-10 block h-[2px] origin-left bg-sky"
                      style={{ left: `${run.from}%`, width: `${run.to - run.from}%` }}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={drawn ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={t(seg(i * 2))}
                    />
                    {/* … then down to the next one */}
                    {i < n - 1 && (
                      <motion.span
                        className="absolute top-1/2 z-10 block h-[var(--row)] w-[2px] origin-top bg-sky"
                        style={{ left: `calc(${run.to}% - 1px)` }}
                        initial={reduce ? false : { scaleY: 0 }}
                        animate={drawn ? { scaleY: 1 } : { scaleY: 0 }}
                        transition={t(seg(i * 2 + 1))}
                      />
                    )}
                    {i === n - 1 && (
                      <motion.span
                        className="absolute top-[calc(50%-7px)] z-10 block size-[14px] -translate-x-1/2 rotate-45 bg-sky"
                        style={{ left: `${MILESTONE}%` }}
                        initial={reduce ? false : { opacity: 0, scale: 0 }}
                        animate={drawn ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                        transition={t(seg(i * 2 + 1), duration.base)}
                      />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* the chosen step; every step is laid in the same cell so the
            panel keeps the height of the longest and nothing jumps */}
        <div aria-live="polite" className="mt-10 grid lg:mt-u-56">
          {steps.map((s, i) => {
            const on = i === sel;
            return (
              <div
                key={s.lead}
                id={`kickoff-step-${i}`}
                aria-hidden={!on}
                className={`col-start-1 row-start-1 grid ${COLS} transition-[opacity,visibility] duration-[var(--duration-base)] ease-[var(--ease-out)] ${
                  on ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                <div className="flex gap-4 pr-6 pl-3">
                  <span className="w-8 shrink-0 pt-[0.45em] text-[13px] tabular-nums text-bg/60">
                    {i + 1}/{n}
                  </span>
                  <h3 className="text-2xl leading-[1.15] font-semibold tracking-[-0.015em] lg:fs-u-32">{s.lead}</h3>
                </div>
                <p className="max-w-[640px] text-lg leading-[1.5] text-bg/80 lg:fs-u-20">{s.text}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------- phones */}
      <MobileSequence steps={steps} />
    </>
  );
}

function MobileSequence({ steps }: { steps: Lead[] }) {
  const n = steps.length;
  const list = useRef<HTMLOListElement>(null);
  const inView = useInView(list, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();

  return (
    <ol ref={list} className="relative flex flex-col gap-10 md:hidden">
      {/* the critical path, down the left */}
      <motion.span
        aria-hidden
        className="absolute top-2 bottom-8 left-[9px] block w-[2px] origin-top bg-sky"
        initial={reduce ? false : { scaleY: 0 }}
        animate={reduce || inView ? { scaleY: 1 } : { scaleY: 0 }}
        transition={reduce ? { duration: 0 } : { duration: duration.slow * 3, ease: ease.inOut }}
      />
      {steps.map((s, i) => (
        <Rise as="li" key={s.lead} order={i} className="relative pl-10">
          <span
            aria-hidden
            className={`absolute top-[5px] left-[3px] block size-[14px] bg-sky ${
              i === n - 1 ? "rotate-45" : "rounded-[2px] border-[3px] border-deep"
            }`}
          />
          <span className="text-[13px] tabular-nums text-bg/60">
            {i + 1}/{n}
          </span>
          <h3 className="mt-2 text-xl leading-[1.2] font-semibold tracking-[-0.01em]">{s.lead}</h3>
          <p className="mt-3 text-base leading-[1.5] text-bg/80">{s.text}</p>
        </Rise>
      ))}
    </ol>
  );
}

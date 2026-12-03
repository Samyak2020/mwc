"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { duration, ease } from "@/lib/motion";
import { allServices as c } from "../allServicesData";
import { h2 } from "./shared";

// From Kickoff to Closeout (after the runner.now chart): on navy, a gridded
// chart with the seven steps as stops on a project's S-curve, the curve
// drawn solid up to the step being read and dotted beyond it. A caption bar
// under the chart names the step, with arrows to move through them; the same
// seven are listed beside the chart, the current one bright. The curve's
// shape is the usual planned-progress curve, with no scale and no figures.

const steps = c.process.steps;
const N = steps.length;
const W = 700;
const H = 480;
const PAD = 50;
// planned progress at each stop, the familiar S
const P = [0.02, 0.09, 0.22, 0.44, 0.7, 0.89, 1];
const TOP = 64;
const BOT = H - 48;
const pts = P.map((p, i) => [PAD + i * ((W - PAD * 2) / (N - 1)), BOT - p * (BOT - TOP)] as const);
const curve = pts
  .map(([x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = pts[i - 1];
    const k = (x - px) / 2;
    return `C ${px + k} ${py} ${x - k} ${y} ${x} ${y}`;
  })
  .join(" ");

export function Draft6Process() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const go = useCallback((d: number) => setStep((s) => Math.min(N - 1, Math.max(0, s + d))), []);
  const cur = steps[step];
  const cols = Array.from({ length: N }, (_, i) => PAD + i * ((W - PAD * 2) / (N - 1)));
  const rows = Array.from({ length: 6 }, (_, i) => TOP + i * ((BOT - TOP) / 5));

  // arrow keys move through the steps while the chart has focus
  useEffect(() => {
    const el = document.getElementById("d6-chart");
    if (!el) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Home") setStep(0);
      if (e.key === "End") setStep(N - 1);
    };
    el.addEventListener("keydown", key);
    return () => el.removeEventListener("keydown", key);
  }, [go]);

  const arrow = "grid size-8 place-items-center rounded-[4px] border border-bg/30 text-bg transition-colors duration-[var(--duration-fast)] hover:border-bg/60 hover:bg-bg/10 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky";

  return (
    <section data-nav-theme="dark" aria-labelledby="d6-process" className="mt-24 bg-navy py-24 text-bg lg:mt-u-160 lg:py-u-120">
      <div className="shell">
        <h2 id="d6-process" className={`${h2} max-w-[14ch]`}>
          {c.process.heading}
        </h2>

        <div className="mt-12 grid gap-12 border-t border-bg/20 pt-10 lg:mt-u-72 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-u-96 lg:pt-u-48">
          {/* the chart */}
          <div>
            <div id="d6-chart" tabIndex={0} aria-label={`Step ${step + 1} of ${N}: ${cur.lead}`} className="rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-sky">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
                {/* the grid, with the stop numbers along the top */}
                {cols.map((x, i) => (
                  <g key={i}>
                    <line x1={x} y1={16} x2={x} y2={H - 16} stroke="rgb(251 252 255 / 0.16)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    <text x={x + 8} y={30} fill={i <= step ? "rgb(251 252 255 / 0.9)" : "rgb(251 252 255 / 0.45)"} fontSize={13} fontFamily="inherit" className="tabular-nums">
                      {i + 1}
                    </text>
                  </g>
                ))}
                {rows.map((y, i) => (
                  <line key={i} x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="rgb(251 252 255 / 0.16)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                ))}
                {/* the whole curve, dotted; then the part already walked, solid */}
                <path d={curve} fill="none" stroke="rgb(251 252 255 / 0.55)" strokeWidth={1.5} strokeDasharray="2 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <motion.path
                  d={curve}
                  fill="none"
                  stroke="#fbfcff"
                  strokeWidth={2}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ pathLength: Math.max(0.001, step / (N - 1)) }}
                  transition={reduce ? { duration: 0 } : { duration: duration.slow, ease: ease.inOut }}
                />
                {/* the stops: filled once reached */}
                {pts.map(([x, y], i) => (
                  <motion.circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={i === step ? 8 : 6}
                    stroke="#fbfcff"
                    strokeWidth={2}
                    vectorEffect="non-scaling-stroke"
                    initial={false}
                    animate={{ fill: i <= step ? "#fbfcff" : "#072871" }}
                    transition={{ duration: duration.base, ease: ease.out, delay: reduce ? 0 : i === step ? duration.slow * 0.6 : 0 }}
                  />
                ))}
                {/* the sky dot rides the current stop */}
                <motion.circle
                  r={3}
                  fill="#2089d8"
                  initial={false}
                  animate={{ cx: pts[step][0], cy: pts[step][1] }}
                  transition={reduce ? { duration: 0 } : { duration: duration.slow, ease: ease.inOut }}
                />
              </svg>
            </div>

            {/* the caption bar */}
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 border-y border-bg/20 py-4 lg:mt-6">
              <span className="rounded-[4px] bg-bg px-2.5 py-1 text-sm leading-[1.3] font-semibold text-navy tabular-nums">{`${step + 1}/${N}`}</span>
              <div className="min-h-[72px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: duration.base, ease: ease.out }}
                  >
                    <p className="text-base leading-[1.3] font-semibold">{cur.lead}</p>
                    <p className="mt-1.5 max-w-[52ch] text-sm leading-[1.55] text-bg/65">{cur.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => go(-1)} disabled={step === 0} aria-label="Previous step" className={arrow}>
                  <Chevron dir="l" />
                </button>
                <button type="button" onClick={() => go(1)} disabled={step === N - 1} aria-label="Next step" className={arrow}>
                  <Chevron dir="r" />
                </button>
              </div>
            </div>
          </div>

          {/* the seven, listed */}
          <ol className="flex flex-col lg:pt-2">
            {steps.map((s, i) => {
              const on = i === step;
              return (
                <li key={s.lead}>
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={on ? "step" : undefined}
                    className={`group flex w-full items-start gap-4 rounded-[2px] py-3 text-left transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
                      on ? "text-bg" : "text-bg/55 hover:text-bg/85"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-px grid size-6 shrink-0 place-items-center rounded-full border text-[12px] font-semibold tabular-nums transition-colors duration-[var(--duration-base)] ${
                        i < step ? "border-bg bg-bg text-navy" : on ? "border-bg text-bg" : "border-bg/30 text-bg/55 group-hover:border-bg/60"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[17px] leading-[1.4] font-medium">{s.lead}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Chevron({ dir }: { dir: "l" | "r" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={dir === "l" ? "rotate-180" : ""}>
      <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

"use client";

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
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
const H = 360;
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

// the curve walked so far, from the first stop to `v` stops along it (a
// fraction lands inside a segment): the full segments, then the current one
// split at that point (de Casteljau). Drawing the walked part as its own
// path, instead of trimming the whole curve with pathLength, keeps its end
// exactly where the dot is; pathLength and non-scaling strokes disagree on
// where a trimmed line ends.
function walked(v: number) {
  const i = Math.min(N - 2, Math.floor(v));
  const t = v - i;
  const parts = [`M ${pts[0][0]} ${pts[0][1]}`];
  for (let k = 1; k <= i; k++) parts.push(seg(k).d);
  const { p0, p1, p2, p3 } = seg(i + 1);
  const lerp = (a: readonly number[], b: readonly number[]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const a = lerp(p0, p1);
  const b = lerp(p1, p2);
  const c = lerp(p2, p3);
  const ab = lerp(a, b);
  const bc = lerp(b, c);
  const end = lerp(ab, bc);
  if (t > 0) parts.push(`C ${a[0]} ${a[1]} ${ab[0]} ${ab[1]} ${end[0]} ${end[1]}`);
  return { d: parts.join(" "), end: t > 0 ? end : [...pts[i]] };
}
function seg(k: number) {
  const [x0, y0] = pts[k - 1];
  const [x3, y3] = pts[k];
  const h = (x3 - x0) / 2;
  const p0 = [x0, y0] as const;
  const p1 = [x0 + h, y0] as const;
  const p2 = [x3 - h, y3] as const;
  const p3 = [x3, y3] as const;
  return { p0, p1, p2, p3, d: `C ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${x3} ${y3}` };
}

export function Draft6Process() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  // one value, in stops along the curve, draws the solid line and places the
  // sky dot at its tip, so the two always move together
  const progress = useMotionValue(0);
  const line = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const place = useCallback((v: number) => {
    const { d, end } = walked(v);
    line.current?.setAttribute("d", d);
    dot.current?.setAttribute("cx", String(end[0]));
    dot.current?.setAttribute("cy", String(end[1]));
  }, []);
  useMotionValueEvent(progress, "change", place);
  useEffect(() => {
    if (reduce) {
      progress.set(step);
      return;
    }
    const a = animate(progress, step, { duration: duration.slow, ease: ease.inOut });
    return () => a.stop();
  }, [step, reduce, progress]);
  useEffect(() => place(progress.get()), [place, progress]);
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

  const arrow = "grid size-8 place-items-center rounded-[4px] border border-bg/30 text-bg transition-colors duration-[var(--duration-base)] hover:border-bg/60 hover:bg-bg/10 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky";

  return (
    <section data-nav-theme="dark" aria-labelledby="d6-process" className="mt-24 bg-navy py-24 text-bg lg:mt-u-160 lg:py-u-120">
      <div className="shell">
        <h2 id="d6-process" className={`${h2} max-w-[14ch]`}>
          {c.process.heading}
        </h2>

        <div className="mt-12 grid gap-8 border-t border-bg/20 pt-10 lg:mt-u-72 lg:grid-cols-[calc(var(--u)*260)_minmax(0,1fr)_calc(var(--u)*300)] lg:gap-x-[calc(var(--u)*48)] lg:pt-u-48">
          {/* the chart */}
          <div className="lg:col-start-2 lg:row-start-1">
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
                <path ref={line} d={walked(0).d} fill="none" stroke="#fbfcff" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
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
                {/* the sky dot rides the tip of the solid line (both set by `place`) */}
                <circle ref={dot} r={3} fill="#2089d8" cx={pts[0][0]} cy={pts[0][1]} />
              </svg>
            </div>
          </div>

          {/* the step's detail: a bar under the chart on phones; on desktop a column
              right of the chart, counter, words, then the arrows */}
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 border-y border-bg/20 py-4 lg:col-start-3 lg:row-start-1 lg:flex lg:flex-col lg:items-start lg:gap-5 lg:border-0 lg:py-0">
            <span className="rounded-[4px] bg-bg px-2.5 py-1 text-sm leading-[1.3] font-semibold text-navy tabular-nums">{`${step + 1}/${N}`}</span>
            <div className="min-h-[72px] lg:min-h-[200px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: duration.base, ease: ease.out }}
                >
                  <p className="text-base leading-[1.3] font-semibold lg:text-lg">{cur.lead}</p>
                  <p className="mt-1.5 max-w-[52ch] text-sm leading-[1.55] text-bg/65">{cur.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex gap-2 lg:order-last">
              <button type="button" onClick={() => go(-1)} disabled={step === 0} aria-label="Previous step" className={arrow}>
                <Chevron dir="l" />
              </button>
              <button type="button" onClick={() => go(1)} disabled={step === N - 1} aria-label="Next step" className={arrow}>
                <Chevron dir="r" />
              </button>
            </div>
          </div>

          {/* the seven, listed and numbered, top left */}
          <ol className="flex flex-col gap-1 lg:col-start-1 lg:row-start-1">
            {steps.map((s, i) => {
              const on = i === step;
              return (
                <li key={s.lead}>
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={on ? "step" : undefined}
                    className={`flex w-full items-start gap-3 rounded-[2px] py-1.5 text-left text-[15px] leading-[1.3] transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
                      on ? "text-bg" : "text-bg/50 hover:text-bg/80"
                    }`}
                  >
                    <span className="w-3 shrink-0 tabular-nums">{i + 1}</span>
                    {s.lead}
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

"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { duration, ease } from "@/lib/motion";
import { Arrow } from "@/components/ui/Arrow";
import { RegMarks } from "@/components/ui/RegMarks";
import { allServices as c } from "../allServicesData";

// Draft 6 hero (after the Orin reference, on the site's sky blue with its
// faint drafting grid instead of a photograph): the H1 centred with the navy
// button and a quiet second action, and below it the hub: the MWC mark on a
// white tile, the eight Workstreams as numbered white cards branching into
// it, four a side, each a link to its service, inside a sheet's corner marks.
// The lines draw out from the tile once on load. Phones set the tile over
// the cards in two columns.

// the hub drawing's own units; the pills sit at percentages of these
const W = 1120;
const H = 336;
const MID = H / 2;
const TILE = 168;
const TL = W / 2 - TILE / 2;
const TR = W / 2 + TILE / 2;
const SPINE_L = TL - 56;
const SPINE_R = TR + 56;
const ROWS = [36, 118, 218, 300];
// the inner rows sit closer to the tile, so the branches read as an arc
const REACH = [268, 332, 332, 268];
const R = 14; // corner radius where a branch turns into the spine

function branch(side: "l" | "r", i: number) {
  const y = ROWS[i];
  const up = y < MID;
  const sx = side === "l" ? SPINE_L : SPINE_R;
  const x = side === "l" ? REACH[i] : W - REACH[i];
  const dir = side === "l" ? 1 : -1; // toward the spine
  const turn = up ? y + R : y - R;
  // along the row, round the corner, down (or up) the spine to the middle
  return `M ${x} ${y} H ${sx - dir * R} Q ${sx} ${y} ${sx} ${turn} V ${MID}`;
}

/** the MWC mountain on its own, in the brand gradients */
export function MwcMark({ className = "" }: { className?: string }) {
  // each copy names its own gradients, so a hidden copy's defs can't win
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 102.9 30.06" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-ridge`} x1="0.29" y1="29.92" x2="102.6" y2="29.92" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2EC0DA" />
          <stop offset="0.28" stopColor="#28A7D3" />
          <stop offset="0.5" stopColor="#1E82DC" />
          <stop offset="0.72" stopColor="#2290D4" />
          <stop offset="1" stopColor="#2EC2DD" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="41.74" y1="6.11" x2="73.5" y2="27.28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34466C" />
          <stop offset="0.45" stopColor="#101A3A" />
          <stop offset="1" stopColor="#000714" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id}-ridge)`} fillRule="evenodd" d="M102.894 29.9022L70.1026 0.220518L69.5954 0L49.837 14.1793L48.9991 13.7603L41.2368 7.67402L40.6855 7.47555L28.0719 16.4506L22.9559 17.4209L0 29.9904L6.39502 29.9684L24.2129 20.2876L29.1525 19.4717L40.6855 11.3126L49.2416 17.9501L49.7488 18.1045L69.3308 3.99137L98.3509 29.9904L102.563 30.0566L102.894 29.9022Z" />
      <path fill={`url(#${id}-body)`} fillRule="evenodd" d="M96.8959 29.8581L69.3532 5.09399L49.683 19.2512L40.6418 12.4372L29.4836 20.3538L24.2573 21.3241L8.53436 29.9022L27.6753 29.9463L23.6398 26.8811L27.9399 24.1467L35.9447 25.7345L33.2544 22.0518L41.5459 14.9291L47.8968 20.861L37.5766 29.3289L49.5507 24.1688L57.6437 28.116L52.9246 23.2647L54.0933 19.3835L60.753 23.1985L65.1633 26.2857L60.9956 16.4727L65.031 13.3855L68.6255 11.07L73.4328 13.9809L96.8959 29.8581Z" />
    </svg>
  );
}

/** a Workstream card: its number in a square, then its name, on white */
const pill =
  "inline-flex items-center gap-3 rounded-[4px] bg-bg py-2 pr-4 pl-2 text-[15px] leading-[1.25] font-medium text-fg shadow-[0_12px_24px_-12px_rgb(0_20_64/0.4)] transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg";
/** the second action: a quiet translucent button beside the navy one */
const ghost =
  "inline-flex items-center gap-[9px] rounded-[4px] border border-bg/30 bg-[rgb(0_20_64/0.3)] px-6 py-4 text-base leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg transition-colors duration-[var(--duration-base)] hover:border-bg/55 hover:bg-[rgb(0_20_64/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg";

function Num({ n }: { n: number }) {
  return (
    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-[2px] border border-fg/30 text-[13px] leading-none font-medium text-fg/65 tabular-nums">
      {n}
    </span>
  );
}

function Pill({ i, side }: { i: number; side: "l" | "r" }) {
  const reduce = useReducedMotion();
  const k = side === "l" ? i : i + 4;
  const w = c.workstreams.items[k];
  const x = side === "l" ? REACH[i] : W - REACH[i];
  return (
    <motion.a
      href={w.href}
      className={`${pill} absolute -translate-y-1/2 whitespace-nowrap`}
      style={{ top: `${(ROWS[i] / H) * 100}%`, ...(side === "l" ? { right: `${((W - x) / W) * 100}%` } : { left: `${(x / W) * 100}%` }) }}
      initial={reduce ? false : { opacity: 0, x: side === "l" ? 6 : -6 }}
      animate={{ opacity: 1, x: 0, transition: { duration: duration.base, ease: ease.out, delay: 0.95 + i * 0.07 } }}
    >
      <Num n={k + 1} />
      {w.lead}
    </motion.a>
  );
}

const stroke = "rgb(251 252 255 / 0.5)";

function Hub() {
  const reduce = useReducedMotion();
  const draw = (delay: number) =>
    reduce ? {} : { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1, transition: { duration: duration.slow * 1.2, ease: ease.out, delay } } };
  return (
    <div className="relative mx-auto hidden w-full max-w-[1120px] lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
      {/* corner marks, as on a drawing sheet */}
      <div aria-hidden className="pointer-events-none absolute -inset-x-6 -inset-y-5">
        <RegMarks size={12} className="text-bg/70" />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        {/* the spine into the tile, then each branch, drawn out from the middle */}
        <motion.path d={`M ${TL} ${MID} H ${SPINE_L}`} stroke={stroke} strokeWidth={1.25} vectorEffect="non-scaling-stroke" {...draw(0.4)} />
        <motion.path d={`M ${TR} ${MID} H ${SPINE_R}`} stroke={stroke} strokeWidth={1.25} vectorEffect="non-scaling-stroke" {...draw(0.4)} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <motion.path d={branch("l", i)} stroke={stroke} strokeWidth={1.25} strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw(0.6 + i * 0.05)} />
            <motion.path d={branch("r", i)} stroke={stroke} strokeWidth={1.25} strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw(0.6 + i * 0.05)} />
          </g>
        ))}
      </svg>
      {/* the tile: the mark on white, with a soft shadow */}
      <motion.div
        className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[6px] bg-bg shadow-[0_24px_48px_-16px_rgb(0_20_64/0.45)]"
        style={{ width: `${(TILE / W) * 100}%`, aspectRatio: "1" }}
        initial={reduce ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: duration.slow, ease: ease.out, delay: 0.2 } }}
      >
        <MwcMark className="w-[70%]" />
      </motion.div>
      {[0, 1, 2, 3].map((i) => (
        <Pill key={`l${i}`} i={i} side="l" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Pill key={`r${i}`} i={i} side="r" />
      ))}
    </div>
  );
}

/** phones and tablets: the tile over the eight pills, two to a row */
function HubStacked() {
  return (
    <div className="flex flex-col items-center gap-8 lg:hidden">
      <div className="grid size-28 place-items-center rounded-[6px] bg-bg shadow-[0_24px_48px_-16px_rgb(0_20_64/0.45)]">
        <MwcMark className="w-[70%]" />
      </div>
      <ul className="grid w-full max-w-[560px] grid-cols-2 gap-2">
        {c.workstreams.items.map((w, i) => (
          <li key={w.href}>
            <a href={w.href} className={`${pill} h-full w-full text-left`}>
              <Num n={i + 1} />
              {w.lead}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Draft6Hero() {
  const reduce = useReducedMotion();
  const rise = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out, delay: d } } };
  return (
    <header data-hero data-nav-theme="dark" data-nav-clear="" className="transition-grid relative isolate overflow-hidden bg-sky text-bg">
      <div className="shell flex flex-col items-center pt-32 pb-16 text-center lg:min-h-[clamp(680px,92svh,860px)] lg:pt-[calc(var(--u)*160)] lg:pb-u-72">
        <motion.h1 {...rise(0)} className="max-w-[20ch] font-display text-[36px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance sm:text-[48px] lg:max-w-none lg:fs-u-60">
          {/* the H1, broken by hand into two lines on desktop */}
          <span className="lg:block">Project Management Consulting </span>
          <span className="lg:block">Services Built on Eight Workstreams</span>
        </motion.h1>
        <motion.div {...rise(0.15)} className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:mt-u-40">
          <a href={c.cta.button.href} className="cta btn btn-dark btn-raised flex items-center gap-[9px] bg-navy px-6 py-4 text-base leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg">
            {c.cta.button.label}
            <Arrow />
          </a>
          <a href="#work" className={ghost}>
            {c.work.heading}
            <Arrow width={16} />
          </a>
        </motion.div>
        <div className="mt-14 w-full lg:mt-auto lg:pt-u-80">
          <Hub />
          <HubStacked />
        </div>
      </div>
    </header>
  );
}

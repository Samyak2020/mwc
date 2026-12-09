"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Scene, type Shape, type Tone } from "@/components/nav/iso";
import { Blueprint } from "@/components/nav/Blueprint";
import { duration, ease, navMenu } from "@/lib/motion";

// Isometric drawings for the Visibility cards, in the style of the
// Workstreams figures above: pale gradient solids on a plate, sky where the
// card's point is, a soft shadow and a faded blueprint below. One language
// across all six: glass is what was planned or forecast, solid is what has
// been recorded, sky is the figure that matters. Everything sits on a tidy
// grid and every wire runs in an open lane, so the light that travels along it
// is never hidden mid-run. Each drawing builds up from the plate when the card
// comes into view, then light runs its sky wires on a loop.
//   budget     three contracts, each wired to its column: approved budget (glass),
//              committed (solid), actual (sky)
//   forecast   field progress wired to today's column; recorded months before
//              it, the forecast months after it in glass
//   integrate  schedule bars, one slipping (glass), each wired across to the
//              cost column it moves; the slip's cost column lit
//   exposure   change orders queue in three lanes at the approval gate, the
//              front of each queue lit; approved changes lie flat past it
//   variance   each period's actual against its plan (glass); the overruns lit
//              and wired to cause, impact and recovery
//   portfolio  projects wired to programs, programs to the portfolio tower

type V = [number, number, number];

/** a planned volume: glass faces, dashed edges */
function glass(s: Scene, x: number, y: number, z: number, w: number, d: number, h: number) {
  const t = z + h;
  s.poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], "water", "soft");
  s.poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], "water", "soft");
  s.poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], "water", "soft");
  return s;
}

const G = 5.5; // wires run on the plate
const wire = (s: Scene, pts: [number, number][], lit = true) => s.line(pts.map(([x, y]) => [x, y, G] as V), lit ? "accent" : "soft");
const plate = (s: Scene) => s.plate(-95, -95, 95, 95, 5, 38).next();

function budget() {
  const s = new Scene(200, 160);
  plate(s);
  const X = [-62, -12, 38]; // three lanes, back to front along x
  X.forEach((x) => wire(s, [[x + 12, -50], [x + 12, 6]]));
  s.next();
  // the contracts, at the back: short stacks of sheets
  for (const x of X) s.box(x, -76, 5, 24, 18, 2).box(x + 1, -75, 7, 24, 18, 2).box(x, -76, 9, 24, 18, 2).next();
  // the ledger: approved budget, committed, actual
  glass(s, X[0], 6, 5, 24, 24, 66).next();
  s.box(X[1], 6, 5, 24, 24, 48).next();
  s.box(X[2], 6, 5, 24, 24, 32, true);
  return s.shapes;
}

function forecast() {
  const s = new Scene(200, 160);
  plate(s);
  // field progress feeds today's figure
  wire(s, [[-56, -44], [-56, -2], [12, -2], [12, 14]]);
  s.next();
  // the field: a frame going up, back left
  s.box(-74, -78, 5, 36, 34, 3);
  for (const [x, y] of [[-71, -75], [-41, -75], [-71, -47], [-41, -47]] as const) s.line([[x, y, 8], [x, y, 34]], "soft");
  s.box(-74, -78, 34, 36, 34, 3).next();
  // the months: recorded, today, forecast
  const H = [14, 22, 31, 40, 48, 55];
  H.forEach((h, i) => {
    const x = -80 + i * 28;
    if (i < 3) s.box(x, 14, 5, 16, 16, h);
    else if (i === 3) s.box(x, 14, 5, 16, 16, h, true);
    else glass(s, x, 14, 5, 16, 16, h);
    s.next();
  });
  return s.shapes;
}

function integrate() {
  const s = new Scene(200, 160);
  plate(s);
  // schedule rows (back to front) and where each finishes
  const rows: { y: number; x0: number; x1: number; slip?: number }[] = [
    { y: -66, x0: -84, x1: -30 },
    { y: -30, x0: -60, x1: -14, slip: 22 },
    { y: 6, x0: -38, x1: 8 },
  ];
  const CX = 50; // cost columns, right
  rows.forEach((r) => wire(s, [[r.x1 + (r.slip ?? 0), r.y + 8], [CX, r.y + 8]], !!r.slip));
  s.next();
  rows.forEach((r, i) => {
    s.box(r.x0, r.y, 5, r.x1 - r.x0, 16, 8).next();
    if (r.slip) glass(s, r.x1, r.y, 5, r.slip, 16, 8).next();
    s.box(CX, r.y, 5, 18, 16, [22, 44, 30][i], !!r.slip).next();
  });
  return s.shapes;
}

function exposure() {
  const s = new Scene(200, 160);
  plate(s);
  const lanes = [-52, -12, 28]; // lane centres along y
  const GX = 16; // the gate line
  lanes.forEach((y) => wire(s, [[-92, y + 12], [70, y + 12]]));
  s.next();
  // queued changes per lane; the one at the gate is lit
  const queue = [3, 2, 3];
  lanes.forEach((y, l) => {
    for (let k = queue[l] - 1; k >= 0; k--) {
      const x = GX - 26 - k * 24;
      s.box(x, y - 8, 5, 18, 16, k === 0 ? 14 : 10, k === 0);
    }
    s.next();
  });
  // the gate: a low wall with a gap for each lane
  for (const [y0, y1] of [[-76, -62], [-38, -22], [2, 18], [42, 56]] as const) s.box(GX, y0, 5, 5, y1 - y0, 18);
  s.next();
  // past it: approved changes, laid flat
  for (const y of [lanes[0], lanes[2]]) s.box(40, y - 8, 5, 18, 16, 3);
  return s.shapes;
}

function variance() {
  const s = new Scene(200, 160);
  plate(s);
  const plan = [20, 28, 36, 44, 52];
  const act = [18, 29, 34, 56, 66];
  const X = plan.map((_, i) => -84 + i * 30);
  // the latest overrun, wired to cause, impact and recovery
  const from: [number, number] = [X[4] + 9, -22];
  const to = [-40, 4, 48];
  to.forEach((x) => wire(s, [from, [from[0], 24], [x + 9, 24], [x + 9, 44]]));
  s.next();
  X.forEach((x, i) => {
    const pl = plan[i];
    const ac = act[i];
    if (ac <= pl) {
      s.box(x, -40, 5, 18, 18, ac);
      glass(s, x, -40, 5 + ac, 18, 18, pl - ac);
    } else {
      s.box(x, -40, 5, 18, 18, pl);
      s.box(x, -40, 5 + pl, 18, 18, ac - pl, true);
    }
    s.next();
  });
  for (const x of to) s.box(x, 44, 5, 18, 18, 12).next();
  return s.shapes;
}

function portfolio() {
  const s = new Scene(200, 160);
  plate(s);
  const progX = [-60, 0, 60];
  // programs to the portfolio
  progX.forEach((gx) => wire(s, [[gx, -12], [gx, -30], [0, -30], [0, -42]]));
  // projects to their programs
  progX.forEach((gx) => [-18, 0, 18].forEach((dx) => wire(s, [[gx + dx, 44], [gx + dx, 28], [gx, 28], [gx, 12]], false)));
  s.next();
  s.box(-14, -70, 5, 28, 28, 72, true).next();
  for (const gx of progX) s.box(gx - 11, -12, 5, 22, 24, 30).next();
  for (const gx of progX) for (const dx of [-18, 0, 18]) s.box(gx + dx - 6, 44, 5, 12, 12, 12);
  return s.shapes;
}

const DRAW = [budget, forecast, integrate, exposure, variance, portfolio];
const cache = new Map<number, Shape[]>();
const get = (i: number) => {
  if (!cache.has(i)) cache.set(i, DRAW[i]());
  return cache.get(i)!;
};

const strokes: Record<NonNullable<Shape["stroke"]>, string> = {
  ink: "rgb(42 46 58)",
  faint: "rgb(42 46 58 / 0.12)",
  accent: "#1f78d1",
  warm: "#e08a1e",
  soft: "rgb(42 46 58 / 0.45)",
};

const C = Math.cos(Math.PI / 6);
const pt = (x: number, y: number) => `${(200 + (x - y) * C).toFixed(1)} ${(160 + (x + y) * 0.5).toFixed(1)}`;
// the plate's footprint, nudged down-right and blurred: its shadow on the sheet
const plateShadow = `M${pt(-86, -86)} L${pt(110, -86)} L${pt(110, 110)} L${pt(-86, 110)} Z`;

/** light running a wire: a short bright dash travelling its length, drawn
 *  right after the wire so the solids in front of it still hide it */
function Light({ d, dur, begin }: { d: string; dur: number; begin: number }) {
  const t = { dur: `${dur}s`, begin: `${begin}s`, repeatCount: "indefinite" } as const;
  return (
    <>
      <path d={d} pathLength={1} fill="none" stroke="#8fd8ff" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.14 2" strokeDashoffset={0.14}>
        <animate attributeName="stroke-dashoffset" values="0.14;-1" {...t} />
      </path>
      <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" strokeDasharray="0.08 2" strokeDashoffset={0.11}>
        <animate attributeName="stroke-dashoffset" values="0.11;-1.03" {...t} />
      </path>
    </>
  );
}

export function VisibilityGraphic({ index, className = "" }: { index: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const shapes = get(index);
  let lights = 0;
  const { stepDelay } = navMenu.build;
  const u = (k: string) => `vg-${k}-${id}`;
  const fills: Record<Tone, string> = {
    top: `url(#${u("top")})`,
    left: `url(#${u("left")})`,
    right: "#b3b9c7",
    inner: "#a5acbb",
    accent: `url(#${u("sky")})`,
    warm: "#f2952a",
    tree: "#d3d7e0",
    water: "rgb(58 159 240 / 0.1)",
    none: "none",
  };
  return (
    <svg viewBox="24 0 352 272" className={`block ${className}`} aria-hidden>
      <defs>
        <linearGradient id={u("top")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3e7ef" />
        </linearGradient>
        <linearGradient id={u("left")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9dee8" />
          <stop offset="1" stopColor="#c5cbd8" />
        </linearGradient>
        <linearGradient id={u("sky")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd8ff" />
          <stop offset="0.55" stopColor="#3a9ff0" />
          <stop offset="1" stopColor="#2070d8" />
        </linearGradient>
        <filter id={u("grain")} x="0" y="0" width="100%" height="100%">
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
        <filter id={u("blur")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <radialGradient id={u("fade")} cx="50%" cy="55%" r="60%">
          <stop offset="0.4" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={u("mask")} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">
          <rect width="400" height="300" fill={`url(#${u("fade")})`} />
        </mask>
      </defs>
      {/* the plans underneath, then the plate's soft shadow */}
      <g mask={`url(#${u("mask")})`}>
        <Blueprint ox={200} oy={160} scale={1.2} variant={index} sheet={{ x0: -175, y0: -175, x1: 175, y1: 175 }} ink="#3f6db3" paper="#2089d8" paperOpacity={0.05} />
      </g>
      <path d={plateShadow} fill="#1b2140" opacity={0.12} filter={`url(#${u("blur")})`} />
      {shapes.map((sh, i) => {
        const line = sh.tone === "none";
        const colour = sh.tone === "accent";
        const plan = sh.tone === "water";
        const stroke = sh.stroke ?? "ink";
        const show = { duration: duration.slow, ease: ease.out, delay: sh.at * stepDelay };
        if (line && stroke === "accent")
          return (
            <motion.g key={i} initial={reduce ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.3 }} transition={show}>
              <path d={sh.d} fill="none" stroke={strokes.accent} strokeWidth={1.2} strokeLinejoin="round" strokeLinecap="round" />
              {!reduce && <Light d={sh.d} dur={2.4} begin={(lights++ % 3) * 0.8} />}
            </motion.g>
          );
        return (
          <motion.path
            key={i}
            d={sh.d}
            fill={fills[sh.tone]}
            stroke={plan ? strokes.accent : strokes[stroke]}
            // faces carry only a hint of an edge; lines and glass stay legible
            strokeOpacity={plan ? 0.55 : stroke === "ink" ? (line ? 0.6 : 0.16) : 1}
            strokeWidth={plan ? 0.8 : line ? 0.9 : 0.8}
            strokeDasharray={plan ? "2.5 2" : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
            filter={colour ? `url(#${u("grain")})` : undefined}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={show}
          />
        );
      })}
    </svg>
  );
}

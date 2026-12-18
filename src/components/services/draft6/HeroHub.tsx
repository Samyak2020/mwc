"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useHubArrival } from "@/components/motion/hubZoom";
import { duration, ease, heroHub, hubBranch } from "@/lib/motion";
import { allServices as c } from "../allServicesData";

// The heroes' hub (after the client's recording of OriginKit's system diagram):
// a white tile with the MWC logo, the eight Workstreams as white chips around
// it, and hairlines between them. Beams of light leave the tile out of step,
// run a line to its chip, and the chip lights up as the beam lands.
//
// The service pages pass their own branches and put the service on the tile
// in the logo's place (six chips: two above, one a side, two below). Theirs
// branches out: the lines run from the tile and each chip opens as its line lands.
//
// One list serves both layouts: from lg the chips ring the tile
// (two above, two a side, two below); below that the tile sits over two
// columns and the lines run down the gutter. The lines are measured from the
// chips themselves, so they meet them at any size.

type Slot = "t" | "b" | "l" | "r";
// each chip's place in the ring, in reading order: positions read --t (the
// tile's side), set on the scene
type Place = { slot: Slot; side: "l" | "r"; at: string };
const PLACE: Place[] = [
  { slot: "t", side: "l", at: "lg:top-0 lg:right-[calc(50%+var(--t)*0.2)]" },
  { slot: "t", side: "r", at: "lg:top-0 lg:left-[calc(50%+var(--t)*0.2)]" },
  { slot: "l", side: "l", at: "lg:top-[calc(29%-1.75em)] lg:right-[calc(50%+var(--t)*1.02)]" },
  { slot: "r", side: "r", at: "lg:top-[calc(29%-1.75em)] lg:left-[calc(50%+var(--t)*1.02)]" },
  { slot: "l", side: "l", at: "lg:bottom-[calc(29%-1.75em)] lg:right-[calc(50%+var(--t)*1.02)]" },
  { slot: "r", side: "r", at: "lg:bottom-[calc(29%-1.75em)] lg:left-[calc(50%+var(--t)*1.02)]" },
  { slot: "b", side: "l", at: "lg:bottom-0 lg:right-[calc(50%+var(--t)*0.2)]" },
  { slot: "b", side: "r", at: "lg:bottom-0 lg:left-[calc(50%+var(--t)*0.2)]" },
];

const PLACE_SIX: Place[] = [
  { slot: "t", side: "l", at: "lg:top-0 lg:right-[calc(50%+var(--t)*0.42)]" },
  { slot: "t", side: "r", at: "lg:top-0 lg:left-[calc(50%+var(--t)*0.42)]" },
  { slot: "l", side: "l", at: "lg:top-[calc(50%-var(--t)*0.06-1.75em)] lg:right-[calc(50%+var(--t)*1.1)]" },
  { slot: "r", side: "r", at: "lg:top-[calc(50%-var(--t)*0.06-1.75em)] lg:left-[calc(50%+var(--t)*1.1)]" },
  { slot: "b", side: "l", at: "lg:bottom-0 lg:right-[calc(50%+var(--t)*0.42)]" },
  { slot: "b", side: "r", at: "lg:bottom-0 lg:left-[calc(50%+var(--t)*0.42)]" },
];

// 24-grid line icons, one per Workstream, in the order of the copy
export const ICONS: ReactNode[] = [
  // Owner's Representative: a person, checked
  <path key="i" d="M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c0-3.3 2.9-5.5 6.5-5.5 1.5 0 2.900.4 4 1M15 18.500l2 2 4-4.500" />,
  // Project Management: a board
  <path key="i" d="M5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4ZM8.500 8v8M12 8v4.500M15.500 8v6" />,
  // Project Scheduling: a calendar
  <path
    key="i"
    d="M5.500 5.500h13A1.500 1.500 0 0 1 20 7v11.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500V7a1.500 1.500 0 0 1 1.500-1.500ZM8.500 3.500v4M15.500 3.500v4M4 10.500h16M8 14h4M11 17h5"
  />,
  // Construction Management: a hard hat
  <path key="i" d="M3 17.500h18M5 17.500V15a7 7 0 0 1 14 0v2.500M10 8.300V13M14 8.300V13M10 8.300a2 2 0 0 1 4 0" />,
  // Safety Management: a shield, checked
  <path key="i" d="M12 3.500 19 6v5.500c0 4.300-2.900 7.400-7 9-4.100-1.600-7-4.700-7-9V6l7-2.500ZM9 12l2.200 2.200L15.200 10" />,
  // Project Coordination: linked nodes
  <path
    key="i"
    d="M12 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM5.500 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM18.500 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM10.800 8.200l-4 7M13.200 8.200l4 7M8 17.500h8"
  />,
  // Engineering Services: drafting compass
  <path key="i" d="M12 7.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 7.300 5.500 20M13 7.300 18.500 20M6.500 14.500c3.300 2.300 7.700 2.300 11 0" />,
  // Technology Project Management: a chip
  <path
    key="i"
    d="M7.500 6h9A1.500 1.500 0 0 1 18 7.500v9a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 16.500v-9A1.500 1.500 0 0 1 7.500 6ZM10 10h4v4h-4zM9.500 3v3M14.500 3v3M9.500 18v3M14.500 18v3M3 9.500h3M3 14.500h3M18 9.500h3M18 14.500h3"
  />,
];

/** the MWC logo on the tile: the mountain in the brand gradients, the
 *  wordmark small and quiet below */
export function TileLogo() {
  const id = useId().replace(/:/g, "");
  return (
    <>
      {/* the stacked logo: the mountain, and the wordmark under it at the
          footer logo's proportions (80% of the mountain's width) */}
      <svg viewBox="0 0 102.9 59.9" className="w-[64%] translate-y-[-2%]" aria-label="MWC" role="img">
        <defs>
          <linearGradient id={`${id}-r`} x1="0" y1="0" x2="102.6" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2EC0DA" />
            <stop offset="0.28" stopColor="#28A7D3" />
            <stop offset="0.5" stopColor="#1E82DC" />
            <stop offset="0.72" stopColor="#2290D4" />
            <stop offset="1" stopColor="#2EC2DD" />
          </linearGradient>
          <linearGradient id={`${id}-b`} x1="41.74" y1="6.11" x2="73.5" y2="27.28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#34466C" />
            <stop offset="0.45" stopColor="#101A3A" />
            <stop offset="1" stopColor="#000714" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id}-r)`}
          fillRule="evenodd"
          d="M102.894 29.9022L70.1026 0.220518L69.5954 0L49.837 14.1793L48.9991 13.7603L41.2368 7.67402L40.6855 7.47555L28.0719 16.4506L22.9559 17.4209L0 29.9904L6.39502 29.9684L24.2129 20.2876L29.1525 19.4717L40.6855 11.3126L49.2416 17.9501L49.7488 18.1045L69.3308 3.99137L98.3509 29.9904L102.563 30.0566L102.894 29.9022Z"
        />
        <path
          fill={`url(#${id}-b)`}
          fillRule="evenodd"
          d="M96.8959 29.8581L69.3532 5.09399L49.683 19.2512L40.6418 12.4372L29.4836 20.3538L24.2573 21.3241L8.53436 29.9022L27.6753 29.9463L23.6398 26.8811L27.9399 24.1467L35.9447 25.7345L33.2544 22.0518L41.5459 14.9291L47.8968 20.861L37.5766 29.3289L49.5507 24.1688L57.6437 28.116L52.9246 23.2647L54.0933 19.3835L60.753 23.1985L65.1633 26.2857L60.9956 16.4727L65.031 13.3855L68.6255 11.07L73.4328 13.9809L96.8959 29.8581Z"
        />
        <g transform="translate(-98.8 29.84)" className="fill-fg">
        <path d="M109.067 29.4286V6.95225H117.772L121.399 18.1904L122.52 22.3882L123.641 18.1904L127.268 6.95225H135.775V29.4286H129.049L129.477 14.5215L127.73 20.6364L124.861 29.4286H119.981L117.047 20.5041L115.365 14.5876L115.794 29.4286H109.067Z" />
        <path d="M157.048 29.4286L154.146 18.8184L153.586 16.108L153.025 18.8184L150.156 29.4286H142.771L136.44 6.95225H143.628L146.134 19.9092L146.793 23.2476L147.519 19.9092L151.047 6.95225H156.52L160.015 19.9092L160.741 23.2476L161.4 19.9092L163.939 6.95225H170.731L164.401 29.4286H157.048Z" />
        <path d="M191.382 14.6206H184.359C183.864 12.7366 182.71 11.778 180.864 11.778C178.127 11.778 176.61 14.1909 176.61 18.2235C176.61 22.256 178.094 24.6028 180.864 24.6028C182.578 24.6028 183.831 23.6773 184.293 21.9585H191.382C190.327 27.3462 186.139 30.0566 181.029 30.0566C174.038 30.0566 169.719 25.5613 169.719 18.2235C169.719 10.8856 174.038 6.32424 181.029 6.32424C186.172 6.32424 190.492 9.10072 191.382 14.6206Z" />
        </g>
      </svg>
    </>
  );
}

type Box = { x: number; y: number; w: number; h: number };

/** the line from the tile to a chip, square turns rounded off */
function route(t: Box, b: Box, slot: Slot, side: "l" | "r", ring: boolean) {
  const cx = t.x + t.w / 2;
  const cy = t.y + t.h / 2;
  const s = side === "l" ? -1 : 1;
  const f = (n: number) => n.toFixed(1);
  const by = b.y + b.h / 2;
  if (!ring) {
    // down the gutter, then out to the chip
    const x = cx + s * 5;
    const edge = side === "l" ? b.x + b.w : b.x;
    const r = Math.min(10, Math.abs(edge - x));
    return `M${f(x)} ${f(t.y + t.h)} V${f(by - r)} Q${f(x)} ${f(by)} ${f(x + s * r)} ${f(by)} H${f(edge)}`;
  }
  if (slot === "t" || slot === "b") {
    const v = slot === "t" ? -1 : 1;
    const x0 = cx + s * t.w * 0.145;
    const x1 = b.x + b.w / 2;
    const y0 = cy + (v * t.h) / 2;
    const y1 = slot === "t" ? b.y + b.h : b.y;
    const m = (y0 + y1) / 2;
    const r = Math.min(Math.abs(y1 - y0) / 2, Math.abs(x1 - x0) / 2);
    return `M${f(x0)} ${f(y0)} V${f(m - v * r)} Q${f(x0)} ${f(m)} ${f(x0 + s * r)} ${f(m)} H${f(x1 - s * r)} Q${f(x1)} ${f(m)} ${f(x1)} ${f(m + v * r)} V${f(y1)}`;
  }
  const v = by < cy ? -1 : 1;
  const x0 = cx + (s * t.w) / 2;
  const x1 = side === "l" ? b.x + b.w : b.x;
  if (Math.abs(by - cy) < t.h * 0.17) return `M${f(x0)} ${f(by)} H${f(x1)}`; // level with the tile
  const y0 = cy + v * t.h * 0.17;
  const m = x1 - s * Math.abs(x1 - x0) * 0.38;
  const r = Math.min(Math.abs(by - y0) / 2, Math.abs(x1 - m));
  return `M${f(x0)} ${f(y0)} H${f(m - s * r)} Q${f(m)} ${f(y0)} ${f(m)} ${f(y0 + v * r)} V${f(by - v * r)} Q${f(m)} ${f(by)} ${f(m + s * r)} ${f(by)} H${f(x1)}`;
}

const STEP = 2; // px between sampled points of a line

/** without an href the chip is a plain label */
export type HubItem = { href?: string; label: string; icon: ReactNode };
const WORKSTREAMS: HubItem[] = c.workstreams.items.map((w, i) => ({ href: w.href!, label: w.lead, icon: ICONS[i] }));

export function HeroHub({ items = WORKSTREAMS, tile: face, className = "" }: { items?: HubItem[]; tile?: ReactNode; className?: string }) {
  const places = items.length === 6 ? PLACE_SIX : PLACE;
  const reduce = useReducedMotion();
  const branches = !!face;
  const { zoomed, play } = useHubArrival();
  const lineAt = (i: number) => hubBranch.delay + i * hubBranch.step;
  const scene = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chips = useRef<(HTMLElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; h: number; paths: string[]; back: { x: number; y: number }[] } | null>(null);

  // measure the chips and lay the lines between them
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const measure = () => {
      const t = tile.current;
      if (!t) return;
      // offsets ignore the entrance transforms
      const box = (n: HTMLElement): Box => {
        let x = 0;
        let y = 0;
        for (let e: HTMLElement | null = n; e && e !== el; e = e.offsetParent as HTMLElement | null) {
          x += e.offsetLeft;
          y += e.offsetTop;
        }
        return { x, y, w: n.offsetWidth, h: n.offsetHeight };
      };
      const ring = window.matchMedia("(min-width: 1024px)").matches;
      const tb = box(t);
      const boxes = places.map((_, i) => box(chips.current[i]!));
      const paths = places.map((p, i) => route(tb, boxes[i], p.slot, p.side, ring));
      // from each chip part of the way back to the tile, where it opens from
      const back = boxes.map((b) => ({
        x: (tb.x + tb.w / 2 - b.x - b.w / 2) * hubBranch.from.travel,
        y: (tb.y + tb.h / 2 - b.y - b.h / 2) * hubBranch.from.travel,
      }));
      setGeo((g) => (g && g.w === el.clientWidth && g.h === el.clientHeight && g.paths.join() === paths.join() ? g : { w: el.clientWidth, h: el.clientHeight, paths, back }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    chips.current.forEach((n) => n && ro.observe(n));
    return () => ro.disconnect();
  }, [places]);

  // the beams
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!geo || !cv || !ctx || reduce || !play) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(geo.w * dpr);
    cv.height = Math.round(geo.h * dpr);
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const lines = geo.paths.map((d) => {
      probe.setAttribute("d", d);
      const len = probe.getTotalLength();
      const n = Math.max(2, Math.ceil(len / STEP));
      return { len, pts: Array.from({ length: n + 1 }, (_, i) => probe.getPointAtLength((i / n) * len)) };
    });

    const B = heroHub.beam;
    let beams: { i: number; age: number; landed: boolean }[] = [];
    const lastAt = lines.map(() => -Infinity);
    const litUntil = lines.map(() => 0);
    let clock = 0;
    let nextAt = branches ? lineAt(places.length) + hubBranch.line.duration : heroHub.startDelay;
    let bag: number[] = [];
    const pick = () => {
      // every line gets its turn, in a fresh random order each round
      // (topped up early when the lines left in this one are still resting)
      const ready = () => bag.findIndex((i) => clock - lastAt[i] > B.rest);
      if (ready() < 0) {
        const left = bag;
        bag = [...left, ...lines.map((_, i) => i).filter((i) => !left.includes(i)).sort(() => Math.random() - 0.5)];
      }
      const k = ready();
      return k < 0 ? -1 : bag.splice(k, 1)[0];
    };
    const light = (i: number, on: boolean) => chips.current[i]?.toggleAttribute("data-lit", on);

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, geo.w, geo.h);
      ctx.lineCap = "round";
      for (const b of beams) {
        const { len, pts } = lines[b.i];
        const tail = Math.min(B.tail.max, Math.max(B.tail.min, len * B.tail.share));
        const head = (b.age / B.travel) * len; // runs past the end while the tail drains in
        const from = Math.max(0, head - tail);
        const to = Math.min(len, head);
        const n = pts.length - 1;
        const a = Math.floor((from / len) * n);
        const z = Math.min(n, Math.ceil((to / len) * n));
        const seg = (width: number, alpha: (k: number) => number, color: string) => {
          for (let i = a; i < z; i++) {
            const k = ((i / n) * len - (head - tail)) / tail; // 0 at the tail, 1 at the head
            const o = alpha(Math.min(1, Math.max(0, k)));
            if (o < 0.01) continue;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            const f = Math.min(1, (to / len) * n - i); // stop the last piece at the head
            ctx.lineTo(pts[i].x + (pts[i + 1].x - pts[i].x) * f, pts[i].y + (pts[i + 1].y - pts[i].y) * f);
            ctx.lineWidth = width;
            ctx.strokeStyle = `rgb(${color} / ${o})`;
            ctx.stroke();
          }
        };
        ctx.lineCap = "butt";
        seg(14, (k) => 0.1 * k ** 3, "190 236 255");
        seg(7, (k) => 0.22 * k ** 2, "190 236 255");
        seg(2, (k) => k ** 1.3, "226 246 255");
        if (head <= len) {
          // between samples, so a slow head glides rather than steps
          const at = (head / len) * n;
          const q = pts[Math.min(n, Math.floor(at))];
          const r = pts[z];
          const f = at - Math.floor(at);
          const p = { x: q.x + (r.x - q.x) * f, y: q.y + (r.y - q.y) * f };
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 13);
          g.addColorStop(0, "rgb(255 255 255 / 0.75)");
          g.addColorStop(0.3, "rgb(190 236 255 / 0.35)");
          g.addColorStop(1, "rgb(190 236 255 / 0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - 13, p.y - 13, 26, 26);
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    let raf = 0;
    let prev = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0);
      prev = now;
      clock += dt;
      if (clock >= nextAt && beams.filter((b) => !b.landed).length < B.most) {
        const i = pick();
        if (i >= 0) {
          beams.push({ i, age: 0, landed: false });
          lastAt[i] = clock;
          nextAt = clock + B.every[0] + Math.random() * (B.every[1] - B.every[0]);
        }
      }
      for (const b of beams) {
        b.age += dt;
        if (!b.landed && b.age >= B.travel) {
          b.landed = true;
          litUntil[b.i] = clock + heroHub.lit;
          light(b.i, true);
        }
      }
      litUntil.forEach((t, i) => {
        if (t && clock > t) {
          litUntil[i] = 0;
          light(i, false);
        }
      });
      beams = beams.filter((b) => b.age < B.travel * (1 + B.tail.max / lines[b.i].len));
      draw();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(cv);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      lines.forEach((_, i) => light(i, false));
    };
  }, [geo, reduce, play, branches, places]);

  // a chip opens out from the tile's side as its line lands
  const opening = (i: number) => {
    const shut = { opacity: 0, scale: hubBranch.from.scale, x: geo?.back[i].x ?? 0, y: geo?.back[i].y ?? 0 };
    return {
      initial: reduce ? (false as const) : { opacity: 0 },
      animate: reduce || (geo && play) ? "open" : "shut",
      variants: {
        shut: { ...shut, transition: { duration: 0 } },
        open: {
          opacity: [0, 1],
          scale: [shut.scale, 1],
          x: [shut.x, 0],
          y: [shut.y, 0],
          transition: { ...hubBranch.chip, delay: lineAt(i) + hubBranch.land },
        },
      },
    };
  };

  return (
    <div className={`hub ${className}`}>
      <div className="hub-box">
        <div ref={scene} className="hub-scene">
          {geo && (
            <motion.svg
              className="pointer-events-none absolute inset-0 size-full"
              viewBox={`0 0 ${geo.w} ${geo.h}`}
              fill="none"
              stroke="#fff"
              strokeWidth={1.25}
              aria-hidden
              initial={reduce || branches ? false : { opacity: 0 }}
              animate={{ opacity: 0.38, transition: { duration: duration.slow, delay: 0.5 } }}
            >
              {geo.paths.map((d, i) =>
                branches ? (
                  <motion.path
                    key={i}
                    d={d}
                    initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                    animate={
                      play
                        ? { pathLength: 1, opacity: 1, transition: { pathLength: { ...hubBranch.line, delay: lineAt(i) }, opacity: { duration: 0, delay: lineAt(i) } } }
                        : undefined
                    }
                  />
                ) : (
                  <path key={i} d={d} />
                ),
              )}
            </motion.svg>
          )}
          <canvas ref={canvas} className="pointer-events-none absolute inset-0 size-full" aria-hidden />
          <div ref={tile} className="hub-tile-at">
            <motion.div
              className="hub-tile"
              initial={reduce || zoomed ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: duration.slow, ease: ease.out, delay: 0.2 } }}
            >
              {face ?? <TileLogo />}
            </motion.div>
          </div>
          <ul role="list" className="contents">
            {items.map((w, i) => {
              const Chip = w.href ? "a" : "span";
              return (
              <motion.li
                key={w.label}
                className={`relative min-w-0 lg:absolute ${places[i].at}`}
                {...(branches ? opening(i) : {
                  initial: reduce ? false : { opacity: 0, y: 8 },
                  animate: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out, delay: 0.35 + i * 0.05 } },
                })}
              >
                <Chip
                  href={w.href}
                  ref={(n: HTMLElement | null) => {
                    chips.current[i] = n;
                  }}
                  className="hub-chip"
                >
                  <span aria-hidden className="hub-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                      {w.icon}
                    </svg>
                  </span>
                  <span className="relative">{w.label}</span>
                </Chip>
              </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

"use client";

import { cubicBezier } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { hubZoom as z } from "@/lib/motion";

// From a pill on the All Services hub into that service's page. The camera
// moves in on the pill, whole, while the photo behind it goes soft; the page
// changes underneath; then it pulls back, the pill drawing in to the square
// tile in the middle of the service's own hub, which branches out.
//
// Stand-ins in a layer over the page do it. The way in runs on the compositor
// (WAAPI), so mounting the next page can't make it stutter; the pill's change of
// shape on the way out is set frame by frame, once that page is settled.

// ---- telling the new page to wait for the camera ----------------------------

let held = false;
const listeners = new Set<() => void>();
const hold = (on: boolean) => {
  held = on;
  listeners.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

/** for a page's hero: did the camera bring us here, and may it play in yet? */
export function useHubArrival() {
  const [zoomed] = useState(() => held);
  const waiting = useSyncExternalStore(subscribe, () => held, () => false);
  return { zoomed, play: !zoomed || !waiting };
}

// ---- the camera -------------------------------------------------------------

type Point = { x: number; y: number };
type Ease = readonly [number, number, number, number];
const centre = (r: DOMRect): Point => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** how far k is through a to b, held at the ends and eased between */
const span = (k: number, a: number, b: number) => {
  const c = Math.min(1, Math.max(0, (k - a) / (b - a)));
  return c * c * (3 - 2 * c);
};
const move = (x: number, y: number, s: number) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;

const FRAMES = 48;
/** keyframes sampled from a function of progress, 0 to 1 (the easing is baked in) */
const frames = (ease: Ease, f: (e: number) => Keyframe) => {
  const at = cubicBezier(...ease);
  return Array.from({ length: FRAMES + 1 }, (_, i) => f(at(i / FRAMES)));
};

/** moves what's behind with the camera, but less, so the pill is nearer */
const behind = (el: HTMLElement, about: Point, opts: KeyframeAnimationOptions, ease: Ease, f: (e: number) => [number, number, number]) => {
  const r = el.getBoundingClientRect();
  el.style.transformOrigin = `${about.x - r.left}px ${about.y - r.top}px`;
  return el.animate(frames(ease, (e) => ({ transform: move(...f(e)) })), opts);
};

/** a hero's photo on its sky, out of focus, over the whole screen */
const softened = (hero: HTMLElement | null) => {
  const sheet = document.createElement("div");
  sheet.className = "transition-grid bg-sky";
  sheet.style.cssText = "position:absolute;inset:0;isolation:isolate;overflow:hidden";
  const top = hero?.getBoundingClientRect().top ?? 0;
  const photo = document.createElement("div");
  photo.style.cssText = `position:absolute;inset:${top}px 0 0;isolation:isolate;mix-blend-mode:multiply`;
  // the photo, and any wash that lies over it
  for (const el of hero?.querySelectorAll<HTMLElement>(":scope > img, :scope > div[aria-hidden]") ?? []) {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.style.transform = "";
    if (copy instanceof HTMLImageElement) {
      copy.style.filter = `blur(${z.blur}px)`;
      copy.style.scale = "1.08"; // the blur's soft edge stays off screen
      photo.append(copy);
    } else sheet.append(copy);
  }
  sheet.prepend(photo);
  return { sheet, photo };
};

type Stage = { layer: HTMLElement; pill: HTMLElement; soft: HTMLElement; box: { w: number; h: number } };

/** in on the pill, until it is large in the middle of the screen */
export async function zoomIn(chip: HTMLElement): Promise<Stage> {
  hold(true);
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const mid = { x: w / 2, y: h / 2 };
  const r = chip.getBoundingClientRect();
  const from = centre(r);
  const full = Math.min((w * (w < 640 ? z.pill.phone : z.pill.share)) / r.width, z.pill.max / r.width, (h * 0.4) / r.height);
  const opts = { duration: z.in.duration * 1000, fill: "both" as const };

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;z-index:100;overflow:hidden;touch-action:none";
  // nothing scrolls meanwhile (stopping Lenis would drop the scrollbar and shift the page)
  layer.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
    },
    { passive: false },
  );

  // laid out at its largest and scaled down to the pill on the page, so it is always crisp
  const pill = chip.cloneNode(true) as HTMLElement;
  const box = { w: r.width * full, h: r.height * full };
  pill.removeAttribute("href");
  pill.setAttribute("data-lit", "");
  pill.style.cssText = `position:absolute;left:${mid.x - box.w / 2}px;top:${mid.y - box.h / 2}px;width:${box.w}px;height:${box.h}px;min-height:0;font-size:${parseFloat(getComputedStyle(chip).fontSize) * full}px`;

  const hero = chip.closest("header");
  const { sheet, photo } = softened(hero);
  layer.append(sheet, pill);
  document.body.append(layer);
  chip.style.visibility = "hidden";

  const at = (e: number) => {
    const s = full ** e;
    const u = full === 1 ? e : (s - 1) / (full - 1);
    return { s, x: u * (mid.x - from.x), y: u * (mid.y - from.y) };
  };
  const follow = (e: number): [number, number, number] => {
    const p = at(e);
    return [p.x * z.depth, p.y * z.depth, p.s ** z.depth];
  };
  for (const el of hero?.children ?? []) {
    behind(el as HTMLElement, from, opts, z.in.ease, follow);
    if (!(el instanceof HTMLImageElement)) el.animate([{ opacity: 1 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], opts);
  }
  behind(photo, from, opts, z.in.ease, follow);
  sheet.animate([{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 1 }], opts);
  await pill.animate(
    frames(z.in.ease, (e) => {
      const p = at(e);
      return { transform: move(from.x + p.x - mid.x, from.y + p.y - mid.y, p.s / full) };
    }),
    opts,
  ).finished;
  return { layer, pill, soft: sheet, box };
}

/** back out, the pill drawing in to the tile of the page's own hub */
export async function zoomOut({ layer, pill, soft, box }: Stage) {
  const tile = document.querySelector<HTMLElement>("main .hub-service .hub-tile");
  const icon = tile?.querySelector("svg");
  if (!tile || !icon) {
    // not a service page after all: just clear
    hold(false);
    await layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" }).finished;
    layer.remove();
    return;
  }
  const mid = { x: document.documentElement.clientWidth / 2, y: window.innerHeight / 2 };
  const r = tile.getBoundingClientRect();
  const to = centre(r);
  const opts = { duration: z.out.duration * 1000, fill: "both" as const };

  // the tile, starting out in the pill's shape under the pill's own face
  const slab = tile.cloneNode(true) as HTMLElement;
  slab.removeAttribute("style");
  slab.replaceChildren();

  // the pill's icon, the box round it and its name, and the tile's name: each
  // laid where it is now, to be moved from the pill's layout to the tile's
  const lift = (el: Element, css = "") => {
    const b = el.getBoundingClientRect();
    const copy = el.cloneNode(true) as HTMLElement;
    const s = getComputedStyle(el);
    copy.style.cssText = `position:absolute;margin:0;left:${b.left}px;top:${b.top}px;width:${b.width + 1}px;height:${b.height}px;font:${s.font};letter-spacing:${s.letterSpacing};text-align:${s.textAlign};color:${s.color};${css}`;
    return { copy, at: centre(b), w: b.width, h: b.height, font: parseFloat(s.fontSize) };
  };
  const face = tile.querySelector<HTMLElement>(".hub-service-face > span")!;
  const square = lift(pill.querySelector(".hub-icon")!, "background:linear-gradient(180deg,var(--color-navy),var(--color-sky) 120%);");
  square.copy.className = "";
  square.copy.style.borderRadius = getComputedStyle(pill.querySelector(".hub-icon")!).borderRadius;
  square.copy.replaceChildren();
  const glyph = lift(pill.querySelector(".hub-icon svg")!, "overflow:visible;");
  const label = lift(pill.lastElementChild!);
  const name = lift(face, "text-wrap:balance;");
  pill.replaceChildren();
  pill.getAnimations().forEach((n) => n.cancel());
  const b = icon.getBoundingClientRect();

  const hero = tile.closest("header");
  const next = softened(hero);
  next.sheet.style.opacity = "0";
  layer.insertBefore(next.sheet, pill);
  layer.insertBefore(slab, pill);
  layer.append(square.copy, glyph.copy, label.copy, name.copy);
  tile.style.visibility = "hidden";

  // behind: this page's photo takes over, still soft, then comes into focus
  const follow = (e: number): [number, number, number] => [0, 0, z.back ** (1 - e)];
  const photo = hero?.querySelector<HTMLElement>(":scope > img");
  const back = photo && behind(photo, to, opts, z.out.ease, follow);
  behind(next.photo, to, opts, z.out.ease, follow);
  next.sheet.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.35 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], opts);
  soft.animate([{ opacity: 1 }, { opacity: 1, offset: 0.26 }, { opacity: 0, offset: 0.27 }, { opacity: 0 }], opts);
  window.setTimeout(() => hold(false), z.out.duration * z.release * 1000);

  const ease = cubicBezier(...z.out.ease);
  const em = parseFloat(getComputedStyle(pill).fontSize);
  const up = centre(b).y - to.y; // the icon's and name's places on the tile
  const down = name.at.y - to.y;
  const draw = (k: number) => {
    const e = ease(k);
    const wide = mix(box.w, r.width, e);
    const tall = mix(box.h, r.height, e);
    const x = mix(mid.x, to.x, e);
    const y = mix(mid.y, to.y, e);
    const round = mix(em, r.width * 0.22, e);
    const place = `left:${x - wide / 2}px;top:${y - tall / 2}px;width:${wide}px;height:${tall}px;border-radius:${round}px;`;
    slab.style.cssText = `position:absolute;${place}--t:${mix(box.h, r.width, e)}px;--d:${r.width * 0.12 * span(e, 0.15, 0.9)}px`;
    pill.style.cssText += `;${place}opacity:${1 - span(e, 0.2, 0.6)}`;
    // side by side on the pill, one above the other on the tile: they part up
    // and down first, then close in to the middle, so they never cross
    const apart = span(e, 0, 0.45) * mix(z.name, 1, e);
    const aside = (1 - span(e, 0.12, 0.95)) * (wide / box.w);
    const put = (part: typeof label, from: Point, off: number, s: number) =>
      (part.copy.style.transform = move(x + (from.x - mid.x) * aside - part.at.x, y + (from.y - mid.y) * aside + off * apart - part.at.y, s));
    const size = mix(1, b.width / glyph.w, e);
    put(glyph, glyph.at, up, size);
    put(square, square.at, up, size);
    glyph.copy.style.color = `color-mix(in srgb, var(--color-sky) ${span(e, 0.02, 0.26) * 100}%, #fff)`;
    square.copy.style.opacity = String(1 - span(e, 0.02, 0.26));
    put(label, label.at, down, mix(1, Math.min(1, (r.width * 0.86) / label.w), Math.min(1, e * 1.3)));
    put(name, label.at, down, mix(Math.min(z.name, label.font / name.font), 1, e));
    label.copy.style.opacity = String(1 - span(e, 0.4, 0.65));
    name.copy.style.opacity = String(span(e, 0.5, 0.75));
  };
  draw(0);
  await new Promise<void>((done) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, now - t0) / opts.duration);
      draw(k);
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  tile.style.visibility = "";
  back?.cancel();
  if (photo) photo.style.transformOrigin = "";
  layer.remove();
}

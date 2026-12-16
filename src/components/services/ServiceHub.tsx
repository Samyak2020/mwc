"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { navMenu } from "@/lib/motion";
import { ICONS, TileLogo } from "@/components/services/draft6/HeroHub";
import { serviceGroups } from "@/components/nav/navData";

// The hub in short form: every service as an icon round the MWC tile, with the
// current one's line run out and its icon lit. The Services menu shows it as a
// picture, whole at rest; pointing at a link moves the camera in on that icon,
// which opens into a pill with its name.
// Everything is in em, so the font size set on it is its scale.

// what to keep in view when a service's wide photo is cropped to a tall frame
const FOCUS = ["50%", "48%", "50%", "48%", "88%", "62%", "90%", "100%", "18%", "32%", "62%"];

// icons for the three Specialized Services, on the same 24 grid as the rest
const MORE: ReactNode[] = [
  // Plant Outage Management: a power button
  <path key="i" d="M12 3.500v8M7.300 6.500a7.500 7.500 0 1 0 9.400 0" />,
  // Utility Interconnection Coordination: a transmission tower
  <path key="i" d="M12 3 7 21M12 3l5 18M5 8.500h14M6.500 13h11M9.300 13l6.400 8M14.700 13l-6.400 8" />,
  // Power Plant Decommissioning: a cooling tower
  <path key="i" d="M7 4h10M7.500 4c.8 6-.2 10-2.500 16h14c-2.300-6-3.300-10-2.500-16M8 10.500h8" />,
];
const ALL = [...ICONS, ...MORE];

export const SERVICES = serviceGroups.flatMap((g) => g.links).map((l, i) => ({ ...l, icon: ALL[i], focus: `${FOCUS[i]} 50%`, photo: `/services/motion/${l.href.split("/").pop()}.jpg` }));

/** a service's line icon */
export function ServiceIcon({ href }: { href: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {SERVICES.find((s) => s.href === href)?.icon}
    </svg>
  );
}

// the stage, drawn at 16px to the em: four icons down each side, three below
const W = 340;
const H = 400;
const T = 92; // the tile's side
const TILE = { x: W / 2, y: 176 };
const AT = SERVICES.map((_, i) => (i < 8 ? { x: i % 2 ? W - 28 : 28, y: 38 + Math.floor(i / 2) * 92 } : { x: W / 2 + (i - 9) * 76, y: H - 28 }));
const em = (px: number) => `${px / 16}em`;

const line = (i: number) => {
  const { x, y } = AT[i];
  if (i >= 8) {
    const k = i - 9;
    const x0 = TILE.x + k * 18;
    const y0 = TILE.y + T * 0.62;
    const m = 316;
    return k ? `M${x0} ${y0} V${m - 12} Q${x0} ${m} ${x0 + k * 12} ${m} H${x - k * 12} Q${x} ${m} ${x} ${m + 12} V${y - 20}` : `M${x0} ${y0} V${y - 20}`;
  }
  const s = i % 2 ? 1 : -1;
  const row = Math.floor(i / 2);
  const x0 = TILE.x + (s * T) / 2;
  const y0 = TILE.y + (row - 1.5) * 18;
  const m = x - s * 46;
  const v = y < y0 ? -1 : 1;
  const r = Math.min(12, Math.abs(y - y0) / 2);
  return `M${x0} ${y0} H${m - s * r} Q${m} ${y0} ${m} ${y0 + v * r} V${y - v * r} Q${m} ${y} ${m + s * r} ${y} H${x - s * 20}`;
};

/** where the menu's camera goes for icon i: a pill opens away from the tile, so
 *  its inner edge is what stays put; O is where that edge lands in the frame */
export function cameraFor(i: number) {
  if (i < 0) return { x: 0, y: 0, scale: 1 };
  const scale = navMenu.service.zoom;
  const { x, y } = AT[i];
  const [px, ox, oy] = i >= 8 ? [x, 0, 44] : i % 2 ? [x - 20, -116, 0] : [x + 20, 116, 0];
  return { x: ox - scale * (px - W / 2), y: oy - scale * (y - H / 2), scale };
}

export function ServiceHub({ href, className = "" }: { href: string | null; className?: string }) {
  const reduce = useReducedMotion();
  const on = SERVICES.findIndex((l) => l.href === href);
  const { line: run } = navMenu.service;
  return (
    <div className={`relative ${className}`} style={{ width: em(W), height: em(H) }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" fill="none" stroke="#fff" strokeWidth="1.2" aria-hidden>
        <g opacity="0.45">
          {SERVICES.map((l, i) => (
            <path key={l.href} d={line(i)} />
          ))}
        </g>
        {on >= 0 && (
          <motion.path
            key={on}
            d={line(on)}
            strokeWidth="2"
            strokeLinecap="round"
            className="[filter:drop-shadow(0_0_5px_#e2f6ff)]"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={run}
          />
        )}
      </svg>
      <div className="absolute" style={{ "--t": em(T), width: em(T), height: em(T), left: em(TILE.x - T / 2), top: em(TILE.y - T / 2) } as CSSProperties}>
        <div className="hub-tile">
          <TileLogo />
        </div>
      </div>
      {AT.map((p, i) => {
        const s = SERVICES[i];
        const icon = (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {s.icon}
          </svg>
        );
        return (
          <span
            key={s.href}
            data-lit={i === on ? "" : undefined}
            data-grow={i >= 8 ? "both" : i % 2 ? "right" : "left"}
            // the bottom three sit close together: the other two make room
            className={`hub-pill ${on >= 8 && i >= 8 && i !== on ? "opacity-0" : ""}`}
            style={{ top: em(p.y - 20), ...(i >= 8 ? { left: em(p.x) } : i % 2 ? { left: em(p.x - 20) } : { right: em(W - p.x - 20) }) }}
          >
            <span className="hub-icon">{icon}</span>
            <span className="hub-pill-name" ref={(n) => n?.style.setProperty("--w", `${(n.firstElementChild as HTMLElement).offsetWidth}px`)}>
              <span data-long={s.label.length > 26 ? "" : undefined}>{s.label}</span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

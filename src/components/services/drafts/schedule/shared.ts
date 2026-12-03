import type { CSSProperties } from "react";

// Shared bits for the "Schedule" draft: the schedule grid (hairline columns,
// twelve to the track, no dates) and a balanced line splitter for the
// line-by-line display headings.

export const gridLines = (alpha: number): CSSProperties => ({
  backgroundImage: `linear-gradient(to right, rgb(251 252 255 / ${alpha}) 1px, transparent 1px)`,
  backgroundSize: "calc(100% / 12) 100%",
});

export const gridLinesInk = (alpha: number): CSSProperties => ({
  backgroundImage: `linear-gradient(to right, rgb(0 6 17 / ${alpha}) 1px, transparent 1px)`,
  backgroundSize: "calc(100% / 12) 100%",
});

// the fewest lines of at most `max` characters, then evened out
export function lines(t: string, max = 22) {
  const words = t.split(" ");
  const fit = (w: number) => {
    const out: string[] = [];
    for (const word of words) {
      const last = out[out.length - 1];
      if (last && (last + " " + word).length <= w) out[out.length - 1] = last + " " + word;
      else out.push(word);
    }
    return out;
  };
  const n = fit(max).length;
  let w = Math.max(...words.map((x) => x.length));
  while (fit(w).length > n) w++;
  return fit(w);
}

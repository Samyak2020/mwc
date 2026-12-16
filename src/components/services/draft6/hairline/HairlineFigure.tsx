"use client";

import { useEffect, useRef } from "react";

// Mounts one Hairline figure (an isometric line drawing that answers the
// pointer) the way the hairline-create bench does: a stage with an svg in it,
// handed to the figure's mount. The kernel and each figure load on the client
// only, once, in their own chunks.
//
// The figures in ./figures are written in the skill's format: they read the
// kernel from a global `HL` and register themselves by calling a global
// `hairline({ name, means, range, mount, ... })`. Both globals are set here,
// before the first figure is imported, and nothing else reads them.

type Handle = { set(value: number): void; destroy(): void };
type Figure = {
  name: string;
  means: string;
  range: [number, number, number];
  mount(host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string | null } }, value: number): Handle;
};
type Kernel = {
  inject(root: Document): void;
  mk(tag: string, attrs: Record<string, string>, parent: Element): SVGSVGElement;
};

/** the All Services Workstreams' figures */
type WorkstreamFigure = "contract" | "baseline" | "schedule" | "floors" | "lockout" | "docket" | "review" | "cutover";
/** the service pages' own, one per page (../../page/figures) */
export type ScopeFigure =
  | "milestones"
  | "budget"
  | "balance"
  | "shifts"
  | "hardhats"
  | "logbook"
  | "disciplines"
  | "handover"
  | "turbine"
  | "energize"
  | "closure";
/** the 404 page's building site (../../../not-found) */
type PageFigure = "site404";
export type FigureName = WorkstreamFigure | ScopeFigure | PageFigure;

const FIGURES: Record<FigureName, () => Promise<unknown>> = {
  contract: () => import("./figures/contract.js"),
  baseline: () => import("./figures/baseline.js"),
  schedule: () => import("./figures/schedule.js"),
  floors: () => import("./figures/floors.js"),
  lockout: () => import("./figures/lockout.js"),
  docket: () => import("./figures/docket.js"),
  review: () => import("./figures/review.js"),
  cutover: () => import("./figures/cutover.js"),
  milestones: () => import("../../page/figures/milestones.js"),
  budget: () => import("../../page/figures/budget.js"),
  balance: () => import("../../page/figures/balance.js"),
  shifts: () => import("../../page/figures/shifts.js"),
  hardhats: () => import("../../page/figures/hardhats.js"),
  logbook: () => import("../../page/figures/logbook.js"),
  disciplines: () => import("../../page/figures/disciplines.js"),
  handover: () => import("../../page/figures/handover.js"),
  turbine: () => import("../../page/figures/turbine.js"),
  energize: () => import("../../page/figures/energize.js"),
  closure: () => import("../../page/figures/closure.js"),
  site404: () => import("../../../not-found/site.js"),
};

const registry = new Map<string, Figure>();
let kernel: Promise<Kernel> | null = null;

async function load(name: FigureName) {
  kernel ??= import("./kernel.js").then((m) => {
    const g = globalThis as unknown as { HL: unknown; hairline: (f: Figure) => void };
    g.HL = m.HL;
    g.hairline = (f) => registry.set(f.name, f);
    return m.HL as Kernel;
  });
  const HL = await kernel;
  await FIGURES[name]();
  const figure = registry.get(name);
  if (!figure) throw new Error(`hairline: figure "${name}" did not register`);
  return { HL, figure };
}

export function HairlineFigure({ name, label, className = "" }: { name: FigureName; label?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    let handle: Handle | null = null;
    let gone = false;
    load(name).then(({ HL, figure }) => {
      if (gone) return;
      HL.inject(document);
      if (!label) stage.setAttribute("aria-label", figure.means);
      const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
      // the figure's caption (what is under the pointer); the panel doesn't show it
      const read = { textContent: null as string | null };
      handle = figure.mount({ stage, svg, read }, figure.range[1]);
    });
    return () => {
      gone = true;
      handle?.destroy();
      stage.querySelector(":scope > svg")?.remove();
    };
  }, [name, label]);

  return <div ref={ref} data-hairline={name} role="img" aria-label={label} className={className} />;
}

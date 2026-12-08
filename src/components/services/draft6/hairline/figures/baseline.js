/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Baseline: four pillars stand on a rounded plinth (scope, broad and square;
 * budget, a round stack of coins; risks, tall and narrow; decisions, capped),
 * with a thin rail on two posts behind them at the approved height. At rest
 * they stand off it, some above and some below: the variances, with the rail
 * the one bright mark. The pointer picks a pillar, tested against the rest
 * tops; it eases to meet the rail exactly and takes the bright stroke, and its
 * neighbours move toward the rail less, staggered by distance. The slider is
 * how far the neighbours follow.
 */
const {
  Cam, clamp, facing, fit, open, proj, prism, rings, ringAt, rrect, run,
  tween, tset, tval, tdone, disposer, mk, pointer, put, register, solid,
} = HL;

const HB = 26, PZ = 6, RV = -15, RU0 = -62, RU1 = 56, R2 = Math.SQRT1_2;
// [name, u along the row, half x, half y, corner, variance at rest]
const COLS = [
  ["scope", -44, 9, 9, 3.5, 10],
  ["budget", -15, 7, 7, 7, -12],
  ["risks", 12, 5.5, 7.5, 2.5, 13],
  ["decisions", 37, 6, 6, 2.5, -8],
];
const FALL = [1, 1, 0.55, 0.25], STEP = 45;
/** The row runs across the screen: u along it, v toward the viewer, turned into world x, y. */
const at = (u, v) => [(u + v) * R2, (v - u) * R2];
const rot = (ring) => ring.map((q) => ({ u: (q.u + q.v) * R2, v: (q.v - q.u) * R2, nu: (q.nu + q.nv) * R2, nv: (q.nv - q.nu) * R2 }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let follow = value, act = -1;

  const C = Cam(45, 0.5, 2.55);
  fit(C, [...[[-70, -24], [64, -24], [-70, 18], [64, 18]].map(([u, v]) => [...at(u, v), -PZ]), [...at(-44, -12), 42], [...at(12, -12), 42]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, rot(rrect(-70, -24, 64, 18, 20, 14)), rot(rrect(-67.8, -21.8, 61.8, 15.8, 17.8, 14)), -PZ, 0));

  // the rail and its two posts stand behind every pillar, so they are painted first
  for (const u of [RU0, RU1]) {
    const [r, i] = rings(-1.6, -1.6, 1.6, 1.6, 1.6, 0.5), [x, y] = at(u, RV);
    const sh = (ring) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));
    put(solid(g), prism(P, front, sh(r), sh(i), 0, HB - 1));
  }
  const rail = solid(g);
  put(rail, prism(P, front, rot(rrect(RU0 - 3, RV - 1.8, RU1 + 3, RV + 1.8, 1.8, 4)), rot(rrect(RU0 - 2.4, RV - 1.2, RU1 + 2.4, RV + 1.2, 1.2, 4)), HB - 2.2, HB));
  rail.sil.classList.add("hi");

  // pillars, left to right: side by side, none in front of another
  const cols = COLS.map(([name, u, hx, hy, r, vr], i) => {
    // on the baseline when the top's far edge sits on the rail's front edge, seen from the camera
    const e = i === 3 ? 2.5 : 0, vf = -((hx + hy + 2 * e - 2 * r) * R2 + r);
    const hT = HB + (vf - RV - 1.8) * 0.5 / Math.cos(Math.asin(0.5)), h0 = hT + vr;
    const [cx, cy] = at(u, 0), x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy;
    const ring = rrect(x0, y0, x1, y1, r, 14), inner = rrect(x0 + 1.5, y0 + 1.5, x1 - 1.5, y1 - 1.5, Math.max(0.5, r - 1.5), 14);
    const el = solid(g), marks = mk("path", { class: "nf lo" }, el.g);
    const cap = i === 3 ? solid(el.g) : null;
    return { i, name, x: cx, y: cy, x0, y0, x1, y1, vr, hT, h0, ring, inner, el, marks, cap, tw: tween(h0), drawn: NaN };
  });

  function drawCol(c, h) {
    if (h === c.drawn) return;
    c.drawn = h;
    const top = c.cap ? h - 2 : h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, top));
    // budget: a stack of coins, a seam every few units
    if (c.i === 1) {
      let d = "";
      for (let z = 5; z < top - 2; z += 5) d += open(ringAt(P, run(c.ring, front), z));
      c.marks.setAttribute("d", d);
    }
    // decisions: a cap wider than its shaft
    if (c.cap) {
      const [r, i] = rings(c.x0 - 2.5, c.y0 - 2.5, c.x1 + 2.5, c.y1 + 2.5, 3, 1.2);
      put(c.cap, prism(P, front, r, i, top, h));
    }
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const c of cols) { drawCol(c, tval(c.tw, now)); if (!tdone(c.tw, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  /** Pick by rest pose: the pillar whose centre is nearest on screen x, inside the band its rest pose spans. */
  function hit([x, y]) {
    let best = -1, bd = Infinity;
    for (const c of cols) {
      const d = Math.abs(P(c.x, c.y, 0)[0] - x);
      if (d < bd) { bd = d; best = c.i; }
    }
    if (best < 0 || bd > 32) return -1;
    const c = cols[best], hi = P(c.x0, c.y0, Math.max(c.h0, c.hT))[1] - 10, lo = P(c.x1, c.y1, 0)[1] + 8;
    return y >= hi && y <= lo ? best : -1;
  }

  function retarget(now, from) {
    for (const c of cols) {
      const d = from < 0 ? 0 : Math.abs(c.i - from);
      const k = act < 0 ? 0 : d === 0 ? 1 : follow * FALL[d];
      tset(c.tw, c.h0 + (c.hT - c.h0) * clamp(k, 0, 1), now, d * STEP);
    }
  }

  function setActive(a) {
    if (a === act) return;
    const from = a >= 0 ? a : act;
    act = a;
    retarget(performance.now(), from);
    for (const c of cols) c.el.sil.classList.toggle("hi", c.i === a);
    rail.sil.classList.toggle("hi", a < 0);
    if (a < 0) read.textContent = "rest";
    else { const v = cols[a].vr; read.textContent = `${cols[a].name} ${v > 0 ? "+" : "−"}${Math.abs(v)}`; }
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { follow = v; if (act >= 0) { retarget(performance.now(), act); B.wake(); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "baseline",
  means: "Four pillars stand off an approved baseline rail: the one under the pointer is brought back to meet it, and its neighbours follow.",
  rules: [1, 2, 4, 5],
  range: [0.25, 0.6, 0.9],
  tour: [[95, 140], [169, 160], [238, 120], null],
  mount,
});

// a module, so the page can load it on its own
export {};

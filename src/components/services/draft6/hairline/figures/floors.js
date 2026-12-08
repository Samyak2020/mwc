/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Floors: a building under construction, five floor slabs on short columns
 * standing on a site plinth. The top floor is unfinished: a part-poured slab,
 * a dashed edge where the rest will go, and two columns and a stub. The
 * pointer's height picks a floor; it slides out like a drawer for inspection
 * while the floors above lift to open it, staggered by distance, and it takes
 * the bright stroke. At rest the stack is slightly, unevenly opened and the
 * top floor, where work is happening, is bright and part-way out. The slider
 * is how far the chosen floor slides out.
 *
 * Hit test: the pointer is put on each floor's rest mid-plane, which never
 * moves, and the floor that puts it nearest its middle is chosen.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rings, rrect, ringAt, unproj,
  tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid,
} = HL;

const N = 5, W = 60, D = 44, ST = 4, FH = 11, LV = ST + FH, GAP = 9, STEP = 45, CW = 4;
const PART = 38, REST_S = 9;
const REST_L = [0, 0.8, 2.2, 2.8, 4.6];
const COLS = [[3, 3], [28, 3], [53, 3], [3, 37], [28, 37], [53, 37]];
// the unfinished top: two full columns and a stub, on the part-poured slab
const TOP_COLS = [[3, 3, FH], [3, 37, FH], [28, 3, FH * 0.45]];
const PX0 = -12, PX1 = W + 26, PY0 = -12, PY1 = D + 12, PB = 5;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let SL = value;
  const C = Cam(45, 0.5, 1.85);
  const zTop = (N - 1) * LV + ST + FH + GAP + REST_L[N - 1];
  fit(C, [[PX0, PY0, -PB], [PX1, PY1, -PB], [PX1, PY0, -PB], [PX0, PY1, -PB],
    [0, 0, zTop], [W, D, zTop], [W + 34, 0, zTop], [W + 34, D, 0]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(PX0, PY0, PX1, PY1, 8, 2.2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  const floors = [];
  for (let j = 0; j < N; j++) {
    const top = j === N - 1, fg = mk("g", {}, g);
    const guide = top ? mk("path", { class: "nf dash" }, fg) : null;
    const slab = solid(fg);
    const cols = (top ? TOP_COLS : COLS.map(([x, y]) => [x, y, FH]))
      .slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1]))
      .map(([x, y, h]) => ({ x, y, h, el: solid(fg) }));
    const s0 = top ? REST_S : 0;
    floors.push({ j, top, guide, slab, cols, s: tween(s0), l: tween(REST_L[j]), drawn: "" });
  }

  function drawFloor(f, s, l) {
    const key = s.toFixed(2) + "," + l.toFixed(2);
    if (key === f.drawn) return;
    f.drawn = key;
    const z0 = f.j * LV + l, x1 = f.top ? PART : W;
    const [sr, si] = rings(s, 0, x1 + s, D, 3, 1.2);
    put(f.slab, prism(P, front, sr, si, z0, z0 + ST));
    if (f.guide) f.guide.setAttribute("d", poly(ringAt(P, rrect(PART + s, 0, W + s, D, 3, 4), z0 + ST)));
    for (const c of f.cols) {
      const [cr, ci] = rings(c.x + s, c.y, c.x + CW + s, c.y + CW, 1.4, 0.6);
      put(c.el, prism(P, front, cr, ci, z0 + ST, z0 + ST + c.h));
    }
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const f of floors) {
      drawFloor(f, tval(f.s, now), tval(f.l, now));
      if (!tdone(f.s, now) || !tdone(f.l, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);

  // the floor whose rest mid-plane puts the pointer nearest its middle; -1 when it is off the building
  function hit([sx, sy]) {
    let best = -1, bd = Infinity;
    for (let j = 0; j < N; j++) {
      const [x, y] = unproj(C, sx, sy, j * LV + LV / 2);
      const d = Math.max(Math.abs(x - W / 2) / (W / 2), Math.abs(y - D / 2) / (D / 2));
      if (d < bd) { bd = d; best = j; }
    }
    return bd < 1.3 ? best : -1;
  }

  let act = -2;
  function lit(k) { floors.forEach((f) => { const on = f.j === k; f.slab.sil.classList.toggle("hi", on); f.cols.forEach((c) => c.el.sil.classList.toggle("hi", on)); }); }
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : N - 1;
    act = a;
    for (const f of floors) {
      const delay = Math.abs(f.j - from) * STEP;
      if (a < 0) { tset(f.s, f.top ? REST_S : 0, now, delay); tset(f.l, REST_L[f.j], now, delay); }
      else { tset(f.s, f.j === a ? SL : 0, now, delay); tset(f.l, f.j > a ? GAP : 0, now, delay); }
    }
    lit(a < 0 ? N - 1 : a);
    read.textContent = a < 0 ? "rest" : "floor " + (a + 1);
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { SL = clamp(v, 0, 34); if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "floors",
  means: "A building going up: the pointer picks a floor, which slides out for inspection while the floors above lift to open it.",
  rules: [1, 2, 4, 5],
  range: [14, 24, 34],
  tour: [[191, 202], [191, 161], [191, 118], null],
  mount,
});

// a module, so the page can load it on its own
export {};

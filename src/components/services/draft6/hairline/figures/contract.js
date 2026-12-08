/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Contract: a bound contract lies flat on a desk plate, with four document
 * trays round it: progress reports (ruled sheets), pay applications (a binder
 * clip), change orders (tabbed sheets) and quality records (an inspection
 * stamp), each with its own stack height. The pointer picks a tray; its top
 * sheet slides out, lifts and lands on the contract to be checked, taking the
 * bright stroke, while the trays beside it start to slide theirs out, staggered
 * by distance round the desk. At rest a change order is already half out and
 * the contract's signature line is the bright mark. The slider is the lift.
 */
const {
  Cam, clamp, circ, facing, fillet, fit, hull, lerp, poly, proj, prism, rings, seg, unproj,
  tween, tset, tval, tdone, disposer, mk, pointer, put, register, solid,
} = HL;

const DESK = 70, DT = 6, TX = 16, TY = 19, TH = 4, T = 2.4, SW = 12, SH = 15, CW = 18, CH = 25, CT = 2;
const NAMES = ["progress", "pay app", "change", "quality"];
const AT = [[0, -50], [50, 0], [0, 50], [-50, 0]];
const COUNT = [4, 3, 5, 2];
const LAND = [-1, -5], REST_T = [0.24, 0, 0, 0], NEAR = 0.3, FAR = 0.1, STEP = 45;
const JIT = [[0, 0], [1.6, -1.2], [-1.3, 1.3], [1.1, 1.8], [-1.5, -0.6]];
const RECT = fillet([[-SW, -SH], [SW, -SH], [SW, SH], [-SW, SH]], [1.5, 1.5, 1.5, 1.5]);
// a change order's flag, sticking out from under the sheet's near edge
const FLAG = fillet([[SW - 4, -4], [SW + 4.5, -4], [SW + 4.5, 3], [SW - 4, 3]], [1.2, 1.2, 1.2, 1.2]);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value, act = -1;

  // Fitted to the desk and the highest arc a sheet can take, so nothing leaves the frame.
  const C = Cam(45, 0.5, 1.65);
  fit(C, [[-DESK, -DESK, -DT], [DESK, DESK, -DT], [DESK, -DESK, -DT], [-DESK, DESK, -DT], [-20, -3, 42], [-3, -20, 42]], 200, 166);
  const P = proj(C), front = facing(C);

  /** A sheet is a thin plate: a filled hull, its top outline dim, its silhouette over both. */
  function sheetEls(parent) {
    return { fo: mk("path", { class: "fo" }, parent), top: mk("path", { class: "nf lo" }, parent), sil: mk("path", { class: "nf sil" }, parent) };
  }
  function drawSheet(el, shape, cx, cy, z, th = T) {
    const lo = shape.map(([u, v]) => P(cx + u, cy + v, z)), hi = shape.map(([u, v]) => P(cx + u, cy + v, z + th));
    const h = poly(hull(lo.concat(hi)));
    el.fo.setAttribute("d", h); el.sil.setAttribute("d", h); el.top.setAttribute("d", poly(hi));
  }

  const g = mk("g", {}, svg);
  const [dr, di] = rings(-DESK, -DESK, DESK, DESK, 12, 2.4);
  put(solid(g), prism(P, front, dr, di, -DT, 0));

  /** Tray i with every sheet but its top one, which moves. */
  function tray(i) {
    const [hx, hy] = AT[i];
    const [r, inn] = rings(hx - TX, hy - TY, hx + TX, hy + TY, 4, 1.6);
    put(solid(g), prism(P, front, r, inn, 0, TH));
    for (let s = 0; s < COUNT[i] - 1; s++) {
      const grp = mk("g", {}, g), cx = hx + JIT[s][0], cy = hy + JIT[s][1], z = TH + s * T;
      if (i === 2) drawSheet(sheetEls(grp), FLAG.map(([u, v]) => [u, v + 5 * (s - 2)]), cx, cy, z + T * 0.35, T * 0.3);
      drawSheet(sheetEls(grp), RECT, cx, cy, z);
    }
  }

  /** The contract: a bound document with a spine, ruled lines, a seal and a signature line. */
  let sig;
  function contract() {
    const [cr, ci] = rings(-CW, -CH, CW, CH, 2, 1.4);
    put(solid(g), prism(P, front, cr, ci, 0, CT));
    const [sr, si] = rings(-CW + 1, -CH + 1, CW - 1, -CH + 5, 1.5, 0.8);
    put(solid(g), prism(P, front, sr, si, CT, CT + 1.6));
    mk("path", { class: "nf lo", d: [-14, -8, -2, 4, 10].map((v) => seg(P(-11, v, CT), P(v === 10 ? 2 : 11, v, CT))).join("") }, g);
    mk("path", { class: "nf lo", d: poly(circ(3, 12).map((q) => P(-8 + q.u, 19 + q.v, CT))) }, g);
    sig = mk("path", { class: "nf hi", d: seg(P(-1, 19, CT), P(13, 19, CT)) }, g);
  }

  // back to front by x + y: the two far trays, the contract, the two near trays
  tray(0); tray(3); contract(); tray(1); tray(2);

  // the top sheets, painted last: they are always the highest thing near them
  const mv = AT.map((home, i) => {
    const grp = mk("g", {}, g), flag = i === 2 ? sheetEls(grp) : null, el = sheetEls(grp);
    const feat = mk("path", { class: "nf lo" }, grp), clip = i === 1 ? solid(grp) : null;
    return { i, home, el, flag, feat, clip, zs: TH + (COUNT[i] - 1) * T, t: tween(REST_T[i]), drawn: "" };
  });

  function drawTop(s, cx, cy, z) {
    if (s.flag) drawSheet(s.flag, FLAG.map(([u, v]) => [u, v + 7]), cx, cy, z + T * 0.35, T * 0.3);
    drawSheet(s.el, RECT, cx, cy, z);
    const zt = z + T, w = (u, v) => P(cx + u, cy + v, zt);
    let d = "";
    if (s.i === 0) d = [-9, -4, 1, 6].map((v, k) => seg(w(-8, v), w(k === 2 ? 1 : 8, v))).join("");
    if (s.i === 1) {
      d = [-4, 1].map((v) => seg(w(-8, v), w(8, v))).join("");
      const [r, inn] = rings(cx - 4.5, cy - SH - 1.5, cx + 4.5, cy - SH + 4, 1.2, 0.7);
      put(s.clip, prism(P, front, r, inn, zt, zt + 2.6));
    }
    if (s.i === 2) d = [-9, -4].map((v) => seg(w(-8, v), w(8, v))).join("");
    if (s.i === 3) d = poly(circ(4.5, 16).map((q) => w(q.u + 3, q.v + 6))) + seg(w(-8, -8), w(8, -8));
    s.feat.setAttribute("d", d);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of mv) {
      const t = tval(s.t, now);
      if (!tdone(s.t, now)) moving = true;
      const key = t + "," + lift;
      if (key === s.drawn) continue;
      s.drawn = key;
      // slide out over the first quarter, then lift and carry over to the contract
      const u = clamp((t - 0.25) / 0.75, 0, 1);
      const z = lerp(s.zs, CT, u) + lift * Math.sin(Math.PI * u);
      drawTop(s, lerp(s.home[0], LAND[0], t), lerp(s.home[1], LAND[1], t), z);
    }
    return moving;
  });
  bag.add(B.unregister);

  /** The tray under the pointer, tested against each tray's resting stack top; -1 for none. */
  function hit([x, y]) {
    let best = -1, bd = 1;
    AT.forEach(([hx, hy], i) => {
      const [wx, wy] = unproj(C, x, y, TH + COUNT[i] * T);
      const d = Math.max(Math.abs(wx - hx) / (TX + 5), Math.abs(wy - hy) / (TY + 5));
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const s of mv) {
      const k = Math.abs(s.i - from), d = Math.min(k, 4 - k);
      tset(s.t, a < 0 ? REST_T[s.i] : d === 0 ? 1 : d === 1 ? NEAR : FAR, now, d * STEP);
      s.el.sil.classList.toggle("hi", s.i === a);
    }
    sig.classList.toggle("hi", a < 0);
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "contract",
  means: "Four trays of site paperwork round a contract: the tray under the pointer sends its top sheet over to be checked against it.",
  rules: [1, 2, 4, 5],
  range: [8, 18, 30],
  tour: [[258, 110], [142, 172], [258, 172], null],
  mount,
});

// a module, so the page can load it on its own
export {};

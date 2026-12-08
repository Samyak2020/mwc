/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Docket: a desk file sorter of three stepped tiers, three folders to a tier.
 * Each folder's tab carries its due date as a row of dots. The folder under
 * the pointer rises out of its tier and stands straight; its neighbours lean
 * away, staggered out from it and less the farther they are. At rest the
 * folders sit unevenly and one is already pulled part-way. The slider is the
 * lift, in world units.
 */
const {
  Cam, clamp, fillet, fit, open, poly, proj, rad, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const W = 70, H = 36, TW = 20, TH = 7, TK = 1.3, TABS = [6, 26, 46];
const TIER = 24, FLOOR = [28, 14, 0], LIP = [44, 30, 16], PT = 2, N = 9;
const X0 = -6, X1 = W + 6, Y1 = 3 * TIER;
// rest: lean (deg, negative leans back), lift; folder 4 is pulled part-way
const REST = [[-11, 2], [-8, 0], [-12, 5], [-9, 0], [-4, 13], [-11, 1], [-8, 4], [-12, 0], [-9, 2]];
const DUE = [2, 4, 1, 3, 2, 4, 1, 3, 2];
const BACK = -20, FWD = 9, FALL = [1, 0.6, 0.35, 0.18];

const yOf = (i) => Math.floor(i / 3) * TIER + 6 + (i % 3) * 6.5;
const tierOf = (i) => Math.floor(i / 3);

/** Folder i, flat in its own plane: the back leaf with its tab, at one of three tab positions. */
function shape(i) {
  const t0 = TABS[(i * 2) % 3];
  return {
    t0,
    pts: fillet(
      [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
      [1, 1, 2.6, 1.6, 2.2, 2.2, 1.6, 2.6],
    ),
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value;

  const C = Cam(45, 0.5, 1.9);
  fit(C, [[X0 - PT, 0, 0], [X1 + PT, Y1, 0], [X1 + PT, 0, 0], [X0 - PT, Y1, 0],
    [W, 4, FLOOR[0] + H + TH + 26], [0, 4, FLOOR[0] + H + TH + 26], [0, Y1 + 6, H + TH]], 200, 166);
  const P = proj(C);

  const g = mk("g", {}, svg);
  const path = (d, cls, parent = g) => mk("path", { d, class: cls }, parent);

  // a thin plate: its far face dim, its near face the silhouette (the second line is its thickness)
  const plate = (pts, map, a, b) => {
    path(poly(pts.map((p) => P(...map(p, a)))), "lo");
    path(poly(pts.map((p) => P(...map(p, b)))), "sil");
  };
  // the stepped side panel, in (y, z)
  const side = fillet(
    [[0, 0], [Y1, 0], [Y1, LIP[2]], [2 * TIER, LIP[2]], [2 * TIER, LIP[1]], [TIER, LIP[1]], [TIER, LIP[0]], [0, LIP[0]]],
    [2, 2, 2, 1.5, 2, 1.5, 2, 2],
  );
  const onSide = ([y, z], x) => [x, y, z];
  const riser = (y, h) => fillet([[X0, 0], [X1, 0], [X1, h], [X0, h]], [1, 1, 2, 2]);
  const onRiser = (y) => ([x, z], d) => [x, y + d, z];

  plate(side, onSide, X0 - PT, X0);
  plate(riser(0, LIP[0]), onRiser(0), -PT, 0);

  const folders = [];
  for (let t = 0; t < 3; t++) {
    // the tier's floor, then its folders back to front, then the riser in front of it
    const y0 = t * TIER, z = FLOOR[t];
    path(poly([[X0, y0, z], [X1, y0, z], [X1, y0 + TIER, z], [X0, y0 + TIER, z]].map((p) => P(...p))), "lo");
    for (let i = t * 3; i < t * 3 + 3; i++) {
      const grp = mk("g", {}, g), { t0, pts } = shape(i);
      const back = path("", "lo", grp), face = path("", "sil", grp), leaf = path("", "nf", grp);
      const dots = [];
      for (let k = 0; k < 4; k++) dots.push(mk("circle", { r: 1.1, class: k < DUE[i] ? "dot m" : "dot off" }, grp));
      folders.push({ t0, pts, back, face, leaf, dots, a: tween(REST[i][0]), z: tween(REST[i][1]), drawn: "" });
    }
    const yr = (t + 1) * TIER, hr = LIP[t];
    plate(riser(yr, hr), onRiser(yr), 0, PT);
  }
  plate(side, onSide, X1, X1 + PT);

  function draw(i, th, lift) {
    const f = folders[i], tag = th.toFixed(2) + lift.toFixed(2);
    if (tag === f.drawn) return;
    f.drawn = tag;
    const s = Math.sin(rad(th)), c = Math.cos(rad(th)), y = yOf(i), zb = FLOOR[tierOf(i)] + lift;
    const w = (u, v) => P(u, y + v * s, v * c + zb);
    const wb = (u, v) => P(u, y + v * s - TK * c, v * c + TK * s + zb);
    f.back.setAttribute("d", poly(f.pts.map((p) => wb(p[0], p[1]))));
    f.face.setAttribute("d", poly(f.pts.map((p) => w(p[0], p[1]))));
    // the front leaf, a little shorter than the back one, and its fold
    f.leaf.setAttribute("d", open([w(0.4, H - 5), w(W - 0.4, H - 5)]) + seg(w(4, H - 9), w(W - 4, H - 9)));
    f.dots.forEach((el, k) => place(el, w(f.t0 + 4 + k * 4, H + TH / 2)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    folders.forEach((f, i) => {
      draw(i, tval(f.a, now), tval(f.z, now));
      if (!tdone(f.a, now) || !tdone(f.z, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  // hit test: each folder's REST top edge, a fixed line on screen; nearest line, within the folder's width
  const o = P(0, 0, 0), e1 = P(1, 0, 0), ex = [e1[0] - o[0], e1[1] - o[1]], el = Math.hypot(ex[0], ex[1]);
  const ux = [ex[0] / el, ex[1] / el], HALF = (W / 2) * el + 4;
  const FACE = H * (P(0, 0, 0)[1] - P(0, 0, 1)[1]);
  const tops = REST.map(([th, lift], i) =>
    P(W / 2, yOf(i) + H * Math.sin(rad(th)), H * Math.cos(rad(th)) + FLOOR[tierOf(i)] + lift));
  function hit([x, y]) {
    let best = -1, bd = FACE;
    tops.forEach((c, i) => {
      const qx = x - c[0], qy = y - c[1], r = qx * ux[0] + qy * ux[1], dd = qy * ux[0] - qx * ux[1];
      // how far below the folder's resting top edge the pointer is: the nearest top above it wins
      if (Math.abs(r) <= HALF && dd > -5 && dd < bd) { bd = dd; best = i; }
    });
    return best;
  }

  let act = -1;
  const rest = 4;
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : Math.max(act, 0);
    act = a;
    folders.forEach((f, i) => {
      const dist = Math.abs(i - from), k = FALL[clamp(dist, 0, 3)], [th0, z0] = REST[i];
      const th = a < 0 ? th0 : i === a ? 0 : i < a ? th0 + (BACK - th0) * k : th0 + (FWD - th0) * k;
      tset(f.a, th, now, dist * 45);
      tset(f.z, i === a ? LIFT : z0, now, dist * 45);
      const on = a < 0 ? i === rest : i === a;
      f.face.classList.toggle("hi", on);
      f.dots.forEach((d, j) => d.classList.toggle("m", j < DUE[i] && !on));
    });
    read.textContent = a < 0 ? "rest" : "item " + String(a + 1).padStart(2, "0");
    B.wake();
  }
  setActive(-1, true);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { LIFT = v; if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "docket",
  means: "A stepped desk sorter of folders, each tab dotted with its due date: the one under the pointer rises, the rest lean away.",
  rules: [1, 2, 5, 10],
  range: [10, 18, 26],
  tour: [[236, 124], [177, 205], [208, 160], null],
  mount,
});

// a module, so the page can load it on its own
export {};

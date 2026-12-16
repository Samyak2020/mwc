/* eslint-disable */
// @ts-nocheck
// The 404 as a building site, drawn on the Hairline kernel in the service
// pages' shaded style. The first 4 is built (blue means built, as in the scope
// figures), two tower cranes lay the 0 block by block and start over once it
// is done, and the last 4 is footings, bare steel and its outline.
//
// Axes: +x along the number, +y towards the viewer, +z up. The scene is one
// function of time, pose(t), so it loops exactly; reduced motion holds STILL.

const VIEW = [640, 470];
const U = 17, W = 4 * U, H = 6 * U, D = 22; // a block's side; a digit's width, height and depth
const X = [0, 100, 200]; // where each digit starts

// A 4, clockwise seen from behind: the outline, then the hole.
const FOUR = [
  [[37, 0], [56, 0], [56, 21], [68, 21], [68, 39], [56, 39], [56, H], [33, H], [0, 40], [0, 21], [37, 21]],
  [[20, 39], [37, 71], [37, 39]],
];

// The 0 is a ring of sixteen blocks, [column, row]. Most of it stands from the
// start, so it always reads as a 0; each crane closes its own half, bottom up.
const COURSE = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1], [0, 2], [3, 2], [0, 3], [3, 3]];
const LEFT = [[0, 4], [0, 5], [1, 5]];
const RIGHT = [[3, 4], [3, 5], [2, 5]];

// One crane's round, in seconds from its start.
const T = { hoist: [0.15, 0.95], swing: [0.7, 1.75], lower: [1.65, 2.25], drop: 2.3, fall: 0.17, up: [2.5, 3], back: [2.75, 3.7], down: [3.4, 3.95], next: 1.9 };
const ROUND = 4, LAG = ROUND / 2;
const BUILT = ROUND * LEFT.length + LAG - 1.3, HOLD = 2.8, CLEAR = 1.3; // all laid, admired, cleared
const LOOP = BUILT + HOLD + CLEAR;
const STILL = ROUND + 1.75;
const CRANES = [
  { x: 64, y: -27, h: 160, carry: 114, pad: [44, 60], jobs: LEFT, lag: 0 },
  { x: 163, y: -27, h: 144, carry: 108, pad: [196, 60], jobs: RIGHT, lag: LAG },
];
const GAP = 8; // hook to block
const FALL = 11; // how far a block is let go above its place

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, k) => a + (b - a) * k;
/** how far t is through [a, b], eased at both ends */
const span = (t, [a, b]) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };

function mount({ stage, svg }) {
  const { Cam, disposer, facing, fit, mk, open, poly, prism, proj, put, r2, reducedMotion, register, rings, solid } = HL;
  svg.setAttribute("viewBox", `0 0 ${VIEW.join(" ")}`);
  const bag = disposer(), AZ = 30, C = Cam(AZ, 0.45, 2.06);
  fit(C, [[-18, -44, -5], [286, -44, 0], [-18, 80, -5], [286, 80, -5], [64, -27, 180], [48, -58, 164]], VIEW[0] / 2, VIEW[1] / 2);
  const P = proj(C), O = P(0, 0, 0);
  const group = (g) => mk("g", {}, g);
  const path = (cls, d, g) => mk("path", { class: cls, d }, g);
  const runs = (list) => list.map((r) => open(r.map((q) => P(...q)))).join("");
  const at = (x, y, z) => { const q = P(x, y, z); return `translate(${r2(q[0] - O[0])} ${r2(q[1] - O[1])})`; };
  const sa = Math.sin((AZ * Math.PI) / 180) * Math.sqrt(1 - 0.45 * 0.45);

  /** loops in x/z pushed back from y1 to y0: tops, right sides, then the front */
  const extrude = (g, loops, y0, y1, tone) => {
    const sides = [];
    for (const l of loops) {
      let last = null; // a curve's facets join into one face
      l.forEach((a, i) => {
        const b = l[(i + 1) % l.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / n, nz = (a[0] - b[0]) / n;
        if (n < 1e-6) return;
        if (nx * sa + nz * 0.45 <= 1e-3) { last = null; return; }
        const up = nz > 0.5, d = (a[0] + b[0]) * sa + (a[1] + b[1]) * 0.45;
        if (last && last.up === up && last.nx * nx + last.nz * nz > 0.95) { last.pts.push(b); last.nx = nx; last.nz = nz; last.d = Math.max(last.d, d); }
        else sides.push((last = { pts: [a, b], up, d, nx, nz }));
      });
    }
    sides.sort((p, q) => p.d - q.d);
    for (const { pts, up } of sides) path(`${tone} ${up ? "t" : "s"}`, poly([...pts.map((q) => P(q[0], y1, q[1])), ...pts.slice().reverse().map((q) => P(q[0], y0, q[1]))]), g);
    path(`${tone} f`, loops.map((l) => poly(l.map((q) => P(q[0], y1, q[1])))).join(""), g);
  };
  const box = (g, x0, y0, z0, x1, y1, z1, tone = "steel") => extrude(g, [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]]], y0, y1, tone);

  // ---- the ground ----------------------------------------------------------
  const ground = group(svg);
  const [ring, inner] = rings(-18, -44, 286, 80, 12, 1.5);
  put(solid(ground), prism(P, facing(C), ring, inner, -5, 0));
  path("nf lo", runs([[[-8, 34, 0], [276, 34, 0]], [[-8, -12, 0], [276, -12, 0]], ...X.flatMap((x) => [[[x - 8, -40, 0], [x - 8, 76, 0]], [[x + W + 8, -40, 0], [x + W + 8, 76, 0]]])]), ground);
  for (const c of CRANES) path("nf dash", runs([[[c.pad[0] - 16, c.pad[1] - 17, 0], [c.pad[0] + 16, c.pad[1] - 17, 0], [c.pad[0] + 16, c.pad[1] + 17, 0], [c.pad[0] - 16, c.pad[1] + 17, 0], [c.pad[0] - 16, c.pad[1] - 17, 0]]]), ground);
  // the shade each digit throws on the plate
  for (const x of [X[0], X[1]]) path("shade", poly([P(x + 2, D, 0), P(x + W, D, 0), P(x + W + 13, D + 24, 0), P(x + 11, D + 24, 0)]), ground);

  // ---- the cranes' masts, behind the digits --------------------------------
  const masts = group(svg);
  for (const c of CRANES) {
    const m = 3;
    box(masts, c.x - 9, c.y - 9, 0, c.x + 9, c.y + 9, 4);
    box(masts, c.x - m, c.y - m, 4, c.x + m, c.y + m, c.h - 4);
    const front = [], side = [];
    for (let z = 4, i = 0; z <= c.h - 4; z += 8, i++) { front.push([c.x + (i % 2 ? m : -m), c.y + m, z]); side.push([c.x + m, c.y + (i % 2 ? -m : m), z]); }
    path("nf lace", runs([front, side]), masts);
  }

  // ---- the first 4: built --------------------------------------------------
  const four = group(svg);
  extrude(four, FOUR, 0, D, "sky");
  const joints = [];
  for (let z = U; z < H; z += U) {
    const xs = FOUR.flatMap((l) => l.flatMap((a, i) => { const b = l[(i + 1) % l.length]; return (a[1] - z) * (b[1] - z) < 0 ? [a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])] : []; })).sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) joints.push([[xs[i], D, z], [xs[i + 1], D, z]]);
  }
  path("nf joint", runs(joints), four);

  // ---- the last 4: footings, steel and an outline --------------------------
  const last = group(svg), lx = X[2];
  const on = (y) => (q) => [lx + q[0], y, q[1]];
  const closed = (l) => [...l, l[0]];
  path("nf plan", runs([...FOUR.map((l) => closed(l).map(on(0))), ...FOUR.flat().map((q) => [on(0)(q), on(D)(q)])]), last);
  const posts = [[4, 58], [40, 100], [53, 84]];
  for (const y of [3, D - 3]) {
    const back = y === 3;
    for (const [x, h] of posts) box(last, lx + x - 5, y - 4, 0, lx + x + 5, y + 4, 3);
    // the far frame has gone up further than the near one
    for (const [x, h] of posts) box(last, lx + x - 1.6, y - 1.6, 3, lx + x + 1.6, y + 1.6, back ? h : h * 0.66);
    path("nf lace", runs([[[lx + 40, y, 4], [lx + 53, y, 21]], [[lx + 53, y, 4], [lx + 40, y, 21]]]), last);
    box(last, lx + 2, y - 1.6, 20, lx + (back ? 66 : 55), y + 1.6, 23.5);
    if (back) {
      box(last, lx + 2, y - 1.6, 37, lx + 66, y + 1.6, 40.5);
      path("nf lace", runs([[[lx + 40, y, 41], [lx + 53, y, 60]], [[lx + 53, y, 41], [lx + 40, y, 60]], [[lx + 40, y, 60], [lx + 53, y, 60]]]), last);
      for (const x of [4, 53]) box(last, lx + x - 1.6, y, 20, lx + x + 1.6, D - 3, 23.5);
    }
    // bars left standing for the next pour
    path("nf lace", runs(posts.flatMap(([x, h]) => [-1, 1].map((s) => [[lx + x + s, y, back ? h : h * 0.66], [lx + x + s, y, (back ? h : h * 0.66) + 6]]))), last);
  }
  path("nf plan", runs(FOUR.map((l) => closed(l).map(on(D)))), last);
  // beams waiting on the ground
  for (const [y, z] of [[44, 0], [50, 0], [56, 0], [47, 4], [53, 4]]) box(last, 222, y - 1.8, z, 274, y + 1.8, z + 3.6);

  // ---- the 0 ---------------------------------------------------------------
  const zero = group(svg), ox = X[1];
  const slot = {}, slots = (list) => list.forEach((k) => (slot[k] = group(zero)));
  slots([[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 0], [2, 0]]);
  // the falsework that carries the top of the 0 until it is closed
  const prop = group(zero), px0 = ox + U, px1 = ox + 3 * U;
  for (const y of [4, D - 4]) {
    for (const x of [px0 + 4, px0 + U, px1 - 4]) box(prop, x - 0.9, y - 0.9, U, x + 0.9, y + 0.9, 5 * U - 2.5);
    path("nf lace", runs([[[px0 + 4, y, U], [px0 + U, y, 3 * U]], [[px0 + U, y, U], [px0 + 4, y, 3 * U]], [[px0 + U, y, 3 * U], [px1 - 4, y, 5 * U - 3]], [[px1 - 4, y, 3 * U], [px0 + U, y, 5 * U - 3]], [[px0 + 4, y, 3 * U], [px1 - 4, y, 3 * U]]]), prop);
  }
  box(prop, px0 + 1, 2, 5 * U - 2.5, px1 - 1, D - 2, 5 * U - 0.4);
  slots([[1, 5], [2, 5], [3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5]]);
  const front = group(svg); // blocks on the ground or in the air, over all the digits

  /** one block, its outer corner rounded where the 0 turns; drawn at the origin and moved */
  const block = ([c, r]) => {
    const R = U * 0.82, cx = c === 0 ? -1 : c === 3 ? 1 : 0, cz = r === 0 ? -1 : r === 5 ? 1 : 0, pts = [];
    for (const [sx, sz, a0] of [[-1, -1, 180], [1, -1, 270], [1, 1, 0], [-1, 1, 90]]) {
      const x = (sx * U) / 2, z = ((sz + 1) * U) / 2;
      if (sx !== cx || sz !== cz) pts.push([x, z]);
      else for (let i = 0; i <= 8; i++) { const a = ((a0 + (90 * i) / 8) * Math.PI) / 180; pts.push([x - sx * R + R * Math.cos(a), z - sz * R + R * Math.sin(a)]); }
    }
    const g = group(slot[[c, r]]), raw = group(g), sky = group(g);
    extrude(raw, [pts], -D / 2, D / 2, "raw");
    extrude(sky, [pts], -D / 2, D / 2, "sky");
    return { g, sky, home: slot[[c, r]], x: ox + (c + 0.5) * U, y: D / 2, z: r * U };
  };
  for (const k of COURSE) { const b = block(k); b.g.setAttribute("transform", at(b.x, b.y, b.z)); }
  const jobs = CRANES.map((c) => c.jobs.map(block));

  // a puff at the foot of a block as it lands
  const puffs = CRANES.map(() => path("nf puff", "", front));

  // ---- what the cranes move ------------------------------------------------
  const tops = CRANES.map(() => {
    const g = group(svg);
    return { g, rope: path("nf rope", "", g), hook: path("steel f", "", g), jib: group(g) };
  });
  svg.insertBefore(tops[1].g, tops[0].g); // the taller crane passes over
  for (const t of tops) {
    t.part = {};
    for (const n of ["weight-s", "weight-f", "weight-t", "under", "arm", "cab-s", "cab-f", "cab-t"]) t.part[n] = path(`steel ${n === "arm" ? "t" : n === "under" ? "s" : n.slice(-1)}`, "", t.jib);
    t.lace = path("nf lace", "", t.jib);
    t.tie = path("nf rope", "", t.jib);
    t.lamp = mk("circle", { r: 3, class: "dot" }, t.jib);
  }
  const { hull } = HL;

  /** the turning part of a crane: arm, counterweight, cab and ties */
  const turn = (t, c, a, reach) => {
    const ca = Math.cos(a), sn = Math.sin(a);
    const w = (l, s, z) => P(c.x + l * ca - s * sn, c.y + l * sn + s * ca, c.h + z);
    const bar = (l0, l1, s, z0, z1) => [[l0, -s], [l1, -s], [l1, s], [l0, s]].flatMap(([l, q]) => [w(l, q, z0), w(l, q, z1)]);
    const top = (l0, l1, s, z) => poly([w(l0, -s, z), w(l1, -s, z), w(l1, s, z), w(l0, s, z)]);
    const solidBox = (n, l0, l1, s, z0, z1) => {
      t.part[n + "-s"].setAttribute("d", poly(hull(bar(l0, l1, s, z0, z1))));
      t.part[n + "-f"].setAttribute("d", "");
      t.part[n + "-t"].setAttribute("d", top(l0, l1, s, z1));
    };
    const L = 104, B = -34;
    solidBox("weight", B, B + 11, 4, -9, 3);
    t.part.under.setAttribute("d", poly(hull(bar(B, L, 1.8, 0, 4))));
    t.part.arm.setAttribute("d", top(B, L, 1.8, 4));
    solidBox("cab", -4.5, 4.5, 4.5, -6, 5);
    const z = [];
    for (let l = 6, i = 0; l <= L; l += 5, i++) z.push(w(l, sn > 0 && ca < 0.5 ? (ca > 0 ? -1.8 : 1.8) : -1.8, i % 2 ? 4 : 0));
    const apex = w(0, 0, 20);
    t.lace.setAttribute("d", open(z) + open([w(-3, 0, 5), apex, w(3, 0, 5)]));
    t.tie.setAttribute("d", open([w(B + 5, 0, 4), apex, w(L * 0.62, 0, 4)]) + open([apex, w(L * 0.95, 0, 4)]));
    t.lamp.setAttribute("cx", r2(apex[0])); t.lamp.setAttribute("cy", r2(apex[1]));
  };

  // ---- the whole scene at a moment -----------------------------------------
  const polar = (c, x, y) => [Math.atan2(y - c.y, x - c.x), Math.hypot(x - c.x, y - c.y)];
  const move = (b, home, x, y, z) => {
    const want = home ? b.home : front;
    if (b.g.parentNode !== want) want.appendChild(b.g);
    b.g.setAttribute("transform", at(x, y, z));
  };
  const alpha = (el, v) => { const s = String(r2(v)); if (el.style.opacity !== s) { el.style.opacity = s; el.style.display = v < 0.01 ? "none" : ""; } };

  const pose = (t) => {
    const gone = (z) => span(t, [BUILT + HOLD + (1 - z / H) * 0.6, BUILT + HOLD + (1 - z / H) * 0.6 + 0.6]);
    CRANES.forEach((c, i) => {
      const n = t - c.lag, list = jobs[i], j = Math.max(0, Math.min(list.length - 1, Math.floor(n / ROUND))), s = n - j * ROUND, b = list[j], more = j + 1 < list.length;
      const [pa, pr] = polar(c, ...c.pad), [ba, br] = polar(c, b.x, b.y);
      const out = span(s, T.swing), home = span(s, T.back), k = out - home;
      const a = mix(pa, ba, k), reach = mix(pr, br, k);
      // the load trails as the arm sets off and runs on as it stops
      const sway = s < T.drop ? -Math.sin(out * Math.PI * 2) * 3.2 : 0;
      const hx = c.x + Math.cos(a) * reach - Math.sin(a) * sway * Math.sign(ba - pa), hy = c.y + Math.sin(a) * reach + Math.cos(a) * sway * Math.sign(ba - pa);
      const low = b.z + FALL;
      const load = s < T.drop ? mix(mix(0, c.carry, span(s, T.hoist)), low, span(s, T.lower)) : mix(mix(low, c.carry, span(s, T.up)), more ? 0 : c.carry * (1 - span(t, [LOOP - 1.2, LOOP])), span(s, T.down));
      list.forEach((q, m) => {
        const age = n - m * ROUND, seen = m === 0 ? span(t, [0, 0.4]) : span(age + ROUND, [T.next, T.next + 0.5]);
        const fell = age - T.drop;
        if (fell < 0) {
          const held = m === j && s > 0;
          if (held) move(q, s > T.swing[1] && s >= T.lower[0] + 0.1, hx, hy, load);
          else move(q, false, c.pad[0], c.pad[1], 0);
          alpha(q.g, seen); alpha(q.sky, 0);
          return;
        }
        const f = clamp01(fell / T.fall), r = clamp01((fell - T.fall) / 0.2);
        move(q, true, q.x, q.y, q.z + FALL * (1 - f * f) + (f === 1 ? Math.sin(Math.PI * r) * 1.5 : 0));
        alpha(q.sky, span(fell, [T.fall, T.fall + 0.55]));
        alpha(q.g, 1 - gone(q.z));
      });
      const h = load + U, top = c.h;
      const tp = tops[i], hk = P(hx, hy, h + GAP), tr = P(c.x + Math.cos(a) * reach, c.y + Math.sin(a) * reach, top);
      const slung = s > 0.05 && s < T.drop;
      tp.rope.setAttribute("d", open([tr, hk]) + (slung ? [-1, 1].flatMap((e) => [-1, 1].map((g) => open([hk, P(hx + e * U * 0.36, hy + g * D * 0.36, h)]))).join("") : ""));
      tp.hook.setAttribute("d", poly([[hk[0] - 3, hk[1] - 5], [hk[0] + 3, hk[1] - 5], [hk[0] + 2, hk[1] + 1], [hk[0] - 2, hk[1] + 1]]));
      turn(tp, c, a, reach);
      // the puff
      const pf = (s - T.drop - T.fall) / 0.45, e = puffs[i];
      if (pf > 0 && pf < 1 && n < list.length * ROUND) {
        const o = 1 - (1 - pf) * (1 - pf), lo = U / 2 + 1 + o * 4, hi = lo + 5 * (1 - pf) + 1;
        e.setAttribute("d", runs([-1, 1].flatMap((d) => [[0, 2], [3, 5], [-4, 0.5]].map(([y, z]) => [[b.x + d * lo, D + y, b.z + z * o], [b.x + d * hi, D + y, b.z + z * 1.6 * o]]))));
        e.style.opacity = String(r2(1 - pf));
      } else if (e.style.opacity !== "0") e.style.opacity = "0";
    });
    // the falsework comes out once the 0 is closed, and goes back in for the next
    alpha(prop, 1 - span(t, [BUILT + 0.5, BUILT + 1.1]) + span(t, [LOOP - 0.5, LOOP]));
  };

  let t = 0;
  const B = register(stage, (dt) => {
    if (reducedMotion()) { pose(STILL); return false; }
    t = (t + dt) % LOOP;
    pose(t);
    return true;
  });
  bag.add(B.unregister);
  bag.add(() => svg.replaceChildren());
  return { set() {}, destroy: bag.dispose };
}

hairline({
  name: "site404",
  means: "The number 404 as a building site: the first 4 is built, two tower cranes are laying the 0 block by block, and the last 4 is still bare steel and an outline.",
  range: [0, 0, 1],
  mount,
});

export {};

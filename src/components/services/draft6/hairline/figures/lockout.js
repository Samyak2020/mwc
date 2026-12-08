/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Lockout: a group lockout hasp on a wall board, one padlock per contractor
 * hung through its holes. The lock under the pointer is tugged: its shackle
 * slides down to the bottom of its slot, the body swings out and holds, and
 * the shackle never leaves the hasp. Its neighbours sway less, staggered out
 * from it. At rest the locks hang unevenly and the hasp is bright. The slider
 * is the swing, in degrees.
 */
const {
  Cam, clamp, fit, hull, open, poly, proj, rad, rrect, run,
  tset, tval, tween, tdone, disposer, mk, place, pointer, register,
} = HL;

const N = 5, DX = 24, YH = 13.25, PT = 1.25, AR = 4.5, TB = 1.15, LG = 12, BW = 7, BH = 18, BT = 4;
// rest pose of each lock: swing (deg, + toward the viewer), twist (deg), lift in its slot
const REST = [[-6, 8, 1.8], [4, -6, 0.4], [-3, 12, 2.6], [9, -9, 1.0], [-1, 5, 2.1]];
const X1 = (N - 1) * DX, TUG = -1.3, FALL = [1, 0.42, 0.18, 0.08];

/** Lock i's frame: local a (across the body), b (up), c (out of its face), swung about the shackle's arc and twisted about the hole. */
function frame(i, phi, psi, lift) {
  const cf = Math.cos(rad(phi)), sf = Math.sin(rad(phi)), cp = Math.cos(rad(psi)), sp = Math.sin(rad(psi));
  return (a, b, c) => {
    const b0 = b + AR, a1 = a * cf - b0 * sf, b1 = a * sf + b0 * cf - AR;
    return [i * DX + a1 * sp + c * cp, YH + a1 * cp - c * sp, b1 + lift];
  };
}

/** A flat rounded solid: ring and inner in (u, v), stood out along c from c0 to c1 by W; the crease rides the c1 face. */
function slab(P, V, W, ring, inner, c0, c1) {
  const at = (r, c) => r.map((q) => P(...W(q.u, q.v, c)));
  const faces = (q) => {
    const p = W(q.u, q.v, c1), n = W(q.u + q.nu, q.v + q.nv, c1);
    return (n[0] - p[0]) * V[0] + (n[1] - p[1]) * V[1] + (n[2] - p[2]) * V[2] > 0;
  };
  return { sil: poly(hull(at(ring, c0).concat(at(ring, c1)))), crease: open(at(run(inner, faces), c1)) };
}

/** The shackle's centre line, front leg up, over the arc, back leg down, with its two offset edges. */
const SHK = (() => {
  const pts = [];
  for (let b = -LG; b < -AR; b += 2.5) pts.push([1, 0, b]);
  for (let k = 0; k <= 12; k++) pts.push([0, (k / 12) * Math.PI, 0]);
  for (let b = -AR - 2.5; b >= -LG; b -= 2.5) pts.push([-1, 0, b]);
  pts.push([-1, 0, -LG]);
  return pts.map(([leg, th, b]) => (r) => (leg ? [leg * r, b] : [r * Math.cos(th), -AR + r * Math.sin(th)]));
})();

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let SW = value;

  const C = Cam(45, 0.5, 2.15);
  const ext = [];
  for (const i of [0, N - 1]) for (const ph of [-10, 40]) {
    const F = frame(i, ph, 0, 3);
    ext.push(F(BW, -LG - BH, BT), F(-BW, -LG - BH, -BT), F(BW, -LG - BH, -BT));
  }
  fit(C, ext.concat([[-18, -3, 16], [X1 + 18, 0, 16], [X1 + 18, -3, -40], [-18, 0, -40]]), 200, 166);
  const P = proj(C);
  const o = P(0, 0, 0), e = [P(1, 0, 0), P(0, 1, 0), P(0, 0, 1)].map((q) => [q[0] - o[0], q[1] - o[1]]);
  const V = [e[1][0] * e[2][1] - e[2][0] * e[1][1], e[2][0] * e[0][1] - e[0][0] * e[2][1], e[0][0] * e[1][1] - e[1][0] * e[0][1]];

  const g = mk("g", {}, svg);
  const plate = (cls, d, parent) => mk("path", { d, class: cls }, parent);
  const two = (parent, s) => { const sil = plate("sil", s.sil, parent); plate("nf lo", s.crease, parent); return sil; };

  // the board, screwed to the wall, and the hasp's two tabs bent back to it
  const WB = (u, v, c) => [u, c, v];
  two(g, slab(P, V, WB, rrect(-18, -40, X1 + 18, 16, 6, 6), rrect(-16.4, -38.4, X1 + 16.4, 14.4, 4.4, 6), -3, 0));
  for (const [u, v] of [[-12, 10], [X1 + 12, 10], [-12, -34], [X1 + 12, -34]]) place(mk("circle", { r: 1.2, class: "dot off" }, g), P(u, 0, v));
  const WT = (x) => (u, v, c) => [c + x, u, v];
  for (const x of [-10, X1 + 7.5]) two(g, slab(P, V, WT(x), rrect(0, -6, 13, 6, 2, 4), rrect(0.8, -5.2, 12.2, 5.2, 1.2, 4), 0, 2.5));

  const bodies = mk("g", {}, g), shackles = mk("g", {}, g), hasp = mk("g", {}, g), fronts = mk("g", {}, g);
  const WH = (u, v, c) => [u, c, v];
  const haspSil = two(hasp, slab(P, V, WH, rrect(-10, -6, X1 + 10, 6, 4, 6), rrect(-8.8, -4.8, X1 + 8.8, 4.8, 2.8, 6), YH - PT, YH + PT));
  for (let i = 0; i < N; i++) plate("nf", poly(rrect(i * DX - 2.2, -2.8, i * DX + 2.2, 4.2, 2, 3).map((q) => P(q.u, YH + PT, q.v))), hasp);
  haspSil.classList.add("hi");

  const body = rrect(-BW, -LG - BH, BW, -LG, 3.5, 4), bodyIn = rrect(-BW + 1.2, -LG - BH + 1.2, BW - 1.2, -LG - 1.2, 2.3, 4);
  const key = [];
  for (let k = 0; k <= 10; k++) { const t = rad(-62 + k * 30.4); key.push([1.8 * Math.cos(t), -LG - 9 + 1.8 * Math.sin(t)]); }
  key.push([-0.9, -LG - 13.5], [0.9, -LG - 13.5]);

  const locks = REST.map(([ph, ps, lz]) => {
    const bg = mk("g", {}, bodies);
    return {
      sil: plate("sil", "", bg), cr: plate("nf lo", "", bg), key: plate("nf", "", bg),
      shk: plate("sil", "", shackles), front: plate("sil", "", fronts),
      ph: tween(ph), ps: tween(ps), lz: tween(lz), rest: [ph, ps, lz], drawn: "",
    };
  });

  function draw(i, ph, ps, lz) {
    const L = locks[i], tag = ph.toFixed(2) + ps.toFixed(2) + lz.toFixed(2);
    if (tag === L.drawn) return;
    L.drawn = tag;
    const F = frame(i, ph, ps, lz), s = slab(P, V, F, body, bodyIn, -BT, BT);
    L.sil.setAttribute("d", s.sil);
    L.cr.setAttribute("d", s.crease);
    L.key.setAttribute("d", poly(key.map(([a, b]) => P(...F(a, b, BT)))));
    const at = (r) => SHK.map((f) => P(...F(...f(r), 0)));
    const out = at(AR + TB), inn = at(AR - TB);
    L.shk.setAttribute("d", poly(out.concat(inn.reverse())));
    // the part of the shackle in front of the hasp, painted after it
    const keep = SHK.findIndex((f) => F(...f(AR), 0)[1] < YH + PT);
    const n = keep < 0 ? SHK.length : Math.max(keep, 1);
    const o2 = at(AR + TB).slice(0, n), i2 = at(AR - TB).slice(0, n);
    L.front.setAttribute("d", poly(o2.concat(i2.reverse())));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    locks.forEach((L, i) => {
      draw(i, tval(L.ph, now), tval(L.ps, now), tval(L.lz, now));
      if (!tdone(L.ph, now) || !tdone(L.ps, now) || !tdone(L.lz, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  // hit test: each lock's REST pose, by screen x, inside its own height
  const bands = REST.map(([ph, ps, lz], i) => {
    const F = frame(i, ph, ps, lz);
    return { x: P(...F(0, -LG - BH / 2, 0))[0], y0: P(...F(0, AR, 0))[1] - 10, y1: P(...F(0, -LG - BH, 0))[1] + 10 };
  });
  function hit([x, y]) {
    let best = -1, bd = 16;
    bands.forEach((b, i) => { const d = Math.abs(x - b.x); if (d < bd && y > b.y0 && y < b.y1) { bd = d; best = i; } });
    return best;
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : Math.max(act, 0);
    act = a;
    locks.forEach((L, i) => {
      const d = Math.abs(i - from), delay = d * 45, [ph, ps, lz] = L.rest;
      const sway = a < 0 ? ph : i === a ? SW : ph + SW * FALL[clamp(d, 0, 3)] * 0.6;
      tset(L.ph, sway, now, delay);
      tset(L.ps, i === a ? 0 : ps, now, delay);
      tset(L.lz, i === a ? TUG : lz, now, delay);
      for (const el of [L.sil, L.shk, L.front]) el.classList.toggle("hi", i === a);
    });
    haspSil.classList.toggle("hi", a < 0);
    read.textContent = a < 0 ? "rest" : `lock ${a + 1}`;
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { SW = v; const a = act; act = -2; setActive(a); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lockout",
  means: "A lockout hasp with a lock per contractor: the lock under the pointer is tugged and holds, its neighbours sway.",
  rules: [1, 2, 5, 10],
  range: [14, 26, 38],
  tour: [[157, 176], [267, 231], [194, 195], null],
  mount,
});

// a module, so the page can load it on its own
export {};

/* eslint-disable */
// @ts-nocheck
import { scene } from "./scene.js";

// Construction Management, "Daily Accountability on Every Shift": the day as a
// dial, split into three shifts with a crew on each. The hand comes round and
// the shift it reaches is the one called up.
const RO = 60, R = Math.PI / 180, OFF = 30;
const wedge = (a0, a1) => {
  const o = [];
  for (let k = 0; k <= 16; k++) { const a = (a0 + ((a1 - a0) * k) / 16) * R; o.push([Math.cos(a) * RO, Math.sin(a) * RO]); }
  const m = ((a0 + a1) / 2) * R;
  return [[0, 0], ...o].map(([u, v]) => [u + Math.cos(m) * 3, v + Math.sin(m) * 3]);
};
const SH = [0, 1, 2].map((i) => ({ i, mid: OFF + 60 + i * 120, ring: wedge(OFF + i * 120, OFF + 120 + i * 120) }));
const depth = (a) => Math.cos(a * R) + Math.sin(a * R);

scene({
  name: "shifts",
  means: "A day's dial in three shifts with a crew on each; the hand comes round and raises the shift that is on.",
  S: 2.24,
  bounds: [[-51, 51, -5], [51, -51, -5], [51, 51, -5], [-51, -51, 12]],
  stops: [1 / 6, 0.5, 5 / 6],
  rest: 1 / 6,
  map: (pt, K) => { const [x, y] = K.unproj(pt, 8); let a = Math.atan2(y, x) / R - OFF; a = ((a % 360) + 360) % 360; return Math.floor(a / 120) / 3 + 1 / 6; },
  build(K) {
    const face = K.cyl();
    face.set(0, 0, 72, -5, 0);
    K.line("lo").many(Array.from({ length: 24 }, (_, h) => { const a = (h * 15 + OFF) * R, r = h % 8 ? 68 : 65; return [[Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * 71, Math.sin(a) * 71, 0]]; }));
    const parts = SH.slice().sort((a, b) => depth(a.mid) - depth(b.mid)).map((s) => {
      const g = K.group(), top = K.mesh(g);
      const crew = [-26, 0, 26].map((d, k) => [(s.mid + d) * R, k === 1 ? 30 : 41]).map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]).sort((a, b) => a[0] + a[1] - b[0] - b[1])
        .map(([x, y]) => ({ x, y, body: K.cyl(g), head: K.dot(2.9, "", g), hat: K.cyl(g) }));
      return { ...s, top, crew, z: K.spring(5) };
    });
    const hub = K.cyl(), hand = K.mesh(), cap = K.cyl();
    hub.set(0, 0, 4.5, 0, 26);
    cap.set(0, 0, 5.5, 28, 31);
    return (p, t) => {
      const on = Math.min(2, Math.floor(t * 3)), a = (OFF + p * 360) * R, c = Math.cos(a), s = Math.sin(a);
      for (const w of parts) {
        w.z.t = w.i === on ? 13 : 4;
        const z = w.z.x, lid = w.ring.map(([u, v]) => [u, v, z]);
        w.top.set([...w.ring.map(([u, v]) => [u, v, 0]), ...lid], lid);
        w.top.hi(w.i === on);
        for (const m of w.crew) { m.body.set(m.x, m.y, 3.4, z, z + 9.5); m.head.set(m.x, m.y, z + 12.2); m.hat.set(m.x, m.y, 3.5, z + 13, z + 14.4); }
      }
      const pt = (d, e, z) => [c * d - s * e, s * d + c * e, z];
      const top = [pt(-9, -1.8, 28), pt(56, -0.7, 28), pt(56, 0.7, 28), pt(-9, 1.8, 28)];
      hand.set([...top, ...top.map(([x, y]) => [x, y, 26])], top);
    };
  },
});

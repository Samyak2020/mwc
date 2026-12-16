/* eslint-disable */
// @ts-nocheck
import { scene } from "./scene.js";

// Safety Management, "One Safety Standard Across Your Entire Site": a rack of
// identical hard hats, one for every crew on site. The one under the pointer is
// lifted for inspection; every other is the same.
const X = [26, 64, 102], ROWS = [[24, 16], [58, 3]], HATS = ROWS.flatMap(([y, z]) => X.map((x) => [x, y, z]));
const ell = (x, y, z, a, b, n = 40) => Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2; return [x + a * Math.cos(t), y + b * Math.sin(t), z]; });

scene({
  name: "hardhats",
  means: "A rack of identical hard hats, one for every crew: each in turn is lifted and inspected to the same standard.",
  S: 2.18,
  bounds: [[0, 0, -5], [128, 0, -5], [0, 82, -5], [128, 82, -5], [26, 24, 44]],
  stops: [0, 0.2, 0.4, 0.6, 0.8, 1],
  rest: 0.2,
  map: ([sx, sy], K) => { let b = 0, d = 1e9; HATS.forEach(([x, y, z], i) => { const q = K.P(x, y, z + 12), e = Math.hypot(q[0] - sx, q[1] - sy); if (e < d) { d = e; b = i; } }); return b / 5; },
  build(K) {
    K.plate(0, 0, 128, 82, 10);
    const shelf = K.box(4);
    shelf.set(6, 6, 0, 122, 42, 16);
    const hats = HATS.map(([x, y, z], i) => {
      if (i === 3) K.box(4).set(6, 44, 0, 122, 76, 3);
      const g = K.group(), peg = K.cyl(g), brim = K.mesh(g), shell = K.mesh(g), rib = K.line("lo", g);
      return { x, y, z, peg, brim, shell, rib, up: K.spring(0, 90, 14) };
    });
    const dome = (x, y, z) => {
      const o = [];
      for (let k = 0; k <= 8; k++) { const f = (k / 8) * (Math.PI / 2), w = Math.cos(f) ** 0.75 + 0.001; o.push(...ell(x, y, z + 12.5 * Math.sin(f), 11.8 * w, 11 * w, 28)); }
      return o;
    };
    const ridge = (x, y, z, off) => Array.from({ length: 14 }, (_, k) => { const a = Math.PI * ((k + 2) / 15), w = Math.sqrt(1 - (off / 11) ** 2); return [x - 11.8 * Math.cos(a) * w, y + off, z + 12.7 * Math.sin(a) * w]; });
    return (p, t) => {
      const on = Math.round(t * 5);
      hats.forEach((h, i) => {
        h.up.t = i === on ? 13 : 0;
        const { x, y } = h, z = h.z + 5 + h.up.x;
        h.peg.set(x, y, 5, h.z, z);
        const B = ell(x + 1.5, y + 1.5, z + 1.6, 15, 13.5);
        h.brim.set([...ell(x + 1.5, y + 1.5, z, 15, 13.5), ...B], B);
        h.shell.set(dome(x, y, z + 1.6));
        h.rib.many([ridge(x, y, z + 1.6, -2.4), ridge(x, y, z + 1.6, 2.4)]);
        h.shell.hi(i === on);
        h.brim.hi(i === on);
      });
    };
  },
});

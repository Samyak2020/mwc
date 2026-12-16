/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Engineering Services, "Independent Review Across Every Discipline": one site
// drawn apart into its disciplines (civil, mechanical, electrical, systems),
// stacked in register. The one under review is opened up and lit.
const W = 92, D = 64, T = 2.5, GAP = 17, OPEN = 15;

const LAYERS = [
  // civil: graded contours and a road through them
  (K, g) => {
    const c = K.line("lo", g), r = K.line("", g);
    const e = (a, b, z) => Array.from({ length: 41 }, (_, k) => { const t = (k / 40) * Math.PI * 2; return [30 + a * Math.cos(t) * (1 + 0.12 * Math.sin(2 * t)), 30 + b * Math.sin(t), z]; });
    return (z) => {
      c.many([e(22, 20, z), e(15, 13, z), e(8, 6, z)]);
      r.many([[[60, 4, z], [60, 34, z], [66, 44, z], [88, 44, z]], [[70, 4, z], [70, 30, z], [74, 34, z], [88, 34, z]]]);
    };
  },
  // mechanical: vessels, a pump and the pipework between them
  (K, g) => {
    const a = K.cyl(g), k = K.box(1.5, g), p = K.line("", g), b = K.cyl(g);
    return (z) => {
      a.set(22, 22, 9, z, z + 10);
      k.set(66, 12, z, 82, 26, z + 7);
      p.many([[[31, 22, z + 4], [50, 22, z + 4], [50, 35, z + 4]], [[50, 22, z + 4], [66, 22, z + 4]], [[59, 44, z + 4], [76, 44, z + 4], [76, 26, z + 4]]]);
      b.set(50, 44, 9, z, z + 10);
    };
  },
  // electrical: a transformer feeding three panels
  (K, g) => {
    const l = K.line("", g), t = K.box(1.5, g), s = [0, 1, 2].map(() => [K.box(1, g), K.dot(1.6, "dot m", g)]);
    return (z) => {
      t.set(10, 22, z, 30, 42, z + 10);
      s.forEach(([b, d], i) => { b.set(68, 8 + i * 18, z, 80, 20 + i * 18, z + 8); d.set(74, 14 + i * 18, z + 8); });
      l.many([0, 1, 2].map((i) => { const x = i === 1 ? 46 : 50; return [[30, 28 + i * 4, z], [x, 28 + i * 4, z], [x, 14 + i * 18, z], [68, 14 + i * 18, z]]; }));
    };
  },
  // systems: one controller wired to every point
  (K, g) => {
    const PT = [[14, 14], [14, 50], [46, 10], [46, 54], [78, 14], [78, 50]];
    const l = K.line("", g), c = K.box(2, g), d = PT.map(() => K.dot(2, "dot", g));
    return (z) => {
      c.set(37, 25, z, 55, 39, z + 7);
      PT.forEach(([x, y], i) => d[i].set(x, y, z));
      l.many(PT.map(([x, y]) => [[46, y < 32 ? 25 : 39, z], [46, y, z], [x, y, z]]));
    };
  },
];

scene({
  name: "disciplines",
  means: "One site separated into civil, mechanical, electrical and systems layers; the layers part to open the one under review.",
  S: 2.01,
  bounds: [[0, 0, -2], [W, 0, 0], [0, D, 0], [W, D, 0], [0, 0, GAP * 3 + OPEN + 12]],
  stops: [0, 1 / 3, 2 / 3, 1],
  rest: 1 / 3,
  map: ([, y]) => Math.round(((250 - y) / 170) * 3) / 3,
  build(K) {
    const guide = K.line("dash");
    const layers = LAYERS.map((f) => { const g = K.group(), b = K.box(5, g); return { b, f: f(K, g) }; });
    return (p, t) => {
      const on = Math.round(t * 3), q = p * 3, z = 3 * GAP + OPEN * ease(3 - q);
      layers.forEach((l, i) => { const z = i * GAP + OPEN * ease(i - q); l.b.set(0, 0, z, W, D, z + T); l.b.hi(i === on); l.f(z + T); });
      guide.many([[[W, 4, 0], [W, 4, z]], [[4, D, 0], [4, D, z]]]);
    };
  },
});

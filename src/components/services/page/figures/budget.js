/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Project Management, "Every Approved Dollar Put to Work on Schedule": the
// approved budget, a stack of twelve coins, is drawn down as the building goes
// up, while the marker on the twelve-month rail in front keeps pace.
const N = 4, FH = 15, COIN = 4.6;

scene({
  name: "budget",
  means: "A stack of budget coins drawn down month by month as the building beside it goes up, floor for floor, on schedule.",
  S: 2.13,
  bounds: [[0, 0, -5], [128, 0, -5], [0, 88, -5], [128, 88, -5], [64, 8, 64]],
  stops: [0, 0.25, 0.5, 0.75, 1, 1],
  rest: 0.5,
  build(K) {
    K.plate(0, 0, 128, 88, 10);
    K.line("dash").many([[[60, 8, 0], [112, 8, 0], [112, 54, 0], [60, 54, 0], [60, 8, 0]]]);
    const coins = K.cyl(undefined, COIN);
    coins.hi(true);
    const floors = Array.from({ length: N }, () => {
      const g = K.group(), cols = [0, 1, 2, 3].map(() => K.box(1, g)), slab = K.box(2, g);
      return { g, cols, slab };
    });
    K.line("").set([[14, 74, 0], [114, 74, 0]]);
    K.line("lo").many(Array.from({ length: 13 }, (_, m) => [[14 + (m * 100) / 12, 70, 0], [14 + (m * 100) / 12, 78, 0]]));
    const mark = K.cyl();
    mark.hi(true);
    return (p) => {
      coins.set(30, 34, 17, 0, Math.max(0.6, COIN * 12 * (1 - p)));
      floors.forEach((f, i) => {
        const t = Math.max(0, Math.min(1, p * N - i)), z = i * FH, up = ease(t / 0.7) * (FH - 3), s = ease((t - 0.45) / 0.55);
        f.g.style.display = t > 0.01 ? "" : "none";
        [[63, 11], [103, 11], [63, 45], [103, 45]].forEach(([x, y], j) => f.cols[j].set(x, y, z, x + 6, y + 6, z + up));
        f.slab.show(s > 0.02);
        f.slab.set(60, 8, z + up, 60 + 52 * Math.max(s, 0.1), 54, z + up + 3);
      });
      mark.set(14 + p * 100, 74, 4, 0, 7);
    };
  },
});

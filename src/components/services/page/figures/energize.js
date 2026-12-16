/* eslint-disable */
// @ts-nocheck
import { scene, span } from "./scene.js";

// Utility Interconnection Coordination, "Energization Kept on Your Schedule": a
// three-phase disconnect between the utility's transformer and the new site.
// The blades close one after another and the site's lights come on.
const YS = [16, 36, 56], A = 56, B = 104, TOP = 32, R = Math.PI / 180;

scene({
  name: "energize",
  means: "Three switch blades between the utility and a new site close in turn, and the site's lights come on.",
  S: 2.01,
  bounds: [[0, 2, -5], [156, 2, -5], [0, 72, -5], [156, 72, -5], [40, 16, 66]],
  stops: [0, 0.34, 0.67, 1, 1, 1],
  rest: 0.67,
  build(K) {
    K.plate(0, 2, 156, 72, 10);
    K.box(3).set(8, 10, 0, 36, 62, 26);
    K.line("lo").many(Array.from({ length: 8 }, (_, i) => [[36, 15 + i * 6, 3], [36, 15 + i * 6, 22]]));
    const ph = YS.map((y) => {
      K.cyl(undefined, 2.5).set(22, y, 3.2, 26, 37);
      K.line("").set([[22, y, 37], [38, y, 33], [A, y, TOP + 2]]);
      K.cyl(undefined, 3.5).set(A, y, 4.6, 0, TOP);
      K.cyl(undefined, 3.5).set(B, y, 4.6, 0, TOP);
      const out = K.line("");
      out.set([[B, y, TOP + 3], [122, y, 29]]);
      K.box(1).set(B - 4, y - 3, TOP, B + 4, y + 3, TOP + 3);
      return { y, out, blade: K.mesh() };
    });
    const site = K.box(3), roof = K.box(2);
    site.set(122, 10, 0, 148, 64, 30);
    roof.set(128, 18, 30, 142, 36, 36);
    const win = [0, 1, 2, 3, 4].flatMap((i) => [10, 21].map((z) => { const d = K.dot(1.9, "dot off"); d.set(148, 16 + i * 10.5, z); return d; }));
    return (p) => {
      let shut = 0;
      ph.forEach((f, i) => {
        // the front phase closes first, so each one is seen to go
        const k = 2 - i, t = span(p * 3, k + 0.1, k + 0.95), a = (1 - t) * 64 * R, c = Math.cos(a), s = Math.sin(a), n = B - A + 3;
        const at = (d, u) => [A + d * c - u * s, TOP + 3 + d * s + u * c], q = [at(-5, -1.5), at(-5, 1.5), at(n, 1.2), at(n, -1.2)];
        f.blade.set([...q.map(([x, z]) => [x, f.y - 1.6, z]), ...q.map(([x, z]) => [x, f.y + 1.6, z])], q.map(([x, z]) => [x, f.y + 1.6, z]));
        f.blade.hi(t > 0.97);
        f.out.cls(t > 0.97 ? "" : "dash");
        if (t > 0.97) shut++;
      });
      win.forEach((d) => d.cls(shut === 3 ? "dot" : "dot off"));
      roof.hi(shut === 3);
    };
  },
});

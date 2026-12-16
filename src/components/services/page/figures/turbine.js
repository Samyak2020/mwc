/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Plant Outage Planning, "Owner-Side Control Through Restart": the turbine with
// its casing off and the rotor open to inspection, then the casing comes down,
// seats, and the unit is ready to run.
const AY = 36, AZ = 22, DISCS = [[38, 9], [49, 11], [60, 13], [71, 15], [82, 17], [93, 19]];
const ring = (x, r, a0 = 0, a1 = 360, n = 36) => Array.from({ length: n + 1 }, (_, k) => { const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180; return [x, AY + r * Math.cos(a), AZ + r * Math.sin(a)]; });

scene({
  name: "turbine",
  means: "A turbine opened for its outage: the rotor is inspected, then the casing is lowered and seated for restart.",
  S: 2.13,
  bounds: [[0, 2, -5], [134, 2, -5], [0, 70, -5], [134, 70, -5], [26, AY, 88]],
  stops: [0, 0, 0.5, 1, 1],
  rest: 0.15,
  build(K) {
    K.plate(0, 2, 134, 70, 10);
    const tube = (g, x0, x1, r, a0, a1) => { const m = K.mesh(g), e = ring(x1, r, a0, a1); m.set([...ring(x0, r, a0, a1), ...e], e); return m; };
    K.box(2).set(6, AY - 9, 0, 18, AY + 9, AZ - 3);
    tube(undefined, 4, 30, 3.4);
    K.box(3).set(26, 12, 0, 106, 60, AZ);
    K.line("lo").set([[30, 16, AZ], [102, 16, AZ], [102, 56, AZ], [30, 56, AZ], [30, 16, AZ]]);
    tube(undefined, 30, 102, 4, 0, 180);
    for (const [x, r] of DISCS) {
      const g = K.group();
      tube(g, x - 3, x + 3, r, 0, 180).hi(true);
      K.line("lo", g).many([ring(x + 3, r * 0.6, 0, 180, 20), ...[22, 45, 68, 90, 112, 135, 158].map((a) => [ring(x + 3, r * 0.6, a, a, 1)[0], ring(x + 3, r, a, a, 1)[0]])]);
    }
    const guide = K.line("dash"), g = K.group(), flange = K.box(3, g), lid = K.mesh(g), ribs = K.line("lo", g), bolts = [0, 1, 2, 3, 4].map(() => K.dot(1.3, "dot off", g));
    K.box(2).set(112, AY - 9, 0, 124, AY + 9, AZ - 3);
    const s1 = tube(undefined, 107, 127, 3.4), face = tube(undefined, 124, 128, 7);
    return (p) => {
      const up = 46 * (1 - ease(p)), z = AZ + up, lift = (q) => q.map(([x, y, h]) => [x, y, h + up + 3]), shut = p > 0.96;
      flange.set(26, 12, z, 106, 60, z + 3);
      const e = lift(ring(102, 21, 0, 180));
      lid.set([...lift(ring(30, 21, 0, 180)), ...e], e);
      ribs.many([48, 66, 84].map((x) => lift(ring(x, 21, 0, 180)).slice(0, 28)));
      bolts.forEach((b, i) => { b.set(34 + i * 16, 58.5, z + 3); b.cls(shut ? "dot" : "dot off"); });
      guide.many(up > 1 ? [[[28, 58, AZ], [28, 58, z]], [[104, 58, AZ], [104, 58, z]], [[104, 14, AZ], [104, 14, z]]] : []);
      face.hi(shut);
      s1.hi(shut);
    };
  },
});

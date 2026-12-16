/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Owner's Representative, "Oversight at Every Milestone": the work travels a
// road with four gates. A gate lifts once the work reaches it and is checked,
// and only then is that milestone's payment (the coins in front) released.
const GX = [36, 72, 108, 144], R = Math.PI / 180;

scene({
  name: "milestones",
  means: "Work moving along a road of four gates: each gate lifts when the work is verified, and that milestone's payment is released.",
  S: 2.05,
  bounds: [[0, 0, -5], [172, 0, 0], [0, 66, -5], [172, 66, -5], [36, 14, 46]],
  stops: [0, 0.27, 0.52, 0.77, 1, 1],
  rest: 0.6,
  build(K) {
    K.plate(0, 0, 172, 66, 10);
    K.line("lo").many([[[4, 20, 0], [168, 20, 0]], [[4, 46, 0], [168, 46, 0]]]);
    K.line("dash").set([[6, 33, 0], [166, 33, 0]]);
    const gates = GX.map((x) => {
      const g = K.group(), post = K.box(1.5, g), arm = K.mesh(g), lamp = K.dot(1.7, "dot off", g);
      post.set(x - 4, 9, 0, x + 4, 17, 17);
      lamp.set(x, 13, 19.5);
      const pay = K.cyl(undefined, 2.5);
      pay.hi(true);
      return { x, g, arm, lamp, pay };
    });
    const load = K.box(2), band = K.line("lo", load.g);
    return (p) => {
      const cx = 14 + p * 148;
      for (const t of gates) {
        const f = ease((cx - (t.x - 27)) / 13), a = f * 80 * R, c = Math.cos(a), s = Math.sin(a);
        const at = (d, up) => [15 + d * c - up * s, 12 + d * s + up * c];
        const q = [at(0, -1.3), at(0, 1.3), at(34, 1.3), at(34, -1.3)];
        const face = q.map(([y, z]) => [t.x + 1.3, y, z]);
        t.arm.set([...q.map(([y, z]) => [t.x - 1.3, y, z]), ...face], face);
        t.lamp.cls(f > 0.5 ? "dot" : "dot off");
        const paid = ease((cx - t.x) / 9);
        t.pay.show(paid > 0.02);
        t.pay.set(t.x, 56, 6, 0, 12.5 * paid);
      }
      load.set(cx - 9, 25, 0, cx + 9, 41, 12);
      band.many([[[cx, 25, 12], [cx, 41, 12], [cx, 41, 0]]]);
      // gates the work has passed are behind it, the rest in front; payments stay in front
      K.sort([[cx + 33, load], ...gates.map((t) => [t.x + (t.x > cx ? 34 : 13), t]), ...gates.map((t) => [400 + t.x, t.pay])]);
    };
  },
});

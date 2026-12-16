/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Controls and Scheduling, "Numbers Your Finance Team Can Close Against": a
// balance. Verified field progress sits in one pan; recorded cost is counted
// into the other, coin by coin, until the beam comes level and the books close.
// The beam runs straight across the view, so level looks level.
const ARM = 47, ZB = 66, DROP = 44, R = Math.PI / 180, D = Math.SQRT1_2;
/** d along the beam (left to right on screen), n toward the viewer */
const on = (d, n, z) => [(d + n) * D, (n - d) * D, z];

scene({
  name: "balance",
  means: "A balance with verified progress in one pan and recorded cost in the other, coming level as the cost is counted in.",
  S: 1.99,
  bounds: [on(-72, 0, -5), on(72, 0, -5), on(0, 72, -5), on(0, 0, 78)],
  stops: [0, 0.34, 0.67, 1, 1, 1],
  rest: 1,
  build(K) {
    K.cyl().set(0, 0, 72, -5, 0);
    K.cyl().set(0, 0, 64, 0, 1);
    const pan = () => { const g = K.group(), back = K.line("lo", g), dish = K.cyl(g); return { g, back, dish }; };
    const left = pan(), bars = [0, 1, 2].map(() => K.box(1.2, left.g)), lf = K.line("", left.g);
    const foot = K.box(5), step = K.box(4), post = K.cyl();
    foot.set(-15, -15, 1, 15, 15, 5);
    step.set(-9, -9, 5, 9, 9, 9);
    post.set(0, 0, 3.2, 9, ZB - 1);
    const beam = K.mesh(), hub = K.dot(3.4, "dot m");
    hub.set(...on(0, 3, ZB));
    const right = pan(), coins = K.cyl(right.g, 3), rf = K.line("", right.g);
    coins.hi(true);
    return (p) => {
      // the progress pan is down until the cost is all counted in
      const a = (1 - ease(p)) * 13 * R, c = Math.cos(a), s = Math.sin(a);
      const at = (d, u) => [d * c - u * s, ZB + d * s + u * c];
      const q = [at(-ARM - 3, -0.8), at(-ARM - 3, 0.8), at(0, 3.2), at(ARM + 3, 0.8), at(ARM + 3, -0.8), at(0, -3.2)];
      beam.set([...q.map(([x, z]) => on(x, -2, z)), ...q.map(([x, z]) => on(x, 2, z))], q.map(([x, z]) => on(x, 2, z)));
      beam.hi(p > 0.97);
      const hang = (t, d, f) => {
        const [x, z] = at(d, 0), b = z - DROP, top = on(x, 0, z);
        t.dish.set(...on(x, 0, 0).slice(0, 2), 16, b - 2, b);
        t.back.many([[top, on(x, -16, b)]]);
        f.many([[top, on(x - 15, 5, b)], [top, on(x + 15, 5, b)]]);
        return [...on(x, 0, 0).slice(0, 2), b];
      };
      const [lx, ly, lz] = hang(left, -ARM, lf);
      bars.forEach((b, i) => b.set(lx - 10 + i * 2.5, ly - 7, lz + i * 5, lx + 10 - i * 2.5, ly + 7, lz + i * 5 + 4.6));
      const [rx, ry, rz] = hang(right, ARM, rf);
      coins.show(p > 0.02);
      coins.set(rx, ry, 8.5, rz, rz + 15 * p);
    };
  },
});

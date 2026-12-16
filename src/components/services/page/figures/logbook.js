/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Coordination and Document Control, "One Record of Every Commitment on Your
// Project": one open logbook. Each page turned is another day of commitments,
// every line with its owner's mark; nothing lives anywhere else.
const SX = 66, Y0 = 10, Y1 = 78, L = 54, PAGES = 4, ROWS = [0.16, 0.32, 0.48, 0.64, 0.8], LEN = [0.4, 0.5, 0.34, 0.46, 0.4];

scene({
  name: "logbook",
  means: "One open logbook whose pages turn: every commitment on its own line, with a mark for who owns it.",
  S: 2.24,
  bounds: [[4, 4, -5], [128, 4, -5], [4, 84, -5], [128, 84, -5], [SX, Y0, 46]],
  stops: [0.25, 0.5, 0.75, 1, 0],
  rest: 0.5,
  build(K) {
    K.box(4).set(4, 4, -5, 128, 84, -2);
    const lb = K.box(1.5), rb = K.box(1.5), seam = K.line("lo");
    // the writing on a page: u runs out from the left edge, v down the page
    const writing = (g) => ({ l: K.line("", g), m: K.line("lo", g), d: ROWS.map(() => K.dot(1.7, "dot", g)) });
    const ink = (w, f, done) => {
      w.l.many(ROWS.map((v, i) => [f(0.24, v), f(0.24 + LEN[i], v)]));
      w.m.many(ROWS.map((v) => [f(0.8, v), f(0.9, v)]));
      w.d.forEach((d, i) => { d.set(...f(0.12, ROWS[i])); d.cls(done ? "dot" : i < 2 ? "dot m" : "dot off"); });
    };
    const lw = writing(), rw = writing();
    const g = K.group(), sheet = K.mesh(g), sw = writing(g);
    sheet.hi(true);
    const ribbon = K.line("");
    return (p) => {
      const n = p * PAGES, k = Math.max(0, Math.min(PAGES - 1, Math.ceil(n - 1e-4) - 1)), f = ease(n - k);
      const hl = 3 + n * 1.3, hr = 3 + (PAGES - n) * 1.3, Y = (v) => Y0 + v * (Y1 - Y0);
      lb.set(SX - L, Y0, -2, SX, Y1, hl);
      rb.set(SX, Y0, -2, SX + L, Y1, hr);
      seam.set([[SX, Y0, Math.min(hl, hr)], [SX, Y1, Math.min(hl, hr)]]);
      ink(lw, (u, v) => [SX - L + u * L, Y(v), hl], true);
      ink(rw, (u, v) => [SX + u * L, Y(v), hr], false);
      // the turning page bends as it goes over
      const th = f * Math.PI, bow = Math.sin(th) * 0.5, z0 = hr + (hl - hr) * f + 0.4, curve = [[SX, z0]];
      for (let i = 1, x = SX, z = z0; i <= 12; i++) { const a = th - bow * (i / 6 - 1); x += (Math.cos(a) * L) / 12; z += (Math.sin(a) * L) / 12; curve.push([x, Math.max(z, z0)]); }
      const at = (u, v) => { const s = u * 12, i = Math.min(11, Math.floor(s)), t = s - i, a = curve[i], b = curve[i + 1]; return [a[0] + (b[0] - a[0]) * t, Y(v), a[1] + (b[1] - a[1]) * t]; };
      const page = [...curve.map(([x, z]) => [x, Y0, z]), ...curve.slice().reverse().map(([x, z]) => [x, Y1, z])];
      sheet.el.top.setAttribute("d", HL.poly(page.map((q) => K.P(...q))));
      // past upright it is the back of the page that shows, read from its outer edge
      const over = f > 0.5;
      ink(sw, (u, v) => at(over ? 1 - u : u, v), over);
      ribbon.set([[SX, Y1, hr], [SX + 1, Y1 + 5, -1], [SX + 2, Y1 + 14, -5]]);
    };
  },
});

/* eslint-disable */
// @ts-nocheck
import { scene, span } from "./scene.js";

// Power Plant Decommissioning, "A Closure You Can Certify": the plant comes
// down in order, stack, boiler house, then tank, leaving its footprints; the
// final cover is drawn across and the corner monuments of the survey light.
const SEG = 5, SH = 15, PIN = [[10, 10], [130, 10], [10, 86], [130, 86]];
const loop = (x, y, r) => Array.from({ length: 33 }, (_, k) => [x + r * Math.cos((k / 16) * Math.PI), y + r * Math.sin((k / 16) * Math.PI), 0]);
const rect = (x0, y0, x1, y1) => [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [x0, y0, 0]];

scene({
  name: "closure",
  means: "A plant taken down piece by piece to its footprints, then covered, with the four survey monuments lit to certify it.",
  S: 2.01,
  bounds: [[0, 0, -5], [140, 0, -5], [0, 96, -5], [140, 96, -5], [30, 28, 76]],
  stops: [0, 0.3, 0.55, 0.75, 1, 1],
  rest: 0,
  build(K) {
    K.plate(0, 0, 140, 96, 10);
    K.line("dash").many([loop(30, 28, 10), loop(36, 68, 15), rect(60, 16, 112, 56), rect(70, 64, 118, 80)]);
    const pin = ([x, y]) => { K.cyl().set(x, y, 2.6, 0, 8); const d = K.dot(2.2, "dot off"); d.set(x, y, 10); return d; };
    const pins = [pin(PIN[0])];
    const stack = Array.from({ length: SEG }, () => K.cyl()), hall = K.box(2), bay = K.line("lo", hall.g), pen = K.box(2);
    pins.push(pin(PIN[1]), pin(PIN[2]));
    const tank = K.cyl(undefined, 6), annex = K.box(2), cover = K.box(8), mow = K.line("lo", cover.g);
    cover.hi(true);
    pins.push(pin(PIN[3]));
    return (p) => {
      // the stack comes down from the top
      stack.forEach((s, i) => {
        const a = (SEG - 1 - i) * 0.05, t = span(p, a, a + 0.1);
        s.show(t < 0.98);
        s.set(30, 28, 10 - i * 0.9, i * SH, i * SH + SH * (1 - t));
      });
      const h = 46 * (1 - span(p, 0.28, 0.52)), k = 14 * (1 - span(p, 0.28, 0.36));
      hall.show(h > 0.5);
      pen.show(k > 0.5);
      hall.set(60, 16, 0, 112, 56, h);
      bay.many(h > 4 ? [1, 2, 3].map((i) => [[60 + i * 13, 56, 0], [60 + i * 13, 56, h]]) : []);
      pen.set(72, 24, h, 100, 46, h + k);
      const t = 22 * (1 - span(p, 0.54, 0.68)), a = 12 * (1 - span(p, 0.6, 0.74)), w = span(p, 0.78, 0.97);
      tank.show(t > 0.4);
      annex.show(a > 0.4);
      tank.set(36, 68, 15, 0, t);
      annex.set(70, 64, 0, 118, 80, a);
      cover.show(w > 0.01);
      cover.set(17, 17, 0, 37 + 86 * w, 79, 4 * Math.min(1, w * 4));
      mow.many(w > 0.1 ? [29, 41, 53, 67].map((y) => [[23, y, 4], [31 + 86 * w, y, 4]]) : []);
      pins.forEach((d) => d.cls(p > 0.975 ? "dot" : "dot off"));
    };
  },
});

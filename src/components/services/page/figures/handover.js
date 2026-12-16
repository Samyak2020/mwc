/* eslint-disable */
// @ts-nocheck
import { ease, scene } from "./scene.js";

// Technology Project Management, "A Cutover Plan With One Owner": one lever
// between the old system and the new. It throws across once, taking the new
// feed before it lets go of the old, and the lights in front never go out.
const PX = 72, PY = 50, R = Math.PI / 180;

scene({
  name: "handover",
  means: "A single lever moves the load from the old system to the new one while every service in front stays lit.",
  S: 2.07,
  bounds: [[0, 0, -5], [144, 0, -5], [0, 90, -5], [144, 90, -5], [20, 12, 50]],
  stops: [0, 1, 1, 1],
  rest: 1,
  build(K) {
    K.plate(0, 0, 144, 90, 10);
    const cabinet = (x, n) => {
      const g = K.group(), b = K.box(2, g), rows = [];
      for (let i = 1; i < n; i++) { const z = (48 * i) / n; rows.push([[x + 34, 14, z], [x + 34, 46, z], [x + 2, 46, z]]); }
      b.set(x, 12, 0, x + 34, 46, 48);
      K.line("lo", g).many(rows);
      const d = K.dot(1.8, "dot", g);
      d.set(x + 8, 46, 41);
      return { b, d };
    };
    const old = cabinet(10, 4), next = cabinet(100, 6), base = K.box(3), lever = K.mesh(), knob = K.dot(4.6, "dot"), cheek = K.box(1.5);
    base.set(PX - 17, PY - 8, 0, PX + 17, PY + 8, 9);
    cheek.set(PX - 7, PY + 2, 9, PX + 7, PY + 6, 16);
    const oldWire = K.line(""), newWire = K.line("");
    oldWire.set([[27, 46, 0], [27, 62, 0]]);
    newWire.set([[117, 46, 0], [117, 62, 0]]);
    K.line("").many([[[16, 62, 0], [128, 62, 0]], ...Array.from({ length: 6 }, (_, i) => [[22 + i * 20, 62, 0], [22 + i * 20, 70, 0]])]);
    for (let i = 0; i < 6; i++) { K.box(1.5).set(15 + i * 20, 70, 0, 29 + i * 20, 82, 7); K.dot(2, "dot").set(22 + i * 20, 76, 7); }
    return (p) => {
      const a = (ease(p) * 2 - 1) * 42 * R, c = Math.cos(a), s = Math.sin(a), at = (d, e) => [PX + s * d + c * e, 12 + c * d - s * e];
      const q = [at(0, -2), at(36, -1.4), at(36, 1.4), at(0, 2)];
      lever.set([...q.map(([x, z]) => [x, PY - 1.5, z]), ...q.map(([x, z]) => [x, PY + 1.5, z])], q.map(([x, z]) => [x, PY + 1.5, z]));
      const [kx, kz] = at(39, 0), onOld = p < 0.62, onNew = p > 0.38;
      knob.set(kx, PY, kz);
      old.b.hi(onOld);
      next.b.hi(onNew);
      old.d.cls(onOld ? "dot m" : "dot off");
      next.d.cls(onNew ? "dot m" : "dot off");
      oldWire.cls(onOld ? "" : "dash");
      newWire.cls(onNew ? "" : "dash");
    };
  },
});

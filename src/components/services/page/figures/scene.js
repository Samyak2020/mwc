/* eslint-disable */
// @ts-nocheck
// The service pages' scope figures, one per page, drawn on the Hairline kernel
// in the Workstreams' shaded style (.ws-figure in globals.css). Each figure is
// one real object that says what its section's heading says, and is driven by
// one number, p, from 0 to 1. The pointer sets p; left alone, the figure steps
// through `stops` by itself, so it also plays on a phone. Reduced motion holds
// it at `rest`.
//
// Axes: +x runs down to the right, +y down to the left, +z up. Things are drawn
// in the order they are made, back to front; sort() reorders moving ones.

export const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** how far p is through [a, b], eased */
export const span = (p, a, b) => ease((p - a) / (b - a));
const HOLD = 1500;

export function scene({ name, means, S = 1.9, bounds, stops, rest = 1, map, build }) {
  const {
    Cam, circ, clamp, disposer, facing, fit, hull, mk, open, place, pointer, poly, prism, proj,
    put, reducedMotion, register, ringAt, rings, run, solid, spring, stepS, unproj,
  } = HL;

  function mount({ stage, svg }) {
    const bag = disposer(), C = Cam(45, 0.5, S);
    fit(C, bounds, 200, 164);
    const P = proj(C), front = facing(C), root = mk("g", {}, svg);
    const springs = [];
    let order = [];
    const path = (pts) => open(pts.map((q) => P(...q)));
    const shape = (g) => {
      const el = solid(g);
      return { g: el.g, el, hi: (on) => el.sil.classList.toggle("hi", on), show: (on) => { el.g.style.display = on ? "" : "none"; } };
    };
    const K = {
      P,
      unproj: (pt, z) => unproj(C, pt[0], pt[1], z),
      group: (g = root) => mk("g", {}, g),
      /** an upright box with rounded corners */
      box(r = 1.5, g = root) {
        const s = shape(g);
        s.set = (x0, y0, z0, x1, y1, z1) => { const [a, b] = rings(x0, y0, x1, y1, r, Math.min(1, r)); put(s.el, prism(P, front, a, b, z0, Math.max(z0, z1))); };
        return s;
      },
      /** an upright cylinder; `seam` draws a ring every so many units up it */
      cyl(g = root, seam = 0) {
        const s = shape(g), m = seam ? mk("path", { class: "nf lo" }, s.g) : null;
        s.set = (x, y, R, z0, z1) => {
          const c = circ(R, 48).map((q) => ({ ...q, u: q.u + x, v: q.v + y }));
          put(s.el, prism(P, front, c, null, z0, Math.max(z0, z1)));
          if (m) { let d = ""; for (let z = z0 + seam; z < z1 - 0.5; z += seam) d += open(ringAt(P, run(c, front), z)); m.setAttribute("d", d); }
        };
        return s;
      },
      /** any convex solid from its points, and the face that catches the light */
      mesh(g = root) {
        const s = shape(g);
        s.set = (pts, face) => { s.el.sil.setAttribute("d", poly(hull(pts.map((q) => P(...q))))); s.el.top.setAttribute("d", face ? poly(face.map((q) => P(...q))) : ""); };
        return s;
      },
      line(cls, g = root) {
        const e = mk("path", { class: "nf " + cls }, g);
        return { g: e, set: (pts) => e.setAttribute("d", path(pts)), many: (runs) => e.setAttribute("d", runs.map(path).join("")), cls: (c) => e.setAttribute("class", "nf " + c) };
      },
      /** a round light */
      dot(r = 2, cls = "dot", g = root) {
        const e = mk("circle", { r: r * S, class: cls }, g);
        return { g: e, set: (x, y, z) => place(e, P(x, y, z)), cls: (c) => e.setAttribute("class", c) };
      },
      /** the ground everything stands on */
      plate(x0, y0, x1, y1, r = 8) { const b = K.box(r); b.set(x0, y0, -5, x1, y1, 0); return b; },
      spring(x, k = 70, c = 15) { const s = spring(x, { k, c, eps: 0.001 }); springs.push(s); return s; },
      /** repaint order for things that pass each other: [depth, item] */
      sort(list) {
        const key = list.slice().sort((a, b) => a[0] - b[0]).map((v) => v[1].g);
        if (key.every((g, i) => g === order[i])) return;
        order = key;
        key.forEach((g) => g.parentNode.appendChild(g));
      },
    };

    const draw = build(K), p = K.spring(rest, 46, 13);
    let held = false, i = 0, wait = 900;
    const B = register(stage, (dt) => {
      let moving = false;
      if (!held && !reducedMotion()) {
        wait -= dt * 1000;
        if (wait <= 0) { p.t = stops[i]; i = (i + 1) % stops.length; wait = HOLD; }
        moving = true;
      }
      draw(p.x, p.t);
      for (const s of springs) moving = stepS(s, dt) || moving;
      if (!moving) draw(p.x, p.t);
      return moving;
    });
    bag.add(B.unregister);
    bag.add(pointer(stage, {
      move: (pt) => { held = true; p.t = clamp(map ? map(pt, K) : (pt[0] - 80) / 240, 0, 1); B.wake(); },
      leave: () => { held = false; wait = HOLD; B.wake(); },
    }));
    bag.add(() => svg.replaceChildren());
    return { set() {}, destroy: bag.dispose };
  }
  hairline({ name, means, range: [0, 0, 1], mount });
}

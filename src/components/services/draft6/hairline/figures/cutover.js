/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Cutover: an equipment rack, a cabinet between two side rails, holding six
 * units that keep running, each with a status dot on its face. One slot is
 * mid-swap: the old unit slides out the front, steps down a slot together
 * with the new unit waiting over it, and the new unit slides home. The
 * pointer's height scrubs the cutover on one spring; the units around the slot
 * never move and their dots stay lit. The new unit takes the bright stroke
 * when it seats. The slider is the pull-out travel, in world units.
 *
 * The pattern: scrub one continuous value (a spring) through a staged move;
 * the choice of what is bright reads the spring's target, never its pose.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, seg, spring, stepS,
  mk, place, pointer, put, register, disposer, solid,
} = HL;

const W = 50, D = 36, H = 7, PITCH = 10, BASE = 6, N = 6, SLOT = 2, TOP = BASE + N * PITCH;
const REST = 0.33, A = 0.4, B = 0.6;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** Where the two moving units are at progress p, travel L: [pull-out, level] each. */
function stage3(p, L) {
  const out = L * ease(p / A), drop = ease((p - A) / (B - A)), home = ease((p - B) / (1 - B));
  return {
    old: [out, SLOT - drop],
    neu: [L * (1 - home), SLOT + 1.3 * (1 - drop)],
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let L = value;
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[-6, -2, 0], [W + 6, D + 2, 0], [W + 6, -2, TOP + 3], [-6, D + 2, TOP + 3], [2, D + 56, BASE + 1.5], [W - 2, D + 56, BASE + 1.5]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const block = (parent, x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); const s = solid(parent); put(s, prism(P, front, o, i, z0, z1)); return s; };
  const holes = (parent, x) => {
    for (let k = 0; k < N; k++) for (const dz of [2.2, 7.8]) {
      place(mk("circle", { r: 0.55, class: "dot off" }, parent), P(x, D, BASE + k * PITCH + dz));
    }
  };

  // back to front: plinth, the far rail and its holes, the units, the near rail and its holes, the cap
  block(g, -6, -2, W + 6, D + 2, 2.5, 1.2, 0, BASE);
  block(g, -4, 0, 0, D, 1.2, 0.8, BASE, TOP);
  holes(g, -2);
  const ug = mk("g", {}, g);
  block(g, W, 0, W + 4, D, 1.2, 0.8, BASE, TOP);
  holes(g, W + 2);
  block(g, -4, 0, W + 4, D, 1.6, 1, TOP, TOP + 3);

  /** One unit: a rounded slab, a vent on its face, a status dot. */
  function unit(cls) {
    const grp = mk("g", {}, ug), s = solid(grp);
    const vent = mk("path", { class: "nf lo" }, grp), dot = mk("circle", { r: 1.2, class: cls }, grp);
    return { grp, s, vent, dot, key: 0 };
  }
  function draw(u, yo, level) {
    const z0 = BASE + level * PITCH + 1.5, z1 = z0 + H, zm = (z0 + z1) / 2, yf = D + yo;
    const [o, i] = rings(2, yo, W - 2, yf, 1.6, 0.9);
    put(u.s, prism(P, front, o, i, z0, z1));
    u.vent.setAttribute("d", seg(P(7, yf, zm - 1.3), P(W - 18, yf, zm - 1.3)) + seg(P(7, yf, zm + 1.3), P(W - 18, yf, zm + 1.3)));
    place(u.dot, P(W - 8, yf, zm));
    u.key = level + (yo > 0.5 ? 0.25 : 0);
  }

  const units = [];
  for (let k = 0; k < N; k++) {
    if (k === SLOT) continue;
    const u = unit("dot m");
    draw(u, 0, k);
    units.push(u);
  }
  const old = unit("dot m"), neu = unit("dot off");
  units.push(old, neu);

  let order = "";
  /** Lower units first, so each covers what it should; a unit out of the rack goes after its level. */
  function reorder() {
    const sorted = units.slice().sort((a, b) => a.key - b.key);
    const o = sorted.map((u) => units.indexOf(u)).join(",");
    if (o === order) return;
    order = o;
    sorted.forEach((u) => ug.appendChild(u.grp));
  }

  const sp = spring(REST, { eps: 0.001 });
  let drawn = "", over = false;
  function redraw() {
    const key = sp.x.toFixed(4) + "," + L;
    if (key === drawn) return;
    drawn = key;
    const q = stage3(clamp(sp.x, 0, 1), L);
    draw(old, q.old[0], q.old[1]);
    draw(neu, q.neu[0], q.neu[1]);
    reorder();
  }
  /** What is bright reads the target: the new unit at rest, and once it is seated. */
  function mark() {
    const seated = sp.t > 0.985;
    neu.s.sil.classList.toggle("hi", seated || !over);
    neu.dot.setAttribute("class", seated ? "dot" : "dot off");
    old.dot.setAttribute("class", sp.t < 0.02 ? "dot m" : "dot off");
  }
  mark();

  const Bk = register(stage, (dt) => { const m = stepS(sp, dt); redraw(); return m; });
  bag.add(Bk.unregister);

  function aim(y) {
    over = y !== null;
    sp.t = over ? clamp((y - 92) / 150, 0, 1) : REST;
    read.textContent = over ? `cutover ${Math.round(sp.t * 100)}%` : "rest";
    mark();
    Bk.wake();
  }

  bag.add(pointer(stage, { move: (p) => aim(p[1]), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { L = v; drawn = ""; Bk.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "cutover",
  means: "One unit in a running rack is swapped: the old slides out, the new slides home, and every other unit keeps its light on.",
  rules: [1, 3, 5, 6],
  range: [42, 48, 56],
  tour: [[200, 105], [200, 170], [200, 245], null],
  mount,
});

// a module, so the page can load it on its own
export {};

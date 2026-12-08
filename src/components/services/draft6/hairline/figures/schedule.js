/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Schedule: a schedule board carrying six activity bars in a stepping Gantt,
 * the critical ones linked end to end by dim ties on the board. A "today"
 * gantry stands across the board; the pointer's position along the time axis
 * slides it, on a spring. Bars wholly behind today are pressed down (done),
 * bars ahead stand at full height, and the critical bar today crosses takes the
 * bright stroke. The slider is how high the bars ahead stand.
 *
 * Hit test: the pointer is put on the ground plane, which never moves, and only
 * its x (time) is read. The bright bar is chosen from the spring's target.
 */
const {
  Cam, clamp, facing, fit, lerp, prism, proj, rings, seg, unproj, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const L = 150, G = 15, BW = 10, LOW = 2.2, RAMP = 6, PB = 4, GH = 28, GT = 5, WEEKS = 24;
const REST_T = 60, BX0 = -8, BX1 = L + 8, BY0 = -12, BY1 = 5 * G + BW + 12;
// [start, end, critical], one per row, back to front
const BARS = [[0, 26, 1], [6, 22, 0], [26, 54, 1], [54, 96, 1], [62, 88, 0], [96, 146, 1]];
const PY0 = BY0 + 3, PY1 = BY1 - 3; // the gantry's posts stand on the board's margin

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let HB = value;
  const C = Cam(45, 0.5, 1.56);
  fit(C, [[BX0, BY0, -PB], [BX1, BY1, -PB], [BX1, BY0, -PB], [BX0, BY1, -PB],
    [0, PY0, GH + GT], [L, PY1, GH + GT], [0, PY1, GH + GT], [L, PY0, GH + GT]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [br, bi] = rings(BX0, BY0, BX1, BY1, 9, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));

  const guide = mk("path", { class: "nf dash" }, g);
  const crit = BARS.map((b, i) => (b[2] ? i : -1)).filter((i) => i >= 0);
  const bars = BARS.map(([x0, x1, c], i) => {
    const [ring, inner] = rings(x0, i * G, x1, i * G + BW, 2.6, 1);
    const el = solid(g), k = crit.indexOf(i);
    // the critical path: a dim tie from the previous critical bar's end to this one's start, painted with this bar
    const tie = k > 0 ? mk("path", { class: "nf lo" }) : null;
    if (tie) el.g.prepend(tie);
    return { x0, x1, c, ring, inner, el, tie, from: k > 0 ? crit[k - 1] : -1, h: NaN, drawn: NaN };
  });
  const farPost = solid(g), nearPost = solid(g), rail = solid(g);

  const T = spring(REST_T, { eps: 0.05 });
  let fenceAt = NaN, order = "", lit = -1;

  function drawFence(t) {
    if (t === fenceAt) return;
    fenceAt = t;
    const [pr, pi] = rings(t - 2.2, PY0 - 2.2, t + 2.2, PY0 + 2.2, 1.6, 0.7);
    put(farPost, prism(P, front, pr, pi, 0, GH));
    const [qr, qi] = rings(t - 2.2, PY1 - 2.2, t + 2.2, PY1 + 2.2, 1.6, 0.7);
    put(nearPost, prism(P, front, qr, qi, 0, GH));
    const [rr, ri] = rings(t - 1.6, PY0 - 2.2, t + 1.6, PY1 + 2.2, 1.2, 0.6);
    put(rail, prism(P, front, rr, ri, GH, GH + GT));
    guide.setAttribute("d", seg(P(t, BY0 + 2, 0), P(t, BY1 - 2, 0)));
  }
  // done bars are pressed as today passes their end; the rest stand at HB
  function drawBar(b, t) {
    const h = lerp(HB, LOW, clamp((t - b.x1) / RAMP, 0, 1));
    b.h = h;
    if (h === b.drawn) return;
    b.drawn = h;
    put(b.el, prism(P, front, b.ring, b.inner, 0, h));
  }
  function drawTie(b, i) {
    if (!b.tie) return;
    const a = bars[b.from], key = a.h + "," + b.h;
    if (key === b.tieAt) return;
    b.tieAt = key;
    b.tie.setAttribute("d", seg(P(b.x0, b.from * G + BW, a.h), P(b.x0, i * G, b.h)));
  }
  // paint order: the board's far side of the gantry, then the gantry, then its near side
  function reorder(t) {
    const key = bars.map((b) => (b.x0 < t ? 1 : 0)).join("");
    if (key === order) return;
    order = key;
    const back = bars.filter((b) => b.x0 < t).map((b) => b.el.g), ahead = bars.filter((b) => b.x0 >= t).map((b) => b.el.g);
    g.append(farPost.g, ...back, nearPost.g, rail.g, ...ahead);
  }
  function light(t) {
    const last = crit[crit.length - 1];
    const k = crit.find((i) => t >= BARS[i][0] && (t < BARS[i][1] || i === last));
    const want = k === undefined ? -1 : k;
    if (want === lit) return;
    lit = want;
    bars.forEach((b, i) => b.el.sil.classList.toggle("hi", i === lit));
  }

  const B = register(stage, (dt) => {
    const m = stepS(T, dt);
    drawFence(T.x);
    bars.forEach((b) => drawBar(b, T.x));
    bars.forEach(drawTie);
    reorder(T.x);
    return m;
  });
  bag.add(B.unregister);
  light(REST_T);

  const week = (t) => "wk " + String(clamp(Math.floor((t / L) * WEEKS) + 1, 1, WEEKS)).padStart(2, "0");
  bag.add(pointer(stage, {
    move: (p) => {
      T.t = clamp(unproj(C, p[0], p[1], 0)[0], 0, L);
      light(T.t);
      read.textContent = week(T.t);
      B.wake();
    },
    leave: () => { T.t = REST_T; light(T.t); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { HB = v; bars.forEach((b) => { b.drawn = NaN; }); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "schedule",
  means: "A schedule board: the today gantry follows the pointer, pressing done bars flat and lighting the critical bar it crosses.",
  rules: [1, 4, 5, 8],
  range: [6, 10, 15],
  tour: [[136, 159], [197, 189], [252, 217], null],
  mount,
});

// a module, so the page can load it on its own
export {};

/* Hairline figure, written to the hairline-create rules; mounted by ../HairlineFigure.tsx,
 * which provides the global HL kernel and the hairline() registrar. */
/* eslint-disable */
// @ts-nocheck
/**
 * Review: a drawing sheet on a drafting board, with a structural plan drawn on
 * it as a grid of column dots and beam lines. A stand magnifier (a round lens
 * in a rim, on three short legs) follows the pointer across the sheet on two
 * springs; under the lens the plan shows enlarged, and the columns show as the
 * squares they are. At C3 two beams stop short of their column: when the lens
 * is over it, that spot takes the bright stroke. The slider is the
 * magnification.
 *
 * The pattern: a continuous position (Terrain's ground-plane pointer) driving
 * one object; the catch is tested on the springs' targets, never their pose.
 */
const {
  Cam, circ, clamp, facing, fit, hull, open, poly, proj, rings, ringAt, prism, seg,
  unproj, spring, stepS, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const SX = 100, SY = 76, GX = 12, DX = 15, GY = 12, DY = 15, NI = 6, NJ = 4;
const R = 24, RIM = 2.6, LH = 14, LT = 3, ISSUE = [57, 42], CATCH = 7, REST = [80, 24];
const LETTERS = "ABCDEF";
const col = (i, j) => [GX + i * DX, GY + j * DY];

/** The plan's beams, as world segments; the two at C3 that miss their column are kept apart. */
function plan() {
  const beams = [], issue = [];
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
    if (i < NI - 1 && !(i === 2 && j === 2)) beams.push([col(i, j), col(i + 1, j)]);
    if (j < NJ - 1 && !(i === 3 && j === 1)) beams.push([col(i, j), col(i, j + 1)]);
  }
  const [cx, cy] = ISSUE;
  issue.push([[cx - DX, cy + 2.6], [cx - 4, cy + 2.6]]);  // off its grid line, and short of the column
  issue.push([[cx + 2.6, cy - DY], [cx + 2.6, cy - 4]]);  // the same from the other side
  return { beams, issue };
}

/** The part of segment a–b inside the circle (c, r), or null. */
function clip(a, b, c, r) {
  const dx = b[0] - a[0], dy = b[1] - a[1], fx = a[0] - c[0], fy = a[1] - c[1];
  const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), Cq = fx * fx + fy * fy - r * r;
  const D = B * B - 4 * A * Cq;
  if (D <= 0 || A === 0) return null;
  const s = Math.sqrt(D), t0 = Math.max(0, (-B - s) / (2 * A)), t1 = Math.min(1, (-B + s) / (2 * A));
  if (t1 <= t0) return null;
  return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
}

const at = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let M = value;
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[-8, -8, -6], [SX + 8, SY + 12, -6], [SX + 8, -8, -6], [-8, SY + 12, -6], [GX - R - 4, GY - R - 4, LH]], 200, 166);
  const P = proj(C), front = facing(C);
  const { beams, issue } = plan();

  const g = mk("g", {}, svg);
  // the board, and the sheet lying on it
  const [br, bi] = rings(-8, -8, SX + 8, SY + 12, 7, 2.2);
  put(solid(g), prism(P, front, br, bi, -6, 0));
  const sheet = [[0, 0], [SX, 0], [SX, SY], [0, SY]].map(([x, y]) => P(x, y, 0));
  mk("path", { d: poly(sheet) }, g);
  const frame = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => P(x, y, 0)));
  mk("path", { d: frame(4, 4, SX - 4, SY - 4), class: "nf lo" }, g);
  // the title block, bottom right, as drawings have
  mk("path", { d: frame(SX - 34, SY - 14, SX - 4, SY - 4) + seg(P(SX - 34, SY - 9, 0), P(SX - 4, SY - 9, 0)) + seg(P(SX - 17, SY - 9, 0), P(SX - 17, SY - 4, 0)), class: "nf lo" }, g);
  mk("path", { d: beams.map(([a, b]) => seg(P(a[0], a[1], 0), P(b[0], b[1], 0))).join(""), class: "nf lo" }, g);
  const issueS = mk("path", { d: issue.map(([a, b]) => seg(P(a[0], a[1], 0), P(b[0], b[1], 0))).join(""), class: "nf lo" }, g);
  let issueDot = null;
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
    const d = flatDot(g, C, 0.8, "dot m");
    place(d, P(...col(i, j), 0));
    if (i === 3 && j === 2) issueDot = d;
  }
  // the parallel rule across the board's near edge
  const [pr, pi] = rings(-6, SY + 3, SX + 6, SY + 8, 2, 0.8);
  put(solid(g), prism(P, front, pr, pi, 0, 3));

  // the magnifier: three legs, then the rim, then what the lens shows
  const legs = mk("path", { class: "nf" }, g);
  const rim = mk("path", { class: "sil" }, g), glass = mk("path", { class: "nf" }, g);
  const magB = mk("path", { class: "nf" }, g), magI = mk("path", { class: "nf" }, g), magC = mk("path", { class: "nf" }, g);
  const outer = circ(R, 48), inner = circ(R - RIM, 48);

  function drawLens(cx, cy) {
    const o = at(outer, cx, cy);
    rim.setAttribute("d", poly(hull(ringAt(P, o, LH - LT).concat(ringAt(P, o, LH)))));
    glass.setAttribute("d", poly(ringAt(P, at(inner, cx, cy), LH)));
    legs.setAttribute("d", [210, 330, 90].map((a) => {
      const u = Math.cos((a * Math.PI) / 180), v = Math.sin((a * Math.PI) / 180);
      return seg(P(cx + u * (R - 1), cy + v * (R - 1), LH - LT), P(cx + u * (R + 5), cy + v * (R + 5), 0));
    }).join(""));
    const c = [cx, cy], r = R - RIM - 0.8, m = (q) => [cx + M * (q[0] - cx), cy + M * (q[1] - cy)];
    const lift = (segs) => segs.map(([a, b]) => clip(m(a), m(b), c, r)).filter(Boolean)
      .map(([a, b]) => seg(P(a[0], a[1], LH), P(b[0], b[1], LH))).join("");
    magB.setAttribute("d", lift(beams));
    magI.setAttribute("d", lift(issue));
    let sq = "";
    const h = 1.3 * M;
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      const [x, y] = m(col(i, j));
      if (Math.hypot(x - cx, y - cy) + h * 1.42 > r) continue;
      sq += poly([[x - h, y - h], [x + h, y - h], [x + h, y + h], [x - h, y + h]].map(([u, v]) => P(u, v, LH)));
    }
    magC.setAttribute("d", sq);
  }

  const sx = spring(REST[0]), sy = spring(REST[1]);
  let drawn = "";
  const B = register(stage, (dt) => {
    const a = stepS(sx, dt), b = stepS(sy, dt);
    const key = sx.x.toFixed(2) + "," + sy.x.toFixed(2) + "," + M;
    if (key !== drawn) { drawn = key; drawLens(sx.x, sy.x); }
    return a || b;
  });
  bag.add(B.unregister);

  function mark(on) {
    issueS.setAttribute("class", on ? "nf hi" : "nf lo");
    magI.setAttribute("class", on ? "nf hi" : "nf");
    issueDot.setAttribute("class", on ? "dot" : "dot m");
  }
  mark(true);

  function aim(over) {
    if (!over) { sx.t = REST[0]; sy.t = REST[1]; mark(true); read.textContent = "rest"; B.wake(); return; }
    sx.t = clamp(over[0], GX, GX + (NI - 1) * DX); sy.t = clamp(over[1], GY, GY + (NJ - 1) * DY);
    const caught = Math.hypot(sx.t - ISSUE[0], sy.t - ISSUE[1]) < CATCH;
    const i = clamp(Math.round((sx.t - GX) / DX), 0, NI - 1), j = clamp(Math.round((sy.t - GY) / DY), 0, NJ - 1);
    mark(caught);
    read.textContent = (caught ? "issue " : "grid ") + LETTERS[i] + (j + 1);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => aim(unproj(C, p[0], p[1], 0)),
    leave: () => aim(null),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { M = v; drawn = ""; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "review",
  means: "A magnifier crosses a drawing sheet; where two beams miss their column, the plan's flaw lights before it reaches the field.",
  rules: [1, 4, 5, 8],
  range: [1.4, 1.8, 2.4],
  tour: [[165, 164], [207, 185], [266, 194], null],
  mount,
});

// a module, so the page can load it on its own
export {};

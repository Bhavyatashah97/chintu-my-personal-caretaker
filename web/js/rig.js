// The skeleton of the person who shows the exercises. It turns a pose from poses.js into the place of every joint.
// Bones never change their length, knees and elbows only bend the way real ones do, and hands and feet
// that stand on something stay there while the rest of the body moves.
// Places are [forward, out, up]: 0 up is the floor, and "out" is away from the middle, for both sides the same way.

export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rad = (deg) => (deg * Math.PI) / 180;
export const turnBy = (v, axis, deg) => { const c = Math.cos(rad(deg)); return add(add(mul(v, c), cross(axis, v), Math.sin(rad(deg))), axis, dot(axis, v) * (1 - c)); };
const soft = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
const across = (v, n) => sub(v, mul(n, dot(v, n))); // the part of v that stands square on n
export const UP = [0, 0, 1];

export const BONE = { thigh: 17.6, shin: 17.6, upper: 12.6, lower: 12.8, ankle: 3.2, ball: 4.6, toes: 3 };
export const WIDTH = { f: { shoulder: 6.6, hip: 3.7 }, m: { shoulder: 7.7, hip: 3.6 } };
const LEG = BONE.thigh + BONE.shin - 0.06; // a straight leg, never locked

// Three directions: F forward, L to the first side, U up along the body
const spin = (f, axis, deg) => (deg ? { F: turnBy(f.F, axis, deg), L: turnBy(f.L, axis, deg), U: turnBy(f.U, axis, deg) } : f);
const bent = (f, lean, side, turn) => { const a = spin(f, f.L, -lean); const b = spin(a, a.F, side); return spin(b, b.U, -turn); };
const inFrame = (f, [x, o, z], g = 1) => add(add(mul(f.F, x), f.L, o * g), f.U, z);

// The middle joint between a and b. `pole` is the way it points.
function reach(a, b, l1, l2, pole) {
  const d = sub(b, a);
  const L = len(d) || 1e-6;
  const u = mul(d, 1 / L);
  const D = Math.max(Math.abs(l1 - l2) + 0.4, Math.min(L, l1 + l2 - 0.03));
  const along = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const n = across(pole, u);
  return { mid: add(add(a, u, along), len(n) > 1e-5 ? unit(n) : UP, off), end: add(a, u, D), miss: L - D };
}

// A foot on the floor. `heel` lifts the heel while the ball stays, a number below 0 lifts the toes while the heel stays.
function standing(spec, base, g) {
  const { x, o = 4, z = 0, heel = 0, out = 0 } = spec;
  const T = add(mul(base.F, Math.cos(rad(out))), base.L, Math.sin(rad(out)) * g);
  const at = inFrame(base, [x, o, z], g);
  const d = add(mul(T, Math.cos(rad(heel))), UP, -Math.sin(rad(heel)));
  const n = add(mul(UP, Math.cos(rad(heel))), T, Math.sin(rad(heel)));
  const ankle = heel >= 0 ? add(add(add(at, T, BONE.ball), d, -BONE.ball), n, BONE.ankle) : add(add(add(at, T, -1.6), d, 1.6), n, BONE.ankle);
  return { ankle, toe: d, top: n, tip: heel > 0 ? T : d, T };
}

const NUMBERS = ['lean', 'bend', 'side', 'turn', 'tilt', 'roll', 'face', 'head', 'look', 'bow', 'shrug', 'up'];
const pair = (v) => (Array.isArray(v) ? v : [v, v]);
// What kind of limb this is. Two poses with the same kind are mixed by their own numbers, others by the directions of their bones.
const kindOf = (s) => (s.at ? `at ${s.on || ''}` : s.elbow ? 'elbow' : s.ang ? `ang${s.c ? ' c' : ''}` : s.flex !== undefined ? 'flex' : s.knee ? 'knee' : 'foot');

const blendValue = (list) => { // list of [value, weight]
  const first = list[0][0];
  if (first === undefined || typeof first === 'boolean' || typeof first === 'string') return first;
  if (Array.isArray(first)) return first.map((_, i) => list.reduce((s, [v, w]) => s + v[i] * w, 0));
  return list.reduce((s, [v, w]) => s + v * w, 0);
};
const blendSpec = (list) => {
  if (list.length === 1) return list[0][0];
  const out = {};
  for (const k of new Set(list.flatMap(([s]) => Object.keys(s)))) {
    const have = list.filter(([s]) => s[k] !== undefined);
    const zero = typeof have[0][0][k] === 'number' ? (k === 'o' ? 4 : 0) : null;
    out[k] = zero === null ? blendValue(have.map(([s, w]) => [s[k], have.length < list.length ? w / have.reduce((a, [, q]) => a + q, 0) : w])) : blendValue(list.map(([s, w]) => [s[k] ?? zero, w]));
  }
  return out;
};
function blendWay(list) { // directions
  if (list.length === 2) {
    const [[a], [b, t]] = list; const c = Math.max(-1, Math.min(1, dot(a, b))); const w = Math.acos(c);
    if (w > 0.02 && w < 3.1) return unit(add(mul(a, Math.sin((1 - t) * w) / Math.sin(w)), b, Math.sin(t * w) / Math.sin(w)));
  }
  return unit(list.reduce((s, [v, w]) => add(s, v, w), [0, 0, 0]));
}

// The pelvis, the back and the head
function trunk(list, sex) {
  const B = WIDTH[sex];
  const n = Object.fromEntries(NUMBERS.map((k) => [k, blendValue(list.map(([p, w]) => [p[k] || 0, w]))]));
  if (list[0][0].up !== undefined) n.lean += 90 - n.up; // then `lean` counts from the straight line of the legs
  const base = spin({ F: [1, 0, 0], L: [0, -1, 0], U: UP }, UP, -n.face);
  const P = bent(base, n.lean, n.tilt, 0);
  const pelvis = spin(P, P.U, n.roll);
  const middle = bent(pelvis, n.bend / 2, n.side / 2, n.turn / 2);
  const chest = bent(middle, n.bend / 2, n.side / 2, n.turn / 2);
  const neckWay = bent(chest, n.head * 0.5, n.bow * 0.5, n.look * 0.3);
  const face = bent(chest, n.head, n.bow, n.look);
  const spine = [[0, 0, 0], mul(pelvis.U, 6.5)];
  spine.push(add(spine[1], middle.U, 8), add(add(spine[1], middle.U, 8), chest.U, 10.5));
  const key = list[0][0];
  const place = blendValue(list.map(([p, w]) => { const q = p.neck || p.hip || [0, 0, 0]; return [[q[0], p.touch === undefined ? q[1] : ground(p, sex), q[2] || 0], w]; }));
  let hip = add(mul(base.F, place[0]), add(mul(base.L, place[2] || 0), UP, place[1]));
  if (key.neck) hip = sub(hip, spine[3]);
  if (key.up !== undefined) { // legs straight from the feet: `up` is how steep they are
    const feet = [0, 1].map((k) => standing(blendSpec(list.map(([p, w]) => [pair(p.legs)[k], w])), base, k ? -1 : 1));
    const on = key.onleg === undefined ? mix(feet[0].ankle, feet[1].ankle, 0.5) : feet[key.onleg].ankle;
    const gap = key.onleg === undefined ? Math.abs(dot(sub(feet[0].ankle, on), base.L)) - B.hip : 0;
    hip = add(add(on, base.F, Math.cos(rad(n.up)) * Math.sqrt(LEG * LEG - gap * gap)), UP, Math.sin(rad(n.up)) * Math.sqrt(LEG * LEG - gap * gap));
    if (key.onleg !== undefined) hip = add(hip, base.L, -B.hip * (key.onleg ? -1 : 1));
  }
  const neck = add(hip, spine[3]);
  return { ...n, base, pelvis, middle, chest, face, hip, waist: add(hip, mix(spine[1], spine[2], 0.35)), spine: spine.map((s) => add(hip, s)), neck, head: add(neck, neckWay.U, 10.5), neckWay };
}

// How high the heel, the ball and the toes are
const soleOf = ({ ankle, toe, top, tip }) => { const sole = add(ankle, top, -BONE.ankle); const ball = add(sole, toe, BONE.ball); return [add(sole, toe, -1.5)[2], ball[2], add(ball, tip, 2)[2]]; };

// How high the hips are when the lowest foot of a pose touches the floor, or stays `touch` above it
const heights = new WeakMap();
function ground(pose, sex) {
  let of = heights.get(pose); if (!of) heights.set(pose, of = {});
  if (of[sex] !== undefined) return of[sex];
  of[sex] = 60;
  const { legs } = build([[pose, 1]], sex, {});
  const low = Math.min(...legs.flatMap(soleOf));
  return (of[sex] = 60 - low + pose.touch);
}

// One leg: hip, knee, ankle and how the foot lies
function legOf(spec, body, hip, g) {
  const { pelvis, base } = body;
  if (spec.ways) { const knee = add(hip, spec.ways[0], BONE.thigh); return { knee, ankle: add(knee, spec.ways[1], BONE.shin), toe: spec.ways[2], top: spec.ways[3], tip: spec.ways[4], miss: 0 }; }
  if (spec.flex !== undefined) { // free in the air: bend of the hip, bend of the knee, how far out, how far the thigh is turned out
    const { flex, bend = 0, out = 0, rot = 0, point = 15 } = spec;
    const thigh = inFrame(pelvis, [Math.sin(rad(flex)) * Math.cos(rad(out)), Math.sin(rad(out)), -Math.cos(rad(flex)) * Math.cos(rad(out))], g);
    const hinge = turnBy(unit(across(pelvis.L, thigh)), thigh, rot * g);
    const shin = turnBy(thigh, hinge, -bend);
    const front = unit(cross(hinge, shin)); // where the kneecap looks
    const toe = add(mul(front, Math.cos(rad(point))), shin, Math.sin(rad(point)));
    const knee = add(hip, thigh, BONE.thigh);
    return { knee, ankle: add(knee, shin, BONE.shin), toe, top: add(mul(shin, -Math.cos(rad(point))), front, Math.sin(rad(point))), tip: toe, miss: 0 };
  }
  if (spec.knee) { // the knee and the lower leg lie on the floor
    const [x, o = 4, z = 3] = spec.knee;
    const at = inFrame(base, [x, o, z], g);
    const thigh = unit(sub(at, hip));
    const knee = add(hip, thigh, BONE.thigh);
    const back = unit(inFrame(base, spec.shin || [-1, 0, 0], g));
    const low = spec.toes ? 5.4 : 2.4;
    const drop = (low - knee[2]) / BONE.shin;
    const shin = add(mul(back, Math.sqrt(1 - drop * drop)), UP, drop);
    const toe = spec.toes ? unit(add(mul(back, 0.25), UP, -1)) : back;
    return { knee, ankle: add(knee, shin, BONE.shin), toe, top: spec.toes ? unit(add(mul(back, -1), UP, -0.25)) : [0, 0, -1], tip: spec.toes ? mul(back, -1) : toe, miss: len(sub(at, hip)) - BONE.thigh };
  }
  const f = standing(spec, base, g);
  const pole = spec.pole ? inFrame(base, spec.pole, g) : add(f.T, UP, 0.35); // the knee looks where the toes look
  const r = reach(hip, f.ankle, BONE.thigh, BONE.shin, pole);
  return { knee: r.mid, ankle: r.end, toe: f.toe, top: f.top, tip: f.tip, miss: r.miss };
}

const armWay = (frame, e, o, g) => inFrame(frame, [Math.sin(rad(e)) * Math.cos(rad(o)), Math.sin(rad(o)), -Math.cos(rad(e)) * Math.cos(rad(o))], g);
// One arm. Shoulders go up with an arm that goes up, like real shoulder blades.
function armOf(spec, body, k, legs, sex, arms = []) {
  const g = k ? -1 : 1;
  const { chest, base, hip, pelvis, face, head, neck } = body;
  const frame = spec.c ? chest : base;
  const rest = add(add(neck, chest.U, -2.2 + body.shrug), chest.L, WIDTH[sex].shoulder * g);
  const raised = (way) => add(add(rest, chest.U, 2.4 * soft(0, 1, dot(way, chest.U))), chest.F, 1.5 * soft(0.2, 1, dot(way, chest.F)) - 1.2 * soft(0.2, 1, -dot(way, chest.F)));
  let shoulder; let elbow; let hand; let miss = 0; let d;
  if (spec.ways) {
    [shoulder, d] = [raised(spec.ways[0]), spec.ways[1]];
    elbow = add(shoulder, spec.ways[0], BONE.upper); hand = add(elbow, d, BONE.lower);
  } else if (spec.ang) { // degrees: upper arm from down over forward to up, and out; then the same for the lower arm
    const [e, o, e2, o2] = spec.ang;
    const u = armWay(frame, e, o, g); d = armWay(frame, e2, o2, g);
    shoulder = raised(u); elbow = add(shoulder, u, BONE.upper); hand = add(elbow, d, BONE.lower);
  } else if (spec.elbow) { // the elbow stands on the floor or the thigh
    const at = inFrame(base, spec.elbow, g);
    shoulder = raised(unit(sub(at, rest)));
    const u = unit(sub(at, shoulder)); miss = len(sub(at, shoulder)) - BONE.upper;
    elbow = add(shoulder, u, BONE.upper); d = unit(inFrame(base, spec.fore || [1, 0, 0], g)); hand = add(elbow, d, BONE.lower);
  } else {
    const on = spec.on || '';
    const [from, f] = on === 'chest' ? [add(neck, chest.U, -2.2), chest] : on === 'hip' ? [hip, pelvis] : on === 'head' ? [head, face]
      : on.startsWith('knee') ? [legs[on.slice(4) === 'own' ? k : on.slice(4) === 'other' ? 1 - k : +on.slice(4)].knee, base] : on.startsWith('ankle') ? [legs[on.slice(5) === 'own' ? k : on.slice(5) === 'other' ? 1 - k : +on.slice(5)].ankle, base] : [[0, 0, 0], base];
    const held = on.startsWith('hand') && arms[+on.slice(4)]; // on the other hand, along its fingers
    const at = spec.arc ? add(add(neck, chest.U, -2.2), spec.arc) : held ? add(add(add(held.hand, held.d, spec.at[0]), held.n, spec.at[2]), held.th, spec.at[1]) : add(from, inFrame(f, spec.at, g));
    const pole = inFrame(spec.w ? base : chest, spec.el || [-0.6, 0.55, -1], g);
    shoulder = rest;
    let r;
    for (let i = 0; i < 2; i++) { r = reach(shoulder, at, BONE.upper, BONE.lower, pole); shoulder = raised(unit(sub(r.mid, shoulder))); }
    r = reach(shoulder, at, BONE.upper, BONE.lower, pole);
    elbow = r.mid; hand = r.end; miss = r.miss; d = unit(sub(hand, elbow));
  }
  // The hand: d is where the fingers point, n where the palm looks, th where the thumb is
  const fore = d;
  let n = spec.ways ? spec.ways[3] : null;
  if (spec.fin) d = unit(inFrame(spec.fc ? chest : base, spec.fin, g));
  if (spec.ways) d = spec.ways[2];
  if (spec.ways && dot(d, fore) < 0.05) d = unit(add(unit(across(d, fore)), fore, 0.05)); // a wrist bends 90 degrees at most
  if (!n && spec.palm) n = inFrame(spec.pc ? chest : base, spec.palm, g);
  if (!n) { const [x, z, y] = [dot(d, chest.F), dot(d, chest.U), dot(d, chest.L)]; const th = add(add(mul(chest.U, x), chest.F, -z), chest.F, Math.abs(y)); n = mul(cross(across(th, d), d), g); }
  n = across(n, d);
  n = len(n) > 1e-3 ? unit(n) : unit(across(chest.F, d));
  if (spec.wrist) { const axis = cross(d, n); d = turnBy(d, axis, spec.wrist); n = turnBy(n, axis, spec.wrist); }
  return { shoulder, elbow, hand, fore, d, n, th: mul(cross(d, n), g), miss };
}

const local = (f, v) => [dot(v, f.F), dot(v, f.L), dot(v, f.U)];
const solved = new WeakMap();
// Every pose by itself, with the directions of its bones
function single(pose, sex) {
  let of = solved.get(pose); if (!of) solved.set(pose, of = {});
  return (of[sex] ??= build([[pose, 1]], sex, {}));
}

// A pose that is placed by its feet or its neck, written with the place of its hips. Needed to mix it with another kind.
const plain = (pose, sex) => {
  if (pose.up === undefined && !pose.neck) return pose;
  const { body } = single(pose, sex);
  const { up, neck, onleg, ...rest } = pose;
  return { ...rest, hip: [dot(body.hip, body.base.F), body.hip[2], dot(body.hip, body.base.L)], lean: body.lean };
};
const placing = (p) => (p.up !== undefined ? `up${p.onleg ?? ''}` : p.neck ? 'neck' : 'hip');

function build(list, sex, move) {
  if (list.length > 1 && new Set(list.map(([p]) => placing(p))).size > 1) list = list.map(([p, w]) => [plain(p, sex), w]);
  const body = trunk(list, sex);
  const legs = [0, 1].map((k) => {
    const g = k ? -1 : 1;
    const hip = add(body.hip, body.pelvis.L, WIDTH[sex].hip * g);
    const specs = list.map(([p, w]) => [pair(p.legs)[k], w]);
    let spec;
    if (new Set(specs.map(([s]) => kindOf(s))).size === 1) {
      spec = blendSpec(specs);
      const far = list.length === 2 && kindOf(spec) === 'foot' ? Math.hypot(specs[0][0].x - specs[1][0].x, (specs[0][0].o ?? 4) - (specs[1][0].o ?? 4)) : 0;
      if (far > 2.5 && !move.slide) spec = { ...spec, z: (spec.z || 0) + Math.min(7, far * 0.32) * 4 * list[1][1] * (1 - list[1][1]) }; // a step, not a slide
    } else spec = { ways: [0, 1, 2, 3, 4].map((i) => inFrame(body.pelvis, blendWay(list.map(([p, w]) => [local(single(p, sex).body.pelvis, single(p, sex).legs[k].ways[i]), w])))) };
    let leg = legOf(spec, body, hip, g);
    const low = (spec.ways || spec.flex !== undefined) && list[0][0].touch === undefined && !list[0][0].neck ? Math.min(...soleOf(leg)) : 0;
    if (low < 0) { const r = reach(hip, add(leg.ankle, UP, -low), BONE.thigh, BONE.shin, sub(leg.knee, mix(hip, leg.ankle, 0.5))); leg = { ...leg, knee: r.mid, ankle: r.end }; } // never through the floor
    return { ...leg, hip, g, kind: kindOf(spec.ways ? { flex: 0 } : spec), ways: [unit(sub(leg.knee, hip)), unit(sub(leg.ankle, leg.knee)), leg.toe, leg.top, leg.tip] };
  });
  const arms = [];
  const middle = (p) => { const { body: q } = single(p, sex); return add(q.neck, q.chest.U, -2.2); };
  for (const k of pair(list[0][0].arms)[0].on === 'hand1' ? [1, 0] : [0, 1]) {
    const specs = list.map(([p, w]) => [pair(p.arms)[k], w]);
    const same = new Set(specs.map(([s]) => kindOf(s))).size === 1;
    let spec = same ? blendSpec(specs) : { ways: [0, 1, 2, 3].map((i) => blendWay(list.map(([p, w]) => [single(p, sex).arms[k].ways[i], w]))) };
    if (same && move.swing && list.length > 1 && spec.at && !spec.on) { // the hands go in a round, not straight through the body
      const from = list.map(([p, w], i) => [sub(inFrame(body.base, specs[i][0].at, k ? -1 : 1), middle(p)), w]);
      spec = { ...spec, arc: mul(blendWay(from.map(([v, w]) => [unit(v), w])), from.reduce((s, [v, w]) => s + len(v) * w, 0)) };
    }
    const arm = armOf(spec, body, k, legs, sex, arms);
    arms[k] = { ...arm, kind: kindOf(spec.ways ? { ang: 1 } : spec), ways: [unit(sub(arm.elbow, arm.shoulder)), arm.fore, arm.d, arm.n] };
  }
  return { body, legs, arms };
}

// The poses around a moment and how much each one counts
export function around(move, t) {
  const flow = move.flow || [move.a, move.b];
  const n = flow.length;
  if (!move.flow) return t <= 0 ? [[move.a, 1]] : t >= 1 ? [[move.b, 1]] : [[move.a, 1 - t], [move.b, t]];
  const i = Math.floor(t) % n; const f = t - Math.floor(t);
  if (f < 1e-6) return [[flow[i], 1]];
  if (!move.cycle) return [[flow[i], 1 - f], [flow[(i + 1) % n], f]];
  const [f2, f3] = [f * f, f * f * f]; // a smooth round without stops
  return [[flow[(i + n - 1) % n], (-f3 + 2 * f2 - f) / 2], [flow[i], (3 * f3 - 5 * f2 + 2) / 2], [flow[(i + 1) % n], (-3 * f3 + 4 * f2 + f) / 2], [flow[(i + 2) % n], (f3 - f2) / 2]];
}

// Everything at one moment. `front` turns the person to the one who looks.
export function skeleton(move, t, sex = 'f') {
  const list = around(move, t);
  const { body, legs, arms } = build(list, sex, move);
  const air = move.hop ? move.hop * (() => { const f = move.flow ? t - Math.floor(t) : t; return 4 * f * (1 - f); })() : 0;
  const turn = move.front ? (v) => [v[1], -v[0], v[2]] : (v) => v;
  const place = (v) => { const p = turn(v); return [p[0], p[1], p[2] + air]; };
  const frame = (f) => ({ F: turn(f.F), L: turn(f.L), U: turn(f.U) });
  const sides = legs.map((l, k) => {
    const a = arms[k];
    return { g: l.g, hip: place(l.hip), knee: place(l.knee), ankle: place(l.ankle), toe: turn(l.toe), top: turn(l.top), tip: turn(l.tip), legKind: l.kind, legMiss: l.miss,
      shoulder: place(a.shoulder), elbow: place(a.elbow), hand: place(a.hand), d: turn(a.d), n: turn(a.n), th: turn(a.th), armKind: a.kind, armMiss: a.miss };
  });
  return { hip: place(body.hip), waist: place(body.waist), neck: place(body.neck), head: place(body.head), pelvis: frame(body.pelvis), middle: frame(body.middle), chest: frame(body.chest), face: frame(body.face), neckWay: frame(body.neckWay), base: frame(body.base), shrug: body.shrug, air, sides };
}

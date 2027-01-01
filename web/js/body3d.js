// The 3D person who shows each exercise, drawn live on the graphics chip.
// The body is made of soft shapes (round cones and eggs). Each shape is a small net of points that is
// pulled onto the melted surface of its neighbours, so joints stay smooth in every pose.
import { skeleton as bones, add, sub, mul, dot, cross, len, unit, mix, UP } from './rig.js';

const TAU = Math.PI * 2;
// How full the body parts are. The lengths of the bones are in rig.js.
const BODY = {
  f: { shoulder: 6.6, chest: [6.9, 7.2, 4.9], waist: [5.3, 6.4, 4.1], belly: [6.35, 4.2, 5], pelvis: [6.2, 5.2, 4.9], arm: 1, leg: 0.95, neck: 1, top: '#ff6a4d', legs: '#3f4486', hair: '#2a1b17' },
  m: { shoulder: 7.7, chest: [8, 7.6, 5.4], waist: [6.2, 6.6, 4.5], belly: [6.3, 4.4, 4.9], pelvis: [6, 5.2, 4.8], arm: 1.18, leg: 1.06, neck: 1.22, top: '#1fa7a0', legs: '#2f3550', hair: '#211815' },
};
const COLOR = { skin: '#d79a70', eye: '#1d1310', white: '#ffffff', iris: '#5a3218', lip: '#c8524f', blush: '#e0543f', tie: '#ffd24a', shoe: '#ffffff', sole: '#ff6a4d', mat: '#8f7bff', metal: '#30343f', grip: '#c9cfd8', rubber: '#7c5cff', box: '#efe9e1', bag: '#ffb648', strap: '#8a5a2c', hoop: '#ff4f9a', bottle: '#4fbdf5', cap: '#ffffff', towel: '#fff1cf' };

const SKIN = new Map(); // how far the face stands out at a spot, worked out once

// Where every joint is, for one moment of an exercise.
export function skeleton(move, t, way = 1, sex = 'f') {
  const p = bones(move, t, sex);
  const holds = HOLDS[move.prop];
  // The middle of a closed hand. A weight lies there.
  const palms = p.sides.map((s) => add(add(s.hand, s.d, 2.3), s.n, 0.9));
  // Where a rope or hoop is in its round
  const spot = move.prop === 'rope' || move.prop === 'hoop' ? Math.acos(Math.max(-1, Math.min(1, 1 - 2 * t))) * way : 0;
  return { ...p, move, B: BODY[sex], palms, spot, grips: [0, 1].map((k) => move.open ? 1 - t : +(move.fist || (holds ? holds.includes(k) : false))) };
}

// The shapes of each body part: cones [a, ra, b, rb, blend] and eggs [middle, axes, radii, blend].
const cone = (a, ra, b, rb, k = 1) => [...a, ra, ...b, rb, 0, 0, 0, 0, 0, 0, 0, k];
const egg = (c, [x, y, z], [rx, ry, rz], k = 1) => [...mul(x, 1 / rx), 1 / rx, ...mul(y, 1 / ry), 1 / ry, ...mul(z, 1 / rz), 1 / rz, ...c, -k];

function parts(p, colors, fine = 1) {
  const { B, hip, waist, neck, neckWay, sides, pelvis, middle, chest } = p;
  const { F: FH, L: LH, U: UH } = p.face;
  const { L, U, F } = pelvis;
  const out = [];
  const girl = B.neck === 1;
  const put = (color, shapes, more = {}) => out.push({ color, shapes, ...more });
  const axes = [L, U, F];
  const turned = [chest.L, chest.U, chest.F];
  const hipShapes = [egg(add(hip, U, 1.2), axes, B.pelvis, 2.2), egg(add(add(hip, F, -1.7), L, 2.6), axes, [3.6, 4.1, 3.9], 2.4), egg(add(add(hip, F, -1.7), L, -2.6), axes, [3.6, 4.1, 3.9], 2.4)];
  for (const s of sides) {
    const shin = unit(sub(s.ankle, s.knee));
    const back = unit(sub(s.toe, mul(shin, dot(s.toe, shin)))); // the calf sits behind the shin
    const calf = add(mix(s.knee, s.ankle, 0.3), len(back) > 0.5 ? back : F, -0.5);
    put(colors.legs, [...hipShapes, cone(s.hip, 4.5 * B.leg, s.knee, 2.6 * B.leg, 2.4), cone(s.knee, 2.55 * B.leg, s.ankle, 1.75 * B.leg, 1), cone(mix(calf, s.knee, 0.1), 2.3 * B.leg, mix(calf, s.ankle, 0.3), 1.9 * B.leg, 1.6)], { cloth: 1 });
  }
  put(colors.top, [egg(add(add(neck, chest.U, -8.2), chest.F, 0.5), turned, B.chest, 3), egg(add(waist, middle.F, 0.2), [middle.L, middle.U, middle.F], B.waist, 3), egg(add(hip, U, 3.4), axes, B.belly, 3), egg(add(neck, chest.U, -2.4 + p.shrug * 0.75), turned, [B.shoulder * 0.9, 2.2 * B.arm, 2.7 * B.arm], 2.2),
    ...sides.map((s) => cone(add(neck, chest.U, 0.3), 1.7 * B.arm, s.shoulder, 2.05 * B.arm, 2)),
    ...sides.map((s) => cone(s.shoulder, 2.2 * B.arm, mix(s.shoulder, s.elbow, girl ? 0.3 : 0.46), (girl ? 2.3 : 2.5) * B.arm, 1.4))], { cloth: 1 });
  for (const [k, s] of sides.entries()) {
    const { hand: w, d, n, th } = s;
    const a = B.arm;
    const arm = [cone(s.shoulder, 1.95 * a, s.elbow, 1.75 * a, 1), cone(mix(s.elbow, w, 0.14), 1.85 * a, w, 1.25 * a, 1)];
    const c = p.grips[k]; const q = (x, y) => x + (y - x) * c; // 0 is an open hand, 1 a closed one
    const at = (x, y, z) => add(add(add(w, d, x * a), th, y * a), n, z * a);
    const palm = egg(at(q(1.9, 2), q(0.05, 0), q(0, 0.05)), [d, th, n], [q(2.25, 2.05) * a, q(1.85, 1.9) * a, q(0.95, 1.15) * a], 0.9);
    put(colors.skin, [...arm, palm], { skin: 1 });
    if (!fine) { put(colors.skin, [palm, egg(at(q(4.5, 2.9), 0, q(0.1, 1)), [d, th, n], [q(2.3, 1.5) * a, q(1.75, 1.9) * a, q(0.75, 1.5) * a], 0.8), cone(at(q(1.2, 2.1), q(1.3, 1.5), 0), q(0.8, 0.75) * a, at(q(3.1, 2.7), q(2.5, 1.7), q(0.4, 1.6)), q(0.62, 0.65) * a, 0.5)], { skin: 1 }); continue; }
    // Four fingers with a joint in the middle, and a thumb that closes over them
    const fingers = [[1.42, 0.92, 0.5], [0.5, 1, 0.52], [-0.42, 0.95, 0.5], [-1.3, 0.78, 0.44]].flatMap(([y, long, fat]) => {
      const knuckle = at(q(3.2, 3.2), y * q(0.92, 0.9), q(0, -0.1)); const middle = at(q(3.2 + 1.9 * long, 4.05), y * q(1.1, 0.92), q(0.12, 1.5)); const tip = at(q(3.2 + 3.5 * long, 2.5), y * q(1.2, 0.86), q(0.5, 2.5));
      return [cone(knuckle, fat * 1.06 * a, middle, fat * a, 0.35), cone(middle, fat * a, tip, fat * 0.84 * a, 0.18)];
    });
    const joint = at(q(2.5, 2.7), q(2.55, 1.75), q(0.35, 1.7));
    put(colors.skin, [palm, ...fingers, cone(at(q(0.9, 1.2), q(1.1, 1.3), q(0.1, 0.4)), 0.78 * a, joint, 0.58 * a, 0.5), cone(joint, 0.58 * a, at(q(3.9, 3.3), q(2.95, 0.5), q(0.5, 2.75)), 0.47 * a, 0.2)], { skin: 1 });
  }
  // The face. x goes to the side, y up and z to the front, measured from the middle of the head.
  const facing = [LH, UH, FH];
  const big = 1.09;
  const h = add(add(p.head, UH, 0.9), FH, 0.5);
  const on = (x, y, z) => add(add(add(h, LH, x * big), UH, y * big), FH, z * big);
  const ball = (x, y, z, r, k) => egg(on(x, y, z), facing, r.map((n) => n * big), k);
  const line = (a, ra, b, rb, k = 0.3) => cone(on(...a), ra * big, on(...b), rb * big, k);
  const jaw = girl ? [3.05, 2.5, 3.1] : [3.55, 2.75, 3.35];
  const skull = [ball(0, 0.2, 0, [4.95, 5.9, 5.3], 1.6), ball(0, -3.5, 1.35, jaw, 2.2), ball(0, -1.2, 5.15, girl ? [0.62, 0.7, 0.72] : [0.78, 0.85, 0.85], 0.9)];
  put(colors.skin, [...skull, cone(add(neck, chest.U, -1.4), 2.15 * B.neck, add(mix(h, neck, 0.3), neckWay.F, -0.4), 2 * B.neck, 1.5), ...[1, -1].map((g) => ball(4.85 * g, -0.7, -0.5, [0.75, 1.45, 1.05], 0.6))], { skin: 1, blush: [[...on(2.75, -1.75, 4.1), 1.7 * big], [...on(-2.75, -1.75, 4.1), 1.7 * big]] });
  const local = [[0, 0.2, 0, 4.95, 5.9, 5.3, 1.6], [0, -3.5, 1.35, ...jaw, 2.2], [0, -1.2, 5.15, ...(girl ? [0.62, 0.7, 0.72] : [0.78, 0.85, 0.85]), 0.9]];
  const sink = (x, y, z) => local.reduce((D, [cx, cy, cz, a, b, c, k], i) => { const u = [(x - cx) / a, (y - cy) / b, (z - cz) / c]; const n = len(u); const d = (n * (n - 1)) / (Math.hypot(u[0] / a, u[1] / b, u[2] / c) + 1e-5); if (!i) return d; const m = Math.max(0, Math.min(1, 0.5 + (0.5 * (D - d)) / k)); return D + (d - D) * m - k * m * (1 - m); }, 0);
  const skin = (x, y) => { const key = `${B.neck}|${x.toFixed(2)}|${y.toFixed(2)}`; if (!SKIN.has(key)) { let [lo, hi] = [0, 8]; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (sink(x, y, m) < 0) lo = m; else hi = m; } SKIN.set(key, lo); } return SKIN.get(key); };
  const spot = (x, y, up = 0) => [x, y, skin(x, y) + up];
  const fineLine = (list, steps = 3) => { const P = [list[0], ...list, list.at(-1)]; const o = []; for (let i = 1; i < P.length - 2; i++) for (let q = 0; q < steps; q++) { const t = q / steps; o.push(P[i].map((v, k) => 0.5 * (2 * v + (P[i + 1][k] - P[i - 1][k]) * t + (2 * P[i - 1][k] - 5 * v + 4 * P[i + 1][k] - P[i + 2][k]) * t * t + (3 * v - P[i - 1][k] - 3 * P[i + 1][k] + P[i + 2][k]) * t ** 3))); } return [...o, list.at(-1)]; };
  const sleepy = p.move.eyes === 'closed';
  for (const g of [1, -1]) {
    const e = girl ? 1 : 0.9;
    const path = (list, radii, up = 0) => { const all = fineLine(list.map((q, i) => [...q, radii[i]]), list.length > 4 ? 2 : 3); return all.slice(1).map((q, i) => line(spot(all[i][0] * g, all[i][1], up), all[i][2], spot(q[0] * g, q[1], up), q[2], 0.06)); };
    if (sleepy) put(colors.eye, path([[1.05, 0.25], [1.5, -0.14], [2.05, -0.24], [2.6, -0.06], [3, 0.3]], [0.11, 0.15, 0.17, 0.15, 0.11]));
    else {
      const z = skin(2.02 * g, 0.1);
      put(colors.white, [ball(2.02 * g, 0.1, z - 0.42, [1.16 * e, 1.22 * e, 0.62], 0.1)], { shine: 0.5 });
      put(colors.iris, [ball(1.95 * g, 0.1, z - 0.15, [0.9 * e, 1.02 * e, 0.45], 0.1)], { shine: 1 });
      put(colors.eye, [ball(1.93 * g, 0.1, z + 0, [0.56 * e, 0.64 * e, 0.36], 0.1)], { shine: 1 });
      put(colors.white, [ball(1.93 * g - 0.3, 0.52, z + 0.28, [0.23, 0.25, 0.12], 0.1), ball(1.93 * g + 0.26, -0.28, z + 0.27, [0.12, 0.13, 0.08], 0.1)], { glow: 1 });
      // The upper lid, with lashes for the girl
      put(girl ? colors.eye : '#3a251c', [...path([[0.92, 0.5], [1.3, 1.02], [2, 1.3], [2.7, 1.05], [3.15, 0.5]].map(([x, y]) => [x, y * e]), girl ? [0.08, 0.15, 0.2, 0.22, 0.2] : [0.07, 0.12, 0.15, 0.15, 0.1], 0.12), ...(girl ? [line(spot(3.05 * g, 0.66, 0.1), 0.2, spot(3.75 * g, 1.15, 0.12), 0.07, 0.1)] : [])]);
    }
    put(colors.hair, path(girl ? [[1, 2.5], [1.6, 2.78], [2.35, 2.82], [3.35, 2.3]] : [[0.9, 2.3], [1.6, 2.5], [2.4, 2.5], [3.35, 2.1]], girl ? [0.16, 0.2, 0.18, 0.06] : [0.24, 0.3, 0.28, 0.1], 0.02));
  }
  // A friendly smile
  const smile = Array.from({ length: 11 }, (_, i) => { const x = -2 + i * 0.4; return [...spot(x, -3.75 + x * x * 0.24, 0), 0.1 + 0.2 * Math.cos((x / 2) * 1.5)]; });
  put(girl ? colors.lip : '#a5503f', smile.slice(1).map((q, i) => line(smile[i], smile[i][3] * (girl ? 1.1 : 0.8), q, q[3] * (girl ? 1.1 : 0.8), 0.06)), { shine: 0.5 });
  // The hair: a cap that is cut along the forehead, and its own shape for the girl and the boy
  const tilt = girl ? add(mul(FH, 0.78), UH, -0.5) : add(mul(FH, 0.7), UH, -0.62);
  put(colors.hair, [ball(0, 0.75, -0.55, girl ? [5.5, 6.15, 5.85] : [5.3, 5.95, 5.6], 1)], { cut: [...tilt, dot(tilt, h) + (girl ? 1.35 : 0.9)], shine: 1 });
  if (girl) {
    put(colors.hair, [line([-1.3, 5.75, 2.5], 1.15, [1.9, 4.7, 4.15], 1.05, 1.1), line([1.9, 4.7, 4.15], 1.05, [4.35, 2.1, 2.7], 0.75, 1), line([4.35, 2.1, 2.7], 0.75, [4.95, -0.3, 1.4], 0.35, 0.8), line([-1.5, 5.6, 2.6], 1.05, [-3.9, 3.5, 3], 0.85, 1.1), line([-3.9, 3.5, 3], 0.85, [-4.95, 0, 1.4], 0.35, 0.8)], { shine: 1 });
    // A ponytail. It hangs down in every pose and stays above the floor.
    const over = (q) => { const v = sub(q, h); const free = len(v) < 8.4 ? add(h, unit(add(v, UH, -2.5)), 8.4) : q; return [free[0], free[1], Math.max(free[2], 1.6)]; };
    const root = on(0, 4.9, -5.1);
    const out = unit(add(mul(FH, -1), UH, 0.35));
    const low = unit(add(mul(UP, -1), FH, -0.42));
    const a1 = add(root, out, 2.6); const a2 = over(add(add(a1, out, 1.1), low, 3.6)); const a3 = over(add(a2, low, 4.8)); const a4 = over(add(add(a3, low, 4), FH, 0.9));
    put(colors.hair, [cone(root, 1.3, a1, 1.75, 1), cone(a1, 1.75, a2, 2.25, 1.2), cone(a2, 2.25, a3, 1.85, 1.2), cone(a3, 1.85, a4, 0.5, 1)], { shine: 1 });
    put(colors.tie, [egg(add(root, out, 0.9), [LH, unit(cross(LH, out)), out], [1.75, 1.75, 0.75], 0.2)]);
  } else {
    put(colors.hair, [ball(0.2, 4.9, 0.2, [4.7, 2.2, 4.6], 1.5), line([-3.5, 3.9, 3.1], 1.15, [-1, 5.4, 4], 1.7, 1.5), line([-1, 5.4, 4], 1.7, [2.6, 5.3, 3.6], 1.5, 1.5), line([2.6, 5.3, 3.6], 1.5, [4.2, 3.6, 2.2], 0.9, 1.3)], { shine: 1 });
  }
  for (const s of sides) {
    // The front of the foot stays flat when the heel goes up
    const frame = [s.toe, cross(s.toe, s.top), s.top];
    const ball = add(add(s.ankle, s.toe, 4.4), s.top, -3.2);
    const tip = unit(s.tip);
    const tipTop = unit(cross(cross(tip, s.top), tip)); const up = len(cross(tip, s.top)) > 0.05 && dot(tipTop, s.top) > -0.2 ? tipTop : s.top;
    const front = [tip, cross(tip, up), up];
    const heel = add(s.ankle, s.top, -3.2);
    put(colors.shoe, [egg(add(add(heel, s.toe, 1.7), s.top, 1.95), frame, [3.9, 2.05, 1.75], 1.4), egg(add(add(heel, s.toe, -0.2), s.top, 2.5), frame, [2.4, 2, 2.2], 1.4), egg(add(add(ball, tip, 0.5), up, 1.75), front, [2.9, 2.05, 1.5], 1.6), cone(s.ankle, 2.15, add(s.ankle, unit(sub(s.knee, s.ankle)), 1.6), 2.1, 1.4)]);
    put(colors.sole, [egg(add(add(heel, s.toe, 1.6), s.top, 0.75), frame, [3.9, 2.25, 0.75], 0.8), egg(add(add(ball, tip, 0.5), up, 0.75), front, [3.1, 2.25, 0.75], 0.8)]);
  }
  return out;
}

// Simple cones that stand for the whole body when shade is worked out: how dark a spot is, and what lies in the shadow.
function shadeShapes(p) {
  const { hip, waist, neck, chest, sides, head } = p;
  const out = [[hip, 5, waist, 5.2], [waist, 5.2, add(neck, chest.U, -8), 5.6], [head, 5.4, head, 5.4], [sides[0].shoulder, 2.9, sides[1].shoulder, 2.9], [neck, 2.4, head, 2.4]];
  for (const s of sides) out.push([s.hip, 4.3, s.knee, 3], [s.knee, 3, s.ankle, 2], [s.shoulder, 2.8, s.elbow, 2.1], [s.elbow, 2.1, add(s.hand, s.d, 2), 1.5], [add(s.ankle, s.top, -1.4), 1.8, add(add(s.ankle, s.toe, 5), s.top, -1.6), 1.5]);
  for (const g of p.gear.solid) if (g.shade) out.push([g.at, g.shade, g.at, g.shade]);
  return out;
}

// A band that would go through the belly goes around it.
function aside(p, a, b, g) {
  const { U } = p.middle;
  const belly = add(p.hip, U, 9);
  const v = sub(b, a);
  const t = Math.min(1, Math.max(0, dot(sub(belly, a), v) / dot(v, v)));
  const near = add(a, v, t);
  const off = sub(near, belly);
  const flat = sub(off, mul(U, dot(off, U)));
  if (t < 0.02 || t > 0.98 || Math.abs(dot(off, U)) > 14 || len(flat) > 6.6) return null;
  return add(add(add(belly, U, dot(off, U)), p.middle.F, 5.8), p.middle.L, 4.6 * g);
}

// Which hands are closed around something
const HOLDS = { db: [0, 1], db1: [0, 1], dbA: [0], dbB: [1], kb: [0, 1], kbA: [0], kbB: [1], kbup: [0, 1], kbupA: [0], kbrack: [0], bottle: [0, 1], bottles: [0, 1], bottleA: [0], bag: [0, 1], bags: [0, 1], bagA: [0], bagB: [1], towel: [0, 1], towelfoot: [0, 1], rope: [0, 1],
  bandfoot: [0, 1], bandfootA: [0], bandfootB: [0], bandfootF: [0, 1], bandhigh: [0, 1], kbround: [0, 1], bandahead: [0, 1], bandbehind: [0, 1], bandbehindA: [0], bandhands: [0, 1], bandabove: [0, 1], bandside: [0, 1], bandsides: [0, 1], bandlow: [0, 1], bandtoes: [0, 1], bandback: [0, 1], bandneck: [0, 1], banddog: [0], bandhead: [0, 1] };

// What the person holds or uses.
function gearOf(p) {
  const { move, palms, sides, base, chest, hip, pelvis } = p;
  const mid = mix(palms[0], palms[1], 0.5);
  const solid = [];
  const bands = [];
  const both = !/[AB]$|rack|bags/.test(move.prop || ''); // held in the middle with both hands
  const put = (mesh, at, axis, shade, size = 1, side = both ? base.F : base.L) => solid.push({ mesh, at, axis, shade, size, side });
  const spot = (x, o, z) => add(add(mul(base.F, x), base.L, o), UP, z); // a place in the room, seen from the person
  const sole = (k) => add(add(sides[k].ankle, sides[k].toe, 2), sides[k].top, -3);
  const tied = (from, to, g, r) => { const m = aside(p, from, to, g); if (m) bands.push([from, m, r], [m, to, r]); else bands.push([from, to, r]); };
  const each = (to, hands = [0, 1]) => hands.forEach((k) => bands.push([palms[k], to(k)]));
  const g = (k) => (k ? -1 : 1);
  switch (move.prop) {
    case 'db': palms.forEach((h, k) => put('dumbbell', h, sides[k].th, 3)); break;
    case 'dbA': case 'dbB': { const k = +(move.prop === 'dbB'); put('dumbbell', palms[k], sides[k].th, 3); break; }
    case 'db1': put('dumbbell', move.low ? add(mid, UP, -4) : mid, move.across ? base.L : UP, 3, 1.15); break;
    case 'dbhip': put('dumbbell', add(add(hip, pelvis.F, 7.6), pelvis.U, 1), base.L, 3, 1.15); break;
    case 'kb': { const way = move.along || (move.swing && move.hang !== 0) ? unit(add(sides[0].d, sides[1].d)) : mul(UP, -1); put('kettle', add(mid, way, 7.6), mul(way, -1), 4.4); break; } // a swing throws it away from the hands
    case 'kbA': case 'kbB': put('kettle', add(palms[+(move.prop === 'kbB')], UP, -7.6), UP, 4.4); break;
    case 'kbup': put('kettle', add(mid, UP, 7.4), mul(UP, -1), 4.4); break;
    case 'kbupA': put('kettle', add(palms[0], UP, 7.4), mul(UP, -1), 4.4); break;
    case 'kbrack': { const way = unit(add(mul(sides[0].n, -1), sides[0].d, -0.75)); put('kettle', add(palms[0], way, 7.2), mul(way, -1), 4.4, 0.94); break; } // it rests on the back of the forearm
    case 'kbhip': put('kettle', add(add(hip, pelvis.F, 9.4), pelvis.U, 1), UP, 4.4); break;
    case 'bottle': put('bottle', mid, UP, 2.4); break;
    case 'bottles': palms.forEach((h, k) => put('bottle', h, sides[k].th, 2, 0.95)); break;
    case 'bottleA': put('bottle', palms[0], sides[0].th, 2.4); break;
    case 'bag': { const way = move.along ? unit(add(sides[0].d, sides[1].d)) : mul(UP, -1); put('bag', add(mid, way, 9), mul(way, -1), 5.4); break; }
    case 'bags': palms.forEach((h) => put('bag', add(h, UP, -9), UP, 5.4, 0.9)); break;
    case 'bagA': case 'bagB': put('bag', add(palms[+(move.prop === 'bagB')], UP, -9), UP, 5.4); break;
    case 'books': palms.forEach((h) => put('books', add(h, UP, -6.5), UP, 3.4, 1, base.F)); break;
    case 'baghug': put('bag', add(add(p.neck, chest.U, -9), chest.F, 9.6), chest.U, 5.4, 0.95, chest.F); break;
    case 'baglow': put('bag', add(mid, UP, 5.2), UP, 5.4, 0.9); break; // it lies on both hands
    case 'baghip': put('bag', add(add(hip, pelvis.F, 8.2), pelvis.U, 1), pelvis.U, 5.4, 0.9, pelvis.F); break;
    case 'bagknee': put('bag', add(mix(sides[0].knee, sides[1].knee, 0.5), add(mul(base.F, -6), UP, 8.6)), UP, 5.4, 0.85); break;
    case 'bandfoot': palms.forEach((h, k) => { const at = add(sole(k), base.L, 2 * g(k)); if (move.behind) { const m = add(add(p.neck, chest.F, -6.2), chest.L, 2.4 * g(k)); const low = add(add(hip, pelvis.F, -6.6), pelvis.L, 3 * g(k)); bands.push([h, m], [m, low], [low, add(at, base.F, -2)]); } else tied(h, at, g(k)); }); break;
    case 'bandfootA': case 'bandfootB': tied(palms[0], sole(+(move.prop === 'bandfootB')), 1); break;
    case 'bandfootF': palms.forEach((h, k) => tied(h, sole(0), g(k))); break; // both ends under the front foot
    case 'bandhigh': each(() => spot(18, 52, 92)); break;
    case 'kbround': { // one hand gives it to the other, in front of the body and behind it
      const o = palms.map((h) => dot(sub(h, hip), base.L)); const w = Math.min(1, Math.max(0, 0.5 + (o[0] + o[1]) / 6));
      put('kettle', add(mix(palms[1], palms[0], w), UP, -7.6), UP, 4.4); break;
    }
    case 'bandahead': each((k) => spot(48, 2 * g(k), move.tall ?? 56)); break;
    case 'bandbehind': each((k) => spot(-46, 2 * g(k), move.tall ?? 54)); break;
    case 'bandbehindA': each(() => spot(-46, 2, move.tall ?? 54), [0]); break;
    case 'bandhands': bands.push([palms[0], palms[1]]); break;
    case 'bandabove': each((k) => spot(move.far ?? 24, 2 * g(k), 100)); break;
    case 'bandside': each(() => spot(move.ahead ?? 0, -48, move.tall ?? 54)); break;
    case 'bandsides': each((k) => spot(-14, 47 * g(k), 54)); break;
    case 'bandlow': each((k) => spot(-44, 1.5 * g(k), 4)); break; // between the legs to something behind
    case 'bandankles': bands.push([add(sides[0].ankle, UP, 1.5), add(sides[1].ankle, UP, 1.5), 0.8]); break;
    case 'bandknees': { // a loop around both legs, just above the knees
      const ring = [[0, 1], [1, 1], [1, -1], [0, -1]].map(([k, q]) => { const s = sides[k]; const n = unit(cross(pelvis.L, sub(s.hip, s.knee))); return add(add(mix(s.knee, s.hip, 0.2), n, 3.1 * q), pelvis.L, 2.9 * g(k)); });
      ring.forEach((a, i) => bands.push([a, ring[(i + 1) % 4], 0.8])); break;
    }
    case 'bandfeet': bands.push([sole(0), sole(1)]); break;
    case 'bandseat': bands.push([add(sides[0].ankle, UP, 1), spot(move.box.x - move.box.w / 2 + 2, 6, 3)]); break;
    case 'bandtoes': each((k) => add(add(sides[move.both ? k : 0].ankle, sides[move.both ? k : 0].toe, 5), sides[move.both ? k : 0].top, -2.6)); break;
    case 'bandback': { const at = (k) => add(add(add(p.neck, chest.U, -6), chest.F, -4.6), chest.L, 5 * g(k)); bands.push([at(0), at(1), 0.8]); [0, 1].forEach((k) => bands.push([at(k), add(sides[k].hand, UP, -0.6), 0.8])); break; }
    case 'bandneck': { const at = (k) => add(add(p.neck, chest.L, 4.4 * g(k)), chest.U, 1); [0, 1].forEach((k) => bands.push([at(k), palms[k]], [palms[k], sole(k)])); bands.push([add(at(0), chest.F, -3), add(at(1), chest.F, -3)], [at(0), add(at(0), chest.F, -3)], [at(1), add(at(1), chest.F, -3)]); break; }
    case 'banddog': bands.push([palms[0], sole(1)]); break;
    case 'bandhead': each((k) => spot(-47, 2 * g(k), 2)); break;
    case 'towel': { const way = unit(sub(palms[0], palms[1])); bands.push([add(palms[0], way, 4), add(palms[1], way, -4), 1.25, COLOR.towel]); break; }
    case 'towelfoot': each(() => sole(0)); bands.forEach((b) => b.push(1, COLOR.towel)); break;
    case 'rope': { // a big round that goes over the head and under the feet
      const r = palms[0][2] - 0.6; const side = (k) => palms[0][1] + (palms[1][1] - palms[0][1]) * k;
      const out = [Math.sin(p.spot), 0, Math.cos(p.spot)];
      const line = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return add([mid[0], side(0.5 - Math.cos(a) * 0.5 * (1 + 0.16 * Math.sin(a))), mid[2]], out, Math.sin(a) ** 0.8 * r); });
      line.slice(1).forEach((q, i) => bands.push([line[i], q])); break;
    }
    case 'hoop': { const [c, s] = [Math.cos(p.spot), Math.sin(p.spot)]; put('hoop', add(add(hip, UP, 6), [c * 7, s * 7, 0]), unit([c * 0.2, s * 0.2, 1])); break; }
    default:
  }
  return { solid, bands };
}

// ---------- drawing ----------
const SHADE = `
uniform vec4 uShade[40]; uniform int uShades; uniform vec3 uKey;
float field(vec3 p){ float d=1e3; for(int i=0;i<uShades;i++){ vec4 a=uShade[i*2], b=uShade[i*2+1]; vec3 v=b.xyz-a.xyz; float h=clamp(dot(p-a.xyz,v)/max(dot(v,v),1e-4),0.,1.); d=min(d,length(p-a.xyz-v*h)-mix(a.w,b.w,h)); } return d; }
float corner(vec3 p, vec3 n){ float o=0.; o+=max(0.,1.6-field(p+n*1.6))*.34; o+=max(0.,4.2-field(p+n*4.2))*.13; o+=max(0.,9.-field(p+n*9.))*.045; o+=max(0.,6.-(p.z+n.z*6.))*.028; return clamp(1.-o,.3,1.); }
float sunny(vec3 p){ float r=1., t=1.4; for(int i=0;i<9;i++){ float d=field(p+uKey*t); r=min(r,.5+.5*2.6*d/t); if(r<0.) break; t+=clamp(d,1.6,6.5); } r=clamp(r,0.,1.); return r*r*(3.-2.*r); }`;
const BODY_VERT = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec2 grid;
uniform mat4 uView; uniform vec4 uShape[48]; uniform int uCount;${SHADE}
out vec3 vP; out vec3 vN; out vec2 vS; out float vIn;
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float shape(int i, vec3 p){ vec4 a=uShape[i*4],b=uShape[i*4+1],c=uShape[i*4+2],d=uShape[i*4+3];
  if(d.w>0.){ vec3 v=b.xyz-a.xyz; float h=clamp(dot(p-a.xyz,v)/max(dot(v,v),1e-4),0.,1.); return length(p-a.xyz-v*h)-mix(a.w,b.w,h); }
  vec3 q=p-d.xyz; vec3 u=vec3(dot(q,a.xyz),dot(q,b.xyz),dot(q,c.xyz)); float n=length(u); return n*(n-1.)/(length(u*vec3(a.w,b.w,c.w))+1e-5); }
float map(vec3 p){ float D=shape(0,p); for(int i=1;i<uCount;i++) D=smin(D,shape(i,p),abs(uShape[i*4+3].w)); return D; }
vec4 slope(vec3 p){ const vec2 e=vec2(1.,-1.)*.12; float a=map(p+e.xyy),b=map(p+e.yyx),c=map(p+e.yxy),d=map(p+e.xxx); return vec4(normalize(e.xyy*a+e.yyx*b+e.yxy*c+e.xxx*d),(a+b+c+d)*.25); }
void main(){
  int i=gl_InstanceID; vec4 a=uShape[i*4],b=uShape[i*4+1],c=uShape[i*4+2],d=uShape[i*4+3];
  float th=grid.x*6.2831853; vec3 p;
  if(d.w>0.){ vec3 v=b.xyz-a.xyz; float L=length(v); vec3 x=L>1e-3?v/L:vec3(0,0,1); vec3 s=normalize(cross(x,abs(x.y)<.8?vec3(0,1,0):vec3(1,0,0))), q=cross(x,s);
    float h=clamp((grid.y-.28)/.44,0.,1.); float f=grid.y<.28?grid.y/.28*1.5708:grid.y>.72?1.5708+(grid.y-.72)/.28*1.5708:1.5708;
    p=mix(a.xyz,b.xyz,h)+mix(a.w,b.w,h)*(-cos(f)*x+sin(f)*(cos(th)*s+sin(th)*q)); }
  else { float f=grid.y*3.14159265; vec3 u=vec3(sin(f)*cos(th),cos(f),sin(f)*sin(th)); p=d.xyz+u.x*a.xyz/(a.w*a.w)+u.y*b.xyz/(b.w*b.w)+u.z*c.xyz/(c.w*c.w); }
  vIn=9.; for(int j=0;j<uCount;j++) if(j!=i) vIn=min(vIn,shape(j,p));
  for(int j=0;j<3;j++){ vec4 g=slope(p); p-=g.xyz*g.w; }
  vN=slope(p).xyz; vP=p; vS=vec2(corner(p,vN),sunny(p+vN*.9)); gl_Position=uView*vec4(p,1.);
}`;
const LIGHT = `
uniform vec3 uEye; uniform vec3 uColor; uniform vec4 uKind; // cloth, skin, shine, see-through
vec3 lit(vec3 P, vec3 N, vec2 S, vec3 color){
  vec3 V=normalize(uEye-P), K=normalize(vec3(-2.6,-1.9,3.7)), A=normalize(vec3(3.4,-2.6,1.7)), B=normalize(vec3(.6,3.6,2.1)); float ao=S.x;
  float soft=.22+uKind.y*.16; float k=clamp((dot(N,K)+soft)/(1.+soft),0.,1.)*mix(.2,1.,S.y); float a=clamp((dot(N,A)+.35)/1.35,0.,1.); float b=clamp((dot(N,B)+.2)/1.2,0.,1.);
  vec3 sky=mix(vec3(.40,.38,.42),vec3(.92,.95,1.),N.z*.5+.5);
  vec3 l=vec3(1.,.965,.91)*k*1.02+vec3(.90,.94,1.)*a*.26*ao+vec3(1.,.95,.88)*b*.30*ao+sky*.60*ao;
  vec3 c=color*l; c+=uKind.y*color*vec3(.32,.05,.0)*pow(1.-clamp(dot(N,K)*.5+.5,0.,1.),1.4)*.55; // light that glows through skin
  float rough=mix(.5,.3,uKind.z); vec3 H=normalize(K+V); float nh=max(dot(N,H),0.); float r2=rough*rough; r2*=r2; float den=nh*nh*(r2-1.)+1.; float spec=r2/(3.14159*den*den);
  float fres=.04+.96*pow(1.-max(dot(N,V),0.),5.);
  c+=vec3(1.,.97,.92)*spec*.045*mix(.25,1.,S.y)*(1.-uKind.x*.75)*(1.+uKind.z*1.6); c+=sky*fres*(.16+.3*uKind.z)*ao; c+=uKind.x*(color*.7+.05)*pow(1.-max(dot(N,V),0.),2.6)*.42*ao;
  return c; }
vec3 screen(vec3 c){ float x=min(c.r,min(c.g,c.b)); float o=(x<.08?x-6.25*x*x:.04)*.4; c-=o; float p=max(c.r,max(c.g,c.b)); if(p>.76){ float n=1.-.0576/(p+.24-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); c=mix(c,vec3(n),g); } return mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(1./2.4))-.055,step(.0031308,c)); }`;
const BODY_FRAG = `#version 300 es
precision highp float; in vec3 vP; in vec3 vN; in vec2 vS; in float vIn; uniform vec4 uCut; uniform vec3 uUnder; uniform vec4 uBlush[2]; uniform vec3 uRed; uniform float uGlow; out vec4 o;${LIGHT}
void main(){ if(vIn<-1.1) discard; vec3 N=normalize(vN); vec3 c=uColor; for(int i=0;i<2;i++) if(uBlush[i].w>0.){ vec3 q=vP-uBlush[i].xyz; c=mix(c,uRed,.34*exp(-dot(q,q)/(uBlush[i].w*uBlush[i].w))); } if(uCut.w<900.){ float e=dot(vP,uCut.xyz)-uCut.w; e/=fwidth(e)*1.5+1e-5; if(e>.5) discard; if(gl_FrontFacing) N=-N; c=mix(c,uUnder,smoothstep(-.5,.5,e)); } o=vec4(mix(screen(lit(vP,N,vS,c)),vec3(1.),uGlow),1.); }`;
const SOLID_VERT = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec3 tint;
uniform mat4 uView; uniform vec4 uPlace; uniform vec3 uAxis; uniform vec3 uSide;${SHADE} out vec3 vP; out vec3 vN; out vec2 vS; out vec3 vT;
void main(){ vec3 z=normalize(uAxis), x=normalize(cross(dot(uSide,uSide)>.5?uSide:abs(z.y)<.8?vec3(0,1,0):vec3(1,0,0),z)), y=cross(z,x); vec3 p=(x*pos.x+y*pos.y+z*pos.z)*uPlace.w+uPlace.xyz, n=x*nor.x+y*nor.y+z*nor.z;
  vP=p; vN=n; vT=tint; vS=vec2(1.,1.); if(uShades>0) vS=vec2(mix(corner(p,n),1.,.35),sunny(p+n*.9)); gl_Position=uView*vec4(p,1.); }`;
const SOLID_FRAG = `#version 300 es
precision highp float; in vec3 vP; in vec3 vN; in vec2 vS; in vec3 vT; out vec4 o;${LIGHT}
void main(){ vec3 c=screen(lit(vP,normalize(vN),vS,vT)); float a=1.-uKind.w; o=vec4(c*a,a); }`;
const FLOOR_VERT = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec2 grid; uniform mat4 uView; uniform float uDark; uniform vec4 uBox; uniform float uBoxTall;${SHADE} out float vA; out vec3 vAt;
float block(vec3 p){ if(uBoxTall<=0.) return 1e3; vec3 q=abs(p-vec3(uBox.xy,uBoxTall*.5))-vec3(uBox.zw,uBoxTall*.5); return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
void main(){ vec3 p=vec3((grid.x-.5)*136.,(grid.y-.5)*92.,0.);
  float r=1.,t=1.2; for(int i=0;i<12;i++){ vec3 q=p+uKey*t; float d=min(field(q),block(q)); r=min(r,.5+.5*2.2*d/t); if(r<0.) break; t+=clamp(d,1.6,7.); } r=clamp(r,0.,1.); r=r*r*(3.-2.*r);
  float near=0.; near+=max(0.,1.4-min(field(p+vec3(0,0,1.4)),block(p+vec3(0,0,1.4))))*.30; near+=max(0.,4.-min(field(p+vec3(0,0,4)),block(p+vec3(0,0,4))))*.10; near+=max(0.,10.-min(field(p+vec3(0,0,10)),block(p+vec3(0,0,10))))*.026;
  vec2 c=(grid-.5)*2.; float edge=smoothstep(1.,.55,length(c)); float far=1.-smoothstep(3.,25.,min(field(p),block(p))); vA=clamp((1.-r)*.24*far+clamp(near,0.,1.)*.42,0.,.62)*edge*uDark; gl_Position=uView*vec4(p,1.); vAt=gl_Position.xyw; }`;
const FLOOR_FRAG = `#version 300 es
precision highp float; in float vA; in vec3 vAt; out vec4 o; void main(){ vec2 e=abs(vAt.xy/vAt.z); float a=vA*(1.-smoothstep(.78,1.,max(e.x,e.y))); o=vec4(vec3(.07,.06,.16)*a,a); }`; // the shadow ends softly at the edge of the picture

const linear = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

// Nets for the things a person holds. Each point has a place, a direction and a colour.
function lathe(profile, color, round = 40) {
  const pos = []; const nor = []; const tint = []; const at = [];
  const tone = linear(color);
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, z0] = profile[k]; const [r1, z1] = profile[k + 1];
    const n = unit([z1 - z0, 0, r0 - r1]);
    const base = pos.length / 3;
    for (let i = 0; i <= round; i++) {
      const a = (i / round) * TAU; const [c, s] = [Math.cos(a), Math.sin(a)];
      pos.push(r0 * c, r0 * s, z0, r1 * c, r1 * s, z1); nor.push(n[0] * c, n[0] * s, n[2], n[0] * c, n[0] * s, n[2]); tint.push(...tone, ...tone);
      if (i < round) at.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
    }
  }
  return { pos, nor, tint, at };
}
const disc = (r, z, w, b = 0.5) => { const p = [[0, z - w / 2], [r - b, z - w / 2]]; for (let i = 0; i <= 4; i++) { const a = (i / 4) * (Math.PI / 2); p.push([r - b + Math.sin(a) * b, z - w / 2 + b - Math.cos(a) * b]); } for (let i = 0; i <= 4; i++) { const a = (i / 4) * (Math.PI / 2); p.push([r - b + Math.cos(a) * b, z + w / 2 - b + Math.sin(a) * b]); } p.push([0, z + w / 2]); return p; };
function join(...nets) {
  const out = { pos: [], nor: [], tint: [], at: [] };
  for (const n of nets) { const base = out.pos.length / 3; out.pos.push(...n.pos); out.nor.push(...n.nor); out.tint.push(...n.tint); out.at.push(...n.at.map((i) => i + base)); }
  return out;
}
function tube(points, r, color, round = 14) {
  const pos = []; const nor = []; const tint = []; const at = []; const tone = linear(color);
  points.forEach((p, k) => {
    const d = unit(sub(points[Math.min(points.length - 1, k + 1)], points[Math.max(0, k - 1)]));
    const x = unit(cross(d, [0, 1, 0])); const y = cross(d, x);
    for (let i = 0; i <= round; i++) { const a = (i / round) * TAU; const n = add(mul(x, Math.cos(a)), y, Math.sin(a)); pos.push(...add(p, n, r)); nor.push(...n); tint.push(...tone); if (k < points.length - 1 && i < round) { const q = k * (round + 1) + i; at.push(q, q + 1, q + round + 1, q + 1, q + round + 2, q + round + 1); } }
  });
  return { pos, nor, tint, at };
}
const curve = (points, steps = 6) => { const P = [points[0], ...points, points.at(-1)]; const out = []; for (let i = 1; i < P.length - 2; i++) for (let s = 0; s < steps; s++) { const t = s / steps; out.push([0, 1, 2].map((k) => 0.5 * (2 * P[i][k] + (P[i + 1][k] - P[i - 1][k]) * t + (2 * P[i - 1][k] - 5 * P[i][k] + 4 * P[i + 1][k] - P[i + 2][k]) * t * t + (3 * P[i][k] - P[i - 1][k] - 3 * P[i + 1][k] + P[i + 2][k]) * t ** 3))); } out.push(points.at(-1)); return out; };
// A box with soft edges. Every side is a net, so shade can fall softly on it.
function block(w, d, tall, r, color, cells = 1) {
  const pos = []; const nor = []; const tint = []; const at = []; const tone = linear(color); const half = [w / 2, d / 2, tall / 2];
  for (let axis = 0; axis < 3; axis++) for (const g of [1, -1]) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    const line = (n) => { const h = half[n]; const inner = Math.max(0, h - r); const many = Math.max(1, Math.round((inner * 2) / 4) * cells); const out = [-h, -h + r * 0.3, -h + r * 0.65]; for (let i = 0; i <= many; i++) out.push(-inner + (i / many) * inner * 2); out.push(h - r * 0.65, h - r * 0.3, h); return out; };
    const [lu, lv] = [line(u), line(v)]; const base = pos.length / 3;
    for (const a of lu) for (const b of lv) {
      const p = [0, 0, 0]; p[axis] = half[axis] * g; p[u] = a; p[v] = b;
      const core = p.map((x, n) => Math.max(-half[n] + r, Math.min(half[n] - r, x))); const n = unit(sub(p, core));
      pos.push(...add(core, n, r)); nor.push(...n); tint.push(...tone);
    }
    for (let i = 0; i < lu.length - 1; i++) for (let j = 0; j < lv.length - 1; j++) { const q = base + i * lv.length + j; at.push(...(g > 0 ? [q, q + lv.length, q + 1, q + 1, q + lv.length, q + lv.length + 1] : [q, q + 1, q + lv.length, q + 1, q + lv.length + 1, q + lv.length])); }
  }
  return { pos, nor, tint, at };
}
const MESH = {
  dumbbell: (metal) => join(lathe([[0.75, -4], [0.75, 4]], COLOR.grip, 20), ...[-1, 1].flatMap((g) => [lathe(disc(3.1, 4.3 * g, 2.3), metal), lathe(disc(2.5, 6.1 * g, 1.5), metal)])),
  kettle: (metal) => join(lathe(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return [4.7 * Math.sin(a), -4.5 * Math.cos(a)]; }), metal), tube(curve([[-3.2, 0, 2.2], [-3.4, 0, 6.2], [-1.6, 0, 8.1], [1.6, 0, 8.1], [3.4, 0, 6.2], [3.2, 0, 2.2]]), 0.85, metal)),
  bottle: () => join(lathe([[0, -5], [1.8, -5], [2.2, -4.4], [2.2, 3.4], [1.9, 4.6], [1.1, 5.6]], COLOR.bottle, 28), lathe([[1.25, 5.4], [1.25, 7.2], [0, 7.3]], COLOR.cap, 24)),
  hoop: () => lathe(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [18.5 + 0.95 * Math.cos(a), 0.95 * Math.sin(a)]; }), COLOR.hoop, 64),
  bag: () => join(block(13, 7, 13, 1.6, COLOR.bag), tube(curve([[-3, 0, 6], [-2.2, 0, 9.2], [2.2, 0, 9.2], [3, 0, 6]]), 0.7, COLOR.strap)),
  books: () => { const one = (y, color) => { const m = block(10, 1.5, 13, 0.4, color); for (let i = 1; i < m.pos.length; i += 3) m.pos[i] += y; return m; }; return join(one(-0.8, COLOR.bottle), one(0.8, COLOR.hoop)); },
};

let gl = null; let shared = null; let tools = null; let failed = false;
function setup() {
  if (gl && !gl.isContextLost()) return true;
  if (failed) return false;
  shared = document.createElement('canvas');
  gl = shared.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) { failed = true; return false; }
  const build = (vert, frag) => {
    const p = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    return { p, u };
  };
  const grid = (nx, ny) => {
    const pos = []; const at = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos.push(i / nx, j / ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; at.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(at), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { vao, count: at.length };
  };
  try { tools = { body: build(BODY_VERT, BODY_FRAG), solid: build(SOLID_VERT, SOLID_FRAG), floor: build(FLOOR_VERT, FLOOR_FRAG), net: [grid(16, 22), grid(26, 34)], ground: [grid(72, 48), grid(124, 84)], nets: new Map() }; } catch (error) { failed = true; gl = null; console.warn('3D is off:', error.message); return false; }
  return true;
}
function net(name, make) {
  if (tools.nets.has(name)) return tools.nets.get(name);
  const m = make();
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [m.pos, m.nor, m.tint].forEach((list, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.at), gl.STATIC_DRAW); gl.bindVertexArray(null);
  const made = { vao, count: m.at.length }; tools.nets.set(name, made); return made;
}

const DIST = 333; const LIFT = 14;
const eyeAt = (yaw, look) => { const [y, e] = [(yaw * Math.PI) / 180, (LIFT * Math.PI) / 180]; return add(look, [Math.sin(y) * Math.cos(e) * DIST, -Math.cos(y) * Math.cos(e) * DIST, Math.sin(e) * DIST]); };
function frameOf(yaw) { const back = unit(eyeAt(yaw, [0, 0, 0])); const right = unit(cross(UP, back)); return { back, right, up: cross(back, right) }; }
export const yawOf = (move) => (move.front ? move.face ?? 22 : move.yaw ?? 30);
const isLow = (move) => move.mat ?? (!move.box && !move.wall && (move.flow || [move.a, move.b]).every((_, i) => bones(move, i).hip[2] < 27));

// How big the picture must be, so the whole movement stays inside. Things that are nearer look bigger, so that is counted too.
const framed = new Map();
function framing(move) {
  if (framed.has(move)) return framed.get(move);
  const { right, up, back } = frameOf(yawOf(move));
  const spots = [];
  const see = (p, r) => spots.push([dot(p, right), dot(p, up), DIST / (DIST - dot(p, back)), r]);
  for (const t of (move.flow || [0]).flatMap((_, i) => [0, 0.25, 0.5, 0.75, 1].map((k) => i + k * 0.999))) {
    const p = skeleton(move, t);
    see(add(p.head, p.face.U, 1.8), 9.4); p.sides.forEach((q) => see(add(q.hand, q.d, 3), 2.6)); see(p.hip, 5); p.sides.forEach((s) => { see(s.knee, 3.5); see(s.elbow, 2.5); see(add(s.ankle, s.toe, 4), 3.4); });
    if (move.prop === 'rope') for (const way of [1, -1]) gearOf(skeleton(move, t, way)).bands.forEach(([q]) => see(q, 0.7));
    for (const g of gearOf(p).solid) see(g.at, { dumbbell: 5.5, kettle: 5, bottle: 6, bag: 7, books: 7, hoop: 19 }[g.mesh] + (g.mesh === 'dumbbell' && g.axis[2] > 0.5 ? 3 : 0));
  }
  if (isLow(move)) for (const x of [-48, 48]) for (const y of [-13, 13]) see([x, y, 0], 0.5);
  if (move.box) { const { x, w, h } = move.box; for (const q of [x - w / 2, x + w / 2]) for (const d of [-10, 10]) for (const z of [0, h]) see([q, d, z], 1); }
  if (move.wall) for (const d of [-12, 12]) for (const z of [0, 84]) see([move.wall, d, z], 1);
  let [cx, cy, box] = [0, 40, null];
  for (let n = 0; n < 4; n++) {
    box = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y, k, r] of spots) { const [a, b] = [cx + (x - cx) * k, cy + (y - cy) * k]; box = [Math.min(box[0], a - r), Math.min(box[1], b - r), Math.max(box[2], a + r), Math.max(box[3], b + r)]; }
    cx = (box[0] + box[2]) / 2; cy = (box[1] + box[3]) / 2;
  }
  const out = { x: cx, y: cy - 0.8, w: box[2] - box[0] + 3, h: box[3] - box[1] + 4.6 };
  framed.set(move, out);
  return out;
}

function viewMatrix(yaw, frame, wide, tall) {
  const { back, right, up } = frameOf(yaw);
  const look = add(mul(right, frame.x), up, frame.y);
  const eye = add(look, back, DIST);
  const size = Math.max(frame.h, frame.w * (tall / wide), 58); // units from top to bottom
  const f = (2 * DIST) / size; const aspect = wide / tall; const [n, r] = [120, 620];
  const V = [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1];
  const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0];
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) out[c * 4 + q] = [0, 1, 2, 3].reduce((sum, k) => sum + P[k * 4 + q] * V[c * 4 + k], 0);
  return { matrix: out, eye };
}

// Draws one moment of an exercise and puts it on a normal canvas.
export function draw(canvas, move, t, { way = 1, yaw = yawOf(move), sex = 'f', dark = false, quality = 1 } = {}) {
  if (!setup()) return flat(canvas, skeleton(move, t, way, sex), yaw, dark);
  const { width: W, height: H } = canvas;
  if (!W || !H) return true;
  if (shared.width < W || shared.height < H) { shared.width = Math.max(shared.width, W); shared.height = Math.max(shared.height, H); }
  const p = skeleton(move, t, way, sex);
  p.gear = gearOf(p);
  const colors = { ...COLOR, ...(({ top, legs, hair }) => ({ top, legs, hair }))(p.B) };
  if (dark) colors.legs = sex === 'm' ? '#5a648f' : '#5d64c4';
  const { matrix, eye } = viewMatrix(yaw, framing(move), W, H);
  const shade = new Float32Array(160); const cones = shadeShapes(p).slice(0, 20); // the shader has room for 20
  cones.forEach(([a, ra, b, rb], i) => shade.set([...a, ra, ...b, rb], i * 8));
  const key = unit([-2.6, -1.9, 3.7]);
  const low = isLow(move);
  gl.viewport(0, shared.height - H, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, shared.height - H, W, H);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const use = ({ p: program, u }) => { gl.useProgram(program); gl.uniformMatrix4fv(u.uView, false, matrix); if (u.uShade) gl.uniform4fv(u.uShade, shade); if (u.uShades) gl.uniform1i(u.uShades, cones.length); if (u.uKey) gl.uniform3fv(u.uKey, key); if (u.uEye) gl.uniform3fv(u.uEye, eye); return u; };

  let u = use(tools.floor);
  gl.enable(gl.BLEND); gl.depthMask(false);
  gl.uniform1f(u.uDark, dark ? 1.5 : 1);
  if (move.box) { const { x, w, h } = move.box; gl.uniform4f(u.uBox, x, 0, w / 2, 10); gl.uniform1f(u.uBoxTall, h); } else gl.uniform1f(u.uBoxTall, 0);
  const fine = quality && H > 260 ? 1 : 0;
  gl.bindVertexArray(tools.ground[fine].vao); gl.drawElements(gl.TRIANGLES, tools.ground[fine].count, gl.UNSIGNED_SHORT, 0);
  gl.disable(gl.BLEND); gl.depthMask(true);

  u = use(tools.body);
  gl.bindVertexArray(tools.net[fine].vao);
  const packed = new Float32Array(192); gl.uniform3fv(u.uRed, linear(colors.blush));
  const paint = ({ color, shapes, cloth = 0, skin = 0, shine = 0, cut, blush, glow = 0 }) => {
    gl.uniform4fv(u.uBlush, blush ? blush.flat() : [0, 0, 0, 0, 0, 0, 0, 0]); gl.uniform1f(u.uGlow, glow);
    shapes.forEach((s, i) => packed.set(s, i * 16));
    gl.uniform4fv(u.uShape, packed); gl.uniform1i(u.uCount, shapes.length); gl.uniform3fv(u.uColor, linear(color)); gl.uniform4f(u.uKind, cloth, skin, shine, 0); gl.uniform4fv(u.uCut, cut || [0, 0, 0, 999]); if (cut) gl.uniform3fv(u.uUnder, linear(colors.skin));
    gl.drawElementsInstanced(gl.TRIANGLES, tools.net[fine].count, gl.UNSIGNED_SHORT, 0, shapes.length);
  };
  parts(p, colors, fine).forEach(paint);
  p.gear.bands.forEach(([a, b, r = 0.62, color = colors.rubber]) => paint({ color, shapes: [cone(a, r, b, r, 0.5)] }));

  u = use(tools.solid);
  const thing = (m, at, axis = UP, size = 1, shine = 1, clear = 0, side = [0, 0, 0]) => { gl.uniform4f(u.uPlace, ...at, size); gl.uniform3fv(u.uAxis, axis); gl.uniform3fv(u.uSide, side); gl.uniform4f(u.uKind, 0, 0, shine, clear); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0); };
  const metal = dark ? '#717a92' : COLOR.metal;
  p.gear.solid.forEach((g) => thing(net(g.mesh + metal, () => MESH[g.mesh](metal)), g.at, g.axis, g.size, 1, 0, g.side));
  if (low) thing(net('mat', () => block(96, 27, 1.1, 0.5, COLOR.mat, 2)), [0, 0, -0.55], UP, 1, 0);
  if (move.box) { const { x, w, h } = move.box; thing(net(`box${w}x${h}`, () => block(w, 20, h, 1.8, COLOR.box)), [x, 0, h / 2], UP, 1, 0.2); }
  if (move.wall) { gl.enable(gl.BLEND); gl.depthMask(false); thing(net('wall', () => block(2.4, 40, 86, 1, COLOR.box)), [move.wall + (move.wall > 0 ? 1.2 : -1.2), 0, 43], UP, 1, 0, 0.45); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
  const pen = canvas.getContext('2d');
  pen.clearRect(0, 0, W, H); pen.drawImage(shared, 0, 0, W, H, 0, 0, W, H);
  return true;
}
export const canDraw = () => setup();

// The same person with thick lines, for a device that cannot draw in 3D
function flat(canvas, p, yaw, dark) {
  const { width: W, height: H } = canvas;
  const pen = canvas.getContext('2d');
  const { right, up, back } = frameOf(yaw);
  const f = framing(p.move);
  const k = H / Math.max(f.h, f.w * (H / W), 58);
  const on = (q) => [W / 2 + (dot(q, right) - f.x) * k, H / 2 - (dot(q, up) - f.y) * k];
  const list = [];
  const line = (color, wide, ...points) => list.push({ far: Math.max(...points.map((q) => dot(q, back))), color, wide, points });
  const { sides, hip, waist, neck, head, chest: { U }, B } = p;
  if (isLow(p.move)) line(COLOR.mat, 2, [-46, 0, 0], [46, 0, 0]);
  if (p.move.box) { const { x, w, h } = p.move.box; const z = Math.min(h, w) / 2; line(COLOR.box, z * 2, [x - w / 2 + z, 0, z], [x + w / 2 - z, 0, z]); }
  line(B.top, 13, add(neck, U, -5), waist, mix(hip, waist, 0.5));
  line(COLOR.skin, 4.6, neck, head);
  line(COLOR.skin, 11.5, head, add(head, UP, 0.1));
  line(B.hair, 10.5, add(head, U, 2.6), add(head, U, 2.7));
  for (const s of sides) { line(dark ? '#5d64c4' : B.legs, 7.4, s.hip, s.knee, s.ankle); line(COLOR.shoe, 4, s.ankle, add(s.ankle, s.toe, 6)); line(COLOR.skin, 4.4, s.shoulder, s.elbow, s.hand); line(B.top, 6.4, s.shoulder, mix(s.shoulder, s.elbow, 0.4)); }
  const gear = gearOf(p);
  for (const [a, b, r = 0.6, color = COLOR.rubber] of gear.bands) line(color, r * 2, a, b);
  for (const g of gear.solid) line({ bottle: COLOR.bottle, bag: COLOR.bag, books: COLOR.bottle }[g.mesh] || (dark ? '#717a92' : COLOR.metal), g.mesh === 'bag' ? 12 : g.mesh === 'kettle' ? 9 : 5, add(g.at, g.axis, -4), add(g.at, g.axis, 4));
  pen.clearRect(0, 0, W, H); pen.lineCap = pen.lineJoin = 'round';
  for (const { color, wide, points } of list.sort((a, b) => a.far - b.far)) { pen.strokeStyle = color; pen.lineWidth = wide * k; pen.beginPath(); points.forEach((q, i) => pen[i ? 'lineTo' : 'moveTo'](...on(q))); pen.stroke(); }
  return true;
}

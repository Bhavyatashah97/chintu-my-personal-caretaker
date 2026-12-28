// The 3D person who shows each exercise, drawn live on the graphics chip.
// The body is made of soft shapes (round cones and eggs). Each shape is a small net of points that is
// pulled onto the melted surface of its neighbours, so joints stay smooth in every pose.
import { between, solve } from './poses.js';

const GROUND = 95.2; // where the soles are in the pose drawings
const TAU = Math.PI * 2;
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const num = (a, b, t) => a + (b - a) * t;
const ease = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
const turnBy = (v, axis, deg) => { const r = (deg * Math.PI) / 180; const c = Math.cos(r); return add(add(mul(v, c), cross(axis, v), Math.sin(r)), axis, dot(axis, v) * (1 - c)); };
const UP = [0, 0, 1];

// Half shoulder and hip width, and how full the body parts are.
const BODY = {
  f: { shoulder: 6.6, hip: 3.7, chest: [6.9, 7.2, 4.9], waist: [5.3, 6.4, 4.1], belly: [6.35, 4.2, 5], pelvis: [6.2, 5.2, 4.9], arm: 1, leg: 1, neck: 1, top: '#ff6a4d', legs: '#3f4486', hair: '#2a1b17' },
  m: { shoulder: 7.7, hip: 3.6, chest: [8, 7.6, 5.4], waist: [6.2, 6.6, 4.5], belly: [6.3, 4.4, 4.9], pelvis: [6, 5.2, 4.8], arm: 1.18, leg: 1.06, neck: 1.22, top: '#1fa7a0', legs: '#2f3550', hair: '#211815' },
};
const COLOR = { skin: '#c98a62', eye: '#241a17', lip: '#b3604c', shoe: '#ffffff', sole: '#ff6a4d', mat: '#8f7bff', metal: '#30343f', grip: '#c9cfd8', rubber: '#7c5cff', box: '#efe9e1', bag: '#ffb648', strap: '#8a5a2c', hoop: '#ff4f9a', bottle: '#4fbdf5', cap: '#ffffff' };

// The middle joint between a and b. `bend` is the way it should point.
function reach(a, b, l1, l2, bend) {
  const d = sub(b, a);
  const L = len(d) || 1e-6;
  const u = mul(d, 1 / L);
  const D = Math.min(L, l1 + l2 - 0.05);
  const along = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const n = sub(bend, mul(u, dot(bend, u)));
  return [add(add(a, u, along), len(n) > 1e-6 ? unit(n) : UP, off), add(a, u, D)];
}

// Where every joint is, for one moment of an exercise.
export function skeleton(move, t, way = 1, sex = 'f') {
  const B = BODY[sex];
  const s = solve(move, t, way);
  const at = (p, y = 0) => [p[0] - 50, p[2] ?? y, GROUND - p[1]];
  const hip = at(s.hip);
  const neck = at(s.neck);
  const U = unit(sub(neck, hip));
  let F = move.front ? [0, -1, 0] : [U[2], 0, -U[0]];
  let L = move.front ? unit(cross(F, U)) : [0, -1, 0];
  if (move.front && L[0] > 0) L = mul(L, -1);
  if (move.roll) { F = turnBy(F, U, move.roll); L = turnBy(L, U, move.roll); }
  const now = between(move, t);
  const turned = move.turn ? num(move.turn[0], move.turn[1], t) : num(now.a.turn || 0, now.b.turn || 0, now.t);
  const FS = turned ? turnBy(F, U, turned) : F; // the chest and arms can turn, the hips stay
  const LS = turned ? turnBy(L, U, turned) : L;
  const gaze = move.look ? num(move.look[0], move.look[1], t) : 0; // the head can look to a side, the chest stays
  const [FH, side] = gaze ? [turnBy(FS, U, gaze), turnBy(LS, U, gaze)] : [FS, LS];
  const bow = move.bow ? num(move.bow[0], move.bow[1], t) : 0; // the head bends to one side
  const [UH, LH] = bow ? [turnBy(U, FH, bow), turnBy(side, FH, bow)] : [U, side];
  const lifted = (move.shrug || 0) * (1 - t); // shoulders up to the ears
  const spin = (p) => (turned && !move.front ? add(hip, turnBy(sub(p, hip), U, turned)) : p);
  const one = ['db1', 'kb', 'bottle'].includes(move.prop) && !move.front;
  const over = num(now.a.prone ? 1 : 0, now.b.prone ? 1 : 0, now.t); // how far the feet have rolled onto their backs
  const round = move.round ? 2 * Math.sqrt(Math.max(0, t * (1 - t))) * way * move.round : 0; // hands that go around the body
  const sides = [0, 1].map((k) => {
    const g = k ? -1 : 1;
    const shoulder = add(add(neck, U, -2.2 + lifted), LS, B.shoulder * g);
    const hipJoint = add(hip, L, B.hip * g);
    const [a, l] = [s.arms[k], s.legs[k]];
    let elbow; let hand; let knee; let ankle; let toe = null;
    if (move.front) {
      const free = ease(9, 12, Math.abs(s.arms[0].end[0] - s.arms[1].end[0])); // hands that meet come to the front
      hand = add(at(a.end, num(-3.2, -0.6, free)), LS, B.shoulder * 0.72 * g * free);
      hand[1] -= round;
      [elbow, hand] = reach(shoulder, hand, 12.6, 12.8, add(mul(LS, g), [0, 0.25, -0.35]));
      ankle = add(at(l.end), L, B.hip * 0.55 * g);
      ankle[2] = Math.max(ankle[2], 3.4);
      [knee, ankle] = reach(hipJoint, ankle, 17.6, 17.6, add(mul(L, g * (move.open ? 2.2 : 0.55)), [0, -1, 0]));
      toe = unit([L[0] * g * (move.open ? 1.1 : 0.38), -0.92, 0]);
    } else {
      const wide = one ? 1.6 : B.shoulder * 0.95;
      hand = add(at(a.end), L, a.end[2] === undefined ? wide * g : 0);
      hand[1] -= round;
      const middle = add(at(a.mid), L, B.shoulder * 1.12 * g);
      let bend = sub(middle, mix(shoulder, hand, 0.5));
      if (len(bend) < 0.8) bend = add(add(mul(F, -0.6), U, -0.4), L, g * 0.3);
      bend = add(bend, L, g * 0.25 * len(bend));
      if (move.roll) bend = k ? [0, 0.3, -1] : L;
      [elbow, hand] = reach(shoulder, spin(hand), 12.6, 12.8, turned ? turnBy(bend, U, turned) : bend);
      ankle = add(at(l.end), L, l.end[2] === undefined ? B.hip * g : 0);
      ankle[2] = Math.max(ankle[2], 3.2);
      bend = sub(add(at(l.mid), L, B.hip * 1.2 * g), mix(hipJoint, ankle, 0.5));
      if (l.end[2] !== undefined) bend = add(bend, [0, l.end[2], 0], 0.6);
      [knee, ankle] = reach(hipJoint, ankle, 17.6, 17.6, len(bend) < 0.8 ? F : bend);
    }
    return { g, shoulder, elbow, hand, hip: hipJoint, knee, ankle, ...foot(move, F, knee, ankle, toe, over, k) };
  });
  const palms = sides.map((x) => add(x.hand, unit(sub(x.hand, x.elbow)), 1.6));
  // Where a rope or hoop is in its round
  const spot = move.prop === 'rope' || move.prop === 'hoop' ? Math.acos(Math.max(-1, Math.min(1, 1 - 2 * t))) * way : 0;
  return { move, B, hip, neck, head: bow ? add(neck, UH, len(sub(at(s.head), neck))) : at(s.head), U, UH, F, L, FS, LS, FH, LH, sides, palms, spot, lifted, wrists: move.flex ? move.flex.map((deg) => deg * num(0.35, 1, t)) : null };
}

// Which way a foot points. It lies flat on the floor, and its toes never go through it.
function foot(move, F, knee, ankle, toe, over = 0, k = 0) {
  if (toe) return { toe, top: UP };
  const shin = unit(sub(knee, ankle));
  if ((move.kneel === 'b' ? k : move.kneel) && ankle[2] < 9) return { toe: [-1, 0, 0], top: [0, 0, -1] };
  if (move.tip) { const down = Math.max(-0.9, Math.min(0, (3.2 - ankle[2]) / 7.2)); const t = [Math.sqrt(1 - down * down), 0, down]; return { toe: t, top: [-down, 0, t[0]] }; } // heels up, the toes stay on the floor
  if (move.heel && ankle[2] > 9) return { toe: [shin[2], 0, -shin[0]], top: shin }; // the lower leg points back and up, the toes follow it
  if (move.up) F = UP; // legs lie on the floor, the toes look up
  let t = unit(sub(F, mul(shin, dot(F, shin))));
  const ahead = move.prone ? -Math.sign(shin[0] || 1) : 1;
  const flat = ease(9, 4.4, ankle[2]) * ease(0.35, 0.6, Math.abs(shin[2]));
  t = unit(mix(t, [ahead, 0, 0], move.toes ? 0 : flat));
  if (over) { const a = Math.PI * (0.5 + over * 0.5); t = [Math.cos(a), 0, -Math.sin(a)]; }
  const low = Math.max(-0.96, (2.4 - ankle[2]) / 7.2); // the tip stays above the floor
  if (t[2] < low) { const h = Math.hypot(t[0], t[1]); const wide = Math.sqrt(1 - low * low); t = h > 0.3 ? [(t[0] / h) * wide, (t[1] / h) * wide, low] : [ahead * wide, 0, low]; }
  const side = unit(cross(t, Math.abs(t[2]) > 0.9 ? shin : mix(UP, shin, 0.3)));
  const top = cross(side, t);
  return { toe: t, top: top };
}

// The shapes of each body part: cones [a, ra, b, rb, blend] and eggs [middle, axes, radii, blend].
const cone = (a, ra, b, rb, k = 1) => [...a, ra, ...b, rb, 0, 0, 0, 0, 0, 0, 0, k];
const egg = (c, [x, y, z], [rx, ry, rz], k = 1) => [...mul(x, 1 / rx), 1 / rx, ...mul(y, 1 / ry), 1 / ry, ...mul(z, 1 / rz), 1 / rz, ...c, -k];

function parts(p, colors) {
  const { B, hip, neck, U, UH, F, L, FS, LS, FH, LH, sides } = p;
  const out = [];
  const put = (color, shapes, more = {}) => out.push({ color, shapes, ...more });
  const axes = [L, U, F];
  const turned = [LS, U, FS];
  const hipShapes = [egg(add(hip, U, 1.2), axes, B.pelvis, 2.2), egg(add(add(hip, F, -1.7), L, 2.6), axes, [3.6, 4.1, 3.9], 2.4), egg(add(add(hip, F, -1.7), L, -2.6), axes, [3.6, 4.1, 3.9], 2.4)];
  for (const s of sides) put(colors.legs, [...hipShapes, cone(s.hip, 4.5 * B.leg, s.knee, 3.05 * B.leg, 2.4), cone(s.knee, 3.05 * B.leg, s.ankle, 1.95 * B.leg, 1.2), cone(add(mix(s.knee, s.ankle, 0.3), F, -0.5), 2.75 * B.leg, add(mix(s.knee, s.ankle, 0.3), F, -0.5), 2.75 * B.leg, 2)], { cloth: 1 });
  put(colors.top, [egg(add(add(hip, U, 16.8), FS, 0.5), turned, B.chest, 3), egg(add(add(hip, U, 8.4), F, 0.2), [unit(add(L, LS)), U, unit(add(F, FS))], B.waist, 3), egg(add(hip, U, 3.4), axes, B.belly, 3), egg(add(neck, U, -2.4 + p.lifted * 0.75), turned, [B.shoulder, 2.7 * B.arm, 3 * B.arm], 2.6),
    ...sides.map((s) => cone(s.shoulder, 3.45 * B.arm, mix(s.shoulder, s.elbow, 0.42), 3.2 * B.arm, 2.4))], { cloth: 1 });
  for (const [k, s] of sides.entries()) {
    const arm = unit(sub(s.hand, s.elbow));
    const d = p.wrists?.[k] ? turnBy(arm, LS, p.wrists[k]) : arm; // a hand can bend at the wrist
    const flat = unit(cross(d, Math.abs(dot(d, LS)) > 0.9 ? FS : LS));
    put(colors.skin, [cone(s.shoulder, 2.75 * B.arm, s.elbow, 2.15 * B.arm, 1.1), cone(s.elbow, 2.2 * B.arm, s.hand, 1.5 * B.arm, 1.1), egg(add(s.hand, d, 1.5), [d, flat, cross(d, flat)], [2.9, 2, 1.7], 1.3)], { skin: 1 });
  }
  const facing = [LH, UH, FH];
  const h = add(add(p.head, UH, 0.4), FH, 0.6);
  put(colors.skin, [egg(h, facing, [5, 6.1, 5.4], 1.6), cone(add(neck, U, -1.4), 2.25 * B.neck, add(h, UH, -3), 2.15 * B.neck, 1.6), egg(add(add(h, UH, -3.4), FH, 1.4), facing, [3.2 * (B.neck > 1 ? 1.12 : 1), 2.7, 3.2], 2), egg(add(add(h, FH, 5.1), UH, -0.8), facing, [0.95, 1.3, 1], 1.2),
    ...[1, -1].map((g) => egg(add(add(add(h, LH, 4.9 * g), UH, -0.4), FH, -0.4), facing, [0.8, 1.5, 1.1], 0.6))], { skin: 1 });
  const lid = (g, x, z) => add(add(add(h, FH, 5.04 - x * 0.17), LH, x * g), UH, z); // a closed eye is a small curve
  for (const g of [1, -1]) put(colors.eye, p.move.eyes === 'closed' ? [cone(lid(g, 1.2, 0.36), 0.13, lid(g, 1.95, 0.02), 0.19, 0.3), cone(lid(g, 1.95, 0.02), 0.19, lid(g, 2.7, 0.36), 0.13, 0.3)] : [egg(add(add(add(h, FH, 4.72), LH, 1.95 * g), UH, 0.35), [LH, UH, FH], [0.55, 0.78, 0.42], 0.2)], { shine: 1 });
  const brow = (g, x, z) => add(add(add(h, FH, 5.02 - x * 0.2), LH, x * g), UH, z);
  for (const g of [1, -1]) put(colors.hair, [cone(brow(g, 1.15, 1.72), 0.17, brow(g, 2, 1.98), 0.2, 0.2), cone(brow(g, 2, 1.98), 0.2, brow(g, 2.85, 1.7), 0.14, 0.2)]);
  const lip = (x) => add(add(add(h, FH, 5.02 - Math.abs(x) * 0.22), LH, x), UH, -3.5 + x * x * 0.26);
  put(colors.lip, [cone(lip(-1.3), 0.16, lip(-0.5), 0.23, 0.3), cone(lip(-0.5), 0.23, lip(0.5), 0.23, 0.3), cone(lip(0.5), 0.23, lip(1.3), 0.16, 0.3)]);
  const line = add(mul(FH, 0.72), UH, -0.52);
  put(colors.hair, [egg(add(add(h, UH, 0.9), FH, -0.7), facing, B.neck > 1 ? [5.45, 6.1, 5.75] : [5.65, 6.35, 5.9], 1)], { cut: [...line, dot(line, h) + (B.neck > 1 ? 1.5 : 1.05)], shine: 1 });
  if (B.neck === 1) put(colors.hair, [egg(add(add(h, FH, -4.1), UH, 5.9), facing, [2.7, 2.6, 2.6], 0.8)], { shine: 1 });
  else put(colors.hair, [egg(add(add(h, FH, 1.5), UH, 5.1), facing, [4.1, 1.9, 3.7], 1), egg(add(add(h, FH, 3.6), UH, 4.7), facing, [3.1, 1.5, 1.9], 1.6)], { shine: 1 });
  for (const s of sides) {
    const side = cross(s.toe, s.top);
    const base = add(s.ankle, s.top, -0.9);
    const frame = [s.toe, side, s.top];
    put(colors.shoe, [egg(add(add(base, s.toe, 2.9), s.top, -0.2), frame, [4.5, 2.05, 1.65], 1.4), egg(add(add(base, s.toe, -0.3), s.top, 0.3), frame, [2.5, 2, 2.2], 1.4), cone(s.ankle, 2.15, add(s.ankle, unit(sub(s.knee, s.ankle)), 1.6), 2.1, 1.4)]);
    put(colors.sole, [egg(add(add(base, s.toe, 2.6), s.top, -1.45), frame, [5, 2.25, 0.75], 0.6)]);
  }
  return out;
}

// Simple cones that stand for the whole body when shade is worked out: how dark a spot is, and what lies in the shadow.
function shadeShapes(p) {
  const { hip, neck, U, sides, head } = p;
  const out = [[hip, 5, add(hip, U, 16), 5.6], [head, 5.4, head, 5.4], [sides[0].shoulder, 2.9, sides[1].shoulder, 2.9], [neck, 2.4, head, 2.4]];
  for (const s of sides) out.push([s.hip, 4.3, s.knee, 3], [s.knee, 3, s.ankle, 2], [s.shoulder, 2.8, s.elbow, 2.1], [s.elbow, 2.1, s.hand, 1.5], [add(s.ankle, s.top, -1), 1.8, add(add(s.ankle, s.top, -1), s.toe, 6), 1.6]);
  for (const g of p.gear.solid) if (g.shade) out.push([g.at, g.shade, g.at, g.shade]);
  return out;
}

// A band that would go through the belly goes around it.
function aside(p, a, b, g) {
  const belly = add(p.hip, p.U, 9);
  const v = sub(b, a);
  const t = Math.min(1, Math.max(0, dot(sub(belly, a), v) / dot(v, v)));
  const near = add(a, v, t);
  const off = sub(near, belly);
  const flat = sub(off, mul(p.U, dot(off, p.U)));
  if (t < 0.02 || t > 0.98 || Math.abs(dot(off, p.U)) > 14 || len(flat) > 6.6) return null;
  return add(add(add(belly, p.U, dot(off, p.U)), p.F, 5.8), p.L, 4.6 * g);
}

// What the person holds or uses.
function gearOf(p) {
  const { move, palms, sides } = p;
  const mid = mix(palms[0], palms[1], 0.5);
  const solid = [];
  const bands = [];
  const weight = (at, axis, size = 1) => solid.push({ mesh: 'dumbbell', at, axis, size, shade: 3 });
  const bell = (at) => solid.push({ mesh: 'kettle', at: add(at, UP, -7.6), axis: UP, size: 1, shade: 4.4 });
  const flat = move.front ? [1, 0, 0] : [0, 1, 0];
  const point = (x, z, y = 0) => [x - 50, y, GROUND - z];
  const feet = sides.map((s) => s.ankle);
  switch (move.prop) {
    case 'db': palms.forEach((h) => weight(h, flat)); break;
    case 'db1': weight(mid, UP, 1.15); break;
    case 'dbB': weight(palms[1], [0, 1, 0]); break;
    case 'kb': bell(mid); break;
    case 'kbB': bell(palms[1]); break;
    case 'bottle': solid.push({ mesh: 'bottle', at: mid, axis: UP, size: 1, shade: 2.4 }); break;
    case 'bottles': palms.forEach((h) => solid.push({ mesh: 'bottle', at: h, axis: UP, size: 0.9, shade: 2 })); break;
    case 'bottleA': solid.push({ mesh: 'bottle', at: palms[0], axis: UP, size: 1, shade: 2.4 }); break;
    case 'bagB': solid.push({ mesh: 'bag', at: add(palms[1], UP, -9), axis: UP, size: 1, shade: 5.4 }); break;
    case 'bag': solid.push({ mesh: 'bag', at: add(mid, UP, -9), axis: UP, size: 1, shade: 5.4 }); break;
    case 'bandfoot': palms.forEach((h, i) => { const end = add(feet[i], UP, -2); const m = aside(p, h, end, sides[i].g); if (m) bands.push([h, m], [m, end]); else bands.push([h, end]); }); break;
    case 'bandahead': palms.forEach((h) => bands.push([h, point(98, 40, h[1] * 0.3)])); break;
    case 'bandbehind': palms.forEach((h) => bands.push([h, point(2, 40, h[1] * 0.3)])); break;
    case 'bandhands': bands.push([palms[0], palms[1]]); break;
    case 'bandabove': palms.forEach((h) => bands.push([h, point(72, -4, h[1] * 0.3)])); break;
    case 'bandankles': bands.push([feet[0], feet[1]]); break;
    case 'bandknee': { const k = add(sides[1].knee, UP, -3); bands.push([palms[0], k], [k, palms[1]]); break; }
    case 'bandsides': bands.push([point(2, 34), palms[0]], [palms[1], point(98, 34)]); break;
    case 'bandright': palms.forEach((h) => bands.push([h, point(98, 42)])); break;
    case 'rope': { // a big round that goes over the head and under the feet
      const r = palms[0][2] - 0.6; const side = (k) => palms[0][1] + (palms[1][1] - palms[0][1]) * k;
      const out = [Math.sin(p.spot), 0, Math.cos(p.spot)];
      const line = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return add([mid[0], side(0.5 - Math.cos(a) * 0.5 * (1 + 0.16 * Math.sin(a))), mid[2]], out, Math.sin(a) ** 0.8 * r); });
      line.slice(1).forEach((q, i) => bands.push([line[i], q])); break;
    }
    case 'hoop': { const [c, s] = [Math.cos(p.spot), Math.sin(p.spot)]; solid.push({ mesh: 'hoop', at: add(add(p.hip, UP, 6), [c * 7, s * 7, 0]), axis: unit([c * 0.2, s * 0.2, 1]), size: 1 }); break; }
    case 'bandseat': bands.push([feet[0], point(46, 92)]); break;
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
uniform mat4 uView; uniform vec4 uShape[40]; uniform int uCount;${SHADE}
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
precision highp float; in vec3 vP; in vec3 vN; in vec2 vS; in float vIn; uniform vec4 uCut; uniform vec3 uUnder; out vec4 o;${LIGHT}
void main(){ if(vIn<-1.1) discard; vec3 N=normalize(vN); vec3 c=uColor; if(uCut.w<900.){ float e=dot(vP,uCut.xyz)-uCut.w; e/=fwidth(e)*1.5+1e-5; if(e>.5) discard; if(gl_FrontFacing) N=-N; c=mix(c,uUnder,smoothstep(-.5,.5,e)); } o=vec4(screen(lit(vP,N,vS,c)),1.); }`;
const SOLID_VERT = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec3 tint;
uniform mat4 uView; uniform vec4 uPlace; uniform vec3 uAxis;${SHADE} out vec3 vP; out vec3 vN; out vec2 vS; out vec3 vT;
void main(){ vec3 z=normalize(uAxis), x=normalize(cross(abs(z.y)<.8?vec3(0,1,0):vec3(1,0,0),z)), y=cross(z,x); vec3 p=(x*pos.x+y*pos.y+z*pos.z)*uPlace.w+uPlace.xyz, n=x*nor.x+y*nor.y+z*nor.z;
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
export const yawOf = (move) => (move.front ? 22 : move.yaw ?? 30);
const isLow = (move) => move.mat ?? (Math.min(move.a.hip[1], move.b.hip[1]) > 66 && !move.box && !move.wall);

// How big the picture must be, so the whole movement stays inside. Things that are nearer look bigger, so that is counted too.
const framed = new Map();
function framing(move) {
  if (framed.has(move)) return framed.get(move);
  const { right, up, back } = frameOf(yawOf(move));
  const spots = [];
  const see = (p, r) => spots.push([dot(p, right), dot(p, up), DIST / (DIST - dot(p, back)), r]);
  for (const t of (move.flow || [0]).flatMap((_, i) => [0, 0.25, 0.5, 0.75, 1].map((k) => i + k * 0.999))) {
    const p = skeleton(move, t);
    see(p.head, 8.6); p.palms.forEach((h) => see(h, 3)); see(p.hip, 5); p.sides.forEach((s) => { see(s.knee, 3.5); see(s.elbow, 2.5); see(add(s.ankle, s.toe, 4), 3.4); });
    if (move.prop === 'rope') for (const way of [1, -1]) gearOf(skeleton(move, t, way)).bands.forEach(([q]) => see(q, 0.7));
    for (const g of gearOf(p).solid) see(g.at, { dumbbell: 5.5, kettle: 5, bottle: 6, bag: 7, hoop: 19 }[g.mesh] + (g.mesh === 'dumbbell' && g.axis[2] > 0.5 ? 3 : 0));
  }
  if (isLow(move)) for (const x of [-48, 48]) for (const y of [-13, 13]) see([x, y, 0], 0.5);
  if (move.box) { const [x, y, w] = move.box; for (const q of [x - 50, x + w - 50]) for (const d of [-10, 10]) for (const z of [0, GROUND - y]) see([q, d, z], 1); }
  if (move.wall) see([move.wall - 50, 0, 84], 2);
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
  const shade = new Float32Array(160); const cones = shadeShapes(p).slice(0, 20);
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
  if (move.box) { const [x, y, w] = move.box; gl.uniform4f(u.uBox, x + w / 2 - 50, 0, w / 2, 10); gl.uniform1f(u.uBoxTall, GROUND - y); } else gl.uniform1f(u.uBoxTall, 0);
  const fine = quality && H > 260 ? 1 : 0;
  gl.bindVertexArray(tools.ground[fine].vao); gl.drawElements(gl.TRIANGLES, tools.ground[fine].count, gl.UNSIGNED_SHORT, 0);
  gl.disable(gl.BLEND); gl.depthMask(true);

  u = use(tools.body);
  gl.bindVertexArray(tools.net[fine].vao);
  const packed = new Float32Array(160);
  const paint = ({ color, shapes, cloth = 0, skin = 0, shine = 0, cut }) => {
    shapes.forEach((s, i) => packed.set(s, i * 16));
    gl.uniform4fv(u.uShape, packed); gl.uniform1i(u.uCount, shapes.length); gl.uniform3fv(u.uColor, linear(color)); gl.uniform4f(u.uKind, cloth, skin, shine, 0); gl.uniform4fv(u.uCut, cut || [0, 0, 0, 999]); if (cut) gl.uniform3fv(u.uUnder, linear(colors.skin));
    gl.drawElementsInstanced(gl.TRIANGLES, tools.net[fine].count, gl.UNSIGNED_SHORT, 0, shapes.length);
  };
  parts(p, colors).forEach(paint);
  p.gear.bands.forEach(([a, b]) => paint({ color: colors.rubber, shapes: [cone(a, 0.62, b, 0.62, 0.5)] }));

  u = use(tools.solid);
  const thing = (m, at, axis = UP, size = 1, shine = 1, clear = 0) => { gl.uniform4f(u.uPlace, ...at, size); gl.uniform3fv(u.uAxis, axis); gl.uniform4f(u.uKind, 0, 0, shine, clear); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0); };
  const metal = dark ? '#717a92' : COLOR.metal;
  p.gear.solid.forEach((g) => thing(net(g.mesh + metal, () => MESH[g.mesh](metal)), g.at, g.axis, g.size));
  if (low) thing(net('mat', () => block(96, 27, 1.1, 0.5, COLOR.mat, 2)), [0, 0, -0.55], UP, 1, 0);
  if (move.box) { const [x, y, w] = move.box; const tall = GROUND - y; thing(net(`box${w}x${tall.toFixed(1)}`, () => block(w, 20, tall, 1.8, COLOR.box)), [x + w / 2 - 50, 0, tall / 2], UP, 1, 0.2); }
  if (move.wall) { gl.enable(gl.BLEND); gl.depthMask(false); thing(net('wall', () => block(2.4, 46, 86, 1, COLOR.box)), [move.wall + (move.wall > 50 ? 1.6 : -1.6) - 50, 0, 43], UP, 1, 0, 0.45); gl.depthMask(true); gl.disable(gl.BLEND); }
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
  const { sides, hip, neck, head, U, B } = p;
  if (isLow(p.move)) line(COLOR.mat, 2, [-46, 0, 0], [46, 0, 0]);
  if (p.move.box) { const [x, y, w] = p.move.box; const z = (GROUND - y) / 2; line(COLOR.box, z * 2, [x - 50 + z, 0, z], [x + w - 50 - z, 0, z]); }
  line(B.top, 13, add(neck, U, -5), add(hip, U, 6));
  line(COLOR.skin, 4.6, neck, head);
  line(COLOR.skin, 11.5, head, add(head, UP, 0.1));
  line(B.hair, 10.5, add(head, U, 2.6), add(head, U, 2.7));
  for (const s of sides) { line(dark ? '#5d64c4' : B.legs, 7.4, s.hip, s.knee, s.ankle); line(COLOR.shoe, 4, s.ankle, add(s.ankle, s.toe, 6)); line(COLOR.skin, 4.4, s.shoulder, s.elbow, s.hand); line(B.top, 6.4, s.shoulder, mix(s.shoulder, s.elbow, 0.4)); }
  const gear = gearOf(p);
  for (const [a, b] of gear.bands) line(COLOR.rubber, 1.2, a, b);
  for (const g of gear.solid) line({ bottle: COLOR.bottle, bag: COLOR.bag }[g.mesh] || (dark ? '#717a92' : COLOR.metal), g.mesh === 'bag' ? 12 : g.mesh === 'kettle' ? 9 : 5, add(g.at, g.axis, -4), add(g.at, g.axis, 4));
  pen.clearRect(0, 0, W, H); pen.lineCap = pen.lineJoin = 'round';
  for (const { color, wide, points } of list.sort((a, b) => a.far - b.far)) { pen.strokeStyle = color; pen.lineWidth = wide * k; pen.beginPath(); points.forEach((q, i) => pen[i ? 'lineTo' : 'moveTo'](...on(q))); pen.stroke(); }
  return true;
}

// How every exercise is done. The skeleton in rig.js makes the joints from these poses, body3d.js draws the person.
//
// A pose: `hip` [forward, up] is the middle of the hips, the floor is 0. `neck` can be given instead when the shoulders stay on the floor.
// `lean` is how far the hips and back lean forward (0 standing, 90 face down, -90 on the back), `bend` how much more the chest
// leans than the hips: above 0 the back is round, below 0 it is arched. `side` bends and `turn` turns the chest to the first side,
// `tilt` tips the hips, `roll` turns the whole body over, `head` is a nod, `look` turns the head, `bow` brings an ear to the shoulder.
// `up` keeps the legs straight from the feet, like in a plank. `touch` lets the lowest foot touch the floor.
// The first side is the one near to the one who looks. `legs` and `arms` are one for both sides, or [first side, other side].
// A move goes from `a` to `b` and back, or through all poses of its `flow`. A `cycle` never stops between them.
import { around as poses } from './rig.js';

export { poses };
const sin = (d) => Math.sin((d * Math.PI) / 180);
const cos = (d) => Math.cos((d * Math.PI) / 180);

// ---------- legs ----------
const foot = (x = 0, o = 4.6, more) => ({ x, o, out: 8, ...more });
const F = foot();
const leg = (flex, bend = 4, more) => ({ flex, bend, ...more }); // in the air: bend of the hip, bend of the knee
const onKnee = (x, o = 4.2, more) => ({ knee: [x, o, 3], shin: [-1, 0, 0], ...more });
const long = (hipX, o = 4, more) => ({ x: hipX + 39.2, o, heel: -80, ...more }); // a straight leg on the floor, toes up
// The hips when the lower leg leans `a` forward and the thigh leans `b` back (90 is level with the floor)
const sit = (a, b, x = 0) => [x + 17.6 * (sin(a) - sin(b)), 3.2 + 17.6 * (cos(a) + cos(b))];
const H = 38.25; // hips of a person who stands tall

// ---------- arms ----------
// Degrees of the upper arm and the lower arm: 0 hangs down, 90 points forward, 180 up, and how far out to the side
const arm = (e, o, e2, o2, more) => ({ ang: [e, o, e2, o2], ...more });
const REST = arm(1, 7, 9, 3);
const hang = (more) => arm(0, 4, 2, 1, more);
const hold = (at, more) => ({ at, ...more }); // a hand at a place in the room
const near = (on, at, more) => ({ on, at, ...more }); // a hand at a place on the body
const two = (x, side, z, more, apart = 1.9) => [hold([x, side + apart, z], more), hold([x, -side + apart, z], more)];
const floorHand = (x, o = 8, more) => hold([x, o, 1.5], { fin: [1, 0, 0], palm: [0, 0, -1], el: [-1, 0.75, 0.1], w: true, ...more });
const ONHIPS = near('hip', [0.5, 8, 6.2], { el: [-0.35, 1, 0], fin: [0.75, -0.5, -0.45], fc: true, palm: [-0.2, -1, 0], pc: true });
const ATHEAD = near('head', [-2.2, 6.6, -0.6], { el: [0.1, 1, 0.1], fin: [-0.45, -0.9, 0.35], fc: true, palm: [0.3, -1, 0], pc: true });
const ATCHEST = (x = 10, z = -3, more) => near('chest', [x, 1.9, z], { el: [0.05, 0.45, -1], ...more }); // both hands hold one thing
const BYSIDE = arm(83, 10, 83, 6, { palm: [0, 0, -1] }); // on the back, arms on the floor
const CROSSED = [near('chest', [7.6, -3.6, 0.5], { el: [0.3, 0.5, -1], fin: [0.1, -0.8, 0.6], fc: true, palm: [-1, 0, 0], pc: true }), near('chest', [9.4, -3.4, -1.4], { el: [0.3, 0.5, -1], fin: [0.1, -0.8, 0.6], fc: true, palm: [-1, 0, 0], pc: true })];

const HUGBAG = near('chest', [14.3, 4.6, -8.5], { el: [0.1, 1, -0.5], fin: [0, -1, 0.15], fc: true, palm: [-1, 0, 0], pc: true }); // both arms around a bag

// ---------- whole poses ----------
const stand = (arms = REST, more) => ({ hip: [0, H], legs: F, arms, ...more });
const low = (arms, more) => ({ hip: sit(26, 86), lean: 37, head: -24, legs: F, arms, ...more }); // a full squat
const hinged = (arms, more) => ({ hip: sit(-1, 31), lean: 66, head: -10, legs: F, arms, ...more }); // hips back, back straight
const swap = (v) => (Array.isArray(v) ? [v[1], v[0]] : v);
const other = (s) => (s && /\d$/.test(s.on || '') ? { ...s, on: s.on.slice(0, -1) + (1 - s.on.at(-1)) } : s);
// The same pose with the sides changed
const mirror = (p) => ({ ...p, legs: swap(p.legs), arms: Array.isArray(p.arms) ? swap(p.arms).map(other) : p.arms, side: -(p.side || 0), turn: -(p.turn || 0), tilt: -(p.tilt || 0), look: -(p.look || 0), bow: -(p.bow || 0), ...(p.hip ? { hip: [p.hip[0], p.hip[1], -(p.hip[2] || 0)] } : {}) });
const both = (start, pose, more) => ({ a: start, b: pose, flow: [start, pose, start, mirror(pose)], still: 1, ...more }); // one side, then the other
const through = (a, way, b, more) => ({ a, b, flow: [a, way, b, b, way], pace: 1150, still: 2, ...more }); // goes into a pose, stays there, comes back
const steps = (flow, more) => ({ a: flow[0], b: flow[1], flow, still: 1, ...more });
const slow = { hold: true, still: 1, pace: 2300 };
const rename = (of, more) => ({ ...of, ...more });

// ---------- squats, lunges, hips ----------
const SEATED = { x: -11, w: 19, h: 17 };
const gob = ATCHEST(9.5, -4);
const goblet = (prop, arms = gob) => ({ a: stand(arms), b: low(arms), prop });
const jump = [low(arm(-38, 8, -20, 4), { lean: 44 }), { hip: [2.6, 41], lean: 4, legs: foot(0, 4.6, { heel: 48 }), arms: arm(70, 10, 110, 2) }, { hip: [2, 50], legs: leg(4, 10, { point: 55 }), arms: arm(150, 14, 160, 6) }, { hip: [2.6, 41], lean: 6, legs: foot(0, 4.6, { heel: 42 }), arms: arm(60, 10, 90, 2) }];
const front = foot(11, 4.4); const back = (heel) => ({ x: -31, o: 4.4, heel, out: 2 });
const lungeTop = (arms, more) => ({ hip: [-8.6, 32.6], legs: [front, back(34)], arms, ...more });
const lungeLow = (arms, more) => ({ hip: [-7.6, 20.9], lean: 4, legs: [front, back(58)], arms, ...more });
const lunge = (arms, more) => ({ a: lungeTop(arms), b: lungeLow(arms), ...more });
const stepBack = (arms, more) => { // stands, steps back, comes up, and the other leg
  const at = { ...stand(arms), hip: [3, H], legs: foot(3, 4.4) };
  return both(at, { hip: [-15.6, 20.9], lean: 5, legs: [foot(3, 4.4), { x: -39, o: 4.4, heel: 58, out: 2 }], arms }, { pace: 1250, ...more });
};
const dead = (arms, top = [7.5, 1.9, 36.8], bottom = [4, 1.9, 17.5], more) => ({ a: stand(arms || hold(top, { palm: [-1, 0, 0] })), b: hinged(arms || hold(bottom, { palm: [-1, 0, 0] }), { lean: 70 }), ...more });
const hingeWith = (arms, more) => ({ a: stand(arms), b: hinged(arms), ...more });
const SUMO = (arms, more) => ({ a: { hip: [0, 35.6], legs: foot(0, 15.5, { out: 38 }), arms: arms[0] }, b: { hip: [-3, 22], lean: 14, head: -8, legs: foot(0, 15.5, { out: 38 }), arms: arms[1] }, front: true, ...more });
const sumoHands = [hold([5, 1.9, 34.5], { palm: [-1, 0, 0] }), hold([5, 1.9, 19.5], { palm: [-1, 0, 0] })];
const one = { legs: [foot(0, 1.6, { out: 4 }), F] }; // stands on the first leg
const wallHand = (x, z, o = 7.5, more) => hold([x, o, z], { fin: [0.1, 0, 1], palm: [1, 0, 0], el: [-0.3, 0.6, -1], ...more });

export const MOVES = {
  squat: { a: stand(arm(30, 4, 50, 0)), b: low(arm(86, 3, 90, 0)) },
  chairsquat: { a: stand(arm(30, 4, 50, 0)), b: { hip: [-15.5, 22], lean: 27, head: -16, legs: F, arms: arm(84, 3, 90, 0) }, box: { x: -20, w: 20, h: 16.6 } },
  halfsquat: { a: stand(arm(60, 4, 80, 0)), b: { hip: sit(20, 52), lean: 24, head: -14, legs: F, arms: arm(84, 3, 90, 0) }, pace: 1500 },
  pulsesquat: { a: { hip: sit(25, 72), lean: 34, head: -20, legs: F, arms: arm(84, 3, 90, 0) }, b: low(arm(86, 3, 90, 0)), fast: true, pace: 560, mat: false },
  goblet: goblet('db1'), gobletkb: goblet('kb'), gobletbag: goblet('baghug', HUGBAG),
  squatband: goblet('bandfoot', arm(28, 10, 166, 2)),
  thruster: { a: low(arm(30, 12, 172, 2)), b: stand(arm(4, 172, 180, 2)), flow: [low(arm(40, 12, 172, 2)), stand(arm(20, 20, 176, 0)), stand(arm(0, 172, 180, 3)), stand(arm(20, 20, 176, 0))], prop: 'db', pace: 850, still: 2 },
  jumpsquat: { ...steps(jump, { cycle: true, pace: 330, still: 2 }) },
  wallsit: { a: { hip: [-17.6, 32.6], legs: F, arms: hang() }, b: { hip: [-17.6, 20.8], legs: F, arms: hang() }, wall: -23.4, hold: true, pace: 2300 },
  lunge: lunge(ONHIPS), lungedb: lunge(hang(), { prop: 'db' }), lungekb: lunge([hang(), ONHIPS], { prop: 'kbA' }),
  lungeband: lunge(arm(28, 10, 166, 2), { prop: 'bandfootF' }),
  reverselunge: stepBack(ONHIPS), reverselungedb: stepBack(hang(), { prop: 'db' }),
  sidelunge: both({ hip: [0, 34.2], legs: foot(0, 17, { out: 10 }), arms: ATCHEST(9, -5) }, { hip: [-9, 21.5, 11], lean: 38, head: -22, legs: [foot(0, 17, { out: 14 }), foot(0, 17, { out: 8 })], arms: ATCHEST(10, -5) }, { front: true, pace: 1300 }),
  stepup: null, stepupdb: null, stepupkb: null,
  sumodb: SUMO(sumoHands, { prop: 'db1' }), sumokb: SUMO(sumoHands, { prop: 'kb' }), sumobag: SUMO([hold([7, 2.4, 35]), hold([7, 2.4, 21])], { prop: 'bag' }),
  ygoddess: { a: { hip: [0, 35.6], legs: foot(0, 15.5, { out: 40 }), arms: REST }, b: { hip: [0, 21.6], legs: foot(0, 18, { out: 52 }), arms: arm(20, 84, 180, 4, { palm: [1, 0, 0] }) }, front: true, slide: true, ...slow },
  ychair: { a: stand(arm(20, 5, 24, 2)), b: { hip: sit(24, 66), lean: 32, head: -12, legs: foot(0, 3), arms: arm(146, 5, 150, 2) }, ...slow },

  calf: { a: { up: 90, legs: F, arms: ONHIPS }, b: { up: 90, legs: foot(0, 4.6, { heel: 44 }), arms: ONHIPS } },
  slowcalf: null,
  bentcalf: { a: { hip: sit(22, 22), lean: 6, legs: F, arms: ONHIPS }, b: { hip: [3.2 + 17.6 * 0 + 0, 38], lean: 6, legs: foot(0, 4.6, { heel: 40 }), arms: ONHIPS } },
  calfout: { a: { up: 90, legs: foot(0, 3.2, { out: 42 }), arms: ONHIPS }, b: { up: 90, legs: foot(0, 3.2, { out: 42, heel: 44 }), arms: ONHIPS }, front: true },
  calfin: { a: { up: 90, legs: foot(0, 7, { out: -22 }), arms: ONHIPS }, b: { up: 90, legs: foot(0, 7, { out: -22, heel: 44 }), arms: ONHIPS }, front: true },
  calfstep: { a: { up: 90, legs: foot(0, 4.6, { z: 8, heel: -14 }), arms: wallHand(20, 62) }, b: { up: 90, legs: foot(-0.4, 4.6, { z: 8, heel: 42 }), arms: wallHand(20, 64) }, box: { x: 9.4, w: 12, h: 8 }, wall: 22.6 },
  onecalf: { a: { up: 90, onleg: 1, legs: [leg(-4, 62, { point: 30 }), foot(0, 1.4, { out: 4 })], arms: [REST, wallHand(20, 54)] }, b: { up: 90, onleg: 1, legs: [leg(-4, 62, { point: 30 }), foot(0, 1.4, { out: 4, heel: 44 })], arms: [REST, wallHand(20, 56)] }, wall: 22.6 },
  toestand: { a: { up: 90, legs: F, arms: REST }, b: { up: 90, legs: foot(0, 4.6, { heel: 42 }), arms: arm(20, 80, 20, 78) }, yaw: 48, ...slow },

  bridge: null,
  hinge: { a: stand(ONHIPS), b: hinged(ONHIPS) },
  hingedb: dead(null, [6.5, 7, 36], [4.5, 7, 17.5], { prop: 'db', swing: true }),
  hingekb: dead(null, [7.5, 1.9, 36.6], [3, 1.9, 17.5], { prop: 'kb', swing: true, hang: 0 }),
  hingebag: dead(null, [8.5, 2.4, 36.4], [6, 2.4, 18], { prop: 'bag', swing: true }),
  hingeband: dead(null, [6.5, 5, 36.2], [4, 5, 20], { prop: 'bandfoot', swing: true }),
  hingethrough: { a: stand(hold([6, 1.9, 36], { palm: [-1, 0, 0] }), { legs: foot(0, 8.5) }), b: hinged(hold([-6, 1.9, 23.5], { palm: [-1, 0, 0] }), { legs: foot(0, 8.5) }), prop: 'bandlow', swing: true },
  suitcasedb: { a: stand([hang(), arm(0, 12, 2, 8)]), b: { hip: sit(14, 62), lean: 50, head: -14, legs: F, arms: [arm(-4, 10, -2, 6), arm(0, 12, 2, 8)] }, prop: 'dbA' },
  suitcasekb: null, suitcasebag: null,
  swing: { a: hinged(hold([-7, 1.9, 26]), { lean: 62, legs: foot(0, 8.5) }), b: stand(hold([24, 1.9, 58.5]), { legs: foot(0, 8.5) }), swing: true, prop: 'kb', fast: true, pace: 760 },
  hingechestdb: hingeWith(ATCHEST(9, -4), { prop: 'db1' }), hingechestkb: hingeWith(ATCHEST(9, -3), { prop: 'kb' }), hingechestbag: hingeWith(HUGBAG, { prop: 'baghug' }),
  hingechestband: hingeWith(near('chest', [5.5, 7.5, -3], { el: [0, 0.4, -1] }), { prop: 'bandneck' }),
  oneleghinge: { a: { hip: [0, H, 1], legs: [foot(0, 1.2, { out: 2 }), foot(-3, 4, { heel: 30 })], arms: hang({ palm: [-1, 0, 0] }) }, b: { hip: [-4.5, 37, 1], lean: 76, head: -8, legs: [foot(0, 1.2, { out: 2 }), leg(-10, 8, { point: 10 })], arms: hang({ palm: [-1, 0, 0] }) }, prop: 'db' },
};

// ---------- on hands and feet ----------
const TOES = foot(-38, 3.6, { heel: 82, out: 0 });
const TOP = 21.2; const BOTTOM = 3.6; // how steep the body is in a push-up
const pressUp = (hand, more, legs = TOES, top = TOP, bottom = BOTTOM) => ({ a: { up: top, head: -8, legs, arms: hand }, b: { up: bottom, head: -12, legs, arms: hand }, ...more });
const HANDS = floorHand(23, 8.6);
const onKnees = (x, up) => [x + 17.6 * cos(up), 3 + 17.6 * sin(up)];
const kneeUp = (hand, more) => ({ a: { hip: onKnees(-20, 33), lean: 57, head: -8, legs: onKnee(-20), arms: hand }, b: { hip: onKnees(-20, 9), lean: 81, head: -12, legs: onKnee(-20), arms: hand }, ...more });
const ALLFOURS = { hip: [-12, 20.6], lean: 77, head: -12, legs: onKnee(-12), arms: floorHand(14.5, 7.4, { el: [-1, 0.4, 0] }) };
const plankHip = [-31 + 35.1 * cos(TOP), 5.1 + 35.1 * sin(TOP)];
const planked = (legs, more) => ({ hip: plankHip, lean: 90 - TOP, head: -10, legs, arms: HANDS, ...more });
const ELBOWS = { elbow: [26, 6.6, 2.2], fore: [1, -0.12, 0], palm: [0, -1, -0.4] };
const DOG = (feetX, handX, more) => ({ up: 57, lean: 105.5, head: 6, legs: foot(feetX, 4, { heel: 24, out: 0 }), arms: floorHand(handX, 7.6, { el: [-0.4, 1, 0] }), ...more });
const climb = leg(116, 132, { point: 20 });
Object.assign(MOVES, {
  pushup: pressUp(HANDS), slowpushup: pressUp(HANDS, { pace: 3000 }),
  pushupband: pressUp(HANDS, { prop: 'bandback' }),
  widepushup: pressUp(floorHand(23, 14.5, { el: [-0.5, 1, 0.1] }), {}, TOES, 19.4),
  diamondpushup: pressUp(floorHand(21, 2.4, { fin: [0.9, -0.42, 0], el: [-1, 0.5, 0.1] }), {}, TOES, 19.8, 5.5),
  staggerpushup: pressUp([floorHand(30, 8.6), floorHand(17, 8.6)], {}, TOES, 19.5),
  pushuphold: { a: { up: 11, head: -10, legs: TOES, arms: HANDS }, b: { up: 10, head: -10, legs: TOES, arms: HANDS }, pace: 1900 },
  kneepush: kneeUp(floorHand(15.5, 8.6)), closekneepush: kneeUp(floorHand(14.5, 4.6, { el: [-1, 0.25, 0.1] })),
  incline: pressUp(hold([18, 8.4, 33.6], { fin: [1, 0, 0], palm: [0, 0, -1], el: [-1, 0.7, 0], w: true }), { box: { x: 27, w: 22, h: 32 } }, foot(-26, 4, { heel: 30, out: 0 }), 62, 45),
  closeincline: pressUp(hold([18, 3.6, 33.6], { fin: [1, -0.1, 0], palm: [0, 0, -1], el: [-1, 0.25, -0.2], w: true }), { box: { x: 27, w: 22, h: 32 } }, foot(-26, 4, { heel: 30, out: 0 }), 62, 45),
  decline: pressUp(floorHand(27, 8.6), { box: { x: -38, w: 15, h: 12 } }, foot(-38, 3.6, { heel: 82, out: 0, z: 12 }), 8.6, -7.6),
  wallpush: pressUp(wallHand(17.4, 57, 8.4, { el: [-0.5, 0.7, -0.8] }), { wall: 19.6 }, foot(-19, 4, { heel: 6, out: 0 }), 80, 65),
  closewall: pressUp(wallHand(17.4, 54, 3.8, { el: [-0.3, 0.2, -1] }), { wall: 19.6 }, foot(-19, 4, { heel: 6, out: 0 }), 80, 65),
  plank: { a: { up: 11.6, head: -6, legs: TOES, arms: ELBOWS }, b: { up: 11.2, bend: 2, head: -8, legs: TOES, arms: ELBOWS }, pace: 2000 },
  taps: both(planked(TOES), planked(TOES, { side: -3, arms: [near('chest', [5.6, -6.2, 1], { el: [0.3, 0.9, -0.6], fin: [0.2, -1, 0.1], fc: true, palm: [-1, 0, 0], pc: true }), HANDS] }), { pace: 620, fast: true }),
  pike: { a: { up: 72, lean: 102, legs: foot(-20, 4, { heel: 50, out: 0 }), arms: floorHand(17, 7.6, { el: [-0.5, 1, 0] }) }, b: { up: 64.5, lean: 109, bend: 13, head: 18, legs: foot(-20, 4, { heel: 50, out: 0 }), arms: floorHand(17, 7.6, { el: [-0.5, 1, 0] }) } },
  climber: { a: planked([TOES, climb]), b: planked([climb, TOES]), fast: true, pace: 430 },
  plankleg: both(planked(TOES), planked([leg(-20, 2, { point: 30 }), TOES]), { pace: 1200 }),
  birddog: both(ALLFOURS, { ...ALLFOURS, head: -14, legs: [onKnee(-12), leg(-15, 3, { point: 25 })], arms: [arm(97, 2, 97, 0), ALLFOURS.arms] }, { pace: 1300 }),
  birddoghold: { a: ALLFOURS, b: { ...ALLFOURS, head: -14, legs: [onKnee(-12), leg(-15, 3, { point: 25 })], arms: [arm(97, 2, 97, 0), ALLFOURS.arms] }, ...slow },
  birddogband: { a: { ...ALLFOURS, legs: [onKnee(-12), leg(62, 92, { point: 20 })], arms: [arm(30, 4, 60, 0), ALLFOURS.arms] }, b: { ...ALLFOURS, head: -14, legs: [onKnee(-12), leg(-15, 3, { point: 0 })], arms: [arm(97, 2, 97, 0), ALLFOURS.arms] }, prop: 'banddog' },
  donkey: { a: ALLFOURS, b: { ...ALLFOURS, legs: [leg(-14, 88, { point: 0 }), onKnee(-12)] } },
  hydrant: { a: ALLFOURS, b: { ...ALLFOURS, side: -4, legs: [leg(77, 88, { out: 62, rot: 4, point: 10 }), onKnee(-12)] }, yaw: -38 },
  catcow: { a: { ...ALLFOURS, lean: 46, bend: 66, head: 34 }, b: { ...ALLFOURS, lean: 100, bend: -44, head: -34 }, pace: 1700, still: 0 },
  burpee: steps([
    stand(REST, { hip: [14, H], legs: foot(14) }),
    { hip: [4, 17], lean: 46, bend: 46, head: -16, legs: foot(14, 6.5, { heel: 20 }), arms: floorHand(26, 5) },
    { up: TOP, head: -10, legs: foot(-35, 3.8, { heel: 82, out: 0 }), arms: floorHand(26, 8) },
    { hip: [4, 17], lean: 46, bend: 46, head: -16, legs: foot(14, 6.5, { heel: 20 }), arms: floorHand(26, 5) },
    { hip: sit(20, 46, 14), lean: 24, head: -8, legs: foot(14), arms: arm(62, 14, 80, 4) },
    { hip: [14, 48], legs: leg(3, 8, { point: 50 }), arms: arm(168, 8, 174, 2) }], { pace: 720, still: 2, mat: true }),
  ydog: { a: { up: TOP, head: -10, legs: foot(-34, 3.8, { heel: 82, out: 0 }), arms: floorHand(27, 8) }, b: DOG(-34, 27, { up: 55 }), mat: true, slide: true, ...slow },
  sideplank: { a: { neck: [25, 21.4], lean: 84, side: 40, roll: -90, legs: [leg(2, 3, { out: -8, point: 10 }), leg(2, 3, { point: 10 })], arms: [near('hip', [1, 6.6, 4], { el: [-0.2, 1, 0], palm: [0, -1, 0], pc: true }), { elbow: [25, 0, 2.2], fore: [0.35, -1, 0], palm: [0, 0, -1] }] },
    b: { neck: [25, 22.8], lean: 75, roll: -90, legs: [leg(0, 2, { out: -9, point: 10 }), leg(0, 2, { point: 10 })], arms: [near('hip', [1, 6.6, 4], { el: [-0.2, 1, 0], palm: [0, -1, 0], pc: true }), { elbow: [25, 0, 2.2], fore: [0.35, -1, 0], palm: [0, 0, -1] }] }, yaw: 14, ...slow },
  sidelift: null,
});

// ---------- on the back ----------
const BENT = foot(19, 4.6);
const back0 = (arms = BYSIDE, legs = BENT, more) => ({ hip: [2, 5.7], lean: -90, head: 4, legs, arms, ...more });
const DOWNNECK = [-23, 5.2];
const hipsDown = (arms = BYSIDE, more) => ({ neck: DOWNNECK, lean: -91.2, head: 8, legs: foot(18, 4.6), arms, ...more });
const hipsUp = (arms = BYSIDE, more) => ({ neck: DOWNNECK, lean: -116, bend: 6, head: 33, legs: foot(18, 4.6), arms, ...more });
const lifts = (arms, more) => ({ a: hipsDown(arms?.[0]), b: hipsUp(arms?.[1]), ...more });
const curled = (bend, more) => ({ hip: [2, 5.7], lean: -90, bend, head: 12, legs: BENT, arms: ATHEAD, ...more });
const UPARM = arm(180, 3, 180, 0); // arms straight up from the floor
const lowPalm = { palm: [1, 0, 0] };
const TABLETOP = leg(92, 90, { point: 20 });
const ONHIP = near('hip', [8, 5, 2], { el: [0, 1, -0.2], fin: [0.6, -0.8, 0], palm: [-1, 0, 0], pc: true });
const overLow = two(-43.5, 0, 9.5, { el: [0.5, 0.9, 0.6] }); const overTop = two(-21, 0, 32.5, { el: [0.5, 0.9, 0] });
const floorPress = (prop, more) => ({ a: back0(arm(118, 50, 180, -6, lowPalm)), b: back0(arm(180, 2, 180, -3, lowPalm)), prop, ...more });
const closePress = (prop, more) => ({ a: back0(arm(88, 14, 178, 0)), b: back0(arm(178, 0, 180, -2)), prop, ...more });
const twoPress = (prop, x = -19) => ({ along: true, a: back0(two(x, 0, 17.5, { el: [0.2, 0.8, -1] })), b: back0(two(x, 0, 32, { el: [0.4, 0.8, -0.6] })), prop });
const tricepsDown = (prop) => ({ a: back0(arm(186, 2, 262, 0)), b: back0(arm(182, 2, 180, 0)), prop });
Object.assign(MOVES, {
  bridge: lifts(), bridgehold: { a: hipsUp(BYSIDE, { lean: -114, bend: 4 }), b: hipsUp(), pace: 2200 }, ybridge: lifts(null, slow),
  bridgeband: lifts(null, { prop: 'bandknees' }), bridgedb: lifts([ONHIP, ONHIP], { prop: 'dbhip' }), bridgekb: lifts([ONHIP, ONHIP], { prop: 'kbhip' }), bridgebag: lifts([ONHIP, ONHIP], { prop: 'baghip' }),
  onebridge: { a: hipsDown(BYSIDE, { legs: [leg(28, 2, { point: 10 }), foot(18, 3)] }), b: hipsUp(BYSIDE, { legs: [leg(-2, 2, { point: 10 }), foot(18, 3)] }) },
  crunch: { a: curled(4, { head: 2 }), b: curled(44) },
  crunchdb: { a: curled(4, { arms: ATCHEST(7.5, -4) }), b: curled(40, { arms: ATCHEST(7.5, -4) }), prop: 'db1', across: true },
  crunchband: { a: curled(4, { arms: near('head', [-1, 4.4, 8.5], { el: [1, 0.9, 0] }) }), b: curled(44, { arms: near('head', [-1, 4.4, 8.5], { el: [1, 0.9, 0] }) }), prop: 'bandhead' },
  heeltouch: both(curled(30, { arms: arm(84, 12, 84, 6) }), curled(30, { side: 20, arms: [arm(80, 15, 80, 6), arm(84, 12, 84, 6)] }), { pace: 620 }),
  legraise: { a: back0(BYSIDE, leg(6, 2, { point: 30 })), b: back0(BYSIDE, leg(86, 4, { point: 20 })) },
  flutter: { a: back0(BYSIDE, [leg(9, 3, { point: 45 }), leg(24, 3, { point: 45 })]), b: back0(BYSIDE, [leg(24, 3, { point: 45 }), leg(9, 3, { point: 45 })]), fast: true, pace: 380 },
  scissor: { a: back0(BYSIDE, [leg(88, 4, { point: 30 }), leg(16, 3, { point: 40 })], { mat: true }), b: back0(BYSIDE, [leg(16, 3, { point: 40 }), leg(88, 4, { point: 30 })]), pace: 1300 },
  legcircle: steps([[74, -7], [88, 4], [74, 15], [60, 4]].map(([f, o]) => back0(BYSIDE, [leg(f, 3, { out: o, point: 40 }), long(2)])), { cycle: true, pace: 620 }),
  reversecrunch: { a: { neck: DOWNNECK, lean: -91, head: 6, legs: leg(88, 88, { point: 20 }), arms: BYSIDE }, b: { neck: DOWNNECK, lean: -126, bend: 36, head: 8, legs: leg(112, 104, { point: 20 }), arms: BYSIDE } },
  bicycle: both(curled(42, { legs: TABLETOP }), curled(42, { turn: -34, legs: [leg(30, 4, { point: 30 }), leg(118, 108, { point: 20 })] }), { pace: 700 }),
  deadbug: both(back0(UPARM, TABLETOP), back0([arm(250, 3, 256, 0), UPARM], [TABLETOP, leg(14, 4, { point: 20 })]), { pace: 1300 }),
  toetap: both(back0(BYSIDE, TABLETOP), back0(BYSIDE, [TABLETOP, leg(44, 84, { point: 24 })]), { pace: 1100, mat: true }),
  legpullin: both(curled(40, { legs: [leg(112, 112, { point: 30 }), leg(34, 2, { point: 40 })], arms: [near('knee0', [6, 1, 1]), near('knee0', [3, -2.6, 4], { el: [0.2, 1, 0] })] }), { ...curled(40, { legs: [leg(74, 64, { point: 30 }), leg(74, 64, { point: 30 })], arms: arm(104, 2, 104, -4) }) }, {}),
  hundred: { a: curled(40, { legs: leg(50, 3, { point: 45 }), arms: arm(84, 8, 84, 4, { palm: [0, 0, -1] }) }), b: curled(40, { legs: leg(50, 3, { point: 45 }), arms: arm(97, 8, 97, 4, { palm: [0, 0, -1] }) }), mat: true, fast: true, pace: 420 },
  kneehug: null, kneeschest: null,
  ycorpse: { a: back0(arm(83, 24, 83, 16, { palm: [0, 0, 1] }), long(2, 8, { out: 24 }), { head: 2 }), b: back0(arm(83, 24, 83, 16, { palm: [0, 0, 1] }), long(2, 8, { out: 24 }), { head: 2, bend: 2 }), mat: true, pace: 3200, eyes: 'closed' },
  legsup: { a: back0(arm(83, 26, 83, 18, { palm: [0, 0, 1] }), leg(88, 86, { point: 0, out: 4 })), b: back0(arm(83, 28, 83, 20, { palm: [0, 0, 1] }), leg(88, 86, { point: 0, out: 4 }), { bend: 2 }), box: { x: 23, w: 24, h: 19.4 }, mat: true, pace: 3200, eyes: 'closed' },
  legpress: { a: back0(ATCHEST(7, -6, { at: [7, 6.5, -6] }), leg(112, 92, { point: 0 })), b: back0(ATCHEST(7, -6, { at: [7, 6.5, -6] }), leg(46, 4, { point: 0 })), prop: 'bandfoot' },
  floorpress: floorPress('db'), floorpressbottle: floorPress('bottles'), squeezepress: { a: back0(arm(100, 30, 180, -24)), b: back0(arm(180, -6, 180, -12)), prop: 'db' }, closepress: closePress('db'),
  floorpresskb: twoPress('kb'), closepresskb: twoPress('kb', -17), floorpressbag: { a: back0(hold([-16, 5, 14.5], { el: [0, 1, -0.6], fin: [-0.3, -0.6, 0.5], palm: [0, 0, 1] })), b: back0(hold([-19, 5, 30.5], { el: [0.3, 1, -0.3], fin: [-0.3, -0.6, 0.5], palm: [0, 0, 1] })), prop: 'baglow' },
  onefloorpresskb: { a: back0([arm(118, 50, 180, -6, lowPalm), BYSIDE]), b: back0([arm(180, 2, 180, -3, lowPalm), BYSIDE]), prop: 'kbrack' },
  flydb: { a: back0(arm(180, 82, 176, 72, { palm: [0, 0, 1] })), b: back0(arm(180, 8, 180, -6)), prop: 'db', still: 0.25 }, flybottle: null,
  pulloverdb: { a: back0(overLow), b: back0(overTop), swing: true, prop: 'db1' }, pulloverkb: { a: back0(overLow), b: back0(overTop), swing: true, prop: 'kb' }, pulloverbag: { a: back0(two(-41, 0, 17, { el: [0.5, 0.9, 0.6] }, 2.6)), b: back0(overTop), swing: true, prop: 'bag', along: true },
  lyingtriceps: tricepsDown('db'), lyingtricepsbottle: tricepsDown('bottles'), lyingtricepskb: { a: back0(arm(188, 3, 250, -26)), b: back0(arm(182, 0, 180, -22)), prop: 'kb', along: true },
});

// ---------- on the stomach ----------
const PRONE = leg(4, 2, { point: 78 });
const face = (arms, more) => ({ hip: [-3, 5.3], lean: 90, head: -16, legs: PRONE, arms, ...more });
const lifted = (arms, more) => face(arms, { bend: -32, head: -6, legs: leg(-12, 3, { point: 78 }), ...more });
const FORWARD = arm(81, 6, 84, 2, { palm: [0, 0, -1] });
const LAYFLAT = [hold([30, 0.6, 1.5], { fin: [0.1, -1, 0], palm: [0, 0, -1], el: [0, 1, 0], w: true }), hold([30, 0.6, 3.6], { fin: [0.1, -1, 0], palm: [0, 0, -1], el: [0, 1, 0], w: true })];
const COBRAHAND = floorHand(15.5, 7.6, { el: [-1, 0.25, 0.25] });
Object.assign(MOVES, {
  superman: { a: face(FORWARD), b: lifted(arm(103, 5, 103, 2, { palm: [0, 0, -1] })) },
  supermanhold: { a: lifted(arm(100, 5, 100, 2, { palm: [0, 0, -1] }), { bend: -28 }), b: lifted(arm(103, 5, 103, 2, { palm: [0, 0, -1] })), pace: 2400 },
  armsweep: { a: face(arm(92, 160, 92, 166, { palm: [0, 0, -1] }), { bend: -24 }), b: face(arm(98, 10, 98, 4, { palm: [0, 0, -1] }), { bend: -24 }) },
  floorpull: { a: face(arm(98, 10, 98, 4, { palm: [0, 0, -1] }), { bend: -24 }), b: face(arm(88, 138, 94, 8, { palm: [0, 0, -1] }), { bend: -30 }) },
  swimming: { a: face([arm(100, 6, 100, 3), arm(88, 6, 88, 3)], { bend: -24, legs: [leg(-4, 3, { point: 78 }), leg(-16, 3, { point: 78 })] }), b: face([arm(88, 6, 88, 3), arm(100, 6, 100, 3)], { bend: -24, legs: [leg(-16, 3, { point: 78 }), leg(-4, 3, { point: 78 })] }), fast: true, pace: 420 },
  pronelegs: { a: face(LAYFLAT), b: face(LAYFLAT, { legs: leg(-15, 3, { point: 78 }) }) },
  cobra: { a: face(COBRAHAND), b: face(COBRAHAND, { bend: -58, head: -12 }) }, ycobra: { a: face(COBRAHAND), b: face(COBRAHAND, { bend: -58, head: -12 }), ...slow },
});

// ---------- standing, for the arms ----------
const PALMF = { palm: [1, 0, 0.3] }; const SUP = { palm: [-1, 0, 0.6] }; // palms forward, then to the shoulders
const DOWNP = { palm: [-1, 0, -0.3] }; const PRO = { palm: [1, 0, -0.6] }; // palms back, then away
const moveArms = (a, b, prop, more) => ({ a: stand(a), b: stand(b), prop, ...more });
const curlUp = arm(6, 5, 148, 1, SUP);
const curl = (prop, more) => moveArms(arm(0, 5, 7, 3, PALMF), curlUp, prop, more);
const hammer = (prop, more) => moveArms(arm(0, 5, 7, 3), arm(6, 5, 148, 1), prop, more);
const reverse = (prop, more) => moveArms(arm(0, 5, 7, 3, DOWNP), arm(6, 5, 140, 1, PRO), prop, more);
const oneArm = (a, b, prop, more) => moveArms([a, ONHIPS], [b, ONHIPS], prop, more);
const PRESSLOW = arm(20, 34, 180, -2, { palm: [1, 0, 0] }); const PRESSTOP = arm(14, 171, 180, 3, { palm: [1, 0, 0] });
const press = (prop, more) => moveArms(PRESSLOW, PRESSTOP, prop, more);
const overhead = (prop, more) => moveArms(arm(163, 10, 292, -33), arm(171, 9, 182, -31), prop, { pace: 1450, ...more });
const SIDES0 = arm(4, 7, 8, 5); const SIDES1 = arm(12, 84, 14, 80, { palm: [0, 0, -1] });
const sides = (prop, more) => moveArms(SIDES0, SIDES1, prop, { front: true, ...more });
const frontUp = (prop, more) => moveArms(arm(7, 4, 9, 2, { palm: [-1, 0, 0] }), arm(87, 2, 89, 0, { palm: [0, 0, -1] }), prop, more);
const upright = (prop, more) => moveArms(near('chest', [7.2, 3.2, -23.4], { el: [0.05, 1, 0.1], palm: [-1, 0, 0] }), near('chest', [8.2, 3.4, -4], { el: [0.05, 1, 0.55], palm: [-1, 0, -0.3] }), prop, { front: true, ...more });
const CHESTIN = arm(-18, 26, 88, -10); const CHESTOUT = arm(84, 2, 88, -3);
const pushOut = (prop, more) => moveArms(ATCHEST(9.5, -4), ATCHEST(25.6, -2.5), prop, more);
const wrists = (prop, palm, more) => ({ a: wristSit(palm, palm > 0 ? -38 : 34), b: wristSit(palm, palm > 0 ? 46 : -42), box: SEATED, prop, pace: 1200, ...more });
const wristSit = (palm, wrist) => ({ hip: [-9, 21.6], lean: 42, bend: 6, head: 6, legs: foot(9, 4.6), arms: { elbow: [1.5, 4.9, 26.4], fore: [1, 0, -0.06], palm: [0, 0, palm], wrist } });
const wristUp = (prop, palm, more) => moveArms(arm(0, 5, 88, 0, { palm: [0, 0, palm], wrist: palm > 0 ? -34 : 30 }), arm(0, 5, 88, 0, { palm: [0, 0, palm], wrist: palm > 0 ? 44 : -40 }), prop, { pace: 1200, ...more });
// Leaning forward from the hips
const ROWED = arm(-72, 9, -6, 3); const HUNG = arm(0, 4, 0, 2);
const bentOver = (a, b, prop, more) => ({ a: hinged(a, { lean: 62 }), b: hinged(b, { lean: 62 }), prop, ...more });
const ONTHIGH = near('kneeown', [-5, 0.8, 9], { el: [-0.6, 0.8, 0], fin: [0.8, 0, -0.6], palm: [0, 0, -1] });
const oneRow = (prop) => ({ a: bench(HUNG), b: bench(ROWED), prop, box: { x: 34, w: 18, h: 17 } });
const bench = (a) => ({ hip: [-5, 35], lean: 68, head: -10, legs: [foot(-9, 4.6), foot(3, 4.6)], arms: [a, hold([26, 4.5, 18.8], { fin: [1, 0, 0], palm: [0, 0, -1], el: [-0.4, 0.8, 0], w: true })] });
const KICK0 = arm(-66, 6, -4, 3); const KICK1 = arm(-70, 6, -80, 5);
const FLYLOW = arm(4, 4, 2, 2); const FLYTOP = arm(0, 84, 6, 78, { palm: [0, 0, -1] });
const highLow = (prop, more) => ({
  a: { hip: [0, H], turn: 30, legs: foot(0, 8), arms: two(13, 11, 76, { el: [0.2, 0.8, -0.8] }) },
  b: { hip: sit(12, 32), lean: 26, turn: -34, head: 6, legs: foot(0, 8), arms: two(13, -8, 33, { el: [0.2, 0.8, -0.8] }) }, prop, yaw: 44, ...more });
const TWISTSIT = (turn) => ({ hip: [-10, 5], lean: -34, bend: 10, head: 8, turn, legs: foot(17, 4.4, { heel: -12 }), arms: ATCHEST(10.5, -11) });
const twist = (prop) => ({ a: TWISTSIT(44), b: TWISTSIT(-44), prop, pace: 1100, yaw: 42, still: 0.05 });
const sideBend = (prop) => ({ a: stand([hang(), ATHEAD]), b: stand([arm(0, 1, 0, 0), ATHEAD], { side: 34 }), front: true, prop });
Object.assign(MOVES, {
  press: press('db'), pressbottle: press('bottles'), pressband: press('bandfoot'),
  presskb: oneArm(arm(22, 20, 168, -14, { palm: [-0.2, -1, 0] }), arm(10, 174, 180, 2, { palm: [1, 0, 0] }), 'kbrack'),
  pushpress: steps([stand([arm(22, 20, 168, -14, { palm: [-0.2, -1, 0] }), ONHIPS]), { hip: sit(18, 28), lean: 6, legs: F, arms: [arm(22, 20, 168, -14, { palm: [-0.2, -1, 0] }), ONHIPS] }, stand([arm(10, 174, 180, 2, { palm: [1, 0, 0] }), ONHIPS]), stand([arm(10, 174, 180, 2, { palm: [1, 0, 0] }), ONHIPS])], { prop: 'kbrack', pace: 700, still: 2 }),
  arnold: moveArms(arm(38, 2, 172, 0, { palm: [-1, 0, 0] }), PRESSTOP, 'db', { flow: [stand(arm(38, 2, 172, 0, { palm: [-1, 0, 0.1] })), stand(arm(20, 40, 180, 0, { palm: [0.3, -1, 0] })), stand(PRESSTOP), stand(arm(20, 40, 180, 0, { palm: [0.3, -1, 0] }))], pace: 850, still: 2 }),
  lateral: sides('db'), lateralbottle: sides('bottles'), lateralband: sides('bandfoot'),
  frontdb: frontUp('db'), frontbottle: frontUp('bottles'), frontband: frontUp('bandfoot'), frontkb: moveArms(two(7.5, 0, 36.6), two(24.6, 0, 59.5), 'kb', { swing: true }),
  uprightdb: upright('db'), uprightkb: upright('kb'), uprightband: upright('bandfoot'),
  highpull: { a: { ...SUMO([0, 0]).b, arms: two(4, 0, 20) }, b: { hip: [0, 35.4], legs: foot(0, 15.5, { out: 38 }), arms: near('chest', [8.6, 2.4, -3], { el: [0.05, 1, 0.55] }) }, front: true, prop: 'kb' },
  armcircle: steps([[82, 66], [88, 60], [82, 74], [88, 80]].map(([o], i) => stand([[14, 80], [90, 76], [166, 80], [-90, 76]].map(([e, q]) => arm(e, q, e, q, { palm: [0, 0, -1] }))[i])), { front: true, cycle: true, pace: 380 }),
  wallangel: { a: stand(arm(0, 62, 178, 2, { palm: [1, 0, 0] })), b: stand(arm(0, 150, 180, 6, { palm: [1, 0, 0] })), wall: -6.8, yaw: 62 },
  curl: curl('db'), curlband: curl('bandfoot'), curlbottles: curl('bottles'), slowcurl: curl('bottles', { pace: 3000 }),
  hammerdb: hammer('db'), hammerband: hammer('bandfoot'), curlbottle: hammer('bottles'),
  reversecurldb: reverse('db'), reversecurlband: reverse('bandfoot'), reversecurlbottle: reverse('bottles'),
  curlkb: moveArms(two(6.5, 0, 37), two(13.5, 0, 57.5), 'kb'), curlbag: moveArms(two(7.5, 0, 37), two(15.5, 0, 57), 'bag'), reversecurlkb: moveArms(two(6.5, 0, 37), two(15, 0, 56), 'kb'),
  curlkbone: oneArm(arm(0, 8, 6, 6, PALMF), arm(6, 8, 138, 4, SUP), 'kbA'), curlbagone: oneArm(arm(0, 10, 8, 8, PALMF), arm(6, 10, 120, 6, SUP), 'bagA'), curlbandone: oneArm(arm(0, 5, 7, 3, PALMF), curlUp, 'bandfootA'),
  curlholdkb: moveArms(two(14.6, 0, 47.6), two(14.6, 0, 48.6), 'kb', { pace: 1900 }), curlholdbag: moveArms(two(15, 0, 47.6), two(15, 0, 48.6), 'bag', { pace: 1900 }),
  hugcurl: moveArms(two(11, 0, 38.5, { palm: [0, 0, 1], fin: [0.9, -0.2, 0.1] }, 4.4), two(14, 0, 49.5, { palm: [0, 0, 1], fin: [0.9, -0.2, 0.2] }, 4.4), 'baglow'),
  bottomhold: oneArm(arm(6, 6, 142, 3), arm(6, 6, 145, 3), 'kbupA', { pace: 1900 }),
  curlone: both(stand(arm(0, 5, 7, 3, PALMF)), stand([curlUp, arm(0, 5, 7, 3, PALMF)]), { prop: 'db', pace: 1200 }), curlonebottle: both(stand(arm(0, 5, 7, 3, PALMF)), stand([curlUp, arm(0, 5, 7, 3, PALMF)]), { prop: 'bottles', pace: 1200 }),
  widecurl: moveArms(arm(0, 14, 6, 22, PALMF), arm(4, 12, 150, 26, SUP), 'bottles', { front: true }),
  crosscurl: both(stand(arm(0, 5, 7, 3)), stand([arm(14, 2, 140, -38), arm(0, 5, 7, 3)]), { front: true, prop: 'bottles', pace: 1200 }),
  seatcurl: { a: { hip: [-9, 21.6], lean: 43, bend: 12, head: 8, legs: foot(8, 9, { out: 28 }), arms: [{ elbow: [2, 3.4, 23.4], fore: [0.16, -0.12, -1], palm: [1, 0, 0.3] }, near('kneeown', [-4, 0.4, 4.6], { el: [-0.5, 0.9, 0], fin: [0.8, 0, -0.5], palm: [0, 0, -1] })] },
    b: { hip: [-9, 21.6], lean: 43, bend: 12, head: 8, legs: foot(8, 9, { out: 28 }), arms: [{ elbow: [2, 3.4, 23.4], fore: [0.75, -0.14, 0.8], palm: [-1, 0, 0.8] }, near('kneeown', [-4, 0.4, 4.6], { el: [-0.5, 0.9, 0], fin: [0.8, 0, -0.5], palm: [0, 0, -1] })] }, box: SEATED, prop: 'dbA', yaw: 48 },
  triceps: overhead('db1'), tricepskb: overhead('kb', { along: true }), tricepsbottle: overhead('bottle'), tricepsbag: overhead('bag', { along: true }), tricepsband: overhead('bandfoot', { behind: true }),
  kickback: bentOver(KICK0, KICK1, 'db'), kickbackbottle: bentOver(KICK0, KICK1, 'bottles'), kickbackband: bentOver(KICK0, KICK1, 'bandfoot'), kickbackkb: bentOver([KICK0, ONTHIGH], [KICK1, ONTHIGH], 'kbA'),
  row: bentOver(HUNG, ROWED, 'db'), rowbottle: bentOver(HUNG, ROWED, 'bottles'), rowbandfoot: bentOver(HUNG, ROWED, 'bandfoot'), widerow: bentOver(arm(0, 6, 0, 3, { palm: [-1, 0, 0] }), arm(-8, 82, 0, 4, { palm: [-1, 0, 0] }), 'db', { yaw: 46 }),
  rowkb: bentOver([HUNG, ONTHIGH], [ROWED, ONTHIGH], 'kbA'), rowbag: bentOver(two(11, 0, 20.5, {}, 2.4), two(7, 0, 33.5, { el: [-0.8, 0.9, 0.6] }, 2.4), 'bag'),
  onerowdb: oneRow('dbA'), onerowkb: oneRow('kbA'), onerowbag: oneRow('bagA'),
  reversefly: bentOver(FLYLOW, FLYTOP, 'db', { yaw: 46 }), reverseflybottle: bentOver(FLYLOW, FLYTOP, 'bottles', { yaw: 46 }),
  shrugbag: moveArms(two(8.5, 0, 36.4, {}, 2.4), two(8.5, 0, 39.6, {}, 2.4), 'bag', { b: stand(two(8.5, 0, 39.6, {}, 2.4), { shrug: 3.4 }), pace: 1300 }),
  rowband: moveArms(arm(76, 3, 82, 0), arm(-46, 9, 84, 0), 'bandahead', { tall: 50 }), elbowsback: moveArms(arm(80, 3, 86, 0), arm(-50, 9, 84, 0)),
  chestband: moveArms(CHESTIN, CHESTOUT, 'bandbehind'), chestbandclose: moveArms(arm(-22, 6, 88, 0), CHESTOUT, 'bandbehind'), chestbandone: oneArm(CHESTIN, CHESTOUT, 'bandbehindA'),
  pressout: moveArms(ATCHEST(9, -4), ATCHEST(25.4, -4), 'bandside', { yaw: 52, tall: 54 }),
  flyband: moveArms(arm(88, 78, 88, 72), arm(86, 2, 88, -14), 'bandsides', { front: true }), openhug: steps([stand(arm(88, 84, 88, 80)), stand([arm(88, 4, 88, -30), arm(76, 4, 78, -30)]), stand([near('chest', [7.4, -8, -1], { el: [0.5, 0.9, -0.2], fin: [-0.3, -1, 0], fc: true, palm: [-1, 0, 0], pc: true }), near('chest', [9.6, -8, -4.6], { el: [0.5, 0.9, -0.2], fin: [-0.3, -1, 0], fc: true, palm: [-1, 0, 0], pc: true })]), stand([arm(88, 4, 88, -30), arm(76, 4, 78, -30)])], { front: true, pace: 700, still: 2 }),
  pullapart: moveArms(arm(86, 2, 88, 0), arm(88, 82, 88, 78), undefined, { front: true }), pullapartband: moveArms(arm(86, 4, 88, 2, { palm: [0, 0, -1] }), arm(88, 82, 88, 78, { palm: [0, 0, -1] }), 'bandhands', { front: true }),
  upband: moveArms(arm(10, 22, 128, -12), arm(128, 2, 132, -2), 'bandfoot'),
  pulldownband: moveArms(arm(150, 5, 154, 2), arm(8, 32, 150, -6), 'bandabove', { far: 26 }), pushdownband: moveArms(arm(4, 5, 112, 0, { palm: [0.4, 0, -1] }), arm(2, 5, 8, 3, { palm: [-1, 0, 0] }), 'bandabove', { far: 22 }),
  faceband: moveArms(arm(84, 3, 90, 0, { palm: [0, 0, -1] }), arm(84, 78, 150, -46, { palm: [0.6, -0.4, -0.3] }), 'bandahead', { tall: 66, yaw: 48 }), highcurlband: moveArms(arm(88, 2, 90, 0, { palm: [0, 0, 1] }), arm(88, 2, 196, 0, { palm: [-1, 0, 0] }), 'bandahead', { tall: 60 }),
  pushoutdb: pushOut('db1'), pushoutkb: pushOut('kb'), palmpress: moveArms(ATCHEST(9, -3, { at: [9, 1.1, -3], el: [0.1, 1, -0.5], fin: [0.5, 0, 1], palm: [0, -1, 0] }), ATCHEST(23.6, -2, { at: [23.6, 1.1, -2], el: [0.1, 1, -0.5], fin: [0.9, 0, 0.5], palm: [0, -1, 0] }), undefined, { yaw: 50 }),
  wristdb: wrists('db', 1), wristbottle: wrists('bottles', 1), wristkb: null, reversewristdb: wrists('db', -1), reversewristbottle: wrists('bottles', -1),
  wristband: wristUp('bandfoot', 1), reversewristband: wristUp('bandfoot', -1), wristbag: moveArms(arm(0, 5, 88, -20, { palm: [0, 0, 1], wrist: -30 }), arm(0, 5, 88, -20, { palm: [0, 0, 1], wrist: 30 }), 'bag', { pace: 1200 }),
  fists: { a: stand(arm(84, 2, 90, 0, { palm: [0, 0, -1] })), b: stand(arm(84, 2, 90, 0, { palm: [0, 0, -1] })), fast: true, pace: 620, open: true },
  towelpull: moveArms(near('chest', [22, 9, -3], { el: [0, 1, -0.3], palm: [0, 0, -1] }), near('chest', [7.6, 13, -3], { el: [-0.6, 1, -0.1], palm: [0, 0, -1] }), 'towel', { yaw: 62, front: false }),
  towellat: moveArms(arm(10, 158, 178, 6, { palm: [1, 0, 0] }), arm(14, 42, 166, 10, { palm: [1, 0, 0] }), 'towel', { front: true }),
  towelwring: moveArms([near('chest', [14, 7.5, -7], { el: [0, 0.8, -1], palm: [0, 0, -1], wrist: 34 }), near('chest', [14, 7.5, -7], { el: [0, 0.8, -1], palm: [0, 0, -1], wrist: -34 })], [near('chest', [14, 7.5, -7], { el: [0, 0.8, -1], palm: [0, 0, -1], wrist: -34 }), near('chest', [14, 7.5, -7], { el: [0, 0.8, -1], palm: [0, 0, -1], wrist: 34 })], 'towel', { front: true, pace: 1000 }),
  towelsqueeze: moveArms(near('chest', [14, 7.5, -7], { el: [0, 0.8, -1], palm: [0, 0, -1] }), near('chest', [13.4, 6.9, -6.6], { el: [0, 0.9, -1], palm: [0, 0, -1] }), 'towel', { front: true, pace: 1600 }),
  towelhold: moveArms(near('chest', [13, 11.4, -3], { el: [-0.2, 1, -0.3], palm: [0, 0, -1] }), near('chest', [13, 12.2, -3], { el: [-0.2, 1, -0.3], palm: [0, 0, -1] }), 'towel', { front: true, pace: 900 }),
  towelleg: { a: { hip: [0, H, 1], legs: [leg(62, 84, { point: 0 }), foot(0, 1.4, { out: 4 })], arms: arm(0, 4, 74, -16, { palm: [0, 0, 1] }) }, b: { hip: [0, H, 1], legs: [leg(84, 92, { point: 0 }), foot(0, 1.4, { out: 4 })], arms: arm(2, 4, 108, -18, { palm: [-0.5, 0, 1] }) }, prop: 'towelfoot' },
  chopdb: highLow('db1'), chopband: highLow('bandhigh'), twistband: { a: stand(two(23, 9, 57), { turn: 24, legs: foot(0, 7) }), b: stand(two(21, -12, 57), { turn: -36, legs: foot(0, 7) }), front: true, prop: 'bandside', tall: 57 },
  twist: twist(), twistdb: twist('db1'), twistkb: twist('kb'),
  sidebenddb: sideBend('dbA'), sidebendkb: sideBend('kbA'),
  chairdip: { a: { hip: [0.5, 20], legs: foot(24, 4.4), arms: hold([-9.5, 7.6, 18.6], { fin: [1, 0.1, 0], palm: [0, 0, -1], el: [-1, 0.15, 0], w: true }) }, b: { hip: [0.5, 10.6], lean: 3, legs: foot(24, 4.4), arms: hold([-9.5, 7.6, 18.6], { fin: [1, 0.1, 0], palm: [0, 0, -1], el: [-1, 0.15, 0], w: true }) }, box: { x: -17, w: 19, h: 17 } },
  halokb: steps([two(11.5, 0, -4), two(1.3, 4.4, 9.5), two(-13.4, 0, 0), two(1.3, -4.4, 9.5)].map((a) => stand(a.map((h) => near('head', h.at, { el: [0.04, 1, 0.08] })))), { front: true, cycle: true, prop: 'kbup', pace: 620 }),
});
const ROUND = [[9.5, 2, 9.5, 2], [6, 9.5, 2, 9], [-1, 12, -1, 9.5], [-6.5, 8.5, -5, 7.5], [-8.2, 2.2, -8.2, 2.2]];
const around = (i) => stand([near('hip', [ROUND[i][0], ROUND[i][1], -1], { el: [-0.5, 1, 0] }), near('hip', [ROUND[i][2], ROUND[i][3], -1], { el: [-0.5, 1, 0] })]);
MOVES.aroundkb = steps([around(0), around(1), around(2), around(3), around(4), mirror(around(3)), mirror(around(2)), mirror(around(1))], { front: true, cycle: true, prop: 'kbround', pace: 330, still: 0 });

// ---------- sitting on a chair ----------
const sits = (arms, more) => ({ hip: [-9, 21.6], legs: foot(9, 4.2), arms, ...more });
const ONKNEES = near('kneeown', [-3.4, 0.2, 4.4], { el: [-0.6, 0.7, -0.4], fin: [1, 0, -0.25], palm: [0, 0, -1] });
const seated = (a, b, more) => ({ a, b, box: SEATED, ...more });
const calfUp = foot(9, 4.2, { heel: 40 });
Object.assign(MOVES, {
  seatcalf: seated(sits(ONKNEES), sits(ONKNEES, { legs: calfUp })), seatonecalf: seated(sits(ONKNEES), sits(ONKNEES, { legs: [calfUp, foot(9, 4.2)] })),
  seatcalfdb: seated(sits(near('kneeown', [-4.5, -1, 5.2], { el: [-0.4, 1, -0.3] }), { lean: 8 }), sits(near('kneeown', [-4.5, -1, 5.2], { el: [-0.4, 1, -0.3] }), { lean: 8, legs: calfUp }), { prop: 'db' }),
  seatcalfkb: seated(sits(two(3.5, 0, 36), { lean: 8 }), sits(two(3.5, 0, 38.6), { lean: 8, legs: calfUp }), { prop: 'kb' }),
  seatcalfbag: seated(sits(near('kneeown', [-5, 4, 9], { el: [-0.4, 1, -0.3], palm: [0, -1, 0] })), sits(near('kneeown', [-5, 4, 9], { el: [-0.4, 1, -0.3], palm: [0, -1, 0] }), { legs: calfUp }), { prop: 'bagknee' }),
  legout: seated(sits(ONSEAT()), sits(ONSEAT(), { legs: [leg(84, 4, { point: 0 }), foot(9, 4.2)] }), { prop: 'bandseat' }),
  seatleg: seated(sits(ONSEAT()), sits(ONSEAT(), { legs: [leg(84, 3, { point: 0 }), foot(9, 4.2)] }), { pace: 1700, still: 1 }),
  seatlook: seated(sits(ONKNEES, { look: 62 }), sits(ONKNEES, { look: -62 }), { pace: 2400, still: 0.9, yaw: 62 }),
  seatshrug: null, seatsqueeze: seated(sits(arm(70, 4, 88, 0)), sits(arm(-44, 12, 84, 4), { bend: -6 }), { pace: 1800, still: 1, yaw: 24 }),
  seattwist: seated(sits(CROSSED, { turn: 42 }), sits(CROSSED, { turn: -42 }), { pace: 2400, still: 0.9, yaw: 68 }),
  seatwrist: null,
});
function ONSEAT() { return hold([-12, 8.2, 18.6], { fin: [1, 0.2, 0], palm: [0, 0, -1], el: [-1, 0.5, 0], w: true }); }
const kbWrist = (wrist) => ({ ...wristSit(1, wrist), arms: [wristSit(1, wrist).arms, near('kneeown', [-4, 0.4, 4.4], { el: [-0.5, 0.9, 0], fin: [0.8, 0, -0.3], palm: [0, 0, -1] })] });
MOVES.wristkb = seated(kbWrist(-38), kbWrist(40), { prop: 'kbA', pace: 1200 });
MOVES.seatshrug = { ...shoulderRoll((more) => sits(ONKNEES, more)), box: SEATED, yaw: 52 };
// Shoulders up, back and down, in a round
function shoulderRoll(pose) { return steps([pose({ shrug: 0, bend: 5 }), pose({ shrug: 2.6, bend: 4 }), pose({ shrug: 3.6, bend: -3 }), pose({ shrug: 1, bend: -7 })], { cycle: true, pace: 620, still: 2 }); }
const wristPull = (flex) => [arm(80, -16, 90, -18, { palm: [0, 0, -1], wrist: flex }), near('hand0', [4, -0.6, 1.1], { el: [0, 1, -0.9], fin: [0.2, -1, 0.4], palm: [-1, 0, 0.2] })];
MOVES.seatwrist = seated(sits(wristPull(-10), { turn: 14 }), sits(wristPull(-72), { turn: 14 }), { pace: 2200, still: 1 });

// ---------- balance, stretches, yoga ----------
const oneLeg = (free, arms = ONHIPS, more) => ({ hip: [0, H - 0.1, 1], legs: [free, foot(0, 1.2, { out: 4 })], arms, ...more }); // stands on the second leg
const readyOne = (arms = ONHIPS, more) => ({ hip: [0, H - 0.1, 0.6], legs: [foot(0, 5.4), foot(0, 2.6, { out: 4 })], arms, ...more });
const KNEEUP = leg(88, 88, { point: 15 });
const CROSS = (hipX = 0, arms, more) => ({ hip: [hipX, 5], legs: [leg(82, 122, { out: 48, rot: 82, point: 30 }), leg(78, 116, { out: 46, rot: 78, point: 30 })], arms, ...more });
const LAPHANDS = near('kneeown', [-2, -0.5, 4.2], { el: [-0.5, 0.8, -0.5], fin: [0.9, 0.2, -0.3], palm: [0, 0, 1] });
const APART = foot(0, 9, { out: 8 });
const TALL = arm(8, 173, 180, -4, { palm: [0, -1, 0], c: true }); // arms up, palms together
const W1LEGS = [foot(16, 3.8, { out: 0 }), { x: -25, o: 4.6, out: 38 }];
const W2LEGS = [foot(0, 21, { out: 84 }), foot(0, 28, { out: 4 })];
const TPOSE = arm(10, 88, 10, 88, { palm: [0, 0, -1] });
const TREELEG = leg(58, 128, { out: 56, rot: 70, point: 50 });
const SHIN = (k, x = 3.6) => near(`knee${k}`, [x, 0.8, 3.2], { el: [0, 1, 0], palm: [0, 0, -1] });
const LUNGEHAND = near('knee0', [-3, 0.5, 5], { el: [-0.5, 1, -0.2], fin: [1, 0, -0.3], palm: [0, 0, -1] });
Object.assign(MOVES, {
  oneleg: { a: readyOne(), b: oneLeg(KNEEUP), ...slow }, oneleglook: { a: oneLeg(KNEEUP, ONHIPS, { look: 58 }), b: oneLeg(KNEEUP, ONHIPS, { look: -58 }), pace: 2400, still: 0.9, yaw: 50 },
  kneehold: { a: readyOne(REST), b: oneLeg(leg(112, 116, { point: 15 }), [near('knee0', [3.2, 2.6, -2.2], { el: [-0.2, 1, -0.4], fin: [0, -1, 0], palm: [-1, 0, 0] }), near('knee0', [3.5, 0.6, -0.6], { el: [-0.2, 1, -0.4], fin: [0, -1, 0], palm: [-1, 0, 0] })], { lean: 5, bend: 5 }), ...slow },
  legfront: { a: readyOne(), b: oneLeg(leg(46, 2, { point: 10 }), ONHIPS, { lean: -3 }), ...slow }, legbehind: { a: readyOne(), b: oneLeg(leg(-26, 3, { point: 25 }), ONHIPS, { lean: 9 }), ...slow },
  sideleg: { a: readyOne(), b: oneLeg(leg(0, 2, { out: 40, point: 5 }), ONHIPS, { hip: [0, H - 0.1, -0.6], side: -6 }), front: true }, sideleghold: { a: readyOne(), b: oneLeg(leg(0, 2, { out: 36, point: 5 }), ONHIPS, { hip: [0, H - 0.1, -0.6], side: -6 }), front: true, ...slow },
  kickbandleg: { a: readyOne(wallBoth()), b: oneLeg(leg(-26, 3, { point: 5 }), wallBoth(), { lean: 7 }), prop: 'bandankles', wall: 24 },
  onelegreach: through({ hip: [0, H, 1], legs: [foot(-4, 4, { heel: 34 }), foot(0, 1.2, { out: 2 })], arms: arm(60, 4, 80, 2) }, { hip: [-2, 38, 1], lean: 44, legs: [leg(-9, 4, { point: 25 }), foot(0, 1.2, { out: 2 })], arms: arm(104, 4, 108, 1) }, { hip: [-4, 37.4, 1], lean: 84, head: -14, legs: [leg(-6, 2, { point: 25 }), foot(0, 1.2, { out: 2 })], arms: arm(92, 4, 92, 1) }),
  taparound: steps([oneTap(3, 5), oneTap(17, 4), oneTap(3, 5), oneTap(0, 22), oneTap(3, 5), oneTap(-18, 4)], { pace: 800, still: 1, yaw: 44 }),
  ytree: through({ hip: [0, H], legs: F, arms: REST }, oneLeg(TREELEG, arm(30, 84, 40, 80, { c: true }), {}), oneLeg(TREELEG, TALL), { front: true, pace: 1300 }),
  ymountain: through(stand(REST, { legs: foot(0, 2.6, { out: 3 }) }), stand({ ...TPOSE, c: true }, { legs: foot(0, 2.6, { out: 3 }) }), stand(TALL, { legs: foot(0, 2.6, { out: 3 }) }), { front: true }),
  ywarrior1: through({ hip: [-4, 33], legs: W1LEGS, arms: ONHIPS }, { hip: [-2, 30], legs: W1LEGS, arms: arm(90, 8, 92, 2) }, { hip: [0, 28.2], lean: 4, bend: -8, legs: W1LEGS, arms: arm(174, 5, 182, -2) }),
  ywarrior2: { a: { hip: [0, 30.4], legs: W2LEGS, arms: ONHIPS }, b: { hip: [0, 25.6, 3.6], legs: W2LEGS, arms: TPOSE, look: 74 }, front: true, ...slow },
  ytriangle: { a: { hip: [0, 33.6], legs: [foot(0, 20, { out: 84 }), foot(0, 20, { out: 4 })], arms: TPOSE }, b: { hip: [0, 33.4, -2], tilt: 34, side: 38, legs: [foot(0, 20, { out: 84 }), foot(0, 20, { out: 4 })], arms: [near('ankle0', [2.2, 0, 11], { el: [0, 1, 0], fin: [0.1, 0.2, -1] }), arm(180, -2, 180, 0, { palm: [1, 0, 0] })], look: -40 }, front: true, ...slow },
  yboat: { a: { hip: [-10, 5], lean: -28, bend: 4, head: 4, legs: foot(16, 3.6), arms: near('kneeown', [-5, 2.6, -2], { el: [-0.5, 1, -0.5] }) }, b: { hip: [-10, 5.4], lean: -40, bend: 6, head: 6, legs: leg(84, 4, { point: 25 }), arms: near('kneeown', [-4.5, 3.8, -2.5], { el: [-0.5, 1, -0.5], fin: [1, 0, 0.1] }) }, ...slow },
  yforward: through(longSit({ arms: arm(172, 6, 178, 0) }), longSit({ lean: 12, bend: 18, arms: arm(112, 5, 100, 2) }), longSit({ lean: 30, bend: 50, head: 12, arms: hold([12.5, 5.6, 7.6], { el: [0, 1, 0.3], w: true, fin: [1, -0.1, -0.1] }) }), { mat: true }),
  spinereach: { a: longSit({ arms: arm(86, 3, 90, 0), legs: long(-16, 13) }), b: longSit({ lean: 14, bend: 70, head: 20, arms: arm(78, 3, 84, 0), legs: long(-16, 13) }), mat: true, pace: 1900, yaw: 38 },
  ybutterfly: { a: butterfly(0), b: butterfly(5), front: true, mat: true, pace: 2400 },
  easy: { a: CROSS(0, LAPHANDS), b: CROSS(0, LAPHANDS, { bend: -3, shrug: 0.5 }), front: true, mat: true, pace: 3200, eyes: 'closed' },
  resting: { a: CROSS(0, LAPHANDS), b: CROSS(0, LAPHANDS, { bend: -3, shrug: 0.5 }), front: true, mat: false, pace: 3400, eyes: 'closed' },
  seatside: { a: CROSS(0, [hold([0, 21, 1.5], { fin: [0.2, 1, 0], palm: [0, 0, -1], el: [-0.4, 1, 0.4], w: true }), arm(10, 172, 180, -20)], { side: 34 }), b: CROSS(0, [arm(10, 172, 180, -20), hold([0, 21, 1.5], { fin: [0.2, 1, 0], palm: [0, 0, -1], el: [-0.4, 1, 0.4], w: true })], { side: -34 }), front: true, mat: true, pace: 2600, eyes: 'closed', flow: [CROSS(0, [hold([0, 21, 1.5], { fin: [0.2, 1, 0], palm: [0, 0, -1], el: [-0.4, 1, 0.4], w: true }), arm(10, 172, 180, -20)], { side: 34 }), CROSS(0, LAPHANDS), CROSS(0, [arm(10, 172, 180, -20), hold([0, 21, 1.5], { fin: [0.2, 1, 0], palm: [0, 0, -1], el: [-0.4, 1, 0.4], w: true })], { side: -34 }), CROSS(0, LAPHANDS)], still: 0 },
  sittwist: { ...through(CROSS(0, LAPHANDS), CROSS(0, [arm(40, 10, 80, -14), arm(-10, 24, 40, 10)], { turn: -22 }), CROSS(0, [near('knee1', [-3.5, 3.4, 4], { el: [0.3, 1, -0.4], palm: [0, 0, -1] }), hold([-10, 7, 1.5], { fin: [-1, 0.3, 0], palm: [0, 0, -1], el: [-0.4, 1, 0.3], w: true })], { turn: -46, look: -26 }), { front: true, mat: true }) },
  ychild: { a: heels({ lean: 2, arms: near('kneeown', [-9, 0, 4], { el: [-0.5, 0.8, 0], fin: [1, 0, -0.2], palm: [0, 0, -1] }) }), b: heels({ lean: 86, bend: 20, head: -12, arms: floorHand(33.5, 7, { el: [0, 1, 0.4] }) }), mat: true, eyes: 'closed', ...slow },
  childpose: { a: heels({ lean: 86, bend: 20, head: -12, arms: floorHand(33.5, 7, { el: [0, 1, 0.4] }) }), b: heels({ lean: 87, bend: 21, head: -12, arms: floorHand(34.2, 7, { el: [0, 1, 0.4] }) }), mat: true, pace: 3000, eyes: 'closed' },
  lowlunge: { a: { hip: [-8, 20], legs: [foot(16, 4), onKnee(-12)], arms: LUNGEHAND }, b: { hip: [0, 15.2], lean: 12, bend: -16, legs: [foot(16, 4), onKnee(-12)], arms: LUNGEHAND }, mat: true, ...slow },
  legback: { a: { hip: [-4, 37.2], legs: [foot(8, 4, { heel: -24 }), foot(-5, 4)], arms: ONHIPS }, b: { hip: [-11, 33], lean: 56, head: -10, legs: [foot(10, 4, { heel: -28 }), foot(-5, 4)], arms: [near('knee0', [-5, 0.6, 7], { el: [-0.5, 1, 0], fin: [1, 0, -0.3], palm: [0, 0, -1] }), near('knee1', [-3, 0, 5], { el: [-0.5, 1, 0], fin: [1, 0, -0.3], palm: [0, 0, -1] })] }, ...slow },
  thighhold: { a: { ...readyOne([REST, wallHand(20, 58)]) }, b: oneLeg(leg(-5, 145, { point: 45 }), [near('ankle0', [0, 0.6, 2.4], { el: [-1, 0.5, 0.2], palm: [0, -1, 0] }), wallHand(20, 58)]), wall: 22.6, ...slow },
  calfwall: { a: { hip: [-9, 34], lean: 4, legs: [foot(4, 4, { out: 2 }), foot(-26, 4, { out: 2 })], arms: wallHand(19.4, 58) }, b: { hip: [-3.6, 30.6], lean: 14, legs: [foot(4, 4, { out: 2 }), foot(-26, 4, { out: 2 })], arms: wallHand(19.4, 56) }, wall: 22, ...slow },
  fold: { a: stand(REST), b: { hip: sit(-4, 12), lean: 90, bend: 46, head: 10, legs: F, arms: hold([7, 5, 4.6], { el: [0, 1, 0.2], fin: [0.2, 0, -1], palm: [-1, 0, 0] }) }, ...slow },
  neckturn: { a: stand(REST, { look: 62 }), b: stand(REST, { look: -62 }), pace: 2400, still: 0.9, yaw: 58 },
  neckside: { ...through(stand(REST), stand([arm(20, 118, 176, 6), REST]), stand([near('head', [0.6, -1.6, 8], { el: [0.1, 1, 0.3], fin: [0, -0.9, -0.5], fc: true, palm: [0, -0.4, -1], pc: true }), REST], { bow: 30 }), { front: true }) },
  armcross: { a: stand(REST), b: stand([arm(84, -46, 86, -52, { palm: [-1, 0, 0] }), near('chest', [13.6, 2, 2.6], { el: [0.3, 0.8, -1], fin: [-0.3, -0.4, 1], palm: [-1, 0, 0] })]), front: true, ...slow },
  armback: null,
  sidehold: through(stand(REST, { legs: APART }), stand([arm(20, 88, 30, 86, { c: true }), ONHIPS], { legs: APART }), stand([arm(8, 173, 180, -16, { c: true }), ONHIPS], { legs: APART, side: -34, hip: [0, 37.6, 2] }), { front: true }),
  sidestretch: { ...both(stand(TALL, { legs: APART, hip: [0, 37.6] }), stand(TALL, { legs: APART, side: 32, hip: [0, 37.6, -2] }), { front: true, pace: 1200 }) },
  chestopen: { a: stand(near('hip', [-7.4, 1.8, 1], { el: [-0.8, 1, 0] })), b: stand(near('hip', [-14, 1.8, 3.4], { el: [-0.5, 1, 0] }), { bend: -16, head: -8 }), pace: 2100, still: 1 }, chesthold: null,
  leanback: { a: stand(ONBACK(), {}), b: stand(ONBACK(), { hip: [2.4, 38], lean: -4, bend: -24, head: -14 }), pace: 2300, still: 1 },
  wristhold: { a: stand(wristPull(-10), { turn: 14 }), b: stand(wristPull(-72), { turn: 14 }), ...slow },
});
function wallBoth() { return wallHand(21.4, 58, 7); }
function ONBACK() { return near('hip', [-5.6, 5, 5.4], { el: [-1, 0.9, 0], fin: [0.1, -0.5, -1], fc: true, palm: [1, 0, 0], pc: true }); }
function oneTap(x, o) { return { hip: [x < -5 ? -0.6 : -1.6, 34.8, 1], lean: x < -5 ? 8 : 0, legs: [foot(x, o, { heel: x > 10 ? 14 : x < -5 ? 52 : 22, out: o > 10 ? 20 : 6 }), foot(0, 1.4, { out: 4 })], arms: ONHIPS }; }
function longSit(more) { return { hip: [-16, 5], legs: long(-16, 3.8), ...more }; }
function butterfly(o) { return { hip: [0, 5], bend: -2, legs: leg(84, 146, { out: 52 + o, rot: 88, point: 40 }), arms: near('ankleown', [3, 1, 2], { el: [-0.3, 1, 0], fin: [0.4, -1, -0.3] }) }; }
function heels(more) { return { hip: [-15.8, 11], legs: onKnee(0, 5.4), ...more }; }
MOVES.armback = through(stand(REST), stand([arm(8, 168, 180, 6), arm(8, 150, 170, 30)]), stand([arm(6, 174, 300, -40), near('head', [-7.4, -5, 2], { el: [-0.1, 1, 0.5], fin: [0, -1, 0.1], fc: true, palm: [0, 0, -1], pc: true })], { head: 6 }), { front: true });
MOVES.chesthold = rename(MOVES.chestopen, slow);
const HUGGED = near('kneeown', [-1, 1.4, 4.4], { el: [0.4, 1, -0.3], fin: [0.2, -1, 0.2], palm: [-1, 0, -0.4] });
MOVES.kneehug = { a: back0(HUGGED, leg(106, 112, { out: 4, point: 20 })), b: { hip: [2, 6.4], lean: -93, head: 12, legs: leg(128, 128, { out: 4, point: 20 }), arms: HUGGED }, mat: true, eyes: 'closed', ...slow };
MOVES.kneeschest = { a: { ...MOVES.kneehug.b, legs: leg(120, 124, { out: 4, point: 20 }) }, b: MOVES.kneehug.b, mat: true, pace: 2600, eyes: 'closed' };
const LIE = { hip: [-4, 5.3], lean: -90, head: 4, legs: long(-4, 3.6), arms: arm(262, 4, 266, 1) };
const CURL = { hip: [-4, 5.2], lean: -72, bend: 70, head: 14, legs: long(-4, 3.6), arms: arm(108, 4, 104, 0) };
const FOLD = { hip: [-4, 5], lean: 10, bend: 58, head: 12, legs: long(-4, 3.6), arms: arm(74, 4, 84, 0) };
const V = { hip: [-4, 5.3], lean: -42, bend: 6, head: 6, legs: leg(88, 2, { point: 45 }), arms: arm(112, 4, 114, 0) };
MOVES.rollup = { ...steps([LIE, CURL, FOLD, FOLD, CURL], { mat: true, pace: 1150, still: 1 }) };
MOVES.teaser = { ...steps([{ ...LIE, legs: leg(4, 2, { point: 45 }) }, { ...V, lean: -68, bend: 26, legs: leg(58, 2, { point: 45 }) }, V, V, { ...V, lean: -68, bend: 26, legs: leg(58, 2, { point: 45 }) }], { mat: true, pace: 1150, still: 2 }) };
MOVES.legpullin = { ...both(curled(40, { legs: leg(84, 84, { point: 30 }), arms: [SHIN(0), SHIN(1)] }), curled(40, { legs: [leg(118, 116, { point: 25 }), leg(38, 2, { point: 40 })], arms: [SHIN(0, 6), near('knee0', [1.5, 0.6, 3.4], { el: [0.2, 1, 0], palm: [0, 0, -1] })] })), pace: 1000, mat: true };
const SIDELEGS = (o) => [leg(4, 2, { out: o, point: 10 }), leg(4, 2, { point: 10 })];
const SIDEARMS = [hold([12, -13, 1.5], { fin: [0.4, -1, 0], palm: [0, 0, -1], el: [-0.4, -0.6, 1], w: true }), arm(96, 0, 96, 0, { palm: [0, 0, 1] })];
MOVES.sidelift = { a: { hip: [-4, 7.4], lean: 90, roll: -90, bow: -6, legs: SIDELEGS(-9), arms: [hold([14, 14, 1.5], { fin: [0.3, 1, 0], palm: [0, 0, -1], el: [-0.3, 0.4, 1], w: true }), SIDEARMS[1]] }, b: { hip: [-4, 7.4], lean: 90, roll: -90, bow: -6, legs: SIDELEGS(36), arms: [hold([14, 14, 1.5], { fin: [0.3, 1, 0], palm: [0, 0, -1], el: [-0.3, 0.4, 1], w: true }), SIDEARMS[1]] }, yaw: 14, mat: true };

// ---------- steps, cardio ----------
const SWING = (f) => [arm(f ? 34 : -34, 6, f ? 118 : 30, f ? -12 : 2), arm(f ? -34 : 34, 6, f ? 30 : 118, f ? 2 : -12)]; // elbows bent, one in front
const marching = (arms, more) => { const s = { hip: [0, H], legs: foot(0, 3), arms: arms ? arms[0] : arm(0, 6, 62, -4) }; return both(s, { hip: [0, H, 0.5], legs: [leg(86, 88, { point: 15 }), foot(0, 2.4, { out: 4 })], arms: arms ? arms[1] : SWING(false) }, { pace: 480, ...more }); };
const carry = (a) => [a, a];
const gait = (arms, more = {}) => { // one step: heel lands, the other leg passes, heel lands
  const k = more.wide ?? 1; const A = arms || [[arm(-20, 6, -4, 4), arm(20, 6, 36, 0)], [arm(-2, 6, 10, 3), arm(2, 6, 14, 3)]];
  const land = { hip: [0, 0], touch: 0, lean: 2, legs: [leg(25 * k, 5, { point: 0, out: more.line ? -6 : -1 }), leg(-17 * k, 14, { point: 4, out: more.line ? -6 : -1 })], arms: A[0], turn: arms ? 0 : 5 };
  const pass = { hip: [0, 0], touch: 0, lean: 2, legs: [leg(3, 6, { point: 2, out: more.line ? -6 : -1 }), leg(26 * k, 56 * k, { point: 10, out: more.line ? -4 : -1 })], arms: A[1] };
  return steps([land, pass, mirror(land), mirror(pass)], { cycle: true, pace: 310, still: 0, ...more });
};
const wings = carry(arm(12, 78, 14, 76, { palm: [0, 0, -1] }));
const onToes = (legs, arms, more) => ({ hip: [0, 0], touch: 0, legs, arms, ...more });
const run = (fast, more) => {
  const arms = [[arm(36, 4, 122, -14), arm(-48, 9, 22, 0)], [arm(-8, 6, 74, -6), arm(-8, 6, 74, -6)]];
  const fly = { hip: [0, 0], touch: 3.4, lean: 9, head: -4, legs: [leg(-16, 34, { point: 30 }), leg(56, 74, { point: 10 })], arms: arms[0], turn: -8 };
  const mid = { hip: [0, 0], touch: 0, lean: 9, head: -4, legs: [leg(26, 96, { point: 20 }), leg(22, 30, { point: 2 })], arms: arms[1] };
  return steps([fly, mid, mirror(fly), mirror(mid)], { cycle: true, pace: fast, still: 0, ...more });
};
const heelKicks = (more, hop) => both({ hip: [0, H], lean: 3, legs: foot(0, 3), arms: arm(8, 6, 96, -6) }, { hip: [0, hop ? 39.6 : H, 0.5], lean: 3, legs: [leg(-6, 124, { point: 35 }), foot(0, 2.4, { out: 4, heel: hop ? 26 : 0 })], arms: SWING(true) }, { pace: 480, ...more });
const together = (x, more) => ({ hip: [0, 37, x], lean: 5, legs: [foot(0, 4.6 + x), foot(0, 4.6 - x)], arms: ATCHEST(9, -5), ...more });
const sideSteps = (more) => steps([together(-6), { ...together(0), hip: [0, 35.6, 0], legs: [foot(0, 12), foot(0, 10.6)] }, together(6), { ...together(0), hip: [0, 35.6, 0], legs: [foot(0, 10.6), foot(0, 12)] }], { front: true, pace: 620, still: 1, ...more });
const guardL = near('chest', [10, 3.6, 5.5], { el: [0.1, 0.35, -1], palm: [-0.5, -1, 0] }); const GUARD = [guardL, guardL];
const STANCE = [foot(-9, 5.4, { heel: 24, out: 24 }), foot(9, 4.4, { out: 8 })];
const boxer = (arms, more) => ({ hip: [0, 36], lean: 5, legs: STANCE, arms, ...more });
const PUNCH = (k) => { const hit = arm(86, 0, 89, -5, { palm: [0, 0, -1] }); return k ? [guardL, hit] : [hit, guardL]; };
const groove = (o, arms, more) => ({ hip: [0, 36.2, o * 5], tilt: o * 7, side: o * -12, legs: [foot(0, 8, { heel: o < 0 ? 34 : 0, out: 14 }), foot(0, 8, { heel: o > 0 ? 34 : 0, out: 14 })], arms, ...more });
const hooping = (x, o) => ({ hip: [x, 37.6, o], lean: -x * 1.2, tilt: -o * 1.5, side: o * 3, legs: foot(1, 8.5, { out: 14 }), arms: arm(30, 80, 120, 62) });
const circling = (x, o) => ({ ...hooping(x, o), arms: ONHIPS });
const ROPEHANDS = arm(-6, 16, 62, 38, { palm: [0.3, 0, 1] });
const boxStep = (arms, prop) => { const box = { x: 16, w: 24, h: 10 }; const at = Array.isArray(arms) ? arms : [arms, arms]; return steps([
  { hip: [-7, H], legs: foot(-7, 4), arms: at }, { hip: [-3.4, 37], lean: 12, legs: [foot(11, 4, { z: 10 }), foot(-7, 4, { heel: 20 })], arms: at }, { hip: [11, 48.2], legs: foot(11, 4, { z: 10 }), arms: at }, { hip: [-3.4, 37], lean: 12, legs: [foot(11, 4, { z: 10 }), foot(-7, 4, { heel: 20 })], arms: at }], { box, prop, pace: 800, still: 1 }); };
Object.assign(MOVES, {
  march: marching(), kneelift: marching([ONHIPS, ONHIPS], { pace: 850 }), slowmarch: marching(null, { pace: 900 }), marchdb: marching([hang(), hang()], { prop: 'db', pace: 800 }), marchkb: marching([[hang(), ONHIPS], [hang(), ONHIPS]], { prop: 'kbA', pace: 800 }), marchband: marching([ONHIPS, ONHIPS], { prop: 'bandfeet', pace: 850 }),
  carrydb: gait(carry(hang()), { prop: 'db', wide: 0.7, pace: 420 }), carrykb: gait(carry([hang(), arm(0, 10, 4, 8)]), { prop: 'kbA', wide: 0.7, pace: 420 }), marchbag: gait(carry(arm(0, 11, 0, 11)), { prop: 'bags', wide: 0.7, pace: 420 }), onebagwalk: gait(carry([arm(0, 11, 0, 11), arm(0, 10, 4, 8)]), { prop: 'bagA', wide: 0.7, pace: 420 }),
  walk: gait(), linewalk: gait(wings, { line: true, wide: 0.55, pace: 560 }), backwalk: null,
  toewalk: toes(wings), toewalkdb: toes(carry(hang()), { prop: 'db' }),
  run: run(185), jog: run(215),
  heelkick: heelKicks(), fastheels: heelKicks({ fast: true, pace: 210 }, true),
  fastfeet: both({ hip: [-4, 34], lean: 20, head: -12, legs: foot(0, 6.4, { heel: 14 }), arms: arm(4, 8, 92, -6) }, { hip: [-4, 34.4, -2], lean: 20, head: -12, legs: [leg(54, 68, { point: 20, out: 4 }), foot(0, 6.4, { heel: 14 })], arms: [arm(-14, 8, 78, -6), arm(20, 8, 104, -6)] }, { fast: true, pace: 110 }),
  jacks: { a: { hip: [0, H], legs: foot(0, 2.8), arms: arm(4, 9, 8, 7) }, b: { hip: [0, 36], legs: foot(0, 15.6, { out: 14 }), arms: arm(8, 160, 12, 168) }, front: true, fast: true, hop: 4, pace: 520, slide: true },
  hop: { a: { hip: sit(16, 18), lean: 5, legs: foot(0, 3, { heel: 14 }), arms: arm(0, 8, 90, 0) }, b: { hip: [0.8, 44], lean: 2, legs: leg(5, 8, { point: 50 }), arms: arm(6, 8, 98, 0) }, fast: true, pace: 340 },
  skip: { a: { hip: sit(13, 14), lean: 2, legs: foot(0, 2.6, { heel: 12 }), arms: ROPEHANDS }, b: { hip: [0.6, 43.5], lean: 1, legs: leg(5, 9, { point: 45 }), arms: ROPEHANDS }, fast: true, pace: 330, prop: 'rope', still: 0.5 },
  skater: skating(), sidesteps: sideSteps(), sidestepband: sideSteps({ prop: 'bandankles' }),
  legswing: { a: oneLeg(leg(52, 4, { point: 5 }), [arm(20, 20, 30, 16), ONHIPS]), b: oneLeg(leg(-26, 10, { point: 15 }), [arm(20, 20, 30, 16), ONHIPS], { lean: 5 }), fast: true, pace: 820 },
  punch: steps([boxer(GUARD), boxer(PUNCH(1), { turn: 20 }), boxer(GUARD), boxer(PUNCH(0), { turn: -38, lean: 8, hip: [1.5, 35.8] }), boxer(GUARD), { hip: [5.5, 38, -2.6], lean: -16, legs: [leg(98, 14, { point: 0 }), foot(9, 1.6, { out: 20 })], arms: GUARD }], { pace: 330, still: 3, fast: true, fist: true }), fastpunch: null, softpunch: null,
  dance: steps([groove(-1, [arm(20, 120, 170, 20), ONHIPS]), groove(1, [arm(30, 60, 120, 40), ONHIPS]), groove(1, [ONHIPS, arm(20, 120, 170, 20)]), groove(-1, [ONHIPS, arm(30, 60, 120, 40)])], { front: true, pace: 430, hop: 1, fast: true, still: 0 }),
  zumba: steps([groove(-1, arm(20, 130, 170, 10)), groove(1, arm(20, 40, 92, 10)), groove(-1, [arm(30, 86, 30, 84), arm(40, 20, 130, -30)]), groove(1, [arm(40, 20, 130, -30), arm(30, 86, 30, 84)])], { front: true, pace: 400, hop: 1.4, fast: true, still: 0 }),
  aerobics: steps([together(-6, { arms: arm(8, 10, 120, 0) }), { ...together(0), hip: [0, 35.6, 0], legs: foot(0, 12), arms: arm(12, 84, 12, 82) }, together(6, { arms: arm(8, 10, 120, 0) }), { ...together(0), hip: [0, 35.6, 0], legs: foot(0, 12), arms: arm(10, 160, 180, 4) }], { front: true, pace: 520, fast: true, still: 1 }),
  hoop: steps([hooping(3, 0), hooping(0, 3.4), hooping(-2.6, 0), hooping(0, -3.4)], { front: true, cycle: true, pace: 190, prop: 'hoop', still: 1 }),
  hipcircle: steps([circling(4.4, 0), circling(0, 5), circling(-4, 0), circling(0, -5)], { front: true, cycle: true, pace: 620, still: 1 }),
  bodyturn: { a: stand(CROSSED, { turn: 44, legs: APART, hip: [0, 37.6] }), b: stand(CROSSED, { turn: -44, legs: APART, hip: [0, 37.6] }), front: true, pace: 1300 },
  shoulderroll: { ...shoulderRoll((more) => stand(REST, more)), yaw: 50 },
  stepup: boxStep(arm(0, 8, 26, 2)), stepupdb: boxStep(hang(), 'db'), stepupkb: boxStep([hang(), ONHIPS], 'kbA'),
  toepush: { a: longSit({ lean: -6, arms: near('chest', [13, 2.4, -10], { el: [-0.6, 0.8, -0.6] }), legs: [long(-16, 3, { heel: -92 }), long(-16, 4)] }), b: longSit({ lean: -6, arms: near('chest', [13, 2.4, -10], { el: [-0.6, 0.8, -0.6] }), legs: [long(-16, 3, { heel: -42 }), long(-16, 4)] }), prop: 'bandtoes' },
  warrior: null, surya: null,
  hello: (() => { // the arm goes up at the side, waves, and comes down the same way
    const at = (first, bow = 0) => stand([REST, first], { bow, legs: foot(0, 5) });
    const side = at(arm(12, 52, 30, 80)); const out = at(arm(20, 96, 172, 16, { palm: [1, 0, 0] }), -7); const inn = at(arm(20, 96, 180, -22, { palm: [1, 0, 0] }), -7);
    return steps([at(REST), side, out, inn, out, inn, side, at(REST), at(REST)], { front: true, face: 9, pace: 430, fast: true, still: 2 });
  })(),
});
function toes(arms, more) { const k = { point: 36 }; const land = onToes([leg(15, 6, { point: 38, out: -2 }), leg(-12, 6, { point: 42, out: -2 })], arms[0]); const pass = onToes([leg(1, 5, { point: 40, out: -2 }), leg(16, 36, { ...k, out: -2 })], arms[1]); return steps([land, pass, mirror(land), mirror(pass)], { cycle: true, pace: 380, still: 0, ...more }); }
function skating() { const s = { hip: [0, 28, -11], lean: 34, head: -18, side: -6, turn: -14, legs: [leg(6, 62, { out: -20, point: 25 }), foot(0, 15, { out: 6 })], arms: [arm(50, -10, 60, -20), arm(-34, 12, -20, 10)] }; const mid = { hip: [0, 41, 0], lean: 14, head: -8, legs: leg(16, 26, { out: 16, point: 35 }), arms: arm(8, 14, 50, 4) }; return steps([s, mid, mirror(s), mirror(mid)], { front: true, cycle: true, pace: 330, still: 0 }); }
MOVES.backwalk = { ...MOVES.linewalk, flow: [...MOVES.linewalk.flow].reverse() };
MOVES.fastpunch = { ...MOVES.punch, flow: MOVES.punch.flow.slice(0, 4), pace: 210 };
MOVES.softpunch = { ...MOVES.punch, flow: MOVES.punch.flow.slice(0, 4), pace: 560 };
const W2 = MOVES.ywarrior2.b; const W2M = mirror(W2); const OPEN = { hip: [0, 31.5], legs: [foot(0, 24, { out: 30 }), foot(0, 24, { out: 30 })], arms: TPOSE };
MOVES.warrior = steps([stand(REST), OPEN, W2, W2, OPEN, W2M, W2M, OPEN], { front: true, pace: 1100, still: 2 });
// Surya Namaskar, all steps with the right leg
const SX = 16; const SUNFOLD = { hip: sit(-4, 10, SX), lean: 96, bend: 54, head: 12, legs: foot(SX, 3), arms: floorHand(26, 7.4, { el: [0.2, 1, 0.3] }) };
const SUNHAND = floorHand(26, 8);
const SUNLUNGE = { hip: [-2.5, 14.4], lean: 34, bend: 44, head: -24, legs: [foot(SX, 4), onKnee(-15.6, 4, { toes: false })], arms: floorHand(26, 9) };
MOVES.surya = steps([
  stand(near('chest', [8.6, 1.1, -3], { el: [0.1, 1, -0.6], fin: [0.3, 0, 1], palm: [0, -1, 0] }), { hip: [SX, H], legs: foot(SX, 3) }),
  stand(arm(184, 4, 190, -2), { hip: [SX + 1.6, 38], bend: -20, head: -10, legs: foot(SX, 3) }),
  SUNFOLD, SUNLUNGE,
  { up: TOP, head: -8, legs: foot(-35, 3.8, { heel: 82, out: 0 }), arms: SUNHAND },
  { hip: [-3.4, 6.2], lean: 82, head: -10, legs: leg(6, 3, { point: 60 }), arms: SUNHAND },
  { hip: [0, 5.4], lean: 90, bend: -60, head: -10, legs: PRONE, arms: floorHand(20.5, 8, { el: [-1, 0.25, 0.25] }) },
  DOG(-35, 26, { up: 55 }), SUNLUNGE, SUNFOLD,
  stand(arm(184, 4, 190, -2), { hip: [SX + 1.6, 38], bend: -20, head: -10, legs: foot(SX, 3) })], { pace: 1400, mat: true, still: 7 });
// The same movement with another name, weight or speed
MOVES.slowcalf = rename(MOVES.calf, { pace: 2800 });
for (const [name, prop, arms] of [['calfdb', 'db', hang()], ['calfkb', 'kb', hold([7.5, 1.9, 36.6])], ['calfbag', 'bag', hold([8.5, 2.4, 36.4])], ['calfband', 'bandfoot', arm(0, 13, 2, 9)]]) {
  const higher = arms.at ? { ...arms, at: [arms.at[0] + 3.2, arms.at[1], arms.at[2] + 2.3] } : arms;
  MOVES[name] = { a: { up: 90, legs: F, arms }, b: { up: 90, legs: foot(0, 4.6, { heel: 44 }), arms: higher }, prop };
}
for (const [name, prop] of [['onecalfdb', 'dbA'], ['onecalfkb', 'kbA'], ['onecalfband', 'bandfootB']]) MOVES[name] = { ...MOVES.onecalf, a: { ...MOVES.onecalf.a, arms: [hang(), wallHand(20, 54)] }, b: { ...MOVES.onecalf.b, arms: [hang(), wallHand(20, 56)] }, prop };
MOVES.suitcasekb = rename(MOVES.suitcasedb, { prop: 'kbA' });
MOVES.suitcasebag = { ...MOVES.suitcasedb, prop: 'bagA', a: { ...MOVES.suitcasedb.a, arms: [arm(0, 11, 0, 11), arm(0, 12, 2, 8)] }, b: { ...MOVES.suitcasedb.b, hip: sit(12, 54), lean: 44, arms: [arm(-2, 13, 0, 12), arm(0, 12, 2, 8)] } };
MOVES.ycatcow = rename(MOVES.catcow, { pace: 2300 });
MOVES.seatcurlbottle = rename(MOVES.seatcurl, { prop: 'bottleA' });
MOVES.flybottle = rename(MOVES.flydb, { prop: 'bottles' });
// ---------- more HIIT moves and more for every body part ----------
const AIR = (legs, arms, more) => ({ hip: [0, 0], touch: 9, legs, arms, ...more }); // both feet off the floor
const WIDE = (o = 15, more) => foot(0, o, { out: 14, ...more });
const PUMP = (k) => [arm(k ? 44 : -44, 5, k ? 128 : 40, k ? -12 : 0), arm(k ? -44 : 44, 5, k ? 40 : 128, k ? 0 : -12)]; // the arms of a fast run
const quickKnees = (knee, more) => both({ hip: [0, 39.4], lean: 3, legs: foot(0, 3, { heel: 18 }), arms: arm(4, 6, 86, -4) }, { hip: [0, 39.8, 0.5], lean: 2, legs: [leg(knee, knee + 6, { point: 15 }), foot(0, 2.4, { out: 4, heel: 24 })], arms: PUMP(false) }, { fast: true, pace: 200, ...more });
const plankWith = (legs, more) => planked(legs, more);
const TOESAT = (x, o = 3.6, more) => foot(x, o, { heel: 82, out: 0, ...more });
const TUCKED = (arms = floorHand(26, 5), x = 14) => ({ hip: [x - 10, 17], lean: 46, bend: 46, head: -16, legs: foot(x, 6.5, { heel: 20 }), arms });
const BACKPLANK = { up: TOP, head: -10, legs: foot(-35, 3.8, { heel: 82, out: 0 }), arms: floorHand(26, 8) };
const UPAT = (x, arms = REST) => stand(arms, { hip: [x, H], legs: foot(x) });
const leap = (x, o, arms, legs = leg(6, 12, { point: 50 })) => ({ hip: [x, 46, o], lean: 4, legs, arms });
const split = (k, arms) => { const p = { hip: [-7.6, 22.5], lean: 6, legs: [front, back(58)], arms }; return k ? mirror(p) : p; };
const CRAB = (more) => ({ hip: [-2, 15], lean: -62, head: 14, legs: foot(17, 5), arms: hold([-23, 9.5, 1.5], { fin: [-0.9, 0.4, 0], palm: [0, 0, -1], el: [-0.6, 0.9, 0.4], w: true }), ...more });
const BEAR = (legs = [foot(-22, 4, { heel: 60, out: 0 }), foot(-22, 4, { heel: 60, out: 0 })], arms = floorHand(14.5, 7.4), more) => ({ hip: [-12, 23.5], lean: 78, head: -12, legs, arms, ...more });
const ENERGY = stand(arm(26, 24, 138, -18), { hip: [0, 37.6], legs: foot(0, 7) });
const SIT = (lean, more) => ({ hip: [-10, 5], lean, legs: foot(13, 4.4), ...more });

Object.assign(MOVES, {
  // fast and standing
  highknees: quickKnees(92), sprintspot: quickKnees(66, { pace: 150 }),
  sealjacks: { a: { hip: [0, H], legs: foot(0, 2.8), arms: arm(88, 4, 90, 0, { palm: [0, -1, 0] }) }, b: { hip: [0, 36], legs: WIDE(), arms: arm(84, 86, 88, 82, { palm: [1, 0, 0] }) }, front: true, fast: true, hop: 4, pace: 520, slide: true },
  stepjacks: both({ hip: [0, H], legs: foot(0, 3.4), arms: arm(4, 9, 8, 7) }, { hip: [0, 37.4, 3], legs: [foot(0, 16, { out: 16, heel: 16 }), foot(0, 3.4)], arms: arm(8, 158, 12, 166) }, { front: true, pace: 620, slide: true }),
  crossjacks: steps([{ hip: [0, 36], legs: WIDE(14), arms: arm(84, 84, 88, 82) }, { hip: [0, 37.6], legs: [foot(3.4, -2.4, { out: 2 }), foot(-3.4, -2.4, { out: 2 })], arms: [arm(84, -6, 86, -26), arm(70, -6, 74, -26)] }, { hip: [0, 36], legs: WIDE(14), arms: arm(84, 84, 88, 82) }, { hip: [0, 37.6], legs: [foot(-3.4, -2.4, { out: 2 }), foot(3.4, -2.4, { out: 2 })], arms: [arm(70, -6, 74, -26), arm(84, -6, 86, -26)] }], { front: true, fast: true, pace: 480, hop: 3, still: 0, slide: true }),
  squatjacks: { a: { hip: [0, 31], lean: 24, head: -14, legs: foot(0, 3.4), arms: ATCHEST(9, -5) }, b: { hip: [-4, 23], lean: 32, head: -18, legs: WIDE(15, { out: 20 }), arms: ATCHEST(9.5, -5) }, front: true, fast: true, hop: 3, pace: 560, slide: true },
  starjump: steps([{ hip: [-4, 22], lean: 42, head: -20, legs: foot(0, 6), arms: arm(20, 6, 40, -8) }, { hip: [1, 40.4], legs: foot(0, 7, { heel: 48 }), arms: arm(20, 60, 24, 64) }, { hip: [0, 49], legs: leg(0, 4, { out: 26, point: 45 }), arms: arm(10, 138, 14, 142) }, { hip: [1, 40.4], legs: foot(0, 7, { heel: 48 }), arms: arm(20, 60, 24, 64) }], { front: true, cycle: true, pace: 330, still: 2 }),
  tuckjump: steps([{ hip: sit(18, 44), lean: 26, head: -12, legs: F, arms: arm(-30, 8, -12, 4) }, { hip: [1.6, 41], lean: 4, legs: foot(0, 4.6, { heel: 48 }), arms: arm(60, 8, 96, 0) }, { hip: [1, 50], lean: 8, bend: 8, legs: leg(104, 108, { point: 20 }), arms: arm(62, 12, 92, 4) }, { hip: [1.6, 41], lean: 6, legs: foot(0, 4.6, { heel: 42 }), arms: arm(40, 8, 70, 0) }], { cycle: true, pace: 330, still: 2 }),
  lungejump: steps([split(0, [arm(-30, 8, 50, 0), arm(40, 6, 124, -8)]), leap(-6, 0, arm(20, 8, 100, -6), [leg(20, 24, { point: 40 }), leg(-4, 24, { point: 40 })]), split(1, [arm(-30, 8, 50, 0), arm(40, 6, 124, -8)]), leap(-6, 0, arm(20, 8, 100, -6), [leg(-4, 24, { point: 40 }), leg(20, 24, { point: 40 })])], { cycle: true, pace: 360, still: 0 }),
  lateralhop: steps([{ hip: [0, 34.4, 9], lean: 12, legs: [foot(0, 11.6), foot(0, -6.4)], arms: arm(10, 10, 96, -4) }, leap(0, 0, arm(24, 12, 104, -4), leg(20, 34, { point: 30 })), { hip: [0, 34.4, -9], lean: 12, legs: [foot(0, -6.4), foot(0, 11.6)], arms: arm(10, 10, 96, -4) }, leap(0, 0, arm(24, 12, 104, -4), leg(20, 34, { point: 30 }))], { front: true, cycle: true, pace: 300, still: 0 }),
  fronthop: steps([{ hip: [-9, 35.6], lean: 8, legs: foot(-9, 3), arms: arm(-16, 8, 60, 0) }, leap(0, 0, arm(30, 8, 104, 0), leg(20, 32, { point: 30 })), { hip: [8.4, 35.6], lean: 8, legs: foot(9, 3), arms: arm(20, 8, 98, 0) }, leap(0, 0, arm(6, 8, 84, 0), leg(20, 32, { point: 30 }))], { cycle: true, pace: 310, still: 0 }),
  oneleghop: { a: { hip: [-1, 35.4, 1], lean: 8, legs: [leg(20, 70, { point: 30 }), foot(0, 1.4, { out: 4, heel: 12 })], arms: arm(6, 12, 84, 0) }, b: { hip: [0.6, 42.6, 1], lean: 3, legs: [leg(24, 74, { point: 30 }), leg(5, 8, { point: 48 })], arms: arm(16, 14, 98, 0) }, fast: true, pace: 380 },
  popsquat: steps([{ hip: [0, 37], legs: foot(0, 3), arms: ATCHEST(9, -5) }, leap(0, 0, ATCHEST(9, -5), leg(6, 10, { out: 8, point: 45 })), { hip: [-6, 20], lean: 50, head: -24, legs: WIDE(14, { out: 20 }), arms: [hold([10, 2, 8.5], { el: [0, 1, 0.4] }), ATCHEST(9, -5)] }, leap(0, 0, ATCHEST(9, -5), leg(6, 10, { out: 8, point: 45 })), { hip: [0, 37], legs: foot(0, 3), arms: ATCHEST(9, -5) }, leap(0, 0, ATCHEST(9, -5), leg(6, 10, { out: 8, point: 45 })), { hip: [-6, 20], lean: 50, head: -24, legs: WIDE(14, { out: 20 }), arms: [ATCHEST(9, -5), hold([10, 2, 8.5], { el: [0, 1, 0.4] })] }, leap(0, 0, ATCHEST(9, -5), leg(6, 10, { out: 8, point: 45 }))], { front: true, cycle: true, pace: 360, still: 2, slide: true }),
  steptap: both({ hip: [-4, H, -0.4], legs: [foot(9.6, 4, { z: 10, heel: 10 }), foot(-4, 2.4, { out: 4 })], arms: PUMP(false) }, { hip: [-4, 39.4], legs: [leg(28, 40, { point: 20 }), leg(28, 40, { point: 20 })], arms: arm(0, 6, 84, -4) }, { box: { x: 16, w: 24, h: 10 }, fast: true, pace: 260 }),
  stepjump: { ...steps([{ hip: [-15, 27], lean: 34, head: -14, legs: foot(-11, 5), arms: arm(-34, 8, -16, 4) }, { hip: [1, 50], lean: 12, legs: leg(62, 78, { point: 15 }), arms: arm(80, 8, 110, 0) }, { hip: [11, 38.5], lean: 26, head: -10, legs: foot(14, 5, { z: 10 }), arms: arm(70, 6, 90, 0) }, { hip: [14, 48.2], legs: foot(14, 5, { z: 10 }), arms: REST }, { hip: [3, 38], lean: 16, legs: [foot(14, 5, { z: 10 }), foot(-9, 5, { heel: 30 })], arms: REST }, { hip: [-11, H], legs: foot(-11, 5), arms: REST }], { box: { x: 17, w: 24, h: 10 }, pace: 560, still: 2 }) },
  curtsy: both({ hip: [0, H], legs: foot(0, 5), arms: ATCHEST(9, -5) }, { hip: [-4, 25, 0], lean: 18, head: -8, legs: [foot(4, 5, { out: 14 }), foot(-20, -7, { heel: 56, out: 20 })], arms: ATCHEST(10, -5) }, { front: true, pace: 950 }),
  shuffle: steps([{ hip: [-4, 29, 10], lean: 30, head: -18, legs: [foot(0, 20, { out: 10 }), foot(0, -1)], arms: ATCHEST(10, -5) }, { hip: [-6, 21.5, 11], lean: 62, head: -24, legs: [foot(0, 22, { out: 12 }), foot(0, 0)], arms: [arm(20, 10, 50, -10), hold([12, -6, 5.5], { el: [0, 1, 0.4] })] }, { hip: [-4, 29, 0], lean: 30, head: -18, legs: foot(0, 9), arms: ATCHEST(10, -5) }, { hip: [-4, 29, -10], lean: 30, head: -18, legs: [foot(0, -1), foot(0, 20, { out: 10 })], arms: ATCHEST(10, -5) }, { hip: [-6, 21.5, -11], lean: 62, head: -24, legs: [foot(0, 0), foot(0, 22, { out: 12 })], arms: [hold([12, -6, 5.5], { el: [0, 1, 0.4] }), arm(20, 10, 50, -10)] }, { hip: [-4, 29, 0], lean: 30, head: -18, legs: foot(0, 9), arms: ATCHEST(10, -5) }], { front: true, pace: 420, still: 2, slide: true }),
  squatkick: both(low([guardL, guardL], { lean: 34 }), { hip: [-2, 38, 0.6], lean: -12, legs: [leg(84, 10, { point: 0 }), foot(0, 1.8, { out: 12 })], arms: [guardL, guardL] }, { pace: 760, fast: true, still: 1, fist: true }),
  squatpunch: both({ hip: sit(20, 60), lean: 28, head: -14, legs: F, arms: GUARD }, { hip: [0, 37.4], turn: -30, legs: [foot(0, 5), foot(0, 5, { heel: 20 })], arms: PUNCH(1) }, { pace: 560, fast: true, still: 1, fist: true }),
  uppercut: both(boxer(GUARD, { hip: [-1, 33], lean: 10 }), boxer([arm(60, -4, 160, -8, { palm: [-1, 0, 0] }), guardL], { turn: -30 }), { pace: 380, fast: true, still: 1, fist: true }),
  frontkick: both({ hip: [-2, 36.6], legs: [foot(-8, 4, { heel: 26 }), foot(4, 3.4, { out: 10 })], arms: GUARD }, { hip: [-1, 38, 0], lean: -14, legs: [leg(88, 12, { point: 0 }), foot(2, 1.8, { out: 14 })], arms: GUARD }, { pace: 480, fast: true, still: 1, fist: true }),
  sidekick: both({ hip: [0, 36.4], legs: foot(0, 7), arms: GUARD }, { hip: [0, 37.8, -2], side: -22, legs: [leg(14, 8, { out: 66, point: 0 }), foot(0, 1, { out: 30 })], arms: GUARD }, { front: true, pace: 620, fast: true, still: 1, fist: true }),
  crossknee: both({ hip: [0, H], legs: foot(0, 5), arms: near('head', [-1.4, 6.6, 0.4], { el: [0.2, 1, 0.3], fin: [-0.45, -0.9, 0.35], fc: true, palm: [0.3, -1, 0], pc: true }) }, { hip: [0, 37.6, 0.8], bend: 26, turn: -34, legs: [leg(104, 104, { point: 15 }), foot(0, 2, { out: 6 })], arms: near('head', [-1.4, 6.6, 0.4], { el: [0.5, 1, -0.1], fin: [-0.45, -0.9, 0.35], fc: true, palm: [0.3, -1, 0], pc: true }) }, { pace: 560, fast: true, still: 1 }),
  sidecrunch: both({ hip: [0, H], legs: foot(0, 5), arms: near('head', [-1.4, 6.6, 0.4], { el: [0.2, 1, 0.3], fin: [-0.45, -0.9, 0.35], fc: true, palm: [0.3, -1, 0], pc: true }) }, { hip: [0, 37.8, -0.4], side: 24, legs: [leg(70, 92, { out: 52, rot: 50, point: 15 }), foot(0, 2, { out: 6 })], arms: near('head', [-1.4, 6.6, 0.4], { el: [0.2, 1, 0.3], fin: [-0.45, -0.9, 0.35], fc: true, palm: [0.3, -1, 0], pc: true }) }, { front: true, pace: 620, fast: true, still: 1 }),

  // fast and on the floor
  crossclimber: both(planked(TOES), planked([leg(112, 104, { out: -24, point: 20 }), TOES], { tilt: 0, turn: -8 }), { fast: true, pace: 420, still: 1 }),
  widetoes: null,
  plankjacks: { a: planked(TOESAT(-38, 3)), b: planked(TOESAT(-35.6, 14)), fast: true, pace: 480, mat: true, slide: true, yaw: 46 },
  plankupdown: steps([planked(TOES), { up: 13.8, head: -8, roll: 0, legs: TOES, arms: [{ elbow: [25, 6.6, 2.2], fore: [1, -0.12, 0], palm: [0, -1, -0.4] }, floorHand(28, 9, { el: [-1, 1, 0.3] })], turn: -16 }, { up: 11.6, head: -6, legs: TOES, arms: ELBOWS }, { up: 13.8, head: -8, legs: TOES, arms: [floorHand(28, 9, { el: [-1, 1, 0.3] }), { elbow: [25, 6.6, 2.2], fore: [1, -0.12, 0], palm: [0, -1, -0.4] }], turn: 16 }], { pace: 620, still: 2 }),
  squatthrust: steps([TUCKED(), BACKPLANK], { fast: true, pace: 560, mat: true, still: 1 }),
  halfburpee: steps([UPAT(14), TUCKED(), { ...BACKPLANK, legs: [foot(-35, 3.8, { heel: 82, out: 0 }), foot(6, 5, { heel: 30 })], up: undefined, hip: [-2, 19.6], lean: 66, bend: 10 }, BACKPLANK, { ...BACKPLANK, legs: [foot(6, 5, { heel: 30 }), foot(-35, 3.8, { heel: 82, out: 0 })], up: undefined, hip: [-2, 19.6], lean: 66, bend: 10 }, TUCKED()], { pace: 760, mat: true, still: 3 }),
  burpeepush: steps([UPAT(14), TUCKED(), BACKPLANK, { ...BACKPLANK, up: 4.5, head: -12 }, BACKPLANK, TUCKED(), { hip: sit(20, 46, 14), lean: 24, head: -8, legs: foot(14), arms: arm(62, 14, 80, 4) }, { hip: [14, 48], legs: leg(3, 8, { point: 50 }), arms: arm(168, 8, 174, 2) }], { pace: 640, still: 3, mat: true }),
  bearcrawl: both(BEAR(), BEAR([foot(-22, 4, { heel: 60, out: 0 }), foot(-14, 4, { heel: 60, out: 0 })], [floorHand(21, 7.4), floorHand(13, 7.4)]), { pace: 520, mat: true, still: 1, slide: true }),
  bearhold: { a: BEAR(), b: BEAR(undefined, undefined, { hip: [-12, 24] }), pace: 1900, mat: true },
  beartaps: both(BEAR(), BEAR(undefined, [near('chest', [5.6, -6.2, 1], { el: [0.3, 0.9, -0.6], fin: [0.2, -1, 0.1], fc: true, palm: [-1, 0, 0], pc: true }), floorHand(14.5, 6)]), { pace: 680, mat: true, still: 1 }),
  inchworm: steps([UPAT(-26), { hip: [-29, 36], lean: 92, bend: 44, head: 8, legs: foot(-26), arms: hold([-16, 7, 3], { fin: [1, 0, -0.4], palm: [0, 0, -1], el: [0, 1, 0], w: true }) }, { up: 72, lean: 104, legs: foot(-26, 4, { heel: 44, out: 0 }), arms: floorHand(12, 7.6, { el: [-0.5, 1, 0] }) }, { up: TOP, head: -10, legs: foot(-26, 3.8, { heel: 82, out: 0 }), arms: floorHand(35, 8) }, { up: 72, lean: 104, legs: foot(-26, 4, { heel: 44, out: 0 }), arms: floorHand(12, 7.6, { el: [-0.5, 1, 0] }) }, { hip: [-29, 36], lean: 92, bend: 44, head: 8, legs: foot(-26), arms: hold([-16, 7, 3], { fin: [1, 0, -0.4], palm: [0, 0, -1], el: [0, 1, 0], w: true }) }], { pace: 900, mat: true, still: 2 }),
  crabtouch: both(CRAB(), CRAB({ hip: [-2, 17], legs: [leg(104, 14, { point: 0 }), foot(17, 5)], arms: [hold([-23, 9.5, 1.5], { fin: [-0.9, 0.4, 0], palm: [0, 0, -1], el: [-0.6, 0.9, 0.4], w: true }), arm(104, -10, 108, -16)], lean: -56, bend: 4 }), { pace: 720, mat: true, still: 1, fast: true }),
  frogjump: steps([{ hip: [-9, 14], lean: 46, bend: 10, head: -18, legs: foot(-4, 9, { out: 32, heel: 24 }), arms: hold([6, 3.4, 4.5], { el: [0, 1, 0.3], fin: [0.4, 0, -1], palm: [-1, 0, 0] }) }, { hip: [-1.6, 40.2], lean: 6, legs: foot(-3, 8, { heel: 48, out: 20 }), arms: arm(80, 10, 110, 0) }, { hip: [1, 50], legs: leg(6, 14, { out: 8, point: 48 }), arms: arm(150, 12, 160, 4) }, { hip: [-1.6, 40.2], lean: 6, legs: foot(-3, 8, { heel: 48, out: 20 }), arms: arm(70, 10, 100, 0) }], { cycle: true, pace: 380, still: 0, mat: false }),

  // with weights, fast
  dbsnatch: steps([{ hip: [-6, 24], lean: 52, head: -18, legs: foot(0, 9, { out: 16 }), arms: [hold([5, 0, 15], { palm: [-1, 0, 0] }), ONHIPS] }, { hip: [0, H], legs: foot(0, 9, { out: 16 }), arms: [near('chest', [8.6, 6, -3], { el: [0.05, 1, 0.5] }), ONHIPS] }, { hip: [0, 37.6], legs: foot(0, 9, { out: 16 }), arms: [arm(10, 174, 180, 2, { palm: [1, 0, 0] }), ONHIPS] }, { hip: [0, H], legs: foot(0, 9, { out: 16 }), arms: [near('chest', [8.6, 6, -3], { el: [0.05, 1, 0.5] }), ONHIPS] }], { prop: 'dbA', pace: 640, still: 2 }),
  dbcleanpress: steps([hinged(hold([5, 7, 18], { palm: [-1, 0, 0] }), { lean: 64 }), stand(arm(4, 12, 160, 0)), stand(PRESSTOP), stand(arm(4, 12, 160, 0))], { prop: 'db', pace: 780, still: 2 }),
  dbswing: { a: hinged(hold([-5, 1.9, 24]), { lean: 62, legs: foot(0, 9) }), b: stand(hold([24, 1.9, 58.5]), { legs: foot(0, 9) }), swing: true, prop: 'db1', fast: true, pace: 760 },
  renegade: { a: planked(TOESAT(-38, 8), { arms: [hold([23, 8, 5.6], { fin: [0, 0, -1], palm: [0, -1, 0], el: [-1, 0.6, 0] }), floorHand(23, 5)] }), b: planked(TOESAT(-38, 8), { turn: 6, arms: [arm(-98, 14, 4, 2, { palm: [0, -1, 0] }), floorHand(23, 5)] }), prop: 'dbA', pace: 1100, mat: true },
  kbclean: steps([{ hip: [-6, 26], lean: 50, head: -16, legs: foot(0, 8.5), arms: [hold([4, 3, 24]), arm(-20, 30, -10, 24)] }, { hip: [0, 37.6], legs: foot(0, 8.5), arms: [near('chest', [11, 5, -8], { el: [-0.3, 0.8, -0.4] }), REST] }, stand([arm(22, 20, 168, -14, { palm: [-0.2, -1, 0] }), REST], { legs: foot(0, 8.5) }), { hip: [0, 37.6], legs: foot(0, 8.5), arms: [near('chest', [11, 5, -8], { el: [-0.3, 0.8, -0.4] }), REST] }], { prop: 'kbrack', pace: 620, still: 2 }),

  // legs
  bulgarian: null, bulgariandb: null,
  frontlunge: both({ ...stand(ONHIPS), hip: [-9, H], legs: foot(-9, 4.4) }, { hip: [1, 20.9], lean: 4, legs: [foot(20, 4.4), { x: -22, o: 4.4, heel: 58, out: 2 }], arms: ONHIPS }, { pace: 1200 }),
  lungeturn: both({ ...stand(ATCHEST(9, -5)), hip: [-9, H], legs: foot(-9, 4.4) }, { hip: [1, 21.4], lean: 4, turn: 40, legs: [foot(20, 4.4), { x: -22, o: 4.4, heel: 58, out: 2 }], arms: ATCHEST(10, -5) }, { pace: 1300 }),
  narrowsquat: { a: stand(arm(30, 4, 50, 0), { legs: foot(0, 2.2, { out: 2 }) }), b: low(arm(86, 3, 90, 0), { hip: sit(30, 80), lean: 40, legs: foot(0, 2.2, { out: 2 }) }) },
  cossack: both({ hip: [0, 32], legs: foot(0, 21, { out: 16 }), arms: ATCHEST(9, -5) }, { hip: [-8, 17, 15], lean: 40, head: -22, legs: [foot(0, 21, { out: 24 }), foot(0, 21, { out: 12 })], arms: ATCHEST(10, -5) }, { front: true, pace: 1400 }),
  onelegsit: { a: { hip: [0, H, 1], legs: [leg(34, 4, { point: 0 }), foot(0, 1.4, { out: 4 })], arms: arm(70, 6, 84, 0) }, b: { hip: [-16, 22, 1], lean: 34, head: -14, legs: [leg(74, 6, { point: 0 }), foot(0, 1.4, { out: 4 })], arms: arm(92, 4, 94, 0) }, box: { x: -21, w: 20, h: 16.6 } },
  standup: steps([{ hip: [0, H], legs: foot(0, 4.6), arms: ATCHEST(9, -5) }, { hip: [-5, 20.6], lean: 6, legs: [foot(4, 4.6), onKnee(-7)], arms: ATCHEST(9, -5) }, { hip: [-7, 20.6], lean: 2, legs: onKnee(-7), arms: ATCHEST(9, -5) }, { hip: [-5, 20.6], lean: 6, legs: [onKnee(-7), foot(4, 4.6)], arms: ATCHEST(9, -5) }], { pace: 900, still: 1, mat: true }),
  onewallsit: { a: { hip: [-17.6, 20.8], legs: F, arms: hang() }, b: { hip: [-17.6, 20.8], legs: [leg(88, 8, { point: 0 }), F], arms: hang() }, wall: -23.4, hold: true, pace: 2300 },
  hamslide: { a: { neck: DOWNNECK, lean: -114, bend: 4, head: 32, legs: foot(18, 4.6, { heel: -20 }), arms: BYSIDE }, b: { neck: DOWNNECK, lean: -102, bend: 2, head: 24, legs: foot(34, 4.6, { heel: -42 }), arms: BYSIDE }, pace: 1800, mat: true },
  dbfrontsquat: { a: stand(arm(30, 14, 172, 0)), b: low(arm(44, 14, 174, 0), { lean: 32 }), prop: 'db' },
  sidelungedb: null,
  // glutes
  frogpump: { a: { neck: DOWNNECK, lean: -91.2, head: 8, legs: foot(15, 3.2, { out: 48 }), arms: BYSIDE }, b: { neck: DOWNNECK, lean: -116, bend: 6, head: 33, legs: foot(15, 3.2, { out: 48 }), arms: BYSIDE }, pace: 900, yaw: 48 },
  sofathrust: null,
  kickstand: { a: readyOne(wallBoth()), b: oneLeg(leg(-26, 6, { point: 5 }), wallBoth(), { lean: 8 }), wall: 24 },
  freelegdead: { a: { hip: [0, H, 1], legs: [foot(0, 1.2, { out: 2 }), foot(-3, 4, { heel: 30 })], arms: hang() }, b: { hip: [-4.5, 37, 1], lean: 76, head: -8, legs: [foot(0, 1.2, { out: 2 }), leg(-10, 8, { point: 10 })], arms: hang() } },
  clam: null, clamband: null,
  donkeypulse: { a: { ...ALLFOURS, legs: [leg(0, 88, { point: 0 }), onKnee(-12)] }, b: { ...ALLFOURS, legs: [leg(-16, 88, { point: 0 }), onKnee(-12)] }, fast: true, pace: 420 },
  rainbow: { a: { ...ALLFOURS, legs: [leg(0, 4, { out: 22, point: 30 }), onKnee(-12)] }, b: { ...ALLFOURS, legs: [leg(-12, 4, { out: -6, point: 30 }), onKnee(-12)] }, pace: 1200, yaw: -34 },
  // calves
  calfhopone: null,
  leancalf: { a: { up: 76, legs: foot(-10, 4, { heel: 0, out: 2 }), arms: wallHand(19, 56) }, b: { up: 78, legs: foot(-10, 4, { heel: 42, out: 2 }), arms: wallHand(19, 56) }, wall: 21.2 },
  toeraise: { a: { hip: [0, H], legs: F, arms: ONHIPS }, b: { hip: [-1, H - 0.2], legs: foot(0, 4.6, { heel: -24 }), arms: ONHIPS } },
  squatcalf: { a: { hip: sit(28, 74), lean: 32, head: -18, legs: F, arms: arm(84, 3, 90, 0) }, b: { hip: sit(40, 66), lean: 30, head: -16, legs: foot(0, 4.6, { heel: 30 }), arms: arm(84, 3, 90, 0) }, pace: 1100 },
  // chest
  archerpush: both(planked(TOES, { arms: floorHand(23, 15, { el: [-0.5, 1, 0.1] }), lean: 90 - 19, hip: [-31 + 35.1 * cos(19), 5.1 + 35.1 * sin(19)] }), { up: 7, head: -10, legs: TOES, arms: [floorHand(23, 8, { el: [-0.8, 1, 0.1] }), floorHand(23, 21, { fin: [0.4, 1, 0], el: [-0.2, 0.4, 1] })] }, { pace: 1300, yaw: 46 }),
  tpush: steps([planked(TOES), { up: TOP, roll: -62, turn: -18, head: 0, legs: [foot(-37, 3, { heel: 82, out: 0 }), foot(-39, 2, { heel: 82, out: 0 })], arms: [arm(176, 6, 178, 3), floorHand(21, 1)] }, planked(TOES), { up: TOP, roll: 62, turn: 18, head: 0, legs: [foot(-39, 2, { heel: 82, out: 0 }), foot(-37, 3, { heel: 82, out: 0 })], arms: [floorHand(21, 1), arm(176, 6, 178, 3)] }], { pace: 1300, yaw: 26 }),
  spiderpush: both(planked(TOES), { hip: [3.9, 9.9], lean: 82, head: -12, legs: [leg(92, 96, { out: 46, rot: 20, point: 20 }), TOES], arms: HANDS }, { pace: 1200, yaw: 46 }),
  hindupush: steps([DOG(-34, 27, { up: 55 }), { up: 9, head: -14, legs: foot(-34, 3.8, { heel: 82, out: 0 }), arms: floorHand(27, 8) }, { hip: [7.4, 9], lean: 82, bend: -58, head: -12, legs: foot(-34, 3.8, { heel: 82, out: 0 }), arms: floorHand(27, 8) }, { up: TOP, head: -10, legs: foot(-34, 3.8, { heel: 82, out: 0 }), arms: floorHand(27, 8) }], { mat: true, pace: 1000, still: 2 }),
  scappush: { a: planked(TOES, { shrug: 0, bend: -3 }), b: planked(TOES, { shrug: 0, bend: 8 }), pace: 1300 },
  pushbackpush: steps([planked(TOES), { up: 8, head: -12, legs: TOES, arms: HANDS }, planked(TOES), { hip: [-22, 17.5], lean: 78, bend: 6, head: -8, legs: foot(-38, 4, { heel: 76, out: 0 }), arms: HANDS }], { pace: 900, mat: true, still: 1 }),
  floorpressone: { a: back0([arm(118, 50, 180, -6, lowPalm), BYSIDE]), b: back0([arm(180, 2, 180, -3, lowPalm), BYSIDE]), prop: 'dbA' },
  // back
  prone_y: { a: face(arm(92, 34, 92, 30, { palm: [0, -1, 0] }), { bend: -12 }), b: face(arm(108, 34, 108, 30, { palm: [0, -1, 0] }), { bend: -24 }) },
  prone_t: { a: face(arm(4, 86, 4, 84, { palm: [0, 0, -1] }), { bend: -12 }), b: face(arm(-14, 86, -14, 84, { palm: [0, 0, -1] }), { bend: -26 }) },
  prone_w: { a: face(arm(20, 74, 96, 20, { palm: [0, 0, -1] }), { bend: -12 }), b: face(arm(-16, 62, 92, 20, { palm: [0, 0, -1] }), { bend: -26 }) },
  altsuperman: both(face(FORWARD), lifted([arm(104, 5, 104, 2, { palm: [0, 0, -1] }), arm(84, 6, 86, 2, { palm: [0, 0, -1] })], { bend: -20, legs: [leg(2, 2, { point: 78 }), leg(-15, 3, { point: 78 })] }), { pace: 1000 }),
  backwidow: { a: back0(arm(140, 84, 180, 0, { palm: [1, 0, 0] })), b: { hip: [2, 5.7], lean: -84, bend: -4, head: 8, legs: BENT, arms: arm(-4, 62, 180, 0, { palm: [1, 0, 0] }) }, pace: 1500 },
  reverseplank: { a: { hip: [-2, 8], lean: -52, head: 8, legs: long(-2, 4), arms: hold([-24, 8.5, 1.5], { fin: [1, 0.3, 0], palm: [0, 0, -1], el: [-1, 0.5, 0], w: true }) }, b: { hip: [-2, 17.5], lean: -72, bend: -4, head: 12, legs: { x: 33.5, o: 4, heel: -62 }, arms: hold([-24, 8.5, 1.5], { fin: [1, 0.3, 0], palm: [0, 0, -1], el: [-1, 0.5, 0], w: true }) }, mat: true, ...slow },
  rowdb2: null,
  bentraise: null,
  straightpull: moveArms(arm(128, 5, 130, 2, { palm: [0, 0, -1] }), arm(12, 6, 14, 3, { palm: [-1, 0, 0] }), 'bandabove', { far: 26 }),
  // shoulders
  yraise: moveArms(arm(10, 10, 12, 8), arm(150, 28, 154, 24), 'bottles', { yaw: 48 }), yraisedb: moveArms(arm(10, 10, 12, 8), arm(150, 28, 154, 24), 'db', { yaw: 48 }),
  wraise: moveArms(arm(6, 20, 96, 8), arm(-4, 30, 92, 74, { palm: [0.3, 0, 1] }), undefined, { front: true }), wband: moveArms(arm(0, 8, 90, 2, { palm: [0, 0, 1] }), arm(0, 8, 92, 62, { palm: [0, 0, 1] }), 'bandhands', { front: true }),
  worlddb: steps([stand(arm(6, 8, 8, 6, { palm: [1, 0, 0] })), stand(arm(10, 88, 12, 86, { palm: [0.4, 0, 1] })), stand(arm(10, 168, 176, 4)), stand(arm(10, 88, 12, 86, { palm: [0.4, 0, 1] }))], { front: true, prop: 'db', pace: 900, still: 1 }),
  plankdog: steps([planked(TOES), { up: 52, lean: 102, head: 6, legs: foot(-38, 3.6, { heel: 60, out: 0 }), arms: HANDS }], { pace: 1300, mat: true }),
  bentpress: null,
  // arms
  zottman: steps([stand(arm(0, 5, 7, 3, PALMF)), stand(arm(6, 5, 148, 1, SUP)), stand(arm(6, 5, 140, 1, PRO)), stand(arm(0, 5, 7, 3, DOWNP))], { prop: 'db', pace: 900, still: 1 }),
  dragcurl: moveArms(arm(0, 5, 7, 3, PALMF), arm(-44, 8, 104, 2, SUP), 'db'), dragcurlbottle: moveArms(arm(0, 5, 7, 3, PALMF), arm(-44, 8, 104, 2, SUP), 'bottles'),
  bentcurl: { a: hinged([arm(0, 4, 4, 2, PALMF), ONTHIGH], { lean: 58 }), b: hinged([arm(2, 4, 134, 2, SUP), ONTHIGH], { lean: 58 }), prop: 'dbA' },
  curlhold: moveArms(arm(4, 5, 88, 1, { palm: [0, 0, 1] }), arm(4, 5, 92, 1, { palm: [0, 0, 1] }), 'db', { pace: 1900 }),
  curlpress: steps([stand(arm(0, 5, 7, 3)), stand(arm(6, 8, 152, 1)), stand(PRESSTOP), stand(arm(6, 8, 152, 1))], { prop: 'db', pace: 850, still: 1 }),
  floordip: { a: { hip: [-2, 15], lean: -50, head: 8, legs: foot(17, 4.6), arms: hold([-21, 8, 1.5], { fin: [1, 0.2, 0], palm: [0, 0, -1], el: [-1, 0.2, 0], w: true }) }, b: { hip: [-4, 9], lean: -48, head: 8, legs: foot(17, 4.6), arms: hold([-21, 8, 1.5], { fin: [1, 0.2, 0], palm: [0, 0, -1], el: [-1, 0.2, 0], w: true }) }, mat: true },
  sphinxpush: { a: { up: 11.6, head: -6, legs: TOES, arms: ELBOWS }, b: planked(TOES, { arms: floorHand(34, 7)  }), pace: 1300 },
  onetriceps: moveArms([arm(163, 8, 300, -30), ONHIPS], [arm(171, 6, 180, 0), ONHIPS], 'dbA'), onetricepsbottle: moveArms([arm(163, 8, 300, -30), ONHIPS], [arm(171, 6, 180, 0), ONHIPS], 'bottleA'),
  sidepushup: { a: { hip: [-4, 7.4], lean: 84, roll: -90, side: 4, legs: SIDELEGS(0), arms: [hold([14, 12, 1.5], { fin: [0.4, 1, 0], palm: [0, 0, -1], el: [-0.3, 0.4, 1], w: true }), near('chest', [8, -5, 1], { el: [1, 0, -0.4], fin: [0.1, -0.8, 0.6], fc: true, palm: [-1, 0, 0], pc: true })] }, b: { hip: [-4, 7.4], lean: 84, roll: -90, side: 30, legs: SIDELEGS(0), arms: [hold([14, 12, 1.5], { fin: [0.4, 1, 0], palm: [0, 0, -1], el: [-0.3, 0.4, 1], w: true }), near('chest', [8, -5, 1], { el: [1, 0, -0.4], fin: [0.1, -0.8, 0.6], fc: true, palm: [-1, 0, 0], pc: true })] }, mat: true },
  bookpinch: moveArms(hang({ palm: [0, -1, 0] }), hang({ palm: [0, -1, 0] }), undefined, { pace: 1900, prop: 'books' }),
  wristcircle: steps([[40, 0], [0, 26], [-40, 0], [0, -26]].map(([w, o]) => stand(arm(60, 6, 86, o * 0.3, { palm: [0, 0, -1], wrist: w }))), { cycle: true, pace: 480, still: 0, fist: true }),
  // abs
  situp: { a: { hip: [-10, 5.4], lean: -90, head: 4, legs: foot(11, 4.6), arms: near('chest', [6.4, -3.4, 0], { el: [0.4, 0.8, -0.8], fin: [0.1, -0.7, 0.7], fc: true, palm: [-1, 0, 0], pc: true }) }, b: { hip: [-10, 5.2], lean: -4, bend: 24, head: 6, legs: foot(11, 4.6), arms: near('chest', [6.4, -3.4, 0], { el: [0.4, 0.8, -0.8], fin: [0.1, -0.7, 0.7], fc: true, palm: [-1, 0, 0], pc: true }) }, mat: true, pace: 1700 },
  toecrunch: { a: { hip: [2, 5.7], lean: -90, bend: 4, head: 8, legs: leg(88, 4, { point: 10 }), arms: arm(150, 4, 156, 0) }, b: { hip: [2, 5.7], lean: -90, bend: 46, head: 12, legs: leg(90, 4, { point: 10 }), arms: arm(168, 4, 170, 0) }, mat: true },
  vup: steps([{ ...LIE, hip: [-4, 5.5], legs: leg(8, 2, { point: 40 }), bend: 6 }, { hip: [-4, 5.3], lean: -66, bend: 26, legs: leg(52, 3, { point: 40 }), arms: arm(140, 4, 140, 0) }, { hip: [-4, 5.3], lean: -40, bend: 16, head: 6, legs: leg(92, 4, { point: 40 }), arms: arm(118, 4, 120, 0) }, { hip: [-4, 5.3], lean: -66, bend: 26, legs: leg(52, 3, { point: 40 }), arms: arm(140, 4, 140, 0) }], { mat: true, pace: 620, still: 2 }),
  hollow: { a: { hip: [-4, 5.3], lean: -84, bend: 24, head: 10, legs: leg(16, 2, { point: 45 }), arms: arm(238, 5, 240, 1) }, b: { hip: [-4, 5.3], lean: -84, bend: 27, head: 10, legs: leg(19, 2, { point: 45 }), arms: arm(236, 5, 238, 1) }, mat: true, pace: 2000 },
  kneetuck: { a: { hip: [-10, 5.3], lean: -46, bend: 8, head: 8, legs: leg(46, 10, { point: 30 }), arms: hold([-26, 9, 1.5], { fin: [1, 0.2, 0], palm: [0, 0, -1], el: [-1, 0.5, 0], w: true }) }, b: { hip: [-10, 5.3], lean: -32, bend: 20, head: 8, legs: leg(122, 112, { point: 20 }), arms: hold([-26, 9, 1.5], { fin: [1, 0.2, 0], palm: [0, 0, -1], el: [-1, 0.5, 0], w: true }) }, mat: true, pace: 1100 },
  hipdips: steps([{ up: 11.6, head: -6, legs: TOES, arms: ELBOWS }, { up: 11.3, head: -6, roll: 32, turn: 30, legs: TOES, arms: ELBOWS }, { up: 11.6, head: -6, legs: TOES, arms: ELBOWS }, { up: 11.3, head: -6, roll: -32, turn: -30, legs: TOES, arms: ELBOWS }], { pace: 820, mat: true, yaw: 46 }),
  plankreach: both(planked(TOESAT(-38, 7)), planked(TOESAT(-38, 7), { arms: [arm(158, 4, 160, 0), floorHand(23, 6)] }), { pace: 1100 }),
  sidedip: { a: { ...null }, b: null },
  cornercrunch: both(curled(8, { arms: ATHEAD, legs: BENT }), curled(40, { turn: -32, arms: ATHEAD, legs: BENT }), { pace: 820 }),
  wipers: both(back0(arm(10, 84, 10, 84, { palm: [0, 0, 1] }), leg(88, 88, { point: 20 })), { hip: [2, 6.4], lean: -90, roll: 0, head: 4, tilt: 0, legs: [leg(84, 88, { out: 34, rot: -30, point: 20 }), leg(84, 88, { out: -34, rot: 30, point: 20 })], arms: arm(10, 84, 10, 84, { palm: [0, 0, 1] }) }, { pace: 1400, mat: true, yaw: 46 }),
  starcrunch: both(back0(arm(264, 30, 264, 26, { palm: [0, 0, 1] }), long(2, 12, { out: 16 })), { hip: [2, 5.5], lean: -78, bend: 30, turn: -16, head: 10, legs: [leg(74, 6, { point: 15 }), long(2, 12, { out: 16 })], arms: [arm(250, 40, 250, 36), arm(128, -8, 126, -14)] }, { pace: 1100, mat: true }),
  // lower back
  bridgemarch: both(hipsUp(BYSIDE), hipsUp(BYSIDE, { legs: [leg(62, 84, { point: 15 }), foot(18, 3)] }), { pace: 1000, mat: true }),
  onelegmorning: { a: { hip: [0, H, 1], legs: [foot(0, 1.2, { out: 2 }), foot(-3, 4, { heel: 30 })], arms: ONHIPS }, b: { hip: [-4, 37.2, 1], lean: 66, head: -8, legs: [foot(0, 1.2, { out: 2 }), leg(-10, 8, { point: 10 })], arms: ONHIPS } },
  pelvictilt: { a: back0(BYSIDE, BENT, { bend: -5, head: 12, hip: [2, 6.1] }), b: back0(BYSIDE, BENT, { lean: -94, bend: 6, head: 12 }), pace: 1700, mat: true },
});
const BSPLIT = (arms, more) => ({ a: { hip: [-7, 32], lean: 6, legs: [foot(8, 4.4), { x: -31, o: 4, z: 15, heel: 78, out: 0, pole: [1, 0, -1] }], arms }, b: { hip: [-8, 21.5], lean: 14, head: -6, legs: [foot(8, 4.4), { x: -31, o: 4, z: 15, heel: 78, out: 0, pole: [1, 0, -1] }], arms }, box: { x: -38, w: 20, h: 15 }, ...more });
MOVES.bulgarian = BSPLIT(ONHIPS); MOVES.bulgariandb = BSPLIT(hang(), { prop: 'db' });
MOVES.sidelungedb = { ...both({ hip: [0, 34.2], legs: foot(0, 17, { out: 10 }), arms: ATCHEST(9, -4) }, { hip: [-9, 21.5, 11], lean: 38, head: -22, legs: [foot(0, 17, { out: 14 }), foot(0, 17, { out: 8 })], arms: ATCHEST(10, -4) }, { front: true, pace: 1300 }), prop: 'db1' };
MOVES.sofathrust = { a: { neck: [-22, 19.5], lean: -56, head: 18, legs: foot(17, 4.6), arms: CROSSED }, b: { neck: [-22, 19.5], lean: -92, head: 26, legs: foot(17, 4.6), arms: CROSSED }, box: { x: -29, w: 16, h: 14 } };
const SIDELIE = (o) => ({ hip: [-4, 6.8], lean: 90, roll: -90, bow: -6, legs: [leg(48, 84, { out: o, rot: o * 1.2, point: 10 }), leg(48, 84, { point: 10 })], arms: MOVES.sidelift.a.arms });
MOVES.clam = { a: SIDELIE(0), b: SIDELIE(34), mat: true, pace: 1200 }; MOVES.clamband = { ...MOVES.clam, prop: 'bandknees' };
MOVES.calfhopone = { ...MOVES.oneleghop, pace: 300 };
MOVES.sidedip = { a: { ...MOVES.sideplank.a }, b: { ...MOVES.sideplank.b }, yaw: 14, pace: 1100 };
MOVES.rowdb2 = { ...bentOver(HUNG, ROWED, 'db'), ...both(hinged(HUNG, { lean: 62 }), hinged([ROWED, HUNG], { lean: 62 }), { pace: 900 }), prop: 'db' };
MOVES.bentraise = bentOver(arm(6, 4, 4, 2), arm(146, 30, 148, 26), 'bottles', { yaw: 46 });
for (const k of ['bentpress', 'widetoes']) delete MOVES[k];

// The small round picture of a person: awake, and looking at you
MOVES.portrait = { ...MOVES.resting, eyes: undefined, face: 10 };

const soft = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
// Where a movement is at this time. Slow exercises rest a little at both ends.
export function moment(move, now) {
  const at = (now / (move.pace || (move.fast ? 700 : 1450))) % (move.flow?.length || 2);
  if (move.cycle) return { t: at, way: 1 };
  if (move.flow) return { t: Math.floor(at) + (move.fast ? (1 - Math.cos(Math.PI * (at % 1))) / 2 : soft(0.08, 0.92, at % 1)), way: 1 };
  const way = at < 1 ? 1 : -1;
  const x = at < 1 ? at : 2 - at;
  if (move.hold) return { t: soft(0.05, 0.5, x), way };
  return { t: move.fast || move.turn ? (1 - Math.cos(Math.PI * x)) / 2 : soft(0.07, 0.93, x), way };
}

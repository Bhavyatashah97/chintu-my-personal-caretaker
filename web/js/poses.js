// The two ends of every exercise. The 3D person in body3d.js moves between them.
// A pose gives the hip, the direction of the back, and where the hands and feet are.
// Knees and elbows are worked out from that, so arms and legs always keep their length.
// A point can have a third number: how far it is behind (+) or in front (-) of the middle.
// `turn` turns the chest, `roll` lays the body on its side, `round` moves the hands in a circle, `hop` is a jump,
// `look` turns only the head, `bow` bends it to one side, `shrug` lifts the shoulders, `flex` bends the wrists, `tip` keeps the toes down while the heels go up.
// `hold` stays longer in the second pose, like a yoga pose. `long` makes the arms quite straight, `swing` a leg. `up` lets the toes look up when the legs lie on the floor. `heel` is a foot that is pulled up to the bottom.
// `gait` lifts the foot that swings forward, and with `step` one foot lands before the other one lifts. `pace` is the time of one way.
// A `flow` goes through many poses, one after another, like a sun salutation. `still` is the moment for a picture that does not move.

const LEN = { torso: 25, head: 10.5, thigh: 17.5, shin: 17.5, upper: 12.5, lower: 12.5 };
const GROUND = 92;
const P = (hip, back, feet, hands, extra = {}) => ({ hip, back, fa: feet[0], fb: feet[1], ha: hands[0], hb: hands[1], ...extra });

const F = [[47, 92], [52, 92]];
const stand = (hands) => P([49, 58], -90, F, hands);
const DOWN = [[51, 57], [48, 57]];
const crouchSquat = (hands) => P([38, 75], -60, F, hands);
const squat = (a, b, more) => ({ a: stand(a), b: crouchSquat(b), ...more });
const hinge = (more) => ({ a: stand([[53, 56], [51, 56]]), b: P([39, 61], -18, F, [[60, 77], [58, 77]]), ...more });
const lunge = (more) => ({ a: P([46, 60], -90, [[60, 92], [30, 90]], [[48, 59], [44, 59]]), b: P([46, 74], -90, [[60, 92], [28, 90]], [[48, 73], [44, 73]]), ...more });
const row = (more) => ({ a: P([39, 61], -20, F, [[63, 76], [61, 76]]), b: P([39, 61], -20, F, [[51, 63], [49, 63]]), elbow: 1, ...more });
const curl = (more) => ({ a: stand([[52, 57], [49, 57]]), b: stand([[60, 37], [58, 38]]), ...more });
const press = (more) => ({ a: stand([[57, 31], [55, 32]]), b: stand([[52, 9], [49, 9]]), ...more });
const floor = (more) => ({ a: P([52, 87], 180, [[73, 92], [70, 92]], [[33, 75], [31, 75]]), b: P([52, 87], 180, [[73, 92], [70, 92]], [[28, 63], [26, 63]]), elbow: 1, ...more });
const march = (more) => ({
  a: P([49, 58], -90, [[49, 92], [60, 74]], [[58, 50], [42, 54]]), b: P([49, 58], -90, [[60, 74], [49, 92]], [[42, 54], [58, 50]]), step: true, pace: 900, ...more });
const open = (more) => ({ a: P([50, 58], -90, [[45, 92], [55, 92]], [[45, 38], [55, 38]]), b: P([50, 58], -90, [[45, 92], [55, 92]], [[26, 34], [74, 34]]), front: true, ...more });

export const MOVES = {
  squat: squat(DOWN, [[72, 53], [71, 54]]),
  goblet: squat([[58, 41], [57, 42]], [[63, 60], [62, 61]], { prop: 'db1' }),
  gobletkb: squat([[58, 41], [57, 42]], [[63, 60], [62, 61]], { prop: 'kb' }),
  squatband: squat([[56, 36], [55, 37]], [[60, 57], [59, 58]], { prop: 'bandfoot' }),
  thruster: { a: crouchSquat([[59, 53], [58, 54]]), b: stand([[52, 9], [49, 9]]), prop: 'db' },
  jumpsquat: { a: crouchSquat([[34, 70], [33, 70]]), b: P([49, 46], -90, [[47, 80], [52, 80]], [[54, 13], [48, 13]]) },
  calf: { a: stand(DOWN), b: P([51, 53.2], -90, [[49, 87.6], [54, 87.6]], [[53, 52], [50, 52]]), tip: true },
  hinge: hinge({ b: P([39, 61], -18, F, [[45, 62], [44, 63]]), a: stand([[48, 57], [47, 57]]) }),
  hingedb: hinge({ prop: 'db' }),
  hingekb: hinge({ prop: 'kb' }),
  hingeband: hinge({ prop: 'bandfoot' }),
  swing: { a: P([39, 62], -22, F, [[45, 72], [44, 72]]), b: stand([[73, 36], [72, 37]]), prop: 'kb' },
  lunge: lunge(), lungedb: lunge({ prop: 'db' }),
  pushup: { a: P([45, 74], -14, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), b: P([46.5, 84], -5, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), toes: true },
  wallpush: { a: P([42, 59], -74, [[33, 92], [35, 92]], [[72, 36], [72, 38]]), b: P([49, 60], -62, [[33, 92], [35, 92]], [[72, 36], [72, 38]]), wall: 75 },
  plank: { a: P([44, 79], -5, [[12, 88], [12, 88]], [[80, 90], [79, 91]]), b: P([44, 80.5], -4, [[12, 88], [12, 88]], [[80, 90], [79, 91]]), toes: true, elbow: 1 },
  bridge: { a: P([48, 87], 178, [[69, 92], [66, 92]], [[47, 91], [47, 91]]), b: P([50, 73], 149, [[69, 92], [66, 92]], [[52, 91], [52, 91]]) },
  crunch: { a: P([52, 87], 180, [[73, 92], [70, 92]], [[24, 78], [22, 79]]), b: P([52, 87], 208, [[73, 92], [70, 92]], [[32, 66], [30, 67]]), elbow: 1 },
  legraise: { a: P([48, 88], 180, [[82, 88], [82, 87]], [[47, 91], [47, 91]]), b: P([48, 88], 180, [[58, 55], [56, 54]], [[47, 91], [47, 91]]) },
  superman: { a: P([46, 88], -1, [[12, 88], [12, 88]], [[95, 90], [94, 90]]), b: P([46, 88], -15, [[13, 78], [13, 79]], [[93, 72], [92, 73]]), prone: true },
  birddog: { a: P([42, 71], -3, [[24, 90], [25, 90]], [[67, 92], [65, 92]]), b: P([42, 71], -3, [[24, 90], [8, 67]], [[91, 64], [65, 92]]), kneel: true },
  floorpress: floor({ prop: 'db' }), floorpresskb: floor({ prop: 'kb' }),
  press: press({ prop: 'db' }), presskb: press({ prop: 'kb' }), pressband: press({ prop: 'bandfoot' }),
  lateral: { a: P([50, 58], -90, [[45, 92], [55, 92]], [[41, 55], [59, 55]]), b: P([50, 58], -90, [[45, 92], [55, 92]], [[26, 33], [74, 33]]), front: true, prop: 'db' },
  row: row({ prop: 'db' }), rowkb: row({ prop: 'kb' }),
  rowband: { a: stand([[73, 41], [72, 42]]), b: stand([[54, 46], [53, 47]]), prop: 'bandahead', elbow: -1 },
  chestband: { a: stand([[57, 40], [56, 41]]), b: stand([[73, 37], [72, 38]]), prop: 'bandbehind' },
  curl: curl({ prop: 'db' }), curlkb: curl({ prop: 'kb' }), curlband: curl({ prop: 'bandfoot' }),
  triceps: { a: stand([[41, 21], [40, 22]]), b: stand([[50, 9], [49, 9]]), prop: 'db1', elbow: 1 },
  pullapart: open(), pullapartband: open({ prop: 'bandhands' }),
  march: march(), marchdb: march({ a: P([49, 58], -90, [[49, 92], [60, 74]], DOWN), b: P([49, 58], -90, [[60, 74], [49, 92]], DOWN), prop: 'db' }),
  marchkb: march({ a: P([49, 58], -90, [[49, 92], [60, 74]], DOWN), b: P([49, 58], -90, [[60, 74], [49, 92]], DOWN), prop: 'kb' }),
  run: { a: P([48, 56], -80, [[66, 86], [27, 76]], [[42, 44], [66, 40]]), b: P([48, 56], -80, [[27, 76], [66, 86]], [[66, 40], [42, 44]]), fast: true, gait: 15, hop: 2.5, pace: 430 },
  jacks: { a: P([50, 58], -90, [[48, 92], [52, 92]], [[41, 56], [59, 56]]), b: P([50, 59], -90, [[36, 92], [64, 92]], [[36, 13], [64, 13]]), front: true, fast: true, hop: 5, pace: 560 },
  climber: { a: P([45, 74], -14, [[13, 88], [50, 88]], [[69, 91], [68, 91]]), b: P([45, 74], -14, [[50, 88], [13, 88]], [[69, 91], [68, 91]]), toes: true, fast: true, gait: 4, pace: 520 },
  burpee: { a: P([38, 76], -35, F, [[62, 91], [61, 91]]), b: P([45, 74], -14, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), toes: true },
  fold: { a: stand([[53, 9], [50, 9]]), b: P([44, 58], 52, F, [[59, 90], [57, 90]]) },
};

// The same moves with other equipment, and more moves for each body part. `box` is a chair, step or table: x, y, width, height.
const wide = (hands, more = {}) => P([50, 58], -90, [[45, 92], [55, 92]], hands, more);
const four = (leg, hands = [[67, 92], [65, 92]], back = -3) => P([42, 71], back, [leg, [24, 90]], hands);
const lying = (hands, feet = [[73, 92], [70, 92]]) => P([52, 87], 180, feet, hands);
const knees = { a: P([41, 79], -14, [[18, 91], [18, 91]], [[66, 91], [65, 91]]), b: P([43, 84], -6, [[18, 91], [18, 91]], [[66, 91], [65, 91]]), kneel: true };
const wrist = { a: stand([[62, 47], [60, 48]]), b: stand([[60, 41], [58, 42]]) };
const calf = { a: stand([[55, 57], [51, 57]]), b: P([51, 53.2], -90, [[49, 87.6], [54, 87.6]], [[57, 52], [53, 52]]), tip: true };
const seat = (hands, feet, more) => ({ a: P([40, 70], -90, [[60, 92], [58, 92]], hands), b: P([40, 70], -90, feet, hands), box: [30, 74, 18, 22], ...more });
const seatCalf = seat([[58, 66], [56, 67]], [[62, 87], [60, 87]], { tip: true });
const sit = P([44, 86], -112, [[74, 91], [72, 91]], [[57, 73], [55, 74]]);
const twist = { a: sit, b: sit, turn: [-44, 44], pace: 1100 };
const chop = { a: stand([[62, 14], [60, 15]]), b: P([46, 62], -72, F, [[62, 66], [60, 67]]), turn: [-32, 32] };
const step = { a: P([44, 58], -86, [[62, 78], [40, 92]], [[46, 56], [42, 57]]), b: P([60, 44], -88, [[62, 78], [54, 76]], [[62, 43], [58, 43]]), box: [54, 81, 26, 15] };
const sumo = { a: P([50, 60], -90, [[36, 92], [64, 92]], [[49, 58], [51, 58]]), b: P([50, 73], -90, [[34, 92], [66, 92]], [[49, 71], [51, 71]]), front: true };
const sideBend = { a: wide([[40, 57], [60, 57]]), b: P([50, 58], -72, [[45, 92], [55, 92]], [[50, 56], [71, 54]]), front: true };
const front = { a: stand([[54, 56], [52, 56]]), b: stand([[73, 35], [72, 36]]) };
const upright = { a: wide([[48, 56], [52, 56]]), b: wide([[46, 38], [54, 38]]), front: true };
const kick = { a: P([39, 61], -20, F, [[56, 74], [54, 74]]), b: P([39, 61], -20, F, [[40, 63], [38, 63]]), elbow: 1 };
const lowerTriceps = { a: lying([[17, 71], [15, 71]]), b: lying([[28, 63], [26, 63]]), elbow: -1 };
const pullover = { a: lying([[7, 79], [6, 80]]), b: lying([[28, 63], [26, 63]]), elbow: 1 };
const pushOut = { a: stand([[56, 40], [55, 41]]), b: stand([[73, 37], [72, 38]]) };
const hold = hinge({ a: stand([[55, 40], [54, 41]]), b: P([39, 61], -18, F, [[63, 63], [61, 63]]) });
const over = { a: stand([[41, 21], [40, 22]]), b: stand([[50, 9], [49, 9]]), elbow: 1 };
const lift = { a: P([48, 87], 178, [[69, 92], [66, 92]], [[45, 81], [45, 81]]), b: P([50, 73], 149, [[69, 92], [66, 92]], [[48, 68], [48, 68]]) };
const crunchIn = { a: P([52, 87], 180, [[73, 92], [70, 92]], [[34, 78], [33, 79]]), b: P([52, 87], 208, [[73, 92], [70, 92]], [[41, 74], [40, 75]]), elbow: 1 };
const sides = { a: wide([[41, 55], [59, 55]]), b: wide([[26, 33], [74, 33]]), front: true };

Object.assign(MOVES, {
  kneepush: knees,
  incline: { a: P([42, 63], -48, [[24, 91], [26, 91]], [[71, 62], [71, 63]]), b: P([47, 67], -36, [[24, 91], [26, 91]], [[71, 62], [71, 63]]), toes: true, box: [67, 64, 26, 32] },
  decline: { a: P([45, 71], -2, [[13, 75], [13, 75]], [[69, 91], [68, 91]]), b: P([46, 78], 6, [[13, 75], [13, 75]], [[69, 91], [68, 91]]), box: [4, 78, 16, 18] },
  towelpull: { a: wide([[33, 44], [67, 44]]), b: wide([[38, 38], [62, 38]]), front: true, prop: 'bandhands' },
  towellat: { a: wide([[36, 13], [64, 13]]), b: wide([[33, 34], [67, 34]]), front: true, prop: 'bandhands' },
  towelwring: { a: wide([[40, 46], [60, 42]]), b: wide([[40, 42], [60, 46]]), front: true, prop: 'bandhands' },
  towelleg: { a: P([49, 58], -90, [[49, 92], [62, 80]], [[60, 52], [58, 53]]), b: P([49, 58], -90, [[49, 92], [62, 72]], [[59, 44], [57, 45]]), prop: 'bandknee' },
  rowbag: row({ prop: 'bag' }), curlbag: curl({ prop: 'bag' }), marchbag: { ...MOVES.marchkb, prop: 'bag' },
  curlbottle: curl({ prop: 'bottle' }), tricepskb: { ...over, prop: 'kb' }, tricepsbottle: { ...over, prop: 'bottle' }, wristbottle: { ...wrist, prop: 'bottle' },
  armcircle: { a: wide([[26, 38], [74, 38]]), b: wide([[26, 28], [74, 28]]), front: true, fast: true, round: 5, pace: 700 },
  wallangel: { a: wide([[33, 28], [67, 28]]), b: wide([[37, 11], [63, 11]]), front: true },
  taps: { a: P([45, 74], -14, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), b: P([45, 74], -14, [[13, 88], [13, 88]], [[62, 72], [68, 91]]), toes: true },
  pike: { a: P([45, 52], 42, [[24, 80], [26, 80]], [[78, 91], [77, 91]]), b: P([47, 54], 58, [[24, 80], [26, 80]], [[76, 91], [75, 91]]), toes: true },
  chairdip: { a: P([48, 64], -96, [[74, 91], [72, 91]], [[40, 62], [39, 62]]), b: P([50, 78], -96, [[74, 91], [72, 91]], [[40, 62], [39, 62]]), box: [22, 65, 20, 31], elbow: -1 },
  fists: { a: stand([[70, 38], [68, 39]]), b: stand([[73, 34], [71, 35]]), fast: true },
  bicycle: { a: P([50, 87], 200, [[82, 78], [62, 70]], [[33, 68], [31, 69]]), b: P([50, 87], 204, [[62, 70], [82, 78]], [[35, 67], [33, 68]]), elbow: 1 },
  deadbug: { a: lying([[28, 63], [26, 63]], [[68, 70], [67, 71]]), b: lying([[8, 78], [26, 63]], [[86, 84], [67, 71]]), elbow: 1 },
  twist, twistdb: { ...twist, prop: 'db1' }, twistkb: { ...twist, prop: 'kb' },
  sideplank: { a: P([44, 86], -24, [[11, 87, -2], [12, 91, 1]], [[64, 52, 0], [66, 92, -13]]), b: P([44, 78], -15, [[11, 87, -2], [12, 91, 1]], [[64, 46, 0], [66, 92, -13]]), roll: -90, yaw: 18 },
  donkey: { a: four([25, 90]), b: four([14, 56]), kneel: true },
  hydrant: { a: four([25, 90, -3.7]), b: four([28, 76, -23]), kneel: true },
  sideleg: { a: wide([[42, 56], [60, 56]]), b: P([48, 58], -92, [[45, 92], [76, 80]], [[40, 55], [58, 55]]), front: true },
  onebridge: { a: P([48, 87], 178, [[69, 92], [82, 82]], [[47, 91], [47, 91]]), b: P([50, 73], 149, [[69, 92], [80, 58]], [[52, 91], [52, 91]]) },
  wallsit: { a: P([39, 62], -90, [[60, 92], [58, 92]], [[50, 64], [48, 65]]), b: P([39, 75], -90, [[58, 92], [56, 92]], [[54, 73], [52, 74]]), wall: 32 },
  sidelunge: { a: P([50, 60], -90, [[38, 92], [62, 92]], [[46, 42], [54, 42]]), b: P([37, 73], -80, [[32, 92], [70, 92]], [[42, 54], [48, 54]]), front: true },
  stepup: step, stepupdb: { ...step, prop: 'db' }, stepupkb: { ...step, prop: 'kb' },
  seatcalf: seatCalf, seatcalfdb: { ...seatCalf, prop: 'db1' }, seatcalfkb: { ...seatCalf, prop: 'kb' },
  hop: { a: P([48, 61], -84, F, [[56, 52], [54, 53]]), b: P([49, 50], -88, [[47, 84], [52, 84]], [[58, 40], [56, 41]]), fast: true, pace: 380 },
  cobra: { a: P([44, 88], -3, [[10, 88], [10, 88]], [[66, 91], [65, 91]]), b: P([44, 88], -40, [[10, 88], [10, 88]], [[67, 91], [66, 91]]), elbow: 1, prone: true },
  catcow: { a: P([42, 70], 8, [[24, 90], [25, 90]], [[67, 92], [65, 92]]), b: P([42, 72], -14, [[24, 90], [25, 90]], [[67, 92], [65, 92]]), kneel: true },
  flydb: { a: lying([[40, 82], [14, 82]]), b: lying([[28, 63], [26, 63]]), elbow: 1, prop: 'db' },
  pulloverdb: { ...pullover, prop: 'db1' }, pulloverkb: { ...pullover, prop: 'kb' },
  pushoutdb: { ...pushOut, prop: 'db1' }, pushoutkb: { ...pushOut, prop: 'kb' },
  reversefly: { a: P([39, 61], -20, F, [[63, 76], [61, 76]]), b: P([39, 61], -20, F, [[75, 50], [46, 40]]), prop: 'db' },
  frontdb: { ...front, prop: 'db' }, frontkb: { ...front, prop: 'kb' }, frontband: { ...front, prop: 'bandfoot' },
  uprightdb: { ...upright, prop: 'db' }, uprightkb: { ...upright, prop: 'kb' }, uprightband: { ...upright, prop: 'bandfoot' },
  curlone: { a: stand([[60, 37], [49, 57]]), b: stand([[52, 57], [58, 38]]), prop: 'db' },
  seatcurl: { a: P([40, 70], -62, [[60, 92], [58, 92]], [[62, 72], [52, 66]]), b: P([40, 70], -62, [[60, 92], [58, 92]], [[66, 50], [52, 66]]), box: [30, 74, 18, 22], prop: 'db1' },
  kickback: { ...kick, prop: 'db' }, kickbackkb: { ...kick, prop: 'kb' }, kickbackband: { ...kick, prop: 'bandfoot' },
  lyingtriceps: { ...lowerTriceps, prop: 'db' }, lyingtricepskb: { ...lowerTriceps, prop: 'kb' },
  wristdb: { ...wrist, prop: 'db' }, wristkb: { ...wrist, prop: 'kb' }, wristband: { ...wrist, prop: 'bandfoot' },
  sidebenddb: { ...sideBend, prop: 'dbB' }, sidebendkb: { ...sideBend, prop: 'kbB' },
  crunchdb: { ...crunchIn, prop: 'db1' },
  chopdb: { ...chop, prop: 'db1' }, chopband: { ...chop, prop: 'bandabove' },
  bridgedb: { ...lift, prop: 'db1' }, bridgekb: { ...lift, prop: 'kb' },
  sumodb: { ...sumo, prop: 'db1' }, sumokb: { ...sumo, prop: 'kb' },
  oneleghinge: { a: stand([[53, 56], [51, 56]]), b: P([46, 58], -10, [[47, 92], [12, 54]], [[66, 77], [64, 77]]), prop: 'db' },
  calfdb: { ...calf, prop: 'db' }, calfkb: { ...calf, prop: 'kb' }, calfband: { ...calf, prop: 'bandfoot' },
  hingechestdb: { ...hold, prop: 'db1' }, hingechestkb: { ...hold, prop: 'kb' }, hingechestband: { ...hold, prop: 'bandfoot' },
  flyband: { a: wide([[26, 36], [74, 36]]), b: wide([[47, 44], [53, 44]]), front: true, prop: 'bandsides' },
  upband: { a: stand([[57, 40], [56, 41]]), b: stand([[70, 20], [69, 21]]), prop: 'bandfoot' },
  pulldownband: { a: stand([[62, 11], [60, 12]]), b: stand([[60, 37], [58, 38]]), prop: 'bandabove' },
  rowbandfoot: row({ prop: 'bandfoot' }),
  faceband: { a: stand([[73, 30], [72, 31]]), b: stand([[58, 27], [56, 28]]), prop: 'bandahead', elbow: -1 },
  lateralband: { ...sides, prop: 'bandfoot' },
  highcurlband: { a: stand([[73, 34], [72, 35]]), b: stand([[57, 26], [56, 27]]), prop: 'bandahead' },
  pushdownband: { a: stand([[60, 38], [58, 39]]), b: stand([[56, 57], [54, 57]]), prop: 'bandabove' },
  tricepsband: { ...over, prop: 'bandfoot' },
  twistband: { a: wide([[66, 42], [68, 44]]), b: wide([[32, 44], [34, 42]]), front: true, turn: [26, -26], prop: 'bandright' },
  kickbandleg: { a: stand([[62, 44], [60, 45]]), b: P([50, 58], -84, [[49, 92], [24, 82]], [[64, 44], [62, 45]]), prop: 'bandankles' },
  sidestepband: { a: P([50, 61], -90, [[44, 92], [56, 92]], [[45, 44], [55, 44]]), b: P([50, 62], -90, [[34, 92], [66, 92]], [[45, 45], [55, 45]]), front: true, prop: 'bandankles' },
  lungeband: { a: P([46, 60], -90, [[60, 92], [30, 90]], [[55, 38], [53, 39]]), b: P([46, 74], -90, [[60, 92], [28, 90]], [[55, 52], [53, 53]]), prop: 'bandfoot' },
  lungekb: lunge({ prop: 'kb' }),
  legpress: { a: lying([[42, 72], [40, 72]], [[62, 66], [61, 67]]), b: lying([[42, 72], [40, 72]], [[84, 72], [83, 73]]), prop: 'bandfoot', elbow: 1 },
  legout: { a: P([40, 70], -90, [[56, 91], [58, 92]], [[42, 68], [40, 69]]), b: P([40, 70], -90, [[74, 72], [58, 92]], [[42, 68], [40, 69]]), box: [30, 74, 18, 22], prop: 'bandseat' },
  toepush: { a: P([34, 86], -96, [[68, 90], [68, 90]], [[50, 72], [48, 73]]), b: P([34, 86], -92, [[69, 91], [69, 91]], [[52, 70], [50, 71]]), prop: 'bandfoot' },
  halokb: { a: wide([[40, 24], [43, 26]]), b: wide([[57, 26], [60, 24]]), front: true, prop: 'kb', round: 10, pace: 1100 },
  aroundkb: { a: wide([[35, 50], [43, 54]]), b: wide([[57, 54], [65, 50]]), front: true, prop: 'kb', round: 9, pace: 1100 },
});

// Cardio, yoga and stretching
const flow = (poses, more) => ({ a: poses[0], b: poses[1], flow: poses, still: 1, ...more });
const at = (z) => (p) => [...p, z]; // a hand at the side of the body
const [near, away] = [at(-13), at(13)];
const guard = [[60, 32, -5], [58, 31, 5]];
const box = (hip, back, hands, turn, feet = [[60, 92], [40, 91]]) => P(hip, back, feet, hands, { turn });
const sway = (g, more) => P([50 + 4 * g, 60], -90 + 6 * g, [[g < 0 ? 36 : 43, 92], [g > 0 ? 64 : 57, 92]], more);
Object.assign(MOVES, {
  walk: { a: P([49, 58], -87, [[60, 91], [37, 89]], [[42, 56], [58, 53]]), b: P([49, 58], -87, [[37, 89], [60, 91]], [[58, 53], [42, 56]]), gait: 7, pace: 620 },
  skip: { a: P([50, 59], -88, [[49, 92], [53, 92]], [near([54, 51]), away([54, 51])]), b: P([50, 53], -88, [[47, 86], [51, 86]], [near([55, 48]), away([55, 48])]), fast: true, pace: 330, prop: 'rope', still: 0.5 },
  hoop: { a: P([47.5, 58], -94, [[42, 92], [58, 92]], [[27, 27], [73, 27]]), b: P([52.5, 58], -86, [[42, 92], [58, 92]], [[27, 27], [73, 27]]), front: true, fast: true, pace: 420, prop: 'hoop' },
  dance: flow([sway(-1, [[34, 18], [57, 55]]), sway(1, [[42, 42], [64, 42]]), sway(1, [[43, 55], [66, 18]]), sway(-1, [[36, 42], [58, 42]])], { front: true, pace: 430, hop: 1.6, fast: true, still: 2 }),
  zumba: flow([sway(-1, [[24, 24], [48, 20]]), sway(1, [[36, 52], [70, 48]]), sway(1, [[52, 20], [76, 24]]), sway(-1, [[30, 48], [64, 52]])], { front: true, pace: 400, hop: 2.4, fast: true, still: 2 }),
  aerobics: flow([P([42, 59], -90, [[38, 92], [46, 92]], [[37, 40], [47, 40]]), P([50, 61], -90, [[36, 92], [64, 92]], [[25, 33], [75, 33]]), P([58, 59], -90, [[54, 92], [62, 92]], [[53, 40], [63, 40]]), P([50, 61], -90, [[36, 92], [64, 92]], [[36, 12], [64, 12]])], { front: true, pace: 520, hop: 1.2, fast: true }),
  punch: flow([box([50, 60], -86, guard, 0), box([51, 60], -84, [[72, 33, 15], guard[1]], -32), box([50, 60], -86, guard, 0), box([52, 60], -82, [guard[0], [74, 33, -15]], 34), box([50, 60], -86, guard, 0), box([46, 58], -104, [[54, 36, -6], [52, 35, 6]], 0, [[80, 55], [44, 92]])], { pace: 330, still: 1, fast: true }),
  sidestretch: { a: P([50, 58], -113, [[43, 92], [57, 92]], [[24, 18], [32, 13]]), b: P([50, 58], -67, [[43, 92], [57, 92]], [[68, 13], [76, 18]]), front: true, pace: 2100 },
  warrior: flow([wide([[41, 56], [59, 56]]), P([42, 70], -90, [[24, 92], [74, 92]], [[17, 45], [67, 45]]), P([42, 70], -90, [[24, 92], [74, 92]], [[17, 45], [67, 45]]), wide([[46, 12], [54, 12]]), P([58, 70], -90, [[26, 92], [76, 92]], [[33, 45], [83, 45]]), P([58, 70], -90, [[26, 92], [76, 92]], [[33, 45], [83, 45]])], { front: true, open: true, pace: 1500 }),
  surya: flow([P([55, 58], -92, [[53, 92], [58, 92]], [[57, 9], [54, 9]]), P([50, 58], 52, [[53, 92], [58, 92]], [[66, 90], [64, 90]]), P([42, 74], -14, [[10, 88], [10, 88]], [[66, 91], [65, 91]]), P([42, 88], -38, [[8, 88], [8, 88]], [[65, 91], [64, 91]], { prone: true }), P([30, 55], 44, [[14, 88], [14, 88]], [[66, 91], [65, 91]]), P([50, 58], 52, [[53, 92], [58, 92]], [[66, 90], [64, 90]])], { pace: 1500, mat: true, still: 4 }),
  // Says hello: waves three times, then rests a little
  hello: flow([[[59, 53], 0], [[70, 20], 1], [[64, 15], 1], [[71, 20], 1], [[64, 15], 1], [[71, 20], 1], [[59, 53], 0], [[59, 53.6], 0], [[59, 53], 0], [[59, 53.6], 0]].map(([hand, up]) => P([50, 58], -90 - up * 2, [[45, 92], [55, 92]], [[41, 53], hand])), { front: true, pace: 430, fast: true, still: 1 }),
  // Soft poses for the days of a period. The `eyes` are closed, and `mat: false` leaves the mat out.
  easy: { a: P([50, 86], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[46.5, 74, -9], [53.5, 74, -9]]), b: P([50, 85.6], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[46.5, 73, -10], [53.5, 73, -10]]), front: true, mat: true, pace: 3200, eyes: 'closed' },
  resting: { a: P([50, 86], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[46.5, 74, -9], [53.5, 74, -9]]), b: P([50, 85.4], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[46.5, 72.8, -10], [53.5, 72.8, -10]]), front: true, mat: false, pace: 3400, eyes: 'closed' },
  childpose: { a: P([22, 83], 4, [[20, 90], [21, 90]], [[69, 91], [68, 91]]), b: P([21, 83.4], 5, [[20, 90], [21, 90]], [[72, 91], [71, 91]]), kneel: true, mat: true, pace: 3000, eyes: 'closed' },
  kneeschest: { a: P([48, 87], 180, [[60, 72], [58, 72]], [[45, 71], [44, 72]]), b: P([48, 86.5], 182, [[55, 67], [53, 67]], [[40, 69], [39, 70]]), mat: true, pace: 2600, elbow: 1, eyes: 'closed' },
  seatside: { a: P([50, 86], -110, [[53, 90.5, -13], [47, 90.5, -13]], [[24, 90, 0], [30, 46, 0]]), b: P([50, 86], -70, [[53, 90.5, -13], [47, 90.5, -13]], [[70, 46, 0], [76, 90, 0]]), front: true, mat: true, pace: 2600, eyes: 'closed' },
  legsup: { a: P([46, 88], 180, [[73, 71], [73, 72]], [[37, 91, -13], [37, 91, 13]]), b: P([46, 88], 180, [[73, 71], [73, 72]], [[35, 91, -15], [35, 91, 15]]), box: [62, 74, 26, 18], mat: true, pace: 3200, eyes: 'closed' },
});

// Small moves for a break at work. Most of them are done on the chair.
const chair = (hands, more, back = -90) => P([40, 70], back, [[57, 91], [59, 92]], hands, more);
const onSeat = { box: [30, 74, 18, 22] };
const onKnees = [[55, 66], [53, 67]];
Object.assign(MOVES, {
  seatlook: { a: chair(onKnees), b: chair(onKnees), ...onSeat, look: [58, -58], pace: 2400, still: 0.9, yaw: 62 },
  seatshrug: { a: chair([[53, 64], [51, 65]]), b: chair([[53, 67], [51, 68]]), ...onSeat, shrug: 3.4, pace: 1500, still: 0.1, yaw: 52 },
  seatsqueeze: { a: chair([[58, 56, -8], [58, 56, 8]]), b: chair([[43, 57, -9], [43, 57, 9]]), ...onSeat, pace: 1800, still: 1, yaw: 14 },
  seattwist: { a: chair([[47, 51, 4], [48, 53, -4]]), b: chair([[47, 51, 4], [48, 53, -4]]), ...onSeat, turn: [34, -34], pace: 2400, still: 0.9, yaw: 68 },
  seatleg: { a: chair(onKnees), b: P([40, 70], -90, [[74, 72], [59, 92]], onKnees), ...onSeat, pace: 1700, still: 1 },
  seatwrist: { a: chair([[63.5, 51, -3.5], [65.5, 49.5, -2.5]]), b: chair([[63.5, 50, -3.5], [64.5, 45.5, -2.5]]), ...onSeat, flex: [85, 0], pace: 2200, still: 1 },
  leanback: { a: P([49, 57.2], -90, F, [[44, 57], [43, 57]]), b: P([53, 57.6], -108, F, [[47.5, 57], [46.5, 57]]), elbow: 1, pace: 2300, still: 1 },
  chestopen: { a: P([49, 57.2], -88, F, [[42, 58, -1.6], [42, 58, 1.6]]), b: P([50, 57.2], -96, F, [[31, 53, -1.6], [31, 53, 1.6]]), pace: 2100, still: 1 },
});

// Yoga poses one by one. The person goes into the pose, stays there and comes back.
// `through` is the way there, so the arms go around the body and not through it.
const through = (a, way, b, more) => flow([a, way, b, b, way], { pace: 1150, still: 2, ...more });
const slow = { hold: true, still: 1, pace: 2300 };
const flat = [[84, 89.5], [84, 89.5]];
const onHips = [[47, 53, -10], [47, 53, 10]];
const treeLegs = [[49, 92], [49, 69]];
const tree = (hands) => P([50, 57.3], -90, treeLegs, hands);
const wings = [[24, 36], [76, 36]];
const joined = [[48.8, 9], [51.2, 9]];
const wideLegs = [[23.5, 92], [76.5, 92]];
const split = [[62, 92], [16.7, 90]];
const sitUp = [[70.5, 90], [70, 90]];
Object.assign(MOVES, {
  ytree: flow([P([50, 57.3], -90, [[46, 92], [54, 92]], [[41, 57], [59, 57]]), tree(wings), tree(joined), tree(joined), tree(wings)], { front: true, open: true, long: true, pace: 1300, still: 2 }),
  ywarrior1: through(P([42, 65], -90, split, [[45, 64], [43, 64]]), P([44, 67], -90, split, [[68, 44], [67, 45]]), P([46.5, 70.5], -90, split, [[49, 22], [47, 22]])),
  ywarrior2: { a: P([50, 66], -90, wideLegs, [[39, 72], [61, 72]]), b: P([42, 70], -90, [[24, 92], [74, 92]], [[8, 49], [76, 49]]), front: true, open: true, long: true, look: [0, -58], ...slow },
  ytriangle: { a: P([50, 66], -90, wideLegs, [[18, 43], [82, 43]]), b: P([51, 66], -150, wideLegs, [[24, 88], [44, 14]]), front: true, open: true, long: true, ...slow },
  ybridge: { ...MOVES.bridge, ...slow },
  yboat: { a: P([46, 86.5], -112, [[74, 91], [72, 91]], [[57, 73], [55, 74]]), b: P([48, 86.5], -124, [[79.5, 68], [79, 69]], [[60, 72], [59, 73]]), up: true, ...slow },
  ychild: { a: P([24, 81], -76, [[20, 90], [21, 90]], [[43, 77], [42, 78]]), b: P([22, 83], 4, [[20, 90], [21, 90]], [[70, 91], [69, 91]]), kneel: true, mat: true, eyes: 'closed', ...slow },
  ycobra: { ...MOVES.cobra, ...slow },
  ydog: { a: P([45, 74], -14, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), b: P([31, 58.5], 41, [[14, 89], [14, 89]], [[69, 91], [68, 91]]), toes: true, mat: true, ...slow },
  ycatcow: { ...MOVES.catcow, pace: 2200 },
  yforward: through(P([36, 87], -92, sitUp, [[41, 39], [39, 39]]), P([36, 87], -72, sitUp, [[66, 56], [65, 57]]), P([36, 87], -30, sitUp, [[75, 84], [74, 85]]), { mat: true, up: true }),
  ybutterfly: { a: P([50, 87], -90, [[49.4, 90.5, -12.5], [50.6, 90.5, -12.5]], [[48, 87.5, -13.5], [52, 87.5, -13.5]]), b: P([50, 86.2], -90, [[49.4, 90.5, -13], [50.6, 90.5, -13]], [[48, 87.5, -14], [52, 87.5, -14]]), front: true, open: true, mat: true, pace: 2400 },
  ycorpse: { a: P([50, 88], 180, [[84, 89.5, -6], [84, 89.5, 6]], [[50, 91, -13], [50, 91, 13]]), b: P([50, 87.5], 180, [[84, 89.5, -6], [84, 89.5, 6]], [[50, 90.6, -13], [50, 90.6, 13]]), mat: true, pace: 3200, eyes: 'closed' },
});

// Stretches, and the soft moves of a warm-up
Object.assign(MOVES, {
  neckturn: { a: stand(DOWN), b: stand(DOWN), look: [58, -58], pace: 2400, still: 0.9, yaw: 58 },
  neckside: { a: wide([[41, 56], [59, 56]]), b: wide([[50.5, 17], [60, 57]]), front: true, bow: [0, 26], ...slow },
  armcross: { a: wide([[41, 56, -4], [59, 56, -4]]), b: wide([[69, 38, -10], [51, 39, -12]]), front: true, ...slow },
  chesthold: { ...MOVES.chestopen, ...slow },
  sidehold: through(wide([[41, 56], [59, 56]]), P([50, 58], -94, [[43, 92], [57, 92]], [[39, 58], [79, 27]]), P([50, 58], -114, [[43, 92], [57, 92]], [[34, 60], [24, 10]]), { front: true, long: true }),
  sittwist: { a: P([50, 86], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[38, 82, -12], [62, 82, -12]]), b: P([50, 86], -90, [[53, 90.5, -13], [47, 90.5, -13]], [[66, 80, -13], [66, 90, 12]]), front: true, mat: true, turn: [0, 62], ...slow },
  kneehug: { a: P([48, 87], 180, [[69, 92], [66, 92]], [[47, 91], [47, 91]]), b: P([48, 86.5], 184, [[55, 67], [53, 67]], [[41, 70], [40, 71]]), mat: true, elbow: 1, eyes: 'closed', ...slow },
  lowlunge: { a: P([47, 72], -90, [[65, 92], [24, 90]], [[60, 68], [58, 69]]), b: P([56, 77], -94, [[65, 92], [26, 90]], [[66, 72], [64, 73]]), kneel: 'b', mat: true, ...slow },
  legback: { a: P([45, 60], -88, [[62, 92], [44, 92]], [[50, 60], [48, 60]]), b: P([40, 62], -30, [[62, 92], [42, 92]], [[57, 71], [55, 72]]), ...slow },
  thighhold: { a: P([49, 58], -90, [[45, 90], [49, 92]], [[47, 58], [73, 38]]), b: P([49, 58], -90, [[38.5, 66], [49, 92]], [[36.6, 62], [73, 38]]), wall: 76, heel: true, ...slow },
  calfwall: { a: P([46, 60], -88, [[62, 92], [30, 92]], [[73, 38], [73, 40]]), b: P([50, 63], -78, [[62, 92], [30, 92]], [[73, 39], [73, 41]]), wall: 76, ...slow },
  wristhold: { ...MOVES.seatwrist, ...slow },
  // Warm-up
  shoulderroll: { a: stand([[50, 54], [48, 54]]), b: stand([[50, 57], [48, 57]]), shrug: 3.4, pace: 1100, still: 0.1, yaw: 50 },
  hipcircle: { ...MOVES.hoop, a: P([47, 59.6], -95, [[42, 92], [58, 92]], [[41, 53], [54, 53]]), b: P([53, 59.6], -85, [[42, 92], [58, 92]], [[46, 53], [59, 53]]), prop: undefined, fast: true, pace: 900 },
  legswing: { a: P([49, 58], -87, [[71, 83], [49, 92]], onHips), b: P([49, 58], -84, [[29, 84], [49, 92]], onHips), swing: true, fast: true, pace: 900 },
  halfsquat: { a: stand([[70, 40], [69, 41]]), b: P([43, 67], -72, F, [[73, 45], [72, 46]]), pace: 1500 },
  bodyturn: { a: wide([[42, 38], [58, 38]]), b: wide([[42, 38], [58, 38]]), front: true, turn: [-42, 42], pace: 1300 },
  heelkick: { a: P([49, 58], -88, [[49, 92], [35, 72]], [[59, 42], [57, 41]]), b: P([49, 58], -88, [[35, 72], [49, 92]], [[57, 41], [59, 42]]), step: true, heel: true, pace: 620 },
  slowmarch: march({ pace: 1300 }),
});

// Pilates and balance, without equipment
const legsLow = [[76, 65], [75, 66]];
const rollLie = P([50, 88], 180, flat, [[3, 86], [2, 87]]);
const rollUp = P([50, 88], 180, flat, [[28, 63], [27, 63]]);
const rollSit = P([50, 87], 268, flat, [[73, 64], [72, 65]]);
const spread = [[49, 37, -31], [49, 37, 31]];
Object.assign(MOVES, {
  hundred: { a: P([50, 87], 206, legsLow, [[51, 82], [50, 83]]), b: P([50, 87], 206, legsLow, [[51, 76], [50, 77]]), mat: true, fast: true, pace: 420 },
  rollup: flow([rollLie, rollUp, rollSit, P([50, 87], 318, flat, [[88, 82], [87, 83]]), rollSit, rollUp], { mat: true, up: true, pace: 1150, still: 2 }),
  legpullin: { a: P([50, 87], 208, [[83, 77], [62, 71]], [[50, 69], [49, 70]]), b: P([50, 87], 208, [[62, 71], [83, 77]], [[50, 69], [49, 70]]), mat: true, pace: 1100 },
  toetap: { a: lying([[47, 91], [47, 91]], [[66, 69], [65, 70]]), b: lying([[47, 91], [47, 91]], [[72, 90], [65, 70]]), mat: true },
  swimming: { a: P([46, 88], -11, [[12, 85], [13, 77]], [[92, 72], [93, 81]]), b: P([46, 88], -11, [[13, 77], [12, 85]], [[92, 81], [93, 72]]), prone: true, fast: true, pace: 480 },
  sidelift: { a: P([46, 86.5], -9, [[12, 86, -1], [12, 90.5, 1]], [[60, 91, -12], [95, 90, -5]]), b: P([46, 86.5], -9, [[17, 66, -1], [12, 90.5, 1]], [[60, 91, -12], [95, 90, -5]]), roll: -90, yaw: 18, mat: true },
  spinereach: { a: P([38, 87], -90, [[71, 90, -9], [71, 90, 9]], [[62, 62], [61, 63]]), b: P([38, 87], -42, [[71, 90, -9], [71, 90, 9]], [[79, 80], [78, 81]]), mat: true, up: true, pace: 1900 },
  plankleg: { a: P([45, 74], -14, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), b: P([45, 74], -14, [[13, 88], [12, 71]], [[69, 91], [68, 91]]), toes: true, mat: true },
  oneleg: { a: P([49, 58], -90, F, onHips), b: P([49, 58], -90, [[49, 92], [59, 76]], onHips), ...slow },
  toestand: { a: P([49, 58], -90, F, [[50, 57, -9], [50, 57, 9]]), b: P([51, 53.2], -90, [[49, 87.6], [54, 87.6]], [[51, 32, -31], [51, 32, 31]]), tip: true, ...slow },
  linewalk: { a: P([49, 58], -89, [[54, 92, -0.8], [43, 90.5, 0.8]], spread), b: P([49, 58], -89, [[43, 90.5, -0.8], [54, 92, 0.8]], spread), gait: 5, pace: 1000 },
  onelegreach: through(stand([[53, 56], [51, 56]]), P([48, 58], -52, [[47, 92], [30, 78]], [[84, 50], [83, 51]]), P([46, 58], -14, [[47, 92], [12, 54]], [[93, 44], [92, 45]])),
  sideleghold: { ...MOVES.sideleg, ...slow },
  taparound: flow([P([49, 59], -89, [[49, 92], [53, 92, 3]], onHips), P([47, 60], -86, [[49, 92], [66, 91, 3]], onHips), P([49, 59], -89, [[49, 92], [53, 92, 3]], onHips), P([49, 60], -86, [[49, 92], [48, 91, 20]], onHips), P([49, 59], -89, [[49, 92], [53, 92, 3]], onHips), P([51, 60], -80, [[49, 92], [31, 90, 3]], onHips)], { pace: 900, still: 1, yaw: 40 }),
});

// Things from home instead of weights: full bottles and a bag of books. Also slow ones, and poses that are held.
const held = (move, more) => ({ a: move.b, b: move.b, pace: 2600, ...more });
Object.assign(MOVES, {
  palmpress: { a: stand([[58, 40, -1], [58, 40, 1]]), b: stand([[73, 38, -1], [73, 38, 1]]), yaw: 50 },
  floorpressbag: floor({ prop: 'bag' }), flybottle: { ...MOVES.flydb, prop: 'bottles' },
  slowpushup: { ...MOVES.pushup, pace: 3000 },
  pushuphold: { ...MOVES.pushup, a: P([45.9, 80], -9, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), b: P([46, 80.8], -8.5, [[13, 88], [13, 88]], [[69, 91], [68, 91]]), pace: 1800 },
  rowbottle: row({ prop: 'bottles' }), reverseflybottle: { ...MOVES.reversefly, prop: 'bottles' },
  elbowsback: { a: stand([[73, 41], [72, 42]]), b: stand([[54, 46], [53, 47]]), elbow: -1 },
  floorpull: { a: P([46, 88], -12, [[12, 88], [12, 88]], [[94, 76, -5], [93, 77, 5]]), b: P([46, 88], -15, [[12, 88], [12, 88]], [[78, 74, -14], [77, 75, 14]]), prone: true },
  pulloverbag: { ...pullover, prop: 'bag' },
  shrugbag: { a: stand([[54, 53], [52, 53]]), b: stand([[54, 56], [52, 56]]), shrug: 3.4, prop: 'bag', pace: 1500, still: 0.1 },
  lateralbottle: { ...sides, prop: 'bottles' }, pressbottle: press({ prop: 'bottles' }), frontbottle: { ...front, prop: 'bottles' },
  curlbottles: curl({ prop: 'bottles' }), slowcurl: curl({ prop: 'bottles', pace: 3000 }), curlonebottle: { ...MOVES.curlone, prop: 'bottles' },
  seatcurlbottle: { ...MOVES.seatcurl, prop: 'bottleA' },
  widecurl: { a: wide([[36, 54], [64, 54]]), b: wide([[37, 35], [63, 35]]), front: true, prop: 'bottles' },
  crosscurl: { a: wide([[41, 55, -1], [47, 37, -9]]), b: wide([[53, 37, -9], [59, 55, -1]]), front: true, prop: 'bottles' },
  kickbackbottle: { ...kick, prop: 'bottles' }, lyingtricepsbottle: { ...lowerTriceps, prop: 'bottles' }, tricepsbag: { ...over, prop: 'bag' }, wristbag: { ...wrist, prop: 'bag' },
  towelhold: { ...MOVES.towelpull, a: wide([[34, 40], [66, 40]]), b: wide([[33, 40], [67, 40]]), pace: 700 },
  onebagwalk: { ...MOVES.marchkb, prop: 'bagB' },
  reversecrunch: { a: P([52, 87], 180, [[73, 92], [70, 92]], [[51, 91], [51, 91]]), b: P([51, 85.5], 184, [[52, 60], [50, 61]], [[51, 91], [51, 91]]) },
  flutter: { a: P([48, 88], 180, [[82, 86], [81, 76]], [[47, 91], [47, 91]]), b: P([48, 88], 180, [[81, 76], [82, 86]], [[47, 91], [47, 91]]), fast: true, pace: 380 },
  hingebag: hinge({ prop: 'bag' }), hingechestbag: { ...hold, prop: 'bag' }, bridgebag: { ...lift, prop: 'bag' }, sumobag: { ...sumo, prop: 'bag' },
  gobletbag: squat([[58, 41], [57, 42]], [[63, 60], [62, 61]], { prop: 'bag' }),
  supermanhold: held(MOVES.superman, { a: P([46, 88], -13, [[13, 80], [13, 81]], [[93, 74], [92, 75]]) }),
  birddoghold: { ...MOVES.birddog, a: four([24, 90]), ...slow },
  pronelegs: { a: P([46, 88], -4, [[12, 88], [12, 88]], [[80, 90, -7], [80, 90, 7]]), b: P([46, 88], -4, [[13, 77], [13, 78]], [[80, 90, -7], [80, 90, 7]]), prone: true },
  bridgehold: held(MOVES.bridge, { a: P([50, 74.5], 151, [[69, 92], [66, 92]], [[52, 91], [52, 91]]) }),
  pulsesquat: { a: P([41, 69], -68, F, [[72, 49], [71, 50]]), b: P([39, 73.5], -62, F, [[72, 53], [71, 54]]), fast: true, pace: 520 },
  slowcalf: { ...MOVES.calf, pace: 2800 }, calfbag: { ...calf, prop: 'bag' }, seatcalfbag: { ...seatCalf, prop: 'bag' },
  seatonecalf: seat([[58, 66], [56, 67]], [[62, 86], [58, 92]], { tip: true }),
  toewalk: { a: P([50, 53.4], -89, [[54, 87.6], [43, 86.5]], spread), b: P([50, 53.4], -89, [[43, 86.5], [54, 87.6]], spread), tip: true, gait: 4, pace: 700 },
  skater: { a: P([40, 63], -100, [[37, 92, -1], [50, 88, 9]], [[33, 48], [58, 42]]), b: P([60, 63], -80, [[50, 88, 9], [63, 92, -1]], [[42, 42], [67, 48]]), front: true, fast: true, hop: 4, pace: 620 },
  fastfeet: { a: P([47, 61], -80, [[48, 92], [53, 85]], [[59, 43], [55, 46]]), b: P([47, 61], -80, [[48, 85], [53, 92]], [[55, 46], [59, 43]]), fast: true, pace: 170 },
  fastheels: { ...MOVES.heelkick, fast: true, step: false, hop: 2, pace: 380 },
  softpunch: { ...MOVES.punch, flow: MOVES.punch.flow.slice(0, 4), pace: 620 },
  sidesteps: { ...MOVES.sidestepband, prop: undefined, pace: 900 },
  openhug: { a: wide([[24, 36, -2], [76, 36, -2]]), b: wide([[62, 35, -9], [38, 37, -11]]), front: true, pace: 1300 },
  ymountain: through(wide([[41, 56], [59, 56]]), wide(wings), wide(joined), { front: true, long: true }),
  ychair: { a: stand([[53, 56], [51, 56]]), b: P([39, 72], -66, F, [[62, 28], [61, 29]]), ...slow },
  ygoddess: { a: P([50, 61], -90, [[33, 92], [67, 92]], [[40, 56], [60, 56]]), b: P([50, 73], -90, [[31, 92], [69, 92]], [[35, 32], [65, 32]]), front: true, open: true, ...slow },
  armback: { a: wide([[41, 56, -2], [59, 56, -2]]), b: wide([[47, 25, 6], [41, 17, 1]]), front: true, ...slow },
  scissor: { a: P([48, 88], 180, [[57, 55], [80, 78]], [[47, 91], [47, 91]]), b: P([48, 88], 180, [[80, 78], [57, 55]], [[47, 91], [47, 91]]), mat: true, pace: 1300 },
  legcircle: { a: P([48, 88], 180, [[55, 55, -9], [82, 90]], [[47, 91], [47, 91]]), b: P([48, 88], 180, [[63, 57, 3], [82, 90]], [[47, 91], [47, 91]]), mat: true, pace: 1300 },
  teaser: { ...MOVES.rollup, flow: [rollLie, P([50, 87], 225, [[82, 76], [81, 77]], [[60, 50], [59, 51]]), P([49, 86.5], 236, [[80, 68], [79.5, 69]], [[63, 66], [62, 67]]), P([49, 86.5], 236, [[80, 68], [79.5, 69]], [[63, 67], [62, 68]]), P([50, 87], 225, [[82, 76], [81, 77]], [[60, 50], [59, 51]])] },
  kneehold: { a: P([49, 58], -90, F, [[55, 57, -8], [53, 57, 8]]), b: P([49, 58], -90, [[49, 92], [62, 72]], [[61, 57, -3], [61, 57, 5]]), ...slow },
  legfront: { a: P([49, 58], -90, F, onHips), b: P([48, 58], -94, [[48, 92], [77, 78]], onHips), ...slow },
  legbehind: { a: P([49, 58], -90, F, onHips), b: P([50, 58], -84, [[50, 92], [23, 80]], onHips), ...slow },
  oneleglook: { a: P([49, 58], -90, [[49, 92], [59, 76]], onHips), b: P([49, 58], -90, [[49, 92], [59, 76]], onHips), look: [50, -50], pace: 2400, still: 0.9, yaw: 50 },
});

const rad = (deg) => (deg * Math.PI) / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const lerpPoint = (a, b, t) => (a.length > 2 ? [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)] : [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);

// Finds the middle joint of an arm or leg between two points.
export function joint(from, to, l1, l2, side) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const far = Math.hypot(dx, dy) || 0.01;
  const d = Math.min(far, l1 + l2 - 0.05);
  const end = [from[0] + (dx / far) * d, from[1] + (dy / far) * d, ...to.slice(2)];
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side;
  return { mid: [from[0] + (dx / far) * along - (dy / far) * off, from[1] + (dy / far) * along + (dx / far) * off], end };
}

const soft = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };

// The two poses around a moment
export function between(move, t) {
  if (!move.flow) return { a: move.a, b: move.b, t };
  const i = Math.min(move.flow.length - 1, Math.floor(t));
  return { a: move.flow[i], b: move.flow[(i + 1) % move.flow.length], t: t - i };
}

// The joints at one moment. `t` goes from 0 to 1, and `way` is 1 when it goes up and -1 when it comes back.
export function solve(move, time, way = 1) {
  const { a, b, t } = between(move, time);
  const arc = 4 * t * (1 - t);
  const jump = (move.hop || 0) * arc;
  const point = (k) => {
    if (k[0] === 'h') return lerpPoint(a[k], b[k], t);
    const up = b[k][1] - a[k][1];
    if (move.step && up) return lerpPoint(a[k], b[k], up < 0 ? soft(0.42, 1, t) : soft(0, 0.58, t));
    const p = lerpPoint(a[k], b[k], t);
    if (move.flow) p[1] -= Math.min(9, Math.abs(b[k][0] - a[k][0]) * 0.3) * arc; // a step, not a slide
    if (move.swing && b[k][0] !== a[k][0]) p[1] += (90 - p[1]) * arc; // a straight leg, like the arm of a clock
    if (move.gait) p[1] += (b[k][0] - a[k][0]) * way > 0 ? -move.gait * arc : (92 - p[1]) * arc * 0.8;
    return p;
  };
  const lift = (p) => { p[1] -= jump; return p; };
  const hip = lift(lerpPoint(a.hip, b.hip, t));
  const back = lerp(a.back, b.back, t);
  const neck = [hip[0] + Math.cos(rad(back)) * LEN.torso, hip[1] + Math.sin(rad(back)) * LEN.torso];
  const head = [neck[0] + Math.cos(rad(back)) * LEN.head, neck[1] + Math.sin(rad(back)) * LEN.head];
  const legs = ['fa', 'fb'].map((k, i) => joint(hip, lift(point(k)), LEN.thigh, LEN.shin, move.front ? (i ? -1 : 1) : -1));
  const bend = move.elbow || 1;
  const more = move.long ? 1.6 : 0; // arms that are quite straight
  const arms = ['ha', 'hb'].map((k, i) => joint(neck, lift(point(k)), LEN.upper + more, LEN.lower + more, move.front ? (i ? -1 : 1) : bend));
  return { hip, neck, head, legs, arms };
}

// Where a movement is at this time. Slow exercises rest a little at both ends.
export function moment(move, now) {
  const at = (now / (move.pace || (move.fast ? 700 : 1450))) % (move.flow?.length || 2);
  if (move.flow) return { t: Math.floor(at) + (move.fast ? (1 - Math.cos(Math.PI * (at % 1))) / 2 : soft(0.12, 0.88, at % 1)), way: 1 };
  const way = at < 1 ? 1 : -1;
  const x = at < 1 ? at : 2 - at;
  if (move.gait) return { t: lerp(x, soft(0, 1, x), 0.45), way };
  if (move.hold) return { t: soft(0.05, 0.5, x), way };
  return { t: move.fast || move.round || move.turn ? (1 - Math.cos(Math.PI * x)) / 2 : soft(0.07, 0.93, x), way };
}

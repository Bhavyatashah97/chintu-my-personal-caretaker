// The rules of Chintu Commando: who is where, who hits whom. No drawing in here. y goes up, the ground is 0.
const { sin, cos, min, max, abs, hypot, atan2, PI, floor, random, sign } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const pick = (list) => list[floor(random() * list.length)];

// ---------- numbers that decide how hard it is ----------
export const LIVES = 5;
export const run = (w) => 238 + min(105, hard(w) * 12); // he gets a little quicker all the time
const GRAVITY = 2050; const JUMP = 770; const HOP = 690; // the hop is the second jump in the air
export const TIER = 118; // from one floor to the next
const FIRST_WAY = 4600; const MORE_WAY = 400; // how far it is to a boss
// 0 at the start, 1 more for every place. It never jumps and never stops, only slower after nine places.
const hard = (w) => { const n = w.stage + w.way; return n < 9 ? n : min(14, 9 + (n - 9) * 0.35); };
export const hardAt = (w) => min(1, hard(w) / 6);
const BALL = (w) => (150 + hard(w) * 13) * (w.wide < 800 ? 0.88 : 1); // how fast their shots fly

export const GUNS = {
  lemon: { wait: 0.17, speed: 800, hurt: 1 },
  chilli: { wait: 0.25, speed: 740, hurt: 1 },
  corn: { wait: 0.075, speed: 900, hurt: 0.75 },
  coconut: { wait: 0.46, speed: 620, hurt: 4, blast: 95 },
  carrot: { wait: 0.3, speed: 560, hurt: 1.2 },
};
const FOES = { burger: { hp: 2, r: 27, pts: 10 }, fries: { hp: 3, r: 27, pts: 15 }, cola: { hp: 6, r: 31, pts: 25 }, donut: { hp: 2, r: 25, pts: 15 }, pizza: { hp: 2, r: 27, pts: 15 }, barrel: { hp: 1, r: 26, pts: 5 }, tiffin: { hp: 2, r: 30, pts: 10 }, slice: { hp: 2, r: 20, pts: 5 }, bomb: { hp: 2, r: 20, pts: 5 } };
export const BOSSES = ['pizzaking', 'burgertank', 'donutship'];

export function world({ wide = 540, tall = 1100 } = {}) {
  const w = { t: 0, wide, tall, cam: 0, stage: 0, way: 0, start: 0, end: FIRST_WAY, built: 0, id: 1, score: 0, kills: 0, plats: [], gaps: [], foes: [], shots: [], balls: [], drops: [], events: [], boss: null, lock: null, over: false, gift: 900, rain: 6, flash: 0, combo: 0, comboT: 0, calm: 0,
    me: { x: 120, y: 0, vx: 0, vy: 0, up: false, jumps: 0, face: 1, aim: 0, duck: false, safe: 0, hearts: LIVES, gun: 'lemon', level: 1, wait: 0, shield: false, power: 0, spin: 0, plat: null, drop: 0, shot: 9, hurt: 9, walk: 0 } };
  build(w); return w;
}
const say = (w, k, x = 0, y = 0, more = {}) => w.events.push({ k, x, y, ...more });

// ---------- the way: it is made piece by piece in front of him ----------
function foe(w, k, x, y, more = {}) { const f = { id: w.id += 1, k, x, y, vx: 0, vy: 0, ...FOES[k], t: random() * 1.5, hit: 0, face: -1, awake: false, ...more }; f.hp += k === 'barrel' || k === 'tiffin' ? 0 : floor(hard(w) * 0.5); f.full = f.hp; w.foes.push(f); return f; }
const plat = (w, x, y, long) => { const p = { x, y, w: long }; w.plats.push(p); return p; };
const fruit = (w, x, y) => w.drops.push({ k: 'fruit', is: pick(['mango', 'apple', 'banana', 'melon']), x, y, t: random() * 6, still: true, vy: 0 });
const row = (w, x, y, n, gap = 46) => { for (let i = 0; i < n; i += 1) fruit(w, x + i * gap, y); };

const PIECES = [
  (w, x) => { foe(w, 'burger', x + 260, 0); foe(w, 'burger', x + 350, 0); plat(w, x + 180, TIER, 200); foe(w, 'fries', x + 300, TIER); return 520; },
  (w, x) => { plat(w, x + 60, TIER, 170); plat(w, x + 250, TIER * 2, 190); foe(w, 'fries', x + 370, TIER * 2); foe(w, 'cola', x + 420, 0); row(w, x + 90, TIER + 34, 3); return 540; },
  (w, x) => { w.gaps.push([x + 130, x + 265]); plat(w, x + 150, TIER * 1.35, 150); row(w, x + 175, TIER * 1.35 + 34, 3); foe(w, 'burger', x + 430, 0); foe(w, 'donut', x + 420, 210); return 540; },
  (w, x) => { foe(w, 'burger', x + 220, 0); foe(w, 'barrel', x + 270, 0); foe(w, 'burger', x + 315, 0); foe(w, 'barrel', x + 365, 0); plat(w, x + 230, TIER, 190); foe(w, 'fries', x + 380, TIER); return 560; },
  (w, x) => { for (const i of [1, 2, 3]) plat(w, x + 240 - i * 14, TIER * i, 130 + i * 28); foe(w, 'fries', x + 320, TIER); foe(w, 'fries', x + 320, TIER * 3); foe(w, 'barrel', x + 300, 0); row(w, x + 245, TIER * 2 + 34, 3); return 580; },
  (w, x) => { w.gaps.push([x + 140, x + 540]); plat(w, x + 110, TIER * 0.9, 130); plat(w, x + 290, TIER * 1.5, 120); plat(w, x + 450, TIER * 0.9, 130); row(w, x + 305, TIER * 1.5 + 34, 2); foe(w, 'donut', x + 420, 330); foe(w, 'fries', x + 640, 0); return 760; },
  (w, x) => { foe(w, 'cola', x + 300, 0); plat(w, x + 230, TIER, 150); foe(w, 'cola', x + 305, TIER); row(w, x + 60, 110, 3); return 520; },
  (w, x) => { for (const i of [0, 1, 2]) foe(w, 'donut', x + 260 + i * 80, 150 + i * 60); foe(w, 'barrel', x + 330, 0); foe(w, 'cola', x + 450, 0); plat(w, x + 80, TIER, 150); return 600; },
  (w, x) => { plat(w, x + 120, TIER, 160); plat(w, x + 330, TIER, 160); plat(w, x + 225, TIER * 2, 160); foe(w, 'fries', x + 420, TIER); foe(w, 'fries', x + 310, TIER * 2); foe(w, 'burger', x + 330, 0); foe(w, 'burger', x + 420, 0); return 580; },
];
function build(w) {
  const to = w.cam + w.wide + 900;
  if (!w.built) { w.built = 420; if (w.stage === 0) { row(w, 260, 34, 3); foe(w, 'burger', 560, 0); foe(w, 'burger', 720, 0); foe(w, 'tiffin', 860, 230, { gift: 'chilli' }); w.gift = 1900; w.built = 900; } }
  while (w.built < min(to, w.end - 500)) {
    let n; do n = floor(random() * PIECES.length); while (n === w.last || n === w.last2); w.last2 = w.last; w.last = n;
    if (w.built > w.gift) { foe(w, 'tiffin', w.built + 200, 250, { gift: gift(w) }); w.gift = w.built + 1250; }
    w.built += PIECES[n](w, w.built);
    if (hard(w) > 1.5 && random() < hard(w) * 0.09) foe(w, 'burger', w.built - 60, 0);
  }
}
// What a tiffin box brings
function gift(w) { const { me } = w; if (me.hearts < LIVES && random() < 0.26) return 'heart'; if (!me.shield && random() < 0.16) return 'shield'; if (me.gun !== 'lemon' && me.level < 3 && random() < 0.45) return me.gun; return pick(['chilli', 'corn', 'coconut', 'carrot'].filter((g) => g !== me.gun)); }

// ---------- one small step in time ----------
// input: x and y of the stick (-1 to 1), jump (just pressed), hold (still pressed), blast (just pressed)
export function step(w, dt, input) {
  w.t += dt; w.flash = max(0, w.flash - dt); w.comboT -= dt; if (w.comboT < 0 && w.combo) w.combo = 0;
  if (w.over) { const { me } = w; me.vy -= GRAVITY * dt; me.y = max(0, me.y + me.vy * dt); me.hurt += dt; shots(w, dt); balls(w, dt); return; }
  move(w, dt, input); shoot(w, dt); if (!w.lock) build(w);
  // the camera only goes forward, like a soldier
  const { me } = w; if (w.lock === null) { const aim = me.x - w.wide * 0.36; if (aim > w.cam) w.cam += min((aim - w.cam) * min(1, dt * 7), 520 * dt); w.way = clamp((w.cam - w.start) / (w.end - w.start), 0, 1); if (w.cam >= w.end) { w.cam = w.lock = w.end; arrive(w); } }
  w.calm = max(0, w.calm - dt); if (w.lock === null && !w.calm && w.way > 0.08 && w.way < 0.93) { w.rain -= dt; if (w.rain < 0) { w.rain = max(3.2, 8.5 - hard(w) * 0.8) * (0.7 + random() * 0.6); if (random() < 0.6) { const n = 1 + floor(random() * min(3, 1 + hard(w) * 0.5)); for (let i = 0; i < n; i += 1) foe(w, 'pizza', w.cam + w.wide * (0.45 + random() * 0.5), min(w.tall - 330, 640) + i * 90, { chute: true, awake: true }); } else { const y = 120 + random() * 220; for (let i = 0; i < 3; i += 1) foe(w, 'donut', w.cam + w.wide + 50 + i * 62, y, { t: i * 0.35 }); } } }
  foes(w, dt); if (w.boss) boss(w, dt); shots(w, dt); balls(w, dt); drops(w, dt);
  const back = w.cam - 160; w.plats = w.plats.filter((p) => p.x + p.w > back); w.gaps = w.gaps.filter((g) => g[1] > back); w.drops = w.drops.filter((d) => !d.gone && d.x > back); w.foes = w.foes.filter((f) => !f.gone && f.x > back);
}

const floorAt = (w, x) => !w.gaps.some(([a, b]) => x > a + 8 && x < b - 8);
function move(w, dt, { x = 0, y = 0, jump = false, hold = false, blast = false }) {
  const { me } = w; me.safe = max(0, me.safe - dt); me.drop = max(0, me.drop - dt); me.shot += dt; me.hurt += dt; me.spin = max(0, me.spin - dt);
  const steep = abs(y) > abs(x) * 2.4 && abs(y) > 0.35; const flat = abs(x) < 0.25 ? 0 : sign(x); const go = steep ? 0 : flat; if (flat && !(steep && abs(x) < 0.3)) me.face = flat;
  me.duck = !me.up && y < -0.55 && abs(x) < 0.75 * abs(y) + 0.05;
  // eight directions
  const v = abs(y) < 0.38 ? 0 : sign(y); me.aim = v > 0 ? (steep ? 90 : 45) : v < 0 ? (me.up ? (steep ? -90 : -45) : go && !me.duck ? -45 : 0) : 0;
  const speed = me.duck ? 0 : go * run(w); me.vx += (speed - me.vx) * min(1, dt * (me.up ? 9 : 16)); me.x = clamp(me.x + me.vx * dt, w.cam + 24, w.lock !== null ? w.cam + w.wide - 26 : w.cam + w.wide - 60); me.walk += me.vx * dt;
  if (jump) { if (me.duck && me.plat) { me.drop = 0.22; me.up = true; me.jumps = 1; me.vy = -60; me.plat = null; } else if (!me.up) { me.vy = JUMP; me.up = true; me.jumps = 1; me.plat = null; say(w, 'jump', me.x, me.y); } else if (me.jumps < 2) { me.vy = HOP; me.jumps = 2; me.spin = 0.42; say(w, 'hop', me.x, me.y); } }
  if (me.up) {
    if (!hold && me.vy > 260) me.vy -= 2600 * dt; me.vy = max(-900, me.vy - GRAVITY * dt); const was = me.y; me.y += me.vy * dt;
    if (me.vy <= 0) {
      if (!me.drop) for (const p of w.plats) if (me.x > p.x - 12 && me.x < p.x + p.w + 12 && was >= p.y - 1 && me.y <= p.y) { land(w, p.y); me.plat = p; break; }
      if (me.up && me.y <= 0 && was >= -30 && floorAt(w, me.x)) land(w, 0);
      if (me.up && me.y < -95) { say(w, 'splash', me.x, -70); const g = w.gaps.find(([a, b]) => me.x > a - 30 && me.x < b + 30); harm(w, true); if (g) me.x = max(w.cam + 40, me.x - g[0] < g[1] - me.x ? g[0] - 26 : g[1] + 26); me.y = 10; me.vy = 640; me.jumps = 1; me.up = true; }
    }
  } else if (me.plat ? me.x < me.plat.x - 14 || me.x > me.plat.x + me.plat.w + 14 : !floorAt(w, me.x)) { me.up = true; me.jumps = 1; me.vy = 0; me.plat = null; }
  if (blast && me.power >= 1) tadka(w);
}
function land(w, y) { const { me } = w; if (me.vy < -500) say(w, 'land', me.x, y); me.y = y; me.vy = 0; me.up = false; me.jumps = 0; me.spin = 0; me.plat = null; }

// ---------- his shots ----------
export const muzzle = (me) => { const a = (me.aim * PI) / 180; return [me.x + me.face * (9 + cos(a) * 50 + max(0, sin(a)) * 13), me.y + (me.duck ? 21 : 31) + sin(a) * 50]; };
const mid = (f) => f.y + f.r * (f.k === 'donut' || f.k === 'tiffin' || f.k === 'slice' || f.k === 'bomb' ? 0 : 1);
const targets = (w) => w.foes.filter((f) => f.awake && !f.gone);
function shoot(w, dt) {
  const { me } = w; me.wait -= dt; if (me.wait > 0) return; const near = w.boss || w.foes.some((f) => f.awake && abs(f.x - me.x) < w.wide); if (!near) return; // he saves his juice when nobody is there
  const g = GUNS[me.gun]; const l = me.level; me.wait = g.wait * (me.gun === 'corn' ? [1, 0.8, 0.62][l - 1] : me.gun === 'coconut' ? [1, 0.85, 0.7][l - 1] : 1); me.shot = 0;
  const [x, y] = muzzle(me); let a = (me.aim * PI) / 180; if (me.face < 0) a = PI - a;
  // a little help: a shot that would nearly hit, hits
  let best = 0.17; let turn = 0; const spots = targets(w).map((f) => [f.x, mid(f)]); if (w.boss?.on) spots.push([w.boss.x, w.boss.y]); for (const [fx, fy] of spots) { const d = hypot(fx - x, fy - y); if (d > w.wide || d < 40) continue; let q = atan2(fy - y, fx - x) - a; q = atan2(sin(q), cos(q)); if (abs(q) < best) { best = abs(q); turn = q; } } a += turn;
  const one = (angle, dx = 0, more = {}) => w.shots.push({ k: me.gun, x: x + cos(angle + PI / 2) * dx, y: y + sin(angle + PI / 2) * dx, vx: cos(angle) * g.speed, vy: sin(angle) * g.speed, hurt: g.hurt, blast: g.blast ? g.blast + l * 12 : 0, t: 0, ...more });
  if (me.gun === 'lemon') one(a); if (me.gun === 'chilli') { const n = [3, 5, 7][l - 1]; for (let i = 0; i < n; i += 1) one(a + (i - (n - 1) / 2) * 0.16); } if (me.gun === 'corn') one(a + (random() - 0.5) * 0.09, (random() - 0.5) * 12); if (me.gun === 'coconut') one(a); if (me.gun === 'carrot') for (let i = 0; i < l; i += 1) one(a + (i - (l - 1) / 2) * 0.5);
  say(w, 'shot', x, y, { gun: me.gun, a });
}
function shots(w, dt) {
  for (const s of w.shots) {
    s.t += dt;
    if (s.k === 'carrot') { let best = 420; let to = null; for (const f of targets(w)) { const d = hypot(f.x - s.x, mid(f) - s.y); if (d < best) { best = d; to = [f.x, mid(f)]; } } if (w.boss?.on) { const d = hypot(w.boss.x - s.x, w.boss.y - s.y); if (d < best + 120) to = [w.boss.x, w.boss.y]; } if (to) { const now = atan2(s.vy, s.vx); let q = atan2(to[1] - s.y, to[0] - s.x) - now; q = atan2(sin(q), cos(q)); const a = now + clamp(q, -7 * dt, 7 * dt); s.vx = cos(a) * GUNS.carrot.speed; s.vy = sin(a) * GUNS.carrot.speed; } }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < 0 && floorAt(w, s.x)) { s.gone = true; if (s.blast) boom(w, s.x, 4, s.blast, s.hurt); else say(w, 'dust', s.x, 2); continue; }
    if (s.x < w.cam - 30 || s.x > w.cam + w.wide + 40 || s.y > w.tall || s.y < -120 || s.t > 1.6) { s.gone = true; continue; }
    const b = w.boss; if (b?.on && hypot(b.x - s.x, b.y - s.y) < b.r + 6) { s.gone = true; if (s.blast) { say(w, 'boom', s.x, s.y, { r: s.blast * 0.7 }); } hitBoss(w, s.hurt * (s.k === 'coconut' ? 0.85 : 1), s.x, s.y); continue; }
    for (const f of w.foes) if (!f.gone && f.awake && hypot(f.x - s.x, mid(f) - s.y) < f.r + 9) { s.gone = true; if (s.blast) boom(w, s.x, s.y, s.blast, s.hurt); else hit(w, f, s.hurt, s.x, s.y); break; }
  }
  w.shots = w.shots.filter((s) => !s.gone);
}
function boom(w, x, y, r, hurt) { say(w, 'boom', x, y, { r }); for (const f of w.foes) if (!f.gone && f.awake && hypot(f.x - x, mid(f) - y) < r + f.r * 0.6) hit(w, f, hurt, f.x, mid(f)); if (w.boss?.on && hypot(w.boss.x - x, w.boss.y - y) < r + w.boss.r) hitBoss(w, hurt, x, y); }
function hit(w, f, hurt, x, y) { if (f.gone) return; f.hp -= hurt; f.hit = 0.12; if (f.hp > 0) { say(w, 'tick', x, y); return; } fallen(w, f); }
function fallen(w, f) {
  f.gone = true; const y = mid(f); if (f.k === 'barrel') { say(w, 'down', f.x, y, { f }); w.score += 5; boom(w, f.x, y, 115, 5); if (hypot(w.me.x - f.x, w.me.y + 30 - y) < 78) harm(w); return; }
  if (f.k === 'tiffin') { say(w, 'open', f.x, y); w.drops.push({ k: 'gift', is: f.gift, x: f.x, y, vy: 260, t: 0 }); return; }
  w.kills += 1; w.combo += 1; w.comboT = 2.6; const times = min(5, 1 + floor(w.combo / 5)); if (w.combo % 5 === 0 && w.combo <= 20) say(w, 'times', w.me.x, w.me.y + 110, { n: times }); const pts = f.pts * times; w.score += pts; say(w, 'down', f.x, y, { f, pts });
  if (f.k !== 'slice' && f.k !== 'bomb' || random() < 0.4) w.drops.push({ k: 'fruit', is: pick(['mango', 'apple', 'banana', 'melon']), x: f.x, y, vy: 330, vx: (random() - 0.5) * 60, t: 0 });
}
// The big one: hot tadka over the whole screen
function tadka(w) { const { me } = w; me.power = 0; me.safe = max(me.safe, 1.2); w.flash = 0.7; w.balls = []; say(w, 'tadka', me.x, me.y + 30); for (const f of [...w.foes]) if (f.awake && !f.gone && f.x < w.cam + w.wide + 20 && f.k !== 'tiffin') { f.hp = 0; fallen(w, f); } if (w.boss?.on) hitBoss(w, 16, w.boss.x, w.boss.y); }

// ---------- he is hit ----------
function harm(w, anyway = false) {
  const { me } = w; if (w.over || (me.safe > 0 && !anyway)) return; if (me.safe > 0) return;
  if (me.shield) { me.shield = false; me.safe = 1.3; say(w, 'noshield', me.x, me.y + 30); return; }
  me.hearts -= 1; me.hurt = 0; me.safe = 2.3; w.combo = 0; if (me.level > 1) me.level -= 1; else me.gun = 'lemon';
  say(w, 'ouch', me.x, me.y + 30); if (!anyway) { me.vy = 420; me.up = true; me.jumps = 1; me.plat = null; me.vx = -me.face * 260; }
  if (me.hearts <= 0) { w.over = true; me.up = true; me.vy = 560; say(w, 'over', me.x, me.y); }
}
const touch = (w, x, y, r) => { const { me } = w; const tall = me.duck ? 32 : 60; const ny = clamp(y, me.y + 10, me.y + tall - 10); return hypot(x - me.x, y - ny) < r + 15; };

// ---------- the junk food army ----------
const throwBall = (w, x, y, a, speed, more = {}) => w.balls.push({ x, y, vx: cos(a) * speed, vy: sin(a) * speed, r: 9, t: 0, k: 'red', ...more });
const toMe = (w, x, y) => atan2(w.me.y + 32 - y, w.me.x - x);
function foes(w, dt) {
  const { me } = w; const h = hard(w);
  for (const f of w.foes) {
    if (f.gone) continue; if (!f.awake) { if (f.x < w.cam + w.wide + 30) f.awake = true; else continue; }
    f.t += dt; f.hit = max(0, f.hit - dt); f.kick = max(0, (f.kick || 0) - dt); const seen = f.x < w.cam + w.wide - 20 && f.x > w.cam; const dx = me.x - f.x;
    if (f.k === 'burger') { if (!f.up) { f.vx = f.face * (72 + h * 9); const next = f.x + f.face * 24; if (f.y <= 0 && !floorAt(w, next)) { f.up = true; f.vy = 620; f.vx = f.face * 230; } if (abs(dx) > 90 && random() < dt * 1.4) f.face = sign(dx) || -1; } else { f.vy -= GRAVITY * dt; f.y += f.vy * dt; if (f.y <= 0 && f.vy < 0 && floorAt(w, f.x)) { f.y = 0; f.up = false; } if (f.y < -120) f.gone = true; } f.x += f.vx * dt; }
    if (f.k === 'pizza') { if (f.chute) { f.vy = -95; f.y += f.vy * dt; f.x += sin(f.t * 2.2) * 40 * dt; for (const p of w.plats) if (abs(f.y - p.y) < 6 && f.x > p.x && f.x < p.x + p.w) { f.chute = false; f.y = p.y; f.on = p; } if (f.y <= 0) { f.chute = !floorAt(w, f.x); f.y = f.chute ? f.y : 0; if (f.y < -90) f.gone = true; } } else { f.face = sign(dx) || -1; f.vx = f.face * (95 + h * 10); f.x += f.vx * dt; if (f.on && (f.x < f.on.x || f.x > f.on.x + f.on.w)) { f.y -= 420 * dt; if (f.y <= 0) { f.y = 0; f.on = null; } } if (!f.on && !floorAt(w, f.x)) { f.y -= 420 * dt; if (f.y < -100) f.gone = true; } } }
    if (f.k === 'fries') { f.face = sign(dx) || -1; f.aim = toMe(w, f.x, f.y + 30); const wait = max(1.5, 2.7 - h * 0.13); if (seen && f.t > wait) { f.t = 0; f.kick = 0.16; const n = h > 3 ? 3 : 1; for (let i = 0; i < n; i += 1) throwBall(w, f.x + cos(f.aim) * 34, f.y + 32 + sin(f.aim) * 34, f.aim + (i - (n - 1) / 2) * 0.2, BALL(w)); say(w, 'spit', f.x, f.y + 30); } f.warn = seen ? clamp((f.t - wait + 0.45) / 0.45, 0, 1) : 0; }
    if (f.k === 'cola') { f.face = sign(dx) || -1; const wait = max(1.6, 2.6 - h * 0.1); if (seen && f.t > wait) { f.t = 0; f.kick = 0.2; const time = 1.15; const tx = me.x + me.vx * 0.3; throwBall(w, f.x + f.face * 22, f.y + 74, 0, 0, { k: 'fizz', r: 12, fall: 620, vx: clamp((tx - f.x) / time, -330, 330), vy: (me.y + 20 - f.y - 74 + 0.5 * 620 * time * time) / time }); say(w, 'spit', f.x, f.y + 60); } f.warn = seen ? clamp((f.t - wait + 0.45) / 0.45, 0, 1) : 0; }
    if (f.k === 'donut') { f.base ??= f.y; f.x -= (125 + h * 9) * dt; f.y = f.base + sin(f.t * 3.1) * 46; if (seen && h > 0.7 && !f.shot && dx > -160) { f.shot = true; throwBall(w, f.x, f.y - 20, -PI / 2, BALL(w) * 0.9); say(w, 'spit', f.x, f.y); } }
    if (f.k === 'tiffin') { f.base ??= f.y; f.x += (w.lock !== null ? -70 : max(-40, run(w) * 0.45)) * dt * (f.t > 9 ? 2.4 : 1); f.y = f.base + sin(f.t * 2.4) * 40; if (f.t > 9 && f.x > w.cam + w.wide + 60) f.gone = true; }
    if (f.k === 'slice') { if (f.t > 0.4) { const a = toMe(w, f.x, f.y); f.vx += cos(a) * 340 * dt; f.vy += sin(a) * 340 * dt; const v = hypot(f.vx, f.vy); const top = 160 + h * 10; if (v > top) { f.vx *= top / v; f.vy *= top / v; } } f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > 7) f.gone = true; }
    if (f.k === 'bomb') { f.vy -= 500 * dt; f.y += f.vy * dt; f.x += f.vx * dt; if (f.y <= 12) { f.gone = true; say(w, 'boom', f.x, 14, { r: 70 }); for (const d of [0, PI]) throwBall(w, f.x, 16, d, BALL(w)); if (hypot(me.x - f.x, me.y - 12) < 66) harm(w); } }
    if (f.gone || f.k === 'barrel' || f.k === 'tiffin') continue;
    if (touch(w, f.x, mid(f), f.r * 0.72)) { // from above he jumps on them
      if (me.vy < -80 && me.y > mid(f) - 4) { me.vy = 640; me.jumps = 1; me.up = true; say(w, 'stomp', f.x, mid(f)); hit(w, f, 3, f.x, mid(f)); } else harm(w);
    }
  }
}
function balls(w, dt) { for (const b of w.balls) { b.t += dt; if (b.fall) b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 4 && b.vy < 0 && floorAt(w, b.x) || b.y < -130) { b.gone = true; if (b.y > -60) say(w, b.k === 'fizz' || b.k === 'meat' ? 'fizz' : 'dust', b.x, 4); } if (b.x < w.cam - 60 || b.x > w.cam + w.wide + 160 || b.t > 7) b.gone = true; if (!b.gone && !w.over && touch(w, b.x, b.y, b.r - 3)) { b.gone = true; harm(w); } } w.balls = w.balls.filter((b) => !b.gone); }

function drops(w, dt) {
  const { me } = w;
  for (const d of w.drops) {
    d.t += dt; const dist = hypot(me.x - d.x, me.y + 30 - d.y); if (d.fly || (dist < 105 && (d.k === 'fruit' || dist < 70) && d.t > 0.25)) { d.fly = true; const k = min(1, dt * (8 + d.t * 2)); d.x += (me.x - d.x) * k; d.y += (me.y + 30 - d.y) * k; } else if (!d.still) { d.vy -= 900 * dt; const was = d.y; d.y += d.vy * dt; d.x = clamp(d.x + (d.vx || 0) * dt, w.cam + 24, w.cam + w.wide - 30); const stop = [0, ...w.plats.filter((p) => d.x > p.x && d.x < p.x + p.w).map((p) => p.y)].map((y) => y + 26).find((y) => was >= y - 1 && d.y <= y); if (stop !== undefined && d.vy < 0) { d.y = stop; d.still = true; } }
    if (d.k === 'fruit' && d.t > 14 && d.vy) d.gone = true;
    if (dist < 36) { d.gone = true; if (d.k === 'fruit') { w.score += 2; const was = me.power; me.power = min(1, me.power + 0.055); say(w, 'fruit', d.x, d.y); if (was < 1 && me.power >= 1) say(w, 'full', me.x, me.y); } else take(w, d); }
  }
}
function take(w, d) { const { me } = w; w.score += 10; if (d.is === 'heart') me.hearts = min(LIVES, me.hearts + 1); else if (d.is === 'shield') me.shield = true; else if (me.gun === d.is) me.level = min(3, me.level + 1); else { me.gun = d.is; me.level = max(1, me.level - 1); me.wait = 0; } say(w, 'gift', d.x, d.y, { is: d.is, level: me.level }); }

// ---------- the bosses ----------
function arrive(w) {
  const k = BOSSES[w.stage % 3]; const lap = floor(w.stage / 3); const hp = [80, 120, 145][w.stage % 3] + lap * 110; w.foes = w.foes.filter((f) => f.x < w.cam + w.wide); const a = w.cam;
  w.plats = w.plats.filter((p) => p.x < a + 60); plat(w, a + 50, TIER, 130); plat(w, a + w.wide * 0.4, TIER * 2.05, 130); w.gaps = w.gaps.filter((g) => g[1] < a);
  const r = { pizzaking: 88, burgertank: 78, donutship: 80 }[k]; w.boss = { k, r, hp, full: hp, x: a + w.wide + 160, y: k === 'donutship' ? 420 : k === 'burgertank' ? 128 : r + 4, t: 0, act: 'come', on: false, hit: 0, turn: 0, n: 0, last: '', gift: 0, calm: 0 }; w.rain = 6; say(w, 'boss', 0, 0, { is: k });
}
function hitBoss(w, hurt, x, y) { const b = w.boss; if (!b.on) return; const was = b.hp / b.full; b.hp -= hurt; b.hit = 0.08; say(w, 'tick', x, y); const now = b.hp / b.full; for (const q of [0.66, 0.33]) if (was > q && now <= q) { say(w, 'crack', b.x, b.y); foe(w, 'tiffin', w.cam + w.wide + 20, 300, { gift: w.me.hearts < LIVES && q < 0.5 ? 'heart' : gift(w), awake: true }); }
  if (b.hp <= 0) { b.on = false; b.act = 'down'; b.t = 0; w.balls = []; for (const f of w.foes) if (f.awake && f.k !== 'tiffin') { f.hp = 0; fallen(w, f); } w.me.safe = 3.5; w.score += 200 + w.stage * 50; say(w, 'bossdown', b.x, b.y, { pts: 200 + w.stage * 50 }); } }
function boss(w, dt) {
  const { me } = w; const b = w.boss; const h = hard(w); const angry = b.hp / b.full < 0.4; const home = w.cam + w.wide - b.r - 24; b.t += dt; b.hit = max(0, b.hit - dt);
  const next = (act) => { b.act = act; b.t = 0; b.n = 0; };
  const choose = (list) => { const n = pick(list.filter((q) => q !== b.last)); b.last = n; next(n); };
  if (b.act === 'come') { b.x += (home - b.x) * min(1, dt * 2.6); b.turn += dt * 3 * max(0, (b.x - home) / 160); if (b.t > 1.9) { b.on = true; next('wait'); } return; }
  if (b.act === 'down') {
    b.x += sin(b.t * 60) * 3; if (b.t > 0.16 * (b.n + 1) && b.n < 9) { b.n += 1; say(w, 'boom', b.x + (random() - 0.5) * b.r * 1.8, b.y + (random() - 0.5) * b.r * 1.6, { r: 60 + random() * 40 }); }
    if (b.t > 1.7) { say(w, 'finale', b.x, b.y); for (let i = 0; i < 8; i += 1) w.drops.push({ k: 'fruit', is: pick(['mango', 'apple', 'banana', 'melon']), x: b.x, y: b.y, vy: 300 + random() * 300, vx: (random() - 0.6) * 420, t: 0 }); w.drops.push({ k: 'gift', is: me.hearts < LIVES ? 'heart' : me.level < 3 && me.gun !== 'lemon' ? me.gun : 'shield', x: b.x - 60, y: b.y, vy: 420, vx: -90, t: 0 });
      w.boss = null; w.lock = null; w.stage += 1; w.start = w.cam; w.way = 0; w.end = w.cam + FIRST_WAY + min(5, w.stage) * MORE_WAY; w.built = w.cam + w.wide + 160; w.gift = w.built + 300; w.calm = 5; w.last = -1; say(w, 'place', 0, 0, { n: w.stage }); }
    return;
  }
  const pace = (angry ? 0.72 : 1) * max(0.7, 1 - h * 0.03);
  if (b.k === 'pizzaking') {
    if (b.act === 'wait') { b.y += (b.r + 4 + abs(sin(b.t * 5)) * 12 - b.y) * min(1, dt * 12); b.turn = atan2(sin(b.turn), cos(b.turn)) * (1 - min(1, dt * 6)); b.x += (home - b.x) * min(1, dt * 3); if (b.t > 1.25 * pace) choose(['olives', 'slices', 'roll']); }
    if (b.act === 'olives' && b.t > 0.5 + b.n * 0.55 * pace) { const n = 4 + (angry ? 1 : 0) + (w.stage > 2 ? 1 : 0); const a = toMe(w, b.x - 40, b.y); for (let i = 0; i < n; i += 1) throwBall(w, b.x - 50, b.y + 10, a + (i - (n - 1) / 2) * 0.27 + (b.n % 2) * 0.13, BALL(w), { k: 'olive', r: 11 }); say(w, 'spit', b.x - 50, b.y); b.n += 1; if (b.n > 2) next('wait'); }
    if (b.act === 'slices' && b.t > 0.45 + b.n * 0.4) { foe(w, 'slice', b.x - 30, b.y + 60, { awake: true, t: 0, vx: -120 - b.n * 60, vy: 220 - b.n * 90 }); say(w, 'spit', b.x, b.y + 50); b.n += 1; if (b.n > (angry ? 1 : 0) + min(2, w.stage)) next('wait'); }
    if (b.act === 'roll') { if (b.t < 0.95) { b.turn -= dt * 9 * b.t; b.y = b.r + 4; b.warn = true; } else { b.warn = false; const to = b.n ? home : w.cam - b.r - 60; const v = 360 + h * 14; const d = to - b.x; b.x += sign(d) * min(abs(d), v * dt); b.turn += (sign(d) * v * dt) / b.r; if (b.t < 1.01) say(w, 'rolling'); if (abs(d) < 4) { b.n += 1; say(w, 'thud', b.x, 0); if (b.n > 1) next('wait'); } } }
  }
  if (b.k === 'burgertank') {
    b.x += (home - 30 + sin(w.t * 0.8) * 40 - b.x) * min(1, dt * 1.6); b.y = 128 + sin(w.t * 14) * 1.2; b.aim = 2.4;
    if (b.act === 'wait' && b.t > 1.2 * pace) choose(['shells', 'guards', 'spray']);
    if (b.act === 'shells' && b.t > 0.4 + b.n * 0.5 * pace) { const time = 1.25; const tx = me.x + (b.n - 1) * 85; const [x, y] = [b.x - 96, b.y + 66]; throwBall(w, x, y, 0, 0, { k: 'meat', r: 17, fall: 760, vx: (tx - x) / time, vy: (10 - y + 0.5 * 760 * time * time) / time }); b.kick = 0.2; say(w, 'cannon', x, y); b.n += 1; if (b.n > (angry ? 4 : 2)) next('wait'); }
    if (b.act === 'guards' && b.t > 0.4 + b.n * 0.7) { const f = foe(w, 'burger', b.x - 60, 60, { awake: true, up: true, vy: 420, vx: -170 }); f.face = -1; say(w, 'spit', b.x, b.y); b.n += 1; if (b.n > 1) next('wait'); }
    if (b.act === 'spray' && b.t > 0.6 + b.n * 0.13) { throwBall(w, b.x - 84, b.y - 58, PI + sin(b.n * 0.62) * 0.42 - 0.25, BALL(w) * 1.05, { k: 'red' }); if (b.n % 2) say(w, 'spit', b.x - 80, b.y - 60); b.n += 1; if (b.n > (angry ? 17 : 12)) next('wait'); }
    b.kick = max(0, (b.kick || 0) - dt);
  }
  if (b.k === 'donutship') {
    const range = max(90, w.wide * 0.5 - b.r - 10); if (b.act !== 'dive') { b.x += (w.cam + w.wide * 0.56 + sin(w.t * 0.75) * range * 0.8 - b.x) * min(1, dt * 1.8); b.y += (400 + sin(w.t * 1.6) * 26 - b.y) * min(1, dt * 2.4); } b.turn += dt * (angry ? 2.4 : 1.2);
    if (b.act === 'wait' && b.t > 1.15 * pace) choose(['rain', 'bombs', 'ring', 'dive']);
    if (b.act === 'rain' && b.t > 0.4 + b.n * 0.17) { throwBall(w, b.x + sin(b.n * 2.1) * b.r * 0.8, b.y - 60, -PI / 2 + sin(b.n * 1.3) * 0.35, BALL(w) * 0.95, { k: 'sprinkle', r: 9, c: b.n }); if (b.n % 3 === 0) say(w, 'spit', b.x, b.y); b.n += 1; if (b.n > (angry ? 16 : 11)) next('wait'); }
    if (b.act === 'bombs' && b.t > 0.3 + b.n * 0.7) { foe(w, 'bomb', b.x, b.y - 60, { awake: true, vx: clamp((me.x - b.x) * 0.7, -190, 190), vy: 60 }); say(w, 'spit', b.x, b.y); b.n += 1; if (b.n > 2) next('wait'); }
    if (b.act === 'ring' && b.t > 0.6 + b.n * 0.75) { for (let i = 0; i < 12; i += 1) throwBall(w, b.x, b.y, (i / 12) * 2 * PI + b.n * 0.26, BALL(w) * 0.85, { k: 'sprinkle', r: 9, c: i }); say(w, 'cannon', b.x, b.y); b.n += 1; if (b.n > 1) next('wait'); }
    if (b.act === 'dive') { b.warn = b.t < 0.75; if (b.t < 0.75) { b.tx = me.x; b.x += (me.x - b.x) * min(1, dt * 3); b.y += (440 - b.y) * min(1, dt * 5); } else if (!b.n) { b.y -= 640 * dt; if (b.y < b.r) { b.y = b.r; b.n = 1; b.t2 = b.t; say(w, 'thud', b.x, 0); for (const d of [0.2, PI - 0.2]) throwBall(w, b.x, 24, d, BALL(w), { k: 'sprinkle' }); } } else if (b.t > b.t2 + 0.7) { b.y += 330 * dt; if (b.y > 380) next('wait'); } }
  }
  if (b.on && touch(w, b.x, b.y, b.r * 0.7)) { if (me.vy < 0 && me.y > b.y + b.r * 0.4) { me.vy = 700; me.jumps = 1; me.up = true; me.vx = (me.x < b.x ? -1 : 1) * 320; say(w, 'stomp', me.x, me.y); hitBoss(w, 3, me.x, me.y); } else harm(w); }
}

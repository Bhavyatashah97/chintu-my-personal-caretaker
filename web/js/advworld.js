// The rules of Chintu's Adventure: one world without an end, five lives, and it slowly gets harder. Nothing is drawn here.
// x grows to the right, y grows upwards. One unit is about one pixel on a phone.
export const LIVES = 5; export const METRE = 40;
const G = 1750; const JUMP = 660; const RUN = 250; const LAND = 5200; // how long one place of the world is
const { max, min, abs, sin, exp, floor } = Math;
const clamp = (v, a, b) => max(a, min(b, v));

// How hard it is at a place: 0 at the start, near 1 after some minutes. `more` never stops growing.
export const hardAt = (x) => 1 - exp(-max(0, x) / 15000);
const more = (x) => min(1, max(0, x - 40000) / 90000);
// After that it still gets a little faster, for ever
const later = (x) => 22 * Math.log2(1 + max(0, x - 130000) / 130000);
export const paceAt = (x) => RUN + 150 * hardAt(x) + 80 * more(x) + later(x);
const restAt = (x) => 1.6 - 0.72 * hardAt(x) - 0.2 * more(x); // seconds between two dangers
export const placeAt = (x) => max(0, floor(x / LAND));

export function heightAt(level, x) { const l = level.hills; for (let i = 1; i < l.length; i += 1) if (x <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; const k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); } return l.at(-1)[1]; }
export function landAt(level, x) { for (const [a, b] of level.gaps) if (x > a && x < b) return null; return heightAt(level, x); }

const FRUITS = ['mango', 'banana', 'apple', 'orange', 'melon', 'coconut'];
const PRIZES = ['star', 'fruit', 'water', 'gift', 'heart', 'fly'];
const BOSSES = ['burger', 'pizza', 'donut'];

// ---------- the world is made piece by piece, a little ahead of him ----------
export function endless(seed = floor(Math.random() * 1e9)) {
  let s = seed; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const level = { hills: [[-900, 0], [0, 0]], gaps: [], shelves: [], things: [], gates: [], zones: [], fruits: FRUITS, length: LAND };
  let at = 0; let high = 0; let id = 0; let fresh = []; let gate = 1; let bag = []; let before = '';
  let [eggAt, bossAt, heartAt, fights] = [5200, 17500, 7000, 0];
  const pick = (list) => list[floor(r() * list.length)];
  const go = (long, to = high) => { at += long; high = to; level.hills.push([at, high]); };
  const add = (k, x, up = 0, extra) => fresh.push({ k, x, y: up, ...extra });
  const row = (x, n, up = 40, gap = 42) => { for (let i = 0; i < n; i += 1) add('star', x + i * gap, up); };
  const wave = (x, n, up = 78, by = 40) => { for (let i = 0; i < n; i += 1) add('star', x + i * 36, up + sin(i * 0.7) * by); };
  const arc = (x, n = 5, tall = 96, gap = 40) => { for (let i = 0; i < n; i += 1) { const m = (i / (n - 1)) * 2 - 1; add('star', x + (i - (n - 1) / 2) * gap, 42 + tall * (1 - m * m)); } };
  const hole = (wide) => { level.gaps.push([at, at + wide]); go(wide); };
  const shelf = (x, w, up, n = 4) => { level.shelves.push({ x, w, y: high + up }); for (let i = 0; i < n; i += 1) add('star', x + 30 + (i * (w - 60)) / (n - 1), up + 38); };
  const gift = () => { if (!bag.length) bag = ['board', 'magnet', 'shield', 'double', 'wings'].sort(() => r() - 0.5); return bag.pop(); };
  const foe = (hard) => pick(['snake', 'burger', 'cola', 'fries', ...(hard > 0.3 ? ['pizza', 'pizza'] : [])]);
  const lead = (k) => (k === 'pizza' ? 190 : k === 'burger' ? 90 : 0); // these two come towards him

  // [name, from which hardness, how often, what it does]
  const PIECES = [
    ['stars', 0, 1.2, () => { wave(at + 40, 9); if (r() < 0.6) add('fruit', at + 190, 60, { is: pick(FRUITS) }); go(360, high); }],
    ['rock', 0, 2, () => { add('rock', at + 40); arc(at + 40); go(80); }],
    ['foe', 0, 2.6, (v, hard) => { const k = foe(hard); const x = at + lead(k); add(k, x); go(lead(k) + 40); if (r() < 0.4) row(at + 30, 3); }],
    ['hole', 0.05, 1.8, (v, hard) => { const w = v * (0.36 + 0.12 * hard); go(20); arc(at + w / 2, 5, 88); hole(w); go(40); }],
    ['leaves', 0.05, 1, (v, hard) => { const x = at; shelf(x + 60, 210, 92); shelf(x + 330, 200, 150); if (r() < 0.7) add('fruit', x + 430, 196, { is: pick(FRUITS) }); add(foe(hard), x + 420); go(600); }],
    ['bounce', 0.1, 0.8, (v, hard) => { const x = at; add('spring', x + 40); shelf(x + 80, 460, 215, 9); add('fruit', x + 320, 262, { is: pick(FRUITS) }); add(pick(['fries', 'snake', 'cola']), x + 300); if (hard > 0.4) add('rock', x + 520); go(620); }],
    ['donut', 0.12, 1.5, () => { row(at, 5, 34); add('donut', at + 90); go(200); }],
    ['shower', 0.1, 0.7, () => { for (let i = 0; i < 14; i += 1) add('star', at + 60 + i * 44, 40 + r() * 70, { drop: 0.8 + r() * 0.7 }); go(720); }],
    ['wings', 0.05, 0.6, () => { add('fly', at + 120, 118); go(240); }],
    ['wide', 0.25, 1.1, () => { add('rock', at + 30); add('rock', at + 76); arc(at + 53, 5, 100, 46); go(110); }],
    ['islands', 0.3, 1.2, (v, hard) => { const w = v * (0.34 + 0.08 * hard); arc(at + w / 2, 4, 88); hole(w); go(v * (1.12 - 0.22 * hard)); arc(at + w / 2, 4, 88); hole(w); go(40); }],
    ['guard', 0.35, 1.3, (v, hard) => { const k = foe(hard); hole(v * 0.38); go(v * (1.1 - 0.15 * hard) + lead(k)); add(k, at); go(40); }],
    ['pair', 0.4, 1.4, (v, hard) => { add(pick(['snake', 'fries', 'cola']), at); go(v * (0.95 - 0.12 * hard)); add('rock', at); arc(at); go(60); }],
    ['under', 0.45, 1.2, (v) => { add('donut', at); go(v * 0.8); add('rock', at); go(v * 0.95); add('donut', at); row(at - 60, 4, 34); go(60); }],
  ];
  function easy() { // the first steps: one rock, one snake, one egg
    go(420); row(at, 5); go(560); add('rock', at); arc(at); go(420); row(at - 180, 4); add('fruit', at, 100, { is: 'banana' }); go(300); add('snake', at); go(340); row(at - 200, 3); add('egg', at, 0, { gift: 'board' });
    go(300, 60); row(at - 100, 6, 40, 46); go(320, 10); add('fruit', at, 60, { is: 'apple' }); go(280, 50); go(300, 0);
  }
  function boss(v) {
    go(200, 0); const a = at; for (let i = 0; i < 5; i += 1) { go(v * 1.5, r() * 36); if (i % 2) row(at, 4); else wave(at, 7); go(v * 1.5, 0); if (i === 2) add('water', at, 48); }
    level.zones.push({ a, b: at, is: BOSSES[fights % BOSSES.length], hp: min(14, 5 + fights * 2), n: fights }); fights += 1; bossAt = at + 21000;
  }
  function piece(lives) {
    const v = paceAt(at); const hard = hardAt(at);
    if (!at) easy();
    else if (at > bossAt) boss(v);
    else {
      if (at > gate * LAND) { level.gates.push({ x: at + 130, place: gate }); gate += 1; row(at + 60, 4); go(300); }
      if (at > eggAt) { add('egg', at + 60, 0, { gift: gift() }); go(330); eggAt = at + 3000 + 2200 * hard + r() * 1500; }
      if (at > heartAt) { if (lives < LIVES) { add('heart', at + 60, 96); go(160); heartAt = at + 9000 + 17000 * hard; } else heartAt = at + 900; }
      const can = PIECES.filter(([name, from]) => from <= hard && name !== before); let q = r() * can.reduce((n, p) => n + p[2], 0); const p = can.find((x) => { q -= x[2]; return q <= 0; }) || can[0];
      before = p[0]; p[3](v, hard);
    }
    // a breath, with a hill or two
    const long = v * restAt(at); const from = at; go(long * 0.5, clamp(high + (r() - 0.5) * 80, -10, 80)); go(long * 0.5, high); if (r() < 0.3) add(r() < 0.3 ? 'water' : 'fruit', from + long * 0.55, 46, { is: pick(FRUITS) }); else if (r() < 0.55) row(from + long * 0.35, 3);
    for (const o of fresh) { o.y += heightAt(level, o.x); o.home = o.x; o.base = o.y; o.id = id; o.seed = (id % 97) * 1.7; id += 1; }
    level.things.push(...fresh); fresh = [];
  }
  level.need = (x, lives = LIVES) => { while (at < x) piece(lives); };
  level.forget = (x) => { level.things = level.things.filter((o) => o.x > x && !(o.gone > 1)); level.gaps = level.gaps.filter((g) => g[1] > x); level.shelves = level.shelves.filter((q) => q.x + q.w > x); level.gates = level.gates.filter((g) => g.x > x); while (level.hills.length > 3 && level.hills[1][0] < x - 200) level.hills.shift(); };
  level.need(2600);
  return level;
}

const BAD = { rock: [15, 24], snake: [20, 40], burger: [20, 38], cola: [15, 46], fries: [16, 34], pizza: [17, 36], donut: [18, 28], ball: [13, 24] }; // half width, height: a little smaller than they look
const POINTS = { star: 10, fruit: 25, water: 25, fly: 150, heart: 100, snake: 30, burger: 40, cola: 40, fries: 30, pizza: 50, donut: 50, ball: 15, rock: 10, boss: 500 };
export const LONG = { magnet: 10, shield: 16, double: 12, wings: 7, big: 8 }; // seconds

export function world(level, say = () => {}) {
  const me = { x: 60, y: 0, vy: 0, v: 0, up: false, air: 0, board: false, shield: 0, magnet: 0, double: 0, wings: 0, big: 0, power: 0, lives: LIVES, hurt: 0, dizzy: 0, throwing: 9, mode: 'run', stars: 0, beaten: 0, floatT: 0 };
  const shots = []; const w = { me, shots, level, t: 0, score: 0, streak: 0, far: 270, boss: null, stop: '', learned: { jump: false, throw: false } };
  let wish = 0; let held = false; let rise = 9; let cool = 0; let drop = 0; let tidy = 0; let place = 0;

  // Points count more after a long time without a hit
  w.times = () => (1 + min(4, floor(w.streak / 25))) * (me.double > 0 ? 2 : 1);
  w.points = () => floor(w.score + me.x / METRE);
  const earn = (k, x, y) => { const was = w.times(); w.streak += 1; const n = POINTS[k] * w.times(); w.score += n; if (w.times() > was) say('times', x, y, w.times()); return n; };
  const jumpNow = () => { me.vy = JUMP * (me.board ? 1.04 : 1); me.up = true; me.air = 9; wish = 0; rise = 0; say('jump', me.x, me.y); };
  w.jump = (on) => { if (on) { if (w.stop === 'throw') return; held = true; wish = 0.14; w.stop = ''; w.learned.jump = true; } else held = false; };
  w.throw = () => {
    if (w.stop === 'jump' || me.mode !== 'run' || cool > 0) return; w.stop = ''; w.learned.throw = true; cool = 0.2; me.throwing = 0;
    shots.push({ x: me.x + 22, y: me.y + 40, vx: me.v + 430, vy: 110, t: 0, hops: 0 }); say('throw', me.x + 22, me.y + 40);
  };
  const lose = () => { w.streak = 0; me.lives -= 1; if (me.lives > 0) { say('life', me.x, me.y); return; } me.mode = 'tired'; me.v = 0; say('tired', me.x, me.y); };
  function ouch(o) {
    if (me.hurt > 0) return;
    if (me.shield > 0) { me.shield = 0; me.hurt = 1; say('pop', me.x, me.y + 34); } else if (me.board) { me.board = false; me.hurt = 1.5; say('noboard', me.x, me.y); } else { me.hurt = 2; me.dizzy = 0.8; say('ouch', me.x, me.y + 40, o); lose(); }
    if (o.k === 'rock' && me.mode === 'run') { me.vy = max(me.vy, 380); me.up = true; me.air = 9; }
  }
  function beat(o) {
    o.gone = 0.001; me.beaten += 1; const n = earn(o.k, o.x, o.y); say('beat', o.x, o.y + 24, { ...o, n });
    if (['burger', 'cola', 'fries', 'pizza', 'donut'].includes(o.k)) level.things.push({ k: 'fruit', is: FRUITS[o.id % FRUITS.length], x: o.x + 50, y: o.y + 48, seed: o.seed, id: o.id, fresh: 0 });
  }
  const open = (o) => { if (o.gone) return; o.gone = 0.001; say('crack', o.x, o.y + 26, o); level.things.push({ k: 'gift', is: o.gift, x: o.x + 40, y: o.y + 50, seed: 0, id: o.id, fresh: 0 }); };
  function fly() { // up to the stars
    me.wings = LONG.wings; me.up = true; me.board = false; level.need(me.x + 2600, me.lives);
    const n = floor((paceAt(me.x) * (LONG.wings - 1.4)) / 46); for (let i = 0; i < n; i += 1) { const x = me.x + 260 + i * 46; level.things.push({ k: i % 14 === 13 ? 'fruit' : 'star', is: FRUITS[i % FRUITS.length], x, y: heightAt(level, x) + 262 + sin(i * 0.42) * 66, seed: i, id: i }); }
  }
  const take = (o) => {
    o.gone = 9;
    if (o.k === 'gift') { if (o.is === 'wings') fly(); else if (o.is === 'board') me.board = true; else me[o.is] = LONG[o.is]; say('gift', o.x, o.y, o); return; }
    if (o.k === 'star') me.stars += 1;
    if (o.k === 'heart' && me.lives < LIVES) me.lives += 1;
    const n = earn(o.k, o.x, o.y); say(o.k, o.x, o.y, { ...o, n });
    if ((o.k === 'fruit' || o.k === 'water') && !(me.big > 0)) { me.power = min(1, me.power + (o.k === 'water' ? 0.24 : 0.12)); if (me.power > 0.999) { me.big = LONG.big; say('big', me.x, me.y + 40); } }
  };
  // On a rainbow he can run over holes while he is big
  const ground = (x) => landAt(level, x) ?? (me.big > 0 ? heightAt(level, x) : null);
  const solid = (x) => { for (let q = 0; q < 190; q += 30) if (landAt(level, x + q) === null) return false; return true; };

  // ---------- the big naughty one ----------
  function bossStep(dt) {
    const z = level.zones[0]; if (!w.boss) { if (!z || me.x < z.a || me.wings > 0) return; w.boss = { is: z.is, hp: z.hp, all: z.hp, n: z.n, d: 620, y: 0, vy: 0, t: 0, hurt: 0, next: 1.9, hop: 2.6, end: z.b }; level.zones.shift(); say('boss', me.x, me.y, w.boss); }
    const b = w.boss; b.t += dt; b.hurt = max(0, b.hurt - dt); b.away = b.away || b.hp <= 0 || me.x + 700 > b.end; b.d += ((b.away ? 1000 : w.far) - b.d) * min(1, dt * (b.away ? 1.2 : 2.4)); b.x = me.x + b.d;
    b.up = max(0, (b.up || 0) + b.vy * dt); b.vy = b.up ? b.vy - 1500 * dt : 0; b.y = heightAt(level, b.x) + b.up; b.hop -= dt; if (b.hop < 0) { b.hop = 1.7 + (b.t % 1); b.vy = 520; b.up = 1; }
    if (b.away) { if (b.d > 700) w.boss = null; return; }
    b.next -= dt; if (b.next < 0) { b.next = max(0.95, 1.75 - b.n * 0.2) + (b.t % 0.4); level.things.push({ k: 'ball', x: b.x - 46, y: heightAt(level, b.x - 46), seed: 0, id: floor(b.t * 100), vx: 55 }); say('spit', b.x, b.y + 50); }
    for (const q of shots) if (!q.gone && b.hurt <= 0 && abs(q.x - b.x) < 58 && q.y < b.y + 118 && q.y > b.y - 12) {
      q.gone = true; b.hp -= 1; b.hurt = 0.34; say('knock', q.x, q.y, b);
      if (b.hp <= 0) { const n = earn('boss', b.x, b.y); me.beaten += 1; say('bossdown', b.x, b.y + 60, { ...b, n }); for (let i = 0; i < 16; i += 1) { const x = b.x + 60 + i * 42; level.things.push({ k: i % 4 === 3 ? 'fruit' : 'star', is: FRUITS[i % 6], x, y: heightAt(level, x) + 60 + sin(i) * 30, seed: i, id: i, drop: 1 }); } for (const o of level.things) if (o.drop && !o.base) o.base = o.y; }
    }
  }

  function step(dt) {
    w.t += dt; if (w.stop) return;
    cool -= dt; wish -= dt; rise += dt; me.throwing += dt; for (const k of ['hurt', 'dizzy', 'shield', 'magnet', 'double']) me[k] = max(0, me[k] - dt);
    if (me.mode === 'tired') return;
    if (level.need) { tidy -= dt; if (tidy < 0) { tidy = 0.5; level.need(me.x + 2200, me.lives); level.forget(me.x - 420); } }
    if (level.gates && placeAt(me.x) !== place) { place = placeAt(me.x); say('place', me.x, me.y, place); }
    if (me.big > 0) { me.big -= dt; me.power = max(0, me.big / LONG.big); if (me.big <= 0) { if (!solid(me.x - 30)) me.big = 0.05; else { me.big = 0; me.power = 0; me.hurt = max(me.hurt, 1); say('small', me.x, me.y); } } }
    const fast = paceAt(level.need ? me.x : 0) * (me.board ? 1.2 : 1) * (me.big > 0 ? 1.12 : 1); me.v += (fast - me.v) * min(1, dt * 5);
    if (me.mode === 'float') { // the umbrella carries him over the hole
      me.floatT += dt; const k = min(1, me.floatT / 1.25); me.x = me.from[0] + (me.to - me.from[0]) * (k * k * (3 - 2 * k)); const y = heightAt(level, me.to); me.y = me.from[1] + (y - me.from[1]) * k + sin(k * Math.PI) * 120;
      if (k === 1) { me.mode = 'run'; me.y = y; me.vy = 0; me.up = false; me.v = 60; me.hurt = 1.6; }
    } else if (me.wings > 0) { // hold Jump to go up, let go to come down
      me.wings -= dt; me.x += me.v * dt; const low = heightAt(level, me.x); me.vy += ((held ? 270 : -150) - me.vy) * min(1, dt * 6); me.y += me.vy * dt; if (me.y < low + 150) me.y += (low + 150 - me.y) * min(1, dt * 5); me.y = min(me.y, low + 350); me.up = true; me.air = 9;
      if (me.wings <= 0) { if (!solid(me.x + me.v * 0.45)) me.wings = 0.05; else { me.wings = 0; me.vy = 0; me.hurt = 1.8; say('small', me.x, me.y); } }
    } else {
      me.x += me.v * dt; const was = me.y; const under = ground(me.x); me.air += dt;
      if (me.up) {
        if (!held && rise > 0.08 && rise < 0.3 && me.vy > 300) me.vy = 300; // a short tap is a small jump
        me.vy = max(-900, me.vy - G * dt); me.y += me.vy * dt; if (me.vy <= 0) rise = 9;
      }
      let stand = null;
      if (under !== null && me.y <= under + 0.5 && me.y > under - 26 && me.vy <= 0) stand = under;
      if (me.vy <= 0) for (const q of level.shelves) if (me.x > q.x - 14 && me.x < q.x + q.w + 14 && was >= q.y - 1 && me.y <= q.y + 0.5) stand = max(stand ?? -999, q.y);
      if (!me.up && stand === null && under !== null && me.y - under < 12) stand = under; // stay on the ground when it goes down
      if (stand !== null) { if (me.up && me.vy < -200) say('land', me.x, stand); me.y = stand; me.vy = 0; me.up = false; me.air = 0; } else if (!me.up) { me.up = true; me.vy = 0; }
      if (wish > 0 && me.air < 0.1) jumpNow();
      const edge = under ?? heightAt(level, me.x);
      if (me.y < edge - 70) { // fell into a hole
        const pit = level.gaps.find(([a, b]) => me.x > a - 5 && me.x < b + 60); me.from = [me.x, me.y]; me.to = (pit ? pit[1] : me.x) + 46; me.floatT = 0; me.mode = 'float'; me.board = false; say('fall', me.x, me.y);
        if (me.shield > 0) me.shield = 0; else lose(); if (me.mode === 'tired') { me.x = me.to; me.y = heightAt(level, me.to); }
      }
    }
    if (me.mode === 'tired') return;
    if (level.zones) bossStep(dt);

    for (const q of shots) { q.t += dt; q.vy -= 720 * dt; q.x += q.vx * dt; q.y += q.vy * dt; const f = landAt(level, q.x); if (f !== null && q.y < f + 7 && q.y > f - 30) { q.y = f + 7; q.vy = 150; q.hops += 1; } if (q.t > 1 || q.hops > 2) q.gone = true; }
    const things = level.things; const many = things.length; // new ones wait for the next step
    for (let i = 0; i < many; i += 1) {
      const o = things[i]; if (o.gone) { o.gone += dt; continue; } if (o.x < me.x - 260 || o.x > me.x + 900) continue;
      const dx = o.x - me.x;
      if ('fresh' in o) { o.fresh += dt; if (o.fresh < 0.45) { o.x += (me.v * 0.8) * dt; o.y += (0.32 - o.fresh) * 330 * dt; } else if (o.k === 'gift') o.x += clamp(me.x - o.x, -40, 120) * dt; }
      if (o.drop && !(me.magnet > 0 && abs(dx) < 230)) o.y = o.base + max(0, dx - 70) * o.drop; // falls from the sky when he comes near
      if (o.k === 'burger' && dx < 520) { o.x -= 38 * dt; o.y = heightAt(level, o.x); }
      if (o.k === 'pizza' && dx < 620) { o.x -= 95 * dt; o.y = heightAt(level, o.x); }
      if (o.k === 'ball') { o.x += o.vx * dt; o.y = heightAt(level, o.x); }
      if (o.k === 'cola') o.up = max(0, sin(w.t * 3.4 + o.seed)) * 46;
      if (o.k === 'donut') o.up = 80 + sin(w.t * 4 + o.seed) * 7;
      if (PRIZES.includes(o.k)) {
        if (o.k === 'fly') o.y = o.base + sin(w.t * 3.2 + o.seed) * 26;
        const [wide, tall] = me.big > 0 ? [52, 74] : [34, 48]; const y = o.y - me.y - 32;
        if ((me.magnet > 0 || me.big > 0) && o.k !== 'gift' && abs(dx) < 230 && abs(y) < 260) { const k = min(1, dt * 9); o.x -= dx * k; o.y -= y * k; if (dx < 0) o.x += me.v * dt; }
        if (abs(o.x - me.x) < wide && abs(o.y - me.y - 32) < tall && !(o.fresh < 0.25)) take(o);
        continue;
      }
      if (o.k === 'egg') { if (abs(dx) < 26 && me.y < o.y + 44) open(o); for (const q of shots) if (!q.gone && abs(q.x - o.x) < 28 && q.y < o.y + 60) { q.gone = true; open(o); } continue; }
      if (o.k === 'spring') { if (abs(dx) < 34 && me.vy <= 0 && me.y < o.y + 40 && !(me.wings > 0)) { me.y = o.y + 40; me.vy = 935; me.up = true; me.air = 9; rise = 9; o.hit = w.t; say('spring', o.x, o.y + 40); } continue; }
      const [half, tall] = BAD[o.k]; const up = o.up || 0;
      if (o.k !== 'rock') for (const q of shots) if (!q.gone && abs(q.x - o.x) < half + 12 && q.y > o.y + up - 14 && q.y < o.y + up + tall + 24) { q.gone = true; beat(o); break; }
      if (o.gone || me.mode !== 'run') continue;
      if (me.big > 0) { if (abs(dx) < half + 30 && me.y < o.y + up + tall && me.y + 96 > o.y + up) beat(o); continue; }
      if (abs(dx) < half + 11 && me.y < o.y + up + tall && me.y + 58 > o.y + up) {
        if (o.k !== 'rock' && me.up && me.vy < -60 && me.y > o.y + up + tall * 0.35) { beat(o); me.vy = 430; rise = 9; say('hop', me.x, me.y); } // jumping on somebody counts as well
        else { const had = me.hurt; ouch(o); if (o.k !== 'rock' && !had) o.gone = 0.001; if (me.mode === 'tired') return; }
      }
      // the first rock and the first snake wait until the button was found
      if (!w.learned.jump && o.k === 'rock' && dx > 0 && dx < 74) w.stop = 'jump';
      if (!w.learned.throw && o.k === 'snake' && dx > 0 && dx < 165) w.stop = 'throw';
    }
    for (let i = shots.length - 1; i >= 0; i -= 1) if (shots[i].gone) shots.splice(i, 1);
  }
  w.step = (dt) => { drop += min(dt, 0.1); while (drop >= 1 / 120) { drop -= 1 / 120; step(1 / 120); } };
  return w;
}

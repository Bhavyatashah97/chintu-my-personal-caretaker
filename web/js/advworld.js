// The rules of Chintu's Adventure: where things are, how he runs, jumps and throws. Nothing is drawn here.
// x grows to the right, y grows upwards. One unit is about one pixel on a phone.
export const RUN = 205; export const BOARD = 1.36;
const G = 1750; const JUMP = 660;
const { max, min, abs, sin } = Math;
const clamp = (v, a, b) => max(a, min(b, v));

// ---------- the jungle level ----------
export function jungle() {
  const hills = [[0, 0], [2150, 0], [2450, 70], [2750, 10], [3000, 60], [3350, 0], [4700, 0], [5000, 40], [5750, 40], [6050, -20], [6350, 70], [6650, 0], [6950, 0], [7900, 0], [8200, 60], [8800, 60], [9250, 0], [9700, 0], [9980, 90], [10250, 10], [10500, 80], [10850, 0], [14000, 0]];
  const gaps = [[3640, 3725], [4620, 4710], [7420, 7510], [7700, 7790], [8900, 8990], [10900, 10995]];
  const things = []; const add = (k, x, y = 0, more) => things.push({ k, x, y, ...more });
  const shelves = [{ x: 3900, w: 230, y: 92 }, { x: 4190, w: 210, y: 150 }, { x: 5230, w: 520, y: 215 }, { x: 8420, w: 260, y: 160 }];
  const level = { hills, gaps, shelves, things, end: 11500, flag: 6800, fruits: ['mango', 'banana', 'apple', 'orange', 'melon', 'coconut'] };
  const land = (x) => landAt(level, x) ?? 0;
  const row = (x, n, up = 40, gap = 42) => { for (let i = 0; i < n; i += 1) add('star', x + i * gap, land(x + i * gap) + up); };
  const arc = (x, n = 5, high = 96, gap = 40) => { for (let i = 0; i < n; i += 1) { const m = (i / (n - 1)) * 2 - 1; add('star', x + (i - (n - 1) / 2) * gap, land(x) + 42 + high * (1 - m * m)); } };
  const shelf = (s, n) => { for (let i = 0; i < n; i += 1) add('star', s.x + 30 + i * ((s.w - 60) / (n - 1)), s.y + 38); };

  // easy start: one rock, one snake
  row(420, 5); add('fruit', 700, 44, { is: 'mango' }); add('rock', 980); arc(980); row(1200, 4); add('fruit', 1430, 100, { is: 'banana' }); add('snake', 1720); row(1820, 3);
  // the first egg: a skateboard, and hills to enjoy it
  add('egg', 2060, 0, { gift: 'board' }); row(2300, 9, 40, 46); add('fruit', 2800, 60, { is: 'apple' }); add('rock', 2930); arc(2930, 5); add('burger', 3300); row(3420, 3); arc(3682, 5, 88);
  // leaves to climb
  shelf(shelves[0], 4); shelf(shelves[1], 4); add('fruit', 4300, 196, { is: 'melon' }); add('fries', 4070); add('snake', 4270); add('cola', 4470); arc(4665, 5, 88);
  // the bouncy mushroom, and a long way high up
  add('water', 4860, 44); add('burger', 5060); add('spring', 5190); shelf(shelves[2], 9); add('fruit', 5490, 262, { is: 'coconut' }); add('snake', 5420); add('rock', 5640);
  // the magnet egg: a sky full of stars
  add('egg', 5880, 0, { gift: 'magnet' }); for (let i = 0; i < 26; i += 1) add('star', 6030 + i * 30, land(6030 + i * 30) + 90 + sin(i * 0.75) * 48); add('fries', 6420); add('fruit', 6640, 48, { is: 'orange' });
  // after the flag
  row(6950, 4); add('cola', 7110); add('rock', 7235); arc(7465, 5, 88); add('fruit', 7605, 44, { is: 'mango' }); arc(7745, 5, 88); add('snake', 7920); add('burger', 8060);
  add('egg', 8230, 0, { gift: 'shield' }); shelf(shelves[3], 5); add('burger', 8440); add('cola', 8600); add('fries', 8720); arc(8945, 5, 88); add('water', 9100, 48); add('snake', 9260); add('rock', 9420); arc(9420);
  // the last ride
  add('egg', 9620, 0, { gift: 'board' }); row(9800, 11, 40, 46); add('fruit', 10340, 60, { is: 'melon' }); add('rock', 10460); arc(10460); add('burger', 10660); row(10760, 3); arc(10947, 5, 88); add('snake', 11130); row(11210, 6);
  things.sort((a, b) => a.x - b.x);
  things.forEach((o, i) => { if (!['star', 'fruit', 'water'].includes(o.k)) o.y = land(o.x); o.home = o.x; o.seed = i * 1.7; o.id = i; });
  level.stars = things.filter((o) => o.k === 'star').length;
  return level;
}
export function heightAt(level, x) { const l = level.hills; for (let i = 1; i < l.length; i += 1) if (x <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; const k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); } return l.at(-1)[1]; }
export function landAt(level, x) { for (const [a, b] of level.gaps) if (x > a && x < b) return null; return heightAt(level, x); }

const BAD = { rock: [15, 24], snake: [20, 40], burger: [20, 38], cola: [15, 46], fries: [16, 34] }; // half width, height: a little smaller than they look
const FOE = ['snake', 'burger', 'cola', 'fries'];

export function world(level, say = () => {}) {
  const me = { x: 60, y: 0, vy: 0, v: 0, up: false, air: 0, board: false, shield: 0, magnet: 0, energy: 1, hurt: 0, dizzy: 0, throwing: 9, mode: 'run', stars: 0, back: 0, floatT: 0 };
  const shots = []; const w = { me, shots, level, t: 0, stop: '', learned: { jump: false, throw: false } };
  let wish = 0; let held = false; let rise = 9; let cool = 0; let last = 0; let drop = 0;

  const jumpNow = () => { me.vy = JUMP * (me.board ? 1.04 : 1); me.up = true; me.air = 9; wish = 0; rise = 0; say('jump', me.x, me.y); };
  w.jump = (on) => { if (on) { if (w.stop === 'throw') return; held = true; wish = 0.14; if (w.stop === 'jump') { w.stop = ''; } w.learned.jump = true; } else held = false; };
  w.throw = () => {
    if (w.stop === 'jump' || me.mode !== 'run' || cool > 0) return; w.stop = ''; w.learned.throw = true; cool = 0.2; me.throwing = 0;
    shots.push({ x: me.x + 22, y: me.y + 40, vx: me.v + 430, vy: 110, t: 0, hops: 0 }); say('throw', me.x + 22, me.y + 40);
  };
  const lose = (n) => { me.energy -= n; if (me.energy <= 0) { me.energy = 0; me.mode = 'tired'; me.v = 0; say('tired', me.x, me.y); } };
  function ouch(o) {
    if (me.hurt > 0) return;
    if (me.shield > 0) { me.shield = 0; me.hurt = 0.9; say('pop', me.x, me.y + 34); return; }
    if (me.board) { me.board = false; me.hurt = 1.4; say('noboard', me.x, me.y); } else { me.hurt = 1.5; me.dizzy = 0.8; say('ouch', me.x, me.y + 40, o); lose(0.22); }
    if (o.k === 'rock' && me.mode === 'run') { me.vy = max(me.vy, 380); me.up = true; me.air = 9; }
  }
  function beat(o, x = o.x) {
    o.gone = 0.001; say('beat', x, o.y + 24, o);
    if (o.k === 'burger' || o.k === 'cola' || o.k === 'fries') w.level.things.push({ k: 'fruit', is: level.fruits[o.id % level.fruits.length], x: o.x + 50, y: o.y + 48, home: o.x + 50, seed: o.seed, id: o.id, fresh: 0 });
  }
  const gift = (o) => { if (o.gone) return; o.gone = 0.001; say('crack', o.x, o.y + 26, o); level.things.push({ k: 'gift', is: o.gift, x: o.x + 40, y: o.y + 50, home: o.x, seed: 0, id: o.id, fresh: 0 }); };
  const take = (o) => {
    o.gone = 9;
    if (o.k === 'star') { me.stars += 1; say('star', o.x, o.y); return; }
    if (o.k === 'gift') { if (o.is === 'board') me.board = true; else me[o.is] = o.is === 'magnet' ? 9 : 14; say('gift', o.x, o.y, o); return; }
    me.energy = min(1, me.energy + (o.k === 'water' ? 0.35 : 0.16)); say(o.k, o.x, o.y, o);
  };

  // from the flag, or from the start
  w.again = () => { const from = last ? level.flag : 60; for (const o of level.things) if (o.x > from && o.k !== 'star' && !('fresh' in o)) { o.gone = 0; } level.things = level.things.filter((o) => !('fresh' in o)); Object.assign(me, { x: from, y: heightAt(level, from), vy: 0, v: 0, up: false, air: 0, board: false, shield: 0, magnet: 0, energy: 1, hurt: 1.5, dizzy: 0, mode: 'run' }); shots.length = 0; };

  function step(dt) {
    w.t += dt; if (w.stop) return;
    cool -= dt; wish -= dt; rise += dt; me.throwing += dt; me.hurt = max(0, me.hurt - dt); me.dizzy = max(0, me.dizzy - dt); me.shield = max(0, me.shield - dt); me.magnet = max(0, me.magnet - dt);
    if (me.mode === 'tired') return;
    const fast = RUN * (me.board ? BOARD : 1); me.v += (fast - me.v) * min(1, dt * 5);
    if (me.mode === 'won') { me.v = 0; return; }
    if (me.mode === 'float') { // the umbrella carries him over the hole
      me.floatT += dt; const k = min(1, me.floatT / 1.25); me.x = me.from[0] + (me.to - me.from[0]) * (k * k * (3 - 2 * k)); const y = heightAt(level, me.to); me.y = me.from[1] + (y - me.from[1]) * k + sin(k * Math.PI) * 120;
      if (k === 1) { me.mode = 'run'; me.y = y; me.vy = 0; me.up = false; me.v = 0; me.hurt = 1; }
    } else {
      me.x += me.v * dt; me.energy -= dt / 44; if (me.energy <= 0) { lose(1); return; }
      const was = me.y; const floor_ = landAt(level, me.x); me.air += dt;
      if (me.up) {
        if (!held && rise > 0.08 && rise < 0.3 && me.vy > 300) me.vy = 300; // a short tap is a small jump
        me.vy = max(-900, me.vy - G * dt); me.y += me.vy * dt; if (me.vy <= 0) rise = 9;
      }
      let stand = null;
      if (floor_ !== null && me.y <= floor_ + 0.5 && me.y > floor_ - 26 && me.vy <= 0) stand = floor_;
      if (me.vy <= 0) for (const s of level.shelves) if (me.x > s.x - 14 && me.x < s.x + s.w + 14 && was >= s.y - 1 && me.y <= s.y + 0.5) stand = max(stand ?? -999, s.y);
      if (!me.up && stand === null && floor_ !== null && me.y - floor_ < 12) stand = floor_; // stay on the ground when it goes down
      if (stand !== null) { if (me.up && me.vy < -200) say('land', me.x, stand); me.y = stand; me.vy = 0; me.up = false; me.air = 0; } else if (!me.up) { me.up = true; me.vy = 0; }
      if (wish > 0 && me.air < 0.1) jumpNow();
      const edge = floor_ ?? heightAt(level, me.x);
      if (me.y < edge - 70) { // fell into a hole
        const hole = level.gaps.find(([a, b]) => me.x > a - 5 && me.x < b + 60); me.from = [me.x, me.y]; me.to = (hole ? hole[1] : me.x) + 46; me.floatT = 0; me.mode = 'float'; me.board = false; say('fall', me.x, me.y); lose(0.2); if (me.mode === 'tired') { me.x = me.to; me.y = heightAt(level, me.to); }
      }
    }
    if (!last && me.x > level.flag) { last = 1; w.flag = w.t; say('flag', level.flag, heightAt(level, level.flag)); }
    if (me.x > level.end && !me.up && me.mode === 'run') { me.mode = 'won'; me.board = false; say('won', me.x, me.y); return; }

    for (const s of shots) { s.t += dt; s.vy -= 720 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const f = landAt(level, s.x); if (f !== null && s.y < f + 7 && s.y > f - 30) { s.y = f + 7; s.vy = 150; s.hops += 1; } if (s.t > 1 || s.hops > 2) s.gone = true; }
    for (const o of level.things) {
      if (o.gone) { o.gone += dt; continue; } if (o.x < me.x - 260 || o.x > me.x + 900) continue;
      const dx = o.x - me.x;
      if ('fresh' in o) { o.fresh += dt; if (o.fresh < 0.45) { o.x += (me.v * 0.8) * dt; o.y += (0.32 - o.fresh) * 330 * dt; } else if (o.k === 'gift') o.x += clamp(me.x - o.x, -40, 120) * dt; }
      if (o.k === 'burger' && dx < 520) { o.x -= 38 * dt; o.y = heightAt(level, o.x); }
      if (o.k === 'cola') o.up = max(0, sin(w.t * 3.4 + o.seed)) * 46;
      if (o.k === 'star' || o.k === 'fruit' || o.k === 'water' || o.k === 'gift') {
        const y = o.y - me.y - 32;
        if (me.magnet > 0 && o.k !== 'gift' && abs(dx) < 230 && abs(y) < 260) { const k = min(1, dt * 9); o.x -= dx * k; o.y -= y * k; if (dx < 0) o.x += me.v * dt; }
        if (abs(o.x - me.x) < 34 && abs(o.y - me.y - 32) < 48 && !(o.fresh < 0.25)) take(o);
        continue;
      }
      if (o.k === 'egg') { if (abs(dx) < 26 && me.y < o.y + 44) gift(o); for (const s of shots) if (!s.gone && abs(s.x - o.x) < 28 && s.y < o.y + 60) { s.gone = true; gift(o); } continue; }
      if (o.k === 'spring') { if (abs(dx) < 34 && me.vy <= 0 && me.y < o.y + 40) { me.y = o.y + 40; me.vy = 935; me.up = true; me.air = 9; rise = 9; o.hit = w.t; say('spring', o.x, o.y + 40); } continue; }
      const [half, tall] = BAD[o.k]; const up = o.up || 0;
      if (FOE.includes(o.k)) for (const s of shots) if (!s.gone && abs(s.x - o.x) < half + 12 && s.y > o.y + up - 14 && s.y < o.y + up + tall + 24) { s.gone = true; beat(o); break; }
      if (o.gone || me.mode !== 'run') continue;
      if (abs(dx) < half + 11 && me.y < o.y + up + tall && me.y + 58 > o.y + up) {
        if (o.k !== 'rock' && me.up && me.vy < -60 && me.y > o.y + up + tall * 0.35) { beat(o); me.vy = 430; rise = 9; say('hop', me.x, me.y); } // jumping on somebody counts as well
        else { const had = me.hurt; ouch(o); if (o.k !== 'rock' && !had) o.gone = 0.001; }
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
export const medal = (n, all) => (n >= all * 0.8 ? 3 : n >= all * 0.5 ? 2 : 1);

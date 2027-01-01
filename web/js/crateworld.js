// The rules of Chintu's Crate Bash. No drawing here. y goes up, the street is 0.
// One street without an end: it goes on until his lives are gone, and gets quicker and fuller all the time.
const { min, max, abs, sin, exp, hypot, floor } = Math;
const clamp = (v, a, b) => max(a, min(b, v));

// ---------- the numbers that make it easy or hard ----------
export const LIVES = 5;
const speedAt = (x) => 195 + 60 * hardAt(x) + min(60, x / 1400); // he runs by himself, and quicker the further he comes
 const JUMP = 730; const FALL = 1750;
const LOW = 128; const HIGH = 250; // roof of a stall, hanging plank
const FIRST_BOSS = 4300; const BOSS_EVERY = 5600;
export const FAMILY = 5; // so many babies give a heart
export const hardAt = (x) => 1 - exp(-max(0, x - 600) / 15000); // 0 at the start, slowly to 1
const BOSSES = ['burger', 'pizza', 'donut'];

export function world(tell = () => {}, { seed = Date.now(), demo = false } = {}) {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (list) => list[floor(rnd() * list.length)]; const between = (a, b) => a + rnd() * (b - a);
  const w = { t: 0, cam: 0, wide: 430, place: 0, points: 0, far: 0, over: false, boss: null, demo, hint: '', known: {},
    keys: { hide: false }, stalls: [], gaps: [], crates: [], shots: [], foes: [], bolts: [], stars: [], cages: [], gone: [],
    me: { x: 120, y: 0, vx: 0, vy: 0, face: 1, carry: null, hide: false, ground: true, safe: 0, lives: LIVES, shield: false, arms: 0, babies: 0, hurt: 0, float: 0, safeX: 120, trail: [], jumpHeld: false, late: 0, wish: 0 } };
  const me = w.me; let id = 1; let made = 0; let nextBoss = FIRST_BOSS; let since = 0; let sinceGift = 0;
  const add = (list, o) => { o.id = id++; list.push(o); return o; };

  // ---------- the street is made while he runs ----------
  const crate = (x, y, kind) => add(w.crates, { x, y, vy: 0, kind: kind || (rnd() < 0.5 ? 'apple' : rnd() < 0.5 ? 'orange' : 'melon') });
  const foe = (k, x, y) => add(w.foes, { k, x, y, by: y, vx: 0, vy: 0, dir: -1, t: rnd() * 2, dizzy: 0, wait: 1 + rnd(), up: 0 });
  const starLine = (x, y, n, arc = 0, gap = 38) => { for (let i = 0; i < n; i += 1) add(w.stars, { x: x + i * gap, y: y + sin((i / max(1, n - 1)) * 3.1416) * arc }); };
  const stall = (x, wide, y = LOW) => add(w.stalls, { x, wide, y, look: floor(rnd() * 5) });
  const inGap = (x, m = 0) => w.gaps.some((g) => x > g.x - m && x < g.x + g.wide + m);
  function newFoe(x, y, hard, on) {
    const list = ['burger', 'burger', 'cola']; if (hard > 0.06) list.push('fries', 'fries', 'donut'); if (hard > 0.15) list.push('pizza', 'donut', 'cola'); if (hard > 0.35) list.push('pizza', 'fries');
    let k = pick(list); if (on && k === 'donut') k = 'fries'; const f = foe(k, x, k === 'donut' ? 100 : y); if (on) f.home = on; return f;
  }
  function start() { // the first steps teach: take, throw, climb, set a baby free
    crate(330, 0, 'apple'); starLine(430, 40, 3); foe('burger', 640, 0).slow = true;
    stall(820, 190); crate(890, LOW, 'orange'); crate(780, 0, 'apple'); starLine(840, LOW + 95, 4, 20); foe('cola', 1120, 0);
    crate(1210, 0, 'apple'); add(w.cages, { x: 1420, y: 0 }); starLine(1500, 40, 4, 50);
    crate(1610, 0, 'melon'); foe('burger', 1850, 0); foe('burger', 1930, 0); foe('cola', 2010, 0); made = 2150;
  }
  function piece() {
    const x = made; const hard = hardAt(x); const long = between(640, 780); const end = x + long;
    if (demo) { stall(x + 160, 200); if (rnd() < 0.5) stall(x + 420, 130, HIGH); made = end; return; }
    if (end > nextBoss - 100) { crate(nextBoss - 40, 0, 'apple'); w.arena = { x: nextBoss, wide: 0, is: w.place }; made = nextBoss + 1150; nextBoss += BOSS_EVERY; return; }
    let at = x + 40;
    if (rnd() < 0.3 + hard * 0.35) { const wide = between(68, 88 + hard * 34); w.gaps.push({ x: at + 30, wide, id: id++ }); starLine(at + 30 + wide / 2 - 57, 100, 4, 45); at += wide + 90; }
    crate(at + 20, 0);
    if (rnd() < 0.78) {
      const wide = between(170, 250); const a = at + 90; const on = stall(a, wide); at = a + wide;
      const top = rnd(); if (top < 0.4) newFoe(a + wide * 0.65, LOW, hard, on); else starLine(a + 25, LOW + 40, 4);
      if (rnd() < 0.5) crate(a + 32, LOW); if (rnd() < 0.55) newFoe(a + wide * 0.5, 0, hard);
      if (rnd() < 0.5) { const h = stall(a + wide + 50, between(110, 160), HIGH); if (since > 2) { add(w.cages, { x: h.x + h.wide / 2, y: HIGH }); since = 0; } else if (sinceGift > 3) { crate(h.x + h.wide / 2, HIGH, 'gift'); sinceGift = 0; } else starLine(h.x + 18, HIGH + 36, 3); }
    }
    since += 1; sinceGift += 1;
    if (since > 2) { add(w.cages, { x: min(at + 130, end - 60), y: 0 }); crate(at + 40, 0, 'apple'); since = 0; } else if (sinceGift > 3) { crate(at + 120, 0, 'gift'); sinceGift = 0; }
    const more = floor(1 + hard * 2.6 + min(1.5, x / 60000) + rnd() * 1.2); const from = between(at + 190, max(end - 60, at + 230)); let last = 0; for (let i = 0; i < more; i += 1) { last = from + floor(i / 2) * 270 + (i % 2) * 34; newFoe(last, 0, hard); if (i % 2 === 0) crate(last - 175, 0); }
    made = max(end, last + 170); crate(made - 40, 0);
  }
  if (demo) { me.carry = { kind: 'apple' }; me.x = 400; for (const [k, d] of [['burger', 150], ['cola', 215], ['donut', 330], ['pizza', 420], ['fries', 500]]) { const f = foe(k, me.x + d, k === 'donut' ? 40 : 0); f.flee = d; f.dir = 1; } } else start();

  // ---------- what can happen to him ----------
  const score = (n, x, y, word) => { w.points += n; tell('points', x, y, { n, word }); };
  const lose = () => { me.lives -= 1; if (me.lives <= 0) { w.over = true; me.vy = 420; tell('over', me.x, me.y); } };
  function ouch(from) {
    if (me.safe > 0 || w.over || demo) return;
    if (me.shield) { me.shield = false; me.safe = 1.4; tell('noshield', me.x, me.y + 40); return; }
    if (me.carry) { tell('crack', me.x, me.y + 100, me.carry); me.carry = null; }
    me.hide = false; me.safe = 2.3; me.hurt = 0.45; me.vx = (me.x < from ? -1 : 1) * 210; me.vy = 330; me.ground = false; tell('ouch', me.x, me.y + 40); lose();
  }
  function beat(f, by) { // a naughty one is out
    f.out = true; by.hits = (by.hits || 0) + 1; tell('beat', f.x, f.y + 30, { ...f, dir: Math.sign(by.vx || 1) }); const n = by.hits; score(50 * n, f.x, f.y + 70, ['', '', 'Double!', 'Triple!', 'Super!'][min(n, 4)]);
  }
  function crash(q) { // a crate breaks
    if (q.out) return; q.out = true; tell('crack', q.x, q.y + 20, q);
    if (q.kind === 'orange') for (const i of [0, 1, 2]) add(w.shots, { kind: 'ball', x: q.x, y: q.y + 14, vx: Math.sign(q.vx) * (120 + i * 95), vy: 300 + i * 40, life: 1.5, team: q.team || (q.team = q) });
  }
  function open(o) {
    const list = ['shield', 'arms', 'rain']; if (me.lives < LIVES) list.push('heart', 'heart', 'heart'); const is = pick(list); tell('gift', o.x, o.y + 30, { is });
    if (is === 'shield') me.shield = true; if (is === 'heart') me.lives += 1; if (is === 'arms') { me.arms = 9; me.carry = { kind: 'apple' }; }
    if (is === 'rain') for (let i = 0; i < 18; i += 1) add(w.stars, { x: me.x - 60 + i * 26, y: 330 + (i % 5) * 48, fall: true });
  }
  w.jump = (on) => { if (on) me.wish = 0.13; me.jumpHeld = on; if (!on && me.vy > 260) me.vy = 260; };
  w.near = () => { let best = null; let d = 36; for (const o of w.crates) { const q = abs(o.x - me.x); if (q < d && abs(o.y - me.y) < 54) { d = q; best = o; } } for (const o of w.foes) { const q = abs(o.x - me.x); if (o.dizzy > 0 && q < d && abs(o.y - me.y) < 46) { d = q; best = o; } } return best; };
  w.act = () => { // throw
    if (w.over || me.hurt > 0) return;
    if (me.carry) {
      const c = me.carry; me.carry = null; me.hide = false; me.threw = 0.22; w.known.throw = true; const heavy = c.kind === 'melon';
      add(w.shots, { ...c, x: me.x + me.face * 30, y: me.y + 26, vx: me.face * (heavy ? 430 : 590) + me.vx * 0.25, vy: heavy ? 120 : 45, turn: 0 }); tell('throw', me.x, me.y + 40); if (me.arms > 0) me.again = 0.16; return;
    }
    tell('empty', me.x, me.y);
  };
  function take() { // he takes a crate by himself when he touches it
    if (me.carry || me.arms > 0 || me.threw > 0 || me.hurt > 0 || w.over) return; const o = w.near(); if (!o || o.fly) return;
    o.out = true; w.known.grab = true; if (o.kind === 'gift') { open(o); return; } me.carry = o.k ? { kind: 'foe', is: o.k } : { kind: o.kind }; me.took = 0.15; tell('grab', o.x, o.y + 20);
  }

  // ---------- floors ----------
  function floorUnder(x, y, half = 0, crates = true) { // the highest floor at or under y
    let best = inGap(x) && !(half && (!inGap(x - half) || !inGap(x + half))) ? -999 : 0;
    for (const o of w.stalls) if (x > o.x - half && x < o.x + o.wide + half && o.y <= y + 0.5 && o.y > best) best = o.y;
    if (crates) for (const o of w.crates) if (!o.fly && abs(o.x - x) < 23 + half * 0.6 && o.y + 42 <= y + 0.5 && o.y + 42 > best) best = o.y + 42;
    return best;
  }

  w.step = (dt) => { const n = max(1, Math.ceil(dt / 0.017)); for (let i = 0; i < n; i += 1) one(dt / n); };
  function one(dt) {
    w.t += dt; const hard = hardAt(me.x);
    while (made < w.cam + w.wide + 900) piece();
    // ---- Chintu ----
    for (const k of ['safe', 'hurt', 'arms', 'took', 'threw', 'float']) if (me[k] > 0) me[k] = max(0, me[k] - dt);
    if (me.again > 0) { me.again -= dt; if (me.again <= 0 && !me.carry && me.arms > 0) me.carry = { kind: pick(['apple', 'orange', 'melon']) }; }
    const b0 = w.boss; let go = demo ? 0.75 : w.over || me.float > 0 ? 0 : 1; let look = 0;
    if (b0 && !w.over) { // with a king he fetches the crates by himself and keeps away; the person throws, jumps and hides
      look = 1; const near = me.carry ? null : w.crates.filter((o) => o.x > w.arena.x + 20 && o.x < b0.x - 90 && (!o.fly || o.y < 150)).sort((p1, p2) => abs(p1.x - me.x) - abs(p2.x - me.x))[0]; const to = b0.hp <= 0 ? me.x : near ? near.x : max(w.arena.x + 40, b0.x - 190); go = clamp((to - me.x) / 26, -1, 1); if (abs(to - me.x) < 8) go = 0; }
    const hide = !!(w.keys.hide && me.carry && me.ground && !w.over && me.hurt <= 0); if (hide !== me.hide) { me.hide = hide; if (hide) { w.known.hide = true; tell('hide', me.x, me.y); } }
    if (me.hurt <= 0) { const want = go * (me.hide ? 50 : speedAt(me.x)); me.vx += clamp(want - me.vx, -1900 * dt, 1900 * dt); me.face = look && (me.carry || abs(go) < 0.3) ? 1 : go < 0 ? -1 : 1; }
    me.late = me.ground ? 0.09 : me.late - dt; me.wish -= dt;
    if (me.wish > 0 && me.late > 0 && !me.hide && !w.over && me.hurt <= 0) { me.vy = JUMP; me.ground = false; me.late = 0; me.wish = 0; if (!me.jumpHeld) me.vy = JUMP * 0.72; if (w.hint === 'jump') w.known.jump = true; tell('jump', me.x, me.y); }
    const was = me.y; me.vy -= FALL * dt * (me.float > 0 ? 0.25 : 1); if (me.float > 0) me.vy = max(me.vy, -170); me.vy = max(me.vy, -900); me.x += me.vx * dt; me.y += me.vy * dt;
    const left = w.boss ? w.arena.x + 24 : max(24, w.cam + 22); if (me.x < left) { me.x = left; me.vx = max(0, me.vx); } if (w.boss) me.x = min(me.x, w.arena.x + w.arena.wide - 24);
    if (!w.over) {
      const f = floorUnder(me.x, was, 11); if (me.vy <= 0 && me.y <= f && f > -900) { if (!me.ground && me.vy < -300) tell('land', me.x, f); me.y = f; me.vy = 0; me.ground = true; me.float = 0; if (!inGap(me.x, 130) && f === 0) me.safeX = me.x; } else if (me.y > f + 1) me.ground = false; else if (f < -900) me.ground = false;
      if (me.y < -150) { tell('fall', me.x, 0); me.carry = null; lose(); if (!w.over) { me.x = me.safeX; me.y = 330; me.vx = me.vy = 0; me.float = 3; me.safe = 3.6; } }
    }
    w.far = max(w.far, me.x); const p = me.trail; if (!p.length || hypot(p[0][0] - me.x, p[0][1] - me.y) > 5) { p.unshift([me.x, me.y]); if (p.length > 60) p.pop(); }

    take();
    // ---- the big boss ----
    const a = w.arena; if (a && !a.on && !a.done && me.x > a.x + min(w.wide, 780) * 0.36 && me.ground) { a.on = true; a.wide = clamp(w.wide, 640, 780); const all = 3 + min(4, a.is); w.boss = { is: BOSSES[a.is % 3], x: a.x + a.wide + 90, y: 0, vx: 0, vy: 0, up: false, hp: all, all, wait: 0.5, throwT: 2.6, hurt: 0, t: 0, dir: -1, drop: 0.2, n: a.is }; tell('boss', a.x, 0, w.boss); }
    if (w.boss) bossStep(dt, hard);

    // ---- crates that lie or float down ----
    for (const o of w.crates) { if (o.fly) { o.y -= 95 * dt; const f = floorUnder(o.x, o.y + 6, 0, false); if (o.y <= f) { o.y = f; o.fly = false; tell('land', o.x, f); } } else { const f = floorUnder(o.x, o.y, 0, false); if (o.y > f + 1) { o.vy -= FALL * dt; o.y = max(f, o.y + o.vy * dt); } else o.vy = 0; } }

    // ---- crates that fly ----
    for (const q of w.shots) {
      q.x += q.vx * dt; const old = q.y; const g = q.kind === 'melon' || q.kind === 'ball' ? 1500 : 130; q.vy -= g * dt; q.y += q.vy * dt; q.turn = (q.turn || 0) + dt * Math.sign(q.vx) * (q.kind === 'melon' ? 9 : 5); if (q.life) { q.life -= dt; if (q.life <= 0) q.out = true; }
      const f = floorUnder(q.x, old + 2, 0, false); if (q.y <= f) { if (q.kind === 'melon') { q.y = f; q.vy = 0; q.rolls = true; } else if (q.kind === 'ball') { q.y = f; q.vy = 330; } else crash(q); }
      if (q.y < -140 || q.x > w.cam + w.wide + 60 || q.x < w.cam - 60) q.out = true; if (q.out) continue;
      const tall = q.kind === 'ball' ? 12 : 26; const mid = q.y + 20;
      for (const f2 of w.foes) if (!f2.out && abs(f2.x - q.x) < 20 + tall && abs(f2.y + 28 - mid) < 26 + tall) { beat(f2, q.team || q); q.vx ||= 1; if (q.kind === 'ball') q.out = true; else if (q.kind !== 'melon') { crash(q); break; } }
      if (q.out) continue; for (const c of w.cages) if (!c.free && abs(c.x - q.x) < 48 && abs(c.y + 30 - mid) < 52) { free(c); if (q.kind !== 'melon') crash(q); }
      const b = w.boss; if (b && b.hp > 0 && !q.out && b.hurt <= 0.35 && abs(b.x - q.x) < 74 && mid > b.y - 10 && mid < b.y + 150) { if (q.kind === 'ball') { q.out = true; if (q.team.boss) continue; q.team.boss = 1; } b.hp -= 1; b.hurt = 0.7; tell('knock', q.x, mid); score(100, b.x, b.y + 170); if (q.kind !== 'ball') { if (q.kind === 'orange') q.kind = 'apple'; crash(q); } if (b.hp <= 0) { b.vy = 520; b.away = 0; tell('bossdown', b.x, b.y + 80); score(500, b.x, b.y + 210, 'You won!'); w.bolts = []; } }
    }
    for (const f of w.foes) if (!f.out && f.x > w.cam - 260 && f.x < w.cam + w.wide + 70) foeStep(f, dt, hard);
    for (const o of w.bolts) { o.x += o.vx * dt; o.vy = (o.vy || 0) - (o.g || 0) * dt; o.y += o.vy * dt; o.turn = (o.turn || 0) + dt * 7; if (o.x < w.cam - 80 || o.x > w.cam + w.wide + 160 || o.y < -60) o.out = true; if (o.g && o.y < 6 && !inGap(o.x)) { o.out = true; tell('crumb', o.x, 8); } if (!o.out && abs(o.x - me.x) < 24 && o.y > me.y - 6 && o.y < me.y + (me.hide ? 66 : 70)) { o.out = true; if (me.hide) { tell('tok', o.x, o.y); score(10, o.x, o.y + 40); } else ouch(o.x); } }
    for (const o of w.stars) { if (o.fall) { o.y -= 210 * dt; if (o.y < 26) { o.y = 26; o.fall = false; } } if (abs(o.x - me.x) < 34 && o.y > me.y - 14 && o.y < me.y + 96) { o.out = true; w.points += 10; tell('star', o.x, o.y); } }
    for (const k of ['crates', 'shots', 'foes', 'bolts', 'stars', 'cages', 'stalls']) { const edge = w.cam - 420; if (w[k].some((o) => o.out || o.x + (o.wide || 0) < edge)) w[k] = w[k].filter((o) => !o.out && o.x + (o.wide || 0) >= edge); }
    if (w.gaps.length && w.gaps[0].x + w.gaps[0].wide < w.cam - 500) w.gaps.shift();
    if (demo) { me.carry ||= { kind: 'apple' }; }
    // the camera: a little ahead of him, never far back
    const goal = w.boss ? (w.wide >= a.wide ? a.x + a.wide / 2 - w.wide / 2 : clamp((me.x + w.boss.x) / 2 - w.wide / 2, max(a.x, me.x + 70 - w.wide), min(a.x + a.wide - w.wide, me.x - 70))) : me.x - w.wide * (demo ? 0.3 : me.face > 0 ? 0.33 : 0.5); w.cam += (goal - w.cam) * min(1, dt * (w.boss ? 3 : 5)); w.low = max(w.low || 0, w.cam - w.wide * 0.55); if (!w.boss) w.cam = max(w.cam, w.low, 0);
    // which button should call for a finger
    let hint = ''; if (!demo && !w.over) { if (!w.known.throw && me.carry && w.foes.some((f) => f.x > me.x && f.x - me.x < 230)) hint = 'act'; else if (!w.known.hide && me.carry && w.bolts.some((o) => abs(o.x - me.x) < 260)) hint = 'hide'; else if (!w.known.jump && me.ground && !me.carry && w.known.throw && (w.gaps.some((g) => g.x > me.x && g.x - me.x < 110) || w.foes.some((f) => f.x > me.x && f.x - me.x < 130 && abs(f.y - me.y) < 40))) hint = 'jump'; } w.hint = hint;
  }
  function free(c) { c.free = true; c.out = true; me.babies += 1; tell('free', c.x, c.y + 24); score(100, c.x, c.y + 80); if (me.babies >= FAMILY) { me.babies = 0; if (me.lives < LIVES) me.lives += 1; else w.points += 300; tell('family', me.x, me.y); } }

  function foeStep(f, dt, hard) {
    f.t += dt; if (f.flee) { f.x = me.x + f.flee + sin(f.t * 1.3) * 10; f.y = f.by + abs(sin(f.t * 7)) * (f.k === 'donut' ? 14 : 9); return; } const quick = 1 + hard * 1.1; const gap = me.x - f.x; const [lo, hi] = f.home ? [f.home.x + 20, f.home.x + f.home.wide - 20] : [-1e9, 1e9];
    if (f.dizzy > 0) { f.dizzy -= dt; }
    else if (f.k === 'burger') { f.x += f.dir * 48 * (f.slow ? 0.6 : quick) * dt; if (f.x < lo) f.dir = 1; else if (f.x > hi) f.dir = -1; else if (!f.home && inGap(f.x + f.dir * 26)) f.dir *= -1; else if (!f.home && abs(gap) > 130 && Math.sign(gap) !== f.dir && !inGap(f.x - f.dir * 40)) f.dir = Math.sign(gap); }
    else if (f.k === 'cola') { f.wait -= dt; if (!f.up && f.wait <= 0) { f.vy = 430 + 60 * hard; f.up = 0.01; f.dir = Math.sign(gap) || -1; const to = f.x + f.dir * 80; if (to < lo || to > hi || inGap(to, 14)) f.dir = 0; } if (f.up) { f.vy -= 1400 * dt; f.up += f.vy * dt; f.x += f.dir * 105 * quick * dt; if (f.up <= 0) { f.up = 0; f.wait = 0.75 - hard * 0.35; } f.y = f.by + max(0, f.up); } }
    else if (f.k === 'fries') { f.dir = Math.sign(gap) || -1; f.wait -= dt; if (f.wait < 0.45 && abs(gap) > 420) f.wait = 0.45; if (f.wait <= 0 && f.x < w.cam + w.wide) { f.wait = 2.5 - hard * 1.1; add(w.bolts, { x: f.x + f.dir * 24, y: f.y + 30, vx: f.dir * (175 + 110 * hard), is: 'chip' }); tell('spit', f.x, f.y + 34); } }
    else if (f.k === 'donut') { f.x -= 62 * quick * dt * (f.dir < 0 ? 1 : -1); f.y = f.by + sin(f.t * 2.4) * 62; }
    else if (f.k === 'pizza') { if (!f.rush) { f.dir = Math.sign(gap) || -1; if (abs(gap) < 270 && abs(f.y - me.y) < 60) f.rush = 0.6; } else if (f.rush > 0.01) f.rush = max(0.01, f.rush - dt); else { f.x += f.dir * (300 + 90 * hard) * dt; if (f.x < lo || f.x > hi) { f.dir *= -1; f.rush = 0.6; f.x = clamp(f.x, lo, hi); } if (inGap(f.x)) { f.fall = true; } } if (f.fall) { f.y -= 420 * dt; if (f.y < -120) f.out = true; } }
    if (abs(f.x - me.x) < 34 && f.dizzy <= 0 && !w.over) {
      const top = f.y + 50; if (me.y < top && me.y + 62 > f.y) {
        if (me.hide) { beat(f, { vx: Math.sign(f.x - me.x) || 1 }); tell('crack', me.x, me.y + 40, me.carry); me.carry = null; me.hide = false; me.safe = max(me.safe, 0.9); }
        else if (me.vy < -120 && me.y > f.y + 22) { me.vy = me.jumpHeld ? 640 : 460; f.dizzy = 3; f.up = 0; if (f.k !== 'donut') f.y = f.by; f.rush = 0; tell('bonk', f.x, top); } else ouch(f.x);
      }
    }
  }

  function bossStep(dt, hard) {
    const b = w.boss; const a = w.arena; b.t += dt; b.hurt = max(0, b.hurt - dt);
    if (b.hp <= 0) { b.away += dt; b.vy -= 1300 * dt; b.y += b.vy * dt; b.x += 130 * dt; if (b.y < -500) { w.boss = null; a.done = true; a.on = false; w.place += 1; w.low = w.cam; tell('place', me.x, me.y); if (me.lives < LIVES) { me.lives += 1; tell('heart', me.x, me.y + 60); } starLine(me.x + 120, 50, 7, 80); } return; }
    const have = w.crates.filter((o) => o.x > a.x + 20 && o.x < a.x + 240).length; b.drop -= dt; if (b.drop <= 0 && have < 2) { b.drop = 2; const o = crate(between(a.x + 60, a.x + 220), 330, 'apple'); o.fly = true; }
    const angry = 1 - b.hp / b.all;
    if (b.up) { b.vy -= 1500 * dt; b.y += b.vy * dt; b.x += b.vx * dt; if (b.y <= 0) { b.y = 0; b.up = false; b.wait = 1.7 - angry * 0.5 - min(0.4, b.n * 0.12); tell('stomp', b.x, 0); } }
    else { b.dir = Math.sign(me.x - b.x) || -1; b.wait -= dt; if (b.wait <= 0) { const first = b.x > a.x + a.wide - 50; const to = first ? a.x + a.wide - 85 : clamp(b.x + (rnd() < 0.5 ? -1 : 1) * between(35, 80 + min(60, b.n * 20)), a.x + 330, a.x + a.wide - 80); b.vy = 480; b.vx = (to - b.x) / 0.64; b.up = true; } }
    b.throwT -= dt; if (b.throwT <= 0 && !b.up) { b.throwT = 3 - angry * 0.7 - hard * 0.6; const n = 1 + min(2, floor(b.n / 2)); for (let i = 0; i < n; i += 1) { add(w.bolts, { x: b.x - 60 + i * 230, y: 30, vx: -190 - 60 * hard, is: 'chip' }); } tell('spit', b.x, b.y + 120); }
    if (abs(b.x - me.x) < 58 && me.y < b.y + 104 && me.y + 60 > b.y) { if (me.hide) { tell('crack', me.x, me.y + 40, me.carry); me.carry = null; me.hide = false; me.safe = 1.2; me.vx = (me.x < b.x ? -1 : 1) * 240; me.hurt = 0.3; } else if (me.vy < -150 && me.y > b.y + 80) { me.vy = 620; me.vx = (me.x < b.x ? -1 : 1) * 260; tell('bonk', me.x, me.y); } else ouch(b.x); }
  }
  return w;
}

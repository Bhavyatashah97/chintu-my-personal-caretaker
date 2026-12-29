// The rules of the cloud game, without any drawing: an endless way up, three hearts, and a sky that slowly gets harder.
// y is the height above the ground and always grows. jump.js draws it, cloudgame.js shows the points and the buttons.
const { sin, min, max, abs, hypot, floor, random } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const mix = (a, b, k) => a + (b - a) * k;

export const W = 360; export const HEARTS = 3; export const G = 1350; export const JUMP = 760;
// 0 on the ground, about 0.4 after a good minute, near 1 for the very best. It never stops growing and never jumps.
export const hardAt = (y) => 1 - Math.exp(-max(0, y) / 16000);
export const paceAt = (y) => 1 + 0.32 * hardAt(y);
const GIFTS = ['shield', 'magnet', 'balloons'];

export function skyworld({ on = () => {}, r = random, view = 640 } = {}) {
  const w = {
    t: 0, view, cam: -min(130, view * 0.17), top: 105, high: 0, extra: 0, stars: 0, lives: HEARTS, mode: 'play', shake: 0,
    clouds: [{ x: 180, y: 0, w: 420, kind: 'land', t: 9, gone: 0, seed: 0, move: 0, speed: 0 }], things: [], foes: [], winds: [], wind: 0, rain: 0,
    me: { x: 180, y: 0, vx: 0, vy: JUMP, aim: 180, mode: 'jump', safe: 0, shield: false, magnet: 0, fly: 0, turn: 0 },
    get points() { return floor(w.high / 10) + w.extra; },
  };
  const { me } = w;
  let row = 0; let [heartAt, giftAt, foeAt, stormAt, windAt, rainAt] = [2600, 900, 1900, 3600, 6500, 4400];
  let [chain, chainT, hops, lastTop, dir, rainT, gift] = [0, 0, 0, 0, 0, 0, floor(r() * 3)];
  w.xOf = (c) => c.x + (c.move ? sin(w.t * c.speed + c.seed) * c.move : 0);

  // ---------- the way up is made just before he gets there ----------
  function more() {
    const y = w.top; const hard = hardAt(y); const last = w.clouds.findLast((c) => !c.side) || w.clouds[0];
    let x = clamp(last.x + (r() < 0.5 ? -1 : 1) * (70 + r() * 110), 58, W - 58);
    if (row && abs(x - last.x) < 40) x += x > 180 ? -95 : 95;
    const roll = r();
    const kind = row > 3 && roll < 0.1 && last.kind !== 'hop' ? 'hop' : row > 4 && roll > 1 - 0.06 - hard * 0.42 ? 'puff' : 'soft';
    const move = kind !== 'hop' && row > 5 && r() < hard * 0.75 ? 34 + r() * mix(20, 62, hard) : 0;
    const c = { x: move ? clamp(x, 44 + move, W - 44 - move) : x, y, w: mix(92, 64, hard) * (kind === 'hop' ? 1.08 : 1), kind, art: floor(r() * 3), move, speed: mix(1, 1.9, hard), seed: r() * 6, t: 9, gone: 0 };
    w.clouds.push(c);
    // A second cloud next to it helps in the beginning
    if (row > 2 && kind !== 'hop' && !move && r() < 0.45 * (1 - hard)) { const sx = c.x > 180 ? c.x - 150 : c.x + 150; if (sx > 40 && sx < W - 40) w.clouds.push({ ...c, x: sx, y: y + (r() - 0.5) * 36, kind: 'soft', art: floor(r() * 3), side: true, seed: r() * 6 }); }
    const gap = mix(92, 158, hard) * (0.86 + r() * 0.26) * (kind === 'hop' ? 1.75 : 1);
    if (kind === 'hop') for (let i = 0; i < 4; i += 1) star(c.x, y + 100 + i * 58);
    else if (row % 2) { if (r() < 0.25) for (let i = -2; i <= 2; i += 1) star(180 + i * 46, y + 92 + (4 - i * i) * 9); else star(c.x + (r() - 0.5) * 60, y + 92); }
    const free = c.x > 180 ? 34 + r() * 60 : W - 34 - r() * 60; // the side where the cloud is not
    if (y > heartAt) { thing('heart', free, y + 62); heartAt = y + 2900 + hard * 2600; }
    else if (y > giftAt) { gift = (gift + 1 + floor(r() * 2)) % GIFTS.length; thing(GIFTS[gift], free, y + 62); giftAt = y + 1700 + r() * 900; }
    else if (y > foeAt) { const from = r() < 0.5 ? -1 : 1; w.foes.push({ kind: 'snack', face: floor(r() * 3), x: from < 0 ? -40 : W + 40, y: y + gap * 0.55, v: -from * mix(60, 150, hard), seed: r() * 6, away: 0 }); foeAt = y + mix(1300, 420, hard) * (0.7 + r() * 0.6); }
    else if (y > stormAt && kind !== 'hop') { const sx = c.x > 180 ? 42 : W - 42; if (abs(sx - c.x) - move > 104 && abs(sx - last.x) - last.move > 104) { w.foes.push({ kind: 'storm', x: sx, y: y + 6, v: 0, seed: r() * 6, away: 0 }); stormAt = y + mix(1500, 460, hard) * (0.7 + r() * 0.6); } }
    if (y > windAt) { w.winds.push({ from: y, to: y + 900, v: (r() < 0.5 ? -1 : 1) * mix(35, 95, hard) }); windAt = y + 3600 + r() * 1500; }
    w.top = y + gap; row += 1;
  }
  const star = (x, y, vy = 0) => w.things.push({ kind: 'star', x: clamp(x, 24, W - 24), y, vy, seed: r() * 6 });
  const thing = (kind, x, y) => w.things.push({ kind, x, y, vy: 0, seed: r() * 6 });

  // ---------- what can happen to him ----------
  function hop(c) {
    const big = c.kind === 'hop';
    me.y = c.y; me.vy = big ? JUMP * 1.42 : JUMP; c.t = 0;
    if (c.kind === 'puff') c.gone = 0.001; else if (c.kind === 'help') c.gone ||= 0.001;
    if (c.y > lastTop + 1) { hops += 1; lastTop = c.y; } else hops = max(0, hops - 1);
    on(big ? 'spring' : 'hop', me.x, c.y, hops);
  }
  function hurt(foe) {
    if (me.shield) { me.shield = false; me.safe = 1.3; me.vy = max(me.vy, JUMP * 0.8); on('pop', me.x, me.y + 36); return; }
    me.safe = 2.2; me.vy = JUMP * 0.85; chain = 0; loseHeart(foe.kind);
  }
  function loseHeart(why) {
    w.lives -= 1; w.shake = 1;
    on(why === 'fall' ? 'fall' : 'ouch', me.x, me.y + 30, w.lives, why);
    if (w.lives > 0) return;
    w.mode = 'over'; me.mode = 'float'; on('over', me.x, me.y);
  }
  // The umbrella opens, a fresh cloud comes, and he goes on from there
  function fell() {
    me.y = w.cam - 40; me.shield = false; hops = 0; chain = 0; loseHeart('fall'); me.mode = 'float'; me.safe = 3;
    if (w.mode === 'over') return;
    w.help = { x: clamp(me.x, 70, W - 70), y: w.cam + w.view * 0.26, w: 122, kind: 'help', t: 9, gone: 0, seed: 0, move: 0, speed: 0, side: true };
    w.clouds.push(w.help); me.aim = w.help.x;
  }
  function take(x) {
    if (x.kind === 'star') { chain = w.t - chainT < 1.6 ? min(chain + 1, 10) : 0; chainT = w.t; const n = 10 + chain * 2; w.stars += 1; w.extra += n; on('star', x.x, x.y, n, chain); return; }
    if (x.kind === 'heart') { if (w.lives < HEARTS) { w.lives += 1; on('heart', x.x, x.y, 0); } else { w.extra += 100; on('heart', x.x, x.y, 100); } return; }
    if (x.kind === 'shield') me.shield = true;
    if (x.kind === 'magnet') me.magnet = 9;
    if (x.kind === 'balloons') { me.fly = 2.4; me.mode = 'jump'; for (let i = 0; i < 16; i += 1) star(180 + sin(i * 0.55) * 105, me.y + 260 + i * 108); }
    on('gift', x.x, x.y, x.kind);
  }

  w.aim = (x) => { me.aim = clamp(x, 18, W - 18); };
  w.steer = (d) => { dir = d; };
  // On the first page he only hops up and down on the ground
  w.idle = (real) => { if (!w.t) me.vy = 370; w.t += real; const c = w.clouds[0]; c.t += real; me.vy -= G * 0.6 * real; me.y += me.vy * real; if (me.y <= 0) { me.y = 0; me.vy = 370; c.t = 0; } w.cam = -w.view * 0.37; };
  w.step = (real) => {
    w.t += real; w.shake = max(0, w.shake - real * 3);
    if (w.mode === 'over') { me.y += (w.cam + w.view * 0.64 - me.y) * min(1, real * 1.6); me.x += (180 - me.x) * min(1, real * 2); me.vx = 0; me.turn *= 0.9; return; }
    const dt = real * paceAt(w.high);
    while (w.top < w.cam + w.view + 700) more();
    me.safe = max(0, me.safe - real); me.magnet = max(0, me.magnet - real);
    w.wind = w.winds.find((z) => me.y > z.from && me.y < z.to)?.v || 0;
    const blown = me.mode === 'float' || me.fly ? 0 : w.wind;
    if (dir || blown) w.aim(me.aim + (dir * 430 + blown) * real);
    const before = me.x;
    me.x += clamp((me.aim - me.x) * min(1, dt * 13), -900 * dt, 900 * dt); me.vx = (me.x - before) / max(real, 1e-4);
    me.turn = mix(me.turn, clamp(me.vx / 1500, -0.22, 0.22), min(1, dt * 9));
    const was = me.y;
    if (me.fly) { me.fly = max(0, me.fly - real); me.vy = mix(me.vy, 860, min(1, real * 5)); me.safe = max(me.safe, 0.9); if (!me.fly) { me.vy = JUMP; on('letgo', me.x, me.y); } }
    else if (me.mode === 'float') { me.vy = 330; w.help.x = clamp(me.x, 62, W - 62); if (me.y > w.help.y + 46) { me.mode = 'jump'; me.vy = 0; } }
    else me.vy -= G * dt;
    me.y += me.vy * (me.fly || me.mode === 'float' ? real : dt);

    if (me.vy < 0) for (const c of w.clouds) if (c.gone < 0.3 && was >= c.y - 1 && me.y <= c.y && abs(me.x - w.xOf(c)) < c.w / 2 + 14) { hop(c); break; }
    for (const c of w.clouds) { c.t += real; if (c.gone) { c.gone += c.kind === 'help' ? real * 0.12 : real; if (c.kind === 'puff' && c.gone > 5) c.gone = 0; } }

    for (const x of w.things) {
      x.y += x.vy * real;
      const [dx, dy] = [me.x - x.x, me.y + 36 - x.y]; const near = hypot(dx, dy);
      if (x.kind === 'star' && (me.magnet || me.fly) && near < 190) { const k = min(1, real * 9); x.x += dx * k; x.y += dy * k; }
      if (me.mode !== 'float' && abs(me.x - x.x) < (x.kind === 'star' ? 36 : 44) && abs(me.y + 36 - x.y) < 48) { x.got = true; take(x); }
    }
    for (const f of w.foes) {
      if (f.away) { f.away += real; f.y -= 420 * real * f.away * 2; continue; }
      if (f.kind === 'snack') { f.x += f.v * real; if ((f.x > W + 44 && f.v > 0) || (f.x < -44 && f.v < 0)) f.v = -f.v; f.dy = sin(w.t * 2.6 + f.seed) * 7; }
      const [dx, dy] = [abs(me.x - f.x), me.y - f.y - (f.dy || 0)]; // dy: his feet over the middle of it
      if (f.kind === 'snack' && !me.fly && me.mode !== 'float' && me.vy < 0 && dx < 46 && dy > -2 && dy < 32) { f.away = 0.01; me.vy = JUMP * 1.12; w.extra += 50; on('stomp', f.x, f.y, 50); continue; }
      if (me.safe || me.mode === 'float') continue;
      if (f.kind === 'snack' ? dx < 38 && dy > -62 && dy < 14 : dx < 50 && dy > -62 && dy < 14) { hurt(f); if (w.mode === 'over') return; }
    }

    // Now and then it rains stars
    if (me.y > rainAt) { w.rain = 7; rainAt = me.y + 5200; on('rain', 180, w.cam + w.view * 0.7); }
    if (w.rain) { w.rain = max(0, w.rain - real); rainT -= real; if (rainT < 0) { rainT = 0.26; star(24 + r() * (W - 48), w.cam + w.view + 30, -130); } }

    w.high = max(w.high, me.y); w.cam = max(w.cam, mix(w.cam, me.y - w.view * 0.42, min(1, real * (me.fly ? 9 : 6 * paceAt(w.high)))));
    if (me.y < w.cam - 24 && me.vy < 0) fell();
    const low = w.cam - 140;
    w.clouds = w.clouds.filter((c) => c.y > low && !(c.kind === 'help' && c.gone > 1)); w.things = w.things.filter((x) => !x.got && x.y > low); w.foes = w.foes.filter((f) => f.y > low); w.winds = w.winds.filter((z) => z.to > low);
  };
  while (w.top < w.cam + view + 700) more();
  return w;
}

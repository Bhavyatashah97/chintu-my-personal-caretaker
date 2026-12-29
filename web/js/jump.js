// Chintu Jump, the drawing: he hops from cloud to cloud, higher and higher, and the sky changes on the way. The rules are in skyworld.js.
import { sin, cos, min, max, abs, PI, clamp, mix, random, hero, sparks, star, goldStar, pinkHeart, sprite, cloud } from './gamestage.js';
import { hardAt, skyworld, W } from './skyworld.js';

const SIZE = 88; const ZONE = 3000; const FONT = 'Poppins, sans-serif';
// [top of the sky, middle, bottom, shade of the clouds, how well the stars are seen]
const SKIES = [
  [[27, 17, 71], [90, 63, 160], [255, 159, 184], '#cdb8f2', 0.5], // evening
  [[8, 26, 63], [31, 95, 143], [139, 224, 208], '#b5dff0', 0.8], // blue night
  [[59, 26, 94], [199, 90, 154], [255, 211, 160], '#f7c3d8', 0.35], // pink morning
  [[46, 128, 214], [110, 187, 240], [255, 226, 178], '#bcdcf7', 0], // sunny day
  [[13, 16, 48], [58, 63, 156], [183, 166, 255], '#c3c5fb', 0.8], // violet night
  [[4, 24, 44], [15, 96, 98], [120, 226, 150], '#b4e8d2', 0.9], // green lights
  [[6, 5, 22], [38, 18, 82], [128, 52, 130], '#d3b6ec', 1], // far away
];
const HILLS = ['#7d5cb8', '#5b3f97']; const BALLOONS = [['#ff5d95', '#c22b66'], ['#ffc02e', '#d98a0b'], ['#4fb8f0', '#1f7fb8']];
const SNACKS = ['1f354', '1f369', '1f35f'];
const WORDS = { shield: 'Shield!', magnet: 'Star magnet!', balloons: 'Up, up, up!' };
const rgb = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`;
const picture = (name) => { const i = new Image(); i.src = `img/e/${name}.webp`; return i; };

// ---------- pictures that are drawn once ----------
const disc = (size, inside) => sprite(size, size, (c) => {
  const m = size / 2; const g = c.createRadialGradient(m, m, 4, m, m, m); g.addColorStop(0.5, 'rgb(255 255 255 / .55)'); g.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = g; c.fillRect(0, 0, size, size);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(m, m, m * 0.68, 0, 7); c.fill(); c.translate(m, m); inside(c);
});
const shieldArt = (c) => { const g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#6fd0ff'); g.addColorStop(1, '#2a86e0'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(6, -10, 12, -10); c.quadraticCurveTo(13, 7, 0, 15); c.quadraticCurveTo(-13, 7, -12, -10); c.quadraticCurveTo(-6, -10, 0, -14); c.fill(); star(c, 0, 0, 5, 0, '#fff'); };
const magnetArt = (c) => { c.rotate(0.5); c.lineWidth = 7.5; c.strokeStyle = '#ff4775'; c.beginPath(); c.moveTo(-8.5, -9); c.lineTo(-8.5, 1); c.arc(0, 1, 8.5, PI, 0, true); c.lineTo(8.5, -9); c.stroke(); c.strokeStyle = '#8d93ad'; c.beginPath(); for (const x of [-8.5, 8.5]) { c.moveTo(x, -13); c.lineTo(x, -7.5); } c.stroke(); };
function balloon(c, x, y, s, [light, dark]) { const g = c.createRadialGradient(x - s * 0.35, y - s * 0.4, s * 0.1, x, y, s * 1.15); g.addColorStop(0, '#fff'); g.addColorStop(0.25, light); g.addColorStop(1, dark); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, s * 0.86, s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y + s * 0.92); c.lineTo(x - s * 0.18, y + s * 1.2); c.lineTo(x + s * 0.18, y + s * 1.2); c.fill(); }
const bunch = (c, s) => { c.strokeStyle = 'rgb(255 255 255 / .8)'; c.lineWidth = s * 0.08; c.beginPath(); for (const x of [-1, 0, 1]) { c.moveTo(x * s, s * 0.2); c.quadraticCurveTo(x * s * 0.6, s * 2, 0, s * 2.9); } c.stroke(); balloon(c, -s, 0, s, BALLOONS[0]); balloon(c, s, 0.08 * s, s, BALLOONS[2]); balloon(c, 0, -0.5 * s, s, BALLOONS[1]); };
const stormArt = () => sprite(112, 104, (c) => {
  c.fillStyle = '#ffd34d'; c.strokeStyle = '#fff3b8'; c.lineWidth = 2; c.lineJoin = 'round'; for (const x of [40, 68]) { c.beginPath(); c.moveTo(x + 5, 62); c.lineTo(x - 7, 82); c.lineTo(x + 1, 82); c.lineTo(x - 4, 99); c.lineTo(x + 11, 76); c.lineTo(x + 3, 76); c.lineTo(x + 9, 62); c.closePath(); c.fill(); c.stroke(); }
  cloud(92, '#37304f', { top: '#7d749c' }).put(c, 56, 38); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; for (const d of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(56 + d * 12, 44, 4.6, 0, 7); c.fill(); c.fillStyle = '#231c38'; c.beginPath(); c.arc(56 + d * 11, 45, 2.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(56 + d * 19, 33); c.lineTo(56 + d * 7, 38); c.stroke(); } c.beginPath(); c.arc(56, 60, 5.5, PI + 0.3, -0.3); c.stroke();
});
const moonArt = () => sprite(220, 220, (c) => {
  c.scale(220 / 300, 220 / 300); const g = c.createRadialGradient(150, 150, 60, 150, 150, 150); g.addColorStop(0, 'rgb(255 240 190 / .75)'); g.addColorStop(1, 'rgb(255 240 190 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 300);
  const f = c.createRadialGradient(120, 115, 10, 150, 150, 92); f.addColorStop(0, '#fffbe6'); f.addColorStop(0.7, '#ffeaa8'); f.addColorStop(1, '#f7cf74'); c.fillStyle = f; c.beginPath(); c.arc(150, 150, 88, 0, 7); c.fill();
  c.fillStyle = 'rgb(233 183 84 / .32)'; for (const [x, y, s] of [[105, 118, 12], [192, 108, 9], [205, 178, 14], [112, 192, 9], [160, 82, 6]]) { c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  c.strokeStyle = '#9a6b2f'; c.lineWidth = 4; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.arc(150 + d * 27, 148, 9, 0.2, PI - 0.2); c.stroke(); } c.beginPath(); c.arc(150, 164, 7, 0.2, PI - 0.2); c.stroke();
});
const planetArt = () => sprite(220, 170, (c) => {
  const ring = (from, to) => { for (const [s, w, col] of [[92, 9, '#ffd9a0'], [78, 5, '#ffb7c9']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(110, 85, s, s * 0.27, -0.3, from, to); c.stroke(); } };
  ring(PI, PI * 2); const g = c.createRadialGradient(90, 62, 6, 110, 85, 56); g.addColorStop(0, '#ffe3f1'); g.addColorStop(0.5, '#e98bd0'); g.addColorStop(1, '#8a4fc4'); c.fillStyle = g; c.beginPath(); c.arc(110, 85, 52, 0, 7); c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgb(255 255 255 / .2)'; c.lineWidth = 9; for (const y of [58, 84, 112]) { c.beginPath(); c.moveTo(48, y + 12); c.quadraticCurveTo(110, y + 16, 172, y - 18); c.stroke(); } c.restore(); ring(0, PI);
});
const basketArt = () => sprite(150, 210, (c) => { // a hot air balloon with stripes
  c.save(); c.beginPath(); c.moveTo(56, 140); c.bezierCurveTo(-20, 80, 20, 8, 75, 8); c.bezierCurveTo(130, 8, 170, 80, 94, 140); c.closePath(); c.clip(); ['#ff6f91', '#ffd76a', '#ff6f91', '#ffd76a', '#ff6f91'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.ellipse(75, 70, [72, 50, 29, 12, 4][i], 84, 0, 0, 7); c.fill(); }); const g = c.createLinearGradient(10, 0, 145, 0); g.addColorStop(0, 'rgb(255 255 255 / .3)'); g.addColorStop(0.5, 'rgb(255 255 255 / 0)'); g.addColorStop(1, 'rgb(90 20 90 / .3)'); c.fillStyle = g; c.fillRect(0, 0, 150, 150); c.restore();
  c.strokeStyle = '#7b4a2b'; c.lineWidth = 2; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(75 + d * 17, 140); c.lineTo(75 + d * 13, 166); } c.stroke(); c.fillStyle = '#b87844'; c.beginPath(); c.roundRect(59, 164, 32, 26, 7); c.fill(); c.fillStyle = '#8a5530'; c.fillRect(59, 170, 32, 4);
});

// `tell(name, value)` passes on what happened, for the sounds and the numbers at the top.
export function jump({ tell = () => {}, best = 0, still = false } = {}) {
  const h = hero(SIZE); const dust = sparks(); const [gold, pink] = [goldStar(), pinkHeart()];
  const snacks = SNACKS.map(picture); const storm = stormArt();
  const gifts = { shield: disc(58, shieldArt), magnet: disc(58, magnetArt), balloons: disc(58, (c) => { c.translate(0, -5); bunch(c, 6.6); }) };
  const big = sprite(120, 150, (c) => { c.translate(60, 52); bunch(c, 27); });
  const far = [moonArt(), basketArt(), planetArt()];
  const art = new Map(); // the clouds take the colour of the sky they are in
  const cloudArt = (kind, zone, n) => { const key = `${kind}${kind === 'hop' || kind === 'puff' || kind === 'help' ? '' : zone}${n}`; if (!art.has(key)) { const shade = SKIES[zone][3]; art.set(key, kind === 'hop' ? cloud(100, '#ff8fb5', { top: '#ffe3ee', face: true }) : kind === 'puff' ? cloud(92, '#c9d6ff', { top: '#f3f6ff' }) : kind === 'help' ? cloud(126, '#ffd17a', { top: '#fffaf0', face: true }) : kind === 'land' ? cloud(250, shade) : cloud(104, shade, { face: n === 1 })); } return art.get(key); };
  const back = cloud(150, '#cdb8f2');
  const lights = Array.from({ length: 80 }, () => [random(), random() * 1200, 0.6 + random() * 1.6, random() * 6]);
  const drift = Array.from({ length: 9 }, (_, i) => [random() * 1.4, i * 150 + random() * 80, 0.5 + random() * 0.5, 5 + random() * 8]);
  const words = []; const say = (text, x, y, size = 17, color = '#fff') => words.push({ text, x: clamp(x, 40, W - 40), y, size, color, t: 0 });
  let banner = null; const shout = (text) => { banner = { text, t: 0 }; };

  let [H, wide, view, moved, over, held, beaten, shown, blowing] = [640, W, null, 0, 0, null, false, '', 0]; let lastSaid = -1;
  const seen = new Set();
  const boom = (x, y, n, more) => dust.add(x, -y, n, more);
  const HAPPENED = {
    hop(x, y, n) { tell('hop', n); h.c.push('sy', -3.2).push('sx', 2).push('belly', 1.2); boom(x, y, 6, { colors: ['#fff', '#e6dcff'], speed: 80, life: 0.6, up: 20 }); },
    spring(x, y) { tell('spring'); h.c.push('sy', -4).push('sx', 2.6).push('belly', 1.4); boom(x, y, 14, { colors: ['#ff8fb5', '#fff'], speed: 150, life: 0.6, up: 20, kind: 'heart' }); },
    star(x, y, n, chain) { tell('star', chain); boom(x, y, 9, { kind: 'star', speed: 120, size: 4 }); if (chain > 2 && world.t - lastSaid > 0.35) { lastSaid = world.t; say(`+${n}`, x, y + 12, 13 + min(7, chain), '#ffe28a'); } },
    stomp(x, y, n) { tell('stomp'); say(`+${n}`, x, y + 24, 22, '#ffe28a'); boom(x, y, 18, { kind: 'star', speed: 200, size: 5 }); },
    ouch(x, y, left, why) { tell(why === 'storm' ? 'zap' : 'ouch'); tell('lives', left); boom(x, y, 16, { colors: ['#ff5d95', '#fff'], speed: 190, kind: 'heart' }); },
    fall(x, y, left) { tell('fall'); tell('lives', left); },
    over() { tell('over'); },
    pop(x, y) { tell('pop'); boom(x, y, 22, { colors: ['#bfe6ff', '#fff'], speed: 200, life: 0.6 }); },
    heart(x, y, extra) { tell('heart'); tell('lives', world.lives); if (extra) say(`+${extra}`, x, y + 14, 22, '#ffc1d6'); boom(x, y, 16, { colors: ['#ff5d95', '#ffb3cf'], kind: 'heart', speed: 150 }); },
    gift(x, y, kind) { tell(kind === 'balloons' ? 'fly' : 'gift'); shout(WORDS[kind]); boom(x, y, 22, { kind: 'star', colors: ['#fff', '#ffd76a', '#ff9ec4', '#8fdcff'], speed: 220 }); },
    letgo(x, y) { tell('pop'); boom(x, y + 100, 20, { colors: ['#ff5d95', '#ffc02e', '#4fb8f0'], speed: 210 }); },
    rain() { tell('rain'); shout('Star rain!'); },
  };
  const start = () => skyworld({ view: H, on: (name, ...more) => { if (view) HAPPENED[name]?.(...more); } });
  let world = start();

  function pose(dt) {
    const { me } = world;
    if (world.mode === 'over' || me.mode === 'float') h.do('float');
    else if (me.fly || me.vy > 60) h.aim(me.fly ? 'fly' : 'rise', { lx: -0.95, ly: -0.2, rx: 0.98, ry: -0.2, mo: me.fly ? 1 : 0.8, dy: -0.6, f1y: 0.04, f2y: 0.04, f1r: 0.4, f2r: -0.4, still: 0 });
    else h.aim('fall', { lx: -1.05, ly: 0.12, rx: 1.08, ry: 0.12, mo: 0.45, mr: 0.4, dy: 0.7, bl: 0.05, br: 0.05, f1x: -0.06, f2x: 0.06, f1y: 0.1, f2y: 0.1, still: 0 });
    h.c.vx = me.vx / 60;
    if (world.wind && me.mode !== 'float') { if (!blowing) { tell('wind'); if (!seen.has('wind')) shout('Windy!'); seen.add('wind'); } blowing = 1; } else blowing = max(0, blowing - dt);
    const points = String(world.points); if (points !== shown) { shown = points; tell('points', world.points); }
    if (best && !beaten && world.points > best) { beaten = true; tell('record'); shout('New record!'); boom(me.x, me.y + 60, 50, { kind: 'star', colors: ['#fff', '#ffd76a', '#ff9ec4', '#8fdcff'], speed: 330, life: 1.6, up: 80, size: 7 }); }
  }

  // ---------- one picture ----------
  function sky(ctx, cam, t) {
    const z = max(0, cam + H * 0.4) / ZONE; const n = Math.floor(z); const k = clamp((z - n - 0.6) / 0.4, 0, 1);
    const [a, b] = [SKIES[n % SKIES.length], SKIES[(n + 1) % SKIES.length]];
    const g = ctx.createLinearGradient(0, 0, 0, H * 1.05); g.addColorStop(0, rgb(a[0], b[0], k)); g.addColorStop(0.55, rgb(a[1], b[1], k)); g.addColorStop(1, rgb(a[2], b[2], k)); ctx.fillStyle = g; ctx.fillRect(0, 0, wide, H);
    const bright = mix(a[4], b[4], k); ctx.fillStyle = '#fff';
    if (bright > 0.02) for (const [x, y, s, p] of lights) { const yy = (y + cam * 0.12) % 1200; if (yy > H) continue; ctx.globalAlpha = bright * (0.55 + 0.45 * sin(t * 1.4 + p)); ctx.beginPath(); ctx.arc(x * wide, yy, s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // The moon, a hot air balloon and a planet pass by, one in each sky
    for (const i of [n - 1, n, n + 1]) { if (i < 0) continue; const y = H / 2 - ((i + 0.62) * ZONE - cam - H / 2) * 0.3; if (y < -130 || y > H + 130) continue; const side = i % 2 ? 0.2 : 0.8; far[i % 3].put(ctx, wide * side + sin(t * 0.4 + i) * 8, y, 0.8); }
    for (const [x, y, s, v] of drift) { const yy = (y + cam * 0.3) % 1350 - 80; if (yy > H + 80) continue; ctx.globalAlpha = 0.26; back.put(ctx, (x * (wide + 200) + t * v) % (wide + 200) - 100, yy, s * 1.3); } ctx.globalAlpha = 1;
    // Green lights in the sixth sky
    const green = clamp(1 - abs(z - 5.5) * 1.6, 0, 1); if (green) for (let i = 0; i < 3; i += 1) { ctx.globalAlpha = green * 0.2; ctx.fillStyle = ['#7dffb8', '#7ae9ff', '#c79bff'][i]; ctx.beginPath(); const y = H * (0.2 + i * 0.13); ctx.moveTo(0, y); for (let x = 0; x <= wide + 20; x += 20) ctx.lineTo(x, y + sin(x / 90 + t * 0.5 + i) * 26); for (let x = wide + 20; x >= 0; x -= 20) ctx.lineTo(x, y + 70 + sin(x / 70 + t * 0.4 + i * 2) * 30); ctx.fill(); } ctx.globalAlpha = 1;
  }
  function text(ctx, s, x, y, size, color) { ctx.font = `700 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.26; ctx.strokeStyle = 'rgb(38 16 84 / .75)'; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); }
  function draw(ctx, dt) {
    const w = world; const { me, cam, t } = w; const side = (wide - W) / 2;
    sky(ctx, cam, t);
    const shake = still ? 0 : w.shake * 7;
    ctx.save(); ctx.translate(side + sin(t * 70) * shake, H + cam + cos(t * 61) * shake * 0.6);
    if (cam < 500) for (const [i, c] of HILLS.entries()) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-side - 20, 400); for (let x = -side - 20; x <= wide + 30; x += 12) ctx.lineTo(x, -cam * (i ? 0.1 : 0.25) - 50 + i * 40 + sin(x / 70 + i * 2) * 22 + sin(x / 31 + i) * 6); ctx.lineTo(wide + 30, 400); ctx.fill(); }
    if (blowing) { const v = w.wind || 60; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (let i = 0; i < 12; i += 1) { const x = (((i * 97 + t * v * 6) % (wide + 160)) + wide + 160) % (wide + 160) - side - 80; const y = -cam - ((i * 173) % H) + sin(t * 2 + i) * 6; ctx.globalAlpha = blowing * 0.4; ctx.beginPath(); ctx.moveTo(x - 32, y); ctx.quadraticCurveTo(x, y - 7, x + 32, y); ctx.stroke(); } ctx.globalAlpha = 1; }
    for (const c of w.clouds) {
      if (c.y > cam + H + 90 || (!view && c.kind !== 'land')) continue;
      const soft = c.t < 0.5 ? sin(c.t * 22) * (0.5 - c.t) * 14 : 0; const zone = Math.floor(max(0, c.y) / ZONE + 0.2) % SKIES.length;
      const fade = c.kind === 'help' ? clamp((1 - c.gone) * 4, 0, 1) : c.gone ? clamp(1 - c.gone * 3, 0, 1) + clamp((c.gone - 4.4) * 1.7, 0, 1) : 1; ctx.globalAlpha = clamp(fade, 0, 1);
      const s = cloudArt(c.kind, zone, c.kind === 'soft' ? c.art : 0);
      if (c.kind === 'land') for (const d of [-150, 150, 0]) s.put(ctx, 180 + d, 42 + soft * 0.4, 1.15, 0.9);
      else { const k = c.w / (c.kind === 'help' ? 122 : 90); const y = -c.y + s.h * k * 0.27 + soft + sin(t * 1.3 + c.seed) * 1.5; s.put(ctx, w.xOf(c), y, k * (1 + (1 - fade) * 0.25), k * (1 - soft * 0.012));
        // A cloud that goes away has a dotted edge, so nobody is surprised
        if (c.kind === 'puff') { ctx.strokeStyle = '#8fa6f2'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(w.xOf(c), y + 2, c.w * 0.4, 11, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } }
      ctx.globalAlpha = 1;
    }
    if (view) for (const x of w.things) {
      if (x.y > cam + H + 40) continue; const y = -x.y + sin(t * 2.2 + x.seed) * 4;
      if (x.kind === 'star') { if (x.vy) { ctx.globalAlpha = 0.45; const g = ctx.createLinearGradient(0, y - 46, 0, y); g.addColorStop(0, 'rgb(255 236 160 / 0)'); g.addColorStop(1, '#ffe28a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x.x - 7, y); ctx.lineTo(x.x, y - 46); ctx.lineTo(x.x + 7, y); ctx.fill(); ctx.globalAlpha = 1; } gold.put(ctx, x.x, y, 1 + sin(t * 3 + x.seed) * 0.06); }
      else if (x.kind === 'heart') pink.put(ctx, x.x, y, 1.15 + sin(t * 5) * 0.09);
      else gifts[x.kind].put(ctx, x.x, y, 1 + sin(t * 3) * 0.05);
    }
    if (view) for (const f of w.foes) {
      if (f.y > cam + H + 60) continue;
      if (f.kind === 'storm') { storm.put(ctx, f.x + (still ? 0 : sin(t * 23) * 0.8), -f.y + 10, 1); continue; }
      const i = snacks[f.face]; if (!i.naturalWidth) continue; ctx.save(); ctx.translate(f.x, -f.y - (f.dy || 0)); ctx.rotate(f.away ? f.away * 5 : sin(t * 5 + f.seed) * 0.12);
      ctx.fillStyle = 'rgb(255 255 255 / .85)'; if (!f.away) for (const d of [-1, 1]) { ctx.save(); ctx.scale(d, 1); ctx.rotate(-0.5 + sin(t * 22) * 0.45); ctx.beginPath(); ctx.ellipse(33, -3, 17, 7.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.drawImage(i, -25, -25, 50, 50);
      // Cross eyebrows: the naughty snacks
      ctx.strokeStyle = '#3a1a2c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d * 7.5, 0, 5.4, 0, 7); ctx.fill(); ctx.fillStyle = '#3a1a2c'; ctx.beginPath(); ctx.arc(d * 6.5, 1, 2.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(d * 14, -9); ctx.lineTo(d * 4, -5); ctx.stroke(); } ctx.restore();
    }
    if (me.fly || me.magnet) { const pull = me.fly ? 1 : min(1, me.magnet); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; for (let i = 0; i < 2; i += 1) { const q = (t * 0.8 + i / 2) % 1; ctx.globalAlpha = q * 0.5 * pull; ctx.beginPath(); ctx.arc(me.x, -me.y - 36, 110 - q * 74, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (me.fly && random() < 0.7) boom(me.x + (random() - 0.5) * 30, me.y, 1, { kind: 'star', colors: ['#fff', '#ffd76a', '#ff9ec4', '#8fdcff'], speed: 40, life: 0.9 });
    if (me.fly) big.put(ctx, me.x + me.turn * 70, -me.y - 128, 0.95);
    dust.draw(ctx, dt);
    ctx.globalAlpha = me.safe && !me.fly && w.mode !== 'over' ? 0.62 + 0.38 * sin(t * (still ? 5 : 16)) : 1; h.draw(ctx, me.x, -me.y + 3, dt, me.turn); ctx.globalAlpha = 1;
    if (me.shield) { const g = ctx.createRadialGradient(me.x, -me.y - 38, 30, me.x, -me.y - 38, 56); g.addColorStop(0, 'rgb(150 215 255 / .05)'); g.addColorStop(1, 'rgb(150 215 255 / .6)'); ctx.fillStyle = g; ctx.strokeStyle = 'rgb(255 255 255 / .85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(me.x, -me.y - 38, 55 + sin(t * 4), 0, 7); ctx.fill(); ctx.stroke(); }
    for (let i = words.length - 1; i >= 0; i -= 1) { const p = words[i]; p.t += dt; if (p.t > 0.9) { words.splice(i, 1); continue; } ctx.globalAlpha = min(1, (0.9 - p.t) * 3); text(ctx, p.text, p.x, -p.y - p.t * 46, p.size, p.color); } ctx.globalAlpha = 1;
    ctx.restore();
    if (banner) { banner.t += dt; if (banner.t > 1.7) banner = null; else { const k = min(1, banner.t * 6); ctx.globalAlpha = min(1, (1.7 - banner.t) * 4); text(ctx, banner.text, wide / 2, H * 0.27, 30 * (0.7 + 0.3 * k), '#fff'); ctx.globalAlpha = 1; } }
    // The first time a finger shows what to do
    if (view && !best && moved < 0.6 && t > 0.5 && t < 9) { const x = wide / 2 + sin(t * 2.4) * 62; const y = H - 74; ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgb(255 255 255 / .5)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wide / 2 - 78, y); ctx.lineTo(wide / 2 + 78, y); for (const d of [-1, 1]) { ctx.moveTo(wide / 2 + d * 66, y - 11); ctx.lineTo(wide / 2 + d * 79, y); ctx.lineTo(wide / 2 + d * 66, y + 11); } ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill(); ctx.fillStyle = 'rgb(255 255 255 / .3)'; ctx.beginPath(); ctx.arc(x, y, 27, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }

  const game = {
    get world() { return world; }, get hard() { return hardAt(world.high); }, get playing() { return view === 'play' && world.mode === 'play'; },
    paused: false,
    start(record) { best = record; beaten = false; moved = 0; over = 0; lastSaid = -1; blowing = 0; shown = ''; banner = null; held = null; words.length = 0; seen.clear(); game.paused = false; view = 'play'; world = start(); tell('lives', world.lives); },
    size(w, hh) { const k = min(w / W, 1.35, hh / 560); H = hh / k; wide = w / k; world.view = H; if (!view) world = start(); return k; },
    down(x) { held = x; }, up() { held = null; },
    move(x) { if (held === null || !game.playing || game.paused) return; const d = (x - held) * 1.45; held = x; moved += abs(d) / 200; world.aim(world.me.aim + d); },
    keys: new Set(),
    key(name, on) { const d = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }[name]; if (!d || !game.playing) return false; if (on) { game.keys.add(d); moved += 0.1; } else game.keys.delete(d); world.steer(game.keys.has(d) ? d : game.keys.has(-d) ? -d : 0); return true; },
    hide() { if (game.playing && !game.paused) tell('hide'); },
    draw(ctx, dt) {
      if (!game.paused) {
        if (view) for (let n = 0; n < 2; n += 1) world.step(dt / 2 || 1e-4); else world.idle(dt);
        if (view) pose(dt); else { h.aim(world.me.vy > 60 ? 'rise' : 'fall', { lx: -0.95, ly: -0.2, rx: 0.98, ry: -0.2, mo: 0.8, dy: -0.4, still: 0 }); }
        if (world.mode === 'over' && view === 'play') { over += dt; if (over > 1.1) { view = 'done'; tell('done', world); } }
      }
      draw(ctx, game.paused ? 0 : dt);
    },
  };
  return game;
}

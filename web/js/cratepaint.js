// Draws the bazaar: the sky, the old town, the stalls, the crates, the naughty ones and Chintu.
import { sin, cos, min, max, abs, PI, clamp, random, sprite, sparks, star, heart, goldStar, cloud, hero } from './gamestage.js';
import { ACTS } from './chintu.js';

const FOOD = { mango: '1f96d', melon: '1f349', apple: '1f34e', orange: '1f34a', burger: '1f354', cola: '1f964', fries: '1f35f', pizza: '1f355', donut: '1f369', crown: '1f451', balloon: '1f388', carrot: '1f955', brinjal: '1f346', tomato: '1f345', corn: '1f33d' };
const pics = {};
export const loadFood = () => Promise.all(Object.entries(FOOD).map(([n, file]) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `img/e/${file}.webp`; pics[n] = i; })));
const rnd = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const oval = (c, x, y, a, b, turn = 0) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); };
const box = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const picture = (c, name, x, y, w, turn = 0, sx = 1, sy = 1) => { const i = pics[name]; if (!i?.width) return; c.save(); c.translate(x, y); if (turn) c.rotate(turn); const h = w * (i.height / i.width); c.drawImage(i, (-w * sx) / 2, (-h * sy) / 2, w * sx, h * sy); c.restore(); };

// ---------- morning, evening, night ----------
const TIMES = [
  { sky: ['#1fa9d6', '#86e0ea', '#fff0bf'], sun: '#fffbe6', glow: '255 246 190', far: '#8fd6d8', walls: ['#ffa28a', '#ffc766', '#7accba', '#f795b8', '#ffdca4', '#8fb8ee'], trim: '#fff6e2', window: '#7a4a5c', haze: 'rgb(170 232 232 / .34)', road: ['#f0b46c', '#d98f4c'], tile: '#c97b3c', curb: ['#fff3d8', '#e8c48f'], cloud: '#bfe6ee' },
  { sky: ['#4b2380', '#e0507c', '#ffb861'], sun: '#fff0b8', glow: '255 214 130', far: '#a93f82', walls: ['#d4506e', '#ee8c4b', '#99499b', '#e06a88', '#f3a85c', '#7a4bb0'], trim: '#ffe0b5', window: '#ffd976', haze: 'rgb(226 92 124 / .26)', road: ['#a8508c', '#6d2f74'], tile: '#8b3d7c', curb: ['#ffd9b0', '#c97a86'], cloud: '#f58a9a' },
  { sky: ['#0c1140', '#2a2f80', '#6d4aa0'], sun: '#fff7d6', glow: '190 190 255', far: '#2b2d74', walls: ['#3f4299', '#57439d', '#2f6096', '#70489b', '#4854a6', '#3a3a86'], trim: '#8c86dc', window: '#ffd569', haze: 'rgb(32 34 104 / .34)', road: ['#4b4796', '#262558'], tile: '#3a3880', curb: ['#b9b2f5', '#6a63b8'], cloud: '#4a4fa8', night: true },
];
const CLOTH = [['#ff4f6d', '#c22349'], ['#1fae8f', '#0c7562'], ['#ff9a1f', '#c8650a'], ['#6a5bff', '#3f31bd'], ['#e6399b', '#a11567']];

// The old town far behind: round roofs and thin towers in one colour
function skyline(p) {
  return sprite(900, 300, (c) => { c.fillStyle = p.far; const dome = (x, r, y) => { c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.25, y - r * 0.9, x - r * 0.3, y - r * 1.15, x, y - r * 1.65); c.bezierCurveTo(x + r * 0.3, y - r * 1.15, x + r * 1.25, y - r * 0.9, x + r, y); c.fill(); c.fillRect(x - 1.5, y - r * 1.65 - 16, 3, 18); };
    const tower = (x, h, w = 26) => { c.fillRect(x - w / 2, 300 - h, w, h); c.fillRect(x - w / 2 - 5, 300 - h, w + 10, 7); c.fillRect(x - w / 2 - 4, 300 - h * 0.6, w + 8, 5); dome(x, w / 2 + 1, 300 - h); };
    c.fillRect(0, 210, 900, 90); tower(70, 180); tower(300, 180); c.fillRect(100, 170, 170, 130); dome(185, 52, 172); dome(122, 18, 172); dome(248, 18, 172); c.fillRect(380, 190, 150, 110); for (const x of [400, 455, 510]) dome(x, 20, 192); tower(610, 225, 30); c.fillRect(660, 180, 150, 120); dome(735, 40, 182); dome(682, 15, 182); dome(788, 15, 182); tower(860, 150, 22);
  });
}
// A row of old houses with arches and balconies
const TOWN = 1180; const TALL = 520;
function town(p, seed) {
  return sprite(TOWN, TALL, (c) => { const r = rnd(seed); let x = 0; let n = floorOf(r() * 6);
    while (x < TOWN - 1) { let w = 118 + r() * 70; if (TOWN - x - w < 110) w = TOWN - x; const h = 270 + r() * 170; const y = TALL - h; const wall = p.walls[n++ % p.walls.length];
      if (r() < 0.45) { c.fillStyle = wall; const q = w * 0.22; c.fillRect(x + w / 2 - q, y - 26, q * 2, 26); c.beginPath(); c.moveTo(x + w / 2 - q - 4, y - 24); c.bezierCurveTo(x + w / 2 - q, y - 62, x + w / 2 - 8, y - 58, x + w / 2, y - 78); c.bezierCurveTo(x + w / 2 + 8, y - 58, x + w / 2 + q, y - 62, x + w / 2 + q + 4, y - 24); c.fill(); arch(c, x + w / 2 - 8, y - 22, 16, 22, p.window); }
      else { c.fillStyle = wall; for (let i = x + 4; i < x + w - 10; i += 19) { c.beginPath(); c.roundRect(i, y - 12, 12, 16, [6, 6, 0, 0]); c.fill(); } }
      const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgb(255 255 255 / .16)'); g.addColorStop(1, 'rgb(60 10 60 / .12)'); c.fillStyle = wall; c.fillRect(x, y, w, h); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = p.trim; c.fillRect(x, y, w, 7);
      const cols = w > 150 ? 3 : 2; const step = w / cols; for (let k = 0; y + 34 + k * 88 < TALL - 60; k += 1) { const wy = y + 30 + k * 88; for (let i = 0; i < cols; i += 1) { const wx = x + step * (i + 0.5); const lit = p.night ? r() < 0.62 : true; c.fillStyle = p.trim; arch(c, wx - 17, wy - 5, 34, 55, p.trim); arch(c, wx - 12, wy, 24, 48, lit ? p.window : '#23235e'); if (!p.night && r() < 0.5) { c.fillStyle = CLOTH[floorOf(r() * 5)][0]; c.globalAlpha = 0.75; c.fillRect(wx - 12, wy + 26, 24, 22); c.globalAlpha = 1; } }
        if (r() < 0.55) { c.fillStyle = p.trim; c.fillRect(x + 10, wy + 47, w - 20, 5); for (let i = x + 14; i < x + w - 14; i += 9) c.fillRect(i, wy + 34, 2.4, 14); c.fillRect(x + 10, wy + 32, w - 20, 3.5); } }
      x += w; }
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = p.haze; c.fillRect(0, 0, TOWN, TALL); }, 1.6);
}
const floorOf = Math.floor;
function arch(c, x, y, w, h, color) { c.fillStyle = color; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * 0.5); c.quadraticCurveTo(x + w * 0.06, y + w * 0.12, x + w / 2, y); c.quadraticCurveTo(x + w * 0.94, y + w * 0.12, x + w, y + w * 0.5); c.lineTo(x + w, y + h); c.fill(); }

// ---------- a stall: its roof is a floor to stand on ----------
const STALL = 128;
function stall(wide, look) {
  const [a, b] = CLOTH[look]; const goods = [['tomato', 'carrot'], ['mango', 'brinjal'], ['corn', 'tomato'], ['orange', 'apple'], ['brinjal', 'corn']][look];
  return sprite(wide + 40, STALL + 14, (c) => { c.translate(20, 10); const w = wide;
    c.fillStyle = 'rgb(50 20 50 / .28)'; c.fillRect(12, 26, w - 24, STALL - 26);
    for (const x of [8, w - 16]) { box(c, x, 14, 8, STALL - 12, 3, '#8a4b2a'); c.fillStyle = 'rgb(255 255 255 / .22)'; c.fillRect(x + 1.5, 16, 2, STALL - 18); }
    for (const [row, y] of [[0, 84], [1, 72]]) { const step = 25; const n = floorOf((w - 40 - row * step) / step); for (let i = 0; i < n; i += 1) picture(c, goods[(i < n / 2 ? 0 : 1)], 20 + row * step / 2 + (w - 40 - n * step) / 2 + i * step + step / 2 - row * step / 2, y + (row ? -2 : 0), 30, (i % 3 - 1) * 0.2); }
    box(c, 2, 92, w - 4, STALL - 90, 5, '#b8683a'); for (let y = 95; y < STALL - 4; y += 12) box(c, 5, y, w - 10, 9.5, 3, y % 24 > 11 ? '#d2824a' : '#c77641'); c.fillStyle = 'rgb(255 240 210 / .5)'; c.fillRect(5, 95, w - 10, 2);
    // striped cloth with a wavy edge
    const n = Math.round(w / 24); const s = (w + 24) / n; for (let i = 0; i < n; i += 1) { const x = -12 + i * s; const x0 = 0 + (w / n) * i; c.fillStyle = i % 2 ? '#fff6e6' : a; c.beginPath(); c.moveTo(x0, 6); c.lineTo(x0 + w / n + 0.6, 6); c.lineTo(x + s + 0.6, 38); c.lineTo(x, 38); c.fill(); c.fillStyle = i % 2 ? '#e9d8c2' : b; c.beginPath(); c.arc(x + s / 2, 37.5, s / 2, 0, PI); c.fill(); c.fillStyle = i % 2 ? '#fff6e6' : a; c.beginPath(); c.arc(x + s / 2, 35.5, s / 2, 0, PI); c.fill(); }
    box(c, -8, 0, w + 16, 11, 5, '#7c3f22'); box(c, -8, 0, w + 16, 6.5, 3.5, '#e0955a'); // the beam he stands on
  });
}
function plank(wide, look) { const [a, b] = CLOTH[look]; return sprite(wide + 30, 60, (c) => { c.translate(15, 6); const w = wide; for (let i = 0, n = Math.round(w / 21); i < n; i += 1) { const s = w / n; c.fillStyle = [a, '#ffd34d', '#fff6e6', b][i % 4]; c.beginPath(); c.moveTo(i * s + 1, 12); c.lineTo(i * s + s - 1, 12); c.lineTo(i * s + s / 2, 34); c.fill(); } box(c, -5, 0, w + 10, 15, 5, '#7c3f22'); box(c, -5, 0, w + 10, 9, 4.5, '#e0955a'); c.fillStyle = 'rgb(255 255 255 / .35)'; c.fillRect(2, 1.6, w - 4, 1.8); }); }

// ---------- crates ----------
const WOOD = { apple: ['#e79a55', '#c97538', '#8f4a1e', '#e23b4e'], orange: ['#f0ae5a', '#d5843a', '#9a531c', '#ff8a1f'], melon: ['#a9cf72', '#7daa4c', '#47702a', '#2f9e58'], gift: ['#ffd65a', '#f3ae28', '#b8730c', '#e6399b'] };
function crateSprite(kind) {
  const [a, b, d, tag] = WOOD[kind]; return sprite(64, 72, (c) => { c.translate(6, 22); const w = 52; const h = 44;
    if (kind === 'gift') { for (const g of [-1, 1]) { c.strokeStyle = tag; c.lineWidth = 6; c.beginPath(); c.ellipse(w / 2 + g * 9, -5, 9, 6, g * 0.5, 0, 7); c.stroke(); } } else { const n = kind === 'melon' ? [[26, 0, 44]] : [[13, 1, 25], [39, 1, 25], [26, -5, 26]]; for (const [x, y, s] of n) picture(c, kind, x, y, s); }
    box(c, 0, 0, w, h, 6, d); for (let i = 0; i < 3; i += 1) { box(c, 2, 2 + i * 13.6, w - 4, 12, 2.5, i % 2 ? b : a); c.fillStyle = 'rgb(255 255 255 / .28)'; c.fillRect(4, 3.4 + i * 13.6, w - 8, 1.8); }
    for (const x of [1, w - 10]) { box(c, x, 0, 9, h, 3, d); box(c, x + 1.3, 1.3, 6.4, h - 2.6, 2.5, a); for (const y of [7, 22, 37]) { c.fillStyle = d; oval(c, x + 4.5, y, 1.5, 1.5); c.fill(); } }
    if (kind === 'gift') { c.fillStyle = tag; c.fillRect(w / 2 - 4.5, 0, 9, h); star(c, w / 2, h / 2, 7.5, 0, '#fff'); } else { c.fillStyle = '#fff6e6'; oval(c, w / 2, h / 2, 11, 11); c.fill(); if (kind === 'apple') heart(c, w / 2, h / 2 + 0.5, 6, tag); else if (kind === 'orange') { c.fillStyle = tag; for (const [x, y] of [[-4.5, 3], [4.5, 3], [0, -4]]) { oval(c, w / 2 + x, h / 2 + y, 3.7, 3.7); c.fill(); } } else { c.fillStyle = tag; oval(c, w / 2, h / 2, 7.5, 7.5); c.fill(); c.strokeStyle = '#bfe88a'; c.lineWidth = 2; for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(w / 2 + x, h / 2 - 6); c.quadraticCurveTo(w / 2 + x * 1.7, h / 2, w / 2 + x, h / 2 + 6); c.stroke(); } } }
  });
}

// ---------- faces and feet of the naughty ones ----------
function mood(c, x, y, s, t, { ink = '#3b1220', shut = false, dizzy = false, look = -1 } = {}) {
  for (const d of [-1, 1]) {
    const ex = x + d * s * 0.27; if (dizzy) { c.strokeStyle = ink; c.lineWidth = s * 0.08; c.beginPath(); for (let i = 0; i < 26; i += 1) { const a = i * 0.55 + t * 7; c.lineTo(ex + cos(a) * i * s * 0.0088, y + sin(a) * i * s * 0.0088); } c.stroke(); continue; }
    if (shut) { c.strokeStyle = ink; c.lineWidth = s * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(ex, y - s * 0.04, s * 0.13, 0.2, PI - 0.2); c.stroke(); continue; }
    c.fillStyle = '#fff'; oval(c, ex, y, s * 0.21, s * 0.25); c.fill(); c.fillStyle = ink; oval(c, ex + look * s * 0.07, y + s * 0.03, s * 0.11, s * 0.14); c.fill(); c.fillStyle = '#fff'; oval(c, ex + look * s * 0.1, y - s * 0.03, s * 0.04, s * 0.05); c.fill();
    c.strokeStyle = ink; c.lineWidth = s * 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + d * s * 0.1, y - s * 0.2); c.lineTo(x + d * s * 0.5, y - s * 0.4); c.stroke();
  }
  const o = 0.5 + 0.5 * sin(t * 5); c.fillStyle = ink; c.beginPath(); c.moveTo(x - s * 0.2, y + s * 0.36); c.quadraticCurveTo(x, y + s * 0.3, x + s * 0.2, y + s * 0.36); c.quadraticCurveTo(x, y + s * (0.5 + o * 0.16), x - s * 0.2, y + s * 0.36); c.fill();
}
const feet = (c, t, color, wide = 11) => { for (const d of [-1, 1]) { const q = sin(t * 11 + (d > 0 ? PI : 0)); c.fillStyle = color; oval(c, d * wide + q * 3, -4 - max(0, q) * 5, 10, 6); c.fill(); } };
const LOOKS = { burger: ['#6b2f1f', -33, 66, -39, 30, -4], cola: ['#8f1230', -36, 76, -27, 25, -3], fries: ['#8a1050', -32, 62, -20, 28, -2], donut: ['#7a2f55', -30, 60, -30, 27, 0], pizza: ['#8a3a10', -32, 64, -36, 26, 2] };
function naughty(c, f, t, still = false) {
  const [shoe, y, w, my, ms, mx] = LOOKS[f.k]; const dz = f.dizzy > 0; const look = f.dir || -1; if (f.k === 'donut' && !dz) { const fl = sin(t * 26) * 0.5; c.fillStyle = 'rgb(255 255 255 / .85)'; for (const d of [-1, 1]) { oval(c, d * 30, -38, 17, 9, d * (-0.5 + fl)); c.fill(); } } else if (!f.up) feet(c, still || dz || f.k === 'fries' ? 0 : t * (f.k === 'pizza' && f.rush ? 2.4 : 1), shoe);
  let sx = 1; let sy = 1; let turn = 0; if (dz) { sy = 0.72; sx = 1.12; turn = sin(t * 5) * 0.08; } else if (f.k === 'burger') { turn = sin(t * 11) * 0.05; sy = 1 + sin(t * 22) * 0.02; } else if (f.k === 'cola') sy = f.up ? 1.06 : 0.94 - max(0, 0.18 - f.wait) * 0.7; else if (f.k === 'fries') { const q = max(0, 0.45 - f.wait) / 0.45; sy = 1 - q * 0.16; sx = 1 + q * 0.12; } else if (f.k === 'pizza') turn = f.rush > 0.01 ? sin(t * 50) * 0.08 : f.rush ? f.dir * 0.25 : sin(t * 4) * 0.05;
  c.rotate(turn); picture(c, f.k, 0, y * sy, w, 0, sx, sy); mood(c, mx, my * sy, ms, t, { dizzy: dz, look });
  if (dz) for (let i = 0; i < 3; i += 1) { const a = t * 5 + i * 2.1; star(c, cos(a) * 26, -62 + sin(a) * 7, 5, a, '#ffd34d'); }
}

export function painter() {
  const cache = {}; const get = (key, make) => (cache[key] ||= make()); let W = 430; let H = 800; let k = 1; let base = 200; let camY = 0; let shake = 0; let t = 0; let place = 0; let blend = 1; let old = 0;
  const sp = sparks(); const words = []; const away = []; const me = hero(92); const baby = hero(46); baby.c.kind = 'baby'; const sad = hero(46); sad.c.kind = 'baby'; const flying = [];
  const gold = goldStar(); const crates = Object.fromEntries(Object.keys(WOOD).map((n) => [n, crateSprite(n)])); const crown = 'crown';
  const glow = sprite(120, 120, (c) => { const g = c.createRadialGradient(60, 60, 4, 60, 60, 60); g.addColorStop(0, 'rgb(255 236 150 / .8)'); g.addColorStop(1, 'rgb(255 236 150 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 120, 120); });
  const carry = ([p, m = {}]) => [{ ...p, front: false, still: 0 }, { ...m, act: (a, s, q) => { m.act?.(a, s, q); a.lx = -0.72; a.ly = -0.5; a.rx = 0.8; a.ry = -0.5; a.lt = a.rt = 0; } }];
  const clouds = [0, 1, 2].map((i) => TIMES.map((p) => () => get(`cloud${i}${p.cloud}`, () => cloud([120, 84, 150][i], p.cloud))));
  const word = (x, y, text, color = '#fff', size = 22) => { if (words.length > 8) words.shift(); words.push({ x, y, text, color, size, t: 0 }); };

  function backdrop(c, p, cam, wide) {
    const ground = H - base; const g = c.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, p.sky[0]); g.addColorStop(0.55, p.sky[1]); g.addColorStop(1, p.sky[2]); c.fillStyle = g; c.fillRect(0, 0, wide, H);
    const sx = wide * 0.74; const sy = max(96, ground - (H > 700 ? 455 : 300)); const r = c.createRadialGradient(sx, sy, 10, sx, sy, 260); r.addColorStop(0, `rgb(${p.glow} / .75)`); r.addColorStop(1, `rgb(${p.glow} / 0)`); c.fillStyle = r; c.fillRect(0, 0, wide, ground);
    c.fillStyle = p.sun; oval(c, sx, sy, 38, 38); c.fill(); if (p.night) { c.fillStyle = '#e9ddb4'; for (const [x, y, q] of [[-12, -8, 8], [10, 6, 10], [-6, 16, 5]]) { oval(c, sx + x, sy + y, q, q); c.fill(); } const s = rnd(5); c.fillStyle = '#fff'; for (let i = 0; i < 46; i += 1) { const [x, y, q] = [s() * wide, s() * ground * 0.7, s()]; c.globalAlpha = 0.35 + 0.5 * abs(sin(t * (0.6 + q) + i)); oval(c, x, y, 1 + q, 1 + q); c.fill(); } c.globalAlpha = 1; }
    for (let i = 0; i < 5; i += 1) { const span = wide + 260; const x = (((i * 197 + 40 - cam * 0.05 - t * (4 + i)) % span) + span) % span - 130; const n = TIMES.indexOf(p); c.globalAlpha = p.night ? 0.5 : 0.95; clouds[i % 3][n]().put(c, x, max(120, ground - 520) + (i * 67) % 190); } c.globalAlpha = 1;
    if (!p.night) for (let i = 0; i < 3; i += 1) { const span = wide + 200; const x = (((i * 230 + 90 - cam * 0.09) % span) + span) % span - 100; const y = max(150, ground - 470) + i * 54 + sin(t * 1.1 + i) * 9; kite(c, x, y, CLOTH[(i * 2) % 5][0], sin(t * 1.4 + i) * 0.2); }
    const f = get(`far${p.far}`, () => skyline(p)); for (let x = -((cam * 0.14) % 900); x < wide; x += 900) c.drawImage(f.c, x, ground - 390 + camY * 0.6, 900, 300);
    c.fillStyle = p.far; c.fillRect(0, ground - 92 + camY * 0.6, wide, 92);
    const row = get(`town${p.far}`, () => town(p, 77)); for (let x = -((cam * 0.42) % TOWN); x < wide; x += TOWN) c.drawImage(row.c, x, ground - TALL + 30 + camY * 0.85, TOWN, TALL);
    // flags or lamps on a string
    const gap = 210; for (let i = floorOf((cam * 0.7) / gap) - 1; i * gap - cam * 0.7 < wide + gap; i += 1) { const x = i * gap - cam * 0.7; const y = ground - 335 + camY; const dip = (q) => y + 46 * 4 * q * (1 - q); c.strokeStyle = p.night ? '#1a1b52' : 'rgb(110 50 60 / .75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + gap / 2, y + 92, x + gap, y); c.stroke();
      for (let j = 0; j < 9; j += 1) { const q = (j + 0.5) / 9; const [fx, fy] = [x + gap * q, dip(q)]; const color = [CLOTH[0][0], '#ffd34d', CLOTH[1][0], '#fff6e6', CLOTH[3][0]][(j + abs(i)) % 5]; if (TIMES.indexOf(p) > 0) { if (j % 2) continue; c.globalAlpha = 0.65; glow.put(c, fx, fy + 9, 0.42); c.globalAlpha = 1; c.fillStyle = color; oval(c, fx, fy + 9, 6.5, 8); c.fill(); c.fillStyle = '#fffbe0'; oval(c, fx, fy + 10, 3, 4); c.fill(); } else { c.fillStyle = color; const m = sin(t * 3 + j) * 2.5; c.beginPath(); c.moveTo(fx - 8, fy - 1); c.lineTo(fx + 8, fy - 1); c.lineTo(fx + m, fy + 19); c.fill(); } } }
  }
  function kite(c, x, y, color, turn) { c.save(); c.translate(x, y); c.rotate(0.5 + turn); c.strokeStyle = 'rgb(255 255 255 / .7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(-26, 60, 6, 110); c.stroke(); c.fillStyle = color; c.beginPath(); c.moveTo(0, -20); c.lineTo(15, 0); c.lineTo(0, 20); c.lineTo(-15, 0); c.fill(); c.fillStyle = 'rgb(255 255 255 / .4)'; c.beginPath(); c.moveTo(0, -20); c.lineTo(15, 0); c.lineTo(0, 0); c.fill(); c.restore(); }
  function road(c, w, p, wide) {
    const y = H - base + camY; const deep = H - y; const cam = w.cam; const g = c.createLinearGradient(0, y, 0, y + 260); g.addColorStop(0, p.road[0]); g.addColorStop(1, p.road[1]);
    const cuts = w.gaps.map((q) => [q.x - cam, q.x + q.wide - cam]).filter(([a, b]) => b > -20 && a < wide + 20); const parts = []; let from = -20; for (const [a, b] of cuts) { parts.push([from, a, from > -20, true]); from = b; } parts.push([from, wide + 20, from > -20, false]);
    for (const [a, b] of cuts) { const d = c.createLinearGradient(0, y, 0, y + 170); d.addColorStop(0, '#2a1440'); d.addColorStop(1, '#0d6f8c'); c.fillStyle = d; c.fillRect(a - 2, y + 4, b - a + 4, deep + 4); c.fillStyle = 'rgb(110 226 240 / .75)'; c.beginPath(); c.moveTo(a, y + 74); for (let x = a; x <= b; x += 8) c.lineTo(x, y + 72 + sin(x * 0.09 + cam * 0.09 + t * 3) * 3.5); c.lineTo(b, y + 88); c.lineTo(a, y + 88); c.fill(); }
    for (const [a, b, l, r] of parts) { if (b <= a) continue; c.save(); c.beginPath(); c.roundRect(a, y, b - a, deep + 30, [l ? 9 : 0, r ? 9 : 0, 0, 0]); c.clip(); c.fillStyle = g; c.fillRect(a, y, b - a, deep + 10);
      c.strokeStyle = p.tile; c.lineWidth = 2.5; for (let i = 0, ty = y + 26; ty < H; i += 1) { const h = 30 + i * 7; c.beginPath(); c.moveTo(a, ty); c.lineTo(b, ty); const s = 74; for (let x = -((cam + (i % 2) * s / 2) % s) - s; x < wide + s; x += s) { c.moveTo(x, ty); c.lineTo(x, ty + h); } c.globalAlpha = 0.55; c.stroke(); c.globalAlpha = 1; ty += h; }
      c.fillStyle = p.curb[1]; c.fillRect(a, y, b - a, 25); c.fillStyle = p.curb[0]; c.fillRect(a, y, b - a, 17); for (let i = floorOf(cam / 46) - 1; i * 46 - cam < wide + 46; i += 1) { c.fillStyle = CLOTH[((i % 5) + 5) % 5][0]; const x = i * 46 - cam; c.beginPath(); c.moveTo(x + 15, y + 9); c.lineTo(x + 23, y + 3.5); c.lineTo(x + 31, y + 9); c.lineTo(x + 23, y + 14.5); c.fill(); } c.restore(); }
  }
  // a crate over him: only the leaf, the eyes and the shoes are seen
  function hidden(c, x, y, m, kind) { const q = abs(m.vx) > 10 ? sin(t * 14) : 0; c.save(); c.translate(x, y); for (const d of [-1, 1]) { c.fillStyle = '#4a34e0'; oval(c, d * 14 + q * d * 3, -4 - max(0, q * d) * 4, 11, 6.5); c.fill(); } c.translate(0, -5 + abs(q) * -2); c.rotate(q * 0.03); const k2 = 1.5; c.save(); c.translate(0, -34); c.scale(k2, -k2 * 1.03); const s = crates[kind] || crates.apple; c.beginPath(); c.rect(-40, -23, 80, 50); c.clip(); c.drawImage(s.c, -32, -36 - 8, 64, 72); c.restore();
    c.fillStyle = '#5bd069'; oval(c, -5, -72, 6, 10, -0.5); c.fill(); c.fillStyle = '#35b550'; oval(c, 7, -70, 5, 10, 0.8); c.fill(); box(c, -30, -52, 60, 25, 9, '#2b1230'); const blink = t % 2.6 < 0.12; for (const d of [-1, 1]) { if (blink) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(d * 12 - 6, -39); c.lineTo(d * 12 + 6, -39); c.stroke(); } else { c.fillStyle = '#fff'; oval(c, d * 12, -39.5, 8, 9); c.fill(); c.fillStyle = '#2c1a49'; oval(c, d * 12 + m.face * 3, -39, 4.4, 5.4); c.fill(); c.fillStyle = '#fff'; oval(c, d * 12 + m.face * 3 - 1.5, -41.5, 1.6, 1.8); c.fill(); } } c.strokeStyle = '#8a72ff'; c.lineWidth = 2.6; for (const d of [-1, 1]) { oval(c, d * 12, -39.5, 10.5, 10.5); c.stroke(); } c.restore(); }
  function basket(c, x, y, tt, inside) { c.fillStyle = 'rgb(60 20 70 / .5)'; c.beginPath(); c.roundRect(x - 29, y - 60, 58, 56, [28, 28, 4, 4]); c.fill(); inside(); c.strokeStyle = '#ffd34d'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); for (const d of [-26, -13, 0, 13, 26]) { c.moveTo(x + d, y - 5); c.lineTo(x + d, y - 38); c.quadraticCurveTo(x + d * 0.9, y - 58, x, y - 66); } c.stroke(); box(c, x - 33, y - 9, 66, 9, 4, '#e08a12'); box(c, x - 33, y - 9, 66, 4.5, 2.2, '#ffd34d'); c.strokeStyle = '#e08a12'; c.lineWidth = 3.6; oval(c, x, y - 71, 6, 6); c.stroke(); }

  return {
    // gives the memory of the big pictures back when the game is closed
    letGo() { for (const x of Object.values(cache)) { const c = x.c || x; if (c.getContext) c.width = c.height = 0; } for (const x of [me.c, baby.c, sad.c]) x.canvas.width = x.canvas.height = x.mini.width = x.mini.height = 0; },
    size(w, h, pad) { const tall = h > w * 1.15; k = tall ? w / 430 : max(h / 510, w / 1080); if (!tall && w < 700) k = h / 470; W = w / k; H = h / k; base = pad / k; return [k, W]; },
    bump(n) { shake = n; }, spark: (x, y, n, o) => sp.add(x, -y, n, o), word,
    away(f, x, y) { away.push({ k: f.k, x, y, vx: f.dir * 190, vy: 430, r: 0, t: 0 }); },
    wood(x, y, kind) { sp.add(x, -y, 11, { colors: WOOD[kind]?.slice(0, 3) || ['#fff'], speed: 220, size: 7, life: 0.7, up: 90, fall: 900 }); const n = kind === 'melon' ? 'melon' : kind; if (pics[n]) for (const d of [-1, 0, 1]) away.push({ pic: n, x, y, vx: d * 110 + random() * 40, vy: 250 + random() * 120, r: 0, t: 0 }); },
    family(x, y) { for (let i = 0; i < 5; i += 1) flying.push({ x: x - 50 + i * 26, y: y + (i % 2) * 20, t: -i * 0.12, s: i }); },
    fresh() { words.length = away.length = flying.length = 0; camY = 0; shake = 0; place = old = 0; blend = 1; },
    draw(c, w, dt) {
      t += dt; const m = w.me; const wide = W; if (w.place % 3 !== place) { old = place; place = w.place % 3; blend = 0; } blend = min(1, blend + dt / 1.6);
      const above = H - base; const goal = max(0, m.y + 190 - above); camY += ((m.y > 90 ? goal : 0) - camY) * min(1, dt * 5); shake = max(0, shake - dt * 26);
      const p = TIMES[place]; c.save(); if (shake) c.translate(sin(t * 70) * shake * 0.5, cos(t * 83) * shake * 0.5);
      if (blend < 1) { backdrop(c, TIMES[old], w.cam, wide); c.globalAlpha = blend; c.save(); /* the new time fades in */ const keep = c.globalAlpha; const paintNew = get('mix', () => document.createElement('canvas')); const f = c.getTransform().a; if (paintNew.width !== Math.ceil(W * f) || paintNew.height !== Math.ceil(H * f)) { paintNew.width = Math.ceil(W * f); paintNew.height = Math.ceil(H * f); } const n = paintNew.getContext('2d'); n.setTransform(f, 0, 0, f, 0, 0); backdrop(n, p, w.cam, wide); road(n, w, p, wide); road(c, w, TIMES[old], wide); c.globalAlpha = keep; c.drawImage(paintNew, 0, 0, W, H); c.restore(); c.globalAlpha = 1; } else { backdrop(c, p, w.cam, wide); road(c, w, p, wide); }
      const X = (x) => x - w.cam; const Y = (y) => H - base + camY - y; const seen = (o, r = 60) => o.x - w.cam > -r && o.x - w.cam < wide + r; const shade = (x, y, a) => { c.fillStyle = 'rgb(50 20 50 / .24)'; oval(c, x, y + 2, a, a * 0.18); c.fill(); };
      for (const o of w.stalls) { if (o.x + o.wide < w.cam - 40 || o.x > w.cam + wide + 40) continue; const q = Math.round(o.wide / 12) * 12; if (o.y === STALL) { shade(X(o.x + o.wide / 2), Y(0), o.wide / 2); const s = get(`stall${q}${o.look}`, () => stall(q, o.look)); c.drawImage(s.c, X(o.x) - 20, Y(o.y) - 10, o.wide + 40, s.h); } else { c.strokeStyle = '#8a5a3a'; c.lineWidth = 3; for (const d of [6, o.wide - 6]) { c.beginPath(); c.moveTo(X(o.x + d), Y(o.y)); c.lineTo(X(o.x + d), -20); c.stroke(); } const s = get(`plank${q}${o.look}`, () => plank(q, o.look)); c.drawImage(s.c, X(o.x) - 15, Y(o.y) - 6, o.wide + 30, 60); } }
      if (w.cages.length) { sad.do('sit'); sad.c.step(dt).draw(); } for (const o of w.cages) if (seen(o)) { const [x, y] = [X(o.x), Y(o.y)]; glow.put(c, x, y - 34, 1.1); shade(x, y, 34); basket(c, x, y, t, () => c.drawImage(sad.c.canvas, x - sad.c.w / 2, y - 7 - sad.c.w * sad.c.foot, sad.c.w, sad.c.w)); if (sin(t * 3 + o.x) > 0.2) heart(c, x + 32, y - 62, 6 + sin(t * 9), '#ff5d95'); }
      for (const o of w.stars) if (seen(o)) gold.put(c, X(o.x), Y(o.y + sin(t * 4 + o.x * 0.02) * 3), 0.9 + 0.08 * sin(t * 5 + o.x));
      for (const o of w.crates) if (seen(o)) { const [x, y] = [X(o.x), Y(o.y)]; if (o.kind === 'gift') glow.put(c, x, y - 22, 1.3); if (o.fly) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x, y - 78); c.stroke(); picture(c, 'balloon', x, y - 100, 62, sin(t * 2) * 0.1); } else shade(x, y, 30); crates[o.kind].put(c, x, y - 30 + 0.5, 1, 1); }
      for (const f of w.foes) if (seen(f, 80)) { const [x, y] = [X(f.x), Y(f.y)]; if (f.k !== 'donut') shade(x, Y(f.by), 26); c.save(); c.translate(x, y); naughty(c, f, t + f.id); c.restore(); }
      const b = w.boss; if (b) { const [x, y] = [X(b.x), Y(b.y)]; const down = b.hp <= 0; if (!down) shade(x, Y(0), 74 - b.y * 0.1); c.save(); c.translate(x, y); if (!b.up) { c.save(); c.scale(2, 2); feet(c, 0, LOOKS[b.is][0], 13); c.restore(); } if (down) c.rotate(min(2.4, b.away * 2)); const q = b.up ? 1.05 : 1 - max(0, 0.3 - b.wait) * 0.5; c.scale(2 - q, q); if (b.hurt > 0 && sin(t * 60) > 0) c.globalAlpha = 0.55; picture(c, b.is, 0, -72, 148); mood(c, b.dir * 8, -84, 62, t, { shut: b.hurt > 0.15, dizzy: down, look: b.dir }); picture(c, crown, 0, -152, 66, 0.06); c.globalAlpha = 1; c.restore(); if (!down) for (let i = 0; i < b.all; i += 1) { const hx = x + (i - (b.all - 1) / 2) * 24; heart(c, hx, y - 206, 11, '#fff'); heart(c, hx, y - 206, 8, i < b.hp ? '#ff3f6d' : '#cdb7c4'); } }
      // the babies that follow him
      if (m.babies && !w.over) { baby.c.vx = m.vx / 90; if (abs(m.vx) > 20) baby.do('walk', m.face, 1.4); else baby.do('stand'); baby.c.step(dt).draw(); for (let i = m.babies; i > 0; i -= 1) { const q = m.trail[min(m.trail.length - 1, i * 7)]; if (q) c.drawImage(baby.c.canvas, X(q[0]) - baby.c.w / 2 - m.face * (i * 4), Y(q[1]) - abs(sin(t * 9 + i * 1.3)) * 8 * (abs(m.vx) > 20 ? 1 : 0.2) - baby.c.w * baby.c.foot, baby.c.w, baby.c.w); } }
      // Chintu
      const [mx, my] = [X(m.x), Y(m.y)]; const has = m.carry; const kind = has && (has.kind === 'foe' ? null : has.kind); if (m.ground) shade(mx, my, 32); if (m.arms > 0) glow.put(c, mx, my - 46, 1.6 + 0.15 * sin(t * 9));
      if (m.hide) hidden(c, mx, my, m, kind || 'apple'); else {
        const d = m.face; const wrap = has ? carry : (q) => q; const tag = `${has ? 'c' : ''}${d}`; me.c.vx = m.vx / 80;
        if (w.over) me.aim('over', ...ACTS.dizzy()); else if (m.hurt > 0) me.aim('hurt', ...ACTS.held()); else if (m.float > 0) me.aim('float', ...ACTS.float()); else if (m.threw > 0) me.aim(`throw${d}`, { yaw: 0.5 * d, still: 0, rx: 1.1, ry: d > 0 ? 0.0 : 0.6, lx: -1.05, ly: d > 0 ? 0.6 : 0.0, mo: 0.9, bend: -0.16 * d }); else if (!m.ground) me.aim(`air${tag}`, ...wrap([{ yaw: 0.45 * d, lx: -1, ly: -0.2, rx: 1.02, ry: -0.2, mo: 0.85, f1x: -0.12, f1y: 0.12, f2x: 0.14, f2y: 0.02 }])); else if (abs(m.vx) > 25) me.aim(`walk${tag}`, ...wrap(ACTS.walk(d, 1.35))); else me.aim(`stand${tag}`, ...wrap([{ yaw: 0.28 * d }]));
        const blink = m.safe > 0 && m.hurt <= 0 && sin(t * 34) > 0.3 && !w.over; if (blink) c.globalAlpha = 0.35; me.draw(c, mx, my, dt); c.globalAlpha = 1;
        if (has) { const lift = 78 - (m.took > 0 ? m.took / 0.15 * 50 : 0); const bob = m.ground && abs(m.vx) > 25 ? abs(sin(t * 12.8)) * 3 : sin(t * 2.3); if (kind) crates[kind].put(c, mx + d * 2, my - lift - 30 - bob, 1.02); else { c.save(); c.translate(mx, my - lift - bob); c.scale(0.9, 0.9); naughty(c, { k: has.is, dizzy: 1 }, t, true); c.restore(); } }
      }
      if (m.shield) { const r = 62 + sin(t * 4) * 2; const g = c.createRadialGradient(mx - 18, my - 66, 6, mx, my - 46, r); g.addColorStop(0, 'rgb(255 255 255 / .5)'); g.addColorStop(0.6, 'rgb(150 236 255 / .16)'); g.addColorStop(1, 'rgb(70 200 255 / .55)'); c.fillStyle = g; oval(c, mx, my - 46, r, r); c.fill(); c.strokeStyle = 'rgb(255 255 255 / .85)'; c.lineWidth = 2.5; c.stroke(); }
      for (const q of w.shots) { if (q.kind === 'ball') picture(c, 'orange', X(q.x), Y(q.y + 14), 32, q.turn); else if (q.kind === 'foe') { c.save(); c.translate(X(q.x), Y(q.y + 26)); c.rotate(q.turn * 1.4); c.translate(0, 26); naughty(c, { k: q.is, dizzy: 1 }, t, true); c.restore(); } else if (q.rolls) { shade(X(q.x), Y(q.y), 26); picture(c, 'melon', X(q.x), Y(q.y + 28), 62, q.turn); } else { c.save(); c.translate(X(q.x), Y(q.y + 22)); c.rotate(q.turn * 0.5); crates[q.kind].put(c, 0, -8); c.restore(); } }
      for (const o of w.bolts) { c.save(); c.translate(X(o.x), Y(o.y)); c.rotate(o.g ? o.turn : 0.2 * sin(o.turn)); box(c, -15, -5.5, 30, 11, 3.5, '#b86a08'); box(c, -14, -5, 28, 8, 3, '#ffc93d'); c.fillStyle = '#fff2b0'; c.fillRect(-11, -3.6, 22, 2); c.restore(); }
      for (let i = away.length - 1; i >= 0; i -= 1) { const o = away[i]; o.t += dt; o.vy -= 1200 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y < -300 || o.t > 2) { away.splice(i, 1); continue; } c.save(); c.translate(X(o.x), Y(o.y)); c.rotate(o.t * 8 * Math.sign(o.vx || 1)); if (o.pic) picture(c, o.pic, 0, 0, 24); else { c.translate(0, 30); naughty(c, { k: o.k, dizzy: 1 }, t, true); } c.restore(); }
      for (let i = flying.length - 1; i >= 0; i -= 1) { const o = flying[i]; o.t += dt; if (o.t > 4) { flying.splice(i, 1); continue; } if (i === 0 && !m.babies) { baby.do('up'); baby.c.step(dt).draw(); } const q = max(0, o.t); const x = X(o.x) + sin(q * 2 + o.s) * 14; const y = Y(o.y + 20 + q * q * 60 + q * 60); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x, y - 74); c.stroke(); picture(c, 'balloon', x, y - 92, 44); c.drawImage(baby.c.canvas, x - baby.c.w / 2, y - baby.c.w * baby.c.foot, baby.c.w, baby.c.w); }
      c.save(); c.translate(-w.cam, H - base + camY); sp.draw(c, dt); c.restore();
      c.textAlign = 'center'; c.lineJoin = 'round'; for (let i = words.length - 1; i >= 0; i -= 1) { const o = words[i]; o.t += dt; if (o.t > 0.95) { words.splice(i, 1); continue; } const s = o.size * (o.t < 0.12 ? 0.6 + o.t * 3.6 : 1); c.globalAlpha = min(1, (0.95 - o.t) * 4); c.font = `700 ${s}px Poppins, sans-serif`; const [x, y] = [clamp(X(o.x), 60, wide - 60), max(120, Y(o.y + o.t * 46))]; c.strokeStyle = '#43144f'; c.lineWidth = s * 0.28; c.strokeText(o.text, x, y); c.fillStyle = o.color; c.fillText(o.text, x, y); } c.globalAlpha = 1; c.restore();
    },
  };
}

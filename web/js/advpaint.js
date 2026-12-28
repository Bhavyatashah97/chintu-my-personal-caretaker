// Draws the jungle: the sky, trees and ground, everybody who lives there, and Chintu himself.
import { sin, cos, min, max, abs, PI, clamp, mix, random, sprite, sparks, star, goldStar } from './gamestage.js';
import { Chintu } from './chintu.js';
import { heightAt, landAt } from './advworld.js';

const rnd = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
// The same small pictures as in the rest of the app
const FILES = { mango: 'e/1f96d', banana: 'e/1f34c', melon: 'e/1f349', apple: 'e/1f34e', orange: 'e/1f34a', coconut: 'e/1f965', burger: 'e/1f354', cola: 'e/1f964', fries: 'e/1f35f', mushroom: 'e/1f344', carrot: 'e/1f955', water: 'things/water' };
const FOOD = ['mango', 'banana', 'melon', 'apple', 'orange', 'coconut', 'burger', 'cola', 'fries', 'mushroom', 'carrot', 'water'];
const pics = {};
export const loadFood = () => Promise.all(FOOD.map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `img/${FILES[n]}.webp`; pics[n] = i; })));
const oval = (c, x, y, a, b, turn = 0) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); };

// ---------- plants ----------
function leaf(c, x, y, long, turn, wide, color, rib) {
  c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(long * 0.25, -wide, long * 0.75, -wide * 0.9, long, 0); c.bezierCurveTo(long * 0.7, wide * 0.7, long * 0.25, wide * 0.8, 0, 0); c.fill();
  if (rib) { c.strokeStyle = rib; c.lineWidth = max(1, wide * 0.09); c.lineCap = 'round'; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(long * 0.5, -wide * 0.16, long * 0.93, 0); for (let i = 1; i < 6; i += 1) { const p = long * (0.12 + i * 0.13); const s = wide * 0.55 * sin((i / 6.4) * PI); c.moveTo(p, -wide * 0.05); c.lineTo(p + long * 0.09, -s); c.moveTo(p, -wide * 0.05); c.lineTo(p + long * 0.09, s * 0.7); } c.stroke(); }
  c.restore();
}
// One palm branch that hangs down in an arc, with cuts along its lower side
function frond(c, x, y, long, turn, color) {
  c.save(); c.translate(x, y); c.scale(cos(turn) < 0 ? -1 : 1, 1); const up = -sin(turn); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); const end = [long * 0.92, long * (0.5 - up * 0.75)]; const top = [long * 0.5, -long * (0.12 + up * 0.55)];
  c.quadraticCurveTo(top[0], top[1], end[0], end[1]); const n = 8; for (let i = n; i > 0; i -= 1) { const t = i / n; const q = 1 - t; const px = 2 * q * t * top[0] + t * t * end[0]; const py = 2 * q * t * top[1] + t * t * end[1]; const d = long * 0.24 * sin(t * PI * 0.9 + 0.25); c.lineTo(px - long * 0.03, py + d); c.lineTo(px - long * 0.075, py + d * 0.32); } c.closePath(); c.fill(); c.restore();
}
function palm(c, x, y, tall, [trunk, dark, light], lean = 0.12) {
  const tx = x + tall * lean; const ty = y - tall; c.strokeStyle = trunk; c.lineCap = 'round'; c.lineWidth = tall * 0.055; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - tall * lean * 0.4, y - tall * 0.55, tx, ty); c.stroke();
  const long = tall * 0.46; for (const a of [0.3, PI - 0.3, -0.25, PI + 0.25]) frond(c, tx, ty, long, a, dark); for (const a of [-0.75, PI + 0.8, 0.02, PI]) frond(c, tx, ty - 2, long * 0.9, a, light);
}
function bush(c, x, y, r, color, light) { c.fillStyle = color; for (const [dx, dy, s] of [[-0.8, -0.3, 0.6], [0, -0.55, 0.8], [0.85, -0.3, 0.62], [0, -0.1, 0.9]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, s * r, 0, 7); c.fill(); } if (light) { c.fillStyle = light; for (const [dx, dy, s] of [[-0.9, -0.5, 0.28], [-0.1, -0.95, 0.34], [0.8, -0.55, 0.26]]) { oval(c, x + dx * r, y + dy * r, s * r, s * r * 0.7, -0.3); c.fill(); } } }
// A strip that repeats without a seam: whatever is near an edge is drawn at the other edge too
const strip = (w, h, make) => sprite(w, h, (c) => make(c, (x, draw) => { for (const d of [-w, 0, w]) draw(x + d); }), min(2, window.devicePixelRatio || 1));

function scenery() {
  const r = rnd(7);
  const peaks = strip(1100, 330, (c, put) => {
    for (const [y, a, color] of [[150, 86, '#8fd8cb'], [205, 60, '#72c8b4']]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, 330); for (let x = 0; x <= 1100; x += 5) { const q = (x / 1100) * 2 * PI; c.lineTo(x, y - a * (0.55 * sin(q * 2 + y) + 0.4 * sin(q * 5 + 1) + 0.12 * sin(q * 11))); } c.lineTo(1100, 330); c.fill(); }
    put(330, (x) => { const g = c.createLinearGradient(0, 130, 0, 320); g.addColorStop(0, '#f4fffb'); g.addColorStop(1, 'rgb(244 255 251 / .15)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 9, 136); c.quadraticCurveTo(x, 130, x + 9, 136); c.lineTo(x + 17, 330); c.lineTo(x - 17, 330); c.fill(); }); // a waterfall
  });
  const far = strip(980, 380, (c, put) => { for (let i = 0; i < 15; i += 1) { const x = i * 65 + r() * 30; const s = 44 + r() * 26; put(x, (q) => bush(c, q, 350, s, '#57b795', '#6bc7a0')); } for (let i = 0; i < 7; i += 1) { const x = i * 140 + r() * 60; const t = 170 + r() * 120; const l = (r() - 0.5) * 0.4; put(x, (q) => palm(c, q, 350, t, ['#4aa888', '#4aab8a', '#63c09c'], l)); } c.fillStyle = '#57b795'; c.fillRect(0, 330, 980, 50); });
  const mid = strip(1240, 640, (c, put) => {
    for (let i = 0; i < 5; i += 1) { const x = i * 248 + r() * 90; const s = 15 + r() * 12; put(x, (q) => { const g = c.createLinearGradient(q - s, 0, q + s, 0); g.addColorStop(0, '#3f8f72'); g.addColorStop(1, '#236b58'); c.fillStyle = g; c.beginPath(); c.moveTo(q - s, 0); c.quadraticCurveTo(q - s * 0.8, 420, q - s * 2.3, 640); c.lineTo(q + s * 2.4, 640); c.quadraticCurveTo(q + s * 0.9, 420, q + s, 0); c.fill(); }); }
    for (let i = 0; i < 4; i += 1) { const x = 120 + i * 310 + r() * 70; const t = 250 + r() * 90; const l = (r() - 0.4) * 0.35; put(x, (q) => palm(c, q, 610, t, ['#6d5a3c', '#2b8a5e', '#43aa6b'], l)); }
    for (let i = 0; i < 13; i += 1) { const x = i * 95 + r() * 40; const s = 40 + r() * 30; put(x, (q) => bush(c, q, 620, s, i % 2 ? '#2a8a64' : '#237a5b', '#3aa070')); }
  });
  const near = strip(1420, 320, (c, put) => {
    for (let i = 0; i < 9; i += 1) { const x = i * 158 + r() * 70; const big = 80 + r() * 50; put(x, (q) => { for (const a of [-2.75, -0.4, -2.25, -0.9, -1.6]) leaf(c, q, 312, big * (a === -1.6 ? 1.15 : 1), a, big * 0.24, a < -1.5 && a > -2.4 ? '#2f9c4e' : '#1f7f4b', 'rgb(160 235 140 / .4)'); }); if (i % 2) put(x + 70, (q) => { c.strokeStyle = '#1f7f4b'; c.lineWidth = 4; c.beginPath(); c.moveTo(q, 312); c.lineTo(q, 262); c.stroke(); for (let k = 0; k < 6; k += 1) { const a = (k / 6) * 2 * PI; oval(c, q + cos(a) * 12, 256 + sin(a) * 12, 10, 7, a); c.fillStyle = i % 4 === 1 ? '#ff6f9f' : '#ff9d3c'; c.fill(); } oval(c, q, 256, 6, 6); c.fillStyle = '#ffe27a'; c.fill(); }); }
  });
  const roof = strip(1180, 230, (c, put) => { // the leaves that hang in from the top
    for (let i = 0; i < 7; i += 1) { const x = i * 168 + r() * 80; const l = 70 + r() * 110; put(x, (q) => { c.strokeStyle = '#1b6b48'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(q, 0); c.quadraticCurveTo(q + 14, l * 0.5, q, l); c.stroke(); for (let k = 1; k < 5; k += 1) leaf(c, q + 5, (l * k) / 5, 22, k % 2 ? 0.7 : 2.4, 8, '#2f9c4e'); }); }
    for (let i = 0; i < 22; i += 1) { const x = i * 54 + r() * 30; const a = PI / 2 + (r() - 0.5) * 1.5; const l = 72 + r() * 46; put(x, (q) => leaf(c, q, -14, l, a, l * 0.27, ['#17694a', '#1f7f4b', '#2a9150'][i % 3], 'rgb(150 230 140 / .28)')); }
  });
  return { peaks, far, mid, near, roof };
}

// ---------- the people of the jungle ----------
// Eyes, eyebrows and mouth for food that is up to no good
function mood(c, x, y, s, t, { mean = 1, ink = '#3b1220', mouth = 1, shut = false } = {}) {
  for (const d of [-1, 1]) {
    if (shut) { c.strokeStyle = ink; c.lineWidth = s * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(x + d * s * 0.27, y - s * 0.04, s * 0.13, 0.2, PI - 0.2); c.stroke(); continue; }
    c.fillStyle = '#fff'; oval(c, x + d * s * 0.27, y, s * 0.21, s * 0.25); c.fill(); c.fillStyle = ink; oval(c, x + d * s * 0.27 - s * 0.07, y + s * 0.03, s * 0.11, s * 0.14); c.fill(); c.fillStyle = '#fff'; oval(c, x + d * s * 0.27 - s * 0.1, y - s * 0.03, s * 0.04, s * 0.05); c.fill();
    c.strokeStyle = ink; c.lineWidth = s * 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + d * s * 0.1, y - s * 0.2 * mean); c.lineTo(x + d * s * 0.5, y - s * 0.4); c.stroke();
  }
  if (mouth) { const o = 0.5 + 0.5 * sin(t * 5); c.fillStyle = ink; c.beginPath(); c.moveTo(x - s * 0.2, y + s * 0.36); c.quadraticCurveTo(x, y + s * 0.3, x + s * 0.2, y + s * 0.36); c.quadraticCurveTo(x, y + s * (0.5 + o * 0.16), x - s * 0.2, y + s * 0.36); c.fill(); }
}
const feet = (c, t, color) => { for (const d of [-1, 1]) { const q = sin(t * 11 + (d > 0 ? PI : 0)); c.fillStyle = color; oval(c, d * 11 + q * 3, -4 - max(0, q) * 5, 10, 6); c.fill(); } };
const picture = (c, name, x, y, w, turn = 0, sx = 1, sy = 1) => { const i = pics[name]; if (!i?.width) return; c.save(); c.translate(x, y); if (turn) c.rotate(turn); const h = w * (i.height / i.width); c.drawImage(i, (-w * sx) / 2, (-h * sy) / 2, w * sx, h * sy); c.restore(); };

function snake(c, t, seed) { // asleep until he comes near
  const b = sin(t * 2.2 + seed); c.lineCap = 'round'; c.lineJoin = 'round';
  const body = (path, w) => { for (const [color, k, dy] of [['#7a1f7c', 1, 0], ['#c13fae', 0.86, -1], ['#e86fc6', 0.42, -3.5]]) { c.strokeStyle = color; c.lineWidth = w * k; c.save(); c.translate(0, dy); c.beginPath(); path(); c.stroke(); c.restore(); } };
  body(() => { c.moveTo(34, -8); c.quadraticCurveTo(46, -10, 50, -20 - b * 3); }, 9);
  body(() => { c.ellipse(4, -11, 28, 6, 0, 0, 7); }, 17); body(() => { c.ellipse(4, -24, 19, 5, 0, 0, 7); }, 15);
  c.fillStyle = '#ffd34d'; for (const [x, y] of [[-17, -8], [4, -4], [24, -8], [-8, -22], [15, -21]]) { oval(c, x, y, 4.2, 3); c.fill(); }
  const hx = -14 + b * 2; const hy = -56 + b * 1.6; body(() => { c.moveTo(4, -27); c.bezierCurveTo(16, -42, -2, -46, hx + 6, hy + 4); }, 14);
  c.strokeStyle = '#ff3d5e'; c.lineWidth = 2.4; if (sin(t * 1.6 + seed) > 0.3) { c.beginPath(); c.moveTo(hx - 16, hy + 5); c.lineTo(hx - 26, hy + 6); c.lineTo(hx - 31, hy + 2); c.moveTo(hx - 26, hy + 6); c.lineTo(hx - 31, hy + 10); c.stroke(); }
  c.fillStyle = '#7a1f7c'; oval(c, hx, hy, 20, 15.5); c.fill(); c.fillStyle = '#c13fae'; oval(c, hx, hy - 1, 18.4, 14); c.fill(); c.fillStyle = '#e86fc6'; oval(c, hx - 1, hy - 6, 11, 5.5, -0.1); c.fill(); c.fillStyle = '#ffb3d9'; oval(c, hx - 9, hy + 5, 8, 5); c.fill();
  for (const [dx, s] of [[-7, 1], [7, 1]]) { c.fillStyle = '#fff'; oval(c, hx + dx, hy - 5, 5.6 * s, 6); c.fill(); c.fillStyle = '#2a0f38'; oval(c, hx + dx - 1.6, hy - 3, 3, 3.6); c.fill(); c.fillStyle = '#a02f96'; c.beginPath(); c.arc(hx + dx, hy - 5, 6.6, PI, 2 * PI); c.fill(); }
}
const rock = () => sprite(84, 62, (c) => { const g = c.createLinearGradient(10, 0, 60, 60); g.addColorStop(0, '#c9bfdc'); g.addColorStop(0.5, '#9488b4'); g.addColorStop(1, '#5d4f83'); c.fillStyle = g; c.beginPath(); c.moveTo(8, 60); c.bezierCurveTo(2, 38, 14, 26, 24, 24); c.bezierCurveTo(28, 6, 52, 4, 58, 20); c.bezierCurveTo(74, 24, 82, 42, 76, 60); c.closePath(); c.fill(); c.fillStyle = 'rgb(255 255 255 / .35)'; oval(c, 30, 29, 9, 4, -0.7); c.fill(); oval(c, 45, 14, 7, 3, -0.2); c.fill(); c.strokeStyle = 'rgb(60 44 96 / .45)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(54, 24); c.lineTo(49, 36); c.lineTo(56, 45); c.moveTo(24, 44); c.lineTo(32, 52); c.stroke(); c.fillStyle = '#5fbf46'; c.beginPath(); c.moveTo(6, 60); c.bezierCurveTo(10, 46, 18, 54, 22, 60); c.moveTo(60, 60); c.bezierCurveTo(64, 44, 76, 50, 78, 60); c.fill(); });
const GIFTS = { board: ['#ff6fa3', '#ffd34d'], magnet: ['#7c6bff', '#ff8fb5'], shield: ['#33bfe0', '#fff2a8'] };
const egg = (is) => sprite(70, 80, (c) => { const [a, b] = GIFTS[is]; const shape = () => { c.beginPath(); c.moveTo(35, 5); c.bezierCurveTo(56, 5, 64, 34, 64, 48); c.bezierCurveTo(64, 68, 50, 77, 35, 77); c.bezierCurveTo(20, 77, 6, 68, 6, 48); c.bezierCurveTo(6, 34, 14, 5, 35, 5); }; shape(); const g = c.createRadialGradient(25, 26, 4, 36, 44, 46); g.addColorStop(0, '#fffefa'); g.addColorStop(0.65, '#fff0dc'); g.addColorStop(1, '#e3b98f'); c.fillStyle = g; c.fill(); c.save(); shape(); c.clip(); for (const [x, y, s, k] of [[17, 40, 8, a], [40, 24, 7, b], [52, 47, 9, a], [31, 60, 9, b], [30, 40, 4, a], [57, 70, 7, b], [10, 63, 6, a]]) { c.fillStyle = k; oval(c, x, y, s, s * 0.9); c.fill(); } c.restore(); c.fillStyle = 'rgb(255 255 255 / .8)'; oval(c, 24, 21, 5, 9, 0.5); c.fill(); });
export function board(c, x, y, k = 1, turn = 0, roll = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k);
  for (const d of [-20, 20]) { c.fillStyle = '#5b2a86'; c.fillRect(d - 5, -12, 10, 5); c.fillStyle = '#ffd34d'; oval(c, d, -6, 6.4, 6.4); c.fill(); c.fillStyle = '#e08a18'; oval(c, d + cos(roll) * 2.4, -6 + sin(roll) * 2.4, 2, 2); c.fill(); }
  c.lineCap = c.lineJoin = 'round'; for (const [color, w, dy] of [['#b3245f', 7, 0.8], ['#ff5d95', 5, 0], ['#ffb3cf', 1.6, -1.4]]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(-41, -21 + dy); c.quadraticCurveTo(-34, -13.5 + dy, -25, -13.5 + dy); c.lineTo(25, -13.5 + dy); c.quadraticCurveTo(34, -13.5 + dy, 41, -21 + dy); c.stroke(); } c.restore();
}
function magnet(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-0.4); c.lineCap = 'butt'; for (const [color, a, b] of [['#ff4f6d', PI, 2 * PI]]) { c.strokeStyle = color; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 13, a, b); c.lineTo(13, 8); c.moveTo(-13, 0); c.lineTo(-13, 8); c.stroke(); } c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-13, 8); c.lineTo(-13, 16); c.moveTo(13, 8); c.lineTo(13, 16); c.stroke(); c.restore(); }
function shield(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); const p = () => { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(9, -13, 18, -13); c.quadraticCurveTo(19, 9, 0, 20); c.quadraticCurveTo(-19, 9, -18, -13); c.quadraticCurveTo(-9, -13, 0, -20); }; p(); c.fillStyle = '#2aa9d2'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.stroke(); star(c, 0, 0, 7, 0, '#ffe27a'); c.restore(); }
const clove = () => sprite(34, 34, (c) => { const g = c.createRadialGradient(13, 13, 2, 17, 18, 15); g.addColorStop(0, '#fff'); g.addColorStop(0.7, '#f3e4ee'); g.addColorStop(1, '#c58fc0'); c.fillStyle = g; c.beginPath(); c.moveTo(20, 2); c.bezierCurveTo(21, 9, 31, 14, 29, 23); c.bezierCurveTo(27, 33, 8, 33, 6, 23); c.bezierCurveTo(4, 14, 15, 11, 20, 2); c.fill(); c.strokeStyle = 'rgb(170 90 160 / .55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(19, 7); c.quadraticCurveTo(12, 17, 14, 28); c.moveTo(20, 8); c.quadraticCurveTo(24, 17, 22, 28); c.stroke(); });

// ---------- the whole picture ----------
export function painter() {
  const land = scenery(); const gold = goldStar(); const stone = rock(); const shot = clove(); const eggs = Object.fromEntries(Object.keys(GIFTS).map((k) => [k, egg(k)])); const dust = sparks(); const bits = [];
  const glow = sprite(90, 90, (c) => { const g = c.createRadialGradient(45, 45, 4, 45, 45, 45); g.addColorStop(0, 'rgb(255 252 200 / .85)'); g.addColorStop(1, 'rgb(255 252 200 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 90, 90); });
  const him = new Chintu(document.createElement('canvas'), { size: 88, room: 1.9 }); const s = { me: null, t: 0, sit: false };
  const nap = new Chintu(document.createElement('canvas'), { kind: 'baby', size: 62, room: 1.5 }); nap.be({ eye: 0, arc: -0.75, mo: 0.14, mw: 0.05, mr: 1, still: 0 }); for (let i = 0; i < 40; i += 1) nap.step(0.05); nap.draw();
  // his whole body in one place: running, in the air, on the skateboard, throwing
  him.be({ yaw: 0.5, still: 0, back: 1, mo: 0.55 }, { act: (a, _, t) => {
    const m = s.me; if (!m) return;
    if (m.mode === 'float') { him.hold = 'umbrella'; Object.assign(a, { rx: 0.86, ry: -0.14, lx: -1, ly: 0.3, mo: 0.9, yaw: 0.2, f1x: sin(t * 5) * 0.1, f2x: -sin(t * 5) * 0.1, f1y: 0.05, f2y: 0.05 }); return; } him.hold = null;
    if (m.mode === 'tired') { Object.assign(a, { yaw: 0, eye: 0, arc: -0.7, mo: 0.5, mr: 0.8, mw: 0.08, ly: 0.8, ry: 0.8, bl: 0.05, br: 0.05, belly: sin(t * 5) * 0.05 }); return; }
    if (m.mode === 'won') { const w = t * 7.4; const c = sin(w); Object.assign(a, { yaw: c * 0.16, tilt: c * 0.12, bend: -sin(w - 0.7) * 0.2, lx: -0.98, rx: 1, ly: 0.1 - c * 0.42, ry: 0.1 + c * 0.42, f1y: max(0, c) * 0.16, f2y: max(0, -c) * 0.16, eye: 0, mo: 0.9 }); return; }
    if (m.up) { const k = clamp(m.vy / 500, -1, 1); Object.assign(a, { lx: -1, ly: 0.05 - k * 0.3, rx: 1, ry: 0.05 - k * 0.3, mo: 0.85, dy: -k * 0.5, tilt: m.board ? -0.12 * k : -0.05 }); if (!m.board) { a.f1x = -0.16; a.f1y = 0.12; a.f1r = 0.5; a.f2x = 0.16; a.f2y = 0.2; a.f2r = -0.4; } } else if (m.board) { Object.assign(a, { f1x: -0.12, f2x: 0.14, lx: -1, ly: 0.12 + sin(t * 5) * 0.08, rx: 1.02, ry: 0.22 - sin(t * 5) * 0.08, bend: 0.12, mo: 0.8, sy: 0.96 + sin(t * 9) * 0.012 }); } else {
      const w = t * 15.5; const c = cos(w); Object.assign(a, { f1x: c * 0.25, f1y: max(0, sin(w)) * 0.22, f1r: -sin(w) * 0.4, f2x: -c * 0.25, f2y: max(0, -sin(w)) * 0.22, f2r: sin(w) * 0.4, tilt: 0.09 + sin(w) * 0.03, sy: 1 + cos(w * 2) * 0.035, sx: 1 - cos(w * 2) * 0.025, bend: -0.1 - sin(w - 0.6) * 0.06 }); a.lx += -c * 0.3; a.ly += -0.15 - abs(c) * 0.12; a.rx += c * 0.3 - 0.05; a.ry += -0.15 - abs(c) * 0.12; }
    if (m.throwing < 0.3) { const k = m.throwing / 0.3; a.rx = mix(0.8, 1.2, min(1, k * 2.2)); a.ry = mix(-0.55, 0.25, min(1, k * 1.8)); a.tilt += 0.1; a.mo = 1; }
    if (m.hurt > 0.7 && !m.board) { a.bl = a.br = 0.08; a.mo = 0.8; a.mr = 0.8; }
    a.leaf -= m.v / 700;
  } });

  let wide = 430; let tall = 900; let base = 250; let cam = [0, 0]; let shake = 0;
  const p = {
    dust, lead: 96,
    // `title`: he is big and in the middle
    size(w, h, title) { const phone = h > w && w < 700; let k = phone ? w / 430 : clamp(h / 640, 0.62, 1.7); if (title) k *= phone ? 1.45 : 1.3; wide = w / k; tall = h / k; base = phone ? min(205, tall * 0.27) : h < 560 ? 96 : 150; if (title) base = phone ? tall * 0.3 : max(110, tall * 0.29); p.lead = title ? wide / 2 : min(300, max(h < 560 ? 190 : 96, wide * 0.24)); return k; },
    bump: (n) => { shake = n; },
    // shells and other small pieces that fly away
    crack(x, y, is) { for (let i = 0; i < 9; i += 1) bits.push({ x, y, vx: (random() - 0.4) * 320, vy: 120 + random() * 260, r: random() * 6, t: 0, c: i % 3 ? '#fff0dc' : GIFTS[is][0], s: 6 + random() * 7 }); },
    away(o, x, y) { bits.push({ x, y, vx: 210, vy: 380, r: 0, t: 0, food: o.k }); },
    draw(c, w, dt, { still = false } = {}) {
      const { me, level } = w; s.me = me; s.t = w.t; const t = w.t; const time = still ? 0 : dt;
      const aim = [me.x - p.lead, clamp((me.y - 20) * 0.42, -30, 130)]; cam[0] = aim[0]; cam[1] += (aim[1] - cam[1]) * min(1, dt * 4.5); if (abs(aim[1] - cam[1]) > 400) cam[1] = aim[1];
      shake = max(0, shake - dt * 26); const [cx, cy] = [cam[0], cam[1] + sin(t * 70) * shake]; const ground = tall - base + cy; const X = (x) => x - cx; const Y = (y) => ground - y;
      // sky and sun
      const sky = c.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, '#1c9db5'); sky.addColorStop(0.45, '#62cdbf'); sky.addColorStop(0.8, '#ffe9a6'); sky.addColorStop(1, '#ffd98a'); c.fillStyle = sky; c.fillRect(0, 0, wide, tall);
      const [sx, sy] = [wide * 0.74, max(130, ground - 430)]; c.fillStyle = 'rgb(255 248 200 / .17)'; for (let i = 0; i < 9; i += 1) { const a = (i / 9) * 2 * PI + t * 0.05; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + cos(a - 0.13) * 900, sy + sin(a - 0.13) * 900); c.lineTo(sx + cos(a + 0.13) * 900, sy + sin(a + 0.13) * 900); c.fill(); } glow.put(c, sx, sy, 4); c.fillStyle = '#fffbe0'; oval(c, sx, sy, 42, 42); c.fill();
      const layer = (q, speed, y, dy = 0.5) => { let x = -((cx * speed) % q.w); if (x > 0) x -= q.w; for (; x < wide; x += q.w - 0.5) c.drawImage(q.c, x, y + (ground - (tall - base)) * (dy - 1), q.w, q.h); };
      layer(land.peaks, 0.06, ground - 330, 0.3); layer(land.far, 0.16, ground - 352, 0.45); layer(land.mid, 0.34, ground - 610, 0.7);
      const roofless = ground - 610 - cy * 0.3; const m = land.mid; if (roofless > 0) for (let x = -((cx * 0.34) % m.w); x < wide; x += m.w - 0.5) c.drawImage(m.c, 0, 0, m.c.width, 2, x, -2, m.w, roofless + 3); // on a high screen the trunks go on to the top
      c.fillStyle = '#237a5b'; c.fillRect(0, ground - 12 - cy * 0.3, wide, 120 + abs(cy));
      layer(land.near, 0.62, ground - 268, 0.9);
      // water in the holes
      for (const [a, b] of level.gaps) { if (b < cx - 40 || a > cx + wide + 40) continue; const y = Y(heightAt(level, a) - 66); const g = c.createLinearGradient(0, y, 0, y + 200); g.addColorStop(0, '#4fd3e6'); g.addColorStop(1, '#14588f'); c.fillStyle = '#4b2a3c'; c.fillRect(X(a) - 20, Y(heightAt(level, a) - 24), b - a + 40, 60); c.fillStyle = g; c.beginPath(); c.moveTo(X(a) - 20, y); for (let x = a - 20; x <= b + 20; x += 8) c.lineTo(X(x), y + sin(x / 11 + t * 4) * 3); c.lineTo(X(b) + 20, tall + 99); c.lineTo(X(a) - 20, tall + 99); c.fill(); c.strokeStyle = 'rgb(255 255 255 / .75)'; c.lineWidth = 3; c.beginPath(); for (let x = a; x <= b; x += 8) c.lineTo(X(x), y + sin(x / 11 + t * 4) * 3); c.stroke(); }
      // the ground, one piece between two holes
      const edges = [-900, ...level.gaps.flat(), level.end + 3000]; const soil = c.createLinearGradient(0, ground - 60, 0, ground + 300); soil.addColorStop(0, '#c4713c'); soil.addColorStop(0.35, '#a0532f'); soil.addColorStop(1, '#552a45');
      for (let i = 0; i < edges.length; i += 2) {
        const a = max(edges[i], cx - 40); const b = min(edges[i + 1], cx + wide + 40); if (a >= b) continue; const line = []; for (let x = a; x < b; x += 14) line.push([X(x), Y(heightAt(level, x))]); line.push([X(b), Y(heightAt(level, b))]);
        c.fillStyle = soil; c.beginPath(); c.moveTo(line[0][0], tall + 60); for (const [x, y] of line) c.lineTo(x, y + 4); c.lineTo(line.at(-1)[0], tall + 60); c.fill();
        // things that sleep in the earth
        for (let n = Math.floor(a / 118); n * 118 < b; n += 1) { const q = rnd(n * 7919 + 13); q(); const x = n * 118 + q() * 60; const deep = 62 + q() * max(10, base - 110); const kind = q(); if (x < edges[i] + 44 || x > edges[i + 1] - 44) continue; const y = Y(heightAt(level, x) - deep); if (kind < 0.16) { c.globalAlpha = 0.95; picture(c, 'carrot', X(x), y, 40, -0.75); c.globalAlpha = 1; } else if (kind < 0.28 && base > 200) { c.fillStyle = 'rgb(60 24 46 / .5)'; oval(c, X(x), y + 4, 42, 38); c.fill(); c.drawImage(nap.canvas, X(x) - nap.w / 2, y + 30 - nap.w * nap.foot, nap.w, nap.w); } else { c.fillStyle = kind < 0.65 ? 'rgb(255 205 150 / .24)' : 'rgb(60 20 50 / .2)'; const z = 7 + q() * 13; oval(c, X(x), y, z, z * 0.7, q()); c.fill(); oval(c, X(x) + z * 1.8, y + z * 0.7, z * 0.45, z * 0.34); c.fill(); } }
        // grass: a dark edge, a green band with round tips, a light line
        const band = (color, dy, tip) => { c.fillStyle = color; c.beginPath(); c.moveTo(line[0][0] - (edges[i] >= cx - 40 ? 5 : 0), line[0][1]); for (const [x, y] of line) c.lineTo(x, y - 3); const end = line.at(-1); c.lineTo(end[0] + 5, end[1]); const from = Math.floor(b / 22) * 22; c.lineTo(X(b) + 4, end[1] + dy); for (let x = from; x > a; x -= 22) { const y = Y(heightAt(level, x)) + dy; c.quadraticCurveTo(X(x) + 11, y + tip * (1.5 + ((x / 22) % 3) * 0.35), X(x), y); } c.lineTo(line[0][0] - 4, line[0][1] + dy); c.fill(); };
        band('rgb(70 24 40 / .28)', 20, 12); band('#2f9e44', 14, 12); band('#6fd144', 6, 9); c.strokeStyle = '#c8f27a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of line) c.lineTo(x, y - 1.5); c.stroke();
        for (let n = Math.floor(a / 64); n * 64 < b; n += 1) { const q = rnd(n * 104729 + 5); q(); const x = n * 64 + q() * 40; const kind = q(); if (x < a || x > b - 8 || kind > 0.62) continue; const y = Y(heightAt(level, x)); const sway = sin(t * 2 + n) * 0.08; if (kind < 0.46) for (const g of [-0.5, 0, 0.5]) leaf(c, X(x), y + 2, 15 + kind * 14, -PI / 2 + g + sway, 3, g ? '#4fbf45' : '#8be052'); else { c.strokeStyle = '#3aa04a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X(x), y); c.lineTo(X(x) + sway * 20, y - 15); c.stroke(); c.fillStyle = kind < 0.54 ? '#fff' : '#ff9ec4'; for (let k = 0; k < 5; k += 1) { oval(c, X(x) + sway * 20 + cos(k * 1.257) * 4.4, y - 17 + sin(k * 1.257) * 4.4, 3.2, 3.2); c.fill(); } c.fillStyle = '#ffd34d'; oval(c, X(x) + sway * 20, y - 17, 2.6, 2.6); c.fill(); } }
      }
      // wooden shelves on lianas
      for (const q of level.shelves) { if (q.x + q.w < cx - 30 || q.x > cx + wide + 30) continue; const [x, y] = [X(q.x), Y(q.y)]; c.strokeStyle = '#2f8a4a'; c.lineWidth = 4; for (const d of [22, q.w - 22]) { c.beginPath(); c.moveTo(x + d, y + 8); c.quadraticCurveTo(x + d + 8, y * 0.5, x + d, -20); c.stroke(); for (let k = 0; k < 9; k += 1) if (y - 30 - k * 46 > 0) leaf(c, x + d + 2, y - 30 - k * 46, 15, k % 2 ? 0.5 : 2.6, 5, '#4fb850'); } const g = c.createLinearGradient(0, y, 0, y + 24); g.addColorStop(0, '#d99a56'); g.addColorStop(1, '#8a4f2c'); c.fillStyle = g; c.beginPath(); c.roundRect(x - 6, y, q.w + 12, 22, 11); c.fill(); c.strokeStyle = 'rgb(90 44 24 / .4)'; c.lineWidth = 2; c.beginPath(); for (let k = 40; k < q.w - 20; k += 62) { c.moveTo(x + k, y + 12); c.lineTo(x + k + 34, y + 12); } c.stroke(); c.fillStyle = '#6fd144'; c.beginPath(); c.roundRect(x - 8, y - 4, q.w + 16, 9, 5); c.fill(); c.fillStyle = '#4fb945'; for (let k = 6; k < q.w; k += 26) { oval(c, x + k, y + 4, 9, 6 + (k % 4)); c.fill(); } }
      // the flag half way, and the finish
      if (level.flag) { const [x, y] = [X(level.flag), Y(heightAt(level, level.flag))]; if (x > -90 && x < wide + 90) { const up = w.flag ? min(1, (t - w.flag) * 2.4) : 0; c.fillStyle = '#a8632f'; c.beginPath(); c.roundRect(x - 4, y - 122, 8, 124, 4); c.fill(); c.fillStyle = '#ffd34d'; oval(c, x, y - 124, 7, 7); c.fill(); const fy = y - 48 - up * 66; c.fillStyle = up ? '#ff5d95' : '#cdbfd6'; c.beginPath(); c.moveTo(x + 4, fy); for (let k = 0; k <= 10; k += 1) c.lineTo(x + 4 + k * 5, fy + k * 1.5 + sin(t * 6 - k * 0.7) * 3 * (0.3 + up)); for (let k = 10; k >= 0; k -= 1) c.lineTo(x + 4 + k * 5, fy + 36 - k * 1.5 + sin(t * 6 - k * 0.7) * 3 * (0.3 + up)); c.fill(); } }
      const ex = X(level.end + 8); const arch = ex > -220 && ex < wide + 220; const ey = Y(heightAt(level, level.end));
      if (arch) { for (const d of [-92, 92]) { const g = c.createLinearGradient(ex + d - 13, 0, ex + d + 13, 0); g.addColorStop(0, '#d99a56'); g.addColorStop(1, '#8a4f2c'); c.fillStyle = g; c.beginPath(); c.roundRect(ex + d - 12, ey - 196, 24, 200, 9); c.fill(); for (let k = 0; k < 5; k += 1) leaf(c, ex + d, ey - 20 - k * 38, 26, k % 2 ? -0.5 : PI + 0.5, 9, '#4fb850'); } for (let k = 0; k <= 16; k += 1) { const a = PI + (k / 16) * PI; const [x, y] = [ex + cos(a) * 98, ey - 190 + sin(a) * 62]; leaf(c, x, y, 40, a + (k % 2 ? 0.7 : -0.7), 13, k % 3 ? '#2f9c4e' : '#5cc24a', 'rgb(200 250 150 / .5)'); } ['apple', 'mango', 'banana', 'orange', 'melon'].forEach((n, k) => { const a = PI + ((k + 0.5) / 5) * PI; picture(c, n, ex + cos(a) * 96, ey - 188 + sin(a) * 60, 44, sin(t * 2 + k) * 0.1); }); }

      const shade = (x, y, a) => { c.fillStyle = 'rgb(30 50 20 / .22)'; oval(c, x, y + 1, a, a * 0.2); c.fill(); };
      for (const o of level.things) {
        if (o.gone || o.x < cx - 60 || o.x > cx + wide + 70) continue; const [x, y] = [X(o.x), Y(o.y)]; const bob = sin(t * 3 + o.seed) * 4;
        if (o.k === 'star') gold.put(c, x, y + bob * 0.6, 0.9 + sin(t * 4 + o.seed) * 0.05, 0.9);
        else if (o.k === 'fruit') { glow.put(c, x, y + bob, 0.95); picture(c, o.is, x, y + bob, 46, sin(t * 2.4 + o.seed) * 0.12); } else if (o.k === 'water') { glow.put(c, x, y + bob, 1); picture(c, 'water', x, y + bob, 34, sin(t * 2.4) * 0.08); } else if (o.k === 'rock') { shade(x, y, 42); stone.put(c, x, y - 21, 0.92); } else if (o.k === 'snake') { shade(x + 4, y, 38); c.save(); c.translate(x, y); snake(c, t, o.seed); c.restore(); } else if (o.k === 'burger') { shade(x, y, 28); c.save(); c.translate(x, y); feet(c, t + o.seed, '#6b2f1f'); c.rotate(sin(t * 11) * 0.05); picture(c, 'burger', 0, -33, 66, 0, 1, 1 + sin(t * 22) * 0.02); mood(c, -5, -39, 30, t); c.restore(); } else if (o.k === 'cola') { const up = o.up || 0; const q = up ? 1.05 : 0.93; shade(x, y, 22 - up * 0.15); c.save(); c.translate(x, y - up); if (!up) feet(c, 0, '#8f1230'); else { c.fillStyle = '#8f1230'; for (const d of [-9, 9]) { oval(c, d, 1, 7, 6); c.fill(); } } picture(c, 'cola', 0, -36, 76, 0, 1, q); mood(c, -3, -27, 25, t); c.restore(); } else if (o.k === 'fries') { shade(x, y, 26); c.save(); c.translate(x, y); feet(c, 0, '#8a1050'); c.rotate(sin(t * 5 + o.seed) * 0.07); picture(c, 'fries', 0, -32, 62); mood(c, -2, -20, 28, t, { ink: '#4a0c2c' }); c.restore(); } else if (o.k === 'egg') { shade(x, y, 28); c.save(); c.translate(x, y); c.rotate(sin(t * 9) * 0.07 * max(0, sin(t * 2))); glow.put(c, 0, -34, 1.5); eggs[o.gift].put(c, 0, -34, 0.95); c.restore(); } else if (o.k === 'spring') { const q = o.hit ? max(0, 1 - (t - o.hit) * 2.5) * sin((t - o.hit) * 26) * 0.3 : 0; shade(x, y, 38); c.save(); c.translate(x, y + 7); picture(c, 'mushroom', 0, -39 * (1 - q), 98, 0, 1 + q, 1 - q); c.restore(); } else if (o.k === 'gift') { const q = min(1, o.fresh * 3); glow.put(c, x, y + bob, 1.7 * q); if (o.is === 'board') board(c, x, y + 14 + bob, 0.95 * q, sin(t * 4) * 0.12); else (o.is === 'magnet' ? magnet : shield)(c, x, y + bob, 1.25 * q); }
      }
      // Chintu
      const [mx, my] = [X(me.x), Y(me.y)]; const floor = landAt(level, me.x); const slope = me.up ? clamp(-me.vy / 2600, -0.2, 0.2) : clamp((heightAt(level, me.x - 12) - heightAt(level, me.x + 12)) / 24, -0.4, 0.4); s.turn = mix(s.turn ?? 0, me.mode === 'run' ? slope : 0, min(1, dt * 14));
      if (floor !== null && me.y - floor < 200) shade(mx, Y(floor), 30 - (me.y - floor) * 0.09);
      if (me.magnet > 0) { c.strokeStyle = '#ffb3d9'; c.lineWidth = 3; for (const k of [0, 0.5]) { const q = 1 - ((t * 1.3 + k) % 1); c.globalAlpha = (1 - q) * 0.9 * min(1, me.magnet); oval(c, mx, my - 40, 40 + q * 110, 40 + q * 110); c.stroke(); } c.globalAlpha = 1; }
      if (me.board && !me.up && time && random() < 0.4) dust.add(mx - 34, my - 3, 1, { colors: ['#fff', '#ffe9b0'], speed: 50, size: 4, life: 0.5, up: 20, fall: 40 });
      him.eyes = me.dizzy > 0 ? 'dizzy' : ''; him.vx = me.v / 60; him.step(dt).draw(); const lift = me.board && me.mode === 'run' ? 15 : 0;
      c.save(); c.translate(mx, my + 2); c.rotate(s.turn); if (me.hurt > 0 && !me.dizzy && sin(t * 34) > 0.2) c.globalAlpha = 0.45; if (lift) board(c, 0, 0, 1, 0, t * 16); c.drawImage(him.canvas, -him.w / 2, -him.w * him.foot - lift, him.w, him.w); c.restore();
      if (me.magnet > 0) magnet(c, mx + 34, my - 92, 0.8);
      if (me.shield > 0 && (me.shield > 2 || sin(t * 16) > 0)) { const g = c.createRadialGradient(mx - 18, my - 66, 8, mx, my - 42, 62); g.addColorStop(0, 'rgb(255 255 255 / .5)'); g.addColorStop(0.6, 'rgb(150 235 255 / .12)'); g.addColorStop(1, 'rgb(90 210 255 / .6)'); c.fillStyle = g; oval(c, mx, my - 42 - lift, 60 + sin(t * 5) * 1.5, 60 - sin(t * 5) * 1.5); c.fill(); c.strokeStyle = 'rgb(255 255 255 / .8)'; c.lineWidth = 2.5; c.stroke(); }
      for (const q of w.shots) { c.save(); c.translate(X(q.x), Y(q.y)); c.rotate(q.t * 15); shot.put(c, 0, 0, 0.95); c.restore(); }
      for (let i = bits.length - 1; i >= 0; i -= 1) { const q = bits[i]; q.t += time; if (q.t > 1.6) { bits.splice(i, 1); continue; } q.vy -= 900 * time; q.x += q.vx * time; q.y += q.vy * time; q.r += time * 8; c.save(); c.translate(X(q.x), Y(q.y)); c.rotate(q.r); if (q.food === 'snake') { c.scale(0.9, 0.9); c.translate(0, 26); snake(c, t, 0); } else if (q.food) picture(c, q.food, 0, 0, 60); else { c.fillStyle = q.c; c.beginPath(); c.moveTo(-q.s, q.s * 0.4); c.lineTo(-q.s * 0.2, -q.s); c.lineTo(q.s, q.s * 0.2); c.quadraticCurveTo(0, q.s, -q.s, q.s * 0.4); c.fill(); } c.restore(); }
      c.save(); c.translate(-cx, ground); dust.draw(c, time); c.restore();
      layer(land.roof, 0.8, tall < 560 ? -110 : tall > 760 ? -24 : -70, 1);
      p.spot = [mx, my];
    },
    // for sparkles: places of the world
    spark: (x, y, n, more) => dust.add(x, -y, n, more),
  };
  return p;
}

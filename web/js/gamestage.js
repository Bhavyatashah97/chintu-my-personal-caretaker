// What the games share: the full screen, the loop, soft sounds, sparkles and small drawings.
import { Chintu, ACTS } from './chintu.js';

export const { sin, cos, min, max, abs, hypot, PI, random, round } = Math;
export const clamp = (v, a, b) => max(a, min(b, v));
export const mix = (a, b, k) => a + (b - a) * k;

// ---------- sound: soft plucks from one friendly scale, so every note fits the one before ----------
const NOTES = [0, 2, 4, 7, 9]; const KEY = 'inshapedaily-gamesound';
let air; let quiet = (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })();
export const isQuiet = () => quiet;
export function setQuiet(v) { quiet = v; try { localStorage.setItem(KEY, v ? 'off' : 'on'); } catch { /* private window */ } }
export function wakeSound() { if (quiet) return; try { air ||= new (window.AudioContext || window.webkitAudioContext)(); if (air.state === 'suspended') air.resume(); } catch { /* no sound here */ } }
export const speaker = () => air || null; // for gamesound.js
export function note(n, { loud = 0.16, long = 0.9, kind = 'sine', slide = 0, late = 0 } = {}) {
  if (quiet || !air || air.state !== 'running') return;
  const t = air.currentTime + late; const f = 261.6 * 2 ** ((12 * Math.floor(n / 5) + NOTES[((n % 5) + 5) % 5]) / 12);
  for (const [k, v] of [[1, 1], [2, 0.28], [3, 0.08]]) { const o = air.createOscillator(); const g = air.createGain(); o.type = kind; o.frequency.setValueAtTime(f * k, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * k * slide, t + long * 0.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + long / k ** 0.4); o.connect(g).connect(air.destination); o.start(t); o.stop(t + long); }
}
export const tune = (list, gap = 0.11) => list.forEach((n, i) => note(n, { late: i * gap, long: 1.2 }));

// ---------- Chintu inside a game ----------
export function hero(size) {
  const c = new Chintu(document.createElement('canvas'), { size, room: 1.9 });
  let now = '';
  return { c, size,
    do(name, ...more) { const key = name + more; if (key === now) return; now = key; c.be(...ACTS[name](...more)); },
    aim(name, pose, more) { if (name === now) return; now = name; c.be(pose, more); },
    fresh() { c.sizeTo(size); },
    draw(ctx, x, feet, dt, turn = 0) { c.step(dt).draw(); ctx.save(); ctx.translate(x, feet); ctx.rotate(turn); ctx.drawImage(c.canvas, -c.w / 2, -c.w * c.foot, c.w, c.w); ctx.restore(); } };
}

// ---------- sparkles ----------
export function sparks() {
  const all = [];
  return { add(x, y, n, { colors = ['#fff', '#ffd76a', '#ff9ec4'], speed = 130, size = 5, life = 0.9, kind = 'dot', up = 0, fall = 160 } = {}) { for (let i = 0; i < n; i += 1) { const a = random() * PI * 2; const v = speed * (0.35 + random() * 0.65); all.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - up, s: size * (0.5 + random() * 0.7), t: 0, life: life * (0.6 + random() * 0.6), c: colors[i % colors.length], kind, r: random() * 6, fall }); } if (all.length > 260) all.splice(0, all.length - 260); },
    draw(ctx, dt) { for (let i = all.length - 1; i >= 0; i -= 1) { const p = all[i]; p.t += dt; if (p.t > p.life) { all.splice(i, 1); continue; } p.vy += p.fall * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.life; ctx.globalAlpha = min(1, k * 1.6); ctx.fillStyle = p.c; if (p.kind === 'heart') heart(ctx, p.x, p.y, p.s * 1.7, p.c); else if (p.kind === 'star') star(ctx, p.x, p.y, p.s * 1.3, p.r + p.t * 3, p.c); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * k, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1; } };
}

// ---------- small drawings ----------
export function heartPath(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * 0.95); ctx.bezierCurveTo(x - s * 1.7, y - s * 0.15, x - s * 0.85, y - s * 1.3, x, y - s * 0.42); ctx.bezierCurveTo(x + s * 0.85, y - s * 1.3, x + s * 1.7, y - s * 0.15, x, y + s * 0.95); ctx.closePath(); }
export function heart(ctx, x, y, s, color) { ctx.fillStyle = color; heartPath(ctx, x, y, s); ctx.fill(); }
export function starPath(ctx, x, y, s, turn = 0) { ctx.beginPath(); for (let i = 0; i < 10; i += 1) { const a = turn - PI / 2 + i * PI / 5; const r = i % 2 ? s * 0.52 : s; ctx[i ? 'lineTo' : 'moveTo'](x + cos(a) * r, y + sin(a) * r); } ctx.closePath(); }
export function star(ctx, x, y, s, turn, color) { ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = s * 0.35; ctx.lineJoin = 'round'; starPath(ctx, x, y, s, turn); ctx.fill(); ctx.stroke(); }
// A picture drawn once and used many times
export function sprite(w, h, paint, dpr = min(3, window.devicePixelRatio || 1)) { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); paint(ctx, w, h); return { c, w, h, put(to, x, y, k = 1, ky = k) { to.drawImage(c, x - w * k / 2, y - h * ky / 2, w * k, h * ky); } }; }
export const goldStar = () => sprite(44, 44, (c) => { const g = c.createRadialGradient(22, 22, 2, 22, 22, 22); g.addColorStop(0, 'rgb(255 226 130 / .75)'); g.addColorStop(1, 'rgb(255 226 130 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 44, 44); const f = c.createLinearGradient(0, 10, 0, 34); f.addColorStop(0, '#fff2ae'); f.addColorStop(0.5, '#ffd34d'); f.addColorStop(1, '#ff9f2e'); star(c, 22, 23, 10.5, 0, f); c.fillStyle = 'rgb(255 255 255 / .75)'; c.beginPath(); c.ellipse(18.5, 18, 3.2, 1.9, -0.6, 0, 7); c.fill(); });
export const pinkHeart = () => sprite(48, 48, (c) => { const g = c.createRadialGradient(24, 24, 2, 24, 24, 24); g.addColorStop(0, 'rgb(255 170 200 / .8)'); g.addColorStop(1, 'rgb(255 170 200 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 48, 48); const f = c.createLinearGradient(0, 12, 0, 36); f.addColorStop(0, '#ff9fc0'); f.addColorStop(1, '#ff3f7d'); heart(c, 24, 24, 11.5, f); c.fillStyle = 'rgb(255 255 255 / .8)'; c.beginPath(); c.ellipse(18.5, 19, 3.4, 2.2, -0.6, 0, 7); c.fill(); });

// A round soft cloud. `tint` is the colour of its shade, `face` gives it a sleeping smile.
export function cloud(w, tint, { face = false, top = '#fff' } = {}) {
  const h = w * 0.62;
  return sprite(w + 20, h + 20, (c) => {
    c.translate(10, 10); const puffs = [[0.2, 0.62, 0.19], [0.38, 0.42, 0.24], [0.62, 0.38, 0.26], [0.82, 0.6, 0.18], [0.5, 0.64, 0.26]];
    const body = (dy = 0, k = 1) => { c.beginPath(); for (const [x, y, r] of puffs) { c.moveTo(x * w + r * w * k * 0.8, y * h + dy); c.arc(x * w, y * h + dy, r * w * 0.8 * k, 0, 7); } c.roundRect(w * 0.06, h * 0.56 + dy, w * 0.88, h * 0.34, h * 0.17); };
    c.save(); c.shadowColor = `${tint}88`; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = tint; body(); c.fill(); c.restore();
    c.save(); body(); c.clip(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.55, top); g.addColorStop(1, tint); c.fillStyle = g; c.fillRect(-10, -10, w + 20, h + 20);
    c.globalAlpha = 0.55; for (const [x, y, r] of puffs.slice(1, 3)) { const l = c.createRadialGradient(x * w - r * w * 0.25, y * h - r * w * 0.3, 1, x * w, y * h, r * w * 0.8); l.addColorStop(0, '#fff'); l.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = l; c.beginPath(); c.arc(x * w, y * h, r * w * 0.8, 0, 7); c.fill(); } c.restore();
    if (face) { const [x, y] = [w * 0.5, h * 0.6]; const e = w * 0.1; c.strokeStyle = '#7a5b9c'; c.lineWidth = max(1.6, w * 0.02); c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * e, y - 2, w * 0.035, 0.15, PI - 0.15); c.stroke(); c.fillStyle = 'rgb(255 140 170 / .55)'; c.beginPath(); c.ellipse(x + d * e * 1.75, y + 4, w * 0.035, w * 0.022, 0, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y + 3, w * 0.018, 0.1, PI - 0.1); c.stroke(); }
  });
}

// ---------- the screen ----------
// `game` gives size(w, h), draw(ctx, dt) and down / move / up with places in its own units.
export function stage(node, game) {
  const canvas = document.createElement('canvas'); canvas.className = 'game-canvas'; node.prepend(canvas); const ctx = canvas.getContext('2d');
  let k = 1; let dpr = 1; let last = 0; let on = true; let frame = 0;
  const fit = () => { const box = node.getBoundingClientRect(); dpr = min(2.5, window.devicePixelRatio || 1); canvas.width = round(box.width * dpr); canvas.height = round(box.height * dpr); k = game.size(box.width, box.height); };
  const go = (now) => { if (!on) return; frame = requestAnimationFrame(go); const dt = min(0.05, (now - last) / 1000 || 0); last = now; ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); game.draw(ctx, dt); };
  const at = (e) => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
  canvas.addEventListener('pointerdown', (e) => { wakeSound(); canvas.setPointerCapture?.(e.pointerId); game.down?.(...at(e)); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => (e.getCoalescedEvents?.() || [e]).forEach((x) => game.move?.(...at(x))));
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => game.up?.());
  const key = (e) => { if (game.key?.(e.key, e.type === 'keydown')) { wakeSound(); e.preventDefault(); } };
  const seen = () => { if (!on) return; if (document.hidden) game.hide?.(); else last = performance.now(); };
  const watch = new ResizeObserver(fit); watch.observe(node); addEventListener('keydown', key); addEventListener('keyup', key); document.addEventListener('visibilitychange', seen);
  fit(); last = performance.now(); frame = requestAnimationFrame(go);
  return { game, stop() { on = false; cancelAnimationFrame(frame); watch.disconnect(); removeEventListener('keydown', key); removeEventListener('keyup', key); document.removeEventListener('visibilitychange', seen); canvas.remove(); } };
}

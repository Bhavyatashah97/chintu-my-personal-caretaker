// Feed Chintu: cut the ribbons at the right moment, so the chocolate falls into his mouth.
import { sin, cos, min, max, abs, hypot, PI, clamp, mix, random, note, tune, hero, sparks, heart, heartPath, pinkHeart, sprite, cloud } from './gamestage.js';
import { W, H, STEP, start, step, cut, pop, blow, mouth } from './rope.js';
import { LEVELS } from './ropelevels.js';

const RIBBON = ['#ff6fa3', '#ffb3cf']; const SIZE = 108;
const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax; const dy = by - ay; const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return hypot(px - ax - dx * k, py - ay - dy * k); };
const cross = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) > 0 !== s(a, b, d) > 0 && s(c, d, a) > 0 !== s(c, d, b) > 0; };

export const chocoSprite = () => sprite(64, 64, (c) => {
  c.save(); c.shadowColor = 'rgb(70 20 40 / .45)'; c.shadowBlur = 7; c.shadowOffsetY = 3; const g = c.createLinearGradient(14, 12, 48, 54); g.addColorStop(0, '#a9623c'); g.addColorStop(0.5, '#7a3f24'); g.addColorStop(1, '#4e2413'); heart(c, 32, 32, 17.5, g); c.restore();
  c.strokeStyle = 'rgb(255 214 180 / .35)'; c.lineWidth = 1.6; heartPath(c, 32, 32, 13.6); c.stroke(); c.save(); heartPath(c, 32, 32, 17.5); c.clip(); c.strokeStyle = '#ffc6da'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 5; i += 1) { c.moveTo(8 + i * 11, 46); c.quadraticCurveTo(15 + i * 11, 36, 20 + i * 11, 28); } c.stroke(); c.restore();
  c.fillStyle = 'rgb(255 255 255 / .7)'; c.beginPath(); c.ellipse(22.5, 23, 5, 2.8, -0.65, 0, 7); c.fill();
});

export const COUNT = LEVELS.length;
export const standsLow = (level) => LEVELS[level - 1].chintu[1] > H / 2;
export function feed({ level, onHeart, onFed, onLost }) {
  const plan = LEVELS[level - 1]; let s = start(plan); const [fx, fy] = plan.chintu; const [mx, my] = mouth(s);
  const h = hero(SIZE); const dust = sparks(); const pink = pinkHeart(); const seat = cloud(150, '#d9b8ee');
  const choco = chocoSprite();
  const bow = sprite(40, 40, (c) => { c.save(); c.shadowColor = 'rgb(60 20 80 / .35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; const g = c.createLinearGradient(0, 8, 0, 32); g.addColorStop(0, '#ff9cc0'); g.addColorStop(1, '#f0487f'); c.fillStyle = g; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(20, 20); c.bezierCurveTo(20 + d * 6, 6, 20 + d * 19, 7, 20 + d * 17, 20); c.bezierCurveTo(20 + d * 19, 32, 20 + d * 6, 33, 20, 20); c.fill(); } c.restore(); c.fillStyle = '#ffd1e1'; c.beginPath(); c.arc(20, 20, 5, 0, 7); c.fill(); });
  const bubble = sprite(92, 92, (c) => { const g = c.createRadialGradient(38, 36, 8, 46, 46, 41); g.addColorStop(0, 'rgb(255 255 255 / .05)'); g.addColorStop(0.75, 'rgb(190 225 255 / .16)'); g.addColorStop(1, 'rgb(205 180 255 / .75)'); c.fillStyle = g; c.beginPath(); c.arc(46, 46, 40, 0, 7); c.fill(); c.strokeStyle = 'rgb(255 255 255 / .8)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgb(255 255 255 / .85)'; c.beginPath(); c.ellipse(29, 28, 9, 5, -0.8, 0, 7); c.fill(); c.beginPath(); c.arc(64, 63, 3, 0, 7); c.fill(); });
  const fan = sprite(96, 84, (c) => { // a little cloud that blows to the right
    cloud(74, '#9fb8f5', { top: '#f4f8ff' }).put(c, 42, 42, 1); c.strokeStyle = '#54407f'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const x of [38, 58]) { c.beginPath(); c.arc(x, 41, 4, PI + 0.2, -0.2); c.stroke(); } c.fillStyle = 'rgb(255 130 165 / .6)'; for (const x of [32, 65]) { c.beginPath(); c.ellipse(x, 49, 5, 3.4, 0, 0, 7); c.fill(); } c.fillStyle = '#7d2b52'; c.beginPath(); c.ellipse(49, 51, 4.2, 5, 0, 0, 7); c.fill(); });
  const lights = Array.from({ length: 26 }, () => [random(), random(), 1 + random() * 2.4, random() * 6]);

  let K = 1; let ox = 0; let oy = 0; let VW = W; let VH = H; let t = 0; let more = 0; let gulp = 0; let end = 0; let trail = []; let touched = false; let held = false; let down = null; const puffs = [];
  let lines = []; const loose = [];
  // Each ribbon is a soft chain between its bow and the chocolate
  const chain = (r) => { const n = max(4, Math.round(r.len / 13)); const [ax, ay] = s.at(r, s.t); return { n, piece: r.len / n, dots: Array.from({ length: n + 1 }, (_, i) => { const x = mix(ax, s.x, i / n); const y = mix(ay, s.y, i / n); return [x, y, x, y]; }) }; };
  const reset = () => { s = start(plan); lines = s.ropes.map(chain); loose.length = 0; more = gulp = end = 0; h.do('stand'); onHeart(0); };
  const swing = (l, a, b, dt) => { l.dots.forEach((p) => { const [x, y] = p; p[0] += (x - p[2]) * 0.985; p[1] += (y - p[3]) * 0.985 + 900 * dt * dt; p[2] = x; p[3] = y; }); for (let k = 0; k < 14; k += 1) { if (a) { l.dots[0][0] = a[0]; l.dots[0][1] = a[1]; } if (b) { l.dots.at(-1)[0] = b[0]; l.dots.at(-1)[1] = b[1]; } for (let i = 0; i < l.dots.length - 1; i += 1) { const p = l.dots[i]; const q = l.dots[i + 1]; const dx = q[0] - p[0]; const dy = q[1] - p[1]; const d = hypot(dx, dy) || 1; const f = (d - l.piece) / d / 2; p[0] += dx * f; p[1] += dy * f; q[0] -= dx * f; q[1] -= dy * f; } } if (a) { l.dots[0][0] = a[0]; l.dots[0][1] = a[1]; } if (b) { l.dots.at(-1)[0] = b[0]; l.dots.at(-1)[1] = b[1]; } };
  function snip(i, x, y) {
    if (!cut(s, i)) return; touched = true; const l = lines[i]; let at = 1; let best = 1e9; l.dots.forEach((p, n) => { const d = hypot(p[0] - x, p[1] - y); if (n && n < l.dots.length - 1 && d < best) { best = d; at = n; } });
    const up = { piece: l.piece, dots: l.dots.slice(0, at + 1).map((p) => [...p]), pin: s.ropes[i], t: 0 }; const low = { piece: l.piece, dots: l.dots.slice(at).map((p) => [...p]), tied: true, t: 0 }; loose.push(up, low);
    note(7 + (i % 3), { kind: 'triangle', loud: 0.12, long: 0.35 }); dust.add(x, y, 9, { colors: RIBBON, speed: 110, size: 4 });
  }
  function slash(a, b) { lines.forEach((l, i) => { if (s.ropes[i].cut) return; for (let n = 0; n < l.dots.length - 1; n += 1) if (cross(a, b, l.dots[n], l.dots[n + 1])) { snip(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; } }); }
  function tap(x, y) {
    if (s.bubble && hypot(x - s.x, y - s.y) < 48) { pop(s); return; }
    const f = s.fans.findIndex((q) => hypot(x - q.x, y - q.y) < 46); if (f >= 0) { blow(s, f); return; }
    let best = 20; let at = -1; lines.forEach((l, i) => { if (!s.ropes[i].cut) for (let n = 0; n < l.dots.length - 1; n += 1) { const d = near(x, y, ...l.dots[n].slice(0, 2), ...l.dots[n + 1].slice(0, 2)); if (d < best) { best = d; at = i; } } }); if (at >= 0) snip(at, x, y);
  }
  function hear() {
    for (const [what, i] of s.events.splice(0)) {
      if (what === 'heart') { const [x, y] = plan.hearts[i]; const n = s.got.filter(Boolean).length; note(9 + n * 2, { loud: 0.14 }); dust.add(x, y, 14, { kind: 'heart', colors: ['#ff6fa3', '#ffc2d8', '#fff'], speed: 140, size: 4 }); onHeart(n); }
      if (what === 'bubble') { note(8, { slide: 1.5, long: 0.5 }); dust.add(s.x, s.y, 8, { colors: ['#dff1ff'], speed: 70, fall: -40 }); }
      if (what === 'pop') { note(12, { long: 0.2, loud: 0.12 }); dust.add(s.x, s.y, 16, { colors: ['#dff1ff', '#e6d7ff'], speed: 190, size: 4, life: 0.5 }); }
      if (what === 'blow') { const f = s.fans[i]; f.puff = 1; touched = true; note(1, { loud: 0.07, slide: 0.5, long: 0.35 }); for (let k = 0; k < 7; k += 1) puffs.push({ x: f.x + cos(f.turn) * 40, y: f.y + sin(f.turn) * 40 + (random() - 0.5) * 34, vx: cos(f.turn) * (260 + random() * 160), vy: sin(f.turn) * 300, t: 0 }); }
      if (what === 'ring') { lines.push(chain(s.ropes[i])); note(6, { kind: 'triangle', long: 0.5, loud: 0.12 }); dust.add(s.x, s.y, 12, { colors: RIBBON, speed: 120, size: 4 }); }
      if (what === 'eaten') { gulp = 0.001; tune([5, 7, 9, 12]); dust.add(mx, my, 26, { kind: 'heart', colors: ['#ff6fa3', '#ffc2d8', '#ffe08a'], speed: 230, up: 90, life: 1.3 }); h.aim('yum', { lx: -0.3, ly: 0.46, rx: 0.42, ry: 0.46, front: true, blush: 1 }, { act: (a, q) => { if (q < 0.16) { a.mo = 1.1; a.mw = 0.22; } else if (q < 1.7) { a.mo = 0; a.ms = 0.9; a.mw = 0.1 + 0.05 * sin(q * 17); a.mx = 0.03 * sin(q * 17); a.eye = 0; a.belly += 0.04; a.tilt = sin(q * 8) * 0.04; } else { a.mo = 0.9; a.eye = 0; a.mw = 0.2; a.tilt = sin(q * 4) * 0.06; a.bend = sin(q * 4 - 0.7) * 0.12; } } }); }
      if (what === 'lost') { end = 0.001; note(4, { slide: 0.6, long: 0.6 }); h.aim('oh', { mo: 0.08, ms: -0.8, mw: 0.1, ba: -0.7, bl: 0.05, br: 0.05, dy: 0.5, lx: -0.7, ly: 0.75, rx: 0.76, ry: 0.75, bend: 0.1 }); }
    }
  }
  reset();
  const place = (x, y) => [(x - ox) / K, (y - oy) / K];
  return {
    size(w, hh) { VW = w; VH = hh; K = min(w / W, (hh - 74) / H, 1.3); ox = (w - W * K) / 2; oy = 74 + (hh - 74 - H * K) * 0.5; return 1; },
    down(x, y) { held = true; down = [...place(x, y), t]; trail = [[...place(x, y), t]]; },
    move(x, y) { if (!held) return; const p = [...place(x, y), t]; const q = trail.at(-1); if (hypot(p[0] - q[0], p[1] - q[1]) < 3) return; if (s.state === 'play') slash(q, p); trail.push(p); },
    up() { if (!held) return; held = false; const p = trail.at(-1); if (hypot(p[0] - down[0], p[1] - down[1]) < 12 && s.state === 'play') tap(down[0], down[1]); },
    again: reset,
    draw(ctx, dt) {
      t += dt; more += dt; while (more >= STEP) { more -= STEP; step(s); if (s.events.length) hear(); }
      lines.forEach((l, i) => { if (!s.ropes[i].cut) swing(l, s.at(s.ropes[i], s.t), [s.x, s.y], max(dt, 1 / 240)); });
      if (gulp) { const was = gulp; gulp += dt; if (was < 1.9 && gulp >= 1.9) onFed(s.got.filter(Boolean).length); } if (end) { end += dt; if (end > 1.1) { onLost?.(); reset(); } }
      // evening room of clouds and small lights
      const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2c1a63'); g.addColorStop(0.5, '#7a4aa8'); g.addColorStop(1, '#f59ab8'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      for (const [x, y, r, p] of lights) { ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * sin(t * 1.2 + p)); ctx.fillStyle = '#ffe9c4'; ctx.beginPath(); ctx.arc(x * VW, y * VH * 0.85, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(ox, oy); ctx.scale(K, K);
      for (const f of s.fans) { const a = 0.1 + 0.05 * sin(t * 3); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.turn); const b = ctx.createLinearGradient(30, 0, 190, 0); b.addColorStop(0, `rgb(255 255 255 / ${a})`); b.addColorStop(1, 'rgb(255 255 255 / 0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(190, -46); ctx.lineTo(190, 46); ctx.lineTo(30, 18); ctx.fill(); ctx.restore(); }
      for (const r of s.rings) if (!r.used) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(t * 0.25); ctx.strokeStyle = 'rgb(255 214 230 / .85)'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.arc(0, 0, r.r, 0, 7); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgb(255 190 215 / .1)'; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.fill(); }
      for (const r of s.ropes) if (r.move) { ctx.strokeStyle = 'rgb(255 255 255 / .3)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r.x - r.move[0], r.y - r.move[1]); ctx.lineTo(r.x + r.move[0], r.y + r.move[1]); ctx.stroke(); }
      seat.put(ctx, fx, fy + 24, 1, 0.8);
      // he looks at the chocolate and opens his mouth when it comes
      const d = hypot(s.x - mx, s.y - my); h.c.look = s.state === 'play' ? [clamp((s.x - mx) / 160, -1, 1), clamp((s.y - my) / 160, -1, 1)] : null;
      if (s.state === 'play') { if (d < 170) h.aim('open', { mo: 1.15, mw: 0.23, lx: -0.98, ly: -0.05, rx: 1.0, ry: -0.05, bl: 0.05, br: 0.05 }); else h.do('stand'); }
      const body = () => h.draw(ctx, fx, fy, dt);
      const ribbon = (dots, fade = 1) => { ctx.globalAlpha = fade; ctx.lineCap = ctx.lineJoin = 'round'; for (const [c, w] of [['rgb(70 20 90 / .25)', 9], [RIBBON[0], 6.5], [RIBBON[1], 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(dots[0][0], dots[0][1]); for (let i = 1; i < dots.length - 1; i += 1) ctx.quadraticCurveTo(dots[i][0], dots[i][1], (dots[i][0] + dots[i + 1][0]) / 2, (dots[i][1] + dots[i + 1][1]) / 2); ctx.lineTo(dots.at(-1)[0], dots.at(-1)[1]); ctx.stroke(); } ctx.globalAlpha = 1; };
      body();
      for (let i = loose.length - 1; i >= 0; i -= 1) { const l = loose[i]; l.t += dt; if (l.t > 0.8) { loose.splice(i, 1); continue; } swing(l, l.pin && s.at(l.pin, s.t), l.tied && s.state === 'play' ? [s.x, s.y] : null, max(dt, 1 / 240)); ribbon(l.dots, 1 - l.t / 0.8); }
      lines.forEach((l, i) => { if (!s.ropes[i].cut && s.state === 'play') ribbon(l.dots); });
      for (const r of [...s.ropes, ...s.rings.filter((x) => !x.used)]) { const [x, y] = s.at(r, s.t); bow.put(ctx, x, y, r.ring ? 0.8 : 1); }
      plan.hearts.forEach(([x, y], i) => { if (!s.got[i]) pink.put(ctx, x, y + sin(t * 2.4 + i) * 3, 1 + sin(t * 3 + i) * 0.05); });
      for (const b of s.bubbles) if (!b.used) bubble.put(ctx, b.x, b.y + sin(t * 1.8) * 3, 0.95);
      for (const [i, f] of s.fans.entries()) { f.puff = max(0, (f.puff || 0) - dt * 3.5); ctx.save(); ctx.translate(f.x, f.y); if (abs(f.turn) > PI / 2) ctx.scale(-1, 1); const q = 1 + sin(f.puff * PI) * 0.18; fan.put(ctx, sin(t * 2 + i) * 1.5 + f.puff * 6, 0, q); ctx.restore(); }
      for (let i = puffs.length - 1; i >= 0; i -= 1) { const p = puffs[i]; p.t += dt; if (p.t > 0.55) { puffs.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = 0.5 * (1 - p.t / 0.55); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 5 + p.t * 16, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      if (s.state === 'play' || end) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(clamp((s.x - s.px) * 0.12, -0.5, 0.5)); choco.put(ctx, 0, 0, 1); ctx.restore(); if (s.bubble) bubble.put(ctx, s.x, s.y, 0.95 + sin(t * 5) * 0.02, 0.95 - sin(t * 5) * 0.02); }
      dust.draw(ctx, dt);
      // the trail of the finger
      trail = trail.filter((p) => t - p[2] < 0.16); if (trail.length > 1) for (let i = 1; i < trail.length; i += 1) { ctx.strokeStyle = `rgb(255 255 255 / ${i / trail.length * 0.9})`; ctx.lineWidth = 7 * i / trail.length; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(trail[i - 1][0], trail[i - 1][1]); ctx.lineTo(trail[i][0], trail[i][1]); ctx.stroke(); } if (held && !trail.length) trail = [[...down]];
      if (level === 1 && !touched && t > 0.6) { const q = (t % 1.7) / 1.1; if (q < 1) { const x = mix(118, 242, q); const y = mix(158, 130, q); ctx.strokeStyle = 'rgb(255 255 255 / .55)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(118, 158); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = 'rgb(255 255 255 / .35)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); } }
      ctx.restore();
    },
  };
}

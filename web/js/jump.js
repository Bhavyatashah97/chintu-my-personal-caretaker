// Chintu Jump: he hops from cloud to cloud up to the moon. Nobody can lose: when he falls, his umbrella opens.
import { sin, cos, min, max, abs, PI, clamp, mix, random, note, tune, hero, sparks, star, goldStar, sprite, cloud } from './gamestage.js';

const W = 360; const G = 1350; const JUMP = 760; const SIZE = 88;
// [top of the sky, middle, bottom, shade of the clouds, hills]
const SKIES = [
  [['#1b1147', '#5a3fa0', '#ff9fb8'], '#cdb8f2', ['#7d5cb8', '#5b3f97']],
  [['#081a3f', '#1f5f8f', '#8be0d0'], '#b5dff0', ['#2f7f95', '#1d5a78']],
  [['#3b1a5e', '#c75a9a', '#ffd3a0'], '#f7c3d8', ['#c8689c', '#93457f']],
  [['#0d1030', '#3a3f9c', '#b7a6ff'], '#c3c5fb', ['#5557ad', '#393a86']],
];
const rnd = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

export function jump({ level, onStar, onRise, onMoon }) {
  const [sky, shade, hills] = SKIES[(level - 1) % SKIES.length]; const goal = 2300 + level * 550; const r = rnd(level * 97 + 5);
  const h = hero(SIZE); const dust = sparks(); const gold = goldStar();
  const art = { soft: [cloud(104, shade), cloud(104, shade, { face: true }), cloud(86, shade)], puff: cloud(92, '#c9d6ff', { top: '#f3f6ff' }), hop: cloud(100, '#ff8fb5', { top: '#ffe3ee', face: true }), land: cloud(250, shade), back: cloud(150, shade) };
  const moon = sprite(300, 300, (c) => {
    const g = c.createRadialGradient(150, 150, 60, 150, 150, 150); g.addColorStop(0, 'rgb(255 240 190 / .75)'); g.addColorStop(1, 'rgb(255 240 190 / 0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 300);
    const f = c.createRadialGradient(120, 115, 10, 150, 150, 92); f.addColorStop(0, '#fffbe6'); f.addColorStop(0.7, '#ffeaa8'); f.addColorStop(1, '#f7cf74'); c.fillStyle = f; c.beginPath(); c.arc(150, 150, 88, 0, 7); c.fill();
    c.fillStyle = 'rgb(233 183 84 / .32)'; for (const [x, y, s] of [[105, 118, 12], [192, 108, 9], [205, 178, 14], [112, 192, 9], [160, 82, 6]]) { c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
    c.strokeStyle = '#9a6b2f'; c.lineWidth = 4; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.arc(150 + d * 27, 148, 9, 0.2, PI - 0.2); c.stroke(); } c.beginPath(); c.arc(150, 164, 7, 0.2, PI - 0.2); c.stroke(); c.fillStyle = 'rgb(255 130 130 / .45)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(150 + d * 45, 164, 9, 6, 0, 0, 7); c.fill(); }
  });

  // The way up. y is the height above the ground, always growing.
  const clouds = [{ x: 180, y: 0, w: 400, kind: 'land', t: 9, gone: 0, seed: 0 }]; const stars = [];
  for (let y = 105, x = 180, n = 0; y < goal - 70; n += 1) {
    const hard = min(1, y / goal * 0.7 + level * 0.06); x = clamp(x + (r() < 0.5 ? -1 : 1) * (70 + r() * 110), 58, W - 58); if (n && abs(x - clouds.at(-1).x) < 40) x = x > 180 ? x - 95 : x + 95;
    const roll = r(); const kind = n > 3 && roll < 0.12 ? 'hop' : n > 4 && roll < 0.12 + hard * 0.25 ? 'puff' : 'soft'; const move = kind === 'soft' && n > 5 && r() < hard * 0.4 ? 40 + r() * 35 : 0;
    clouds.push({ x: move ? clamp(x, 100, W - 100) : x, y, w: kind === 'puff' ? 80 : 90, kind, art: Math.floor(r() * 3), move, seed: r() * 6, t: 9, gone: 0 });
    if (n % 2 || kind === 'hop') { const up = kind === 'hop' ? 3 : 1; for (let i = 0; i < up; i += 1) stars.push({ x: clamp(x + (kind === 'hop' ? 0 : (r() - 0.5) * 60), 30, W - 30), y: y + 95 + i * 62, got: false, seed: r() * 6 }); }
    y += mix(88, 138, hard) * (0.85 + r() * 0.3) * (kind === 'hop' ? 1.75 : 1);
  }
  while (stars.at(-1)?.y > goal - 110) stars.pop();
  const far = Array.from({ length: 70 }, () => [r() * W, r() * 1200, 0.6 + r() * 1.6, r() * 6]);
  const drift = Array.from({ length: 5 }, (_, i) => [r() * W, i * 260 + r() * 120, 0.5 + r() * 0.5, 5 + r() * 8]);

  let H = 640; let cam = -120; let t = 0; let left = 0; let score = 0; let held = null; let dir = 0; let hops = 0; let told = -1; let moved = 0; let lastTop = 0;
  const me = { x: 180, y: 0, vx: 0, vy: JUMP, aim: 180, mode: 'jump', turn: 0 };
  const cx = (c) => c.x + (c.move ? sin(t * 1.1 + c.seed) * c.move : 0);

  function land(c) {
    const big = c.kind === 'hop'; me.y = c.y; me.vy = big ? JUMP * 1.42 : JUMP; me.mode = 'jump'; c.t = 0; if (c.kind === 'puff') c.gone = 0.001;
    if (c.y > lastTop + 1) { hops = (hops + 1) % 11; lastTop = c.y; } else hops = max(0, hops - 1);
    note(hops, { loud: 0.13 }); if (big) tune([5, 7, 9, 12], 0.06);
    h.c.push('sy', -3.2).push('sx', 2).push('belly', 1.2); dust.add(me.x, -c.y, big ? 14 : 6, { colors: ['#fff', shade], speed: big ? 150 : 80, size: 5, life: 0.6, up: 20, kind: big ? 'heart' : 'dot', ...(big && { colors: ['#ff8fb5', '#fff'] }) });
  }
  function tick(dt) {
    t += dt;
    if (me.mode === 'won') { left += dt; cam += (goal - H * 0.6 - cam) * min(1, dt * 2.5); return; }
    if (dir) { me.aim = clamp(me.aim + dir * 430 * dt, 20, W - 20); moved += dt; }
    const before = me.x; me.x += clamp((me.aim - me.x) * min(1, dt * 13), -900 * dt, 900 * dt); me.vx = (me.x - before) / dt;
    const was = me.y;
    if (me.mode === 'float') { me.vy = mix(me.vy, -135, min(1, dt * 5)); } else me.vy -= G * dt;
    me.y += me.vy * dt;
    if (me.vy < 0) for (const c of clouds) if (c.gone < 0.3 && was >= c.y - 1 && me.y <= c.y && abs(me.x - cx(c)) < c.w / 2 + 14) { land(c); break; }
    if (me.vy < 0 && was >= goal && me.y <= goal && abs(me.x - 180) < 95) { me.y = goal; me.mode = 'won'; h.do('up'); tune([5, 7, 9, 10, 12, 14]); dust.add(180, -goal - 40, 60, { kind: 'star', speed: 330, life: 1.8, up: 120, size: 7 }); onMoon(score); return; }
    for (const s of stars) if (!s.got && abs(s.x - me.x) < 36 && abs(s.y - me.y - 36) < 46) { s.got = true; score += 1; note(12 + score % 4, { loud: 0.1, long: 0.7 }); dust.add(s.x, -s.y, 10, { kind: 'star', speed: 120, size: 4 }); onStar(score); }
    for (const c of clouds) { c.t = (c.t ?? 9) + dt; if (c.gone) { c.gone += dt; if (c.gone > 5) c.gone = 0; } }
    if (me.mode === 'jump' && me.y < cam - 10 && me.vy < 0) { me.mode = 'float'; me.vy = -260; note(3, { slide: 0.6, long: 0.8 }); }
    const want = me.y - H * (me.mode === 'float' ? 0.5 : 0.42); if (want > cam || me.mode === 'float') cam += (want - cam) * min(1, dt * (me.mode === 'float' ? 3.2 : 6)); cam = max(cam, -min(130, H * 0.17));
    const rise = Math.floor(clamp(me.y / goal, 0, 1) * 100); if (rise !== told) { told = rise; onRise(rise / 100); }
    if (me.mode === 'float') h.do('float'); else if (me.vy > 60) h.aim('rise', { lx: -0.95, ly: -0.2, rx: 0.98, ry: -0.2, mo: 0.8, dy: -0.6, f1y: 0.04, f2y: 0.04, f1r: 0.4, f2r: -0.4, still: 0 }); else h.aim('fall', { lx: -1.05, ly: 0.12, rx: 1.08, ry: 0.12, mo: 0.45, mr: 0.4, dy: 0.7, bl: 0.05, br: 0.05, f1x: -0.06, f2x: 0.06, f1y: 0.1, f2y: 0.1, still: 0 });
    h.c.vx = me.vx / 60; me.turn = mix(me.turn, clamp(me.vx / 1500, -0.22, 0.22), min(1, dt * 9));
  }
  let paint; let wide = W;
  return {
    size(w, hh) { const k = min(w / W, 1.35, hh / 560); H = hh / k; wide = w / k; return k; },
    down(x) { held = x; }, up() { held = null; }, move(x) { if (held === null) return; const d = (x - held) * 1.45; held = x; moved += abs(d) / 200; me.aim = clamp(me.aim + d, 20, W - 20); },
    key(k, on) { const d = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[k]; if (!d) return false; dir = on ? d : dir === d ? 0 : dir; return true; },
    draw(ctx, dt) {
      for (let n = 0; n < 2; n += 1) tick(dt / 2 || 1e-4);
      const side = (wide - W) / 2; const climb = clamp(cam / goal, 0, 1);
      paint = ctx.createLinearGradient(0, -H * (0.2 + (1 - climb) * 0.9), 0, H * (1.05 + climb * 1.0)); paint.addColorStop(0, sky[0]); paint.addColorStop(0.55, sky[1]); paint.addColorStop(1, sky[2]); ctx.fillStyle = paint; ctx.fillRect(0, 0, wide, H);
      ctx.fillStyle = '#fff'; for (const [x, y, s, p] of far) { const yy = (y + cam * 0.12) % 1200; if (yy > H) continue; ctx.globalAlpha = (0.35 + climb * 0.5) * (0.55 + 0.45 * sin(t * 1.4 + p)); ctx.beginPath(); ctx.arc(x / W * wide, yy, s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      for (const [x, y, s, v] of drift) { const yy = (y + cam * 0.3) % 1350 - 80; ctx.globalAlpha = 0.28; art.back.put(ctx, (x + t * v) % (wide + 200) - 100, yy, s * 1.3); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(side, H + cam);
      // hills near the ground
      if (cam < 500) for (const [i, c] of hills.entries()) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-side - 10, 400); for (let x = -side - 10; x <= wide + 24; x += 12) ctx.lineTo(x, -cam * (i ? 0.1 : 0.25) - 50 + i * 40 + sin(x / 70 + i * 2) * 22 + sin(x / 31 + i) * 6); ctx.lineTo(wide + 24, 400); ctx.fill(); }
      // the moon
      if (cam + H > goal - 200) moon.put(ctx, 180, -goal + 78 + sin(t) * 2, 1);
      for (const c of clouds) {
        if (c.y < cam - 90 || c.y > cam + H + 90) continue; const soft = c.t < 0.5 ? sin(c.t * 22) * (0.5 - c.t) * 14 : 0; const fade = c.gone ? clamp(1 - c.gone * 3, 0, 1) + clamp((c.gone - 4.4) * 1.7, 0, 1) : 1; ctx.globalAlpha = fade;
        if (c.kind === 'land') { for (const d of [-150, 150, 0]) art.land.put(ctx, 180 + d, 42 + soft * 0.4, 1.15, 0.9); } else { const s = c.kind === 'soft' ? art.soft[c.art] : art[c.kind]; s.put(ctx, cx(c), -c.y + s.h * 0.27 + soft + sin(t * 1.3 + c.seed) * 1.5, 1 + (1 - fade) * 0.25, 1 - soft * 0.012); }
        ctx.globalAlpha = 1;
      }
      for (const s of stars) if (!s.got && s.y > cam - 30 && s.y < cam + H + 30) gold.put(ctx, s.x, -s.y + sin(t * 2.2 + s.seed) * 4, 1 + sin(t * 3 + s.seed) * 0.06, 1);
      dust.draw(ctx, dt);
      if (me.mode === 'won') { if (left > 1.6) h.do('dance'); if (left % 0.6 < dt) dust.add(60 + random() * 240, -goal - random() * 200, 8, { kind: 'star', speed: 120, life: 1.4 }); }
      h.draw(ctx, me.x, -me.y + 3 + (me.mode === 'won' && left < 1.6 ? -abs(sin(left * 6)) * 26 : 0), dt, me.turn);
      ctx.restore();
      // the first time: a finger shows what to do
      if (level === 1 && moved < 0.6 && t > 0.5) { const x = wide / 2 + sin(t * 2.4) * 62; const y = H - 74; ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgb(255 255 255 / .5)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wide / 2 - 78, y); ctx.lineTo(wide / 2 + 78, y); for (const d of [-1, 1]) { ctx.moveTo(wide / 2 + d * 66, y - 11); ctx.lineTo(wide / 2 + d * 79, y); ctx.lineTo(wide / 2 + d * 66, y + 11); } ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill(); ctx.fillStyle = 'rgb(255 255 255 / .3)'; ctx.beginPath(); ctx.arc(x, y, 27, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    },
  };
}

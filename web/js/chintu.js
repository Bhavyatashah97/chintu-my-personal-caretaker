// Chintu, alive. His body, arms, hands and shoes are small pictures, his face is drawn here.
// Every part follows its aim like a soft spring, so nothing jumps from one picture to another.
// Units: his body is about 2 wide and 2 high, y goes down, his feet stand at 1.15.
const PARTS = { // the width of the picture and its middle, in his units
  body: [2.1, 0.02, 0.1], bulb: [2.4, 0, 0], baby: [1.9, 0.04, 0.1], leaf: [0.62, 0.36, -0.9], mitt: [0.44, 0, 0.05], palm: [0.6, 0, -0.05], fist: [0.3, 0, 0],
  shoe: [0.62, 0, 0], shoe45: [0.62, 0, 0], sole: [0.62, 0, 0], bowl: [0.9, 0, -0.1], bell: [0.92, 0, 0], glass: [0.72, 0, -0.1], umbrella: [1.75, 0, 0], heart: [0.72, 0, 0], pillow: [1.05, 0, 0], brush: [0.74, -0.1, 0],
};
const pics = {};
export const load = (path) => Promise.all(Object.keys(PARTS).map((n) => pics[n] || new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => { pics[n] = i; done(); }; i.src = path(n); })));

const INK = '#231534'; const MOUTH = '#7d1828'; const VIO = '#6d4bff'; const BROW = '#6b3f2e';
const { sin, cos, abs, min, max, hypot, atan2, PI, exp, sqrt } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
export const rest = {
  yaw: 0, pitch: 0, tilt: 0, bend: 0, sx: 1, sy: 1, belly: 0, // where he turns and how soft his body is
  lx: -0.8, ly: 0.63, rx: 0.86, ry: 0.63, lt: 0, rt: 0, // both hands, and their turn
  eye: 1, wink: 1, arc: 1, dx: 0, dy: 0, big: 1, // eyes: open 0 to 1, closed curve 1 happy or -1 sleepy, where they look
  bl: 0, br: 0, ba: 0, // eyebrows
  mw: 0.17, mo: 0.62, ms: 1, mr: 0, mx: 0, // mouth: width, open, smile, round
  blush: 0.85, glasses: 0, f1x: 0, f1y: 0, f1r: 0, f2x: 0, f2y: 0, f2r: 0, leaf: 0, prop: 1,
};
const SOFT = { bend: [90, 7], leaf: [130, 6], belly: [170, 11], sx: [260, 15], sy: [260, 15], tilt: [130, 14], yaw: [90, 15], pitch: [100, 15], eye: [900, 52], wink: [900, 52], dx: [320, 30], dy: [320, 30], mo: [420, 30], mw: [340, 28], ms: [260, 26], f1x: [600, 44], f1y: [600, 44], f2x: [600, 44], f2y: [600, 44], bl: [260, 18], br: [260, 18] };
const HAND = [150, 15];

export class Chintu {
  constructor(canvas, { kind = 'clove', size = 150, room = 1.5 } = {}) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.kind = kind; this.room = room;
    this.now = { ...rest }; this.speed = Object.fromEntries(Object.keys(rest).map((k) => [k, 0])); this.pose = {}; this.act = null; this.t = Math.random() * 9; this.nextBlink = 1; this.eyes = ''; this.hold = null; this.fists = false; this.seed = Math.random() * 100; this.talk = 0; this.mini = document.createElement('canvas'); this.sizeTo(size);
  }

  // size: how many pixels high he is. The canvas is wider, so raised arms and the umbrella fit.
  sizeTo(size) {
    const dpr = min(2.5, window.devicePixelRatio || 1); this.size = size; this.u = (size / 2.25) * dpr; this.w = size * this.room; const px = Math.round(this.w * dpr);
    this.canvas.width = this.canvas.height = px; Object.assign(this.canvas.style, { width: `${this.w}px`, height: `${this.w}px` });
    this.mini.width = this.mini.height = Math.ceil(2.5 * this.u); this.foot = 0.9; // his feet stand at 90% of the canvas
  }

  // A new aim: only what differs from standing still. `act` changes the aim with time, for waving, chewing and so on.
  be(pose = {}, { act = null, hold = null, eyes = '', fists = !!hold } = {}) { this.pose = pose; this.act = act; this.hold = hold; this.eyes = eyes; this.fists = fists; this.since = 0; return this; }

  push(part, force) { this.speed[part] += force; return this; } // a small bump, the springs do the rest

  step(dt) {
    dt = min(dt, 0.05); this.t += dt; this.since = (this.since || 0) + dt; const t = this.t + this.seed;
    const aim = { ...rest, ...this.pose };
    // he is never quite still: he breathes, sways and his hands float a little
    const calm = this.pose.still ?? 1;
    aim.belly += sin(t * 2.3) * 0.022; aim.sy += sin(t * 2.3) * 0.008; aim.bend += (sin(t * 0.9) * 0.03 + sin(t * 1.7 + 1) * 0.014) * calm; aim.tilt += sin(t * 0.8) * 0.014 * calm; aim.yaw += sin(t * 0.55) * 0.05 * calm;
    aim.lx += sin(t * 1.6) * 0.02; aim.ly += sin(t * 2.3 + 0.5) * 0.022; aim.rx += sin(t * 1.5 + 2) * 0.02; aim.ry += sin(t * 2.3 + 1.2) * 0.022;
    aim.bl += sin(t * 0.7) * 0.012; aim.br += sin(t * 0.6 + 2) * 0.014;
    if (this.look) { aim.dx += this.look[0]; aim.dy += this.look[1]; aim.yaw += this.look[0] * 0.35; aim.pitch += this.look[1] * 0.3; }
    this.act?.(aim, this.since, t);
    if (this.talk > 0) { this.talk -= dt; aim.mo = clamp(0.3 + 0.38 * sin(t * 19) + 0.24 * sin(t * 31 + 1), 0.05, 0.9); aim.mw += sin(t * 13) * 0.03; aim.bl += 0.02 * sin(t * 6); aim.br += 0.02 * sin(t * 6); }
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.shut = 0.13; this.nextBlink = Math.random() < 0.22 ? 0.3 : 1.8 + Math.random() * 3.4; }
    if (this.shut > 0) { this.shut -= dt; aim.eye = min(aim.eye, 0); }
    // the leaf and the tip hang behind when he moves
    const v = this.speed; aim.leaf += -v.bend * 0.6 - v.tilt * 0.5 - (this.vx || 0) * 0.05; aim.bend += clamp(-(this.vx || 0) * 0.02, -0.25, 0.25);
    for (let n = 0, h = dt / 3; n < 3; n++) for (const k in rest) { const [stiff, damp] = SOFT[k] || HAND; v[k] += (stiff * (aim[k] - this.now[k]) - damp * v[k]) * h; this.now[k] += v[k] * h; }
    return this;
  }

  part(name, x, y, turn = 0, sx = 1, sy = 1, ctx = this.ctx) {
    const i = pics[name]; if (!i?.width) return; const [w, cx, cy] = PARTS[name];
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(sx, sy); ctx.drawImage(i, cx - w / 2, cy - w / 2, w, w); ctx.restore();
  }

  sway(y) { const h = max(0, (0.95 - y) / 1.85); return this.now.bend * h * h; } // how far the soft body leans at this height

  draw() {
    const { ctx, now: q, u } = this; const c = this.canvas; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.lineCap = ctx.lineJoin = 'round';
    ctx.setTransform(u, 0, 0, u, c.width / 2, c.height * this.foot - 1.15 * u);
    ctx.translate(0, 1.15); ctx.rotate(q.tilt); ctx.scale(q.sx, q.sy); ctx.translate(0, -1.15);
    if (this.kind === 'baby') { this.skin('baby'); this.shoes(0.24, 0.86, 0.72); this.face(0.09, { baby: true }); return this; }
    if (this.kind === 'bulb') { this.skin('bulb'); this.shoes(0.3, 1.06); this.part('leaf', this.sway(-0.95) + 0.05 - 0.3, -0.93 + 0.79, q.leaf * 0.3); this.face(0.13, { bulb: true }); return this; }
    const arms = [this.arm(-1, q.lx, q.ly, q.lt), this.arm(1, q.rx, q.ry, q.rt)];
    if (this.hold === 'umbrella') { const [x, y] = arms[1].palm; this.part('umbrella', x - 0.06, y - 0.62, -0.06 - q.tilt * 0.5); }
    for (const a of arms) if (!a.front) a.draw();
    if (!this.pose.sit) this.legs();
    this.skin('body'); { const x = 0.33 + this.sway(-0.8); ctx.save(); ctx.translate(x, -0.8); ctx.rotate(q.leaf + q.bend * 0.8); this.part('leaf', -0.33, 0.8); ctx.restore(); }
    if (this.pose.sit) this.shoes(0.33, 1.0); else this.shoes(0.285, 1.04);
    this.face(0);
    if (this.band) this.headband();
    const [L, R] = arms.map((a) => a.palm); const s = clamp(q.prop, 0, 1.2);
    if (this.hold === 'bowl') this.part('bowl', q.lx * 0.5, L[1] + 0.02, 0, s, s);
    if (this.hold === 'pillow') this.part('pillow', 0.03, 0.62, sin(this.t) * 0.03, s, s);
    if (this.hold === 'keys') this.keyboard(s);
    if (this.hold === 'heart') { const b = s * (1 + 0.07 * max(0, sin(this.t * 7))); this.part('heart', (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 0.06, 0, b, b); }
    if (this.hold === 'glass') this.part('glass', R[0] - 0.1, R[1] - 0.08, q.rt, s, s);
    if (this.hold === 'bell') this.part('bell', R[0], R[1], q.rt, s, s);
    if (this.hold === 'brush') this.part('brush', R[0] - 0.3, R[1] - 0.05, 0.1 + q.rt, -s, s);
    for (const a of arms) if (a.front) a.draw();
    return this;
  }

  // The body in thin slices: every slice moves a little, so he bends like jelly
  skin(name) {
    const i = pics[name]; if (!i?.width) return; const { ctx, now: q, u, mini } = this; const m = mini.getContext('2d'); const [w, cx, cy] = PARTS[name]; const size = Math.ceil(w * u); const wide = mini.width; m.clearRect(0, 0, wide, wide);
    const N = 56; const src = i.height / N; const dst = size / N; const mid = wide / 2; const tight = 1 - abs(q.yaw) * 0.05;
    for (let k = 0; k < N; k++) { const y = cy - w / 2 + ((k + 0.5) / N) * w; const f = tight * (1 + q.belly * exp(-(((y - 0.38) / 0.42) ** 2))); m.drawImage(i, 0, k * src, i.width, min(src + 1, i.height - k * src), mid + (this.sway(y) - w / 2 * f) * u, Math.round(k * dst), size * f, Math.ceil(dst) + 1); }
    ctx.drawImage(mini, cx - mid / u, cy - w / 2, wide / u, wide / u);
  }

  shoes(gap, y, k = 1) {
    const { now: q } = this; const side = abs(q.yaw) > 0.32; const flip = q.yaw < 0 ? -1 : 1;
    for (const [g, x, up, r] of [[-1, q.f1x, q.f1y, q.f1r], [1, q.f2x, q.f2y, q.f2r]]) this.part(this.pose.sit ? 'sole' : side ? 'shoe45' : 'shoe', 0.015 + g * gap * (side ? 0.85 : 1) + x, y - up, r, k * (side ? flip : 1), k);
  }

  legs() { const { now: q } = this; for (const [g, x, up] of [[-1, q.f1x, q.f1y], [1, q.f2x, q.f2y]]) this.tube([[0.015 + g * 0.25, 0.8], [0.015 + g * 0.26 + x * 0.4, 0.9 - up * 0.4], [0.015 + g * 0.27 + x, 1.0 - up]], 0.095, 0.095); }

  // A soft round limb: one smooth curve, lit from the upper left like his body
  tube(points, from, to, shade = false) {
    const { ctx, u } = this; const [a, m, b] = points; const N = 16; const line = [];
    for (let i = 0; i <= N; i++) { const t = i / N; const v = 1 - t; line.push([v * v * a[0] + 2 * v * t * m[0] + t * t * b[0], v * v * a[1] + 2 * v * t * m[1] + t * t * b[1], from + (to - from) * t]); }
    const paint = (color, k, dx, dy) => { ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i <= N * 3; i++) { const n = Math.min(N - 1, Math.floor(i / 3)); const f = i / 3 - n; const [p, q] = [line[n], line[n + 1]]; const r = (p[2] + (q[2] - p[2]) * f) * k; const x = p[0] + (q[0] - p[0]) * f + dx * r; const y = p[1] + (q[1] - p[1]) * f + dy * r; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 2 * PI); } ctx.fill(); };
    ctx.save(); if (shade) { ctx.shadowColor = 'rgb(84 44 110 / .34)'; ctx.shadowBlur = 0.085 * u; ctx.shadowOffsetY = 0.03 * u; } paint('#e4d8c9', 1, 0, 0); ctx.restore();
    paint('#ece2d3', 0.95, -0.03, -0.04); paint('#f2eadc', 0.88, -0.07, -0.08); paint('#f7f0e4', 0.76, -0.12, -0.15); paint('#fbf6ec', 0.56, -0.18, -0.26); paint('#fffcf6', 0.3, -0.3, -0.5);
  }

  // Shoulder, elbow and hand. The elbow finds its own place, so every hand position gives a natural arm.
  arm(g, hx, hy, twist) {
    const { ctx, now: q } = this; const sx = g * 0.66 + this.sway(0.3) + q.yaw * 0.05; const sy = 0.3; hx += this.sway(hy) * 0.7;
    let dx = hx - sx; let dy = hy - sy; const d = max(0.06, hypot(dx, dy)); const one = 0.27; const pull = max(1, d / (one * 1.98)); const len = one * pull;
    const base = atan2(dy, dx); const open = Math.acos(clamp(d / (2 * len), -1, 1)); const try_ = [base + open, base - open].map((a) => [sx + cos(a) * len, sy + sin(a) * len]);
    const [ex, ey] = try_.sort((a, b) => g * b[0] + b[1] * 0.55 - (g * a[0] + a[1] * 0.55))[0];
    dx = hx - ex; dy = hy - ey; const a2 = atan2(dy, dx); const front = this.pose.back !== g && (this.pose.front ?? abs(hx) < 0.72); const thin = 1 / sqrt(pull);
    const px = hx + cos(a2) * 0.05; const py = hy + sin(a2) * 0.05; const mid = [ex * 1.32 - (sx + hx) * 0.16, ey * 1.32 - (sy + hy) * 0.16];
    return { front, palm: [px, py], draw: () => {
      this.tube([[sx, sy], mid, [hx, hy]], 0.112 * thin, 0.098 * thin, front);
      ctx.save(); if (front) { ctx.shadowColor = 'rgb(84 44 110 / .3)'; ctx.shadowBlur = 0.07 * this.u; ctx.shadowOffsetY = 0.025 * this.u; }
      if (this.fists) this.part('fist', px, py, 0, 1.08, 1.08); else if (sin(a2) < -0.35 && !front) this.part('palm', px, py, clamp(a2 + PI / 2, -0.9, 0.9) + twist, g, 1); else this.part('mitt', px, py, (a2 - PI / 2) * 0.85 + twist, g, 1);
      ctx.restore();
    } };
  }

  // Everything on the face slides over a ball, so he can turn his head
  spot(x, y, r = 0.8) { const { now: q } = this; const a = Math.asin(clamp((x - 0.03) / 0.95, -1, 1)) + q.yaw; const yy = y + q.pitch * 0.2 + abs(sin(q.yaw)) * 0.01; return [0.03 + sin(a) * 0.95 * (r / 0.8) + this.sway(yy) * 0.95, yy, max(0.3, cos(a) / cos(a - q.yaw))]; }

  face(down, { bulb = false, baby = false } = {}) {
    const { ctx, now: q } = this; const k = baby ? 0.72 : bulb ? 0.92 : 1; const mid = 0.085; const at = (x, y, r) => this.spot(mid + x * k, y * k + down, r);
    const oval = (x, y, a, b, turn = 0) => { ctx.beginPath(); ctx.ellipse(x, y, max(0.001, a), max(0.001, b), turn, 0, 7); };
    // cheeks
    for (const g of [-1, 1]) { const [x, y, f] = at(g * 0.555, 0.235); ctx.globalAlpha = clamp(q.blush, 0, 1); ctx.fillStyle = '#ff9aa8'; oval(x, y, 0.092 * f * k, 0.062 * k); ctx.fill(); ctx.globalAlpha = 1; }
    this.mouth(...at(q.mx, 0.335), k);
    // eyes
    const E = 0.28; const R = 0.27;
    for (const g of [-1, 1]) {
      const [x0, y0, f] = at(g * E, 0); const open = clamp(g < 0 ? q.eye : min(q.eye, q.wink), 0, 1.25); const x = x0 + q.dx * 0.075 * f; const y = y0 + q.dy * 0.07; const a = 0.143 * f * k * q.big; const b = 0.182 * k * q.big;
      if (this.eyes === 'dizzy') { ctx.strokeStyle = INK; ctx.lineWidth = 0.03; ctx.beginPath(); for (let i = 0; i < 70; i++) { const n = i / 7; const s = n * 0.0145; const o = n * 1.15 + this.t * 5 * g; ctx.lineTo(x0 + cos(o) * s * f, y0 + sin(o) * s); } ctx.stroke(); continue; }
      if (this.eyes === 'heart') { const s = 0.17 * k * (1 + 0.1 * sin(this.t * 8)); ctx.fillStyle = '#ff3f6d'; ctx.beginPath(); ctx.moveTo(x0, y0 + s); ctx.bezierCurveTo(x0 - s * 1.7, y0 - s * 0.1, x0 - s * 0.9, y0 - s * 1.25, x0, y0 - s * 0.4); ctx.bezierCurveTo(x0 + s * 0.9, y0 - s * 1.25, x0 + s * 1.7, y0 - s * 0.1, x0, y0 + s); ctx.fill(); ctx.fillStyle = '#fff'; oval(x0 - s * 0.45, y0 - s * 0.4, s * 0.16, s * 0.12, -0.6); ctx.fill(); continue; }
      if (open < 0.16) { ctx.strokeStyle = INK; ctx.lineWidth = 0.05 * k; const h = 0.085 * q.arc * k; ctx.beginPath(); ctx.moveTo(x - 0.112 * f * k, y + h * 0.6); ctx.quadraticCurveTo(x, y - h * 1.6, x + 0.112 * f * k, y + h * 0.6); ctx.stroke(); continue; }
      ctx.save(); ctx.translate(x, y); ctx.scale(1, min(1.12, open)); const ink = ctx.createLinearGradient(0, -b, 0, b); ink.addColorStop(0, '#1c1029'); ink.addColorStop(0.5, '#2c1a49'); ink.addColorStop(1, '#6a45cf'); ctx.fillStyle = ink; oval(0, 0, a, b); ctx.fill();
      const glow = ctx.createRadialGradient(q.dx * 0.03, b * 0.62, 0.01, 0, b * 0.6, b * 0.7); glow.addColorStop(0, 'rgb(150 112 255 / .95)'); glow.addColorStop(1, 'rgb(122 79 214 / 0)'); ctx.save(); oval(0, 0, a, b); ctx.clip(); ctx.fillStyle = glow; ctx.fillRect(-a, -b, 2 * a, 2 * b); ctx.restore();
      ctx.fillStyle = '#fff'; const n = 1 + 0.05 * sin(this.t * 3 + g); oval(-a * 0.3 + q.dx * 0.02, -b * 0.4 + q.dy * 0.02, a * 0.37 * n, b * 0.34 * n); ctx.fill(); oval(a * 0.36 + q.dx * 0.02, b * 0.33 + q.dy * 0.02, a * 0.18, b * 0.16); ctx.fill(); ctx.restore();
    }
    if (baby) return;
    // eyebrows
    if (!bulb) for (const [g, up] of [[-1, q.bl], [1, q.br]]) { const y = -0.395 - up; const p = [[0.17, 0.02 - q.ba * 0.07], [0.27, -0.022], [0.37, 0.012 + q.ba * 0.05]].map(([x, v]) => at(g * x * 0.93, y + v)); ctx.strokeStyle = BROW; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.quadraticCurveTo(p[1][0], p[1][1] * 2 - (p[0][1] + p[2][1]) / 2, p[2][0], p[2][1]); ctx.stroke(); ctx.strokeStyle = 'rgb(255 220 190 / .28)'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1] - 0.012); ctx.quadraticCurveTo(p[1][0], p[1][1] * 2 - (p[0][1] + p[2][1]) / 2 - 0.012, p[2][0], p[2][1] - 0.012); ctx.stroke(); }
    // glasses, they stand a little in front of the face
    const gy = q.glasses * 0.12; const ring = [-1, 1].map((g) => { const [x, y, f] = at(g * E, gy, 0.86); return [x, y, f * R * k]; }); const [a, b] = ring;
    ctx.fillStyle = 'rgb(255 255 255 / .13)'; for (const [x, y, w] of ring) { oval(x, y, w, R * k, -0.06); ctx.fill(); }
    const frame = () => { ctx.beginPath(); for (const [x, y, w] of ring) { ctx.moveTo(x + w * cos(-0.06), y + w * sin(-0.06)); ctx.ellipse(x, y, w, R * k, -0.06, 0, 2 * PI); } ctx.moveTo(a[0] + a[2], a[1] - 0.012); ctx.lineTo(b[0] - b[2], b[1] - 0.012); if (a[0] - a[2] > -0.86) { ctx.moveTo(a[0] - a[2], a[1] - 0.02); ctx.lineTo(max(-0.84, a[0] - a[2] - 0.15) + this.sway(0), a[1] - 0.045); } if (b[0] + b[2] < 0.82) { ctx.moveTo(b[0] + b[2], b[1] - 0.02); ctx.lineTo(min(0.8, b[0] + b[2] + 0.12) + this.sway(0), b[1] - 0.045); } };
    ctx.strokeStyle = '#4f30d8'; ctx.lineWidth = 0.052; frame(); ctx.stroke(); ctx.strokeStyle = VIO; ctx.lineWidth = 0.04; frame(); ctx.stroke();
    ctx.strokeStyle = 'rgb(220 210 255 / .75)'; ctx.lineWidth = 0.013; for (const [x, y, w] of ring) { ctx.beginPath(); ctx.ellipse(x, y - 0.004, w, R * k, -0.06, 3.7, 4.9); ctx.stroke(); }
  }

  mouth(x, y, f, k) {
    const { ctx, now: q } = this; const w = max(0.03, q.mw) * f * k; const o = clamp(q.mo, 0, 1.3); const s = q.ms; const deep = o * 0.27 * k; const r = clamp(q.mr, 0, 1); ctx.save(); ctx.translate(x, y - 0.05 * k);
    if (this.eyes === 'dizzy') { ctx.strokeStyle = MOUTH; ctx.lineWidth = 0.045; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo((i / 12 - 1) * 0.14, sin(i * 0.78 + this.t * 6) * 0.028); ctx.stroke(); ctx.restore(); return; }
    if (o < 0.1) { ctx.strokeStyle = MOUTH; ctx.lineWidth = 0.044 * k; ctx.beginPath(); ctx.moveTo(-w * 0.8, -s * 0.035); ctx.quadraticCurveTo(0, s * 0.075, w * 0.8, -s * 0.035); ctx.stroke(); ctx.restore(); return; }
    const top = 0.03 * s * (1 - r) - r * deep * 0.62; const path = () => { ctx.beginPath(); ctx.moveTo(-w, -0.012 * s); ctx.bezierCurveTo(-w * 0.6, top, w * 0.6, top, w, -0.012 * s); ctx.bezierCurveTo(w * (1 + 0.05 * r), deep * 0.95, w * 0.55, deep * 1.02, 0, deep * 1.02); ctx.bezierCurveTo(-w * 0.55, deep * 1.02, -w * (1 + 0.05 * r), deep * 0.95, -w, -0.012 * s); ctx.closePath(); };
    path(); ctx.fillStyle = MOUTH; ctx.strokeStyle = MOUTH; ctx.lineWidth = 0.03 * k; ctx.stroke(); ctx.fill(); path(); ctx.clip();
    ctx.fillStyle = '#ff7285'; ctx.beginPath(); ctx.ellipse(w * 0.08, deep * 1.02, w * 0.72, deep * 0.42, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgb(255 255 255 / .28)'; ctx.beginPath(); ctx.ellipse(-w * 0.1, deep * 0.78, w * 0.26, deep * 0.07, -0.1, 0, 7); ctx.fill();
    if (r < 0.5 && k > 0.8) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-0.075, -0.03, 0.095, min(0.105, deep * 0.62 + 0.03), 0.022); ctx.fill(); }
    ctx.restore();
  }

  // A small keyboard in front of him. The key under the hand that is down lights up.
  keyboard(s) {
    const { ctx, now: q } = this; const wide = 0.62 * s; const [top, low] = [0.56, 0.92]; const lit = [q.ly > q.ry + 0.03, q.ry > q.ly + 0.03];
    const spot = (a, b) => [0.03 + a * wide * (0.86 + 0.14 * b), top + (low - top) * b];
    const shape = (a0, b0, a1, b1) => { ctx.beginPath(); for (const [a, b] of [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]) ctx.lineTo(...spot(a, b)); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = 'rgb(84 44 110 / .35)'; ctx.shadowBlur = 0.1 * this.u; ctx.shadowOffsetY = 0.04 * this.u; ctx.fillStyle = ctx.strokeStyle = '#5b3be0'; ctx.lineWidth = 0.09; shape(-1, 0, 1, 1); ctx.stroke(); ctx.fill(); ctx.restore();
    ctx.lineWidth = 0.03;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const on = r === 1 && ((lit[0] && c === 1) || (lit[1] && c === 4)); ctx.fillStyle = ctx.strokeStyle = on ? '#ffc62e' : '#efe9ff'; const a = -0.94 + c * 0.318; const b = 0.06 + r * 0.31; shape(a + 0.03, b + 0.04, a + 0.26, b + 0.22); ctx.stroke(); ctx.fill(); }
  }

  headband() { const { ctx } = this; const x = this.sway(-0.52); for (const [c, w] of [['#ff4f8b', 0.1], ['#fff', 0.026]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-0.13 + x, -0.56); ctx.quadraticCurveTo(0.03 + x, -0.485, 0.2 + x, -0.56); ctx.stroke(); } ctx.lineCap = 'round'; }
}

// What he can do with his body. Each gives the aim, and what changes with time.
export const ACTS = {
  stand: () => [{}, {}],
  wave: () => [{ rx: 1.0, ry: -0.2, bend: -0.08, br: 0.04, bl: 0.03, mo: 0.75 }, { act: (a, s) => { a.rx += sin(s * 11) * 0.13; a.rt += sin(s * 11 - 0.7) * 0.4; a.tilt += sin(s * 5.5) * 0.03; a.bend += sin(s * 5.5) * 0.04; } }],
  walk: (dir = 1, pace = 1) => [{ yaw: 0.52 * dir, still: 0, mo: 0.45, back: dir }, { act: (a, s) => { const w = s * 9.5 * pace; const c = cos(w); a.f1x = c * 0.2; a.f1y = max(0, sin(w)) * 0.17; a.f1r = -sin(w) * 0.3 * dir; a.f2x = -c * 0.2; a.f2y = max(0, -sin(w)) * 0.17; a.f2r = sin(w) * 0.3 * dir; if (dir < 0) { a.f1x *= -1; a.f2x *= -1; } a.lx += -c * 0.24 * dir + 0.06; a.ly += -abs(c) * 0.14; a.rx += c * 0.24 * dir - 0.06; a.ry += -abs(c) * 0.14; a.tilt = sin(w) * 0.05 + 0.03 * dir; a.sy = 1 + cos(w * 2) * 0.022; a.sx = 1 - cos(w * 2) * 0.016; a.bend = -sin(w - 0.6) * 0.08 - 0.06 * dir; } }],
  up: () => [{ lx: -1.0, ly: -0.22, rx: 1.02, ry: -0.22, eye: 0, mo: 1, mw: 0.2, bl: 0.05, br: 0.05, f1r: 0.35, f2r: -0.35 }, { act: (a, s) => { a.lx += sin(s * 14) * 0.05; a.rx -= sin(s * 14) * 0.05; } }],
  giggle: () => [{ lx: -0.24, ly: 0.36, rx: 0.36, ry: 0.36, eye: 0, mo: 0.85, mw: 0.2, blush: 1, front: true }, { act: (a, s) => { const j = sin(s * 27); a.sy = 1 + j * 0.02; a.ly += j * 0.035; a.ry -= j * 0.035; a.tilt = sin(s * 6) * 0.08; a.bend = sin(s * 6 - 0.8) * 0.14; a.mo += j * 0.15; } }],
  sit: () => [{ sit: true, lx: -0.8, ly: 0.8, rx: 0.86, ry: 0.8 }, { act: (a, s) => { a.f1r = sin(s * 4.6) * 0.22; a.f2r = -sin(s * 4.6 + 0.9) * 0.22; a.f1y = 0.02 + sin(s * 4.6) * 0.03; a.f2y = 0.02 - sin(s * 4.6 + 0.9) * 0.03; a.tilt = sin(s * 2.3) * 0.05; a.bend = sin(s * 2.3 - 0.6) * 0.09; a.dx += sin(s * 1.1) * 0.7; a.yaw += sin(s * 1.1) * 0.22; } }],
  dizzy: () => [{ lx: -1.05, ly: 0.32, rx: 1.08, ry: 0.36, bl: 0.05, br: -0.02, ba: -0.5 }, { eyes: 'dizzy', act: (a, s) => { const f = max(0, 1 - s / 3); a.tilt = sin(s * 5.2) * 0.17 * f; a.bend = sin(s * 5.2 - 0.9) * 0.24 * f; a.lx += sin(s * 5.2) * 0.1; a.ly += sin(s * 5.2 + 1) * 0.16; a.ry -= sin(s * 5.2 + 1) * 0.16; a.f1x = sin(s * 5.2) * 0.05; a.f2x = sin(s * 5.2 + 0.6) * 0.05; } }],
  float: () => [{ rx: 0.86, ry: -0.14, lx: -1.0, ly: 0.36, mo: 0.8, bl: 0.05, br: 0.05, dy: 0.5, front: false }, { hold: 'umbrella', act: (a, s) => { a.f1x = sin(s * 5) * 0.08; a.f1y = 0.03 + sin(s * 5) * 0.05; a.f1r = sin(s * 5) * 0.3; a.f2x = sin(s * 5 + 2) * 0.08; a.f2y = 0.03 + sin(s * 5 + 2) * 0.05; a.f2r = sin(s * 5 + 2) * 0.3; a.ly += sin(s * 6) * 0.12; a.bend = -sin(s * 2.4) * 0.1; } }],
  eat: () => [{ lx: -0.5, ly: 0.62, rx: 0.5, ry: 0.64, dy: 0.3, front: true }, { hold: 'bowl', act: (a, s) => { const c = s % 1.5; if (c < 0.55) { a.rx = 0.3; a.ry = 0.42; a.mo = 0.9; a.mr = 0.3; a.dy = 0.1; } else { a.mo = 0; a.mw = 0.1 + 0.05 * sin(s * 17); a.mx = 0.03 * sin(s * 17); a.ms = 0.9; a.eye = c > 0.85 ? 0 : 1; a.blush = 1; a.belly += 0.03; a.tilt = sin(s * 8) * 0.03; } } }],
  lift: () => [{ rx: 0.98, ry: 0.5, lx: -0.8, ly: 0.62, ba: 0.6, mo: 0.1, mw: 0.12 }, { hold: 'bell', act: (a, s) => { const up = 0.5 - 0.5 * cos(s * 4.6); a.ry = 0.62 - up * 0.82; a.rx = 1.0 + up * 0.04; a.sy = 1 - 0.035 * up; a.sx = 1 + 0.03 * up; a.tilt = -0.07 * up; a.bend = -0.1 * up; a.mo = up > 0.55 ? 0.62 : 0.04; a.mw = 0.13 + 0.07 * up; a.eye = up > 0.3 && up < 0.8 ? 0 : 1; a.arc = -0.2; a.bl = up * 0.06; a.br = up * 0.06; a.blush = 0.8 + 0.2 * up; } }],
  drink: () => [{ rx: 0.38, ry: 0.56, lx: -0.8, ly: 0.7, front: true }, { hold: 'glass', act: (a, s) => { const on = s > 0.45 && s < 2; if (on) { a.rx = 0.3; a.ry = 0.46; a.mo = 0.12; a.mw = 0.045; a.mr = 1; a.eye = 0; a.bend = 0.05; a.belly = 0.05 + 0.04 * sin(s * 13); a.blush = 1; } else if (s >= 2) { a.mo = 0.9; a.mw = 0.2; a.eye = 0; a.belly = 0.07; a.bend = -0.08; a.bl = 0.05; a.br = 0.05; } } }],
  love: () => [{ lx: -0.26, ly: 0.66, rx: 0.34, ry: 0.66, front: true, mo: 0.8, blush: 1 }, { hold: 'heart', eyes: 'heart', act: (a, s) => { a.tilt = sin(s * 3.4) * 0.07; a.bend = sin(s * 3.4 - 0.7) * 0.13; } }],
  yawn: () => [{}, { act: (a, s) => { const k = sin(min(1, s / 1.9) * PI); a.mo = 0.12 + k * 1.15; a.mw = 0.1 + k * 0.05; a.mr = 1; a.eye = k > 0.25 ? 0 : 0.5; a.arc = -0.7; a.lx = -0.8 - k * 0.12; a.ly = 0.63 - k * 1.0; a.rx = 0.86 + k * 0.1; a.ry = 0.63 - k * 0.98; a.sy = 1 + k * 0.07; a.sx = 1 - k * 0.03; a.bend = k * 0.12; a.bl = k * 0.07; a.br = k * 0.07; a.pitch = -k * 0.35; } }],
  sleep: () => [{ eye: 0, arc: -0.75, mo: 0.16, mw: 0.05, mr: 1, lx: -0.36, ly: 0.6, rx: 0.42, ry: 0.6, front: true, pitch: 0.35, tilt: 0.05, still: 0, bl: -0.03, br: -0.03 }, { hold: 'pillow', act: (a, s) => { const b = sin(s * 1.9); a.belly = b * 0.055; a.sy = 1 + b * 0.022; a.mo = 0.14 + 0.13 * b; a.bend = 0.12 + b * 0.03; a.tilt = 0.06 + sin(s * 0.95) * 0.02; } }],
  think: () => [{ rx: 0.42, ry: 0.5, front: true, dx: 0.7, dy: -0.8, yaw: 0.18, mo: 0.05, ms: 0.35, mw: 0.08, br: 0.09, bl: -0.01, tilt: 0.05 }, { fists: true, act: (a, s) => { a.ry += sin(s * 5) * 0.03; a.dx = sin(s * 0.9) * 0.8; a.mx = sin(s * 2) * 0.02; } }],
  type: () => [{ lx: -0.34, ly: 0.6, rx: 0.4, ry: 0.6, front: true, dy: 0.75, pitch: 0.3, mo: 0.12, mw: 0.12, ms: 0.9, br: 0.03, still: 0.5 }, { hold: 'keys', act: (a, s) => { const w = sin(s * 17); a.ly = 0.58 - max(0, w) * 0.17; a.ry = 0.58 - max(0, -w) * 0.17; a.lx += sin(s * 3.1) * 0.07; a.rx += sin(s * 2.6 + 1) * 0.07; a.dx = sin(s * 2.8) * 0.45; a.tilt = sin(s * 3.4) * 0.03; a.leaf += w * 0.05; a.sy = 1 + abs(w) * 0.008; } }],
  glasses: () => [{ rx: 0.72, ry: -0.0, front: true, mo: 0.2 }, { act: (a, s) => { if (s < 0.5) a.glasses = 0.7; else { a.glasses = 0; a.ry = -0.06; a.br = 0.06; a.wink = s > 0.8 && s < 1.15 ? 0 : 1; a.tilt = -0.05; } } }],
  scratch: () => [{ lx: -0.52, ly: -0.42, front: true, dx: 0.7, dy: -0.4, mo: 0.06, ms: 0.2, mw: 0.09, bl: 0.05, tilt: -0.06 }, { act: (a, s) => { a.lx += sin(s * 19) * 0.045; a.leaf += sin(s * 19) * 0.12; a.bend += sin(s * 19) * 0.012; } }],
  sneeze: () => [{}, { act: (a, s) => { if (s < 1) { a.pitch = -0.5 * s; a.mo = 0.2 + 0.55 * s; a.mr = 1; a.mw = 0.09; a.eye = 1 - s * 0.8; a.bend = 0.14 * s; a.bl = a.br = 0.07 * s; a.rx = 0.4; a.ry = 0.5; } else if (s < 1.3) { a.pitch = 0.75; a.mo = 0.9; a.mw = 0.18; a.eye = 0; a.arc = -0.3; a.bend = -0.34; a.sy = 0.88; a.sx = 1.08; } else { a.mo = 0.1; a.mw = 0.1; a.blush = 1; a.dx = 0.5; } } }],
  look: () => [{ mo: 0.25 }, { act: (a, s) => { const w = sin(s * 2.1); a.dx = clamp(w * 1.6, -1, 1); a.yaw = clamp(w * 0.8, -0.4, 0.4); a.dy = -0.25; a.br = max(0, w) * 0.07; a.bl = max(0, -w) * 0.07; a.lx += w * 0.05; a.rx += w * 0.05; } }],
  dance: () => [{ still: 0 }, { act: (a, s) => { const w = s * 7.4; const c = sin(w); a.tilt = c * 0.12; a.bend = -sin(w - 0.7) * 0.2; a.lx = -0.98; a.rx = 1.0; a.ly = 0.18 - c * 0.42; a.ry = 0.18 + c * 0.42; a.f1y = max(0, c) * 0.16; a.f2y = max(0, -c) * 0.16; a.f1r = max(0, c) * 0.3; a.f2r = -max(0, -c) * 0.3; a.sy = 1 + cos(w * 2) * 0.035; a.eye = sin(s * 1.8) > 0.2 ? 0 : 1; a.mo = 0.8; a.yaw = c * 0.16; } }],
  shy: () => [{ lx: -0.42, ly: 0.2, rx: 0.52, ry: 0.2, front: true, dy: 0.5, blush: 1, mo: 0.06, mw: 0.09 }, { act: (a, s) => { const peek = s > 1.1; a.ly = a.ry = peek ? 0.3 : -0.02; a.tilt = sin(s * 3) * 0.05; a.bend = 0.1; a.eye = peek ? 1 : 0; } }],
  brush: () => [{ rx: 0.56, ry: 0.4, front: true, mo: 0.32, mw: 0.17, blush: 1 }, { hold: 'brush', act: (a, s) => { const w = sin(s * 15); a.rx += w * 0.08; a.ry += cos(s * 7.5) * 0.02; a.tilt = sin(s * 2.4) * 0.05; a.bend = w * 0.02; a.eye = s % 3 > 2 ? 0 : 1; a.dx = sin(s * 1.3) * 0.6; } }],
  held: () => [{ lx: -1.0, ly: -0.05, rx: 1.02, ry: -0.05, mo: 0.8, mr: 0.6, mw: 0.12, bl: 0.08, br: 0.08, big: 1.06 }, { act: (a, s) => { a.lx += sin(s * 16) * 0.07; a.ly += sin(s * 13) * 0.09; a.rx -= sin(s * 15) * 0.07; a.ry += sin(s * 14 + 1) * 0.09; a.f1x = sin(s * 12) * 0.1; a.f1y = 0.05 + sin(s * 12) * 0.07; a.f1r = sin(s * 12) * 0.35; a.f2x = -sin(s * 12) * 0.1; a.f2y = 0.05 - sin(s * 12) * 0.07; a.f2r = -sin(s * 12) * 0.35; } }],
};

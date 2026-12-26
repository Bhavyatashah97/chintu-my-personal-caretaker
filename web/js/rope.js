// The movement in "Feed Chintu": a chocolate on ropes, bubbles, fans and rings. No drawing here, so it can be tested alone.
// The field is 360 wide and 640 high. A rope only pulls when it is tight.
export const W = 360; export const H = 640; export const STEP = 1 / 120;
const G = 900; const EAT = 32; export const RING = 1; const HEART = 30; const BUBBLE = 34;

export function start(level) {
  const [x, y] = level.choco;
  const at = (p, t) => (p.move ? [p.x + p.move[0] * Math.sin(t * p.move[2]), p.y + p.move[1] * Math.sin(t * p.move[2])] : [p.x, p.y]);
  return {
    level, t: 0, x, y, px: x, py: y, state: 'play', got: level.hearts.map(() => false), events: [], bubble: false, at,
    ropes: level.ropes.map((r) => ({ ...r, cut: false, len: r.len || Math.hypot(x - r.x, y - r.y) })),
    rings: (level.rings || []).map((r) => ({ ...r, used: false })), bubbles: (level.bubbles || []).map(([bx, by]) => ({ x: bx, y: by, used: false })), fans: (level.fans || []).map((f) => ({ ...f })),
  };
}
export const mouth = ({ level: { chintu: [x, y] } }) => [x + 4, y - 42];

export function cut(s, i) { const r = s.ropes[i]; if (r && !r.cut && s.state === 'play') { r.cut = true; s.events.push(['cut', i]); return true; } return false; }
export function pop(s) { if (!s.bubble || s.state !== 'play') return false; s.bubble = false; s.events.push(['pop']); return true; }
// A fan blows in front of itself, strong when the chocolate is near
export function blow(s, i) {
  const f = s.fans[i]; if (!f || s.state !== 'play') return false;
  s.events.push(['blow', i]);
  const [dx, dy] = [s.x - f.x, s.y - f.y]; const along = dx * Math.cos(f.turn) + dy * Math.sin(f.turn); const side = Math.abs(-dx * Math.sin(f.turn) + dy * Math.cos(f.turn));
  if (along > 0 && along < 210 && side < 48) { const push = 250 * (1 - along / 300) * STEP; s.px -= Math.cos(f.turn) * push; s.py -= Math.sin(f.turn) * push; }
  return true;
}

export function step(s) {
  if (s.state !== 'play') return s;
  s.t += STEP;
  let vx = (s.x - s.px) * 0.9994; let vy = (s.y - s.py) * 0.9994;
  if (s.bubble) { vx *= 0.985; vy += (-78 * STEP - vy) * 0.03; } else vy += G * STEP * STEP;
  s.px = s.x; s.py = s.y; s.x += vx; s.y += vy;
  for (let n = 0; n < 12; n += 1) for (const r of s.ropes) if (!r.cut) { const [ax, ay] = s.at(r, s.t); const dx = s.x - ax; const dy = s.y - ay; const d = Math.hypot(dx, dy); if (d > r.len) { s.x = ax + dx / d * r.len; s.y = ay + dy / d * r.len; } }
  s.level.hearts.forEach(([x, y], i) => { if (!s.got[i] && Math.hypot(s.x - x, s.y - y) < HEART) { s.got[i] = true; s.events.push(['heart', i]); } });
  for (const b of s.bubbles) if (!b.used && !s.bubble && Math.hypot(s.x - b.x, s.y - b.y) < BUBBLE) { b.used = true; s.bubble = true; s.events.push(['bubble']); }
  for (const r of s.rings) if (!r.used && Math.hypot(s.x - r.x, s.y - r.y) < r.r) { r.used = true; s.ropes.push({ x: r.x, y: r.y, len: Math.hypot(s.x - r.x, s.y - r.y), cut: false, ring: true }); s.events.push(['ring', s.ropes.length - 1]); }
  const [mx, my] = mouth(s);
  if (Math.hypot(s.x - mx, s.y - my) < EAT) { s.state = 'eaten'; s.events.push(['eaten']); } else if (s.y > H + 50 || s.y < -70 || s.x < -60 || s.x > W + 60) { s.state = 'lost'; s.events.push(['lost']); }
  return s;
}

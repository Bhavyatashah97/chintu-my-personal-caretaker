// The person who shows an exercise. It is a normal canvas that keeps itself sharp, moves only while it can be seen,
// and can be turned with a finger or the mouse.
import { MOVES, moment } from './poses.js';
import { draw, yawOf } from './body3d.js';

export { MOVES };

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const resting = () => document.documentElement.hasAttribute('data-rest');
const isDark = () => document.documentElement.dataset.look === 'dark';
let sex = 'f';
export const showAs = (who) => { sex = who === 'm' ? 'm' : 'f'; };

const kept = new Map(); // finished still pictures, so a page that is drawn again does not flicker
const sizes = new Map(); // the size a picture had last time
const waiting = new Set();
const moving = new Set();
let running = false;
let quality = 1; // goes down on a slow phone
let slow = 0;
let last = 0;

// A small picture of every person that was shown, kept on this device. Drawing the first live picture takes a moment
// after the app opens, and until then this one is there.
const SHOTS = 'inshapedaily-figures-3'; // a new number when the poses change, so no old picture is shown
let shots = {};
try { localStorage.removeItem('inshapedaily-figures'); localStorage.removeItem('inshapedaily-figures-2'); } catch { /* nothing to remove */ }
try { shots = JSON.parse(localStorage.getItem(SHOTS)) || {}; } catch { /* starts empty */ }
const taken = new Set();
let saving = 0;
const shotKey = (fig) => [fig.name, fig.who || sex, isDark() ? 1 : 0].join();
function shoot(fig) {
  const key = shotKey(fig);
  if (taken.has(key)) return;
  taken.add(key);
  if (shots[key]) return;
  const { canvas } = fig;
  const small = document.createElement('canvas');
  const f = Math.min(1, 300 / canvas.width);
  small.width = Math.round(canvas.width * f); small.height = Math.round(canvas.height * f);
  small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
  shots[key] = small.toDataURL('image/webp', 0.8);
  const names = Object.keys(shots);
  if (names.length > 80) delete shots[names[0]];
  clearTimeout(saving);
  saving = setTimeout(() => { try { localStorage.setItem(SHOTS, JSON.stringify(shots)); } catch { /* no room, then without */ } }, 1500);
}
const cover = (fig) => { const shot = shots[shotKey(fig)]; if (shot && !fig.drawn) { fig.covered = true; fig.canvas.style.background = `url(${shot}) center / 100% 100% no-repeat`; } };
const drawn = (fig) => { fig.drawn = true; if (fig.covered) { fig.covered = false; fig.canvas.style.background = ''; } shoot(fig); };

let look; let measure;
const seen = (list) => {
  for (const { target, isIntersecting } of list) {
    const fig = target.figure;
    fig.seen = isIntersecting;
    if (isIntersecting) { (fig.still ? waiting : moving).add(fig); wake(); }
  }
};

function fit(fig) {
  const { canvas } = fig;
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  const sharp = Math.min(devicePixelRatio || 1, w > 200 ? 2 : 2.5) * (quality ? 1 : 0.7);
  const [W, H] = [Math.round(w * sharp), Math.round(h * sharp)];
  sizes.set(fig.name + fig.still, [W, H]);
  if (canvas.width === W && canvas.height === H) return;
  canvas.width = W; canvas.height = H;
  if (fig.still) { paint(fig); return; }
  fig.next = 0; // the page shows first, the person one moment later
  moving.add(fig);
  wake();
}

function paint(fig) {
  const { canvas, move, name, still } = fig;
  const body = fig.who || sex;
  const dark = isDark();
  if (!still) {
    const { t, way } = calm() ? { t: move.still ?? 0.85, way: 1 } : moment(move, fig.now || performance.now());
    draw(canvas, move, t, { way, sex: body, dark, quality, yaw: yawOf(move) + fig.turn + (calm() ? 0 : Math.sin((fig.now || 0) / 2700) * 6) });
    drawn(fig);
    return;
  }
  const key = [name, body, dark, canvas.width, canvas.height].join();
  if (!kept.has(key)) {
    if (!fig.now) { waiting.add(fig); wake(); return; } // new pictures are drawn a few at a time
    const copy = document.createElement('canvas');
    copy.width = canvas.width; copy.height = canvas.height;
    draw(copy, move, move.still ?? 1, { sex: body, dark });
    kept.set(key, copy);
    if (kept.size > 90) kept.delete(kept.keys().next().value);
  }
  const pen = canvas.getContext('2d');
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(kept.get(key), 0, 0);
  drawn(fig);
}

export function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }
function tick(now) {
  const step = last ? now - last : 16;
  last = now;
  let done = 0;
  const onTop = [...document.querySelectorAll('dialog[open]')].pop(); // nothing moves behind an open page
  for (const fig of moving) {
    if (!fig.canvas.isConnected || !fig.seen) { moving.delete(fig); continue; }
    if (resting() || (onTop && !onTop.contains(fig.canvas))) continue;
    if (now < fig.next) { done++; continue; }
    fig.now = now;
    if (!fig.held && fig.turn) fig.turn = Math.abs(fig.turn) < 0.3 ? 0 : fig.turn * Math.exp(-step / 900);
    if (fig.canvas.width) paint(fig);
    // Small pictures move at 30 pictures a second. On a slow device all of them wait longer, so the page stays quick.
    const cost = performance.now() - now;
    fig.next = now + (cost > 8 ? cost * 1.5 : fig.canvas.clientWidth < 260 && !fig.held ? 28 : 0);
    done++;
  }
  let left = Math.max(1, 3 - done); // one still picture gets its turn even when three others move
  for (const fig of waiting) {
    if (!left) break;
    waiting.delete(fig);
    if (!fig.canvas.isConnected || fig.canvas.width < 2) continue;
    fig.now = now; paint(fig); left--;
  }
  // A phone that cannot keep up gets a simpler picture
  if (moving.size && quality) { slow = step > 34 && step < 400 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 45) { quality = 0; moving.forEach(fit); } }
  if ((moving.size && !calm() && !resting()) || waiting.size) requestAnimationFrame(tick); else running = false;
}

// Returns the picture of an exercise. It moves unless `still` is set or the person asked for less motion.
// `who` is 'f' or 'm', for a picture that does not follow the profile.
export function figure(name, { still = false, label = '', who } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = still ? 'figure still' : 'figure';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label || 'Exercise');
  const fig = { canvas, name, move: MOVES[name], still, who, turn: 0, seen: false };
  canvas.figure = fig;
  [canvas.width, canvas.height] = sizes.get(name + still) || [0, 0];
  if (canvas.width) paint(fig); else cover(fig);
  look ??= new IntersectionObserver(seen, { rootMargin: '160px' });
  measure ??= new ResizeObserver((list) => { for (const { target } of list) fit(target.figure); });
  measure.observe(canvas);
  look.observe(canvas);
  if (!still) {
    canvas.addEventListener('pointerdown', (e) => { fig.held = true; fig.from = e.clientX - fig.turn * 1.4; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (fig.held) { fig.turn = (e.clientX - fig.from) / 1.4; if (calm()) paint(fig); } });
    for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { fig.held = false; fig.turn = ((fig.turn + 180) % 360 + 360) % 360 - 180; });
  }
  return canvas;
}

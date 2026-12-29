// Play with Chintu: the page with his games. There are no levels: he goes on as long as he has hearts, and the record is there to be broken.
// Both games have their own files (cloudgame.js and adventure.js), loaded when they are opened.
import { band, calm, h, helper, page, pic } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { cloud, goldStar, hero, sin, tune, wakeSound } from './gamestage.js';
import { profile, saveProfile } from './state.js';

// ---------- records: kept with the person's own data, so they are the same on the phone and the laptop, and in this browser too ----------
const PLACE = 'inshapedaily-games';
const here = () => { try { return JSON.parse(localStorage.getItem(PLACE))?.best || {}; } catch { return {}; } };
// The record of the first adventure is kept too
const older = () => { try { return Math.floor(Number(localStorage.getItem('inshapedaily-adventure'))) || 0; } catch { return 0; } };
export const bestOf = (id) => Math.max(0, id === 'adventure' ? older() : 0, Math.floor(Number(here()[id])) || 0, Math.floor(Number(profile()?.records?.[id])) || 0);
export function saveBest(id, points) {
  if (!(points > bestOf(id))) return;
  try { localStorage.setItem(PLACE, JSON.stringify({ best: { ...here(), [id]: points } })); } catch { /* private window */ }
  if (profile()) saveProfile({ records: { ...profile().records, [id]: points } });
}
const bestText = (id) => (bestOf(id) ? `Best ${bestOf(id).toLocaleString('en-IN')}` : '');

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
// A game fills the whole screen. The phone's back button closes it. The sound must be asked for in the tap itself.
let opening = false; // one tap opens one game
export async function openGame(id) {
  if (opening || document.querySelector('dialog.game')) return;
  opening = true;
  try {
    wakeSound();
    if (id === 'adventure') await (await import('./adventure.js')).openAdventure({ best: () => bestOf('adventure'), save: (n) => saveBest('adventure', n) });
    else await (await import('./cloudgame.js')).openClouds({ best: () => bestOf('jump'), save: (n) => saveBest('jump', n) });
    document.querySelector('dialog.game')?.addEventListener('close', () => document.querySelectorAll('.game-pick').forEach((x) => { x.querySelector('small').textContent = bestText(x.dataset.id); }));
  } finally { opening = false; }
}

// ---------- the moving pictures on the big buttons ----------
const EDGE = '#cdb8f2';
const UP = { lx: -0.95, ly: -0.2, rx: 0.98, ry: -0.2, mo: 0.8, dy: -0.5, still: 0 };
const DOWN = { ...UP, lx: -1.05, ly: 0.12, rx: 1.08, ry: 0.12, mo: 0.4, dy: 0.5 };
function jumpPicture() {
  const [him, near, far, gold] = [hero(112), cloud(120, EDGE, { face: true }), cloud(90, EDGE), goldStar()];
  return (ctx, dt, t) => {
    const q = (t * 0.95) % 1;
    far.put(ctx, 118, -46 + sin(t) * 3); far.put(ctx, -120, -64 + sin(t + 2) * 3, 0.8);
    near.put(ctx, 0, 66 + (q < 0.12 ? sin((q / 0.12) * Math.PI) * 6 : 0), 1.15);
    gold.put(ctx, -92, -8 + sin(t * 2) * 4, 0.9); gold.put(ctx, 98, 26 + sin(t * 2 + 1) * 4, 0.8);
    if (q < 0.5) him.aim('rise', UP); else him.aim('fall', DOWN);
    him.draw(ctx, 0, 40 - 248 * q * (1 - q), dt);
  };
}
// He runs over the hills, with stars on the way and a naughty burger behind him.
const picture = (name) => { const i = new Image(); i.src = `img/e/${name}.webp`; return (ctx, x, y, w, turn = 0) => { if (!i.naturalWidth) return; ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(i, -w / 2, -w / 2, w, w); ctx.restore(); }; };
function adventurePicture() {
  const [him, gold, burger, mango, palm] = [hero(112), goldStar(), picture('1f354'), picture('1f96d'), picture('1f334')];
  const hill = (ctx, colour, y, high, wide, move) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(-600, 400); for (let x = -600; x <= 600; x += 12) ctx.lineTo(x, y + sin((x + move) / wide) * high); ctx.lineTo(600, 400); ctx.fill(); };
  return (ctx, dt, t) => {
    hill(ctx, '#3fb79f', 26, 16, 90, t * 14);
    for (let i = 0; i < 4; i += 1) palm(ctx, ((((i * 260 - t * 30) % 1040) + 1040) % 1040) - 520, -4, 96);
    hill(ctx, '#7ed063', 72, 0, 1, 0);
    ctx.fillStyle = '#5cb14a'; ctx.fillRect(-600, 82, 1200, 400);
    him.do('walk', 1, 1.5); him.draw(ctx, -6, 78 - Math.abs(sin(t * 7)) * 5, dt);
    burger(ctx, -112, 54 - Math.abs(sin(t * 6)) * 12, 52, sin(t * 6) * 0.14);
    mango(ctx, 104, -4 + sin(t * 2) * 5, 42);
    gold.put(ctx, 66, -44 + sin(t * 2.4) * 4, 0.9); gold.put(ctx, 112, -66 + sin(t * 2.4 + 1) * 4, 0.9);
  };
}
// Draws only while the button is in sight and somebody uses the app
async function bringAlive(canvas, make) {
  await ready();
  const paint = make();
  let [seen, going, before] = [false, false, 0];
  const frame = (now) => {
    if (!canvas.isConnected) { eye.disconnect(); going = false; return; }
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (!document.documentElement.hasAttribute('data-rest') && !document.querySelector('dialog[open]')) {
      const [w, tall, dpr] = [canvas.clientWidth, canvas.clientHeight, Math.min(2, devicePixelRatio)];
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(tall * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(tall * dpr); }
      const ctx = canvas.getContext('2d');
      const k = Math.min(w / 340, tall / 250) * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
      paint(ctx, dt, calm() ? 0.35 : now / 1000);
    }
    going = seen && !calm();
    if (going) requestAnimationFrame(frame);
  };
  const eye = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen && !going) { going = true; before = performance.now(); requestAnimationFrame(frame); } });
  eye.observe(canvas);
}

const GAMES = {
  adventure: [`${NAME}'s Adventure`, adventurePicture, () => pic('🍔')],
  jump: [`${NAME} Jump`, jumpPicture, () => helper('cheer')],
};
const gameTiles = () => h('div', { class: 'games' }, Object.entries(GAMES).map(([id, [name, picture]]) => {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  bringAlive(canvas, picture);
  return h('button', { type: 'button', class: `game-pick ${id}`, 'data-id': id, onclick: () => { wakeSound(); tune([5, 7, 9]); openGame(id); } }, canvas, h('span', {}, h('b', {}, name), h('small', {}, bestText(id)), h('i', { html: PLAY })));
}));
// The same games as small buttons, for a feeling (cyclecare.js)
export const gameButton = (id) => GAMES[id] && h('button', { type: 'button', class: `ease to-${id}`, onclick: () => openGame(id) }, GAMES[id][2](), h('b', {}, GAMES[id][0]));
export const playPage = (go) => page(band(`Play with ${NAME}`, null, { phoneBack: () => go('settings') }), gameTiles());

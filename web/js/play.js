// Play with Chintu: the page with his games. Nobody can lose, the level reached stays in this browser.
// Chintu Jump and Feed Chintu run in here, Chintu's Adventure has its own files (adventure.js) and loads when it is opened.
import { band, calm, h, helper, page, pic } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { cloud, goldStar, hero, isQuiet, pinkHeart, setQuiet, sin, stage, tune, wakeSound } from './gamestage.js';
import { jump } from './jump.js';
import { chocoSprite, COUNT, feed, standsLow } from './feed.js';

const PLACE = 'inshapedaily-games';
const reached = () => { try { return JSON.parse(localStorage.getItem(PLACE)) || {}; } catch { return {}; } };
const levelOf = (id) => { const n = Math.floor(Number(reached()[id])) || 1; return Math.max(1, id === 'feed' ? Math.min(n, COUNT) : n); };
const reach = (id, level) => { try { localStorage.setItem(PLACE, JSON.stringify({ ...reached(), [id]: Math.max(levelOf(id), level) })); } catch { /* private window */ } };

const LINES = { back: 'M15 5l-7 7 7 7', again: 'M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4', loud: 'M4 10v4h3l5 4V6L7 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', quiet: 'M4 10v4h3l5 4V6L7 10zM16 9.5l5 5M21 9.5l-5 5', play: 'M8 5.5v13l11-6.5z' };
const drawing = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LINES[name]}"/></svg>`;
const round = (name, label, onclick) => h('button', { type: 'button', 'aria-label': label, title: label, onclick, html: drawing(name) });
const small = (sprite, on = true) => { sprite.c.className = `game-small ${on ? '' : 'off'}`; return sprite.c; };

// A game fills the whole screen. The phone's back button closes it. The sound must be asked for in the tap itself.
let opening = false; // one tap opens one game
export async function openGame(id) {
  if (opening || document.querySelector('dialog.game')) return;
  opening = true;
  try { wakeSound(); await (id === 'adventure' ? (await import('./adventure.js')).openAdventure() : open(id)); } finally { opening = false; }
}
async function open(id) {
  await ready();
  let live = null;
  const box = h('dialog', { class: 'game', 'aria-label': GAMES[id][0] });
  const sound = round('loud', 'Sound', () => { setQuiet(!isQuiet()); wakeSound(); showSound(); });
  const showSound = () => { sound.innerHTML = drawing(isQuiet() ? 'quiet' : 'loud'); sound.setAttribute('aria-pressed', String(!isQuiet())); };
  const back = () => round('back', 'Back', () => box.close());
  const start = (level) => {
    live?.stop();
    let play;
    const won = (title, prize, last) => {
      reach(id, last ? level : level + 1);
      const next = h('button', { type: 'button', onclick: () => start(last ? 1 : level + 1) }, last ? 'Play again' : 'Next');
      box.append(h('div', { class: `game-won ${id === 'feed' && standsLow(level) ? 'high' : ''}`, role: 'status' }, h('h2', {}, title), h('p', {}, prize), next));
      next.focus({ preventScroll: true });
    };
    if (id === 'jump') {
      const [count, bar] = [h('b', {}, '0'), h('i')];
      play = jump({ level, onStar: (n) => { count.textContent = n; }, onRise: (k) => bar.style.setProperty('--k', k), onMoon: (n) => setTimeout(() => { if (box.open && live?.game === play) won('You reached the moon!', [small(goldStar()), h('b', {}, String(n))]); }, 1500) });
      box.replaceChildren(h('div', { class: 'game-top' }, back(), h('div', { class: 'game-rise', 'aria-hidden': 'true' }, bar, h('em')), h('span', { class: 'game-count' }, small(goldStar()), count), sound));
    } else {
      const three = (n) => [0, 1, 2].map((i) => small(pinkHeart(), i < n));
      const hearts = three(0);
      play = feed({ level, onHeart: (n) => hearts.forEach((x, i) => x.classList.toggle('off', i >= n)), onFed: (n) => won(n === 3 ? 'Yummy! All hearts!' : 'Yummy!', three(n), level === COUNT) });
      box.replaceChildren(h('div', { class: 'game-top' }, back(), h('span', { class: 'game-count' }, hearts), h('span', { class: 'game-level' }, `${level} / ${COUNT}`), round('again', 'Try again', () => { if (!box.querySelector('.game-won')) play.again(); }), sound));
    }
    live = stage(box, play);
  };
  box.addEventListener('close', () => { live?.stop(); box.remove(); document.querySelectorAll('.game-pick').forEach((x) => { const at = levelOf(x.dataset.id); x.querySelector('small').textContent = at > 1 ? `Level ${at}` : ''; }); });
  document.body.append(box);
  box.showModal();
  showSound();
  start(levelOf(id));
}

// ---------- the moving pictures on the two big buttons ----------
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
function feedPicture() {
  const [him, seat, pink, sweet] = [hero(118), cloud(150, '#d9b8ee'), pinkHeart(), chocoSprite()];
  return (ctx, dt, t) => {
    const a = sin(t * 1.7) * 0.42;
    const [x, y] = [sin(a) * 84, -128 + Math.cos(a) * 84];
    seat.put(ctx, 0, 96, 1.05, 0.8);
    him.aim('open', { mo: 1.1, mw: 0.23, lx: -0.98, ly: -0.05, rx: 1, ry: -0.05, dy: -0.8 });
    him.c.look = [a * 2, -0.6];
    him.draw(ctx, 0, 74, dt);
    ctx.lineCap = 'round';
    for (const [colour, width] of [['#ff6fa3', 7], ['#ffb3cf', 2]]) { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(x, y); ctx.stroke(); }
    sweet.put(ctx, x, y);
    pink.put(ctx, -100, -6 + sin(t * 2) * 4, 0.9); pink.put(ctx, 104, 10 + sin(t * 2 + 1) * 4, 0.8);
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
  feed: [`Feed ${NAME}`, feedPicture, () => pic('🍫')],
};
const gameTiles = () => h('div', { class: 'games' }, Object.entries(GAMES).map(([id, [name, picture]]) => {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  bringAlive(canvas, picture);
  const at = levelOf(id);
  return h('button', { type: 'button', class: `game-pick ${id}`, 'data-id': id, onclick: () => { wakeSound(); tune([5, 7, 9]); openGame(id); } }, canvas, h('span', {}, h('b', {}, name), h('small', {}, at > 1 ? `Level ${at}` : ''), h('i', { html: drawing('play') })));
}));
// The same games as small buttons, for a feeling (cyclecare.js)
export const gameButton = (id) => GAMES[id] && h('button', { type: 'button', class: `ease to-${id}`, onclick: () => openGame(id) }, GAMES[id][2](), h('b', {}, GAMES[id][0]));
export const playPage = (go) => page(band(`Play with ${NAME}`, null, { phoneBack: () => go('settings') }), gameTiles());

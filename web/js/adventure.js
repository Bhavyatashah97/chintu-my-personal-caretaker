// Chintu's Adventure: he runs through the jungle, the person jumps and throws. The rules are in advworld.js, the drawing in advpaint.js.
// Only loaded when somebody opens it (play.js).
import { calm, h } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { goldStar, isQuiet, note, setQuiet, sin, tune, wakeSound } from './gamestage.js';
import { jungle, medal, world } from './advworld.js';
import { loadFood, painter } from './advpaint.js';

const BEST = 'inshapedaily-adventure';
const best = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };

// ---------- sounds ----------
const SOUNDS = {
  jump: () => note(6, { slide: 1.7, long: 0.35, loud: 0.09 }), throw: () => note(9, { slide: 0.6, long: 0.22, loud: 0.08 }), hop: () => note(8, { slide: 1.6, long: 0.3, loud: 0.1 }),
  beat: () => tune([8, 11], 0.05), crack: () => { note(4, { kind: 'triangle', long: 0.14, loud: 0.16 }); tune([7, 9, 11], 0.07); }, gift: () => tune([5, 7, 9, 12, 14], 0.06), fruit: () => tune([7, 10], 0.06), water: () => tune([5, 8, 10], 0.07),
  spring: () => note(4, { slide: 3.2, long: 0.5, loud: 0.14 }), ouch: () => note(3, { slide: 0.5, long: 0.5, kind: 'triangle', loud: 0.18 }), noboard: () => tune([6, 4, 2], 0.07), pop: () => note(10, { slide: 0.5, long: 0.25 }), fall: () => note(6, { slide: 0.3, long: 0.8 }),
  flag: () => tune([5, 7, 10], 0.09), won: () => tune([5, 7, 9, 10, 12, 14, 15], 0.11), tired: () => tune([5, 4, 2, 0], 0.17),
};
// A small tune of our own that goes round and round
const LOW = [0, -1, 2, -1, 3, -1, 2, -1, -2, -1, 0, -1, 1, -1, 2, -1];
const HIGH = [10, null, 12, 11, null, 10, 8, null, 9, null, 10, 12, null, 11, 9, null, 10, null, 12, 14, null, 12, 11, null, 9, 10, null, 8, null, 7, 8, null];
const FLOWER = ['#ff8fb5', '#ffd34d', '#fff'];
const KEYS = { ' ': 'jump', ArrowUp: 'jump', w: 'jump', x: 'throw', f: 'throw', ArrowRight: 'throw', Enter: 'throw' };

const svg = (inside, size = 24) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${inside}</svg>`;
const PLAY = svg('<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>');

const LOOK = 'css/adventure.css';
const look = () => new Promise((done) => { if (document.querySelector(`link[href="${LOOK}"]`)) { done(); return; } document.head.append(h('link', { rel: 'stylesheet', href: LOOK, onload: done, onerror: done })); });

export async function openAdventure() {
  await Promise.all([ready(), loadFood(), look()]);
  const canvas = h('canvas', { class: 'game-canvas' });
  const ctx = canvas.getContext('2d');
  const go = (label, act, art = '') => h('button', { type: 'button', class: 'adv-go', onclick: act, html: `${art}${label}` });
  const count = h('b', {}, '0');
  const energy = h('div', { class: 'energy', role: 'img', 'aria-label': 'Energy', html: `${svg('<path d="M12 21C5 15.6 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.6-10 13z"/>')}<i><b></b></i>` });
  const fill = energy.querySelector('b');
  const sound = h('button', { type: 'button', class: 'round sound', 'aria-label': 'Sound', html: svg('<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path class="on" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="no" d="M16 9.5l5 5M21 9.5l-5 5"/>') });
  const back = h('button', { type: 'button', class: 'round', 'aria-label': 'Back', title: 'Back', html: svg('<path d="M15 5l-7 7 7 7"/>') });
  const pads = {
    throw: h('button', { type: 'button', class: 'throw', html: `${svg('<path d="M20 2c1 7 11 12 9 21-2 10-21 10-23 0C4 14 15 11 20 2z"/><path class="line" d="M19 8c-6 9-6 14-5 20M20 9c4 8 3 13 2 19"/>', 34)}<span>Throw</span><kbd>X</kbd>` }),
    jump: h('button', { type: 'button', class: 'jump', html: `${svg('<path d="M17 3L31 18h-8v12H11V18H3z"/>', 34)}<span>Jump</span><kbd>Space</kbd>` }),
  };
  const medals = h('div', { class: 'medals', role: 'img' });
  const [sum, record] = [h('b', {}), h('span', {})];
  const again = go('Play again', () => play());
  const retry = go('Try again', () => { wakeSound(); game.again(); mode = 'play'; show('play'); });
  const box = h('dialog', { class: 'game adv', 'aria-label': `${NAME}'s Adventure` }, canvas,
    h('header', {}, back, energy, h('div', { class: 'stars', html: svg('<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/>') }, count), sound),
    h('div', { class: 'adv-title' }, h('h1', { html: `${NAME}'s <br>Adventure` }), go('Play', () => play(), PLAY)),
    h('div', { class: 'pads' }, pads.throw, pads.jump),
    h('section', { class: 'panel won', role: 'status' }, medals, h('h2', {}, 'You did it!'), h('p', {}, sum, record), again),
    h('section', { class: 'panel tired', role: 'status' }, h('h2', {}, 'Great run!'), retry));
  const show = (name) => { box.dataset.show = name; };

  // ---------- one round ----------
  let paint; let game; let mode = 'title'; let scale = 1; let combo = 0; let comboT = 0; let done = 0; let last = 0;
  let beat = 0; let beatT = 0;
  const music = (dt) => { beatT -= dt; if (beatT > 0) return; beatT += 0.185; if (beat % 2 === 0) note(LOW[beat % 16] - 5, { loud: 0.055, long: 0.35, kind: 'triangle' }); const n = HIGH[beat % 32]; if (n !== null) note(n, { loud: 0.022, long: 0.3 }); beat += 1; };
  function happened(what, x, y, o) {
    if (what === 'star') { combo = game.t - comboT < 0.6 ? Math.min(combo + 1, 9) : 0; comboT = game.t; note(9 + combo, { loud: 0.075, long: 0.35 }); count.textContent = game.me.stars; paint.spark(x, y, 5, { kind: 'star', size: 3.4, speed: 90, life: 0.5 }); return; }
    SOUNDS[what]?.();
    if (what === 'land') paint.spark(x, y, 5, { colors: ['#fff', '#e8dcae'], speed: 60, size: 4, life: 0.4, up: 14, fall: 40 });
    if (what === 'beat') { paint.away(o, x, y); paint.spark(x, y, 14, { kind: 'star', colors: ['#fff', '#ffd76a'], speed: 190, size: 5, life: 0.7 }); }
    if (what === 'crack') { paint.crack(x, y, o.gift); paint.spark(x, y, 18, { colors: FLOWER, speed: 200, life: 0.8 }); }
    if (what === 'gift') paint.spark(x, y, 22, { kind: 'star', colors: FLOWER, speed: 220, life: 0.9 });
    if (what === 'fruit' || what === 'water') { paint.spark(x, y, 9, { kind: 'heart', colors: ['#ff5d95', '#ff9ec4'], speed: 110, size: 4, life: 0.7, up: 40 }); energy.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], 260); }
    if (what === 'ouch' || what === 'noboard') { if (!calm()) paint.bump(7); energy.animate([-5, 5, -4, 3, 0].map((v) => ({ transform: `translateX(${v}px)` })), 320); navigator.vibrate?.(35); }
    if (what === 'fall') paint.spark(x, y, 24, { colors: ['#fff', '#8fe6f2', '#4fd3e6'], speed: 230, up: 160, fall: 700, life: 0.8 });
    if (what === 'flag') paint.spark(x, y + 120, 26, { kind: 'star', colors: FLOWER, speed: 220, life: 1.1 });
    if (what === 'won' || what === 'tired') { done = 0; mode = what; }
  }
  function play() { wakeSound(); game = world(jungle(), happened); mode = 'play'; combo = 0; count.textContent = 0; show('play'); fit(); }
  function title() {
    game = world({ hills: Array.from({ length: 400 }, (_, i) => [i * 330, i % 2 ? 22 : 0]), gaps: [], shelves: [], things: [], end: 1e9, flag: 0, fruits: [], stars: 0 }, happened);
    Object.assign(game.me, { x: 700, board: true, v: 270 });
    mode = 'title'; show('title'); fit();
  }
  function finish() {
    const [n, all] = [game.me.stars, game.level.stars];
    const three = medal(n, all);
    const before = best();
    if (n > before) { try { localStorage.setItem(BEST, n); } catch { /* private window */ } }
    medals.replaceChildren(...[0, 1, 2].map((i) => { const { c } = goldStar(); c.className = i < three ? 'on' : 'off'; c.style.setProperty('--i', i); return c; }));
    medals.setAttribute('aria-label', `${three} of 3 stars`);
    sum.textContent = `${n} / ${all}`;
    record.textContent = n > before ? 'New best!' : `Best ${before}`;
    show('won');
    again.focus({ preventScroll: true });
  }

  // ---------- the buttons ----------
  const jump = (on) => { if (mode === 'play') game.jump(on); };
  const toss = () => { if (mode === 'play') game.throw(); };
  const press = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); wakeSound(); el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } down(); });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { el.classList.remove('down'); up?.(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  press(pads.jump, () => jump(true), () => jump(false)); press(pads.throw, toss); press(canvas, () => jump(true), () => jump(false));
  const key = (e) => {
    const what = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!what || mode !== 'play' || [back, sound].includes(document.activeElement)) return;
    e.preventDefault();
    if (e.repeat) return;
    const down = e.type === 'keydown';
    wakeSound(); pads[what].classList.toggle('down', down);
    if (what === 'jump') jump(down); else if (down) toss();
  };
  const showSound = () => { sound.classList.toggle('off', isQuiet()); sound.setAttribute('aria-pressed', String(!isQuiet())); };
  sound.onclick = () => { setQuiet(!isQuiet()); wakeSound(); showSound(); sound.blur(); };
  back.onclick = () => box.close();

  // ---------- the loop ----------
  function fit() { const [w, tall] = [innerWidth, innerHeight]; const d = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(w * d); canvas.height = Math.round(tall * d); scale = paint.size(w, tall, mode === 'title') * d; }
  let bar = -1; let hint = '';
  function tick(dt) {
    if (mode === 'title') { game.me.energy = 1; if (game.me.x > 120000) game.me.x = 700; }
    if (mode !== 'title' || !calm()) game.step(dt);
    if (mode === 'play') music(dt);
    if (mode === 'won' || mode === 'tired') {
      const was = done; done += dt;
      if (mode === 'won' && Math.floor(done / 0.35) !== Math.floor(was / 0.35)) paint.spark(game.me.x + sin(done * 40) * 150, game.me.y + 190 + sin(done * 17) * 60, 10, { kind: 'star', colors: ['#ff8fb5', '#ffd34d', '#7fe0ff', '#fff'], speed: 170, life: 1.3 });
      const at = mode === 'won' ? 1.5 : 1;
      if (was < at && done >= at) { if (mode === 'won') finish(); else { show('tired'); retry.focus({ preventScroll: true }); } }
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    paint.draw(ctx, game, dt);
    const e = Math.round(game.me.energy * 100);
    if (e !== bar) { bar = e; fill.style.setProperty('--k', e / 100); energy.classList.toggle('low', e < 28); }
    if (game.stop !== hint) { hint = game.stop; box.dataset.hint = hint; }
  }
  let frame = 0;
  const loop = (now) => { frame = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; tick(dt); };

  document.body.append(box);
  box.showModal();
  box.focus({ preventScroll: true });
  box.round = () => game; // for the tests
  paint = painter();
  showSound();
  title();
  addEventListener('resize', fit); addEventListener('keydown', key); addEventListener('keyup', key);
  frame = requestAnimationFrame(loop);
  box.addEventListener('close', () => { cancelAnimationFrame(frame); removeEventListener('resize', fit); removeEventListener('keydown', key); removeEventListener('keyup', key); box.remove(); });
}

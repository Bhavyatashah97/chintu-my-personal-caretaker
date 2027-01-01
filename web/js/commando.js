// Chintu Commando: he runs and shoots his way through an army of junk food. Five lives, no end, and an own record to beat.
// The rules are in cmdrules.js, the drawing in cmdpaint.js and cmdplaces.js, the music in cmdsound.js. Only loaded when somebody opens it (play.js).
import { calm, h } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { isQuiet, setQuiet } from './gamestage.js';
import { LIVES, hardAt, step, world } from './cmdrules.js';
import { loadFood, painter } from './cmdpaint.js';
import { PLACES } from './cmdplaces.js';
import { sounds } from './cmdsound.js';

const LOOK = 'css/commando.css';
const look = () => new Promise((done) => { if (document.querySelector(`link[href="${LOOK}"]`)) { done(); return; } document.head.append(h('link', { rel: 'stylesheet', href: LOOK, onload: done, onerror: done })); });
const num = (n) => Math.round(n).toLocaleString('en-IN');
const svg = (inside, size = 24) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${inside}</svg>`;
const PLAY = svg('<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>');
const HEART = '<path d="M12 21C5 15.6 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.6-10 13z"/>';
const SPEAKER = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path class="on" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="no" d="M16 9.5l5 5M21 9.5l-5 5"/>';
const FLAME = '<path class="f" d="M17 2c2 6 9 8 9 16a9 9 0 0 1-18 0c0-4 3-5 3-9 3 1 4 3 4 5 2-3 3-7 2-12z"/><path class="g" d="M17 14c1 3 4 5 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z"/>';
const GIFT = { chilli: 'Chilli fan', corn: 'Corn blaster', coconut: 'Coconut bombs', carrot: 'Carrot rockets', heart: 'One more life', shield: 'Garlic shield' };
const BOSS = { pizzaking: 'Pizza King', burgertank: 'Burger Tank', donutship: 'Donut Ship' };
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'jump', x: 'tadka' };
const REACH = 46; // how far the thumb moves the stick

export async function openCommando({ best, save }) {
  const audio = sounds({ quiet: isQuiet() });
  audio.wake();
  await Promise.all([ready(), loadFood(), look()]);
  const canvas = h('canvas', { class: 'game-canvas' });
  const ctx = canvas.getContext('2d');
  const go = (label, act, art = '') => h('button', { type: 'button', class: 'cmd-go', onclick: act, html: `${art}<span>${label}</span>` });
  const round = (label, art, act, more = '') => h('button', { type: 'button', class: `round ${more}`, 'aria-label': label, title: label, onclick: act, html: svg(art) });
  const hearts = h('div', { class: 'hearts', role: 'img', html: svg(HEART).repeat(LIVES) });
  const [count, times, said, own, sum, record, facts, bossName, bossBar] = [h('b', {}, '0'), h('i', {}), h('div', { class: 'said', role: 'status' }), h('p', { class: 'own' }), h('b', { class: 'sum' }), h('p', { class: 'record' }), h('p', { class: 'facts2' }), h('span', {}), h('b', {})];
  const bossBox = h('div', { class: 'boss' }, bossName, h('div', { class: 'bar' }, bossBar));
  const back = round('Back', '<path d="M15 5l-7 7 7 7"/>', () => (mode === 'play' && !paused() ? pause() : box.close()));
  const sound = round('Sound', SPEAKER, () => { loud(isQuiet()); sound.blur(); }, 'sound');
  const knob = h('i', {});
  const stick = h('div', { class: 'stick', 'aria-hidden': 'true', html: svg('<path d="M60 8l10 13H50zM60 112l10-13H50zM8 60l13-10v20zM112 60L99 50v20z"/>', 120) }); stick.append(knob);
  const tadka = h('button', { type: 'button', class: 'tadka', disabled: true, html: `${svg(FLAME, 34)}<span>Tadka</span>` });
  const jump = h('button', { type: 'button', class: 'jump', html: `${svg('<path d="M17 3L31 18h-8v12H11V18H3z"/>', 34)}<span>Jump</span>` });
  // The sound is chosen before the game starts
  const choice = [['Sound on', false], ['Sound off', true]].map(([label, off]) => h('button', { type: 'button', class: off ? 'off' : '', onclick: () => loud(!off), html: `${svg(SPEAKER)}<span>${label}</span>` }));
  const again = go('Play again', () => play());
  const on = go('Go on', () => resume(), PLAY);
  const box = h('dialog', { class: 'game cmd', 'aria-label': `${NAME} Commando` }, canvas,
    h('header', {}, back, hearts, h('div', { class: 'points' }, count, times), sound), bossBox, said,
    h('div', { class: 'cmd-title' }, h('div', { class: 'name' }, h('h1', { html: `${NAME} <br>Commando` }), own), h('div', { class: 'begin' }, h('div', { class: 'choice', role: 'group', 'aria-label': 'Sound' }, choice), go('Play', () => play(), PLAY), h('p', { class: 'keys', html: '<kbd>← ↑ ↓ →</kbd> run and aim <kbd>Space</kbd> jump <kbd>X</kbd> tadka' }))),
    h('div', { class: 'pads' }, stick, h('div', { class: 'right' }, tadka, jump)),
    h('section', { class: 'panel over', role: 'status' }, h('h2', {}, 'What a fight!'), sum, record, facts, again),
    h('section', { class: 'panel wait' }, h('h2', {}, 'Pause'), on, h('button', { type: 'button', class: 'quit', onclick: () => box.close() }, 'Stop')));
  const paused = () => box.classList.contains('paused');

  // ---------- one round ----------
  const paint = painter({ still: calm() });
  let game; let mode = 'title'; let scale = 1; let sharp = 1; let last = 0; let frame = 0; let freeze = 0; let ending = 0; let before = 0; let beaten = false; let sayT = 0; let tadkaTold = false;
  function say(text, kind = '', long = 1.9) { said.replaceChildren(h('b', { class: kind }, text)); sayT = long; }
  function fit() { sharp = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(innerWidth * sharp); canvas.height = Math.round(innerHeight * sharp); scale = paint.size(innerWidth, innerHeight, mode === 'title') * sharp; if (mode !== 'title') { game.wide = paint.wide; game.tall = Math.max(700, paint.tall); } }
  const show = (name) => { mode = name; box.dataset.show = name; fit(); };
  const keepBest = () => { if (mode === 'play' && game.score > best()) save(game.score); };
  function title() {
    game = world({ wide: 400, tall: 900 }); Object.assign(game, { drops: [], plats: [], gaps: [] }); game.me.x = 300;
    const add = (k, x, y, more) => ({ id: x, k, x, y, face: -1, r: 27, hit: 0, t: 0, awake: true, ...more });
    game.foes = [add('burger', 446, 0), add('cola', 156, 0, { face: 1 }), add('donut', 420, 178), add('pizza', 176, 175, { chute: true }), add('fries', 600, 0, { aim: Math.PI }), add('barrel', 40, 0), add('burger', -40, 0, { face: 1 })];
    const n = best(); own.textContent = n ? `Your best ${num(n)}` : ''; show('title');
  }
  function play() {
    box.classList.remove('paused'); before = best(); beaten = false; ending = freeze = 0; held.clear(); letGo(); pressed.jump = pressed.tadka = false; game = world(); for (const k of Object.keys(was)) delete was[k];
    audio.wake(); audio.play('press'); show('play'); audio.song(0); audio.start(); numbers(); document.activeElement?.blur?.();
    say(before ? PLACES[0].name : `${matchMedia('(pointer: fine)').matches ? 'Arrow keys' : 'Slide your thumb'} to run and aim. ${NAME} shoots by himself!`, before ? '' : 'help', before ? 1.9 : 4.2);
  }
  function finish() {
    const won = game.score > before; if (won) save(game.score); sum.textContent = num(game.score);
    record.textContent = won ? (before ? 'New record!' : 'Your first record!') : `Best ${num(before)}`; record.classList.toggle('new', won);
    facts.innerHTML = `<b>${num(game.kills)}</b> junk food beaten<br><b>${game.stage}</b> bosses beaten`; audio.stop(); show('over'); again.focus({ preventScroll: true });
  }
  function pause() { if (mode !== 'play' || game.over || paused()) return; letGo(); held.clear(); box.classList.add('paused'); audio.rest(); on.focus({ preventScroll: true }); }
  function resume() { box.classList.remove('paused'); audio.wake(); last = performance.now(); on.blur(); }
  const hidden = () => { if (document.hidden) { pause(); audio.rest(); } else if (!paused()) audio.wake(); };

  // ---------- thumb stick, buttons and keys ----------
  const thumb = { id: null, x: 0, y: 0, ox: 0, oy: 0, hx: 0, hy: 0 }; const pressed = { jump: false, tadka: false }; const held = new Set(); let jumpId = null;
  function letGo() { thumb.id = null; thumb.x = thumb.y = 0; jumpId = null; jump.classList.remove('down'); drawStick(); }
  function drawStick() { stick.style.transform = thumb.id === null ? '' : `translate(${thumb.ox - thumb.hx}px, ${thumb.oy - thumb.hy}px)`; knob.style.transform = `translate(${thumb.x * REACH}px, ${-thumb.y * REACH}px)`; }
  function aim(e) { let x = (e.clientX - thumb.ox) / REACH; let y = -(e.clientY - thumb.oy) / REACH; const d = Math.hypot(x, y); if (d > 1) { if (d > 1.7) { thumb.ox += ((d - 1.7) * REACH * x) / d; thumb.oy -= ((d - 1.7) * REACH * y) / d; } x /= d; y /= d; } thumb.x = x; thumb.y = y; drawStick(); }
  const leap = (e) => { audio.wake(); pressed.jump = true; jumpId = e.pointerId; jump.classList.add('down'); };
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'play' || paused() || e.pointerType === 'mouse') return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    if (e.clientX >= innerWidth * 0.52) { leap(e); return; } if (thumb.id !== null) return; audio.wake();
    const b = stick.getBoundingClientRect(); thumb.hx = b.left + b.width / 2; thumb.hy = b.top + b.height / 2; thumb.id = e.pointerId; const near = Math.hypot(e.clientX - thumb.hx, e.clientY - thumb.hy) < 74; thumb.ox = near ? thumb.hx : e.clientX; thumb.oy = near ? thumb.hy : e.clientY; aim(e);
  });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerId === thumb.id) aim(e); });
  const lift = (e) => { if (e.pointerId === thumb.id) { thumb.id = null; thumb.x = thumb.y = 0; drawStick(); } if (e.pointerId === jumpId) { jumpId = null; jump.classList.remove('down'); } };
  jump.addEventListener('pointerdown', (e) => { e.preventDefault(); leap(e); }); tadka.addEventListener('pointerdown', (e) => { e.preventDefault(); pressed.tadka = true; }); box.addEventListener('contextmenu', (e) => e.preventDefault());
  const key = (e) => {
    const down = e.type === 'keydown'; const name = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (name === 'p' && down && mode === 'play') { if (paused()) resume(); else pause(); return; }
    const what = KEYS[name]; if (!what) return; if (!down) { held.delete(what); return; } if (mode !== 'play' || paused() || [back, sound].includes(document.activeElement)) return; e.preventDefault(); if (e.repeat) return; audio.wake(); held.add(what); if (what in pressed) pressed[what] = true;
  };
  function input() { let x = held.has('right') - held.has('left'); let y = held.has('up') - held.has('down'); if (thumb.id !== null) { const d = Math.hypot(thumb.x, thumb.y); [x, y] = d < 0.22 ? [0, 0] : [thumb.x, thumb.y]; } const q = { x, y, jump: pressed.jump, hold: held.has('jump') || jumpId !== null, blast: pressed.tadka }; pressed.jump = pressed.tadka = false; return q; }
  const showSound = () => { const off = isQuiet(); sound.classList.toggle('off', off); sound.setAttribute('aria-pressed', String(!off)); choice.forEach((x, i) => x.setAttribute('aria-pressed', String(off === (i === 1)))); };
  function loud(yes) { setQuiet(!yes); audio.quiet(!yes); if (paused()) audio.rest(); showSound(); if (yes && mode === 'title') setTimeout(() => audio.play('gift'), 60); }

  // ---------- the numbers on top: only touched when they change ----------
  const was = {}; const put = (k, v, f) => { if (was[k] !== v) { was[k] = v; f(v); } };
  function numbers() {
    const { me, boss } = game;
    put('hearts', me.hearts, (n) => { hearts.setAttribute('aria-label', `${n} of ${LIVES} lives`); [...hearts.children].forEach((x, i) => x.classList.toggle('lost', i >= n)); hearts.classList.toggle('low', n === 1); });
    put('score', game.score, (n) => { count.textContent = num(n); }); put('times', Math.min(5, 1 + Math.floor(game.combo / 5)), (n) => { times.textContent = n > 1 ? `x${n}` : ''; });
    put('power', Math.round(me.power * 50), (n) => { tadka.style.setProperty('--p', n / 50); tadka.classList.toggle('full', n >= 50); tadka.disabled = n < 50; });
    put('boss', boss?.k || '', (k) => { bossBox.classList.toggle('on', !!k); bossName.textContent = BOSS[k] || ''; }); if (boss) put('hp', Math.max(0, Math.round((boss.hp / boss.full) * 100)), (n) => bossBar.style.setProperty('--p', n / 100));
    if (!beaten && before && game.score > before) { beaten = true; say('New record!', 'good'); audio.play('record'); }
  }
  const SOUND = { down: 'beat', open: 'crack', stomp: 'pop', splash: 'water', noshield: 'noboard', crack: 'knock', finale: 'boom', over: 'tired' };
  function happened(e) {
    paint.show(e, game); audio.play(SOUND[e.k] || e.k, e.gun || e.n);
    if (e.k === 'gift') say(`${GIFT[e.is]}${e.is !== 'heart' && e.is !== 'shield' && e.level > 1 ? ` ${'★'.repeat(e.level)}` : '!'}`); if (e.k === 'boss') say(`${BOSS[e.is]}!`, 'bad', 2.2); if (e.k === 'finale') say('You beat it!', 'good', 2.2); if (e.k === 'tadka') say('Tadka!', 'bad', 1.1);
    if (e.k === 'full' && !tadkaTold) { tadkaTold = true; say('Tadka is ready! Press it to blast them all', 'help', 3); } if (e.k === 'place') placeT = 2.3; if (['ouch', 'tadka', 'finale'].includes(e.k)) freeze = 0.07; if (e.k === 'ouch') navigator.vibrate?.(35);
  }

  // ---------- the loop ----------
  let placeT = 0;
  function tick(dt) {
    if (mode === 'title') { if (!calm()) { game.t += dt; for (const f of game.foes) f.t += dt; } } else {
      if (freeze > 0) freeze -= dt; else { const q = input(); const n = Math.max(1, Math.ceil(dt / 0.0175)); for (let i = 0; i < n; i += 1) step(game, dt / n, i ? { ...q, jump: false, blast: false } : q); }
      const list = game.events; game.events = []; list.forEach(happened);
      if (mode === 'play') { numbers(); if (placeT > 0 && (placeT -= dt) <= 0) say(PLACES[game.stage % PLACES.length].name); if (game.over && (ending += dt) > 1.5) finish(); }
      audio.song(game.stage, { boss: !!game.boss, level: hardAt(game) }); audio.tick();
    }
    if (sayT > 0 && (sayT -= dt) <= 0) said.replaceChildren();
    ctx.setTransform(scale, 0, 0, scale, 0, 0); paint.draw(ctx, game, dt, { title: mode === 'title' });
  }
  const loop = (now) => { frame = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!paused() && !box.still) tick(dt); };

  document.body.append(box);
  box.showModal();
  box.focus({ preventScroll: true });
  box.round = () => game; box.tick = tick; // for the tests
  showSound();
  title();
  const list = [['resize', fit], ['keydown', key], ['keyup', key], ['pointerup', lift], ['pointercancel', lift]];
  for (const [n, f] of list) addEventListener(n, f);
  document.addEventListener('visibilitychange', hidden);
  frame = requestAnimationFrame(loop);
  box.addEventListener('close', () => { cancelAnimationFrame(frame); keepBest(); audio.end(); paint.letGo(); canvas.width = 0; document.removeEventListener('visibilitychange', hidden); for (const [n, f] of list) removeEventListener(n, f); box.remove(); });
}

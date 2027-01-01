// Chintu's Crate Bash: he runs through the bazaar and picks up crates by himself. Two thumbs: left throws (hold to hide), right jumps.
// The rules are in crateworld.js, the drawing in cratepaint.js, the music in cratesound.js. Only loaded when somebody opens it (play.js).
import { calm, h } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { isQuiet, setQuiet } from './gamestage.js';
import { FAMILY, LIVES, hardAt, world } from './crateworld.js';
import { loadFood, painter } from './cratepaint.js';
import { sounds } from './cratesound.js';

const PARTY = ['#ff5d95', '#ffd34d', '#5fd6f2', '#fff', '#8d7bff'];
const SAY = { shield: 'Bubble!', arms: 'Super arms!', rain: 'Star rain!', heart: '+1 life' };
const KEYS = { ArrowUp: 'jump', w: 'jump', ' ': 'jump', x: 'throw', f: 'throw', ArrowRight: 'throw', ArrowDown: 'hide', s: 'hide' };
const show_ = (n) => Math.round(n).toLocaleString('en-IN');

const LOOK = 'css/crate.css';
const look = () => new Promise((done) => { if (document.querySelector(`link[href="${LOOK}"]`)) { done(); return; } document.head.append(h('link', { rel: 'stylesheet', href: LOOK, onload: done, onerror: done })); });
const svg = (inside, size = 24) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${inside}</svg>`;
const PLAY = svg('<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>');
const HEART = '<path d="M12 21C5 15.6 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.6-10 13z"/>';
const SPEAKER = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path class="on" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="no" d="M16 9.5l5 5M21 9.5l-5 5"/>';

export async function openCrate({ best, save }) {
  const audio = sounds({ quiet: isQuiet() });
  audio.wake();
  await Promise.all([ready(), loadFood(), look()]);
  const canvas = h('canvas', { class: 'game-canvas' });
  const ctx = canvas.getContext('2d');
  const go = (label, act, art = '') => h('button', { type: 'button', class: 'crate-go', onclick: act, html: `${art}<span>${label}</span>` });
  const round = (label, art, act, more = '') => h('button', { type: 'button', class: `round ${more}`, 'aria-label': label, title: label, onclick: act, html: svg(art) });
  const hearts = h('div', { class: 'hearts', role: 'img', html: svg(HEART).repeat(LIVES) });
  const count = h('b', { class: 'points' }, '0');
  const many = h('b', {});
  const kids = h('div', { class: 'kids', title: 'Babies saved' }, h('img', { src: 'img/chintu/baby.webp', alt: 'Babies saved' }), many);
  const back = round('Back', '<path d="M15 5l-7 7 7 7"/>', () => (mode === 'play' && !paused() ? pause() : box.close()));
  const sound = round('Sound', SPEAKER, () => { loud(isQuiet()); sound.blur(); }, 'sound');
  const pads = {
    throw: h('button', { type: 'button', class: 'throw', html: `${svg('<path d="M5 6h24a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path class="line" d="M4 13h26M4 21h26M10 7v20M24 7v20"/>', 34)}<span>Throw</span><small>Hold to hide</small><kbd>X</kbd>` }),
    jump: h('button', { type: 'button', class: 'jump', html: `${svg('<path d="M17 3L31 18h-8v12H11V18H3z"/>', 34)}<span>Jump</span><kbd>Space</kbd>` }),
  };
  // The sound is chosen before the game starts
  const choice = [['Sound on', false], ['Sound off', true]].map(([label, off]) => h('button', { type: 'button', class: off ? 'off' : '', onclick: () => loud(!off), html: `${svg(SPEAKER)}<span>${label}</span>` }));
  const own = h('p', { class: 'own' });
  const [sum, record] = [h('b', { class: 'sum' }), h('p', { class: 'record' })];
  const again = go('Play again', () => play());
  const on = go('Go on', () => resume(), PLAY);
  const box = h('dialog', { class: 'game crate-game', 'aria-label': `${NAME}'s Crate Bash` }, canvas,
    h('header', {}, back, h('div', { class: 'left' }, hearts, kids), count, sound),
    h('div', { class: 'crate-title' }, h('div', {}, h('h1', { html: `${NAME}'s <br>Crate Bash` }), own), h('div', { class: 'begin' }, h('div', { class: 'choice', role: 'group', 'aria-label': 'Sound' }, choice), go('Play', () => play(), PLAY))),
    h('div', { class: 'pads' }, pads.throw, pads.jump),
    h('section', { class: 'panel over', role: 'status' }, h('h2', {}, 'Great run!'), sum, record, again),
    h('section', { class: 'panel wait' }, h('h2', {}, 'Pause'), on, h('button', { type: 'button', class: 'quit', onclick: () => box.close() }, 'Stop')));
  const show = (name) => { mode = name; box.dataset.show = name; };
  const paused = () => box.classList.contains('paused');

  // ---------- what the world tells us ----------
  let paint; let game; let mode = 'title'; let scale = 1; let last = 0; let combo = 0; let comboT = 0; let ended = 0; let down = false; let before = 0; let beaten = false; let known = best() > 0;
  function happened(what, x, y, o = {}) {
    if (mode === 'title') return;
    if (what === 'star') { combo = game.t - comboT < 0.6 ? Math.min(combo + 1, 10) : 0; comboT = game.t; audio.play('star', combo); paint.spark(x, y, 5, { kind: 'star', size: 3.4, speed: 90, life: 0.5 }); }
    if (what === 'points') paint.word(x, y, o.word || `+${o.n}`, o.word ? '#ffd34d' : '#fff', o.word ? 30 : 20);
    if (what === 'jump' || what === 'throw' || what === 'grab' || what === 'hide' || what === 'stomp' || what === 'tok') audio.play(what);
    if (what === 'land') { audio.play('land'); paint.spark(x, y, 5, { colors: ['#fff', '#f2d8ae'], speed: 60, size: 4, life: 0.4, up: 14, fall: 40 }); }
    if (what === 'grab') paint.spark(x, y, 5, { speed: 80, size: 3, life: 0.35 });
    if (what === 'beat') { audio.play('beat'); paint.away(o, x, y - 28); paint.spark(x, y, 14, { kind: 'star', colors: ['#fff', '#ffd76a'], speed: 200, size: 5, life: 0.7 }); }
    if (what === 'crack') { audio.play('wood'); paint.wood(x, y, o.kind); if (!calm()) paint.bump(3); }
    if (what === 'crumb') paint.spark(x, y, 5, { colors: ['#ffc93d', '#fff2b0'], speed: 90, size: 3.5, life: 0.4 });
    if (what === 'tok') paint.spark(x, y, 6, { colors: ['#ffc93d', '#fff'], speed: 130, size: 4, life: 0.4 });
    if (what === 'gift') { audio.play('gift'); paint.word(x, y + 90, SAY[o.is], '#ffd34d', 30); paint.spark(x, y, 26, { kind: 'star', colors: PARTY, speed: 230, life: 0.9 }); }
    if (what === 'bonk') { audio.play('spring'); paint.spark(x, y, 8, { kind: 'star', speed: 130, life: 0.5 }); }
    if (what === 'free') { audio.play('free'); paint.spark(x, y, 18, { kind: 'heart', colors: ['#ff5d95', '#ffb3cd', '#ffd34d'], speed: 170, size: 5, life: 0.9, up: 60 }); kids.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], 320); }
    if (what === 'family') { audio.play('big'); paint.family(x, y); paint.word(x, y + 170, 'All safe! +1 life', '#ffd34d', 28); }
    if (what === 'heart') { audio.play('heart'); paint.word(x, y + 90, '+1 life', '#ff9ec4', 28); }
    if (what === 'ouch') { audio.play('ouch'); if (!calm()) paint.bump(11); navigator.vibrate?.(40); }
    if (what === 'noshield') { audio.play('pop'); paint.spark(x, y, 20, { colors: ['#fff', '#9be9ff'], speed: 200, life: 0.6 }); }
    if (what === 'fall') { audio.play('fall'); paint.spark(x, y, 24, { colors: ['#fff', '#8fe6f2', '#4fd3e6'], speed: 230, up: 160, fall: 700, life: 0.8 }); }
    if (what === 'spit') audio.play('spit');
    if (what === 'boss') { audio.play('boss'); paint.word(x + game.wide / 2, 300, `King ${o.is[0].toUpperCase()}${o.is.slice(1)}!`, '#ffd34d', 36); }
    if (what === 'knock') { audio.play('knock'); if (!calm()) paint.bump(7); paint.spark(x, y, 12, { kind: 'star', speed: 200, life: 0.6 }); }
    if (what === 'stomp' && !calm()) paint.bump(4);
    if (what === 'bossdown') { audio.play('bossdown'); for (const d of [-80, 0, 80]) paint.spark(x + d, y + 40, 20, { kind: 'star', colors: PARTY, speed: 280, life: 1.3 }); }
    if (what === 'over') { audio.stop(); audio.play('tired'); ended = 0; down = true; keepBest(); }
  }
  function keepBest() { if (mode !== 'title' && game.points > best()) save(game.points); }

  // ---------- one round ----------
  let seen = {};
  function play() {
    before = best(); beaten = false; down = false; box.classList.remove('paused'); audio.wake(); audio.play('press');
    game = world(happened); if (known) Object.assign(game.known, { throw: true, hide: true, jump: true }); known = true;
    paint.fresh(); seen = {}; box.dataset.hint = ''; show('play'); fit(); audio.song(0); audio.start(); numbers();
  }
  function title() { game = world(happened, { demo: true, seed: 11 }); const n = best(); own.textContent = n ? `Your best ${show_(n)}` : ''; paint.fresh(); show('title'); fit(); }
  function finish() {
    const n = game.points; const won = n > before;
    sum.textContent = show_(n); record.textContent = won && before ? 'New record!' : before ? `Best ${show_(before)}` : 'Your first record!'; record.classList.toggle('new', won || !before);
    show('over'); again.focus({ preventScroll: true });
  }
  function pause() { if (mode !== 'play' || paused() || down) return; letGo(); box.classList.add('paused'); audio.rest(); on.focus({ preventScroll: true }); }
  function resume() { box.classList.remove('paused'); audio.wake(); last = performance.now(); on.blur(); }
  const hidden = () => { if (document.hidden) { pause(); audio.rest(); } else if (!paused()) audio.wake(); };

  // ---------- two thumbs: the left half of the screen is the crate (tap throws, hold hides), the right half jumps ----------
  let hold = 0;
  const free = () => mode === 'play' && !paused();
  const jump = (yes) => { if (free() || !yes) game.jump(yes); };
  const crate = (yes, off) => {
    if (yes) { if (!free()) return; clearTimeout(hold); hold = setTimeout(() => { hold = 0; game.keys.hide = true; }, 170); return; }
    if (hold) { clearTimeout(hold); hold = 0; if (!off && free()) game.act(); }
    game.keys.hide = false;
  };
  function letGo() { clearTimeout(hold); hold = 0; game.keys.hide = false; game.jump(false); for (const x of Object.values(pads)) x.classList.remove('down'); }
  const press = (el, which) => {
    const at = {};
    el.addEventListener('pointerdown', (e) => { if (!free()) return; e.preventDefault(); audio.wake(); const name = which(e); at[e.pointerId] = name; pads[name].classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } (name === 'jump' ? jump : crate)(true); });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, (e) => { const name = at[e.pointerId]; if (!name) return; delete at[e.pointerId]; pads[name].classList.remove('down'); (name === 'jump' ? jump : crate)(false, t === 'pointercancel'); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  press(pads.jump, () => 'jump'); press(pads.throw, () => 'throw'); press(canvas, (e) => (e.clientX > innerWidth / 2 ? 'jump' : 'throw'));
  const key = (e) => {
    const what = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; const yes = e.type === 'keydown';
    if (e.key.toLowerCase() === 'p' && yes && mode === 'play') { if (paused()) resume(); else pause(); return; }
    if (!what || !free() || [back, sound].includes(document.activeElement)) return;
    e.preventDefault(); if (e.repeat) return;
    audio.wake(); pads[what === 'jump' ? 'jump' : 'throw'].classList.toggle('down', yes);
    if (what === 'jump') jump(yes); else if (what === 'hide') game.keys.hide = yes; else if (yes) game.act();
  };
  const showSound = () => { const off = isQuiet(); sound.classList.toggle('off', off); sound.setAttribute('aria-pressed', String(!off)); choice.forEach((x, i) => x.setAttribute('aria-pressed', String(off === (i === 1)))); };
  function loud(yes) { setQuiet(!yes); audio.quiet(!yes); showSound(); if (yes && mode === 'title') setTimeout(() => audio.play('gift'), 60); }

  // ---------- the loop ----------
  function numbers() {
    const { me } = game; const fresh = (k, v) => { const is = seen[k] !== v; if (is) seen[k] = v; return is; };
    const had = seen.lives; if (fresh('lives', me.lives)) { hearts.setAttribute('aria-label', `${me.lives} of ${LIVES} lives`); [...hearts.children].forEach((x, i) => x.classList.toggle('lost', i >= me.lives)); hearts.classList.toggle('low', me.lives === 1); if (had > me.lives && !calm()) hearts.animate([-5, 5, -4, 3, 0].map((v) => ({ transform: `translateX(${v}px)` })), 320); }
    if (fresh('kids', me.babies)) many.textContent = `${me.babies}/${FAMILY}`;
    if (fresh('points', game.points)) { count.textContent = show_(game.points); if (!beaten && before && game.points > before) { beaten = true; audio.play('record'); paint.word(me.x, me.y + 190, 'New record!', '#ffd34d', 32); } }
    if (fresh('hint', game.hint)) box.dataset.hint = game.hint;
    box.classList.toggle('has', !!me.carry);
  }
  function fit() {
    const [w, tall] = [innerWidth, innerHeight]; const sharp = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(w * sharp); canvas.height = Math.round(tall * sharp);
    const up = tall > w * 1.15; const [k, wide] = paint.size(w, tall, up ? (mode === 'title' ? tall * 0.3 : Math.min(230, tall * 0.29)) : tall < 560 ? 108 : 150); scale = k * sharp; game.wide = wide;
  }
  function tick(dt) {
    if (mode !== 'title' || !calm()) game.step(mode === 'play' && game.hint ? dt * 0.35 : dt); // the first time everything waits a little for the thumb
    if (mode === 'play') { numbers(); audio.song(game.place % 3, { boss: game.boss?.hp > 0, level: hardAt(game.me.x) }); audio.tick(); if (down) { ended += dt; if (ended > 1.4) finish(); } }
    ctx.setTransform(scale, 0, 0, scale, 0, 0); paint.draw(ctx, game, dt);
  }
  let frame = 0;
  const loop = (now) => { frame = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!paused()) tick(dt); };

  document.body.append(box);
  box.showModal();
  box.focus({ preventScroll: true });
  box.round = () => game; box.tick = tick; // for the tests
  paint = painter();
  showSound();
  title();
  addEventListener('resize', fit); addEventListener('keydown', key); addEventListener('keyup', key); document.addEventListener('visibilitychange', hidden);
  frame = requestAnimationFrame(loop);
  box.addEventListener('cancel', (e) => { if (free() && !down) { e.preventDefault(); pause(); } }); // the phone's back button: first a pause
  box.addEventListener('close', () => { cancelAnimationFrame(frame); clearTimeout(hold); if (mode === 'play') keepBest(); audio.end(); paint.letGo(); canvas.width = canvas.height = 0; document.removeEventListener('visibilitychange', hidden); removeEventListener('resize', fit); removeEventListener('keydown', key); removeEventListener('keyup', key); box.remove(); });
}

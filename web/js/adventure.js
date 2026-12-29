// Chintu's Adventure: he runs through one world without an end, the person jumps and throws. Three lives, and an own record to beat.
// The rules are in advworld.js, the drawing in advpaint.js and advplaces.js, the music in advsound.js. Only loaded when somebody opens it (play.js).
import { calm, h } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { isQuiet, setQuiet } from './gamestage.js';
import { LIVES, METRE, endless, hardAt, placeAt, world } from './advworld.js';
import { loadFood, painter } from './advpaint.js';
import { PLACES } from './advplaces.js';
import { sounds } from './advsound.js';

const BEST = 'inshapedaily-adventure';
// The record in this browser. play.js can give its own way, which also keeps it in the person's data.
const HERE = { best() { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } }, save(n) { try { localStorage.setItem(BEST, n); } catch { /* private window */ } } };
const show_ = (n) => Math.round(n).toLocaleString('en-IN');

const FLOWER = ['#ff8fb5', '#ffd34d', '#fff'];
const KEYS = { ' ': 'jump', ArrowUp: 'jump', w: 'jump', x: 'throw', f: 'throw', ArrowRight: 'throw', Enter: 'throw' };

const svg = (inside, size = 24) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${inside}</svg>`;
const PLAY = svg('<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>');

const LOOK = 'css/adventure.css';
const look = () => new Promise((done) => { if (document.querySelector(`link[href="${LOOK}"]`)) { done(); return; } document.head.append(h('link', { rel: 'stylesheet', href: LOOK, onload: done, onerror: done })); });

const HEART = '<path d="M12 21C5 15.6 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.6-10 13z"/>';
const STAR = '<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/>';
const SPEAKER = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path class="on" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="no" d="M16 9.5l5 5M21 9.5l-5 5"/>';

export async function openAdventure({ best = HERE.best, save = HERE.save } = {}) {
  const audio = sounds({ quiet: isQuiet() });
  audio.wake();
  await Promise.all([ready(), loadFood(), look()]);
  const canvas = h('canvas', { class: 'game-canvas' });
  const ctx = canvas.getContext('2d');
  const go = (label, act, art = '') => h('button', { type: 'button', class: 'adv-go', onclick: act, html: `${art}<span>${label}</span>` });
  const round = (label, art, act, more = '') => h('button', { type: 'button', class: `round ${more}`, 'aria-label': label, title: label, onclick: act, html: svg(art) });
  const hearts = h('div', { class: 'hearts', role: 'img', html: svg(HEART).repeat(LIVES) });
  const count = h('b', {}, '0');
  const times = h('i', {});
  const power = h('div', { class: 'power', role: 'img', 'aria-label': 'Power', html: '<img src="img/e/1f34e.webp" alt=""><i><b></b></i>' });
  const fill = power.querySelector('b');
  const said = h('div', { class: 'said', role: 'status' });
  const back = round('Back', '<path d="M15 5l-7 7 7 7"/>', () => (mode === 'play' && !box.classList.contains('paused') ? pause() : box.close()));
  const sound = round('Sound', SPEAKER, () => { loud(isQuiet()); sound.blur(); }, 'sound');
  const pads = {
    throw: h('button', { type: 'button', class: 'throw', html: `${svg('<path d="M20 2c1 7 11 12 9 21-2 10-21 10-23 0C4 14 15 11 20 2z"/><path class="line" d="M19 8c-6 9-6 14-5 20M20 9c4 8 3 13 2 19"/>', 34)}<span>Throw</span><kbd>X</kbd>` }),
    jump: h('button', { type: 'button', class: 'jump', html: `${svg('<path d="M17 3L31 18h-8v12H11V18H3z"/>', 34)}<span>Jump</span><kbd>Space</kbd>` }),
  };
  // The sound is chosen before the game starts
  const choice = [['Sound on', false], ['Sound off', true]].map(([label, off]) => h('button', { type: 'button', class: off ? 'off' : '', onclick: () => loud(!off), html: `${svg(SPEAKER)}<span>${label}</span>` }));
  const own = h('p', { class: 'own' });
  const [sum, record, facts] = [h('b', { class: 'sum' }), h('p', { class: 'record' }), h('p', { class: 'facts3' })];
  const again = go('Play again', () => play());
  const on = go('Go on', () => resume(), PLAY);
  const box = h('dialog', { class: 'game adv', 'aria-label': `${NAME}'s Adventure` }, canvas,
    h('header', {}, back, h('div', { class: 'left' }, hearts, power), h('div', { class: 'stars' }, count, times), sound), said,
    h('div', { class: 'adv-title' }, h('div', { class: 'name' }, h('h1', { html: `${NAME}'s <br>Adventure` }), own), h('div', { class: 'begin' }, h('div', { class: 'choice', role: 'group', 'aria-label': 'Sound' }, choice), go('Play', () => play(), PLAY))),
    h('div', { class: 'pads' }, pads.throw, pads.jump),
    h('section', { class: 'panel over', role: 'status' }, h('h2', {}, 'Great run!'), sum, record, facts, again),
    h('section', { class: 'panel wait' }, h('h2', {}, 'Pause'), on, h('button', { type: 'button', class: 'quit', onclick: () => box.close() }, 'Stop')));
  const show = (name) => { box.dataset.show = name; };

  // ---------- one round ----------
  let paint; let game; let mode = 'title'; let scale = 1; let combo = 0; let comboT = 0; let done = 0; let last = 0; let zoom = 1; let beaten = false; let before = 0; let known = best() > 0;
  let queue = []; let sayT = 0;
  const say = (text, kind = '') => { queue = queue.filter((q) => q[1] !== kind || !kind); queue.push([text, kind]); };
  const saying = (dt) => { sayT -= dt; if (sayT > 0 || !queue.length) return; const [text, kind] = queue.shift(); said.replaceChildren(h('b', { class: kind }, text)); sayT = queue.length ? 0.9 : 1.6; };
  const drawHearts = () => { const n = game.me.lives; hearts.setAttribute('aria-label', `${n} of ${LIVES} lives`); [...hearts.children].forEach((x, i) => x.classList.toggle('lost', i >= n)); hearts.classList.toggle('low', n === 1); };
  function happened(what, x, y, o) {
    if (what === 'star') { combo = game.t - comboT < 0.6 ? combo + 1 : 0; comboT = game.t; audio.play('star', combo); paint.spark(x, y, 5, { kind: 'star', size: 3.4, speed: 90, life: 0.5 }); return; }
    audio.play(what, what === 'times' ? o : undefined);
    if (what === 'land') paint.spark(x, y, 5, { colors: PLACES[placeAt(x) % PLACES.length].dust, speed: 60, size: 4, life: 0.4, up: 14, fall: 40 });
    if (what === 'beat') { paint.away(o, x, y); paint.plus(x, y, `+${o.n}`); paint.spark(x, y, 14, { kind: 'star', colors: ['#fff', '#ffd76a'], speed: 190, size: 5, life: 0.7 }); if (game.me.big > 0 && !calm()) paint.bump(4); }
    if (what === 'crack') { paint.crack(x, y, o.gift); paint.spark(x, y, 18, { colors: FLOWER, speed: 200, life: 0.8 }); }
    if (what === 'gift') { paint.spark(x, y, 22, { kind: 'star', colors: FLOWER, speed: 220, life: 0.9 }); say({ board: 'Skateboard!', magnet: 'Magnet!', shield: 'Shield!', double: 'Double points!', wings: 'Fly! Hold Jump' }[o.is], 'gift'); }
    if (['fruit', 'water', 'heart', 'fly'].includes(what)) { paint.spark(x, y, 9, { kind: 'heart', colors: ['#ff5d95', '#ff9ec4'], speed: 110, size: 4, life: 0.7, up: 40 }); paint.plus(x, y, `+${o.n}`, '#ffe27a'); }
    if (what === 'heart') { drawHearts(); say('One more life!', 'good'); }
    if (what === 'ouch' || what === 'noboard') { if (!calm()) paint.bump(7); navigator.vibrate?.(35); }
    if (what === 'life' || what === 'tired') { drawHearts(); if (!calm()) hearts.animate([-5, 5, -4, 3, 0].map((v) => ({ transform: `translateX(${v}px)` })), 320); }
    if (what === 'fall') paint.spark(x, y, 24, { colors: ['#fff', '#8fe6f2', '#4fd3e6'], speed: 230, up: 160, fall: 700, life: 0.8 });
    if (what === 'big') { paint.spark(x, y, 34, { kind: 'star', colors: FLOWER, speed: 300, life: 1.1 }); say(`Super ${NAME}!`, 'good'); }
    if (what === 'times') say(`x${o}`, 'times');
    if (what === 'place') { say(PLACES[o % PLACES.length].name); paint.spark(x, y + 120, 20, { kind: 'star', colors: FLOWER, speed: 220, life: 1.1 }); }
    if (what === 'boss') say(`Big ${o.is}!`, 'bad');
    if (what === 'knock') { paint.spark(x, y, 9, { colors: ['#fff', '#ffd76a'], speed: 170, size: 5, life: 0.5 }); if (!calm()) paint.bump(2); }
    if (what === 'bossdown') { paint.spark(x, y, 46, { kind: 'star', colors: ['#fff', '#ffd76a', '#ff8fb5', '#7fe0ff'], speed: 330, size: 7, life: 1.3 }); paint.plus(x, y, `+${o.n}`, '#ffe27a'); say('You beat it!', 'good'); }
    if (what === 'tired') { done = 0; mode = 'tired'; audio.stop(); keepBest(); }
  }
  function keepBest() { const n = game.points(); if (mode !== 'title' && n > best()) save(n); }
  function play() {
    if (mode === 'play') keepBest();
    before = best(); beaten = false; box.classList.remove('paused'); audio.wake(); audio.play('press');
    game = world(endless(), happened); if (known) game.learned = { jump: true, throw: true }; known = true;
    mode = 'play'; combo = 0; zoom = 1; queue = []; bar = -1; score = -1; show('play'); drawHearts(); fit(); audio.song(0); audio.start(); say('Jungle');
  }
  function title() {
    game = world({ hills: Array.from({ length: 400 }, (_, i) => [i * 330, i % 2 ? 22 : 0]), gaps: [], shelves: [], things: [] }, happened);
    Object.assign(game.me, { x: 700, board: true, v: 240 });
    const n = best(); own.textContent = n ? `Your best ${show_(n)}` : '';
    mode = 'title'; show('title'); fit();
  }
  function finish() {
    const n = game.points(); const won = n > before && before > 0;
    sum.textContent = show_(n);
    record.textContent = won ? 'New record!' : before ? `Best ${show_(before)}` : 'Your first record!';
    record.classList.toggle('new', won || !before);
    facts.replaceChildren(...[[STAR, game.me.stars, 'adv-got'], ['<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>', `${show_(game.me.x / METRE)} m`, 'adv-far'], ['<path d="M4 4l16 16M20 4L4 20"/>', game.me.beaten, 'adv-beat']].map(([art, value, label]) => h('span', { class: label, title: label, html: `${svg(art)}<b>${value}</b>` })));
    show('over');
    again.focus({ preventScroll: true });
  }
  function pause() { if (mode !== 'play' || box.classList.contains('paused')) return; game.jump(false); box.classList.add('paused'); audio.rest(); on.focus({ preventScroll: true }); }
  function resume() { box.classList.remove('paused'); audio.wake(); last = performance.now(); on.blur(); }
  const hidden = () => { if (document.hidden) { pause(); audio.rest(); } else if (mode !== 'play') audio.wake(); };

  // ---------- the buttons ----------
  const jump = (on) => { if (mode === 'play') game.jump(on); };
  const toss = () => { if (mode === 'play') game.throw(); };
  const paused = () => box.classList.contains('paused');
  const press = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.wake(); el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } down(); });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { el.classList.remove('down'); up?.(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  press(pads.jump, () => jump(true), () => jump(false)); press(pads.throw, toss); press(canvas, () => jump(true), () => jump(false));
  const key = (e) => {
    const what = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (e.key.toLowerCase() === 'p' && e.type === 'keydown' && mode === 'play') { if (paused()) resume(); else pause(); return; }
    if (!what || mode !== 'play' || paused() || [back, sound].includes(document.activeElement)) return;
    e.preventDefault();
    if (e.repeat) return;
    const down = e.type === 'keydown';
    audio.wake(); pads[what].classList.toggle('down', down);
    if (what === 'jump') jump(down); else if (down) toss();
  };
  const showSound = () => { const off = isQuiet(); sound.classList.toggle('off', off); sound.setAttribute('aria-pressed', String(!off)); choice.forEach((x, i) => x.setAttribute('aria-pressed', String(off === (i === 1)))); };
  function loud(yes) { setQuiet(!yes); audio.quiet(!yes); showSound(); if (yes && mode === 'title') setTimeout(() => audio.play('gift'), 60); }

  // ---------- the loop ----------
  let sharp = 1;
  const measure = () => { scale = paint.size(innerWidth, innerHeight, mode === 'title', zoom) * sharp; game.far = Math.min(430, paint.wide - paint.lead - 72); };
  function fit() { sharp = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(innerWidth * sharp); canvas.height = Math.round(innerHeight * sharp); measure(); }
  let bar = -1; let hint = ''; let score = -1; let many = 0;
  function tick(dt) {
    const { me } = game;
    if (mode === 'title' && me.x > 120000) me.x = 700;
    if (mode !== 'title' || !calm()) game.step(dt);
    const hard = hardAt(me.x);
    if (mode === 'play') {
      zoom += ((1 - 0.16 * hard) * (me.wings > 0 ? 0.93 : 1) - zoom) * Math.min(1, dt * 1.5); measure(); // a wider look when he runs fast
      audio.song(placeAt(me.x), { boss: !!game.boss && !game.boss.away, big: me.big > 0, level: hard }); audio.tick();
      const n = game.points(); if (n !== score) { score = n; count.textContent = show_(n); }
      if (!beaten && before && n > before) { beaten = true; say('New record!', 'good'); audio.play('record'); paint.spark(me.x, me.y + 120, 40, { kind: 'star', colors: FLOWER, speed: 300, life: 1.3 }); }
      if (game.times() !== many) { many = game.times(); times.textContent = many > 1 ? `x${many}` : ''; }
    }
    if (mode === 'tired') { const was = done; done += dt; if (was < 1.1 && done >= 1.1) finish(); }
    saying(dt);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    paint.draw(ctx, game, dt);
    const e = Math.round(me.power * 100);
    if (e !== bar) { bar = e; fill.style.setProperty('--k', e / 100); power.classList.toggle('full', me.big > 0); }
    if (game.stop !== hint) { hint = game.stop; box.dataset.hint = hint; }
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
  addEventListener('resize', fit); addEventListener('keydown', key); addEventListener('keyup', key);
  document.addEventListener('visibilitychange', hidden);
  frame = requestAnimationFrame(loop);
  box.addEventListener('close', () => { cancelAnimationFrame(frame); if (mode === 'play') keepBest(); audio.end(); paint.letGo(); document.removeEventListener('visibilitychange', hidden); removeEventListener('resize', fit); removeEventListener('keydown', key); removeEventListener('keyup', key); box.remove(); });
}

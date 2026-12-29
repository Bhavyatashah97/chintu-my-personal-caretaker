// Chintu Jump, the pages around the game: the first page with the sound choice, the hearts and points, the pause and the end.
// Only loaded when somebody opens it (play.js).
import { calm, h } from './ui.js';
import { ready } from './alive.js';
import { NAME } from './helper.js';
import { goldStar, isQuiet, pinkHeart, setQuiet, stage, wakeSound, speaker } from './gamestage.js';
import { gameSound } from './gamesound.js';
import { jump } from './jump.js';
import { HEARTS } from './skyworld.js';

const LOOK = 'css/cloudgame.css';
const look = () => new Promise((done) => { if (document.querySelector(`link[href="${LOOK}"]`)) { done(); return; } document.head.append(h('link', { rel: 'stylesheet', href: LOOK, onload: done, onerror: done })); });
const svg = (inside) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inside}</svg>`;
const HORN = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/>';
const ART = { back: svg('<path d="M15 5l-7 7 7 7"/>'), pause: svg('<path d="M9 6v12M15 6v12"/>'), play: svg('<path class="full" d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>'), again: svg('<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>'), loud: svg(`${HORN}<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>`), quiet: svg(`${HORN}<path d="M16 9.5l5 5M21 9.5l-5 5"/>`) };
const number = (n) => n.toLocaleString('en-IN');

// `best()` gives the record, `save(points)` keeps a new one.
export async function openClouds({ best, save }) {
  await Promise.all([ready(), look()]);
  let snd = null; const sound = () => { if (!snd && speaker()) snd = gameSound(); return snd; };
  const round = (name, label, onclick) => h('button', { type: 'button', class: 'round', 'aria-label': label, title: label, onclick, html: ART[name] });
  const go = (label, art, onclick) => h('button', { type: 'button', class: 'cloud-go', onclick, html: `${ART[art]}<span>${label}</span>` });

  // The same choice stands on the first page and on the pause page
  const switches = [];
  const choice = () => {
    const pick = (loud) => h('button', { type: 'button', class: 'pick', html: `${ART[loud ? 'loud' : 'quiet']}<span>${loud ? 'Sound on' : 'Sound off'}</span>`, onclick: () => { hush(!loud); if (loud) sound()?.play('tap'); } });
    const both = [pick(true), pick(false)]; switches.push(both);
    return h('div', { class: 'cloud-sound', role: 'group', 'aria-label': 'Sound' }, both);
  };
  function hush(quiet) {
    setQuiet(quiet); wakeSound(); sound()?.sync();
    for (const [loud, off] of switches) { loud.setAttribute('aria-pressed', String(!quiet)); off.setAttribute('aria-pressed', String(quiet)); }
    speak.innerHTML = ART[quiet ? 'quiet' : 'loud']; speak.setAttribute('aria-pressed', String(!quiet));
  }
  const speak = round('loud', 'Sound', () => hush(!isQuiet())); speak.classList.add('speak');

  const hearts = Array.from({ length: HEARTS }, () => pinkHeart().c);
  const lives = h('span', { class: 'cloud-lives', role: 'img' }, hearts);
  const count = h('b', { class: 'cloud-points', 'aria-label': 'Points' }, '0');
  const bestLine = h('p', { class: 'cloud-best' });
  const [sum, title, record] = [h('b', { class: 'sum' }), h('h2', {}), h('p', {})];
  const first = go('Play', 'play', () => begin());
  const on = go('Go on', 'play', () => rest(false));
  const again = go('Play again', 'again', () => begin());
  const row = (word, ...art) => h('p', { class: word === 'Catch' ? 'good' : 'bad' }, h('b', {}, word), art);
  const face = (name) => h('img', { src: `img/e/${name}.webp`, alt: '' });
  const box = h('dialog', { class: 'game clouds', 'aria-label': `${NAME} Jump` },
    h('header', {}, round('back', 'Back', () => box.close()), lives, count, speak, round('pause', 'Pause', () => rest(true))),
    h('section', { class: 'first' }, h('h1', { html: `${NAME}<br>Jump` }), h('div', { class: 'cloud-low' }, bestLine,
      h('div', { class: 'cloud-help' }, row('Catch', goldStar().c, pinkHeart().c, face('1f388')), row('Avoid', face('26a1'), face('1f354'), face('1f369'))), choice(), first)),
    h('section', { class: 'panel paused' }, h('h2', {}, 'Paused'), choice(), on),
    h('section', { class: 'panel over', role: 'status' }, title, sum, record, again));
  const show = (name) => { box.dataset.show = name; box.querySelectorAll('section').forEach((x) => { x.inert = !x.classList.contains(name); }); };

  let old = best();
  const keep = () => { const n = game.world.points; if (started && n > best()) save(n); };
  let started = false;
  const HEAR = {
    points: (n) => { count.textContent = number(n); },
    lives: (n) => { hearts.forEach((c, i) => c.classList.toggle('off', i >= n)); lives.setAttribute('aria-label', `${n} of ${HEARTS} hearts`); if (n < HEARTS && !calm()) lives.animate([-5, 5, -4, 3, 0].map((v) => ({ transform: `translateX(${v}px)` })), 320); },
    hide: () => rest(true),
    over: () => { snd?.play('over'); snd?.music(false); },
    done: (world) => {
      const n = world.points; const better = n > old; keep();
      title.textContent = better ? 'New record!' : n > old * 0.8 && old ? 'So close!' : 'Good jumping!';
      sum.textContent = number(n); record.textContent = better ? (old ? `Before: ${number(old)}` : 'Your first record') : `Best: ${number(old)}`;
      box.classList.toggle('better', better); show('over'); again.focus({ preventScroll: true });
    },
  };
  const game = jump({ still: calm(), tell: (name, value) => { if (HEAR[name]) HEAR[name](value); else { snd?.play(name, value); if (!calm() && ['ouch', 'zap', 'fall'].includes(name)) navigator.vibrate?.(35); } } });
  function begin() {
    old = best(); started = true; wakeSound(); const s = sound(); s?.play('tap'); s?.fresh(); s?.music(true);
    count.textContent = '0'; game.start(old); show('play'); document.activeElement?.blur();
  }
  function rest(yes) {
    if (!game.playing || game.paused === yes) return;
    game.paused = yes; game.keys.clear(); game.world.steer(0); wakeSound(); sound()?.music(!yes); show(yes ? 'paused' : 'play');
    if (yes) on.focus({ preventScroll: true }); else document.activeElement?.blur();
  }

  box.addEventListener('cancel', (e) => { if (game.playing && !game.paused) { e.preventDefault(); rest(true); } });
  box.addEventListener('close', () => { live.stop(); snd?.stop(); keep(); box.remove(); });
  document.body.append(box);
  bestLine.textContent = old ? `Your best: ${number(old)}` : ''; bestLine.hidden = !old;
  hush(isQuiet()); show('first'); box.showModal(); first.focus({ preventScroll: true });
  // The tune plays inside the loop of the game, so it stops when the game stops
  const draw = game.draw; game.draw = (ctx, dt) => { snd?.tick(game.hard); draw(ctx, dt); };
  const live = stage(box, game);
}

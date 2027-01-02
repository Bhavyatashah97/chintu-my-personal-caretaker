// The helper on every page: he stands on every page, says what is needed now, and opens what he can do. He has his own place: at the end of the menu, so he never stands in front of a button.
import * as S from './store.js';
import * as T from './state.js';
import { greet } from './voice.js';
import { h, icon, button, sheet, helper, pic, calm } from './ui.js';
import { NAME } from './helper.js';
import { companion, living } from './alive.js';
import { askDiet } from './food.js';
import { askWorkout } from './askworkout.js';
import { send, talk as listen } from './chat.js';
import { dayNow, nextNudge, stillTrue, sleepReply, settings, careDay } from './caring.js';
import { ACTS, awayOn, feel, moodFaces, openCaring, sleepChips } from './careacts.js';

const PLACE = 'inshapedaily-helper';
const read = () => { try { return JSON.parse(localStorage.getItem(PLACE)) || {}; } catch { return {}; } };
const keep = (more) => { try { localStorage.setItem(PLACE, JSON.stringify({ ...read(), ...more })); } catch { /* private window */ } };

// What the helper can do, with big pictures
export function openHelper(go) {
  const name = (T.profile().name || '').trim();
  let said = null; // the answer to a mood
  const words = h('input', { type: 'text', placeholder: `Write to ${NAME}`, 'aria-label': `Write to ${NAME}`, maxlength: '1500', enterkeyhint: 'send' });
  sheet(NAME, ({ close, redraw }) => {
    const then = (act) => () => { close(); act(); };
    const tile = (art, title, act) => h('button', { type: 'button', class: 'tile', onclick: then(act) }, pic(art), h('b', {}, title));
    const answer = (act, ...rest) => () => { if (act === 'bye') { said = null; redraw(); return; } const next = ACTS[act](...rest); if (next) { said = next; redraw(); } else close(); };
    return [
      h('div', { class: 'helper-hello' }, living(said?.pose || 'hi'), h('div', { class: 'speech', role: 'status' }, said ? h('p', {}, said.text) : h('p', {}, h('b', {}, `Hi${name ? ` ${name}` : ''}!`), 'Tell me anything.'), said?.do && buttons(said.do, answer))),
      h('form', { class: 'helper-ask', onsubmit: (e) => { e.preventDefault(); const text = words.value.trim(); close(); go('chat'); if (text) send(text); } }, words, h('button', { type: 'button', class: 'mic', 'aria-label': 'Talk', title: 'Talk', onclick: () => { close(); go('chat'); listen(); } }, icon('mic', 'fill')), h('button', { type: 'submit', class: 'send', 'aria-label': 'Send', title: 'Send' }, icon('send', 'fill'))),
      h('div', { class: 'tiles helper-tiles', style: '--n:3;--wide:3' }, tile('🥗', 'Diet plan', () => askDiet()), tile('💪', 'Workout', () => askWorkout()), tile('💗', 'My care', openCaring)),
      !settings().off.includes('mood') && !S.get(`mood:${careDay()}`) && h('div', { class: 'helper-mood' }, h('b', {}, 'How do you feel?'), moodFaces((id) => { said = feel(id, dayNow(memory())); redraw(); })),
    ];
  }, { color: 'helper-sheet' });
}
// Chintu in More: talk to him, or see how he takes care
export const openChintu = (go) => sheet(NAME, ({ close }) => {
  const way = (art, title, act) => h('button', { type: 'button', class: 'tile', onclick: () => { close(); act(); } }, art, h('b', {}, title));
  return h('div', { class: 'two-ways' }, way(helper('hi'), `Ask ${NAME}`, () => go('chat')), way(pic('💗'), 'My care', openCaring));
}, { color: 'helper-sheet' });
const buttons = (list, act) => h('div', { class: 'do' }, list.map(([label, ...what], i) => button(label, act(...what), { kind: i ? '' : 'primary' })));

// ---------- what he says by himself ----------
// This device remembers what was said and when, so nothing comes too often.
const SAID = 'inshapedaily-said';
const memory = () => { try { return JSON.parse(localStorage.getItem(SAID)) || {}; } catch { return {}; } };
const remember = (more) => { try { localStorage.setItem(SAID, JSON.stringify({ ...memory(), ...more })); } catch { /* private window */ } };
function wrote(id, at = Date.now()) { remember({ log: [...(memory().log || []).filter((l) => at - l.at < 15 * 864e5), { id, at }] }); }

let talk = null; // the message on the screen: { message, box, timer }
let told = null; // the last system message, for when the person comes back
let started = 0;
const busy = () => !node?.isConnected || node.hidden || node.classList.contains('moving') || !!document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');

function hush() {
  if (!talk) return;
  clearTimeout(talk.timer);
  const { box } = talk;
  talk = null;
  box.classList.add('out');
  setTimeout(() => box.remove(), calm() ? 0 : 200);
  node.classList.remove('talk');
  pet.quiet();
  node.querySelector('.helper').replaceWith(helper('hi'));
}
// Above the menu on a phone, next to him on a laptop
function beside() {
  if (!talk) return;
  const { left, right, top, bottom } = node.getBoundingClientRect();
  const wide = sideMenu();
  talk.box.classList.toggle('on-left', wide);
  Object.assign(talk.box.style, wide ? { left: `${right - 6}px`, right: '', bottom: `${Math.max(12, innerHeight - bottom + 40)}px` } : { left: '', right: `${Math.max(10, document.documentElement.clientWidth - right)}px`, bottom: `${innerHeight - top + 8}px` });
}
// Shows a message next to him. An answer goes away sooner than a message with buttons.
function say(message) {
  hush();
  const { pose, text, ask, do: list } = message;
  const reply = (next) => { hush(); if (next) say(next); setTimeout(check, 300); };
  const act = (name, ...rest) => () => {
    if (name === 'later') { const now = memory(); remember({ snooze: { ...now.snooze, [message.id]: Date.now() + 36e5 }, log: now.log.map((l, i, all) => (l.id === message.id && i === all.findLastIndex((x) => x.id === l.id) ? { id: `${l.id}, later`, at: l.at } : l)) }); hush(); return; }
    if (name === 'teeth') wrote('night');
    reply(ACTS[name](...rest));
  };
  const box = h('div', { class: 'dock-say', role: 'status' }, h('p', {}, text),
    ask === 'mood' ? moodFaces((id) => reply(feel(id, dayNow(memory())))) : ask === 'sleep' ? sleepChips((n) => reply(sleepReply(n))) : list && buttons(list, act),
    h('button', { type: 'button', class: 'shut', 'aria-label': 'Close', title: 'Close', onclick: hush }, icon('x')));
  talk = { message, box, timer: setTimeout(hush, message.long ? 6e5 : list || ask ? 25000 : 7000) };
  // He waits a little longer while the person reads with the mouse on it. An answer needs no press, so it goes in any case.
  const wait = (ms) => () => { if (talk?.box === box) { clearTimeout(talk.timer); talk.timer = setTimeout(hush, ms); } };
  if ((list || ask) && !message.long) { box.addEventListener('pointerenter', wait(60000)); box.addEventListener('pointerleave', wait(9000)); }
  node.querySelector('.helper').replaceWith(helper(pose));
  pet.say(pose);
  node.classList.remove('jump');
  void node.offsetWidth; // so he jumps again
  node.classList.add('talk', 'jump');
  setTimeout(() => node.classList.remove('jump'), 850);
  node.after(box);
  beside();
}
// While another window is in front, a system message says it. Moods and the period are never in one.
async function tellAway(message) {
  told = message;
  const worker = await navigator.serviceWorker.getRegistration();
  worker?.showNotification(NAME, { silent: await greet(), body: message.text, icon: 'icons/chintu.png', badge: 'icons/badge.png', tag: 'helper' });
}
function check() {
  if (!T.profile() || Date.now() - started < 3000) return;
  if (document.hidden) {
    if (!awayOn()) return;
    const next = nextNudge(dayNow(memory()), { quiet: true });
    if (next) { wrote(next.id); tellAway(next); }
    return;
  }
  if (talk) {
    if (talk.message.id && (node.hidden || !stillTrue(talk.message, dayNow(memory())))) hush();
    return;
  }
  if (busy()) return;
  const day = dayNow(memory());
  // The person comes back after a system message: he says the same thing again, now with its buttons.
  const again = told && stillTrue(told, day) ? told : null;
  told = null;
  const next = again || nextNudge(day);
  if (!next) return;
  if (!again) wrote(next.id);
  say(next);
}
let soon = 0;
const look = (ms = 400) => { clearTimeout(soon); soon = setTimeout(check, ms); };

let node = null;
let pet = null; // the moving helper inside the button
const EDGE = 12;
const sideMenu = () => { const menu = document.querySelector('.nav')?.getBoundingClientRect(); return !!menu && menu.height > menu.width; }; // on a laptop the menu is on the left
// How far he may walk when he plays: over the page, not over the menu.
function room() {
  const menu = document.querySelector('.nav')?.getBoundingClientRect();
  const side = sideMenu();
  return { left: (side ? menu.right : 0) + EDGE, right: innerWidth - node.offsetWidth - EDGE, top: EDGE, bottom: innerHeight - EDGE - node.offsetHeight };
}
const within = (v, from, to) => Math.min(Math.max(v, from), Math.max(from, to));
// css/helper.css knows his place
function place() { node.removeAttribute('style'); node.classList.toggle('on-left', sideMenu()); beside(); }

function make(go) {
  node = h('button', { type: 'button', class: 'dock', 'aria-label': `Ask ${NAME}`, title: `Ask ${NAME}` }, helper('hi'));
  pet = companion(node, room, () => !busy() && !talk);
  let from = null;
  let moved = false;
  node.addEventListener('pointerdown', (e) => { if (e.button) return; const { left, top } = node.getBoundingClientRect(); from = { x: e.clientX, y: e.clientY, left, top }; moved = false; node.setPointerCapture(e.pointerId); });
  node.addEventListener('pointermove', (e) => {
    if (!from) return;
    const [x, y] = [e.clientX - from.x, e.clientY - from.y];
    if (!moved && Math.hypot(x, y) < 8) return;
    if (!moved) { hush(); pet.held(); }
    moved = true;
    node.classList.add('moving');
    const box = { ...room(), left: EDGE };
    node.style.right = node.style.bottom = 'auto';
    node.style.left = `${within(from.left + x, box.left, box.right)}px`;
    node.style.top = `${within(from.top + y, box.top, box.bottom)}px`;
  });
  const drop = () => {
    from = null;
    const was = node.getBoundingClientRect();
    place(); // his place is ready at once, he himself still falls
    const now = node.getBoundingClientRect();
    pet.drop(was.left - now.left, was.top - now.top);
    node.classList.remove('moving');
  };
  node.addEventListener('pointerup', drop);
  node.addEventListener('pointercancel', drop);
  // One press opens his page at once, also when he is out playing. Then he walks home behind it.
  node.addEventListener('click', () => {
    if (moved) { moved = false; return; }
    node.querySelector('.dock-tip')?.remove();
    keep({ met: true });
    hush();
    pet.home(true);
    if (!document.querySelector('dialog[open]')) openHelper(go);
  });
  addEventListener('resize', place);
  if (!memory().since) remember({ since: Date.now() });
  started = Date.now() + (read().met ? 0 : 5000); // the first time he says his name before anything else
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(1200); });
  // The first time it says what it is
  if (!read().met) {
    const tip = h('span', { class: 'dock-tip' }, `Hi, I am ${NAME}!`);
    setTimeout(() => node.append(tip), calm() ? 0 : 1400);
    setTimeout(() => { tip.remove(); keep({ met: true }); }, 6500);
  }
}
// Something new was saved today: he eats, drinks or lifts with the person.
let had = null;
function cheer() {
  const day = S.today();
  const now = { day, food: T.eaten(day).length, water: T.water(day), move: T.workouts(day).length };
  const kind = had?.day === day && ['move', 'food', 'water'].find((k) => now[k] > had[k]);
  had = now;
  if (kind) pet.cheer(kind);
}
// Shows the button. In the chat the person already talks to the helper, so it is not needed there.
export function dock(go) {
  if (!node) make(go);
  if (!node.isConnected) document.body.append(node);
  node.hidden = T.ui.page === 'chat' || !S.get('profile');
  if (node.hidden) hush();
  pet.start();
  pet.home();
  if (!node.hidden) cheer();
  place();
  look(Math.max(400, started + 3300 - Date.now()));
}
export const undock = () => { hush(); node?.remove(); };

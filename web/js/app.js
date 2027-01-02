import * as S from './store.js';
import * as T from './state.js';
import { askNow } from './leftover.js';
import { h, icon, field, helper, pic, calm } from './ui.js';
import { NAME } from './helper.js';
import { dock, undock } from './dock.js';
import { apply } from './theme.js';
import * as C from './cloud.js';
import { loginPage } from './login.js';
import { maybeInvite, openTimes, startBells } from './bells.js';
import { isStudent } from './study.js';
import { openAsk } from './answers.js';
import { allPictures } from './pics.js';
import { showAs, wake } from './figure.js';
import { onboarding } from './setup.js';
import { todayPage } from './today.js';
import { foodPage } from './food.js';
import { movePage } from './move.js';
import { healthPage } from './healthpage.js';
import { progressPage } from './progress.js';
import { periodPage } from './period.js';
import { herPage, all as hers } from './herperiod.js';
import { chatPage, clearChat } from './chat.js';
import { playPage } from './play.js';
import { settingsPage, editStep } from './settings.js';

const root = document.getElementById('app');
const PAGES = {
  today: ['Home', 'home', todayPage], food: ['Food', 'food', foodPage], move: ['Exercise', 'move', movePage], progress: ['Progress', 'progress', progressPage],
  health: ['Health', 'health', healthPage], cycle: ['Period', 'cycle', (go) => (T.profile().sex === 'm' ? herPage(go) : periodPage(go))], chat: [NAME, 'helper', chatPage], play: ['Games', 'play', playPage], settings: ['More', 'settings', settingsPage],
};
const MORE = ['health', 'cycle', 'chat', 'play', 'settings']; // on a phone these are inside More
let setting = false;
let shown = S.today();

function go(page, detail) {
  if (T.ui.page !== page && T.ui.page !== 'chat') T.ui.before = T.ui.page;
  if (T.ui.page !== page) history.pushState({ page }, '', `#${page}`);
  T.ui.page = page;
  T.ui.day = S.today();
  T.ui.foodTab = null;
  T.ui.moveTab = null;
  T.ui.progressTab = null;
  T.ui.moveDay = null;
  T.ui.moveWeek = 0;
  T.ui.care = null;
  enter();
  draw();
  scrollTo(0, 0);
  root.querySelector('h1')?.setAttribute('tabindex', '-1');
  root.querySelector('h1')?.focus({ preventScroll: true });
  if (page === 'food') askNow(S.today(), 700);
  if (detail) editStep(detail);
}
T.ui.go = go;

// Cards slide in once when a page opens
let entering;
export function enter() {
  if (calm()) return;
  const html = document.documentElement;
  html.removeAttribute('data-enter');
  html.dataset.enter = '1';
  clearTimeout(entering);
  entering = setTimeout(() => html.removeAttribute('data-enter'), 900);
}

// Nobody touches the app for a while: the small movements stop, so it uses almost no battery.
// A page on top, like a running workout, keeps moving.
let touched = Date.now();
function awake() {
  touched = Date.now();
  if (!document.documentElement.dataset.rest) return;
  document.documentElement.removeAttribute('data-rest');
  wake();
}
for (const what of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(what, awake, { passive: true, capture: true });
setInterval(() => { if (Date.now() - touched > 20000 && !document.querySelector('dialog[open]')) document.documentElement.dataset.rest = '1'; }, 5000);

// The menu stays, so its dark pill can glide to the next page
const nav = h('nav', { class: 'nav', 'aria-label': 'Main' });
const link = (name, title, sign) => { const node = h('button', { type: 'button', class: `nav-${name}`, onclick: () => go(name === 'more' ? 'settings' : name) }, sign === 'helper' ? helper() : [icon(sign), icon(sign, 'fill')], h('span', {}, title)); node.name = name; return node; };
nav.append(h('b', { class: 'logo' }, h('img', { src: 'icons/app-192.png', alt: '', width: 40, height: 40 }), 'In Shape Daily'), ...Object.keys(PAGES).map((name) => link(name, PAGES[name][0], PAGES[name][1])), link('more', 'More', 'more'));
function mark(cycle) {
  const more = MORE.includes(T.ui.page);
  for (const node of nav.querySelectorAll('button')) {
    const on = node.name === T.ui.page || (node.name === 'more' && more);
    node.classList.toggle('on', on);
    if (on) node.setAttribute('aria-current', 'page'); else node.removeAttribute('aria-current');
    if (node.name === 'cycle') { node.hidden = !cycle; node.querySelector('span:last-child').textContent = T.profile()?.sex === 'm' ? 'Her periods' : 'Period'; }
  }
}

function draw() {
  awake();
  if (setting) return;
  if (S.link.server && !S.link.trusted) { connect(); return; }
  if (C.needed() && !C.person()) { login(); return; }
  const p = T.profile();
  if (!p) { setting = true; S.forget(); clearChat(); undock(); document.documentElement.dataset.page = 'setup'; onboarding(root, () => { setting = false; T.ui.finishing = false; T.ui.page = 'today'; enter(); draw(); if (isStudent()) openTimes(); }); return; }
  if (T.ui.page === 'cycle' && !p.cycle && p.sex !== 'm') T.ui.page = 'today';
  showAs(p.sex);
  const top = scrollY;
  document.documentElement.dataset.page = T.ui.page;
  mark(p.sex === 'm' ? hers().length > 0 : p.cycle);
  const main = PAGES[T.ui.page][2](go);
  if (nav.parentNode !== root) root.replaceChildren(nav, main); else nav.nextSibling.replaceWith(main);
  scrollTo(0, top);
  dock(go);
  maybeInvite();
}
T.ui.draw = draw;
T.ui.enter = enter;

// Nobody is logged in
let waiting = false;
function login() {
  if (waiting) return;
  waiting = true;
  undock();
  document.documentElement.dataset.page = 'login';
  loginPage(root, () => { waiting = false; T.ui.page = 'today'; history.replaceState({ page: 'today' }, '', '#today'); enter(); draw(); });
}

// First time on a phone: the code from the laptop
let pairing = false;
function connect(message = '') {
  if (pairing && !message) return;
  pairing = true;
  undock();
  let code = '';
  const send = async () => {
    try { await S.post('/api/pair', { code: code.replace(/\D/g, '') }); pairing = false; history.replaceState(null, '', './'); await S.hello(); await S.sync(); draw(); } catch (e) { connect(e.message); }
  };
  root.replaceChildren(h('main', { class: 'page connect' }, h('form', { class: 'body', onsubmit: (e) => { e.preventDefault(); send(); } }, pic('📱', 'xxl'), h('h1', {}, 'Connect this phone'), field('Code from the laptop', h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '7', placeholder: '000000', oninput: (e) => { code = e.target.value; } })), h('p', { class: 'muted' }, 'Laptop: More, then "Use on my phone".'), h('p', { class: 'error', role: 'alert' }, message), h('button', { type: 'submit', class: 'btn primary wide tall' }, 'Connect'))));
}

async function begin() {
  apply(S.today());
  await S.start();
  if (T.profile()) T.giveBackAll(); // calories a meal took and did not use
  const code = location.hash.match(/^#code=(\d{6})$/);
  // A question of Chintu was pressed while the app was closed.
  let ask = null;
  if (location.hash.startsWith('#ask=')) { try { ask = JSON.parse(decodeURIComponent(location.hash.slice(5))); } catch { /* opens Home */ } history.replaceState(null, '', './'); }
  if (code) {
    history.replaceState(null, '', './');
    if (S.link.server && !S.link.trusted) { try { await S.post('/api/pair', { code: code[1] }); await S.hello(); await S.sync(); } catch { /* the person can type the new code */ } }
  }
  if (PAGES[location.hash.slice(1)]) T.ui.page = location.hash.slice(1);
  history.replaceState({ page: T.ui.page }, '', `#${T.ui.page}`);
  S.onChange(() => {
    if (setting && T.profile() && !T.ui.finishing) setting = false; // the answers came from the other device
    draw();
  });
  C.start(draw);
  startBells();
  addEventListener('popstate', (e) => { if (e.state?.page) { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); T.ui.page = e.state.page; enter(); draw(); } });
  // A new day: fresh numbers, and a new season look when it is time
  const newDay = () => { if (S.today() !== shown) { shown = S.today(); Object.assign(T.ui, { day: shown, moveDay: null, moveWeek: 0 }); apply(shown); draw(); } };
  setInterval(newDay, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { newDay(); askNow(S.today(), 1200); } }); // left open overnight, it must not show yesterday
  // Opened again, everything is there at once, without the cards coming in one by one.
  draw();
  askNow(S.today(), 1800);
  if (ask && T.profile() && !(C.needed() && !C.person())) openAsk(ask);
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((worker) => {
    // The rest of the pictures is kept for later, when the first pages are done
    if (!navigator.connection?.saveData) setTimeout(() => worker.active?.postMessage({ keep: allPictures() }), 2500);
    navigator.storage?.persist?.().catch(() => {}); // so the phone does not throw them away
  }).catch(() => {});
  // A new version came while the app was opening: it is shown at once, but never in the middle of something.
  const had = navigator.serviceWorker?.controller;
  const born = Date.now();
  navigator.serviceWorker?.addEventListener('controllerchange', () => { if (had && Date.now() - born < 20000 && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) location.reload(); });
}

// Counts visits on the live website (Vercel Analytics). Only the address of the website is sent, never a page of the app or an entry.
function countVisit() {
  if (!location.hostname.endsWith('.vercel.app')) return;
  window.va = (...what) => { (window.vaq ||= []).push(what); };
  window.va('beforeSend', (event) => ({ ...event, url: `${location.origin}/` }));
  document.head.append(h('script', { src: '/_vercel/insights/script.js', defer: true }));
}
countVisit();
begin();

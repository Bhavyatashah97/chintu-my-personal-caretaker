// Chintu moves: `living` is a big Chintu inside a page or a sheet, `companion` is the one who stands on every page.
// He is still when the device asks for less movement, when the person turned it off, and when nobody looks.
import { h, helper, calm } from './ui.js';
import { ACTS, Chintu, load } from './chintu.js';

const { PI, abs, cos, hypot, max, min, random, sin } = Math;
const pick = (list) => list[Math.floor(random() * list.length)];
const mix = (a, b, k) => a + (b - a) * k;
const out = (k) => 1 - (1 - k) ** 3;

// ---------- the switch ----------
const KEY = 'inshapedaily-chintu-still';
export const isStill = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
export function setStill(on) { try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* private window */ } }
export const moves = () => !calm() && !isStill();

// ---------- one clock for all of them ----------
const SLEEPY = 150000; // after this time without a touch he falls asleep, and then the clock stops
const actors = new Set();
let ticking = 0;
let before = 0;
let quietSince = 0;
let watched = false;
export const drowsy = () => !!quietSince && Date.now() - quietSince > SLEEPY;
const fastAsleep = () => !!quietSince && Date.now() - quietSince > SLEEPY + 30000;
function tick(now) {
  ticking = 0;
  if (document.hidden || fastAsleep()) return;
  const dt = min(0.05, (now - before) / 1000);
  before = now;
  for (const actor of actors) actor(dt, now);
  if (actors.size) ticking = requestAnimationFrame(tick);
}
const wake = () => { if (!ticking && actors.size) { before = performance.now(); ticking = requestAnimationFrame(tick); } };
// `data-rest` is on the page while nobody touches it (app.js)
function watch() {
  if (watched) return;
  watched = true;
  const html = document.documentElement;
  new MutationObserver(() => { quietSince = html.dataset.rest ? quietSince || Date.now() : 0; wake(); }).observe(html, { attributes: true, attributeFilter: ['data-rest'] });
  document.addEventListener('visibilitychange', wake);
}

let parts = null;
export const ready = () => { watch(); return (parts ||= load((name) => `img/chintu/${name}.webp`)); };

// ---------- hearts, stars and words ----------
const SHAPES = {
  heart: '<path fill="#ff4f7d" d="M7 13C2 9 0 7 0 4a3.6 3.6 0 0 1 7-1.3a3.6 3.6 0 0 1 7 1.3c0 3-2 5-7 9z"/>', star: '<path fill="#ffc62e" d="M7 0l2 5 5 .4-4 3.3L11.3 14 7 11l-4.3 3L4 8.700 0 5.400 5 5z"/>', dust: '<circle cx="7" cy="7" r="6" fill="#d9c8f2"/>',
  note: '<path fill="#6d4bff" d="M5 1l7-1v9.500a2.500 2.200 0 1 1-1.500-2V3L6.500 3.600v7.400A2.500 2.200 0 1 1 5 9z"/>', zed: '<path fill="none" stroke="#8d72ff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M3 3h8L3 11h8"/>',
};
// They fly from x, y inside `box`, all around or `up`
function bits(box, kind, count, x, y, { far = 60, up = false } = {}) {
  for (let i = 0; i < count; i++) {
    const bit = h('i', { class: 'pal-bit', html: `<svg viewBox="0 0 14 14">${SHAPES[kind]}</svg>` });
    box.append(bit);
    const a = up ? -PI / 2 + (random() - 0.5) * 1.1 : (i / count) * 2 * PI + random();
    const d = far * (0.6 + random() * 0.6);
    bit.animate([{ transform: `translate(${x - 7}px,${y - 7}px) scale(.4)`, opacity: 1 }, { transform: `translate(${x - 7 + cos(a) * d}px,${y - 20 + sin(a) * d * 0.85}px) scale(1.2) rotate(${cos(a) * 40}deg)`, opacity: 0 }], { duration: (up ? 1300 : 750) + random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => bit.remove();
  }
}
const act = (puppet, name, ...more) => { const [pose, extra] = ACTS[name](...more); puppet.be(pose, extra); puppet.band = name === 'lift'; };

// What he does for each picture of css/helper.css, and small things he does while he waits: [what, how long]
const PLAYS = { hi: 'wave', face: 'stand', plan: 'think', think: 'think', strong: 'lift', cheer: 'up', love: 'love', water: 'drink', walk: 'walk', salad: 'eat', brush: 'brush', sleep: 'sleep' };
const ON = ['brush', 'sleep', 'walk']; // these go on and on
const LONG = { wave: 2000, up: 1500, drink: 3300, eat: 4400, love: 3400, lift: 4200, think: 3200 };
const LITTLE = [['look', 2600], ['glasses', 1700], ['scratch', 1600], ['sneeze', 1900], ['think', 2600], ['wave', 1700], ['yawn', 2000], ['shy', 2200], ['dance', 2300], ['giggle', 1300]];
// What he does when he is pressed, another thing each time: [what, how long, what flies, what he says]
const TICKLES = [['giggle', 1700, 'heart', 'Hehe, that tickles!'], ['dance', 2600, 'note', 'La la laa!'], ['sneeze', 1900, 'dust', 'Aaa-choo!'], ['love', 2600, 'heart', 'I like you!'], ['dizzy', 2200, 'star', 'Whoaaa!'], ['up', 1500, 'star', 'Yippee!'], ['shy', 2200, 'heart', 'Eek! You saw me!'], ['lift', 2600, 'star', 'So strong!'], ['yawn', 1900, 'zed', 'Five more minutes...'], ['glasses', 1700, 'star', 'Looking good?']];
let tickled = Math.floor(Math.random() * TICKLES.length);
const nextTickle = () => TICKLES[tickled++ % TICKLES.length];

// ---------- a big Chintu in a page ----------
// It starts as the picture and turns alive when the parts are there. A tap makes him laugh.
export function living(pose = 'hi') {
  const node = helper(pose);
  if (!moves()) return node;
  ready().then(() => requestAnimationFrame(() => {
    const wide = node.clientWidth;
    if (!node.isConnected || !wide || !moves()) return;
    const canvas = document.createElement('canvas');
    const puppet = new Chintu(canvas, { size: wide * 0.92, room: 1.5 });
    node.classList.add('live');
    node.append(canvas);
    const main = PLAYS[pose] || 'stand';
    let left = 0;
    let turn = 0;
    const next = () => {
      const [name, ms] = turn++ % 2 === 0 ? [main, LONG[main] || 2500] : pose === 'hi' || turn % 4 === 0 ? pick(LITTLE) : ['stand', 1800];
      act(puppet, name);
      left = ON.includes(name) ? Infinity : ms / 1000;
    };
    next();
    for (let i = 0; i < 24; i++) puppet.step(1 / 60); // the first picture shows the pose already
    if (!node.closest('button, label')) {
      node.addEventListener('click', () => { const [name, ms, kind, say] = nextTickle(); act(puppet, name); node.querySelector('.yip')?.remove(); const tip = h('b', { class: 'yip up' }, say); node.append(tip); setTimeout(() => tip.remove(), 1500); puppet.talk = 0.9; left = ms / 1000; puppet.push('belly', 2.4).push('sy', -2); if (kind) bits(node, kind, 7, wide / 2, wide / 2, { far: wide * 0.6 }); });
    }
    const actor = (dt) => {
      if (!node.isConnected) { actors.delete(actor); return; }
      if ((left -= dt) < 0) next();
      puppet.step(dt).draw();
    };
    actors.add(actor);
    actor(0);
    wake();
  }));
  return node;
}

// ---------- the one who stands on every page ----------
const STOP = Symbol('stop');
// `node` is his button, `room` tells how far he may walk, `free` tells if he may play now.
export function companion(node, room, free) {
  const inner = h('span', { class: 'pal-in' });
  const canvas = document.createElement('canvas');
  const shade = h('i', { class: 'pal-shade' });
  const pal = h('span', { class: 'pal', 'aria-hidden': 'true' }, shade, inner);
  inner.append(canvas);
  const me = { x: 0, y: 0, rot: 0, ground: 0, k: null, last: 0 }; // the way from his place, in pixels
  let kids = [];
  let run = 0;
  let mode = 'home'; // home, play (a trick), say, held
  let wait = 3;
  let count = 0;
  let played = Date.now();
  let touched = 0;
  let asleep = false;
  let cheers = null; // something was saved, he shows it as soon as he is seen again
  let tipOff = 0;
  const size = () => node.clientHeight * 0.92;
  const alive = () => !!me.k && moves();
  const be = (name, ...more) => { me.act = name; act(me.k, name, ...more); };
  const foot = () => node.clientHeight - 6;
  const spray = (kind, n, options) => bits(pal, kind, n, node.clientWidth / 2 + me.x, foot() - size() / 2 + me.y, options);
  const word = (text) => {
    clearTimeout(tipOff);
    pal.querySelector('.yip')?.remove();
    const { left } = node.getBoundingClientRect();
    const tip = h('b', { class: `yip ${left + me.x < innerWidth / 2 ? 'to-right' : ''}`, style: `translate:${me.x}px ${me.y}px` }, text);
    pal.append(tip);
    me.k.talk = min(1.1, text.length * 0.085);
    tipOff = setTimeout(() => tip.remove(), 1300);
  };

  const put = (one, el) => { const up = size() * 0.45; el.style.transform = `translate(${one.x}px,${one.y}px) translateY(${-up}px) rotate(${one.rot}deg) translateY(${up}px)`; };
  const fit = (puppet) => { const { w, foot: at } = puppet; Object.assign(puppet.canvas.style, { left: `${(node.clientWidth - w) / 2}px`, top: `${foot() - w * at}px` }); };
  let odd = false;
  const actor = (dt) => {
    if (!node.isConnected) { actors.delete(actor); return; }
    if (!alive() || node.hidden || document.querySelector('dialog[open]')) { if (mode === 'play') home(true); return; }
    if (Math.round(size()) !== Math.round(me.k.size)) { me.k.sizeTo(size()); fit(me.k); }
    // He stands: 30 pictures a second are enough
    if (mode === 'home' && ['stand', 'sleep', 'sit'].includes(me.act) && (odd = !odd)) { me.skipped = dt; return; }
    const step = dt + (me.skipped || 0);
    me.skipped = 0;
    for (const one of [me, ...kids]) { one.k.vx = one.k.vx * 0.7 + ((one.x - one.last) / max(step, 0.008) / one.k.u) * 0.3 || 0; one.last = one.x; one.k.step(step).draw(); put(one, one.el); }
    const high = max(0, me.ground - me.y);
    shade.style.transform = `translate(${me.x}px,${me.ground}px) scale(${max(0.4, 1 - high / 260)})`;
    shade.style.opacity = me.gone ? 0 : max(0.15, 1 - high / 240);
    if (mode === 'home') idle(step);
  };

  // ---------- by himself ----------
  function idle(dt) {
    if (cheers && Date.now() - cheers.at < 15000) { const { kind } = cheers; cheers = null; play(CHEERS[kind]); return; }
    if (drowsy()) { if (!asleep) { asleep = true; play(async (id) => { be('yawn'); await go(id, 1900); }); } else if (me.act !== 'sleep') be('sleep'); return; }
    if (asleep) { asleep = false; play(async (id) => { spray('star', 4); be('up'); await hop(id, 0, 0, 22, 420); be('wave'); await go(id, 1300); }); return; }
    if ((wait -= dt) > 0) return;
    count++;
    const now = Date.now();
    if (free() && now - touched > 5000 && now - played > 40000 + (count % 4) * 12000) { played = now; play(next()); return; }
    if (me.act === 'stand') { const [name, ms] = pick(LITTLE); be(name); wait = ms / 1000; if (name === 'dance') spray('note', 2, { up: true }); } else { be('stand'); wait = 4 + random() * 6; }
  }
  let order = [];
  const next = () => { if (!order.length) order = Object.values(TRICKS).sort(() => random() - 0.5); return order.pop(); };

  // ---------- moving ----------
  const go = (id, ms, f = () => {}) => new Promise((done, stop) => { const from = performance.now(); const step = (t) => { if (id !== run) { stop(STOP); return; } const k = min(1, max(0, (t - from) / ms)); f(k); if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
  async function hop(id, x, y, high = 60, ms = 540, one = me, pose = 'up') {
    const { k } = one;
    k.pose = { ...k.pose, sy: 0.8, sx: 1.12 };
    await go(id, 130);
    if (pose && one === me) be(pose);
    delete k.pose.sy; delete k.pose.sx;
    k.push('sy', 2.6).push('sx', -1.6);
    const [x0, y0] = [one.x, one.y];
    const top = min(y0, y) - high;
    const [a, d] = [Math.sqrt(y0 - top), Math.sqrt(y - top)];
    await go(id, ms, (n) => { const q = n * (a + d) - a; one.x = mix(x0, x, n); one.y = top + q * q; if (one === me && n > a / (a + d)) me.ground = y; });
    k.push('sy', -4.6).push('sx', 3).push('belly', 1.8).push('bend', (random() - 0.5) * 2.4).push('leaf', 5);
    await go(id, 170);
  }
  async function walk(id, x, pace = 1) {
    const d = abs(x - me.x);
    if (d < 6) return;
    be('walk', x > me.x ? 1 : -1, pace);
    const x0 = me.x;
    await go(id, (d * 11) / pace, (k) => { me.x = mix(x0, x, k); me.y = -abs(sin(me.k.since * 9.5 * pace)) * 3; });
    me.y = 0;
    be('stand');
  }
  // Where the page is, seen from his place
  const field = () => { const box = room(); const { left, top } = node.getBoundingClientRect(); return { from: box.left - left, to: box.right - left, left, top, mid: (box.left + box.right) / 2 - left }; };
  const away = (f) => (abs(f.from) > abs(f.to) ? -1 : 1); // the way to the other side of the page
  // A card he can jump on: in sight, wide enough, and with air above it
  function card() {
    const f = field();
    const width = node.clientWidth;
    const all = [...document.querySelectorAll('.page .card, .page .quick-card, .page .tile')].map((el) => el.getBoundingClientRect()).filter((r) => r.width > width * 1.3 && r.height > 50 && r.top > node.clientHeight + 40 && r.top < f.top + foot() - 70);
    if (!all.length) return null;
    const r = pick(all);
    return { x: min(f.to, max(f.from, r.left + r.width * (0.3 + random() * 0.4) - width / 2 - f.left)), y: r.top + 5 - f.top - foot() };
  }
  const clear = () => { me.rot = 0; me.gone = false; me.k.kind = 'clove'; canvas.style.opacity = 1; kids.forEach((k) => k.el.remove()); kids = []; };
  async function play(trick) {
    const id = ++run;
    mode = 'play';
    clear();
    node.classList.add('out');
    try { await trick(id); await back(id); } catch (e) { if (e !== STOP) throw e; }
  }
  async function back(id) {
    if (me.y < -4) await hop(id, min(max(me.x, -90), 90), 0, 26, 460);
    await walk(id, 0, 1.3);
    rest();
  }
  const rest = () => { Object.assign(me, { x: 0, y: 0, last: 0, ground: 0, rot: 0 }); mode = 'home'; wait = 3 + random() * 4; be('stand'); node.classList.remove('out'); };
  // The person needs the page: he goes back at once
  function home(now = false) {
    if (mode !== 'play') return;
    const id = ++run;
    clear();
    const far = hypot(me.x, me.y);
    if (now || far < 4) { rest(); return; }
    be('up');
    const [x, y] = [me.x, me.y];
    me.ground = 0;
    go(id, min(420, 180 + far * 0.5), (k) => { me.x = mix(x, 0, out(k)); me.y = mix(y, 0, k * k) - sin(k * PI) * 18; }).then(() => { me.k.push('sy', -3).push('belly', 1.4); rest(); }, (e) => { if (e !== STOP) throw e; });
  }
  async function drift(id, ground, sway = 18) {
    be('float');
    me.ground = ground;
    const [x0, y0] = [me.x, me.y];
    const ms = max(700, (ground - y0) * 8);
    const f = field();
    await go(id, ms, (k) => { const w = (k * ms) / 430; me.y = mix(y0, ground, k); me.x = min(f.to, max(f.from, x0 + sin(w) * sway)); me.rot = cos(w) * 6; });
    me.rot = 0;
    me.k.push('sy', -2.4).push('belly', 1.2);
    be('stand');
    await go(id, 260);
  }

  // ---------- the tricks ----------
  const TRICKS = {
    async stroll(id) { const f = field(); await walk(id, mix(0, away(f) < 0 ? f.from : f.to, 0.45 + random() * 0.5)); be('wave'); word('Hi!'); await go(id, 1700); },
    async card(id) { const to = card(); if (!to) { await TRICKS.dance(id); return; } await hop(id, to.x, to.y, 60, 720); be('sit'); spray('star', 6); await go(id, 3000); await hop(id, 0, 0, 40, 760); },
    async peek(id) {
      const f = field();
      const side = -away(f);
      const edge = side > 0 ? innerWidth - f.left - node.clientWidth / 2 : -f.left - node.clientWidth / 2;
      if (side < 0 && f.left + f.from > 100) { await TRICKS.dance(id); return; } // the menu is on that side
      await walk(id, edge + side * node.clientWidth * 0.8, 1.3);
      await go(id, 400);
      me.gone = true;
      me.y = max(-innerHeight * 0.34, 80 - f.top);
      me.rot = -side * 28;
      be('look');
      const [far, near] = [edge + side * node.clientWidth * 0.7, edge - side * node.clientWidth * 0.4];
      await go(id, 650, (k) => { me.x = mix(far, near, out(k)); });
      await go(id, 500);
      be('giggle');
      word('Peekaboo!');
      await go(id, 1300);
      await go(id, 260, (k) => { me.x = mix(near, far, k); });
      me.y = 0;
      me.rot = 0;
      me.gone = false;
      await go(id, 250);
    },
    async bulb(id) {
      const f = field();
      const n = 5;
      const gap = min(size() * 0.62, (f.to - f.from) / n);
      await walk(id, min(f.to - gap * 1.9, max(f.from + gap * 1.9, 0)), 1.2);
      be('up');
      await go(id, 720, (k) => { me.k.now.sx = cos(k * k * PI * 8); me.k.speed.sx = 0; me.y = -sin(k * PI) * 34; });
      me.y = 0;
      me.k.kind = 'bulb';
      be('stand');
      spray('dust', 9);
      me.k.now.sx = 0.6; me.k.now.sy = 0.6;
      await go(id, 900);
      be('look');
      await hop(id, me.x, 0, 30, 400, me, null);
      me.k.be({ eye: 0, arc: -0.4, mo: 0.05, mw: 0.12 });
      await go(id, 700, (k) => { me.rot = sin(k * 46) * 5 * k; me.k.pose.sx = 1 + 0.16 * k; me.k.pose.belly = 0.1 * k; });
      me.rot = 0;
      me.gone = true;
      canvas.style.opacity = 0;
      spray('dust', 12, { far: 90 }); spray('star', 7);
      kids = Array.from({ length: n }, (_, i) => {
        const c = document.createElement('canvas');
        const el = h('span', { class: 'pal-in' }, c);
        const k = new Chintu(c, { kind: 'baby', size: size() * 0.62, room: 1.35 });
        pal.append(el);
        fit(k);
        k.be([{ mo: 0.9 }, { eye: 0 }, { wink: 0 }, { mo: 0.8, mr: 1, mw: 0.1 }, {}][i]);
        k.act = (a, s) => { a.tilt = sin(s * 7 + i * 0.9) * 0.16; a.bend = -sin(s * 7 + i * 0.9 - 0.7) * 0.22; a.f1y = max(0, sin(s * 7 + i)) * 0.1; a.f2y = max(0, -sin(s * 7 + i)) * 0.1; };
        return { el, k, x: me.x, last: me.x, y: -20, rot: 0 };
      });
      await Promise.all(kids.map((kid, i) => hop(id, me.x + (i - (n - 1) / 2) * gap, 0, 70 - abs(2 - i) * 12, 600, kid)));
      for (let r = 0; r < 3; r++) { spray('note', 2, { up: true }); await Promise.all(kids.map(async (kid, i) => { await go(id, 60 + i * 80); await hop(id, kid.x, 0, i % 2 === r % 2 ? 40 : 18, 340, kid); await go(id, 220); })); }
      await Promise.all(kids.map((kid) => hop(id, me.x, 0, 80, 520, kid)));
      clear();
      be('up');
      spray('heart', 8);
      await hop(id, me.x, 0, 50, 500);
    },
    async roll(id) {
      const f = field();
      const to = mix(0, away(f) < 0 ? f.from : f.to, 0.8);
      me.k.kind = 'bulb';
      be('stand');
      me.k.pose = { eye: 0, mo: 0.9 };
      await go(id, 1500, (k) => { const e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; me.x = to * e; me.rot = Math.sign(to) * e * 1080; });
      clear();
      be('dizzy');
      spray('star', 6);
      await go(id, 2600);
    },
    async fly(id) { const f = field(); const [x, y] = [mix(0, away(f) < 0 ? f.from : f.to, 0.5), max(-innerHeight * 0.45, 90 - f.top)]; be('up'); await go(id, 800, (k) => { me.x = mix(0, x, k); me.y = mix(0, y, out(k)); }); await drift(id, 0); },
    async love(id) { be('love'); spray('heart', 5, { up: true }); await go(id, 1300); spray('heart', 5, { up: true }); await go(id, 1600); },
    async dance(id) { be('dance'); for (let i = 0; i < 4; i++) { spray('note', 2, { up: true }); await go(id, 850); } },
  };
  const CHEERS = {
    food: async (id) => { be('eat'); await go(id, 2900); word('Yummy!'); spray('heart', 6); be('giggle'); await go(id, 1200); },
    water: async (id) => { be('drink'); await go(id, 2100); word('Aaah!'); await go(id, 1300); },
    move: async (id) => { be('lift'); await go(id, 3200); word('Strong!'); spray('star', 8); be('dance'); await go(id, 1900); },
  };

  // ---------- the person ----------
  addEventListener('pointermove', (e) => {
    if (!me.k || e.pointerType === 'touch' || node.hidden) return;
    const { left, top, width, height } = node.getBoundingClientRect();
    const [dx, dy] = [e.clientX - left - me.x - width / 2, e.clientY - top - me.y - height / 2];
    const d = hypot(dx, dy) || 1;
    const f = min(1, d / 90) / d;
    me.k.look = ['stand', 'wave', 'sit'].includes(me.act) ? [dx * f, dy * f] : null;
  }, { passive: true });
  const busy = (e) => { if (e.type !== 'scroll' && node.contains(e.target)) return; touched = Date.now(); home(); };
  for (const what of ['pointerdown', 'keydown', 'scroll', 'wheel']) addEventListener(what, busy, { passive: true, capture: true });

  const start = () => {
    if (!moves()) { run++; actors.delete(actor); node.classList.remove('alive', 'out'); pal.remove(); mode = 'home'; return; }
    ready().then(() => {
      if (!moves() || !node.clientHeight) return;
      if (!me.k) { me.k = new Chintu(canvas, { size: size(), room: 1.9 }); me.el = inner; fit(me.k); be('wave'); wait = 2.2; }
      if (!pal.isConnected) node.append(pal);
      node.classList.add('alive');
      actors.add(actor);
      wake();
    });
  };
  return {
    start,
    home,
    get away() { return alive() && mode === 'play' && hypot(me.x, me.y) > 30; },
    // He says something: he comes back and shows the pose of the message
    say(pose) { if (!alive()) return; run++; clear(); rest(); mode = 'say'; be(PLAYS[pose] || 'stand'); me.k.push('sy', -3).push('belly', 1.6); me.k.talk = 1.6; },
    quiet() { if (alive() && mode === 'say') rest(); },
    // Gives false when he cannot move
    tickle() { if (!alive()) return false; const [name, ms, kind, say] = nextTickle(); const id = ++run; mode = 'play'; clear(); be(name); me.k.push('belly', 2.4).push('sy', -3); spray(kind, 8); word(say); go(id, 240, (k) => { if (me.y <= 0 && hypot(me.x, me.y) < 40) me.y = -sin(k * PI) * 14; }).then(() => go(id, ms)).then(() => back(id)).catch((e) => { if (e !== STOP) throw e; }); return true; },
    held() { if (!alive()) return; run++; clear(); rest(); mode = 'held'; be('held'); word('Wheee!'); },
    // Let go in the air: he falls straight down under his umbrella, then he walks to his place. `x`, `y` is the way from there.
    drop(x, y) {
      if (!alive() || mode !== 'held') return;
      Object.assign(me, { x, y, last: x });
      play(async (id) => { if (y < -40) await drift(id, 0, 5); else me.y = 0; });
    },
    get alive() { return alive(); },
    cheer(kind) { if (alive()) { cheers = { kind, at: Date.now() }; } },
  };
}

// Small building blocks used by every screen. Text always goes in as text, never as HTML.
import { BOLD, FILL } from './icons.js';
import { SPOONS, INGREDIENTS, rawOf } from './foods.js';
import { pictureOf } from './pics.js';
import { NAME, poseFile } from './helper.js';

export function h(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value; // only for drawings that are part of the app
    else if (key === 'style') node.style.cssText = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'list' && key !== 'form' && typeof value !== 'string') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false && c !== ''));
  return node;
}
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- icons and pictures ----------
export function icon(name, kind = 'bold') {
  const html = `<svg viewBox="0 0 256 256"><path d="${(kind === 'fill' && FILL[name]) || BOLD[name]}"/></svg>`;
  return h('span', { class: 'icon', 'aria-hidden': 'true', html });
}
const shown = new Set();
let first = 40; // the pictures of the first page lie on this device already, so they come together with the page
const PLACE = '<span class="no-pic"></span>';
// A small 3D picture. It takes a food, the id of a food, a name like "water", or an emoji.
export function pic(what, size = '', props = {}) {
  const src = pictureOf(what);
  if (!src) return h('span', { class: `pic ${size}`, 'aria-hidden': 'true', html: PLACE });
  // A picture that was seen before is drawn at once, so nothing blinks when a page is drawn again.
  const seen = shown.has(src) || (first > 0 && first-- && !!globalThis.navigator?.serviceWorker?.controller);
  return h('span', { class: `pic ${size}`, 'aria-hidden': 'true', ...props }, h('img', { src, alt: '', decoding: seen ? 'sync' : 'async', loading: seen ? 'eager' : 'lazy', draggable: 'false', onload: () => shown.add(src) }));
}
// The picture of a food that is in a meal
export const rowPic = (r, size) => pic({ id: r.id, icon: r.data.icon }, size);
// A few pictures that lie a little over each other
export const picStack = (list, size = '') => h('span', { class: `pic-stack ${size}`, 'aria-hidden': 'true' }, list.map((x) => pic(x)));
// The helper of the app: 'face' for small places, the other poses for big ones
export const helper = (pose = 'face') => h('span', { class: `helper pose-${pose}`, 'aria-hidden': 'true' }, h('img', { src: poseFile(pose), alt: '', decoding: 'async', draggable: 'false' }));

// ---------- things to press ----------
export const button = (label, onclick, { kind = '', icon: name, after, ...props } = {}) => h('button', { type: 'button', class: `btn ${kind}`, onclick, ...props }, name ? icon(name) : /\bai\b/.test(kind) && helper(), label && h('span', {}, label), after && icon(after));
export const iconButton = (name, label, onclick, props = {}) => h('button', { type: 'button', class: `icon-btn ${props.class || ''}`, 'aria-label': label, title: label, onclick, disabled: props.disabled }, icon(name));
export const badge = (name, color) => h('span', { class: `badge ${color || ''}`, 'aria-hidden': 'true' }, name in BOLD ? icon(name, 'fill') : name === 'helper' ? helper() : pic(name));
const arrow = () => h('span', { class: 'go' }, icon('right'));
// A row that opens something. The arrow shows it.
export const linkRow = (name, color, title, hint, onclick, props = {}) => h('button', { type: 'button', class: 'link', onclick, ...props }, badge(name, color), h('span', { class: 'grow' }, h('b', {}, title), hint && h('small', {}, hint)), arrow());
// A tile with a picture, for a grid of actions
export const action = (name, color, title, onclick, props = {}) => h('button', { type: 'button', class: `tile act ${color || ''}`, onclick, ...props }, name in BOLD ? badge(name, color) : pic(name), h('b', {}, title));
// The important things a page can do: big coloured cards near the top. Each is [picture, name, colour, act].
export function quick(...list) {
  const all = list.filter(Boolean);
  return h('div', { class: `quick q${all.length}` }, all.map(([art, name, color, act]) => h('button', { type: 'button', class: `quick-card ${color}`, onclick: act }, pic(art), h('b', {}, name))));
}
// The tools of a page: two next to each other, the picture before a clear name. Each is [picture, name, colour, act].
export const tools = (...list) => h('div', { class: 'tools' }, list.filter(Boolean).map(([art, name, color, act]) => h('button', { type: 'button', class: `tool ${color}`, onclick: act }, pic(art), h('b', {}, name))));
export const actions = (...list) => h('div', { class: 'acts' }, list);

// A button that lets the helper do something
export const askHelper = (act, kind = '', label = `Ask ${NAME}`, props = {}) => button(label, act, { kind: `ai ${kind}`, ...props });

// The top of a page: a small line, the title, and a button on the right.
// `phoneBack` is for pages that are inside More on a phone and in the menu on a laptop.
export function band(title, hint, { small, back, phoneBack, right, art } = {}) {
  const go = back || phoneBack;
  return h('header', { class: `top ${go ? (back ? 'has-back' : 'has-phone-back') : ''}` },
    go && h('button', { type: 'button', class: `round back ${back ? '' : 'phone-only'}`, 'aria-label': 'Back', title: 'Back', onclick: go }, icon('back')),
    h('div', { class: 'top-text' }, small && h('p', {}, small), h('h1', {}, title), hint && h('p', {}, hint)), h('div', { class: 'top-right' }, right), art);
}
// Seven days to pick from. Each day is { top, main, on, now, label, dot, onclick }.
export const days = (list, small) => h('div', { class: `days ${small ? 'small' : ''}` }, list.map((d) => h('button', { type: 'button', class: `day ${d.on ? 'on' : ''} ${d.now ? 'now' : ''}`, 'aria-pressed': String(!!d.on), 'aria-label': d.label, onclick: d.onclick }, h('span', {}, d.top), d.main !== undefined && h('b', {}, d.main), d.dot !== undefined && h('i', { class: d.dot ? 'dot' : '' }))));
export const weekNav = (text, before, after) => h('div', { class: 'week-nav' }, iconButton('left', before.label || 'Week before', before.act, { disabled: before.off }), h('b', {}, text), iconButton('right', after.label || 'Next week', after.act, { disabled: after.off }));
export const page = (top, ...children) => h('main', { class: 'page' }, top, h('div', { class: 'body' }, children));
export const cardHead = (name, color, title, right) => h('header', {}, name && badge(name, color), h('h2', {}, title), right && h('b', {}, right));
export const stepBar = (at, count, text = `Step ${at} of ${count}`) => h('div', { class: 'step-bar', role: 'img', 'aria-label': text }, Array.from({ length: count }, (_, i) => h('i', { class: i < at ? (i === at - 1 ? 'on now' : 'on') : '' })));
export const tickBox = () => h('i', { class: 'tick' }, icon('check'));
// A choice as a picture with its name. The chosen one has a tick.
export const tile = (on, onclick, art, ...name) => h('button', { type: 'button', class: `tile ${on ? 'on' : ''}`, 'aria-pressed': String(!!on), onclick }, art, h('b', {}, name), tickBox());

// A card that is closed until the person opens it. What is open stays open while the app is open.
// `inside` is made only when it is needed.
const opened = new Map();
export const openFold = (id) => opened.set(id, true); // the next time it is drawn
export const isWide = () => matchMedia('(min-width: 1000px)').matches;
export function fold(id, { art, title, small, right, open = false, class: more = '', ...props }, inside) {
  const box = h('section', { class: `card fold ${more}`, ...props });
  const body = h('div', { class: 'fold-body' });
  const press = h('button', { type: 'button', class: 'fold-head', onclick: () => show(!box.classList.contains('open'), true) }, art && (typeof art === 'string' ? pic(art) : art),
    h('span', { class: 'grow' }, h('b', {}, title), small && h('small', {}, small)), right, h('i', { class: 'fold-sign', 'aria-hidden': 'true' }, icon('down')));
  function show(on, pressed) {
    if (pressed) opened.set(id, on);
    box.classList.toggle('open', on);
    press.setAttribute('aria-expanded', String(on));
    body.hidden = !on;
    if (on) body.replaceChildren(...[inside()].flat(Infinity).filter(Boolean)); else body.replaceChildren();
  }
  box.append(press, body);
  show(opened.get(id) ?? open);
  return box;
}

// A choice with a tick, in a list or a grid
export const pickRow = ({ on, onclick, art, title, hint, ...props }) => h('button', { type: 'button', class: `choice ${on ? 'on' : ''}`, 'aria-pressed': String(!!on), onclick, ...props }, art, h('span', { class: 'grow' }, h('b', {}, title), hint && h('small', {}, hint)), tickBox());

export const vegMark = (type) => h('span', { class: `vegmark ${{ v: 'veg', e: 'egg' }[type] || 'nonveg'}`, title: { v: 'Veg', e: 'Egg' }[type] || 'Non-veg', role: 'img', 'aria-label': { v: 'Veg', e: 'Egg' }[type] || 'Non-veg' });

// One choice from a few. The dark pill slides to the new choice.
const lastAt = new Map();
export function segment(options, value, pick, label) {
  const at = Math.max(0, options.findIndex(([id]) => id === value));
  const some = options.some(([id]) => id === value);
  const key = `${label}|${options.map(([id]) => id)}`;
  const from = lastAt.get(key) ?? at;
  lastAt.set(key, at);
  const thumb = h('i', { class: 'thumb', style: `--at:${from}` });
  if (from !== at) requestAnimationFrame(() => requestAnimationFrame(() => thumb.style.setProperty('--at', at)));
  return h('div', { class: 'segment', role: 'group', 'aria-label': label, style: `--n:${options.length}` }, some && thumb, options.map(([id, name, extra]) =>
    h('button', { type: 'button', class: id === value ? 'on' : '', 'aria-pressed': String(id === value), onclick: () => pick(id) }, extra, h('span', {}, name))));
}

export const chip = (label, on, onclick, extra) => h('button', { type: 'button', class: `chip ${on ? 'on' : ''}`, 'aria-pressed': String(!!on), onclick }, extra, h('span', {}, label));

// `text` writes the amount in its own way. With `away`, a bin at the smallest amount takes the thing away.
export function stepper(value, change, { min = 0, max = 99, step = 1, unit = '', label = 'Amount', onmax, text = (v) => `${qtyText(v)}${unit && ` ${unit}`}`, away } = {}) {
  const show = h('output', {}, text(value));
  // Minus and plus go to the next full step, also from an amount in between.
  const down = () => (Math.ceil(value / step - 1e-6) - 1) * step;
  const up = () => (Math.floor(value / step + 1e-6) + 1) * step;
  const last = () => !!away && down() < min - 1e-9;
  const less = iconButton(last() ? 'trash' : 'minus', last() ? `Take away ${label}` : `Less ${label.toLowerCase()}`, () => (last() ? away() : set(down())));
  const set = (next) => {
    const most = typeof max === 'function' ? max() : max; // a limit that moves while other foods change
    if (next > most + 1e-9) onmax?.();
    const to = Math.max(min, Math.min(Math.max(most, Math.min(value, next)), Math.round(next * 100) / 100));
    if (to === value) return; // minus at the lowest amount and plus at the highest do nothing
    value = to;
    show.replaceChildren(...[text(value)].flat());
    pop(show);
    if (away) less.replaceChildren(icon(last() ? 'trash' : 'minus'));
    change(value);
  };
  return h('div', { class: 'stepper', role: 'group', 'aria-label': label }, less, show, iconButton('plus', `More ${label.toLowerCase()}`, () => set(up()), { class: 'more' }));
}
// "1½ bowls" on two lines, for small places
export const twoLines = (words) => { const [, big, small] = words.match(/^(\S+)\s*(.*)$/); return [h('b', {}, big), small && h('small', {}, small)].filter(Boolean); };

// Rice in half bowls or in single spoons. It goes to the next full step, so 7½ spoons become 8 or 7.
export function riceStepper(qty, change, { spoons, min = 0, max = 3, label = 'Rice', onmax, away } = {}) {
  const step = spoons ? 1 / SPOONS : 0.5;
  const at = Math.round((qty / step) * 100) / 100;
  const words = !qty ? 'None' : spoons ? spoonText(qty) : portion({ name: '', unit: 'bowl' }, qty);
  return stepper(at, (v) => change(Math.max(min, Math.round((v > at ? Math.floor(at) + 1 : Math.ceil(at) - 1) * step * 10000) / 10000)), { min: Math.min(at, min / step), max: Math.max(at, Math.floor(max / step + 1e-6)), label, onmax, away, text: () => twoLines(words) });
}
// Roti in whole pieces. Small ones keep their size.
export function rotiStepper(food, qty, change, { max = 6, label = food.name, onmax, away } = {}) {
  const n = Math.ceil(qty - 1e-6);
  const size = n ? qty / n : 1;
  return stepper(n, (v) => change(Math.round(v * size * 1e4) / 1e4), { min: 1, max: Math.max(max, n), label, onmax, away, text: () => twoLines(qty % 1 ? portion(food, qty) : `${n} roti`) });
}
export const SPOON_HINT = '1 flat tablespoon is 10 g. Count a heaped spoon as 2.';

// A food as a card with its picture. Tap it to pick it. A picked one has a green line, a tick and its amount.
export function foodCard(food, { on, cal, note, good, act, amount, mark, off, extra, add = 'Add' }) {
  const inside = [pic(food, 'dish'), h('b', {}, mark && vegMark(food.type), food.name), good && h('small', { class: 'good-for' }, good), h('small', {}, cal), note && h('small', { class: 'why' }, note)];
  const props = { type: 'button', 'data-id': food.id, 'aria-pressed': String(!!on), 'aria-disabled': off && 'true', onclick: act };
  return on ? h('div', { class: 'food on' }, h('button', { ...props, class: 'food-main' }, inside), tickBox(), amount, extra)
    : h('button', { ...props, class: `food ${off ? 'off' : ''}` }, inside, h('span', { class: 'add' }, icon('plus'), add));
}
// A dish on the menu: picture, name, how much, and a round plus. The same for every dish.
// The picture opens the recipe (`look`), the name and the plus add the food. Without a recipe the picture adds it too.
export const dishTile = (food, { on, small, act, mark, look, amount, extra, art }) => {
  const shown = h('span', { class: 'serve-art' }, art || pic(food, 'dish'), look && h('i', { class: 'serve-book' }, icon('book', 'fill')));
  return h('div', { class: `serve ${on ? 'on' : ''} ${look ? 'has-look' : ''}`, 'data-id': food.id },
    look && h('button', { type: 'button', class: 'serve-look', 'aria-label': `How to make ${food.name}`, title: 'Recipe', onclick: look }, shown),
    h('button', { type: 'button', class: 'serve-press', 'aria-pressed': String(!!on), onclick: act }, !look && shown, h('b', {}, mark && vegMark(food.type), food.name), h('small', {}, small), h('i', { class: 'serve-add' }, icon(on ? 'check' : 'plus'))), amount, extra);
};
// Food cards in a row that moves sideways. With a mouse there are arrows for it.
export function foodStrip(cards) {
  const row = h('div', { class: 'food-strip' }, cards);
  const go = (way) => () => row.scrollBy({ left: way * row.clientWidth * 0.8, behavior: calm() ? 'auto' : 'smooth' });
  const [back, on] = [iconButton('left', 'Back', go(-1), { class: 'back' }), iconButton('right', 'More', go(1), { class: 'on' })];
  const check = () => { back.disabled = row.scrollLeft < 8; on.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; };
  row.addEventListener('scroll', check, { passive: true });
  requestAnimationFrame(check);
  return h('div', { class: 'strip-box' }, row, back, on);
}
// "250 of 370 cal" with a bar. It stays at the top while the page moves.
export const calBar = (key, sum, max, ...more) => h('div', { class: `cal-bar ${sum > max + 1 ? 'over' : ''}`, role: 'status' },
  h('div', { class: 'row between' }, h('span', {}, count(`${key}-n`, sum, nice, 'b'), ` of ${nice(max)} cal`), h('span', { class: 'left' }, sum > max + 1 ? `${nice(sum - max)} over` : `${nice(Math.max(0, max - sum))} left`)), bar(key, max ? sum / max : 0), more);
// Calories, protein, carbs and fat of one food
export const factBoxes = (v) => h('div', { class: 'facts' }, [['cal', nice(v.kcal), ''], ['protein', `${Math.round(v.protein)} g`, 'protein'], ['carbs', `${Math.round(v.carbs)} g`, 'carbs'], ['fat', `${Math.round(v.fat)} g`, 'fat']].map(([name, n, c]) => h('div', { class: c }, h('b', {}, n), h('small', {}, name))));

// ---------- movement ----------
export const pop = (node) => { if (!calm()) node.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); };
// Moves a number, a bar or a ring from what was on the screen before to the new value.
const onScreen = new Map();
export function glide(key, value, set, ms = 900) {
  const from = onScreen.get(key) ?? 0;
  if (calm() || Math.abs(from - value) < 1e-6) { onScreen.set(key, value); set(value); return; }
  set(from);
  const start = performance.now();
  const token = {};
  glide.last.set(key, token);
  const step = (now) => {
    if (glide.last.get(key) !== token) return;
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    const at = from + (value - from) * (1 - (1 - t) ** 4);
    onScreen.set(key, t < 1 ? at : value);
    set(t < 1 ? at : value);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
glide.last = new Map();
export const count = (key, value, text = nice, tag = 'strong') => { const node = h(tag, {}); glide(key, value, (v) => { node.textContent = text(v); }); return node; };
export const bar = (key, part, color = '') => { const fill = h('u', {}); glide(key, Math.min(1, Math.max(0, part)), (v) => { fill.style.transform = `scaleX(${v})`; }); return h('i', { class: `bar ${color}` }, fill); };
let rings = 0;
export function ring(key, part, { over = false, size = 200, wide = 19, stops, label, inside, ...props } = {}) {
  const r = (size - wide) / 2; const around = 2 * Math.PI * r; const id = `ring-${rings++}`;
  const node = h('div', { class: `ring ${over ? 'over' : ''}`, role: 'img', 'aria-label': label, ...props }, h('span', { html: `<svg viewBox="0 0 ${size} ${size}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops ? stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('') : '<stop offset="0" class="r1"/><stop offset=".5" class="r2"/><stop offset="1" class="r3"/>'}</linearGradient></defs><circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${wide}"/><circle class="ring-fill" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="url(#${id})" stroke-width="${wide}" stroke-dasharray="0 ${around}"/></svg>` }), h('div', {}, inside));
  const fill = node.querySelector('.ring-fill');
  glide(key, Math.min(1, Math.max(0, part)), (v) => { fill.style.opacity = v > 0.003 ? 1 : 0; fill.setAttribute('stroke-dasharray', `${v * around} ${around}`); }, 1100);
  return node;
}
// A copy of a picture flies to another place, like a food into the plate
export function fly(from, to) {
  const img = from?.querySelector?.('img') || from;
  if (calm() || !img?.isConnected || !to?.isConnected) return;
  const [a, b] = [img.getBoundingClientRect(), to.getBoundingClientRect()];
  if (!a.width || !b.width) return;
  const copy = h('img', { src: img.currentSrc || img.src, alt: '', class: 'flying', style: `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px` });
  (to.closest('dialog') || document.body).append(copy);
  const [x, y, s] = [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2, Math.min(1, (b.height * 0.8) / a.height)];
  copy.animate([{ transform: 'none' }, { transform: `translate(${x * 0.4}px, ${Math.min(0, y * 0.25) - 50}px) scale(1.08)`, offset: 0.35 }, { transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: 0.9 }], { duration: 520, easing: 'cubic-bezier(.4,.1,.3,1)' }).finished.finally(() => copy.remove());
}
// Small coloured bits for a nice moment, like the end of a workout
export function party(node) {
  if (calm() || !node?.isConnected) return;
  const { left, top, width, height } = node.getBoundingClientRect();
  const layer = h('div', { class: 'party', 'aria-hidden': 'true' });
  const colors = ['#6a4dff', '#ff5c93', '#ff9f43', '#12b76a', '#3d8bff', '#ffd34d'];
  for (let i = 0; i < 26; i++) {
    const bit = h('i', { style: `left:${left + width / 2}px;top:${top + height / 2}px;background:${colors[i % 6]};${i % 3 ? '' : 'border-radius:50%;'}` });
    const a = (i / 26) * Math.PI * 2; const far = 90 + ((i * 37) % 80);
    layer.append(bit);
    bit.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far - 40}px) rotate(${i * 50}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${Math.cos(a) * far * 1.2}px,${Math.sin(a) * far + 130}px) rotate(${i * 90}deg)`, opacity: 0 }], { duration: 1200 + ((i * 53) % 500), easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
  }
  (lastSheet() || document.body).append(layer);
  setTimeout(() => layer.remove(), 1900);
}

// ---------- pages on top of the page ----------
// A full one covers the screen and has Back. A small one slides up from the bottom and has a cross.
// `back` can go one step back inside it and say true. Then the sheet stays open.
export function sheet(title, build, { full = false, onclose, color = '', right, hint, back } = {}) {
  const body = h('div', { class: 'sheet-body' });
  const name = h('h2', {}, title);
  const more = h('p', { hidden: !hint }, hint);
  const box = h('dialog', { class: `sheet ${full ? 'full' : ''} ${color}`, 'aria-label': title });
  const shut = () => {
    if (!box.open || box.classList.contains('out')) return;
    if (calm()) { box.close(); return; }
    box.classList.add('out');
    setTimeout(() => box.close(), 190);
  };
  const side = h('div', { class: 'top-right' }, right);
  box.append(full
    ? h('header', { class: 'top has-back' }, h('button', { type: 'button', class: 'round back', 'aria-label': 'Back', title: 'Back', onclick: () => { if (!back?.()) shut(); } }, icon('back')), h('div', { class: 'top-text' }, name, more), side)
    : h('header', { class: 'sheet-head' }, name, h('button', { type: 'button', class: 'round', 'aria-label': 'Close', title: 'Close', onclick: shut }, icon('x'))), body);
  const head = (text, below, button) => { name.textContent = text; more.textContent = below || ''; more.hidden = !below; if (button !== undefined) side.replaceChildren(...[button].filter(Boolean)); };
  box.addEventListener('close', () => { box.remove(); onclose?.(); });
  box.addEventListener('cancel', (event) => { event.preventDefault(); if (!full || !back?.()) shut(); });
  box.addEventListener('click', (event) => event.target === box && shut());
  const draw = () => { const top = box.scrollTop; const inner = body.scrollTop; body.replaceChildren(...[build({ close: shut, redraw: draw, head })].flat(Infinity).filter(Boolean)); body.scrollTop = inner; box.scrollTop = top; };
  document.body.append(box);
  draw();
  box.showModal();
  return { close: shut, redraw: draw };
}

// The health sites behind an advice. `list` is [what, who, url].
export const openSources = (list, note, title = 'Where this comes from') => sheet(title, () => [
  h('div', { class: 'card lines' }, list.map(([what, who, url]) => h('a', { class: 'line', href: url, target: '_blank', rel: 'noreferrer' }, h('span', { class: 'grow' }, h('b', {}, what), h('small', {}, who)), icon('right')))),
  h('p', { class: 'muted small center' }, note),
], { full: true });

export const lastSheet = () => [...document.querySelectorAll('dialog[open]')].pop();

// A short message for a problem, or for something the page does not show. What was saved shows on the page itself, so it gets no message.
export function toast(text) {
  const note = h('div', { class: 'toast' }, icon('info', 'fill'), h('span', {}, text));
  const home = lastSheet() || document.getElementById('toasts');
  document.querySelectorAll('.toast').forEach((old) => old.remove());
  home.append(note);
  setTimeout(() => note.remove(), 3000);
}

export function ask(question, yes, act, { danger = true } = {}) {
  sheet(question, ({ close }) => h('div', { class: 'row pair' }, button('No, go back', close), button(yes, () => { close(); act(); }, { kind: danger ? 'danger' : 'primary' })));
}

export const field = (label, input, hint) => h('label', { class: 'field' }, h('span', {}, label), input, hint && h('small', {}, hint));
// `limits` is [smallest, biggest, digits after the point, unit]. What is too big cannot be typed, and the range shows in red.
export function numberInput(value, change, { limits, ...props } = {}) {
  const [low, high, digits = 0, unit = ''] = limits || [];
  const round = (v) => Math.round(v * 10 ** digits) / 10 ** digits;
  let kept = value === null || value === undefined ? '' : String(limits ? round(value) : value);
  const say = (bad) => { const box = node.closest('.num-card, .big-input, .row, .field'); node.setAttribute('aria-invalid', String(bad)); box?.classList.toggle('bad', bad); if (box) box.dataset.limit = `${low.toLocaleString('en-IN')} to ${high.toLocaleString('en-IN')} ${unit}`.trim(); };
  const node = h('input', { type: 'number', inputmode: digits || !limits ? 'decimal' : 'numeric', step: 'any', value: kept, ...(limits && { min: low, max: high }),
    oninput: () => {
      const text = node.value;
      if (limits && text !== '' && (Number(text) > high || Number(text) < 0 || (text.split('.')[1] || '').length > digits)) { node.value = kept; say(Number(text) > high); return; }
      if (limits) say(false);
      kept = text;
      change(text === '' ? null : Number(text));
    },
    onchange: () => { if (limits && node.value !== '') say(Number(node.value) < low); }, ...props });
  node.check = () => { if (limits) say(node.value === '' || Number(node.value) < low); };
  return node;
}
// Marks every number that is missing or too small, and shows the first one.
export function showBad(root) {
  root.querySelectorAll('input[type=number]').forEach((i) => i.check?.());
  root.querySelector('.bad')?.closest('.body-row')?.openRow(); // it can be inside a closed row
  root.querySelector('.bad input')?.focus({ preventScroll: true });
  root.querySelector('.bad')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// ---------- words ----------
// "Do this. This is why." The first sentence is big, the rest is small.
export const saying = (text) => { const at = text.search(/[.!?] /) + 1; return h('span', { class: 'saying' }, at ? [text.slice(0, at), h('small', {}, text.slice(at + 1))] : text); };
// "Push-up" stays in one line
export const joined = (text) => text.replace(/-/g, '\u2060-\u2060');
export const nice = (n) => Math.round(n).toLocaleString('en-IN');
export const qtyText = (q) => { const part = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[q % 1]; return part ? `${Math.floor(q) || ''}${part}` : q < 1000 ? String(q) : nice(q); };
export const spoonText = (qty) => { const n = Math.round(qty * SPOONS * 2) / 2; return `${qtyText(n)} ${n > 1 ? 'spoons' : 'spoon'}`; };
// "2 roti", "1½ bowl Dal tadka", "10 almonds"
export function portion(food, qty) {
  const same = food.name.toLowerCase().endsWith(food.unit.toLowerCase());
  // Small roti: 0.625 of a 40 g roti is one of 25 g.
  if (food.unit === 'roti' && qty % 1 && food.grams) { const n = Math.ceil(qty); return `${n} small (${Math.round((qty * food.grams) / n)} g${n > 1 ? ' each' : ''})`; }
  if (food.unit === 'roti') return `${qty} roti`;
  if (/^\d/.test(food.unit)) {
    const [, count, what] = food.unit.match(/^(\d+) (.*)$/) || [];
    const n = Math.round(count * qty);
    return qty === 1 ? food.unit : count && Math.abs(count * qty - n) < 0.01 ? `${n} ${what}` : `${qtyText(qty)} × ${food.unit}`;
  }
  if (food.unit === 'bowl' && qty % 0.25) {
    // "½ bowl + 2 spoons" of a dish. Rice is counted in spoons only.
    const base = Math.floor(qty * 4) / 4;
    const spoons = Math.round((qty - base) * SPOONS);
    return base && Math.abs((qty - base) * SPOONS - spoons) < 0.02 && spoons < 4 ? `${qtyText(base)} ${base > 1 ? 'bowls' : 'bowl'} + ${spoonText(spoons / SPOONS)}` : spoonText(qty);
  }
  const unit = qty > 1 ? food.unit.replace(/^(glass|bowl|plate|cup|piece|slice|spoon|handful|scoop|katori)$/, (u) => (u === 'glass' ? 'glasses' : `${u}s`)) : food.unit;
  return same ? qtyText(qty) : `${qtyText(qty)} ${unit}`;
}
export const howMuch = (food, qty) => { const text = portion(food, qty); return /^[\d¼½¾]+$/.test(text) ? `${text} ${qty > 1 ? 'pieces' : 'piece'}` : text; };
// "Raw 55 g, cooked 150 g" for food from the pot, only the weight for the rest. Nothing when the unit says it already.
export const weighs = (food, qty) => {
  if (!food?.grams || / g$/.test(food.unit)) return '';
  const raw = Math.round(rawOf(food).reduce((sum, [, g]) => sum + g, 0));
  const own = `${nice(food.grams * qty)} ${['glass', 'cup'].includes(food.unit) ? 'ml' : 'g'}`;
  return raw ? `Raw\u00a0${nice(raw * qty)}\u00a0g, cooked\u00a0${own.replace(' ', '\u00a0')}` : own; // breaks only after the comma
};
const rawName = (key) => ({ atta: 'atta', gourd: 'vegetables', veg: 'vegetables' })[key] || (INGREDIENTS[key]?.[0] || key).replace(/ \(.*|,.*/, '').toLowerCase();
// Two boxes, raw and cooked, with the name of what goes into the pot
export const rawCooked = (food, qty) => {
  const raw = rawOf(food);
  if (!raw.length) return weighs(food, qty) ? h('p', { class: 'center muted' }, weighs(food, qty)) : null;
  const box = (name, ...lines) => h('div', {}, h('small', {}, name), lines.map((line) => h('b', {}, line)));
  return h('div', { class: 'raw-cooked' }, box('Raw', ...(raw.length > 3 ? [`${nice(raw.reduce((sum, [, g]) => sum + g, 0) * qty)} g`] : raw.map(([key, g]) => `${nice(g * qty)} g ${rawName(key)}`))), icon('right'), box('Cooked', `${nice(food.grams * qty)} g`));
};
export const portionName = (food, qty) => { const much = portion(food, qty); return food.unit === 'roti' && / roti$/i.test(food.name) && /^\d+ roti$/.test(much) ? `${parseInt(much, 10)} ${food.name}` : /^\d/.test(food.unit) ? `${food.name}, ${much}` : much.toLowerCase().endsWith(` ${food.name.toLowerCase()}`) ? much : `${much} ${food.name}`; };
export const dateText = (day, options = { day: 'numeric', month: 'short' }) => new Date(`${day}T12:00:00`).toLocaleDateString('en-IN', options);

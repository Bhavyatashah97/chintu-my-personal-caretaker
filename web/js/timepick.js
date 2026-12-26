// Choosing a time: two wheels and am or pm, the same on every phone and laptop. What stands in the middle is what gets saved.
import { button, calm, h, segment, sheet } from './ui.js';
import { timeText } from './caring.js';

const ROW = 52; // the height of one line of a wheel, also in css/helper.css
const ROUNDS = 9; // the numbers come again and again, so a wheel has no end
const two = (n) => String(n).padStart(2, '0');

function wheel(label, count, start, text, change) {
  let at = start;
  const rows = Array.from({ length: count * ROUNDS }, (_, i) => h('span', { 'data-i': i }, text(i % count)));
  const node = h('div', { class: 'wheel', role: 'spinbutton', tabindex: '0', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': count - 1 }, rows);
  const middle = Math.floor(ROUNDS / 2) * count;
  let row = middle + start;
  const mark = () => { rows.forEach((x, i) => x.classList.toggle('on', i === row)); node.setAttribute('aria-valuenow', at); node.setAttribute('aria-valuetext', text(at)); };
  const read = () => {
    const now = Math.max(0, Math.min(rows.length - 1, Math.round(node.scrollTop / ROW)));
    if (now === row) return;
    row = now; at = row % count; mark(); change();
  };
  const go = (to, smooth = true) => node.scrollTo({ top: to * ROW, behavior: smooth && !calm() ? 'smooth' : 'instant' });
  node.addEventListener('scroll', read, { passive: true });
  node.addEventListener('click', (e) => { const i = e.target.dataset.i; if (i) go(Number(i)); });
  node.addEventListener('keydown', (e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); go(row + by, false); } });
  return { node, ready() { go(middle + start, false); mark(); }, now() { read(); return at; } };
}

export function openTime(value, done, title = 'When?') {
  const [hour, min] = (/^\d\d:\d\d$/.test(value || '') ? value : '09:00').split(':').map(Number);
  let late = hour >= 12;
  let [hours, mins] = [null, null];
  const big = h('output', { class: 'time-now' });
  const time = () => `${two((hours.now() % 12) + (late ? 12 : 0))}:${two(mins.now())}`;
  const show = () => { if (hours && mins) big.textContent = timeText(time()); };
  hours = wheel('Hour', 12, hour % 12, (i) => String(i || 12), show);
  mins = wheel('Minutes', 60, min, two, show);
  const half = h('div', { class: 'half' });
  const drawHalf = () => half.replaceChildren(segment([[false, 'am'], [true, 'pm']], late, (v) => { late = v; drawHalf(); show(); }, 'am or pm'));
  drawHalf();
  sheet(title, ({ close }) => [big, h('div', { class: 'wheels' }, hours.node, h('b', { 'aria-hidden': 'true' }, ':'), mins.node), half,
    button('Set', () => { const picked = time(); close(); done(picked); }, { kind: 'primary wide tall', icon: 'check' })], { color: 'time-sheet' });
  hours.ready(); mins.ready(); show();
}

// A button that shows a time and opens the wheels. `empty` stands there when no time is set.
export function timeButton(value, change, { label = 'Time', empty = 'Set a time' } = {}) {
  let now = value;
  const node = h('button', { type: 'button', class: 'time-button', onclick: () => openTime(now, (v) => { now = v; show(); change(v); }, label) });
  const show = () => { node.textContent = now ? timeText(now) : empty; node.setAttribute('aria-label', `${label}: ${node.textContent}`); };
  show();
  return node;
}
// The next full 5 minutes, at least 5 minutes from now: a good start for a new reminder
export function soon(now = new Date()) { const t = new Date(Math.ceil((now.getTime() + 5 * 60000) / 300000) * 300000); return `${two(t.getHours())}:${two(t.getMinutes())}`; }

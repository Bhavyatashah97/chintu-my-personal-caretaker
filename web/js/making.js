// The helper at work, while the app makes a plan. One dot fills for every day.
import * as T from './state.js';
import { h, icon, button, pic, helper, calm } from './ui.js';
import { menuFor } from './mealplan.js';
import { living } from './alive.js';

// Six dishes this person can eat, to circle around the helper
function dishes() {
  const [p, foods] = [T.profile(), T.allFoods()];
  const some = (slot, ...at) => { const list = menuFor(slot, p, foods); return at.map((n) => list[n]); };
  return [...new Set([...some('lunch', 0, 4, 9), ...some('breakfast', 0, 3), ...some('snack', 1), ...some('dinner', 6, 2)])].filter(Boolean).slice(0, 6);
}

// `around` are other pictures for the circle
export function making(title, dots, act, { pose = 'plan', around } = {}) {
  if (calm()) { act(); return; }
  const list = around || dishes();
  const marks = dots.map((d) => h('i', {}, h('span', {}, d), icon('check')));
  const box = h('dialog', { class: 'making', 'aria-label': title },
    h('div', { class: 'space-ring' }, h('i', {}), h('i', {}), living(pose),
      h('div', { class: 'orbit' }, list.map((f, i) => h('span', { style: `--a:${(i / list.length) * 360}deg` }, h('span', {}, pic(f, 'l')))))),
    h('h1', { role: 'status', tabindex: '-1', autofocus: true }, title), h('div', { class: 'dots', 'aria-hidden': 'true' }, marks), button('Stop', () => box.close(), { kind: 'stop' }));
  let at = 0;
  const gap = Math.max(200, 1900 / dots.length);
  const next = () => {
    if (!box.open) return;
    marks[at - 1]?.classList.add('on');
    marks.forEach((m, i) => m.classList.toggle('now', i === at));
    if (at++ < marks.length) { setTimeout(next, gap); return; }
    act();
    setTimeout(() => { box.classList.add('out'); setTimeout(() => box.close(), 260); }, 240);
  };
  box.addEventListener('close', () => box.remove());
  document.body.append(box);
  box.showModal();
  setTimeout(next, 420);
}

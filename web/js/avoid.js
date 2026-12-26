// The food a person does not want in their diet. The app never picks or shows it again.
import * as T from './state.js';
import { h, button, sheet, toast, vegMark, icon, pic } from './ui.js';
import { SLOTS, menuFor, groupsOf, optionsFor, mealCalories } from './mealplan.js';

// `text` is on the button. `after` runs when it is saved.
export function openAvoid({ text = 'Save', after } = {}) {
  const p = T.profile();
  const foods = T.allFoods();
  const no = new Set((p.dislikes || []).filter((id) => foods[id]));
  const everything = { ...p, dislikes: [] };
  const seen = new Set();
  const fresh = (list) => list.filter((f) => !seen.has(f.id) && seen.add(f.id));
  const of = (...slots) => fresh(slots.flatMap((slot) => menuFor(slot, everything, foods)));
  const groups = [['You do not want these', fresh([...no].map((id) => foods[id]))], ...groupsOf('dinner', of('lunch', 'dinner')), ['Breakfast', of('breakfast')], ['Snacks and fruits', of('snack')]].filter(([, list]) => list.length);
  let query = '';
  sheet('Food I do not want', ({ close }) => {
    const list = h('div', { class: 'stack' });
    const count = h('p', { class: 'muted center', role: 'status' });
    const tell = () => { count.textContent = no.size ? `${no.size} ${no.size === 1 ? 'food' : 'foods'} will not come` : 'Nothing picked'; };
    const one = (f) => {
      const b = h('button', { type: 'button', class: 'tile dish-tile no', 'data-id': f.id, onclick: () => { if (!no.delete(f.id)) no.add(f.id); draw(); } }, pic(f), h('b', {}, (T.twoSides() || f.type !== 'v') && vegMark(f.type), f.name), h('i', { class: 'cross' }, icon('x')));
      const draw = () => { b.classList.toggle('off', no.has(f.id)); b.setAttribute('aria-pressed', String(no.has(f.id))); tell(); };
      draw();
      return b;
    };
    const fill = () => {
      const found = query && T.searchFoods(query, groups.flatMap(([, l]) => l));
      const parts = query ? [['', found]] : groups;
      list.replaceChildren(...parts.flatMap(([name, l]) => [name && h('h3', {}, name), h('div', { class: 'dish-tiles' }, l.map(one))]).filter(Boolean));
      if (query && !found.length) list.replaceChildren(h('p', { class: 'muted empty' }, 'Not found.'));
    };
    const save = () => {
      const empty = Object.keys(SLOTS).find((slot) => { const o = optionsFor(slot, mealCalories(slot, T.plan()), { ...p, dislikes: [...no] }, foods); return !o.main.length && !o.light.length; });
      if (empty) { toast(`Please leave some food for ${SLOTS[empty].name.toLowerCase()}`); return; }
      T.saveDislikes([...no]);
      close();
      after?.();
    };
    fill();
    tell();
    return [
      h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: 'Search food', 'aria-label': 'Search dishes', oninput: (e) => { query = e.target.value.trim(); fill(); } })),
      list,
      h('div', { class: 'foot stack' }, count, button(text, save, { kind: `${after ? 'ai' : 'primary'} wide tall`, icon: after ? null : 'check' })),
    ];
  }, { full: true, hint: 'Tap what you never want to see' });
}

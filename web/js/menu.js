// Which dish belongs to which meal. The person ticks, meal by meal.
import * as T from './state.js';
import { h, icon, button, sheet, segment, vegMark, pic, tickBox } from './ui.js';
import { SLOTS, menuFor } from './mealplan.js';
import { allowed, isNonVeg } from './foods.js';

export function openMenu() {
  const p = T.profile();
  const foods = T.allFoods();
  const ids = Object.keys(SLOTS);
  // Ticked in each meal, and what the app would show there by itself.
  const base = Object.fromEntries(ids.map((s) => [s, menuFor(s, { ...p, menu: null }, foods).map((f) => f.id)]));
  const ticked = Object.fromEntries(ids.map((s) => [s, new Set(menuFor(s, p, foods).map((f) => f.id))]));
  const start = Object.fromEntries(ids.map((s) => [s, new Set(ticked[s])]));
  const all = Object.values(foods).filter((f) => allowed(f, p) && !(p.dislikes || []).includes(f.id));
  let at = 0;
  let query = '';
  let side = 'veg';
  sheet('Food in each meal', ({ close, redraw }) => {
    const slot = ids[at];
    const name = SLOTS[slot].name.toLowerCase();
    const list = h('div', { class: 'stack' });
    const count = h('p', { class: 'muted center', role: 'status' });
    const go = (n) => { at = n; query = ''; redraw(); [...document.querySelectorAll('dialog[open]')].pop()?.scrollTo(0, 0); };
    const tell = () => { count.textContent = `${ticked[slot].size} dishes for ${name}`; };
    const one = (f) => {
      const b = h('button', { type: 'button', class: 'tile dish-tile', onclick: () => { if (!ticked[slot].delete(f.id)) ticked[slot].add(f.id); draw(); } }, pic(f), h('b', {}, (T.twoSides() || f.type !== 'v') && vegMark(f.type), f.name), tickBox());
      const draw = () => { const on = ticked[slot].has(f.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); tell(); };
      draw();
      return b;
    };
    const fill = () => {
      const shown = (query ? T.searchFoods(query, all) : all).filter((f) => !T.twoSides() || isNonVeg(f) === (side === 'nonveg'));
      const first = shown.filter((f) => start[slot].has(f.id));
      const rest = shown.filter((f) => !start[slot].has(f.id));
      const grid = (l) => h('div', { class: 'dish-tiles' }, l.map(one));
      list.replaceChildren(...[first.length > 0 && [h('h3', {}, `Shown in ${name}`), grid(first)], rest.length > 0 && [h('h3', {}, 'Add more'), grid(rest)], !shown.length && h('p', { class: 'muted empty' }, 'Not found.')].flat().filter(Boolean));
      tell();
    };
    fill();
    const save = () => {
      const menu = Object.fromEntries(ids.map((s) => [s, { add: [...ticked[s]].filter((id) => !base[s].includes(id)), hide: base[s].filter((id) => !ticked[s].has(id)) }]));
      T.saveProfile({ menu });
      close();
    };
    return [
      segment(ids.map((s) => [s, SLOTS[s].name]), slot, (s) => go(ids.indexOf(s)), 'Meal'),
      T.twoSides() && segment([['veg', 'Veg', vegMark('v')], ['nonveg', 'Non-veg', vegMark('n')]], side, (s) => { side = s; redraw(); }, 'Veg or non-veg'),
      h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: 'Search food', 'aria-label': 'Search dishes', value: query, oninput: (e) => { query = e.target.value.trim(); fill(); } })),
      list,
      h('div', { class: 'foot stack' }, count, h('div', { class: 'row pair' }, at < ids.length - 1 && button(`Next: ${SLOTS[ids[at + 1]].name.toLowerCase()}`, () => go(at + 1), { after: 'next' }), button('Save', save, { kind: 'primary', icon: 'check' }))),
    ];
  }, { full: true, hint: 'Tick what you want to see' });
}

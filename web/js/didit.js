// "I did it differently": the time a part really took, the sets that were done, and exercises that came on top. It is only written down, the plan stays as it is.
import * as T from './state.js';
import { h, button, iconButton, stepper, sheet, segment, field, toast, nice } from './ui.js';
import { CARDIO_BY_ID, EXERCISE, PACES, paceOf, planItem } from './exercises.js';
import { bits, factIcons, kcalAll, minsAll, nameOf, pacesFor, picture } from './swap.js';
import { dayParts, isLeft, realOf, setReal } from './dayparts.js';

const MOST = 300;
// Minutes to type, or to change in steps of 5
function minuteBox(value, change, label, min = 0) {
  const input = h('input', { type: 'number', inputmode: 'numeric', min, max: MOST, value, 'aria-label': label, onfocus: () => input.select(),
    oninput: () => { if (input.value !== '') { value = Math.min(MOST, Math.max(min, Math.round(Number(input.value)))); change(value); } }, onchange: () => { input.value = value; } });
  const to = (n) => () => { value = Math.min(MOST, Math.max(min, n())); input.value = value; change(value); };
  return h('div', { class: 'stepper', role: 'group', 'aria-label': label }, iconButton('minus', `Less ${label.toLowerCase()}`, to(() => (Math.ceil(value / 5) - 1) * 5)), input, h('span', { class: 'unit' }, 'min'), iconButton('plus', `More ${label.toLowerCase()}`, to(() => (Math.floor(value / 5) + 1) * 5), { class: 'more' }));
}

// `library` is the list of all exercises, from move.js.
export function openDid(day, key, library) {
  const part = dayParts(day).find((p) => p.key === key);
  if (!part) return;
  const planned = (id) => part.items.find((i) => i.id === id);
  const none = (item) => (item.mins ? { ...item, mins: 0 } : { ...item, sets: 0 });
  const isCardio = (item) => !!CARDIO_BY_ID[item.id];
  const before = part.real?.items;
  let items = before ? [...part.items.map((i) => before.find((x) => x.id === i.id) || none(i)), ...before.filter((i) => !planned(i.id))] : [...part.items];
  let mins = part.real?.mins || null; // only when the person typed it
  const open = new Set(); // exercises that show their repeats

  sheet('What did you do?', ({ close, redraw }) => {
    const top = h('section', { class: 'card did-top' });
    const foot = h('div', { class: 'foot' });
    const now = () => realOf({ items, mins });
    const facts = h('div', { role: 'status' });
    const note = h('div', { class: 'center' });
    const counted = () => { // the numbers that follow every press
      const sum = now();
      facts.replaceChildren(factIcons(['timer', sum.mins, 'min'], ['fire', nice(sum.kcal), 'cal']));
      const own = mins && items.some((i) => !isCardio(i) && !isLeft(i));
      note.replaceChildren(...(own ? [h('small', {}, 'Calories come from your sets, not from the clock.'), button('Count the time for me', () => { mins = null; redraw(); }, { kind: 'text' })] : [h('small', {}, `Planned: ${part.mins} min, ${nice(part.kcal)} cal`)]));
      foot.replaceChildren(sum.items.length ? button('Save', save, { kind: 'primary wide tall', icon: 'check' }) : button('Skip this part', save, { kind: 'wide tall', icon: 'skip' }));
    };
    const timeSlot = h('div', {});
    // Cardio has its own minutes below. For sets the time follows the sets until the person types it.
    const time = () => timeSlot.replaceChildren(...(items.some((i) => !isCardio(i) && !isLeft(i)) ? [field('Time it took', minuteBox(now().mins, (v) => { mins = v; counted(); }, 'Minutes', 1))] : []));
    const save = () => {
      const same = !mins && items.length === part.items.length && items.every((i, n) => JSON.stringify(i) === JSON.stringify(part.items[n]));
      setReal(day, key, { items, mins: items.some((i) => !isCardio(i) && !isLeft(i)) ? mins : null }, same);
      close();
    };
    const row = (item) => {
      const at = items.indexOf(item);
      const plan = planned(item.id);
      const small = h('div', {});
      const box = h('div', { class: 'did', 'data-id': item.id });
      const show = () => { const left = isLeft(item); box.classList.toggle('none', left); small.replaceChildren(left ? h('small', {}, 'Not done') : bits(minsAll([item]), kcalAll([item]))); };
      const put = (change) => { item = { ...item, ...change }; items = items.map((x, i) => (i === at ? item : x)); show(); counted(); time(); };
      const e = EXERCISE[item.id];
      const paces = isCardio(item) ? pacesFor(item.id) : [];
      const setText = (n) => (plan && n < plan.sets ? `${n} of ${plan.sets} sets` : `${n} ${n === 1 ? 'set' : 'sets'}`);
      const more = open.has(item.id);
      const word = e?.mode === 'time' ? 'Seconds' : 'Repeats';
      box.append(h('div', { class: 'row' }, h('span', { class: 'shot' }, picture(item)), h('div', { class: 'grow' }, h('b', {}, nameOf(item)), small),
        !plan && iconButton('trash', `Take away ${nameOf(item)}`, () => { items = items.filter((_, i) => i !== at); redraw(); }, { class: 'bad' })),
      isCardio(item) ? minuteBox(item.mins, (v) => put({ mins: v }), `Minutes of ${nameOf(item)}`)
        : stepper(item.sets, (v) => put({ sets: v }), { min: 0, max: 12, label: `Sets of ${nameOf(item)}`, text: setText }),
      ...(paces.length > 1 ? [segment(paces.map((k) => [k, PACES[k]]), paceOf(item.id, item.pace) || paces.find((k) => CARDIO_BY_ID[item.id].paces[k][0] === CARDIO_BY_ID[item.id].met), (k) => { put({ pace: k }); redraw(); }, 'How hard')] : []),
      ...(e ? [more ? field(`${word} in each set`, stepper(item.amount, (v) => put({ amount: v }), { min: 1, max: 180, step: e.mode === 'time' ? 5 : 1, label: word }))
        : button(`${item.amount} ${word.toLowerCase()} in each set`, () => { open.add(item.id); redraw(); }, { kind: 'text', icon: 'edit' })] : []));
      show();
      return box;
    };
    const add = () => {
      const pick = library((e) => {
        if (items.some((x) => x.id === e.id)) { toast('It is in your list already. Change its sets there.'); return; }
        const { level } = T.profile().move;
        items = [...items, { ...planItem(e.id, level), ...(CARDIO_BY_ID[e.id] && { mins: 10, pace: 'mid' }), part: part.kind, block: part.items[0].block }];
        list.close();
        redraw();
      }, true);
      const list = sheet('Add what you did', (s) => pick(s.redraw), { full: true, hint: 'Tap an exercise to add it' });
    };
    top.append(facts, timeSlot, note);
    counted();
    time();
    return [top, h('div', { class: 'did-list' }, items.map(row)), button('Add another exercise', add, { icon: 'plus', kind: 'wide tall' }), foot];
  }, { full: true, hint: part.name });
}

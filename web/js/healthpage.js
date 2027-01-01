// Health: tap a problem, see the foods that help, and put them in a meal.
import * as T from './state.js';
import { h, howMuch, icon, button, sheet, segment, stepper, nice, pic, qtyText, band, page, linkRow, foodCard, tickBox, saying, openSources, days, calBar, count, toast } from './ui.js';
import { SLOTS, MENU, mealCalories, mostOf, mealTotal, makeRoom } from './mealplan.js';
import { allowed, calories } from './foods.js';
import { amountStepper } from './dishes.js';
import { DAYS } from './exercises.js';
import { JOBS, WORK, WHY, JOB_SOURCES, kindOf, jobName, allJobFoods } from './jobs.js';
import { breakRow } from './move.js';
import { editStep } from './settings.js';
import { CONDITIONS } from './health.js';
import { CARE, CARE_SOURCES, bestMeal, bestDays, clash, careFor } from './care.js';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const FIRST = 6; // foods that show before "See all"
const daysText = (list) => (list.length === 7 ? 'every day' : [...list].sort((a, b) => a - b).map((d) => DAYS[d]).join(', '));
const open = (id) => { T.ui.care = id; T.ui.careAll = false; T.ui.enter(); T.ui.draw(); scrollTo(0, 0); };
const sources = (ids) => openSources(ids.map((id) => CARE_SOURCES[id]), 'The app picked the Indian dishes to match this advice. It is not medical advice.');

// Which meal, which days, how much, and what happens to the other foods in that meal.
// In a full meal the person changes the plan right here: a food goes out for the new one, gets smaller, or is taken away.
function openPlace(food) {
  const foods = T.allFoods();
  const now = T.plan();
  const old = (T.profile().always || []).find((x) => x.id === food.id);
  const pick = { slot: old?.slot || bestMeal(food.id, MENU), days: [...(old?.days || bestDays(food))], qty: old?.qty || 1 };
  let cut = {};
  let edit = false;
  const kcalOf = (slot) => (T.limited() ? mealCalories(slot, now) : Infinity);
  const line = (i, end) => h('div', { class: 'line' }, pic({ id: i.id, icon: foods[i.id].icon }), h('span', { class: 'grow' }, h('b', {}, foods[i.id].name), h('small', {}, howMuch(foods[i.id], i.qty))), end);
  sheet(old ? `Change ${food.name}` : `Add ${food.name}`, ({ redraw, close }) => {
    const kcal = kcalOf(pick.slot);
    const name = SLOTS[pick.slot].name.toLowerCase();
    const most = Math.min(20, mostOf(food, kcal));
    pick.qty = Math.min(pick.qty, most);
    const tried = T.tryFixed({ id: food.id, ...pick }, cut);
    const full = pick.days.filter((d) => !tried[d].after);
    const today = T.weekday();
    const day = full[0] ?? (pick.days.includes(today) ? today : pick.days[0]);
    const { before, after } = tried[day] || {};
    const total = (list) => mealTotal(list, foods).kcal;
    const others = (d) => tried[d].before.filter((i) => foods[i.id] && i.id !== food.id);
    const was = (i) => { const x = before.find((b) => b.id === i.id); return x && x.qty !== i.qty ? h('small', {}, `was ${qtyText(x.qty)}`) : i.id === food.id ? h('span', { class: 'okmark' }, icon('check')) : null; };
    const makeIt = () => { for (const d of full) { const kept = makeRoom(tried[d].before, { id: food.id, qty: pick.qty }, kcal, foods).map((i) => i.id); cut[d] = tried[d].before.filter((i) => kept.includes(i.id)); } edit = false; redraw(); };
    // The new food takes the place of this one, on every full day that has it.
    const swap = (id) => { for (const d of new Set([day, ...full])) if (tried[d].before.some((i) => i.id === id)) cut[d] = tried[d].before.filter((i) => i.id !== id); edit = false; redraw(); };
    const set = (id, qty) => { cut[day] = qty > 0 ? tried[day].before.map((i) => (i.id === id ? { id, qty } : i)) : tried[day].before.filter((i) => i.id !== id); redraw(); };
    const over = Math.max(0, total(others(day)) + total([{ id: food.id, qty: pick.qty }]) - kcal);
    const change = (i) => h('div', { class: 'line plate-line swap-line' }, pic(foods[i.id]), h('span', { class: 'grow' }, h('b', {}, foods[i.id].name), h('small', {}, `${nice(calories(foods[i.id], i.qty))} cal`)),
      amountStepper(foods[i.id], i.qty, (v) => set(i.id, v), () => set(i.id, 0)), button(`Swap with ${food.name}`, () => swap(i.id), { icon: 'swap', kind: 'small wide' }));
    return [
      h('div', { class: 'recipe-top place-top' }, pic(food), h('div', { class: 'pill' }, count(`place-${food.id}`, food.kcal * pick.qty, (v) => `${nice(v)} cal`, 'span')), stepper(pick.qty, (v) => { pick.qty = v; redraw(); }, { min: Math.min(0.5, most), max: most, step: pick.qty % 0.5 ? 0.25 : 0.5, label: 'Amount', text: (v) => howMuch(food, v), onmax: () => toast(`More does not fit in ${name}`) })),
      h('div', { class: 'field' }, h('span', {}, 'Which meal?'), segment(Object.entries(SLOTS).map(([id, s]) => [id, s.name]), pick.slot, (id) => { pick.slot = id; pick.qty = old?.qty || 1; cut = {}; edit = false; redraw(); }, 'Meal')),
      h('div', { class: 'field' }, h('span', {}, 'Which days?'), days(DAYS.map((d, i) => ({ top: d, on: pick.days.includes(i), label: DAY_NAMES[i], onclick: () => { if (!pick.days.includes(i)) pick.days.push(i); else if (pick.days.length > 1) pick.days.splice(pick.days.indexOf(i), 1); redraw(); } })), true)),
      full.length > 0 || edit ? h('section', { class: 'card change-plan' },
        h('header', {}, h('h2', {}, `Change ${DAY_NAMES[day]} ${name}`)),
        full.length > 0 && h('p', { class: 'note warn', role: 'status' }, over > 0 ? `${nice(over)} cal too much` : 'Too many foods', full.length > 1 && `, on ${full.length} days`),
        h('div', { class: 'lines' }, others(day).map(change)))
        : h('section', { class: 'card', role: 'status' }, h('header', {}, h('h2', {}, `${DAY_NAMES[day]} ${name}`), kcal === Infinity && h('b', {}, `${nice(total(after))} cal`)), h('div', { class: 'lines' }, after.map((i) => line(i, was(i)))), kcal !== Infinity && calBar('place', total(after), kcal),
          others(day).length > 0 && button('Change this meal', () => { edit = true; redraw(); }, { icon: 'swap', kind: 'wide' })),
      h('div', { class: 'foot stack' }, full.length > 0 ? button('Make room for me', makeIt, { kind: 'primary wide tall', icon: 'swap' }) : button(old ? 'Save' : `Add to ${name}`, () => { T.saveFixed({ id: food.id, ...pick, days: [...pick.days].sort((a, b) => a - b) }, cut); close(); }, { kind: 'primary wide tall', icon: 'check' }),
        old && button('Take it away', () => { T.dropFixed(food.id); close(); }, { kind: 'danger wide', icon: 'trash' })),
    ];
  }, { full: true, color: 'slim' });
}

function helpCard(food, why) {
  const placed = T.fixedFoods(T.dietPlan().side).find((x) => x.id === food.id);
  const cal = [`${howMuch(food, 1)}${food.unit.endsWith(' g') || !food.grams ? '' : ` (${food.grams} g)`}, ${nice(food.kcal)} cal`];
  const where = (text) => h('p', { class: 'ok' }, icon('check'), text);
  return foodCard(food, { on: !!placed, good: why, cal, mark: T.nonVegOk(), act: () => openPlace(food), extra: placed && [where(`${SLOTS[placed.slot].name}, ${daysText(placed.days)}`), button('Change', () => openPlace(food), { kind: 'small wide', icon: 'edit', 'aria-label': `Change ${food.name}` })] });
}

const usableWith = (conditions) => { const p = T.profile(); const foods = T.allFoods(); return (id) => foods[id] && allowed(foods[id], p) && !(p.dislikes || []).includes(id) && !clash(id, conditions); };

// Half sabzi and salad, a quarter dal or egg, a quarter roti or rice
const plateArt = () => h('div', { class: 'half-plate', role: 'img', 'aria-label': 'Half of the plate sabzi and salad, a quarter dal, paneer or egg, a quarter roti or rice' }, h('i', {}, pic('mixsabzi'), pic('moongdalbowl'), pic('jowarroti')), h('div', {}, [['½', 'Sabzi, salad'], ['¼', 'Dal, paneer, egg'], ['¼', 'Roti or rice']].map(([n, text]) => h('span', {}, h('b', {}, n), text))));

function problemPage(id) {
  const { conditions } = T.profile();
  const foods = T.allFoods();
  const care = CARE[id];
  const mine = conditions.includes(id);
  const helps = !!CONDITIONS[id] || care.plan || care.avoid?.length > 0; // only these change the food or the exercise
  const list = care.foods.filter(([food]) => usableWith([...conditions, id])(food));
  const remedies = (care.remedies || []).filter(([food]) => usableWith([...conditions, id])(food));
  const shown = T.ui.careAll ? list : list.slice(0, FIRST);
  const points = (title, art, items, kind) => items.length > 0 && h('section', { class: `card points ${kind}` }, h('header', {}, pic(art), h('h2', {}, title)), h('ul', {}, items.map((text) => h('li', {}, icon(kind === 'avoid' ? 'x' : 'check'), saying(text)))));
  const have = (on) => T.saveProfile({ conditions: on ? [...conditions, id] : conditions.filter((x) => x !== id) });
  return page(band(care.name, null, { back: () => open(null) }),
    h('section', { class: 'card about-it' }, h('div', { class: 'row' }, pic(care.icon, 'l'), h('p', { class: 'grow' }, care.about)), id === 'diabetes' && plateArt(),
      h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: mine, onchange: (e) => have(e.target.checked) }), h('span', {}, id === 'pregnant' ? 'I am pregnant' : id === 'breastfeeding' ? 'I am breastfeeding' : care.wish || 'I have this', h('small', {}, helps ? (mine ? 'Your plan thinks of it' : 'Then your plan thinks of it') : mine ? 'It comes first in Health' : 'Then it comes first in Health')))),
    care.first && h('p', { class: 'note warn' }, pic('🩺', 's'), h('span', { class: 'grow' }, care.first)),
    care.why && points(care.whyTitle || 'Why it can happen', care.whyTitle ? '💐' : '🩸', care.why, 'also why'),
    conditions.includes('kidney') && id !== 'kidney' && h('p', { class: 'note warn' }, 'You have a kidney problem. Ask your doctor before you add any of these foods.'),
    list.length > 0 && h('section', { class: 'stack' }, h('h2', {}, 'Food that helps'), h('div', { class: 'foods' }, shown.map(([food, why]) => helpCard(foods[food], why))), shown.length < list.length && button(`See all ${list.length}`, () => { T.ui.careAll = true; T.ui.draw(); }, { kind: 'wide' })),
    remedies.length > 0 && h('section', { class: 'stack' }, h('h2', {}, care.remedyTitle || 'Kadha and home remedies'), care.remedyNote && h('p', { class: 'note' }, pic('💡', 's'), h('span', { class: 'grow' }, care.remedyNote)), h('div', { class: 'foods' }, remedies.map(([food, why]) => helpCard(foods[food], why))),
      care.herbs && h('p', { class: 'note warn' }, pic('🌿', 's'), h('span', { class: 'grow' }, care.herbs))),
    h('div', { class: 'halves' }, h('div', { class: 'stack' }, points(care.lessTitle || 'Eat less of this', '🚫', care.less, 'avoid')), h('div', { class: 'stack' }, points('This helps too', '💪', care.also, 'also'))),
    h('section', { class: 'card points' }, h('header', {}, pic('🩺'), h('h2', {}, 'See a doctor')), saying(care.doctor)),
    care.from.length > 0 && button('Where this comes from', () => sources(care.from), { kind: 'text wide', icon: 'book' }));
}

// What fits the person's work: one tip, a short break, and food.
function workPage() {
  const p = T.profile();
  const work = WORK[kindOf(p)];
  const list = allJobFoods(p, T.allFoods());
  const shown = T.ui.careAll ? list : list.slice(0, 8);
  return page(band('For your work', jobName(p), { back: () => open(null) }),
    h('section', { class: 'card work-tip' }, h('div', { class: 'row' }, pic(JOBS[p.job].art, 'xl'), h('p', { class: 'grow' }, saying(work.tip)))),
    breakRow(),
    list.length > 0 && h('section', { class: 'stack' }, h('h2', {}, work.good), h('div', { class: 'foods' }, shown.map((food) => helpCard(food, WHY[food.id]))), shown.length < list.length && button(`See all ${list.length}`, () => { T.ui.careAll = true; T.ui.draw(); }, { kind: 'wide' })),
    h('div', { class: 'row pair' }, button('Change my profession', () => editStep('you'), { icon: 'edit' }), button('Where this comes from', () => openSources(work.from.map((id) => JOB_SOURCES[id]), 'The app picked the dishes and moves to match this advice. It is not medical advice.'), { icon: 'book' })));
}
// Opens it, or asks for the profession when the app does not know it yet
const workRow = (p) => (kindOf(p) ? linkRow(JOBS[p.job].art, 'c-lav', 'For your work', WORK[kindOf(p)].good, () => open('work')) : linkRow('💼', 'c-lav', 'For your work', p.job ? 'Tell the app more about your work' : 'Choose your profession', () => editStep('you')));

export function healthPage(go) {
  const p = T.profile();
  const { conditions, sex } = p;
  const list = careFor(sex);
  if (T.ui.care === 'work' && kindOf(p)) return workPage();
  if (list.some(([id]) => id === T.ui.care)) return problemPage(T.ui.care);
  const mine = (id) => conditions.includes(id);
  // What the person has comes first
  const sorted = [...list].sort(([a], [b]) => mine(b) - mine(a));
  return page(band('Health', 'Tap to see which food helps', { phoneBack: () => go('settings') }),
    workRow(p),
    sex === 'm' && linkRow('🌸', 'c-pnk', 'Her periods', 'For your partner, friend or sister', () => go('cycle')),
    h('div', { class: 'tiles health' }, sorted.map(([id, c]) => h('button', { type: 'button', class: `tile ${mine(id) ? 'on' : ''}`, 'data-care': id, 'aria-label': mine(id) ? `${c.name}, you have this` : c.name, onclick: () => open(id) }, pic(c.icon), h('b', {}, c.short || c.name), mine(id) && tickBox()))),
    h('p', { class: 'muted small center' }, 'Food helps, but it is not treatment.'));
}

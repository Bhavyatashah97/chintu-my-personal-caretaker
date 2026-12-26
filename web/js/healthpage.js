// Health: tap a problem, see the foods that help, and put them in a meal.
import * as T from './state.js';
import { h, howMuch, icon, button, sheet, segment, stepper, iconButton, nice, pic, qtyText, band, page, linkRow, foodCard, tickBox, saying, openSources, days, calBar, count, toast } from './ui.js';
import { SLOTS, MENU, mealCalories, mostOf, mealTotal, makeRoom } from './mealplan.js';
import { allowed } from './foods.js';
import { DAYS } from './exercises.js';
import { JOBS, WORK, WHY, JOB_SOURCES, kindOf, jobName, allJobFoods } from './jobs.js';
import { breakRow } from './move.js';
import { editStep } from './settings.js';
import { CONDITIONS } from './health.js';
import { CARE, CARE_SOURCES, OMEGA, OMEGA_FISH, omegaNeed, bestMeal, bestDays, clash, careFor } from './care.js';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const FIRST = 6; // foods that show before "See all"
const daysText = (list) => (list.length === 7 ? 'every day' : [...list].sort((a, b) => a - b).map((d) => DAYS[d]).join(', '));
const open = (id) => { T.ui.care = id; T.ui.careAll = false; T.ui.enter(); T.ui.draw(); scrollTo(0, 0); };
const sources = (ids) => openSources(ids.map((id) => CARE_SOURCES[id]), 'The app picked the Indian dishes to match this advice. It is not medical advice.');

// Which meal, which days, how much, and what happens to the other foods in that meal.
function openPlace(food) {
  const foods = T.allFoods();
  const now = T.plan();
  const old = (T.profile().always || []).find((x) => x.id === food.id);
  const pick = { slot: old?.slot || bestMeal(food.id, MENU), days: [...(old?.days || bestDays(food))], qty: old?.qty || 1 };
  let cut = {};
  const kcalOf = (slot) => (T.limited() ? mealCalories(slot, now) : Infinity);
  const line = (i, end) => h('div', { class: 'line' }, pic({ id: i.id, icon: foods[i.id].icon }), h('span', { class: 'grow' }, h('b', {}, foods[i.id].name), h('small', {}, howMuch(foods[i.id], i.qty))), end);
  sheet(old ? `Change ${food.name}` : `Add ${food.name}`, ({ redraw, close }) => {
    const kcal = kcalOf(pick.slot);
    const name = SLOTS[pick.slot].name.toLowerCase();
    const most = Math.min(3, mostOf(food, kcal));
    pick.qty = Math.min(pick.qty, most);
    const tried = T.tryFixed({ id: food.id, ...pick }, cut);
    const full = pick.days.filter((d) => !tried[d].after);
    const today = T.weekday();
    const day = full[0] ?? (pick.days.includes(today) ? today : pick.days[0]);
    const { before, after } = tried[day] || {};
    const total = (list) => mealTotal(list, foods).kcal;
    const was = (i) => { const x = before.find((b) => b.id === i.id); return x && x.qty !== i.qty ? h('small', {}, `was ${qtyText(x.qty)}`) : i.id === food.id ? h('span', { class: 'okmark' }, icon('check')) : null; };
    return [
      h('div', { class: 'recipe-top' }, pic(food), h('div', { class: 'pill' }, count(`place-${food.id}`, food.kcal * pick.qty, (v) => `${nice(v)} cal`, 'span')), stepper(pick.qty, (v) => { pick.qty = v; redraw(); }, { min: Math.min(0.5, most), max: most, step: pick.qty % 0.5 ? 0.25 : 0.5, label: 'Amount', text: (v) => howMuch(food, v), onmax: () => toast(`More does not fit in ${name}`) })),
      h('div', { class: 'field' }, h('span', {}, 'Which meal?'), segment(Object.entries(SLOTS).map(([id, s]) => [id, s.name]), pick.slot, (id) => { pick.slot = id; pick.qty = old?.qty || 1; cut = {}; redraw(); }, 'Meal')),
      h('div', { class: 'field' }, h('span', {}, 'Which days?'), days(DAYS.map((d, i) => ({ top: d, on: pick.days.includes(i), label: DAY_NAMES[i], onclick: () => { if (!pick.days.includes(i)) pick.days.push(i); else if (pick.days.length > 1) pick.days.splice(pick.days.indexOf(i), 1); redraw(); } })), true)),
      full.length > 0 ? h('section', { class: 'card' },
        h('p', { class: 'note warn', role: 'status' }, full.length > 1 ? `${full.length} days have no room in ${name}. First, ${DAY_NAMES[day]}:` : `${DAY_NAMES[day]} ${name} has no room.`),
        button('Make room for me', () => { for (const d of full) { const kept = makeRoom(tried[d].before, { id: food.id, qty: pick.qty }, kcal, foods).map((i) => i.id); cut[d] = tried[d].before.filter((i) => kept.includes(i.id)); } redraw(); }, { icon: 'swap', kind: 'wide' }),
        h('p', { class: 'muted small center' }, 'Or delete something'),
        h('div', { class: 'lines' }, before.filter((i) => foods[i.id]).map((i) => line(i, [h('span', { class: 'num' }, `${nice(foods[i.id].kcal * i.qty)} cal`), iconButton('trash', `Delete ${foods[i.id].name}`, () => { cut[day] = before.filter((x) => x !== i); redraw(); }, { class: 'bad' })]))))
        : h('section', { class: 'card', role: 'status' }, h('header', {}, h('h2', {}, `${DAY_NAMES[day]} ${name}`), kcal === Infinity && h('b', {}, `${nice(total(after))} cal`)), h('div', { class: 'lines' }, after.map((i) => line(i, was(i)))), kcal !== Infinity && calBar('place', total(after), kcal)),
      h('div', { class: 'foot stack' }, button(old ? 'Save' : `Add to ${name}`, () => { T.saveFixed({ id: food.id, ...pick, days: [...pick.days].sort((a, b) => a - b) }, cut); close(); }, { kind: 'primary wide tall', icon: 'check', disabled: full.length > 0 }),
        old && button('Take it away', () => { T.dropFixed(food.id); close(); }, { kind: 'danger wide', icon: 'trash' })),
    ];
  }, { full: true, color: 'slim' });
}

function helpCard(food, why, extra) {
  const placed = T.fixedFoods(T.dietPlan().side).find((x) => x.id === food.id);
  const cal = [`${howMuch(food, 1)}${food.unit.endsWith(' g') || !food.grams ? '' : ` (${food.grams} g)`}, ${nice(food.kcal)} cal`, extra && h('b', {}, extra)];
  const where = (text) => h('p', { class: 'ok' }, icon('check'), text);
  return foodCard(food, { on: !!placed, good: why, cal, mark: T.nonVegOk(), act: () => openPlace(food), extra: placed && [where(`${SLOTS[placed.slot].name}, ${daysText(placed.days)}`), button('Change', () => openPlace(food), { kind: 'small wide', icon: 'edit', 'aria-label': `Change ${food.name}` })] });
}

const usableWith = (conditions) => { const p = T.profile(); const foods = T.allFoods(); return (id) => foods[id] && allowed(foods[id], p) && !(p.dislikes || []).includes(id) && !clash(id, conditions); };

function omegaPage() {
  const p = T.profile();
  const foods = T.allFoods();
  const usable = usableWith(p.conditions);
  const why = { milkwalnut: 'Good every night, with 6 walnut halves', walnuts: 'Eat them plain, or soaked in the morning', chia: 'Soak 1 teaspoon in a full glass of water', flax: 'Mix in curd, atta or dal' };
  return page(band('Omega 3', `You need about ${omegaNeed(p.sex)} g a day`, { back: () => open(null) }),
    h('div', { class: 'foods' }, OMEGA.filter(([id]) => usable(id)).map(([id, g]) => helpCard(foods[id], why[id], `${g} g omega 3`)), OMEGA_FISH.filter(usable).map((id) => helpCard(foods[id], 'Pick an oily fish like bangda, rawas or pedve. Other fish has less.'))),
    button('Where this comes from', () => sources(['omega']), { kind: 'text wide', icon: 'book' }));
}

// Half sabzi and salad, a quarter dal or egg, a quarter roti or rice
const plateArt = () => h('div', { class: 'half-plate', role: 'img', 'aria-label': 'Half of the plate sabzi and salad, a quarter dal, paneer or egg, a quarter roti or rice' }, h('i', {}, pic('mixsabzi'), pic('moongdalbowl'), pic('jowarroti')), h('div', {}, [['½', 'Sabzi, salad'], ['¼', 'Dal, paneer, egg'], ['¼', 'Roti or rice']].map(([n, text]) => h('span', {}, h('b', {}, n), text))));

function problemPage(id) {
  const { conditions } = T.profile();
  const foods = T.allFoods();
  const care = CARE[id];
  const mine = conditions.includes(id);
  const helps = !!CONDITIONS[id] || care.avoid?.length > 0; // only these change the food or the exercise
  const list = care.foods.filter(([food]) => usableWith([...conditions, id])(food));
  const shown = T.ui.careAll ? list : list.slice(0, FIRST);
  const points = (title, art, items, kind) => items.length > 0 && h('section', { class: `card points ${kind}` }, h('header', {}, pic(art), h('h2', {}, title)), h('ul', {}, items.map((text) => h('li', {}, icon(kind === 'avoid' ? 'x' : 'check'), saying(text)))));
  const have = (on) => T.saveProfile({ conditions: on ? [...conditions, id] : conditions.filter((x) => x !== id) });
  return page(band(care.name, null, { back: () => open(null) }),
    h('section', { class: 'card about-it' }, h('div', { class: 'row' }, pic(care.icon, 'l'), h('p', { class: 'grow' }, care.about)), id === 'diabetes' && plateArt(),
      h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: mine, onchange: (e) => have(e.target.checked) }), h('span', {}, id === 'pregnant' ? 'I am pregnant' : id === 'breastfeeding' ? 'I am breastfeeding' : 'I have this', h('small', {}, helps ? (mine ? 'Your plan thinks of it' : 'Then your plan thinks of it') : mine ? 'It comes first in Health' : 'Then it comes first in Health')))),
    conditions.includes('kidney') && id !== 'kidney' && h('p', { class: 'note warn' }, 'You have a kidney problem. Ask your doctor before you add any of these foods.'),
    list.length > 0 && h('section', { class: 'stack' }, h('h2', {}, 'Food that helps'), h('div', { class: 'foods' }, shown.map(([food, why]) => helpCard(foods[food], why))), shown.length < list.length && button(`See all ${list.length}`, () => { T.ui.careAll = true; T.ui.draw(); }, { kind: 'wide' })),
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
  if (T.ui.care === 'omega') return omegaPage();
  if (list.some(([id]) => id === T.ui.care)) return problemPage(T.ui.care);
  const mine = (id) => conditions.includes(id);
  // What the person has comes first
  const sorted = [...list].sort(([a], [b]) => mine(b) - mine(a));
  return page(band('Health', 'Tap to see which food helps', { phoneBack: () => go('settings') }),
    workRow(p),
    h('div', { class: 'tiles health' }, sorted.map(([id, c]) => h('button', { type: 'button', class: `tile ${mine(id) ? 'on' : ''}`, 'data-care': id, 'aria-label': mine(id) ? `${c.name}, you have this` : c.name, onclick: () => open(id) }, pic(c.icon), h('b', {}, c.short || c.name), mine(id) && tickBox()))),
    !conditions.includes('kidney') && linkRow('walnuts', 'c-mint', 'Food with omega 3', 'Walnuts, chia, flax seeds', () => open('omega')),
    h('p', { class: 'muted small center' }, 'Food helps, but it is not treatment.'));
}

// Picking the food of one meal: the menu on one side, the plate on the other.
// Every food adds its own calories, and only the person changes an amount.
import { bestFor } from './goals.js';
import * as T from './state.js';
import * as S from './store.js';
import { h, howMuch, weighs, icon, button, sheet, stepper, toast, nice, pic, dateText, segment, spoonText, riceStepper, rotiStepper, SPOON_HINT, dishTile, calBar, picStack, twoLines, fly, numberInput, field, askHelper } from './ui.js';
import { NAME } from './helper.js';
import { PARTS, MOST, DINNER_MAX, byHand, optionsFor, fullMenu, tabsOf, CHEAT_TABS, isBread, isRoti, suggestBread, breadSteps, usualBread, needsBread, portionFor, fitsIn, proteinFoods, sandwichKind } from './mealplan.js';
import { allowed, suggestable, oilFor, calories, isRice, SPOONS, cookable, FLOURS, mixName, mixRoti } from './foods.js';
import { JUICE_GOALS } from './juices.js';
import { openAvoid } from './avoid.js';
import { openRoom } from './limit.js';
import { ENOUGH, answered, askNow, openIdeas } from './leftover.js';
import { allJobFoods } from './jobs.js';
import { openRecipe } from './food.js';

const proteinOf = (items, foods) => items.reduce((sum, i) => sum + foods[i.id].protein * i.qty, 0);
// The oil and ghee for the whole meal, like "2 teaspoons oil".
const oilText = (items, foods) => ['oil', 'ghee'].map((kind) => {
  const grams = items.reduce((sum, i) => sum + (oilFor(foods[i.id])?.kind === kind ? foods[i.id].ing[kind] * i.qty : 0), 0);
  return grams ? oilFor({ ing: { [kind]: grams } }).text : '';
}).filter(Boolean);
const isSide = (id, slot) => isBread(id) || (id === 'salad' && ['lunch', 'dinner'].includes(slot));
const inSpoons = () => T.profile().riceIn === 'spoon';
const breadName = (food) => food.name.replace(/^Cooked r/, 'R');
const much = (food, qty) => (isRice(food) && inSpoons() ? spoonText(qty) : isRoti(food) && qty % 1 === 0 ? `${qty} roti` : howMuch(food, qty));

// By hand there is no most of a food: only the calories of the meal decide. Chintu's own plans keep usual portions.
// Two things keep a limit for the health: chia, and the detox drinks with spices.
const MANY = 50;
const healthMost = (food) => (food.id === 'chia' || food.most ? food.most || 1 : 0);
// Minus and plus for any food: roti in pieces, rice in bowls or spoons, the rest in its own steps.
export function amountStepper(food, qty, change, away) {
  const more = { label: breadName(food), away };
  if (isRice(food)) return riceStepper(qty, change, { ...more, spoons: inSpoons(), min: inSpoons() ? 1 / SPOONS : 0.5, max: MANY });
  if (isRoti(food)) return rotiStepper(food, qty, change, { ...more, max: MANY });
  const [min, , step] = isBread(food.id) ? breadSteps(food) : food.id === 'salad' ? [1, 1, 1] : byHand(food);
  const most = healthMost(food);
  return stepper(qty, change, { ...more, min: Math.min(min, qty), max: Math.max(most || MANY, qty), step, onmax: () => toast(most ? `${much(food, most)} in one meal is enough of this for your health` : 'That is the most'), text: (v) => twoLines(much(food, v)) });
}
// Rice in bowls or in spoons, as the person likes to count it.
export const riceIn = (food, redraw) => isRice(food) && h('div', { class: 'under' }, segment([['bowl', 'Bowl'], ['spoon', 'Spoon']], inSpoons() ? 'spoon' : 'bowl', (id) => { T.saveProfile({ riceIn: id }); redraw(); }, `Count ${breadName(food).toLowerCase()} in`), inSpoons() && h('small', {}, SPOON_HINT));

// Junk food and sweets: how to eat them in a good way, and a lighter dish in their place. Nothing for food without such a hint.
export function betterCard(items, foods, who, swap) {
  const list = items.map((i) => foods[i.id]).filter((f) => f?.better);
  if (!list.length) return null;
  const milk = !foods.buttermilk || allowed(foods.buttermilk, who);
  const tips = [...new Set(list.flatMap((f) => f.better.filter((t) => milk || !/chaas|curd|milk|cheese|paneer/i.test(t)).slice(0, list.length > 1 ? 2 : 4)))].slice(0, 4);
  const swaps = list.map((f) => [f, foods[f.swap]]).filter(([f, to]) => to && allowed(to, who) && !(who.dislikes || []).includes(to.id) && to.kcal < f.kcal && !items.some((i) => i.id === to.id));
  return h('section', { class: 'better' }, h('b', {}, icon('leaf', 'fill'), 'Make it even better'), h('ul', {}, tips.map((t) => h('li', {}, icon('check'), t))),
    swaps.map(([f, to]) => h('button', { type: 'button', class: 'better-swap', onclick: () => swap(f.id, to.id) }, pic(to), h('span', { class: 'grow' }, h('b', {}, to.name), h('small', {}, `${nice(f.kcal - to.kcal)} cal less`)), h('span', { class: 'btn small' }, icon('swap'), h('span', {}, 'Swap')))));
}

// A food that is not in the app
function ownFood(slot, done) {
  const f = { type: T.dietPlan().side === 'nonveg' && T.twoSides() ? 'n' : 'v', meals: [slot] };
  sheet('My own food', ({ close }) => [
    field('Name', h('input', { type: 'text', maxlength: '40', oninput: (e) => { f.name = e.target.value.trim(); } })),
    field('Calories in one serving', numberInput(null, (v) => { f.kcal = v; })), field('Protein (g)', numberInput(null, (v) => { f.protein = v; }), 'You can leave this empty.'),
    button('Save', () => {
      if (!f.name || !(f.kcal > 0 && f.kcal <= 3000)) { toast('Add a name and the calories'); return; }
      S.put('myfood', { ...f, protein: Math.min(300, Math.max(0, f.protein || 0)) });
      close(); done();
    }, { kind: 'primary wide tall', icon: 'check' }),
  ]);
}

// A roti of several flours. The person sets the grams of each, the app works out the rest.
function flourMix(done) {
  const mix = { atta: 20, besan: 10 };
  if ((T.profile().allergies || []).includes('gluten')) { delete mix.atta; mix.jowar = 20; }
  let name = '';
  sheet('My own flour mix', ({ redraw, close }) => {
    const total = Object.values(mix).reduce((a, b) => a + b, 0);
    const food = mixRoti(mix, name || undefined);
    return [
      h('section', { class: 'card mix-top' }, pic(food, 'l'), h('div', { class: 'grow' }, h('b', {}, mixName(mix)), h('div', { class: 'mix-facts' }, h('span', {}, h('b', {}, nice(calories(food, 1))), ' cal'), h('span', {}, h('b', {}, `${Math.round(food.protein * 10) / 10} g`), ' protein')), h('small', { class: 'weight' }, weighs(food, 1)))),
      h('section', { class: 'card' }, h('header', {}, h('h2', {}, 'Flour for 1 roti')), h('ul', { class: 'list' }, Object.entries(FLOURS).filter(([k]) => k !== 'atta' || !(T.profile().allergies || []).includes('gluten')).map(([k, label]) => h('li', {}, h('span', { class: 'grow' }, label), stepper(mix[k] || 0, (v) => { mix[k] = v; redraw(); }, { min: 0, max: 40, step: 5, unit: 'g', label }))))),
      field('Name', h('input', { type: 'text', maxlength: '40', value: name, placeholder: mixName(mix), oninput: (e) => { name = e.target.value.trim(); } })),
      h('div', { class: 'foot' }, button('Save this roti', () => {
        if (total < 15 || total > 80) { toast('Take 15 to 80 g of flour for one roti'); return; }
        const id = `myroti:${Date.now()}`;
        S.put('myfood', { name: name || mixName(mix), mix: { ...mix }, type: 'v' }, { id });
        close(); done(id);
      }, { kind: 'primary wide tall', icon: 'check' })),
    ];
  }, { full: true });
}

// The usual portion of a food in this meal. It leaves room for the salad, and beside a dal or sabzi for the usual roti or rice.
const ownCap = (slot, day) => T.capBack(slot, day) - T.loansOf(slot, day).reduce((n, l) => n + l.need, 0);
export function usualFor(slot, day, who = T.planProfile(T.dietPlan().side), foods = T.allFoods()) {
  const cap = ownCap(slot, day);
  const roti = usualBread(slot, who, foods).reduce((n, id) => n + calories(foods[id], suggestBread(foods[id], cap)), 0);
  return (food) => (isBread(food.id) ? suggestBread(food, cap) : food.id === 'salad' ? 1
    : portionFor(food, cap, (['lunch', 'dinner'].includes(slot) ? foods.salad.kcal : 0) + (needsBread(food.id) && slot !== 'snack' ? roti : 0), foods));
}

const YOU = 'For you';
const PROTEIN = 'High protein';
const MINE = 'My food';
// Short names for the menu, so they fit under a small picture
const SHORT = { 'Breakfast dishes': 'Breakfast', 'Paneer, soya and tofu': 'Paneer, soya', 'Khichdi, daliya and pulao': 'Khichdi, pulao', 'Egg, chicken and fish': 'Egg, chicken', 'Milk and dry fruits': 'Milk, nuts', 'Have with it': 'On the side' };

// One meal of one date. What is eaten already stays. Saving is always only saving, on every day: "I ate this" and "Skip" stand on the card.
// Left-over calories of the day that dinner cannot take
const spareAbove = (day, loans) => (T.maxOf('dinner', day) === Infinity || T.capOf('dinner', day) - T.loansOf('dinner', day).reduce((n, l) => n + l.need, 0) + loans.reduce((n, l) => n + l.need, 0) < DINNER_MAX - 1 ? 0 : T.dinnerSpare(day) - T.dinnerExtra(day));
export function openMeal(slot, day = S.today(), done, extra) {
  const past = day < S.today();
  const { side } = T.dietPlan();
  const meal = T.mealOn(slot, day);
  const eaten = meal.rows.filter((r) => r.rec);
  const stops = T.limited(); // on every day, no meal goes above its calories
  const whole = ownCap(slot, day);
  let who = T.planProfile(side);
  let picked = meal.left.filter((r) => r.qty > 0).map(({ id, qty }) => ({ id, qty }));
  const gift = extra || (slot === 'dinner' && T.dinnerLoans(day)); // left-over calories stay on this page until it is saved
  let loans = gift || T.loansOf(slot, day); // calories from other meals, saved together with this one
  let agreed = loans; // what the person said yes to on this page, so the same thing is not asked again
  let tab = YOU;
  let query = '';
  let tabs = [];

  // Lunch and dinner start with a plate of salad.
  if (!meal.rows.length && ['lunch', 'dinner'].includes(slot) && optionsFor(slot, whole, who, T.allFoods()).along.some((f) => f.id === 'salad')) picked.push({ id: 'salad', qty: 1 });

  let saidNo = false; // the left-over calories were asked about on this page already
  let askMore = null; // after Chintu picked the food: what to do with the calories that are left over
  const box = sheet(PARTS[slot].title, ({ close, redraw }) => {
    let foods = T.allFoods();
    const plate = h('div', { class: 'plate-lines' });
    const sum = h('div', { class: 'sum' });
    const foot = h('div', { class: 'foot' });
    const strip = h('div', { class: 'menu-tabs', role: 'tablist' });
    const grid = h('div', { class: 'serves' });
    const line = h('p', { class: 'menu-line' });
    const kcal = (list) => list.reduce((n, i) => n + calories(foods[i.id], i.qty), 0);
    const cap = () => whole + loans.reduce((n, g) => n + g.need, 0);
    const left = () => cap() - meal.eaten - kcal(picked);
    const qtyOf = (id) => picked.find((i) => i.id === id)?.qty || 0;
    const set = (id, qty) => {
      if (!(qty > 0)) picked = picked.filter((i) => i.id !== id);
      else if (qtyOf(id)) picked = picked.map((i) => (i.id === id ? { id, qty } : i));
      else picked.push({ id, qty });
    };
    // Dishes first, then roti or rice, then salad.
    const inOrder = () => [...picked].sort((a, b) => (isSide(a.id, slot) + (a.id === 'salad')) - (isSide(b.id, slot) + (b.id === 'salad')));

    const take = (give) => { loans = T.withLoan(loans, give); agreed = T.withLoan(agreed, { ...give, total: Math.max(give.total, agreed.find((l) => l.slot === give.slot)?.need || 0) }); };
    // Calories that went back come again when the person needs them again. True when that is enough.
    const again = (need) => {
      let now = loans;
      let rest = Math.ceil(need / 10) * 10;
      for (const { slot: from, need: most } of agreed) {
        const more = Math.min(rest, most - (now.find((l) => l.slot === from)?.need || 0));
        const give = more > 0 && T.givers(slot, day, more, now).find((g) => g.slot === from);
        if (give) { now = T.withLoan(now, give); rest -= more; }
      }
      if (rest <= 0) loans = now;
      return rest <= 0;
    };

    // Changes one food. When it does not fit, the person picks how to make room.
    const put = (id, qty, from) => {
      const have = qtyOf(id);
      if (!have && picked.length + eaten.length >= MOST) { toast(`${MOST} foods are enough for one meal`); return; }
      const need = calories(foods[id], qty) - calories(foods[id], have) - left();
      const go = (to) => { set(id, to); show(); if (!have && from) fly(from, foot.querySelector('.plates')); };
      if (!stops || qty <= have || need <= 0 || again(need)) { go(qty); return; }
      show(id); // the old amount stays until the person picks a way
      const open = openRoom({ food: foods[id], qty, have, best: want(foods[id]), left: left(), items: picked.filter((i) => i.id !== id), slot, day, loans }, (way) => {
        way.changes?.forEach((c) => set(c.id, c.to));
        if (way.kind === 'out') set(way.id, 0);
        (way.gives || (way.give ? [way.give] : [])).forEach(take);
        go(way.portion || qty);
      });
      if (!open) toast(`${PARTS[slot].name} is full. Take something away first`);
    };

    // ---------- the plate ----------
    const drawPlate = () => {
      const rest = [...plate.querySelectorAll('.stepper')].map((n) => [n.dataset.of, n.contains(document.activeElement) && [...n.children].indexOf(document.activeElement)]).find(([, at]) => at !== false && at >= 0);
      plate.replaceChildren(...[
        eaten.map((r) => h('div', { class: 'line' }, pic(foods[r.id] || r.data), h('span', { class: 'grow' }, h('b', {}, r.data.name), h('small', {}, `${howMuch(r.data, r.qty)}, ${nice(r.data.kcal)} cal`)), h('span', { class: 'okmark', title: 'Eaten' }, icon('check')))),
        inOrder().map(({ id, qty }) => {
          const food = foods[id];
          const node = amountStepper(food, qty, (v) => put(id, v), () => put(id, 0));
          node.dataset.of = id;
          return h('div', { class: 'line plate-line' }, pic(food), h('span', { class: 'grow' }, h('b', {}, breadName(food)), h('small', {}, `${nice(calories(food, qty))} cal`, h('span', { class: 'weight' }, weighs(food, qty)))), node, riceIn(food, () => show()));
        }),
        !picked.length && !eaten.length && h('div', { class: 'no-plate' }, pic('thali', 'xl'), h('p', {}, past ? 'Tap the food of this day' : 'Tap what you want to eat')),
      ].flat().filter(Boolean));
      if (rest) plate.querySelector(`[data-of="${CSS.escape(rest[0])}"]`)?.children[rest[1]]?.focus({ preventScroll: true });
      const all = [...picked];
      const oil = oilText(all, foods);
      const tips = all.flatMap((i) => (foods[i.id].tip ? [foods[i.id].tip.split(/(?<=\.) /).slice(0, 2).join(' ')] : []));
      sum.replaceChildren(calBar('meal', meal.eaten + kcal(picked), cap(), all.length > 0 && h('p', { class: 'good' }, h('span', {}, icon('bolt', 'fill'), `${Math.round(proteinOf(all, foods))} g protein`), oil.map((t) => h('span', {}, icon('water', 'fill'), t))),
        slot === 'dinner' && spareAbove(day, loans) > 0 && h('p', { class: 'dinner-max' }, `${nice(spareAbove(day, loans))} cal more are left over, but dinner can have ${DINNER_MAX} at most.`),
        loans.length > 0 && h('div', { class: 'given' }, loans.map(({ slot: s, need: n }) => h('span', {}, pic(PARTS[s].icon), `${nice(n)} cal from ${PARTS[s].name.toLowerCase()}`)))));
      foot.replaceChildren(...[tips.map((t) => h('p', { class: 'note heed' }, t)), betterCard(picked, foods, who, (from, to) => { set(from, 0); put(to, want(foods[to])); }), h('button', { type: 'button', class: 'btn primary wide next', disabled: !picked.length && !meal.left.length, onclick: save },
        h('span', { class: 'plates' }, picked.length > 0 && picStack(inOrder().slice(0, 4).map((i) => foods[i.id]))), h('span', {}, 'Save'), h('span', { class: 'on-to' }, icon('check')))].flat().filter(Boolean));
    };
    askMore = () => { const spare = Math.floor(left()); if (gift && loans.length && spare >= ENOUGH) openIdeas(slot, day, () => ({ left: Math.floor(left()), have: [...eaten, ...picked].map((r) => r.id) }), (id, qty) => { set(id, qty); show(); }, null, () => { saidNo = true; }); };
    const save = () => {
      S.together(() => {
        T.lend(day, slot, loans);
        T.saveRows(slot, day, [...eaten, ...inOrder()]);
        T.giveBack(slot, day);
      });
      close();
      done?.();
      if (saidNo) answered(day, 'left'); // it was asked on this page already
      askNow(day);
    };

    // ---------- the menu ----------
    const mark = (food) => T.twoSides() || food.type !== 'v';
    const bread = usualBread(slot, who, foods);
    const want = usualFor(slot, day, who, foods);
    // In a nearly full meal a plus first takes what still fits, when that is at least half. Else it asks.
    const tap = (food, event) => {
      if (qtyOf(food.id)) { put(food.id, 0); return; }
      const full = want(food);
      const fits = stops ? fitsIn(food, full, Math.max(0, left())) : full;
      put(food.id, fits >= full / 2 ? fits : isRoti(food) ? 1 : full, event?.currentTarget?.closest('.serve')?.querySelector('img'));
    };
    const works = new Set(allJobFoods(who, foods).map((f) => f.id));
    const drawn = new Map();
    const tile = (food) => {
      const qty = qtyOf(food.id);
      const amount = qty || want(food);
      const node = dishTile(food, { on: qty > 0, mark: mark(food), look: cookable(food) && (() => openRecipe(food)), small: [`${much(food, amount)}, ${nice(calories(food, amount))} cal`, h('span', { class: 'weight' }, weighs(food, amount))],
        act: (e) => tap(food, e),
        amount: qty > 0 && amountStepper(food, qty, (v) => put(food.id, v), () => put(food.id, 0)) });
      drawn.set(food.id, { food, qty, node });
      return node;
    };
    const menu = () => {
      const list = fullMenu(who, foods, slot);
      const mine = list.filter((f) => f.mine && !isRoti(f) && (slot !== 'snack' || !f.meals || f.meals.includes(slot)));
      const groups = tabsOf(list.filter((f) => !f.mine || isRoti(f)), slot);
      const strong = slot === 'snack' ? [] : proteinFoods(groups.filter(([name]) => !CHEAT_TABS.includes(name)).flatMap(([, l]) => l));
      // First what goes with this meal: juice, laddus and fruits, or roti and rice. Then food that suits the person's work, then from every part of the menu what helps the goal most.
      const start = { breakfast: ['abcjuice', 'palakjuice', 'cucumberjuice'], snack: ['roastedchana', 'sproutschaat', 'makhana', 'guava'] }[slot] || [...bread, 'roti', 'rice'];
      const first = [...new Set(start)].filter((id) => list.some((f) => f.id === id)).slice(0, slot === 'snack' ? 4 : 2).map((id) => foods[id]);
      const rest = groups.filter(([name]) => !['Roti and rice', 'Teas', 'Juices', 'Have with it', 'Raita', ...CHEAT_TABS].includes(name)).map(([name, l]) => [name, l.filter((f) => suggestable(f, who) && !f.treat)]);
      const helps = (l) => { const top = (who.conditions || []).includes('kidney') ? [] : bestFor(who.goal, l); return top.length ? [...top, ...l.filter((f) => !top.includes(f))] : l; };
      const sorted = rest.map(([, l]) => helps(l));
      const best = [0, 1, 2, 3].flatMap((n) => sorted.map((l) => l[n])).filter(Boolean);
      return [[YOU, [...new Set([...first, ...helps(list.filter((f) => works.has(f.id))).slice(0, 4), ...best])].slice(0, 12)], ...(mine.length ? [[MINE, mine]] : []), ...(strong.length ? [[PROTEIN, strong]] : []), ...groups];
    };
    const drawTabs = () => {
      strip.hidden = !!query;
      strip.replaceChildren(...tabs.map(([name, list]) => h('button', { type: 'button', role: 'tab', class: `menu-tab ${name === tab ? 'on' : ''}`, 'aria-selected': String(name === tab), onclick: (e) => { tab = name; drawTabs(); drawMenu(); strip.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } },
        h('span', {}, name === YOU ? pic('⭐') : pic(list[0])), h('b', {}, SHORT[name] || name))));
    };
    const drawMenu = () => {
      drawn.clear();
      const list = query ? T.searchFoods(query, Object.values(foods).filter((f) => allowed(f, who) && !(who.dislikes || []).includes(f.id))).slice(0, 40) : tabs.find(([name]) => name === tab)?.[1] || [];
      // The juices stand under what they are good for, the sandwiches under how they are made, and protein food under who eats it.
      const parts = query ? [] : tab === 'Juices' ? JUICE_GOALS.map(([id, name, art]) => [name, art, (f) => f.good === id])
        : tab === 'Sandwiches' ? ['Not grilled', 'Grilled'].map((name) => [name, foods[name === 'Grilled' ? 'paneertikkasandwich' : 'kachchasandwich'], (f) => sandwichKind(f) === name])
        : tab === PROTEIN && list.some((f) => f.type !== 'v') ? [['Veg', '🌱', (f) => f.type === 'v'], ['Egg, chicken, fish and mutton', '🍗', (f) => f.type !== 'v']] : [];
      grid.replaceChildren(...(parts.length ? parts.flatMap(([name, art, is]) => { const some = list.filter(is); return some.length ? [h('h3', { class: 'serves-head' }, pic(art), name), ...some.map(tile)] : []; }) : list.map(tile)));
      const text = !list.length ? (query ? 'Not found. You can add it as your own food.' : 'Nothing here.') : '';
      line.textContent = text;
      line.hidden = !text;
      flours.hidden = !!query || tab !== 'Roti and rice';
    };
    // Only the dishes that changed are drawn again, so nothing jumps.
    const show = (id) => {
      if (stops && !gift) loans = T.lessLoans(slot, day, loans, left()); // calories that are not needed any more go back
      drawPlate();
      for (const { food, qty, node } of [...drawn.values()]) if (food.id === id || qtyOf(food.id) !== qty || (qty && isRice(food))) node.replaceWith(tile(food));
    };

    const flours = button('My own flour mix', () => flourMix(() => { tab = 'Roti and rice'; fresh(); }), { icon: 'plus', kind: 'wide' });
    const fresh = () => { foods = T.allFoods(); tabs = menu(); if (!tabs.some(([name]) => name === tab)) tab = YOU; drawTabs(); drawMenu(); drawPlate(); };
    const noFood = () => openAvoid({ after: () => { who = T.planProfile(side); picked = picked.filter((i) => !(who.dislikes || []).includes(i.id)); redraw(); } });
    fresh();
    return h('div', { class: 'choose' },
      h('div', { class: 'choose-side' }, sum, plate, foot),
      h('section', { class: 'card choose-menu' }, h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: 'Search food', 'aria-label': 'Search dishes', value: query, oninput: (e) => { query = e.target.value.trim(); drawTabs(); drawMenu(); } })),
        strip, grid, flours, line, h('div', { class: 'menu-end' }, button('Add my own food', () => ownFood(slot, () => { tab = MINE; fresh(); }), { icon: 'plus', kind: 'small' }), button('Food I do not want', noFood, { icon: 'no', kind: 'small' }))));
  }, { full: true, color: 'choosing', hint: `Meal ${T.mealNo(slot)}, ${dateText(day, { weekday: 'long', day: 'numeric', month: 'long' })}`,
    right: askHelper(() => { picked = T.mealIdea(slot, day).filter((i) => !eaten.some((r) => r.id === i.id)); loans = gift || (eaten.length ? T.loansOf(slot, day) : []); box.redraw(); askMore?.(); }, 'small', `${NAME} picks it`) });
}

// What the screens need, worked out from the saved entries.
import * as S from './store.js';
import { dailyPlan, waterGoal, extraBurn, weightAtBmi } from './health.js';
import { FOOD, FOODS, mixRoti, MORNING_DRINKS, FIRST_DRINKS, addUp, scaled, allowed, isNonVeg } from './foods.js';
import { clash } from './care.js';
import { SLOTS, PARTS, nightFood, nightIdeas, buildDay, buildMeal, amountsFor, mealCalories, DINNER_MAX, mealTotal, addFixed, withAlways, lessOf, fitsIn, isBread, isSoya, sourceOf } from './mealplan.js';
import { GEAR, kcalFor } from './exercises.js';
import { addDays, cycleInfo } from './cycle.js';

export const ui = { page: 'today', day: S.today(), moveDay: null };

export const profile = () => S.get('profile');
export const saveProfile = (changes) => S.put('profile', { ...profile(), ...changes }, { id: 'profile', day: S.today() });
// Chintu knows the body, health, moods and period of the person, as long as they do not switch it off.
export const shares = () => profile()?.shareWithAi !== false;
export const weights = () => S.list('weight').map((r) => ({ day: r.day, kg: r.data.kg }));
// After "Clear" there is no weight until the person writes one. The sums then use a healthy weight for the height.
export const hasWeight = () => weights().length > 0 || !!profile()?.startWeight;
export const weightNow = () => { const p = profile(); return weights().at(-1)?.kg ?? p?.startWeight ?? (p ? Math.round(weightAtBmi(21.5, p.height)) : undefined); };
export const saveWeight = (kg, day = S.today()) => S.together(() => {
  const p = profile();
  if (p && !hasWeight()) saveProfile({ startWeight: kg }); // Progress starts again from here
  return S.put('weight', { kg }, { id: `weight:${day}`, day });
});
// Takes every saved weight away, here, on the other devices and online. Everything else stays.
export const clearWeight = () => S.together(() => {
  S.list('weight').forEach((r) => S.remove(r.id));
  if (profile()) saveProfile({ startWeight: null, tdeeShift: 0 });
});
const mayHave = (p) => (id) => allowed(FOOD[id], p) && !(p.dislikes || []).includes(id) && !clash(id, p.conditions);
export function plan() {
  const p = profile();
  const now = dailyPlan(hasWeight() ? p : { ...p, goalWeight: null, pace: Math.min(p.pace || 0.5, 0.5) }, weightNow());
  return { ...now, night: nightFood(now.target, mayHave(p)) };
}
// What the person should know about the plan, doctor's advice first
export const warnings = () => { const now = plan(); return [...now.doctor, ...now.notes]; };
export const nonVegOk = () => ['nonveg', 'egg'].includes(profile().diet);
// Meat and fish are kept apart from veg food. Someone who only adds egg has one list.
export const twoSides = () => profile().diet === 'nonveg';

export const eaten = (day) => S.list('food', day);
export const eatenTotal = (day) => addUp(eaten(day).map((r) => r.data));
export const water = (day) => S.list('water', day).reduce((sum, r) => sum + r.data.ml, 0);
// Calories still free in a meal, after what is eaten and planned. Every meal has a fixed amount. When too much was eaten in one meal, the others keep theirs.
// People who should not be stopped from eating have no limit.
export const FULL = 15; // fewer calories than this left counts as full
export const limited = () => !profile().conditions.some((c) => ['eating', 'pregnant', 'breastfeeding'].includes(c));
export function room(meal, day = S.today()) {
  if (!limited() || meal === 'morning') return { left: Infinity, max: Infinity };
  const now = dayPlan(day);
  const max = mealCalories(meal, now);
  return { left: Math.max(0, max - mealOn(meal, day).kcal), max };
}
// Period: what is marked, and how the person says it comes. Nothing of this is sent anywhere.
export const cycleNow = (day = S.today(), pattern = profile().cyclePattern) => cycleInfo(S.list('pday').map((r) => r.day), day, pattern, S.get('periodover')?.start);
export const goalWater = () => waterGoal(profile());
export const workouts = (day) => S.list('workout', day);
export const exerciseBurn = (day) => workouts(day).reduce((sum, r) => sum + (r.data.kcal || 0), 0);
// What the planned exercise burns on an average day of the week.
export const planBurn = () => Math.round(weekDays().flatMap((d) => planOn(d).list).reduce((sum, i) => sum + kcalFor(i, weightNow()), 0) / 7);
// One day in numbers: eaten, burned in exercise, what the whole body used, and the difference.
export function dayBalance(day) {
  const p = profile();
  const eatenKcal = eatenTotal(day).kcal;
  const exercise = exerciseBurn(day);
  const used = plan().tdee + extraBurn(p, weightNow(), exercise);
  return { day, eaten: eatenKcal, exercise, used: Math.round(used), gap: Math.round(used - eatenKcal), full: eatenKcal >= 600 };
}
export const lastDays = (n, end = S.today()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));

// What a meal has from the other meals of its day, like [{ slot: 'dinner', need: 40 }].
export function loansOf(to, day) {
  const shift = shiftOn(day);
  let rest = Math.max(0, shift[to] || 0);
  return [...Object.keys(SLOTS).reverse(), 'bed'].flatMap((slot) => { const need = Math.min(rest, Math.max(0, -(shift[slot] || 0))); rest -= need; return need ? [{ slot, need }] : []; });
}
const loanFrom = (loans, slot) => loans.find((l) => l.slot === slot)?.need || 0;
// One more way in the list of loans. Every meal is there once.
export const withLoan = (loans, { slot, total, change }) => [...loans.filter((l) => l.slot !== slot), { slot, need: total, ...(change && { change }) }];
// Sets what a meal has from the others. `change` is a planned food there that gets smaller.
export function lend(day, to, loans) {
  const now = loansOf(to, day);
  if (loans.length === now.length && loans.every((l) => !l.change && loanFrom(now, l.slot) === l.need)) return;
  S.together(() => {
    const real = both(day);
    const shift = { ...real.shift };
    // What a skipped meal gave is written down as it really counts, else a limit would take the same calories twice.
    const skips = skipsOn(day);
    if (Object.entries(real.moves).some(([from, to]) => Object.entries(to).some(([slot, n]) => n !== skips.moved[from][slot]))) S.put('skip', { ...skips, moved: { ...skips.moved, ...real.moves } }, { id: `skip:${day}`, day });
    const move = (slot, need) => { shift[slot] = (shift[slot] || 0) - need; shift[to] = (shift[to] || 0) + need; };
    now.forEach((l) => move(l.slot, -l.need));
    loans.forEach((l) => move(l.slot, l.need));
    for (const { slot, change } of loans) if (change) { const { rows, ai } = mealOn(slot, day); saveRows(slot, day, rows.map((r) => (!r.rec && r.id === change.id ? { ...r, qty: change.to } : r)), ai); }
    putDay(day, { ...S.get(`foodday:${day}`), shift: Object.fromEntries(Object.entries(shift).filter(([, n]) => n)) });
  });
}
export const takeFrom = (day, to, give) => lend(day, to, withLoan(loansOf(to, day), give));
// `free` calories of a meal are not needed. They go back to the meals they came from, in steps of 10.
export function lessLoans(to, day, loans, free) {
  let rest = Number.isFinite(free) ? Math.floor((free + 0.5) / 10) * 10 : Infinity;
  let left = [...loans];
  for (const { slot, need, change } of [...loans].reverse()) {
    const back = Math.min(need, Math.max(0, rest));
    if (!back) break;
    rest -= back;
    const others = left.filter((l) => l.slot !== slot);
    const again = change && back < need && givers(to, day, need - back, others).find((g) => g.slot === slot);
    left = back === need ? others : left.map((l) => (l.slot !== slot ? l : again ? withLoan([], again)[0] : { ...l, need: need - back }));
  }
  return left;
}
export function giveBack(slot, day) {
  const loans = slot === 'morning' ? [] : loansOf(slot, day);
  if (!loans.length) return;
  const { rows, kcal } = mealOn(slot, day);
  lend(day, slot, lessLoans(slot, day, loans, rows.length ? capOf(slot, day) - kcal : Infinity));
}
// The same for every meal of the days that still come
export const giveBackAll = () => S.together(() => S.list('foodday').filter((r) => r.day >= S.today() && Object.values(r.data.shift || {}).some((n) => n)).forEach(({ day }) => [...Object.keys(SLOTS), 'bed'].forEach((slot) => giveBack(slot, day))));
// The other meals of a day that can give `need` calories, best first: what stayed over after eating, then the meals that still come.
// On this same day a meal before this one may be over already, so it only gives what stayed over. For a coming day every meal can give.
// A meal nobody planned yet keeps at least 6 of its 10 parts. In a planned meal one food gets smaller.
// `loans` is what this meal has from others already. `total` is that and `need` together.
export function givers(to, day, need, loans = loansOf(to, day), max = maxOf(to, day)) {
  const order = Object.keys(SLOTS);
  const at = order.indexOf(to);
  const saved = loansOf(to, day);
  const sumOf = (list) => list.reduce((n, l) => n + l.need, 0);
  if (capOf(to, day) - sumOf(saved) + sumOf(loans) + need > max + 0.5) return [];
  const before = [...(at < 0 ? order : order.slice(0, at))].reverse();
  return [...(at < 0 ? [] : order.slice(at + 1)), ...before].map((slot) => {
    const meal = mealOn(slot, day);
    const own = capOf(slot, day) + loanFrom(saved, slot);
    const total = loanFrom(loans, slot) + need;
    const way = { slot, need, total, from: own - total + need, to: own - total };
    const free = own - meal.kcal;
    if (meal.skipped) return free >= total ? { ...way, over: true } : null;
    if (day <= S.today() && before.includes(slot)) return meal.rows.length && free >= total ? { ...way, over: true } : null;
    if (meal.rows.length) {
      if (free >= total) return { ...way, over: !meal.left.length };
      const change = lessOf(meal.left, total - Math.max(0, free), allFoods())[0];
      return change ? { ...way, change } : null;
    }
    return own - total >= mealCalories(slot, plan()) * 0.6 ? way : null;
  }).filter(Boolean).sort((a, b) => (b.over || 0) - (a.over || 0));
}

// 0 is Monday
export const weekday = (day = S.today()) => (new Date(`${day}T12:00:00`).getDay() + 6) % 7;
export const weekDays = (day = S.today()) => { const monday = addDays(day, -weekday(day)); return Array.from({ length: 7 }, (_, i) => addDays(monday, i)); };

// The app's foods and the person's own foods together
export function allFoods() {
  const own = Object.fromEntries(S.list('myfood').map((r) => [r.id, { id: r.id, icon: '🍽️', tags: [], flags: [], unit: 'serving', grams: 0, mine: true, carbs: 0, fat: 0, fibre: 0, ...r.data, ...(r.data.mix && mixRoti(r.data.mix, r.data.name)) }]));
  return { ...FOOD, ...own };
}

// Foods this person may see. The veg and non-veg lists are always apart.
export function visibleFoods(side) {
  const p = profile();
  return [...Object.values(allFoods()).filter((f) => f.mine), ...FOODS].filter((f) => allowed(f, p) && (side === 'nonveg' ? isNonVeg(f) : !isNonVeg(f)));
}

const words = (text) => text.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
const OTHER_NAMES = {
  kela: 'banana', kele: 'banana', kacha: 'raw', kachcha: 'raw', kaccha: 'raw', ananas: 'pineapple', chiku: 'chikoo', sapota: 'chikoo', sharifa: 'sitaphal', sitafal: 'sitaphal', lychee: 'litchi', kaju: 'cashews', cashew: 'cashews', pistachio: 'pista', fig: 'anjeer', kharbooja: 'kharbuja', tarbuj: 'watermelon', tarbooj: 'watermelon', maggi: 'noodles', maggie: 'noodles', chowmin: 'chowmein', coke: 'cola', pepsi: 'cola', drumsticks: 'drumstick', lotus: 'kakdi', radish: 'mooli', jimmikand: 'jimikand', yam: 'suran', paniyaram: 'appe', appam: 'appam', macroni: 'macaroni', sandwitch: 'sandwich', pizzza: 'pizza', pickle: 'achar', tikkis: 'tikki', momo: 'momos', bhatura: 'bhature', bhuta: 'bhutta',
  anar: 'pomegranate', angoor: 'grapes', nashpati: 'pear', chukandar: 'beetroot', shake: 'smoothie', milkshake: 'smoothie', makka: 'makki', bael: 'bel', vermicelli: 'seviyan', sevai: 'seviyan',
  chapati: 'roti', phulka: 'roti', chawal: 'rice', dahi: 'curd', yogurt: 'curd', anda: 'egg', ande: 'egg', murgh: 'chicken', machli: 'fish', doodh: 'milk', seb: 'apple', cheela: 'chilla', chickpea: 'chole', nutri: 'soya', soyabean: 'soya', tea: 'chai',
  okra: 'bhindi', brinjal: 'baingan', eggplant: 'baingan', cabbage: 'patta', cauliflower: 'gobi', cinnamon: 'dalchini', cumin: 'jeera', fennel: 'saunf', coriander: 'dhania', fenugreek: 'methi', ginger: 'adrak', nimbu: 'lemon', dalia: 'daliya', dalya: 'daliya', saute: 'sauteed', sauted: 'sauteed', chunk: 'chunks', gobhi: 'gobi', aalu: 'aloo', potato: 'aloo', sabji: 'sabzi', subzi: 'sabzi', spinach: 'palak', khichadi: 'khichdi', khichri: 'khichdi', buttermilk: 'chaas', panner: 'paneer', dahl: 'dal', daal: 'dal', chana: 'chana', peanut: 'peanuts', almond: 'almonds', badam: 'almonds', mungfali: 'peanuts', bread: 'bread', papita: 'papaya', amrud: 'guava', santra: 'orange', akhrot: 'walnuts', walnut: 'walnuts', flax: 'alsi', flaxseed: 'alsi', sabja: 'chia', kishmish: 'kishmish', raisins: 'kishmish', turai: 'tori', turi: 'tori', pumpkin: 'kaddu', jackfruit: 'kathal', carrot: 'gajar', sesame: 'til', turmeric: 'haldi', shakarkand: 'shakarkandi', masur: 'masoor', aam: 'mango', prawns: 'prawn', parantha: 'paratha', eggs: 'egg', rotis: 'roti', bananas: 'banana', idlis: 'idli', dosas: 'dosa', apples: 'apple',
};
const FIRST = { roti: 'roti', dal: 'toordal', egg: 'boiledegg', chicken: 'chickencurry', fish: 'fishcurry', paneer: 'paneerbhurji', rice: 'rice', chai: 'chai', milk: 'milk', curd: 'curd', soya: 'soyacurry', sabzi: 'mixsabzi', paratha: 'paratha', bread: 'bread', khichdi: 'khichdi', salad: 'salad', coffee: 'coffee', dosa: 'dosa', poha: 'pohabowl', sandwich: 'vegsandwich', chilla: 'besanchilla', pizza: 'pizza', burger: 'burgerveg', biryani: 'vegbiryani', chana: 'chole', mutton: 'muttoncurry', prawn: 'prawnmasala', oats: 'oatsmasala', raita: 'raita', palak: 'palaksabzi', momos: 'momosveg', noodles: 'hakkanoodles', pasta: 'pastared', banana: 'banana' };

// The word stands only inside another word of the name, like "khana" in "makhana".
export const insideOnly = (word, food) => { const w = OTHER_NAMES[word] || word; const name = words(food.name).map((n) => OTHER_NAMES[n] || n); return !name.some((n) => n.startsWith(w) || (w.startsWith(n) && n.length > 3)); };
export function searchFoods(text, foods) {
  if (/\bdetox/i.test(text)) return foods.filter((food) => MORNING_DRINKS.includes(food.id));
  const asked = words(text).map((w) => OTHER_NAMES[w] || w);
  if (!asked.length) return foods;
  const usual = asked.length === 1 ? FIRST[asked[0]] : null;
  return foods.map((food) => {
    const name = words(food.name).map((w) => OTHER_NAMES[w] || w);
    let score = food.id === usual ? 5 : 0;
    for (const a of asked) {
      const best = Math.max(0, ...name.map((n) => (n === a ? 3 : n.startsWith(a) && a.length > 1 ? 2 : a.startsWith(n) && n.length > 3 ? 1.5 : a.length > 3 && n.includes(a) ? 1 : 0)));
      if (!best) return null;
      score += best;
    }
    return { food, score: score - name.length * 0.1 };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.food);
}

export function logFood(food, qty, meal, day = S.today()) {
  return S.put('food', { meal, food: food.id, name: food.name, icon: food.icon, type: food.type, unit: food.unit, grams: food.grams, qty, ...scaled(food, qty) }, { day });
}
export const logWater = (ml, day = S.today()) => S.put('water', { ml }, { day });

// Someone who eats non-veg says if a plan has veg food only.
export function dietPlan() {
  const saved = S.get('dietplan');
  const { diet } = profile();
  return { diet, side: !nonVegOk() || (diet === 'nonveg' && saved?.diet === diet && saved.side === 'veg') ? 'veg' : 'nonveg' };
}
export const saveSide = (side) => S.put('dietplan', { diet: profile().diet, side }, { id: 'dietplan' });
export const planProfile = (side) => (nonVegOk() && side === 'veg' ? { ...profile(), diet: 'veg' } : profile());

// Calories the person moved from one meal to another on one date, like { lunch: 40, dinner: -40 }. Together they are always 0.
const savedShift = (day) => S.get(`foodday:${day}`)?.shift ?? S.get(`foodweek:${weekday(day)}`)?.shift ?? {};
// Calories of a skipped meal that go to later meals of the same day: { lunch: { snack: 100, dinner: 290 } }. They count only as long as the meal is skipped.
const movesOn = (day) => Object.entries(skipsOn(day).moved || {}).filter(([slot]) => isSkipped(slot, day));
const both = (day) => {
  const shift = { ...savedShift(day) };
  const moves = Object.fromEntries(movesOn(day).map(([from, to]) => [from, { ...to }]));
  if (!Object.keys(moves).length && !Object.values(shift).some((n) => n < 0)) return { shift, moves };
  const now = plan();
  const all = [...Object.keys(SLOTS), 'bed'];
  const got = (slot) => Object.values(moves).reduce((n, to) => n + (to[slot] || 0), 0);
  const gave = (slot) => Object.values(moves[slot] || {}).reduce((a, b) => a + b, 0);
  const has = (slot) => mealCalories(slot, now) + (shift[slot] || 0) + got(slot) - gave(slot);
  // Dinner never has more than its limit. What was moved there above it goes back.
  let high = has('dinner') - maxOf('dinner', day);
  if (high > 0.01) {
    for (const to of Object.values(moves)) if (to.dinner) { const less = Math.min(high, to.dinner); to.dinner -= less; high -= less; }
    for (const from of all) { const less = Math.max(0, Math.min(high, shift.dinner || 0, -(shift[from] || 0))); if (less) { shift.dinner -= less; shift[from] += less; high -= less; } }
  }
  // After the target went down, a meal may have given more than it has now. No meal goes below 0, and the meals that got calories get less, so the day stays whole.
  for (let pass = 0; pass < 6 && all.some((slot) => has(slot) < -0.01); pass++) for (const slot of all) {
    let miss = -has(slot);
    if (miss <= 0) continue;
    for (const to of Object.keys(moves[slot] || {}).reverse()) { const less = Math.min(miss, moves[slot][to]); moves[slot][to] -= less; miss -= less; }
    if (miss > 0 && shift[slot] < 0) for (const to of all) { const less = Math.max(0, Math.min(miss, -shift[slot], shift[to] || 0)); if (less) { shift[to] -= less; shift[slot] += less; miss -= less; } }
  }
  return { shift, moves };
};
export const shiftOn = (day) => both(day).shift;
const movesNow = (day) => Object.entries(both(day).moves);
const addMoves = (moves) => { const out = {}; for (const [from, to] of moves) for (const [slot, n] of Object.entries(to)) { out[from] = (out[from] || 0) - n; out[slot] = (out[slot] || 0) + n; } return out; };
export const dayPlan = (day) => { const { shift, moves } = both(day); for (const [slot, n] of Object.entries(addMoves(Object.entries(moves)))) shift[slot] = (shift[slot] || 0) + n;
  // A detox water with calories, like coconut water, is part of the day too: lunch has that much less.
  const now = plan();
  let drink = drinkKcal(day);
  if (limited()) for (const slot of ['lunch', 'snack', 'breakfast', 'dinner']) { const less = Math.max(0, Math.min(drink, mealCalories(slot, { ...now, shift }))); if (less) { shift[slot] = (shift[slot] || 0) - less; drink -= less; } }
  return { ...now, shift }; };
export const drinkKcal = (day) => { const { kcal } = mealOn('morning', day); return kcal > 10 ? kcal : 0; };
// What a skipped meal leaves free, and the later meals that can take it
export const freeOf = (slot, day = S.today()) => (SLOTS[slot] && limited() && day >= S.today() && isSkipped(slot, day) ? Math.round(capOf(slot, day)) : 0);
export const takers = (slot, day = S.today()) => { const order = Object.keys(SLOTS); return order.slice(order.indexOf(slot) + 1).filter((s) => !eatenIn(s, day).length && !isSkipped(s, day) && maxOf(s, day) - capOf(s, day) >= FULL); };
// The most calories a meal can have, also with calories from other meals
export const maxOf = (slot, day) => (slot === 'dinner' && limited() && !isCheat(slot, day) ? DINNER_MAX : Infinity);
// Divides calories over some meals, bigger meals get more. In steps of 10, together exactly the same.
export function divide(kcal, slots, day = S.today()) {
  const all = slots.reduce((n, s) => n + SLOTS[s].share, 0);
  const out = Object.fromEntries(slots.map((s) => [s, Math.round((kcal * SLOTS[s].share) / all / 10) * 10]));
  if (slots.length) out[slots.at(-1)] += kcal - Object.values(out).reduce((a, b) => a + b, 0);
  // Dinner takes only what it has place for. The others get the rest, and alone it stays free.
  const high = (out.dinner || 0) - (maxOf('dinner', day) - capOf('dinner', day));
  if (high > 0) { out.dinner -= high; const rest = slots.filter((s) => s !== 'dinner'); if (rest.length) out[rest.at(-1)] += high; }
  return out;
}
export function moveFree(slot, day, slots) {
  const free = freeOf(slot, day);
  if (!free || !slots.length) return;
  const now = skipsOn(day);
  S.put('skip', { ...now, moved: { ...now.moved, [slot]: Object.entries(divide(free, slots, day)).reduce((all, [to, n]) => ({ ...all, [to]: (all[to] || 0) + n }), { ...now.moved?.[slot] }) } }, { id: `skip:${day}`, day });
}
// Which skipped meals gave calories to this one: [['lunch', 290]]
export const gotFrom = (slot, day) => movesNow(day).filter(([, to]) => to[slot] > 0).map(([from, to]) => [from, to[slot]]);
export const capOf = (slot, day = S.today()) => mealCalories(slot, dayPlan(day));
// Calories nobody planned, once breakfast, lunch, snack and dinner are all chosen or skipped. An empty meal before bed keeps its own.
export function leftOver(day = S.today()) {
  if (!limited() || day < S.today()) return 0;
  const { meals, total } = dayFood(day);
  const open = (slot) => !meals[slot].rows.length && !isSkipped(slot, day);
  if (Object.keys(SLOTS).some(open) || [...Object.keys(SLOTS), 'bed'].some((slot) => meals[slot].kcal > capOf(slot, day) + 1)) return 0;
  return Math.max(0, Math.round(plan().target - total.kcal - (open('bed') ? capOf('bed', day) : 0)));
}
// The meals that can still take them
export const leftPlaces = (day = S.today()) => ['dinner', 'breakfast', 'lunch', 'snack'].filter((slot) => { const meal = mealOn(slot, day); return !meal.skipped && meal.left.length > 0; });
// Dinner is the last meal, so it always gets what stayed over in breakfast, lunch and snack. A skipped meal is asked for apart, and food before bed never gets anything.
// What was eaten too much somewhere is counted against it. Gives the loans dinner would have, nothing is saved here.
export function dinnerLoans(day = S.today()) {
  const now = loansOf('dinner', day);
  if (!limited() || day < S.today() || isSkipped('dinner', day)) return now;
  const free = Object.fromEntries(['snack', 'lunch', 'breakfast'].filter((slot) => mealOn(slot, day).rows.length).map((slot) => [slot, Math.floor(capOf(slot, day) - mealOn(slot, day).kcal + 0.01)]));
  let want = Math.min(maxOf('dinner', day) - capOf('dinner', day), Object.values(free).reduce((a, b) => a + b, 0) - Math.max(0, mealOn('bed', day).kcal - capOf('bed', day)));
  return Object.entries(free).reduce((loans, [slot, n]) => {
    const need = Math.floor(Math.min(want, n));
    if (need <= 0) return loans;
    want -= need;
    return withLoan(loans, { slot, total: loanFrom(loans, slot) + need });
  }, now);
}
// All that stayed over in the meals before dinner, also what is too much for it
export const dinnerSpare = (day) => (!limited() || day < S.today() ? 0 : Math.max(0, Math.floor(['breakfast', 'lunch', 'snack'].filter((slot) => mealOn(slot, day).rows.length).reduce((n, slot) => n + capOf(slot, day) - mealOn(slot, day).kcal, 0) - Math.max(0, mealOn('bed', day).kcal - capOf('bed', day)))));
export const dinnerExtra = (day) => [dinnerLoans(day), loansOf('dinner', day)].map((list) => list.reduce((n, l) => n + l.need, 0)).reduce((a, b) => a - b);
// What is still free in a dinner that is chosen or eaten, also when another meal of the day is still empty.
// Its own calories and what stayed over before it, up to its limit. What was too much somewhere is taken off.
export function dinnerLeft(day = S.today()) {
  const meal = mealOn('dinner', day);
  if (!limited() || day < S.today() || meal.skipped || !meal.rows.length || isCheat('dinner', day)) return 0;
  const before = ['breakfast', 'lunch', 'snack'].filter((slot) => mealOn(slot, day).rows.length).reduce((n, slot) => n + capOf(slot, day) - mealOn(slot, day).kcal, 0) - Math.max(0, mealOn('bed', day).kcal - capOf('bed', day));
  return Math.max(0, Math.floor(Math.min(maxOf('dinner', day), capOf('dinner', day) + before) - meal.kcal + 0.01));
}
// How many of the left-over calories a meal can take
export const takesLeft = (slot, day = S.today()) => Math.min(leftOver(day), Math.round(maxOf(slot, day) - mealOn(slot, day).kcal));
// What `to` has from the other meals when it gets everything that is left over. Nothing is saved here.
export function leftLoans(to, day = S.today()) {
  const freeIn = (slot) => capOf(slot, day) - mealOn(slot, day).kcal;
  const giving = Object.keys(SLOTS).filter((slot) => slot !== to).reverse();
  if (mealOn('bed', day).rows.length || isSkipped('bed', day)) giving.push('bed'); // small and planned already, so its rest is free
  let want = Math.round(Math.min(leftOver(day) - freeIn(to), maxOf(to, day) - capOf(to, day)));
  return giving.reduce((loans, slot) => {
    const need = Math.min(want, Math.floor(freeIn(slot) + 0.01));
    if (need <= 0) return loans;
    want -= need;
    return withLoan(loans, { slot, total: loanFrom(loans, slot) + need });
  }, loansOf(to, day));
}
// How many calories a planned meal is over, for example after the target went down. The app never makes it smaller by itself, it says so and asks.
export function overOf(slot, day = S.today()) {
  if (slot === 'morning' || !limited() || day < S.today()) return 0;
  const over = Math.round(mealOn(slot, day).kcal - capOf(slot, day));
  return over >= FULL ? over : 0;
}
// The food of one date: what the person picked, or asked the helper to pick, for that date, else the food they repeat every week.
// Nothing is there by itself, only a food they fixed on the Health page. Every food can be ticked as eaten.
// Detox water has its own place before breakfast. Older plans kept it inside breakfast, so it is taken out of there here.
const isDrink = (id) => MORNING_DRINKS.includes(id);
// The number of a meal in the day: detox water is meal 1, when the person may drink one.
export const mealNo = (slot) => Object.keys(PARTS).filter((s) => s !== 'morning' || drinksFor().length).indexOf(slot) + 1;
export const placeOf = ({ meal, food }) => (meal === 'breakfast' && isDrink(food) ? 'morning' : meal);
function parts(data) {
  const drinks = data?.breakfast?.filter((i) => isDrink(i.id));
  if (!drinks?.length) return data;
  const own = data.morning || [];
  return { ...data, breakfast: data.breakfast.filter((i) => !isDrink(i.id)), morning: [...own, ...drinks.filter((d) => d.eaten || !own.some((i) => i.id === d.id))] };
}
const eatenIn = (slot, day) => eaten(day).filter((r) => placeOf(r.data) === slot);
// Foods the person wants on fixed days, for example milk with walnuts every night: { id, qty, slot, days }.
const fixedOn = (slot, day) => fixedFoods(dietPlan().side).filter((x) => x.slot === slot && x.days.includes(weekday(day))).map(({ id, qty }) => ({ id, qty }));
// What the person skipped on a day: { lunch: true, workout: true }. Eating or doing it after all counts more.
export const skipsOn = (day) => S.get(`skip:${day}`) || {};
export const isSkipped = (what, day = S.today()) => !!skipsOn(day)[what] && !(what === 'workout' ? workouts(day).some((r) => r.data.plan) : eatenIn(what, day).length);
// Meals and the whole workout. A skipped part of a workout has its own key there, see dayparts.js.
export const skippedOn = (day = S.today()) => Object.keys(skipsOn(day)).filter((what) => (SLOTS[what] || PARTS[what] || what === 'workout') && isSkipped(what, day));
// What a meal can have when it is not skipped any more. Calories it gave to a meal that is eaten already stay there.
const usedUp = (slot, day) => (!isSkipped(slot, day) || !limited() ? [] : Object.entries(both(day).moves[slot] || {}).map(([to, n]) => [to, eatenIn(to, day).length ? Math.max(0, Math.min(n, mealOn(to, day).kcal - capOf(to, day) + n)) : 0]).filter(([, n]) => n > 0));
export const capBack = (slot, day = S.today()) => capOf(slot, day) + (isSkipped(slot, day) ? Object.values(both(day).moves[slot] || {}).reduce((a, b) => a + b, 0) - usedUp(slot, day).reduce((n, [, x]) => n + x, 0) : 0);
export const skip = (what, day = S.today(), on = true) => {
  const used = on ? [] : usedUp(what, day);
  if (used.length) {
    const shift = { ...shiftOn(day) };
    for (const [to, n] of used) { shift[to] = (shift[to] || 0) + n; shift[what] = (shift[what] || 0) - n; }
    putDay(day, { ...S.get(`foodday:${day}`), shift });
  }
  const { [what]: _, moved = {}, ...rest } = skipsOn(day);
  // What this meal gave goes back. A later skipped meal that passed it on has to be asked again.
  const { [what]: gave = {}, ...others } = moved;
  const left = Object.fromEntries(Object.entries(others).filter(([slot]) => !(slot in gave)));
  S.put('skip', { ...rest, ...(Object.keys(left).length && { moved: left }), ...(on && { [what]: Date.now() }) }, { id: `skip:${day}`, day });
};
// The food of a meal as it was planned, also when it was skipped
export const plannedOn = (slot, day) => { const m = mealOn(slot, day); return m.planned || m.rows; };
// `by` says who filled the meal: 'day' for this date, 'week' for food that comes every week, 'none' when nobody did. `ai` is true when the helper picked it.
export function mealOn(slot, day = S.today()) {
  const records = eatenIn(slot, day);
  const foods = allFoods();
  const who = planProfile(dietPlan().side);
  const saved = parts(S.get(`foodday:${day}`));
  let by = 'day';
  let items = saved?.[slot];
  if (!items && (records.length || day < weekDays()[0])) items = [];
  if (!items) { by = 'week'; items = parts(S.get(`foodweek:${weekday(day)}`))?.[slot]; }
  if (!items) { by = 'none'; items = fixedOn(slot, day); }
  const rows = items.map((i) => ({ id: i.id, qty: i.qty, rec: records.find((r) => r.id === i.eaten) })).filter((r) => r.rec || (foods[r.id] && allowed(foods[r.id], who)));
  rows.push(...records.filter((r) => !rows.some((x) => x.rec === r)).map((rec) => ({ id: rec.data.food, rec })));
  for (const row of rows) { row.data = row.rec ? row.rec.data : { ...foods[row.id], ...scaled(foods[row.id], row.qty) }; if (row.rec) row.qty = row.rec.data.qty; }
  const sum = (list) => addUp(list.map((r) => r.data)).kcal;
  // A skipped meal keeps its plan, but nothing of it counts and nothing is open any more.
  if (rows.length && isSkipped(slot, day)) return { rows: [], by, ai: false, kcal: 0, eaten: 0, left: [], skipped: true, planned: rows };
  return { rows, by, ai: by === 'day' && !!saved?.ai?.includes(slot) && rows.length > 0, kcal: sum(rows), eaten: sum(rows.filter((r) => r.rec)), left: rows.filter((r) => !r.rec) };
}
export function dayFood(day) {
  const meals = Object.fromEntries(Object.keys(PARTS).map((slot) => [slot, mealOn(slot, day)]));
  const rows = Object.values(meals).flatMap((m) => m.rows);
  return { meals, rows, eaten: addUp(rows.filter((r) => r.rec).map((r) => r.data)), total: addUp(rows.map((r) => r.data)) };
}
const putDay = (day, data) => S.put('foodday', data, { id: `foodday:${day}`, day });
const withAi = ({ ai = [], ...data }, slots, byAi) => { const list = [...ai.filter((s) => !slots.includes(s)), ...(byAi ? slots : [])]; return { ...data, ...(list.length && { ai: list }) }; };
export function saveRows(slot, day, rows, byAi = false) {
  const items = rows.filter((r) => r.rec || r.qty > 0).map(({ id, qty, rec }) => ({ id, qty, ...(rec && { eaten: rec.id }) }));
  S.together(() => {
    if (items.some((i) => !i.eaten) && isSkipped(slot, day)) skip(slot, day, false); // new food was chosen for it
    putDay(day, withAi({ ...parts(S.get(`foodday:${day}`)), [slot]: items }, [slot], byAi));
  });
}
// One detox water before breakfast on these dates. It takes the place of one that is not drunk yet. Gives back an undo.
export function addDrink(id, dates) {
  const undo = foodUndo();
  S.together(() => dates.forEach((day) => saveRows('morning', day, [...mealOn('morning', day).rows.filter((r) => r.rec), { id, qty: 1 }])));
  return undo;
}
// Small things before bed that fit this person, and one of them for these dates.
export const forNight = () => nightIdeas(plan(), mayHave(profile()));
export const addNight = (items, dates) => S.together(() => dates.forEach((day) => saveRows('bed', day, [...mealOn('bed', day).rows.filter((r) => r.rec), ...items])));
// Marks one food of a meal as eaten, or takes the mark away. The food stays in its place.
export function tick(slot, day, index) {
  const { rows, ai } = mealOn(slot, day);
  const row = rows[index];
  const { rec } = row;
  row.rec = rec ? null : logFood(allFoods()[row.id], row.qty, slot, day);
  saveRows(slot, day, rows, ai);
  if (rec) S.remove(rec.id);
}
export function tickAll(slot, day) {
  const { rows, ai } = mealOn(slot, day);
  for (const row of rows) row.rec ||= logFood(allFoods()[row.id], row.qty, slot, day);
  saveRows(slot, day, rows, ai);
}
export const untickAll = (slot, day) => S.together(() => { const { rows } = mealOn(slot, day); saveRows(slot, day, rows.map(({ id, qty }) => ({ id, qty }))); rows.forEach((r) => r.rec && S.remove(r.rec.id)); });
export function removeRow(slot, day, index) {
  const rows = plannedOn(slot, day);
  const [row] = rows.splice(index, 1);
  const skipped = isSkipped(slot, day);
  S.together(() => { saveRows(slot, day, rows); if (skipped) skip(slot, day); if (row.rec) S.remove(row.rec.id); giveBack(slot, day); });
}
export function changeRow(slot, day, index, qty) {
  const { rows } = mealOn(slot, day);
  const row = rows[index];
  if (!(qty > 0)) { removeRow(slot, day, index); return; }
  S.together(() => {
    if (row.rec) S.put('food', { ...row.rec.data, qty, ...scaled(allFoods()[row.id], qty) }, { id: row.rec.id, day });
    else { row.qty = qty; saveRows(slot, day, rows); }
    giveBack(slot, day);
  });
}
// Gives back everything about food plans, and the food eaten on `day`, as it is now.
export function foodUndo(day) {
  const now = () => ['foodday', 'foodweek', 'dietplan'].flatMap((kind) => S.list(kind)).concat(day ? eaten(day) : []);
  const before = now();
  const always = profile().always || [];
  return () => S.together(() => {
    const ids = before.map((r) => r.id);
    now().filter((r) => !ids.includes(r.id)).forEach((r) => S.remove(r.id));
    before.filter((r) => S.record(r.id) !== r).forEach(S.restore);
    if (profile().always !== always) saveProfile({ always });
  });
}
// The next dates of these weekdays, for a number of weeks. The day that is copied is left out.
export function repeatDates(from, days, weeks) {
  const first = (d) => { const date = weekDays()[d]; return date < S.today() || date === from ? addDays(date, 7) : date; };
  return days.flatMap((d) => Array.from({ length: weeks || 1 }, (_, k) => addDays(first(d), 7 * k))).filter((date) => date !== from).sort();
}
const foodOf = (day, slots) => Object.fromEntries(slots.map((slot) => [slot, plannedOn(slot, day).filter((r) => allFoods()[r.id]).map(({ id, qty }) => ({ id, qty }))]).filter(([, items]) => items.length));
// Puts whole meals on a date. Meals with something eaten stay. `shift` comes along when nothing is eaten yet.
// A meal that would have too many calories on that date is left out. Gives back which ones.
function setMeals(day, meals, { shift, byAi = false } = {}) {
  const open = Object.entries(meals).filter(([slot]) => !eatenIn(slot, day).length);
  if (!open.length) return [];
  const old = parts(S.get(`foodday:${day}`)) || {};
  putDay(day, withAi({ ...old, ...(shift && !eaten(day).length && { shift }), ...Object.fromEntries(open) }, open.map(([slot]) => slot), byAi));
  open.forEach(([slot]) => giveBack(slot, day));
  const out = open.map(([slot]) => slot).filter((slot) => overOf(slot, day));
  if (out.length) {
    const now = { ...S.get(`foodday:${day}`) };
    for (const slot of out) if (old[slot]) now[slot] = old[slot]; else delete now[slot];
    putDay(day, now);
  }
  return out.map((slot) => ({ slot, day }));
}
// Moved calories are copied only together with every meal they belong to.
const shiftFor = (from, slots) => { const shift = shiftOn(from); return Object.keys(SLOTS).every((s) => slots.includes(s)) || (Object.keys(shift).length && Object.keys(shift).every((s) => slots.includes(s))) ? shift : undefined; };
export const copyFood = (from, slots, dates) => S.together(() => { const meals = foodOf(from, slots); const shift = shiftFor(from, slots); return dates.filter((day) => day !== from).flatMap((day) => setMeals(day, meals, { shift })); });
// Copies meals of one date to other days, for a number of weeks or for always (0).
export function repeatFood(from, slots, days, weeks) {
  const undo = foodUndo();
  undo.out = [];
  if (weeks) undo.out = copyFood(from, slots, repeatDates(from, days, weeks));
  else S.together(() => {
    const meals = foodOf(from, slots);
    const shift = shiftFor(from, slots);
    // Every week has the calories of the meal itself, so a meal with more than that is left out
    for (const slot of Object.keys(meals)) if (slot !== 'morning' && limited() && addUp(meals[slot].map((i) => scaled(allFoods()[i.id], i.qty))).kcal - Math.min(...days.map((d) => mealCalories(slot, { ...plan(), shift: shift || S.get(`foodweek:${d}`)?.shift || {} }))) >= FULL) { undo.out.push({ slot, day: from }); delete meals[slot]; }
    days.forEach((d) => S.put('foodweek', { ...parts(S.get(`foodweek:${d}`)), ...meals, ...(shift && { shift }) }, { id: `foodweek:${d}` }));
    forget(Object.keys(meals), (day) => day !== from && days.includes(weekday(day)));
  });
  return undo;
}
// Takes away the food of coming dates, so the weekly food shows again.
function forget(slots, on = () => true) {
  for (const r of S.list('foodday')) if (r.day >= S.today() && on(r.day)) {
    const data = parts(r.data);
    const gone = Object.keys(PARTS).filter((slot) => data[slot] && slots.includes(slot) && !eatenIn(slot, r.day).length);
    const rest = Object.fromEntries(Object.entries(withAi(data, gone)).filter(([key]) => !gone.includes(key)));
    if (Object.keys(PARTS).some((slot) => rest[slot])) S.put('foodday', rest, { id: r.id, day: r.day }); else S.remove(r.id);
  }
}
export function stopRepeat(d) { const undo = foodUndo(); S.remove(`foodweek:${d}`); return undo; }
// What the helper would pick for one meal, within its own calories. It thinks of the other meals of that day.
export function mealIdea(slot, day) {
  const idea = wholeIdea(slot, day);
  const meal = mealOn(slot, day);
  if (!meal.eaten || !limited()) return idea;
  // Something of this meal is eaten already: he only adds what still fits
  let left = capOf(slot, day) - meal.eaten;
  const had = meal.rows.filter((r) => r.rec).map((r) => r.id);
  return idea.filter((i) => !had.includes(i.id) && !(isBread(i.id) && had.some(isBread))).flatMap((i) => { const food = allFoods()[i.id]; const qty = fitsIn(food, i.qty, left); if (!qty) return []; left -= scaled(food, qty).kcal; return [{ ...i, qty }]; });
}
// What stands on the plan of a day already, eaten or not, and the foods the person wants on that day of the week
const idsOf = (slot, day) => mealOn(slot, day).rows.map((r) => r.id);
const dayIds = (day) => Object.keys(SLOTS).flatMap((slot) => idsOf(slot, day));
const fixedIds = (day, side) => fixedFoods(side).filter((x) => x.days.includes(weekday(day))).map((x) => x.id);
// Soya today or yesterday: enough of it for now
export const soyaLately = (day) => [...dayIds(day), ...dayIds(addDays(day, -1))].some(isSoya);
function wholeIdea(slot, day) {
  if (slot === 'bed') return plan().night;
  const { side } = dietPlan();
  const others = [...Object.keys(SLOTS).filter((s) => s !== slot).flatMap((s) => idsOf(s, day)), ...fixedIds(day, side)];
  const [yesterday, ...older] = [1, 2, 3].map((n) => dayIds(addDays(day, -n)));
  const had = [...new Set(others.map(sourceOf).filter(Boolean))];
  const soya = ![...others, ...yesterday, ...dayIds(addDays(day, 1))].some(isSoya);
  const loans = loansOf(slot, day).reduce((sum, l) => sum + l.need, 0);
  const { shift } = dayPlan(day);
  const own = { ...plan(), shift: { ...shift, [slot]: (shift[slot] || 0) - loans } };
  return keepDay({ [slot]: buildMeal(slot, planProfile(side), own, { avoid: [...others, ...yesterday], older: older.flat(), had, last: yesterday.map(sourceOf), soya }) }, weekday(day), side)[slot];
}
export const fillMeal = (slot, day) => saveRows(slot, day, mealIdea(slot, day), true);
// Food the person picked themselves, and did not eat yet.
export const isOwn = (slot, day) => { const m = mealOn(slot, day); return m.by !== 'none' && !m.ai && m.left.length > 0; };
// The meal of the week that is kept free for the food the person loves
export const isCheat = (slot, day) => { const c = profile().cheat; return !!c && c.slot === slot && c.day === weekday(day); };
// The detox waters this person may drink
export const drinksFor = () => { const p = profile(); return FIRST_DRINKS.filter((id) => allowed(FOOD[id], p) && !(p.dislikes || []).includes(id) && !clash(id, p.conditions)); };
// The helper fills all six meals of these dates. Eaten food stays, and with `keep` also the food the person picked.
export function fillDates(dates, { keep = true } = {}) {
  const undo = foodUndo();
  const { side } = dietPlan();
  const drinks = drinksFor().filter(isDrink);
  const stays = (slot, day) => isCheat(slot, day) || isSkipped(slot, day) || mealOn(slot, day).eaten > 0 || (keep && isOwn(slot, day));
  const staying = (day) => Object.fromEntries(Object.keys(SLOTS).filter((slot) => stays(slot, day)).map((slot) => [slot, idsOf(slot, day)]));
  S.together(() => dates.forEach((day, i) => {
    const after = addDays(day, 1);
    const day6 = { ...(drinks.length && { morning: [{ id: drinks[(i + weekday(day)) % drinks.length], qty: 1 }] }), ...keepDay(buildDay(planProfile(side), dayPlan(day), { recent: [1, 2, 3].map((n) => dayIds(addDays(day, -n))), next: [...(dates.includes(after) ? Object.values(staying(after)).flat() : dayIds(after)), ...fixedIds(after, side)], kept: { ...staying(day), always: fixedIds(day, side) } }), weekday(day), side), bed: plan().night };
    setMeals(day, Object.fromEntries(Object.entries(day6).filter(([slot]) => !isCheat(slot, day) && !isSkipped(slot, day) && (!keep || !isOwn(slot, day)))), { byAi: true });
  }));
  return undo;
}
// Saves the food the person does not want. It leaves every planned meal: the helper picks new food for its own meals, and the person's meals only lose that food.
// Eaten meals stay. Gives back an undo.
export function saveDislikes(dislikes) {
  const undo = foodUndo();
  const old = profile().dislikes || [];
  const bad = (items) => !!items?.some((i) => !i.eaten && dislikes.includes(i.id));
  const clean = (data, slots) => ({ ...data, ...Object.fromEntries(slots.map((slot) => [slot, data[slot].filter((i) => i.eaten || !dislikes.includes(i.id))])) });
  S.together(() => {
    saveProfile({ dislikes });
    for (const kind of ['foodweek', 'foodday']) for (const r of S.list(kind)) if (kind === 'foodweek' || r.day >= S.today()) {
      const data = parts(r.data);
      const had = Object.keys(PARTS).filter((slot) => bad(data[slot]) && (slot === 'morning' || kind === 'foodweek' || !eatenIn(slot, r.day).length));
      if (!had.length) continue;
      S.put(kind, clean(data, had), { id: r.id, day: r.day });
      if (kind === 'foodday') had.filter((slot) => SLOTS[slot] && data.ai?.includes(slot)).forEach((slot) => fillMeal(slot, r.day));
    }
    giveBackAll();
  });
  return () => S.together(() => { undo(); saveProfile({ dislikes: old }); });
}
export function clearDay(day) {
  const undo = foodUndo();
  S.together(() => {
    for (const slot of Object.keys(PARTS)) saveRows(slot, day, mealOn(slot, day).rows.filter((r) => r.rec));
    if (!eaten(day).length) putDay(day, { ...S.get(`foodday:${day}`), shift: {} }); else Object.keys(SLOTS).forEach((slot) => giveBack(slot, day));
  });
  return undo;
}
// Takes away all planned food from today. Only the foods fixed on the Health page stay.
export function clearAll() {
  const undo = foodUndo();
  S.together(() => {
    S.list('foodweek').forEach((r) => S.remove(r.id));
    forget(Object.keys(PARTS));
    // A meal that is half eaten keeps only what was eaten.
    for (const { day } of S.list('foodday')) if (day >= S.today()) for (const slot of Object.keys(PARTS)) if (eatenIn(slot, day).length) saveRows(slot, day, mealOn(slot, day).rows.filter((r) => r.rec));
    giveBackAll();
  });
  return undo;
}
// A plan for the preview: every date with its meals.
export const datesFrom = (from, count) => Array.from({ length: count }, (_, i) => addDays(from, i));
export const planDays = (dates) => dates.map((day) => ({ day, meals: Object.fromEntries(Object.keys(PARTS).map((slot) => [slot, { items: plannedOn(slot, day).map((r) => ({ id: r.id, qty: r.qty, data: r.data })) }])) }));
// Saved small, the four meals, detox water and the meal before bed: [food, amount], and the name and calories only for foods that are not in the food list.
const SAVED = [...Object.keys(SLOTS), 'morning', 'bed'];
export function savePlan(name, days) {
  const small = ({ id, qty, data }) => (allFoods()[id] ? [id, qty] : ['', 1, data.name, Math.round(data.kcal)]);
  return S.put('savedplan', { name, from: days[0].day, days: days.map((d) => SAVED.map((slot) => d.meals[slot].items.map(small))) });
}
export function savedDays({ from, days }) {
  const foods = allFoods();
  const big = ([id, qty, name, kcal]) => (foods[id] ? { id, qty, data: { ...foods[id], ...scaled(foods[id], qty) } } : name ? { id: '', qty: 1, data: { name, icon: '🍽️', unit: 'serving', kcal, protein: 0 } } : null);
  return days.map((d, i) => {
    const meals = parts(Object.fromEntries(SAVED.map((slot, k) => [slot, (d[k] || []).map(big).filter(Boolean)])));
    return { day: addDays(from, i), meals: Object.fromEntries(Object.keys(PARTS).map((slot) => [slot, { items: meals[slot] }])) };
  });
}
const planned = (items, who) => items.filter((x) => x.id && allowed(allFoods()[x.id], who)).map(({ id, qty }) => ({ id, qty }));
// Follows a saved plan again, from `from`, with the amounts that were saved. A meal that is too big now says so.
export function usePlan(saved, from) {
  const undo = foodUndo();
  const who = planProfile(dietPlan().side);
  undo.out = [];
  S.together(() => savedDays(saved).forEach((d, i) => { const day = addDays(from, i); undo.out.push(...setMeals(day, Object.fromEntries(Object.entries(d.meals).map(([slot, m]) => [slot, planned(m.items, who)])))); }));
  return undo;
}

const kcalOf = (slot) => (limited() ? mealCalories(slot, plan()) : Infinity);
export const fixedFoods = (side) => { const foods = allFoods(); const who = planProfile(side); return (profile().always || []).filter((x) => foods[x.id] && allowed(foods[x.id], who) && !(who.dislikes || []).includes(x.id)); };
export const keepDay = (day, i, side) => withAlways(day, i, fixedFoods(side).filter((x) => day[x.slot]), kcalOf, allFoods());
// The other foods of the meal keep their amounts.
const without = (items, id) => items.filter((i) => i.id !== id);
// How the next meals look with this food in them. `cut` has meals where the person deleted something first.
// A day without room gives null.
export function tryFixed({ id, qty, slot, days }, cut = {}) {
  const old = (profile().always || []).find((x) => x.id === id);
  return Object.fromEntries(days.map((d) => {
    const near = weekDays()[d];
    const date = near < S.today() || eatenIn(slot, near).length ? addDays(near, 7) : near;
    const meal = mealOn(slot, date);
    const now = cut[d] || meal.rows.map((r) => ({ id: r.id, qty: r.qty }));
    const items = old?.slot === slot ? now.filter((i) => i.id !== id) : now;
    return [d, { date, by: meal.by, before: now, after: addFixed(items, { id, qty }, kcalOf(slot), allFoods()) }];
  }));
}
// Changes the weekly food and the food on coming dates. Meals with something eaten stay.
// `act` gets the meals of one day, the weekday and who it is for, and gives the new meals.
function changeAll(act) {
  const who = planProfile(dietPlan().side);
  for (const r of S.list('foodweek')) S.put('foodweek', act(r.data, Number(r.id.split(':')[1]), who), { id: r.id });
  for (const r of S.list('foodday')) if (r.day >= S.today()) {
    const open = Object.fromEntries(Object.entries(r.data).filter(([slot]) => PARTS[slot] && !eatenIn(slot, r.day).length));
    S.put('foodday', { ...r.data, ...act(open, weekday(r.day), who) }, { id: r.id, day: r.day });
  }
}
function takeOut(old, day, d) {
  if (!old || !old.days.includes(d) || !day[old.slot]) return day;
  const next = { ...day, [old.slot]: without(day[old.slot], old.id) };
  return old.slot === 'breakfast' && isDrink(old.id) && day.morning ? { ...next, morning: day.morning.filter((i) => i.id !== old.id) } : next;
}
export function saveFixed(entry, cut = {}) {
  const undo = foodUndo();
  const tried = tryFixed(entry, cut);
  const old = (profile().always || []).find((x) => x.id === entry.id);
  changeAll((day, d, who) => {
    const clean = old?.slot === entry.slot && entry.days.includes(d) ? day : takeOut(old, day, d);
    return clean[entry.slot] && allowed(allFoods()[entry.id], who) ? withAlways(clean, d, [entry], kcalOf, allFoods()) : clean;
  });
  // The meals the person just saw become exactly that.
  for (const [d, { date, by, after }] of Object.entries(tried)) {
    if (by === 'week') S.put('foodweek', { ...S.get(`foodweek:${d}`), [entry.slot]: after }, { id: `foodweek:${d}` });
    if (by === 'day') saveRows(entry.slot, date, after);
  }
  saveProfile({ always: [...(profile().always || []).filter((x) => x.id !== entry.id), entry] });
  return undo;
}
export function dropFixed(id) {
  const undo = foodUndo();
  const old = (profile().always || []).find((x) => x.id === id);
  changeAll((day, d) => takeOut(old, day, d));
  saveProfile({ always: profile().always.filter((x) => x.id !== id) });
  return undo;
}

// The workout of one date, made by the person: one for that date, or one they repeat every week. The app never makes one by itself.
export function planOn(day) {
  const once = S.get(`dayplan:${day}`);
  if (once) return { list: once.list, own: 'day', until: S.list('dayplan').filter((r) => r.data.set === once.set && weekday(r.day) === weekday(day)).map((r) => r.day).sort().at(-1) };
  const always = S.get(`weekly:${weekday(day)}`);
  if (always) return { list: always.list, own: 'week' };
  return { list: [], own: null };
}
export function saveOn(day, list) {
  const { own } = planOn(day);
  if (own === 'day') S.put('dayplan', { ...S.get(`dayplan:${day}`), list }, { id: `dayplan:${day}`, day });
  else if (own === 'week') S.put('weekly', { list }, { id: `weekly:${weekday(day)}` });
  else S.put('dayplan', { list, set: `${Date.now()}` }, { id: `dayplan:${day}`, day });
}
const undoer = (ids) => { const old = ids.map((id) => [id, structuredClone(S.get(id))]); return () => old.forEach(([id, data]) => (data ? S.put(id.split(':')[0], data, { id, day: id.startsWith('dayplan:') ? id.slice(8) : S.today() }) : S.remove(id))); };
// Puts a self-made workout on weekdays for a number of weeks, 0 for always. Gives back an undo.
export function saveOwn(list, days, weeks, from = S.today()) {
  const set = `${Date.now()}`;
  const dates = weekDays(from);
  const first = (d) => (dates[d] < S.today() && dates[d] !== from ? addDays(dates[d], 7) : dates[d]); // a past day that was chosen gets its workout too
  const once = weeks ? days.flatMap((d) => Array.from({ length: weeks }, (_, k) => addDays(first(d), 7 * k))) : S.list('dayplan').filter((r) => r.day >= S.today() && days.includes(weekday(r.day))).map((r) => r.day);
  const undo = undoer([...once.map((d) => `dayplan:${d}`), ...(weeks ? [] : days.map((d) => `weekly:${d}`))]);
  if (weeks) once.forEach((day) => S.put('dayplan', { list, set }, { id: `dayplan:${day}`, day }));
  else { once.forEach((day) => S.remove(`dayplan:${day}`)); days.forEach((d) => S.put('weekly', { list }, { id: `weekly:${d}` })); }
  return undo;
}
// Takes a self-made workout away, for one date or for all its repeats.
export function removeOwn(day, all) {
  const { own } = planOn(day);
  const set = S.get(`dayplan:${day}`)?.set;
  const ids = own === 'week' ? [`weekly:${weekday(day)}`] : S.list('dayplan').filter((r) => r.day === day || (all && r.data.set === set && r.day >= S.today())).map((r) => r.id);
  const undo = undoer(ids);
  ids.forEach(S.remove);
  return undo;
}

export const DEFAULT_MOVE = { styles: ['none'], level: 1, cardio: ['walk', 'brisk'], skip: [] };
export const gearNames = (move) => move.styles.filter((s) => GEAR[s]).map((s) => GEAR[s]).join(', ');

export function mealNow(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  return hour < 19 ? 'snack' : 'dinner';
}

import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../web/js/health.js';
import { cycleInfo, periods } from '../web/js/cycle.js';
import { howMuch } from '../web/js/ui.js';
import { PHASE_CARE, BODY_CARE, MOOD_CARE, CRAVE_CARE } from '../web/js/cyclecare.js';
import { FOODS, FOOD, LIKES, TREAT_IDS, allowed, suggestable, likesFor, isNonVeg, calories, SPOONS } from '../web/js/foods.js';
import { buildDay, dayTotal, SLOTS, mealTotal, mealCalories, optionsFor, amountsFor, menuFor, MENU, isBread, plate, addFixed, makeRoom, withAlways, groupsOf, highProtein, suggestBread, portionFor, fitsIn, usual } from '../web/js/mealplan.js';
import { makeWorkouts } from '../web/js/workplan.js';
import { CARE, CARE_SOURCES, OMEGA, OMEGA_FISH, clash, bestMeal } from '../web/js/care.js';
import { canDo, EXERCISE, EXERCISES, CARDIO_BY_ID, minutesFor, fitItem, wholeMinutes, cardioList, TIMES, PART_MINUTES, kcalIn, kcalFor, PARTS, GEAR, CARDIO, cardioFor, choicesFor, suggestFor, fillPart, CALM } from '../web/js/exercises.js';

const person = (extra = {}) => ({ sex: 'f', age: 30, height: 160, activity: 'light', goal: 'lose', pace: 0.5, conditions: [], allergies: [], dislikes: [], diet: 'veg', likes: LIKES.map((l) => l.id), ...extra });
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Seven days in a row, each one different from the day before
function buildWeekPlan(profile, plan, random) {
  const week = [];
  for (let i = 0; i < 7; i++) week.push(buildDay(profile, plan, { random, avoid: week[i - 1] ? Object.values(week[i - 1]).flat().map((item) => item.id) : [] }));
  return week;
}

test('BMR matches the published formula', () => {
  assert.equal(H.bmr({ sex: 'm', age: 30, height: 175 }, 80), 800 + 1093.75 - 150 + 5);
  assert.equal(H.bmr({ sex: 'f', age: 30, height: 160 }, 65), 650 + 1000 - 150 - 161);
});

test('losing half a kilo a week is 550 kcal under the daily need', () => {
  const plan = H.dailyPlan(person({ height: 170 }), 85);
  assert.ok(Math.abs(plan.tdee - plan.target - 550) <= 10);
  assert.ok(Math.abs(plan.change + 0.5) < 0.02);
});

test('the target never goes below the safe floor', () => {
  for (const sex of ['f', 'm']) for (const height of [145, 160, 180]) for (const age of [18, 40, 78]) for (const activity of Object.keys(H.ACTIVITY)) for (const weight of [50, 70, 110]) {
    const plan = H.dailyPlan(person({ sex, height, age, activity }), weight);
    assert.ok(plan.target >= Math.min(H.FLOOR[sex], plan.tdee), `${sex} ${height} ${age} ${weight} ${plan.target}`);
    assert.ok(plan.change >= -0.52);
  }
});

test('weight loss is refused when it is not safe', () => {
  assert.equal(H.dailyPlan(person(), 45).goal, 'maintain');
  for (const c of ['pregnant', 'breastfeeding', 'eating']) {
    const plan = H.dailyPlan(person({ conditions: [c] }), 80);
    assert.equal(plan.goal, 'maintain');
    assert.ok(plan.doctor.length);
  }
});

test('a target typed by hand cannot go below the safe floor', () => {
  const low = H.dailyPlan(person({ ownTarget: 600 }), 60);
  assert.ok(low.target >= 1200 && low.change >= -0.51 && low.notes.length);
  const plan = H.dailyPlan(person({ goal: 'maintain' }), 60);
  assert.equal(H.dailyPlan(person({ goal: 'maintain', ownTarget: plan.tdee + 100 }), 60).target, plan.tdee + 100);
});

test('macros add up to the calories', () => {
  const plan = H.dailyPlan(person({ goal: 'gain' }), 55);
  const { protein, carbs, fat } = plan.macros;
  assert.ok(Math.abs(protein * 4 + carbs * 4 + fat * 9 - plan.target) < 20);
});

test('learning from progress needs enough data and stays within 15%', () => {
  const p = person();
  const weights = Array.from({ length: 15 }, (_, i) => ({ day: `2026-11-${String(i + 1).padStart(2, '0')}`, kg: 70 - i * 0.05 }));
  const eaten = Object.fromEntries(weights.map((w) => [w.day, 1500]));
  const out = H.learnFromProgress(p, 70, weights, eaten);
  assert.ok(out.ready);
  assert.equal(out.real, 1890);
  assert.equal(H.learnFromProgress(p, 70, weights.slice(0, 4), eaten).ready, false);
  const wild = H.learnFromProgress(p, 70, weights, Object.fromEntries(weights.map((w) => [w.day, 5000])));
  assert.ok(Math.abs(wild.shift) <= H.bmr(p, 70) * 1.375 * 0.15 + 10);
});

test('periods are grouped and the next one is predicted', () => {
  const days = ['2026-10-01', '2026-10-02', '2026-10-04', '2026-10-29', '2026-10-30', '2026-11-26', '2026-11-27'];
  assert.equal(periods(days).length, 3);
  const info = cycleInfo(days, '2026-12-10');
  assert.equal(info.length, 28);
  assert.equal(info.next, '2026-12-24');
  assert.equal(info.ovulation, '2026-12-10');
  assert.equal(info.phase, 'Around ovulation');
  assert.ok(cycleInfo(days, '2027-03-20').alerts.some((a) => a.includes('90 days')));
  assert.equal(cycleInfo([], '2026-12-10'), null);
});

test('the next period follows the pattern the person gives', () => {
  const date = { kind: 'date', date: 20, later: 2, lasts: 5 };
  const info = cycleInfo(['2026-12-20'], '2026-12-24', date);
  assert.deepEqual(info.window, ['2027-01-20', '2027-01-22']);
  assert.deepEqual([info.cycleDay, info.daysToNext, info.asks, info.phase], [5, 27, true, 'Period']);
  assert.equal(cycleInfo(['2026-12-20'], '2026-12-24', date, '2026-12-20').phase, 'Before ovulation'); // the person said it is over
  assert.equal(cycleInfo(['2026-12-20'], '2026-12-25', date).asks, false);
  // A few days early or late does not move the date, and short months use their last day.
  assert.equal(cycleInfo(['2026-12-18'], '2026-12-24', date).next, '2027-01-20');
  assert.equal(cycleInfo(['2026-12-23'], '2026-12-24', date).next, '2027-01-20');
  assert.equal(cycleInfo(['2027-01-31'], '2027-02-02', { ...date, date: 31 }).next, '2027-02-28');
  assert.equal(cycleInfo(['2026-12-20'], '2027-01-21', date).soon, true);
  assert.equal(cycleInfo(['2026-12-20'], '2027-01-24', date).late, 2);
  assert.equal(cycleInfo(['2026-11-20', '2026-12-21'], '2026-12-24', date).drift, false);
  assert.equal(cycleInfo(['2026-11-20', '2026-12-08'], '2026-12-24', date).drift, true);
  assert.deepEqual(cycleInfo(['2026-12-01'], '2026-12-10', { kind: 'days', length: 30 }).window, ['2026-12-29', '2027-01-02']);
});

test('food for the period, moods and cravings exists and every card has advice', () => {
  for (const c of Object.values({ ...PHASE_CARE, ...BODY_CARE, ...MOOD_CARE, ...CRAVE_CARE })) {
    assert.ok(c.title && c.tip && c.foods.length > 1, c.title);
    for (const [id, why] of c.foods) assert.ok(FOOD[id] && why, `${c.title}: ${id}`);
    // Something is left for a vegan, and for someone who eats no egg or meat.
    assert.ok(c.foods.some(([id]) => allowed(FOOD[id], person({ diet: 'vegan' }))), `${c.title} vegan`);
  }
  const names = [BODY_CARE, MOOD_CARE, CRAVE_CARE].flatMap(Object.keys);
  assert.equal(new Set(names).size, names.length);
});

test('food values agree with their protein, carbs and fat', () => {
  for (const f of FOODS) {
    const sum = 4 * f.protein + 4 * f.carbs + 9 * f.fat;
    const withFibre = sum + 2 * f.fibre;
    const room = Math.max(15, f.kcal * 0.1);
    assert.ok(Math.abs(sum - f.kcal) <= room || Math.abs(withFibre - f.kcal) <= room, f.id);
  }
});

test('a vegetarian is never shown egg, meat or fish', () => {
  for (const diet of ['veg', 'vegan', 'jain']) {
    const p = person({ diet });
    assert.ok(FOODS.filter((f) => allowed(f, p)).every((f) => !isNonVeg(f)));
    assert.ok(likesFor(p).every((l) => l.type === 'v'));
  }
  assert.ok(FOODS.filter((f) => allowed(f, person({ diet: 'vegan' }))).every((f) => !f.flags.includes('milk') && !f.flags.includes('ghee')));
});

test('only liked foods are suggested', () => {
  const p = person({ likes: ['soya', 'dal', 'roti', 'poha'] });
  assert.ok(suggestable(FOOD.soyacurry, p));
  assert.ok(!suggestable(FOOD.palakpaneer, p));
  for (const day of buildWeekPlan(p, H.dailyPlan(p, 70), seeded(5))) {
    for (const slot of ['breakfast', 'lunch', 'dinner']) for (const item of day[slot]) assert.ok(suggestable(FOOD[item.id], p), item.id);
  }
});

test('weekly diet plans land near the target for every diet', () => {
  let seed = 1;
  for (const diet of ['veg', 'nonveg', 'egg', 'vegan', 'jain']) for (const goal of ['lose', 'maintain', 'gain']) for (const [sex, weight] of [['f', 50], ['f', 80], ['m', 70], ['m', 100]]) {
    const p = person({ diet, goal, sex, height: sex === 'm' ? 175 : 160 });
    p.likes = likesFor(p).map((l) => l.id);
    const plan = H.dailyPlan(p, weight);
    for (const day of buildWeekPlan(p, plan, seeded(++seed))) {
      const total = dayTotal(day);
      assert.ok(Math.abs(total.kcal - plan.target) / plan.target < 0.08, `${diet} ${goal} ${sex}${weight}: ${total.kcal} for ${plan.target}`);
      assert.ok(total.protein > plan.macros.protein * 0.7, `${diet} ${goal} ${sex}${weight}: protein ${total.protein} for ${plan.macros.protein}`);
      for (const slot of Object.keys(SLOTS)) assert.ok(day[slot].length, `${diet} ${slot} is empty`);
    }
  }
});

test('every exercise has a person or a picture that shows it', async () => {
  const { MOVES } = await import('../web/js/poses.js');
  const { pictureOf } = await import('../web/js/pics.js');
  for (const e of EXERCISES) assert.ok(MOVES[e.anim], `${e.id}: ${e.anim}`);
  for (const e of CARDIO) assert.ok(MOVES[e.anim] || pictureOf(e.icon), e.id);
});

test('every food has a picture, and every picture is there', async () => {
  const { existsSync } = await import('node:fs');
  const { pictureOf, allPictures } = await import('../web/js/pics.js');
  const there = (path) => existsSync(new URL(`../web/${path}`, import.meta.url));
  for (const f of FOODS) assert.ok(pictureOf(f), f.id);
  for (const l of LIKES) assert.ok(pictureOf(l.icon), l.id);
  for (const path of allPictures()) assert.ok(there(path), path);
});

test('a treat is small enough for a day of losing weight', () => {
  for (const id of TREAT_IDS) assert.ok(calories(FOOD[id], 1) <= 220, `${id}: ${calories(FOOD[id], 1)}`);
  for (const card of Object.values(CRAVE_CARE)) for (const [id] of card.foods) assert.ok(FOOD[id], id);
});

test('season looks follow the calendar', async () => {
  const { lookFor, LOOKS } = await import('../web/js/theme.js');
  for (const [day, look] of [['2026-12-22', 'christmas'], ['2027-01-26', 'republic'], ['2027-08-15', 'independence'], ['2027-10-29', 'diwali'], ['2028-10-17', 'diwali'], ['2027-09-12', 'onam'], ['2027-07-10', 'rainy'], ['2035-05-01', 'summer']]) assert.equal(lookFor(day), look, day);
  assert.equal(Object.keys(LOOKS).length, 18);
});

test('every option for a meal fits its calories, and picked foods get amounts that fit too', () => {
  for (const [diet, target] of [['veg', 1200], ['veg', 1800], ['nonveg', 2600]]) {
    const p = person({ diet, likes: LIKES.filter((l) => diet === 'nonveg' || l.type === 'v').map((l) => l.id) });
    for (const slot of Object.keys(SLOTS)) {
      const kcal = mealCalories(slot, { target });
      const { main, light } = optionsFor(slot, kcal, p);
      for (const o of light) assert.ok(o.kcal < kcal);
      assert.ok(main.length + light.length >= 5, `${diet} ${target} ${slot}: ${main.length + light.length} options`);
      for (const o of main) {
        const sum = o.items.reduce((n, i) => n + FOOD[i.id].kcal * i.qty, 0);
        assert.ok(sum <= kcal + 1 && sum >= kcal * 0.8, `${o.food.id}: ${sum} of ${kcal}`);
        assert.ok(allowed(o.food, p));
      }
    }
  }
  const poha = amountsFor(['pohabowl', 'milk'], 300);
  assert.ok(poha.kcal <= 300.5 && poha.kcal > 240);
  assert.deepEqual(poha.items.map((i) => i.id), ['pohabowl', 'milk']);
  const start = Date.now();
  amountsFor(['pohabowl', 'milk', 'banana', 'almonds', 'curd', 'boiledegg'], 900);
  assert.ok(Date.now() - start < 1500);
});

test('days to the goal follow food and exercise, stay safe, and count nothing twice', () => {
  const p = person({ activity: 'light', goal: 'lose', goalWeight: 58, pace: 0.3 });
  const weight = 70;
  const plan = H.dailyPlan(p, weight);
  const base = H.forecast(p, weight, { food: plan.target });
  const gap = plan.tdee - plan.target;
  assert.ok(Math.abs(base.days - (12 * 7700) / gap) < 12, `${base.days}`);
  const more = H.forecast(p, weight, { food: plan.target, extra: 100 });
  assert.ok(more.days < base.days);
  assert.ok(H.forecast(p, weight, { food: plan.target + 100 }).days > base.days);
  assert.equal(H.forecast(p, weight, { food: plan.tdee + 50 }).days, null);
  const rush = H.forecast(p, weight, { food: plan.floor, extra: 1500 });
  assert.ok(rush.fast && rush.perWeek <= 0.5 + 1e-9 && rush.days >= 12 / 0.5 * 7 - 1);
  assert.equal(H.extraBurn(p, weight, 90), 0);
  assert.equal(H.extraBurn({ ...p, activity: 'sitting' }, weight, 90), 90);
  assert.equal(H.forecast({ ...p, conditions: ['pregnant'] }, weight, { food: 1500 }), null);
  assert.equal(H.forecast({ ...p, conditions: ['eating'] }, weight, { food: 1500 }), null);
  const gain = H.forecast({ ...p, goal: 'gain', goalWeight: 74 }, weight, { food: plan.tdee + 300 });
  assert.ok(Math.abs(gain.days - (4 * 7700) / 300) < 6, `${gain.days}`);
});

test('every exercise burns more in more minutes', () => {
  for (const e of [...EXERCISES, ...Object.values(CARDIO_BY_ID)]) {
    const [ten, thirty] = [kcalIn(e.id, 10, 70), kcalIn(e.id, 30, 70)];
    assert.ok(ten > 0 && thirty > ten * 2.5 && thirty < 450, `${e.id} ${ten} ${thirty}`);
  }
});

test('no minutes burn no calories', () => {
  assert.equal(kcalIn('walk', 0, 70), 0);
  assert.equal(kcalIn('squat', 0, 70), 0);
});

test('the offline copy holds every file the app needs', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const text = readFileSync(new URL('../web/sw.js', import.meta.url), 'utf8');
  for (const dir of ['js', 'fonts']) for (const file of readdirSync(new URL(`../web/${dir}/`, import.meta.url))) if (!file.endsWith('.txt')) assert.ok(text.includes(`'${dir}/${file}'`), file);
});

test('the first screen loads all its code together', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
  for (const file of readdirSync(new URL('../web/js/', import.meta.url))) assert.ok(html.includes(`href="js/${file}"`), file);
});

test('each meal has its own dishes and there are always snacks', () => {
  const main = (slot) => MENU[slot].filter((id) => FOOD[id].kcal > 90 && !isBread(id) && id !== 'milkwalnut');
  // Khichdi, daliya and plain soya chunks were asked for in lunch and dinner both.
  const both = /khichdi|daliya|^soyaboiled$|^soyasaute$/;
  assert.deepEqual(main('lunch').filter((id) => MENU.dinner.includes(id) && !both.test(id)), []);
  for (const id of Object.values(MENU).flat()) assert.ok(FOOD[id], id);
  for (const id of ['ragisoup', 'vegbasket', 'pitla', 'besanchilla']) assert.ok(MENU.dinner.includes(id));
  for (const id of ['gattecurry', 'besanshimla', 'kadhi']) assert.ok(MENU.lunch.includes(id));
  for (const target of [1200, 1500, 2400]) for (const p of [person({ likes: [] }), person({ likes: ['roti'], allergies: ['milk', 'nuts'] })]) {
    const { main: big, light } = optionsFor('snack', mealCalories('snack', { target }), p);
    const ids = [...big, ...light].map((o) => o.food.id);
    assert.ok(ids.includes('roastedchana') && ids.includes('apple') && ids.includes('makhana'), ids.join());
  }
});

test('the person decides which dish goes in which meal', () => {
  const p = person({ menu: { dinner: { add: ['rajmacurry'], hide: ['khichdi'] } } });
  const ids = menuFor('dinner', p).map((f) => f.id);
  assert.ok(ids.includes('rajmacurry') && !ids.includes('khichdi'));
  const plan = H.dailyPlan(p, 70);
  for (let i = 1; i < 12; i++) for (const day of buildWeekPlan(p, plan, seeded(i))) assert.ok(!day.dinner.some((x) => x.id === 'khichdi'));
  // An added dish still never breaks the diet.
  assert.ok(!menuFor('dinner', person({ menu: { dinner: { add: ['chickencurry'] } } })).some((f) => isNonVeg(f)));
  // Nothing left in a meal does not break the plan.
  const none = person({ menu: Object.fromEntries(Object.keys(SLOTS).map((s) => [s, { add: [], hide: MENU[s] }])) });
  assert.equal(buildWeekPlan(none, plan, seeded(3)).length, 7);
});

test('a meal and a day never get more than their calories', () => {
  for (const target of [1200, 1360, 1505, 2230]) assert.equal(Object.keys(SLOTS).reduce((n, s) => n + mealCalories(s, { target }), 0), target);
  let seed = 40;
  for (const diet of ['veg', 'nonveg', 'vegan']) for (const weight of [52, 75, 98]) {
    const p = person({ diet });
    const plan = H.dailyPlan(p, weight);
    for (const day of buildWeekPlan(p, plan, seeded(++seed))) {
      for (const slot of Object.keys(SLOTS)) assert.ok(mealTotal(day[slot]).kcal <= mealCalories(slot, plan) + 1, `${diet} ${slot} ${mealTotal(day[slot]).kcal} of ${mealCalories(slot, plan)}`);
      assert.ok(dayTotal(day).kcal <= plan.target + 1);
    }
  }
  assert.equal(amountsFor(['pohabowl', 'paneerparatha', 'dosa'], 300), null);
});

test('every body part has exercises for every equipment', () => {
  for (const part of Object.keys(PARTS)) for (const gear of Object.keys(GEAR)) {
    assert.ok(choicesFor(part, [gear]).length >= 3, `${part} ${gear}`);
    assert.ok(choicesFor(part, [gear]).some((e) => e.level === 1), `${part} ${gear} has nothing for beginners`);
  }
  assert.equal(new Set(EXERCISES.map((e) => e.id)).size, EXERCISES.length);
  for (const e of EXERCISES) assert.ok(e.steps.length === 3 && e.parts.every((p) => PARTS[p]) && e.met > 1 && e.amount > 0, e.id);
});

test('a part of a workout takes its time, uses the picked equipment and respects health', () => {
  for (const part of [...Object.keys(PARTS), 'hiit']) for (const gear of [['none'], ['dumbbell'], ['band'], ['kettlebell'], ['dumbbell', 'band']]) for (const minutes of [10, 20, 30]) {
    const ids = suggestFor(part, gear, minutes, { level: 2, skip: ['pushup'] }, [], ['dbrow'], seeded(minutes));
    const items = fillPart(ids, minutes, part === 'hiit');
    const time = items.reduce((n, i) => n + minutesFor(i), 0);
    assert.ok(Math.abs(time - minutes) <= 3, `${part} ${gear} ${minutes}: ${time}`);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.ok(gear.includes(EXERCISE[id].equip) && id !== 'pushup' && id !== 'dbrow' && (part === 'hiit' || EXERCISE[id].parts.includes(part)), id);
  }
  for (const part of Object.keys(PARTS)) for (const id of suggestFor(part, ['none', 'dumbbell'], 30, { level: 3 }, ['pregnant', 'joints'])) assert.ok(canDo(EXERCISE[id], ['pregnant', 'joints']), id);
});

test('harder cardio burns more, and heavier people burn more', () => {
  for (const c of CARDIO.filter((x) => x.paces)) {
    const burn = Object.keys(c.paces).map((pace) => kcalFor({ id: c.id, mins: 30, pace }, 60));
    for (let i = 1; i < burn.length; i++) assert.ok(burn[i] > burn[i - 1], c.id);
    assert.ok(kcalFor({ id: c.id, mins: 30 }, 80) > kcalFor({ id: c.id, mins: 30 }, 60));
  }
  assert.equal(kcalFor({ id: 'run', mins: 30, pace: 'mid' }, 60), 249); // (9.3 - 1) x 60 kg x half an hour
});

test('one exercise swapped for another takes the same time', () => {
  for (const e of EXERCISES) for (const minutes of [4, 5, 6, 7.5]) {
    const item = fitItem(e.id, minutes);
    assert.ok(Math.abs(minutesFor(item) - minutes) < 0.8, `${e.id} ${minutes}: ${minutesFor(item)}`);
    assert.ok(item.sets >= 1 && item.sets <= 6 && item.rest >= 30 && item.rest <= 75, e.id);
  }
});

test('the minutes on the screen are whole and add up', () => {
  for (const part of [...Object.keys(PARTS), 'hiit']) for (const gear of Object.keys(GEAR)) {
    const items = fillPart(suggestFor(part, [gear], 30, { level: 2 }, [], [], seeded(7)), 30, part === 'hiit');
    const mins = wholeMinutes(items);
    assert.ok(mins.every((m) => Number.isInteger(m) && m >= 1));
    assert.equal(mins.reduce((a, b) => a + b, 0), Math.round(items.reduce((a, i) => a + minutesFor(i), 0)));
  }
});

test('cardio and yoga lists fit the health answers and the machines at home', () => {
  assert.ok(cardioList('cardio', { cardio: ['dance'], machines: false, skip: ['skip'] }).every((c) => !c.calm && c.place !== 'machine' && c.id !== 'skip'));
  assert.equal(cardioList('cardio', { cardio: ['dance'] })[0].id, 'dance');
  assert.ok(cardioList('cardio', { cardio: [] }, ['heart']).every((c) => canDo(c, ['heart'])));
  assert.deepEqual(cardioList('yoga', { cardio: [] }, ['pregnant']).map((c) => c.id), ['yoga', 'stretch']);
  assert.ok(TIMES.every((m) => m % PART_MINUTES === 0) && TIMES[0] === 30 && TIMES.at(-1) === 120);
});

test('lunch and dinner always offer roti, rice and sabzi', () => {
  for (const likes of [[], ['paneer', 'dal'], LIKES.map((l) => l.id)]) for (const slot of ['lunch', 'dinner']) {
    const p = person({ likes });
    const { bread, main, light } = optionsFor(slot, mealCalories(slot, { target: 1300 }), p);
    assert.deepEqual(bread.slice(0, 2).map((f) => f.id), ['roti', 'rice']);
    const groups = Object.fromEntries(groupsOf(slot, [...main, ...light].map((o) => o.food)));
    assert.ok(groups.Sabzi.length >= 8, `${slot} ${groups.Sabzi.length}`);
    for (const o of [...main, ...light].filter((x) => groups.Sabzi.includes(x.food))) assert.ok(o.items.some((i) => isBread(i.id)), o.food.id);
  }
  assert.ok(!optionsFor('lunch', 450, person({ allergies: ['gluten'] })).bread.some((f) => f.id === 'roti'));
  const both = plate(FOOD.aloomatar, 'lunch', 450, FOOD, ['roti', 'rice']);
  assert.deepEqual(both.items.map((i) => i.id), ['aloomatar', 'roti', 'rice']);
  assert.ok(both.kcal <= 450.5);
  // The app's own week has roti or rice in it too, also when neither was ticked.
  const p = person({ likes: ['paneer', 'dal', 'poha', 'oats'] });
  const week = buildWeekPlan(p, H.dailyPlan(p, 70), seeded(8));
  assert.ok(week.filter((d) => d.lunch.some((i) => ['roti', 'rice', 'vegpulao', 'lemonrice'].includes(i.id))).length >= 5);
});

test('every health problem has real foods, sources and a doctor line', () => {
  for (const [id, c] of Object.entries(CARE)) {
    assert.ok(c.about && c.doctor && Array.isArray(c.less) && Array.isArray(c.also), id);
    for (const [food, why] of c.foods) { assert.ok(FOOD[food], `${id} ${food}`); assert.ok(why, food); }
    for (const s of c.from) assert.ok(CARE_SOURCES[s], s);
    assert.ok(c.from.length || id === 'eating', id);
    assert.ok(!c.foods.some(([food]) => clash(food, [id])), id);
    // A vegetarian still gets enough to pick from.
    if (c.foods.length) assert.ok(c.foods.filter(([food]) => allowed(FOOD[food], person())).length >= 3, id);
    for (const [food] of c.foods) assert.ok(SLOTS[bestMeal(food, MENU)]);
  }
  for (const id of Object.keys(H.CONDITIONS)) assert.ok(CARE[id], id);
  for (const id of [...OMEGA.map(([x]) => x), ...OMEGA_FISH]) assert.ok(FOOD[id], id);
});

test('lunch and dinner always have salad, and dal or sabzi comes with roti or rice', () => {
  const p = person();
  for (const target of [1200, 1500, 2200]) for (let i = 1; i < 6; i++) for (const day of buildWeekPlan(p, { target, macros: { protein: target / 18 }, night: [{ id: 'haldimilk', qty: 1 }, { id: 'almonds', qty: 0.5 }, { id: 'walnuts', qty: 0.5 }] }, seeded(i * target))) for (const slot of ['lunch', 'dinner']) {
    const ids = day[slot].map((x) => x.id);
    assert.ok(ids.includes('salad'), `${target} ${slot}: ${ids}`);
    assert.ok(ids.some(isBread) || /khichdi|daliya|pulao|chilla|rice|dhokli|roll/.test(ids.join()), `${target} ${slot}: ${ids}`);
  }
});

test('roti, rice and dishes get a suggested amount that fits', () => {
  assert.equal(suggestBread(FOOD.roti, 390), 1);
  assert.equal(suggestBread(FOOD.roti, 690), 3);
  assert.equal(suggestBread(FOOD.rice, 390), 1);
  // A dish has one portion for the meal, and only a smaller one when the calories that are left are not enough.
  const withIt = 99 + 35;
  assert.equal(portionFor(FOOD.toordal, 390, withIt), 1);
  assert.equal(portionFor(FOOD.toordal, 520, withIt), 1); // never more than people usually eat
  assert.equal(portionFor(FOOD.curd, 390, withIt), 1);
  assert.equal(fitsIn(FOOD.toordal, 1, 390 - 35 - 99), 1);
  assert.equal(fitsIn(FOOD.toordal, 1, 390 - 35 - 198), 0.75);
  assert.equal(fitsIn(FOOD.toordal, 1, 50), 0);
  assert.equal(fitsIn(FOOD.roti, 3, 250), 2);
});

test('the calories of a meal and a day are exactly the sum of the foods shown', () => {
  const p = person();
  for (let i = 1; i < 8; i++) for (const day of buildWeekPlan(p, { target: 1100 + i * 170, macros: { protein: 70 } }, seeded(i))) {
    let whole = 0;
    for (const [slot, items] of Object.entries(day)) {
      const shown = items.reduce((sum, x) => sum + Math.round(FOOD[x.id].kcal * x.qty), 0);
      assert.equal(mealTotal(items).kcal, shown);
      assert.ok(shown <= mealCalories(slot, { target: 1100 + i * 170 }) + 0.5, `${slot} ${shown}`);
      whole += shown;
    }
    assert.equal(dayTotal(day).kcal, whole);
  }
});

test('rice can be counted in half bowls or in spoons', () => {
  const spoon = Math.round(10000 / SPOONS) / 10000;
  assert.equal(calories(FOOD.rice, 0.5), 89);
  assert.deepEqual([1, 9, 15].map((n) => calories(FOOD.rice, Math.round((n * 10000) / SPOONS) / 10000)), [12, 107, 178]);
  assert.deepEqual([howMuch(FOOD.rice, 0.5), howMuch(FOOD.rice, spoon), howMuch(FOOD.rice, 0.6), howMuch(FOOD.rice, 1.5)], ['½ bowl', '1 spoon', '9 spoons', '1½ bowls']);
  assert.equal(fitsIn(FOOD.rice, 0.6, 80), 0.4); // 9 spoons do not fit, 6 do
  assert.equal(fitsIn(FOOD.rice, 1, 100), 0.5);
});

test('the app never suggests more of a food than people usually eat', () => {
  const p = person();
  for (const target of [1200, 1700, 2200]) for (const day of buildWeekPlan(p, { target, macros: { protein: target / 18 } }, seeded(target))) {
    for (const [slot, items] of Object.entries(day)) for (const { id, qty } of items) {
      const most = usual(FOOD[id], mealCalories(slot, { target }));
      assert.ok(qty <= most, `${target} ${slot}: ${qty} ${id}`);
      if (/dal|curry|sabzi/.test(id) && !/khichdi|daldhokli|daliya/.test(id)) assert.ok(qty <= (target < 2200 ? 1 : 1.5), `${target} ${slot}: ${qty} ${id}`);
    }
  }
});

test('a health food goes into a meal without breaking its calories', () => {
  const kcal = 400;
  const dinner = amountsFor(['moongdalbowl', 'roti'], kcal).items;
  const next = addFixed(dinner, { id: 'milkwalnut', qty: 1 }, kcal);
  assert.ok(next.some((i) => i.id === 'milkwalnut' && i.qty === 1));
  assert.equal(next.length, dinner.length + 1);
  assert.ok(mealTotal(next).kcal <= kcal + 1);
  assert.equal(addFixed(dinner, { id: 'milkwalnut', qty: 3 }, kcal), null);
  assert.deepEqual(addFixed([{ id: 'roti', qty: 1 }], { id: 'amla', qty: 1 }, kcal), [{ id: 'roti', qty: 1 }, { id: 'amla', qty: 1 }]);
  const full = amountsFor(['moongdalbowl', 'laukisabzi', 'roti', 'salad'], kcal).items;
  const room = makeRoom(full, { id: 'milkwalnut', qty: 1 }, kcal);
  assert.ok(room.length >= 3 && room.some((i) => i.id === 'roti') && mealTotal(room).kcal <= kcal + 1);
  // It stays in a new plan, every night, and no meal goes over.
  for (const target of [1200, 1500, 2200]) {
    const p = person();
    const plan = { target, macros: { protein: 60 } };
    const always = [{ id: 'milkwalnut', qty: 1, slot: 'dinner', days: [0, 1, 2, 3, 4, 5, 6] }];
    const week = buildWeekPlan(p, plan, seeded(target)).map((d, i) => withAlways(d, i, always, (s) => mealCalories(s, plan)));
    for (const d of week) {
      assert.ok(d.dinner.some((i) => i.id === 'milkwalnut') && d.dinner.length > 1);
      assert.ok(mealTotal(d.dinner).kcal <= mealCalories('dinner', plan) + 1);
    }
  }
});

test('breakfast shows protein dishes first and the week is built on them', () => {
  const always = menuFor('breakfast', person({ likes: [] })).map((f) => f.id);
  for (const id of ['soyabhurji', 'sproutschaat', 'kalachanachaat', 'soyapoha', 'tofusandwich', 'besanchilla', 'moongchilla', 'adai', 'paneersandwich', 'sattudrink', 'tofubhurji', 'paneerchilla', 'paneerbhurji']) assert.ok(always.includes(id), id);
  assert.ok(!always.includes('omelette'));
  assert.ok(menuFor('breakfast', person({ diet: 'egg', likes: [] })).some((f) => f.id === 'eggwhiteomelette'));
  for (const diet of ['veg', 'nonveg', 'vegan']) for (const target of [1200, 1800]) {
    const p = person({ diet });
    const { main, light, along } = optionsFor('breakfast', mealCalories('breakfast', { target }), p);
    const groups = groupsOf('breakfast', [...main, ...light].map((o) => o.food).concat(along));
    assert.equal(groups[0][0], 'High in protein');
    assert.ok(groups[0][1].length >= 5, `${diet} ${groups[0][1].map((f) => f.id)}`);
    assert.equal(groups.flatMap(([, list]) => list).length, main.length + light.length + along.length);
    for (const day of buildWeekPlan(p, H.dailyPlan(p, 70), seeded(target))) assert.ok(day.breakfast.some((i) => highProtein(FOOD[i.id])), day.breakfast.map((i) => i.id).join());
  }
});

test('every meal offers its protein dishes, also when they were not ticked as liked', () => {
  const p = person({ likes: [] });
  const has = { lunch: ['soyacurry', 'soyamatar', 'soyapulao', 'chole', 'matarpaneer', 'rajmacurry', 'toordal', 'bhindi'], snack: ['sproutschaat', 'greekcurd', 'kalachanachaat', 'roastedchana', 'buttermilk', 'sattudrink'], dinner: ['soyabhurji', 'palaksoya', 'tofusabzi', 'dalpalak', 'moongdalbowl', 'laukisabzi', 'palakpaneer'] };
  for (const [slot, ids] of Object.entries(has)) {
    const shown = menuFor(slot, p).map((f) => f.id);
    for (const id of ids) assert.ok(shown.includes(id), `${slot} ${id}`);
  }
  assert.ok(!menuFor('dinner', person({ allergies: ['soy'] })).some((f) => f.tags.includes('soya')));
  assert.equal(groupsOf('snack', menuFor('snack', p))[0][0], 'High in protein');
});

test('machines are hidden until the person has them, and no id is used twice', () => {
  const ids = [...CARDIO, ...EXERCISES].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  const machines = (move) => cardioFor(move).filter((c) => c.place === 'machine').length;
  assert.equal(machines({ cardio: ['walk'] }), 0);
  assert.ok(machines({ cardio: ['walk'], machines: true }) >= 4);
  assert.ok(machines({ cardio: ['rowing'] }) >= 4); // picked one before the switch was there
});

test('the helper makes safe workouts of the asked length', () => {
  const move = { styles: ['none', 'dumbbell'], level: 1, cardio: ['walk', 'brisk'], skip: ['squat'] };
  for (const goal of ['lose', 'maintain', 'gain']) for (const minutes of TIMES) for (const gear of [['none'], ['dumbbell'], ['none', 'dumbbell', 'band', 'kettlebell']]) for (const conditions of [[], ['joints'], ['heart'], ['pregnant']]) {
    const plans = makeWorkouts({ days: 6, minutes, goal, move, gear, conditions, last: ['legs'], random: seeded(7) });
    assert.equal(plans.length, 6);
    for (const list of plans) {
      assert.deepEqual([...new Set(list.map((i) => i.block))], Array.from({ length: minutes / PART_MINUTES }, (_, i) => i));
      assert.equal(new Set(list.map((i) => i.id)).size, list.length);
      const time = list.reduce((sum, i) => sum + minutesFor(i), 0);
      assert.ok(time > minutes * 0.8 && time < minutes * 1.1, `${goal} ${minutes} ${gear} ${conditions} ${time}`);
      for (const i of list) {
        const e = EXERCISE[i.id] || CARDIO_BY_ID[i.id];
        assert.ok(canDo(e, conditions) && !move.skip.includes(i.id) && e.place !== 'machine');
        if (EXERCISE[i.id]) assert.ok(gear.includes(e.equip) || CALM[i.part]); // yoga and stretching need nothing
      }
    }
    const muscles = plans.map((list) => list.find((i) => PARTS[i.part])?.part).filter(Boolean);
    muscles.slice(1).forEach((part, i) => assert.notEqual(part, muscles[i]));
  }
});

test('the live website and the laptop send the same protection', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
  const all = JSON.parse(read('web/vercel.json')).headers;
  const main = Object.fromEntries(all[0].headers.map(({ key, value }) => [key, value]));
  const policy = read('server/app.py').match(/^POLICY = "(.*)"$/m)[1];
  assert.equal(main['Content-Security-Policy'], `${policy}; upgrade-insecure-requests`);
  assert.doesNotMatch(policy.match(/script-src[^;]*/)[0], /unsafe|\*/);
  assert.ok(policy.includes(read('web/js/cloudkeys.js').match(/authDomain: '([^']+)'/)[1]));
  // Code may never stay old: only fonts and pictures are kept for long.
  assert.match(main['Cache-Control'], /max-age=0, must-revalidate/);
  for (const { source } of all.filter((x) => x.headers.some((e) => /max-age=[1-9]/.test(e.value) && e.key === 'Cache-Control'))) assert.match(source, /fonts|img|icons/);
});

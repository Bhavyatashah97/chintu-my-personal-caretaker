// What Chintu understands about the person's way to the goal: where the weight stands, how fast it moves, what slows it down
// and what would help. Everything is worked out on the device from the person's own entries.
import * as S from './store.js';
import * as T from './state.js';
import { weightTrend, weightAtBmi, bmi, bmiBand, KCAL_PER_KG, ACTIVITY } from './health.js';
import { GOALS, wayOf, bestFor } from './goals.js';
import { FOODS, FOOD, scaled } from './foods.js';
import { SWEET_DRINK_IDS } from './morefoods.js';
import { PARTS, tabsOf } from './mealplan.js';
import { EXERCISE, CARDIO_BY_ID, canDo, kcalIn, mainOf } from './exercises.js';
import { addDays } from './cycle.js';
import { nice, portionName, dateText } from './ui.js';

const SPAN = 14; // days he looks back
const daysTo = (from, to = S.today()) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 864e5);
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const one = (n) => Math.round(n * 10) / 10;
const has = (...names) => T.profile().conditions.some((c) => names.includes(c));
// Calories and weight are no topic for these people. Their doctor decides.
const calm = () => has('eating', 'pregnant', 'breastfeeding');
const drinks = () => !has('kidney', 'heart');

// ---------- the weight ----------
// state: none, new (too little to say), reached, good, slow, flat, away, fast
export function wayNow() {
  const p = T.profile();
  const plan = T.plan();
  const out = { has: T.hasWeight(), goal: p.goal, way: wayOf(p.goal), name: GOALS[p.goal].name, plan };
  if (!out.has) return { ...out, state: 'none' };
  const now = T.weightNow();
  const list = T.weights().filter((w) => daysTo(w.day) <= 28);
  const far = list.length > 1 ? daysTo(list[0].day, list.at(-1).day) : 0;
  const perWeek = far >= 7 ? weightTrend(list) * 7 : null;
  const from = p.startWeight ?? now;
  const goalKg = out.way === 'maintain' ? null : plan.goalKg ?? p.goalWeight ?? null;
  Object.assign(out, { now, from, by: one(now - from), perWeek, goalKg, left: goalKg ? one(Math.abs(goalKg - now)) : null, ago: T.weights().length ? daysTo(T.weights().at(-1).day) : null, band: bmiBand(bmi(now, p.height)), far });
  const sign = { lose: -1, gain: 1 }[out.way];
  if (sign && p.goalWeight && (now - p.goalWeight) * sign >= 0) return { ...out, state: 'reached' };
  if (perWeek === null) return { ...out, state: 'new' };
  if (Math.abs(perWeek) > (plan.fast ? 1.25 : 1)) return { ...out, state: 'fast' };
  if (!sign) return { ...out, state: Math.abs(perWeek) <= 0.2 ? 'good' : 'away' };
  const right = perWeek * sign;
  const asked = Math.abs(plan.change) || 0.25;
  return { ...out, state: right >= asked * 0.5 ? 'good' : right > 0.08 ? 'slow' : right >= -0.1 ? 'flat' : 'away' };
}
const speed = (w) => `${one(Math.abs(w.perWeek)) || 'less than 0.1'} kg a week`;
const weeksLeft = (w) => { const n = Math.ceil(w.left / Math.abs(w.perWeek)); return n <= 104 ? ` At this speed it is about ${n} ${n === 1 ? 'week' : 'weeks'}.` : ''; };

// Where the person stands, in two or three sentences
export function wayText(w = wayNow()) {
  if (w.state === 'none') return 'Your weight is not here yet. Add it once, and from then on I watch the way with you.';
  if (calm()) return `Your last weight is ${w.now} kg. Right now your body needs good food and rest, not a weight goal. Your doctor knows best what weight is right for you.`;
  const so = Math.abs(w.by) < 0.1 ? `You have ${w.now} kg now, the same as at the start.` : `You started with ${w.from} kg, now you have ${w.now} kg. That is ${Math.abs(w.by)} kg ${w.by < 0 ? 'less' : 'more'}.`;
  const moved = `${so}${w.left && w.state !== 'reached' ? ` ${w.left} kg to go to your goal of ${w.goalKg} kg.` : ''}`;
  const verb = w.way === 'gain' ? 'gain' : 'lose';
  if (w.state === 'reached') return `${moved} You reached your goal! I am so proud. Now we keep it: about ${nice(w.plan.target)} calories a day.`;
  if (w.state === 'new') return `${moved} Write your weight once a week, in the morning. After the next one I can tell how fast you move.`;
  if (w.state === 'fast') return `${moved} It changes by ${speed(w)}, and that is too fast. Please eat all the calories of your plan, ${nice(w.plan.target)} a day. If you did not plan this, see a doctor.`;
  if (w.way === 'maintain') return `${moved} ${w.state === 'good' ? 'It stays steady, just what you want.' : `It ${w.perWeek > 0 ? 'goes up' : 'goes down'} by ${speed(w)}. A small change in food or moving brings it back.`}`;
  if (w.state === 'good') return `${moved} You ${verb} ${speed(w)}, a healthy speed.${weeksLeft(w)}`;
  if (w.state === 'slow') return `${moved} You ${verb} ${speed(w)}, slower than your plan. One small change can speed it up.`;
  if (w.state === 'flat') return `${moved} In the last ${w.far} days it stood still. That happens to everyone, and one small change gets it moving.`;
  return `${moved} In the last weeks it went the other way, by ${speed(w)}. No worry, we find out why.`;
}

// ---------- what slows it down ----------
const treats = (() => { const tabs = new Map(tabsOf(FOODS, 'lunch')); return new Set([...tabs.get('Junk food'), ...tabs.get('Sweets'), ...tabs.get('Sandwiches').filter((f) => f.better)].filter((f) => f.treat || (!f.home && !f.recipe)).map((f) => f.id)); })();
const SWEET_CUPS = new Set([...SWEET_DRINK_IDS, 'chai', 'coffee', 'nimbupani', 'filtercoffee']);
const aMonth = (kcal) => { const kg = one((Math.abs(kcal) * 30) / KCAL_PER_KG); return `${kg} kg a month`; };
const isStrength = (id) => !!EXERCISE[id] && !EXERCISE[id].group;
const FULL_DAY = 600; // calories, less means the day was not written down

// Since when the person writes things down
export function knownFor() {
  const first = ['food', 'water', 'weight', 'workout', 'steps'].map((kind) => S.list(kind)[0]?.day).filter(Boolean).sort()[0];
  return first ? daysTo(first) : 0;
}

// The findings of the last two weeks, the one that matters most first: { id, title, say, fix, do }
export function findings() {
  if (knownFor() < 4) return [];
  const p = T.profile();
  const w = wayNow();
  const { plan } = w;
  const days = Array.from({ length: SPAN }, (_, i) => addDays(S.today(), i - SPAN)); // today is not over yet
  const span = Math.min(SPAN, knownFor());
  const out = [];
  const add = (size, id, title, say, fix, act) => out.push({ size, id, title, say, fix, do: act });
  const food = ['Open my food', 'open', 'food'];
  const move = ['Open my exercise', 'open', 'move'];
  const quiet = calm();

  // Food
  const rows = days.map((day) => ({ day, list: T.eaten(day), ...T.eatenTotal(day) }));
  const full = rows.filter((r) => r.kcal >= FULL_DAY);
  const eat = mean(full.map((r) => r.kcal));
  const over = eat - plan.target;
  if (!quiet && span >= 7 && full.length < span * 0.5) {
    add(60, 'nofood', 'Food is not written down', `I see your food on only ${full.length} of the last ${span} days, so the calories are a guess.`, 'Write down every meal for one week, also chai, oil and small snacks.', food);
  }
  if (!quiet && full.length >= 3) {
    const lots = plan.target * 0.08;
    if (over > lots && w.way !== 'gain') {
      const fine = w.state === 'good' && w.way === 'lose'; // the scale is right, whatever the notes say
      add(fine ? 40 : 100 + over / 10, 'over', 'More food than your plan', `You eat about ${nice(eat)} calories a day, ${nice(over)} more than your plan. ${fine ? 'Your weight still goes the right way, so it is no big problem.' : `${w.way === 'lose' ? 'That can cost you' : 'That adds'} about ${aMonth(over)}.`}`, over > 350 ? 'Take half the rice, one roti less at lunch and dinner, and fill up with sabzi, dal and salad.' : 'Take one roti less, or half a bowl of rice less, and fill up with sabzi, dal and salad.', food);
    }
    if (over < -lots && w.way === 'gain') add(110 - over / 10, 'under', 'Too little food to grow', `You eat about ${nice(eat)} calories a day, ${nice(-over)} less than your plan. Without them the weight cannot go up.`, 'Add one more snack: banana shake, peanuts, or paneer with roti.', food);
    if (w.way !== 'gain' && eat < Math.min(plan.floor, plan.target * 0.8)) add(150, 'little', 'Too little food', `You eat about ${nice(eat)} calories a day. That is less than your body needs: you lose muscle, feel weak, and get very hungry later.`, `Eat your full plan of ${nice(plan.target)} calories.`, food);
    const isEnd = (r) => T.weekday(r.day) > 4;
    const [end, week] = [full.filter(isEnd), full.filter((r) => !isEnd(r))];
    const more = mean(end.map((r) => r.kcal)) - mean(week.map((r) => r.kcal));
    if (w.way === 'lose' && end.length >= 2 && week.length >= 3 && more > 350 && mean(end.map((r) => r.kcal)) > plan.target * 1.08) add(85, 'weekend', 'Weekends are much bigger', `On Saturday and Sunday you eat about ${nice(more)} calories more than on other days. Two big days can use up the work of five good ones.`, 'Keep one cheat meal, not a cheat weekend.', ['Plan my cheat meal', 'open', 'food']);
    const extra = full.flatMap((r) => r.list.filter((x) => treats.has(x.data.food) && !T.isCheat(x.data.meal, r.day)));
    const often = new Set(extra.map((x) => x.day)).size;
    if (often > full.length * 0.3 && often >= 2) {
      const kcal = extra.reduce((n, x) => n + x.data.kcal, 0) / full.length;
      const top = [...extra.reduce((m, x) => m.set(x.data.name, (m.get(x.data.name) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0][0];
      add(65 + kcal / 10, 'treats', 'Junk food and sweets often', `They were there on ${often} of ${full.length} days, most of all ${top}. That is about ${nice(kcal)} calories a day.`, 'Have them once a week as your cheat meal. On other days take fruit, chana or makhana.', food);
    }
    const cups = full.flatMap((r) => r.list.filter((x) => SWEET_CUPS.has(x.data.food)));
    const cupKcal = cups.reduce((n, x) => n + x.data.kcal, 0) / full.length;
    if (cupKcal > 120 && w.way !== 'gain') add(55 + cupKcal / 10, 'cups', 'Calories in your glass', `Sweet chai, coffee and cold drinks bring about ${nice(cupKcal)} calories a day, and they do not fill you up.`, 'Take less sugar each week, and water or chaas in place of cold drinks.', food);
  }
  if (full.length >= 3 && !has('kidney')) {
    const protein = mean(full.map((r) => r.protein));
    if (protein < plan.macros.protein * 0.75) add(['tone', 'muscle', 'gain'].includes(p.goal) ? 95 : 70, 'protein', 'Too little protein', `You get about ${Math.round(protein)} g a day and need ${plan.macros.protein} g. Protein keeps your muscles and keeps you full.`, `Add ${p.diet === 'vegan' ? 'dal, tofu or soya' : 'dal, soya, paneer or curd'} to two meals.`, food);
  }

  const skips = days.flatMap((d) => ['breakfast', 'lunch', 'dinner'].filter((slot) => T.isSkipped(slot, d)));
  if (!quiet && skips.length >= 3) { const most = ['breakfast', 'lunch', 'dinner'].sort((a, b) => skips.filter((x) => x === b).length - skips.filter((x) => x === a).length)[0]; add(65, 'skipped', 'Skipped meals', `You skipped ${skips.length} meals in the last ${span} days, mostly ${most}. Later the hunger is bigger, and you may eat more.`, 'Eat something small in place of nothing, like a fruit or some roasted chana.', food); }

  // Moving
  const sport = days.flatMap((d) => T.workouts(d).filter((r) => !r.data.pause));
  const active = new Set(sport.map((r) => r.day)).size;
  const walked = days.map((d) => S.get(`steps:${d}`)?.n).filter((n) => n > 0);
  const steps = mean(walked);
  if (span >= 7 && !quiet) {
    const planned = days.filter((d) => T.planOn(d).list.length > 0);
    const missed = planned.filter((d) => !sport.some((r) => r.day === d));
    if (planned.length >= 3 && missed.length > planned.length * 0.4) add(75, 'missed', 'Planned workouts left out', `${missed.length} of ${planned.length} planned workouts did not happen.`, 'Make them shorter. 15 minutes that happen are better than 60 that do not.', move);
    else if (active < span / 7 && (!walked.length || steps < 6000)) add(72, 'sitting', 'Very little moving', `You moved on ${active} of the last ${span} days${walked.length ? `, with about ${nice(steps)} steps` : ''}.${T.hasWeight() ? ` A brisk walk of 30 minutes burns about ${kcalIn('brisk', 30, T.weightNow())} calories at your weight.` : ''}`, 'Start with a walk after lunch or dinner.', move);
    const strong = new Set(sport.filter((r) => mainOf(r.data.items || []).some((i) => isStrength(i.id))).map((r) => r.day)).size;
    if (['muscle', 'gain', 'tone'].includes(p.goal) && strong < (span / 7) * 1.5) add(88, 'strength', 'Too little strength exercise', `Strength exercise was there on ${strong} of the last ${span} days. ${p.goal === 'tone' ? 'Without it the body loses muscle together with fat.' : 'Without it, extra food turns into fat and not into muscle.'}`, 'Do it on 2 or 3 days a week.', ['Make my workout', 'makeworkout']);
    if (['active', 'very'].includes(p.activity) && active < (span / 7) * 2 && (!walked.length || steps < 7000) && w.way === 'lose' && ['slow', 'flat', 'away'].includes(w.state)) add(90, 'activity', 'Your target may be too high', `In your profile you are "${ACTIVITY[p.activity].label.toLowerCase()}", but I see exercise on ${active} of ${span} days.`, 'If your work is not hard on the body, choose a calmer day in your profile. Then your calories fit again.', ['Open my profile', 'open', 'settings']);
  }

  // Sleep, water, and the weight itself
  const slept = days.map((d) => S.get(`sleep:${d}`)?.n).filter((n) => n > 0);
  if (slept.length >= 3 && mean(slept) < 6.5) add(58, 'sleep', 'Too little sleep', `You sleep about ${one(mean(slept))} hours. With short nights you get hungrier and feel like eating sweets.`, 'Go to bed 30 minutes earlier.', ['Rain sound', 'calm', 'rain']);
  const drank = days.map(T.water).filter(Boolean);
  if (drinks() && drank.length >= 3 && mean(drank) < T.goalWater() * 0.6) add(35, 'water', 'Too little water', `You drink about ${one(mean(drank) / 1000)} of ${one(T.goalWater() / 1000)} litres. Thirst often feels like hunger.`, 'One glass before every meal.', ['I drank 1 glass', 'water']);
  if (!quiet) {
    if (w.state === 'fast') add(200, 'fast', 'Your weight changes too fast', `It changes by ${speed(w)}. More than 1 kg a week costs muscle and can make you ill.`, `Eat all ${nice(plan.target)} calories of your plan. See a doctor if you did not plan this.`, food);
    if (w.has && w.ago > 10 && w.way !== 'maintain') add(45, 'noweight', 'No new weight', `The last weight is ${w.ago} days old, so nobody can see if the plan works.`, 'Once a week, in the morning, before breakfast.', ['Add my weight', 'weight']);
    if (['flat', 'slow', 'away'].includes(w.state) && w.way === 'lose' && full.length >= span * 0.5 && Math.abs(over) <= plan.target * 0.08) add(80, 'hidden', 'Some food is not counted', 'On paper your calories fit, but the weight does not follow. Mostly it is oil, bigger bowls, tasting while cooking, or chai.', 'Measure oil with a spoon and rice with a bowl for one week.', food);
    const low = weightAtBmi(18.5, p.height);
    if (w.has && w.way === 'lose' && p.goalWeight && p.goalWeight < low) add(120, 'goal', 'Your goal is too low', `${p.goalWeight} kg is below the healthy range for your height.`, `Choose ${w.plan.range[0]} kg or more.`, ['Open my profile', 'open', 'settings']);
    if (w.has && w.way === 'lose' && w.now < low) add(190, 'thin', 'You do not need to lose weight', 'Your weight is already below the healthy range for your height.', 'Choose "Stay the same" or "Gain weight" as your goal.', ['Open my profile', 'open', 'settings']);
  }
  return out.sort((a, b) => b.size - a.size);
}

// What goes well, to say first
export function good(share = true) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(S.today(), i - 7));
  const plan = T.plan();
  const full = days.map(T.eatenTotal).filter((t) => t.kcal >= FULL_DAY);
  const active = days.filter((d) => T.workouts(d).some((r) => !r.data.pause)).length;
  const w = wayNow();
  if (share && w.state === 'good' && !calm()) return w.way === 'maintain' ? 'your weight is steady' : `your weight moves the right way, ${speed(w)}`;
  if (active >= 3) return `you moved on ${active} days this week`;
  if (full.length >= 3 && mean(full.map((t) => t.protein)) >= plan.macros.protein * 0.9) return 'your protein is right';
  if (days.filter((d) => T.water(d) >= T.goalWater() * 0.8).length >= 4) return 'you drink enough water';
  if (full.length >= 4) return 'you write down your food, and that is the hardest part';
  return 'you are here and you want to know it, that is a strong start';
}

// What a language model hears about these answers later, without a number of the body
const TOLD = ['I told you what slows the goal down. The points are in APP FACTS.', 'I told you how your weight is going.'];
// "What am I doing wrong?"
export function mistakesAnswer() {
  if (knownFor() < 4) return { reply: 'I do not know you long enough yet. Write down your food, water and weight for one week, and I tell you exactly what helps and what slows you down.', open: 'food', own: true, told: TOLD[0] };
  const list = findings().slice(0, 3);
  if (!list.length) return { reply: `I looked at your last two weeks and found nothing that slows you down. ${T.hasWeight() ? wayText() : 'Just go on like this!'}`, open: 'progress', own: true, told: TOLD[0] };
  const lead = `What goes well: ${good()}. ${list.length === 1 ? 'One thing slows you down' : `${list.length} things slow you down`}:`;
  return { reply: `${lead}\n\n${list.map((f, i) => `${list.length > 1 ? `${i + 1}. ` : ''}${f.title}. ${f.say} ${f.fix}`).join('\n\n')}${list.length > 1 ? '\n\nLet us start with the first one only.' : ''}`, does: [list[0].do], open: 'progress', own: true, told: TOLD[0] };
}
export const wayAnswer = () => { const w = wayNow(); return { reply: wayText(w), own: true, told: TOLD[1], ...(w.state === 'none' ? { does: [['Add my weight', 'weight']] } : ['slow', 'flat', 'away'].includes(w.state) && !calm() ? { does: [['What should I improve?', 'insight']] } : { open: 'progress' }) }; };

// ---------- a new weight ----------
// The last weight, when the new one is too far from it to be true.
export function oddWeight(kg) {
  const last = T.weights().at(-1);
  if (!last) return null;
  const weeks = Math.max(0, daysTo(last.day)) / 7;
  return Math.abs(kg - last.kg) > Math.max(3, last.kg * 0.04) + weeks * 1.2 ? last.kg : null;
}
// What he says after a weight was written. `before` is the one it follows.
export function afterWeight(kg, before) {
  const w = wayNow();
  if (calm()) return 'Thank you, I wrote it down. Any number is okay.';
  if (w.state === 'reached') return `${kg} kg. You reached your goal! I am jumping!`;
  if (w.state === 'fast') return `${kg} kg. That is going too fast. Please eat your full plan, ${nice(w.plan.target)} calories a day.`;
  if (!before) return w.left ? `${kg} kg, and ${w.left} kg to go. We take it week by week.` : `${kg} kg. Now I know where we start.`;
  const by = one(kg - before);
  const sign = { lose: -1, gain: 1 }[w.way] || 0;
  if (Math.abs(by) < 0.1) return sign ? 'The same as last time. That is normal, look at the weeks and not at the days.' : 'The same as last time, just what you want.';
  if (!sign) return Math.abs(by) <= 1 ? 'Steady. Small ups and downs are only water.' : `${Math.abs(by)} kg ${by < 0 ? 'less' : 'more'} than last time. Let us watch it next week.`;
  if (by * sign > 0) return `${Math.abs(by)} kg ${by < 0 ? 'less' : 'more'}, the right way! ${w.left ? `${w.left} kg to go.` : 'Well done!'}`;
  return `${Math.abs(by)} kg ${by < 0 ? 'less' : 'more'} than last time. One day says little, it can be water or salt. Your week counts.`;
}

// ---------- ideas that fit the goal ----------
const WHY_FOOD = { lose: 'Enough protein to stay full, and few calories.', tone: 'Much protein for few calories.', gain: 'More calories in the same bowl.', muscle: 'Much protein to build muscle.', fit: 'Energy for moving.', healthy: 'Fibre and real food.', maintain: 'It fits what your body uses.' };
// A whole meal within the calories that are left, chosen like the diet plan does
export function mealIdeaFor(slot) {
  const day = S.today();
  const { left } = T.room(slot, day);
  if (left < 40) return null;
  const items = (T.mealIdea(slot, day) || []).filter((i) => FOOD[i.id]);
  const kcal = items.reduce((n, i) => n + scaled(FOOD[i.id], i.qty).kcal, 0);
  if (!items.length || kcal > left + 15) return null;
  return { reply: `For ${PARTS[slot].name.toLowerCase()} I would take ${items.map((i) => portionName(FOOD[i.id], i.qty)).join(', ')}. That is ${nice(kcal)} calories. ${WHY_FOOD[T.profile().goal]} Shall I plan it?`, actions: items.map((i) => ({ type: 'plan', food: i.id, qty: i.qty, meal: slot, day })) };
}
// The best foods for the goal, from what the person likes
export const bestFoods = (n = 4) => { const p = T.profile(); const all = [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])].filter((f) => f.recipe && !f.home && f.kcal >= 90 && f.tags.every((t) => p.likes.includes(t)) && ['bowl', 'plate'].includes(f.unit)); return (GOALS[p.goal].best ? bestFor(p.goal, all) : all).slice(0, n); };

// "Can I eat pizza?" Nothing is forbidden, he says how it fits into the day.
export function mayEat(food, qty = 1) {
  const kcal = Math.round(food.kcal * qty);
  const left = T.plan().target - T.eatenTotal(S.today()).kcal;
  const what = portionName(food, qty);
  if (calm()) return `Yes, if you feel like it. Eat it slowly and enjoy it.`;
  const treat = treats.has(food.id) || SWEET_CUPS.has(food.id);
  const lighter = treat && food.swap && FOOD[food.swap] ? ` Lighter: ${FOOD[food.swap].name}, ${FOOD[food.swap].kcal} calories.` : '';
  if (kcal > left) return `${what} has ${nice(kcal)} calories, and ${left > 0 ? `${nice(left)} are left today` : 'today is already full'}. ${left > kcal * 0.45 ? 'Half of it fits.' : 'Tomorrow is better, or keep it for your cheat meal.'}${lighter}`;
  if (!treat) return `Yes! ${what} has ${nice(kcal)} calories, and you have ${nice(left)} left today.${GOALS[T.profile().goal].way === 'gain' ? ' Good for your goal.' : ''}`;
  return `Yes, it fits: ${what} has ${nice(kcal)} calories of the ${nice(left)} left today. Not every day, though, it does little for your goal.${lighter}`;
}

// Which exercise fits the goal, with what it burns at this weight
export function moveIdea() {
  const p = T.profile();
  const w = wayNow();
  const cardio = ['brisk', 'walk', 'yoga'].find((id) => canDo(CARDIO_BY_ID[id], p.conditions));
  const kg = T.weightNow();
  const burn = `${CARDIO_BY_ID[cardio].name} for 30 minutes${w.has ? ` burns about ${kcalIn(cardio, 30, kg)} calories at your ${kg} kg` : ''}`;
  const heavy = w.has && bmi(kg, p.height) >= 30 ? ' No jumping for now, your knees will thank you.' : '';
  const say = { lose: `To lose weight, walk on most days and do strength exercise on 2 days, so you lose fat and not muscle. ${burn}.`, tone: `To get toned, strength exercise on 3 days comes first, and walking on the others. ${burn}.`, gain: 'To gain in a good way, do strength exercise on 3 days and only short walks. Then the food builds muscle.', muscle: 'To build muscle, train every body part twice a week, 3 sets, and make it a little harder each week. Rest a day between.' }[p.goal] || `To stay fit, move 30 minutes on 5 days, and do strength exercise on 2 of them. ${burn}.`;
  return { reply: `${say}${heavy}${p.conditions.length ? ' Please ask your doctor before you start something new.' : ''}`, does: [['Make my workout', 'makeworkout']] };
}

// ---------- for a language model ----------
// These say something about the weight, so they go out only with the person's yes.
const FROM_WEIGHT = new Set(['fast', 'noweight', 'hidden', 'activity', 'goal', 'thin']);
export function knows(share) {
  const list = findings().filter((f) => share || !FROM_WEIGHT.has(f.id)).slice(0, 4).map((f) => `${f.title}: ${share ? f.say : f.say.replace(/ A brisk walk .* at your weight\./, '')} Helps: ${f.fix}`);
  const w = wayNow();
  return [
    `Goes well: ${good(share)}`,
    `What slows the goal down, worked out by the app, most important first: ${list.join(' | ') || (knownFor() < 4 ? 'not known yet, the person is new' : 'nothing found')}`,
    share && w.has && `Weight: ${wayText(w)} Last weights: ${T.weights().slice(-8).map((x) => `${dateText(x.day)} ${x.kg} kg`).join(', ') || 'only the start'}. Planned change: ${one(T.plan().change)} kg a week.`,
    share && T.plan().fast && `The person chose the speed Fast. Every day: eat ${T.plan().target} calories, not less, and burn ${T.plan().move} calories with exercise, such as ${T.plan().moveMins} minutes of brisk walking. Help them to do that, and never advise to eat less than this.`,
    !share && 'The weight is known to the app but not shared with you. When it matters, say that they can ask "how is my weight?" here, or switch on "Knows my weight, health and period" in Settings.',
  ].filter(Boolean);
}

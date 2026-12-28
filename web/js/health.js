// Every number the app gives about calories, weight and water is worked out here.
// Sources are listed in SOURCES and shown in the app under Settings.

import { GOALS, wayOf } from './goals.js';

export const KCAL_PER_KG = 7700;
export const FLOOR = { f: 1200, m: 1500 };
export const MAX_PACE = 0.5; // kg a week

export const ACTIVITY = {
  sitting: { factor: 1.2, label: 'Mostly sitting', hint: 'Desk work, little walking' },
  light: { factor: 1.375, label: 'Lightly active', hint: 'Walks or light exercise 1 to 3 days a week' },
  active: { factor: 1.55, label: 'Active', hint: 'Exercise 3 to 5 days a week' },
  very: { factor: 1.725, label: 'Very active', hint: 'Hard exercise most days, or physical work' },
};

export const CONDITIONS = {
  pregnant: 'Pregnant',
  breastfeeding: 'Breastfeeding',
  diabetes: 'Diabetes',
  heart: 'Heart or blood pressure problem',
  kidney: 'Kidney problem',
  thyroid: 'Thyroid problem',
  eating: 'Eating disorder, now or before',
  joints: 'Knee, back or joint pain',
};

export const SOURCES = [
  { what: 'BMR (Mifflin-St Jeor formula)', who: 'Mifflin et al., Am J Clin Nutr, 1990', url: 'https://doi.org/10.1093/ajcn/51.2.241' },
  { what: 'How exact that formula is', who: 'Frankenfield et al., J Am Diet Assoc, 2005 (PubMed)', url: 'https://doi.org/10.1016/j.jada.2005.02.005' },
  { what: 'Weight prediction: a lighter body burns less', who: 'Hall et al., The Lancet, 2011 (PubMed)', url: 'https://doi.org/10.1016/S0140-6736(11)60812-X' },
  { what: 'Safe speed of weight loss: half a kilo a week', who: 'ICMR guidelines, reported by The Week', url: 'https://www.theweek.in/web-stories/health-lifestyle/2024/05/18/rapid-weight-loss-in-mind-heres-what-icmr-guidelines-suggest.html' },
  { what: 'Lowest daily calories: 1,200 for women, 1,500 for men', who: '2013 AHA/ACC/TOS obesity guideline, reported by Healio', url: 'https://www.healio.com/news/endocrinology/20131220/et1113ryan_10_3928_1081_597x_20131101_12_1319524' },
  { what: 'BMI ranges for Indian adults', who: 'ICMR-NIN dietary guidelines', url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf' },
  { what: 'Protein for building muscle: about 1.6 g for each kilo', who: 'Morton et al., Br J Sports Med, 2018 (PubMed)', url: 'https://doi.org/10.1136/bjsports-2017-097608' },
  { what: 'Waist of Indian adults: the health risk is high from 80 cm for women and 90 cm for men', who: 'Misra et al., Int J Obes, 2006 (PubMed)', url: 'https://doi.org/10.1038/sj.ijo.0803111' },
  { what: 'Weekly exercise: 150 minutes or more', who: 'World Health Organization', url: 'https://www.who.int/News-Room/Fact-Sheets/Detail/Physical-Activity' },
  { what: 'Calories burned in exercise', who: '2024 Adult Compendium of Physical Activities', url: 'https://pacompendium.com/adult-compendium/' },
  { what: 'Normal period length and gap', who: 'Merck Manual, normal menstrual parameters', url: 'https://www.merckmanuals.com/professional/multimedia/table/normal-menstrual-parameters' },
  { what: 'Food values, checked against', who: 'Indian Nutrient Databank', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11277795' },
];

export const round = (n, step = 1) => Math.round(n / step) * step;
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function bmr({ sex, age, height }, weight) {
  return 10 * weight + 6.25 * height - 5 * age + (sex === 'm' ? 5 : -161);
}

export const bmi = (weight, height) => weight / (height / 100) ** 2;
export const weightAtBmi = (value, height) => value * (height / 100) ** 2;

export function bmiBand(value) {
  if (value < 18.5) return { id: 'under', label: 'Underweight' };
  if (value < 23) return { id: 'healthy', label: 'Healthy' };
  if (value < 27.5) return { id: 'over', label: 'Overweight' };
  return { id: 'obese', label: 'Obese' };
}

export const healthyRange = (height) => [
  Math.ceil(weightAtBmi(18.5, height) * 10) / 10,
  Math.floor(weightAtBmi(22.9, height) * 10) / 10,
];

const has = (profile, name) => (profile.conditions || []).includes(name);

// Full daily plan for one person. `tdeeShift` is the correction learned from real progress.
export function dailyPlan(profile, weight) {
  const base = bmr(profile, weight);
  const tdee = base * ACTIVITY[profile.activity].factor + (profile.tdeeShift || 0);
  const value = bmi(weight, profile.height);
  const floor = FLOOR[profile.sex];
  const notes = [];
  const doctor = [];
  let goal = wayOf(profile.goal);

  if (has(profile, 'pregnant') || has(profile, 'breastfeeding')) {
    if (goal !== 'maintain') goal = 'maintain';
    doctor.push('You need extra food now, not less. Ask your doctor how much. The number here is only your usual need.');
  }
  if (has(profile, 'eating') && goal === 'lose') {
    goal = 'maintain';
    doctor.push('I have not set a weight loss target. Please plan food and weight with your doctor.');
  }
  if (goal === 'lose' && value < 18.5) {
    goal = 'maintain';
    notes.push('Your weight is already below the healthy range, so losing more is not safe.');
  }
  if (goal === 'lose' && profile.goalWeight && bmi(profile.goalWeight, profile.height) < 18.5) {
    notes.push(`Your goal weight is too low. Keep it at ${healthyRange(profile.height)[0]} kg or more.`);
  }
  const reached = profile.goalWeight && (
    (goal === 'lose' && weight <= profile.goalWeight) || (goal === 'gain' && weight >= profile.goalWeight));
  if (reached) {
    notes.push('You have reached your goal weight. Your calories now keep you there.');
    goal = 'maintain';
  }

  const pace = clamp(GOALS[profile.goal]?.pace || profile.pace || 0.5, 0.1, MAX_PACE);
  const daily = (pace * KCAL_PER_KG) / 7;
  let target = tdee;
  if (goal === 'lose') {
    target = tdee - daily;
    if (target < floor) {
      target = Math.min(tdee, floor);
      notes.push('This is the safe limit, so your weight will drop slowly. Moving more helps.');
    }
  }
  if (goal === 'gain') target = tdee + daily;
  // A target the person typed in themselves is used, but never below the safe floor.
  if (profile.ownTarget && goal === wayOf(profile.goal)) {
    target = Math.max(profile.ownTarget, Math.min(tdee, floor), tdee - (MAX_PACE * KCAL_PER_KG) / 7);
    if (target > profile.ownTarget + 5) notes.push('Your own target was too low to be safe, so I raised it.');
  }
  target = round(target, 10);

  for (const [name, text] of [
    ['diabetes', 'You have diabetes. Check food changes with your doctor, above all if you take insulin or tablets.'],
    ['kidney', 'You have a kidney problem. Ask your doctor how much protein and water is right for you.'],
    ['heart', 'You have a heart or blood pressure problem. Ask your doctor before you start exercise.'],
    ['thyroid', 'A thyroid problem can change how many calories you burn. Trust your weekly progress more than the formula.'],
  ]) if (has(profile, name)) doctor.push(text);
  if (profile.age > 78) doctor.push('The formula was tested up to age 78. Please check these numbers with your doctor.');

  const change = ((target - tdee) * 7) / KCAL_PER_KG;
  const safeGoal = profile.goalWeight && Math.max(profile.goalWeight, goal === 'lose' ? healthyRange(profile.height)[0] : 0);
  const left = safeGoal ? safeGoal - weight : 0;
  const weeks = goal !== 'maintain' && left && Math.abs(change) > 0.02 && Math.sign(left) === Math.sign(change)
    ? Math.ceil(left / change) : null;

  return {
    bmr: round(base), tdee: round(tdee, 10), target, floor, goal, askedGoal: profile.goal, change, weeks, goalKg: goal !== 'maintain' && left ? safeGoal : null,
    bmi: Math.round(value * 10) / 10, band: bmiBand(value), range: healthyRange(profile.height),
    macros: macros(profile, weight, target, goal), notes, doctor,
  };
}

export function macros(profile, weight, target, goal) {
  // Above a healthy weight, protein follows the weight at BMI 23 so it does not grow with body fat.
  const base = Math.min(weight, Math.max(weightAtBmi(23, profile.height), weight * 0.75));
  // Where the plan could not follow the goal, for safety, the protein is the usual one.
  const kind = GOALS[profile.goal]?.way === goal || ['tone', 'muscle'].includes(profile.goal) && !['pregnant', 'breastfeeding', 'eating'].some((c) => has(profile, c)) ? profile.goal : goal;
  const { protein: usual } = GOALS[kind];
  const perKg = has(profile, 'kidney') ? 0.8 : usual;
  const protein = Math.min(base * perKg, (target * (usual >= 1.6 ? 0.3 : 0.25)) / 4);
  const fat = (target * 0.28) / 9;
  const carbs = (target - protein * 4 - fat * 9) / 4;
  return { protein: round(protein), fat: round(fat), carbs: round(carbs), fibre: 25 };
}

export const waterGoal = (profile) => profile.waterGoal || (profile.sex === 'm' ? 2500 : 2000);

// Calories burned on top of what the body would have used at rest.
export const burned = (met, weight, minutes) => round(((met - 1) * weight * minutes) / 60);

// A walk or run from its distance and time: steps and calories for this height and weight. One of the two is enough, then it is a
// normal walk of 5 km an hour. MET values for each speed: 2024 Adult Compendium. null when nobody can go that far in that time.
const SPEEDS = [[2, 2.1], [3.5, 2.8], [5, 3.8], [6, 4.8], [6.8, 5.5], [7.4, 7.5], [8, 8.5], [9.7, 9.3], [11.3, 11], [12.9, 12], [16, 14.8]];
export const NORMAL_SPEED = 5;
export const strideKm = (height) => height * 0.00000414;
export function walkOf({ km, mins }, height, weight) {
  if (!(km > 0) && !(mins > 0)) return null;
  const far = km > 0 ? km : (mins / 60) * NORMAL_SPEED;
  const time = mins > 0 ? mins : (km / NORMAL_SPEED) * 60;
  const speed = far / (time / 60);
  if (speed > 16 || speed < 1 || far > 100 || time > 1200) return null;
  const at = SPEEDS.findIndex(([v]) => v >= speed);
  const [[v1, m1], [v2, m2]] = at > 0 ? [SPEEDS[at - 1], SPEEDS[at]] : [SPEEDS[0], SPEEDS[1]];
  const met = at > 0 ? m1 + ((m2 - m1) * (speed - v1)) / (v2 - v1) : m1;
  // A runner takes longer steps, not more than about 170 in a minute.
  const steps = Math.min(far / strideKm(height), time * 170);
  return { km: Math.round(far * 100) / 100, mins: Math.max(1, Math.round(time)), speed, run: speed >= 7, steps: Math.round(steps / 10) * 10, kcal: burned(met, weight, time) };
}

// The activity level already holds some exercise. Only what goes beyond it is extra, so nothing is counted twice.
export const countedExercise = (profile, weight) => round((ACTIVITY[profile.activity].factor - ACTIVITY.sitting.factor) * bmr(profile, weight), 5);
export const extraBurn = (profile, weight, kcal) => Math.max(0, kcal - countedExercise(profile, weight));

// How long until the goal weight when eating `food` calories a day and burning `extra` on top of the usual day.
// The body needs less as weight drops, so food moves down with it, but never below the safe floor.
export function forecast(profile, weight, { food, extra = 0 }) {
  const plan = dailyPlan(profile, weight);
  if (!plan.goalKg) return null;
  const down = plan.goal === 'lose';
  const most = (MAX_PACE * KCAL_PER_KG) / 7;
  const need = (kg) => bmr(profile, kg) * ACTIVITY[profile.activity].factor + (profile.tdeeShift || 0);
  const asked = down ? need(weight) + extra - food : food - need(weight) - extra;
  const fast = asked > most * 1.03;
  const gap = Math.min(asked, most);
  const out = { gap: round(asked), perWeek: (gap * 7) / KCAL_PER_KG, fast, days: null, goalKg: plan.goalKg };
  if (gap < 20) return out;
  let kg = weight;
  for (let day = 1; day <= 1500; day++) {
    kg += ((down ? -1 : 1) * (down ? Math.min(gap, need(kg) + extra - Math.min(food, plan.floor)) : gap)) / KCAL_PER_KG;
    if (down ? kg <= plan.goalKg : kg >= plan.goalKg) { out.days = day; break; }
  }
  return out;
}

const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);

// Straight-line trend of weight in kg a day.
export function weightTrend(points) {
  if (points.length < 2) return null;
  const xs = points.map((p) => dayNumber(p.day));
  const ys = points.map((p) => p.kg);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const bottom = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  if (!bottom) return null;
  return xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / bottom;
}

// What following the plan does to the weight, day by day. Each row is { day, food, ready, exercise }, from today on.
// - A day without a finished food plan counts as an average planned day. No finished day at all gives null.
// - After the last planned workout the workouts of the first week come again.
// - Exercise that the activity level counts already is not counted twice.
// - A lighter body burns less: about 24 calories a day for each kilo (Hall 2011), so the loss slows down.
// - `low` and `high`: the formula for what a body burns is right within about 10% for most people (Frankenfield 2005).
export const LESS_PER_KG = 24;
// - `extra`: calories more each day, eaten less or walked off on top of the plan.
export function planOutlook(rows, { tdee, weight, counted = 0, extra = 0 }) {
  const ready = rows.filter((r) => r.ready);
  if (!ready.length) return null;
  const usual = ready.reduce((sum, r) => sum + r.food, 0) / ready.length;
  const last = rows.map((r) => r.exercise > 0).lastIndexOf(true);
  const moves = rows.map((r, i) => (i > last && i >= 7 ? rows[i % 7].exercise : r.exercise));
  const inside = Math.min(counted, moves.reduce((a, b) => a + b, 0) / rows.length);
  const run = (part) => {
    let kg = weight;
    return rows.map((r, i) => {
      const eat = r.ready ? r.food : usual;
      const body = (tdee - inside) * part - (weight - kg) * LESS_PER_KG;
      const gap = body + moves[i] + extra - eat;
      kg -= gap / KCAL_PER_KG;
      return { day: r.day, own: r.ready && moves[i] === r.exercise, eat, body, exercise: moves[i], burn: body + moves[i], gap, kg };
    });
  };
  const days = run(1);
  const mean = (key) => days.reduce((n, d) => n + d[key], 0) / days.length;
  const lost = (list) => weight - list.at(-1).kg;
  return { days, eat: mean('eat'), burn: mean('burn'), body: mean('body'), exercise: mean('exercise'), kg: lost(days), low: lost(run(0.9)), high: lost(run(1.1)) };
}

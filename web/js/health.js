// Every number the app gives about calories, weight and water is worked out here.
// Sources are listed in SOURCES and shown in the app under Settings.

import { GOALS, wayOf } from './goals.js';

export const KCAL_PER_KG = 7700;
export const FLOOR = { f: 1200, m: 1500 };
export const MAX_PACE = 0.5; // kg a week
// Fast, 1 kg a week: only to lose weight, and only for healthy adults above a healthy weight. Food gives the first part,
// moving the rest, so nobody eats far too little. 500 to 750 calories less a day is the advice of the 2013 AHA/ACC/TOS guideline.
export const FAST = 1;
const LESS = { usual: (MAX_PACE * KCAL_PER_KG) / 7, fast: 750 };
const BRISK = 4.8; // MET of a brisk walk, 6 km an hour
const CARBS_LEAST = 130; // grams a day
const WALK_MOST = 60; // minutes a day that are asked for
const SLOW_ONLY = ['pregnant', 'breastfeeding', 'eating', 'diabetes', 'heart', 'kidney', 'fattyliver', 'uric', 'scanty'];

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
  { what: 'Fast weight loss: not more than 1 to 2 pounds (about 0.5 to 1 kilo) a week', who: 'US Centers for Disease Control and Prevention', url: 'https://www.cdc.gov/healthy-weight-growth/losing-weight' },
  { what: 'Lowest daily calories: 1,200 for women, 1,500 for men', who: '2013 AHA/ACC/TOS obesity guideline, reported by Healio', url: 'https://www.healio.com/news/endocrinology/20131220/et1113ryan_10_3928_1081_597x_20131101_12_1319524' },
  { what: 'BMI ranges for Indian adults', who: 'ICMR-NIN dietary guidelines', url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf' },
  { what: 'Which weight protein is counted from: the healthy weight and a quarter of the kilos above it', who: 'Hong and Ko, Nutrients, 2027', url: 'https://www.mdpi.com/2072-6643/19/1/96' },
  { what: 'Protein while losing weight: above 1.3 g for each kilo keeps the muscles, under 1.0 g they shrink', who: 'Clin Nutr ESPEN, 2024 (PubMed)', url: 'https://pubmed.ncbi.nlm.nih.gov/39002131/' },
  { what: 'Protein for Indians: 0.83 g for each kilo, 1 g with mostly roti, rice and dal. More in pregnancy and while breastfeeding', who: 'ICMR-NIN, 2020', url: 'https://www.nin.res.in/rdabook/brief_note.pdf' },
  { what: 'Protein from age 65', who: 'PROT-AGE group, J Am Med Dir Assoc, 2013 (PubMed)', url: 'https://doi.org/10.1016/j.jamda.2013.05.021' },
  { what: 'Protein with a kidney problem: 0.8 g for each kilo', who: 'KDIGO guideline, 2024, explained by NephJC', url: 'https://www.nephjc.com/news/kdigo-ckd-part2' },
  { what: 'Fat under 30% of the calories, fibre 25 g or more', who: 'World Health Organization, 2023', url: 'https://www.who.int/news/item/17-07-2023-who-updates-guidelines-on-fats-and-carbohydrates' },
  { what: 'Carbs: 130 g a day or more', who: 'US National Academies', url: 'https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk' },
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

// Why this person cannot have Fast, or nothing when they can.
export function fastStop(profile, weight) {
  if (profile.age < 18) return 'Fast is only for people of 18 or older.';
  if (SLOW_ONLY.some((name) => has(profile, name))) return 'Fast is not safe with your health answers. Ask your doctor before you go faster.';
  return weight && bmi(weight, profile.height) < 23 ? 'Your weight is already healthy, so Fast is not for you.' : '';
}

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

  const wants = goal === 'lose' && profile.pace === FAST && !GOALS[profile.goal]?.pace;
  const stop = wants ? fastStop(profile, weight) : '';
  const fast = wants && !stop;
  if (stop) notes.push(`${stop} Your speed is Normal, half a kilo a week.`);
  const most = fast ? LESS.fast : LESS.usual; // calories less than the body uses
  const pace = fast ? FAST : clamp(GOALS[profile.goal]?.pace || profile.pace || 0.5, 0.1, MAX_PACE);
  const daily = (pace * KCAL_PER_KG) / 7;
  let target = tdee;
  if (goal === 'lose') {
    target = tdee - Math.min(daily, most);
    if (target < floor) {
      target = Math.min(tdee, floor);
      if (!fast) notes.push('This is the safe limit, so your weight will drop slowly. Moving more helps.');
    }
  }
  if (goal === 'gain') target = tdee + daily;
  // A target the person typed in themselves is used, but never below the safe floor.
  if (profile.ownTarget && goal === wayOf(profile.goal)) {
    target = Math.max(profile.ownTarget, Math.min(tdee, floor), tdee - most);
    if (target > profile.ownTarget + 5) notes.push('Your own target was too low to be safe, so I raised it.');
  }
  target = round(target, 10);
  // What food does not give, a brisk walk or a workout of every day gives.
  const move = fast ? round(clamp(daily - (tdee - target), 0, burned(BRISK, weight, WALK_MOST)), 5) : 0;

  for (const [name, text] of [
    ['diabetes', 'You have diabetes. Check food changes with your doctor, above all if you take insulin or tablets.'],
    ['kidney', 'You have a kidney problem. Ask your doctor how much protein and water is right for you.'],
    ['heart', 'You have a heart or blood pressure problem. Ask your doctor before you start exercise.'],
    ['thyroid', 'A thyroid problem can change how many calories you burn. Trust your weekly progress more than the formula.'],
  ]) if (has(profile, name)) doctor.push(text);
  if (profile.age < 18) doctor.push('You are still growing, and these numbers are made for adults. Please check them with a doctor before you change how much you eat.');
  if (profile.age > 78) doctor.push('The formula was tested up to age 78. Please check these numbers with your doctor.');

  const change = ((target - tdee - move) * 7) / KCAL_PER_KG;
  if (fast && change > -0.95) notes.push(`For you, Fast is about ${Math.abs(change).toFixed(1)} kg a week. ${target <= floor + 5 ? `Eating less than ${floor.toLocaleString('en-IN')} calories a day is not safe.` : 'More than that is not safe.'}`);
  const safeGoal = profile.goalWeight && Math.max(profile.goalWeight, goal === 'lose' ? healthyRange(profile.height)[0] : 0);
  const left = safeGoal ? safeGoal - weight : 0;
  const weeks = goal !== 'maintain' && left && Math.abs(change) > 0.02 && Math.sign(left) === Math.sign(change)
    ? Math.ceil(fast ? fastWeeks(profile, weight, safeGoal, change) : left / change) : null;

  return {
    bmr: round(base), tdee: round(tdee, 10), target, floor, goal, askedGoal: profile.goal, fast, move, moveMins: move ? Math.min(WALK_MOST, walkMins(move, weight)) : 0, change, weeks, goalKg: goal !== 'maintain' && left ? safeGoal : null,
    bmi: Math.round(value * 10) / 10, band: bmiBand(value), range: healthyRange(profile.height),
    macros: macros(profile, weight, target, goal, fast), notes, doctor,
  };
}

// From a healthy weight on the speed is Normal again.
function fastWeeks(profile, weight, goal, change) {
  const line = Math.max(goal, weightAtBmi(23, profile.height));
  return (weight - line) / -change + (line - goal) / Math.min(MAX_PACE, -change);
}
// Minutes of brisk walking that burn this much
export const walkMins = (kcal, weight) => Math.ceil(kcal / burned(BRISK, weight, 60) * 12 - 0.01) * 5;

// The weight that protein is counted from. Body fat needs almost none, so of the kilos above the healthy weight only a quarter
// counts: healthy weight + 0.25 x (weight - healthy weight), the adjusted body weight of dietitians (Nutrients 2027, 19(1), 96).
// Healthy weight = BMI 23, the line for Indians.
export const proteinWeight = (weight, height) => { const right = weightAtBmi(23, height); return weight > right ? right + 0.25 * (weight - right) : weight; };

// Grams of protein for each of those kilos. Losing: 1.3 keeps the muscles, under 1.0 they shrink (Clin Nutr ESPEN 2024;63:417).
// Fast 1.4. Toned or building muscle 1.6, more than that adds nothing (Br J Sports Med 2018;52:376). Same weight: 1.0, the amount
// for Indian food (ICMR-NIN 2020). From 65 on 1.2 (PROT-AGE 2013). Kidney problem: 0.8 (KDIGO 2024).
export function proteinPerKg(profile, kind, fast = false) {
  if (has(profile, 'kidney')) return 0.8;
  return Math.max(GOALS[kind].protein, fast ? 1.4 : 0, profile.age >= 65 ? 1.2 : 0);
}
export function macros(profile, weight, target, goal, fast = false) {
  // Where the plan could not follow the goal, for safety, the protein is the usual one.
  const kind = GOALS[profile.goal]?.way === goal || ['tone', 'muscle'].includes(profile.goal) && !['pregnant', 'breastfeeding', 'eating'].some((c) => has(profile, c)) ? profile.goal : goal;
  const perKg = proteinPerKg(profile, kind, fast);
  // With a baby the body needs more (ICMR-NIN 2020: 22 g in the last months, 17 g while breastfeeding).
  const baby = has(profile, 'kidney') ? 0 : has(profile, 'pregnant') ? 22 : has(profile, 'breastfeeding') ? 17 : 0;
  const protein = Math.min(proteinWeight(weight, profile.height) * perKg + baby, (target * (perKg >= 1.6 || fast ? 0.3 : 0.25)) / 4);
  // Fat 28% of the energy (WHO: 30 or less), less when the carbs would fall under 130 g, the amount the brain needs, but never under 20%.
  const fat = clamp(target - protein * 4 - CARBS_LEAST * 4, target * 0.2, target * 0.28) / 9;
  const carbs = (target - protein * 4 - fat * 9) / 4;
  // Fibre: 25 g at least (WHO 2023), and 14 g for every 1,000 calories for those who eat more.
  return { protein: round(protein), fat: round(fat), carbs: round(carbs), fibre: round(Math.max(25, target * 0.014)), from: round(proteinWeight(weight, profile.height)), perKg, baby };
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
  const most = ((plan.fast ? FAST : MAX_PACE) * KCAL_PER_KG) / 7;
  const need = (kg) => bmr(profile, kg) * ACTIVITY[profile.activity].factor + (profile.tdeeShift || 0);
  const asked = down ? need(weight) + extra - food : food - need(weight) - extra;
  const fast = asked > most * 1.03;
  const gap = Math.min(asked, most);
  const out = { gap: round(asked), perWeek: (gap * 7) / KCAL_PER_KG, fast, days: null, goalKg: plan.goalKg };
  if (gap < 20) return out;
  let kg = weight;
  for (let day = 1; day <= 1500; day++) {
    kg += ((down ? -1 : 1) * (down ? Math.min(plan.fast && bmi(kg, profile.height) < 23 ? Math.min(gap, LESS.usual) : gap, need(kg) + extra - Math.min(food, plan.floor)) : gap)) / KCAL_PER_KG;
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

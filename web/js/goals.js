// The goals a person can choose. `way` is what happens to the weight, `pace` a fixed speed in kg a week,
// `protein` grams for each kilo of body weight, `best` puts the dishes that help most first.
const lean = (f) => (f.protein / Math.max(f.kcal, 1)) * 100;
export const GOALS = {
  lose: { name: 'Lose weight', art: '🪶', hint: 'A little less food, more moving', way: 'lose', protein: 1.2, best: (f) => lean(f) - f.kcal / 100, eat: 'Eat this to lose weight' },
  tone: { name: 'Lose fat, get toned', art: '🏋️‍♀️', hint: 'More protein, strength exercise', way: 'lose', pace: 0.25, protein: 1.6, best: lean, eat: 'Eat this to lose fat and get toned' },
  maintain: { name: 'Stay the same', art: '⚖️', hint: 'Keep my weight', way: 'maintain', protein: 1, eat: 'Eat this to stay the same' },
  gain: { name: 'Gain weight', art: '🍌', hint: 'More healthy food', way: 'gain', protein: 1.4, best: (f) => f.kcal / 40 + f.protein / 2, eat: 'Eat this to gain weight' },
  muscle: { name: 'Build muscle', art: '💪', hint: 'High protein, strength exercise', way: 'gain', pace: 0.25, protein: 1.6, best: (f) => f.protein, eat: 'Eat this to build muscle' },
  fit: { name: 'Get fit and active', art: '👟', hint: 'More stamina, same weight', way: 'maintain', protein: 1.2, best: (f) => (f.carbs || 0) / 10 + f.protein / 5, eat: 'Eat this to be fit and active' },
  healthy: { name: 'Eat healthy', art: '🥗', hint: 'No weight goal', way: 'maintain', protein: 1, best: (f) => ((f.fibre || 0) / Math.max(f.kcal, 1)) * 100, eat: 'Eat this to stay healthy' },
};
export const wayOf = (goal) => (GOALS[goal] || GOALS.maintain).way;
// Foods that help the goal most, best first. Foods that are eaten in tiny amounts do not count.
export function bestFor(goal, foods) {
  const { best } = GOALS[goal] || {};
  return best ? foods.filter((f) => f.kcal >= 50).sort((a, b) => best(b) - best(a)) : [];
}
// From this waist in cm the health risk is high for Indian adults
export const WAIST = { f: 80, m: 90 };

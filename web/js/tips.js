// Good advice for the person's goal, each with its real benefit and where it comes from.
// Nothing here promises more than the studies show: no tea melts fat, it helps because it takes the place of a sweet drink.
// `goals`: who it is for. `time`: from and to, in hours. `avoid`: health answers that do not fit. `food`: a drink of the food list, when the app has it.
import { wayOf } from './goals.js';
const NEW_LIFE = ['pregnant', 'breastfeeding'];
export const TIPS = {
  greentea: { goals: ['lose', 'maintain'], time: [9, 16], pose: 'water', food: 'greentea', art: 'greentea', title: 'Green tea',
    say: 'Green tea in place of one sweet chai? That is about 70 calories less, every time.',
    good: 'A cup has only 2 calories, a sweet chai has about 75. That is how it helps. The tea alone does not burn your fat: in studies the difference was very small.',
    how: '1 or 2 cups before 4 pm, without sugar. Keep it 1 hour away from meals, because tea holds back iron.', care: 'It has a little caffeine. No green tea pills, they can hurt the liver. If you take tablets, ask your doctor first.', from: ['greentea', 'greensafe'] },
  waterfirst: { goals: ['lose'], time: [11, 20], pose: 'water', avoid: ['kidney', 'heart'], art: 'water', title: 'Water before food',
    say: '1 or 2 glasses of water half an hour before you eat. In studies people lost 1 to 2 kg more that way.',
    good: 'Your tummy feels full sooner, so you eat a little less. In 2 small studies of 12 weeks, people who did it lost about 1 to 2 kg more.',
    how: 'Before lunch and dinner, slowly. It counts for your water of the day.', care: '', from: ['waterfirst', 'waterfirst2'] },
  bluepea: { goals: ['lose', 'maintain'], time: [10, 21], pose: 'water', food: 'bluepeatea', art: '🍵', title: 'Blue pea tea',
    say: 'Blue pea tea today? So blue, no caffeine and almost no calories. Much better than a cold drink!',
    good: 'It is a pretty swap for sweet drinks. In one small study with 15 men, blood sugar went up less when blue pea was in a sweet drink. Nobody has shown yet that it makes you lose weight.',
    how: 'Dried flowers in hot water for 5 minutes, without sugar. Add lemon, and it turns purple!', care: 'Start with 1 cup a day. If you take tablets, ask your doctor first.', from: ['bluepea'] },
  saladfirst: { goals: ['lose'], time: [11, 21], pose: 'salad', needs: 'salad', art: 'salad', title: 'Salad first',
    say: 'Eat your salad first! It fills you, so you eat less of the heavy food and stay full.',
    good: 'In a study people ate 7 to 12 percent fewer calories at lunch when a light salad came first.',
    how: 'Kheera, tomato, carrot or cabbage with lemon, before the roti.', care: 'Creamy dressing and cheese turn it around: then people ate more.', from: ['salad'] },
  chamomile: { goals: ['lose', 'gain', 'maintain'], time: [18, 22], pose: 'sleep', calm: true, food: 'chamomiletea', art: '🍵', title: 'Chamomile tea',
    say: 'A warm cup of chamomile tea tonight? No caffeine, and it helps many people to sleep calmer.',
    good: 'In 10 studies people said they slept better and woke up less at night. They did not sleep longer, and it is no cure for real sleep problems.',
    how: '1 cup, about 1 hour before bed, without sugar. Then we brush!', care: 'Not if you are allergic to daisies or genda flowers. With blood thinner tablets, or any others, ask your doctor first.', from: ['chamomile', 'chamomilesafe'] },
  protein: { goals: ['lose'], time: [7, 20], pose: 'strong', avoid: ['kidney'], art: 'toordal', title: 'Protein in every meal',
    say: 'Some protein in every meal! It keeps you full for longer, and your muscles stay while the fat goes.',
    good: 'In many studies people who ate more protein on their diet lost more fat and kept more muscle.',
    how: 'Dal, chana, soya, paneer or curd: some in each meal. Your goal for the day is on Home.', care: '', from: ['protein'] },
  adrak: { goals: ['lose', 'maintain'], time: [8, 20], pose: 'water', food: 'gingerwater', art: 'gingerwater', title: 'Adrak tea',
    say: 'Adrak tea without sugar? Warm, a little spicy, and almost no calories.',
    good: 'It is a warm swap for sweet chai. Studies on weight do not agree: one found about 1.5 kg less with ginger, a newer and bigger one found no change.',
    how: 'Boil a small crushed piece in water for 5 minutes. No sugar.', care: 'Skip it if it gives you acidity. With blood thinner tablets ask your doctor first.', from: ['ginger', 'ginger2'] },
  slow: { goals: ['lose'], time: [11, 21], pose: 'think', art: '🍽️', title: 'Eat slowly',
    say: 'Eat slowly today, like me. People who eat slowly eat less, and are not more hungry later.',
    good: 'That is what 22 studies found together. Your tummy needs a little time to say "I am full".',
    how: 'Put the spoon down between two bites. No phone while you eat.', care: '', from: ['slow'] },
  gurhal: { goals: ['lose', 'maintain'], time: [10, 20], pose: 'water', food: 'gurhaltea', art: '🍵', avoid: ['heart', 'kidney'], title: 'Gurhal (hibiscus) tea',
    say: 'Gurhal tea without sugar? Red, sour and fresh, with no caffeine.',
    good: 'In 17 studies it brought blood pressure down a little. For your weight it helps only like every drink without sugar.',
    how: 'Dried flowers in hot water for 5 minutes. 1 cup a day is enough.', care: 'If you take tablets for blood pressure or sugar, ask your doctor first.', from: ['gurhal'] },
  sleepmore: { goals: ['lose'], time: [17, 23], pose: 'sleep', art: '🌙', title: 'Sleep a little longer',
    say: 'Go to bed a little earlier tonight. Tired people eat more, and sleep is free!',
    good: 'In a study with 80 people who slept too little, about 1 hour more sleep made them eat about 270 calories less a day, without any diet.',
    how: 'The same bedtime every day, a dark room, and no phone in bed.', care: '', from: ['sleep'] },
  pudina: { goals: ['lose', 'maintain'], time: [12, 21], pose: 'water', food: 'pudinatea', art: '🌿', title: 'Pudina tea',
    say: 'Pudina tea after food? It tastes sweet and fresh, without any sugar.',
    good: 'Almost no calories and no caffeine, so it is a nice end of a meal in place of something sweet. It does not burn fat.',
    how: 'A few fresh leaves in hot water for 5 minutes.', care: 'Skip it if you get acidity.', from: ['swap'] },
  strength: { goals: ['gain', 'maintain', 'tone', 'muscle'], time: [8, 20], pose: 'strong', avoid: ['heart', 'kidney'], art: '🏋️‍♀️', title: 'Lift, then eat protein',
    say: 'Strength exercise and enough protein are best friends. Together they build your muscle.',
    good: 'In 49 studies people got stronger and built more muscle with enough protein. More than 1.6 g for each kilo of your weight did not help more.',
    how: 'Strength exercise on 2 or 3 days a week, and some protein in every meal.', care: '', from: ['muscle'] },
  shake: { goals: ['gain'], time: [8, 20], pose: 'cheer', needs: 'banana', also: 'milk', avoid: ['diabetes', 'kidney'], art: 'banana', title: 'Drink some calories',
    say: 'Hard to eat more? Drink it! Milk with a banana between two meals is easy.',
    good: 'A drink does not fill you like a full plate, so you still eat your next meal. In a small study people gained weight with sweet drinks, but not with the same calories as food. Milk and banana also bring protein and vitamins.',
    how: '1 glass of milk and 1 banana, made fresh.', care: '', from: ['liquid'] },
};

export const TIP_SOURCES = {
  greentea: ['Green tea and weight: a very small difference (PubMed)', 'Jurgens et al., Cochrane, 2012', 'https://doi.org/10.1002/14651858.CD008650.pub2'],
  greensafe: ['Green tea: what is safe', 'US National Center for Complementary and Integrative Health', 'https://nccih.nih.gov/health/green-tea'],
  bluepea: ['Blue pea flower and blood sugar, 15 men (PubMed)', 'Chusak et al., BMC Complement Altern Med, 2018', 'https://doi.org/10.1186/s12906-017-2075-7'],
  chamomile: ['Chamomile and sleep, 10 studies (PubMed)', 'Kazemi et al., Complement Ther Med, 2024', 'https://doi.org/10.1016/j.ctim.2024.103071'],
  chamomilesafe: ['Chamomile: what is known, and who should be careful', 'US National Center for Complementary and Integrative Health', 'https://www.nccih.nih.gov/health/chamomile'],
  ginger: ['Ginger and weight, 27 studies (PubMed)', 'Rafieipour et al., Nutr Rev, 2024', 'https://doi.org/10.1093/nutrit/nuad149'],
  ginger2: ['Ginger and weight, 36 studies: no change in weight (PubMed)', 'Rjabi et al., Complement Ther Med, 2025', 'https://doi.org/10.1016/j.ctim.2025.103260'],
  gurhal: ['Hibiscus and blood pressure, 17 studies (PubMed)', 'Ellis et al., Nutr Rev, 2022', 'https://doi.org/10.1093/nutrit/nuab104'],
  waterfirst: ['Water before meals, 48 people, 12 weeks (PubMed)', 'Dennis et al., Obesity, 2010', 'https://doi.org/10.1038/oby.2009.235'],
  waterfirst2: ['Water before meals, 84 people, 12 weeks (PubMed)', 'Parretti et al., Obesity, 2015', 'https://doi.org/10.1002/oby.21167'],
  salad: ['Salad before lunch (PubMed)', 'Rolls et al., J Am Diet Assoc, 2004', 'https://doi.org/10.1016/j.jada.2004.07.001'],
  protein: ['Protein and weight loss (PubMed)', 'Leidy et al., Am J Clin Nutr, 2015', 'https://doi.org/10.3945/ajcn.114.084038'],
  slow: ['Eating slowly, 22 studies (PubMed)', 'Robinson et al., Am J Clin Nutr, 2014', 'https://doi.org/10.3945/ajcn.113.081745'],
  sleep: ['Longer sleep and calories, 80 people (PubMed)', 'Tasali et al., JAMA Intern Med, 2022', 'https://doi.org/10.1001/jamainternmed.2021.8098'],
  swap: ['Water and drinks without calories in place of sweet drinks (PubMed)', 'Tate et al., Am J Clin Nutr, 2012', 'https://doi.org/10.3945/ajcn.111.026278'],
  liquid: ['Calories as a drink or as food, 15 people (PubMed)', 'DiMeglio and Mattes, Int J Obes, 2000', 'https://doi.org/10.1038/sj.ijo.0801229'],
  muscle: ['Protein and strength exercise, 49 studies (PubMed)', 'Morton et al., Br J Sports Med, 2018', 'https://doi.org/10.1136/bjsports-2017-097608'],
};
export const sourcesOf = (id) => TIPS[id].from.map((key) => TIP_SOURCES[key]);

export const TEAS = ['greentea', 'bluepea', 'chamomile', 'adrak', 'gurhal', 'pudina'];
// Herbs were not tested well in pregnancy and while breastfeeding, and with an eating disorder nobody should hear about eating less.
export const fits = (id, has) => !TIPS[id].avoid?.some(has) && !NEW_LIFE.some(has) && (TIPS[id].calm || !has('eating'));
// The tips for one person, teas and habits in turns. `has` asks for a health answer, `ok` if a food may be suggested.
export function tipsFor(goal, has, ok) {
  const mine = Object.keys(TIPS).filter((id) => { const t = TIPS[id]; return (t.goals.includes(goal) || t.goals.includes(wayOf(goal))) && fits(id, has) && [t.needs, t.also].every((food) => !food || ok(food)); });
  const [teas, habits] = [mine.filter((id) => TEAS.includes(id)), mine.filter((id) => !TEAS.includes(id))];
  return Array.from({ length: Math.max(teas.length, habits.length) }, (_, i) => [teas[i], habits[i]]).flat().filter(Boolean);
}
// Which tip fits a question like "is green tea good for weight loss?"
const ASKED = [['greentea', /green ?tea/], ['bluepea', /blue ?pea|butterfly ?pea|blue tea|aparajita/], ['chamomile', /ch?amm?omile/], ['adrak', /(adrak|ginger) ?(tea|chai|water|ka paani|ka pani)/], ['gurhal', /hibiscus|gurhal|gudhal/], ['pudina', /(pudina|mint) ?(tea|chai)/], ['waterfirst', /water before (food|eating|meals?|lunch|dinner|i eat)|(khane|khana) se pehle (paani|pani)/], ['slow', /eat(ing)? (slow|fast)/]];
export const tipAsked = (text) => ASKED.find(([, words]) => words.test(text.toLowerCase()))?.[0] || null;

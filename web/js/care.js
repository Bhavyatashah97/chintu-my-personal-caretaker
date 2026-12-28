// Health problems: what to eat more, what to eat less, what else helps, and when to see a doctor.
// Every text here follows the sources at the bottom. Food supports treatment, it does not replace it.

import { SWEET_IDS, SWEET_DRINK_IDS } from './morefoods.js';
import { FRUIT_JUICE_IDS, JUICE_IDS, LADDU_IDS, SHOP_LADDUS } from './juices.js';

// Milk, curd, soya milk, banana, dates, papaya, mango and palak all have a lot of potassium, so a kidney problem hides every smoothie.
const SUGARY = [...SWEET_IDS, ...SWEET_DRINK_IDS, ...FRUIT_JUICE_IDS, ...LADDU_IDS, ...SHOP_LADDUS.map((f) => f.id)];
const SMOOTHIE_IDS = ['pbbananashake', 'sattubananashake', 'oatsbananashake', 'datealmondshake', 'makhanabadamshake', 'chocobananashake', 'soyabananashake', 'appleoatssmoothie', 'papayacurdsmoothie', 'mangocurdsmoothie', 'palakbananasmoothie'];

// `foods` are [food id, why]. Foods that break the person's diet or allergies are never shown.
export const CARE = {
  hairfall: {
    name: 'Hair fall', icon: '💇',
    about: 'Low protein, iron, zinc or vitamin D can cause it. Hair needs a few months to grow back.',
    foods: [
      ['milkwalnut', 'Protein, zinc and omega 3. Good every night.'], ['palaksabzi', 'Iron. Eat it with lemon or amla.'], ['amla', 'Vitamin C helps your body take iron from food.'],
      ['rajmacurry', 'Protein, iron and zinc'], ['masoordal', 'Protein and iron'], ['soyacurry', 'Very high in protein'], ['paneerbhurji', 'Protein'], ['boiledegg', 'Protein and a little vitamin D'], ['fishcurry', 'Protein. Oily fish like bangda also has omega 3.'],
      ['pumpkinseeds', 'One of the best plant foods for zinc'], ['flax', 'Omega 3'], ['kalachanachaat', 'Protein and iron'], ['curd', 'Protein'], ['guava', 'Vitamin C'],
    ],
    less: ['Crash diets and skipping meals. Eating too little is a cause of hair fall.', 'Tea or coffee together with your meal. It blocks iron.', 'Extra vitamin A, vitamin E or selenium tablets. Too much of them can cause hair fall.'],
    also: ['Ask for a blood test before you buy hair tablets.', 'Avoid very tight hairstyles and too much heat.'],
    doctor: 'Hair fall has many causes, and food fixes only some of them. See a skin doctor if it is sudden, comes in patches, or does not get better.',
    from: ['aadhair', 'hairreview', 'hairomega', 'iron', 'zinc'],
  },
  skin: {
    name: 'Pimples', icon: '🧴',
    about: 'Sweet drinks and maida may make pimples worse. The studies are small.',
    foods: [['kalachanachaat', 'Raises sugar slowly'], ['moongdalbowl', 'Raises sugar slowly'], ['oatsmasala', 'Whole grain'], ['palaksabzi', 'Vegetable with almost no sugar'], ['guava', 'Fruit with a lot of fibre'], ['salad', 'Fills you without sugar'], ['curd', 'Curd was not linked to pimples'], ['walnuts', 'Omega 3']],
    less: ['Cold drinks, sweets, white bread and fries.', 'A lot of milk, if you see more pimples after it.'],
    also: ['Wash your face gently two times a day.', 'Do not press pimples. It leaves marks.'],
    doctor: 'See a skin doctor if pimples are painful, leave marks, or do not get better.',
    from: ['aadacne'],
  },
  lowiron: {
    name: 'Low iron, always tired', icon: '🪫', short: 'Low iron, tired',
    about: 'Vitamin C in the same meal helps your body take in iron from plants.',
    foods: [['palaksabzi', 'Iron. Add lemon.'], ['masoordal', 'Iron and protein'], ['rajmacurry', 'Iron and protein'], ['chole', 'Iron and protein'], ['tofubhurji', 'Iron and protein'], ['kalachanachaat', 'Iron, with lemon in it'], ['amla', 'Vitamin C, eat it with the meal'], ['lemonwater', 'Vitamin C, drink it with the meal'], ['orange', 'Vitamin C'], ['raisins', 'A little iron'], ['muttoncurry', 'The body takes iron from meat more easily'], ['chickencurry', 'Helps the body take in iron']],
    less: ['Tea, coffee and a lot of milk with the meal. Have them 1 hour before or after.'],
    also: ['Soak dal, rajma and chana before you cook them.', 'Take iron tablets only when a doctor says so.'],
    doctor: 'Always tired, pale, out of breath, or heavy periods? Ask a doctor for a blood test. Food alone is often not enough when iron is low.',
    from: ['nhsiron', 'iron'],
  },
  lowb12: {
    name: 'Low vitamin B12', icon: '💊',
    about: 'Plants have no B12. It comes from milk, egg, fish and meat, so vegetarians are often low.',
    foods: [['milk', 'Has B12'], ['curd', 'Has B12'], ['paneerbhurji', 'Has B12'], ['buttermilk', 'Has a little B12'], ['boiledegg', 'Has B12'], ['fishcurry', 'Has a lot of B12'], ['chickencurry', 'Has some B12'], ['muttoncurry', 'Has a lot of B12']],
    less: [],
    also: ['Look for "added vitamin B12" on soya milk and breakfast cereal.', 'If you eat no milk and no egg, ask a doctor about a B12 tablet.'],
    doctor: 'Numb or tingling hands and feet, weak memory or very tired? See a doctor soon and ask for a B12 test. Low B12 can hurt the nerves.',
    from: ['b12'],
  },
  lowd: {
    name: 'Low vitamin D', icon: '☀️',
    about: 'Your body makes it from sunlight on the skin. Food gives only a little.',
    foods: [['fishcurry', 'Oily fish is the best food for it'], ['boiledegg', 'A little, in the yolk'], ['matarmushroom', 'A little'], ['milk', 'Buy milk with added vitamin D'], ['curd', 'Calcium, which works with vitamin D']],
    less: [],
    also: ['Spend some time outside on most days. Sun through a window does not count.', 'Look for the +F mark on milk and oil. It means vitamins were added.'],
    doctor: 'Bone pain or weak muscles? Ask for a blood test. Do not take high doses without a doctor, too much is harmful.',
    from: ['vitd'],
  },
  bones: {
    name: 'Weak bones, low calcium', icon: '🦴', short: 'Weak bones',
    about: 'Most adults need about 1,000 mg of calcium a day. One glass of milk has about 300 mg.',
    foods: [['milk', 'Calcium and protein'], ['curd', 'Calcium and protein'], ['paneerbhurji', 'Calcium and protein'], ['ragimilk', 'Ragi and milk are both rich in calcium'], ['til', 'Calcium'], ['tofusabzi', 'Calcium, when the packet says so'], ['haldimilk', 'Calcium'], ['buttermilk', 'A little calcium'], ['ragidosa', 'Calcium from ragi']],
    less: ['Very salty foods.', 'Cold drinks in place of milk or chaas.'],
    also: ['Walk and do strength exercise. Bones get stronger with load.', 'Get some sun for vitamin D.'],
    doctor: 'A bone that breaks easily, back pain, or periods that stopped? Ask a doctor about a bone test.',
    from: ['calcium', 'vitd'],
  },
  acidity: {
    name: 'Acidity, gas', icon: '🌋',
    about: 'Light food with less oil and less mirch is easier.',
    foods: [['laukisabzi', 'Light, with little oil'], ['torisabzi', 'Light, with little oil'], ['khichdi', 'Soft and light'], ['moongdalbowl', 'Light dal'], ['oatsmilk', 'Soft whole grain'], ['banana', 'Not sour'], ['papaya', 'Not sour'], ['moongsoup', 'A light dinner']],
    less: ['Fried food and very spicy food.', 'Tea, coffee, chocolate and mint.', 'Sour fruits and a lot of tomato, if they trouble you.', 'Alcohol.'],
    also: ['Eat dinner 3 hours before you lie down.', 'Eat smaller meals.', 'If you have extra weight, losing some helps.'],
    doctor: 'See a doctor if it comes often, if food gets stuck, or if you vomit. Chest pain with sweating is an emergency.',
    from: ['gerd'], avoid: ['amla', 'orange', 'lemonwater', 'gingerwater', 'nimbupani', 'milkwalnut', 'pudinatea', 'greentea', 'tomatosoup', 'lemoncoriandersoup', 'kokumsharbat', 'aampanna', 'chocobananashake', 'pineapple', 'mosambi', 'orangejuice', 'kinnow', 'kacchaaam', 'passionfruit', 'carrotorangejuice', 'papayaorangejuice', 'tomatojuice', 'mosambijuice', 'pineapplejuice', 'pineappleorangejuice', 'strawberryjuice', 'amlajuice', 'amlabeetjuice', 'kiwijuice', 'mixfruitjuice', 'lemonsoda', 'rasam', 'hotsoursoup', 'tamarindrice'],
  },
  omega: {
    name: 'Low omega 3', icon: 'walnuts',
    about: 'Your body cannot make enough of it. Women need about 1.1 g a day, men about 1.6 g.',
    foods: [['milkwalnut', '1.1 g omega 3. Good every night.'], ['walnuts', '1.1 g omega 3. Eat them plain, or soaked in the morning.'], ['flax', '2.3 g omega 3. Mix it in curd, atta or dal.'], ['chia', '0.9 g omega 3. Soak 1 teaspoon in a full glass of water.'], ['fishcurry', 'Pick an oily fish like bangda, rawas or pedve'], ['fishtawa', 'Pick an oily fish like bangda, rawas or pedve']],
    less: ['Fried and packet food in place of nuts and seeds.'],
    also: ['One handful of walnuts or 1 spoon of alsi a day is enough.', 'Grind the alsi. Whole seeds go through the body.', 'Eat oily fish 2 times a week, if you eat fish.'],
    doctor: 'Really low omega 3 is rare. Ask a doctor before you take omega 3 capsules, above all with blood thinner tablets.',
    from: ['omega'],
  },
  constipation: {
    name: 'Constipation', icon: '🚽',
    about: 'You need 22 to 34 g of fibre a day and enough water. Add fibre slowly.',
    foods: [['guava', 'A lot of fibre'], ['papaya', 'Fibre and water'], ['apple', 'Fibre, eat it with the skin'], ['rajmacurry', 'Very high in fibre'], ['chole', 'Very high in fibre'], ['daliyaveg', 'Whole grain'], ['oatsmasala', 'Whole grain'], ['mixsabzi', 'Fibre from vegetables'], ['flax', 'Fibre. Drink water with it.'], ['chia', 'Fibre. Only 1 teaspoon, soaked, with 2 glasses of water. Too little water makes it worse.'], ['sweetpotato', 'Fibre'], ['raisins', 'A little fibre']],
    less: ['Maida, chips, biscuits and fast food.', 'Meat without vegetables.'],
    also: ['Drink water through the day.', 'Walk after meals.', 'Go when you feel it. Do not wait.'],
    doctor: 'See a doctor for blood, strong pain, weight loss without a reason, or if it lasts more than 3 weeks.',
    from: ['constipation'],
  },
  sleep: {
    name: 'Poor sleep', icon: '😴',
    about: 'A light dinner and a warm drink can help. A fixed bedtime helps more.',
    foods: [['haldimilk', 'A warm milk drink before bed'], ['chamomiletea', 'Better sleep in some studies'], ['milkwalnut', 'A warm milk drink with omega 3'], ['khichdi', 'A light dinner'], ['moongsoup', 'A light dinner'], ['laukisabzi', 'A light sabzi']],
    less: ['Tea, coffee, cola and alcohol in the 6 hours before bed.', 'A heavy dinner late at night.'],
    also: ['Sleep and wake up at the same time every day.', 'Put the phone away before bed.'],
    doctor: 'See a doctor if better habits do not help, or if you snore loudly and stop breathing in sleep.',
    from: ['sleep', 'chamomilesleep', 'chamomile'],
  },
  pcos: {
    name: 'PCOS or PCOD', icon: '🌸', sex: 'f',
    about: 'No single diet is best. Normal healthy food and regular exercise both help.',
    foods: [['moongchilla', 'Protein, raises sugar slowly'], ['rajmacurry', 'Protein and fibre'], ['palakpaneer', 'Protein and greens'], ['soyabhurji', 'Protein'], ['tofusabzi', 'Protein'], ['mixsabzi', 'Fibre'], ['bajraroti', 'Whole grain'], ['jowarroti', 'Whole grain'], ['roastedchana', 'A snack with protein and fibre'], ['walnuts', 'Omega 3'], ['flax', 'Omega 3 and fibre'], ['boiledegg', 'Protein'], ['grilledchicken', 'Protein']],
    less: ['Sweets, cold drinks and maida.', 'Crash diets. They are hard to keep.'],
    also: ['Exercise 30 minutes on most days, with strength exercise 2 days a week.', 'If you have extra weight, even a small loss can help.'],
    doctor: 'See a doctor for periods that come late or stop, more facial hair, or if you want a baby. PCOS needs a proper check.',
    from: ['pcos'],
  },
  cholesterol: {
    name: 'High cholesterol', icon: '🧈',
    about: 'Eat more fibre, and change the kind of fat.',
    foods: [['oatsmasala', 'Whole grain with fibre that helps lower cholesterol'], ['rajmacurry', 'Fibre and protein'], ['moongdalbowl', 'Fibre, with little fat'], ['soyacurry', 'Protein with very little fat'], ['walnuts', 'Good fats and omega 3'], ['almonds', 'Good fats'], ['flax', 'Omega 3 and fibre'], ['apple', 'Fibre'], ['fishtawa', 'Better than red meat. Oily fish has omega 3.'], ['mixsabzi', 'Fibre'], ['jowarroti', 'Whole grain']],
    less: ['Ghee, butter, cream, full fat milk and fatty meat.', 'Fried snacks and bakery food.', 'Sweets and sweet drinks.'],
    also: ['Exercise on most days.', 'Do not smoke.'],
    doctor: 'Ask your doctor how often to test. Do not stop cholesterol tablets by yourself.',
    from: ['heart'],
  },
  fattyliver: {
    name: 'Fatty liver', icon: '🍩',
    about: 'Losing extra weight slowly helps most. Sugar and alcohol are the worst.',
    foods: [['mixsabzi', 'Low in calories, high in fibre'], ['moongdalbowl', 'Protein with little fat'], ['daliyaveg', 'Whole grain in place of white rice'], ['jowarroti', 'Whole grain'], ['walnuts', 'Omega 3, a better fat'], ['flax', 'Omega 3'], ['fishtawa', 'Protein. Oily fish has omega 3.'], ['guava', 'A whole fruit, not juice'], ['salad', 'Fills you with few calories']],
    less: ['Cold drinks, juice, sweets and sweet tea.', 'Alcohol.', 'Fried food, butter and too much white rice or bread.'],
    also: ['Lose weight slowly. The app keeps you at half a kilo a week or less.', 'Exercise on most days.'],
    doctor: 'Go for the liver tests your doctor asks for. Do not take herbal liver tablets without asking.',
    from: ['liver'], avoid: ['cinnamonwater', 'beetcarrotjuice', 'kokumsharbat', 'belsharbat', 'aampanna', 'datealmondshake', 'chikki', ...SUGARY],
  },
  uric: {
    name: 'High uric acid, gout', icon: '🦶', short: 'High uric acid',
    about: 'Meat, alcohol and sugar raise it. Dal and palak do not raise the risk of gout.',
    foods: [['curd', 'Low-fat curd is a good protein here'], ['buttermilk', 'Low in fat'], ['toordal', 'Protein in place of meat'], ['mixsabzi', 'Vegetables'], ['apple', 'A whole fruit'], ['orange', 'Vitamin C'], ['daliyaveg', 'Whole grain'], ['boiledegg', 'Protein in place of meat']],
    less: ['Alcohol, above all beer.', 'Liver, kidney and a lot of red meat.', 'Prawns and some fish, like sardines.', 'Cold drinks, sweets and fruit juice.'],
    also: ['Drink enough water.', 'If you have extra weight, lose it slowly. Fasting can start an attack.'],
    doctor: 'A hot, red and very painful joint needs a doctor. With fever, go the same day.',
    from: ['gout'], avoid: ['prawnmasala', 'muttoncurry', 'prawncoconut', 'roganjosh', 'muttonkeema', 'haleem', 'muttonbiryani'],
  },

  diabetes: {
    name: 'Diabetes', icon: '🍬',
    about: 'Fill half the plate with sabzi and salad.',
    foods: [['mixsabzi', 'For half of your plate'], ['salad', 'For half of your plate'], ['moongdalbowl', 'Protein and fibre'], ['kalachanachaat', 'Protein and fibre'], ['tofubhurji', 'Protein'], ['paneerbhurji', 'Protein'], ['jowarroti', 'Whole grain'], ['roastedchana', 'A snack with protein and fibre'], ['walnuts', 'Good fats, no sugar'], ['guava', 'A whole fruit, not juice'], ['boiledegg', 'Protein'], ['grilledchicken', 'Protein']],
    less: ['Sweets, cold drinks and fruit juice.', 'White rice, white bread and maida. Keep the bowl small.'],
    also: ['Eat at the same times every day.', 'Walk after meals.'],
    doctor: 'If you take insulin or tablets, ask your doctor before you eat less or exercise more. Your sugar can fall too low.',
    from: ['diabetes'], avoid: ['dates', 'raisins', 'nimbupani', 'datealmondshake', 'mangocurdsmoothie', 'beetcarrotjuice', 'kokumsharbat', 'belsharbat', 'aampanna', 'chikki', 'dryfruitladdu', 'anjeer', 'gudpiece', 'breadjam', 'imlichutney', ...SUGARY],
  },
  heart: {
    name: 'Heart or blood pressure', icon: '❤️', short: 'Heart or BP',
    about: 'Less salt helps most. Keep it under 1 teaspoon a day in all food together. You may need even less.',
    foods: [['mixsabzi', 'Vegetables. Cook with less salt.'], ['palaksabzi', 'Leafy greens. Cook with less salt.'], ['moongdalbowl', 'Protein with little fat'], ['oatsmilk', 'Whole grain, no salt'], ['banana', 'Fruit, no salt'], ['orange', 'Fruit, no salt'], ['walnuts', 'Good fats. Eat them without salt.'], ['flax', 'Omega 3'], ['curd', 'No salt. Low-fat is better.'], ['fishtawa', 'Oily fish has omega 3']],
    less: ['Achar, papad, namkeen, chips and packet food. They hold a lot of salt.', 'Ghee, butter and fatty meat.', 'Alcohol.'],
    also: ['Check your blood pressure at home and write it down.', 'Do not smoke.'],
    doctor: 'Take your tablets every day. Chest pain, or sudden weakness on one side, is an emergency.',
    from: ['heart', 'potassium', 'coconutwater'], avoid: ['gurhaltea', 'coconutwater', 'achar', 'papad', 'masalapapad', 'namkeen', 'bhujia', 'chips', 'noodles'],
  },
  thyroid: {
    name: 'Thyroid problem', icon: '🦋', short: 'Thyroid',
    about: 'No food cures it. The tablet does the work, and how you take it matters.',
    foods: [['moongdalbowl', 'Protein with little fat'], ['mixsabzi', 'Fibre, when you get constipated'], ['boiledegg', 'Protein'], ['guava', 'Fibre'], ['curd', 'Protein'], ['walnuts', 'Good fats']],
    less: ['Seaweed, kelp and iodine tablets. Too much iodine can make it worse.', 'Soya and strong coffee close to your tablet.'],
    also: ['Take the thyroid tablet on an empty stomach, 30 to 60 minutes before breakfast.', 'Take iron and calcium tablets at another time of the day.', 'Use normal iodised salt.'],
    doctor: 'Get your blood test on time. Tell your doctor if you become pregnant.',
    from: ['thyroid'],
  },
  metabolism: {
    name: 'Low metabolism', icon: '🔥',
    about: 'Your body burns few calories while you rest. It is rarely the main reason for extra weight, and you can burn more in a day.',
    foods: [['moongdalbowl', 'Protein for your muscles'], ['paneerbhurji', 'A lot of protein'], ['soyabhurji', 'A lot of protein'], ['greekcurd', 'Small, with a lot of protein'], ['boiledegg', 'Protein for your muscles'], ['grilledchicken', 'A lot of protein'], ['sproutschaat', 'Protein and fibre'], ['roastedchana', 'Protein, and it keeps you full'], ['rajmacurry', 'Protein and fibre'],
      ['greentea', 'Good in place of sweet chai. By itself it does not take weight off.']],
    lessTitle: 'Do less of this',
    less: ['Crash diets. You lose muscle too, and your body starts to burn less.', 'Tablets and powders that promise a fast metabolism. They rarely work, and some can harm you.', 'Sitting for hours. Get up and walk a little.'],
    also: ['Strength exercise 2 days a week. It builds muscle, and you burn a little more even at rest.', 'Walk, climb stairs, do housework. Small movements can burn 100 to 800 calories a day.', 'Sleep enough. After short nights people eat more.'],
    doctor: 'Ask for a thyroid blood test when you are often tired, cold or constipated, or your weight goes up and you do not know why. A slow thyroid is treated with a tablet.',
    from: ['metabolism', 'metabolismtips', 'strength', 'adapt', 'crash', 'thyroid'],
  },
  joints: {
    name: 'Knee, back or joint pain', icon: '🦵', short: 'Knee or back pain',
    about: 'Losing extra weight and stronger muscles help most. No food cures joint pain.',
    foods: [['walnuts', 'Omega 3'], ['flax', 'Omega 3'], ['fishtawa', 'Oily fish has omega 3'], ['paneerbhurji', 'Protein for muscles'], ['moongdalbowl', 'Protein for muscles'], ['milk', 'Calcium for bones'], ['boiledegg', 'Protein for muscles']],
    less: ['Sweets and fried food, so extra weight can go down.'],
    also: ['Move every day, slowly at first.', 'The Exercise page leaves out jumps and deep bends for you.'],
    doctor: 'See a doctor for a hot or swollen joint, pain after a fall, or numb legs.',
    from: ['joints'],
  },
  pregnant: {
    name: 'Pregnant', icon: '🤰', sex: 'f',
    about: 'This is not the time to lose weight. The app has turned weight loss and calorie limits off.',
    foods: [['palaksabzi', 'Iron and folate. Wash it well.'], ['masoordal', 'Protein, iron and folate'], ['milk', 'Calcium'], ['curd', 'Calcium and protein'], ['ragimilk', 'Calcium'], ['orange', 'Vitamin C'], ['guava', 'Vitamin C and fibre'], ['walnuts', 'Omega 3'], ['paneerbhurji', 'Protein and calcium']],
    less: ['No alcohol.', 'Tea and coffee: about 2 cups a day at most.', 'Herbal teas. Ask your doctor first.', 'Raw or half-cooked egg, meat and fish. No liver.', 'Milk that was not boiled or pasteurised.'],
    also: ['Take the folic acid, iron and calcium tablets your doctor gives.'],
    doctor: 'Ask your doctor how much weight to gain. Go at once for bleeding, strong pain, or if the baby moves less.',
    from: ['pregnancy', 'chamomile', 'lemongrass'], avoid: ['gurhaltea', 'chamomiletea', 'lemongrasstea', 'bluepeatea', 'ajwainwater', 'methiwater', 'cinnamonwater', 'belsharbat', 'laukijuice', 'karelajuice', 'methiladdu'],
  },
  breastfeeding: {
    name: 'Breastfeeding', short: 'Breast\u00adfeeding', icon: '🤱', sex: 'f',
    about: 'Your body needs extra food now. The app has turned weight loss and calorie limits off.',
    foods: [['milk', 'Calcium and protein'], ['curd', 'Calcium and protein'], ['ragimilk', 'Calcium'], ['palaksabzi', 'Iron'], ['masoordal', 'Protein and iron'], ['daliyaveg', 'Whole grain'], ['walnuts', 'Omega 3'], ['paneerbhurji', 'Protein and calcium']],
    less: ['A lot of tea and coffee. It can keep the baby awake.', 'Herbal teas. Ask your doctor first.', 'Alcohol.'],
    also: ['Drink water when you feed the baby.'],
    doctor: 'If you eat no milk and no egg, ask your doctor about vitamin B12 for you and the baby.',
    from: ['calcium', 'b12', 'chamomile'], avoid: ['gurhaltea', 'chamomiletea', 'bluepeatea'],
  },
  kidney: {
    name: 'Kidney problem', icon: '🫘',
    about: 'The right food depends on your blood tests. Even dal, nuts and banana can be wrong for some people, so the app shows no foods here.',
    foods: [],
    less: ['Salt, achar, papad and packet food.', 'Salt made from potassium ("low sodium" salt), unless your doctor says yes.'],
    also: ['Ask your doctor to send you to a dietitian.', 'Ask how much water, protein and fruit is right for you.'],
    doctor: 'Show your doctor any new food or tablet before you start it, also herbal ones.',
    from: ['kidney', 'potassium', 'lemongrass'], avoid: ['gurhaltea', 'chamomiletea', 'lemongrasstea', 'bluepeatea', 'coconutwater', 'beetcarrotjuice', 'belsharbat', 'tomatosoup', 'kamrakh', ...SMOOTHIE_IDS, ...JUICE_IDS],
  },
  eating: {
    name: 'Eating disorder, now or before', icon: '🫶', short: 'Eating disorder',
    about: 'You deserve support, and you can get better. The app gives no food rules here. Weight loss and calorie limits are off.',
    foods: [], less: [], also: ['Eat with someone you trust when you can.', 'You can hide or skip any number in this app.'],
    doctor: 'Please talk to a doctor or a counsellor. If you faint, or have thoughts of hurting yourself, get help today. In India, Tele MANAS is free on 14416.',
    from: [],
  },
};

// Grams of omega 3 in one serving of the app's food.
export const OMEGA = [['milkwalnut', 1.1], ['walnuts', 1.1], ['chia', 0.9], ['flax', 2.3]];
export const OMEGA_FISH = ['fishcurry', 'fishtawa'];
export const omegaNeed = (sex) => (sex === 'm' ? 1.6 : 1.1);

// The meal and days a food is first offered for. Small foods go on every day, dishes on three days.
const BEST = { milkwalnut: 'dinner', haldimilk: 'dinner', chamomiletea: 'dinner', greentea: 'snack', flax: 'breakfast', chia: 'breakfast', raisins: 'breakfast', ragimilk: 'breakfast', milk: 'breakfast', boiledegg: 'breakfast', orange: 'snack', banana: 'snack', apple: 'snack', guava: 'snack', papaya: 'snack', amla: 'lunch', lemonwater: 'lunch', curd: 'lunch', buttermilk: 'lunch', salad: 'lunch', til: 'lunch', grilledchicken: 'dinner', kalachanachaat: 'snack' };
export const bestMeal = (id, menu) => BEST[id] || Object.keys(menu).find((slot) => menu[slot].includes(id)) || 'lunch';
export const bestDays = (food) => (food.recipe && !['milkwalnut', 'haldimilk', 'chamomiletea', 'greentea'].includes(food.id) ? [0, 2, 4] : [0, 1, 2, 3, 4, 5, 6]);

// A food that helps one problem can be wrong for another one the person also has.
export const clash = (id, conditions) => conditions.find((c) => CARE[c]?.avoid?.includes(id));
export const careFor = (sex) => Object.entries(CARE).filter(([, c]) => !c.sex || c.sex === sex);

export const CARE_SOURCES = {
  aadhair: ['Hair loss: tips for managing', 'American Academy of Dermatology', 'https://www.aad.org/public/diseases/hair-loss/treatment/tips'],
  hairreview: ['Vitamins and minerals in hair loss, a review (PubMed)', 'Almohanna et al., Dermatol Ther, 2019', 'https://doi.org/10.1007/s13555-018-0278-6'],
  hairomega: ['Omega 3 and 6 with antioxidants for hair loss in women: one 6-month study of 120 women, not proof yet (PubMed)', "Le Floc'h et al., J Cosmet Dermatol, 2015", 'https://doi.org/10.1111/jocd.12127'],
  omega: ['Omega 3 in foods and how much you need', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/'],
  iron: ['Iron', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/'],
  zinc: ['Zinc', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Zinc-HealthProfessional/'],
  nhsiron: ['Iron deficiency anaemia', 'NHS', 'https://www.nhs.uk/conditions/iron-deficiency-anaemia/'],
  b12: ['Vitamin B12', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/'],
  vitd: ['Vitamin D', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/'],
  calcium: ['Calcium', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Calcium-Consumer/'],
  aadacne: ['Can the right diet get rid of acne?', 'American Academy of Dermatology', 'https://www.aad.org/public/diseases/acne/causes/diet'],
  gerd: ['Eating with acid reflux', 'US National Institute of Diabetes and Digestive and Kidney Diseases', 'https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/eating-diet-nutrition'],
  constipation: ['Eating with constipation', 'US National Institute of Diabetes and Digestive and Kidney Diseases', 'https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/eating-diet-nutrition'],
  sleep: ['Sleep problems', 'NHS', 'https://www.nhs.uk/every-mind-matters/mental-health-issues/sleep/'],
  pcos: ['International PCOS guideline, 2023', 'Teede et al.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10505534/'],
  heart: ['Heart-healthy foods', 'US National Heart, Lung, and Blood Institute', 'https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-foods'],
  liver: ['Eating with fatty liver', 'US National Institute of Diabetes and Digestive and Kidney Diseases', 'https://www.niddk.nih.gov/health-information/liver-disease/nafld-nash/eating-diet-nutrition'],
  gout: ['Gout diet', 'Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/gout-diet/art-20048524'],
  diabetes: ['Diabetes meal planning', 'US Centers for Disease Control and Prevention', 'https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html'],
  metabolism: ['Metabolism and weight loss', 'Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/weight-loss/in-depth/art-20046508'],
  metabolismtips: ['Can you boost your metabolism?', 'MedlinePlus, US National Library of Medicine', 'https://medlineplus.gov/ency/patientinstructions/000893.htm'],
  strength: ['Exercise and the calories burned at rest, 18 studies', 'Journal of Sports Sciences, 2020', 'https://doi.org/10.1080/02640414.2020.1754716'],
  adapt: ['A 16-week diet and the calories burned at rest, 51 men', 'International Journal of Obesity, 2018', 'https://doi.org/10.1038/ijo.2017.206'],
  crash: ['A very strict diet, a normal diet and muscle, 101 women', 'JAMA Network Open, 2019', 'https://doi.org/10.1001/jamanetworkopen.2019.13733'],
  chamomile: ['Chamomile, use and safety', 'US National Center for Complementary and Integrative Health', 'https://www.nccih.nih.gov/health/chamomile'],
  chamomilesleep: ['Chamomile and sleep, 10 studies', 'Complementary Therapies in Medicine, 2024', 'https://doi.org/10.1016/j.ctim.2024.103071'],
  lemongrass: ['Lemongrass, use and safety', 'Memorial Sloan Kettering Cancer Center', 'https://www.mskcc.org/cancer-care/integrative-medicine/herbs/lemongrass'],
  thyroid: ["Hashimoto's disease", 'US National Institute of Diabetes and Digestive and Kidney Diseases', 'https://www.niddk.nih.gov/health-information/endocrine-diseases/hashimotos-disease'],
  joints: ['Osteoarthritis treatment', 'NHS', 'https://www.nhs.uk/conditions/osteoarthritis/treatment/'],
  pregnancy: ['Foods to avoid in pregnancy', 'NHS', 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/'],
  potassium: ['Potassium and your heart', 'British Heart Foundation', 'https://www.bhf.org.uk/informationsupport/heart-matters-magazine/nutrition/potassium-and-heart-health'],
  coconutwater: ['Coconut water, benefits and who should be careful', 'Cleveland Clinic', 'https://health.clevelandclinic.org/the-health-benefits-of-coconut-water'],
  kidney: ['Eating with kidney disease', 'US National Institute of Diabetes and Digestive and Kidney Diseases', 'https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/eating-nutrition'],
};

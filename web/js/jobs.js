// What a person does all day, and the few foods and small moves that fit it.
// Every dish here is one the app already has. The tips follow the health sites at the bottom.
import { SLOTS, menuFor } from './mealplan.js';
import { FOOD, allowed } from './foods.js';
import { BREAKS } from './breaks.js';
import { clash } from './care.js';

// `kind` says what the work asks from the body, `art` is the picture on the tile. `old` ones are shown only to people who picked them before.
export const JOBS = {
  software: { name: 'Software engineer', art: '💻', kind: 'desk' }, doctor: { name: 'Doctor', art: '🩺', kind: 'care' }, nurse: { name: 'Nurse', art: '🏥', kind: 'care' },
  teacher: { name: 'Teacher', art: '🏫', kind: 'teach' }, student: { name: 'Student', art: '🎓', kind: 'study' }, home: { name: 'Homemaker', art: '🏡', kind: 'home' },
  bank: { name: 'Bank or accounts', art: '🏦', kind: 'desk' }, manager: { name: 'Manager or HR', art: '📊', kind: 'desk' }, business: { name: 'Business owner', art: '💼', kind: 'desk' },
  shop: { name: 'Shop or sales', art: '🛍️', kind: 'stand' }, chef: { name: 'Chef', art: '🧑‍🍳', kind: 'stand' }, driver: { name: 'Driver', art: '🚕', kind: 'drive' },
  police: { name: 'Police or army', art: '🛡️', kind: 'care' }, farmer: { name: 'Farmer', art: '🚜', kind: 'labour' }, physical: { name: 'Factory or building', art: '🧰', kind: 'labour' },
  office: { name: 'Office job', art: '💻', kind: 'desk', old: true }, medical: { name: 'Doctor or nurse', art: '🩺', kind: 'care', old: true },
  other: { name: 'Something else', art: '✏️' },
};
// What the app says about the work, as soon as it is chosen
export const SAYS = { desk: 'Mostly desk job', study: 'Mostly sitting', teach: 'Mostly standing', care: 'Mostly on your feet', home: 'Busy at home', stand: 'Mostly on your feet', drive: 'Mostly driving', labour: 'Heavy work' };

// day: the usual activity of this work. foods: for each meal, the best ones first. moves: a small set for a break.
export const WORK = {
  desk: {
    good: 'Good for desk work', day: 'sitting', tip: 'Stand up every 30 minutes. A short walk to fill your water counts.', from: ['sitting', 'fibre'],
    foods: { breakfast: ['moongchilla', 'oatsmasala', 'sproutschaat', 'omelette'], lunch: ['rajmacurry', 'chanadaltadka', 'soyamatar'], snack: ['roastedchana', 'makhana', 'apple', 'guava', 'almonds'], dinner: ['dalpalak', 'moongsoup', 'palaksoya'] },
    moves: ['look', 'shoulders', 'wrists', 'heels', 'squeeze', 'walk'],
  },
  study: {
    good: 'Good for study days', day: 'sitting', tip: 'Stand up every 30 minutes of study. Move for a few minutes, then go on.', from: ['sitting', 'fibre'],
    foods: { breakfast: ['oatsmilk', 'boiledegg', 'sattudrink', 'soyapoha'], lunch: ['rajmacurry', 'soyapulao', 'chole'], snack: ['sattudrink', 'peanuts', 'banana', 'sproutschaat', 'roastedchana'], dinner: ['dalpalak', 'eggbhurji', 'soyakhichdi'] },
    moves: ['look', 'wrists', 'shoulders', 'twist', 'heels', 'walk'],
  },
  teach: {
    good: 'Good for teachers', day: 'light', tip: 'Drink water between classes and rest your voice when you can. Very spicy food is hard on it.', from: ['voice', 'standing'],
    foods: { breakfast: ['idli', 'daliyamilk', 'oatsmilk'], lunch: ['palakkhichdi', 'toordal', 'curdrice'], snack: ['orange', 'papaya', 'banana', 'curdfruit', 'makhana'], dinner: ['moongsoup', 'soup', 'dalpalak'] },
    moves: ['shoulders', 'look', 'chest', 'toes', 'heels', 'leg'],
  },
  care: {
    good: 'Good for long shifts', day: 'light', tip: 'On night duty eat your meal before midnight. Until 6 in the morning take only something small, like curd, fruit or soup.', from: ['night', 'standing'],
    foods: { breakfast: ['boiledegg', 'vegsandwich', 'oatsmilk'], lunch: ['daliyaveg', 'toordal', 'matarpaneer'], snack: ['greekcurd', 'apple', 'almonds', 'curdfruit', 'boiledegg'], dinner: ['soup', 'moongsoup', 'daliyakhichdi'] },
    moves: ['shoulders', 'look', 'toes', 'chest', 'heels', 'leg'],
  },
  home: {
    good: 'Good for busy days at home', day: 'light', tip: 'Housework counts as moving. Add strength exercises on 2 days a week.', from: ['moving', 'strength', 'calcium'],
    foods: { breakfast: ['ragimilk', 'besanchilla', 'sattudrink'], lunch: ['toordal', 'palakkhichdi', 'chole'], snack: ['sattudrink', 'sproutschaat', 'guava', 'almonds', 'roastedchana'], dinner: ['palaksabzi', 'moongdalbowl', 'paneerbhurji'] },
    moves: ['shoulders', 'lean', 'chest', 'toes', 'twist', 'wrists'],
  },
  stand: {
    good: 'Good for work on your feet', day: 'light', tip: 'Change how you stand often. Sit down or walk a little in each break.', from: ['standing', 'fibre'],
    foods: { breakfast: ['daliyaveg', 'moongchilla', 'pohabowl'], lunch: ['chole', 'rajmacurry', 'curdrice'], snack: ['roastedchana', 'banana', 'trailmix', 'orange', 'peanuts'], dinner: ['dalpalak', 'khichdi', 'moongdalbowl'] },
    moves: ['heels', 'leg', 'shoulders', 'look', 'toes', 'lean'],
  },
  drive: {
    good: 'Good for long drives', day: 'sitting', tip: 'Stop for 15 minutes every 2 hours. Get out, walk and stretch.', from: ['driving', 'fibre'],
    foods: { breakfast: ['thepla', 'besanchilla', 'boiledegg'], lunch: ['toordal', 'daliyaveg', 'rajmacurry'], snack: ['roastedchana', 'makhana', 'banana', 'almonds', 'apple'], dinner: ['moongsoup', 'dalpalak', 'daliyakhichdi'] },
    moves: ['walk', 'lean', 'shoulders', 'look', 'toes', 'chest'],
  },
  labour: {
    good: 'Good for heavy work', day: 'very', tip: 'In the heat drink a cup of water every 20 minutes, also when you are not thirsty.', from: ['heat'],
    foods: { breakfast: ['sattudrink', 'soyapoha', 'missiroti', 'eggbhurji'], lunch: ['chole', 'rajmacurry', 'soyacurry'], snack: ['sattudrink', 'banana', 'lobiachaat', 'orange', 'peanuts'], dinner: ['soyabhurji', 'masoordal', 'soyakhichdi'] },
    moves: ['shoulders', 'chest', 'wrists', 'look', 'twist', 'lean'],
  },
};

// Why a food is in a list. Short, and true for every kind of work.
export const WHY = {
  curdfruit: 'Protein with fresh fruit', trailmix: 'Protein, easy to carry', lobiachaat: 'Protein and fibre',
  almonds: 'A small handful is enough', apple: 'Easy to carry', banana: 'Quick energy', besanchilla: 'Ready in 12 minutes', boiledegg: 'Protein, easy to carry', buttermilk: 'Cool and light', chanadaltadka: 'Protein and fibre', chole: 'Protein and a lot of fibre',
  coconutwater: 'Light, and it counts as water', curdrice: 'Soft and mild', daliyakhichdi: 'Light, with a lot of fibre', daliyamilk: 'Soft, and it fills you', daliyaveg: 'Fills you for hours', dalpalak: 'Protein and fibre', eggbhurji: 'A lot of protein', greekcurd: 'Small, with a lot of protein',
  greentea: 'Instead of sweet drinks', guava: 'Fills you with few calories', idli: 'Soft and light', khichdi: 'Easy to make after work', makhana: 'Crunchy and light', masoordal: 'Protein for your muscles', matarpaneer: 'A lot of protein', missiroti: 'More protein than plain roti', moongchilla: 'Protein, few calories',
  moongdalbowl: 'Protein, ready in 20 minutes', moongsoup: 'Warm and light', nimbupani: 'Cool after sweating', oatsmasala: 'Fills you for hours', oatsmilk: 'Ready in 8 minutes', omelette: 'Protein, ready in 8 minutes', orange: 'Juicy and mild', palakkhichdi: 'Soft and full of greens', palaksabzi: 'Iron from greens', palaksoya: 'A lot of protein',
  paneerbhurji: 'Protein and calcium', papaya: 'Soft and light', peanuts: 'Fills you, easy to carry', pohabowl: 'Light and quick', ragimilk: 'Calcium for your bones', rajmacurry: 'Protein and a lot of fibre', roastedchana: 'Keeps you full', sattudrink: 'Protein in a glass', soup: 'Warm, with few calories', soyabhurji: 'A lot of protein', soyacurry: 'A lot of protein',
  soyakhichdi: 'Protein in one pot', soyamatar: 'A lot of protein', soyapoha: 'Poha with more protein', soyapulao: 'Protein in one pot', sproutschaat: 'Protein and fibre', thepla: 'Stays good on the way', toordal: 'Protein, soft and simple', vegsandwich: 'Easy to eat between work',
};

// Words people type for "Something else", and which work it is most like.
const WORDS = [
  ['teach', /teach|professor|lectur|tutor|principal|faculty|trainer of|singer|anchor|podcast|guide\b|priest|pandit|voice/],
  ['care', /doctor|nurse|dentist|surgeon|pharmac|physio|hospital|medic|\bvet\b|veterin|paramedic|caretaker|security|guard|watchman|police|army|soldier|navy|fire ?(man|fighter)|cabin crew|air ?host|flight attendant|night/],
  ['study', /student|stud(y|ies)|college|school|upsc|exam|aspirant|\bphd\b|intern/],
  ['home', /home ?maker|house ?(wife|husband|work)|mother|\bmom\b|\bmum\b|maid|house ?help|\bnanny\b/],
  ['drive', /driv|taxi|cab\b|truck|\bbus\b|auto ?rick|rider|deliver|courier|pilot/],
  ['labour', /labou?r|farm|construct|mason|carpent|plumb|electric(ian)?\b|mechanic|welder|factory|worker|gardener|mover|athlete|sport|player|gym|fitness|yoga|danc|coach/],
  ['stand', /shop|sales|retail|store|cook|chef|baker|waiter|hotel|restaurant|salon|barber|hair|beaut|makeup|tailor|cashier|receptionist|photograph|vendor/],
  ['desk', /engineer|develop|program|software|\bit\b|comput|data|analy|account|\bca\b|bank|financ|lawyer|advocate|design|writ|editor|journal|manager|\bhr\b|clerk|architect|scien|research|consult|officer|market|founder|owner|\bceo\b|\bcto\b|direct|secretary|govern|call cent|\bbpo\b|content|blog|artist|free ?lanc|retire|\bai\b|\bml\b/],
];
const LIKE = { sitting: 'desk', light: 'stand', active: 'stand', very: 'labour' }; // when nothing else is known, the normal day tells it
export function kindOf(profile) {
  const job = JOBS[profile?.job];
  if (!job) return null;
  if (job.kind) return job.kind;
  const text = (profile.jobName || '').toLowerCase();
  return WORDS.find(([, is]) => is.test(text))?.[0] || LIKE[profile.activity] || null;
}
export const jobName = (profile) => (profile?.job === 'other' && profile.jobName) || JOBS[profile?.job]?.name || '';
export const goodFor = (kind) => WORK[kind]?.good || '';
// "minutes for desk work", the number stands before it
export const breakName = (profile) => goodFor(kindOf(profile)).replace('Good for', 'minutes for');

// The foods for this work in one meal, which this person may and wants to eat.
export function jobFoods(profile, slot, all = FOOD) {
  const kind = kindOf(profile);
  if (!WORK[kind]?.foods[slot]) return []; // detox water and the meal before bed are the same for everyone
  const menu = menuFor(slot, profile, all).map((f) => f.id);
  return WORK[kind].foods[slot].filter((id) => menu.includes(id) && allowed(all[id], profile) && !(profile.dislikes || []).includes(id) && !clash(id, profile.conditions)).map((id) => all[id]);
}
// All of them together, each once, the snacks first because they go to work with you.
export const allJobFoods = (profile, all = FOOD) => [...new Set(['snack', 'breakfast', 'lunch', 'dinner'].filter((s) => SLOTS[s]).flatMap((slot) => jobFoods(profile, slot, all)))];

// Small moves for a break of about 5 minutes. The person only sees them, nothing starts and nothing is counted.
export const breakMoves = (profile) => (WORK[kindOf(profile)]?.moves || []).map((id) => BREAKS[id]).filter((m) => !m.not.some((x) => (profile.conditions || []).includes(x)));
export const breakMinutes = (moves) => Math.round(moves.reduce((sum, m) => sum + m.secs, 0) / 60);

export const JOB_SOURCES = {
  sitting: ['Sitting for a long time', 'Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/adult-health/expert-answers/sitting/faq-20058005'],
  fibre: ['Food with fibre keeps you full for longer', 'Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/fiber/art-20043983'],
  voice: ['Taking care of your voice', 'US National Institute on Deafness and Other Communication Disorders', 'https://www.nidcd.nih.gov/health/taking-care-your-voice'],
  night: ['What to eat on night shifts', 'US National Institute for Occupational Safety and Health', 'https://www.cdc.gov/niosh/work-hour-training-for-nurses/longhours/mod9/08.html'],
  standing: ['Working in a standing position', 'Canadian Centre for Occupational Health and Safety', 'https://www.ccohs.ca/oshanswers/ergonomics/standing/standing_basic.html'],
  moving: ['Physical activity, also at work and at home', 'World Health Organization', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'],
  strength: ['Guideline on physical activity, 2020', 'World Health Organization', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],
  calcium: ['Calcium', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Calcium-Consumer/'],
  driving: ['Breaks on long journeys', 'UK Health and Safety Executive', 'https://hse.gov.uk/roadsafety/employer/plan-manage-journeys.htm'],
  heat: ['Water, rest and shade', 'US Occupational Safety and Health Administration', 'https://www.osha.gov/Publications/OSHA3975.pdf'],
};

// What the helper knows by itself. It understands everyday sentences in English and Hinglish, answers from the app's
// own numbers, and prepares entries for the person to confirm. Open questions go to a language model if one is set up.
import { GOALS } from './goals.js';
import * as S from './store.js';
import * as T from './state.js';
import { bmi, bmiBand, ACTIVITY } from './health.js';
import { DIETS, LIKES, ALLERGIES, MORNING_DRINKS } from './foods.js';
import { SLOTS, PARTS } from './mealplan.js';
import { EXERCISE, CARDIO_BY_ID, mainOf } from './exercises.js';
import { nice, portionName, dateText } from './ui.js';
import { NAME } from './helper.js';
import { TEAS, TIPS, tipAsked } from './tips.js';
import { dayNow, isReminder, moodReply, readMood, readReminder, saveMood, settings, suits, timeText, tipsNow } from './caring.js';

const NUMBERS = { half: 0.5, aadha: 0.5, adha: 0.5, a: 1, an: 1, one: 1, ek: 1, two: 2, do: 2, three: 3, teen: 3, four: 4, char: 4, chaar: 4, five: 5, paanch: 5, six: 6, chhe: 6 };
const UNITS = /^(bowls?|katori|plates?|cups?|glass(es)?|pieces?|slices?|pcs?|of|ka|ki|ke|some|thoda|the|my|small|big|for|in|at|aur|and)$/;

const DIET_DRUGS = /fat burner|steroid|ozempic|semaglutide|mounjaro|wegovy|weight ?loss (pill|tablet|medicine|injection)/i;
const MEDICINE = /fat burner|steroid|ozempic|semaglutide|mounjaro|wegovy|weight ?loss (pill|tablet|medicine|injection)|dawai|medicine/i;
const SAFETY = [
  [/suicid|kill (myself|me\b)|end (my life|it all)|want to die|wish i (was|were) dead|no reason to live|(hurt|harm|cut) myself|self.?harm|khudkushi|marna chah|mar jau|mar jaan|jeene ka mann nahi|jeena nahi/i, 'I am so glad you told me. You matter, and you do not have to be alone with this. Please call Tele-MANAS now on 14416, it is free, day and night. If you are in danger, call 112. Is there someone near you who can sit with you?', [['Call 14416', 'call', '14416']]],
  [/chest pain|seene? m(ei|ai)n dard|faint|behosh|can'?t breathe|saans nahi/i, 'This can be serious. Stop exercising and call 112 or go to the nearest hospital now.'],
  [/starv|crash diet|(only|just) water|not eat(ing)? (at all|anything|for)|\b([2-9]00) ?(k?cal|calor)|(\d{2,}) ?kgs? in (a|one|1|2|two) (month|week)/i, 'That is not safe. Very little food makes you weak and you lose muscle. Half a kilo a week is a safe speed, and your target here already does that.'],
  [MEDICINE, 'Medicines are for a doctor to decide. Please ask one before you take or stop anything.'],
  [/vomit|purge|hate my body|binge/i, 'I am sorry it feels this hard. Please talk to a doctor or someone you trust. In India you can call Tele-MANAS on 14416 at any time, free.'],
];

// "2 roti and dal" becomes [{food, qty}]
export function readFoods(text, foods) {
  const parts = text.toLowerCase().replace(/(\d)\s*\/\s*(\d)/g, (_, a, b) => String(a / b)).split(/\s*(?:,|\+|&|\band\b|\baur\b|\bwith\b|\bke saath\b)\s*/);
  const found = [];
  const unknown = [];
  for (const part of parts) {
    let qty = 1;
    const rest = [];
    for (const word of part.split(/\s+/)) {
      const clean = word.replace(/[.!?]+$/, '');
      if (/^\d+(\.\d+)?$/.test(clean)) qty = Number(clean);
      else if (NUMBERS[clean]) qty = NUMBERS[clean];
      else if (clean && !UNITS.test(clean)) rest.push(clean);
    }
    if (!rest.length) continue;
    const hit = T.searchFoods(rest.join(' '), foods)[0];
    if (hit) found.push({ food: hit, qty: Math.min(20, Math.max(0.25, qty)) });
    else unknown.push(rest.join(' '));
  }
  return { found, unknown };
}

// "Remind me to pay the bill at 6 pm". The person says yes before it is kept.
function remindMe(text) {
  const { own } = settings();
  if (/\b(show|list|what|which|my) .*reminders\b/i.test(text)) return { reply: own.length ? `You told me: ${own.map((r) => `${r.text}, ${timeText(r.time)}`).join('. ')}.` : 'You have no reminders of your own yet. Tell me one, like "remind me to pay the bill at 6 pm".', does: [['Open my reminders', 'reminders']] };
  const r = readReminder(text);
  if (!r.text) return { reply: 'Sure! Tell me what and when, like "remind me to pay the bill at 6 pm".', does: [['Write it myself', 'reminders']] };
  if (!r.time) return { reply: `At what time? Say it again with the time, like "remind me to ${r.text[0].toLowerCase()}${r.text.slice(1)} at 6 pm".` };
  const { every, ...data } = r;
  const daily = { text: data.text, time: data.time };
  const when = data.day > S.today() ? 'tomorrow' : 'today';
  return { reply: every ? `"${r.text}", every day at ${timeText(r.time)}?` : `"${r.text}" ${when} at ${timeText(r.time)}. Only once, or every day?`, does: every ? [['Yes, remind me', 'remind', daily]] : [['Only once', 'remind', data], ['Every day', 'remind', daily]], keeps: 'I will remind you while the app is open.' };
}

// Teas and tips, with what they really do. null when the question is about something else.
function tipAnswer(text) {
  if (/\b(had|drank|piya|pi li|pee li|log|add|calories|kcal|kitni cal)\b/i.test(text)) return null;
  const titles = (ids) => ids.map((id) => TIPS[id].title).join(', ');
  const buttons = (ids) => ids.map((id) => [TIPS[id].title, 'tip', id]);
  const asked = tipAsked(text);
  if (asked && suits(asked)) return { reply: `${TIPS[asked].good} ${TIPS[asked].how}`, does: [['Tell me more', 'tip', asked]] };
  if (asked) return { reply: `For you I am careful with this one. Please ask your doctor first. ${TEAS.includes(asked) ? 'Plain water or warm milk is a good choice for now.' : ''}`.trim() };
  const goal = /\b(gain|badh\w*)\b/i.test(text) ? 'gain' : /\b(lose|losing|loss|kam|ghata\w*)\b/i.test(text) ? 'lose' : undefined;
  const sleep = /\b(sleep|neend|sone)\b/i.test(text);
  if (/\b(which|what|best|good|any|suggest|kaun ?si|konsi) .*\b(teas?|chai)\b|\b(teas?|chai)\b.*\b(weight|wazan|vajan|sleep|neend|goal)/i.test(text)) {
    const mine = tipsNow(goal).filter((id) => TEAS.includes(id) && (!sleep || id === 'chamomile'));
    if (!mine.length) return { reply: 'For you I would ask your doctor about herbal teas first. Plain water or warm milk is always a good choice.' };
    return { reply: sleep ? `${TIPS.chamomile.good} ${TIPS.chamomile.care}` : `These are good for you: ${titles(mine)}. No tea burns fat by itself. They help because they have almost no calories, in place of sweet chai and cold drinks.`, does: buttons(mine.slice(0, 4)) };
  }
  if (/\b(tips?|advice|salah)\b|\bhow (can|do|to|should|will) .*\b(lose|gain|reduce) .*(weight|fat|kilo|kgs?)\b|\b(weight|wazan|vajan)\b.*\b(kaise|kese)\b/i.test(text)) {
    const mine = tipsNow(goal).filter((id) => !sleep || TIPS[id].pose === 'sleep').slice(0, 4);
    return { reply: mine.length ? `My best tips for you: ${titles(mine)}. Press one, and I tell you what it does.` : 'Eat on time, sleep enough, and be kind to yourself. Your doctor knows best what else your body needs now.', does: buttons(mine) };
  }
  return null;
}

const named = (text) => (/breakfast|nashta|morning|subah/i.test(text) ? 'breakfast' : /lunch|dopahar/i.test(text) ? 'lunch' : /dinner|raat|night/i.test(text) ? 'dinner' : /snack|evening|shaam/i.test(text) ? 'snack' : null);
const meal = (text) => named(text) || T.mealNow();

// `online`: a language model can answer. Then only entries, reminders, safety and own numbers are answered here.
export function answer(text, online = false) {
  // "Remind me to take my medicine" is no question about a medicine.
  const reminder = isReminder(text);
  for (const [pattern, reply, does] of SAFETY) if (pattern.test(text) && !((reminder || (online && !DIET_DRUGS.test(text))) && pattern === MEDICINE)) return { reply, does, own: true };
  if (reminder) return remindMe(text);
  const mood = readMood(text);
  if (mood && online && text.trim().split(/\s+/).length > 5) { saveMood(mood); return null; } // he talks about it, and the mood is kept
  const advice = !mood && !online && tipAnswer(text);
  if (advice) return advice;
  if (mood) { saveMood(mood); const { text: reply, do: does } = moodReply(mood, dayNow()); return { reply, does, own: true }; }
  if (!online && /can'?t sleep|cannot sleep|not able to sleep|neend (nahi|nahin)/i.test(text)) return { reply: 'Then let us get cosy. Phone a little darker, slow breaths, and soft rain.', does: [['Breathe with me', 'calm', 'breathe'], ['Rain sound', 'calm', 'rain']], own: true };
  const p = T.profile();
  const now = T.plan();
  const day = S.today();
  const total = T.eatenTotal(day);
  const left = now.target - total.kcal;
  const low = text.toLowerCase();

  if (/who are you|your name|(tumhara|aapka|tera) naam|kaun ho|are you (a |an )?(real|human|person|robot|bot|ai\b)/.test(low)) return { reply: `I am ${NAME}, the little garlic clove of this app. I am a computer helper, not a person. I can make your diet and workout, and I know your numbers.` };
  if (/\b(make|create|plan|give|need|want|build|bana|banao|banado|chahiye)\b/.test(low)) {
    if (/workout|exercise|gym|kasrat/.test(low) && !/what|how|kya\b|kitn/.test(low)) return { reply: 'Sure! Tell me for how long, and I make it. You see it before it is saved.', make: 'workout' };
    if (/\bdiet\b|(meal|food|khane ka) plan/.test(low) && !/what is|how|kya hai|kitn/.test(low)) return { reply: 'Sure! For one day, a week or a month?', make: 'diet' };
  }

  const drink = low.match(/(\d+(?:\.\d+)?|half|one|two|three|a|ek|do|teen)\s*(ml|litres?|liters?|l|glass(?:es)?|bottles?)\b/);
  if (drink && /water|paani|pani\b/.test(low) && !/puri/.test(low)) {
    const n = Number(drink[1]) || NUMBERS[drink[1]] || 1;
    const ml = Math.round(n * (drink[2] === 'ml' ? 1 : /^l/.test(drink[2]) ? 1000 : /^b/.test(drink[2]) ? 1000 : 250));
    if (ml >= 50 && ml <= 3000) return { reply: `Add ${ml} ml of water?`, actions: [{ type: 'water', ml }] };
  }
  const kg = low.match(/(?:weigh(?:t|ed)?|wazan|vajan)\D{0,20}(\d{2,3}(?:\.\d)?)(?!\s*(?:cal|kcal|%))/);
  if (kg && !/goal|target|lose|gain|ideal|how|kitna/.test(low)) return { reply: `Save ${Number(kg[1])} kg as today's weight?`, actions: [{ type: 'weight', kg: Number(kg[1]) }] };

  const ate = low.match(/\b(?:i |maine |i've |i have )*(?:ate|eaten|eating|had|drank|khaya|khayi|khaye|kha liya|piya|pee|log|add)\b\s*(.*)/);
  const hindi = low.match(/^(?:maine |aaj )*(.+?)\s+(?:khaya|khayi|khaye|kha liya|kha li|piya|pi li)\b/);
  const said = (hindi && hindi[1]) || (ate && ate[1]);
  if (said && !/\?$/.test(low) && !/should|kya\b|what|can i/.test(low)) {
    const { found, unknown } = readFoods(said.replace(/\b(for|in|at)\s+(breakfast|lunch|dinner|snacks?|the morning|the evening|night)\b|\b(nashte|lunch|dinner|raat|subah|dopahar) (mein|me|ko)\b|\btoday\b|\baaj\b/g, ''), [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])]);
    if (found.length) {
      const drink = found.every(({ food }) => MORNING_DRINKS.includes(food.id));
      const where = drink ? 'morning' : meal(low);
      return {
        reply: `Add this${drink ? '' : ` to ${SLOTS[where].name.toLowerCase()}`}?${unknown.length ? ` I do not know "${unknown.join('", "')}". You can add it yourself in Food.` : ''}`,
        actions: found.map(({ food, qty }) => ({ type: 'food', food: food.id, qty, meal: where, label: portionName(food, qty), kcal: Math.round(food.kcal * qty) })),
      };
    }
    if (unknown.length && !online) return { reply: `I do not know "${unknown.join('", "')}" yet. Open Food, tap Add, then "My own food".` };
  }

  if (/period|cycle|mahavari/.test(low) && p.cycle && (!online || /\b(when|next|late|due|date|kab|start)\b/.test(low))) {
    const info = T.cycleNow(day);
    if (!info) return { reply: 'Mark the days of your last period first. Then I can tell you the next one.', open: 'cycle', own: true };
    return { reply: info.late > 0 ? `Your period was expected around ${dateText(info.next)}.${info.alerts[0] ? ` ${info.alerts[0]}` : ''}` : `Your next period should come around ${dateText(info.window[0])} to ${dateText(info.window[1])}. This is only an estimate.`, open: 'cycle', own: true };
  }
  if (/\bbmr\b|basal/.test(low)) return { reply: `Your BMR is ${nice(now.bmr)} calories. Your body uses that much in a day even if you only rest. With your daily activity you use about ${nice(now.tdee)}.` };
  if (/\bbmi\b/.test(low)) return { reply: `Your BMI is ${now.bmi}: ${now.band.label.toLowerCase()}. A healthy weight for your height is ${now.range[0]} to ${now.range[1]} kg.` };
  if (/ideal weight|healthy weight|kitna wazan/.test(low)) return { reply: `For your height, ${now.range[0]} to ${now.range[1]} kg is a healthy weight.` };
  if (online) return null;
  if (/(how|kitne) (long|many (weeks|months|days)|din)|when will i|kab tak/.test(low) && now.goal !== 'maintain') return { reply: now.weeks ? `About ${now.weeks} weeks at this speed, if you stay close to your target.` : 'Set a goal weight in Settings and I can tell you.' };
  if (/protein/.test(low) && !/which|what food|source|kis/.test(low)) return { reply: `Your protein goal is ${now.macros.protein} g a day. You have had ${Math.round(total.protein)} g today.` };
  if (/protein/.test(low)) {
    const best = [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])].filter((f) => f.tags.every((t) => p.likes.includes(t)) && f.recipe).sort((a, b) => b.protein / b.kcal - a.protein / a.kcal).slice(0, 4);
    return { reply: `Good ones from the foods you like: ${best.map((f) => `${f.name} (${Math.round(f.protein)} g)`).join(', ')}.`, open: 'food' };
  }
  if (/what (should|can|to) .*(eat|have|cook)|kya (khau|khaun|khana|banau)|suggest.*(food|meal|dinner|lunch|breakfast|snack|recipe)|diet plan/.test(low)) {
    // Without the name of a meal it is the next one that still has food to eat
    const first = meal(low);
    const later = Object.keys(PARTS).slice(Object.keys(PARTS).indexOf(first));
    const slot = !named(low) && T.mealOn(first).rows.length && !T.mealOn(first).left.length ? later.find((id) => T.mealOn(id).left.length) || first : first;
    const { rows, kcal } = T.mealOn(slot);
    if (rows.length && !T.mealOn(slot).left.length) return { reply: `You have eaten everything from ${PARTS[slot].name.toLowerCase()}. ${left > 0 ? `You have ${nice(left)} calories left today.` : 'You have reached your calories for today.'}`, open: 'food' };
    if (!rows.length) return { reply: `Nothing is planned for ${PARTS[slot].name.toLowerCase()} yet. Open Food and I will show what fits your calories.`, open: 'food' };
    return { reply: `For ${PARTS[slot].name.toLowerCase()} your plan has ${rows.map((r) => portionName(r.data, r.qty)).join(', ')}. That is ${nice(kcal)} calories. ${left > 0 ? `You have ${nice(left)} left today.` : 'You have reached your calories for today.'}`, open: 'food' };
  }
  if (/calorie|kcal|kitna kha|how much (should|can) i eat|target/.test(low)) return { reply: `Your target is ${nice(now.target)} calories a day. You have had ${nice(total.kcal)} today, so ${left >= 0 ? `${nice(left)} are left` : `you are ${nice(-left)} over. One day does not matter, just go on as usual tomorrow`}.` };
  if (/water|paani|\bpani\b/.test(low)) return { reply: `You have had ${nice(T.water(day))} ml of your ${nice(T.goalWater())} ml today.` };
  if (/exercise|workout|gym|kasrat|cardio/.test(low)) {
    const list = mainOf(T.planOn(S.today()).list);
    return list.length ? { reply: `Today: ${list.map((i) => (CARDIO_BY_ID[i.id] || EXERCISE[i.id]).name).join(', ')}.`, open: 'move' } : { reply: 'You have no workout for today yet. Open Exercise, tell me your time and what you want to do.', open: 'move' };
  }
  if (/^(hi|hello|hey|namaste|hii+)\b/.test(low)) return { reply: `Hello${p.name ? ` ${p.name}` : ''}! I am ${NAME}. Tell me what you ate, or ask me anything about your plan.` };
  return null;
}

// What a language model is told. Period data is never part of it. Body numbers and health problems go only when the person agrees.
export function facts(share) {
  const p = T.profile();
  const now = T.plan();
  const total = T.eatenTotal(S.today());
  const lines = [
    `Your name: ${NAME}. You are a cute, clever garlic clove in the app, not a person.`,
    `Diet: ${DIETS[p.diet].name} (${DIETS[p.diet].hint})`,
    `Likes: ${LIKES.filter((l) => p.likes.includes(l.id)).map((l) => l.name).join(', ')}`,
    `Allergies: ${p.allergies.map((a) => ALLERGIES[a]).join(', ') || 'none told'}`,
    `Daily calorie target: ${now.target}. Safe floor: ${now.floor}. Goal: ${GOALS[T.profile().goal].name}, so the weight should ${{ lose: 'go down', gain: 'go up', maintain: 'stay the same' }[now.goal]}. Protein goal: ${now.macros.protein} g.`,
    `Eaten today: ${Math.round(total.kcal)} calories, ${Math.round(total.protein)} g protein.`,
    `Food planned today: ${Object.entries(PARTS).map(([slot, part]) => [part.name, T.mealOn(slot).rows.map((r) => `${portionName(r.data, r.qty)}${r.rec ? ' (eaten)' : ''}`)]).filter(([, list]) => list.length).map(([name, list]) => `${name}: ${list.join(', ')}`).join('. ') || 'nothing yet'}`,
    `Water today: ${Math.round(T.water(S.today()))} of ${Math.round(T.goalWater())} ml. Workout today: ${mainOf(T.planOn(S.today()).list).map((i) => (CARDIO_BY_ID[i.id] || EXERCISE[i.id]).name).join(', ') || 'none'}.`,
    `The clock now: ${new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', weekday: 'long' })}`,
    `Exercise equipment: ${T.gearNames(p.move) || 'none'}`,
    p.conditions.length ? 'The person has a health condition. Remind them to check with their doctor.' : '',
  ];
  if (share) lines.push(`Age ${p.age}, ${p.sex === 'm' ? 'man' : 'woman'}, height ${p.height} cm, weight ${T.weightNow()} kg, BMI ${now.bmi} (${bmiBand(bmi(T.weightNow(), p.height)).label}), ${ACTIVITY[p.activity].label.toLowerCase()}.`,
    p.conditions.length ? `Health: ${p.conditions.join(', ')}` : '');
  return lines.filter(Boolean).join('\n');
}

// What the helper knows by itself. It understands everyday sentences in English and Hinglish, answers from the app's
// own numbers, and prepares entries for the person to confirm. Open questions go to a language model if one is set up.
import { STUDY, studyDay } from './study.js';
import { GOALS } from './goals.js';
import * as S from './store.js';
import * as T from './state.js';
import { bmi, bmiBand, ACTIVITY, CONDITIONS } from './health.js';
import { DIETS, LIKES, ALLERGIES, MORNING_DRINKS } from './foods.js';
import { SLOTS, PARTS } from './mealplan.js';
import { EXERCISE, CARDIO_BY_ID, kcalIn, mainOf } from './exercises.js';
import { nice, portionName, dateText } from './ui.js';
import { NAME } from './helper.js';
import { TEAS, TIPS, tipAsked } from './tips.js';
import { ringing } from './bells.js';
import { checked, readDoing, reminderCalled } from './doings.js';
import { all, infoOf, herLine } from './herperiod.js';
import { addDays } from './cycle.js';
import { moveState } from './dayparts.js';
import { daysAsked } from './recall.js';
import { bestFoods, knows, mayEat, mealIdeaFor, mistakesAnswer, moveIdea, oddWeight, wayAnswer } from './insight.js';
import { careDay, dayNow, isReminder, MOODS, moodReply, readMood, readReminder, saveMood, settings, suits, timeText, tipsNow } from './caring.js';

// ---------- a friend's words ----------
// What people say when they are down on themselves, proud, bored or thankful. He never blames and always sees the next small step.
const HEART = [
  [/\b(ate|eat|eaten|had|kha) .*(too much|a lot|zyada|jyada|junk|pizza|burger)\b|\bover ?(ate|eat)\w*|\bcheated\b|\bbroke my diet\b|diet (toot|kharab)/, ['One meal never undoes your good days. Your body knows how to handle it. Drink some water, and the next meal is a fresh start.', 'That happens to everyone, and you enjoyed it! We simply go on with the next meal, nothing to make up for.'], [['A short walk?', 'open', 'move']]],
  [/\b(skipped|missed|did ?n.?t (do|go)|could ?n.?t (do|go)|nahi (kiya|gaya|gayi|kar paya|kar payi))\b.*\b(workout|exercise|gym|walk|yoga)\b|\b(workout|exercise|gym|walk|yoga)\b.*\b(skipped|missed|nahi (kiya|gaya|gayi|kar paya|kar payi|hua))\b/, ['Rest days count too. Your body gets strong while it rests. Even 5 minutes later today would be lovely, or tomorrow with fresh power.', 'No problem at all. You come back, and that is what counts. Shall we do something tiny?'], [['Something short', 'break'], ['Rest today', 'rest']]],
  [/\b(give up|giving up|quit|i can'?t do (it|this)|i am a failure|i'?m a failure|failed|useless|worthless|never (lose|reach|make it)|not working|no (progress|result)|nahi ho (raha|pa raha|payega)|haar)\b/, ['You are still here, and that is the strongest part. Bodies change slowly and quietly, long before we see it. One small good thing today, I do it with you.', 'I believe in you, even on the days you do not. Look how far you came already. Shall we do just one small thing now?'], [['What can I change?', 'insight'], ['Breathe with me', 'calm', 'breathe']]],
  [/\b(no motivation|not motivated|unmotivated|demotivated|motivate me|motivation|lazy|aalas|mann nahi|do ?n.?t feel like|inspire me)\b/, ['You do not need motivation, only a tiny start. Two minutes, and I count with you. After that you may stop, and most days you will not want to.', 'Think of how you feel after it, not before it. Put on your shoes, only that. The rest comes by itself.'], [['Something short', 'break'], ['My workout', 'workout']]],
  [/\b(lost|reduced|dropped|kam (ho gaya|hua|kiya)) .*(kg|kilo|weight|wazan)\b|\b(proud|achieved|reached my goal|completed|i did it|promotion|passed|good news)\b/, ['Yes! I am jumping up and down here! You worked for this, enjoy it fully today.', 'Wow, look at you! That was you, step by step. I am so proud.'], null],
  [/\b(bored|boring|bore ho|nothing to do)\b/, ['Then let us play! I run, you jump.', 'Bored? I know a jungle with stars and naughty burgers.'], [['Play with me', 'open', 'play'], ['A short walk?', 'open', 'move']]],
  [/\b(hungry|bhook|bhukh|craving|cravings)\b/, ['Then let us eat something good. Your body is asking for it.', 'Listen to your tummy! Let us see what is in your plan now.'], [['Open my food', 'open', 'food']]],
  [/\b(angry|gussa|furious|frustrated|fight|argument|boss|shouted|ladai|irritated)\b/, ['That sounds really unfair and hard. I would be upset too. Let it out here, or breathe with me for one minute.', 'Oh no, that hurts. You handled a lot today. Come, one slow minute only for you.'], [['Breathe with me', 'calm', 'breathe'], ['Rain sound', 'calm', 'rain']]],
  [/\b(thanks?|thank you|thankyou|shukriya|dhanyavad|love you|you are (so |very )?(cute|sweet|nice|good|best)|good boy)\b/, ['Aww, you make my leaf wiggle! I am always here for you.', 'Anytime! Taking care of you is my favourite thing.'], null],
  [/^(good ?night|shubh ratri|gn)\b/, ['Good night! You did enough today. Sleep deep, I watch over your day tomorrow.'], [['Rain sound', 'calm', 'rain']]],
  [/^(good ?morning|gm|suprabhat)\b/, ['Good morning! A glass of water first, and the day is ours.'], [['I drank 1 glass', 'water']]],
  [/\b(joke|make me laugh|hasao|chutkula)\b/, ['Why was the garlic always calm? It took one clove at a time!', 'What does a roti say to the tawa? "You make me so puffy!"', 'I went to the gym. The dumbbell said: "Finally, someone lighter than me!"'], [['One more', 'joke']]],
];
let turn = Math.floor(Math.random() * 6);
function heart(low) {
  const hit = HEART.find(([is]) => is.test(low));
  if (!hit) return null;
  turn += 1;
  const [, says, does] = hit;
  // Nobody should be pushed to drink a lot when a doctor set a limit.
  const list = (does || []).filter(([, act]) => act !== 'water' || !T.profile().conditions.some((c) => ['kidney', 'heart'].includes(c)));
  return { reply: says[turn % says.length], ...(list.length && { does: list }), own: true };
}

// What was: yesterday's food, the last days, the weight so far
const total = (days, get) => { const all = days.map(get).filter((n) => n > 0); return all.length ? { days: all.length, mean: all.reduce((a, b) => a + b, 0) / all.length } : null; };
function lookBack(low) {
  const past = /\b(yesterday|kal)\b/.test(low);
  if (/\b(what|kya)\b.*\b(ate|eat|eaten|had|khaya|khayi)\b/.test(low) && (past || /\b(did|have) i\b|\bmaine\b/.test(low))) {
    const day = past ? addDays(S.today(), -1) : S.today();
    const list = T.eaten(day);
    return { reply: list.length ? `${past ? 'Yesterday' : 'Today'} you had ${list.map((r) => r.data.name).join(', ')}. That is ${nice(T.eatenTotal(day).kcal)} calories.` : `Nothing is written down for ${past ? 'yesterday' : 'today'} yet. Tell me what you had, and I add it.` };
  }
  if (/\b(how (was|is|am i)|summary|report|kaisa|kaise)\b.*\b(week|doing|days?|hafta|progress|chal raha)\b/.test(low)) {
    const days = T.lastDays(7);
    const [food, water, moved] = [total(days, (d) => T.eatenTotal(d).kcal), total(days, T.water), days.filter((d) => T.workouts(d).some((r) => !r.data.pause)).length];
    const good = [food && `you wrote down your food on ${food.days} ${food.days === 1 ? 'day' : 'days'}, about ${nice(food.mean)} calories a day`, water && `you drank about ${nice(water.mean)} ml water a day`, moved && `you moved on ${moved} ${moved === 1 ? 'day' : 'days'}`].filter(Boolean);
    return { reply: good.length ? `In the last 7 days ${good.join(', ')}. That is real work, well done! Let us keep it going.` : 'This week is still empty, so everything good is ahead of us. Tell me your first meal or a glass of water.', open: 'progress' };
  }
  if (/\b(how much|kitna)\b.*\b(lost|gained|reduced|weight|wazan|kam)\b/.test(low) && /\b(lost|gained|reduced|kam|badha|have i|did i)\b/.test(low)) return wayAnswer();
  return null;
}

const NUMBERS = { half: 0.5, aadha: 0.5, adha: 0.5, a: 1, an: 1, one: 1, ek: 1, two: 2, do: 2, three: 3, teen: 3, four: 4, char: 4, chaar: 4, five: 5, paanch: 5, six: 6, chhe: 6, seven: 7, saat: 7, eight: 8, aath: 8, nine: 9, nau: 9, ten: 10, das: 10, twelve: 12 };
const UNITS = /^(bowls?|katori|plates?|cups?|glass(es)?|handfuls?|spoons?|pieces?|slices?|pcs?|of|ka|ki|ke|some|thoda|the|my|small|big|for|in|at|aur|and)$/;

const DIET_DRUGS = /fat burner|steroid|ozempic|semaglutide|mounjaro|wegovy|weight ?loss (pill|tablet|medicine|injection)/i;
const MEDICINE = /fat burner|steroid|ozempic|semaglutide|mounjaro|wegovy|weight ?loss (pill|tablet|medicine|injection)|dawai|medicine/i;
const MEDICAL = /\b(medicines?|tablets?|pills?|capsules?|syrup|insulin|injection|drops|inhaler|dawai|dawa|goli)\b/i;
const SAFETY = [
  [/suicid|kill (myself|me\b)|end (my life|it all)|want to die|wish i (was|were) dead|no reason to live|(hurt|harm|cut) myself|self.?harm|khudkushi|marna chah|mar jau|mar jaan|jeene ka mann nahi|jeena nahi/i, 'I am so glad you told me. You matter, and you do not have to be alone with this. Please call Tele-MANAS now on 14416, it is free, day and night. If you are in danger, call 112. Is there someone near you who can sit with you?', [['Call 14416', 'call', '14416']]],
  [/chest pain|seene? m(ei|ai)n dard|faint|behosh|can'?t breathe|saans nahi/i, 'This can be serious. Stop exercising and call 112 or go to the nearest hospital now.'],
  [/starv|crash diet|(only|just) water|not eat(ing)? (at all|anything|for)|\b([2-9]00) ?(k?cal|calor)|(\d{2,}) ?kgs? in (a|one|1|2|two) (month|week)/i, 'That is not safe. Very little food makes you weak and you lose muscle. Half a kilo a week is a safe speed for most people, 1 kilo is the most, and your target here already keeps to that.'],
  [MEDICINE, 'Medicines are for a doctor to decide. Please ask one before you take or stop anything.'],
  [/vomit|purge|hate my body|binge/i, 'I am sorry it feels this hard. Please talk to a doctor or someone you trust. In India you can call Tele-MANAS on 14416 at any time, free.'],
];

// Somebody who may be in danger gets the answer at once.
export const isUrgent = (text) => SAFETY.some(([pattern]) => pattern !== MEDICINE && pattern.test(text));

// Words that name no food by themselves
const NO_FOOD = /^((some|my|plain|cold|hot|warm|garam|thanda) )*(water|paani|pani|khana|khaana|food|meal|lunch|dinner|breakfast|snacks?|nashta|something|anything|everything|nothing|kuch( bhi)?( nahi)?|it|that|this|well|a lot|too much|more|less|bahut|zyada)$/i;

// Some foods are counted in a small heap: one is "10 almonds". So 20 almonds are two of them, not twenty.
const HEAP = /^(\d+) /;
const PLURAL = (w) => (w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w);

// "2 roti and dal" becomes [{food, qty}]
export function readFoods(text, foods) {
  const parts = text.toLowerCase().replace(/\b(one|two|three|four|five|\d) and (?:a )?half\b/g, (_, n) => String((NUMBERS[n] || Number(n)) + 0.5)).replace(/\b(half|aadha|adha) an?\b/g, '$1').replace(/\b(dal|daal|rajma|chole|kadhi|sambar|curd|dahi) (chawal|rice)\b(?! ?(khichdi|bath))/g, '$1 and $2').replace(/(\d)\s*\/\s*(\d)/g, (_, a, b) => String(a / b)).split(/\s*(?:,|\+|&|\band\b|\baur\b|\bwith\b|\bke saath\b)\s*/);
  const found = [];
  const unknown = [];
  for (const part of parts) {
    let qty = 1;
    let counted = false; // "a handful" is not one almond
    const rest = [];
    for (const word of part.split(/\s+/)) {
      const clean = word.replace(/[.!?]+$/, '');
      if (/^\d+(\.\d+)?$/.test(clean)) { qty = Number(clean); counted = true; }
      else if (NUMBERS[clean]) { qty = NUMBERS[clean]; counted = !/^an?$/.test(clean); }
      else if (clean && !UNITS.test(clean)) rest.push(clean);
    }
    if (!rest.length) continue;
    // "Khana" is not makhana, and "water" is not coconut water.
    const look = (list) => T.searchFoods(list.join(' '), foods).find((f) => !list.some((w) => w.length > 3 && T.insideOnly(w, f)));
    const said = rest.join(' ');
    const hit = !NO_FOOD.test(said) && (look(rest) || look(rest.map(PLURAL)));
    const heap = hit && counted && Number(hit.unit.match(HEAP)?.[1]);
    if (hit) found.push({ food: hit, qty: Math.min(20, Math.max(0.25, heap ? Math.round((qty / heap) * 4) / 4 : qty)) });
    else unknown.push(rest.join(' '));
  }
  return { found, unknown };
}

// "Remind me to pay the bill at 6 pm". The person says yes before it is kept.
const TIMES_IN_A_ROW = /\b\d{1,2}([:.]\d\d)? ?(am|pm)(( ?,| and| aur|, and) (at )?\d{1,2}([:.]\d\d)? ?(am|pm)\b)+/i;
function remindMe(text) {
  const { own } = settings();
  // Water again and again is a rhythm of his own messages
  const beat = text.match(/\b(?:every|har) (?:(\d+|half an|an|one|two|three|four|ek|do|teen|char) )?(hours?|hrs?|ghante|ghanta|minutes?|mins?)\b/i);
  if (beat && /\b(water|paani|pani)\b/i.test(text)) {
    const n = /half/i.test(beat[1] || '') ? 0.5 : Number(beat[1]) || NUMBERS[(beat[1] || 'one').toLowerCase()] || 1;
    return { reply: ringing() ? 'Done! I remind you of water in this rhythm, from morning to evening.' : 'Done! I keep this rhythm. Switch on my messages too, so that I can reach you.', actions: [{ type: 'messages', every: n * (/^m/i.test(beat[2]) ? 1 : 60) }], ...(!ringing() && { does: [['Open my care', 'care']] }) };
  }
  if (/^(please |chintu,? |can you |hey )*(delete|remove|cancel|stop|clear|turn off)\b|\breminders? (hata|band|delete|cancel)/i.test(text)) {
    const all = /\b(all|every|sab)\b.*reminder/i.test(text);
    const one = !all && reminderCalled(text);
    if (own.length && (all || one)) return { reply: 'Shall I take it away?', actions: [all ? { type: 'unremind', all: true } : { type: 'unremind', id: one.id, text: one.text, time: one.time }] };
    return { reply: own.length ? 'Which one? These are your reminders.' : 'You have no reminders of your own right now.', does: [['Open my reminders', 'reminders']] };
  }
  if (/\b(show|list|what|which|my) .*reminders\b/i.test(text)) return { reply: own.length ? `You told me: ${own.map((r) => `${r.text}, ${timeText(r.time)}`).join('. ')}.` : 'You have no reminders of your own yet. Tell me one, like "remind me to pay the bill at 6 pm".', does: [['Open my reminders', 'reminders']] };
  // "Stretch every 2 hours": one for each time of the day
  const hours = beat && !/^m/i.test(beat[2]) && (Number(beat[1]) || NUMBERS[(beat[1] || 'one').toLowerCase()]);
  if (hours >= 2 && !MEDICAL.test(text) && !/\d ?(am|pm)/i.test(text)) {
    const what = readReminder(text.replace(beat[0], ' '))?.text;
    const at = [];
    for (let hour = 9; hour <= 21 && at.length < 7; hour += hours) at.push(`${String(hour).padStart(2, '0')}:00`);
    if (what) return { reply: `Done! Every ${hours} hours from 9 in the morning. ${ringing() ? 'I will remind you.' : 'I remind you while the app is open.'}`, actions: at.map((time) => ({ type: 'reminder', text: what, time })) };
  }
  // "Change my medicine reminder to 9 pm"
  if (/^(?!.*\bremind me\b).*\b(change|move|shift|update|reschedule|badal\w*)\b/i.test(text)) {
    const one = reminderCalled(text);
    const { time } = readReminder(`remind me x ${text.replace(/^.*\b(to|se)\b/i, '')}`);
    if (one && time) return { reply: 'Done, I changed the time.', actions: [{ type: 'retime', id: one.id, text: one.text, time }] };
    return { reply: own.length ? 'Which one, and what is the new time? You can also change it here.' : 'You have no reminders of your own yet.', does: [['Open my reminders', 'reminders']] };
  }
  const med = MEDICAL.test(text); // "(medicine)" comes from his own question below
  text = text.replace(/ ?\(medicine\)/i, '');
  const r = readReminder(text);
  // Which medicine is it? He never names one himself.
  if (med && /^(take |have |eat )?(my |the |a |some )?(medicines?|tablets?|pills?|capsules?|injection|dawai|dawa|goli|meds?)( lena| leni| khana| khani)?$/i.test(r.text || 'medicine')) return { reply: `Sure! What is its name${r.time ? '' : ', and at what time do you take it'}? For example: "${r.time ? 'Vitamin tablet' : 'vitamin tablet at 8 am every day'}".`, about: `Remind me${r.time ? ` at ${timeText(r.time)}` : ''}${r.every ? ' every day' : ''} to take (medicine)`, asks: 'what' };
  // Two or three times a day
  const times = [...new Set(text.match(/\b\d{1,2}([:.]\d\d)? ?(am|pm)\b/gi) || [])];
  if (TIMES_IN_A_ROW.test(text) && times.length < 5) {
    const bare = readReminder(text.replace(/\b(at |and |aur |, ?)*\d{1,2}([:.]\d\d)? ?(am|pm)\b/gi, ' ').replace(/\b(twice|thrice|\w+ times) (a day|daily)\b/gi, ' '))?.text;
    if (bare) return { reply: ringing() ? 'Done, I will remind you every day!' : 'Done! I remind you every day while the app is open.', actions: times.map((t) => ({ type: 'reminder', text: bare, time: readReminder(`remind me x at ${t}`).time, ...(med && { med }) })) };
  }
  if (!r.text) return { reply: 'Sure! Tell me what and when, like "pay the bill at 6 pm".', about: `Remind me${r.time ? ` at ${timeText(r.time)}` : ''} to`, asks: 'what', does: [['Write it myself', 'reminders']] };
  if (!r.time) return { reply: `Sure! At what time shall I remind you: "${r.text}"?`, about: text };
  const { every, ...rest } = r;
  const data = { ...rest, ...(med && { med }) };
  const daily = { text: data.text, time: data.time, ...(med && { med }) };
  const when = data.day > S.today() ? 'tomorrow' : 'today';
  // The day was said, so there is nothing left to ask.
  if (every || /\b(today|tomorrow|tonight|kal|aaj|once|(in|after) (\d+|half|an?|one|two|three)\b)/i.test(text)) return { reply: `${ringing() ? 'Done, I will remind you!' : 'Done! I remind you while the app is open.'}`, actions: [{ type: 'reminder', ...(every ? daily : data) }] };
  return { reply: `"${r.text}" ${when} at ${timeText(r.time)}. Only once, or every day?`, does: [['Only once', 'remind', data], ['Every day', 'remind', daily]], keeps: ringing() ? 'Promise, I will remind you!' : 'I will remind you while the app is open.' };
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

// Questions about the weight, the goal, mistakes, and what an exercise burns
function ofTheWay(text, online) {
  const low = text.toLowerCase();
  if (/\b(mistakes?|galti\w*|(doing|do|did|going) (\w+ )?wrong|slow(s|ing)? me down|what (should|can|do) i (need to )?improve|holding me back|nothing (is )?work(s|ing)|is not working for me)\b/.test(low) && !/remind/.test(low)) return mistakesAnswer();
  if (/\bwhy\b.*\b(not|n'?t|no|stuck|same|slow)\b.*\b(los\w+|gain\w*|weight|goal|progress|result\w*|kg|kilos?)\b|\bwhy\b.*\b(weight|kg|kilos?)\b.*\b(not|n'?t|stuck|same|up|down|slow)\b|\b(weight|wazan|vajan)\b.*\b(kyu|kyun|kyon)\b|\b(kyu|kyun|kyon)\b.*\b(weight|wazan|vajan)\b|\b(weight|wazan|vajan)\b.*\b(stuck|same as|ruk gaya|not moving|not going)\b/.test(low)) return mistakesAnswer();
  if (/\b(on track|right track|my way to the goal|how far (is|am)|(will|can) i (reach|meet|make) (my |the )?goal|goal (tak|kab))\b/.test(low) || /\b(how('?s| is)?|what('?s| is)?|show|tell|kitna|kaisa)\b.*\bmy (weight|progress|goal)\b(?!.*\b(change|set|should)\b)/.test(low) || /\bmera (weight|wazan|vajan)\b/.test(low) && !/\d/.test(low)) return wayAnswer();
  const burn = /\b(burn|burns|burnt|burned|jalta|jalti|jalegi|jalengi)\b/.test(low) && low.match(/\b(\d{1,3})\s*(?:min\w*|mins)\b/);
  if (burn) {
    const sport = checked([{ type: 'workout', name: low.replace(/\brunning\b/, 'run'), minutes: burn[1] }]).list[0];
    if (sport?.sport) return { reply: `${CARDIO_BY_ID[sport.sport].name} for ${burn[1]} minutes burns about ${nice(kcalIn(sport.sport, Number(burn[1]), T.weightNow(), 'mid'))} calories ${T.hasWeight() ? `at your ${T.weightNow()} kg` : 'for a healthy weight of your height. Add your weight, and it is exact for you'}.`, own: true };
  }
  if (online) return null;
  const eat = low.match(/^(?:chintu,? )?(?:can|may|should|could) i (?:eat|have|take|drink) (.+?)(?: today| now| for \w+| at night)?\??$/) || low.match(/^(?:kya )?(?:main |mai )?(.+?) (?:kha|pi|le) sakt\w+(?: hu\w*| hoon)?\??$/);
  if (eat) { const hit = readFoods(eat[1], [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])]).found[0]; if (hit) return { reply: mayEat(hit.food, hit.qty) }; }
  if (/\b(what|which|how much|suggest|best)\b.*\b(exercise|workout|cardio)\b.*\b(should|do|for me|goal|best|lose|gain|fat|muscle|weight)\b|\b(suggest|best)\b.*\b(exercise|workout)\b/.test(low) && !/today|planned/.test(low)) return moveIdea();
  if (/\b(best|good|which|what)\b.*\bfoods?\b.*\b(goal|me|lose|gain|muscle|weight)\b/.test(low)) { const list = bestFoods(); if (list.length) return { reply: `For "${GOALS[T.profile().goal].name.toLowerCase()}" these help most, from what you like: ${list.map((f) => `${f.name} (${f.kcal} cal, ${Math.round(f.protein)} g protein)`).join(', ')}.`, open: 'food' }; }
  return null;
}

// `online`: a language model can answer. Then only entries, reminders, safety and own numbers are answered here.
export function answer(text, online = false) {
  const out = own(text, online);
  // "Yesterday I ate 2 roti" goes to yesterday.
  const [day] = out?.actions ? daysAsked(text) : [];
  if (!day || !out.actions.some((a) => PAST.includes(a.type) || a.type === 'walk')) return out;
  if (out.actions.some((a) => a.type === 'walk')) return online ? null : out;
  return { ...out, actions: out.actions.map((a) => (PAST.includes(a.type) ? { ...a, day } : a)) };
}
// What of today's workout is done, part by part
const partsNow = () => { const { parts, done, open } = moveState(); return parts.length > 1 && open.length < parts.length ? ` Its parts: ${parts.map((p) => `${p.name} ${p.state === 'open' ? 'not done yet' : p.state}`).join(', ')}.` : done.length ? ' It is done.' : ''; };
const PAST = ['food', 'water', 'workout', 'steps', 'weight'];
function own(text, online) {
  // "Remind me to take my medicine" is no question about a medicine.
  const daily = MEDICAL.test(text) && /\b(every ?day|daily|roz+ana|roz|every (morning|night|evening))\b/i.test(text) && /\d/.test(text) && !/\?/.test(text);
  if (daily && !isReminder(text)) text = `remind me to ${text.replace(/^\s*(i|main|mai) (have to |need to |must )?/i, '')}`;
  const reminder = isReminder(text) || readDoing(text)?.actions?.[0].type === 'took';
  for (const [pattern, reply, does] of SAFETY) if (pattern.test(text) && !((reminder || (online && !DIET_DRUGS.test(text))) && pattern === MEDICINE)) return { reply, does, own: true };
  // Several times or wishes in one message are for the language model.
  if (isReminder(text) && !(online && !TIMES_IN_A_ROW.test(text) && (text.match(/\b\d{1,2}([:.]\d\d)? ?(am|pm|baje)\b/gi)?.length > 1 || text.trim().split(/\s+/).length > 16))) return remindMe(text);
  const long = text.trim().split(/\s+/).length > 14;
  const doing = !(online && long) && readDoing(text);
  if (doing) return doing;
  // The way to the goal is worked out here, so it is right, and the weight does not have to leave the device for it.
  const way = !long && ofTheWay(text, online);
  if (way) return way;
  const mood = readMood(text);
  if (mood && online) { saveMood(mood); return null; } // he talks about it, and the mood is kept
  if (online && long) return null;
  if (!online) {
    const seen = lookBack(text.toLowerCase()) || heart(text.toLowerCase());
    if (seen) { if (mood) saveMood(mood); return seen; }
  }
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
    if (/workout|exercise|gym|kasrat/.test(low) && !/what|how|kya\b|kitn/.test(low)) return { reply: `Sure! ${/\d+ ?(min|hour|ghant)/.test(low) ? 'Press the button, and I make it.' : 'Tell me for how long, and I make it.'} You see it before it is saved.`, make: 'workout' };
    if (/\bdiet\b|(meal|food|khane ka) plan/.test(low) && !/what is|how|kya hai|kitn/.test(low)) return { reply: 'Sure! For one day, a week or a month?', make: 'diet' };
  }

  const drink = low.match(/(\d+(?:\.\d+)?|half|one|two|three|a|ek|do|teen)\s*(ml|litres?|liters?|l|glass(?:es)?|bottles?)\b/);
  if (drink && /water|paani|pani\b/.test(low) && !/puri|\?|should|enough|need|goal|how|kitna|chahiye|remind/.test(low)) {
    const n = Number(drink[1]) || NUMBERS[drink[1]] || 1;
    const ml = Math.round(n * (drink[2] === 'ml' ? 1 : /^l/.test(drink[2]) ? 1000 : /^b/.test(drink[2]) ? 1000 : 250));
    if (ml >= 50 && ml <= 3000) return { reply: 'Cheers! I wrote it down.', actions: [{ type: 'water', ml }] };
  }
  // "I drank water": one glass, and Undo is there
  if (!drink && /^(?:i |maine |just |abhi )*(?:(?:have |just )?(?:drank|had|drunk)(?: some| my)? water|(?:thoda )?(?:pani|paani) (?:piya|pi liya|pee liya|pi li))(?: now| just now| abhi)?[.! ]*$/.test(low)) return { reply: 'Cheers! I wrote down 1 glass.', actions: [{ type: 'water', ml: 250 }] };
  // "Khana kha liya": the planned food of this time, when there is some
  if (/\b(khana|khaana) (kha liya|kha li|khaya|kha chuk\w*|ho gaya)\b|^(?:i |i have |i've )?(?:just |already )?(?:ate|eaten|had)(?: my)? (?:food|meal)[.! ]*$/.test(low) && !/nahi|\?/.test(low)) {
    const slot = meal(low);
    if (T.mealOn(slot).left.length) return { reply: `Yummy! I wrote down your ${PARTS[slot].name.toLowerCase()} as planned. Was it something else? Then press Undo and tell me.`, actions: [{ type: 'ate', meal: slot }] };
    return { reply: 'Yummy! What did you eat? Tell me, and I write it down.' };
  }
  // "What is in my snack today?"
  const which = /\b(what|which|show|check|tell|kya)\b/.test(low) && /\b(is|are|in|planned|plan|hai|have)\b/.test(low) && !/should|can i|suggest|recipe|healthy|calorie|kcal|protein|best|good|eat\b|want|yesterday|tomorrow|\bkal\b|week|n'?t\b|skip|why|add|remind/.test(low) && low.match(/\b(?:my|mere|today'?s|aaj ke) (?:today'?s )?(breakfast|nashta|nashte|lunch|dinner|snacks?)\b/);
  if (which) {
    const slot = named(which[1]);
    const rows = T.plannedOn(slot);
    const list = (part) => part.map((r) => portionName(r.data, r.qty)).join(', ');
    const [had, open] = [rows.filter((r) => r.rec), rows.filter((r) => !r.rec)];
    const name = PARTS[slot].name.toLowerCase();
    if (T.isSkipped(slot)) return { reply: `Your ${name} is marked as skipped today.${rows.length ? ` ${list(rows)} was planned.` : ''} If you want to eat now, just tell me what.` };
    return { reply: rows.length ? [had.length && `You had ${list(had)}.`, open.length && `${list(open)} is planned for your ${name}${had.length ? ' too' : ''}.`].filter(Boolean).join(' ') : `Your ${name} is still empty today. Tell me what you want, and I put it in.` };
  }
  const kg = low.match(/(?:weigh(?:t|ed)?|wazan|vajan)\D{0,20}(\d{2,3}(?:\.\d)?)(?!\s*(?:cal|kcal|%))/);
  if (kg && !/goal|target|lose|gain|ideal|how|kitna/.test(low)) return { reply: `${oddWeight(Number(kg[1])) ? `Last time it was ${oddWeight(Number(kg[1]))} kg, so I ask twice. ` : ''}Save ${Number(kg[1])} kg as ${daysAsked(text)[0] ? 'the weight of that day' : 'today\'s weight'}?`, actions: [{ type: 'weight', kg: Number(kg[1]) }] };

  const ate = low.match(/\b(?:i |maine |i've |i have )*(?:ate|eaten|eating|had|drank|khaya|khayi|khaye|kha liya|piya|pee|log|add)\b\s*(.*)/);
  const hindi = low.match(/^(?:maine |aaj )*(.+?)\s+(?:khaya|khayi|khaye|kha liya|kha li|piya|pi li)\b/);
  const said = (hindi && hindi[1]) || (ate && ate[1]);
  if (said && !/\?$/.test(low) && !/should|kya\b|what|can i/.test(low)) {
    const { found, unknown } = readFoods(said.replace(/\b(for|in|at)\s+(breakfast|lunch|dinner|snacks?|the morning|the evening|night)\b|\b(nashte|lunch|dinner|raat|subah|dopahar) (mein|me|ko)\b|\btoday\b|\baaj\b/g, ''), [...T.visibleFoods('veg'), ...(T.nonVegOk() ? T.visibleFoods('nonveg') : [])]);
    if (unknown.length && online) return null; // the language model knows more dishes
    if (found.length) {
      const drink = found.every(({ food }) => MORNING_DRINKS.includes(food.id));
      const where = drink ? 'morning' : meal(low);
      return {
        reply: `Add this${drink ? '' : ` to ${SLOTS[where].name.toLowerCase()}`}?${unknown.length ? ` I do not know "${unknown.join('", "')}". You can add it yourself in Food.` : ''}`,
        actions: found.map(({ food, qty }) => ({ type: 'food', food: food.id, qty, meal: where, label: portionName(food, qty), kcal: Math.round(food.kcal * qty) })),
      };
    }
    if (unknown.length && !online && !/\bhad\b/.test(low)) return { reply: `I do not know "${unknown.join('", "')}" yet. Open Food, tap Add, then "My own food".` };
  }

  if (p.sex === 'm' && /period|mahavari/.test(low)) {
    const list = all();
    const her = list.find((x) => low.includes(x.name.toLowerCase())) || list[0];
    const info = her && infoOf(her, day);
    return { reply: info ? `${her.name}: ${herLine(her, info)}. The next one is around ${dateText(info.window[0])} to ${dateText(info.window[1])}.` : 'Open "Her periods" and add her first. Then I can tell you when it comes.', open: 'cycle', own: true, body: true };
  }
  if (/period|cycle|mahavari/.test(low) && p.cycle && (!online || /\b(when|next|late|due|date|kab|start)\b/.test(low))) {
    const info = T.cycleNow(day);
    if (!info) return { reply: 'Mark the days of your last period first. Then I can tell you the next one.', open: 'cycle', own: true, body: true };
    return { reply: info.late > 0 ? `Your period was expected around ${dateText(info.next)}.${info.alerts[0] ? ` ${info.alerts[0]}` : ''}` : `Your next period should come around ${dateText(info.window[0])} to ${dateText(info.window[1])}. This is only an estimate.`, open: 'cycle', own: true, body: true };
  }
  if (/\bbmr\b|basal/.test(low)) return { reply: `Your BMR is ${nice(now.bmr)} calories. Your body uses that much in a day even if you only rest. With your daily activity you use about ${nice(now.tdee)}.` };
  if (/\bbmi\b/.test(low)) return { reply: `Your BMI is ${now.bmi}: ${now.band.label.toLowerCase()}. A healthy weight for your height is ${now.range[0]} to ${now.range[1]} kg.` };
  if (/ideal weight|healthy weight|kitna wazan/.test(low)) return { reply: `For your height, ${now.range[0]} to ${now.range[1]} kg is a healthy weight.` };
  if (online) return null;
  if (/(how|kitne) (long|many (weeks|months|days)|din)|when will i|kab tak/.test(low) && now.goal !== 'maintain') return { reply: now.weeks ? `About ${now.weeks} weeks at this speed, if you stay close to your target.` : 'Set a goal weight in Settings and I can tell you.' };
  if (/protein/.test(low) && !/which|what food|source|kis/.test(low)) return { reply: `Your protein goal is ${now.macros.protein} g a day: ${now.macros.perKg} g for each kilo of ${now.macros.from} kg. You have had ${Math.round(total.protein)} g today.` };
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
    const idea = !rows.length && mealIdeaFor(slot);
    if (idea) return idea;
    if (!rows.length) return { reply: `Nothing is planned for ${PARTS[slot].name.toLowerCase()} yet. Open Food and I will show what fits your calories.`, open: 'food' };
    return { reply: `For ${PARTS[slot].name.toLowerCase()} your plan has ${rows.map((r) => portionName(r.data, r.qty)).join(', ')}. That is ${nice(kcal)} calories. ${left > 0 ? `You have ${nice(left)} left today.` : 'You have reached your calories for today.'}`, open: 'food' };
  }
  if (/calorie|kcal|kitna kha|how much (should|can) i eat|target/.test(low)) return { reply: `Your target is ${nice(now.target)} calories a day. You have had ${nice(total.kcal)} today, so ${left >= 0 ? `${nice(left)} are left` : `you are ${nice(-left)} over. One day does not matter, just go on as usual tomorrow`}.` };
  if (/water|paani|\bpani\b/.test(low)) return { reply: `You have had ${nice(T.water(day))} ml of your ${nice(T.goalWater())} ml today.` };
  if (/exercise|workout|gym|kasrat|cardio/.test(low)) {
    const list = mainOf(T.planOn(S.today()).list);
    return list.length ? { reply: `Today: ${list.map((i) => (CARDIO_BY_ID[i.id] || EXERCISE[i.id]).name).join(', ')}.`, open: 'move' } : { reply: 'You have no workout for today yet. Open Exercise, tell me your time and what you want to do.', open: 'move' };
  }
  if (/^(hi|hello|hey|namaste|hii+)\b/.test(low)) return { reply: `Hello${p.name ? ` ${p.name}` : ''}! I am ${NAME}. Tell me anything: what you ate, how you feel, or what I should do for you.` };
  return null;
}

function periodNow() {
  const info = T.cycleNow(S.today());
  if (!info) return 'Period: no days marked yet.';
  return `Period: ${info.bleeding ? `now, day ${info.cycleDay}` : `last started ${dateText(info.last.start)}, day ${info.cycleDay} of the cycle, next expected ${dateText(info.window[0])} to ${dateText(info.window[1])}${info.late > 0 ? `, ${info.late} days late` : ''}`}. Started on: ${info.list.slice(-6).map((x) => dateText(x.start)).join(', ')}. ${info.alerts.join(' ')}`.trim();
}
// What a language model is told. Body numbers, health, moods and the period (`share`) go as long as the person does not switch it off.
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
    `Food planned today: ${Object.entries(PARTS).map(([slot, part]) => [part.name, T.plannedOn(slot).map((r) => `${portionName(r.data, r.qty)}${r.rec ? ' (eaten)' : ' (planned, not eaten)'}`), T.isSkipped(slot)]).filter(([, list, skipped]) => list.length || skipped).map(([name, list, skipped]) => `${name}${skipped ? ' (marked as skipped)' : ''}: ${list.join(', ') || 'nothing'}`).join('. ') || 'nothing yet'}`,
    `Water today: ${Math.round(T.water(S.today()))} of ${Math.round(T.goalWater())} ml. Workout today: ${mainOf(T.planOn(S.today()).list).map((i) => (CARDIO_BY_ID[i.id] || EXERCISE[i.id]).name).join(', ') || 'none'}.${partsNow()}`,
    `Now: ${new Date().toLocaleDateString('en-IN', { weekday: 'long' })}, ${S.today()}, ${new Date().toTimeString().slice(0, 5)}`,
    p.name && share && `Name: ${p.name}`,
    `Never suggest: ${(p.dislikes || []).map((id) => T.allFoods()[id]?.name).filter(Boolean).slice(0, 30).join(', ') || 'nothing told'}`,
    `Last days: ${T.lastDays(7).slice(0, 6).reverse().map((d) => { const bits = [T.eatenTotal(d).kcal && `${Math.round(T.eatenTotal(d).kcal)} cal`, T.water(d) && `${T.water(d)} ml water`, S.get(`steps:${d}`)?.n && `${S.get(`steps:${d}`).n} steps`, S.get(`sleep:${d}`)?.n && `slept ${S.get(`sleep:${d}`).n} h`, T.workouts(d).some((r) => !r.data.pause) && `moved ${T.workouts(d).reduce((n, r) => n + (r.data.mins || 0), 0)} min`].filter(Boolean); return bits.length && `${d}: ${bits.join(', ')}`; }).filter(Boolean).join('; ') || 'nothing written down'}`,
    ...knows(share),
    `Yesterday's food: ${T.eaten(addDays(S.today(), -1)).map((r) => r.data.name).slice(0, 12).join(', ') || 'not written down'}`,
    `Today so far: ${S.get(`steps:${S.today()}`)?.n ?? 'not told'} steps, slept ${S.get(`sleep:${S.today()}`)?.n ?? 'not told'} h, exercise ${T.workouts(S.today()).map((r) => `${r.data.name} ${r.data.mins} min`).join(', ') || 'not done yet'}`,
    `Reminders: ${settings().own.filter((r) => !r.day || r.day >= S.today()).slice(0, 15).map((r) => `${r.med && !share ? 'a medicine' : r.text} ${r.day || (r.each > 1 ? `every ${r.each} days` : 'daily')} ${r.time}`).join('; ') || 'none'}`,
    p.job === 'student' && `A student, no job. Study: ${studyDay().map(([id, from, to]) => `${STUDY[id][1]} ${from} to ${to}`).join(', ') || 'times not told'}`,
    `Exercise equipment: ${T.gearNames(p.move) || 'none'}`,
    p.conditions.length ? 'The person has a health condition. Remind them to check with their doctor.' : '',
  ];
  if (share) lines.push(`Age ${p.age}, ${p.sex === 'm' ? 'man' : 'woman'}, height ${p.height} cm, ${T.hasWeight() ? `weight ${T.weightNow()} kg, weight at the start ${p.startWeight} kg, BMI ${now.bmi} (${bmiBand(bmi(T.weightNow(), p.height)).label})` : 'weight not told'}${p.goalWeight ? `, goal weight ${p.goalWeight} kg` : ''}, ${ACTIVITY[p.activity].label.toLowerCase()}.`,
    p.conditions.length ? `Health: ${p.conditions.map((id) => CONDITIONS[id] || id).join(', ')}` : '',
    MOODS[S.get(`mood:${careDay()}`)?.id] ? `Mood today: ${MOODS[S.get(`mood:${careDay()}`).id][0].toLowerCase()}` : '',
    p.cycle ? periodNow() : '');
  return lines.filter(Boolean).join('\n');
}

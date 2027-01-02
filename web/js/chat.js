// The page where the person talks to the helper.
import * as S from './store.js';
import * as T from './state.js';
import { person, sync, ticket } from './cloud.js';
import { h, icon, button, band, pic, helper, askHelper, chip, calm, portionName, toast } from './ui.js';
import { NAME } from './helper.js';
import { answer, facts, isUrgent } from './coach.js';
import { addFoods } from './limit.js';
import { askDiet, openRecipe } from './food.js';
import { askWorkout } from './askworkout.js';
import { ACTS, openCaring, openReminders } from './careacts.js';
import { checked, doAll, foodCalled, isNow, isOpen, lineOf, mealWord, rings } from './doings.js';
import { dayNow, moodReply, readMood, talkStart } from './caring.js';
import { ringHere } from './bells.js';
import { openGame } from './play.js';
import { openCalm, toggleRain } from './calm.js';
import { endTalk, leaveTalk, openTalk, readTalk, saveTalk } from './talks.js';
import { recall } from './recall.js';

import { living } from './alive.js';
import { hear, hearing } from './listen.js';

let chat = [];
let round = 0; // goes up when the talk is closed, so a late answer does not land in the next one
let waiting = false;
const busy = () => waiting || (!!writing && chat.includes(writing.message) && performance.now() - writing.at < writing.all.length * writing.ms); // his answer is not complete yet, so nobody can write
let typed = '';
let fresh = false; // the last answer is new, so its words come letter by letter
// Saving draws the page again, and the new answer still has to come letter by letter after that.
const keep = () => { const was = fresh; saveTalk(chat); fresh = was; };
const empty = () => { chat = []; round++; waiting = false; writing = null; };
export const clearChat = () => { empty(); leaveTalk(); }; // everything was deleted, or another person starts
// After a mood that is not good, and only when the person wants to talk. He begins, and does not ask twice in a row.
export function startTalk(mood) {
  look();
  if (!busy() && chat.at(-1)?.mood !== mood) {
    chat.push({ role: 'assistant', reply: talkStart(mood, dayNow()), mood });
    fresh = true;
    keep();
  }
  T.ui.go('chat');
}
const newChat = () => { empty(); endTalk(); };
// Takes in what is saved: after opening the app, or when another device wrote something.
function look() {
  const saved = readTalk();
  if (!saved) return;
  if (saved.length) chat = saved; else empty();
}

const IDEAS = [['🍽️', 'What should I eat now?'], ['😴', 'I am tired today'], ['🔔', 'Remind me to drink water at 5 pm'], ['roti', 'Maine 2 roti aur dal khayi'], ['🎯', 'What should I improve?']];
// Bigger jobs the helper can do from here
const MAKE = { diet: ['Make my diet', () => askDiet()], workout: ['Make my workout', () => askWorkout()] };

// What only opens something
const OPEN = { reminders: () => openReminders(), care: () => openCaring(), brush: () => ACTS.brush(), breathe: () => openCalm(['breathe']), yoga: () => openCalm(['yoga']), rain: toggleRain, jump: () => openGame('jump'), adventure: () => openGame('adventure'), commando: () => openGame('commando'), crate: () => openGame('crate') };
const show = (a) => (a.type === 'recipe' ? openRecipe(T.allFoods()[a.food]) : OPEN[a.page] ? OPEN[a.page]() : T.ui.go(a.page));

const backs = new WeakMap(); // how to take back what a message did, as long as the app stays open
// Does entries at once. What still has to be said comes as the next answer.
function doNow(message, list) {
  const { undo, said } = doAll(list);
  const before = backs.get(message);
  backs.set(message, () => { undo(); before?.(); });
  said.forEach((next) => { chat.push({ role: 'assistant', reply: next.text, does: next.does, own: true }); fresh = true; });
  return said.filter((next) => !next.fine);
}
const toFood = (a) => (a.food ? { food: T.allFoods()[a.food], qty: a.qty } : { food: { id: '', name: a.name, icon: '🍽️', type: 'v', unit: 'serving', kcal: a.kcal, protein: a.protein || 0, carbs: 0, fat: 0, fibre: 0 }, qty: 1 });
// Food goes in one meal at a time, so a full meal only holds back its own food.
function addAll(message) {
  const all = message.actions;
  const foods = all.filter((a) => a.type === 'food');
  const rest = all.filter((a) => a.type !== 'food');
  const mark = () => { message.saved = true; keep(); T.ui.draw(); };
  const failed = rest.length ? doNow(message, rest).length : 0;
  if (!foods.length) { if (failed && failed === rest.length) { message.actions = []; keep(); T.ui.draw(); } else mark(); return; }
  message.actions = foods;
  const placeOf = (a) => `${a.day || S.today()} ${a.meal}`;
  const places = [...new Set(foods.map(placeOf))];
  const next = () => {
    const place = places.shift();
    if (!place) { message.actions = all; mark(); return; }
    const [day, meal] = place.split(' ');
    addFoods(foods.filter((a) => placeOf(a) === place).map(toFood), meal, day, { done: (added) => { const [only] = added; const a = foods.filter((x) => placeOf(x) === place); if (added.length === 1 && a.length === 1 && a[0].food && only.qty !== a[0].qty) Object.assign(a[0], { qty: only.qty, label: portionName(only.food, only.qty), kcal: Math.round(only.food.kcal * only.qty) }); message.actions = foods.filter((a) => placeOf(a) === place || places.includes(placeOf(a))); next(); } });
  };
  next();
}
function takeBack(message) {
  backs.get(message)?.();
  backs.delete(message);
  Object.assign(message, { actions: [], saved: false, kept: null });
  chat.push({ role: 'assistant', reply: 'Okay, it is as before.' });
  fresh = true;
  keep();
  T.ui.draw();
}
// What the app will write down, as a row with a picture
const line = (a) => { const [art, name, note] = lineOf(a); return h('div', { class: 'line' }, pic(art), h('span', { class: 'grow' }, h('b', {}, name), note && h('small', {}, note))); };
// Takes a new answer in: checks what he wants to do, and does at once what needs no yes.
function take(message) {
  const make = message.actions?.find((a) => a.type === 'make' && MAKE[a.what]);
  // While he still asks which one, nothing is added yet.
  const asksWhich = /\b(which|what kind|what type|kaun ?s[aie]|konsa|konsi)\b[^?]*\?/i.test(message.reply || '');
  if (asksWhich && message.ai) message.actions = message.actions?.filter((a) => !['food', 'plan'].includes(a.type));
  const { list, bad, why } = checked((message.actions || []).filter((a) => a.type !== 'make'));
  if (make) message.make = make.what;
  const opens = list.filter(isOpen).slice(0, 1);
  const now = list.filter((a) => isNow(a) && !isOpen(a));
  const later = list.filter((a) => !isNow(a));
  message.actions = later.length ? later : now;
  chat.push(message);
  // He never says that something is done when it is not.
  if (why) message.reply = list.length ? `${message.reply}\n\n${why}` : why;
  else if (bad && !list.length && !make && !/\?\s*\S{0,3}$/.test(message.reply)) message.reply = 'I am not sure I understood you right, so I did not change anything. What shall I add or change?';
  if (now.length) { doNow(message, now); if (later.length) message.did = now; else message.saved = true; if (now.some(rings)) ringHere(); }
  if (opens.length) setTimeout(() => { if (T.ui.page === 'chat' && !document.querySelector('dialog[open]')) show(opens[0]); }, 900);
}

// Who answers: the laptop's own service, or the website for people who are logged in.
const canAsk = () => !!S.link.ai || !!person();
const knowsAll = () => S.link.ai === 'ollama' || T.shares();
async function askFar(question, history) {
  // What another device wrote just now belongs to it too, but he does not wait long for it.
  if (person()) await Promise.race([sync(), wait(1500)]);
  const share = knowsAll();
  const before = chat.slice(0, -1).findLast((m) => m.role === 'user' && !m.own)?.text;
  const about = `${facts(share).slice(0, 4500)}\n${doneSoFar(share)}${recall(question, { share, before, fresh: chat.length < 4, open: openTalk() })}`;
  if (S.link.ai) return { ai: S.link.ai, ...(await S.post('/api/ask', { question, facts: about, history })) };
  const quiet = (words) => { throw new Error(words); };
  let reply;
  try { reply = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: await ticket(), question, facts: about, history }), signal: AbortSignal.timeout(40000) }); } catch { quiet('I cannot hear you right now. Please check the internet and ask me again.'); }
  if (reply.status === 429) quiet('Wait, wait, I am still thinking! Ask me again in a minute.');
  if (reply.status === 403) quiet('Please log in again, then I can answer.');
  if (!reply.ok) quiet('Oh, I am a little tired now. Please ask me again in some minutes.');
  const { by, ...out } = await reply.json();
  return { ai: by, ...out };
}
// What he did in this chat, so he does not do or promise it again
function doneSoFar(share) {
  const tell = (list) => list.filter((a) => share || !['weight', 'goal', 'about', 'period', 'took', 'reminder', 'retime', 'unremind'].includes(a.type)).map((a) => { try { return lineOf(a).slice(1).filter(Boolean).join(', '); } catch { return ''; } }).filter(Boolean).join('; ');
  const lines = chat.slice(-12).filter((m) => m.role === 'assistant').flatMap((m) => [m.did?.length && `Done: ${tell(m.did)}`, m.actions?.length && `${m.saved ? 'Done' : 'Waits for their yes, not done'}: ${tell(m.actions)}`]).filter((x) => x && !/: $/.test(x)).slice(-5);
  return lines.length ? `WHAT YOU DID IN THIS CHAT, do not do it again\n${lines.join('\n')}\n` : '';
}
// "Which juice?" "Carrot one": the kind is in the question, the name in the answer.
const KINDS = /\bwhich (?:kind of |type of |fresh )?(juice|smoothie|shake|laddu|paratha|sabzi|dal|salad|soup|chutney|raita|dosa|sandwich|chilla|tea|fruit)\b/i;
function whichOne(last, text) {
  const kind = last?.reply?.match(KINDS)?.[1].toLowerCase();
  if (!kind || last.actions?.length && !last.saved) return null;
  const said = text.toLowerCase().replace(/[^\p{L} ]/gu, ' ').replace(/\b(one|wala|wali|vala|the|a|an|i|want|would|like|give|me|please|add|have|some|juices?|yes|okay|ok|only|fresh|in|to|my|for|snacks?|breakfast|lunch|dinner|today|glass)\b/g, ' ').trim();
  if (!said || said.split(/\s+/).length > 3) return null;
  const food = foodCalled(`${said} ${kind === 'fruit' ? '' : kind}`);
  if (!food) return null;
  const talk = chat.slice(-8).map((m) => (m.text || m.reply || '').toLowerCase());
  const eaten = chat.slice(-6).some((m) => m.role === 'user' && /\b(ate|drank|had|piya|khaya|khayi|pi li|kha li)\b/i.test(m.text));
  const meal = [text.toLowerCase(), ...talk.reverse()].map((t) => t.match(/\b(breakfast|lunch|snack|dinner)s?\b/)?.[1]).find(Boolean);
  const { list } = checked([eaten ? { type: 'food', name: food.name, meal } : { type: 'plan', food: food.id, meal, qty: 1 }]);
  return list.length ? { reply: `Good choice! Shall I add it to your ${mealWord(list[0].meal)}?`, actions: list } : null;
}
// Only his name was called.
const called = (last, text) => /^(hey |hi |hello |oye |o )?chintu[ !.?]*$/i.test(text) && chat.length > 1 && { reply: `Yes, I am here! ${last?.reply?.split(/(?<=[.!?])\s+(?=\p{Lu})/u).findLast((x) => x.endsWith('?')) || 'What can I do for you?'}` };
// What was said before, so he can go on from there. Of an answer with numbers of the body only `told` goes out, a line without them.
const talkSoFar = () => chat.slice(0, -1).filter((m) => !m.own || m.told || (m.body && knowsAll())).map((m) => ({ role: m.role, text: m.text || (m.told && !knowsAll() ? m.told : m.reply) })).slice(-12);
// He thinks for a moment before he answers, never the same time. Somebody in danger does not wait.
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const pause = () => 1000 + Math.random() * 3000;
export async function send(text) {
  text = text.trim();
  if (!text) return;
  if (busy()) { typed = text; if (T.ui.page === 'chat') T.ui.draw(); return; } // it waits in the line until he is done
  look();
  typed = '';
  chat.push({ role: 'user', text });
  const mine = round;
  const left = () => mine !== round; // the talk was closed in the meantime
  const urgent = isUrgent(text);
  const full = urgent ? 0 : pause();
  if (!urgent) {
    waiting = true;
    keep();
    T.ui.draw();
    await wait(1000);
    if (left()) return;
  }
  const last = chat.at(-2)?.role === 'assistant' ? chat.at(-2) : null;
  waiting = false;
  if (last && reacted(last, text)) return;
  waiting = !urgent;
  // The time that was missing for a reminder
  const about = last?.about && (last.asks === 'what' ? text.split(/\s+/).length < 16 && !/\?$/.test(text) : /\d|morning|subah|noon|evening|shaam|night|raat/i.test(text) && text.split(/\s+/).length < 10) ? `${last.about} ${/^\d{1,2}([:.]\d\d)?$/.test(text) ? `at ${text}` : text}` : text;
  const own = called(last, text) || whichOne(last, text) || answer(about, canAsk());
  // Words about danger are not sent to a language model, also when it answers a later question. The period (`body`) only when he may know it.
  if (own?.own && !own.told) Object.assign(chat.at(-1), { own: true, ...(own.body && { body: true }) });
  let next = own && { role: 'assistant', ...own };
  if (!own && canAsk()) {
    try {
      const history = talkSoFar();
      const mood = readMood(text);
      const comfort = mood && mood !== 'good' && moodReply(mood, dayNow()).do.filter(([, what]) => what !== 'bye');
      const [got] = await Promise.all([askFar(text, history), wait(full - 1000)]);
      next = { role: 'assistant', ...(comfort?.length && !got.actions?.length && { does: comfort }), ...got };
    } catch (error) { next = { role: 'assistant', reply: error.message, own: true, again: text }; }
  } else if (!urgent) await wait(full - 1000);
  if (left()) return;
  waiting = false;
  take(next || { role: 'assistant', reply: person() || !S.link.server ? 'I am still learning this one. But tell me more, I listen. I can also write down your food, water and sleep, set reminders, and open anything for you.' : 'I am still learning this one. I can write down your food, water and sleep, set reminders, and open anything for you.' });
  fresh = !urgent;
  keep();
  T.ui.draw();
}
// "Yes" and "no" typed instead of pressed. Also the words of a button.
function reacted(last, text) {
  const t = text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  const open = last.actions?.length && !last.saved;
  const done = () => { keep(); fresh = true; T.ui.draw(); return true; };
  const yes = /^(yes|yeah|yep|yup|haan|han|ha|ji|ok|okay|sure|do it|kar do|please do|add it|theek hai|done)( please| ji| do it| add it| kar do)?$/.test(t);
  const no = /^(no|nope|nahi|nahin|na|cancel|leave it|rehne do|mat karo|dont)( thanks| please)?$/.test(t);
  if (open && yes) { addAll(last); return done(); }
  if (open && no) { last.actions = []; chat.push({ role: 'assistant', reply: 'Okay, I leave it as it is.' }); return done(); }
  if (/^(undo|take (it|that) back|wapas( karo)?)$/.test(t)) { const m = [...chat].reverse().find((x) => backs.has(x)); if (m) { takeBack(m); return true; } }
  const press = last.does?.find(([label]) => label.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '') === t) || (yes && last.does?.length === 1 && last.does[0]) || (last.does?.[0][1] === 'remind' && last.does[/every|daily|roz/.test(t) ? 1 : /once|ek baar/.test(t) ? 0 : 9]);
  if (press) { act(last, press); return done(); }
  return false;
}
// The buttons under an answer. What the helper says then comes as the next answer.
function act(message, [, name, ...rest]) {
  if (name === 'joke') { send('One more joke'); return; }
  const next = ACTS[name](...rest);
  if (name === 'remind') { message.reply = message.reply.replace(/ Only once, or every day\?$/, ''); if (!rest[0].day) message.reply = message.reply.replace(/ (today|tomorrow) at /, ', every day at '); message.does = null; message.kept = message.keeps; }
  const say = () => { if (next) { chat.push({ role: 'assistant', reply: next.text, does: next.do, own: true }); fresh = true; } keep(); if (T.ui.page === 'chat') T.ui.draw(); };
  if (!next || waiting) { say(); return; }
  waiting = true;
  keep();
  if (T.ui.page === 'chat') T.ui.draw();
  const mine = round;
  wait(pause() / 2).then(() => { if (mine === round) { waiting = false; say(); } });
}
const doneLine = (m) => h('div', { class: 'done-line' }, h('p', { class: 'ok' }, h('span', { class: 'okmark' }, icon('check')), 'Done'), backs.has(m) && !m.actions.some((a) => a.type === 'food') && button('Undo', () => takeBack(m), { kind: 'small', icon: 'restart' }));

// ---------- his words come letter by letter ----------
let writing = null; // { message, all, at, ms }: goes on at the right place when the page is drawn again
const letters = (text) => ('Segmenter' in Intl ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((x) => x.segment) : [...text]);
function startWriting(message) {
  if (message?.role !== 'assistant' || !message.reply || calm()) return;
  const all = letters(message.reply);
  writing = { message, all, at: performance.now(), ms: Math.min(112, 28000 / all.length) }; // a long answer comes faster
}
// The buttons under the words come when he is done. A tap shows everything at once.
function written(bubble) {
  const now = writing;
  const place = bubble.querySelector('.letters');
  let shown = -1;
  let height = 0;
  let follow = true;
  const stay = () => { follow = false; };
  const done = () => { if (writing === now) writing = null; bubble.classList.remove('writing'); place.textContent = now.message.reply; if (!waiting && bubble.isConnected) openBar(); ['wheel', 'touchmove'].forEach((name) => removeEventListener(name, stay)); if (follow) bubble.scrollIntoView({ block: 'nearest' }); };
  const step = () => {
    if (!bubble.isConnected || writing !== now) { ['wheel', 'touchmove'].forEach((name) => removeEventListener(name, stay)); return; }
    const count = Math.floor((performance.now() - now.at) / now.ms);
    if (count >= now.all.length) { done(); return; }
    if (count !== shown) { shown = count; place.textContent = now.all.slice(0, count).join(''); }
    if (follow && bubble.offsetHeight !== height) { height = bubble.offsetHeight; bubble.scrollIntoView({ block: 'nearest' }); }
    requestAnimationFrame(step);
  };
  bubble.classList.add('writing');
  bubble.addEventListener('click', () => { if (writing === now) done(); });
  ['wheel', 'touchmove'].forEach((name) => addEventListener(name, stay, { passive: true }));
  requestAnimationFrame(step);
  return bubble;
}
// Writing is possible again without drawing the page anew
function openBar() {
  const bar = document.querySelector('.ask-bar');
  if (!bar) return;
  bar.classList.remove('locked');
  bar.querySelectorAll(':disabled').forEach((x) => { x.disabled = false; });
  bar.querySelector('input').placeholder = 'Write or talk to me';
  if (matchMedia('(hover: hover)').matches) bar.querySelector('input').focus({ preventScroll: true });
}
const words = (m) => (writing?.message === m ? h('p', {}, h('span', { class: 'heard' }, m.reply), h('span', { class: 'letters', 'aria-hidden': 'true' })) : h('p', {}, m.reply || ''));
const thinking = () => h('div', { class: 'bubble assistant new thinks', role: 'status' }, living('think', [['think', 1300], ['type', 2700]]), h('div', { class: 'thinking' }, h('span', { class: 'heard' }, `${NAME} is typing`), h('span', { class: 'dots', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {}))));

// He listens: the words stand in the line while the person talks, and go to him when the person stops. A second press ends it.
function ears() {
  const bar = document.querySelector('.ask-bar');
  const on = hearing();
  bar?.classList.toggle('hears', on);
  const mic = bar?.querySelector('.mic');
  if (!mic) return;
  mic.replaceChildren(icon(on ? 'stop' : 'mic', 'fill'));
  mic.title = on ? 'Stop' : 'Talk';
  mic.setAttribute('aria-label', mic.title);
  bar.querySelector('input').placeholder = on ? 'I am listening' : 'Write or talk to me';
}
export function talk() {
  if (busy()) return;
  const line = () => document.querySelector('.ask-bar input');
  hear({
    words: (text) => { typed = text; if (line()) line().value = text; },
    done: (text, why) => {
      ears();
      if (text && T.ui.page === 'chat') { send(text); return; }
      if (why) { toast(why); line()?.focus(); }
    },
  });
  ears();
}

export function chatPage(go) {
  look();
  const last = fresh ? chat.length - 1 : -1;
  if (fresh) startWriting(chat.at(-1));
  fresh = false;
  const locked = busy();
  const input = h('input', { type: 'text', disabled: locked, placeholder: locked ? `${NAME} is writing` : hearing() ? 'I am listening' : 'Write or talk to me', 'aria-label': 'Your message', value: typed, maxlength: '1500', oninput: (e) => { typed = e.target.value; } });
  const place = { food: 'Food', move: 'Exercise', progress: 'Progress', health: 'Health', cycle: 'Period', settings: 'More' };
  const said = (m, i) => (m.role === 'user' ? h('p', { class: `bubble user ${i === last - 1 ? 'new' : ''}` }, m.text)
    : h('div', { class: `bubble assistant ${i === last ? 'new' : ''}` }, helper(), h('div', {}, words(m),
      m.did && h('div', { class: 'lines' }, m.did.map(line)),
      m.actions?.length > 0 && [h('div', { class: 'lines' }, m.actions.map(line)), m.saved ? doneLine(m) : button(m.actions.every((a) => a.type === 'food' || a.type === 'weight' || a.type === 'plan') ? 'Yes, add it' : 'Yes, do it', () => addAll(m), { kind: 'primary wide', icon: 'check' })],
      m.does && h('div', { class: 'do' }, m.does.map((d, n) => button(d[0], () => act(m, d), { kind: n ? 'small' : 'small primary' }))), m.kept && h('p', { class: 'ok' }, h('span', { class: 'okmark' }, icon('check')), m.kept),
      MAKE[m.make] && askHelper(MAKE[m.make][1], '', MAKE[m.make][0]),
      m.open && button(`Open ${place[m.open] || 'it'}`, () => go(m.open), { kind: 'small', after: 'right' }), m.again && i === chat.length - 1 && button('Ask again', () => { chat.splice(-2); send(m.again); }, { kind: 'small', icon: 'restart' }))));
  const started = chat.length > 0;
  const hello = h('div', { class: 'hello' }, living('hi'), h('p', { class: 'title' }, `Hi${T.profile().name ? ` ${T.profile().name}` : ''}, I am `, h('b', {}, NAME)), h('button', { type: 'button', class: 'talk-big', onclick: talk }, icon('mic', 'fill'), h('span', {}, h('b', {}, `Talk to ${NAME}`), h('small', {}, 'Say: I ate 2 rotis and dal'))));
  const main = h('main', { class: 'page chat' }, band(`Ask ${NAME}`, null, { phoneBack: () => go(T.ui.before || 'today'), right: started && button('New chat', () => { newChat(); T.ui.enter(); T.ui.draw(); }, { kind: 'small', icon: 'plus' }) }),
    h('div', { class: 'body' }, !started && [hello, h('div', { class: 'ideas' }, IDEAS.map(([art, t]) => h('button', { type: 'button', class: 'idea', onclick: () => send(t) }, pic(art), h('span', {}, t))))],
      h('div', { class: 'talk', 'aria-live': 'polite' }, chat.map((m, i) => (writing?.message === m ? written(said(m, i)) : said(m, i))), waiting && thinking())),
    h('div', { class: `ask-bar ${locked ? 'locked' : hearing() ? 'hears' : ''}` }, started && !waiting && h('div', { class: 'strip' }, IDEAS.map(([art, t]) => { const c = chip(t, false, () => send(t), pic(art)); c.disabled = locked; return c; })),
      h('form', { onsubmit: (e) => { e.preventDefault(); send(input.value); } }, input, h('button', { type: 'button', class: 'mic', 'aria-label': hearing() ? 'Stop' : 'Talk', title: hearing() ? 'Stop' : 'Talk', disabled: locked, onclick: talk }, icon(hearing() ? 'stop' : 'mic', 'fill')), h('button', { type: 'submit', class: 'send', 'aria-label': 'Send', title: 'Send', disabled: locked }, icon('send', 'fill')))));
  queueMicrotask(() => { if (started) main.querySelector('.talk').lastChild?.scrollIntoView({ block: 'center' }); if (!locked && matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); });
  return main;
}

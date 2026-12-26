// The page where the person talks to the helper.
import * as S from './store.js';
import * as T from './state.js';
import { person, ticket } from './cloud.js';
import { h, icon, button, nice, band, pic, helper, askHelper, chip } from './ui.js';
import { NAME } from './helper.js';
import { answer, facts } from './coach.js';
import { PARTS } from './mealplan.js';
import { addFoods } from './limit.js';
import { askDiet } from './food.js';
import { askWorkout } from './askworkout.js';
import { ACTS } from './careacts.js';
import { living } from './alive.js';

const KEY = 'inshapedaily-chat';
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; } };
let chat = load();
let waiting = false;
let typed = '';
let fresh = false; // the last answer is new, so its words come in one after another
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(chat.slice(-40))); } catch { /* private window */ } };
export const clearChat = () => { chat = []; keep(); };

const IDEAS = [['🍽️', 'What should I eat now?'], ['😴', 'I am tired today'], ['greentea', 'Which tea helps my goal?'], ['roti', 'Maine 2 roti aur dal khayi']];
// Bigger jobs the helper can do from here
const MAKE = { diet: ['Make my diet', () => askDiet()], workout: ['Make my workout', () => askWorkout()] };

function run(action) {
  if (action.type === 'water') return T.logWater(action.ml);
  if (action.type === 'weight') return T.saveWeight(action.kg);
  return null;
}
const toFood = (a) => (a.food ? { food: T.allFoods()[a.food], qty: a.qty } : { food: { id: '', name: a.name, icon: '🍽️', type: 'v', unit: 'serving', kcal: a.kcal, protein: a.protein || 0, carbs: 0, fat: 0, fibre: 0 }, qty: 1 });
// Food goes in one meal at a time, so a full meal only holds back its own food.
function addAll(message) {
  const mark = () => { message.saved = true; keep(); T.ui.draw(); };
  const foods = message.actions.filter((a) => !['water', 'weight'].includes(a.type));
  message.actions.filter((a) => ['water', 'weight'].includes(a.type)).forEach(run);
  message.actions = foods.length ? foods : message.actions;
  if (!foods.length) { mark(); return; }
  const meals = [...new Set(foods.map((a) => a.meal))];
  const next = () => {
    const meal = meals.shift();
    if (!meal) { mark(); return; }
    addFoods(foods.filter((a) => a.meal === meal).map(toFood), meal, S.today(), { done: () => { message.actions = foods.filter((a) => a.meal === meal || meals.includes(a.meal)); next(); } });
  };
  next();
}
// What the app will write down, as a row with a picture
const line = (a) => { const [art, name, note] = a.type === 'water' ? ['water', `${a.ml} ml`, 'Water'] : a.type === 'weight' ? ['scale', `${a.kg} kg`, 'Weight today'] : [{ id: a.food, icon: T.allFoods()[a.food]?.icon || '🍽️' }, a.label || a.name, `${nice(a.kcal)} cal, ${PARTS[a.meal].name.toLowerCase()}`]; return h('div', { class: 'line' }, pic(art), h('span', { class: 'grow' }, h('b', {}, name), h('small', {}, note))); };

// Who answers: the laptop's own service, or the website for people who are logged in.
const canAsk = () => !!S.link.ai || !!person();
async function askFar(question, history) {
  const about = facts(S.link.ai === 'ollama' || !!T.profile().shareWithAi);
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
export async function send(text) {
  text = text.trim();
  if (!text || waiting) return;
  typed = '';
  chat.push({ role: 'user', text });
  const own = answer(text, canAsk());
  // Feelings and the period stay on this device, also when a language model answers a later question.
  if (own?.own) chat.at(-1).own = true;
  if (own) chat.push({ role: 'assistant', ...own });
  else if (canAsk()) {
    waiting = true;
    T.ui.draw();
    try {
      const history = chat.slice(0, -1).filter((m) => !m.own).map(({ role, text: t, reply }) => ({ role, text: t || reply }));
      chat.push({ role: 'assistant', ...(await askFar(text, history)) });
    } catch (error) { chat.push({ role: 'assistant', reply: error.message, own: true, again: text }); }
    waiting = false;
  } else chat.push({ role: 'assistant', reply: 'I do not know that yet. I can make your diet and workout, write down food, water and weight, and answer questions about your plan.' });
  keep();
  fresh = true;
  T.ui.draw();
}
// The buttons under an answer. What the helper says then comes as the next answer.
function act(message, [, name, ...rest]) {
  const next = ACTS[name](...rest);
  if (name === 'remind') { message.does = null; message.kept = message.keeps; }
  if (next) { chat.push({ role: 'assistant', reply: next.text, does: next.do, own: true }); fresh = true; }
  keep();
  if (T.ui.page === 'chat') T.ui.draw();
}
const words = (text, on) => (on ? text.split(/(?<=\s)/).map((w, i) => h('span', { style: `--i:${Math.min(i, 60)}` }, w)) : text);

export function chatPage(go) {
  const input = h('input', { type: 'text', placeholder: 'Write to me', 'aria-label': 'Your message', value: typed, maxlength: '1500', oninput: (e) => { typed = e.target.value; } });
  const last = fresh ? chat.length - 1 : -1;
  fresh = false;
  const place = { food: 'Food', move: 'Exercise', progress: 'Progress', health: 'Health', cycle: 'Period', settings: 'More' };
  const said = (m, i) => (m.role === 'user' ? h('p', { class: `bubble user ${i === last - 1 ? 'new' : ''}` }, m.text)
    : h('div', { class: `bubble assistant ${i === last ? 'new' : ''}` }, helper(), h('div', {}, h('p', {}, words(m.reply || '', i === last)),
      m.actions?.length > 0 && [h('div', { class: 'lines' }, m.actions.map(line)), m.saved ? h('p', { class: 'ok' }, h('span', { class: 'okmark' }, icon('check')), 'Added') : button('Yes, add it', () => addAll(m), { kind: 'primary wide', icon: 'check' })],
      m.does && h('div', { class: 'do' }, m.does.map((d, n) => button(d[0], () => act(m, d), { kind: n ? 'small' : 'small primary' }))), m.kept && h('p', { class: 'ok' }, h('span', { class: 'okmark' }, icon('check')), m.kept),
      MAKE[m.make] && askHelper(MAKE[m.make][1], '', MAKE[m.make][0]),
      m.open && button(`Open ${place[m.open] || 'it'}`, () => go(m.open), { kind: 'small', after: 'right' }), m.again && i === chat.length - 1 && button('Ask again', () => { chat.splice(-2); send(m.again); }, { kind: 'small', icon: 'restart' }))));
  const started = chat.length > 0;
  const hello = h('div', { class: 'hello' }, living('hi'), h('p', { class: 'title' }, `Hi${T.profile().name ? ` ${T.profile().name}` : ''}, I am `, h('b', {}, NAME)));
  const main = h('main', { class: 'page chat' }, band(`Ask ${NAME}`, null, { phoneBack: () => go(T.ui.before || 'today'), right: started && button('New chat', () => { clearChat(); T.ui.enter(); T.ui.draw(); }, { kind: 'small', icon: 'plus' }) }),
    h('div', { class: 'body' }, !started && [hello, h('div', { class: 'ideas' }, IDEAS.map(([art, t]) => h('button', { type: 'button', class: 'idea', onclick: () => send(t) }, pic(art), h('span', {}, t))))],
      h('div', { class: 'talk', 'aria-live': 'polite' }, chat.map(said), waiting && h('div', { class: 'bubble assistant new' }, helper(), h('div', { class: 'thinking', role: 'status', 'aria-label': 'Thinking' }, h('i', {}), h('i', {}), h('i', {}))))),
    h('div', { class: 'ask-bar' }, started && !waiting && h('div', { class: 'strip' }, IDEAS.map(([art, t]) => chip(t, false, () => send(t), pic(art)))),
      h('form', { onsubmit: (e) => { e.preventDefault(); send(input.value); } }, input, h('button', { type: 'submit', class: 'send', 'aria-label': 'Send', title: 'Send', disabled: waiting }, icon('send', 'fill')))));
  queueMicrotask(() => { if (started) main.querySelector('.talk').lastChild?.scrollIntoView({ block: 'center' }); if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); });
  return main;
}

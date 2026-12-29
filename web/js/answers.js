// Answers to the questions of Chintu: from a button under a notification, or from the page that opens when a question is pressed.
import * as S from './store.js';
import * as T from './state.js';
import * as C from './caring.js';
import * as Cloud from './cloud.js';
import { ASK, PLANNED, REASONS, isAnswer, replyTo } from './replies.mjs';
import { doPlan } from './move.js';
import { NAME } from './helper.js';
import { h, button, sheet, pic } from './ui.js';
import { living } from './alive.js';
import { hearts } from './calm.js';
import { startTalk } from './chat.js';

const GLASS = 250;
const MEALS = ['breakfast', 'lunch', 'dinner'];
export const saidOn = (day = S.today()) => S.get(`said:${day}`) || {};
const medsAt = (id, day) => C.settings().own.filter((o) => o.med && (!o.day || o.day === day) && `medicine:${o.time.replace(':', '')}` === id);

// Writes an answer into the day. The same answer twice changes nothing, because two devices may bring it.
export function apply({ id, day, topic, answer }) {
  if (!isAnswer(topic, answer) || !/^\d{4}-\d\d-\d\d$/.test(day)) return;
  const key = ['why', 'push'].includes(topic) ? topic : id;
  const before = saidOn(day);
  if (before[key] === answer) return;
  S.together(() => {
    S.put('said', { ...before, [key]: answer }, { id: `said:${day}`, day });
    if (answer !== 'yes') return;
    if (MEALS.includes(topic) && T.mealOn(topic, day).left.length) T.tickAll(topic, day); // the planned meal, exactly as planned
    if (topic === 'water') S.put('water', { ml: GLASS }, { id: `water:${day}:${id}`, day });
    if (topic === 'medicine') C.saveDone({ own: [...new Set([...(C.doneOn(day).own || []), ...medsAt(id, day).map((o) => o.id)])] }, day);
    if (topic === 'own') C.saveDone({ own: [...new Set([...(C.doneOn(day).own || []), id.slice(4)])] }, day);
    if (topic === 'night') C.saveDone({ teeth: true }, day);
    if (topic === 'exercise') doPlan(day);
  });
}
// Brings the answers that were given while the app was closed.
export async function takeAnswers() {
  if (!Cloud.person() || !T.profile()) return;
  try {
    const list = Object.entries(await Cloud.readAnswers());
    if (!list.length) return;
    S.together(() => list.sort(([, a], [, b]) => a.at - b.at).forEach(([, a]) => apply(a)));
    await Cloud.dropAnswers(list.map(([key]) => key));
  } catch { /* next time */ }
}
const inside = (pass) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(pass.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { return {}; } };
async function give(what, answer) {
  const local = () => { const p = T.profile(); const { text, next } = replyTo(what.topic, answer, { name: p.name.trim().split(/\s+/)[0], soft: !T.limited(), study: p.job === 'student' }); return { text, topic: next, ask: ASK[next], pass: '' }; };
  try {
    const reply = await fetch('/api/answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: what.pass, answer }) });
    if (!reply.ok) throw new Error('not taken');
    apply({ ...what, answer });
    takeAnswers();
    return await reply.json();
  } catch {
    apply({ ...what, answer });
    return local();
  }
}
// The question as a page, with room for more answers than a notification has
export function openAsk({ topic, text, pass = '' }) {
  const spot = inside(pass);
  let what = { topic, text, pass, id: spot.id || topic, day: spot.day || S.today() };
  if (!ASK[topic]) return;
  let end = false;
  let sad = false; // a hard day: he offers to talk
  let pose = 'love';
  sheet(NAME, ({ close, redraw }) => {
    const pick = (answer) => async () => {
      const reply = await give(what, answer);
      const good = ['yes', 'good', 'other'].includes(answer);
      end = !reply.ask;
      sad = answer === 'bad';
      pose = good ? 'cheer' : end ? 'love' : 'think';
      what = { ...what, topic: reply.topic, text: reply.text, pass: reply.pass };
      redraw();
      if (good) setTimeout(() => hearts(document.querySelector('.ask-chintu'), 9), 200);
    };
    const reasons = Object.entries(REASONS).filter(([key]) => key !== 'rest' || T.profile().cycle);
    return [h('div', { class: 'ask-chintu' }, living(pose), h('p', {}, what.text)),
      end ? [sad && button('Talk to me', () => { close(); startTalk('hard'); }, { kind: 'primary wide tall' }), button(sad ? 'Not now' : 'Okay', close, { kind: sad ? 'text wide' : 'primary wide tall' })]
        : what.topic === 'why' ? h('div', { class: 'tiles' }, reasons.map(([key, [name, art]]) => h('button', { type: 'button', class: 'tile', onclick: pick(key) }, pic(art), h('b', {}, name))))
          : h('div', { class: 'ask-buttons' }, Object.entries(MEALS.includes(what.topic) && T.mealOn(what.topic, what.day).rows.length ? { ...PLANNED, no: 'Not yet' } : ASK[what.topic]).map(([key, name], i) => button(name, pick(key), { kind: i ? 'tall' : 'primary tall' })))];
  });
}

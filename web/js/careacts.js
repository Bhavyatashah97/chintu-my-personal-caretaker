// What happens when the person presses a button in a message of the helper, and the page where they pick what he reminds them of.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, iconButton, sheet, field, segment, chip, pic, ring, toast, dateText, openSources } from './ui.js';
import { NAME } from './helper.js';
import { soon, timeButton } from './timepick.js';
import { openSteps } from './steps.js';
import * as C from './caring.js';
import { mistakesAnswer } from './insight.js';
import { TIPS, sourcesOf } from './tips.js';
import { COMFORT, hearts, raining } from './calm.js';
import { FOOD } from './foods.js';
import { openMeal } from './dishes.js';
import { openMove } from './skipmeal.js';
import { PARTS } from './mealplan.js';
import { openRecipe } from './food.js';
import { startTalk } from './chat.js';
import { askWorkout } from './askworkout.js';
import { openBreak } from './move.js';
import { addWater, openWeight } from './today.js';
import { living } from './alive.js';
import { addDays } from './cycle.js';
import { openVoice } from './voice.js';
import { CARDS, allow, bellsOn, canBells, isMain, openTimes, ringHere, setAllow, setMain, tryNow } from './bells.js';

// ---------- brushing together ----------
const PLACES = ['Upper teeth, outside', 'Upper teeth, inside', 'Lower teeth, outside', 'Lower teeth, inside'];
const BRUSH = 120;
export const teethDone = () => C.saveDone({ teeth: Date.now() });
export function openBrush(done) {
  let clean = false;
  let timer = 0;
  sheet('Brush with me', ({ close, redraw }) => {
    clearInterval(timer);
    if (clean) {
      const end = h('div', { class: 'brush-stage' }, living('cheer'), h('h2', { class: 'title' }, 'So shiny!'), h('p', { class: 'muted' }, 'Spit it out, but do not rinse. The toothpaste keeps working. Only water after this.'));
      setTimeout(() => hearts(end.firstChild, 10), 250);
      return [end, h('div', { class: 'foot' }, button('Good night', close, { kind: 'primary wide tall', icon: 'check' }))];
    }
    const text = h('strong', {}, '2:00');
    const where = h('h2', { class: 'title' }, PLACES[0]);
    const clock = ring('brush', 1, { size: 104, wide: 9, class: 'ring dial', label: 'Time left', inside: text });
    const fill = clock.querySelector('.ring-fill');
    const around = Number(fill.getAttribute('r')) * Math.PI * 2;
    const end = Date.now() + BRUSH * 1000;
    const finish = () => { clearInterval(timer); clean = true; teethDone(); redraw(); };
    const show = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      text.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      fill.style.opacity = 1;
      fill.setAttribute('stroke-dasharray', `${(left / BRUSH) * around} ${around}`);
      const place = PLACES[Math.min(3, Math.floor((BRUSH - left) / 30))];
      if (where.textContent !== place) { where.textContent = place; navigator.vibrate?.(60); }
      if (!left) { navigator.vibrate?.(200); finish(); }
    };
    timer = setInterval(show, 500);
    setTimeout(show, 0);
    return [h('div', { class: 'brush-stage' }, living('brush'), h('div', { role: 'status' }, where), clock), h('div', { class: 'foot' }, button('Finished', finish, { kind: 'wide tall', icon: 'check' }))];
  }, { full: true, color: 'slim', onclose: () => { clearInterval(timer); done?.(clean); } });
}

// ---------- a tip ----------
export function openTip(id) {
  const tip = TIPS[id];
  const row = (art, title, text) => text && h('div', { class: 'line' }, pic(art), h('span', { class: 'grow' }, h('b', {}, title), h('small', {}, text)));
  sheet(tip.title, ({ close }) => [
    h('div', { class: 'helper-hello' }, living(tip.pose), h('p', {}, tip.say)),
    h('div', { class: 'card lines tip-lines' }, row('💚', 'What it does', tip.good), row(FOOD[tip.food] ? tip.food : tip.art, 'How', tip.how), row('💡', 'Good to know', tip.care)),
    button('Got it', close, { kind: 'primary wide tall', icon: 'check' }),
    FOOD[tip.food]?.recipe && button('How to make it', () => openRecipe(FOOD[tip.food]), { kind: 'wide', icon: 'book' }),
    button('Where this comes from', () => openSources(sourcesOf(id), 'General information for healthy adults. It does not replace a doctor.'), { kind: 'text wide' }),
  ]);
}

// ---------- the buttons ----------
// Puts one food in a meal of today when it fits. When it does not fit, the meal opens and shows the ways.
function addFood(slot, id) {
  const day = S.today();
  const { rows, ai } = T.mealOn(slot, day);
  if (FOOD[id].kcal > T.room(slot, day).left + 1) { openMeal(slot, day); return null; }
  T.saveRows(slot, day, [...rows, { id, qty: 1 }], ai);
  return id === 'salad' ? { pose: 'salad', text: `Crunchy! Salad is in your ${slot} now.` } : { pose: 'cheer', text: `Done, it is in your ${slot}.` };
}
function walked() {
  const day = C.careDay();
  const n = (S.get(`steps:${day}`)?.n || 0) + 1000;
  S.put('steps', { n }, { id: `steps:${day}`, day });
  return n >= C.stepGoal() ? null : { pose: 'cheer', text: 'Well done! I wrote down 1,000 steps for you.' };
}
// Each one gets what stands after its name in the message, and may give back what the helper answers.
export const ACTS = {
  water: () => { addWater(250); const [ml, goal] = [T.water(S.today()), T.goalWater()]; return ml >= goal ? null : { pose: 'cheer', text: `Cheers! That is ${Math.floor(ml / 250)} of ${Math.ceil(goal / 250)} glasses.` }; },
  walked, steps: () => openSteps(),
  brush: () => openBrush(),
  teeth: () => { teethDone(); return { pose: 'sleep', text: 'All clean! Only water after this. Phone away soon, and sleep tight.' }; },
  food: addFood, meal: (slot) => openMeal(slot, S.today()),
  ate: (slot) => { T.tickAll(slot, C.careDay()); return { pose: 'cheer', text: slot === 'bed' ? 'Yummy! Now only the teeth are left.' : 'Good! I wrote it down for you.' }; },
  movecal: (slot, day) => { const list = T.takers(slot, day); const parts = T.divide(T.freeOf(slot, day), list, day); T.moveFree(slot, day, list); return { pose: 'cheer', text: `Done! ${Object.entries(parts).map(([s, n]) => `${PARTS[s].name} +${n}`).join(', ')}. Now you can add a little more there.` }; },
  choosecal: (slot, day) => { openMove(slot, day); return null; },
  hungry: () => ({ pose: 'love', text: 'Then please eat now. Your body needs it, and I wait here.' }),
  break: () => { openBreak(); return null; },
  rested: () => ({ pose: 'love', text: 'Good. Sit, breathe out, and do nothing for 5 minutes.' }),
  tip: (id) => openTip(id), eyes: () => ({ pose: 'cheer', text: 'Better? Your eyes say thank you.' }),
  workout: () => T.ui.go('move'), makeworkout: () => askWorkout(),
  rest: () => ({ pose: 'love', text: 'Resting is part of getting strong. Enjoy it.' }),
  calm: (id) => { COMFORT[id][2](); return id === 'rain' && raining() ? { pose: 'sleep', text: 'Close your eyes and listen to the rain.', do: [['Stop the rain', 'calm', 'rain']], long: true } : null; },
  // In the chat he tells all of it, anywhere else the page Progress shows it.
  insight: () => { if (T.ui.page !== 'chat') { T.ui.track = 7; T.ui.go('progress'); return null; } const { reply, does } = mistakesAnswer(); return { pose: 'think', text: reply, do: does, long: true }; },
  weight: () => openWeight(), open: (page) => T.ui.go(page), shoplist: () => { T.ui.go('food'); T.ui.foodTab = 'shop'; T.ui.draw(); }, omega: () => { T.ui.go('health'); T.ui.care = 'omega'; T.ui.draw(); },
  call: (number) => { location.href = `tel:${number}`; },
  better: (yes) => {
    const day = C.careDay();
    S.put('mood', { ...S.get(`mood:${day}`), later: yes }, { id: `mood:${day}`, day });
    return yes === 'yes' ? { pose: 'cheer', text: 'That makes me so happy!' } : { pose: 'love', text: 'That is okay. It takes time, and I stay with you.', do: [['Breathe with me', 'calm', 'breathe'], ['Rain sound', 'calm', 'rain']] };
  },
  talk: (mood) => { startTalk(mood); return null; },
  own: (id) => { C.saveDone({ own: [...(C.doneOn().own || []), id] }); return { pose: 'cheer', text: 'Done! See, we never forget anything.' }; },
  remind: (r) => { C.addOwn(r); ringHere(); return null; }, reminders: () => openReminders(), care: () => { openCaring(); return null; },
  mealon: (slot, day) => openMeal(slot, day), joke: () => null,
  bye: () => null,
};

// ---------- how the person feels, and how long they slept ----------
export const moodFaces = (pick, now = S.get(`mood:${C.careDay()}`)?.id) => h('div', { class: 'moods', role: 'group', 'aria-label': 'How do you feel?' }, Object.entries(C.MOODS).map(([id, [name, face]]) => h('button', { type: 'button', class: `mood ${now === id ? 'on' : ''}`, 'aria-pressed': String(now === id), onclick: () => pick(id) }, pic(face), name)));
// Keeps the mood and gives back what the helper answers
export function feel(id, day) { C.saveMood(id); return C.moodOffer(id, day); }
export const sleepChips = (pick) => h('div', { class: 'do sleeps', role: 'group', 'aria-label': 'Hours of sleep' }, C.SLEEPS.map(([n, name]) => button(name, () => { S.put('sleep', { n }, { id: `sleep:${C.careDay()}`, day: C.careDay() }); pick(n); })));

// ---------- what he reminds of ----------
// Messages while another window is in front. They need the permission of the browser, so every device has its own answer.
const AWAY = 'inshapedaily-away';
const canNotify = () => 'Notification' in window && 'serviceWorker' in navigator && isSecureContext;
export const awayOn = () => { try { return !bellsOn() && canNotify() && Notification.permission === 'granted' && localStorage.getItem(AWAY) === '1'; } catch { return false; } };
async function setAway(on) {
  if (on && await Notification.requestPermission() !== 'granted') { toast('Your browser does not allow it. You can change that in its settings.'); on = false; }
  try { localStorage.setItem(AWAY, on ? '1' : ''); } catch { /* private window */ }
}
const dayWord = (day) => (!day ? 'Every day' : day === C.careDay() ? 'Today' : 'Tomorrow');
const often = (each) => ({ 1: 'Every day', 7: 'Every week' })[each] || `Every ${each} days`;
const whenText = ({ time, day, each, from }) => `${each ? `${often(each)}${each === 7 ? ` on ${dateText(from, { weekday: 'long' })}` : ''}` : day > C.nextDay('00:00') ? dateText(day, { weekday: 'long' }) : dayWord(day)}, ${C.timeText(time)}`;
// When the shopping is, in words, for the shopping list. Empty without a reminder.
export const shopWhen = () => { const r = C.shopCare('shop'); return r ? whenText(r) : ''; };
// Planning and buying ahead, and the day and time of going to the shop
export function openShopCare(done = () => T.ui.draw()) {
  const start = (about, time) => { const r = C.shopCare(about); return { on: r ? r.each || 'once' : 0, time: r?.time || time, from: r?.from || r?.day || C.careDay() }; };
  const set = { plan: start('plan', '19:00'), shop: start('shop', '18:00') };
  const days = Array.from({ length: 7 }, (_, n) => addDays(C.careDay(), n));
  // A rhythm that began weeks ago shows its next day.
  for (const x of Object.values(set)) while (x.from < days[0]) x.from = addDays(x.from, x.on > 0 ? x.on : 1);
  sheet('Shopping', ({ redraw, close }) => {
    const card = (key, art, name, choices, more) => {
      const x = set[key];
      return h('section', { class: 'card shop-care' }, h('header', {}, pic(art), h('b', {}, name)), segment(choices, x.on, (v) => { x.on = v; redraw(); }, name),
        x.on !== 0 && x.on !== 1 && h('div', { class: 'shop-days', role: 'group', 'aria-label': 'Day' }, days.map((day, n) => chip(n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : dateText(day, { weekday: 'short' }), x.from === day, () => { x.from = day; redraw(); }))),
        x.on !== 0 && h('div', { class: 'row between' }, h('b', {}, 'Time'), timeButton(x.time, (v) => { x.time = v; redraw(); }, { label: name })), x.on !== 0 && more);
    };
    return [h('p', { class: 'when-says' }, 'Plan 3 days ahead and buy in advance, so you stay on track.'),
      card('plan', '🗓️', 'Plan my meals and buy ahead', [[0, 'Off'], [1, 'Daily'], [3, '3 days'], [7, 'Weekly']]),
      card('shop', '🛒', 'Go shopping', [[0, 'Off'], ['once', 'Once'], [3, '3 days'], [7, 'Weekly']], h('small', { class: 'mut' }, `I remind you ${C.AHEAD} minutes before.`)),
      button('Save', () => {
        const now = new Date();
        const late = (x, ahead) => { const [hour, min] = x.time.split(':').map(Number); return x.from === C.careDay() && hour * 60 + min - ahead <= now.getHours() * 60 + now.getMinutes(); };
        if (set.shop.on === 'once' && late(set.shop, 0)) { toast('This time is over. Pick a later time or another day.'); return; }
        const give = (x) => (x.on === 0 ? null : { time: x.time, from: x.on === 1 ? C.careDay() : x.from, each: x.on === 'once' ? 0 : x.on });
        C.saveShopCare({ plan: give(set.plan), shop: give(set.shop) }); close(); done(); if (set.plan.on || set.shop.on) ringHere();
      }, { kind: 'primary wide tall', icon: 'check' })];
  }, { full: true, color: 'slim' });
}

// A new reminder, or an old one to change
function openOwn(done, { med = false, old = null } = {}) {
  const mine = { text: old?.text || '', time: old?.time || (med ? '09:00' : soon()), once: !!old?.day };
  sheet(med ? 'Medicine' : 'Remind me', ({ redraw, close }) => {
    const words = h('input', { type: 'text', maxlength: '80', placeholder: med ? 'Name of the medicine' : 'What should I remind you of?', value: mine.text, oninput: (e) => { mine.text = e.target.value; } });
    return [field('What?', words),
      h('div', { class: 'field' }, h('span', {}, 'When?'), timeButton(mine.time, (v) => { mine.time = v; redraw(); }, { label: 'When?' })),
      segment([[false, 'Every day'], [true, 'Only once']], mine.once, (v) => { mine.once = v; redraw(); }, 'How often'),
      h('p', { class: 'when-says', role: 'status' }, whenText({ time: mine.time, day: mine.once && C.nextDay(mine.time) })),
      button('Save', () => {
        if (!mine.text.trim()) { toast(med ? 'Write the name of the medicine' : 'Write what I should remind you of'); return; }
        C.addOwn({ text: mine.text.trim(), time: mine.time, med, ...(mine.once && { day: C.nextDay(mine.time) }) }, old?.id); close(); done(); ringHere();
      }, { kind: 'primary wide tall', icon: 'check' })];
  });
}
// What he can remind of: [name, picture, the groups it switches]
const AROUND = [
  ['Water', 'water', ['water']], ['Food', '🥗', ['food', 'tips']],
  ['Steps', '👟', ['walk']], ['Workout', '💪', ['move']],
  ['Breaks', '💼', ['work']], ['Teeth', '🪥', ['teeth']],
  ['Sleep', '🌙', ['sleep']], ['Mood', '😊', ['mood']],
  ['Medicine', '💊', ['medicine']], ['My own', '🔔', ['own']],
];
export function openCaring() {
  sheet(`${NAME} cares for me`, ({ redraw }) => {
    const card = (key) => h('label', {}, pic(CARDS[key][0]), h('b', {}, CARDS[key][1]), h('input', { type: 'checkbox', checked: bellsOn() && allow()[key], 'aria-label': CARDS[key][1], onchange: (e) => setAllow(key, e.target.checked, redraw) }));
    const line = (art, name, act) => h('button', { type: 'button', onclick: act }, pic(art), h('b', {}, name), icon('right'));
    return [
      h('div', { class: 'care-top' }, living('love')),
      h('div', { class: 'card mays' }, canBells() && [card('important'), card('care')],
        !canBells() && canNotify() && h('label', {}, pic('💌'), h('b', {}, 'Messages'), h('input', { type: 'checkbox', checked: awayOn(), 'aria-label': 'Messages', onchange: async (e) => { await setAway(e.target.checked); redraw(); } }))),
      h('div', { class: 'card mays' }, line('🔔', 'My reminders', () => openOwnList(redraw)), line('🛒', 'Shopping', () => openShopCare(redraw)), line('🌅', 'My day', () => openTimes(redraw)), line('📋', 'Choose my messages', () => openChoose(redraw)), line('🔊', 'Sound', () => openVoice(canBells() && tryNow))),
    ];
  }, { full: true, color: 'slim' });
}
// Important, care or nothing, for each thing
function openChoose(done) {
  sheet('Choose my messages', ({ redraw }) => [
    h('div', { class: 'card often' }, h('b', {}, 'How many in a day?'), segment([['few', 'Few'], ['normal', 'Normal'], ['often', 'Often']], C.settings().often || 'normal', (v) => { C.saveSettings({ often: v }); redraw(); }, 'How many messages')),
    h('div', { class: 'card care-kinds' }, AROUND.map(([name, what, things]) => {
      const { off } = C.settings();
      const now = things.every((x) => off.includes(x)) ? 'off' : isMain(things[0]) ? 'main' : 'care';
      const pick = (to) => { S.together(() => { C.saveSettings({ off: to === 'off' ? [...new Set([...off, ...things])] : off.filter((x) => !things.includes(x)) }); if (to !== 'off') things.forEach((x) => setMain(x, to === 'main')); }); redraw(); };
      return h('div', {}, pic(what), h('b', {}, name), segment([['main', 'Important'], ['care', 'Care'], ['off', 'Off']], now, pick, name));
    }))], { full: true, color: 'slim', onclose: done });
}
export const openReminders = () => openOwnList(() => T.ui.draw());
// The things the person does not want to forget
function openOwnList(changed) {
  sheet('Reminders', ({ redraw }) => {
    const own = C.settings().own.filter((r) => !r.day || r.day >= C.careDay());
    return [own.length > 0 && h('ul', { class: 'list own-list' }, own.map((r) => h('li', {}, h('button', { type: 'button', class: 'own-one', 'aria-label': `Change ${r.text}`, onclick: () => (r.about ? openShopCare(() => { redraw(); changed(); }) : openOwn(() => { redraw(); changed(); }, { med: r.med, old: r })) }, pic(r.med ? '💊' : { plan: '🗓️', shop: '🛒' }[r.about] || '🔔'), h('span', { class: 'grow' }, h('b', {}, r.text), h('small', {}, whenText(r))), icon('edit')), iconButton('trash', `Take away ${r.text}`, () => { C.dropOwn(r.id); redraw(); changed(); }, { class: 'bad' })))),
      h('div', { class: 'row pair' }, [['Reminder', false], ['Medicine', true]].map(([name, med]) => button(name, () => openOwn(() => { redraw(); changed(); }, { med }), { icon: 'plus', kind: 'primary tall' })))];
  });
}

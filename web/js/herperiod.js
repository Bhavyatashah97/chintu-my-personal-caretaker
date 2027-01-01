// "Her periods": someone keeps the dates of a partner, friend or family member, and the app says how to make each day special for her.
// The dates are saved like everything else. They never go to the text service.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, iconButton, button, dateText, band, page, pic, sheet, linkRow, weekNav, foodCard, foodStrip, openSources, segment, fold, field, tile, tickBox, toast, nice, howMuch } from './ui.js';
import { addDays, cycleInfo } from './cycle.js';
import { CYCLE_SOURCES } from './cyclecare.js';
import { dial, floaty, openPattern, KINDS, range, daysWord } from './period.js';
import { hearts } from './calm.js';
import { openRecipe } from './food.js';
import { figure } from './figure.js';

const WHO = { partner: ['💗', 'Wife or girlfriend'], friend: ['🤗', 'Friend'], family: ['❤️', 'Sister, mother or daughter'] };
export const all = () => S.list('her').map((r) => ({ id: r.id, ...r.data }));
export const infoOf = (her, today = S.today()) => cycleInfo(her.days || [], today, her.pattern, her.over);
const save = (her, more) => { const { id, ...data } = { ...her, ...more }; S.put('her', data, { id }); };

// What to do for her. Each is [picture, text, for whom]. Without the last one it fits everybody.
const P = 'partner'; const NEAR = 'partner family';
export const TREATS = {
  Period: { title: (n) => `Make today special for ${n}`, list: [
    ['☕', 'Bring her something warm before she asks: haldi milk or adrak chai'], ['🔥', 'Fill a hot water bag for her belly or back. Wrap it in a cloth, 15 minutes at a time', NEAR], ['🧴', 'Give her a soft back or foot massage, if she likes it', P], ['🍫', 'Surprise her with her favourite chocolate'],
    ['🍲', 'Cook dinner today, and wash up after it', NEAR], ['🍿', 'Her film, her blanket, her snacks. You only say yes', P], ['💐', 'Bring her flowers for no reason', NEAR], ['🛁', 'Make a warm bath or a bucket of hot water ready', P], ['💌', 'Send her a sweet message in the middle of the day'],
    ['🎀', 'Keep pads, tissues and a pain tablet in your bag', 'friend'], ['🚶', 'Carry her bag, or take her home', 'friend'], ['👑', 'Do one job of hers today without telling her'], ['🌙', 'Let her sleep longer and keep the house quiet', NEAR]] },
  Soon: { title: (n) => `Get ready for ${n}`, list: [
    ['🎀', 'Check if her pads are enough. Buy the kind she uses', NEAR], ['🍫', 'Hide her favourite chocolate for the first day'], ['🔥', 'Find the hot water bag', NEAR], ['🫶', 'Small things can feel big in these days. Listen first, do not correct her'],
    ['🌙', 'Plan a calm evening, no guests and no long trips', NEAR], ['🍲', 'Cook something she loves', NEAR], ['💌', 'Ask "How was your day?" and only listen'], ['🎀', 'Keep a spare pad in your bag for her', 'friend']] },
  Late: { title: (n) => `Be calm with ${n}`, list: [
    ['🫶', 'Do not ask every day. A few days late is normal'], ['🌙', 'Take some stress away: one job of hers is yours today'], ['🤗', 'Ask once if she wants a test or a doctor, and go with her', NEAR], ['☕', 'Make a warm drink and sit with her']] },
  Normal: { title: (n) => `A little love for ${n}`, list: [
    ['💐', 'Bring her flowers on a normal day', NEAR], ['🚶', 'Go for a walk together without the phone'], ['💌', 'Tell her one thing you like about her'], ['🍕', 'Take her to eat what she likes'], ['👑', 'Give her two free hours only for herself', NEAR], ['🍲', 'Cook together, something with palak or dal. She needs the iron back', NEAR]] },
};
// What she feels, and what helps
export const FEELS = {
  Cramps: ['😣', 'A hot water bag for 15 minutes, a warm drink and quiet. She can take paracetamol if she normally does.', 'Go to a doctor with her when the pain stops her normal day.'],
  Tired: ['🥱', 'Take over her work for today and let her lie down. Bring food to her.'],
  Sad: ['😔', 'Sit next to her. You do not have to fix it. Say "I am here".', 'Very sad before every period? A doctor can help. Tele-MANAS is free, day and night: 14416.'],
  Angry: ['😤', 'Stay calm and do not take it personally. Never ask "Is it your period?" Bring food, hunger makes it worse.'],
  Headache: ['🤕', 'A glass of water, a dark room and no noise.'],
  Craving: ['🍫', 'Get it for her, and do not count her calories today.'],
};
const NOTES = {
  partner: ['You do not have to be strong today. I am here. 💗', 'Rest. I will take care of dinner, and of you.', 'You are beautiful on every day of the month.', 'Warm drink is on the way. What film do you want tonight?'],
  friend: ['Thinking of you. Do you need anything?', 'I have chocolate. Tell me where to bring it.', 'Take it slow today, I can take your notes.', 'You are doing great. Rest a little.'],
  family: ['Rest today. I will do the work at home.', 'I am bringing your favourite thing. Be ready!', 'You always take care of us. Today it is my turn.', 'Tell me if you need anything from the shop.'],
};
// Warm and simple food he can make for her. Only veg, because the app does not know what she eats.
const FOODS = { Period: [['haldimilk', 'Warm and gentle'], ['hotcocoa', 'A warm hug in a cup'], ['adrakchai', 'Warm, with adrak'], ['khichdi', 'Soft and easy to eat'], ['palaksabzi', 'Iron. Add lemon.'], ['warmapple', 'Like apple pie'], ['tilladdu', 'Sweet and nutty']],
  Soon: [['ragimilk', 'Warm, with calcium'], ['warmapple', 'Sweet, and light'], ['daliyaveg', 'Slow energy'], ['hotcocoa', 'For the chocolate mood']], Late: [['khichdi', 'Warm and simple'], ['haldimilk', 'Warm, for a calm evening']],
  Normal: [['palakpaneer', 'Iron and protein'], ['kalachanachaat', 'Iron, with lemon'], ['rajmacurry', 'Iron and protein'], ['paneertikkasandwich', 'A nice surprise snack'], ['rotipizza', 'Pizza night at home']] };
export const timeOf = (info) => (!info ? 'Normal' : info.bleeding ? 'Period' : info.late > 0 ? 'Late' : info.soon || info.daysToNext <= 4 ? 'Soon' : 'Normal');
export const treatsFor = (her, time) => TREATS[time].list.filter(([, , who]) => !who || who.split(' ').includes(her.who));

// One line for Home and for the helper
export function herLine(her, info) {
  if (!info) return 'Mark when her last period started';
  if (info.bleeding) return `Day ${info.cycleDay}. Make it special for her`;
  if (info.late > 0) return `${daysWord(info.late)} late`;
  return info.soon ? 'Her period can start any day now' : `Her period comes in ${info.daysToNext} ${info.daysToNext === 1 ? 'day' : 'days'}`;
}

function openHer(her) {
  const d = { name: '', who: 'partner', ...her };
  sheet(her ? d.name : 'Add her', ({ redraw, close }) => [
    field('Her name', h('input', { type: 'text', maxlength: '30', value: d.name, oninput: (e) => { d.name = e.target.value.trim(); } })),
    h('div', { class: 'tiles', role: 'group', 'aria-label': 'Who is she?' }, Object.entries(WHO).map(([id, [art, name]]) => tile(d.who === id, () => { d.who = id; redraw(); }, pic(art), name))),
    h('div', { class: 'foot stack' }, button('Save', () => {
      if (!d.name) { toast('Please write her name'); return; }
      const id = her?.id || `her:${Date.now().toString(36)}`;
      T.ui.her = id; save({ days: [], ...d, id }); close();
    }, { kind: 'primary wide tall', icon: 'check' }), her && button(`Take ${her.name} away`, () => { S.remove(her.id); T.ui.her = null; close(); }, { kind: 'danger wide', icon: 'trash' })),
  ]);
}

function calendar(her, info, today) {
  const marked = new Set(her.days);
  const month = T.ui.herMonth || today.slice(0, 7);
  const [y, m] = month.split('-').map(Number);
  const shift = (n) => { T.ui.herMonth = S.dayOf(new Date(y, m - 1 + n, 1)).slice(0, 7); T.ui.draw(); };
  const kind = (day) => (marked.has(day) ? 'on' : info && day > today && day >= info.window[0] && day <= info.window[1] ? 'maybe' : '');
  const toggle = (day) => save(her, { days: marked.has(day) ? her.days.filter((x) => x !== day) : [...her.days, day].sort() });
  return h('section', { class: 'card month-card' },
    weekNav(new Date(y, m - 1, 1, 12).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), { act: () => shift(-1), label: 'Month before' }, { act: () => shift(1), label: 'Next month' }),
    h('div', { class: 'month' }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => h('span', { 'aria-hidden': 'true' }, d)), Array.from({ length: T.weekday(`${month}-01`) }, () => h('i', {})),
      Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => { const day = `${month}-${String(i + 1).padStart(2, '0')}`; const k = kind(day); return h('button', { type: 'button', class: `${k} ${day === today ? 'now' : ''}`, 'data-day': day, disabled: day > today, 'aria-pressed': String(k === 'on'), 'aria-label': `${dateText(day)}${{ on: ', period', maybe: ', period can start' }[k] || ''}`, onclick: () => toggle(day) }, i + 1); })),
    h('div', { class: 'legend' }, h('span', {}, h('i', { class: 'on' }), 'Period'), info && h('span', {}, h('i', { class: 'maybe' }), 'Next can start')),
    h('small', { class: 'center' }, `Tap the days of ${her.name}'s period`));
}

async function send(text) {
  try { if (navigator.share) { await navigator.share({ text }); return; } await navigator.clipboard.writeText(text); toast('Copied. Now paste it in your chat with her'); } catch (e) { if (e.name !== 'AbortError') toast('This phone could not copy it'); }
}

export function herPage(go) {
  const today = S.today();
  const list = all();
  const her = list.find((x) => x.id === T.ui.her) || list[0];
  const finish = (main) => { main.classList.add('care-page'); return main; };
  if (!her) return finish(page(band('Her periods', null, { phoneBack: () => go('settings') }), h('section', { class: 'card soft-hero' }, floaty(), figure('resting', { label: '', who: 'f' }), h('b', { class: 'title' }, 'Take care of her'), h('p', {}, 'Add your partner, a friend or your sister. Ask her for her dates. The app tells you when it comes and how to make those days special.'), button('Add her', () => openHer(), { kind: 'rose wide tall', icon: 'plus' }))));
  const info = infoOf(her);
  const time = timeOf(info);
  const marked = new Set(her.days);
  const on = marked.has(today);
  const doneId = `hertreat:${her.id}:${today}`;
  const done = S.get(doneId)?.list || [];
  const tick = (text, node) => { const has = done.includes(text); if (!has) hearts(node, 8); S.put('hertreat', { list: has ? done.filter((x) => x !== text) : [...done, text] }, { id: doneId }); };
  const ideas = treatsFor(her, time);
  const foods = T.allFoods();
  const [small, big, below] = !info ? [] : info.bleeding ? [`${her.name}'s period`, `Day ${info.cycleDay}`, `Next: ${range(info.window)}`] : info.late > 0 ? [`${her.name}'s period is`, `${daysWord(info.late)} late`, 'A few days early or late is normal.'] : info.soon ? [`${her.name}'s period`, 'Any day now', `Around ${range(info.window)}`] : [`${her.name}'s next period in`, info.window[0] === info.window[1] ? daysWord(info.daysToNext) : `${info.daysToNext} to ${info.daysToNext + info.give * (her.pattern?.kind === 'date' ? 1 : 2)} days`, range(info.window)];
  const cal = calendar(her, info, today);
  const feel = T.ui.herFeel;
  return finish(page(band('Her periods', null, { phoneBack: () => go('settings'), right: iconButton('plus', 'Add another person', () => openHer()) }),
    list.length > 1 && segment(list.map((x) => [x.id, x.name]), her.id, (id) => { T.ui.her = id; T.ui.herFeel = null; T.ui.draw(); }, 'Who'),
    h('div', { class: 'halves' },
      h('div', { class: 'stack' },
        h('section', { class: 'card soft-hero' }, floaty(), info ? [dial(info, marked, today, 'f'), h('div', { class: 'hero-text' }, h('span', {}, small), h('b', { class: 'big' }, big), h('span', {}, below))] : [figure('resting', { label: '', who: 'f' }), h('b', { class: 'title' }, `When did ${her.name}'s last period start?`), h('p', {}, 'Ask her, then tap that day in the calendar.')],
          button(on ? 'No period today' : 'It started today', (e) => { if (!on) hearts(e.currentTarget, 6); save(her, { days: on ? her.days.filter((x) => x !== today) : [...her.days, today].sort() }); }, { icon: on ? null : 'cycle', kind: on ? 'plain' : 'wide tall' })),
        info ? fold('her:month', { art: '🗓️', title: `${her.name}'s calendar` }, () => cal) : cal,
        info && linkRow(KINDS[her.pattern?.kind || 'learn'][0], 'c-pnk', 'How her periods come', her.pattern ? `${KINDS[her.pattern.kind][2](her.pattern)}. Lasts ${daysWord(her.pattern.lasts)}` : 'Tap to tell the app', () => openPattern(null, { pattern: her.pattern, next: (p) => cycleInfo(her.days, today, p, her.over), last: info.last, save: (p) => save(her, { pattern: p }) })),
        linkRow(WHO[her.who][0], 'c-lav', her.name, WHO[her.who][1], () => openHer(her))),
      h('div', { class: 'stack' },
        h('section', { class: 'card care treats' }, h('header', {}, pic('💗'), h('h2', {}, TREATS[time].title(her.name)), done.length > 0 && h('b', {}, `${done.length} done`)),
          h('div', { class: 'choices' }, ideas.map(([art, text]) => h('button', { type: 'button', class: `choice ${done.includes(text) ? 'on' : ''}`, 'aria-pressed': String(done.includes(text)), onclick: (e) => tick(text, e.currentTarget) }, pic(art), h('span', { class: 'grow' }, h('b', {}, text)), tickBox())))),
        h('section', { class: 'card care' }, h('header', {}, pic('💌'), h('h2', {}, 'A sweet message for her')), h('div', { class: 'links' }, NOTES[her.who].map((text) => h('button', { type: 'button', class: 'link', onclick: () => send(text) }, h('span', { class: 'grow' }, h('b', {}, text)), h('span', { class: 'go' }, icon('right')))))),
        h('section', { class: 'card care' }, h('header', {}, pic('🫶'), h('h2', {}, 'How does she feel?')), h('div', { class: 'faces' }, Object.entries(FEELS).map(([name, [art]]) => h('button', { type: 'button', class: `face ${feel === name ? 'on' : ''}`, 'aria-pressed': String(feel === name), onclick: () => { T.ui.herFeel = feel === name ? null : name; T.ui.draw(); } }, pic(art), h('span', {}, name)))),
          feel && h('p', { class: 'note' }, pic('💡', 's'), h('span', { class: 'grow' }, FEELS[feel][1])), feel && FEELS[feel][2] && h('p', { class: 'note warn' }, pic('🩺', 's'), h('span', { class: 'grow' }, FEELS[feel][2]))),
        h('section', { class: 'card care' }, h('header', {}, pic('🍲'), h('h2', {}, 'Make this for her')), foodStrip(FOODS[time].filter(([id]) => foods[id]).map(([id, why]) => foodCard(foods[id], { good: why, cal: `${howMuch(foods[id], 1)}, ${nice(foods[id].kcal)}\u00a0cal`, add: 'Recipe', act: () => openRecipe(foods[id]) })))))),
    info?.alerts.map((a) => h('p', { class: 'note warn' }, pic('🩺', 's'), h('span', { class: 'grow' }, a.replace(/^Your/, 'Her').replace('Your periods', 'Her periods').replace('your last', 'her last')))),
    button('Where this comes from', () => openSources(CYCLE_SOURCES, 'The ideas are from the app. It is not medical advice.'), { kind: 'text wide', icon: 'book' }),
    h('p', { class: 'muted small center' }, 'Dates are an estimate, not birth control.')));
}
// The ones whose days are near, for Home
export const herNear = (day = S.today()) => all().map((her) => ({ her, info: infoOf(her, day) })).filter(({ info }) => info && timeOf(info) !== 'Normal' && !(info.late > 14));

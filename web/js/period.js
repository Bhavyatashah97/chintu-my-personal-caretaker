// Period page. It takes care of the person: comfort for pain and moods, yummy things for a craving, and when the next one comes.
import * as S from './store.js';
import * as T from './state.js';
import { h, howMuch, icon, button, dateText, band, page, pic, sheet, stepper, pickRow, linkRow, nice, weekNav, foodCard, foodStrip, openSources, segment, fold } from './ui.js';
import { addDays, daysBetween, PATTERN } from './cycle.js';
import { PHASE_CARE, BODY_CARE, MOOD_CARE, CRAVE_CARE, CYCLE_SOURCES } from './cyclecare.js';
import { SLOTS, menuFor, fitsIn } from './mealplan.js';
import { allowed, calories, MORNING_DRINKS } from './foods.js';
import { clash } from './care.js';
import { openFull, mealLook } from './limit.js';
import { figure } from './figure.js';
import { COMFORT, comfortTile, easeButton, hearts, kindNote, openCalm } from './calm.js';
import { gameButton } from './play.js';
import { whereKept } from './cloud.js';

const nth = (n) => `${n}${n > 3 && n < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
export const daysWord = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
export const range = ([a, b]) => { const long = (d) => dateText(d, { day: 'numeric', month: 'long' }); return a === b ? long(a) : `${a.slice(0, 7) === b.slice(0, 7) ? Number(a.slice(8)) : long(a)} to ${long(b)}`; };
export const KINDS = {
  date: ['📅', 'On the same date every month', (p) => (p ? `Around the ${nth(p.date)}` : 'Like the 20th of every month')],
  days: ['🔁', 'After the same number of days', (p) => (p ? `Every ${p.length} days` : 'Like every 28 days')],
  learn: ['🎲', 'The date keeps changing', () => 'The app learns from the dates you mark'],
};

// How the periods come. The answer decides the next date.
// `other` is for the dates of somebody else: her pattern, the next date with it, and how it is saved.
export function openPattern(kind, other) {
  const last = other ? other.last : T.cycleNow()?.last;
  const p = { ...PATTERN, date: last ? Number(last.start.slice(8)) : 1, ...(other ? other.pattern : T.profile().cyclePattern), ...(kind && { kind }) };
  sheet(other ? 'How her periods come' : 'How your periods come', ({ redraw, close }) => {
    const change = (name) => (v) => { p[name] = v; redraw(); };
    const next = other ? other.next(p) : T.cycleNow(S.today(), p);
    const ask = (title, control, hint) => h('section', { class: 'card ask-box' }, h('h2', {}, title), control, hint && h('small', {}, hint));
    return [
      h('div', { class: 'choices' }, Object.entries(KINDS).map(([id, [art, title, hint]]) => pickRow({ on: p.kind === id, art: pic(art), title, hint: hint(), onclick: () => { p.kind = id; redraw(); } }))),
      p.kind === 'date' && [ask('On which date?', stepper(p.date, change('date'), { min: 1, max: 31, label: 'Date', text: nth })),
        ask('How many days later can it come?', stepper(p.later, change('later'), { min: 0, max: 7, label: 'Days later', text: daysWord }), `So on the ${Array.from({ length: p.later + 1 }, (_, i) => nth((p.date + i - 1) % 31 + 1)).join(', ').replace(/, ([^,]*)$/, ' or $1')}`)],
      p.kind === 'days' && ask('Days from one start to the next', stepper(p.length, change('length'), { min: 18, max: 60, label: 'Days', text: daysWord }), 'From the first day of one period to the first day of the next.'),
      ask('How many days does it last?', stepper(p.lasts, change('lasts'), { min: 1, max: 10, label: 'How long it lasts', text: daysWord })),
      p.kind === 'days' && (p.length < 24 || p.length > 38) && h('p', { class: 'note warn' }, 'The usual gap is 24 to 38 days. Please talk to a doctor about it.'),
      h('div', { class: 'foot stack' }, next && h('div', { class: 'cal-bar next-date', role: 'status' }, pic('🩸'), h('div', {}, h('small', {}, other ? 'Her next period' : 'Your next period'), h('b', {}, range(next.window)))),
        button('Save', () => { if (other) other.save({ ...p }); else T.saveProfile({ cyclePattern: { ...p } }); close(); }, { kind: 'primary wide tall', icon: 'check' })),
    ];
  }, { full: true, color: 'slim' });
}

// Where a food can go today. In a full meal it takes the place of something not eaten yet, so the calories do not go up.
function placeFor(food, slot, day) {
  const { left } = T.room(slot, day);
  const rows = T.mealOn(slot, day).rows.filter((r) => !r.rec).sort((a, b) => a.data.kcal - b.data.kcal);
  const enough = (kcal) => left + kcal + 0.5 >= food.kcal;
  if (enough(0)) return { qty: 1, out: [] };
  const one = rows.find((r) => enough(r.data.kcal));
  if (one) return { qty: 1, out: [one] };
  let kcal = 0;
  const at = rows.findIndex((r) => { kcal += r.data.kcal; return enough(kcal); });
  if (at >= 0) return { qty: 1, out: rows.slice(0, at + 1) };
  const qty = fitsIn(food, 1, left);
  return qty ? { qty, out: [] } : null;
}
function openEat(food) {
  const day = S.today();
  if (MORNING_DRINKS.includes(food.id)) { T.addDrink(food.id, [day]); return; }
  const all = T.allFoods();
  const who = T.profile();
  const save = (slot, { qty, out }) => T.saveRows(slot, day, [...T.mealOn(slot, day).rows.filter((r) => !out.some((x) => x.id === r.id && !r.rec)), { id: food.id, qty }]);
  const places = ['snack', ...Object.keys(SLOTS).filter((slot) => slot !== 'snack')].map((slot) => ({ slot, place: placeFor(food, slot, day), usual: menuFor(slot, who, all).some((f) => f.id === food.id) }));
  const good = places.filter((x) => x.place).sort((a, b) => a.place.out.length - b.place.out.length || b.usual - a.usual);
  sheet(`Eat ${food.name} today`, ({ close }) => [
    h('div', { class: 'center' }, pic(food)),
    good.some((x) => x.place.out.length) && h('p', { class: 'muted center' }, 'Your calories for the day stay the same.'),
    h('div', { class: 'links' }, (good.length ? good : places).map(({ slot, place, usual }) => {
      const s = SLOTS[slot];
      const out = place?.out.map((r) => all[r.id].name);
      const text = !place ? 'Full. Take something away first' : out.length ? `In place of ${out.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : `${howMuch(food, place.qty)}, ${nice(calories(food, place.qty))} cal${usual ? '. Fits well here' : ''}`;
      return linkRow(s.icon, s.color, s.name, text, (e) => {
        if (place) hearts(e.currentTarget.querySelector('.badge'), 6);
        close();
        if (place) save(slot, place); else openFull(mealLook(slot, day), [{ food, qty: 1 }], () => save(slot, { qty: 1, out: [] }));
      });
    })),
  ]);
}

// Care for a day, a pain, a mood or a craving: comfort first, then food. A food shows only once on the page.
function careCard({ icon: art, look = '', title, ease = [], foods, tip, doctor }, seen, most) {
  const p = T.profile();
  const all = T.allFoods();
  const today = T.dayFood(S.today()).rows.map((r) => r.id);
  const list = p.conditions.includes('kidney') ? [] : foods.filter(([id]) => all[id] && !seen.has(id) && allowed(all[id], p) && !(p.dislikes || []).includes(id) && !clash(id, p.conditions)).slice(0, most);
  list.forEach(([id]) => seen.add(id));
  return h('section', { class: `card care ${look}` }, h('header', {}, art && pic(art), h('h2', {}, title)),
    ease.length > 0 && h('div', { class: 'eases' }, ease.map((id) => gameButton(id) || easeButton(id))),
    list.length > 0 && foodStrip(list.map(([id, why]) => foodCard(all[id], { on: today.includes(id), good: why, cal: `${howMuch(all[id], 1)}, ${nice(all[id].kcal)}\u00a0cal`, mark: T.nonVegOk(), add: 'Eat today', act: () => { if (!today.includes(id)) openEat(all[id]); }, extra: today.includes(id) && h('p', { class: 'ok' }, icon('check'), 'In your food today') }))),
    h('p', { class: 'note' }, pic('💡', 's'), h('span', { class: 'grow' }, tip)), doctor && h('p', { class: 'note warn' }, pic('🩺', 's'), h('span', { class: 'grow' }, doctor)));
}

// The whole cycle as a ring of dots, with someone resting in the middle. Every dot is a day.
export function dial(info, marked, today, who) {
  const n = Math.max(info.length, info.cycleDay);
  const r = Math.min(10.5, 700 / n / 2.55);
  const dots = Array.from({ length: n }, (_, i) => {
    const day = addDays(info.last.start, i);
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const [x, y] = [130 + Math.cos(a) * 112, 130 + Math.sin(a) * 112].map((v) => v.toFixed(1));
    const kind = marked.has(day) ? 'on' : day > today && day >= info.window[0] ? 'maybe' : Math.abs(daysBetween(day, info.ovulation)) <= 1 ? 'ovu' : day < today ? 'gone' : '';
    return `${day === today ? `<circle class="halo" cx="${x}" cy="${y}" r="${r + 7}"/>` : ''}<circle class="${kind} ${day === today ? 'now' : ''}" style="--i:${i}" cx="${x}" cy="${y}" r="${day === today ? r + 2 : r}"/>`;
  });
  return h('div', { class: 'dial-days', role: 'img', 'aria-label': `Day ${info.cycleDay} of about ${info.length}` }, h('span', { html: `<svg viewBox="0 0 260 260">${dots.join('')}</svg>` }), figure('resting', { label: '', who }));
}
// What the day is, in a few big words
function heroText(info, today) {
  const gap = info.window[0] === info.window[1] ? daysWord(info.daysToNext) : `${info.daysToNext} to ${daysBetween(today, info.window[1])} days`;
  const [small, big, below] = info.late > 0 ? ['Your period is', `${daysWord(info.late)} late`, 'A few days early or late is normal.']
    : info.bleeding ? ['Your period', `Day ${info.cycleDay}`, `Next: ${range(info.window)}`]
      : info.soon ? ['Your period', 'Any day now', `Around ${range(info.window)}`] : ['Next period in', gap, range(info.window)];
  return h('div', { class: 'hero-text' }, h('span', {}, small), h('b', { class: 'big' }, big), h('span', {}, below));
}
// A few hearts that go up slowly
export const floaty = () => h('span', { class: 'floaty', 'aria-hidden': 'true' }, [[8, 24, 11, 0, 18], [24, 16, 14, 4, -14], [70, 18, 13, 7, 16], [86, 26, 12, 2.5, -20], [54, 14, 15, 9, 10]].map(([x, w, t, d, m]) => { const p = pic('💗'); p.style.cssText = `--x:${x}%;--w:${w}px;--t:${t}s;--d:${d}s;--m:${m}px`; return p; }));

export function periodPage(go) {
  const today = S.today();
  const marked = new Set(S.list('pday').map((r) => r.day));
  const p = T.profile();
  const pattern = p.cyclePattern;
  const info = T.cycleNow();
  const month = T.ui.month || today.slice(0, 7);
  const first = `${month}-01`;
  const count = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const shift = (n) => { const d = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + n, 1); T.ui.month = S.dayOf(d).slice(0, 7); T.ui.draw(); };
  const put = (day) => S.put('pday', { on: true }, { id: `pday:${day}`, day });
  const toggle = (day) => (marked.has(day) ? S.remove(`pday:${day}`) : put(day));
  const kind = (day) => {
    if (marked.has(day)) return 'on';
    if (!info || day <= today) return '';
    if (day >= info.window[0] && day <= info.window[1]) return 'maybe';
    return Math.abs(daysBetween(day, info.ovulation)) <= 1 ? 'ovu' : '';
  };
  const on = marked.has(today);
  // "Still on" also marks the days in between that were left out.
  const stillOn = () => { const days = []; for (let d = addDays(info.last.end, 1); d <= today; d = addDays(d, 1)) days.push(d); S.together(() => days.forEach(put)); };
  const isOver = () => S.put('periodover', { start: info.last.start }, { id: 'periodover' });

  const picked = S.get(`feel:${today}`)?.list || [];
  const PARTS = { Body: BODY_CARE, Mood: MOOD_CARE, Craving: CRAVE_CARE };
  const tab = T.ui.feel || 'Body';
  const pick = (name, node) => {
    const on = picked.includes(name);
    if (!on) hearts(node, 6);
    S.put('feel', { list: on ? picked.filter((x) => x !== name) : [...picked, name] }, { id: `feel:${today}` });
  };
  const faces = h('div', { class: 'faces' }, Object.entries(PARTS[tab]).map(([name, c]) => h('button', { type: 'button', class: `face ${picked.includes(name) ? 'on' : ''}`, 'aria-pressed': String(picked.includes(name)), onclick: (e) => pick(name, e.currentTarget.querySelector('.pic')) }, pic(c.icon), h('span', {}, name))));
  const seen = new Set();
  // What was picked last comes first
  const cares = [...picked].reverse().map((name) => { const from = Object.values(PARTS).find((x) => x[name]); return from && careCard(from[name], seen, 5); });
  const phase = info && careCard({ icon: '🍲', look: 'soon', ...PHASE_CARE[info.phase] }, seen, 5);
  const hard = info && (info.bleeding || info.soon || info.late > 0);
  const calendar = h('section', { class: `card month-card ${info ? 'later' : ''}` },
    weekNav(new Date(`${first}T12:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), { act: () => shift(-1), label: 'Month before' }, { act: () => shift(1), label: 'Next month' }),
    h('div', { class: 'month' }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => h('span', { 'aria-hidden': 'true' }, d)), Array.from({ length: T.weekday(first) }, () => h('i', {})),
      Array.from({ length: count }, (_, i) => { const day = `${month}-${String(i + 1).padStart(2, '0')}`; const k = kind(day); return h('button', { type: 'button', class: `${k} ${day === today ? 'now' : ''}`, 'data-day': day, disabled: day > today, 'aria-pressed': String(k === 'on'), 'aria-label': `${dateText(day)}${{ on: ', period', maybe: ', period can start', ovu: ', ovulation expected' }[k] || ''}`, onclick: () => toggle(day) }, String(i + 1)); })),
    h('div', { class: 'legend' }, h('span', {}, h('i', { class: 'on' }), 'Period'), info && h('span', {}, h('i', { class: 'maybe' }), 'Next can start'), info && h('span', {}, h('i', { class: 'ovu' }), 'Ovulation, about')),
    h('small', { class: 'center' }, 'Tap a day to mark your period'));
  const comforts = h('div', { class: 'stack soon folds' }, fold('period:better', { art: '🌸', title: 'Feel better now', open: !!hard }, () => h('div', { class: 'tiles comforts' }, Object.keys(COMFORT).map(comfortTile))));
  const started = button('My period started today', (e) => { hearts(e.currentTarget, 9); toggle(today); }, { icon: 'cycle', kind: `${info && info.cycleDay < 18 ? '' : 'rose '}wide tall` });

  const main = page(band('Period', null, { small: p.name && (hard ? `Take it easy, ${p.name}` : `Hi ${p.name}`), phoneBack: () => go('settings') }),
    h('div', { class: 'halves' },
      h('div', { class: 'stack' },
        h('section', { class: 'card soft-hero' }, floaty(),
          info ? [dial(info, marked, today), heroText(info, today)] : [figure('resting', { label: '' }), h('b', { class: 'title' }, 'When did your last period start?'), h('p', {}, 'Tap that day in the calendar.')],
          info?.asks ? [h('h2', {}, 'Is your period still on today?'), h('div', { class: 'row pair' }, button('Yes, still on', stillOn, { icon: 'cycle', kind: 'rose' }), button('No, it is over', isOver))]
            : on ? [button('Ease my pain', () => openCalm(['warm', 'breathe', 'yoga']), { icon: 'health', kind: 'rose wide tall' }), button('No period today', () => toggle(today), { kind: 'plain' })] : started),
        !info && calendar,
        kindNote(hard),
        info?.alerts.map((a) => h('p', { class: 'note warn' }, pic('🩺', 's'), h('span', { class: 'grow' }, a))),
        info?.drift && h('p', { class: 'note warn later' }, 'Your last period came on another date. If your dates change often, tap below and pick "The date keeps changing".'),
        info && comforts,
        info && fold('period:month', { art: '🗓️', title: 'My calendar', class: 'later' }, () => calendar),
        pattern ? h('div', { class: 'later' }, linkRow(KINDS[pattern.kind][0], 'c-pnk', KINDS[pattern.kind][2](pattern), `Lasts ${daysWord(pattern.lasts)}. Tap to change`, () => openPattern()))
          : info && h('section', { class: 'card later' }, h('h2', {}, 'How do your periods come?'), h('div', { class: 'links' }, Object.entries(KINDS).map(([id, [art, title, hint]]) => linkRow(art, 'c-pnk', title, hint(), () => openPattern(id)))))),
      h('div', { class: 'stack' },
        fold('period:feel', { art: '💗', title: 'How do you feel today?', small: picked.length ? picked.join(', ') : null, class: 'feel' }, () => [segment(Object.keys(PARTS).map((name) => [name, name, Object.keys(PARTS[name]).some((x) => picked.includes(x)) && h('i', {})]), tab, (v) => { T.ui.feel = v; T.ui.draw(); }, 'Body, mood or craving'), faces]),
        cares,
        !info && comforts,
        phase && fold('period:food', { art: '🍲', title: 'Food for these days' }, () => phase))),
    p.conditions.includes('kidney') && h('p', { class: 'note warn later' }, 'You have a kidney problem, so the app shows no food here. Ask your doctor what is right for you.'),
    button('Where this comes from', () => openSources(CYCLE_SOURCES, 'The app picked the Indian dishes to match this advice. It is not medical advice.'), { kind: 'text wide', icon: 'book' }),
    h('p', { class: 'muted small center' }, `Dates are an estimate, not birth control. ${whereKept()}`));
  main.classList.add('care-page');
  return main;
}

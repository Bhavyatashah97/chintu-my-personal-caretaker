// Exercise: the workout of each day, the full list and what is done. The app shows the plan, it does not start anything.
import { fastCard } from './fastplan.js';
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, pic, button, iconButton, stepper, sheet, toast, ask, segment, chip, field, numberInput, nice, dateText, band, page, tools, days as dayRow, weekNav, count, bar, tickBox, pop, joined, linkRow, askHelper, fold } from './ui.js';
import { NAME } from './helper.js';
import { askWorkout } from './askworkout.js';
import { EXERCISE, CALM_MOVES, KINDS, allFor, CARDIO_BY_ID, CALM, cardioFor, DAYS, PARTS, GEAR, PACES, paceOf, kcalFor, kcalIn, planItem, canDo, restOf, isAround, mainOf, withAround } from './exercises.js';
import { openBuilder, blockName, titleOf, openRepeat, aroundCard } from './build.js';
import { strengthPage } from './strength.js';
import { OFTEN, workoutKey, timesDone, waysHarder } from './workplan.js';
import { figure } from './figure.js';
import { thing, picture, stage, steps, kcalAll, minsAll, minutesOf, partsOf, openSwap, factIcons, lines } from './swap.js';
import { addDays } from './cycle.js';
import { weekText } from './food.js';
import { movePlanTab } from './moveplan.js';
import { dayDone, dayParts, moveState, openAll, setPart, setRest } from './dayparts.js';
import { openDid } from './didit.js';
import { breakMoves, breakName, breakMinutes } from './jobs.js';

const burnFacts = (items) => [['timer', minsAll(items), 'min'], ['fire', nice(kcalAll(items)), 'cal']];

function logDone(items, day, plan) {
  return S.put('workout', { name: items.length === 1 ? thing(items[0]).name : 'Workout', icon: items[0]?.mins && items.length === 1 ? CARDIO_BY_ID[items[0].id].icon : '💪', mins: minutesOf(items), kcal: kcalAll(items), plan, items: items.map(({ id, sets, amount, mins: m, pace, part }) => ({ id, sets, amount, mins: m, pace, part })) }, { day });
}

// The whole workout of a day is done, exactly as planned.
export function doPlan(day) {
  if (T.isSkipped('workout', day)) openAll(day); // it was skipped before, and done after all
  if (T.workouts(day).every((r) => r.data.plan)) setRest(day, 'done');
}

export function openCardio(day) {
  const { move, conditions } = T.profile();
  const usual = cardioFor(move).sort((a, b) => move.cardio.includes(b.id) - move.cardio.includes(a.id)); // the ones they did before come first
  let id = null;
  let mins = 30;
  let pace = 'mid';
  sheet('What did you do?', ({ redraw, close }) => {
    const c = CARDIO_BY_ID[id];
    return [
      h('div', { class: 'tiles' }, usual.map((x) => h('button', { type: 'button', class: `tile ${x.id === id ? 'on' : ''}`, 'aria-pressed': String(x.id === id), onclick: () => { id = x.id; redraw(); } }, picture(x, x.id !== id), h('b', {}, joined(x.name)), tickBox())), h('button', { type: 'button', class: 'tile', onclick: () => { close(); openOther(day); } }, pic('⭐', 'l'), h('b', {}, 'Something else'))),
      c && h('div', { class: 'foot stack' }, h('div', { class: 'card hard' }, h('div', { class: 'row between', role: 'status' }, h('b', {}, c.name), h('b', { class: 'num' }, `${nice(kcalFor({ id, mins, pace }, T.weightNow()))} cal`)),
        stepper(mins, (v) => { mins = v; redraw(); }, { min: 5, max: 300, step: 5, unit: 'min', label: 'Minutes' }),
        c.paces && [segment(Object.keys(c.paces).map((k) => [k, PACES[k]]), paceOf(id, pace), (k) => { pace = k; redraw(); }, 'How hard'), h('small', { class: 'center' }, c.paces[paceOf(id, pace)][1])],
        !canDo(c, conditions) && h('p', { class: 'note warn' }, 'Ask your doctor before you do this one.')),
      button('Save', () => { logDone([{ id, mins, pace }], day, false); close(); }, { kind: 'primary wide tall', icon: 'check' })),
    ];
  }, { full: true, hint: day === S.today() ? 'Exercise you did today' : `Exercise you did on ${dateText(day, { weekday: 'long', day: 'numeric', month: 'long' })}` });
}

function openOther(day) {
  const o = {};
  sheet('My own exercise', ({ close }) => [field('Name', h('input', { type: 'text', maxlength: '40', oninput: (e) => { o.name = e.target.value.trim(); } })), field('Minutes', numberInput(null, (v) => { o.mins = v; })), field('Calories', numberInput(null, (v) => { o.kcal = v; }), 'From your watch. Empty: I count it like walking, for your weight.'),
    button('Save', () => { if (!o.name || !(o.mins > 0 && o.mins <= 600)) { toast('Add a name and the minutes'); return; } S.put('workout', { name: o.name, icon: '⭐', mins: Math.round(o.mins), kcal: Math.min(5000, Math.max(0, Math.round(o.kcal ?? kcalIn('walk', Math.round(o.mins), T.weightNow())))), plan: false, items: [] }, { day }); close(); }, { kind: 'primary wide tall', icon: 'check' })]);
}

function openExercise(e, foot) {
  let pace = e.paces && paceOf(e.id, 'mid');
  let mins = 30;
  const burn = () => nice(kcalIn(e.id, mins, T.weightNow(), pace));
  sheet(e.name, ({ close, redraw }) => {
    const cal = h('b', { class: 'num' }, `${burn()} cal`);
    return [
      stage({ id: e.id }), e.steps ? steps(e.steps) : h('p', { class: 'center' }, e.hint),
      h('section', { class: 'card hard' }, h('div', { class: 'row between' }, h('b', {}, 'You burn'), cal), stepper(mins, (v) => { mins = v; cal.textContent = `${burn()} cal`; pop(cal); }, { min: 5, max: 120, step: 5, unit: 'min', label: 'Minutes' }),
        e.paces && [segment(Object.keys(e.paces).map((k) => [k, PACES[k]]), pace, (k) => { pace = k; redraw(); }, 'How hard'), h('small', { class: 'center' }, e.paces[pace][1])]),
      !canDo(e, T.profile().conditions) && h('p', { class: 'note warn' }, 'With your health answers, ask a doctor before you do this one.'),
      foot?.(close),
    ];
  }, { full: true });
}

function editItem(day, at) {
  const p = T.profile();
  const list = () => T.planOn(day).list;
  let item = list()[at];
  sheet(thing(item).name, ({ close, redraw }) => {
    const facts = h('div', { role: 'status' }, factIcons(...burnFacts([item])));
    const put = (next) => { item = next; T.saveOn(day, list().map((x, i) => (i === at ? next : x))); };
    const change = (key) => (v) => { put({ ...item, [key]: v }); facts.replaceChildren(factIcons(...burnFacts([item]))); };
    const near = (way) => list()[at + way] && isAround(list()[at + way]) === isAround(item);
    const shift = (way) => { const next = [...list()]; if (!near(way)) return; [next[at], next[at + way]] = [next[at + way], next[at]]; at += way; T.saveOn(day, next); redraw(); };
    const paces = CARDIO_BY_ID[item.id]?.paces;
    const isTime = EXERCISE[item.id]?.mode === 'time';
    return [
      stage(item), facts,
      button('Choose another exercise', () => {
        const part = item.part || (item.mins ? (CARDIO_BY_ID[item.id].calm ? 'yoga' : 'cardio') : EXERCISE[item.id].parts[0]);
        const gear = item.gear || [...new Set([...p.move.styles.filter((s) => GEAR[s]), EXERCISE[item.id]?.equip])];
        close();
        openSwap({ item, part, gear, taken: list().map((x) => x.id), pick: (x) => put({ ...x, part, block: item.block, ...(item.gear && { gear }) }), drop: () => T.saveOn(day, list().filter((_, i) => i !== at)) });
      }, { icon: 'swap', kind: 'primary wide tall' }),
      item.mins ? [stepper(item.mins, change('mins'), { min: 5, max: 180, step: 5, unit: 'min', label: 'Minutes' }), paces && segment(Object.keys(paces).map((k) => [k, PACES[k]]), paceOf(item.id, item.pace) || Object.keys(paces).find((k) => paces[k][0] === CARDIO_BY_ID[item.id].met), (k) => { put({ ...item, pace: k }); redraw(); }, 'How hard')]
        : h('div', { class: 'halves-row' }, field('Sets', stepper(item.sets, change('sets'), { min: 1, max: 8, label: 'Sets' })), field(isTime ? 'Seconds' : 'Repeats', stepper(item.amount, change('amount'), { min: 1, max: 180, step: isTime ? 5 : 1, label: isTime ? 'Seconds' : 'Repeats' })),
          !EXERCISE[item.id].group && field('Rest after a set', stepper(Math.round(restOf(item) / 5) * 5, change('rest'), { min: 15, max: 180, step: 5, unit: 'sec', label: 'Seconds of rest' }))),
      thing(item).steps && steps(thing(item).steps),
      h('div', { class: 'row pair' }, button('Move up', () => shift(-1), { icon: 'up', disabled: !near(-1) }), button('Move down', () => shift(1), { icon: 'down', disabled: !near(1) })),
      h('div', { class: 'row pair' }, button('Take it away', () => { T.saveOn(day, list().filter((_, i) => i !== at)); close(); }, { icon: 'trash', kind: 'danger' }), !item.mins && button('Never show this', () => { T.saveProfile({ move: { ...p.move, skip: [...p.move.skip, item.id] } }); T.saveOn(day, list().filter((_, i) => i !== at)); close(); }, { kind: 'danger', icon: 'no' })),
    ];
  }, { full: true });
}

// All exercises for one kind of equipment, by body part, with the calories for some minutes. Each body part opens with a press.
function library(pick, short) { // `short`: only the names, to add what was done
  const p = T.profile();
  let gear = p.move.styles.find((s) => GEAR[s]) || 'none';
  let mins = 30;
  const calOf = (id) => `${nice(kcalIn(id, mins, T.weightNow()))} cal`;
  return (redraw) => {
    const tiles = (list) => h('div', { class: 'tiles many' }, list.map((e) => h('button', { type: 'button', class: 'tile', onclick: () => pick(e) }, picture({ id: e.id }), h('b', {}, joined(e.name)), !short && h('small', { 'data-burn': e.id }, calOf(e.id)))));
    const part = (id, { name, anim }, list) => fold(`lib:${id}`, { art: h('span', { class: 'shot' }, figure(anim, { still: true, label: '' })), title: name, small: `${list.length} exercises`, class: 'lib' }, () => {
      const [own, free] = [list.filter((e) => e.group || e.equip === gear), list.filter((e) => !e.group && e.equip !== gear)];
      return [tiles(own), free.length > 0 && [h('h3', {}, 'Without equipment'), tiles(free)]];
    });
    const box = h('div', { class: 'stack' }, gear === 'cardio' ? tiles(cardioFor(p.move)) : (gear === 'calm' ? Object.entries(CALM).map(([id, look]) => part(id, look, CALM_MOVES.filter((e) => e.group === id)))
      : [...Object.entries(PARTS), ['hiit', KINDS.hiit]].map(([id, look]) => part(id, look, allFor(id, [gear])))));
    return [h('div', { class: 'chips' }, [...Object.entries(GEAR), ['cardio', 'Cardio'], ['calm', 'Yoga and stretching']].map(([id, name]) => chip(name, gear === id, () => { gear = id; redraw(); }))),
      !short && h('div', { class: 'card hard' }, stepper(mins, (v) => { mins = v; box.querySelectorAll('[data-burn]').forEach((n) => { n.textContent = calOf(n.dataset.burn); }); }, { min: 5, max: 120, step: 5, label: 'Minutes', text: (v) => `Calories in ${v} min` })), box];
  };
}

function addTo(day) {
  const { level } = T.profile().move;
  const build = library((e) => openExercise(e, (close) => h('div', { class: 'foot' }, button('Add to my workout', () => { const now = T.planOn(day).list; if (now.some((x) => x.id === e.id)) { toast('It is already there'); return; } const end = now.filter((x) => x.part === 'cooldown'); const before = now.filter((x) => x.part !== 'cooldown'); // the cool-down stays last
    T.saveOn(day, [...before, { ...planItem(e.id, level), part: e.steps ? e.parts[0] : e.calm ? 'yoga' : 'cardio', block: Math.max(-1, ...before.map((x) => x.block ?? -1)) + 1 }, ...end]); close(); box.close(); }, { kind: 'primary wide tall', icon: 'plus' }))));
  const box = sheet('Add exercise', ({ redraw }) => build(redraw), { full: true });
}

// Takes the workout of one day away. When it repeats, the person says if only this day or all of them.
function openDrop(day) {
  const { own, until } = T.planOn(day);
  const long = dateText(day, { weekday: 'long' });
  if (own === 'week') { ask(`Take this workout away from every ${long}?`, 'Yes, take it away', () => T.removeOwn(day)); return; }
  if (until <= day) { ask(`Take away the workout of ${long}?`, 'Yes, take it away', () => T.removeOwn(day)); return; }
  sheet('Take this workout away?', ({ close }) => [h('p', { class: 'muted' }, `It comes every ${long} until ${dateText(until)}.`), h('div', { class: 'row pair' }, [['Only this day', false], ['All weeks', true]].map(([text, all]) => button(text, () => { T.removeOwn(day, all); close(); }, { icon: 'trash', kind: 'danger' })))]);
}

// Small moves for a break at work. The app only shows them: every card moves by itself and says how.
export function openBreak() {
  const moves = breakMoves(T.profile());
  sheet(`${breakMinutes(moves)} ${breakName(T.profile())}`, () => h('div', { class: 'breaks' }, moves.map((m) => h('section', { class: 'card break' }, h('span', { class: 'break-look' }, figure(m.anim, { label: m.name })), h('b', {}, m.name), h('span', { class: 'many' }, m.many), h('p', {}, m.how)))), { full: true, hint: 'Small moves. Nobody will notice.' });
}
export function breakRow() {
  const p = T.profile();
  const moves = breakMoves(p);
  return moves.length ? linkRow('timer', 'c-cor', `${breakMinutes(moves)} ${breakName(p)}`, 'Small moves, no equipment', openBreak) : null;
}

// The same workout was done a few times: a little more is offered. The person picks, and it counts for the coming days with this workout.
function harderCard(day, list) {
  const p = T.profile();
  const today = S.today();
  const key = workoutKey(list);
  const times = timesDone(list, S.list('workout'));
  const from = dayDone(today) ? addDays(today, 1) : today; // what is done today stays as it was
  const days = S.list('dayplan').filter((r) => r.day >= from && workoutKey(r.data.list) === key);
  const weekly = S.list('weekly').filter((r) => workoutKey(r.data.list) === key);
  const ways = day >= today && times >= OFTEN + (p.move.asked?.[key] || 0) && (days.length || weekly.length) ? waysHarder(list, p.conditions) : [];
  if (!ways.length) return null;
  const now = minutesOf(list);
  const main = mainOf(list);
  const use = (way) => S.together(() => {
    const next = (old) => (waysHarder(old, p.conditions).find((w) => w.id === way.id) || way).list; // every day keeps its own warm-up
    days.forEach((r) => S.put('dayplan', { ...r.data, list: next(r.data.list) }, { id: r.id, day: r.day }));
    weekly.forEach((r) => S.put('weekly', { ...r.data, list: next(r.data.list) }, { id: r.id, day: r.day }));
  });
  const later = () => T.saveProfile({ move: { ...p.move, asked: { [key]: times } } });
  return h('section', { class: 'card harder' }, h('div', { class: 'row' }, pic('💪', 'l'), h('div', { class: 'grow' }, h('h2', {}, `You did this ${times} times!`), h('small', {}, 'Do you want a little more?'))),
    h('div', { class: 'pair harder-ways' }, ways.map((w) => button(w.text, () => use(w), { icon: w.icon, kind: 'primary', 'aria-label': `${w.text}, ${minutesOf(w.list)} minutes` }))),
    h('p', { class: 'center muted small' }, `${main.some((i) => i.sets) ? 'In each exercise. ' : ''}Now ${now} min, then ${ways.map((w) => minutesOf(w.list)).filter((m, i, all) => all.indexOf(m) === i).join(' or ')} min.`),
    button('Not now', later, { kind: 'text' }));
}

const open = (tab) => { T.ui.moveTab = tab; T.ui.draw(); scrollTo(0, 0); };

function dayTab() {
  const p = T.profile();
  const today = S.today();
  const away = T.ui.moveWeek || 0;
  const index = T.ui.moveDay ?? T.weekday();
  const dates = T.weekDays(addDays(today, away * 7));
  const day = dates[index];
  const plans = dates.map(T.planOn);
  const { list } = plans[index];
  const shift = (n) => { T.ui.moveWeek = away + n; T.ui.draw(); };
  const isPast = day < today;
  const myself = (label, kind) => button(label, () => openBuilder(day), { icon: 'plus', kind });
  const main = mainOf(list);
  // The warm-up and the cool-down. An old workout without them can get them here.
  const around = (kind) => aroundCard(kind, list.filter((i) => i.part === kind), locked ? {} : { open: (i) => editItem(day, list.indexOf(list.filter((x) => x.part === kind)[i])), drop: () => T.saveOn(day, list.filter((i) => i.part !== kind)), add: () => T.saveOn(day, withAround(list, p, [kind])), head: false });
  const isToday = day === today;
  const canMark = day <= today; // done or skipped: today and every day before it
  const locked = isPast && plans[index].own !== 'day'; // a workout of every week is not changed from a past day
  const now = moveState(day);
  const did = now.done.length > 0;
  const closed = !now.open.length;

  const week = h('div', { class: 'card week' }, weekNav(weekText(dates), { act: () => shift(-1), off: away <= -8 }, { act: () => shift(1), off: away >= 12 }),
    dayRow(dates.map((date, i) => { const did = T.workouts(date).some((r) => !r.data.pause); const free = !plans[i].list.length; return { top: DAYS[i], main: did ? icon('check') : String(Number(date.slice(8))), on: i === index, now: date === today, dot: !free && !did, label: `${dateText(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${did ? 'done' : T.isSkipped('workout', date) ? 'skipped' : free ? 'rest day' : 'workout'}`, onclick: () => { T.ui.moveDay = i; T.ui.draw(); } }; })));

  // The minutes and calories count only the parts that are done.
  const fact = (sign, n, all, unit) => h('div', {}, icon(sign, 'fill'), h('span', {}, canMark ? count(`hero-${sign}`, n) : h('strong', {}, nice(all)), h('small', {}, !canMark ? unit : n > all ? `${unit}, ${nice(all)} planned` : `of ${nice(all)} ${unit}`)));
  const hero = list.length ? h('section', { class: 'card move-hero' }, picture(main[0] || list[0], false), h('b', { class: 'title' }, titleOf(list)),
    h('div', { class: 'hero-count' }, fact('timer', now.didMins, now.mins, 'min'), fact('fire', now.didKcal, now.kcal, 'cal'), canMark && bar('hero-done', now.mins ? Math.min(1, now.didMins / now.mins) : 0, 'big')),
    canMark && (closed ? h('div', { class: 'row between hero-end' }, h('span', { class: did ? 'ok' : 'skip-word' }, did && h('i', { class: 'okmark' }, icon('check')), `${did ? 'Done' : 'Skipped'}${isToday ? ' today' : ''}`), button('Undo', () => openAll(day), { icon: 'undo', kind: 'small', 'aria-label': 'Open this workout again' }))
      : h('div', { class: 'row pair' }, button(did ? 'I did the rest' : 'I did all', () => setRest(day, 'done'), { kind: 'primary', icon: 'check' }), button(did ? 'Skip the rest' : 'Skip all', () => setRest(day, 'skipped'), { icon: 'skip' }))))
    : h('section', { class: 'card move-hero empty-hero' }, picture({ id: 'dance' }, false), h('b', { class: 'title' }, isPast ? 'No workout on this day' : 'No workout yet'), h('div', { class: `row ${isPast ? '' : 'pair '}make-it` }, myself('Choose', isPast ? 'primary wide' : 'primary'), !isPast && askHelper(() => askWorkout(day), '', undefined, { 'aria-label': `Ask ${NAME} to make my workout` })));

  // Every part is one closed row with its picture, minutes and calories, and is done or skipped on its own.
  const partFold = (part) => {
    const box = fold(`part:${day}:${part.key}`, { art: h('span', { class: 'shot' }, picture(part.items[0])), title: part.name, small: part.state === 'skipped' ? 'Skipped' : `${part.did.mins}${part.real && part.did.mins < part.mins ? ` of ${part.mins}` : ''} min, ${nice(part.did.kcal)} cal`, class: `part-fold ${part.state}`, right: part.state === 'done' && h('span', { class: 'okmark', title: 'Done' }, icon('check')) },
      () => (part.real ? lines(part.did.items) : ['warmup', 'cooldown'].includes(part.kind) ? around(part.kind) : lines(part.items, !locked && ((n) => editItem(day, list.indexOf(part.items[n]))))));
    const set = (state) => () => setPart(day, part.key, state);
    if (canMark) box.children[0].after(h('div', { class: 'part-acts' }, part.state === 'open' ? [button('Done', set('done'), { icon: 'check', kind: 'small yes', 'aria-label': `${part.name} is done` }), button('Skip', set('skipped'), { icon: 'skip', kind: 'small', 'aria-label': `Skip ${part.name}` }), button('I did it differently', () => openDid(day, part.key, library), { icon: 'edit', kind: 'small other', 'aria-label': `I did ${part.name} differently` })]
      : [part.state === 'done' && button('Change', () => openDid(day, part.key, library), { icon: 'edit', kind: 'small', 'aria-label': `Change what I did in ${part.name}` }), button('Undo', set('open'), { icon: 'undo', kind: 'small text', 'aria-label': `${part.name} is open again` })]));
    return box;
  };
  const lacks = (kind) => !locked && main.length > 0 && !list.some((i) => i.part === kind);
  return page(band('Exercise', null, { small: dateText(day, { weekday: 'long', day: 'numeric', month: 'long' }) }), h('div', { class: 'side-main move-page' },
    h('div', { class: 'stack side' }, week,
      list.length > 0 && h('div', { class: 'stack tools-below' }, !isPast && askHelper(() => askWorkout(day), 'wide', `Ask ${NAME} for a new one`), myself('Make a new one', 'wide'))),
    h('div', { class: 'stack main' },
      tools(['🗓️', 'My week plan', 'c-lav', () => open('week')], ['📅', 'My month plan', 'c-pnk', () => { T.ui.moveMonth = 0; open('month'); }], ['📚', 'All exercises', 'c-yel', () => open('all')], ['💪', 'My strength', 'c-cor', () => open('strength')], list.length > 0 && ['🔁', 'Copy to other days', 'c-mint', () => openRepeat(list, isPast ? today : day)], ['🏃', 'I did something else', 'c-sky', () => openCardio(isPast ? day : today)], ['⭐', 'What I have done', 'c-cor', () => open('log')]),
      hero,
      isToday && fastCard(day),
      list.some((i) => !canDo(thing(i), p.conditions)) && h('p', { class: 'note warn' }, 'Some of these may not suit your health answers. Change them, or ask your doctor first.'),
      main.length > 0 && !isPast && harderCard(day, list),
      list.length > 0 && h('div', { class: 'folds' }, now.parts.map(partFold)),
      list.length > 0 && !locked && h('div', { class: 'small-acts' }, lacks('warmup') && around('warmup'), lacks('cooldown') && around('cooldown'), button('Add exercise', () => addTo(day), { icon: 'plus', kind: 'small' }), button('Remove this workout', () => openDrop(day), { icon: 'trash', kind: 'small danger' })),
      isToday && breakRow())));
}

function logTab() {
  const list = S.list('workout').reverse().slice(0, 60);
  const minutes = T.weekDays().flatMap((d) => T.workouts(d)).reduce((sum, r) => sum + r.data.mins, 0);
  const row = (r) => h('li', {}, r.data.items?.length ? h('span', { class: 'shot' }, picture(r.data.items[0])) : h('span', { class: 'shot' }, pic(r.data.icon)), h('span', { class: 'grow' }, h('b', {}, r.data.name), h('small', {}, `${dateText(r.day, { weekday: 'short', day: 'numeric', month: 'short' })}, ${r.data.mins} min, ${nice(r.data.kcal)} cal`)), iconButton('trash', `Delete ${r.data.name}`, () => ask(`Delete ${r.data.name} from ${dateText(r.day)}?`, 'Yes, delete it', () => S.remove(r.id)), { class: 'bad' }));
  return page(band('What I have done', null, { back: () => open(null) }), h('div', { class: 'side-main' },
    h('div', { class: 'stack' }, h('section', { class: 'card planned' }, h('div', { class: 'row between' }, h('div', { class: 'grow' }, h('small', {}, 'This week'), h('div', {}, count('move-week', minutes), h('span', {}, ' of 150 min'))), pic('🏃')), bar('move-week-bar', minutes / 150, 'big')),
      button('Add other exercise', () => openCardio(S.today()), { icon: 'plus', kind: 'primary wide tall' })),
    list.length ? h('ul', { class: 'list card done-list' }, list.map(row)) : h('p', { class: 'muted empty' }, 'Your workouts will show here.')));
}

let allBuild = null;
export function movePage() {
  if (T.ui.moveTab !== 'all') allBuild = null;
  if (T.ui.moveTab === 'log') return logTab();
  if (T.ui.moveTab === 'strength') return strengthPage(() => open(null));
  if (['week', 'month'].includes(T.ui.moveTab)) return movePlanTab(() => open(null));
  if (T.ui.moveTab !== 'all') return dayTab();
  allBuild ||= library((e) => openExercise(e));
  return page(band('All exercises', null, { back: () => open(null) }), allBuild(T.ui.draw));
}

// Make my workout: first the time, then what to do in every 30 minutes, then the exercises with their calories.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, sheet, chip, segment, nice, qtyText, stepBar, tickBox, days as dayRow, ring, lastSheet, calm, joined, ask, dateText } from './ui.js';
import { addDays } from './cycle.js';
import { TIMES, PART_MINUTES, KINDS, PARTS, CALM, AROUND, AROUND_MINUTES, GEAR, GEAR_LOOK, DAYS, CARDIO_BY_ID, EXERCISE, canDo, choicesFor, calmChoices, suggestCalm, suggestFor, fillPart, restFor, aroundFor, mainOf, cardioList, kcalFor, PACES, paceOf } from './exercises.js';
import { figure } from './figure.js';
import { lines, picture, nameOf, setsText, kcalAll, minsAll, openSwap, pacesFor, factIcons } from './swap.js';

export const blockName = (kind) => (KINDS[kind] || PARTS[kind] || CALM[kind] || AROUND[kind] || { name: 'Workout' }).name;
// The name of a workout from its parts, like "Legs and cardio"
export const titleOf = (list) => {
  const parts = [...new Set(mainOf(list).map((i) => i.part).filter(Boolean).map(blockName))].map((n, i) => (i && n !== 'HIIT' ? n.toLowerCase() : n));
  return !parts.length ? 'My workout' : parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
};
const isMoving = (kind) => ['cardio', 'yoga'].includes(kind);
// What the exercises of a part are for: a body part, cardio, HIIT, or one of the slow kinds behind the yoga tile.
const aim = (b) => (b.kind === 'weights' ? b.part : b.slow || b.kind);
const ready = (b) => !!b.kind && (b.kind === 'hiit' || !!(b.kind === 'weights' ? b.part : b.id || b.slow));
const hours = (m) => (m < 60 ? [String(m), 'min'] : [qtyText(m / 60), m > 60 ? 'hours' : 'hour']);

export const REPEAT = [[1, 'Only once'], [2, '2 weeks'], [4, '4 weeks'], [8, '8 weeks'], [0, 'Every week']];
// Which days, and for how many weeks
export const whichDays = (days, change, least = 1) => h('section', { class: 'stack' }, h('h2', {}, 'On which days?'), dayRow(DAYS.map((d, i) => ({ top: d, on: days.includes(i), onclick: () => { if (!days.includes(i)) days.push(i); else if (days.length > least) days.splice(days.indexOf(i), 1); change(); } })), true));
export const howLong = (weeks, change) => h('section', { class: 'stack' }, h('h2', {}, 'For how long?'), h('div', { class: 'chips grid3' }, REPEAT.map(([w, text]) => chip(text, weeks === w, () => change(w)))));

// The parts of a workout next to each other, all with the same share of the width. A part with only one exercise gets a row of its own above them.
export function partsGrid(parts) {
  const solo = (p) => p.items.length === 1;
  const share = (list) => (list.length === 3 ? 4 : list.length === 1 ? 12 : 6);
  const [ones, many] = [parts.filter(solo), parts.filter((p) => !solo(p))];
  const third = (p) => [ones, many].some((list) => list.length === 3 && list[2] === p); // where only two fit side by side, it takes the whole row
  return h('div', { class: 'parts-box' }, h('div', { class: 'parts' }, parts.map((p) => h('section', { class: `part ${solo(p) ? 'solo' : ''} ${!solo(p) && many.length === 1 ? 'alone' : ''} ${third(p) ? 'third' : ''}`, style: `--share:${share(solo(p) ? ones : many)}` },
    partHead(p.name, p.items), lines(p.items, p.edit), p.end))));
}

// The warm-up or the cool-down of a workout, five moves of one minute. Every move opens, and the whole card can be taken away or put back.
export function aroundCard(kind, items, { open, drop, add, head = true }) {
  const { name } = AROUND[kind];
  if (!items.length) return add ? button(`Add ${name.toLowerCase()}`, add, { icon: 'plus', kind: 'wide' }) : null;
  return h('section', { class: 'card around', 'data-around': kind }, head && partHead(name, items),
    h('div', { class: 'tiles around-moves', style: '--n:3;--wide:5' }, items.map((item, i) => h(open ? 'button' : 'div', { ...(open && { type: 'button', onclick: () => open(i), 'aria-label': `${nameOf(item)}, ${setsText(item)}` }), class: 'tile' }, picture(item), h('b', {}, joined(nameOf(item))), h('small', {}, setsText(item))))),
    drop && button('Take it away', drop, { icon: 'trash', kind: 'small', 'aria-label': `Take the ${name.toLowerCase()} away` }));
}
// The same in one row, for a page with many days. It opens the moves.
export const aroundRow = (kind, items, change, drop) => h('button', { type: 'button', class: 'card around-row', onclick: () => sheet(AROUND[kind].name, ({ close, redraw }) => [
  aroundCard(kind, items(), { head: false, open: (i) => change(i, items(), redraw), drop: () => { close(); drop(); } })]) },
partHead(AROUND[kind].name, items()), h('span', { class: 'row' }, items().map((item) => h('span', { class: 'shot' }, picture(item))), h('i', { class: 'go' }, icon('right'))));
// Says how the minutes add up, like "5 min warm-up + 30 min workout + 5 min cool-down"
export const minutesText = (warm, main, cool) => [[warm, 'warm-up'], [main, 'workout'], [cool, 'cool-down']].filter(([m]) => m).map(([m, name], i) => h('span', {}, `${i ? '+ ' : ''}${m} min ${name}`));

const shown = (day) => { T.ui.go('move'); T.ui.moveDay = T.weekday(day); T.ui.moveWeek = Math.round((new Date(`${T.weekDays(day)[0]}T12:00:00`) - new Date(`${T.weekDays()[0]}T12:00:00`)) / 604800000); T.ui.draw(); };
const dayName = (day) => (day === S.today() ? 'Today' : day === addDays(S.today(), 1) ? 'Tomorrow' : day === addDays(S.today(), -1) ? 'Yesterday' : dateText(day, { weekday: 'long' }));

// Puts a workout on other days: which days, and for how many weeks.
export function openRepeat(items, date, after) {
  const days = [T.weekday(date)];
  let weeks = 4;
  sheet('Repeat this workout', ({ close, redraw }) => [whichDays(days, redraw), howLong(weeks, (w) => { weeks = w; redraw(); }),
    h('div', { class: 'foot' }, button('Save', () => { close(); after?.(); T.saveOwn(structuredClone(items), days, weeks, date); shown(date); }, { kind: 'primary wide tall', icon: 'save' }))], { hint: titleOf(items) });
}

// The three things to do with a finished workout. The app only shows it, nothing starts here.
export function saveChoices(items, date, close, before) {
  const next = addDays(date, 1);
  const put = (day) => { close(); before?.(); T.saveOwn(items, [T.weekday(day)], 1, day); shown(day); };
  return [button('Save', () => put(date), { icon: 'save', kind: 'primary wide tall', 'aria-label': `Save for ${dayName(date)}` }),
    h('div', { class: 'row pair' }, button('For the next day', () => (T.planOn(next).list.length ? ask(`${dayName(next)} already has a workout. Put this one there?`, 'Yes, put it there', () => put(next)) : put(next)), { icon: 'calendar' }),
      button('Repeat this workout', () => openRepeat(items, date, () => { close(); before?.(); }), { icon: 'repeat' }))];
}

export function openBuilder(date) {
  const p = T.profile();
  const { conditions } = p;
  let minutes = 0;
  let blocks = [];
  let gear = p.move.styles.filter((s) => GEAR[s]);
  let at = 0; // 0 time, then one screen for each 30 minutes, then the equipment, then the whole workout
  let back = null; // set while one part is changed from the last screen
  const around = { key: null, off: {} }; // the warm-up and the cool-down

  const kinds = Object.keys(KINDS).filter((k) => canDo(KINDS[k], conditions));
  const slowKinds = Object.keys(CALM).filter((g) => calmChoices(g, conditions).filter((e) => !(p.move.skip || []).includes(e.id)).length >= 4);
  const needsGear = () => blocks.some((b) => b.kind && !isMoving(b.kind));
  const last = () => blocks.length + (needsGear() ? 2 : 1);
  const others = (block) => blocks.filter((b) => b !== block).flatMap((b) => b.items || []).map((i) => i.id);
  // The person in a picked tile starts to move
  const tile = (name, look, on, onclick, { small, disabled } = {}) => h('button', { type: 'button', class: `tile ${on ? 'on' : ''}`, 'aria-pressed': String(on), disabled, onclick }, look(on), h('b', {}, joined(name)), small && h('small', {}, small), tickBox());
  const pose = (anim, label) => (on) => figure(anim, { still: !on, label });

  // Yoga poses, stretches, Pilates or balance for this part. They stay the same, so the calories on the tile are the right ones.
  const idea = (b, slow) => { b.ideas ||= {}; b.ideas[slow] ||= fillPart(suggestCalm(slow, PART_MINUTES, p.move, conditions, others(b)), PART_MINUTES, 'calm'); return b.ideas[slow]; };

  // The first idea for one part. It stays until its answers or the equipment change.
  const prepare = (b) => {
    const key = JSON.stringify([aim(b), b.id, !isMoving(b.kind) && gear]);
    if (b.key === key) return;
    b.key = key;
    b.items = [];
    if (b.id) b.items = [{ id: b.id, mins: PART_MINUTES, pace: b.pace }];
    else if (b.slow) b.items = [...idea(b, b.slow)];
    else b.items = fillPart(suggestFor(aim(b), gear, PART_MINUTES, { ...p.move, rests: restFor(p.goal) }, conditions, others(b)), PART_MINUTES, b.kind === 'hiit' ? 'hiit' : restFor(p.goal), p.move.level);
  };

  let step = () => {};
  sheet('Make my workout', ({ close, redraw, head }) => {
    const go = (n) => { at = n; redraw(); lastSheet()?.scrollTo(0, 0); };
    step = go;
    const foot = (next, off, { above, text = 'Next' } = {}) => h('div', { class: 'foot stack' }, above, button(text, next, { kind: 'primary wide tall', after: 'next', disabled: off }));
    const dots = stepBar(at + 1, (blocks.length || 1) + (needsGear() || blocks.some((b) => !b.kind) ? 3 : 2));

    if (at === 0) {
      head('How much time?');
      const pick = (t) => { minutes = t; blocks = Array.from({ length: t / PART_MINUTES }, (_, i) => blocks[i] || {}); redraw(); };
      return [dots,
        h('div', { class: 'tiles times', style: '--n:2' }, TIMES.map((t) => h('button', { type: 'button', class: `tile ${minutes === t ? 'on' : ''}`, 'aria-pressed': String(minutes === t), onclick: () => pick(t) },
          ring(`time-${t}`, t / TIMES.at(-1), { size: 120, wide: 13, label: hours(t).join(' '), inside: [h('strong', {}, hours(t)[0]), h('span', {}, hours(t)[1])] }), tickBox()))),
        h('p', { class: 'center muted' }, `A warm-up and a cool-down of ${AROUND_MINUTES} minutes each come on top.`),
        p.move.level === 1 && minutes > 60 && h('p', { class: 'note' }, 'New to exercise? 30 or 60 minutes is enough to start.'),
        foot(() => go(1), !minutes)];
    }

    if (at <= blocks.length) {
      const b = blocks[at - 1];
      head(blocks.length === 1 ? 'Your 30 minutes' : at === 1 ? 'First 30 minutes' : at === blocks.length ? 'Last 30 minutes' : 'Next 30 minutes', 'What do you want to do?');
      const hiitUsed = blocks.some((x) => x !== b && x.kind === 'hiit');
      const setKind = (k) => { if (b.kind !== k) Object.assign(b, { kind: k, part: null, id: null, slow: null, pace: 'mid' }); redraw(); lastSheet()?.querySelector('.then')?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); };
      // How hard it is stays in sight below the list, with its calories.
      const calmly = () => { prepare(b); return h('div', { class: 'card hard' }, h('div', { class: 'row between', role: 'status' }, h('b', {}, CALM[b.slow].tile), h('b', { class: 'num' }, `${nice(kcalAll(b.items))} cal`)), h('small', { class: 'center' }, `${b.items.length} moves, one by one`)); };
      const hard = (x) => { const paces = pacesFor(x.id); const pace = paceOf(x.id, x.pace); return h('div', { class: 'card hard' }, h('div', { class: 'row between', role: 'status' }, h('b', {}, CARDIO_BY_ID[x.id].name), h('b', { class: 'num' }, `${nice(kcalAll([x]))} cal`)),
        paces.length > 1 && [segment(paces.map((k) => [k, PACES[k]]), pace, (k) => { b.pace = k; redraw(); }, 'How hard'), h('small', { class: 'center' }, CARDIO_BY_ID[x.id].paces[pace][1])]); };
      const next = () => { if (back) { back = null; go(last()); } else go(at + 1); };
      return [dots,
        blocks.length > 1 && h('ol', { class: 'slots' }, blocks.map((x, i) => h('li', { class: i === at - 1 ? 'on' : ready(x) ? 'full' : '' }, h('small', {}, `${i * PART_MINUTES} to ${(i + 1) * PART_MINUTES}`), h('b', {}, ready(x) ? (x.id ? CARDIO_BY_ID[x.id].name : blockName(aim(x))) : i === at - 1 ? 'Now' : '')))),
        h('div', { class: 'tiles big', style: '--n:2' }, kinds.map((k) => tile(KINDS[k].tile || KINDS[k].name, pose(KINDS[k].anim, KINDS[k].name), b.kind === k, () => setKind(k), k === 'hiit' && hiitUsed ? { small: '30 minutes a day is enough', disabled: true } : {}))),
        b.kind === 'weights' && h('section', { class: 'then stack' }, h('h2', {}, 'Which body part?'), h('div', { class: 'tiles' }, Object.entries(PARTS).map(([k, part]) => tile(part.name, pose(part.anim, part.name), b.part === k, () => { b.part = k; redraw(); })))),
        isMoving(b.kind) && h('section', { class: 'then stack' }, h('h2', {}, b.kind === 'yoga' ? 'Which one?' : 'Which cardio?'),
          h('div', { class: 'tiles' }, b.kind === 'yoga' && slowKinds.map((g) => tile(CALM[g].tile, pose(CALM[g].anim, CALM[g].tile), b.slow === g, () => { b.slow = g; b.id = null; redraw(); }, { small: `${nice(kcalAll(idea(b, g)))} cal` })),
            cardioList(b.kind, p.move, conditions).filter((c) => !(c.id === 'yoga' && slowKinds.includes('poses')) && !(c.id === 'stretch' && slowKinds.includes('stretches'))).map((c) => tile(c.name, (on) => picture(c, !on), b.id === c.id, () => { b.id = c.id; b.slow = null; b.pace = 'mid'; redraw(); }, { small: `${nice(kcalFor({ id: c.id, mins: PART_MINUTES, pace: b.id === c.id ? b.pace : 'mid' }, T.weightNow()))} cal` })))),
        foot(next, !ready(b), { text: back ? 'Done' : 'Next', above: b.id ? hard({ id: b.id, mins: PART_MINUTES, pace: b.pace }) : b.slow && calmly() })];
    }

    if (at < last()) {
      head('What do you have today?', 'Tap one or more');
      const empty = blocks.filter((b) => !isMoving(b.kind) && gear.length && !choicesFor(aim(b), gear, conditions).length).map((b) => blockName(aim(b)));
      return [dots,
        h('div', { class: 'tiles big', style: '--n:2' }, Object.entries(GEAR).map(([g, name]) => tile(name, pose(GEAR_LOOK[g], name), gear.includes(g), () => { gear = gear.includes(g) ? gear.filter((x) => x !== g) : [...gear, g]; redraw(); }))),
        foot(() => go(at + 1), !gear.length || empty.length > 0, { text: 'See my workout', above: empty.length > 0 && h('p', { class: 'note warn', role: 'status' }, `There is nothing for ${empty.join(' and ').toLowerCase()} with this. Tap one more.`) })];
    }

    // The whole workout: every part with its exercises, time and calories.
    blocks.forEach(prepare);
    const main = blocks.flatMap((b, n) => b.items.map((i) => ({ ...i, part: aim(b), block: n, ...(!isMoving(b.kind) && { gear }) })));
    const key = JSON.stringify(main.map((i) => [i.part, EXERCISE[i.id]?.group === 'stretches' && i.id]));
    if (around.key !== key) { around.key = key; Object.keys(AROUND).forEach((k) => { around[k] = aroundFor(k, main, conditions, p.move.skip); }); }
    const has = (k) => (around.off[k] ? [] : around[k]);
    const items = [...has('warmup'), ...main, ...has('cooldown')];
    const aroundOf = (k) => aroundCard(k, has(k), { add: () => { around.off[k] = false; redraw(); }, drop: () => { around.off[k] = true; redraw(); },
      open: (i) => openSwap({ item: around[k][i], part: k, taken: items.map((x) => x.id), pick: (x) => { around[k] = around[k].map((y, n) => (n === i ? { ...x, part: k, block: y.block } : y)); redraw(); }, drop: around[k].length > 1 && (() => { around[k] = around[k].filter((_, n) => n !== i); redraw(); }) }) });
    const minutesOfMain = blocks.reduce((sum, b) => sum + minsAll(b.items), 0);
    const total = minutesOfMain + minsAll(has('warmup')) + minsAll(has('cooldown'));
    const gearSaved = () => T.saveProfile({ move: { ...T.profile().move, ...(needsGear() && { styles: [...gear] }) } });
    const part = (b, n) => {
      const free = PART_MINUTES - minsAll(b.items);
      const more = !b.id && free >= 3;
      const put = (list) => { b.items = list; redraw(); };
      const swap = (i) => openSwap({ item: b.items[i], part: aim(b), gear, taken: [...others(b), ...b.items.map((x) => x.id)], pick: (x) => put(b.items.map((y, k) => (k === i ? x : y))), drop: b.items.length > 1 && (() => put(b.items.filter((_, k) => k !== i))) });
      return { name: blockName(aim(b)), items: b.items, edit: swap,
        end: h('div', { class: 'row pair part-end' }, more && button(`Add ${free} min`, () => openSwap({ part: aim(b), gear, mins: Math.min(free, 8), taken: [...others(b), ...b.items.map((x) => x.id)], pick: (x) => put([...b.items, x]) }), { icon: 'plus', 'aria-label': 'Add exercise' }),
          button(b.kind === 'weights' ? 'Change body part' : 'Change this part', () => { back = true; go(n + 1); }, { icon: 'edit' })) };
    };
    head('My workout', titleOf(items));
    return [dots,
      factIcons(['timer', total, 'min'], ['fire', nice(kcalAll(items)), 'cal'], ['move', main.length, main.length === 1 ? 'exercise' : 'exercises']),
      total > minutesOfMain && h('p', { class: 'minutes muted' }, minutesText(minsAll(has('warmup')), minutesOfMain, minsAll(has('cooldown')))),
      aroundOf('warmup'), partsGrid(blocks.map(part)), aroundOf('cooldown'),
      T.planOn(date).list.length > 0 && h('p', { class: 'note' }, `Save takes the place of your workout on ${dateText(date, { weekday: 'long' })}.`),
      h('p', { class: 'note' }, 'Start slowly. Stop if you feel pain or dizzy.'),
      h('div', { class: 'foot stack save-foot' }, saveChoices(items, date, close, gearSaved))];
  }, { full: true, back: () => { if (!at) return false; if (back) { back = null; step(last()); } else step(at - 1); return true; } });
}

// The name of a part with its time and calories
export const partHead = (name, items) => h('header', { class: 'part-head' }, h('h2', {}, name), h('small', {}, `${minsAll(items)} min, ${nice(kcalAll(items))} cal`));

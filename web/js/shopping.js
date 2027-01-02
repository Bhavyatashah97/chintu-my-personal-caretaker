// The shopping list: made from the planned food, with amounts. Tap what is in the bag, add own things, send it to the family.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, iconButton, segment, stepper, chip, pic, dateText, band, page, toast } from './ui.js';
import { PARTS } from './mealplan.js';
import { addDays } from './cycle.js';
import { SHOPS, shopFor, thingNames } from './shoplist.js';
import { rangeText } from './planner.js';
import { openShopCare, shopWhen } from './careacts.js';

const KEEP = 7; // days a tick stays, then the thing has to be bought again
const saved = () => ({ mode: 'meals', span: 3, people: 1, got: {}, off: {}, own: [], ...S.get('shopping') });
const save = (more) => S.put('shopping', { ...saved(), ...more }, { id: 'shopping', day: S.today() });
const isIn = (got, key) => !!got[key] && got[key] > addDays(S.today(), -KEEP);

// Food that is still to be eaten. What was eaten or skipped needs no shopping.
export function toCook(dates) {
  const foods = T.allFoods();
  return dates.map((day) => ({ day, items: Object.keys(PARTS).flatMap((slot) => { const meal = T.mealOn(slot, day); return meal.skipped ? [] : meal.left; }).filter((r) => foods[r.id]).map((r) => ({ food: foods[r.id], qty: r.qty })) }));
}

export function listText(shops, own, range) {
  const lines = shops.map(({ shop, items }) => `${SHOPS[shop][0]}\n${items.map((t) => `- ${t.name}${t.amount ? `: ${t.amount}` : ''}`).join('\n')}`);
  return [`Shopping list, ${range}`, ...lines, own.length && `${shops.length ? 'Also\n' : ''}${own.map((o) => `- ${o.name}${o.much ? `: ${o.much}` : ''}`).join('\n')}`].filter(Boolean).join('\n\n');
}
async function share(text) {
  try { if (navigator.share) { await navigator.share({ text }); return; } await navigator.clipboard.writeText(text); toast('Copied. Now paste it in a chat.'); } catch (e) { if (e.name !== 'AbortError') toast('This device could not share it'); }
}

export function shoppingPage(back, make) {
  const now = saved();
  const today = S.today();
  const dates = T.datesFrom(today, now.span);
  const days = toCook(dates);
  const planned = days.filter((d) => d.items.length).length;
  const mine = now.mode === 'own';
  const needed = shopFor(days, T.profile(), now.people);
  const wanted = mine ? [] : needed;
  const shops = wanted.map((s) => ({ ...s, items: s.items.filter((t) => !isIn(now.off, t.key)) })).filter((s) => s.items.length);
  const gone = wanted.flatMap((s) => s.items).filter((t) => isIn(now.off, t.key)).length;
  const range = rangeText(today, dates.at(-1));
  const total = shops.reduce((n, s) => n + s.items.length, 0) + now.own.length;
  const open = shops.map((s) => ({ ...s, items: s.items.filter((t) => !isIn(now.got, t.key)) })).filter((s) => s.items.length);
  const ownOpen = now.own.filter((o) => !isIn(now.got, `own:${o.id}`));
  const left = open.reduce((n, s) => n + s.items.length, 0) + ownOpen.length;
  // In an own list the person picks the things, and the app says how much the planned meals need. An amount written by hand stays.
  const need = new Map(needed.flatMap((s) => s.items).map((t) => [t.name.toLowerCase(), t]));
  const muchOf = (o) => o.much || (isIn(now.got, `own:${o.id}`) ? '' : need.get(o.name.toLowerCase())?.amount) || '';
  const flip = (key) => save({ got: { ...now.got, [key]: isIn(now.got, key) ? null : today } });

  const line = (key, name, amount, small, drop) => { const on = isIn(now.got, key); return h('li', { class: on ? 'got' : '' }, h('button', { type: 'button', class: 'buy', 'aria-pressed': String(on), onclick: () => flip(key) }, h('i', { class: 'buy-tick' }, icon('check')), h('span', { class: 'grow' }, h('b', {}, name), [small].flat().filter(Boolean).map((text) => h('small', {}, text))), amount && h('span', { class: 'buy-much' }, amount)), drop); };
  // "Mon 200 ml, Tue 300 ml", or one amount for every day when they are all the same
  const fresh = (t) => {
    if (!t.fresh) return null;
    const short = (day) => dateText(day, { weekday: 'short' });
    if (new Set(t.fresh.map(([, much]) => much)).size > 1) return `Buy fresh: ${t.fresh.map(([day, much]) => `${short(day)} ${much}`).join(', ')}`;
    return `Buy fresh: ${t.fresh[0][1]} ${t.fresh.length >= planned ? 'each day' : `on ${t.fresh.map(([day]) => short(day)).join(', ')}`}`;
  };
  // "Sat to Mon, Thu": three or more days after each other become one piece
  const runs = (on) => {
    const out = [];
    for (const day of on) { const last = out.at(-1); if (last && addDays(last.at(-1), 1) === day) last.push(day); else out.push([day]); }
    const short = (day) => dateText(day, { weekday: 'short' });
    return out.flatMap((r) => (r.length > 2 ? [`${short(r[0])} to ${short(r.at(-1))}`] : r.map(short))).join(', ');
  };
  // Which planned dishes it is for, and on which days: "Tofu salad (Mon, Thu)".
  const uses = (t) => {
    const all = Object.entries(t.dishes).map(([dish, on]) => { const when = on.length === now.span ? 'every day' : runs(on); return now.span === 1 ? dish : `${dish} (${when})`; });
    return `For ${all.slice(0, 3).join(', ')}${all.length > 3 ? ` and ${all.length - 3} more` : ''}`;
  };
  const card = ({ shop, items }) => h('section', { class: 'card shop' }, h('header', {}, pic(SHOPS[shop][1]), h('h2', {}, SHOPS[shop][0])), h('ul', {}, items.map((t) => line(t.key, t.name, t.amount, [uses(t), fresh(t)], iconButton('trash', `Take away ${t.name}`, () => save({ off: { ...now.off, [t.key]: today } }), { class: 'bad' })))));

  const input = h('input', { type: 'text', maxlength: '60', placeholder: 'Name', 'aria-label': 'Name', enterkeyhint: 'next', oninput: () => offer() });
  const much = h('input', { type: 'text', maxlength: '20', class: 'much', placeholder: 'Amount', 'aria-label': 'How much', enterkeyhint: 'done' });
  const ideas = h('div', { class: 'row wrap ideas' });
  const has = new Set(now.own.map((o) => o.name.toLowerCase()));
  const offer = () => {
    const low = input.value.trim().toLowerCase();
    const meals = mine ? [...need.values()].filter((t) => !low || t.name.toLowerCase().split(/[ (]+/).some((w) => w.startsWith(low))) : [];
    const names = [...meals.map((t) => [t.name, t.amount]), ...(meals.length && !low ? [] : thingNames(low, T.profile()).filter((name) => !need.has(name.toLowerCase())).map((name) => [name]))];
    ideas.replaceChildren(...names.filter(([name]) => !has.has(name.toLowerCase())).map(([name, amount]) => chip(amount ? `${name} · ${amount.split(',')[0]}` : name, false, () => put(name, much.value.trim()))));
  };
  const put = (name, amount) => save({ own: [...now.own, { id: S.newId().slice(0, 8), name, ...(amount && { much: amount }) }] });
  const add = (e) => { e.preventDefault(); const name = input.value.trim(); if (name) put(name, much.value.trim()); };
  offer();
  const own = h('section', { class: 'card shop' }, h('header', {}, pic('📝'), h('h2', {}, mine ? 'My list' : 'My own things')),
    now.own.length > 0 && h('ul', {}, now.own.map((o) => line(`own:${o.id}`, o.name, muchOf(o), need.has(o.name.toLowerCase()) && !o.much && uses(need.get(o.name.toLowerCase())), iconButton('trash', `Take away ${o.name}`, () => save({ own: now.own.filter((x) => x.id !== o.id) }), { class: 'bad' })))),
    h('form', { class: 'add-own', onsubmit: add }, input, much, h('button', { type: 'submit', class: 'btn small' }, icon('plus'), h('span', {}, 'Add'))), ideas);

  return page(band('Shopping list', planned ? range : null, { back }),
    h('section', { class: 'card shop-top' }, h('div', { class: 'shop-how' }, segment([['meals', 'From my meals'], ['own', 'I make it']], now.mode, (mode) => save({ mode }), 'Who makes the list')),
      segment([[1, 'Today'], [3, '3 days'], [7, '7 days']], now.span, (span) => save({ span }), 'For how long'),
      h('div', { class: 'row between' }, h('b', {}, 'How many people?'), stepper(now.people, (people) => save({ people }), { min: 1, max: 12, label: 'People' })),
      planned > 0 && planned < now.span && h('small', {}, `Food is planned for ${planned} of ${now.span} days`),
      h('div', {}, button(shopWhen() || 'Remind me to shop', () => openShopCare(), { icon: 'bell', small: true })),
      gone > 0 && h('div', {}, button(`Bring back ${gone} removed`, () => save({ off: {} }), { small: true })),
      total > 0 && h('div', { class: 'row between' }, h('b', { class: left ? '' : 'ok' }, left ? `${left} to buy` : 'You have everything'), button('Share', () => share(listText(open, ownOpen.map((o) => ({ ...o, much: muchOf(o) })), range)), { kind: 'primary', icon: 'send', disabled: !left }))),
    !mine && !planned && h('section', { class: 'card no-plan' }, pic('🛒', 'xxl'), h('b', { class: 'title' }, 'Plan your food first'), make(today)),
    h('div', { class: `shops ${mine ? 'one' : ''}` }, shops.map(card), own));
}

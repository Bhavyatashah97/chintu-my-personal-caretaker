// The shopping list: made from the planned food, with amounts. Tap what is in the bag, add own things, send it to the family.
import * as S from './store.js';
import * as T from './state.js';
import { h, icon, button, iconButton, segment, stepper, pic, dateText, band, page, toast } from './ui.js';
import { PARTS } from './mealplan.js';
import { addDays } from './cycle.js';
import { SHOPS, shopFor } from './shoplist.js';
import { rangeText } from './planner.js';

const KEEP = 7; // days a tick stays, then the thing has to be bought again
const saved = () => ({ span: 7, people: 1, got: {}, own: [], ...S.get('shopping') });
const save = (more) => S.put('shopping', { ...saved(), ...more }, { id: 'shopping', day: S.today() });
const isIn = (got, key) => !!got[key] && got[key] > addDays(S.today(), -KEEP);

// Food that is still to be eaten. What was eaten or skipped needs no shopping.
export function toCook(dates) {
  const foods = T.allFoods();
  return dates.map((day) => ({ day, items: Object.keys(PARTS).flatMap((slot) => { const meal = T.mealOn(slot, day); return meal.skipped ? [] : meal.left; }).filter((r) => foods[r.id]).map((r) => ({ food: foods[r.id], qty: r.qty })) }));
}

export function listText(shops, own, range) {
  const lines = shops.map(({ shop, items }) => `${SHOPS[shop][0]}\n${items.map((t) => `- ${t.name}${t.amount ? `: ${t.amount}` : ''}`).join('\n')}`);
  return [`Shopping list, ${range}`, ...lines, own.length && `Also\n${own.map((o) => `- ${o.name}`).join('\n')}`].filter(Boolean).join('\n\n');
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
  const shops = shopFor(days, T.profile(), now.people);
  const range = rangeText(today, dates.at(-1));
  const total = shops.reduce((n, s) => n + s.items.length, 0) + now.own.length;
  const open = shops.map((s) => ({ ...s, items: s.items.filter((t) => !isIn(now.got, t.key)) })).filter((s) => s.items.length);
  const ownOpen = now.own.filter((o) => !isIn(now.got, `own:${o.id}`));
  const left = open.reduce((n, s) => n + s.items.length, 0) + ownOpen.length;
  const flip = (key) => save({ got: { ...now.got, [key]: isIn(now.got, key) ? null : today } });

  const line = (key, name, amount, small, drop) => { const on = isIn(now.got, key); return h('li', { class: on ? 'got' : '' }, h('button', { type: 'button', class: 'buy', 'aria-pressed': String(on), onclick: () => flip(key) }, h('i', { class: 'buy-tick' }, icon('check')), h('span', { class: 'grow' }, h('b', {}, name), small && h('small', {}, small)), amount && h('span', { class: 'buy-much' }, amount)), drop); };
  // "Mon 200 ml, Tue 300 ml", or one amount for every day when they are all the same
  const fresh = (t) => {
    if (!t.fresh) return null;
    const short = (day) => dateText(day, { weekday: 'short' });
    if (new Set(t.fresh.map(([, much]) => much)).size > 1) return `Buy fresh: ${t.fresh.map(([day, much]) => `${short(day)} ${much}`).join(', ')}`;
    return `Buy fresh: ${t.fresh[0][1]} ${t.fresh.length >= planned ? 'each day' : `on ${t.fresh.map(([day]) => short(day)).join(', ')}`}`;
  };
  const card = ({ shop, items }) => h('section', { class: 'card shop' }, h('header', {}, pic(SHOPS[shop][1]), h('h2', {}, SHOPS[shop][0])), h('ul', {}, items.map((t) => line(t.key, t.name, t.amount, fresh(t)))));

  const input = h('input', { type: 'text', maxlength: '60', placeholder: 'Add something', 'aria-label': 'Add something', enterkeyhint: 'done' });
  const add = (e) => { e.preventDefault(); const name = input.value.trim(); if (name) save({ own: [...now.own, { id: S.newId().slice(0, 8), name }] }); };
  const mine = h('section', { class: 'card shop' }, h('header', {}, pic('📝') , h('h2', {}, 'My own things')), now.own.length > 0 && h('ul', {}, now.own.map((o) => line(`own:${o.id}`, o.name, '', null, iconButton('trash', `Take away ${o.name}`, () => save({ own: now.own.filter((x) => x.id !== o.id) }), { class: 'bad' })))),
    h('form', { class: 'add-own', onsubmit: add }, input, h('button', { type: 'submit', class: 'btn small' }, icon('plus'), h('span', {}, 'Add'))));

  return page(band('Shopping list', planned ? range : null, { back }),
    h('section', { class: 'card shop-top' }, segment([[1, 'Today'], [3, '3 days'], [7, '7 days']], now.span, (span) => save({ span }), 'For how long'),
      h('div', { class: 'row between' }, h('b', {}, 'How many people?'), stepper(now.people, (people) => save({ people }), { min: 1, max: 12, label: 'People' })),
      planned > 0 && planned < now.span && h('small', {}, `Food is planned for ${planned} of ${now.span} days`),
      total > 0 && h('div', { class: 'row between' }, h('b', { class: left ? '' : 'ok' }, left ? `${left} to buy` : 'You have everything'), button('Share', () => share(listText(open, ownOpen, range)), { kind: 'primary', icon: 'send', disabled: !left }))),
    !planned && h('section', { class: 'card no-plan' }, pic('🛒', 'xxl'), h('b', { class: 'title' }, 'Plan your food first'), make(today)),
    h('div', { class: 'shops' }, shops.map(card), mine));
}

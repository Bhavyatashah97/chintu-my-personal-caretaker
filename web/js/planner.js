// The preview of the diet plan: see it for a week or a month, save it by name, download it as a picture or print it.
import * as S from './store.js';
import * as T from './state.js';
import { h, button, iconButton, sheet, toast, ask, segment, field, nice, pic, rowPic, howMuch, dateText, linkRow, band, page, weekNav } from './ui.js';
import { SLOTS, PARTS } from './mealplan.js';
import { notCopied } from './food.js';
import { addUp } from './foods.js';
import { addDays } from './cycle.js';

// "24 to 30 December 2026"
export function rangeText(from, to) {
  const [a, b] = [from, to].map((day) => day.split('-'));
  if (from === to) return dateText(from, { day: 'numeric', month: 'long', year: 'numeric' });
  const first = dateText(from, { day: 'numeric', ...((a[1] !== b[1] || a[0] !== b[0]) && { month: 'long' }), ...(a[0] !== b[0] && { year: 'numeric' }) });
  return `${first} to ${dateText(to, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}
// Detox water and the meal before bed get a column only when there is some.
const partsOf = (days) => Object.keys(PARTS).filter((slot) => SLOTS[slot] || days.some((d) => d.meals[slot].items.length));
const WIDE = { morning: 185, breakfast: 240, lunch: 255, snack: 205, dinner: 245, bed: 200 };
const owner = () => { const name = (T.profile().name || '').trim(); return name ? `${name[0].toUpperCase()}${name.slice(1)}\u2019s diet plan` : 'My diet plan'; };
const spanName = (days) => ` for ${days[0].day === S.today() ? 'this' : 'the'} ${days.length > 7 ? 'month' : 'week'}`;
const kcalOf = (d) => addUp(Object.keys(PARTS).flatMap((slot) => d.meals[slot].items.map((i) => i.data))).kcal;
const lineOf = (i) => `${i.data.name}, ${howMuch(i.data, i.qty)}`;
const weekdayOf = (day) => dateText(day, { weekday: 'short' });

// The same names as on the Food page: "Meal 2" and under it "Healthy breakfast"
const mealName = (slot) => [pic(PARTS[slot].icon, 's'), h('span', {}, h('small', { class: 'meal-no' }, `Meal ${T.mealNo(slot)}`), PARTS[slot].title)];

// Rows are days, columns are meals. On a phone every day is a card.
function table(days) {
  const columns = partsOf(days);
  return h('div', { class: 'planner', style: `--n:${columns.length}` },
    h('div', { class: 'planner-head', 'aria-hidden': 'true' }, h('b', {}, 'Day'), columns.map((slot) => h('b', {}, mealName(slot)))),
    days.map((d) => { const kcal = kcalOf(d); return h('section', { class: `planner-day ${d.day === S.today() ? 'now' : ''}` },
      h('header', {}, h('b', {}, weekdayOf(d.day)), h('span', {}, dateText(d.day)), kcal > 0 && h('small', {}, `${nice(kcal)} cal`)),
      columns.map((slot) => { const { items } = d.meals[slot]; return h('div', { class: items.length ? '' : 'no-food' }, h('span', { class: 'meal-name' }, mealName(slot)), items.length ? h('ul', {}, items.map((i) => h('li', {}, rowPic(i), h('span', {}, i.data.name, h('small', {}, ` ${howMuch(i.data, i.qty)}`))))) : h('span', { class: 'muted', 'aria-label': 'Nothing yet' }, '–')); }), !columns.some((slot) => d.meals[slot].items.length) && h('p', { class: 'muted nothing' }, 'Nothing yet')); }));
}

// The same table as a picture, so it can be kept or sent to someone.
async function picture(name, days) {
  await Promise.all([400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 20px Poppins`))).catch(() => {});
  const columns = partsOf(days);
  const wide = columns.length > 4 ? 1760 : 1540;
  const left = 40;
  const share = (wide - left * 2 - 120) / columns.reduce((sum, slot) => sum + WIDE[slot], 0);
  const cols = [120, ...columns.map((slot) => Math.floor(WIDE[slot] * share))];
  const pen = document.createElement('canvas').getContext('2d');
  const font = (size, weight) => `${weight} ${size}px Poppins, sans-serif`;
  const wrap = (words, room) => { const out = ['']; for (const w of words.split(' ')) { const next = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (pen.measureText(next).width > room && out.at(-1)) out.push(w); else out[out.length - 1] = next; } return out; };
  const [TITLE, BODY] = [font(42, 700), font(18, 500)];
  pen.font = TITLE;
  const title = wrap(name, wide - left * 2);
  pen.font = BODY;
  const rows = days.map((d) => { const cells = columns.map((slot, k) => ({ lines: d.meals[slot].items.flatMap((i) => wrap(lineOf(i), cols[k + 1] - 30).map((line, n) => (n ? `   ${line}` : line))) })); return { d, cells, tall: Math.max(104, Math.max(...cells.map((c) => c.lines.length)) * 27 + 28) }; });
  const top = 40 + title.length * 50 + 44;
  const tall = top + 70 + rows.reduce((sum, r) => sum + r.tall, 0) + 24 + 40;
  const scale = days.length > 10 ? 1.3 : 2;
  pen.canvas.width = wide * scale;
  pen.canvas.height = tall * scale;
  pen.scale(scale, scale);
  const box = (x, y, w, t, color) => { pen.fillStyle = color; pen.fillRect(x, y, w, t); };
  const say = (words, x, y, color, look = BODY) => { pen.font = look; pen.fillStyle = color; pen.fillText(words, x, y); };
  const back = pen.createLinearGradient(0, 0, wide, Math.min(tall, 900));
  [[0, '#ffe3cf'], [0.5, '#f4f5fa'], [1, '#e2d8ff']].forEach(([at, color]) => back.addColorStop(at, color));
  pen.fillStyle = back; pen.fillRect(0, 0, wide, tall);
  title.forEach((line, i) => say(line, left, 78 + i * 50, '#13141b', TITLE));
  say(rangeText(days[0].day, days.at(-1).day), left, 40 + title.length * 50 + 22, '#5f6374', font(20, 500));
  box(left, top, wide - left * 2, 70, '#13141b');
  let x = left;
  say('Day', left + 16, top + 42, '#ffffff', font(18, 600));
  columns.forEach((slot, i) => { x += cols[i]; say(`Meal ${T.mealNo(slot)}`, x + 16, top + 29, '#b9bccb', font(14, 600)); say(PARTS[slot].title, x + 16, top + 53, '#ffffff', font(18, 600)); });
  let y = top + 70;
  rows.forEach(({ d, cells, tall: high }, i) => {
    box(left, y, wide - left * 2, high, i % 2 ? '#f6f6fb' : '#ffffff');
    say(weekdayOf(d.day), left + 16, y + 34, '#13141b', font(20, 600));
    say(dateText(d.day), left + 16, y + 60, '#5f6374', font(16, 500));
    const kcal = kcalOf(d);
    if (kcal) say(`${nice(kcal)} cal`, left + 16, y + 84, '#5f6374', font(15, 500));
    let cx = left + cols[0];
    cells.forEach((c, k) => { c.lines.forEach((line, n) => say(line, cx + 16, y + 34 + n * 27, '#13141b')); cx += cols[k + 1]; });
    y += high;
  });
  return new Promise((done, fail) => { pen.canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/png'); });
}

async function download(name, days) {
  try {
    const blob = await picture(name, days);
    const a = h('a', { href: URL.createObjectURL(blob), download: `${name.toLowerCase().replace(/[\u2019']/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}-${days[0].day}.png` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Your plan is downloaded as a picture');
  } catch { toast('The picture could not be made. Try Print.'); }
}

function openSave(days) {
  let name = `${owner()}${spanName(days)}`;
  sheet('Save this plan', ({ close }) => [
    field('Name', h('input', { type: 'text', maxlength: '80', value: name, oninput: (e) => { name = e.target.value; } }), rangeText(days[0].day, days.at(-1).day)),
    button('Save in the app', () => {
      if (!name.trim()) { toast('Write a name first'); return; }
      T.savePlan(name.trim(), days);
      close();
    }, { kind: 'primary wide tall', icon: 'check' }),
  ]);
}

const tools = (name, days) => [button('Download', () => download(name, days), { icon: 'download' }), button('Print', () => print(), { icon: 'print' })];

function savedList(saved) {
  return h('section', { class: 'stack no-print' }, h('h2', {}, 'My saved plans'), saved.map((r) => h('div', { class: 'row' },
    linkRow('📌', '', r.data.name, rangeText(r.data.from, addDays(r.data.from, r.data.days.length - 1)), () => { T.ui.savedPlan = r.id; T.ui.draw(); scrollTo(0, 0); }),
    iconButton('trash', `Delete ${r.data.name}`, () => ask(`Delete the saved plan "${r.data.name}"?`, 'Yes, delete it', () => S.remove(r.id)), { class: 'bad' }))));
}

const bigTitle = (name, below) => h('div', { class: 'planner-title print-only' }, h('h2', {}, name), h('p', {}, below));

export function previewTab(back, make) {
  const saved = S.list('savedplan').reverse();
  const open = saved.find((r) => r.id === T.ui.savedPlan);
  if (open) {
    const days = T.savedDays(open.data);
    const from = S.today();
    const range = rangeText(days[0].day, days.at(-1).day);
    const again = () => ask(`Use this plan again, ${rangeText(from, addDays(from, days.length - 1))}? It replaces the food planned there.`, 'Yes, use it', () => { const { out } = T.usePlan(open.data, from); T.ui.savedPlan = null; T.ui.draw(); if (out.length) notCopied(out); }, { danger: false });
    return page(band(open.data.name, range, { back: () => { T.ui.savedPlan = null; T.ui.draw(); } }), bigTitle(open.data.name, range),
      h('div', { class: 'row pair tools no-print' }, button('Use it again', again, { kind: 'primary', icon: 'copy' }), tools(open.data.name, days)), table(days));
  }
  const span = T.ui.previewSpan || 7;
  const from = T.ui.previewFrom || S.today();
  const days = T.planDays(T.datesFrom(from, span));
  const move = (n) => { T.ui.previewFrom = addDays(from, n * span); T.ui.draw(); };
  const name = `${owner()}${spanName(days)}`;
  const range = rangeText(from, days.at(-1).day);
  return page(band(owner(), null, { back }), bigTitle(name, range),
    h('div', { class: 'card week no-print' }, segment([[7, '1 week'], [30, '1 month']], span, (n) => { T.ui.previewSpan = n; T.ui.draw(); }, 'How long'), weekNav(range, { act: () => move(-1), label: 'Earlier' }, { act: () => move(1), label: 'Later' })),
    ...(days.some((d) => kcalOf(d) > 0) ? [h('div', { class: 'row pair tools no-print' }, button('Save this plan', () => openSave(days), { kind: 'primary', icon: 'save' }), tools(name, days)), table(days)]
      : [h('section', { class: 'card no-plan' }, pic('thali', 'xxl'), h('b', { class: 'title' }, 'No food planned here'), make(from))]),
    saved.length > 0 && savedList(saved));
}

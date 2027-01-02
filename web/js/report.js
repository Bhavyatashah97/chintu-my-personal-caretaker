// The weekly report: weight, food, exercise and sleep of one week as one picture. What is on the screen is what is sent.
import * as S from './store.js';
import * as T from './state.js';
import { h, button, band, page, weekNav, nice, dateText, toast } from './ui.js';
import { HABITS, over } from './habits.js';
import { addDays } from './cycle.js';
import { rangeText } from './planner.js';
import { pictureOf } from './pics.js';
import { poseFile } from './helper.js';

const one = (n) => Math.round(n * 10) / 10;
// The numbers of a week. Days that are not there yet do not count.
export function weekReport(monday, today = S.today()) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const past = days.filter((d) => d <= today);
  const all = T.weights();
  const inside = all.filter((w) => w.day >= monday && w.day <= days[6]);
  const before = all.filter((w) => w.day < monday).at(-1) || inside[0];
  const now = inside.at(-1);
  const weight = { now: now?.kg ?? null, change: now && before && before !== now ? one(now.kg - before.kg) : null, days: days.map((d) => inside.filter((w) => w.day === d).at(-1)?.kg ?? null) };
  const habit = (id) => { const o = over(id, past); return { average: o.average, known: o.known, sum: o.sum, ok: o.all.filter((d) => d.n !== null && d.ok).length, days: days.map((day) => { const d = o.all.find((x) => x.day === day); return d && d.n !== null ? { part: d.part, ok: d.ok } : null; }) }; };
  return { days, past: past.length, weight, food: { ...habit('food'), goal: T.plan().target }, move: { ...habit('move'), kcal: past.reduce((n, d) => n + T.exerciseBurn(d), 0) }, sleep: habit('sleep') };
}
export const isEmpty = (r) => r.weight.now === null && !r.food.known && !r.move.known && !r.sleep.known;
// The good thing of this week, always something that was done
export function praise(r) {
  const list = [['food', r.food.ok, (n) => `Food just right on ${n} ${n === 1 ? 'day' : 'days'}`], ['move', r.move.known, (n) => `${n} ${n === 1 ? 'day' : 'days'} with exercise`], ['sleep', r.sleep.ok, (n) => `${n} ${n === 1 ? 'night' : 'nights'} of good sleep`]].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0];
  return list ? `${list[2](list[1])}. Well done!` : 'Every new week is a new start!';
}

// The four boxes: [name, picture, colour, big number, its unit, the line below]
function boxes(r) {
  const { weight: w, food: f, move: m, sleep: s } = r;
  const none = 'Nothing written down';
  return [
    ['Weight', 'scale', '#ff5f3d', w.now === null ? null : w.now.toFixed(1), 'kg', w.now === null ? none : w.change === null ? 'First weight' : w.change === 0 ? 'Same as before' : `${Math.abs(w.change)} kg ${w.change < 0 ? 'less' : 'more'} than before`],
    ['Food', 'thali', '#f08a1c', f.average && nice(f.average), 'cal a day', f.average ? `Plan ${nice(f.goal)} cal, right on ${f.ok} of ${f.known} days` : none],
    ['Exercise', '🏃', '#f2447f', m.known ? nice(m.sum) : null, 'min', m.known ? `${m.known} ${m.known === 1 ? 'day' : 'days'}, ${nice(m.kcal)} cal burned` : none],
    ['Sleep', '😴', '#6a4dff', s.average && String(one(s.average)), 'hours a night', s.average ? `7 hours or more on ${s.ok} of ${s.known} nights` : none],
  ];
}
export const reportText = (r) => boxes(r).map(([name, , , n, unit, line]) => `${name}: ${n ? `${n} ${unit}, ${line}` : line}`).join('. ');

const [W, H] = [1080, 1350];
const load = (src) => new Promise((done) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => done(null); img.src = src; });
async function draw(canvas, r, name) {
  const list = boxes(r);
  const [face, ...pics] = await Promise.all([poseFile('cheer'), ...list.map(([, art]) => pictureOf(art))].map(load));
  await Promise.all([500, 600, 700].map((weight) => document.fonts.load(`${weight} 20px Poppins`))).catch(() => {});
  canvas.width = W;
  canvas.height = H;
  const pen = canvas.getContext('2d');
  const say = (words, x, y, size, weight, color, room) => { let at = size; do { pen.font = `${weight} ${at}px Poppins, sans-serif`; at -= 1; } while (room && pen.measureText(words).width > room && at > 14); pen.fillStyle = color; pen.fillText(words, x, y); return pen.measureText(words).width; };
  const box = (x, y, w, t, round, color) => { pen.beginPath(); pen.roundRect(x, y, w, t, round); pen.fillStyle = color; pen.fill(); };
  const put = (img, x, y, size) => { if (!img) return; const k = Math.min(size / img.width, size / img.height); pen.drawImage(img, x + (size - img.width * k) / 2, y + (size - img.height * k) / 2, img.width * k, img.height * k); };
  const back = pen.createLinearGradient(0, 0, W, H);
  [[0, '#ffd7bf'], [0.45, '#ffc9d6'], [1, '#d9c8ff']].forEach(([at, color]) => back.addColorStop(at, color));
  pen.fillStyle = back;
  pen.fillRect(0, 0, W, H);
  const INK = '#13141b';
  const SOFT = '#5f6374';
  say(name ? `${name}\u2019s week` : 'My week', 60, 142, 68, 700, INK, 690);
  say(rangeText(r.days[0], r.days[6]), 62, 200, 31, 500, '#3d3f4d', 690);
  put(face, 800, 34, 220);

  list.forEach(([title, , color, n, unit, line], i) => {
    const [x, y, w, t] = [50 + (i % 2) * 500, 266 + Math.floor(i / 2) * 436, 480, 416];
    box(x, y, w, t, 44, '#ffffff');
    put(pics[i], x + 30, y + 28, 72);
    say(title, x + 118, y + 76, 34, 600, INK);
    const wide = say(n || '\u2013', x + 32, y + 186, 78, 700, n ? INK : '#b9bccb', 330);
    if (n) say(unit, x + 44 + wide, y + 186, 27, 500, SOFT, w - wide - 70);
    say(line, x + 34, y + 234, 23, 500, SOFT, w - 64);
    // Seven days: a line for the weight, bars for the rest
    const [left, step, floor, tall] = [x + 34, (w - 68) / 7, y + t - 56, 88];
    r.days.forEach((day, k) => { pen.textAlign = 'center'; say('MTWTFSS'[k], left + step * (k + 0.5), y + t - 22, 20, 600, '#8b8fa1'); pen.textAlign = 'left'; });
    if (i === 0) {
      const spots = r.weight.days.map((kg, k) => [k, kg]).filter(([, kg]) => kg !== null);
      const [lo, hi] = [Math.min(...spots.map((p) => p[1])), Math.max(...spots.map((p) => p[1]))];
      const at = ([k, kg]) => [left + step * (k + 0.5), floor - 14 - (hi === lo ? 0.5 : (kg - lo) / (hi - lo)) * (tall - 28)];
      pen.beginPath();
      spots.forEach((p, k) => pen[k ? 'lineTo' : 'moveTo'](...at(p)));
      Object.assign(pen, { strokeStyle: color, lineWidth: 7, lineJoin: 'round', lineCap: 'round' });
      if (spots.length > 1) pen.stroke();
      spots.forEach((p) => { pen.beginPath(); pen.arc(...at(p), 10, 0, 7); pen.fillStyle = color; pen.fill(); });
    } else {
      [r.food, r.move, r.sleep][i - 1].days.forEach((d, k) => { const high = d ? Math.max(14, tall * d.part) : 10; box(left + step * (k + 0.5) - 15, floor - high, 30, high, 10, d ? (d.ok ? '#0fae63' : color) : '#e6e8f0'); });
    }
  });
  box(50, 1150, 980, 108, 44, INK);
  pen.textAlign = 'center';
  say(praise(r), W / 2, 1217, 35, 600, '#ffffff', 900);
  say('In Shape Daily', W / 2, 1312, 28, 600, INK);
  pen.textAlign = 'left';
}

const blobOf = (canvas) => new Promise((done, fail) => { canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/png'); });
function download(blob, file) {
  const a = h('a', { href: URL.createObjectURL(blob), download: file });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Your report is downloaded as a picture');
}

export function reportPage(back) {
  const today = S.today();
  const thisWeek = T.weekDays(today)[0];
  // On Monday the week that just ended is the interesting one
  const first = T.weekday(today) === 0 ? addDays(thisWeek, -7) : thisWeek;
  const monday = T.ui.reportWeek || first;
  const move = (n) => { T.ui.reportWeek = addDays(monday, n); T.ui.draw(); };
  const r = weekReport(monday);
  const own = (T.profile().name || '').trim();
  const name = own && `${own[0].toUpperCase()}${own.slice(1)}`;
  const canvas = h('canvas', { class: 'report', width: W, height: H, role: 'img', 'aria-label': reportText(r) });
  const ready = draw(canvas, r, name);
  const file = `my-week-${monday}.png`;
  let blob = null; // made before the press, because a phone shares only right after it
  ready.then(() => blobOf(canvas)).then((b) => { blob = b; }).catch(() => {});
  const get = async () => { await ready; blob ||= await blobOf(canvas); return blob; };
  const fail = (e) => { if (e.name !== 'AbortError') toast('The picture could not be made. Try again.'); };
  const share = async () => {
    try {
      const picture = new File([blob || await get()], file, { type: 'image/png' });
      if (navigator.canShare?.({ files: [picture] })) await navigator.share({ files: [picture] }); else download(picture, file);
    } catch (e) { fail(e); }
  };
  return page(band('Weekly report', null, { back }),
    h('div', { class: 'card week' }, weekNav(monday === thisWeek ? 'This week' : monday === addDays(thisWeek, -7) ? 'Last week' : `${dateText(monday)} to ${dateText(addDays(monday, 6))}`, { act: () => move(-7), off: monday <= addDays(thisWeek, -7 * 26) }, { act: () => move(7), off: monday >= thisWeek })),
    h('div', { class: 'report-box' }, canvas, h('div', { class: 'row pair' }, button('Share', share, { kind: 'primary', icon: 'send', disabled: isEmpty(r) }), button('Download', () => get().then((b) => download(b, file)).catch(fail), { icon: 'download', disabled: isEmpty(r) }))));
}

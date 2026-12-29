// Looks up in everything the person saved what fits a question, so the helper knows it without getting all of it every time.
// All entries of the account are on the device, so nothing has to be fetched. Body numbers and moods only when the person agrees (`share`).
import * as S from './store.js';
import * as T from './state.js';
import { PARTS } from './mealplan.js';
import { moveState } from './dayparts.js';
import { addDays } from './cycle.js';
import { MOODS } from './caring.js';
import { CARDIO_BY_ID, EXERCISE, mainOf } from './exercises.js';
import { dateText } from './ui.js';

const MOST = 2400; // letters
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const two = (n) => String(n).padStart(2, '0');
const cut = (text, most) => (text.length > most ? `${text.slice(0, most)}…` : text);

// The days a question is about, newest first
export function daysAsked(text, today = S.today()) {
  const t = text.toLowerCase();
  const out = new Set();
  if (/\b(day before yesterday|parso+n?)\b/.test(t)) out.add(addDays(today, -2));
  if (/\b(yesterday|last night|kal)\b/.test(t.replace('day before yesterday', '')) && !/\b(tomorrow|kal (karunga|karungi|khaunga|khaungi))\b/.test(t)) out.add(addDays(today, -1));
  const now = new Date(`${today}T12:00`).getDay();
  DAYS.forEach((name, i) => { if (new RegExp(`\\b${name}\\b`).test(t)) out.add(addDays(today, -((now - i + 7) % 7 || 7))); });
  for (const [, a, b, c] of t.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?(?: of)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?: (\d{4}))?/g)) {
    const [year] = today.split('-');
    const day = `${c || year}-${two(MONTHS.indexOf(b) + 1)}-${two(a)}`;
    out.add(!c && day > today ? `${year - 1}${day.slice(4)}` : day);
  }
  const ago = t.match(/\b(\d{1,2}) (?:days ago|din pehle)\b/);
  if (ago) out.add(addDays(today, -Number(ago[1])));
  return [...out].filter((d) => d <= today).sort().reverse().slice(0, 3);
}

const named = (r) => `${r.data.name}${r.data.qty !== 1 && r.data.qty ? ` x${r.data.qty}` : ''}`;
const moved = (day) => T.workouts(day).filter((r) => !r.data.pause).map((r) => `${r.data.name} ${r.data.mins || 0} min${r.data.km ? ` ${r.data.km} km` : ''}`);
const SKIPS = (day) => T.skippedOn(day).concat(T.isSkipped('workout', day) ? [] : moveState(day).parts.filter((p) => p.state === 'skipped').map((p) => p.name.toLowerCase()) || []);
// Everything about one day
function whole(day, share) {
  const eaten = T.eaten(day);
  const meals = Object.entries(PARTS).map(([slot, part]) => [part.name, eaten.filter((r) => (r.data.meal || 'snack') === slot)]).filter(([, list]) => list.length);
  const mood = share && MOODS[S.get(`mood:${day}`)?.id]?.[0];
  const bits = [
    meals.length > 0 && `ate ${Math.round(T.eatenTotal(day).kcal)} cal, ${Math.round(T.eatenTotal(day).protein)} g protein (${meals.map(([name, list]) => `${name}: ${list.map(named).join(', ')}`).join('; ')})`,
    SKIPS(day).length > 0 && `skipped ${SKIPS(day).join(' and ')}`,
    T.water(day) > 0 && `${Math.round(T.water(day))} ml water`,
    moved(day).length > 0 && `exercise ${moved(day).join(', ')}`,
    S.get(`steps:${day}`)?.n && `${S.get(`steps:${day}`).n} steps`,
    S.get(`sleep:${day}`)?.n && `slept ${S.get(`sleep:${day}`).n} h`,
    mood && `felt ${mood.toLowerCase()}`,
  ].filter(Boolean);
  return `${dateText(day)} (${day}): ${bits.join('. ') || 'nothing written down'}`;
}

const STOP = new Set('about after again also because before could chintu doing every feel from give going good have having help just know last like many mera mere meri more much never nothing please really should some something still suggest tell than that them then there these they thing think this those time today tomorrow very want week weight were what when where which while will with would yesterday your food water sleep exercise'.split(' '));
const wordsOf = (text) => new Set((text.toLowerCase().match(/[\p{L}]{4,}/gu) || []).filter((w) => !STOP.has(w)));

// When a food or an exercise with that name was there
function found(text) {
  const words = [...wordsOf(text)];
  const hit = (r) => words.some((w) => r.data.name?.toLowerCase().split(/[^\p{L}]+/u).some((x) => x.length > 3 && (x === w || `${x}s` === w || x === `${w}s`)));
  const by = new Map();
  for (const r of [...S.list('food'), ...S.list('workout')]) if (hit(r)) by.set(r.data.name, [...(by.get(r.data.name) || []), r.day]);
  return [...by].slice(-5).map(([name, days]) => { const all = [...new Set(days)]; return `${name}: ${all.length} ${all.length === 1 ? 'day' : 'days'}, last on ${all.slice(-4).map((d) => dateText(d)).join(', ')}`; });
}

// What was said in older chats: the end of the last one at the start of a new chat, and lines with the same words
function oldTalks(text, fresh, open) {
  const lines = S.list('chat').filter((r) => r.data.talk !== open).flatMap((r) => r.data.list.filter((m) => !m.own && (m.text || m.reply)).map((m) => ({ day: r.day, talk: r.data.talk, who: m.role === 'user' ? 'They' : 'You', words: m.text || m.reply })));
  const asked = /\b(remember|yaad|told you|said|talked|last time|pehle|bataya|discuss\w*|chat)\b/i.test(text);
  const words = wordsOf(text);
  const score = (l) => [...wordsOf(l.words)].filter((w) => words.has(w)).length;
  const same = lines.filter((l) => l.who === 'They' && score(l) > (asked ? 0 : 1)).slice(-3);
  const last = fresh || asked ? lines.filter((l) => l.talk === lines.at(-1)?.talk).slice(asked ? -8 : -4) : [];
  return [...new Set([...same, ...last])].map((l) => `${dateText(l.day)}, ${l.who.toLowerCase()} said: ${cut(l.words.replace(/\s+/g, ' '), 140)}`);
}

const row = (days, tell) => days.map((d) => [d, tell(d)]).filter(([, x]) => x).map(([d, x]) => `${dateText(d)} ${x}`).join('; ');
// `before` is the question before this one: "and on Monday?" is still about the same thing. `open` is the chat that is open now.
export function recall(text, { share = false, before = '', fresh = false, open = '' } = {}) {
  const about = text.trim().split(/\s+/).length < 7 ? `${text} ${before}` : text;
  const is = (re) => re.test(about);
  const today = S.today();
  const asked = daysAsked(text, today);
  const days = asked.length ? asked : daysAsked(about, today);
  const span = is(/\b(month|mahin\w*|30 days)\b/i) ? 30 : is(/\b(two weeks|2 weeks|fortnight)\b/i) ? 14 : 7;
  const past = T.lastDays(span).slice(0, -1).reverse();
  const out = days.map((d) => whole(d, share));
  if (!days.length) {
    if (is(/\b(ate|eat\w*|food|khaya|khayi|khana|kha|meals?|breakfast|lunch|dinner|snacks?|protein|calories?|diet|week|month|hafte)\b/i)) {
      const each = row(past.slice(0, 7), (d) => { const list = T.eaten(d); return list.length && `${Math.round(T.eatenTotal(d).kcal)} cal, ${Math.round(T.eatenTotal(d).protein)} g protein (${list.slice(0, 7).map((r) => r.data.name).join(', ')})`; });
      if (each) out.push(`Food of the last days: ${each}`);
      const often = new Map();
      for (const d of T.lastDays(30)) for (const r of T.eaten(d)) often.set(r.data.name, (often.get(r.data.name) || 0) + 1);
      const top = [...often].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 8);
      if (top.length) out.push(`Eaten most in 30 days: ${top.map(([name, n]) => `${name} ${n}x`).join(', ')}`);
    }
    if (is(/\b(exercises?|workouts?|gym|yoga|walk\w*|run\w*|moved?|cardio|kasrat|steps?|week|month|hafte)\b/i)) {
      const did = row(past, (d) => moved(d).join(', '));
      out.push(`Exercise of the last ${span} days: ${did || 'none written down'}`);
      const steps = row(past, (d) => S.get(`steps:${d}`)?.n);
      if (steps) out.push(`Steps: ${steps}`);
    }
    if (is(/\b(sleep\w*|slept|neend|soya|soyi|tired|thak\w*|week|month|hafte)\b/i)) { const slept = row(past, (d) => S.get(`sleep:${d}`)?.n && `${S.get(`sleep:${d}`).n} h`); if (slept) out.push(`Sleep: ${slept}`); }
    if (is(/\b(water|paani|pani|drank|week|month|hafte)\b/i)) { const drank = row(past, (d) => T.water(d) && `${Math.round(T.water(d))} ml`); if (drank) out.push(`Water: ${drank}`); }
    if (is(/\bskip\w*|\bmiss(ed)?\b|\bchhod\w*|\bweek\b|\bmonth\b/i)) { const left = row(T.lastDays(Math.max(span, 14)).reverse(), (d) => SKIPS(d).join(' and ')); out.push(`Skipped: ${left || 'nothing marked as skipped'}`); }
  }
  if (is(/\b(tomorrow|next|coming|kal|plan)\b/i)) {
    const ahead = [1, 2].map((n) => addDays(today, n));
    const food = row(ahead, (d) => Object.keys(PARTS).flatMap((slot) => T.mealOn(slot, d).rows.map((r) => r.data.name)).slice(0, 9).join(', '));
    const move = row(ahead, (d) => mainOf(T.planOn(d).list).map((i) => (CARDIO_BY_ID[i.id] || EXERCISE[i.id])?.name).filter(Boolean).slice(0, 5).join(', '));
    if (food) out.push(`Food planned next: ${food}`);
    if (move) out.push(`Exercise planned next: ${move}`);
  }
  if (share) {
    const weights = T.weights();
    if (is(/\b(weigh\w*|wazan|vajan|kilos?|kgs?|progress|month|since|start\w*)\b/i) && weights.length > 8) { const step = Math.ceil(weights.length / 12); out.push(`Weights since the start: ${weights.filter((_, i) => i % step === 0 || i === weights.length - 1).map((w) => `${dateText(w.day)} ${w.kg}`).join(', ')} kg`); }
    if (is(/\b(mood|feel\w*|felt|sad|stress\w*|tired|low|happy|week|month)\b/i)) { const moods = row(T.lastDays(14).reverse(), (d) => MOODS[S.get(`mood:${d}`)?.id]?.[0].toLowerCase()); if (moods) out.push(`Moods: ${moods}`); }
  }
  const things = found(about);
  if (things.length) out.push(`In all entries: ${things.join('; ')}`);
  const talks = oldTalks(text, fresh, open);
  if (talks.length) out.push(`From older chats: ${talks.join(' | ')}`);
  return out.length ? cut(`LOOKED UP FOR THIS QUESTION\n${out.join('\n')}`, MOST) : '';
}

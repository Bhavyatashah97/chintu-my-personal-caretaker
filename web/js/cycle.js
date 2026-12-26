// Period tracking. This stays on the person's own devices, or in their own account after a login. It never goes to the text service.

export const NORMAL = { gap: [24, 38], bleed: 8 };

const toNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
const toDay = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
export const addDays = (day, n) => toDay(toNumber(day) + n);
export const daysBetween = (a, b) => toNumber(b) - toNumber(a);

// Groups marked days into periods. One missed day in between still counts as the same period.
export function periods(days) {
  const out = [];
  for (const day of [...new Set(days)].sort()) {
    const last = out[out.length - 1];
    if (last && daysBetween(last.end, day) <= 2) last.end = day;
    else out.push({ start: day, end: day });
  }
  return out.map((p) => ({ ...p, length: daysBetween(p.start, p.end) + 1 }));
}

// How the person's periods come. `kind` is 'date' (same date every month, up to `later` days after it), 'days' (every `length` days),
// or 'learn' (the dates change, so the app uses the marked ones). `lasts` is how many days it usually lasts.
export const PATTERN = { kind: 'learn', date: 1, later: 2, length: 28, lasts: 5 };

// The same date in the next month. The 31st becomes the last day of a shorter month. A period that came a few days early or late still counts for its month.
function sameDate(start, date) {
  const [year, month] = start.split('-').map(Number);
  for (let n = 0; ; n++) {
    const last = new Date(Date.UTC(year, month + n, 0)).getUTCDate();
    const day = new Date(Date.UTC(year, month - 1 + n, Math.min(date, last))).toISOString().slice(0, 10);
    if (daysBetween(start, day) >= 15) return day;
  }
}

// `over` is the start of a period the person said has ended.
export function cycleInfo(days, today, pattern = {}, over = '') {
  const { kind, date, later, length: usual, lasts } = { ...PATTERN, ...pattern };
  const list = periods(days.filter((d) => d <= today));
  if (!list.length) return null;
  const gaps = list.slice(1).map((p, i) => daysBetween(list[i].start, p.start));
  const recent = gaps.filter((g) => g >= 15 && g <= 90).slice(-6);
  const mean = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : usual;
  const spread = recent.length > 1
    ? Math.sqrt(recent.reduce((a, g) => a + (g - mean) ** 2, 0) / (recent.length - 1)) : 3;
  const give = kind === 'date' ? later : kind === 'days' ? 2 : Math.max(2, Math.min(7, Math.round(spread)));
  const after = (start) => (kind === 'date' ? sameDate(start, date) : addDays(start, kind === 'days' ? usual : mean));
  const last = list[list.length - 1];
  const next = after(last.start);
  const window = [kind === 'date' ? next : addDays(next, -give), addDays(next, give)];
  const cycleDay = daysBetween(last.start, today) + 1;
  const marked = last.end >= today;
  const asks = !marked && over !== last.start && cycleDay <= lasts; // it is probably still on, but today is not marked
  const bleeding = marked || asks;
  const ovulation = addDays(next, -14);
  const late = daysBetween(window[1], today);

  let phase = 'After ovulation';
  if (bleeding) phase = 'Period';
  else if (late > 0) phase = 'Late';
  else if (Math.abs(daysBetween(today, ovulation)) <= 2) phase = 'Around ovulation';
  else if (today < ovulation) phase = 'Before ovulation';

  const alerts = [];
  if (last.length > NORMAL.bleed) alerts.push('Your last period was longer than 8 days. Please talk to a doctor.');
  if (recent.length >= 2 && (mean < NORMAL.gap[0] || mean > NORMAL.gap[1])) {
    alerts.push(`Your periods come about every ${mean} days. The usual range is 24 to 38 days, so please talk to a doctor.`);
  }
  if (cycleDay > 90) alerts.push('It has been more than 90 days since your last period. Please see a doctor.');
  else if (late > 7) alerts.push('Your period is more than a week late. A pregnancy test or a doctor can tell you more.');

  return {
    list, length: daysBetween(last.start, next), give, last, next, window,
    cycleDay, bleeding, asks, phase, ovulation, late, alerts, learned: recent.length,
    soon: today >= window[0], daysToNext: daysBetween(today, window[0]),
    // The last period came far from what the person's own pattern says.
    drift: kind !== 'learn' && list.length > 1 && gaps.at(-1) <= 90 && Math.abs(daysBetween(after(list.at(-2).start), last.start)) > 5,
  };
}

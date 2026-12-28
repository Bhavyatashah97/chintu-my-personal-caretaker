// The day of a student: school, college, coaching and study at home take the place of work in "My day".
import * as T from './state.js';
import * as C from './caring.js';

// [picture, name, starts, ends]
export const STUDY = {
  school: ['🎒', 'School', '08:30', '14:00'],
  college: ['🏛️', 'College', '09:00', '15:00'],
  coaching: ['📚', 'Coaching or tuition', '16:30', '18:30'],
  self: ['📖', 'Study at home', '19:00', '20:30'],
};
export const isTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x || '');
export const isStudent = (profile = T.profile()) => profile?.job === 'student';
// { on: the chosen places, hours: { place: [starts, ends] } }
export function study() {
  const { on = [], hours = {} } = C.settings().study || {};
  return { on: on.filter((id) => STUDY[id]), hours: Object.fromEntries(Object.entries(STUDY).map(([id, [, , from, to]]) => [id, hours[id] || [from, to]])) };
}
export const saveStudy = (set) => C.saveSettings({ study: set });
// The chosen places in the order of the day: [place, starts, ends]
export const studyDay = ({ on, hours } = study()) => on.map((id) => [id, ...hours[id]]).sort((a, b) => a[1].localeCompare(b[1]));
// From the first class of the day to the end of the last one, or null when the person only studies at home
export function classes(list = studyDay()) {
  const out = list.filter(([id]) => id !== 'self');
  return out.length ? { from: out[0][1], to: out.map(([, , to]) => to).sort().at(-1) } : null;
}
const minutes = (time) => { const [hour, min] = time.split(':').map(Number); return hour * 60 + min; };
export const atBooks = (now) => studyDay().some(([, from, to]) => now >= minutes(from) && now < minutes(to));

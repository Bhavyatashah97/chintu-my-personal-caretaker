// With which words Chintu writes. When and about what is in ../js/moments.mjs. Nothing here touches the internet.
import { WORDS, GOALS } from './_words.mjs';
import { QUESTIONS } from '../js/replies.mjs';

export * from '../js/moments.mjs';

// ---------- the words ----------
export const firstName = (name) => String(name || '').trim().split(/\s+/)[0].slice(0, 20);
export function facts(bell, day, topic) {
  const did = bell.today?.day === day ? bell.today : {};
  const glasses = Math.floor((did.ml || 0) / 250);
  const left = Math.ceil(((bell.goalMl || 0) - (did.ml || 0)) / 250);
  return { name: firstName(bell.name), meal: topic || '', workout: bell.plan?.[day] || '', glasses: glasses > 1 ? String(glasses) : '', left: left > 1 ? String(left) : '' };
}
export function fill(line, f) {
  let known = true;
  const text = line.replace(/\{(\w+)\}/g, (_, key) => { if (!f[key] && key !== 'name') known = false; return f[key] || ''; });
  if (!known) return null;
  return text.replace(/\s+([,.!?])/g, '$1').replace(/^[\s,]+/, '').replace(/,([.!?])/g, '$1').replace(/\s{2,}/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
}
const listFor = (topic, goal) => (topic === 'goal' ? [...GOALS.all, ...(GOALS[goal] || [])] : QUESTIONS[topic] || WORDS[topic] || WORDS.love);
// A line that was not used yet. When all were used, it begins again, but never with the last one.
// `words` is another list for the same topic, for example when there is a plan.
export function written(about, bell, day, random = Math.random, words = about) {
  const topic = words;
  const list = listFor(topic, bell.goal);
  const f = facts(bell, day, about);
  const said = bell.said?.[topic] || [];
  const usable = list.map((line, i) => [i, fill(line, f)]).filter(([, text]) => text);
  let left = usable.filter(([i]) => !said.includes(i));
  let kept = said;
  if (!left.length) { kept = said.slice(-1); left = usable.filter(([i]) => !kept.includes(i)); }
  const [i, text] = left[Math.floor(random() * left.length)];
  return { text, said: { ...bell.said, [topic]: [...kept, i] } };
}

// ---------- the words of the AI ----------
const ABOUT = {
  workout: 'The workout starts in 15 minutes. Wake up the energy.', morning: 'Good morning, a kind start of the day.',
  work: 'They sit or work for long. One tiny movement for back, eyes or shoulders.', craving: 'Evening hunger. They may enjoy a good snack, no guilt.', goal: 'Keep the goal in mind, honest and kind, no blame.',
  walk: 'A slow 10 minute walk after dinner.', night: 'Brush the teeth, then sleep. Praise the day.', missed: 'They were away for some days. Welcome them back without blame.', love: 'A kind word, asking for nothing.',
};
const AIMS = { lose: 'eat a little lighter', tone: 'get toned with strength exercise', maintain: 'keep the good routine', gain: 'eat full meals and snacks', muscle: 'build muscle with strength exercise', fit: 'get more stamina', healthy: 'eat healthy' };
// The AI gets no name, no numbers of the body and no health details.
export function question(topic, bell, day) {
  const f = facts(bell, day);
  return [
    { role: 'system', content: `You are Chintu, a tiny funny garlic clove with glasses who takes loving care of one person in India. Write ONE phone notification in very simple English: one or two short sentences, at most 100 characters. Warm, cute, a little funny, never strict. You may write {name} once where the first name goes. Never mention weight, calories, body, illness, medicine, periods, guilt, or numbers you were not given. Do not name egg, meat, fish or alcohol. At most one emoji. Give only the text.` },
    { role: 'user', content: `Topic: ${ABOUT[topic]}${bell.study ? ' They are a student: speak of study or class, never of work or an office.' : ''}${bell.soft ? '' : ` Their wish: ${AIMS[bell.goal] || AIMS.healthy}.`}${topic === 'workout' && f.workout ? ` Workout today: ${f.workout}.` : ''}${(bell.recent || []).length ? ` Write something quite different from: ${bell.recent.slice(-4).map((x) => `"${f.name ? x.replaceAll(f.name, '{name}') : x}"`).join(' ')}` : ''}` },
  ];
}
const NOT = /\b(weigh\w*|kilos?|kgs?|calori\w*|kcal|fat|fatty|skinny|thin|period|pill|medicine|guilt\w*|cheat\w*|lazy|shame|punish\w*|fail\w*|starv\w*|fasting|burn\w*|eggs?|chicken|fish|meat|mutton|beef|pork|beer|wine|alcohol|ai|bot|assistant)\b|https?:|[<>*_#[\]]/i;
// The text of the AI, when it is good enough. Otherwise null, and a written line is taken.
export function checked(raw, bell, day) {
  const f = facts(bell, day);
  const line = String(raw || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().replace(/^["“]+|["”]+$/g, '').replace(/\{ ?name ?\}/gi, '{name}').replace(/\s+/g, ' ');
  const plain = line.replaceAll('{name}', '');
  if (plain.length < 12 || plain.length > 130 || NOT.test(plain) || /[{}]/.test(plain)) return null;
  const known = new Set(['1', '2', '5', '10', '15', ...(f.left ? [f.left] : []), ...(f.workout.match(/\d+/g) || [])]);
  if ((plain.match(/\d+/g) || []).some((n) => !known.has(n))) return null;
  const text = fill(line, f);
  return (bell.recent || []).includes(text) ? null : text;
}

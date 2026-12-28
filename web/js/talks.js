// Keeps the talks with the helper with all other entries, so they are also saved in the account.
// A talk is saved in parts of 20 messages. Only the part that changed is saved again.
import * as S from './store.js';

const PART = 20;
let talk = ''; // the talk that is open now
let began = 0; // the newest talk always has the highest number
let seen = ''; // how its parts looked the last time
const partsOf = (id) => S.list('chat').filter((r) => r.data.talk === id).sort((a, b) => a.data.part - b.data.part);
const lookOf = (rows) => rows.map((r) => `${r.id} ${r.updated}`).join();
const plain = (x) => JSON.parse(JSON.stringify(x));

export const openTalk = () => talk;
export function leaveTalk() { talk = ''; seen = ''; }

// The messages, when there is something new: the last talk of today, or what another device wrote. Otherwise null.
export function readTalk() {
  if (!talk) {
    const last = S.list('chat', S.today()).map((r) => r.data.talk).sort().at(-1);
    if (!last || partsOf(last).some((r) => r.data.ended)) return null;
    talk = last;
  }
  const rows = partsOf(talk);
  if (lookOf(rows) === seen) return null;
  if (!rows.length || rows.some((r) => r.data.ended)) { leaveTalk(); return []; }
  seen = lookOf(rows);
  return plain(rows.flatMap((r) => r.data.list));
}

export function saveTalk(messages) {
  if (!messages.length) return;
  if (!talk) { began = Math.max(Date.now(), began + 1); talk = `${began.toString(36)}-${S.newId().slice(0, 4)}`; }
  S.together(() => {
    const count = Math.ceil(messages.length / PART);
    for (let part = 0; part < count; part++) {
      const id = `chat:${talk}:${part}`;
      const data = plain({ talk, part, list: messages.slice(part * PART, (part + 1) * PART) });
      if (JSON.stringify(S.get(id)) !== JSON.stringify(data)) S.put('chat', data, { id, day: S.record(id)?.day || S.today() });
    }
    partsOf(talk).slice(count).forEach((r) => S.remove(r.id));
    seen = lookOf(partsOf(talk));
  });
}

// "New chat": the old talk stays saved, but it does not open again by itself.
export function endTalk() {
  const last = talk && partsOf(talk).at(-1);
  leaveTalk();
  if (last) S.put('chat', { ...last.data, ended: true }, { id: last.id, day: last.day });
}

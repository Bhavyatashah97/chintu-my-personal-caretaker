// The person talks and the words come back as text. The phone or the browser does the listening, the app keeps no sound.
const Hearing = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const canHear = () => !!Hearing;

// What goes wrong, in words for the person
const WRONG = {
  'not-allowed': 'The microphone is off for this app. Switch it on in your browser settings.',
  'audio-capture': 'I cannot find a microphone.',
  'no-speech': 'I did not hear anything. Press the microphone and try again.',
  network: 'I need the internet to listen.',
};
const KEYBOARD = 'I cannot listen here. Use the microphone on your keyboard.';

// "I 8 to rotis and doll" is what a phone often writes for "I ate 2 rotis and dal".
export function heardRight(text) {
  const t = text.trim().replace(/\s+/g, ' ').replace(/^(i|we) (?:8|eight|eat|et) (?=\d|an? |one|two|three|four|five|half|some|too? )/i, '$1 ate ').replace(/^(?:ate|8) (?=\d|one|two|three|a )/i, 'I ate ').replace(/^i have eaten\b/i, 'I ate');
  if (!/^(i|we) (ate|had|drank)\b|\b(khaya|khayi|khaye|piya)\b/i.test(t)) return t;
  return t.replace(/\b(ate|had|drank) (?:to|too|tu)\b/i, '$1 2').replace(/\band (?:to|too) (?=\w)/gi, 'and 2 ').replace(/\b(?:for|four) (?=roti|rotty|chapati|idli|egg)/gi, '4 ')
    .replace(/\b(?:roti's|roties|rotty|rottie|rooty|rotiyan|rotiya)\b/gi, 'rotis').replace(/\b(?:doll|dull|daal|dahl|thal)\b/gi, 'dal').replace(/\b(?:sabji|subzi|subji|sabzee)\b/gi, 'sabzi');
}

let now = null;
export const hearing = () => !!now;
export const stopHearing = () => now?.stop();
// `words` comes again and again while the person talks, `done` once at the end with everything, or with '' and the reason.
export function hear({ words, done }) {
  if (now) { now.stop(); return; }
  if (!Hearing) { done('', KEYBOARD); return; }
  const ear = new Hearing();
  Object.assign(ear, { lang: 'en-IN', interimResults: true, continuous: false, maxAlternatives: 1 });
  let text = '';
  let why = '';
  ear.onresult = (e) => { text = [...e.results].map((r) => r[0].transcript).join(' '); words(text); };
  ear.onerror = (e) => { if (e.error !== 'aborted') why = WRONG[e.error] || KEYBOARD; };
  ear.onend = () => { if (now !== ear) return; now = null; done(heardRight(text), text ? '' : why || WRONG['no-speech']); };
  now = ear;
  try { ear.start(); } catch { now = null; done('', KEYBOARD); }
}

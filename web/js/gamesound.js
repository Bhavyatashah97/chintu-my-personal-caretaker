// The sounds of the cloud game: a small tune that grows with the height, and a sound for everything that happens.
// All of it is made here, note by note. There are no sound files.
import { isQuiet, speaker } from './gamestage.js';

const { max, min, random } = Math;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// Two parts of eight bars, eight steps in each bar. 0 is a rest.
const CHORDS = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72], [48, 64, 67, 72], [52, 64, 67, 71], [41, 65, 69, 72], [43, 62, 67, 74]];
const FIRST = [76, 0, 79, 0, 84, 0, 83, 79, 74, 0, 79, 0, 83, 0, 81, 79, 84, 0, 83, 81, 76, 0, 81, 0, 81, 0, 84, 0, 81, 0, 77, 0, 79, 0, 76, 79, 84, 0, 88, 0, 86, 0, 83, 0, 79, 0, 83, 0, 81, 0, 84, 86, 84, 0, 81, 0, 83, 0, 86, 0, 79, 0, 0, 0];
const SECOND = [88, 0, 0, 86, 84, 0, 79, 0, 86, 0, 0, 84, 83, 0, 79, 0, 84, 0, 0, 83, 81, 0, 76, 0, 77, 0, 81, 0, 84, 0, 0, 0, 88, 0, 0, 86, 84, 0, 91, 0, 88, 0, 86, 0, 83, 0, 79, 0, 81, 84, 81, 84, 88, 0, 84, 0, 86, 0, 83, 0, 86, 0, 0, 0];

export function gameSound(air = speaker(), hush = isQuiet) {
  if (!air) return { play() {}, tick() {}, music() {}, stop() {}, sync() {} };
  const out = air.createGain(); const press = air.createDynamicsCompressor(); press.threshold.value = -14; press.ratio.value = 5;
  const [songs, effects] = [air.createGain(), air.createGain()];
  songs.gain.value = 0.0001; effects.gain.value = 2.2; out.gain.value = hush() ? 0 : 0.9;
  songs.connect(press); effects.connect(press); press.connect(out).connect(air.destination);
  // A soft echo makes it feel high up
  const [echo, back, dark] = [air.createDelay(1), air.createGain(), air.createBiquadFilter()];
  echo.delayTime.value = 0.32; back.gain.value = 0.3; dark.type = 'lowpass'; dark.frequency.value = 1800;
  echo.connect(dark).connect(back).connect(echo); dark.connect(press);
  const wet = (bus, much) => { const g = air.createGain(); g.gain.value = much; bus.connect(g).connect(echo); }; wet(songs, 0.2); wet(effects, 0.16);
  const hiss = air.createBuffer(1, air.sampleRate, air.sampleRate); const data = hiss.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = random() * 2 - 1;

  function tone(bus, m, at, { long = 0.3, loud = 0.2, kind = 'sine', to = 0, soft = 0.006, cut = 0 } = {}) {
    const [o, g] = [air.createOscillator(), air.createGain()];
    o.type = kind; o.frequency.setValueAtTime(hz(m), at); if (to) o.frequency.exponentialRampToValueAtTime(hz(to), at + long * 0.8);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(loud, at + soft); g.gain.exponentialRampToValueAtTime(0.0001, at + max(long, soft + 0.02));
    let end = o; if (cut) { end = air.createBiquadFilter(); end.type = 'lowpass'; end.frequency.value = cut; o.connect(end); }
    end.connect(g).connect(bus); o.start(at); o.stop(at + long + 0.05);
  }
  function air2(bus, at, { long = 0.2, loud = 0.1, from = 4000, to = from, kind = 'bandpass', q = 0.8 } = {}) {
    const [s, f, g] = [air.createBufferSource(), air.createBiquadFilter(), air.createGain()];
    s.buffer = hiss; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + long);
    g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    s.connect(f).connect(g).connect(bus); s.start(at, random() * 0.5, long + 0.05);
  }
  const run = (list, at, gap, how) => list.forEach((m, i) => tone(effects, m, at + i * gap, how));
  const STEPS = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]; // hops climb this ladder
  const bell = { long: 0.5, loud: 0.13 };

  const SOUNDS = {
    hop(t, n = 0) { const m = STEPS[n % STEPS.length]; tone(effects, m - 5, t, { long: 0.2, loud: 0.2, to: m + 4 }); tone(effects, m + 12, t + 0.03, { long: 0.25, loud: 0.05 }); air2(effects, t, { long: 0.12, loud: 0.05, from: 900, to: 400 }); },
    spring(t) { tone(effects, 55, t, { long: 0.45, loud: 0.26, kind: 'triangle', to: 84 }); run([72, 76, 79, 84], t + 0.06, 0.055, { long: 0.35, loud: 0.09 }); },
    star(t, n = 0) { const m = [84, 86, 88, 91, 93, 96, 98, 100, 103, 105, 108][min(n, 10)]; tone(effects, m, t, { long: 0.35, loud: 0.1 }); tone(effects, m + 7, t + 0.05, { long: 0.4, loud: 0.06 }); },
    stomp(t) { tone(effects, 62, t, { long: 0.16, loud: 0.3, kind: 'triangle', to: 40 }); air2(effects, t, { long: 0.14, loud: 0.22, from: 2200, to: 500 }); run([79, 84, 88], t + 0.08, 0.06, bell); },
    ouch(t) { tone(effects, 67, t, { long: 0.4, loud: 0.2, kind: 'triangle', to: 48 }); tone(effects, 61, t + 0.05, { long: 0.4, loud: 0.12, kind: 'square', to: 43, cut: 900 }); },
    zap(t) { air2(effects, t, { long: 0.8, loud: 0.55, from: 500, to: 70, kind: 'lowpass' }); air2(effects, t, { long: 0.12, loud: 0.2, from: 6000, to: 1800 }); SOUNDS.ouch(t + 0.05); },
    fall(t) { tone(effects, 79, t, { long: 0.75, loud: 0.2, to: 50 }); run([60, 64, 67], t + 0.7, 0.09, { long: 0.35, loud: 0.12 }); air2(effects, t + 0.6, { long: 0.3, loud: 0.12, from: 500, to: 1500 }); },
    pop(t) { tone(effects, 86, t, { long: 0.1, loud: 0.22, to: 62 }); air2(effects, t, { long: 0.09, loud: 0.18, from: 5000, to: 2000 }); },
    puff(t) { air2(effects, t, { long: 0.35, loud: 0.12, from: 1500, to: 300 }); },
    heart(t) { run([72, 76, 79, 84, 88], t, 0.07, { long: 0.55, loud: 0.15 }); },
    gift(t) { run([67, 72, 76, 79, 84], t, 0.055, { long: 0.4, loud: 0.12, kind: 'triangle' }); air2(effects, t, { long: 0.4, loud: 0.05, from: 5000, to: 9000 }); },
    fly(t) { SOUNDS.gift(t); air2(effects, t, { long: 1.6, loud: 0.16, from: 300, to: 2400 }); tone(effects, 60, t, { long: 1.4, loud: 0.1, to: 84 }); },
    rain(t) { run([96, 93, 100, 91, 98, 103, 96, 105], t, 0.08, { long: 0.6, loud: 0.07 }); },
    wind(t) { air2(effects, t, { long: 1.6, loud: 0.16, from: 350, to: 900, q: 2 }); },
    record(t) { run([79, 79, 79, 84], t, 0.1, { long: 0.3, loud: 0.13, kind: 'triangle' }); run([88, 91, 96], t + 0.42, 0.1, { long: 0.8, loud: 0.13 }); },
    over(t) { run([79, 76, 72, 67], t + 0.8, 0.2, { long: 0.6, loud: 0.15, kind: 'triangle' }); tone(effects, 48, t + 1.6, { long: 1.2, loud: 0.2 }); },
    tap(t) { run([76, 84], t, 0.06, { long: 0.25, loud: 0.13 }); },
  };

  // ---------- the tune ----------
  let [on, step, next] = [false, 0, 0];
  function bar(t, high) {
    const at = step % 64; const chord = CHORDS[at >> 3]; const in8 = at % 8; const second = (step >> 6) % 2;
    const lead = (second ? SECOND : FIRST)[at];
    if (lead) { tone(songs, lead, t, { long: 0.42, loud: 0.13, kind: 'triangle', cut: 3200 }); tone(songs, lead + 12, t, { long: 0.2, loud: 0.02 }); }
    if (in8 % 4 === 0) tone(songs, chord[0] - (in8 ? 0 : 12), t, { long: 0.5, loud: 0.26, kind: 'triangle', cut: 700 });
    if (in8 === 0) for (const m of chord.slice(1)) for (const off of [-0.06, 0.06]) tone(songs, m + off, t, { long: 1.9, loud: 0.028, kind: 'sawtooth', soft: 0.25, cut: 900 });
    if (high > 0.08) tone(songs, chord[1 + (at % 3)] + 12, t, { long: 0.16, loud: 0.045 });
    if (high > 0.18 && in8 % 2) air2(songs, t, { long: 0.05, loud: 0.05, from: 9000, kind: 'highpass' });
    if (high > 0.3 && in8 % 4 === 0) tone(songs, 52, t, { long: 0.16, loud: 0.34, to: 30 });
    if (high > 0.45 && in8 % 4 === 2) air2(songs, t, { long: 0.12, loud: 0.1, from: 1900 });
    step += 1;
  }
  return {
    play(name, n) { if (hush() || air.state === 'suspended') return; SOUNDS[name]?.(air.currentTime + 0.005, n); },
    music(yes) { on = yes; next = air.currentTime + 0.08; const g = songs.gain; g.cancelScheduledValues(air.currentTime); g.setTargetAtTime(yes ? 1.1 : 0.0001, air.currentTime, yes ? 0.15 : 0.12); },
    fresh() { step = 0; },
    // Called with every picture. `high` goes from 0 to 1 and brings more instruments and more speed.
    tick(high) {
      if (!on || hush()) return;
      if (next < air.currentTime) next = air.currentTime + 0.05;
      while (next < air.currentTime + 0.18) { bar(next, high); next += 30 / (106 + 34 * high); }
    },
    sync() { out.gain.setTargetAtTime(hush() ? 0 : 0.9, air.currentTime, 0.03); },
    stop() { on = false; out.gain.setTargetAtTime(0, air.currentTime, 0.05); setTimeout(() => out.disconnect(), 400); },
    bar, SOUNDS,
  };
}

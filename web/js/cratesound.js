// The music and sounds of Chintu's Crate Bash. Everything is made here while he runs, there are no sound files.
// Each place has its own tune; the music gets quicker and fuller the harder it is.
const { min, max, floor, random } = Math;
const MAJOR = [0, 2, 4, 7, 9]; const MINOR = [0, 3, 5, 7, 10]; const HIJAZ = [0, 1, 4, 5, 7, 8, 10];
const _ = null;
// lead: 32 steps, bass: 16 steps, in tones of the scale. `a` is the voice of the tune.
const SONGS = [
  { root: 62, scale: MAJOR, bpm: 118, a: 'marimba', lead: [5, 5, _, 6, 7, _, 6, _, 8, _, 7, 6, 5, _, 3, _, 4, 4, _, 5, 6, _, 5, _, 7, 6, 5, 4, 3, _, _, _], bass: [0, _, 0, _, 3, _, _, 3, 1, _, 1, _, 3, _, 4, _] }, // morning bazaar
  { root: 59, scale: HIJAZ, bpm: 112, a: 'reed', lead: [7, _, 7, 8, 9, _, _, 8, 7, _, 9, _, 11, _, _, _, 10, _, 9, 8, 9, _, 7, _, 8, 7, 5, _, 7, _, _, _], bass: [0, _, _, 0, _, 0, 4, _, 1, _, _, 1, _, 1, 4, _] }, // evening bazaar
  { root: 64, scale: MINOR, bpm: 108, a: 'steel', lead: [5, _, 7, _, 8, _, _, 7, 5, _, 4, _, 5, _, _, _, 3, _, 5, _, 6, _, _, 5, 4, _, 3, _, 2, _, _, _], bass: [0, _, _, _, 3, _, 0, _, 1, _, _, _, 4, _, 2, _] }, // night bazaar
];
const BOSS = { root: 50, scale: HIJAZ, bpm: 146, a: 'reed', lead: [7, 7, _, 8, 7, _, 5, _, 7, 7, _, 9, 8, _, 7, _, 7, 7, _, 8, 10, _, 9, _, 8, _, 7, _, 5, 4, 1, _], bass: [0, _, 0, 0, _, 0, 1, _, 0, _, 0, 0, _, 4, 1, _] };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const tone = (song, n) => { const s = song.scale; return song.root + 12 * floor(n / s.length) + s[((n % s.length) + s.length) % s.length]; };

// `air` is given only by the tests
export function sounds({ quiet = false, air = null } = {}) {
  let [out, music, noise] = [null, null, null]; let off = quiet; let next = 0; let step = 0; let song = SONGS[0]; let hard = 0; let playing = false; let low = 0;
  function build() {
    const squeeze = air.createDynamicsCompressor(); squeeze.threshold.value = -14; squeeze.ratio.value = 6; squeeze.attack.value = 0.004; squeeze.release.value = 0.16;
    out = air.createGain(); out.gain.value = 1.9; out.connect(squeeze).connect(air.destination); music = air.createGain(); music.gain.value = 0.48; music.connect(out);
    noise = air.createBuffer(1, air.sampleRate, air.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = random() * 2 - 1;
  }
  if (air) build();
  const live = () => air && out && !off;
  // One voice: a wave that starts quickly and fades. `to` slides to another height.
  function voice(f, t, { kind = 'sine', loud = 0.2, long = 0.3, to = 0, soft = 0.006, into = out } = {}) {
    const o = air.createOscillator(); const g = air.createGain(); o.type = kind; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(max(20, to), t + long * 0.85);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(into); o.start(t); o.stop(t + long + 0.02);
  }
  function hiss(t, { from = 4000, to = from, long = 0.1, loud = 0.15, kind = 'bandpass', q = 1, into = out } = {}) {
    const n = air.createBufferSource(); const f = air.createBiquadFilter(); const g = air.createGain(); n.buffer = noise; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + long); n.connect(f).connect(g).connect(into); n.start(t, random() * 0.6); n.stop(t + long + 0.02);
  }
  const VOICES = {
    marimba(f, t, l) { voice(f, t, { loud: 0.2 * l, long: 0.28, into: music }); voice(f * 4, t, { loud: 0.05 * l, long: 0.07, into: music }); },
    steel(f, t, l) { voice(f, t, { loud: 0.17 * l, long: 0.5, into: music }); voice(f * 2, t, { loud: 0.09 * l, long: 0.34, into: music }); voice(f * 3.01, t, { loud: 0.03 * l, long: 0.16, into: music }); },
    reed(f, t, l) { voice(f, t, { kind: 'triangle', loud: 0.19 * l, long: 0.26, soft: 0.02, into: music }); voice(f * 1.005, t, { kind: 'square', loud: 0.022 * l, long: 0.2, soft: 0.02, into: music }); },
  };
  function one(t) { // one step of the tune
    const [n, b] = [song.lead[step % 32], song.bass[step % 16]]; const full = hard > 0.25 || song === BOSS; const round_ = floor(step / 32) % 4;
    if (n !== _) { VOICES[song.a](hz(tone(song, n) + (round_ === 2 ? 12 : 0)), t, round_ === 2 ? 0.7 : 1); if (hard > 0.55 && round_ === 3) VOICES[song.a](hz(tone(song, n + 2)), t, 0.5); }
    if (b !== _) voice(hz(tone(song, b) - 12), t, { kind: 'triangle', loud: 0.24, long: 0.24, into: music });
    if (step % 8 === 0 || (full && step % 8 === 5)) voice(130, t, { to: 46, loud: 0.34, long: 0.14, into: music });
    if (step % 8 === 4) hiss(t, { from: 1800, long: 0.09, loud: 0.12, q: 0.7, into: music });
    if (step % 2 === 0 || full) hiss(t, { from: 8500, long: 0.035, loud: step % 4 === 2 ? 0.075 : 0.035, kind: 'highpass', into: music });
    step += 1;
  }
  const run = (list, gap, more) => list.forEach((n, i) => voice(hz(n), air.currentTime + i * gap, { loud: 0.14, long: 0.22, ...more }));
  const EFFECTS = {
    star: (n = 0) => { const t = air.currentTime; const f = hz(tone(SONGS[0], 10 + min(n, 10))); voice(f, t, { loud: 0.15, long: 0.16 }); voice(f * 1.5, t + 0.04, { loud: 0.07, long: 0.2 }); },
    jump: () => voice(300, air.currentTime, { to: 720, loud: 0.24, long: 0.2, kind: 'triangle' }),
    throw: () => hiss(air.currentTime, { from: 900, to: 3600, long: 0.13, loud: 0.5, q: 1.2 }), land: () => voice(150, air.currentTime, { to: 70, loud: 0.12, long: 0.08 }),
    beat: () => { const t = air.currentTime; voice(520, t, { to: 160, loud: 0.17, long: 0.16, kind: 'triangle' }); hiss(t, { from: 2600, to: 700, long: 0.12, loud: 0.13 }); voice(hz(84), t + 0.07, { loud: 0.09, long: 0.2 }); },
    gift: () => run([67, 72, 76, 79, 84, 88], 0.055),
   
   
    heart: () => run([72, 76, 79, 84], 0.09, { long: 0.45, loud: 0.15 }),
    spring: () => { voice(180, air.currentTime, { to: 900, loud: 0.2, long: 0.36 }); voice(186, air.currentTime + 0.03, { to: 940, loud: 0.1, long: 0.36, kind: 'triangle' }); },
    ouch: () => { const t = air.currentTime; voice(330, t, { to: 90, loud: 0.36, long: 0.34, kind: 'triangle' }); hiss(t, { from: 900, to: 200, long: 0.16, loud: 0.26 }); low = t + 0.7; },
    pop: () => { voice(900, air.currentTime, { to: 260, loud: 0.3, long: 0.13 }); hiss(air.currentTime, { from: 5000, long: 0.05, loud: 0.16 }); },
    fall: () => { voice(800, air.currentTime, { to: 130, loud: 0.17, long: 0.5 }); hiss(air.currentTime + 0.42, { from: 1300, to: 420, long: 0.4, loud: 0.26, q: 0.6 }); },
    big: () => { run([60, 64, 67, 72, 76, 79, 84, 88], 0.05, { kind: 'triangle', loud: 0.17, long: 0.3 }); hiss(air.currentTime, { from: 500, to: 7000, long: 0.5, loud: 0.12 }); },
    record: () => run([72, 72, 72, 76, 79, 84], 0.1, { long: 0.36, loud: 0.16, kind: 'triangle' }),
    boss: () => { for (const i of [0, 1, 2]) voice(110 - i * 12, air.currentTime + i * 0.2, { to: 62, loud: 0.28, long: 0.24, kind: 'triangle' }); }, spit: () => voice(240, air.currentTime, { to: 110, loud: 0.26, long: 0.14, kind: 'triangle' }), knock: () => { voice(210, air.currentTime, { to: 480, loud: 0.34, long: 0.12, kind: 'triangle' }); hiss(air.currentTime, { from: 1500, long: 0.06, loud: 0.2 }); },
    bossdown: () => { hiss(air.currentTime, { from: 1600, to: 90, long: 0.7, loud: 0.3, kind: 'lowpass' }); run([60, 67, 72, 76, 79, 84, 88, 91], 0.08, { long: 0.4, loud: 0.15, kind: 'triangle' }); },
    tired: () => run([72, 71, 67, 64, 60], 0.17, { long: 0.42, loud: 0.17, kind: 'triangle' }), grab: () => { voice(260, air.currentTime, { to: 520, loud: 0.26, long: 0.12, kind: 'triangle' }); hiss(air.currentTime, { from: 1400, long: 0.05, loud: 0.2 }); }, hide: () => { voice(190, air.currentTime, { to: 95, loud: 0.34, long: 0.12, kind: 'triangle' }); hiss(air.currentTime, { from: 700, long: 0.07, loud: 0.3 }); }, tok: () => voice(700, air.currentTime, { to: 420, loud: 0.26, long: 0.08, kind: 'triangle' }),
    wood: () => { const t = air.currentTime; hiss(t, { from: 1900, to: 500, long: 0.14, loud: 0.5, q: 0.8 }); for (const i of [0, 1, 2]) voice(330 - i * 60, t + i * 0.035, { to: 150, loud: 0.18, long: 0.07, kind: 'triangle' }); }, stomp: () => { voice(120, air.currentTime, { to: 40, loud: 0.5, long: 0.25 }); hiss(air.currentTime, { from: 400, to: 120, long: 0.2, loud: 0.35, kind: 'lowpass' }); }, free: () => run([79, 83, 86, 91], 0.07, { loud: 0.13, long: 0.28 }),
    press: () => voice(620, air.currentTime, { to: 880, loud: 0.22, long: 0.09 }),
  };
  return {
    // A browser allows sound only after the person has pressed something
    wake() { if (off) return; try { if (!air) { air = new (window.AudioContext || window.webkitAudioContext)(); build(); } if (air.state !== 'running') air.resume(); } catch { air = null; /* no sound here */ } },
    quiet(v) { off = v; if (v) air?.suspend?.(); else this.wake(); },
    rest() { air?.suspend?.(); }, end() { try { air?.close?.(); } catch { /* closed */ } air = null; out = null; },
    play(name, n) { if (live() && air.state === 'running') EFFECTS[name]?.(n); },
    // which tune: the time of the day, or a king
    song(place, { boss = false, level = 0 } = {}) { hard = level; const now = boss ? BOSS : SONGS[place % SONGS.length]; if (now !== song) { song = now; step = 0; } },
    start() { playing = true; step = 0; next = 0; }, stop() { playing = false; },
    tick(ahead = 0.14) { if (!live() || !playing || (air.state !== 'running' && ahead < 1)) return; const now = air.currentTime; if (next < now) next = now + 0.04; music.gain.setTargetAtTime(now < low ? 0.16 : 0.48, now, 0.05); while (next < now + ahead) { one(next); next += 60 / (song.bpm * (1 + hard * 0.22)) / 4; } },
  };
}

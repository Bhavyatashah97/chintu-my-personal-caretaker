// The music and sounds of Chintu Commando. Everything is made here while he plays, there are no sound files.
// Each place has its own tune; the music gets quicker and fuller the harder it is.
const { min, max, floor, random } = Math;
const MAJOR = [0, 2, 4, 7, 9]; const MINOR = [0, 3, 5, 7, 10]; const HIJAZ = [0, 1, 4, 5, 7, 8, 10];
const _ = null;
// lead: 32 steps, bass: 16 steps, in tones of the scale. `a` is the voice of the tune. All tunes are marches, made for this game.
const SONGS = [
  { root: 57, scale: MINOR, bpm: 138, a: 'brass', lead: [5, _, 5, 5, 7, _, 5, _, 8, _, 7, 5, 4, _, _, _, 5, _, 5, 5, 7, _, 8, _, 9, 8, 7, _, 5, _, _, _], bass: [0, _, 0, 0, _, 0, 3, _, 1, _, 1, 1, _, 1, 2, _] }, // cola jungle
  { root: 62, scale: MINOR, bpm: 132, a: 'neon', lead: [7, _, _, 8, _, _, 5, _, 7, _, _, 9, _, 8, _, _, 5, _, _, 7, _, _, 4, _, 3, _, 4, _, 5, _, _, _], bass: [0, 0, _, 0, 0, _, 0, 3, 2, 2, _, 2, 1, _, 1, 4] }, // junk city
  { root: 55, scale: HIJAZ, bpm: 142, a: 'reed', lead: [7, 7, _, 8, 7, _, 5, _, 4, _, 5, _, 7, _, _, _, 9, _, 8, 7, 8, _, 7, 5, 4, 5, 4, 1, 0, _, _, _], bass: [0, _, _, 0, _, 0, 4, _, 0, _, _, 0, _, 1, 4, _] }, // fry factory
];
const BOSS = { root: 50, scale: MINOR, bpm: 156, a: 'brass', lead: [5, 5, _, 6, _, 5, _, _, 8, _, 7, _, 6, _, 5, _, 5, 5, _, 6, _, 8, _, _, 10, _, 9, _, 8, _, 6, _], bass: [0, 0, _, 0, 0, _, 0, _, 1, 1, _, 1, 3, _, 2, _] };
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
    brass(f, t, l) { voice(f, t, { kind: 'sawtooth', loud: 0.075 * l, long: 0.24, soft: 0.02, into: music }); voice(f / 2, t, { kind: 'triangle', loud: 0.16 * l, long: 0.26, soft: 0.015, into: music }); },
    neon(f, t, l) { voice(f, t, { kind: 'square', loud: 0.05 * l, long: 0.2, into: music }); voice(f * 2.005, t, { loud: 0.09 * l, long: 0.34, into: music }); },
    reed(f, t, l) { voice(f, t, { kind: 'triangle', loud: 0.19 * l, long: 0.26, soft: 0.02, into: music }); voice(f * 1.005, t, { kind: 'square', loud: 0.022 * l, long: 0.2, soft: 0.02, into: music }); },
  };
  function one(t) { // one step of the tune
    const [n, b] = [song.lead[step % 32], song.bass[step % 16]]; const full = hard > 0.25 || song === BOSS; const round_ = floor(step / 32) % 4;
    if (n !== _) { VOICES[song.a](hz(tone(song, n) + (round_ === 2 ? 12 : 0)), t, round_ === 2 ? 0.7 : 1); if (hard > 0.55 && round_ === 3) VOICES[song.a](hz(tone(song, n + 2)), t, 0.5); }
    if (b !== _) voice(hz(tone(song, b) - 12), t, { kind: 'triangle', loud: 0.24, long: 0.24, into: music });
    if (step % 8 === 0 || (full && step % 8 === 5)) voice(130, t, { to: 46, loud: 0.34, long: 0.14, into: music });
    if (step % 8 === 4) hiss(t, { from: 1800, long: 0.09, loud: 0.12, q: 0.7, into: music });
    if (step % 2 === 0 || full) hiss(t, { from: 8500, long: 0.035, loud: step % 4 === 2 ? 0.075 : 0.035, kind: 'highpass', into: music });
    if ([2, 6, 7, 10, 14, 15].includes(step % 16)) hiss(t, { from: 2600, long: 0.05, loud: 0.05, q: 0.6, into: music }); // the little marching drum
    step += 1;
  }
  const run = (list, gap, more) => list.forEach((n, i) => voice(hz(n), air.currentTime + i * gap, { loud: 0.14, long: 0.22, ...more }));
  const GUN = { lemon: () => voice(900, air.currentTime, { to: 420, loud: 0.07, long: 0.08, kind: 'triangle' }), chilli: () => { hiss(air.currentTime, { from: 3000, to: 900, long: 0.1, loud: 0.13 }); voice(520, air.currentTime, { to: 220, loud: 0.08, long: 0.1, kind: 'triangle' }); }, corn: () => voice(1300, air.currentTime, { to: 800, loud: 0.05, long: 0.045, kind: 'square' }), coconut: () => voice(210, air.currentTime, { to: 80, loud: 0.26, long: 0.16, kind: 'triangle' }), carrot: () => hiss(air.currentTime, { from: 700, to: 2600, long: 0.16, loud: 0.16 }) };
  let lastTick = 0;
  const EFFECTS = {
    shot: (gun) => GUN[gun](), tick: () => { if (air.currentTime - lastTick < 0.05) return; lastTick = air.currentTime; voice(1500, air.currentTime, { to: 900, loud: 0.035, long: 0.04, kind: 'square' }); },
    boom: () => { const t = air.currentTime; hiss(t, { from: 1400, to: 70, long: 0.42, loud: 0.34, kind: 'lowpass' }); voice(120, t, { to: 34, loud: 0.32, long: 0.32 }); },
    tadka: () => { const t = air.currentTime; hiss(t, { from: 900, to: 9000, long: 0.9, loud: 0.34, q: 0.5 }); hiss(t + 0.05, { from: 1500, to: 60, long: 0.8, loud: 0.4, kind: 'lowpass' }); voice(90, t, { to: 30, loud: 0.4, long: 0.6 }); run([60, 67, 72, 79, 84], 0.05, { kind: 'triangle' }); },
    full: () => run([72, 79, 84, 91], 0.06, { loud: 0.13, kind: 'triangle' }), cannon: () => { voice(170, air.currentTime, { to: 45, loud: 0.34, long: 0.24, kind: 'triangle' }); hiss(air.currentTime, { from: 900, to: 200, long: 0.16, loud: 0.2 }); }, thud: () => { voice(100, air.currentTime, { to: 32, loud: 0.42, long: 0.3 }); hiss(air.currentTime, { from: 500, to: 90, long: 0.22, loud: 0.3, kind: 'lowpass' }); },
    star: (n = 0) => { const t = air.currentTime; const f = hz(tone(SONGS[0], 10 + min(n, 10))); voice(f, t, { loud: 0.15, long: 0.16 }); voice(f * 1.5, t + 0.04, { loud: 0.07, long: 0.2 }); },
    jump: () => voice(300, air.currentTime, { to: 720, loud: 0.24, long: 0.2, kind: 'triangle' }), hop: () => voice(420, air.currentTime, { to: 1000, loud: 0.24, long: 0.18, kind: 'triangle' }),
    throw: () => hiss(air.currentTime, { from: 900, to: 3600, long: 0.13, loud: 0.5, q: 1.2 }), land: () => voice(150, air.currentTime, { to: 70, loud: 0.12, long: 0.08 }),
    beat: () => { const t = air.currentTime; voice(520, t, { to: 160, loud: 0.17, long: 0.16, kind: 'triangle' }); hiss(t, { from: 2600, to: 700, long: 0.12, loud: 0.13 }); voice(hz(84), t + 0.07, { loud: 0.09, long: 0.2 }); },
    crack: () => { hiss(air.currentTime, { from: 3200, to: 1200, long: 0.08, loud: 0.24 }); run([72, 76, 79], 0.06); }, gift: () => run([67, 72, 76, 79, 84, 88], 0.055),
    fruit: () => { const t = air.currentTime; hiss(t, { from: 2400, long: 0.05, loud: 0.18 }); voice(hz(76), t + 0.03, { loud: 0.12, long: 0.14 }); voice(hz(83), t + 0.1, { loud: 0.12, long: 0.2 }); },
    water: () => { for (const [i, f] of [500, 700, 950].entries()) voice(f, air.currentTime + i * 0.07, { to: f * 1.7, loud: 0.13, long: 0.1 }); },
    heart: () => run([72, 76, 79, 84], 0.09, { long: 0.45, loud: 0.15 }), fly: () => run([84, 88, 91, 96, 91, 96], 0.05, { loud: 0.09 }), times: (n = 2) => run([67 + n * 2, 72 + n * 2, 79 + n * 2], 0.07, { kind: 'triangle' }),
    spring: () => { voice(180, air.currentTime, { to: 900, loud: 0.2, long: 0.36 }); voice(186, air.currentTime + 0.03, { to: 940, loud: 0.1, long: 0.36, kind: 'triangle' }); },
    ouch: () => { const t = air.currentTime; voice(330, t, { to: 90, loud: 0.36, long: 0.34, kind: 'triangle' }); hiss(t, { from: 900, to: 200, long: 0.16, loud: 0.26 }); low = t + 0.7; }, noboard: () => { run([71, 67, 62], 0.06, { kind: 'triangle' }); hiss(air.currentTime, { from: 700, long: 0.12, loud: 0.2 }); },
    pop: () => { voice(900, air.currentTime, { to: 260, loud: 0.3, long: 0.13 }); hiss(air.currentTime, { from: 5000, long: 0.05, loud: 0.16 }); },
    fall: () => { voice(800, air.currentTime, { to: 130, loud: 0.17, long: 0.5 }); hiss(air.currentTime + 0.42, { from: 1300, to: 420, long: 0.4, loud: 0.26, q: 0.6 }); }, small: () => run([84, 79, 76, 72], 0.06, { loud: 0.1 }),
    big: () => { run([60, 64, 67, 72, 76, 79, 84, 88], 0.05, { kind: 'triangle', loud: 0.17, long: 0.3 }); hiss(air.currentTime, { from: 500, to: 7000, long: 0.5, loud: 0.12 }); },
    place: () => run([79, 84, 91], 0.1, { long: 0.5, loud: 0.1 }), record: () => run([72, 72, 72, 76, 79, 84], 0.1, { long: 0.36, loud: 0.16, kind: 'triangle' }),
    boss: () => { for (const i of [0, 1, 2]) voice(110 - i * 12, air.currentTime + i * 0.2, { to: 62, loud: 0.28, long: 0.24, kind: 'triangle' }); }, spit: () => voice(240, air.currentTime, { to: 110, loud: 0.26, long: 0.14, kind: 'triangle' }), knock: () => { voice(210, air.currentTime, { to: 480, loud: 0.34, long: 0.12, kind: 'triangle' }); hiss(air.currentTime, { from: 1500, long: 0.06, loud: 0.2 }); },
    bossdown: () => { hiss(air.currentTime, { from: 1600, to: 90, long: 0.7, loud: 0.3, kind: 'lowpass' }); run([60, 67, 72, 76, 79, 84, 88, 91], 0.08, { long: 0.4, loud: 0.15, kind: 'triangle' }); },
    tired: () => run([72, 71, 67, 64, 60], 0.17, { long: 0.42, loud: 0.17, kind: 'triangle' }), press: () => voice(620, air.currentTime, { to: 880, loud: 0.22, long: 0.09 }),
  };
  return {
    // A browser allows sound only after the person has pressed something
    wake() { if (off) return; try { if (!air) { air = new (window.AudioContext || window.webkitAudioContext)(); build(); } if (air.state !== 'running') air.resume(); } catch { air = null; /* no sound here */ } },
    quiet(v) { off = v; if (v) air?.suspend?.(); else this.wake(); },
    rest() { air?.suspend?.(); }, end() { try { air?.close?.(); } catch { /* closed */ } air = null; out = null; },
    play(name, n) { if (live() && air.state === 'running') EFFECTS[name]?.(n); },
    // which tune: a place, the big one
    song(place, { boss = false, level = 0 } = {}) { hard = level; const now = boss ? BOSS : SONGS[place % SONGS.length]; if (now !== song) { song = now; step = 0; } },
    start() { playing = true; step = 0; next = 0; }, stop() { playing = false; },
    tick(ahead = 0.14) { if (!live() || !playing || (air.state !== 'running' && ahead < 1)) return; const now = air.currentTime; if (next < now) next = now + 0.04; music.gain.setTargetAtTime(now < low ? 0.16 : 0.48, now, 0.05); while (next < now + ahead) { one(next); next += 60 / (song.bpm * (1 + hard * 0.22)) / 4; } },
  };
}

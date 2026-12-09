/* Sound for the site: synthesized sound effects + ambient music (Web Audio) and Akari's voice (Web Speech). */
(() => {
'use strict';

/* ---------- Web Audio ---------- */
let ctx = null, master, sfxGain, musicGain, unlocked = false;
let sfxOn = true, musicOn = false, muted = false, ducked = false, musicTimer = null;

function ensure() {
  if (!unlocked) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = .55; sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    const dly = ctx.createDelay(1); dly.delayTime.value = .37;
    const fb = ctx.createGain(); fb.gain.value = .36;
    const wet = ctx.createGain(); wet.gain.value = .32;
    musicGain.connect(lp); lp.connect(master);
    lp.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function tone({ f = 440, type = 'sine', t = 0, dur = .2, vol = .2, attack = .006, glide = 0, dest = null }) {
  const c = ensure(); if (!c) return;
  const now = c.currentTime + t;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, now);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, now + dur);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(vol, now + attack);
  g.gain.exponentialRampToValueAtTime(.0001, now + dur);
  o.connect(g); g.connect(dest || sfxGain);
  o.start(now); o.stop(now + dur + .05);
}
function whoosh(dur = .38, vol = .045) {
  const c = ensure(); if (!c) return;
  const now = c.currentTime;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9;
  bp.frequency.setValueAtTime(350, now); bp.frequency.exponentialRampToValueAtTime(2600, now + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + dur * .45); g.gain.linearRampToValueAtTime(0, now + dur);
  src.connect(bp); bp.connect(g); g.connect(sfxGain); src.start(now);
}

const SOUNDS = {
  tap: () => tone({ f: 1150, dur: .06, vol: .09 }),
  select: () => { tone({ f: mtof(81), type: 'triangle', dur: .12, vol: .12 }); tone({ f: mtof(88), dur: .1, vol: .04, t: .02 }); },
  correct: () => {
    [76, 83, 88].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', t: i * .085, dur: .55, vol: .17 }));
    tone({ f: mtof(100), t: .17, dur: .45, vol: .04 });
  },
  wrong: () => {
    tone({ f: 233, type: 'triangle', dur: .24, vol: .2, glide: 196 });
    tone({ f: 175, type: 'triangle', t: .17, dur: .42, vol: .2, glide: 147 });
  },
  points: () => [88, 91, 95, 100].forEach((m, i) => tone({ f: mtof(m), t: .3 + i * .05, dur: .28, vol: .05 })),
  hint: () => { tone({ f: mtof(81), dur: .5, vol: .1 }); tone({ f: mtof(88), t: .11, dur: .6, vol: .07 }); },
  page: () => whoosh(),
  rankup: () => [72, 76, 79, 84, 88].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', t: .5 + i * .09, dur: .7, vol: .13 })),
  win: () => [72, 76, 79, 84, 91].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', t: i * .12, dur: .9, vol: .13 })),
  meh: () => [72, 69, 65].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', t: i * .16, dur: .6, vol: .12 })),
  blip: (p = 1) => tone({ f: (640 + Math.random() * 110) * p, type: 'square', dur: .04, vol: .035 }),
};
function play(name, arg) { if (!sfxOn || muted || !SOUNDS[name]) return; SOUNDS[name](arg); }

/* ---------- ambient music: slow evening chords + music-box notes ---------- */
const CHORDS = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]; // Fmaj7 Em7 Dm7 Cmaj7
const BELLS = [72, 74, 76, 79, 81, 84, 86, 88];
let nextChord = 0, nextBell = 0, chordIdx = 0;
function pad(f, t, dur, v) {
  [-4, 4].forEach((cents, k) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = k ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = cents;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.022 * v, t + 2.6);
    g.gain.setValueAtTime(.022 * v, t + dur - 2.6);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + dur + .1);
  });
}
function bell(f, t) {
  [[1, .045], [2, .012]].forEach(([mul, v]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + 1.9);
  });
}
function schedule() {
  const now = ctx.currentTime;
  while (nextChord < now + 1.2) {
    const ch = CHORDS[chordIdx++ % CHORDS.length];
    ch.forEach(m => pad(mtof(m), nextChord, 9, 1));
    pad(mtof(ch[0] - 12), nextChord, 9, .8);
    nextChord += 8;
  }
  while (nextBell < now + 1.2) {
    if (Math.random() < .5) bell(mtof(BELLS[Math.floor(Math.random() * BELLS.length)]), nextBell);
    nextBell += [.5, .75, 1, 1.5][Math.floor(Math.random() * 4)];
  }
}
function musicLevel() {
  const c = ensure(); if (!c) return;
  const target = musicOn && !muted ? (ducked ? .3 : .85) : 0;
  musicGain.gain.cancelScheduledValues(c.currentTime);
  musicGain.gain.setTargetAtTime(target, c.currentTime, ducked ? .25 : .9);
  if (musicOn && !muted && !musicTimer) {
    nextChord = nextBell = c.currentTime + .15;
    schedule(); musicTimer = setInterval(schedule, 300);
  }
  if ((!musicOn || muted) && musicTimer) {
    clearInterval(musicTimer); musicTimer = null;
  }
}

function unlock() {
  if (unlocked) return;
  unlocked = true;
  ensure();
  musicLevel();
}
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, unlock, { capture: true }));

window.Sfx = {
  play,
  setSfx(on) { sfxOn = on; },
  setMusic(on) { musicOn = on; musicLevel(); },
  setMuted(on) { muted = on; musicLevel(); },
  duck(on) { ducked = on; if (ctx) musicLevel(); },
  get unlocked() { return unlocked; },
};

/* ---------- Akari's voice ---------- */
const synth = window.speechSynthesis;
const PREF = ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Ana', 'Samantha', 'Google UK English Female', 'Microsoft Zira', 'Karen', 'Tessa', 'Moira', 'Victoria', 'Fiona', 'Allison', 'Ava'];
// [pitch, rate] per mood
const PROSODY = {
  neutral: [1.18, 1.04], smug: [1.08, .98], happy: [1.3, 1.08], annoyed: [1.04, 1.13],
  flustered: [1.4, 1.17], proud: [1.24, 1.02], thinking: [1.12, .95], sigh: [.98, .9],
};
let voices = [], chosen = null, preferred = '', token = 0, listeners = [];

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
  pick();
  listeners.forEach(fn => fn());
}
function pick() {
  chosen = voices.find(v => v.name === preferred)
    || PREF.map(p => voices.find(v => v.name.startsWith(p))).find(Boolean)
    || voices.find(v => /female/i.test(v.name))
    || voices.find(v => /en-US/i.test(v.lang))
    || voices[0] || null;
}
if (synth) {
  loadVoices();
  synth.addEventListener ? synth.addEventListener('voiceschanged', loadVoices) : (synth.onvoiceschanged = loadVoices);
}

function setTalking(on) {
  document.body.classList.toggle('talking', on);
  window.Sfx.duck(on);
}
function chunks(text) {
  const parts = text.match(/[^.!?…]+[.!?…]*["”’)]*\s*/g) || [text];
  const out = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + p).length > 180 && cur) { out.push(cur.trim()); cur = ''; }
    cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function speak(text, mood = 'neutral') {
  if (!synth || !text) return;
  const my = ++token;
  synth.cancel();
  // Chrome sometimes drops speech queued in the same tick as cancel()
  setTimeout(() => {
    if (my !== token) return;
    const [pitch, rate] = PROSODY[mood] || PROSODY.neutral;
    const list = chunks(text);
    list.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-US';
      u.pitch = pitch; u.rate = rate; u.volume = 1;
      if (i === 0) u.onstart = () => { if (my === token) setTalking(true); };
      if (i === list.length - 1) u.onend = () => { if (my === token) setTalking(false); };
      u.onerror = () => { if (my === token) setTalking(false); };
      synth.speak(u);
    });
  }, 70);
}
function stop() { token++; if (synth) synth.cancel(); setTalking(false); }

window.Voice = {
  supported: !!synth,
  speak, stop,
  list: () => voices.map(v => v.name),
  current: () => (chosen ? chosen.name : ''),
  setPreferred(name) { preferred = name || ''; pick(); },
  onList(fn) { listeners.push(fn); },
};
})();

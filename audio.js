/* Sound for the site: synthesized sound effects + ambient music (Web Audio), and the tutor's voice:
   a natural neural voice (Kokoro, run on-device in voice-worker.js) with the browser's speech voice as fallback. */
(() => {
'use strict';

/* ---------- Web Audio ---------- */
let ctx = null, master, sfxGain, musicGain, voiceGain, analyser, unlocked = false;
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
    voiceGain = ctx.createGain(); voiceGain.gain.value = 1;
    analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    voiceGain.connect(analyser); voiceGain.connect(master);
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
  voice() { const c = ensure(); return c ? { ctx: c, dest: voiceGain, analyser } : null; },
};

/* ---------- the tutor's voice ---------- */
const synth = window.speechSynthesis;
// browser voices, best first: neural "Natural/Online" voices sound far better than the classic ones
const RANK = [/natural/i, /online/i, /neural/i, /premium/i, /enhanced/i, /google/i];
const MASC = ['Microsoft Andrew', 'Microsoft Guy', 'Microsoft Brian', 'Microsoft Davis', 'Google UK English Male', 'Microsoft David', 'Daniel', 'Alex', 'Aaron', 'Arthur', 'Fred', 'Rishi', 'Tom'];
const FEM = ['Microsoft Ava', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Emma', 'Google US English', 'Samantha', 'Google UK English Female', 'Microsoft Zira', 'Karen', 'Tessa', 'Moira', 'Victoria', 'Allison'];
// per mood: [pitch, rate] for the browser voice; [playback pitch, speed] for the natural voice
const PROSODY = {
  neutral: [1.12, 1.03], smug: [1.04, .98], happy: [1.24, 1.07], annoyed: [1.0, 1.1],
  flustered: [1.34, 1.15], proud: [1.18, 1.01], thinking: [1.06, .95], sigh: [.94, .9],
};
const NAT = { neutral: [1, 1], smug: [.985, .97], happy: [1.03, 1.05], annoyed: [.99, 1.07], flustered: [1.05, 1.1], proud: [1.015, 1], thinking: [1, .95], sigh: [.97, .9] };
// Kokoro voices, roughly best first
const KOKORO = [
  ['af_heart', 'Heart · warm, expressive (US)'], ['af_bella', 'Bella · bright, lively (US)'], ['af_nicole', 'Nicole · soft, breathy (US)'],
  ['af_aoede', 'Aoede · smooth (US)'], ['af_kore', 'Kore · clear (US)'], ['af_sarah', 'Sarah · friendly (US)'], ['af_sky', 'Sky · light (US)'],
  ['af_nova', 'Nova · calm (US)'], ['af_river', 'River · relaxed (US)'], ['af_alloy', 'Alloy · neutral (US)'], ['af_jessica', 'Jessica · casual (US)'],
  ['bf_emma', 'Emma · British'], ['bf_isabella', 'Isabella · British'], ['bf_alice', 'Alice · British'], ['bf_lily', 'Lily · British'],
  ['am_michael', 'Michael · warm (US)'], ['am_fenrir', 'Fenrir · deep (US)'], ['am_puck', 'Puck · playful (US)'], ['am_echo', 'Echo · even (US)'],
  ['am_eric', 'Eric · steady (US)'], ['am_liam', 'Liam · young (US)'], ['am_onyx', 'Onyx · low (US)'], ['am_adam', 'Adam · plain (US)'],
  ['bm_george', 'George · British'], ['bm_fable', 'Fable · British storyteller'], ['bm_lewis', 'Lewis · British'], ['bm_daniel', 'Daniel · British'],
];
let voices = [], chosen = null, preferred = '', masc = false, token = 0, listeners = [];
let engine = 'natural', quality = 'auto';

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang))
    .sort((a, b) => score(b) - score(a));
  pickBrowser();
  listeners.forEach(fn => fn());
}
function score(v) {
  let s = 0;
  RANK.forEach((r, i) => { if (r.test(v.name)) s += 10 - i; });
  if (/en-US/i.test(v.lang)) s += 1;
  return s;
}
function pickBrowser() {
  const want = masc ? MASC : FEM;
  const gender = v => (masc ? MASC : FEM).some(p => v.name.startsWith(p)) || (masc ? /\bmale/i : /female/i).test(v.name);
  chosen = voices.find(v => v.name === preferred)
    || voices.find(v => score(v) >= 8 && gender(v))      // a natural voice of the right kind
    || want.map(p => voices.find(v => v.name.startsWith(p))).find(Boolean)
    || voices.find(gender) || voices[0] || null;
}
if (synth) {
  loadVoices();
  synth.addEventListener ? synth.addEventListener('voiceschanged', loadVoices) : (synth.onvoiceschanged = loadVoices);
}

function setTalking(on) {
  document.body.classList.toggle('talking', on);
  if (!on) document.body.classList.remove('lipsync', 'mouth-open');
  window.Sfx.duck(on);
}
function sentences(text) {
  const parts = text.match(/[^.!?…]+[.!?…]*["”’)]*\s*/g) || [text];
  const out = [];
  let cur = '';
  for (const p of parts) {
    if (cur && (cur + p).length > 200) { out.push(cur.trim()); cur = ''; }
    cur += p;
    if (cur.trim().length >= 24) { out.push(cur.trim()); cur = ''; } // short bits ride along with the next sentence
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/* ----- browser speech ----- */
function speakBrowser(text, mood, base, my) {
  if (!synth) return;
  synth.cancel();
  setTimeout(() => { // Chrome sometimes drops speech queued in the same tick as cancel()
    if (my !== token) return;
    const [p0, r0] = PROSODY[mood] || PROSODY.neutral;
    const pitch = Math.max(0, Math.min(2, (masc ? p0 - .18 : p0) * (base.pitch || 1)));
    const rate = Math.max(.5, Math.min(2, r0 * (base.rate || 1)));
    const list = sentences(text);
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

/* ----- natural voice (Kokoro in a worker) ----- */
const N = { level: 0, worker: null, state: 'off', pct: 0, device: '', error: '', busy: false, jobs: [], waiting: new Map(), seq: 0, cache: new Map(), src: null, raf: 0 };
const statusFns = [];
function status(patch) { Object.assign(N, patch); statusFns.forEach(fn => fn(api.status())); }
function startNatural() {
  if (N.worker || !window.Worker) return;
  try { N.worker = new Worker('voice-worker.js', { type: 'module' }); }
  catch (e) { status({ state: 'error', error: 'This browser can’t run the natural voice.' }); return; }
  N.worker.onmessage = e => {
    const m = e.data;
    if (m.type === 'progress') status({ state: 'loading', pct: Math.max(N.pct, Math.round(m.pct)) });
    else if (m.type === 'ready') { status({ state: 'ready', pct: 100, device: m.device }); pump(); }
    else if (m.type === 'error') { status({ state: 'error', error: m.msg }); N.worker.terminate(); N.worker = null; }
    else if (m.type === 'audio') {
      N.busy = false;
      const w = N.waiting.get(m.id); N.waiting.delete(m.id);
      if (w) {
        if (m.audio) { remember(w.key, { audio: m.audio, sr: m.sr }); w.done({ audio: m.audio, sr: m.sr }); }
        else w.done(null);
      }
      pump();
    }
  };
  N.worker.onerror = () => { status({ state: 'error', error: 'The voice worker crashed.' }); N.worker = null; };
  status({ state: 'loading', pct: 0, error: '' });
  N.worker.postMessage({ type: 'load', quality });
}
function remember(key, v) {
  N.cache.delete(key); N.cache.set(key, v);
  while (N.cache.size > 120) N.cache.delete(N.cache.keys().next().value);
}
// one job at a time; spoken lines jump ahead of prefetches
function pump() {
  if (N.busy || N.state !== 'ready' || !N.jobs.length) return;
  N.jobs.sort((a, b) => b.pri - a.pri);
  const j = N.jobs.shift();
  const hit = N.cache.get(j.key);
  if (hit) { j.done(hit); return pump(); }
  N.busy = true;
  const id = ++N.seq;
  N.waiting.set(id, j);
  N.worker.postMessage({ type: 'gen', id, text: j.text, voice: j.voice, speed: j.speed });
}
function gen(text, voice, speed, pri) {
  const key = voice + '|' + speed.toFixed(3) + '|' + text;
  const hit = N.cache.get(key);
  if (hit) return Promise.resolve(hit);
  const same = N.jobs.find(j => j.key === key);
  if (same) { same.pri = Math.max(same.pri, pri); return same.p; }
  for (const w of N.waiting.values()) if (w.key === key) return w.p;
  const job = { key, text, voice, speed, pri };
  job.p = new Promise(res => { job.done = res; });
  N.jobs.push(job);
  pump();
  return job.p;
}
function natOpts(base) {
  const k = Math.max(.8, Math.min(1.25, base.pitch || 1));
  // generate slower/faster so that playing back at rate k shifts the pitch but keeps the tempo
  return { voice: base.kvoice || (masc ? 'am_michael' : 'af_heart'), k, speed: Math.max(.6, Math.min(1.6, (base.rate || 1) / k)) };
}
async function speakNatural(text, mood, base, my) {
  const o = natOpts(base);
  const [mp, ms] = NAT[mood] || NAT.neutral;
  const parts = [].concat(text).filter(Boolean).flatMap(sentences);
  N.jobs = N.jobs.filter(j => j.pri < 5); // drop lines that are no longer going to be said
  const clips = parts.map((t, i) => gen(t, o.voice, o.speed, 10 - Math.min(i, 4)));
  const out = window.Sfx.voice();
  if (!out) return;
  let started = false;
  for (const c of clips) {
    const clip = await c;
    if (my !== token) return;
    if (!clip) continue;
    if (!started) { started = true; setTalking(true); document.body.classList.add('lipsync'); lip(out.analyser, my); }
    await playClip(out, clip, o.k * mp * ms, my);
    if (my !== token) return;
  }
  if (my === token) setTalking(false);
}
function playClip(out, clip, rate, my) {
  return new Promise(res => {
    const buf = out.ctx.createBuffer(1, clip.audio.length, clip.sr);
    buf.copyToChannel(clip.audio, 0);
    const src = out.ctx.createBufferSource();
    src.buffer = buf; src.playbackRate.value = rate;
    src.connect(out.dest);
    src.onended = () => { if (N.src === src) N.src = null; setTimeout(res, 90); };
    N.src = src;
    if (my !== token) return res();
    src.start();
  });
}
// open the mouth when the voice is loud enough
function lip(an, my) {
  cancelAnimationFrame(N.raf);
  const data = new Uint8Array(an.fftSize);
  const tick = () => {
    if (my !== token || !document.body.classList.contains('talking')) { document.body.classList.remove('mouth-open'); return; }
    an.getByteTimeDomainData(data);
    let s = 0;
    for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; s += v * v; }
    const rms = Math.sqrt(s / data.length);
    N.level += (Math.min(1, rms * 5) - N.level) * .35;
    document.body.classList.toggle('mouth-open', rms > .045);
    N.raf = requestAnimationFrame(tick);
  };
  tick();
}

function speak(text, mood = 'neutral', base = {}) { // text: a string, or parts spoken one after another
  if (!text || !text.length) return;
  stop();
  const my = token;
  if (engine === 'natural') {
    startNatural();
    if (N.state === 'ready') return speakNatural(text, mood, base, my);
  }
  speakBrowser([].concat(text).join(' '), mood, base, my); // natural voice still downloading, or the browser voice was chosen
}
function prefetch(text, base = {}) {
  if (engine !== 'natural' || N.state !== 'ready' || !text) return;
  const o = natOpts(base);
  sentences(text).slice(0, 3).forEach((t, i) => gen(t, o.voice, o.speed, 2 - i * .1));
}
function stop() {
  token++;
  if (synth) synth.cancel();
  if (N.src) { try { N.src.stop(); } catch {} N.src = null; }
  cancelAnimationFrame(N.raf);
  setTalking(false);
}

const api = {
  supported: !!synth || !!window.Worker,
  speak, stop, prefetch,
  KOKORO,
  list: () => voices.map(v => v.name),
  current: () => (chosen ? chosen.name : ''),
  setPreferred(name, masculine = masc) { preferred = name || ''; masc = !!masculine; pickBrowser(); },
  onList(fn) { listeners.push(fn); },
  setEngine(e) { engine = e; if (e === 'natural' && Sfx.unlocked) startNatural(); },
  setQuality(q) {
    if (q === quality) return;
    quality = q;
    if (N.worker) { N.worker.terminate(); N.worker = null; N.busy = false; N.jobs = []; N.waiting.clear(); N.cache.clear(); status({ state: 'off', pct: 0, device: '' }); }
    if (engine === 'natural' && Sfx.unlocked) startNatural();
  },
  warm() { if (engine === 'natural') startNatural(); },
  status: () => ({ state: N.state, pct: N.pct, device: N.device, error: N.error }),
  // how loud the tutor is right now (0–1), for the orb; the browser voice can't be measured, so it's faked
  level() {
    const b = document.body.classList;
    if (!b.contains('talking')) { N.level *= .9; return N.level; }
    if (b.contains('lipsync')) return N.level;
    const t = performance.now() / 1000;
    return .35 + .25 * Math.sin(t * 13) * Math.sin(t * 5.3) + .1 * Math.sin(t * 23);
  },
  onStatus(fn) { statusFns.push(fn); },
};
window.Voice = api;
// start the download on the first tap or key press (audio needs one anyway)
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (engine === 'natural') startNatural(); }, { once: true, capture: true }));
})();

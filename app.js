(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- State ---------- */
const STORE = 'akari-chem-v1';
const SOUND_DEFAULTS = { voice: 'speech', voiceName: '', music: true, sfx: true, muted: false };
const DEFAULTS = { name: '', points: 0, done: {}, mistakes: [], best: {}, calm: false, sound: SOUND_DEFAULTS };
let state;
try { state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORE) || '{}')); }
catch { state = { ...DEFAULTS }; }
state.sound = Object.assign({}, SOUND_DEFAULTS, state.sound);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

// Akari's pictures, one per expression, kept separately (they're big)
const FACE_KEY = 'akari-faces-v1';
let faces = {};
try { faces = JSON.parse(localStorage.getItem(FACE_KEY) || '{}') || {}; } catch {}
if (state.avatar) { // move the single picture from the previous version
  if (!faces.neutral) faces.neutral = { url: state.avatar, fit: state.avatarFit || 'cover' };
  try { localStorage.setItem(FACE_KEY, JSON.stringify(faces)); delete state.avatar; delete state.avatarFit; save(); } catch {}
}
const saveFaces = () => localStorage.setItem(FACE_KEY, JSON.stringify(faces));

const TOPICS = window.TOPICS;
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const TOTAL = TOPICS.reduce((n, t) => n + t.qs.length, 0);
const qid = (tid, i) => `${tid}:${i}`;
const getQ = id => { const [t, i] = id.split(':'); return TOPIC[t] && TOPIC[t].qs[+i]; };
const topicOf = id => TOPIC[id.split(':')[0]];
// drop saved ids that no longer exist
state.mistakes = state.mistakes.filter(getQ);

const RANKS = [
  { min: 0, title: 'Awkward Strangers' },
  { min: 100, title: 'Practice Partners' },
  { min: 250, title: 'Getting Along… Barely' },
  { min: 500, title: 'Respectable Couple' },
  { min: 800, title: 'Model Couple' },
  { min: 1200, title: 'More Than a Married Couple' },
];
function rankOf(p) {
  let i = 0;
  RANKS.forEach((r, k) => { if (p >= r.min) i = k; });
  const r = RANKS[i], next = RANKS[i + 1];
  const pct = next ? Math.round((p - r.min) / (next.min - r.min) * 100) : 100;
  return { ...r, next, pct };
}

/* ---------- Akari's lines: [mood, text] ---------- */
const L = {
  home: [
    ['smug', "Back again, {name}? Good. Pick a topic. And no, staring at the screen doesn't count as studying."],
    ['neutral', "Our couple rank isn't going to fix itself. Choose something."],
    ['smug', "Okay, partner. Which one are we suffering through today?"],
    ['thinking', "Lesson first if you're shaky, quiz if you're feeling brave. Your call. …Pick the right one."],
    ['annoyed', "If you're here to slack off, go home. If you're here to study — pick a topic. I'll wait. Not for long."],
  ],
  right: [
    ['smug', "Hmph. Correct. Don't look so surprised — I'm the one who taught you."],
    ['happy', "Right! That's points for us."],
    ['flustered', "N‑nice. …What? I'm allowed to say nice. Anyway —"],
    ['smug', "Correct. See? You're not hopeless. Just mostly hopeless."],
    ['happy', "Yes! Okay, that one you actually get."],
    ['proud', "Correct. Our couple rank thanks you."],
    ['smug', "Obviously. I'd have been offended otherwise."],
  ],
  rightHint: [
    ['smug', "Correct — with my hint. So technically that one's half mine."],
    ['happy', "There you go. See, you just needed a little push."],
  ],
  streak: {
    3: ['proud', "Three in a row? Who are you and what did you do with my partner?"],
    5: ['flustered', "Five straight… okay, fine, I'm a *little* impressed. A little!"],
    8: ['proud', "Eight in a row. Keep this up and I might actually brag about you. Might."],
    12: ['flustered', "Twelve?! Stop it, people are going to think we're a model couple or something."],
    20: ['proud', "Twenty in a row. …Okay. You're good at this. Don't make me say it twice."],
  },
  wrong: [
    ['annoyed', "Nope. Ugh — okay, listen, I'm only explaining this once."],
    ['sigh', "{name}… seriously? Okay. Deep breath. Here's how it works."],
    ['thinking', "Not quite. It's a really common trap, so don't sulk."],
    ['annoyed', "Wrong! Our couple points just cried a little."],
    ['thinking', "Close‑ish. Better to mess it up here than on the test, right?"],
    ['sigh', "No‑o. Come on, we went over this. Look —"],
  ],
  hint: [
    "Fine, a hint. You owe me a crepe.",
    "Ugh, okay. Hint:",
    "Don't tell anyone I'm helping this much.",
    "Hint — and you'd better remember it this time:",
  ],
  next: [
    ['neutral', "Next one."],
    ['smug', "Keep going. Don't get comfortable."],
    ['neutral', "Okay. This one."],
    ['thinking', "Read it properly this time."],
    ['neutral', "Next. Focus, {name}."],
  ],
  pickOne: ['annoyed', "You have to actually pick an answer first, genius."],
  empty: ['annoyed', "Blank answers don't get points. Type something."],
  sprint: ['smug', "Ten random questions from everything. No warm‑up. Let's see what you've actually got."],
  review: ['thinking', "Mistake review. These are the ones you got wrong — we're fixing them. All of them."],
  noMistakes: ['proud', "No mistakes saved. …Don't get cocky, though."],
  selfGrade: ['thinking', "Hmm, I can't tell if you got that from your wording. Compare it with mine and be honest. I'll know if you lie."],
  rankUp: "…Also, we just ranked up to **“{rank}”**. D‑don't make it weird.",
  results: [
    [90, 'proud', "{pct}%?! …Okay. Okay! That's actually really good. Don't get a big head — but good job, {name}."],
    [70, 'happy', "{pct}%. Not bad. A few slip‑ups — go fix them in mistake review and we're golden."],
    [50, 'thinking', "{pct}%. Half‑decent. Emphasis on *half*. Read the lesson again, then retry."],
    [0, 'sigh', "{pct}%… Okay. We're starting from the lesson. Together. Don't argue."],
  ],
};
const FACE_ORDER = [['neutral', 'Default'], ['happy', 'Happy'], ['smug', 'Smug'], ['proud', 'Proud'], ['flustered', 'Flustered'], ['annoyed', 'Annoyed'], ['thinking', 'Thinking'], ['sigh', 'Sighing']];
const MOOD_LABEL = { neutral: 'Your practice partner', smug: 'Smug', happy: 'Pleased', annoyed: 'Annoyed', flustered: 'Flustered', proud: 'Proud (secretly)', thinking: 'Thinking', sigh: 'Sighing' };

/* Original silhouette used until the player adds their own picture of Akari. */
let silN = 0;
function silhouette() {
  const k = 'sil' + (silN++);
  return `<svg class="psil" viewBox="0 0 300 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="${k}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d6"/><stop offset=".35" stop-color="#ffd6a0" stop-opacity=".9"/><stop offset="1" stop-color="#ff9fae" stop-opacity="0"/></radialGradient>
    <linearGradient id="${k}hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d1f5c"/><stop offset="1" stop-color="#1c0c30"/></linearGradient>
    <linearGradient id="${k}skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d2870"/><stop offset="1" stop-color="#2e1648"/></linearGradient>
    <linearGradient id="${k}rim" x1="0" y1="0" x2="1" y2="0"><stop offset=".42" stop-color="#ffb8d8" stop-opacity="0"/><stop offset="1" stop-color="#ffd9b8" stop-opacity=".95"/></linearGradient>
  </defs>
  <circle cx="160" cy="150" r="120" fill="url(#${k}sun)"/>
  <g stroke="url(#${k}rim)" stroke-width="2.2" stroke-linejoin="round">
    <path fill="url(#${k}hair)" d="M150 62C96 62 72 104 74 160C76 222 66 290 52 372C80 384 118 388 150 388C182 388 220 384 248 372C234 290 224 222 226 160C228 104 204 62 150 62Z"/>
    <path fill="url(#${k}hair)" d="M38 400C42 330 92 292 150 286C208 292 258 330 262 400Z"/>
    <path fill="url(#${k}skin)" d="M134 205C136 240 134 262 128 290L172 290C166 262 164 240 166 205Z"/>
    <path fill="url(#${k}skin)" d="M150 88C118 88 106 116 108 150C110 186 128 216 150 226C172 216 190 186 192 150C194 116 182 88 150 88Z"/>
    <path fill="url(#${k}hair)" d="M100 150C92 98 118 66 152 66C190 66 210 100 202 152C196 132 188 118 178 108C176 124 172 134 164 142C162 126 156 114 148 106C142 122 132 134 118 140C122 126 120 116 116 110C110 122 104 136 100 150Z"/>
    <path fill="url(#${k}hair)" d="M108 140C98 200 94 262 102 330C114 290 120 230 120 170Z"/>
    <path fill="url(#${k}hair)" d="M192 140C202 200 206 262 198 330C186 290 180 230 180 170Z"/>
  </g>
  <path fill="#f6eaff" opacity=".9" d="M126 290L150 334L174 290Z"/>
  <path fill="none" stroke="rgba(255,215,240,.25)" stroke-width="2" d="M126 290L104 400M174 290L196 400"/>
  <g fill="#ff6fae"><path d="M150 318L127 304L130 334Z"/><path d="M150 318L173 304L170 334Z"/><path d="M147 322L137 357L147 351Z"/><path d="M153 322L163 357L153 351Z"/><circle cx="150" cy="319" r="5.5" fill="#ff8cc0"/></g>
  <path fill="#ffd98a" d="M186 88L189.5 97.5L199 101L189.5 104.5L186 114L182.5 104.5L173 101L182.5 97.5Z"/>
</svg>`;
}
function buildFrames() {
  $$('[data-frame]').forEach(f => {
    f.innerHTML = `<div class="ppose"><div class="pchar">${silhouette()}<img class="akari-img" alt="Akari Watanabe"></div></div>
      <div class="pshine"></div><button type="button" class="btn glass pchange">Add Akari's picture</button>`;
    const pc = $('.pchar', f);
    pc.addEventListener('animationend', e => { if (e.target === pc) pc.classList.remove('react'); });
    $('.pchange', f).addEventListener('click', e => {
      e.stopPropagation();
      if (Object.keys(faces).length) openSettings(true);
      else { uploadMood = 'neutral'; $('#avatarIn').click(); }
    });
    f.addEventListener('dragover', e => { e.preventDefault(); f.classList.add('drag'); });
    f.addEventListener('dragleave', () => f.classList.remove('drag'));
    f.addEventListener('drop', e => {
      e.preventDefault(); f.classList.remove('drag');
      // first picture becomes the default; after that a drop sets the face for her current mood
      handleFile(e.dataTransfer.files[0], faces.neutral ? (document.body.dataset.mood || 'neutral') : 'neutral');
    });
  });
}
function setMood(mood) {
  document.body.dataset.mood = mood;
  $$('.mood-label').forEach(el => { el.textContent = MOOD_LABEL[mood] || MOOD_LABEL.neutral; });
  $$('.pchar').forEach(el => {
    el.classList.remove('react'); void el.offsetWidth;
    el.dataset.react = mood; el.classList.add('react');
  });
  applyFace(mood);
}

let lastPick = new Map();
function pick(arr) {
  if (arr.length < 2) return arr[0];
  let v;
  do { v = arr[Math.floor(Math.random() * arr.length)]; } while (v === lastPick.get(arr));
  lastPick.set(arr, v);
  return v;
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Text formatting ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => String(s)
  .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
  .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
const named = html => html.split('{name}').join(esc(state.name || 'partner'));

function wordify(html) {
  let i = 0;
  return html.split(/(<[^>]+>)/).map(part =>
    part.startsWith('<') ? part : part.replace(/\S+/g, w => `<span class="w" style="--i:${i++}">${w}</span>`)
  ).join('');
}

/* ---------- Akari speaks ---------- */
let sayTimer;
function say(text, mood = 'neutral') {
  const el = $('#say');
  el.classList.remove('done');
  el.innerHTML = wordify(named(fmt(text)));
  el.scrollTop = 0;
  setMood(mood);
  clearTimeout(sayTimer);
  const words = $$('.w', el).length;
  sayTimer = setTimeout(() => el.classList.add('done'), words * 20 + 450);
  syncPanel();
  voiceOut(text, mood, words);
}

/* Turn a line into something a speech voice reads naturally (chem notation included). */
const UNIT = { mL: 'milliliters', L: 'liters', cm: 'centimeters', m: 'meters', km: 'kilometers', kg: 'kilograms', g: 'grams', mg: 'milligrams', ms: 'milliseconds', s: 'seconds', in: 'inches', ft: 'feet', mi: 'miles', amu: 'A M U', mol: 'moles' };
const ROMAN = { I: 'one', II: 'two', III: 'three', IV: 'four', V: 'five', VI: 'six', VII: 'seven' };
function speakable(text) {
  const neg = e => e.replace(/^[−-]/, 'negative ');
  return String(text)
    .split('{name}').join(state.name || 'partner')
    .replace(/<[^>]+>/g, ' ')
    .replace(/g\/cm\^\{3\}/g, 'grams per cubic centimeter')
    .replace(/cm\^\{3\}/g, 'cubic centimeters')
    .replace(/g\/mol/g, 'grams per mole')
    .replace(/×\s*10\^\{([^}]*)\}/g, (_, e) => ` times ten to the ${neg(e)} `)
    .replace(/\b10\^\{([^}]*)\}/g, (_, e) => ` ten to the ${neg(e)} `)
    .replace(/\^\{(\d*)([+−-])\}/g, (_, n, s) => ` ${n} ${s === '+' ? 'plus' : 'minus'} `)
    .replace(/\^\{([^}]*)\}/g, ' to the $1 ')
    .replace(/_\{([^}]*)\}/g, ' $1 ')
    .replace(/\((I{1,3}|IV|VI{0,2}|V)\)/g, (_, r) => ' ' + ROMAN[r] + ' ')
    .replace(/(\d)\s*(mL|L|cm|km|kg|mg|ms|amu|mol|ft|mi|in|m|g|s)\b/g, (_, d, u) => `${d} ${UNIT[u]}`)
    .replace(/\*+/g, '')
    .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/≠/g, ' is not ')
    .replace(/→/g, ', so ').replace(/≤/g, ' at most ').replace(/=/g, ' equals ')
    .replace(/[‑–]/g, '-').replace(/—/g, ', ').replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/,\s*,/g, ',').trim();
}
function voiceOut(text, mood, words) {
  const s = state.sound;
  if (s.muted || s.voice === 'off') { window.Voice && Voice.stop(); return; }
  const activated = !navigator.userActivation || navigator.userActivation.hasBeenActive;
  if (s.voice === 'speech' && window.Voice && Voice.supported) {
    if (activated) Voice.speak(speakable(text), mood);
    return;
  }
  // classic visual-novel text blips
  if (!window.Sfx) return;
  Voice && Voice.stop();
  const pitch = { flustered: 1.25, happy: 1.15, proud: 1.1, sigh: .85, annoyed: .95 }[mood] || 1;
  const n = Math.min(26, Math.ceil(words / 2));
  for (let k = 0; k < n; k++) setTimeout(() => Sfx.play('blip', pitch), k * 55);
}
const sayLine = ([mood, text], extra = '') => say(text + (extra ? ' ' + extra : ''), mood);

function syncPanel() {
  const h = $('#dialogue').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--panel-h', Math.ceil(h) + 'px');
}
new ResizeObserver(syncPanel).observe($('#dialogue'));

/* ---------- Chrome ---------- */
function updatePoints() {
  $('#pointsNum').textContent = state.points;
  $('#rankName').textContent = rankOf(state.points).title;
}
function popPoints(n) {
  const p = document.createElement('span');
  p.className = 'pop'; p.textContent = '+' + n;
  $('#points').appendChild(p);
  setTimeout(() => p.remove(), 1200);
  Sfx.play('points');
}
function faceFor(mood) { return faces[mood] || faces.neutral || null; }
function applyFace(mood = document.body.dataset.mood || 'neutral') {
  const face = faceFor(mood);
  $$('[data-frame]').forEach(f => {
    const img = $('.akari-img', f);
    if (face) {
      if (img.getAttribute('src') !== face.url) {
        img.src = face.url;
        img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap');
      }
    } else img.removeAttribute('src');
    f.classList.toggle('has-img', !!face);
    f.classList.toggle('contain', !!face && face.fit === 'contain');
    $('.pchange', f).textContent = Object.keys(faces).length ? 'Expressions' : "Add Akari's picture";
  });
}
let uploadMood = 'neutral';
function handleFile(file, mood = 'neutral') {
  if (!file || !/^image\//.test(file.type)) return;
  const img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 800 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    // a transparent corner means a cut-out character: show the whole figure instead of cropping
    const corners = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]];
    const cut = corners.filter(([x, y]) => g.getImageData(x, y, 1, 1).data[3] < 200).length >= 2;
    let url = c.toDataURL('image/webp', .88);
    if (!url.startsWith('data:image/webp')) url = cut ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
    const prev = faces[mood];
    faces[mood] = { url, fit: cut ? 'contain' : 'cover' };
    try { saveFaces(); }
    catch {
      if (prev) faces[mood] = prev; else delete faces[mood];
      return say("That picture's too big to save — there's no room left. Try a smaller one, or remove another expression.", 'annoyed');
    }
    renderFaceGrid();
    const label = (FACE_ORDER.find(f => f[0] === mood) || [, 'Default'])[1].toLowerCase();
    if (mood === 'neutral') say("W‑wait, where did you get that picture of me?! …It's fine. It's a good one. Whatever.", 'flustered');
    else say(`So *that's* my ${label} face? …Hmph. Fine. I'll allow it.`, mood);
  };
  img.src = URL.createObjectURL(file);
}
function setView(html) {
  $('#stage').innerHTML = `<div class="view">${html}</div>`;
  window.scrollTo(0, 0);
  Sfx.play('page');
}

/* ---------- Views ---------- */
let session = null;

function intro() {
  session = null;
  setView(`
    <section class="glass hero intro">
      <div>
        <p class="eyebrow">Practice partner assignment</p>
        <h1>So you're my <span class="grad">partner</span>?</h1>
        <p class="lede">Chemistry review: five topics, ${TOTAL} questions, one very demanding tutor.</p>
        <form class="namerow" id="nameForm">
          <input class="field" id="nameIn" maxlength="24" placeholder="Your name" autocomplete="given-name" required>
          <button class="btn glass primary">That's me</button>
        </form>
      </div>
    </section>`);
  say("…So *you're* my partner for chem review. Great. Just great. Well? Don't just stand there — what do I call you?", 'annoyed');
  $('#nameForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#nameIn').value.trim();
    if (!v) return;
    state.name = v.slice(0, 24); save();
    home(false);
    say("{name}, huh. Fine. Listen up: our couple rank rides on your chemistry grade, so we're doing this properly. Pick a topic — I'll teach it, then I'll quiz you. Get them right and we earn couple points.", 'smug');
  });
  setTimeout(() => $('#nameIn') && $('#nameIn').focus(), 300);
}

function home(greet = true) {
  session = null;
  const r = rankOf(state.points);
  const cards = TOPICS.map(t => {
    const total = t.qs.length;
    const done = t.qs.filter((_, i) => state.done[qid(t.id, i)]).length;
    const best = state.best[t.id];
    return `<article class="glass topic" style="--hue:${t.hue}">
      <div class="ticon glass">${t.emoji}</div>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.blurb)}</p>
      <div class="meter"><i style="width:${Math.round(done / total * 100)}%"></i></div>
      <div class="tmeta"><span>${done}/${total} mastered</span><span>${best != null ? `Best ${best}%` : ''}</span></div>
      <div class="trow">
        <button class="btn glass" data-act="lesson" data-id="${t.id}">Lesson</button>
        <button class="btn glass primary" data-act="quiz" data-id="${t.id}">Quiz · ${total}</button>
      </div>
    </article>`;
  }).join('');
  const m = state.mistakes.length;
  setView(`
    <section class="hero glass">
      <div>
        <p class="eyebrow">Chemistry review · ${TOTAL} questions</p>
        <h1>Study with <span class="grad">Akari</span></h1>
        <p class="lede">Crash-course lessons, then quizzes from your review sheet. She'll explain every answer. She'll also judge you.</p>
      </div>
      <div class="rank glass">
        <span class="rlabel">Couple rank</span>
        <strong>${esc(r.title)}</strong>
        <div class="meter"><i style="width:${r.pct}%"></i></div>
        <small>${state.points} pts · ${r.next ? `${r.next.min - state.points} to “${esc(r.next.title)}”` : 'Max rank. Don’t let it go to your head.'}</small>
      </div>
    </section>
    <div class="grid">${cards}</div>
    <div class="grid">
      <article class="glass topic special" style="--hue:300">
        <div class="ticon glass">🎲</div>
        <div><h3>Mixed sprint</h3><p>10 random questions from every topic.</p></div>
        <button class="btn glass primary" data-act="sprint">Start</button>
      </article>
      <article class="glass topic special" style="--hue:0">
        <div class="ticon glass">📝</div>
        <div><h3>Mistake review</h3><p>${m ? `${m} question${m > 1 ? 's' : ''} to fix.` : 'Nothing to fix yet.'}</p></div>
        <button class="btn glass" data-act="review" ${m ? '' : 'disabled'}>Review</button>
      </article>
    </div>`);
  if (greet) sayLine(pick(L.home));
}

function lesson(tid, i) {
  session = null;
  const t = TOPIC[tid], slides = t.lesson, s = slides[i];
  setView(`
    <div class="crumbs">
      <span class="chip glass">${t.emoji} ${esc(t.title)}</span>
      <div class="steps">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    </div>
    <article class="glass board">
      <p class="eyebrow">Lesson ${i + 1} of ${slides.length}</p>
      <h2>${fmt(s.title)}</h2>
      ${fmt(s.board)}
    </article>
    <div class="actions">
      <button class="btn glass" data-act="home">Topics</button>
      <span class="spacer"></span>
      <button class="btn glass" data-act="slide" data-id="${tid}" data-i="${i - 1}" ${i === 0 ? 'disabled' : ''}>← Back</button>
      ${i < slides.length - 1
        ? `<button class="btn glass primary" data-act="slide" data-id="${tid}" data-i="${i + 1}">Next →</button>`
        : `<button class="btn glass primary" data-act="quiz" data-id="${tid}">Start the quiz →</button>`}
    </div>`);
  say(s.say, s.mood || 'neutral');
}

function begin(ids, meta, line) {
  session = { ids, i: 0, score: 0, streak: 0, ...meta };
  renderQ();
  sayLine(line);
}
const startQuiz = tid => { const t = TOPIC[tid]; begin(t.qs.map((_, i) => qid(tid, i)), { tid, title: t.title, emoji: t.emoji }, ['smug', t.quizIntro]); };
function startSprint() {
  const all = TOPICS.flatMap(t => t.qs.map((_, i) => qid(t.id, i)));
  begin(shuffle(all).slice(0, 10), { title: 'Mixed sprint', emoji: '🎲' }, L.sprint);
}
function startReview() {
  if (!state.mistakes.length) { home(false); return sayLine(L.noMistakes); }
  begin(shuffle([...state.mistakes]), { title: 'Mistake review', emoji: '📝' }, L.review);
}

function answerArea(q) {
  if (q.t === 'mc') return `<div class="opts">${q.o.map((o, i) =>
    `<button class="glass opt" data-act="opt" data-i="${i}"><span class="key">${'ABCDEFG'[i]}</span><span>${fmt(o)}</span></button>`).join('')}</div>`;
  if (q.t === 'free') return `<input class="field" id="free" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(q.ph || 'Type your answer')}">`;
  if (q.t === 'open') return `<textarea class="field" id="open" rows="3" placeholder="Explain it in your own words…"></textarea>`;
  return '';
}
function questionText(q) {
  if (q.t !== 'blank') return fmt(q.q);
  return fmt(q.q).split('___').map((part, k, arr) =>
    part + (k < arr.length - 1 ? `<input class="field blank" data-b="${k}" autocomplete="off" spellcheck="false" aria-label="Blank ${k + 1}">` : '')
  ).join('');
}

function renderQ() {
  const S = session, id = S.ids[S.i], q = getQ(id), t = topicOf(id);
  S.q = { sel: null, hinted: false, answered: false, grading: false };
  setView(`
    <div class="crumbs">
      <span class="chip glass">${S.emoji} ${esc(S.title)}${S.tid ? '' : ` · <span style="opacity:.7">${esc(t.title)}</span>`}</span>
      <span class="count">Question ${S.i + 1} / ${S.ids.length}</span>
    </div>
    <div class="meter progress"><i style="width:${S.i / S.ids.length * 100}%"></i></div>
    <article class="glass qcard">
      <h2 class="qtext">${questionText(q)}</h2>
      ${answerArea(q)}
      <div id="reveal"></div>
    </article>
    <div class="actions">
      <button class="btn glass" data-act="home">Quit</button>
      <span class="spacer"></span>
      ${q.t === 'mc' ? '<span class="kbd">Keys A–E · Enter</span>' : ''}
      <button class="btn glass" id="hintBtn" data-act="hint">💡 Hint</button>
      <button class="btn glass primary" id="checkBtn" data-act="check">Check</button>
    </div>`);
  $$('.blank').forEach(x => x.addEventListener('input', () => { x.style.width = Math.max(14, x.value.length + 3) + 'ch'; }));
  const f = $('#free') || $('#open') || $('.blank');
  if (f && matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus({ preventScroll: true }), 50);
}

function selectOpt(i) {
  const S = session;
  if (!S || S.q.answered || S.over) return;
  const q = getQ(S.ids[S.i]);
  if (q.t !== 'mc' || i >= q.o.length) return;
  if (S.q.sel !== i) Sfx.play('select');
  S.q.sel = i;
  $$('.opt').forEach((b, k) => b.classList.toggle('sel', k === i));
}

/* ---------- Answer checking ---------- */
function norm(s) {
  let v = String(s).toLowerCase().trim()
    .replace(/[−–—]/g, '-')
    .replace(/[×*·⋅]/g, 'x')
    .replace(/\s+/g, '').replace(/,/g, '')
    .replace(/\^/g, '').replace(/[()]/g, '');
  v = v.replace(/^([+-]?[\d.]+)e([+-]?\d+)$/, '$1x10$2');
  v = v.replace(/x10\+/, 'x10');
  v = v.replace(/^([+-]?[\d.]+(?:x10-?\d+)?)[a-z]+$/, '$1'); // drop trailing units like "cm"
  if (v.startsWith('.')) v = '0' + v;
  return v;
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function blankOk(v, b) {
  const t = v.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  if ((b.reject || []).some(r => t.includes(r))) return false;
  if (b.accept.some(a => t.includes(a))) return true;
  const words = t.split(' ').concat([t]);
  return b.accept.some(a => a.length >= 5 && words.some(w => lev(w, a) <= (a.length >= 8 ? 2 : 1)));
}

function check() {
  const S = session;
  if (!S || S.over) return;
  if (S.q.answered) return next();
  if (S.q.grading) return;
  const q = getQ(S.ids[S.i]);
  let ok;
  if (q.t === 'mc') {
    if (S.q.sel == null) return sayLine(L.pickOne);
    ok = S.q.sel === q.a;
  } else if (q.t === 'free') {
    const v = $('#free').value;
    if (!v.trim()) return sayLine(L.empty);
    ok = q.accept.map(norm).includes(norm(v));
  } else if (q.t === 'blank') {
    const ins = $$('.blank');
    if (ins.some(x => !x.value.trim())) return sayLine(L.empty);
    const res = ins.map((x, k) => blankOk(x.value, q.blanks[k]));
    ins.forEach((x, k) => x.classList.add(res[k] ? 'right' : 'wrong'));
    ok = res.every(Boolean);
  } else if (q.t === 'open') {
    const v = $('#open').value.toLowerCase();
    if (!v.trim()) return sayLine(L.empty);
    ok = q.keys.every(g => g.some(k => v.includes(k)));
    if (!ok) return selfGrade(q);
  }
  finish(ok);
}

function selfGrade(q) {
  session.q.grading = true;
  $('#open').disabled = true;
  $('#checkBtn').disabled = true;
  $('#hintBtn').disabled = true;
  $('#reveal').innerHTML = `<div class="reveal neutral">
    <p class="lbl">Akari's answer</p><div>${fmt(q.model)}</div>
    <div class="row"><button class="btn glass primary" data-act="self" data-ok="1">I said basically that</button>
    <button class="btn glass" data-act="self" data-ok="0">I missed it</button></div></div>`;
  sayLine(L.selfGrade);
}

function finish(ok) {
  const S = session, id = S.ids[S.i], q = getQ(id);
  S.q.answered = true; S.q.grading = false;
  const before = rankOf(state.points).title;

  if (ok) {
    S.score++; S.streak++;
    const pts = S.q.hinted ? 5 : 10;
    state.points += pts; state.done[id] = true;
    state.mistakes = state.mistakes.filter(x => x !== id);
    popPoints(pts);
  } else {
    S.streak = 0;
    if (!state.mistakes.includes(id)) state.mistakes.push(id);
  }
  save(); updatePoints();
  Sfx.play(ok ? 'correct' : 'wrong');

  // lock inputs + show the answer
  $$('.opt, .field').forEach(el => { el.disabled = true; });
  let answer = '';
  if (q.t === 'mc') {
    $$('.opt').forEach((b, k) => {
      b.classList.remove('sel');
      if (k === q.a) b.classList.add('right');
      else if (k === S.q.sel) b.classList.add('wrong');
      else b.classList.add('dim');
    });
  } else if (q.t === 'free') answer = fmt(q.show);
  else if (q.t === 'blank') answer = q.blanks.map(b => fmt(b.show)).join(' · ');
  else if (q.t === 'open') answer = fmt(q.model);
  $('#reveal').innerHTML = q.t === 'mc' ? '' :
    `<div class="reveal ${ok ? 'good' : 'bad'}"><p class="lbl">${ok ? 'Correct' : 'Answer'}</p><div>${answer}</div></div>`;

  const line = ok ? (L.streak[S.streak] || pick(S.q.hinted ? L.rightHint : L.right)) : pick(L.wrong);
  const after = rankOf(state.points).title;
  const extra = q.exp + (after !== before ? ' ' + L.rankUp.replace('{rank}', esc(after)) : '');
  if (after !== before) Sfx.play('rankup');
  say(line[1] + ' ' + extra, after !== before ? 'flustered' : line[0]);

  const last = S.i >= S.ids.length - 1;
  const cb = $('#checkBtn');
  cb.disabled = false;
  cb.textContent = last ? 'See results →' : 'Next →';
  cb.focus({ preventScroll: true });
  $('#hintBtn').disabled = true;
}

function next() {
  const S = session;
  S.i++;
  if (S.i >= S.ids.length) return results();
  renderQ();
  if (Math.random() < .55) sayLine(pick(L.next));
}

function hint() {
  const S = session;
  if (!S || S.q.answered || S.q.hinted) return;
  S.q.hinted = true;
  $('#hintBtn').disabled = true;
  Sfx.play('hint');
  say(pick(L.hint) + ' ' + getQ(S.ids[S.i]).hint, 'thinking');
}

function results() {
  const S = session;
  S.over = true;
  const pct = Math.round(S.score / S.ids.length * 100);
  if (S.tid) { state.best[S.tid] = Math.max(state.best[S.tid] || 0, pct); save(); }
  const m = state.mistakes.length;
  setView(`
    <section class="glass results">
      <p class="eyebrow">${S.emoji} ${esc(S.title)}</p>
      <div class="ring" style="--p:0">${pct}%</div>
      <h2 style="margin:0;letter-spacing:-.02em">${S.score} of ${S.ids.length} correct</h2>
      <p>Couple points: ${state.points} · ${esc(rankOf(state.points).title)}</p>
      <div class="actions" style="justify-content:center">
        <button class="btn glass" data-act="home">Topics</button>
        ${S.tid ? `<button class="btn glass" data-act="lesson" data-id="${S.tid}">Re-read lesson</button>` : ''}
        ${m ? `<button class="btn glass" data-act="review">Fix mistakes (${m})</button>` : ''}
        <button class="btn glass primary" data-act="retry">Try again</button>
      </div>
    </section>`);
  const [, mood, text] = L.results.find(r => pct >= r[0]);
  say(text.replace('{pct}', pct), mood);
  setTimeout(() => Sfx.play(pct >= 70 ? 'win' : 'meh'), 350);
  setTimeout(() => { const r = $('.ring'); if (r) r.style.setProperty('--p', pct); }, 60);
}

function retry() {
  const S = session;
  if (S.tid) return startQuiz(S.tid);
  if (S.title === 'Mixed sprint') return startSprint();
  return startReview();
}

/* ---------- Events ---------- */
$('#stage').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  switch (d.act) {
    case 'home': return home();
    case 'lesson': return lesson(d.id, 0);
    case 'slide': return lesson(d.id, +d.i);
    case 'quiz': return startQuiz(d.id);
    case 'sprint': return startSprint();
    case 'review': return startReview();
    case 'retry': return retry();
    case 'opt': return selectOpt(+d.i);
    case 'hint': return hint();
    case 'check': return check();
    case 'self': return finish(d.ok === '1');
  }
});
$('#stage').addEventListener('dblclick', e => {
  const b = e.target.closest('.opt');
  if (b && session && !session.q.answered) { selectOpt(+b.dataset.i); check(); }
});

document.addEventListener('keydown', e => {
  if ($('#settings').open || !session || session.over) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (e.key === 'Enter' && !e.shiftKey) {
    if (tag === 'BUTTON') return; // native click handles it
    e.preventDefault(); check(); return;
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  let i = 'abcdefg'.indexOf(k);
  if (i < 0) i = '1234567'.indexOf(k);
  if (i >= 0) selectOpt(i);
  if (k === 'h') hint();
});

$('#dialogue').addEventListener('click', () => $('#say').classList.add('done'));
$('#homeBtn').addEventListener('click', () => (state.name ? home() : intro()));

// specular highlight follows the pointer
document.addEventListener('pointermove', e => {
  const g = e.target.closest && e.target.closest('.glass');
  if (!g) return;
  const r = g.getBoundingClientRect();
  g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  g.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

/* ---------- Settings ---------- */
const dlg = $('#settings');
function fillVoices() {
  const sel = $('#voiceName');
  const names = window.Voice ? Voice.list() : [];
  sel.innerHTML = names.length
    ? names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')
    : '<option value="">Default voice</option>';
  sel.value = Voice && Voice.current() || '';
}
function renderFaceGrid() {
  const grid = $('#faces');
  grid.innerHTML = FACE_ORDER.map(([m, label]) => `<div class="face-slot ${faces[m] ? 'set' : ''}" data-mood="${m}" role="button" tabindex="0" aria-label="${label} picture">
      <div class="fthumb"><span>+</span></div><small>${label}</small>
      ${faces[m] ? `<button type="button" class="fclear" data-clear="${m}" aria-label="Remove ${label} picture">×</button>` : ''}
    </div>`).join('');
  $$('.face-slot', grid).forEach(s => {
    const f = faces[s.dataset.mood];
    if (f) $('.fthumb', s).style.backgroundImage = `url("${f.url}")`;
  });
  applyFace();
}
function openSettings(toFaces = false) {
  $('#setName').value = state.name;
  $('#calmIn').checked = !!state.calm;
  $('#voiceMode').value = state.sound.voice;
  $('#musicIn').checked = state.sound.music;
  $('#sfxIn').checked = state.sound.sfx;
  fillVoices();
  renderFaceGrid();
  dlg.showModal();
  if (toFaces) $('#facesLbl').scrollIntoView({ block: 'start' });
}
$('#settingsBtn').addEventListener('click', () => { Sfx.play('tap'); openSettings(); });
window.Voice && Voice.onList(() => { if (dlg.open) fillVoices(); });
$('#faces').addEventListener('click', e => {
  const clr = e.target.closest('[data-clear]');
  if (clr) { delete faces[clr.dataset.clear]; try { saveFaces(); } catch {} renderFaceGrid(); return; }
  const slot = e.target.closest('.face-slot');
  if (slot) { uploadMood = slot.dataset.mood; $('#faceIn').click(); }
});
$('#faces').addEventListener('keydown', e => {
  const slot = e.target.closest('.face-slot');
  if (slot && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); uploadMood = slot.dataset.mood; $('#faceIn').click(); }
});
$('#faces').addEventListener('dragover', e => { if (e.target.closest('.face-slot')) e.preventDefault(); });
$('#faces').addEventListener('drop', e => {
  const slot = e.target.closest('.face-slot');
  if (!slot) return;
  e.preventDefault();
  handleFile(e.dataTransfer.files[0], slot.dataset.mood);
});
$('#faceIn').addEventListener('change', e => { handleFile(e.target.files && e.target.files[0], uploadMood); e.target.value = ''; });
$('#voiceMode').addEventListener('change', e => { state.sound.voice = e.target.value; save(); if (e.target.value !== 'speech') Voice.stop(); });
$('#voiceName').addEventListener('change', e => { state.sound.voiceName = e.target.value; save(); Voice.setPreferred(e.target.value); });
$('#voiceTest').addEventListener('click', () => {
  if (state.sound.voice === 'off') { state.sound.voice = 'speech'; $('#voiceMode').value = 'speech'; save(); }
  if (state.sound.muted) setMuted(false);
  say("This is my voice. …Don't make it weird, {name}. One cubic centimeter equals one milliliter. Two point oh two plus eight point oh one two is ten point oh three.", 'smug');
});
$('#musicIn').addEventListener('change', e => { state.sound.music = e.target.checked; save(); Sfx.setMusic(e.target.checked); });
$('#sfxIn').addEventListener('change', e => { state.sound.sfx = e.target.checked; save(); Sfx.setSfx(e.target.checked); });
function setMuted(on) {
  state.sound.muted = on; save();
  Sfx.setMuted(on);
  if (on) Voice.stop();
  document.body.classList.toggle('muted', on);
  $('#muteBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
  $('#muteBtn').title = on ? 'Sound off' : 'Sound on';
}
$('#muteBtn').addEventListener('click', () => { setMuted(!state.sound.muted); Sfx.play('tap'); });
dlg.addEventListener('close', () => {
  const v = $('#setName').value.trim();
  if (v && v !== state.name) { state.name = v.slice(0, 24); save(); say("{name}? …Fine. I'll call you that.", 'smug'); }
});
$('#avatarIn').addEventListener('change', e => {
  handleFile(e.target.files && e.target.files[0], uploadMood);
  e.target.value = '';
});
$('#avatarClear').addEventListener('click', () => { faces = {}; try { saveFaces(); } catch {} renderFaceGrid(); });
$('#calmIn').addEventListener('change', e => { state.calm = e.target.checked; save(); window.BG && BG.setCalm(state.calm); });
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all progress and couple points?')) return;
  const { name, calm, sound } = state;
  state = { ...DEFAULTS, done: {}, mistakes: [], best: {}, name, calm, sound };
  save(); updatePoints(); dlg.close(); home(false);
  say("Reset everything? …Fine. A fresh start. Don't waste it, {name}.", 'sigh');
});

/* ---------- Boot ---------- */
buildFrames();
applyFace('neutral');
if (state.calm && window.BG) BG.setCalm(true);
Sfx.setSfx(state.sound.sfx);
Sfx.setMusic(state.sound.music);
setMuted(state.sound.muted);
if (state.sound.voiceName) Voice.setPreferred(state.sound.voiceName);
updatePoints();
if (state.name) home(); else intro();
})();

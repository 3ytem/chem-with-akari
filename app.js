(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- State ---------- */
const STORE = 'akari-chem-v1'; // old key name kept so nobody loses progress
const SOUND_DEFAULTS = { voice: 'natural', quality: 'auto', music: true, sfx: true, muted: false };
const DEFAULTS = { name: '', pts: {}, done: {}, mistakes: [], best: {}, calm: false, subject: 'chem', setup: false, sound: SOUND_DEFAULTS };
let state;
try { state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORE) || '{}')); }
catch { state = { ...DEFAULTS }; }
state.sound = Object.assign({}, SOUND_DEFAULTS, state.sound);
if (state.sound.voice === 'speech') state.sound.voice = 'natural';
if (!state.pts || typeof state.pts !== 'object') state.pts = {};
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

/* ---------- Tutors ---------- */
const PERSONAS = window.PERSONAS, BONDS = window.BONDS;
const TUTOR_KEY = 'chem-tutors-v1';
const LINE_KEYS = ['greet', 'right', 'wrong', 'hint'];
const ORB_STYLES = [['liquid', 'Liquid', 'Smooth'], ['crystal', 'Crystal', 'Sharp edges'], ['particles', 'Particles', 'Dots'], ['globe', 'Globe', 'Wireframe']];
const blankLines = () => Object.fromEntries(LINE_KEYS.map(k => [k, '']));
const SUZU = { // the default tutor: an original character
  id: 'suzu', name: 'Suzu Ameya', nick: 'Suzu', from: '', pron: 'she', persona: 'tsundere', persona2: 'cheerful', mix: 20, bond: 'friends',
  kvoice: 'af_heart', voiceName: '', pitch: 1, rate: 1, hue: 330, look: { orb: 'liquid' }, lines: blankLines(),
};
let tutors = null;
try { tutors = JSON.parse(localStorage.getItem(TUTOR_KEY) || 'null'); } catch {}
if (!tutors || !Array.isArray(tutors.list) || !tutors.list.length) {
  tutors = { active: 'suzu', list: [JSON.parse(JSON.stringify(SUZU))] };
  // someone who added pictures in the old version keeps them as their own tutor
  let old = {};
  try { old = JSON.parse(localStorage.getItem('akari-faces-v1') || '{}') || {}; } catch {}
  if (state.avatar || Object.keys(old).length) tutors.list.push({ ...JSON.parse(JSON.stringify(SUZU)), id: 'akari', name: 'Akari', nick: 'Akari', persona2: '', bond: 'couple', kvoice: 'af_bella' });
}
if (state.points != null) { state.pts[tutors.active] = (state.pts[tutors.active] || 0) + state.points; delete state.points; save(); }
tutors.list.forEach(t => {
  t.lines = Object.assign(blankLines(), t.lines);
  if (!t.look || !ORB_STYLES.some(o => o[0] === t.look.orb)) t.look = { orb: 'liquid' };
  if (t.mix == null) t.mix = 25;
});
const saveTutors = () => { try { localStorage.setItem(TUTOR_KEY, JSON.stringify(tutors)); } catch {} };
saveTutors();
let draft = null, draftNew = false; // the tutor being made or edited (previewed live)
const active = () => tutors.list.find(t => t.id === tutors.active) || tutors.list[0];
const cur = () => draft || active();
const P = (t = cur()) => PERSONAS[t.persona] || PERSONAS.tsundere;
const B = (t = cur()) => BONDS[t.bond] || BONDS.friends;
const short = (t = cur()) => (t.nick || '').trim() || (t.name || '').trim().split(/\s+/)[0] || 'Your tutor';
const fullName = (t = cur()) => (t.name || '').trim() || 'New tutor';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const newId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const defaultK = t => t.kvoice || ({ he: 'am_michael', they: 'af_nova', it: 'am_echo' }[t.pron] || 'af_heart');

// pictures, one per expression, kept per tutor in their own key (they're big)
const faceKey = id => id === 'akari' ? 'akari-faces-v1' : 'chem-faces-' + id;
const faceCache = {};
function facesOf(id = cur().id) {
  if (!faceCache[id]) {
    try { faceCache[id] = JSON.parse(localStorage.getItem(faceKey(id)) || '{}') || {}; } catch { faceCache[id] = {}; }
  }
  return faceCache[id];
}
const storeFaces = (id = cur().id) => localStorage.setItem(faceKey(id), JSON.stringify(facesOf(id))); // throws when full
function dropFaces(id) { delete faceCache[id]; try { localStorage.removeItem(faceKey(id)); } catch {} }
if (state.avatar) { // move the single picture from the first version
  const f = facesOf('akari');
  if (!f.neutral) f.neutral = { url: state.avatar, fit: state.avatarFit || 'cover' };
  try { storeFaces('akari'); delete state.avatar; delete state.avatarFit; save(); } catch {}
}

/* ---------- Subjects ---------- */
const SUBJECTS = [
  { id: 'chem', label: 'Chemistry', word: 'chemistry', emoji: 'Ch', hue: 190, topics: window.TOPICS },
  { id: 'hist', label: 'History', word: 'history', emoji: 'Hi', hue: 30, topics: window.HISTORY_TOPICS },
];
SUBJECTS.forEach(sj => sj.topics.forEach((t, i) => { t.subject = sj.id; t.num = String(i + 1).padStart(2, '0'); t.emoji = ''; }));
// history options are written with the answer in one spot; shuffle them so the letter isn't a giveaway
window.HISTORY_TOPICS.forEach(t => t.qs.forEach(q => {
  if (q.t !== 'mc') return;
  const order = q.o.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  q.o = order.map(i => q.o[i]); q.a = order.indexOf(q.a);
}));
const SUBJ = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
if (!SUBJ[state.subject]) state.subject = 'chem';
const subj = () => SUBJ[state.subject];
const ALL_TOPICS = SUBJECTS.flatMap(s => s.topics);
const TOPIC = Object.fromEntries(ALL_TOPICS.map(t => [t.id, t]));
const countQs = ts => ts.reduce((n, t) => n + t.qs.length, 0);
const qid = (tid, i) => `${tid}:${i}`;
const getQ = id => { const [t, i] = id.split(':'); return TOPIC[t] && TOPIC[t].qs[+i]; };
const topicOf = id => TOPIC[id.split(':')[0]];
const inSubject = id => topicOf(id).subject === state.subject;
// drop saved ids that no longer exist
state.mistakes = state.mistakes.filter(getQ);

const pts = () => state.pts[active().id] || 0;
function rankOf(p) {
  const ranks = B(active()).ranks;
  let i = 0;
  ranks.forEach((r, k) => { if (p >= r.min) i = k; });
  const r = ranks[i], next = ranks[i + 1];
  const pct = next ? Math.round((p - r.min) / (next.min - r.min) * 100) : 100;
  return { ...r, next, pct };
}

/* ---------- The tutor's lines ---------- */
const FACE_ORDER = [['neutral', 'Default'], ['happy', 'Happy'], ['smug', 'Smug'], ['proud', 'Proud'], ['flustered', 'Flustered'], ['annoyed', 'Annoyed'], ['thinking', 'Thinking'], ['sigh', 'Sighing']];
const BASE_LABEL = { smug: 'Smug', happy: 'Happy', annoyed: 'Annoyed', flustered: 'Flustered', proud: 'Proud', thinking: 'Thinking', sigh: 'Sighing' };
const moodLabel = m => m === 'neutral' || !m ? B().them : (P().labels[m] || BASE_LABEL[m] || B().them);
// the personality's lines, sometimes from the second personality, plus the player's own lines (weighted so they come up often)
const OWN = { home: 'greet', right: 'right', wrong: 'wrong', hint: 'hint' };
function lines(kind) {
  const t = cur(), p1 = P(), p2 = t.persona2 && PERSONAS[t.persona2];
  const p = p2 && p2 !== p1 && Math.random() * 100 < (t.mix == null ? 25 : t.mix) && p2[kind] ? p2 : p1;
  const base = p[kind], key = OWN[kind];
  if (!key) return base;
  const own = String((t.lines || {})[key] || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20)
    .map(x => kind === 'hint' ? esc(x.slice(0, 300)) : [p1.moods[key === 'greet' ? 'greet' : key] || 'neutral', esc(x.slice(0, 300))]);
  return own.length ? base.concat(own, own) : base;
}
// fill in the tutor/relationship tokens; names are escaped for display
function fill(text, html = true) {
  const b = B(), e = html ? esc : x => x;
  return String(text).replace(/\{(me|you|pts|bond|ideal|subject)\}/g, (_, k) => k === 'me' ? e(short()) : k === 'subject' ? subj().word : b[k]);
}

/* The drawn character, used until the player adds their own pictures. */
const orbStyle = (t = cur()) => (t.look && t.look.orb) || 'liquid';
const avatarOf = (t = cur()) => `<div class="orb-host" data-style="${orbStyle(t)}"></div>`;
// a lightweight CSS orb for lists (too many 3D canvases would be wasteful)
const orbThumb = t => `<div class="orb-css ${orbStyle(t)}" style="--th:${t.hue == null ? 330 : t.hue}"></div>`;
function buildFrames(list = $$('[data-frame]')) {
  list.forEach(f => {
    f.innerHTML = `<div class="ppose"><div class="pchar">${avatarOf()}<img class="akari-img" alt=""></div></div>
      <div class="pshine"></div><button type="button" class="btn glass pchange">Customize</button>`;
    const pc = $('.pchar', f);
    pc.addEventListener('animationend', e => { if (e.target === pc) pc.classList.remove('react'); });
    $('.pchange', f).addEventListener('click', e => {
      e.stopPropagation();
      if (draft) return $('#edLook') && $('#edLook').scrollIntoView({ behavior: 'smooth', block: 'start' });
      editTutor(active().id, true);
    });
    f.addEventListener('dragover', e => { e.preventDefault(); f.classList.add('drag'); });
    f.addEventListener('dragleave', () => f.classList.remove('drag'));
    f.addEventListener('drop', e => {
      e.preventDefault(); f.classList.remove('drag');
      if (f.closest('.lookprev')) return;
      // first picture becomes the default; after that a drop sets the face for her current mood
      handleFile(e.dataTransfer.files[0], facesOf().neutral ? (document.body.dataset.mood || 'neutral') : 'neutral');
    });
  });
}
function setMood(mood) {
  document.body.dataset.mood = mood;
  $$('.mood-label').forEach(el => { el.textContent = moodLabel(mood); });
  $$('.pchar').forEach(el => {
    el.classList.remove('react'); void el.offsetWidth;
    el.dataset.react = mood; el.classList.add('react');
  });
  applyFace(mood);
}

let lastPick = new Map();
function pick(arr, key) {
  if (!arr || !arr.length) return '';
  if (arr.length < 2) return arr[0];
  key = key || JSON.stringify(arr[0]);
  let v, n = 0;
  do { v = arr[Math.floor(Math.random() * arr.length)]; } while (JSON.stringify(v) === lastPick.get(key) && ++n < 20);
  lastPick.set(key, JSON.stringify(v));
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
const named = html => html.split('{name}').join(esc(state.name || B().you));

function wordify(html) {
  let i = 0;
  return html.split(/(<[^>]+>)/).map(part =>
    part.startsWith('<') ? part : part.replace(/\S+/g, w => `<span class="w" style="--i:${i++}">${w}</span>`)
  ).join('');
}

/* ---------- The tutor speaks ---------- */
let sayTimer;
let lastSay = null;
function say(text, mood = 'neutral', parts = null) {
  lastSay = { text, mood, parts };
  const el = $('#say');
  el.classList.remove('done');
  el.innerHTML = wordify(named(fmt(fill(text))));
  el.scrollTop = 0;
  setMood(mood);
  clearTimeout(sayTimer);
  const words = $$('.w', el).length;
  sayTimer = setTimeout(() => el.classList.add('done'), words * 20 + 450);
  syncPanel();
  voiceOut(parts ? parts.filter(Boolean).map(x => fill(x, false)) : fill(text, false), mood, words);
}

/* Turn a line into something a speech voice reads naturally (chem notation included). */
const UNIT = { mL: 'milliliters', L: 'liters', cm: 'centimeters', m: 'meters', km: 'kilometers', kg: 'kilograms', g: 'grams', mg: 'milligrams', ms: 'milliseconds', s: 'seconds', in: 'inches', ft: 'feet', mi: 'miles', amu: 'A M U', mol: 'moles' };
const ROMAN = { I: 'one', II: 'two', III: 'three', IV: 'four', V: 'five', VI: 'six', VII: 'seven' };
function speakable(text) {
  const neg = e => e.replace(/^[−-]/, 'negative ');
  return String(text)
    .split('{name}').join(state.name || B().you)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[e]))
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
  if ((s.voice === 'natural' || s.voice === 'browser') && window.Voice && Voice.supported) {
    if (activated) Voice.speak(Array.isArray(text) ? text.map(speakable) : speakable(text), mood, voiceOpts());
    return;
  }
  // classic visual-novel text blips
  if (!window.Sfx) return;
  Voice && Voice.stop();
  const pitch = { flustered: 1.25, happy: 1.15, proud: 1.1, sigh: .85, annoyed: .95 }[mood] || 1;
  const n = Math.min(26, Math.ceil(words / 2));
  for (let k = 0; k < n; k++) setTimeout(() => Sfx.play('blip', pitch), k * 55);
}
const voiceOpts = (t = cur()) => ({ pitch: t.pitch || 1, rate: t.rate || 1, kvoice: defaultK(t) });
const sayLine = ([mood, text], extra = '') => say(text + (extra ? ' ' + extra : ''), mood);

function syncPanel() {
  const h = $('#dialogue').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--panel-h', Math.ceil(h) + 'px');
}
new ResizeObserver(syncPanel).observe($('#dialogue'));

/* ---------- Chrome ---------- */
function updatePoints() {
  const b = B(active());
  $('#pointsNum').textContent = pts();
  $('#rankName').textContent = rankOf(pts()).title;
  $('#pointsIcon').textContent = b.icon;
  $('#points').title = cap(b.pts) + ' with ' + short(active());
}
function popPoints(n) {
  const p = document.createElement('span');
  p.className = 'pop'; p.textContent = '+' + n;
  $('#points').appendChild(p);
  setTimeout(() => p.remove(), 1200);
  Sfx.play('points');
}
function faceFor(mood, id) { const f = facesOf(id); return f[mood] || f.neutral || null; }
function applyFace(mood = document.body.dataset.mood || 'neutral') {
  const face = faceFor(mood), any = Object.keys(facesOf()).length;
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
    $('.pchange', f).textContent = 'Customize';
  });
}
// everything on screen that names or shows the tutor
function applyTutor() {
  const t = cur();
  $$('.tname').forEach(el => { el.textContent = fullName(t); });
  $('#portrait').setAttribute('aria-label', fullName(t));
  $$('.akari-img').forEach(i => { i.alt = fullName(t); });
  $('#brandName').textContent = 'with ' + short(active());
  document.title = 'Study Room · ' + short(active());
  document.documentElement.style.setProperty('--th', t.hue == null ? 330 : t.hue);
  $$('.pchar .orb-host').forEach(h => { h.dataset.style = orbStyle(t); });
  $$('.mood-label').forEach(el => { el.textContent = moodLabel(document.body.dataset.mood); });
  applyFace();
  if (window.Voice) Voice.setPreferred(t.voiceName || '', t.pron === 'he');
  updatePoints();
}
let uploadMood = 'neutral', uploadFor = null;
function handleFile(file, mood = 'neutral', id = cur().id) {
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
    const faces = facesOf(id), prev = faces[mood];
    faces[mood] = { url, fit: cut ? 'contain' : 'cover' };
    try { storeFaces(id); }
    catch {
      if (prev) faces[mood] = prev; else delete faces[mood];
      return say("That picture's too big to save — there's no room left. Try a smaller one, or remove a picture from another tutor.", 'annoyed');
    }
    renderFaceGrid();
    if (id !== cur().id) return;
    applyFace();
    const p = P();
    const label = (FACE_ORDER.find(f => f[0] === mood) || [, 'Default'])[1].toLowerCase();
    if (mood === 'neutral') sayLine(p.face);
    else say(p.faceMood.replace('{label}', label), mood);
  };
  img.src = URL.createObjectURL(file);
}
function setView(html, keepDraft = false) {
  lessonAt = null;
  if (deck && !html.includes('id="fc"') && !html.includes('· Cards</p>')) deck = null;
  if (draft && !keepDraft) endDraft();
  $('#stage').innerHTML = `<div class="view">${html}</div>`;
  window.scrollTo(0, 0);
  Sfx.play('page');
}

/* ---------- Views ---------- */
let session = null;

// first visit (and once for everyone after the redesign): name the tutor and decide who they are
function intro() {
  session = null;
  const t = active();
  const isDefault = t.id === 'suzu' && t.name === SUZU.name;
  setView(`
    <section class="glass hero setup">
      <div>
        <p class="eyebrow">Chemistry · History</p>
        <h1>Study <em>Room</em></h1>
        <form id="setupForm" class="setup-grid" autocomplete="off">
          <label class="fld"><span>Your name</span><input class="field" id="suYou" maxlength="24" value="${esc(state.name)}" required></label>
          <label class="fld"><span>Tutor's name <small>optional</small></span><input class="field" id="suName" maxlength="40" value="${isDefault ? '' : esc(t.name)}" placeholder="${esc(fullName(t))}"></label>
          <div class="row wide"><button class="btn glass primary">Start →</button></div>
        </form>
      </div>
    </section>`);
  say('Type your name to start.', 'neutral');
  $('#setupForm').addEventListener('submit', e => {
    e.preventDefault();
    const you = $('#suYou').value.trim(), nm = $('#suName').value.trim();
    if (!you) return;
    state.name = you.slice(0, 24); state.setup = true; save();
    if (nm) { t.name = nm.slice(0, 40); t.nick = nm.length <= 14 ? nm : nm.split(/\s+/)[0].slice(0, 20); saveTutors(); applyTutor(); }
    home(false);
    sayLine(P().introDone);
  });
  setTimeout(() => { const f = state.name ? $('#suName') : $('#suYou'); f && f.focus({ preventScroll: true }); }, 300);
}
function setupPick(k, v) {
  const t = active();
  if (k === 'orb') t.look = { orb: v };
  else if (k === 'pron') { t.pron = v; t.kvoice = ''; }
  else if (k === 'persona') { t.persona = v; if (t.persona2 === v) t.persona2 = ''; }
  saveTutors(); applyTutor();
  $$(`[data-act="setup${cap(k)}"]`).forEach(b => b.classList.toggle('on', b.dataset.id === v));
  if (k === 'persona') { const l = pick(P().right); say(l[1], l[0]); }
  if (k === 'pron') sayLine(P().voiceTest);
}

function topicCard(t) {
  const total = t.qs.length;
  const done = t.qs.filter((_, i) => state.done[qid(t.id, i)]).length;
  const best = state.best[t.id];
  return `<article class="glass topic" style="--hue:${t.hue}">
      <div class="ticon">${t.num}${t.unit ? ' · ' + esc(t.unit.split('·')[0].trim()) : ''}</div>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.blurb)}</p>
      <div class="meter"><i style="width:${Math.round(done / total * 100)}%"></i></div>
      <div class="tmeta"><span>${done}/${total} mastered</span><span>${best != null ? `Best ${best}%` : ''}</span></div>
      <div class="trow">
        <button class="btn glass" data-act="lesson" data-id="${t.id}">Lesson</button>
        <button class="btn glass" data-act="cards" data-id="${t.id}">Cards</button>
        <button class="btn glass primary" data-act="quiz" data-id="${t.id}">Quiz · ${total}</button>
      </div>
    </article>`;
}
function home(greet = true) {
  session = null;
  const t = active(), b = B(t), r = rankOf(pts()), S = subj();
  document.body.dataset.subject = S.id;
  const tabs = SUBJECTS.map(sj => {
    const n = countQs(sj.topics), done = sj.topics.reduce((k, tp) => k + tp.qs.filter((_, i) => state.done[qid(tp.id, i)]).length, 0);
    return `<button class="glass subj ${sj.id === S.id ? 'on' : ''}" data-act="subject" data-id="${sj.id}" style="--hue:${sj.hue}" aria-pressed="${sj.id === S.id}">
      <span class="sic">${sj.emoji}</span><span>${esc(sj.label)}<small>${done}/${n} mastered</small></span></button>`;
  }).join('');
  // group topics by unit when the subject has units
  let cards = '', unit = null, group = [];
  const flush = () => { if (group.length) cards += `${unit ? `<h2 class="unit-h"><span>${esc(unit)}</span></h2>` : ''}<div class="grid">${group.join('')}</div>`; group = []; };
  S.topics.forEach(tp => {
    if ((tp.unit || null) !== unit) { flush(); unit = tp.unit || null; }
    group.push(topicCard(tp));
  });
  flush();
  const m = state.mistakes.filter(inSubject).length;
  const total = countQs(S.topics);
  setView(`
    <section class="hero glass">
      <div>
        <p class="eyebrow">${esc(S.label)} review · ${total} questions</p>
        <h1>Study with <span class="grad">${esc(short(t))}</span></h1>
        <p class="lede">Lessons, flashcards and quizzes from your review sheets.</p>
        <div class="row hero-btns">
          <button class="btn glass small-btn" data-act="tutors">Change tutor</button>
          <button class="btn glass small-btn" data-act="edit" data-id="${esc(t.id)}">Customize ${esc(short(t))}</button>
        </div>
      </div>
      <div class="rank glass">
        <span class="rlabel">${esc(cap(b.bond))}</span>
        <strong>${esc(r.title)}</strong>
        <div class="meter"><i style="width:${r.pct}%"></i></div>
        <small>${pts()} pts · ${r.next ? `${r.next.min - pts()} to “${esc(r.next.title)}”` : 'Max rank. Don’t let it go to your head.'}</small>
      </div>
    </section>
    <nav class="subjects" aria-label="Subject">${tabs}</nav>
    ${cards}
    <div class="grid">
      <article class="glass topic special" style="--hue:300">
        <div class="ticon">MIX</div>
        <div><h3>Mixed sprint</h3><p>10 random ${esc(S.word)} questions from every topic.</p></div>
        <button class="btn glass primary" data-act="sprint">Start</button>
      </article>
      <article class="glass topic special" style="--hue:0">
        <div class="ticon">FIX</div>
        <div><h3>Mistake review</h3><p>${m ? `${m} ${esc(S.word)} question${m > 1 ? 's' : ''} to fix.` : 'Nothing to fix yet.'}</p></div>
        <button class="btn glass" data-act="review" ${m ? '' : 'disabled'}>Review</button>
      </article>
    </div>`);
  if (greet) sayLine(pick(lines('home')));
}
function setSubject(id) {
  if (!SUBJ[id] || id === state.subject) return;
  state.subject = id; save();
  home(false);
  const S = subj();
  say(`${S.label}. Pick a topic.`, P().moods.greet);
}

let lessonAt = null;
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
  lessonAt = { tid, i, n: slides.length };
  const p = P();
  let line = p.useOriginal ? s.say : (s.plain || s.say);
  let mood = s.mood || 'neutral';
  if (p.moodMap && p.moodMap[mood]) mood = p.moodMap[mood];
  if (i === 0 && p.lessonStart.length) line = pick(p.lessonStart).split('{topic}').join(t.title) + ' ' + line;
  say(line, mood);
}

function begin(ids, meta, line) {
  session = { ids, i: 0, score: 0, streak: 0, ...meta };
  renderQ();
  sayLine(line);
}
function startQuiz(tid) {
  const t = TOPIC[tid], p = P();
  const line = p.useOriginal && t.quizIntro ? ['smug', t.quizIntro] : [p.moods.greet, pick(p.quizIntro).split('{topic}').join(t.title)];
  begin(t.qs.map((_, i) => qid(tid, i)), { tid, title: t.title, emoji: t.emoji }, line);
}
function startSprint() {
  const all = subj().topics.flatMap(t => t.qs.map((_, i) => qid(t.id, i)));
  begin(shuffle(all).slice(0, 10), { title: 'Mixed sprint', emoji: '' }, P().sprint);
}
function startReview() {
  const ms = state.mistakes.filter(inSubject);
  if (!ms.length) { home(false); return sayLine(P().noMistakes); }
  begin(shuffle(ms), { title: 'Mistake review', emoji: '' }, P().review);
}

const SYMS = [['×10ⁿ', 'x10^'], ['xʸ', '^'], ['x²', '^2'], ['x³', '^3'], ['−', '-'], ['.', '.'], ['⌫', 'back']];
function answerArea(q, subject) {
  if (q.t === 'mc') return `<div class="opts">${q.o.map((o, i) =>
    `<button class="glass opt" data-act="opt" data-i="${i}"><span class="key">${'ABCDEFG'[i]}</span><span>${fmt(o)}</span></button>`).join('')}</div>`;
  if (q.t === 'free') return `<input class="field" id="free" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(q.ph || 'Type your answer')}">` + (subject === 'chem' ? `
    <div class="symrow"><div class="symkeys" aria-label="Math keys">${SYMS.map(([l, v]) => `<button type="button" class="glass bchip sym" data-sym="${v}">${l}</button>`).join('')}
      <button type="button" class="glass bchip sym calc-key" data-act="calc">Calculator</button></div>
      <div class="freeprev" id="freePrev" aria-live="polite"></div></div>` : '');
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
      <span class="count"><span class="streak ${S.streak >= 2 ? 'on' : ''}" id="streak">${S.streak} in a row</span>Question ${S.i + 1} / ${S.ids.length}</span>
    </div>
    <div class="meter progress"><i style="width:${S.i / S.ids.length * 100}%"></i></div>
    <article class="glass qcard">
      <h2 class="qtext">${questionText(q)}</h2>
      ${answerArea(q, t.subject)}
      <div id="reveal"></div>
    </article>
    <div class="actions">
      <button class="btn glass" data-act="home">Quit</button>
      <span class="spacer"></span>
      ${q.t === 'mc' ? '<span class="kbd">Keys A–E · Enter</span>' : ''}
      <button class="btn glass" id="hintBtn" data-act="hint">Hint</button>
      <button class="btn glass primary" id="checkBtn" data-act="check">Check</button>
    </div>`);
  $$('.blank').forEach(x => x.addEventListener('input', () => { x.style.width = Math.max(14, x.value.length + 3) + 'ch'; }));
  const f = $('#free') || $('#open') || $('.blank');
  if (f && matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus({ preventScroll: true }), 50);
  // get the explanation and hint ready while they think, so the voice answers instantly
  if (state.sound.voice === 'natural' && window.Voice) setTimeout(() => {
    if (session !== S || S.ids[S.i] !== id) return;
    Voice.prefetch(speakable(fill(q.exp, false)), voiceOpts());
    Voice.prefetch(speakable(fill(q.hint, false)), voiceOpts());
  }, 1500);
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
    if (S.q.sel == null) return sayLine(P().pickOne);
    ok = S.q.sel === q.a;
  } else if (q.t === 'free') {
    const v = $('#free').value;
    if (!v.trim()) return sayLine(P().empty);
    ok = q.accept.map(norm).includes(norm(v));
  } else if (q.t === 'blank') {
    const ins = $$('.blank');
    if (ins.some(x => !x.value.trim())) return sayLine(P().empty);
    const res = ins.map((x, k) => blankOk(x.value, q.blanks[k]));
    ins.forEach((x, k) => x.classList.add(res[k] ? 'right' : 'wrong'));
    ok = res.every(Boolean);
  } else if (q.t === 'open') {
    const v = $('#open').value.toLowerCase();
    if (!v.trim()) return sayLine(P().empty);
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
    <p class="lbl">${esc(short())}'s answer</p><div>${fmt(q.model)}</div>
    <div class="row"><button class="btn glass primary" data-act="self" data-ok="1">I said basically that</button>
    <button class="btn glass" data-act="self" data-ok="0">I missed it</button></div></div>`;
  sayLine(P().selfGrade);
}

function finish(ok) {
  const S = session, id = S.ids[S.i], q = getQ(id);
  S.q.answered = true; S.q.grading = false;
  const before = rankOf(pts()).title;

  if (ok) {
    S.score++; S.streak++;
    const gain = S.q.hinted ? 5 : 10;
    state.pts[active().id] = pts() + gain; state.done[id] = true;
    state.mistakes = state.mistakes.filter(x => x !== id);
    popPoints(gain);
  } else {
    S.streak = 0;
    if (!state.mistakes.includes(id)) state.mistakes.push(id);
  }
  save(); updatePoints();
  Sfx.play(ok ? 'correct' : 'wrong');
  // the 3D layer answers too: a shockwave from the right option, the orb flashes (and sparks if right)
  const at = (q.t === 'mc' && $$('.opt')[q.a]) || $('.qcard');
  if (at) {
    const r = at.getBoundingClientRect();
    document.dispatchEvent(new CustomEvent('study:answer', { detail: { ok, x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } }));
  }
  if (!ok) { const c = $('.qcard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  const st = $('#streak');
  if (st) { st.textContent = S.streak + ' in a row'; st.classList.toggle('on', S.streak >= 2); if (ok && S.streak >= 2) { st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump'); } }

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

  const p = P();
  const line = ok ? (p.streak[S.streak] || pick(S.q.hinted ? lines('rightHint') : lines('right'))) : pick(lines('wrong'));
  const after = rankOf(pts()).title;
  const extra = q.exp + (after !== before ? ' ' + p.rankUp.replace('{rank}', esc(after)) : '');
  if (after !== before) Sfx.play('rankup');
  say(line[1] + ' ' + extra, after !== before ? p.rankUpMood : line[0], [line[1], q.exp, after !== before ? p.rankUp.replace('{rank}', esc(after)) : '']);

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
  if (Math.random() < .55) sayLine(pick(lines('next')));
}

function hint() {
  const S = session;
  if (!S || S.q.answered || S.q.hinted) return;
  S.q.hinted = true;
  $('#hintBtn').disabled = true;
  Sfx.play('hint');
  const hl = pick(lines('hint')), hq = getQ(S.ids[S.i]).hint;
  say(hl + ' ' + hq, 'thinking', [hl, hq]);
}

function results() {
  const S = session;
  S.over = true;
  const pct = Math.round(S.score / S.ids.length * 100);
  if (S.tid) { state.best[S.tid] = Math.max(state.best[S.tid] || 0, pct); save(); }
  const m = state.mistakes.filter(inSubject).length;
  setView(`
    <section class="glass results">
      <p class="eyebrow">${S.emoji} ${esc(S.title)}</p>
      <div class="ring" style="--p:0">${pct}%</div>
      <h2 style="margin:0;letter-spacing:-.02em">${S.score} of ${S.ids.length} correct</h2>
      <p>${esc(cap(B().pts))}: ${pts()} · ${esc(rankOf(pts()).title)}</p>
      <div class="actions" style="justify-content:center">
        <button class="btn glass" data-act="home">Topics</button>
        ${S.tid ? `<button class="btn glass" data-act="lesson" data-id="${S.tid}">Re-read lesson</button>` : ''}
        ${m ? `<button class="btn glass" data-act="review">Fix mistakes (${m})</button>` : ''}
        <button class="btn glass primary" data-act="retry">Try again</button>
      </div>
    </section>`);
  const [, mood, text] = P().results.find(r => pct >= r[0]);
  say(text.replace('{pct}', pct), mood);
  setTimeout(() => Sfx.play(pct >= 70 ? 'win' : 'meh'), 350);
  setTimeout(() => { const r = $('.ring'); if (r) r.style.setProperty('--p', pct); }, 60);
}

/* ---------- Flashcards ---------- */
let deck = null;
function cardFaces(q) {
  const front = q.t === 'blank' ? fmt(q.q).split('___').join('<span class="gap"></span>') : fmt(q.q);
  const back = q.t === 'mc' ? fmt(q.o[q.a]) : q.t === 'free' ? fmt(q.show) : q.t === 'blank' ? q.blanks.map(b => fmt(b.show)).join(' · ') : fmt(q.model);
  return { front, back, exp: fmt(q.exp) };
}
function startCards(tid) {
  const t = TOPIC[tid];
  deck = { tid, title: t.title, left: shuffle(t.qs.map((_, i) => qid(tid, i))), total: t.qs.length, known: 0, again: 0, flipped: false };
  renderCard();
  say(`${t.title} flashcards.`, P().moods.greet);
}
function renderCard() {
  const D = deck;
  if (!D.left.length) return cardsDone();
  const q = getQ(D.left[0]), f = cardFaces(q);
  D.flipped = false;
  setView(`
    <div class="crumbs">
      <span class="chip glass">${esc(D.title)} · Cards</span>
      <span class="count">${D.known} known · ${D.left.length} left</span>
    </div>
    <div class="meter progress"><i style="width:${D.known / D.total * 100}%"></i></div>
    <div class="fc" id="fc" tabindex="0" role="button" aria-label="Flashcard, press space to flip">
      <div class="fc-inner">
        <div class="fc-face fc-front glass"><p class="eyebrow">Question</p><div class="fc-text">${f.front}</div><p class="fc-hint">Click or press space to flip</p></div>
        <div class="fc-face fc-back glass"><p class="eyebrow">Answer</p><div class="fc-text">${f.back}</div><div class="fc-exp">${f.exp}</div></div>
      </div>
    </div>
    <div class="actions">
      <button class="btn glass" data-act="home">Done</button>
      <span class="spacer"></span>
      <span class="kbd">Space flip · 1 again · 2 got it</span>
      <button class="btn glass" id="fcAgain" data-act="cardAgain" disabled>Again</button>
      <button class="btn glass primary" id="fcGot" data-act="cardGot" disabled>Got it</button>
    </div>`);
  lessonAt = null;
}
function flipCard() {
  const D = deck, el = $('#fc');
  if (!D || !el) return;
  D.flipped = !D.flipped;
  el.classList.toggle('flipped', D.flipped);
  Sfx.play('page');
  $('#fcAgain').disabled = $('#fcGot').disabled = !D.flipped;
  if (D.flipped) { const q = getQ(D.left[0]); say(q.exp, 'neutral'); }
}
function cardAnswer(known) {
  const D = deck;
  if (!D || !D.flipped) return;
  const id = D.left.shift();
  if (known) { D.known++; Sfx.play('select'); }
  else { D.again++; D.left.splice(Math.min(D.left.length, 3), 0, id); } // see it again soon
  renderCard();
  if (known && Math.random() < .35) sayLine(pick(lines('next')));
}
function cardsDone() {
  const D = deck;
  setView(`
    <section class="glass results">
      <p class="eyebrow">${esc(D.title)} · Cards</p>
      <div class="ring" style="--p:100">${D.total}</div>
      <h2 style="margin:0">All ${D.total} cards done</h2>
      <p>${D.again ? `${D.again} flip${D.again > 1 ? 's' : ''} needed a second look.` : 'Every card on the first try.'}</p>
      <div class="actions" style="justify-content:center">
        <button class="btn glass" data-act="home">Topics</button>
        <button class="btn glass" data-act="cards" data-id="${D.tid}">Shuffle again</button>
        <button class="btn glass primary" data-act="quiz" data-id="${D.tid}">Take the quiz</button>
      </div>
    </section>`);
  const p = P(), pct = Math.round(D.total / (D.total + D.again) * 100);
  const [, mood, text] = p.results.find(r => pct >= r[0]);
  say(text.replace('{pct}', pct) + ' Now try the quiz while it’s fresh.', mood);
  Sfx.play('win');
  deck = null;
}

function retry() {
  const S = session;
  if (S.tid) return startQuiz(S.tid);
  if (S.title === 'Mixed sprint') return startSprint();
  return startReview();
}

/* ---------- Tutors: pick, make, customize ---------- */
function thumb(t) {
  const f = faceFor('neutral', t.id);
  return f ? `<div class="tthumb ${f.fit === 'contain' ? 'contain' : ''}" style="background-image:url('${f.url}')"></div>`
    : `<div class="tthumb">${orbThumb(t)}</div>`;
}
function tutorsView() {
  session = null;
  const a = active();
  const cards = tutors.list.map(t => {
    const p = P(t), b = B(t), on = t.id === a.id, n = state.pts[t.id] || 0;
    const r = B(t).ranks.reduce((acc, x) => (n >= x.min ? x : acc), b.ranks[0]);
    return `<article class="glass topic tutor-card ${on ? 'on' : ''}" style="--th:${t.hue == null ? 330 : t.hue}">
      <div class="tc-top">${thumb(t)}
        <div><h3>${esc(fullName(t))}</h3>
        ${t.from ? `<p class="from">${esc(t.from)}</p>` : ''}
        <p class="tags"><span>${esc(p.label)}</span><span>${b.icon} ${esc(b.label)}</span></p></div></div>
      <div class="tmeta"><span>${n} ${esc(b.pts)}</span><span>${esc(r.title)}</span></div>
      <div class="trow">
        <button class="btn glass" data-act="edit" data-id="${esc(t.id)}">Customize</button>
        <button class="btn glass primary" data-act="useTutor" data-id="${esc(t.id)}" ${on ? 'disabled' : ''}>${on ? 'Your tutor' : 'Study with'}</button>
      </div>
    </article>`;
  }).join('');
  setView(`
    <section class="glass hero intro">
      <div>
        <p class="eyebrow">Tutors</p>
        <h1>Who's teaching you <span class="grad">today?</span></h1>
        <p class="lede">Pick a tutor or make a new one. Each tutor keeps their own points.</p>
      </div>
    </section>
    <div class="grid">${cards}
      <article class="glass topic tutor-card new">
        <div class="tc-top"><div class="tthumb plus"><span>+</span></div>
          <div><h3>Make a tutor</h3><p class="from">Any character: from a show, a game, a book, or your own idea.</p></div></div>
        <div class="trow"><button class="btn glass primary" data-act="newTutor">Create</button></div>
      </article>
    </div>
    <div class="actions"><button class="btn glass" data-act="home">Back</button></div>`);
  say(tutors.list.length > 1 ? "Choose who teaches you. …Choose wisely." : "Want someone else to teach you? Make a new tutor — any character you like.", 'thinking');
}

function useTutor(id) {
  if (!tutors.list.some(t => t.id === id)) return;
  tutors.active = id; saveTutors();
  applyTutor();
  if (!state.name) return intro();
  home(false);
  sayLine(P().hello);
}

function endDraft() {
  if (draftNew && draft) dropFaces(draft.id); // a tutor that was never saved takes its pictures with it
  draft = null; draftNew = false;
  applyTutor();
}

function voiceOptions(sel) {
  const names = window.Voice ? Voice.list() : [];
  return `<option value="">Automatic (best on this device)</option>` + names.map(n => `<option value="${esc(n)}" ${n === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');
}
function kvoiceOptions(sel) {
  const groups = [['Female voices', /^[ab]f_/], ['Male voices', /^[ab]m_/]];
  return groups.map(([label, re]) => `<optgroup label="${label}">` + Voice.KOKORO.filter(([id]) => re.test(id))
    .map(([id, name]) => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(name)}</option>`).join('') + '</optgroup>').join('');
}
const rnd = a => a[Math.floor(Math.random() * a.length)];
function orbCards(sel) {
  return ORB_STYLES.map(([k, label, desc]) => `<button type="button" class="glass pcard orbcard ${sel === k ? 'on' : ''}" data-act="look" data-k="orb" data-v="${k}" data-tilt>
    <span class="orb-css ${k}"></span><b>${label}</b><small>${desc}</small></button>`).join('');
}
function personaCards(sel, act, none) {
  return (none ? `<button type="button" class="glass pcard ${!sel ? 'on' : ''}" data-act="${act}" data-id=""><b>None</b><small>Just the main personality.</small></button>` : '') +
    Object.entries(PERSONAS).map(([k, p]) =>
      `<button type="button" class="glass pcard ${sel === k ? 'on' : ''}" data-act="${act}" data-id="${k}"><b>${esc(p.label)}</b><small>${esc(p.desc)}</small></button>`).join('');
}
function editTutor(id, toLook = false) {
  const src = id && tutors.list.find(t => t.id === id);
  if (draft) { draft = null; draftNew = false; } // leave any other draft (an unsaved new one is dropped below)
  draftNew = !src;
  draft = src ? JSON.parse(JSON.stringify(src)) : {
    id: newId(), name: '', nick: '', from: '', pron: 'she', persona: 'cheerful', persona2: '', mix: 25, bond: 'friends',
    kvoice: 'af_heart', voiceName: '', pitch: 1, rate: 1, hue: Math.floor(Math.random() * 360), look: { orb: rnd(ORB_STYLES)[0] }, lines: blankLines(),
  };
  draft.lines = Object.assign(blankLines(), draft.lines);
  if (!draft.look || !draft.look.orb) draft.look = { orb: 'liquid' };
  if (draft.mix == null) draft.mix = 25;
  const d = draft;
  const bondChips = Object.entries(BONDS).map(([k, b]) =>
    `<button type="button" class="glass bchip ${d.bond === k ? 'on' : ''}" data-act="bond" data-id="${k}">${b.icon} ${esc(b.label)}</button>`).join('');
  setView(`
    <section class="glass board editor">
      <p class="eyebrow">${draftNew ? 'New tutor' : 'Customize'}</p>
      <h2 id="edTitle">${draftNew ? 'Make your tutor' : esc(fullName(d))}</h2>
      <div class="ed-grid">
        <label class="fld"><span>Name</span><input class="field" id="edName" maxlength="40" placeholder="Their full name" value="${esc(d.name)}" autocomplete="off"></label>
        <label class="fld"><span>Short name <small>optional</small></span><input class="field" id="edNick" maxlength="20" placeholder="What the site calls them" value="${esc(d.nick || '')}" autocomplete="off"></label>
        <label class="fld"><span>From <small>optional</small></span><input class="field" id="edFrom" maxlength="80" placeholder="Show, game, book… or your own idea" value="${esc(d.from || '')}" autocomplete="off"></label>
        <label class="fld"><span>Pronouns</span><select class="field" id="edPron">
          <option value="she" ${d.pron === 'she' ? 'selected' : ''}>she / her</option>
          <option value="he" ${d.pron === 'he' ? 'selected' : ''}>he / him</option>
          <option value="they" ${d.pron === 'they' ? 'selected' : ''}>they / them</option>
          <option value="it" ${d.pron === 'it' ? 'selected' : ''}>it (robot, creature, anything)</option></select></label>
      </div>

      <div class="ed-sec" id="edLook">
        <div class="lbl">Look</div>
        <div class="look">
          <div class="lookprev"><div class="pframe" data-frame></div></div>
          <div class="lookctl">
            <p class="small">Shape and colour.</p>
            <div class="pgrid orbgrid" id="edOrbs">${orbCards(orbStyle(d))}</div>
            <div class="lbl">Colour <small>(the whole site picks this up)</small></div>
            <input type="range" class="hue" id="edHue" min="0" max="359" value="${d.hue == null ? 330 : d.hue}" aria-label="Colour">
          </div>
        </div>
      </div>

      <div class="ed-sec">
        <div class="lbl">Personality</div>
        <div class="pgrid">${personaCards(d.persona, 'persona')}</div>
        <div class="lbl">Mix in a second personality <small>optional</small></div>
        <p class="small">Some of their lines come from this one instead.</p>
        <div class="pgrid">${personaCards(d.persona2, 'persona2', true)}</div>
        <div class="mixrow" id="edMixRow" ${d.persona2 ? '' : 'hidden'}><span>Rarely</span><input type="range" id="edMix" min="5" max="60" step="5" value="${d.mix}" aria-label="How often the second personality shows"><span>Often</span></div>
      </div>

      <div class="ed-sec">
        <div class="lbl">Your relationship</div>
        <div class="chips">${bondChips}</div>
        <p class="small" id="edRanks" style="margin-top:.6rem"></p>
      </div>

      <div class="ed-sec">
        <div class="lbl">Voice</div>
        <div class="ed-grid">
          <label class="fld"><span>Natural voice</span><select class="field" id="edK">${kvoiceOptions(defaultK(d))}</select></label>
          <label class="fld"><span>Basic browser voice <small>used while the natural one loads</small></span><select class="field" id="edVoice">${voiceOptions(d.voiceName)}</select></label>
          <div class="fld sliders">
            <label>Pitch <input type="range" id="edPitch" min="0.8" max="1.25" step="0.01" value="${d.pitch || 1}"></label>
            <label>Speed <input type="range" id="edRate" min="0.75" max="1.35" step="0.05" value="${d.rate || 1}"></label>
          </div>
          <div class="fld" style="align-content:end"><button type="button" class="btn glass" data-act="edTest">▶ Test voice</button></div>
        </div>
        <p class="small" id="edVoiceNote" style="margin-top:.6rem"></p>
      </div>

      <div class="ed-sec">
        <div class="lbl" id="edFacesLbl">Pictures <small>optional</small></div>
        <p class="small">Optional: a picture for each mood, shown instead of the orb. Click a slot or drop an image on it. Pictures stay on this device.</p>
        <div class="faces" id="edFaces"></div>
      </div>

      <div class="ed-sec">
        <div class="lbl">Their own lines <small>optional</small></div>
        <p class="small">Catchphrases, one per line. Write <b>{name}</b> where your name goes. They get mixed in with the personality's lines.</p>
        <div class="ed-grid four">
          <label class="fld"><span>Greetings</span><textarea class="field" id="edGreet" rows="3" placeholder="Back again, {name}?">${esc(d.lines.greet)}</textarea></label>
          <label class="fld"><span>When you're right</span><textarea class="field" id="edRight" rows="3" placeholder="Nice one!">${esc(d.lines.right)}</textarea></label>
          <label class="fld"><span>When you're wrong</span><textarea class="field" id="edWrong" rows="3" placeholder="Not quite…">${esc(d.lines.wrong)}</textarea></label>
          <label class="fld"><span>Before a hint</span><textarea class="field" id="edHint" rows="3" placeholder="Okay, one clue:">${esc(d.lines.hint)}</textarea></label>
        </div>
      </div>
    </section>
    <div class="actions">
      <button class="btn glass" data-act="edCancel">Cancel</button>
      ${!draftNew && tutors.list.length > 1 ? '<button class="btn glass danger" data-act="edDelete">Delete tutor</button>' : ''}
      <span class="spacer"></span>
      <button class="btn glass primary" data-act="edSave">${draftNew ? 'Create & study' : 'Save'}</button>
    </div>`, true);
  buildFrames([$('.lookprev [data-frame]')]);
  edRanks();
  edVoiceNote();
  renderFaceGrid();
  applyTutor();
  if (toLook) setTimeout(() => $('#edLook').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  else if (draftNew) setTimeout(() => $('#edName').focus({ preventScroll: true }), 80);
  say(draftNew ? 'New tutor. Changes show up live.' : 'Changes show up live.', 'neutral');
}
function edVoiceNote() {
  const el = $('#edVoiceNote');
  if (!el) return;
  const st = Voice.status(), mode = state.sound.voice;
  el.textContent = mode !== 'natural' ? 'The natural voice is turned off in Settings, so the basic browser voice is used.'
    : st.state === 'ready' ? `Natural voice ready${st.device === 'webgpu' ? ' (fast mode)' : ''}.`
    : st.state === 'loading' ? `Natural voice downloading… ${st.pct}%. The basic voice fills in until it's ready.`
    : st.state === 'error' ? 'The natural voice couldn’t load on this device, so the basic browser voice is used.'
    : 'The natural voice downloads the first time it talks.';
}
function edRanks() {
  const el = $('#edRanks');
  if (el) el.textContent = 'Ranks: ' + B().ranks.map(r => r.title).join(' → ');
}
function edInput(e) {
  if (!draft) return;
  const el = e.target, d = draft;
  switch (el.id) {
    case 'edName': d.name = el.value; $('#edTitle').textContent = draftNew ? 'Make your tutor' : fullName(d); break;
    case 'edNick': d.nick = el.value; break;
    case 'edFrom': d.from = el.value; break;
    case 'edPron': d.pron = el.value; break;
    case 'edHue': d.hue = +el.value; break;
    case 'edVoice': d.voiceName = el.value; break;
    case 'edK': d.kvoice = el.value; if (e.type === 'change') voiceTest(); return;
    case 'edMix': d.mix = +el.value; return;
    case 'edPitch': d.pitch = +el.value; return;
    case 'edRate': d.rate = +el.value; return;
    case 'edGreet': d.lines.greet = el.value; return;
    case 'edRight': d.lines.right = el.value; return;
    case 'edWrong': d.lines.wrong = el.value; return;
    case 'edHint': d.lines.hint = el.value; return;
    default: return;
  }
  applyTutor();
}
function edLook(k, v) {
  if (!draft) return;
  draft.look[k] = v;
  $$('#edOrbs .orbcard').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  applyTutor();
}
function edPersona2(k) {
  if (!draft) return;
  draft.persona2 = PERSONAS[k] && k !== draft.persona ? k : '';
  $$('.pcard[data-act="persona2"]').forEach(b => b.classList.toggle('on', b.dataset.id === draft.persona2));
  $('#edMixRow').hidden = !draft.persona2;
  if (draft.persona2) { const l = pick(PERSONAS[draft.persona2].right); say(l[1], l[0]); }
}
function edPersona(k) {
  if (!draft || !PERSONAS[k]) return;
  draft.persona = k;
  if (draft.persona2 === k) edPersona2('');
  $$('.pcard[data-act="persona"]').forEach(b => b.classList.toggle('on', b.dataset.id === k));
  applyTutor();
  sayLine(pick(lines('right')));
}
function edBond(k) {
  if (!draft || !BONDS[k]) return;
  draft.bond = k;
  $$('.bchip').forEach(b => b.classList.toggle('on', b.dataset.id === k));
  edRanks(); applyTutor();
  sayLine(pick(lines('home')));
}
function edSave() {
  if (!draft) return;
  const d = draft;
  d.name = d.name.trim().slice(0, 40); d.nick = (d.nick || '').trim().slice(0, 20); d.from = (d.from || '').trim().slice(0, 80);
  if (!d.name) { $('#edName').focus(); return say("I need a name first. You can't study with a nameless tutor.", 'annoyed'); }
  const i = tutors.list.findIndex(t => t.id === d.id);
  if (i >= 0) tutors.list[i] = d; else tutors.list.push(d);
  tutors.active = d.id; saveTutors();
  draft = null; draftNew = false;
  applyTutor();
  if (!state.name) return intro();
  home(false);
  sayLine(P().hello);
}
function edDelete() {
  if (!draft || draftNew || tutors.list.length < 2) return;
  if (!confirm(`Delete ${fullName(draft)}? Their pictures and points go too.`)) return;
  const id = draft.id;
  tutors.list = tutors.list.filter(t => t.id !== id);
  if (tutors.active === id) tutors.active = tutors.list[0].id;
  delete state.pts[id]; save(); saveTutors();
  draft = null; dropFaces(id);
  applyTutor();
  tutorsView();
}
function renderFaceGrid() {
  const grid = $('#edFaces');
  if (!grid) return;
  const faces = facesOf();
  grid.innerHTML = FACE_ORDER.map(([m, label]) => `<div class="face-slot ${faces[m] ? 'set' : ''}" data-mood="${m}" role="button" tabindex="0" aria-label="${label} picture">
      <div class="fthumb"><span>+</span></div><small>${label}</small>
      ${faces[m] ? `<button type="button" class="fclear" data-clear="${m}" aria-label="Remove ${label} picture">×</button>` : ''}
    </div>`).join('');
  $$('.face-slot', grid).forEach(s => {
    const f = faces[s.dataset.mood];
    if (f) $('.fthumb', s).style.backgroundImage = `url("${f.url}")`;
  });
}
function pickFace(mood) { uploadMood = mood; uploadFor = cur().id; $('#faceIn').click(); }
$('#stage').addEventListener('input', edInput);
$('#stage').addEventListener('change', edInput);
$('#stage').addEventListener('click', e => {
  const clr = e.target.closest('[data-clear]');
  if (clr) {
    e.stopPropagation();
    delete facesOf()[clr.dataset.clear]; try { storeFaces(); } catch {}
    renderFaceGrid(); applyFace(); return;
  }
  const slot = e.target.closest('.face-slot');
  if (slot) pickFace(slot.dataset.mood);
});
$('#stage').addEventListener('keydown', e => {
  const slot = e.target.closest('.face-slot');
  if (slot && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickFace(slot.dataset.mood); }
});
$('#stage').addEventListener('dragover', e => { if (e.target.closest('.face-slot')) e.preventDefault(); });
$('#stage').addEventListener('drop', e => {
  const slot = e.target.closest('.face-slot');
  if (!slot) return;
  e.preventDefault();
  handleFile(e.dataTransfer.files[0], slot.dataset.mood);
});
$('#faceIn').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (uploadFor && uploadFor !== cur().id) return; // the tutor changed while the file picker was open
  handleFile(f, uploadMood);
});

/* ---------- Events ---------- */
$('#stage').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  switch (d.act) {
    case 'home': return home();
    case 'lesson': return lesson(d.id, 0);
    case 'cards': return startCards(d.id);
    case 'calc': return window.Calc && Calc.toggle();
    case 'cardAgain': return cardAnswer(false);
    case 'cardGot': return cardAnswer(true);
    case 'slide': return lesson(d.id, +d.i);
    case 'quiz': return startQuiz(d.id);
    case 'sprint': return startSprint();
    case 'review': return startReview();
    case 'retry': return retry();
    case 'opt': return selectOpt(+d.i);
    case 'hint': return hint();
    case 'check': return check();
    case 'self': return finish(d.ok === '1');
    case 'tutors': return tutorsView();
    case 'useTutor': return useTutor(d.id);
    case 'newTutor': return editTutor(null);
    case 'edit': return editTutor(d.id);
    case 'persona': return edPersona(d.id);
    case 'persona2': return edPersona2(d.id);
    case 'look': return edLook(d.k, d.v);
    case 'setupPron': return setupPick('pron', d.id);
    case 'setupPersona': return setupPick('persona', d.id);
    case 'setupOrb': return setupPick('orb', d.id);
    case 'subject': return setSubject(d.id);
    case 'bond': return edBond(d.id);
    case 'edTest': return voiceTest();
    case 'edSave': return edSave();
    case 'edCancel': { const was = draftNew; endDraft(); return was ? tutorsView() : home(); }
    case 'edDelete': return edDelete();
  }
});
$('#stage').addEventListener('click', e => {
  if (e.target.closest('#fc')) return flipCard();
  const k = e.target.closest('[data-sym]');
  const f = $('#free');
  if (!k || !f || f.disabled) return;
  const v = k.dataset.sym, a = f.selectionStart ?? f.value.length, b = f.selectionEnd ?? f.value.length;
  if (v === 'back') { const from = a === b ? Math.max(0, a - 1) : a; f.value = f.value.slice(0, from) + f.value.slice(b); f.setSelectionRange(from, from); }
  else { f.value = f.value.slice(0, a) + v + f.value.slice(b); f.setSelectionRange(a + v.length, a + v.length); }
  f.focus(); freePreview();
});
// show what a typed answer means: 1x10^-7 → 1 × 10⁻⁷
function freePreview() {
  const f = $('#free'), out = $('#freePrev');
  if (!f || !out) return;
  const v = f.value.trim();
  out.innerHTML = /[\^x*]/i.test(v) ? 'Reads as ' + esc(v).replace(/\s*[x*×]\s*10\s*\^?\s*\(?([-−]?\d+)\)?/gi, ' × 10<sup>$1</sup>').replace(/\^\(?([-−]?[\d.]+)\)?/g, '<sup>$1</sup>').replace(/-/g, '−') : '';
}
$('#stage').addEventListener('input', e => { if (e.target.id === 'free') freePreview(); });
$('#stage').addEventListener('dblclick', e => {
  const b = e.target.closest('.opt');
  if (b && session && !session.q.answered) { selectOpt(+b.dataset.i); check(); }
});

document.addEventListener('keydown', e => {
  const tag0 = document.activeElement && document.activeElement.tagName;
  if (lessonAt && !$('#settings').open && tag0 !== 'INPUT' && tag0 !== 'TEXTAREA') {
    const L = lessonAt;
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && tag0 !== 'BUTTON')) { e.preventDefault(); return L.i < L.n - 1 ? lesson(L.tid, L.i + 1) : startQuiz(L.tid); }
    if (e.key === 'ArrowLeft' && L.i > 0) { e.preventDefault(); return lesson(L.tid, L.i - 1); }
  }
  if (deck && $('#fc') && !$('#settings').open) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return flipCard(); }
    if (e.key === '1') return cardAnswer(false);
    if (e.key === '2') return cardAnswer(true);
  }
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
$('#homeBtn').addEventListener('click', () => (state.name && state.setup ? home() : intro()));
$('#tutorBtn').addEventListener('click', () => { Sfx.play('tap'); tutorsView(); });

/* ---------- Settings ---------- */
const dlg = $('#settings');
function credit() {
  const t = active();
  if (t.id === 'suzu' && t.name === SUZU.name) return 'Suzu is an original character made for this site. Voice: Kokoro-82M, running on your device.';
  if (!t.from) return `${esc(fullName(t))} is a tutor you made. Voice: Kokoro-82M, running on your device.`;
  return `Fan-made study site. ${esc(fullName(t))} is from <i>${esc(t.from)}</i> and belongs to their creators. Not affiliated with them.`;
}
function showVoiceStatus(st = Voice.status()) {
  const natural = state.sound.voice === 'natural';
  $('#vbox').hidden = !natural;
  $('#vbarFill').style.width = (st.state === 'ready' ? 100 : st.pct || 0) + '%';
  $('#vstatText').textContent =
    st.state === 'ready' ? `Natural voice ready${st.device === 'webgpu' ? ' (fast mode)' : ' (light mode)'}.`
    : st.state === 'loading' ? `Downloading natural voice: ${st.pct}%. The basic voice is used until it's done.`
    : st.state === 'error' ? `Natural voice didn't load (${st.error}). Using the basic voice.`
    : 'Downloads once, the first time your tutor talks.';
  const pill = $('#vstat');
  pill.classList.toggle('on', natural && st.state === 'loading');
  pill.textContent = `natural voice ${st.pct}%`;
  edVoiceNote();
}
function openSettings() {
  $('#setName').value = state.name;
  $('#calmIn').checked = !!state.calm;
  $('#voiceMode').value = state.sound.voice;
  $('#vquality').value = state.sound.quality || 'auto';
  $('#sfxIn').checked = state.sound.sfx;
  $('#setTutorName').textContent = fullName(active());
  $('#credit').innerHTML = credit();
  showVoiceStatus();
  dlg.showModal();
}
$('#settingsBtn').addEventListener('click', () => { Sfx.play('tap'); openSettings(); });
Voice.onList(() => {
  const sel = $('#edVoice');
  if (sel && draft) sel.innerHTML = voiceOptions(draft.voiceName);
  applyTutor();
});
Voice.onStatus(showVoiceStatus);
function voiceTest() {
  if (state.sound.voice === 'off' || state.sound.voice === 'blips') { state.sound.voice = 'natural'; $('#voiceMode').value = 'natural'; Voice.setEngine('natural'); save(); showVoiceStatus(); }
  if (state.sound.muted) setMuted(false);
  sayLine(P().voiceTest);
}
$('#voiceMode').addEventListener('change', e => {
  state.sound.voice = e.target.value; save();
  Voice.stop();
  if (e.target.value === 'natural' || e.target.value === 'browser') Voice.setEngine(e.target.value);
  showVoiceStatus();
});
$('#vquality').addEventListener('change', e => { state.sound.quality = e.target.value; save(); Voice.setQuality(e.target.value); showVoiceStatus(); });
$('#voiceTest').addEventListener('click', voiceTest);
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
let afterClose = null;
dlg.addEventListener('close', () => {
  const v = $('#setName').value.trim();
  if (v && v !== state.name) { state.name = v.slice(0, 24); save(); if (!afterClose) sayLine(P().rename); }
  const go = afterClose; afterClose = null;
  if (go) go();
});
$('#setEditTutor').addEventListener('click', () => { afterClose = () => editTutor(active().id); dlg.close(); });
$('#setTutors').addEventListener('click', () => { afterClose = tutorsView; dlg.close(); });
$('#calmIn').addEventListener('change', e => { state.calm = e.target.checked; save(); document.body.classList.toggle('calm', state.calm); });
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all quiz progress and every tutor\'s points?')) return;
  const { name, calm, sound, subject, setup } = state;
  state = { ...DEFAULTS, pts: {}, done: {}, mistakes: [], best: {}, name, calm, sound, subject, setup };
  save(); updatePoints(); dlg.close(); home(false);
  sayLine(P().reset);
});

document.addEventListener('study:enter', () => {
  Sfx.play('page');
  if (lastSay) voiceOut(lastSay.parts ? lastSay.parts.filter(Boolean).map(x => fill(x, false)) : fill(lastSay.text, false), lastSay.mood, 12);
});

/* ---------- Mouse: cards tilt toward the cursor, buttons lean in, a soft light follows ---------- */
const TILT = '.topic, .opt, .subj, .pcard, .hero, .qcard, .board, .rank, .results, .chip, .portrait, .fc';
let tiltEl = null, magEl = null, mx = 0, my = 0, mq = false;
function untilt(el) { el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
function mouseFrame() {
  mq = false;
  const target = document.elementFromPoint(mx, my);
  const calm = document.body.classList.contains('calm');
  const el = !calm && target && target.closest(TILT);
  if (tiltEl && tiltEl !== el) untilt(tiltEl);
  tiltEl = el || null;
  if (el) {
    const r = el.getBoundingClientRect();
    const x = (mx - r.left) / r.width, y = (my - r.top) / r.height;
    const m = r.width * r.height > 260000 ? 1.4 : r.width * r.height > 90000 ? 3 : 6;
    el.style.setProperty('--rx', ((.5 - y) * m).toFixed(2) + 'deg');
    el.style.setProperty('--ry', ((x - .5) * m).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    el.classList.add('tilting');
  }
  const b = !calm && target && target.closest('.btn, .icon-btn, .bchip, .ochip');
  if (magEl && magEl !== b) { magEl.style.removeProperty('--tx'); magEl.style.removeProperty('--ty'); }
  magEl = b || null;
  if (b) {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--tx', (((mx - r.left) / r.width - .5) * 7).toFixed(1) + 'px');
    b.style.setProperty('--ty', (((my - r.top) / r.height - .5) * 5).toFixed(1) + 'px');
  }
}
document.addEventListener('pointermove', e => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  mx = e.clientX; my = e.clientY;
  document.body.classList.add('has-mouse');
  if (!mq) { mq = true; requestAnimationFrame(mouseFrame); }
}, { passive: true });
document.addEventListener('pointerleave', () => { document.body.classList.remove('has-mouse'); if (tiltEl) untilt(tiltEl); });
// glass distortion is a Chromium-only trick (SVG filters in backdrop-filter)
if (navigator.userAgentData && navigator.userAgentData.brands.some(b => /Chrom/.test(b.brand))) document.body.classList.add('lg-ok');

$('#calcBtn').addEventListener('click', () => { Sfx.play('tap'); Calc.toggle(); });
document.body.dataset.subject = state.subject;

/* ---------- Boot ---------- */
document.body.classList.toggle('calm', !!state.calm);
buildFrames();
Sfx.setSfx(state.sound.sfx);
setMuted(state.sound.muted);
Voice.setQuality(state.sound.quality || 'auto');
if (state.sound.voice === 'natural' || state.sound.voice === 'browser') Voice.setEngine(state.sound.voice);
applyTutor();
if (state.name && state.setup) home(); else intro();
})();

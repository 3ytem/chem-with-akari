(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- State ---------- */
const STORE = 'akari-chem-v1';
const DEFAULTS = { name: '', points: 0, done: {}, mistakes: [], avatar: '', best: {} };
let state;
try { state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORE) || '{}')); }
catch { state = { ...DEFAULTS }; }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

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
const MOODS = { neutral: '😌', smug: '😏', happy: '😊', annoyed: '😤', flustered: '😳', proud: '✨', thinking: '🤔', sigh: '😮‍💨' };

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
  $('#dialogue').dataset.mood = mood;
  const m = $('#mood');
  m.textContent = MOODS[mood] || MOODS.neutral;
  m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => el.classList.add('done'), $$('.w', el).length * 20 + 450);
  syncPanel();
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
}
function applyAvatar() {
  const f = $('#face');
  f.textContent = '';
  if (state.avatar) {
    const img = new Image(); img.alt = ''; img.src = state.avatar; f.appendChild(img);
  } else {
    const s = document.createElement('span'); s.textContent = 'A'; f.appendChild(s);
  }
}
function setView(html) {
  $('#stage').innerHTML = `<div class="view">${html}</div>`;
  window.scrollTo(0, 0);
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
$('#settingsBtn').addEventListener('click', () => {
  $('#setName').value = state.name;
  dlg.showModal();
});
dlg.addEventListener('close', () => {
  const v = $('#setName').value.trim();
  if (v && v !== state.name) { state.name = v.slice(0, 24); save(); say("{name}? …Fine. I'll call you that.", 'smug'); }
});
$('#avatarIn').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), S = 320;
    c.width = c.height = S;
    const s = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2 * 0.6, s, s, 0, 0, S, S);
    state.avatar = c.toDataURL('image/jpeg', .86);
    save(); applyAvatar(); URL.revokeObjectURL(img.src);
    say("W‑wait, where did you get that picture of me?! …It's fine. It's a good one. Whatever.", 'flustered');
  };
  img.src = URL.createObjectURL(file);
  e.target.value = '';
});
$('#avatarClear').addEventListener('click', () => { state.avatar = ''; save(); applyAvatar(); });
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all progress and couple points?')) return;
  const { name, avatar } = state;
  state = { ...DEFAULTS, done: {}, mistakes: [], best: {}, name, avatar };
  save(); updatePoints(); dlg.close(); home(false);
  say("Reset everything? …Fine. A fresh start. Don't waste it, {name}.", 'sigh');
});

/* ---------- Boot ---------- */
applyAvatar();
updatePoints();
if (state.name) home(); else intro();
})();

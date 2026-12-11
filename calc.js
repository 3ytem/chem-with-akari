/* Scientific calculator panel (no eval: a small recursive-descent parser).
   Understands + − × ÷ ^, parentheses, √, log, ln, sin/cos/tan (degrees), π, e, Ans,
   scientific notation typed as 6.022E23 or 6.022×10^23, and implied multiplication like 2(3) or 2π. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);

function tokenize(src) {
  const s = String(src).replace(/[×·*]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const num = /^(\d+\.?\d*|\.\d+)(E[+-]?\d+)?/.exec(s.slice(i));
    if (num) { out.push({ t: 'n', v: parseFloat(num[0]) }); i += num[0].length; continue; }
    const word = /^(sqrt|log|ln|sin|cos|tan|pi|ans|e)/i.exec(s.slice(i));
    if (word) {
      const w = word[0].toLowerCase();
      if (w === 'pi') out.push({ t: 'n', v: Math.PI });
      else if (w === 'e') out.push({ t: 'n', v: Math.E });
      else if (w === 'ans') out.push({ t: 'n', v: ans });
      else out.push({ t: 'f', v: w });
      i += word[0].length; continue;
    }
    if ('+-*/^()'.includes(c)) { out.push({ t: c }); i++; continue; }
    throw new Error('Can’t read “' + c + '”');
  }
  // implied multiplication: 2(3), 2π, (1)(2), 2sqrt(4)
  const res = [];
  out.forEach((tk, k) => {
    const prev = res[res.length - 1];
    if (prev && (prev.t === 'n' || prev.t === ')') && (tk.t === 'n' || tk.t === '(' || tk.t === 'f')) res.push({ t: '*' });
    res.push(tk);
  });
  return res;
}
function parse(tokens) {
  let p = 0;
  const peek = () => tokens[p], next = () => tokens[p++];
  const expect = t => { if (!peek() || peek().t !== t) throw new Error('Missing “' + t + '”'); p++; };
  function expr() { let v = term(); while (peek() && (peek().t === '+' || peek().t === '-')) { const o = next().t; const r = term(); v = o === '+' ? v + r : v - r; } return v; }
  function term() { let v = unary(); while (peek() && (peek().t === '*' || peek().t === '/')) { const o = next().t; const r = unary(); v = o === '*' ? v * r : v / r; } return v; }
  function unary() { if (peek() && peek().t === '-') { next(); return -unary(); } if (peek() && peek().t === '+') { next(); return unary(); } return power(); }
  function power() { const b = atom(); if (peek() && peek().t === '^') { next(); return Math.pow(b, unary()); } return b; }
  function atom() {
    const tk = next();
    if (!tk) throw new Error('Unfinished');
    if (tk.t === 'n') return tk.v;
    if (tk.t === '(') { const v = expr(); if (peek() && peek().t === ')') next(); return v; } // a missing ")" at the end is fine
    if (tk.t === 'f') {
      const hasParen = peek() && peek().t === '(';
      const x = hasParen ? (next(), (() => { const v = expr(); if (peek() && peek().t === ')') next(); return v; })()) : unary();
      const rad = x * Math.PI / 180;
      return { sqrt: Math.sqrt(x), log: Math.log10(x), ln: Math.log(x), sin: Math.sin(rad), cos: Math.cos(rad), tan: Math.tan(rad) }[tk.v];
    }
    throw new Error('Unexpected “' + tk.t + '”');
  }
  const v = expr();
  if (p < tokens.length) throw new Error('Unexpected “' + tokens[p].t + '”');
  return v;
}
function evaluate(src) { const v = parse(tokenize(src)); if (!isFinite(v)) throw new Error(isNaN(v) ? 'Not a number' : 'Too big'); return v; }

// 6.022e23 → "6.022 × 10^23"; plain numbers stay plain
function format(v) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e7 || a < 1e-4) {
    const [m, e] = v.toExponential(6).split('e');
    return `${parseFloat(m)} × 10^${parseInt(e, 10)}`;
  }
  return String(parseFloat(v.toPrecision(10)));
}
const pretty = s => String(s).replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/\^\(?(−?[\d.]+)\)?/g, '<sup>$1</sup>');

let ans = 0, el = null, last = null;
const KEYS = [
  ['C', 'clear'], ['(', '('], [')', ')'], ['⌫', 'back'], ['÷', '÷'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['xʸ', '^'], ['×', '×'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['√', '√('], ['−', '−'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['log', 'log('], ['+', '+'],
  ['0', '0'], ['.', '.'], ['×10ⁿ', '×10^'], ['ln', 'ln('], ['=', 'eval'],
  ['(−)', '-'], ['x²', '^2'], ['π', 'π'], ['Ans', 'Ans'], ['Use', 'use'],
];
function build() {
  el = document.createElement('section');
  el.className = 'calc glass';
  el.setAttribute('aria-label', 'Calculator');
  el.innerHTML = `
    <div class="calc-head"><span>Calculator</span><button type="button" class="icon-btn calc-x" aria-label="Close calculator">×</button></div>
    <div class="calc-screen"><input class="calc-in" id="calcIn" autocomplete="off" spellcheck="false" aria-label="Expression" placeholder="e.g. 22.5 / 30.01 × 6.022E23">
      <div class="calc-out" id="calcOut" aria-live="polite">0</div></div>
    <div class="calc-keys">${KEYS.map(([l, a]) => `<button type="button" class="ck${/^[\d.]$/.test(l) ? ' num' : ''}${a === 'eval' ? ' eq' : ''}${a === 'use' ? ' use' : ''}" data-k="${a}">${l}</button>`).join('')}</div>
    <p class="calc-tip">Type with your keyboard too. Enter = equals. “Use” puts the answer into the question.</p>`;
  document.body.appendChild(el);
  const inp = $('#calcIn', el);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (e.target.closest('.calc-x')) return close();
    if (!b) return;
    const k = b.dataset.k;
    if (k === 'clear') { inp.value = ''; show(0, true); }
    else if (k === 'back') inp.value = inp.value.slice(0, -1);
    else if (k === 'eval') run();
    else if (k === 'use') use();
    else insert(inp, k);
    if (k !== 'use') inp.focus({ preventScroll: true });
    preview();
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); run(); } if (e.key === 'Escape') close(); });
  inp.addEventListener('input', preview);
}
function insert(inp, text) {
  const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? inp.value.length;
  inp.value = inp.value.slice(0, a) + text + inp.value.slice(b);
  const at = a + text.length;
  inp.setSelectionRange(at, at);
}
function preview() {
  const inp = $('#calcIn', el), out = $('#calcOut', el);
  if (!inp.value.trim()) { out.innerHTML = pretty(format(ans)); out.classList.remove('err', 'live'); return; }
  try { out.innerHTML = '= ' + pretty(format(evaluate(inp.value))); out.classList.add('live'); out.classList.remove('err'); }
  catch { out.classList.remove('live'); }
}
function show(v, quiet) { const out = $('#calcOut', el); out.innerHTML = pretty(format(v)); out.classList.remove('err', 'live'); if (!quiet) out.classList.add('done'); setTimeout(() => out.classList.remove('done'), 300); }
function run() {
  const inp = $('#calcIn', el), out = $('#calcOut', el);
  if (!inp.value.trim()) return;
  try { ans = evaluate(inp.value); last = ans; show(ans); inp.value = ''; }
  catch (err) { out.textContent = err.message; out.classList.add('err'); }
}
// put the last result into the open answer box, in a form the checker accepts
function use() {
  const target = document.getElementById('free');
  if (last == null) run();
  if (!target || target.disabled || last == null) return;
  target.value = format(last).replace(/ × 10\^/, 'x10^');
  target.dispatchEvent(new Event('input', { bubbles: true }));
  target.focus();
}
function open() { if (!el) build(); el.classList.add('on'); document.body.classList.add('calc-open'); setTimeout(() => $('#calcIn', el).focus({ preventScroll: true }), 50); }
function close() { if (el) el.classList.remove('on'); document.body.classList.remove('calc-open'); }
window.Calc = { open, close, toggle() { el && el.classList.contains('on') ? close() : open(); }, evaluate, format, pretty };
})();

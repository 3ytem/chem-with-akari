/* Original illustrated tutor: a flat, ink-outlined SVG character built from a "look".
   Every mood has its own eyes, brows and mouth (closed + open for talking); CSS shows the
   group that matches body[data-mood]. Uploaded pictures replace this. */
(() => {
'use strict';
const INK = '#221b36';

/* ---------- colour helpers ---------- */
const rgb = h => { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const dark = (c, t) => mix(c, '#14102a', t);
const light = (c, t) => mix(c, '#ffffff', t);
function hsl(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return hex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

/* ---------- options shown in the editor ---------- */
const HAIR = [['long', 'Long'], ['bob', 'Bob'], ['pony', 'Ponytail'], ['buns', 'Space buns'], ['short', 'Short'], ['spiky', 'Spiky']];
const OUTFIT = [['uniform', 'Blazer'], ['hoodie', 'Hoodie'], ['sweater', 'Sweater'], ['sailor', 'Sailor']];
const ACC = [['none', 'None'], ['clip', 'Star clip'], ['glasses', 'Glasses'], ['bow', 'Bow'], ['headphones', 'Headphones'], ['cat', 'Cat ears']];
const SKINS = ['#fde3cf', '#f6d3bd', '#eebd9c', '#d9a07a', '#b97850', '#8d5a3b', '#62402c'];
const HAIRS = ['#2a2038', '#4a3426', '#8a4b2a', '#d9a55a', '#f1e2b8', '#c9c9d6', '#e0607e', '#7d5bd6', '#3f8fd0', '#38a589'];
const EYES = ['#6b3fd0', '#2f7fd8', '#2e9a6a', '#b0702c', '#c23a5a', '#4b3a2a'];
const DEFAULT = { hair: 'bob', hairColor: '#2a2038', skin: '#f6d3bd', eyes: '#6b3fd0', outfit: 'uniform', outfitColor: '', acc: 'clip' };

/* ---------- shapes ---------- */
const F = n => +n.toFixed(1);
// a fringe: from the right temple, along strand tips and the dips between them, to the left temple
function fringe(tips, dips) {
  let d = '';
  for (let i = 0; i < tips.length; i++) {
    const t = tips[i], p = i === 0 ? null : dips[i - 1];
    if (p) d += ` Q${F(t[0] + (p[0] - t[0]) * .1)} ${F(p[1] + (t[1] - p[1]) * .7)} ${t[0]} ${t[1]}`;
    const n = dips[i];
    if (n) d += ` Q${F(t[0] + (n[0] - t[0]) * .55)} ${F(t[1] - (t[1] - n[1]) * .2)} ${n[0]} ${n[1]}`;
  }
  return d;
}
const BANGS = {
  soft: { tips: [[203, 162], [184, 142], [163, 148], [144, 140], [124, 148], [107, 142], [97, 162]], dips: [[195, 124], [174, 116], [154, 112], [134, 114], [116, 118], [104, 128]] },
  swept: { tips: [[203, 158], [188, 138], [168, 146], [148, 134], [127, 144], [110, 134], [97, 156]], dips: [[196, 118], [178, 108], [159, 102], [139, 104], [120, 106], [105, 118]] },
  spiky: { tips: [[205, 154], [189, 134], [170, 144], [150, 128], [129, 142], [111, 128], [95, 152]], dips: [[198, 112], [181, 102], [161, 98], [140, 100], [120, 102], [104, 112]] },
};
function frontHair(kind) {
  const b = BANGS[kind];
  // crown: left temple up over the head to the right temple, then the fringe back
  const top = kind === 'spiky'
    ? 'M94 160 C84 122 92 96 104 84 L100 58 L122 72 L132 46 L148 66 L164 44 L172 68 L196 54 L192 82 C208 98 214 126 206 160'
    : 'M96 164 C86 108 112 66 150 64 C190 64 214 108 204 164';
  return { d: top + ' L' + b.tips[0][0] + ' ' + b.tips[0][1] + fringe(b.tips, b.dips) + ' Z', shade: b };
}
const BACK = {
  long: 'M98 128 C80 196 80 280 66 382 C112 398 188 398 234 382 C220 280 220 196 202 128 Z',
  bob: 'M96 130 C82 182 86 230 98 252 C124 262 176 262 202 252 C214 230 218 182 204 130 Z',
  pony: 'M98 136 C92 180 98 210 108 226 L192 226 C202 210 208 180 202 136 Z',
  buns: 'M96 130 C84 178 88 220 100 240 C126 250 174 250 200 240 C212 220 216 178 204 130 Z',
  short: 'M98 140 C96 180 100 204 108 218 L192 218 C200 204 204 180 202 140 Z',
  spiky: 'M96 140 C92 180 98 206 106 220 L194 220 C202 206 208 180 204 140 Z',
};
const LOCKS = { // side locks that fall in front of the shoulders
  long: 'M98 146 C90 200 90 262 88 336 C98 344 110 342 116 332 C112 266 110 206 110 160 Z',
  bob: 'M98 146 C92 186 92 224 98 252 C106 258 116 256 118 246 C114 214 110 184 110 158 Z',
  pony: 'M98 148 C94 180 94 206 98 228 C104 232 112 230 114 222 C112 200 110 180 110 158 Z',
  buns: 'M98 146 C92 184 92 220 98 246 C106 252 116 250 118 240 C114 210 110 182 110 158 Z',
};
const mirror = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${F(300 - x)} ${y}`);

/* ---------- face parts per mood ---------- */
// eyes: kind open | smug | wide | look | happy | content | sigh
function eye(cx, side, kind, c, id) {
  const s = side; // -1 left, 1 right
  const outer = cx - 15 * s * -1; // outer corner x
  if (kind === 'happy') return `<path d="M${cx - 13} 178 Q${cx} 162 ${cx + 13} 178" class="ln" stroke-width="5"/>`;
  if (kind === 'content') return `<path d="M${cx - 13} 174 Q${cx} 184 ${cx + 13} 174" class="ln" stroke-width="5"/><path d="M${cx + 13 * s} 174 l${5 * s} -3" class="ln" stroke-width="3"/>`;
  if (kind === 'sigh') return `<path d="M${cx - 13} 176 Q${cx} 181 ${cx + 13} 176" class="ln" stroke-width="5"/><path d="M${cx - 8} 182 l-2 4 M${cx} 183 l0 4 M${cx + 8} 182 l2 4" class="ln" stroke-width="2"/>`;
  const wide = kind === 'wide', lid = kind === 'smug' ? 9 : kind === 'narrow' ? 5 : 0;
  const ry = wide ? 16 : 14, irx = wide ? 8 : 9.5, iry = wide ? 10 : 12;
  const lx = kind === 'look' ? 5 : 0, ly = kind === 'look' ? -4 : 0;
  const top = 174 - ry + lid;
  return `<g class="eye">
    <clipPath id="${id}"><ellipse cx="${cx}" cy="174" rx="12.5" ry="${ry}"/></clipPath>
    <ellipse cx="${cx}" cy="174" rx="12.5" ry="${ry}" fill="#fff"/>
    <g clip-path="url(#${id})">
      <ellipse cx="${cx + lx}" cy="${177 + ly}" rx="${irx}" ry="${iry}" fill="${c.eye}"/>
      <ellipse cx="${cx + lx}" cy="${183 + ly}" rx="${irx * .7}" ry="${iry * .45}" fill="${c.eyeL}"/>
      <ellipse cx="${cx + lx}" cy="${176 + ly}" rx="${wide ? 3.4 : 4.6}" ry="${wide ? 4.6 : 6.4}" fill="${c.eyeD}"/>
      <circle cx="${cx + lx - 4}" cy="${170 + ly}" r="${wide ? 2.6 : 3.6}" fill="#fff"/>
      <circle cx="${cx + lx + 4}" cy="${182 + ly}" r="1.7" fill="#fff"/>
      ${lid ? `<rect x="${cx - 14}" y="150" width="28" height="${top - 150 + 1}" fill="${c.skin}"/>` : ''}
    </g>
    <path d="M${cx - 14} ${top + 4} Q${cx} ${top - 6 + lid * .4} ${cx + 14} ${top + 4}" class="ln" stroke-width="4.6"/>
    <path d="M${outer} ${top + 4} l${-6 * s * -1} -4" class="ln" stroke-width="3.4"/>
  </g>`;
}
// brows: [left, right] as small paths, drawn in the dark hair colour
const BROWS = {
  calm: ['M113 153 Q126 148 139 152', 'M161 152 Q174 148 187 153'],
  up: ['M113 150 Q126 143 139 148', 'M161 148 Q174 143 187 150'],
  smug: ['M113 155 Q126 152 139 154', 'M161 149 Q175 141 188 147'],
  angry: ['M113 149 L140 157', 'M160 157 L187 149'],
  worried: ['M113 155 L139 148', 'M161 148 L187 155'],
  think: ['M113 154 Q126 151 139 154', 'M161 148 Q174 141 187 146'],
};
const MOUTH = { // [closed, open]
  neutral: ['<path d="M142 216 Q150 221 158 216" class="ln" stroke-width="3.4"/>', '<path d="M142 214 Q150 228 158 214 Z" class="mo-fill"/>'],
  happy: ['<path d="M137 212 Q150 226 163 212" class="ln" stroke-width="3.6"/>', '<path d="M137 211 Q150 234 163 211 Z" class="mo-fill"/><path d="M143 222 Q150 218 157 222 Q150 229 143 222Z" class="tongue"/>'],
  smug: ['<path d="M140 217 Q153 220 162 209" class="ln" stroke-width="3.4"/>', '<path d="M141 215 Q154 226 162 210 Z" class="mo-fill"/>'],
  proud: ['<path d="M137 212 Q150 223 163 212" class="ln" stroke-width="3.6"/>', '<path d="M137 211 Q150 232 163 211 Z" class="mo-fill"/><path d="M139 212 L161 212 L159 216 L141 216Z" fill="#fff"/>'],
  annoyed: ['<path d="M141 219 Q150 212 159 219" class="ln" stroke-width="3.4"/>', '<path d="M140 219 Q150 208 160 219 Q150 225 140 219Z" class="mo-fill"/>'],
  flustered: ['<path d="M137 217 q4.3 -4 8.6 0 q4.3 4 8.6 0 q4.3 -4 8.6 0" class="ln" stroke-width="3.2"/>', '<ellipse cx="150" cy="217" rx="6" ry="7" class="mo-fill"/>'],
  thinking: ['<path d="M146 217 L161 214" class="ln" stroke-width="3.4"/>', '<ellipse cx="156" cy="216" rx="4.5" ry="5" class="mo-fill"/>'],
  sigh: ['<path d="M144 218 Q150 215 156 218" class="ln" stroke-width="3.2"/>', '<ellipse cx="150" cy="218" rx="5" ry="6" class="mo-fill"/>'],
};
const FACE = { // eyes, brows, blush (0 none, 1 soft, 2 strong)
  neutral: ['open', 'calm', 0], happy: ['happy', 'up', 1], smug: ['smug', 'smug', 0], proud: ['content', 'up', 1],
  annoyed: ['narrow', 'angry', 0], flustered: ['wide', 'worried', 2], thinking: ['look', 'think', 0], sigh: ['sigh', 'worried', 0],
};
const FX = {
  annoyed: `<g transform="translate(206 104)"><path d="M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4" fill="none" stroke="#e8364f" stroke-width="4.5" stroke-linecap="round"/></g>`,
  flustered: `<path d="M214 132 C206 146 204 154 210 158 C216 162 222 156 220 148 C219 142 216 138 214 132Z" fill="#9fd8ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  proud: `<path d="M226 86 L230 98 L242 102 L230 106 L226 118 L222 106 L210 102 L222 98Z M66 118 L68 125 L75 127 L68 129 L66 136 L64 129 L57 127 L64 125Z" fill="#ffd34d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  thinking: `<g fill="${INK}"><circle cx="214" cy="118" r="4"/><circle cx="226" cy="104" r="5"/><circle cx="240" cy="88" r="6"/></g>`,
  sigh: `<path d="M168 228 q8 -6 16 0 q8 -6 12 2 q2 8 -8 8 q-10 6 -16 -2 q-8 0 -4 -8z" fill="#fff" stroke="${INK}" stroke-width="2.5" opacity=".9"/>`,
};

/* ---------- outfits ---------- */
function outfit(kind, c) {
  const body = 'M36 402 C38 330 80 290 132 280 L168 280 C220 290 262 330 264 402 Z';
  const base = `<path d="${body}" fill="${c.cloth}" class="ol"/>`;
  if (kind === 'hoodie') return base + '<g transform="translate(0 -10)">' + `<path d="M104 296 C108 270 192 270 196 296 C184 318 116 318 104 296Z" fill="${c.clothD}" class="ol"/>
     <path d="M136 306 L132 352 M164 306 L168 352" class="ln" stroke-width="3"/><circle cx="132" cy="354" r="4" fill="${c.acc}" class="ol2"/><circle cx="168" cy="354" r="4" fill="${c.acc}" class="ol2"/>
     <path d="M96 402 Q100 370 112 352 M204 402 Q200 370 188 352" class="ln" stroke-width="3" opacity=".5"/>` + '</g>';
  if (kind === 'sweater') return base + '<g transform="translate(0 -10)">' + `<path d="M126 290 Q150 312 174 290" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M122 287 Q150 318 178 287" class="ln" stroke-width="3"/>
     <path d="M70 402 L76 360 M230 402 L224 360" class="ln" stroke-width="3" opacity=".45"/>
     <g fill="${c.clothD}"><circle cx="110" cy="340" r="4"/><circle cx="190" cy="340" r="4"/><circle cx="150" cy="370" r="4"/><circle cx="96" cy="380" r="4"/><circle cx="204" cy="380" r="4"/></g>` + '</g>';
  if (kind === 'sailor') return base + '<g transform="translate(0 -10)">' + `<path d="M98 300 L150 360 L202 300 L230 318 L150 392 L70 318 Z" fill="#fff" class="ol"/>
     <path d="M86 312 L150 374 L214 312" fill="none" stroke="${c.clothD}" stroke-width="4"/>
     <path d="M150 348 L128 338 L132 366 Z M150 348 L172 338 L168 366 Z M146 352 L138 392 L150 384 L162 392 L154 352 Z" fill="${c.acc}" class="ol"/>` + '</g>';
  // blazer
  return base + '<g transform="translate(0 -10)">' + `<path d="M126 290 L150 352 L174 290 Z" fill="#fff" class="ol"/>
     <path d="M126 290 L112 312 L134 330 L120 402 M174 290 L188 312 L166 330 L180 402" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
     <path d="M150 312 L132 302 L134 326 Z M150 312 L168 302 L166 326 Z" fill="${c.acc}" class="ol"/><circle cx="150" cy="313" r="5.5" fill="${c.accD}" class="ol2"/>
     <circle cx="132" cy="370" r="4" fill="${c.clothD}"/><circle cx="168" cy="370" r="4" fill="${c.clothD}"/>` + '</g>';
}

/* ---------- accessories ---------- */
function accessory(kind, c, layer) {
  if (kind === 'glasses' && layer === 'face') return `<g fill="rgba(255,255,255,.18)" stroke="${INK}" stroke-width="3.4">
    <rect x="108" y="158" width="37" height="32" rx="10"/><rect x="155" y="158" width="37" height="32" rx="10"/></g>
    <path d="M145 170 Q150 165 155 170 M108 168 L99 164 M192 168 L201 164" class="ln" stroke-width="3"/>`;
  if (kind === 'clip' && layer === 'front') return `<path d="M181 118 L185 128 L196 129 L188 136 L190 147 L181 141 L172 147 L174 136 L166 129 L177 128Z" fill="${c.acc}" class="ol2"/><circle cx="181" cy="134" r="2.6" fill="#fff"/>`;
  if (kind === 'bow' && layer === 'front') return `<g transform="translate(184 78) rotate(14)"><path d="M0 0 L-30 -18 L-28 16 Z M0 0 L30 -18 L28 16 Z" fill="${c.acc}" class="ol"/><path d="M-16 -6 L-20 6 M16 -6 L20 6" class="ln" stroke-width="2.5" opacity=".45"/><rect x="-7" y="-8" width="14" height="16" rx="5" fill="${c.accD}" class="ol2"/></g>`;
  if (kind === 'headphones' && layer === 'front') return `<path d="M92 152 C82 52 218 52 208 152" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M92 152 C82 52 218 52 208 152" fill="none" stroke="${c.acc}" stroke-width="8" stroke-linecap="round"/>
    <rect x="78" y="140" width="26" height="46" rx="11" fill="${c.accD}" class="ol"/><rect x="196" y="140" width="26" height="46" rx="11" fill="${c.accD}" class="ol"/>
    <rect x="84" y="150" width="8" height="26" rx="4" fill="${c.acc}"/><rect x="208" y="150" width="8" height="26" rx="4" fill="${c.acc}"/>`;
  if (kind === 'cat' && layer === 'back') return `<path d="M100 108 L94 46 L144 74 Z M200 108 L206 46 L156 74 Z" fill="${c.hair}" class="ol"/>
    <path d="M106 96 L103 62 L130 78 Z M194 96 L197 62 L170 78 Z" fill="#ff9fbd"/>`;
  return '';
}

/* ---------- the whole character ---------- */
let uid = 0;
function svg(look = {}, opts = {}) {
  const L = Object.assign({}, DEFAULT, look);
  const k = 'av' + (uid++);
  const hue = opts.hue == null ? 330 : opts.hue;
  const acc = hsl(hue, 85, 62);
  const cloth = L.outfitColor || hsl((hue + 210) % 360, 38, 30);
  const c = {
    hair: L.hairColor, hairD: dark(L.hairColor, .38), hairL: light(L.hairColor, .4),
    skin: L.skin, skinD: mix(L.skin, '#b0566a', .28), blush: '#ff7d9a',
    eye: L.eyes, eyeD: dark(L.eyes, .62), eyeL: light(L.eyes, .38),
    cloth, clothD: dark(cloth, .3), acc, accD: dark(acc, .3),
  };
  const kind = L.hair === 'spiky' ? 'spiky' : L.hair === 'short' ? 'swept' : 'soft';
  const fh = frontHair(kind);
  const lock = LOCKS[L.hair];
  const face = 'M100 150 C100 104 122 86 150 86 C178 86 200 104 200 150 C200 188 190 214 172 232 C164 240 157 244 150 244 C143 244 136 240 128 232 C110 214 100 188 100 150 Z';

  const moods = Object.entries(FACE).map(([m, [ek, bk, blush]]) => {
    const [bl, br] = BROWS[bk];
    return `<g class="mood m-${m}">
      ${blush ? `<g opacity="${blush > 1 ? .85 : .45}"><ellipse cx="117" cy="200" rx="14" ry="7" fill="${c.blush}"/><ellipse cx="183" cy="200" rx="14" ry="7" fill="${c.blush}"/>
        ${blush > 1 ? `<path d="M108 204 l5 -8 M116 205 l5 -8 M124 204 l5 -8 M176 204 l5 -8 M184 205 l5 -8 M192 204 l5 -8" stroke="#d94a6a" stroke-width="2" stroke-linecap="round"/>` : ''}</g>` : ''}
      <g class="eyes">${eye(126, -1, ek, c, k + m + 'l')}${eye(174, 1, ek, c, k + m + 'r')}</g>
      <path d="${bl}" stroke="${c.hairD}" stroke-width="4.4" stroke-linecap="round" fill="none"/><path d="${br}" stroke="${c.hairD}" stroke-width="4.4" stroke-linecap="round" fill="none"/>
      <g class="mc">${MOUTH[m][0]}</g><g class="mo">${MOUTH[m][1]}</g>
    </g>`;
  }).join('');
  const fx = Object.entries(FX).map(([m, s]) => `<g class="mood fx m-${m}">${s}</g>`).join('');

  const pony = L.hair === 'pony' ? `<path d="M190 98 C238 88 266 150 252 236 C246 268 230 290 212 300 C222 266 222 232 212 202 C204 176 196 150 184 128 Z" fill="${c.hair}" class="ol"/>
    <path d="M214 130 C232 160 236 200 228 240" fill="none" stroke="${c.hairD}" stroke-width="3" stroke-linecap="round" opacity=".6"/>` : '';
  const buns = L.hair === 'buns' ? `<circle cx="104" cy="84" r="27" fill="${c.hair}" class="ol"/><circle cx="196" cy="84" r="27" fill="${c.hair}" class="ol"/>
    <path d="M90 74 Q100 64 114 68 M186 68 Q200 64 210 74" fill="none" stroke="${c.hairL}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>` : '';
  const tie = L.hair === 'pony' ? `<circle cx="192" cy="104" r="9" fill="${c.acc}" class="ol2"/>` : '';

  return `<svg class="av${opts.still ? ' still' : ''}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs><clipPath id="${k}f"><path d="${face}"/></clipPath></defs>
  <g class="av-body">
    ${pony}
    <path d="${BACK[L.hair] || BACK.bob}" fill="${c.hairD}" class="ol"/>
    ${accessory(L.acc, c, 'back')}${buns}
    <path d="M134 222 L134 270 Q150 280 166 270 L166 222 Z" fill="${c.skin}" class="ol"/>
    <path d="M133 236 Q150 252 167 236 L167 226 L133 226 Z" fill="${c.skinD}"/>
    ${outfit(L.outfit, c)}
  </g>
  <g class="av-head" transform="translate(150 250) scale(1.14) translate(-150 -250)">
    <ellipse cx="101" cy="170" rx="8" ry="13" fill="${c.skin}" class="ol"/><ellipse cx="199" cy="170" rx="8" ry="13" fill="${c.skin}" class="ol"/>
    <path d="${face}" fill="${c.skin}" class="ol"/>
    <g clip-path="url(#${k}f)"><path d="${fh.d}" fill="${c.skinD}" transform="translate(0 9)" opacity=".55"/></g>
    <path d="M151 195 L148 201" class="ln" stroke-width="2.6"/>
    ${moods}
    ${accessory(L.acc, c, 'face')}
    ${lock ? `<path d="${lock}" fill="${c.hair}" class="ol"/><path d="${mirror(lock)}" fill="${c.hair}" class="ol"/>` : ''}
    <path d="${fh.d}" fill="${c.hair}" class="ol"/>
    <path d="M114 100 Q150 80 186 100" fill="none" stroke="${c.hairL}" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 9" opacity=".75"/>
    ${tie}${accessory(L.acc, c, 'front')}
    ${fx}
  </g>
</svg>`;
}

window.Avatar = { svg, DEFAULT, HAIR, OUTFIT, ACC, SKINS, HAIRS, EYES, hsl };
})();

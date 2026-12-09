/* Sunset city background: skyline SVG + canvas with stars, bokeh lights and sakura petals. */
(() => {
'use strict';
const bg = document.querySelector('.bg');

// deterministic random so the skyline is the same every visit
function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function skyline() {
  const W = 1600, H = 320, r = rng(11);
  let far = '', near = '', win = '', x = -20;
  while (x < W) {
    const w = 46 + r() * 90, h = 100 + r() * 150;
    far += `<rect x="${x | 0}" y="${(H - h) | 0}" width="${w | 0}" height="${h | 0}"/>`;
    if (r() < .25) far += `<rect x="${(x + w / 2) | 0}" y="${(H - h - 26) | 0}" width="2" height="26"/>`;
    x += w + r() * 8;
  }
  x = -10;
  while (x < W) {
    const tall = r() < .14;
    const w = 38 + r() * 78, h = (tall ? 150 : 40) + r() * 130;
    const top = H - h;
    near += `<rect x="${x | 0}" y="${top | 0}" width="${w | 0}" height="${h | 0}"/>`;
    if (tall && r() < .7) near += `<rect x="${(x + w * .45) | 0}" y="${(top - 22) | 0}" width="2" height="22"/>`;
    for (let wy = top + 10; wy < H - 6; wy += 13)
      for (let wx = x + 6; wx < x + w - 8; wx += 10)
        if (r() < .17) win += `<rect x="${wx | 0}" y="${wy | 0}" width="4" height="6" opacity="${(.3 + r() * .65).toFixed(2)}"${r() < .07 ? ' class="tw" style="animation-delay:' + (r() * -8).toFixed(1) + 's"' : ''}/>`;
    x += w + 2 + r() * 12;
  }
  return `<svg class="city" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="cityFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3f83"/><stop offset="1" stop-color="#4a2462"/></linearGradient>
      <linearGradient id="cityNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1548"/><stop offset="1" stop-color="#140a26"/></linearGradient>
    </defs>
    <g fill="url(#cityFar)" opacity=".7">${far}</g>
    <g fill="url(#cityNear)">${near}</g>
    <g fill="#ffd58a">${win}</g>
  </svg>`;
}
bg.querySelector('.grain').insertAdjacentHTML('beforebegin', skyline());

// ---------- canvas particles ----------
const cv = document.createElement('canvas');
cv.className = 'fx';
bg.querySelector('.grain').before(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0;
function size() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (calm) draw(0, 0);
}

const R = Math.random;
const stars = Array.from({ length: 110 }, () => ({ x: R(), y: Math.pow(R(), 1.7) * .55, r: .35 + R() * 1.1, p: R() * 6.28, s: .5 + R() * 1.8 }));
const bokeh = Array.from({ length: 12 }, () => ({ x: R(), y: .3 + R() * .7, r: 18 + R() * 55, a: .05 + R() * .09, vy: .004 + R() * .01, p: R() * 6.28, c: R() < .5 ? '255,205,150' : '255,150,205' }));
const newPetal = any => ({
  x: R() * 1.2 - .15, y: any ? R() : -.04, s: 4 + R() * 6,
  vx: .012 + R() * .03, vy: .028 + R() * .04,
  rot: R() * 6.28, vr: (R() - .5) * 1.4, flip: R() * 6.28, vf: 1 + R() * 2.2, sway: R() * 6.28, tone: R(),
});
const petals = Array.from({ length: 26 }, () => newPetal(true));

function petalPath(s) {
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * .95, -s * .7, s * .75, s * .55, 0, s);
  ctx.bezierCurveTo(-s * .75, s * .55, -s * .95, -s * .7, 0, -s);
  ctx.closePath();
}

function draw(t, dt) {
  ctx.clearRect(0, 0, W, H);
  // stars
  ctx.fillStyle = '#fff';
  for (const s of stars) {
    const tw = .5 + .5 * Math.sin(t * s.s + s.p);
    ctx.globalAlpha = (.25 + .75 * tw) * Math.max(0, 1 - s.y / .55);
    ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // bokeh lights
  for (const b of bokeh) {
    b.y -= b.vy * dt;
    if (b.y < .25) { b.y = 1.08; b.x = R(); }
    const x = b.x * W + Math.sin(t * .25 + b.p) * 24, y = b.y * H;
    const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
    g.addColorStop(0, `rgba(${b.c},${b.a})`);
    g.addColorStop(.6, `rgba(${b.c},${b.a * .4})`);
    g.addColorStop(1, `rgba(${b.c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.283); ctx.fill();
  }
  // sakura petals
  for (const p of petals) {
    p.x += p.vx * dt + Math.sin(t * .9 + p.sway) * .0007;
    p.y += p.vy * dt;
    p.rot += p.vr * dt; p.flip += p.vf * dt;
    if (p.y > 1.05 || p.x > 1.1) Object.assign(p, newPetal(false));
    ctx.save();
    ctx.translate(p.x * W, p.y * H);
    ctx.rotate(p.rot);
    ctx.scale(Math.max(.18, Math.abs(Math.cos(p.flip))), 1);
    petalPath(p.s);
    ctx.fillStyle = `hsla(${338 + p.tone * 14}, 100%, ${84 - p.tone * 10}%, .88)`;
    ctx.fill();
    ctx.restore();
  }
}

let calm = false, last = 0, raf = 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function loop(now) {
  raf = requestAnimationFrame(loop);
  if (now - last < 32) return; // ~30 fps is plenty for a background
  const dt = Math.min(.1, (now - last) / 1000);
  last = now;
  draw(now / 1000, dt);
}
function setCalm(on) {
  calm = on || reduce.matches;
  document.body.classList.toggle('calm', calm);
  cancelAnimationFrame(raf);
  if (calm) draw(0, 0);
  else { last = performance.now(); raf = requestAnimationFrame(loop); }
}
addEventListener('resize', size);
size();
window.BG = { setCalm };
setCalm(false);
})();

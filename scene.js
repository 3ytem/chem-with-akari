/* The 3D layer: intro, a mouse-reactive background with a liquid-glass lens, and the tutor's voice orb.
   It reads everything it needs from the page (body[data-mood], --th, body.talking, Voice.level())
   so app.js never has to wait for it. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const calm = () => body.classList.contains('calm') || reduce;

/* ---------- shared bits ---------- */
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
const hue = () => +(getComputedStyle(document.documentElement).getPropertyValue('--th') || 330);
const hsl = (h, s, l) => new THREE.Color().setHSL(((h % 360) + 360) % 360 / 360, s, l);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// pointer, in -1..1 across the window, smoothed, plus a velocity for the lens ripple
const ptr = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0, px: .5, py: .5, active: false };
addEventListener('pointermove', e => {
  ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight * 2 - 1);
  ptr.px = e.clientX / innerWidth; ptr.py = 1 - e.clientY / innerHeight; ptr.active = true;
}, { passive: true });

/* mood → how the orb moves: amplitude, noise frequency, speed, spikes, colour shift (hue offset, mix), glow, scale */
const MOODS = {
  neutral: { amp: .06, freq: .9, speed: .4, spike: 0, tint: null, glow: 1, scale: 1 },
  happy: { amp: .09, freq: 1.1, speed: .9, spike: 0, tint: [40, .25], glow: 1.3, scale: 1.04 },
  smug: { amp: .05, freq: .8, speed: .3, spike: 0, tint: [-25, .2], glow: 1.05, scale: 1 },
  proud: { amp: .07, freq: 1, speed: .6, spike: 0, tint: ['gold', .55], glow: 1.6, scale: 1.07 },
  annoyed: { amp: .08, freq: 2.1, speed: 1.4, spike: .18, tint: ['red', .45], glow: 1.15, scale: 1 },
  flustered: { amp: .11, freq: 1.7, speed: 1.9, spike: .05, tint: ['pink', .45], glow: 1.35, scale: 1.03 },
  thinking: { amp: .04, freq: .7, speed: .22, spike: 0, tint: ['blue', .4], glow: .9, scale: .98 },
  sigh: { amp: .03, freq: .6, speed: .18, spike: 0, tint: ['slate', .5], glow: .6, scale: .93 },
};
const TINTS = { gold: new THREE.Color('#ffc65a'), red: new THREE.Color('#ff5a4e'), pink: new THREE.Color('#ff7fb8'), blue: new THREE.Color('#6ab8ff'), slate: new THREE.Color('#7d86a8') };
function moodColour(h, m) {
  const a = hsl(h, .85, .62), b = hsl(h + 50, .9, .5);
  if (m.tint) {
    const [t, k] = m.tint;
    const c = typeof t === 'number' ? hsl(h + t, .85, .62) : TINTS[t];
    a.lerp(c, k); b.lerp(c, k * .7);
  }
  return [a, b];
}

/* ---------- the voice orb ---------- */
const ORB_VS = NOISE + /* glsl */`
uniform float uTime, uAmp, uFreq, uSpike;
varying vec3 vP; varying float vD; varying vec3 vN;
void main(){
  vec3 p = position;
  float n = snoise(p * uFreq + vec3(uTime * .6, uTime * .4, 0.));
  float n2 = snoise(p * uFreq * 1.8 - vec3(0., uTime * .7, uTime * .4)) * .22;
  float d = (n + n2) * uAmp + pow(max(n, 0.), 3.) * uSpike;
  vec3 np = p + normal * d;
  vD = d; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(np, 1.);
  vP = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const ORB_FS = /* glsl */`
uniform vec3 uA, uB; uniform float uGlow, uFacet, uDim, uTime, uFlash; uniform vec3 uFlashCol;
varying vec3 vP; varying float vD; varying vec3 vN;
void main(){
  vec3 fn = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 n = normalize(mix(normalize(vN + fn * .9), fn, uFacet));
  vec3 v = normalize(-vP);
  float fr = pow(1. - max(dot(n, v), 0.), 2.2);
  vec3 l = normalize(vec3(-.4, .8, .7));
  float dif = max(dot(n, l), 0.);
  float spec = pow(max(dot(reflect(-l, n), v), 0.), 48.);
  vec3 base = mix(uB, uA, smoothstep(-.25, .3, vD) * .8 + dif * .3);
  float spec2 = pow(max(dot(reflect(-normalize(vec3(.6, -.2, .8)), n), v), 0.), 90.);
  vec3 col = base * (.08 + .42 * dif) + fr * mix(uA, vec3(1.), .3) * 1.35 * uGlow + spec * .85 + spec2 * .35;
  col += uA * .05 * uGlow;
  // thin-film shimmer at glancing angles, like a soap bubble
  vec3 irid = .5 + .5 * cos(6.2831 * (fr * 1.4 + vD * 2. + vec3(0., .33, .67) + uTime * .03));
  col += irid * fr * fr * .45 * uGlow;
  col = mix(col, uFlashCol * (1.2 + fr), uFlash * (.35 + fr * .5));
  gl_FragColor = vec4(col * uDim, 1.);
}`;

class Orb {
  constructor(host) {
    this.host = host;
    this.style = host.dataset.style || 'liquid';
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.domElement.className = 'orb-canvas';
    host.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
    this.camera.position.set(0, 0, 6.2);
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.cur = { ...MOODS.neutral, a: new THREE.Color(), b: new THREE.Color() };
    this.t = Math.random() * 100;
    this.build();
  }
  build() {
    this.group.clear();
    const s = this.style;
    this.uni = { uTime: { value: 0 }, uAmp: { value: .1 }, uFreq: { value: 1.3 }, uSpike: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uGlow: { value: 1 }, uDim: { value: 1 }, uFacet: { value: s === 'crystal' ? 1 : 0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color('#7dffb8') } };
    if (s === 'particles') {
      const g = new THREE.IcosahedronGeometry(1, 28);
      const mat = new THREE.ShaderMaterial({
        uniforms: this.uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: NOISE + `uniform float uTime,uAmp,uFreq,uSpike; varying float vD; varying float vF;
          void main(){ vec3 p=position; float n=snoise(p*uFreq+uTime*.5); float d=n*uAmp*1.6+pow(max(n,0.),3.)*uSpike; vec3 np=p*(1.+d);
          vD=d; vec4 mv=modelViewMatrix*vec4(np,1.); vF=1.-abs(dot(normalize(normalMatrix*normal),vec3(0,0,1)));
          gl_Position=projectionMatrix*mv; gl_PointSize=(2.2+vF*2.5)*(6./-mv.z); }`,
        fragmentShader: `uniform vec3 uA,uB; uniform float uGlow; varying float vD; varying float vF;
          void main(){ float r=length(gl_PointCoord-.5); if(r>.5) discard; float a=smoothstep(.5,0.,r);
          gl_FragColor=vec4(mix(uB,uA,.4+vF*.6)*(.6+uGlow*.5),a*(.35+vF*.65)); }`,
      });
      this.mesh = new THREE.Points(g, mat);
    } else if (s === 'globe') {
      const g = new THREE.IcosahedronGeometry(1, 40);
      this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: ORB_VS, fragmentShader: ORB_FS }));
      this.mesh.scale.setScalar(.82);
      const lines = new THREE.LineSegments(wireGlobe(1.18, 14, 10), new THREE.LineBasicMaterial({ transparent: true, opacity: .55, blending: THREE.AdditiveBlending }));
      this.lines = lines; this.group.add(lines);
    } else {
      const g = s === 'crystal' ? new THREE.IcosahedronGeometry(1, 3) : new THREE.IcosahedronGeometry(1, 48);
      this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: ORB_VS, fragmentShader: ORB_FS }));
    }
    this.group.add(this.mesh);
    // soft halo behind
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.ShaderMaterial({
      uniforms: this.uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uA; uniform float uGlow; varying vec2 vUv; void main(){ float r=length(vUv-.5)*2.; gl_FragColor=vec4(uA, smoothstep(1.,.25,r)*.32*uGlow); }`,
    }));
    halo.position.z = -1.5;
    this.halo = halo; this.scene.add(halo);
    // sparks for right answers
    const n = 90, pos = new Float32Array(n * 3);
    this.sparkVel = new Float32Array(n * 3);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .07, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scene.add(this.sparks);
    this.flash = 0; this.sparkT = 9;
  }
  react(ok) {
    this.flash = 1;
    this.uni.uFlashCol.value.set(ok ? '#7dffb8' : '#ff6b7d');
    if (!ok) return;
    const p = this.sparks.geometry.attributes.position.array, v = this.sparkVel;
    for (let i = 0; i < p.length; i += 3) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1), sp = 1.6 + Math.random() * 2.4;
      v[i] = Math.sin(ph) * Math.cos(th) * sp; v[i + 1] = Math.sin(ph) * Math.sin(th) * sp; v[i + 2] = Math.cos(ph) * sp;
      p[i] = v[i] * .35; p[i + 1] = v[i + 1] * .35; p[i + 2] = v[i + 2] * .35;
    }
    this.sparks.geometry.attributes.position.needsUpdate = true;
    this.sparkT = 0;
  }
  frame(dt) {
    const host = this.host;
    if (!host.isConnected) return false;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return true; // hidden (e.g. the small portrait on desktop)
    if (host.dataset.style && host.dataset.style !== this.style) { this.style = host.dataset.style; this.build(); }
    if (this.w !== w || this.h !== h) {
      this.w = w; this.h = h; this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      // fit a sphere of radius ~1.75 (orb + wobble + lean) inside the frame, whatever its shape
      this.camera.position.z = 1.75 / (Math.tan(16 * Math.PI / 180) * Math.min(1, w / h));
      this.camera.updateProjectionMatrix();
    }
    const still = host.closest('.still');
    const mood = still ? MOODS.neutral : (MOODS[body.dataset.mood] || MOODS.neutral);
    const level = still ? 0 : (window.Voice && Voice.level ? Voice.level() : 0);
    const k = 1 - Math.pow(.02, dt);
    const c = this.cur;
    for (const key of ['amp', 'freq', 'speed', 'spike', 'glow', 'scale']) c[key] = lerp(c[key], mood[key], k);
    const [a, b] = moodColour(host.dataset.hue ? +host.dataset.hue : hue(), mood);
    c.a.lerp(a, k); c.b.lerp(b, k);
    this.t += dt * (calm() ? .3 : c.speed);
    const u = this.uni;
    u.uTime.value = this.t;
    u.uAmp.value = c.amp + level * .3;
    u.uFreq.value = c.freq;
    u.uSpike.value = c.spike;
    u.uGlow.value = c.glow + level * .8;
    u.uA.value.copy(c.a); u.uB.value.copy(c.b);
    if (this.lines) this.lines.material.color.copy(c.a);
    this.flash = Math.max(0, this.flash - dt * 1.6);
    u.uFlash.value = this.flash * this.flash;
    if (this.sparkT < 1.4) {
      this.sparkT += dt;
      const p = this.sparks.geometry.attributes.position.array, v = this.sparkVel, drag = Math.pow(.25, dt);
      for (let i = 0; i < p.length; i++) { v[i] *= drag; p[i] += v[i] * dt; }
      this.sparks.geometry.attributes.position.needsUpdate = true;
      this.sparks.material.opacity = Math.max(0, 1 - this.sparkT / 1.4);
      this.sparks.material.color.copy(c.a).lerp(new THREE.Color('#ffffff'), .5);
    } else this.sparks.material.opacity = 0;
    const kick = 1 + this.flash * .08;
    // lean toward the pointer
    const r = host.getBoundingClientRect();
    const tx = still ? 0 : Math.max(-1, Math.min(1, ((ptr.px * innerWidth) - (r.left + r.width / 2)) / (innerWidth * .5)));
    const ty = still ? 0 : Math.max(-1, Math.min(1, (((1 - ptr.py) * innerHeight) - (r.top + r.height / 2)) / (innerHeight * .5)));
    this.group.rotation.y = lerp(this.group.rotation.y, tx * .55 + (this.style === 'crystal' ? this.t * .15 : 0), k * .6);
    this.group.rotation.x = lerp(this.group.rotation.x, ty * .4, k * .6);
    this.mesh.rotation.y += dt * (this.style === 'globe' ? .2 : .05);
    if (this.lines) this.lines.rotation.y += dt * .12;
    const bob = Math.sin(this.t * .8) * .04 + (body.dataset.mood === 'sigh' ? -.12 : 0);
    this.group.position.x = lerp(this.group.position.x, tx * .18, k * .5);
    this.group.position.y = lerp(this.group.position.y, bob + ty * .12, k * .5);
    const pulse = 1 + level * .12 + (body.dataset.mood === 'happy' ? Math.abs(Math.sin(this.t * 3)) * .03 : 0);
    this.group.scale.setScalar(c.scale * pulse * kick);
    this.renderer.render(this.scene, this.camera);
    return true;
  }
  dispose() { this.renderer.dispose(); this.renderer.domElement.remove(); }
}
function wireGlobe(r, lon, lat) {
  const pts = [];
  for (let i = 0; i < lon; i++) {
    const a = i / lon * Math.PI;
    for (let j = 0; j < 64; j++) {
      const t1 = j / 64 * Math.PI * 2, t2 = (j + 1) / 64 * Math.PI * 2;
      pts.push(r * Math.cos(t1) * Math.cos(a), r * Math.sin(t1), r * Math.cos(t1) * Math.sin(a));
      pts.push(r * Math.cos(t2) * Math.cos(a), r * Math.sin(t2), r * Math.cos(t2) * Math.sin(a));
    }
  }
  for (let i = 1; i < lat; i++) {
    const phi = i / lat * Math.PI - Math.PI / 2, y = r * Math.sin(phi), rr = r * Math.cos(phi);
    for (let j = 0; j < 64; j++) {
      const t1 = j / 64 * Math.PI * 2, t2 = (j + 1) / 64 * Math.PI * 2;
      pts.push(rr * Math.cos(t1), y, rr * Math.sin(t1), rr * Math.cos(t2), y, rr * Math.sin(t2));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

/* ---------- the background world + liquid-glass lens ---------- */
class World {
  constructor() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); // it's a soft background: full retina resolution isn't worth the GPU time
    r.domElement.id = 'world';
    document.body.prepend(r.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, .1, 200);
    this.camera.position.set(0, 0, 14);
    // the globe (from the intro, it settles to the right and stays as the backdrop)
    this.globe = new THREE.Group();
    this.wire = new THREE.LineSegments(wireGlobe(3, 18, 12), new THREE.LineBasicMaterial({ transparent: true, opacity: .32, blending: THREE.AdditiveBlending }));
    this.core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 28), new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAmp: { value: .12 }, uFreq: { value: 1 }, uSpike: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uGlow: { value: .5 }, uDim: { value: .55 }, uFacet: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color() } },
      vertexShader: ORB_VS, fragmentShader: ORB_FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    this.core.material.uniforms.uGlow.value = .45;
    this.globe.add(this.core, this.wire);
    this.scene.add(this.globe);
    // orbit rings
    this.rings = new THREE.Group();
    [4.2, 5.4, 7.2].forEach((rad, i) => {
      const g = new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, rad, rad).getPoints(180).map(p => new THREE.Vector3(p.x, p.y, 0)));
      const l = new THREE.LineLoop(g, new THREE.LineDashedMaterial({ transparent: true, opacity: .22 - i * .05, dashSize: .25 + i * .2, gapSize: .18 + i * .25 }));
      l.computeLineDistances();
      l.rotation.x = 1.25 + i * .12; l.rotation.y = -.3 + i * .25;
      this.rings.add(l);
    });
    this.globe.add(this.rings);
    // dust
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 70; pos[i * 3 + 1] = (Math.random() - .5) * 44; pos[i * 3 + 2] = -Math.random() * 60 + 6; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .06, transparent: true, opacity: .55, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scene.add(this.dust);
    // floor grid far below, like a horizon
    const grid = new THREE.GridHelper(220, 110);
    grid.material.transparent = true; grid.material.opacity = .08;
    grid.position.y = -9; this.grid = grid;
    this.scene.add(grid);

    // post: liquid-glass lens around the pointer
    this.rt = new THREE.WebGLRenderTarget(1, 1, { samples: 2 });
    this.post = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.lens = { uTex: { value: this.rt.texture }, uMouse: { value: new THREE.Vector2(.5, .5) }, uVel: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uStr: { value: 1 }, uFade: { value: 0 },
      uNa: { value: new THREE.Color() }, uNb: { value: new THREE.Color() }, uPar: { value: new THREE.Vector2() }, uNeb: { value: 1 },
      uShock: { value: -1 }, uShockPos: { value: new THREE.Vector2(.5, .5) }, uShockCol: { value: new THREE.Color() } };
    this.post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.lens,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uTex; uniform vec2 uMouse, uVel, uRes, uPar, uShockPos; uniform float uTime, uStr, uFade, uNeb, uShock;
        uniform vec3 uNa, uNb, uShockCol; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
        float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
        void main(){
          vec2 asp = vec2(uRes.x / uRes.y, 1.);
          // shockwave ring after an answer
          vec2 sd = (vUv - uShockPos) * asp; float sr = length(sd);
          float ring = uShock < 0. ? 0. : smoothstep(.05, 0., abs(sr - uShock * 1.1)) * (1. - uShock);
          vec2 sOff = ring * sd / max(sr, 1e-4) * .02 / asp;
          vec2 d = (vUv - uMouse) * asp; float r = length(d);
          float lens = smoothstep(.26, 0., r) * uStr;
          vec2 dir = d / max(r, 1e-4);
          vec2 off = -dir * lens * lens * .045 / asp;                         // bulge like a glass bead
          off += dir * sin(r * 46. - uTime * 3.2) * .0018 * lens / asp;      // faint ripple
          off -= uVel * lens * .55;                                         // drag when moving
          float ca = lens * .006;
          off += sOff;
          vec3 c = vec3(texture2D(uTex, vUv + off + dir * ca).r, texture2D(uTex, vUv + off).g, texture2D(uTex, vUv + off - dir * ca).b);
          // slow nebula behind everything (bent by the lens too)
          vec2 q = (vUv + off) * asp * 1.6 + uPar;
          float n1 = fbm(q + vec2(uTime * .015, -uTime * .01));
          float n2 = fbm(q * 1.4 - n1 * 1.6 + vec2(-uTime * .02, uTime * .012));
          vec3 neb = mix(uNb, uNa, n2) * pow(n1, 2.6) * .55 + uNa * pow(n2, 7.) * .5;
          neb *= smoothstep(1.4, .1, length((vUv - vec2(.75, .45)) * asp));
          c += neb * uNeb;
          c += uShockCol * ring * .35;
          c += smoothstep(.27, .24, r) * smoothstep(.2, .26, r) * .035 * uStr;  // rim of the lens
          float vig = smoothstep(1.25, .35, length((vUv - .5) * asp));
          c *= mix(.55, 1., vig);
          c += (hash(vUv * uRes + uTime) - .5) * .025;                        // grain
          gl_FragColor = vec4(c * uFade, 1.);
        }`,
    })));
    this.t = 0;
    this.intro = !reduce;
    this.introT = 0;
    this.entering = 0; // 0 = not yet, >0 = progress of the enter animation
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const pr = this.renderer.getPixelRatio();
    this.rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
    this.lens.uRes.value.set(w, h);
  }
  frame(dt) {
    this.t += dt * (calm() ? .2 : 1);
    const h = hue(), mood = MOODS[body.dataset.mood] || MOODS.neutral;
    const [a, b] = moodColour(h, mood);
    const k = 1 - Math.pow(.05, dt);
    const u = this.core.material.uniforms;
    u.uA.value.lerp(a, k); u.uB.value.lerp(b.clone().multiplyScalar(.6), k);
    u.uTime.value = this.t * .5;
    u.uAmp.value = .05 + (window.Voice && Voice.level ? Voice.level() * .12 : 0);
    this.wire.material.color.lerp(a, k);
    this.rings.children.forEach(l => l.material.color.lerp(a, k));
    this.dust.material.color.lerp(a.clone().lerp(new THREE.Color('#ffffff'), .6), k);
    this.grid.material.color && this.grid.material.color.lerp(a, k);

    // pointer smoothing + velocity for the lens
    const pk = 1 - Math.pow(.0006, dt);
    const ox = ptr.sx, oy = ptr.sy;
    ptr.sx = lerp(ptr.sx, ptr.px, pk); ptr.sy = lerp(ptr.sy, ptr.py, pk);
    ptr.vx = lerp(ptr.vx, (ptr.sx - ox), .3); ptr.vy = lerp(ptr.vy, (ptr.sy - oy), .3);

    // intro: a small globe in the dark → fly in → settle to the right
    let s, x, y, z;
    const wide = innerWidth > 1000;
    const rest = { s: wide ? 1.25 : .9, x: wide ? 5.2 : 1.6, y: wide ? -.4 : 3.2, z: 0 };
    if (this.intro && this.entering === 0) {
      this.introT += dt;
      const grow = ease(Math.min(1, this.introT / 2.2));
      s = .2 + grow * .35; x = 0; y = 1.5; z = 0;
      this.lens.uFade.value = Math.min(1, this.introT / 1.2);
    } else if (this.intro && this.entering < 1) {
      this.entering = Math.min(1, this.entering + dt / 1.7);
      const e = ease(this.entering);
      const pop = Math.sin(e * Math.PI) * 1.6; // swells past the camera, then settles
      s = lerp(.55, rest.s, e) + pop; x = lerp(0, rest.x, e); y = lerp(1.5, rest.y, e); z = lerp(0, rest.z, e) + pop * 2;
      this.lens.uFade.value = 1;
      if (this.entering >= 1) this.intro = false;
    } else {
      s = rest.s; x = rest.x; y = rest.y; z = rest.z;
      this.lens.uFade.value = Math.min(1, this.lens.uFade.value + dt * 1.5);
    }
    this.globe.scale.setScalar(lerp(this.globe.scale.x || s, s, this.intro ? 1 : k));
    this.globe.position.set(lerp(this.globe.position.x, x, this.intro ? 1 : k), lerp(this.globe.position.y, y, this.intro ? 1 : k), z);
    this.globe.rotation.y = this.t * .08 + ptr.x * .35;
    this.globe.rotation.x = -ptr.y * .25 + .15;
    this.wire.rotation.y = this.t * .05;
    this.rings.rotation.z = this.t * .03;
    // camera parallax
    this.camera.position.x = lerp(this.camera.position.x, ptr.x * 1.1, k);
    this.camera.position.y = lerp(this.camera.position.y, ptr.y * .7, k);
    this.camera.lookAt(0, 0, -4);
    this.dust.rotation.y = this.t * .004;
    this.grid.position.z = (this.t * .6) % 2;

    this.lens.uNa.value.lerp(a, k); this.lens.uNb.value.lerp(hsl(h + 200, .6, .35), k);
    this.lens.uPar.value.set(ptr.sx * .08, ptr.sy * .05);
    if (this.lens.uShock.value >= 0) { this.lens.uShock.value += dt * .9; if (this.lens.uShock.value > 1) this.lens.uShock.value = -1; }
    this.lens.uMouse.value.set(ptr.sx, ptr.sy);
    this.lens.uVel.value.set(ptr.vx, ptr.vy);
    this.lens.uTime.value = this.t;
    this.lens.uStr.value = lerp(this.lens.uStr.value, calm() || !ptr.active ? 0 : 1, k);
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.post, this.postCam);
  }
  enter() { if (this.intro && this.entering === 0) this.entering = .0001; }
  shock(ok, x, y) {
    this.lens.uShock.value = 0;
    this.lens.uShockPos.value.set(x, 1 - y);
    this.lens.uShockCol.value.set(ok ? '#7dffb8' : '#ff6b7d');
  }
}

/* ---------- boot ---------- */
let world = null;
const orbs = new Map();
function scanOrbs() {
  document.querySelectorAll('.orb-host').forEach(h => { if (!orbs.has(h)) { try { orbs.set(h, new Orb(h)); } catch (e) { console.warn(e); } } });
}
try { world = new World(); } catch (e) { console.warn('3D background unavailable', e); body.classList.add('no-webgl'); }

// intro overlay
function enter() {
  if (body.classList.contains('entered')) return;
  body.classList.add('entering');
  world && world.enter();
  setTimeout(() => { body.classList.add('entered'); body.classList.remove('entering', 'intro'); document.dispatchEvent(new Event('study:enter')); }, world && !reduce ? 900 : 0);
}
const intro = document.getElementById('intro');
if (intro && world && !reduce) {
  body.classList.add('intro');
  const go = () => { enter(); removeEventListener('keydown', key); };
  const key = e => { if (!e.metaKey && !e.ctrlKey) go(); };
  intro.addEventListener('click', go);
  addEventListener('keydown', key);
} else enter();

new MutationObserver(scanOrbs).observe(document.body, { childList: true, subtree: true });
scanOrbs();
// when nothing is happening, draw every other frame (every third in calm mode)
let last = performance.now(), acc = 0, n = 0, activeAt = performance.now();
addEventListener('pointermove', () => { activeAt = performance.now(); }, { passive: true });
addEventListener('scroll', () => { activeAt = performance.now(); }, { passive: true });
function loop(now) {
  acc += Math.min(.1, (now - last) / 1000); last = now;
  const busy = now - activeAt < 2000 || body.classList.contains('talking') || (world && (world.intro || world.lens.uShock.value >= 0));
  const every = calm() ? 3 : busy ? 1 : 2;
  if (!document.hidden && ++n % every === 0) {
    const dt = Math.min(.1, acc); acc = 0;
    try { world && world.frame(dt); } catch (e) { console.warn(e); world = null; }
    for (const [h, o] of orbs) if (!o.frame(dt)) { o.dispose(); orbs.delete(h); }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('study:answer', e => {
  const { ok, x = .6, y = .5 } = e.detail || {};
  activeAt = performance.now();
  if (world && !calm()) world.shock(ok, x, y);
  for (const o of orbs.values()) o.react(ok);
});
window.Scene = { enter };

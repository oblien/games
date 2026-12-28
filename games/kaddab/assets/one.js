// A page to look at one person of the new Kaddab: http://localhost:8300/one.html
import * as THREE from './three.js';
import { loadPerson, Person, V, clamp } from './folk.js';
import { night } from './night.js';
import { live, loadHuman } from './human.js';

const canvas = document.getElementById('c'), phone = matchMedia('(pointer: coarse)').matches, ask = new URLSearchParams(location.search);
const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.outputColorSpace = THREE.SRGBColorSpace;
gl.toneMapping = THREE.ACESFilmicToneMapping;
gl.toneMappingExposure = 1.0;
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.03, 20), lights = night(gl, scene, { shadow: phone ? 1024 : 2048 });
const who = ask.get('who') ?? 'meallem', [data] = await Promise.all([loadPerson(who), loadHuman()]), man = new Person(data), [far] = data.head.table;
man.group.position.set(0, 0, -far);
scene.add(man.group);

// moods: how the face stands (it breathes and wanders a little round that)
const MOODS = {
  calm: { t: 'Calm', f: { browsDown: 0.15 }, p: {} },
  laugh: { t: 'Laughs', f: { smile: 1.25, open: 0.55, squint: 0.7, browsUp: 0.55 }, p: { pitch: -0.2, lean: -0.1 }, shake: 1 },
  lie: { t: 'Is lying', f: { smile: 0.5, worry: 0.9, wide: 0.35, browsUp: 0.3 }, p: { shrug: 0.1, lean: 0.03 }, wet: 1, nervous: 1 },
  angry: { t: 'Angry', f: { browsDown: 1.35, sneer: 1.1, flare: 1.3, squint: 0.45, sad: 0.6 }, p: { lean: 0.16, pitch: 0.06 }, flush: 1 },
  scared: { t: 'Scared', f: { wide: 1.4, worry: 1.3, teeth: 1.2, browsUp: 0.7 }, p: { lean: -0.12, shrug: 0.2, pitch: -0.04 }, wet: 1, tremble: 1 },
  puff: { t: 'Holds his breath', f: { puff: 1.35, wide: 1, browsUp: 1, pucker: 0.3 }, p: { shrug: 0.12, lean: -0.05 }, flush: 1.3 },
  bang: { t: 'BANG!', f: {}, p: {} },
};
let mood = 'calm', since = 0, time = 0;
const bar = document.getElementById('b');
for (const [k, m] of Object.entries(MOODS)) {
  const b = document.createElement('button');
  b.textContent = m.t;
  b.onclick = () => set(k);
  b.dataset.m = k;
  bar.append(b);
}
function set(k) {
  if (mood === 'bang') hat.back();
  mood = k;
  since = 0;
  for (const b of bar.children) b.classList.toggle('on', b.dataset.m === k);
}

// the hat can leave him
const hat = {
  mesh: man.mesh.hat, free: null, v: V(), w: V(),
  off() {
    if (!this.mesh || this.free) return;
    man.group.updateMatrixWorld(true);
    const h = man.bones[man.k.head], g = new THREE.Mesh(data.geos.hat, man.mats.hat), c = man.at[man.k.head];
    this.free = new THREE.Group();
    g.position.copy(c).multiplyScalar(-1);
    this.free.add(g);
    h.getWorldPosition(this.free.position);
    h.getWorldQuaternion(this.free.quaternion);
    g.castShadow = true;
    scene.add(this.free);
    this.mesh.visible = false;
    this.v.set(0.55, 2.5, 0.5);
    this.w.set(-5, 2, -4);
  },
  tick(dt) {
    if (!this.free) return;
    this.v.y -= 7.5 * dt;
    this.free.position.addScaledVector(this.v, dt);
    const l = this.w.length();
    if (l > 0.01) this.free.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(this.w.clone().divideScalar(l), l * dt));
    if (this.free.position.y < 0.62 && this.v.y < 0 && Math.hypot(this.free.position.x, this.free.position.z) < 0.6) {
      this.free.position.y = 0.62;
      this.v.y *= -0.3;
      this.v.x *= 0.5; this.v.z *= 0.5;
      this.w.multiplyScalar(0.35);
      if (Math.abs(this.v.y) < 0.25) { this.v.set(0, 0, 0); this.w.set(0, 0, 0); }
    }
  },
  back() {
    if (this.free) scene.remove(this.free);
    this.free = null;
    if (this.mesh) this.mesh.visible = true;
  },
};

// what is left after the bang: a flash, a puff of smoke, and stars round his head
const fun = new THREE.Group(), flash = new THREE.PointLight(0xffd9a0, 0, 3, 1.5), stars = [], puffs = [], dot = (paint) => {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  paint(c.getContext('2d'));
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace });
}, star = dot((x) => {
  x.translate(64, 64);
  x.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 54, a = (i * Math.PI) / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  x.closePath();
  x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#7a3a06'; x.stroke();
  x.fillStyle = '#ffd23c'; x.fill();
}), cloud = dot((x) => {
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, d = Math.sqrt(i / 22) * 38, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, r = 24 - d * 0.28, l = 150 + ((i * 53) % 70), g = x.createRadialGradient(px, py - 3, 1, px, py, r);
    g.addColorStop(0, `rgba(${l},${l - 12},${l - 26},.42)`);
    g.addColorStop(1, `rgba(${l - 40},${l - 52},${l - 62},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
});
for (let i = 0; i < 5; i++) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, transparent: true, depthWrite: false })); stars.push(q); fun.add(q); }
for (let i = 0; i < 12; i++) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloud, transparent: true, depthWrite: false, opacity: 0 })); puffs.push(q); fun.add(q); }
fun.add(flash);
scene.add(fun);
function party(dt) {
  const on = mood === 'bang', h = man.bones[man.k.head].getWorldPosition(V());
  flash.intensity = on && since < 0.12 ? 14 * (1 - since / 0.12) : 0;
  flash.position.copy(h).add(V(-0.2, 0.12, 0.15));
  puffs.forEach((q, i) => {
    const t = since - i * 0.012, k = clamp(t / 1.7), a = i * 2.4;
    q.visible = on && t > 0 && k < 1;
    if (!q.visible) return;
    const e = 1 - (1 - k) ** 3;
    q.position.set(-0.17 - e * (0.1 + 0.2 * ((i * 0.37) % 1)), 1.27 + e * (0.08 + 0.32 * ((i * 0.61) % 1)), -far + 0.14 + Math.sin(a) * 0.16 * e);
    q.scale.setScalar(0.07 + 0.26 * e);
    q.material.rotation = a + t;
    q.material.opacity = 0.5 * (1 - k) ** 1.4;
  });
  stars.forEach((q, i) => {
    const a = time * 3.6 + (i * Math.PI * 2) / stars.length, s_ = clamp((since - 0.95) * 4);
    q.visible = on && s_ > 0;
    q.position.set(h.x + Math.cos(a) * 0.2 + 0.03, h.y + 0.17 + 0.02 * Math.sin(a * 2), h.z + 0.1 + Math.sin(a) * 0.2);
    q.scale.setScalar(0.062 * s_);
    q.material.rotation = Math.sin(time * 5 + i) * 0.4;
  });
}

// camera: round him with the mouse or a finger
const view = { a: Number(ask.get('a') ?? 0), b: Number(ask.get('b') ?? 0.1), d: Number(ask.get('d') ?? 1.5), h: Number(ask.get('h') ?? 1.1) }, fingers = new Map();
let pinch = 0;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e); });
canvas.addEventListener('pointermove', (e) => {
  const old = fingers.get(e.pointerId);
  if (!old) return;
  fingers.set(e.pointerId, e);
  if (fingers.size === 1) { view.a -= (e.clientX - old.clientX) * 0.006; view.b = clamp(view.b + (e.clientY - old.clientY) * 0.004, -0.25, 1.1); }
  else { const [p, q] = [...fingers.values()], l = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (pinch) view.d = clamp((view.d * pinch) / l, 0.45, 2.6); pinch = l; }
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { fingers.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); view.d = clamp(view.d * Math.exp(e.deltaY * 0.001), 0.45, 2.6); }, { passive: false });

const s = { blink: 2, look: 0, gx: 0, gy: 0, tx: 0, ty: 0 }, P0 = { lean: 0, twist: 0, side: 0, shrug: 0, yaw: 0, pitch: 0, roll: 0 }, cur = { ...P0 };
const go = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)), noise = (t, k) => Math.sin(t * 1.3 + k) * 0.5 + Math.sin(t * 2.17 + k * 2.3) * 0.3 + Math.sin(t * 3.7 + k * 5.1) * 0.2;
function tick(dt) {
  time += dt; since += dt;
  const m = MOODS[mood], dead = mood === 'bang' && since > 0.05, f = man.face, want = { ...P0, ...m.p };
  if (m.shake) live(want, 'laugh', time, 0.75);
  else live(want, m.nervous ? 'listen' : 'talk', time * (m.nervous ? 1.25 : 0.8), m.nervous ? 0.8 : 0.7);
  if (m.tremble) { want.yaw += 0.02 * Math.sin(time * 41); want.shrug += 0.012 * Math.sin(time * 47); }
  if (dead) {
    const fall = clamp((since - 0.5) / 0.4);
    hat.off();
    Object.assign(want, { lean: 0.78 * fall * fall - 0.12 * (1 - fall), pitch: -0.25 * (1 - fall) + 0.1 * fall, yaw: 0.3 * fall, roll: 0.95 * fall, shrug: 0.1, twist: 0, side: 0.05 * fall });
  }
  const r = dead ? 14 : 16;
  for (const k in cur) { cur[k] = go(cur[k], want[k], r, dt); man.pose[k] = cur[k]; }
  man.pose.breath = dead ? 0 : 0.012 * Math.sin(time * (m.nervous || m.tremble ? 4.2 : 1.5));
  // where he looks
  if ((s.look -= dt) < 0) {
    const n = m.nervous;
    s.look = n ? 0.25 + Math.random() * 0.7 : 0.8 + Math.random() * 2.6;
    const away = Math.random() < (n ? 0.75 : 0.35);
    s.tx = away ? (Math.random() - 0.5) * 0.8 : 0; s.ty = away ? (Math.random() - 0.35) * 0.35 : 0;
  }
  const bx = clamp(Math.sin(view.a) * 0.9 - cur.yaw, -0.45, 0.45);
  s.gx = go(s.gx, clamp(bx + s.tx, -0.5, 0.5), 28, dt); s.gy = go(s.gy, clamp(-cur.pitch * 0.8 + s.ty, -0.3, 0.35), 28, dt);
  man.gaze.x = dead ? 0 : s.gx; man.gaze.y = dead ? -0.1 : s.gy;
  // face
  const w = { ...m.f };
  if (dead) Object.assign(w, since < 0.55 ? { wide: 1.5, browsUp: 1.3, pucker: 0.9, open: 0.25 } : { blinkL: 1, blinkR: 0.75, open: 0.35, worry: 0.6 });
  else if (mood === 'calm') { w.browsUp = Math.max(0, noise(time * 0.35, 20)) * 0.7; w.smile = Math.max(0, noise(time * 0.22, 31)) * 0.45; }
  if (m.shake) w.open += 0.3 * Math.max(0, Math.sin(time * 17));
  if (m.nervous) w.pucker = Math.max(0, Math.sin(time * 1.4) - 0.85) * 5;
  for (const k in f) f[k] = go(f[k], w[k] ?? 0, k.startsWith('blink') ? 40 : 11, dt);
  if ((s.blink -= dt) < 0) s.blink = m.nervous ? 0.4 + Math.random() : 1.6 + Math.random() * 3.4;
  if (!dead) { const b = s.blink < 0.16 ? Math.sin((s.blink / 0.16) * Math.PI) : 0; f.blinkL = Math.max(f.blinkL, b); f.blinkR = Math.max(f.blinkR, b); }
  man.look.soot.value = go(man.look.soot.value, dead ? 1 : 0, dead ? 30 : 8, dt);
  man.look.wet.value = go(man.look.wet.value, m.wet ?? 0, 2, dt);
  man.look.flush.value = go(man.look.flush.value, m.flush ?? 0.15, 2, dt);
  // hands
  for (const a of Object.values(man.arms)) {
    const n = noise(time * 0.5, a.sg * 3), tap = m.nervous ? Math.max(0, Math.sin(time * 13)) : 0;
    a.at.copy(a.rest.at).add(V(0.006 * n, 0.002, 0.008 * noise(time * 0.4, a.sg * 8)));
    if (m.shake && a.sg > 0) a.at.y += 0.07 * Math.max(0, Math.sin(time * 8.5));
    a.curl = [0, 1, 2, 3].map((j) => 0.05 * noise(time * 0.6, j + a.sg) + (mood === 'angry' ? 0.85 : 0) + (j === 0 ? -0.35 * tap : j === 1 ? -0.2 * Math.max(0, Math.sin(time * 13 + 1)) * (m.nervous ?? 0) : 0));
    a.thumb = mood === 'angry' ? 0.5 : 0;
  }
  man.apply();
  hat.tick(dt);
  party(dt);
  lights.haze.tick(time);
}
function draw() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * pr) || canvas.height !== Math.round(h * pr)) { gl.setPixelRatio(pr); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  cam.fov = w < h ? 52 : 38;
  cam.updateProjectionMatrix();
  const c = V(0, view.h, -far + 0.1);
  cam.position.set(c.x + Math.sin(view.a) * Math.cos(view.b) * view.d, c.y + Math.sin(view.b) * view.d, c.z + Math.cos(view.a) * Math.cos(view.b) * view.d);
  if (mood === 'bang' && since < 0.35) { const k = (1 - since / 0.35) * 0.02; cam.position.x += Math.sin(since * 90) * k; cam.position.y += Math.cos(since * 77) * k; }
  cam.lookAt(c);
  gl.render(scene, cam);
}
set(ask.get('mood') ?? 'calm');
window.one = { THREE, scene, cam, gl, man, view, set, lights, draw, run: (sec, step = 1 / 30) => { for (let t = 0; t < sec; t += step) tick(step); draw(); } };
if (!ask.has('still')) {
  let last = performance.now();
  gl.setAnimationLoop((t) => { tick(Math.min(0.05, Math.max(0, (t - last) / 1000))); last = t; draw(); });
}

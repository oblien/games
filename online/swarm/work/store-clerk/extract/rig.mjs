// GENERATED from the original game.js by tools/extract-rig.mjs - proof of separability, not shipping code
import * as THREE_ from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const THREE = { ...THREE_, RoundedBoxGeometry };
const C = { coral: 0xFF6F5E, cream: 0xFFF4DE, teal: 0x1FA7A0, dteal: 0x127A76, ink: 0x17161C, sun: 0xFFC83D,
  berry: 0xFF4F9A, lime: 0x9BE15D, sky: 0x4FC3FF, white: 0xFFFFFF, card: 0xC98E55, wall: 0xE4F3EF, pink2: 0xFF9CC6 };


const matCache = new Map();
function M(color, rough = 0.62, extra) {
  const key = color + '|' + rough + '|' + (extra ? JSON.stringify(extra) : '');
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: 0 }, extra || {})));
  return matCache.get(key);
}
const geoCache = new Map();
function RB(w, h, d, r = 0.06, s = 2) {
  const key = [w, h, d, r, s].join(',');
  if (!geoCache.has(key)) geoCache.set(key, new THREE.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)));
  return geoCache.get(key);
}
function G(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; return m;
}
const rand = (a, b) => a + Math.random() * (b - a);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.12, a = i / 10 * Math.PI * 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(s); })();
const starMat = new THREE.MeshBasicMaterial({ color: C.sun, side: THREE.DoubleSide });
const inkMat = M(C.ink, 0.5);
const HEAVY_AT = 1.15;
const isHeavy = (def) => def.mass >= HEAVY_AT;
function typeHeight(def) { return def.shape === 'box' ? def.size[1] : def.shape === 'sphere' ? def.r * 2 : def.h; }

const blobTex = null;                       // the original: canvasTex radial gradient
let now = 0; export const setNow = (t) => { now = t; };
let player = null; export const setPlayer = (p) => { player = p; };   // only used for the wind-up pose (this === player)
const game = { charge: 0 };
function buildPerson(kind) {
  const root = new THREE.Group(); const pivot = new THREE.Group(); pivot.position.y = -0.5; root.add(pivot);
  const wob = new THREE.Group(); pivot.add(wob);
  // a pear-shaped pill body (wider at the hips), a big round head, mitten hands and little shoes: a toy figure
  const body = mesh(G('pbody2', () => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, y = t * 0.74; const r = t < 0.18 ? Math.sqrt(Math.max(0, 1 - ((0.18 - t) / 0.18) ** 2)) * 0.235 : 0.235 - (t - 0.18) * 0.07 - Math.max(0, t - 0.82) ** 2 * 5.5; pts.push(new THREE.Vector2(Math.max(0.001, r), y)); } return new THREE.LatheGeometry(pts, 18).translate(0, 0.1, 0); }), inkMat, 0, 0, 0); body.scale.set(1, 1, 0.9); wob.add(body);
  const head = mesh(G('phead', () => new THREE.SphereGeometry(0.215, 20, 14)), inkMat, 0, 0.98, 0); head.scale.setScalar(1.1); wob.add(head);
  const legs = []; for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 0.105, 0.24, 0); const l = mesh(G('pleg', () => new THREE.CapsuleGeometry(0.075, 0.1, 4, 8)), inkMat, 0, -0.08, 0); lg.add(l);
    const foot = mesh(G('pfoot', () => new THREE.SphereGeometry(0.085, 12, 8)), inkMat, 0, -0.185, 0.045); foot.scale.set(1, 0.62, 1.45); lg.add(foot); pivot.add(lg); legs.push(lg); }
  const arms = []; for (const s of [-1, 1]) { const ag = new THREE.Group(); ag.position.set(s * 0.245, 0.68, 0); const a = mesh(G('parm', () => new THREE.CapsuleGeometry(0.058, 0.15, 4, 8)), inkMat, 0, -0.12, 0); ag.add(a);
    ag.add(mesh(G('phand', () => new THREE.SphereGeometry(0.075, 12, 8)), inkMat, 0, -0.26, 0.01)); ag.rotation.z = s * 0.35; wob.add(ag); arms.push(ag); }
  let accentMat = null;
  const am = (c) => (accentMat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, emissive: c, emissiveIntensity: 0 }));
  if (kind === 'player') {
    // the player is the store clerk: a big lime work cap, apron and name badge, bright and readable in a crowd
    const m = am(0xB8FF2E); m.userData.base = 0.45;
    const hat = mesh(G('capP', () => new THREE.SphereGeometry(0.235, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), m, 0, 1.0, 0); hat.scale.set(1.06, 1.05, 1.06); wob.add(hat);
    const brim = mesh(G('capBrimP', () => new THREE.CylinderGeometry(0.2, 0.2, 0.035, 18)), m, 0, 1.02, 0.25); brim.scale.set(1.15, 1, 0.95); wob.add(brim);
    wob.add(mesh(G('capBtnP', () => new THREE.SphereGeometry(0.045, 10, 8)), m, 0, 1.25, 0));
    wob.add(mesh(RB(0.36, 0.46, 0.06, 0.025), m, 0, 0.44, 0.205));                  // apron
    for (const s of [-1, 1]) { const st = mesh(RB(0.05, 0.3, 0.04, 0.015), m, s * 0.12, 0.72, 0.17); st.rotation.x = -0.35; wob.add(st); }
    wob.add(mesh(RB(0.11, 0.07, 0.02, 0.01), M(0xffffff, 0.6), 0.07, 0.6, 0.24, false));   // name badge
    wob.add(mesh(RB(0.2, 0.06, 0.02, 0.01), M(C.ink, 0.6), 0, 0.33, 0.24, false));       // apron pocket
  } else if (kind === 'berry') {
    const m = am(C.berry);
    const hb = mesh(G('band', () => new THREE.TorusGeometry(0.212, 0.04, 8, 22)), m, 0, 1.03, 0); hb.rotation.x = Math.PI / 2 - 0.15; wob.add(hb);
    wob.add(mesh(G('bow', () => new THREE.SphereGeometry(0.06, 10, 8)), m, 0.12, 1.16, 0.12));
  } else if (kind === 'sky') {
    const m = am(C.sky);
    const cap = mesh(G('beanie', () => new THREE.SphereGeometry(0.228, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), m, 0, 1.02, 0); cap.scale.y = 0.85; wob.add(cap);
    const brim = mesh(G('brim', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16)), m, 0, 1.03, 0.2); brim.scale.z = 0.8; wob.add(brim);
  } else if (kind === 'sun') {
    const m = am(C.sun);
    wob.add(mesh(G('band', () => new THREE.TorusGeometry(0.212, 0.04, 8, 22)), m, 0, 1.03, 0)).rotation.x = Math.PI / 2;
    const brim = mesh(G('brim', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16)), m, 0, 1.04, 0.22); brim.scale.set(1.2, 1, 0.9); wob.add(brim);
  } else if (kind === 'gran') {
    const m = am(C.pink2);
    wob.add(mesh(G('bun', () => new THREE.SphereGeometry(0.13, 14, 10)), M(0xffffff, 0.7), 0, 1.15, -0.1));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const c = mesh(G('curler', () => new THREE.CylinderGeometry(0.035, 0.035, 0.1, 8)), m, Math.cos(a) * 0.17, 1.08 + (i % 2) * 0.05, Math.sin(a) * 0.17); c.rotation.z = Math.PI / 2; c.rotation.y = -a; wob.add(c); }
  } else if (kind === 'staff') {
    const m = am(C.teal);
    wob.add(mesh(RB(0.34, 0.42, 0.05, 0.02), m, 0, 0.46, 0.2));
    wob.add(mesh(RB(0.3, 0.04, 0.44, 0.02), m, 0, 0.7, 0.02));
  }
  const shadow = new THREE.Mesh(G('blob', () => new THREE.PlaneGeometry(0.9, 0.9)), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 1;
  const ring = new THREE.Mesh(G('glowRing', () => new THREE.RingGeometry(0.42, 0.58, 28)), new THREE.MeshBasicMaterial({ color: accentMat ? accentMat.color : 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  // seen through shelves: a flat silhouette drawn only where something hides the person
  // drawn after the world and before people (opaque order), so only the world can hide it
  root.traverse(o => { if (o.isMesh) o.renderOrder = 10; });
  const xray = kind === 'player' ? (G('xrayP', () => new THREE.MeshBasicMaterial({ color: C.lime, depthWrite: false, depthFunc: THREE.GreaterDepth })))
    : G('xrayN', () => new THREE.MeshBasicMaterial({ color: 0x6b6878, depthWrite: false, depthFunc: THREE.GreaterDepth }));
  for (const src of [body, head]) { const x = new THREE.Mesh(src.geometry, xray); x.position.copy(src.position); x.scale.copy(src.scale); x.renderOrder = 5; x.castShadow = false; x.userData.xray = true; wob.add(x); }
  // everything worn on the head rides a head group of its own, so the head can lag, nod and look around
  const headG = new THREE.Group(); headG.position.y = 0.9; wob.add(headG);
  for (const c of [...wob.children]) if (c !== headG && c.position.y > 0.86 && !arms.includes(c)) { headG.add(c); c.position.y -= 0.9; }
  let mark = null;
  if (kind === 'player') {   // always-on lime ring and a little pointer so the player stands out in the crowd
    mark = new THREE.Mesh(G('youRing', () => new THREE.RingGeometry(0.42, 0.6, 32)), new THREE.MeshBasicMaterial({ color: 0xB8FF2E, transparent: true, opacity: 0.95, depthWrite: false }));
    mark.rotation.x = -Math.PI / 2; mark.renderOrder = 2;
    const tri = new THREE.Mesh(G('youTri', () => { const g = new THREE.ConeGeometry(0.13, 0.22, 3); g.rotateX(Math.PI); return g; }), new THREE.MeshBasicMaterial({ color: C.lime, depthTest: false, transparent: true }));
    tri.position.y = 1.75; tri.scale.setScalar(1.3); tri.renderOrder = 6; wob.add(tri); root.userData.tri = tri;
  }
  const stars = new THREE.Group(); stars.position.y = 1.42; stars.visible = false;
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(starGeo, starMat); const a = i / 3 * Math.PI * 2; st.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); st.scale.setScalar(1.4); stars.add(st); }
  wob.add(stars);
  return { root, pivot, wob, legs, arms, head, headG, accentMat, shadow, ring, mark, stars };
}


export class PersonView {
  constructor(kind) { Object.assign(this, buildPerson(kind)); this.kind = kind; this.phase = 0; this.pop = 0; this.glow = 0; this.down = 0; this.stagger = 0; this.daze = 0; this.slapT = 0; this.shoveT = 0; this.cheerT = 0; this.yaw = 0; this.held = null; this.cart = null; this.grabbing = null; this.grabbedBy = null; this.tug = null; this.onSpill = false;
    this.body = { id: Math.random() * 99, position: new THREE.Vector3(0, 0.5, 0), quaternion: new THREE.Quaternion() }; }
  facing() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  spr(key, target, dt, k = 220, d = 16) {
    const st = this._s || (this._s = {}); const o = st[key] || (st[key] = { x: target, v: 0 });
    o.v += ((target - o.x) * k - o.v * d) * dt; o.x += o.v * dt; return o.x;
  }
  syncVis(dt, hs) {
    const b = this.body;
    this.speed = hs;
    this.root.position.copy(b.position);
    const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    if (this.down > 0) this.root.quaternion.copy(b.quaternion).multiply(qy);
    else this.root.quaternion.copy(qy);
    this.phase += hs * dt / 0.45 * Math.PI;
    // poses are targets; springs carry every limb there, so motion overshoots and settles like a soft toy
    const run = Math.min(1, hs / 2), sw0 = Math.sin(this.phase) * run;
    const legT = [0, 0], armT = [[-0.0, 0.35], [-0.0, 0.35]];
    let headX = 0, headY = 0, lift = Math.abs(Math.sin(this.phase)) * run * 0.06;
    if (this.down > 0) {   // floppy: limbs flail at first, then go limp
      if (!this._flop || now > this._flop.t) this._flop = { t: now + 0.22, a: [rand(-2, 1), rand(-2, 1), rand(-1.4, 1.4), rand(-1.4, 1.4)] };
      const k = clamp(this.down / 1.2, 0.25, 1), f = this._flop.a;
      legT[0] = f[2] * k; legT[1] = f[3] * k; armT[0] = [f[0] * k, 1.4 + k * 0.6]; armT[1] = [f[1] * k, 1.4 + k * 0.6]; lift = 0;
    } else if (this.grabbedBy) {   // kicking and flailing in somebody's grip
      legT[0] = Math.sin(now * 26) * 0.9; legT[1] = -legT[0]; armT[0] = [Math.sin(now * 24) * 1.3, 1.3]; armT[1] = [Math.sin(now * 24 + 2) * 1.3, 1.3]; lift = 0.08;
    } else {
      legT[0] = sw0 * 0.85; legT[1] = -sw0 * 0.85;
      if (this.onSpill && hs > 1) { armT[0] = [Math.sin(now * 14) * 0.6, 1.9]; armT[1] = [Math.sin(now * 14 + 2) * 0.6, 1.9]; }
      else { armT[0] = [-sw0 * 0.75, 0.3]; armT[1] = [sw0 * 0.75, 0.3]; }
      if (this.stagger > 0) { armT[0] = [Math.sin(now * 20) * 1.5, 1.6]; armT[1] = [Math.sin(now * 20 + 3) * 1.5, 1.6]; }
    }
    // what the hands are doing overrides the walk
    for (let i = 0; i < 2; i++) {
      if (this.down > 0 || this.grabbedBy) break;
      if (this.shoveT > 0) { const k = 1 - this.shoveT / 0.32; armT[i] = [-1.55 - Math.sin(k * Math.PI) * 0.2, 0.12]; }
      else if (this.slapT > 0 && i === 1) { const k = 1 - this.slapT / 0.28; armT[i] = k < 0.35 ? [-1.3, 2.6] : [-1.5, -0.5]; }
      else if (this.grabbing || this.tug) armT[i] = [-1.45 + Math.sin(now * 20 + i) * 0.15, 0.1];
      else if (this.held && isHeavy(this.held.def)) armT[i] = [-1.35 + Math.sin(this.phase) * 0.08, 0.45];
      else if (this.held && this.held.def.mop) armT[i] = [-1.0 + (i ? 0.25 : -0.1), 0.15];
      else if (this.held && this === player && game.charge) armT[i] = [i ? -2.9 - this.chargeK * 0.3 : -0.6, 0.3];
      else if (this.held) armT[i] = [0, 2.7];
      else if (this.cart) armT[i] = [-1.3, 0.15];
      else if (this.cheerT > 0) armT[i] = [-2.9 + Math.sin(now * 18 + i * 3) * 0.25, 0.5];
    }
    const sk = this.down > 0 ? 90 : 260, sd = this.down > 0 ? 7 : 17;
    for (let i = 0; i < 2; i++) {
      const sg = i ? 1 : -1;
      this.legs[i].rotation.x = this.spr('l' + i, legT[i], dt, sk, sd);
      this.arms[i].rotation.set(this.spr('ax' + i, armT[i][0], dt, sk, sd), 0, sg * this.spr('az' + i, armT[i][1], dt, sk, sd));
    }
    this.wob.position.y = this.spr('lift', lift + (this.cheerT > 0 ? Math.abs(Math.sin(now * 14)) * 0.22 : 0), dt, 300, 18);
    this.wob.rotation.z = Math.sin(this.phase) * run * 0.09;
    if (this.stars) { const on = this.down > 0 || this.stagger > 0 || this.daze > 0.45; this.stars.visible = on; if (on) this.stars.rotation.y = now * 6; }
    let twist = 0;
    if (this.slapT > 0) { const k = 1 - this.slapT / 0.28; twist = k < 0.35 ? 0.45 : -0.55; }
    if (!this.grabbedBy && !(this.stagger > 0) && !this.tug && !this.mopping) this.wob.rotation.y = this.spr('tw', twist, dt, 220, 14);
    let leanT;
    if (this.tug || this.grabbing) leanT = -0.25; else if (this.grabbedBy) leanT = 0.2;
    else if (this.down > 0) leanT = 0;
    else {
      // lean into a run, lean back under a heavy load, rock back when winding up a throw, throw the weight into a shove
      const heavy = this.held && isHeavy(this.held.def);
      leanT = Math.min(1, hs / 4) * 0.16 + Math.min(0.12, (this.accel || 0) * 0.02);
      if (heavy) leanT = -0.14 + Math.sin(this.phase * 0.5) * 0.04;
      if (this === player && game.charge && this.held) leanT = 0.22 * this.chargeK;
      if (this.shoveT > 0) leanT = 0.42;
      if (this.stagger > 0) leanT = -0.2 + Math.sin(now * 9) * 0.15;
      if (heavy) this.wob.rotation.z = Math.sin(this.phase) * Math.min(1, hs / 1.5) * 0.2;
    }
    this.wob.rotation.x = this.spr('lean', leanT, dt, 200, 15);
    // the head lags behind the body, nods with each step and looks around while standing
    if (this.down <= 0 && hs < 0.3 && !this.grabbing && !this.tug && !this.grabbedBy) { this.lookT = (this.lookT || 0) - dt; if (this.lookT <= 0) { this.lookT = rand(1.2, 3.2); this.lookY = Math.random() < 0.5 ? 0 : rand(-0.7, 0.7); } headY = this.lookY || 0; }
    headX = -this.wob.rotation.x * 0.5 + Math.abs(Math.sin(this.phase)) * run * 0.08 + (this.down > 0 ? Math.sin(now * 13) * 0.4 : 0);
    this.headG.rotation.set(this.spr('hx', headX, dt, 160, 10), this.spr('hy', headY, dt, 90, 12), this.spr('hz', -this.wob.rotation.z * 1.4, dt, 160, 9));
    // breathing while idle
    const br = hs < 0.3 && this.down <= 0 ? Math.sin(now * 2.6 + this.body.id) * 0.018 : 0;
    if (this.pop > 0) { this.pop = Math.max(0, this.pop - dt * 3); const s = 1 + Math.sin(this.pop * Math.PI) * 0.18; this.wob.scale.set(1 / s, s, 1 / s); } else this.wob.scale.set(1 - br * 0.5, 1 + br, 1 - br * 0.5);
    this.shadow.position.set(b.position.x, 0.013, b.position.z);
    const sh = clamp(1 - (b.position.y - 0.5) * 0.4, 0.4, 1); this.shadow.scale.setScalar(sh);
    this.ring.position.set(b.position.x, 0.016, b.position.z);
    if (this.mark) { this.mark.position.set(b.position.x, 0.018, b.position.z); const t = this.root.userData.tri; if (t) { t.position.y = 1.75 + Math.abs(Math.sin(now * 4)) * 0.1; t.rotation.y = now * 2; } }
    this.glow += ((this.glowOn ? 1 : 0) - this.glow) * Math.min(1, dt * 5);
    this.ring.material.opacity = this.glow * (0.45 + Math.sin(now * 8) * 0.2);
    if (this.accentMat) this.accentMat.emissiveIntensity = (this.accentMat.userData.base || 0) + this.glow * (0.5 + Math.sin(now * 8) * 0.25);
    if (this.held) {
      const it = this.held; const f = this.facing(); const heavy = isHeavy(it.def);
      const fw = heavy ? 0.42 : 0.05, dy = heavy ? 0.25 + Math.abs(Math.sin(this.phase)) * Math.min(1, hs / 2) * 0.05 : 0.5 + 0.38 + typeHeight(it.def) / 2;
      const target = new THREE.Vector3(b.position.x + f.x * fw, b.position.y + dy, b.position.z + f.z * fw);
      if (this === player && game.charge && !heavy) target.addScaledVector(f, -0.3 * this.chargeK).y += 0.1 * this.chargeK;
      if (this.down > 0) target.y = b.position.y + 0.3;
      if (it.def.mop && this.down <= 0) {   // the mop: head on the floor in front, swishing side to side as you go
        const sw = Math.sin(now * 11) * (0.06 + Math.min(1, hs / 2) * 0.16), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        target.set(b.position.x + f.x * 0.45 + rx * sw, 0.5, b.position.z + f.z * 0.45 + rz * sw);
        it.mesh.position.lerp(target, it.hop && it.hop.t < 1 ? 0.3 : 1); if (it.hop) it.hop.t = Math.min(1, it.hop.t + dt * 4.5);
        it.mesh.rotation.set(-0.9, this.yaw + Math.PI + sw * 1.2, 0, 'YXZ');
        return;
      }
      if (it.hop && it.hop.t < 1) { it.hop.t = Math.min(1, it.hop.t + dt * 4.5); const t = it.hop.t; it.mesh.position.lerpVectors(it.hop.from, target, t); it.mesh.position.y += Math.sin(t * Math.PI) * 0.5; }
      else it.mesh.position.copy(target);
      it.mesh.rotation.set(0, this.yaw, 0, 'XYZ');
    }
  }
}
export { buildPerson, THREE };

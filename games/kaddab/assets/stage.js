// The table as I see it from my own chair. Number 0 is always me. The next player sits on my
// left. This file knows no rules: main.js tells it what has happened.
import * as THREE from './three.js';
import { loadPerson, V, clamp } from './folk.js';
import { loadHuman } from './human.js';
import { Actor, go } from './actor.js';
import { BACK, Card, H, loadCards } from './cards.js';
import { loadGun } from './gun.js';
import { Bang } from './fx.js';
import { EYE, Place, TOP } from './place.js';
import { CROWD, LOOKS } from './crowd.js';

const FOLK = new URL('../folk/', import.meta.url).href, PLACES = new URL('../places/', import.meta.url).href;
const coarse = matchMedia('(pointer: coarse)').matches;

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = (this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(54, 1, 0.04, 30);
    this.cam.rotation.order = 'YXZ';
    this.place = new Place(gl, this.scene, { shadow: coarse ? 1024 : 2048, base: PLACES });
    this.flash = new THREE.PointLight(0xffd9a0, 0, 3, 1.5);
    this.scene.add(this.flash);
    this.data = {}; // everybody who has been loaded
    this.cast = {}; // look → Actor
    this.people = []; // who sits where, 0 is me
    this.angles = [];
    this.bangs = Array.from({ length: 4 }, () => new Bang(this.scene, this.flash));
    this.pile = [];
    this.time = 0;
    ((this.yaw = 0), (this.pitch = -0.13), (this.turnX = 0), (this.turnY = 0), (this.shake = 0), (this.zoom = 0));
    this.focus = null; // the number of the person everybody looks at, or a point
    this.sharp = 1;
    this.slow = 0;
    this.layers = 1;
  }
  async load(step = () => {}) {
    await Promise.all([loadHuman(), loadCards(PLACES + 'cards.webp'), loadGun(PLACES + 'gun.bin')].map((p) => p.then(step)));
  }
  // Makes a character ready. It is only loaded once.
  dress(look) {
    const id = CROWD[look].id;
    return (this.data[id] ??= loadPerson(id, FOLK).then((d) => { this.cast[look] ??= new Actor(d); return this.cast[look]; }, (e) => { delete this.data[id]; throw e; }));
  }

  /* ---- Who sits where ---- */

  // looks: the faces, mine first. mode 'mine': I am number 0. 'watch': I have no chair and look over
  // the shoulder of number 0. 'home': the first page, number 0 sits opposite and looks at me.
  async seat(looks, mode = 'mine') {
    const wish = (this.wish = looks.join() + mode);
    await Promise.all(looks.map((l) => this.dress(l)));
    if (this.wish !== wish) return false;
    for (const p of this.people) this.scene.remove(p.group);
    // With four at the table the neighbours sit a little further away than a quarter of the circle: that shows more of them.
    this.angles = mode === 'home' ? [Math.PI, 2.05, 2 * Math.PI - 2.05].slice(0, looks.length) : [[0], [0, Math.PI], [0, 2.15, 2 * Math.PI - 2.15], [0, 1.76, Math.PI, 2 * Math.PI - 1.76]][looks.length - 1];
    ((this.watching = mode === 'watch'), (this.home = mode === 'home'));
    this.looks = looks;
    this.people = looks.map((l, i) => {
      const p = this.cast[l], a = this.angles[i], me = !i && mode === 'mine', far = me ? p.far + 0.03 : p.far;
      p.group.position.set(-Math.sin(a) * far, 0, Math.cos(a) * far);
      p.group.rotation.y = Math.PI - a;
      p.reset();
      p.mine(me);
      p.hold(0);
      this.scene.add(p.group);
      return p;
    });
    this.place.seat(this.angles, 0.84);
    this.place.chairs[0].visible = mode !== 'mine';
    this.size();
    return true;
  }
  // Only shows the place, with some people for the first page.
  clear() {
    for (const c of this.pile) this.scene.remove(c);
    this.pile = [];
    this.bangs.forEach((b) => b.stop());
    this.flash.intensity = 0;
    this.people.forEach((p) => (p.reset(), p.hold(0)));
    ((this.focus = null), (this.dark = 1), (this.zoom = 0));
  }
  point(i) {
    return this.people[i].head();
  }
  // Where a name plate belongs, in px, or null when it is behind me.
  above(i, up = 0.3) {
    const p = this.people[i], v = p.dead ? p.group.localToWorld(V(0, 1.22, 0.1)) : p.head();
    v.y += p.dead ? 0 : up;
    v.project(this.cam);
    return v.z > 1 ? null : [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h];
  }

  /* ---- Cards ---- */

  // Puts everything where it has to be, at once.
  set({ counts, pile = 0, last = null, dead = [], mine }) {
    for (const c of this.pile) this.scene.remove(c);
    this.pile = [];
    const n = pile + (last?.k ?? 0);
    for (let i = 0; i < n; i++) { const c = this.#down(i, i >= pile); c.position.copy(c.userData.at); c.quaternion.copy(c.userData.turn); c.userData.t = 9; }
    this.people.forEach((p, i) => {
      p.hold(counts[i], i === 0 ? mine : null);
      if (dead[i] && !p.dead) { p.die(true); this.bangs[i].go(p.head(), V(1, 0, 0), true); }
    });
    if (dead[0] && !this.watching) this.people[0].group.visible = false;
  }
  // a card that lies on the table, face down
  #down(i, fresh) {
    const c = new Card(BACK), r = (k) => { const x = Math.sin((i + 1) * 91.7 + k * 47.3 + 5) * 43758.5; return x - Math.floor(x) - 0.5; }, u = c.userData;
    u.at = V(r(1) * 0.13, TOP + 0.002 + i * 0.0011, r(2) * 0.11);
    u.turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, r(3) * 2.6, 'YXZ'));
    ((u.t = 0), (u.time = 0.32), (u.delay = 0), (u.fresh = fresh), (u.lift = 0.1));
    this.scene.add(c);
    this.pile.push(c);
    return c;
  }
  // Number p puts k cards on the table. picked: which ones of my hand, left: what I still have, as kinds.
  lay(p, k, count, picked = null, left = null) {
    const a = this.people[p], from = [], n = a.held;
    a.do('play', 0.42);
    a.group.updateMatrixWorld(true);
    const go = picked ?? Array.from({ length: k }, (_, i) => n - 1 - i);
    for (const i of go) {
      const c = i >= 0 && i < n ? a.cards[i] : null;
      from.push(c ? [c.getWorldPosition(V()), c.getWorldQuaternion(new THREE.Quaternion())] : null);
    }
    // the others move together
    const stay = a.cards.slice(0, n).map((c, i) => [c.userData.x, i]).filter(([, i]) => !go.includes(i));
    a.hold(count, left);
    stay.forEach(([x], i) => a.cards[i] && Object.assign(a.cards[i].userData, { x, want: 0 }));
    for (const c of this.pile) c.userData.fresh = false;
    from.forEach((f, i) => {
      const c = this.#down(this.pile.length, true), u = c.userData;
      u.from = f ?? [a.group.localToWorld(V(0, 1, 0.5)), new THREE.Quaternion()];
      u.delay = 0.05 + i * 0.05;
      c.position.copy(u.from[0]);
      c.quaternion.copy(u.from[1]);
    });
  }
  // The newest cards turn to me, one after the other. kinds: what they are, ok: is each one true?
  flip(i, kind) {
    const last = this.pile.filter((c) => c.userData.fresh), c = last[i], u = c?.userData;
    if (!c) return;
    c.show(kind);
    const x = (i - (last.length - 1) / 2) * 0.088, turn = this.cam.rotation.y;
    ((u.from = [c.position.clone(), c.quaternion.clone()]), (u.t = 0), (u.delay = 0), (u.time = 0.26), (u.lift = 0.07));
    u.at = V(Math.cos(turn) * x, this.w < this.h ? 1.235 : 1.215, 0.36 - Math.sin(turn) * x); // in the middle of my view, over my own hand
    u.turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, turn * 0.8, -0.05 * (i - (last.length - 1) / 2), 'YXZ'));
  }
  // All cards go away, to the middle and down.
  sweep() {
    const old = this.pile;
    this.pile = [];
    old.forEach((c, i) => { const u = c.userData; ((u.from = [c.position.clone(), c.quaternion.clone()]), (u.at = V(0, TOP + 0.002 + i * 0.0006, 0)), (u.turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))), (u.t = 0), (u.delay = 0), (u.time = 0.25), (u.lift = 0.02), (u.gone = 0.45)); });
    this.leaving = [...(this.leaving ?? []), ...old];
  }
  // Five cards fly to everybody.
  deal(counts, mine) {
    this.sweep();
    this.dealing = { t: 0, counts: [...counts], mine, sent: 0, fly: [] };
    this.people.forEach((p) => p.hold(0));
  }
  #dealing(dt) {
    const d = this.dealing;
    if (!d) return;
    d.t += dt;
    const order = [];
    for (let k = 0; k < 5; k++) this.people.forEach((_, i) => d.counts[i] > k && order.push(i));
    while (d.sent < order.length && d.t > 0.32 + d.sent * 0.042) {
      const i = order[d.sent++], c = new Card(BACK), p = this.people[i];
      this.scene.add(c);
      d.fly.push({ c, p, i, t: 0, to: p.group.localToWorld(V(0.08, 1.02, 0.5)) });
    }
    for (const f of d.fly) {
      if (f.done) continue;
      f.t += dt / 0.3;
      const k = Math.min(1, f.t), e = k * k * (3 - 2 * k);
      f.c.position.set(0, TOP + 0.02, 0).lerp(f.to, e);
      f.c.position.y += 0.12 * Math.sin(k * Math.PI);
      f.c.rotation.set(Math.PI / 2 - e * 0.9, f.p.group.rotation.y * e, e * 6 + d.sent);
      if (k === 1) {
        f.done = true;
        this.scene.remove(f.c);
        const n = f.p.held + 1;
        f.p.hold(n, f.i === 0 && !this.watching ? d.mine : null);
        this.dealt?.(f.i, n);
      }
    }
    if (d.sent === order.length && d.fly.every((f) => f.done)) this.dealing = null;
  }

  /* ---- The loop ---- */

  size() {
    const w = (this.w = innerWidth), h = (this.h = innerHeight), pr = Math.min(devicePixelRatio || 1, coarse ? 2 : 1.75) * this.sharp;
    if (this.canvas.width !== Math.round(w * pr) || this.canvas.height !== Math.round(h * pr)) ((this.gl.setPixelRatio(pr)), this.gl.setSize(w, h, false));
    this.cam.aspect = w / h;
    // Everybody has to be in sight on a wide screen. An upright phone sees one person and turns.
    const wide = Math.tan((w < h ? 23 : 43) * Math.PI / 180) / this.cam.aspect;
    this.fov = clamp((Math.atan(wide) * 360) / Math.PI, 50, 80);
    this.cam.fov = this.fov;
    if (this.off?.[0] || this.off?.[1]) this.cam.setViewOffset(w, h, -this.off[0], -this.off[1], w, h);
    this.cam.updateProjectionMatrix();
    // my own gun must be in the picture, on a narrow screen it comes closer to the middle
    const half = Math.atan(Math.tan((this.fov * Math.PI) / 360) * this.cam.aspect);
    for (const p of Object.values(this.cast)) ((p.narrow = w < h ? 0.075 : 0), (p.near = w < h ? V(-0.03, 1.29, 0.3) : V(-0.33 * Math.tan(Math.min(0.42, half * 0.62)), 1.275, 0.2)));
  }
  // Moves the middle of the picture, when a page covers one side of it. In px.
  middle([x, y]) {
    const s = (this.off ??= [0, 0]);
    if (Math.abs(s[0] - x) + Math.abs(s[1] - y) < 1) return;
    this.off = [s[0] + (x - s[0]) * 0.16, s[1] + (y - s[1]) * 0.16];
    if (Math.abs(this.off[0]) + Math.abs(this.off[1]) < 1) return void ((this.off = [0, 0]), this.cam.clearViewOffset());
    this.cam.setViewOffset(this.w, this.h, -this.off[0], -this.off[1], this.w, this.h);
  }
  // x, y: -1 to 1, where I want to look
  look(x, y) {
    ((this.turnX = clamp(x, -1, 1)), (this.turnY = clamp(y, -1, 1)));
  }
  // Which way a person is from my chair.
  bearing(i) {
    const p = this.people[i];
    if (!p) return 0;
    const v = p.group.position;
    return -Math.atan2(v.x * 0.72, EYE.z - v.z * 0.72);
  }
  #camera(dt) {
    const upright = this.w < this.h, f = this.focus, me = f === 0 && !this.watching && !this.home;
    let yaw = 0, pitch = upright ? -0.2 : -0.15;
    if (typeof f === 'number' && (f > 0 || this.home)) ((yaw = this.bearing(f) * (upright ? 1 : 0.42)), (pitch += upright ? 0.08 : 0.02));
    else if (me) pitch -= upright ? 0.06 : 0.03;
    if (f === 'cards') pitch -= 0.04;
    yaw += -this.turnX * (upright ? 1.1 : 0.62);
    pitch += this.turnY * 0.3;
    this.yaw = go(this.yaw, clamp(yaw, -1.2, 1.2), 7, dt);
    this.pitch = go(this.pitch, clamp(pitch, -0.62, 0.42), 7, dt);
    this.shake = Math.max(0, this.shake - dt * 2.2);
    const t = this.time, k = this.shake * this.shake, tense = this.dark < 0.6 && f === 0 ? 1 : 0;
    const c = this.cam;
    c.position.copy(EYE);
    if (this.watching) c.position.set(0, 1.72, 1.45);
    c.position.x += 0.004 * Math.sin(t * 0.7) + 0.012 * k * Math.sin(t * 71);
    c.position.y += 0.003 * Math.sin(t * 1.3) + 0.012 * k * Math.sin(t * 83);
    c.rotation.set(this.pitch + (this.watching ? -0.12 : 0) + 0.02 * k * Math.sin(t * 64) + 0.003 * tense * Math.sin(t * 31), this.yaw + 0.02 * k * Math.sin(t * 57), 0.02 * k * Math.sin(t * 49));
    this.zoom = go(this.zoom, tense ? 1 : 0, 2.5, dt);
    const fov = this.fov * (1 - 0.1 * this.zoom);
    if (Math.abs(c.fov - fov) > 0.01) ((c.fov = fov), c.updateProjectionMatrix());
  }
  tick(dt) {
    this.time += dt;
    this.#dealing(dt);
    const all = [...this.pile, ...(this.leaving ?? [])];
    for (const c of all) {
      const u = c.userData;
      if (u.gone !== undefined && (u.gone -= dt) < 0) { this.scene.remove(c); continue; }
      if (u.delay > 0) { u.delay -= dt; continue; }
      if (u.t >= 1 || !u.from) continue;
      u.t = Math.min(1, u.t + dt / u.time);
      const e = u.t * u.t * (3 - 2 * u.t);
      c.position.lerpVectors(u.from[0], u.at, e);
      c.position.y += u.lift * Math.sin(u.t * Math.PI);
      c.quaternion.slerpQuaternions(u.from[1], u.turn, e);
    }
    if (this.leaving) this.leaving = this.leaving.filter((c) => c.userData.gone > 0);
    for (const p of this.people) p.tick(dt, this.time);
    this.scene.updateMatrixWorld(true);
    this.people.forEach((p, i) => this.bangs[i].t !== null && this.bangs[i].tick(dt, p.head(), this.time));
    this.place.tick(dt, this.dark ?? 1);
    this.#camera(dt);
  }
  draw() {
    this.gl.render(this.scene, this.cam);
  }
  // Which of my cards is under this point of the screen? -1: none.
  card(x, y, wide = 0) {
    const me = this.people[0];
    if (!me || me.dead || this.watching || this.home || !me.held) return -1;
    this.ray ??= new THREE.Raycaster();
    this.ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.cam);
    let best = -1, near = 9;
    for (let i = 0; i < me.held; i++) for (const hit of this.ray.intersectObject(me.cards[i])) if (hit.distance < near) ((near = hit.distance), (best = i));
    // a finger is thick: next to a card counts too
    if (best < 0 && wide) for (let i = 0; i < me.held; i++) { const [a, b] = this.cardAt(i), d = Math.hypot(a - x, b - y); if (d < Math.min(wide, near === 9 ? 1e3 : near)) ((near = d), (best = i)); }
    return best;
  }
  // The place of my card on the screen, for the keyboard and for tests.
  cardAt(i) {
    const c = this.people[0].cards[i], v = c.localToWorld(V(-0.02, H * 0.3, 0)).project(this.cam);
    return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h];
  }
  bang(i) {
    const p = this.people[i], h = p.head().add(V(0, 0.09, 0)), side = p.gun.group.localToWorld(p.gun.muzzle.clone()).sub(h).normalize(), at = p.gun.group.localToWorld(p.gun.muzzle.clone());
    this.bangs[i].go(at, side);
    this.shake = 1;
    p.die();
  }

  /* ---- Fast enough? ---- */

  // Lowers the sharpness, and then the number of hairs, when pictures take too long.
  pace(real) {
    if (this.fixed || document.hidden || real > 0.25) return;
    this.mean = (this.mean ?? 0.016) * 0.96 + real * 0.04;
    if (this.mean > 0.027 && this.time - this.slow > 2.5) {
      this.slow = this.time;
      this.mean = 0.018;
      if (this.sharp > 0.62) ((this.sharp *= 0.84), this.size());
      else if (this.layers > 0.35) this.hairs(this.layers * 0.65);
    }
  }
  // 'auto', 'high' or 'low'
  quality(q) {
    this.fixed = q !== 'auto';
    this.sharp = q === 'low' ? 0.66 : 1;
    this.gl.shadowMap.enabled = this.place.lamp.castShadow = q !== 'low';
    this.hairs(q === 'low' ? 0.4 : 1);
    this.size();
  }
  hairs(k) {
    this.layers = k;
    for (const p of Object.values(this.cast)) p.man.thin?.(k);
  }
}
export { LOOKS };

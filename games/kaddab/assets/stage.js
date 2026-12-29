// The table as I see it from my own chair. Number 0 is always me. The next player sits on my
// left. This file knows no rules: main.js tells it what has happened.
import * as THREE from './three.js';
import { breathe, loadPerson, V, clamp } from './folk.js';
import { loadHuman } from './human.js';
import { Actor } from './actor.js';
import { BACK, Card, FACE, H, loadCards } from './cards.js';
import { loadGun } from './gun.js';
import { Bang } from './fx.js';
import { Gore, bursts, pieces } from './gore.js';
import { AWAY, EYE, LOW_EYE, Place, TOP } from './place.js';
import { CROWD, LOOKS } from './crowd.js';

// From beautiful to quick: sharpness, hairs, shadows.
const STEPS = [[1, 1, true], [0.86, 0.8, true], [0.74, 0.6, true], [0.66, 0.5, true], [0.62, 0.4, false], [0.5, 0.34, false]];
const FOLK = new URL('../folk/', import.meta.url).href, PLACES = new URL('../places/', import.meta.url).href;
const coarse = matchMedia('(pointer: coarse)').matches, ON_TABLE = 1.8, // cards on the table are bigger, or one does not see them from a chair
  // Where things are on the table, as I see it: one pile of cards in the middle, and behind it the card of this round,
  // upright in a holder. THIN: a card in a hand bends a little, on the pile it lies flat.
  PILE = V(0, TOP + 0.0018, 0.03), THIN = 0.12, ASKED = V(0, TOP + 0.02, -0.24), ASKED_SIZE = 2.5;

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = (this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.shadowMap.autoUpdate = false; // every second picture is enough, see draw()
    gl.debug.checkShaderErrors = false; // asking for errors makes the browser wait
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(54, 1, 0.04, 30);
    this.cam.rotation.order = 'YXZ';
    this.place = new Place(gl, this.scene, { shadow: coarse ? 1024 : 2048, base: PLACES });
    this.flash = new THREE.PointLight(0xffd9a0, 0, 3, 1.5);
    this.scene.add(this.flash);
    this.data = {}; // everybody who has been loaded
    this.far = {}; // look → how much of them is here
    this.cast = {}; // look → Actor
    this.people = []; // who sits where, 0 is me
    this.angles = [];
    this.bangs = Array.from({ length: 4 }, () => new Bang(this.scene, this.flash));
    this.gore = new Gore(this.scene);
    this.blood = true; // false: smoke and stars
    this.pile = [];
    this.time = 0;
    ((this.yaw = 0), (this.pitch = -0.15), (this.turnX = 0), (this.turnY = 0), (this.shake = 0), (this.zoom = 0));
    ((this.focus = null), (this.close = 0)); // whom I look at, and how close: see gaze()
    this.sharp = 1;
    this.slow = 0;
    this.layers = 1;
  }
  // What everybody at the table needs: cards, a gun, and how people move.
  load() {
    return (this.things ??= Promise.all([loadHuman(), loadCards(PLACES + 'cards.webp'), loadGun(PLACES + 'gun.bin')]).then(async ([, sheet]) => {
      this.gl.initTexture(sheet);
      // One card of every sort goes through the graphics card now, so the first deal does not stop the game.
      const c = new Card(0), g = new THREE.Group();
      (c.light(true), c.mark('true'), g.add(c, new Card(BACK)));
      const red = this.gore.ready();
      await Promise.race([Promise.all([this.gl.compileAsync(g, this.cam, this.scene), this.gl.compileAsync(red, this.cam, this.scene)]), new Promise((ok) => setTimeout(ok, 3000))]).catch(() => {});
    }).catch((e) => { this.things = null; throw e; }));
  }
  // Makes a character ready. It is only loaded once.
  dress(look) {
    const id = CROWD[look].id;
    return (this.data[id] ??= (async () => {
      this.far[look] = 0;
      const [d] = await Promise.all([loadPerson(id, FOLK, () => (this.far[look] += 1 / 8)), this.load()]), a = new Actor(d);
      a.man.thin?.(this.layers);
      // The graphics card gets ready for the clothes and the fur in the background, so nothing stands still when they sit down.
      for (const map of Object.values(d.maps)) (this.gl.initTexture(map), await new Promise((ok) => setTimeout(ok, 12)));
      await Promise.race([this.gl.compileAsync(a.group, this.cam, this.scene), new Promise((ok) => setTimeout(ok, 4000))]).catch(() => {});
      // The head in pieces, for later: nothing may stand still at the shot.
      await breathe();
      a.broken = pieces(a.man);
      a.stump = a.broken.stump;
      const bits = new THREE.Group(); bits.add(...a.broken.list.map((x) => x.mesh)); a.stump.visible = true;
      await Promise.race([Promise.all([bits, a.stump].map((o) => this.gl.compileAsync(o, this.cam, this.scene))), new Promise((ok) => setTimeout(ok, 3000))]).catch(() => {});
      ((a.stump.visible = false), bits.clear());
      await breathe();
      this.far[look] = 1;
      return (this.cast[look] = a);
    })().catch((e) => { delete this.data[id]; throw e; }));
  }
  has = (look) => !!this.cast[look];
  // How far these people are, 0 to 1.
  coming = (looks) => looks.reduce((a, l) => a + (this.far[l] ?? 0), 0) / (looks.length || 1);

  /* ---- Who sits where ---- */

  // looks: the faces, mine first. mode 'mine': I am number 0. 'watch': I have no chair and look over
  // the shoulder of number 0. 'home': the first page, number 0 sits opposite and looks at me.
  async seat(looks, mode = 'mine') {
    const wish = (this.wish = looks.join() + mode);
    await Promise.all(looks.map((l) => this.dress(l)));
    if (this.wish !== wish) return false;
    // On the first page people come one after the other. Who sits there already goes on.
    const stays = this.home && mode === 'home' ? this.people : [];
    for (const p of this.people) this.scene.remove(p.group);
    this.gore.clean(); // who sits down now finds a clean table; what belongs to a running game comes back with set()
    // With four at the table the neighbours sit a little further away than a quarter of the circle: that shows more of them.
    this.angles = mode === 'home' ? [Math.PI, 2.05, 2 * Math.PI - 2.05] : [[0], [0, Math.PI], [0, 2.15, 2 * Math.PI - 2.15], [0, 1.97, Math.PI, 2 * Math.PI - 1.97]][looks.length - 1];
    ((this.watching = mode === 'watch'), (this.home = mode === 'home'));
    this.looks = looks;
    this.people = looks.map((l, i) => {
      const p = this.cast[l], a = this.angles[i], me = !i && mode === 'mine', far = (me ? p.far + 0.03 : p.far) + AWAY;
      p.group.position.set(-Math.sin(a) * far, 0, Math.cos(a) * far);
      p.sits = far;
      p.group.rotation.y = Math.PI - a;
      if (stays[i] !== p) (p.reset(), p.mine(me), p.hold(0));
      this.scene.add(p.group);
      return p;
    });
    this.place.seat(this.angles, 0.84 + AWAY);
    this.place.chairs[0].visible = mode !== 'mine';
    this.size();
    return true;
  }
  // Only shows the place, with some people for the first page.
  clear() {
    for (const c of this.pile) this.scene.remove(c);
    this.pile = [];
    this.bangs.forEach((b) => b.stop());
    this.gore.clean();
    this.flash.intensity = 0;
    this.people.forEach((p) => (p.reset(), p.hold(0)));
    this.ask(null);
    ((this.focus = null), (this.close = 0), (this.dark = 1), (this.zoom = 0));
  }
  // The view turns by itself to where something happens. at: the number of a person (0 is me with my gun), 'cards': the
  // open cards in front of my eyes, null: the table with everybody. close: 0 to 1, how far I bend forward.
  gaze(at, close = 0) {
    ((this.focus = at), (this.close = close));
  }
  point(i) {
    return this.people[i].head();
  }
  // Where a name plate belongs, in px, or null when it is behind me.
  above(i, up = 0.3) {
    const p = this.people[i], down = p.dead && p.since > 0.8, v = down ? p.group.localToWorld(V(0, 1.22, 0.1)) : p.head();
    v.y += down ? 0 : up;
    v.project(this.cam);
    return v.z > 1 ? null : [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h];
  }

  /* ---- Cards ---- */

  // Puts everything where it has to be, at once.
  // pile: how many cards lie on the table. laid: the newest ones of each person, [{ p, k }], the oldest first.
  set({ counts, pile = 0, laid = [], dead = [], pulls = [], mine, asked = null }) {
    this.ask(asked, 'now');
    for (const c of this.pile) this.scene.remove(c);
    this.pile = [];
    const known = laid.flatMap(({ p, k }, x) => Array.from({ length: k }, (_, j) => [p, x === laid.length - 1 ? j : -1, k])), old = Math.max(0, pile - known.length);
    for (let i = 0; i < old + known.length; i++) { const [p, j, k] = known[i - old] ?? [-1, -1, 0], c = this.#down(i, j, k); c.userData.by = p; c.position.copy(c.userData.at); c.quaternion.copy(c.userData.turn); c.userData.t = 9; }
    this.people.forEach((p, i) => {
      p.hold(counts[i], i === 0 ? mine : null);
      if (!dead[i] || p.dead) return;
      if (!this.blood) return p.die(true), this.bangs[i].go(p.head(), V(1, 0, 0), true);
      const at = pulls[i] ?? 1, burst = bursts(this.looks[i], at);
      p.die(true, burst ? 'burst' : 'hole');
      this.scene.updateMatrixWorld(true);
      this.gore.shoot({ actor: p, broken: p.broken, burst, seed: this.looks[i] * 31 + at, me: p.own, late: true, others: this.#near(i) });
    });
    if (dead[0] && !this.watching) this.people[0].group.visible = false;
  }
  // A card on the pile, face down. j of k: its place among the newest ones. They lie on top like a small fan, so one can
  // count them. Without: an older one, neatly under them.
  #down(i, j = -1, k = 0) {
    const c = new Card(BACK), u = c.userData;
    ((u.i = i), (u.fresh = j >= 0), (u.by = -1)); // by: whose newest cards these are
    c.light('table');
    this.#spot(c, j, k);
    ((u.big = [ON_TABLE, ON_TABLE]), (u.thin = [THIN, THIN]));
    c.scale.set(ON_TABLE, ON_TABLE, ON_TABLE * THIN);
    ((u.t = 0), (u.time = 0.32), (u.delay = 0), (u.lift = 0.1));
    this.scene.add(c);
    this.pile.push(c);
    return c;
  }
  #spot(c, j, k) {
    const u = c.userData, i = u.i, r = (n) => { const x = Math.sin((i + 1) * 91.7 + n * 47.3 + 5) * 43758.5; return x - Math.floor(x) - 0.5; }, fan = j >= 0 ? (j - (k - 1) / 2) * -0.24 : 0;
    u.at = PILE.clone().add(V(r(1) * 0.012 - fan * 0.09, i * 0.0013, r(2) * 0.012));
    u.turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, fan + r(3) * 0.16, 'YXZ'));
  }
  // Moves a card from where it is to its new place.
  #move(c, at, turn, big, time, lift = 0.05, thin = 1) {
    Object.assign(c.userData, { from: [c.position.clone(), c.quaternion.clone()], at, turn, big: [c.scale.x, big], thin: [c.scale.z / c.scale.x, thin], t: 0, delay: 0, time, lift });
  }
  // The card of this round, upright on the table: everybody has to play this one. how: 'show' holds it up in front of
  // my eyes, 'stand' puts it into its holder, 'now' puts it there at once.
  ask(kind, how = 'now') {
    if (kind === null) return void (this.asked && (this.asked.visible = this.holder.visible = false));
    if (!this.asked) {
      this.asked = new Card(FACE[kind]);
      (this.asked.light('table'), this.asked.mark('true'));
      this.holder = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.036), new THREE.MeshStandardMaterial({ color: 0xb98a3c, metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }));
      this.holder.position.copy(ASKED).setY(TOP + 0.011);
      this.holder.castShadow = true;
      this.scene.add(this.asked, this.holder);
    }
    const c = this.asked, tall = (H * ASKED_SIZE) / 2, face = Math.atan2(EYE.x - ASKED.x, EYE.z - ASKED.z), turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, face, 0, 'YXZ')), at = ASKED.clone().add(V(0, tall * 0.95, -tall * 0.28));
    this.holder.rotation.y = face;
    c.show(FACE[kind]);
    ((c.visible = true), (this.holder.visible = how === 'now' || how === 'stand'));
    if (how === 'now') return void (c.position.copy(at), c.quaternion.copy(turn), c.scale.setScalar(ASKED_SIZE), (c.userData = { t: 9 }));
    if (how === 'stand') return this.#move(c, at, turn, ASKED_SIZE, 0.34, 0.06);
    if (how === 'away') return (this.holder.visible = false), this.#move(c, at, turn, 0.01, 0.24, 0.03);
    const p = this.#goal(null);
    c.position.set(0, TOP + 0.04, -0.1);
    c.scale.setScalar(0.4);
    c.quaternion.setFromEuler(new THREE.Euler(p.pitch, Math.PI, 0, 'YXZ'));
    this.#move(c, this.#before(0, 0.1, 0.62, p), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch, 0, 0, 'YXZ')), this.w < this.h ? 1.75 : 1.9, 0.3, 0.05);
  }
  // A point in front of my eyes, when I look the way of p: x to the right, y up, in units of the distance.
  #before(x, y, far, p) {
    return V(x * far, y * far, -far).applyEuler(new THREE.Euler(p.pitch, p.yaw, 0, 'YXZ')).add(this.#eye());
  }
  #eye() {
    return this.watching ? V(0, 1.86, 1.45 + AWAY) : V(EYE.x, this.home ? LOW_EYE : EYE.y, EYE.z - (this.lean ?? 0));
  }
  // Where the card of the round stands, in px: from the second round on its name is written there. null: not on the screen.
  askedAt() {
    if (this.focus === 'cards') return null;
    const v = ASKED.clone().project(this.cam), x = ((v.x + 1) / 2) * this.w, y = ((1 - v.y) / 2) * this.h;
    return v.z > 1 || x < -30 || x > this.w + 30 || y > this.h ? null : [x, y];
  }
  // The newest cards on the screen, in px: their left side, their right side and their middle from top to bottom. null: there are none.
  claimAt() {
    if (!this.pile.some((c) => c.userData.fresh)) return null;
    const at = (x) => { const v = V(x, TOP + 0.02, PILE.z).project(this.cam); return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]; }, [l, y] = at(-0.1), [r] = at(0.1);
    return [l, r, y];
  }
  // Number p puts k cards on the table. picked: which ones of my hand, left: what I still have, as faces.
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
    // What this person has put down before does not count any more, and the last ones slide together under the new ones.
    this.turnNo = (this.turnNo ?? 0) + 1;
    for (const { userData: u } of this.pile) if (u.by === p) ((u.by = -1), (u.byUntil = this.turnNo));
    for (const c of this.pile) if (c.userData.fresh) {
      ((c.userData.fresh = false), (c.userData.freshUntil = this.turnNo));
      this.#spot(c, -1, 0);
      this.#move(c, c.userData.at, c.userData.turn, ON_TABLE, 0.2, 0, THIN);
    }
    from.forEach((f, i) => {
      const c = this.#down(this.pile.length, i, k), u = c.userData;
      u.by = p;
      u.from = f ?? [a.group.localToWorld(V(0, 1, 0.5)), new THREE.Quaternion()];
      u.delay = 0.05 + i * 0.05;
      ((u.big = [a.size, ON_TABLE]), (u.thin = [1, THIN]));
      c.scale.setScalar(a.size);
      c.position.copy(u.from[0]);
      c.quaternion.copy(u.from[1]);
    });
  }
  // My k cards do not stay on the table: somebody has shouted first. They go back, and everything is as it was before.
  back(k) {
    const a = this.people[0], mine = this.pile.splice(Math.max(0, this.pile.length - k), k), to = a.group.localToWorld(V(0.05, 1.05, 0.42));
    for (const c of mine) (this.#move(c, to.clone(), c.quaternion.clone(), a.size, 0.2, 0.04), (c.userData.gone = 0.2));
    this.leaving = [...(this.leaving ?? []), ...mine];
    const again = this.pile.filter((c) => c.userData.freshUntil === this.turnNo);
    for (const { userData: u } of this.pile) if (u.byUntil === this.turnNo) u.by = 0;
    again.forEach((c, j) => ((c.userData.fresh = true), this.#spot(c, j, again.length), this.#move(c, c.userData.at, c.userData.turn, ON_TABLE, 0.2, 0, THIN)));
    this.turnNo++;
  }
  // The newest cards of one person turn to me, one after the other, also from under the others. face: what it is, ok: is it true?, whose: the number of the person.
  flip(i, face, ok, whose) {
    const last = this.pile.filter((c) => c.userData.by === whose), c = last[last.length - 1 - i], u = c?.userData;
    if (!c) return;
    (c.show(face), c.light(true), c.mark(ok ? 'true' : 'lie'));
    if (this.people[0]?.own) this.people[0].aside = 1.5;
    // in the middle of my view, over my own hand
    const upright = this.w < this.h, big = upright ? 1.3 : 1.5, mid = i - (last.length - 1) / 2, p = this.#goal('cards');
    this.#move(c, this.#before((mid * 0.08 * big) / 0.52, -0.05, 0.52, p), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch - 0.08, p.yaw * 0.8, -0.05 * mid, 'YXZ')), big, 0.26, 0.07);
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
    const w = (this.w = innerWidth), h = (this.h = innerHeight), pr = Math.min(devicePixelRatio || 1, coarse ? 1.75 : 1.5) * this.sharp;
    if (this.canvas.width !== Math.round(w * pr) || this.canvas.height !== Math.round(h * pr)) ((this.gl.setPixelRatio(pr)), this.gl.setSize(w, h, false));
    this.cam.aspect = w / h;
    // Everybody has to be in sight on a wide screen. An upright phone sees one person and turns.
    const wide = Math.tan((w < h ? 27 : this.home ? 42 : 45) * Math.PI / 180) / this.cam.aspect;
    this.fov = clamp((Math.atan(wide) * 360) / Math.PI, 48, 78);
    this.cam.fov = this.fov;
    if (this.off?.[0] || this.off?.[1]) this.cam.setViewOffset(w, h, -this.off[0], -this.off[1], w, h);
    this.cam.updateProjectionMatrix();
    // On an upright phone I lean over the table: the others are nearer, and so bigger.
    this.lean = w < h && !this.home && !this.watching ? 0.32 : 0;
    if (this.people[0]?.own) this.people[0].group.position.z = this.people[0].sits - this.lean;
    // my own gun must be in the picture, on a narrow screen it comes closer to the middle
    const half = Math.atan(Math.tan((this.fov * Math.PI) / 360) * this.cam.aspect);
    for (const p of Object.values(this.cast)) ((p.big = w < h ? 1.36 : 1.25), (p.high = w < h ? -0.055 : 0.015), (p.narrow = w < h ? 0.075 : 0), (p.near = w < h ? V(-0.03, 1.29 + EYE.y - LOW_EYE, 0.3) : V(-0.33 * Math.tan(Math.min(0.42, half * 0.62)), 1.275 + EYE.y - LOW_EYE, 0.2)));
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
    return -Math.atan2(v.x * 0.72, EYE.z - (this.lean ?? 0) - v.z * 0.72);
  }
  // Where I look when f is important, and how close.
  #goal(f, close = 0) {
    const upright = this.w < this.h, mix = (a, b) => a + (b - a) * close;
    if (this.home || this.over) return f === null ? { yaw: 0, pitch: upright ? -0.2 : -0.15 } : { yaw: this.bearing(f) * (upright ? 1 : 0.42), pitch: upright ? -0.12 : -0.13 };
    if (f === 0 && !this.watching) return { yaw: 0, pitch: upright ? -0.26 : -0.18 }; // my own gun
    if (typeof f === 'number') return { yaw: this.bearing(f) * mix(upright ? 0.56 : 0.5, upright ? 0.95 : 0.86), pitch: upright ? mix(-0.42, -0.2) : mix(-0.32, -0.17) };
    if (f === 'cards') return { yaw: 0, pitch: upright ? -0.3 : -0.25 };
    return { yaw: 0, pitch: upright ? -0.48 : -0.36 };
  }
  #camera(dt) {
    const upright = this.w < this.h, f = this.focus, to = this.#goal(f, this.close), yaw = to.yaw - this.turnX * (upright ? 1.1 : 0.62), pitch = to.pitch + this.turnY * 0.3;
    // A camera on a soft spring: it starts gently, and it never jerks when somebody else is next.
    const quick = Math.abs(this.turnX) + Math.abs(this.turnY) > 0.01 ? 16 : upright ? 7 : 8;
    for (const [k, want] of [['yaw', clamp(yaw, -1.2, 1.2)], ['pitch', clamp(pitch, -0.72, 0.42)], ['zoom', this.home ? 0 : this.close]]) {
      const v = k + 'V', x = this[k] - want, e = Math.exp(-quick * dt), a = ((this[v] ??= 0) + quick * x) * dt;
      ((this[v] = (this[v] - quick * a) * e), (this[k] = want + (x + a) * e));
    }
    // My cards stay in front of me when I look around.
    if (this.people[0]?.own) this.people[0].follow = this.yaw * (upright ? 1 : 0.7);
    this.shake = Math.max(0, this.shake - dt * 2.2);
    const t = this.time, k = this.shake * this.shake, tense = this.dark < 0.6 && f === 0 ? 1 : 0;
    const c = this.cam;
    c.position.copy(this.#eye());
    c.position.x += 0.004 * Math.sin(t * 0.7) + 0.012 * k * Math.sin(t * 71);
    c.position.y += 0.003 * Math.sin(t * 1.3) + 0.012 * k * Math.sin(t * 83);
    c.rotation.set(this.pitch + (this.watching ? -0.04 : 0) + 0.02 * k * Math.sin(t * 64) + 0.003 * tense * Math.sin(t * 31), this.yaw + 0.02 * k * Math.sin(t * 57), 0.02 * k * Math.sin(t * 49));
    const fov = this.fov * (1 - 0.22 * this.zoom);
    if (Math.abs(c.fov - fov) > 0.01) ((c.fov = fov), c.updateProjectionMatrix());
    c.updateMatrixWorld(); // the names and the claim follow this picture, not the one before
  }
  tick(dt) {
    this.time += dt;
    this.#dealing(dt);
    const all = [...this.pile, ...(this.leaving ?? []), ...(this.asked ? [this.asked] : [])];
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
      if (u.big) { const s = u.big[0] + (u.big[1] - u.big[0]) * e, k = u.thin ? u.thin[0] + (u.thin[1] - u.thin[0]) * e : 1; c.scale.set(s, s, s * k); }
    }
    if (this.leaving) this.leaving = this.leaving.filter((c) => c.userData.gone > 0);
    for (const p of this.people) p.tick(dt, this.time);
    this.scene.updateMatrixWorld(true);
    this.people.forEach((p, i) => this.bangs[i].t !== null && this.bangs[i].tick(dt, p.head(), this.time));
    this.gore.tick(dt);
    this.place.tick(dt, this.dark ?? 1);
    this.#camera(dt);
  }
  draw() {
    this.turnOf = ((this.turnOf ?? 0) + 1) % (this.sharp < 0.7 ? 3 : 2);
    if (!this.turnOf) this.gl.shadowMap.needsUpdate = true;
    // three.js forgets the skin in a picture without new shadows. Then the eyes would run away from the face.
    else for (const p of this.people) p.man.mesh.skin.skeleton.update();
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
  // Who sits close to number i, and how much of it reaches them.
  #near(i) {
    return this.people.flatMap((p, j) => (j === i || p.own ? [] : [[p, p.group.position.distanceTo(this.people[i].group.position) < 1.9 ? 1 : 0.55]]));
  }
  // pulls: which pull it was. Gives 'burst', 'hole' or null (no blood).
  bang(i, pulls = 1) {
    const p = this.people[i], h = p.head().add(V(0, 0.09, 0)), side = p.gun.group.localToWorld(p.gun.muzzle.clone()).sub(h).normalize(), at = p.gun.group.localToWorld(p.gun.muzzle.clone());
    this.bangs[i].go(at, side, false, !this.blood);
    this.shake = 1;
    if (!this.blood) return p.die(), null;
    const burst = bursts(this.looks[i], pulls), fate = burst ? 'burst' : 'hole';
    this.gore.much = this.level > 2 ? 0.55 : 1;
    this.gore.shoot({ actor: p, broken: p.broken, muzzle: at, burst, seed: this.looks[i] * 31 + pulls, me: p.own, others: this.#near(i) });
    p.die(false, fate);
    return fate;
  }

  /* ---- Fast enough? ---- */

  // The game finds out by itself how much this device can do. It looks at one second at a time: when more than half
  // of the pictures come late, it takes one step down. A step that did not help is taken back, then it is not our fault.
  pace(real) {
    if (this.fixed || document.hidden) return;
    // Six very late pictures in a row: a computer without a graphics card. It gets the lightest look at once, for this visit.
    if (real > 0.25) return void (++this.crawl === 6 && this.level < STEPS.length - 1 && ((this.tried = undefined), this.step(STEPS.length - 1)));
    this.crawl = 0;
    const w = (this.watched ??= []);
    w.push(real);
    if (w.length < 45) return;
    const mid = w.sort((a, b) => a - b)[22];
    w.length = 0;
    if (this.tried !== undefined) {
      // Did the last two steps bring anything?
      if (mid > this.tried * 0.93 && ++this.vain >= 2) return void (this.step(Math.max(0, this.level - 2)), (this.fixed = true));
      if (mid <= this.tried * 0.93) this.vain = 0;
    }
    this.tried = undefined;
    if (mid > 0.0205 && this.level < STEPS.length - 1) ((this.tried = mid), this.step(this.level + 1), this.found?.(this.level));
  }
  step(n) {
    this.level = n;
    const [sharp, hairs, shadow] = STEPS[n];
    ((this.sharp = sharp), (this.gl.shadowMap.enabled = this.place.lamp.castShadow = shadow));
    this.hairs(hairs);
    this.size();
  }
  // 'auto', 'high' or 'low'. from: where this device ended last time. It may have been a bad moment, so one step better.
  quality(q, from = 0) {
    ((this.fixed = q !== 'auto'), (this.vain = this.crawl = 0), (this.tried = undefined));
    this.step(q === 'low' ? 4 : q === 'high' ? 0 : clamp((from | 0) - 1, 0, STEPS.length - 1));
  }
  hairs(k) {
    this.layers = k;
    for (const p of Object.values(this.cast)) p.man.thin?.(k);
  }
}
export { LOOKS };

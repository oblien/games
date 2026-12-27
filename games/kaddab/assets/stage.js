// The stage: camera, lights, the people on their chairs and the loop that draws everything.
// It also watches the speed and makes the picture simpler when the device is slow.
import { Color, DirectionalLight, Fog, HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer, Matrix4 } from './three.js';
import { Cafe } from './cafe.js';
import { Person } from './people.js';
import { Deck, TOP, atlas } from './cards.js';
import { Effects } from './effects.js';

const FAR = 1.32; // from the middle of the table to a chair
// Where the players sit, seen from me. I am always at the bottom, and my turn goes to the left.
const ANGLES = { 1: [0], 2: [0, 180], 3: [0, -118, 118], 4: [0, -88, 180, 88] };
const SIDES = ['top', 'bottom', 'left', 'right'];
const V = new Vector3(), W = new Vector3(), M = new Matrix4(), Q = new Quaternion(), UP = new Vector3(0, 1, 0);

export class Stage {
  constructor(canvas, { signText, quality = 'auto' }) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor('#14132f');
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false; // frame() says when
    this.count = 0;
    this.scene = new Scene();
    this.scene.fog = new Fog('#1a1638', 9, 19);
    this.camera = new PerspectiveCamera(34, 1, 0.1, 40);
    this.pair = [0, 1].map(() => this.camera.clone());
    this.sky = new HemisphereLight('#8d93d8', '#8a5640', 1.6);
    this.scene.add(this.sky);
    const lamp = (this.lamp = new DirectionalLight('#ffdfb4', 2.75));
    lamp.position.set(1.7, 5.2, 2.3);
    lamp.castShadow = true;
    Object.assign(lamp.shadow.camera, { left: -2.7, right: 2.7, top: 2.7, bottom: -2.7, near: 1, far: 9 });
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.bias = -0.0012;
    lamp.shadow.normalBias = 0.02;
    this.scene.add(lamp, lamp.target);
    const moon = new DirectionalLight('#7f8dff', 0.75);
    moon.position.set(-3, 3.4, -4);
    this.scene.add(moon);
    // A soft light that comes from the camera, so that every face can be read.
    this.fill = new DirectionalLight('#ffeedd', 0.95);
    this.scene.add(this.fill, this.fill.target);
    this.lights = [lamp, moon, this.fill];

    this.cafe = new Cafe({ signText });
    this.scene.add(this.cafe.group);
    this.people = [];
    this.spots = [];
    this.album = new Map(); // look → photo
    this.pictures = atlas();
    this.deck = new Deck(this.pictures, () => this.people);
    this.scene.add(this.deck.mesh);
    this.effects = new Effects();
    this.scene.add(this.effects.mesh);

    this.time = 0;
    this.speed = 1;
    this.view = { pos: new Vector3(0, 5, 5), look: new Vector3(0, 0.8, 0), wantPos: new Vector3(0, 5, 5), wantLook: new Vector3(0, 0.8, 0), quick: 3.2, shake: 0, shot: null, drift: 0 };
    this.free = { top: 0, bottom: 0, left: 0, right: 0 }; // what the buttons cover, in CSS pixels
    this.tweens = [];
    this.before = [];
    this.pace = { quality, ratio: 1, slow: 0, times: [], shadows: true };
    this.size(1, 1);
  }

  /* ---- Who sits where ---- */

  seat(looks) {
    const same = looks.length === this.people.length && looks.every((l, i) => this.people[i].number === l);
    if (same) return false;
    const spots = (ANGLES[looks.length] ?? ANGLES[4]).map((a) => {
      const t = (a * Math.PI) / 180;
      return { x: Math.sin(t) * FAR, z: Math.cos(t) * FAR, angle: t + Math.PI, t };
    });
    const old = this.people;
    this.people = looks.map((l, i) => {
      const keep = old.findIndex((p) => p && p.number === l);
      let p;
      if (keep >= 0) ((p = old[keep]), (old[keep] = null));
      else {
        p = new Person(l);
        p.number = l;
        p.pose.squash = 1;
        p.now.squash = 0.3; // pops up on the chair
        p.now.up = -0.4;
        this.scene.add(p.root);
      }
      p.place(spots[i].x, spots[i].z, spots[i].angle);
      // The cards of the people at the sides turn a little towards the camera.
      p.fanTurn = Math.sin(spots[i].t) * 0.5;
      return p;
    });
    old.forEach((p) => p && this.#forget(p));
    this.spots = spots;
    this.cafe.seats(spots);
    this.#fit();
    return true;
  }
  #forget(p) {
    this.scene.remove(p.root);
    p.dispose();
  }

  /* ---- Camera ---- */

  size(width, height) {
    ((this.width = Math.max(1, width)), (this.height = Math.max(1, height)));
    const most = Math.min(devicePixelRatio || 1, 2),
      // Never more than about two million pixels. Phones have more than anybody can see.
      cap = Math.sqrt(2.1e6 / (this.width * this.height));
    this.renderer.setPixelRatio(Math.min(most, cap) * this.pace.ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.#fit();
  }
  cover(free) {
    this.wantFree = free;
  }
  // The picture glides to its new place when the buttons come and go.
  #glide(dt) {
    const want = this.wantFree;
    if (!want || SIDES.every((k) => this.free[k] === want[k])) return;
    const e = this.glided ? 1 - Math.exp(-6 * dt) : 1;
    this.glided = true;
    for (const k of SIDES) this.free[k] = Math.abs(want[k] - this.free[k]) < 1 ? want[k] : this.free[k] + (want[k] - this.free[k]) * e;
    this.#fit();
  }
  // The free part of the picture gets the middle of the view.
  #window() {
    const { top, bottom, left, right } = this.free, w = this.width, h = this.height,
      x = (right - left) / 2, y = (bottom - top) / 2;
    this.camera.setViewOffset(w, h, x, y, w, h);
    return { w: Math.max(60, w - left - right) / w, h: Math.max(60, h - top - bottom) / h };
  }
  // How far away the camera has to be so that all points are inside the free part.
  #distance(points, look, dir, part, room = 0.94) {
    const cam = this.camera,
      th = Math.tan((cam.fov * Math.PI) / 360), tw = th * (part.aspect ?? cam.aspect);
    M.lookAt(dir, V.set(0, 0, 0), UP);
    Q.setFromRotationMatrix(M).invert();
    let far = 0;
    for (const p of points) {
      W.set(...p).sub(look).applyQuaternion(Q);
      far = Math.max(far, W.z + Math.abs(W.x) / (tw * part.w * room), W.z + Math.abs(W.y) / (th * part.h * room));
    }
    return far;
  }
  #fit() {
    if (!this.width) return;
    const part = this.#window(), tall = (this.width * part.w) / (this.height * part.h) < 0.95,
      look = new Vector3(0, 0.85, tall ? 0.12 : 0.05),
      dir = new Vector3(0, tall ? 1.25 : 0.86, 1).normalize(),
      points = this.spots.flatMap(({ x, z }, i) => (i ? [[x * 1.12, 1.74, z * 1.12], [x * 1.2, 0.72, z * 1.12]] : []));
    // Of me only the shoulders are needed: my cards are bigger at the bottom of the page.
    points.push([-0.8, TOP, 0.45], [0.8, TOP, 0.45], [0, TOP, 0.9]);
    // As near as possible: the same room above the people as below.
    let far = 0;
    for (let i = 0; i < 5; i++) {
      far = Math.min(13, this.#distance(points, look, dir, part));
      let low = 9, high = -9;
      for (const p of points) {
        W.set(...p).sub(look).applyQuaternion(Q);
        ((low = Math.min(low, W.y / (far - W.z))), (high = Math.max(high, W.y / (far - W.z))));
      }
      look.addScaledVector(V.set(0, 1, 0).applyQuaternion(Q.clone().invert()), ((low + high) / 2) * far);
    }
    this.home = { pos: dir.clone().multiplyScalar(far).add(look), look };
    if (!this.view.shot) this.#go(this.home.pos, this.home.look);
    else this.view.shot();
  }
  #go(pos, look, cut) {
    if (this.view.split) ((this.view.split = null), (cut = true));
    this.view.wantPos.copy(pos);
    this.view.wantLook.copy(look);
    if (cut) (this.view.pos.copy(pos), this.view.look.copy(look));
  }
  // Whoever sits between the camera and the scene leaves the picture, as in a film.
  #clear(dir, except) {
    this.spots.forEach(({ x, z }, i) => {
      const away = dir && !except.includes(i) && x * dir.x + z * dir.z > 0.55 * Math.hypot(x, z) * Math.hypot(dir.x, dir.z),
        p = this.people[i];
      if (p) p.root.visible = !away;
      if (this.cafe.chairs[i]) this.cafe.chairs[i].visible = !away;
      this.deck.away[i] = !!away;
    });
  }
  goHome(quick = 3.4) {
    this.#clear();
    this.view.two = false;
    this.view.shot = null;
    this.view.quick = quick;
    this.#go(this.home.pos, this.home.look);
  }
  // Two people from the side, so that both faces are seen. a and b are players.
  // high: how much room is needed above, for clouds and angels.
  two(a, b, { cut = true, close = 1, high = 1.8 } = {}) {
    if (this.width < this.height * 0.8) return this.#comic(a, b, high);
    const shot = () => {
      const pa = this.spots[a], pb = this.spots[b];
      if (!pa || !pb) return;
      const mid = new Vector3((pa.x + pb.x) / 2, 1.13 + (high - 1.8) * 0.45, (pa.z + pb.z) / 2),
        across = new Vector3(pb.x - pa.x, 0, pb.z - pa.z),
        side = new Vector3(-across.z, 0, across.x).normalize();
      // From the side where fewer people sit in the way: next to each other, from the table.
      const inward = mid.x * side.x + mid.z * side.z;
      if (Math.abs(inward) > 0.3 ? inward > 0 : side.z < 0) side.negate();
      const near = across.length() < 2.4,
        dir = side.multiplyScalar(1).add(V.set(0, near ? 0.52 : 0.62, 0)).normalize(),
        part = this.#window(),
        points = [pa, pb].flatMap(({ x, z }) => [[x * 1.08, high, z * 1.08], [x * 1.05, 0.74, z * 1.05], [x * (high > 2.2 ? 1.34 : 1.17), 1.35, z * (high > 2.2 ? 1.34 : 1.17)]]);
      this.#clear(dir, [a, b]);
      this.#go(dir.clone().multiplyScalar(Math.max(2.2, this.#distance(points, mid, dir, part, 0.95) / close)).add(mid), mid, cut && !this.view.shot);
    };
    this.view.quick = 3.5;
    const first = !this.view.shot || cut;
    if (first) this.view.shot = null;
    shot();
    this.view.shot = shot;
    this.view.two = true;
  }
  // The same on a phone that is held upright: two pictures, one above the other, as in a comic.
  // Hands and noses leave one picture and come into the other.
  #comic(a, b, high) {
    const shot = () => {
      const pa = this.spots[a], pb = this.spots[b];
      if (!pa || !pb) return;
      const across = new Vector3(pb.x - pa.x, 0, pb.z - pa.z).normalize(), side = new Vector3(-across.z, 0, across.x),
        inward = (pa.x + pb.x) * side.x + (pa.z + pb.z) * side.z,
        part = { w: 1, h: 0.96, aspect: this.width / (this.height / 2) }, old = this.view.split;
      if (Math.abs(inward) > 0.6 ? inward > 0 : side.z < 0) side.negate();
      this.view.split = [pa, pb].map((p, i) => {
        const to = i ? -1 : 1, top = i ? high : 1.86,
          // A little from the front, so that the whole face is seen.
          dir = side.clone().addScaledVector(across, to * 0.55).add(V.set(0, 0.36, 0)).normalize(),
          look = new Vector3(p.x, (top + 0.98) / 2, p.z).addScaledVector(across, to * 0.14),
          points = [[p.x, top, p.z], [p.x, 0.98, p.z], [p.x + across.x * to * 0.72, 1.3, p.z + across.z * to * 0.72], [p.x - across.x * to * 0.36, 1.3, p.z - across.z * to * 0.36]],
          want = { pos: dir.multiplyScalar(Math.max(1.5, this.#distance(points, look, dir, part, 0.95))).add(look), look };
        return { p, want, who: i ? b : a, high: top, drop: old?.[i].drop ?? 0, pos: old?.[i].p === p ? old[i].pos : want.pos.clone(), look: old?.[i].p === p ? old[i].look : look.clone() };
      });
      this.#clear(side, [a, b]);
      this.view.pos.copy(this.view.split[0].pos);
      this.view.look.copy(this.view.split[0].look);
      this.view.wantPos.copy(this.view.pos);
      this.view.wantLook.copy(this.view.look);
    };
    this.view.quick = 3.5;
    shot();
    this.view.shot = shot;
    this.view.two = true;
  }
  // One face, from the front.
  close(a, { far = 1.25, up = 0.35, cut = true, side = 0.35 } = {}) {
    this.view.two = true;
    const shot = () => {
      const p = this.spots[a];
      if (!p) return;
      const look = new Vector3(p.x, 1.3, p.z),
        dir = new Vector3(-p.x, 0, -p.z).normalize().applyAxisAngle(UP, side),
        part = this.#window();
      this.#clear(dir, [a]);
      dir.y = up;
      dir.normalize();
      const d = Math.max(far, this.#distance([[p.x, 1.74, p.z], [p.x, 0.9, p.z], [p.x + 0.34, 1.3, p.z], [p.x - 0.34, 1.3, p.z]], look, dir, part));
      this.#go(dir.multiplyScalar(d).add(look), look, cut);
    };
    this.view.quick = 4;
    shot();
    this.view.shot = shot;
  }
  // The middle of the table, for the moment when the cards turn over.
  table({ cut = false } = {}) {
    this.#clear();
    this.view.two = false;
    const shot = () => {
      const part = this.#window(), look = new Vector3(0, 1.06, 0),
        dir = new Vector3(0, 0.62, 1).normalize(),
        d = Math.max(2.5, this.#distance([[-0.72, 1.0, 0], [0.72, 1.0, 0], [0, 1.62, 0], [0, 0.6, 0]], look, dir, part));
      this.#go(dir.multiplyScalar(d).add(look), look, cut);
    };
    this.view.quick = 5;
    shot();
    this.view.shot = shot;
  }
  shake(power) {
    this.view.shake = Math.max(this.view.shake, power);
  }

  /* ---- The loop ---- */

  // Calls run(0…1) on every frame for some seconds. The end always comes, also when somebody
  // skips the scene.
  tween(seconds, run, ease = (k) => k) {
    const t = { left: seconds, all: seconds, run, ease };
    this.tweens.push(t);
    return t;
  }
  finish() {
    for (const t of this.tweens.splice(0)) t.run(1);
  }
  // Where a point of the world is on the screen, in CSS pixels.
  // roof: the top of the picture that this point is in.
  spot(point) {
    const s = this.view.split;
    if (!s) {
      V.copy(point).project(this.camera);
      return { x: ((V.x + 1) / 2) * this.width, y: ((1 - V.y) / 2) * this.height, seen: V.z < 1, roof: 0 };
    }
    const far = (p) => Math.hypot(p.x - point.x, p.z - point.z), i = far(s[1].p) < far(s[0].p) ? 1 : 0, h = this.height / 2;
    V.copy(point).project(this.pair[i]);
    return { x: ((V.x + 1) / 2) * this.width, y: ((1 - V.y) / 2 + i) * h, seen: V.z < 1, roof: i * h };
  }
  #drawPair() {
    const { width: w, renderer: r } = this, h = this.height / 2;
    r.setScissorTest(true);
    this.view.split.forEach((s, i) => {
      const c = this.pair[i];
      c.aspect = w / h;
      c.updateProjectionMatrix();
      r.setViewport(0, h * (1 - i), w, h);
      r.setScissor(0, h * (1 - i), w, h);
      r.render(this.scene, c);
    });
    r.setScissorTest(false);
    r.setViewport(0, 0, w, this.height);
  }
  frame(real) {
    const dt = Math.min(0.05, real) * this.speed;
    this.time += dt;
    // Small steps keep the springs calm when a frame takes long.
    const steps = Math.max(1, Math.ceil(dt / 0.017)), step = dt / steps;
    for (const f of this.before) f(dt);
    for (const t of [...this.tweens]) {
      t.left -= dt;
      const k = Math.min(1, 1 - t.left / t.all);
      t.run(t.ease(k), k);
      if (t.left <= 0) this.tweens.splice(this.tweens.indexOf(t), 1);
    }
    for (const p of this.people) {
      for (let i = 0; i < steps; i++) p.update(step);
      p.apply(this.time);
    }
    // Everything of a person is drawn only when the camera is near.
    for (const p of this.people) p.detail = this.#large(p) ? 0 : 1;
    this.#glide(Math.min(0.05, real));
    const v = this.view, k = 1 - Math.exp(-v.quick * Math.min(0.05, real) * Math.max(1, this.speed * 0.7));
    v.pos.lerp(v.wantPos, k);
    v.look.lerp(v.wantLook, k);
    const c = v.split ? this.pair[0] : this.camera, sway = v.shot ? 0.012 : 0.02,
      dx = Math.sin(this.time * 0.35) * sway + (v.shake > 0.001 ? (Math.random() - 0.5) * v.shake : 0),
      dy = Math.sin(this.time * 0.27) * sway + (v.shake > 0.001 ? (Math.random() - 0.5) * v.shake : 0);
    v.shake *= Math.exp(-6.5 * real);
    c.position.copy(v.pos).add(V.set(dx, dy, 0));
    c.lookAt(v.look);
    v.split?.forEach((s, i) => {
      s.pos.lerp(s.want.pos, k);
      s.look.lerp(s.want.look, k);
      // Whoever falls to the floor or flies up stays in the picture.
      const y = this.people[s.who]?.top(V).y ?? 1.7, down = y < 1.55 ? Math.max(-1.1, y - 1.55) : Math.min(0.5, Math.max(0, y - s.high) * 0.8);
      s.drop += (down - s.drop) * (1 - Math.exp(-9 * Math.min(0.05, real)));
      this.pair[i].position.copy(s.pos).add(V.set(dx, dy + s.drop * 0.75, 0));
      this.pair[i].lookAt(W.copy(s.look).add(V.set(0, s.drop, 0)));
      this.pair[i].updateMatrixWorld(true);
    });
    this.fill.position.copy(c.position).sub(v.look).normalize().multiplyScalar(5).add(V.set(0, 0.8, 0));
    c.updateMatrixWorld(true);
    this.cafe.bulbs.visible = false; // from above they look like dots, from the side they hang in front of the lens
    this.deck.update(dt, c);
    this.cafe.update(dt, this.time);
    this.cafe.shineOn(this.sky, this.lights);
    this.effects.update(dt, this.time);
    this.renderer.shadowMap.needsUpdate = this.pace.shadows || (this.count = (this.count + 1) % 3) === 0;
    if (v.split) this.#drawPair();
    else this.renderer.render(this.scene, c);
    this.#measure(real);
  }

  // Is a head higher than about 150 points of the screen?
  #large(p) {
    const s = this.view.split, tall = this.height * this.renderer.getPixelRatio() * (s ? 0.5 : 1),
      near = (from) => Math.hypot(from.x - p.root.position.x, from.y - 1.4, from.z - p.root.position.z);
    return (0.4 * tall) / (0.61 * Math.max(0.3, s ? Math.min(near(s[0].pos), near(s[1].pos)) : near(this.camera.position))) > 150;
  }

  /* ---- Speed ---- */

  // Every second: if most frames were late, draw fewer pixels, then drop the shadows.
  #measure(real) {
    const p = this.pace;
    if (real > 0.25 || this.time < 2.5) return; // the tab was hidden, or everything is still loading
    p.times.push(real * 1000);
    if (p.times.length < 30) return;
    const sorted = p.times.sort((a, b) => a - b), middle = sorted[Math.floor(sorted.length / 2)];
    p.times = [];
    p.last = middle;
    if (p.quality !== 'auto') return;
    p.slow = middle > 20 ? p.slow + (middle > 27 ? 2 : 1) : 0;
    if (p.slow < 2) return;
    p.slow = 0;
    if (p.ratio > 0.7) this.#ratio(p.ratio - (middle > 27 ? 0.3 : 0.15));
    else if (p.shadows) this.shadows(false);
    else if (p.ratio > 0.5) this.#ratio(p.ratio - 0.1);
    else return;
    this.slower?.({ ratio: p.ratio, shadows: p.shadows });
  }
  // What this device could do the last time.
  begin({ ratio, shadows } = {}) {
    if (this.pace.quality !== 'auto' || !(ratio >= 0.4 && ratio < 1)) return;
    // Perhaps it was only a slow moment: try a little more than the last time.
    this.shadows(shadows !== false || ratio > 0.55);
    this.#ratio(Math.min(1, ratio + 0.05));
  }
  #ratio(x) {
    this.pace.ratio = x;
    this.size(this.width, this.height);
  }
  shadows(on) {
    // Without them every material would have to be built again, which stops the picture for a
    // moment. So they are only drawn again less often.
    this.pace.shadows = on;
  }
  quality(name) {
    const p = this.pace;
    p.quality = name === 'balanced' || name === 'low' || name === 'high' ? name : 'auto';
    p.slow = 0;
    this.shadows(p.quality !== 'low');
    this.#ratio(p.quality === 'low' ? 0.65 : p.quality === 'balanced' ? 0.85 : 1);
  }

  // Photos for the name plates. Every face is taken only once.
  photos() {
    return this.people.map((p) => this.photo(p.number));
  }
  photo(look, size = 144) {
    const had = this.album.get(look);
    if (had) return had;
    let p = this.people.find((x) => x.number === look);
    const guest = !p, r = this.renderer, cam = new PerspectiveCamera(26, 1, 0.1, 30), side = size / r.getPixelRatio();
    if (guest) ((p = new Person(look)), p.place(0, 0, 0), this.scene.add(p.root));
    const others = [this.deck.mesh, this.effects.mesh, this.cafe.group, ...this.people.filter((q) => q !== p).map((q) => q.root)], were = others.map((o) => o.visible), was = p.root.visible, light = this.fill.position.clone();
    others.forEach((o) => (o.visible = false));
    p.root.visible = true;
    p.detail = 0;
    // A calm smile, also when this person is just popping up on the chair.
    const { now, speed, mood, pose, gaze } = p;
    ((p.now = { ...now, squash: 1, up: 0 }), (p.speed = { ...speed, squash: 0, up: 0 }), (p.mood = 'grin'), (p.pose = {}), (p.gaze = null), (p.blink = 9));
    for (let n = 0; n < 40; n++) p.update(0.017);
    p.apply(this.time);
    const face = p.root.localToWorld(new Vector3(0, 1.36, 0.05)), from = p.root.localToWorld(new Vector3(0.42, 1.46, 1.35));
    cam.position.copy(from);
    cam.lookAt(face);
    this.fill.position.copy(from).sub(face).normalize().multiplyScalar(5);
    r.setClearColor(['#e0584a', '#2b8fbf', '#3d9a5b', '#c78a1e', '#7a5bc0', '#d2467c', '#27979b', '#8a9a2e'][look % 8], 1);
    // In a corner of the canvas. The next picture paints over it before anybody sees it.
    r.setViewport(0, 0, side, side);
    r.setScissor(0, 0, side, side);
    r.setScissorTest(true);
    r.shadowMap.needsUpdate = true;
    r.render(this.scene, cam);
    const c = document.createElement('canvas');
    c.width = c.height = size;
    c.getContext('2d').drawImage(this.canvas, 0, this.canvas.height - size, size, size, 0, 0, size, size);
    r.setScissorTest(false);
    r.setViewport(0, 0, this.width, this.height);
    r.setClearColor('#14132f', 1);
    Object.assign(p, { now, speed, mood, pose, gaze, blink: 2 });
    this.fill.position.copy(light);
    others.forEach((o, i) => (o.visible = were[i]));
    p.root.visible = was;
    if (guest) this.#forget(p);
    this.album.set(look, c);
    return c;
  }
  // Builds all materials at once, also those that only a joke needs.
  warm() {
    const r = this.renderer;
    r.compile(this.scene, this.camera);
    for (const p of r.info.programs) p.getUniforms();
    // Some graphics chips only get to work when something is really drawn. So everything is
    // drawn once, very small, before anybody sees it.
    const all = [];
    this.scene.traverse((o) => (all.push([o, o.visible, o.frustumCulled]), (o.visible = true), (o.frustumCulled = false)));
    r.setViewport(0, 0, 8, 8);
    r.shadowMap.needsUpdate = true;
    r.render(this.scene, this.camera);
    r.setViewport(0, 0, this.width, this.height);
    for (const [o, visible, culled] of all) ((o.visible = visible), (o.frustumCulled = culled));
  }
}

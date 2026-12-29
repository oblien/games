// One person at the table: how they breathe, look, hold their cards, point, and lift the gun.
// Nothing here is a film. Every part of the body has a wish, and goes there quickly and softly.
// So the pictures always end up right, also when something is skipped.
import * as THREE from './three.js';
import { Person, V, clamp } from './folk.js';
import { live } from './human.js';
import { BACK, Card, H, W } from './cards.js';
import { Gun } from './gun.js';

const go = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)),
  noise = (t, k) => Math.sin(t * 1.3 + k) * 0.5 + Math.sin(t * 2.17 + k * 2.3) * 0.3 + Math.sin(t * 3.7 + k * 5.1) * 0.2,
  between = (a, b) => a + Math.random() * (b - a);
// Like go(), but with weight: it starts softly, and stops softly. x: the thing, v: how fast each part of it is.
function glide(x, v, keys, to, rate, dt) {
  const w = rate * 2.1, e = Math.exp(-w * dt);
  for (const k of keys) {
    const d = x[k] - (to[k] ?? 0), q = ((v[k] ?? 0) + w * d) * dt;
    x[k] = (to[k] ?? 0) + (d + q) * e;
    v[k] = ((v[k] ?? 0) - w * q) * e;
  }
}
const XYZ = ['x', 'y', 'z'];
// Everybody sits in another way. pace: how fast head and hands go, blink: how long the eyes stay shut, sway: how much
// they move about on the chair, tap: how often the fingers drum, tilt: how much the head hangs to one side, clip: the recording.
// neck: how much of a turn the head does alone, the rest comes from the shoulders. wide: a big head, the fist goes past it.
const MANNERS = {
  zizi: { pace: 1.1, blink: 1.3, sway: 1.15, tap: 1.3, tilt: 0.12, clip: 'talk2', neck: 0.9, wide: 0.06 },
  pig: { pace: 0.8, blink: 1.7, sway: 1.35, tap: 1.6, tilt: 0.05, clip: 'sit', neck: 0.74, wide: 0.09 },
  rocks: { pace: 1.2, blink: 0.9, sway: 1.1, tap: 1, tilt: 0.1, clip: 'talk', neck: 0.9, wide: 0.04 },
  osta: { pace: 0.74, blink: 1.6, sway: 0.85, tap: 1.4, tilt: 0.03, clip: 'sit', neck: 0.72, wide: 0.1 },
  hoda: { pace: 1, blink: 2, sway: 0.75, tap: 0.8, tilt: 0.09, clip: 'listen', neck: 0.9, wide: 0.07 },
  horns: { pace: 0.68, blink: 1.9, sway: 0.8, tap: 0.4, tilt: 0.03, clip: 'listen', neck: 0.72, wide: 0.1 },
  semsem: { pace: 0.9, blink: 2.3, sway: 1.5, tap: 0.6, tilt: 0.07, clip: 'talk2', neck: 0.95, wide: 0.05 },
  meallem: { pace: 0.85, blink: 1.2, sway: 0.8, tap: 0.8, tilt: 0.03, clip: 'talk' },
  khaleeji: { pace: 1, blink: 1, sway: 0.9, tap: 1, tilt: 0.04, clip: 'talk2' },
  camel: { pace: 0.78, blink: 2.1, sway: 0.9, tap: 0.7, tilt: 0.1, clip: 'listen', neck: 1, wide: 0.06 },
  sheep: { pace: 1.25, blink: 0.8, sway: 1.2, tap: 1.7, tilt: 0.06, clip: 'talk', neck: 0.8, wide: 0.08 },
  dhab: { pace: 0.7, blink: 2.4, sway: 0.7, tap: 0.6, tilt: 0.05, clip: 'sit', neck: 0.7, wide: 0.1 },
  falcon: { pace: 1.3, blink: 1.5, sway: 0.6, tap: 1, tilt: 0.12, clip: 'talk2', neck: 0.85, wide: 0.08 },
};

// How a face stands. f: the face, p: head and chest.
export const MOODS = {
  calm: { f: { browsDown: 0.15 } },
  think: { f: { browsDown: 0.5, squint: 0.35, pucker: 0.35 }, p: { pitch: 0.05 } },
  smug: { f: { smile: 0.85, squint: 0.5, browsUp: 0.35, earL: 0.5 }, p: { lean: -0.05, pitch: -0.07 } },
  laugh: { f: { smile: 1.25, open: 0.55, squint: 0.7, browsUp: 0.55 }, p: { pitch: -0.2, lean: -0.1 }, shake: 1 },
  nervous: { f: { earL: 0.7, smile: 0.35, worry: 0.9, wide: 0.35, browsUp: 0.3 }, p: { shrug: 0.1, lean: 0.03 }, wet: 1, nervous: 1 },
  shout: { f: { earsBack: 1, browsDown: 1.3, sneer: 0.9, flare: 1.3, open: 0.95, teeth: 0.5 }, p: { lean: 0.2, pitch: -0.05 }, flush: 1 },
  angry: { f: { earsBack: 1, browsDown: 1.35, sneer: 1.1, flare: 1.3, squint: 0.45, sad: 0.6 }, p: { lean: 0.12, pitch: 0.06 }, flush: 1 },
  shock: { f: { wide: 1.6, browsUp: 1.4, open: 0.75, earsBack: 0.4 }, p: { lean: -0.14, pitch: -0.05, shrug: 0.12 } },
  scared: { f: { earsBack: 0.8, wide: 1.4, worry: 1.3, teeth: 1.2, browsUp: 0.7 }, p: { lean: -0.05, shrug: 0.2, pitch: -0.02 }, wet: 1, tremble: 1 },
  brace: { f: { earsBack: 1, blinkL: 1, blinkR: 1, teeth: 1.3, worry: 1, squint: 1 }, p: { lean: -0.03, shrug: 0.26, roll: 0.1 }, wet: 1, tremble: 1.4 },
  relief: { f: { smile: 0.9, worry: 0.7, open: 0.4, blinkL: 0.5, blinkR: 0.5, browsUp: 0.6 }, p: { lean: 0.1, pitch: 0.2, shrug: -0.03 }, wet: 1 },
  sad: { f: { sad: 1.2, worry: 1, browsUp: 0.3 }, p: { pitch: 0.18, lean: 0.06, shrug: -0.04 } },
  dead: { f: {} },
};
// What the hands do, in the axes of the person: x to their left, y up, z to the table. The table is
// 0.78 high and its middle is at z 0.84. at: the wrist, finger: where the knuckles point, back: the back of the hand.
const OWN = [-0.7, -0.65, -0.6, -0.55];
const FAN = { at: V(0.135, 0.99, 0.43), finger: V(-0.62, 0.66, 0.42), back: V(0.28, -0.28, 0.92), curl: [-0.2, -0.16, -0.12, -0.06], thumb: 0.75, pole: V(0.9, -0.9, -0.1) },
  POSES = {
    play: { at: V(-0.05, 0.865, 0.6), finger: V(0.12, -0.22, 0.97), back: V(-0.1, 0.97, 0.2), curl: [0.2, 0.25, 0.3, 0.35], thumb: 0.3, rate: 15 },
    ready: { at: V(-0.12, 0.9, 0.46), finger: V(0.5, 0.05, 0.86), back: V(-0.45, 0.88, 0.1), curl: [0.25, 0.4, 0.5, 0.55], thumb: 0.3, rate: 9 },
    fist: { at: V(-0.17, 1.13, 0.4), finger: V(0.1, 0.45, 0.88), back: V(-0.5, 0.8, -0.35), curl: [0.95, 0.95, 0.95, 0.95], thumb: 0.8, rate: 20 },
    slam: { at: V(-0.15, 0.85, 0.44), finger: V(0.2, -0.05, 0.97), back: V(-0.2, 0.97, 0.1), curl: [0.95, 0.95, 0.95, 0.95], thumb: 0.8, rate: 38 },
    grab: { at: V(-0.31, 0.86, 0.4), finger: V(0.05, -0.35, 0.93), back: V(-0.3, 0.9, 0.3), curl: [0.3, 0.4, 0.4, 0.4], thumb: 0.2, rate: 16 },
    face: { at: V(-0.1, 1.08, 0.36), finger: V(0.35, 0.9, 0.1), back: V(-0.1, -0.1, 0.98), curl: [0.15, 0.15, 0.15, 0.2], thumb: 0.1, rate: 10 },
    fallen: { at: V(-0.33, 0.845, 0.5), finger: V(-0.25, -0.1, 0.95), back: V(-0.1, 0.98, 0.1), curl: [0.3, 0.35, 0.35, 0.4], thumb: 0.2, rate: 9 },
  };
const GRIP = { curl: [0.5, 0.78, 0.8, 0.82], thumb: 0.75 }, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

export class Actor {
  constructor(data) {
    this.man = new Person(data);
    this.data = data;
    this.far = data.head.table[0];
    this.group = this.man.group;
    this.headAt = this.man.at[this.man.k.head].clone();
    // how far the temple is from the middle of the head: everybody has another head
    const e = data.head.eyes.at[0];
    this.temple = data.head.temple ? V(...data.head.temple) : V(-(Math.abs(e[0]) + 0.052), e[1] + 0.012, e[2] - 0.075);
    // and another hand: a big one holds the gun and the cards further out
    const k = this.man.k, reach = this.man.at[k.hand_r].distanceTo(this.man.at[k.middle_01_r]) / 0.118;
    this.palm = reach > 1.12 ? reach : 1;
    this.own = false;
    this.cur = { lean: 0, twist: 0, side: 0, shrug: 0, yaw: 0, pitch: 0, roll: 0 };
    this.manner = MANNERS[data.name] ?? MANNERS.khaleeji;
    this.vel = {};
    this.faceVel = {};
    this.s = { blink: 2, look: 0, gx: 0, gy: 0, tx: 0, ty: 0, shift: 3, sit: { lean: 0, twist: 0, side: 0, roll: 0 }, drum: 4, drumming: 9 };
    this.seed = Math.random() * 60;
    this.hand = { l: this.#still('l'), r: this.#still('r') };
    this.gun = new Gun();
    this.gunIn = 0; // 0 on the table, 1 in the hand
    this.gunAt = new THREE.Matrix4();
    this.group.add(this.gun.group);
    this.fan = new THREE.Group();
    this.group.add(this.fan);
    this.cards = [];
    this.held = 0;
    this.reset();
  }
  #still(s) {
    const a = this.man.arms[s];
    return { at: a.rest.at.clone(), finger: a.rest.finger.clone(), back: a.rest.back.clone(), curl: [0, 0, 0, 0], thumb: 0, pole: a.pole.clone(), v: { at: V(), finger: V(), back: V() } };
  }
  reset() {
    ((this.mood = 'calm'), (this.since = 0), (this.until = 0), (this.then = 'calm'));
    ((this.right = 'rest'), (this.rightUntil = 0), (this.aim = null), (this.rightNext = null), (this.talk = 0), (this.watch = null), (this.eyes = null), (this.eyesAt = -9));
    ((this.dead = false), (this.fate = null), (this.jolt = 0), (this.nod = 0));
    this.head1(1);
    for (const k of ['gore', 'wound', 'spray']) this.man.look[k].value = 0;
    this.gun.cock = this.gun.squeeze = 0;
    this.group.visible = true;
    this.hat(true);
  }
  // A mood for some seconds, and then another one.
  feel(mood, seconds = 0, then = 'calm') {
    if (this.dead && mood !== 'dead') return;
    if (this.mood !== mood) this.since = 0;
    Object.assign(this, { mood, until: seconds, then });
  }
  // The right hand does something for some seconds. aim: a point in the room to point at.
  do(what, seconds = 0, aim = null) {
    if (this.dead && what !== 'fallen') return;
    Object.assign(this, { right: what, rightUntil: seconds, rightNext: null, aim });
  }
  // fate: null for the funny way without blood, 'burst': the head goes, 'hole': it stays.
  die(quick = false, fate = null) {
    ((this.fate = fate), (this.dead = true), (this.mood = 'dead'), (this.since = quick ? 9 : 0), (this.until = 0));
    this.do('fallen');
    if (fate !== 'burst') this.hat(false);
    this.gun.cock = this.gun.squeeze = 0;
    if (quick) this.snap();
  }
  // Goes to the end of every movement at once.
  snap() {
    for (let i = 0; i < 40; i++) this.tick(0.05, 0);
  }
  // How big the head is: it swells for a moment, and then it is gone. All of it hangs on one bone.
  head1(k) {
    this.man.bones[this.man.k.head].scale.setScalar(k);
    const gone = k < 0.01;
    if (this.stump) this.stump.visible = gone && !this.own;
    if (this.man.mesh.hair) this.man.mesh.hair.visible = !gone && !this.own;
    if (gone) this.hat(false);
  }
  hat(on) {
    if (this.man.mesh.hat) this.man.mesh.hat.visible = on && !this.own;
  }
  // I am this person: no head in front of my own eyes.
  mine(yes) {
    if (this.own === yes) return;
    this.own = yes;
    this.man.bones[this.man.k.neck_01].scale.setScalar(yes ? 0.001 : 1);
    for (const g of ['hair', 'hat']) if (this.man.mesh[g]) this.man.mesh[g].visible = !yes;
  }
  // The cards in the left hand: a number for the others, the faces for me.
  hold(count, faces = null) {
    while (this.cards.length < count) { const c = new Card(); this.cards.push(c); this.fan.add(c); c.userData = { lift: 0, want: 0, x: 0, fresh: 1 }; }
    this.cards.forEach((c, i) => { c.visible = i < count; if (i < count) (c.show(faces?.[i] ?? BACK), c.light(!!faces)); else c.mark(''); });
    this.held = count;
  }
  // where the middle of my card number i is in the room
  head(v = V()) {
    return this.man.bones[this.man.k.head].getWorldPosition(v);
  }
  // How big the cards in this hand are: in mine I have to read them.
  get size() {
    return this.own ? this.big ?? 1.3 : 1.2;
  }
  local(p) {
    return this.group.worldToLocal(p.clone());
  }

  tick(dt, time) {
    const { man, cur, s } = this, t = time + this.seed, h = this.hand;
    this.since += dt;
    if (this.aside > 0) this.aside -= dt; // my hand makes room for the open cards
    this.low = go(this.low ?? 0, this.aside > 0 || this.right === 'gun' ? 0.12 : this.sink ?? 0, 9, dt); // and it sinks while others play
    if (this.until && (this.until -= dt) <= 0) ((this.until = 0), (this.mood = this.then), (this.since = 0));
    if (this.rightUntil && (this.rightUntil -= dt) <= 0) ((this.rightUntil = this.rightNext === 'slam' ? 0.35 : 0), (this.right = this.rightNext ?? 'rest'), (this.rightNext = null), (this.aim = null));
    const m = MOODS[this.mood], dead = this.dead, want = { lean: 0, twist: 0, side: 0, shrug: 0, yaw: 0, pitch: 0, roll: 0, ...m.p };
    const own = this.manner;
    if (m.shake) live(want, 'laugh', t, 0.75);
    else if (!dead) live(want, m.nervous ? 'listen' : own.clip, t * (m.nervous ? 1.25 : 0.75 * own.pace), m.nervous ? 0.8 : 0.6);
    // now and then they sit down differently: the weight goes to the other side, the head hangs a little
    if (!dead) {
      if ((s.shift -= dt) < 0) ((s.shift = between(5, 12) / own.sway), (s.sit = { lean: between(-0.05, 0.06) * own.sway, twist: between(-0.06, 0.06) * own.sway, side: between(-0.05, 0.05) * own.sway, roll: between(-1, 1) * own.tilt }));
      for (const k in s.sit) want[k] += s.sit[k];
    }
    if (m.tremble) ((want.yaw += 0.02 * m.tremble * Math.sin(t * 41)), (want.shrug += 0.012 * m.tremble * Math.sin(t * 47)));
    // Where the head looks: as this person's own device says, or at what happens on the table.
    let gx = 0, gy = 0;
    if (this.eyes && time - this.eyesAt < 6) ((want.yaw += this.eyes[0]), (want.pitch += this.eyes[1] * 0.7));
    else if (this.watch && !dead) {
      const p = this.local(this.watch).sub(this.headAt), yaw = clamp(Math.atan2(p.x, Math.max(0.05, p.z)), -1.15, 1.15), pitch = clamp(-Math.atan2(p.y - 0.05, Math.hypot(p.x, p.z)), -0.3, 0.6);
      ((want.yaw += yaw * 0.78), (want.pitch += pitch * 0.6));
    }
    // The eyes are there first and stay there, the head follows.
    if (this.eyes && time - this.eyesAt < 6) ((gx = this.eyes[0] - cur.yaw), (gy = this.eyes[1] * 0.7 - cur.pitch));
    else if (this.watch && !dead) {
      const h_ = headOf(man), d = this.local(this.watch).sub(h_.at).add(V(0, -0.05, 0)).applyQuaternion(h_.turn.clone().invert());
      ((gx = Math.atan2(d.x, Math.max(0.05, d.z))), (gy = -Math.atan2(d.y, Math.max(0.05, Math.hypot(d.x, d.z)))));
    }
    if (Math.abs(gx - (s.was ?? 0)) > 0.42 && s.blink > 0.4) s.blink = 0.26 * own.blink; // whoever turns to somebody else blinks
    s.was = gx;
    if (this.nod > 0) ((this.nod -= dt), (want.pitch += 0.16 * Math.sin(this.nod * 13)));
    if (this.jolt > 0) ((this.jolt -= dt * 3.2), (want.lean += 0.1 * this.jolt));
    if (this.right === 'gun' || this.right === 'fire') ((want.roll += 0.07), (want.yaw *= 0.45), (want.pitch *= 0.5));
    if (dead && this.fate) {
      // The shot throws the body to the other side, then it falls on the table.
      const l = man.look, hit = Math.max(0, 1 - this.since / 0.42), fall = clamp((this.since - 0.3) / 0.42), burst = this.fate === 'burst';
      Object.assign(want, { lean: 0.86 * fall * fall - 0.16 * hit, pitch: 0.1 * fall, yaw: 0.3 * fall, roll: burst ? 0.35 * fall : 0.95 * fall - 0.75 * hit, shrug: 0.1, twist: -0.22 * hit, side: -0.26 * hit + 0.05 * fall });
      if (burst) this.head1(this.since < 0.05 ? 1 + 5.5 * this.since : 0.001);
      ((l.gore.value = clamp((this.since - 0.03) / 1.6) ** 0.5 * (burst ? 1 : 0.55)), (l.wound.value = burst ? 0 : clamp(this.since / 1.4) ** 0.6));
    } else if (dead) {
      const fall = clamp((this.since - 0.45) / 0.4);
      Object.assign(want, { lean: 0.78 * fall * fall - 0.12 * (1 - fall), pitch: -0.25 * (1 - fall) + 0.1 * fall, yaw: 0.3 * fall, roll: 0.95 * fall, shrug: 0.1, twist: 0, side: 0.05 * fall });
    }
    const alone = own.neck ?? 1;
    want.twist += want.yaw * (0.22 + 0.6 * (1 - alone));
    want.yaw *= alone;
    glide(cur, this.vel, ['yaw', 'pitch', 'roll'], want, dead ? 14 : (m.tremble || m.flush ? 9 : 6.2) * own.pace, dt);
    glide(cur, this.vel, ['lean', 'twist', 'side', 'shrug'], want, dead ? 14 : m.tremble || m.flush || this.jolt > 0 ? 12 : 4.6 * own.pace, dt);
    Object.assign(man.pose, cur);
    // in goes the air faster than out
    s.air = (s.air ?? this.seed) + dt * (dead ? 1.1 : m.nervous || m.tremble ? 4.2 : m.shake ? 3 : 1.65);
    const air = Math.sin(s.air + 0.55 * Math.sin(s.air));
    man.pose.breath = (dead ? 0.02 : 0.016) * air;
    if (!dead) man.pose.shrug += 0.012 * air;
    this.#face(m, dead, t, dt, gx, gy);
    this.#arms(m, dead, t, dt);
    man.apply();
    this.#things(dt, t);
  }
  #face(m, dead, t, dt, gx, gy) {
    const { man, s } = this, f = man.face, w = { ...m.f };
    if (this.own) return;
    if ((s.look -= dt) < 0) {
      const n = m.nervous;
      const away = Math.random() < (n ? 0.75 : 0.2);
      s.look = n ? between(0.25, 0.95) : away ? between(0.5, 1.4) : between(0.35, 2.2);
      // away to somewhere else, or from one eye of the other to the other eye and the mouth
      ((s.tx = away ? between(-0.35, 0.35) : between(-0.045, 0.045)), (s.ty = away ? between(-0.12, 0.22) : between(-0.03, 0.05)));
    }
    ((s.gx = go(s.gx, clamp(gx + s.tx, -0.5, 0.5), 34, dt)), (s.gy = go(s.gy, clamp(gy + s.ty, -0.3, 0.38), 34, dt)));
    ((man.gaze.x = dead ? 0 : s.gx), (man.gaze.y = dead ? -0.1 : s.gy));
    if (dead) Object.assign(w, this.since < 0.5 ? { wide: 1.5, browsUp: 1.3, pucker: 0.9, open: 0.25 } : { blinkL: 1, blinkR: 0.75, open: 0.35 + 0.12 * Math.sin(t * 1.1), worry: 0.6 });
    else if (this.mood === 'calm') ((w.browsUp = Math.max(0, noise(t * 0.35, 20)) * 0.7), (w.smile = Math.max(0, noise(t * 0.22, 31)) * 0.45));
    if ('earL' in f && !dead) for (const [k, z] of [['earL', 3], ['earR', 8]]) w[k] = (w[k] ?? 0) + Math.max(0, noise(t * 1.1, z) - 0.45) * 2;
    if (m.shake) w.open += 0.3 * Math.max(0, Math.sin(t * 17));
    if (m.nervous) w.pucker = Math.max(0, Math.sin(t * 1.4) - 0.85) * 5;
    if (this.talk > 0) ((this.talk -= dt), (w.open = (w.open ?? 0) + 0.62 * Math.max(0, 0.6 * Math.sin(t * 25) + 0.5 * Math.sin(t * 15.7 + 1))), (w.pucker = (w.pucker ?? 0) + 0.4 * Math.max(0, Math.sin(t * 11.3))), (w.browsUp = (w.browsUp ?? 0) + 0.3));
    // long ears come after the head
    if ('earL' in f && !dead) ((w.earsBack = (w.earsBack ?? 0) + clamp(Math.abs(this.vel.yaw ?? 0) * 0.16 - 0.05, 0, 0.6)), (w.earL += clamp((this.vel.yaw ?? 0) * 0.2, 0, 0.7)), (w.earR += clamp(-(this.vel.yaw ?? 0) * 0.2, 0, 0.7)));
    const lids = [f.blinkL, f.blinkR];
    glide(f, this.faceVel, Object.keys(f), w, 11, dt);
    for (const [i, k] of ['blinkL', 'blinkR'].entries()) ((this.faceVel[k] = 0), (f[k] = go(lids[i], w[k] ?? 0, 40, dt)));
    // A blink: quickly shut, shut for a moment, and slowly open again.
    const long = 0.24 * this.manner.blink;
    if ((s.blink -= dt) < 0) s.blink = Math.random() < 0.14 ? long + 0.05 : m.nervous ? between(0.4, 1.4) + long : between(1.6, 5) + long;
    if (!dead && s.blink < long) {
      const x = 1 - s.blink / long, b = x < 0.26 ? x / 0.26 : x < 0.45 ? 1 : 1 - (x - 0.45) / 0.55, soft = b * b * (3 - 2 * b);
      ((f.blinkL = Math.max(f.blinkL, soft)), (f.blinkR = Math.max(f.blinkR, soft)));
    }
    const l = man.look;
    l.soot.value = dead && this.fate !== 'burst' ? go(l.soot.value, 1, 30, dt) : 0;
    l.wet.value = go(l.wet.value, m.wet ?? 0, 2, dt);
    l.flush.value = go(l.flush.value, m.flush ?? 0.15, 2, dt);
  }
  #arms(m, dead, t, dt) {
    const { man, hand: h, s, manner: own } = this;
    // the fingers of a hand that waits drum on the table, the little one first
    if ((s.drum -= dt) < 0) ((s.drum = between(4, 11) / own.tap), (s.drumming = 0), (s.drums = between(0.75, 2.2)));
    s.drumming += dt;
    const drum = (j) => { const x = (s.drumming * 3.1 - (3 - j) * 0.13) % 1; return s.drumming < (s.drums ?? 0) && x > 0 && x < 0.42 ? Math.sin((x / 0.42) * Math.PI) : 0; };
    for (const side of ['l', 'r']) {
      const a = man.arms[side], c = h[side], rest = a.rest, sg = a.sg, wave = noise(t * 0.5, sg * 3), tap = m.nervous && !this.held ? Math.max(0, Math.sin(t * 13)) : 0;
      let want = { at: rest.at.clone().add(V(0.006 * wave, 0.002, 0.008 * noise(t * 0.4, sg * 8))), finger: rest.finger, back: rest.back, curl: [0, 1, 2, 3].map((j) => 0.05 * noise(t * 0.6, j + sg) + (j === 0 ? -0.35 * tap : 0) - (sg < 0 && !dead && !m.nervous && !m.tremble ? 0.34 * drum(j) : 0)), thumb: 0, rate: 10, pole: V(0.9 * sg, -0.75, -0.35) };
      if (m.shake && sg < 0 && this.right === 'rest') want.at.y += 0.07 * Math.max(0, Math.sin(t * 8.5));
      if (!dead && this.right === 'rest') want.at.add(V(-0.12 * s.sit.side, 0, 0.12 * s.sit.lean)); // the arms go along when somebody shifts
      if (side === 'l' && this.held && !dead) {
        want = { ...FAN, at: FAN.at.clone().add(V(0.004 * wave, 0.004 * noise(t * 0.5, 5), 0)), rate: 11 };
        if (this.own) this.#mineAt(want); // I have to see my cards: only the thumb is in front of them
        if (m.shake) want.at.y += 0.012 * Math.sin(t * 17);
      } else if (side === 'l' && dead) want = { ...POSES.fallen, at: V(0.3, 0.845, 0.56), finger: V(0.2, -0.1, 0.95), back: V(0.1, 0.98, 0.1) };
      else if (side === 'r' && this.right !== 'rest') want = this.#right(t);
      const k = want.rate ?? 12;
      for (const v of ['at', 'finger', 'back']) glide(c[v], c.v[v], XYZ, want[v], k, dt);
      c.curl = c.curl.map((x, j) => go(x, want.curl[j], k, dt));
      c.thumb = go(c.thumb, want.thumb, k, dt);
      if (want.pole) c.pole.lerp(want.pole, 1 - Math.exp(-8 * dt));
      a.at.copy(c.at);
      a.finger.copy(c.finger).normalize();
      a.back.copy(c.back).normalize();
      a.pole.copy(c.pole).normalize();
      ((a.curl = c.curl), (a.thumb = c.thumb));
    }
  }
  // My own hand: a little higher, and it turns with my eyes.
  #mineAt(want) {
    want.curl = OWN; // I have to see my cards: only the thumb is in front of them
    want.at.add(V(-0.02 - (this.narrow ?? 0), 0.032 + (this.high ?? 0) - (this.low ?? 0), -0.07));
    const y = this.follow ?? 0;
    if (Math.abs(y) < 0.002) return;
    for (const k of ['at', 'finger', 'back', 'pole']) want[k] = want[k].clone().applyAxisAngle(Y, y);
    want.rate = 30;
  }
  // The gun at the temple: the muzzle a finger's breadth from the head, wherever the head is just now.
  #right(t) {
    const base = V(-0.9, -0.75, -0.35);
    if (this.right === 'gun' || this.right === 'fire') {
      const shake = (MOODS[this.mood].tremble ?? 0) * 0.003, kick = this.right === 'fire' ? clamp(1 - this.since * 5) : 0;
      let muzzle, dir;
      if (this.own) ((muzzle = (this.near ?? V(-0.15, 1.27, 0.17)).clone()), (dir = V(0.62, 0.18, -0.76)));
      else {
        const q = headOf(this.man);
        muzzle = this.temple.clone().sub(this.headAt).applyQuaternion(q.turn).add(q.at);
        dir = V(0.96, 0.16, -0.12);
      }
      dir.normalize();
      const up = Y.clone().addScaledVector(dir, -dir.y).normalize();
      if (kick) dir.addScaledVector(up, 0.7 * kick).normalize();
      const at = muzzle.addScaledVector(dir, -0.2 - 0.05 * kick).addScaledVector(up, -0.067 + 0.05 * kick), back = dir.clone().cross(up);
      at.addScaledVector(dir, -0.082 * this.palm).addScaledVector(back, 0.02).add(V(shake * Math.sin(t * 53), shake * Math.sin(t * 47), shake * Math.sin(t * 59)));
      return { at, finger: dir, back, ...GRIP, curl: [this.gun.squeeze ? 0.68 : 0.42, ...GRIP.curl.slice(1)], rate: this.right === 'fire' ? 34 : 9, pole: this.own ? V(-0.8, -0.9, 0) : V(-0.85, -0.8, 0.1) };
    }
    if (this.right === 'point' && this.aim) {
      const sh = this.man.at[this.man.k.upperarm_r], d = this.local(this.aim).sub(sh).normalize(), at = sh.clone().addScaledVector(d, 0.46).add(V(0.03, (this.own ? 0.1 : 0.07) - (this.own ? 0 : 1.3 * (this.manner.wide ?? 0)), 0));
      return { at, finger: d, back: V(-0.35, 0.94, 0).addScaledVector(d, -d.y * 0.94), curl: [0, 0.92, 0.95, 0.95], thumb: 0.7, rate: 20, pole: V(-0.9, -0.9, 0) };
    }
    const p = POSES[this.right];
    return this.manner.wide && (this.right === 'fist' || this.right === 'face') ? { pole: base, ...p, at: p.at.clone().add(V(-this.manner.wide, -0.05, 0.06)) } : { pole: base, ...p };
  }
  #things(dt, t) {
    const { man, gun, fan } = this, P = man.P, k = man.k;
    // cards in the left hand
    fan.visible = this.held > 0 && !this.dead;
    if (fan.visible) {
      const a = man.arms.l, F = a.finger, B = a.back.clone().addScaledVector(F, -a.back.dot(F)).normalize(), T = F.clone().cross(B), front = B.clone().multiplyScalar(-1);
      // the fan stands across the fingers: its front looks at the owner, its top along the fingers and the thumb
      const up = F.clone().multiplyScalar(0.55).addScaledVector(T, 0.62).addScaledVector(front, 0.02);
      up.addScaledVector(front, -up.dot(front)).normalize();
      const lean = this.own ? 0.2 : 0.12, f2 = front.clone().multiplyScalar(Math.cos(lean)).addScaledVector(up, Math.sin(lean)), u2 = up.clone().multiplyScalar(Math.cos(lean)).addScaledVector(front, -Math.sin(lean)), side = u2.clone().cross(f2);
      fan.matrixAutoUpdate = false;
      fan.matrix.makeBasis(side, u2, f2).setPosition(P[k.hand_l].clone().addScaledVector(F, (this.own ? 0.118 : 0.088) * this.palm + 0.15 * (this.palm - 1)).addScaledVector(front, (this.own ? 0.031 : 0.032) * this.palm).addScaledVector(T, 0.012));
      fan.matrix.scale(new THREE.Vector3().setScalar(this.size));
      fan.matrixWorldNeedsUpdate = true;
      const n = this.held, step = this.own ? 0.185 : 0.16, R = 0.2;
      this.cards.forEach((c, i) => {
        if (i >= n) return;
        const u = c.userData;
        u.lift = go(u.lift, u.want, u.want > 0.032 ? 40 : 18, dt);
        u.x = u.fresh ? ((u.fresh = 0), i - (n - 1) / 2) : go(u.x, i - (n - 1) / 2, 12, dt);
        const g = -u.x * step, r = R + u.lift;
        c.position.set(-Math.sin(g) * r, Math.cos(g) * r - R + H * 0.5, 0.0026 * i);
        c.rotation.set(0, 0, g);
      });
    } else for (const c of this.cards) c.userData.fresh = 1;
    // the gun: beside the glass, or in the hand
    const inHand = this.right === 'gun' || this.right === 'fire';
    this.gunIn = inHand ? go(this.gunIn, 1, 40, dt) : dt ? go(this.gunIn, 0, this.dead ? 6 : 12, dt) : 0;
    if (inHand && this.gunIn > 0.97) this.gunIn = 1;
    const a = man.arms.r, F = a.finger, B = a.back.clone().addScaledVector(F, -a.back.dot(F)).normalize(), up = B.clone().cross(F),
      q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(F), up, F)), p1 = P[k.hand_r].clone().addScaledVector(F, 0.082 * this.palm).addScaledVector(B, -0.02 * this.palm),
      q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.75, Math.PI / 2, 'YXZ')), p0 = V(-0.36, 0.78 + 0.0195, 0.5);
    gun.group.position.lerpVectors(p0, p1, this.gunIn);
    gun.group.position.y += 0.1 * Math.sin(this.gunIn * Math.PI);
    gun.group.quaternion.slerpQuaternions(q0, q1, this.gunIn);
    gun.tick(dt);
  }
}
// where the head is just now, in the axes of the person
function headOf(man) {
  const i = man.k.head;
  return { at: man.P[i], turn: man.G[i] };
}
export { go, noise, X, Z, W };

// The people at the table. A person is a figure with bones (figures.js) and a list of numbers
// (REST): how far the mouth is open, where the eyes look, how much the body leans. A mood sets
// many of these numbers at once. Everything moves on springs, so every change of mood wobbles.
//
// Inside a person: +z is forward (to the table), +y is up, +x is the person's LEFT.
import { Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion, SkinnedMesh, Vector3 } from './three.js';
import { at, ball, box, clay, melt, pill, ring, tube } from './clay.js';
import { CROWD } from './crowd.js';
import { KIND, flesh } from './flesh.js';
import { bones, chest, dress, places } from './figures.js';

const SEAT = 0.535; // how high the hips are on a chair
// The figures are as tall as real people. Here they are a bit bigger, and all about the same.
const SIZE = { girl: 1.25, boy: 1.15 };

export const REST = {
  lean: 0, sway: 0, turn: 0, up: 0, squash: 1, back: 0,
  pitch: -0.12, yaw: 0, roll: 0, headX: 0, headY: 0, headZ: 0, headS: 1, headW: 1,
  lookX: 0, lookY: 0, eye: 1, pop: 0, lid: 0.16, low: 0, pupil: 1,
  browY: 0, browA: 0, mouthW: 0.5, open: 0, smile: 0.25, tongue: 0, shift: 0,
  red: 0, pale: 0, nose: 1, ears: 0, clown: 0, shades: 0, halo: 0,
};
const KEYS = Object.keys(REST);

// lid 0 open … 1 closed. browA: more than 0 is angry, less is sad.
export const MOODS = {
  calm: {},
  think: { lid: 0.34, browA: 0.25, browY: 0.1, smile: -0.05, mouthW: 0.34, shift: 0.35 },
  smug: { lid: 0.45, browY: 0.35, browA: 0.1, smile: 0.95, mouthW: 0.62, pitch: -0.12 },
  sly: { lid: 0.42, low: 0.3, browA: 0.55, smile: 0.8, mouthW: 0.55 },
  innocent: { lid: 0, eye: 1.12, pupil: 1.25, browY: 0.6, browA: -0.35, smile: 0.3, mouthW: 0.26 },
  suspect: { lid: 0.52, low: 0.35, browA: 0.7, browY: -0.1, smile: -0.35, mouthW: 0.4, headZ: 0.06 },
  shock: { lid: 0, eye: 1.3, pupil: 0.5, pop: 0.25, browY: 1, browA: -0.3, open: 0.62, smile: -0.1, mouthW: 0.42, headY: 0.03 },
  fear: { lid: 0, eye: 1.2, pupil: 0.55, browY: 0.8, browA: -0.9, open: 0.2, smile: -0.75, mouthW: 0.6, pale: 0.55 },
  laugh: { lid: 0.86, low: 0.3, browY: 0.5, browA: -0.1, open: 0.8, smile: 1, mouthW: 0.8, pitch: -0.22, red: 0.12 },
  grin: { lid: 0.3, browY: 0.4, open: 0.3, smile: 1, mouthW: 0.85 },
  cry: { lid: 0.8, browY: 0.45, browA: -1, open: 0.7, smile: -1, mouthW: 0.7, pitch: -0.3, red: 0.25 },
  sad: { lid: 0.46, browY: 0.1, browA: -0.9, smile: -0.85, mouthW: 0.42, pitch: 0.2, pupil: 1.2 },
  sulk: { lid: 0.5, browY: -0.25, browA: 0.75, smile: -0.75, mouthW: 0.34, pitch: 0.12, red: 0.12 },
  angry: { lid: 0.2, low: 0.25, browY: -0.35, browA: 1, open: 0.28, smile: -0.7, mouthW: 0.72, red: 0.6 },
  roar: { lid: 0.1, low: 0.2, browY: -0.35, browA: 1, open: 0.85, smile: -0.2, mouthW: 0.85, red: 0.75, eye: 1.1, pupil: 0.7 },
  dizzy: { lid: 0.35, browA: -0.3, browY: 0.3, open: 0.25, smile: -0.2, mouthW: 0.4, tongue: 0.8 },
  joy: { lid: 0.1, browY: 0.7, open: 0.6, smile: 1, mouthW: 0.8 },
  dead: { lid: 0.62, browA: -0.2, open: 0.1, smile: -0.5, mouthW: 0.36, pale: 0.3, pitch: 0.1 },
};

/* ---- Clothes and faces, ready to wear ---- */

// Glasses, ear rings and headphones: [shape, bone, kind].
function things(l) {
  const p = places(l.who), [ex, ey, ez] = p.eye, out = [], both = (f) => [-1, 1].flatMap(f);
  if (l.glasses) {
    const z = ez + 0.043;
    out.push([melt([
      ...both((s) => [[ring(0.034, 0.0032, 24, 6), l.glasses, at(s * (ex + 0.004), ey - 0.004, z, 0, s * 0.16, 0, 1.06, 0.96, 1)], [box(0.004, 0.006, 0.12), l.glasses, at(s * 0.098, ey + 0.004, z - 0.066, 0, s * 0.12, 0)]]),
      [tube(0.0032, 0.0032, 0.022, 6), l.glasses, at(0, ey, z + 0.005, 0, 0, Math.PI / 2)],
    ]), 'head', KIND.plain]);
  }
  if (l.hoops) out.push([melt(both((s) => [[ring(0.0165, 0.0021, 22, 6), '#f3c65b', at(s * (p.ear[0] - 0.006), p.ear[1] - 0.055, p.ear[2] - 0.012, 0, Math.PI / 2 - s * 0.3, 0)]])), 'head', KIND.plain]);
  if (l.phones) {
    const x = p.ear[0] + 0.008, y = p.ear[1];
    out.push([melt([
      [ring(0.128, 0.009, 34, 7, Math.PI), l.phones, at(0, y + 0.02, -0.005, 0, 0, 0, 1, 1.62, 1.5)],
      ...both((s) => [[tube(0.042, 0.042, 0.026, 18), l.phones, at(s * x, y, 0.008, 0, 0, Math.PI / 2)], [tube(0.036, 0.04, 0.022, 18), '#22242e', at(s * (x - 0.017), y, 0.008, 0, 0, Math.PI / 2)], [ball(0.018, 10, 6), '#fff3d6', at(s * (x + 0.013), y, 0.008, 0, 0, 0, 0.3, 1, 1)]]),
    ]), 'head', KIND.plain]);
  }
  return out;
}
const wardrobe = new Map();
function dressed(look) {
  if (!wardrobe.has(look)) wardrobe.set(look, dress(CROWD[look], things(CROWD[look])));
  return wardrobe.get(look);
}
// Dressing takes a moment, so it happens before the people sit down, one after the other.
export async function prepare(looks, step = () => {}) {
  for (const l of looks)
    if (!wardrobe.has(l)) {
      await new Promise((go) => setTimeout(go, 0));
      (dressed(l), step());
    }
}

// Things that only some jokes need. Their places are the ones of a head that is 0.31 wide.
let shared, paint, basic;
function shapes() {
  return (shared ??= {
    // A nose that can grow. Its end is at z = 0.085, and then it is stretched.
    nose: melt([[tube(0.024, 0.05, 0.085, 14), '#fff', at(0, 0, 0.0425, Math.PI / 2)], [ball(0.0245, 14, 8), '#fff', at(0, 0, 0.085, 0, 0, 0, 1, 1, 0.12)]]),
    ears: melt([-1, 1].flatMap((s) => [[pill(0.075, 0.32, 12, 6), '#8b8078', at(s * 0.2, 0.54, -0.05, 0, 0, -s * 0.42, 1, 1, 0.5)], [pill(0.045, 0.25, 10, 5), '#f0b7ac', at(s * 0.2, 0.535, -0.025, 0, 0, -s * 0.42, 1, 1, 0.5)]])),
    clown: melt([
      [ball(0.085, 18, 12), '#ff2b2b', at(0, -0.075, 0.38)],
      ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => [ball(0.115 - i * 0.006, 12, 9), i % 2 ? '#ff7ac0' : '#ff9a1f', at(s * (0.27 + (i % 3) * 0.05), -0.02 + i * 0.085, -0.04 - (i % 2) * 0.07)])),
      ...[-1, 1].map((s) => [ball(0.045, 12, 8), '#ff8fb0', at(s * 0.17, -0.1, 0.25, 0, 0, 0, 1, 1, 0.4)]),
      [tube(0.0, 0.13, 0.28, 18), '#38b6ff', at(0.08, 0.56, 0, 0, 0, -0.25)],
      [ball(0.05, 10, 8), '#ffe14a', at(0.118, 0.71, 0)],
    ]),
    shades: melt([
      ...[-1, 1].flatMap((s) => [
        [box(0.2, 0.125, 0.03), '#0d0d12', at(s * 0.115, 0.045, 0.345, 0, s * 0.12, 0)],
        [box(0.06, 0.02, 0.032), '#7f8796', at(s * 0.09, 0.08, 0.35, 0, s * 0.12, 0.5)],
        [box(0.02, 0.03, 0.36), '#0d0d12', at(s * 0.245, 0.07, 0.16, 0, s * 0.1, 0)],
      ]),
      [box(0.09, 0.03, 0.03), '#0d0d12', at(0, 0.08, 0.352)],
    ]),
    halo: melt([[ring(0.24, 0.024, 32, 8), '#fff0a0', at(0, 0.72, -0.04, Math.PI / 2 - 0.25)]]),
  });
}

/* ---- Hands ---- */

// How far each finger is bent (index, middle, ring, little finger) at its three joints, how far
// the fingers are apart, and what the thumb does: [across the palm, to the fingers].
const HOLD = [0.55, 0.6, 0.35], FIST = [1.45, 1.6, 0.95];
const HANDS = {
  open: { bend: [[0, 0.06, 0.05], [0, 0.06, 0.05], [0, 0.08, 0.05], [0.02, 0.1, 0.05]], wide: 0.2, thumb: [-0.1, -0.25] },
  flat: { bend: [[0.05, 0.12, 0.1], [0.08, 0.14, 0.1], [0.1, 0.15, 0.1], [0.12, 0.17, 0.1]], wide: 0.05, thumb: [0.15, 0.2] },
  fist: { bend: [FIST, FIST, FIST, FIST], wide: 0, thumb: [0.95, 0.75] },
  point: { bend: [[-0.06, 0.02, 0], FIST, FIST, FIST], wide: 0, thumb: [0.95, 0.7] },
  hold: { bend: [HOLD, HOLD, HOLD, HOLD], wide: 0.02, thumb: [0.75, 0.3] },
};
const FINGERS = ['index', 'middle', 'ring', 'pinky'];

/* ---- One person ---- */

const V = new Vector3(), W = new Vector3(), T = new Vector3(), U = new Vector3(), S = new Vector3(), N = new Vector3(), O = new Vector3(), EL = new Vector3(), D = new Vector3(), PO = new Vector3(), CR = new Vector3(),
  MA = new Matrix4(), MB = new Matrix4(), QA = new Quaternion(), EA = new Euler(),
  UP = new Vector3(0, 1, 0), BACK = new Vector3(0, 0, -1), X1 = new Vector3(1, 0, 0);
const hold = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const EYE = { girl: 0.56, boy: 0.52 };

export class Person {
  constructor(look) {
    const l = (this.look = CROWD[look]), who = l.who, size = (this.size = SIZE[who]), wear = dressed(look), s = shapes(), set = (this.set = bones(who)), b = (this.bone = set.bone);
    paint ??= clay();
    basic ??= new MeshBasicMaterial({ vertexColors: true });
    this.detail = 0; // 0: everything, 1: light. The stage says which
    this.root = new Group(); // stands on the ground at the chair
    this.rig = new Group();
    this.rig.scale.setScalar(size);
    this.root.add(this.rig);
    this.rig.add(b.hips);
    this.material = flesh({ iris: l.iris[0], iris2: l.iris[1], pattern: l.pattern, first: l.top[0], second: l.second, arm: chest(who) });
    this.u = this.material.userData.u;
    // The face moves in another way than the clothes. With one material for both, three.js
    // would look at all its settings again on every frame.
    this.skinMaterial = flesh({ share: this.u });
    this.u.irisSize.value = EYE[who];
    const put = (part, material) => {
      const m = new SkinnedMesh(part.geometry, material);
      m.castShadow = true;
      m.frustumCulled = false;
      // Far away, and for the shadow, a lighter version of the same shape is enough.
      const g = part.geometry, use = (k) => g.setDrawRange(...g.userData.levels[k]);
      m.onBeforeRender = () => use(this.detail);
      m.onBeforeShadow = () => use(2);
      this.rig.add(m);
      m.bind(set.skeleton, new Matrix4());
      return m;
    };
    this.rig.updateMatrixWorld(true);
    this.cloth = put(wear.body, this.material);
    this.skin = put(wear.face, this.skinMaterial);
    this.morph = Object.fromEntries(wear.face.morphs.map((m, i) => [m, i]));

    // The space of the head: 0 is its middle, the face looks to +z, and it is about 0.3 in every
    // direction. The jokes put hats, birds and cards there.
    const p = places(who), k = (p.eye[0] / 0.112) * (who === 'boy' ? 1.08 : 1);
    this.head = new Group();
    this.head.scale.setScalar(k);
    this.head.position.set(0, p.eye[1] - 0.055 * k, p.nose[2] - 0.385 * k).sub(set.at.head);
    b.head.add(this.head);
    // The same for the upper body: wings hang here.
    this.body = new Group();
    this.body.scale.setScalar(1 / size);
    this.body.position.set(0, set.at.hips.y - set.at.ribs.y, 0);
    b.ribs.add(this.body);
    this.noseSkin = clay({ color: l.skin });
    this.nose = new Mesh(s.nose, this.noseSkin);
    this.nose.position.set(0, (p.nose[1] - p.eye[1]) / k + 0.055, 0.31);
    this.head.add(this.nose);
    this.extras = Object.fromEntries(['ears', 'clown', 'shades', 'halo'].map((n) => {
      const m = new Mesh(s[n], n === 'halo' ? basic : paint);
      m.visible = false;
      this.head.add(m);
      return [n, m];
    }));

    // hands[0] is the left one (+x), which holds the cards. hands[1] is the right one.
    this.hands = [1, -1].map((side) => this.#arm(side));
    this.fan = new Group(); // the cards hang here
    this.root.add(this.fan);
    this.now = { ...REST };
    this.speed = Object.fromEntries(KEYS.map((n) => [n, 0]));
    this.mood = 'calm';
    this.pose = {}; // numbers that a scene wants, on top of the mood
    this.base = 'calm'; // the mood it falls back to
    this.gaze = null; // a point in the world
    this.shake = 0; // how much the body shakes: laughing, crying, fear
    this.shakeSpeed = 22;
    this.t = Math.random() * 100;
    this.blink = 1 + Math.random() * 3;
    this.hold = true; // has cards in the left hand
    this.glance = { x: 0, y: 0, left: 1 };
    this.inverse = new Matrix4();
  }
  // The bones of an arm are not a chain: every one gets its own place, so an arm can become as
  // long as a joke needs it.
  #arm(side) {
    const e = side > 0 ? '.L' : '.R', b = this.bone, at0 = this.set.at, get = (n) => at0[n + e],
      free = ['upper', 'fore', 'twist', 'hand'].map((n) => {
        const o = b[n + e];
        this.rig.add(o);
        o.matrixAutoUpdate = false;
        return o;
      });
    // The arm as it was built, and the way back from there.
    const frame = (from, to) => {
      const a = to.clone().sub(from).normalize(), pole = BACK.clone().addScaledVector(a, -a.dot(BACK)).normalize();
      return new Matrix4().makeBasis(a, pole, new Vector3().crossVectors(a, pole)).transpose();
    };
    const f = get('middle1').clone().sub(get('hand')).normalize(), up = UP.clone().addScaledVector(f, -f.dot(UP)).normalize();
    const fingers = FINGERS.map((n, i) => ({ list: [1, 2, 3].map((k) => b[n + k + e]), i })), thumb = [1, 2, 3].map((k) => b['thumb' + k + e]);
    return {
      side, bones: free, fingers, thumb, shape: 'hold',
      clav: b['clav' + e], shoulder: get('upper').clone().sub(get('clav')), fromRibs: get('clav').clone().sub(at0.ribs),
      l1: get('fore').distanceTo(get('upper')), l2: get('hand').distanceTo(get('fore')), lt: get('twist').distanceTo(get('fore')),
      back1: frame(get('upper'), get('fore')), back2: frame(get('fore'), get('hand')), backH: new Matrix4().makeBasis(f, up, new Vector3().crossVectors(f, up)).transpose(),
      palm: get('middle1').clone().sub(get('hand')).multiplyScalar(0.8).addScaledVector(up, -0.022),
      curl: up.clone().cross(f).normalize(), spread: up, across: new Vector3(side, 0, 0),
      bend: HANDS.hold.bend.map((x) => [...x]), wide: 0, tips: [...HANDS.hold.thumb],
      at: new Vector3(side * 0.3, 0.9, 0.4), speed: new Vector3(), want: new Vector3(side * 0.3, 0.9, 0.4), dir: new Vector3(0, 0, 1), wantDir: new Vector3(0, 0, 1), up: new Vector3(0, 1, 0), wantUp: new Vector3(0, 1, 0), roll: 0, size: 1, wantSize: 1, stiff: 150, free: false,
    };
  }

  // Frees the memory of the graphics chip. Clothes and shapes stay for the next time. The
  // materials too: with the last one three.js would throw its program away, and building that
  // again stops the game for half a second.
  dispose() {
    this.set.skeleton.dispose();
  }
  place(x, z, angle) {
    this.root.position.set(x, 0, z);
    this.root.rotation.y = angle;
    this.root.updateMatrixWorld(true);
    this.inverse.copy(this.root.matrixWorld).invert();
  }
  // Where the middle of the face is, in the world.
  face(out = new Vector3()) {
    return out.set(0, 0, 0.3).applyMatrix4(this.head.matrixWorld);
  }
  top(out = new Vector3()) {
    return out.set(0, 0.56, 0).applyMatrix4(this.head.matrixWorld);
  }
  // The middle of the palm.
  hand(i, out = new Vector3()) {
    const h = this.hands[i];
    return out.copy(h.palm).applyMatrix4(h.bones[3].matrix).multiplyScalar(this.size).applyMatrix4(this.root.matrixWorld);
  }
  // Sends a hand somewhere. The point is in the person's own space, or in the world.
  reach(i, x, y, z, { shape, dir, world, stiff = 150, size = 1 } = {}) {
    const h = this.hands[i];
    h.want.set(x, y, z);
    if (world) h.want.applyMatrix4(this.inverse);
    if (dir) h.wantDir.set(...dir).normalize();
    else h.wantDir.set(0, 0, 0);
    if (shape) h.shape = shape;
    h.stiff = stiff;
    h.wantSize = size;
    h.free = true;
  }
  rest(i) {
    this.hands[i].free = false;
    this.hands[i].wantSize = 1;
    this.hands[i].stiff = 110;
  }
  // Back to an ordinary person. Every scene ends with this, whatever happened in it.
  settle(mood = this.base) {
    this.mood = mood;
    this.pose = {};
    this.gaze = null;
    this.shake = 0;
    this.hold = true;
    (this.rest(0), this.rest(1));
    this.act = null;
  }
  kick(key, by) {
    this.speed[key] += by;
  }

  // Moves all the springs a small step.
  update(dt) {
    const { now, speed } = this,
      mood = MOODS[this.mood] ?? {};
    this.t += dt;
    const breath = (this.breath = Math.sin(this.t * 1.9));
    // Eyes and head turn to what the person looks at. Without anything to look at the eyes wander.
    let lookX = 0, lookY = 0;
    if (this.gaze) {
      V.copy(this.gaze).applyMatrix4(this.inverse).sub(W.set(0, 1.36 + now.up, 0.1));
      const far = Math.hypot(V.x, V.z);
      lookX = Math.atan2(V.x, V.z);
      lookY = Math.atan2(V.y, far);
    } else {
      const g = this.glance;
      if ((g.left -= dt) < 0) ((g.left = 0.8 + Math.random() * 2.6), (g.x = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 0.9), (g.y = -Math.random() * 0.35));
      ((lookX = g.x), (lookY = g.y));
    }
    const shake = (this.shaking = this.shake * Math.sin(this.t * this.shakeSpeed));
    for (const k of KEYS) {
      let want = this.pose[k] ?? mood[k] ?? REST[k];
      if (k === 'yaw') want += hold(lookX * 0.75, -1.1, 1.1);
      else if (k === 'pitch') want -= lookY * 0.6;
      else if (k === 'lookX') want += hold(lookX * 0.6, -1, 1);
      else if (k === 'lookY') want += hold(lookY * 0.9, -1, 1);
      else if (k === 'squash') want += breath * 0.006 + shake * 0.02;
      else if (k === 'headY') want += breath * 0.003 + shake * 0.012;
      const stiff = k === 'lookX' || k === 'lookY' ? 420 : k === 'open' ? 340 : k === 'squash' ? 260 : k === 'nose' ? 90 : 170,
        soft = k === 'squash' || k === 'nose' ? 11 : k === 'lookX' || k === 'lookY' ? 34 : k === 'open' ? 26 : 19;
      speed[k] += ((want - now[k]) * stiff - speed[k] * soft) * dt;
      now[k] += speed[k] * dt;
    }
    this.blink -= dt;
    if (this.blink < -0.15) this.blink = 1.6 + Math.random() * 3.6;

    // Without an order the left hand holds the cards and the right one lies on the table.
    for (const h of this.hands) {
      const left = h.side > 0;
      h.wantUp.set(0, 0, 0);
      if (!h.free) {
        if (left && this.hold) (h.want.set(0.13, 0.875 + now.up * 0.5 + breath * 0.005, 0.37 + now.lean * 0.2), h.wantDir.set(-0.42, 0.8, 0.3), h.wantUp.set(0.35, 0.05, 1), (h.shape = 'hold'));
        else if (left) (h.want.set(0.25, 0.83, 0.42), h.wantDir.set(-0.35, -0.12, 1), (h.shape = 'flat'));
        else (h.want.set(-0.26, 0.83 + Math.max(0, now.up), 0.42), h.wantDir.set(0.42, -0.12, 1), (h.shape = 'flat'));
      }
      const d = V.copy(h.want).sub(h.at);
      h.speed.addScaledVector(d, h.stiff * dt).multiplyScalar(Math.max(0, 1 - (h.stiff > 200 ? 24 : 17) * dt));
      h.at.addScaledVector(h.speed, dt);
      h.size += (h.wantSize - h.size) * Math.min(1, dt * 9);
      const shape = HANDS[h.shape] ?? HANDS.open, e = Math.min(1, dt * 16);
      for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) h.bend[f][j] += (shape.bend[f][j] - h.bend[f][j]) * e;
      h.wide += (shape.wide - h.wide) * e;
      for (let j = 0; j < 2; j++) h.tips[j] += (shape.thumb[j] - h.tips[j]) * e;
      h.e = Math.min(1, dt * 14);
      h.turnBy = Math.min(1, (h.turnBy ?? 0) + h.e * (1 - (h.turnBy ?? 0)));
    }
  }

  // Puts the springs into the bones and the face. Once for every picture is enough.
  apply(time) {
    const { now, bone: b, size, shaking: shake = 0 } = this, r = this.set.at;
    const sq = Math.max(0.3, now.squash), thin = 1 / Math.sqrt(sq);
    b.hips.position.set(0, (SEAT + now.up) / size, now.back / size);
    b.hips.scale.set(thin, sq, thin);
    const lean = now.lean + shake * 0.025, sway = now.sway + shake * 0.012;
    b.hips.rotation.set(lean * 0.3, now.turn * 0.2, sway * 0.3);
    b.spine.rotation.set(lean * 0.2 + 0.03, now.turn * 0.2, sway * 0.2);
    b.chest.rotation.set(lean * 0.25 + 0.03, now.turn * 0.3, sway * 0.25);
    b.ribs.rotation.set(lean * 0.25 - 0.02, now.turn * 0.3, sway * 0.25);
    const pitch = now.pitch - now.lean * 0.6 - 0.04, yaw = now.yaw - now.turn * 0.5, roll = now.roll - now.sway * 0.5 + shake * 0.04;
    b.neck.rotation.set(pitch * 0.35, yaw * 0.35, roll * 0.4, 'YXZ');
    b.head.rotation.set(pitch * 0.65, yaw * 0.65, roll * 0.6, 'YXZ');
    O.set(now.headX, now.headY, now.headZ).divideScalar(size);
    b.neck.position.copy(r.neck).sub(r.ribs).addScaledVector(O, 0.35);
    b.head.position.copy(r.head).sub(r.neck).addScaledVector(O, 0.65);
    const hs = Math.max(0.2, now.headS);
    b.head.scale.set((hs * now.headW) / thin, hs / sq, hs / thin);
    for (const e of ['.L', '.R']) {
      b['thigh' + e].rotation.set(-1.5 - lean * 0.3, e === '.L' ? 0.12 : -0.12, 0);
      b['shin' + e].rotation.x = 1.45;
    }

    // The face.
    const f = this.skin.morphTargetInfluences, m = this.morph, put = (k, v) => (f[m[k]] = v),
      closed = this.blink < 0 ? Math.min(1, (0.15 - Math.abs(this.blink + 0.075) * 2) * 12) : 0,
      open = hold(now.open, 0, 2.4), smile = now.smile, wide = hold((now.eye - 1) * 2.6 + now.pop * 0.7, 0, 1.25), narrow = hold((0.42 - now.mouthW) * 2.4);
    put('open', open);
    put('smile', hold(smile, 0, 1.15) * (1 - narrow * 0.4));
    put('frown', hold(-smile * 0.95));
    put('teeth', hold((now.mouthW - 0.58) * 2.6) * (smile < 0 ? 0.9 : 0.25) * (1 - Math.min(1, open) * 0.6));
    put('oo', narrow * (open > 0.15 ? 0.9 : 0.45));
    put('browUp', hold(now.browY, 0, 1.3));
    put('angry', hold(now.browA + Math.max(0, -now.browY) * 0.6, 0, 1.15));
    put('worry', hold(-now.browA, 0, 1.1));
    put('blink', hold(Math.max(closed, (now.lid - 0.16) / 0.84 + hold(-now.lookY * 0.28, 0, 0.25) * (1 - wide))));
    put('wide', wide);
    put('squint', hold(now.low * 1.4 + Math.max(0, smile) * 0.3 * (1 - wide)));
    put('puff', hold(Math.max(this.pose.puff ?? 0, (now.red - 0.75) * 1.5, now.headS > 1.05 ? (now.headS - 1) * 1.2 : 0)));
    const u = this.u, x = hold(now.lookX, -1, 1) * 0.42, y = hold(now.lookY, -1, 1) * 0.36, cross = (this.cross ?? 0) * 0.34;
    u.gazeL.value.set(x - cross, y);
    u.gazeR.value.set(x + cross, y);
    u.pupil.value = 0.44 * hold(now.pupil, 0.25, 1.4);
    u.red.value = hold(now.red * 0.7, 0, 0.85);
    const pale = hold(now.pale);
    u.tint.value.set(1 + pale * 0.1, 1 + pale * 0.28, 1 + pale * 0.42);
    this.nose.visible = now.nose > 1.12;
    this.nose.scale.set(1.1, 1.1, Math.max(0.3, now.nose));
    for (const k in this.extras) {
      const e = this.extras[k], v = now[k];
      e.visible = v > 0.03;
      if (!e.visible) continue;
      if (k === 'shades') ((e.position.y = (1 - v) * 1.6), (e.rotation.z = (1 - v) * 1.5));
      else if (k === 'halo') ((e.position.y = Math.sin(time * 3) * 0.015), e.scale.setScalar(Math.max(0.01, v)));
      else e.scale.setScalar(Math.max(0.01, v));
    }

    // Where the shoulders are now.
    MA.identity();
    for (const n of ['hips', 'spine', 'chest', 'ribs']) (b[n].updateMatrix(), MA.multiply(b[n].matrix));
    for (const h of this.hands) this.#bend(h, MA);
    // The cards stand in the palm of the left hand, a little to the side.
    const h = this.hands[0];
    this.fan.position.copy(h.palm).applyMatrix4(h.bones[3].matrix).multiplyScalar(size);
    this.fan.position.y += 0.02;
    this.fan.quaternion.setFromEuler(EA.set(-0.5 + (this.fanTilt ?? 0), this.fanTurn ?? 0, now.sway * 0.5));
    this.root.updateMatrixWorld(true);
  }

  // Two bones to a point, the elbow down and out. Everything is in the space of the rig.
  #bend(h, ribs) {
    const { size } = this, [upper, fore, twist, hand] = h.bones;
    const goal = T.copy(h.at).divideScalar(size), lift = hold((goal.y * size - 1.12) * 0.9, -0.12, 0.6);
    h.clav.rotation.set(0, 0, h.side * lift);
    const from = N.copy(h.shoulder).applyEuler(h.clav.rotation).add(h.fromRibs).applyMatrix4(ribs);
    D.copy(goal).sub(from);
    const far = Math.max(0.02, D.length()), most = (h.l1 + h.l2) * 0.992, long = Math.max(1, far / most), a = h.l1 * long, c = h.l2 * long, reach = Math.min(far, (a + c) * 0.9995);
    D.divideScalar(far);
    PO.set(h.side * 0.62, -0.72, -0.38);
    PO.addScaledVector(D, -PO.dot(D));
    if (PO.lengthSq() < 0.02) PO.set(h.side, 0, 0).addScaledVector(D, -D.x * h.side);
    PO.normalize();
    const cos = hold((a * a + reach * reach - c * c) / (2 * a * reach), -1, 1), sin = Math.sqrt(1 - cos * cos);
    EL.copy(from).addScaledVector(D, a * cos).addScaledVector(PO, a * sin);
    const fat = 0.85 + hold(h.size, 0.4, 2.4) * 0.15, slim = 1 / Math.max(1, long) ** 0.35;
    // Upper arm.
    U.copy(EL).sub(from).normalize();
    S.copy(PO).addScaledVector(U, -PO.dot(U)).normalize();
    CR.crossVectors(U, S);
    upper.matrix.makeBasis(W.copy(U).multiplyScalar(long), S.multiplyScalar(slim), CR.multiplyScalar(slim)).multiply(h.back1).setPosition(from);
    // Lower arm.
    U.copy(goal).sub(EL).normalize();
    S.copy(PO).addScaledVector(U, -PO.dot(U)).normalize();
    CR.crossVectors(U, S);
    fore.matrix.makeBasis(W.copy(U).multiplyScalar(long), V.copy(S).multiplyScalar(slim), O.copy(CR).multiplyScalar(slim)).multiply(h.back2).setPosition(EL);
    // The hand follows the arm, or points where the scene wants it.
    const e = h.turnBy ?? 1;
    h.turnBy = 0;
    h.dir.lerp(h.wantDir.lengthSq() > 0.01 ? h.wantDir : W.copy(U).addScaledVector(D, 0.4).normalize(), e);
    if (h.dir.lengthSq() < 0.001) h.dir.copy(U);
    h.dir.normalize();
    if (h.wantUp.lengthSq() < 0.01) h.wantUp.set(0, 1 - hold(h.dir.y - 0.35, 0, 1) * 1.2, -hold((h.dir.y - 0.25) * 1.6, 0, 1));
    h.up.lerp(V.copy(h.wantUp).normalize(), e);
    V.copy(h.up).addScaledVector(h.dir, -h.up.dot(h.dir));
    if (V.lengthSq() < 0.001) V.set(0, 0, -1).addScaledVector(h.dir, h.dir.z);
    V.normalize();
    if (h.roll) V.applyAxisAngle(h.dir, h.roll);
    O.crossVectors(h.dir, V);
    const big = Math.max(0.2, h.size);
    hand.matrix.makeBasis(W.copy(h.dir).multiplyScalar(big), MB_Y.copy(V).multiplyScalar(big), O.multiplyScalar(big)).multiply(h.backH).setPosition(goal);
    // The skin of the lower arm turns half of the way with the hand.
    W.copy(BACK).transformDirection(hand.matrix);
    W.addScaledVector(U, -W.dot(U));
    const turn = W.lengthSq() > 0.02 ? Math.atan2(W.dot(CR), W.dot(S)) : 0, half = hold(turn, -2.6, 2.6) * 0.5;
    V.copy(S).multiplyScalar(Math.cos(half)).addScaledVector(CR, Math.sin(half));
    O.crossVectors(U, V);
    twist.matrix.makeBasis(W.copy(U).multiplyScalar(long), V.multiplyScalar(slim * fat), O.multiplyScalar(slim * fat)).multiply(h.back2).setPosition(EL.addScaledVector(U, h.lt * long));
    for (const o of h.bones) o.matrixWorldNeedsUpdate = true;
    // Fingers.
    h.fingers.forEach(({ list, i }) => {
      for (let j = 0; j < 3; j++) list[j].quaternion.setFromAxisAngle(h.curl, h.bend[i][j]);
      if (h.wide > 0.001) list[0].quaternion.premultiply(QA.setFromAxisAngle(h.spread, h.side * (i - 1.4) * -h.wide));
    });
    h.thumb[0].quaternion.setFromAxisAngle(X1, h.tips[0]).premultiply(QA.setFromAxisAngle(h.spread, h.side * h.tips[1]));
    h.thumb[1].quaternion.setFromAxisAngle(h.spread, h.side * Math.max(0, h.tips[1]) * 0.8);
    h.thumb[2].quaternion.copy(h.thumb[1].quaternion);
  }
}
const MB_Y = new Vector3();

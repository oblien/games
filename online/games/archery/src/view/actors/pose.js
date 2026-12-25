// The body of one archer: skeleton, walking, rolling, aiming, and everything silly that happens to him.
// Walking, aiming and the arm solver are the original's (A/src/shared/characters.js), fed with baked clips instead of FBX files.
// Two layers: the legs follow the real movement, the upper body draws and aims. All extra poses are bent on top in code.
//
// Aiming works in the frame F: the body's own frame with x flipped (the rig sits under a mirror), so every rotation in it is a proper one.
// In F +z is where the body faces, the string hand (L) is on +x, the bow hand (R) on -x.
import * as THREE from 'three';
import { ACT, CFG, FLAG } from '../../config.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);
const F = new THREE.Matrix4(), Finv = new THREE.Matrix4(), flipX = new THREE.Matrix4().makeScale(-1, 1, 1), mt = new THREE.Matrix4();
const D = V(), U = V(), K = V(), G = V(), nock = V(), sh = V(), el = V(), wr = V(), tmp = V(), tmp2 = V(), off = V(), grip = V(), pull = V(), pole = V(), restOff = V(), carryGrip = V(), palm = V();
const qa = Q(), qb = Q(), qc = Q(), propQ = Q(), handQ = Q(), carryQ = Q(), bendQ = Q(), bendE = new THREE.Euler();
const AIM = ['Abdomen', 'Torso', 'Neck', 'Head', 'ShoulderR', 'UpperArmR', 'LowerArmR', 'FistR', 'ShoulderL', 'UpperArmL', 'LowerArmL', 'FistL'];
const LOWER = /^(Root|Body|Hips|UpperLeg|LowerLeg|Foot|PoleTarget)/;
// speed: m/s at which a gait is fully on, stride: metres covered by one cycle, so that feet do not slide
const GAITS = { Walk: { speed: 1.5, stride: 1.11 }, Jog: { speed: 3.6, stride: 4.5 }, Run: { speed: 6.2, stride: 4.8125 } }, ORDER = ['Walk', 'Jog', 'Run'];
const ONCE = ['Death', 'Roll', 'Hit'], FADE = { Hit: 0.07, Roll: 0.11, Death: 0.12 }, ROLL_TIME = 0.45, NAMES = ['Idle', 'Walk', 'Jog', 'Run', 'Roll', 'Hit', 'Death'];

/** Critically damped move of o[key] towards a target: a change of pace never shows as a snap. */
function follow(o, key, speed, target, omega, dt) {
  const x = o[key] - target, v = o[speed] || 0, e = Math.exp(-omega * dt), t = (v + omega * x) * dt;
  o[key] = target + (x + t) * e;
  o[speed] = (v - omega * t) * e;
}

/** Everything the bodies share: names, rest pose and clips from rig.bin. */
export function createRig({ head, data }) {
  const names = head.bones.map((b) => b.name), at = Object.fromEntries(names.map((n, i) => [n, i]));
  // The bake measured the tails of the dragons as well: a tail may dip into the ground, it must not lift the whole body by a metre.
  const slim = Object.values(head.heroes).filter((h) => !h.tail);
  for (const h of Object.values(head.heroes)) if (h.tail) for (const k in h.lift) h.lift[k] = h.lift[k].map((v, i) => Math.min(v, Math.max(...slim.map((o) => o.lift[k][i] ?? v)) + 0.02));
  return { ...head, quats: data.quats, places: data.places, names, at, lower: names.slice(0, head.turning).map((n, i) => i).filter((i) => LOWER.test(names[i])), upper: names.slice(0, head.turning).map((n, i) => i).filter((i) => !LOWER.test(names[i])), inverseMatrices: head.inverses.map((m) => new THREE.Matrix4().fromArray(m)) };
}

export class Pose {
  /** @param {ReturnType<typeof createRig>} rig  @param {string} hero  @param {{calm?:boolean}} [o] */
  constructor(rig, hero, { calm = false } = {}) {
    const info = rig.heroes[hero], stand = rig.stand;
    this.rig = rig;
    this.info = info;
    this.motion = calm ? 0.35 : 1;
    this.fit1 = CFG.BODY_H / info.tall; // everybody is exactly as tall as the body that arrows hit
    this.size = info.scale * this.fit1;
    this.root = new THREE.Group(); // feet
    this.body = new THREE.Group(); // turned to where he looks
    this.hips = new THREE.Group(); // the rig is mirrored, and turned into the direction of travel
    this.model = new THREE.Group();
    const size = new THREE.Group(), armature = new THREE.Group();
    this.hips.scale.x = -1;
    this.model.scale.setScalar(this.size);
    size.position.y = stand.y;
    size.scale.setScalar(stand.scale);
    armature.quaternion.fromArray(stand.armature.q);
    armature.scale.setScalar(stand.armature.s);
    this.root.add(this.body);
    this.body.add(this.hips);
    this.hips.add(this.model);
    this.model.add(size);
    size.add(armature);
    const list = info.tail ? rig.bones.length : rig.bones.length - 8;
    this.bones = [];
    for (let i = 0; i < list; i++) {
      const b = rig.bones[i], bone = new THREE.Bone(), own = i >= rig.turning ? info.tail[i - rig.turning] : b;
      bone.name = b.name;
      bone.position.fromArray(own.p);
      bone.quaternion.fromArray(own.q);
      bone.scale.fromArray(own.s ?? [1, 1, 1]);
      this.bones.push(bone);
    }
    this.bones.forEach((b, i) => (rig.bones[i].parent >= 0 ? this.bones[rig.bones[i].parent] : armature).add(b));
    this.skeleton = new THREE.Skeleton(this.bones, info.tail ? [...rig.inverseMatrices.slice(0, rig.turning), ...info.tailInverses.map((m) => new THREE.Matrix4().fromArray(m))] : rig.inverseMatrices.slice(0, rig.turning));
    this.prop = new THREE.Group(); // socket of the bow
    this.prop.position.fromArray(rig.prop.p);
    this.prop.quaternion.fromArray(rig.prop.q);
    this.prop.scale.fromArray(rig.prop.s);
    this.bones[rig.prop.bone].add(this.prop);
    this.b = Object.fromEntries([...AIM, 'Fist1L', 'Body'].map((n) => [n, this.bones[rig.at[n]]]));
    this.tail = info.tail ? this.bones.slice(-8) : null;
    this.tailRest = this.tail?.[0].quaternion.clone();
    this.tailPhase = 0;

    this.gait = { speed: 0, speedV: 0, on: 0, onV: 0, phase: 0.3, yaw: 0, yawV: 0, back: false, idle: 0 };
    this.time = {}; // seconds inside each clip
    this.lo = { w: {}, mix: {}, once: null };
    this.up = { w: {}, mix: {}, once: null };
    for (const n of NAMES) (this.time[n] = 0), (this.lo.w[n] = this.up.w[n] = 0);
    this.loco = { Idle: 1, Walk: 0, Jog: 0, Run: 0 };
    this.rollT = this.hitT = this.shootT = 0;
    this.rollTurn = this.rollYaw = this.rollFacing = 0;
    this.rollBack = this.rollExit = false;
    this.rollHeading = null;
    this.extra = { up: 0, kick: 0, slip: 0, fall: 0, ball: 0, vault: 0, dizzy: 0, teeter: 0, look: 0, tip: 0, cheer: 0, sulk: 0, squash: 0, squashV: 0 };
    this.clock = 0;

    // Aiming, measured against the rest pose
    this.root.updateMatrixWorld(true);
    this.frame();
    const P = (this.P = { restF: {}, rest: {}, base: {}, carry: {}, socket: this.prop.position.clone(), active: V(), w: 0, t: 0, f: 0, rel: -1, power: 0, armed: false, reset: 0, slide: 0, prior: 0, drawing: false });
    for (const n of AIM) (P.restF[n] = this.rotF(this.b[n], Q())), (P.rest[n] = this.b[n].quaternion.clone()), (P.base[n] = Q()), (P.carry[n] = Q());
    P.active.set(0.066, info.female ? -0.077 : -0.046, -0.018).multiply(this.prop.scale).applyQuaternion(this.prop.quaternion).add(P.socket);
    this.headF = V();
  }

  // ---- frame F
  frame() { F.copy(this.body.matrixWorld).multiply(flipX); Finv.copy(F).invert(); }
  rotF(b, q) { return q.setFromRotationMatrix(mt.extractRotation(mt.multiplyMatrices(Finv, b.matrixWorld))); }
  posF(b, v) { return v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Finv); }
  setRotF(b, q) { this.rotF(b.parent, qc).invert(); b.quaternion.copy(qc).multiply(q); b.updateMatrixWorld(true); }
  /** Bend a bone in the frame of the body. */
  bend(name, x, y, z) { const b = this.b[name]; this.setRotF(b, bendQ.setFromEuler(bendE.set(x, y, z)).multiply(this.rotF(b, qb))); }
  point(n, dir) { const r = this.P.restF[n]; tmp2.copy(AY).applyQuaternion(r); this.setRotF(this.b[n], qa.setFromUnitVectors(tmp2, dir).multiply(r)); }
  /** Two-bone arm: wrist to the target, elbow bent towards the pole. */
  arm(side, target, px, py, pz) {
    const up = this.b['UpperArm' + side], low = this.b['LowerArm' + side], fist = this.b['Fist' + side];
    this.posF(up, sh);
    const a = this.posF(low, el).distanceTo(sh), b = this.posF(fist, tmp).distanceTo(el);
    tmp.subVectors(target, sh);
    const d = clamp(tmp.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998);
    tmp.normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    el.set(px, py, pz).addScaledVector(tmp, -el.dot(tmp)).normalize();
    el.multiplyScalar(h).addScaledVector(tmp, x);
    wr.copy(tmp).multiplyScalar(d).sub(el).normalize();
    this.point('UpperArm' + side, tmp.copy(el).normalize());
    this.point('LowerArm' + side, tmp.copy(wr));
  }

  // ---- what happens to him
  roll(heading = null) { this.rollT = ROLL_TIME; this.rollExit = false; this.rollHeading = heading; this.lo.mix.Roll = this.up.mix.Roll = 0; }
  hit() { this.hitT = 0.35; this.time.Hit = 0; this.up.mix.Hit = 0; }
  shoot() { this.shootT = 0.25; }
  /** Stand up again after a defeat. */
  revive() {
    for (const L of [this.lo, this.up]) (L.mix = {}), (L.once = null);
    this.time.Death = 0;
    this.hitT = this.rollT = this.shootT = 0;
    Object.assign(this.P, { w: 0, f: 0, rel: -1, armed: false, drawing: false });
  }

  // ---- clips
  layer(L, once, dt) {
    if (once && once !== L.once && once !== 'Hit') this.time[once] = 0;
    L.once = once;
    let sum = 0;
    for (const k of ONCE) {
      const m = L.mix[k] || 0;
      let t = m;
      if (k === 'Roll' && (once === k || !once)) t = once ? ease((ROLL_TIME - this.rollT) / FADE.Roll) * ease(this.rollT / 0.15) : 0;
      else if (k === once) t = Math.min(1, m + dt / FADE[k]);
      else if (m > 0) t = Math.max(0, m - dt / (once ? FADE[once] : 0.16));
      L.mix[k] = t;
      sum += t;
    }
    const squeeze = sum > 1 ? 1 / sum : 1, rest = Math.max(0, 1 - sum);
    for (const k of NAMES) L.w[k] = k in this.loco ? this.loco[k] * rest : (L.mix[k] || 0) * squeeze;
  }
  /** Shares of idle, walk, jog and run for the speed, and the step cycle they all follow. */
  step(speed, dir, dt, air = 0) {
    const g = this.gait, go = clamp(speed / 0.7, 0, 1);
    follow(g, 'on', 'onV', go, go > g.on ? 30 : 18, dt);
    g.on = clamp(g.on, 0, 1);
    if (g.on < 0.001) g.on = 0;
    if (speed > 0.35) { if (g.on < 0.08) (g.speed = speed), (g.speedV = 0); else follow(g, 'speed', 'speedV', speed, 16, dt); }
    const v = Math.max(0, g.speed), on = g.on, L = this.loco;
    L.Idle = 1 - on;
    L.Walk = L.Jog = L.Run = 0;
    let i = 0;
    while (i < 2 && v > GAITS[ORDER[i + 1]].speed) i++;
    const a = ORDER[i], b = ORDER[i + 1] ?? a, lo = GAITS[a].speed, hi = GAITS[b].speed, t = a === b ? 0 : clamp((v - lo) / (hi - lo), 0, 1);
    L[a] = (1 - t) * on;
    if (b !== a) L[b] = t * on;
    let stride = GAITS[a].stride * (1 - t) + GAITS[b].stride * t;
    if (a === 'Walk' && t === 0) stride *= clamp(0.55 + (0.45 * v) / GAITS.Walk.speed, 0.55, 1.15); // short steps when slow
    let want = 0;
    if (speed > 0.4 && dir !== null) {
      // The clips only run forward: turn the hips into the direction of travel and step backwards when backing up.
      const c = this.P.w > 0.3 ? -0.6 : 0, side = Math.abs(wrap(dir - c)), fwd = clamp(dir, -1.5, 1.5), rev = clamp(dir - Math.sign(dir || 1) * Math.PI, -1.5, 1.5);
      if (side > 1.85) g.back = true;
      else if (side < 1.42) g.back = false;
      else if (Math.abs((g.back ? fwd : rev) - g.yaw) + 0.6 < Math.abs((g.back ? rev : fwd) - g.yaw)) g.back = !g.back;
      want = g.back ? rev : fwd;
    } else if (on < 0.1) g.back = false;
    follow(g, 'yaw', 'yawV', want, 14, dt);
    g.phase = (g.phase + ((g.back ? -1 : 1) * (speed > 0.35 ? 1 : on) * v * dt) / (stride * this.fit1) + 1) % 1;
    if (air > 0.01) { // off the ground the legs keep running, faster than ever
      L.Idle *= 1 - air; L.Walk *= 1 - air; L.Jog *= 1 - air; L.Run = L.Run * (1 - air) + air;
      g.phase = (g.phase + air * dt * 2.6) % 1;
    }
    g.idle += dt;
    this.time.Idle = g.idle % this.rig.clips.Idle.time;
    for (const k of ORDER) this.time[k] = ((g.phase + (this.rig.ground[k]?.lead || 0) + 1) % 1) * this.rig.clips[k].time;
  }
  /** Write the mixed clips into the bones. */
  sample() {
    const { rig, bones, time } = this, { quats, places, clips, turning, moves } = rig, n = turning * 4;
    for (const L of [this.lo, this.up]) {
      const list = L === this.lo ? rig.lower : rig.upper;
      let used = 0;
      for (const k of NAMES) {
        const w = L.w[k];
        if (w < 0.002) continue;
        const c = clips[k], f = clamp(time[k] / c.time, 0, 1) * c.n, i = Math.min(c.n - 1, Math.floor(f)), s = (active[used] ??= { a: 0, f: 0, w: 0 });
        (s.a = c.from + i), (s.f = f - i), (s.w = w);
        used++;
      }
      for (const bone of list) {
        let x = 0, y = 0, z = 0, w = 0;
        for (let u = 0; u < used; u++) {
          const s = active[u], p = s.a * n + bone * 4, q = p + n;
          for (let e = 0; e < 2; e++) {
            const o = e ? q : p;
            let k = s.w * (e ? s.f : 1 - s.f);
            if (x * quats[o] + y * quats[o + 1] + z * quats[o + 2] + w * quats[o + 3] < 0) k = -k;
            (x += quats[o] * k), (y += quats[o + 1] * k), (z += quats[o + 2] * k), (w += quats[o + 3] * k);
          }
        }
        const l = Math.hypot(x, y, z, w) || 1;
        bones[bone].quaternion.set(x / l, y / l, z / l, w / l);
      }
      if (L === this.lo) moves.forEach((bone, m) => {
        let x = 0, y = 0, z = 0;
        for (let u = 0; u < used; u++) {
          const s = active[u], p = (s.a * moves.length + m) * 4, q = p + moves.length * 4, a = s.w * (1 - s.f), b = s.w * s.f;
          (x += places[p] * a + places[q] * b), (y += places[p + 1] * a + places[q + 1] * b), (z += places[p + 2] * a + places[q + 2] * b);
        }
        const k = rig.placeScale / 32767;
        bones[bone].position.set(x * k, y * k, z * k);
      });
    }
  }
  /** Running and rolling lower the body: lift it so that soles and armour stay above the ground. */
  lift() {
    let up = 0;
    for (const k of NAMES) {
      const w = this.lo.w[k];
      if (w < 0.001) continue;
      const c = this.info.lift[k] ?? this.rig.ground[k]?.c;
      if (!c) continue;
      const n = c.length - 1, f = clamp(this.time[k] / this.rig.clips[k].time, 0, 1) * n, i = Math.min(n - 1, Math.floor(f));
      up += w * (c[i] + (c[i + 1] - c[i]) * (f - i));
    }
    return up * this.fit1;
  }
  /** Let the chest follow part of a strafe. Aiming unwinds the full turn, a rolling archer tucks shoulders and hips together. */
  unwind() {
    const rolling = this.lo.once === 'Roll', turn = rolling ? ease((ROLL_TIME - this.rollT) / FADE.Roll) * ease(this.rollT / 0.2) : 0, now = this.body.rotation.y;
    if (rolling) (this.rollYaw += wrap(this.rollFacing - now)), (this.rollFacing = now);
    this.rollTurn = rolling ? turn * this.rollYaw : 0;
    const stride = this.gait.yaw * (1 - turn);
    this.hips.rotation.y = stride + this.rollTurn;
    const follow = 0.38 * this.gait.on * (1 - ease(this.P.w)) * (1 - this.lo.w.Death), undo = stride * (1 - follow);
    if (Math.abs(undo) < 0.002) return;
    this.hips.updateMatrixWorld(true);
    for (const n of ['Abdomen', 'Torso']) {
      const b = this.b[n];
      qa.setFromRotationMatrix(mt.extractRotation(mt.copy(this.hips.matrixWorld).invert().multiply(b.parent.matrixWorld)));
      qb.setFromAxisAngle(AY, undo / 2).premultiply(qc.copy(qa).invert()).multiply(qa);
      b.quaternion.premultiply(qb);
      b.updateMatrixWorld(true);
    }
  }

  /**
   * One frame.
   * @param {number} dt
   * @param {{x:number,y:number,z:number,yaw:number,pitch:number,speed:number,travel:number,draw:number,drawTime:number,act:number,actTime:number,alive:boolean,flags:number,teeter?:boolean,cheer?:number,sulk?:number}} s
   *   travel: direction of the movement as a yaw. draw 0..1. drawTime: seconds this hero needs
   */
  update(dt, s) {
    const X = this.extra, P = this.P, turn = Math.PI / 2 - s.yaw, act = s.alive ? s.act : ACT.RUN, to = (key, target, rate) => (X[key] += (target - X[key]) * (1 - Math.exp(-dt * rate)));
    this.clock += dt;
    this.shootT -= dt; this.rollT -= dt; this.hitT -= dt;
    this.root.position.set(s.x, s.y, s.z);
    this.body.rotation.set(0, turn, 0);
    this.body.position.set(0, 0, 0);
    // Extra poses fade in and out on their own
    to('up', act === ACT.PAD ? 1 : act === ACT.AIR ? 0.55 : act === ACT.FALL ? 1 : 0, 14);
    to('kick', act === ACT.PAD || act === ACT.AIR || act === ACT.FALL || act === ACT.SLIP || act === ACT.BALL ? 1 : 0, 16);
    to('slip', act === ACT.SLIP ? 1 : 0, act === ACT.SLIP ? 20 : 9);
    to('fall', act === ACT.FALL ? 1 : 0, 10);
    to('ball', act === ACT.BALL ? 1 : 0, 18);
    to('vault', act === ACT.VAULT ? 1 : 0, 18);
    to('dizzy', s.alive && s.flags & FLAG.DIZZY ? 1 : 0, 9);
    to('teeter', s.teeter && act === ACT.RUN ? 1 : 0, 8);
    to('look', s.alive ? (s.look ?? 0) : 0, 7);
    to('tip', s.alive && s.flags & FLAG.TIPPING ? 1 : 0, 12);
    to('cheer', s.cheer ?? 0, 7);
    to('sulk', s.sulk ?? 0, 5);
    X.squashV += (-420 * X.squash - 17 * X.squashV) * Math.min(dt, 0.03);
    X.squash = clamp(X.squash + X.squashV * Math.min(dt, 0.03), -0.2, 0.3);

    const full = !s.alive ? 'Death' : this.rollT > 0 ? 'Roll' : null, top = full ?? (this.hitT > 0 ? 'Hit' : null), dir = wrap(Math.PI / 2 - s.travel - turn);
    this.aim(dt, s, !!full || X.up > 0.5 && s.draw <= 0 || X.slip > 0.4 || X.ball > 0.4);
    if (full === 'Roll' && this.lo.once !== 'Roll') {
      const angle = this.rollHeading === null ? dir : wrap(Math.PI / 2 - this.rollHeading - turn);
      this.rollBack = Math.cos(angle) < -0.65;
      this.rollYaw = wrap(angle - (this.rollBack ? Math.PI : 0));
      this.rollFacing = turn;
    }
    if (full === 'Roll' && s.speed > CFG.RUN + 0.6) this.step(0, null, 0);
    else {
      if (full === 'Roll' && !this.rollExit && this.rollT > 0.2 && this.rollT < ROLL_TIME - FADE.Roll) {
        this.rollExit = true;
        this.gait.back = Math.cos(dir) < -0.65;
        this.gait.yaw = this.rollYaw;
        this.gait.yawV = 0;
      }
      this.step(s.alive && act !== ACT.BALL ? s.speed : 0, dir, dt, Math.max(X.kick, X.vault * 0.8));
    }
    if (full === 'Roll') this.time.Roll = (this.rollBack ? 0.87 * (this.rollT / ROLL_TIME) : 0.9 * (1 - this.rollT / ROLL_TIME)) * this.rig.clips.Roll.time;
    this.layer(this.lo, full, dt);
    this.layer(this.up, top, dt);
    if (full === 'Death') this.time.Death = Math.min(this.rig.clips.Death.time, this.time.Death + dt * 1.5);
    this.time.Hit = Math.min(this.rig.clips.Hit.time, this.time.Hit + (dt * this.rig.clips.Hit.time) / 0.35);
    this.sample();
    if (this.tail) this.wag(dt, s.speed);
    const sq = X.squash;
    this.model.scale.set(this.size * (1 + sq * 0.6), this.size * (1 - sq), this.size * (1 + sq * 0.6));
    this.model.position.y = this.lift() * (1 - X.kick);
    this.tumble(s);
    this.unwind();
    this.root.updateMatrixWorld(true);
    this.silly(s);
    this.fit(clamp(s.pitch, -1.3, 1.3));
  }
  wag(dt, speed) {
    const run = Math.min(1, speed / 5), bend = [-0.23, -0.24, -0.22, -0.12, 0.09, 0.26, 0.33, 0.27], curl = this.lo.w.Roll * 0.42, limp = 1 - 0.8 * this.lo.w.Death;
    this.tailPhase += dt * (1.8 + run * 4) * limp;
    this.tail.forEach((b, i) => {
      const a = this.tailPhase - i * 0.56;
      qa.setFromEuler(bendE.set((bend[i] + 0.03 * run + 0.026 * Math.cos(a)) * limp - curl, ((0.055 + 0.04 * run) * Math.sin(a) + 0.024) * limp + (1 - limp) * 0.13, 0));
      if (i) b.quaternion.copy(qa);
      else b.quaternion.copy(this.tailRest).multiply(qa);
    });
  }
  /** Turn the whole body: slipping, falling, vaulting, stuck in a snowball. */
  tumble(s) {
    const X = this.extra, b = this.body, t = this.clock;
    if (X.slip > 0.01) { // feet first, a hop, flat on the back
      const k = clamp(s.actTime / CFG.SLIP_T, 0, 1), over = ease(k / 0.3) * (1 - ease((k - 0.78) / 0.22));
      b.rotation.order = 'YXZ';
      b.rotation.x -= 1.45 * over * X.slip;
      b.position.y += (0.55 * Math.sin(Math.min(1, k / 0.42) * Math.PI) + 0.22 * over) * X.slip;
    }
    if (X.fall > 0.01) { b.rotation.order = 'YXZ'; b.rotation.x += (0.35 + 0.35 * Math.sin(t * 5)) * X.fall; b.rotation.z += 0.3 * Math.sin(t * 6.3) * X.fall; }
    if (X.up > 0.01 && X.fall < 0.5) { b.rotation.order = 'YXZ'; b.rotation.x += 0.16 * Math.sin(t * 7) * X.up * this.motion; b.rotation.z += 0.14 * Math.sin(t * 9) * X.up * this.motion; }
    if (X.vault > 0.01) { const k = clamp(s.actTime / CFG.VAULT_T, 0, 1); b.rotation.order = 'YXZ'; b.rotation.x += 0.62 * Math.sin(k * Math.PI) * X.vault; b.rotation.z -= 0.28 * Math.sin(k * Math.PI) * X.vault; }
    if (X.ball > 0.01) { // head in the middle of the ball, legs outside, once around per second
      const a = t * 8.5;
      b.rotation.order = 'YXZ';
      b.rotation.x += (Math.PI + a) * X.ball;
      b.position.y += (1.6 + 0.35 * Math.cos(a)) * X.ball;
      b.position.x -= Math.sin(b.rotation.y) * 0.35 * Math.sin(a) * X.ball;
    }
    if (X.dizzy > 0.01) { b.rotation.order = 'YXZ'; b.rotation.x += 0.1 * Math.sin(t * 6) * X.dizzy; b.rotation.z += 0.13 * Math.cos(t * 6) * X.dizzy; }
    if (X.teeter > 0.01) { b.rotation.order = 'YXZ'; b.rotation.x += (0.13 + 0.16 * Math.sin(t * 8)) * X.teeter; }
    if (X.cheer > 0.01) b.position.y += Math.abs(Math.sin(t * 5.2)) * 0.16 * X.cheer;
  }
  /** Bends on top of the clips: arms up, looking up, tipping a hat, a champion's jump, a loser's back. */
  silly() {
    const X = this.extra, t = this.clock, wave = X.up + X.teeter * 0.8 + X.slip * 0.7 + X.ball + X.cheer;
    if (wave + X.look + X.tip + X.dizzy + X.sulk < 0.02) return;
    this.frame();
    if (X.sulk > 0.02) { this.bend('Abdomen', 0.22 * X.sulk, 0, 0); this.bend('Torso', 0.3 * X.sulk, 0.06 * Math.sin(t * 1.3), 0); this.bend('Head', 0.42 * X.sulk, 0.16 * Math.sin(t * 1.1) * X.sulk, 0); }
    if (X.dizzy > 0.02) this.bend('Head', 0.3 * Math.sin(t * 7) * X.dizzy, 0, 0.35 * Math.cos(t * 7) * X.dizzy);
    if (X.look > 0.02) { this.bend('Torso', -0.12 * X.look, 0, 0); this.bend('Head', -0.55 * X.look, 0.12 * Math.sin(t * 9) * X.look, 0); }
    const keep = 1 - ease(this.P.w), w = ease(clamp(wave, 0, 1)) * keep;
    if (w > 0.02) for (const side of ['L', 'R']) {
      const m = side === 'L' ? 1 : -1, n = ['UpperArm' + side, 'LowerArm' + side];
      for (const b of n) this.P.carry[b].copy(this.b[b].quaternion);
      this.posF(this.b['UpperArm' + side], pull);
      const fast = X.cheer > 0.5 ? 6 : 13, high = X.teeter > Math.max(X.up, X.cheer) ? 0.12 : 0.44;
      this.arm(side, grip.set(pull.x + m * (0.24 + 0.1 * Math.sin(t * fast + m)), pull.y + high + 0.1 * Math.cos(t * fast + m * 1.4), pull.z + 0.06 + 0.12 * Math.sin(t * fast * 0.9)), m * 0.9, 0.1, -0.5);
      if (w < 0.98) for (const b of n) this.b[b].quaternion.slerp(this.P.carry[b], 1 - w), this.b[b].updateMatrixWorld(true);
    }
    if (X.tip > 0.02 && keep > 0.3) { // the free hand goes to the hat, a small bow
      this.bend('Torso', 0.2 * X.tip, 0, 0);
      this.posF(this.b.Head, pull);
      for (const b of ['UpperArmL', 'LowerArmL']) this.P.carry[b].copy(this.b[b].quaternion);
      this.arm('L', grip.set(pull.x + 0.27, pull.y + 0.3 + 0.12 * X.tip, pull.z + 0.14), 0.9, -0.2, 0.2);
      if (X.tip < 0.98) for (const b of ['UpperArmL', 'LowerArmL']) this.b[b].quaternion.slerp(this.P.carry[b], 1 - X.tip), this.b[b].updateMatrixWorld(true);
    }
  }

  // ---- the shot
  aim(dt, s, busy) {
    const P = this.P, drawing = !busy && s.draw > 0;
    if (drawing) {
      if (!P.drawing) (P.reset = P.rel >= 0 ? P.w : 0), (P.prior = P.slide || 0), (P.t = 0), (P.f = 0); // nock again out of the last follow-through
      P.t += dt;
      P.rel = -1;
      P.armed = true;
      P.power = clamp(s.draw, 0, 1);
      P.f += (ease(P.power) - P.f) * (1 - Math.exp(-28 * dt));
    } else {
      if (!busy && !P.armed && this.shootT > 0) (P.armed = true), (P.w = 1), (P.reset = 0), (P.f = P.power = 0.35); // a tap skips the draw
      if (P.armed && this.shootT > 0) (P.rel = 0), (P.armed = false), (this.shootT = 0);
      else if (P.rel >= 0) P.rel += dt;
      if (P.rel < 0) P.f = Math.max(0, P.f - dt * 5);
    }
    P.drawing = drawing;
    // A shot can be read as a silhouette for a beat before the bow comes down.
    const hold = drawing || (!busy && ((P.rel >= 0 && P.rel < 0.17 + 0.17 * P.power) || (P.armed && P.w > 0.5 && P.f > 0.5)));
    P.w = clamp(P.w + (hold ? dt / Math.min(0.145, s.drawTime * 0.52) : -dt / (busy ? 0.08 : 0.3)), 0, 1);
    if (!P.w) (P.rel = -1), (P.f = 0), (P.armed = false);
  }
  /** The bow hangs on the hand: find the turn of the wrist that puts the bow into this orientation. */
  wrist(orientation) {
    this.rotF(this.b.FistR, qa).invert();
    this.rotF(this.prop, qb);
    handQ.copy(orientation).multiply(qb.premultiply(qa).invert());
    off.subVectors(this.posF(this.prop, tmp), this.posF(this.b.FistR, tmp2)).applyQuaternion(qa).applyQuaternion(handQ);
  }
  /** Keep the bow off the floor while he rolls over it. */
  dodge(weight) {
    const { b, gait, P } = this, roll = this.up.w.Roll, stride = gait.on * Math.min(1, gait.speed / 5), strafe = Math.abs(Math.sin(gait.yaw)) * gait.on, swing = stride * Math.cos(gait.phase * TAU), lift = stride * 0.065 + 0.045 * swing + 0.09 * strafe;
    this.posF(b.UpperArmR, sh);
    carryGrip.set(-0.666 + 0.066 * stride, sh.y - 0.34 + lift, 0.315 + 0.107 * stride + 0.084 * swing + 0.105 * strafe);
    tmp.set(0.8 + 0.13 * stride, 0.465 - 0.26 * stride - 0.05 * swing, -0.4 + 0.11 * stride - 0.24 * strafe).normalize();
    tmp2.set(0.077 - 0.15 * stride, -0.75 - 0.09 * stride, -0.65 + 0.13 * stride - 0.08 * swing + 0.36 * strafe);
    if (roll) {
      carryGrip.lerp(wr.set(sh.x - 0.6, clamp(sh.y, 0.35, 0.95), sh.z + 0.08), roll);
      tmp.lerp(wr.set(0.96, 0.1, -0.22), roll).normalize();
      tmp2.lerp(wr.set(0, -0.08, -1), roll);
    }
    wr.crossVectors(tmp, tmp2).normalize();
    tmp2.crossVectors(wr, tmp);
    carryQ.setFromRotationMatrix(mt.makeBasis(tmp, tmp2, wr));
    this.wrist(carryQ);
    this.arm('R', grip.copy(carryGrip).sub(off), -0.55 + 0.63 * stride, -0.45 - 0.5 * roll, -1 + 0.43 * stride);
    this.setRotF(b.FistR, handQ);
    if (weight < 1) {
      for (const n of ['UpperArmR', 'LowerArmR', 'FistR']) b[n].quaternion.slerp(P.base[n], 1 - weight);
      b.UpperArmR.updateMatrixWorld(true);
    }
  }
  fit(pitch) {
    const { P, b, prop } = this, { rest, restF } = P, bow = this.bow, fitted = true;
    let w = ease(P.w);
    const dodge = this.lo.once !== 'Death' ? this.up.w.Roll : 0, since = Math.max(0, P.rel), motion = this.motion;
    prop.position.lerpVectors(P.socket, P.active, dodge + (1 - dodge) * w);
    const rebound = since > 0 ? 0.15 * motion * Math.exp(-since * 20) * Math.sin(106 * since) : 0;
    const flex = P.rel < 0 ? P.f : P.f * (1 - ease(since / 0.026) + rebound);
    bow.flex = clamp(w * flex, -0.2, 1.1);
    bow.held = bow.taut = false;
    if (!w && !dodge) return;
    for (const n of AIM) P.base[n].copy(b[n].quaternion);
    prop.updateWorldMatrix(true, false);
    this.frame();
    if (w < 1) {
      if (dodge) {
        F.multiply(mt.makeRotationY(-this.rollTurn));
        Finv.copy(F).invert();
        this.dodge(dodge);
        if (w) this.frame();
      }
      if (!w) return;
      for (const n of AIM) P.carry[n].copy(b[n].quaternion);
    }
    // Clear the near knee before turning into a downhill shot
    const clearance = ease((-pitch - 0.05) / 0.59);
    if (pitch < 0 && w < 1) pitch *= ease((w - 0.43) / 0.57);
    const downhill = ease((-pitch - 0.42) / 0.88);
    D.set(0, Math.sin(pitch), Math.cos(pitch));
    U.set(0, D.z, -D.y);
    const load = 0.38 + 0.62 * P.power, reset = P.reset * (1 - ease(P.t / 0.14)), tension = P.f + (1 - P.f) * reset, past = (1 - Math.exp(-since * 24)) * load, turn = 0.34 * (tension - 1) + 0.095 * past;
    const spine = (n, lean, by) => this.setRotF(b[n], qa.setFromAxisAngle(AX, -pitch * lean).multiply(qb.setFromAxisAngle(AY, by)).multiply(restF[n]));
    spine('Abdomen', 0.64 - 0.29 * downhill, 0.89 + turn * 0.54);
    spine('Torso', 1 - 0.43 * downhill, 1.35 + turn);
    spine('Neck', 1 - 0.22 * downhill, 0.68 + turn * 0.25);
    spine('Head', 1, 0.18);
    for (const n of ['ShoulderR', 'ShoulderL', 'FistL']) b[n].quaternion.copy(rest[n]), b[n].updateMatrixWorld(true);
    this.rotF(b.ShoulderL, qb);
    this.setRotF(b.ShoulderL, qa.setFromAxisAngle(AX, 0.21 * (tension - 0.56 * past)).multiply(qb));
    // The drawing fingers end beside the cheek
    this.rotF(b.Head, qa);
    this.posF(b.Head, K).add(tmp.set(0.169, -0.042, 0.122).applyQuaternion(qa));
    const caught = Math.exp(-since * 28) * Math.sin(since * 62), roll = ease((since - 0.025) / 0.14) * (1 - 0.7 * ease((since - 0.165) / 0.23)), snap = motion * load * ((0.31 - 0.17 * clearance) * roll - 0.17 * caught), cant = -0.23 - 0.18 * (1 - tension) - 0.14 * roll * load * motion + 0.85 * clearance;
    tmp.copy(D).negate();
    tmp2.copy(U).negate();
    wr.crossVectors(tmp, tmp2);
    propQ.setFromRotationMatrix(mt.makeBasis(tmp, tmp2, wr)).premultiply(qa.setFromAxisAngle(D, cant)).premultiply(qa.setFromAxisAngle(AX, snap));
    this.wrist(propQ);
    this.posF(b.UpperArmR, sh);
    const reach = (this.posF(b.LowerArmR, el).distanceTo(sh) + this.posF(b.FistR, wr).distanceTo(el)) * 0.992, k = tmp.setFromMatrixColumn(prop.matrixWorld, 0).length();
    restOff.copy(bow.rest).multiplyScalar(k).applyQuaternion(propQ);
    tmp.subVectors(K, sh).sub(off).sub(restOff);
    const along = tmp.dot(D), far = -along + Math.sqrt(Math.max(0, along * along - tmp.lengthSq() + reach * reach)), span0 = Math.min(0.748, far);
    K.addScaledVector(D, far - span0);
    const f = clamp(bow.flex, 0, 1), tipX = (bow.tips.rest[0].x + (bow.tips.bent[0].x - bow.tips.rest[0].x) * f + bow.tips.rest[1].x + (bow.tips.bent[1].x - bow.tips.rest[1].x) * f) / 2, brace = tipX * k;
    const push = Math.min(0.1, Math.max(0, span0 - brace - 0.065)), span = span0 - push * (1 - tension) ** 2;
    G.copy(K).addScaledVector(D, span).sub(restOff);
    this.arm('R', grip.copy(G).sub(off), -0.6, -0.8 * U.y, -0.8 * U.z);
    this.setRotF(b.FistR, handQ);
    // The draw arm reaches the string along the shaft
    this.posF(b.UpperArmL, sh);
    this.posF(b.LowerArmL, el);
    this.posF(b.FistL, wr);
    const arm = el.distanceTo(sh) + wr.distanceTo(el) + 0.84 * this.posF(b.Fist1L, tmp).distanceTo(wr);
    tmp.subVectors(K, sh);
    const proj = tmp.dot(D), limit = Math.sqrt(Math.max(0, proj * proj - tmp.lengthSq() + (arm * 0.965) ** 2)) - proj, travel = Math.max(0, Math.min(limit, span0 - push - brace)) * (1 - P.f), slide = travel * (1 - reset) + P.prior * reset;
    P.slide = slide - past * (0.165 - 0.025 * ease((since - 0.12) / 0.18));
    nock.copy(K).addScaledVector(D, P.slide).addScaledVector(AX, 0.038 * past).addScaledVector(U, -0.03 * past);
    const finger = this.info.female ? 0.066 : 0.044, anchor = ease(tension);
    pull.copy(nock).addScaledVector(U, -finger).addScaledVector(D, -0.022);
    pole.copy(AX).multiplyScalar(0.84 - 0.43 * anchor).addScaledVector(U, 0.27 + 0.71 * anchor - 0.13 * past).addScaledVector(D, -0.45 - 0.48 * anchor);
    for (let i = 0; i < 3; i++) {
      this.arm('L', pull, pole.x, pole.y, pole.z);
      this.posF(b.FistL, wr).lerp(this.posF(b.Fist1L, tmp), 0.84);
      pull.add(wr.subVectors(nock, wr)).addScaledVector(U, -finger).addScaledVector(D, -0.022);
    }
    if (w < 1) {
      for (const n of AIM) b[n].quaternion.slerp(P.carry[n], 1 - w);
      b.Abdomen.updateMatrixWorld(true);
    }
    const loose = P.rel >= 0 && P.rel < 0.24, held = P.drawing && w === 1 && reset <= 0.28;
    if (!loose && !held && !(flex > 0.001)) return;
    // Where the middle of the string is, in the world. F is mirrored across x.
    prop.updateWorldMatrix(true, true);
    bow.held = held;
    bow.taut = true;
    this.tips(0, tmp);
    this.tips(1, tmp2);
    tmp.lerp(tmp2, 0.5); // middle of the straight string
    palm.copy(nock);
    palm.x *= -1;
    this.body.localToWorld(palm);
    if (loose) palm.lerp(tmp, ease(since / 0.022)).addScaledVector(bow.dir.set(0, D.y, D.z).transformDirection(this.body.matrixWorld), motion * load * 0.067 * Math.exp(-since * 18) * Math.sin(84 * since));
    else if (!held) palm.lerp(tmp, 1 - ease((w - 0.55) / 0.45) * ease((0.88 - reset) / 0.6));
    bow.nock.copy(palm);
    bow.dir.set(0, D.y, D.z).transformDirection(this.body.matrixWorld);
  }
  /** End of the string in the world. */
  tips(i, out) {
    const { rest, bent } = this.bow.tips;
    return out.copy(rest[i]).lerp(bent[i], clamp(this.bow.flex, 0, 1)).applyMatrix4(this.prop.matrixWorld);
  }
  /** @param {any} head part `bow` of the hero's file */
  setBow(head) {
    const v = (a) => new THREE.Vector3().fromArray(a);
    this.bow = { rest: v(head.rest), tips: { rest: head.tips.rest.map(v), bent: head.tips.bent.map(v) }, flex: 0, held: false, taut: false, nock: V(), dir: V() };
  }
  /** Top of the head in the world and the direction it points to. */
  crown(out, up) {
    const m = this.b.Head.matrixWorld;
    out.fromArray(this.info.head).applyMatrix4(m);
    up.fromArray(this.info.up).transformDirection(m);
    return out;
  }
}
const active = [];

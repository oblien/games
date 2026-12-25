// How a gardener and the mower move. Rider holds the springs of one slot, animate() poses the baked rig.
// Everything is derived from what is drawn (place, speed, turn, flags), so nothing has to travel over the network.
import { F } from '../../protocol.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2, SMALL = 0.0001;
export const ease = (k) => k * k * (3 - 2 * k);
/** Semi-implicit spring, stable for dt up to 1/20 with the numbers used here. s: { p, v } */
function spring(s, to, k, c, dt) {
  for (let left = Math.min(dt, 0.12); left > 1e-5; left -= 1 / 90) {
    const h = Math.min(left, 1 / 90);
    s.v += ((to - s.p) * k - s.v * c) * h;
    s.p += s.v * h;
  }
  return s.p;
}
const toward = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

export class Rider {
  constructor(slot) {
    this.slot = slot;
    this.seen = false;
    this.squash = { p: 0, v: 0 }; // 0 at rest, above: tall, below: flat
    this.wide = { p: 2.6, v: 0 }; // drawn saw width
    this.kick = { p: 0, v: 0 }; //   saw deck jumps up
    this.size = { p: 1, v: 0 };
    this.phase = slot * 1.3;
    this.roll = this.pitch = this.look = this.wheel = this.airAt = this.run = this.tongue = this.eyes = this.v = this.y = this.cheerK = 0;
    this.hold = this.ox = this.oz = this.oyaw = this.hx = this.hz = this.hyaw = 0; // frozen moment of a ram
    this.jumpAt = this.hurtAt = -9;
    this.jumpHigh = 0.7;
    this.blinkAt = 1 + slot * 0.37;
    this.saw = 1; //   0 hidden (stun, thrown), 1 out
    this.angle = slot;
    this.x = this.z = this.yaw = this.top = 0;
    this.moved = 0;
  }
  /** Stop on the screen for a moment. The simulation goes on, the figure catches up in 0.15 s. */
  freeze(seconds) {
    if (this.hold > 0 || !this.seen) return;
    this.hold = seconds;
    this.hx = this.x;
    this.hz = this.z;
    this.hyaw = this.yaw;
  }
  /** A cheerful jump with a full turn, for upgrades. */
  jump(time, high = 0.75) {
    this.jumpAt = time;
    this.jumpHigh = high;
    this.squash.v += 2.5;
    this.kick.v += 9;
  }
  hurt(time) {
    this.hurtAt = time;
    this.squash.v -= 5;
  }
}

/** Cheers of GARDENERS: (rider, bones, t seconds) -> sets bones, returns metres above the ground. */
const CHEER = {
  backflip(r, b, t) {
    const k = (t % 1.5) / 1.5, up = clamp((k - 0.15) / 0.6, 0, 1);
    b.armL.rotation.x = b.armR.rotation.x = -1.9 - Math.sin(k * TAU) * 0.5;
    r.flip = -ease(up) * TAU;
    return Math.sin(up * Math.PI) * 1.5;
  },
  knit(r, b, t) {
    b.armL.rotation.x = -0.25 + Math.sin(t * 19) * 0.32;
    b.armR.rotation.x = -0.25 - Math.sin(t * 19) * 0.32;
    b.armL.rotation.y = 0.35 + Math.sin(t * 9.5) * 0.12;
    b.armR.rotation.y = -0.35 + Math.sin(t * 9.5) * 0.12;
    b.body.rotation.z = Math.sin(t * 3.2) * 0.2;
    b.head.rotation.z = Math.sin(t * 3.2 + 0.6) * 0.18;
    return Math.abs(Math.sin(t * 3.2)) * 0.12;
  },
  flex(r, b, t) {
    const k = Math.sin(t * 2.6), hard = Math.max(0, Math.sin(t * 13)) * 0.2 * Math.abs(k);
    b.armL.rotation.x = -2.1 - hard;
    b.armR.rotation.x = -2.1 - hard;
    b.armL.rotation.y = 0.9;
    b.armR.rotation.y = -0.9;
    b.body.rotation.y = k * 0.6;
    b.body.scale.x = 1 + Math.abs(k) * 0.1 + hard * 0.3;
    b.head.rotation.y = -k * 0.7;
    return Math.abs(k) * 0.08;
  },
  dandelion(r, b, t) {
    b.head.rotation.z = Math.sin(t * 11) * 0.3;
    b.head.rotation.y = Math.sin(t * 5.5) * 0.4;
    b.armL.rotation.x = -2.6 + Math.sin(t * 7) * 0.3;
    b.armR.rotation.x = -2.6 - Math.sin(t * 7) * 0.3;
    if (b.fluff) b.fluff.scale.setScalar(1.15 + Math.sin(t * 5) * 0.22);
    return Math.abs(Math.sin(t * 5.5)) * 0.32;
  },
  guitar(r, b, t) {
    b.armL.rotation.set(-0.5, 0.9, 0);
    b.armR.rotation.set(0.35 + Math.sin(t * 24) * 0.5, -0.75, 0);
    b.body.rotation.x = -0.22 + Math.max(0, Math.sin(t * 6)) * 0.42;
    b.head.rotation.x = Math.sin(t * 12) * 0.42;
    b.legR.rotation.x = -0.7 * Math.max(0, Math.sin(t * 6));
    return Math.max(0, Math.sin(t * 3)) * 0.45;
  },
  hero(r, b, t) {
    b.armR.rotation.x = -2.75;
    b.armL.rotation.set(-0.1, 0.8, 0.3);
    b.body.rotation.x = 0.35;
    b.legL.rotation.x = 0.5 + Math.sin(t * 6) * 0.12;
    b.legR.rotation.x = 0.35 - Math.sin(t * 6) * 0.12;
    b.head.rotation.x = -0.5;
    return 0.75 + Math.sin(t * 2.4) * 0.25;
  },
  fly(r, b, t) {
    b.armL.rotation.set(-1.1, -0.5, -0.9 + Math.sin(t * 26) * 0.6);
    b.armR.rotation.set(-1.1, 0.5, 0.9 - Math.sin(t * 26) * 0.6);
    b.legL.rotation.x = Math.sin(t * 13) * 0.6;
    b.legR.rotation.x = -Math.sin(t * 13) * 0.6;
    b.body.rotation.y = Math.sin(t * 1.9) * 0.8;
    return 0.7 + Math.sin(t * 3.4) * 0.4;
  },
  shower(r, b, t) {
    b.armL.rotation.x = b.armR.rotation.x = -2.9;
    b.body.rotation.y = t * 7;
    b.head.rotation.y = -t * 11;
    return Math.abs(Math.sin(t * 5)) * 0.18;
  },
};

/**
 * Poses one rig. `r.x, r.z, r.yaw, r.up` and `r.saw, r.wide.p, r.angle` are what saws, hay and shadows use afterwards.
 * @param {Rider} r @param {object} rig createRig() @param {object} m MowerView @param {object} f Frame
 * @param {{ won:boolean, over:boolean, scale:number, motion:boolean }} o
 */
export function animate(r, rig, m, f, o) {
  const { bones: b, spec, who } = rig, t = f.time, dt = f.dt, flags = m.flags, stun = flags & F.STUN, boost = flags & F.BOOST, auto = flags & F.AUTO, fast = flags & (F.TURBO | F.FRENZY | F.ZOOM);
  if (!r.seen || Math.hypot(m.x - r.x, m.z - r.z) > 6) {
    r.seen = true;
    r.wide.p = m.width;
    r.wide.v = r.ox = r.oz = r.oyaw = r.hold = 0;
    r.y = m.y;
  }
  // Where it is drawn: the real place, except for frozen moments
  if (r.hold > 0) {
    r.hold -= dt;
    r.x = r.hx + Math.sin(t * 90) * 0.045;
    r.z = r.hz + Math.cos(t * 76) * 0.045;
    r.yaw = r.hyaw;
    if (r.hold <= 0) {
      r.ox = r.hx - m.x;
      r.oz = r.hz - m.z;
      r.oyaw = Math.atan2(Math.sin(r.hyaw - m.yaw), Math.cos(r.hyaw - m.yaw));
    } else dtLess(r);
  } else {
    const k = Math.exp(-15 * dt);
    r.ox *= k;
    r.oz *= k;
    r.oyaw *= k;
    r.x = m.x + r.ox;
    r.z = m.z + r.oz;
    r.yaw = m.yaw + r.oyaw;
  }
  const frozen = r.hold > 0, h = frozen ? 0 : dt;
  r.v = toward(r.v, m.v, 14, h);
  const run = (r.run = clamp(r.v / 3.2, 0, 1)), over = o.over, won = o.won;
  r.phase += h * (run > 0.03 ? 8 + 6 * Math.min(1.7, r.v / 7.6) : 2.2);
  r.wheel += (h * r.v) / 0.3;
  r.moved += h * r.v;

  // Air: loops throw you up and round, the hover hops, upgrades jump
  let up = m.y, turn = 0;
  r.flip = 0;
  if (m.y > 0.12) {
    if (r.y <= 0.12) (r.airAt = t), (r.squash.v += 3.2);
    if (stun || flags & F.HELD) r.flip = -Math.min(1, (t - r.airAt) / 0.85) * TAU;
    else r.flip = -0.22 * Math.cos(Math.min(1, (t - r.airAt) / 0.6) * Math.PI); // a hop: nose up, nose down
  } else if (r.y > 0.12) r.squash.v -= 6.5; // landing
  r.y = m.y;
  const jump = (t - r.jumpAt) / 0.55;
  if (jump >= 0 && jump < 1) {
    up += Math.sin(jump * Math.PI) * r.jumpHigh;
    turn = ease(jump) * TAU;
  } else if (jump >= 1 && jump < 1 + h / 0.55 + 0.02) r.squash.v -= 4;
  const sq = clamp(spring(r.squash, 0, 190, 13, h), -0.42, 0.5);

  // Lean into turns, forward when fast
  const sits = spec.pose === 'sit', heavy = sits ? 0.55 : spec.pose === 'surf' ? 1.5 : 1;
  r.roll = toward(r.roll, clamp(-m.turn * 0.036 * run, -0.24, 0.24) * heavy, 10, h);
  r.pitch = toward(r.pitch, (boost ? 0.24 : run * 0.1) * (sits ? 0.4 : 1) + (over && !won ? 0 : 0), 11, h);
  r.look = toward(r.look, clamp(m.turn * 0.11, -0.55, 0.55), 9, h);

  // ---- bones ------------------------------------------------------------------------------------------------------
  const s = Math.sin(r.phase), c = Math.cos(r.phase), head = b.head, body = b.body, facing = Math.max(0, Math.cos(r.yaw)), afraid = flags & F.HUNTED;
  body.position.set(0, 0, 0);
  body.rotation.set(0, 0, 0);
  body.scale.set(1, 1, 1);
  b.armL.rotation.set(0, 0, 0);
  b.armR.rotation.set(0, 0, 0);
  b.legL.rotation.set(0, 0, 0);
  b.legR.rotation.set(0, 0, 0);
  head.rotation.set(-0.36 * facing - r.pitch * 0.8, r.look, -r.roll * 0.7);
  if (spec.pose === 'run') {
    const w = 0.98 * run * (boost ? 1.25 : 1);
    b.legL.rotation.x = s * w;
    b.legR.rotation.x = -s * w;
    body.position.y = Math.abs(c) * 0.085 * run + Math.sin(t * 2.4 + r.slot) * 0.012 * (1 - run);
    body.rotation.z = s * 0.055 * run;
    body.rotation.x = r.pitch * 0.7;
  } else if (sits) {
    b.legL.rotation.set(-1.32, 0, 0.2);
    b.legR.rotation.set(-1.32, 0, -0.2);
    body.position.y = Math.abs(Math.sin(r.moved * 1.7)) * 0.05 + Math.sin(t * 31) * 0.006;
    body.rotation.z = Math.sin(r.moved * 0.85) * 0.03;
    b.armL.rotation.y = r.look * 0.35;
    b.armR.rotation.y = r.look * 0.35;
  } else if (spec.pose === 'stand') {
    b.legL.rotation.set(-0.16, 0, -0.06);
    b.legR.rotation.set(0.2, 0, 0.06);
    body.position.y = Math.sin(t * 27) * 0.007 - r.pitch * 0.18;
    body.rotation.x = r.pitch * 0.9;
  } else {
    // surfing: sideways, knees soft, arms out for balance
    body.rotation.y = 0.55;
    head.rotation.y -= 0.5;
    b.legL.rotation.set(-0.12, 0, -0.32);
    b.legR.rotation.set(0.12, 0, 0.32);
    const w = Math.sin(t * 3.1 + r.slot) * 0.12 - r.roll * 2;
    b.armL.rotation.set(-0.3 + w, 0.95, 0);
    b.armR.rotation.set(-0.3 - w, -1.2, 0);
    body.position.y = -0.03 + Math.sin(t * 2.6) * 0.015;
  }
  let extra = 0;
  if (stun) {
    // dizzy: arms fly, head circles
    b.armL.rotation.x = -1.6 + Math.sin(t * 21) * 0.7;
    b.armR.rotation.x = -1.6 - Math.sin(t * 21) * 0.7;
    head.rotation.set(Math.sin(t * 13) * 0.3 - 0.2, Math.sin(t * 8) * 0.3, Math.cos(t * 13) * 0.34);
    body.rotation.z += Math.sin(t * 13) * 0.14;
  } else if (won) {
    r.cheerK = Math.min(1, r.cheerK + h * 3);
    extra = (CHEER[who.cheer] ?? CHEER.backflip)(r, b, t + r.slot * 0.31) * (sits ? 0.7 : 1);
  } else if (over) {
    head.rotation.set(0.5, Math.sin(t * 1.3 + r.slot) * 0.12, 0.08);
    b.armL.rotation.x = b.armR.rotation.x = 0.8;
    body.scale.y = 0.97 + Math.sin(t * 1.9 + r.slot) * 0.02;
  } else if (auto) {
    head.rotation.set(0.42 + Math.sin(t * 1.6) * 0.16, 0, Math.sin(t * 0.8) * 0.18);
  }
  // Face
  if (t > r.blinkAt) r.blinkAt = t + 0.11 + 1.6 + ((r.slot * 7919 + Math.floor(t * 10)) % 34) / 10;
  const blink = r.blinkAt - t > 0 && r.blinkAt - t < 0.11, sleepy = auto && !stun;
  r.eyes = toward(r.eyes, sleepy ? 0.12 : afraid ? 1.32 : boost ? 0.78 : 1, 16, h);
  if (stun) b.eyes.scale.setScalar(SMALL);
  else b.eyes.scale.set(afraid ? 1.12 : 1, blink ? 0.1 : r.eyes, 1);
  b.dizzy.scale.setScalar(stun ? 1 + Math.sin(t * 24) * 0.12 : SMALL);
  r.tongue = toward(r.tongue, (boost || fast) && !stun ? 1 : 0, 14, h);
  if (r.tongue < 0.03) b.tongue.scale.setScalar(SMALL);
  else {
    b.tongue.scale.set(r.tongue, r.tongue * (1 + Math.sin(t * 23) * 0.12), r.tongue);
    b.tongue.rotation.z = Math.sin(t * 19) * 0.22;
  }
  if (b.cape) b.cape.rotation.x = 0.12 + Math.min(1.25, r.v * 0.1) + Math.sin(t * 9 + r.slot) * 0.09 * (0.4 + run) + (won ? 0.5 : 0);
  if (b.fluff && !won) b.fluff.scale.setScalar(1 + Math.sin(t * 4 + r.slot) * 0.025 + Math.max(0, sq) * 0.4);
  if (rig.spin) rig.spin.rotation.y += h * (1.2 + r.v * 0.7);

  // Mower: deck, wheels, extras
  const want = m.width, wide = clamp(spring(r.wide, want, 130, 11, h), 1.1, 9), w = Math.max(0.7, wide - spec.inset);
  spring(r.kick, 0, 160, 10, h);
  b.bar.scale.x = w;
  b.capL.position.x = -w / 2;
  b.capR.position.x = w / 2;
  b.front.position.y = rig.frontY + clamp(r.kick.p * 0.12, -0.12, 0.3) + (m.cutting ? Math.sin(t * 47) * 0.011 : 0);
  const spinning = r.wheel * 0.3;
  for (const [name, radius] of spec.wheels) b[name].rotation.x = (spinning / radius) % TAU;
  if (b.band) {
    const thrown = flags & F.THROW;
    b.band.scale.z = thrown ? 0.4 + Math.sin(t * 40) * 0.18 : 1 + run * 0.35 + (boost ? 0.7 : 0);
  }
  if (b.goat) {
    const g = r.phase * 1.15;
    b.hoofA.rotation.x = Math.sin(g) * 0.85 * run;
    b.hoofB.rotation.x = -Math.sin(g) * 0.85 * run;
    b.goat.rotation.set(boost ? 0.75 : Math.sin(g * 2) * 0.09 * run + Math.sin(t * 2) * 0.05 * (1 - run), r.look * 0.8, 0);
    b.carrot.rotation.set(Math.sin(t * 4.1) * 0.12 - r.pitch * 1.6, 0, r.roll * 3 + Math.sin(t * 3.3) * 0.12);
  }

  // Whole figure
  const float = spec.float ? spec.float + Math.sin(t * 2.7 + r.slot) * 0.055 : 0, tilt = b.tilt, mid = 0.95, a = r.flip + r.pitch * (sits ? 0.35 : 0.2) + (over ? -0.55 * r.size.p * 0.3 : 0);
  r.up = up + extra + float;
  tilt.rotation.set(a, 0, r.roll + (stun ? Math.sin(t * 15) * 0.1 : 0));
  tilt.position.set(0, mid - mid * Math.cos(r.flip), -mid * Math.sin(r.flip));
  tilt.scale.set(1 - sq * 0.42, 1 + sq, 1 - sq * 0.42);
  const size = spring(r.size, over ? (won ? 2.5 : 1.7) : o.scale, 60, 9, h);
  rig.object.position.set(r.x, r.up, r.z);
  // On the results picture everybody turns to the camera.
  rig.object.rotation.y = r.yaw + turn + (over ? -r.yaw * 0 : 0);
  rig.object.scale.setScalar(size);

  // Saw: in while dizzy or thrown, out again with a pop
  const out = stun || flags & F.THROW || over ? 0 : 1;
  r.saw = out ? Math.min(1, r.saw + h * 5) : Math.max(0, r.saw - h * 9);
  r.angle += h * (m.cutting || f.screen === 'play' ? 11 + (flags & F.FRENZY ? 9 : 0) : 4);
  return r;
}
function dtLess() {}

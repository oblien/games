// One car: constants, state, physics step, funnel and throw.
// Original code. The number above each piece is its line in the captured simulation.js.
import { Vector3 } from 'three/webgpu';
import { heightAt, isRoad } from './fields.js';
import { stormAt } from './path.js';

// 445
function createStormSample() {
  return { x: 0, z: 0, vx: 0, vz: 0, leanX: 0, leanZ: 0 };
}
// 448
var MODE = (function (e) {
    return ((e[(e.Ground = 0)] = `Ground`), (e[(e.Air = 1)] = `Air`), (e[(e.Lifted = 2)] = `Lifted`), e);
  })({});
// 451
var CAR = {
    topSpeed: 28,
    roadTopSpeed: 31,
    boostTopSpeed: 38,
    reverseSpeed: 8,
    push: 17,
    boostPush: 7.5,
    brake: 19,
    coast: 4.5,
    grip: 5.6,
    driftGrip: 2.1,
    driftTurn: 3.1,
    driftDrag: 9,
    driftFills: 3.2,
    cornering: 35,
    looseGrip: 1.1,
    gravity: 21,
    rideHeight: 0,
    boostSeconds: 2.6,
    boostRefillSeconds: 7,
  };
// 472
var SLAM = {
    windUp: 0.95,
    lunge: 0.3,
    closing: 0.14,
    speed: 15,
    cooldown: 2.4,
    along: 3.4,
    across: 3.7,
    pass: 8,
    counterShove: 13,
    counterHop: 10.4,
    missLoose: 0.9,
    shove: 21,
    hop: 4.6,
    spin: 1.6,
    shoveLoose: 0.95,
    slides: 1.5,
    slidesNear: 31,
  };
// 491
function createCar(e, t, n) {
  return {
    position: new Vector3(e, heightAt(e, t), t),
    velocity: new Vector3(),
    yaw: n,
    yawRate: 0,
    steer: 0,
    mode: 0,
    modeAt: -10,
    boost: 1,
    isBoosting: !1,
    isDrifting: !1,
    loose: 0,
    slamAt: -1,
    slamSide: 0,
    slamLanded: !1,
    shovedAt: -10,
    shovedBy: -1,
    liftAngle: 0,
    liftRadius: 0,
    tumbleTurns: 0,
    flightSeconds: 1,
    rolls: 0,
    leans: 0,
    at: 0,
  };
}
// 518
var storm = createStormSample();
// 519
var ahead = new Vector3();
// 520
var right = new Vector3();
// 521
var clamp = (e, t, n) => Math.min(n, Math.max(t, e));
// 522
var toward = (e, t, n) => (e < t ? Math.min(t, e + n) : Math.max(t, e - n));
// 523
var RIDE_SECONDS = 1.9;
// 524
var THROW_DISTANCE = 50;
// 525
function ridePlace(e, t, n, r, i) {
  stormAt(n, r, storm);
  let a = clamp(t / RIDE_SECONDS, 0, 1),
    o = e.liftAngle + 1.05 * t + 0.06 * t * t,
    s = e.liftRadius + (19 - e.liftRadius) * Math.min(1, t * 1.6) + a * a * 13,
    c = 3 * t + 36 * a * a * (3 - 2 * a),
    l = Math.min(1, c / 165);
  return (
    i.set(storm.x + storm.leanX * l + Math.cos(o) * s, c, storm.z + storm.leanZ * l + Math.sin(o) * s),
    (i.y += heightAt(i.x, i.z)),
    i
  );
}
// 538
var as = 24;
// 539
var os = 1.9;
// 540
var edgeSide = (e) => (Math.abs(e) > 720 ? -Math.sign(e) : 0);
// 541
function edgeBrake(e, t) {
  let n = Math.abs(e) - 720;
  if (n <= 0) return t;
  let r = CAR.boostTopSpeed * Math.max(0, 1 - n / as);
  return Math.sign(e) * Math.min(Math.sign(e) * t, r);
}
// 547
var ls = new Vector3();
// 548
function stepCar(e, t, n, r) {
  let { now: i } = n;
  e.at = i;
  let a = n.stormSeconds >= 0;
  if ((a && stormAt(n.seed, n.stormSeconds, storm), e.mode === 2)) {
    stepRide(e, t, n, r);
    return;
  }
  let { position: o, velocity: s } = e,
    c = e.mode === 0;
  ((i - e.shovedAt < SLAM.slides && Math.hypot(o.x - storm.x, o.z - storm.z) < SLAM.slidesNear) ||
    (e.loose = Math.max(0, e.loose - r)),
    ahead.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)),
    right.set(-ahead.z, 0, ahead.x));
  let l = e.slamAt < 0 ? 99 : i - e.slamAt;
  if ((t.slamLeft || t.slamRight) && l > SLAM.cooldown && c && !n.isHeld)
    ((e.slamAt = i), (e.slamSide = t.slamRight ? 1 : -1), (e.slamLanded = !1));
  else if (e.slamAt >= 0 && c) {
    let t = l,
      n = t - r;
    n < SLAM.windUp && t >= SLAM.windUp && s.addScaledVector(right, e.slamSide * SLAM.speed);
    let i = SLAM.windUp + SLAM.lunge;
    n < i && t >= i && !e.slamLanded && (e.loose = Math.max(e.loose, SLAM.missLoose));
  }
  let u = l >= SLAM.windUp && l < SLAM.windUp + SLAM.lunge,
    d = s.x * ahead.x + s.z * ahead.z,
    f = s.x * right.x + s.z * right.z,
    p = isRoad(o.x, o.z),
    m = n.isHeld ? 0 : t.throttle,
    h = !n.isHeld && t.boost && e.boost > 0.01;
  if (
    ((e.isBoosting = h),
    (e.boost = clamp(
      e.boost +
        (h
          ? -r / CAR.boostSeconds
          : (r / CAR.boostRefillSeconds) * (e.isDrifting && Math.abs(f) > 4 ? CAR.driftFills : 1)),
      0,
      1,
    )),
    (e.isDrifting = t.drift && c && Math.abs(d) > 6),
    (e.steer = toward(e.steer, t.steer, r * (e.steer * (t.steer - e.steer) < 0 ? 10 : 4.5))),
    c)
  ) {
    let t = h ? CAR.boostTopSpeed : p ? CAR.roadTopSpeed : CAR.topSpeed,
      n = h ? 1 : m;
    if (n > 0) {
      if (d < 0) d += CAR.brake * r;
      else if (d < t) {
        let e = 1 - (d / t) ** 2.2;
        d = Math.min(t, d + (CAR.push * n * e + (h ? CAR.boostPush : 0)) * r);
      } else d = toward(d, t, 7 * r);
    } else
      d =
        n < 0
          ? d > 0.5
            ? Math.max(0, d - CAR.brake * r)
            : Math.max(-CAR.reverseSpeed, d - CAR.push * r)
          : toward(d, 0, CAR.coast * r);
    e.isDrifting && (d = toward(d, 0, CAR.driftDrag * r));
    let i = Math.abs(d),
      a = u ? 0.4 : e.loose > 0 ? CAR.looseGrip : e.isDrifting ? CAR.driftGrip : CAR.grip,
      o = f * Math.max(0, 1 - a * r);
    (u ||
      (d =
        Math.sign(d) *
        Math.min(
          Math.sqrt(d * d + f * f - o * o),
          Math.abs(d) + Math.abs(f - o) * (e.isDrifting ? 0.3 : 0.75),
        )),
      (f = o));
    let s =
        (e.isDrifting
          ? Math.min(CAR.driftTurn, i * 0.3)
          : Math.min(i * 0.18, 1.8, Math.max(1.12, CAR.cornering / Math.max(i, 1)))) *
        (e.loose > 0 ? 0.6 : 1),
      c = -e.steer * s * (d < -0.5 ? -1 : 1);
    e.yawRate = toward(e.yawRate, c, (e.loose > 0 ? 4 : e.isDrifting ? 13 : 7.5) * r);
  } else if (((e.yawRate = toward(e.yawRate, -t.steer * 1.4, 6 * r)), e.tumbleTurns === 0)) {
    f += t.steer * 13 * r;
    let e = (h ? 15 : 4 * m) * r;
    (e < 0 || d < CAR.boostTopSpeed) && (d = Math.min(d + e, Math.max(d, CAR.boostTopSpeed)));
  }
  let g = edgeSide(o.x),
    _ = edgeSide(o.z);
  if (c && (g !== 0 || _ !== 0) && ahead.x * g + ahead.z * _ < 0.35) {
    let t = ahead.z * g - ahead.x * _,
      n = Math.abs(t) > 0.05 ? Math.sign(t) : e.steer > 0 ? -1 : 1;
    e.yawRate = toward(e.yawRate, n * os, 9 * r);
  }
  e.yaw += e.yawRate * r;
  let ee = s.y;
  if ((s.set(ahead.x * d + right.x * f, ee, ahead.z * d + right.z * f), a && !n.isHeld)) {
    let t = storm.x - o.x,
      n = storm.z - o.z,
      a = Math.sqrt(t * t + n * n) || 1,
      l = clamp((92 - a) / 70, 0, 1),
      u = e.loose > 0 && i - e.shovedAt < SLAM.slides ? (a < SLAM.slidesNear ? 3.2 : 2) : 1,
      d = l * l * (c ? 7 * u : 5) * r,
      f = t / a,
      p = n / a;
    if (
      ((s.x += (f * 0.8 - p * -0.75) * d),
      (s.z += (p * 0.8 + f * -0.75) * d),
      a < 22 && o.y - heightAt(o.x, o.z) < 12)
    ) {
      ((e.mode = 2),
        (e.modeAt = i),
        (e.liftAngle = Math.atan2(-n, -t)),
        (e.liftRadius = a),
        (e.slamAt = -1),
        (e.rolls = 0),
        (e.loose = 0));
      return;
    }
  }
  ((s.x = edgeBrake(o.x, s.x)), (s.z = edgeBrake(o.z, s.z)), (o.x += s.x * r), (o.z += s.z * r));
  let v = heightAt(o.x, o.z);
  if (c) {
    let t = (v - o.y) / r;
    t < s.y - CAR.gravity * r - 2.6 && s.y > 0.6
      ? ((e.mode = 1), (e.modeAt = i), (e.tumbleTurns = 0), (o.y += s.y * r))
      : ((o.y = v), (s.y = clamp(t, -14, 14)));
  } else if (
    ((s.y -= CAR.gravity * r),
    (o.y += s.y * r),
    o.y <= v &&
      ((o.y = v),
      (s.y = 0),
      (e.mode = 0),
      (e.modeAt = i),
      e.rolls !== 0 && ((e.rolls = 0), (e.loose = SLAM.shoveLoose)),
      e.tumbleTurns !== 0))
  ) {
    if (a) {
      let e = storm.x + storm.vx * 1.5 - o.x,
        t = storm.z + storm.vz * 1.5 - o.z,
        n = Math.sqrt(e * e + t * t) || 1;
      ((s.x = storm.vx * 0.9 + (e / n) * 7), (s.z = storm.vz * 0.9 + (t / n) * 7));
    }
    ((e.yaw = Math.atan2(-s.x, -s.z)), (e.yawRate = 0), (e.loose = 0), (e.boost = 1), (e.tumbleTurns = 0));
  }
}
// 691
function stepRide(e, t, n, r) {
  let i = n.now - e.modeAt;
  (ls.copy(e.position),
    ridePlace(e, i, n.seed, Math.max(0, n.stormSeconds), e.position),
    e.velocity.subVectors(e.position, ls).divideScalar(r),
    (e.yaw = Math.atan2(-e.velocity.x, -e.velocity.z)),
    (e.boost = 1));
  let a = i > 0.7 && (t.boost || t.drift || t.slamLeft || t.slamRight);
  if (i < 1.9 && !a && n.stormSeconds >= 0) return;
  e.velocity.y = 9;
  let o = Math.max(1, e.position.y - heightAt(e.position.x, e.position.z));
  ((e.flightSeconds = (9 + Math.sqrt(81 + 2 * CAR.gravity * o)) / CAR.gravity),
    stormAt(n.seed, Math.max(0, n.stormSeconds), storm));
  let s = e.velocity.x - storm.vx,
    c = e.velocity.z - storm.vz,
    l = Math.sqrt(s * s + c * c) || 1,
    u = e.position.x + (storm.vx * 0.9 + (s / l) * 15) * e.flightSeconds,
    d = e.position.z + (storm.vz * 0.9 + (c / l) * 15) * e.flightSeconds;
  stormAt(n.seed, Math.max(0, n.stormSeconds) + e.flightSeconds, storm);
  let f = u - storm.x,
    p = d - storm.z,
    m = Math.sqrt(storm.vx * storm.vx + storm.vz * storm.vz) || 1,
    h = (f * storm.vx + p * storm.vz) / m;
  h > 0 && ((f -= (storm.vx / m) * h * 0.85), (p -= (storm.vz / m) * h * 0.85));
  let g = Math.sqrt(f * f + p * p) || 1,
    _ = Math.max(THROW_DISTANCE, g);
  ((e.velocity.x = (storm.x + (f / g) * _ - e.position.x) / e.flightSeconds),
    (e.velocity.z = (storm.z + (p / g) * _ - e.position.z) / e.flightSeconds),
    (e.tumbleTurns = 1),
    (e.mode = 1),
    (e.modeAt = n.now),
    (e.yawRate = 0));
}

export { CAR, MODE, SLAM, createCar, createStormSample, ridePlace, stepCar, stepRide };

// View model
// Original code. The number above each piece is its line in the captured simulation.js.
import { a_, ag, c_, ch, dh, e_, eg, i_, ig, ih, l_, lg, lh, o_, og, r_, rg, s_, set_u_, sg, sh, t_, tg, u_, ug, uh } from './quality.js';
import { CAR, MODE, SLAM, createStormSample, ridePlace } from './car.js';
import { PROP, TREE, bumpAll, createBox, overlap, pushAxis } from './bump.js';
import { D, LINE, O, PAY, PHASE, RINGS, ar, cn, ir, ln, nr, or, rateFor, rn, sr, timesFor, un } from './score.js';
import { Quaternion, Vector3 } from 'three/webgpu';
import { readControlled, readEach, readGameSeconds, readLocalPlayer, useSettings } from './engine.js';
import { G, dp, of } from './drive.js';
import { stormAt } from './path.js';
import { B, BODIES, V, cc, el, ic, lc, rc, tc, tl, uc } from './skip.js';
import { CROP, FIELD_REPEAT, ROAD_HALF, VERGE, bendOf, createFieldProbe, creekX, creekZ, fieldAt, heightAt, isRoad, roadDistance, squareAt, startPlace } from './fields.js';
import { HALF_LENGTH, HALF_WIDTH, PAINTS, bodyOf, il, paintOf } from './looks.js';
import { K, em, nm, rh, tm } from './rounds.js';
import { PROPS, propBreaks, propsNear } from './props.js';

// 1932
function stepContacts(e, t) {
  set_u_(u_ + 1);
  for (let n of e) n.contactAge += t;
  for (let n = 0; n < e.length; n++) for (let r = n + 1; r < e.length; r++) e1(e[n], e[r], t);
  for (let [e, t] of a_) t.seen !== u_ && a_.delete(e);
}
// 1938
function e1(e, t, n) {
  let r = t.position.x - e.position.x,
    i = t.position.z - e.position.z;
  if (
    r * r + i * i > 64 ||
    e.mode === MODE.Lifted ||
    t.mode === MODE.Lifted ||
    Math.abs(t.position.y - e.position.y) > 1.5
  )
    return;
  ((c_.x = r), (c_.z = i), (s_.yaw = e.yaw), (c_.yaw = t.yaw));
  let a = -overlap(s_, c_),
    o = Math.min(e.seat, t.seat) * 64 + Math.max(e.seat, t.seat),
    s = a_.get(o);
  s || a_.set(o, (s = { gap: a, closing: 0, apart: 9, seen: u_ }));
  let c = Math.hypot(t.velocity.x - e.velocity.x, t.velocity.z - e.velocity.z) + 2,
    l = Math.min(c, (s.gap - a) / Math.max(n, 0.004));
  ((s.closing += (l - s.closing) * Math.min(1, n * 24)),
    (s.gap = a),
    (s.seen = u_),
    a > o_
      ? (s.apart += n)
      : (s.apart > l_ && s.closing > 0.6 && (t1(e, t, r, i, s.closing), t1(t, e, -r, -i, s.closing)),
        (s.apart = 0)));
}
// 1963
function t1(e, t, n, r, i) {
  let a = -Math.sin(e.yaw) * n - Math.cos(e.yaw) * r,
    o = Math.cos(e.yaw) * n - Math.sin(e.yaw) * r;
  ((e.contactAge = 0),
    (e.contactSeat = t.seat),
    (e.contactSpeed = i),
    (e.contactSide = Math.abs(a) > 2.6 ? 0 : Math.sign(o)));
}
// 1971
var view = {
    frame: 0,
    clock: 0,
    delta: 1 / 60,
    frameMs: 16,
    stormClock: -1,
    seed: 1,
    phase: PHASE.Ready,
    phaseAge: 0,
    isLined: !1,
    leader: -1,
    winner: -1,
    storm: createStormSample(),
    cars: [],
    mine: void 0,
    closest: void 0,
  };
// 1988
var n1 = (e, t) =>
    !t || e.mode === MODE.Lifted || e.isTumbling
      ? 0
      : e === view.closest
        ? 1
        : e.share >= 0.5
          ? 0.62
          : e.share > 0
            ? 0.4
            : 0;
// 1998
function stepPoints(e) {
  view.closest = view.cars.find((e) => e.seat === view.leader && e.mode !== MODE.Lifted && !e.isTumbling);
  let t = view.phase === PHASE.Storm;
  for (let n of view.cars) {
    n.reading += (n1(n, t) - n.reading) * Math.min(1, e * 7);
    let { told: r } = n,
      i = n.points,
      a = rateFor(n.distance) * n.share;
    n.points =
      t && n.share > 0 && n.mode !== MODE.Lifted && !n.isTumbling
        ? Math.min(r, Math.max(i + e * a, r - a * 0.12))
        : r;
    let o = t && n.share > 0;
    (o && !n.wasPaid ? (n.run = 0) : o && (n.run += Math.max(0, n.points - i)), (n.wasPaid = o));
  }
}
// 2014
var canLook = () => !view.isLined && view.phase !== PHASE.Over;
// 2015
var dreadOf = (e) => {
    let t = 1 - Math.max(0, Math.min(1, (e.distance - 22) / 24));
    return e.mode === MODE.Ground ? t * t : 0;
  };
// 2019
var o1 = new Map();
// 2020
var s1;
// 2021
function createCarView(e) {
  return {
    entity: e,
    seat: 0,
    name: ``,
    paint: 0,
    body: 0,
    honkedAt: -10,
    honkAge: 99,
    isHornHeld: !1,
    isMine: !1,
    position: new Vector3(),
    velocity: new Vector3(),
    rotation: new Quaternion(),
    yaw: 0,
    yawRate: 0,
    steer: 0,
    speed: 0,
    slide: 0,
    mode: 0,
    modeAge: 0,
    isTumbling: !1,
    isRolling: !1,
    isBoosting: !1,
    isDrifting: !1,
    loose: 0,
    boost: 1,
    slamAge: 99,
    slamSide: 0,
    shovedAge: 99,
    shovedBy: -1,
    shovedSide: 1,
    blowAge: 99,
    struckAge: 9,
    struckSide: 1,
    contactAge: 99,
    contactSeat: -1,
    contactSpeed: 0,
    contactSide: 0,
    joinedX: 0,
    joinedZ: 0,
    leadX: 0,
    leadZ: 0,
    aimX: 0,
    aimZ: 0,
    told: 0,
    share: 0,
    points: 0,
    run: 0,
    wasPaid: !1,
    throws: 0,
    reading: 0,
    distance: 999,
    pitch: 0,
    roll: 0,
    pitchRate: 0,
    rollRate: 0,
    lastSpeed: 0,
    wheelTurn: 0,
    offset: new Vector3(),
    yawOffset: 0,
    carried: new Quaternion(),
    carriedAge: 9,
    carriedFor: 1,
    landedAge: 99,
    above: 0,
    falling: 0,
    rising: 0,
    climb: 0,
    isComingDown: !1,
    wasAt: new Vector3(),
    seenFrame: 0,
    isFresh: !0,
  };
}
// 2096
var J = new Vector3();
// 2097
var l1 = new Quaternion();
// 2098
var u1 = new Quaternion();
// 2099
var d1 = new Quaternion();
// 2100
var Y = new Vector3();
// 2101
var e0 = new Vector3();
// 2102
var t0 = new Vector3(0, 1, 0);
// 2103
var n0 = new Vector3(1, 0, 0);
// 2104
var r0 = new Vector3(0, 0, 1);
// 2105
var X = new Quaternion();
// 2106
var Z = new Quaternion();
// 2107
var i0 = (e) => e - Math.PI * 2 * Math.round(e / (Math.PI * 2));
// 2108
var Q = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  };
// 2112
function stepView(e, t) {
  let n = Math.min(t, 0.1);
  (view.frame++, (view.delta = n), (view.frameMs += (t * 1e3 - view.frameMs) * 0.05));
  let r = readGameSeconds(e);
  view.clock += n;
  let i = r - view.clock;
  Math.abs(i) > 0.25 ? (view.clock = r) : (view.clock += i * Math.min(1, n * 4));
  let a = view.clock,
    o = ir(e)?.get(D);
  ((view.stormClock = of(o, a)),
    o &&
      ((view.seed = o.seed),
      (view.phase = o.phase),
      (view.isLined = o.line !== LINE.Off),
      (view.phaseAge = a - o.phaseAt),
      (view.leader = o.leader),
      (view.winner = o.winner)));
  let s = o ? nr(o) : [],
    c = Math.max(0, view.stormClock);
  stormAt(view.seed, c, view.storm);
  let l = readLocalPlayer(e),
    [u] = l ? readControlled(e, l, V) : [];
  ((view.cars.length = 0),
    (view.mine = void 0),
    e !== s1 && o1.clear(),
    (s1 = e),
    readEach(e, ic, ([e, t, r], i) => {
      let o = o1.get(i);
      (o || ((o = createCarView(i)), o1.set(i, o)),
        (o.seenFrame = view.frame),
        (o.struckAge += n),
        (o.position.x -= o.joinedX),
        (o.position.z -= o.joinedZ),
        (o.joinedX = o.joinedZ = 0),
        (o.seat = t.seat),
        (o.name = t.name),
        (o.paint = t.paint),
        (o.body = t.body),
        (o.honkedAt = r.honkedAt),
        (o.honkAge = a - r.honkedAt),
        (o.isHornHeld = r.hornOffAt < r.honkedAt),
        (o.told = t.points),
        (o.share = PAY.shares[s.indexOf(t.seat)] ?? 0),
        (o.throws = t.throws),
        (o.isMine = i === u));
      let l = Math.min(0.45, Math.max(-0.05, a - e.at)),
        d = o.mode,
        f = o.isTumbling,
        p = o.yaw,
        m = o.isFresh;
      ((o.mode = e.mode),
        (o.modeAge = a - e.modeAt),
        (o.isTumbling = e.tumbleTurns !== 0),
        (o.isRolling = e.rolls !== 0),
        o.velocity.copy(e.velocity),
        (o.steer = e.steer),
        (o.isBoosting = e.isBoosting),
        (o.isDrifting = e.isDrifting),
        (o.loose = Math.max(0, e.loose - l)),
        (o.boost = e.boost),
        (o.slamAge = e.slamAt < 0 ? 99 : a - e.slamAt),
        (o.slamSide = e.slamSide),
        (o.blowAge += n),
        a - e.shovedAt < Math.min(0.6, o.shovedAge - 0.05) && (o.blowAge = 0),
        (o.shovedAge = a - e.shovedAt),
        (o.shovedBy = e.shovedBy),
        o.shovedAge < 0.2 && e.yawRate !== 0 && (o.shovedSide = Math.sign(e.yawRate)),
        (o.yawRate = e.yawRate));
      let h = e.yaw + e.yawRate * l;
      if (e.mode === MODE.Lifted) ridePlace(e, o.modeAge, view.seed, c, J);
      else {
        let t = e.yawRate * l * 0.5,
          n = Math.cos(t),
          r = Math.sin(t),
          { x: i, z: a } = e.velocity;
        (J.copy(e.position), (J.x += (i * n + a * r) * l), (J.z += (a * n - i * r) * l));
        let s = e.at - e.slamAt;
        if (e.slamAt >= 0 && s < SLAM.windUp && o.slamAge > SLAM.windUp && e.mode === MODE.Ground) {
          let t = (o.slamAge - SLAM.windUp) * SLAM.speed * e.slamSide;
          ((J.x += Math.cos(h) * t), (J.z += -Math.sin(h) * t));
        }
        e.mode === MODE.Air
          ? ((J.y += e.velocity.y * l - 0.5 * CAR.gravity * l * l), (J.y = Math.max(J.y, heightAt(J.x, J.z))))
          : (J.y = heightAt(J.x, J.z));
      }
      o.landedAge += n;
      let g = o.position.y;
      if (
        (d === MODE.Lifted && e.mode === MODE.Air && !m
          ? (o.rising = Math.max(0, Math.min(34, o.climb - e.velocity.y)))
          : (o.rising = e.mode === MODE.Air ? o.rising * Math.exp(-n * 7) : 0),
        d === MODE.Air && e.mode === MODE.Ground && !m
          ? ((o.above = Math.max(0, g - J.y)), (o.isComingDown = f))
          : e.mode !== MODE.Ground && ((o.above = 0), (o.isComingDown = !1)),
        o.above > 0 && ((o.falling += CAR.gravity * n), (o.above = Math.max(0, o.above - o.falling * n))),
        o.isFresh || o.wasAt.distanceToSquared(J) > 900)
      )
        (o.offset.set(0, 0, 0), (o.yawOffset = 0), (o.isFresh = !1));
      else {
        Y.copy(o.velocity).multiplyScalar(n);
        let t = o.position.x + Y.x - J.x,
          r = o.position.z + Y.z - J.z,
          i = o.position.y - J.y,
          a = Math.min(o.blowAge, o.struckAge) < 0.6,
          s = Math.exp(-n * (a ? (o.isMine ? 7 : 2.4) : o.isMine ? 16 : 7)),
          c = Math.hypot(t, r),
          l = c > c0 * 4 ? 0 : c > c0 ? s : Math.max(s, 1 - (o0 * n) / Math.max(c, 0.001));
        (o.offset.set(t * l, 0, r * l),
          (o.offset.y =
            e.mode === MODE.Ground ? o.above : (i + o.rising * n) * Math.exp(-n * (o.rising > 1 ? 5 : 9))),
          (o.yawOffset =
            i0(o.yaw + e.yawRate * n - h) *
            Math.exp(-n * (o.isComingDown || o.landedAge < 1.3 ? 3.4 : o.isMine ? 20 : 9))));
      }
      (o.wasAt.copy(J),
        o.position.copy(J).add(o.offset),
        (o.climb = (o.position.y - g) / Math.max(n, 0.004)),
        e.mode === MODE.Air &&
          (o.falling = Math.min(26, Math.max(4, (g - o.position.y) / Math.max(n, 0.004)))),
        (h += o.yawOffset),
        (o.yaw = h),
        l1.setFromAxisAngle(t0, p).invert().multiply(o.rotation),
        poseCar(o, e, n));
      let _ = blendPose(o, !m && d !== o.mode, n);
      o.isComingDown && o.above <= _ && ((o.isComingDown = !1), (o.landedAge = 0));
      let ee = o.position.x - view.storm.x,
        v = o.position.z - view.storm.z;
      ((o.distance = Math.sqrt(ee * ee + v * v)), view.cars.push(o), o.isMine && (view.mine = o));
    }));
  for (let [e, t] of o1) t.seenFrame !== view.frame && o1.delete(e);
  (stepContacts(view.cars, n), stepLunges(n), separate(view.cars, n), stepPoints(n));
}
// 2244
var o0 = 10;
// 2245
var s0 = 14;
// 2246
var c0 = 3;
// 2247
var l0 = 0.1;
// 2248
var u0 = 0.42;
// 2249
var d0 = 1.7;
// 2250
var ev = 0.3;
// 2251
var $ = { x: 0, z: 0, side: 1, across: 0, along: 0 };
// 2252
function aimAt(e, t, n) {
  let r = t.position.x + t.aimX - e.position.x,
    i = t.position.z + t.aimZ - e.position.z,
    a = Math.cos(e.yaw),
    o = Math.sin(e.yaw);
  (($.across = r * a - i * o), ($.along = -r * o - i * a), ($.side = Math.sign($.across) || 1));
  let s = Math.min(2.2, Math.max(0, Math.abs($.across) - sv - n)) * $.side,
    c = Math.min(2.4, Math.max(0, Math.abs($.along) - d0)) * Math.sign($.along);
  (($.x = a * s - o * c), ($.z = -o * s - a * c));
}
// 2262
function stepLunges(e) {
  for (let e of view.cars) e.aimX = e.aimZ = 0;
  for (let e of view.cars) {
    let t = e.blowAge;
    if (t > u0) continue;
    let n = view.cars.find((t) => t !== e && t.seat === e.shovedBy);
    if (!n || n.mode !== MODE.Ground) continue;
    let r = (t < l0 ? t : l0 * (1 - Q((t - l0) / 0.31999999999999995))) * 0.95;
    if (
      ((e.aimX -= e.velocity.x * r),
      (e.aimZ -= e.velocity.z * r),
      aimAt(n, e, 0),
      t < 0.12 && ((n.struckAge = t), (n.struckSide = $.side)),
      Math.hypot($.across, $.along) > 9)
    )
      continue;
    let i = t < l0 ? 1 : 1 - Q((t - l0) / 0.26);
    ((n.aimX += $.x * i), (n.aimZ += $.z * i));
  }
  for (let e of view.cars) {
    let t = e.slamAge - SLAM.windUp;
    if (e.mode !== MODE.Ground || e.struckAge < 0.6 || t < -0.3 || t > SLAM.lunge) continue;
    let n,
      r = 5.2;
    for (let t of view.cars) {
      if (t === e || t.mode !== MODE.Ground) continue;
      aimAt(e, t, 0);
      let i = Math.hypot($.across, $.along);
      $.side !== e.slamSide || Math.abs($.along) > 4 || i > r || ((n = t), (r = i));
    }
    if (!n) continue;
    aimAt(e, n, 0.35);
    let i = Q((t + ev) / 0.4);
    ((e.aimX += $.x * i), (e.aimZ += $.z * i));
  }
  for (let t of view.cars) {
    let n = Math.min(t.blowAge, t.struckAge) < 0.14,
      r = 1 - Math.exp(-e * (n ? 48 : 16)),
      i = Math.hypot(t.aimX - t.leadX, t.aimZ - t.leadZ),
      a = Math.min(r, (s0 * e) / Math.max(i, 0.001));
    ((t.leadX += (t.aimX - t.leadX) * a),
      (t.leadZ += (t.aimZ - t.leadZ) * a),
      (t.joinedX = t.leadX),
      (t.joinedZ = t.leadZ),
      (t.position.x += t.joinedX),
      (t.position.z += t.joinedZ));
  }
  for (let e of view.cars) {
    if (e.blowAge >= l0) continue;
    let t = view.cars.find((t) => t !== e && t.seat === e.shovedBy);
    t && t.mode === MODE.Ground && pushApart(t, e);
  }
}
// 2315
var rv = 1.2;
// 2316
var iv = ({ position: e, yaw: t }) => ({ x: e.x, z: e.z, yaw: t });
// 2317
function pushApart(e, t) {
  let n = rv,
    r = e.isMine ? 0.25 : t.isMine ? 0.75 : 0.5;
  for (let i = 0; i < 3 && n > 0; i++) {
    let i = Math.min(n, -overlap(iv(e), iv(t)));
    if (i <= 0) return;
    ((n -= i), ov(e, -pushAxis.x * i * r, -pushAxis.z * i * r), ov(t, pushAxis.x * i * (1 - r), pushAxis.z * i * (1 - r)));
  }
}
// 2326
function ov(e, t, n) {
  ((e.leadX += t),
    (e.leadZ += n),
    (e.joinedX = e.leadX),
    (e.joinedZ = e.leadZ),
    (e.position.x += t),
    (e.position.z += n));
}
// 2334
var sv = HALF_WIDTH * 2;
// 2335
var cv = [];
// 2336
function separate(e, t) {
  for (let [t, n] of e.entries()) {
    let e = (cv[t] ??= createBox());
    ((e.x = n.position.x),
      (e.y = n.position.y),
      (e.z = n.position.z),
      (e.vx = n.velocity.x),
      (e.vy = n.velocity.y),
      (e.vz = n.velocity.z),
      (e.yaw = n.yaw),
      (e.mode = n.mode),
      (e.gives = +!n.isMine));
  }
  bumpAll(cv, e.length, t, 9);
  for (let [t, n] of e.entries()) {
    let e = cv[t];
    ((n.position.x = e.x), (n.position.z = e.z));
  }
}
// 2355
function uv(e) {
  return e < 0 || e > 1.5
    ? 0
    : e < 0.09
      ? 0.86 * Q(e / 0.09)
      : e < 0.6
        ? 0.86 * (1 - ((e - 0.09) / 0.51) ** 1.6)
        : -0.17 * Math.sin((e - 0.6) * 12) * Math.exp((0.6 - e) * 4.5);
}
// 2364
function dv(e) {
  let t = e.blowAge;
  if (t > 1.1) return;
  let n = t < 0.16 ? Q(t / 0.16) : 1 - Q((t - 0.16) / 0.94),
    r = Math.sin(t * 95) * Math.exp(-t * 11);
  (X.setFromAxisAngle(t0, e.shovedSide * n * 0.42),
    Z.setFromAxisAngle(n0, -0.2 * n + r * 0.05),
    e.rotation.multiply(X).multiply(Z),
    Z.setFromAxisAngle(r0, r * 0.11),
    e.rotation.multiply(Z));
}
// 2375
function poseCar(e, t, n) {
  (Y.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)),
    e0.set(-Y.z, 0, Y.x),
    (e.speed = e.velocity.x * Y.x + e.velocity.z * Y.z),
    (e.slide = e.velocity.x * e0.x + e.velocity.z * e0.z));
  let r = (e.speed - e.lastSpeed) / Math.max(n, 0.004);
  ((e.lastSpeed = e.speed), (e.wheelTurn += (e.speed * n) / 0.4));
  let i = 0,
    a = 0;
  if (e.mode === MODE.Ground) {
    let { x: t, z: n } = e.position,
      o = heightAt(t + Y.x * 1.5, n + Y.z * 1.5),
      s = heightAt(t - Y.x * 1.5, n - Y.z * 1.5),
      c = heightAt(t + e0.x * 0.9, n + e0.z * 0.9),
      l = heightAt(t - e0.x * 0.9, n - e0.z * 0.9);
    ((i = Math.atan2(o - s, 3)),
      (a = Math.atan2(c - l, 1.8)),
      (i += Math.max(-0.085, Math.min(0.1, r * 0.0056))));
    let u = -e.yawRate * e.speed;
    if (
      ((a += Math.max(-0.16, Math.min(0.16, u * 0.007))),
      (a += Math.max(-0.1, Math.min(0.1, -e.slide * 0.014))),
      e.slamAge < SLAM.windUp)
    ) {
      let t = Q(e.slamAge / 0.42);
      a += e.slamSide * t * 0.42;
    } else e.slamAge < SLAM.windUp + SLAM.lunge && (a -= e.slamSide * 0.3);
    a +=
      e.shovedSide * uv(e.blowAge) +
      (function (e) {
        return e.struckAge > 0.9
          ? 0
          : e.struckSide * -0.24 * Math.sin(e.struckAge * 10.5) * Math.exp(-e.struckAge * 3.6);
      })(e);
    let d = dreadOf(e);
    if (d > 0.01) {
      let t = view.clock + e.seat * 3.7,
        n = Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1) + Math.sin(t * 17.1) * 0.45;
      ((a += n * d * 0.075), (i += Math.sin(t * 11.7 + 2) * Math.sin(t * 3.7) * d * 0.03));
    }
  } else
    e.mode === MODE.Air && t.tumbleTurns === 0
      ? ((i = Math.max(-0.5, Math.min(0.35, e.velocity.y * 0.02))),
        e.blowAge < 0.8 && t.rolls === 0 && (a = e.shovedSide * uv(e.blowAge)))
      : e.mode === MODE.Lifted && (a = e.shovedSide * uv(e.blowAge));
  e.pitchRate += ((i - e.pitch) * 120 - e.pitchRate * 12) * n;
  let o = e.blowAge < 0.7;
  if (
    ((e.rollRate += ((a - e.roll) * (o ? 700 : 105) - e.rollRate * (o ? 34 : 11)) * Math.min(n, 0.03)),
    (e.pitch += e.pitchRate * n),
    (e.roll += e.rollRate * n),
    e.rotation.setFromAxisAngle(t0, e.yaw),
    X.setFromAxisAngle(n0, e.pitch),
    Z.setFromAxisAngle(r0, e.roll),
    e.rotation.multiply(X).multiply(Z),
    e.mode === MODE.Lifted)
  ) {
    let t = Q(e.modeAge * 1.4);
    (X.setFromAxisAngle(r0, t * (0.5 + e.modeAge * 1.5)),
      Z.setFromAxisAngle(n0, t * Math.sin(e.modeAge * 1.2) * 0.6),
      e.rotation.multiply(X).multiply(Z));
  } else if (e.mode === MODE.Air && t.rolls !== 0) {
    let n = Math.min(1, e.modeAge / t.flightSeconds);
    (X.setFromAxisAngle(r0, t.rolls * Math.PI * 2 * (1 - (1 - n) ** 1.35)),
      Z.setFromAxisAngle(t0, t.rolls * Math.sin(n * Math.PI) * 0.5),
      e.rotation.multiply(Z).multiply(X));
  } else if (e.mode === MODE.Air && t.tumbleTurns !== 0) {
    let n = Math.min(1, e.modeAge / t.flightSeconds),
      r = 1 - (1 - n) ** 1.7;
    (X.setFromAxisAngle(n0, -r * t.tumbleTurns * Math.PI * 2),
      Z.setFromAxisAngle(r0, Math.sin(n * Math.PI) * 0.7 + n * n * (t.liftAngle > 0 ? 0.62 : -0.62)),
      e.rotation.multiply(X).multiply(Z),
      X.setFromAxisAngle(n0, n * n * 0.24),
      e.rotation.multiply(X));
  }
  t.rolls === 0 && dv(e);
}
// 2452
function blendPose(e, t, n) {
  t
    ? (d1.setFromAxisAngle(t0, e.yaw).invert().multiply(e.rotation).invert(),
      e.carried.copy(d1).multiply(l1),
      (e.carriedAge = 0),
      (e.carriedFor = e.mode === MODE.Air ? 0.8 : e.isComingDown ? 0.55 : 0.35))
    : (e.carriedAge += n);
  let r = 1 - Q(e.carriedAge / e.carriedFor);
  if (r <= 0) return 0;
  if ((e.rotation.multiply(u1.identity().slerp(e.carried, r)), e.mode === MODE.Ground)) {
    let { x: t, z: n } = e.rotation,
      i = Math.min(1, 2 * Math.sqrt((t * t + n * n) * Math.max(0, 1 - t * t - n * n))) * 0.8 * r;
    return ((e.position.y += Math.max(0, i - e.above)), i);
  }
  return 0;
}
// 2468
var ny = {};
// 2469
var ry = (e, t, n) => n === null || e - t >= (1e3 / n) * 0.88;
// 2470
var iy = { busy: 0, limit: 30 };
// 2471
function ay() {
  let e = window.requestAnimationFrame.bind(window),
    n = window.cancelAnimationFrame.bind(window),
    r = 1e9,
    i = -1 / 0,
    a = !1,
    o = new Map(),
    s = () => {
      a || ((a = !0), e(c));
    },
    c = (e) => {
      if (((a = !1), !ry(e, i, useSettings.getState().frameRateCap ?? iy.limit))) return s();
      i = e;
      let n = o;
      o = new Map();
      let r = performance.now();
      for (let [t, r] of n)
        if (n.delete(t)) {
          l = n;
          try {
            r(e);
          } catch (e) {
            reportError(e);
          }
        }
      iy.busy = performance.now() - r;
    },
    l = o;
  ((window.requestAnimationFrame = (e) => (o.set(++r, e), s(), r)),
    (window.cancelAnimationFrame = (e) => {
      if (e < 1e9) return n(e);
      (o.delete(e), l.delete(e));
    }),
    useSettings.subscribe((e, t) => {
      e.frameRateCap !== t.frameRateCap && setTimeout(() => window.dispatchEvent(new Event(`resize`)), 50);
    }));
}
// 2508
export {
  uc as $,
  tm as A,
  or as At,
  HALF_WIDTH as B,
  og as C,
  cn as Ct,
  rh as D,
  ir as Dt,
  sh as E,
  O as Et,
  TREE as F,
  ar as Ft,
  PAINTS as G,
  overlap as H,
  PROPS as I,
  rn as It,
  el as J,
  bodyOf as K,
  propBreaks as L,
  G as M,
  timesFor as Mt,
  dp as N,
  nr as Nt,
  em as O,
  ln as Ot,
  PROP as P,
  startPlace as Pt,
  rc as Q,
  propsNear as R,
  lg as S,
  LINE as St,
  rg as T,
  D as Tt,
  BODIES as U,
  pushAxis as V,
  il as W,
  V as X,
  tl as Y,
  tc as Z,
  sg as _,
  isRoad as _t,
  canLook as a,
  SLAM as at,
  ch as b,
  ROAD_HALF as bt,
  lh as c,
  CROP as ct,
  t_ as d,
  creekZ as dt,
  lc as et,
  ug as f,
  createFieldProbe as ft,
  tg as g,
  VERGE as gt,
  eg as h,
  squareAt as ht,
  dreadOf as i,
  CAR as it,
  K as j,
  sr as jt,
  nm as k,
  RINGS as kt,
  ih as l,
  bendOf as lt,
  ig as m,
  fieldAt as mt,
  ay as n,
  B as nt,
  view as o,
  createStormSample as ot,
  dh as p,
  FIELD_REPEAT as pt,
  paintOf as q,
  ny as r,
  MODE as rt,
  stepView as s,
  stormAt as st,
  iy as t,
  cc as tt,
  i_ as u,
  creekX as ut,
  r_ as v,
  roadDistance as vt,
  uh as w,
  PHASE as wt,
  ag as x,
  un as xt,
  e_ as y,
  heightAt as yt,
  HALF_LENGTH as z,
};

export { aimAt, canLook, createCarView, dreadOf, pushApart, separate, stepLunges, stepView, view };

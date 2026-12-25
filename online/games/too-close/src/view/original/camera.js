// Chase camera, line-up camera, "is this point worth drawing".
// Original picture code. The number above each piece is its line in the captured game.js.
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { canLook, dreadOf, view } from '../model.js';
import { MODE } from '../../sim/const.js';
import { isThreat } from './hud.js';
import { heightAt } from '../../sim/fields.js';
import { applyLook, freeLook, stepLook } from './look.js';

// 4059
var rig = {
    yaw: 0,
    yawRate: 0,
    boom: 8,
    height: 2.6,
    lift: 0,
    fov: 60,
    boosting: 0,
    gone: 0,
    wide: 0,
    shake: 0,
    dread: 0,
    isPlaced: !1,
    up: 0,
    foe: -1,
    foeUntil: 0,
    prey: -1,
    preyUntil: 0,
    aside: 0,
    side: 0,
    foeSide: 1,
    left: 0,
    leftSide: 1,
    doer: -1,
    trail: 0,
    line: 0,
    victim: -1,
    watch: 0,
    look: new Vector3(),
    eye: new Vector3(),
  };
// 4090
var vy = new Vector3();
// 4091
var yy = new Vector3();
// 4092
var by = new Vector3();
// 4093
var xy = new Vector3();
// 4094
var Sy = new Vector3();
// 4095
var Cy = new Vector3();
// 4096
var wy = 0.35;
// 4097
var Ty = 9.6;
// 4098
var Ey = 3.2;
// 4099
var e2 = 1.3;
// 4100
var t2 = 2.6;
// 4101
var n2 = 0.7;
// 4102
var r2 = 8;
// 4103
var i2 = 2.3;
// 4104
var a2 = 2.6;
// 4105
var o2 = new Quaternion();
// 4106
var s2 = (e) => e - Math.PI * 2 * Math.round(e / (Math.PI * 2));
// 4107
var c2 = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  };
// 4111
function chaseCamera(e, t) {
  let n = view.mine;
  if (!n) {
    (e.position.set(0, 7, 150), e.lookAt(view.storm.x, 34, view.storm.z), (rig.isPlaced = !1));
    return;
  }
  let { storm: r } = view,
    i = Math.hypot(n.velocity.x, n.velocity.z),
    a = n.mode === MODE.Ground,
    o = n.yaw,
    s = n.mode === MODE.Air && n.isTumbling;
  if (s) o = Math.atan2(-(r.x - n.position.x), -(r.z - n.position.z));
  else if (i > 5 && n.mode !== MODE.Lifted) {
    let e = s2(Math.atan2(-n.velocity.x, -n.velocity.z) - n.yaw);
    (Math.abs(e) < 1.9 || !a) && (o += e * (a ? 0.6 : 1));
  }
  let c = s2(Math.atan2(-(r.x - n.position.x), -(r.z - n.position.z)) - o),
    l = 1 - c2((n.distance - 45) / 110),
    u =
      Math.max(-0.8, Math.min(0.8, c * 0.62)) *
      (Math.abs(c) > 2.5 ? Math.max(0, 1 - (Math.abs(c) - 2.5) / 0.6) : 1) *
      (0.3 + 0.7 * l);
  n.position.distanceToSquared(Sy) > 900 && (rig.isPlaced = !1);
  let d = rig.isPlaced && !view.isLined;
  rig.isPlaced || ((rig.yaw = o + u), (rig.yawRate = 0));
  let f = s ? 3.4 : Ey - 0.6 * l;
  rig.yawRate += (s2(o + u - rig.yaw) * f * f - rig.yawRate * 2 * f) * Math.min(t, 0.05);
  let p = e2 + t2 * c2((Math.abs(s2(o + u - rig.yaw)) - 0.6) / 0.7);
  rig.yawRate = Math.max(-p, Math.min(p, rig.yawRate));
  let m = rig.yawRate * t;
  if (a && i > 5) {
    let e = s2(o - rig.yaw - m),
      n = Math.abs(e) - n2;
    n > 0 && (m += Math.sign(e) * n * (1 - Math.exp(-t * r2)));
  }
  rig.yaw += Math.max(-2.3 * t, Math.min(i2 * t, m));
  let { yaw: h } = rig;
  by.set(-Math.sin(h), 0, -Math.cos(h));
  let g = n.mode === MODE.Lifted;
  (xy.copy(n.position).sub(Sy),
    (!rig.isPlaced || xy.lengthSq() > 16) && xy.copy(n.velocity).multiplyScalar(t),
    Sy.copy(n.position));
  let _ = n.mode === MODE.Air && n.modeAge > 0.15 && !a;
  rig.up += (+!!g - rig.up) * Math.min(1, t * (g ? (n.shovedAge >= 0 && n.shovedAge < 1.3 ? 1.5 : 3.2) : 4));
  let v = 0;
  for (let e of view.cars) {
    if (e === n || e.mode === MODE.Lifted) continue;
    let t = e.position.x - n.position.x,
      r = e.position.z - n.position.z,
      i = -(t * by.x + r * by.z),
      a = Math.abs(t * by.z - r * by.x);
    v = Math.max(v, c2((i + 1) / 3) * c2((12 - i) / 3) * c2((4.6 - a) / 2.2));
  }
  let y =
    2.15 +
    Math.max(v * 1.3, view.clock < rig.foeUntil ? 0.8 + 1 * rig.trail : 0) -
    (view.clock < rig.preyUntil ? 0.6 * (1 - v) : 0);
  rig.height += (y - rig.height) * Math.min(1, t * (y < rig.height ? (a ? wy : 2) : v > 0.3 ? 4 : 2));
  for (let e of view.cars) e !== n && isThreat(e, n) && ((rig.foe = e.seat), (rig.foeUntil = view.clock + 0.7));
  let b = n.shovedAge >= 0 && n.shovedAge < 1.3;
  b && ((rig.foe = n.shovedBy), (rig.foeUntil = view.clock + 0.1));
  for (let e of view.cars) {
    if (e === n) continue;
    let t = e.shovedBy === n.seat && e.blowAge < 1.3;
    (t || isThreat(n, e)) && ((rig.prey = e.seat), (rig.preyUntil = view.clock + (t ? 0.1 : 0.5)));
  }
  let x =
      !(!b && view.cars.some((e) => e.seat === rig.prey && e.shovedBy === n.seat && e.blowAge < 1.3)) &&
      view.clock <= rig.foeUntil,
    S =
      (g && !b) || (!x && view.clock > rig.preyUntil)
        ? void 0
        : view.cars.find((e) => e.seat === (x ? rig.foe : rig.prey)),
    C = 0,
    w = 0;
  if (S) {
    let e = S.position.x - n.position.x,
      t = S.position.z - n.position.z;
    ((C = x ? Math.min(5, Math.max(0, -(e * by.x + t * by.z))) : 0),
      (w = Math.max(-6, Math.min(6, t * by.x - e * by.z))));
  }
  S && Math.abs(w) > 0.6 && (rig.foeSide = Math.sign(w));
  let T = c2((C - 0.8) / 3);
  rig.trail += ((x ? T : 0) - rig.trail) * Math.min(1, t * 6);
  let E = S ? w * 0.32 * (1 - T) - rig.foeSide * 2.8 * T : 0,
    D = e.aspect < 1 ? 0.4 : 1;
  ((rig.side += (E * D - rig.side) * Math.min(1, t * (S ? 3 : 2))),
    (rig.aside += (w * D - rig.aside) * Math.min(1, t * (S ? 3 : 1.8))));
  let O = (S ? C * 0.5 + (x ? 0.7 : 0.3) : 0) + 5.9 + i * 0.02 + (_ ? 2.5 : 0) + (s ? 2 : 0);
  ((rig.boom += (O - rig.boom) * Math.min(1, t * (a ? 1.4 : 4))),
    (rig.boosting = n.isBoosting && !g ? rig.boosting + t : 0));
  let k =
    rig.boosting > 0
      ? rig.boosting < 0.12
        ? (0.95 * rig.boosting) / 0.12
        : 0.5 + 0.45 * Math.exp((0.12 - rig.boosting) * 3.2)
      : 0;
  if (
    ((rig.gone += (k - rig.gone) * Math.min(1, t * (k > rig.gone ? 30 : 5))),
    vy.copy(n.position).addScaledVector(by, -rig.boom - rig.gone - Math.max(0, rig.height - 2.15) * 0.7),
    (vy.y += rig.height),
    yy.copy(n.position).addScaledVector(by, 7),
    (yy.y += 1.7 + l * 0.6 - Math.max(0, rig.height - 2.15) * 1.1),
    (vy.x -= by.z * rig.side),
    (vy.z += by.x * rig.side),
    (yy.x -= by.z * rig.aside * 0.3),
    (yy.z += by.x * rig.aside * 0.3),
    s)
  ) {
    let e = n.position.y - heightAt(n.position.x, n.position.z),
      t = Math.min(1, e / 12);
    ((vy.y -= t * 2.2), (yy.y += t * 1.5));
  }
  let A = b && n.shovedAge < 0.8 ? view.cars.find((e) => e.seat === n.shovedBy) : void 0;
  A && (rig.doer = A.seat);
  let j = A ?? (rig.left > 0.01 ? view.cars.find((e) => e.seat === rig.doer) : void 0),
    ee = j ? Math.hypot(n.position.x - j.position.x, n.position.z - j.position.z) : 0;
  rig.left += ((A && g ? 1 : 0) - rig.left) * Math.min(1, t * (A ? 9 : 3.2));
  let te = view.cars.find(
    (e) => e !== n && e.shovedBy === n.seat && e.mode === MODE.Lifted && e.blowAge < 2.6 && e.modeAge < 2,
  );
  te && (rig.victim = te.seat);
  let ne = rig.watch > 0.01 || te ? view.cars.find((e) => e.seat === rig.victim) : void 0;
  if (
    ((rig.watch += ((te && a && !b ? 1 : 0) - rig.watch) * Math.min(1, t * (te ? 3.5 : 1.6))),
    ne && rig.watch > 0.01)
  ) {
    let e = yy.distanceTo(vy);
    (by.copy(ne.position).sub(vy).setLength(e).add(vy), yy.lerp(by, 0.62 * D * c2(rig.watch)));
  }
  if (rig.up > 0.001) {
    let e = n.position.x - r.x,
      t = n.position.z - r.z,
      i = Math.hypot(e, t) || 1,
      a = c2(rig.up),
      o = n.modeAge * 0.9,
      s = 8.8 - Math.cos(o),
      c = 4.5,
      l = n.position.x + (e / i) * s + (t / i) * c,
      u = n.position.z + (t / i) * s - (e / i) * c;
    (vy.lerp(by.set(l, n.position.y + 3.4, u), a),
      yy.lerp(by.set(n.position.x - (e / i) * 1.6, n.position.y - 1.6, n.position.z - (t / i) * 1.6), a));
  }
  if (j && rig.left > 0.01) {
    let e = (n.position.x - j.position.x) / (ee || 1),
      t = (n.position.z - j.position.z) / (ee || 1);
    rig.left < 0.15 &&
      (rig.leftSide = Math.sign((view.storm.x - j.position.x) * t - (view.storm.z - j.position.z) * e) || 1);
    let r = c2(rig.left),
      i = Math.min(7.4, 10.5 - ee);
    (by.set(
      j.position.x - e * i + t * rig.leftSide * 2.6,
      j.position.y + 3.3,
      j.position.z - t * i - e * rig.leftSide * 2.6,
    ),
      vy.lerp(by, r),
      by.set(
        n.position.x * 0.6 + j.position.x * 0.4,
        n.position.y * 0.4 + j.position.y * 0.6 + 0.9,
        n.position.z * 0.6 + j.position.z * 0.4,
      ),
      yy.lerp(by, r));
  }
  let M = 0;
  for (let e of view.cars) {
    if (e === n || e.mode === MODE.Lifted) continue;
    let t = Math.hypot(e.position.x - vy.x, e.position.z - vy.z);
    t < 6.4 &&
      e.position.y < vy.y + 1 &&
      (M = Math.max(M, e.position.y + 1.4 + 2.5 * c2((6.4 - t) / 3.6) - vy.y));
  }
  ((rig.lift += (M - rig.lift) * Math.min(1, t * (M < rig.lift ? (a ? wy * 2 : 6) : 9))),
    (vy.y += rig.lift),
    (rig.isPlaced ||= (rig.eye.copy(vy), rig.look.copy(yy), !0)));
  let re = 1 - Math.exp(-t * (g ? 5 : 30 - rig.left * 18));
  (rig.eye.add(xy),
    rig.look.add(xy),
    rig.eye.distanceToSquared(vy) > 1600 && (rig.eye.copy(vy), rig.look.copy(yy)),
    rig.eye.lerp(vy, re),
    rig.look.lerp(yy, 1 - Math.exp(-t * (g ? 4 : 18))),
    Cy.copy(rig.eye).sub(n.position));
  let N = Ty + 1.9000000000000004 * Math.max(c2(rig.up), c2(rig.left), +!a);
  Cy.length() > N && rig.eye.copy(n.position).add(Cy.setLength(N));
  let ie = heightAt(rig.eye.x, rig.eye.z) + 0.8;
  (rig.eye.y < ie && (rig.eye.y = ie), (rig.dread += (dreadOf(n) - rig.dread) * Math.min(1, t * 4)));
  let { dread: ae } = rig,
    oe = l * l * 0.022 + ae * 0.055 * (g ? 0.3 : 1) + (g ? 0.012 : 0),
    se = n.shovedAge >= 0 && n.shovedAge < 0.5 ? (0.5 - n.shovedAge) * 0.6 : 0,
    ce =
      view.cars.reduce(
        (e, t) =>
          t !== n && t.shovedBy === n.seat && t.shovedAge >= 0 ? Math.max(e, 0.28 - t.shovedAge) : e,
        0,
      ) * 0.9,
    le = Math.max(0, 0.34 - n.landedAge) * 1.2,
    ue = oe + se + ce + le + (rig.boosting > 0 ? 0.007 + 0.045 * Math.max(0, 1 - rig.boosting / 0.16) : 0),
    de = view.clock;
  (e.position.copy(rig.eye),
    (e.position.x += Math.sin(de * 31) * ue * 0.6),
    (e.position.y += Math.sin(de * 37 + 1) * ue),
    e.lookAt(rig.look),
    d && e.quaternion.copy(o2.rotateTowards(e.quaternion, a2 * t)),
    o2.copy(e.quaternion));
  let fe = Math.sin(de * 2.3) * 0.6 + Math.sin(de * 5.1 + 2) * 0.4;
  ((e.position.x += fe * ae * 0.13),
    e.rotateZ(
      fe * ae * (g ? 0.006 : 0.022) +
        Math.sin(de * 23) * ue * 0.12 -
        Math.max(-0.05, Math.min(0.05, n.yawRate * 0.02)) * +!!a,
    ));
  let pe = 60 + Math.min(1, i / 34) * 8 + (g ? 6 : 0) + ae * (g ? 2 : 6);
  ((rig.fov += (pe - rig.fov) * Math.min(1, t * (a ? 1.5 : 4))),
    (rig.wide += ((rig.boosting > 0 ? 9 : 0) - rig.wide) * Math.min(1, t * (rig.boosting > 0 ? 14 : 3.5))));
  let me = Math.min(n.struckAge, n.blowAge);
  ((e.fov = rig.fov + rig.wide - 3.5 * c2(me / 0.06) * Math.max(0, 1 - me / 0.5) ** 2),
    (e.near = 0.2),
    (e.far = 7e3));
  let he = a ? -(n.velocity.x * Math.sin(n.yaw) + n.velocity.z * Math.cos(n.yaw)) : i;
  (stepLook(freeLook, t, canLook() && rig.line === 0, he),
    applyLook(e, n.position, freeLook),
    (rig.line = view.isLined ? 1 : Math.max(0, rig.line - t / 1.5)),
    rig.line > 0 && lineCamera(e, c2(rig.line)),
    e.aspect < 1 && !view.isLined && e.rotateX(-0.085),
    e.aspect < 1 && (e.fov = (Math.atan(Math.tan((e.fov * Math.PI) / 360) * 1.45) * 360) / Math.PI),
    view.isLined || keepInFrame(e, n.position, Math.max(c2(rig.up / 0.5), c2(rig.watch / 0.4))),
    e.updateProjectionMatrix(),
    e.updateMatrixWorld());
}
// 4339
var u2 = new Vector3();
// 4340
function keepInFrame(e, t, n) {
  if (n <= 0 || (e.updateMatrixWorld(), e.worldToLocal(u2.copy(t)), u2.z > -1)) return;
  let r = Math.tan((e.fov * Math.PI) / 360),
    i = (e, t, n) => {
      let r = Math.atan2(e, -u2.z);
      return Math.max(0, r - Math.atan(n)) + Math.min(0, r - Math.atan(t));
    };
  (e.rotateY(-i(u2.x, -0.6 * r * e.aspect, 0.6 * r * e.aspect) * n),
    e.rotateX(i(u2.y, -0.42 * r, 0.46 * r) * n));
}
// 4350
var f2 = new Vector3();
// 4351
var p2 = new Vector3();
// 4352
var m2 = new Quaternion();
// 4353
var h2 = 17;
// 4354
var g2 = new Matrix4();
// 4355
var _2 = new Vector3(0, 1, 0);
// 4356
function lineCamera(e, t) {
  let n = 1 / 0,
    r = -1 / 0,
    i = 0;
  for (let { position: e } of view.cars)
    ((n = Math.min(n, e.x)), (r = Math.max(r, e.x)), (i = Math.max(i, e.z)));
  let a = view.mine?.position.x ?? (n + r) / 2,
    o = Math.min(r - n, h2);
  ((r = Math.min(r, Math.max(n + o, a + o / 2))), (n = r - o));
  let s = r - n,
    c = e.aspect < 1,
    l = Math.max(7.4, c ? (s + 3.4) / (1.35 * e.aspect) : 2 + (s + 2.6) / 0.76),
    u = Math.max(0, 1.65 - e.aspect) * 0.5 * l,
    d = Math.sin(view.clock * 0.17);
  (f2.set((c ? (n + r) / 2 : r + 1.3 - (l - 2) * 0.69 + u) + d * 0.35, 0, i + l),
    (f2.y = heightAt(f2.x, f2.z) + 1.25 + s * 0.09),
    p2.set(f2.x - (c ? 0 : 0.8), f2.y + (c ? 2.7 : 1.35 - s * 0.012) + d * 0.05, f2.z - 10),
    m2.setFromRotationMatrix(g2.lookAt(f2, p2, _2)),
    e.position.lerp(f2, t),
    e.quaternion.slerp(m2, t),
    (e.fov += (50 - e.fov) * t));
}
// 4378
var y2 = new Vector3();
// 4379
var lens = {};
// 4380
function isWorthDrawing(e, t, n) {
  let { camera: r } = lens;
  if (!r) return !0;
  if ((y2.set(e, t, n).project(r), Math.abs(y2.x) > 0.95 || Math.abs(y2.y) > 1.2 || y2.z > 1)) return !1;
  let { storm: i } = view,
    a = e - r.position.x,
    o = n - r.position.z,
    s = Math.hypot(a, o) || 1,
    c = i.x - r.position.x,
    l = i.z - r.position.z,
    u = (c * a + l * o) / s,
    d = Math.abs(c * o - l * a) / s;
  return !(u > 0 && u < s - 8 && d < 13);
}

export { chaseCamera, isWorthDrawing, lens, lineCamera };

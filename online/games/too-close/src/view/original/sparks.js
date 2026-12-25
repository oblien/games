// Sparks, scrapes, dust and debris of cars touching each other.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Color, Vector3 } from 'three/webgpu';
import { MODE } from '../../sim/const.js';
import { heightAt, isRoad } from '../../sim/fields.js';
import { C7, T7, _7, b7, dirtOf, e9, flashes, groundKind, h7, puff, r9, rw, uS, v7, w7, wx, x7 } from './cars.js';
import { view } from '../model.js';
import { bodyStates } from './damage.js';
import { drawnCar, liveModel } from './fleet.js';
import { HALF_LENGTH, HALF_WIDTH, overlap, pushAxis } from '../../sim/bump.js';
import { paintColor } from './hud.js';

// 10070
var tO = new Vector3();
// 10071
var nO = new Vector3();
// 10072
var rO = new Vector3();
// 10073
var iO = new WeakMap();
// 10074
var aO = new Color();
// 10075
var oO = (e) => (Math.random() - 0.5) * 2 * e;
// 10076
var sO = { x: 0, y: 0, z: 0 };
// 10077
function cO(e, t) {
  let n = Math.hypot(e.velocity.x, e.velocity.z);
  if (e.mode !== MODE.Ground || n < 5) return t;
  let r = isRoad(e.position.x, e.position.z),
    i = Math.min(1, Math.abs(e.slide) / 9),
    a = (r ? 48 : 34) * Math.min(1, n / 30) * (1 + dirtOf(e.entity).power * 0.9) + i * 40;
  ((t += a * view.delta),
    nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)),
    rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)));
  let o = groundKind(e.position.x, e.position.z);
  for (
    sO.x = e.velocity.x + rO.x * Math.sign(e.slide) * i * 7,
      sO.z = e.velocity.z + rO.z * Math.sign(e.slide) * i * 7;
    t >= 1;
  )
    (t--,
      tO
        .copy(e.position)
        .addScaledVector(nO, 1.5 + oO(0.2))
        .addScaledVector(rO, Math.random() < 0.5 ? -0.85 : 0.85),
      wx(tO.x, heightAt(tO.x, tO.z), tO.z, sO, i, o));
  return t;
}
// 10100
function lO(e, t) {
  let n = Math.hypot(e.velocity.x, e.velocity.z);
  if (e.mode !== MODE.Ground || n < 6 || (view.mine && e.position.distanceToSquared(view.mine.position) > 8100))
    return 0;
  let r = Math.max(0, 1 - e.landedAge / 1.3),
    i = Math.max(Math.min(1, Math.max(0, (Math.abs(e.slide) - 2.5) / 9)), e.isDrifting ? 0.6 : 0),
    a = dirtOf(e.entity).power * 0.42,
    o = Math.max(r, i * 0.75, a);
  if ((t += (o * 130 + r * 130 + Math.max(0, n - 14) * 0.35) * view.delta) < 1) return t;
  let s = Math.cos(e.yaw),
    c = Math.sin(e.yaw),
    l = groundKind(e.position.x, e.position.z);
  for (; t >= 1;) {
    t--;
    let n = Math.random() < 0.3 + r * 0.2 ? -1.36 : 1.32,
      a = Math.random() < 0.5 ? -0.9 : 0.9,
      u = Math.sign(e.slide) * i * (2 + Math.random() * 4);
    ((sO.x = e.velocity.x * (0.4 + o * 0.6) + s * u),
      (sO.z = e.velocity.z * (0.4 + o * 0.6) - c * u),
      l.isPaved &&
        r > 0.3 &&
        Math.random() < 0.6 &&
        uO(
          e.position.x + s * a * 0.6 + c * 2.1,
          e.position.y,
          e.position.z - c * a * 0.6 + s * 2.1,
          e,
          1,
          2.5,
        ),
      h7(
        e.position.x + s * a + c * n,
        e.position.y,
        e.position.z - c * a + s * n,
        sO,
        Math.max(0.2, o),
        l,
      ));
  }
  return t;
}
// 10141
function uO(e, t, n, r, i, a) {
  let o = heightAt(e, n);
  for (let s = 0; s < i; s++) {
    let i = 0.35 + Math.random() * 0.8;
    flashes.add(
      e + oO(0.4),
      t + 0.08,
      n + oO(0.4),
      r.velocity.x * i + oO(a),
      0.8 + Math.random() * a * 0.7,
      r.velocity.z * i + oO(a),
      0.2 + Math.random() * 0.5,
      0.55 + Math.random() * 0.8,
      0.009 + Math.random() ** 3 * 0.014,
      o,
    );
  }
}
// 10159
function dropPart(e) {
  let {
      corner: t,
      much: n,
      age: r,
      isHung: i,
    } = (function (e) {
      let t = bodyStates.get(e);
      return {
        corner: t?.bent ?? 0,
        much: t?.corners[t.bent] ?? 0,
        age: t?.bentAge ?? 99,
        isHung: !!t?.hangRear,
      };
    })(e.entity),
    a = Math.hypot(e.velocity.x, e.velocity.z);
  if (r > 2.6 || n <= 0 || e.mode !== MODE.Ground || a < 8) return;
  let o = 1 - r / 2.6,
    s = t % 2 ? 0.92 : -0.92,
    c = (t) => {
      tO.set(
        e.position.x + Math.cos(e.yaw) * s + Math.sin(e.yaw) * t,
        e.position.y,
        e.position.z - Math.sin(e.yaw) * s + Math.cos(e.yaw) * t,
      );
    };
  (Math.random() < view.delta * 46 * (0.35 + o) &&
    (c((t > 1 ? 1.32 : -1.36) + 0.35), r9(tO.x, tO.y + 0.75, tO.z, e.velocity, o)),
    t < 2 ||
      !i ||
      r > 1.6 ||
      !isRoad(e.position.x, e.position.z) ||
      Math.random() > view.delta * 80 ||
      (c(2.15), uO(tO.x, tO.y, tO.z, e, 2, 2)));
}
// 10194
var fO = new Vector3();
// 10195
var pO = { x: 0, y: 0, z: 0 };
// 10196
function scrape(e, t) {
  let n = dirtOf(e.entity);
  if (n.power + n.kick <= 0) return 0;
  let r = drawnCar(e.entity);
  if (!r) return 0;
  (nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)), rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)));
  let i = heightAt(e.position.x, e.position.z),
    a = (t) => {
      for (let [n, a, o] of rw) {
        fO.set(n, a, o + 0.1).applyMatrix4(r);
        for (let n = 0; n < 11 * t; n++) {
          let t = 3 + Math.random() ** 2 * 13;
          flashes.add(
            fO.x,
            fO.y,
            fO.z,
            e.velocity.x * 0.85 + nO.x * t + oO(1.5),
            oO(1) + Math.random() * 2.4,
            e.velocity.z * 0.85 + nO.z * t + oO(1.5),
            0.16 + Math.random() ** 2 * 0.55,
            0.6 + Math.random() * 0.8,
            0.007 + Math.random() ** 3 * 0.012,
            i,
          );
        }
        for (let n = 0; n < 3 * t; n++) T7(fO.x, fO.y, fO.z, e.velocity, nO, 0.5 + t * 0.35);
      }
    };
  n.isPressed ? a(1) : n.isCough && a(0.45);
  let o = e.mode === MODE.Ground;
  if (n.isPressed && o) {
    let t = groundKind(e.position.x, e.position.z);
    for (let n of [-0.88, 0.88])
      (tO.copy(e.position).addScaledVector(rO, n).addScaledVector(nO, 1.5),
        w7(
          tO.x,
          heightAt(tO.x, tO.z),
          tO.z,
          e.velocity,
          nO,
          { x: rO.x * Math.sign(n), z: rO.z * Math.sign(n) },
          t,
        ));
  }
  for (t += view.delta * n.power * 78; t >= 1;) {
    t--;
    let n = Math.random(),
      [a, s, c] = rw[Math.random() < 0.5 ? 0 : 1];
    if (n < 0.24) {
      fO.set(a, s, c + 0.3).applyMatrix4(r);
      let t = 2 + Math.random() ** 2 * 11;
      flashes.add(
        fO.x,
        fO.y,
        fO.z,
        e.velocity.x * 0.88 + nO.x * t + oO(0.9),
        oO(0.7) + Math.random() * 1.1,
        e.velocity.z * 0.88 + nO.z * t + oO(0.9),
        0.12 + Math.random() ** 2 * 0.5,
        0.5 + Math.random() * 0.7,
        0.006 + Math.random() ** 3 * 0.009,
        i,
      );
    } else if (n < 0.32)
      (fO.set(a, s, c + 0.9).applyMatrix4(r), T7(fO.x, fO.y, fO.z, e.velocity, nO, 0.45));
    else if (o) {
      let t = Math.random() < 0.5 ? -1 : 1;
      (tO
        .copy(e.position)
        .addScaledVector(rO, t * 1.02)
        .addScaledVector(nO, 0.4 + oO(1.6)),
        (pO.x = e.velocity.x * 0.87 + rO.x * t * (1.2 + Math.random() * 2)),
        (pO.z = e.velocity.z * 0.87 + rO.z * t * (1.2 + Math.random() * 2)),
        e9(tO.x, i, tO.z, pO, groundKind(tO.x, tO.z)));
    }
  }
  return t;
}
// 10274
var touch = { x: 0, y: 0, z: 0, nx: 0, nz: 0, bx: 0, bz: 0, long: 0, ground: 0, gap: 0 };
// 10275
var hO = { x: 0, z: 0 };
// 10276
function gO({ position: e, yaw: t }) {
  let n = Math.cos(t),
    r = Math.sin(t),
    i = hO.x - e.x,
    a = hO.z - e.z,
    o = Math.max(-HALF_WIDTH, Math.min(HALF_WIDTH, i * n - a * r)),
    s = Math.max(-HALF_LENGTH, Math.min(HALF_LENGTH, i * r + a * n));
  ((hO.x = e.x + o * n + s * r), (hO.z = e.z - o * r + s * n));
}
// 10285
var _O = { x: 0, z: 0, yaw: 0 };
// 10286
var vO = { x: 0, z: 0, yaw: 0 };
// 10287
function findTouch(e, t) {
  (Object.assign(_O, { x: e.position.x, z: e.position.z, yaw: e.yaw }),
    Object.assign(vO, { x: t.position.x, z: t.position.z, yaw: t.yaw }),
    (touch.gap = -overlap(_O, vO)),
    (touch.nx = pushAxis.x),
    (touch.nz = pushAxis.z));
  let n = Math.hypot(_O.x - vO.x, _O.z - vO.z);
  ((hO.x = (_O.x + vO.x) / 2), (hO.z = (_O.z + vO.z) / 2));
  for (let n = 0; n < 3; n++) (gO(t), (touch.x = hO.x), (touch.z = hO.z), gO(e));
  ((touch.x = (touch.x + hO.x) / 2),
    (touch.z = (touch.z + hO.z) / 2),
    (touch.y = Math.min(e.position.y, t.position.y)),
    (touch.ground = heightAt(touch.x, touch.z)));
  let r = e.velocity.x * touch.nz - e.velocity.z * touch.nx > 0 ? 1 : -1;
  return (
    (touch.bx = -touch.nz * r),
    (touch.bz = touch.nx * r),
    (touch.long = 0.35 + Math.abs(touch.bx * Math.sin(t.yaw) + touch.bz * Math.cos(t.yaw)) * 1.15),
    n
  );
}
// 10308
function bO(e, t) {
  for (let n = 0; n < t; n++) {
    let t = Math.random(),
      n = t < 0.28,
      r = t > 0.72,
      i = n || r ? oO(touch.long) : touch.long * (0.75 + Math.random() * 0.35),
      a = 2 + Math.random() ** 1.4 * 17,
      o = oO(0.22) * a + oO(1.6);
    flashes.add(
      touch.x + touch.bx * i + touch.nx * oO(0.08),
      touch.y + (n ? 1.02 : r ? 0.42 : 0.5 + Math.random() * 0.5),
      touch.z + touch.bz * i + touch.nz * oO(0.08),
      e.velocity.x * 0.9 + touch.bx * a + touch.nx * o,
      n ? 1 + Math.random() ** 2 * 6 : r ? -1 - Math.random() * 2 : oO(1.4) + Math.random() ** 3 * 4,
      e.velocity.z * 0.9 + touch.bz * a + touch.nz * o,
      0.08 + Math.random() ** 2.2 * 0.5,
      0.55 + Math.random() ** 2 * 0.9,
      0.008 + Math.random() ** 3 * 0.014,
      touch.ground,
    );
  }
}
// 10330
function xO(e) {
  for (let t = 0; t < 150; t++) {
    let t = oO(touch.long),
      n = oO(1.45),
      r = 4 + Math.random() ** 1.6 * 13,
      i = Math.sin(n) * r,
      a = oO(2.6);
    flashes.add(
      touch.x + touch.bx * t,
      touch.y + 0.75 + Math.random() * 0.45,
      touch.z + touch.bz * t,
      e.velocity.x * 0.95 + touch.bx * i + touch.nx * a,
      1 + Math.cos(n) * r * 0.75,
      e.velocity.z * 0.95 + touch.bz * i + touch.nz * a,
      0.12 + Math.random() ** 1.5 * 0.5,
      1.4 + Math.random() * 1.2,
      0.018 + Math.random() ** 2 * 0.03,
      touch.ground,
    );
  }
}
// 10351
function slamHit(e) {
  let t = view.cars.find((t) => t.seat === e.shovedBy);
  t &&
    (findTouch(e, t),
    touch.gap < 1 && (bO(e, 70), xO(e), uS(touch.x, touch.y + 0.85, touch.z, touch.bx, touch.bz, touch.long, 14, !0)),
    b7(touch, e.velocity),
    aO.set(paintColor(t.paint)),
    _7(touch.x, touch.y + 0.75, touch.z, e.velocity, touch, [aO.r, aO.g, aO.b]),
    aO.set(paintColor(e.paint)),
    _7(touch.x, touch.y + 0.75, touch.z, e.velocity, touch, [aO.r, aO.g, aO.b]),
    v7(liveModel(e), e, touch, [aO.r, aO.g, aO.b]),
    x7(touch, touch.y, e.velocity, e),
    x7(touch, touch.y, t.velocity, t),
    C7(e, touch, 1));
}
// 10366
function clash(e, t) {
  (findTouch(e, t), bO(e, 50), C7(e, touch, 0.6));
}
// 10369
function wO(e, t) {
  for (let n = 0; n < 6 * t; n++) {
    let n = Math.random() * Math.PI * 2;
    puff(
      e.position.x + Math.cos(n),
      e.position.y + 0.2,
      e.position.z + Math.sin(n),
      e.velocity.x * 0.35 + Math.cos(n) * 6 * t,
      1 + Math.random() * 2.5 * t,
      e.velocity.z * 0.35 + Math.sin(n) * 6 * t,
      1 + Math.random(),
      1.4 + t * 0.7,
      0.5,
      0,
      1.15,
    );
  }
}
// 10387
var lastScrape = 99;
export function set_lastScrape(value) {
  return (lastScrape = value);
}

export { bO, cO, clash, dropPart, findTouch, iO, lO, lastScrape, nO, oO, rO, sO, scrape, slamHit, tO, touch, uO, wO };

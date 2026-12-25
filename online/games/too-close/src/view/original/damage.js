// Number plates and names on the cars, dents and hanging parts.
// Original picture code. The number above each piece is its line in the captured game.js.
import { CanvasTexture, Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { Eb, aC, cE, o8, readCarModel, x8 } from './cars.js';
import { MODE, SLAM, bodyOf } from '../../sim/const.js';
import { e1 } from './model-data.js';
import { view } from '../model.js';

// 9437
var wE = [`17`, `4`, `88`, `31`, `9`, `52`, `66`, `23`, `71`, `5`, `40`, `12`];
// 9438
function TE(e) {
  e &&
    ((e.fillStyle = `#000`),
    e.fillRect(0, 0, 1024, 768),
    (e.fillStyle = `#fff`),
    (e.font = `800 218px Archivo, 'Arial Narrow', Arial, sans-serif`),
    (e.textAlign = `center`),
    (e.textBaseline = `middle`),
    wE.forEach((t, n) => e.fillText(t, (n % 4) * 256 + 128, Math.floor(n / 4) * 256 + 142, 230)));
}
// 9448
function EE() {
  let e = document.createElement(`canvas`);
  ((e.width = 1024), (e.height = 768), TE(e.getContext(`2d`)));
  let t = new CanvasTexture(e);
  return ((t.anisotropy = 8), t);
}
// 9454
var eD = [
  `NO BRAKES`,
  `SOLD AS IS`,
  `STILL RUNS`,
  `MIND THE HAIL`,
  `FRESH EGGS`,
  `HAY FOR SALE`,
  `WASH ME`,
  `NOT INSURED`,
];
// 9464
function createPlates(e) {
  let t = document.createElement(`canvas`),
    n = e ? 768 : 0;
  ((t.width = 1024), (t.height = n + 1280));
  let r = t.getContext(`2d`);
  e && TE(r);
  let i = new CanvasTexture(t);
  ((i.flipY = !e), (i.anisotropy = 8));
  let a = [],
    o = (e, t, i) => {
      if (!r) return;
      let a = (e % 2) * 512,
        o = n + Math.floor(e / 2) * 128;
      ((r.fillStyle = `#000`),
        r.fillRect(a, o, 512, 128),
        i && ((r.fillStyle = `#0f0`), r.fillRect(a + 14, o + 14, 484, 100)),
        (r.fillStyle = i ? `#ff0` : `#f00`),
        (r.font = `800 ${i ? 74 : 104}px Archivo, 'Arial Narrow', Arial, sans-serif`),
        (r.textAlign = `center`),
        (r.textBaseline = `middle`));
      let s = i ? t : cE(t, (e) => r.measureText(e).width, 678);
      r.fillText(s, a + 256, o + 70, 452);
    };
  return (
    eD.forEach((e, t) => o(t, e, !0)),
    {
      texture: i,
      name(e, t) {
        a[e] !== t && ((a[e] = t), o(8 + e, t.toUpperCase(), !1), (i.needsUpdate = !0));
      },
    }
  );
}
// 9497
var CAR_FILES = {
    wagon: {
      model: new URL('./assets/wagon-0xNffIXA.bin', `` + import.meta.url)
        .href,
      lines: new URL('./assets/wagon-BH-Z6kVj.png', `` + import.meta.url)
        .href,
      fit: {
        number: [-0.2, 0.862, 0.4],
        gate: [0, 0],
        plate: 0.828,
        out: [1.7, 9],
        name: [1.505, 0.46],
        wipers: {
          front: [
            [-0.5, 1.08, 0.46],
            [0.12, 1.08, 0.46],
          ],
          rear: [0.05, 1.115, 0.42],
        },
      },
    },
    pickup: {
      model: new URL('./assets/pickup-BkrKW_o2.bin', `` + import.meta.url)
        .href,
      lines: new URL('./assets/pickup-DT7jmBZg.png', `` + import.meta.url)
        .href,
      fit: {
        number: [-0.05, 0.8, 0.48],
        gate: [0.825, 0.4],
        plate: 0.535,
        out: [1.72, 0.76],
        name: [1.52, 0.42],
        wipers: {
          front: [
            [-0.5, 1.09, 0.46],
            [0.12, 1.09, 0.46],
          ],
          rear: [0, -9, 0],
        },
      },
    },
    hatch: {
      model: new URL('./assets/hatch-BPMMdlxi.bin', `` + import.meta.url)
        .href,
      lines: new URL('./assets/hatch-q_XJ-641.png', `` + import.meta.url)
        .href,
      fit: {
        number: [-0.08, 0.86, 0.42],
        gate: [0, 0],
        plate: 0.852,
        out: [1.57, 9],
        name: [1.395, 0.4],
        wipers: {
          front: [
            [-0.5, 1.05, 0.4],
            [0.1, 1.05, 0.4],
          ],
          rear: [0, 1.08, 0.34],
        },
      },
    },
  };
// 9559
var WHEEL_FILE = './assets/wheel-CyIAZG06.bin';
// 9560
{
  let e = [...Object.values(CAR_FILES).map(({ model: e }) => e), WHEEL_FILE];
  if (typeof Worker < `u`) for (let t of e) x8.set(t, readCarModel(t));
};
// 9564
var modelOf = (e) => bodyOf(e.body).model;
// 9565
var aD = {};
// 9566
var oD = 0.2;
// 9567
var sD = 0.4;
// 9568
var freshDamage = (e) => ({
    front: 0,
    rear: 0,
    left: 0,
    right: 0,
    hangFront: 0,
    hangRear: 0,
    corners: [0, 0, 0, 0],
    rubbed: 0,
    rubbedBy: 0,
    load: 0,
    loadRate: 0,
    loadTo: 0,
    bentAge: 99,
    bent: 0,
    mud: e,
    shovedAge: 99,
    slamAge: 99,
    mode: 0,
    isFalling: !1,
    heave: 0,
    heaveRate: 0,
    hop: 0,
    hopRate: 0,
    sway: 0,
    swayRate: 0,
    nod: 0,
    nodRate: 0,
    door: 0,
    doorRate: 0,
    doorSide: 0,
    isPaneOut: !1,
    isBare: !1,
    ride: Eb(),
    drawn: new Matrix4(),
    ground: 0,
    groundRate: 0,
    look: 0,
    lean: 0,
    leanRate: 0,
    pitch: 0,
    pitchRate: 0,
    brace: 0,
    minds: 0,
    paceWas: 0,
    open: 0,
    openRate: 0,
    cups: 0,
    headTurn: 0,
    headTip: 0,
    foot: e1,
    seed: 0,
    paint: 0,
    body: 0,
  });
// 9623
var bodyStates = new Map();
// 9624
var uD = [];
// 9625
var dD = [];
// 9626
function fD(e, t, n, r) {
  let i = t.corners[n] ?? 0,
    a = i + Math.max(0, 0.82 - i) * r;
  if (((t.corners[n] = a), a < 0.45)) return;
  ((t.bent = n), (t.bentAge = 0), i < 0.45 && dD.push({ car: e, corner: n }));
  let o = n % 2 == 0;
  (n > 1 && a > 0.52 && !t.hangRear && (t.hangRear = o ? -0.2 : 0.2),
    n < 2 && a > 0.7 && !t.hangFront && (t.hangFront = o ? -0.17 : 0.17));
}
// 9635
function dent(e, t, n, r, i) {
  let a = (e, t) => e + (1 - e) * t * 0.7;
  if (
    (Math.abs(n) > 1.6 &&
      (n < 0 ? (e.front = a(e.front, r)) : (e.rear = a(e.rear, r)),
      e.front > 0.6 && !e.hangFront && (e.hangFront = t < 0 ? -0.27 : 0.27),
      e.rear > 0.6 && !e.hangRear && (e.hangRear = t < 0 ? -0.3 : 0.3)),
    Math.abs(t) < 0.35)
  )
    return;
  let o = t < 0 ? e.left : e.right,
    s = a(o, r);
  if ((t < 0 ? (e.left = s) : (e.right = s), !i)) return;
  let c = (e) => o < e && s >= e,
    l = c(aC.pane) || c(aC.next);
  (l || c(aC.trim)) && uD.push({ car: i, side: Math.sign(t), isPane: l });
}
// 9652
var recentHits = [];
// 9653
function hD(e, t, n) {
  let r = n ? 1 : 0.45;
  ((t.heaveRate -= 2.6 * r),
    (t.hopRate = 3.9 * r),
    (t.swayRate += (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 1.6) * r),
    (t.nodRate += (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random()) * r));
  let i = n && !t.isBare;
  if ((recentHits.push({ car: e, x: o8.x, y: o8.y, z: o8.z, hard: n ? 1 : 0.3, lost: i ? modelOf(e) : void 0 }), !n))
    return;
  _D.copy(o8).sub(e.position).applyQuaternion(xD.copy(e.rotation).invert());
  let a = Math.sign(_D.x) || 1;
  (dent(t, a, -2, 0.95),
    dent(t, a, 2, 0.95),
    fD(e, t, a < 0 ? 0 : 1, 0.6),
    fD(e, t, a < 0 ? 2 : 3, 0.6),
    (t.doorSide ||= a),
    (t.doorRate = 7),
    (t.isPaneOut = t.isBare = !0));
}
// 9672
function dentFrom(e, t, n, r) {
  let i = (t, n) => {
      let r = Math.atan2(-(t - e.position.x), -(n - e.position.z)) - e.yaw;
      return r - Math.PI * 2 * Math.round(r / (Math.PI * 2));
    },
    { storm: a } = view,
    o = i(a.x, a.z),
    s,
    c = 7.5,
    l = 0;
  for (let t of view.cars) {
    if (t === e) continue;
    let n = Math.hypot(t.position.x - e.position.x, t.position.z - e.position.z);
    if (n > c) continue;
    let r = i(t.position.x, t.position.z);
    Math.abs(r) > 2.1 ||
      Math.abs(r) < 0.35 ||
      ((c = n), (s = t), (l = t.slamAge < SLAM.windUp + SLAM.lunge && n < 6 ? -Math.sign(r) : 0));
  }
  (e.slamAge < SLAM.windUp + SLAM.lunge && (l = e.slamSide),
    (t.minds =
      s && (l || Math.sin(view.clock * 0.9 + e.seat * 2.1) > -0.35) ? 0.35 : Math.max(0, t.minds - r)));
  let u = s && t.minds > 0 ? i(s.position.x, s.position.z) : o;
  t.look += (Math.max(-1.3, Math.min(1.3, u)) - t.look) * Math.min(1, r * (l ? 11 : 5));
  let d = e.mode !== MODE.Ground;
  t.brace += ((l || d ? 1 : 0) - t.brace) * Math.min(1, r * 9);
  let f = r > 0.002 ? Math.max(-14, Math.min(14, (n - t.paceWas) / r)) : 0;
  t.paceWas = n;
  let p = (d ? 0 : Math.max(-0.2, Math.min(0.2, e.yawRate * e.speed * 0.011))) - l * 0.24 * t.brace,
    m = Math.max(-0.05, Math.min(0.16, -f * 0.01)) - t.brace * 0.05 - t.heave * 0.6;
  return (
    (t.leanRate += ((p - t.lean) * 90 - t.leanRate * 11) * r),
    (t.lean = Math.max(-0.42, Math.min(0.42, t.lean + t.leanRate * r))),
    (t.pitchRate += ((m - t.pitch) * 80 - t.pitchRate * 11) * r),
    (t.pitch = Math.max(-0.12, Math.min(0.3, t.pitch + t.pitchRate * r))),
    o
  );
}
// 9710
var _D = new Vector3();
// 9711
var vD = new Vector3();
// 9712
var yD = [];
// 9713
var bD = [];
// 9714
var xD = new Quaternion();

export { CAR_FILES, EE, WHEEL_FILE, _D, aD, bD, bodyStates, createPlates, dD, dent, dentFrom, fD, freshDamage, hD, modelOf, oD, recentHits, sD, uD, vD, xD, yD };

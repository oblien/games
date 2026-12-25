import { Color as B, InstancedMesh as to, OctahedronGeometry as mc, MeshBasicMaterial as Ri, SphereGeometry as vc, Object3D as nr, PointLight as au, TorusGeometry as yc, BufferAttribute as ai, Mesh as ga, BufferGeometry as Si, Vector3 as z, IcosahedronGeometry as pc, PlaneGeometry as hc, MeshStandardMaterial as Ac, Quaternion as R } from 'three';
import { gh, W, ig, H, q, U, K, D1, G, jm, km } from './sim.extracted.mjs';
import { J, e2, fy } from './figure.extracted.mjs';
// Am @25355
var Am = 1.5;
// n1 @26450
var n1 = [-1, -0.36, -0.075, 0.075, 0.36, 1];
// r1 @26451
var r1 = [0, 0.5, 1, 1, 0.5, 0];
// i1 @26452
var i1 = new B(`#12cfff`);
// a1 @26453
var a1 = new B(`#ff8627`);
// o1 @26454
var o1 = new B(`#ffffff`);
// s1 @26455
var s1 = new z();
// c1 @26456
var c1 = new z();
// l1 @26457
var l1 = new z();
// u1 @26458
var u1 = new z();
// d1 @26459
var d1 = new z();
// f1 @26460
var f1 = new B();
// p1 @26461
var p1 = class {
    points = Array.from({ length: 48 }, () => ({ at: -1, point: new z(), width: 0 }));
    xyz = new ai(new Float32Array(48 * n1.length * 3), 3);
    rgba = new ai(new Float32Array(48 * n1.length * 4), 4);
    geometry = new Si();
    strip = new ga(this.geometry, new Ri({ vertexColors: !0, transparent: !0, depthWrite: !1, side: 2 }));
    constructor(e) {
      let t = [];
      for (let e = 0; e < 47; e++)
        for (let n = 0; n < n1.length - 1; n++) {
          let r = e * n1.length + n,
            i = r + n1.length;
          t.push(r, i, r + 1, r + 1, i, i + 1);
        }
      (this.geometry.setIndex(t),
        this.geometry.setAttribute(`position`, this.xyz),
        this.geometry.setAttribute(`color`, this.rgba),
        (this.strip.frustumCulled = this.strip.visible = !1),
        (this.strip.renderOrder = 2),
        e.add(this.strip));
    }
    clear() {
      this.strip.visible = !1;
      for (let e of this.points) e.at = -1;
    }
    update(e, t, n, r, i, a, o) {
      let s = this.points,
        c = i > 1;
      if (c) {
        let e = i === 2 ? 1 : -1,
          t = Math.sin(n.run + e * 0.52);
        s1.set(0.24 * e, 0.52 + 0.16 * e + 0.096 * t, -0.18).applyMatrix4(r.root.matrixWorld);
      } else (s1.copy(r.legs[i].end.position).applyMatrix4(r.root.matrixWorld), (s1.y -= 0.038));
      if (
        ((e - s[0].at > 0.14 || s[0].point.distanceToSquared(s1) > 2.5) && this.clear(), e - s[0].at > 0.005)
      ) {
        let t = s[47];
        (s.pop(),
          t.point.copy(s1),
          (t.width = c
            ? a * (0.105 + 0.027 * Math.sin(2 * n.run + i))
            : a * (o ? 0.186 : 0.131) * W(s1.y / 0.16)),
          (t.at = e),
          s.unshift(t));
      }
      let l = c ? 0.27 : o ? 0.267 : 0.192,
        u = !c && o;
      u1.set(0, 0, 0);
      let d = 0;
      for (let [r, a] of s.entries()) {
        if (a.at < 0 || e - a.at > l) break;
        let o = s[Math.max(0, r - 1)],
          f = s[r + 1]?.at >= 0 ? s[r + 1] : a;
        l1.copy(a.point);
        let p = H((e - a.at) / l);
        (u &&
          r &&
          (l1.multiplyScalar(0.5).addScaledVector(o.point, 0.25).addScaledVector(f.point, 0.25),
          (l1.y += 0.148 * p * p),
          (l1.z += (i ? 1 : -1) * 0.118 * p * p)),
          c1.subVectors(t.position, l1),
          d1.subVectors(o.point, f.point).cross(c1).normalize(),
          u && (d1.dot(u1) < 0 && d1.negate(), d1.addScaledVector(u1, 0.46).normalize(), u1.copy(d1)));
        let m = u ? 1 - W(p) : 1 - p,
          h = a.width * (u ? (0.64 + p * 0.98) * Math.sqrt(m) : m);
        for (let [e, t] of n1.entries()) {
          let r = t * h;
          (this.xyz.setXYZ(
            d,
            l1.x + d1.x * r,
            l1.y + d1.y * r + (c ? 0.23 * (1 - m) ** 2 : 0),
            l1.z + d1.z * r,
          ),
            f1.copy(n.team ? a1 : i1).lerp(o1, Math.abs(t) < 0.1 ? 0.91 : 0),
            this.rgba.setXYZW(d++, f1.r, f1.g, f1.b, r1[e] * m * H(a.width * 14) * (u ? 0.8 : 1)));
        }
      }
      ((this.strip.visible = d > n1.length),
        this.geometry.setDrawRange(0, Math.max(0, d / n1.length - 1) * 6 * (n1.length - 1)),
        (this.xyz.needsUpdate = this.rgba.needsUpdate = !0));
    }
  };
// m1 @26543
var m1 = class {
    feet;
    player;
    constructor(e) {
      this.feet = Array.from({ length: 4 }, () => new p1(e));
    }
    clear() {
      if (this.player) {
        for (let e of this.feet) e.clear();
        this.player = void 0;
      }
    }
    update(e, t, n, r) {
      let i = e.players.find((e) => e.act === `dunk`) ?? e.players[e.owner] ?? e.players[e.ball.from];
      if (r || !i || !t[i.id].root.visible) {
        this.clear();
        return;
      }
      i !== this.player && (this.clear(), (this.player = i));
      let a = i.act === `dunk` || i.act === `load` || i.act === `follow`,
        o = Math.hypot(i.vx, i.vz),
        s = i.act === `cut` ? 1 : i.act === `run` ? W((o - 3.15) / 2) * (i.sprint ? 1 : 0.49) : 0,
        c = a ? W(i.y / 0.22) : s,
        l = t[i.id];
      l.root.updateWorldMatrix(!0, !1);
      for (let [t, r] of this.feet.entries()) r.update(e.time, n, i, l, t, t >= 2 ? s : c, a);
    }
  };
// h1 @26571
var h1 = 48;
// g1 @26572
var g1 = [-1, -0.45, -0.08, 0.08, 0.45, 1];
// _1 @26573
var _1 = [0, 0.22, 0.91, 0.91, 0.22, 0];
// v1 @26574
var v1 = 196 * g1.length;
// y1 @26575
var y1 = new B(`#f4feff`);
// b1 @26576
var b1 = new B(`#65ebff`);
// x1 @26577
var x1 = new B(`#ffd984`);
// S1 @26578
var S1 = class {
    position = new ai(new Float32Array(v1 * 3), 3);
    colors = new ai(new Float32Array(v1 * 4), 4);
    wind = new ga(new Si(), new Ri({ transparent: !0, vertexColors: !0, side: 2, depthWrite: !1 }));
    athlete;
    planted = new z();
    shoes = [new z(), new z()];
    age = 1;
    airborne = !1;
    constructor(e) {
      let t = [];
      for (let e = 0; e < 4; e++)
        for (let n = 0; n < h1; n++) {
          let r = (e * 49 + n) * g1.length;
          for (let e = 0; e < g1.length - 1; e++) {
            let n = r + e,
              i = n + g1.length;
            t.push(n, i, n + 1, i, i + 1, n + 1);
          }
        }
      (this.wind.geometry.setIndex(t),
        this.wind.geometry.setAttribute(`position`, this.position),
        this.wind.geometry.setAttribute(`color`, this.colors),
        (this.wind.frustumCulled = this.wind.visible = !1),
        (this.wind.renderOrder = 1),
        e.add(this.wind));
    }
    clear() {
      ((this.wind.visible = this.airborne = !1), (this.age = 1), (this.athlete = void 0));
    }
    update(e, t, n, r) {
      if (r) {
        this.clear();
        return;
      }
      let i = e.players[e.owner],
        a = !!i && (i.act === `dunk` || i.act === `load`) && i.y > 0.015,
        o = a && (!this.airborne || i !== this.athlete);
      ((this.airborne = a), o && ((this.athlete = i), (this.age = 0)));
      let s = this.athlete;
      if (((this.age += n), (this.wind.visible = !!s && this.age < 0.48), !s || !this.wind.visible)) return;
      let c = t[s.id];
      c.root.updateWorldMatrix(!0, !1);
      for (let [e, t] of this.shoes.entries())
        t.copy(c.legs[e].end.position).applyMatrix4(c.root.matrixWorld);
      if (o) {
        let [e, t] = this.shoes;
        this.planted.copy(e.y < t.y ? e : t);
      }
      let l = 0;
      for (let e = 0; e < 4; e++) {
        let t = e >= 2,
          n = e % 2,
          r = this.shoes[n],
          i = H((this.age - 0.022 * n) / (t ? 0.45 : 0.34)),
          a = 1 - (1 - i) ** 3,
          o = W(i / 0.14) * (1 - W((i - 0.19) / 0.81)),
          c = q(s.team);
        for (let e = 0; e <= h1; e++) {
          let u = e / h1,
            d = Math.sin(Math.PI * u),
            f = t ? U(0.21 * i, 1, u) : 0,
            p = n * Math.PI + (t ? 4.15 * u + 1.61 * a + 1.15 * i : 2.82 * u + a * 1.49),
            m = t ? (0.19 + 0.37 * a) * (1 - u * u) : 0.24 + a * (1.22 - 0.33 * u),
            h = U(this.planted.x, r.x, f) + c * Math.cos(p) * m,
            g = U(this.planted.z, r.z, f) + Math.sin(p) * m,
            _ = t ? U(0.055, r.y, f) : 0.046 + a * (0.055 + 0.136 * d),
            v = (t ? 0.149 : 0.194) * d * (0.52 + 0.48 * a);
          for (let e = 0; e < g1.length; e++) {
            let n = v * g1[e],
              r = Math.abs(g1[e]) < 0.1 ? y1 : s.team ? x1 : b1;
            (this.position.setXYZ(l, h + c * n * Math.cos(p), Math.max(0.025, _ + n), g + n * Math.sin(p)),
              this.colors.setXYZW(l++, r.r, r.g, r.b, _1[e] * o * d * (t ? 0.92 : 1)));
          }
        }
      }
      this.position.needsUpdate = this.colors.needsUpdate = !0;
    }
  };
// C1 @26657
var C1 = 72;
// w1 @26658
var w1 = class {
    mesh = new to(
      new pc(1, 1),
      new Ri({ color: new B(`#fff6e4`), transparent: !0, opacity: 0.4, depthWrite: !1 }),
      C1,
    );
    puffs = [];
    key = new nr();
    height = [0, 0, 0, 0];
    peak = [0, 0, 0, 0];
    seated = [!1, !1, !1, !1];
    speed = [0, 0, 0, 0];
    struck = [-1, -1, -1, -1];
    constructor(e) {
      ((this.mesh.frustumCulled = !1), (this.mesh.count = 0), e.add(this.mesh));
    }
    clear() {
      ((this.puffs = []), this.peak.fill(0), (this.mesh.count = 0));
    }
    burst(e, t, n, r = 0, i = 0) {
      let a = Math.round(9 + 12 * n);
      for (let o = 0; o < a && this.puffs.length < C1; o++) {
        let s = ((o + Math.random() * 0.7) / a) * 2 * Math.PI,
          c = (1.2 + 2.6 * n) * (0.45 + 0.8 * Math.random());
        this.puffs.push({
          x: e + 0.2 * Math.cos(s),
          z: t + 0.2 * Math.sin(s),
          vx: c * Math.cos(s) + r,
          vz: c * Math.sin(s) + i,
          y: 0.04,
          size: (0.055 + 0.05 * n) * (0.5 + Math.random()),
          age: 0,
          life: 0.26 + 0.2 * n + 0.12 * Math.random(),
        });
      }
    }
    update(e, t, n) {
      if (n) return this.clear();
      for (let n of e.players) {
        let r = n.id;
        ((this.peak[r] = Math.max(this.peak[r], n.y)),
          n.y <= 0.01 &&
            this.height[r] > 0.01 &&
            (this.peak[r] > 0.35 && this.burst(n.x, n.z, H(this.peak[r] / 2.1), 0.25 * n.vx, 0.25 * n.vz),
            (this.peak[r] = 0)),
          (this.height[r] = n.y));
        let i = !!n.fall && n.fallTime > 0.25;
        (i && !this.seated[r] && this.burst(n.x, n.z, 0.75, 0.4 * n.vx, 0.4 * n.vz),
          (this.seated[r] = i),
          n.rocked > e.time &&
            !n.y &&
            n.impact.time !== this.struck[r] &&
            ((this.struck[r] = n.impact.time),
            this.burst(n.x, n.z, 0.32 * n.impact.force, 0.5 * n.vx, 0.5 * n.vz)));
        let a = Math.hypot(n.vx, n.vz);
        n.act === `run` && !n.y && this.speed[r] > 6.4 && a < 5.2
          ? (this.burst(n.x, n.z, 0.12, 0.35 * n.vx, 0.35 * n.vz), (this.speed[r] = 0))
          : (this.speed[r] = Math.max(a, this.speed[r] - 30 * t));
      }
      let r = 0;
      for (let e of this.puffs) {
        if (((e.age += t), e.age >= e.life)) continue;
        let n = Math.exp(-5.5 * t);
        ((e.vx *= n), (e.vz *= n), (e.x += e.vx * t), (e.z += e.vz * t), (e.y += 0.42 * t));
        let i = e.age / e.life,
          a = e.size * (0.45 + 0.9 * W(i / 0.35)) * (1 - W((i - 0.35) / 0.65));
        (this.key.position.set(e.x, e.y + 0.5 * a, e.z),
          this.key.scale.set(a, 0.72 * a, a),
          this.key.updateMatrix(),
          this.mesh.setMatrixAt(r, this.key.matrix),
          (this.puffs[r++] = e));
      }
      ((this.puffs.length = this.mesh.count = r), (this.mesh.instanceMatrix.needsUpdate = !0));
    }
  };
// T1 @26733
var T1 = { dunk: 0.11, block: 0.1, floor: 0.07, steal: 0.035 };
// E1 @26734
var E1 = class {
    hold = 0;
    drag = 0;
    clock = 0;
    shake = 0;
    punch = 0;
    struck = new Set();
    clear() {
      ((this.hold = this.drag = this.shake = this.punch = 0), this.struck.clear());
    }
    hit(e, t) {
      if (e.type === `clash`) return this.clash(e, t);
      let n = e.type === `dunk` && t.ball.style === 8,
        r = e.type === `hit` ? H((e.force - 0.62) / 0.38) : 0,
        i = e.type === `dunk` ? t.players[t.ball.from] : void 0,
        a = i && t.time - i.clashed < 0.9 ? 0.045 : 0,
        o = (n ? 0.085 : r ? 0.02 + 0.05 * r : (T1[e.type] ?? 0)) + a;
      if (!o) return;
      (o > this.hold && ((this.hold = o), (this.drag = 1)), (this.punch = Math.max(this.punch, o / 0.11)));
      let s = t.players[t.ball.from]?.hangAt,
        c = i?.flair ? 0.3 : 0.18,
        l = e.type === `dunk` && !n ? c : r ? 0.02 + 0.05 * r : 0.085;
      this.shake = Math.max(this.shake, e.type === `dunk` && s ? 0.042 : l);
      for (let e of t.players)
        ((e.act === `stumble` && e.t < 0.05) || (r && e.rocked > t.time)) && this.struck.add(e.id);
    }
    clash(e, t) {
      (!(t.owner >= 0 && t.players[t.owner].act !== `dunk`) &&
        t.players.some((e) => e.act === `dunk` && t.time - e.clashed < 0.05) &&
        (this.drag = Math.max(this.drag, 0.5 + 0.5 * e.force)),
        (this.shake = Math.max(this.shake, 0.07 * e.force)));
    }
    pass(e) {
      let t = Math.min(this.hold, e);
      this.hold -= t;
      let n = 1 - 0.6 * W(this.drag);
      return (
        this.hold || ((this.drag = Math.max(0, this.drag - (e - t) / 0.16)), this.struck.clear()),
        (e - t) * n
      );
    }
    camera(e) {
      return (
        (this.clock += e),
        (this.shake = Math.max(0, this.shake - e * 0.5)),
        (this.punch *= Math.exp(-e * 7)),
        { kick: this.shake * Math.sin(this.clock * 132), zoom: 1 - 0.075 * H(this.punch) }
      );
    }
    tremble(e) {
      for (let t of this.struck) e[t].root.position.x += 0.035 * Math.sin(this.clock * 190);
    }
  };
// py @33037
var py = Object.values(fy).flat();
// my @33038
var my = new Map(py.map((e) => [e.id, e]));
// hy @33039
function hy(e) {
  let t = my.get(e);
  if (!t) throw Error(`Unknown team ` + e);
  return t;
}
// t2 @33705
var t2 = 2 * e2;
// i2 @33721
var i2 = new Map();
// a2 @33722
function a2(e, t, n, r = 0, i = 0, a = 0) {
  let o = new ga(
    t,
    typeof n == `string`
      ? (function (e) {
          i2.has(e) || i2.set(e, new Ac({ color: e, roughness: 0.72 }));
          let t = i2.get(e);
          if (!t) throw Error(`Material cache failed`);
          return t;
        })(n)
      : n,
  );
  return (o.position.set(r, i, a), e.add(o), (o.castShadow = !0), (o.receiveShadow = !0), o);
}
// y2 @33834
var y2 = `#fff6e2`;
// w4 @34028
var w4 = 0.9;
// T4 @34029
var T4 = { x: 0, z: 1.4 + Am };
// I4 @34043
function I4(e, t) {
  return e.models[t.id].crown * t.lift;
}
// z4 @34055
var z4 = 3.9;
// e3 @34056
var e3 = 3.5;
// t3 @34057
var t3 = km + 1.2;
// n3 @34058
var n3 = new z();
// r3 @34059
var r3 = 0.15;
// i3 @34060
var i3 = 0.05;
// a3 @34061
var a3 = 0.95;
// o3 @34062
var o3 = (e, t) => Math.atan2(e, t);
// s3 @34063
function s3(e, t, n, r) {
  return Math.max(o3(e.y + r3 - n, r(e)), o3(t.y + t.crown - n, r(t)));
}
// c3 @34066
var c3 = 0.5;
// l3 @34067
var l3 = 0.04;
// u3 @34068
var u3 = (e) => Math.atan2(Math.sin(e), Math.cos(e));
// d3 @34069
var d3 = 5.2;
// f3 @34070
function f3(e, { spot: t, end: n, side: r, high: i }, a = 0) {
  let o = Math.atan2(-t.z, n * K - t.x),
    s = d3 - 0.5 * a;
  return e.set(
    t.x - Math.cos(o) * s - Math.sin(o) * r,
    i ? U(4.3, 4.1, a) : U(2.95, 2.6, a),
    H(t.z - Math.sin(o) * s + Math.cos(o) * r, -t3, t3),
  );
}
// p3 @34079
var p3 = new z();
// m3 @34080
function m3(e, t, n) {
  let [r, i] = [t.x - e.x, t.z - e.z],
    [a, o] = [(n.x ?? 0) - e.x, (n.z ?? 0) - e.z],
    s = H((a * r + o * i) / (r * r + i * i), 0, 1);
  return Math.hypot(a - s * r, o - s * i);
}
// h3 @34086
function h3(e, t, n, r = 1.5) {
  let [i, a] = [r, -r].map((r) => {
      let i = { spot: e, end: t, side: r * t };
      return {
        shot: i,
        covered: [0, 1].some(
          (t) => (
            f3(p3, i, t),
            n.some((t) =>
              (function (e, t, n) {
                let [r, i] = [(n.x ?? 0) - e.x, (n.z ?? 0) - e.z],
                  [a, o] = [t.x - e.x, t.z - e.z],
                  s = Math.hypot(r, i),
                  c = Math.hypot(a, o);
                return (s < 0.58 * c && r * a + i * o > 0.5 * s * c) || (s < 0.75 * c && m3(e, t, n) < 0.45);
              })(p3, e, t),
            )
          ),
        ),
        open: Math.min(...n.map((t) => m3(p3, e, t))),
      };
    }),
    { shot: o, covered: s } = (i.covered === a.covered ? a.open > i.open : i.covered) ? a : i;
  return { ...o, high: s };
}
// g3 @34111
var g3 = jm + 1.15;
// _3 @34112
var _3 = 0.03;
// v3 @34113
var v3 = 0.95;
// y3 @34114
function y3(e, t, n) {
  return u3(Math.atan2(n.z - e.z, n.x - e.x) - Math.atan2(-e.z, t * K - e.x));
}
// b3 @34117
var b3 = 10.5;
// x3 @34118
var x3 = 10;
// S3 @34119
var S3 = new R();
// C3 @34120
var C3 = new R();
// w3 @34121
function w3(e) {
  let t = {};
  for (let n in e) t[n] = e[n];
  return t;
}
// T3 @34126
var T3 = class {
    nodes = [];
    whose = [];
    frames = [];
    view;
    get start() {
      return this.frames[0]?.time ?? 0;
    }
    get end() {
      return this.frames.at(-1)?.time ?? 0;
    }
    since(e, t) {
      let n = -1,
        r = !1;
      for (let i of this.frames) {
        if (i.time > e) break;
        let a = t(i.players);
        (a && !r && (n = i.time), (r = a));
      }
      return n;
    }
    between(e, t) {
      return this.frames.filter(({ time: n }) => n >= e && n <= t);
    }
    load(e, t = []) {
      ((this.nodes = e), (this.whose = t), this.clear());
    }
    clear() {
      ((this.frames = []), (this.view = void 0));
    }
    record(e) {
      if (this.frames.length && e.time <= this.end) {
        e.time < this.end && this.clear();
        return;
      }
      let t = this.nodes.length * x3,
        n = this.end - this.start > b3 ? this.frames.shift()?.pose : void 0,
        r = n?.length === t ? n : new Float32Array(t);
      for (let [e, t] of this.nodes.entries())
        (t.position.toArray(r, e * x3), t.quaternion.toArray(r, e * x3 + 3), t.scale.toArray(r, e * x3 + 7));
      let { time: i, side: a, owner: o, pauseFor: s, hot: c, score: l, clock: u, shot: d } = e;
      this.frames.push({
        time: i,
        pose: r,
        game: {
          time: i,
          side: a,
          owner: o,
          pauseFor: s,
          hot: [...c],
          score: [...l],
          clock: u,
          shot: d,
          ended: !1,
        },
        ball: w3(e.ball),
        players: e.players.map((e) => w3(e)),
      });
    }
    around(e) {
      let t = this.frames.findIndex((t) => t.time > e),
        n = this.frames[t < 0 ? this.frames.length - 1 : t],
        r = this.frames[Math.max(0, t < 0 ? this.frames.length - 1 : t - 1)];
      return { a: r, b: n, u: r === n ? 0 : H((e - r.time) / (n.time - r.time)) };
    }
    show(e, t, n = new Map()) {
      if (!this.frames.length) return e;
      let r = this.around(t),
        i = new Map([...n].map(([e, t]) => [e, this.around(t)]));
      for (let [e, t] of this.nodes.entries()) {
        let { a: n, b: a, u: o } = i.get(this.whose[e]) ?? r,
          s = e * x3,
          c = (e) => U(n.pose[s + e], a.pose[s + e], o);
        (t.position.set(c(0), c(1), c(2)),
          S3.fromArray(n.pose, s + 3),
          C3.fromArray(a.pose, s + 3),
          t.quaternion.slerpQuaternions(S3, C3, o),
          t.scale.set(c(7), c(8), c(9)));
      }
      this.view ||
        ((this.view = D1(e)),
        (this.view.ball = D1(e.ball)),
        (this.view.players = e.players.map((e) => D1(e))));
      let { view: a } = this;
      return (
        Object.assign(a, r.a.game, { time: t }),
        Object.assign(a.ball, r.a.ball),
        a.players.forEach((e, t) => Object.assign(e, (i.get(t) ?? r).a.players[t])),
        a
      );
    }
  };
// E3 @34218
var E3 = 1.35;
// D3 @34219
var D3 = 0.22;
// O3 @34220
var O3 = 0.6;
// k3 @34221
var k3 = 0.25;
// A3 @34222
var A3 = 0.55;
// j3 @34223
var j3 = 0.26;
// M3 @34224
var M3 = 0.1;
// N3 @34225
var N3 = 0.03;
// P3 @34226
var P3 = (e) => {
    let t = [];
    return (e.traverse((e) => t.push(e)), t);
  };
// F3 @34230
var F3 = class {
    playing = !1;
    rolling = !1;
    tape = new T3();
    models;
    rings;
    events = [];
    mark = -1;
    end = 1;
    shooter = 0;
    spot;
    shot;
    rests = new Map();
    at = 0;
    focus = new z();
    get left() {
      return (this.mark + O3 - this.at) / A3;
    }
    clear() {
      ((this.playing = this.rolling = !1), (this.mark = -1), (this.events = []), this.tape.clear());
    }
    keep(e) {
      this.mark = e.time;
      let t = e.players[e.ball.from];
      ((this.shooter = t.id), (this.end = q(t.team)));
      let n = { x: t.launchX, z: t.launchZ },
        r = !e.ball.slam && Math.hypot(n.x - this.end * 10.65, n.z) > 3.4;
      this.spot = r ? n : void 0;
    }
    note(e, t) {
      this.rolling &&
        !this.playing &&
        ((this.events = this.events.filter(({ time: e }) => e > t.time - 3)),
        this.events.push({ e, time: t.time }));
    }
    record(e, t) {
      if (
        (!t.ended && t.time > this.mark + 8 && (this.mark = -1),
        !(!this.rolling || (t.ended && this.mark >= 0 && t.time > this.mark + O3 + 0.1)))
      ) {
        if (this.models !== e.models || this.rings !== e.rings) {
          ((this.models = e.models), (this.rings = e.rings));
          let t = e.models.map((t, n) => [...P3(t.root), e.shadows[n]]),
            n = e.rings.flatMap((e) => [e.head, e.hinge, e.cords]),
            r = t.flatMap((e, t) => e.map(() => t));
          this.tape.load([...t.flat(), ...n, e.shadows[4], e.ball], r);
        }
        this.tape.record(t);
      }
    }
    start(e) {
      return this.mark < 0 || this.tape.end < this.mark + O3 || this.tape.start > this.mark - 0.6
        ? !1
        : ((this.at = Math.max(this.frame(e), this.tape.start)),
          (this.playing = !0),
          this.focus.set(0, 0, 0),
          e.cutTo(),
          !0);
    }
    frame(e) {
      let { shooter: t, mark: n, tape: r } = this;
      ((this.shot = void 0), this.rests.clear());
      let i = r.since(n, (e) => e[t].act === `load`),
        a = this.spot && i >= 0 ? i - D3 : n - E3,
        o = r.since(n, (e) => e[t].act === `follow`);
      if ((o > a && this.keepDown(e, o), !this.spot)) return a;
      let s = r.between(a, n + O3),
        c = s.flatMap(({ players: e }) => e.filter(({ id: e }) => e !== t)),
        l = h3(this.spot, this.end, c, e.camera.aspect > 1 ? 1.5 : 0.9),
        u = s
          .filter(({ time: e }) => e < n)
          .map(({ players: e }) => ({
            who: { x: e[t].x ?? 0, z: e[t].z ?? 0 },
            others: e.filter(({ id: e }) => e !== t),
          }));
      this.shot =
        (function (e, t) {
          return (
            t.filter(({ who: t, others: n }) => {
              f3(p3, e);
              let r = Math.hypot(t.x - p3.x, t.z - p3.z);
              return n.some(
                (e) => Math.hypot((e.x ?? 0) - p3.x, (e.z ?? 0) - p3.z) < r && m3(p3, t, e) < 0.4,
              );
            }).length / Math.max(1, t.length)
          );
        })(l, u) < k3
          ? l
          : void 0;
      let d = s.find(({ time: e, players: n }) => {
        let { act: r, y: a } = n[t];
        return e > i && !a && r !== `load` && r !== `follow`;
      });
      return (i >= 0 && d && this.rests.set(t, d.time), a);
    }
    keepDown(e, t) {
      let n = new Map();
      for (let { time: r, players: i } of this.tape.between(t, this.mark + O3))
        for (let { id: t = 0, x: a = 0, y: o = 0, z: s = 0, lift: c = 1 } of i) {
          let i = o + I4(e, { id: t, lift: c }) > 3.05 - 0.6 && Math.hypot(a - this.end * 10.65, s) < 0.8,
            l = n.get(t);
          o ? i && l && t !== this.shooter && !this.rests.has(t) && this.rests.set(t, l) : n.set(t, r);
        }
    }
    stop(e) {
      ((this.playing = !1), (this.mark = -1), this.tape.clear(), e.cutTo());
    }
    settled(e) {
      let t = this.at - e + M3,
        n = N3 * Math.sin(t * 5) ** 2;
      return t < 0 ? this.at : e - M3 * Math.exp(-t / M3) - n;
    }
    advance(e, t, n) {
      let r = U(A3, j3, 1 - W((Math.abs(this.at - this.mark + 0.08) - 0.06) / 0.3)),
        i = this.at;
      this.at = Math.min(this.at + n * r, this.mark + O3);
      let a = new Map([...this.rests].map(([e, t]) => [e, this.settled(t)])),
        o = this.tape.show(t, this.at, a);
      for (let { e: t, time: n } of this.events) n > i && n <= this.at && e.effect(t, o);
      for (let { id: n } of t.players) e.models[n].root.visible = e.shadows[n].visible = !0;
      e.ball.visible = e.shadows[4].visible = !0;
      let s = o.players[this.shooter],
        { x: c, y: l, z: u } = s,
        d = { x: c, y: l, z: u, crown: I4(e, s) };
      return (
        (function (e, t, n, r, i, a, o, s, c) {
          let l = e.camera,
            u = i
              ? (function (e, t, n, r, i, a) {
                  let o = e.camera,
                    { spot: s, end: c } = r;
                  f3(o.position, r, i);
                  let { x: l, y: u, z: d } = o.position,
                    f = (e) => Math.hypot(e.x - l, e.z - d),
                    p = { x: c * K, z: 0 },
                    m = W(i),
                    h = Math.min(o3(U(1, 1.2, m) - u, f(n)), o3(t.y - r3 - u, f(t))),
                    g = Math.max(o3(g3 - u, f(p)), s3(t, n, u, f)),
                    _ = o.aspect < 1 ? 0.12 : i3,
                    v = Math.max((g - h) / 2 / (1 - _ - _3), Math.atan(U(0.4, 0.33, m))),
                    [y, b] = [o3(v3, f(p)), o3(c3, f(n))],
                    x = y3(o.position, c, n),
                    S = y3(o.position, c, t),
                    C = Math.min(-y, S - l3, x - b),
                    w = Math.max(y, S + l3, x + b),
                    T = Math.max(v, Math.atan(Math.tan((w - C) / 2) / o.aspect)),
                    E = 1 - Math.exp(-a * 8),
                    D = U(r.half ?? T, T, E);
                  r.half = D;
                  let O = Math.max(g - D * (1 - 2 * _), (h + g) / 2),
                    k = o3(t.y - u, f(t)),
                    A = H(O, k + 0.05 - D, k - 0.05 + D),
                    j = U(0.5, 0.82, m),
                    ee = y3(o.position, c, { x: U(s.x, p.x, j), z: s.z * (1 - j) }),
                    M = ((e) => Math.atan(Math.tan(e) * o.aspect))(D),
                    N = H(ee, w - M, C + M);
                  r.turn = U(r.turn ?? N, N, E);
                  let te = H(r.turn, S + 0.05 - M, S - 0.05 + M),
                    ne = Math.atan2(-d, p.x - l) + te;
                  return (
                    n3.set(l + Math.cos(ne), u + Math.tan(A), d + Math.sin(ne)),
                    o.lookAt(n3),
                    Math.tan(D)
                  );
                })(e, t, n, i, o, s)
              : (function (e, t, n, r, i, a, o, s) {
                  let c = e.camera,
                    l = W(a);
                  (n3.set(U(t.x, r * (K - 0.75), l), U(Math.max(1.35, t.y * 0.8), 2.35, l), U(t.z, 0, l)),
                    i.lerp(n3, i.lengthSq() ? 1 - Math.exp(-o * 7) : 1),
                    c.position.set(r * (K + U(1.5, 0.7, l)), 0.85, U(4.9, 5.3, l)));
                  let { x: u, y: d, z: f } = c.position,
                    p = (e) => Math.hypot(e.x - u, e.z - f),
                    m = s3(t, n, d, p),
                    h = o3(n.y + a3 - d, p(n)),
                    g = Math.max(z4, e3 / c.aspect) / 2 / c.position.distanceTo(i),
                    _ = Math.atan2(i.z - f, i.x - u),
                    v = (e) => u3(Math.atan2(e.z - f, e.x - u) - _),
                    y = o3(c3, p(n)),
                    b = s ? Math.min(v(n) - y, v(t) - l3) : 0,
                    x = s ? Math.max(v(n) + y, v(t) + l3) : 0,
                    S = Math.max(
                      Math.atan(g),
                      (m - h) / 2 / (1 - 2 * i3),
                      Math.atan(Math.tan((x - b) / 2) / c.aspect),
                    ),
                    C = Math.atan(Math.tan(S) * c.aspect),
                    w = _ + H(0, x - C, b + C),
                    T = S * (1 - 2 * i3),
                    E = H(o3(i.y - d, p(i)), m - T, h + T);
                  return (
                    n3.set(u + Math.cos(w), d + Math.tan(E), f + Math.sin(w)),
                    c.lookAt(n3),
                    Math.tan(S)
                  );
                })(e, t, n, r, a, o, s, c);
          ((l.position.y += e.impact.camera(s).kick * 0.4),
            (l.fov = (360 / e2) * Math.atan(u)),
            l.updateProjectionMatrix(),
            l.updateMatrixWorld());
        })(e, o.ball, d, this.end, this.shot, this.focus, H((this.at - this.mark) / 0.7 + 1), n, !!this.spot),
        { shown: o, pace: r }
      );
    }
  };
// I3 @34435
var I3 = [
    { name: `performance`, ratio: 1.15, pixels: 13e5, shadow: 1024, effects: 0.5 },
    { name: `high`, ratio: 1.5, pixels: 21e5, shadow: 1536, effects: 1 },
    { name: `ultra`, ratio: 2, pixels: 31e5, shadow: 2048, effects: 1 },
  ];
// L3 @34440
var L3 = class {
    level = I3.length - 1;
    elapsed = 0;
    frames = 0;
    late = 0;
    fast = 0;
    slow = 0;
    stable = 0;
    recovery = 2;
    observe(e) {
      if (
        e <= 0 ||
        (this.frames++,
        (this.elapsed += e),
        e < 0.013 && this.fast++,
        e > 0.014 && this.late++,
        e > 0.022 && this.slow++,
        this.elapsed < 1)
      )
        return !1;
      let t = this.level,
        n = (this.fast > this.frames * 0.2 ? this.late : this.slow) / this.frames;
      return (
        n > 0.1 && this.level > 0 && (this.level--, (this.recovery = Math.min(60, this.recovery * 4))),
        (this.stable = n < 0.025 ? this.stable + this.elapsed : 0),
        this.stable >= this.recovery && this.level < I3.length - 1 && (this.level++, (this.stable = 0)),
        (this.frames = this.fast = this.slow = this.late = this.elapsed = 0),
        t !== this.level
      );
    }
  };
// C9 @38448
var C9 = `#07182f`;
// w9 @38449
var w9 = `#ffffff`;
// T9 @38450
var T9 = (e) => [1, 3, 5].map((t) => Number.parseInt(e.slice(t, t + 2), 16) / 255);
// E9 @38451
function E9(e) {
  let [t, n, r] = T9(e).map((e) => (e <= 0.04045 ? e / 12.92 : ((e + 0.055) / 1.055) ** 2.4));
  return 0.2126 * t + 0.7152 * n + 0.0722 * r;
}
// O9 @38469
function O9(e, t) {
  let [n, r] = [E9(e), E9(t)].sort((e, t) => e - t);
  return (r + 0.05) / (n + 0.05);
}
// k9 @38473
var k9 = (e, t) =>
    `#` +
    T9(e)
      .map((e) =>
        Math.round(255 * (t < 0 ? e * (1 + t) : e + (1 - e) * t))
          .toString(16)
          .padStart(2, `0`),
      )
      .join(``);
// A9 @38482
var A9 = (e) => (O9(e, w9) >= O9(e, C9) ? w9 : C9);
// N9 @38485
var N9 = (e) => (e.club ? hy(e.club).kit : [e.body, e.trim, e.ink]);
// F9 @38487
function F9(e) {
  let t = e;
  for (; O9(t, A9(t)) < 4.5;) t = k9(t, -0.04);
  return t;
}
// I9 @38492
var I9 = (e) =>
  N9(e)
    .filter((e) => O9(e, C9) >= 1.8 && E9(e) < 0.8)
    .map(F9);
// L9 @38496
function L9(e) {
  let [t] = I9(e);
  for (let n = 1; !t; n++) {
    let r = k9(N9(e)[0], n * 0.08);
    O9(r, C9) >= 1.8 && (t = F9(r));
  }
  return { ground: t, ink: A9(t) };
}
// FR @54023
var FR = 240;
// IR @54024
var IR = 6.5;
// LR @54025
var LR = `#fff4d6`;
// RR @54026
var RR = Array.from({ length: FR }, (e, t) => {
    let n = (e) => {
      let n = Math.sin((t + 1) * e) * 43758.5453;
      return n - Math.floor(n);
    };
    return {
      x: T4.x + (n(12.9898) - 0.5) * 13,
      z: T4.z - 5 + n(78.233) * 7.4,
      start: n(37.719) * 3.4,
      speed: 1.25 + n(4.898) * 0.85,
      turn: 2.5 + n(7.23) * 5,
      size: 0.05 + n(17.31) * 0.045,
    };
  });
// zR @54040
var zR = class {
    mesh = new to(new hc(1, 1.7), new Ri({ side: 2 }), FR);
    key = new nr();
    constructor(e) {
      ((this.mesh.count = 0), (this.mesh.frustumCulled = !1), (this.mesh.castShadow = !1), e.add(this.mesh));
    }
    dress(e) {
      let { ground: t } = L9(e.roster[e.score[0] > e.score[1] ? 0 : 1]),
        n = [t, LR, t, `#ffbe24`].map((e) => new B(e));
      (RR.forEach((e, t) => this.mesh.setColorAt(t, n[t % n.length])),
        this.mesh.instanceColor && (this.mesh.instanceColor.needsUpdate = !0));
    }
    update(e, t, n) {
      let r = e.ended && (e.duel || e.score[0] > e.score[1]),
        i = t - w4;
      if (!r || i < 0) {
        this.mesh.count = 0;
        return;
      }
      (this.mesh.count || this.dress(e), (this.mesh.count = Math.round(FR * n)));
      let { key: a } = this;
      for (let e = 0; e < this.mesh.count; e++) {
        let t = RR[e],
          n = Math.max(0, i - t.start) * t.speed,
          r = Math.max(0.012, IR - n),
          o = Math.min(n, IR) * t.turn,
          s = r <= 0.012;
        (a.position.set(t.x + Math.sin(o * 0.6) * 0.22, r, t.z + Math.cos(o * 0.45) * 0.16),
          a.rotation.set(s ? -Math.PI / 2 : o, o * 0.7, s ? o : o * 0.3),
          s && (a.rotation.y = 0),
          a.scale.setScalar(i > t.start ? t.size : 0),
          a.updateMatrix(),
          this.mesh.setMatrixAt(e, a.matrix));
      }
      this.mesh.instanceMatrix.needsUpdate = !0;
    }
  };
// ez @54077
var ez = [`#ffbe24`, `#fa5420`, `#fffbba`, y2];
// tz @54078
var tz = 0.34;
// nz @54079
var nz = 0.16;
// rz @54080
var rz = class {
    direction = new J();
    hot = new B(`#ff4e0f`);
    light = new B(`#ffce48`);
    cool = new B();
    stripe = new B();
    glow = new B();
    spiral = new J();
    tangent = new J();
    previous = new J();
    trailPoints = Array.from({ length: 20 }, () => Object.assign(new J(), { age: 0 }));
    trailIndex = 0;
    sparks = new to(new mc(1), new Ri(), 160);
    pieces = [];
    after = [];
    ribbon = (function (e) {
      var t;
      let n = new Ri({ transparent: !0, opacity: 0.44, depthWrite: !1, blending: 2 });
      return new to(
        new vc(1, 16, 12),
        ((t = n),
        (t.onBeforeCompile = (e) => {
          ((e.vertexShader = e.vertexShader
            .replace(
              `#include <common>`,
              `#include <common>
varying float facing;`,
            )
            .replace(
              `#include <project_vertex>`,
              `#include <project_vertex>
        vec3 outward = normal;
        #ifdef USE_INSTANCING
          mat3 puff = mat3(instanceMatrix);
          outward /= vec3(dot(puff[0], puff[0]), dot(puff[1], puff[1]), dot(puff[2], puff[2]));
          outward = puff * outward;
        #endif
        facing = abs(dot(normalize(normalMatrix * outward), normalize(-mvPosition.xyz)));`,
            )),
            (e.fragmentShader = e.fragmentShader
              .replace(
                `#include <common>`,
                `#include <common>
varying float facing;`,
              )
              .replace(
                `#include <color_fragment>`,
                `#include <color_fragment>
diffuseColor.a *= facing * facing;`,
              )));
        }),
        t),
        e,
      );
    })(24);
    pulseAge = 1;
    key = new nr();
    lamp = new au(`#ff741c`, 0, 3, 1);
    confetti;
    pulse;
    constructor(e) {
      ((this.confetti = new zR(e)),
        (this.pulse = a2(
          e,
          new yc(1, 0.042, 7, 64),
          new Ri({ color: `#fff3a8`, transparent: !0, opacity: 0, depthWrite: !1 }),
        )),
        this.sparks.setColorAt(0, this.light),
        this.ribbon.setColorAt(0, this.light),
        e.add(this.sparks, this.ribbon, this.lamp),
        (this.sparks.frustumCulled = this.ribbon.frustumCulled = !1),
        (this.sparks.count = this.ribbon.count = 0),
        (this.pulse.castShadow = !1));
    }
    clear() {
      ((this.pulseAge = 1), (this.after = []), (this.pieces = []));
    }
    emit(e, t, n) {
      let r = e.type === `dunk`,
        i = r || e.type === `score`,
        a = t.players[t.ball.from],
        o = r && t.ball.style === 8,
        s = r && a && (gh(a) || a.hangAt);
      ((r && !s) || e.type === `block`) &&
        ((this.pulseAge = 0),
        this.pulse.position.set(e.x, e.y, e.z),
        this.pulse.rotation.set(r ? e2 / 2 : 0.3, 0, r ? 0.18 : 0));
      let c = r && t.players.some((e) => e.act === `dunk` && e.flair),
        l = r
          ? o
            ? 7
            : s
              ? 40
              : c
                ? 160
                : 84
          : i
            ? 36
            : e.type === `block`
              ? 24
              : e.type === `cross`
                ? 12
                : e.type === `steal`
                  ? 16
                  : 0,
        u = Math.round(l * I3[n].effects);
      for (let n = 0; n < u && this.pieces.length < 160; n++) {
        let r = Math.random() * t2,
          i = Math.random() * 4.8 + 0.45,
          a = new B(n % 4 == 1 ? t.roster[e.team].trim : ez[n % 4]);
        this.pieces.push({
          pos: new J(e.x, e.y + (s ? -0.48 : 0.1), e.z),
          vel: new J(Math.cos(r) * i, i * Math.random() + 0.45, Math.sin(r) * i),
          size: (0.025 + Math.random() * 0.05) * (s ? 0.42 : 1),
          life: 0.33 + Math.random() * 0.44,
          color: a,
        });
      }
    }
    update(e, t, n, r, i = 0, a = 0) {
      var o;
      (this.confetti.update(e, a, r ? 0 : I3[i].effects),
        (this.pulseAge += t),
        (this.pulse.visible = this.pulseAge < 0.32),
        this.pulse.visible &&
          (this.pulse.scale.setScalar(0.29 + this.pulseAge ** 0.65 * 4.3),
          (o = this.pulse.material),
          !Array.isArray(o) &&
            `isMeshBasicMaterial` in o &&
            o.isMeshBasicMaterial === !0 &&
            (this.pulse.material.opacity = (1 - this.pulseAge / 0.32) ** 2)),
        this.trail(e, t, n, r),
        this.particles(t));
    }
    trail(e, t, n, r) {
      if (!n.visible) {
        this.after.length = this.ribbon.count = this.lamp.intensity = 0;
        return;
      }
      let i = e.hot[e.side] > 0,
        a = e.players[e.owner],
        o = e.ball.taken > 0,
        s =
          a?.act === `dunk`
            ? a.style === 8
            : e.ball.slam && (e.ball.style === 8 || e.players[e.ball.from]?.hangAt),
        c = a?.act === `dunk` && a.fit.jett,
        l =
          i ||
          (!s && ((e.ball.glass && e.ball.banked) || a?.act === `dunk` || (e.ball.slam && e.pauseFor > 0.8))),
        u = !l && !a?.spec.motion && a?.handle,
        d = u ? W(u.tick / 10) * W((u.end - u.tick) / 12) : 0,
        f = e.ball.mode === `pass` || e.ball.mode === `lob`,
        p = d > 0 || l || f || e.ball.mode === `shot`,
        m = f && !l && e.ball.delivery ? e.players[e.ball.from].passFlair : 0,
        h = m * m * W(e.ball.age / 0.065) * W((e.ball.flight - e.ball.age) / 0.09),
        g = a?.act === `dunk` ? W((a.t - (ig - 0.22)) / 0.19) : e.ball.slam ? 1 - W(e.ball.age / 0.23) : 0;
      ((this.ribbon.material.opacity = (d ? d * 0.8 : c ? 0.3 : 0.7) * (1 - 0.82 * g)),
        (this.ribbon.material.opacity *= 1 - H(e.ball.taken / nz)),
        (this.lamp.intensity = o ? 0 : c ? 0.3 : l ? 2.2 - 1.6 * g : 0),
        this.lamp.position.copy(n.position));
      let _ = this.after;
      if (!p || r || (s && !i)) _.length = 0;
      else if (t > 0) {
        for (let e of _) e.age += o ? 2 * t : t;
        if (
          (_.length && _[0].distanceTo(n.position) > 1.6 && (_.length = 0),
          !o && (!_.length || n.position.distanceTo(_[0]) > 0.041))
        ) {
          let e = this.trailPoints[this.trailIndex].copy(n.position);
          ((e.age = 0), _.unshift(e), (this.trailIndex = (this.trailIndex + 1) % this.trailPoints.length));
        }
        let e = _.filter((e) => e.age < tz).length;
        _.length = Math.min(e, d ? 6 : l ? 19 : 11);
      }
      let v = this.key,
        y = this.cool.set(e.roster[e.side].trim);
      this.stripe.copy(y).lerp(this.light, h * 0.92);
      let b = 0;
      ((this.ribbon.count = Math.max(0, _.length - 1)),
        _.forEach((t, n) => {
          if (!_[n + 1]) return;
          let r =
            (function (e, t, n) {
              let r = 1 - e;
              if (!n) return r;
              let i = 0.55 + 0.45 * Math.min(1, e * 5);
              return Math.sqrt(r) * i * (1 + 0.22 * Math.sin(t * 52 + e * 9));
            })(n / _.length, t.age, l) * (d ? 0.07 : c ? 0.05 : l ? 0.19 - 0.11 * g : 0.095);
          (v.position.copy(t).lerp(_[n + 1], 0.5),
            (v.position.y += l ? 0.9 * t.age * t.age : 0),
            v.lookAt(t),
            v.scale.set(r, r, t.distanceTo(_[n + 1]) * 1.3 + r * 0.8),
            v.updateMatrix(),
            this.ribbon.setMatrixAt(n, v.matrix));
          let i = n / _.length;
          if (
            (this.glow.copy(l ? this.light : y),
            l && this.glow.lerp(this.hot, W(i * 2.4)),
            this.ribbon.setColorAt(n, this.glow.multiplyScalar(1 - i * i)),
            h > 0 && _.length > 2)
          ) {
            let r = this.tangent.subVectors(_[n + 1], t);
            b += r.length();
            let i = 4.1 * b - 18 * e.ball.age,
              a = h * Math.sin((Math.PI * (n + 1)) / _.length);
            (this.spiral.set(r.z, 0, -r.x).normalize().multiplyScalar(Math.cos(i)),
              (this.spiral.y = Math.sin(i)),
              this.spiral.multiplyScalar(0.175 * a).add(_[n + 1]),
              n || this.previous.copy(t),
              v.position.lerpVectors(this.previous, this.spiral, 0.5),
              v.lookAt(this.previous));
            let o = 0.034 * a;
            (v.scale.set(o, o, this.previous.distanceTo(this.spiral) * 1.13), v.updateMatrix());
            let s = this.ribbon.count++;
            (this.ribbon.setMatrixAt(s, v.matrix),
              this.ribbon.setColorAt(s, this.stripe),
              this.previous.copy(this.spiral));
          }
        }),
        (this.ribbon.instanceMatrix.needsUpdate = !0),
        this.ribbon.instanceColor && (this.ribbon.instanceColor.needsUpdate = !0));
    }
    particles(e) {
      let t = this.key,
        n = 0;
      for (let r of this.pieces) {
        if (((r.life -= e), r.life < 0)) continue;
        ((r.vel.y -= 9 * e),
          r.pos.addScaledVector(r.vel, e),
          t.position.copy(r.pos),
          t.lookAt(this.direction.addVectors(r.pos, r.vel)));
        let i = r.size * H(r.life * 3);
        (t.scale.set(i, i * 0.63, i * 3),
          t.updateMatrix(),
          this.sparks.setMatrixAt(n, t.matrix),
          this.sparks.setColorAt(n, r.color),
          (this.pieces[n++] = r));
      }
      ((this.pieces.length = this.sparks.count = n),
        (this.sparks.instanceMatrix.needsUpdate = !0),
        this.sparks.instanceColor && (this.sparks.instanceColor.needsUpdate = !0));
    }
  };
// vY @64252
var vY = 0.4;
// yY @64253
var yY = class {
    source;
    sourceBall;
    view;
    previous;
    ball = { x: 0, y: 0, z: 0 };
    tick = -1;
    time = 0;
    capture(e) {
      (e !== this.source &&
        ((this.source = e),
        (this.view = D1(e)),
        (this.view.players = e.players.map((e) => D1(e))),
        (this.previous = e.players.map((e) => D1(e)))),
        this.sourceBall !== e.ball && ((this.sourceBall = e.ball), (this.view.ball = D1(e.ball))),
        (this.tick = e.tick),
        (this.time = e.time));
      for (let t of e.players) {
        let e = this.previous[t.id];
        ((e.x = t.x),
          (e.y = t.y),
          (e.z = t.z),
          (e.vx = t.vx),
          (e.vz = t.vz),
          (e.run = t.run),
          (e.bounce = t.bounce),
          (e.dribbles = t.dribbles),
          (e.landing = t.landing),
          (e.t = t.t),
          (e.act = t.act),
          (e.handle = t.handle),
          (e.facing = t.facing));
      }
      ((this.ball.x = e.ball.x), (this.ball.y = e.ball.y), (this.ball.z = e.ball.z));
    }
    sample(e, t) {
      if (e !== this.source || e.tick !== this.tick + 1 || e.time < this.time) return e;
      if (this.sourceBall !== e.ball) {
        let { x: t, y: n, z: r } = (this.sourceBall = e.ball);
        ((this.view.ball = D1(e.ball)), (this.ball = { x: t, y: n, z: r }));
      }
      let n = H(t / G),
        r = U(this.time, e.time, n),
        i = r - this.view.time,
        a = i >= 0 && i < 0.1 ? 1 - Math.exp(-i * 40) : 1;
      this.view.time = r;
      for (let t of e.players) {
        let r = this.previous[t.id],
          i = this.view.players[t.id],
          o = Math.hypot(t.x - r.x, t.z - r.z) > vY ? 1 : n;
        ((i.x = U(r.x, t.x, o)), (i.y = U(r.y, t.y, o)), (i.z = U(r.z, t.z, o)));
        let s = t.act === `run` ? a : 1;
        ((i.vx = U(i.vx, U(r.vx, t.vx, n), s)),
          (i.vz = U(i.vz, U(r.vz, t.vz, n), s)),
          (i.run = U(r.run, t.run, n)),
          (i.landing = t.landing > r.landing ? t.landing : U(r.landing, t.landing, n)));
        let c = r.act === t.act && r.handle === t.handle,
          l = c && t.act === `run` && e.owner === t.id,
          u = l && t.dribbles === r.dribbles + 1,
          d = l ? U(r.bounce, t.bounce + Number(u), n) : t.bounce;
        ((i.bounce = d % 1),
          (i.dribbles = u && d < 1 ? r.dribbles : t.dribbles),
          (i.t = c ? U(r.t, t.t, n) : t.t),
          (i.handle = c && t.handle ? D1(t.handle).interpolate(i.t) : t.handle));
        let f = t.facing - r.facing;
        i.facing = r.act === t.act ? r.facing + Math.atan2(Math.sin(f), Math.cos(f)) * n : t.facing;
      }
      let o = e.ball;
      return (
        (this.view.ball.age = o.delivery ? o.age - (e.time - r) : o.age),
        (this.view.ball.x = U(this.ball.x, o.x, n)),
        (this.view.ball.y = U(this.ball.y, o.y, n)),
        (this.view.ball.z = U(this.ball.z, o.z, n)),
        this.view
      );
    }
  };
export { rz, m1, S1, w1, E1, F3, zR, yY, L3, a2, I3, t2, ez, nz, tz, p1, v1, h1, g1, y1, x1, b1, _1, C1, T1, T3, O3, A3, P3, D3, E3, h3, f3, p3, m3, k3, I4, M3, N3, j3, o3, r3, g3, s3, i3, _3, v3, c3, y3, l3, n3, a3, z4, e3, u3, FR, L9, LR, RR, w4, IR, vY, i2, y2, n1, s1, u1, l1, c1, d1, f1, a1, i1, o1, r1, x3, b3, w3, S3, C3, d3, t3, I9, k9, N9, O9, C9, F9, A9, T4, E9, T9, hy, w9, Am, my, py };

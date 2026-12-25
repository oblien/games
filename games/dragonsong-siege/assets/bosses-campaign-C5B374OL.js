import {
  V as W,
  Q as _t,
  g as be,
  q as U0,
  av as Oe,
  ai as qe,
  ah as Fa,
  aj as ga,
  D as bt,
  aa as Yn,
  a as Yt,
  I as As,
  f as _0,
  b as Ae,
  ad as Zt,
  h as Qt,
  P as re,
  c as To,
  B as Ni,
  E as _u,
  i as Tx,
  X as Hr,
  T as Ex,
  aw as Pe,
  ap as Do,
  am as Je,
  l as P0,
  d as Dn,
  e as Fh,
  k as is,
  j as ks,
  t as hl,
  ae as Iu,
  A as Bx,
  ax as Dx,
} from './three.module-DmVVhVvg.js';
import { m as $f } from './BufferGeometryUtils-Da9MWot5.js';
import { N as xt } from './fx-SsD-wn0D.js';
import { E as B0, a as F0 } from './elements-QiB4Q42q.js';
import { E as fe } from './sim-BNxAbF9r.js';
import { f as pl } from './bossmoves-_akpE3BO.js';
import './map-BTntZ7Ml.js';
import './defs-CM7LMm90.js';
import './resolve-C556_1NC.js';
const ts = Math.PI,
  xe = ts * 2,
  K = (e, t) => e + Math.random() * (t - e),
  No = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  Z0 = (e, t, o) => {
    const s = No((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Uo = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  ht = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Xt = (e) => !!e && !e.dead,
  f1 = (e) => !!e && (e.flags & 2) !== 0,
  Le = new be(),
  me = new _t(),
  za = new _t(),
  I0 = new W(),
  g0 = new W(),
  ct = new W(),
  w0 = new W();
new W();
const Un = new W(0, 1, 0),
  Tf = new W(1, 0, 0),
  $e = new be().makeScale(0, 0, 0),
  Ef = new _t(),
  Bf = B0.tho.rgb,
  d1 = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || Bf;
  },
  Df = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || Bf;
  },
  u1 = (e) => [e[0] * 1.35, e[1] * 1.2, e[2] * 0.9],
  h1 = (e) => [e[0] * 0.55, e[1] * 0.28, e[2] * 0.12],
  uo = [3.1, 2.85, 2.35],
  Ht = [2.5, 1.3, 0.5],
  Fi = [0.85, 0.38, 0.12],
  ds = [2.9, 1.05, 0.32],
  Ui = [1, 0.2, 0.03],
  xl = [0.55, 1.8, 1.4],
  ml = [0.1, 0.42, 0.33],
  Zl = [1.55, 1.7, 2],
  vi = [0.3, 0.32, 0.38],
  zo = [0.46, 0.38, 0.27],
  Ko = [0.6, 0.52, 0.4];
function E0(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function es(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function kn(e, t, o, s = 2.4) {
  var a;
  return Xt(e) && (a = e.model) != null && a.getAnchor && (e.model.getAnchor(t, o), o.y > 0.3)
    ? o
    : o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
function p1(e, t, o) {
  var i;
  if (
    Xt(e) &&
    (i = e.model) != null &&
    i.getAnchor &&
    (e.model.getAnchor(t ? 'handL' : 'handR', o), o.y > 0.3)
  )
    return o;
  const s = (e == null ? void 0 : e.rotY) || 0,
    a = t ? 0.9 : -0.9,
    n = ((e == null ? void 0 : e.height) || 3.4) * ((e == null ? void 0 : e.grown) || 1);
  return o.set(
    (e ? e.pos.x : 0) + Math.cos(s) * a + Math.sin(s) * 0.6,
    n * 0.5,
    (e ? e.pos.z : 0) - Math.sin(s) * a + Math.cos(s) * 0.6,
  );
}
function Rs(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && ((t && t.dead) || e.over) && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function Uf(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * xe,
      p = K(a, n),
      f = K(0.35, 0.6),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + K(-1, 0.6);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, K(0.12, 0.2), 0.04, l, r, 1, 0, 0);
  }
}
function Os(e, t, o, s, a, n = 1.6, i = 0.42) {
  for (let l = 0; l < s; l++) {
    const r = Math.random() * xe,
      c = Math.cos(r),
      d = Math.sin(r);
    e.smoke.emit(
      t + c * a * Math.random(),
      K(0.2, 0.6),
      o + d * a * Math.random(),
      c * K(0.8, 2.2),
      K(0.6, 1.6),
      d * K(0.8, 2.2),
      K(0.8, 1.3),
      n * 0.6,
      n * 1.6,
      zo,
      Ko,
      i,
      1.6,
      -0.2,
    );
  }
}
function kf(e, t, o, s, a, n, i) {
  for (let l = 0; l < a; l++) {
    const r = Math.random() * xe,
      c = Math.cos(r),
      d = Math.sin(r),
      p = K(0.4, 1) * i;
    e.sparks.emit(
      t + c * n * K(0.3, 1),
      o + K(-0.8, 0.8),
      s + d * n * K(0.3, 1),
      c * p,
      K(1.5, 4.5),
      d * p,
      K(0.8, 1.3),
      K(0.14, 0.26),
      0.05,
      Math.random() < 0.7 ? xl : Ht,
      ml,
      1,
      0.6,
      11,
      1,
    );
  }
}
function Ux(e, t, o, s) {
  var r;
  const a = (r = e.fx.camera) == null ? void 0 : r.position;
  if (!a) return s.set(1, 0, 0);
  const n = a.x - t,
    i = a.z - o,
    l = Math.hypot(n, i) || 1;
  return s.set(i / l, 0, -n / l);
}
const x1 =
    xt +
    `
uniform float uLdr;
uniform vec3 uEl;
const vec3 VERD = vec3(0.55, 1.8, 1.4);
const vec3 SAFE = vec3(0.55, 1.45, 1.2);
const vec3 BRZ = vec3(2.4, 1.25, 0.48);
float fbm2(vec2 p){ return 0.62 * vnoise(p) + 0.38 * vnoise(p * 2.07 + 13.1); }
vec3 lineCol(){ return uEl * vec3(1.3, 1.14, 0.82); }

vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }
vec2 rot2(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float sdRBox(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }

float sdPalm(vec2 q){
float d = sdRBox(q - vec2(0.0, -0.2), vec2(0.27, 0.27), 0.12);
d = min(d, sdCap(q, vec2(-0.2, 0.0), vec2(-0.24, 0.29), 0.064));
d = min(d, sdCap(q, vec2(-0.07, 0.04), vec2(-0.08, 0.43), 0.07));
d = min(d, sdCap(q, vec2(0.07, 0.04), vec2(0.08, 0.4), 0.068));
d = min(d, sdCap(q, vec2(0.2, 0.0), vec2(0.24, 0.27), 0.062));
d = min(d, sdCap(q, vec2(0.25, -0.3), vec2(0.46, -0.07), 0.07));
return d;
}
`,
  kx = `
varying vec2 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  Ox =
    x1 +
    `
uniform vec2 uC, uDir;
uniform float uMode, uR, uR0, uR1, uHalf, uFill, uRimK, uA, uFront, uErupt, uSeed, uTime, uAlpha, uHeat, uN, uSkip;
varying vec2 vW;




float skipOf(float j){ return mod(floor(uSkip / pow(2.0, j) + 0.001), 2.0); }
void lanes(vec2 p, float d, float e, vec3 L, inout vec3 g, inout float a){
vec2 pr = vec2(-uDir.y, uDir.x);
float al = dot(p, uDir), s = dot(p, pr);
float n = uN, hw = uHalf, sp = uA, len = uR;
float halfSet = (n - 1.0) * 0.5 * sp + hw;
if (abs(s) > halfSet + 0.6 || al < -0.9 || al > len + 0.9) discard;
float ex = fwidth(s) * 1.2 + 0.002, ea = fwidth(al) * 1.2 + 0.002;
float j = clamp(floor(s / sp + (n - 1.0) * 0.5 + 0.5), 0.0, n - 1.0);
float ls = s - (j - (n - 1.0) * 0.5) * sp, as = abs(ls);
float nb = j + (ls < 0.0 ? -1.0 : 1.0);
float nbDanger = (nb >= 0.0 && nb <= n - 1.0) ? 1.0 - skipOf(nb) : 0.0;
float inA = step(0.0, al) * step(al, len);
float inL = (1.0 - smoothstep(hw - ex, hw + ex, as)) * smoothstep(-ea, ea, al) * (1.0 - smoothstep(len - ea, len + ea, al));
if (skipOf(j) > 0.5) {

float k = uErupt < 0.0 ? 1.0 : max(0.0, 1.0 - uErupt / 0.35);
float sh = hw - 0.27;
float inS = smoothstep(0.3, 1.0, al) * (1.0 - smoothstep(len - 1.0, len - 0.3, al));
float edgeL = (1.0 - smoothstep(0.035, 0.035 + ex, abs(as - sh))) * inS;
float cell = (fract(al / 1.6) - 0.5) * 1.6;
float dia = (1.0 - smoothstep(0.24, 0.24 + ex * 2.0, abs(cell) * 0.9 + as * 1.4)) * inS;

float backN = (1.0 - smoothstep(0.11, 0.11 + ex, abs(as - hw + 0.12))) * inA * nbDanger;
g += SAFE * (edgeL * 0.6 + dia * 0.85 + inL * 0.04) * k;
a += (edgeL * 0.22 + dia * 0.3) * k + backN * 0.5 * (uErupt < 0.0 ? 1.0 : exp(-uErupt * 4.0));
return;
}

float outer = 1.0 - nbDanger;
float rimS = (1.0 - smoothstep(0.065, 0.065 + ex, abs(as - hw + 0.065))) * inA * outer;
float backS = (1.0 - smoothstep(0.12, 0.12 + ex, abs(as - hw - 0.12))) * inA * outer;
float vl = (1.0 - smoothstep(0.03, 0.03 + ex, abs(as - hw + 0.25))) * inA * outer * smoothstep(0.5, 1.5, al);
float seam = (1.0 - smoothstep(0.02, 0.02 + ex, abs(as - hw))) * inA * nbDanger;
float cap = (1.0 - smoothstep(0.07, 0.07 + ea, min(abs(al + 0.07), abs(al - len - 0.07)))) * step(as, hw);

float P = hw * 1.25;
vec2 q = vec2(ls, mod(al - 0.6 * P, P) - 0.5 * P) / (hw * 0.62);
float pd = sdPalm(q);
float pw = fwidth(pd) + 0.01;
float print = (1.0 - smoothstep(-pw, pw, pd)) * inL * smoothstep(0.6, 1.4, al) * (1.0 - smoothstep(len - 1.4, len - 0.6, al));
float prim = (1.0 - smoothstep(0.0, 0.035 + pw, abs(pd))) * inL * smoothstep(0.6, 1.4, al) * (1.0 - smoothstep(len - 1.4, len - 0.6, al));

float cv = fract(al * 0.3 - as * 0.22 - uTime * (0.35 + 0.9 * uFill));
float ch = smoothstep(0.8, 0.88, cv) * (1.0 - smoothstep(0.92, 0.99, cv)) * inL * (1.0 - print);

float u = uErupt < 0.0 ? uFill : 1.0;
float fillTo = u * (len + 1.0);
float filled = inL * (1.0 - smoothstep(fillTo - 1.5, fillTo, al));
float pulse = 0.85 + 0.15 * sin(uTime * (5.0 + 9.0 * u));
vec3 gW = L * rimS * (0.7 + 0.45 * u) * pulse + VERD * 0.45 * vl + filled * (L * 0.03 + L * ch * (0.07 + 0.16 * u)) + BRZ * (print * 0.12 + prim * 0.45) * filled * (0.4 + 0.6 * u);
float aW = backS * 0.5 + seam * 0.2 + cap * 0.45 + vl * 0.1 + inL * (0.1 + 0.06 * u) + filled * (0.12 + 0.2 * u + ch * 0.1) + prim * filled * 0.12;
if (uErupt < 0.0) { g += gW * uRimK; a += aW * uRimK; return; }

float since = uErupt;
float behind = step(al, uFront);
float front = (1.0 - smoothstep(0.0, 1.3, abs(al - uFront))) * inL * (1.0 - smoothstep(0.3, 0.55, since));
float st = smoothstep(0.55, 0.85, vnoise(vec2(ls * 2.2 + uSeed, al * 0.3 - since * 7.0)));
float cool = exp(-since * 2.0), gone = 1.0 - smoothstep(0.5, 1.3, since);
vec3 gB = mix(BRZ, vec3(3.0, 2.6, 2.0), 0.45) * front * 0.55 + inL * L * st * 0.4 * cool + L * rimS * exp(-since * 4.0) + BRZ * prim * 0.5 * cool;
float aB = front * 0.3 + inL * (0.14 + 0.18 * st) * cool + (backS * 0.5 + cap * 0.4) * exp(-since * 4.0) + (print * 0.3 + prim * 0.15) * gone;
g += mix(gW, gB, behind); a += mix(aW, aB, behind);
}

void donut(vec2 p, float d, float e, vec3 L, inout vec3 g, inout float a){
if (d > uR1 + 0.7) discard;
vec3 S = vec3(1.5, 2.25, 2.0);
float ann = smoothstep(uR0 - e, uR0, d) * (1.0 - smoothstep(uR1 - e, uR1, d));
float safe = 1.0 - smoothstep(uR0 - e, uR0, d);
float pre = uErupt < 0.0 ? 1.0 : max(0.0, 1.0 - uErupt / 0.45);
float lineO = 1.0 - smoothstep(0.065, 0.065 + e, abs(d - uR1 + 0.065));
float backO = 1.0 - smoothstep(0.26, 0.26 + e, abs(d - uR1 - 0.13));
g += L * lineO * 1.15 * pre;
a += backO * 0.5 * pre;

float keep = uErupt < 0.0 ? 1.0 : max(0.0, 1.0 - max(0.0, uErupt - 0.5) / 0.8);
float lineI = 1.0 - smoothstep(0.1, 0.1 + e, abs(d - uR0 + 0.1));
float backI = 1.0 - smoothstep(0.16, 0.16 + e, abs(d - uR0 - 0.16));
float mouth = 1.0 - smoothstep(0.03, 0.03 + e, abs(d - uR0 * 0.7));
float halo = (1.0 - smoothstep(0.0, 1.0, uR0 - d)) * safe * (1.0 - 0.6 * uLdr);
g += (S * lineI * 1.1 + S * 0.16 * halo + S * 0.05 * safe + S * 0.25 * mouth * safe) * keep;
a += (backI * 0.55 + safe * 0.04) * keep;

float rp = fract((d - uR0) * 0.5 - uTime * (0.7 + 1.8 * uFill));
float ring = smoothstep(0.8, 0.9, rp) * (1.0 - smoothstep(0.92, 0.99, rp));
float n = vnoise(p * 0.7 + uSeed);
g += ann * pre * (L * ring * (0.25 + 0.65 * uFill) + L * 0.03);
a += ann * pre * (0.26 + 0.2 * uFill + ring * 0.12 + 0.05 * n);

if (uErupt >= 0.0){
float front = uR0 + (uR1 - uR0) * min(1.0, uErupt / 0.42);
float fr = (1.0 - smoothstep(0.0, 0.9, abs(d - front))) * (1.0 - smoothstep(0.42, 0.7, uErupt));
float behind = step(d, front) * ann;
float cool = exp(-uErupt * 1.6);
float rip = smoothstep(0.75, 0.95, fract(d * 0.9 - uErupt * 3.0));
g += ann * mix(BRZ, vec3(3.0, 2.6, 2.0), 0.5) * fr * 0.5 + behind * L * (0.15 * rip + 0.08) * cool;
a += ann * fr * 0.3 + behind * (0.2 + 0.1 * rip) * cool * (1.0 - smoothstep(0.6, 1.4, uErupt));
}
}

void cone(vec2 p, float d, float e, vec3 L, inout vec3 g, inout float a){
float along = dot(p, uDir), side = dot(p, vec2(uDir.y, -uDir.x));
float ang = atan(abs(side), along);

float de = ang - uA < 1.5707 ? d * sin(ang - uA) : d;
float sdf = max(de, d - uR);
if (sdf > 0.8) discard;
float edge = 1.0 - smoothstep(0.065, 0.065 + e, abs(sdf + 0.065));
float back = 1.0 - smoothstep(0.24, 0.24 + e, abs(sdf - 0.12));
float vl = (1.0 - smoothstep(0.03, 0.03 + e, abs(sdf + 0.25))) * smoothstep(0.8, 1.6, d);
float inside = 1.0 - smoothstep(-e, 0.0, sdf);
float pre = uErupt < 0.0 ? 1.0 : max(0.0, 1.0 - uErupt / 0.5);
g += (L * edge * 1.15 + VERD * 0.5 * vl) * uRimK;
a += (back * 0.5 + vl * 0.1) * uRimK;

float cv = fract(along * 0.42 - abs(side) * 0.3 - uTime * (1.0 + 2.2 * uFill));
float ch = smoothstep(0.8, 0.88, cv) * (1.0 - smoothstep(0.92, 0.99, cv)) * inside * smoothstep(1.2, 2.4, d);
g += inside * pre * (L * 0.03 + L * ch * (0.3 + 0.7 * uFill));
a += inside * pre * (0.12 + 0.24 * uFill + ch * 0.12);
if (uErupt >= 0.0){
float fr = (1.0 - smoothstep(0.0, 1.0, abs(d - uFront))) * inside * (1.0 - smoothstep(0.3, 0.55, uErupt));
float behind = step(d, uFront) * inside;
float st = vnoise(vec2(atan(side, along) * 26.0, d * 0.35 - uErupt * 6.0 + uSeed));
float streak = smoothstep(0.55, 0.85, st);
float cool = exp(-uErupt * 2.0);
g += mix(BRZ, vec3(3.0, 2.6, 2.0), 0.4) * fr * 0.45 + behind * L * streak * 0.5 * cool;
a += fr * 0.3 + behind * (0.18 + 0.2 * streak) * cool;
}
}

void palms(vec2 p, float d, float e, vec3 L, inout vec3 g, inout float a){
float ext = max(uR + uR0, uFront) + 0.6;
if (d > ext) discard;
vec3 HOT = vec3(2.9, 1.0, 0.3);
float ang = atan(p.y, p.x);

float warp = fbm2(p * 0.35 + uSeed) * 0.9;
float ray = abs(fract(ang * 1.2732 + warp) - 0.5) * d * 0.79;
float rays = (1.0 - smoothstep(0.03, 0.07 + 0.01 * d + fwidth(ray), ray)) * (1.0 - smoothstep(uFront - 1.5, uFront, d)) * smoothstep(0.4, 1.0, d);
if (uN > 0.5){

float cu = fract(ang / 6.2832 * uN + 0.5) - 0.5;
vec2 q = vec2(cu * 6.2832 * uR / uN, d - uR) / uR0;
float pd = sdPalm(q);
float pw = fwidth(pd) + 0.01;
float on = step(uR - uR0, uFront);
float print = (1.0 - smoothstep(-pw, pw, pd)) * on;
float rim = (1.0 - smoothstep(0.0, 0.04 + pw, abs(pd))) * on;
g += (HOT * print * 0.45 + BRZ * rim * 1.2) * uHeat + L * rim * 0.25;
a += print * 0.5 + rim * 0.15;
}
float core = 1.0 - smoothstep(0.0, uR * 0.8 + 0.5, d);
g += HOT * rays * (0.15 + 0.8 * uHeat) + HOT * core * 0.22 * uHeat;
a += rays * 0.25 + core * 0.22 * uHeat;
}

void main(){
vec2 p = vW - uC; float d = length(p);
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = lineCol();
vec3 g = vec3(0.0); float a = 0.0;
if (uMode < 0.5) lanes(p, d, e, L, g, a);
else if (uMode < 1.5) donut(p, d, e, L, g, a);
else if (uMode < 2.5) cone(p, d, e, L, g, a);
else palms(p, d, e, L, g, a);
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  qx = `
uniform float uK;
varying vec2 vQ; varying vec3 vI;
void main(){ vQ = (uv - 0.5) * 2.0 * uK; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  Px =
    x1 +
    `
uniform float uTime, uLife, uLock, uAlpha;
varying vec2 vQ; varying vec3 vI;
void main(){
float d = length(vQ);
if (d > 1.42) discard;
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = lineCol();
vec3 g = vec3(0.0); float a = 0.0;
float s = vI.x, tt = vI.y, sd = vI.z;
float inside = 1.0 - smoothstep(1.0 - e, 1.0, d);
float intro = smoothstep(0.0, 0.15, tt);
if (s < 0.0){

float ang = atan(vQ.y, vQ.x);
float dash = step(0.42, fract(ang / 6.2832 * 18.0 - uTime * 0.45));
float line = (1.0 - smoothstep(0.03, 0.03 + e, abs(d - 0.97))) * dash;
float back = (1.0 - smoothstep(0.07, 0.07 + e, abs(d - 1.07))) * dash;
vec2 r = rot2(vQ, sd * 6.2832 + uTime * 0.8);
float sh = sdRBox(r, vec2(0.5, 0.34) * (0.92 + 0.08 * sin(uTime * 2.3 + sd * 9.0)), 0.12);
float shadow = 1.0 - smoothstep(-0.16, 0.16, sh);
g += L * line * 0.95;
a += back * 0.45 + line * 0.1 + shadow * 0.42 + inside * 0.06;
} else if (s < uLock){

float k = s / uLock;
float pulse = 0.85 + 0.15 * sin(uTime * 16.0);
float line = 1.0 - smoothstep(0.035, 0.035 + e, abs(d - 0.965));
float back = 1.0 - smoothstep(0.08, 0.08 + e, abs(d - 1.07));
float vl = 1.0 - smoothstep(0.018, 0.018 + e, abs(d - 0.88));
float snapR = 1.0 + 0.38 * (1.0 - smoothstep(0.0, 0.2, s));
float snap = (1.0 - smoothstep(0.035, 0.035 + e, abs(d - snapR))) * (1.0 - smoothstep(0.16, 0.32, s));
vec2 r = rot2(vQ, sd * 6.2832 + (uTime - s) * 0.8);
float sc = 0.6 + 0.32 * k * k, soft = 0.16 * (1.0 - k) + 0.015;
float sh = sdRBox(r, vec2(0.66, 0.46) * sc, 0.07 * sc);
float shadow = 1.0 - smoothstep(-soft, soft, sh);
float sedge = (1.0 - smoothstep(0.0, 0.03 + e, abs(sh))) * k;
g += L * line * 0.9 * pulse + vec3(3.0, 2.6, 2.0) * snap * 0.45 + VERD * 0.45 * vl + L * 0.4 * sedge + L * 0.12 * inside * k;
a += back * 0.55 + inside * (0.12 + 0.16 * k) + shadow * (0.3 + 0.45 * k) + snap * 0.2 + vl * 0.08;
} else {

float age = s - uLock;
vec2 r = rot2(vQ, sd * 6.2832 + (uTime - s) * 0.8);
float n = vnoise(vQ * 3.0 + sd * 13.0);
float fl = exp(-age * 9.0), cool = exp(-age * 1.2);
float fade = 1.0 - smoothstep(uLife - 1.0, uLife, age);
g += vec3(3.0, 2.6, 2.0) * inside * fl * 0.3;
float dent = 1.0 - smoothstep(-0.05, 0.08, sdRBox(r, vec2(0.55, 0.38), 0.05) + (n - 0.5) * 0.08);
a += dent * 0.45 * fade * (1.0 - fl) + inside * 0.1 * fade;
float ang = atan(vQ.y, vQ.x);
float ray = abs(fract(ang * 1.1141 + vnoise(vQ * 1.7 + sd * 5.0) * 0.6) - 0.5) * d;
float rays = (1.0 - smoothstep(0.012, 0.045, ray)) * smoothstep(0.35, 0.55, d) * (1.0 - smoothstep(0.85, 1.1, d));
g += L * rays * (0.2 + 1.2 * cool) * fade;
a += rays * 0.28 * fade;
}
g *= intro; a *= intro;
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  _x = `
varying vec3 vO, vN, vW, vI;
void main(){
vO = position; vI = instanceColor;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
vW = w.xyz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  Ix =
    x1 +
    `
uniform vec3 uSun; uniform float uTime, uShape;
varying vec3 vO, vN, vW, vI;
void main(){
float kind = floor(vI.z + 0.001), dis = (vI.z - kind) / 0.9;
float nd = vnoise(vO.xy * 5.0 + vO.z * 3.7 + vI.y * 3.0);
if (dis > 0.0 && nd < dis) discard;
float burn = dis > 0.0 ? 1.0 - smoothstep(0.0, 0.1, nd - dis) : 0.0;
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
vec3 V = normalize(cameraPosition - vW);
float ndl = dot(N, uSun);
float lit = 0.38 + 0.4 * smoothstep(-0.06, 0.06, ndl) + 0.28 * smoothstep(0.5, 0.58, ndl);
float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0);
vec3 L = lineCol();
float glow = vI.x;
vec3 col;
if (kind < 0.5){

float n = fbm(vO.xz * 2.2 + vO.y * 1.7 + vI.y * 9.0);
col = vec3(0.075, 0.06, 0.048) * lit * (0.65 + 0.7 * n);
col += vec3(0.3, 0.24, 0.16) * fres * 0.6;
float vein = 1.0 - smoothstep(0.015, 0.04, abs(n - 0.5));
col += L * glow * (vein * 0.65 + 0.1);
} else if (kind < 1.5){

float ang = atan(vO.z, vO.x);
float drip = fbm(vec2(ang * 3.0 + vI.y * 5.0, vO.y * 1.6));
float verd = smoothstep(0.5, 0.72, drip + 0.22 * (1.0 - vO.y));
col = mix(vec3(0.11, 0.045, 0.016), vec3(0.025, 0.13, 0.095), verd * 0.85) * lit;
vec3 R = reflect(-V, N);
col += vec3(1.0, 0.65, 0.32) * pow(max(dot(R, uSun), 0.0), 12.0) * 0.5 * (1.0 - verd * 0.7);
col += vec3(0.6, 0.32, 0.12) * fres * 0.5;
if (uShape > 0.5){

float y = vO.y;
float bands = (1.0 - smoothstep(0.008, 0.016, abs(y - 0.07))) + (1.0 - smoothstep(0.006, 0.013, abs(y - 0.46)))
+ (1.0 - smoothstep(0.006, 0.013, abs(y - 0.52))) + (1.0 - smoothstep(0.008, 0.016, abs(y - 0.88)));
float a4 = fract(ang / 6.2832 * 4.0);
float vband = (1.0 - smoothstep(0.012, 0.022, abs(a4 - 0.5))) * step(0.07, y) * step(y, 0.88);
vec2 bq = vec2(fract(ang / 6.2832 * 24.0) - 0.5, fract((y - 0.585) / 0.09) - 0.5);
float boss = (1.0 - smoothstep(0.17, 0.25, length(bq))) * step(0.585, y) * step(y, 0.855) * step(0.07, abs(a4 - 0.5));
float seat = (1.0 - smoothstep(0.0, 0.012, abs(length(vec2((a4 - 0.0) * 1.6, y - 0.28)) - 0.07))) + (1.0 - smoothstep(0.0, 0.012, abs(length(vec2((a4 - 1.0) * 1.6, y - 0.28)) - 0.07)));
col += vec3(0.42, 0.22, 0.08) * (bands + vband + seat) * lit * 0.8 + vec3(0.4, 0.22, 0.08) * boss * lit * 0.8;
col += BRZ * (bands + vband) * glow * 0.35;
}
col += BRZ * glow * (0.06 + 0.45 * fres);
} else {

float gr = fbm(vec2(vO.x * 1.5, atan(vO.z, vO.y) * 2.0) + vI.y);
col = vec3(0.09, 0.05, 0.025) * lit * (0.7 + 0.6 * gr) + vec3(0.3, 0.2, 0.1) * fres * 0.5;
float cap = smoothstep(0.4, 0.43, abs(vO.x));
col = mix(col, vec3(0.13, 0.06, 0.02) * lit + vec3(0.6, 0.32, 0.12) * fres * 0.6, cap);
col += BRZ * glow * 0.3;
}
col += BRZ * burn * 1.4;
gl_FragColor = vec4(ldr(col), 1.0);
}`,
  Nx = `
varying vec3 vO, vN, vW, vI;
void main(){
vO = position; vI = instanceColor;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
vW = w.xyz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  Fx =
    x1 +
    `
uniform float uKind, uTime, uAlpha; uniform vec3 uCol;
varying vec3 vO, vN, vW, vI;
void main(){
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
vec3 V = normalize(cameraPosition - vW);
float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.0);
vec3 g = vec3(0.0); float a = 0.0;
float k = vI.x;
if (uKind < 0.5){

float v = vO.y, ang = atan(vO.z, vO.x);
float prof = pow(clamp(1.0 - v, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.06, v);
float st = vnoise(vec2(ang * 10.0 + vI.z * 17.0, v * 2.5 - uTime * 3.5));
g = uCol * prof * (0.08 + 0.32 * st) * (0.6 + 0.6 * fres) + VERD * 0.18 * prof * fres;
a = prof * (0.07 + 0.14 * st) * (0.6 + fres);
} else if (uKind < 1.5){

float v = vO.y, ang = atan(vO.z, vO.x) / 6.2832 + 0.5;
float seg = floor(ang * 14.0), f = fract(ang * 14.0);
float keepSeg = step(hash21(vec2(seg, vI.z * 7.0)), vI.y);
float gap = smoothstep(0.02, 0.07, f) * (1.0 - smoothstep(0.93, 0.98, f));
float prof = 1.0 - smoothstep(0.15, 0.5, abs(v - 0.5));
float core = 1.0 - smoothstep(0.0, 0.2, abs(v - 0.5));
float hum = 0.75 + 0.25 * sin(uTime * 7.0 + ang * 25.0 + vI.z * 3.0);
g = (uCol * prof * 0.6 + vec3(3.0, 2.6, 2.0) * core * 0.2 + VERD * 0.6 * prof * fres) * hum * keepSeg * gap;
a = prof * 0.45 * hum * keepSeg * gap;
} else {

float n = vnoise(vO.xy * 7.0 + vI.z * 9.0);
float thr = vI.y * (0.55 + vO.y);
if (n < thr) discard;
float edge = vI.y > 0.0 ? 1.0 - smoothstep(0.0, 0.12, n - thr) : 0.0;
float crease = 1.0 - smoothstep(0.02, 0.05, abs(vnoise(vO.xy * 3.0 + 4.0) - 0.5));
float face = 0.5 + 0.5 * N.y;
g = uCol * (0.05 + 0.05 * face + 0.45 * fres) + VERD * crease * 0.22 + uCol * edge * 0.45;
a = 0.55 + 0.35 * fres;
}
gl_FragColor = premul(g * k * uAlpha, a * k * uAlpha);
}`,
  Nu = () => new Zt(),
  gh = {
    ground: {
      vs: kx,
      fs: Ox,
      decal: 1,
      u: () => ({
        uC: Nu(),
        uDir: Nu(),
        uMode: 0,
        uR: 1,
        uR0: 1,
        uR1: 2,
        uHalf: 0.5,
        uFill: 0,
        uRimK: 0,
        uA: 0.5,
        uFront: -1,
        uErupt: -1,
        uSeed: 0,
        uHeat: 0,
        uN: 0,
        uSkip: 0,
      }),
    },
    hunt: { vs: qx, fs: Px, decal: 1, u: () => ({ uK: Ir, uLife: Xc, uLock: 0.7 }) },
    solid: { vs: _x, fs: Ix, opaque: 1, u: () => ({ uSun: new W(-0.45, 0.8, 0.4).normalize(), uShape: 0 }) },
    shell: { vs: Nx, fs: Fx, double: 1, u: () => ({ uKind: 0, uCol: new W(...Ht) }) },
  },
  gx = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function wn(e, t, o = Bf) {
  const s = gh[e],
    a = {
      uLdr: { value: t && Uo(t) === 'low' ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return new U0({
    uniforms: a,
    vertexShader: s.vs,
    fragmentShader: s.fs,
    transparent: !s.opaque,
    depthWrite: !!s.opaque,
    side: s.double ? bt : Yn,
    ...(s.opaque ? {} : gx),
    ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
const Fu = new Map(),
  na = (e, t) => {
    let o = Fu.get(e);
    return (o || ((o = t()), Fu.set(e, o)), o);
  },
  Ha = new Qt(new W(), 1e5),
  Wr = () => na('plane', () => new re(1, 1).rotateX(-ts / 2)),
  Hh = (e) =>
    na('wall' + e, () => {
      const t = new To(1, 1, 1, ht(e, 56, 40, 28), 1, !0).translate(0, 0.5, 0);
      return ((t.boundingSphere = Ha), t);
    }),
  Hx = () =>
    na('slab', () => {
      const e = new Ni(1, 1, 1),
        t = e.toNonIndexed();
      e.dispose();
      const o = t.attributes.position,
        s = new Map();
      for (let a = 0; a < o.count; a++) {
        const n = `${o.getX(a)},${o.getY(a)},${o.getZ(a)}`;
        let i = s.get(n);
        (i || ((i = [K(-0.06, 0.06), K(-0.12, 0.12), K(-0.06, 0.06)]), s.set(n, i)),
          o.setXYZ(a, o.getX(a) + i[0], o.getY(a) * (1 + i[1]), o.getZ(a) + i[2]));
      }
      return (t.computeVertexNormals(), (t.boundingSphere = Ha), t);
    }),
  Wx = () =>
    na('shard', () => {
      const e = new Ni(1, 0.14, 1),
        t = e.toNonIndexed();
      return (e.dispose(), (t.boundingSphere = Ha), t);
    }),
  jx = () =>
    na('log', () => {
      const e = new To(1, 1, 1, 10, 1).rotateZ(ts / 2);
      return ((e.boundingSphere = Ha), e);
    });
function Wh(e) {
  return na('palm' + e, () => {
    const t = ht(e, 4, 3, 2),
      o = (c, d, p, f, u) => {
        const h = new Tx();
        return (
          h.moveTo(c + u, d),
          h.lineTo(c + p - u, d),
          h.quadraticCurveTo(c + p, d, c + p, d + u),
          h.lineTo(c + p, d + f - u),
          h.quadraticCurveTo(c + p, d + f, c + p - u, d + f),
          h.lineTo(c + u, d + f),
          h.quadraticCurveTo(c, d + f, c, d + f - u),
          h.lineTo(c, d + u),
          h.quadraticCurveTo(c, d, c + u, d),
          h
        );
      },
      s = [o(-0.3, -0.5, 0.6, 0.56, 0.16)],
      a = [0.4, 0.5, 0.46, 0.34];
    for (let c = 0; c < 4; c++) s.push(o(-0.3 + c * 0.155 + 0.012, -0.02, 0.125, a[c] + 0.06, 0.06));
    const n = { depth: 0.12, bevelEnabled: !1, curveSegments: t },
      i = new _u(s, n),
      l = new _u([o(-0.07, 0, 0.14, 0.36, 0.065)], n);
    (l.rotateZ(-0.95), l.translate(0.27, -0.36, 0));
    const r = $f([i, l], !1);
    return (
      i.dispose(),
      l.dispose(),
      r.translate(0, 0.05, -0.06),
      r.computeVertexNormals(),
      (r.boundingSphere = Ha),
      r
    );
  });
}
function Gx(e) {
  return na('bell' + e, () => {
    const t = [new Zt(0.88, 0.07), new Zt(0.9, 0), new Zt(1, 0), new Zt(1, 0.045)],
      o = ht(e, 12, 9, 6);
    for (let c = 1; c <= o; c++) {
      const d = c / o;
      t.push(new Zt(0.985 - 0.13 * Math.pow(d, 1.2) - 0.03 * Math.sin(d * ts), 0.045 + 0.755 * d));
    }
    const s = ht(e, 5, 4, 3);
    for (let c = 1; c <= s; c++) {
      const d = (c / s) * ts * 0.5;
      t.push(new Zt(Math.max(0.001, 0.825 * Math.cos(d)), 0.8 + 0.16 * Math.sin(d)));
    }
    const a = new Hr(t, ht(e, 32, 24, 16)),
      n = new Ex(0.15, 0.05, ht(e, 6, 5, 4), ht(e, 14, 10, 8)).translate(0, 1.08, 0),
      i = a.toNonIndexed(),
      l = n.toNonIndexed(),
      r = $f([i, l], !1);
    return (a.dispose(), n.dispose(), i.dispose(), l.dispose(), (r.boundingSphere = Ha), r);
  });
}
const gu = new Map(),
  Zc = { solid: 32, shell: 3, hunt: 8 };
function jh(e, t) {
  if (e === 'ground') {
    const n = new Yt(Wr(), wn('ground', t));
    return ((n.frustumCulled = !1), n);
  }
  const o = Zc[e],
    s = new As(Wr(), wn(e, t), o);
  ((s.frustumCulled = !1), s.instanceMatrix.setUsage(_0));
  const a = new Ae(0, 0, 0);
  for (let n = 0; n < o; n++) (s.setMatrixAt(n, $e), s.setColorAt(n, a));
  return (s.instanceColor.setUsage(_0), s);
}
function Di(e, t, o) {
  let s = gu.get(t);
  for (s || gu.set(t, (s = [])); s.length < o;) {
    const a = jh(t, e);
    ((a.visible = !1), e.scene.add(a), s.push(a));
  }
  return s;
}
function Gh(e, t) {
  const o = Di(e, t, 0);
  let s = o.find((n) => !n.userData.lent);
  (s || ((s = jh(t, e)), o.push(s)),
    s.parent !== e.scene && e.scene.add(s),
    (s.userData.lent = !0),
    (s.visible = !0));
  const a = s.material.uniforms;
  return ((a.uLdr.value = Uo(e) === 'low' ? 1 : 0), (a.uTime.value = e.fx.time), (a.uAlpha.value = 1), s);
}
function Of(e, t, o, s, a) {
  const n = Gh(e, t);
  ((n.geometry = o), (n.renderOrder = a), n.position.set(0, 0, 0));
  for (let i = 0; i < n.instanceMatrix.count; i++) n.setMatrixAt(i, $e);
  return ((n.count = Math.min(s, n.instanceMatrix.count)), (n.instanceMatrix.needsUpdate = !0), n);
}
function jr(e, t, o, s, a, n = 0) {
  const i = Of(e, 'solid', t, o, s),
    l = i.material.uniforms;
  return ((l.uShape.value = n), l.uEl.value.set(a[0], a[1], a[2]), i);
}
function gi(e, t, o, s, a, n) {
  const i = Of(e, 'shell', t, o, s),
    l = i.material.uniforms;
  return ((l.uKind.value = a), l.uCol.value.set(n[0], n[1], n[2]), i);
}
const Se = (e, t, o, s, a) => {
  const n = e.instanceColor.array;
  ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
};
function vl(e, t, o, s = 3) {
  const a = Gh(e, 'ground'),
    n = a.material.uniforms,
    i = gh.ground.u();
  for (const l in i) {
    const r = n[l].value;
    r && r.isVector2 ? r.copy(i[l]) : (n[l].value = i[l]);
  }
  return (
    n.uEl.value.set(o[0], o[1], o[2]),
    (n.uMode.value = t),
    (a.renderOrder = s),
    a.rotation.set(0, 0, 0),
    a.position.set(0, 0, 0),
    a.scale.set(1, 1, 1),
    a
  );
}
const ia = (e, ...t) => {
    for (const o of t)
      if (!(!o || !o.userData.lent) && ((o.userData.lent = !1), (o.visible = !1), o.isInstancedMesh)) {
        for (let s = 0; s < o.instanceMatrix.count; s++) o.setMatrixAt(s, $e);
        o.instanceMatrix.needsUpdate = !0;
      }
  },
  Kx = (e) =>
    na('front' + e, () => {
      const t = new To(1, 1, 1, ht(e, 14, 10, 8), 1, !0, -0.5, 1).translate(0, 0.5, 0);
      return ((t.boundingSphere = Ha), t);
    }),
  Vx = 0.08,
  ua = 0.22;
function Yx(e, t, o) {
  const s = e.fx,
    a = Uo(e),
    n = d1(t.el),
    i = u1(n),
    l = h1(n),
    r = f1(o) ? ds : Ht,
    c = t.n,
    d = t.w / 2,
    p = t.sp,
    f = t.len,
    u = t.dx,
    h = t.dz,
    x = -h,
    m = u,
    v = t.t,
    y = t.x - u * t.back,
    B = t.z - h * t.back,
    L = t.skip || [];
  let b = 0;
  for (const O of L) b += 2 ** O;
  const A = { x: t.x, y: 0, z: t.z },
    w = Math.atan2(u, h),
    C = vl(e, 0, n),
    M = ((c - 1) / 2) * p + d + 1.2;
  (C.position.set(y + (u * f) / 2, 0.045, B + (h * f) / 2),
    (C.rotation.y = w),
    C.scale.set(2 * M, 1, f + 2.4));
  const R = C.material.uniforms;
  (R.uC.value.set(y, B),
    R.uDir.value.set(u, h),
    (R.uN.value = c),
    (R.uHalf.value = d),
    (R.uA.value = p),
    (R.uR.value = f),
    (R.uSkip.value = b),
    (R.uSeed.value = K(0, 40)));
  const $ = Array.from({ length: c }, (O, _) => ({
      lat: (_ - (c - 1) / 2) * p,
      held: L.includes(_),
      seed: K(0, 9),
      ended: !1,
    })),
    U = gi(e, Wh(a), c, 9, 2, r),
    z = gi(e, Kx(a), c, 8, 0, r),
    T = d / Math.sin(0.5),
    D = ((o == null ? void 0 : o.height) || 3.4) * ((o == null ? void 0 : o.grown) || 1),
    P = v + 1.5;
  (E0(e, A, 'palm', 0.6, 26), E0(e, A, 'whoosh', 0.35, 26));
  let E = !1,
    k = !1,
    S = 0;
  const q = U.material.uniforms,
    F = z.material.uniforms;
  Rs(
    e,
    o,
    (O, _, N) => {
      var V, X;
      const I = s.time;
      ((R.uTime.value = I), (q.uTime.value = I), (F.uTime.value = I));
      const g = No(_ / v),
        H = _ - v + Vx;
      ((R.uFill.value = g),
        (R.uRimK.value = Math.min(1, _ / 0.12)),
        (R.uErupt.value = H >= 0 ? H : -1),
        (R.uFront.value = H >= 0 ? (f + 1) * Math.min(1, H / ua) : -1),
        (R.uAlpha.value = N * (1 - Z0(P - 0.7, P, _))),
        !E &&
          _ >= v - 0.32 &&
          ((E = !0),
          Xt(o) && ((X = (V = o.model) == null ? void 0 : V.play) == null || X.call(V, 'cast', 0.7))));
      let j = !1,
        G = !1;
      for (let Q = 0; Q < c; Q++) {
        const e0 = $[Q];
        let o0 = t.x + u * 1.5 + x * e0.lat * 0.34,
          s0 = t.z + h * 1.5 + m * e0.lat * 0.34,
          d0 = D * 0.58,
          i0,
          v0,
          x0;
        if (H < 0) {
          const lt = Z0(0.05, v * 0.7, _);
          if (
            ((i0 = 0.7 + 1 * lt),
            (v0 = lt * (0.8 + 0.2 * Math.sin(I * 6 + Q * 2))),
            (x0 = 0.5 * (1 - lt)),
            e0.held)
          ) {
            const Ot = Z0(v * 0.3, v * 0.7, _);
            ((i0 *= 1 - 0.45 * Ot), (x0 = Math.max(x0, Ot)));
          } else ((o0 -= u * 0.6 * Z0(v * 0.5, v, _)), (s0 -= h * 0.6 * Z0(v * 0.5, v, _)));
          N > 0 && !e0.held && Math.random() < 0.3 && Uf(s, o0, d0, s0, 0.8, 2.2, 1, r, ml);
        } else if (e0.held) ((i0 = 0), (v0 = 0), (x0 = 1));
        else {
          const lt = Math.min(1, H / ua),
            Ot = (f - 1) * lt;
          ((o0 = y + x * e0.lat + u * Math.max(1, Ot)),
            (s0 = B + m * e0.lat + h * Math.max(1, Ot)),
            (d0 = D * 0.58 + (1.3 - D * 0.58) * Math.min(1, H / 0.12)),
            (i0 = 1.7 + d * 0.7 * Math.min(1, H / 0.12)),
            (v0 = 1),
            (x0 = Z0(0.12, 0.5, H)));
        }
        x0 >= 0.99 || v0 <= 0.01 || N <= 0
          ? U.setMatrixAt(Q, $e)
          : ((j = !0),
            me.setFromAxisAngle(Un, w).multiply(za.setFromAxisAngle(Tf, ts / 2 - 0.5)),
            I0.set(o0, d0, s0),
            g0.set(i0 * (Q % 2 ? -1 : 1), i0, i0),
            U.setMatrixAt(Q, Le.compose(I0, me, g0)),
            Se(U, Q, v0 * N, x0, e0.seed));
        const k0 = H >= 0 && !e0.held ? (1 - Z0(ua * 0.8, ua + 0.25, H)) * N : 0;
        if (k0 <= 0.01) {
          z.setMatrixAt(Q, $e);
          continue;
        }
        G = !0;
        const G0 = (f + 0.5) * Math.min(1, H / ua);
        if (
          (I0.set(y + x * e0.lat + u * (G0 - T), 0, B + m * e0.lat + h * (G0 - T)),
          me.setFromAxisAngle(Un, w),
          g0.set(T, 2.4 * (1 - 0.3 * Math.min(1, H / ua)), T),
          z.setMatrixAt(Q, Le.compose(I0, me, g0)),
          Se(z, Q, k0 * 1.4, 0, e0.seed),
          N > 0 && G0 < f)
        ) {
          let lt = O * 60 + Math.random();
          for (; lt-- >= 1;) {
            const Ot = K(-d, d) * 0.95,
              mt = y + x * (e0.lat + Ot) + u * G0,
              Ts = B + m * (e0.lat + Ot) + h * G0;
            Math.random() < 0.6
              ? s.smoke.emit(
                  mt,
                  K(0.2, 0.8),
                  Ts,
                  u * K(4, 8),
                  K(0.6, 1.6),
                  h * K(4, 8),
                  K(0.5, 0.8),
                  0.8,
                  2.2,
                  zo,
                  Ko,
                  0.4,
                  2.2,
                  -0.2,
                )
              : s.sparks.emit(
                  mt,
                  K(0.2, 1.2),
                  Ts,
                  u * K(6, 10),
                  K(1, 3),
                  h * K(6, 10),
                  K(0.25, 0.4),
                  K(0.14, 0.22),
                  0.03,
                  i,
                  l,
                  1,
                  1,
                  8,
                  1,
                );
          }
        }
        if (!e0.ended && H >= ua && N > 0) {
          e0.ended = !0;
          const lt = y + x * e0.lat + u * f,
            Ot = B + m * e0.lat + h * f;
          for (let mt = 0; mt < ht(a, 12, 8, 5); mt++)
            s.smoke.emit(
              lt + x * K(-d, d),
              K(0.3, 0.9),
              Ot + m * K(-d, d),
              u * K(1, 3),
              K(0.6, 1.4),
              h * K(1, 3),
              K(0.8, 1.2),
              1,
              2.4,
              zo,
              Ko,
              0.4,
              1.5,
              -0.2,
            );
        }
      }
      if (
        ((U.visible = j),
        (z.visible = G),
        (U.instanceMatrix.needsUpdate = !0),
        (U.instanceColor.needsUpdate = !0),
        (z.instanceMatrix.needsUpdate = !0),
        (z.instanceColor.needsUpdate = !0),
        _ < v && N > 0)
      )
        for (S += O * ht(a, 14, 9, 5) * g; S >= 1;) {
          S -= 1;
          const Q = $[(Math.random() * c) | 0];
          if (Q.held) continue;
          const e0 = K(1, f * Math.max(0.2, g)),
            o0 = K(-d, d) * 0.9;
          s.sparks.emit(
            y + x * (Q.lat + o0) + u * e0,
            0.1,
            B + m * (Q.lat + o0) + h * e0,
            0,
            K(1.5, 3),
            0,
            0.4,
            0.14,
            0.06,
            i,
            l,
            1,
            0,
            12,
            1,
          );
        }
      return (
        !k &&
          _ >= v &&
          ((k = !0),
          N >= 1 &&
            (es(e, A, 0.6, 18),
            E0(e, A, 'palmHit', 1, 26),
            E0(e, A, 'boom', 0.7, 26),
            E0(e, A, 'whoosh', 0.9, 26),
            ct.set(t.x + u * 1.6, 0, t.z + h * 1.6),
            s.burst(ct, {
              n: ht(a, 22, 14, 8),
              speed: 10,
              up: 3,
              life: 0.45,
              size: 0.26,
              c0: uo,
              c1: Fi,
              y: D * 0.5,
            }),
            Os(s, t.x + u, t.z + h, ht(a, 10, 7, 4), 1.5, 2.2, 0.45))),
        _ < P
      );
    },
    () => ia(e, C, U, z),
  );
}
const Xc = 2.6,
  wi = 0.5,
  Hu = 0.6,
  Ir = 1.4,
  Qx = 12;
function Zx(e, t, o) {
  var $, U;
  const s = t.marks;
  if (!s || !s.length) return;
  const a = e.fx,
    n = Uo(e),
    i = d1(t.el),
    l = u1(i),
    r = h1(i),
    c = t.r,
    d = t.dur,
    p = t.lock,
    f = d + p,
    u = Math.min(s.length, Zc.hunt),
    h = ht(n, 3, 2, 0),
    x = Math.min(Zc.solid, u * (1 + h)),
    m = Of(e, 'hunt', Wr(), u, 3),
    v = m.material.uniforms;
  ((v.uK.value = Ir), (v.uLock.value = p), (v.uLife.value = Xc), v.uEl.value.set(i[0], i[1], i[2]));
  const y = jr(e, Hx(), x, 7, i),
    B = y.material.uniforms,
    L = t.x,
    b = t.z,
    A = { x: L, y: 0, z: b },
    w = s.slice(0, u).map((z) => {
      const T = Math.atan2(z.z - b, z.x - L) + K(-0.6, 0.6),
        D = K(1.9, 2.6),
        P = [];
      for (let E = 0; E < h; E++)
        P.push({
          ox: (E - (h - 1) / 2) / h,
          oz: K(-0.15, 0.15),
          v: new W(),
          w: new W(),
          q: new _t(),
          axis: new W(K(-1, 1), K(-1, 1), K(-1, 1)).normalize(),
          spin: K(2, 4),
          sc: K(0.85, 1),
        });
      return {
        m: z,
        seed: K(0, 1),
        x: z.x,
        z: z.z,
        lx: L + Math.cos(T) * D,
        lz: b + Math.sin(T) * D,
        sx: c * 1.25 * K(0.94, 1.04),
        sy: c * 0.24 * K(0.9, 1.1),
        sz: c * 0.86 * K(0.94, 1.04),
        axis: new W(K(-1, 1), K(-0.3, 0.3), K(-1, 1)).normalize(),
        qLand: new _t(),
        frag: P,
        launched: !1,
        locked: !1,
        landed: !1,
        broke: !1,
        done: !1,
      };
    });
  Xt(o) && ((U = ($ = o.model) == null ? void 0 : $.play) == null || U.call($, 'castUp', 0.75));
  let C = !1,
    M = !1,
    R = -1;
  Rs(
    e,
    o,
    (z, T, D) => {
      if (D < 1 && T < f) return !1;
      const P = a.time;
      ((v.uTime.value = P),
        (B.uTime.value = P),
        (v.uAlpha.value = D),
        !C &&
          T >= 0.22 &&
          ((C = !0),
          es(e, A, 0.4, 16),
          E0(e, A, 'quake', 0.6, 28),
          E0(e, A, 'golem', 0.5, 26),
          E0(e, A, 'palmHit', 0.8, 22),
          Os(a, L, b, ht(n, 12, 8, 5), 2, 2, 0.42)),
        !M && T >= d && ((M = !0), s.some((k) => k.own) && E0(e, e.player.pos, 'whoosh', 0.55, 30)));
      let E = !1;
      for (let k = 0; k < u; k++) {
        const S = w[k],
          q = S.m,
          F = () => {
            y.setMatrixAt(k, $e);
            for (let O = 0; O < h; O++) y.setMatrixAt(u + k * h + O, $e);
          };
        if (q.gone && T < f - 0.05) {
          (m.setMatrixAt(k, $e), F());
          continue;
        }
        if (
          (T < f && ((S.x = q.x), (S.z = q.z)),
          !S.locked &&
            T >= d &&
            ((S.locked = !0),
            S.qLand
              .setFromAxisAngle(Un, -(S.seed * xe + (P - (T - d)) * 0.8))
              .multiply(me.setFromAxisAngle(Tf, K(-0.1, 0.1)))),
          I0.set(S.x, 0.05 + k * 0.002, S.z),
          g0.set(2 * c * Ir, 1, 2 * c * Ir),
          m.setMatrixAt(k, Le.compose(I0, Ef, g0)),
          Se(m, k, T - d, T, S.seed),
          S.done || D <= 0)
        ) {
          F();
          continue;
        }
        if (T < Hu) {
          if (!S.launched && T >= 0.22) {
            S.launched = !0;
            const _ = { x: S.lx, y: 0, z: S.lz };
            (Os(a, S.lx, S.lz, 5, 0.9, 1.8, 0.45),
              a.burst(_, { n: 8, speed: 5, up: 7, life: 0.5, size: 0.2, c0: l, c1: r, y: 0.2 }),
              n === 'high' && a.rocks(_, { n: 4, speed: 4, up: 8, scale: 0.35, r: 0.6 }));
          }
          if (T < 0.22) {
            F();
            continue;
          }
          const O = (T - 0.22) / (Hu - 0.22);
          ((E = !0),
            I0.set(S.lx, -S.sy + 22 * O * O, S.lz),
            me.copy(S.qLand).multiply(za.setFromAxisAngle(S.axis, 5 * O)),
            g0.set(S.sx * 0.8, S.sy * 0.8, S.sz * 0.8),
            y.setMatrixAt(k, Le.compose(I0, me, g0)),
            Se(y, k, 0, S.seed * 9, 0),
            Math.random() < 0.5 &&
              a.smoke.emit(
                I0.x + K(-0.5, 0.5),
                I0.y,
                I0.z + K(-0.5, 0.5),
                0,
                K(-1, 0),
                0,
                K(0.4, 0.7),
                0.7,
                1.6,
                zo,
                Ko,
                0.35,
                1.5,
                0,
              ));
        } else if (T < d) F();
        else if (T < f) {
          E = !0;
          const O = (T - d) / p;
          (I0.set(S.x, S.sy * 0.3 + Qx * (1 - O * O), S.z),
            me.copy(S.qLand).multiply(za.setFromAxisAngle(S.axis, 2.2 * (1 - O) * (1 - O))),
            g0.set(S.sx, S.sy, S.sz),
            y.setMatrixAt(k, Le.compose(I0, me, g0)),
            Se(y, k, 0.15 * O, S.seed * 9, 0),
            Math.random() < 0.5 &&
              a.smoke.emit(
                I0.x + K(-1, 1),
                I0.y + 0.5,
                I0.z + K(-1, 1),
                0,
                K(1, 3),
                0,
                K(0.4, 0.6),
                0.8,
                1.8,
                zo,
                Ko,
                0.3,
                1.5,
                0,
              ));
        } else {
          const O = T - f;
          if (!S.landed) {
            S.landed = !0;
            const _ = { x: S.x, y: 0, z: S.z };
            (a.burst(_, {
              n: ht(n, 22, 14, 8),
              speed: 10,
              up: 6,
              life: 0.5,
              size: 0.28,
              c0: uo,
              c1: r,
              y: 0.3,
            }),
              Os(a, S.x, S.z, ht(n, 16, 10, 6), c * 0.7, 2.6, 0.5),
              n === 'high' && a.rocks(_, { n: 6, speed: 7, up: 8, scale: 0.45, r: 1 }),
              q.own ? e.fx.addShake(0.6) : es(e, _, 0.2, 14),
              (q.own || T - R > 0.18) &&
                ((R = T), E0(e, _, 'boom', q.own ? 0.9 : 0.5, 24), E0(e, _, 'quake', q.own ? 0.5 : 0.3, 24)));
          }
          if (O < wi)
            ((E = !0),
              I0.set(S.x, S.sy * 0.3 - O * 0.3, S.z),
              g0.set(S.sx, S.sy, S.sz),
              y.setMatrixAt(k, Le.compose(I0, S.qLand, g0)),
              Se(y, k, 0.2 + 1.6 * Z0(0.05, wi, O), S.seed * 9, 0));
          else if (h) {
            if (!S.broke) {
              ((S.broke = !0), y.setMatrixAt(k, $e));
              for (const I of S.frag)
                (ct.set(I.ox * S.sx, 0, I.oz * S.sz).applyQuaternion(S.qLand),
                  I.w.set(S.x + ct.x, S.sy * 0.2, S.z + ct.z),
                  I.v.set(ct.x * K(1.2, 2.4), K(2, 3.5), ct.z * K(1.2, 2.4)),
                  I.q.copy(S.qLand));
              (Os(a, S.x, S.z, 4, c * 0.4, 1.8, 0.35),
                a.burst(
                  { x: S.x, y: 0, z: S.z },
                  { n: 8, speed: 5, up: 4, life: 0.45, size: 0.22, c0: l, c1: r, y: 0.4 },
                ));
            }
            const _ = O - wi,
              N = Z0(0.5, 1.3, _);
            N >= 1 && (S.done = !0);
            for (let I = 0; I < h; I++) {
              const g = S.frag[I],
                H = u + k * h + I;
              if (S.done || H >= x) {
                H < x && y.setMatrixAt(H, $e);
                continue;
              }
              ((E = !0), (g.v.y -= 20 * z), g.w.addScaledVector(g.v, z));
              const j = S.sy * 0.25 - N * S.sy;
              (g.w.y < j
                ? ((g.w.y = j), g.v.set(0, 0, 0))
                : g.q.multiply(za.setFromAxisAngle(g.axis, g.spin * z)),
                g0.set((S.sx / h) * 0.95 * g.sc, S.sy * g.sc, S.sz * g.sc),
                y.setMatrixAt(H, Le.compose(g.w, g.q, g0)),
                Se(y, H, Math.exp(-_ * 2.5), (S.seed + I) * 9, 0));
            }
          } else {
            const _ = Z0(wi, wi + 0.7, O);
            _ >= 1
              ? ((S.done = !0), F())
              : ((E = !0),
                I0.set(S.x, S.sy * (0.15 - 1.3 * _), S.z),
                g0.set(S.sx, S.sy, S.sz),
                y.setMatrixAt(k, Le.compose(I0, S.qLand, g0)),
                Se(y, k, 1.2 * (1 - _), S.seed * 9, 0));
          }
          if (O < 2 && D > 0 && Math.random() < z * 3) {
            const _ = Math.random() * xe,
              N = Math.random() * c * 0.6;
            a.smoke.emit(
              S.x + Math.cos(_) * N,
              0.3,
              S.z + Math.sin(_) * N,
              0,
              K(0.4, 1),
              0,
              K(1.1, 1.6),
              1,
              2.4,
              zo,
              Ko,
              0.3 * (1 - O / 2),
              0.8,
              -0.1,
            );
          }
        }
      }
      return (
        (m.instanceColor.needsUpdate = !0),
        (m.instanceMatrix.needsUpdate = !0),
        (y.instanceMatrix.needsUpdate = !0),
        (y.instanceColor.needsUpdate = !0),
        (y.visible = E),
        T < f + Xc
      );
    },
    () => ia(e, m, y),
  );
}
function Xx(e, t, o) {
  const s = e.fx,
    a = Uo(e),
    n = d1(t.el),
    i = u1(n),
    l = h1(n),
    r = f1(o) ? ds : Ht,
    c = { x: t.x, y: 0, z: t.z },
    d = t.dx,
    p = t.dz,
    f = t.r,
    u = t.a,
    h = vl(e, 2, n);
  (h.scale.set(2 * (f + 1), 1, 2 * (f + 1)), h.position.set(t.x, 0.045, t.z));
  const x = h.material.uniforms;
  (x.uC.value.set(t.x, t.z),
    x.uDir.value.set(d, p),
    (x.uA.value = u),
    (x.uR.value = f),
    (x.uSeed.value = K(0, 40)));
  const m = gi(e, Wh(a), 2, 9, 2, r);
  ((m.visible = !1), e.scene.add(h, m));
  const v = 0.24,
    y = t.t + 1.25,
    B = [new W(), new W()],
    L = [K(0, 9), K(0, 9)];
  let b = !1,
    A = !1,
    w = !1;
  const C = m.material.uniforms;
  Rs(
    e,
    o,
    (M, R, $) => {
      var D, P;
      const U = s.time;
      ((x.uTime.value = U), (C.uTime.value = U));
      const z = No(R / t.t);
      ((x.uFill.value = R < t.t ? z : Math.max(0, 1 - (R - t.t) / 0.5)),
        (x.uRimK.value =
          (R < t.t ? 0.45 + 0.55 * z * (0.75 + 0.25 * Math.sin(U * 14)) : 1) * (1 - Z0(y - 0.8, y - 0.2, R))),
        (x.uErupt.value = R >= t.t ? R - t.t : -1),
        (x.uFront.value = R >= t.t ? f * Math.pow(Math.min(1, (R - t.t) / v), 0.7) : -1),
        !b &&
          R >= t.t - 0.3 &&
          ((b = !0),
          Xt(o) &&
            !t.again &&
            ((P = (D = o.model) == null ? void 0 : D.play) == null || P.call(D, 'cast', 1))));
      let T = !1;
      for (let E = 0; E < 2; E++) {
        const k = E ? -1 : 1;
        let S, q, F, O, _, N, I;
        if (R < t.t) {
          p1(o, E, w0);
          const g = Z0(0.05, t.t * 0.85, R);
          ((O = w0.x + d * 0.6),
            (_ = w0.y + 0.1),
            (N = w0.z + p * 0.6),
            (S = 0.6 + 1.2 * g),
            (q = g * (0.75 + 0.25 * Math.sin(U * 18 + E * 2))),
            (F = 0.55 * (1 - g)),
            (I = Math.atan2(d, p)),
            B[E].set(O, _, N),
            $ > 0 && Math.random() < 0.35 && Uf(s, O, _, N, 0.8, 2.2, 1, r, ml));
        } else {
          const g = R - t.t,
            H = Math.min(1, g / 0.3),
            j = 1 - (1 - H) * (1 - H),
            G = Math.cos(k * u * 0.4),
            V = Math.sin(k * u * 0.4),
            X = d * G - p * V,
            Q = d * V + p * G;
          ((O = B[E].x + X * (f - 2.6) * j),
            (_ = B[E].y + (1.2 - B[E].y) * j),
            (N = B[E].z + Q * (f - 2.6) * j),
            (S = 1.8 + 2.8 * j),
            (q = 1),
            (F = Z0(0.16, 0.55, g)),
            (I = Math.atan2(X, Q)),
            F < 0.9 &&
              $ > 0 &&
              Math.random() < 0.5 &&
              s.sparks.emit(
                O + K(-1, 1),
                _ + K(-1, 1),
                N + K(-1, 1),
                -X * 3,
                K(0, 1.5),
                -Q * 3,
                0.3,
                0.22,
                0.03,
                r,
                Fi,
                1,
                2,
                0,
              ));
        }
        if (F >= 0.99 || q <= 0.01 || $ <= 0) {
          m.setMatrixAt(E, $e);
          continue;
        }
        ((T = !0),
          me.setFromAxisAngle(Un, I).multiply(za.setFromAxisAngle(Tf, ts / 2 - 0.45)),
          I0.set(O, _, N),
          g0.set(S * k, S, S),
          m.setMatrixAt(E, Le.compose(I0, me, g0)),
          Se(m, E, q * $, F, L[E]));
      }
      if (
        ((m.visible = T),
        (m.instanceMatrix.needsUpdate = !0),
        (m.instanceColor.needsUpdate = !0),
        !A && R >= t.t && ((A = !0), $ >= 1))
      ) {
        (es(e, c, t.again ? 0.3 : 0.6, 16),
          E0(e, c, 'palmHit', 1, 26),
          E0(e, c, 'whoosh', 0.8, 26),
          E0(e, c, 'boom', 0.7, 24),
          ct.set(t.x + d * 1.6, 0, t.z + p * 1.6),
          s.flash(ct, 16763024, 38, 0.35, 1.6),
          s.burst(ct, { n: 22, speed: 10, up: 3, life: 0.45, size: 0.26, c0: uo, c1: Fi, y: 1.4 }));
        for (let E = 0; E < ht(a, 30, 20, 12); E++) {
          const k = K(-u, u) * 0.95,
            S = Math.cos(k),
            q = Math.sin(k),
            F = d * S - p * q,
            O = d * q + p * S,
            _ = K(1, f * 0.5),
            N = K(8, 15);
          s.smoke.emit(
            t.x + F * _,
            K(0.2, 0.8),
            t.z + O * _,
            F * N,
            K(0.5, 1.5),
            O * N,
            K(0.6, 1),
            0.8,
            2.2,
            zo,
            Ko,
            0.42,
            2.6,
            -0.2,
          );
        }
      }
      if (A && $ > 0 && R - t.t < v) {
        const E = x.uFront.value;
        for (let k = 0; k < 3; k++) {
          const S = K(-u, u),
            q = Math.cos(S),
            F = Math.sin(S),
            O = d * q - p * F,
            _ = d * F + p * q;
          s.sparks.emit(
            t.x + O * E,
            K(0.2, 1.2),
            t.z + _ * E,
            O * K(6, 10),
            K(1, 3),
            _ * K(6, 10),
            K(0.25, 0.4),
            K(0.14, 0.22),
            0.03,
            i,
            l,
            1,
            1,
            8,
            1,
          );
        }
      }
      if (!w && R >= t.t + v && ((w = !0), $ > 0))
        for (let E = 0; E < ht(a, 16, 10, 6); E++) {
          const k = K(-u, u),
            S = Math.cos(k),
            q = Math.sin(k),
            F = d * S - p * q,
            O = d * q + p * S;
          s.smoke.emit(
            t.x + F * f,
            K(0.3, 0.9),
            t.z + O * f,
            F * K(1, 3),
            K(0.6, 1.4),
            O * K(1, 3),
            K(0.8, 1.2),
            1,
            2.4,
            zo,
            Ko,
            0.4,
            1.5,
            -0.2,
          );
        }
      return ((x.uAlpha.value = $), R < y);
    },
    () => ia(e, h, m),
  );
}
const yn = new Map(),
  Wu = { high: [-0.22, 0.3, 0.68], mid: [-0.22, 0.3, 0.68], low: [-0.05, 0.55] };
function Jx(e, t, o) {
  var L, b;
  if (!Xt(o)) return;
  const s = e.fx,
    a = Uo(e),
    n = yn.get(o);
  n && (n.mode = 'fade');
  const i = o.grown || 1,
    l = o.height || 3,
    r = Math.max(l * 0.72, (o.radius || 1.05) * 2.3) * i,
    c = l * 0.5 * i,
    d = Wu[a] || Wu.high,
    p = d.length,
    f = gi(e, Hh(a), p, 5, 1, Ht);
  (f.position.set(o.pos.x, 0, o.pos.z), (f.visible = !1));
  const u = {
    hoops: f,
    NH: p,
    at: d,
    R: r,
    y0: c,
    mode: 'up',
    mt: 0,
    prev: 'up',
    t: 0,
    zeroT: 0,
    lastKeep: 1,
    clankT: 0,
    seeds: d.map(() => K(0, 9)),
  };
  (yn.set(o, u),
    e.scene.add(f),
    (b = (L = o.model) == null ? void 0 : L.play) == null || b.call(L, 'cast', 0.9));
  const h = { x: o.pos.x, y: 0, z: o.pos.z },
    x = 0.3;
  let m = !1,
    v = -1,
    y = !1;
  const B = f.material.uniforms;
  s.add({
    update(A) {
      (v < 0 && o.dead && (v = 0), v >= 0 && (v += A));
      const w = v >= 0 ? Math.max(0, 1 - v / 0.25) : 1;
      u.t += A;
      const C = u.t;
      (u.mode !== u.prev ? ((u.prev = u.mode), (u.mt = 0)) : (u.mt += A),
        Xt(o) && f.position.set(o.pos.x, 0, o.pos.z),
        (B.uTime.value = s.time));
      const M = (Xt(o) && o.ward) || 0;
      (u.mode === 'up' &&
        (Xt(o)
          ? M <= 0 && C > 0.8
            ? (u.zeroT += A) > 0.6 && (u.mode = 'fade')
            : (u.zeroT = 0)
          : (u.mode = 'fade')),
        !m &&
          C >= x &&
          ((m = !0),
          w >= 1 &&
            Xt(o) &&
            ((h.x = o.pos.x),
            (h.z = o.pos.z),
            E0(e, h, 'bellRing', 0.9, 28),
            E0(e, h, 'gong', 0.55, 28),
            es(e, h, 0.3, 14),
            kn(o, 'chest', w0, l * 0.55),
            s.glow(w0, { n: 4, size: 2.6, life: 0.4, c0: uo, c1: Ht, y: 0, a: 0.4 }),
            kf(s, w0.x, w0.y, w0.z, ht(a, 22, 14, 8), 1, 4),
            s.ring(h, { r0: r * 0.4, r1: r * 1.6, dur: 0.45, color: Ht, width: 0.14 }))));
      const R = u.mode === 'up' ? (C < 0.8 && M <= 0 ? 1 : No(M)) : u.lastKeep;
      if (u.mode === 'up' && R < u.lastKeep - 1 / 14) {
        u.lastKeep = R;
        const z = (Math.random() * p) | 0,
          T = d[z] * r,
          D = Math.sqrt(Math.max(0.2, r * r - T * T)) * 1.04,
          P = Math.random() * xe;
        (ct.set(f.position.x + Math.cos(P) * D, c + T, f.position.z + Math.sin(P) * D),
          s.burst(ct, { n: 8, speed: 5, up: 3, life: 0.35, size: 0.2, c0: uo, c1: Ht, y: 0, grav: 12 }),
          u.clankT <= 0 && ((u.clankT = 0.25), E0(e, ct, 'clank', 0.6, 22)));
      }
      u.clankT -= A;
      let $ = !1;
      for (let z = 0; z < p; z++) {
        const T = d[z] * r,
          D = Math.sqrt(Math.max(0.2, r * r - T * T)) * 1.04,
          P = 0.26 * i;
        let E = D,
          k = c + T,
          S = 0;
        if (u.mode === 'up') {
          const q = No((C - x - z * 0.06) / 0.35);
          if (q > 0) {
            const F = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2);
            ((E = 0.5 + (D - 0.5) * F), (S = 1.4 - 0.4 * q));
          }
        } else if (u.mode === 'hold') {
          const q = No(u.mt / 0.35);
          ((E = D * (1 - q) + 0.3 * q), (k = k + (c * 1.1 - k) * q), (S = 1 + q));
        } else u.mode === 'fade' && ((S = 1 - No(u.mt / 0.4)), (E = D * (1 + 0.15 * (1 - S))));
        if (((S *= w), S <= 0.01)) {
          f.setMatrixAt(z, $e);
          continue;
        }
        (($ = !0),
          I0.set(0, k - P / 2 + Math.sin(s.time * 2.2 + z * 2) * 0.05, 0),
          g0.set(E, P, E),
          f.setMatrixAt(z, Le.compose(I0, Ef, g0)),
          Se(f, z, S, R + 0.001, u.seeds[z]));
      }
      return (
        (f.visible = $),
        (f.instanceMatrix.needsUpdate = !0),
        (f.instanceColor.needsUpdate = !0),
        !(
          u.mode === 'break' ||
          (u.mode === 'hold' && u.mt > 0.36) ||
          (u.mode === 'fade' && u.mt > 0.42) ||
          w <= 0 ||
          C > 40
        )
      );
    },
    dispose() {
      y || ((y = !0), ia(e, f), yn.get(o) === u && yn.delete(o));
    },
  });
}
function t3(e, t, o) {
  var m, v, y, B;
  const s = e.fx,
    a = Uo(e),
    n = yn.get(o);
  if ((n && (n.mode = 'break'), !Xt(o))) return;
  const i = o.height || 3,
    l = o.grown || 1,
    r = n ? n.R : Math.max(i * 0.72, 2.4) * l,
    c = n ? n.y0 : i * 0.5 * l,
    d = { x: o.pos.x, y: 0, z: o.pos.z };
  ((v = (m = o.model) == null ? void 0 : m.play) == null || v.call(m, 'hit', 0.9),
    e.near(d, 16) && ((y = s.addHitstop) == null || y.call(s, 0.07)),
    es(e, d, 0.8, 18),
    E0(e, d, 'clank', 1, 30),
    E0(e, d, 'strongHit', 1, 30),
    E0(e, d, 'boom', 0.8, 30),
    (B = e.after) == null || B.call(e, 0.1, () => E0(e, d, 'clank', 0.7, 30)),
    ct.set(d.x, c, d.z),
    s.flash(ct, 16767136, 45, 0.45, 0),
    s.ring(d, { r0: r * 0.8, r1: r * 3.4, dur: 0.5, color: Ht, width: 0.16 }),
    s.burst(ct, { n: 44, speed: 14, up: 6, life: 0.7, size: 0.3, c0: uo, c1: Ht, y: 0, grav: 10 }),
    a !== 'low' && s.crack(d, { r: r * 1.5, dur: 3.5, hot: [2.6, 1.25, 0.4] }),
    a === 'high' && s.rocks(d, { n: 10, speed: 8, up: 9, scale: 0.35, r: r * 0.8 }));
  const p = ht(a, 24, 16, 10),
    f = jr(e, Wx(), p, 6, Df(o)),
    u = [];
  for (let L = 0; L < p; L++) {
    const b = K(0, xe),
      A = K(-0.3, 1),
      w = Math.cos(A),
      C = Math.cos(b) * w,
      M = Math.sin(b) * w,
      R = Math.sin(A),
      $ = K(6, 12);
    u.push({
      w: new W(d.x + C * r, c + R * r, d.z + M * r),
      v: new W(C * $, K(3, 7) + R * 3, M * $),
      q: new _t().setFromAxisAngle(Un, -b),
      axis: new W(K(-1, 1), K(-1, 1), K(-1, 1)).normalize(),
      spin: K(6, 14),
      sx: (K(0.4, 0.8) * r) / 2.5,
      sz: (K(0.5, 1) * r) / 2.5,
      life: K(1.1, 1.6),
      seed: K(0, 9),
    });
  }
  e.scene.add(f);
  const h = Math.max(0.5, t.t || 3);
  let x = 0;
  Rs(
    e,
    o,
    (L, b, A) => {
      f.material.uniforms.uTime.value = s.time;
      let w = !1;
      for (let C = 0; C < p; C++) {
        const M = u[C];
        if (b > M.life || A <= 0) {
          f.setMatrixAt(C, $e);
          continue;
        }
        ((w = !0),
          (M.v.y -= 20 * L),
          M.w.addScaledVector(M.v, L),
          M.w.y < 0.08 &&
            M.v.y < 0 &&
            ((M.w.y = 0.08), (M.v.y *= -0.3), (M.v.x *= 0.5), (M.v.z *= 0.5), (M.spin *= 0.5)),
          M.q.multiply(za.setFromAxisAngle(M.axis, M.spin * L)),
          g0.set(M.sx, 1, M.sz),
          f.setMatrixAt(C, Le.compose(M.w, M.q, g0)),
          Se(f, C, 1.6 * Math.exp(-b * 3), M.seed, 1 + 0.9 * Z0(M.life - 0.5, M.life, b)));
      }
      if (
        ((f.visible = w),
        (f.instanceMatrix.needsUpdate = !0),
        (f.instanceColor.needsUpdate = !0),
        A > 0 && Xt(o) && b < h)
      ) {
        ((x += L * 6),
          x >= 1 && ((x -= 1), kn(o, 'chest', w0, i * 0.55), kf(s, w0.x, w0.y, w0.z, 1, 0.9, 1.5)),
          kn(o, 'head', w0, i * 0.85));
        const C = w0.y + 0.7,
          M = s.time;
        for (let R = 0; R < 2; R++) {
          const $ = M * 5 + R * ts,
            U = Math.cos($),
            z = Math.sin($);
          s.sparks.emit(
            w0.x + U * 0.9,
            C + Math.sin($ * 2) * 0.1,
            w0.z + z * 0.9,
            -z * 0.5,
            0,
            U * 0.5,
            0.28,
            0.32,
            0.1,
            R ? xl : Ht,
            Fi,
            1,
            0,
            0,
          );
        }
      }
      return w || b < h;
    },
    () => ia(e, f),
  );
}
function e3(e, t, o) {
  const s = e.fx,
    a = yn.get(o);
  if ((a && (a.mode = 'hold'), !Xt(o))) return;
  const n = o.height || 3,
    i = a ? a.R : n * 0.75,
    l = { x: o.pos.x, y: 0, z: o.pos.z };
  (E0(e, l, 'gong', 0.6, 28),
    Rs(e, o, (r, c, d) => {
      if (d <= 0) return !1;
      if ((kn(o, 'chest', w0, n * 0.55), c < 0.4))
        for (let p = 0; p < 3; p++) {
          const f = Math.random() * xe,
            u = K(-0.2, 1.2),
            h = w0.x + Math.cos(f) * Math.cos(u) * i,
            x = n * 0.5 + Math.sin(u) * i,
            m = w0.z + Math.sin(f) * Math.cos(u) * i,
            v = 0.3;
          s.sparks.emit(
            h,
            x,
            m,
            (w0.x - h) / v,
            (w0.y - x) / v,
            (w0.z - m) / v,
            v,
            0.22,
            0.08,
            uo,
            Ht,
            1,
            0,
            0,
          );
        }
      return (
        c > 0.32 &&
          c < 0.32 + r + 1e-4 &&
          s.glow(w0, { n: 3, size: 3, life: 0.4, c0: uo, c1: Ht, y: 0, a: 0.4 }),
        c < 0.5
      );
    }));
}
function o3(e, t, o) {
  var F, O;
  const s = e.fx,
    a = Uo(e),
    n = d1(t.el),
    i = u1(n),
    l = h1(n),
    r = f1(o) ? ds : Ht,
    c = t.r0,
    d = t.r1,
    p = t.t,
    f = { x: t.x, y: 0, z: t.z },
    u = vl(e, 1, n);
  (u.scale.set(2 * (d + 1), 1, 2 * (d + 1)), u.position.set(t.x, 0.045, t.z));
  const h = u.material.uniforms;
  (h.uC.value.set(t.x, t.z), (h.uR0.value = c), (h.uR1.value = d), (h.uSeed.value = K(0, 40)));
  const x = ((o == null ? void 0 : o.height) || 3.4) * ((o == null ? void 0 : o.grown) || 1),
    m = Math.min(c * 0.72, 2.6),
    v = m * 1.15,
    y = x + 1.2,
    B = 2.8,
    L = 0.3,
    b = jr(e, Gx(a), 1, 7, n, 1),
    A = jr(e, jx(), 1, 7, n),
    w = gi(e, Hh(a), 3, 8, 0, r);
  (w.position.set(t.x, 0, t.z), (b.visible = A.visible = w.visible = !1), e.scene.add(u, b, A, w));
  const C = Ux(e, t.x, t.z, new W()),
    M = new W(-C.z, 0, C.x),
    R = Math.atan2(-C.z, C.x),
    $ = y + v * 0.3,
    U = m * 0.93,
    z = K(0, 9),
    T = p + 1.9,
    D = 1.9;
  (Xt(o) &&
    !t.again &&
    ((O = (F = o.model) == null ? void 0 : F.play) == null || O.call(F, 'castUp', p / 0.8)),
    E0(e, f, 'whoosh', 0.7, 30));
  let P = !1,
    E = !1;
  const k = b.material.uniforms,
    S = A.material.uniforms,
    q = w.material.uniforms;
  Rs(
    e,
    o,
    (_, N, I) => {
      const g = s.time;
      ((h.uTime.value = g),
        (k.uTime.value = g),
        (S.uTime.value = g),
        (q.uTime.value = g),
        (h.uFill.value = No(N / p)),
        (h.uErupt.value = N >= p ? N - p : -1));
      const H = N - p,
        j = No(N / 0.5),
        G = y + 7 * Math.pow(1 - j, 3);
      let V = N < p ? 1 - Z0(0, 0.4, N) : Z0(0.6, 1.4, H);
      ((V = Math.max(V, 1 - I)),
        !P && N >= 0.5 && ((P = !0), I >= 1 && (E0(e, f, 'gong', 0.5, 30), es(e, f, 0.2, 14))));
      const X = H < 0 ? 0.02 * Math.sin(g * 2.1) : 0.1 * Math.exp(-H * 2.4) * Math.sin(H * 26);
      (me.setFromAxisAngle(M, X),
        ct.set(0, -v, 0).applyQuaternion(me),
        I0.set(t.x + ct.x, G + v + ct.y, t.z + ct.z),
        g0.set(m, v, m),
        b.setMatrixAt(0, Le.compose(I0, me, g0)));
      const Q =
        H < 0 ? 0.08 + 0.55 * No(N / p) * (0.7 + 0.3 * Math.sin(g * 12)) : 0.4 + 2.4 * Math.exp(-H * 3);
      (Se(b, 0, Q, z, 1 + 0.9 * Math.min(1, V)), (b.visible = V < 1 && I > 0));
      let e0;
      if (N < p - 0.18) e0 = 0.15 + D * Z0(0.35, p - 0.2, N);
      else if (N < p) {
        const i0 = (N - (p - 0.18)) / 0.18;
        e0 = (0.15 + D) * (1 - i0 * i0);
      } else e0 = 0.7 * Math.sin(Math.min(1, H / 0.45) * ts * 0.5);
      const o0 = Math.max(N < p ? 1 - Z0(0.25, 0.6, N) : Z0(0.45, 1, H), 1 - I),
        s0 = U + B / 2 + e0;
      if (
        (I0.set(t.x + C.x * s0, $ + 0.12 * e0 * e0, t.z + C.z * s0),
        me.setFromAxisAngle(Un, R).premultiply(za.setFromAxisAngle(M, -0.12 * e0)),
        g0.set(B, L, L),
        A.setMatrixAt(0, Le.compose(I0, me, g0)),
        Se(A, 0, H >= 0 ? 1.2 * Math.exp(-H * 4) : 0.05, z, 2 + 0.9 * Math.min(1, o0)),
        (A.visible = o0 < 1 && I > 0),
        (b.instanceMatrix.needsUpdate = !0),
        (b.instanceColor.needsUpdate = !0),
        (A.instanceMatrix.needsUpdate = !0),
        (A.instanceColor.needsUpdate = !0),
        N < p && I > 0)
      ) {
        if (N > 0.5 && Math.random() < 0.5) {
          const i0 = Math.random() * xe,
            v0 = m * K(0.85, 1);
          s.smoke.emit(
            t.x + Math.cos(i0) * v0,
            G + K(0, v * 0.8),
            t.z + Math.sin(i0) * v0,
            0,
            K(-1.5, -0.5),
            0,
            K(0.6, 1),
            0.6,
            1.4,
            zo,
            Ko,
            0.3,
            1,
            1.5,
          );
        }
        if (Math.random() < 0.35) {
          const i0 = Math.random() * xe,
            v0 = c * Math.sqrt(Math.random()) * 0.85;
          s.sparks.emit(
            t.x + Math.cos(i0) * v0,
            G - 0.2,
            t.z + Math.sin(i0) * v0,
            0,
            K(-2.5, -1.5),
            0,
            K(0.9, 1.4),
            K(0.12, 0.18),
            0.04,
            xl,
            ml,
            0.8,
            0,
            0,
          );
        }
        if (Math.random() < _ * 14) {
          const i0 = Math.random() * xe,
            v0 = K(c + 0.6, d - 0.3);
          s.sparks.emit(
            t.x + Math.cos(i0) * v0,
            0.1,
            t.z + Math.sin(i0) * v0,
            0,
            K(2, 3.5),
            0,
            0.4,
            0.14,
            0.06,
            i,
            l,
            1,
            0,
            12,
            1,
          );
        }
      }
      if (!E && N >= p && ((E = !0), I >= 1)) {
        (es(e, f, 1, 22),
          E0(e, f, 'bell', 1, 34),
          E0(e, f, 'boom', 1, 32),
          E0(e, f, 'quake', 0.7, 30),
          ct.set(t.x + C.x * U, $, t.z + C.z * U),
          s.flash(ct, 16765072, 50, 0.6, 0),
          s.burst(ct, { n: 30, speed: 11, up: 3, life: 0.5, size: 0.3, c0: uo, c1: Ht, y: 0, grav: 6 }),
          s.glow(ct, { n: 3, size: 3.2, life: 0.35, c0: uo, c1: Ht, y: 0, a: 0.4 }),
          a !== 'low' && s.ring(f, { r0: c, r1: d + 0.4, dur: 0.42, color: i, width: 0.2, ease: 1.6 }));
        for (let i0 = 0; i0 < ht(a, 44, 28, 16); i0++) {
          const v0 = Math.random() * xe,
            x0 = Math.cos(v0),
            k0 = Math.sin(v0),
            G0 = K(c + 0.5, d);
          s.smoke.emit(
            t.x + x0 * G0,
            K(0.2, 0.8),
            t.z + k0 * G0,
            x0 * K(3, 7),
            K(0.8, 2),
            k0 * K(3, 7),
            K(0.7, 1.2),
            1,
            2.6,
            zo,
            Ko,
            0.42,
            1.8,
            -0.2,
          );
        }
        if (a === 'high')
          for (let i0 = 0; i0 < 4; i0++) {
            const v0 = (i0 * ts) / 2 + K(-0.4, 0.4),
              x0 = K(c + 2, d - 1);
            s.rocks(
              { x: t.x + Math.cos(v0) * x0, y: 0, z: t.z + Math.sin(v0) * x0 },
              { n: 3, speed: 5, up: 8, scale: 0.35, r: 0.6 },
            );
          }
      }
      let d0 = !1;
      for (let i0 = 0; i0 < 3; i0++) {
        const v0 = H - i0 * 0.07;
        if (v0 < 0 || v0 > 0.6 || I <= 0) {
          w.setMatrixAt(i0, $e);
          continue;
        }
        d0 = !0;
        const x0 = Math.min(1, v0 / 0.42),
          k0 = 1 - (1 - x0) * (1 - x0),
          G0 = c + (d + 0.2 - c) * k0;
        if (
          (I0.set(0, 0, 0),
          g0.set(G0, (2.8 - 1.5 * x0) * (1 - i0 * 0.18), G0),
          w.setMatrixAt(i0, Le.compose(I0, Ef, g0)),
          Se(w, i0, (1 - Z0(0.32, 0.6, v0)) * I * (1 - i0 * 0.2), 0, i0 * 3.1),
          I > 0 && x0 < 1)
        )
          for (let lt = 0; lt < 2; lt++) {
            const Ot = Math.random() * xe,
              mt = Math.cos(Ot),
              Ts = Math.sin(Ot);
            s.sparks.emit(
              t.x + mt * G0,
              K(0.2, 1.4),
              t.z + Ts * G0,
              mt * K(4, 8),
              K(1, 3),
              Ts * K(4, 8),
              0.3,
              K(0.14, 0.22),
              0.03,
              i,
              l,
              1,
              1,
              8,
              1,
            );
          }
      }
      return (
        (w.visible = d0),
        (w.instanceMatrix.needsUpdate = !0),
        (w.instanceColor.needsUpdate = !0),
        (h.uAlpha.value = I * (1 - Z0(T - 0.6, T, N))),
        N < T
      );
    },
    () => ia(e, u, b, A, w),
  );
}
function s3(e, t, o) {
  var r, c;
  if (!Xt(o)) return;
  const s = e.fx,
    a = Uo(e),
    n = { x: o.pos.x, y: 0, z: o.pos.z },
    i = (o.height || 3.4) * (o.grown || 1);
  ((c = (r = o.model) == null ? void 0 : r.play) == null || c.call(r, 'cast', 0.8),
    E0(e, n, 'gong', 0.8, 34));
  let l = !1;
  Rs(e, o, (d, p, f) => {
    if (f <= 0) return !1;
    if (
      (!l &&
        p >= 0.25 &&
        ((l = !0),
        E0(e, n, 'bellRing', 0.7, 30),
        es(e, n, 0.4, 16),
        kn(o, 'chest', w0, i * 0.55),
        kf(s, w0.x, w0.y, w0.z, ht(a, 48, 30, 18), 1.1, 6),
        s.glow(w0, { n: 4, size: 3.4, life: 0.45, c0: uo, c1: Ht, y: 0, a: 0.45 }),
        s.flash(w0, 16763024, 36, 0.4, 0),
        s.ring(n, { r0: 1, r1: 7, dur: 0.6, color: Ht, width: 0.16 }),
        a !== 'low' && s.ring(n, { r0: 0.5, r1: 4.5, dur: 0.5, color: xl, width: 0.1 }),
        Os(s, n.x, n.z, ht(a, 12, 8, 5), 1.8, 2, 0.4)),
      p > 0.3 && p < 1)
    )
      for (let u = 0; u < 2; u++)
        Math.random() > 0.6 ||
          (p1(o, u, w0),
          s.sparks.emit(
            w0.x + K(-0.3, 0.3),
            w0.y + K(0, 0.8),
            w0.z + K(-0.3, 0.3),
            K(-0.3, 0.3),
            K(1.5, 3),
            K(-0.3, 0.3),
            0.5,
            0.2,
            0.04,
            Ht,
            Fi,
            1,
            0,
            -1,
          ));
    return p < 1.05;
  });
}
function a3(e, t, o) {
  if (!Xt(o)) return;
  const s = e.fx,
    a = Uo(e),
    n = { x: o.pos.x, y: 0, z: o.pos.z },
    i = (o.height || 3.4) * (o.grown || 1);
  (E0(e, n, 'whoosh', 0.7, 34), E0(e, n, 'gong', 0.45, 34));
  const l = K(0, xe),
    r = ht(a, 4, 3, 2);
  let c = !1;
  Rs(e, o, (d, p, f) => {
    if (f <= 0) return !1;
    if ((kn(o, 'chest', w0, i * 0.55), p < 0.9)) {
      const u = p / 0.9,
        h = 7.5 * (1 - u) + 0.6,
        x = 0.3 + (w0.y - 0.3) * u * u;
      for (let m = 0; m < r; m++) {
        const v = l + (m * xe) / r + u * 5.5,
          y = Math.cos(v),
          B = Math.sin(v),
          L = o.pos.x + y * h,
          b = o.pos.z + B * h;
        (s.sparks.emit(
          L,
          x,
          b,
          -B * 3 - y * 2,
          0.4,
          y * 3 - B * 2,
          0.45,
          K(0.28, 0.42),
          0.08,
          Zl,
          vi,
          0.9,
          0.5,
          0,
        ),
          s.sparks.emit(
            L + K(-0.4, 0.4),
            x + K(-0.3, 0.3),
            b + K(-0.4, 0.4),
            -B * 2,
            0.2,
            y * 2,
            0.3,
            K(0.14, 0.2),
            0.04,
            Zl,
            vi,
            0.8,
            0.5,
            0,
          ),
          Math.random() < 0.5 &&
            s.smoke.emit(
              L,
              Math.max(0.2, x - 0.3),
              b,
              -B * 2,
              0.3,
              y * 2,
              K(0.6, 0.9),
              0.7,
              1.8,
              vi,
              zo,
              0.32,
              1.5,
              0,
            ));
      }
    }
    return (
      !c &&
        p >= 0.9 &&
        ((c = !0),
        s.glow(w0, { n: 3, size: 2.8, life: 0.4, c0: Zl, c1: vi, y: 0, a: 0.4 }),
        s.burst(w0, { n: 16, speed: 4, up: 2, life: 0.5, size: 0.22, c0: Zl, c1: vi, y: 0, grav: 4 })),
      p < 1
    );
  });
}
function n3(e, t) {
  var h, x;
  if (!Xt(t)) return;
  const o = e.fx,
    s = Uo(e),
    a = Df(t),
    n = { x: t.pos.x, y: 0, z: t.pos.z },
    i = t.grown || 1,
    l = 3.3 * i,
    r = 12,
    c = vl(e, 3, a, 2);
  (c.scale.set(2 * (r + 1.5), 1, 2 * (r + 1.5)), c.position.set(n.x, 0.04, n.z));
  const d = c.material.uniforms;
  (d.uC.value.set(n.x, n.z),
    (d.uR.value = l),
    (d.uR0.value = 1.45 * i),
    (d.uN.value = 8),
    (d.uSeed.value = K(0, 40)),
    e.scene.add(c));
  const p = 0.75,
    f = 4.6;
  ((x = (h = t.model) == null ? void 0 : h.play) == null || x.call(h, 'castUp', p / 0.8),
    E0(e, n, 'gong', 0.8, 40));
  let u = !1;
  Rs(
    e,
    t,
    (m, v, y) => {
      const B = o.time;
      if (
        ((d.uTime.value = B),
        (d.uFront.value = v < p ? 1.4 * Z0(0, p, v) : 1.4 + r * Z0(p, p + 0.55, v)),
        (d.uHeat.value =
          Math.min(1, v * 2.5) *
          (0.45 + 0.55 * Z0(p - 0.05, p + 0.05, v)) *
          (1 - 0.75 * Z0(1.4, 4.4, v)) *
          (0.9 + 0.1 * Math.sin(B * 9))),
        (d.uAlpha.value = y * (1 - Z0(3.6, f, v))),
        y > 0 && Xt(t))
      )
        for (let L = 0; L < 2; L++)
          (p1(t, L, w0),
            v < p
              ? Math.random() < 0.7 && Uf(o, w0.x, w0.y, w0.z, 1.2, 3.2, 1, ds, Ui)
              : v < 2.6 &&
                Math.random() < 0.8 &&
                o.sparks.emit(
                  w0.x + K(-0.2, 0.2),
                  w0.y,
                  w0.z + K(-0.2, 0.2),
                  K(-0.6, 0.6),
                  K(1.5, 3),
                  K(-0.6, 0.6),
                  K(0.5, 0.9),
                  K(0.14, 0.22),
                  0.02,
                  ds,
                  Ui,
                  1,
                  0.6,
                  -0.8,
                ));
      if (!u && v >= p && ((u = !0), y >= 1)) {
        const L = { x: t.pos.x, y: 0, z: t.pos.z };
        (es(e, L, 1.1, 24),
          E0(e, L, 'boom', 1, 34),
          E0(e, L, 'quake', 0.9, 40),
          E0(e, L, 'palmHit', 1, 30),
          o.flash(L, 16751184, 32, 0.5, 2),
          s !== 'low' &&
            (o.ring(L, { r0: 1, r1: 15, dur: 0.75, color: ds, width: 0.22, ease: 2.2 }),
            Os(o, L.x, L.z, 16, 3, 3, 0.45)),
          o.burst(L, { n: 36, speed: 15, up: 8, life: 0.7, size: 0.26, c0: ds, c1: Ui, y: 1 }),
          s === 'high' && o.rocks(L, { n: 12, speed: 10, up: 11, scale: 0.45, r: 3 }));
      }
      return v < f;
    },
    () => ia(e, c),
  );
}
const hc = new Map();
function i3(e, t, o) {
  if (!t || t.dead) return;
  const s = e.fx;
  let a = hc.get(t);
  (a ||
    ((a = { aura: null, lx: t.pos.x, lz: t.pos.z, travel: 0, side: 1, ember: 0, glint: 0, hand: 0, last: 0 }),
    hc.set(t, a),
    s.add({
      update: () =>
        !t.dead && !t.gone && s.time - a.last < 0.6
          ? !0
          : (a.aura && ia(e, a.aura), (a.aura = null), hc.delete(t), !1),
    })),
    (a.last = s.time));
  const n = e.near(t.pos, 30),
    i = f1(t),
    l = Math.hypot(t.pos.x - a.lx, t.pos.z - a.lz);
  if (((a.lx = t.pos.x), (a.lz = t.pos.z), !n)) {
    a.aura && (a.aura.visible = !1);
    return;
  }
  const r = t.grown || 1,
    c = t.rotY || 0;
  if (((a.travel += l < 3 ? l : 0), a.travel > 1.8)) {
    ((a.travel = 0), (a.side = -a.side));
    const f = Math.cos(c),
      u = Math.sin(c),
      h = 0.5 * r * a.side,
      x = t.pos.x + f * h,
      m = t.pos.z - u * h;
    if ((Os(s, x, m, i ? 4 : 3, 0.4, 1.5, 0.38), i))
      for (let v = 0; v < 3; v++)
        s.sparks.emit(x, 0.1, m, K(-1.5, 1.5), K(2, 4), K(-1.5, 1.5), 0.45, 0.14, 0.05, ds, Ui, 1, 0, 12, 1);
  }
  if (t.ward > 0) {
    a.glint += o * 6;
    const f = t.height || 3,
      u = Math.max(f * 0.72, (t.radius || 1.05) * 2.3) * r;
    for (; a.glint >= 1;) {
      a.glint -= 1;
      const h = Math.random() * xe,
        x = K(-0.1, 1.1),
        m = t.pos.x + Math.cos(h) * Math.cos(x) * u * 1.04,
        v = f * 0.5 * r + Math.sin(x) * u * 1.04,
        y = t.pos.z + Math.sin(h) * Math.cos(x) * u * 1.04;
      Math.random() < 0.6
        ? s.sparks.emit(m, v, y, 0, 0, 0, 0.22, 0.05, 0.42, uo, Ht, 0.8, 0, 0)
        : s.sparks.emit(
            m,
            v,
            y,
            Math.cos(h) * 0.6,
            K(-0.5, 0.5),
            Math.sin(h) * 0.6,
            K(0.7, 1),
            K(0.12, 0.18),
            0.04,
            xl,
            ml,
            0.9,
            0.5,
            6,
            1,
          );
    }
  }
  if (!i) {
    a.aura && (a.aura.visible = !1);
    return;
  }
  if (!a.aura) {
    a.aura = vl(e, 3, Df(t), 2);
    const f = a.aura.material.uniforms;
    ((f.uR.value = 1.4),
      (f.uR0.value = 1),
      (f.uN.value = 0),
      (f.uFront.value = 2.8),
      (f.uSeed.value = K(0, 40)),
      a.aura.scale.set(7.2, 1, 7.2),
      e.scene.add(a.aura));
  }
  const d = a.aura,
    p = d.material.uniforms;
  for (
    d.visible = !0,
      d.position.set(t.pos.x, 0.035, t.pos.z),
      p.uC.value.set(t.pos.x, t.pos.z),
      p.uTime.value = s.time,
      p.uHeat.value = 0.45 + 0.15 * Math.sin(s.time * 3),
      a.ember += o * 10;
    a.ember >= 1;
  )
    ((a.ember -= 1),
      (a.hand ^= 1),
      p1(t, a.hand, w0),
      s.sparks.emit(
        w0.x + K(-0.15, 0.15),
        w0.y + K(-0.1, 0.1),
        w0.z + K(-0.15, 0.15),
        K(-0.4, 0.4) - Math.sin(c) * 0.5,
        K(1.2, 2.4),
        K(-0.4, 0.4) - Math.cos(c) * 0.5,
        K(0.6, 1),
        K(0.12, 0.2),
        0.02,
        ds,
        Ui,
        1,
        0.6,
        -0.6,
      ));
}
function l3(e) {
  const t = e.fx,
    o = Wr();
  (t.keepMesh(o, wn('ground', e), !1),
    t.keepMesh(o, wn('hunt', e), !0),
    t.keepMesh(o, wn('solid', e), !0),
    t.keepMesh(o, wn('shell', e), !0),
    Di(e, 'ground', 3),
    Di(e, 'hunt', 1),
    Di(e, 'solid', 3),
    Di(e, 'shell', 4));
}
const r3 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        bond: a3,
        enrage: n3,
        kcone: Xx,
        kdonut: o3,
        khunt: Zx,
        klanes: Yx,
        phase: s3,
        tick: i3,
        ward: Jx,
        wardbreak: t3,
        wardhold: e3,
        warm: l3,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Kh = Math.PI,
  Ms = Kh * 2,
  qf = { value: 0 },
  Pf = { value: 0 },
  Jc = F0.map((e) => B0[e].rgb),
  Wa = (e) => Jc[e] || Jc[3],
  Vo = [2.4, 2.45, 2.5],
  tf = [0.55, 0.8, 1.25],
  c3 = [2.2, 2.2, 2.15],
  Vh = [1.25, 1.65, 1.45],
  bn = [0.6, 0.52, 0.42],
  ha = new W(),
  Xl = { x: 0, y: 0, z: 0 },
  n0 = (e, t) => e + Math.random() * (t - e),
  _f = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  z0 = (e, t, o) => {
    const s = _f((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  ja = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  If = (e, t, o) => ((Xl.x = e), (Xl.y = t), (Xl.z = o), Xl),
  Jl = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  Yh = `
const vec3 INK = vec3(0.012, 0.016, 0.03);
const vec3 WHITE = ${Jl(Vo)};
const vec3 WOLF = ${Jl(tf)};
const vec3 HAIR_C = ${Jl(c3)};
const vec3 SAFE = ${Jl(Vh)};
const vec3 DUSK = vec3(0.03, 0.05, 0.1);
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  Qh = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function f3() {
  return new U0({
    ...Qh,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: qf, uLite: Pf },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5 || (mode > 1.5 && mode < 2.5) || (mode > 4.5 && mode < 5.5)) {
float hw = aB.y * 0.5 + 0.4; lo = vec2(-hw, -0.4); hi = vec2(hw, aB.x + 0.4);
} else if (mode > 2.5 && mode < 3.5) { lo = -aB.xy - 0.4; hi = aB.xy + 0.4; }
else if (mode > 3.5 && mode < 4.5) {
float r = aB.y + 0.3, sw = aB.x < 1.5 ? max(r * sin(aB.x), 1.5) : r;
lo = vec2(-sw, -1.5); hi = vec2(sw, r);
} else {
float R = mode < 1.5 ? aB.x + 1.9 : mode < 6.5 ? aB.x + 0.4 : aB.x + aB.y + 0.4;
lo = vec2(-R); hi = vec2(R);
}
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${Yh}


vec2 edge(float e){ return vec2(band(e + 0.1, 0.065), band(e - 0.02, 0.06)); }

vec2 hoof(vec2 p){
float d = length(p * vec2(1.0, 0.86)), f = fwidth(d) + 1e-3;
float open = smoothstep(-0.32, -0.12, p.y);
float shoe = (1.0 - smoothstep(0.11 - f, 0.11 + f, abs(d - 0.36))) * open;
float dent = 1.0 - smoothstep(0.4 - f, 0.4 + f, d);
return vec2(shoe, dent);
}

float span(float a, float a0, float a1){ float f = fwidth(a) + 1e-3; return smoothstep(a0 - f, a0 + f, a) * (1.0 - smoothstep(a1 - f, a1 + f, a)); }
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, heavy = vB.z, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as), inA = span(a, 0.0, len);
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(abs(a - len * 0.5) - len * 0.5);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(-0.1, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));

float cs = 1.3, cell = floor(a / cs), side = mod(cell, 2.0) < 0.5 ? -1.0 : 1.0;
vec2 hf = hoof(vec2(s - side * hw * 0.42, a - (cell + 0.5) * cs) / (hw * 0.5)) * step(0.0, cell) * step(cell, len / cs - 1.0) * inside;

float chev = heavy * band(fract((a - as * 0.9) / 2.6) - 0.5, 0.07) * step(as, hw * 0.3) * inside;
if (since < 0.0) {
float front = u * (len + 1.2);
float filled = inside * (1.0 - smoothstep(front - 1.2, front, a));
float stamped = step((cell + 0.5) * cs, front);
float last = smoothstep(0.75, 1.0, u);
float breathe = 0.86 + 0.14 * sin(uTime * (3.0 + 5.0 * u) + seed);
float lead = band(a - front, 0.07) * inS * step(front, len) * step(0.03, u);
glow = C * (rimC * (0.4 + 0.4 * u) * breathe + inside * 0.02 + filled * (0.03 + 0.04 * u + 0.08 * last) + hf.x * stamped * (0.2 + 0.25 * u) + lead * 0.4 + chev * filled * 0.3);
dark = inside * 0.1 + filled * (0.14 + 0.16 * u) + rimD * 0.6 + rimC * 0.2 + hf.y * stamped * 0.22 + lead * 0.15 + chev * filled * 0.12;
} else {
float k = exp(-since * 6.0);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(a * 0.45 - since * 18.0, s * 2.2 + seed));
float core = exp(-s * s * 1.1);
glow = (C * (0.4 + 0.6 * n) * (0.2 * k + 0.04 * exp(-since * 1.5)) + WHITE * core * k * 0.1) * inside + C * hf.x * 0.3 * exp(-since * 2.0);
dark = inside * 0.36 * exp(-since * 1.4) + hf.y * 0.3 * exp(-since * 1.1) + rimD * 0.45 * exp(-since * 3.0);
}
} else if (mode < 1.5) {

float r = vB.x, sl = vB.y, own = vB.z, L = max(vB.w, 0.1), d = length(vL), fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(r - fd, r + fd, d);
vec2 e = edge(d - r);
float ang = atan(vL.y, vL.x);

vec2 g = (vL - vec2(0.0, sl < 0.0 ? uTime * 2.2 : 0.0)) / vec2(0.55, 1.1), id = floor(g), fc = fract(g) - 0.5;
float h = hash21(id + seed), h2 = hash21(id * 1.7 + seed + 3.1);
vec2 q = (fc - vec2(h - 0.5, h2 - 0.5) * 0.4) * vec2(0.55, 1.1);
float shaft = (1.0 - smoothstep(0.035, 0.035 + fwidth(q.x) * 1.5, abs(q.x))) * (1.0 - smoothstep(0.32, 0.36, abs(q.y)));
if (sl < 0.0) {
float dash = step(0.42, fract(ang / 6.2831853 * 20.0 + uTime * 0.3));
float sh = shaft * step(h, 0.4) * inside * smoothstep(0.0, 0.15, u);
float soft = inside * (0.7 + 0.3 * smoothstep(0.0, r, d));
glow = C * (e.x * dash * (0.45 + 0.15 * own) + inside * 0.02);
dark = soft * (0.15 + 0.08 * u) + e.y * dash * 0.5 + sh * 0.22;
} else if (since < 0.0) {
float w = clamp(sl / L, 0.0, 1.0);
float snapR = r + 1.6 * (1.0 - smoothstep(0.0, 0.2, sl));
float snap = band(d - snapR, 0.1) * (1.0 - smoothstep(0.2, 0.45, sl));
float close = band(d - r * (1.0 - 0.88 * w), 0.07);
float show = step(h, w * 1.15 - 0.05) * inside;
glow = C * (e.x * (0.85 + 0.35 * w) + close * (0.3 + 0.4 * w) + inside * (0.03 + 0.06 * w) + shaft * show * 0.15) + WHITE * (snap * 0.7 + e.x * 0.15);
dark = inside * (0.26 + 0.38 * w) + e.y * 0.7 + snap * 0.35 + shaft * show * 0.35 + close * 0.15;
} else {
float k = exp(-since * 7.0);
float sw = band(d - min(r, since * 20.0), 0.22) * step(since, 0.2);
glow = (C * 0.5 * k + WHITE * 0.3 * k * (1.0 - smoothstep(0.0, 0.6 * r, d))) * inside + WHITE * sw * 0.45;
dark = inside * 0.42 * exp(-since * 1.6) + e.y * 0.4 * exp(-since * 3.0);
}
} else if (mode < 2.5) {

float len = vB.x, hw = vB.y * 0.5, s = vL.x, as = abs(s), a = vL.y;
float inA = span(a, 0.0, len), fs = fwidth(s) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float dash = step(0.38, fract(a / 1.5 + 0.2));
float rail = band(as - (hw - 0.34), 0.05) * inA * dash;
float wash = inS * inA * (0.55 + 0.45 * (1.0 - smoothstep(0.0, hw, as)));
glow = SAFE * (rail * 0.5 + wash * 0.05);
dark = rail * 0.1;
} else if (mode < 3.5) {

vec2 hb = vB.xy, q = abs(vL) - hb + 0.4;
float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.4, f = fwidth(sd) + 1e-3;
float inside = 1.0 - smoothstep(-f, f, sd);
float breathe = 0.82 + 0.18 * sin(uTime * 2.2 + seed);
float rim = band(sd + 0.1, 0.06), rim2 = band(sd + 0.36, 0.03), outer = band(sd - 0.04, 0.05);

vec2 cq = abs(vL) / max(hb, vec2(0.1));
float corner = rim * smoothstep(0.55, 0.8, min(cq.x, cq.y));
float soft = inside * (0.55 + 0.45 * smoothstep(0.0, -1.0, sd));
glow = SAFE * ((rim * 0.6 + corner * 0.5) * breathe + rim2 * 0.3 + soft * 0.1 * breathe);
dark = outer * 0.45;
} else if (mode < 4.5) {

float pulse = 0.8 + 0.2 * sin(uTime * (8.0 + 18.0 * u));
float a = vB.x, r = vB.y, d = length(vL), fd = fwidth(d) + 1e-3;
float ang = atan(vL.x, vL.y), aa = abs(ang);
float e = aa < a ? -d * sin(min(a - aa, 1.5707)) : d * sin(min(aa - a, 1.5707));
if (aa > a + 1.5707) e = d;
float fe = fwidth(e) + 1e-3;
float inAng = 1.0 - smoothstep(-fe, fe, e);
float inR = 1.0 - smoothstep(r - fd, r + fd, d);
float near = 1.0 - smoothstep(1.2 - fd, 1.2 + fd, d);
float inside = max(inAng * inR, near);
vec2 eS = edge(e), eR = edge(d - r);
float front2 = step(0.0, cos(ang));
float rimC = max(eS.x * inR * front2, eR.x * inAng), rimD = max(eS.y * step(d, r + 0.1) * front2, eR.y * step(e, 0.1));
float rings = band(fract(d * 0.42 - uTime * (1.0 + 1.6 * u) - seed) - 0.5, 0.06) * smoothstep(1.5, 3.0, d);
if (since < 0.0) {
float front = u * (r + 1.0);
float filled = inside * (1.0 - smoothstep(front - 0.8, front, d));
float last = smoothstep(0.8, 1.0, u);
glow = C * (rimC * (0.6 + 0.5 * u) * pulse + filled * (0.05 + 0.06 * u + 0.12 * last) + rings * filled * (0.25 + 0.4 * u))
+ WOLF * rings * filled * 0.12;
dark = inside * (0.26 + 0.22 * u) + rimD * 0.6 + rimC * 0.25 + rings * filled * 0.1;
} else {
float sw = since * 40.0;
float wave = inside * exp(-pow((d - sw) * 0.7, 2.0)) * step(since, 0.5);
float k = exp(-since * 4.5);
glow = (C * (0.35 * k + 0.07 * exp(-since * 1.5)) + C * rings * 0.4 * k) * inside + WHITE * wave * 0.5 + WOLF * wave * 0.3;
dark = inside * 0.38 * exp(-since * 1.3) + rimD * 0.4 * exp(-since * 3.0);
}
} else if (mode < 5.5) {

float len = vB.x, hw = vB.y * 0.5, drag = vB.z, fell = vB.w, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as), inA = span(a, drag, len);
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(max(drag - a, a - len));
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(drag - 0.1, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));

float tw = sin(a * 4.2 + seed);
float rope = max(band(s - 0.07 * tw, 0.035), band(s + 0.07 * tw, 0.035)) * span(a, 0.6, len);
float laid = rope * step(a, fell);

vec2 hp = vL - vec2(0.0, drag - 0.4);
float hd = length(hp), ring = band(hd - 0.85, 0.045) * step(0.45, fract(atan(hp.y, hp.x) / 6.2831853 * 12.0));
if (since < 0.0) {
float pulse = 0.86 + 0.14 * sin(uTime * (4.0 + 8.0 * u));
float front = drag + u * (len - drag + 1.0);
float filled = inside * (1.0 - smoothstep(front - 1.0, front, a));
float last = smoothstep(0.75, 1.0, u);
float path = band(s, 0.03) * inA * step(0.5, fract(a * 0.8)) * (1.0 - step(0.5, fell));
glow = C * (rimC * (0.55 + 0.5 * u) * pulse + inside * 0.025 + filled * (0.04 + 0.05 * u + 0.1 * last) + path * 0.35 + ring * 0.4)
+ HAIR_C * laid * 0.3;
dark = inside * 0.1 + filled * (0.12 + 0.16 * u) + rimD * 0.6 + rimC * 0.2 + laid * 0.4 + ring * 0.25;
} else {
float k = exp(-since * 7.0);
float rk = exp(-since * 3.0);
glow = C * inside * (0.35 * k + 0.04 * exp(-since * 1.5)) + (WHITE * 0.6 * k + C * 0.5 * rk) * rope + C * ring * 0.4 * rk;
dark = inside * 0.3 * exp(-since * 1.6) + rope * 0.4 * rk + rimD * 0.45 * exp(-since * 3.0);
}
} else if (mode < 6.5) {

float R = vB.x, d = length(vL);
float ang = atan(vL.x, vL.y), ang01 = fract(ang / 6.2831853 + 1.0);
float reveal = smoothstep(ang01 - 0.03, ang01 + 0.03, u * 1.06);
float st = 0.6981317, kk = floor(ang / st + 0.5), dl = ang - kk * st;
vec2 q = vec2(d * sin(dl), d * cos(dl) - R * 0.86);
float w = 0.36 * R / 4.6 * (1.0 - smoothstep(-0.2, 1.2, q.y / (R * 0.18)));
float tail = (1.0 - smoothstep(w - 0.05, w + 0.05, abs(q.x))) * step(-R * 0.1, q.y) * step(q.y, R * 0.24);
float lines = band(d - R, 0.06) + band(d - R * 0.72, 0.04) + tail * 0.8;
float dk = band(d - R - 0.12, 0.05) + band(d - R * 0.72 - 0.08, 0.04);
lines = min(lines, 1.0) * reveal;
float inner = (1.0 - smoothstep(R * 0.72 - 0.1, R * 0.72, d)) * reveal;
glow = C * (lines * 0.85 + inner * 0.05) + WHITE * band(d - R, 0.025) * reveal * 0.3;
dark = lines * 0.3 + dk * reveal * 0.5 + inner * 0.12;
} else {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.04, 0.05);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.45, fract(ang / 6.2831853 * vB.z - uTime * 0.3)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.5 + 0.3 * u) + inside * vB.w * 0.06);
dark = line * dash * 0.25 + ln2 * dash * 0.4 + inside * vB.w * 0.25;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function d3() {
  return new U0({
    ...Qh,
    uniforms: { uTime: qf, uLite: Pf },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE; varying float vAsp;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind < 1.5 || (kind > 3.5 && kind < 4.5)) {
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
} else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE; vAsp = len / max(wid, 1e-3);
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE; varying float vAsp;
${xt}
${Yh}
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float sdEll(vec2 p, vec2 r){ float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-4); }
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdTri(vec2 p, vec2 p0, vec2 p1, vec2 p2){
vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2, v0 = p - p0, v1 = p - p1, v2 = p - p2;
vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
float s = sign(e0.x * e2.y - e0.y * e2.x);
vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
return -sqrt(d.x) * sign(d.y);
}

float sdTaper(vec2 p, vec2 a, vec2 b, float ra, float rb){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(ra, rb, h); }


float rider(vec2 p, float ph, float lance, out float wd, out float tl){
p.y -= sin(ph * 2.0) * 0.025;
float d = sdEll(p - vec2(-0.04, -0.12), vec2(0.46, 0.2));
d = smin(d, length(p - vec2(0.27, -0.08)) - 0.2, 0.1);
d = smin(d, length(p - vec2(-0.33, -0.08)) - 0.2, 0.1);
d = smin(d, sdTaper(p, vec2(0.3, 0.0), vec2(0.55, 0.28), 0.16, 0.1), 0.06);
d = smin(d, sdTaper(p, vec2(0.55, 0.3), vec2(0.8, 0.14), 0.1, 0.06), 0.04);
d = min(d, sdTri(p, vec2(0.48, 0.34), vec2(0.58, 0.37), vec2(0.5, 0.49)));
vec2 sh = vec2(0.27, -0.22), hp = vec2(-0.33, -0.2);
float a1 = sin(ph), a2 = sin(ph + 0.5), a3 = sin(ph + 3.0), a4 = sin(ph + 3.5);
d = smin(d, sdTaper(p, sh, sh + vec2(0.2 * a1, -0.42 + 0.12 * max(a1, 0.0)), 0.08, 0.045), 0.03);
d = smin(d, sdTaper(p, sh - vec2(0.06, 0.0), sh + vec2(-0.06 + 0.2 * a2, -0.42 + 0.12 * max(a2, 0.0)), 0.075, 0.042), 0.03);
d = smin(d, sdTaper(p, hp, hp + vec2(0.22 * a3, -0.44 + 0.1 * max(-a3, 0.0)), 0.1, 0.045), 0.03);
d = smin(d, sdTaper(p, hp + vec2(0.06, 0.0), hp + vec2(0.06 + 0.22 * a4, -0.44 + 0.1 * max(-a4, 0.0)), 0.09, 0.042), 0.03);
d = smin(d, sdTaper(p, vec2(-0.46, 0.0), vec2(-0.82, -0.12 + 0.06 * sin(ph + 1.0)), 0.07, 0.1), 0.05);

float r = sdTaper(p, vec2(0.0, 0.06), vec2(0.1, 0.42), 0.16, 0.11);
r = min(r, length(p - vec2(0.14, 0.54)) - 0.095);
r = min(r, sdTri(p, vec2(0.03, 0.57), vec2(0.25, 0.57), vec2(0.13, 0.74)));
r = smin(r, sdTaper(p, vec2(-0.04, 0.0), vec2(0.06, -0.24), 0.09, 0.055), 0.03);
if (lance > 0.5) {
r = smin(r, sdTaper(p, vec2(0.06, 0.34), vec2(0.28, 0.28), 0.06, 0.05), 0.03);
wd = sdTaper(p, vec2(-0.42, 0.22), vec2(0.86, 0.35), 0.028, 0.02);
wd = min(wd, sdTri(p, vec2(0.84, 0.31), vec2(0.84, 0.39), vec2(0.96, 0.36)));
} else {
r = smin(r, sdTaper(p, vec2(0.08, 0.36), vec2(0.24, 0.6), 0.06, 0.05), 0.03);
wd = min(sdTaper(p, vec2(0.24, 0.6), vec2(0.21, 0.8), 0.042, 0.034), sdTaper(p, vec2(0.21, 0.8), vec2(0.07, 0.95), 0.034, 0.01));
}

r = min(r, sdCap(p, vec2(-0.05, 0.2), vec2(-0.16, 0.95), 0.022));
tl = sdTaper(p, vec2(-0.16, 0.92), vec2(-0.6, 0.72 + 0.05 * sin(ph + p.x * 6.0)), 0.04, 0.1);
return min(d, r);
}

float wolfHead(vec2 p, float op, out float mouth, out float eye){
vec2 pv = vec2(0.0, 0.0);
float au = 0.36 + 0.34 * op, al = au - 0.1 - 0.55 * op;
vec2 du = vec2(cos(au), sin(au)), dl = vec2(cos(al), sin(al));
float d = length(p - vec2(-0.2, 0.02)) - 0.3;
d = smin(d, sdTaper(p, vec2(-0.05, 0.08), pv + vec2(0.0, 0.06) + du * 0.66, 0.17, 0.055), 0.08);
d = smin(d, sdTaper(p, vec2(-0.08, -0.06), pv + vec2(0.0, -0.06) + dl * 0.5, 0.12, 0.045), 0.06);
d = smin(d, sdTaper(p, vec2(-0.25, -0.1), vec2(-0.5, -0.9), 0.27, 0.36), 0.14);
d = min(d, sdTri(p, vec2(-0.44, 0.16), vec2(-0.2, 0.27), vec2(-0.48, 0.66)));
d = min(d, sdTri(p, vec2(-0.3, 0.2), vec2(-0.1, 0.28), vec2(-0.3, 0.6)));

float n = uLite > 0.5 ? 0.5 : vnoise(p * 10.0 + vec2(0.0, uTime * 0.8));
d += (n - 0.5) * 0.09 * (smoothstep(0.0, -0.35, p.x) + smoothstep(-0.1, -0.4, p.y) * 0.6);

vec2 m = p - pv;
float am = atan(m.y, m.x), lm = length(m);
mouth = smoothstep(al + 0.03, al + 0.1, am) * (1.0 - smoothstep(au - 0.08, au - 0.02, am)) * step(0.08, lm) * (1.0 - smoothstep(0.48, 0.58, lm)) * smoothstep(0.05, 0.25, op);
eye = 1.0 - smoothstep(0.03, 0.055, length((p - vec2(-0.08, 0.13)) * vec2(1.0, 2.0)));
return d;
}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {


vec2 p = (vUv - 0.5) * 2.0; p.x *= sign(ex);
float lance = step(1.5, abs(ex)), wd, tl;
float d = rider(p, u * 6.2831853, lance, wd, tl), fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.02, 0.02);
float wpn = 1.0 - smoothstep(-fd, fd, wd);
float hair = (1.0 - smoothstep(-fd, fd, tl)) * (1.0 - body);
float box = (1.0 - smoothstep(0.75, 0.98, abs(p.x))) * (1.0 - smoothstep(0.75, 0.98, abs(p.y)));
float halo = (1.0 - body) * (1.0 - wpn) * exp(-max(min(d, wd), 0.0) * 22.0) * box;
float top = smoothstep(-0.1, 0.2, p.y - p.x * 0.15) * body;
float plates = lance * body * step(-0.24, p.y) * step(p.y, 0.05) * step(abs(p.x + 0.04), 0.42) * (0.5 + 0.5 * sin(p.x * 46.0));
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(p.x * 12.0 - uTime * 4.0, p.y * 30.0 + seed));
col = vec3(0.06, 0.045, 0.04) * body + vec3(0.3, 0.32, 0.38) * plates * 0.5 + C * (rim * 0.32 + halo * 0.1 + top * 0.05)
+ WHITE * (rim * 0.12 + wpn * 0.5) + HAIR_C * hair * (0.32 + 0.12 * n);
a = body * 0.92 + wpn * 0.85 + hair * (0.55 + 0.2 * n) + halo * 0.05;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else if (kind < 2.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float body = 1.0 - smoothstep(0.62 - fx, 0.62 + fx, abs(x));
float out_ = band(abs(x) - 0.74, 0.12);
float twist = 0.55 + 0.45 * sin((v * vAsp * 2.6 + x * 0.9 + u) * 6.2831853);
float core = exp(-x * x * 4.0);
col = HAIR_C * (0.2 + 0.32 * twist) * body + C * ex * (0.4 * core * body + 0.5 * exp(-x * x * 1.2));
a = body * 0.95 + out_ * 0.7 + ex * 0.15 * exp(-x * x * 1.2);
} else if (kind < 3.5) {
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 3.0 + seed, v * 9.0 - uTime * 10.0));
float core = exp(-x * x * 22.0), soft = exp(-x * x * 3.5);
float ends = smoothstep(0.0, 0.05, v) * (1.0 - smoothstep(1.0 - max(ex, 0.05), 1.0, v));
col = (WHITE * core * 0.75 + C * (core * 0.9 + soft * 0.45 * (0.5 + n))) * ends;
} else if (kind < 4.5) {

vec2 p = (vUv - 0.5) * 2.0; p.x *= ex;
float mouth, eye;
float d = wolfHead(p, u, mouth, eye), fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.025, 0.025);
float box = (1.0 - smoothstep(0.7, 0.98, abs(p.x))) * (1.0 - smoothstep(0.7, 0.98, abs(p.y)));
float halo = (1.0 - body) * exp(-max(d, 0.0) * 9.0) * box;
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(p.x * 4.0 - p.y * 3.0, p.y * 14.0 + p.x * 6.0) + seed);
float fur = smoothstep(0.55, 0.85, n) * body;
float fade = smoothstep(-1.0, -0.55, p.y);
col = ((DUSK + WOLF * 0.07 * n) * body + WOLF * fur * 0.1 + WHITE * rim * 0.4 + C * rim * 0.3) * fade
+ C * halo * 0.35 * fade + C * eye * body * 3.0 + (C * 1.3 + WHITE * 0.35) * mouth * (0.4 + 0.6 * u);
a = (body * 0.72 + rim * 0.2) * fade;
} else if (kind < 5.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, ax = abs(x), fx = fwidth(x) + 1e-3;
float shaft = (1.0 - smoothstep(0.1, 0.1 + fx, ax)) * step(0.04, v) * step(v, 0.84);
float hd = (1.0 - v) / 0.2 * 0.62;
float head = (1.0 - smoothstep(hd - fx, hd + fx, ax)) * step(0.8, v);
float fl = 0.62 * clamp((v - 0.03) / 0.08, 0.0, 1.0);
float fletch = (1.0 - smoothstep(fl - fx, fl + fx, ax)) * step(0.03, v) * step(v, 0.24) * step(0.1, ax);
float streak = ex * exp(-x * x * 6.0) * (1.0 - smoothstep(0.0, 0.5, v)) * 0.4;
col = C * head * 1.2 + WHITE * head * 0.35 + vec3(0.55, 0.5, 0.45) * fletch * 0.5 + vec3(0.12, 0.1, 0.09) * shaft + C * streak;
a = shaft * 0.9 + head * 0.75 + fletch * 0.7;
} else {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float vt = u < 0.0 ? v : u + v / 3.0;
float w = (0.3 + 0.7 * smoothstep(0.0, 0.3, vt)) * (1.0 - 0.45 * smoothstep(0.55, 1.0, vt));
float strandId = floor((x + 1.0) * 6.0);
float endAt = 0.8 + 0.2 * hash21(vec2(strandId, seed));
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 5.0 + seed, vt * 4.0 - uTime * 1.5));
float hair = 0.55 + 0.45 * sin((x * 9.0 + n * 2.5) * 3.1416);
float body = (1.0 - smoothstep(w - fx, w + fx, abs(x))) * (1.0 - smoothstep(endAt - 0.04, endAt, vt));
float knot = band(vt - 0.04, 0.03) * (1.0 - smoothstep(0.5, 0.6, abs(x)));
float core = exp(-x * x * 5.0);
col = (mix(HAIR_C, C, 0.6) * (0.08 + 0.2 * hair * core) + C * ex * 0.25 * core) * body;
a = body * (0.12 + 0.14 * hair) + knot * 0.6;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function u3() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let ju = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = u3()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const Mt = { g: null, a: null, jobs: [], driver: null };
function Zh(e) {
  (Mt.g || ((Mt.g = new ju(f3(), 112, 5)), (Mt.a = new ju(d3(), 360, 12, ['aP', 'aD', 'aC', 'aE']))),
    Mt.g.attach(e.scene),
    Mt.a.attach(e.scene));
}
function h3(e, t) {
  (Zh(e),
    Mt.jobs.push(t),
    (!Mt.driver || !e.fx.effects.includes(Mt.driver)) && (Mt.driver = e.fx.add({ update: (o) => p3(e, o) })));
}
function p3(e, t) {
  ((qf.value = e.fx.time), (Pf.value = ja(e) === 'low' ? 1 : 0), Mt.g.begin(), Mt.a.begin());
  for (let o = Mt.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = Mt.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] greatKhan', a);
    }
    s || Mt.jobs.splice(o, 1);
  }
  return (Mt.g.end(), Mt.a.end(), Mt.jobs.length ? !0 : ((Mt.driver = null), !1));
}
function Qn(e, t, o, s) {
  let a = 0,
    n = -1;
  h3(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Co(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = Mt.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function Ls(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = Mt.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
function pc(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  const h = Math.hypot(a, n, i) || 1;
  Ls(e, t, o, s, a / h, n / h, i / h, l, r, c, d, p, f, u);
}
const ef = (e, t, o, s, a, n, i = 0) => Ls(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function Nf(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  const u = a - t,
    h = n - o,
    x = i - s,
    m = Math.hypot(u, h, x);
  m < 0.001 || Ls(e, t, o, s, u / m, h / m, x / m, m, l, r, c, d, p, f);
}
const of = (e, t, o, s, a, n, i, l, r, c, d = 0.3) => Nf(3, e, t, o, s, a, n, i, l, r, 0, c, d),
  ln = [0, 0, 0];
function Xh(e, t, o, s, a, n, i, l, r = 3) {
  if (n <= 0.003) return;
  if (r < 2) {
    Nf(6, e.x, e.y, e.z, o.x, o.y, o.z, s, a, n, -1, i, l);
    return;
  }
  let c = e.x,
    d = e.y,
    p = e.z;
  for (let f = 1; f <= 3; f++) {
    const u = f / 3,
      h = (1 - u) * (1 - u),
      x = 2 * u * (1 - u),
      m = u * u,
      v = h * e.x + x * t.x + m * o.x,
      y = h * e.y + x * t.y + m * o.y,
      B = h * e.z + x * t.z + m * o.z,
      L = v - c,
      b = y - d,
      A = B - p,
      w = Math.hypot(L, b, A) || 1;
    ((ln[0] = c - (L / w) * 0.08),
      (ln[1] = d - (b / w) * 0.08),
      (ln[2] = p - (A / w) * 0.08),
      Ls(6, ln[0], ln[1], ln[2], L / w, b / w, A / w, w + 0.12, s, a, n, (f - 1) / 3, i, l),
      (c = v),
      (d = y),
      (p = B));
  }
}
function xc(e, t, o, s, a, n, i, l, r) {
  if (n <= 0.003) return;
  let c = e.x,
    d = e.y,
    p = e.z;
  for (let f = 1; f <= r; f++) {
    const u = f / r,
      h = (1 - u) * (1 - u),
      x = 2 * u * (1 - u),
      m = u * u,
      v = h * e.x + x * t.x + m * o.x,
      y = h * e.y + x * t.y + m * o.y,
      B = h * e.z + x * t.z + m * o.z,
      L = v - c,
      b = y - d,
      A = B - p,
      w = Math.hypot(L, b, A) || 1;
    (Ls(
      2,
      c - (L / w) * 0.05,
      d - (b / w) * 0.05,
      p - (A / w) * 0.05,
      L / w,
      b / w,
      A / w,
      w + 0.1,
      s,
      a,
      n,
      i + f * 0.37,
      0,
      l,
    ),
      (c = v),
      (d = y),
      (p = B));
  }
}
function tr(e, t, o, s, a, n, i, l, r, c, d, p) {
  if (d <= 0.003 || s < 0.05) return;
  let f = 0,
    u = 0,
    h = 0;
  for (let x = 0; x <= l; x++) {
    const m = i + (x / l) * Ms,
      v = Math.cos(m) * s,
      y = Math.sin(m) * s,
      B = e + a[0] * v + n[0] * y,
      L = t + a[1] * v + n[1] * y,
      b = o + a[2] * v + n[2] * y;
    if (x) {
      const A = B - f,
        w = L - u,
        C = b - h,
        M = Math.hypot(A, w, C) || 1;
      Ls(
        2,
        f - (A / M) * 0.04,
        u - (w / M) * 0.04,
        h - (C / M) * 0.04,
        A / M,
        w / M,
        C / M,
        M + 0.08,
        r,
        c,
        d,
        x * 0.29,
        0,
        p,
      );
    }
    ((f = B), (u = L), (h = b));
  }
}
const xs = (e, t, o) => ({ x: e, y: t, z: o }),
  kt = (e) => !!e && !e.dead;
function Ff(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
const On = (e, t) => Ff(e, 'banner', t, 7.6, -1.7);
function Vt(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const Hi = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  Ys = (e, t, o, s, a, n, i, l, r, c = 0.45) =>
    e.smoke.emit(
      t,
      o,
      s,
      a,
      n,
      i,
      l,
      r * 0.5,
      r * 1.6,
      bn,
      [bn[0] * 0.8, bn[1] * 0.8, bn[2] * 0.8],
      c,
      2.6,
      -0.3,
    ),
  x3 = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Gu = Jc.map((e) => x3(e, 0.35)),
  gf = (e) => Gu[e] || Gu[3],
  Hf = (e) => Math.max(0, F0.indexOf(e.el));
function wl(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const Wf = (e, t, o, s, a) => e.fx.flash(t, new Ae(o[0] / 3, o[1] / 3, o[2] / 3), s, a, 3);
function Jh(e, t, o) {
  var a, n;
  const s = (n = (a = e.fx.camera) == null ? void 0 : a.matrixWorld) == null ? void 0 : n.elements;
  return s ? (t * s[0] + o * s[2] < 0 ? -1 : 1) : t >= 0 ? 1 : -1;
}
function mc(e, t, o) {
  const s = Math.cos(o),
    a = Math.sin(o);
  return [e * s - t * a, t * s + e * a];
}
const Ku = new Map(),
  jf = (e) => {
    let t = Ku.get(e.id);
    return (t || ((t = { p2At: -9, horde: null }), Ku.set(e.id, t)), t);
  },
  pa = { size: 3.6, speed: 16, foot: 0.66, after: 0.45 };
function m3(e, t, o) {
  const { fx: s } = e,
    a = Wa(t.el);
  gf(t.el);
  const n = t.t,
    i = ja(e),
    l = i === 'low',
    r = i === 'mid',
    c = (t.nm || t.of) === 'ironHorde',
    d = !!t.again,
    p = Math.hypot(t.dx, t.dz) || 1,
    f = t.dx / p,
    u = t.dz / p,
    h = -u,
    x = f,
    m = t.x - f * t.back,
    v = t.z - u * t.back,
    y = t.n,
    B = new Set(t.skip || []),
    L = l ? 2 : r ? 3 : 4,
    b = Jh(e, f, u) * (c ? 2 : 1),
    A = [];
  for (let E = 0; E < y; E++) {
    const k = (E - (y - 1) / 2) * t.sp,
      S = B.has(E),
      q = S
        ? []
        : Array.from({ length: L }, () => ({
            off: n0(-0.25, 0.25) * t.w,
            j: n0(-0.7, 0.7),
            g: Math.random(),
          }));
    A.push({
      x: m + h * k,
      z: v + x * k,
      wait: (t.flip ? y - 1 - E : E) * t.gap,
      gap: S,
      riders: q,
      seed: Math.random() * 40,
      hit: !1,
    });
  }
  const w = n + (y - 1) * t.gap,
    C = A.filter((E) => !E.gap),
    M = kt(o) ? jf(o) : null;
  let R = null,
    $ = [],
    U = 0;
  if (c && M) {
    if (!d) M.horde = { at: s.time, dx: f, dz: u, w: t.w, len: t.len, lanes: A, end: w, second: -1 };
    else if (M.horde && s.time - M.horde.at < 4) {
      ((R = M.horde), (R.second = s.time), (U = R.at + R.end - s.time));
      const E = f * R.dz - R.dx * u;
      if (Math.abs(E) > 0.2) {
        for (const k of R.lanes)
          if (k.gap) {
            for (const S of A)
              if (S.gap) {
                const q = S.x - k.x,
                  F = S.z - k.z,
                  O = (f * F - q * u) / E,
                  _ = (R.dx * F - R.dz * q) / E;
                if (O < 0 || O > R.len || _ < 0 || _ > t.len) continue;
                $.push({ x: k.x + R.dx * O, z: k.z + R.dz * O, seed: Math.random() * 10 });
              }
          }
      }
    }
  }
  kt(o) && o.model.play(d ? 'attack' : 'castUp', d ? 0.6 : n + 0.2);
  const z = { x: t.x + f * (t.len / 2 - t.back), y: 0, z: t.z + u * (t.len / 2 - t.back) };
  (Vt(e, z, 26, () => {
    var E, k, S, q;
    d ? (q = (S = e.audio).whoosh) == null || q.call(S, 0.7) : (k = (E = e.audio).horn) == null || k.call(E);
  }),
    e.after(Math.max(0, n - 0.45), () => {
      kt(o) &&
        !e.over &&
        Vt(e, z, 26, () => {
          var E, k, S, q;
          ((k = (E = e.audio).boarCharge) == null || k.call(E, c ? 1 : 0.85),
            c && ((q = (S = e.audio).clank) == null || q.call(S, 0.4)));
        });
    }));
  const T = pa.foot * pa.size * 0.5;
  let D = 0,
    P = 0;
  Qn(e, o, w + 1.5, (E, k, S, q) => {
    var _;
    const F = Math.min(1, E / 0.1) * k;
    let O = (1 - z0(0.1, 0.5, E - w)) * F;
    (c &&
      !d &&
      ((_ = M == null ? void 0 : M.horde) == null ? void 0 : _.lanes) === A &&
      M.horde.second > 0 &&
      (O *= 1 - 0.7 * z0(0, 0.25, s.time - M.horde.second)),
      R && (O *= 0.3 + 0.7 * z0(U, U + 0.3, E)));
    for (const N of A) N.gap && Co(2, N.x, N.z, f, u, t.len, t.w, 0, 0, a, 0, -1, O, N.seed);
    for (const N of $) {
      const I = Math.min(1, E / 0.2) * (1 - z0(0.1, 0.5, E - w)) * k;
      Co(3, N.x, N.z, R.dx, R.dz, R.w / 2 - 0.25, t.w / 2 - 0.25, 0, 0, Vh, 0, -1, I, N.seed);
    }
    for (const N of C) {
      const I = n + N.wait,
        g = E - I,
        H = Math.min(1, E / I);
      if (
        (Co(0, N.x, N.z, f, u, t.len, t.w, c ? 1 : 0, 0, a, H, g, F * (1 - z0(0.7, 1.4, g)), N.seed),
        g > -0.24 && g < pa.after)
      ) {
        const j = z0(-0.24, -0.12, g) * (1 - z0(0.22, pa.after, g)) * k;
        for (let G = 0; G < N.riders.length; G++) {
          const V = N.riders[G];
          V.g = (V.g + S * 3.4) % 1;
          const X = (t.len * (G + 0.5)) / N.riders.length + V.j + pa.speed * g,
            Q = j * z0(-1.2, 0.6, X) * (1 - z0(t.len - 1.5, t.len + 0.6, X));
          Ls(
            0,
            N.x + f * X + h * V.off,
            T,
            N.z + u * X + x * V.off,
            0,
            1,
            0,
            pa.size,
            pa.size,
            a,
            Q,
            V.g,
            G * 7 + N.seed,
            b,
          );
        }
      }
      if (g >= 0 && !N.hit) {
        if (((N.hit = !0), q)) continue;
        const j = l ? 3 : 7;
        for (let G = 0; G < j; G++) {
          const V = n0(0.5, t.len),
            X = n0(-0.4, 0.4) * t.w;
          Hi(
            s,
            N.x + f * V + h * X,
            0.25,
            N.z + u * V + x * X,
            f * n0(3, 8),
            n0(1.5, 4),
            u * n0(3, 8),
            n0(0.35, 0.6),
            n0(0.12, 0.2),
            Vo,
            a,
            1,
            1.4,
            8,
            1,
          );
        }
        if (!l)
          for (let G = 0; G < (r ? 2 : 4); G++) {
            const V = n0(1, t.len - 1);
            Ys(
              s,
              N.x + f * V + h * n0(-0.5, 0.5),
              0.3,
              N.z + u * V + x * n0(-0.5, 0.5),
              f * n0(2, 4) + h * n0(-1, 1),
              n0(0.4, 1),
              u * n0(2, 4) + x * n0(-1, 1),
              n0(0.7, 1.1),
              1.8,
              0.4,
            );
          }
        P++ === 0
          ? (wl(e, z, t.len * 0.6, c ? 0.5 : 0.4, 0.12),
            Vt(e, z, 26, () => {
              var G, V, X, Q;
              ((V = (G = e.audio).quake) == null || V.call(G, c ? 0.45 : 0.3),
                (Q = (X = e.audio).boom) == null || Q.call(X, 0.35));
            }))
          : P === C.length &&
            t.gap > 0 &&
            Vt(e, z, 24, () => {
              var G, V;
              return (V = (G = e.audio).whoosh) == null ? void 0 : V.call(G, 0.8);
            });
      }
    }
    if (q || E > w || l) return !0;
    for (D += S * (r ? 6 : 12) * Math.min(1, E / 0.3); D >= 1;) {
      D -= 1;
      const N = C[(Math.random() * C.length) | 0];
      if (!N || E > n + N.wait) continue;
      const I = n0(-0.5, 1.5);
      Ys(
        s,
        N.x + f * I + h * n0(-0.6, 0.6) * t.w,
        0.25,
        N.z + u * I + x * n0(-0.6, 0.6) * t.w,
        f * n0(0.5, 2),
        n0(0.3, 0.8),
        u * n0(0.5, 2),
        n0(0.6, 1),
        1.4,
        0.3,
      );
    }
    return !0;
  });
}
const de = { throw: 0.24, back: 0.4, release: 0.3, wid: 0.3 };
function v3(e, t, o) {
  const { fx: s } = e,
    a = e.player,
    n = Wa(t.el),
    i = t.t,
    l = ja(e) === 'low',
    r = Math.hypot(t.dx, t.dz) || 1,
    c = t.dx / r,
    d = t.dz / r,
    p = Math.random() * 30,
    f = l ? 8 : 12,
    u = l ? 4 : 7,
    h = { x: t.x, y: 0, z: t.z },
    x = t.x + c * t.drag,
    m = t.z + d * t.drag,
    v = t.x + c * (t.len - t.w * 0.5),
    y = t.z + d * (t.len - t.w * 0.5),
    B = new W(t.x, 3.6, t.z),
    L = xs(0, 0, 0),
    b = xs(0, 0, 0),
    A = xs(0, 0, 0),
    w = [1, 0, 0],
    C = [0, 0, 1];
  (kt(o) && o.model.play('cast', Math.max(0.1, i - de.throw)),
    Vt(e, h, 22, () => {
      var T, D;
      return (D = (T = e.audio).whoosh) == null ? void 0 : D.call(T, 0.4);
    }),
    e.after(Math.max(0, i - de.throw), () => {
      !kt(o) ||
        e.over ||
        (o.model.play('attack', 0.5),
        Vt(e, h, 24, () => {
          var T, D;
          return (D = (T = e.audio).whoosh) == null ? void 0 : D.call(T, 0.9);
        }));
    }));
  const M = (a == null ? void 0 : a.leap) || null;
  let R = -1,
    $ = !1,
    U = 0,
    z = 0;
  Qn(e, o, i + 0.3 + t.hold + 1, (T, D, P, E) => {
    const k = T - i,
      S = Math.min(1, T / i);
    (kt(o) && Ff(o, 'handL', B, 3.6, 0.3),
      R < 0 &&
        k >= 0 &&
        k < 0.25 &&
        a &&
        a.leap &&
        a.leap !== M &&
        Math.abs(a.leap.dur - 0.3) < 0.01 &&
        Math.hypot(a.leap.x1 - x, a.leap.z1 - m) < 1.6 &&
        ((R = T),
        E ||
          (Vt(e, h, 24, () => {
            var N, I, g, H;
            ((I = (N = e.audio).hit) == null || I.call(N),
              (H = (g = e.audio).whoosh) == null || H.call(g, 0.6));
          }),
          s.burst(If(a.pos.x, 0, a.pos.z), {
            n: l ? 4 : 10,
            speed: 5,
            up: 3,
            life: 0.4,
            size: 0.2,
            y: 1,
            c0: Vo,
            c1: n,
            grav: 6,
          }))));
    const q = Math.min(1, T / 0.1) * (1 - z0(0.4, 0.9, k)) * D,
      F = _f((T - (i - de.throw)) / de.throw),
      O = F * F * (3 - 2 * F);
    let _ = k >= 0 ? t.len : O > 0 ? t.drag + (t.len - t.drag) * O * 0.9 : 0;
    if ((Co(5, t.x, t.z, c, d, t.len, t.w, t.drag, _, n, S, k, q, p), k < 0 && F <= 0)) {
      z += P * (7 + 9 * S);
      const N = z0(0, 0.15, T) * D,
        I = 1 + 0.25 * S,
        g = B.x - c * 0.2,
        H = B.y + 1.25,
        j = B.z - d * 0.2,
        G = 0.35,
        V = [0, Math.sin(G), Math.cos(G)];
      tr(g, H, j, I, w, V, z, f, de.wid, n, N, 0.1 + 0.3 * S);
      const X = g + Math.cos(z) * I,
        Q = H + Math.sin(z) * I * V[1],
        e0 = j + Math.sin(z) * I * V[2];
      (Nf(2, B.x, B.y, B.z, X, Q, e0, de.wid, n, N, 0, 0, 0.1),
        !E &&
          (U += P * (2.5 + 4 * S)) >= 1 &&
          ((U = 0),
          Vt(e, h, 18, () => {
            var o0, s0;
            return (s0 = (o0 = e.audio).whoosh) == null ? void 0 : s0.call(o0, 0.2 + 0.2 * S);
          })));
    } else if (k < 0) {
      const N = B.x,
        I = B.y + 1.25,
        g = B.z,
        H = N + (v - N) * O,
        j = g + (y - g) * O,
        G = I + (0.15 - I) * O + Math.sin(O * Kh) * 2.2,
        V = 1.1 + (t.w * 0.5 - 1.1) * O;
      z += P * 12;
      const X = 0.35 * (1 - O),
        Q = [0, Math.sin(X), Math.cos(X)];
      (tr(H, G, j, V, w, Q, z, f, de.wid, n, D, 0.4),
        (L.x = B.x),
        (L.y = B.y),
        (L.z = B.z),
        (A.x = H - c * V),
        (A.y = G),
        (A.z = j - d * V),
        (b.x = (L.x + A.x) * 0.5),
        (b.y = Math.max(L.y, A.y) + 1 * (1 - O)),
        (b.z = (L.z + A.z) * 0.5),
        xc(L, b, A, de.wid, n, D, 0, 0.3, u));
    } else if (R >= 0) {
      const N = T - R,
        I = 0.3 + t.hold,
        H = N > 0.35 && Math.hypot(a.pos.x - x, a.pos.z - m) > 1.6 ? 1 : z0(I, I + de.release, N),
        j = (1 - H) * D,
        G = 0.55 + 0.6 * (1 - z0(0, 0.12, N)) + 0.8 * H,
        V = a.pos.x,
        X = 0.95 - 0.7 * H,
        Q = a.pos.z;
      (tr(V, X, Q, G, w, C, 0, f, de.wid, n, j, 1), (L.x = B.x), (L.y = B.y), (L.z = B.z));
      const e0 = V - B.x,
        o0 = Q - B.z,
        s0 = Math.hypot(e0, o0) || 1;
      if (
        ((A.x = V - (e0 / s0) * G),
        (A.y = X),
        (A.z = Q - (o0 / s0) * G),
        (b.x = (L.x + A.x) * 0.5),
        (b.y = (L.y + A.y) * 0.5 - 0.1 - 0.8 * H),
        (b.z = (L.z + A.z) * 0.5),
        xc(L, b, A, de.wid, n, j, 0, 1, Math.max(2, u >> 1)),
        N < 0.3 &&
          !E &&
          !l &&
          Math.random() < P * 30 &&
          Ys(s, a.pos.x, 0.2, a.pos.z, -c * 1.5, n0(0.3, 0.7), -d * 1.5, n0(0.4, 0.7), 1.2, 0.35),
        H >= 1 || a.dead)
      )
        return k < 1;
    } else {
      const N = z0(0.05, 0.05 + de.back, k),
        I = (1 - z0(de.back - 0.1, de.back + 0.1, k)) * D,
        g = v + (t.x + c * 2 - v) * N,
        H = y + (t.z + d * 2 - y) * N,
        j = t.w * 0.5 * (1 - 0.5 * N);
      (tr(g, 0.15, H, j, w, C, 0, f, de.wid, n, I, k < 0.12 ? 1 : 0.2),
        (L.x = B.x),
        (L.y = B.y),
        (L.z = B.z),
        (A.x = g - c * j),
        (A.y = 0.15),
        (A.z = H - d * j),
        (b.x = (L.x + A.x) * 0.5),
        (b.y = 0.1),
        (b.z = (L.z + A.z) * 0.5),
        xc(L, b, A, de.wid, n, I, 0, k < 0.12 ? 1 : 0.2, u));
    }
    if (k >= 0 && !$) {
      if ((($ = !0), E)) return !0;
      (Vt(e, h, 24, () => {
        var I, g, H, j;
        ((g = (I = e.audio).slash) == null || g.call(I, 0.5),
          (j = (H = e.audio).stab) == null || j.call(H, 0.4));
      }),
        wl(e, h, t.len, 0.25));
      const N = l ? 6 : 14;
      for (let I = 0; I < N; I++) {
        const g = n0(t.drag, t.len);
        Hi(
          s,
          t.x + c * g,
          0.15,
          t.z + d * g,
          n0(-1, 1),
          n0(1.5, 3.5),
          n0(-1, 1),
          n0(0.3, 0.55),
          n0(0.1, 0.17),
          Vo,
          n,
          1,
          1.2,
          6,
          1,
        );
      }
      if (!l)
        for (let I = 0; I < 4; I++) {
          const g = n0(t.drag + 1, t.len - 1);
          Ys(
            s,
            t.x + c * g,
            0.25,
            t.z + d * g,
            n0(-0.8, 0.8),
            n0(0.3, 0.8),
            n0(-0.8, 0.8),
            n0(0.5, 0.8),
            1.3,
            0.3,
          );
        }
    }
    return !0;
  });
}
const rt = { fly: 0.42, stuck: 0.45, out: 0.35, len: 2.6, wid: 0.75, up: 0.35 };
function w3(e, t, o) {
  const s = t.marks;
  if (!s || !s.length) return;
  const { fx: a } = e,
    n = Wa(t.el),
    i = gf(t.el),
    l = t.r,
    r = t.dur,
    c = t.lock,
    d = r + c,
    p = ja(e),
    f = p === 'low',
    u = f ? 3 : p === 'mid' ? 5 : 8,
    h = { x: t.x, y: 0, z: t.z },
    x = s.map((A) => ({ m: A, seed: Math.random() * 40, dx: 0, dz: 1, arrows: null, hit: !1, off: !1 })),
    m = Array.from({ length: f ? 3 : 6 }, () => ({
      s: n0(-3, 3),
      b: n0(1.5, 3.5),
      j: n0(0, 0.12),
      seed: Math.random() * 40,
    }));
  (kt(o) && o.model.play('castUp', 0.8),
    Vt(e, h, 24, () => {
      var A, w;
      (w = (A = e.audio).horn) == null || w.call(A);
    }));
  let v = !1,
    y = 0;
  const B = new W(t.x, 0, t.z);
  let L = 0,
    b = 1;
  Qn(e, o, d + rt.stuck + rt.out + 0.2, (A, w, C, M) => {
    const R = A - d,
      $ = A - r,
      U = Math.min(1, A / r);
    if ((kt(o) && B.set(o.pos.x, 0, o.pos.z), $ >= 0 && !v)) {
      v = !0;
      const z = (kt(o) && o.rotY) || 0;
      if (((L = Math.sin(z)), (b = Math.cos(z)), !M)) {
        (kt(o) && o.model.play('castUp', 0.6),
          Vt(e, h, 26, () => {
            var T, D, P, E;
            ((D = (T = e.audio).arrow) == null || D.call(T),
              (E = (P = e.audio).whoosh) == null || E.call(P, 0.8));
          }));
        for (const T of x)
          T.m.own &&
            !T.off &&
            Vt(e, T.m, 30, () => {
              var D, P;
              return (P = (D = e.audio).swordRing) == null ? void 0 : P.call(D, 0.25);
            });
      }
    }
    for (const z of x) {
      const T = z.m;
      if (z.off) continue;
      if (T.gone && R < -0.05) {
        z.off = !0;
        continue;
      }
      if (!v || !z.arrows) {
        let P = T.x - B.x,
          E = T.z - B.z,
          k = Math.hypot(P, E);
        (k < 1.5 && ((P = L), (E = b), (k = 1)),
          (z.dx = P / k),
          (z.dz = E / k),
          v &&
            (z.arrows = Array.from({ length: u }, (S, q) => {
              const F = n0(0, Ms),
                O = Math.sqrt((q + Math.random()) / u) * l * 0.82;
              return {
                x: T.x + Math.cos(F) * O,
                z: T.z + Math.sin(F) * O,
                j: n0(0, 0.05),
                tilt: n0(-0.12, 0.12),
                seed: Math.random() * 40,
              };
            })));
      }
      const D = Math.min(1, A / 0.15) * (1 - z0(0.45, 1, R)) * w * (T.own ? 1 : 0.8);
      if ((Co(1, T.x, T.z, z.dx, z.dz, l, $, T.own ? 1 : 0, c, n, U, R, D, z.seed), z.arrows))
        for (const P of z.arrows) {
          const E = d + P.j,
            k = A - (E - rt.fly);
          if (!(k < 0))
            if (k < rt.fly) {
              const S = k / rt.fly,
                q = 1 - S,
                F = 5 * q,
                O = 13 * (0.6 * q + 0.4 * q * q),
                _ = z.dx * 5,
                N = -13 * (0.6 + 0.8 * q),
                I = z.dz * 5,
                g = Math.hypot(_, N, I),
                H = P.x - z.dx * F,
                j = P.z - z.dz * F;
              pc(
                5,
                H - (_ / g) * rt.len,
                O - (N / g) * rt.len,
                j - (I / g) * rt.len,
                _,
                N,
                I,
                rt.len,
                rt.wid,
                n,
                Math.min(1, S * 5) * w,
                0,
                P.seed,
                f ? 0 : 1,
              );
            } else {
              const S = k - rt.fly,
                q = (1 - z0(rt.stuck, rt.stuck + rt.out, S)) * w;
              if (q <= 0) continue;
              const F = Math.exp(-S * 9) * 0.25 * Math.sin(S * 50),
                O = z.dx * (0.55 + F) + P.tilt * z.dz,
                _ = z.dz * (0.55 + F) - P.tilt * z.dx,
                N = -1,
                I = Math.hypot(O, N, _),
                g = rt.len * 0.3;
              pc(
                5,
                P.x - (O / I) * (rt.len - g),
                -(N / I) * (rt.len - g),
                P.z - (_ / I) * (rt.len - g),
                O,
                N,
                _,
                rt.len,
                rt.wid,
                n,
                q,
                0,
                P.seed,
                0,
              );
            }
        }
      if (R >= 0 && !z.hit) {
        if (((z.hit = !0), M)) continue;
        const P = If(T.x, 0, T.z);
        if (
          (a.burst(P, { n: f ? 5 : 10, speed: 6, up: 4, life: 0.45, size: 0.22, y: 0.3, c0: Vo, c1: n }), !f)
        )
          for (let E = 0; E < 4; E++)
            Ys(
              a,
              T.x + n0(-l, l) * 0.6,
              0.25,
              T.z + n0(-l, l) * 0.6,
              n0(-1, 1),
              n0(0.3, 0.9),
              n0(-1, 1),
              n0(0.5, 0.9),
              1.5,
              0.35,
            );
        (e.near(P, l + 1.5) ? a.addShake(0.3) : e.near(P, 12) && a.addShake(0.08),
          y++ % 3 === 0 &&
            Vt(e, P, 18, () => {
              var E, k, S, q;
              ((k = (E = e.audio).stab) == null || k.call(E, 0.6),
                (q = (S = e.audio).arrow) == null || q.call(S));
            }));
      }
    }
    if (v && $ < rt.up + 0.15)
      for (const z of m) {
        const T = _f(($ - z.j) / rt.up);
        if (T <= 0 || T >= 1) continue;
        const D = B.x - L * z.b + b * z.s,
          P = B.z - b * z.b - L * z.s,
          E = 1.5 + 16 * T;
        pc(
          5,
          D + L * 2 * T,
          E,
          P + b * 2 * T,
          L * 0.25,
          1,
          b * 0.25,
          rt.len,
          rt.wid,
          n,
          (1 - z0(0.6, 1, T)) * w,
          0,
          z.seed,
          f ? 0 : 1,
        );
      }
    if (M || R > 0 || f) return !0;
    if (v && Math.random() < C * 12)
      for (const z of x) {
        if (z.off) continue;
        const T = n0(0, Ms),
          D = Math.sqrt(Math.random()) * l;
        Hi(
          a,
          z.m.x + Math.cos(T) * D,
          0.12,
          z.m.z + Math.sin(T) * D,
          0,
          n0(1, 2.2),
          0,
          n0(0.4, 0.7),
          n0(0.1, 0.15),
          n,
          i,
          1,
          0.6,
          -0.3,
        );
      }
    return !0;
  });
}
function y3(e, t, o) {
  const { fx: s } = e,
    a = Wa(t.el),
    n = t.t,
    i = !!t.again,
    l = ja(e) === 'low',
    r = { x: t.x, y: 0, z: t.z },
    c = Math.random() * 30,
    d = Math.hypot(t.dx, t.dz) || 1,
    p = t.dx / d,
    f = t.dz / d,
    u = Jh(e, p, f),
    h = (kt(o) && o.grown) || 1;
  (kt(o) && !i && o.model.play('castUp', n + 0.3),
    Vt(e, r, 24, () => {
      var L, b;
      (b = (L = e.audio).wolf) == null || b.call(L);
    }),
    e.after(Math.max(0, n - 0.3), () => {
      kt(o) &&
        Vt(e, r, 26, () => {
          var L, b;
          return (b = (L = e.audio).howl) == null ? void 0 : b.call(L);
        });
    }));
  const x = new W(t.x, 4.2, t.z),
    m = (i ? 4.8 : 6.2) * h,
    v = l ? 3 : 5;
  let y = !1,
    B = 0;
  Qn(e, o, n + 1.3, (L, b, A, w) => {
    const C = L - n,
      M = Math.min(1, L / n),
      R = Math.min(1, L / 0.1) * (1 - z0(0.6, 1.3, C)) * b;
    (Co(4, t.x, t.z, p, f, t.a, t.r, 0, 0, a, M, C, R, c),
      kt(o) && (i ? (On(o, x), (x.y += 0.6 * h)) : (Ff(o, 'head', x, 3.9, 0.2), (x.y += 2.6 * h))));
    const $ = z0(n - 0.22, n + 0.05, L),
      U = C < 0 ? 0.12 + 0.1 * Math.sin(L * 7) * (1 - $) + 0.88 * $ : 1 - z0(0.35, 0.8, C) * 0.4,
      z = (i ? 0.4 : 1.2) * h - 0.6 * z0(0, n - 0.25, L) * (1 - $) + 1.4 * $ * h,
      T = x.x + p * z,
      D = x.y - 0.5 * $,
      P = x.z + f * z,
      E = z0(0, 0.3, L) * (C < 0 ? 1 : 1 - z0(0.4, 0.9, C)) * b;
    Ls(4, T, D, P, 0, 1, 0, m, m, a, E, U, c, u);
    const k = T + p * m * 0.2,
      S = D + m * 0.18,
      q = P + f * m * 0.2;
    if (C < 0) {
      if ((ef(k, S, q, 0.5 + 1.3 * M * M, a, (0.25 + 0.4 * M) * b, M * 0.6), w)) return !0;
      for (B += A * (l ? 10 : 24); B >= 1;) {
        B -= 1;
        const F = n0(0, Ms),
          O = n0(-0.5, 0.9),
          _ = n0(1.6, 2.8),
          N = Math.cos(F) * Math.cos(O) * _,
          I = Math.sin(O) * _,
          g = Math.sin(F) * Math.cos(O) * _;
        Hi(s, k + N, S + I, q + g, -N * 3, -I * 3, -g * 3, 0.3, n0(0.12, 0.2), tf, a, 1, 0.5);
      }
    } else {
      const F = Math.min(1, C / 0.12),
        O = (1 - z0(0.12, 0.55, C)) * b;
      if (O > 0) {
        for (let _ = 0; _ < v; _++) {
          const N = (_ / (v - 1) - 0.5) * 2 * t.a * 0.8 + Math.sin(C * 20 + _) * 0.03,
            [I, g] = mc(p, f, N),
            H = t.r * (_ % 2 ? 0.9 : 1) * F;
          of(k, S, q, t.x + I * H, 0.35, t.z + g * H, _ === v >> 1 ? 1.8 : 1.2, a, O * 0.8, c + _, 0.25);
        }
        ef(k, S, q, 3.2, a, O, 1);
      }
      if (!y && !w) {
        ((y = !0),
          Wf(e, r, a, 8, 0.4),
          wl(e, r, t.r + 2, 0.45, 0.12),
          Vt(e, r, 24, () => {
            var N, I, g, H;
            ((I = (N = e.audio).boom) == null || I.call(N, 0.45),
              (H = (g = e.audio).whoosh) == null || H.call(g, 1.2));
          }));
        const _ = l ? 14 : 34;
        for (let N = 0; N < _; N++) {
          const I = n0(-t.a, t.a),
            g = n0(1, t.r),
            H = n0(4, 11),
            [j, G] = mc(p, f, I);
          Hi(
            s,
            t.x + j * g,
            n0(0.2, 1.2),
            t.z + G * g,
            j * H,
            n0(0.5, 2.5),
            G * H,
            n0(0.35, 0.7),
            n0(0.14, 0.24),
            Vo,
            N % 2 ? a : tf,
            1,
            2,
            2,
          );
        }
        if (!l)
          for (let N = 0; N < 8; N++) {
            const I = n0(-t.a, t.a) * 0.8,
              g = n0(3, t.r - 1),
              [H, j] = mc(p, f, I);
            Ys(s, t.x + H * g, 0.3, t.z + j * g, H * 4, n0(0.3, 0.8), j * 4, n0(0.5, 0.9), 1.8, 0.35);
          }
      }
    }
    return !0;
  });
}
function b3(e, t, o) {
  if (!kt(o)) return;
  if ((t.n || 1) >= 2) {
    ((jf(o).p2At = e.fx.time), tp(e, o, !0));
    return;
  }
  const { fx: s } = e,
    a = ja(e) === 'low',
    n = Math.random() * 30,
    i = Wa(Hf(o)),
    l = o.pos.x,
    r = o.pos.z,
    c = o.rotY || 0;
  (o.model.play('castUp', 1),
    Vt(e, o.pos, 28, () => {
      var h, x, m, v;
      ((x = (h = e.audio).horn) == null || x.call(h), (v = (m = e.audio).bullRoar) == null || v.call(m, 0.5));
    }),
    wl(e, o.pos, 18, 0.4),
    Wf(e, o.pos, i, 8, 0.5));
  const d = On(o, new W());
  if (
    (s.burst(d, { n: a ? 12 : 24, speed: 8, up: 3, life: 0.7, size: 0.26, y: 0, c0: Vo, c1: i, grav: 6 }), !a)
  )
    for (let h = 0; h < 14; h++) {
      const x = (h / 14) * Ms;
      Ys(
        s,
        l + Math.cos(x) * 1.8,
        0.3,
        r + Math.sin(x) * 1.8,
        Math.cos(x) * 7,
        n0(0.4, 1.2),
        Math.sin(x) * 7,
        n0(0.6, 1),
        2.2,
        0.45,
      );
    }
  const p = xs(0, 0, 0),
    f = xs(0, 0, 0),
    u = xs(0, 0, 0);
  Qn(e, o, 1.3, (h, x) => {
    kt(o) && On(o, d);
    const m = Math.exp(-h * 2.4),
      v = 0.6 + 6 * z0(0, 0.22, h) * m,
      y = (1 - z0(0.8, 1.3, h)) * x;
    for (let B = 0; B < 9; B++) {
      const L = c + (B * Ms) / 9 + h * 1.2,
        b = Math.cos(L),
        A = Math.sin(L);
      ((p.x = d.x),
        (p.y = d.y),
        (p.z = d.z),
        (u.x = d.x + b * v),
        (u.y = d.y - 2.5 + 2.4 * m),
        (u.z = d.z + A * v),
        (f.x = (p.x + u.x) * 0.5),
        (f.y = (p.y + u.y) * 0.5 + 0.8 * m),
        (f.z = (p.z + u.z) * 0.5),
        Xh(p, f, u, 0.55, i, y, n + B * 3, 0.4 + m, a ? 1 : 3));
    }
    return (
      ef(d.x, d.y, d.z, 5 * m + 0.8, i, 0.7 * x, 0.7),
      Co(7, l, r, 1, 0, 1 + h * 16, 0.14, 0, 0, i, 1, -1, (1 - z0(0, 0.6, h)) * x, 0),
      Co(
        6,
        l,
        r,
        Math.sin(c),
        Math.cos(c),
        5.2,
        0,
        0,
        0,
        i,
        z0(0, 0.35, h),
        -1,
        (1 - z0(0.7, 1.3, h)) * x,
        n,
      ),
      !0
    );
  });
}
function tp(e, t, o) {
  var w, C;
  const { fx: s } = e,
    a = ja(e) === 'low',
    n = Math.random() * 30,
    i = Wa(Hf(t)),
    l = t.pos.x,
    r = t.pos.z,
    c = t.rotY || 0;
  (t.model.play('castUp', 1.4),
    Vt(e, t.pos, 34, () => {
      var M, R, $, U, z, T;
      (o ? (R = (M = e.audio).bossHorn) == null || R.call(M) : (U = ($ = e.audio).horn) == null || U.call($),
        (T = (z = e.audio).bullRoar) == null || T.call(z, 0.6));
    }),
    e.after(0.35, () => {
      kt(t) &&
        Vt(e, t.pos, 34, () => {
          var M, R;
          return (R = (M = e.audio).howl) == null ? void 0 : R.call(M);
        });
    }),
    wl(e, t.pos, 24, o ? 0.9 : 0.6, 0.3),
    Wf(e, t.pos, i, 12, 0.7));
  const d = On(t, new W());
  s.burst(d, { n: a ? 14 : 34, speed: 10, up: 6, life: 0.9, size: 0.3, y: 0, c0: Vo, c1: i, grav: 6 });
  const p = a ? 8 : o ? 26 : 16;
  for (let M = 0; M < p; M++) {
    const R = (M / p) * Ms + n0(-0.1, 0.1);
    Ys(
      s,
      l + Math.cos(R) * 2,
      0.3,
      r + Math.sin(R) * 2,
      Math.cos(R) * n0(8, 12),
      n0(0.5, 1.5),
      Math.sin(R) * n0(8, 12),
      n0(0.8, 1.3),
      2.6,
      0.5,
    );
  }
  const f = o ? 9 : 0,
    u = 10.5,
    h = [];
  for (let M = 0; M < f; M++) {
    const R = c + ((M + 0.5) * Ms) / f;
    h.push({
      x: l + Math.sin(R) * u,
      z: r + Math.cos(R) * u,
      c: Math.sin(R),
      s: Math.cos(R),
      d: 0.15 + 0.05 * M,
      seed: n0(0, 40),
      up: !1,
    });
  }
  const x = (C = (w = e.fx.camera) == null ? void 0 : w.matrixWorld) == null ? void 0 : C.elements,
    m = (x && Math.hypot(x[0], x[2])) || 1,
    v = x ? x[0] / m : 1,
    y = x ? x[2] / m : 0,
    B = xs(0, 0, 0),
    L = xs(0, 0, 0),
    b = xs(0, 0, 0),
    A = o ? 2.6 : 1.8;
  Qn(e, t, A, (M, R, $, U) => {
    const z = t.grown || 1;
    kt(t) && On(t, d);
    const T = (1 - z0(0.4, 1.2, M)) * R;
    of(d.x, d.y - 1, d.z, d.x, d.y + 18 * z0(0, 0.15, M), d.z, o ? 3.2 : 2.4, i, T, n, 0.4);
    const D = z0(0.05, 0.45, M) * (1 - z0(A - 0.7, A, M)) * R,
      P = z0(0.3, 0.6, M) * (1 - 0.3 * z0(1.6, 2.2, M)),
      E = (o ? 7.2 : 6) * z;
    if (
      (kt(t) &&
        Ls(
          4,
          t.pos.x + v * 3.4 * z,
          3.8 * z + 0.6 * z0(0, 0.6, M),
          t.pos.z + y * 3.4 * z,
          0,
          1,
          0,
          E,
          E,
          i,
          D,
          P,
          n,
          1,
        ),
      o)
    ) {
      Co(
        6,
        l,
        r,
        Math.sin(c),
        Math.cos(c),
        u + 0.2,
        0,
        1,
        0,
        i,
        z0(0.1, 0.9, M),
        -1,
        (1 - z0(A - 0.6, A, M)) * R,
        n,
      );
      for (const k of h) {
        const S = z0(k.d, k.d + 0.35, M),
          q = S * (1 - z0(A - 0.6, A, M)) * R;
        if (q <= 0) continue;
        const F = 5.2 * S;
        (of(k.x, 0, k.z, k.x, F, k.z, 0.45, i, q * 0.9, k.seed, 0.05), (B.x = k.x), (B.y = F), (B.z = k.z));
        const O = Math.sin(M * 4 + k.seed) * 0.4;
        ((b.x = k.x + k.c * (1.2 + O)),
          (b.y = F - 2.4),
          (b.z = k.z + k.s * (1.2 + O)),
          (L.x = (B.x + b.x) * 0.5 + k.c * 0.5),
          (L.y = F - 0.6),
          (L.z = (B.z + b.z) * 0.5 + k.s * 0.5),
          Xh(B, L, b, 0.5, i, q, k.seed, 0.6, a ? 1 : 3),
          !k.up &&
            S > 0.5 &&
            !U &&
            ((k.up = !0),
            s.burst(If(k.x, 0, k.z), {
              n: a ? 3 : 8,
              speed: 4,
              up: 4,
              life: 0.5,
              size: 0.2,
              y: 0.2,
              c0: Vo,
              c1: i,
              grav: 6,
            })));
      }
    }
    return (
      Co(7, l, r, 1, 0, 1 + M * 20, 0.2, 0, 0, i, 1, -1, (1 - z0(0, 0.7, M)) * R, 0),
      o &&
        M > 0.6 &&
        Co(7, l, r, 1, 0, u + (M - 0.6) * 14, 0.16, 0, 0, Vo, 1, -1, (1 - z0(0.6, 1.2, M)) * R, 0),
      !0
    );
  });
}
function M3(e, t) {
  kt(t) &&
    e.after(0.08, () => {
      !kt(t) || e.fx.time - jf(t).p2At < 1.5 || tp(e, t, !1);
    });
}
let er = 0,
  Vu = 0,
  or = 0;
function z3(e, t, o) {
  if (!kt(t) || !e.near(t.pos, 26)) return;
  const s = (t.flags & fe.ENRAGED) !== 0,
    a = e.fx,
    n = a.budget < 0.5;
  if (t.flags & fe.MOVING && (Vu += o * (n ? 4 : 9)) >= 1) {
    Vu = 0;
    const c = t.rotY || 0,
      d = t.grown || 1,
      p = n0(-0.6, 0.6) * d,
      f = n0(-1.4, 1.2) * d;
    a.smoke.emit(
      t.pos.x + Math.sin(c) * f + Math.cos(c) * p,
      0.2,
      t.pos.z + Math.cos(c) * f - Math.sin(c) * p,
      -Math.sin(c) * 1.5,
      n0(0.3, 0.8),
      -Math.cos(c) * 1.5,
      n0(0.5, 0.8),
      0.6,
      1.8,
      bn,
      bn,
      0.3,
      2.6,
      -0.3,
    );
  }
  const i = Hf(t),
    l = Wa(i),
    r = gf(i);
  if (((er += o * (s ? 6 : 3) * (n ? 0.6 : 1)), (or += o), !(er < 1 && or < 0.4)))
    for (
      On(t, ha),
        or >= 0.4 &&
          ((or = 0),
          a.sparks.emit(ha.x, ha.y - 0.3, ha.z, 0, 0.1, 0, 0.6, 1, s ? 2.2 : 1.6, l, r, 0.22, 0, 0));
      er >= 1;
    ) {
      er -= 1;
      const c = n0(0, Ms),
        d = n0(0.15, 0.55),
        p = n0(0.2, 1.8);
      a.sparks.emit(
        ha.x + Math.cos(c) * d,
        ha.y - p,
        ha.z + Math.sin(c) * d,
        n0(-0.2, 0.2),
        n0(0.3, 0.9),
        n0(-0.2, 0.2),
        n0(0.8, 1.4),
        n0(0.1, 0.16) * (s ? 1.3 : 1),
        0.01,
        l,
        r,
        1,
        0.4,
        -0.3,
      );
    }
}
function C3(e) {
  (Zh(e),
    e.fx.addKeeper((t) => {
      (Mt.g.setWarm(t), Mt.a.setWarm(t));
    }));
}
const A3 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        enrage: M3,
        kcone: y3,
        khunt: w3,
        klanes: m3,
        kpull: v3,
        phase: b3,
        tick: z3,
        warm: C3,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  ms = Math.PI,
  Eo = ms * 2,
  t0 = (e, t) => e + Math.random() * (t - e),
  us = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  Nt = (e, t, o) => {
    const s = us((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Ss = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Dt = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Ao = (e) => !!e && !e.dead,
  Fs = new be(),
  ue = new _t(),
  Mn = new _t(),
  Fo = new W(),
  go = new W(),
  A0 = new W(),
  vt = new W(),
  qo = new W(),
  Yu = new W(),
  R3 = new W(),
  Gf = new W(1, 0, 0),
  gs = new W(0, 1, 0),
  ep = new be().makeScale(0, 0, 0),
  Kf = B0.thuy.rgb,
  Vf = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || Kf;
  },
  m1 = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || Kf;
  },
  yl = (e) => [e[0] * 1.2 + 0.5, e[1] * 1.1 + 0.4, e[2] * 1.05 + 0.2],
  Zn = (e) => [e[0] * 0.14, e[1] * 0.24, e[2] * 0.34],
  He = [2.3, 2.6, 3],
  op = [0.62, 0.52, 0.4],
  sp = [0.5, 0.42, 0.33];
function Et(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function v1(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function Ca(e, t, o, s = 2.4) {
  var a;
  return Ao(e) &&
    (a = e.model) != null &&
    a.getAnchor &&
    (e.model.getAnchor(t, o),
    Number.isFinite(o.x) && Number.isFinite(o.y) && o.distanceToSquared(e.pos) < 100)
    ? o
    : o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
function Yf(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && (!t || t.dead) && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function L3(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * Eo,
      p = t0(a, n),
      f = t0(0.3, 0.5),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + t0(-1, 1);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, t0(0.1, 0.17), 0.03, l, r, 1, 0, 0);
  }
}
function sf(e, t, o, s, a, n = 1.5, i = 0.38) {
  for (let l = 0; l < s; l++) {
    const r = Math.random() * Eo,
      c = Math.cos(r),
      d = Math.sin(r);
    e.smoke.emit(
      t + c * a * Math.random(),
      t0(0.15, 0.5),
      o + d * a * Math.random(),
      c * t0(0.8, 2.2),
      t0(0.4, 1.2),
      d * t0(0.8, 2.2),
      t0(0.7, 1.2),
      n * 0.6,
      n * 1.5,
      op,
      sp,
      i,
      1.6,
      -0.2,
    );
  }
}
const S3 = (e, t, o, s, a, n, i, l, r) =>
  e.sparks.emit(t, o, s, a, n, i, t0(0.35, 0.6), t0(0.1, 0.17), 0.03, l, r, 1, 0.8, 12, 1);
function $3(e, t, o, s, a, n, i) {
  if ((Ca(t, 'weaponTip', A0, 3.5), o.has))
    for (let l = 1; l <= s; l++)
      (vt.lerpVectors(o.p, A0, l / s),
        e.sparks.emit(
          vt.x,
          vt.y,
          vt.z,
          0,
          0.2,
          0,
          t0(0.2, 0.32),
          a * t0(0.85, 1.15),
          a * 0.15,
          l === s ? He : n,
          i,
          0.85,
          0,
          0,
        ));
  ((o.has = !0), o.p.copy(A0));
}
const Qu = new WeakMap();
function Wi(e) {
  let t = Qu.get(e);
  return (t || Qu.set(e, (t = { revealed: !1, revealing: !1, at: -1, wait: 0, glint: 0, petal: 0 })), t);
}
const ap = (e) => !!e && ((e.flags & 2) !== 0 || (e.maxHp > 0 && e.hp < e.maxHp * 0.5)),
  np = (e) => !!e && (Wi(e).revealed || Wi(e).revealing || ap(e)),
  w1 =
    xt +
    `
uniform float uLdr;
uniform vec3 uEl;
const vec3 WHITE = vec3(2.5, 2.75, 3.0);
const vec3 PINK = vec3(2.5, 1.3, 1.7);
vec3 edgeCol(){ return mix(uEl, WHITE, 0.45); }

vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }
float band(float x, float w, float e){ return 1.0 - smoothstep(w, w + e, abs(x)); }
`,
  T3 = `
attribute vec4 aG, aH;
varying vec2 vW, vQ; varying vec3 vI; varying vec4 vG, vH;
void main(){
vI = instanceColor; vQ = (uv - 0.5) * 2.0; vG = aG; vH = aH;
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  E3 =
    w1 +
    `
uniform float uKind, uW, uL, uR, uA, uR2, uFill, uAge, uSeed, uSgn, uAng, uN, uK, uTime, uAlpha;
uniform vec2 uC, uDir;
varying vec2 vW, vQ; varying vec3 vI; varying vec4 vG, vH;
void main(){
vec3 E = edgeCol();
vec3 g = vec3(0.0); float a = 0.0;
if (uKind < 1.5){

vec2 p = vW - uC; float d = length(p);
if (d > uR + 0.9) discard;
vec2 perp = vec2(uDir.y, -uDir.x);
float ang = atan(dot(p, perp), dot(p, uDir)), aa = abs(ang);
float e = fwidth(d) * 1.2 + 0.002;
float de = d * sin(clamp(aa - uA, -1.5, 1.5));
float inW = (1.0 - smoothstep(-e, 0.0, de)) * (1.0 - smoothstep(uR - e, uR, d));
float inC = 1.0 - smoothstep(uR2 - e, uR2, d);
float inside = max(inW, inC);
float pre = uAge < 0.0 ? 1.0 : exp(-uAge * 5.0);
float lr = band(de + 0.06, 0.06, e) * step(d, uR) * step(uR2 * 0.8, d);
float la = band(d - uR + 0.06, 0.06, e) * (1.0 - smoothstep(-e, 0.0, de));
float lc = band(d - uR2 + 0.05, 0.05, e) * smoothstep(0.0, 0.05, de);
float line = max(lr, max(la, lc));
float bR = band(de - 0.17, 0.17, e) * step(d, uR + 0.34) * step(uR2, d);
float bA = band(d - uR - 0.17, 0.17, e) * (1.0 - smoothstep(0.0, 0.34, de));
float bC = band(d - uR2 - 0.15, 0.15, e) * smoothstep(0.0, 0.3, de);
float back = max(bR, max(bA, bC)) * (1.0 - inside);
float pulse = 0.85 + 0.15 * sin(uTime * 14.0);
g += E * line * pulse * pre;
a += (line * 0.2 + back * 0.55) * pre;
if (uAge < 0.0){

float s = (ang * uSgn + uA) / (2.0 * uA);
float done = 1.0 - smoothstep(uFill - 0.004, uFill, s);
float front = band((s - uFill) * 2.0 * uA * d, 0.08, e * 1.5) * step(0.04, uFill) * inW;
float marks = band(fract(d * 0.5) - 0.5, 0.02, fwidth(d) * 0.6) * 0.5;
float grain = vnoise(vec2(ang * 9.0, d * 0.6) + uSeed);
g += inside * (uEl * 0.03 + uEl * done * inW * (0.07 + 0.08 * grain + marks * 0.25) + uEl * inC * 0.08) + mix(uEl, WHITE, 0.5) * front * 0.9;
a += inside * (0.1 + 0.08 * uFill + done * inW * 0.14 + inC * 0.06);
} else {

float fl = exp(-uAge * 9.0), dry = exp(-uAge * 1.3);
float wob = (vnoise(vec2(ang * 5.0, 1.0) + uSeed) - 0.5) * 0.5;
float cut = max(band(d - uR * 0.42 + wob, 0.04, e), max(band(d - uR * 0.68 - wob, 0.05, e), band(d - uR * 0.9 + wob * 0.6, 0.05, e))) * inW;
float wet = inW * (1.0 - smoothstep(0.4, 0.95, abs(fract(d / uR * 3.0 + wob) - 0.5) * 2.0 + vnoise(p * 1.4 + uSeed) * 0.4));
g += inside * WHITE * fl * 0.16 + mix(uEl, WHITE, 0.3) * cut * (0.15 + 1.1 * dry * dry) + uEl * wet * 0.05 * dry;
a += inside * 0.1 * fl + (wet * 0.32 + cut * 0.25) * dry;
}
} else if (uKind < 4.5){

vec2 q = vQ * uK; float d = length(q);
if (d > uK) discard;
float e = fwidth(d) * 1.2 + 0.002;
float s = uFill;
float sdf = 9.0;
for (int k = 0; k < 5; k++){
float an = uSeed + float(k) * 1.2566371;
sdf = min(sdf, length(q - vec2(cos(an), sin(an)) * 0.5 * s) - 0.4 * s);
}
float pe = fwidth(sdf) * 1.2 + 0.002;
float outline = band(sdf + 0.025, 0.025, pe);
float fillP = 1.0 - smoothstep(-pe, 0.0, sdf);
float an0 = atan(q.y, q.x) + uSeed;
float rays = band((fract(an0 * 1.909859 + 0.5) - 0.5) * 0.5236 * d, 0.012, pe) * step(0.06 * s, d) * step(d, 0.26 * s);
float tips = band(d - 0.27 * s, 0.025, e) * step(0.5, fract(an0 * 1.909859 + 0.25));
float heart = 1.0 - smoothstep(0.05 * s, 0.08 * s, d);
float ring = band(d - 0.985, 0.015, e) * s;
float rb = band(d - 1.05, 0.05, e) * s;
float life = uAge < 0.0 ? 1.0 : exp(-uAge * 0.8);
float sh = 0.85 + 0.15 * sin(uTime * 6.0 - d * 6.0);
g += (PINK * outline * 0.9 * sh + PINK * fillP * 0.07 + WHITE * (rays * 0.6 + tips * 0.8 + heart * 0.8) + E * ring * 0.9) * life;
a += (outline * 0.25 + fillP * 0.12 + rays * 0.1 + ring * 0.2 + rb * 0.4) * life;
} else {

float u = vI.x, since = vI.y, sd = vH.z, shape = vH.w;
vec2 dir = vG.zw, p = vW - vG.xy;
if (shape < 1.5){

float len = vH.x, hw = vH.y * 0.5;
float y = dot(p, dir), x = dot(p, vec2(-dir.y, dir.x)), ax = abs(x);
float ex = fwidth(x) * 1.2 + 0.002, ey = fwidth(y) * 1.2 + 0.002;
float inS = 1.0 - smoothstep(hw - ex, hw, ax);
float inY = smoothstep(-ey, 0.0, y) * (1.0 - smoothstep(len - ey, len, y));
float inside = inS * inY;
if (shape < 0.5){

float sideL = band(ax - hw + 0.05, 0.045, ex) * inY;
float endL = (band(y - len + 0.05, 0.045, ey) + band(y - 0.05, 0.045, ey)) * inS;
float rimD = band(ax - hw - 0.13, 0.1, ex) * smoothstep(-0.25, 0.0, y) * (1.0 - smoothstep(len, len + 0.25, y))
+ (band(y - len - 0.13, 0.1, ey) + band(y + 0.13, 0.1, ey)) * (1.0 - smoothstep(hw, hw + 0.23, ax));
if (since < 0.0){


float f = u * len;
float done = (1.0 - smoothstep(f - ey, f, y)) * inside;
float front = band(y - f, 0.07, ey) * step(0.03, u) * inS * inY;
float ranks = band(fract(y / 1.6) - 0.5, 0.02, fwidth(y / 1.6) * 1.2) * done * (1.0 - smoothstep(hw * 0.7, hw * 0.9, ax));
float last = smoothstep(0.7, 1.0, u);
float pulse = 0.82 + 0.18 * sin(uTime * (8.0 + 14.0 * u) + sd);
g += E * (sideL + endL) * pulse * (0.28 + 0.27 * u) + uEl * inside * 0.015 + uEl * done * (0.035 + 0.08 * last)
+ mix(uEl, WHITE, 0.5) * front * 0.5 + E * ranks * (0.05 + 0.08 * last);
a += inside * (0.2 + 0.14 * u) + done * 0.07 + rimD * 0.6 + (sideL + endL) * 0.25 + front * 0.15 + ranks * 0.06;
} else {


float fl = exp(-since * 9.0), dry = exp(-since * 1.7);
float cut = band(x + 0.05 * sin(y * 0.7 + sd * 6.0), 0.04, ex) * inY;
float n = vnoise(vec2(y * 1.3, x * 2.6) + sd * 13.0);
float trod = inside * smoothstep(0.4, 0.8, n + 0.25 * (1.0 - ax / hw));
g += inside * WHITE * fl * 0.18 + mix(uEl, WHITE, 0.35) * cut * (0.1 + 0.8 * dry * dry) + E * (sideL + endL) * exp(-since * 5.0) * 0.4;
a += inside * (0.12 * fl + 0.2 * dry) + trod * 0.2 * dry + cut * 0.2 * dry + rimD * 0.5 * exp(-since * 4.0);
}
} else {

float mid = band(x, 0.035, ex) * step(0.45, fract(y / 1.2)) * inY * (1.0 - smoothstep(len - 0.6, len, y)) * smoothstep(0.0, 0.6, y);
float soft = inside * (1.0 - smoothstep(0.0, hw, ax));
g += vec3(0.85, 0.92, 0.88) * (soft * 0.08 + mid * 0.3) * u;
a += mid * 0.05 * u;
}
} else {


float r = vH.x, lk = vH.y;
vec2 q = vec2(dot(p, vec2(dir.y, -dir.x)), dot(p, dir)) / r;
float d = length(q), e = fwidth(d) * 1.2 + 0.002;
if (d > 1.22) discard;
float inside = 1.0 - smoothstep(1.0 - e, 1.0, d);
float line = band(d - 0.965, 0.035, e), back = band(d - 1.075, 0.075, e);
if (since < 0.0){
float on = step(0.0, lk), k = max(lk, 0.0);

vec2 gq = q * vec2(5.5, 2.4) + vec2(0.0, -(1.0 - on) * uTime * 1.3);
vec2 id = floor(gq), fc = fract(gq) - 0.5;
float h = hash21(id + sd * 7.0), h2 = hash21(id * 1.7 + sd * 3.0 + 3.1);
vec2 o = (fc - vec2(h - 0.5, h2 - 0.5) * 0.45) / vec2(5.5, 2.4);
float shaft = band(o.x, 0.011, fwidth(o.x) * 1.5) * band(o.y, 0.12, fwidth(o.y) * 1.5);
float sh = shaft * step(h, mix(0.3 + 0.25 * u, 0.65 + 0.35 * k, on)) * inside;

float an = atan(q.y, q.x) + sd * 6.2832;
float sec = (fract(an * 0.95493) - 0.5) * 1.0472;
float head = (1.0 - smoothstep(0.0, e * 1.5, abs(sec) * d - 0.12 * clamp((d - 0.72) / 0.22, 0.0, 1.0))) * step(0.72, d) * step(d, 0.95);

float snapR = 1.0 + 0.4 * (1.0 - smoothstep(0.0, 0.25, k));
float snap = on * band(d - snapR, 0.04, e) * (1.0 - smoothstep(0.2, 0.4, k));
float rf = 1.0 - k;
float done = on * smoothstep(rf - e, rf, d) * inside;
float front = on * band(d - rf, 0.03, e) * step(0.03, k) * step(rf, 0.97);
float pulse = on > 0.5 ? 0.9 + 0.1 * sin(uTime * 32.0) : 0.72 + 0.28 * sin(uTime * 5.0 + sd * 6.0);
g += mix(E, WHITE, on * 0.4) * line * pulse * (0.32 + 0.28 * on) + E * head * (0.22 + 0.25 * on) + inside * uEl * (0.012 + 0.05 * done)
+ mix(uEl, WHITE, 0.5) * front * 0.45 + WHITE * snap * 0.35;
a += back * 0.55 + line * 0.2 + head * 0.3 + inside * (0.1 + 0.06 * u + 0.12 * on + 0.15 * done) + sh * (0.3 + 0.25 * on) + snap * 0.2;
} else {

float fl = exp(-since * 10.0);
float wave = band(d - min(1.0, since / 0.1), 0.05, e) * inside * exp(-since * 5.0);
float n = vnoise(q * 3.5 + sd * 17.0);
float scuff = 1.0 - smoothstep(0.55, 1.0, d + (n - 0.5) * 0.3);
g += WHITE * inside * fl * 0.2 + mix(WHITE, uEl, min(1.0, since * 4.0)) * wave * 0.9;
a += scuff * 0.26 + inside * 0.1 * fl;
}
}
g *= vI.z; a *= vI.z;
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  B3 = `
varying vec2 vUv; varying vec3 vI;
void main(){ vUv = uv; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  D3 =
    w1 +
    `
uniform float uMode, uTail, uPlum, uTime, uAlpha;
varying vec2 vUv; varying vec3 vI;
void main(){
float k = vI.x;
if (k <= 0.003) discard;
float u = vUv.x, v = vUv.y;
vec3 L = uEl;
vec3 g; float a;
if (uMode < 1.5){

float h = vI.y;
if (u > h) discard;
float beh = h - u;
float tail = exp(-beh / uTail);
float lead = 1.0 - smoothstep(0.0, 0.025, beh);
float outer = v;
float n = vnoise(vec2(u * 30.0, v * 4.0) + vI.z);
g = L * tail * (0.25 + 0.6 * outer) * (0.7 + 0.5 * n) + WHITE * lead * (0.35 + 0.65 * outer) + WHITE * pow(outer, 10.0) * tail * 0.8 + PINK * tail * (1.0 - outer) * 0.25 * uPlum;
a = tail * (0.12 + 0.28 * outer) + lead * 0.3;
} else {

float c = 1.0 - abs(v - 0.5) * 2.0;
float s = c * c * smoothstep(0.0, 1.0, u);
g = mix(L, WHITE, u * u) * s * 1.2;
a = s * 0.35;
}
gl_FragColor = premul(g * k * uAlpha, a * min(k, 1.0) * uAlpha);
}`,
  U3 = `
attribute float aPart;
attribute vec4 aSwing;
varying vec3 vN, vW, vI, vO; varying float vP;
void main(){
vP = aPart; vI = instanceColor; vO = position;
vec3 p = position, n = normal;
if (aSwing.z > 0.0){

float th = sin(instanceColor.y + aSwing.w) * aSwing.z, c = cos(th), s = sin(th);
vec2 q = vec2(p.y - aSwing.x, p.z - aSwing.y);
p.y = aSwing.x + c * q.x - s * q.y; p.z = aSwing.y + s * q.x + c * q.y;
n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z);
}
vN = mat3(modelMatrix) * mat3(instanceMatrix) * n;
vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
vW = w.xyz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  k3 =
    w1 +
    `
uniform vec3 uSun, uSteel, uPlume;
varying vec3 vN, vW, vI, vO; varying float vP;
void main(){
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
vec3 V = normalize(cameraPosition - vW);
if (!gl_FrontFacing) N = -N;
float ndl = dot(N, uSun);
float lit = 0.42 + 0.42 * smoothstep(-0.05, 0.08, ndl) + 0.2 * smoothstep(0.55, 0.62, ndl);
vec3 base; float metal;
if (vP < 0.5){ base = uSteel; metal = 1.0; }
else if (vP < 1.5){ base = vec3(0.95, 0.68, 0.22); metal = 1.0; }
else if (vP < 2.5){ base = uPlume; metal = 0.0; }
else if (vP < 3.5){ base = vec3(0.3, 0.19, 0.11); metal = 0.0; }
else if (vP < 4.5){ base = vec3(0.9, 0.88, 0.82); metal = 0.0; }
else if (vP < 5.5){ base = vec3(0.58, 0.62, 0.68); metal = 1.0; }
else if (vP < 6.5){ base = uSteel * 0.72; metal = 1.0; }
else if (vP < 7.5){ base = vec3(0.3, 0.15, 0.08); metal = 0.0; }
else if (vP < 8.5){ base = vec3(0.15, 0.16, 0.21); metal = 0.6; }
else if (vP < 9.5){ base = vec3(0.95, 1.0, 1.08); metal = 1.0; }
else if (vP < 10.5){ base = vec3(0.07, 0.06, 0.06); metal = 0.0; }
else { base = uEl * 0.16 + vec3(0.03, 0.03, 0.05); metal = 0.0; }
vec3 col = base * lit;
vec3 R = reflect(-V, N);
col += vec3(0.9, 0.95, 1.0) * pow(max(dot(R, uSun), 0.0), 18.0) * metal * 0.9;
col *= mix(0.45, 1.0, smoothstep(0.05, 0.5, abs(dot(N, V))));
if (vP < 6.5) col += uEl * vI.x * (0.2 + 0.6 * metal);
else {

float fr = 1.0 - abs(dot(N, V));
col += uEl * fr * fr * fr * 0.25;
if (vP > 8.5 && vP < 9.5) col += mix(uEl, WHITE, 0.4) * (0.12 + 0.45 * vI.x);

float dn = vnoise(vec2(vO.x * 3.3 + vO.z * 2.1, vO.y * 3.1 - vO.z * 1.3));
if (dn < vI.z) discard;
col += mix(uEl, WHITE, 0.3) * (1.0 - smoothstep(vI.z, vI.z + 0.1, dn)) * step(0.002, vI.z) * 0.5;
}
gl_FragColor = vec4(ldr(col), 1.0);
}`,
  O3 = `
varying vec2 vUv; varying vec3 vI;
void main(){ vUv = uv; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  q3 =
    w1 +
    `
uniform float uTime;
varying vec2 vUv; varying vec3 vI;
void main(){
float k = vI.x;
if (k <= 0.01) discard;
vec2 q = (vUv - 0.5) * 2.0;

float w = 0.45 + 0.55 * clamp(q.y * 0.5 + 0.6, 0.0, 1.0);
float r = length(vec2(q.x / w, q.y * 0.92 + 0.05));
float notch = (1.0 - smoothstep(0.0, 0.16, abs(q.x))) * smoothstep(0.62, 0.92, q.y) * 0.22;
float s = r + notch;
float e = fwidth(s) * 1.2 + 0.01;
float m = 1.0 - smoothstep(0.9 - e, 0.9, s);
if (m <= 0.01) discard;
float rim = smoothstep(0.68, 0.88, s);
float base = smoothstep(0.1, -0.9, q.y);
vec3 white = vec3(1.0, 0.95, 0.96), pink = vec3(1.0, 0.62, 0.74);
vec3 col = mix(white, pink, clamp(vI.y * 0.8 + base * 0.6, 0.0, 1.0));
col = mix(col, vec3(0.78, 0.3, 0.45), rim * 0.55);
col *= 1.05 + 0.15 * sin(uTime * 3.0 + vI.z * 20.0);
float al = m * k;
gl_FragColor = vec4(ldr(col) * al, al);
}`,
  Zu = (e = 0, t = 0) => new Zt(e, t),
  vc = (e = 0, t = 0, o = 0) => new W(e, t, o),
  P3 = {
    ground: {
      vs: T3,
      fs: E3,
      decal: 1,
      u: () => ({
        uKind: 0,
        uC: Zu(),
        uDir: Zu(0, 1),
        uW: 1,
        uL: 1,
        uR: 1,
        uA: 0.5,
        uR2: 1,
        uFill: 0,
        uAge: -1,
        uSeed: 0,
        uSgn: 1,
        uAng: 0,
        uN: 4,
        uK: 1,
      }),
    },
    blade: { vs: B3, fs: D3, side: bt, u: () => ({ uMode: 0, uTail: 0.25, uPlum: 0 }) },
    steel: {
      vs: U3,
      fs: k3,
      opaque: 1,
      side: bt,
      u: () => ({
        uSun: vc(-0.45, 0.8, 0.4).normalize(),
        uSteel: vc(0.75, 0.78, 0.83),
        uPlume: vc(0.9, 0.9, 0.88),
      }),
    },
    petal: { vs: O3, fs: q3, side: bt, u: () => ({}) },
  },
  _3 = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function We(e, t, o = Kf) {
  const s = P3[e],
    a = {
      uLdr: { value: t && Ss(t) === 'low' ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return new U0({
    uniforms: a,
    vertexShader: s.vs,
    fragmentShader: s.fs,
    transparent: !s.opaque,
    depthWrite: !!s.opaque,
    side: s.side ?? Yn,
    ...(s.opaque ? {} : _3),
    ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
const Xu = new Map(),
  Ga = (e, t) => {
    let o = Xu.get(e);
    return (o || ((o = t()), Xu.set(e, o)), o);
  },
  Xn = new Qt(new W(), 1e5),
  Qf = () =>
    Ga('plane', () => {
      const e = new re(1, 1).rotateX(-ms / 2);
      return ((e.boundingSphere = Xn), e);
    }),
  Zf = () =>
    Ga('streak', () => {
      const e = new re(1, 1).translate(0.5, 0, 0);
      return ((e.boundingSphere = Xn), e);
    }),
  ip = () =>
    Ga('petal', () => {
      const e = new re(1, 1);
      return ((e.boundingSphere = Xn), e);
    });
function I3(e, t) {
  const o = e.length,
    s = new Float32Array(o * 2 * 3),
    a = new Float32Array(o * 2 * 2),
    n = [];
  for (let l = 0; l < o; l++)
    if (
      (s.set([e[l][0], 0, e[l][1], t[l][0], 0, t[l][1]], l * 6),
      a.set([l / (o - 1), 0, l / (o - 1), 1], l * 4),
      l < o - 1)
    ) {
      const r = l * 2;
      n.push(r, r + 1, r + 2, r + 1, r + 3, r + 2);
    }
  const i = new is();
  return (
    i.setAttribute('position', new ks(s, 3)),
    i.setAttribute('uv', new ks(a, 2)),
    i.setIndex(n),
    (i.boundingSphere = Xn),
    i
  );
}
const N3 = (e, t) =>
  Ga('arc' + e + t.toFixed(3), () => {
    const o = Dt(e, 36, 26, 18),
      s = [],
      a = [],
      n = 0.14;
    for (let i = 0; i <= o; i++) {
      const l = -t + (2 * t * i) / o;
      (s.push([Math.sin(l) * n, Math.cos(l) * n]), a.push([Math.sin(l), Math.cos(l)]));
    }
    return I3(s, a);
  });
function Xf(e) {
  let t = 0;
  const o = e.map(([c, d, p]) => {
      const f = c.index ? c.toNonIndexed() : c;
      return (f !== c && c.dispose(), (t += f.attributes.position.count), [f, d, p]);
    }),
    s = new Float32Array(t * 3),
    a = new Float32Array(t * 3),
    n = new Float32Array(t),
    i = new Float32Array(t * 4);
  let l = 0;
  for (const [c, d, p] of o) {
    const f = c.attributes.position.count;
    if (
      (s.set(c.attributes.position.array, l * 3),
      a.set(c.attributes.normal.array, l * 3),
      n.fill(d, l, l + f),
      p)
    )
      for (let u = 0; u < f; u++) i.set(p, (l + u) * 4);
    ((l += f), c.dispose());
  }
  const r = new is();
  return (
    r.setAttribute('position', new ks(s, 3)),
    r.setAttribute('normal', new ks(a, 3)),
    r.setAttribute('aPart', new ks(n, 1)),
    r.setAttribute('aSwing', new ks(i, 4)),
    (r.boundingSphere = Xn),
    r
  );
}
function _e(e, t, o, s, a = 6) {
  A0.set(t[0] - e[0], t[1] - e[1], t[2] - e[2]);
  const n = A0.length(),
    i = new To(s, o, n, a).translate(0, n / 2, 0);
  return (i.applyQuaternion(ue.setFromUnitVectors(gs, A0.normalize())), i.translate(e[0], e[1], e[2]));
}
const F3 = (e) =>
    Ga('rider' + e, () => {
      const t = Dt(e, 1, 0.8, 0.6),
        o = (n) => Math.max(4, Math.round(n * t)),
        s = (n, i, l, r, c, d, p = 0) => new Fh(1, o(9), o(7)).scale(n, i, l).rotateX(p).translate(r, c, d),
        a = [];
      (a.push([s(0.37, 0.42, 0.95, 0, 1.32, -0.04), 7]),
        a.push([s(0.34, 0.41, 0.4, 0, 1.42, 0.6), 7]),
        a.push([s(0.33, 0.38, 0.36, 0, 1.4, -0.66), 7]),
        a.push([_e([0, 1.45, 0.72], [0, 2.12, 1.14], 0.26, 0.15, o(7)), 7]),
        a.push([s(0.13, 0.15, 0.4, 0, 2.04, 1.44, 0.95), 7]));
      for (const n of [-1, 1]) a.push([new Dn(0.05, 0.2, 4).translate(n * 0.07, 2.36, 1.2), 7]);
      (a.push([_e([0, 1.72, 0.6], [0, 2.3, 1.08], 0.08, 0.05, 4), 10]),
        a.push([_e([0, 1.55, -0.95], [0, 0.85, -1.45], 0.12, 0.05, 5), 10]));
      for (const [n, i, l] of [
        [0.18, 0.62, 0],
        [-0.18, 0.62, 0.7],
        [0.18, -0.64, 3.3],
        [-0.18, -0.64, 4],
      ]) {
        const r = [1.2, i, 0.6, l];
        (a.push([_e([n, 1.25, i], [n, 0.62, i + 0.02], 0.13, 0.075, 5), 7, r]),
          a.push([_e([n, 0.64, i + 0.02], [n, 0.12, i], 0.07, 0.055, 5), 10, r]),
          a.push([_e([n, 0.14, i], [n, 0, i + 0.03], 0.07, 0.08, 5), 10, r]));
      }
      a.push([new Ni(0.8, 0.26, 0.62).translate(0, 1.62, -0.12), 11]);
      for (const n of [-1, 1])
        (a.push([_e([n * 0.17, 1.8, -0.02], [n * 0.36, 1.45, 0.22], 0.1, 0.08, 5), 8]),
          a.push([_e([n * 0.36, 1.45, 0.22], [n * 0.34, 1.02, 0.06], 0.08, 0.06, 5), 8]),
          a.push([s(0.12, 0.11, 0.12, n * 0.26, 2.36, 0.08), 8]));
      return (
        a.push([s(0.25, 0.36, 0.2, 0, 2.12, 0.06, 0.3), 8]),
        a.push([s(0.27, 0.07, 0.22, 0, 1.9, 0), 11]),
        a.push([s(0.155, 0.165, 0.155, 0, 2.66, 0.22), 0]),
        a.push([new Dn(0.05, 0.3, 4).translate(0, 2.93, 0.2), 0]),
        a.push([_e([0.27, 2.36, 0.1], [0.38, 2.44, 0.66], 0.07, 0.06, 5), 8]),
        a.push([_e([-0.27, 2.34, 0.1], [-0.16, 2, 0.5], 0.07, 0.06, 5), 8]),
        a.push([new Ni(0.2, 0.05, 0.05).translate(0.39, 2.45, 0.7), 1]),
        a.push([_e([0.39, 2.46, 0.7], [0.42, 2.62, 1.3], 0.035, 0.03, 4), 9]),
        a.push([_e([0.42, 2.62, 1.3], [0.44, 2.86, 1.78], 0.03, 0.006, 4), 9]),
        a.push([_e([0, 2.2, -0.22], [0, 3.35, -0.42], 0.02, 0.02, 4), 10]),
        a.push([
          new re(0.5, 0.32)
            .translate(0, 0, 0)
            .rotateY(ms / 2)
            .translate(0, 3.16, -0.62),
          11,
        ]),
        Xf(a)
      );
    }),
  g3 = (e) =>
    Ga('helm' + e, () => {
      const t = Dt(e, 14, 10, 8),
        o = new Hr(
          [
            [0.001, 0.66],
            [0.035, 0.6],
            [0.05, 0.5],
            [0.16, 0.43],
            [0.3, 0.33],
            [0.4, 0.2],
            [0.44, 0.06],
            [0.45, -0.02],
          ].map(([i, l]) => new Zt(i, l)),
          t,
        ),
        s = new Hr(
          [
            [0.45, -0.02],
            [0.48, -0.03],
            [0.48, 0.06],
            [0.44, 0.08],
          ].map(([i, l]) => new Zt(i, l)),
          t,
        ),
        a = new To(0.46, 0.4, 0.42, Math.max(6, t >> 1), 1, !0, -1, 2).translate(0, -0.24, 0),
        n = new Dn(0.1, 0.62, 5).translate(0, -0.31, 0).rotateX(1.07).translate(0, 0.62, -0.02);
      return Xf([
        [o, 0],
        [s, 1],
        [a, 6],
        [n, 2],
      ]);
    }),
  lp = () =>
    Ga('arrow', () => {
      const e = new To(0.022, 0.022, 0.88, 4, 1, !0).translate(0, 0.56, 0),
        t = new Dn(0.045, 0.14, 4).rotateX(ms).translate(0, 0.07, 0),
        o = new re(0.08, 0.17).translate(0.04, 0.88, 0),
        s = new re(0.08, 0.17).translate(0.04, 0.88, 0).rotateY(ms / 2),
        a = new re(0.08, 0.17).translate(0.04, 0.88, 0).rotateY(ms);
      return Xf([
        [e, 3],
        [t, 5],
        [o, 4],
        [s, 4],
        [a, 4],
      ]);
    });
function Ho(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, ep), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const bl = (e, t, o, s, a, n, i, l, r) => {
    (ue.setFromAxisAngle(gs, n), Fo.set(o, s, a), go.set(i, l, r), e.setMatrixAt(t, Fs.compose(Fo, ue, go)));
  },
  Qe = (e, t, o, s, a) => {
    const n = e.instanceColor.array;
    ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
  },
  Aa = (...e) => {
    for (const t of e) t && ((t.instanceMatrix.needsUpdate = !0), (t.instanceColor.needsUpdate = !0));
  },
  Jf = (e, ...t) => {
    for (const o of t) o && (e.scene.remove(o), o.material.dispose(), o.isInstancedMesh && o.dispose());
  };
function H3(e, t, o, s, a, n, i, l, r, c) {
  (ue.setFromAxisAngle(gs, n),
    Mn.setFromAxisAngle(Gf, i),
    ue.multiply(Mn),
    Fo.set(o, s, a),
    go.set(l, r, c),
    e.setMatrixAt(t, Fs.compose(Fo, ue, go)));
}
function rp(e, t, o, s, a, n, i, l, r, c) {
  if ((A0.set(i - s, l - a, r - n), A0.lengthSq() < 1e-6)) {
    e.setMatrixAt(t, ep);
    return;
  }
  (vt.set(o.x - i, o.y - l, o.z - r).normalize(), qo.crossVectors(A0, vt));
  const d = qo.length();
  (d < 1e-5 ? qo.set(1, 0, 0) : qo.multiplyScalar(c / d),
    Yu.crossVectors(A0, qo).normalize(),
    Fs.makeBasis(A0, qo, Yu),
    Fs.setPosition(s, a, n),
    e.setMatrixAt(t, Fs));
}
const cp = (e) => {
    var t;
    return ((t = e.camera) == null ? void 0 : t.position) || R3.set(0, 40, 30);
  },
  af = 160,
  vn = 16;
let Ju = null,
  mo = null;
const rn = new W(),
  wc = new _t(),
  t2 = new _t(),
  e2 = new W(),
  o2 = new W(),
  W3 = new be(),
  fp = () => Ju || (Ju = We('petal', null));
function j3(e) {
  if (mo && mo.scene === e.scene) return mo;
  mo && (mo.scene.remove(mo.mesh), mo.mesh.dispose(), (mo = null));
  const t = Ho(ip(), fp(), af, 22);
  return (
    (t.visible = !1),
    e.scene.add(t),
    (mo = { scene: e.scene, mesh: t, n: 0, running: !1, D: new Float32Array(af * vn) }),
    mo
  );
}
function qn(e, t, o, s, a, n, i, l = 2.4, r = 0.3) {
  const c = e.fx;
  if (c.budget < 1 && Math.random() > c.budget) return;
  const d = j3(e);
  if (d.n >= af) return;
  const p = d.n++ * vn,
    f = d.D;
  if (
    (rn.set(t0(-1, 1), t0(-1, 1), t0(-1, 1)).normalize(),
    (f[p] = t),
    (f[p + 1] = o),
    (f[p + 2] = s),
    (f[p + 3] = a),
    (f[p + 4] = n),
    (f[p + 5] = i),
    (f[p + 6] = l),
    (f[p + 7] = l),
    (f[p + 8] = r * t0(0.8, 1.2)),
    (f[p + 9] = rn.x),
    (f[p + 10] = rn.y),
    (f[p + 11] = rn.z),
    (f[p + 12] = t0(0, Eo)),
    (f[p + 13] = t0(5, 11) * (Math.random() < 0.5 ? -1 : 1)),
    (f[p + 14] = Math.random() < 0.35 ? t0(0.6, 1) : t0(0, 0.3)),
    (f[p + 15] = t0(0, Eo)),
    !d.running)
  ) {
    d.running = !0;
    const u = d.mesh;
    c.add({
      update(h) {
        if (mo !== d) return !1;
        const x = c.time;
        let m = 0;
        for (; m < d.n;) {
          const v = m * vn;
          if (((f[v + 6] -= h), f[v + 6] <= 0)) {
            (d.n--, m < d.n && f.copyWithin(v, d.n * vn, d.n * vn + vn));
            continue;
          }
          const y = Math.exp(-h * 1.8),
            B = f[v + 15];
          ((f[v + 3] = f[v + 3] * y + (0.5 + Math.sin(x * 1.7 + B) * 0.9) * (1 - y)),
            (f[v + 5] = f[v + 5] * y + (0.25 + Math.cos(x * 1.3 + B) * 0.9) * (1 - y)),
            (f[v + 4] = Math.max(-0.75, f[v + 4] * Math.exp(-h * 1.2) - 2.2 * h)),
            (f[v] += f[v + 3] * h),
            (f[v + 1] += f[v + 4] * h),
            (f[v + 2] += f[v + 5] * h),
            f[v + 1] < 0.03 && ((f[v + 1] = 0.03), (f[v + 3] *= 0.8), (f[v + 5] *= 0.8), (f[v + 13] *= 0.85)),
            (f[v + 12] += f[v + 13] * h),
            rn.set(f[v + 9], f[v + 10], f[v + 11]),
            wc.setFromAxisAngle(rn, f[v + 12]),
            f[v + 1] <= 0.031 && (t2.setFromAxisAngle(Gf, -ms / 2), wc.slerp(t2, 0.85)));
          const L = f[v + 8],
            b = f[v + 6];
          (e2.set(f[v], f[v + 1], f[v + 2]),
            o2.set(L * 0.8, L, L),
            u.setMatrixAt(m, W3.compose(e2, wc, o2)),
            Qe(u, m, Math.min(1, b / 0.6) * Math.min(1, (f[v + 7] - b) / 0.08 + 0.2), f[v + 14], B),
            m++);
        }
        return (
          (u.count = d.n),
          (u.visible = d.n > 0),
          (u.material.uniforms.uTime.value = x),
          Aa(u),
          d.n === 0 ? ((d.running = !1), !1) : !0
        );
      },
    });
  }
}
function dp(e, t, o, s, a, n = 2, i = 1.5, l = 2.4, r = 0.3) {
  for (let c = 0; c < t; c++) {
    const d = Math.random() * Eo,
      p = t0(0.3, 1) * n;
    qn(
      e,
      o + t0(-0.2, 0.2),
      s + t0(-0.2, 0.2),
      a + t0(-0.2, 0.2),
      Math.cos(d) * p,
      t0(0.3, 1) * i,
      Math.sin(d) * p,
      l * t0(0.75, 1.15),
      r,
    );
  }
}
const r0 = { ground: null, jobs: [], driver: null, ng: 0, nr: 0, na: 0, ns: 0 },
  Gr = 28,
  up = 16,
  nf = 40,
  hp = 40;
function G3(e) {
  if (!r0.ground) {
    const t = Ss(e),
      o = new re(1, 1).rotateX(-ms / 2);
    o.boundingSphere = Xn;
    const s = (a) => {
      const n = new Pe(new Float32Array(Gr * 4), 4).setUsage(_0);
      return (o.setAttribute(a, n), n);
    };
    ((r0.aG = s('aG')),
      (r0.aH = s('aH')),
      (r0.ground = Ho(o, We('ground', e), Gr, 3)),
      (r0.ground.material.uniforms.uKind.value = 5),
      (r0.riders = Ho(F3(t), We('steel', e), up, 6)),
      (r0.arrows = Ho(lp(), We('steel', e), nf, 6)),
      (r0.streaks = Ho(Zf(), We('blade', e), hp, 8)),
      (r0.streaks.material.uniforms.uMode.value = 2),
      (r0.all = [r0.ground, r0.riders, r0.arrows, r0.streaks]));
    for (const a of r0.all) ((a.count = 0), (a.visible = !1));
  }
  r0.fx = e.fx;
  for (const t of r0.all) t.parent !== e.scene && e.scene.add(t);
}
function K3(e, t) {
  const o = e.fx,
    s = Ss(e) === 'low' ? 1 : 0;
  r0.ng = r0.nr = r0.na = r0.ns = 0;
  for (const n of r0.all) {
    const i = n.material.uniforms;
    ((i.uLdr.value = s), i.uTime && (i.uTime.value = o.time));
  }
  for (let n = r0.jobs.length - 1; n >= 0; n--) {
    let i = !1;
    try {
      i = r0.jobs[n](t);
    } catch (l) {
      console.error('[kingfx] ironFlower', l);
    }
    i || r0.jobs.splice(n, 1);
  }
  const a = [r0.ng, r0.nr, r0.na, r0.ns];
  return (
    r0.all.forEach((n, i) => {
      ((n.count = a[i]), (n.visible = a[i] > 0), a[i] && Aa(n));
    }),
    r0.ng && ((r0.aG.needsUpdate = !0), (r0.aH.needsUpdate = !0)),
    r0.jobs.length ? !0 : ((r0.driver = null), !1)
  );
}
function pp(e, t, o, s) {
  G3(e);
  let a = 0,
    n = -1;
  (r0.jobs.push((i) => {
    ((a += i), n < 0 && (!Ao(t) || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  }),
    (!r0.driver || !e.fx.effects.includes(r0.driver)) && (r0.driver = e.fx.add({ update: (i) => K3(e, i) })));
}
const xp = (e) => {
  (r0.ground.material.uniforms.uEl.value.set(e[0], e[1], e[2]),
    r0.streaks.material.uniforms.uEl.value.set(e[0], e[1], e[2]),
    r0.riders.material.uniforms.uEl.value.set(e[0], e[1], e[2]),
    r0.arrows.material.uniforms.uEl.value.set(e[0], e[1], e[2]));
};
function s2(e, t, o, s, a, n, i, l, r, c, d) {
  if (d <= 0.003 || r0.ng >= Gr) return;
  const p = r0.ng++;
  (bl(
    r0.ground,
    p,
    e + (o * a) / 2,
    0.05 + (p % 8) * 0.0015,
    t + (s * a) / 2,
    Math.atan2(o, s),
    n + 1.2,
    1,
    a + 1.2,
  ),
    r0.aG.array.set([e, t, o, s], p * 4),
    r0.aH.array.set([a, n, i, l], p * 4),
    Qe(r0.ground, p, r, c, d));
}
function V3(e, t, o, s, a, n, i, l, r, c) {
  if (c <= 0.003 || r0.ng >= Gr) return;
  const d = r0.ng++;
  (bl(r0.ground, d, e, 0.05 + (d % 8) * 0.0015, t, 0, 2.5 * a, 1, 2.5 * a),
    r0.aG.array.set([e, t, o, s], d * 4),
    r0.aH.array.set([a, n, i, 2], d * 4),
    Qe(r0.ground, d, l, r, c));
}
function Y3(e, t, o, s, a, n, i, l, r) {
  if (r >= 0.995 || r0.nr >= up) return;
  const c = r0.nr++;
  (bl(r0.riders, c, e, t, o, s, a, a, a * n), Qe(r0.riders, c, l, i, r));
}
function lf(e, t, o, s, a, n, i, l) {
  if (l <= 0.003 || r0.ns >= hp) return;
  const r = r0.ns++;
  (rp(r0.streaks, r, cp(r0.fx), e, t, o, s, a, n, i), Qe(r0.streaks, r, l, 0, 0));
}
const Q3 = (e) => !!e && (e.flags & 2) !== 0;
function mp(e) {
  const t = e.scene.background;
  return t && t.isColor && t.r + t.g + t.b < 0.3
    ? { s1: [0.2, 0.21, 0.26], s2: [0.12, 0.13, 0.17] }
    : { s1: op, s2: sp };
}
const Nr = (e, t, o, s, a, n, i = 1.3, l = 0.35) =>
    e.smoke.emit(
      o,
      t0(0.15, 0.4),
      s,
      a,
      t0(0.4, 1.1),
      n,
      t0(0.5, 0.9),
      i * 0.5,
      i * 1.5,
      t.s1,
      t.s2,
      l,
      1.8,
      -0.2,
    ),
  It = { form: 0.3, lead: 0.12, cross: 0.32, from: -2.8, to: -0.7, s: 0.9 };
function Z3(e, t, o) {
  var $, U;
  const s = e.fx,
    a = Ss(e),
    n = Vf(t.el),
    i = yl(n),
    l = Zn(n),
    r = mp(e),
    c = !!t.again,
    d = t.n,
    p = t.len,
    f = t.w,
    u = t.dx,
    h = t.dz,
    x = -h,
    m = u,
    v = t.x - u * t.back,
    y = t.z - h * t.back,
    B = Math.atan2(u, h),
    L = t.skip || [],
    b = !c && Q3(o),
    A = [];
  for (let z = 0; z < d; z++) {
    const T = (z - (d - 1) / 2) * t.sp,
      D = t.flip ? d - 1 - z : z;
    A.push({
      x: v + x * T,
      z: y + m * T,
      at: t.t + D * (t.gap || 0),
      skip: L.includes(z),
      seed: t0(0, 40),
      ph: t0(0, Eo),
      side: z < (d - 1) / 2 ? -1 : 1,
      hit: !1,
    });
  }
  const w = A.reduce((z, T) => Math.max(z, T.at), 0),
    C = { x: v + u * p * 0.5, y: 0, z: y + h * p * 0.5 };
  (Ao(o) &&
    !c &&
    ((U = ($ = o.model) == null ? void 0 : $.play) == null || U.call($, 'castUp', Math.min(1.1, t.t + 0.15))),
    Et(e, C, 'swordRing', c ? 0.45 : 0.75, 30),
    Et(e, C, 'quake', c ? 0.25 : 0.35, 30));
  let M = !1,
    R = 0;
  pp(e, o, w + 1.9, (z, T, D, P) => {
    xp(n);
    for (const E of A) {
      const k = z - E.at,
        S = us(z / E.at);
      E.skip
        ? s2(E.x, E.z, u, h, p, f, E.seed, 1, Nt(0, 0.25, z), k, (1 - Nt(0, 0.35, k)) * T)
        : s2(E.x, E.z, u, h, p, f, E.seed, 0, S, k, Math.min(1, z / 0.1) * (1 - Nt(0.9, 1.6, k)) * T);
    }
    for (const E of A) {
      if (E.skip) continue;
      const k = z - E.at;
      let S,
        q = 0,
        F,
        O,
        _ = 1,
        N = B,
        I = 0,
        g = 0,
        H = 0.07;
      if (k < -0.12) {
        const j = Nt(0, E.at - It.lead, z);
        ((S = It.from + (It.to - It.from) * j),
          (q = 1 - Nt(0, It.form, z)),
          (O = 7 + 9 * j),
          (F = 0.1 + 0.6 * Nt(E.at - 0.45, E.at - It.lead, z)),
          (H = 0.04 + 0.04 * j),
          !P &&
            Math.random() < D * Dt(a, 5, 3, 1.5) &&
            Nr(s, r, E.x + u * S + t0(-0.6, 0.6), E.z + h * S + t0(-0.6, 0.6), -u * 0.8, -h * 0.8, 1.2, 0.3));
      } else if (k < It.cross - It.lead) {
        const j = (k + It.lead) / It.cross;
        if (((S = It.to + (p + 1.2 - It.to) * j), (O = 30), (F = 1), (_ = 1.25), (H = 0.1), !P)) {
          const G = Math.max(0, S - Math.min(S - It.to, 7)),
            V = 2.7 * It.s;
          for (
            lf(
              E.x + u * G - x * 0.38,
              V,
              E.z + h * G - m * 0.38,
              E.x + u * (S + 1.6) - x * 0.4,
              V + 0.25,
              E.z + h * (S + 1.6) - m * 0.4,
              0.42,
              0.6 * T,
            ),
              R += D * Dt(a, 40, 26, 10);
            R >= 1;
          ) {
            R -= 1;
            const X = S - t0(0, 3);
            Nr(
              s,
              r,
              E.x + u * X + x * t0(-0.8, 0.8),
              E.z + h * X + m * t0(-0.8, 0.8),
              u * 3,
              h * 3,
              1.5,
              0.4,
            );
          }
        }
      } else {
        const j = k - (It.cross - It.lead),
          G = 1 - Math.exp(-j * 3);
        if (((S = p + 1.2 + 6 * G), (O = 8 + 20 * Math.exp(-j * 3)), (F = 0.5 * Math.exp(-j * 4)), b)) {
          const Q = ms * Nt(0, 0.5, j),
            e0 = 1.6;
          ((S = p + 1.2 + e0 * Math.sin(Q) + 1.5 * Nt(0, 0.15, j)),
            (I = x * E.side * e0 * (1 - Math.cos(Q))),
            (g = m * E.side * e0 * (1 - Math.cos(Q))),
            (N = B - E.side * Q),
            (q = Nt(0.3, 0.65, j)));
        } else q = Nt(0.05, 0.4, j);
        const V = Math.max(0, p + 1.2 - Math.min(p + 1.2 - It.to, 7)),
          X = 0.6 * (1 - Nt(0, 0.22, j)) * T;
        (X > 0.01 &&
          lf(
            E.x + u * V - x * 0.38,
            2.7 * It.s,
            E.z + h * V - m * 0.38,
            E.x + u * (p + 2.8) - x * 0.4,
            2.7 * It.s + 0.25,
            E.z + h * (p + 2.8) - m * 0.4,
            0.42,
            X,
          ),
          !P &&
            j < 0.3 &&
            Math.random() < D * 20 &&
            Nr(s, r, E.x + u * S + I, E.z + h * S + g, u * 2, h * 2, 1.8, 0.45));
      }
      ((E.ph += D * O),
        P && (q = Math.max(q, 1 - T)),
        Y3(E.x + u * S + I, H * Math.abs(Math.sin(E.ph)), E.z + h * S + g, N, It.s, _, E.ph, F, q));
    }
    for (const E of A) {
      if (E.skip || E.hit || z < E.at || ((E.hit = !0), P)) continue;
      const k = Dt(a, 9, 6, 3);
      for (let S = 0; S < k; S++) {
        const q = t0(0.5, p),
          F = t0(-0.45, 0.45) * f;
        s.sparks.emit(
          E.x + u * q + x * F,
          t0(0.3, 1.4),
          E.z + h * q + m * F,
          u * t0(2, 6),
          t0(1.5, 4),
          h * t0(2, 6),
          t0(0.25, 0.45),
          t0(0.14, 0.22),
          0.03,
          S & 1 ? He : i,
          l,
          1,
          1.2,
          8,
          1,
        );
      }
      if (!M) {
        M = !0;
        const S = e.near(C, p * 0.6 + 4);
        (v1(e, C, c ? 0.4 : 0.55, p * 0.6 + 4),
          Et(e, C, 'slash', 0.95, 28),
          Et(e, C, 'whoosh', c ? 0.8 : 1.1, 30),
          Et(e, C, 'boom', S ? 0.35 : 0.2, 28),
          s.flash(C, 9423103, c ? 10 : 14, 0.25, 1.5));
      }
    }
    return !0;
  });
}
const yc = 0.42,
  sr = 1,
  bc = 0.35,
  X3 = 17,
  xa = 1.7,
  a2 = 0.28,
  Mc = 2.2;
function J3(e, t, o) {
  var U, z, T;
  const s = (t.marks || []).slice(0, 6);
  if (!s.length) return;
  const a = e.fx,
    n = Ss(e),
    i = Vf(t.el),
    l = yl(i),
    r = Zn(i),
    c = mp(e),
    d = Dt(n, 6, 4, 3),
    p = t.dur,
    f = p + t.lock,
    u = t.r,
    h = np(o);
  let x = 0.6,
    m = 0.8;
  const v = (U = a.camera) == null ? void 0 : U.position;
  if (v) {
    const D = v.x - t.x,
      P = v.z - t.z,
      E = Math.hypot(D, P) || 1;
    ((x = D / E), (m = P / E));
  }
  const y = t0(-0.35, 0.35),
    B = x - m * y,
    L = m + x * y,
    b = Math.hypot(B, L),
    A = s.map((D) => ({ m: D, seed: t0(0, 1), A: null, hit: !1 })),
    w = { x: t.x, y: 0, z: t.z };
  (Ao(o) && ((T = (z = o.model) == null ? void 0 : z.play) == null || T.call(z, 'castUp', 0.9)),
    Et(e, w, 'horn', 0.7, 34),
    Et(e, w, 'swordRing', 0.5, 24));
  let C = !1,
    M = !1,
    R = -9,
    $ = -9;
  pp(e, o, f + 0.2 + Math.max(Mc, sr + bc + 0.15), (D, P, E, k) => {
    var S, q;
    if ((xp(i), D < 0.55 && !k && Ao(o))) {
      Ca(o, 'weaponTip', vt, 4);
      for (let F = 0; F < Dt(n, 3, 2, 1); F++)
        a.sparks.emit(
          vt.x + t0(-0.1, 0.1),
          vt.y,
          vt.z + t0(-0.1, 0.1),
          t0(-0.4, 0.4),
          t0(16, 22),
          t0(-0.4, 0.4),
          t0(0.4, 0.7),
          t0(0.2, 0.3),
          0.05,
          F ? l : He,
          r,
          1,
          0,
          0,
        );
      !C &&
        D > 0.12 &&
        ((C = !0),
        a.glow(vt, { n: 2, size: 2.2, life: 0.35, c0: He, c1: r, y: 0, a: 0.45 }),
        h && dp(e, Dt(n, 6, 4, 2), vt.x, vt.y - 0.4, vt.z, 1.4, 2.2, 2.6));
    }
    !M &&
      D >= p &&
      ((M = !0),
      k ||
        (Ao(o) && ((q = (S = o.model) == null ? void 0 : S.play) == null || q.call(S, 'attack', 0.5)),
        Et(e, w, 'swordQi', 0.5, 26)));
    for (const F of A) {
      const O = F.m,
        _ = D < p ? -1 : us((D - p) / t.lock),
        N = D >= f ? D - f : -1;
      if (
        !(k && N >= 0) &&
        (V3(
          O.x,
          O.z,
          B / b,
          L / b,
          u,
          _,
          F.seed,
          us(D / p),
          N,
          Math.min(1, D / 0.15) * (N < 0 ? 1 : 1 - Nt(Mc - 0.7, Mc, N)) * P,
        ),
        !(_ < 0))
      ) {
        if (!F.A) {
          F.A = [];
          for (let I = 0; I < d; I++) {
            const g = I === 0 ? t0(0, 0.25) * u : Math.sqrt(Math.random()) * 0.8 * u,
              H = Math.random() * Eo,
              j = t0(0.65, 0.85),
              G = y + t0(-0.12, 0.12),
              V = x * j - m * G,
              X = m * j + x * G,
              Q = Math.hypot(V, 1, X);
            F.A.push({
              x: O.x + Math.cos(H) * g,
              z: O.z + Math.sin(H) * g,
              lag: I === 0 ? 0 : t0(-0.06, 0.06),
              ax: -V / Q,
              ay: 1 / Q,
              az: -X / Q,
              ph: t0(0, Eo),
              landed: !1,
              glint: 0,
            });
          }
        }
        for (const I of F.A) {
          const g = f + I.lag,
            H = D - (g - yc),
            j = D - g;
          if (!(H < 0 || P <= 0)) {
            if (H < yc) {
              D - $ > 0.25 && !k && (($ = D), Et(e, { x: I.x, y: 0, z: I.z }, 'arrow', 0.5, 24));
              const G = H / yc,
                V = X3 * (1 - G),
                X = I.x + I.ax * V,
                Q = I.ay * V,
                e0 = I.z + I.az * V;
              if (r0.na < nf) {
                (A0.set(I.ax, I.ay, I.az),
                  ue.setFromUnitVectors(gs, A0),
                  Fo.set(X, Q, e0),
                  go.set(xa, xa, xa));
                const o0 = r0.na++;
                (r0.arrows.setMatrixAt(o0, Fs.compose(Fo, ue, go)), Qe(r0.arrows, o0, 0.3, 0, 0));
              }
              if (n !== 'low') {
                const o0 = Math.min(4.5, V + 0.2);
                lf(X + I.ax * o0, Q + I.ay * o0, e0 + I.az * o0, X, Q, e0, 0.22, P);
              }
            } else if (j < sr + bc) {
              if (
                (I.landed ||
                  ((I.landed = !0),
                  !k &&
                    n !== 'low' &&
                    Math.random() < 0.5 &&
                    a.sparks.emit(
                      I.x,
                      0.1,
                      I.z,
                      t0(-1, 1),
                      t0(1.5, 3),
                      t0(-1, 1),
                      0.25,
                      0.18,
                      0.02,
                      He,
                      r,
                      1,
                      1,
                      8,
                      1,
                    )),
                k || r0.na >= nf)
              )
                continue;
              const G = 0.12 * Math.exp(-j * 5) * Math.sin(j * 40 + I.ph);
              A0.set(I.ax + I.az * G, I.ay, I.az - I.ax * G).normalize();
              const V = a2 + Nt(sr, sr + bc, j) * (xa - a2 + 0.1);
              (ue.setFromUnitVectors(gs, A0),
                Fo.set(I.x - A0.x * V, -A0.y * V, I.z - A0.z * V),
                go.set(xa, xa, xa));
              const X = r0.na++;
              (r0.arrows.setMatrixAt(X, Fs.compose(Fo, ue, go)),
                Qe(r0.arrows, X, 0.6 * Math.exp(-j * 6), 0, 0));
            }
          }
        }
        if (N >= 0 && !F.hit) {
          F.hit = !0;
          const I = { x: O.x, y: 0, z: O.z };
          a.burst(I, { n: Dt(n, 14, 10, 6), speed: 6, up: 4, life: 0.4, size: 0.2, c0: He, c1: r, y: 0.2 });
          for (let H = 0; H < Dt(n, 6, 4, 2); H++)
            Nr(
              a,
              c,
              O.x + t0(-0.6, 0.6) * u,
              O.z + t0(-0.6, 0.6) * u,
              t0(-1.5, 1.5),
              t0(-1.5, 1.5),
              1.6,
              0.4,
            );
          const g = Math.hypot(e.player.pos.x - O.x, e.player.pos.z - O.z) < u + 3;
          (g ? a.addShake(0.3) : v1(e, I, 0.1, 12),
            (g || D - R > 0.2) &&
              ((R = D), Et(e, I, 'stab', g ? 0.9 : 0.5, 22), Et(e, I, 'strongHit', g ? 0.4 : 0.25, 22)));
        }
      }
    }
    return !0;
  });
}
const cn = 0.15;
function tm(e, t, o) {
  var C, M;
  const s = e.fx,
    a = Ss(e),
    n = Vf(t.el),
    i = yl(n),
    l = Zn(n),
    r = !!t.again,
    c = t.r,
    d = t.a,
    p = { x: t.x, y: 0, z: t.z },
    f = Math.atan2(t.dx, t.dz),
    u = Math.random() < 0.5 ? 1 : -1,
    h = np(o),
    x = Ho(Qf(), We('ground', e, n), 1, r ? 4 : 3),
    m = x.material.uniforms;
  ((m.uKind.value = 1),
    m.uC.value.set(t.x, t.z),
    m.uDir.value.set(t.dx, t.dz),
    (m.uA.value = d),
    (m.uR.value = c),
    (m.uR2.value = 1.2),
    (m.uSgn.value = u),
    (m.uSeed.value = t0(0, 40)),
    bl(x, 0, t.x, 0.05 + (r ? 0.004 : 0), t.z, 0, 2 * c + 2.4, 1, 2 * c + 2.4),
    Qe(x, 0, 1, 1, 1),
    Aa(x));
  const v = Ho(N3(a, d), We('blade', e, n), 1, 8),
    y = v.material.uniforms;
  ((y.uMode.value = 1),
    (y.uTail.value = 0.3),
    (y.uPlum.value = h ? 1 : 0),
    H3(v, 0, t.x, 1.1, t.z, f, 0, u * c, 1, c),
    Qe(v, 0, 0, 0, t0(0, 30)),
    (v.visible = !1),
    Aa(v),
    e.scene.add(x, v),
    Ao(o) &&
      ((M = (C = o.model) == null ? void 0 : C.play) == null || M.call(C, r ? 'spin' : 'attack', t.t + 0.12)),
    Et(e, p, 'swordQi', r ? 0.6 : 0.85, 26));
  const B = t.t + 2.2,
    L = { has: !1, p: new W() };
  let b = !1;
  const A = t.dz,
    w = -t.dx;
  Yf(
    e,
    o,
    (R, $, U) => {
      const z = s.time,
        T = $ - t.t;
      if (
        ((m.uTime.value = z),
        (y.uTime.value = z),
        (m.uFill.value = us($ / t.t)),
        (m.uAge.value = T >= 0 ? T : -1),
        (m.uAlpha.value = U * (1 - Nt(B - 0.8, B, $))),
        T < 0.05 &&
          U > 0 &&
          Ao(o) &&
          ($3(s, o, L, Dt(a, 5, 4, 2), 0.38 + 0.2 * us($ / t.t), i, l),
          Math.random() < 0.7 && L3(s, L.p.x, L.p.y, L.p.z, 1.5, 3.5, 1, i, l)),
        !b &&
          T >= 0 &&
          ((b = !0),
          U >= 1 &&
            (v1(e, p, r ? 0.5 : 0.65, 18),
            Et(e, p, 'slash', 1, 24),
            Et(e, p, 'whoosh', 0.9, 26),
            Et(e, p, 'swordRing', 0.45, 24),
            s.flash(
              { x: t.x + t.dx * c * 0.4, y: 0, z: t.z + t.dz * c * 0.4 },
              9423103,
              r ? 12 : 16,
              0.3,
              1.5,
            ),
            a !== 'low' && sf(s, t.x + t.dx * c * 0.6, t.z + t.dz * c * 0.6, 6, c * 0.35, 2, 0.28))),
        T >= 0 && T < cn + 0.5 && U > 0)
      ) {
        const D = us(T / cn) * 1.02,
          P = 1.15 * (1 - Nt(cn, cn + 0.45, T));
        if ((Qe(v, 0, P, D, v.instanceColor.array[2]), (v.visible = P > 0.01), T < cn + 0.03)) {
          const E = -d + 2 * d * us(T / cn),
            k = Math.sin(E * u),
            S = Math.cos(E * u),
            q = t.dx * S + A * k,
            F = t.dz * S + w * k;
          for (let O = 0; O < Dt(a, 7, 5, 3); O++) {
            const _ = t0(0.35, 1) * c,
              N = t0(2, 6);
            S3(
              s,
              t.x + q * _,
              t0(0.6, 1.3),
              t.z + F * _,
              q * N + t0(-1, 1),
              t0(1.5, 4.5),
              F * N + t0(-1, 1),
              i,
              l,
            );
          }
          if (h && Math.random() < 0.7) {
            const O = t0(0.4, 1) * c;
            qn(
              e,
              t.x + q * O,
              1.1,
              t.z + F * O,
              q * 2.5 + A * u,
              t0(0.5, 1.5),
              F * 2.5 + w * u,
              t0(1.8, 2.6),
            );
          }
        }
      } else v.visible = !1;
      return (Aa(v), $ < B);
    },
    () => Jf(e, x, v),
  );
}
const n2 = 0.1,
  zc = 24;
function em() {
  try {
    return (new URLSearchParams(location.search).get('looks') || 'B').toUpperCase() === 'A' ? 'A' : 'B';
  } catch {
    return 'B';
  }
}
function om(e, t, o, s, a) {
  var S;
  const n = e.fx,
    i = Ss(e),
    l = m1(t),
    r = We('steel', e, l);
  em() === 'A'
    ? (r.uniforms.uSteel.value.set(0.24, 0.25, 0.3), r.uniforms.uPlume.value.set(0.05, 0.05, 0.06))
    : (r.uniforms.uSteel.value.set(0.6, 0.63, 0.7), r.uniforms.uPlume.value.set(0.95, 0.94, 0.92));
  const c = Ho(g3(i), r, 1, 6);
  e.scene.add(c);
  const d = 1.2 * ((t.height || 3.2) / 3.2);
  let p = 0.6,
    f = 0.8;
  const u = (S = n.camera) == null ? void 0 : S.position;
  if (u) {
    const q = u.x - o,
      F = u.z - a,
      O = Math.hypot(q, F) || 1;
    ((p = q / O), (f = F / O));
  }
  const h = Math.random() < 0.5 ? 1 : -1,
    x = f * h,
    m = -p * h,
    v = (x * 0.9 + p * 0.35) * 3.6,
    y = (m * 0.9 + f * 0.35) * 3.6,
    B = 6.2,
    L = 17,
    b = 0.36 * d,
    A = t0(0, Eo);
  (ue.setFromAxisAngle(gs, A), Mn.setFromAxisAngle(Gf, 0.95));
  const w = new _t().multiplyQuaternions(ue, Mn),
    C = new _t().setFromAxisAngle(gs, t.rotY || 0),
    M = new W(m, 0.35, -x).normalize();
  let R = o,
    $ = s,
    U = a,
    z = B,
    T = 13,
    D = 0,
    P = 0,
    E = 1.4,
    k = 0;
  n.add({
    update(q) {
      if (((k += q), D < 2))
        ((R += v * (D ? 0.35 : 1) * q),
          (U += y * (D ? 0.35 : 1) * q),
          (z -= L * q),
          ($ += z * q),
          ue.setFromAxisAngle(M, T * q),
          C.premultiply(ue),
          D === 1 && (C.slerp(w, 1 - Math.exp(-q * 10)), (T *= Math.exp(-q * 6))),
          $ <= b &&
            z < 0 &&
            (($ = b),
            D === 0
              ? ((D = 1),
                (z = 2.4),
                (T *= 0.4),
                Et(e, { x: R, y: 0, z: U }, 'clank', 0.85, 22),
                sf(n, R, U, Dt(i, 8, 5, 3), 0.4, 1.4, 0.45),
                n.burst(
                  { x: R, y: 0, z: U },
                  {
                    n: Dt(i, 8, 6, 3),
                    speed: 3,
                    up: 3,
                    life: 0.35,
                    size: 0.16,
                    c0: He,
                    c1: [0.2, 0.3, 0.4],
                    y: 0.3,
                  },
                ))
              : ((D = 2),
                (P = k),
                Et(e, { x: R, y: 0, z: U }, 'clank', 0.4, 18),
                sf(n, R, U, Dt(i, 4, 3, 1), 0.3, 1.1, 0.35))));
      else {
        const O = k - P;
        (C.slerp(w, 1 - Math.exp(-q * 12)),
          ue.setFromAxisAngle(gs, 0.12 * Math.exp(-O * 4) * Math.sin(O * 16)),
          Mn.multiplyQuaternions(ue, C));
      }
      E *= Math.exp(-q * 2.5);
      const F = Nt(zc - 1.2, zc, k) * 0.9 * d;
      return (
        Fo.set(R, $ - F, U),
        go.set(d, d, d),
        c.setMatrixAt(0, Fs.compose(Fo, D === 2 ? Mn : C, go)),
        Qe(c, 0, E, 0, 0),
        Aa(c),
        k < zc
      );
    },
    dispose() {
      Jf(e, c);
    },
  });
}
function sm(e, t) {
  var $, U, z;
  const o = e.fx,
    s = Ss(e),
    a = m1(t),
    n = yl(a),
    i = Zn(a),
    l = Wi(t);
  ((l.revealing = !0), (l.at = o.time));
  const r = { x: t.pos.x, y: 0, z: t.pos.z };
  (U = ($ = t.model) == null ? void 0 : $.play) == null || U.call($, 'hit', 0.45);
  const c = Ho(Zf(), We('blade', e, a), 1, 9);
  c.material.uniforms.uMode.value = 2;
  const d = 3.4 * (t.grown || 1),
    p = Ho(Qf(), We('ground', e, a), 1, 3),
    f = p.material.uniforms;
  ((f.uKind.value = 4),
    (f.uK.value = 1.12),
    (f.uSeed.value = t0(0, Eo)),
    (f.uFill.value = 0),
    bl(p, 0, r.x, 0.045, r.z, 0, 2 * d * 1.12, 1, 2 * d * 1.12),
    Qe(p, 0, 1, 1, 1),
    (p.visible = !1),
    Aa(p),
    e.scene.add(c, p),
    Ca(t, 'head', A0, 2.1));
  const u = A0.clone();
  let h = 0.6,
    x = 0.8;
  const m = (z = o.camera) == null ? void 0 : z.position;
  if (m) {
    const T = m.x - r.x,
      D = m.z - r.z,
      P = Math.hypot(T, D) || 1;
    ((h = T / P), (x = D / P));
  }
  const v = x,
    y = -h,
    B = Math.random() < 0.5 ? 1 : -1,
    L = new W(u.x - v * 1.6 * B, u.y + 1.1, u.z - y * 1.6 * B),
    b = new W(u.x + v * 1.4 * B, u.y - 0.8, u.z + y * 1.4 * B);
  (Et(e, r, 'swordHit', 1, 30), Et(e, r, 'clank', 1, 30));
  let A = !1,
    w = !1,
    C = !1,
    M = 0;
  const R = 3.6;
  Yf(
    e,
    t,
    (T, D, P) => {
      var k, S, q, F;
      const E = o.time;
      if (((c.material.uniforms.uTime.value = E), (f.uTime.value = E), D < 0.32 && P > 0)) {
        const O = Nt(0, n2, D),
          _ = Nt(0.06, 0.3, D);
        (vt.lerpVectors(L, b, O),
          qo.lerpVectors(L, b, _),
          rp(c, 0, cp(o), qo.x, qo.y, qo.z, vt.x, vt.y, vt.z, 0.5 * (1 - _ * 0.6)),
          Qe(c, 0, 2.2 * (1 - Nt(0.15, 0.32, D)), 0, 0),
          (c.visible = !0));
      } else c.visible = !1;
      if (
        !A &&
        D >= n2 * 0.6 &&
        ((A = !0),
        (l.revealed = !0),
        (S = (k = t.model) == null ? void 0 : k.setHelm) == null || S.call(k, !1),
        P >= 1)
      ) {
        (Ca(t, 'head', A0, 2.1),
          om(e, t, A0.x, A0.y + 0.25, A0.z),
          o.flash({ x: A0.x, y: 0, z: A0.z }, 13625087, 40, 0.35, A0.y),
          o.burst(A0, {
            n: Dt(s, 26, 18, 10),
            speed: 9,
            up: 3,
            life: 0.4,
            size: 0.22,
            c0: He,
            c1: i,
            y: 0,
            grav: 4,
          }),
          o.glow(A0, { n: 2, size: 2.4, life: 0.25, c0: He, c1: i, y: 0, jitter: 0.1, a: 0.5 }),
          v1(e, r, 0.45, 18));
        const O = Dt(s, 34, 22, 12);
        for (let _ = 0; _ < O; _++) {
          const N = Math.random() * Eo,
            I = t0(1.2, 3.4);
          qn(
            e,
            A0.x + t0(-0.3, 0.3),
            A0.y + t0(-0.4, 0.3),
            A0.z + t0(-0.3, 0.3),
            Math.cos(N) * I,
            t0(0.8, 3),
            Math.sin(N) * I,
            t0(2.2, 3.6),
            t0(0.26, 0.36),
          );
        }
      }
      if (
        (!C &&
          D >= 0.38 &&
          ((C = !0),
          Ao(t) && ((F = (q = t.model) == null ? void 0 : q.play) == null || F.call(q, 'castUp', 1))),
        !w &&
          D >= 0.55 &&
          ((w = !0),
          (p.visible = !0),
          P >= 1 &&
            (Et(e, r, 'swordRing', 0.8, 30),
            Et(e, r, 'chime', 0.6, 26),
            s !== 'low' &&
              o.ring(r, {
                r0: 0.6,
                r1: d * 2.4,
                dur: 0.7,
                color: [a[0] * 1.1, a[1] * 1.1, a[2] * 1.1],
                width: 0.1,
              }),
            Ca(t, 'weaponTip', vt, 4),
            o.burst(vt, {
              n: Dt(s, 18, 12, 8),
              speed: 5,
              up: 3,
              life: 0.45,
              size: 0.22,
              c0: He,
              c1: i,
              y: 0,
              grav: 2,
            }),
            dp(e, Dt(s, 12, 8, 4), vt.x, vt.y - 0.3, vt.z, 1.6, 2, 3))),
        w)
      ) {
        const O = D - 0.55;
        ((f.uFill.value = 1 - Math.pow(1 - us(O / 0.35), 3)), (f.uAge.value = O - 0.4));
      }
      if (((f.uAlpha.value = P * (1 - Nt(R - 1.2, R, D))), D > 0.55 && D < 1.5 && P > 0))
        for (M += T * Dt(s, 40, 26, 14); M >= 1;) {
          M -= 1;
          const O = Math.random(),
            _ = E * 9 + O * 9,
            N = 1 + 0.4 * O;
          (o.sparks.emit(
            r.x + Math.cos(_) * N,
            0.2 + O * 3,
            r.z + Math.sin(_) * N,
            -Math.sin(_) * 3,
            t0(2, 4),
            Math.cos(_) * 3,
            t0(0.25, 0.4),
            t0(0.14, 0.22),
            0.03,
            O > 0.8 ? He : n,
            i,
            0.9,
            0.5,
            0,
          ),
            Math.random() < 0.18 &&
              qn(
                e,
                r.x + Math.cos(_) * N,
                0.3 + O * 2.5,
                r.z + Math.sin(_) * N,
                -Math.sin(_) * 2.2,
                t0(1, 2.5),
                Math.cos(_) * 2.2,
                t0(1.8, 2.6),
              ));
        }
      return D < R;
    },
    () => Jf(e, c, p),
  );
}
function i2(e, t, o) {
  const s = e.fx,
    a = Ss(e),
    n = m1(t),
    i = yl(n),
    l = Zn(n);
  let r = 0,
    c = !1;
  Yf(e, t, (d, p, f) => {
    if (p < o || f <= 0) return !0;
    const u = p - o;
    for (c || ((c = !0), Et(e, t.pos, 'whoosh', 0.8, 26)), r += d * Dt(a, 50, 32, 16); r >= 1;) {
      r -= 1;
      const h = Math.random(),
        x = -s.time * 12 + h * 12,
        m = 0.8 + 0.6 * (1 - h);
      (s.sparks.emit(
        t.pos.x + Math.cos(x) * m,
        0.1 + h * 3.2,
        t.pos.z + Math.sin(x) * m,
        Math.sin(x) * 4,
        t0(3, 5),
        -Math.cos(x) * 4,
        t0(0.2, 0.32),
        t0(0.12, 0.2),
        0.02,
        h > 0.75 ? He : i,
        l,
        0.9,
        0.6,
        0,
      ),
        Math.random() < 0.12 &&
          qn(
            e,
            t.pos.x + Math.cos(x) * m,
            0.4 + h * 2.4,
            t.pos.z + Math.sin(x) * m,
            Math.sin(x) * 2.6,
            t0(1.5, 3),
            -Math.cos(x) * 2.6,
            t0(1.6, 2.4),
          ));
    }
    return u < 0.7;
  });
}
function vp(e, t) {
  if (!Ao(t)) return;
  const o = Wi(t);
  !o.revealing && !o.revealed
    ? sm(e, t)
    : e.fx.time - o.at < 3
      ? i2(e, t, Math.max(0, 0.75 - (e.fx.time - o.at)))
      : i2(e, t, 0);
}
function am(e, t, o) {
  o && ((t == null ? void 0 : t.n) ?? 1) >= 1 && vp(e, o);
}
function nm(e, t) {
  vp(e, t);
}
function im(e, t, o) {
  var n, i, l, r;
  if (!Ao(t)) return;
  const s = Wi(t);
  if (
    (s.revealed
      ? (i = (n = t.model) == null ? void 0 : n.setHelm) == null || i.call(n, !1)
      : !s.revealing &&
        ap(t) &&
        ((s.wait += o),
        s.wait > 0.35 &&
          ((s.revealed = !0), (r = (l = t.model) == null ? void 0 : l.setHelm) == null || r.call(l, !1))),
    !e.near(t.pos, 28))
  )
    return;
  const a = e.fx;
  if (((s.glint += o * (s.revealed ? 2.2 : 1.4) * (a.budget < 0.5 ? 0.6 : 1)), s.glint >= 1)) {
    s.glint -= 1;
    const c = m1(t),
      d = Zn(c);
    (Ca(t, 'weaponTip', A0, 3.5),
      a.sparks.emit(
        A0.x + t0(-0.1, 0.1),
        A0.y + t0(-0.15, 0.1),
        A0.z + t0(-0.1, 0.1),
        0,
        t0(0.1, 0.4),
        0,
        t0(0.3, 0.5),
        t0(0.22, 0.32),
        0.02,
        He,
        d,
        0.9,
        0,
        0,
      ));
  }
  s.revealed &&
    ((s.petal += o * 1.3 * (a.budget < 0.5 ? 0.6 : 1)),
    s.petal >= 1 &&
      ((s.petal -= 1),
      Ca(t, 'head', A0, 2.1),
      qn(
        e,
        A0.x + t0(-0.3, 0.3),
        A0.y + t0(-0.6, 0),
        A0.z + t0(-0.3, 0.3),
        t0(-0.6, 0.6),
        t0(0, 0.5),
        t0(-0.6, 0.6),
        t0(2, 3),
        0.26,
      )));
}
function lm(e) {
  const t = e.fx;
  (t.keepMesh(Qf(), We('ground', e), !0),
    t.keepMesh(Zf(), We('blade', e), !0),
    t.keepMesh(lp(), We('steel', e), !0),
    t.keepMesh(ip(), fp(), !0));
}
const rm = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: nm, kcone: tm, khunt: J3, klanes: Z3, phase: am, tick: im, warm: lm },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Qs = Math.PI,
  Jt = Qs * 2,
  f0 = (e, t) => e + Math.random() * (t - e),
  ji = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  wo = (e, t, o) => {
    const s = ji((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Ka = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  st = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Te = (e) => !!e && !e.dead,
  y1 = (e) => {
    var t, o;
    try {
      return ((o = (t = e.world) == null ? void 0 : t.getTime) == null ? void 0 : o.call(t)) === 'night';
    } catch {
      return !1;
    }
  },
  Gi = new be(),
  yo = new _t(),
  l2 = new _t(),
  Ne = new W(),
  Wo = new W(),
  r2 = new W(),
  qs = new W(),
  R0 = new W(),
  Kr = new W(0, 1, 0),
  fn = new W(),
  yi = new W(),
  c2 = new W(),
  bi = new W(),
  Cc = new be(),
  ar = new hl(0, 0, 0, 'YXZ'),
  Da = new be().makeScale(0, 0, 0),
  b1 = B0.kim.rgb,
  td = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || b1;
  },
  ed = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || b1;
  },
  Jn = (e) => [e[0] * 0.32, e[1] * 0.3, e[2] * 0.24],
  Gt = [3, 2.9, 2.6],
  od = [0.8, 0.66, 0.47],
  ki = [0.56, 0.43, 0.29],
  sd = [0.34, 0.36, 0.43],
  Oi = [0.2, 0.22, 0.28];
function ft(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function Ki(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function io(e, t, o, s = 1.9) {
  var a;
  return Te(e) &&
    (a = e.model) != null &&
    a.getAnchor &&
    (e.model.getAnchor(t, o), Number.isFinite(o.x) && o.distanceToSquared(e.pos) < 100)
    ? o
    : o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
function Ml(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && t && t.dead && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function M1(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * Jt,
      p = f0(a, n),
      f = f0(0.3, 0.5),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + f0(-0.8, 1.2);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, f0(0.1, 0.17), 0.03, l, r, 1, 0, 0);
  }
}
function Pn(e, t, o, s, a, n, i = 1.4, l = 0.5, r = 1.2, c = 1.8, d = 0, p = 0) {
  const f = t ? sd : od,
    u = t ? Oi : ki;
  for (let h = 0; h < a; h++) {
    const x = Math.random() * Jt,
      m = Math.cos(x),
      v = Math.sin(x),
      y = n * Math.random();
    e.smoke.emit(
      o + m * y,
      f0(0.1, 0.45),
      s + v * y,
      m * f0(0.4, c) + d,
      f0(0.3, r),
      v * f0(0.4, c) + p,
      f0(0.7, 1.2),
      i * 0.5,
      i * 1.5,
      f,
      u,
      l,
      1.8,
      0.4,
    );
  }
}
const Ra = (e, t, o, s, a = 0.5, n = Gt, i = b1) =>
    e.sparks.emit(t, o, s, 0, 0, 0, 0.09, a, a * 0.3, n, i, 1, 0, 0),
  ad =
    xt +
    `
uniform float uLdr;
uniform vec3 uEl;
const vec3 WH = vec3(3.0, 2.9, 2.6);

vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }
`,
  cm = `
uniform vec2 uSize;
varying vec2 vQ; varying vec3 vI;
void main(){ vQ = position.xz * uSize; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fm =
    ad +
    `
uniform float uMode, uKind, uFill, uAge, uTime, uAlpha, uLend, uHw, uMid, uR, uLife;
varying vec2 vQ; varying vec3 vI;
void main(){
vec3 L = uEl;
vec3 g = vec3(0.0); float a = 0.0;
if (uMode < 0.5){

float al = vQ.y + uMid, sd = vQ.x, as = abs(sd), hw = uHw;
float ex = fwidth(sd) * 1.2 + 0.002, ea = fwidth(al) * 1.2 + 0.002;
float inS = 1.0 - smoothstep(hw - ex, hw, as);
float inA = smoothstep(-0.4 - ea, -0.4, al) * (1.0 - smoothstep(uLend - ea, uLend, al));
float inside = inS * inA;
float intro = min(1.0, uFill * 9.0);
float pre = uAge < 0.0 ? 1.0 : exp(-uAge * 9.0);
float lw = 0.065 + 0.025 * uKind;

float sideL = (1.0 - smoothstep(lw, lw + ex, abs(as - hw + lw))) * inA;
float endL = (1.0 - smoothstep(lw, lw + ea, abs(al - uLend + lw))) * inS;
float outA = smoothstep(-0.4, 1.0, al);
float back = (1.0 - smoothstep(0.2, 0.2 + ex, abs(as - hw - 0.13))) * inA * outA
+ (1.0 - smoothstep(0.2, 0.2 + ea, abs(al - uLend - 0.13))) * (1.0 - smoothstep(hw + 0.33, hw + 0.33 + ex, as));
float pulse = 0.82 + 0.18 * sin(uTime * 15.0 + vI.x);
g += L * (sideL + endL) * pulse * (0.3 + 0.05 * uKind) * pre * intro;
a += (back * 0.55 + (sideL + endL) * 0.7) * pre * intro;
if (uAge < 0.0){
float f = uFill;

float reach = (uKind > 0.5 ? smoothstep(0.0, 0.45, f) : smoothstep(0.0, 0.8, f)) * (uLend + 0.5) - 0.4;
float done = 1.0 - smoothstep(reach - ea * 2.0, reach, al);
float front = (1.0 - smoothstep(0.0, 0.14 + ea, abs(al - reach))) * step(0.02, f) * step(reach, uLend - 0.05);

float q = (al + as * 0.9) / 1.7 - uTime * (1.0 + 2.6 * f);
float cf = fract(q);
float chev = smoothstep(0.0, 0.05, cf) * (1.0 - smoothstep(0.13, 0.2, cf)) * (1.0 - smoothstep(hw * 0.72, hw * 0.88, as)) * smoothstep(0.3, 1.4, al);
float n = vnoise(vec2(al * 0.8, sd * 1.7) + vI.x);
g += inside * (L * 0.006 + L * done * (0.008 + 0.014 * f) * (0.7 + 0.6 * n) + L * chev * done * (0.05 + 0.06 * f) + mix(L, WH, 0.5) * front * 0.18);
a += inside * (0.16 + 0.16 * f + done * 0.08 + chev * done * 0.22 + front * 0.2) * intro;
if (uKind > 0.5){

float tw = 0.045 + 0.09 * f;
float core = (1.0 - smoothstep(tw, tw + ex, as)) * done;
float halo = exp(-as * as / (0.05 + 0.25 * f)) * done;
float flick = 0.85 + 0.15 * sin(uTime * 37.0 + al * 2.3);
g += (WH * core * (0.12 + 0.24 * f) + L * halo * (0.01 + 0.025 * f)) * flick;
a += core * 0.5;
}
} else {

float fl = exp(-uAge * 16.0) * (0.35 + 0.65 * uKind);
float cool = exp(-uAge * (uKind > 0.5 ? 1.1 : 2.6));
float n = vnoise(vec2(al * 1.3, sd * 3.0) + vI.x);
float sw = (uKind > 0.5 ? 0.42 : 0.1) * (0.75 + 0.5 * n);
float trench = (1.0 - smoothstep(sw, sw + 0.08 + ex, as)) * inA;
float lip = (1.0 - smoothstep(0.0, 0.05 + ex, abs(as - sw - 0.06))) * inA * uKind;
float sparkle = step(0.86, vnoise(vec2(al * 5.0, sd * 9.0) + vI.x * 3.0)) * trench;
g += inside * WH * fl * 0.16 + L * sparkle * 0.35 * cool;
a += (trench * (0.3 + 0.25 * uKind) + lip * 0.25) * cool + inside * fl * 0.1;
}
} else {

float d = length(vQ) / uR;
if (d > 1.2 || vI.x < 0.0) discard;
float e = fwidth(d) * 1.2 + 0.002;
float u = vI.x, age = vI.y, sd = vI.z;
float inside = 1.0 - smoothstep(1.0 - e, 1.0, d);
if (age < 0.0){
float intro = smoothstep(0.0, 0.08, u);
float pulse = 0.8 + 0.2 * sin(uTime * 14.0 + sd * 6.0);
float line = 1.0 - smoothstep(0.035, 0.035 + e, abs(d - 0.965));
float back = 1.0 - smoothstep(0.075, 0.075 + e, abs(d - 1.075));
float r1 = 1.0 - smoothstep(0.014, 0.014 + e, abs(d - 0.64));
float r2 = 1.0 - smoothstep(0.014, 0.014 + e, abs(d - 0.32));
float bull = 1.0 - smoothstep(0.08, 0.08 + e, d);

float c = cos(sd * 6.0 + uTime * 0.3), s = sin(sd * 6.0 + uTime * 0.3);
vec2 pq = abs(mat2(c, -s, s, c) * vQ / uR);
float tick = (1.0 - smoothstep(0.02, 0.02 + e, min(pq.x, pq.y))) * smoothstep(0.7, 0.72, d) * (1.0 - smoothstep(0.9, 0.92, d));

float done = 1.0 - smoothstep(u - e, u, d);
float front = (1.0 - smoothstep(0.0, 0.03 + e, abs(d - u))) * step(0.05, u);
g += L * (line * pulse * 0.34 + (r1 + r2) * 0.1 + tick * 0.2 + bull * 0.18) + inside * (L * (0.006 + 0.012 * done) + mix(L, WH, 0.4) * front * 0.16);
a += back * 0.55 + line * 0.7 + inside * (0.12 + 0.12 * u + done * 0.14 + front * 0.2) + (r1 + r2 + tick + bull) * 0.3;
g *= intro; a *= intro;
} else {
float fl = exp(-age * 16.0);
float fade = 1.0 - smoothstep(uLife - 0.6, uLife, age);
float wr = min(1.0, age / 0.08);
float wave = (1.0 - smoothstep(0.0, 0.06 + e, abs(d - wr))) * inside * exp(-age * 6.0);
g += WH * inside * fl * 0.12 + L * wave * 0.45;
a += wave * 0.3;

float n = vnoise(vQ / uR * 3.5 + sd * 13.0);
float churn = 1.0 - smoothstep(0.5, 0.95, d + (n - 0.5) * 0.35);
float pock = step(0.7, vnoise(vQ / uR * 9.0 + sd * 7.0)) * churn;
a += (churn * 0.26 + pock * 0.2 + inside * 0.1 * fl) * fade;
}
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  dm = `
varying vec2 vUv; varying vec3 vI;
void main(){ vUv = uv; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  um =
    ad +
    `
uniform float uAlpha;
varying vec2 vUv; varying vec3 vI;
void main(){
float k = vI.x * uAlpha;
if (k <= 0.002) discard;
float x = abs(vUv.x - 0.5) * 2.0;
float along = mix(vI.y, 1.0, vUv.y) * smoothstep(1.0, 0.97, vUv.y);
float core = 1.0 - smoothstep(0.1, 0.32, x);
float halo = 1.0 - x; halo *= halo;
vec3 col = mix(uEl * 0.55, WH, core);
float m = k * along;
gl_FragColor = premul(col * (core * 0.9 + halo * 0.35) * m, halo * 0.3 * m * vI.z);
}`,
  hm = `
attribute vec3 acol;
varying vec3 vN, vC, vI; varying float vY;
void main(){
vC = acol; vI = instanceColor; vY = position.y;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
}`,
  pm =
    ad +
    `
uniform vec3 uSun;
varying vec3 vN, vC, vI; varying float vY;
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
void main(){
if (vI.y < 0.999){
float b = bayer2(gl_FragCoord.xy * 0.5) * 0.25 + bayer2(gl_FragCoord.xy);
if (b >= vI.y) discard;
}
float ln = length(vN);
vec3 N = (ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0)) * (gl_FrontFacing ? 1.0 : -1.0);
float ndl = dot(N, uSun);
float lit = 0.5 + 0.38 * smoothstep(-0.1, 0.1, ndl) + 0.22 * smoothstep(0.55, 0.65, ndl);
vec3 col = vC * lit;
float head = 1.0 - smoothstep(0.14, 0.2, vY);
col += uEl * vI.x * (0.1 + 0.6 * head);
gl_FragColor = vec4(ldr(col), 1.0);
}`,
  xm = () => new Zt(),
  mm = {
    mark: {
      vs: cm,
      fs: fm,
      decal: 1,
      u: () => ({
        uSize: xm(),
        uMode: 0,
        uKind: 0,
        uFill: 0,
        uAge: -1,
        uLend: 10,
        uHw: 1,
        uMid: 5,
        uR: 1,
        uLife: 1.6,
      }),
    },
    streak: { vs: dm, fs: um, side: bt, u: () => ({}) },
    arrow: { vs: hm, fs: pm, opaque: 1, side: bt, u: () => ({ uSun: new W(-0.45, 0.8, 0.4).normalize() }) },
  },
  vm = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function we(e, t, o = b1) {
  const s = mm[e],
    a = {
      uLdr: { value: t && Ka(t) === 'low' ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return new U0({
    uniforms: a,
    vertexShader: s.vs,
    fragmentShader: s.fs,
    transparent: !s.opaque,
    depthWrite: !!s.opaque,
    side: s.side ?? Yn,
    ...(s.opaque ? {} : vm),
    ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
const f2 = new Map(),
  z1 = (e, t) => {
    let o = f2.get(e);
    return (o || ((o = t()), f2.set(e, o)), o);
  },
  C1 = new Qt(new W(), 1e5),
  nd = () =>
    z1('plane', () => {
      const e = new re(1, 1).rotateX(-Qs / 2);
      return ((e.boundingSphere = C1), e);
    }),
  ti = () =>
    z1('streak', () => {
      const e = new re(1, 1).translate(0, 0.5, 0);
      return ((e.boundingSphere = C1), e);
    });
function wm(e) {
  const t = [],
    o = [],
    s = [];
  for (const [n, i] of e) {
    const l = n.index ? n.toNonIndexed() : n;
    l.attributes.normal || l.computeVertexNormals();
    const r = l.attributes.position.array,
      c = l.attributes.normal.array;
    for (let d = 0; d < r.length; d += 3)
      (t.push(r[d], r[d + 1], r[d + 2]),
        o.push(c[d], c[d + 1], c[d + 2]),
        s.push(Array.isArray(i) ? i[0] : i.r, Array.isArray(i) ? i[1] : i.g, Array.isArray(i) ? i[2] : i.b));
    (l !== n && l.dispose(), n.dispose());
  }
  const a = new is();
  return (
    a.setAttribute('position', new P0(t, 3)),
    a.setAttribute('normal', new P0(o, 3)),
    a.setAttribute('acol', new P0(s, 3)),
    (a.boundingSphere = C1),
    a
  );
}
function d2(e, t, o, s) {
  const a = new is();
  return (
    a.setAttribute('position', new P0([...e, ...t, ...o, ...e, ...o, ...s], 3)),
    a.computeVertexNormals(),
    a
  );
}
const ym = [0.78, 0.8, 0.84],
  bm = [0.26, 0.15, 0.08],
  Mm = [0.62, 0.07, 0.06],
  wp = [0.94, 0.92, 0.86],
  yp = [0.17, 0.11, 0.07],
  ei = (e) =>
    z1('arrow' + e, () => {
      const t = st(e, 6, 5, 4),
        o = new Dn(0.068, 0.17, 4, 1).rotateX(Qs).translate(0, 0.085, 0).scale(1, 1, 0.42),
        s = new To(0.034, 0.03, 0.06, t, 1, !0).translate(0, 0.19, 0),
        a = new To(0.025, 0.025, 0.79, t, 1, !0).translate(0, 0.58, 0),
        n = [
          [o, ym],
          [s, Mm],
          [a, bm],
        ];
      for (let i = 0; i < 3; i++) {
        const l = (i / 3) * Jt,
          r = Math.cos(l),
          c = Math.sin(l),
          d = (p, f) => [r * p, f, c * p];
        (n.push([d2(d(0.02, 0.72), d(0.09, 0.78), d(0.098, 0.87), d(0.02, 0.87)), yp]),
          n.push([d2(d(0.02, 0.87), d(0.098, 0.87), d(0.094, 0.97), d(0.02, 0.985)), wp]));
      }
      return wm(n);
    }),
  zm = () =>
    z1('feather', () => {
      const e = [],
        t = [],
        s = (n) => {
          const i = n / 7;
          return {
            y: i - 0.5,
            w: 0.13 * Math.pow(Math.sin(Qs * Math.min(1, i * 1.08)), 0.7) + 0.004,
            z: 0.07 * i * i,
            c: i > 0.6 ? yp : wp,
          };
        };
      for (let n = 0; n < 7; n++) {
        const i = s(n),
          l = s(n + 1);
        for (const r of [-1, 1]) {
          const c = r > 0 ? 1 : 0.8,
            d = [
              [0, i.y, i.z],
              [r * i.w * c, i.y + 0.03, i.z + 0.01],
              [r * l.w * c, l.y + 0.03, l.z + 0.01],
              [0, l.y, l.z],
            ];
          for (const p of [0, 1, 2, 0, 2, 3]) (e.push(...d[p]), t.push(...(p < 2 ? i.c : l.c)));
        }
      }
      e.push(
        -0.008,
        -0.62,
        0,
        0.008,
        -0.62,
        0,
        0.008,
        -0.5,
        0,
        -0.008,
        -0.62,
        0,
        0.008,
        -0.5,
        0,
        -0.008,
        -0.5,
        0,
      );
      for (let n = 0; n < 6; n++) t.push(0.85, 0.82, 0.7);
      const a = new is();
      return (
        a.setAttribute('position', new P0(e, 3)),
        a.setAttribute('acol', new P0(t, 3)),
        a.computeVertexNormals(),
        (a.boundingSphere = C1),
        a
      );
    });
function Ze(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, Da), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const tt = (e, t, o, s, a) => {
    const n = e.instanceColor.array;
    ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
  },
  oi = (...e) => {
    for (const t of e) t && ((t.instanceMatrix.needsUpdate = !0), (t.instanceColor.needsUpdate = !0));
  },
  zl = (e, ...t) => {
    for (const o of t) o && (e.scene.remove(o), o.material.dispose(), o.isInstancedMesh && o.dispose());
  };
function lo(e, t, o, s, a, n, i, l, r, c = 0) {
  (r2.set(n, i, l).normalize(),
    yo.setFromUnitVectors(Kr, r2),
    l2.setFromAxisAngle(Kr, c),
    yo.multiply(l2),
    Ne.set(o, s, a),
    Wo.set(r, r, r),
    e.setMatrixAt(t, Gi.compose(Ne, yo, Wo)));
}
function ae(e, t, o, s, a, n, i, l, r, c) {
  var p;
  if ((yi.set(i - s, l - a, r - n), yi.lengthSq() < 1e-6 || c <= 0)) {
    e.setMatrixAt(t, Da);
    return;
  }
  const d = (p = o.fx.camera) == null ? void 0 : p.position;
  (bi.set((s + i) / 2, (a + l) / 2, (n + r) / 2),
    d ? bi.subVectors(d, bi) : bi.set(0, 1, 1),
    fn.crossVectors(yi, bi),
    fn.lengthSq() < 1e-8 && fn.set(1, 0, 0),
    fn.normalize().multiplyScalar(c),
    c2.crossVectors(fn, yi).normalize(),
    Cc.makeBasis(fn, yi, c2),
    Cc.setPosition(s, a, n),
    e.setMatrixAt(t, Cc));
}
function bp(e, t, o, s, a, n, i) {
  const l = o.length,
    r = Ze(nd(), we('mark', e, t), l, i),
    c = r.material.uniforms,
    d = -1,
    p = a + 0.9,
    f = p - d,
    u = (d + p) / 2,
    h = s.w + 1.6;
  (c.uSize.value.set(h, f),
    (c.uMode.value = 0),
    (c.uKind.value = n),
    (c.uLend.value = a),
    (c.uHw.value = s.w / 2),
    (c.uMid.value = u));
  for (let x = 0; x < l; x++) {
    const [m, v] = o[x];
    (yo.setFromAxisAngle(Kr, Math.atan2(m, v)),
      Ne.set(s.x + m * u, 0.05 + i * 0.002, s.z + v * u),
      Wo.set(h, 1, f),
      r.setMatrixAt(x, Gi.compose(Ne, yo, Wo)),
      tt(r, x, f0(0, 30), 0, 0));
  }
  return (oi(r), r);
}
const Cm = 0.07,
  u2 = 0.14,
  Ac = 3.2,
  nr = 1.5,
  Rc = 0.45;
function Am(e, t, o) {
  var q, F;
  const s = e.fx,
    a = Ka(e),
    n = td(t.el),
    i = Jn(n),
    l = y1(e),
    r = pl(t),
    [c, d] = r[0],
    p = t.len + 0.5,
    f = t.w / 2,
    u = d,
    h = -c,
    x = { x: t.x, y: 0, z: t.z },
    m = bp(e, n, r, t, p, 1, 3),
    v = m.material.uniforms,
    y = Ze(ti(), we('streak', e, n), 2, 8),
    B = Ze(ei(a), we('arrow', e, n), 1, 6);
  (e.scene.add(m, y, B),
    (B.visible = !1),
    Te(o) && ((F = (q = o.model) == null ? void 0 : q.play) == null || F.call(q, 'cast', t.t + 0.3)),
    ft(e, x, 'swordQi', 0.45, 26));
  const L = t.t - Cm,
    b = L + u2,
    A = b + nr + Rc + 0.3,
    w = new W(t.x + c * (p + 0.5), 0, t.z + d * (p + 0.5)),
    C = new W(),
    M = new W(),
    R = f0(0, Jt);
  let $ = !1,
    U = !1,
    z = !1,
    T = !1,
    D = 0,
    P = 0,
    E = 0;
  const k = y.material.uniforms,
    S = B.material.uniforms;
  Ml(
    e,
    o,
    (O, _, N) => {
      var H, j;
      const I = s.time;
      ((v.uTime.value = I), (k.uTime.value = I), (S.uTime.value = I));
      const g = ji(_ / t.t);
      if (
        ((v.uFill.value = g),
        (v.uAge.value = _ >= t.t ? _ - t.t : -1),
        (v.uAlpha.value = N * (1 - wo(A - 0.7, A, _))),
        (k.uAlpha.value = N),
        !z &&
          _ >= t.t - 0.25 &&
          ((z = !0),
          Te(o) &&
            N >= 1 &&
            ((j = (H = o.model) == null ? void 0 : H.play) == null || j.call(H, 'attack', 0.7))),
        _ < L)
      ) {
        if ((io(o, 'arrow', M, 1.9), N > 0)) {
          const G = wo(0, 0.42, g);
          for (
            ae(
              y,
              0,
              e,
              M.x,
              M.y,
              M.z,
              M.x + (w.x - M.x) * G,
              M.y + (w.y - M.y) * G,
              M.z + (w.z - M.z) * G,
              0.04 + 0.06 * g,
            ),
              tt(y, 0, (0.15 + 0.45 * g) * (0.85 + 0.15 * Math.sin(I * 40)), 0.5 + 0.5 * g, 0.8),
              Math.random() < 0.3 + 0.5 * g && M1(s, M.x, M.y, M.z, 1.2, 3.2, 1, Gt, n),
              Ra(s, M.x, M.y, M.z, 0.16 + 0.3 * g * g),
              !T &&
                _ >= t.t - 0.4 &&
                ((T = !0),
                ft(e, x, 'swordRing', 0.7, 26),
                s.glow(M, { n: 1, size: 1.6, life: 0.25, c0: Gt, c1: n, y: 0, jitter: 0, a: 0.4 })),
              P += O * st(a, 22, 14, 7) * g;
            P >= 1;
          ) {
            P -= 1;
            const V = f0(0.5, p),
              X = f0(-1, 1) * f;
            s.smoke.emit(
              t.x + c * V + u * X,
              0.06,
              t.z + d * V + h * X,
              0,
              f0(1.6, 3.2),
              0,
              0.4,
              0.14,
              0.1,
              l ? Oi : ki,
              l ? Oi : ki,
              0.8,
              0,
              12,
              1,
            );
          }
        }
      } else if (!$) {
        (($ = !0), C.copy(M), C.y < 0.8 && (C.y = 1.6));
        const G = Math.hypot(w.x - C.x, w.z - C.z) || 1;
        ((E = Math.atan2(C.y, G)),
          N >= 1 &&
            ((B.visible = !0),
            ft(e, x, 'arrow', 1, 30),
            ft(e, x, 'whoosh', 1, 30),
            ft(e, x, 'hawk', 0.5, 30),
            Ki(e, x, 0.35, 16),
            s.burst(C, {
              n: st(a, 20, 14, 8),
              speed: 6,
              up: 1,
              life: 0.35,
              size: 0.22,
              c0: Gt,
              c1: i,
              y: 0,
              grav: 2,
              floor: 0,
            }),
            s.glow(C, { n: 2, size: 2.6, life: 0.22, c0: Gt, c1: n, y: 0, jitter: 0, a: 0.5 }),
            Pn(s, l, t.x, t.z, st(a, 8, 5, 3), 0.6, 1.4, 0.45, 0.8, 1.2, -c * 2.5, -d * 2.5)));
      }
      if ($ && N > 0) {
        const G = ji((_ - L) / u2),
          V = C.x + (w.x - C.x) * G,
          X = C.y + (w.y - C.y) * G,
          Q = C.z + (w.z - C.z) * G;
        if (_ < b)
          (qs.subVectors(C, w).normalize(),
            lo(B, 0, V, X, Q, qs.x, qs.y, qs.z, Ac, R + _ * 30),
            tt(B, 0, 2.2, 1, 0),
            ae(y, 0, e, 0, 0, 0, 0, 0, 0, 0),
            ae(y, 1, e, C.x, C.y, C.z, V, X, Q, 0.42),
            tt(y, 1, 1.4, 0, 0.5));
        else {
          const s0 = _ - b;
          if (!U && ((U = !0), N >= 1)) {
            const mt = { x: w.x, y: 0, z: w.z };
            (ft(e, mt, 'stab', 0.9, 26),
              ft(e, mt, 'boom', 0.45, 26),
              e.near(mt, 9) ? e.fx.addShake(0.45) : Ki(e, x, 0.25, 18),
              s.burst(mt, {
                n: st(a, 24, 16, 10),
                speed: 7,
                up: 6,
                life: 0.5,
                size: 0.24,
                c0: Gt,
                c1: i,
                y: 0.3,
              }),
              Pn(s, l, w.x, w.z, st(a, 16, 10, 6), 0.8, 2.2, 0.55, 2.2, 2.6, c * 3, d * 3),
              a === 'high' && s.rocks(mt, { n: 5, speed: 5, up: 7, scale: 0.22, r: 0.5 }));
          }
          const d0 = E + (0.62 - E) * wo(0, 0.07, s0),
            i0 = 0.14 * Math.exp(-s0 * 5) * Math.sin(s0 * 46),
            v0 = Math.cos(d0),
            x0 = -c * v0 + u * i0,
            k0 = Math.sin(d0),
            G0 = -d * v0 + h * i0,
            lt = Math.hypot(x0, k0, G0),
            Ot = 0.24 * Ac;
          (lo(B, 0, w.x - (x0 / lt) * Ot, (-k0 / lt) * Ot, w.z - (G0 / lt) * Ot, x0, k0, G0, Ac, R),
            tt(B, 0, 2.2 * Math.exp(-s0 * 2.5) + 0.15, 1 - wo(nr, nr + Rc, s0), 0),
            s0 > nr + Rc && (B.visible = !1),
            s0 < 0.6 &&
              Math.random() < O * 8 &&
              Ra(s, w.x + (x0 / lt) * 0.4, (k0 / lt) * 0.4 + 0.1, w.z + (G0 / lt) * 0.4, 0.3),
            ae(y, 0, e, 0, 0, 0, 0, 0, 0, 0),
            ae(y, 1, e, C.x, C.y, C.z, w.x, 0.15, w.z, 0.42 * (1 + s0 * 2)),
            tt(y, 1, 1.4 * Math.exp(-s0 * 7), 0, 0.5));
        }
        const e0 = Math.hypot(V - C.x, Q - C.z),
          o0 = st(a, 0.2, 0.26, 0.34);
        if (N >= 1)
          for (; D < e0;) {
            const s0 = D / (Math.hypot(w.x - C.x, w.z - C.z) || 1),
              d0 = C.x + (w.x - C.x) * s0,
              i0 = C.y + (w.y - C.y) * s0,
              v0 = C.z + (w.z - C.z) * s0;
            for (let x0 = 0; x0 < 2; x0++) {
              const k0 = D * 1.25 + x0 * Qs,
                G0 = 0.55,
                lt = Math.cos(k0),
                Ot = Math.sin(k0),
                mt = u * lt * G0,
                Ts = Ot * G0,
                Pu = h * lt * G0;
              s.sparks.emit(
                d0 + mt,
                Math.max(0.15, i0 + Ts),
                v0 + Pu,
                mt * 1.6,
                Ts * 1.6 + 0.3,
                Pu * 1.6,
                f0(0.5, 0.75),
                0.34,
                0.08,
                x0 ? Gt : n,
                i,
                1,
                1.5,
                0,
              );
            }
            if (Math.random() < st(a, 1, 0.7, 0.4))
              for (const x0 of [-1, 1]) {
                const k0 = x0 * f0(0.4, f);
                s.smoke.emit(
                  t.x + c * D + u * k0,
                  0.2,
                  t.z + d * D + h * k0,
                  u * x0 * f0(2.5, 5.5) + c * 1.5,
                  f0(1.2, 3),
                  h * x0 * f0(2.5, 5.5) + d * 1.5,
                  f0(0.7, 1.1),
                  0.7,
                  2,
                  l ? sd : od,
                  l ? Oi : ki,
                  0.5,
                  2.2,
                  1,
                );
              }
            D += o0;
          }
        if (_ >= t.t && _ < t.t + 1.2 && Math.random() < O * st(a, 14, 9, 5)) {
          const s0 = f0(0.5, p);
          Ra(s, t.x + c * s0 + u * f0(-0.3, 0.3), 0.1, t.z + d * s0 + h * f0(-0.3, 0.3), 0.22);
        }
      } else $ || tt(B, 0, 0, 0, 0);
      return (N <= 0 && (B.visible = !1), oi(y, B), _ < A);
    },
    () => zl(e, m, y, B),
  );
}
const Rm = 0.05,
  h2 = 0.12,
  Mi = 2.1,
  ir = 1,
  Lc = 0.3;
function Lm(e, t, o) {
  var z, T;
  const s = e.fx,
    a = Ka(e),
    n = td(t.el),
    i = Jn(n),
    l = y1(e),
    r = pl(t),
    c = r.length,
    d = !!t.again,
    p = t.len + 0.5,
    f = { x: t.x, y: 0, z: t.z },
    u = bp(e, n, r, t, p, 0, d ? 4 : 3),
    h = u.material.uniforms,
    x = Ze(ei(a), we('arrow', e, n), c, 6),
    m = a === 'low' ? null : Ze(ti(), we('streak', e, n), c, 8);
  (e.scene.add(u, x), m && ((m.visible = !1), e.scene.add(m)));
  const v = d ? 0.2 : 0;
  !d && Te(o) && ((T = (z = o.model) == null ? void 0 : z.play) == null || T.call(z, 'attack', t.t / 0.36));
  const y = t.t - Rm,
    B = y + h2,
    L = B + ir + Lc + 0.4,
    b = r.map(([D, P]) => ({
      dx: D,
      dz: P,
      roll: f0(0, Jt),
      x0: 0,
      y0: 0,
      z0: 0,
      pitch0: 0,
      ph: f0(0, Jt),
      ex: t.x + D * (p - 0.45),
      ez: t.z + P * (p - 0.45),
    }));
  let A = !d,
    w = !1,
    C = !1,
    M = 0;
  const R = m ? m.material.uniforms : null,
    $ = x.material.uniforms,
    U = (D, P, E, k, S, q, F, O, _) => {
      m && (ae(m, D, e, P, E, k, S, q, F, O), tt(m, D, _, 0, 0.4));
    };
  Ml(
    e,
    o,
    (D, P, E) => {
      var q, F;
      const k = s.time;
      ((h.uTime.value = k), ($.uTime.value = k), R && ((R.uTime.value = k), (R.uAlpha.value = E)));
      const S = ji(P / t.t);
      if (
        ((h.uFill.value = S),
        (h.uAge.value = P >= t.t ? P - t.t : -1),
        (h.uAlpha.value = E * (1 - wo(L - 0.6, L, P))),
        !A &&
          P >= v &&
          ((A = !0),
          Te(o) &&
            E >= 1 &&
            ((F = (q = o.model) == null ? void 0 : q.play) == null ||
              F.call(q, 'attack2', (t.t - v) / 0.36))),
        P < y)
      ) {
        io(o, 'bow', R0, 1.7);
        const O = wo(v + 0.05, v + 0.35, P);
        for (let _ = 0; _ < c; _++) {
          const N = b[_],
            I = 0.6 * Mi;
          ((N.x0 = R0.x + N.dx * I),
            (N.y0 = R0.y + 0.05),
            (N.z0 = R0.z + N.dz * I),
            lo(x, _, N.x0, N.y0, N.z0, -N.dx, -0.06, -N.dz, Mi, N.roll),
            tt(x, _, 0.4 + 1.1 * S, O * E, 0));
        }
        if (E > 0 && O > 0.5) {
          const _ = b[(Math.random() * c) | 0];
          for (
            Math.random() < 0.6 && Ra(s, _.x0, _.y0, _.z0, 0.2 + 0.25 * S),
              !d && Math.random() < 0.5 && M1(s, R0.x, R0.y, R0.z, 1, 2.4, 1, Gt, n),
              M += D * (d ? 8 : 14) * S * s.budget;
            M >= 1;
          ) {
            M -= 1;
            const N = b[(Math.random() * c) | 0],
              I = f0(0.6, p * S);
            s.sparks.emit(
              t.x + N.dx * I,
              0.12,
              t.z + N.dz * I,
              0,
              f0(0.8, 1.8),
              0,
              f0(0.4, 0.7),
              f0(0.09, 0.14),
              0.02,
              n,
              i,
              1,
              0.8,
              -0.3,
            );
          }
        }
      } else {
        if (!w) {
          ((w = !0),
            E >= 1 &&
              (m && (m.visible = !0),
              ft(e, f, 'arrow', 1, 28),
              ft(e, f, 'whoosh', d ? 0.45 : 0.7, 28),
              Ki(e, f, d ? 0.15 : 0.25, 14),
              io(o, 'bow', R0, 1.7),
              s.burst(R0, {
                n: st(a, 14, 10, 6),
                speed: 5,
                up: 1,
                life: 0.3,
                size: 0.2,
                c0: Gt,
                c1: i,
                y: 0,
                grav: 2,
                floor: 0,
              })));
          for (const N of b)
            N.pitch0 = Math.atan2(Math.max(0.3, N.y0), Math.hypot(N.ex - N.x0, N.ez - N.z0) || 1);
        }
        const O = ji((P - y) / h2),
          _ = P - B;
        for (let N = 0; N < c; N++) {
          const I = b[N];
          if (E <= 0 || _ > ir + Lc) {
            (x.setMatrixAt(N, Da), U(N, 0, 0, 0, 0, 0, 0, 0, 0));
            continue;
          }
          if (_ < 0) {
            const g = I.x0 + (I.ex - I.x0) * O,
              H = I.y0 * (1 - O),
              j = I.z0 + (I.ez - I.z0) * O;
            (qs.set(I.x0 - I.ex, I.y0, I.z0 - I.ez).normalize(),
              lo(x, N, g, H, j, qs.x, qs.y, qs.z, Mi, I.roll + P * 25),
              tt(x, N, 1.5, 1, 0),
              U(N, I.x0, I.y0, I.z0, g, H, j, 0.24, 1.1));
          } else {
            const g = I.pitch0 + (0.66 - I.pitch0) * wo(0, 0.06, _),
              H = 0.16 * Math.exp(-_ * 6) * Math.sin(_ * 52 + I.ph),
              j = Math.cos(g),
              G = -I.dx * j + I.dz * H,
              V = Math.sin(g),
              X = -I.dz * j - I.dx * H,
              Q = Math.hypot(G, V, X),
              e0 = 0.22 * Mi;
            (lo(x, N, I.ex - (G / Q) * e0, (-V / Q) * e0, I.ez - (X / Q) * e0, G, V, X, Mi, I.roll),
              tt(x, N, 1.3 * Math.exp(-_ * 3) + 0.1, 1 - wo(ir, ir + Lc, _), 0),
              U(N, I.x0, I.y0, I.z0, I.ex, 0.15, I.ez, 0.24, 1.1 * Math.exp(-_ * 9)));
          }
        }
        if (!C && _ >= 0 && ((C = !0), E >= 1)) {
          ft(e, { x: b[c >> 1].ex, y: 0, z: b[c >> 1].ez }, 'stab', d ? 0.5 : 0.7, 24);
          for (const N of b) {
            const I = { x: N.ex, y: 0, z: N.ez };
            (s.burst(I, { n: st(a, 8, 6, 3), speed: 4, up: 4, life: 0.4, size: 0.18, c0: Gt, c1: i, y: 0.2 }),
              Pn(s, l, N.ex, N.ez, st(a, 5, 3, 2), 0.4, 1.5, 0.5, 1.4, 1.6, N.dx * 2, N.dz * 2));
          }
          for (const N of b)
            if (Math.hypot(e.player.pos.x - N.ex, e.player.pos.z - N.ez) < 3) {
              e.fx.addShake(0.2);
              break;
            }
        }
      }
      return (oi(x, m), P < L);
    },
    () => zl(e, u, x, m),
  );
}
function Sm(e, t, o) {
  t.n === 1 || t.nm === 'pierce' ? Am(e, t, o) : Lm(e, t, o);
}
const p2 = 0.24,
  lr = 1,
  Sc = 0.3,
  $m = 14,
  ma = 1.55,
  x2 = 1.6,
  dn = [0.44, 1.1],
  Tm = 0.45;
function Em(e, t, o) {
  var P, E;
  const s = e.fx,
    a = Ka(e),
    n = td(t.el),
    i = Jn(n),
    l = y1(e),
    r = t.pts,
    c = r.length,
    d = t.r,
    p = { x: t.x, y: 0, z: t.z },
    f = st(a, 5, 4, 3),
    u = st(a, 6, 4, 3),
    h = c * f,
    x = h + u * dn.length,
    m = Ze(nd(), we('mark', e, n), c, 3),
    v = m.material.uniforms;
  ((v.uMode.value = 1), (v.uR.value = d), v.uSize.value.set(2.4 * d, 2.4 * d), (v.uLife.value = x2));
  const y = Ze(ei(a), we('arrow', e, n), x, 6),
    B = Ze(ti(), we('streak', e, n), x, 8);
  e.scene.add(m, y, B);
  let L = 0,
    b = 0;
  for (const k of r) ((L += k[0]), (b += k[1]));
  ((L = L / c - t.x), (b = b / c - t.z));
  const A = Math.hypot(L, b) || 1;
  ((L /= A), (b /= A));
  const w = r.map(([k, S, q], F) => {
      let O = k - t.x,
        _ = S - t.z;
      const N = Math.hypot(O, _);
      N > 0.5 ? ((O /= N), (_ /= N)) : ((O = L), (_ = b));
      const I = [];
      for (let g = 0; g < f; g++) {
        const H = f0(0, Jt),
          j = (g === 0 ? 0.25 : Math.sqrt(Math.random())) * d * 0.78,
          G = f0(0.3, 0.5),
          V = f0(-0.15, 0.15);
        I.push({
          x: k + Math.cos(H) * j,
          z: S + Math.sin(H) * j,
          land: q + t.t - f0(0, 0.07) * (g ? 1 : 0),
          ax: -O * G + _ * V,
          az: -_ * G - O * V,
          roll: f0(0, Jt),
          ph: f0(0, Jt),
          hit: !1,
        });
      }
      return (
        tt(m, F, -1, -1, f0(0, 1)),
        { x: k, z: S, delay: q, rot: f0(0, Jt), arr: I, marked: !1, struck: !1 }
      );
    }),
    C = [];
  for (let k = 0; k < dn.length; k++)
    for (let S = 0; S < u; S++) {
      const q = L * 0.3 + f0(-0.18, 0.18),
        F = b * 0.3 + f0(-0.18, 0.18),
        O = Math.hypot(q, 1, F);
      C.push({
        t0: dn[k] + S * 0.015,
        vx: q / O,
        vy: 1 / O,
        vz: F / O,
        sp: f0(36, 44),
        roll: f0(0, Jt),
        x: 0,
        y: 0,
        z: 0,
        set: !1,
      });
    }
  let M = 0;
  for (const k of r) M = Math.max(M, k[2]);
  const R = M + t.t + Math.max(lr + Sc, x2) + 0.3;
  Te(o) && ((E = (P = o.model) == null ? void 0 : P.play) == null || E.call(P, 'castUp', 0.55));
  let $ = !1,
    U = -1,
    z = 0;
  const T = B.material.uniforms,
    D = y.material.uniforms;
  Ml(
    e,
    o,
    (k, S, q) => {
      var O, _;
      const F = s.time;
      for (
        v.uTime.value = F,
          T.uTime.value = F,
          D.uTime.value = F,
          v.uAlpha.value = q,
          T.uAlpha.value = q,
          !$ &&
            S >= dn[1] - 0.44 &&
            (($ = !0),
            Te(o) &&
              q >= 1 &&
              ((_ = (O = o.model) == null ? void 0 : O.play) == null || _.call(O, 'castUp', 0.55)));
        z < dn.length && S >= dn[z];
      )
        (q >= 1 &&
          (io(o, 'arrow', R0, 2.2),
          ft(e, p, 'arrow', 1, 28),
          ft(e, p, 'whoosh', 0.55, 28),
          s.burst(R0, {
            n: st(a, 10, 7, 4),
            speed: 4,
            up: 3,
            life: 0.3,
            size: 0.18,
            c0: Gt,
            c1: i,
            y: 0,
            grav: 2,
            floor: 0,
          })),
          z++);
      for (let N = 0; N < C.length; N++) {
        const I = C[N],
          g = S - I.t0,
          H = h + N;
        if (g < 0 || g > Tm || q <= 0) {
          (y.setMatrixAt(H, Da), ae(B, H, e, 0, 0, 0, 0, 0, 0, 0));
          continue;
        }
        I.set ||
          ((I.set = !0), io(o, 'arrow', R0, 2.2), (I.x = R0.x), (I.y = Math.max(1.4, R0.y)), (I.z = R0.z));
        const j = g * I.sp,
          G = I.x + I.vx * j,
          V = I.y + I.vy * j,
          X = I.z + I.vz * j;
        (lo(y, H, G, V, X, -I.vx, -I.vy, -I.vz, ma, I.roll), tt(y, H, 1, 1, 0));
        const Q = Math.min(j, 3.5);
        (ae(B, H, e, G - I.vx * Q, V - I.vy * Q, X - I.vz * Q, G, V, X, 0.16), tt(B, H, 0.9, 0, 0.3));
      }
      for (let N = 0; N < c; N++) {
        const I = w[N],
          g = S - I.delay;
        if (g < 0) continue;
        I.marked ||
          ((I.marked = !0),
          yo.setFromAxisAngle(Kr, I.rot),
          Ne.set(I.x, 0.05 + N * 0.002, I.z),
          Wo.set(2.4 * d, 1, 2.4 * d),
          m.setMatrixAt(N, Gi.compose(Ne, yo, Wo)));
        const H = m.instanceColor.array;
        if (
          (g < t.t ? ((H[N * 3] = g / t.t), (H[N * 3 + 1] = -1)) : ((H[N * 3] = 1), (H[N * 3 + 1] = g - t.t)),
          !I.struck && g >= t.t && ((I.struck = !0), q >= 1))
        ) {
          const j = { x: I.x, y: 0, z: I.z };
          (s.burst(j, { n: st(a, 14, 10, 6), speed: 6, up: 5, life: 0.45, size: 0.2, c0: Gt, c1: i, y: 0.3 }),
            Pn(s, l, I.x, I.z, st(a, 9, 6, 4), d * 0.6, 1.8, 0.5, 1.6, 2));
          const G = Math.hypot(e.player.pos.x - I.x, e.player.pos.z - I.z) < d + 3;
          (G ? e.fx.addShake(0.3) : Ki(e, j, 0.1, 12),
            (G || S - U > 0.2) &&
              ((U = S), ft(e, j, 'stab', G ? 0.8 : 0.5, 22), ft(e, j, 'boom', G ? 0.35 : 0.2, 22)));
        }
        for (let j = 0; j < f; j++) {
          const G = I.arr[j],
            V = N * f + j,
            X = S - (G.land - p2),
            Q = S - G.land;
          if (q <= 0 || X < 0 || Q > lr + Sc) {
            (y.setMatrixAt(V, Da), ae(B, V, e, 0, 0, 0, 0, 0, 0, 0));
            continue;
          }
          const e0 = Math.hypot(G.ax, 1, G.az),
            o0 = G.ax / e0,
            s0 = 1 / e0,
            d0 = G.az / e0;
          if (Q < 0) {
            const i0 = $m * (1 - X / p2),
              v0 = G.x + o0 * i0,
              x0 = s0 * i0,
              k0 = G.z + d0 * i0;
            (lo(y, V, v0, x0, k0, o0, s0, d0, ma, G.roll),
              tt(y, V, 0.9, 1, 0),
              ae(
                B,
                V,
                e,
                v0 + o0 * 4.2,
                x0 + s0 * 4.2,
                k0 + d0 * 4.2,
                v0 + o0 * ma,
                x0 + s0 * ma,
                k0 + d0 * ma,
                0.13,
              ),
              tt(B, V, 0.8, 0, 0.35));
          } else {
            G.hit ||
              ((G.hit = !0),
              q >= 1 &&
                a !== 'low' &&
                (j & 1) === 0 &&
                s.smoke.emit(G.x, 0.15, G.z, 0, 0.6, 0, 0.6, 0.4, 1, l ? sd : od, l ? Oi : ki, 0.5, 2, 0.5));
            const i0 = 0.12 * Math.exp(-Q * 6) * Math.sin(Q * 50 + G.ph),
              v0 = o0 + d0 * i0,
              x0 = d0 - o0 * i0,
              k0 = 0.24 * ma;
            (lo(y, V, G.x - v0 * k0, -s0 * k0, G.z - x0 * k0, v0, s0, x0, ma, G.roll),
              tt(y, V, 0.9 * Math.exp(-Q * 3), 1 - wo(lr, lr + Sc, Q), 0),
              ae(B, V, e, 0, 0, 0, 0, 0, 0, 0));
          }
        }
      }
      return (oi(m, y, B), S < R);
    },
    () => zl(e, m, y, B),
  );
}
const m2 = 0.72,
  $c = 1.12,
  v2 = 1.25,
  w2 = 7.2,
  y2 = 1.85,
  Tc = 1.3,
  b2 = 0.5;
function Bm(e, t) {
  if (!Te(t)) return;
  const o = e.fx,
    s = Ka(e),
    a = ed(t),
    n = Jn(a),
    i = t.grown || 1,
    l = { x: t.pos.x, y: 0, z: t.pos.z },
    r = t.rotY || 0,
    c = Math.sin(r),
    d = Math.cos(r),
    p = Ze(ei(s), we('arrow', e, a), 1, 6),
    f = Ze(zm(), we('arrow', e, a), 2, 6),
    u = Ze(ti(), we('streak', e, a), 1, 8);
  (e.scene.add(p, f, u), (p.visible = !1), (f.visible = !1), (u.visible = !1));
  const h = [-1, 1].map((A) => ({
      x: l.x + c * 2.2 * i + d * A * 0.9,
      z: l.z + d * 2.2 * i - c * A * 0.9,
      yaw: f0(0, Jt),
      ph: f0(0, Jt),
      wob: f0(2.2, 2.8),
      h: w2 + A * 0.6,
      sway: f0(0.5, 0.8),
      land: -1,
      s: f0(1.45, 1.7),
    })),
    x = new W();
  let m = !1,
    v = !1,
    y = !1,
    B = !1;
  const L = (A) => A.h / y2,
    b = v2 + Math.max(L(h[0]), L(h[1])) + Tc + b2 + 0.2;
  Ml(
    e,
    t,
    (A, w, C) => {
      var $, U;
      const M = o.time;
      if (
        ((p.material.uniforms.uTime.value = M),
        (u.material.uniforms.uTime.value = M),
        (u.material.uniforms.uAlpha.value = C),
        !m &&
          w >= m2 &&
          ((m = !0),
          io(t, 'arrow', x, 2.4),
          x.y < 1.2 && (x.y = 2.4),
          C >= 1 &&
            ((p.visible = !0),
            (u.visible = !0),
            ft(e, l, 'arrow', 1, 30),
            ft(e, l, 'whoosh', 0.6, 30),
            o.burst(x, {
              n: st(s, 10, 7, 4),
              speed: 4,
              up: 3,
              life: 0.3,
              size: 0.18,
              c0: Gt,
              c1: n,
              y: 0,
              grav: 2,
              floor: 0,
            }))),
        m && C > 0)
      ) {
        const z = w - m2;
        if (z < 0.45) {
          const T = x.y + z * 42;
          (lo(p, 0, x.x, T, x.z, 0, -1, 0, 1.5, z * 20),
            tt(p, 0, 1.2, 1, 0),
            ae(u, 0, e, x.x, Math.max(x.y, T - 5), x.z, x.x, T, x.z, 0.16),
            tt(u, 0, 1, 0, 0.3));
        } else ((p.visible = !1), (u.visible = !1));
      }
      if (!v && w >= $c && ((v = !0), C >= 1)) {
        ft(e, l, 'hawk', 0.8, 34);
        const z = { x: (h[0].x + h[1].x) / 2, y: w2 + 1.2, z: (h[0].z + h[1].z) / 2 };
        for (let T = 0; T < st(s, 18, 12, 7); T++) {
          const D = f0(0, Jt),
            P = f0(0.6, 2.4);
          o.sparks.emit(
            z.x,
            z.y,
            z.z,
            Math.cos(D) * P,
            f0(-0.5, 1.2),
            Math.sin(D) * P,
            f0(1, 1.8),
            f0(0.12, 0.2),
            0.05,
            Gt,
            [0.8, 0.78, 0.7],
            0.8,
            1.6,
            0.6,
          );
        }
      }
      (!y &&
        w >= $c + 0.25 &&
        ((y = !0),
        Te(t) && C >= 1 && ((U = ($ = t.model) == null ? void 0 : $.play) == null || U.call($, 'cast', 2))),
        !B &&
          w >= $c + 1.3 &&
          ((B = !0),
          Te(t) &&
            C >= 1 &&
            (io(t, 'arrow', R0, 1.9),
            ft(e, l, 'swordRing', 0.6, 26),
            o.glow(R0, { n: 2, size: 2, life: 0.3, c0: Gt, c1: a, y: 0, jitter: 0, a: 0.5 }))),
        y &&
          !B &&
          C > 0 &&
          Te(t) &&
          Math.random() < 0.5 &&
          (io(t, 'arrow', R0, 1.9), M1(o, R0.x, R0.y, R0.z, 0.8, 2, 1, Gt, a)));
      const R = w - v2;
      if (R >= 0 && C > 0) {
        f.visible = !0;
        for (let z = 0; z < 2; z++) {
          const T = h[z],
            D = L(T);
          if (R < D) {
            const P = T.h - R * y2 + 0.05,
              E = R * T.wob + T.ph,
              k = Math.sin(E) * T.sway;
            (ar.set(-Qs / 2 + Math.cos(E) * 0.55, T.yaw + R * 0.7, Math.sin(E) * 0.35),
              yo.setFromEuler(ar),
              Ne.set(T.x + Math.cos(T.yaw) * k, P + Math.abs(Math.cos(E)) * 0.15, T.z + Math.sin(T.yaw) * k),
              Wo.set(T.s, T.s, T.s),
              f.setMatrixAt(z, Gi.compose(Ne, yo, Wo)),
              tt(f, z, 0, 1, 0),
              Math.random() < A * 3 &&
                o.sparks.emit(
                  Ne.x,
                  Ne.y,
                  Ne.z,
                  0,
                  -0.3,
                  0,
                  0.6,
                  0.12,
                  0.02,
                  [1.4, 1.35, 1.2],
                  [0.4, 0.38, 0.32],
                  0.6,
                  0,
                  0,
                ));
          } else {
            T.land < 0 &&
              ((T.land = R),
              (T.lx = T.x + Math.cos(T.yaw) * Math.sin(D * T.wob + T.ph) * T.sway),
              (T.lz = T.z + Math.sin(T.yaw) * Math.sin(D * T.wob + T.ph) * T.sway));
            const P = R - D;
            (ar.set(-Qs / 2, T.yaw + D * 0.7, 0.08),
              yo.setFromEuler(ar),
              Ne.set(T.lx, 0.04, T.lz),
              Wo.set(T.s, T.s, T.s),
              f.setMatrixAt(z, Gi.compose(Ne, yo, Wo)),
              tt(f, z, 0, 1 - wo(Tc, Tc + b2, P), 0));
          }
        }
      }
      return (C <= 0 && ((p.visible = !1), (f.visible = !1), (u.visible = !1)), oi(p, f, u), w < b);
    },
    () => zl(e, p, f, u),
  );
}
const Ec = 0.88,
  M2 = 1.32,
  rr = 0.22,
  cr = 2,
  Bc = 0.4;
function Dm(e, t) {
  var L, b;
  if (!Te(t)) return;
  const o = e.fx,
    s = Ka(e),
    a = ed(t),
    n = Jn(a),
    i = t.grown || 1,
    l = y1(e),
    r = { x: t.pos.x, y: 0, z: t.pos.z },
    c = st(s, 14, 10, 7),
    d = 5.2 * i,
    p = 1.8,
    f = Ze(ei(s), we('arrow', e, a), c, 6),
    u = Ze(ti(), we('streak', e, a), c, 8);
  e.scene.add(f, u);
  const h = f0(0, Jt),
    x = [];
  for (let A = 0; A < c; A++) {
    const w = h + (A / c) * Jt,
      C = Math.cos(w),
      M = Math.sin(w);
    x.push({
      c: C,
      s: M,
      x: r.x + C * d,
      z: r.z + M * d,
      land: M2 + rr + A * 0.018,
      roll: f0(0, Jt),
      ph: f0(0, Jt),
      vx: C * 0.1 + f0(-0.06, 0.06),
      vz: M * 0.1 + f0(-0.06, 0.06),
      hit: !1,
    });
  }
  ((b = (L = t.model) == null ? void 0 : L.play) == null || b.call(L, 'castUp', 1.1),
    ft(e, r, 'swordQi', 0.7, 34));
  const m = new W();
  let v = !1,
    y = !1;
  const B = M2 + rr + c * 0.018 + cr + Bc + 0.2;
  Ml(
    e,
    t,
    (A, w, C) => {
      const M = o.time;
      if (
        ((f.material.uniforms.uTime.value = M),
        (u.material.uniforms.uTime.value = M),
        (u.material.uniforms.uAlpha.value = C),
        w < Ec && C > 0 && Te(t))
      ) {
        (io(t, 'arrow', R0, 2.4),
          Math.random() < 0.8 && M1(o, R0.x, R0.y, R0.z, 1.2, 3.5, st(s, 2, 1, 1), Gt, a),
          Ra(o, R0.x, R0.y, R0.z, 0.3 + 0.5 * w));
        for (let R = 0; R < st(s, 2, 1, 1); R++) {
          const $ = M * 5 + R * Qs + f0(-0.2, 0.2),
            U = 1.6 * i;
          o.sparks.emit(
            r.x + Math.cos($) * U,
            f0(0.1, 0.5),
            r.z + Math.sin($) * U,
            -Math.sin($) * 2,
            f0(2, 3.5),
            Math.cos($) * 2,
            f0(0.5, 0.8),
            f0(0.12, 0.18),
            0.03,
            a,
            n,
            1,
            0.5,
            0,
          );
        }
      }
      !v &&
        w >= Ec &&
        ((v = !0),
        io(t, 'arrow', m, 2.4),
        m.y < 1.2 && (m.y = 2.4),
        C >= 1 &&
          (ft(e, r, 'arrow', 1, 34),
          ft(e, r, 'whoosh', 0.9, 34),
          o.burst(m, {
            n: st(s, 18, 12, 7),
            speed: 5,
            up: 4,
            life: 0.35,
            size: 0.22,
            c0: Gt,
            c1: n,
            y: 0,
            grav: 2,
            floor: 0,
          })));
      for (let R = 0; R < c; R++) {
        const $ = x[R];
        if (C <= 0) {
          (f.setMatrixAt(R, Da), ae(u, R, e, 0, 0, 0, 0, 0, 0, 0));
          continue;
        }
        const U = w - Ec - R * 0.01,
          z = w - ($.land - rr),
          T = w - $.land;
        if (U >= 0 && U < 0.4) {
          const D = U * 44,
            P = Math.hypot($.vx, 1, $.vz),
            E = $.vx / P,
            k = 1 / P,
            S = $.vz / P,
            q = m.x + E * D,
            F = m.y + k * D,
            O = m.z + S * D;
          (lo(f, R, q, F, O, -E, -k, -S, p, $.roll),
            tt(f, R, 1.2, 1, 0),
            ae(
              u,
              R,
              e,
              q - E * Math.min(D, 4),
              F - k * Math.min(D, 4),
              O - S * Math.min(D, 4),
              q,
              F,
              O,
              0.16,
            ),
            tt(u, R, 1, 0, 0.3));
        } else if (z >= 0 && T < 0) {
          const D = -$.c * 0.36,
            P = -$.s * 0.36,
            E = Math.hypot(D, 1, P),
            k = D / E,
            S = 1 / E,
            q = P / E,
            F = 15 * (1 - z / rr),
            O = $.x + k * F,
            _ = S * F,
            N = $.z + q * F;
          (lo(f, R, O, _, N, k, S, q, p, $.roll),
            tt(f, R, 1.2, 1, 0),
            ae(u, R, e, O + k * 4.2, _ + S * 4.2, N + q * 4.2, O + k * p, _ + S * p, N + q * p, 0.14),
            tt(u, R, 0.9, 0, 0.3));
        } else if (T >= 0 && T < cr + Bc) {
          $.hit ||
            (($.hit = !0),
            C >= 1 &&
              (o.burst(
                { x: $.x, y: 0, z: $.z },
                { n: st(s, 6, 4, 3), speed: 4, up: 3, life: 0.35, size: 0.18, c0: Gt, c1: n, y: 0.2 },
              ),
              (s !== 'low' || (R & 1) === 0) &&
                Pn(o, l, $.x, $.z, 2, 0.3, 1.5, 0.5, 1.2, 1.6, $.c * 2.5, $.s * 2.5)));
          const D = 0.14 * Math.exp(-T * 5) * Math.sin(T * 48 + $.ph),
            P = -$.c * 0.42 - $.s * D,
            E = -$.s * 0.42 + $.c * D,
            k = Math.hypot(P, 1, E),
            S = P / k,
            q = 1 / k,
            F = E / k,
            O = 0.24 * p;
          (lo(f, R, $.x - S * O, -q * O, $.z - F * O, S, q, F, p, $.roll),
            tt(f, R, 1.4 * Math.exp(-T * 2) + 0.15, 1 - wo(cr, cr + Bc, T), 0),
            ae(u, R, e, 0, 0, 0, 0, 0, 0, 0));
        } else (f.setMatrixAt(R, Da), ae(u, R, e, 0, 0, 0, 0, 0, 0, 0));
      }
      return (
        !y &&
          w >= x[0].land &&
          ((y = !0),
          C >= 1 &&
            (ft(e, r, 'stab', 0.9, 34),
            ft(e, r, 'boom', 0.6, 34),
            ft(e, r, 'swordRing', 0.6, 34),
            Ki(e, r, 0.55, 20),
            o.ring(r, {
              r0: 0.8,
              r1: d + 1.2,
              dur: 0.45,
              color: [a[0] * 1.1, a[1] * 1.1, a[2] * 1.1],
              width: 0.12,
            }),
            Pn(o, l, r.x, r.z, st(s, 14, 9, 5), d * 0.6, 2.2, 0.45, 1.4, 4.5))),
        oi(f, u),
        w < B
      );
    },
    () => zl(e, f, u),
  );
}
const z2 = new WeakMap();
function Um(e, t, o) {
  if (!Te(t) || !e.near(t.pos, 26)) return;
  const s = e.fx,
    a = (t.flags & fe.ENRAGED) !== 0;
  let n = (z2.get(t) || 0) + o * (a ? 7 : 0.6) * (s.budget < 0.5 ? 0.6 : 1);
  if (n >= 1) {
    const i = ed(t),
      l = Jn(i);
    for (; n >= 1;)
      ((n -= 1),
        a
          ? (io(t, 'arrow', R0, 1.9),
            s.sparks.emit(
              R0.x + f0(-0.1, 0.1),
              R0.y,
              R0.z + f0(-0.1, 0.1),
              f0(-0.2, 0.2),
              f0(0.8, 1.6),
              f0(-0.2, 0.2),
              f0(0.5, 0.9),
              f0(0.1, 0.16),
              0.02,
              i,
              l,
              1,
              0.5,
              -0.3,
            ),
            Math.random() < 0.15 && Ra(s, R0.x, R0.y, R0.z, 0.35))
          : (io(t, 'bow', R0, 1.6), Ra(s, R0.x, R0.y + f0(-0.5, 0.6), R0.z, 0.3)));
  }
  z2.set(t, n);
}
function km(e) {
  const t = e.fx,
    o = Ka(e);
  (t.keepMesh(nd(), we('mark', e), !0),
    t.keepMesh(ti(), we('streak', e), !0),
    t.keepMesh(ei(o), we('arrow', e), !0));
}
const Om = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: Dm, kdrop: Em, kfan: Sm, tick: Um, wake: Bm, warm: km },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Vi = Math.PI,
  ho = Vi * 2,
  m0 = (e, t) => e + Math.random() * (t - e),
  Mp = (e, t, o) => (e < t ? t : e > o ? o : e),
  Me = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  T0 = (e, t, o) => {
    const s = Me((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  qm = (e) => ((e = (e + Vi) % ho), e < 0 && (e += ho), e - Vi),
  ls = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Q0 = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Yo = (e) => !!e && !e.dead,
  zp = (e) => !!e && (e.flags & 2) !== 0,
  Cp = new be(),
  _n = new _t(),
  C2 = new hl(0, 0, 0, 'YXZ'),
  b0 = new W(),
  jt = new W(),
  S0 = new W(),
  ao = new W(),
  Ap = new be().makeScale(0, 0, 0),
  A1 = B0.moc.rgb,
  id = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || A1;
  },
  ld = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || A1;
  },
  si = (e) => [0.9 + e[0] * 0.35, 1.5 + e[1] * 0.35, 1 + e[2] * 0.35],
  ai = (e) => [e[0] * 0.12, e[1] * 0.2, e[2] * 0.12],
  Rp = [2.6, 2.8, 2.5],
  Pm = [2.8, 2.2, 1.1];
function ni(e) {
  const t = e.scene.background;
  return !!t && t.isColor && t.r + t.g + t.b < 0.3
    ? {
        sand: [0.2, 0.21, 0.26],
        sand2: [0.12, 0.13, 0.17],
        brown: [0.06, 0.045, 0.04],
        gold: [0.22, 0.17, 0.1],
        k: 0.5,
      }
    : {
        sand: [0.7, 0.58, 0.42],
        sand2: [0.52, 0.42, 0.3],
        brown: [0.13, 0.075, 0.04],
        gold: [0.62, 0.4, 0.13],
        k: 1,
      };
}
function yt(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function rd(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function Lp(e, t, o, s = 2.4) {
  var a;
  if (Yo(e) && (a = e.model) != null && a.getAnchor) {
    try {
      e.model.getAnchor(t, o);
    } catch {
      o.set(NaN, 0, 0);
    }
    if (Number.isFinite(o.x) && Number.isFinite(o.y) && o.distanceToSquared(e.pos) < 100) return o;
  }
  return o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
const Hs = (e, t) => Lp(e, 'bird', t, 2.3);
function R1(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && (!t || t.dead) && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function Yi(e, t, o, s, a, n, i = 2, l = 1.6, r = 0.5) {
  for (let c = 0; c < a; c++) {
    const d = Math.random() * ho,
      p = Math.cos(d),
      f = Math.sin(d),
      u = Math.random() * n;
    e.smoke.emit(
      o + p * u,
      m0(0.15, 0.5),
      s + f * u,
      p * m0(0.5, 1.5) * i,
      m0(0.5, 1.5),
      f * m0(0.5, 1.5) * i,
      m0(0.7, 1.2),
      l * 0.5,
      l * 1.5,
      t.sand,
      t.sand2,
      r,
      1.8,
      0.4,
    );
  }
}
function jo(e, t, o, s, a, n, i = 0.5, l = 1.5) {
  for (let r = 0; r < n; r++) {
    const c = Math.random() < 0.3 ? t.gold : t.brown;
    e.smoke.emit(
      o + m0(-i, i),
      s + m0(-0.2, 0.3),
      a + m0(-i, i),
      m0(-2, 2),
      m0(0.3, l),
      m0(-2, 2),
      m0(1, 1.7),
      m0(0.16, 0.26),
      m0(0.12, 0.2),
      c,
      c,
      0.95,
      2.6,
      0.9,
    );
  }
}
function Sp(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * ho,
      p = m0(a, n),
      f = m0(0.3, 0.5),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + m0(-0.8, 1);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, m0(0.12, 0.2), 0.04, l, r, 0.9, 0, 0);
  }
}
const rf = new WeakMap(),
  cd = (e) => {
    let t = rf.get(e);
    return (t || ((t = { busy: !1, until: 0 }), rf.set(e, t)), t);
  };
function $p(e, t) {
  if (!Yo(t)) return !1;
  const o = cd(t);
  return o.busy ? !1 : ((o.busy = !0), (o.until = e.time + 3), !0);
}
const Tp = (e, t) => {
  t && (cd(t).until = e.time + 1.2);
};
function An(e) {
  var t, o;
  if (e) {
    cd(e).busy = !1;
    try {
      (o = (t = e.model) == null ? void 0 : t.setBird) == null || o.call(t, !0);
    } catch {}
  }
}
const Ep = (e) => {
  var t, o;
  try {
    (o = (t = e == null ? void 0 : e.model) == null ? void 0 : t.setBird) == null || o.call(t, !1);
  } catch {}
};
let zi = null;
function _m(e) {
  var s;
  if (zi && ((s = zi.sun) == null ? void 0 : s.parent) === e.scene) return zi;
  let t = null,
    o = null;
  for (const a of e.scene.children)
    a.isDirectionalLight && !t ? (t = a) : a.isHemisphereLight && !o && (o = a);
  return ((zi = { sun: t, hemi: o }), zi);
}
function cf(e, t) {
  const { sun: o, hemi: s } = _m(e);
  (o &&
    (t.uSunDir.value.subVectors(o.position, o.target ? o.target.position : b0.set(0, 0, 0)).normalize(),
    t.uSunCol.value.set(o.color.r, o.color.g, o.color.b).multiplyScalar(o.intensity)),
    s &&
      (t.uSkyCol.value.set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity),
      t.uGndCol.value.set(s.groundColor.r, s.groundColor.g, s.groundColor.b).multiplyScalar(s.intensity)));
}
const Im = `
#include <tonemapping_fragment>
#include <colorspace_fragment>`,
  fd = `
if (uLdr > 0.5){ float m = max(max(gl_FragColor.r, gl_FragColor.g), max(gl_FragColor.b, 1.0)); gl_FragColor.rgb = mix(gl_FragColor.rgb / m, vec3(gl_FragColor.a), 0.3 * (1.0 - 1.0 / m)); }`,
  L1 =
    xt +
    `
uniform vec3 uEl;
uniform float uTime, uAlpha, uLdr;
vec3 windCol(){ return vec3(0.9, 1.5, 1.0) + uEl * 0.35; }
float segD(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
`,
  Nm = `
attribute vec3 aCol;
attribute vec2 aW;
varying vec3 vC, vN, vW, vO;
vec2 rot2(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
void main(){
vec3 p = position, n = normal;
float flap = instanceColor.x, fold = instanceColor.y, tal = instanceColor.z;
if (aW.x != 0.0){
float sd = sign(aW.x);
float x = abs(p.x), o = max(x - 0.16, 0.0);

float k = 1.0 - 0.72 * fold;
x = 0.16 + o * k;
p.z -= o * 0.62 * fold * (0.4 + 0.6 * smoothstep(0.0, 0.8, o));
vec2 xy = vec2(x, p.y), nn = vec2(n.x * sd, n.y);

float wr = 0.16 + 0.79 * k, b = flap * 0.55 - 0.15 * fold;
if (x > wr){ xy = vec2(wr, 0.0) + rot2(xy - vec2(wr, 0.0), b); nn = rot2(nn, b); }
xy = vec2(0.16, 0.0) + rot2(xy - vec2(0.16, 0.0), flap);
nn = rot2(nn, flap);
p.x = sd * xy.x; p.y = xy.y; n.x = sd * nn.x; n.y = nn.y;
}
if (aW.y > 0.5){

float th = mix(1.3, -0.45, tal);
vec2 yz = rot2(vec2(p.y + 0.12, p.z - 0.05), th), ny = rot2(n.yz, th);
p.y = yz.x - 0.12; p.z = yz.y + 0.05; n.yz = ny;
}
vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
vW = w.xyz; vO = position; vC = aCol;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * n;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  Fm =
    L1 +
    `
uniform float uGhost;
uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol;
varying vec3 vC, vN, vW, vO;
void main(){
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
if (!gl_FrontFacing) N = -N;
vec3 V = normalize(cameraPosition - vW);
float fv = abs(dot(N, V));
if (uGhost < 0.5){

float ndl = dot(N, uSunDir);
float lit = smoothstep(-0.1, 0.25, ndl) * 0.8 + 0.2 * clamp(ndl, 0.0, 1.0);
vec3 hemi = mix(uGndCol, uSkyCol, N.y * 0.5 + 0.5);
vec3 col = vC * (hemi * 0.75 + uSunCol * lit * 0.62);
col *= mix(0.3, 1.0, smoothstep(0.06, 0.32, fv));
gl_FragColor = vec4(col * uAlpha, uAlpha);
} else {

float fr = 1.0 - fv;
float st = vnoise(vec2(vO.x * 4.0, vO.z * 2.2 + uTime * 7.0)) * vnoise(vec2(vO.x * 9.0 + 3.0, vO.z * 5.0 + uTime * 11.0));
vec3 W = windCol();
vec3 g = uEl * 0.05 + W * (0.12 + 0.9 * fr * fr + 0.7 * st);
float a = 0.28 + 0.4 * fr + 0.2 * st;
gl_FragColor = vec4(g * a * uAlpha, a * 0.8 * uAlpha);
}` +
    Im +
    `
}`,
  gm = `
varying vec2 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  Hm = `
uniform float uK;
attribute vec4 aS, aT;
varying vec2 vQ; varying vec4 vS, vT;
void main(){ vQ = position.xz * 2.0 * uK; vS = aS; vT = aT; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
  Wm =
    L1 +
    `
uniform float uLife, uSh;
varying vec2 vQ; varying vec4 vS, vT;

float eagleSD(vec2 p){
float ax = abs(p.x);
float body = (length(vec2(p.x / 0.1, (p.y + 0.02) / 0.4)) - 1.0) * 0.1;
float head = length(p - vec2(0.0, 0.42)) - 0.08;
float lead = 0.15 - ax * 0.08, trail = -0.18 - ax * 0.04;
float wing = max(max(p.y - lead, trail - p.y), ax - 0.74);
float fing = 1e3;
for (int k = 0; k < 5; k++){
float fk = float(k);
fing = min(fing, segD(vec2(ax, p.y), vec2(0.66, 0.1 - fk * 0.065), vec2(0.97 - fk * 0.035, 0.16 - fk * 0.11)) - 0.03);
}
float tw = 0.07 + max(0.0, -0.28 - p.y) * 0.45;
float tail = max(ax - tw, max(-0.62 - p.y, p.y + 0.22));
return min(min(body, head), min(min(wing, fing), tail));
}

vec2 yawed(vec2 o, float yaw){ vec2 f = vec2(sin(yaw), cos(yaw)); return vec2(dot(o, vec2(f.y, -f.x)), dot(o, f)); }
void main(){
float d = length(vQ);
float lk = vT.x, age = vT.y, sd = vT.z, al = vT.w * uAlpha;
if (d > 1.25 || al <= 0.003) discard;
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = uEl, W = windCol();
vec3 g = vec3(0.0); float a = 0.0;
float inside = 1.0 - smoothstep(1.0 - e, 1.0, d);
if (age < 0.0){
float on = step(0.0, lk), q = max(lk, 0.0);
float line = 1.0 - smoothstep(0.03, 0.03 + e, abs(d - 0.965));
float back = 1.0 - smoothstep(0.065, 0.065 + e, abs(d - 1.07));


float pulse = on > 0.5 ? 0.9 + 0.1 * sin(uTime * 34.0) : 0.72 + 0.28 * sin(uTime * 5.0 + sd * 6.0);
float ang = atan(vQ.y, vQ.x) + (1.0 - on) * uTime * 0.7;
float bp = fract(ang * 2.5465 + (1.0 - d) * 1.8 * (1.0 - on) + sd);
float barbs = smoothstep(0.0, 0.06, bp) * (1.0 - smoothstep(0.2, 0.27, bp)) * smoothstep(0.77, 0.8, d) * (1.0 - smoothstep(0.9, 0.92, d));
float snapR = 1.0 + 0.45 * (1.0 - smoothstep(0.0, 0.28, q));
float snap = on * (1.0 - smoothstep(0.0, 0.05 + e, abs(d - snapR))) * (1.0 - smoothstep(0.22, 0.4, q));

float rf = 1.0 - q;
float done = on * smoothstep(rf - e, rf, d) * inside;
float front = on * (1.0 - smoothstep(0.0, 0.035 + e, abs(d - rf))) * step(0.03, q) * step(rf, 0.97);

float sh = 0.0;
if (vS.w >= 0.0){
float es = eagleSD(yawed(vQ - vS.xy, vS.z) / uSh) * uSh, bl = 0.01 + 0.05 * vS.w;
sh = (1.0 - smoothstep(-bl, bl + e, es)) * (0.72 - 0.22 * vS.w);
g += W * (1.0 - smoothstep(0.0, 0.02 + bl + e, abs(es - bl - 0.02))) * 0.06;
}
g += mix(L, W, on * 0.55) * line * pulse * (1.0 + 0.5 * on) + W * barbs * (0.3 + 0.5 * on) + inside * L * (0.02 + 0.03 * on + 0.06 * done)
+ W * front * 0.7 + W * snap * 0.9;
a += back * 0.6 + line * 0.2 + inside * (0.06 + 0.07 * on + 0.16 * done) + barbs * 0.12 + snap * 0.2 + sh;
g *= 1.0 - sh * 0.7;
} else {
float fl = exp(-age * 12.0), cool = exp(-age * 1.5);
float fade = 1.0 - smoothstep(uLife - 0.8, uLife, age);

float wr = min(1.0, age / 0.12);
float wave = (1.0 - smoothstep(0.0, 0.06 + e, abs(d - wr))) * inside * exp(-age * 5.0);
g += W * inside * fl * 0.3 + mix(W, L, min(1.0, age * 4.0)) * wave;
a += wave * 0.2;

vec2 q = yawed(vQ, vS.z);
q += vec2((vnoise(q * 5.0 + sd * 7.0) - 0.5) * 0.04, 0.05);
float gs = segD(q, vec2(-0.06, 0.04), vec2(-0.24, 0.48));
gs = min(gs, segD(q, vec2(0.0, 0.07), vec2(0.0, 0.56)));
gs = min(gs, segD(q, vec2(0.06, 0.04), vec2(0.24, 0.48)));
gs = min(gs, segD(q, vec2(0.0, -0.06), vec2(0.0, -0.34)));
float tip = clamp(length(q) / 0.56, 0.0, 1.0);
float gw = 0.055 * (1.0 - 0.55 * tip);
float eg = fwidth(gs) + 0.002;
float gouge = 1.0 - smoothstep(gw - eg, gw, gs);
float lip = (1.0 - smoothstep(0.0, 0.022 + eg, abs(gs - gw - 0.022))) * (1.0 - gouge);
float scuff = 1.0 - smoothstep(0.25, 0.95, d + (vnoise(vQ * 4.0 + sd * 9.0) - 0.5) * 0.35);
float hot = exp(-age * 4.0);
g += (L * gouge * (0.06 + 0.7 * hot) + W * lip * 0.25 * hot) * fade;
a += (gouge * 0.55 + lip * 0.08 + scuff * 0.2 + inside * 0.06 * cool) * fade;
}
gl_FragColor = vec4(g * al, clamp(a, 0.0, 1.0) * al);` +
    fd +
    `
}`,
  jm =
    L1 +
    `
uniform float uMode, uA, uR, uHalf, uFill, uAge, uSide, uPre, uSeed, uOK, uW;
uniform vec2 uC, uDir;
uniform vec2 uO[4];
uniform float uN;
varying vec2 vW;
void main(){
vec2 p = vW - uC; float d = length(p);
vec3 L = uEl, W = windCol();
vec3 g = vec3(0.0); float a = 0.0;
if (uMode < 0.5){
if (d > uR + 0.8) discard;
float ang = atan(uDir.x * p.y - uDir.y * p.x, dot(uDir, p));
float aa = abs(ang);
float sdS = d * sin(clamp(aa - uA, -1.5707, 1.5707));
float sdW = max(sdS, d - uR);
float sdd = min(sdW, d - 1.2);
float e = fwidth(sdd) + 0.004;
float inside = 1.0 - smoothstep(-e, 0.0, sdd);
float line = 1.0 - smoothstep(0.07, 0.07 + e, abs(sdd + 0.07));
float back = 1.0 - smoothstep(0.24, 0.24 + e, abs(sdd - 0.16));
if (uPre > 0.5){

float dash = step(0.45, fract((d + aa * uR) * 0.55 - uTime * 1.5));
g += L * line * dash * 0.7; a += (back * 0.3 + line * 0.1) * dash;
} else if (uAge < 0.0){

float s = (ang * uSide / uA + 1.0) * 0.5;
float sh = s + 0.12 * smoothstep(0.45, 1.0, d / uR) * (1.0 - uFill * 0.3);
float done = (1.0 - smoothstep(uFill - 0.01, uFill + 0.01, sh)) * step(0.02, uFill);
float fm = abs(sh - uFill) * 2.0 * uA * max(d, 1.0);
float front = (1.0 - smoothstep(0.08, 0.16 + e, fm)) * step(0.02, uFill) * step(d, uR);
float pulse = 0.75 + 0.25 * sin(uTime * (10.0 + 12.0 * uFill));
float rake = smoothstep(0.82, 0.9, fract(d * 0.9 - uTime * 0.6)) * 0.5;
g += inside * (L * (0.03 + 0.1 * done + 0.05 * rake * done) + W * front * 0.7) + L * line * pulse;
a += inside * (0.1 + 0.16 * done) + back * 0.55 + line * 0.18;
} else {

float fl = exp(-uAge * 10.0), cool = exp(-uAge * 1.6);
float n = vnoise(vec2(ang * 9.0, d * 0.7) + uSeed);
float rr = abs(fract(d * 0.85 + n * 0.35 + uSeed) - 0.5);
float gouge = (1.0 - smoothstep(0.03, 0.06 + fwidth(rr), rr)) * smoothstep(0.35, 0.6, vnoise(vec2(ang * 5.0 + uSeed, d * 0.4)));
g += inside * (W * fl * 0.5 + L * gouge * (0.1 + 0.8 * cool)) + L * line * cool * 0.6;
a += inside * (0.08 * cool + gouge * 0.45 + 0.08) + back * 0.4 * cool;
}
} else if (uMode < 1.5){

float RR = uR + uHalf + 2.5;
if (d > RR) discard;
float e = fwidth(d) * 1.2 + 0.003;
float bd = abs(d - uR);
float band = 1.0 - smoothstep(uHalf - e, uHalf, bd);
float edge = 1.0 - smoothstep(0.035, 0.035 + e, abs(bd - uHalf + 0.035));
float ang = atan(p.y, p.x);
float dash = step(0.5, fract(ang * uR / 1.3 - uTime * uW * uR / 1.3));
g += (L * band * 0.03 + L * edge * dash * 0.35) * uFill;
a += (band * 0.07 + edge * dash * 0.1) * uFill;
for (int i = 0; i < 4; i++){
if (float(i) >= uN) break;
vec2 q = vW - uO[i]; float dq = length(q);
float eq = fwidth(dq) * 1.2 + 0.003;
float rim = 1.0 - smoothstep(0.045, 0.045 + eq, abs(dq - uHalf + 0.05));
float bk = 1.0 - smoothstep(0.11, 0.11 + eq, abs(dq - uHalf - 0.1));
float inq = 1.0 - smoothstep(uHalf - eq, uHalf, dq);

float ao = atan(uO[i].y - uC.y, uO[i].x - uC.x);
float da = mod((ao - ang) * sign(uW) + 6.2832, 6.2832);
float trail = exp(-da * 2.4) * band * step(0.02, da);
float pulse = 0.8 + 0.2 * sin(uTime * 14.0 + float(i) * 2.1);
g += (L * rim * 1.15 * pulse + L * inq * 0.08 + W * trail * 0.22) * uOK;
a += (bk * 0.55 + inq * 0.18 + rim * 0.15 + trail * 0.12) * uOK;
}
} else {

if (d > uR + uHalf * 3.0 + 0.5) discard;
float crest = exp(-pow((d - uR) / max(uHalf, 0.05), 2.0));
float ang = atan(p.y, p.x);
float st = smoothstep(0.55, 0.85, vnoise(vec2(ang * 15.0, uSeed))) * step(d, uR) * exp(-(uR - d) * 0.7) * smoothstep(0.6, 1.6, d);
float scuff = (1.0 - smoothstep(uR * 0.6, uR, d)) * smoothstep(0.8, 2.0, d) * (0.5 + 0.5 * vnoise(p * 1.3 + uSeed));
g += (W * crest * 0.55 + L * st * 0.35) * uFill;
a += (crest * 0.22 + st * 0.12 + scuff * 0.1) * uFill;
}
gl_FragColor = vec4(g * uAlpha, clamp(a, 0.0, 1.0) * uAlpha);` +
    fd +
    `
}`,
  Gm = `
varying vec2 vL;
void main(){ vL = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  Km =
    L1 +
    `
uniform float uA, uHead, uSide, uAge;
varying vec2 vL;
void main(){
float rho = length(vL);
float th = atan(vL.x, vL.y) * uSide;

float behind = uHead - th - 0.35 * (1.0 - rho);
if (behind < -0.04 || uAge < 0.0) discard;
float near = exp(-behind * 7.0);
float inner = mix(0.66, 0.22, near);
float band = smoothstep(inner, inner + 0.08, rho) * (1.0 - smoothstep(0.96, 1.0, rho));
float edge = 1.0 - smoothstep(0.0, 0.025, abs(rho - 0.965));
float headK = smoothstep(-0.04, 0.02, behind);
float tail = exp(-behind * 2.2) * headK;
float life = exp(-uAge * 3.2);
vec3 W = windCol();
float streak = 0.65 + 0.35 * vnoise(vec2(rho * 30.0, th * 4.0 - uAge * 8.0));
vec3 g = (W * band * 0.9 * streak + vec3(3.0, 2.5, 1.4) * edge * (0.8 + 1.8 * near) + uEl * band * 0.35) * tail * life;
float a = band * tail * life * 0.3;
gl_FragColor = vec4(g * uAlpha, a * uAlpha);` +
    fd +
    `
}`,
  Ci = () => new Zt(),
  A2 = () => new W(),
  Vm = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe },
  Ym = {
    eagle: {
      vs: Nm,
      fs: Fm,
      side: bt,
      u: () => ({
        uGhost: 0,
        uSunDir: new W(-0.7, 0.5, 0.4).normalize(),
        uSunCol: new W(2.4, 2, 1.6),
        uSkyCol: A2().set(0.7, 0.75, 0.9),
        uGndCol: A2().set(0.5, 0.45, 0.4),
      }),
    },
    hunt: { vs: Hm, fs: Wm, decal: 1, u: () => ({ uK: 1.15, uLife: 2.4, uSh: 0.5 }) },
    court: {
      vs: gm,
      fs: jm,
      decal: 1,
      u: () => ({
        uMode: 0,
        uA: 0.7,
        uR: 9,
        uHalf: 1,
        uFill: 0,
        uAge: -1,
        uSide: -1,
        uPre: 0,
        uSeed: 0,
        uOK: 0,
        uW: 1,
        uN: 0,
        uC: Ci(),
        uDir: new Zt(0, 1),
        uO: [Ci(), Ci(), Ci(), Ci()],
      }),
    },
    arc: { vs: Gm, fs: Km, u: () => ({ uA: 0.75, uHead: -9, uSide: 1, uAge: -1 }) },
  };
function Go(e, t, o = A1, s = null) {
  const a = Ym[e],
    n = {
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uLdr: { value: t && ls(t) === 'low' ? 1 : 0 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    i = a.u();
  for (const r in i) n[r] = { value: i[r] };
  if (s) for (const r in s) n[r].value = s[r];
  const l = e === 'eagle' && !(s && s.uGhost);
  return new U0({
    uniforms: n,
    vertexShader: a.vs,
    fragmentShader: a.fs,
    transparent: !0,
    depthWrite: l,
    side: a.side ?? Yn,
    ...Vm,
    ...(a.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
const R2 = new Map(),
  dd = (e, t) => {
    let o = R2.get(e);
    return (o || ((o = t()), R2.set(e, o)), o);
  },
  S1 = new Qt(new W(), 1e5),
  ff = () =>
    dd('plane', () => {
      const e = new re(1, 1).rotateX(-Vi / 2);
      return ((e.boundingSphere = S1), e);
    }),
  Bp = (e, t) =>
    dd('arc' + e.toFixed(3) + t, () => {
      const o = Q0(t, 28, 20, 14),
        s = [0.2, 0.45, 0.66, 0.82, 0.92, 1, 1.03],
        a = e + 0.12,
        n = [],
        i = [];
      for (let r = 0; r < s.length; r++)
        for (let c = 0; c <= o; c++) {
          const d = -a + (2 * a * c) / o;
          n.push(Math.sin(d) * s[r], 0, Math.cos(d) * s[r]);
        }
      for (let r = 0; r < s.length - 1; r++)
        for (let c = 0; c < o; c++) {
          const d = r * (o + 1) + c,
            p = d + 1,
            f = d + o + 1,
            u = f + 1;
          i.push(d, f, p, p, f, u);
        }
      const l = new is();
      return (l.setAttribute('position', new P0(n, 3)), l.setIndex(i), (l.boundingSphere = S1), l);
    }),
  to = (e) => new Ae(e),
  K0 = {
    brown: to(4860696),
    dark: to(2364684),
    mid: to(3809812),
    tawny: to(10119728),
    gold: to(13802036),
    nape: to(13011500),
    beak: to(2894382),
    cere: to(15778362),
    leg: to(14856754),
    claw: to(1315348),
    eye: to(15900704),
    tailBand: to(8021584),
  },
  Qm = new Ae();
function rs(e, t, o = 0, s = 0) {
  e.attributes.uv && e.deleteAttribute('uv');
  const a = e.attributes.position,
    n = a.count,
    i = new Float32Array(n * 3),
    l = new Float32Array(n * 2);
  for (let r = 0; r < n; r++) {
    const c = t(a.getX(r), a.getY(r), a.getZ(r));
    ((i[r * 3] = c.r), (i[r * 3 + 1] = c.g), (i[r * 3 + 2] = c.b), (l[r * 2] = o), (l[r * 2 + 1] = s));
  }
  if ((e.setAttribute('aCol', new ks(i, 3)), e.setAttribute('aW', new ks(l, 2)), !e.index)) {
    const r = [];
    for (let c = 0; c < n; c++) r.push(c);
    e.setIndex(r);
  }
  return e;
}
const Ai = (e, t, o, s, a, n, i, l, r = 0) => new Fh(1, s, a).scale(e, t, o).rotateX(r).translate(n, i, l);
function L2(e, t, o, s, a) {
  const n = new Dn(s, o, a).translate(0, o / 2, 0);
  return (
    S0.set(t[0], t[1], t[2]).normalize(),
    _n.setFromUnitVectors(jt.set(0, 1, 0), S0),
    n.applyQuaternion(_n).translate(e[0], e[1], e[2]),
    n
  );
}
function S2(e, t) {
  const o = Q0(e, 5, 5, 3),
    s = [],
    a = [],
    n = [],
    i = (u, h, x, m) => (s.push(u * t, h, x), n.push(m.r, m.g, m.b), s.length / 3 - 1),
    l = (u, h) =>
      Qm.copy(K0.brown)
        .lerp(K0.tawny, Me(h / 0.2) * Me(1 - (u - 0.16) / 0.8) * 0.85)
        .clone(),
    c = [
      [0.16, 0.2, -0.36],
      [0.42, 0.21, -0.42],
      [0.7, 0.18, -0.42],
      [0.95, 0.13, -0.36],
    ].map(([u, h, x]) => [i(u, 0.035, h, l(u, h)), i(u, 0.05, (h + x) / 2, l(u, 0)), i(u, 0, x, K0.mid)]);
  for (let u = 0; u < c.length - 1; u++)
    for (let h = 0; h < 2; h++) {
      const x = c[u][h],
        m = c[u][h + 1],
        v = c[u + 1][h],
        y = c[u + 1][h + 1];
      a.push(x, m, v, m, y, v);
    }
  const d = c[3],
    p = [i(1.12, 0.035, 0.13, K0.brown), i(1.12, 0.02, -0.12, K0.mid), i(1.1, 0, -0.36, K0.mid)];
  a.push(d[0], d[1], p[0], d[1], p[1], p[0], d[1], d[2], p[1], d[2], p[2], p[1]);
  for (let u = 0; u < o; u++) {
    const h = o > 1 ? u / (o - 1) : 0,
      x = 0.1 - h * 0.44,
      m = 1.62 - h * 0.22,
      v = 0.17 - h * 0.55,
      y = 0.045,
      B = 1.1,
      L = m - B,
      b = v - x,
      A = Math.hypot(L, b),
      w = (-b / A) * y,
      C = (L / A) * y,
      M = i(B + w, 0.02, x + C, K0.mid),
      R = i(B - w, 0.02, x - C, K0.mid),
      $ = i(B + L * 0.78 + w * 0.9, 0, x + b * 0.78 + C * 0.9, K0.dark),
      U = i(B + L * 0.78 - w * 0.9, 0, x + b * 0.78 - C * 0.9, K0.dark),
      z = i(m, -0.01, v, K0.dark);
    a.push(M, R, $, R, U, $, $, U, z);
  }
  const f = new is();
  return (
    f.setAttribute('position', new P0(s, 3)),
    f.setAttribute(
      'normal',
      new P0(
        new Array(s.length).fill(0).map((u, h) => (h % 3 === 1 ? 1 : 0)),
        3,
      ),
    ),
    f.setAttribute('aCol', new P0(n, 3)),
    f.setAttribute(
      'aW',
      new P0(
        new Array((s.length / 3) * 2).fill(0).map((u, h) => (h % 2 === 0 ? t : 0)),
        2,
      ),
    ),
    f.setIndex(a),
    f
  );
}
function Zm() {
  const e = [
      [0.09, -0.42],
      [0.3, -1.02],
      [0.17, -1.1],
      [0, -1.12],
      [-0.17, -1.1],
      [-0.3, -1.02],
      [-0.09, -0.42],
    ],
    t = [0, 0.02, -0.5],
    o = [];
  for (const [a, n] of e) t.push(a, 0.02 - Math.abs(a) * 0.05, n);
  for (let a = 1; a < e.length; a++) o.push(0, a, a + 1);
  const s = new is();
  return (
    s.setAttribute('position', new P0(t, 3)),
    s.setAttribute(
      'normal',
      new P0(
        new Array(t.length).fill(0).map((a, n) => (n % 3 === 1 ? 1 : 0)),
        3,
      ),
    ),
    s.setIndex(o),
    rs(s, (a, n, i) => (i < -0.98 ? K0.dark : i < -0.7 ? K0.tailBand : K0.brown))
  );
}
const Vr = (e) =>
  dd('eagle' + e, () => {
    const t = Q0(e, 1, 0.75, 0.55),
      o = (n) => Math.max(5, Math.round(n * t)),
      s = [
        rs(Ai(0.21, 0.19, 0.6, o(14), o(10), 0, 0, -0.02), (n, i) => (i > 0.08 ? K0.mid : K0.brown)),
        rs(Ai(0.16, 0.15, 0.21, o(10), o(8), 0, 0.07, 0.45), () => K0.nape),
        rs(Ai(0.15, 0.145, 0.165, o(12), o(9), 0, 0.11, 0.64), (n, i, l) =>
          l > 0.71 || i < 0.06 ? K0.brown : K0.gold,
        ),
        rs(L2([0, 0.1, 0.76], [0, -0.45, 1], 0.2, 0.06, o(7)), (n, i, l) => (l < 0.82 ? K0.cere : K0.beak)),
        Zm(),
        S2(e, 1),
        S2(e, -1),
      ];
    if (e !== 'low')
      for (const n of [-1, 1]) s.push(rs(Ai(0.034, 0.034, 0.03, 6, 5, n * 0.1, 0.15, 0.71), () => K0.eye));
    for (const n of [-1, 1]) {
      (s.push(rs(Ai(0.085, 0.14, 0.09, o(8), o(6), n * 0.08, -0.2, 0.05), () => K0.brown, 0, 1)),
        s.push(rs(new To(0.03, 0.032, 0.22, 5).translate(n * 0.08, -0.38, 0.05), () => K0.leg, 0, 1)));
      const i = -0.49;
      for (const [l, r, c] of [
        [-0.35, 1, 0.16],
        [0, 1, 0.18],
        [0.35, 1, 0.16],
        [0, -1, 0.12],
      ])
        s.push(
          rs(
            L2([n * 0.08, i, 0.05], [l * n, -0.55, r], c, 0.026, 4),
            (d, p) => (p < i - 0.05 ? K0.claw : K0.leg),
            0,
            1,
          ),
        );
    }
    const a = $f(
      s.map((n) => (n.attributes.normal || n.computeVertexNormals(), n)),
      !1,
    );
    for (const n of s) n.dispose();
    return ((a.boundingSphere = S1), a);
  });
function df(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, Ap), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const Xm = (e, t, o, s, a) => {
  const n = e.instanceColor.array;
  ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
};
function Qi(e, t, o, s = 3) {
  const a = new Yt(ff(), Go(t, e, o));
  return ((a.frustumCulled = !1), (a.renderOrder = s), a);
}
const $1 = (e, ...t) => {
    for (const o of t) o && (e.scene.remove(o), o.material.dispose(), o.isInstancedMesh && o.dispose());
  },
  Yr = (e, t, o, s, a) => {
    const n = df(Vr(ls(e)), Go('eagle', e, t, o ? { uGhost: 1 } : null), s, a);
    return (cf(e, n.material.uniforms), n);
  };
class T1 {
  constructor() {
    ((this.p = new W()),
      (this.prev = new W()),
      (this.f = new W(0, 0, 1)),
      (this.yaw = 0),
      (this.roll = 0),
      (this.ph = m0(0, ho)),
      (this.has = !1));
  }
  moveTo(t, o, s, a, n = 0.2) {
    if ((this.prev.copy(this.p), this.p.set(t, o, s), !this.has)) return ((this.has = !0), this);
    ao.subVectors(this.p, this.prev);
    const i = ao.length();
    if (i > 1e-4 && a > 0) {
      (ao.multiplyScalar(1 / i), this.f.lerp(ao, 1 - Math.exp(-a * 20)).normalize());
      const l = Math.atan2(this.f.x, this.f.z),
        r = qm(l - this.yaw);
      ((this.yaw = l), (this.roll += (Mp((-r / a) * n, -1.1, 1.1) - this.roll) * (1 - Math.exp(-a * 7))));
    }
    return this;
  }
  beat(t, o, s, a = 0.1) {
    return ((this.ph += t * o * ho), a + s * Math.sin(this.ph));
  }
}
function In(e, t, o, s, a, n, i) {
  (C2.set(Math.asin(Mp(-o.f.y, -1, 1)), o.yaw, o.roll, 'YXZ'),
    _n.setFromEuler(C2),
    S0.set(s, s, s),
    e.setMatrixAt(t, Cp.compose(o.p, _n, S0)),
    Xm(e, t, a, n, i));
}
function Dp(e, t, o, s, a, n, i) {
  const l = Math.cos(t.yaw),
    r = Math.sin(t.yaw),
    c = 1.55 * o * (1 - 0.68 * s);
  for (let d = 0; d < a; d++) {
    const p = d & 1 ? 1 : -1;
    e.sparks.emit(
      t.p.x + l * c * p,
      t.p.y + m0(-0.1, 0.1),
      t.p.z - r * c * p,
      0,
      m0(-0.1, 0.2),
      0,
      m0(0.22, 0.34),
      m0(0.16, 0.24) * o,
      0.04,
      n,
      i,
      0.75,
      0,
      0,
    );
  }
}
function Qr(e, t, o, s, a, n) {
  const i = 1 - n,
    l = i * i * i,
    r = 3 * i * i * n,
    c = 3 * i * n * n,
    d = n * n * n;
  return e.set(
    t.x * l + o.x * r + s.x * c + a.x * d,
    t.y * l + o.y * r + s.y * c + a.y * d,
    t.z * l + o.z * r + s.z * c + a.z * d,
  );
}
const ya = 0.12,
  Up = 1.15,
  fr = 2.4,
  Dc = 1.1,
  Uc = 0.7,
  Rn = 6,
  $2 = 2.8,
  T2 = 2.9,
  E2 = 2.3,
  dr = 0.22,
  un = 1.3;
let cs = null;
function Jm(e) {
  if (!cs) {
    const t = new re(1, 1).rotateX(-Vi / 2);
    t.boundingSphere = S1;
    const o = (c) => {
        const d = new Pe(new Float32Array(Rn * 4), 4).setUsage(_0);
        return (t.setAttribute(c, d), d);
      },
      s = o('aS'),
      a = o('aT'),
      n = new As(t, Go('hunt', e), Rn);
    n.instanceMatrix.setUsage(_0);
    const i = ls(e),
      l = df(Vr(i), Go('eagle', e), 1, 6),
      r = df(Vr(i), Go('eagle', e, A1, { uGhost: 1 }), Rn, 7);
    for (const c of [n, l, r]) ((c.frustumCulled = !1), (c.count = 0), (c.visible = !1));
    ((n.renderOrder = 3),
      (cs = {
        decals: n,
        aS: s,
        aT: a,
        solid: l,
        ghosts: r,
        jobs: [],
        driver: null,
        nd: 0,
        ns: 0,
        ng: 0,
        gA: 1,
        sA: 1,
      }));
  }
  for (const t of [cs.decals, cs.solid, cs.ghosts]) t.parent !== e.scene && e.scene.add(t);
  return ((globalThis.__fkHP = cs), cs);
}
function tv(e, t) {
  const o = cs,
    s = e.fx,
    a = ls(e) === 'low' ? 1 : 0;
  ((o.nd = o.ns = o.ng = 0), (o.gA = 1), (o.sA = 1));
  for (const r of [o.decals, o.solid, o.ghosts]) {
    const c = r.material.uniforms;
    ((c.uTime.value = s.time), (c.uLdr.value = a));
  }
  (cf(e, o.solid.material.uniforms), cf(e, o.ghosts.material.uniforms));
  for (let r = o.jobs.length - 1; r >= 0; r--) {
    let c = !1;
    try {
      c = o.jobs[r](t);
    } catch (d) {
      console.error('[kingfx] kingFalconer', d);
    }
    c || o.jobs.splice(r, 1);
  }
  const n = o.decals,
    i = o.solid,
    l = o.ghosts;
  ((n.count = o.nd),
    (n.visible = o.nd > 0),
    o.nd && ((n.instanceMatrix.needsUpdate = !0), (o.aS.needsUpdate = !0), (o.aT.needsUpdate = !0)),
    (i.count = o.ns),
    (i.visible = o.ns > 0),
    (i.material.uniforms.uAlpha.value = o.sA),
    (l.count = o.ng),
    (l.visible = o.ng > 0),
    (l.material.uniforms.uAlpha.value = o.gA));
  for (const r of [i, l])
    r.count && ((r.instanceMatrix.needsUpdate = !0), (r.instanceColor.needsUpdate = !0));
  return o.jobs.length ? !0 : ((o.driver = null), !1);
}
function ev(e, t, o, s, a, n, i, l, r, c, d) {
  const p = cs;
  if (d <= 0.003 || p.nd >= Rn) return;
  const f = p.nd++,
    u = 2 * o * Up;
  (b0.set(e, 0.05 + f * 0.002, t),
    _n.identity(),
    S0.set(u, 1, u),
    p.decals.setMatrixAt(f, Cp.compose(b0, _n, S0)),
    p.aS.array.set([s, a, n, i], f * 4),
    p.aT.array.set([l, r, c, d], f * 4));
}
function ov(e, t, o) {
  var E, k;
  const s = (t.marks || []).slice(0, Rn);
  if (!s.length) return;
  const a = e.fx,
    n = ls(e),
    i = id(t.el),
    l = si(i),
    r = ai(i),
    c = ni(e),
    d = Jm(e),
    p = t.r,
    f = t.dur,
    u = f + t.lock,
    h = d.decals.material.uniforms;
  (h.uEl.value.set(i[0], i[1], i[2]),
    (h.uK.value = Up),
    (h.uLife.value = fr),
    (h.uSh.value = (1.62 * un) / p));
  const x = $p(e, o);
  let m = s.findIndex((S) => S.own);
  m < 0 && (m = 0);
  const v = new W();
  Hs(o, v);
  const y = s.map((S, q) => ({
      m: S,
      isReal: x && q === m,
      fl: new T1(),
      th0: m0(0, ho),
      dir: Math.random() < 0.5 ? 1 : -1,
      seed: m0(0, 1),
      ta: Math.min(f * 0.7, 0.7 + Math.hypot(S.x - v.x, S.z - v.z) / 18),
      top: new W(),
      G: new W(),
      hung: !1,
      struck: !1,
      out: !1,
      home: !1,
      gyaw: 0,
      ret: Dc,
    })),
    B = { x: t.x, y: 0, z: t.z };
  Yo(o) && ((k = (E = o.model) == null ? void 0 : E.play) == null || k.call(E, 'cast', 0.55));
  const L = (S, q, F) => {
      const O = S.th0 + S.dir * E2 * q;
      return F.set(S.m.x + Math.cos(O) * T2, $2 + 0.25 * Math.sin(q * 2.3 + S.th0), S.m.z + Math.sin(O) * T2);
    },
    b = new W(),
    A = new W(),
    w = new W(),
    C = new W();
  let M = 0,
    R = -1,
    $ = !1,
    U = !1,
    z = -9,
    T = 0;
  const D = () => {
      for (const S of y) S.isReal && !S.home && ((S.home = !0), An(o));
    },
    P = u + Math.max(fr, Dc + 0.6) + 0.2;
  (d.jobs.push((S) => {
    ((M += S), R < 0 && (!Yo(o) || e.over || s.some((O) => O.gone && M < u - 0.1)) && (R = M));
    const q = R < 0 ? 1 : 1 - (M - R) / 0.25;
    if (q <= 0 || M > P) return (D(), !1);
    const F = R >= 0;
    (x && !y[m].home && Tp(e, o),
      !$ &&
        M >= ya &&
        (($ = !0),
        Hs(o, v),
        x && Ep(o),
        F ||
          (yt(e, B, 'hawk', 1, 30),
          yt(e, B, 'whoosh', 0.7, 24),
          jo(a, c, v.x, v.y, v.z, Q0(n, 4, 3, 2), 0.3, 2.5))),
      !U && M >= f && !F && ((U = !0), yt(e, e.player.pos, 'hawk', 0.85, 40)));
    for (const O of y) {
      const _ = O.m,
        N = M < f ? -1 : Me((M - f) / t.lock),
        I = M >= u ? M - u : -1;
      let g = $ && !O.out,
        H = 0.1,
        j = 0,
        G = 0,
        V = un;
      if (g) {
        const o0 = O.fl;
        if (M < O.ta) {
          const s0 = Me((M - ya) / (O.ta - ya)),
            d0 = 1 - (1 - s0) * (1 - s0);
          L(O, M, w);
          const i0 = O.th0 + O.dir * E2 * M;
          (b.copy(v).add(S0.set(0, 3.2, 0)),
            A.set(w.x + Math.sin(i0) * O.dir * 3, w.y - 0.5, w.z - Math.cos(i0) * O.dir * 3),
            Qr(b0, v, b, A, w, d0),
            o0.moveTo(b0.x, b0.y, b0.z, S, 0.15),
            (H = o0.beat(S, 3.4, 0.85, 0.15)),
            (V = un * (0.5 + 0.5 * T0(0, 0.3, s0))));
        } else if (M < f)
          (L(O, M, b0),
            o0.moveTo(b0.x, b0.y, b0.z, S, 0.25),
            (H = o0.beat(S, 1.6, 0.25 + 0.3 * Math.max(0, Math.sin(M * 2.1 + O.th0)), 0.12)));
        else if (M < u) {
          O.hung ||
            ((O.hung = !0),
            O.top.copy(o0.p).add(S0.set(0, 2.2, 0)),
            O.G.set(_.x, Uc, _.z),
            !F && e.near(o0.p, 30) && yt(e, o0.p, 'whoosh', 1.1, 28));
          const s0 = M - f;
          if (s0 < dr) {
            const d0 = T0(0, dr, s0);
            (C.lerpVectors(o0.p, O.top, Math.min(1, d0 * 0.5 + 0.12)),
              (C.x += (O.G.x - C.x) * 0.04),
              (C.z += (O.G.z - C.z) * 0.04),
              o0.moveTo(C.x, C.y, C.z, S, 0.1),
              (H = o0.beat(S, 4.5, 0.9, 0.2) * (1 - d0) + 0.95 * d0),
              (j = 0));
          } else {
            const d0 = Me((s0 - dr) / (t.lock - dr)),
              i0 = Math.pow(d0, 1.7);
            (O.from || (O.from = o0.p.clone()),
              b0.lerpVectors(O.from, O.G, i0),
              o0.moveTo(b0.x, b0.y, b0.z, S, 0.1),
              (j = T0(0, 0.3, d0) * (1 - T0(0.82, 1, d0))),
              (H = -0.25 * j + 1 * T0(0.85, 1, d0)),
              (G = T0(0.7, 0.95, d0)),
              F || Dp(a, o0, un, j, Q0(n, 3, 2, 1), l, r));
          }
        } else {
          O.struck ||
            ((O.struck = !0),
            (O.gyaw = o0.yaw),
            (O.ret = Math.max(Dc, Math.hypot(_.x - v.x, _.z - v.z) / 16)));
          const s0 = Me((M - u) / O.ret);
          if (O.isReal && Yo(o))
            (Hs(o, jt),
              b.set(O.G.x, O.G.y + 3.5, O.G.z),
              A.set(jt.x + (O.G.x - jt.x) * 0.25, jt.y + 3, jt.z + (O.G.z - jt.z) * 0.25),
              Qr(b0, O.G, b, A, jt, s0 * (2 - s0)),
              o0.moveTo(b0.x, b0.y, b0.z, S, 0.15),
              (H = s0 < 0.75 ? o0.beat(S, 2.6, 0.7, 0.2) : 0.9),
              (G = T0(0.7, 0.95, s0)),
              (V = un * (1 - 0.55 * T0(0.8, 1, s0))),
              s0 >= 1 &&
                ((O.out = !0),
                (g = !1),
                (O.home = !0),
                An(o),
                F || jo(a, c, jt.x, jt.y, jt.z, Q0(n, 4, 3, 2), 0.3, 1.5)));
          else {
            const d0 = Me((M - u) / 0.6);
            (b0.set(O.G.x, O.G.y + d0 * d0 * 4 + d0 * 1.5, O.G.z),
              o0.moveTo(b0.x + Math.sin(o0.yaw) * d0 * 2, b0.y, b0.z + Math.cos(o0.yaw) * d0 * 2, S, 0.1),
              (H = o0.beat(S, 2.8, 0.7, 0.2)),
              (V = un * (1 - 0.3 * d0)),
              d0 >= 1 &&
                ((O.out = !0),
                (g = !1),
                O.isReal && ((O.home = !0), An(o)),
                F ||
                  a.burst(o0.p, {
                    n: Q0(n, 14, 9, 5),
                    speed: 5,
                    up: 1,
                    life: 0.45,
                    size: 0.24,
                    c0: l,
                    c1: r,
                    y: 0,
                    grav: -1,
                    spread: 1,
                  })));
          }
        }
        g &&
          (O.isReal
            ? d.ns < 1 && (In(d.solid, d.ns++, o0, V, H, j, G), (d.sA = Math.min(d.sA, q)))
            : d.ng < Rn && (In(d.ghosts, d.ng++, o0, V, H, j, G), (d.gA = Math.min(d.gA, q))),
          (T += S * Q0(n, 1.2, 0.8, 0.4)),
          T >= 1 && !F && ((T -= 1), jo(a, c, o0.p.x, o0.p.y, o0.p.z, 1, 0.3, 0.5)));
      }
      const X = O.fl,
        Q = g && I < 0 ? Me((X.p.y - Uc) / ($2 - Uc)) : -1,
        e0 = Math.min(1, M / 0.15) * (I < 0 ? 1 : 1 - T0(fr - 0.8, fr, I)) * q;
      if (
        ((F && I >= 0) ||
          ev(_.x, _.z, p, (X.p.x - _.x) / p, (X.p.z - _.z) / p, I < 0 ? X.yaw : O.gyaw, Q, N, I, O.seed, e0),
        I >= 0 && !O.hit)
      ) {
        if (((O.hit = !0), F)) continue;
        (Yi(a, c, _.x, _.z, Q0(n, 12, 8, 5), p * 0.4, 2.6, 2, 0.5),
          jo(a, c, _.x, 0.7, _.z, Q0(n, 5, 3, 2), 0.5, 2),
          a.burst(
            { x: _.x, y: 0, z: _.z },
            {
              n: Q0(n, 18, 12, 7),
              speed: 9,
              up: 2.5,
              life: 0.4,
              size: 0.24,
              c0: Rp,
              c1: r,
              y: 0.25,
              grav: 4,
              spread: 0.3,
            },
          ));
        const o0 = Math.hypot(e.player.pos.x - _.x, e.player.pos.z - _.z) < p + 2.5;
        (o0 ? a.addShake(0.5) : rd(e, { x: _.x, z: _.z }, 0.12, 12),
          (o0 || M - z > 0.25) &&
            ((z = M),
            yt(e, { x: _.x, y: 0, z: _.z }, 'strongHit', o0 ? 0.9 : 0.5, 22),
            yt(e, { x: _.x, y: 0, z: _.z }, 'boom', o0 ? 0.45 : 0.25, 22)));
      }
    }
    return !0;
  }),
    (!d.driver || !a.effects.includes(d.driver)) && (d.driver = a.add({ update: (S) => tv(e, S) })));
}
const sv = 1.3,
  ur = 0.92,
  B2 = 1;
function av(e, t, o) {
  var q, F;
  const s = e.fx,
    a = ls(e),
    n = id(t.el),
    i = si(n),
    l = ai(n),
    r = ni(e),
    c = Math.max(1, Math.min(4, t.n)),
    d = t.R,
    p = t.w,
    f = t.dur,
    u = $p(e, o),
    h = u ? Yr(e, n, !1, 1, 6) : null,
    x = u ? c - 1 : c,
    m = x > 0 ? Yr(e, n, !0, x, 7) : null,
    v = Qi(e, 'court', n),
    y = d + t.r + 2.5;
  (v.scale.set(2 * y, 1, 2 * y), v.position.set(t.x, 0.045, t.z));
  const B = v.material.uniforms;
  ((B.uMode.value = 1),
    B.uC.value.set(t.x, t.z),
    (B.uR.value = d),
    (B.uHalf.value = t.r),
    (B.uW.value = p),
    (B.uN.value = c),
    e.scene.add(v),
    h && ((h.visible = !1), e.scene.add(h)),
    m && ((m.visible = !1), e.scene.add(m)));
  const L = { x: t.x, y: 0, z: t.z };
  (Yo(o) && ((F = (q = o.model) == null ? void 0 : q.play) == null || F.call(q, 'cast', 0.6)),
    yt(e, L, 'whoosh', 0.8, 26));
  const b = Array.from({ length: c }, () => new T1()),
    A = (O, _, N) => {
      const I = t.a0 + _ * p + (O / c) * ho;
      return N.set(t.x + Math.cos(I) * d, sv + 0.12 * Math.sin(_ * 3.1 + O * 2), t.z + Math.sin(I) * d);
    },
    w = new W(),
    C = new W(),
    M = new W(),
    R = new W(),
    $ = new W();
  A(0, 0, R);
  const U = (O, _) => {
      const N = t.a0 + O * p;
      return _.set(-Math.sin(N) * d * p, 0, Math.cos(N) * d * p);
    },
    z = t.t + f + B2 + 0.4,
    T = new Array(c).fill(-9);
  let D = !1,
    P = !1,
    E = !1,
    k = !1,
    S = 0;
  R1(
    e,
    o,
    (O, _, N) => {
      const I = s.time,
        g = _ - t.t;
      ((B.uTime.value = I),
        h && (h.material.uniforms.uTime.value = I),
        m && (m.material.uniforms.uTime.value = I),
        u && !P && Tp(e, o));
      const H = T0(-t.t, 0, g),
        j = 1 - T0(f, f + 0.35, g);
      ((B.uFill.value = H * j),
        (B.uOK.value = (0.35 + 0.65 * T0(-0.15, 0, g)) * H * j),
        (B.uAlpha.value = N));
      for (let Q = 0; Q < c; Q++) (A(Q, Math.min(g, f), S0), B.uO.value[Q].set(S0.x, S0.z));
      if (
        (!D &&
          _ >= ya &&
          ((D = !0),
          Hs(o, w),
          u && Ep(o),
          C.copy(w).add(S0.set(0, 2.5, 0)),
          U(0, ao),
          M.copy(R).addScaledVector(ao, -(t.t - ya) / 3),
          u && N >= 1 && (yt(e, L, 'hawk', 0.9, 30), jo(s, r, w.x, w.y, w.z, Q0(a, 4, 3, 2), 0.3, 2))),
        !E && g >= 0 && ((E = !0), N >= 1))
      )
        for (let Q = 0; Q < c; Q++) (A(Q, 0, S0), Yi(s, r, S0.x, S0.z, Q0(a, 6, 4, 2), 0.6, 2, 1.8, 0.4));
      if (!k && g >= f && ((k = !0), N >= 1)) {
        (yt(e, L, 'whoosh', 0.9, 26), u && yt(e, L, 'hawk', 0.7, 30));
        for (let Q = u ? 1 : 0; Q < c; Q++)
          (A(Q, f, S0),
            s.burst(S0, {
              n: Q0(a, 16, 10, 6),
              speed: 6,
              up: 2,
              life: 0.5,
              size: 0.26,
              c0: i,
              c1: l,
              y: 0,
              grav: -1,
              spread: 1,
            }));
      }
      const G = H * j * N;
      m && (m.material.uniforms.uAlpha.value = G);
      let V = 0,
        X = !1;
      for (let Q = 0; Q < c; Q++) {
        const e0 = b[Q],
          o0 = u && Q === 0;
        let s0,
          d0 = 1,
          i0 = ur,
          v0 = !0;
        if (o0) {
          if (!D || P) v0 = !1;
          else if (g < 0) {
            const x0 = Me((_ - ya) / (t.t - ya));
            (Qr(b0, w, C, M, R, x0),
              e0.moveTo(b0.x, b0.y, b0.z, O, 0.18),
              (s0 = e0.beat(O, 3.2, 0.8, 0.2)),
              (d0 = T0(0.6, 1, x0)),
              (i0 = 0.6 + (ur - 0.6) * T0(0, 0.3, x0)));
          } else if (g <= f)
            (A(0, g, b0),
              e0.moveTo(b0.x, b0.y, b0.z, O, 0.22),
              (s0 = e0.beat(O, 2.3, 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(g * 1.4)), 0.12)));
          else {
            const x0 = Me((g - f) / B2);
            (A(0, f, $),
              U(f, ao),
              Hs(o, jt),
              C.copy($)
                .addScaledVector(ao, 0.25)
                .add(S0.set(0, 2.2, 0)),
              M.set(jt.x, jt.y + 2.5, jt.z),
              Qr(b0, $, C, M, jt, x0),
              e0.moveTo(b0.x, b0.y, b0.z, O, 0.18),
              (s0 = x0 < 0.75 ? e0.beat(O, 2.6, 0.7, 0.2) : 0.9),
              (d0 = T0(0.6, 0.95, x0)),
              (i0 = ur * (1 - 0.3 * T0(0.8, 1, x0))),
              x0 >= 1 &&
                ((P = !0), (v0 = !1), An(o), N >= 1 && jo(s, r, jt.x, jt.y, jt.z, Q0(a, 4, 3, 2), 0.3, 1.5)));
          }
          h &&
            ((h.visible = v0 && N > 0),
            h.visible &&
              (In(h, 0, e0, i0, s0, 0, d0),
              (h.instanceMatrix.needsUpdate = !0),
              (h.instanceColor.needsUpdate = !0)),
            (h.material.uniforms.uAlpha.value = N));
        } else {
          const x0 = Math.min(g, f + 0.35);
          (A(Q, x0, b0),
            g > f && (b0.y += (g - f) * 3),
            e0.moveTo(b0.x, b0.y, b0.z, O, 0.22),
            (s0 = e0.beat(O, 2.3, 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(g * 1.4 + Q)), 0.12)),
            (i0 = ur * (0.75 + 0.25 * H)),
            (v0 = G > 0.003),
            v0 ? ((X = !0), In(m, V, e0, i0, s0, 0, d0)) : m.setMatrixAt(V, Ap),
            V++,
            g < 0 && N > 0 && Math.random() < 0.7 && Sp(s, b0.x, b0.y, b0.z, 1, 2.2, 1, i, l));
        }
        v0 &&
          N > 0 &&
          g >= 0 &&
          g <= f &&
          (Dp(s, e0, i0, 0, Q0(a, 2, 1, 1), i, l),
          (S += O * Q0(a, 6, 4, 2)),
          S >= 1 && ((S -= 1), Yi(s, r, e0.p.x, e0.p.z, 1, 0.4, 1.4, 1.3, 0.35)),
          e.near(e0.p, 3.5) && _ - T[Q] > 0.8 && ((T[Q] = _), yt(e, e0.p, 'whoosh', 0.7, 10)));
      }
      return (
        m && ((m.visible = X), (m.instanceMatrix.needsUpdate = !0), (m.instanceColor.needsUpdate = !0)),
        _ < z
      );
    },
    () => {
      ($1(e, v, h, m), u && !P && An(o));
    },
  );
}
const D2 = 1.05,
  nv = 0.16;
function iv(e, t, o) {
  var A, w, C, M;
  const s = e.fx,
    a = ls(e),
    n = id(t.el),
    i = si(n),
    l = ai(n),
    r = ni(e),
    c = !!t.again,
    d = -1,
    p = { x: t.x, y: 0, z: t.z },
    f = Qi(e, 'court', n, c ? 4 : 3);
  (f.scale.set(2 * t.r + 2, 1, 2 * t.r + 2), f.position.set(t.x, 0.05 + (c ? 0.004 : 0), t.z));
  const u = f.material.uniforms;
  ((u.uMode.value = 0),
    u.uC.value.set(t.x, t.z),
    u.uDir.value.set(t.dx, t.dz),
    (u.uA.value = t.a),
    (u.uR.value = t.r),
    (u.uSide.value = d),
    (u.uSeed.value = m0(0, 40)));
  const h = new Yt(Bp(t.a, a), Go('arc', e, n));
  ((h.frustumCulled = !1),
    (h.renderOrder = 8),
    h.position.set(t.x, D2, t.z),
    h.scale.setScalar(t.r),
    (h.rotation.y = Math.atan2(t.dx, t.dz)));
  const x = h.material.uniforms;
  ((x.uA.value = t.a), (x.uSide.value = 1), (h.visible = !1));
  let m = null;
  if (!c && zp(o)) {
    ((m = Qi(e, 'court', n, 2)), m.scale.copy(f.scale), m.position.set(t.x, 0.046, t.z));
    const R = m.material.uniforms;
    ((R.uMode.value = 0),
      (R.uPre.value = 1),
      R.uC.value.set(t.x, t.z),
      R.uDir.value.set(-t.dx, -t.dz),
      (R.uA.value = t.a),
      (R.uR.value = t.r),
      e.scene.add(m));
  }
  (e.scene.add(f, h),
    Yo(o) &&
      (c
        ? (w = (A = o.model) == null ? void 0 : A.play) == null || w.call(A, 'spin', t.t + 0.12)
        : (M = (C = o.model) == null ? void 0 : C.play) == null || M.call(C, 'attack2', t.t / 0.36)),
    yt(e, p, 'swordQi', c ? 0.5 : 0.7, 24));
  const v = t.t + 1.9;
  let y = !1,
    B = 0;
  const L = t.dx,
    b = t.dz;
  R1(
    e,
    o,
    (R, $, U) => {
      const z = s.time,
        T = $ - t.t;
      if (
        ((u.uTime.value = z),
        (x.uTime.value = z),
        (u.uFill.value = Me($ / t.t)),
        (u.uAge.value = T >= 0 ? T : -1),
        (u.uAlpha.value = U * (1 - T0(v - 0.7, v, $))),
        m &&
          ((m.material.uniforms.uTime.value = z),
          (m.material.uniforms.uAlpha.value = U * T0(0, 0.2, $) * (1 - T0(0.85, 1, $))),
          (m.visible = $ < 1)),
        T < 0 && U > 0)
      )
        for (
          Yo(o) &&
            Math.random() < 0.7 &&
            (Lp(o, 'weaponTip', ao, 2.5), Sp(s, ao.x, ao.y, ao.z, 1, 2.5, 1, i, l)),
            B += R * Q0(a, 10, 6, 3) * Me($ / t.t);
          B >= 1;
        ) {
          B -= 1;
          const D = m0(-t.a, t.a),
            P = m0(1.5, t.r),
            E = Math.cos(D),
            k = Math.sin(D),
            S = t.x + (L * E - b * k) * P,
            q = t.z + (b * E + L * k) * P;
          s.smoke.emit(S, 0.15, q, 0, m0(0.3, 0.8), 0, m0(0.5, 0.8), 0.4, 1, r.sand, r.sand2, 0.3, 1, 0);
        }
      if (!y && T >= 0 && ((y = !0), U >= 1)) {
        (yt(e, p, 'slash', 1, 24),
          yt(e, p, 'whoosh', c ? 1 : 1.3, 26),
          yt(e, p, 'clank', 0.4, 20),
          rd(e, p, c ? 0.35 : 0.5, 16));
        const D = Q0(a, 22, 14, 8);
        for (let P = 0; P < D; P++) {
          const E = ((P / (D - 1)) * 2 - 1) * t.a,
            k = m0(t.r * 0.45, t.r),
            S = Math.cos(E),
            q = Math.sin(E),
            F = L * S - b * q,
            O = b * S + L * q,
            _ = t.x + F * k,
            N = t.z + O * k;
          (s.smoke.emit(
            _,
            0.3,
            N,
            F * m0(2, 4),
            m0(0.6, 1.5),
            O * m0(2, 4),
            m0(0.7, 1.1),
            0.9,
            2.2,
            r.sand,
            r.sand2,
            0.45,
            1.8,
            0.3,
          ),
            s.sparks.emit(
              _,
              D2,
              N,
              F * m0(3, 7),
              m0(0.5, 2),
              O * m0(3, 7),
              m0(0.25, 0.45),
              m0(0.16, 0.26),
              0.03,
              P & 1 ? i : Pm,
              l,
              1,
              2,
              4,
            ));
        }
      }
      return (
        T >= -0.02 && T < 0.7 && U > 0
          ? ((h.visible = !0),
            (x.uAge.value = Math.max(0, T)),
            (x.uHead.value = -t.a + (2 * t.a + 0.6) * T0(0, nv, T)),
            (x.uAlpha.value = U))
          : (h.visible = !1),
        $ < v
      );
    },
    () => $1(e, f, h, m),
  );
}
function lv(e, t) {
  if (!Yo(t)) return;
  const o = e.fx,
    s = ls(e),
    a = ld(t),
    n = si(a),
    i = ai(a),
    l = ni(e),
    r = { x: t.pos.x, y: 0, z: t.pos.z },
    c = Yr(e, a, !0, 1, 7),
    d = Qi(e, 'court', a, 2);
  (d.scale.set(26, 1, 26), d.position.set(r.x, 0.04, r.z));
  const p = d.material.uniforms;
  ((p.uMode.value = 2),
    p.uC.value.set(r.x, r.z),
    (p.uSeed.value = m0(0, 40)),
    (p.uHalf.value = 0.6),
    e.scene.add(c, d),
    yt(e, r, 'hawk', 1, 34),
    yt(e, r, 'whoosh', 1, 30));
  const f = new T1();
  (f.f.set(Math.sin(t.rotY || 0), 0, Math.cos(t.rotY || 0)), (f.yaw = t.rotY || 0));
  let u = !1;
  const h = c.material.uniforms;
  R1(
    e,
    t,
    (x, m, v) => {
      const y = o.time;
      ((h.uTime.value = y), (p.uTime.value = y), Hs(t, S0));
      const B = T0(0, 0.25, m) * (1 - T0(1, 1.6, m));
      (f.p.set(S0.x, S0.y + 0.9 + 0.9 * T0(0, 1.6, m), S0.z),
        f.f.set(Math.sin(f.yaw), 0.15, Math.cos(f.yaw)).normalize(),
        In(c, 0, f, 1.7 + 0.5 * T0(0, 0.4, m), -0.35 + 0.2 * Math.sin(m * 9) * (1 - T0(0.3, 0.8, m)), 0, 1),
        (c.instanceMatrix.needsUpdate = !0),
        (c.instanceColor.needsUpdate = !0),
        (h.uAlpha.value = B * v),
        !u && m > 0.5 && ((u = !0), v >= 1 && yt(e, r, 'hawk', 0.7, 34)));
      const L = 1 + 8.5 * (1 - Math.pow(1 - Me((m - 0.15) / 0.8), 2));
      if (
        ((p.uR.value = L),
        (p.uFill.value = T0(0.1, 0.2, m) * (1 - T0(0.8, 1.4, m))),
        (p.uAlpha.value = v),
        m < 0.9 && v > 0)
      ) {
        if (Math.random() < Q0(s, 0.9, 0.6, 0.35)) {
          const b = m0(0, ho);
          o.sparks.emit(
            r.x + Math.cos(b) * L,
            0.3,
            r.z + Math.sin(b) * L,
            Math.cos(b) * 4,
            m0(0.5, 1.5),
            Math.sin(b) * 4,
            0.4,
            0.3,
            0.05,
            n,
            i,
            0.8,
            1,
            0,
          );
        }
        if (
          (Math.random() < Q0(s, 0.5, 0.35, 0.2) && jo(o, l, S0.x, S0.y + 0.8, S0.z, 1, 0.8, 2),
          Math.random() < Q0(s, 0.6, 0.4, 0.2))
        ) {
          const b = m0(0, ho);
          Yi(o, l, r.x + Math.cos(b) * L, r.z + Math.sin(b) * L, 1, 0.3, 3, 1.8, 0.4);
        }
      }
      return m < 1.7;
    },
    () => $1(e, c, d),
  );
}
function rv(e, t) {
  var v, y;
  if (!Yo(t)) return;
  const o = e.fx,
    s = ls(e),
    a = ld(t),
    n = si(a),
    i = ai(a),
    l = ni(e),
    r = { x: t.pos.x, y: 0, z: t.pos.z },
    c = Yr(e, a, !0, 1, 7),
    d = Qi(e, 'court', a, 2);
  (d.scale.set(30, 1, 30), d.position.set(r.x, 0.04, r.z));
  const p = d.material.uniforms;
  ((p.uMode.value = 2),
    p.uC.value.set(r.x, r.z),
    (p.uSeed.value = m0(0, 40)),
    (p.uHalf.value = 0.9),
    e.scene.add(c, d),
    (y = (v = t.model) == null ? void 0 : v.play) == null || y.call(v, 'cast', 1.2),
    yt(e, r, 'hawk', 1, 36),
    yt(e, r, 'kingWake', 0.5, 30));
  const f = new T1();
  f.yaw = t.rotY || 0;
  const u = 0.75;
  let h = !1,
    x = 0;
  const m = c.material.uniforms;
  R1(
    e,
    t,
    (B, L, b) => {
      const A = o.time;
      ((m.uTime.value = A), (p.uTime.value = A), Hs(t, S0));
      const w = T0(0, u, L);
      (f.p.set(S0.x, S0.y + 0.5 + 1.9 * w, S0.z),
        f.f.set(Math.sin(f.yaw), 0.25 - 0.2 * w, Math.cos(f.yaw)).normalize());
      const C =
        L < u
          ? 0.2 + 0.95 * T0(0, u * 0.8, L)
          : 1.15 - 1.6 * T0(u, u + 0.18, L) + 0.3 * T0(u + 0.3, u + 1, L);
      if (
        (In(c, 0, f, 1.3 + 1.2 * w, C, 0, T0(u, u + 0.3, L)),
        (c.instanceMatrix.needsUpdate = !0),
        (c.instanceColor.needsUpdate = !0),
        (m.uAlpha.value = b * T0(0, 0.3, L) * (1 - T0(1.6, 2.3, L))),
        L < u && b > 0)
      ) {
        for (x += B * Q0(s, 50, 32, 18); x >= 1;) {
          x -= 1;
          const $ = A * 7 + m0(0, ho),
            U = m0(1.2, 2.6),
            z = m0(0.2, 3.5);
          o.sparks.emit(
            r.x + Math.cos($) * U,
            z,
            r.z + Math.sin($) * U,
            -Math.sin($) * 6,
            m0(1, 3),
            Math.cos($) * 6,
            m0(0.3, 0.5),
            m0(0.18, 0.3),
            0.04,
            n,
            i,
            0.8,
            0.5,
            0,
          );
        }
        Math.random() < 0.3 && jo(o, l, S0.x, S0.y + 0.5, S0.z, 1, 1, 2);
      }
      !h &&
        L >= u &&
        ((h = !0),
        b >= 1 &&
          (yt(e, r, 'whoosh', 1.6, 34),
          yt(e, r, 'hawk', 0.8, 36),
          yt(e, r, 'boom', 0.5, 30),
          rd(e, r, 0.7, 20),
          o.burst(
            { x: r.x, y: 0, z: r.z },
            {
              n: Q0(s, 40, 28, 16),
              speed: 15,
              up: 3,
              life: 0.6,
              size: 0.3,
              c0: Rp,
              c1: i,
              y: 0.6,
              grav: 2,
              spread: 0.4,
            },
          ),
          Yi(o, l, r.x, r.z, Q0(s, 22, 14, 8), 2.5, 5, 2.6, 0.5),
          jo(o, l, f.p.x, f.p.y, f.p.z, Q0(s, 12, 8, 4), 1.5, 3)));
      const M = L - u,
        R = M > 0 ? 1.5 + 10 * (1 - Math.pow(1 - Me(M / 0.9), 2.2)) : 0.5;
      return (
        (p.uR.value = R),
        (p.uFill.value = T0(0, 0.08, M) * (1 - T0(0.7, 1.4, M))),
        (p.uAlpha.value = b),
        L < 2.4
      );
    },
    () => $1(e, c, d),
  );
}
const U2 = new WeakMap();
function cv(e, t, o) {
  if (!t) return;
  const s = rf.get(t);
  if ((s && s.busy && e.time > s.until && An(t), t.dead || !e.near(t.pos, 26))) return;
  const a = e.fx,
    n = zp(t),
    i = !!(s && s.busy);
  let l = (U2.get(t) || 0) + o * (n ? 3 : 0.5) * (a.budget < 0.5 ? 0.6 : 1);
  if (
    l >= 1 &&
    ((l -= 1),
    Hs(t, S0),
    !i && Math.random() < (n ? 0.25 : 1) && jo(a, ni(e), S0.x, S0.y + 0.2, S0.z, 1, 0.25, 0.5),
    n)
  ) {
    const r = ld(t),
      c = si(r),
      d = ai(r),
      p = m0(0, ho);
    a.sparks.emit(
      S0.x + Math.cos(p) * 0.6,
      S0.y + m0(-0.2, 0.4),
      S0.z + Math.sin(p) * 0.6,
      -Math.sin(p) * 1.6,
      m0(0.4, 1),
      Math.cos(p) * 1.6,
      0.5,
      0.2,
      0.03,
      c,
      d,
      0.7,
      0.5,
      0,
    );
  }
  U2.set(t, l);
}
function fv(e) {
  const t = e.fx,
    o = ls(e);
  (t.keepMesh(Vr(o), Go('eagle', e), !0),
    t.keepMesh(ff(), Go('hunt', e), !0),
    t.keepMesh(ff(), Go('court', e), !1),
    t.keepMesh(Bp(0.75, o), Go('arc', e), !1));
}
const dv = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: rv, kcone: iv, khunt: ov, korbit: av, tick: cv, wake: lv, warm: fv },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  kp = Math.PI,
  Re = kp * 2,
  Y = (e, t) => e + Math.random() * (t - e),
  je = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  X0 = (e, t, o) => {
    const s = je((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  la = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  nt = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Ee = (e) => !!e && !e.dead,
  Op = new be(),
  Zr = new _t(),
  Xr = new W(),
  Jr = new W(),
  Y0 = new W(),
  j0 = new W(),
  hr = new W(),
  qp = new W(0, 1, 0),
  Ua = new be().makeScale(0, 0, 0),
  ud = B0.hoa.rgb,
  hd = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || ud;
  },
  pd = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || ud;
  },
  ii = (e) => [e[0] * 1.15, e[1] * 1.45, e[2] * 1.2],
  li = (e) => [e[0] * 0.5, e[1] * 0.26, e[2] * 0.12],
  ne = [3.2, 2.6, 1.7],
  E1 = (e) => {
    var t, o;
    try {
      return ((o = (t = e.world) == null ? void 0 : t.getTime) == null ? void 0 : o.call(t)) === 'night';
    } catch {
      return !1;
    }
  },
  uv = [
    [0.6, 0.46, 0.32],
    [0.46, 0.34, 0.23],
  ],
  hv = [
    [0.3, 0.26, 0.24],
    [0.2, 0.17, 0.16],
  ],
  pv = [
    [0.56, 0.33, 0.18],
    [0.36, 0.24, 0.16],
  ],
  xv = [
    [0.42, 0.22, 0.12],
    [0.16, 0.11, 0.09],
  ],
  xd = (e) => (E1(e) ? hv : uv),
  B1 = (e) => (E1(e) ? xv : pv);
function O0(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function Nn(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function ba(e, t, o, s = 2.4) {
  var a;
  return Ee(e) &&
    (a = e.model) != null &&
    a.getAnchor &&
    (o.set(NaN, NaN, NaN),
    e.model.getAnchor(t, o),
    Number.isFinite(o.x) && Number.isFinite(o.y) && o.distanceToSquared(e.pos) < 196)
    ? o
    : o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
const Pp = (e) => (e ? (e.rotY ?? e.facing ?? 0) : 0);
function Cl(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && t && t.dead && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function mv(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * Re,
      p = Y(a, n),
      f = Y(0.3, 0.5),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + Y(-0.8, 1);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, Y(0.12, 0.2), 0.04, l, r, 1, 0, 0);
  }
}
function Zi(e, t, o, s, a, n, i = 1.5, l = 0.5, r = 2) {
  for (let c = 0; c < s; c++) {
    const d = Math.random() * Re,
      p = Math.cos(d),
      f = Math.sin(d);
    e.smoke.emit(
      t + p * a * Math.random(),
      Y(0.15, 0.5),
      o + f * a * Math.random(),
      p * Y(0.6, r),
      Y(0.5, 1.4),
      f * Y(0.6, r),
      Y(0.7, 1.2),
      i * 0.5,
      i * 1.5,
      n[0],
      n[1],
      l,
      2.2,
      -0.2,
    );
  }
}
function uf(e, t, o, s, a, n, i, l = 2, r = 0.5) {
  for (let c = 0; c < s; c++) {
    const d = (c / s) * Re + Math.random() * 0.3,
      p = Math.cos(d),
      f = Math.sin(d),
      u = n * Y(0.6, 1.1);
    e.smoke.emit(
      t + p * a,
      Y(0.2, 0.5),
      o + f * a,
      p * u,
      Y(0.4, 1.4),
      f * u,
      Y(0.7, 1.2),
      l * 0.5,
      l * 1.4,
      i[0],
      i[1],
      r,
      2.4,
      -0.3,
    );
  }
}
const md = (e, t, o, s, a, n, i = 1) =>
    e.sparks.emit(
      t,
      o,
      s,
      Y(-0.5, 0.5),
      Y(1.2, 2.6),
      Y(-0.5, 0.5),
      Y(0.6, 1.1),
      Y(0.1, 0.17) * i,
      0.02,
      a,
      n,
      1,
      0.6,
      -0.6,
    ),
  D1 =
    xt +
    `
uniform float uLdr;
uniform vec3 uEl;
float fbm2(vec2 p){ return 0.62 * vnoise(p) + 0.38 * vnoise(p * 2.07 + 13.1); }
vec3 fireCol(){ return uEl * vec3(1.15, 1.3, 1.0); }
const vec3 WHOT = vec3(3.2, 2.5, 1.5);

vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }

float shoe(vec2 q, float s){
q /= s;
float r = length(q), e = fwidth(r) * 1.2 + 0.004;
float band = smoothstep(0.5 - e, 0.5, r) * (1.0 - smoothstep(0.96 - e, 0.96, r));
float heel = (1.0 - smoothstep(-0.22, -0.12, q.y)) * (1.0 - smoothstep(0.4, 0.5, abs(q.x)));
return band * (1.0 - heel);
}
`,
  vv = `
varying vec2 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  wv = `
varying vec2 vL; varying vec3 vI;
void main(){
vI = instanceColor;
vL = vec2(position.x * length(instanceMatrix[0].xyz), (position.z + 0.5) * length(instanceMatrix[2].xyz) - 1.25);
gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`,
  yv =
    D1 +
    `
uniform vec2 uC, uS, uF;
uniform float uSeed, uTime, uAlpha;
uniform float uStamp, uHeat, uCrack;
uniform vec4 uCone; uniform float uConeFill, uConeAge, uSweep;
uniform vec4 uWheel; uniform float uWDir;
varying vec2 vW;
void main(){
vec2 p = vW - uC; float d = length(p);
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = fireCol();
vec3 g = vec3(0.0); float a = 0.0;
float ang = atan(p.y, p.x);

if (uCone.w > 0.0){
vec2 F = uCone.xy, Lf = vec2(F.y, -F.x);
float sa = atan(dot(p, Lf), dot(p, F));
float A = uCone.z, Rc = uCone.w;
float ex = d * sin(clamp(abs(sa) - A, -1.5, 1.5));
float ee = fwidth(ex) * 1.2 + 0.002;
float inA = 1.0 - smoothstep(-ee, 0.0, ex);
float inR = 1.0 - smoothstep(Rc - e, Rc, d);
float inside = inA * inR;
float sideL = (1.0 - smoothstep(0.07, 0.07 + ee, abs(ex + 0.07))) * inR;
float arcL = (1.0 - smoothstep(0.07, 0.07 + e, abs(d - Rc + 0.07))) * inA;
float back = (1.0 - smoothstep(0.24, 0.24 + ee, abs(ex - 0.15))) * (1.0 - smoothstep(Rc, Rc + 0.3, d))
+ (1.0 - smoothstep(0.24, 0.24 + e, abs(d - Rc - 0.15))) * (1.0 - smoothstep(0.3, 0.3 + ee, ex));
float pre = uConeAge < 0.0 ? 1.0 : exp(-uConeAge * 6.0);
float pulse = 0.82 + 0.18 * sin(uTime * 15.0);
g += L * (sideL + arcL) * pulse * 0.9 * pre;
a += (back * 0.5 + (sideL + arcL) * 0.15) * pre;
if (uConeAge < 0.0){

float fa = -A + 2.0 * A * uConeFill;
float done = 1.0 - smoothstep(fa - 0.01, fa, sa);
float fd = d * sin(sa - fa);
float front = (1.0 - smoothstep(0.06, 0.06 + ee, abs(fd))) * step(0.0, cos(sa - fa)) * step(0.05, uConeFill);
float bp = fract(d / 1.6 + 0.5);
float arcs = smoothstep(0.45, 0.47, bp) * (1.0 - smoothstep(0.53, 0.55, bp)) * smoothstep(1.2, 2.0, d);
float n = vnoise(p * 1.3 + uSeed);
g += inside * (L * 0.012 + L * done * (0.022 + 0.035 * n) + mix(L, WHOT, 0.35) * front * 0.65 + L * arcs * (0.05 + 0.14 * done));
a += inside * (0.12 + 0.1 * uConeFill + done * 0.14 + arcs * 0.08);
} else {

float fl = exp(-uConeAge * 9.0), cool = exp(-uConeAge * 1.6);
float rr = abs(fbm2(vec2(sa * 4.0, d * 2.4) + uSeed) - 0.5);
float seam = (1.0 - smoothstep(0.012, 0.035 + fwidth(rr), rr)) * smoothstep(1.0, 2.5, d);
float rim = smoothstep(Rc - 2.2, Rc - 0.2, d);
g += inside * (WHOT * fl * 0.45 + mix(L * 0.6, mix(L, WHOT, 0.5), cool * cool) * seam * (0.08 + 0.9 * cool) + L * rim * cool * 0.35);
a += inside * (0.3 * smoothstep(0.0, 0.2, uConeAge) + 0.12 * fl + seam * 0.2 + rim * 0.15);
}
if (uSweep > -8.0){

float bd2 = d * sin(sa - uSweep);
float blade = (1.0 - smoothstep(0.0, 0.35, abs(bd2))) * step(0.0, cos(sa - uSweep)) * inR;
g += mix(L, WHOT, 0.5) * blade * 0.9;
a += blade * 0.2;
}
}

if (uStamp >= 0.0){
vec2 q = vW - uS; float ds = length(q);
vec2 Rt = vec2(-uF.y, uF.x);
float k = min(1.0, uStamp * 14.0), h = uHeat;
vec2 q1 = q - Rt * 0.36, q2 = q + Rt * 0.36;
vec2 l1 = vec2(dot(q1, Rt), dot(q1, uF)), l2 = vec2(dot(q2, Rt), dot(q2, uF));
float sh = max(shoe(l1, 0.42), shoe(l2, 0.42));
float pit = max(1.0 - smoothstep(0.3, 0.4, length(l1)), 1.0 - smoothstep(0.3, 0.4, length(l2)));
float es = fwidth(ds) * 1.2 + 0.002, an = atan(q.y, q.x);
float ray = abs(fract(an * 1.2732 + fbm2(q * 0.4 + uSeed) * 0.8) - 0.5) * ds;
float rays = (1.0 - smoothstep(0.02, 0.06 + 0.012 * ds + fwidth(ray), ray)) * smoothstep(0.7, 1.1, ds) * (1.0 - smoothstep(uCrack * 0.55, uCrack, ds));
float r2 = abs(fbm2(q * 1.1 + uSeed * 1.3) - 0.5);
float cells = (1.0 - smoothstep(0.008, 0.018 + fwidth(r2), r2)) * (1.0 - smoothstep(1.0, uCrack * 0.6, ds)) * step(0.8, ds);
float cr = max(rays, cells * 0.8);
float scorch = 1.0 - smoothstep(uCrack * 0.3, uCrack * 0.9, ds);
g += (mix(L, WHOT, 0.6) * sh * (0.25 + 1.1 * h) + L * pit * 0.05) * k + mix(L * 0.5, WHOT, h * h) * cr * (0.1 + 1.1 * h) * k;
a += (sh * 0.7 + pit * 0.45 + cr * 0.3 + scorch * 0.22) * k;
}

if (uWheel.y > 0.0){
float WR = uWheel.x, rel = mod(uWDir * (ang - uWheel.w), 6.2832);
float drawn = 1.0 - smoothstep(uWheel.z - 0.05, uWheel.z, rel);
float rim = 1.0 - smoothstep(0.1, 0.1 + e, abs(d - WR));
float rimB = 1.0 - smoothstep(0.3, 0.3 + e, abs(d - WR - 0.05));
float sp = (fract((ang - uWheel.w) / 6.2832 * 6.0 + 0.5) - 0.5) * 1.0472 * d;
float spoke = (1.0 - smoothstep(0.08, 0.08 + fwidth(sp) * 1.2 + 0.002, abs(sp))) * smoothstep(0.9, 1.1, d) * (1.0 - smoothstep(WR - 0.1, WR, d));
float hub = 1.0 - smoothstep(0.08, 0.08 + e, abs(d - 1.0));
float m = max(max(rim, spoke), hub);
float k = uWheel.y;
g += mix(L, WHOT, 0.4 * uHeat) * m * (0.35 + 0.9 * uHeat) * k * max(drawn, hub);
a += (m * 0.35 + rimB * 0.35) * k * max(drawn, hub);
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  bv =
    D1 +
    `
uniform float uW, uL, uFill, uAge, uSeed, uTime, uAlpha, uNight;
varying vec2 vL; varying vec3 vI;
void main(){
float sd = vL.x, al = vL.y, hw = uW * 0.5, as = abs(sd), seed = vI.y;
vec2 p = vL;
if (al < -1.0 || al > uL + 0.7 || as > hw + 0.6) discard;
float ex = fwidth(sd) * 1.2 + 0.002, ea = fwidth(al) * 1.2 + 0.002;
if (vI.x > 0.5){

float inS = 1.0 - smoothstep(hw - ex, hw, as), inA = smoothstep(-0.4, 0.0, al) * (1.0 - smoothstep(uL - 0.4, uL, al));
float dash = (1.0 - smoothstep(0.07, 0.07 + ex, as)) * step(0.5, fract(al / 1.5)) * step(0.8, al) * step(al, uL - 0.8) * inA;
float soft = inS * inA * (1.0 - smoothstep(hw * 0.4, hw, as));
float k = (uAge < 0.0 ? 1.0 : exp(-uAge * 5.0)) * uAlpha;
vec3 P = mix(vec3(1.5, 1.38, 1.2), vec3(0.62, 0.66, 0.78), uNight);
gl_FragColor = premul(P * (soft * 0.08 + dash * 0.5) * k, (soft * 0.04 + dash * 0.22) * k);
return;
}
vec3 L = fireCol();
vec3 g = vec3(0.0); float a = 0.0;
float inS = 1.0 - smoothstep(hw - ex, hw, as);
float inA = smoothstep(-0.4 - ea, -0.4, al) * (1.0 - smoothstep(uL - ea, uL, al));
float inside = inS * inA;
float pre = uAge < 0.0 ? 1.0 : exp(-uAge * 7.0);

float sideL = (1.0 - smoothstep(0.07, 0.07 + ex, abs(as - hw + 0.07))) * inA;
float endL = (1.0 - smoothstep(0.07, 0.07 + ea, abs(al - uL + 0.07))) * inS;
float outA = smoothstep(0.0, 1.5, al);
float back = (1.0 - smoothstep(0.24, 0.24 + ex, abs(as - hw - 0.15))) * inA * outA
+ (1.0 - smoothstep(0.24, 0.24 + ea, abs(al - uL - 0.15))) * (1.0 - smoothstep(hw + 0.3, hw + 0.3 + ex, as));
float pulse = 0.82 + 0.18 * sin(uTime * 16.0 + seed);
g += L * (sideL + endL) * pulse * 0.85 * pre;
a += (back * 0.5 + (sideL + endL) * 0.15) * pre;
if (uAge < 0.0){

float f = uFill * uL;
float done = 1.0 - smoothstep(f - ea, f, al);
float front = (1.0 - smoothstep(0.0, 0.12 + ea, abs(al - f))) * step(0.1, uFill);

float cp = fract((al - as * 0.9) / 1.9 - uTime * 1.3);
float chev = smoothstep(0.0, 0.05, cp) * (1.0 - smoothstep(0.14, 0.2, cp)) * (1.0 - smoothstep(hw - 0.4, hw - 0.25, as)) * smoothstep(1.2, 2.0, al) * (1.0 - smoothstep(uL - 3.0, uL - 2.6, al));

float hl = (al - (uL - 2.5)) / 2.1;
float wv = hw * 0.6 * sqrt(max(0.0, sin(clamp(hl, 0.0, 1.0) * 3.1416))) * (1.0 - 0.45 * hl);
float leaf = (1.0 - smoothstep(0.05, 0.05 + ex, abs(as - wv))) * step(0.0, hl) * step(hl, 1.0);
float n = vnoise(p * 1.4 + seed);
float sk = vI.z > 0.5 ? 0.55 : 1.0;
g += inside * (L * 0.012 + L * done * (0.022 + 0.035 * n) + mix(L, WHOT, 0.4) * front * 0.6 + L * chev * (0.06 + 0.2 * done) + mix(L, WHOT, 0.2) * leaf * (0.25 + 0.5 * done)) * sk;
a += inside * (0.12 + 0.1 * uFill + done * 0.14 + chev * 0.08 + leaf * 0.15 + (1.0 - sk) * 0.25 * done);
} else {

float reach = 1.0 - smoothstep(uFill * uL - 0.3, uFill * uL, al);
float fl = exp(-uAge * 9.0) * (vI.z > 0.5 ? 0.55 : 1.0), cool = exp(-uAge * 1.7);
float rr = abs(fbm2(vec2(al * 0.7, sd * 1.6) + seed) - 0.5);
float seam = (1.0 - smoothstep(0.01, 0.03 + fwidth(rr), rr)) * (1.0 - smoothstep(hw * 0.4, hw, as));
float furrow = 1.0 - smoothstep(hw * 0.25, hw * 0.95, as);
g += inside * reach * (WHOT * fl * 0.3 + mix(L * 0.6, mix(L, WHOT, 0.5), cool * cool) * seam * (0.08 + 0.9 * cool) + L * furrow * 0.1 * cool);
a += inside * reach * (furrow * 0.45 + 0.1 * (1.0 - fl) + seam * 0.2);
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  Mv = `
varying vec2 vUv; varying vec3 vI; varying float vC;
void main(){
vI = instanceColor;
float a = position.x * vI.y * 6.2831853;
float r = length(instanceMatrix[0].xyz);
vC = vI.y * 6.2831853 * r;
vUv = vec2(position.x * vC, position.y);
gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(sin(a), position.y, cos(a), 1.0);
}`,
  zv =
    D1 +
    `
uniform float uTime, uAlpha, uNight;
varying vec2 vUv; varying vec3 vI; varying float vC;
float billow(float x, float y, float sd){
return fbm2(vec2(x * 1.1 + sd, y * 1.3 - uTime * 1.6)) * 0.7 + vnoise(vec2(x * 3.0 - sd, y * 2.4 - uTime * 3.6)) * 0.4;
}
void main(){
float k = vI.x;
if (k <= 0.003) discard;
float x = vUv.x, y = vUv.y, sd = vI.z;
float n = billow(x, y, sd);
if (vI.y > 0.999){ float sw = smoothstep(vC - 1.0, vC, x); if (sw > 0.0) n = mix(n, billow(x - vC, y, sd), sw); }
float ends = vI.y > 0.999 ? 1.0 : smoothstep(0.0, 1.4, x) * smoothstep(0.0, 1.4, vC - x);
float h = (0.2 + 1.05 * n * n * 1.5) * ends;
float body = 1.0 - smoothstep(h * 0.55, h, y);
float heat = clamp(1.0 - y / max(h * 0.6, 0.05), 0.0, 1.0);
vec3 L = fireCol();
vec3 dust = mix(vec3(0.3, 0.16, 0.07), vec3(0.11, 0.075, 0.06), uNight);

float ad = body * k * (0.5 - 0.25 * y);
float fire = body * k * smoothstep(0.45, 0.95, heat) * (0.6 + 0.4 * n);
vec3 fcol = mix(L * 0.8, WHOT * 0.75, smoothstep(0.85, 1.0, heat) * smoothstep(0.25, 0.0, y));
gl_FragColor = premul(dust * ad * (1.0 + 1.2 * heat) + fcol * fire * 0.55, ad + fire * 0.12);
}`,
  Cv = `
varying vec3 vN, vW, vI; varying float vY;
void main(){
vI = instanceColor; vY = position.y;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
vW = w.xyz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  Av =
    D1 +
    `
uniform float uTime, uAlpha;
varying vec3 vN, vW, vI; varying float vY;
void main(){
float k = vI.x * uAlpha;
if (k <= 0.003) discard;
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
vec3 V = normalize(cameraPosition - vW);
float f = abs(dot(N, V));
float head = smoothstep(0.76, 0.84, vY);
float flow = vnoise(vec2(vY * vI.z * 1.3 - uTime * 10.0, f * 3.0 + vI.y));
vec3 L = fireCol();
vec3 col = mix(L, WHOT, f * f * (0.3 + 0.7 * head)) * (0.65 + 0.6 * flow);
float al = k * (0.25 + 0.65 * f) * (0.7 + 0.3 * flow);
gl_FragColor = premul(col * al * 1.4, al * 0.55);
}`,
  k2 = () => new Zt(),
  Rv = {
    ground: {
      vs: vv,
      fs: yv,
      decal: 1,
      u: () => ({
        uC: k2(),
        uS: k2(),
        uF: new Zt(0, 1),
        uSeed: 0,
        uStamp: -1,
        uHeat: 0,
        uCrack: 4,
        uCone: new Iu(0, 1, 0, 0),
        uConeFill: 0,
        uConeAge: -1,
        uSweep: -9,
        uWheel: new Iu(5, 0, 0, 0),
        uWDir: 1,
      }),
    },
    lane: { vs: wv, fs: bv, decal: 1, u: () => ({ uW: 2, uL: 10, uFill: 0, uAge: -1, uSeed: 0, uNight: 0 }) },
    curtain: { vs: Mv, fs: zv, side: bt, u: () => ({ uNight: 0 }) },
    lance: { vs: Cv, fs: Av, u: () => ({}) },
  },
  Lv = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function Ge(e, t, o = ud) {
  const s = Rv[e],
    a = {
      uLdr: { value: t && la(t) === 'low' ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return (
    a.uNight && t && (a.uNight.value = E1(t) ? 1 : 0),
    new U0({
      uniforms: a,
      vertexShader: s.vs,
      fragmentShader: s.fs,
      transparent: !0,
      depthWrite: !1,
      side: s.side ?? Yn,
      ...Lv,
      ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
    })
  );
}
const O2 = new Map(),
  vd = (e, t) => {
    let o = O2.get(e);
    return (o || ((o = t()), O2.set(e, o)), o);
  },
  wd = new Qt(new W(), 1e5),
  Fn = () =>
    vd('plane', () => {
      const e = new re(1, 1).rotateX(-kp / 2);
      return ((e.boundingSphere = wd), e);
    }),
  yd = (e) =>
    vd('curtain' + e, () => {
      const t = new re(1, 1, nt(e, 72, 48, 32), 1).translate(0.5, 0.5, 0);
      return ((t.boundingSphere = wd), t);
    }),
  Xi = (e) =>
    vd('lance' + e, () => {
      const t = [
          [0, 0],
          [0.34, 0],
          [0.4, 0.03],
          [0.32, 0.07],
          [0.32, 0.76],
          [0.55, 0.78],
          [0.5, 0.81],
          [1, 0.88],
          [0.5, 0.95],
          [0, 1],
        ],
        o = new Hr(
          t.map(([s, a]) => new Zt(s, a)),
          nt(e, 10, 8, 6),
        );
      return (o.computeVertexNormals(), (o.boundingSphere = wd), o);
    });
function Zs(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, Ua), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const U1 = (e, t, o, s, a, n, i, l, r) => {
    (Zr.setFromAxisAngle(qp, n), Xr.set(o, s, a), Jr.set(i, l, r), e.setMatrixAt(t, Op.compose(Xr, Zr, Jr)));
  },
  Xs = (e, t, o, s, a) => {
    const n = e.instanceColor.array;
    ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
  };
function bd(e, t, o, s = 3) {
  const a = new Yt(Fn(), Ge(t, e, o));
  return ((a.frustumCulled = !1), (a.renderOrder = s), a);
}
const k1 = (e, ...t) => {
  for (const o of t) o && (e.scene.remove(o), o.material.dispose(), o.isInstancedMesh && o.dispose());
};
function hf(e, t, o, s, a, n, i, l, r, c) {
  if (i <= 0.003 || a <= 0.05 || n <= 0.02) {
    (e.setMatrixAt(t, Ua), Xs(e, t, 0, l, c));
    return;
  }
  (U1(e, t, o, 0, s, r, a, n, a), Xs(e, t, i, l, c));
}
function Md(e, t, o, s, a, n, i, l, r, c) {
  (Y0.set(n, i, l).normalize(),
    Zr.setFromUnitVectors(qp, Y0),
    Xr.set(o, s, a),
    Jr.set(c, r, c),
    e.setMatrixAt(t, Op.compose(Xr, Zr, Jr)));
}
function Ji(e, t, o, s, a, n, i, l, r, c, d, p = 0.3) {
  for (let f = 1; f <= l; f++) {
    const u = f / l;
    e.sparks.emit(
      t + (a - t) * u,
      o + (n - o) * u,
      s + (i - s) * u,
      0,
      0.4,
      0,
      p * Y(0.8, 1.2),
      r * Y(0.85, 1.15),
      0.06,
      f === l ? ne : c,
      d,
      0.9,
      0,
      0,
    );
  }
}
const Es = 4.6;
function Sv(e, t, o) {
  var $, U;
  const s = e.fx,
    a = la(e),
    n = hd(t.el),
    i = ii(n),
    l = li(n),
    r = xd(e),
    c = pl(t),
    d = c.length,
    p = !!t.again,
    f = t.len + 0.5,
    u = t.w / 2,
    h = { x: t.x, y: 0, z: t.z },
    x = Zs(Fn(), Ge('lane', e, n), d, p ? 4 : 3),
    m = x.material.uniforms;
  ((m.uW.value = t.w), (m.uL.value = f), (m.uSeed.value = Y(0, 40)));
  for (let z = 0; z < d; z++) {
    const [T, D] = c[z],
      P = (f - 0.3) / 2;
    (U1(x, z, t.x + T * P, 0.1 + (p ? 0.006 : 0), t.z + D * P, Math.atan2(T, D), t.w + 1.6, 1, f + 2.2),
      Xs(x, z, 0, Y(0, 30), 0));
  }
  ((x.instanceMatrix.needsUpdate = !0), (x.instanceColor.needsUpdate = !0));
  const v = a === 'low' && p ? 0 : d,
    y = v ? Zs(Xi(a), Ge('lance', e, n), v, 6) : null,
    B = c.map(() => ({ seed: Y(0, 9), hit: !1 }));
  (e.scene.add(x),
    y && ((y.visible = !1), e.scene.add(y)),
    !p && Ee(o) && ((U = ($ = o.model) == null ? void 0 : $.play) == null || U.call($, 'spin', t.t + 0.1)),
    O0(e, h, 'staffSpin', p ? 0.55 : 0.9, 26),
    p || O0(e, h, 'boarCharge', 0.5, 24));
  const L = t.t + 2.4,
    b = { has: !1, x: 0, y: 0, z: 0 };
  let A = !1,
    w = !p,
    C = 0,
    M = 0;
  const R = y ? y.material.uniforms : null;
  Cl(
    e,
    o,
    (z, T, D) => {
      var k, S;
      const P = s.time,
        E = T - t.t;
      if (
        ((m.uTime.value = P),
        R && ((R.uTime.value = P), (R.uAlpha.value = D)),
        (m.uFill.value = E < 0 ? je(T / t.t) : 1),
        (m.uAge.value = E >= 0 ? E : -1),
        (m.uAlpha.value = D * (1 - X0(L - 0.9, L, T))),
        !w &&
          T >= 0.12 &&
          ((w = !0),
          Ee(o) &&
            ((S = (k = o.model) == null ? void 0 : k.play) == null ||
              S.call(k, 'spin', Math.max(0.3, t.t - 0.02)))),
        E < 0.05 &&
          D > 0 &&
          Ee(o) &&
          (ba(o, 'weaponTip', Y0, 2.2),
          b.has &&
            (b.x - Y0.x) ** 2 + (b.z - Y0.z) ** 2 < 36 &&
            Ji(s, b.x, b.y, b.z, Y0.x, Y0.y, Y0.z, nt(a, 6, 4, 2), 0.5 + 0.4 * je(T / t.t), i, l, 0.35),
          (b.has = !0),
          (b.x = Y0.x),
          (b.y = Y0.y),
          (b.z = Y0.z)),
        E < 0 && D > 0)
      ) {
        for (C += z * (p ? 10 : 18) * je(T / t.t) * s.budget; C >= 1;) {
          C -= 1;
          const q = (Math.random() * d) | 0,
            F = Y(0.6, f - 0.3),
            O = Y(-0.4, 0.4) * t.w;
          s.sparks.emit(
            t.x + c[q][0] * F + c[q][1] * O,
            0.15,
            t.z + c[q][1] * F - c[q][0] * O,
            0,
            Y(1.2, 2.6),
            0,
            Y(0.5, 0.9),
            Y(0.1, 0.18),
            0.02,
            i,
            l,
            1,
            0.8,
            -0.4,
          );
        }
        if (!p && Ee(o))
          for (M += z * nt(a, 14, 9, 5); M >= 1;) {
            M -= 1;
            const q = Math.random() * Re,
              F = Math.cos(q),
              O = Math.sin(q),
              _ = Y(0.9, 1.5);
            s.smoke.emit(
              o.pos.x + F * _,
              0.25,
              o.pos.z + O * _,
              -O * 3 + F,
              Y(0.4, 1.2),
              F * 3 + O,
              Y(0.6, 1),
              0.7,
              1.8,
              r[0],
              r[1],
              0.45,
              2,
              -0.2,
            );
          }
      }
      if (!A && E >= 0 && ((A = !0), D >= 1)) {
        (Nn(e, h, p ? 0.45 : 0.6, 18),
          O0(e, h, 'slash', 0.9, 24),
          O0(e, h, 'boom', p ? 0.55 : 0.8, 26),
          O0(e, h, 'flames', 0.55, 22));
        const q = nt(a, p ? 12 : 16, 10, 6);
        for (const [F, O] of c) {
          for (let _ = 0; _ < q; _++) {
            const N = Y(0.5, f),
              I = Y(2, 7),
              g = Y(-0.5, 0.5) * u;
            s.sparks.emit(
              t.x + F * N + O * g,
              0.2,
              t.z + O * N - F * g,
              F * I + Y(-1, 1),
              Y(3, 8),
              O * I + Y(-1, 1),
              Y(0.4, 0.8),
              Y(0.16, 0.28),
              0.03,
              ne,
              l,
              1,
              1.2,
              12,
              1,
            );
          }
          a !== 'low' && Zi(s, t.x + F * f * 0.6, t.z + O * f * 0.6, 2, 2, r, 2, 0.35);
        }
      }
      if (y) {
        let q = !1;
        const F = E + 0.16;
        if (F >= 0 && F < 0.8 && D > 0) {
          q = !0;
          const O = X0(0, 0.16, F),
            _ = 1.15 - 0.45 * X0(0.2, 0.8, F),
            N = (F < 0.42 ? 1 : 1 - X0(0.42, 0.8, F)) * X0(0, 0.04, F);
          for (let I = 0; I < v; I++) {
            const [g, H] = c[I],
              j = B[I],
              G = 0.3 + (f - Es - 0.3) * O;
            if (
              (Md(y, I, t.x + g * G, _ + 0.25, t.z + H * G, g, -0.25 / Es, H, Es, 0.26),
              Xs(y, I, N, j.seed, Es),
              O < 1)
            ) {
              const V = Math.max(0.3, G - 1.5);
              Ji(
                s,
                t.x + g * V,
                _,
                t.z + H * V,
                t.x + g * (G + Es * 0.5),
                _,
                t.z + H * (G + Es * 0.5),
                nt(a, 4, 3, 2),
                0.32,
                i,
                l,
                0.3,
              );
            } else
              Math.random() < 0.4 * N && md(s, t.x + g * (f - Y(0, Es)), _, t.z + H * (f - Y(0, Es)), i, l);
            if (O >= 1 && !j.hit) {
              j.hit = !0;
              const V = { x: t.x + g * (f - 0.4), y: 0, z: t.z + H * (f - 0.4) };
              (s.burst(V, {
                n: nt(a, 12, 8, 5),
                speed: 6,
                up: 5,
                life: 0.5,
                size: 0.24,
                c0: ne,
                c1: l,
                y: 0.6,
              }),
                a !== 'low' && Zi(s, V.x, V.z, 3, 0.6, r, 1.8, 0.4));
            }
          }
        }
        ((y.visible = q), (y.instanceMatrix.needsUpdate = !0), (y.instanceColor.needsUpdate = !0));
      }
      if (E >= 0 && E < 1.6 && D > 0)
        for (C += z * nt(a, 18, 12, 6) * Math.exp(-E * 1.2); C >= 1;) {
          C -= 1;
          const q = (Math.random() * d) | 0,
            F = Y(0.3, f - 0.3),
            O = Y(-0.2, 0.2);
          s.sparks.emit(
            t.x + c[q][0] * F + c[q][1] * O,
            0.1,
            t.z + c[q][1] * F - c[q][0] * O,
            Y(-0.3, 0.3),
            Y(1.5, 3.2),
            Y(-0.3, 0.3),
            Y(0.6, 1.1),
            Y(0.1, 0.2),
            0.02,
            i,
            l,
            1,
            0.6,
            -0.5,
          );
        }
      return T < L;
    },
    () => k1(e, x, y),
  );
}
const Wt = { lanes: null, lances: null, tier: '', owner: 0, live: !1 },
  pr = 6.5,
  Ri = 0.13;
function _p(e) {
  const t = la(e);
  return (
    Wt.lanes ||
      ((Wt.lanes = Zs(Fn(), Ge('lane', e), 8, 3)),
      (Wt.lances = Zs(Xi(t), Ge('lance', e), 10, 6)),
      (Wt.lanes.visible = Wt.lances.visible = !1),
      (Wt.tier = t)),
    Wt.tier !== t && ((Wt.tier = t), (Wt.lances.geometry = Xi(t))),
    Wt.lanes.parent !== e.scene && e.scene.add(Wt.lanes, Wt.lances),
    Wt
  );
}
function $v(e, t, o) {
  var N, I;
  const s = e.fx,
    a = la(e),
    n = hd(t.el),
    i = ii(n),
    l = li(n),
    r = xd(e),
    c = B1(e),
    d = Math.min(8, t.n),
    p = t.w,
    f = t.sp || t.w,
    u = t.len + 0.4,
    h = t.gap || 0,
    x = t.skip || [],
    m = Math.hypot(t.dx, t.dz) || 1,
    v = t.dx / m,
    y = t.dz / m,
    B = -y,
    L = v,
    b = Math.atan2(v, y),
    A = t.x - v * t.back,
    w = t.z - y * t.back,
    C = { x: t.x, y: 0, z: t.z },
    M = _p(e),
    R = ++Wt.owner;
  Wt.live = !0;
  const $ = M.lanes,
    U = M.lances,
    z = $.material.uniforms,
    T = U.material.uniforms;
  (z.uEl.value.set(n[0], n[1], n[2]),
    T.uEl.value.copy(z.uEl.value),
    (z.uLdr.value = T.uLdr.value = a === 'low' ? 1 : 0),
    (z.uNight.value = E1(e) ? 1 : 0),
    (z.uW.value = p),
    (z.uL.value = u));
  const D = (u + 2.2) / 2 - 1.25,
    P = [];
  for (let g = 0; g < d; g++) {
    const H = (g - (d - 1) / 2) * f,
      j = x.includes(g),
      G = A + B * H,
      V = w + L * H;
    (U1($, g, G + v * D, 0.1 + (j ? 0.004 : 0), V + y * D, b, p + 1.6, 1, u + 2.2),
      Xs($, g, j ? 1 : 0, Y(0, 30), 1),
      j || P.push({ x: G, z: V, at: t.t + (t.flip ? d - 1 - g : g) * h, hit: !1 }));
  }
  (($.count = d), ($.instanceMatrix.needsUpdate = !0), ($.instanceColor.needsUpdate = !0));
  const E = a !== 'low',
    k = [];
  for (const g of P)
    for (const H of E ? [-0.42, 0.42] : [0])
      k.length < 10 &&
        k.push({ r: g, o: (H * p) / 2.4, seed: Y(0, 9), lag: E ? Y(0, 0.03) : 0, sh: Y(0, Re) });
  const S = Math.max(...P.map((g) => g.at), t.t) + 1.6;
  (Ee(o) && ((I = (N = o.model) == null ? void 0 : N.play) == null || I.call(N, 'dash', t.t + 0.2)),
    O0(e, C, 'boarCharge', 0.75, 28),
    O0(e, C, 'clank', 0.4, 22));
  let q = 0,
    F = 0,
    O = !1;
  const _ = k.map(() => NaN);
  Cl(
    e,
    o,
    (g, H, j) => {
      if (Wt.owner !== R) return !1;
      const G = s.time,
        V = H - t.t;
      ((z.uTime.value = G),
        (T.uTime.value = G),
        (T.uAlpha.value = j),
        (z.uFill.value = V < 0 ? je(H / t.t) : 1),
        (z.uAge.value = V >= 0 ? V : -1),
        (z.uAlpha.value = j * Math.min(1, H / 0.1) * (1 - X0(S - 0.9, S, H))),
        ($.visible = z.uAlpha.value > 0.003));
      let X = !1;
      for (let Q = 0; Q < k.length; Q++) {
        const e0 = k[Q],
          o0 = e0.r,
          s0 = o0.at + e0.lag,
          d0 = H - s0;
        let i0, v0;
        if (d0 < -Ri) {
          const mt = je(H / (s0 - Ri));
          ((i0 = t.back + 4.2 - 1.2 * X0(0.35, 1, mt) + Math.sin(G * 30 + e0.sh) * 0.04 * mt),
            (v0 = 0.8 * X0(0, 0.3, H) * (0.85 + 0.15 * Math.sin(G * 14 + e0.sh))));
        } else if (d0 < 0.18) {
          const mt = je((d0 + Ri) / Ri);
          ((i0 = t.back + 3 + (u - t.back - 3) * mt * mt), (v0 = 1));
        } else ((i0 = u - 2.5 * X0(0.18, 0.6, d0)), (v0 = 1 - X0(0.2, 0.6, d0)));
        if (j <= 0 || v0 <= 0.003) {
          U.setMatrixAt(Q, Ua);
          continue;
        }
        X = !0;
        const x0 = o0.x + B * e0.o + v * (i0 - pr),
          k0 = o0.z + L * e0.o + y * (i0 - pr),
          G0 = 1.35 + (e0.o ? 0.12 * Math.sign(e0.o) : 0);
        (Md(U, Q, x0, G0, k0, v, -0.02, y, pr, 0.38), Xs(U, Q, v0, e0.seed, pr));
        const lt = o0.x + B * e0.o + v * i0,
          Ot = o0.z + L * e0.o + y * i0;
        (d0 >= -Ri &&
          d0 < 0.02 &&
          Number.isFinite(_[Q]) &&
          Ji(
            s,
            o0.x + B * e0.o + v * _[Q],
            G0,
            o0.z + L * e0.o + y * _[Q],
            lt,
            G0,
            Ot,
            nt(a, 6, 4, 2),
            0.42,
            i,
            l,
            0.32,
          ),
          (_[Q] = i0));
      }
      if (
        ((U.count = k.length),
        (U.visible = X),
        (U.instanceMatrix.needsUpdate = !0),
        (U.instanceColor.needsUpdate = !0),
        V < 0 && j > 0)
      ) {
        for (F += g * nt(a, 16, 10, 5); F >= 1;) {
          F -= 1;
          const Q = P[(Math.random() * P.length) | 0];
          Q &&
            Zi(
              s,
              Q.x - v * Y(0, 1.2) + B * Y(-0.5, 0.5) * p,
              Q.z - y * Y(0, 1.2) + L * Y(-0.5, 0.5) * p,
              1,
              0.4,
              r,
              1.6,
              0.4,
              1.2,
            );
        }
        for (q += g * 14 * je(H / t.t) * s.budget; q >= 1;) {
          q -= 1;
          const Q = P[(Math.random() * P.length) | 0];
          if (!Q) break;
          const e0 = Y(0.6, u * z.uFill.value),
            o0 = Y(-0.4, 0.4) * p;
          s.sparks.emit(
            Q.x + v * e0 + B * o0,
            0.15,
            Q.z + y * e0 + L * o0,
            0,
            Y(1.2, 2.6),
            0,
            Y(0.5, 0.9),
            Y(0.1, 0.18),
            0.02,
            i,
            l,
            1,
            0.8,
            -0.4,
          );
        }
      }
      for (const Q of P) {
        if (Q.hit || H < Q.at || ((Q.hit = !0), j < 1)) continue;
        const e0 = { x: Q.x + v * (u - 0.6), y: 0, z: Q.z + y * (u - 0.6) };
        s.burst(e0, { n: nt(a, 12, 8, 5), speed: 6, up: 5, life: 0.5, size: 0.24, c0: ne, c1: l, y: 0.9 });
        for (let o0 = 0; o0 < nt(a, 10, 7, 4); o0++) {
          const s0 = Y(0.5, u),
            d0 = Y(-0.5, 0.5) * p,
            i0 = Y(2, 6);
          s.sparks.emit(
            Q.x + v * s0 + B * d0,
            0.3,
            Q.z + y * s0 + L * d0,
            v * i0 + Y(-1, 1),
            Y(2, 6),
            y * i0 + Y(-1, 1),
            Y(0.4, 0.7),
            Y(0.16, 0.26),
            0.03,
            ne,
            l,
            1,
            1.2,
            12,
            1,
          );
        }
        (a !== 'low' && Zi(s, e0.x, e0.z, 3, 0.8, c, 1.8, 0.4),
          O ||
            ((O = !0),
            Nn(e, C, 0.5, 18),
            O0(e, C, 'stab', 0.9, 26),
            O0(e, C, 'slash', 0.7, 26),
            O0(e, C, 'flames', 0.5, 22),
            O0(e, C, 'boom', 0.45, 24)));
      }
      return H < S;
    },
    () => {
      Wt.owner === R && ((Wt.live = !1), ($.visible = !1), (U.visible = !1));
    },
  );
}
const hn = 0.12;
function Tv(e, t, o) {
  var U, z;
  const s = e.fx,
    a = la(e),
    n = hd(t.el),
    i = ii(n),
    l = li(n),
    r = B1(e),
    c = t.a,
    d = t.r,
    p = [t.dx, t.dz],
    f = [t.dz, -t.dx],
    u = Math.atan2(t.dx, t.dz),
    h = { x: t.x, y: 0, z: t.z },
    x = bd(e, 'ground', n);
  (x.scale.set(2 * d + 3, 1, 2 * d + 3), x.position.set(t.x, 0.1, t.z));
  const m = x.material.uniforms;
  (m.uC.value.set(t.x, t.z), m.uCone.value.set(p[0], p[1], c, d), (m.uSeed.value = Y(0, 40)));
  const v = Zs(Xi(a), Ge('lance', e, n), 1, 6),
    y = Zs(yd(a), Ge('curtain', e, n), 1, 7);
  (e.scene.add(x, v, y), (y.visible = !1));
  const B = v.material.uniforms,
    L = y.material.uniforms,
    b = Y(0, 40);
  (Ee(o) && ((z = (U = o.model) == null ? void 0 : U.play) == null || z.call(U, 'attack2', t.t + 0.35)),
    O0(e, h, 'boar', 0.6, 24));
  const A = t.t + 2.2,
    w = 0.7,
    C = d - w;
  let M = !1,
    R = NaN;
  const $ = (T, D, P) => {
    const E = Math.cos(T),
      k = Math.sin(T),
      S = p[0] * E + f[0] * k,
      q = p[1] * E + f[1] * k;
    return (Md(v, 0, t.x + S * w, D + 0.3, t.z + q * w, S, -0.3 / C, q, C, 0.42), Xs(v, 0, P, b, C), [S, q]);
  };
  Cl(
    e,
    o,
    (T, D, P) => {
      const E = s.time,
        k = D - t.t;
      ((m.uTime.value = E),
        (B.uTime.value = E),
        (L.uTime.value = E),
        (B.uAlpha.value = P),
        (m.uConeFill.value = je(D / t.t)),
        (m.uConeAge.value = k >= 0 ? k : -1),
        (m.uAlpha.value = P * (1 - X0(A - 0.9, A, D))));
      let S,
        q,
        F = 1;
      if (k < -hn) {
        const O = je(D / (t.t - hn));
        ((S = -c + 0.12 - 0.22 * X0(0.4, 1, O)),
          (q = 0.75 * X0(0, 0.35, D) * (0.85 + 0.15 * Math.sin(E * 18))),
          (m.uSweep.value = -9));
      } else if (k < 0.3) {
        const O = je((k + hn) / hn);
        ((S = k < 0 ? -c - 0.1 + (2 * c + 0.1) * O * O : c + 0.25 * (1 - Math.exp(-k * 9))),
          (q = k < 0 ? 1 : 1 - X0(0.05, 0.3, k)),
          (m.uSweep.value = k < 0.06 ? S : -9));
      } else ((S = c), (q = 0), (m.uSweep.value = -9));
      if (P > 0 && q > 0.003) {
        const [O, _] = $(S, F, q);
        if (k >= -hn && k < 0.1) {
          if (Number.isFinite(R)) {
            const N = nt(a, 8, 6, 3);
            for (let I = 1; I <= N; I++) {
              const g = R + ((S - R) * I) / N,
                H = Math.cos(g),
                j = Math.sin(g),
                G = p[0] * H + f[0] * j,
                V = p[1] * H + f[1] * j,
                X = d - Y(0, 0.6);
              s.sparks.emit(
                t.x + G * X,
                Y(0.4, 1),
                t.z + V * X,
                G * Y(1, 4),
                Y(1, 3),
                V * Y(1, 4),
                Y(0.3, 0.5),
                Y(0.3, 0.45),
                0.05,
                I === N ? ne : i,
                l,
                1,
                1,
                4,
              );
              const Q = Y(1.5, d - 1);
              s.sparks.emit(
                t.x + G * Q,
                0.9,
                t.z + V * Q,
                0,
                0.5,
                0,
                Y(0.2, 0.3),
                Y(0.2, 0.3),
                0.04,
                i,
                l,
                0.8,
                0,
                0,
              );
            }
          }
          R = S;
        } else if (k < -hn && Math.random() < 0.5) {
          const N = Y(w, d);
          md(s, t.x + O * N, F + 0.3, t.z + _ * N, i, l);
        }
      } else v.setMatrixAt(0, Ua);
      if (
        ((v.visible = P > 0 && q > 0.003),
        (v.instanceMatrix.needsUpdate = !0),
        (v.instanceColor.needsUpdate = !0),
        !M && k >= 0 && ((M = !0), P >= 1))
      ) {
        (Nn(e, h, 0.55, 18),
          O0(e, h, 'slash', 1, 24),
          O0(e, h, 'whoosh', 0.8, 24),
          O0(e, h, 'flames', 0.6, 22),
          O0(e, h, 'boom', 0.55, 24));
        for (let O = 0; O < nt(a, 26, 18, 10); O++) {
          const _ = Y(-c, c),
            N = Math.cos(_),
            I = Math.sin(_),
            g = p[0] * N + f[0] * I,
            H = p[1] * N + f[1] * I,
            j = Y(d * 0.55, d);
          (s.sparks.emit(
            t.x + g * j,
            0.3,
            t.z + H * j,
            g * Y(2, 6) + f[0] * 3,
            Y(3, 7),
            H * Y(2, 6) + f[1] * 3,
            Y(0.4, 0.75),
            Y(0.16, 0.26),
            0.03,
            ne,
            l,
            1,
            1.2,
            12,
            1,
          ),
            O % 3 === 0 &&
              s.smoke.emit(
                t.x + g * j,
                0.4,
                t.z + H * j,
                g * Y(1, 3) + f[0] * 2,
                Y(0.6, 1.4),
                H * Y(1, 3) + f[1] * 2,
                Y(0.8, 1.2),
                1,
                2.4,
                r[0],
                r[1],
                0.4,
                1.6,
                -0.2,
              ));
        }
      }
      if (k >= 0 && P > 0 && k < 1.2) {
        const O = X0(0, 0.06, k) * (1 - X0(0.45, 1.2, k));
        (hf(
          y,
          0,
          t.x,
          t.z,
          d - 0.35,
          nt(a, 1.9, 1.7, 1.4) * (1 - 0.4 * X0(0, 1.2, k)),
          O * P,
          (2 * c) / Re,
          u - c,
          b,
        ),
          (y.visible = !0));
      } else (y.setMatrixAt(0, Ua), (y.visible = !1));
      return ((y.instanceMatrix.needsUpdate = !0), (y.instanceColor.needsUpdate = !0), D < A);
    },
    () => k1(e, x, v, y),
  );
}
const pn = 0.8;
function Ev(e, t) {
  if (!Ee(t)) return;
  const o = e.fx,
    s = la(e),
    a = pd(t),
    n = ii(a),
    i = li(a),
    l = B1(e),
    r = t.grown || 1,
    c = { x: t.pos.x, y: 0, z: t.pos.z },
    d = Pp(t),
    p = Math.sin(d),
    f = Math.cos(d),
    u = bd(e, 'ground', a);
  (u.scale.set(10 * r, 1, 10 * r), u.position.set(c.x, 0.1, c.z));
  const h = u.material.uniforms;
  (h.uC.value.set(c.x, c.z),
    h.uF.value.set(p, f),
    (h.uCrack.value = 3.4 * r),
    (h.uSeed.value = Y(0, 40)),
    h.uS.value.set(c.x + p * 1.15 * r, c.z + f * 1.15 * r));
  const x = 6.5 * r,
    m = 1.6 * r,
    v = Zs(Fn(), Ge('lane', e, a), 1, 4),
    y = v.material.uniforms;
  ((y.uW.value = 1.2 * r), (y.uL.value = x), (y.uSeed.value = Y(0, 40)));
  const B = m + (x - 0.3) / 2;
  (U1(v, 0, c.x + p * B, 0.12, c.z + f * B, d, 2.5 * r, 1, x + 2.2),
    Xs(v, 0, 0, Y(0, 30), 0),
    (v.instanceMatrix.needsUpdate = !0),
    (v.instanceColor.needsUpdate = !0),
    (v.visible = !1),
    e.scene.add(u, v),
    O0(e, c, 'boar', 1, 30));
  const L = pn + 0.12;
  let b = !1,
    A = !1;
  Cl(
    e,
    t,
    (w, C, M) => {
      var $, U;
      const R = o.time;
      if (((h.uTime.value = R), (y.uTime.value = R), C < pn && M > 0 && Ee(t))) {
        const z = C / pn,
          T = (0.6 + 1.5 * X0(0, 0.25, z)) * r;
        for (const D of [-0.35, 0.35])
          Math.random() < 0.7 &&
            o.sparks.emit(
              c.x + p * 1 * r + f * D,
              T + Y(-0.3, 0.3),
              c.z + f * 1 * r - p * D,
              Y(-0.6, 0.6),
              Y(0.5, 2),
              Y(-0.6, 0.6),
              Y(0.3, 0.5),
              Y(0.2, 0.32),
              0.04,
              Math.random() < 0.3 ? ne : n,
              i,
              1,
              0.5,
              2,
            );
        if (C > 0.1 && C < 0.65) {
          ba(t, 'mount', j0, 2.4);
          for (let D = 0; D < nt(s, 2, 2, 1); D++)
            o.sparks.emit(
              j0.x,
              j0.y,
              j0.z,
              p * Y(2, 4) + Y(-0.8, 0.8),
              Y(1, 2.5),
              f * Y(2, 4) + Y(-0.8, 0.8),
              Y(0.25, 0.45),
              Y(0.2, 0.34),
              0.5,
              D ? n : ne,
              i,
              0.8,
              1.5,
              -1,
            );
          Math.random() < 0.3 &&
            o.smoke.emit(
              j0.x,
              j0.y,
              j0.z,
              p * 1.5,
              0.8,
              f * 1.5,
              0.8,
              0.4,
              1.4,
              [0.55, 0.5, 0.48],
              [0.4, 0.36, 0.34],
              0.3,
              1.5,
              -0.5,
            );
        }
        (ba(t, 'weaponTip', Y0, 3.5), Math.random() < 0.6 && md(o, Y0.x, Y0.y, Y0.z, n, i, 1.3));
      }
      if (!b && C >= pn && ((b = !0), M >= 1)) {
        const z = { x: h.uS.value.x, y: 0, z: h.uS.value.y };
        (O0(e, z, 'quake', 0.75, 30),
          O0(e, z, 'boom', 0.8, 30),
          Nn(e, c, 0.45, 18),
          o.burst(z, { n: nt(s, 30, 22, 14), speed: 9, up: 6, life: 0.6, size: 0.28, c0: ne, c1: i, y: 0.3 }),
          o.glow(z, { n: 2, size: 2.6, life: 0.3, c0: n, c1: i, y: 0.5, a: 0.4 }),
          uf(o, c.x, c.z, nt(s, 26, 18, 10), 1.3 * r, 7, l, 2.4, 0.5),
          s === 'high' && o.rocks(z, { n: 6, speed: 6, up: 8, scale: 0.36, r: 0.8 }));
      }
      if (
        (!A &&
          C >= L &&
          ((A = !0),
          M >= 1 &&
            Ee(t) &&
            ((U = ($ = t.model) == null ? void 0 : $.play) == null || U.call($, 'attack', 0.7),
            O0(e, c, 'slash', 0.8, 26),
            O0(e, c, 'flames', 0.6, 26),
            O0(e, c, 'boarCharge', 0.7, 30),
            (v.visible = !0))),
        A && M > 0)
      ) {
        const z = C - L;
        if (((y.uAge.value = z), (y.uFill.value = X0(0, 0.3, z)), z < 0.35 && Ee(t))) {
          (ba(t, 'handR', Y0, 2), ba(t, 'weaponTip', j0, 2.2));
          const T = je(z / 0.25);
          for (let P = 0; P < nt(s, 3, 2, 1); P++) {
            const E = T * Math.random();
            (hr.lerpVectors(Y0, j0, E),
              o.sparks.emit(
                hr.x,
                hr.y,
                hr.z,
                Y(-0.3, 0.3),
                Y(0.3, 1),
                Y(-0.3, 0.3),
                Y(0.25, 0.4),
                Y(0.25, 0.4),
                0.05,
                n,
                i,
                1,
                0,
                0,
              ));
          }
          T >= 1 &&
            o.sparks.emit(j0.x, j0.y, j0.z, Y(-1, 1), Y(1, 2.5), Y(-1, 1), 0.35, 0.55, 0.1, ne, i, 0.8, 0, 0);
          const D = m + x * y.uFill.value;
          (o.sparks.emit(
            c.x + p * D,
            0.2,
            c.z + f * D,
            p * Y(1, 4),
            Y(2, 5),
            f * Y(1, 4),
            Y(0.3, 0.5),
            Y(0.15, 0.25),
            0.03,
            ne,
            i,
            1,
            1,
            10,
            1,
          ),
            Math.random() < 0.5 && Zi(o, c.x + p * D, c.z + f * D, 1, 0.3, l, 1.2, 0.4));
        }
      }
      return (
        (h.uStamp.value = b ? C - pn : -1),
        (h.uHeat.value = b ? Math.exp(-(C - pn) * 1) : 0),
        (h.uAlpha.value = M * (1 - X0(2.6, 3.4, C))),
        (y.uAlpha.value = M * (1 - X0(2.6, 3.4, C))),
        C < 3.4
      );
    },
    () => k1(e, u, v),
  );
}
function Bv(e, t) {
  var E, k;
  if (!Ee(t)) return;
  const o = e.fx,
    s = la(e),
    a = pd(t),
    n = ii(a),
    i = li(a),
    l = B1(e),
    r = t.grown || 1,
    c = { x: t.pos.x, y: 0, z: t.pos.z },
    d = Pp(t),
    p = Math.sin(d),
    f = Math.cos(d),
    u = 5.2 * r,
    h = bd(e, 'ground', a, 2);
  (h.scale.set(2 * u + 3, 1, 2 * u + 3), h.position.set(c.x, 0.1, c.z));
  const x = h.material.uniforms;
  (x.uC.value.set(c.x, c.z),
    x.uF.value.set(p, f),
    (x.uCrack.value = 3.6 * r),
    (x.uSeed.value = Y(0, 40)),
    x.uS.value.set(c.x + p * 1.15 * r, c.z + f * 1.15 * r));
  const m = s === 'low' ? 1 : 2,
    v = Zs(yd(s), Ge('curtain', e, a), m, 7);
  (e.scene.add(h, v), (v.visible = !1));
  const y = [Y(0, 40), Y(0, 40)],
    B = [Y(0, Re), Y(0, Re)];
  ((k = (E = t.model) == null ? void 0 : E.play) == null || k.call(E, 'castUp', 0.8),
    O0(e, c, 'boar', 1, 34),
    O0(e, c, 'flames', 0.6, 30));
  const L = 0.75,
    b = 0.85,
    A = 1,
    w = b + A + 0.05,
    C = 4.6;
  let M = !1,
    R = !1,
    $ = !1,
    U = NaN,
    z = NaN,
    T = 0,
    D = 0;
  const P = { has: !1, x: 0, y: 0, z: 0 };
  Cl(
    e,
    t,
    (S, q, F) => {
      var N, I;
      const O = o.time;
      if (((x.uTime.value = O), (v.material.uniforms.uTime.value = O), q < L && F > 0)) {
        const g = (0.6 + 1.4 * X0(0, 0.25, q / L)) * r;
        mv(o, c.x + p * 1 * r, g, c.z + f * 1 * r, 1.2, 3.2, nt(s, 2, 1, 1), n, i);
      }
      if (!M && q >= L && ((M = !0), F >= 1)) {
        const g = { x: x.uS.value.x, y: 0, z: x.uS.value.y };
        (Nn(e, c, 0.6, 20),
          O0(e, c, 'quake', 0.9, 34),
          O0(e, c, 'boom', 0.9, 34),
          o.burst(g, { n: nt(s, 36, 26, 16), speed: 11, up: 8, life: 0.7, size: 0.3, c0: ne, c1: i, y: 0.3 }),
          o.glow(g, { n: 3, size: 2.8, life: 0.35, c0: n, c1: i, y: 0.5, a: 0.4 }),
          uf(o, c.x, c.z, nt(s, 26, 18, 10), 1.3 * r, 7, l, 2.4, 0.5));
      }
      if (
        (!R &&
          q >= b &&
          ((R = !0),
          Ee(t) && ((I = (N = t.model) == null ? void 0 : N.play) == null || I.call(N, 'spin', A)),
          O0(e, c, 'staffSpin', 0.9, 30),
          O0(e, c, 'boarCharge', 0.8, 30)),
        R && q < w && F > 0)
      ) {
        ba(t, 'weaponTip', Y0, 2.2);
        const g = Math.atan2(Y0.z - c.z, Y0.x - c.x);
        Number.isFinite(U) || ((U = g), (z = g));
        let H = g - z;
        ((H -= Math.round(H / Re) * Re), (z = g), T === 0 && Math.abs(H) > 0.02 && (T = Math.sign(H)));
        const j = Re * X0(0, A, q - b);
        ((D = Math.max(D, Math.min(Re, j))),
          P.has && Ji(o, P.x, P.y, P.z, Y0.x, Y0.y, Y0.z, nt(s, 6, 4, 2), 0.55, n, i, 0.4),
          (P.has = !0),
          (P.x = Y0.x),
          (P.y = Y0.y),
          (P.z = Y0.z));
        const G = U + (T || 1) * D;
        o.sparks.emit(
          c.x + Math.cos(G) * u,
          0.2,
          c.z + Math.sin(G) * u,
          Y(-1, 1),
          Y(1.5, 3.5),
          Y(-1, 1),
          Y(0.3, 0.5),
          Y(0.2, 0.3),
          0.04,
          ne,
          i,
          1,
          0.8,
          4,
        );
      }
      if (
        (R && (x.uWheel.value.set(u, 1, D + 0.05, Number.isFinite(U) ? U : 0), (x.uWDir.value = T || 1)),
        !$ && q >= w && (($ = !0), (D = Re + 0.1), F >= 1))
      ) {
        (Nn(e, c, 0.9, 24),
          O0(e, c, 'boom', 1, 36),
          O0(e, c, 'flames', 1, 36),
          O0(e, c, 'kingWake', 0.6, 36),
          o.burst(c, { n: nt(s, 46, 32, 20), speed: 15, up: 8, life: 0.8, size: 0.32, c0: ne, c1: n, y: 1 }));
        for (let g = 0; g < 6; g++) {
          const H = (Number.isFinite(U) ? U : 0) + (g * Re) / 6;
          for (let j = 0; j < nt(s, 6, 4, 2); j++) {
            const G = Y(1, u);
            o.sparks.emit(
              c.x + Math.cos(H) * G,
              0.2,
              c.z + Math.sin(H) * G,
              0,
              Y(3, 6),
              0,
              Y(0.4, 0.7),
              Y(0.2, 0.3),
              0.03,
              ne,
              i,
              1,
              1,
              8,
              1,
            );
          }
        }
        s !== 'low' && uf(o, c.x, c.z, 22, u, 5, l, 2.6, 0.45);
      }
      const _ = $ ? Math.exp(-(q - w) * 0.9) : R ? 0.55 : 0;
      if (
        ((x.uHeat.value = M ? Math.max(_, Math.exp(-(q - L) * 1.2)) : 0),
        (x.uStamp.value = M ? q - L : -1),
        $ && F > 0)
      ) {
        let g = !1;
        for (let H = 0; H < m; H++) {
          const j = q - w - H * 0.16;
          if (j < 0 || j > 1.2) {
            hf(v, H, c.x, c.z, 0, 0, 0, 1, B[H], y[H]);
            continue;
          }
          g = !0;
          const G = 1 - Math.pow(1 - je(j / 1), 2.2),
            V = X0(0, 0.06, j) * (1 - X0(0.55, 1.2, j)) * (H ? 0.75 : 1);
          hf(v, H, c.x, c.z, u + 4.5 * r * G, (2.4 - 1.4 * G) * r * (H ? 0.75 : 1), V * F, 1, B[H], y[H]);
        }
        ((v.visible = g), (v.instanceMatrix.needsUpdate = !0), (v.instanceColor.needsUpdate = !0));
      } else v.visible = !1;
      return ((x.uAlpha.value = F * (1 - X0(C - 1.2, C, q))), q < C);
    },
    () => k1(e, h, v),
  );
}
const q2 = new WeakMap();
function Dv(e, t, o) {
  if (!Ee(t) || !(o > 0)) return;
  let s = q2.get(t);
  s || ((s = { x: t.pos.x, z: t.pos.z, acc: 0, dacc: 0, tx: NaN, ty: 0, tz: 0 }), q2.set(t, s));
  const a = t.pos.x - s.x,
    n = t.pos.z - s.z;
  if (((s.x = t.pos.x), (s.z = t.pos.z), !e.near(t.pos, 28))) {
    s.tx = NaN;
    return;
  }
  const i = e.fx,
    l = (t.flags & 2) !== 0,
    r = Math.hypot(a, n) / o,
    c = pd(t),
    d = ii(c),
    p = li(c);
  if ((ba(t, 'weaponTip', j0, 2.4), r > 9 && r < 140)) {
    const f = a / (r * o),
      u = n / (r * o),
      h = i.budget < 0.5 ? 0.5 : 1;
    for (s.acc += o * 60 * h; s.acc >= 1;) {
      s.acc -= 1;
      const x = Math.random(),
        m = t.pos.x - a * x,
        v = t.pos.z - n * x,
        y = (Math.random() < 0.5 ? -1 : 1) * 0.35,
        B = Math.random() < 0.5 ? 0.9 : -0.8;
      i.sparks.emit(
        m + f * B + u * y,
        0.1,
        v + u * B - f * y,
        -f * Y(2, 6) + Y(-1.5, 1.5),
        Y(1.5, 4),
        -u * Y(2, 6) + Y(-1.5, 1.5),
        Y(0.25, 0.45),
        Y(0.12, 0.2),
        0.02,
        Math.random() < 0.3 ? ne : d,
        p,
        1,
        1,
        12,
        1,
      );
    }
    if (((s.dacc += o * 22 * h), s.dacc >= 1)) {
      const x = xd(e);
      for (; s.dacc >= 1;) {
        s.dacc -= 1;
        const m = Math.random(),
          v = t.pos.x - a * m - f * 0.9,
          y = t.pos.z - n * m - u * 0.9;
        i.smoke.emit(
          v + Y(-0.5, 0.5),
          0.3,
          y + Y(-0.5, 0.5),
          -f * Y(1, 3) + Y(-1, 1),
          Y(0.5, 1.3),
          -u * Y(1, 3) + Y(-1, 1),
          Y(0.7, 1.1),
          0.8,
          2.2,
          x[0],
          x[1],
          0.45,
          2,
          -0.2,
        );
      }
    }
    (Number.isFinite(s.tx) &&
      (s.tx - j0.x) ** 2 + (s.tz - j0.z) ** 2 < 100 &&
      Ji(i, s.tx, s.ty, s.tz, j0.x, j0.y, j0.z, i.budget < 0.5 ? 2 : 4, 0.35, d, p, 0.28),
      (s.tx = j0.x),
      (s.ty = j0.y),
      (s.tz = j0.z));
    return;
  }
  for (s.tx = NaN, s.acc += o * (l ? 10 : 2.5) * (i.budget < 0.5 ? 0.6 : 1); s.acc >= 1;)
    ((s.acc -= 1),
      i.sparks.emit(
        j0.x + Y(-0.08, 0.08),
        j0.y,
        j0.z + Y(-0.08, 0.08),
        Y(-0.25, 0.25),
        Y(0.9, 1.9),
        Y(-0.25, 0.25),
        Y(0.6, 1.1),
        Y(0.1, 0.16) * (l ? 1.3 : 1),
        0.01,
        d,
        p,
        1,
        0.5,
        -0.5,
      ),
      l &&
        Math.random() < 0.4 &&
        i.sparks.emit(
          j0.x,
          j0.y + 0.05,
          j0.z,
          Y(-0.3, 0.3),
          Y(1.2, 2.2),
          Y(-0.3, 0.3),
          0.35,
          0.45,
          0.1,
          d,
          p,
          0.5,
          0.5,
          0,
        ));
}
function Uv(e) {
  const t = e.fx,
    o = la(e);
  (t.keepMesh(Fn(), Ge('ground', e), !1),
    t.keepMesh(Fn(), Ge('lane', e), !0),
    t.keepMesh(yd(o), Ge('curtain', e), !0),
    t.keepMesh(Xi(o), Ge('lance', e), !0));
  const s = _p(e);
  t.addKeeper((a) => {
    Wt.live ||
      ((s.lanes.count = s.lances.count = 1),
      s.lanes.setMatrixAt(0, Ua),
      s.lances.setMatrixAt(0, Ua),
      (s.lanes.visible = s.lances.visible = a));
  });
}
const kv = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: Bv, kcone: Tv, kfan: Sv, klanes: $v, tick: Dv, wake: Ev, warm: Uv },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  zd = Math.PI,
  pt = zd * 2,
  J = (e, t) => e + Math.random() * (t - e),
  Cd = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  dt = (e, t, o) => {
    const s = Cd((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Va = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  q0 = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  ro = (e) => !!e && !e.dead,
  Ov = 0.45,
  qv = new be(),
  P2 = new _t(),
  so = new W(),
  _2 = new W(),
  I2 = new W(),
  h0 = new W(),
  Pv = new W(),
  _v = new W(0, 1, 0),
  Ip = new be().makeScale(0, 0, 0),
  Ad = B0.thuy.rgb,
  Rd = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || Ad;
  },
  Np = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || Ad;
  },
  Al = (e) => [e[0] * 0.75 + 0.75, e[1] * 0.9 + 0.85, e[2] * 0.95 + 0.9],
  Rl = (e) => [e[0] * 0.2, e[1] * 0.24, e[2] * 0.36],
  he = [2.6, 2.85, 3.1],
  t1 = [0.66, 0.57, 0.45],
  e1 = [0.5, 0.44, 0.36],
  Iv = [0.2, 0.23, 0.3],
  Nv = [0.13, 0.15, 0.2],
  pf = [
    [0.45, 1.05, 2.6],
    [1.7, 2.05, 2.6],
    [0.3, 0.6, 2.3],
  ],
  xf = [0.1, 0.2, 0.6];
function ut(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function gn(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function Po(e, t, o, s = 1.8) {
  var a;
  return ro(e) &&
    (a = e.model) != null &&
    a.getAnchor &&
    (e.model.getAnchor(t, o),
    Number.isFinite(o.x) && Number.isFinite(o.y) && o.distanceToSquared(e.pos) < 100)
    ? o
    : o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
function Ll(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && t && t.dead && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function Fp(e, t, o, s, a, n, i, l, r) {
  for (let c = 0; c < i; c++) {
    const d = Math.random() * pt,
      p = J(a, n),
      f = J(0.35, 0.55),
      u = t + Math.cos(d) * p,
      h = s + Math.sin(d) * p,
      x = o + J(-1.2, 1.4);
    e.sparks.emit(u, x, h, (t - u) / f, (o - x) / f, (s - h) / f, f, J(0.1, 0.17), 0.04, l, r, 1, 0, 0);
  }
}
function Ld(e, t, o, s, a, n, i, l) {
  for (let r = 0; r < a; r++) {
    const c = Math.random() * pt,
      d = n * J(0.5, 1);
    e.sparks.emit(
      t,
      o,
      s,
      Math.cos(c) * d,
      J(-1, 3),
      Math.sin(c) * d,
      J(0.28, 0.4),
      J(0.1, 0.22),
      0.05,
      i,
      l,
      1,
      0,
      16,
      1,
    );
  }
}
function O1(e, t, o, s, a, n = 1.8, i = 0.4) {
  for (let l = 0; l < s; l++) {
    const r = Math.random() * pt,
      c = Math.cos(r),
      d = Math.sin(r);
    e.smoke.emit(
      t + c * a * Math.random(),
      J(0.15, 0.5),
      o + d * a * Math.random(),
      c * J(0.8, 2.4),
      J(0.4, 1.2),
      d * J(0.8, 2.4),
      J(0.8, 1.3),
      n * 0.6,
      n * 1.5,
      t1,
      e1,
      i,
      1.6,
      -0.2,
    );
  }
}
function gp(e, t, o, s, a, n, i = 0.32) {
  for (let l = 0; l < s; l++) {
    const r = Math.random() * pt,
      c = Math.sqrt(Math.random()) * a,
      d = Math.cos(r),
      p = Math.sin(r);
    e.smoke.emit(
      t + d * c,
      n + J(-0.6, 0.8),
      o + p * c,
      -p * J(0.4, 1),
      J(-0.1, 0.15),
      d * J(0.4, 1),
      J(2, 2.8),
      J(2.6, 3.6),
      J(4.4, 6),
      Iv,
      Nv,
      i,
      0.3,
      0,
    );
  }
}
const q1 =
    xt +
    `
uniform float uLdr;
uniform vec3 uEl;
const float TAU = 6.2831853;
float fbm2(vec2 p){ return 0.62 * vnoise(p) + 0.38 * vnoise(p * 2.07 + 13.1); }
vec3 rainCol(){ return uEl * vec3(0.75, 0.9, 0.95) + vec3(0.75, 0.85, 0.9); }
const vec3 WHOT = vec3(2.6, 2.85, 3.1);

vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }
`,
  Fv = `
varying vec2 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  gv = `
uniform float uK;
varying vec2 vQ; varying vec3 vI;
void main(){ vQ = (uv - 0.5) * 2.0 * uK; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  Hv =
    q1 +
    `
uniform vec2 uC;
uniform float uMode, uR, uHalf, uFill, uRimK, uSeed, uTime, uAlpha;
uniform float uR0, uR1, uSpin, uHit, uShade, uShadeR;
uniform float uRad[4];
varying vec2 vW;
float swirl(float a, float d, float k, float s){ return vnoise(vec2(a * d * k, d * 2.1 + s)); }

float swirlS(float a, float d, float k, float s){
float n = swirl(a, d, k, s);
float w = smoothstep(TAU - 0.6, TAU, a);
if (w > 0.0) n = mix(n, swirl(a - TAU, d, k, s), w);
return n;
}
void main(){
vec2 p = vW - uC; float d = length(p);
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = uEl, RN = rainCol();
vec3 g = vec3(0.0); float a = 0.0;
float ang = atan(p.y, p.x);
if (uMode < 0.5){

float RR = uR + uHalf;
if (d > RR + 0.8) discard;

float line = 1.0 - smoothstep(0.065, 0.065 + e, abs(d - RR + 0.065));
float back = 1.0 - smoothstep(0.24, 0.24 + e, abs(d - RR - 0.15));
float N = floor(TAU * RR / 1.5);
float cell = (fract(ang / TAU * N) - 0.5) * (TAU * RR / N);
float dots = 1.0 - smoothstep(0.07, 0.07 + e * 1.5, length(vec2(cell, (d - RR + 0.42) * 1.4)));
g += (RN * line * 0.95 + RN * dots * 0.6) * uRimK;
a += (back * 0.5 + line * 0.18 + dots * 0.2) * uRimK;

float inR = 1.0 - smoothstep(RR - e, RR, d);
float rip = smoothstep(0.86, 0.97, fract(d * 0.45 + uTime * 1.5));
g += RN * 0.08 * inR * uFill * rip * smoothstep(0.8, 2.5, d);
a += inR * uFill * (0.06 + 0.05 * rip);
for (int i = 0; i < 4; i++){
float rad = uRad[i];
if (rad <= 0.0 || rad > uR + 3.0) continue;
float live = step(rad, uR);
float bd = d - rad, ab = abs(bd);
float band = (1.0 - smoothstep(uHalf - e, uHalf, ab)) * live;
float edgeL = (1.0 - smoothstep(0.075, 0.075 + e, abs(bd - uHalf + 0.075))) * live;
float edgeT = (1.0 - smoothstep(0.045, 0.045 + e, abs(bd + uHalf - 0.045))) * live;
float lead = smoothstep(-uHalf, uHalf, bd);

float wr = abs(fract(bd / uHalf * 0.9 - uTime * 2.6) - 0.5);
float ripl = (1.0 - smoothstep(0.05, 0.12, wr)) * band;

vec2 cp = p * 2.0 + float(i) * 3.7; vec2 ci = floor(cp);
float h = hash21(ci + uSeed);
vec2 fp = fract(cp) - 0.5 - (vec2(hash21(ci + 3.1), hash21(ci + 7.7)) - 0.5) * 0.5;
float ph = fract(uTime * 2.4 + h * 5.0);
float spl = (1.0 - smoothstep(0.0, 0.04 + 0.04 * ph, abs(length(fp) - ph * 0.32))) * (1.0 - ph) * step(0.5, h) * band;
g += band * (L * (0.07 + 0.08 * lead) + RN * 0.1 * lead) + RN * edgeL * 1.0 + RN * edgeT * 0.45 + RN * ripl * 0.22 + WHOT * spl * 0.45;
a += band * (0.5 + 0.12 * lead) + (edgeL + edgeT) * 0.15 + spl * 0.08;

float tr = min(rad, uR) - uHalf - d;
float wet = step(0.0, tr) * exp(-tr * 1.4) * (1.0 - clamp((rad - uR) / 3.0, 0.0, 1.0));
a += wet * 0.22; g += L * wet * 0.025;
}
} else if (uMode < 1.5){

float R0 = uR0, R1 = uR1;
if (d > R1 + 0.6) discard;
float k = uRimK;
float inA = smoothstep(R0 - e, R0, d) * (1.0 - smoothstep(R1 - e, R1, d));

float sp = uSpin * (0.6 + 0.8 * R0 / max(d, R0));
float aa = mod(ang - sp + d * 0.12 + 40.0 * TAU, TAU);
float rain = smoothstep(0.6, 0.8, swirlS(aa, d, 0.3, uSeed));
float sand = smoothstep(0.48, 0.72, swirlS(aa, d, 0.17, uSeed + 31.0));
float hit = uHit >= 0.0 ? exp(-uHit * 7.0) : 0.0;
float boost = 1.0 + (uHit >= 0.0 ? 2.2 * exp(-uHit * 3.0) : 0.0);
float shade = inA * (0.14 + 0.42 * uFill);
g += inA * (RN * rain * (0.05 + 0.26 * uFill) * boost + vec3(0.02, 0.03, 0.05) * uFill + RN * hit * 0.22);
g += vec3(0.62, 0.54, 0.42) * sand * inA * 0.36 * uFill;
a += shade + inA * sand * 0.3 * uFill + inA * rain * 0.06 * uFill;

float l0 = 1.0 - smoothstep(0.075, 0.075 + e, abs(d - R0 - 0.075));
float b0 = 1.0 - smoothstep(0.2, 0.2 + e, abs(d - R0 - 0.36));

float calm = 1.0 - smoothstep(R0 - e, R0, d);
float halo = calm * smoothstep(R0 - 1.0, R0, d);
float breathe = 0.8 + 0.2 * sin(uTime * 3.0);
g += (WHOT * l0 * 0.85 + vec3(1.0, 0.95, 0.8) * halo * 0.12 * breathe) * k;
a += (b0 * 0.45 + l0 * 0.15) * k;

float l1 = 1.0 - smoothstep(0.065, 0.065 + e, abs(d - R1 + 0.065));
float b1 = 1.0 - smoothstep(0.2, 0.2 + e, abs(d - R1 - 0.14));
float N1 = floor(TAU * R1 / 1.8);
float dash = step(0.3, fract(ang / TAU * N1 - uSpin * 0.25 * N1 / TAU));
g += RN * l1 * dash * 0.9 * k;
a += (b1 * 0.4 * dash + l1 * 0.12) * k;
} else {

float far = max(uShadeR, max(uRad[0], uRad[1]) + 1.0);
if (d > far + 0.5) discard;
float sh = (1.0 - smoothstep(uShadeR * 0.35, uShadeR, d)) * (0.65 + 0.35 * fbm2(p * 0.22 + vec2(uTime * 0.25, -uTime * 0.18) + uSeed));
a += sh * uShade; g += vec3(0.01, 0.015, 0.03) * sh * uShade;
for (int i = 0; i < 2; i++){
float rad = uRad[i];
if (rad <= 0.0 || rad > uR) continue;
float kk = 1.0 - smoothstep(uR * 0.55, uR, rad);
float bd = d - rad;
float band = 1.0 - smoothstep(uHalf - e, uHalf, abs(bd));
float edge = 1.0 - smoothstep(0.06, 0.06 + e, abs(bd - uHalf + 0.06));
g += (RN * edge * 0.9 + L * band * 0.1) * kk;
a += (band * 0.3 + edge * 0.1) * kk;
}
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  Wv =
    q1 +
    `
uniform float uTime, uLife, uAlpha;
varying vec2 vQ; varying vec3 vI;
void main(){
float d = length(vQ);
if (d > 1.15 || vI.x < 0.0) discard;
float e = fwidth(d) * 1.2 + 0.002;
vec3 L = uEl, RN = rainCol();
vec3 g = vec3(0.0); float a = 0.0;
float u = vI.x, age = vI.y, sd = vI.z;
float inside = 1.0 - smoothstep(1.0 - e, 1.0, d);
float ang = atan(vQ.y, vQ.x);
if (age < 0.0){
float intro = smoothstep(0.0, 0.08, u);
float pulse = 0.8 + 0.2 * sin(uTime * 15.0 + sd * 6.0);
float line = 1.0 - smoothstep(0.035, 0.035 + e, abs(d - 0.965));
float back = 1.0 - smoothstep(0.07, 0.07 + e, abs(d - 1.07));

float shade = inside * (0.1 + 0.26 * u);

float spv = fract(ang / TAU * 3.0 + d * 1.5 - uTime * 0.9 + sd * 3.0);
float arms = (1.0 - smoothstep(0.03, 0.09, abs(spv - 0.5))) * smoothstep(0.14, 0.3, d) * (1.0 - smoothstep(0.78, 0.9, d));

float rr = 1.0 - u;
float front = (1.0 - smoothstep(0.0, 0.035 + e, abs(d - rr))) * step(0.03, u) * step(rr, 0.97);
float core = (1.0 - smoothstep(0.04, 0.16, d)) * smoothstep(0.65, 1.0, u);
g += RN * line * pulse * 1.1 + L * arms * (0.06 + 0.16 * u) + RN * front * 0.6 + WHOT * core * 0.8;
a += back * 0.55 + line * 0.2 + shade + arms * 0.1 * u;
g *= intro; a *= intro;
} else {
float fl = exp(-age * 12.0), cool = exp(-age * 1.7);
float fade = 1.0 - smoothstep(uLife - 0.9, uLife, age);

float wr = min(1.0, age / 0.12);
float wave = (1.0 - smoothstep(0.0, 0.06 + e, abs(d - wr))) * inside * exp(-age * 5.0);
g += RN * inside * fl * 0.45 + mix(WHOT, RN, min(1.0, age * 4.0)) * wave * 1.3;

float n = vnoise(vQ * 3.0 + sd * 13.0);
float glass = 1.0 - smoothstep(0.4, 0.62, d + (n - 0.5) * 0.24);
float r1 = abs(fract(ang / TAU * 5.0 + vnoise(vQ * 2.2 + sd * 5.0) * 0.9) - 0.5) * d;
float br1 = (1.0 - smoothstep(0.01, 0.034, r1)) * smoothstep(0.04, 0.14, d) * (1.0 - smoothstep(0.55, 0.88, d));
float r2 = abs(fract(ang / TAU * 13.0 + vnoise(vQ * 4.0 + sd * 3.0) * 1.3) - 0.5) * d;
float br2 = (1.0 - smoothstep(0.008, 0.022, r2)) * smoothstep(0.32, 0.48, d) * (1.0 - smoothstep(0.72, 0.95, d));
float br = max(br1, br2 * 0.7);
float sheen = (1.0 - smoothstep(0.0, 0.1, abs(dot(vQ, vec2(0.6, 0.8)) + 0.12))) * glass;
vec3 hotc = mix(RN, WHOT, cool * cool);
g += (hotc * br * (0.12 + 1.4 * cool) + L * glass * 0.14 * cool + vec3(0.55, 0.8, 1.0) * sheen * 0.32 + vec3(0.02, 0.04, 0.07) * glass) * fade;
a += (glass * 0.55 + br * 0.15 + inside * 0.06 * cool) * fade;
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  jv = `
varying vec2 vUv; varying vec3 vI;
void main(){ vUv = uv; vI = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  Gv =
    q1 +
    `
uniform float uStyle, uTime, uAlpha;
varying vec2 vUv; varying vec3 vI;
float hz(float x, float y, float sd){ return fbm2(vec2(x * 0.55 - uTime * 1.6 + sd, y * 2.2 - uTime * 0.6)); }
void main(){
float k = vI.x;
if (k <= 0.003) discard;
float circ = vI.y, sd = vI.z, y = clamp(vUv.y, 0.0, 1.0);
vec3 RN = rainCol(), L = uEl;
vec3 g = vec3(0.0); float a = 0.0;
float top = 1.0 - smoothstep(0.55, 1.0, y);
if (uStyle < 0.5){

float N = max(3.0, floor(circ * 3.2));
float cols = vUv.x * N, ci = floor(cols), fx = fract(cols) - 0.5;
float h = hash21(vec2(ci, sd));
float yy = fract(y * 1.25 + uTime * (1.7 + h * 1.3) + h * 7.0);
float streak = smoothstep(0.0, 0.06, yy) * (1.0 - smoothstep(0.1, 0.38, yy)) * (1.0 - smoothstep(0.07, 0.17, abs(fx + (h - 0.5) * 0.5)));
float body = pow(max(0.0, 1.0 - y), 1.7);
float foot = 1.0 - smoothstep(0.0, 0.1, y);
g = RN * (streak * 0.75 * top + body * 0.07 + foot * 0.26) + L * body * 0.05;
a = body * 0.12 + streak * 0.08 * top + foot * 0.05;
} else {

float N = max(3.0, floor(circ * 1.6));
float cols = vUv.x * N + y * 2.0, ci = floor(cols), fx = fract(cols) - 0.5;
float h = hash21(vec2(ci, sd));
float yy = fract(y * 0.9 + uTime * (1.3 + h) + h * 5.0);
float streak = smoothstep(0.0, 0.05, yy) * (1.0 - smoothstep(0.08, 0.45, yy)) * (1.0 - smoothstep(0.05, 0.16, abs(fx)));
float x = vUv.x * circ;
float n = hz(x, y, sd);
float sw = smoothstep(circ - 1.5, circ, x);
if (sw > 0.0) n = mix(n, hz(x - circ, y, sd), sw);
float sandA = (1.0 - smoothstep(0.0, 0.6, y)) * smoothstep(0.38, 0.72, n);
float body = pow(max(0.0, 1.0 - y), 1.3) * (0.6 + 0.4 * n);
g = RN * (streak * 0.38 * top + body * 0.04) + vec3(0.62, 0.54, 0.42) * sandA * 0.5;
a = sandA * 0.42 + body * 0.1 + streak * 0.05 * top;
}
gl_FragColor = premul(g * k * uAlpha, a * k * uAlpha);
}`,
  Kv = `
attribute vec2 aQ; attribute vec3 aB;
varying vec2 vQ; varying vec3 vB;
void main(){ vQ = aQ; vB = aB; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  Vv =
    q1 +
    `
uniform float uTime, uAlpha;
varying vec2 vQ; varying vec3 vB;
void main(){
float age = uTime - vB.x;
if (age < -0.08 || age > 0.5) discard;

float lead = age < 0.0 ? step(vQ.y, (age + 0.08) / 0.08) : 1.0;
float k = age < 0.0 ? 0.3 : exp(-age * 9.0) + 0.75 * exp(-abs(age - 0.12) * 45.0) + 0.5 * exp(-abs(age - 0.24) * 45.0);
k *= 1.0 - smoothstep(0.38, 0.5, age);
float q = abs(vQ.x);
float core = 1.0 - smoothstep(0.1, 0.24, q);
float glow = pow(max(0.0, 1.0 - q), 3.0);
float m = k * lead * vB.y * uAlpha;
gl_FragColor = premul((WHOT * core * 1.2 + uEl * glow * 0.45) * m, core * 0.5 * m);
}`,
  Yv = () => new Zt(),
  Qv = {
    ground: {
      vs: Fv,
      fs: Hv,
      decal: 1,
      u: () => ({
        uC: Yv(),
        uMode: 0,
        uR: 1,
        uHalf: 0.5,
        uFill: 0,
        uRimK: 0,
        uSeed: 0,
        uR0: 1,
        uR1: 2,
        uSpin: 0,
        uHit: -1,
        uShade: 0,
        uShadeR: 1,
        uRad: [-1, -1, -1, -1],
      }),
    },
    drop: { vs: gv, fs: Wv, decal: 1, u: () => ({ uK: 1.15, uLife: 2.6 }) },
    curtain: { vs: jv, fs: Gv, side: bt, u: () => ({ uStyle: 0 }) },
    bolt: { vs: Kv, fs: Vv, side: bt, u: () => ({}) },
  },
  Zv = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function bo(e, t, o = Ad) {
  const s = Qv[e],
    a = {
      uLdr: { value: t && Va(t) === 'low' ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return new U0({
    uniforms: a,
    vertexShader: s.vs,
    fragmentShader: s.fs,
    transparent: !0,
    depthWrite: !1,
    side: s.side ?? Yn,
    ...Zv,
    ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
const N2 = new Map(),
  Sd = (e, t) => {
    let o = N2.get(e);
    return (o || ((o = t()), N2.set(e, o)), o);
  },
  P1 = new Qt(new W(), 1e5),
  o1 = () =>
    Sd('plane', () => {
      const e = new re(1, 1).rotateX(-zd / 2);
      return ((e.boundingSphere = P1), e);
    }),
  Sl = (e) =>
    Sd('curtain' + e, () => {
      const t = new To(1, 1, 1, q0(e, 72, 48, 32), 1, !0).translate(0, 0.5, 0);
      return ((t.boundingSphere = P1), t);
    }),
  Xv = () =>
    Sd('boltWarm', () => {
      const e = new is();
      return (
        e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)),
        e.setAttribute('aQ', new P0([0, 0, 0, 0, 0, 0], 2)),
        e.setAttribute('aB', new P0([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)),
        (e.boundingSphere = P1),
        e
      );
    });
function $l(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, Ip), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const Hp = (e, t, o, s, a, n, i, l, r) => {
    (P2.setFromAxisAngle(_v, n), so.set(o, s, a), _2.set(i, l, r), e.setMatrixAt(t, qv.compose(so, P2, _2)));
  },
  qi = (e, t, o, s, a) => {
    const n = e.instanceColor.array;
    ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
  };
function Tl(e, t, o = 3) {
  const s = new Yt(o1(), bo('ground', e, t));
  return ((s.frustumCulled = !1), (s.renderOrder = o), s);
}
function tl(e, t, o, s, a, n, i, l, r, c) {
  if (l <= 0.003 || n <= 0.05 || i <= 0.02) {
    (e.setMatrixAt(t, Ip), qi(e, t, 0, 1, r));
    return;
  }
  (Hp(e, t, o, s, a, c, n, i, n), qi(e, t, l, pt * n, r));
}
const El = (e, ...t) => {
  for (const o of t)
    o &&
      (e.scene.remove(o),
      o.material.dispose(),
      o.isInstancedMesh ? o.dispose() : o.userData.ownGeo && o.geometry.dispose());
};
function F2(e, t, o, s, a, n, i, l) {
  let r = [e, t, o, s, a, n],
    c = Math.hypot(s - e, a - t, n - o) * l;
  for (let d = 0; d < i; d++) {
    const p = [],
      f = r.length / 3;
    for (let u = 0; u < f - 1; u++) {
      const h = r[u * 3],
        x = r[u * 3 + 1],
        m = r[u * 3 + 2],
        v = r[u * 3 + 3],
        y = r[u * 3 + 4],
        B = r[u * 3 + 5];
      p.push(h, x, m, (h + v) / 2 + J(-c, c), (x + y) / 2 + J(-c, c) * 0.3, (m + B) / 2 + J(-c, c));
    }
    (p.push(r[(f - 1) * 3], r[(f - 1) * 3 + 1], r[(f - 1) * 3 + 2]), (r = p), (c *= 0.55));
  }
  return r;
}
function $d(e, t, o, s) {
  var u;
  const a = ((u = e.fx.camera) == null ? void 0 : u.position) || Pv.set(0, 40, 30),
    n = [],
    i = [],
    l = [],
    r = [],
    c = (h, x, m, v, y, B, L) => {
      const b = h.length / 3,
        A = n.length / 3;
      for (let w = 0; w < b; w++) {
        const C = Math.max(0, w - 1),
          M = Math.min(b - 1, w + 1),
          R = h[w * 3],
          $ = h[w * 3 + 1],
          U = h[w * 3 + 2];
        (I2.set(h[M * 3] - h[C * 3], h[M * 3 + 1] - h[C * 3 + 1], h[M * 3 + 2] - h[C * 3 + 2]).normalize(),
          h0.set(a.x - R, a.y - $, a.z - U).normalize(),
          so.crossVectors(I2, h0),
          so.lengthSq() < 1e-8 && so.set(1, 0, 0),
          so.normalize());
        const z = w / (b - 1),
          T = x + (m - x) * z,
          D = B + (L - B) * z;
        (n.push(R + so.x * T, $ + so.y * T, U + so.z * T, R - so.x * T, $ - so.y * T, U - so.z * T),
          i.push(1, D, -1, D),
          l.push(v, y, 0, v, y, 0));
      }
      for (let w = 0; w < b - 1; w++) {
        const C = A + w * 2;
        r.push(C, C + 1, C + 2, C + 1, C + 3, C + 2);
      }
    },
    d = q0(s, 5, 4, 4);
  for (const h of o) {
    const x = F2(h.top[0], h.top[1], h.top[2], h.bot[0], h.bot[1], h.bot[2], d, 0.1),
      m = x.length / 3;
    c(x, h.w, h.w * 0.85, h.birth, h.s, 0, 1);
    for (let v = 0; v < h.forks; v++) {
      const y = Math.floor(J(0.22, 0.62) * (m - 1)),
        B = x[y * 3],
        L = x[y * 3 + 1],
        b = x[y * 3 + 2],
        A = Math.random() * pt,
        w = J(3.5, 7) * (h.forkK || 1),
        C = B + Math.cos(A) * w * 0.75,
        M = b + Math.sin(A) * w * 0.75,
        R = Math.max(0.4, L - w * J(0.5, 0.9)),
        $ = F2(B, L, b, C, R, M, 3, 0.16);
      c($, h.w * 0.7, h.w * 0.2, h.birth + 0.01, h.s * 0.8, y / (m - 1), y / (m - 1) + 0.3);
    }
  }
  const p = new is();
  (p.setAttribute('position', new P0(n, 3)),
    p.setAttribute('aQ', new P0(i, 2)),
    p.setAttribute('aB', new P0(l, 3)),
    p.setIndex(r),
    (p.boundingSphere = P1));
  const f = new Yt(p, bo('bolt', e, t));
  return (
    (f.frustumCulled = !1),
    (f.renderOrder = 8),
    (f.userData.ownGeo = !0),
    (f.material.uniforms.uTime.value = -9),
    f
  );
}
function Wp(e, t, o, s = 20) {
  var c;
  let a = 0.7,
    n = 0.7;
  const i = (c = e.fx.camera) == null ? void 0 : c.position;
  if (i) {
    const d = i.x - t,
      p = i.z - o,
      f = Math.hypot(d, p) || 1;
    ((a = d / f), (n = p / f));
  }
  const l = J(0.18, 0.3) * s,
    r = J(-0.12, 0.12) * s;
  return [t - a * l + n * r, s + J(-1, 2), o - n * l - a * r];
}
const g2 = 0.48,
  Jv = 0.4;
function t4(e, t, o) {
  var w, C;
  const s = e.fx,
    a = Va(e),
    n = Rd(t.el),
    i = Al(n),
    l = Rl(n),
    r = Math.min(4, t.n),
    c = t.band / 2,
    d = t.r,
    p = { x: t.x, y: 0, z: t.z },
    f = t.t + (r - 1) * t.gap + d / t.speed + 1.4,
    u = Tl(e, n),
    h = d + c + 1;
  (u.scale.set(2 * h, 1, 2 * h), u.position.set(t.x, 0.045, t.z));
  const x = u.material.uniforms;
  ((x.uMode.value = 0),
    x.uC.value.set(t.x, t.z),
    (x.uR.value = d),
    (x.uHalf.value = c),
    (x.uSeed.value = J(0, 40)));
  const m = $l(Sl(a), bo('curtain', e, n), r, 7);
  m.material.uniforms.uStyle.value = 0;
  const v = q0(a, 1.5, 1.35, 1.1),
    y = [],
    B = [],
    L = [];
  for (let M = 0; M < r; M++) (y.push(J(0, 40)), B.push(J(0, pt)), L.push({ x: t.x, y: 1.8, z: t.z }));
  (e.scene.add(u, m),
    !t.again &&
      ro(o) &&
      ((C = (w = o.model) == null ? void 0 : w.play) == null || C.call(w, 'castUp', t.t / 0.8),
      ut(e, p, 'bellRing', 0.3, 22)));
  const b = [],
    A = [];
  Ll(
    e,
    o,
    (M, R, $) => {
      var D, P;
      const U = s.time;
      ((x.uTime.value = U), (m.material.uniforms.uTime.value = U));
      const z = Cd(R / t.t);
      ((x.uFill.value = R < t.t ? z : Math.max(0, 1 - (R - t.t) / 0.6)),
        (x.uRimK.value =
          (R < t.t ? 0.45 + 0.55 * z * (0.8 + 0.2 * Math.sin(U * 14)) : 1) * (1 - dt(f - 1.4, f - 0.6, R))),
        R < t.t &&
          $ > 0 &&
          ro(o) &&
          (Po(o, 'drum', h0, 2.4),
          Math.random() < q0(a, 0.9, 0.7, 0.45) && Fp(s, h0.x, h0.y, h0.z, 2, 5, 1, i, n),
          Math.random() < 0.6 * z &&
            s.sparks.emit(
              h0.x + J(-0.35, 0.35),
              h0.y + J(-0.35, 0.35),
              h0.z + J(-0.35, 0.35),
              0,
              0.2,
              0,
              0.18,
              0.3,
              0.1,
              he,
              n,
              0.7,
              0,
              0,
            )));
      for (let E = 1; E < r; E++)
        !A[E] &&
          R >= t.t + E * t.gap - Jv * g2 &&
          $ >= 1 &&
          ((A[E] = !0),
          ro(o) && ((P = (D = o.model) == null ? void 0 : D.play) == null || P.call(D, 'attack', g2)));
      for (let E = 0; E < r; E++)
        b[E] ||
          R < t.t + E * t.gap ||
          ((b[E] = !0),
          Po(o, 'drum', h0, 1.8),
          (L[E].x = h0.x),
          (L[E].y = Math.max(0.6, h0.y)),
          (L[E].z = h0.z),
          !($ < 1) &&
            (gn(e, p, E === 0 ? 0.5 : 0.25, 16),
            ut(e, p, 'boom', E === 0 ? 0.85 : 0.55, 26),
            E === 0 && ut(e, p, 'quake', 0.45, 26),
            s.glow(h0, {
              n: 2,
              size: E === 0 ? 2.6 : 2,
              life: 0.22,
              c0: he,
              c1: n,
              y: 0,
              jitter: 0.1,
              a: 0.45,
            }),
            Ld(s, h0.x, h0.y, h0.z, q0(a, 30, 22, 14), t.speed, he, i),
            s.burst(p, { n: q0(a, 14, 10, 6), speed: 4, up: 3, life: 0.4, size: 0.18, c0: i, c1: l, y: 0.2 }),
            E === 0 && O1(s, t.x, t.z, q0(a, 10, 7, 4), 1.4, 2, 0.35)));
      let T = !1;
      for (let E = 0; E < r; E++) {
        const k = R - t.t - E * t.gap,
          S = k * t.speed;
        if (((x.uRad.value[E] = S), !(S > 0 && S <= d && $ > 0))) tl(m, E, 0, 0, 0, 0, 0, 0, y[E], B[E]);
        else {
          const F = dt(0, 0.2, k),
            O = L[E],
            _ = dt(0, 0.06, k) * (1 - dt(d - 1.4, d, S)),
            N = O.x + (t.x - O.x) * F,
            I = O.z + (t.z - O.z) * F,
            g = O.y * (1 - F);
          (tl(
            m,
            E,
            N,
            g,
            I,
            Math.max(0.2, S),
            v * (0.3 + 0.7 * F) * (1 - (0.3 * S) / d),
            _ * $,
            y[E],
            B[E] + U * 0.3,
          ),
            (T = !0));
          let H = M * S * q0(a, 2.6, 1.8, 1) + Math.random();
          for (; H-- >= 1;) {
            const j = Math.random() * pt,
              G = Math.cos(j),
              V = Math.sin(j),
              X = S + J(-0.3, 0.4);
            s.sparks.emit(
              t.x + G * X,
              0.1,
              t.z + V * X,
              G * J(1, 3),
              J(2, 3.6),
              V * J(1, 3),
              J(0.25, 0.4),
              J(0.09, 0.14),
              0.03,
              he,
              i,
              1,
              0.6,
              14,
              1,
            );
          }
        }
        if (S > d && !b['x' + E] && ((b['x' + E] = !0), $ > 0))
          for (let F = 0; F < q0(a, 18, 12, 7); F++) {
            const O = Math.random() * pt,
              _ = Math.cos(O),
              N = Math.sin(O);
            s.sparks.emit(
              t.x + _ * d,
              0.2,
              t.z + N * d,
              _ * J(1, 2.5),
              J(1.5, 3),
              N * J(1, 2.5),
              0.4,
              0.13,
              0.03,
              i,
              l,
              1,
              0.8,
              10,
              1,
            );
          }
      }
      return (
        (m.visible = T),
        (m.instanceMatrix.needsUpdate = !0),
        (m.instanceColor.needsUpdate = !0),
        (x.uAlpha.value = $),
        R < f
      );
    },
    () => El(e, u, m),
  );
}
const H2 = 2.6;
function e4(e, t, o) {
  var z, T;
  const s = e.fx,
    a = Va(e),
    n = Rd(t.el),
    i = Al(n),
    l = Rl(n),
    r = t.pts,
    c = r.length,
    d = t.r,
    p = $l(o1(), bo('drop', e, n), c, 3);
  ((p.material.uniforms.uK.value = 1.15), (p.material.uniforms.uLife.value = H2));
  let f = 0,
    u = 0,
    h = 0;
  for (const D of r) ((f = Math.max(f, D[2])), (u += D[0] / c), (h += D[1] / c));
  const x = r.map(([D, P, E], k) => {
      qi(p, k, -1, -1, J(0, 1));
      const S = Math.random() * pt,
        q = Math.random() * d * 0.25;
      return {
        x: D,
        z: P,
        delay: E,
        seed: J(0, 1),
        rot: J(0, pt),
        bx: D + Math.cos(S) * q,
        bz: P + Math.sin(S) * q,
        marked: !1,
        landed: !1,
      };
    }),
    m = q0(a, 2, 2, 1),
    v = $d(
      e,
      n,
      x.map((D) => ({
        top: Wp(e, D.bx, D.bz),
        bot: [D.bx, 0.05, D.bz],
        birth: D.delay + t.t,
        s: 1,
        w: 0.4,
        forks: m,
      })),
      a,
    );
  let y = 0;
  for (const D of r) y = Math.max(y, Math.hypot(D[0] - u, D[1] - h));
  const B = y + d + 2.5,
    L = Tl(e, n, 2);
  (L.scale.set(2 * B + 2, 1, 2 * B + 2), L.position.set(u, 0.04, h));
  const b = L.material.uniforms;
  ((b.uMode.value = 2),
    b.uC.value.set(u, h),
    (b.uShadeR.value = B),
    (b.uSeed.value = J(0, 40)),
    (b.uR.value = 1),
    e.scene.add(L, p, v));
  const A = f + t.t + H2,
    w = { x: t.x, y: 0, z: t.z };
  !t.again &&
    ro(o) &&
    ((T = (z = o.model) == null ? void 0 : z.play) == null || T.call(z, 'castUp', t.t / 0.8),
    ut(e, w, 'bellRing', 0.35, 24),
    ut(e, w, 'quake', 0.35, 30));
  const C = p.material.uniforms,
    M = v.material.uniforms;
  let R = 0,
    $ = -1,
    U = !!t.again;
  Ll(
    e,
    o,
    (D, P, E) => {
      var S, q;
      const k = s.time;
      if (
        ((C.uTime.value = k),
        (M.uTime.value = P),
        (b.uTime.value = k),
        (M.uAlpha.value = E),
        (b.uShade.value = 0.2 * dt(0, 0.8, P) * (1 - dt(f + t.t + 0.4, f + t.t + 1.6, P))),
        !U &&
          P >= t.t + 0.05 &&
          ((U = !0),
          ro(o) &&
            E >= 1 &&
            ((q = (S = o.model) == null ? void 0 : S.play) == null ||
              q.call(S, 'cast', Math.max(0.6, f + 0.1)))),
        !t.again && P < t.t && E > 0 && ro(o))
      ) {
        Po(o, 'drum', h0, 2.4);
        for (let F = 0; F < q0(a, 2, 2, 1); F++)
          s.sparks.emit(
            h0.x + J(-0.2, 0.2),
            h0.y + 0.3,
            h0.z + J(-0.2, 0.2),
            J(-0.5, 0.5),
            J(14, 22),
            J(-0.5, 0.5),
            J(0.4, 0.7),
            J(0.16, 0.26),
            0.05,
            F ? i : he,
            n,
            1,
            0,
            0,
          );
      }
      for (let F = 0; F < c; F++) {
        const O = x[F],
          _ = P - O.delay;
        if (!(_ < 0)) {
          if (
            (O.marked ||
              ((O.marked = !0), Hp(p, F, O.x, 0.05 + F * 0.002, O.z, O.rot, 2 * d * 1.15, 1, 2 * d * 1.15)),
            _ < t.t ? qi(p, F, _ / t.t, -1, O.seed) : qi(p, F, 1, _ - t.t, O.seed),
            E > 0 && _ > t.t - 0.35 && _ < t.t && Math.random() < D * q0(a, 30, 20, 10))
          ) {
            const N = Math.random() * pt,
              I = Math.random() * d * 0.7;
            s.sparks.emit(
              O.x + Math.cos(N) * I,
              0.1,
              O.z + Math.sin(N) * I,
              0,
              J(3, 6),
              0,
              0.18,
              0.12,
              0.04,
              he,
              i,
              1,
              0,
              0,
            );
          }
          if (!O.landed && _ >= t.t) {
            if (((O.landed = !0), E < 1)) continue;
            const N = { x: O.bx, y: 0, z: O.bz };
            (s.burst(N, {
              n: q0(a, 22, 16, 10),
              speed: 8,
              up: 6,
              life: 0.5,
              size: 0.24,
              c0: he,
              c1: l,
              y: 0.3,
            }),
              s.glow(N, { n: 2, size: 2.4, life: 0.22, c0: i, c1: l, y: 0.5, a: 0.4 }),
              O1(s, O.x, O.z, q0(a, 8, 6, 3), d * 0.45, 2, 0.38),
              (R++ & 1) === 0 && s.flash(N, 10474239, 26, 0.25, 2.5));
            const I = Math.hypot(e.player.pos.x - O.x, e.player.pos.z - O.z) < d + 3;
            (I ? e.fx.addShake(0.4) : gn(e, N, 0.12, 12),
              (I || P - $ > 0.2) &&
                (($ = P), ut(e, N, 'explode', I ? 0.5 : 0.3, 22), ut(e, N, 'quake', I ? 0.5 : 0.3, 26)));
          }
          if (O.landed && E > 0 && _ - t.t < 0.9 && Math.random() < D * 5) {
            const N = Math.random() * pt,
              I = Math.random() * d * 0.55;
            s.sparks.emit(
              O.x + Math.cos(N) * I,
              0.08,
              O.z + Math.sin(N) * I,
              0,
              J(0.4, 1.2),
              0,
              J(0.3, 0.5),
              0.1,
              0.03,
              i,
              l,
              1,
              0.5,
              0,
            );
          }
        }
      }
      return (
        (p.instanceColor.needsUpdate = !0),
        (p.instanceMatrix.needsUpdate = !0),
        (C.uAlpha.value = E),
        (b.uAlpha.value = E),
        (v.visible = P > t.t - 0.1 && P < f + t.t + 0.55),
        P < A
      );
    },
    () => El(e, L, p, v),
  );
}
function o4(e, t, o) {
  var z, T;
  const s = e.fx,
    a = Va(e),
    n = Rd(t.el),
    i = Al(n),
    l = Rl(n),
    r = t.r0,
    c = t.r1 + Ov,
    d = { x: t.x, y: 0, z: t.z },
    p = Tl(e, n);
  (p.scale.set(2 * c + 2, 1, 2 * c + 2), p.position.set(t.x, 0.045, t.z));
  const f = p.material.uniforms;
  ((f.uMode.value = 1),
    f.uC.value.set(t.x, t.z),
    (f.uR0.value = r),
    (f.uR1.value = c),
    (f.uSeed.value = J(0, 40)));
  const u = q0(a, 3, 3, 2),
    h = [r + 0.3, r + (c - r) * 0.5, c - 0.5],
    x = [4.6, 3.4, 2.6],
    m = $l(Sl(a), bo('curtain', e, n), u, 7);
  m.material.uniforms.uStyle.value = 1;
  const v = [J(0, 40), J(0, 40), J(0, 40)],
    y = q0(a, 5, 4, 3),
    B = [];
  for (let D = 0; D < y; D++) {
    const P = (D / y) * pt + J(-0.4, 0.4),
      E = J(r + 1.5, c - 1),
      k = t.x + Math.cos(P) * E,
      S = t.z + Math.sin(P) * E;
    B.push({
      top: Wp(e, k, S, 18),
      bot: [k, 0.05, S],
      birth: t.t + J(0, 0.3),
      s: 0.85,
      w: 0.45,
      forks: 1,
      forkK: 0.7,
    });
  }
  const L = $d(e, n, B, a);
  (e.scene.add(p, m, L),
    ro(o) && ((T = (z = o.model) == null ? void 0 : z.play) == null || T.call(z, 'spin', t.t + 0.15)),
    ut(e, d, 'whoosh', 1, 30),
    ut(e, d, 'bellRing', 0.3, 24));
  const b = t.t + 1.8;
  let A = 0,
    w = !1,
    C = 0,
    M = 0,
    R = !1;
  const $ = m.material.uniforms,
    U = L.material.uniforms;
  Ll(
    e,
    o,
    (D, P, E) => {
      const k = s.time,
        S = Cd(P / t.t),
        q = P - t.t;
      ((A += D * (0.5 + 2.4 * S * S) * (q > 0 ? Math.exp(-q * 1.2) * 1.5 : 1)),
        (f.uTime.value = k),
        ($.uTime.value = k),
        (U.uTime.value = P),
        (f.uSpin.value = A),
        (f.uFill.value = q < 0 ? dt(0, 1, S) : Math.max(0, 1 - q / 1.3)),
        (f.uHit.value = q >= 0 ? q : -1),
        (f.uRimK.value = dt(0, 0.15, P) * (1 - dt(t.t + 0.2, t.t + 0.9, P))));
      const F = q > 0 ? 1 - dt(0.2, 1.4, q) : 1;
      for (let O = 0; O < u; O++) {
        const _ = dt(0.05 + O * 0.12, 0.9 + O * 0.1, P),
          N = q > 0 ? 1 + 0.12 * dt(0, 0.5, q) : 1,
          I = (O === 0 ? 1 : 0.8) * _ * F * E * (q > 0 && q < 0.25 ? 1.3 : 1);
        tl(
          m,
          O,
          t.x,
          0,
          t.z,
          h[O] * N,
          x[O] * (0.25 + 0.75 * _),
          I,
          v[O],
          -A * (O === 0 ? 1.4 : 1 - O * 0.2),
        );
      }
      if (((m.instanceMatrix.needsUpdate = !0), (m.instanceColor.needsUpdate = !0), E > 0 && q < 0.6)) {
        for (C += D * q0(a, 26, 18, 9) * (0.3 + S) * s.budget; C >= 1;) {
          C -= 1;
          const O = Math.random() * pt,
            _ = J(r + 0.6, c),
            N = Math.cos(O),
            I = Math.sin(O),
            g = J(4, 8) * (0.5 + S);
          s.smoke.emit(
            t.x + N * _,
            J(0.2, 1.4),
            t.z + I * _,
            I * g,
            J(0, 0.5),
            -N * g,
            J(0.7, 1.1),
            1,
            2.4,
            t1,
            e1,
            0.3,
            0.6,
            0,
          );
        }
        for (M += D * q0(a, 60, 40, 20) * (0.3 + S); M >= 1;) {
          M -= 1;
          const O = Math.random() * pt,
            _ = J(r + 0.4, c),
            N = Math.cos(O),
            I = Math.sin(O),
            g = J(6, 11) * (0.5 + S);
          s.sparks.emit(
            t.x + N * _,
            J(0.8, 4),
            t.z + I * _,
            I * g,
            -J(4, 7),
            -N * g,
            J(0.25, 0.4),
            J(0.08, 0.13),
            0.04,
            i,
            l,
            0.8,
            0,
            0,
          );
        }
        if (Math.random() < D * 6) {
          const O = Math.random() * pt,
            _ = Math.random() * (r - 0.5);
          s.sparks.emit(
            t.x + Math.cos(O) * _,
            0.1,
            t.z + Math.sin(O) * _,
            0,
            J(0.4, 0.9),
            0,
            J(0.9, 1.4),
            0.14,
            0.05,
            [1.6, 1.6, 1.4],
            [0.5, 0.7, 1],
            0.8,
            0.3,
            0,
          );
        }
      }
      if (!w && q >= 0 && ((w = !0), E >= 1)) {
        (gn(e, d, 0.75, 20),
          ut(e, d, 'boom', 1, 30),
          ut(e, d, 'quake', 0.8, 30),
          ut(e, d, 'whoosh', 0.8, 30),
          ut(e, d, 'explode', 0.35, 26));
        for (let O = 0; O < q0(a, 36, 24, 12); O++) {
          const _ = Math.random() * pt,
            N = J(r + 0.5, c - 0.5),
            I = Math.cos(_),
            g = Math.sin(_);
          s.smoke.emit(
            t.x + I * N,
            J(0.2, 0.8),
            t.z + g * N,
            I * J(3, 6) + g * 4,
            J(0.5, 1.5),
            g * J(3, 6) - I * 4,
            J(0.9, 1.3),
            1.4,
            3,
            t1,
            e1,
            0.4,
            1.2,
            -0.2,
          );
        }
      }
      if (q >= 0 && !R && q >= 0.05 && ((R = !0), E >= 1))
        for (const O of B)
          s.glow(
            { x: O.bot[0], y: 0, z: O.bot[2] },
            { n: 1, size: 2.2, life: 0.25, c0: i, c1: l, y: 0.4, a: 0.4 },
          );
      return ((L.visible = q > -0.1 && q < 0.9), (U.uAlpha.value = E), (f.uAlpha.value = E), P < b);
    },
    () => El(e, p, m, L),
  );
}
const Li = 0.72;
function s4(e, t) {
  if (!ro(t)) return;
  const o = e.fx,
    s = Va(e),
    a = Np(t),
    n = Al(a);
  Rl(a);
  const i = t.grown || 1,
    l = { x: t.pos.x, y: 0, z: t.pos.z },
    r = 7 * i,
    c = 9 * i,
    d = Tl(e, a, 2);
  (d.scale.set(2 * c + 2, 1, 2 * c + 2), d.position.set(l.x, 0.04, l.z));
  const p = d.material.uniforms;
  ((p.uMode.value = 2),
    p.uC.value.set(l.x, l.z),
    (p.uShadeR.value = r),
    (p.uR.value = c),
    (p.uHalf.value = 0.35),
    (p.uSeed.value = J(0, 40)));
  const f = $l(Sl(s), bo('curtain', e, a), 1, 7);
  ((f.material.uniforms.uStyle.value = 0),
    e.scene.add(d, f),
    (f.visible = !1),
    ut(e, l, 'bellRing', 0.4, 30));
  const u = q0(s, 8, 6, 4),
    h = [];
  for (let b = 0; b < u; b++)
    h.push({ a: (b / u) * pt + J(-0.2, 0.2), sp: J(2.2, 3), r: J(0.7, 1), up: J(2.6, 3.4), c: pf[b % 3] });
  const x = J(0, 40),
    m = J(0, pt),
    v = { x: l.x, y: 1.8, z: l.z };
  let y = !1,
    B = 0,
    L = [1.5, 2.3];
  Ll(
    e,
    t,
    (b, A, w) => {
      const C = o.time;
      if (
        ((p.uTime.value = C),
        (f.material.uniforms.uTime.value = C),
        (p.uShade.value = 0.42 * dt(0.1, 1.2, A) * (1 - dt(3.2, 4.4, A))),
        w > 0 && A < 2.6)
      )
        for (B += b * q0(s, 7, 5, 3) * (A < 1.2 ? 1 : 0.4); B >= 1;)
          ((B -= 1), gp(o, l.x, l.z, 1, 3.2 * i, 5.6 * i, 0.26));
      if (A < Li + 0.1 && w > 0)
        for (const R of h)
          for (let $ = 0; $ < 2; $++) {
            const U = A - $ * b * 0.5,
              z = R.a + U * R.sp,
              T = (R.r + U * 0.5) * i,
              D = (0.4 + U * R.up) * i;
            o.sparks.emit(
              l.x + Math.cos(z) * T,
              D,
              l.z + Math.sin(z) * T,
              -Math.sin(z) * 0.4,
              0.3,
              Math.cos(z) * 0.4,
              J(0.35, 0.5),
              0.3,
              0.1,
              R.c,
              xf,
              1,
              0.5,
              0,
            );
          }
      if (
        !y &&
        A >= Li &&
        ((y = !0), Po(t, 'drum', h0, 1.8), (v.x = h0.x), (v.y = Math.max(0.6, h0.y)), (v.z = h0.z), w >= 1)
      ) {
        (ut(e, l, 'boom', 1, 34),
          ut(e, l, 'quake', 0.5, 30),
          gn(e, l, 0.35, 18),
          o.glow(h0, { n: 3, size: 3, life: 0.3, c0: he, c1: a, y: 0, jitter: 0.1, a: 0.5 }),
          Ld(o, h0.x, h0.y, h0.z, q0(s, 36, 26, 16), 8, he, n));
        for (const R of h) {
          const $ = R.a + Li * R.sp,
            U = (0.4 + Li * R.up) * i;
          for (let z = 0; z < q0(s, 4, 3, 2); z++)
            o.sparks.emit(
              l.x + Math.cos($) * i,
              U,
              l.z + Math.sin($) * i,
              Math.cos($) * J(2, 4),
              J(0.5, 2),
              Math.sin($) * J(2, 4),
              J(0.5, 0.8),
              0.18,
              0.04,
              R.c,
              xf,
              0.9,
              1.2,
              0,
            );
        }
        O1(o, l.x, l.z, q0(s, 12, 8, 5), 1.4 * i, 2.2, 0.35);
      }
      const M = A - Li;
      if (((p.uRad.value[0] = y ? M * 9 : -1), y && M < 0.9 && w > 0)) {
        const R = dt(0, 0.2, M),
          $ = Math.max(0.2, M * 9),
          U = dt(0, 0.05, M) * (1 - dt(0.5, 0.9, M));
        (tl(
          f,
          0,
          v.x + (l.x - v.x) * R,
          v.y * (1 - R),
          v.z + (l.z - v.z) * R,
          $,
          1.4 * i * (0.3 + 0.7 * R),
          U,
          x,
          m,
        ),
          (f.visible = !0));
      } else f.visible = !1;
      return (
        (f.instanceMatrix.needsUpdate = !0),
        (f.instanceColor.needsUpdate = !0),
        w > 0 &&
          L.length &&
          A >= L[0] &&
          (L.shift(),
          o.glow(
            { x: l.x + J(-1.5, 1.5), y: 0, z: l.z + J(-1.5, 1.5) },
            {
              n: 2,
              size: 4.5,
              life: 0.18,
              c0: [0.7, 1, 1.6],
              c1: [0.2, 0.3, 0.6],
              y: 7.4 * i,
              jitter: 1.2,
              a: 0.25,
            },
          ),
          ut(e, l, 'quake', 0.25, 30)),
        (p.uAlpha.value = w),
        A < 4.4
      );
    },
    () => El(e, d, f),
  );
}
const Si = 0.62,
  xr = 1.12;
function a4(e, t) {
  var A, w;
  if (!ro(t)) return;
  const o = e.fx,
    s = Va(e),
    a = Np(t),
    n = Al(a);
  Rl(a);
  const i = t.grown || 1,
    l = { x: t.pos.x, y: 0, z: t.pos.z },
    r = 9 * i,
    c = 10 * i,
    d = Tl(e, a, 2);
  (d.scale.set(2 * c + 2, 1, 2 * c + 2), d.position.set(l.x, 0.04, l.z));
  const p = d.material.uniforms;
  ((p.uMode.value = 2),
    p.uC.value.set(l.x, l.z),
    (p.uShadeR.value = 1),
    (p.uR.value = c),
    (p.uHalf.value = 0.4),
    (p.uSeed.value = J(0, 40)));
  const f = $l(Sl(s), bo('curtain', e, a), 1, 7);
  ((f.material.uniforms.uStyle.value = 1), e.scene.add(d, f), (f.visible = !1));
  let u = null;
  ((w = (A = t.model) == null ? void 0 : A.play) == null || w.call(A, 'castUp', 1.4),
    ut(e, l, 'whoosh', 0.8, 34),
    ut(e, l, 'bellRing', 0.45, 30));
  const h = s === 'low' ? 1 : 2,
    x = 4.2,
    m = J(0, 40);
  let v = !1,
    y = !1,
    B = 0,
    L = 0,
    b = 0;
  Ll(
    e,
    t,
    (C, M, R) => {
      const $ = o.time;
      if (
        ((p.uTime.value = $),
        (f.material.uniforms.uTime.value = $),
        u &&
          ((u.material.uniforms.uTime.value = M),
          (u.material.uniforms.uAlpha.value = R),
          (u.visible = M < Si + 0.55)),
        (p.uShadeR.value = (1 + (r - 1) * dt(0, 1, M)) * 1),
        (p.uShade.value = 0.42 * dt(0, 0.6, M) * (1 - dt(x - 1.2, x, M))),
        R > 0 && M < 2.4)
      )
        for (B += C * q0(s, 12, 8, 4) * (M < 1.2 ? 1 : 0.35); B >= 1;)
          ((B -= 1), gp(o, l.x, l.z, 1, 4.5 * i, 5.8 * i, 0.3));
      if (M < xr && R > 0) {
        for (L += C * q0(s, 30, 20, 10) * o.budget; L >= 1;) {
          L -= 1;
          const z = Math.random() * pt,
            T = J(4, 8) * i,
            D = Math.cos(z),
            P = Math.sin(z);
          o.smoke.emit(
            l.x + D * T,
            J(0.2, 0.9),
            l.z + P * T,
            -D * 4 + P * 5,
            J(0, 0.4),
            -P * 4 - D * 5,
            J(0.7, 1),
            1,
            2.2,
            t1,
            e1,
            0.32,
            0.5,
            0,
          );
        }
        (Po(t, 'drum', h0, 2.6), Math.random() < 0.8 && Fp(o, h0.x, h0.y, h0.z, 2, 6, 1, n, a));
      }
      if (
        (!v &&
          M >= Si - 0.08 &&
          ((v = !0),
          R >= 1 &&
            (Po(t, 'drum', h0, 2.6),
            (u = $d(
              e,
              a,
              [
                {
                  top: [l.x + J(-1.5, 1.5), 19, l.z + J(-1.5, 1.5)],
                  bot: [h0.x, h0.y + 0.2, h0.z],
                  birth: Si,
                  s: 1.2,
                  w: 0.7,
                  forks: 2,
                },
              ],
              s,
            )),
            (u.material.uniforms.uTime.value = M),
            e.scene.add(u))),
        v &&
          u &&
          !u.userData.hit &&
          M >= Si &&
          ((u.userData.hit = !0),
          R >= 1 &&
            (Po(t, 'drum', h0, 2.6),
            ut(e, l, 'explode', 0.6, 34),
            ut(e, l, 'quake', 0.7, 34),
            o.flash(h0, 10474239, 30, 0.3, 0),
            o.glow(h0, { n: 3, size: 3.2, life: 0.3, c0: he, c1: a, y: 0, jitter: 0.2, a: 0.5 }),
            o.burst(h0, {
              n: q0(s, 30, 22, 12),
              speed: 7,
              up: 2,
              life: 0.45,
              size: 0.2,
              c0: he,
              c1: n,
              y: 0,
              grav: 6,
              floor: 0,
            }),
            gn(e, l, 0.4, 20))),
        v && M < xr && M > Si && R > 0 && ro(t))
      ) {
        Po(t, 'drum', h0, 2.6);
        for (let z = 0; z < q0(s, 3, 2, 1); z++) {
          const T = Math.random() * pt;
          o.sparks.emit(
            h0.x + Math.cos(T) * 0.5,
            h0.y + Math.sin(T) * 0.5,
            h0.z + J(-0.2, 0.2),
            Math.cos(T) * 2,
            Math.sin(T) * 2,
            J(-1, 1),
            0.12,
            0.18,
            0.04,
            he,
            n,
            1,
            0,
            0,
          );
        }
      }
      !y &&
        M >= xr &&
        ((y = !0),
        R >= 1 &&
          (Po(t, 'drum', h0, 1.8),
          gn(e, l, 0.9, 24),
          ut(e, l, 'boom', 1.1, 40),
          ut(e, l, 'quake', 0.8, 36),
          ut(e, l, 'whoosh', 0.9, 34),
          o.glow(h0, { n: 3, size: 3.4, life: 0.35, c0: he, c1: a, y: 0, jitter: 0.1, a: 0.5 }),
          Ld(o, h0.x, h0.y, h0.z, q0(s, 40, 28, 16), 9, he, n),
          o.burst(l, {
            n: q0(s, 40, 28, 16),
            speed: 13,
            up: 6,
            life: 0.7,
            size: 0.26,
            c0: he,
            c1: n,
            y: 0.6,
          }),
          O1(o, l.x, l.z, q0(s, 18, 12, 6), 2.5 * i, 2.8, 0.42)));
      const U = M - xr;
      for (let z = 0; z < h; z++) p.uRad.value[z] = y ? (U - z * 0.22) * 10 : -1;
      if (y && R > 0 && U < 2.4) {
        b += C * (3 - U);
        const z = dt(0, 0.2, U) * (1 - dt(1.4, 2.4, U));
        (tl(
          f,
          0,
          l.x,
          0,
          l.z,
          3.2 * i * (1 + 0.15 * dt(0, 0.6, U)),
          4.2 * i * (0.3 + 0.7 * dt(0, 0.4, U)),
          z * R,
          m,
          -b,
        ),
          (f.visible = !0));
      } else f.visible = !1;
      return (
        (f.instanceMatrix.needsUpdate = !0),
        (f.instanceColor.needsUpdate = !0),
        (p.uAlpha.value = R),
        M < x
      );
    },
    () => El(e, d, f, u),
  );
}
const W2 = new WeakMap();
function n4(e, t, o) {
  if (!ro(t) || !e.near(t.pos, 28)) return;
  const s = e.fx,
    a = (t.flags & 2) !== 0;
  let n = W2.get(t);
  if (
    (n || ((n = { acc: 0, ph: Math.random() * pt, n: 0 }), W2.set(t, n)),
    (n.ph += o * 1.3),
    (n.acc += o * (a ? 9 : 5) * (s.budget < 0.5 ? 0.6 : 1)),
    !(n.acc < 1))
  )
    for (Po(t, 'drum', h0, 1.8); n.acc >= 1;) {
      n.acc -= 1;
      const i = n.ph + (n.n & 1) * zd,
        l = Math.cos(i),
        r = Math.sin(i),
        c = pf[n.n++ % 3];
      if (
        (s.sparks.emit(
          h0.x + l * 0.62,
          h0.y - 0.35,
          h0.z + r * 0.62,
          -r * 0.45,
          J(0.45, 0.6),
          l * 0.45,
          J(1.2, 1.6),
          0.13,
          0.05,
          c,
          xf,
          0.9,
          0.2,
          0,
        ),
        a && Math.random() < 0.3)
      ) {
        const d = Math.random() * pt;
        s.sparks.emit(
          h0.x + Math.cos(d) * 0.5,
          h0.y + Math.sin(d) * 0.5,
          h0.z,
          Math.cos(d) * 1.5,
          Math.sin(d) * 1.5,
          J(-0.5, 0.5),
          0.12,
          0.16,
          0.04,
          he,
          pf[0],
          1,
          0,
          0,
        );
      }
    }
}
function i4(e) {
  const t = e.fx,
    o = Va(e);
  (t.keepMesh(o1(), bo('ground', e), !1),
    t.keepMesh(o1(), bo('drop', e), !0),
    t.keepMesh(Sl(o), bo('curtain', e), !0),
    t.keepMesh(Xv(), bo('bolt', e), !1));
}
const l4 = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: a4, kdonut: o4, kdrop: e4, kripple: t4, tick: n4, wake: s4, warm: i4 },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  mf = Math.PI,
  Ma = mf * 2,
  Td = { value: 0 },
  ka = { value: 0 },
  V0 = (e, t) => e + Math.random() * (t - e),
  _1 = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  N0 = (e, t, o) => {
    const s = _1((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Bl = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  j2 = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  Ue = (e) => !!e && !e.dead,
  Mo = [2.7, 3, 3.4],
  zs = [0.75, 1.25, 2.3],
  Ln = [3.2, 1.55, 0.3],
  r4 = [2.4, 0.2, 0.26],
  c4 = [1.25, 0.9, 0.55],
  f4 = [1, 1, 1],
  jp = [0.78, 0.74, 0.7],
  Gp = B0.kim.rgb,
  Kp = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || Gp;
  },
  Vp = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || Gp;
  },
  Yp = () => {
    const e = ka.value;
    return [0.86 - 0.42 * e, 0.74 - 0.3 * e, 0.56 - 0.12 * e];
  },
  d4 = () => {
    const e = ka.value;
    return [0.5 - 0.3 * e, 0.4 - 0.22 * e, 0.3 - 0.08 * e];
  },
  Ed = new W(),
  Qp = new W(),
  wa = new W(),
  G2 = new W(),
  $i = new W(),
  mr = { x: 0, y: 0, z: 0 },
  La = (e, t, o) => ((mr.x = e), (mr.y = t), (mr.z = o), mr),
  Zp = `
float sq(float x){ return x * x; }
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash21(i), hash21(i + vec2(1.,0.)), f.x), mix(hash21(i + vec2(0.,1.)), hash21(i + vec2(1.,1.)), f.x), f.y);
}`,
  Xp = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt },
  u4 = { ...Xp, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 },
  Jp = { transparent: !0, depthWrite: !1, blending: Bx, side: bt },
  zn = 0.13,
  kc = 0.05,
  h4 = [0.55, 1.45, 1.2];
function p4() {
  return new U0({
    ...u4,
    uniforms: { uTime: Td, uNight: ka },
    vertexShader: `
attribute vec4 aA, aB, aC, aE; varying vec2 vL; varying vec4 vB, vC, vE;
void main(){
vec2 dir = aA.zw, nrm = vec2(dir.y, -dir.x);
float kind = aB.w; vec2 lo, hi;
if (kind < 2.5) { float hw = aB.y * 0.5 + 0.5; lo = vec2(-hw, -0.9); hi = vec2(hw, aB.x + 0.5); }
else if (kind < 3.5) { float R = aB.x + 1.7; lo = vec2(-R); hi = vec2(R); }
else if (kind < 4.5) { float R = aB.x * 1.7 + 0.3; lo = vec2(-R); hi = vec2(R); }
else { float W = aB.y * 0.5 + 1.6; lo = vec2(-W, -aB.x - 2.8); hi = vec2(W, 1.3); }
vec2 q = mix(lo, hi, position.xy);
vec2 p = aA.xy + nrm * q.x + dir * q.y;
vL = q; vB = aB; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.065, p.y, 1.0);
}`,
    fragmentShader: `
      uniform float uTime, uNight; varying vec2 vL; varying vec4 vB, vC, vE;
      ${Zp}
      const vec3 STEEL = vec3(2.7, 3.0, 3.4);
      const vec3 BLUE = vec3(0.75, 1.25, 2.3);
      const vec3 AMBER = vec3(3.2, 1.55, 0.3);
      const vec3 SAFE = vec3(${h4.join(', ')});
      // three thin lines at k = -1, 0, 1 (k in units of their spacing): the marks of her three claws
      float lines3(float k, float th, float aw){
        float f = abs(k - clamp(floor(k + 0.5), -1.0, 1.0));
        return 1.0 - smoothstep(th, th + aw, f);
      }
      float band1(float x, float w, float aw){ return 1.0 - smoothstep(w, w + aw, abs(x)); }
      vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
      void main(){
        float kind = vB.w, seed = vB.z, u = vC.x, since = vC.y, alpha = vC.z, flare = vC.w;
        vec3 EL = vE.rgb;
        vec3 RIM = mix(EL, STEEL, 0.5);
        vec3 SANDG = mix(vec3(0.34, 0.26, 0.16), vec3(0.15, 0.19, 0.3), uNight); // sand catching the light
        float darkK = 1.0 - 0.35 * uNight;                                       // a dark fill tells less on dark ground
        vec3 glow = vec3(0.0); float dark = 0.0;
        float pulse = 0.82 + 0.18 * sin(uTime * (9.0 + 22.0 * u));
        if (kind < 0.5) {
          // ---- a cut of the claw gale: one claw's line, raked from her end to the far end
          float len = vB.x, hw = vB.y * 0.5, s = vL.x, as = abs(s), a = vL.y;
          float aw = fwidth(s) + 0.01, al = fwidth(a) + 0.01;
          float sd = max(as - hw, max(-a, a - len));
          float inside = 1.0 - smoothstep(-aw, aw, sd);
          float inA = step(0.0, a) * step(a, len), inS = step(as, hw);
          // the long sides carry the line of light; the ends only a dark edge, so it reads as a stroke, not a box
          float rim = band1(as - hw + 0.06, 0.04, aw) * inA;
          float cap = max(band1(a - len - 0.06, 0.05, al), band1(a + 0.06, 0.05, al)) * inS;
          float outl = smoothstep(0.0, aw, sd) * (1.0 - smoothstep(0.11, 0.18, sd));
          // inside it, the gash a claw leaves: pointed at both ends, widest a little past the middle
          float ga = clamp(a / len, 0.0, 1.0);
          float gw = hw * 0.62 * pow(sin(3.14159 * pow(ga, 0.8)), 0.6);
          float gash = (1.0 - smoothstep(gw - aw, gw + aw, as)) * inside;
          float gEdge = band1(as - gw + 0.03, 0.025, aw) * inside * step(0.02, gw);
          // the warning (held at its last look over the part the claw has not reached yet)
          float uw = since < 0.0 ? u : 1.0;
          float reach = uw * (len + 0.5);
          float tipW = 0.025 + 0.035 * uw;
          float tipLine = (1.0 - smoothstep(tipW, tipW + aw, as)) * step(a, reach) * inside;
          float tipHead = exp(-sq((a - reach) * 2.0)) * (1.0 - smoothstep(0.0, 0.3, as)) * step(0.02, uw) * step(a, len);
          float comb = smoothstep(0.6, 0.9, vnoise(vec2(s * 5.0 + seed, a * 0.7 - uTime * (3.0 + 6.0 * uw)))) * inside * (1.0 - gash);
          float last = smoothstep(0.7, 1.0, uw);
          vec3 gW = RIM * rim * (0.3 + 0.3 * uw) * pulse + STEEL * (tipLine * (0.06 + 0.1 * uw) + tipHead * 0.25 + gEdge * (0.05 + 0.08 * uw))
                  + SANDG * comb * (0.25 + 0.4 * uw) + RIM * inside * (uNight * 0.03 + 0.03 * last);
          float dW = inside * (0.3 + 0.2 * uw) * darkK + gash * (0.12 + 0.14 * uw) + rim * 0.25 + outl * 0.6 + cap * 0.45 + tipLine * 0.15;
          if (since < 0.0) { glow = gW; dark = dW; }
          else {
            // the blow: a claw rakes down it; behind it a gouge, its lips glowing white and cooling to blue, sand thrown to the sides
            float head = since / ${zn.toFixed(3)} * (len + 1.0);
            float passed = step(a, head);
            float age = max(0.0, since - a / (len + 1.0) * ${zn.toFixed(3)});
            float cool = exp(-age * 2.2);
            float atHead = exp(-sq(max(head - a, 0.0) * 0.6)) * passed * inside;
            float trench = (1.0 - smoothstep(hw * 0.32, hw * 0.32 + aw, as)) * inside;
            float lips = exp(-sq((as - hw * 0.42) / 0.07)) * inside;
            float ridge = exp(-sq((as - hw * 0.88) / 0.2)) * step(a, len) * step(0.0, a);
            vec3 hot = mix(BLUE * 0.5, STEEL, cool);
            float flash = inside * exp(-age * 10.0);
            vec3 gB = hot * lips * (0.08 + 0.55 * cool) + STEEL * atHead * 0.4 + RIM * flash * 0.12 + SANDG * ridge * (0.5 + 0.8 * cool);
            float dB = trench * 0.7 * exp(-age * 1.4) + inside * 0.3 * exp(-age * 2.2) * darkK + ridge * 0.08 * cool + outl * 0.4 * exp(-since * 6.0);
            glow = mix(gW, gB, passed); dark = mix(dW, dB, passed);
          }
        } else if (kind < 1.5) {
          // ---- safe ground (between two cuts, or a lane held back): calm and steady, a line of small diamonds down it
          float len = vB.x, hw = vB.y * 0.5, s = vL.x, as = abs(s), a = vL.y;
          float aw = fwidth(s) + 0.01;
          float inA = smoothstep(0.2, 0.9, a) * (1.0 - smoothstep(len - 0.9, len - 0.2, a));
          float inside = (1.0 - smoothstep(hw - aw, hw + aw, as)) * inA;
          float edgeL = band1(as - hw + 0.035, 0.03, aw) * inA;
          float cell = (fract(a / 1.2) - 0.5) * 1.2;
          float dm = abs(cell) * 0.9 + as * 1.4;
          float dia = (1.0 - smoothstep(0.17, 0.17 + aw * 2.0, dm)) * inA;
          glow = SAFE * (inside * 0.05 + edgeL * 0.3 + dia * 0.5);
          dark = edgeL * 0.14 + dia * 0.2;
        } else if (kind < 2.5) {
          // ---- a razor cut through the sand, no warning (her enrage)
          float len = vB.x, hw = vB.y * 0.5;
          float s = vL.x, a = vL.y;
          float aw = fwidth(s) + 0.01, al = fwidth(a) + 0.01;
          float sd = max(max(abs(s) - hw, a - len), -0.4 - a);
          float inside = 1.0 - smoothstep(-max(aw, al), max(aw, al), sd);
          float inA = step(-0.4, a) * step(a, len);
          float nearF = smoothstep(1.0, 4.0, a); // the cuts overlap round her feet: keep that part quiet
          float m = a + abs(s) * 1.0;            // chevrons pointing outward
          float inC = step(abs(s), hw * 0.86) * inA;
          float t = max(since, 0.0);
          float head = since / 0.12 * (len + 1.0);
          float passed = step(a, head) * inA;
          float age = max(0.0, t - a / (len + 1.0) * 0.12);
          float cool = exp(-age * 1.8);
          float atHead = exp(-sq(max(head - a, 0.0) * 0.5)) * passed;
          float g = mod(m - seed, 3.4);
          float kk = (g - 0.7) / 0.3;
          float chev = lines3(kk, 0.13, fwidth(kk) + 0.05) * inC * passed;
          float ridge = exp(-sq((abs(s) - hw * 0.8) / 0.16)) * passed * inA;
          vec3 hot = mix(BLUE * 0.55, STEEL, cool);
          float flash = inside * passed * exp(-age * 12.0) * 0.5;
          float nf = 0.35 + 0.65 * nearF;
          glow = (hot * chev * (0.04 + 0.25 * cool + 0.3 * atHead) + RIM * flash * 0.08 + SANDG * ridge * (0.8 + cool)) * nf;
          dark = (chev * 0.7 + inside * passed * 0.3 * exp(-t * 1.6) * darkK) * nf;
        } else if (kind < 3.5) {
          // ---- the mark of the night hunt: while it follows, a dashed ring turning and the sand stirring; when it
          // stops, the ring snaps solid and the dark closes in from the rim to the middle until the blow; then an X
          // of claw gouges
          float R = vB.x, follow = vB.y, d = length(vL), an = atan(vL.y, vL.x);
          float aw = fwidth(d) + 0.01;
          float sd = d - R;
          float inside = 1.0 - smoothstep(-aw, aw, sd);
          float rim = band1(sd + 0.07, 0.05, aw);
          float outl = smoothstep(0.0, aw, sd) * (1.0 - smoothstep(0.11, 0.18, sd));
          // her two crossed claws, three lines each, cut across the mark
          vec2 q = rot(vL, seed);
          float sc = R * 0.24;
          float k1 = (q.x + q.y) * 0.7071 / sc, k2 = (q.x - q.y) * 0.7071 / sc;
          float l1 = (q.x - q.y) * 0.7071, l2 = (q.x + q.y) * 0.7071;
          float c1 = lines3(k1, 0.09, fwidth(k1) + 0.04) * (1.0 - smoothstep(R * 0.5, R * 0.78, abs(l1)));
          float c2 = lines3(k2, 0.09, fwidth(k2) + 0.04) * (1.0 - smoothstep(R * 0.5, R * 0.78, abs(l2)));
          float claws = max(c1, c2) * inside;
          if (since < 0.0 && follow > 0.5) {
            float dash = step(0.42, fract(an / 6.2832 * 22.0 - uTime * 0.9));
            float stir = smoothstep(0.62, 0.9, vnoise(vec2(an * 5.0 + seed, d * 1.3 - uTime * 2.2))) * inside * smoothstep(0.3, 1.2, d);
            glow = RIM * rim * dash * 0.6 + SANDG * stir * 0.6;
            dark = inside * 0.14 * darkK + rim * dash * 0.25 + outl * dash * 0.55 + stir * 0.05;
          } else if (since < 0.0) {
            float snapR = R + 1.3 * (1.0 - smoothstep(0.0, 0.3, u));
            float snap = band1(d - snapR, 0.07, aw) * (1.0 - smoothstep(0.25, 0.45, u));
            float edgeIn = R * (1.0 - u);
            float filled = inside * smoothstep(-0.12, 0.12, d - edgeIn);
            float front = band1(d - edgeIn, 0.05, aw) * step(0.02, u) * inside;
            glow = RIM * rim * (0.6 + 0.25 * pulse) + STEEL * snap * 0.5 + RIM * front * 0.55 + STEEL * claws * 0.12 * u + AMBER * front * 0.06;
            dark = inside * (0.2 + 0.15 * u) * darkK + filled * 0.28 * darkK + rim * 0.3 + outl * 0.7 + claws * 0.2 * u + snap * 0.2;
          } else {
            float cool = exp(-since * 2.5);
            float wr = R * (0.3 + 1.0 * (1.0 - exp(-since * 9.0)));
            float shock = band1(d - wr, 0.12, aw) * exp(-since * 5.0);
            glow = mix(BLUE * 0.5, STEEL, cool) * claws * (0.15 + 0.7 * cool) + RIM * shock * 0.5 + RIM * inside * exp(-since * 12.0) * 0.25;
            dark = claws * 0.7 * exp(-since * 1.2) + inside * 0.4 * exp(-since * 2.0) * darkK + outl * 0.4 * exp(-since * 5.0);
          }
        } else if (kind < 4.5) {
          // ---- a sand mark: ripples spreading where she rises, a pit drawing in where she vanished
          float R = vB.x, t = max(since, 0.0), van = step(0.5, flare);
          float d = length(vL) / R, an = atan(vL.y, vL.x);
          float dirn = van > 0.5 ? 1.0 : -1.0;
          float ph = d * 9.0 + dirn * t * 9.0 + sin(an * 3.0 + seed) * 0.5;
          float rip = 0.5 + 0.5 * sin(ph);
          float env = smoothstep(0.15, 0.35, d) * (1.0 - smoothstep(0.9, 1.6, d));
          float crest = smoothstep(0.72, 0.95, rip) * env;
          float trough = smoothstep(0.72, 0.95, 1.0 - rip) * env;
          float core = 1.0 - smoothstep(0.2, 0.45, d);
          float spiral = smoothstep(0.6, 0.95, 0.5 + 0.5 * sin(an * 4.0 + d * 10.0 + uTime * 7.0)) * (1.0 - smoothstep(0.25, 1.0, d)) * van;
          float wr = 0.35 + 1.1 * (1.0 - exp(-t * 5.0));
          float shock = exp(-sq((d - wr) * 10.0)) * exp(-t * 4.0) * (1.0 - van);
          glow = SANDG * (crest * 0.55 + spiral * 0.5) + RIM * shock * 0.35;
          dark = trough * 0.24 + core * (0.2 + 0.3 * van) + spiral * 0.3;
        } else {
          // ---- something of hers running under the sand: a dark shape beneath the surface, three claw-shadows reaching
          // ahead of it, the sand heaped along its back and a wake of ripples spreading behind
          float L = vB.x, W = vB.y * 0.5, s = vL.x, a = vL.y, as = abs(s);
          float aw = fwidth(s) + 0.01;
          float bd = length(vec2(s / W, (a + L * 0.45) / (L * 0.55)));
          float body = 1.0 - smoothstep(0.6, 1.0, bd);
          float heap = exp(-sq((bd - 1.05) * 5.0)) * step(a, 0.3);
          float ka = clamp((a + 0.3) / 1.55, 0.0, 1.0);
          float kc = s / (W * 0.36 * (1.0 - 0.5 * ka));
          float claw = lines3(kc, 0.16 * (1.0 - 0.7 * ka), fwidth(kc) + 0.05) * step(-0.3, a) * (1.0 - smoothstep(0.95, 1.25, a));
          float crest = exp(-sq(s / (W * 0.25))) * smoothstep(-L * 1.05, -L * 0.4, a) * (1.0 - smoothstep(-0.2, 0.3, a));
          float back = max(-a - 0.2, 0.0);
          float wake = band1(as - 0.45 - back * 0.42, 0.05 + back * 0.02, aw) * step(a, -0.3) * (1.0 - smoothstep(L * 0.8, L + 2.5, back));
          float rip = 0.6 + 0.4 * sin(back * 5.0 - uTime * 14.0);
          glow = SANDG * (crest * 1.0 + heap * 0.8 + wake * rip * 0.7);
          dark = body * 0.7 * (0.75 + 0.25 * darkK) + claw * 0.6 + wake * 0.12 + heap * 0.05;
        }
        gl_FragColor = vec4(glow * alpha, clamp(dark * alpha, 0.0, 0.85));
      }`,
  });
}
function x4() {
  return new U0({
    ...Jp,
    vertexShader: `
attribute vec4 aP, aU, aV, aC, aD; varying vec2 vUv; varying vec4 vC, vD;
void main(){
float th = aU.w + aV.w * position.x;
float taper = sin(3.14159265 * position.x);
float rad = aP.w + aC.w * (position.y - 0.5) * (0.55 + 0.45 * taper);
vec3 P = aP.xyz + rad * (cos(th) * aU.xyz + sin(th) * aV.xyz);
vUv = position.xy; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`,
    fragmentShader: `
varying vec2 vUv; varying vec4 vC, vD;
float sq(float x){ return x * x; }
const vec3 STEEL = vec3(2.7, 3.0, 3.4);
const vec3 BLUE = vec3(0.75, 1.25, 2.3);
void main(){
float x = vUv.x, y = vUv.y, head = vC.x, tail = vC.y, alpha = vC.z, n = vD.w;
if (x > head) discard;
float k = clamp(1.0 - (head - x) / tail, 0.35, 1.0);
float taper = pow(clamp(sin(3.14159265 * x), 0.0, 1.0), 0.7);
float yy = y * n, f = abs(fract(yy) - 0.5);
float w = 0.13 * taper * (0.5 + 0.5 * k);
float line = 1.0 - smoothstep(w, w + fwidth(yy) + 0.03, f);
float haze = exp(-sq((y - 0.5) * 2.2)) * 0.06 * taper;
float hg = exp(-sq((head - x) * 12.0)) * step(tail, 3.9);
vec3 col = mix(BLUE, vD.rgb, 0.3);
col = mix(col, STEEL, clamp(k * 0.5 + hg, 0.0, 1.0));
float I = (line * (0.5 + 0.9 * k) + haze * k + hg * line * 0.7) * alpha;
gl_FragColor = vec4(col * I, 1.0);
}`,
  });
}
function m4() {
  return new U0({
    ...Jp,
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.y;
if (kind > 0.5 && kind < 3.5) {
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
} else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : vec3(1.0, 0.0, 0.0);
}
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
varying vec2 vUv; varying vec4 vC, vE;
void main(){
float alpha = vC.x, kind = vC.y, seed = vC.z;
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float I; vec3 col = vE.rgb;
if (kind < 0.5) {
float w = mix(1.0, 0.15, pow(v, 0.8));
float core = exp(-x * x / max(w * w * 0.06, 1e-4)), soft = exp(-x * x / max(w * w * 0.5, 1e-4));
float along = (1.0 - smoothstep(0.2, 1.0, v)) * smoothstep(0.0, 0.04, v);
I = (core * 1.1 + soft * 0.25) * along;
col = mix(vec3(3.2, 3.3, 3.5), col, smoothstep(0.0, 0.45, v + abs(x) * 0.3));
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
I = pow(max(1.0 - d, 0.0), 2.2);
} else if (kind < 2.5) {
vec2 q = (vUv - 0.5) * 2.0;
float c = cos(seed), s = sin(seed);
q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
float d = length(q);
float rays = exp(-abs(q.y) * 24.0) * pow(max(1.0 - abs(q.x), 0.0), 1.6)
+ exp(-abs(q.x) * 24.0) * pow(max(1.0 - abs(q.y), 0.0), 1.6) * 0.7;
float core = exp(-d * d * 40.0);
I = rays * 1.2 + core * 1.6 + exp(-d * d * 5.0) * 0.12;
col = mix(col, vec3(3.4), clamp(core, 0.0, 1.0));
} else if (kind < 3.5) {
vec2 q = (vUv - 0.5) * 2.0;
float w = 0.2 * max(1.0 - q.x * q.x, 0.0);
I = (1.0 - smoothstep(w * 0.45, w, abs(q.y))) * 1.4 + exp(-abs(q.y) * 14.0) * (1.0 - min(abs(q.x), 1.0)) * (1.0 - min(abs(q.x), 1.0)) * 0.35;
} else {

float xc = x * sign(seed + 0.001) - 0.55 * v * v;
float hw = 0.42 * pow(max(1.0 - v, 0.0), 0.7) * smoothstep(0.0, 0.12, v) + 0.015;
float fx = fwidth(x) + 0.02;
float blade = 1.0 - smoothstep(hw - fx, hw + fx, abs(xc));
float edge = blade * smoothstep(-hw * 0.1, -hw * 0.8, xc);
float halo = exp(-max(abs(xc) - hw, 0.0) * 10.0) * (1.0 - v * 0.6) * smoothstep(0.0, 0.1, v) * (1.0 - smoothstep(0.9, 1.0, v));
I = blade * 0.45 + edge * 0.9 + halo * 0.22;
col = mix(col, vec3(3.3, 3.4, 3.6), clamp(edge, 0.0, 1.0));
}
gl_FragColor = vec4(col * I * alpha, 1.0);
}`,
  });
}
function v4() {
  return new U0({
    ...Xp,
    uniforms: { uTime: Td, uNight: ka },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.y;
if (kind < 0.5) {
axis = vec3(0.0, 1.0, 0.0);
vec3 tc = cameraPosition - P; tc.y = 0.0;
if (dot(tc, tc) < 1e-6) tc = vec3(0.0, 0.0, 1.0);
side = normalize(cross(axis, tc));
} else if (kind < 1.5) {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : vec3(1.0, 0.0, 0.0);
} else {
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
}
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uNight; varying vec2 vUv; varying vec4 vC, vE;
${Zp}
void main(){
float alpha = vC.x, kind = vC.y, seed = vC.z, spin = vC.w;
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
vec3 Lc = mix(vec3(0.9, 0.76, 0.56), vec3(0.5, 0.56, 0.7), uNight);
vec3 Dc = mix(vec3(0.4, 0.28, 0.18), vec3(0.17, 0.19, 0.28), uNight);
float a, lit;
if (kind < 0.5) {
float wv = mix(0.28, 1.0, pow(v, 0.8));
float xr = x / wv;
float body = 1.0 - smoothstep(0.5, 1.0, abs(xr));
float sw = xr * 1.3 + v * 2.5 - uTime * spin + seed;
float n = vnoise(vec2(sw * 2.0, v * 6.0 - uTime * 1.8 + seed));
float n2 = vnoise(vec2(sw * 5.0 + 3.0, v * 14.0 - uTime * 3.0));
float bands = smoothstep(0.3, 0.8, n * 0.7 + n2 * 0.45);
a = body * (0.45 + 0.55 * bands) * smoothstep(0.0, 0.08, v) * (1.0 - smoothstep(0.72, 1.0, v));
lit = 0.15 + 0.35 * (0.5 + 0.5 * xr) + 0.4 * n2 + 0.25 * v;
} else if (kind < 1.5) {
float taper = (1.0 - smoothstep(0.3, 1.0, v)) * smoothstep(0.0, 0.06, v);
float wv = mix(0.45, 1.0, smoothstep(0.0, 0.3, v));
float body = 1.0 - smoothstep(0.3, 1.0, abs(x) / wv);
float n = vnoise(vec2(v * 9.0 + uTime * 5.0 + seed, x * 3.0));
float n2 = vnoise(vec2(v * 22.0 + uTime * 9.0, x * 7.0 + seed));
a = taper * body * (0.25 + 0.75 * smoothstep(0.3, 0.75, n * 0.65 + n2 * 0.5));
lit = 0.45 + 0.35 * (1.0 - abs(x)) + 0.3 * n2 - 0.2 * v;
} else {
vec2 q = vec2(x, v * 2.0 - 1.0); float d = length(q);
float n = vnoise(q * 3.0 + seed + uTime * 0.7);
a = 1.0 - smoothstep(0.3, 1.0, d + (n - 0.5) * 0.5);
lit = 0.4 + 0.4 * n + 0.2 * q.y;
}
a = clamp(a * alpha, 0.0, 0.92);
vec3 col = mix(Dc, Lc, clamp(lit, 0.0, 1.0)) * vE.rgb;
gl_FragColor = vec4(col * a, a);
}`,
  });
}
function vr(e, t) {
  const o = new Je(),
    s = [],
    a = [];
  for (let n = 0; n <= t; n++) for (let i = 0; i <= e; i++) s.push(i / e, n / t, 0);
  for (let n = 0; n < t; n++)
    for (let i = 0; i < e; i++) {
      const l = n * (e + 1) + i,
        r = l + 1,
        c = l + e + 1,
        d = c + 1;
      a.push(l, r, d, l, d, c);
    }
  return (
    o.setAttribute('position', new P0(s, 3)),
    o.setIndex(a),
    (o.instanceCount = 0),
    (o.boundingSphere = new Qt(new W(), 1e5)),
    o
  );
}
let wr = class {
  constructor(t, o, s, a, n) {
    ((this.cap = s), (this.n = 0), (this.warm = !1), (this.geo = t), (this.attrs = {}));
    for (const i of a) {
      const l = new Pe(new Float32Array(s * 4), 4).setUsage(_0);
      (t.setAttribute(i, l), (this.attrs[i] = l));
    }
    ((this.mesh = new Yt(t, o)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = n),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (
      ((this.geo.instanceCount = this.warm ? Math.max(t, 1) : t), (this.mesh.visible = t > 0 || this.warm), t)
    )
      for (const o in this.attrs) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const Ut = { decal: null, slash: null, glow: null, sand: null, jobs: [], driver: null };
function t5(e) {
  Ut.decal ||
    ((Ut.decal = new wr(vr(1, 1), p4(), 40, ['aA', 'aB', 'aC', 'aE'], 5)),
    (Ut.sand = new wr(vr(1, 1), v4(), 48, ['aP', 'aD', 'aC', 'aE'], 9)),
    (Ut.slash = new wr(vr(16, 1), x4(), 48, ['aP', 'aU', 'aV', 'aC', 'aD'], 11)),
    (Ut.glow = new wr(vr(1, 1), m4(), 120, ['aP', 'aD', 'aC', 'aE'], 12)));
  for (const t of Bd()) t.attach(e.scene);
}
const Bd = () => [Ut.decal, Ut.sand, Ut.slash, Ut.glow];
function I1(e) {
  var s;
  const t = (s = e.scene) == null ? void 0 : s.background;
  if (!t || !t.isColor) {
    ka.value = 0;
    return;
  }
  const o = 0.3 * t.r + 0.6 * t.g + 0.1 * t.b;
  ka.value = _1((0.35 - o) / 0.3);
}
function Dl(e, t) {
  (t5(e),
    I1(e),
    Ut.jobs.push(t),
    (!Ut.driver || !e.fx.effects.includes(Ut.driver)) && (Ut.driver = e.fx.add({ update: (o) => w4(e, o) })));
}
function w4(e, t) {
  Td.value = e.fx.time;
  const o = Bd();
  for (const s of o) s.begin();
  for (let s = Ut.jobs.length - 1; s >= 0; s--) {
    let a = !1;
    try {
      a = Ut.jobs[s](t);
    } catch (n) {
      console.error('[kingfx] nightClaw', n);
    }
    a || Ut.jobs.splice(s, 1);
  }
  for (const s of o) s.end();
  return Ut.jobs.length ? !0 : ((Ut.driver = null), !1);
}
function Ws(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  if (d <= 0.002) return;
  const u = Ut.decal,
    h = u.push();
  h < 0 ||
    (u.put(h, 'aA', e, t, o, s),
    u.put(h, 'aB', a, n, i, l),
    u.put(h, 'aC', r, c, d, p),
    u.put(h, 'aE', f[0], f[1], f[2], 0));
}
function e5(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.002) return;
  const h = Ut.slash,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', e, t, o, s),
    h.put(x, 'aU', a.x, a.y, a.z, i),
    h.put(x, 'aV', n.x, n.y, n.z, l),
    h.put(x, 'aC', r, c, d, p),
    h.put(x, 'aD', f[0], f[1], f[2], u));
}
function ee(e, t, o, s, a, n, i, l, r, c, d, p) {
  if (r <= 0.002) return;
  const f = Ut.glow,
    u = f.push();
  u < 0 ||
    (f.put(u, 'aP', e, t, o, i),
    f.put(u, 'aD', s, a, n, l),
    f.put(u, 'aC', r, c, d, 0),
    f.put(u, 'aE', p[0], p[1], p[2], 0));
}
function el(e, t, o, s, a, n, i, l, r, c, d, p, f = f4) {
  if (r <= 0.002 || i <= 0.01) return;
  const u = Ut.sand,
    h = u.push();
  h < 0 ||
    (u.put(h, 'aP', e, t, o, i),
    u.put(h, 'aD', s, a, n, l),
    u.put(h, 'aC', r, c, d, p),
    u.put(h, 'aE', f[0], f[1], f[2], 0));
}
function Pt(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function N1(e, t, o, s = 16) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
const Ya = (e) => (e == null ? void 0 : e.height) || 3.4;
function ri(e, t, o, s = 1.6, a = 0) {
  var i;
  if (Ue(e) && (i = e.model) != null && i.getAnchor)
    for (const l of t) {
      o.set(0, -999, 0);
      try {
        e.model.getAnchor(l, o);
      } catch {
        continue;
      }
      if (o.y > 0.15 && Number.isFinite(o.x) && Math.abs(o.x - e.pos.x) + Math.abs(o.z - e.pos.z) < 6)
        return o;
    }
  if (!e) return null;
  const n = e.rotY ?? 0;
  return o.set(e.pos.x + Math.cos(n) * a, s, e.pos.z - Math.sin(n) * a);
}
const vf = (e, t) => ri(e, ['clawR', 'weaponTip', 'handR'], t, Ya(e) * 0.42, 0.7),
  wf = (e, t) => ri(e, ['clawL', 'handL'], t, Ya(e) * 0.42, -0.7);
function o5(e, t, o, s) {
  const a = e.fx.camera.position;
  return (s.set(a.x - t, 0, a.z - o), s.lengthSq() < 1e-6 && s.set(0, 0, 1), s.normalize());
}
const Fr = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
  e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h);
function Dd(e, t, o, s, a, n, i, l, r, c, d = 0.4, p = 1.2, f = 0) {
  e.smoke.emit(t, o, s, a, n, i, l, r, c, Yp(), d4(), d, p, f);
}
const y4 = [0.4, 0.29, 0.19],
  b4 = [0.62, 0.68, 0.82];
function M4(e, t, o, s, a, n, i, l, r, c = 0.6) {
  const d = ka.value > 0.5 ? b4 : y4;
  e.smoke.emit(t, o, s, a, n, i, l, r, r * 0.6, d, d, c, 0.6, 0);
}
function Sn(e, t, o, s, a, n, i, l = 0.4, r = 1) {
  e.dust(t, { n: o, r: s, speed: a, size: n, life: i, color: Yp(), rise: r, a: l });
}
function z4(e, t, o, s) {
  const a = e.fx.camera.matrixWorld.elements,
    n = a[0],
    i = a[1],
    l = a[2],
    r = a[4],
    c = a[5],
    d = a[6],
    p = Math.cos(t),
    f = Math.sin(t);
  (o.set(p * n + f * r, p * i + f * c, p * l + f * d).normalize(),
    s.set(-f * n + p * r, -f * i + p * c, -f * l + p * d).normalize());
}
function yf(e, t, o, s, a, n, i = 0.3) {
  const l = Math.hypot(s, a) || 1,
    r = s / l,
    c = a / l,
    d = c,
    p = -r,
    f = e + r * 0.36,
    u = o + c * 0.36,
    h = i * 0.42;
  (ee(f + d * h, t, u + p * h, 0, 0, 0, i, 0, n, 3, 0, Ln),
    ee(f - d * h, t, u - p * h, 0, 0, 0, i, 0, n, 3, 0, Ln),
    ee(f + r * 0.1, t, u + c * 0.1, 0, 0, 0, i * 3, 0, n * 0.16, 1, 0, Ln));
}
function s5(e, t, o, s) {
  const a = Ya(e),
    n = ri(e, ['head'], s, a * 0.82);
  if (!n) return;
  const i = e.rotY ?? 0;
  yf(n.x, n.y, n.z, Math.sin(i), Math.cos(i), t, o);
}
function a5(e, t, o, s, a) {
  const n = vf(e, Ed),
    i = wf(e, Qp);
  if (!n) return;
  const l = 0.55 + 1.3 * o * o;
  (ee(n.x, n.y, n.z, 0, 0, 0, l, 0, (0.4 + 0.5 * o) * s, 2, t * 1.7, Mo),
    ee(i.x, i.y, i.z, 0, 0, 0, l * 0.85, 0, (0.35 + 0.45 * o) * s, 2, -t * 1.9 + 0.6, Mo),
    ee(n.x, n.y, n.z, 0, 0, 0, l * 1.6, 0, 0.18 * o * s, 1, 0, a));
}
const K2 = 0.27;
function C4(e, t, o) {
  const { fx: s } = e,
    a = Bl(e),
    n = a === 'low',
    i = !!t.again,
    l = Kp(t.el);
  I1(e);
  const r = t.n,
    c = t.w,
    d = t.sp,
    p = t.len,
    f = t.dx,
    u = t.dz,
    h = -u,
    x = f,
    m = t.gap || 0,
    v = t.x - f * t.back,
    y = t.z - u * t.back,
    B = t.skip || [],
    L = [],
    b = [];
  for (let k = 0; k < r; k++) {
    const S = (k - (r - 1) / 2) * d;
    B.includes(k) ||
      (L.push({
        x: v + h * S,
        z: y + x * S,
        at: t.t + (t.flip ? r - 1 - k : k) * m,
        seed: Math.random() * 9,
        sd: Math.random() * 9,
        hook: k % 2 ? 1 : -1,
        hit: !1,
        ended: !1,
      }),
      b.push([S - c / 2 - K2, S + c / 2 + K2]));
  }
  if (!L.length) return;
  const A = [],
    w = ((r - 1) / 2) * d + c / 2;
  let C = -w;
  const M = (k, S) => {
    if (S - k > 0.35) {
      const q = (k + S) / 2;
      A.push({ x: v + h * q, z: y + x * q, w: S - k });
    }
  };
  for (const [k, S] of b) (M(C, k), (C = Math.max(C, S)));
  M(C, w);
  const R = Math.min(...L.map((k) => k.at)),
    $ = Math.max(...L.map((k) => k.at)),
    U = { x: t.x, y: 0, z: t.z };
  (Ue(o) && !i && o.model.play('cast', Math.max(0.2, R - 0.12)),
    i || Pt(e, U, 'swordRing', 0.4, 24),
    Pt(e, U, 'hiss', i ? 0.22 : 0.32, 22));
  let z = 0,
    T = -1,
    D = !1,
    P = !1,
    E = 0;
  Dl(e, (k) => {
    ((z += k), T < 0 && ((o && o.dead) || e.over) && (T = z));
    const S = T < 0 ? 1 : 1 - (z - T) / 0.25;
    if (S <= 0 || z > $ + 1.5) return !1;
    for (const F of L) {
      const O = Math.min(1, z / 0.06) * (1 - N0(0.55, 1.4, z - F.at)) * S;
      Ws(F.x, F.z, f, u, p, c, F.seed, 0, Math.min(1, z / F.at), z - F.at + kc, O, 0, l);
    }
    const q = Math.min(1, z / 0.1) * (1 - N0($ - 0.02, $ + 0.2, z)) * S;
    for (const F of A) Ws(F.x, F.z, f, u, p, F.w, 0, 1, 0, -1, q, 0, l);
    if (T >= 0) return !0;
    if (z < R) {
      const F = z / R;
      for (a5(o, z, F, i ? 0.6 : 1, l), E += k * (n ? 10 : 24) * (i ? 0.7 : 1); E >= 1;) {
        E -= 1;
        const O = L[(Math.random() * L.length) | 0],
          _ = V0(0.5, p * Math.min(1, F + 0.3)),
          N = V0(-0.35, 0.35) * c;
        M4(
          s,
          O.x + f * _ + h * N,
          V0(0.12, 0.3),
          O.z + u * _ + x * N,
          f * V0(5, 9),
          V0(0.1, 0.4),
          u * V0(5, 9),
          V0(0.25, 0.4),
          V0(0.2, 0.3),
          0.65,
        );
      }
    }
    !P && z >= R - 0.12 && ((P = !0), Ue(o) && o.model.play(i ? 'attack2' : 'attack', 0.3));
    for (const F of L) {
      const O = z - F.at + kc;
      if (O < 0 || O > zn + 0.35) continue;
      !F.hit &&
        O >= kc &&
        ((F.hit = !0),
        D ||
          ((D = !0),
          N1(e, U, i ? 0.3 : 0.42),
          Pt(e, U, 'slash', i ? 0.75 : 0.95, 24),
          Pt(e, U, 'whoosh', i ? 0.5 : 0.7, 24),
          e.after(0.05, () => {
            Ue(o) && Pt(e, U, 'slash', 0.6, 24);
          })));
      const _ = _1(O / zn),
        N = _ * p,
        I = F.x + f * N,
        g = F.z + u * N,
        H = (1 - N0(zn, zn + 0.2, O)) * S;
      if (
        H > 0.002 &&
        (ee(I - f * 1.6, 2.3, g - u * 1.6, f * 0.6, -0.8, u * 0.6, 2.9, 1.3, H * 0.8, 4, F.hook, l),
        ee(I, 0.22, g, -f, 0, -u, Math.min(N + 0.3, 5), 0.5, 0.75 * H, 0, 0, l),
        !n &&
          (ee(I, 0.5, g, 0, 0, 0, 1.7, 0, 0.3 * H, 1, 0, zs),
          el(I - f * 0.4, 0.45, g - u * 0.4, -f, 0, -u, Math.min(N, 5.5), c * 1.15, 0.7 * H, 1, F.sd, 0, jp),
          Math.random() < 0.7))
      ) {
        const j = Math.random() < 0.5 ? 1 : -1;
        Dd(
          s,
          I + h * j * c * 0.4,
          0.25,
          g + x * j * c * 0.4,
          h * j * V0(2, 4) + f * 3,
          V0(0.6, 1.5),
          x * j * V0(2, 4) + u * 3,
          0.5,
          0.35,
          1.4,
          0.4,
          2,
        );
      }
      if (!F.ended && _ >= 1) {
        F.ended = !0;
        const j = F.x + f * p,
          G = F.z + u * p;
        (s.burst(La(j, 0, G), {
          n: n ? 3 : i ? 5 : 7,
          speed: 6,
          up: 3,
          life: 0.35,
          size: 0.18,
          y: 0.6,
          c0: Mo,
          c1: zs,
          grav: 8,
        }),
          n || Sn(s, La(j, 0, G), 4, 0.5, 3.2, 1.8, 0.8, 0.36, 1));
      }
    }
    return !0;
  });
}
const V2 = 0.42;
function A4(e, t, o) {
  const s = t.marks;
  if (!s || !s.length) return;
  const { fx: a } = e,
    n = Bl(e),
    i = n === 'low',
    l = Kp(t.el),
    r = t.r,
    c = t.dur,
    d = t.dur + t.lock,
    p = t.lock;
  I1(e);
  const f = t.x,
    u = t.z,
    h = { x: f, y: 0, z: u },
    x = s.map((A, w) => ({
      m: A,
      x: f,
      z: u,
      px: f,
      pz: u,
      hdx: A.x - f,
      hdz: A.z - u,
      ang: Math.atan2(u - A.z, f - A.x),
      dir: w % 2 ? -1 : 1,
      seed: Math.random() * 9,
      acc: 0,
      stopped: !1,
      struck: !1,
      cx: 0,
      cz: 0,
      blades: [],
    }));
  for (const A of x) {
    const w = Math.hypot(A.hdx, A.hdz) || 1;
    ((A.hdx /= w), (A.hdz /= w));
  }
  (Ue(o) && o.model.play('cast', 0.5),
    Pt(e, h, 'hiss', 0.5, 24),
    Pt(e, h, 'vanish', 0.35, 24),
    Sn(a, h, i ? 4 : 8, 0.6, 3, 2, 0.8, 0.4, 0.9));
  const m = r * 0.55,
    v = i ? 3 : 5;
  let y = 0,
    B = -1,
    L = !1,
    b = !1;
  Dl(e, (A) => {
    if (((y += A), B < 0 && (!Ue(o) || e.over) && (B = y), B >= 0 && y < d)) return !1;
    const w = B < 0 ? 1 : 1 - (y - B) / 0.25;
    if (w <= 0 || y > d + 1.5) return !1;
    const C = y >= c;
    for (const M of x) {
      const R = M.m;
      if (R.gone && y < d - 0.05) continue;
      const $ = M.struck ? M.cx : R.x,
        U = M.struck ? M.cz : R.z;
      if (y < d) {
        const S = C ? _1((y - c) / p) : 0;
        Ws($, U, 1, 0, r, C ? 0 : 1, M.seed, 3, S, -1, Math.min(1, y / 0.15) * w, 0, l);
      } else {
        const S = y - d;
        Ws($, U, 1, 0, r, 0, M.seed, 3, 1, S, (1 - N0(0.55, 1.4, S)) * w, 0, l);
      }
      if (B >= 0) continue;
      let z, T, D;
      if (y < V2) {
        const S = N0(0, V2, y);
        ((z = f + ($ + Math.cos(M.ang) * m - f) * S),
          (T = u + (U + Math.sin(M.ang) * m - u) * S),
          (M.x = z),
          (M.z = T),
          (D = Math.min(1, y / 0.08)));
      } else if (C) {
        const S = N0(0, 0.22, y - c);
        ((M.ang += M.dir * 2.4 * (1 - S) * A),
          (M.x = $ + Math.cos(M.ang) * m * (1 - S)),
          (M.z = U + Math.sin(M.ang) * m * (1 - S)),
          (D = 1 - N0(0.12, 0.3, y - c)));
      } else {
        ((M.ang += M.dir * 2.4 * A), (z = $ + Math.cos(M.ang) * m), (T = U + Math.sin(M.ang) * m));
        const S = Math.min(1, A * 12);
        ((M.x += (z - M.x) * S), (M.z += (T - M.z) * S), (D = 1));
      }
      const P = M.x - M.px,
        E = M.z - M.pz,
        k = Math.hypot(P, E);
      if (((M.px = M.x), (M.pz = M.z), k > 1e-4)) {
        const S = Math.min(1, A * 14);
        ((M.hdx += (P / k - M.hdx) * S), (M.hdz += (E / k - M.hdz) * S));
        const q = Math.hypot(M.hdx, M.hdz) || 1;
        ((M.hdx /= q), (M.hdz /= q));
      }
      if (D > 0.002 && y < d) {
        const S = M.hdx,
          q = M.hdz;
        Ws(M.x, M.z, S, q, 3, 1.9, M.seed, 5, 0, -1, D * w, 0, l);
        const F = 0.55 + 0.45 * Math.sin(y * 5.3 + M.seed * 3);
        for (
          yf(M.x - S * 0.1, 0.2, M.z - q * 0.1, S, q, D * 0.8 * F * w, 0.36),
            i || el(M.x - S * 0.2, 0.32, M.z - q * 0.2, -S, 0.12, -q, 2.6, 1, 0.55 * D * w, 1, M.seed, 0, jp),
            M.acc += A * (i ? 6 : 14) * D;
          M.acc >= 1;
        ) {
          M.acc -= 1;
          const O = Math.random() < 0.5 ? 1 : -1;
          Dd(
            a,
            M.x + q * O * 0.4,
            0.2,
            M.z - S * O * 0.4,
            -S * 1.2 + q * O * V0(1, 2.5),
            V0(0.8, 1.8),
            -q * 1.2 - S * O * V0(1, 2.5),
            V0(0.4, 0.6),
            0.3,
            1.2,
            0.38,
            1.5,
          );
        }
      }
      if (C && y < d) {
        M.stopped ||
          ((M.stopped = !0),
          Sn(a, La($, 0, U), i ? 3 : 6, 0.5, 2.5, 1.8, 0.6, 0.38, 0.8),
          L || ((L = !0), s.some((F) => F.own) && Pt(e, La($, 0, U), 'ambush', 0.55, 30)));
        const S = y - c,
          q = N0(0.06, 0.18, S) * w;
        (o5(e, $, U, wa),
          yf($ - wa.x * 0.3, 0.3, U - wa.z * 0.3, wa.x, wa.z, q * (0.85 + 0.15 * Math.sin(y * 20)), 0.55),
          ee($, 0.35, U, 0, 0, 0, 2.4, 0, 0.18 * q, 1, 0, Ln));
      }
      if (y >= d && !M.struck) {
        ((M.struck = !0), (M.cx = $), (M.cz = U));
        const S = La($, 0, U);
        (N1(e, S, R.own ? 0.5 : 0.15, r + 3),
          b ||
            ((b = !0),
            Pt(e, S, 'slash', 0.95, 26),
            Pt(e, S, 'stab', 0.7, 26),
            e.after(0.06, () => Pt(e, S, 'slash', 0.65, 26))),
          Sn(a, S, i ? 6 : 14, r * 0.4, 6, 2.4, 0.9, 0.45, 1.2),
          a.burst(S, {
            n: i ? 6 : 14,
            speed: 8,
            up: 7,
            life: 0.45,
            size: 0.2,
            y: 0.4,
            c0: Mo,
            c1: zs,
            grav: 9,
          }));
        for (let F = 0; F < v; F++) {
          const O = M.seed + (F / v) * Ma,
            _ = r * V0(0.35, 0.6);
          M.blades.push({
            x: $ + Math.cos(O) * _,
            z: U + Math.sin(O) * _,
            ax: Math.cos(O) * 0.4,
            az: Math.sin(O) * 0.4,
            d: F * 0.025,
            hook: F % 2 ? 1 : -1,
          });
        }
        const q = [];
        for (const F of [1, -1]) {
          z4(e, F * 0.62, G2, $i);
          const O = 1.15,
            _ = r * 1.7,
            N = _ / (2 * Math.sin(O / 2));
          q.push({
            cx: $ - $i.x * N,
            cy: 1.2 - $i.y * N,
            cz: U - $i.z * N,
            r: N,
            U: G2.clone(),
            V: $i.clone(),
            a0: F > 0 ? mf / 2 - O / 2 : mf / 2 + O / 2,
            sw: F > 0 ? O : -O,
            d: F > 0 ? 0 : 0.05,
          });
        }
        M.arcs = q;
      }
      if (M.struck) {
        const S = y - d;
        for (const q of M.blades) {
          const F = S - q.d;
          if (F < 0 || F > 0.45) continue;
          const O = Math.min(1, F / 0.09),
            _ = (1 - N0(0.14, 0.45, F)) * w;
          ee(q.x, -0.5 + 0.6 * O, q.z, q.ax, 1, q.az, 2.6 * O, 0.85, _ * 0.75, 4, q.hook, l);
        }
        for (const q of M.arcs) {
          const F = S - q.d;
          F < 0 ||
            F > 0.42 ||
            e5(
              q.cx,
              q.cy,
              q.cz,
              q.r,
              q.U,
              q.V,
              q.a0,
              q.sw,
              (F / 0.08) * 1.5,
              0.8,
              (1 - N0(0.12, 0.42, F)) * w * 0.75,
              0.95,
              l,
              3,
            );
        }
        (S < 0.3 && ee($, 0.8, U, 0, 0, 0, r * 1.3 * (0.6 + S), 0, 0.28 * Math.exp(-S * 8) * w, 1, 0, zs),
          !i &&
            S < 0.5 &&
            el(
              $,
              0,
              U,
              0,
              1,
              0,
              3.2 * (0.6 + S),
              r * 1.1 * (1 + S),
              0.6 * (1 - N0(0.1, 0.5, S)) * w,
              0,
              M.seed,
              9,
            ));
      }
    }
    return !0;
  });
}
function R4(e, t, o) {
  if (!Ue(o)) return;
  const { fx: s } = e,
    a = Bl(e) === 'low',
    n = Vp(o),
    i = o.pos.x,
    l = o.pos.z,
    r = { x: i, y: 0, z: l },
    c = Ya(o),
    d = Math.random() * 9;
  (o.model.play('cast', 0.9), Pt(e, r, 'swordRing', 0.6, 30), Pt(e, r, 'hiss', 0.5, 30));
  let p = 0,
    f = !1;
  Dl(e, (u) => {
    if (((p += u), !Ue(o) || p > 2.4)) return !1;
    const h = N0(0.55, 1, p);
    p < 1 &&
      el(
        i,
        0,
        l,
        0,
        1,
        0,
        c * (0.6 + 0.65 * N0(0, 0.3, p)),
        2.4 + 3 * h,
        0.8 * N0(0, 0.25, p) * (1 - h),
        0,
        d,
        10,
      );
    const x = p - 0.12;
    if (x > 0 && x < 0.6) {
      const v = ri(o, ['chest'], Ed, c * 0.55),
        y = 3.4 * N0(0, 0.12, x),
        B = 1 - N0(0.2, 0.6, x),
        L = o5(e, i, l, wa),
        b = L.z,
        A = -L.x,
        w = v.x + L.x * 0.6,
        C = v.z + L.z * 0.6;
      for (const M of [1, -1]) {
        const R = b * 0.7071 * M,
          $ = 0.7071,
          U = A * 0.7071 * M;
        (ee(w - R * y * 0.5, v.y - $ * y * 0.5, C - U * y * 0.5, R, $, U, y, 0.3, B, 0, 0, Mo),
          ee(w + R * y * 0.5, v.y + $ * y * 0.5, C + U * y * 0.5, -R, -$, -U, y, 0.3, B, 0, 0, Mo));
      }
      ee(w, v.y, C, 0, 0, 0, 2.4, 0, B * 0.9, 2, 0.785, Mo);
    }
    const m = N0(0.25, 0.4, p) * (1 - N0(0.85, 1.2, p));
    return (
      m > 0 && s5(o, m, 0.34, Qp),
      p > 0.55 && Ws(i, l, 1, 0, 4.2, 0, d, 4, 1, p - 0.55, 0.8 * (1 - N0(1.4, 2.3, p)), 0, n),
      !f &&
        p > 0.55 &&
        ((f = !0),
        Pt(e, r, 'whoosh', 0.8, 30),
        N1(e, r, 0.35),
        Sn(s, r, a ? 8 : 16, 1.4, 8, 2.4, 1, 0.45, 0.9),
        s.burst(La(i, 0, l), {
          n: a ? 8 : 16,
          speed: 8,
          up: 3,
          life: 0.5,
          size: 0.22,
          y: c * 0.5,
          c0: Mo,
          c1: zs,
          grav: 8,
        })),
      !0
    );
  });
}
function L4(e, t) {
  if (!Ue(t)) return;
  const { fx: o } = e,
    s = Bl(e),
    a = s === 'low',
    n = Vp(t),
    i = t.pos.x,
    l = t.pos.z,
    r = { x: i, y: 0, z: l },
    c = Ya(t),
    d = a ? 6 : 8,
    p = Math.random() * Ma,
    f = Array.from({ length: d }, () => Math.random() * 3.4),
    u = j2(s, 6, 5, 3),
    h = Math.random() < 0.5 ? 1 : -1,
    x = Array.from({ length: u }, (b, A) => {
      const w = V0(-0.25, 0.25),
        C = Math.cos(w),
        M = Math.sin(w);
      return {
        U: new W(C, M, 0),
        V: new W(0, 0, 1),
        a0: p + (A / u) * Ma * h,
        r: A % 2 ? 3.4 : 2.6,
        y: c * (0.25 + 0.12 * (A % 3)),
        st: A * 0.035,
      };
    }),
    m = Array.from({ length: j2(s, 3, 2, 0) }, (b, A) => {
      const w = p + (A / 3) * Ma + 0.5;
      return { x: i + Math.cos(w) * 4.2, z: l + Math.sin(w) * 4.2, seed: Math.random() * 9 };
    });
  (t.model.play('castUp', 0.9), Pt(e, r, 'swordRing', 0.8, 34));
  let v = 0,
    y = -1,
    B = !1;
  const L = 0.42;
  Dl(e, (b) => {
    ((v += b), y < 0 && t.dead && (y = v));
    const A = y < 0 ? 1 : 1 - (v - y) / 0.25;
    if (A <= 0 || v > 3) return !1;
    const w = v - L;
    if (w < 0) return (a5(t, v, N0(0, L, v), A, n), s5(t, N0(0, 0.2, v) * A, 0.44, wa), !0);
    B ||
      ((B = !0),
      Pt(e, r, 'slash', 1, 30),
      Pt(e, r, 'whoosh', 1, 30),
      e.after(0.07, () => {
        Ue(t) && Pt(e, r, 'slash', 0.8, 30);
      }),
      e.after(0.14, () => {
        Ue(t) && Pt(e, r, 'slash', 0.7, 30);
      }),
      Pt(e, r, 'hiss', 0.6, 30),
      N1(e, r, 0.65, 20),
      o.burst(La(i, 0, l), {
        n: a ? 10 : 20,
        speed: 10,
        up: 4,
        life: 0.5,
        size: 0.2,
        y: c * 0.35,
        c0: Mo,
        c1: zs,
        grav: 9,
      }),
      Sn(o, r, a ? 10 : 18, 1.6, 9, 2.6, 1.1, 0.45, 0.9));
    for (const M of x) {
      const R = w - M.st;
      R < 0 ||
        R > 0.4 ||
        e5(
          i,
          M.y,
          l,
          M.r,
          M.U,
          M.V,
          M.a0,
          h * 1.6,
          (R / 0.08) * 1.5,
          0.8,
          (1 - N0(0.14, 0.4, R)) * A,
          0.7,
          n,
          3,
        );
    }
    ee(i, c * 0.4, l, 0, 0, 0, 6 * (0.5 + w), 0, 0.45 * Math.exp(-w * 6) * A, 1, 0, zs);
    const C = (1 - N0(1.6, 2.5, w)) * A;
    for (let M = 0; M < d; M++) {
      const R = p + (M / d) * Ma + 0.2;
      Ws(i, l, Math.cos(R), Math.sin(R), M % 2 ? 4.8 : 6.6, 1.4, f[M], 2, 1, w, C, 0, n);
    }
    Ws(i, l, 1, 0, 6.5, 0, 1.7, 4, 1, w, C, 0, n);
    for (const M of m) {
      const R = N0(0.05, 0.3, w),
        $ = N0(0.5, 1.3, w);
      $ < 1 &&
        el(M.x, 0, M.z, 0, 1, 0, c * (0.3 + 0.8 * R), 1.3 + 2 * $, 0.75 * R * (1 - $) * A, 0, M.seed, 11);
    }
    return !0;
  });
}
function S4(e, t, o) {
  if (!Ue(o)) return;
  const { fx: s } = e,
    a = Bl(e) === 'low',
    n = o.pos.x,
    i = o.pos.z,
    l = { x: n, y: 0, z: i },
    r = Ya(o),
    c = Math.random() * Ma,
    d = [0.95, 0.66, 0.36],
    p = [0.45, 0.28, 0.14];
  Pt(e, l, 'vanish', 0.5, 30);
  let f = 0,
    u = 0;
  Dl(e, (h) => {
    if (((f += h), !Ue(o) || f > 2.2)) return !1;
    const x = ri(o, ['chest'], Ed, r * 0.55);
    if (f < 1.2) {
      for (u += h * (a ? 14 : 34); u >= 1;) {
        u -= 1;
        const A = Math.random() * Ma,
          w = V0(2.5, 4.5),
          C = V0(0.3, r * 0.8);
        (s.smoke.emit(
          n + Math.cos(A) * w,
          C,
          i + Math.sin(A) * w,
          (x.x - n - Math.cos(A) * w) * 1.6,
          (x.y - C) * 1.6,
          (x.z - i - Math.sin(A) * w) * 1.6,
          0.55,
          0.85,
          0.3,
          d,
          p,
          0.75,
          0.2,
          0,
        ),
          Math.random() < 0.5 &&
            Fr(
              s,
              n + Math.cos(A) * w,
              C,
              i + Math.sin(A) * w,
              (x.x - n - Math.cos(A) * w) * 1.7,
              (x.y - C) * 1.7,
              (x.z - i - Math.sin(A) * w) * 1.7,
              0.5,
              0.2,
              [2.6, 1.6, 0.6],
              [1.4, 0.7, 0.2],
              0.9,
              0.2,
            ));
      }
      ee(x.x, x.y, x.z, 0, 0, 0, 1.6 + 1.2 * f, 0, 0.4 * N0(0, 0.3, f) * (1 - N0(0.8, 1.2, f)), 1, 0, c4);
    }
    const m = N0(0.1, 2, f),
      v = c + Math.sin(f * 9) * 0.5 * (1 - m),
      y = N0(0, 0.15, f) * (1 - N0(1.4, 2.2, f)),
      B = x.x + Math.cos(c) * m * 3.5,
      L = x.z + Math.sin(c) * m * 3.5,
      b = x.y + m * 1.4;
    return (ee(B, b, L, Math.cos(v), 0.25 + 0.4 * Math.sin(f * 7), Math.sin(v), 2.2, 0.2, y, 0, 0, r4), !0);
  });
}
const po = { acc: 0, glint: 0, last: new Map() },
  Ti = new W();
function $4(e, t, o) {
  if (!Ue(t) || !(o > 0) || !e.near(t.pos, 26)) return;
  const s = e.fx;
  let a = po.last.get(t.id);
  a || ((a = { x: t.pos.x, z: t.pos.z, sp: 0 }), po.last.set(t.id, a), po.last.size > 8 && po.last.clear());
  const n = Math.hypot(t.pos.x - a.x, t.pos.z - a.z) / o,
    i = (t.pos.x - a.x) / o,
    l = (t.pos.z - a.z) / o;
  ((a.sp += (Math.min(n, 40) - a.sp) * Math.min(1, o * 12)), (a.x = t.pos.x), (a.z = t.pos.z));
  const r = (t.flags & fe.ENRAGED) !== 0,
    c = Ya(t);
  if (a.sp > 4.5 && n > 0.1) {
    for (I1(e), po.acc += o * 22 * (s.budget < 0.5 ? 0.5 : 1); po.acc >= 1;)
      if (
        ((po.acc -= 1),
        Dd(
          s,
          t.pos.x + V0(-0.4, 0.4),
          0.2,
          t.pos.z + V0(-0.4, 0.4),
          -i * 0.15 + V0(-0.6, 0.6),
          V0(0.4, 1.2),
          -l * 0.15 + V0(-0.6, 0.6),
          V0(0.4, 0.6),
          0.4,
          1.4,
          0.32,
          1.5,
        ),
        r && Math.random() < 0.6)
      ) {
        const d = Math.random() < 0.5 ? vf(t, Ti) : wf(t, Ti);
        Fr(s, d.x, d.y, d.z, 0, 0, 0, 0.22, 0.2, Mo, zs, 0.8, 0, 0);
      }
  } else po.acc = 0;
  if (((po.glint -= o * (r ? 2.2 : 0.9)), po.glint <= 0)) {
    po.glint = V0(0.7, 1.3);
    const d = Math.random() < 0.55 ? vf(t, Ti) : wf(t, Ti);
    if ((Fr(s, d.x, d.y, d.z, 0, 0.2, 0, 0.28, 0.4, Mo, zs, 0.9, 0, 0), r)) {
      const p = ri(t, ['head'], Ti, c * 0.82);
      Fr(s, p.x, p.y, p.z, 0, 0, 0, 0.3, 0.22, Ln, Ln, 0.6, 0, 0);
    }
  }
}
function T4(e) {
  t5(e);
  for (const t of Bd()) e.fx.addKeeper((o) => t.setWarm(o));
}
const E4 = Object.freeze(
    Object.defineProperty(
      { __proto__: null, bond: S4, enrage: L4, khunt: A4, klanes: C4, phase: R4, tick: $4, warm: T4 },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  F1 = Math.PI,
  et = F1 * 2,
  a0 = (e, t) => e + Math.random() * (t - e),
  Ud = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  J0 = (e, t, o) => {
    const s = Ud((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  ko = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Kt = (e, t, o, s) => (e === 'low' ? s : e === 'mid' ? o : t),
  os = (e) => !!e && !e.dead,
  kd = new be(),
  Y2 = new _t(),
  Hn = new W(),
  Wn = new W(),
  Q2 = new W(),
  Z2 = new W(),
  Oc = new W(),
  X2 = new hl(0, 0, 0, 'YXZ'),
  g1 = new be().makeScale(0, 0, 0),
  Sa = B0.tho.rgb,
  Od = (e) => {
    var t;
    return ((t = B0[F0[e]]) == null ? void 0 : t.rgb) || Sa;
  },
  n5 = (e) => {
    var t;
    return ((t = B0[e == null ? void 0 : e.el]) == null ? void 0 : t.rgb) || Sa;
  },
  H1 = (e) => [e[0] * 1.3, e[1] * 1.2, e[2] * 0.95],
  W1 = (e) => [e[0] * 0.5, e[1] * 0.3, e[2] * 0.15],
  ci = (e) => {
    var t, o;
    try {
      return ((o = (t = e.world) == null ? void 0 : t.getTime) == null ? void 0 : o.call(t)) === 'night';
    } catch {
      return !1;
    }
  },
  J2 = {
    dusk: [
      [0.86, 0.7, 0.5],
      [0.66, 0.5, 0.34],
    ],
    night: [
      [0.36, 0.38, 0.45],
      [0.25, 0.26, 0.32],
    ],
  },
  fi = (e) => (ci(e) ? J2.night : J2.dusk);
function Bt(e, t, o, s, a = 24) {
  const n = e.audio,
    i = n && n[o];
  i &&
    (e.near(t, a) ? i.call(n, s) : e.near(t, a * 2) && n.withVolume && n.withVolume(0.4, () => i.call(n, s)));
}
function jn(e, t, o, s = 14) {
  e.near(t, s) ? e.fx.addShake(o) : e.near(t, s * 2) && e.fx.addShake(o * 0.3);
}
function s1(e, t, o, s = 2.4) {
  var a;
  if (os(e) && (a = e.model) != null && a.getAnchor)
    try {
      if ((e.model.getAnchor(t, o), o.y > 0.3 && Number.isFinite(o.x))) return o;
    } catch {}
  return o.set(e ? e.pos.x : 0, s * ((e == null ? void 0 : e.grown) || 1), e ? e.pos.z : 0);
}
function qd(e, t, o, s) {
  let a = 0,
    n = -1;
  e.fx.add({
    update(i) {
      ((a += i), n < 0 && t && t.dead && (n = 0), n >= 0 && (n += i));
      const l = n >= 0 ? Math.max(0, 1 - n / 0.25) : 1;
      return o(i, a, l) !== !1 && l > 0;
    },
    dispose: s,
  });
}
function Js(e, t, o, s, a, n, i = 1.6, l = 0.45, r = 2.2) {
  for (let c = 0; c < a; c++) {
    const d = Math.random() * et,
      p = Math.cos(d),
      f = Math.sin(d),
      u = n * Math.random();
    e.smoke.emit(
      o + p * u,
      a0(0.2, 0.6),
      s + f * u,
      p * a0(0.6, r),
      a0(0.5, 1.4),
      f * a0(0.6, r),
      a0(0.8, 1.3),
      i * 0.6,
      i * 1.6,
      t[0],
      t[1],
      l,
      1.6,
      -0.2,
    );
  }
}
function vs(e, t, o, s, a, n, i, l, r = 5, c = 6, d = 0.34) {
  for (let p = 0; p < l; p++) {
    const f = a0(0.4, 1) * r,
      u = a0(-0.5, 0.5);
    e.smoke.emit(
      o,
      s,
      a,
      (n - i * u) * f,
      a0(0.5, 1) * c,
      (i + n * u) * f,
      a0(0.5, 0.85),
      d,
      d * 0.6,
      t[0],
      t[1],
      0.85,
      0.6,
      16,
      1,
    );
  }
}
const j1 =
    xt +
    `
uniform float uLdr, uNight;
uniform vec3 uEl;
float fbm2(vec2 p){ return 0.62 * vnoise(p) + 0.38 * vnoise(p * 2.07 + 13.1); }

vec3 paleCol(){ return mix(vec3(1.6, 1.48, 1.28), uEl * 0.75, 0.3) * mix(1.0, 0.85, uNight); }

vec3 churnCol(){ return mix(vec3(0.16, 0.1, 0.055), vec3(0.03, 0.035, 0.05), uNight); }
vec3 ldr(vec3 c){
if (uLdr < 0.5) return c;
float m = max(max(c.r, c.g), max(c.b, 1.0));
return mix(c / m, vec3(1.0), 0.3 * (1.0 - 1.0 / m));
}
vec4 premul(vec3 glow, float a){ return vec4(ldr(glow), clamp(a, 0.0, 1.0)); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float segD(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }

float cracks(vec2 p, float d, float reach, float seed){
float ang = atan(p.y, p.x);
float warp = fbm2(p * 0.3 + seed) * 0.9;
float ray = abs(fract(ang * 1.59 + warp) - 0.5) * d * 0.63;
float rays = 1.0 - smoothstep(0.03, 0.065 + 0.01 * d + fwidth(ray), ray);
float rr = abs(fbm2(p * 0.75 + seed * 1.7) - 0.5);
float cells = (1.0 - smoothstep(0.007, 0.016 + fwidth(rr), rr)) * (1.0 - smoothstep(1.5, max(1.6, reach * 0.6), d));
return max(rays, cells * 0.7) * (1.0 - smoothstep(reach - 1.0, reach, d)) * smoothstep(0.5, 1.1, d);
}
`,
  B4 = `
varying vec2 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  D4 =
    j1 +
    `
uniform vec2 uC, uFoot; uniform float uR, uHalf, uFill, uRimK, uStamp, uYaw, uFootS, uSeed, uTime, uAlpha, uWeb, uHeat;
uniform float uRad[4];
varying vec2 vW;
void main(){
vec2 p = vW - uC; float d = length(p);
float RR = uR + uHalf;
if (d > max(RR + 0.8, uWeb + 0.5)) discard;
float e = fwidth(d) * 1.2 + 0.002;
vec3 P = paleCol(), CH = churnCol(), L = uEl * vec3(1.3, 1.15, 0.85);
vec3 g = vec3(0.0); float a = 0.0;
if (uR > 0.0){

float line = 1.0 - smoothstep(0.075, 0.075 + e, abs(d - RR + 0.075));
float back = 1.0 - smoothstep(0.17, 0.17 + e, abs(d - RR - 0.17));
float hair = 1.0 - smoothstep(0.035, 0.035 + e, abs(d - RR + 0.22));
g += P * line * uRimK;
a += (back * 0.5 + line * 0.55 + hair * 0.3) * uRimK;

float inR = 1.0 - smoothstep(RR - e, RR, d);
float ang = atan(p.y, p.x);
float rip = sin(d * 4.0 + sin(ang * 5.0 + uSeed) * 0.7 - uTime * 12.0) * (vnoise(p * 1.3 + uTime * 3.0) - 0.35);
float ripL = smoothstep(0.35, 0.6, rip) * (1.0 - smoothstep(RR - 2.5, RR - 0.3, d));
g += P * 0.05 * ripL * uFill * inR;
a += inR * uFill * (0.06 + 0.07 * ripL);
}
float rr = abs(fbm2(p * 0.9 + uSeed) - 0.5);
float crack = 1.0 - smoothstep(0.006, 0.015 + fwidth(rr), rr);


for (int i = 0; i < 4; i++){
float rad = uRad[i];
if (rad <= 0.0 || rad > uR + 3.0) continue;
float live = step(rad, uR);
float bd = abs(d - rad);
float band = (1.0 - smoothstep(uHalf - e, uHalf, bd)) * live;
float lead = (1.0 - smoothstep(0.1, 0.1 + e, abs(d - rad - uHalf + 0.1))) * live;
float trail = (1.0 - smoothstep(0.05, 0.05 + e, abs(d - rad + uHalf - 0.05))) * live;
float outer = (1.0 - smoothstep(0.12, 0.12 + e, abs(d - rad - uHalf - 0.12))) * live;
float n = vnoise(p * 2.6 + float(i) * 7.7 + uTime * 0.5);
float grains = step(0.78, vnoise(p * 9.0 + float(i) * 3.1 - uTime * 2.0)) * band;
float toward = smoothstep(-uHalf, uHalf, d - rad);
g += band * (CH * (0.55 + 0.35 * n) + L * 0.25 * crack * toward) + P * (lead * 1.0 + trail * 0.55 + grains * 0.3);
a += band * (0.6 + 0.18 * n + 0.2 * crack) + lead * 0.3 + trail * 0.2 + outer * 0.35;
float tr = min(rad, uR) - uHalf - d;
float wake = step(0.0, tr) * (1.0 - smoothstep(0.0, 2.4, tr)) * (1.0 - clamp((rad - uR) / 3.0, 0.0, 1.0));
a += wake * (0.12 + 0.3 * crack);
g += CH * wake * 0.12 + L * crack * wake * 0.12;
}

if (uStamp >= 0.0){
float k = min(1.0, uStamp * 16.0), cool = exp(-uStamp * 0.6);
vec2 f = vec2(sin(uYaw), cos(uYaw)), rt = vec2(f.y, -f.x);
vec2 pf = p - uFoot;
vec2 q = vec2(dot(pf, rt), dot(pf, f)) / uFootS;
float ball = length((q - vec2(0.0, 0.28)) / vec2(0.47, 0.56));
float heel = length((q - vec2(0.0, -0.58)) / vec2(0.36, 0.38));
float toe = length((q - vec2(0.0, 0.86)) / vec2(0.19, 0.3));
float m = smin(smin(ball, heel, 0.45), toe, 0.3);
float pe = fwidth(m) + 0.01;
float print = 1.0 - smoothstep(1.0 - pe, 1.0, m);
float lip = (1.0 - smoothstep(0.0, 0.14 + pe, abs(m - 1.1))) * (1.0 - print);
float seams = print * (1.0 - smoothstep(0.04, 0.08, abs(fract(q.y * 2.6) - 0.5))) * 0.5;
float df = length(pf);
float sc = cracks(pf, df, 5.5, uSeed * 1.3) * (1.0 - print);
g += (CH * 0.6 * print + P * 0.9 * lip + L * sc * (0.03 + 0.28 * cool) + CH * sc * 0.35) * k;
a += (print * (0.72 + seams) + lip * 0.4 + sc * 0.55) * k;
}

if (uWeb > 0.0){
float c = cracks(p, d, uWeb, uSeed);
float dark = (1.0 - smoothstep(uWeb * 0.4, uWeb, d)) * 0.3;
g += L * c * (0.03 + 0.32 * uHeat) + CH * c * 0.5;
a += c * 0.62 + dark * uHeat;
}
gl_FragColor = premul(g * uAlpha, a * uAlpha);
}`,
  U4 = `
varying vec3 vO, vN, vW, vI;
void main(){
vO = position; vI = instanceColor;
vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
vW = w.xyz;
gl_Position = projectionMatrix * viewMatrix * w;
}`,
  k4 =
    j1 +
    `
uniform vec3 uBase, uTop, uSun; uniform float uTime;
varying vec3 vO, vN, vW, vI;
void main(){
float ln = length(vN);
vec3 N = ln > 1e-5 ? vN / ln : vec3(0.0, 1.0, 0.0);
vec3 V = normalize(cameraPosition - vW);
float ndl = dot(N, uSun);
float lit = 0.38 + 0.4 * smoothstep(-0.06, 0.06, ndl) + 0.28 * smoothstep(0.5, 0.58, ndl);
float n = fbm(vO.xz * 2.4 + vO.y * 1.7 + vI.y * 9.0);
vec3 base = mix(uBase, uTop, vI.z * smoothstep(0.35, 0.75, N.y));
vec3 col = base * lit * (0.78 + 0.45 * n);
col += base * 0.5 * pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0);

float vein = 1.0 - smoothstep(0.012, 0.04, abs(fbm(vO.xy * 3.1 + vI.y * 4.0) - 0.5));
col += uEl * vec3(1.3, 1.15, 0.85) * vI.x * vein * 0.4;
gl_FragColor = vec4(ldr(col), 1.0);
}`,
  th = () => new Zt(),
  Pi = (e, t, o) => new W(e, t, o),
  O4 = {
    ground: {
      vs: B4,
      fs: D4,
      decal: 1,
      u: () => ({
        uC: th(),
        uFoot: th(),
        uR: 0,
        uHalf: 0.5,
        uFill: 0,
        uRimK: 0,
        uStamp: -1,
        uYaw: 0,
        uFootS: 1.2,
        uSeed: 0,
        uWeb: 0,
        uHeat: 0,
        uRad: [-1, -1, -1, -1],
      }),
    },
    stone: {
      vs: U4,
      fs: k4,
      opaque: 1,
      u: () => ({
        uBase: Pi(0.3, 0.27, 0.25),
        uTop: Pi(0.62, 0.5, 0.36),
        uSun: Pi(-0.45, 0.8, 0.4).normalize(),
      }),
    },
  },
  i5 = { blending: ga, blendEquation: Fa, blendSrc: qe, blendDst: Oe, blendSrcAlpha: qe, blendDstAlpha: Oe };
function ol(e, t, o = Sa) {
  const s = O4[e],
    a = {
      uLdr: { value: t && ko(t) === 'low' ? 1 : 0 },
      uNight: { value: t && ci(t) ? 1 : 0 },
      uTime: { value: t ? t.fx.time : 0 },
      uAlpha: { value: 1 },
      uEl: { value: new W(o[0], o[1], o[2]) },
    },
    n = s.u();
  for (const i in n) a[i] = { value: n[i] };
  return new U0({
    uniforms: a,
    vertexShader: s.vs,
    fragmentShader: s.fs,
    transparent: !s.opaque,
    depthWrite: !!s.opaque,
    ...(s.opaque ? {} : i5),
    ...(s.decal ? { polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
  });
}
function l5(e, t, o) {
  const s = e.uniforms,
    a = ci(t);
  return (
    o === 'slab'
      ? (s.uBase.value.set(0.2, 0.135, 0.085), s.uTop.value.set(0.5, 0.37, 0.24))
      : (s.uBase.value.set(0.22, 0.2, 0.19), s.uTop.value.set(0.42, 0.34, 0.25)),
    a && (s.uBase.value.multiply(Pi(0.5, 0.55, 0.7)), s.uTop.value.multiply(Pi(0.48, 0.52, 0.68))),
    e
  );
}
const Pd = (e, t, o) => l5(ol('stone', e, t), e, o),
  eh = new Map(),
  _d = (e, t) => {
    let o = eh.get(e);
    return (o || ((o = t()), eh.set(e, o)), o);
  },
  q4 = new Qt(new W(), 1e5),
  r5 = () => _d('plane', () => new re(1, 1).rotateX(-F1 / 2));
function c5(e, t, o, s) {
  const a = e.attributes.position,
    n = new Map();
  for (let i = 0; i < a.count; i++) {
    const l = `${a.getX(i).toFixed(3)},${a.getY(i).toFixed(3)},${a.getZ(i).toFixed(3)}`;
    let r = n.get(l);
    (r || ((r = [a0(...t), a0(...o), a0(...s)]), n.set(l, r)),
      a.setXYZ(i, a.getX(i) * r[0], a.getY(i) * r[1], a.getZ(i) * r[2]));
  }
  return (e.computeVertexNormals(), (e.boundingSphere = q4), e);
}
const G1 = (e) =>
    _d('boulder' + e, () => c5(new Dx(1, e === 'low' ? 0 : 1), [0.78, 1.12], [0.7, 0.95], [0.78, 1.12])),
  f5 = () =>
    _d('slab', () => {
      const e = new To(0.5, 0.56, 1, 5, 1),
        t = e.toNonIndexed();
      return (e.dispose(), c5(t, [0.75, 1.2], [0.85, 1.1], [0.75, 1.2]));
    });
function Id(e, t, o, s) {
  const a = new As(e, t, o);
  ((a.frustumCulled = !1), (a.renderOrder = s), a.instanceMatrix.setUsage(_0));
  const n = new Ae(0, 0, 0);
  for (let i = 0; i < o; i++) (a.setMatrixAt(i, g1), a.setColorAt(i, n));
  return (a.instanceColor.setUsage(_0), a);
}
const sl = (e, t, o, s, a) => {
    const n = e.instanceColor.array;
    ((n[t * 3] = o), (n[t * 3 + 1] = s), (n[t * 3 + 2] = a));
  },
  d5 = (e, t, o, s, a, n, i, l, r, c, d) => {
    (X2.set(i, Math.atan2(Math.cos(n), Math.sin(n)) + l, 0),
      Y2.setFromEuler(X2),
      Hn.set(o, s, a),
      Wn.set(r, c, d),
      e.setMatrixAt(t, kd.compose(Hn, Y2, Wn)));
  };
function Nd(e, t, o, s = 3) {
  const a = new Yt(r5(), ol(t, e, o));
  return ((a.frustumCulled = !1), (a.renderOrder = s), a);
}
const Fd = (e, ...t) => {
  for (const o of t) o && (e.scene.remove(o), o.material.dispose(), o.isInstancedMesh && o.dispose());
};
function P4(e) {
  var s;
  if (!os(e) || !((s = e.model) != null && s.getAnchor)) return -1;
  s1(e, 'handR', Oc, 2);
  const t = e.rotY || 0;
  return (Oc.x - e.pos.x) * Math.cos(t) - (Oc.z - e.pos.z) * Math.sin(t) >= 0 ? 1 : -1;
}
const u5 = { value: 0 },
  h5 = { value: 0 },
  p5 = { value: 0 },
  _4 = { value: new W(Sa[0], Sa[1], Sa[2]) },
  I4 = `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode > 2.5 && mode < 3.5) { float R = aB.x + 0.4; lo = vec2(-R); hi = vec2(R); }
else { float hw = aB.y * 0.5 + 0.5; lo = vec2(-hw, -0.6); hi = vec2(hw, aB.x + 0.6); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.06, p.y, 1.0);
}`,
  N4 =
    j1 +
    `
uniform float uTime;
varying vec2 vL; varying vec4 vB, vC, vD;
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }

vec2 edge(float e){ return vec2(band(e + 0.09, 0.065), band(e - 0.1, 0.11)); }
vec3 paleOf(vec3 c){ return mix(vec3(1.6, 1.48, 1.28), c * 0.75, 0.3) * mix(1.0, 0.85, uNight); }
void main(){
vec3 C = vC.rgb, P = paleOf(C), CH = churnCol(), L = C * vec3(1.3, 1.15, 0.85);
float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float s = vL.x, as = abs(s), y = vL.y;
vec3 g = vec3(0.0); float o = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5;
float eb = max(as - hw, max(-y, y - len)), fe = fwidth(eb) + 1e-3;
float inside = 1.0 - smoothstep(-fe, fe, eb);
vec2 E = edge(eb);
float off = (vnoise(vec2(y * 0.55, seed)) - 0.5) * hw * 0.8 + (vnoise(vec2(y * 2.1, seed + 5.0)) - 0.5) * 0.3;
float cr = band(s - off, 0.045 + 0.03 * u);
float rr = abs(fbm2(vL * 0.8 + seed) - 0.5);
float cells = band(rr, 0.012) * (1.0 - smoothstep(0.3, 1.1, abs(s - off)));
if (since < 0.0) {
float front = u * (len + 1.5);
float filled = inside * (1.0 - smoothstep(front - 1.5, front, y));
float crack = max(cr, cells * 0.5) * filled;
float pulse = 0.85 + 0.15 * sin(uTime * (7.0 + 12.0 * u));
float last = smoothstep(0.75, 1.0, u);
g = P * E.x * (0.6 + 0.4 * u) * pulse + L * crack * (0.05 + 0.22 * u) + CH * filled * 0.3 + P * filled * 0.04 * last;
o = E.y * 0.6 + E.x * 0.35 + inside * 0.18 + filled * (0.16 + 0.24 * u) + crack * (0.25 + 0.2 * u);
} else {

float k = exp(-since * 6.0), kk = exp(-since * 1.6);
float n = uLdr > 0.5 ? 0.5 : vnoise(vec2(y * 0.6 - since * 5.0, s * 1.4 + seed));
float tracks = band(as - hw * 0.45, 0.16) * inside;
g = P * inside * k * (0.22 + 0.25 * n) + (L * cr * 0.3 + CH * 0.3 + CH * tracks * 0.3) * inside * kk;
o = inside * (0.18 * k + 0.25 * kk) + (cr * 0.3 + tracks * 0.2) * inside * kk + E.y * 0.5 * exp(-since * 3.0);
}
} else if (mode < 1.5) {

float len = vB.x, hw = vB.y * 0.5;
float eb = max(as - hw, max(-y, y - len)), fe = fwidth(eb) + 1e-3;
float inside = 1.0 - smoothstep(-fe, fe, eb);
float dash = band(s, 0.075) * step(0.5, fract(y / 1.5)) * step(0.8, y) * step(y, len - 0.8) * inside;
float soft = inside * (1.0 - smoothstep(hw * 0.4, hw, as));
g = P * (soft * 0.08 + dash * 0.5);
o = soft * 0.04 + dash * 0.22;
} else if (mode < 2.5) {

float len = vB.x, hw = vB.y * 0.5, drag = vB.z, tip = vB.w;
float eb = max(as - hw, max(drag - y, y - len)), fe = fwidth(eb) + 1e-3;
float inside = 1.0 - smoothstep(-fe, fe, eb);
vec2 E = edge(eb);
float cp = fract((y - as * 0.85) / 1.7 + uTime * 1.4);
float chev = band(cp - 0.5, 0.06) * (1.0 - smoothstep(hw - 0.55, hw - 0.35, as)) * inside * smoothstep(drag + 0.3, drag + 1.0, y);
if (since < 0.0) {
float pulse = 0.85 + 0.15 * sin(uTime * (8.0 + 14.0 * u));
float shadow = (1.0 - smoothstep(0.12, 0.3, as)) * (1.0 - smoothstep(tip - 0.6, tip, y)) * step(0.01, tip) * inside;
g = P * E.x * (0.6 + 0.4 * u) * pulse + L * chev * (0.12 + 0.22 * u) + CH * inside * 0.28;
o = E.y * 0.6 + E.x * 0.35 + inside * (0.14 + 0.16 * u) + chev * 0.2 + shadow * 0.3;
} else {

float k = exp(-since * 7.0), kk = exp(-since * 2.0);
float print = (1.0 - smoothstep(0.18, 0.28, as)) * inside;
g = P * inside * k * 0.3 + CH * print * 0.4 * kk + P * band(as - 0.3, 0.04) * inside * 0.4 * kk;
o = inside * (0.16 * k + 0.1 * kk) + print * 0.3 * kk + E.y * 0.45 * exp(-since * 4.0);
}
} else if (mode < 3.5) {

float r = vB.x, d = length(vL), ang = atan(vL.y, vL.x);
float n = uLdr > 0.5 ? 0.5 : vnoise(vL * 1.3 + seed);
if (since < 0.0) {
float rr = r * (0.3 + 0.7 * u);
float ray = abs(fract(ang * 1.1 + n * 0.6) - 0.5) * d;
float rays = (1.0 - smoothstep(0.025, 0.06 + fwidth(ray), ray)) * (1.0 - smoothstep(rr * 0.8, rr, d)) * step(0.12, d);
float mound = 1.0 - smoothstep(rr * 0.45, rr * 0.85, d);
float lip = band(d - rr * 0.8, 0.07) * step(0.2, u);
g = L * rays * (0.03 + 0.15 * u) + P * lip * 0.14 * u + CH * mound * 0.25 * u;
o = rays * (0.3 + 0.2 * u) + mound * 0.3 * u + lip * 0.12 * u;
} else {
float k = 1.0 - smoothstep(0.6, 1.4, since);
float pit = 1.0 - smoothstep(r * 0.45, r * 0.7, d + (n - 0.5) * 0.3);
float lip = band(d - r * 0.8 + (n - 0.5) * 0.25, 0.12);
g = (CH * pit * 0.5 + P * lip * 0.1 + L * pit * 0.08 * exp(-since * 3.0)) * k;
o = (pit * 0.55 + lip * 0.18) * k;
}
} else {

float len = vB.x, hw = vB.y * 0.5;
float inA = smoothstep(0.0, 0.4, y) * (1.0 - smoothstep(len - 0.2, len + 0.2, y));
float groove = (1.0 - smoothstep(hw * 0.5, hw, as)) * inA;
float lips = band(as - hw * 1.05, 0.08) * inA;
g = CH * groove * 0.45 + P * lips * 0.35;
o = groove * 0.45 + lips * 0.25;
}
gl_FragColor = premul(g * alpha, o * alpha);
}`,
  F4 = `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (aC.w > 0.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else { side = cross(axis, normalize(cameraPosition - P)); side = length(side) > 1e-4 ? normalize(side) : camR; }
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
  g4 =
    j1 +
    `
uniform float uTime;
varying vec2 vUv; varying vec4 vC, vE;
const vec3 BLUE = vec3(0.09, 0.14, 0.42), GOLD = vec3(1.3, 0.92, 0.36);
void main(){
float alpha = vE.x;
if (vC.w < 0.5) {

float x = vUv.x * 2.0 - 1.0, s = vE.y + vUv.y * vE.z, fx = fwidth(x) + 1e-3;
float face = abs(sin(s * 6.5 + vE.w + uTime * 2.5));
float tw = 0.4 + 0.6 * face;
float fr = smoothstep(0.955, 0.975, s);
float strand = step(0.4, fract((x + 1.0) * 3.5));
float body = (1.0 - smoothstep(tw - fx, tw + fx, abs(x))) * mix(1.0, strand * (1.0 - smoothstep(0.993, 1.0, s)), fr);
float gold = smoothstep(tw - 0.34, tw - 0.24, abs(x)) * (1.0 - fr);
float rim = smoothstep(tw - 0.1, tw, abs(x));
float sheen = 0.75 + 0.25 * sin(s * 40.0 - uTime * 7.0);
vec3 col = mix(BLUE * (0.55 + 0.75 * face) * sheen, GOLD * (0.6 + 0.5 * face), max(gold, fr * 0.8)) * (1.0 - 0.45 * rim) * mix(1.0, 0.6, uNight);
gl_FragColor = vec4(ldr(col) * body, body) * alpha;
} else {
float d = length(vUv - 0.5) * 2.0;
gl_FragColor = vec4(ldr(vC.rgb * pow(max(1.0 - d, 0.0), 2.2)), 0.0) * alpha;
}
}`;
function H4() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
const oh = (e, t) =>
  new U0({
    uniforms: { uTime: u5, uLdr: h5, uNight: p5, uEl: _4 },
    vertexShader: e,
    fragmentShader: t,
    transparent: !0,
    depthWrite: !1,
    side: bt,
    ...i5,
  });
let sh = class {
  constructor(t, o, s, a) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = H4()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const x5 = 32,
  M0 = { g: null, a: null, rocks: null, rockT: '', nr: 0, jobs: [], driver: null };
function K1(e) {
  if (!M0.g) {
    ((M0.g = new sh(oh(I4, N4), 64, 4, ['aA', 'aB', 'aC', 'aD'])),
      (M0.g.mesh.material.polygonOffset = !0),
      (M0.g.mesh.material.polygonOffsetFactor = -2),
      (M0.g.mesh.material.polygonOffsetUnits = -2),
      (M0.a = new sh(oh(F4, g4), 64, 12, ['aP', 'aD', 'aC', 'aE'])),
      (M0.rockT = ko(e)));
    const t = new As(G1(M0.rockT), ol('stone', e, Sa), x5);
    (t.instanceMatrix.setUsage(_0),
      t.setColorAt(0, new Ae(0, 0, 0)),
      t.instanceColor.setUsage(_0),
      (t.frustumCulled = !1),
      (t.renderOrder = 6),
      (t.count = 0),
      (t.visible = !1),
      (M0.rocks = t));
  }
  (M0.g.attach(e.scene), M0.a.attach(e.scene), M0.rocks.parent !== e.scene && e.scene.add(M0.rocks));
}
function W4(e, t) {
  (K1(e),
    M0.jobs.push(t),
    (!M0.driver || !e.fx.effects.includes(M0.driver)) && (M0.driver = e.fx.add({ update: (o) => j4(e, o) })));
}
function j4(e, t) {
  ((u5.value = e.fx.time),
    (h5.value = ko(e) === 'low' ? 1 : 0),
    (p5.value = ci(e) ? 1 : 0),
    M0.g.begin(),
    M0.a.begin(),
    (M0.nr = 0));
  for (let s = M0.jobs.length - 1; s >= 0; s--) {
    let a = !1;
    try {
      a = M0.jobs[s](t);
    } catch (n) {
      console.error('[kingfx] sandChampion', n);
    }
    a || M0.jobs.splice(s, 1);
  }
  (M0.g.end(), M0.a.end());
  const o = M0.rocks;
  return (
    (o.count = M0.nr),
    (o.visible = M0.nr > 0),
    M0.nr && ((o.instanceMatrix.needsUpdate = !0), (o.instanceColor.needsUpdate = !0)),
    M0.jobs.length ? !0 : ((M0.driver = null), !1)
  );
}
function m5(e, t, o, s) {
  let a = 0,
    n = -1;
  W4(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function _i(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = M0.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function gd(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = M0.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const G4 = (e, t, o, s, a, n) => gd(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, 0);
function K4(e, t, o, s, a, n, i) {
  const l = M0.rocks,
    r = M0.nr;
  r >= x5 ||
    (M0.nr++,
    Hn.set(e, t, o),
    Wn.setScalar(a),
    l.setMatrixAt(r, kd.compose(Hn, s, Wn)),
    sl(l, r, n, i * 9, 0.6));
}
function V4(e) {
  const t = ko(e);
  M0.rockT !== t && ((M0.rockT = t), (M0.rocks.geometry = G1(t)));
  const o = M0.rocks.material.uniforms;
  ((o.uLdr.value = t === 'low' ? 1 : 0), (o.uNight.value = ci(e) ? 1 : 0), l5(M0.rocks.material, e, 'rock'));
}
const fs = { wid: 0.72, rel: 0.3, apex: 1.1, reel: 0.38 },
  v5 = [0, 0, 0],
  qt = new W(),
  eo = new W(),
  Y4 = new W();
function Q4(e, t, o, s, a, n, i, l) {
  if (n <= 0.003) return;
  let r = -(o.z - e.z),
    c = o.x - e.x;
  const d = Math.hypot(r, c) || 1;
  ((r /= d), (c /= d));
  let p = e.x,
    f = e.y,
    u = e.z;
  for (let h = 1; h <= l; h++) {
    const x = h / l,
      m = (1 - x) * (1 - x),
      v = 2 * x * (1 - x),
      y = x * x,
      B = s * Math.sin(x * 8 - a) * x,
      L = m * e.x + v * t.x + y * o.x + r * B,
      b = Math.max(0.1, m * e.y + v * t.y + y * o.y + B * 0.4),
      A = m * e.z + v * t.z + y * o.z + c * B,
      w = L - p,
      C = b - f,
      M = A - u,
      R = Math.hypot(w, C, M);
    (R > 0.001 &&
      gd(
        0,
        p - (w / R) * 0.05,
        f - (C / R) * 0.05,
        u - (M / R) * 0.05,
        w / R,
        C / R,
        M / R,
        R + 0.1,
        fs.wid,
        v5,
        n,
        (h - 1) / l,
        1 / l,
        i,
      ),
      (p = L),
      (f = b),
      (u = A));
  }
}
function Z4(e, t, o, s, a) {
  for (let l = 0; l < 2; l++) {
    const r = 0.85 + l * 0.3,
      c = l ? 0.12 : -0.1;
    for (let d = 0; d < 6; d++) {
      const p = (d / 6) * et + l + Math.sin(a * 9) * 0.05,
        f = ((d + 1) / 6) * et + l,
        u = e + Math.cos(p) * 0.5,
        h = t + Math.sin(p) * 0.5,
        x = e + Math.cos(f) * 0.5,
        m = t + Math.sin(f) * 0.5,
        v = r + Math.cos(p) * c,
        y = r + Math.cos(f) * c,
        B = x - u,
        L = y - v,
        b = m - h,
        A = Math.hypot(B, L, b);
      gd(0, u, v, h, B / A, L / A, b / A, A + 0.06, fs.wid * 0.8, v5, o, 0.3 + (0.1 * d) / 6, 0.1 / 6, s + l);
    }
  }
}
function X4(e, t, o) {
  var F, O;
  const s = e.fx,
    a = ko(e),
    n = a === 'low',
    i = Od(t.el),
    l = H1(i),
    r = W1(i),
    c = fi(e),
    d = Math.hypot(t.dx, t.dz) || 1,
    p = t.dx / d,
    f = t.dz / d,
    u = t.len,
    h = t.t,
    x = { x: t.x, y: 0, z: t.z },
    m = t.x + p * u,
    v = t.z + f * u,
    y = t.x + p * t.drag,
    B = t.z + f * t.drag,
    L = Math.min(fs.rel, h * 0.4),
    b = a0(0, 40),
    A = Kt(a, 16, 12, 8),
    w = e.player,
    C = ci(e) ? [0.7, 0.75, 0.85] : [1.4, 1.25, 1];
  (K1(e),
    os(o) && ((O = (F = o.model) == null ? void 0 : F.play) == null || O.call(F, 'attack', h + 0.15)),
    Bt(e, x, 'whoosh', 0.45, 24),
    qt.set(t.x, 2.2, t.z));
  const M = new W(),
    R = new W(),
    $ = new W();
  let U = !1,
    z = 0,
    T = 0,
    D = 0,
    P = !1,
    E = -1,
    k = 0,
    S = 0,
    q = !1;
  m5(e, o, h + t.hold + 2.4, (_, N, I, g) => {
    const H = _ - h,
      j = Math.min(1, _ / h);
    os(o) && s1(o, 'handR', qt, 2.2);
    let G = 0,
      V = 0,
      X = J0(0, 0.12, _) * N;
    if (_ < L) {
      const o0 = J0(0, L, _) * 1.9,
        s0 = 1.7;
      (R.set(qt.x - p * Math.sin(o0) * s0, qt.y - Math.cos(o0) * s0, qt.z - f * Math.sin(o0) * s0),
        eo.set((qt.x + R.x) / 2 + p * 0.4, (qt.y + R.y) / 2 - 0.5, (qt.z + R.z) / 2 + f * 0.4),
        M.copy(R),
        (V = 0.25));
    } else if (H < 0) {
      q || ((q = !0), Bt(e, x, 'whoosh', 0.8, 26));
      const o0 = (_ - L) / (h - L),
        s0 = 1 - Math.pow(1 - o0, 1.5);
      R.set(
        M.x + (m - M.x) * s0,
        M.y * (1 - o0) + 0.12 * o0 + fs.apex * 4 * o0 * (1 - o0),
        M.z + (v - M.z) * s0,
      );
      const d0 = J0(0.55, 1, o0),
        i0 = t.drag + (u - t.drag) * 0.2;
      (eo.set((qt.x + R.x) / 2, Math.max(0.1, (qt.y + R.y) / 2 - 0.3), (qt.z + R.z) / 2),
        (eo.x += (t.x + p * i0 - eo.x) * d0),
        (eo.y += (0.1 - eo.y) * d0),
        (eo.z += (t.z + f * i0 - eo.z) * d0),
        (V = 0.45 * (1 - o0)),
        (G = (R.x - t.x) * p + (R.z - t.z) * f));
    } else {
      if (
        (!U &&
          H < 0.2 &&
          w.leap &&
          Math.hypot(w.leap.x1 - y, w.leap.z1 - B) < 1.6 &&
          ((U = !0),
          (z = _),
          (T = w.leap.x0),
          (D = w.leap.z0),
          g ||
            (Bt(e, w.pos, 'strongHit', 0.8, 20),
            Bt(e, x, 'bearRoar', 0.45, 26),
            s.burst(
              { x: w.pos.x, y: 0, z: w.pos.z },
              { n: Kt(a, 12, 8, 5), speed: 5, up: 3, life: 0.4, size: 0.2, c0: l, c1: r, y: 0.9, grav: 10 },
            ))),
        U && _ < z + 0.3 + t.hold && !w.dead && (_ - z < 0.35 || Math.hypot(w.pos.x - y, w.pos.z - B) < 1.5))
      ) {
        (R.set(w.pos.x, 0.95, w.pos.z),
          eo.set((qt.x + R.x) / 2, (qt.y + R.y) / 2 + Math.sin(_ * 40) * 0.03, (qt.z + R.z) / 2),
          Z4(w.pos.x, w.pos.z, X, b, _));
        const s0 = _ - z;
        if ((s0 < 0.12 && G4(w.pos.x, 1, w.pos.z, 2.2, C, (1 - s0 / 0.12) * 0.6 * N), s0 < 0.3 && !g))
          for (S += I * (n ? 30 : 70); S >= 1;)
            ((S -= 1),
              vs(s, c, w.pos.x, 0.1, w.pos.z, -p + a0(-0.6, 0.6), -f + a0(-0.6, 0.6), 1, 3, 3.5, 0.34));
      } else {
        E < 0 && ((E = _), U ? $.copy(R) : $.set(m, 0.12, v));
        const s0 = U ? 0 : 0.15,
          d0 = J0(s0, s0 + fs.reel, _ - E);
        R.set($.x + (qt.x - $.x) * d0, Math.max(0.12, $.y + (qt.y - $.y) * d0 * d0), $.z + (qt.z - $.z) * d0);
        const i0 = t.drag + (u - t.drag) * 0.2;
        (eo.set(t.x + p * i0, 0.1, t.z + f * i0),
          eo.lerp(Y4.set((qt.x + R.x) / 2, (qt.y + R.y) / 2, (qt.z + R.z) / 2), d0),
          (X *= 1 - J0(s0 + fs.reel * 0.6, s0 + fs.reel, _ - E)),
          _ - E > s0 + fs.reel + 0.05 && (X = 0));
      }
      if (!P && ((P = !0), !g)) {
        const s0 = Kt(a, 14, 9, 5);
        for (let d0 = 0; d0 < s0; d0++) {
          const i0 = t.drag + ((u - t.drag) * (d0 + Math.random())) / s0,
            v0 = t.x + p * i0,
            x0 = t.z + f * i0;
          for (const k0 of [-1, 1])
            vs(s, c, v0, 0.1, x0, -f * k0 + p * 0.2, p * k0 + f * 0.2, 1, 3.5, 4.5, 0.36);
        }
        (n || Js(s, c, m, v, 4, 0.8, 1.6, 0.4, 2),
          jn(e, { x: t.x + p * u * 0.5, y: 0, z: t.z + f * u * 0.5 }, 0.3, 12),
          Bt(e, x, 'strongHit', 0.5, 24),
          Bt(e, x, 'whoosh', 0.5, 24));
      }
    }
    X > 0.003 && Q4(qt, eo, R, V, _ * 18, X, b, A);
    const Q = Math.min(1, _ / 0.1) * (1 - J0(0.25, 0.7, H)) * N;
    if ((_i(2, t.x, t.z, p, f, u, t.w, t.drag, G, i, j, H, Q, b), U)) {
      const o0 = Math.hypot(y - T, B - D);
      o0 > 0.5 &&
        _i(
          4,
          T,
          D,
          (y - T) / o0,
          (B - D) / o0,
          o0,
          1,
          0,
          0,
          i,
          1,
          _ - z,
          (1 - J0(0.6, 1.6, _ - z - 0.3)) * N,
          b,
        );
    }
    if (!g && H < 0)
      for (k += I * (n ? 8 : 20) * (0.4 + j); k >= 1;) {
        k -= 1;
        const o0 = a0(t.drag + 0.5, u),
          s0 = a0(-0.4, 0.4) * t.w;
        s.smoke.emit(
          t.x + p * o0 - f * s0,
          0.1,
          t.z + f * o0 + p * s0,
          -p * a0(1.5, 3),
          a0(0.8, 1.6),
          -f * a0(1.5, 3),
          0.45,
          0.24,
          0.14,
          c[0],
          c[1],
          0.85,
          0,
          8,
          1,
        );
      }
    return !(H > 0 && E >= 0 && _ - E > fs.reel + 0.3 && (!U || _ - z > 2));
  });
}
const Ie = { pop: 0.07, dist: 3, run: 0.62, crumble: 0.3 },
  J4 = new W(),
  ah = new _t();
function tw(e, t, o) {
  var D, P;
  const s = e.fx,
    a = ko(e),
    n = a === 'low',
    i = Od(t.el),
    l = fi(e),
    r = { x: t.x, y: 0, z: t.z },
    c = t.n,
    d = t.len,
    p = t.w,
    f = t.sp || t.w,
    u = t.gap || 0,
    h = t.skip || [],
    x = Math.hypot(t.dx, t.dz) || 1,
    m = t.dx / x,
    v = t.dz / x,
    y = -v,
    B = m,
    L = t.x - m * t.back,
    b = t.z - v * t.back;
  (K1(e), V4(e));
  const A = [];
  let w = 1 / 0,
    C = 0;
  for (let E = 0; E < c; E++) {
    const k = (E - (c - 1) / 2) * f,
      S = t.t + (t.flip ? c - 1 - E : E) * u,
      q = h.includes(E);
    (A.push({ x: L + y * k, z: b + B * k, at: S, safe: q, seed: a0(0, 40), hit: !1 }),
      q || ((w = Math.min(w, S)), (C = Math.max(C, S))));
  }
  Number.isFinite(w) || (w = C = t.t);
  const M = Kt(a, 6, 5, 4),
    R = t.back + 1.6,
    $ = d - Ie.dist - 0.6,
    U = [];
  for (const E of A)
    if (!E.safe)
      for (let k = 0; k < M; k++) {
        const S = a0(0.82, 1);
        U.push({
          ln: E,
          r: S,
          al: R + (($ - R) * (k + a0(0.25, 0.75))) / M,
          side: a0(-0.5, 0.5) * Math.max(0, p / 2 - S),
          q0: new _t().setFromEuler(new hl(a0(0, et), a0(0, et), a0(0, et))),
          seed: Math.random(),
          dist: Ie.dist * a0(0.85, 1.1),
          broke: !1,
          out: !1,
        });
      }
  (os(o) && ((P = (D = o.model) == null ? void 0 : D.play) == null || P.call(D, 'castUp', w)),
    Bt(e, r, 'bearRoar', 0.5, 30),
    Bt(e, r, 'quake', 0.35, 26));
  let z = 0,
    T = !1;
  m5(e, o, C + Ie.run + Ie.crumble + 1, (E, k, S, q) => {
    var F, O;
    for (const _ of A) {
      const N = E - _.at,
        I = Math.min(1, E / _.at);
      if (
        (_.safe
          ? _i(
              1,
              _.x,
              _.z,
              m,
              v,
              d,
              p,
              0,
              0,
              i,
              I,
              -1,
              Math.min(1, E / 0.15) * (1 - J0(0, 0.45, E - C)) * k,
              _.seed,
            )
          : _i(
              0,
              _.x,
              _.z,
              m,
              v,
              d,
              p,
              0,
              0,
              i,
              I,
              N,
              Math.min(1, E / 0.1) * (1 - J0(0.5, 1.3, N)) * k,
              _.seed,
            ),
        !_.safe && !_.hit && N >= 0 && ((_.hit = !0), !q))
      ) {
        const g = { x: _.x + m * d * 0.5, y: 0, z: _.z + v * d * 0.5 };
        (jn(e, g, 0.35, 14),
          Bt(e, g, 'boom', 0.6, 26),
          T ||
            ((T = !0),
            Bt(e, g, 'quake', 0.6, 28),
            os(o) && ((O = (F = o.model) == null ? void 0 : F.play) == null || O.call(F, 'attack', 0.45))));
      }
    }
    for (const _ of U) {
      const N = _.ln,
        I = E - N.at,
        g = J0(N.at * 0.25, N.at - 0.04, E),
        H = N.x + m * _.al + y * _.side,
        j = N.z + v * _.al + B * _.side,
        G = (I < 0 ? J0(0, 0.12, g) : 1 - J0(1, 1.5, I)) * k;
      if ((_i(3, H, j, m, v, _.r * 1.3, 0, 0, 0, i, g, I, G, _.seed * 40), k <= 0)) continue;
      let V,
        X = 0,
        Q = _.r,
        e0 = 0.1 * g;
      if (I < 0) {
        if (g <= 0.01) continue;
        V = -_.r * 1.02 + g * 0.62 * _.r + Math.sin(E * 38 + _.seed * 9) * 0.04 * g;
      } else {
        if (I > Ie.run + Ie.crumble) continue;
        const o0 = J0(0, Ie.pop, I),
          s0 = J0(Ie.run, Ie.run + Ie.crumble, I);
        ((X = _.dist * Math.min(1, (1 - Math.exp(-I * 4.5)) / (1 - Math.exp(-4.5 * Ie.run)))),
          (V = -0.4 * _.r + 1.4 * _.r * o0 + 0.5 * _.r * Math.sin(Ud(I / 0.3) * F1) - 1.1 * _.r * s0),
          (Q = _.r * (1 - 0.35 * s0)),
          (e0 = 0.5 * Math.exp(-I * 4)),
          !_.out &&
            !q &&
            ((_.out = !0),
            vs(s, l, H, 0.1, j, m, v, Kt(a, 6, 4, 2), 4, 6, 0.4),
            n || Js(s, l, H, j, 2, 0.6, 1.8, 0.4, 2),
            a === 'high' && s.rocks({ x: H, y: 0, z: j }, { n: 3, speed: 5, up: 6, scale: 0.32, r: 0.5 })),
          I < Ie.run &&
            !q &&
            Math.random() < S * (n ? 6 : 14) &&
            s.smoke.emit(
              H + m * (X - _.r * 0.6),
              0.25,
              j + v * (X - _.r * 0.6),
              -m * a0(0.3, 1),
              a0(0.4, 1),
              -v * a0(0.3, 1),
              a0(0.6, 0.9),
              0.9,
              2.2,
              l[0],
              l[1],
              0.35,
              1.5,
              -0.2,
            ),
          !_.broke &&
            I >= Ie.run &&
            !q &&
            ((_.broke = !0),
            Js(s, l, H + m * X, j + v * X, Kt(a, 4, 3, 2), 0.6, 1.8, 0.4, 1.6),
            a === 'high' &&
              s.rocks({ x: H + m * X, y: 0, z: j + v * X }, { n: 4, speed: 3, up: 4, scale: 0.36, r: 0.5 })));
      }
      (ah.setFromAxisAngle(J4.set(v, 0, -m), X / _.r).multiply(_.q0),
        K4(H + m * X, V, j + v * X, ah, Q, e0, _.seed));
    }
    if (!q && E < C)
      for (z += S * (n ? 10 : 26); z >= 1;) {
        z -= 1;
        const _ = A[(Math.random() * c) | 0];
        if (_.safe || E > _.at) continue;
        const N = a0(0.5, d * Math.min(1, E / _.at + 0.1)),
          I = a0(-0.45, 0.45) * p;
        s.smoke.emit(
          _.x + m * N + y * I,
          0.08,
          _.z + v * N + B * I,
          0,
          a0(1.5, 3),
          0,
          0.42,
          0.26,
          0.16,
          l[0],
          l[1],
          0.85,
          0,
          12,
          1,
        );
      }
    return !0;
  });
}
function ew(e, t, o) {
  var E, k;
  const s = e.fx,
    a = ko(e),
    n = Od(t.el),
    i = H1(n),
    l = W1(n),
    r = fi(e),
    c = Math.min(4, t.n),
    d = t.band / 2,
    p = t.r,
    f = { x: t.x, y: 0, z: t.z },
    u = (o == null ? void 0 : o.grown) || 1,
    h = t.t + (c - 1) * t.gap + p / t.speed + 1.6,
    x = Nd(e, 'ground', n);
  (x.scale.set(2 * (p + d + 1), 1, 2 * (p + d + 1)), x.position.set(t.x, 0.045, t.z));
  const m = x.material.uniforms;
  (m.uC.value.set(t.x, t.z), (m.uR.value = p), (m.uHalf.value = d), (m.uSeed.value = a0(0, 40)));
  const v = (os(o) && o.rotY) || 0,
    y = P4(o),
    B = Math.cos(v),
    L = Math.sin(v),
    b = 1.3 * u * y,
    A = 0.2 * u,
    w = t.x + B * b + L * A,
    C = t.z - L * b + B * A;
  ((m.uYaw.value = v), (m.uFootS.value = 1.25 * u), m.uFoot.value.set(w - t.x, C - t.z));
  const M = Kt(a, 34, 24, 14),
    R = c * M,
    $ = Id(f5(), Pd(e, n, 'slab'), R, 6),
    U = [];
  for (let S = 0; S < c; S++) {
    const q = a0(0, et);
    for (let F = 0; F < M; F++)
      (U.push({
        a: q + ((F + a0(-0.35, 0.35)) * et) / M,
        off: a0(-0.25, 0.25) * d,
        w: a0(0.9, 1.35),
        l: a0(0.75, 1.15),
        h: a0(0.18, 0.28),
        tilt: a0(0.45, 0.9),
        roll: a0(-0.3, 0.3),
        ph: a0(0, et),
      }),
        sl($, S * M + F, 0, a0(0, 9), 1));
  }
  (($.visible = !1),
    e.scene.add(x, $),
    !t.again &&
      os(o) &&
      ((k = (E = o.model) == null ? void 0 : E.play) == null || k.call(E, 'cast', t.t / 0.53)));
  const z = [],
    T = [];
  let D = !1,
    P = !1;
  qd(
    e,
    o,
    (S, q, F) => {
      const O = s.time;
      m.uTime.value = O;
      const _ = Ud(q / t.t);
      if (
        ((m.uFill.value = q < t.t ? _ : Math.max(0, 1 - (q - t.t) / 0.6)),
        (m.uRimK.value =
          (q < t.t ? 0.5 + 0.5 * _ * (0.8 + 0.2 * Math.sin(O * 14)) : 1) * (1 - J0(h - 1.6, h - 0.7, q))),
        q < t.t &&
          F > 0 &&
          (!P && q > t.t * 0.35 && ((P = !0), Bt(e, f, 'whoosh', 0.35, 20)),
          Math.random() < S * 14 &&
            s.smoke.emit(
              w + a0(-0.3, 0.3),
              a0(0.9, 1.6) * u,
              C + a0(-0.3, 0.3),
              0,
              -0.5,
              0,
              0.5,
              0.22,
              0.12,
              r[0],
              r[1],
              0.8,
              0,
              9,
              1,
            ),
          Math.random() < S * 22 * _))
      ) {
        const I = Math.random() * et,
          g = a0(1.5, p);
        s.smoke.emit(
          t.x + Math.cos(I) * g,
          0.08,
          t.z + Math.sin(I) * g,
          0,
          a0(1.5, 3),
          0,
          0.42,
          0.26,
          0.16,
          r[0],
          r[1],
          0.85,
          0,
          12,
          1,
        );
      }
      if (!D && q >= t.t && F >= 1) {
        D = !0;
        const I = { x: w, y: 0, z: C };
        (jn(e, f, t.again ? 0.3 : 0.7, 16),
          Bt(e, f, 'quake', t.again ? 0.5 : 1, 28),
          Bt(e, f, 'boom', 0.85, 26));
        for (let g = 0; g < Kt(a, 26, 18, 10); g++) {
          const H = (g / 26) * et + a0(-0.1, 0.1);
          vs(
            s,
            r,
            w + Math.cos(H) * 0.9 * u,
            0.2,
            C + Math.sin(H) * 0.9 * u,
            Math.cos(H),
            Math.sin(H),
            1,
            6,
            7,
            0.4,
          );
        }
        (Js(s, r, w, C, Kt(a, 18, 12, 7), 1.4, 2.4, 0.5, 3),
          s.ring(I, { r0: 0.8, r1: 4.5, dur: 0.35, color: [1.6, 1.4, 1.1], width: 0.2 }),
          a === 'high' && s.rocks(I, { n: 10, speed: 6, up: 9, scale: 0.4, r: 1 }));
        for (let g = 0; g < 8; g++) {
          const H = Math.random() * et;
          s.sparks.emit(
            w,
            0.2,
            C,
            Math.cos(H) * a0(2, 5),
            a0(1, 3),
            Math.sin(H) * a0(2, 5),
            0.35,
            0.16,
            0.04,
            i,
            l,
            1,
            1,
            10,
            1,
          );
        }
      }
      m.uStamp.value = D ? q - t.t : -1;
      let N = !1;
      for (let I = 0; I < c; I++) {
        const g = (q - t.t - I * t.gap) * t.speed;
        if (((m.uRad.value[I] = g), g > 0 && !z[I] && F >= 1 && ((z[I] = !0), I > 0))) {
          (Bt(e, f, 'boom', 0.6 - I * 0.1, 24),
            Bt(e, f, 'quake', 0.4, 24),
            jn(e, f, 0.3, 12),
            Js(s, r, w, C, Kt(a, 9, 6, 4), 1.2, 2, 0.4, 2.5));
          for (let G = 0; G < Kt(a, 12, 8, 5); G++) {
            const V = Math.random() * et;
            vs(s, r, w, 0.2, C, Math.cos(V), Math.sin(V), 1, 4, 6, 0.36);
          }
        }
        const j = g > 0 && g <= p && F > 0 ? J0(0.2, 1.6, g) * (1 - J0(p - 1.2, p, g)) : 0;
        for (let G = 0; G < M; G++) {
          const V = U[I * M + G],
            X = I * M + G;
          if (j <= 0.01) {
            $.setMatrixAt(X, g1);
            continue;
          }
          const Q = g + V.off,
            e0 = Math.cos(V.a),
            o0 = Math.sin(V.a),
            s0 = 0.75 + 0.25 * Math.sin(O * 11 + V.ph);
          d5(
            $,
            X,
            t.x + e0 * Q,
            0.06 + 0.32 * j * s0,
            t.z + o0 * Q,
            V.a,
            V.tilt * j * s0,
            V.roll,
            V.w,
            V.h,
            V.l,
          );
        }
        if (j > 0.05) {
          N = !0;
          let G = (S * g * 3.2 + Math.random()) * s.budget;
          for (; G-- >= 1;) {
            const V = Math.random() * et,
              X = Math.cos(V),
              Q = Math.sin(V),
              e0 = g + a0(-0.3, d);
            vs(s, r, t.x + X * e0, 0.15, t.z + Q * e0, X, Q, 1, 3.5, 6.5, 0.38);
          }
          for (G = (S * g * 2.2 + Math.random()) * s.budget; G-- >= 1;) {
            const V = Math.random() * et,
              X = Math.cos(V),
              Q = Math.sin(V),
              e0 = g - a0(0, d + 0.6);
            s.smoke.emit(
              t.x + X * e0,
              a0(0.3, 1),
              t.z + Q * e0,
              X * a0(0.5, 1.8),
              a0(0.6, 1.4),
              Q * a0(0.5, 1.8),
              a0(0.7, 1.1),
              1,
              2.4,
              r[0],
              r[1],
              0.35,
              1.4,
              -0.3,
            );
          }
          if (Math.random() < S * 8 && a !== 'low') {
            const V = Math.random() * et;
            s.sparks.emit(
              t.x + Math.cos(V) * g,
              0.15,
              t.z + Math.sin(V) * g,
              Math.cos(V) * 3,
              a0(1, 3),
              Math.sin(V) * 3,
              0.3,
              0.14,
              0.03,
              i,
              l,
              1,
              0.8,
              12,
              1,
            );
          }
        }
        if (g > p && !T[I] && ((T[I] = !0), F > 0))
          for (let G = 0; G < Kt(a, 24, 15, 9); G++) {
            const V = Math.random() * et,
              X = Math.cos(V),
              Q = Math.sin(V);
            s.smoke.emit(
              t.x + X * p,
              a0(0.2, 0.8),
              t.z + Q * p,
              X * a0(1, 3),
              a0(0.6, 1.6),
              Q * a0(1, 3),
              a0(0.8, 1.2),
              1,
              2.4,
              r[0],
              r[1],
              0.32,
              1.5,
              -0.2,
            );
          }
      }
      return (($.visible = N), ($.instanceMatrix.needsUpdate = !0), (m.uAlpha.value = F), q < h);
    },
    () => Fd(e, x, $),
  );
}
function ow(e, t, { n: o, r: s, size: a, life: n, delay: i, EL: l }) {
  const r = e.fx,
    c = ko(e),
    d = Id(G1(c), Pd(e, l, 'rock'), o, 6),
    p = t.pos.x,
    f = t.pos.z,
    u = a0(0, et),
    h = [];
  for (let x = 0; x < o; x++) {
    const m = u + (x / o) * et + a0(-0.15, 0.15),
      v = s * a0(0.9, 1.1);
    h.push({
      x: p + Math.cos(m) * v,
      z: f + Math.sin(m) * v,
      a: m,
      s: a * a0(0.8, 1.2),
      born: i + (x % 3) * 0.05,
      q: new _t().setFromEuler(new hl(a0(-0.4, 0.4), a0(0, et), a0(-0.4, 0.4))),
    });
  }
  return (
    e.scene.add(d),
    {
      mesh: d,
      B: h,
      update(x, m) {
        d.material.uniforms.uTime.value = r.time;
        let v = !1;
        for (let y = 0; y < o; y++) {
          const B = h[y],
            L = x - B.born;
          if (L < 0 || L > n) {
            d.setMatrixAt(y, g1);
            continue;
          }
          v = !0;
          const b = J0(0, 0.16, L),
            A = J0(0.16, 0.45, L),
            w = J0(n - 0.6, n, L),
            C = B.s * (-1 + 1.9 * b - 0.35 * A - 1.45 * w);
          (Hn.set(B.x, C, B.z),
            Wn.setScalar(B.s * (1 - 0.3 * w)),
            d.setMatrixAt(y, kd.compose(Hn, B.q, Wn)),
            sl(d, y, 0.1 + 0.8 * Math.exp(-L * 3), y * 0.7, 0.5));
        }
        ((d.instanceMatrix.needsUpdate = !0), (d.instanceColor.needsUpdate = !0), (d.visible = v && m > 0));
      },
    }
  );
}
function sw(e, t, o) {
  var m, v;
  if (!os(o)) return;
  const s = e.fx,
    a = ko(e),
    n = n5(o),
    i = H1(n),
    l = W1(n),
    r = fi(e),
    c = { x: o.pos.x, y: 0, z: o.pos.z },
    d = o.grown || 1,
    p = 1.05,
    f = p * 0.8;
  ((v = (m = o.model) == null ? void 0 : m.play) == null || v.call(m, 'castUp', p),
    Bt(e, c, 'bearRoar', 1, 36));
  const u = Nd(e, 'ground', n, 2);
  (u.scale.set(14 * d, 1, 14 * d), u.position.set(c.x, 0.04, c.z));
  const h = u.material.uniforms;
  (h.uC.value.set(c.x, c.z), (h.uSeed.value = a0(0, 40)), e.scene.add(u));
  let x = null;
  qd(
    e,
    o,
    (y, B, L) => {
      if (((h.uTime.value = s.time), B < f && L > 0 && Math.random() < 0.6)) {
        const A = Math.random() * et,
          w = a0(2, 5) * d;
        s.smoke.emit(
          c.x + Math.cos(A) * w,
          0.1,
          c.z + Math.sin(A) * w,
          -Math.cos(A) * 1.5,
          a0(1, 2.5),
          -Math.sin(A) * 1.5,
          0.5,
          0.3,
          0.18,
          r[0],
          r[1],
          0.8,
          0,
          6,
          1,
        );
      }
      if (
        !x &&
        B >= f &&
        ((x = ow(e, o, { n: Kt(a, 9, 7, 5), r: 3.1 * d, size: 0.75 * d, life: 1.9, delay: 0.05, EL: n })),
        L >= 1)
      ) {
        (jn(e, c, 0.65, 18),
          Bt(e, c, 'quake', 0.9, 30),
          Bt(e, c, 'boom', 0.8, 30),
          Js(s, r, c.x, c.z, Kt(a, 16, 11, 6), 2.2, 2.4, 0.45, 3));
        for (const A of x.B)
          (vs(s, r, A.x, 0.1, A.z, Math.cos(A.a), Math.sin(A.a), Kt(a, 6, 4, 2), 3, 7, 0.42),
            s.burst(
              { x: A.x, y: 0, z: A.z },
              { n: 3, speed: 4, up: 5, life: 0.4, size: 0.2, c0: i, c1: l, y: 0.2, grav: 12 },
            ));
        a === 'high' && s.rocks(c, { n: 10, speed: 7, up: 9, scale: 0.42, r: 2 });
      }
      const b = B - f;
      return (
        (h.uWeb.value = b < 0 ? 0 : 1.5 + 4.5 * d * J0(0, 0.3, b)),
        (h.uHeat.value = b < 0 ? 0 : Math.exp(-b * 1.6)),
        (h.uAlpha.value = L * (1 - J0(2.2, 3, B))),
        x && x.update(b, L),
        B < 3
      );
    },
    () => Fd(e, u, x && x.mesh),
  );
}
function aw(e, t) {
  var y, B;
  if (!os(t)) return;
  const o = e.fx,
    s = ko(e),
    a = n5(t),
    n = H1(a),
    i = W1(a),
    l = fi(e),
    r = { x: t.pos.x, y: 0, z: t.pos.z },
    c = t.grown || 1,
    d = 1.3,
    p = d * 0.53;
  ((B = (y = t.model) == null ? void 0 : y.play) == null || B.call(y, 'cast', d),
    Bt(e, r, 'bearRoar', 1, 40));
  const f = Nd(e, 'ground', a, 2);
  (f.scale.set(22 * c, 1, 22 * c), f.position.set(r.x, 0.04, r.z));
  const u = f.material.uniforms;
  (u.uC.value.set(r.x, r.z), (u.uSeed.value = a0(0, 40)));
  const h = Kt(s, 30, 22, 14),
    x = Id(f5(), Pd(e, a, 'slab'), h, 6),
    m = [];
  for (let L = 0; L < h; L++)
    (m.push({
      a: (L / h) * et + a0(-0.1, 0.1),
      w: a0(1, 1.6),
      l: a0(0.8, 1.3),
      h: a0(0.2, 0.32),
      tilt: a0(0.6, 1),
      roll: a0(-0.3, 0.3),
      r1: a0(4.5, 6.5) * c,
    }),
      sl(x, L, 0.6, a0(0, 9), 1));
  ((x.visible = !1), e.scene.add(f, x));
  let v = !1;
  qd(
    e,
    t,
    (L, b, A) => {
      if (((u.uTime.value = o.time), b < p && A > 0 && Math.random() < 0.5)) {
        const M = Math.random() * et,
          R = a0(1.5, 6) * c;
        o.smoke.emit(
          r.x + Math.cos(M) * R,
          0.08,
          r.z + Math.sin(M) * R,
          0,
          a0(1.5, 3),
          0,
          0.42,
          0.28,
          0.16,
          l[0],
          l[1],
          0.85,
          0,
          12,
          1,
        );
      }
      if (!v && b >= p && ((v = !0), A >= 1)) {
        (jn(e, r, 1.1, 24),
          Bt(e, r, 'quake', 1, 40),
          Bt(e, r, 'boom', 1, 34),
          Bt(e, r, 'golem', 0.6, 30),
          Js(o, l, r.x, r.z, Kt(s, 22, 14, 8), 3, 3, 0.38, 4.5));
        for (let M = 0; M < Kt(s, 40, 26, 14); M++) {
          const R = (M / 40) * et + a0(-0.08, 0.08);
          vs(
            o,
            l,
            r.x + Math.cos(R) * 1.4 * c,
            0.2,
            r.z + Math.sin(R) * 1.4 * c,
            Math.cos(R),
            Math.sin(R),
            1,
            9,
            8,
            0.45,
          );
        }
        (o.burst(r, {
          n: Kt(s, 24, 16, 10),
          speed: 9,
          up: 6,
          life: 0.6,
          size: 0.24,
          c0: n,
          c1: i,
          y: 0.3,
          grav: 12,
        }),
          s !== 'low' &&
            o.ring(r, { r0: 1, r1: 9 * c, dur: 0.55, color: [1.7, 1.5, 1.2], width: 0.2, ease: 2 }),
          s === 'high' && o.rocks(r, { n: 14, speed: 9, up: 11, scale: 0.48, r: 2 }));
      }
      const w = b - p;
      ((u.uWeb.value = w < 0 ? 0 : 2 + 7.5 * c * J0(0, 0.45, w)),
        (u.uHeat.value = w < 0 ? 0 : 0.35 + 0.65 * Math.exp(-w * 1.2)),
        (u.uAlpha.value = A * (1 - J0(3.4, 4.4, b))));
      let C = !1;
      if (w >= 0 && A > 0) {
        for (let M = 0; M < h; M++) {
          const R = m[M],
            $ = J0(0, 0.5, w),
            U = 1.6 * c + (R.r1 - 1.6 * c) * $,
            z = J0(2.4, 3.4, w);
          if (z >= 1) {
            x.setMatrixAt(M, g1);
            continue;
          }
          C = !0;
          const T = Math.sin(Math.min(1, w / 0.5) * F1) * 0.5 + 0.1;
          (d5(
            x,
            M,
            r.x + Math.cos(R.a) * U,
            T - 0.3 * z,
            r.z + Math.sin(R.a) * U,
            R.a,
            R.tilt * (1 - 0.6 * $) + 0.3,
            R.roll,
            R.w,
            R.h,
            R.l,
          ),
            sl(x, M, 0.1 + 0.7 * Math.exp(-w * 2.5), M * 0.7, 1));
        }
        ((x.instanceMatrix.needsUpdate = !0), (x.instanceColor.needsUpdate = !0));
      }
      return ((x.visible = C), b < 4.4);
    },
    () => Fd(e, f, x),
  );
}
const qc = new Map();
function nw(e, t, o) {
  var d;
  if (!t || t.dead) return;
  const s = e.fx;
  let a = qc.get(t);
  (a ||
    ((a = { lx: t.pos.x, lz: t.pos.z, travel: 0, side: 1, trickle: 0, last: 0 }),
    qc.set(t, a),
    s.add({ update: () => (!t.dead && !t.gone && s.time - a.last < 0.6 ? !0 : (qc.delete(t), !1)) })),
    (a.last = s.time));
  const n = Math.hypot(t.pos.x - a.lx, t.pos.z - a.lz);
  if (((a.lx = t.pos.x), (a.lz = t.pos.z), !e.near(t.pos, 30))) return;
  const i = (t.flags & 2) !== 0,
    l = fi(e),
    r = t.grown || 1,
    c = t.rotY || 0;
  if (((a.travel += n < 3 ? n : 0), a.travel > 1.6 * r)) {
    ((a.travel = 0), (a.side = -a.side));
    const p = Math.cos(c),
      f = Math.sin(c),
      u = 0.6 * r * a.side,
      h = t.pos.x + p * u,
      x = t.pos.z - f * u;
    if ((Js(s, l, h, x, i ? 4 : 2, 0.4, 1.5, 0.38, 1.6), i)) {
      for (let m = 0; m < 5; m++) {
        const v = Math.random() * et;
        vs(s, l, h, 0.1, x, Math.cos(v), Math.sin(v), 1, 2.5, 4, 0.32);
      }
      ((d = e.quality) == null ? void 0 : d.tier) === 'high' &&
        Math.random() < 0.35 &&
        s.rocks({ x: h, y: 0, z: x }, { n: 2, speed: 2.5, up: 4, scale: 0.3, r: 0.3 });
    }
  }
  if (i)
    for (
      a.trickle += o * 7, a.trickle >= 1 && (s1(t, 'handR', Q2, 1.6), s1(t, 'handL', Z2, 1.6));
      a.trickle >= 1;
    ) {
      a.trickle -= 1;
      const p = Math.random() < 0.5 ? Q2 : Z2;
      s.smoke.emit(
        p.x + a0(-0.1, 0.1),
        p.y - 0.15,
        p.z + a0(-0.1, 0.1),
        a0(-0.2, 0.2),
        -0.6,
        a0(-0.2, 0.2),
        0.6,
        0.22,
        0.14,
        l[0],
        l[1],
        0.85,
        0,
        9,
        1,
      );
    }
}
function iw(e) {
  const t = e.fx,
    o = ko(e);
  (t.keepMesh(r5(), ol('ground', e), !1),
    t.keepMesh(G1(o), ol('stone', e), !0),
    K1(e),
    t.addKeeper((s) => {
      (M0.g.setWarm(s), M0.a.setWarm(s));
    }));
}
const lw = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: aw, klanes: tw, kpull: X4, kripple: ew, phase: sw, tick: nw, warm: iw },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Bb = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        bronzeBones: r3,
        greatKhan: A3,
        ironFlower: rm,
        kingArcher: Om,
        kingFalconer: dv,
        kingLancer: kv,
        kingShaman: l4,
        nightClaw: E4,
        sandChampion: lw,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  w5 = Math.PI,
  ta = w5 * 2,
  Hd = { value: 0 },
  Wd = { value: 0 },
  bf = F0.map((e) => B0[e].rgb),
  $s = (e) => bf[e] || bf[1] || [2.8, 0.9, 0.35],
  ke = [2.5, 2.3, 2.05],
  Ei = [0.5, 1.85, 1.35],
  rw = [1.5, 1.05, 0.45],
  cw = [0.085, 0.045, 0.032],
  yr = [0.11, 0.09, 0.085],
  br = new W(),
  Mr = new W();
new W();
const zr = { x: 0, y: 0, z: 0 },
  Z = (e, t) => e + Math.random() * (t - e),
  jd = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  W0 = (e, t, o) => {
    const s = jd((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  ra = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Ul = (e, t, o) => ((zr.x = e), (zr.y = t), (zr.z = o), zr),
  Pc = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  y5 = `
const vec3 INK = vec3(0.0016, 0.0012, 0.0012); // (near black: the hall's floor itself is dark, a grey would lighten it)
const vec3 WHITE = ${Pc(ke)};
const vec3 GOLD = ${Pc(rw)};
const vec3 LACQ = ${Pc(cw)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  b5 = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function fw() {
  return new U0({
    ...b5,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: Hd, uLite: Wd },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 1.5) { float R = aB.x + 0.3; lo = vec2(-R); hi = vec2(R); }
else if (mode < 2.5) { float hw = aB.y * 0.5 + 0.35; lo = vec2(-hw, -0.4); hi = vec2(hw, aB.x + 0.4); }
else if (mode < 3.5) { float s = aB.z, xs = aB.y * sin(s); lo = vec2(min(0.0, xs) - 0.5, aB.x * cos(abs(s)) - 0.5); hi = vec2(max(0.0, xs) + 0.5, aB.y + 0.5); }
else if (mode < 4.5) { float R = aB.x + aB.y + 0.4; lo = vec2(-R); hi = vec2(R); }
else if (mode < 5.5) { float R = aB.x + 0.4; lo = vec2(-R); hi = vec2(R); }
else if (mode < 6.5) { float hw = aB.z + 0.4; lo = vec2(-hw, -0.3); hi = vec2(hw, aB.x + 0.3); }
else if (mode < 7.5) { float hw = aB.y * 0.5 + 0.3; lo = vec2(-hw, -0.3); hi = vec2(hw, aB.x + 0.3); }
else { float R = aB.x * 1.25 + 0.5; lo = vec2(-R); hi = vec2(R); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${y5}


vec2 edge(float e){ return vec2(band(e + 0.12, 0.07), band(e - 0.03, 0.05)); }


float crack(vec2 q, float px){
float e;
if (uLite > 0.5) e = abs(vnoise(q * 1.1) - 0.5) * 2.0;
else {
vec2 i = floor(q), f = fract(q); float d1 = 8.0, d2 = 8.0;
for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
vec2 g = vec2(float(x), float(y)), o = vec2(hash21(i + g), hash21(i + g + 17.3));
vec2 r = g + o - f; float d = dot(r, r);
if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
}
e = sqrt(d2) - sqrt(d1);
}
float line = 1.0 - smoothstep(px * 0.5, px, e / (fwidth(e) + 1e-4));
return line * smoothstep(0.32, 0.5, vnoise(q * vec2(0.5, 1.6) + 3.7));
}

vec2 polar(vec2 v, vec2 inn, float seed){
float ang = atan(v.x * inn.y - v.y * inn.x, dot(v, inn));
return vec2(ang * 3.4 + seed, sqrt(length(v)) * 0.95 - seed * 0.37);
}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float h = vB.x, kind = vB.y; vec2 o = vB.zw;
float m = max(abs(vL.x), abs(vL.y)), e = m - h, fe = fwidth(m) + 1e-3;
float inside = 1.0 - smoothstep(-fe, fe, e);
float rim = band(e + 0.14, 0.07) * inside, rimD = band(e + 0.02, 0.04);
float under = inside * exp(e * 1.4);
vec2 inn = length(o) > 0.1 ? -normalize(o) : vec2(0.0, 1.0);
float ckAll = crack(polar(vL - o, inn, seed), 1.3 + 1.1 * u + (since < 0.0 ? 0.0 : 0.6)) * inside * step(0.3, h - m);
if (since < 0.0) {
float front = u * h * 2.7, reach = length(vL - o);
float shown = 1.0 - smoothstep(front - 1.4, front, reach);
float last = smoothstep(0.82, 1.0, u), breathe = 0.9 + 0.1 * sin(uTime * 5.0);
float ck = ckAll * shown;


float few = kind < 0.5 ? 2.8 : 0.55, lit = 1.0 - step(0.5, kind);
glow = C * (rim * (0.1 + 0.08 * u + 0.06 * last) * breathe * few + under * (0.008 + 0.02 * u) * few + ck * (0.04 + 0.1 * u + 0.06 * last))
+ WHITE * (ck * last * 0.02 + rim * last * 0.015 + lit * band(e + 0.14, 0.03) * inside * (0.05 + 0.07 * u) * breathe);
dark = inside * (0.16 + 0.2 * u + 0.12 * kind * u) + rimD * 0.3 + ck * 0.15;
} else if (kind < 0.5) {
float k = exp(-since * 6.0), cool = exp(-since * 2.0);
float wave = band(m - since * 30.0, 0.45) * step(since, 0.17) * inside;
glow = C * (ckAll * (0.4 * k + 0.06 * cool) + rim * 0.12 * exp(-since * 4.0) + inside * 0.03 * k) + WHITE * (ckAll * 0.1 * k + wave * 0.06);
dark = inside * 0.42 * exp(-since * 1.6) + ckAll * 0.3 * cool;
} else {

float opened = smoothstep(0.0, 0.3, since);


float wx = smoothstep(h - 0.05, h - 1.4, vL.x) * step(h - 1.45, vL.x), wz = smoothstep(h - 0.05, h - 1.4, -vL.y) * step(h - 1.45, -vL.y);
float wall = max(wx, wz) * inside, edgeL = exp(-(h - m) * 3.0) * inside;
glow = C * (ckAll * 0.25 * (1.0 - opened) + (wall * 0.1 + edgeL * 0.04) * opened) + WHITE * ckAll * 0.08 * exp(-since * 9.0);
dark = inside * (0.35 + 0.55 * opened) + rimD * 0.3;
}
} else if (mode < 1.5) {

float h = vB.x, m = max(abs(vL.x), abs(vL.y)), e = m - h, fe = fwidth(m) + 1e-3;
float inside = 1.0 - smoothstep(-fe, fe, e);
float f1 = band(e + 0.32, 0.11), f2 = band(e + 0.85, 0.045), fk = band(e + 0.02, 0.04);
float cornerZ = smoothstep(h * 0.55, h * 0.62, min(abs(vL.x), abs(vL.y)));
float brk = band(e + 0.58, 0.13) * cornerZ;
float draw = fract(uTime * 0.45 + seed * 0.1);
float inward = band(e + 0.85 + (h - 1.2) * draw, 0.05) * (1.0 - draw) * inside;
float centre = exp(-m * m * 0.06) * inside;
float held = since < 0.0 ? 0.0 : exp(-since * 2.5);
glow = C * (f1 * (0.36 + 0.08 * u) + f2 * 0.17 + brk * 0.3 + inward * 0.12 + centre * (0.015 + 0.01 * u) + held * inside * 0.04) + WHITE * f1 * 0.03;
dark = fk * 0.4 + f1 * 0.15 + inside * 0.04;
} else if (mode < 2.5) {

float len = vB.x, hw = vB.y * 0.5, fire = vB.z, lead = vB.w, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(0.5 - fa, 0.5 + fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(a - len);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(0.5, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));

float kp = (1.0 - smoothstep(0.2, 0.27, length(vec2(fract(s / (hw * 0.5)) - 0.5, (a - len + hw * 0.55) / (hw * 0.5))))) * inside;
float st = band(fract(as / hw * 1.4 + seed) - 0.5, 0.07) * step(0.55, fract(a * 0.22 - uTime * (1.2 + fire)));
if (since < 0.0) {
glow = C * (rimC * (0.12 + 0.1 * u) + inside * (0.006 + 0.012 * u) + kp * (0.06 + 0.08 * u) + st * inside * 0.03 * u);
dark = inside * (0.22 + 0.16 * u) + rimD * 0.3 + kp * 0.15;
} else {
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(a * 0.9 - uTime * 6.0, s * 2.5 + seed));
float core = exp(-s * s / (hw * hw) * 3.0);
float leadE = band(s * lead - hw + 0.14, 0.11) * inA;
glow = C * (inside * (0.04 + 0.03 * n + 0.04 * n * fire) + leadE * 0.2 + rimC * 0.1 + kp * 0.1) + WHITE * (core * inside * 0.02 + leadE * 0.05);
dark = inside * 0.3 + rimD * 0.25;
}
} else if (mode < 3.5) {

float R0 = vB.x, R1 = vB.y, span = vB.z, kind = vB.w, d = length(vL), fd = fwidth(d) + 1e-3;
float sg = span < 0.0 ? -1.0 : 1.0, sp = abs(span), ph = atan(vL.x, vL.y) * sg, fp = fwidth(ph) + 1e-3;
float inR = smoothstep(R0 - fd, R0 + fd, d) * (1.0 - smoothstep(R1 - fd, R1 + fd, d));
float inP = smoothstep(-fp, fp, ph) * (1.0 - smoothstep(sp - fp, sp + fp, ph));
float k = inR * inP;
float rm = (R0 + R1) * 0.5, x = ph * rm, y = d - rm;
if (kind < 0.5) {
float ch = band(fract((x - abs(y) * 0.9) / 1.8 - uTime * 1.3) - 0.5, 0.1) * k;
float fade = 1.0 - smoothstep(sp * 0.35, sp, ph);
glow = C * ch * fade * (0.2 + 0.12 * u) + WHITE * ch * fade * 0.03;
dark = ch * fade * 0.22 + k * fade * 0.05;
} else {
float f = exp(-ph / max(sp, 0.01) * 3.0) * k;
glow = C * f * 0.04; dark = f * 0.12;
}
} else if (mode < 4.5) {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.05, 0.04);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.45, fract(ang / 6.2831853 * vB.z - uTime * 0.3)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.12 + 0.07 * u) + inside * vB.w * 0.01);
dark = line * dash * 0.2 + ln2 * dash * 0.3 + inside * vB.w * 0.2;
} else if (mode < 5.5) {

float r = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(r - fd, r + fd, d);
vec2 e = edge(d - r);
float ck = crack(polar(vL + vec2(0.0, r), vec2(0.0, 1.0), seed), since < 0.0 ? 1.5 : 2.0) * inside * step(d, r - 0.2);
if (since < 0.0) {
float front = -r + u * 2.0 * r;
float filled = inside * (1.0 - smoothstep(front - 0.7, front, vL.y));
float last = smoothstep(0.85, 1.0, u);
glow = C * (e.x * (0.12 + 0.1 * u) + filled * (0.006 + 0.015 * u) + ck * filled * (0.06 + 0.12 * u)) + WHITE * ck * filled * last * 0.03;
dark = inside * (0.2 + 0.2 * u) + e.y * 0.35;
} else {
float k = exp(-since * 6.0);
float wave = band(d - min(r, since * 22.0), 0.12) * step(since, 0.2);
glow = C * (ck * (0.35 * k + 0.05 * exp(-since * 2.0)) + inside * 0.04 * k + wave * 0.12) + WHITE * ck * 0.08 * k;
dark = inside * 0.36 * exp(-since * 1.6) + ck * 0.2 * exp(-since * 1.5);
}
} else if (mode < 6.5) {

float len = vB.x, front = vB.y, w = vB.z, s = vL.x, a = vL.y;
float off = (uLite > 0.5 ? sin(a * 1.3 + seed) * 0.5 : vnoise(vec2(a * 0.9, seed)) - 0.5 + (vnoise(vec2(a * 3.1, seed + 5.0)) - 0.5) * 0.35) * w * 1.4;
float on = step(0.0, a) * step(a, len);
float line = band(s - off, 0.09 + 0.05 * u) * on;
float halo = exp(-abs(s - off) * 2.5) * on;
float behind = front - a, lit = step(0.0, behind) * exp(-behind * 0.22);
float dash = step(0.35, fract(a * 0.5 - uTime * 1.2));
glow = C * (line * (0.1 + 0.1 * u) * mix(dash, 1.0, u * u) + line * lit * 0.3 + halo * lit * 0.03) + WHITE * line * lit * 0.05 * exp(-behind);
dark = line * 0.3 + halo * 0.06;
} else if (mode < 7.5) {

float len = vB.x, hw = vB.y * 0.5, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(a - len);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(0.0, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));
float cs = s / hw * 1.5 + 0.5, ci = floor(cs);
float wind = band(fract(cs) - 0.5, 0.07) * step(0.55, fract(a * 0.16 - uTime * 2.2 + hash21(vec2(ci, seed)))) * inside;
if (since < 0.0) {
float front = u * (len + 1.0);
float filled = inside * (1.0 - smoothstep(front - 1.0, front, a));
float last = smoothstep(0.8, 1.0, u);
glow = C * (rimC * (0.12 + 0.1 * u) + filled * (0.006 + 0.012 * u + 0.012 * last) + wind * filled * (0.06 + 0.08 * u));
dark = inside * (0.24 + 0.16 * u) + rimD * 0.3;
} else {
float k = exp(-since * 7.0);
float core = exp(-s * s / (hw * hw) * 4.0);
glow = (C * (0.1 * k + 0.01 * exp(-since * 1.6)) + WHITE * core * k * 0.08) * inside + C * wind * 0.08 * k;
dark = inside * 0.32 * exp(-since * 1.4);
}
} else {

float R = vB.x, d = length(vL);
float n = uLite > 0.5 ? 0.5 : vnoise(vL / max(d, 0.05) * 1.6 + seed);
float Re = R * (0.7 + 0.55 * n) * u;
float inside = 1.0 - smoothstep(Re - 0.8, Re, d);
float ck = crack(polar(vL, vec2(0.0, 1.0), seed), 1.4 + 1.6 * (1.0 - smoothstep(0.0, R, d))) * inside;
float hot = exp(-max(since, 0.0) * 2.4);
glow = C * ck * (0.06 + 0.22 * hot) + WHITE * ck * hot * 0.05 * (1.0 - smoothstep(0.0, R * 0.5, d)) + C * inside * 0.008 * hot;
dark = inside * 0.22 + ck * 0.25;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function dw() {
  return new U0({
    ...b5,
    uniforms: { uTime: Hd, uLite: Wd },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE; varying float vAsp;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind < 0.5 || (kind > 4.5 && kind < 5.5)) {
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
} else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE; vAsp = len / max(wid, 1e-3);
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE; varying float vAsp;
${xt}
${y5}
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {
float d = length(vUv - 0.5) * 2.0;
col = (C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex) * 0.4;
} else if (kind < 1.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : fbm(vec2(x * 2.0 + seed, v * 3.0 - uTime * 3.5));
float wv = mix(1.0, 0.2, pow(v, 0.7 + ex)) * (0.7 + 0.55 * n);
float body = 1.0 - smoothstep(wv * 0.7, wv, abs(x));
float core = exp(-x * x * 10.0) * (1.0 - v);
float ends = smoothstep(0.0, 0.06, v) * (1.0 - smoothstep(0.55 + 0.4 * n, 1.0, v));
col = (C * body * (0.15 + 0.2 * n) + WHITE * core * 0.14) * ends;
} else if (kind < 2.5) {


float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float fl = clamp(1.0 / max(vAsp, 1.0), 0.05, 1.0), v0 = 1.0 - fl;
vec2 q = vec2(x, (v - v0) / fl * 2.0 - 1.0);
float d = sdBox(q - vec2(0.0, -0.08), vec2(0.6, 0.46), 0.28);
for (int k = 0; k < 4; k++) d = min(d, length(q - vec2(-0.42 + 0.28 * float(k), 0.36)) - 0.17);
float wr = sdBox(q - vec2(0.0, -0.78), vec2(0.36, 0.24), 0.1);
d = min(d, wr);
float fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.05, 0.05);
float groove = 0.0;
for (int k = 0; k < 3; k++) groove = max(groove, band(q.x + 0.28 - 0.28 * float(k), 0.025) * step(0.02, q.y) * step(q.y, 0.5));
float thumb = band(length(vec2(q.x + 0.12, (q.y + 0.02) * 2.2)) - 0.42, 0.04) * step(q.x, 0.25) * step(-0.05, q.y);
float wrap = (1.0 - smoothstep(-fd, fd, wr)) * (0.5 + 0.5 * band(fract(q.y * 4.0 + 0.2) - 0.5, 0.2));
float heat = smoothstep(-0.5, 0.6, q.y) * (1.0 - groove - thumb * 0.6);
float halo = (1.0 - body) * exp(-max(d, 0.0) * 5.0) * step(v0 - 0.05, v);
float tv = clamp(v / max(v0, 1e-3), 0.0, 1.0);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 3.0 + seed, v * vAsp * 1.5 - uTime * 9.0));
float tw = 0.5 * pow(tv, 0.6) * (0.6 + 0.6 * n);
float trail = (1.0 - smoothstep(tw - 0.06, tw + 0.06, abs(x))) * step(v, v0 + 0.04) * u;
float k2 = 1.0 + ex;
col = C * (body * (0.06 + 0.16 * heat) + halo * 0.12 + trail * (0.06 + 0.12 * n) * tv) * k2 + WHITE * (rim * 0.08 + wrap * 0.1 + body * heat * 0.05) * k2;
a = body * 0.4 + wrap * 0.25;
} else if (kind < 3.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : fbm(vec2(x * 2.5 + seed, v * vAsp * 0.5 - uTime * 4.0));
float w = mix(0.95, 0.62, smoothstep(0.0, 0.85, v)) * (0.82 + 0.3 * n * (0.4 + ex));
float body = 1.0 - smoothstep(w - 0.1, w, abs(x));
float core = exp(-x * x * 6.0);
float ring = band(v - 0.9, 0.02) * (1.0 - smoothstep(0.65, 0.75, abs(x)));
float wrap = band(fract(v * 16.0) - 0.5, 0.18) * step(0.92, v) * body;
float ends = smoothstep(0.0, 0.1, v);
float lick = ex * smoothstep(0.55, 0.85, n) * (1.0 - smoothstep(w, w + 0.3, abs(x)));
col = (C * (body * (0.1 + 0.16 * n) + core * 0.14 + lick * 0.2) + WHITE * core * 0.04 + GOLD * ring * 0.3 + WHITE * wrap * 0.1) * ends;
a = body * 0.3 * ends;
} else if (kind < 4.5) {

vec2 p = (vUv - 0.5) * 2.0;
float d = -1.0;
for (int k = 0; k < 5; k++) {
float an = 6.2831853 * float(k) / 5.0 + hash21(vec2(seed, float(k))) * 0.9;
d = max(d, dot(p, vec2(cos(an), sin(an))) - (0.55 + 0.38 * hash21(vec2(float(k), seed + 3.0))));
}
float fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float edgeL = band(d + 0.09, 0.05);
float grain = uLite > 0.5 ? 0.5 : vnoise(vec2(p.x * 2.0, p.y * 9.0) + seed);
col = LACQ * (0.6 + 0.6 * grain) * body + GOLD * edgeL * 0.1 + C * ex * band(d + 0.04, 0.05) * smoothstep(0.1, -0.5, p.y) * 0.3;
a = body * 0.95;
} else if (kind < 5.5) {

vec2 p = (vUv - 0.5) * 2.0; float d = length(p); vec2 dir = p / max(d, 1e-3);
float R = 0.6;
float n = uLite > 0.5 ? 0.5 + 0.25 * sin(atan(p.y, p.x) * 11.0 + uTime * 4.0) : fbm(dir * 3.2 + vec2(seed, -uTime * 1.3));
float H = 0.36 * (0.35 + n) * (0.3 + 0.7 * u);
float x = (d - R) / max(H, 1e-3);
float flame = smoothstep(-0.3, 0.0, x) * (1.0 - smoothstep(0.5, 1.0, x));
float hot = 1.0 - smoothstep(0.0, 0.6, x);
float ring = band(d - R, 0.03), inner = band(d - R * 0.8, 0.012);
col = C * (flame * (0.12 + 0.2 * hot) + ring * 0.3 + inner * 0.15) + WHITE * (ring * 0.15 + flame * hot * 0.04);
} else {

float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float prof = 1.0 - x * x; prof *= prof;
float fade = (1.0 - v) * (1.0 - v) * smoothstep(0.0, 0.05, v);
col = C * prof * fade * 0.16;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function uw() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let nh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = uw()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const zt = { g: null, a: null, jobs: [], driver: null };
function M5(e) {
  (zt.g || ((zt.g = new nh(fw(), 128, 5)), (zt.a = new nh(dw(), 288, 12, ['aP', 'aD', 'aC', 'aE']))),
    zt.g.attach(e.scene),
    zt.a.attach(e.scene));
}
function hw(e, t) {
  (M5(e),
    zt.jobs.push(t),
    (!zt.driver || !e.fx.effects.includes(zt.driver)) && (zt.driver = e.fx.add({ update: (o) => pw(e, o) })));
}
function pw(e, t) {
  ((Hd.value = e.fx.time), (Wd.value = ra(e) === 'low' ? 1 : 0), zt.g.begin(), zt.a.begin());
  for (let o = zt.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = zt.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] asuraFist', a);
    }
    s || zt.jobs.splice(o, 1);
  }
  return (zt.g.end(), zt.a.end(), zt.jobs.length ? !0 : ((zt.driver = null), !1));
}
function Qa(e, t, o, s) {
  let a = 0,
    n = -1;
  hw(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function te(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = zt.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function Za(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = zt.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
function z5(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  const h = Math.hypot(a, n, i) || 1;
  ((a /= h),
    (n /= h),
    (i /= h),
    Za(e, t - a * l * 0.5, o - n * l * 0.5, s - i * l * 0.5, a, n, i, l, r, c, d, p, f, u));
}
function C5(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  const u = a - t,
    h = n - o,
    x = i - s,
    m = Math.hypot(u, h, x);
  m < 0.001 || Za(e, t, o, s, u / m, h / m, x / m, m, l, r, c, d, p, f);
}
const A5 = (e, t, o, s, a, n, i = 0) => Za(0, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function Mf(e, t, o, s, a, n, i, l, r, c, d, p) {
  const f = Math.hypot(s, a, n) || 1,
    u = i + l;
  ((s /= f),
    (a /= f),
    (n /= f),
    Za(2, e - s * u, t - a * u, o - n * u, s, a, n, u, i, r, c, Math.min(1, l / 1.2), d, p));
}
const ye = (e) => !!e && !e.dead;
function al(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
function ce(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const no = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  di = (e, t, o, s, a, n, i, l, r, c = 0.4) =>
    e.smoke.emit(
      t,
      o,
      s,
      a,
      n,
      i,
      l,
      r * 0.5,
      r * 1.6,
      yr,
      [yr[0] * 0.7, yr[1] * 0.7, yr[2] * 0.7],
      c,
      2.6,
      -0.3,
    ),
  Gd = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  xw = bf.map((e) => Gd(e, 0.35)),
  ca = (e) => xw[e] || Gd($s(e), 0.35),
  nl = (e) => Math.max(0, F0.indexOf(e.el));
function Cs(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const R5 = (e, t, o, s, a) => e.fx.flash(t, new Ae(o[0] / 3, o[1] / 3, o[2] / 3), s, a, 3);
function mw(e) {
  var s, a;
  const t = (a = (s = e.fx.camera) == null ? void 0 : s.matrixWorld) == null ? void 0 : a.elements;
  if (!t) return [-0.7071, -0.7071];
  const o = Math.hypot(t[8], t[10]) || 1;
  return [-t[8] / o, -t[10] / o];
}
const ih = new Map(),
  L5 = (e) => {
    let t = ih.get(e.id);
    return (t || ((t = { p2At: -9 }), ih.set(e.id, t)), t);
  };
function vw(e, t, o) {
  t.keep ? bw(e, t, o) : yw(e, t, o);
}
function S5(e, t, o, s, a, n) {
  let i = e - s,
    l = a - t;
  const r = Math.hypot(i, l);
  r < 0.5 ? ((i = 0), (l = 0)) : ((i = (i / r) * o * 1.05), (l = (l / r) * o * 1.05));
  const c = [];
  for (let d = 0; d < n; d++)
    c.push({
      x: e + Z(-0.62, 0.62) * o,
      z: t + Z(-0.62, 0.62) * o,
      vx: Z(-2.2, 2.2),
      vz: Z(-2.2, 2.2),
      vy: Z(4.5, 7.5),
      len: Z(1.4, 2.5),
      wid: Z(1, 1.7),
      sp: Z(4, 9) * (Math.random() < 0.5 ? -1 : 1),
      ph: Z(0, ta),
      seed: Z(0, 40),
    });
  return { x: e, z: t, ox: i, oy: l, seed: Z(0, 40), sh: c };
}
function $5(e, t, o, s) {
  for (const a of e.sh) {
    if (t < -0.22) return;
    let n = a.x,
      i,
      l = a.z,
      r,
      c,
      d,
      p = o,
      f = 0.6;
    if (t < 0) {
      const u = (t + 0.22) / 0.22;
      ((i = 0.05 + 0.3 * u), (r = Math.cos(a.ph)), (c = 0.25 * u), (d = Math.sin(a.ph)), (f = 0.3 + 0.5 * u));
    } else {
      const u = a.vy / 7 + 0.05,
        h = Math.min(t, u);
      ((i = Math.max(0.06, 0.35 + a.vy * h - 7 * h * h)), (n += a.vx * h), (l += a.vz * h));
      const x = a.ph + a.sp * h;
      ((r = Math.cos(x)),
        (c = t < u ? Math.sin(x * 0.7) * 0.8 : 0.05),
        (d = Math.sin(x)),
        (p *= 1 - W0(u, u + 0.35, t)),
        (f = Math.exp(-t * 2)));
    }
    z5(4, n, i, l, r, c, d, a.len, a.wid, s, p, 0, a.seed, f);
  }
}
function ww(e, t, o, s) {
  for (const a of e.sh) {
    if (t < -0.25) return;
    let n,
      i,
      l = o;
    const r = Math.cos(a.ph),
      c = Math.sin(a.ph);
    if (t < 0) {
      const d = (t + 0.25) / 0.25;
      ((n = 0.05 + 0.28 * d), (i = 0.18 * d));
    } else ((n = 0.33 - 4.5 * t * t), (i = 0.18 + t * a.sp * 0.15), (l *= 1 - W0(0.4, 0.6, t)));
    n < -2 || z5(4, a.x, n, a.z, r, i, c, a.len, a.wid, s, l, 0, a.seed, t < 0 ? 0.6 : 1);
  }
}
function yw(e, t, o) {
  const { fx: s } = e,
    a = $s(t.el),
    n = ca(t.el),
    i = t.t,
    l = t.half,
    r = ra(e),
    c = r === 'low',
    d = c ? 0 : r === 'mid' ? 3 : 5,
    p = { x: t.x, y: 0, z: t.z },
    f = t.cells.map(([x, m]) => S5(x, m, l, t.x, t.z, d));
  (ye(o) && o.model.play('castUp', i / 0.8),
    ce(e, p, 24, () => {
      var x, m, v, y;
      ((m = (x = e.audio).tigerRoar) == null || m.call(x, 0.4),
        (y = (v = e.audio).whoosh) == null || y.call(v, 0.5));
    }));
  let u = !1,
    h = 0;
  Qa(e, o, i + 1.4, (x, m, v, y) => {
    const B = x - i,
      L = Math.min(1, x / i),
      b = Math.min(1, x / 0.1) * (1 - W0(0.6, 1.4, B)) * m;
    for (const A of f) te(0, A.x, A.z, 0, 1, l, 0, A.ox, A.oy, a, L, B, b, A.seed);
    B >= 0 &&
      te(8, t.x, t.z, 1, 0, 3.6, 0, 0, 0, a, Math.min(1, B / 0.12), B, (1 - W0(0.6, 1.3, B)) * m, 3.3);
    for (const A of f) $5(A, B, m, a);
    if (y) return !0;
    if (B < 0)
      for (h += v * (c ? 8 : 20) * (0.3 + L); h >= 1;) {
        h -= 1;
        const A = f[(Math.random() * f.length) | 0],
          w = (Math.random() * 4) | 0,
          C = Z(-l, l) * 0.95,
          M = A.x + (w < 2 ? (w ? l : -l) * 0.96 : C),
          R = A.z + (w < 2 ? C : (w === 2 ? l : -l) * 0.96);
        no(s, M, 0.1, R, 0, Z(1.2, 2.6), 0, Z(0.35, 0.6), Z(0.1, 0.16), a, n, 1, 0.6, -0.3);
      }
    else if (!u) {
      ((u = !0),
        Cs(e, p, 20, 0.55, 0.15),
        ce(e, p, 26, () => {
          var A, w, C, M, R, $;
          ((w = (A = e.audio).quake) == null || w.call(A, 0.7),
            (M = (C = e.audio).strongHit) == null || M.call(C, 0.8),
            ($ = (R = e.audio).boom) == null || $.call(R, 0.5));
        }));
      for (const A of f)
        if (
          (s.burst(Ul(A.x, 0, A.z), {
            n: c ? 6 : 14,
            speed: 7,
            up: 6,
            life: 0.55,
            size: 0.22,
            y: 0.3,
            c0: ke,
            c1: a,
            grav: 9,
          }),
          !c)
        )
          for (let w = 0; w < 4; w++)
            di(
              s,
              A.x + Z(-l, l) * 0.8,
              0.3,
              A.z + Z(-l, l) * 0.8,
              Z(-1.5, 1.5),
              Z(0.4, 1),
              Z(-1.5, 1.5),
              Z(0.6, 1),
              2,
              0.35,
            );
      s.burst(p, { n: c ? 6 : 12, speed: 6, up: 4, life: 0.45, size: 0.22, y: 0.3, c0: ke, c1: a, grav: 8 });
    }
    return !0;
  });
}
function bw(e, t, o) {
  const { fx: s } = e,
    a = $s(t.el),
    n = ca(t.el),
    i = t.t,
    l = t.half,
    r = ra(e),
    c = r === 'low',
    d = c ? 0 : r === 'mid' ? 2 : 3,
    p = { x: t.x, y: 0, z: t.z },
    f = t.cells.map(([L, b]) => S5(L, b, l, t.x, t.z, d)),
    u = (t.keep || []).map(([L, b]) => ({ x: L, z: b, seed: Z(0, 10) }));
  let h = 0,
    x = 0;
  for (const L of f) ((h += L.x), (x += L.z));
  ((h /= Math.max(1, f.length)),
    (x /= Math.max(1, f.length)),
    ye(o) && o.model.play('castUp', i / 0.8),
    ce(e, p, 30, () => {
      var L, b, A, w;
      ((b = (L = e.audio).tigerRoar) == null || b.call(L, 0.8),
        (w = (A = e.audio).quake) == null || w.call(A, 0.35));
    }));
  let m = !1,
    v = 0,
    y = 0,
    B = 0;
  Qa(e, o, i + 1.7, (L, b, A, w) => {
    const C = L - i,
      M = Math.min(1, L / i),
      R = Math.min(1, L / 0.15) * (1 - W0(1, 1.6, C)) * b,
      $ = Math.min(1, L / 0.1) * (1 - W0(0.5, 1.1, C)) * b;
    for (const U of f) te(0, U.x, U.z, 0, 1, l, 1, U.ox, U.oy, a, M, C, R, U.seed);
    for (const U of u)
      (te(1, U.x, U.z, 0, 1, l, 0, 0, 0, Ei, M, C, $, U.seed),
        Za(6, U.x, 0, U.z, 0, 1, 0, 5.5 * (0.5 + 0.5 * W0(0, 0.35, L)), 7.4, Ei, $ * 0.85, 0, U.seed, 0));
    C >= 0 &&
      te(8, t.x, t.z, 1, 0, 4.2, 0, 0, 0, a, Math.min(1, C / 0.12), C, (1 - W0(0.7, 1.4, C)) * b, 5.1);
    for (const U of f) ww(U, C, b, a);
    if (w) return !0;
    if (C < 0) {
      for (
        (y += A * (3 + 6 * M)) >= 1 && ((y = 0), Cs(e, p, 30, 0.04 + 0.1 * M)),
          v += A * (c ? 10 : 26) * (0.3 + M);
        v >= 1;
      ) {
        v -= 1;
        const U = f[(Math.random() * f.length) | 0],
          z = (Math.random() * 4) | 0,
          T = Z(-l, l) * 0.95,
          D = U.x + (z < 2 ? (z ? l : -l) * 0.96 : T),
          P = U.z + (z < 2 ? T : (z === 2 ? l : -l) * 0.96);
        no(s, D, 0.1, P, 0, Z(1.2, 2.8), 0, Z(0.4, 0.7), Z(0.1, 0.16), a, n, 1, 0.6, -0.3);
      }
      for (B += A * (c ? 3 : 7) * u.length; B >= 1;) {
        B -= 1;
        const U = u[(Math.random() * u.length) | 0];
        no(
          s,
          U.x + Z(-0.8, 0.8) * l,
          0.15,
          U.z + Z(-0.8, 0.8) * l,
          0,
          Z(0.6, 1.2),
          0,
          Z(1, 1.6),
          Z(0.12, 0.18),
          Ei,
          Gd(Ei, 0.4),
          0.8,
          0.4,
          -0.2,
        );
      }
    } else if (m) {
      if (C < 0.9)
        for (v += A * (c ? 8 : 22) * (1 - C / 0.9); v >= 1;) {
          v -= 1;
          const U = f[(Math.random() * f.length) | 0];
          no(
            s,
            U.x + Z(-0.8, 0.8) * l,
            0.1,
            U.z + Z(-0.8, 0.8) * l,
            0,
            Z(1.5, 3),
            0,
            Z(0.5, 0.9),
            Z(0.12, 0.2),
            a,
            n,
            1,
            0.6,
            -0.4,
          );
        }
    } else {
      ((m = !0),
        Cs(e, p, 30, 0.85, 0.3),
        ce(e, p, 30, () => {
          var U, z, T, D, P, E;
          ((z = (U = e.audio).quake) == null || z.call(U, 1),
            (D = (T = e.audio).boom) == null || D.call(T, 0.8),
            (E = (P = e.audio).strongHit) == null || E.call(P, 0.7));
        }));
      for (const U of f) {
        const z = c ? 3 : 7;
        for (let T = 0; T < z; T++)
          no(
            s,
            U.x + Z(-0.8, 0.8) * l,
            0.2,
            U.z + Z(-0.8, 0.8) * l,
            Z(-0.6, 0.6),
            Z(3, 6),
            Z(-0.6, 0.6),
            Z(0.5, 0.9),
            Z(0.14, 0.24),
            ke,
            a,
            1,
            1,
            3,
          );
        if (!c && (Math.abs(U.x - h) > l * 2.5 || Math.abs(U.z - x) > l * 2.5) && Math.random() < 0.6) {
          const D = Math.sign(U.x - h),
            P = Math.sign(U.z - x);
          di(
            s,
            U.x + Z(-l, l) * 0.7,
            0.3,
            U.z + Z(-l, l) * 0.7,
            D * Z(1, 3),
            Z(0.4, 1),
            P * Z(1, 3),
            Z(0.7, 1.1),
            2.4,
            0.3,
          );
        }
      }
      for (const U of u)
        s.burst(Ul(U.x, 0, U.z), {
          n: c ? 4 : 8,
          speed: 2,
          up: 3,
          life: 0.7,
          size: 0.18,
          y: 0.3,
          c0: ke,
          c1: Ei,
          grav: 1,
        });
    }
    return !0;
  });
}
function Mw(e, t, o) {
  const { fx: s } = e,
    a = t.nm ? t.nm === 'asuraWheel' : t.n >= 3,
    n = $s(t.el);
  ca(t.el);
  const i = t.t,
    l = t.n || 1,
    r = t.dur,
    c = t.turn >= 0 ? 1 : -1,
    d = ra(e) === 'low',
    p = { x: t.x, y: 0, z: t.z },
    f = Array.from({ length: l }, () => Z(0, 40)),
    u = (ye(o) && o.grown) || 1,
    h = Math.min(Math.abs(t.turn), a ? 1.25 : 1.05) * c,
    x = a ? [n[0] * 1.1, n[1] * 1.15, n[2]] : n,
    m = (a ? 2.2 : 2) * u,
    v = (Math.abs(t.turn) / r) * t.len;
  (ye(o) && o.model.play('spin', i + r + 0.1),
    ce(e, p, 24, () => {
      var A, w, C, M;
      ((w = (A = e.audio).whoosh) == null || w.call(A, 0.6),
        a && ((M = (C = e.audio).flames) == null || M.call(C, 0.5)));
    }));
  let y = 0,
    B = !1,
    L = 0;
  const b = new W();
  Qa(e, o, i + r + 0.5, (A, w, C, M) => {
    const R = A - i,
      $ = Math.min(1, A / i),
      U = jd(R / r),
      z = t.turn * U,
      T = Math.min(1, A / 0.12) * (1 - W0(r, r + 0.35, R)) * w;
    (te(4, t.x, t.z, 1, 0, t.len, 0.08, a ? 64 : 48, 0, n, $, -1, T * 0.85, 0),
      ye(o) ? al(o, 'chest', b, 2.6) : b.set(t.x, 2.6 * u, t.z));
    const D = R < 0 ? 0.25 + 0.75 * W0(0, i * 0.75, A) : 1,
      P = (R < 0 ? (0.35 + 0.45 * $) * W0(0, 0.2, A) : 1) * T;
    for (let E = 0; E < l; E++) {
      const k = t.a0 + z + (E * ta) / l,
        S = Math.cos(k),
        q = Math.sin(k),
        F = -q * c,
        O = S * c;
      (te(2, t.x, t.z, S, q, t.len, t.w, a ? 1 : 0, c, n, $, R, T, f[E]),
        R < 0
          ? te(3, t.x, t.z, S, q, t.len * 0.38, t.len * 0.92, h, 0, n, $, R, T * (0.5 + 0.5 * $), f[E])
          : U < 1 && !d && te(3, t.x, t.z, S, q, 1, t.len, -c * 0.55, 1, n, 1, R, T, f[E]));
      const _ = (t.len - t.w * 0.5) * D,
        N = b.x + S * 0.5 * u,
        I = b.z + q * 0.5 * u,
        g = t.x + S * _,
        H = 1.1 + 0.2 * Math.sin(A * 7 + E),
        j = t.z + q * _;
      C5(3, N, b.y, I, g, H, j, (a ? 1.5 : 1.3) * u, x, P * (a ? 0.95 : 0.85), 0, f[E], a ? 1 : 0.25);
      const G = R < 0 ? 0 : W0(0, 0.15, R),
        V = S * (1 - G) + F * G,
        X = q * (1 - G) + O * G,
        Q = R < 0 ? 0.3 : Math.min(3.2, v * 0.12) * (1 - U * U * 0.5);
      (Mf(g + V * m * 0.5, H, j + X * m * 0.5, V, 0, X, m, Q, x, P, f[E], R < 0 ? 0.2 * $ : 0.5),
        !d && R >= 0 && U < 1 && A5(g, H, j, 2.6 * u, x, 0.35 * T, 0.4));
    }
    if (M) return !0;
    if (R >= 0 && U < 1)
      for (
        B ||
          ((B = !0),
          Cs(e, p, t.len + 3, 0.3),
          ce(e, p, 24, () => {
            var E, k, S, q;
            ((k = (E = e.audio).whoosh) == null || k.call(E, 0.9),
              a && ((q = (S = e.audio).flames) == null || q.call(S, 0.7)));
          })),
          (y += (C * Math.abs(t.turn)) / r / (w5 / 2)) >= 1 &&
            ((y = 0),
            ce(e, p, 22, () => {
              var E, k;
              return (k = (E = e.audio).whoosh) == null ? void 0 : k.call(E, 0.55);
            })),
          L += (C * (d ? 10 : 26) * l) / 2;
        L >= 1;
      ) {
        L -= 1;
        const E = (Math.random() * l) | 0,
          k = t.a0 + z + (E * ta) / l,
          S = Z(a ? 1.5 : t.len * 0.6, t.len),
          q = Math.cos(k),
          F = Math.sin(k);
        no(
          s,
          t.x + q * S,
          a ? Z(0.6, 2) : 1,
          t.z + F * S,
          -F * c * Z(2, 5) + q * 2,
          Z(0.5, 2.2),
          q * c * Z(2, 5) + F * 2,
          Z(0.3, 0.55),
          Z(0.12, 0.2),
          ke,
          n,
          1,
          1.2,
          a ? -0.5 : 2,
        );
      }
    return !0;
  });
}
function zw(e, t, o) {
  const { fx: s } = e,
    a = $s(t.el);
  ca(t.el);
  const n = t.t,
    i = t.r,
    l = ra(e),
    r = l === 'low',
    c = r ? 0 : l === 'mid' ? 1 : 2,
    d = { x: t.x, y: 0, z: t.z },
    p = [];
  let f = null;
  for (const [m, v, y] of t.pts) {
    (!f || y <= f.pts[f.pts.length - 1].d) && ((f = { pts: [] }), p.push(f));
    const B = [];
    for (let L = 0; L < c; L++)
      B.push({
        x: m + Z(-0.5, 0.5) * i,
        z: v + Z(-0.5, 0.5) * i,
        vx: Z(-1.5, 1.5),
        vz: Z(-1.5, 1.5),
        vy: Z(3.5, 6),
        len: Z(0.9, 1.5),
        wid: Z(0.7, 1.1),
        sp: Z(5, 10),
        ph: Z(0, ta),
        seed: Z(0, 40),
      });
    f.pts.push({ x: m, z: v, d: y, seed: Z(0, 40), hit: !1, sh: B });
  }
  let u = 0;
  for (const m of p) {
    const v = m.pts[0],
      y = m.pts[m.pts.length - 1];
    let B = v.x - t.x,
      L = v.z - t.z,
      b = Math.hypot(B, L);
    if (b < 0.5) {
      const A = (ye(o) && o.rotY) || 0;
      ((B = Math.sin(A)), (L = Math.cos(A)), (b = 1));
    }
    ((m.dx = B / b),
      (m.dz = L / b),
      (m.sx = t.x + m.dx * 1),
      (m.sz = t.z + m.dz * 1),
      (m.len = (y.x - m.sx) * m.dx + (y.z - m.sz) * m.dz + i * 0.6),
      (m.seed = Z(0, 40)));
    for (const A of m.pts) ((A.along = (A.x - m.sx) * m.dx + (A.z - m.sz) * m.dz), (u = Math.max(u, A.d)));
  }
  (ye(o) && o.model.play('cast', n + 0.35),
    ce(e, d, 24, () => {
      var m, v;
      (v = (m = e.audio).tigerRoar) == null || v.call(m, 0.35);
    }));
  let h = !1,
    x = 0;
  Qa(e, o, n + u + 1.1, (m, v, y, B) => {
    const L = m - n,
      b = Math.min(1, m / n),
      A = Math.min(1, m / 0.12) * (1 - W0(u + 0.3, u + 0.9, L)) * v;
    for (const w of p)
      for (const C of w.pts) {
        const M = L - C.d,
          R = Math.min(1, m / (n + C.d)),
          $ = Math.min(1, m / 0.12) * (1 - W0(0.45, 1, M)) * v;
        if ((te(5, C.x, C.z, w.dx, w.dz, i, 0, 0, 0, a, R, M, $, C.seed), $5(C, M, v, a), M >= 0 && !C.hit)) {
          if (((C.hit = !0), B)) continue;
          const U = Ul(C.x, 0, C.z);
          if (
            (s.burst(U, {
              n: r ? 4 : 9,
              speed: 5,
              up: 5,
              life: 0.45,
              size: 0.2,
              y: 0.3,
              c0: ke,
              c1: a,
              grav: 9,
            }),
            !r)
          )
            for (let z = 0; z < 2; z++)
              di(
                s,
                C.x + Z(-i, i) * 0.5,
                0.25,
                C.z + Z(-i, i) * 0.5,
                w.dx * Z(0.5, 2),
                Z(0.3, 0.9),
                w.dz * Z(0.5, 2),
                Z(0.5, 0.8),
                1.6,
                0.32,
              );
          (e.near(U, i + 1.5) ? s.addShake(0.3) : e.near(U, 14) && s.addShake(0.07),
            x++ % 4 === 0 &&
              ce(e, U, 20, () => {
                var z, T, D, P;
                ((T = (z = e.audio).quake) == null || T.call(z, 0.35),
                  (P = (D = e.audio).boom) == null || P.call(D, 0.3));
              }));
        }
      }
    for (const w of p) {
      let C = -1;
      for (const M of w.pts) L >= M.d && (C = Math.max(C, M.along + i * 0.5));
      te(6, w.sx, w.sz, w.dx, w.dz, w.len, C, 0.45, 0, a, b, -1, A, w.seed);
    }
    return (
      L >= 0 && te(8, t.x, t.z, 1, 0, 3, 0, 0, 0, a, Math.min(1, L / 0.1), L, (1 - W0(0.5, 1.1, L)) * v, 7.7),
      !h &&
        L >= 0 &&
        !B &&
        ((h = !0),
        Cs(e, d, 18, 0.35),
        ce(e, d, 24, () => {
          var w, C, M, R;
          ((C = (w = e.audio).strongHit) == null || C.call(w, 0.6),
            (R = (M = e.audio).quake) == null || R.call(M, 0.5));
        }),
        s.burst(d, { n: r ? 5 : 10, speed: 5, up: 3, life: 0.4, size: 0.2, y: 0.2, c0: ke, c1: a, grav: 8 })),
      !0
    );
  });
}
function Cw(e, t, o) {
  const { fx: s } = e,
    a = $s(t.el);
  ca(t.el);
  const n = pl(t),
    i = n.length,
    l = t.t,
    r = !!t.again,
    c = ra(e) === 'low',
    d = { x: t.x, y: 0, z: t.z },
    p = n.map(() => Z(0, 40)),
    f = (ye(o) && o.grown) || 1,
    u = 1.35 * f,
    h = 1.7 * f,
    x = 2.1 * f,
    m = l - 0.1,
    v = 0.24;
  (ye(o) &&
    (r
      ? e.after(Math.max(0, l - 0.32), () => {
          ye(o) && o.model.play('attack', 0.8);
        })
      : o.model.play('cast', l / 0.38)),
    ce(e, d, 22, () => {
      var L, b;
      (b = (L = e.audio).whoosh) == null || b.call(L, r ? 0.5 : 0.7);
    }));
  let y = !1,
    B = 0;
  Qa(e, o, l + 1.3, (L, b, A, w) => {
    const C = L - l,
      M = Math.min(1, L / l),
      R = Math.min(1, L / 0.1) * (1 - W0(0.6, 1.3, C)) * b;
    for (let $ = 0; $ < i; $++) te(7, t.x, t.z, n[$][0], n[$][1], t.len, t.w, 0, 0, a, M, C, R, p[$]);
    for (let $ = 0; $ < i; $++) {
      const [U, z] = n[$],
        T = p[$];
      if (L < m) {
        const D = W0(0, r ? 0.15 : 0.3, L),
          P = W0(l * 0.35, m, L) * 0.7,
          E = h - P,
          k = Math.sin(L * 9 + T) * 0.08 * (1 - P);
        Mf(
          t.x + U * E,
          x + k,
          t.z + z * E,
          U,
          -0.04,
          z,
          u * (0.6 + 0.4 * D),
          0.2 + 0.6 * P,
          a,
          D * (r ? 0.7 : 0.9) * b,
          T,
          0.2 + 0.6 * P,
        );
      } else {
        const D = jd((L - m) / v),
          P = D * (2 - D),
          E = h + (t.len - h) * P,
          k = x + (0.9 - x) * Math.min(1, D * 1.4),
          S = (1 - W0(v, v + 0.25, L - m)) * b;
        S > 0 && Mf(t.x + U * E, k, t.z + z * E, U, 0, z, u, Math.min(4, (E - h) * 0.6 + 0.4), a, S, T, 0.8);
      }
    }
    if (w) return !0;
    if (C < 0)
      for (B += A * (c ? 8 : 20) * (r ? 0.5 : 1); B >= 1;) {
        B -= 1;
        const $ = (Math.random() * i) | 0,
          U = Z(1, Math.max(1.2, t.len * M)),
          z = Z(-0.4, 0.4) * t.w,
          [T, D] = n[$];
        no(
          s,
          t.x + T * U - D * z,
          0.25,
          t.z + D * U + T * z,
          T * 6,
          Z(0.2, 0.6),
          D * 6,
          Z(0.25, 0.4),
          Z(0.08, 0.13),
          ke,
          a,
          0.8,
          1.5,
          0,
        );
      }
    else if (!y) {
      ((y = !0),
        Cs(e, d, 18, r ? 0.3 : 0.45, 0.1),
        ce(e, d, 24, () => {
          var U, z, T, D, P, E;
          ((z = (U = e.audio).palmHit) == null || z.call(U),
            (D = (T = e.audio).strongHit) == null || D.call(T, r ? 0.5 : 0.7),
            (E = (P = e.audio).whoosh) == null || E.call(P, r ? 0.7 : 1));
        }));
      const $ = c ? 3 : r ? 6 : 8;
      for (const [U, z] of n) {
        for (let T = 0; T < $; T++) {
          const D = Z(0.5, t.len),
            P = Z(4, 10);
          no(
            s,
            t.x + U * D,
            0.3,
            t.z + z * D,
            U * P + Z(-1, 1),
            Z(1.5, 4),
            z * P + Z(-1, 1),
            Z(0.3, 0.55),
            Z(0.12, 0.2),
            ke,
            a,
            1,
            1.4,
            8,
            1,
          );
        }
        c ||
          di(
            s,
            t.x + U * t.len,
            0.3,
            t.z + z * t.len,
            U * Z(1, 3),
            Z(0.4, 1),
            z * Z(1, 3),
            Z(0.5, 0.9),
            1.6,
            0.35,
          );
      }
    }
    return !0;
  });
}
function Aw(e, t, o) {
  if (!ye(o)) return;
  if ((t.n || 1) >= 2) {
    ((L5(o).p2At = e.fx.time), T5(e, o, !0));
    return;
  }
  const { fx: s } = e,
    a = ra(e) === 'low',
    n = Z(0, 30),
    i = $s(nl(o)),
    l = ca(nl(o)),
    r = o.pos.x,
    c = o.pos.z,
    d = o.grown || 1;
  (o.model.play('castUp', 1),
    ce(e, o.pos, 28, () => {
      var u, h;
      (h = (u = e.audio).tigerRoar) == null || h.call(u, 0.8);
    }));
  const p = new W();
  let f = !1;
  Qa(e, o, 1.7, (u, h, x, m) => {
    ye(o) && al(o, 'halo', p, 3.6, -0.4);
    const v = W0(0, 0.2, u) * (1 - W0(0.9, 1.7, u));
    if (
      (Za(
        5,
        p.x,
        p.y,
        p.z,
        0,
        1,
        0,
        (2.2 + 3.2 * v * Math.exp(-Math.max(0, u - 0.2) * 1.2)) * d,
        0,
        i,
        v * h,
        0.4 + 0.6 * v,
        n,
        0,
      ),
      u >= 0.8)
    ) {
      const y = u - 0.8;
      if (
        (te(8, r, c, 1, 0, 6, 0, 0, 0, i, Math.min(1, y / 0.15), y, (1 - W0(0.4, 0.9, y)) * h, n),
        y < 0.45 && te(4, r, c, 1, 0, 1 + y * 22, 0.14, 0, 0, i, 1, -1, (1 - y / 0.45) * h, 0),
        !f &&
          !m &&
          ((f = !0),
          Cs(e, o.pos, 20, 0.5, 0.15),
          R5(e, o.pos, i, 1.5, 0.3),
          ce(e, o.pos, 26, () => {
            var B, L, b, A;
            ((L = (B = e.audio).quake) == null || L.call(B, 0.6),
              (A = (b = e.audio).boom) == null || A.call(b, 0.5));
          }),
          s.burst(Ul(r, 0, c), {
            n: a ? 8 : 18,
            speed: 8,
            up: 4,
            life: 0.5,
            size: 0.24,
            y: 0.3,
            c0: ke,
            c1: i,
            grav: 8,
          }),
          !a))
      )
        for (let B = 0; B < 10; B++) {
          const L = (B / 10) * ta;
          di(
            s,
            r + Math.cos(L) * 2,
            0.3,
            c + Math.sin(L) * 2,
            Math.cos(L) * 6,
            Z(0.4, 1),
            Math.sin(L) * 6,
            Z(0.6, 1),
            2.2,
            0.4,
          );
        }
    } else
      !m &&
        Math.random() < x * (a ? 8 : 20) &&
        no(
          s,
          p.x + Z(-1, 1) * d,
          p.y + Z(-1, 1) * d,
          p.z + Z(-1, 1) * d,
          0,
          Z(1, 2),
          0,
          Z(0.4, 0.7),
          Z(0.12, 0.18),
          i,
          l,
          1,
          0.5,
          -0.4,
        );
    return !0;
  });
}
function T5(e, t, o) {
  const { fx: s } = e,
    a = ra(e) === 'low',
    n = Z(0, 30),
    i = $s(nl(t)),
    l = ca(nl(t)),
    r = t.pos.x,
    c = t.pos.z,
    [d, p] = mw(e);
  (t.model.play('castUp', 1.4),
    ce(e, t.pos, 34, () => {
      var v, y, B, L;
      ((y = (v = e.audio).tigerRoar) == null || y.call(v, 1),
        (L = (B = e.audio).flames) == null || L.call(B, 0.6));
    }),
    Cs(e, t.pos, 24, o ? 0.4 : 0.3));
  const f = new W(),
    u = 1.12,
    h = o ? 3 : 2.1;
  let x = !1,
    m = !1;
  Qa(e, t, h, (v, y, B, L) => {
    var R, $;
    const b = t.grown || 1;
    if ((ye(t) && al(t, 'halo', f, 3.6, -0.4), !x && v > 0.3 && !L)) {
      ((x = !0), (t.armsOut = !0));
      try {
        ($ = (R = t.model) == null ? void 0 : R.setArms) == null || $.call(R, !0);
      } catch {}
      (ce(e, t.pos, 30, () => {
        var U, z, T, D;
        ((z = (U = e.audio).gong) == null || z.call(U, 0.55),
          (D = (T = e.audio).whoosh) == null || D.call(T, 0.9));
      }),
        s.burst(f, {
          n: a ? 10 : 26,
          speed: 9,
          up: 4,
          life: 0.7,
          size: 0.28,
          y: -0.8 * b,
          c0: ke,
          c1: i,
          grav: 3,
        }));
    }
    const A = W0(0, 0.12, v) * (1 - W0(0.6, 1.3, v)) * y;
    o && A > 0 && C5(1, f.x, f.y - 0.5, f.z, f.x, f.y + 16 * W0(0, 0.18, v), f.z, 3 * b, i, A, 0, n, 0.6);
    const w = W0(0.15, 0.75, v),
      C = 1 - W0(h - 0.8, h, v),
      M = (o ? 9.5 : 6.5) * b * (0.35 + 0.65 * w);
    if (
      (Za(
        5,
        f.x + d * 1.4 * b,
        f.y - 0.6 * b,
        f.z + p * 1.4 * b,
        0,
        1,
        0,
        M,
        0,
        i,
        w * C * y,
        0.5 + 0.5 * w,
        n,
        0,
      ),
      A5(f.x, f.y, f.z, (2 + 3 * (1 - w)) * b, i, 0.6 * C * y, 0.5),
      v >= u)
    ) {
      const U = v - u;
      if (
        (te(
          8,
          r,
          c,
          1,
          0,
          o ? 9 : 6,
          0,
          0,
          0,
          i,
          Math.min(1, U / 0.25),
          U,
          (1 - W0(h - u - 0.7, h - u, U)) * y,
          n,
        ),
        U < 0.6 && te(4, r, c, 1, 0, 1.5 + U * (o ? 26 : 18), 0.18, 0, 0, i, 1, -1, (1 - U / 0.6) * y, 0),
        o &&
          U > 0.12 &&
          U < 0.7 &&
          te(4, r, c, 1, 0, 1 + (U - 0.12) * 18, 0.1, 0, 0, ke, 1, -1, (1 - (U - 0.12) / 0.58) * 0.6 * y, 0),
        !m && !L)
      ) {
        ((m = !0),
          Cs(e, t.pos, 26, o ? 0.9 : 0.6, 0.3),
          R5(e, t.pos, i, o ? 2.5 : 1.5, 0.4),
          ce(e, t.pos, 34, () => {
            var T, D, P, E;
            ((D = (T = e.audio).quake) == null || D.call(T, 1),
              (E = (P = e.audio).boom) == null || E.call(P, 0.8));
          }),
          s.burst(Ul(r, 0, c), {
            n: a ? 12 : 30,
            speed: 10,
            up: 6,
            life: 0.7,
            size: 0.28,
            y: 0.3,
            c0: ke,
            c1: i,
            grav: 8,
          }));
        const z = a ? 6 : o ? 20 : 12;
        for (let T = 0; T < z; T++) {
          const D = (T / z) * ta + Z(-0.1, 0.1);
          di(
            s,
            r + Math.cos(D) * 2,
            0.3,
            c + Math.sin(D) * 2,
            Math.cos(D) * Z(7, 11),
            Z(0.5, 1.3),
            Math.sin(D) * Z(7, 11),
            Z(0.8, 1.2),
            2.6,
            0.45,
          );
        }
      }
      if (!L && U < 1.2 && Math.random() < B * (a ? 10 : 28)) {
        const z = Z(0, ta),
          T = Z(1, o ? 8 : 5);
        no(
          s,
          r + Math.cos(z) * T,
          0.1,
          c + Math.sin(z) * T,
          0,
          Z(1.5, 3),
          0,
          Z(0.6, 1),
          Z(0.12, 0.2),
          i,
          l,
          1,
          0.5,
          -0.4,
        );
      }
    }
    return !0;
  });
}
function Rw(e, t) {
  ye(t) &&
    e.after(0.08, () => {
      !ye(t) || e.fx.time - L5(t).p2At < 1.5 || T5(e, t, !1);
    });
}
let Cr = 0,
  _c = 0;
function Lw(e, t, o) {
  var d, p;
  if (!t.armsOut && t.flags & fe.ENRAGED) {
    t.armsOut = !0;
    try {
      (p = (d = t.model) == null ? void 0 : d.setArms) == null || p.call(d, !0);
    } catch {}
  }
  if (!ye(t) || !e.near(t.pos, 26)) return;
  const s = (t.flags & fe.ENRAGED) !== 0,
    a = e.fx,
    n = a.budget < 0.5,
    i = nl(t),
    l = $s(i),
    r = ca(i),
    c = t.grown || 1;
  if (((Cr += o * (s ? 5 : 2.5) * (n ? 0.6 : 1)), Cr >= 1))
    for (al(t, 'halo', br, 3.6, -0.4); Cr >= 1;) {
      Cr -= 1;
      const f = Z(0, ta),
        u = Z(0.4, 0.75) * c;
      no(
        a,
        br.x + Math.cos(f) * u,
        br.y + Math.sin(f) * u,
        br.z + Math.cos(f) * u * 0.3,
        Z(-0.2, 0.2),
        Z(0.4, 1),
        Z(-0.2, 0.2),
        Z(0.6, 1.1),
        Z(0.09, 0.14),
        l,
        r,
        1,
        0.4,
        -0.3,
      );
    }
  !s ||
    n ||
    ((_c += o * 4),
    _c >= 1 &&
      ((_c = 0),
      al(t, Math.random() < 0.5 ? 'fistR' : 'fistL', Mr, 1.6, 0.5),
      no(
        a,
        Mr.x + Z(-0.15, 0.15),
        Mr.y,
        Mr.z + Z(-0.15, 0.15),
        0,
        Z(0.6, 1.2),
        0,
        Z(0.35, 0.6),
        Z(0.1, 0.15),
        l,
        r,
        1,
        0.4,
        -0.4,
      )));
}
function Sw(e) {
  (M5(e),
    e.fx.addKeeper((t) => {
      (zt.g.setWarm(t), zt.a.setWarm(t));
    }));
}
const $w = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        enrage: Rw,
        kcells: vw,
        kdrop: zw,
        kfan: Cw,
        ksweep: Mw,
        phase: Aw,
        tick: Lw,
        warm: Sw,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  E5 = Math.PI,
  Qo = E5 * 2,
  Kd = { value: 0 },
  Vd = { value: 0 },
  lh = F0.map((e) => B0[e].rgb),
  fa = (e) => lh[e] || lh[4],
  ea = [2.4, 2.35, 2.2],
  Tw = [1, 0.58, 0.24],
  Ew = [0.32, 0.78, 0.62],
  Bw = [0.6, 1.3, 1.05],
  Dw = [1.6, 1.3, 0.62],
  Uw = [0.95, 0.2, 0.12],
  kw = [2.5, 1.85, 0.75],
  Ps = [0.34, 0.27, 0.21],
  Ar = new W(),
  D0 = new W(),
  Rr = { x: 0, y: 0, z: 0 },
  c0 = (e, t) => e + Math.random() * (t - e),
  B5 = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  it = (e, t, o) => {
    const s = B5((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  da = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Ii = (e, t, o) => ((Rr.x = e), (Rr.y = t), (Rr.z = o), Rr),
  xn = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  D5 = `
const vec3 INK = vec3(0.018, 0.012, 0.008);
const vec3 WHITE = ${xn(ea)};
const vec3 BRZ = ${xn(Tw)};
const vec3 VERD = ${xn(Ew)};
const vec3 VERD_L = ${xn(Bw)};
const vec3 PGOLD = ${xn(Dw)};
const vec3 VERM = ${xn(Uw)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
// an open palm, fingers up (+y), in units of about its height; the thumb on the side s
float palmSd(vec2 p, float s){
  float d = length((p - vec2(0.0, -0.12)) / vec2(0.3, 0.27)) - 1.0; d *= 0.27;
  d = min(d, sdCap(p, vec2(-0.2, 0.08), vec2(-0.25, 0.42), 0.07));
  d = min(d, sdCap(p, vec2(-0.07, 0.12), vec2(-0.08, 0.55), 0.075));
  d = min(d, sdCap(p, vec2(0.07, 0.12), vec2(0.08, 0.52), 0.075));
  d = min(d, sdCap(p, vec2(0.2, 0.06), vec2(0.24, 0.38), 0.065));
  d = min(d, sdCap(p, vec2(0.26 * s, -0.16), vec2(0.46 * s, 0.06), 0.075));
  return d;
}
`,
  U5 = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function Ow() {
  return new U0({
    ...U5,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: Kd, uLite: Vd },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) {
float hw = aB.y * 0.5 + 0.4, ext = aB.w > 0.0 ? aB.x * min(sin(aB.w), 1.0) + 0.4 : 0.0;
lo = vec2(-hw - (aB.z > 0.0 ? ext : 0.0), -0.6); hi = vec2(hw + (aB.z > 0.0 ? 0.0 : ext), aB.x + 0.5);
} else if (mode > 4.5 && mode < 5.5) {
float r = aB.y + 0.4, sw = max(r * sin(aB.x), 1.6);
lo = vec2(-sw, -1.6); hi = vec2(sw, r);
} else {
float R = mode < 1.5 ? aB.x + aB.y * 0.5 + 0.4 : mode < 2.5 ? aB.x + 0.3 : mode < 3.5 ? aB.x + aB.y + 0.4 : mode < 4.5 ? aB.x + 0.4 : aB.x + 1.2;
lo = vec2(-R); hi = vec2(R);
}
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${D5}

vec2 edge(float e){ return vec2(band(e + 0.14, 0.09), band(e - 0.03, 0.085)); }
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.82 + 0.18 * sin(uTime * (5.0 + 9.0 * u));
float last = smoothstep(0.75, 1.0, u);
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, sg = vB.z, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(a - len);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(0.0, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));
float rope = band(s, 0.13) * smoothstep(0.6, 1.0, a) * (1.0 - smoothstep(len - 3.2, len - 2.9, a));
float twist = 0.45 + 0.55 * smoothstep(-0.3, 0.6, sin((a * 1.0 + s * 3.0) * 7.0));
vec2 fp = vec2(s, a - (len - hw * 0.95)); float fd = length(fp), ff = fwidth(fd) + 1e-3;
float foot = 1.0 - smoothstep(hw * 0.9 - ff, hw * 0.9 + ff, fd), footR = band(fd - hw * 0.9, 0.06);
if (since < 0.0) {
float front = u * (len + 1.0);
float filled = inside * (1.0 - smoothstep(front - 1.0, front, a));
glow = C * (rimC * (0.6 + 0.45 * u) * pulse + filled * (0.05 + 0.07 * u + 0.1 * last) + footR * (0.3 + 0.4 * u)) + BRZ * rope * twist * (0.35 + 0.35 * u);
dark = inside * (0.3 + 0.24 * u) + rimD * 0.75 + rimC * 0.25 + foot * 0.2 + rope * 0.15;
} else {
glow = C * (0.17 * inside + rimC * 0.6 + footR * 0.5 + foot * 0.12) + BRZ * rope * twist * 0.35;
dark = inside * 0.38 + rimD * 0.6;

float d = length(vL), behind = atan(-sg * s, a);
if (vB.w > 0.0 && behind > 0.0) {
float wake = exp(-behind / vB.w * 3.0) * (1.0 - smoothstep(len - 0.2, len + 0.1, d)) * smoothstep(0.8, 2.0, d) * (1.0 - inS);
float n = uLite > 0.5 ? 0.6 : vnoise(vec2(d * 1.5, behind * 9.0) + seed);
glow += C * wake * 0.08 * n; dark += wake * 0.22 * n;
}
}
} else if (mode < 1.5) {

float rad = vB.x, hb = vB.y * 0.5, d = length(vL), x = d - rad, fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(hb - fd, hb + fd, abs(x));
float lead = band(x - hb + 0.12, 0.09), trail = band(x + hb - 0.08, 0.05), outl = band(x - hb - 0.05, 0.07), inl = band(x + hb + 0.04, 0.05);
float ang = atan(vL.y, vL.x), N = max(floor(6.2831853 * rad / 1.2), 6.0);
float cell = ang / 6.2831853 * N + seed, fc = fract(cell) - 0.5;
float stud = 1.0 - smoothstep(0.17, 0.25, length(vec2(fc * 6.2831853 * max(rad, 0.01) / N, x + hb * 0.15)));
glow = C * (lead * 1.0 + trail * 0.3 + inside * 0.17 + stud * 0.45) + WHITE * lead * 0.18;
dark = inside * 0.42 + outl * 0.65 + inl * 0.35 + stud * 0.2;
} else if (mode < 2.5) {

float R = vB.x, beat = vB.y, d = length(vL), q = d / R, fq = fwidth(q) + 1e-3;
float inside = 1.0 - smoothstep(1.0 - fq, 1.0 + fq, q);
float ang = atan(vL.y, vL.x);
float rim = band(q - 0.96, 0.035) + band(q - 0.84, 0.015) + band(q - 0.5, 0.012) * 0.7;
float N = 12.0, c = fract(ang / 6.2831853 * N + 0.5) - 0.5;
float studs = 1.0 - smoothstep(0.045, 0.07, length(vec2(c * 6.2831853 / N * q, q - 0.68)));
float cz = (abs(fract(q * 3.5 + seed) - 0.5) - 0.25) * 0.22;
float crack = band((ang - seed - cz) * q, 0.012) * step(0.14, q) * step(q, 0.97);
float clap = 1.0 - smoothstep(0.1, 0.13, q);
float ripple = band(q - 0.15 - (1.0 - beat) * 0.82, 0.03) * step(0.05, beat) * inside;
glow = C * (rim * 0.6 + studs * (0.35 + 0.65 * beat) + crack * (0.6 + 1.2 * beat) + clap * 0.3 + ripple * 0.55 + inside * 0.04 * beat) + VERD_L * rim * 0.2;
dark = inside * 0.32 + rim * 0.2 + studs * 0.1;
} else if (mode < 3.5) {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.05, 0.06);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.35, fract(ang / 6.2831853 * vB.z - uTime * 0.12)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.5 + 0.3 * u) + inside * vB.w * 0.05);
dark = line * dash * 0.3 + ln2 * dash * 0.5 + inside * vB.w * 0.2;
} else if (mode < 4.5) {

float h = vB.x; vec2 q = abs(vL); float m = max(q.x, q.y), fm = fwidth(m) + 1e-3;
float inside = 1.0 - smoothstep(h - fm, h + fm, m);
vec2 e = edge(m - h);
float inlay = band(m - h + 0.45, 0.06) + band(m - h * 0.64, 0.035) * 0.5;
float d = length(vL), sr = h * (0.5 + 0.4 * u), fd = fwidth(d) + 1e-3;
float sh = 1.0 - smoothstep(sr - 0.5, sr + fd, d), srim = band(d - sr, 0.07);
if (since < 0.0) {
glow = C * (e.x * (0.6 + 0.45 * u) * pulse + inlay * (0.3 + 0.45 * u) + inside * (0.02 + 0.035 * u + 0.06 * last) + srim * (0.25 + 0.5 * u));
dark = inside * (0.16 + 0.18 * u) + e.y * 0.75 + e.x * 0.2 + sh * (0.12 + 0.38 * u);
} else {
float k = exp(-since * 5.0);
float ang = atan(vL.y, vL.x);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(ang * 3.0, d * 0.8) + seed);
float cr = band(sin(ang * 5.0 + seed * 3.0 + n * 2.5) * d * 0.35, 0.05) * smoothstep(0.6, 1.5, d) * inside;
float h2 = exp(-since * 2.2);
glow = (C * (0.32 * k + 0.04 * exp(-since * 1.5)) + WHITE * 0.22 * k * (1.0 - smoothstep(0.0, h, d))) * inside + C * cr * 0.7 * h2 + C * inlay * 0.35 * exp(-since * 3.0);
dark = inside * 0.32 * exp(-since * 1.4) + cr * 0.45 * h2 + e.y * 0.5 * exp(-since * 3.0);
}
} else if (mode < 5.5) {

float a = vB.x, r = vB.y, d = length(vL), fd = fwidth(d) + 1e-3;
float ang = atan(vL.x, vL.y), aa = abs(ang);
float e = aa < a ? -d * sin(min(a - aa, 1.5707)) : d * sin(min(aa - a, 1.5707));
if (aa > a + 1.5707) e = d;
float fe = fwidth(e) + 1e-3;
float inAng = 1.0 - smoothstep(-fe, fe, e);
float inR = 1.0 - smoothstep(r - fd, r + fd, d);
float near = 1.0 - smoothstep(1.2 - fd, 1.2 + fd, d);
float inside = max(inAng * inR, near);
vec2 eS = edge(e), eR = edge(d - r);
float front2 = step(0.0, cos(ang));
float rimC = max(eS.x * inR * front2, eR.x * inAng), rimD = max(eS.y * step(d, r + 0.1) * front2, eR.y * step(e, 0.1));
float arcs = band(fract(d * 0.36 - uTime * (0.8 + 1.4 * u) - seed) - 0.5, 0.07) * smoothstep(2.6, 3.6, d) * inAng * inR;

vec2 pl = vec2(vL.x + 0.85, vL.y - 2.0) / 1.5, pr = vec2(vL.x - 0.85, vL.y - 2.0) / 1.5;
float pd = min(palmSd(pl, 1.0), palmSd(pr, -1.0)) * 1.5;
float pf = fwidth(pd) + 1e-3;
float print = 1.0 - smoothstep(-pf, pf, pd), pline = band(pd + 0.05, 0.04);
if (since < 0.0) {
float front = u * (r + 1.0);
float filled = inside * (1.0 - smoothstep(front - 0.9, front, d));
glow = C * (rimC * (0.6 + 0.45 * u) * pulse + filled * (0.05 + 0.07 * u + 0.1 * last) + arcs * filled * (0.3 + 0.35 * u) + pline * (0.5 + 0.5 * u));
dark = inside * (0.28 + 0.22 * u) + rimD * 0.75 + rimC * 0.25 + print * 0.35;
} else {
float sw = since * 40.0;
float wave = inside * exp(-pow((d - sw) * 1.1, 2.0)) * step(since, 0.4);
float k = exp(-since * 5.0);
glow = (C * (0.16 * k + 0.05 * exp(-since * 1.5)) + C * arcs * 0.25 * k) * inside + C * pline * 0.5 * exp(-since * 2.0) + (WHITE * 0.2 + C * 0.15) * wave;
dark = inside * 0.38 * exp(-since * 1.3) + rimD * 0.45 * exp(-since * 3.0) + print * 0.35 * exp(-since * 1.5) + wave * 0.15;
}
} else {

float R = vB.x, span = vB.y, sg = vB.z, d = length(vL);
float ang = atan(vL.x, vL.y) * sg;
float x = ang * R, y = d - R;
float inArc = smoothstep(-0.05, 0.3, ang) * (1.0 - smoothstep(span - 0.35, span, ang));
float inB = 1.0 - smoothstep(0.62, 0.72, abs(y));
float ch = band(fract((x + abs(y) * 0.8) / 1.8 - uTime * 1.2) - 0.5, 0.17);
float m = ch * inB * inArc;
glow = C * m * (0.45 + 0.35 * u);
dark = m * 0.4;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function qw() {
  return new U0({
    ...U5,
    uniforms: { uTime: Kd, uLite: Vd },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vSz;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if ((kind > 0.5 && kind < 1.5) || kind > 3.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else { side = cross(axis, normalize(cameraPosition - P)); side = length(side) > 1e-4 ? normalize(side) : camR; }
vUv = position.xy; vC = aC; vE = aE; vSz = vec2(wid, len);
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vSz;
${xt}
${D5}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {


float W = vSz.x * 0.5, L = vSz.y;
float px = (vUv.x * 2.0 - 1.0) * W, v = vUv.y, py = v * L;
float sh = sqrt(clamp((v - 0.1) / 0.13, 0.0, 1.0));
float r = W * (0.5 * sh + 0.16 * smoothstep(0.22, 0.86, v) + 0.24 * pow(smoothstep(0.8, 1.0, v), 2.0));
float fx = fwidth(px) + 1e-3;
float body = (1.0 - smoothstep(r - fx, r + fx, abs(px))) * step(0.1, v) * (1.0 - smoothstep(0.985, 0.995, v));
float loopD = abs(length(vec2(px, py - L * 0.065)) - L * 0.05);
float loop = 1.0 - smoothstep(L * 0.018, L * 0.018 + fx, loopD);
float n = clamp(abs(px) / max(r, 1e-3), 0.0, 1.0);
float shade = 0.5 + 0.5 * sqrt(1.0 - n * n);
float spec = exp(-pow((px / max(r, 1e-3) + 0.42) * 4.0, 2.0)) * body;
float bands = (band(v - 0.42, 0.01) + band(v - 0.7, 0.01)) * body;
float lip = smoothstep(0.88, 0.9, v) * body;
vec2 sg = vec2(px / (W * 0.2), (v - 0.33) / 0.05);
float studs = (1.0 - smoothstep(0.22, 0.32, length(fract(sg + vec2(0.5 * step(0.5, fract(floor(sg.y) * 0.5)), 0.0)) - 0.5))) * step(abs(v - 0.33), 0.07) * step(abs(px), r * 0.85) * body;
float cx = W * (0.16 + 0.1 * (abs(fract(v * 4.0 + seed) - 0.5) * 4.0 - 1.0));
float crack = band(px - cx, W * 0.035) * step(0.24, v) * step(v, 0.95);
float edgeL = body * smoothstep(0.7, 1.0, n);
float halo = (1.0 - body) * exp(-max(abs(px) - r, 0.0) / W * 7.0) * step(0.1, v) * step(v, 1.0);
col = VERD * shade * 0.6 * body + VERD_L * spec * 0.3 + PGOLD * (bands * 0.6 + lip * 0.7 + studs * 0.55) + PGOLD * loop * 0.7
+ C * crack * (0.9 + 1.6 * u) + C * (edgeL * (0.15 + 0.4 * ex) + halo * 0.15);
a = (body * (1.0 - 0.55 * ex) + loop * 0.9) * 0.97;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else if (kind < 2.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float cord = 1.0 - smoothstep(0.7 - fx, 0.7 + fx, abs(x));
float tw = 0.5 + 0.5 * sin((v * vSz.y / max(vSz.x, 1e-3) * 2.2 + x * 1.3) * 3.1416);
col = VERM * (0.3 + 0.5 * tw) * cord * (1.0 - 0.4 * x * x) + C * cord * 0.05;
a = cord * 0.95;
} else if (kind < 3.5) {
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 3.0 + seed, v * 9.0 - uTime * 8.0));
float core = exp(-x * x * 22.0), soft = exp(-x * x * 3.5);
float ends = smoothstep(0.0, 0.05, v) * (1.0 - smoothstep(1.0 - max(ex, 0.05), 1.0, v));
col = (WHITE * core * 0.6 + C * (core * 0.8 + soft * 0.4 * (0.5 + n))) * ends;
} else {

vec2 p = (vUv - 0.5) * vec2(1.1, 1.3) + vec2(0.0, 0.1);
float d = palmSd(p, ex), fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.02, 0.02);
float halo = (1.0 - body) * exp(-max(d, 0.0) * 14.0);
col = C * (body * 0.3 + halo * 0.45) + WHITE * rim * 0.8 + PGOLD * body * 0.3;
a = body * 0.4 + rim * 0.3;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function Pw() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let rh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = Pw()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const Ct = { g: null, a: null, jobs: [], driver: null };
function k5(e) {
  (Ct.g || ((Ct.g = new rh(Ow(), 48, 5)), (Ct.a = new rh(qw(), 64, 12, ['aP', 'aD', 'aC', 'aE']))),
    Ct.g.attach(e.scene),
    Ct.a.attach(e.scene));
}
function _w(e, t) {
  (k5(e),
    Ct.jobs.push(t),
    (!Ct.driver || !e.fx.effects.includes(Ct.driver)) && (Ct.driver = e.fx.add({ update: (o) => Iw(e, o) })));
}
function Iw(e, t) {
  ((Kd.value = e.fx.time), (Vd.value = da(e) === 'low' ? 1 : 0), Ct.g.begin(), Ct.a.begin());
  for (let o = Ct.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = Ct.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] bellMonk', a);
    }
    s || Ct.jobs.splice(o, 1);
  }
  return (Ct.g.end(), Ct.a.end(), Ct.jobs.length ? !0 : ((Ct.driver = null), !1));
}
function Xa(e, t, o, s) {
  let a = 0,
    n = -1;
  _w(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Ro(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = Ct.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function V1(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = Ct.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const kl = (e, t, o, s, a, n, i = 0) => V1(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function Yd(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  const u = a - t,
    h = n - o,
    x = i - s,
    m = Math.hypot(u, h, x);
  m < 0.001 || V1(e, t, o, s, u / m, h / m, x / m, m, l, r, c, d, p, f);
}
function O5(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  const u = Math.hypot(s, a, n) || 1;
  V1(0, e, t, o, s / u, a / u, n / u, i, l, r, c, d, p, f);
}
const Nw = (e, t, o, s, a, n, i, l, r, c, d = 0.3) => Yd(3, e, t, o, s, a, n, i, l, r, 0, c, d),
  Fw = (e, t, o, s, a, n, i, l) => Yd(2, e, t, o, s, a, n, 0.3, i, l, 0, 0, 0),
  ss = (e) => !!e && !e.dead;
function Qd(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  o.set(0, -99, 0);
  try {
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o);
  } catch {
    o.set(0, -99, 0);
  }
  if (!(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
const Ja = (e, t) => Qd(e, 'bell', t, 3, -1);
function Be(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const Ol = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  Oa = (e, t, o, s, a, n, i, l, r, c = 0.45) =>
    e.smoke.emit(
      t,
      o,
      s,
      a,
      n,
      i,
      l,
      r * 0.5,
      r * 1.6,
      Ps,
      [Ps[0] * 0.8, Ps[1] * 0.8, Ps[2] * 0.8],
      c,
      2.6,
      -0.3,
    ),
  ch = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Y1 = (e) => Math.max(0, F0.indexOf(e.el));
function ql(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const as = (e, t, o) => {
    var s, a;
    ss(e) && ((a = (s = e.model) == null ? void 0 : s.play) == null || a.call(s, t, o));
  },
  fh = new Map(),
  tn = (e) => {
    let t = fh.get(e.id);
    return (t || ((t = { bondAt: -9, flare: -9 }), fh.set(e.id, t)), t);
  };
function gw(e, t, o) {
  const { fx: s } = e,
    a = fa(t.el),
    n = t.t,
    i = da(e) === 'low',
    l = { x: t.x, y: 0, z: t.z },
    r = t.r / t.speed,
    c = n + (t.n - 1) * t.gap + r,
    d = Array.from({ length: t.n }, () => Math.random() * 30),
    p = c0(0, Qo),
    f = new Array(t.n).fill(!1);
  (as(o, 'castUp', n + 0.15),
    Be(e, l, 24, () => {
      var x, m;
      (m = (x = e.audio).mantra) == null || m.call(x, 0.35);
    }));
  let u = 0,
    h = 0;
  Xa(e, o, c + 0.4, (x, m, v, y) => {
    const B = Math.min(1, x / n),
      L = (1 - it(c, c + 0.4, x)) * m;
    Ro(3, t.x, t.z, 1, 0, t.r, 0.08, 36, 0, a, B, -1, Math.min(1, x / 0.2) * 0.7 * L, 0);
    let b = x < n ? (0.2 + 0.2 * Math.sin(x * (10 + 24 * B))) * B : 0;
    for (let w = 0; w < t.n; w++) {
      const C = x - n - w * t.gap;
      C >= 0 && (b = Math.max(b, Math.exp(-C * 4)));
    }
    const A = n + (t.n - 1) * t.gap + 0.7;
    (Ro(2, t.x, t.z, 1, 0, 3.4, b, 0, 0, a, B, -1, Math.min(1, x / 0.2) * (1 - it(A, A + 0.4, x)) * m, p),
      !y && x < n && (h += v * (3 + 8 * B)) >= 1 && ((h = 0), e.near(l, 18) && s.addShake(0.03 + 0.05 * B)),
      ss(o) && (Ja(o, D0), kl(D0.x, D0.y, D0.z, 1.2 + 2.6 * b, a, (0.25 + 0.5 * b) * m, b)));
    for (let w = 0; w < t.n; w++) {
      const C = x - n - w * t.gap;
      if (C < 0) continue;
      f[w] ||
        ((f[w] = !0),
        y ||
          (w > 0 && as(o, 'attack', 0.4),
          (tn(o || {}).flare = e.fx.time),
          s.burst(Ii(t.x, 0, t.z), {
            n: i ? 4 : 9,
            speed: 5,
            up: 3,
            life: 0.4,
            size: 0.2,
            y: 0.3,
            c0: ea,
            c1: a,
          }),
          ql(e, l, 16, w === 0 ? 0.4 : 0.25),
          Be(e, l, 24, () => {
            var $, U, z, T, D, P;
            w === 0
              ? ((U = ($ = e.audio).gong) == null || U.call($, 0.8),
                (T = (z = e.audio).quake) == null || T.call(z, 0.3))
              : (P = (D = e.audio).bellRing) == null || P.call(D, 0.75);
          })));
      const M = C * t.speed;
      if (M > t.r) continue;
      const R = (1 - 0.4 * it(t.r * 0.7, t.r, M)) * Math.min(1, M / 0.6 + 0.3) * m;
      if ((Ro(1, t.x, t.z, 1, 0, M, t.band, 0, 0, a, 1, 0, R, d[w]), !y))
        for (u += v * (i ? 5 : 12) * Math.min(1, M / 4); u >= 1;) {
          u -= 1;
          const $ = c0(0, Qo),
            U = M + t.band * 0.3,
            z = t.x + Math.cos($) * U,
            T = t.z + Math.sin($) * U;
          Math.random() < 0.5
            ? Oa(s, z, 0.25, T, Math.cos($) * 2.5, c0(0.4, 1), Math.sin($) * 2.5, c0(0.4, 0.7), 1.2, 0.3)
            : Ol(
                s,
                z,
                0.15,
                T,
                Math.cos($) * 2,
                c0(1, 2.4),
                Math.sin($) * 2,
                c0(0.3, 0.5),
                c0(0.1, 0.16),
                ea,
                a,
                1,
                1,
                0,
              );
        }
    }
    return !0;
  });
}
function Hw(e, t, o) {
  const { fx: s } = e,
    a = fa(t.el),
    n = t.t,
    i = t.n || 1,
    l = t.dur,
    r = t.len,
    c = t.w,
    d = t.turn >= 0 ? 1 : -1,
    p = da(e) === 'low',
    f = { x: t.x, y: 0, z: t.z },
    u = 3,
    h = Math.max(2.2, c),
    x = 1.25,
    m = Array.from({ length: i }, () => Math.random() * 20),
    v = ss(o) ? Ja(o, new W()) : new W(t.x, 3, t.z),
    y = new W(t.x, 1.6, t.z);
  (as(o, 'cast', n),
    Be(e, f, 24, () => {
      var w, C, M, R;
      ((C = (w = e.audio).clank) == null || C.call(w, 0.5),
        (R = (M = e.audio).bellRing) == null || R.call(M, 0.25));
    }));
  let B = !1,
    L = !1,
    b = 0,
    A = 0;
  Xa(e, o, n + l + 0.6, (w, C, M, R) => {
    const $ = w - n,
      U = Math.min(1, w / n),
      z = B5($ / l),
      T = t.turn * z,
      D = Math.min(1, w / 0.12) * (1 - it(l, l + 0.35, $)) * C;
    (Ro(3, t.x, t.z, 1, 0, r, 0.07, 40, 0, a, U, -1, D * ($ < 0 ? 0.6 : 0.4), 0),
      !B &&
        $ >= 0 &&
        !R &&
        ((B = !0),
        as(o, 'spin', l + 0.15),
        Be(e, f, 26, () => {
          var E, k, S, q;
          ((k = (E = e.audio).whoosh) == null || k.call(E, 1.2),
            (q = (S = e.audio).bellRing) == null || q.call(S, 0.4));
        })),
      ss(o) && Qd(o, 'weaponTip', y, 1.6, 0.6));
    const P = $ < 0 ? 0 : 0.6 * Math.min(1, $ / 0.2);
    for (let E = 0; E < i; E++) {
      const k = t.a0 + T + (E / i) * Qo,
        S = Math.cos(k),
        q = Math.sin(k);
      (Ro(0, t.x, t.z, S, q, r, c, d, P, a, U, $, D, m[E]),
        $ < 0 && Ro(6, t.x, t.z, S, q, r * 0.62, 1, d, 0, a, U, -1, D * it(0.1, 0.4, w), m[E]));
      const F = r - u;
      let O = t.x + S * F,
        _ = x,
        N = t.z + q * F,
        I = S,
        g = -0.08,
        H = q;
      if ($ < 0) {
        const G = it(0.05, n * 0.7, w);
        ((O = v.x + (O - v.x) * G),
          (_ = v.y + (x - v.y) * G + Math.sin(G * E5) * 1.2),
          (N = v.z + (N - v.z) * G));
        const V = it(n * 0.35, n * 0.8, w),
          X = d * 0.12 * Math.sin(w * 9) * it(n * 0.6, n, w),
          Q = Math.cos(k + X),
          e0 = Math.sin(k + X);
        ((I = Q * V), (g = -(1 - V) - 0.08 * V), (H = e0 * V));
      } else {
        const G = -d * 0.12,
          V = Math.cos(k + G),
          X = Math.sin(k + G);
        ((I = V), (H = X));
      }
      const j = D * ($ < 0 ? it(0, 0.15, w) : 1);
      (O5(O, _, N, I, g, H, u, h, a, j, $ < 0 ? U * 0.5 : 0.8, m[E], 0.3),
        Fw(y.x, y.y, y.z, O, _ + 0.05, N, a, j));
    }
    if (R) return !0;
    if ($ >= 0 && $ < l)
      for (
        (A += M * 3) >= 1 &&
          ((A = 0),
          Be(e, f, 20, () => {
            var E, k;
            return (k = (E = e.audio).whoosh) == null ? void 0 : k.call(E, 0.9);
          })),
          b += M * (p ? 10 : 26);
        b >= 1;
      ) {
        b -= 1;
        const E = t.a0 + T - d * c0(0, 0.25),
          k = c0(r - u, r),
          S = t.x + Math.cos(E) * k,
          q = t.z + Math.sin(E) * k,
          F = -Math.sin(E) * d,
          O = Math.cos(E) * d;
        Math.random() < 0.55
          ? Oa(s, S, 0.25, q, F * c0(1, 3), c0(0.4, 1.2), O * c0(1, 3), c0(0.4, 0.7), 1.4, 0.35)
          : Ol(
              s,
              S,
              0.4,
              q,
              F * c0(2, 5),
              c0(1, 2.5),
              O * c0(2, 5),
              c0(0.3, 0.5),
              c0(0.1, 0.16),
              ea,
              a,
              1,
              1.2,
              6,
              1,
            );
      }
    else if ($ >= l && !L) {
      L = !0;
      const E = t.a0 + t.turn,
        k = t.x + Math.cos(E) * (r - u * 0.5),
        S = t.z + Math.sin(E) * (r - u * 0.5);
      if (!p)
        for (let q = 0; q < 5; q++)
          Oa(s, k + c0(-1, 1), 0.3, S + c0(-1, 1), c0(-1, 1), c0(0.4, 1), c0(-1, 1), c0(0.5, 0.8), 1.6, 0.35);
      Be(e, f, 22, () => {
        var q, F;
        return (F = (q = e.audio).clank) == null ? void 0 : F.call(q, 0.6);
      });
    }
    return !0;
  });
}
const dh = 0.32;
function Ww(e, t, o) {
  const { fx: s } = e,
    a = fa(t.el),
    n = t.t,
    i = t.half,
    l = da(e) === 'low',
    r = i * 1.3,
    c = r * 1.15,
    d = t.cells.map(([h, x]) => ({ x: h, z: x, seed: Math.random() * 20 }));
  (as(o, 'castUp', n + 0.2),
    Be(e, Ii(t.x, 0, t.z), 24, () => {
      var h, x;
      (x = (h = e.audio).bellRing) == null || x.call(h, 0.3);
    }));
  let p = !1,
    f = 0,
    u = null;
  Xa(e, o, n + 1.1, (h, x, m, v) => {
    const y = h - n,
      B = Math.min(1, h / n);
    y >= 0 && u === null && (u = !!e.floorRun);
    const L = Math.min(1, h / 0.1) * (1 - it(0.2, 0.75, y)) * (u ? 1 - it(0, 0.2, y) : 1) * x;
    for (const b of d) {
      Ro(4, b.x, b.z, 1, 0, i, 0, 0, 0, a, B, y, L, b.seed);
      const A = h - (n - dh);
      if (A < 0 || u) continue;
      const w = Math.min(1, A / dh),
        C = y < 0 ? 11 * (1 - w * w) : 0,
        M = Math.min(1, A / 0.08) * (y < 0 ? 1 : 1 - it(0.08, 0.4, y)) * x,
        R = y > 0 ? -0.6 * it(0.1, 0.5, y) : 0;
      O5(
        b.x,
        C + c + R,
        b.z,
        0,
        -1,
        0,
        c,
        r,
        a,
        M * (l ? 0.8 : 1),
        y < 0 ? 0.6 : 1,
        b.seed,
        y < 0 ? 0.2 : 0.2 + 0.6 * it(0, 0.4, y),
      );
    }
    if (v) return !0;
    if (y < 0)
      for (f += m * (l ? 5 : 12) * B; f >= 1;) {
        f -= 1;
        const b = d[(Math.random() * d.length) | 0];
        Ol(
          s,
          b.x + c0(-i, i) * 0.7,
          c0(4, 7),
          b.z + c0(-i, i) * 0.7,
          0,
          -c0(3, 5),
          0,
          0.6,
          c0(0.08, 0.12),
          Ps,
          Ps,
          0.7,
          0,
          6,
          1,
        );
      }
    else if (!p && !u) {
      ((p = !0),
        (tn(o || {}).flare = e.fx.time),
        Be(e, Ii(t.x, 0, t.z), 28, () => {
          var b, A, w, C, M, R;
          ((A = (b = e.audio).boom) == null || A.call(b, 0.7),
            (C = (w = e.audio).bellRing) == null || C.call(w, 0.9),
            (R = (M = e.audio).quake) == null || R.call(M, 0.35));
        }));
      for (const b of d) {
        const A = Ii(b.x, 0, b.z),
          w = l ? 4 : 10;
        for (let C = 0; C < w; C++) {
          const M = (C / w) * Qo + c0(0, 0.4);
          Oa(
            s,
            b.x + Math.cos(M) * i * 0.75,
            0.3,
            b.z + Math.sin(M) * i * 0.75,
            Math.cos(M) * c0(3, 6),
            c0(0.3, 1),
            Math.sin(M) * c0(3, 6),
            c0(0.5, 0.9),
            2,
            0.4,
          );
        }
        (s.burst(A, {
          n: l ? 5 : 12,
          speed: 7,
          up: 4,
          life: 0.45,
          size: 0.2,
          y: 0.3,
          c0: ea,
          c1: a,
          grav: 9,
        }),
          ql(e, A, i + 1.5, 0.5, 0.15));
      }
    }
    return !0;
  });
}
function jw(e, t, o) {
  const { fx: s } = e,
    a = fa(t.el),
    n = t.t,
    i = da(e) === 'low',
    l = { x: t.x, y: 0, z: t.z },
    r = Math.random() * 30,
    c = Math.hypot(t.dx, t.dz) || 1,
    d = t.dx / c,
    p = t.dz / c;
  (as(o, 'cast', n - 0.15),
    e.after(Math.max(0, n - 0.2), () => as(o, 'attack', 0.45)),
    Be(e, l, 24, () => {
      var u, h, x, m;
      ((h = (u = e.audio).palm) == null || h.call(u), (m = (x = e.audio).mantra) == null || m.call(x, 0.25));
    }));
  let f = !1;
  Xa(e, o, n + 1.2, (u, h, x, m) => {
    const v = u - n,
      y = Math.min(1, u / n),
      B = Math.min(1, u / 0.1) * (1 - it(0.5, 1.2, v)) * h;
    if (
      (Ro(5, t.x, t.z, d, p, t.a, t.r, 0, 0, a, y, v, B, r),
      ss(o) &&
        (Ja(o, D0),
        kl(D0.x, D0.y, D0.z, 1.2 + 1.8 * y, a, (0.25 + 0.4 * y) * h * (v < 0 ? 1 : 1 - it(0, 0.4, v)), y)),
      v >= 0)
    ) {
      const L = it(0, 0.35, v),
        b = (1 - it(0.25, 0.55, v)) * h;
      for (const A of [-1, 1]) {
        const w = A * t.a * 0.4,
          C = Math.cos(w),
          M = Math.sin(w),
          R = d * C - p * M,
          $ = p * C + d * M,
          U = 1.6 + (t.r * 0.8 - 1.6) * L,
          z = 1.8 + 2.4 * L;
        V1(4, t.x + R * U, 1.2 + z * 0.45, t.z + $ * U, 0, 1, 0, z, z, a, b, 0, r, -A);
      }
      if (!f && !m) {
        ((f = !0),
          (tn(o || {}).flare = e.fx.time),
          ql(e, l, t.r + 2, 0.45, 0.12),
          Be(e, l, 24, () => {
            var w, C, M, R, $, U;
            ((C = (w = e.audio).palmHit) == null || C.call(w),
              (R = (M = e.audio).boom) == null || R.call(M, 0.45),
              (U = ($ = e.audio).whoosh) == null || U.call($, 1));
          }));
        const A = i ? 10 : 24;
        for (let w = 0; w < A; w++) {
          const C = c0(-t.a, t.a),
            M = c0(1.5, t.r),
            R = c0(4, 9),
            $ = Math.cos(C),
            U = Math.sin(C),
            z = d * $ - p * U,
            T = p * $ + d * U;
          Ol(
            s,
            t.x + z * M,
            c0(0.2, 1),
            t.z + T * M,
            z * R,
            c0(0.5, 2),
            T * R,
            c0(0.3, 0.6),
            c0(0.12, 0.2),
            ea,
            a,
            1,
            2,
            2,
          );
        }
        if (!i)
          for (let w = 0; w < 6; w++) {
            const C = c0(-t.a, t.a) * 0.8,
              M = c0(3, t.r - 1),
              R = Math.cos(C),
              $ = Math.sin(C),
              U = d * R - p * $,
              z = p * R + d * $;
            Oa(s, t.x + U * M, 0.3, t.z + z * M, U * 4, c0(0.3, 0.8), z * 4, c0(0.5, 0.9), 1.8, 0.35);
          }
      }
    }
    return !0;
  });
}
function Gw(e, t, o) {
  if (!ss(o)) return;
  const { fx: s } = e,
    a = fa(Y1(o)),
    n = da(e) === 'low',
    i = o.pos.x,
    l = o.pos.z,
    r = c0(0, Qo);
  (as(o, 'castUp', 0.9),
    Be(e, o.pos, 30, () => {
      var d, p;
      (p = (d = e.audio).golem) == null || p.call(d);
    }));
  let c = !1;
  Xa(e, o, 1.8, (d, p, f, u) => {
    if (!c && d > 0.55 && !u) {
      ((c = !0),
        (tn(o).flare = e.fx.time),
        as(o, 'attack', 0.5),
        ql(e, o.pos, 20, 0.55, 0.15),
        Be(e, o.pos, 30, () => {
          var v, y, B, L;
          ((y = (v = e.audio).gong) == null || y.call(v, 1),
            (L = (B = e.audio).quake) == null || L.call(B, 0.5));
        }));
      const m = n ? 8 : 16;
      for (let v = 0; v < m; v++) {
        const y = (v / m) * Qo;
        Oa(
          s,
          i + Math.cos(y) * 2,
          0.3,
          l + Math.sin(y) * 2,
          Math.cos(y) * 7,
          c0(0.4, 1.2),
          Math.sin(y) * 7,
          c0(0.6, 1),
          2.2,
          0.45,
        );
      }
      s.burst(Ii(i, 0, l), {
        n: n ? 10 : 22,
        speed: 8,
        up: 4,
        life: 0.6,
        size: 0.24,
        y: 0.3,
        c0: ea,
        c1: a,
        grav: 8,
      });
    }
    const h = d - 0.55,
      x = h < 0 ? 0.3 * it(0, 0.55, d) : Math.exp(-h * 2.5);
    return (
      Ro(
        2,
        i,
        l,
        1,
        0,
        3.4 + 1.4 * it(0.5, 0.8, d),
        x,
        0,
        0,
        a,
        1,
        -1,
        Math.min(1, d / 0.2) * (1 - it(1.2, 1.8, d)) * p,
        r,
      ),
      h > 0 && h < 0.7 && Ro(3, i, l, 1, 0, 2 + h * 18, 0.14, 0, 0, a, 1, -1, (1 - h / 0.7) * p, 0),
      ss(o) && (Ja(o, D0), kl(D0.x, D0.y, D0.z, 1.5 + 4 * x, a, 0.6 * p, x)),
      !0
    );
  });
}
function Kw(e, t, o) {
  if (!ss(o)) return;
  const { fx: s } = e,
    a = tn(o);
  ((a.bondAt = e.fx.time), (a.flare = e.fx.time));
  const n = da(e) === 'low',
    i = fa(Y1(o)),
    l = o.pos.x,
    r = o.pos.z,
    c = Array.from({ length: n ? 3 : 6 }, () => ({
      a: c0(0, Qo),
      r: c0(1.2, 2.6),
      y: c0(4.5, 6.5),
      l: c0(1.4, 2.4),
      tilt: c0(-0.6, 0.6),
      ph: c0(0, Qo),
      d: c0(0, 0.4),
    }));
  (Be(e, o.pos, 30, () => {
    var d, p, f, u;
    ((p = (d = e.audio).shimmer) == null || p.call(d),
      (u = (f = e.audio).bellRing) == null || u.call(f, 0.35));
  }),
    Xa(e, o, 2.6, (d, p, f, u) => {
      for (const h of c) {
        const x = Math.max(0, d - h.d),
          m = h.y - x * 2,
          v = Math.sin(x * 2.5 + h.ph) * 0.4;
        if (m < 0.1) continue;
        const y = l + Math.cos(h.a) * h.r + v,
          B = r + Math.sin(h.a) * h.r,
          L = it(0, 0.3, x) * Math.min(1, m / 1.2) * p;
        Yd(
          3,
          y - h.l * 0.5 * Math.cos(h.tilt),
          m - h.l * 0.5 * Math.sin(h.tilt),
          B,
          y + h.l * 0.5 * Math.cos(h.tilt),
          m + h.l * 0.5 * Math.sin(h.tilt),
          B,
          0.22,
          kw,
          L * 0.7,
          0,
          h.ph,
          0.4,
        );
      }
      if (
        (Ja(o, D0),
        kl(D0.x, D0.y, D0.z, 1.4 + 2.4 * Math.exp(-d * 2.5), i, (1 - it(1.6, 2.4, d)) * 0.7 * p, 0.8),
        !u && d < 1.4 && Math.random() < (n ? 0.35 : 0.8))
      ) {
        Qd(o, 'chest', Ar, 2.6, 0.3);
        const h = c0(0, Qo),
          x = c0(1.6, 2.8);
        Ol(
          s,
          Ar.x + Math.cos(h) * x,
          Ar.y + c0(-0.8, 0.8),
          Ar.z + Math.sin(h) * x,
          -Math.cos(h) * x * 2,
          c0(-0.3, 0.3),
          -Math.sin(h) * x * 2,
          0.5,
          c0(0.14, 0.2),
          i,
          ea,
          0.8,
          0.3,
        );
      }
      return !0;
    }));
}
function Vw(e, t) {
  if (!ss(t)) return;
  const { fx: o } = e,
    s = fa(Y1(t)),
    a = da(e) === 'low',
    n = t.pos.x,
    i = t.pos.z,
    l = Math.random() * 20,
    r = tn(t),
    c = e.fx.time - r.bondAt < 0.5 ? 0.4 : 0;
  as(t, 'castUp', 0.9 + c);
  let d = !1;
  Xa(e, t, c + 1.4, (p, f, u, h) => {
    const x = p - c;
    if (x < 0) return !0;
    if (!d && !h) {
      ((d = !0),
        (r.flare = e.fx.time),
        ql(e, t.pos, 20, 0.5, 0.15),
        Be(e, t.pos, 30, () => {
          var y, B, L, b;
          ((B = (y = e.audio).gong) == null || B.call(y, 0.9),
            (b = (L = e.audio).golem) == null || b.call(L));
        }));
      const v = a ? 6 : 14;
      for (let y = 0; y < v; y++) {
        const B = (y / v) * Qo;
        Oa(
          o,
          n + Math.cos(B) * 1.8,
          0.3,
          i + Math.sin(B) * 1.8,
          Math.cos(B) * 6,
          c0(0.4, 1.2),
          Math.sin(B) * 6,
          c0(0.6, 1),
          2,
          0.4,
        );
      }
    }
    Ja(t, D0);
    const m = (1 - it(0.4, 1.1, x)) * f;
    return (
      Nw(D0.x, D0.y - 0.5, D0.z, D0.x, D0.y + 12 * it(0, 0.15, x), D0.z, 2, s, m * 0.85, l, 0.4),
      kl(D0.x, D0.y, D0.z, 2 + 3 * Math.exp(-x * 3), s, m, 1),
      x < 0.8 && Ro(3, n, i, 1, 0, 1.5 + x * 16, 0.18, 0, 0, s, 1, -1, (1 - x / 0.8) * f, 0),
      !0
    );
  });
}
let Ic = 0,
  uh = 0;
function Yw(e, t, o) {
  if (!ss(t) || !e.near(t.pos, 26)) return;
  const s = (t.flags & fe.ENRAGED) !== 0,
    a = e.fx,
    n = a.budget < 0.5;
  if (t.flags & fe.MOVING && (uh += o * (n ? 2 : 4)) >= 1) {
    uh = 0;
    const r = t.rotY || 0,
      c = c0(-0.7, 0.7);
    a.smoke.emit(
      t.pos.x + Math.cos(r) * c,
      0.2,
      t.pos.z - Math.sin(r) * c,
      -Math.sin(r) * 0.8,
      c0(0.2, 0.5),
      -Math.cos(r) * 0.8,
      c0(0.5, 0.8),
      0.6,
      1.8,
      Ps,
      Ps,
      0.3,
      2.6,
      -0.3,
    );
  }
  if (((Ic += o), Ic < (s ? 0.25 : 0.45))) return;
  Ic = 0;
  const i = fa(Y1(t)),
    l = Math.max(0, 1 - (a.time - tn(t).flare) / 1.2);
  (Ja(t, D0),
    a.sparks.emit(
      D0.x,
      D0.y,
      D0.z,
      0,
      0.05,
      0,
      0.6,
      (s ? 1.3 : 1) + 0.8 * l,
      0.02,
      i,
      ch(i, 0.4),
      s ? 0.3 : 0.2,
      0,
      0,
    ),
    s &&
      !n &&
      a.sparks.emit(
        D0.x + c0(-0.3, 0.3),
        D0.y + c0(-0.4, 0.4),
        D0.z + c0(-0.3, 0.3),
        c0(-0.3, 0.3),
        c0(0.6, 1.2),
        c0(-0.3, 0.3),
        c0(0.6, 1),
        0.1,
        0.01,
        i,
        ch(i, 0.4),
        1,
        0.4,
        -0.3,
      ));
}
function Qw(e) {
  (k5(e),
    e.fx.addKeeper((t) => {
      (Ct.g.setWarm(t), Ct.a.setWarm(t));
    }));
}
const Zw = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        bond: Kw,
        enrage: Vw,
        kcells: Ww,
        kcone: jw,
        kripple: gw,
        ksweep: Hw,
        phase: Gw,
        tick: Yw,
        warm: Qw,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  q5 = Math.PI,
  il = q5 * 2,
  Q1 = { value: 0 },
  Z1 = { value: 0 },
  hh = F0.map((e) => B0[e].rgb),
  Xw = Math.max(0, F0.indexOf('kim')),
  X1 = (e) => hh[e] || hh[Xw],
  Pl = [2.4, 2.4, 2.3],
  Jw = [1.3, 1.45, 1.7],
  ll = [1.7, 0.62, 0.16],
  ge = [2.6, 1.3, 0.45],
  a1 = [0.42, 0.33, 0.26],
  t6 = new W(),
  e6 = new W(),
  Lr = { x: 0, y: 0, z: 0 },
  p0 = (e, t) => e + Math.random() * (t - e),
  Zd = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  pe = (e, t, o) => {
    const s = Zd((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  qa = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  vo = (e, t, o) => ((Lr.x = e), (Lr.y = t), (Lr.z = o), Lr),
  Nc = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  Xd = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Jd = `
const vec3 INK = vec3(0.012, 0.01, 0.008);
const vec3 WHITE = ${Nc(Pl)};
const vec3 FURNACE = ${Nc(ll)};
const vec3 WOOD = vec3(0.05, 0.026, 0.013);
const vec3 INLAY = vec3(0.3, 0.2, 0.065);
const vec3 HOTC = ${Nc(ge)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
// cracks running out from a point (p is measured from it) over span radians round the angle dirA: N wandering
// lines, each reach long at most
float rift(vec2 p, float dirA, float span, float N, float seed, float reach, float wid){
  float r = length(p), a = atan(p.y, p.x) - dirA;
  a = mod(a + 3.1415927, 6.2831853) - 3.1415927;
  float inA = 1.0 - smoothstep(span * 0.5 - 0.12, span * 0.5, abs(a));
  float c = (a / span + 0.5) * N + seed, id = floor(c);
  float w = vnoise(vec2(r * 0.8, id * 3.1 + seed)) - 0.5;
  float x = (fract(c) - 0.5 + w * 0.45) * span / N * r;
  float len = reach * (0.5 + 0.5 * hash21(vec2(id, seed)));
  float fx = fwidth(r) + 1e-3; // (not of x: it jumps between two lines)
  return (1.0 - smoothstep(wid, wid + fx * 1.5, abs(x))) * smoothstep(0.2, 0.5, r) * (1.0 - smoothstep(len - 0.5, len, r)) * inA;
}
float cracks(vec2 p, float seed, float reach, float wid){ return rift(p, 0.0, 6.2831853, 7.0, seed, reach, wid); }
`,
  P5 = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function o6() {
  return new U0({
    ...P5,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: Q1, uLite: Z1 },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { lo = vec2(-aB.x - 0.7); hi = -lo; }
else if (mode < 1.5) { float r = aB.z + 0.6; lo = vec2(-r, aB.y - r); hi = vec2(r, aB.x * aB.y + r); }
else if (mode < 2.5) { lo = vec2(-aB.x - aB.y - 0.4); hi = -lo; }
else { lo = vec2(-aB.x * 1.7 - 0.4); hi = -lo; }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${Jd}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float h = vB.x, lift = vB.y, m = max(abs(vL.x), abs(vL.y)), e = m - h, fm = fwidth(m) + 1e-3;
float seam = 1.0 - smoothstep(0.2, 0.2 + fm, abs(e));
float line = band(e + 0.05, 0.065), dk = band(e - 0.27, 0.07);
float bed = 1.0 - smoothstep(h - 0.2 - fm, h - 0.2 + fm, m);
if (since < 0.0) {
float pulse = 0.85 + 0.15 * sin(uTime * (6.0 + 12.0 * u));
glow = C * (seam * (0.02 + 0.04 * u) + line * (0.2 + 0.25 * u) * pulse) + FURNACE * seam * (0.04 + 0.1 * u);
dark = seam * 0.45 + dk * 0.55;
} else {
float k = exp(-since * 3.5), empty = smoothstep(0.0, 0.04, since) * (1.0 - smoothstep(0.4, 0.5, since));
float n = uLite > 0.5 ? 0.5 : vnoise(vL * 0.8 + seed);
vec2 o = vec2(cos(vB.z), sin(vB.z)) * h * 0.97;
float cr = rift(vec2(vL.y, vL.x) - o, vB.z + 3.1415927, 2.2, 4.0, seed, h * 2.2, 0.04) * bed;
float back = smoothstep(0.4, 0.5, since) * exp(-(since - 0.45) * 1.6);
glow = (FURNACE * (0.25 + 0.35 * n) + C * 0.08) * bed * empty + C * (seam * 0.4 * k + line * 0.5 * k) + (C * 0.16 + FURNACE * 0.2) * cr * back;
dark = bed * empty * 0.88 + seam * 0.5 * k + dk * 0.4 * k + cr * back * 0.5;
}
} else if (mode < 1.5) {

float n = vB.x, st = vB.y, r = vB.z, gap = vB.w, t = vD.x, T = vD.y;
float s = vL.x, a = vL.y;
float k = clamp(floor(a / st + 0.5) - 1.0, 0.0, n - 1.0);
float eP = 99.0, fill = 0.0, close = 0.0, flash = 0.0, shock = 0.0, scar = 0.0;
for (int j = -1; j <= 1; j++) {
float i = k + float(j);
if (i < 0.0 || i > n - 1.0) continue;
vec2 q = vec2(s, a - (i + 1.0) * st);
float d = length(q), fd = fwidth(d) + 1e-3;
float ins = 1.0 - smoothstep(r - fd, r + fd, d);
float sn = t - i * gap - T;
if (sn < 0.0) {
eP = min(eP, d - r);
float ui = clamp(t / (T + i * gap), 0.0, 1.0);
fill = max(fill, ins * ui);

vec2 aq = abs(q); float sq = max(aq.x, aq.y);
close = max(close, (band(sq - 0.62, 0.06) * (0.25 + 0.75 * ui) + (1.0 - smoothstep(0.3, 0.36, sq)) * smoothstep(0.75, 1.0, ui)) * ins);
} else {
flash = max(flash, ins * exp(-sn * 9.0));
shock = max(shock, band(d - min(r + 1.0, 0.6 + sn * 18.0), 0.16) * (1.0 - smoothstep(0.08, 0.24, sn)));

vec2 aq = abs(q);
float hole = 1.0 - smoothstep(0.5, 0.56, max(aq.x, aq.y));
float rim = band(max(aq.x, aq.y) - 0.6, 0.05);
float cr = cracks(q, seed + i * 7.3, r * 0.7, 0.04);
scar = max(scar, max(max(hole, cr * 0.7), rim * 0.6) * exp(-sn * 1.8));
}
}
float fe = fwidth(eP) + 1e-3;
float inU = 1.0 - smoothstep(-fe, fe, eP);
float line = band(eP + 0.08, 0.065), dk = band(eP - 0.14, 0.06);

float F = st * (1.0 + (t - T) / gap), jag = (uLite > 0.5 ? 0.0 : vnoise(vec2(a * 0.9, seed)) - 0.5) * 0.9;
float run = band(s - jag, 0.07) * step(0.3, a) * step(a, min(F, n * st + 0.3)) * step(0.0, F);
float age = max(F - a, 0.0) * gap / st, head = exp(-age * 7.0) * step(0.0, F - a + 0.5), trail = exp(-age * 2.2);
float pulse = 0.85 + 0.15 * sin(uTime * 14.0);
glow = C * (line * 0.4 * pulse + fill * 0.04 + close * 0.32 + flash * 0.18 + shock * 0.3 + run * (0.1 * trail + 0.45 * head) + scar * 0.06)
+ WHITE * (run * head * 0.12) + FURNACE * scar * 0.18;
dark = inU * (0.24 + 0.18 * fill) + line * 0.25 + dk * 0.6 + flash * 0.2 + scar * 0.55 + run * 0.3 * trail;
} else if (mode < 2.5) {

float R = vB.x, d = length(vL);
float ring = band(d - R, vB.y), dk = band(d - R - vB.y - 0.06, 0.06);
glow = C * ring * 0.8 + WHITE * ring * 0.3;
dark = ring * 0.2 + dk * 0.35;
} else {

float r = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float ins = 1.0 - smoothstep(r - fd, r + fd, d);
float k = exp(-since * 2.2), hot = exp(-since * 7.0);
float cr = cracks(vL, seed, r * 1.7, 0.07);
float rim = band(d - r, 0.08);
glow = (C * 0.6 + FURNACE * 0.6) * cr * k + WHITE * rim * hot * 0.6 + C * ins * hot * 0.4;
dark = ins * 0.5 * k + cr * 0.4 * k + rim * 0.3 * k;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function s6() {
  return new U0({
    ...P5,
    uniforms: { uTime: Q1, uLite: Z1 },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind < 0.5 || kind > 1.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else { side = cross(axis, normalize(cameraPosition - P)); side = length(side) > 1e-4 ? normalize(side) : camR; }
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE;
${xt}
${Jd}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else if (kind < 1.5) {
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 3.0 + seed, v * 6.0 - uTime * 9.0));
float core = exp(-x * x * 18.0), soft = exp(-x * x * 3.0);
float ends = smoothstep(0.0, 0.06, v) * (1.0 - smoothstep(1.0 - max(ex, 0.05), 1.0, v));
col = (WHITE * core * 0.6 + C * (core * 0.7 + soft * 0.4 * (0.5 + n))) * ends;
} else {

vec2 p = (vUv - 0.5) * 2.0;
float ca = cos(u), sa = sin(u);
p = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
float hw = 0.32 / max(ex, 1.0) * (1.0 - 0.6 * smoothstep(0.1, 0.9, p.x));
float d = max(abs(p.x) - 0.85, abs(p.y) - hw), fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.06, 0.05) * body;
float face = step(0.0, p.y) * body;
col = (WOOD * (0.8 + 0.4 * face) + INLAY * face * 0.35) * body + C * rim * 0.12;
a = body * 0.95;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function a6() {
  return new U0({
    uniforms: { uTime: Q1, uLite: Z1 },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec3 vP, vN; varying vec4 vA, vB, vC, vD;
void main(){
float h = aA.z, th = 0.5;
vec3 p = vec3(position.x * 2.0 * h, position.y * th - th * 0.5, position.z * 2.0 * h);
vP = p; vN = normal; vA = aA; vB = aB; vC = aC; vD = aD;

vec3 c = p + vec3(0.0, th * 0.5, 0.0);
float cx = cos(aB.y), sx = sin(aB.y), cz = cos(aB.z), sz = sin(aB.z);
c = vec3(c.x, c.y * cx - c.z * sx, c.y * sx + c.z * cx);
c = vec3(c.x * cz - c.y * sz, c.x * sz + c.y * cz, c.z);
vec3 w = c + vec3(aA.x, aB.x - th * 0.5, aA.y);
gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec3 vP, vN; varying vec4 vA, vB, vC, vD;
${xt}
${Jd}
void main(){
vec3 C = vC.rgb; float h = vA.z, seed = vA.w, u = vB.w, since = vC.w;
float blow = since < 0.0 ? 0.0 : exp(-since * 4.0);
vec3 col;
if (vN.y > 0.5) {
vec2 q = vP.xz;
float m = max(abs(q.x), abs(q.y)), r = length(q);
float grain = uLite > 0.5 ? 1.0 : 0.82 + 0.36 * vnoise(q * vec2(0.35, 3.2) + seed);
float frame = band(m - (h - 0.8), 0.07), rings = band(r - 2.2, 0.06) + band(r - 1.35, 0.05);
float edge = band(m - h + 0.04, 0.05);

float ang = atan(q.y, q.x) - vD.x;
float aa = abs(mod(ang + 3.1415927, 6.2831853) - 3.1415927) / 3.1415927;
float lit = since < 0.0 ? step(aa, u) : 1.0;
float spark = since < 0.0 ? exp(-abs(aa - u) * 40.0) * step(aa, u) * step(0.01, u) : 0.0;
vec2 o = vec2(cos(vD.x), sin(vD.x)) * h * 0.97;
float cr = rift(q - o, vD.x + 3.1415927, 2.2, 4.0, seed, h * 2.2 * max(u, step(0.0, since)), 0.04);
col = WOOD * grain + INLAY * (frame + rings * 0.6) + INLAY * edge * 0.6;
col += C * frame * lit * (0.16 + 0.14 * u + 0.35 * blow) + HOTC * frame * spark * 0.7;
col += C * rings * (0.03 * u + 0.2 * blow) + (C * 0.2 + FURNACE * 0.25) * cr * (0.1 + 0.35 * u + 0.4 * blow);
col = mix(col, col * 0.4, cr * 0.4);
col += C * 0.03 * blow;
} else {

float low = smoothstep(-0.12, -0.5, vP.y);
float rimT = band(vP.y + 0.015, 0.02);
col = WOOD * 0.55 + (FURNACE * 0.6 + C * 0.25) * low * (0.25 + 0.5 * u + 0.6 * blow) + INLAY * rimT * 0.8 + C * blow * 0.06;
}
gl_FragColor = vec4(col, 1.0);
}`,
  });
}
function ph() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    e
  );
}
function n6() {
  const e = new Ni(1, 1, 1),
    t = new Je();
  return (
    t.setIndex(e.index),
    t.setAttribute('position', e.getAttribute('position')),
    t.setAttribute('normal', e.getAttribute('normal')),
    t
  );
}
let Fc = class {
  constructor(t, o, s, a, n = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = s),
      (this.n = 0),
      (this.warm = !1),
      (this.geo = t),
      (t.instanceCount = 0),
      (t.boundingSphere = new Qt(new W(), 1e5)),
      (this.attrs = {}));
    for (const i of n) {
      const l = new Pe(new Float32Array(s * 4), 4).setUsage(_0);
      (this.geo.setAttribute(i, l), (this.attrs[i] = l));
    }
    ((this.keys = n),
      (this.mesh = new Yt(this.geo, o)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = a),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const H0 = { g: null, a: null, s: null, jobs: [], driver: null };
function _5(e) {
  (H0.g ||
    ((H0.g = new Fc(ph(), o6(), 48, 5)),
    (H0.a = new Fc(ph(), s6(), 160, 12, ['aP', 'aD', 'aC', 'aE'])),
    (H0.s = new Fc(n6(), a6(), 12, 0))),
    H0.g.attach(e.scene),
    H0.a.attach(e.scene),
    H0.s.attach(e.scene));
}
function i6(e, t) {
  (_5(e),
    H0.jobs.push(t),
    (!H0.driver || !e.fx.effects.includes(H0.driver)) && (H0.driver = e.fx.add({ update: (o) => l6(e, o) })));
}
function l6(e, t) {
  ((Q1.value = e.fx.time), (Z1.value = qa(e) === 'low' ? 1 : 0), H0.g.begin(), H0.a.begin(), H0.s.begin());
  for (let o = H0.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = H0.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] ironArms', a);
    }
    s || H0.jobs.splice(o, 1);
  }
  return (H0.g.end(), H0.a.end(), H0.s.end(), H0.jobs.length ? !0 : ((H0.driver = null), !1));
}
function J1(e, t, o, s) {
  let a = 0,
    n = -1;
  i6(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function ws(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = H0.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function tu(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = H0.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const ys = (e, t, o, s, a, n, i = 0) => tu(0, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i),
  I5 = (e, t, o, s, a, n, i) => tu(1, e, 0, t, 0, 1, 0, o, s, a, n, 0, i, 0.5),
  r6 = (e, t, o, s, a, n, i, l) => tu(2, e, t, o, 0, 1, 0, s, s, n, i, a, 0, l);
function c6(e, t, o, s, a, n, i, l, r, c, d) {
  const p = H0.s,
    f = p.push();
  f < 0 ||
    (p.put(f, 'aA', e, t, o, s),
    p.put(f, 'aB', a, n, i, l),
    p.put(f, 'aC', r[0], r[1], r[2], c),
    p.put(f, 'aD', d, 0, 0, 0));
}
const Ke = (e) => !!e && !e.dead;
function N5(e, t, o, s, a = 0) {
  var n, i;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > -1) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
const _l = (e, t) => N5(e, 'weaponTip', t, 1.4, 1.2),
  tc = (e, t) => N5(e, 'handL', t, 1.4, 1.2);
function js(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const eu = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  ou = (e, t, o, s, a, n, i, l, r, c = 0.45) =>
    e.smoke.emit(t, o, s, a, n, i, l, r * 0.5, r * 1.6, a1, Xd(a1, 0.75), c, 2.6, -0.3);
function n1(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const F5 = (e, t, o, s, a) => e.fx.flash(t, new Ae(o[0] / 3, o[1] / 3, o[2] / 3), s, a, 2),
  g5 = (e) => Math.max(0, F0.indexOf(e.el)),
  xh = new Map(),
  H5 = (e) => {
    let t = xh.get(e.id);
    return (t || ((t = { ph: 0 }), xh.set(e.id, t)), t);
  };
function W5(e, t, o, s, a, n, i) {
  for (let l = 0; l < n; l++) {
    const r = p0(0, il),
      c = p0(0.2, 1) * a,
      d = p0(2, 5);
    e.push({
      x: t + Math.cos(r) * c,
      y: s,
      z: o + Math.sin(r) * c,
      vx: Math.cos(r) * d,
      vy: p0(i * 0.6, i),
      vz: Math.sin(r) * d,
      turn: p0(0, il),
      spin: p0(-14, 14),
      size: p0(0.5, 0.9),
      asp: p0(1.6, 2.6),
    });
  }
}
function j5(e, t, o, s) {
  for (const a of e) {
    a.age = (a.age || 0) + t;
    const n = 1 - pe(0.6, 1, a.age);
    n <= 0 ||
      ((a.vy -= 26 * t),
      (a.x += a.vx * t),
      (a.y += a.vy * t),
      (a.z += a.vz * t),
      (a.turn += a.spin * t),
      a.y < 0.05 &&
        a.vy < 0 &&
        ((a.y = 0.05),
        (a.vy *= -0.25),
        (a.vx *= 0.5),
        (a.vz *= 0.5),
        (a.spin *= 0.4),
        Math.abs(a.vy) < 0.6 && (a.vy = 0)),
      r6(a.x, a.y + a.size * 0.5, a.z, a.size, a.turn, o, s * n, a.asp));
  }
}
function su(e, t, o, s, a, n) {
  const { fx: i } = e,
    l = vo(t, 0, o);
  if (
    (i.burst(l, {
      n: n ? 8 : a ? 26 : 16,
      speed: a ? 10 : 7,
      up: 5,
      life: 0.5,
      size: 0.22,
      y: 0.4,
      c0: Pl,
      c1: Jw,
      grav: 14,
    }),
    i.burst(l, { n: n ? 4 : 10, speed: 5, up: 3, life: 0.6, size: 0.18, y: 0.3, c0: ge, c1: ll, grav: 10 }),
    !n)
  )
    for (let r = 0; r < (a ? 12 : 7); r++) {
      const c = (r / (a ? 12 : 7)) * il + p0(-0.2, 0.2);
      ou(
        i,
        t + Math.cos(c) * 1.2,
        0.3,
        o + Math.sin(c) * 1.2,
        Math.cos(c) * p0(3, 6),
        p0(0.4, 1.1),
        Math.sin(c) * p0(3, 6),
        p0(0.6, 1),
        a ? 2.2 : 1.7,
        0.45,
      );
    }
}
const Oo = { up: 0.07, fall: 0.38, a: 1.2 },
  f6 = Oo.up + Oo.fall;
function d6(e, t) {
  if (e < Oo.up) return 0.08 + (t - 0.08) * pe(0, Oo.up, e);
  const o = e - Oo.up,
    s = (1 + Oo.a * Oo.fall) / (Oo.fall * Oo.fall);
  return 0.08 + (t - 0.08) * Math.max(0, 1 + Oo.a * o - s * o * o);
}
function u6(e, t, o) {
  const { fx: s } = e,
    a = X1(t.el),
    n = Xd(a, 0.35),
    i = t.t,
    l = qa(e) === 'low',
    r = qa(e) === 'mid',
    c = t.half,
    d = c - 0.2,
    p = t.cells.map(([B, L]) => ({
      x: B,
      z: L,
      seed: p0(0, 40),
      fuse: Math.atan2(t.z - L, t.x - B),
      tx: p0(-1, 1) * 0.1,
      tz: p0(-1, 1) * 0.1,
      ph: p0(0, il),
      landed: !1,
      peak: Math.abs(t.x - B) < c && Math.abs(t.z - L) < c ? 0.55 : 1.15,
    })),
    f = [];
  (Ke(o) && o.model.play('castUp', i / 0.82),
    js(e, vo(t.x, 0, t.z), 24, () => {
      var B, L, b, A;
      ((L = (B = e.audio).golem) == null || L.call(B), (A = (b = e.audio).clank) == null || A.call(b, 0.5));
    }));
  const u = new W(),
    h = new W();
  let x = !1,
    m = !1,
    v = !1,
    y = 0;
  J1(e, o, i + 1.6, (B, L, b, A) => {
    const w = B - i,
      C = Math.min(1, B / i),
      M = (m ? 1 - pe(0, 0.3, w) : 1 - pe(0.9, 1.6, w)) * L;
    w >= 0 && !x && ((x = !0), (e.floorRun || A) && (m = !0));
    const R = x && !m;
    for (const $ of p) {
      let U;
      if (R) U = d6(w, $.peak);
      else {
        const T = B < 0.3 ? Math.sin((B / 0.3) * q5) * 0.22 : 0;
        U = 0.06 + 0.04 * C + Math.abs(Math.sin(B * (24 + 30 * C) + $.ph)) * 0.07 * C * C + T;
      }
      const z = R ? Zd(U / 1.15) : 0;
      if (
        (!(R && $.landed) &&
          !(m && w > 0.3) &&
          c6(
            $.x,
            $.z,
            d,
            $.seed,
            U,
            $.tx * (0.15 + z) * (R ? 1 : 0.2),
            $.tz * (0.15 + z) * (R ? 1 : 0.2),
            C,
            a,
            m ? -1 : w,
            $.fuse,
          ),
        ws(0, $.x, $.z, 1, 0, c, U, $.fuse, 0, a, C, m ? -1 : w, M * Math.min(1, B / 0.08), $.seed),
        R && !$.landed && w > f6 && (($.landed = !0), !A && (n1(e, vo($.x, 0, $.z), c + 2, 0.18), !l)))
      )
        for (let T = 0; T < (r ? 6 : 10); T++) {
          const D = T % 4,
            P = p0(-1, 1) * d,
            E = D < 2 ? (D ? d : -d) : P,
            k = D < 2 ? P : D === 2 ? d : -d;
          ou(
            s,
            $.x + E,
            0.2,
            $.z + k,
            Math.sign(E) * (D < 2 ? 2.5 : 0) + p0(-0.5, 0.5),
            p0(0.3, 0.8),
            Math.sign(k) * (D < 2 ? 0 : 2.5) + p0(-0.5, 0.5),
            p0(0.6, 1),
            2.2,
            0.4,
          );
        }
    }
    if ((R && f.length && j5(f, b, a, (1 - pe(0.8, 1.4, w)) * L), Ke(o) && !x)) {
      (_l(o, u), tc(o, h));
      const $ = pe(0.1, i * 0.8, B) * L;
      (ys(u.x, u.y, u.z, 1.2 + 1.4 * C * C, a, $ * 0.7, C * 0.6),
        ys(h.x, h.y, h.z, 1.2 + 1.4 * C * C, a, $ * 0.7, C * 0.6));
    }
    if (R && w < 0.35) {
      const $ = 1 - w / 0.35;
      ws(2, t.x, t.z, 1, 0, 1.5 + w * 26, 0.14, 0, 0, a, 1, w, $ * $ * L, 0);
      for (const U of p) I5(U.x, U.z, 5 * pe(0, 0.08, w), d * 1.3, a, $ * 0.22 * L, U.seed);
    }
    if (
      (R &&
        ws(
          3,
          t.x + Math.sin((o == null ? void 0 : o.rotY) || 0) * 1.2,
          t.z + Math.cos((o == null ? void 0 : o.rotY) || 0) * 1.2,
          1,
          0,
          1.5,
          0,
          0,
          0,
          a,
          1,
          w,
          (1 - pe(0.9, 1.6, w)) * L,
          3.7,
        ),
      A)
    )
      return !0;
    if (w < 0)
      for (y += b * (l ? 8 : 20) * (0.4 + C); y >= 1;) {
        y -= 1;
        const $ = p[(Math.random() * p.length) | 0],
          U = p0(-1, 1) * c,
          z = (Math.random() * 4) | 0,
          T = z < 2 ? (z ? c : -c) : U,
          D = z < 2 ? U : z === 2 ? c : -c;
        eu(s, $.x + T, 0.12, $.z + D, 0, p0(1.2, 2.6), 0, p0(0.4, 0.8), p0(0.1, 0.17), a, n, 1, 0.6, -0.4);
      }
    else if (x && !m && !v) {
      v = !0;
      const $ = vo(t.x, 0, t.z),
        U = Ke(o) ? t.x + Math.sin(o.rotY || 0) * 1.2 : t.x,
        z = Ke(o) ? t.z + Math.cos(o.rotY || 0) * 1.2 : t.z;
      (su(e, U, z, a, !0, l),
        F5(e, $, a, 6, 0.35),
        n1(e, $, 16, 0.45, 0.15),
        js(e, $, 26, () => {
          var T, D, P, E, k, S;
          ((D = (T = e.audio).boom) == null || D.call(T, 0.75),
            (E = (P = e.audio).quake) == null || E.call(P, 0.55),
            (S = (k = e.audio).clank) == null || S.call(k, 0.8));
        }));
      for (const T of p) {
        const D = vo(T.x, 0, T.z);
        (e.near(D, c + 1) && s.addShake(0.55),
          s.burst(D, {
            n: l ? 6 : 14,
            speed: 7,
            up: 6,
            life: 0.55,
            size: 0.22,
            y: 0.5,
            c0: Pl,
            c1: a,
            grav: 12,
          }),
          l || W5(f, T.x, T.z, 0.6, d * 0.9, r ? 3 : 5, 9));
      }
    }
    return !0;
  });
}
function h6(e, t, o) {
  const { fx: s } = e,
    a = X1(t.el),
    n = t.t,
    i = t.r,
    l = qa(e) === 'low',
    r = qa(e) === 'mid',
    c = t.pts,
    d = Math.max(1, c.filter((b) => b[2] === 0).length),
    p = Math.max(1, Math.floor(c.length / d)),
    f = p > 1 ? c[1][2] : 0.2,
    u = [];
  for (let b = 0; b < d; b++) {
    const A = c[b * p],
      w = A[0] - t.x,
      C = A[1] - t.z,
      M = Math.hypot(w, C) || 1;
    u.push({ dx: w / M, dz: C / M, st: M, seed: p0(0, 40) });
  }
  const h = (p - 1) * f + n,
    x = Math.max(0.2, n - f),
    m = new Array(p).fill(!1),
    v = [];
  (Ke(o) && o.model.play('cast', x / 0.42),
    js(e, vo(t.x, 0, t.z), 24, () => {
      var b, A;
      (A = (b = e.audio).golem) == null || A.call(b);
    }));
  const y = new W();
  let B = !1,
    L = 0;
  J1(e, o, h + 1.6, (b, A, w, C) => {
    const M = (1 - pe(h + 0.6, h + 1.5, b)) * A;
    for (const R of u) ws(1, t.x, t.z, R.dx, R.dz, p, R.st, i, f, a, b, n, Math.min(1, b / 0.1) * M, R.seed);
    if (Ke(o) && !B) {
      _l(o, y);
      const R = Zd(b / x);
      ys(y.x, y.y, y.z, 1.3 + 1.8 * R * R, a, pe(0.05, 0.4, b) * 0.75 * A, R);
    }
    if (!B && b >= x && ((B = !0), !C)) {
      const R = Ke(o) ? y.x : t.x,
        $ = Ke(o) ? y.z : t.z;
      (su(e, R, $, a, !1, l),
        n1(e, vo(t.x, 0, t.z), 14, 0.35, 0.1),
        js(e, vo(t.x, 0, t.z), 24, () => {
          var U, z, T, D;
          ((z = (U = e.audio).clank) == null || z.call(U, 0.9),
            (D = (T = e.audio).quake) == null || D.call(T, 0.5));
        }));
    }
    B &&
      ws(
        3,
        t.x + u[0].dx * 1.3,
        t.z + u[0].dz * 1.3,
        1,
        0,
        1.2,
        0,
        0,
        0,
        a,
        1,
        b - x,
        (1 - pe(x + 0.8, x + 1.6, b)) * A,
        5.1,
      );
    for (let R = 0; R < p; R++) {
      const $ = b - R * f - n;
      if ($ < 0) continue;
      if ($ < 0.3)
        for (const z of u) {
          const T = t.x + z.dx * z.st * (R + 1),
            D = t.z + z.dz * z.st * (R + 1);
          (I5(T, D, 3.6 * pe(0, 0.06, $), i * 0.7, a, (1 - $ / 0.3) * 0.3 * A, z.seed + R),
            $ < 0.12 && ys(T, 0.6, D, i * 1.3 * (1 - $ / 0.12) + 0.8, a, 0.3 * A, 0.3));
        }
      if (m[R] || ((m[R] = !0), C)) continue;
      let U = 99;
      for (const z of u) {
        const T = t.x + z.dx * z.st * (R + 1),
          D = t.z + z.dz * z.st * (R + 1),
          P = vo(T, 0, D);
        if (
          (s.burst(P, {
            n: l ? 4 : r ? 7 : 10,
            speed: 5,
            up: 7,
            life: 0.5,
            size: 0.2,
            y: 0.3,
            c0: Pl,
            c1: a,
            grav: 14,
          }),
          !l)
        ) {
          W5(v, T, D, 0.3, 0.6, r ? 1 : 2, 8);
          for (let E = 0; E < (r ? 1 : 2); E++)
            ou(
              s,
              T + p0(-1, 1),
              0.25,
              D + p0(-1, 1),
              z.dx * p0(0.5, 2),
              p0(0.4, 1),
              z.dz * p0(0.5, 2),
              p0(0.5, 0.9),
              1.8,
              0.4,
            );
        }
        U = Math.min(U, Math.hypot(e.player.pos.x - T, e.player.pos.z - D));
      }
      (U < i + 1.5 ? s.addShake(0.3) : U < 14 && s.addShake(0.08),
        js(e, vo(t.x + u[0].dx * u[0].st * (R + 1), 0, t.z + u[0].dz * u[0].st * (R + 1)), 22, () => {
          var z, T, D, P;
          ((T = (z = e.audio).boom) == null || T.call(z, 0.35),
            R % 2 === 0 && ((P = (D = e.audio).clank) == null || P.call(D, 0.4)));
        }));
    }
    if ((v.length && j5(v, w, a, M), C || b > h)) return !0;
    for (L += w * (l ? 6 : 16); L >= 1;) {
      L -= 1;
      const R = u[(Math.random() * d) | 0],
        $ = (Math.random() * p) | 0;
      if (b - $ * f - n > 0) continue;
      const U = p0(0, il),
        z = Math.sqrt(Math.random()) * i,
        T = t.x + R.dx * R.st * ($ + 1) + Math.cos(U) * z,
        D = t.z + R.dz * R.st * ($ + 1) + Math.sin(U) * z;
      eu(s, T, 0.12, D, 0, p0(1, 2.2), 0, p0(0.3, 0.6), p0(0.1, 0.15), a, Xd(a, 0.35), 1, 0.6, -0.3);
    }
    return !0;
  });
}
function p6(e, t, o) {
  if (!Ke(o)) return;
  const s = H5(o);
  s.ph = Math.max(s.ph, t.n || 1);
  const { fx: a } = e,
    n = qa(e) === 'low',
    i = X1(g5(o)),
    l = 0.6;
  (o.model.play('castUp', l / 0.82),
    js(e, o.pos, 28, () => {
      var u, h;
      (h = (u = e.audio).golem) == null || h.call(u);
    }));
  const r = new W(),
    c = new W();
  let d = !1,
    p = o.pos.x,
    f = o.pos.z;
  J1(e, o, l + 1.4, (u, h, x, m) => {
    if (!d) {
      if (Ke(o)) {
        (_l(o, r), tc(o, c));
        const y = pe(0, l, u);
        (ys(r.x, r.y, r.z, 1.4 + 2 * y, ge, 0.7 * h, y),
          ys(c.x, c.y, c.z, 1.4 + 2 * y, ge, 0.7 * h, y),
          (p = o.pos.x + Math.sin(o.rotY || 0) * 1.2),
          (f = o.pos.z + Math.cos(o.rotY || 0) * 1.2));
      }
      if (u >= l && ((d = !0), !m)) {
        const y = vo(p, 0, f);
        (su(e, p, f, i, !0, n),
          a.burst(y, {
            n: n ? 8 : 22,
            speed: 12,
            up: 8,
            life: 0.7,
            size: 0.26,
            y: 1.2,
            c0: ge,
            c1: ll,
            grav: 16,
          }),
          F5(e, y, ge, 8, 0.45),
          n1(e, y, 20, 0.7, 0.25),
          js(e, y, 28, () => {
            var B, L, b, A, w, C;
            ((L = (B = e.audio).clank) == null || L.call(B, 1),
              (A = (b = e.audio).quake) == null || A.call(b, 0.7),
              (C = (w = e.audio).boom) == null || C.call(w, 0.6));
          }));
      }
      return !0;
    }
    const v = u - l;
    return (
      ws(3, p, f, 1, 0, 2.6, 0, 0, 0, i, 1, v, (1 - pe(0.7, 1.4, v)) * h, 2.3),
      v < 0.45 && ws(2, p, f, 1, 0, 2 + v * 30, 0.18, 0, 0, i, 1, v, (1 - v / 0.45) * h, 0),
      v > 0.12 &&
        v < 0.6 &&
        ws(2, p, f, 1, 0, 1.5 + (v - 0.12) * 20, 0.12, 0, 0, ge, 1, v, (1 - (v - 0.12) / 0.48) * h, 0),
      v < 0.2 && ys(p, 0.8, f, 7 * (1 - v / 0.2) + 1, i, 0.6 * h, 0.6),
      !0
    );
  });
}
function x6(e, t) {
  if (!Ke(t)) return;
  const { fx: o } = e,
    s = qa(e) === 'low';
  (X1(g5(t)),
    t.model.play('castUp', 1),
    js(e, t.pos, 30, () => {
      var c, d, p, f;
      ((d = (c = e.audio).golem) == null || d.call(c), (f = (p = e.audio).clank) == null || f.call(p, 0.6));
    }));
  const a = new W(),
    n = new W(),
    i = t.pos.x,
    l = t.pos.z;
  let r = 0;
  J1(e, t, 1.8, (c, d, p, f) => {
    if ((c < 0.7 && ws(2, i, l, 1, 0, 1.2 + c * 16, 0.16, 0, 0, ge, 1, c, (1 - c / 0.7) * d, 0), !Ke(t)))
      return !0;
    (_l(t, a), tc(t, n));
    const u = pe(0, 0.2, c) * (1 - pe(1.2, 1.8, c)) * d,
      h = 0.8 + 0.2 * Math.sin(c * 14);
    if ((ys(a.x, a.y, a.z, 2.6 * h, ge, u, 1), ys(n.x, n.y, n.z, 2.6 * h, ge, u, 1), f || c > 1.3)) return !0;
    for (r += p * (s ? 14 : 34); r >= 1;) {
      r -= 1;
      const x = Math.random() < 0.5 ? a : n;
      eu(
        o,
        x.x + p0(-0.4, 0.4),
        x.y + p0(-0.3, 0.3),
        x.z + p0(-0.4, 0.4),
        p0(-3, 3),
        p0(1, 5),
        p0(-3, 3),
        p0(0.4, 0.8),
        p0(0.12, 0.2),
        Pl,
        ge,
        1,
        0.5,
        12,
        1,
      );
    }
    return !0;
  });
}
let Sr = 0,
  mh = 0,
  vh = 0;
function m6(e, t, o) {
  if (!Ke(t) || !e.near(t.pos, 26)) return;
  const s = e.fx,
    a = s.budget < 0.5,
    n = (t.flags & fe.ENRAGED) !== 0;
  if (t.flags & fe.MOVING && (mh += o * 2.4) >= 1) {
    mh = 0;
    const r = t.rotY || 0,
      c = (vh = -vh || 1) * 0.6;
    s.smoke.emit(
      t.pos.x + Math.cos(r) * c,
      0.2,
      t.pos.z - Math.sin(r) * c,
      p0(-0.8, 0.8),
      p0(0.2, 0.6),
      p0(-0.8, 0.8),
      p0(0.5, 0.8),
      0.7,
      2,
      a1,
      a1,
      0.3,
      2.6,
      -0.3,
    );
  }
  const i = n ? 2 : H5(t).ph >= 1 || t.hp < t.maxHp * 0.6 ? 1 : 0;
  if (!i || ((Sr += o * (i === 2 ? 9 : 2.5) * (a ? 0.5 : 1)), Sr < 1)) return;
  Sr = Math.min(Sr - 1, 2);
  const l = Math.random() < 0.5 ? _l(t, t6) : tc(t, e6);
  (i === 2 && s.sparks.emit(l.x, l.y, l.z, 0, 0.1, 0, 0.35, 1.3, 1.8, ge, ll, 0.25, 0, 0),
    s.sparks.emit(
      l.x + p0(-0.3, 0.3),
      l.y - 0.2,
      l.z + p0(-0.3, 0.3),
      p0(-0.6, 0.6),
      p0(0, 1),
      p0(-0.6, 0.6),
      p0(0.5, 0.9),
      p0(0.1, 0.16),
      0.01,
      ge,
      ll,
      1,
      0.3,
      9,
      1,
    ));
}
function v6(e) {
  (_5(e),
    e.fx.addKeeper((t) => {
      (H0.g.setWarm(t), H0.a.setWarm(t), H0.s.setWarm(t));
    }));
}
const w6 = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: x6, kcells: u6, kdrop: h6, phase: p6, tick: m6, warm: v6 },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  au = Math.PI,
  $n = au * 2,
  nu = { value: 0 },
  iu = { value: 0 },
  wh = F0.map((e) => B0[e].rgb),
  en = (e) => wh[e] || wh[3],
  ie = [2.6, 2.3, 1.7],
  y6 = [0.16, 0.1, 0.07];
new W();
const yh = new W(),
  Bi = new W(),
  $r = { x: 0, y: 0, z: 0 },
  u0 = (e, t) => e + Math.random() * (t - e),
  G5 = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  le = (e, t, o) => {
    const s = G5((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  on = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  oa = (e, t, o) => (($r.x = e), ($r.y = t), ($r.z = o), $r),
  b6 = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  K5 = `
const vec3 INK = vec3(0.014, 0.01, 0.01);
const vec3 HOT = ${b6(ie)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  V5 = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function M6() {
  return new U0({
    ...V5,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: nu, uLite: iu },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { float R = aB.x + aB.y * 0.5 + 0.5; lo = vec2(-R); hi = vec2(R); }
else if (mode < 1.5) { float R = aB.x + aB.y + 0.4; lo = vec2(-R); hi = vec2(R); }
else if (mode < 2.5) { float R = aB.x + 0.35; lo = vec2(-R); hi = vec2(R); }
else if (mode < 3.5) { float R = aB.x * 1.2 + 0.4; lo = vec2(-R); hi = vec2(R); }
else if (mode < 4.5) { float hw = aB.y * 0.5 + 0.4; lo = vec2(-hw, -0.4); hi = vec2(hw, aB.x + 0.4); }
else if (mode < 5.5) { float hw = aB.y * 0.5 + 1.7; lo = vec2(-hw, -0.8); hi = vec2(hw, aB.x + 0.5); }
else if (mode < 6.5) { float R = aB.x + 0.7; lo = vec2(-R); hi = vec2(R); }
else if (mode < 7.5) {
float W = aB.x * sin(min(aB.y, 1.5)) + 0.6;
lo = vec2(aB.z > 0.0 ? -0.4 : -W, -0.4); hi = vec2(aB.z > 0.0 ? W : 0.4, aB.x + 0.4);
} else { float R = aB.x + aB.y + 0.4; lo = vec2(-R); hi = vec2(R); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${K5}


vec2 edge(float e){ return vec2(band(e + 0.12, 0.07), band(e - 0.02, 0.06)); }

vec2 nail(vec2 q, float r){
float d = length(q), f = fwidth(d) + 1e-3;
float head = 1.0 - smoothstep(r - f, r + f, d);
float glint = 1.0 - smoothstep(r * 0.3 - f, r * 0.3 + f, length(q - vec2(-0.32, 0.32) * r));
return vec2(head, glint * head);
}

float cracks(vec2 p, float R, float seed){
float r = length(p), a = atan(p.x, p.y);
float N = 7.0, aa = a / 6.2831853 * N + seed, id = floor(aa);

float seg = 0.9, k = floor(r / seg), f = fract(r / seg);
float j = mix(hash21(vec2(id, k + seed)), hash21(vec2(id, k + 1.0 + seed)), f) - 0.5;
float side = (fract(aa) - 0.5) * r * 6.2831853 / N - j * 0.9 - (hash21(vec2(id + 7.0, seed)) - 0.5) * r * 0.5;
float w = 0.07 * (1.0 - smoothstep(0.0, R, r)) + 0.018;
float reach = R * (0.6 + 0.4 * hash21(vec2(id + 3.0, seed)));
return band(side, w) * smoothstep(0.25, 0.7, r) * (1.0 - smoothstep(reach * 0.8, reach, r));
}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.8 + 0.2 * sin(uTime * (8.0 + 18.0 * u));
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float rad = vB.x, hb = vB.y * 0.5, d = length(vL), x = d - rad, fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(hb - fd, hb + fd, abs(x));
float lead = band(x - hb + 0.09, 0.08), trail = band(x + hb - 0.06, 0.05);
float outl = band(x - hb - 0.07, 0.055) + band(x + hb + 0.07, 0.05) * 0.7;
float s = atan(vL.x, vL.y) * max(rad, 1.0);
float fl = floor(uTime * 14.0);
float n1 = uLite > 0.5 ? sin(s * 1.3 + seed + fl) * 0.5 : vnoise(vec2(s * 0.8 + seed, fl * 1.7)) - 0.5;
float n2 = uLite > 0.5 ? sin(s * 2.1 - seed - fl) * 0.5 : vnoise(vec2(s * 1.1 - seed, fl * 2.3 + 9.0)) - 0.5;
float zig = abs(fract(s * 0.45 + seed) - 0.5) * 2.0 - 0.5;
float fil = band(x - (zig * 0.5 + n1 * 0.9) * hb, 0.032) * inside;
float fil2 = band(x - (n2 * 1.4) * hb, 0.022) * inside;
glow = C * (lead * 0.75 + trail * 0.25 + inside * 0.05 + fil * 0.65 + fil2 * 0.3) + HOT * (lead * 0.25 + fil * 0.3);
dark = inside * 0.5 + outl * 0.7;
} else if (mode < 1.5) {

float R = vB.x, sr = vB.y, N = vB.z, lit = vB.w, d = length(vL);
float cell = (atan(vL.x, vL.y) / 6.2831853 + 0.5) * N, fc = fract(cell) - 0.5;
vec2 nl = nail(vec2(fc * 6.2831853 * R / N, d - R), sr);
float line = band(d - R, 0.035) * (1.0 - nl.x), dk = band(d - R, sr * 0.75 + 0.06);
glow = C * (nl.x * (0.22 + 0.55 * lit) + line * (0.18 + 0.4 * lit)) + HOT * (nl.y * (0.25 + 0.5 * lit) + nl.x * lit * 0.15);
dark = dk * 0.45 + nl.x * 0.2;
} else if (mode < 2.5) {

float h = vB.x; vec2 a = abs(vL); float m = max(a.x, a.y), e = m - h, fe = fwidth(m) + 1e-3, r = length(vL);
float inside = 1.0 - smoothstep(-fe, fe, e);
vec2 eg = edge(e);

float sp = h / 4.0, along = a.x > a.y ? vL.x : vL.y;
vec2 nl = nail(vec2((fract(along / sp + 0.5) - 0.5) * sp, m - (h - 0.6)), 0.23);

float fl = floor(uTime * 12.0);
float cr = uLite > 0.5 ? 0.0 : band(m - (h - 0.95) - (vnoise(vec2(along * 0.9 + seed, fl)) - 0.5) * 0.6, 0.035) * smoothstep(0.35, 1.0, u);
if (since < 0.0) {
float last = smoothstep(0.75, 1.0, u);
float close = band(m - mix(h - 0.9, 0.7, smoothstep(0.15, 1.0, u)), 0.07) * step(0.15, u);
float core = (1.0 - smoothstep(0.0, 1.4, r)) * last;
glow = C * (eg.x * (0.55 + 0.6 * u) * pulse + nl.x * (0.25 + 0.6 * u) + close * (0.45 + 0.45 * u) + inside * (0.025 + 0.05 * u) + cr * 0.7 + core * 0.4)
+ HOT * (nl.y * (0.3 + 0.5 * u) + close * 0.2 * u + core * 0.3);
dark = inside * (0.2 + 0.22 * u) + eg.y * 0.6 + nl.x * 0.25;
} else {
float k = exp(-since * 7.0), ck = cracks(vL, h * 1.1, seed);
float core = 1.0 - smoothstep(0.0, h * 0.4, r);
float ring = band(r - min(h * 1.4, since * 26.0), 0.22) * step(since, 0.35) * inside;
glow = (C * (0.1 * k + 0.35 * k * core) + HOT * core * k * 0.5) * inside + (C * 0.9 + HOT * 0.4 * k) * ck * exp(-since * 2.2) + C * ring * 0.4
+ C * (eg.x + nl.x * 0.6) * exp(-since * 4.0) * 0.6;
dark = inside * 0.45 * exp(-since * 1.5) + ck * 0.35 * exp(-since * 1.2) + eg.y * 0.4 * exp(-since * 3.0);
}
} else if (mode < 3.5) {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
vec2 eg = edge(d - R);
float N = 8.0, cell = (atan(vL.x, vL.y) / 6.2831853 + 0.5) * N + 0.5;
vec2 nl = nail(vec2((fract(cell) - 0.5) * 6.2831853 * (R - 0.42) / N, d - (R - 0.42)), 0.13);
if (since < 0.0) {
float close = band(d - R * (1.0 - 0.88 * u), 0.07) * step(0.03, u);
glow = C * (eg.x * (0.42 + 0.4 * u) * pulse + nl.x * (0.18 + 0.4 * u) + close * (0.3 + 0.4 * u) + inside * 0.03 * u) + HOT * (nl.y * 0.35 + close * 0.15 * u);
dark = inside * (0.25 + 0.3 * u) + eg.y * 0.65 + nl.x * 0.2;
} else {
float k = exp(-since * 9.0), ck = cracks(vL, R * 1.1, seed);
float sw = band(d - min(R * 1.1, since * 22.0), 0.16) * step(since, 0.18);
glow = (C * 0.28 * k + HOT * 0.45 * k * (1.0 - smoothstep(0.0, R * 0.45, d))) * inside + (C * 0.7 + HOT * 0.3 * k) * ck * exp(-since * 2.8) + HOT * sw * 0.3;
dark = inside * 0.42 * exp(-since * 1.6) + ck * 0.35 * exp(-since * 1.3) + eg.y * 0.4 * exp(-since * 4.0);
}
} else if (mode < 4.5) {

float len = vB.x, hw = vB.y * 0.5, lit = vB.z, burn = vB.w, s = vL.x, a = vL.y;
float fl = floor(uTime * 16.0);
float n = uLite > 0.5 ? sin(a * 2.3 + seed + fl) * 0.5 : vnoise(vec2(a * 1.4 + seed, fl * 1.3)) - 0.5;
float on = step(0.0, a) * (1.0 - smoothstep(lit - 0.3, lit, a)) * step(a, len);
float fil = band(s - n * hw * 1.2, 0.04) * on;
float head = exp(-pow((a - burn) * 1.1, 2.0)) * step(0.0, burn) * (1.0 - smoothstep(len - 0.2, len + 0.6, burn)) * (1.0 - smoothstep(hw, hw * 2.2, abs(s)));
float behind = step(a, burn) * step(0.0, a) * (1.0 - smoothstep(hw * 0.5, hw * 1.2, abs(s))) * exp(-max(burn - a, 0.0) * 0.25);
glow = C * (fil * (0.45 + 0.35 * u) * (1.0 - behind * 0.6) + head * 0.9) + HOT * (head * 0.6 + fil * 0.2);
dark = behind * 0.3 + fil * 0.15;
} else if (mode < 5.5) {

float len = vB.x, hw = vB.y * 0.5, way = vB.z, s = vL.x, a = vL.y, fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, abs(s));
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
vec2 eS = vec2(band(abs(s) - hw + 0.15, 0.1), band(abs(s) - hw - 0.03, 0.08)), eA = edge(a - len);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(0.0, a) * step(a, len + 0.1), eA.y * step(abs(s), hw + 0.1));
float fl = floor(uTime * 14.0);
float n = uLite > 0.5 ? sin(a * 1.9 + seed + fl) * 0.5 : vnoise(vec2(a * 1.2 + seed, fl)) - 0.5;
float fil = band(s - n * hw * 1.1, 0.05) * inside;
if (since < 0.0) {

float sp = 1.8, cy = (fract(a / sp) - 0.5) * sp, cx = way * s - hw - 0.75;
float chev = band(cx + abs(cy) * 0.85 - 0.15, 0.08) * step(abs(cy), 0.5) * step(0.9, a) * step(a, len - 0.4) * step(abs(cx), 0.75);
float last = smoothstep(0.75, 1.0, u);
glow = C * (rimC * (0.65 + 0.55 * u) * pulse + inside * (0.05 + 0.06 * u + 0.08 * last) + fil * u * 0.5 + chev * (0.35 + 0.3 * u)) + HOT * (chev * 0.1 + rimC * 0.12);
dark = inside * (0.3 + 0.2 * u) + rimD * 0.7 + chev * 0.2;
} else {
float core = exp(-s * s * 3.0) * inside;
glow = C * (inside * 0.08 + rimC * 0.7 + fil * 0.6 + core * 0.1) + HOT * (fil * 0.35 + rimC * 0.15);
dark = inside * 0.42 + rimD * 0.65;
}
} else if (mode < 6.5) {

float R = vB.x, way = vB.y, d = length(vL), th = atan(vL.x, vL.y);
float N = floor(6.2831853 * R / 2.6), c = fract(th / 6.2831853 * N) - 0.5;
vec2 q = vec2(c * 6.2831853 * R / N * way, d - R);
float chev = band(q.x - 0.2 + abs(q.y) * 0.9, 0.08) * step(abs(q.y), 0.42) * step(abs(q.x), 0.8);
glow = C * chev * (0.5 + 0.4 * u) * pulse + HOT * chev * 0.15;
dark = chev * 0.3;
} else if (mode < 7.5) {

float R = vB.x, tau = vB.y, sd = vB.z, d = length(vL), th = atan(vL.x * sd, vL.y);
float t0 = 0.9 / max(d, 0.5), w = clamp(1.0 - (th - t0) / max(tau, 0.01), 0.0, 1.0) * step(t0, th) * step(d, R) * smoothstep(0.6, 1.4, d);
float n = uLite > 0.5 ? 0.5 : vnoise(vL * 1.7 + seed);
float ember = smoothstep(0.62, 0.8, n) * w * w;
glow = C * (ember * 0.35 + w * w * w * 0.06);
dark = w * 0.3 * (0.7 + 0.3 * n);
} else {

float R = vB.x, d = length(vL);
float line = band(d - R, vB.y), ln2 = band(d - R + vB.y + 0.05, 0.05);
glow = C * line * 0.6 + HOT * line * 0.3;
dark = ln2 * 0.4;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function z6() {
  return new U0({
    ...V5,
    uniforms: { uTime: nu, uLite: iu },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind > 0.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE;
${K5}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float ends = smoothstep(0.0, 0.1, v) * (1.0 - smoothstep(0.9, 1.0, v));
float core = exp(-x * x * 70.0), halo = exp(-x * x * 5.0);
col = (HOT * core * ex + C * (core * 0.6 + halo * 0.4)) * ends;
a = core * 0.15 * ends;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + HOT * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else {

vec2 p = (vUv - 0.5) * 2.0; float d = length(p), R = 0.25 + 0.65 * u;
float ring = band(d - R, 0.035 + 0.03 * (1.0 - u));
float st = band(fract(atan(p.y, p.x) / 6.2831853 * 12.0) - 0.5, 0.12) * band(d - R, 0.07);
col = C * (ring * 0.8 + st * 0.6) + HOT * (ring * 0.35 + st * 0.5);
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function C6() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let bh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = C6()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const At = { g: null, a: null, jobs: [], driver: null };
function Y5(e) {
  (At.g || ((At.g = new bh(M6(), 96, 5)), (At.a = new bh(z6(), 420, 12, ['aP', 'aD', 'aC', 'aE']))),
    At.g.attach(e.scene),
    At.a.attach(e.scene));
}
function A6(e, t) {
  (Y5(e),
    At.jobs.push(t),
    (!At.driver || !e.fx.effects.includes(At.driver)) && (At.driver = e.fx.add({ update: (o) => R6(e, o) })));
}
function R6(e, t) {
  ((nu.value = e.fx.time), (iu.value = on(e) === 'low' ? 1 : 0), At.g.begin(), At.a.begin());
  for (let o = At.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = At.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] kingDrum', a);
    }
    s || At.jobs.splice(o, 1);
  }
  return (At.g.end(), At.a.end(), At.jobs.length ? !0 : ((At.driver = null), !1));
}
function ui(e, t, o, s) {
  let a = 0,
    n = -1;
  A6(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function De(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = At.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function Il(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = At.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const Bo = (e, t, o, s, a, n, i = 0) => Il(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i),
  L6 = (e, t, o, s, a, n, i) => Il(2, e, t, o, 0, 1, 0, s, s, a, n, i, 0, 0);
let gr = 1;
const xo = () => ((gr = (gr * 16807) % 2147483647), gr / 2147483647 - 0.5),
  oo = new Float32Array(72);
function co(e, t, o, s, a, n, i, l, r, c, d, p, f = 1, u = 0, h = 0) {
  if (d <= 0.003) return;
  gr = (((Math.floor(p * 7919) % 2147483646) + 2147483646) % 2147483646) + 1;
  const x = s - e,
    m = a - t,
    v = n - o,
    y = Math.hypot(x, m, v);
  if (y < 0.05) return;
  const B = x / y,
    L = m / y,
    b = v / y;
  let A = -b,
    w = 0,
    C = B,
    M = Math.hypot(A, C);
  (M < 0.2 && ((A = 1), (w = 0), (C = 0), (M = 1)), (A /= M), (C /= M));
  const R = L * C - b * w,
    $ = b * A - B * C,
    U = B * w - L * A,
    z = Math.max(1, Math.min(23, i)),
    T = y * l;
  let D = 0,
    P = 0;
  for (let k = 0; k <= z; k++) {
    const S = k / z,
      q = Math.sin(S * au);
    k > 0 && k < z && ((D = D * 0.45 + xo() * T), (P = P * 0.45 + xo() * T));
    const F = k > 0 && k < z ? D * (0.35 + 0.65 * q) : 0,
      O = k > 0 && k < z ? P * (0.35 + 0.65 * q) : 0;
    ((oo[k * 3] = e + x * S + A * F + R * O),
      (oo[k * 3 + 1] = t + m * S + w * F + $ * O + u * q),
      (oo[k * 3 + 2] = o + v * S + C * F + U * O));
  }
  for (let k = 0; k < z; k++) {
    const S = oo[k * 3],
      q = oo[k * 3 + 1],
      F = oo[k * 3 + 2],
      O = oo[k * 3 + 3] - S,
      _ = oo[k * 3 + 4] - q,
      N = oo[k * 3 + 5] - F,
      I = Math.hypot(O, _, N) || 1,
      g = Math.min(0.12, r * 0.25);
    Il(
      0,
      S - (O / I) * g,
      q - (_ / I) * g,
      F - (N / I) * g,
      O / I,
      _ / I,
      N / I,
      I + g * 2,
      r,
      c,
      d,
      0,
      0,
      f,
    );
  }
  const E = Math.min(h, 3);
  for (let k = 0; k < E; k++) {
    const S = 1 + Math.floor((xo() + 0.5) * (z - 1)),
      q = y * (0.18 + 0.15 * (xo() + 0.5));
    let F = B + A * xo() * 1.6 + R * xo() * 1.6,
      O = L + w * xo() * 1.6 + $ * xo(),
      _ = b + C * xo() * 1.6 + U * xo() * 1.6;
    const N = Math.hypot(F, O, _) || 1;
    ((F /= N), (O /= N), (_ /= N));
    const I = k * 7;
    ((oe[I] = oo[S * 3]),
      (oe[I + 1] = oo[S * 3 + 1]),
      (oe[I + 2] = oo[S * 3 + 2]),
      (oe[I + 3] = oe[I] + F * q),
      (oe[I + 4] = Math.max(0.1, oe[I + 1] + O * q)),
      (oe[I + 5] = oe[I + 2] + _ * q),
      (oe[I + 6] = xo() * 999));
  }
  for (let k = 0; k < E; k++) {
    const S = k * 7;
    co(
      oe[S],
      oe[S + 1],
      oe[S + 2],
      oe[S + 3],
      oe[S + 4],
      oe[S + 5],
      Math.max(2, z >> 2),
      l * 1.3,
      r * 0.6,
      c,
      d * 0.8,
      oe[S + 6],
      f * 0.8,
      0,
      0,
    );
  }
}
const oe = new Float32Array(21),
  ze = (e) => !!e && !e.dead;
function Q5(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
const ec = (e, t) => Q5(e, 'drums', t, 4.4, -0.9),
  Mh = au * 1.42;
function oc(e, t) {
  (ec(e, Bi), Q5(e, 'chest', yh, 3, 0.3));
  const o = Math.min(4, Math.max(0.8, Bi.distanceTo(yh) / 0.972)),
    s = 0.82 * o,
    a = e.rotY || 0,
    n = Math.cos(a),
    i = -Math.sin(a);
  for (let l = 0; l < 7; l++) {
    const r = -Mh / 2 + 0.17 + (l / 6) * (Mh - 0.34),
      c = Math.sin(r) * s;
    t[l].set(Bi.x + n * c, Bi.y + Math.cos(r) * s, Bi.z + i * c);
  }
  return t;
}
const Fe = Array.from({ length: 7 }, () => new W());
function fo(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const Zo = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  Z5 = (e, t, o, s, a, n, i, l, r, c = 0.35) =>
    e.smoke.emit(t, o, s, a, n, i, l, r * 0.5, r * 1.5, y6, [0.08, 0.06, 0.05], c, 2.4, -0.3),
  Nl = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  lu = (e) => Math.max(0, F0.indexOf(e.el));
function sc(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const ac = (e, t, o, s, a) => e.fx.flash(t, new Ae(o[0] / 3, o[1] / 3, o[2] / 3), s, a, 3),
  sa = (e, t, o = 14) => t + Math.floor(e * o) * 13.7;
function S6(e, t, o) {
  const { fx: s } = e,
    a = en(t.el),
    n = Nl(a, 0.35),
    i = t.t,
    l = on(e),
    r = l === 'low',
    c = { x: t.x, y: 0, z: t.z },
    d = t.r / t.speed,
    p = i + (t.n - 1) * t.gap,
    f = p + d,
    u = Array.from({ length: t.n }, () => Math.random() * 40),
    h = new Array(t.n).fill(!1),
    x = new Array(t.n).fill(!1),
    m = r ? 3 : l === 'mid' ? 5 : 7,
    v = Math.round(t.r * 4.4),
    y = new W(t.x, 4.4, t.z);
  (ze(o) && o.model.play('cast', i),
    fo(e, c, 24, () => {
      var b, A;
      (A = (b = e.audio).boom) == null || A.call(b, 0.2);
    }));
  let B = 0,
    L = 0;
  ui(e, o, f + 0.5, (b, A, w, C) => {
    const M = Math.min(1, b / i),
      R = (1 - le(f - 0.1, f + 0.35, b)) * A,
      $ = Math.min(1, b / 0.2);
    ze(o) && ec(o, y);
    let U = b < i ? 0.35 * M * (0.5 + 0.5 * Math.sin(b * (20 + 34 * M))) : 0;
    for (let z = 0; z < t.n; z++) {
      const T = b - i - z * t.gap;
      T >= 0 && (U = Math.max(U, Math.exp(-T * 7)));
    }
    if (
      (De(1, t.x, t.z, 1, 0, t.r, 0.19, v, 0.2 + 0.25 * M + 0.25 * U, a, M, -1, $ * R, 0),
      De(1, t.x, t.z, 1, 0, 2.1, 0.17, 14, U, a, 1, -1, $ * (1 - le(p + 0.3, p + 0.7, b)) * A, 0),
      b < i && !C)
    ) {
      if (((L += w * (8 + 20 * M)), L >= 1)) {
        if (((L = 0), ze(o))) {
          const z = oc(o, Fe)[(Math.random() * 7) | 0];
          Zo(
            s,
            z.x,
            z.y,
            z.z,
            u0(-2, 2),
            u0(0.5, 3),
            u0(-2, 2),
            u0(0.15, 0.3),
            u0(0.1, 0.16),
            ie,
            a,
            1,
            1,
            4,
          );
        }
        e.near(c, 18) && s.addShake(0.03 + 0.06 * M);
      }
      Bo(y.x, y.y, y.z, 2 + 2.5 * M, a, 0.35 * M * A, 0.4);
    }
    for (let z = 0; z < t.n; z++) {
      const T = b - i - z * t.gap;
      if (T < 0) continue;
      if (
        (h[z] ||
          ((h[z] = !0),
          C ||
            (ze(o) && o.model.play(z % 2 ? 'attack2' : 'attack', Math.min(0.5, t.gap)),
            s.burst(oa(t.x, 0, t.z), {
              n: r ? 5 : 10,
              speed: 6,
              up: 3,
              life: 0.35,
              size: 0.2,
              y: 0.3,
              c0: ie,
              c1: a,
            }),
            sc(e, c, 16, z === 0 ? 0.35 : 0.2),
            fo(e, c, 24, () => {
              var E, k, S, q;
              ((k = (E = e.audio).boom) == null || k.call(E, z === 0 ? 0.6 : 0.42),
                z === 0 && ((q = (S = e.audio).quake) == null || q.call(S, 0.35)));
            }))),
        T < 0.16)
      ) {
        const E = (1 - T / 0.16) * A;
        (co(y.x, y.y, y.z, t.x, 0.1, t.z, r ? 4 : 6, 0.12, 0.55, a, E, sa(T, u[z], 30), 1.2, 0, r ? 0 : 1),
          Bo(t.x, 0.4, t.z, 2.4, a, E * 0.45, 0.5));
      }
      T < 0.35 && L6(y.x, y.y, y.z, 2.2 + 3 * T, a, (1 - T / 0.35) * 0.8 * A, T / 0.35);
      const D = T * t.speed;
      if (D > t.r) {
        if (!x[z] && ((x[z] = !0), !C))
          for (let E = 0; E < (r ? 6 : 14); E++) {
            const k = u0(0, $n);
            Zo(
              s,
              t.x + Math.cos(k) * t.r,
              0.2,
              t.z + Math.sin(k) * t.r,
              Math.cos(k) * u0(1, 2),
              u0(1, 2.5),
              Math.sin(k) * u0(1, 2),
              0.3,
              0.12,
              ie,
              a,
              1,
              1,
              6,
              1,
            );
          }
        continue;
      }
      const P = Math.min(1, D / 0.5 + 0.35) * (1 - 0.35 * le(t.r * 0.75, t.r, D)) * A;
      if ((De(0, t.x, t.z, 1, 0, D, t.band, 0, 0, a, 1, 0, P, u[z]), D > 1.2)) {
        const E = Math.floor(b * 12),
          k = Math.min(0.7, 1.5 / D);
        for (let S = 0; S < m; S++) {
          const q = u[z] + S * ($n / m) + ((E * 2.39 + S * 1.7) % 1) * 0.9,
            F = D + t.band * 0.15,
            O = t.x + Math.cos(q) * F,
            _ = t.z + Math.sin(q) * F,
            N = t.x + Math.cos(q + k) * F,
            I = t.z + Math.sin(q + k) * F;
          co(
            O,
            0.1,
            _,
            N,
            0.1,
            I,
            4,
            0.18,
            0.32,
            a,
            P * 0.9,
            u[z] * 3 + S * 7 + E,
            1,
            0.55 + 0.3 * Math.sin(E + S),
          );
        }
      }
      if (!C)
        for (B += w * (r ? 6 : 16) * Math.min(1, D / 4); B >= 1;) {
          B -= 1;
          const E = u0(0, $n),
            k = D + t.band * 0.3;
          Zo(
            s,
            t.x + Math.cos(E) * k,
            0.15,
            t.z + Math.sin(E) * k,
            Math.cos(E) * 2.5,
            u0(1.2, 3),
            Math.sin(E) * 2.5,
            u0(0.25, 0.45),
            u0(0.1, 0.16),
            ie,
            n,
            1,
            1,
            6,
            1,
          );
        }
    }
    return !0;
  });
}
function $6(e, t, o) {
  const { fx: s } = e,
    a = en(t.el),
    n = Nl(a, 0.35),
    i = t.t,
    l = t.half,
    r = on(e) === 'low',
    c = t.cells.map(([x, m]) => ({
      x,
      z: m,
      seed: Math.random() * 40,
      ox: u0(-1.5, 1.5),
      oz: u0(-1.5, 1.5),
    }));
  let d = 0,
    p = 0;
  for (const x of c) ((d += x.x / c.length), (p += x.z / c.length));
  const f = { x: d, y: 0, z: p };
  (ze(o) && o.model.play('castUp', i / 0.8),
    fo(e, f, 26, () => {
      var x, m;
      (m = (x = e.audio).boom) == null || m.call(x, 0.25);
    }));
  let u = !1,
    h = 0;
  ui(e, o, i + 1.4, (x, m, v, y) => {
    const B = x - i,
      L = Math.min(1, x / i),
      b = Math.min(1, x / 0.1) * (1 - le(0.5, 1.4, B)) * m;
    for (const w of c) De(2, w.x, w.z, 1, 0, l, 0, 0, 0, a, L, B, b, w.seed);
    if (B < 0) {
      for (const C of c)
        Bo(C.x + C.ox * 0.3, 9.5, C.z + C.oz * 0.3, 1.5 + 4.5 * L * L, a, (0.15 + 0.35 * L) * m, L * 0.6);
      if (y) return !0;
      h += v * (r ? 6 : 14) * c.length * (0.3 + L);
      const w = Math.floor(x * 10);
      if (!r && L > 0.35)
        for (let C = 0; C < c.length; C++) {
          const M = c[C],
            R = (w + C) % 4,
            $ = ((w * 0.618 + C * 0.37) % 1) * 2 - 1,
            U = l - 0.55,
            z = M.x + (R < 2 ? (R ? U : -U) : $ * U),
            T = M.z + (R < 2 ? $ * U : R === 2 ? U : -U);
          co(
            z,
            0.1,
            T,
            z + u0(-0.3, 0.3),
            0.9 + 0.8 * L,
            T + u0(-0.3, 0.3),
            3,
            0.25,
            0.25,
            a,
            0.7 * L * m,
            w * 3 + C,
            1,
            0,
          );
        }
      for (; h >= 1;) {
        h -= 1;
        const C = c[(Math.random() * c.length) | 0],
          M = l - 0.55,
          R = u0(-M, M),
          $ = Math.random() < 0.5,
          U = C.x + ($ ? R : Math.random() < 0.5 ? -M : M),
          z = C.z + ($ ? (Math.random() < 0.5 ? -M : M) : R);
        Zo(s, U, 0.12, z, 0, u0(1.5, 3.5), 0, u0(0.25, 0.45), u0(0.1, 0.15), ie, n, 1, 0.5, -1);
      }
      return !0;
    }
    const A = (B < 0.06 ? 1 : B < 0.1 ? 0.35 : B < 0.15 ? 1 : 1 - le(0.15, 0.32, B)) * m;
    if (A > 0.003)
      for (const w of c)
        (co(
          w.x + w.ox,
          15,
          w.z + w.oz,
          w.x,
          0.05,
          w.z,
          r ? 7 : 11,
          0.07,
          1.4,
          a,
          A,
          sa(B, w.seed, 22),
          1.6,
          0,
          r ? 1 : 3,
        ),
          r || Il(0, w.x + w.ox, 15, w.z + w.oz, -w.ox / 15, -1, -w.oz / 15, 15, 3.2, a, A * 0.22, 0, 0, 0),
          Bo(w.x, 0.6, w.z, 5.5, a, A * 0.6, 1));
    if (!u && !y) {
      ((u = !0), ac(e, f, a, 3, 0.3));
      for (const w of c) {
        if (
          (s.burst(oa(w.x, 0, w.z), {
            n: r ? 8 : 18,
            speed: 8,
            up: 6,
            life: 0.5,
            size: 0.22,
            y: 0.3,
            c0: ie,
            c1: a,
            grav: 9,
          }),
          !r)
        )
          for (let C = 0; C < 4; C++)
            Z5(
              s,
              w.x + u0(-2, 2),
              0.3,
              w.z + u0(-2, 2),
              u0(-1, 1),
              u0(0.4, 1.2),
              u0(-1, 1),
              u0(0.7, 1.1),
              2,
              0.3,
            );
        e.near(oa(w.x, 0, w.z), l + 3) && s.addShake(0.45);
      }
      (sc(e, f, 20, 0.15),
        fo(e, f, 26, () => {
          var w, C, M, R, $, U;
          ((C = (w = e.audio).boom) == null || C.call(w, 0.8),
            (R = (M = e.audio).explode) == null || R.call(M, 0.45),
            (U = ($ = e.audio).quake) == null || U.call($, 0.35));
        }));
    }
    return !0;
  });
}
function T6(e, t, o) {
  const { fx: s } = e,
    a = en(t.el),
    n = Nl(a, 0.35),
    i = t.t,
    l = t.r,
    r = on(e) === 'low',
    c = [];
  let d = null,
    p = 1 / 0;
  for (const [x, m, v] of t.pts)
    ((!d || v <= p) && ((d = { pts: [] }), c.push(d)),
      d.pts.push({ x, z: m, d: v, seed: Math.random() * 40, hit: !1 }),
      (p = v));
  for (const x of c) {
    const m = x.pts[0],
      v = x.pts[x.pts.length - 1];
    let y = v.x - t.x,
      B = v.z - t.z;
    const L = Math.hypot(y, B) || 1;
    ((y /= L), (B /= L), (x.dx = y), (x.dz = B), (x.len = L + l * 0.6), (x.seed = Math.random() * 40));
    for (const b of x.pts) b.dist = (b.x - t.x) * y + (b.z - t.z) * B;
    ((x.at = (b) => {
      const A = x.pts;
      if (b <= i + A[0].d) {
        const w = (A.length > 1 && A[1].d - A[0].d) || 0.15,
          C = A.length > 1 ? A[1].dist - A[0].dist : 3;
        return A[0].dist + ((b - i - A[0].d) / w) * C;
      }
      for (let w = 1; w < A.length; w++)
        if (b <= i + A[w].d) {
          const C = (b - i - A[w - 1].d) / Math.max(0.01, A[w].d - A[w - 1].d);
          return A[w - 1].dist + (A[w].dist - A[w - 1].dist) * C;
        }
      return A[A.length - 1].dist + (b - i - A[A.length - 1].d) * 18;
    }),
      (x.p0 = m));
  }
  const f = t.pts.reduce((x, m) => Math.max(x, m[2]), 0);
  (ze(o) && o.model.play('castUp', i / 0.8),
    fo(e, oa(t.x, 0, t.z), 24, () => {
      var x, m;
      (m = (x = e.audio).boom) == null || m.call(x, 0.3);
    }));
  let u = 0,
    h = 0;
  ui(e, o, f + i + 1.3, (x, m, v, y) => {
    const B = Math.min(1, x / i),
      L = 1 - le(f + i + 0.2, f + i + 0.9, x);
    for (const b of c) {
      let A = 0;
      for (const w of b.pts) x >= w.d && (A = Math.max(A, w.dist + l * 0.6));
      ((A = Math.max(A, Math.min(b.len, (x / 0.12) * 3))),
        De(4, t.x, t.z, b.dx, b.dz, b.len, 1.1, A, b.at(x), a, B, 0, Math.min(1, x / 0.1) * L * m, b.seed));
      for (const w of b.pts) {
        const C = x - w.d;
        if (C < 0) continue;
        const M = C - i,
          R = Math.min(1, C / i),
          $ = Math.min(1, C / 0.1) * (1 - le(0.35, 1, M)) * m;
        if ((De(3, w.x, w.z, b.dx, b.dz, l, 0, 0, 0, a, R, M, $, w.seed), !(M < 0))) {
          if (M < 0.18) {
            const U = (1 - M / 0.18) * m,
              z = sa(M, w.seed, 30);
            for (let T = 0; T < (r ? 2 : 3); T++) {
              const D = w.seed + T * 2.1,
                P = 0.9;
              co(
                w.x,
                0.05,
                w.z,
                w.x + Math.cos(D) * P,
                2.2 + T * 0.6,
                w.z + Math.sin(D) * P,
                4,
                0.2,
                0.4,
                a,
                U,
                z + T * 5,
                1.2,
              );
            }
            Bo(w.x, 0.5, w.z, 4, a, U * 0.6, 0.9);
          }
          if (!w.hit) {
            if (((w.hit = !0), y)) continue;
            const U = oa(w.x, 0, w.z);
            if (
              (s.burst(U, {
                n: r ? 5 : 10,
                speed: 6,
                up: 5,
                life: 0.4,
                size: 0.2,
                y: 0.3,
                c0: ie,
                c1: a,
                grav: 8,
              }),
              !r)
            )
              for (let z = 0; z < 2; z++)
                Z5(
                  s,
                  w.x + u0(-1, 1),
                  0.3,
                  w.z + u0(-1, 1),
                  u0(-0.6, 0.6),
                  u0(0.4, 1),
                  u0(-0.6, 0.6),
                  u0(0.5, 0.9),
                  1.6,
                  0.3,
                );
            (e.near(U, l + 1.5) ? s.addShake(0.3) : e.near(U, 10) && s.addShake(0.08),
              u++ % 3 === 0 &&
                fo(e, U, 20, () => {
                  var z, T, D, P;
                  ((T = (z = e.audio).explode) == null || T.call(z, 0.3),
                    (P = (D = e.audio).boom) == null || P.call(D, 0.3));
                }));
          }
        }
      }
    }
    if (y || x > f + i) return !0;
    for (h += v * (r ? 8 : 20); h >= 1;) {
      h -= 1;
      const b = c[(Math.random() * c.length) | 0],
        A = u0(Math.max(1, b.at(x)), b.len);
      Zo(
        s,
        t.x + b.dx * A,
        0.12,
        t.z + b.dz * A,
        0,
        u0(0.8, 2),
        0,
        u0(0.2, 0.4),
        u0(0.09, 0.14),
        ie,
        n,
        1,
        0.6,
        -0.5,
      );
    }
    return !0;
  });
}
function E6(e, t, o) {
  const { fx: s } = e,
    a = en(t.el),
    n = Nl(a, 0.35),
    i = t.t,
    l = t.n,
    r = t.turn >= 0 ? 1 : -1,
    c = on(e),
    d = c === 'low',
    p = { x: t.x, y: 0, z: t.z },
    f = Array.from({ length: l }, () => Math.random() * 40),
    u = Math.round(t.len * 4.4),
    h = d ? 7 : c === 'mid' ? 10 : 13,
    x = new W(t.x, 4.4, t.z);
  (ze(o) && o.model.play('castUp', i / 0.8),
    fo(e, p, 26, () => {
      var L, b;
      (b = (L = e.audio).boom) == null || b.call(L, 0.3);
    }),
    e.after(i, () => {
      ze(o) && o.model.play('cast', t.dur);
    }));
  let m = !1,
    v = 0,
    y = 0,
    B = !1;
  ui(e, o, i + t.dur + 0.7, (L, b, A, w) => {
    const C = L - i,
      M = Math.min(1, L / i),
      R = G5(C / t.dur),
      $ = t.turn * R,
      U = Math.min(1, L / 0.15),
      z = (1 - le(t.dur, t.dur + 0.4, C)) * b;
    (ze(o) && ec(o, x),
      De(1, t.x, t.z, 1, 0, t.len, 0.19, u, 0.25 + 0.3 * M, a, M, -1, U * z, 0),
      De(6, t.x, t.z, 1, 0, t.len + 0.8, r, 0, 0, a, M, C, U * z * (C < 0 ? 1 : 0.7), 0));
    for (let T = 0; T < l; T++) {
      const D = t.a0 + $ + (T / l) * $n,
        P = Math.cos(D),
        E = Math.sin(D);
      if (
        (De(5, t.x, t.z, P, E, t.len, t.w, r, 0, a, M, C < 0 ? C : 0.01, U * z, f[T]),
        C > 0 &&
          R < 1 &&
          De(
            7,
            t.x,
            t.z,
            P,
            E,
            t.len,
            Math.min(Math.abs($) + 0.1, 0.55),
            -r,
            0,
            a,
            1,
            C,
            z * le(0, 0.2, C),
            f[T],
          ),
        C < -0.25)
      )
        continue;
      if (C < 0) {
        const _ = le(-0.25, -0.05, C) * b;
        co(
          x.x,
          x.y,
          x.z,
          t.x + P * 2,
          0.3,
          t.z + E * 2,
          d ? 4 : 6,
          0.12,
          0.45,
          a,
          _,
          sa(L, f[T], 24),
          1,
          0.6,
        );
        continue;
      }
      if (z <= 0.003) continue;
      const k = sa(L, f[T], 14),
        S = t.x + P * 0.9,
        q = t.z + E * 0.9,
        F = t.x + P * t.len,
        O = t.z + E * t.len;
      (Il(0, S, 0.55, q, P, -0.012, E, t.len - 0.9, t.w * 1.2, a, 0.15 * z, 0, 0, 0.1),
        co(S, 0.75, q, F, 0.35, O, h, 0.045, 0.5, a, z, k, 1.1),
        d || co(S, 0.6, q, F, 0.25, O, h - 2, 0.06, 0.3, a, 0.6 * z, k + 77, 1, 0, c === 'high' ? 1 : 0),
        Bo(F, 0.5, O, 1.6, a, 0.3 * z, 0.5));
    }
    if (C < 0) return (Bo(x.x, x.y, x.z, 1.5 + 2.5 * M, a, 0.4 * M * b, 0.5), !0);
    if (
      (!m &&
        !w &&
        ((m = !0),
        ac(e, p, a, 3, 0.3),
        sc(e, p, t.len + 2, 0.4, 0.12),
        fo(e, p, 26, () => {
          var T, D, P, E, k, S;
          ((D = (T = e.audio).boom) == null || D.call(T, 0.75),
            (E = (P = e.audio).explode) == null || E.call(P, 0.4),
            (S = (k = e.audio).quake) == null || S.call(k, 0.3));
        })),
      w || R >= 1)
    ) {
      if (!B && R >= 1 && !w) {
        B = !0;
        for (let T = 0; T < l; T++) {
          const D = t.a0 + t.turn + (T / l) * $n;
          for (let P = 0; P < (d ? 4 : 9); P++) {
            const E = u0(1, t.len);
            Zo(
              s,
              t.x + Math.cos(D) * E,
              0.3,
              t.z + Math.sin(D) * E,
              u0(-1, 1),
              u0(1.5, 3),
              u0(-1, 1),
              u0(0.3, 0.5),
              u0(0.12, 0.18),
              ie,
              a,
              1,
              1,
              6,
              1,
            );
          }
        }
      }
      return !0;
    }
    for (
      (y += A) >= 0.32 &&
        ((y = 0),
        fo(e, p, 22, () => {
          var T, D;
          return (D = (T = e.audio).boom) == null ? void 0 : D.call(T, 0.18);
        }),
        e.near(p, 16) && s.addShake(0.06)),
        v += A * (d ? 10 : 26);
      v >= 1;
    ) {
      v -= 1;
      const T = (Math.random() * l) | 0,
        D = t.a0 + $ + (T / l) * $n,
        P = u0(1, t.len),
        E = -Math.sin(D) * r,
        k = Math.cos(D) * r;
      Zo(
        s,
        t.x + Math.cos(D) * P,
        0.3,
        t.z + Math.sin(D) * P,
        E * u0(1, 3),
        u0(0.8, 2.4),
        k * u0(1, 3),
        u0(0.2, 0.4),
        u0(0.1, 0.16),
        ie,
        n,
        1,
        1,
        5,
        1,
      );
    }
    return !0;
  });
}
function B6(e, t) {
  if (!ze(t)) return;
  const { fx: o } = e,
    s = en(lu(t)),
    a = on(e) === 'low',
    n = Math.random() * 40,
    i = Math.sign(t.pos.x) || -1,
    l = Math.sign(t.pos.z) || 1,
    r = i * 52.4,
    c = l * 52.2,
    d = Math.hypot(r - t.pos.x, c - t.pos.z) < 12,
    p = t.pos.x,
    f = t.pos.z,
    u = d ? r : p,
    h = d ? c : f,
    x = [3, 0, 5, 2, 6, 1, 4];
  (fo(e, t.pos, 30, () => {
    var v, y, B, L;
    ((y = (v = e.audio).boom) == null || y.call(v, 0.85),
      (L = (B = e.audio).explode) == null || L.call(B, 0.35));
  }),
    e.after(0.3, () => {
      ze(t) &&
        fo(e, t.pos, 30, () => {
          var v, y;
          return (y = (v = e.audio).quake) == null ? void 0 : y.call(v, 0.4);
        });
    }),
    d &&
      o.burst(oa(r, 0, c), {
        n: a ? 10 : 22,
        speed: 7,
        up: 4,
        life: 0.6,
        size: 0.22,
        y: 2.6,
        c0: ie,
        c1: s,
        grav: 6,
      }),
    ac(e, oa(u, 0, h), s, 4, 0.4));
  const m = new Array(7).fill(!1);
  ui(e, t, 2, (v, y, B, L) => {
    if (v < 0.3) {
      const b = (v < 0.07 ? 1 : v < 0.11 ? 0.35 : 1 - le(0.11, 0.3, v)) * y;
      co(
        u + 0.6,
        16,
        h - 0.4,
        u,
        d ? 3.9 : 4.4,
        h,
        a ? 7 : 11,
        0.07,
        0.9,
        s,
        b,
        sa(v, n, 24),
        1.4,
        0,
        a ? 0 : 2,
      );
    }
    if (d) for (const b of [-1, 1]) Bo(r, 2.55, c + b * 0.6, 3.4, s, Math.exp(-v * 3.5) * y, 0.9);
    if (
      (v < 0.9 && De(8, u, h, 1, 0, 1 + v * 16, 0.14, 0, 0, s, 1, -1, (1 - v / 0.9) * y, 0),
      De(
        1,
        p,
        f,
        1,
        0,
        5,
        0.21,
        22,
        Math.exp(-Math.max(0, v - 0.35) * 2.5),
        s,
        1,
        -1,
        le(0.2, 0.45, v) * (1 - le(1.4, 2, v)) * y,
        0,
      ),
      !ze(t))
    )
      return !0;
    oc(t, Fe);
    for (let b = 0; b < 7; b++) {
      const A = 0.3 + x[b] * 0.08;
      if (v < A) continue;
      const w = Fe[b],
        C = Math.exp(-(v - A) * 2.6) * y;
      (Bo(w.x, w.y, w.z, 1.1 + 0.8 * C, s, C, 0.8),
        !m[b] &&
          !L &&
          ((m[b] = !0),
          Zo(o, w.x, w.y, w.z, u0(-1.5, 1.5), u0(1, 2.5), u0(-1.5, 1.5), 0.35, 0.16, ie, s, 1, 1, 4)));
    }
    return !0;
  });
}
function D6(e, t) {
  if (!ze(t)) return;
  const { fx: o } = e,
    s = en(lu(t)),
    a = on(e) === 'low',
    n = Math.random() * 40,
    i = t.pos.x,
    l = t.pos.z;
  (t.model.play('castUp', 1),
    fo(e, t.pos, 30, () => {
      var d, p, f, u, h, x;
      ((p = (d = e.audio).boom) == null || p.call(d, 0.9),
        (u = (f = e.audio).explode) == null || u.call(f, 0.5),
        (x = (h = e.audio).quake) == null || x.call(h, 0.5));
    }),
    sc(e, t.pos, 20, 0.6, 0.2),
    ac(e, t.pos, s, 5, 0.45));
  const r = new W();
  let c = !1;
  ui(e, t, 1.6, (d, p, f, u) => {
    if ((ze(t) && (ec(t, r), oc(t, Fe)), d < 0.32)) {
      const m = (d < 0.08 ? 1 : d < 0.12 ? 0.3 : 1 - le(0.12, 0.32, d)) * p;
      if (
        (co(
          r.x - 0.5,
          17,
          r.z + 0.4,
          r.x,
          r.y,
          r.z,
          a ? 7 : 12,
          0.07,
          1,
          s,
          m,
          sa(d, n, 24),
          1.5,
          0,
          a ? 0 : 2,
        ),
        !a)
      )
        for (let v = 0; v < 7; v += 2)
          co(r.x, r.y, r.z, Fe[v].x, Fe[v].y, Fe[v].z, 3, 0.2, 0.3, s, m, sa(d, n + v, 24), 1);
    }
    const h = (1 - le(0.6, 1.6, d)) * p;
    for (let m = 0; m < 7; m++)
      Bo(Fe[m].x, Fe[m].y, Fe[m].z, 1.6, s, h * (0.75 + 0.25 * Math.sin(d * 30 + m * 2)), 1);
    Bo(r.x, r.y, r.z, 5 * Math.exp(-d * 3) + 1.5, s, 0.6 * h, 0.7);
    const x = Math.max(0, d - 0.08) * 11;
    return (
      x > 0 && x < 8.5 && De(0, i, l, 1, 0, x, 1, 0, 0, s, 1, 0, (1 - le(6, 8.5, x)) * p, n),
      De(1, i, l, 1, 0, 2.2, 0.17, 14, Math.exp(-d * 2), s, 1, -1, (1 - le(1, 1.6, d)) * p, 0),
      !c &&
        !u &&
        d > 0.08 &&
        ((c = !0),
        o.burst(r, { n: a ? 12 : 28, speed: 8, up: 3, life: 0.6, size: 0.24, y: 0, c0: ie, c1: s, grav: 5 }),
        o.burst(oa(i, 0, l), {
          n: a ? 8 : 18,
          speed: 9,
          up: 3,
          life: 0.45,
          size: 0.2,
          y: 0.3,
          c0: ie,
          c1: s,
          grav: 8,
        })),
      !0
    );
  });
}
let gc = 0;
function U6(e, t, o) {
  if (!ze(t) || !e.near(t.pos, 26)) return;
  const s = e.fx,
    a = (t.flags & fe.ENRAGED) !== 0,
    n = s.budget < 0.5;
  if (((gc += o * (a ? 3.5 : 1.2) * (n ? 0.6 : 1)), gc < 1)) return;
  gc = 0;
  const i = en(lu(t)),
    l = Nl(i, 0.35);
  oc(t, Fe);
  const r = (Math.random() * 7) | 0,
    c = Fe[r];
  for (let d = 0; d < (a ? 4 : 2); d++)
    Zo(
      s,
      c.x,
      c.y,
      c.z,
      u0(-1.6, 1.6),
      u0(0.4, 2.2),
      u0(-1.6, 1.6),
      u0(0.15, 0.3),
      u0(0.09, 0.14),
      ie,
      l,
      1,
      1,
      5,
    );
  if (a && !n) {
    const d = Fe[r < 6 ? r + 1 : r - 1];
    for (let p = 1; p < 5; p++) {
      const f = p / 5;
      Zo(
        s,
        c.x + (d.x - c.x) * f + u0(-0.08, 0.08),
        c.y + (d.y - c.y) * f + u0(-0.08, 0.08),
        c.z + (d.z - c.z) * f,
        0,
        0,
        0,
        0.12,
        0.12,
        ie,
        i,
        1,
        0,
        0,
      );
    }
  }
}
function k6(e) {
  (Y5(e),
    e.fx.addKeeper((t) => {
      (At.g.setWarm(t), At.a.setWarm(t));
    }));
}
const O6 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        enrage: D6,
        kcells: $6,
        kdrop: T6,
        kripple: S6,
        ksweep: E6,
        tick: U6,
        wake: B6,
        warm: k6,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  X5 = Math.PI,
  bs = X5 * 2,
  ru = { value: 0 },
  cu = { value: 0 },
  zh = F0.map((e) => B0[e].rgb),
  hi = (e) => zh[e] || zh[2],
  fu = [1.45, 1.38, 1.9],
  rl = [2.9, 1.25, 0.35],
  q6 = [2.3, 1.7, 0.6],
  P6 = [0.3, 1.05, 0.75],
  _6 = [2.3, 1.55, 0.35],
  I6 = [0.62, 0.58, 0.78],
  N6 = [0.42, 0.4, 0.56],
  va = new W();
new W();
const Tr = { x: 0, y: 0, z: 0 },
  l0 = (e, t) => e + Math.random() * (t - e),
  J5 = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  $0 = (e, t, o) => {
    const s = J5((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  sn = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  tx = (e, t, o) => ((Tr.x = e), (Tr.y = t), (Tr.z = o), Tr),
  Er = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  ex = `
const vec3 INK = vec3(0.01, 0.012, 0.03);
const vec3 SMOKE = ${Er(fu)};
const vec3 EMBER = ${Er(rl)};
const vec3 GOLD = ${Er(q6)};
const vec3 JADE = ${Er(P6)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  ox = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function F6() {
  return new U0({
    ...ox,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: ru, uLite: cu },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { float hw = aB.y * 0.5 + 0.4; lo = vec2(-hw, -0.6); hi = vec2(hw, aB.x + 0.4); }
else { float R = (mode > 2.5 && mode < 3.5 ? aB.x + aB.y : mode > 0.5 && mode < 2.5 ? aB.x + 0.7 : aB.x) + 0.4; lo = vec2(-R); hi = vec2(R); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${ex}

float curls(vec2 p, float seed){
if (uLite > 0.5) return 0.5 + 0.5 * sin(p.x * 2.2 + seed) * sin(p.y * 2.6 - uTime);
return vnoise(p + vec2(seed, -uTime * 0.6)) * 0.65 + vnoise(p * 2.3 + vec2(uTime * 0.4, seed)) * 0.35;
}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.8 + 0.2 * sin(uTime * (7.0 + 14.0 * u));
vec3 glow = vec3(0.0); float dark = 0.0;
vec3 CS = mix(SMOKE, C, 0.45);
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, sg = vB.z, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(-0.3 - fa, -0.3 + fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
float rim = max(band(as - hw + 0.08, 0.055) * inA, band(a - len + 0.08, 0.055) * inS);
float rimD = band(as - hw - 0.07, 0.05) * step(-0.3, a) * step(a, len + 0.1) + band(a - len - 0.07, 0.05) * step(as, hw + 0.1);
float n = curls(vec2(a * 0.7, s * 1.1 - sg * uTime * 1.6), seed);
float near = 0.35 + 0.65 * smoothstep(0.5, 2.5, a);
if (since < 0.0) {
float ca = (fract(a / 1.5) - 0.5) * 1.5;
float chev = band(fract((s * sg + abs(ca) * 0.8 - uTime * 1.6) / 1.1) - 0.5, 0.05) * inside * step(1.0, a) * step(abs(ca), 0.55);
glow = C * (rim * (0.4 + 0.35 * u) * pulse + inside * near * (0.03 + 0.05 * u) + chev * (0.3 + 0.3 * u)) + SMOKE * chev * 0.12;
dark = inside * (0.22 + 0.14 * u) + rimD * 0.5 + rim * 0.2;
} else {
float lead = smoothstep(-hw, hw, s * sg);
glow = C * (rim * 0.75 * pulse + inside * near * (0.06 + 0.06 * lead)) + CS * inside * near * smoothstep(0.45, 0.8, n) * 0.22;
dark = inside * 0.32 + rimD * 0.5 + rim * 0.2;
}
} else if (mode < 1.5) {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.05, 0.05);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.45, fract(ang / 6.2831853 * vB.z - uTime * 0.25)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.45 + 0.3 * u) + inside * vB.w * 0.05) + SMOKE * line * dash * 0.12;
dark = line * dash * 0.2 + ln2 * dash * 0.3 + inside * vB.w * 0.2;
} else if (mode < 2.5) {

float R = vB.x, span = vB.y, sg = sign(span), d = length(vL), x = d - R;
float phi = atan(vL.x, vL.y) * sg;
float sA = phi * R, win = smoothstep(0.12, 0.45, phi) * (1.0 - smoothstep(abs(span) - 0.4, abs(span), phi));
float chev = band(fract((sA + abs(x) * 0.75 - uTime * 2.6) / 1.4) - 0.5, 0.06) * step(abs(x), 0.6) * win;
glow = C * chev * 0.6 + SMOKE * chev * 0.15;
dark = chev * 0.25;
} else if (mode < 3.5) {

float rad = vB.x, hb = vB.y * 0.5, kind = vB.z, d = length(vL), x = d - rad, fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(hb - fd, hb + fd, abs(x));
float ang = atan(vL.y, vL.x);
float n = curls(vec2(ang * max(rad, 1.0) * 0.55, x * 1.6 - uTime * 0.5), seed);
float cl = smoothstep(0.42, 0.78, n);
if (kind < 0.5) {
float lead = band(x - hb + 0.08, 0.06), trail = band(x + hb - 0.08, 0.05), outl = band(x - hb - 0.06, 0.05) + band(x + hb + 0.06, 0.04);
glow = C * (lead * 0.62 + trail * 0.36 + inside * 0.05) + CS * inside * cl * 0.26 + SMOKE * lead * 0.14;
dark = inside * 0.3 + outl * 0.45;
} else {
float soft = exp(-x * x / (hb * hb) * 2.5);
glow = mix(SMOKE, C, 0.15) * soft * (0.04 + 0.2 * cl);
dark = soft * 0.08;
}
} else {


float R = vB.x, burn = vB.y, d = length(vL), N = 4.0, gapR = R / (N + 0.6);
float a01 = fract(atan(vL.y, vL.x) / 6.2831853 + 0.25);
float j = clamp(floor((R - d) / gapR + 0.5), 0.0, N - 1.0), rj = R - j * gapR;
float g0 = fract(seed + j * 0.37), rel = fract(a01 - g0);
float on = band(d - rj, 0.05) * step(0.04, rel) * step(rel, 0.96);

float jo = floor((R - d) / gapR), ro = R - jo * gapR;
float da = fract(a01 - fract(seed + jo * 0.37) - 0.96 + 0.5) - 0.5;
float joint = band(d * sin(da * 6.2831853), 0.05) * step(abs(da), 0.25) * step(ro - gapR, d) * step(d, ro) * step(0.0, jo) * step(jo, N - 2.0);
float line = max(on, joint);
float pos = on >= joint ? (j + (rel - 0.04) / 0.92) / N : (jo + 1.0) / N;
float done = step(pos, burn), tip = exp(-pow((pos - burn) * N * 16.0, 2.0)) * step(0.001, burn) * step(burn, 0.999);
float hub = band(d - 0.18, 0.05);
glow = SMOKE * line * (1.0 - done) * 0.32 + EMBER * line * tip * 1.6 + C * line * done * 0.12 + C * hub * 0.4 + C * (1.0 - smoothstep(0.0, R, d)) * 0.03;
dark = line * 0.25 + (1.0 - smoothstep(R - 0.2, R + 0.1, d)) * 0.12;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function g6() {
  return new U0({
    ...ox,
    uniforms: { uTime: ru, uLite: cu },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vS;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind > 0.5 && kind < 2.5) {
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
} else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE; vS = vec2(len, wid);
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vS;
${xt}
${ex}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {

float xw = (vUv.x - 0.5) * vS.y, v = vUv.y * vS.x, P = 0.34;
float cell = v / P, c = fract(cell) - 0.5, odd = mod(floor(cell), 2.0);
float ring = abs(length(vec2(xw / 0.1, c * P / 0.2)) - 0.72);
float face = (1.0 - smoothstep(0.22, 0.34, ring)) * (1.0 - odd);
float edge = (1.0 - smoothstep(0.025, 0.04, abs(xw))) * step(abs(c * P), 0.2) * odd;
float metal = max(face, edge);
float halo = exp(-xw * xw / (vS.y * vS.y) * 14.0);
col = GOLD * metal * (0.45 + 0.35 * ex) + C * halo * 0.12 * (0.5 + ex);
a = metal * 0.85;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + vec3(2.4) * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else if (kind < 2.5) {


vec2 p = (vUv - 0.5) * 2.0;
vec2 q = (p - vec2(0.0, -0.08)) / vec2(0.58, 0.52);
float r = length(q), fr = fwidth(r) + 1e-3;
float body = 1.0 - smoothstep(1.0 - fr, 1.0 + fr, r);
float lid = (1.0 - smoothstep(0.0, 0.02, abs(p.x) - (0.36 - (p.y - 0.36) * 1.1))) * step(0.3, p.y) * step(p.y, 0.6);
float fin = 1.0 - smoothstep(0.07, 0.09, length(p - vec2(0.0, 0.66)));
float hook = band(length(p - vec2(0.0, 0.8)) - 0.07, 0.025);
float bandG = band(q.y + 0.05, 0.07) * body + band(r - 0.97, 0.04);

vec2 g = q * vec2(3.2, 2.6) + vec2(0.0, 0.5);
vec2 cid = floor(g), cf = fract(g) - 0.5;
float hole = (1.0 - smoothstep(0.17, 0.25, length(cf))) * body * step(0.12, abs(q.y + 0.05)) * step(r, 0.85);
float flick = 0.7 + 0.3 * sin(uTime * 11.0 + hash21(cid) * 6.28);
float shade = 0.55 + 0.45 * clamp(-q.x * 0.5 + q.y * 0.6 + 0.5, 0.0, 1.0);
float halo = (1.0 - body) * exp(-max(r - 1.0, 0.0) * 5.0) * step(p.y, 0.55);
vec3 jade = JADE * shade * 0.5;
col = jade * body * (1.0 - hole) + EMBER * hole * flick * (0.6 + 0.9 * u) + GOLD * (bandG + lid * 0.55 + fin + hook) * 0.5
+ mix(EMBER, C, 0.5) * halo * 0.3 * (0.4 + u);
a = clamp(body + lid + fin + hook, 0.0, 1.0) * 0.95;
} else {


float xw = (vUv.x - 0.5) * vS.y, v = vUv.y, h = v * vS.x, st = step(0.5, u), mid = sin(v * 3.1416);
float amp = mix(0.08 + 0.92 * v, mid, st) * vS.y * 0.22;
float c = (sin(h * 1.1 - uTime * 1.8 + seed) * 0.65 + sin(h * 2.3 - uTime * 2.9 + seed * 2.1) * 0.35) * amp;
float w = mix(0.04 + 0.22 * v * v, 0.07 + 0.1 * mid, st);
float body = 1.0 - smoothstep(w * 0.4, w, abs(xw - c));
float n = uLite > 0.5 ? 0.6 : vnoise(vec2(h * 1.4 - uTime * 0.9, xw * 3.0 + seed));
float fade = mix(smoothstep(0.0, 0.06, v) * (1.0 - smoothstep(0.55, 1.0, v)), smoothstep(0.0, 0.1, v) * smoothstep(0.0, 0.1, 1.0 - v), st) * (0.55 + 0.45 * n);
col = mix(SMOKE, C, 0.3) * body * fade * (0.28 + 0.4 * ex);
a = body * fade * 0.4;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function H6() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let Ch = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = H6()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const Rt = { g: null, a: null, jobs: [], driver: null };
function sx(e) {
  (Rt.g || ((Rt.g = new Ch(F6(), 40, 5)), (Rt.a = new Ch(g6(), 64, 12, ['aP', 'aD', 'aC', 'aE']))),
    Rt.g.attach(e.scene),
    Rt.a.attach(e.scene));
}
function W6(e, t) {
  (sx(e),
    Rt.jobs.push(t),
    (!Rt.driver || !e.fx.effects.includes(Rt.driver)) && (Rt.driver = e.fx.add({ update: (o) => j6(e, o) })));
}
function j6(e, t) {
  ((ru.value = e.fx.time), (cu.value = sn(e) === 'low' ? 1 : 0), Rt.g.begin(), Rt.a.begin());
  for (let o = Rt.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = Rt.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] kingIncense', a);
    }
    s || Rt.jobs.splice(o, 1);
  }
  return (Rt.g.end(), Rt.a.end(), Rt.jobs.length ? !0 : ((Rt.driver = null), !1));
}
function pi(e, t, o, s) {
  let a = 0,
    n = -1;
  W6(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Xe(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = Rt.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function nc(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = Rt.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const Pa = (e, t, o, s, a, n, i = 0) => nc(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i),
  cl = (e, t, o, s, a, n, i) => nc(2, e, t, o, 0, 1, 0, s, s, a, n, i, 0, 0);
function zf(e, t, o, s, a, n, i, l, r, c, d, p) {
  const f = a - t,
    u = n - o,
    h = i - s,
    x = Math.hypot(f, u, h);
  x < 0.001 || nc(e, t, o, s, f / x, u / x, h / x, x, l, r, c, 0, d, p);
}
function G6(e, t, o, s, a, n, i, l, r, c, d) {
  const p = s - e,
    f = a - t,
    u = n - o,
    h = Math.hypot(p, f, u);
  h < 0.001 || nc(3, e, t, o, p / h, f / h, u / h, h, i, l, r, 1, c, d);
}
const Tn = (e, t, o, s, a, n, i, l, r = 0, c = 0, d = 0) =>
    zf(3, e, t, o, e + c, t + s, o + d, a, n, i, l, r),
  Ce = (e) => !!e && !e.dead;
function Fl(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.15) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 6)
  ) {
    const l = e.rotY || 0;
    o.set(e.pos.x + Math.sin(l) * a, s, e.pos.z + Math.cos(l) * a);
  }
  return o;
}
const fl = (e, t) => Fl(e, 'censer', t, 1.6, 0.8);
function Xo(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const ax = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  Lo = (e, t, o, s, a, n, i, l, r, c = 0.35) =>
    e.smoke.emit(t, o, s, a, n, i, l, r * 0.5, r * 1.5, I6, N6, c, 1.6, -0.25),
  du = (e, t, o, s, a, n, i) =>
    e.sparks.emit(t, o, s, a, n, i, l0(0.4, 0.8), l0(0.07, 0.12), 0.02, rl, [0.9, 0.2, 0.03], 1, 0.6, 5, 1),
  ic = (e) => Math.max(0, F0.indexOf(e.el));
function lc(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
function K6(e, t, o) {
  const { fx: s } = e,
    a = hi(t.el),
    n = t.t,
    i = sn(e) === 'low',
    l = { x: t.x, y: 0, z: t.z },
    r = t.turn >= 0 ? 1 : -1,
    c = Math.random() * 30,
    d = t.n || 1,
    p = t.len - 1.1,
    f = 1.2,
    u = 2.2,
    h = new W(t.x, 2.2, t.z),
    x = () => (Ce(o) ? Fl(o, 'handR', h, 2.2, 0.4) : h);
  (Ce(o) && o.model.play('castUp', n + 0.05),
    Xo(e, l, 22, () => {
      var A, w;
      (w = (A = e.audio).staffSpin) == null || w.call(A, 0.5);
    }));
  let m = !1,
    v = 0,
    y = 0,
    B = 0,
    L = !1;
  const b = n + t.dur;
  pi(e, o, b + 0.7, (A, w, C, M) => {
    const R = A - n,
      $ = Math.min(1, A / n),
      U = J5(R / t.dur),
      z = t.turn * U,
      T = (1 - $0(t.dur, t.dur + 0.4, R)) * w;
    Xe(1, t.x, t.z, 1, 0, t.len, 0.07, 40, 0, a, $, -1, Math.min(1, A / 0.15) * (R < 0 ? 0.85 : 0.45) * T, 0);
    for (let P = 0; P < d; P++) {
      const E = t.a0 + z + (P / d) * bs,
        k = Math.cos(E),
        S = Math.sin(E);
      (Xe(0, t.x, t.z, k, S, t.len, t.w, r, 0, a, $, R < 0 ? -1 : 0, Math.min(1, A / 0.1) * T, c + P),
        Xe(
          2,
          t.x,
          t.z,
          k,
          S,
          t.len,
          r * (R < 0 ? 1.4 : 1),
          0,
          0,
          a,
          1,
          -1,
          Math.min(1, A / 0.2) * (1 - $0(t.dur - 0.5, t.dur, R)) * w,
          0,
        ));
    }
    if ((x(), R < 0)) {
      const P = $0(n - 0.28, n, A),
        E = A * (7 + 9 * $),
        k = h.x + Math.cos(E) * 1.3,
        S = h.y + 1.6,
        q = h.z + Math.sin(E) * 1.3;
      for (let F = 0; F < d; F++) {
        const O = t.a0 + (F / d) * bs,
          _ = t.x + Math.cos(O) * p,
          N = t.z + Math.sin(O) * p,
          I = k + (_ - k) * P,
          g = S + (f - S) * P + Math.sin(P * X5) * 1.2,
          H = q + (N - q) * P;
        (zf(0, h.x, h.y, h.z, I, g, H, 0.32, a, w, c, $),
          cl(I, g, H, u * (0.75 + 0.25 * P), a, w, 0.4 + 0.6 * $),
          !M && !i && Math.random() < 0.5 && Lo(s, I, g + 0.5, H, 0, 0.6, 0, l0(0.6, 1), 0.9, 0.25));
      }
      return !0;
    }
    m ||
      ((m = !0),
      Ce(o) && o.model.play('spin', t.dur + 0.1),
      M ||
        (Xo(e, l, 24, () => {
          var P, E, k, S;
          ((E = (P = e.audio).whoosh) == null || E.call(P, 0.9),
            (S = (k = e.audio).flames) == null || S.call(k, 0.35));
        }),
        lc(e, l, 14, 0.25)));
    const D = $0(t.dur, t.dur + 0.3, R);
    for (let P = 0; P < d; P++) {
      const E = t.a0 + z + (P / d) * bs,
        k = Math.cos(E),
        S = Math.sin(E),
        q = p * (1 - D),
        F = t.x + k * q,
        O = t.z + S * q,
        _ = f + (h.y - f) * D;
      if (
        (zf(0, h.x, h.y, h.z, F, _, O, 0.32, a, T + D * w * 0.5, c, 1),
        cl(F, _, O, u * (1 - 0.35 * D), a, (T + D * 0.6) * w, 1),
        R < t.dur)
      ) {
        if ((Pa(F, 0.5, O, 2.6, a, 0.35 * w, 0.2), M)) continue;
        for (y += C * (i ? 14 : 34); y >= 1;) {
          y -= 1;
          const N = l0(0, 0.12) * r,
            I = E - N,
            g = t.x + Math.cos(I) * (q + l0(-0.6, 0.6)),
            H = t.z + Math.sin(I) * (q + l0(-0.6, 0.6));
          Lo(
            s,
            g,
            _ + l0(-0.2, 0.5),
            H,
            Math.cos(I) * 0.6,
            l0(0.3, 0.8),
            Math.sin(I) * 0.6,
            l0(0.7, 1.2),
            l0(1, 1.6),
            0.3,
          );
        }
        for (B += C * (i ? 6 : 16); B >= 1;)
          ((B -= 1),
            du(s, F + l0(-0.3, 0.3), _, O + l0(-0.3, 0.3), -S * r * l0(1, 3), l0(0.5, 2), k * r * l0(1, 3)));
      }
    }
    if (
      (!M &&
        R < t.dur &&
        (v += C / 0.65) >= 1 &&
        ((v = 0),
        Xo(e, tx(h.x, 0, h.z), 20, () => {
          var P, E;
          return (E = (P = e.audio).whoosh) == null ? void 0 : E.call(P, 0.5);
        })),
      !L && R >= t.dur && ((L = !0), !M))
    )
      for (let P = 0; P < (i ? 3 : 7); P++)
        Lo(
          s,
          h.x + l0(-0.6, 0.6),
          h.y,
          h.z + l0(-0.6, 0.6),
          l0(-0.5, 0.5),
          l0(0.4, 1),
          l0(-0.5, 0.5),
          l0(0.8, 1.3),
          1.4,
          0.35,
        );
    return !0;
  });
}
function V6(e, t, o) {
  const { fx: s } = e,
    a = hi(t.el),
    n = t.t,
    i = sn(e) === 'low',
    l = { x: t.x, y: 0, z: t.z },
    r = t.r / t.speed,
    c = n + (t.n - 1) * t.gap + r,
    d = Array.from({ length: t.n }, () => Math.random() * 30),
    p = Math.random(),
    f = new Array(t.n).fill(!1),
    u = new W(t.x, 2, t.z);
  (Ce(o) && o.model.play('cast', n + 0.2),
    Xo(e, l, 24, () => {
      var m, v;
      (v = (m = e.audio).chime) == null || v.call(m, 0.35);
    }));
  let h = 0,
    x = 0;
  pi(e, o, c + 0.5, (m, v, y, B) => {
    const L = Math.min(1, m / n),
      b = (1 - $0(c, c + 0.5, m)) * v;
    Xe(1, t.x, t.z, 1, 0, t.r, 0.07, 52, 0, a, L, -1, Math.min(1, m / 0.2) * 0.8 * b, 0);
    const A = Math.min(1, m / 0.15) * (1 - $0(n + 0.2, n + 0.7, m)) * v;
    if (
      (Xe(4, t.x, t.z, 1, 0, 2.6, L, 0, 0, a, L, -1, A, p),
      Ce(o) && Fl(o, 'handL', u, 2, 0.5),
      m < n && (Pa(u.x, u.y, u.z, 0.6 + 0.9 * L * L, a, (0.25 + 0.4 * L) * v, 0.4 * L), !B))
    )
      for (h += y * (i ? 6 : 16); h >= 1;) {
        h -= 1;
        const w = l0(0, bs),
          C = l0(1.2, 2.2),
          M = l0(-0.3, 0.6),
          R = Math.cos(w) * C,
          $ = M * C,
          U = Math.sin(w) * C;
        ax(s, u.x + R, u.y + $, u.z + U, -R * 2.4, -$ * 2.4, -U * 2.4, 0.4, l0(0.1, 0.16), fu, a, 0.9, 0.4);
      }
    for (let w = 0; w < t.n; w++) {
      const C = m - n - w * t.gap;
      if (C < 0) continue;
      if (!f[w] && ((f[w] = !0), !B)) {
        (Ce(o) && w > 0 && o.model.play('cast', 0.45),
          Xo(e, l, 22, () => {
            var $, U, z, T;
            ((U = ($ = e.audio).whoosh) == null || U.call($, w === 0 ? 0.6 : 0.4),
              w === 0 && ((T = (z = e.audio).chime) == null || T.call(z, 0.3)));
          }),
          w === 0 && lc(e, l, 14, 0.15));
        for (let $ = 0; $ < (i ? 3 : 6); $++)
          Lo(
            s,
            t.x + l0(-0.6, 0.6),
            0.5,
            t.z + l0(-0.6, 0.6),
            l0(-1.5, 1.5),
            l0(0.2, 0.6),
            l0(-1.5, 1.5),
            l0(0.6, 0.9),
            1.2,
            0.3,
          );
      }
      const M = C * t.speed;
      if (M > t.r) continue;
      const R = Math.min(1, M / 0.5 + 0.2) * (1 - 0.4 * $0(t.r * 0.75, t.r, M)) * v;
      if ((Xe(3, t.x, t.z, 1, 0, M, t.band, 0, 0, a, 1, 0, R, d[w]), !(B || i)))
        for (x += y * 9 * Math.min(1, M / 4); x >= 1;) {
          x -= 1;
          const $ = l0(0, bs),
            U = M + l0(-0.4, 0.4);
          Lo(
            s,
            t.x + Math.cos($) * U,
            0.3,
            t.z + Math.sin($) * U,
            Math.cos($) * t.speed * 0.5,
            l0(0.2, 0.5),
            Math.sin($) * t.speed * 0.5,
            l0(0.5, 0.8),
            1.1,
            0.22,
          );
        }
    }
    return !0;
  });
}
function Y6(e, t) {
  var f, u;
  const o = (((f = t.ids) == null ? void 0 : f.length) || 0) + 1,
    s = t.tx,
    a = t.tz;
  let n = null,
    i = null,
    l = 2.5;
  const r = (h) => {
    if (!h) return;
    const x = Math.abs(Math.hypot(h.x - s, h.z - a) - 6);
    x < l && ((l = x), (n = h.x), (i = h.z));
  };
  if ((r((u = e.player) == null ? void 0 : u.pos), e.allies))
    for (const h of e.allies.values()) r(h == null ? void 0 : h.pos);
  n === null && ((n = e.player.pos.x), (i = e.player.pos.z));
  const c = Math.max(2, Math.hypot(s - n, a - i)),
    d = Math.atan2(s - n, a - i),
    p = [];
  for (let h = 0; h < o; h++) {
    const x = d + (h / o) * bs;
    p.push([n + Math.sin(x) * c, i + Math.cos(x) * c]);
  }
  return { cx: n, cz: i, R: c, slots: p };
}
function Q6(e, t, o) {
  const { fx: s } = e,
    a = sn(e) === 'low',
    n = hi(Ce(o) ? ic(o) : 2),
    { cx: i, cz: l, R: r, slots: c } = Y6(e, t),
    d = t.x,
    p = t.z,
    f = { x: d, y: 0, z: p },
    u = Math.random() * 9,
    h = c.map(([x, m]) => ({ x, z: m, d: l0(0, 0.08), seed: Math.random() * 9, puffed: !1 }));
  for (let x = 0; x < (a ? 5 : 12); x++)
    Lo(
      s,
      d + l0(-0.7, 0.7),
      l0(0.4, 2.4),
      p + l0(-0.7, 0.7),
      l0(-0.8, 0.8),
      l0(0.6, 1.6),
      l0(-0.8, 0.8),
      l0(0.9, 1.5),
      1.8,
      0.45,
    );
  (Xo(e, f, 26, () => {
    var x, m;
    return (m = (x = e.audio).vanish) == null ? void 0 : m.call(x, 0.7);
  }),
    Xo(e, tx(i, 0, l), 26, () => {
      var x, m;
      return (m = (x = e.audio).chime) == null ? void 0 : m.call(x, 0.5);
    }),
    Ce(o) && o.model.play('cast', 0.6),
    pi(e, o, 3, (x, m, v, y) => {
      const B = (1 - $0(0.2, 1.1, x)) * m;
      (Tn(d, 0.2, p, 4.5, 1.6, n, B, u, 0.6),
        x < 0.3 && Pa(d, 1.4, p, 2.6 * (1 - x / 0.3) + 0.8, n, 0.5 * (1 - x / 0.3), 0.3));
      const L = $0(0.05, 0.4, x) * (1 - $0(2, 3, x));
      Xe(3, i, l, Math.cos(x * 0.3), Math.sin(x * 0.3), r, 2.2, 1, 0, n, 1, 0, L, u);
      for (const b of h) {
        const A = x - b.d;
        if (A < 0) continue;
        Xe(
          4,
          b.x,
          b.z,
          1,
          0,
          1.3,
          $0(0, 0.6, A),
          0,
          0,
          n,
          1,
          -1,
          Math.min(1, A / 0.1) * (1 - $0(1, 1.7, A)),
          b.seed,
        );
        const w = $0(0, 0.25, A) * (1 - $0(1.2, 2.4, A));
        if (
          (Tn(b.x, 0.15, b.z, 3.6, 1.3, n, w, b.seed, 0.5),
          Tn(b.x + 0.25, 0.15, b.z - 0.2, 2.8, 1.1, n, w * 0.7, b.seed + 3, 0.3),
          A < 0.25 && Pa(b.x, 1.2, b.z, 2.4, n, 0.45 * (1 - A / 0.25) * m, 0.2),
          !b.puffed && !y)
        ) {
          b.puffed = !0;
          for (let C = 0; C < (a ? 4 : 9); C++) {
            const M = l0(0, bs);
            Lo(
              s,
              b.x + Math.cos(M) * 0.5,
              l0(0.3, 1.8),
              b.z + Math.sin(M) * 0.5,
              Math.cos(M) * 1.4,
              l0(0.3, 1),
              Math.sin(M) * 1.4,
              l0(0.8, 1.3),
              1.6,
              0.4,
            );
          }
          if (!a)
            for (let C = 0; C < 6; C++)
              ax(
                s,
                b.x + l0(-0.5, 0.5),
                l0(0.3, 2),
                b.z + l0(-0.5, 0.5),
                0,
                l0(0.4, 1),
                0,
                l0(0.6, 1),
                l0(0.1, 0.15),
                fu,
                n,
                0.8,
                0.5,
              );
        }
      }
      return !0;
    }));
}
function Z6(e, t, o) {
  if (!Ce(o)) return;
  const { fx: s } = e,
    a = hi(ic(o)),
    n = sn(e) === 'low',
    i = Math.random() * 30,
    l = o.pos.x,
    r = o.pos.z,
    c = new W(),
    d = new W();
  (o.model.play('castUp', 1.1),
    Xo(e, o.pos, 28, () => {
      var p, f, u, h;
      ((f = (p = e.audio).gong) == null || f.call(p, 0.5),
        (h = (u = e.audio).chime) == null || h.call(u, 0.45));
    }),
    lc(e, o.pos, 18, 0.3),
    pi(e, o, 2.6, (p, f, u, h) => {
      const x = (1 - $0(1.8, 2.6, p)) * f;
      if (
        (Xe(4, l, r, 1, 0, 4.2, $0(0, 1.1, p), 0, 0, a, 1, -1, Math.min(1, p / 0.15) * x, i),
        Xe(3, l, r, 1, 0, 2 + p * 4.5, 2.6, 1, 0, a, 1, 0, $0(0, 0.3, p) * (1 - $0(1.2, 2.4, p)) * f, i),
        !Ce(o))
      )
        return !0;
      (fl(o, c), Fl(o, 'head', d, 3));
      const m = $0(0.1, 0.5, p) * x;
      (Tn(c.x, c.y + 0.2, c.z, 7.5, 2.4, a, m, i, 0.6),
        Tn(c.x + 0.3, c.y + 0.2, c.z - 0.2, 5.5, 2, a, m * 0.7, i + 4, 0.4),
        cl(c.x, c.y, c.z, 0.9, a, $0(0, 0.2, p) * (1 - $0(0.9, 1.4, p)) * f, 1));
      const v = $0(0.15, 0.4, p) * (1 - $0(1.2, 2, p)) * f;
      for (let y = 0; y < 3; y++)
        Pa(
          d.x + (y - 1) * 0.18,
          d.y + 0.75 + (y === 1 ? 0.12 : 0),
          d.z,
          0.55 + 0.25 * Math.sin(p * 9 + y),
          rl,
          v,
          0.8,
        );
      return (
        !h &&
          p < 1.2 &&
          Math.random() < (n ? 0.25 : 0.6) &&
          Lo(s, c.x, c.y + 0.4, c.z, l0(-0.3, 0.3), l0(1, 2), l0(-0.3, 0.3), l0(1, 1.6), 1.4, 0.3),
        !0
      );
    }));
}
function X6(e, t) {
  if (!Ce(t)) return;
  const { fx: o } = e,
    s = hi(ic(t)),
    a = sn(e) === 'low',
    n = Math.random() * 30,
    i = t.pos.x,
    l = t.pos.z,
    r = new W(),
    c = new W(),
    d = Math.sign(i) || -1,
    p = Math.sign(l) || -1,
    u =
      Math.hypot(i - d * 47.25, l - p * 47.25) < 12
        ? [
            [50.6, 52.7, 3.3],
            [52.7, 50.6, 3.3],
            [47.4, 52.9, 4.3],
            [52.9, 47.4, 4.3],
          ].map(([h, x, m]) => ({ x: d * h, y: m, z: p * x, seed: l0(0, 30) }))
        : [];
  Xo(e, t.pos, 26, () => {
    var h, x, m, v;
    ((x = (h = e.audio).chime) == null || x.call(h, 0.5), (v = (m = e.audio).bell) == null || v.call(m, 0.3));
  });
  for (const h of u)
    for (let x = 0; x < (a ? 2 : 5); x++)
      Lo(
        o,
        h.x + l0(-0.4, 0.4),
        h.y + 0.6,
        h.z + l0(-0.4, 0.4),
        (i - h.x) * 0.25,
        l0(-0.3, 0.2),
        (l - h.z) * 0.25,
        l0(1.2, 1.8),
        1.6,
        0.35,
      );
  pi(e, t, 2.4, (h, x, m, v) => {
    const y = (1 - $0(1.6, 2.4, h)) * x;
    if (
      (Xe(4, i, l, 1, 0, 3.2, $0(0.1, 1.2, h), 0, 0, s, 1, -1, Math.min(1, h / 0.2) * y, n),
      Xe(3, i, l, 1, 0, 1.5 + h * 4, 2.4, 1, 0, s, 1, 0, $0(0.2, 0.5, h) * (1 - $0(1.2, 2.2, h)) * x, n),
      !Ce(t))
    )
      return !0;
    (fl(t, r), Fl(t, 'head', c, 3));
    const B = $0(0, 0.6, h) * (1 - $0(1.1, 1.8, h)) * x;
    for (const b of u) G6(b.x, b.y + 0.5, b.z, r.x, r.y + 0.3, r.z, 1.4, s, B, b.seed, 0.6);
    cl(r.x, r.y, r.z, 0.85, s, $0(0.4, 0.7, h) * (1 - $0(1.1, 1.6, h)) * x, 1);
    const L = $0(0.5, 0.75, h) * (1 - $0(1.4, 2, h)) * x;
    return (Pa(c.x, c.y + 0.05, c.z, 1.2, _6, L * 0.7, 0.6), !0);
  });
}
function J6(e, t) {
  if (!Ce(t)) return;
  const { fx: o } = e,
    s = hi(ic(t)),
    a = sn(e) === 'low',
    n = Math.random() * 30,
    i = t.pos.x,
    l = t.pos.z,
    r = fl(t, new W());
  (t.model.play('castUp', 0.9),
    Xo(e, t.pos, 26, () => {
      var c, d, p, f;
      ((d = (c = e.audio).flames) == null || d.call(c, 0.5),
        (f = (p = e.audio).gong) == null || f.call(p, 0.4));
    }),
    lc(e, t.pos, 18, 0.35));
  for (let c = 0; c < (a ? 10 : 26); c++) {
    const d = l0(0, bs),
      p = l0(2, 6);
    du(o, r.x, r.y, r.z, Math.cos(d) * p, l0(1.5, 4.5), Math.sin(d) * p);
  }
  for (let c = 0; c < (a ? 4 : 10); c++) {
    const d = (c / 10) * bs;
    Lo(
      o,
      i + Math.cos(d) * 1.4,
      0.4,
      l + Math.sin(d) * 1.4,
      Math.cos(d) * 4,
      l0(0.3, 0.8),
      Math.sin(d) * 4,
      l0(0.8, 1.2),
      1.8,
      0.4,
    );
  }
  pi(
    e,
    t,
    1.6,
    (c, d) => (
      Xe(3, i, l, 1, 0, 1 + c * 6, 2.4, 1, 0, s, 1, 0, $0(0, 0.2, c) * (1 - $0(0.6, 1.5, c)) * d, n),
      Ce(t) &&
        (fl(t, r),
        cl(r.x, r.y, r.z, 1 + 0.6 * Math.exp(-c * 5), s, (1 - $0(0.8, 1.4, c)) * d, 1),
        Pa(r.x, r.y, r.z, 4.5 * Math.exp(-c * 3) + 0.8, rl, 0.75 * d, 0.8),
        Tn(r.x, r.y + 0.3, r.z, 4.5, 1.6, rl, (1 - $0(0.6, 1.5, c)) * d, n, 0.3)),
      !0
    ),
  );
}
let Br = 0,
  Dr = 0;
function ty(e, t, o) {
  if (!Ce(t) || !e.near(t.pos, 26)) return;
  const s = e.fx,
    a = s.budget < 0.5,
    n = (t.flags & fe.ENRAGED) !== 0,
    i = (t.flags & fe.MOVING) !== 0;
  ((Br += o * (i ? 2.2 : 1.1) * (a ? 0.5 : 1)),
    n && (Dr += o * (a ? 1.2 : 2.5)),
    !(Br < 1 && Dr < 1) &&
      (fl(t, va),
      Br >= 1 &&
        ((Br = 0),
        Lo(
          s,
          va.x,
          va.y + 0.3,
          va.z,
          l0(-0.15, 0.15),
          l0(0.35, 0.7),
          l0(-0.15, 0.15),
          l0(1.6, 2.4),
          1,
          0.18,
        )),
      Dr >= 1 && ((Dr = 0), du(s, va.x, va.y, va.z, l0(-0.6, 0.6), l0(0.6, 1.4), l0(-0.6, 0.6)))));
}
function ey(e) {
  (sx(e),
    e.fx.addKeeper((t) => {
      (Rt.g.setWarm(t), Rt.a.setWarm(t));
    }));
}
const oy = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        enrage: J6,
        kripple: V6,
        ksweep: K6,
        mirage: Q6,
        phase: Z6,
        tick: ty,
        wake: X6,
        warm: ey,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  sy = Math.PI,
  Gs = sy * 2,
  uu = { value: 0 },
  hu = { value: 0 },
  nx = F0.map((e) => B0[e].rgb),
  Ah = nx.map((e) => [e[0] * 0.72, e[1] * 0.72, e[2] * 0.72]),
  gl = (e) => Ah[e] || Ah[0],
  rc = [2.3, 2.35, 2.45],
  ay = [0.95, 0.88, 0.8],
  Rh = [0.4, 1.6, 0.9],
  ny = [2.6, 0.35, 0.15],
  _s = new W(),
  Bs = new W(),
  Ur = { x: 0, y: 0, z: 0 },
  L0 = (e, t) => e + Math.random() * (t - e),
  ix = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  Ft = (e, t, o) => {
    const s = ix((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Hl = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Cf = (e, t, o) => ((Ur.x = e), (Ur.y = t), (Ur.z = o), Ur),
  iy = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  lx = `
const vec3 INK = vec3(0.01, 0.012, 0.02);
const vec3 SHEEN = ${iy(rc)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  rx = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function ly() {
  return new U0({
    ...rx,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: uu, uLite: hu },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { float hw = aB.y * 0.5 + 0.5; lo = vec2(-hw, -0.6); hi = vec2(hw, aB.x + 0.5); }
else if (mode < 1.5) { float R = aB.x + 0.5; lo = vec2(aB.z > 0.0 ? -0.6 : -R, -R); hi = vec2(aB.z > 0.0 ? R : 0.6, R); }
else if (mode < 2.5) { float R = aB.x + 1.2; lo = vec2(-R); hi = vec2(R); }
else if (mode < 3.5) { float R = aB.x + 0.35; lo = vec2(-R); hi = vec2(R); }
else if (mode < 4.5) { float R = aB.x + aB.y + 0.4; lo = vec2(-R); hi = vec2(R); }
else if (mode < 5.5) { float R = aB.x * 1.35 + 0.5; lo = vec2(-R); hi = vec2(R); }
else { float R = aB.x + aB.y + 0.4; lo = vec2(-R); hi = vec2(R); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${lx}
float nz(vec2 p){ return uLite > 0.5 ? 0.5 : vnoise(p); }

float blossom(vec2 p, float R){
float r = length(p), th = atan(p.x, p.y);
float edge = R * (0.6 + 0.4 * abs(cos(th * 2.5)));
return edge - r;
}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.8 + 0.2 * sin(uTime * (8.0 + 16.0 * u));
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, way = vB.z, s = vL.x, a = vL.y;
float dry = nz(vec2(a * 0.8 + seed * 2.0, 3.0));
float ws = hw * (0.9 + 0.1 * dry), fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(ws - fs, ws + fs, abs(s));
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a + max(0.0, abs(s) - hw * 0.5) * 0.6));
float inside = inS * inA;
float wet = band(abs(s) - ws + 0.14, 0.11) * inA, ol = band(abs(s) - ws - 0.06, 0.07) * inA;
float endL = band(a - len + 0.1, 0.08) * inS;
float hair = nz(vec2(a * 2.6 + seed, s * 0.3));
if (since < 0.0) {
float fill = inside * (1.0 - smoothstep(u * len - 1.2, u * len, a));
glow = C * ((wet + endL) * (0.55 + 0.45 * u) * pulse + inside * 0.03 + fill * 0.04);
dark = inside * (0.14 + 0.12 * u) + fill * (0.35 + 0.2 * hair) + ol * 0.5;
} else {
float lead = band(way * s - ws + 0.12, 0.1) * inA;
float streak = smoothstep(0.3, 0.75, hair);
float sheen = band(way * s + hw * 0.25 - (hair - 0.5) * 0.5, 0.14) * inside;
glow = C * (wet * 0.9 + endL * 0.6 + lead * 0.5) + SHEEN * (sheen * 0.22 + lead * 0.2);
dark = inside * (0.82 - 0.2 * streak) + ol * 0.5;
}
} else if (mode < 1.5) {


float R = vB.x, swept = vB.y, way = vB.z, spr = vB.w, d = length(vL), fd = fwidth(d) + 1e-3;
float th = atan(vL.x * way, vL.y);
float rag = nz(vec2(th * 6.0 + seed, 1.0)) * 0.35;
float inR = 1.0 - smoothstep(R - rag - fd, R - rag + fd, d);
float inT = step(0.0, th) * step(th, swept);
float arcs = band(fract(d * 0.8 + nz(vec2(th * 3.0, d)) * 0.4 + seed) - 0.5, 0.07);
if (since < 0.0) {
float grow = 1.0 - smoothstep(u * swept * 1.05 - 0.15, u * swept * 1.05, th);
float rim = band(d - R + 0.12, 0.06) * inT;
glow = C * (rim * (0.2 + 0.25 * u) * pulse + inT * inR * grow * (0.02 + arcs * 0.035));
dark = inT * inR * grow * (0.08 + 0.1 * u) + band(d - R - 0.02, 0.05) * inT * 0.35;
} else {
float age = since - th * spr, wet = exp(-max(age, 0.0) * 2.4) * step(0.0, age);
float hair = nz(vec2(d * 2.2 + seed, th * 2.0));
glow = SHEEN * band(d - R * 0.6 - hair, 0.25) * wet * inT * inR * 0.06;
dark = inT * inR * wet * (0.5 + 0.15 * hair);
}
} else if (mode < 2.5) {

float R = vB.x, way = vB.y, d = length(vL), th = atan(vL.x, vL.y);
float dry = nz(vec2(th * R * 0.8 + seed, 2.0));
float line = band(d - R, 0.06) * smoothstep(0.2, 0.45, dry);
float N = floor(6.2831853 * R / 3.4), c = fract(th / 6.2831853 * N) - 0.5;
vec2 q = vec2(c * 6.2831853 * R / N * way, d - R - 0.6);
float tt = clamp((q.x + 0.6) / 1.2, 0.0, 1.0), wq = mix(0.13, 0.015, tt);
float flick = band(q.y + 0.18 * tt * tt, wq) * step(-0.6, q.x) * step(q.x, 0.6);
glow = C * (line * (0.25 + 0.25 * u) + flick * (0.3 + 0.25 * u) * pulse);
dark = band(d - R - 0.08, 0.1) * 0.4 + flick * 0.35;
} else if (mode < 3.5) {


float h = vB.x; vec2 a = abs(vL); float m = max(a.x, a.y), e = m - h, fe = fwidth(m) + 1e-3, r = length(vL);
float inside = 1.0 - smoothstep(-fe, fe, e);
float rim = band(e + 0.12, 0.07), rimD = band(e - 0.02, 0.06);
float th01 = fract(atan(vL.x, vL.y) / 6.2831853 + 0.5 + seed * 0.13);
float dry = nz(vec2(th01 * 40.0 + seed, 1.7));
float mc = h - 0.6, hwS = 0.32 * (0.85 + 0.3 * dry);
float prog = smoothstep(0.0, 0.42, u) * 1.03;
float drawn = 1.0 - smoothstep(prog - 0.01, prog, th01);
float stroke = (1.0 - smoothstep(hwS - fe, hwS + fe, abs(m - mc))) * drawn;
float wet = band(abs(m - mc) - hwS + 0.06, 0.05) * drawn;
float frameM = h * 0.46, show = smoothstep(0.35, 0.7, u);
float frame = band(m - frameM, 0.1) * show;
float bl = blossom(vL, h * 0.32), fb = fwidth(bl) + 1e-3;
float flower = (1.0 - smoothstep(-fb, fb, -bl)) * show;
float bRim = band(bl - 0.06, 0.05) * show, heart = band(r - h * 0.08, 0.06) * show;
float ink = max(stroke, max(frame, flower * (1.0 - heart)));
if (since < 0.0) {
float close = band(m - mix(h - 1.1, frameM + 0.3, smoothstep(0.4, 1.0, u)), 0.07) * step(0.4, u);
glow = C * (rim * (0.3 + 0.7 * u) * pulse + wet * 0.7 + bRim * 0.55 + close * (0.5 + 0.4 * u) + heart * 0.6 + inside * 0.02 * u) + SHEEN * (close * 0.15 + wet * 0.1);
dark = ink * 0.8 + inside * (0.1 + 0.12 * u) + rimD * 0.5;
} else {
float k = exp(-since * 7.0);

float fl = nz(vL * 2.4 + seed), gone = smoothstep(fl - 0.08, fl, since * 1.3 - 0.15);
float keep = 1.0 - gone;
glow = (C * 1.0 + SHEEN * 0.4) * k * (ink + bRim) + C * (rim * 0.6 * exp(-since * 3.0) + inside * 0.08 * k) + C * wet * 0.4 * keep * exp(-since * 2.0);
dark = ink * 0.8 * keep + inside * 0.12 * exp(-since * 2.0);
}
} else if (mode < 4.5) {

float R = vB.x, wd = vB.y, drawn = vB.z, d = length(vL);
float th01 = fract(atan(vL.x, vL.y) / 6.2831853 + 0.5 + seed * 0.13);
float painted = 1.0 - smoothstep(drawn - 0.01, drawn, th01);
float dry = nz(vec2(th01 * 50.0 + seed, d * 2.0));
float wr = wd * (0.35 + 0.65 * sin(min(th01, 0.92) / 0.92 * 3.1416 * 0.9 + 0.25)) * (0.85 + 0.25 * dry);
float ring = band(d - R, wr) * painted;
float wet = band(abs(d - R) - wr + 0.05, 0.04) * painted;
glow = C * wet * 0.7 + SHEEN * band(d - R + wr * 0.4, wr * 0.15) * painted * 0.12;
dark = ring * 0.8;
} else if (mode < 5.5) {

float R = vB.x, d = length(vL), th = atan(vL.x, vL.y);
float n = nz(vec2(th * 3.0 + seed, 0.5)), n2 = nz(vec2(th * 9.0 + seed, 2.5));
float spread = smoothstep(0.0, 0.25, since + 0.25);
float outer = R * (0.8 + 0.35 * n + 0.15 * n2) * spread, inner = R * 0.45 * spread;
float blot = smoothstep(inner - 0.3, inner + 0.3, d) * (1.0 - smoothstep(outer - 0.2, outer, d));
vec2 g = vL * 0.9; vec2 id = floor(g), f = fract(g) - 0.5;
float h = hash21(id + seed), drop = (1.0 - smoothstep(0.12 + 0.1 * h, 0.18 + 0.1 * h, length(f))) * step(0.78, h) * step(outer, d) * step(d, outer + 2.2);
float wet = band(d - outer + 0.12, 0.08) * step(0.01, outer);
glow = C * wet * 0.55 * exp(-since * 1.5);
dark = (blot * 0.7 + drop * 0.75) * exp(-max(since - 0.4, 0.0) * 1.6);
} else {
float R = vB.x, d = length(vL);
float line = band(d - R, vB.y);
glow = C * line * 0.6 + SHEEN * line * 0.25;
dark = band(d - R - vB.y - 0.06, 0.05) * 0.4;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function ry() {
  return new U0({
    ...rx,
    uniforms: { uTime: uu, uLite: hu },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind > 0.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE;
${xt}
${lx}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {


float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float hs = 0.3;
float shaft = (1.0 - smoothstep(0.1 - fx, 0.1 + fx, abs(x))) * step(v, hs - 0.02);
float rings = shaft * (band(v - 0.08, 0.012) + band(v - 0.18, 0.012));
float ferrule = (1.0 - smoothstep(0.2 - fx, 0.2 + fx, abs(x))) * step(hs - 0.05, v) * step(v, hs + 0.01);
float h = clamp((v - hs) / (1.0 - hs), 0.0, 1.0);
float wb = mix(0.24, 1.0, smoothstep(0.0, 0.3, h)) * pow(1.0 - smoothstep(0.3, 1.0, h), 0.7);
float head = (1.0 - smoothstep(wb - fx, wb + fx, abs(x))) * step(hs, v);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 14.0 + seed, h * 3.0));
float hairs = 0.75 + 0.25 * sin(x * 36.0 + n * 5.0);
float soak = smoothstep(0.45 - 0.35 * u, 0.7 - 0.3 * u, h + (n - 0.5) * 0.15);
vec3 bristle = mix(vec3(0.45, 0.43, 0.4) * hairs, INK, soak);
float rim = band(abs(x) - wb + 0.05, 0.04) * head;
float glint = band(x + wb * 0.35, 0.05) * head * soak * (1.0 - smoothstep(0.85, 1.0, h));
col = bristle * head * 0.9 + vec3(0.62, 0.07, 0.05) * shaft + vec3(1.1, 0.8, 0.3) * (rings + ferrule) + C * rim * 0.3 + SHEEN * glint * 0.25;
a = max(head * 0.9, max(shaft * 0.95, ferrule));
col *= 1.0;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + SHEEN * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else {

vec2 p = (vUv - 0.5) * 2.0; float d = length(p * vec2(1.0, 1.0 - 0.35 * u)), fd = fwidth(d) + 1e-3;
float body = 1.0 - smoothstep(0.75 - fd, 0.75 + fd, d);
if (ex > 0.5) {
float n = uLite > 0.5 ? 0.5 : vnoise(p * 3.0 + seed);
body = 1.0 - smoothstep(0.55 + 0.3 * n - fd, 0.55 + 0.3 * n + fd, d);
float edge = band(d - 0.5 - 0.3 * n, 0.08);
col = C * body * 0.8 * (1.0 - edge);
a = body * 0.95;
} else {
float glint = 1.0 - smoothstep(0.12, 0.2, length(p - vec2(-0.25, 0.3)));
float rim = band(d - 0.66, 0.08);
col = SHEEN * glint * body * 0.6 + C * rim * 0.35;
a = body * 0.92;
}
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function cy() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let Lh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = cy()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const Lt = { g: null, a: null, jobs: [], driver: null };
function cx(e) {
  (Lt.g || ((Lt.g = new Lh(ly(), 64, 5)), (Lt.a = new Lh(ry(), 200, 12, ['aP', 'aD', 'aC', 'aE']))),
    Lt.g.attach(e.scene),
    Lt.a.attach(e.scene));
}
function fx(e, t) {
  (cx(e),
    Lt.jobs.push(t),
    (!Lt.driver || !e.fx.effects.includes(Lt.driver)) && (Lt.driver = e.fx.add({ update: (o) => fy(e, o) })));
}
function fy(e, t) {
  ((uu.value = e.fx.time), (hu.value = Hl(e) === 'low' ? 1 : 0), Lt.g.begin(), Lt.a.begin());
  for (let o = Lt.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = Lt.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] kingPainter', a);
    }
    s || Lt.jobs.splice(o, 1);
  }
  return (Lt.g.end(), Lt.a.end(), Lt.jobs.length ? !0 : ((Lt.driver = null), !1));
}
function Wl(e, t, o, s) {
  let a = 0,
    n = -1;
  fx(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function hs(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = Lt.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function pu(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = Lt.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const dx = (e, t, o, s, a, n, i = 0) => pu(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function xu(e, t, o, s, a, n, i, l, r, c, d) {
  const p = s - e,
    f = a - t,
    u = n - o,
    h = Math.hypot(p, f, u);
  h < 0.001 || pu(0, e, t, o, p / h, f / h, u / h, h, i, l, r, c, d, 0);
}
function Sh(e, t, o, s, a, n, i, l, r) {
  const c = Math.cos(o),
    d = Math.sin(o);
  xu(e - c * 1.4, 3.4 + a, t - d * 1.4, e + c * s, 0.3 + a * 0.5, t + d * s, n, i, l, 1, r);
}
const mn = [];
let Hc = !1;
function _a(e, t, o, s, a, n, i, l, r, c = !1) {
  mn.length >= 90 ||
    (mn.push({
      x: t,
      y: o,
      z: s,
      vx: a,
      vy: n,
      vz: i,
      t: 0,
      life: l,
      size: r,
      flake: c,
      seed: Math.random() * 40,
    }),
    !Hc &&
      ((Hc = !0),
      fx(e, (d) => {
        for (let p = mn.length - 1; p >= 0; p--) {
          const f = mn[p];
          if (((f.t += d), f.t > f.life || e.over)) {
            mn.splice(p, 1);
            continue;
          }
          (f.flake
            ? ((f.vx *= 1 - d * 1.5), (f.vz *= 1 - d * 1.5), (f.vy += (0.6 - f.vy) * d * 1.2))
            : (f.vy -= 16 * d),
            (f.x += f.vx * d),
            (f.y += f.vy * d),
            (f.z += f.vz * d),
            f.y < 0.08 && ((f.y = 0.08), (f.vx = f.vy = f.vz = 0), (f.t = Math.max(f.t, f.life - 0.15))));
          const u = 1 - Ft(f.life - 0.2, f.life, f.t);
          pu(
            2,
            f.x,
            f.y,
            f.z,
            0,
            1,
            0,
            f.size,
            f.size,
            f.flake ? ay : nx[0],
            u,
            f.flake ? 0 : Math.min(1, Math.abs(f.vy) * 0.08),
            f.seed,
            f.flake ? 1 : 0,
          );
        }
        return mn.length ? !0 : ((Hc = !1), !1);
      })));
}
const $a = (e) => !!e && !e.dead;
function i1(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 7)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
function Ta(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const ux = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  hx = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  mu = (e) => Math.max(0, F0.indexOf(e.el));
function vu(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
function dy(e, t, o) {
  const s = gl(t.el),
    a = t.t,
    n = t.n,
    i = t.turn >= 0 ? 1 : -1,
    l = Math.abs(t.turn),
    r = t.dur / Math.max(0.01, l),
    c = Hl(e) === 'low',
    d = { x: t.x, y: 0, z: t.z },
    p = n > 1,
    f = Array.from({ length: n }, () => Math.random() * 40),
    u = t.w * 0.8;
  ($a(o) && o.model.play('castUp', a / 0.8),
    e.after(a, () => {
      $a(o) && o.model.play(p ? 'spin' : 'attack2', t.dur + 0.1);
    }),
    Ta(e, d, 24, () => {
      var v, y;
      (y = (v = e.audio).whoosh) == null || y.call(v, 0.5);
    }));
  let h = !1,
    x = !1,
    m = 0;
  Wl(e, o, a + t.dur + 1.6, (v, y, B, L) => {
    const b = v - a,
      A = ix(b / t.dur),
      w = t.turn * A,
      C = Math.min(1, v / a),
      M = Math.min(1, v / 0.12) * y,
      R = b - t.dur,
      $ = (b < 0 ? 1 : 1 - Ft(0, 0.22, R)) * M;
    hs(2, t.x, t.z, 1, 0, t.len, i, 0, 0, s, C, b, M * (1 - Ft(0, 0.3, R)), f[0]);
    for (let U = 0; U < n; U++) {
      const z = t.a0 + (U / n) * Gs,
        T = Math.cos(z),
        D = Math.sin(z);
      hs(
        1,
        t.x,
        t.z,
        T,
        D,
        t.len,
        b < 0 ? l : Math.abs(w),
        i,
        r,
        s,
        C,
        b,
        M * (b < 0 ? 1 : 1 - Ft(0.6, 1.4, R)),
        f[U],
      );
      const P = z + w;
      hs(0, t.x, t.z, Math.cos(P), Math.sin(P), t.len, t.w, i, 0, s, C, b < 0 ? b : 0.01, $, f[U]);
      let E = P,
        k = 0,
        S = 1;
      if (
        (b < 0
          ? ((E = z - i * 0.3 * (1 - Ft(a * 0.3, a, v))),
            (k = 1.4 * (1 - Ft(a * 0.4, a, v))),
            (S = Ft(0, 0.25, v)))
          : R > 0 &&
            ((E = z + t.turn + i * 0.25 * Ft(0, 0.3, R)),
            (k = 2 * Ft(0, 0.35, R)),
            (S = 1 - Ft(0.05, 0.35, R))),
        Sh(t.x, t.z, E, t.len, k, u, s, S * y, f[U]),
        !c && b > 0 && R < 0)
      )
        for (let q = 1; q <= 2; q++)
          Sh(t.x, t.z, E - i * q * 0.09, t.len, 0, u, s, (0.26 - q * 0.09) * y, f[U] + q);
    }
    if (b < 0)
      return (
        !L &&
          $a(o) &&
          Math.random() < B * 6 &&
          (i1(o, 'weaponTip', _s, 4.5, 0.6),
          _a(e, _s.x, _s.y, _s.z, L0(-0.3, 0.3), 0, L0(-0.3, 0.3), 1, L0(0.18, 0.28))),
        !0
      );
    if (
      (!h &&
        !L &&
        ((h = !0),
        vu(e, d, t.len + 2, p ? 0.35 : 0.25),
        Ta(e, d, 26, () => {
          var U, z, T, D, P, E;
          ((z = (U = e.audio).slash) == null || z.call(U, 0.9),
            (D = (T = e.audio).whoosh) == null || D.call(T, 1),
            p && ((E = (P = e.audio).swordQi) == null || E.call(P, 0.5)));
        })),
      L)
    )
      return !0;
    if (R < 0)
      for (m += B * (c ? 14 : 34) * n; m >= 1;) {
        m -= 1;
        const U = (Math.random() * n) | 0,
          z = t.a0 + (U / n) * Gs + w,
          T = L0(1.5, t.len),
          D = -Math.sin(z) * i,
          P = Math.cos(z) * i,
          E = ((T * l) / t.dur) * L0(0.4, 0.9);
        _a(
          e,
          t.x + Math.cos(z) * T,
          L0(0.2, 0.8),
          t.z + Math.sin(z) * T,
          D * E,
          L0(2, 5),
          P * E,
          L0(0.5, 0.9),
          L0(0.16, 0.3),
        );
      }
    else if (
      !x &&
      ((x = !0),
      Ta(e, d, 22, () => {
        var U, z;
        (z = (U = e.audio).splat) == null || z.call(U, 0.35);
      }),
      p)
    )
      for (let U = 0; U < (c ? 8 : 18); U++) {
        const z = L0(0, Gs);
        ux(
          e.fx,
          t.x + Math.cos(z) * t.len,
          0.3,
          t.z + Math.sin(z) * t.len,
          Math.cos(z) * 2,
          L0(1, 2.5),
          Math.sin(z) * 2,
          0.45,
          0.16,
          rc,
          s,
          1,
          1,
          4,
          1,
        );
      }
    return (
      p &&
        R > 0 &&
        R < 0.45 &&
        hs(6, t.x, t.z, 1, 0, t.len - 0.2 + R * 4, 0.12, 0, 0, s, 1, -1, (1 - R / 0.45) * y, 0),
      !0
    );
  });
}
function uy(e, t, o) {
  const { fx: s } = e,
    a = gl(t.el),
    n = t.t,
    i = t.half,
    l = Hl(e) === 'low',
    r = t.cells.map(([u, h]) => ({ x: u, z: h, seed: Math.random() * 7 }));
  let c = 0,
    d = 0;
  for (const u of r) ((c += u.x / r.length), (d += u.z / r.length));
  const p = { x: c, y: 0, z: d };
  ($a(o) && o.model.play('castUp', n / 0.8),
    Ta(e, p, 24, () => {
      var u, h;
      (h = (u = e.audio).whoosh) == null || h.call(u, 0.6);
    }));
  let f = !1;
  Wl(e, o, n + 1.3, (u, h, x, m) => {
    const v = u - n,
      y = Math.min(1, u / n),
      B = Math.min(1, u / 0.1) * (1 - Ft(0.6, 1.25, v)) * h,
      L = Ft(0, 0.42, y) * 1.03;
    for (const b of r)
      if ((hs(3, b.x, b.z, 1, 0, i, 0, 0, 0, a, y, v, B, b.seed), v < 0)) {
        const A = Ft(0, 0.1, u) * (1 - Ft(0.5, 0.75, y)) * h;
        if (A > 0.003) {
          const w = (Math.min(L, 1) - 0.5 - b.seed * 0.13) * Gs,
            C = Math.sin(w),
            M = Math.cos(w),
            R = (i - 0.6) / Math.max(Math.abs(C), Math.abs(M)),
            $ = b.x + M * R,
            U = b.z + C * R,
            z = Ft(0.4, 0.75, y) * 1.5;
          xu($ + 0.5, 3.4 + z, U + 1, $, 0.15 + z, U, 0.9, a, A, 1, b.seed);
        }
      }
    if (v < 0) return !0;
    if (!f && !m) {
      f = !0;
      for (const b of r) {
        dx(b.x, 0.6, b.z, 4.5, a, 0.5, 1);
        const A = l ? 6 : 14;
        for (let w = 0; w < A; w++) {
          const C = L0(0, Gs),
            M = L0(0.5, i - 0.4);
          _a(
            e,
            b.x + Math.cos(C) * M,
            0.2,
            b.z + Math.sin(C) * M,
            Math.cos(C) * L0(0.5, 2),
            L0(4, 8),
            Math.sin(C) * L0(0.5, 2),
            L0(0.7, 1.1),
            L0(0.22, 0.38),
          );
        }
        (s.burst(Cf(b.x, 0, b.z), {
          n: l ? 6 : 12,
          speed: 6,
          up: 6,
          life: 0.45,
          size: 0.2,
          y: 0.3,
          c0: rc,
          c1: a,
          grav: 8,
        }),
          e.near(Cf(b.x, 0, b.z), i + 3) && s.addShake(0.35));
      }
      (vu(e, p, 20, 0.12),
        Ta(e, p, 26, () => {
          var b, A, w, C, M, R;
          ((A = (b = e.audio).boom) == null || A.call(b, 0.4),
            (C = (w = e.audio).splat) == null || C.call(w, 0.6),
            (R = (M = e.audio).swordRing) == null || R.call(M, 0.35));
        }));
    }
    if (v < 0.4)
      for (const b of r) hs(6, b.x, b.z, 1, 0, 0.8 + v * 16, 0.1, 0, 0, a, 1, -1, (1 - v / 0.4) * h, 0);
    return !0;
  });
}
function hy(e, t) {
  if (!$a(t)) return;
  const o = gl(mu(t)),
    s = Math.random() * 7,
    a = t.pos.x,
    n = t.pos.z,
    i = 5.2;
  Ta(e, t.pos, 26, () => {
    var r, c, d, p;
    ((c = (r = e.audio).whoosh) == null || c.call(r, 0.8),
      (p = (d = e.audio).swordRing) == null || p.call(d, 0.35));
  });
  let l = !1;
  Wl(e, t, 2.4, (r, c, d, p) => {
    const f = Ft(0.1, 0.85, r) * 0.92;
    if ((hs(4, a, n, 1, 0, i, 0.42, f, 0, o, 1, r, (1 - Ft(1.6, 2.4, r)) * c, s), r > 0.1 && r < 0.95)) {
      const u = (Math.min(f, 0.92) - 0.5 - s * 0.13) * Gs,
        h = a + Math.cos(u) * i,
        x = n + Math.sin(u) * i,
        m = Ft(0.1, 0.2, r) * (1 - Ft(0.8, 0.95, r)) * c;
      (xu(h + 0.6, 3.2, x + 1, h, 0.2, x, 0.9, o, m, 1, s),
        !p &&
          Math.random() < d * 20 &&
          _a(e, h, 0.3, x, L0(-1, 1), L0(1.5, 3), L0(-1, 1), 0.7, L0(0.16, 0.26)));
    }
    if (!l && r > 0.9 && !p) {
      l = !0;
      const u = (0.92 - 0.5 - s * 0.13) * Gs,
        h = a + Math.cos(u) * i,
        x = n + Math.sin(u) * i;
      for (let m = 0; m < 8; m++)
        _a(e, h, 0.3, x, -Math.sin(u) * L0(2, 5), L0(2, 4), Math.cos(u) * L0(2, 5), 0.9, L0(0.18, 0.3));
    }
    return !0;
  });
}
function py(e, t) {
  const o = Hl(e) === 'low';
  i1(t, 'head', Bs, 3.4, 0.2);
  const s = Bs.x,
    a = Bs.y,
    n = Bs.z;
  for (let i = 0; i < (o ? 6 : 14); i++)
    _a(
      e,
      s + L0(-0.3, 0.3),
      a + L0(-0.2, 0.4),
      n + L0(-0.3, 0.3),
      L0(-1.5, 1.5),
      L0(0.5, 2),
      L0(-1.5, 1.5),
      L0(1.2, 2),
      L0(0.22, 0.4),
      !0,
    );
  (e.fx.burst(Cf(s, 0, n), {
    n: o ? 6 : 14,
    speed: 3,
    up: 3,
    life: 0.6,
    size: 0.18,
    y: a,
    c0: Rh,
    c1: hx(Rh, 0.3),
    grav: 0,
  }),
    Wl(
      e,
      t,
      1.2,
      (i, l) => (
        $a(t) && (i1(t, 'head', Bs, 3.4, 0.2), dx(Bs.x, Bs.y, Bs.z, 1.4, ny, Math.exp(-i * 2.5) * l, 0.6)),
        !0
      ),
    ));
}
function xy(e, t) {
  if (!$a(t)) return;
  const o = gl(mu(t)),
    s = Hl(e) === 'low',
    a = Math.random() * 7,
    n = t.pos.x,
    i = t.pos.z;
  (t.model.play('castUp', 0.9),
    Ta(e, t.pos, 28, () => {
      var l, r, c, d;
      ((r = (l = e.audio).splat) == null || r.call(l, 0.8),
        (d = (c = e.audio).swordRing) == null || d.call(c, 0.5));
    }),
    vu(e, t.pos, 18, 0.45, 0.15));
  for (let l = 0; l < (s ? 10 : 24); l++) {
    const r = L0(0, Gs),
      c = L0(4, 9);
    _a(
      e,
      n + Math.cos(r) * 0.8,
      1.2,
      i + Math.sin(r) * 0.8,
      Math.cos(r) * c,
      L0(3, 6),
      Math.sin(r) * c,
      L0(0.8, 1.2),
      L0(0.22, 0.4),
    );
  }
  Wl(
    e,
    t,
    2.2,
    (l, r) => (
      hs(5, n, i, 1, 0, 6.5, 0, 0, 0, o, 1, l - 0.25, (1 - Ft(1.6, 2.2, l)) * r, a),
      l < 0.5 && hs(6, n, i, 1, 0, 1 + l * 16, 0.14, 0, 0, o, 1, -1, (1 - l / 0.5) * r, 0),
      !0
    ),
  );
}
let $h = 0;
function my(e, t, o) {
  var s, a;
  if (t.skinOff || !(t.flags & fe.ENRAGED)) {
    if (t.dead || !e.near(t.pos, 24) || ($h += o * (e.fx.budget < 0.5 ? 0.4 : 0.7)) < 1) return;
    (($h = 0), i1(t, 'weaponTip', _s, 4.5, 0.6));
    const n = gl(mu(t));
    ux(e.fx, _s.x, _s.y, _s.z, 0, -0.5, 0, 0.7, 0.12, rc, hx(n, 0.4), 0.8, 0.2, 9, 1);
    return;
  }
  t.skinOff = !0;
  try {
    (a = (s = t.model) == null ? void 0 : s.setSkin) == null || a.call(s, !1);
  } catch {}
  e.near(t.pos, 60) && py(e, t);
}
function vy(e) {
  (cx(e),
    e.fx.addKeeper((t) => {
      (Lt.g.setWarm(t), Lt.a.setWarm(t));
    }));
}
const wy = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: xy, kcells: uy, ksweep: dy, tick: my, wake: hy, warm: vy },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  px = Math.PI,
  yy = px * 2,
  wu = { value: 0 },
  yu = { value: 0 },
  Af = F0.map((e) => B0[e].rgb),
  jl = (e) => Af[e] || Af[1],
  Gl = [2.3, 2.25, 2.1],
  Cn = [2.8, 0.35, 0.22],
  Th = new W(),
  Ds = new W(),
  kr = { x: 0, y: 0, z: 0 },
  y0 = (e, t) => e + Math.random() * (t - e),
  bu = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  at = (e, t, o) => {
    const s = bu((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Kl = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Mu = (e, t, o) => ((kr.x = e), (kr.y = t), (kr.z = o), kr),
  by = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  xx = `
const vec3 INK = vec3(0.012, 0.01, 0.025);
const vec3 SILK = ${by(Gl)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`,
  mx = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function My() {
  return new U0({
    ...mx,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: wu, uLite: yu },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { float hw = aB.y * 0.5 + 0.4; lo = vec2(-hw, -0.4); hi = vec2(hw, aB.x + 0.4); }
else { float R = (mode < 1.5 ? aB.x : aB.x + aB.y) + 0.4; lo = vec2(-R); hi = vec2(R); }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xx}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.8 + 0.2 * sin(uTime * (8.0 + 18.0 * u));
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, kind = vB.z, drag = vB.w, s = vL.x, as = abs(s), a = vL.y;
float a0 = kind > 0.5 ? drag : 0.0;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(a0 - fa, a0 + fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;

float rim = max(band(as - hw + 0.08, 0.055) * inA, band(a - len + 0.08, 0.055) * inS);
if (kind > 0.5) rim = max(rim, band(a - a0 - 0.08, 0.055) * inS);
float rimD = band(as - hw - 0.07, 0.05) * step(a0, a) * step(a, len + 0.1) + band(a - len - 0.07, 0.05) * step(as, hw + 0.1);
float warp = band(s, 0.03) + 0.55 * band(as - hw * 0.56, 0.022);
float weft = band(fract((a + 0.45 * (1.0 - (s * s) / (hw * hw)) * hw) / 1.15 + seed) - 0.5, 0.022);
float pat = (kind > 0.5 ? band(fract((a - as * 0.75 + uTime * 4.5) / 1.5) - 0.5, 0.045) : weft) * inside;
vec2 bq = vec2(s, (fract(a / 1.15 + seed + 0.5) - 0.5) * 1.15);
float fb = fwidth(bq.y) + 1e-3, bead = (1.0 - smoothstep(0.075, 0.075 + fb * 1.5, length(bq))) * inside * step(a0 + 0.4, a);

float land = 0.0;
if (kind > 0.5) { float dl = length(vL - vec2(0.0, drag)); land = (band(dl - 0.8, 0.05) + 0.6 * band(dl - 0.45, 0.035)) * step(dl, 1.0); }

float nearF = kind > 0.5 ? 1.0 : 0.3 + 0.7 * smoothstep(0.8, 3.8, a);
if (since < 0.0) {
float front = a0 + u * (len - a0 + 1.0);
float laid = inside * (1.0 - smoothstep(front - 0.8, front, a)) * nearF;
float last = smoothstep(0.75, 1.0, u);
glow = C * (rim * (0.36 + 0.3 * u) * pulse + laid * (0.022 + 0.03 * u + 0.07 * last) + pat * laid * (0.12 + 0.16 * u) + bead * laid * 0.7)
+ SILK * (warp * laid * (0.1 + 0.16 * u + 0.16 * last) + bead * laid * 0.25 + land * (0.35 + 0.25 * u));
dark = inside * (0.26 + 0.16 * u) + rimD * 0.5 + rim * 0.2 + land * 0.2;
} else {
float k = exp(-since * 8.0), core = exp(-s * s * 5.0);
glow = (C * (0.3 * k + 0.03 * exp(-since * 2.5)) + SILK * core * k * 0.6) * inside * nearF + SILK * warp * inside * 0.25 * exp(-since * 4.0) + C * bead * 0.4 * exp(-since * 3.0);
dark = inside * 0.32 * exp(-since * 3.0) + rimD * 0.35 * exp(-since * 5.0);
}
} else if (mode < 1.5) {

float R = vB.x, N = vB.y, d = length(vL), ang = atan(vL.y, vL.x);
float st = 6.2831853 / N, k = floor(ang / st + 0.5), dl = ang - k * st;
float spoke = band(d * sin(dl), 0.035) * step(0.3, d) * (1.0 - smoothstep(R - 0.3, R, d));
float k2 = floor(ang / st), dm = ang - (k2 + 0.5) * st, p = d * cos(dm);
float gap = max(R / 7.0, 0.5), cr = cos(st * 0.5);
float ring = band(fract(p / gap + 0.5 + hash21(vec2(k2, seed)) * 0.08) - 0.5, 0.03 / gap) * step(gap * 0.7, p) * step(p, R * cr);
float hub = band(d - 0.35, 0.05) + band(d - 0.75, 0.04);
float reveal = 1.0 - smoothstep(u * R * 1.05 - 0.6, u * R * 1.05, d);
float lines = min(1.0, spoke + ring * 0.85 + hub) * reveal;
float red = vB.z;
glow = mix(SILK, vec3(2.6, 0.4, 0.3), red * 0.75) * lines * 0.42 + mix(C, vec3(2.6, 0.4, 0.3), red * 0.5) * lines * 0.3 + C * reveal * (1.0 - smoothstep(0.0, R, d)) * 0.06;
dark = lines * 0.18;
} else {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.05, 0.05);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.45, fract(ang / 6.2831853 * vB.z - uTime * 0.3)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.5 + 0.3 * u) + inside * vB.w * 0.06) + SILK * line * dash * 0.15;
dark = line * dash * 0.2 + ln2 * dash * 0.3 + inside * vB.w * 0.2;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function zy() {
  return new U0({
    ...mx,
    uniforms: { uTime: wu, uLite: yu },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vS;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind > 0.5) {
axis = camU; side = camR; P -= camU * len * 0.5; wid = len;
} else {
side = cross(axis, normalize(cameraPosition - P));
side = length(side) > 1e-4 ? normalize(side) : camR;
}
vUv = position.xy; vC = aC; vE = aE; vS = vec2(len, wid);
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE; varying vec2 vS;
${xx}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {
float x = (vUv.x - 0.5) * vS.y, v = vUv.y * vS.x;
float fx = fwidth(x) + 1e-3;
float core = 1.0 - smoothstep(0.022, 0.022 + fx * 1.5, abs(x));
float halo = exp(-x * x / (vS.y * vS.y) * 18.0);
vec2 bq = vec2(x, fract(v / 0.95 + seed) - 0.5);
bq.y *= 0.95;
float bead = (1.0 - smoothstep(0.06, 0.06 + fx * 1.5, length(bq))) * u;
float ends = smoothstep(0.0, 0.08, vUv.y) * smoothstep(0.0, 0.08, 1.0 - vUv.y) * 0.3 + 0.7;
col = (SILK * core * (0.7 + 0.6 * ex) + C * halo * (0.12 + 0.3 * ex) + C * bead * 1.6 + SILK * bead * 0.3) * ends;
a = core * 0.35 + bead * 0.5;
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + SILK * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else {

vec2 p = (vUv - 0.5) * 2.0;
float e = length(p * vec2(1.0, 1.0 / 0.42)) - 0.86;
float fe = fwidth(e) + 1e-3;
float ring = 1.0 - smoothstep(0.05, 0.05 + fe * 1.5, abs(e));
float ang = atan(p.y / 0.42, p.x);
float wound = step(fract((ang + 3.1416) / 6.2831853 - seed), u);
float near = p.y < 0.0 ? 1.0 : 0.35;
float hl = 0.6 + 0.4 * sin(ang * 3.0 + uTime * 9.0 + seed * 6.0);
col = (SILK * (0.55 + 0.35 * hl) + C * 0.3) * ring * wound * near * (1.0 + ex);
a = ring * wound * near * 0.55;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function Cy() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let Eh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = Cy()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const St = { g: null, a: null, jobs: [], driver: null };
function vx(e) {
  (St.g || ((St.g = new Eh(My(), 48, 5)), (St.a = new Eh(zy(), 160, 12, ['aP', 'aD', 'aC', 'aE']))),
    St.g.attach(e.scene),
    St.a.attach(e.scene));
}
function Ay(e, t) {
  (vx(e),
    St.jobs.push(t),
    (!St.driver || !e.fx.effects.includes(St.driver)) && (St.driver = e.fx.add({ update: (o) => Ry(e, o) })));
}
function Ry(e, t) {
  ((wu.value = e.fx.time), (yu.value = Kl(e) === 'low' ? 1 : 0), St.g.begin(), St.a.begin());
  for (let o = St.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = St.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] kingSpider', a);
    }
    s || St.jobs.splice(o, 1);
  }
  return (St.g.end(), St.a.end(), St.jobs.length ? !0 : ((St.driver = null), !1));
}
function cc(e, t, o, s) {
  let a = 0,
    n = -1;
  Ay(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Gn(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = St.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function zu(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = St.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const Is = (e, t, o, s, a, n, i = 0) => zu(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function Kn(e, t, o, s, a, n, i, l, r, c, d, p) {
  const f = s - e,
    u = a - t,
    h = n - o,
    x = Math.hypot(f, u, h);
  x < 0.001 || zu(0, e, t, o, f / x, u / x, h / x, x, i, l, r, c, d, p);
}
function Cu(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (c <= 0.003) return;
  const h = (e + s) * 0.5,
    x = (t + a) * 0.5 - i * 2,
    m = (o + n) * 0.5;
  let v = e,
    y = t,
    B = o;
  for (let L = 1; L <= u; L++) {
    const b = L / u,
      A = (1 - b) * (1 - b),
      w = 2 * b * (1 - b),
      C = b * b,
      M = A * e + w * h + C * s,
      R = A * t + w * x + C * a,
      $ = A * o + w * m + C * n;
    (Kn(v, y, B, M, R, $, l, r, c, d, p + L * 0.37, f), (v = M), (y = R), (B = $));
  }
}
const Ve = (e) => !!e && !e.dead;
function aa(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > 0.15) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 6)
  ) {
    const l = e.rotY || 0;
    o.set(e.pos.x + Math.sin(l) * a, s, e.pos.z + Math.cos(l) * a);
  }
  return o;
}
const Rf = (e, t) => aa(e, 'weaponTip', t, 1.9, 0.7),
  Ly = (e, t) => aa(e, 'spinner', t, 1.3, -1.4);
function ps(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const Lf = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  Sy = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Bh = Af.map((e) => Sy(e, 0.35)),
  Au = (e) => Bh[e] || Bh[1],
  l1 = (e) => Math.max(0, F0.indexOf(e.el));
function Ru(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const fc = (e, t, o, s, a, n, i, l) =>
  e.sparks.emit(t, o, s, a, n, i, l, y0(0.08, 0.13), 0.02, Gl, [0.6, 0.6, 0.55], 0.8, 1.6, 0.6, 0);
function $y(e, t, o) {
  const { fx: s } = e,
    a = jl(t.el),
    n = Au(t.el),
    i = t.t,
    l = Kl(e) === 'low',
    r = { x: t.x, y: 0, z: t.z },
    c = Math.hypot(t.dx, t.dz) || 1,
    d = t.dx / c,
    p = t.dz / c,
    f = Math.random() * 30,
    u = t.x + d * t.drag,
    h = t.z + p * t.drag,
    x = Rf(o, new W()) || new W(t.x, 1.9, t.z),
    m = e.player,
    v = e.allies ? [...e.allies.values()] : [];
  (Ve(o) && o.model.play('castUp', i + 0.1),
    ps(e, r, 22, () => {
      var w, C, M, R;
      ((C = (w = e.audio).serpentHiss) == null || C.call(w),
        (R = (M = e.audio).whoosh) == null || R.call(M, 0.45));
    }));
  const y = [];
  let B = !1,
    L = 0,
    b = !0;
  const A = i + 0.3 + t.hold + 0.8;
  cc(e, o, A, (w, C, M, R) => {
    const $ = w - i,
      U = Math.min(1, w / i);
    if (
      (Gn(
        0,
        t.x,
        t.z,
        d,
        p,
        t.len,
        t.w,
        1,
        t.drag,
        a,
        U,
        $,
        Math.min(1, w / 0.08) * (1 - at(0.05, 0.45, $)) * C,
        f,
      ),
      Ve(o) && Rf(o, x),
      $ < 0)
    ) {
      const z = t.len * at(0.02, Math.min(0.45, i * 0.65), w),
        T = t.x + d * z,
        D = t.z + p * z,
        P = 0.35 + (x.y - 0.35) * (1 - z / t.len) * 0.6,
        E = (0.55 - 0.35 * U) * (z / t.len) * (1 + 0.25 * Math.sin(w * (16 + 40 * U)));
      if (
        (Cu(x.x, x.y, x.z, T, P, D, E, 0.42, a, C, 0, f, 0.2 + 0.8 * U * U, l ? 2 : 4),
        Is(T, P, D, 0.5 + 0.4 * U, a, 0.7 * C, 0.6),
        Is(x.x, x.y, x.z, 0.4 + 0.7 * U * U, a, (0.3 + 0.4 * U) * C, U),
        !R)
      )
        for (L += M * (l ? 6 : 14); L >= 1;) {
          L -= 1;
          const k = y0(0.3, 1) * z;
          Lf(
            s,
            t.x + d * k,
            0.25 + y0(0, 0.6),
            t.z + p * k,
            0,
            y0(-0.6, -0.2),
            0,
            y0(0.4, 0.7),
            y0(0.08, 0.13),
            a,
            n,
            1,
            0.6,
            3,
            1,
          );
        }
      return !0;
    }
    if (!B && ((B = !0), !R)) {
      ps(e, r, 22, () => {
        var z, T, D, P;
        ((T = (z = e.audio).whoosh) == null || T.call(z, 0.8),
          (P = (D = e.audio).stab) == null || P.call(D, 0.5));
      });
      for (const z of v) {
        if (!z || z.dead) continue;
        const T = z.pos.x - t.x,
          D = z.pos.z - t.z,
          P = T * d + D * p,
          E = Math.abs(T * p - D * d);
        P >= t.drag &&
          P <= t.len + 0.5 &&
          E <= t.w / 2 + (z.radius || 0.5) &&
          y.push({ who: z, own: !1, t0: 0, freed: -1, d0: Math.hypot(z.pos.x - u, z.pos.z - h) });
      }
    }
    if (
      (b && $ < 0.25 && !R
        ? m.leap &&
          Math.hypot(m.leap.x1 - u, m.leap.z1 - h) < 1.6 &&
          ((b = !1),
          y.push({ who: m, own: !0, t0: $, freed: -1 }),
          Ve(o) && o.model.play('attack', 0.45),
          s.burst(Mu(m.pos.x, 0, m.pos.z), {
            n: l ? 6 : 12,
            speed: 4,
            up: 3,
            life: 0.45,
            size: 0.2,
            y: 1,
            c0: Gl,
            c1: a,
            grav: 5,
          }),
          Ru(e, m.pos, 30, 0.35),
          ps(e, m.pos, 20, () => {
            var z, T;
            (T = (z = e.audio).sting) == null || T.call(z, 0.6);
          }))
        : (b = !1),
      $ < 0.3)
    ) {
      const z = t.x + d * t.len,
        T = t.z + p * t.len,
        D = at(0.06, 0.3, $),
        P = (1 - at(0.16, 0.3, $)) * C,
        E = z + (x.x - z) * D,
        k = 0.3 + (x.y - 0.3) * D,
        S = T + (x.z - T) * D;
      ((!y.length || $ < 0.05) && Kn(x.x, x.y, x.z, E, k, S, 0.5, a, P, 0, f, 1.4 * (1 - D)),
        $ < 0.12 && Is(x.x, x.y, x.z, 1.6, a, (1 - $ / 0.12) * C, 1));
    }
    for (const z of y) {
      const T = z.who,
        D = $ - z.t0;
      if (
        z.freed < 0 &&
        (T.dead ||
          (z.own && D > 0.25 && (T.lock <= 0 || T.dashT > 0)) ||
          D > 0.3 + t.hold + 0.1 ||
          (!z.own && D > 0.45 && Math.hypot(T.pos.x - u, T.pos.z - h) > 2.2)) &&
        ((z.freed = D), !R && !T.dead && D > 0.2)
      ) {
        for (let F = 0; F < (l ? 6 : 14); F++)
          fc(
            s,
            T.pos.x + y0(-0.5, 0.5),
            y0(0.4, 1.6),
            T.pos.z + y0(-0.5, 0.5),
            y0(-2.5, 2.5),
            y0(0.5, 2.2),
            y0(-2.5, 2.5),
            y0(0.5, 0.9),
          );
        z.own &&
          ps(e, T.pos, 18, () => {
            var F, O;
            return (O = (F = e.audio).slash) == null ? void 0 : O.call(F);
          });
      }
      const P = (z.freed < 0 ? 1 : 1 - at(0, 0.18, D - z.freed)) * C;
      if (P <= 0) continue;
      const E = T.pos.x,
        k = T.pos.z,
        S = 1,
        q = Math.exp(-Math.max(0, D) * 10);
      if (
        (Kn(x.x, x.y, x.z, E, S, k, 0.55 + 0.4 * q, a, P, 0, f + 3, 0.9 + 1.2 * q),
        D < 0.3 && Is(E, S, k, 1.2 + 1.2 * q, a, 0.8 * P, q),
        D > 0.18)
      ) {
        const F = at(0.18, 0.45, D);
        for (let O = 0; O < 3; O++)
          zu(
            2,
            E,
            0.45 + O * 0.48,
            k,
            0,
            1,
            0,
            1.55 - Math.abs(O - 1) * 0.2,
            0,
            a,
            P,
            bu(F * 1.4 - O * 0.2),
            O * 0.31 + f,
            0.2 * q,
          );
      }
    }
    return !0;
  });
}
function Ty(e, t, o) {
  const { fx: s } = e,
    a = jl(t.el),
    n = Au(t.el),
    i = pl(t),
    l = i.length,
    r = t.t,
    c = !!t.again,
    d = Kl(e) === 'low',
    p = { x: t.x, y: 0, z: t.z },
    f = i.map(() => Math.random() * 40),
    u = new W(t.x, c ? 1.3 : 1.9, t.z),
    h = (y) => (c ? Ly(y, u) : Rf(y, u));
  (Ve(o) && (h(o), o.model.play(c ? 'attack2' : 'cast', c ? 0.45 : r + 0.15)),
    ps(e, p, 22, () => {
      var y, B, L, b;
      (c || (B = (y = e.audio).viper) == null || B.call(y),
        (b = (L = e.audio).whoosh) == null || b.call(L, c ? 0.45 : 0.65));
    }));
  const x = i.map(([y, B]) => [t.x + y * t.len, t.z + B * t.len]);
  let m = !1,
    v = 0;
  cc(e, o, r + 0.9, (y, B, L, b) => {
    const A = y - r,
      w = Math.min(1, y / r),
      C = Math.min(1, y / 0.08) * (1 - at(0.08, 0.5, A)) * B;
    for (let R = 0; R < l; R++) Gn(0, t.x, t.z, i[R][0], i[R][1], t.len, t.w, 0, 0, a, w, A, C, f[R]);
    Ve(o) && h(o);
    const M = (c ? 0.75 : 1) * B;
    for (let R = 0; R < l; R++) {
      const [$, U] = i[R],
        [z, T] = x[R];
      if (A < 0) {
        const D = at(0.02 + R * 0.03, Math.min(0.5, r * 0.6) + R * 0.03, y),
          P = u.x + (z - u.x) * D,
          E = u.z + (T - u.z) * D,
          k = u.y + (0.12 - u.y) * D,
          S = (0.7 - 0.45 * w) * D * (1 + 0.2 * Math.sin(y * (14 + 30 * w) + R));
        Cu(
          u.x,
          u.y,
          u.z,
          P,
          k,
          E,
          S,
          0.4,
          a,
          M,
          D > 0.95 ? at(0.4, 0.9, w) : 0,
          f[R],
          0.15 + 0.7 * w * w,
          d ? 2 : 3,
        );
      } else {
        const D = at(0, 0.07, A),
          P = (1 - at(0.1, 0.32, A)) * M;
        if (P <= 0) continue;
        const E = t.x + $ * 0.6,
          k = t.z + U * 0.6,
          S = u.y + (0.15 - u.y) * D,
          q = 0.35 + 0.3 * Math.sin(f[R]),
          F = at(0.1, 0.3, A),
          O = E + (z - E) * q,
          _ = k + (T - k) * q;
        (Kn(
          E + (u.x - E) * (1 - D),
          S,
          k + (u.z - k) * (1 - D),
          O - $ * F * 1.5,
          0.15,
          _ - U * F * 1.5,
          0.5,
          a,
          P,
          0,
          f[R],
          1.5 * (1 - F),
        ),
          Kn(O + $ * F * 1.5, 0.15, _ + U * F * 1.5, z, 0.15, T, 0.5, a, P, 0, f[R] + 1, 1.5 * (1 - F)));
      }
    }
    if (A < 0) {
      if ((Is(u.x, u.y, u.z, 0.5 + 0.8 * w * w, a, (0.3 + 0.4 * w) * B, w), b)) return !0;
      for (v += L * (d ? 8 : 20) * (c ? 0.5 : 1) * w; v >= 1;) {
        v -= 1;
        const R = (Math.random() * l) | 0,
          $ = y0(0.25, 0.95),
          [U, z] = x[R];
        Lf(
          s,
          u.x + (U - u.x) * $,
          u.y + (0.12 - u.y) * $ - 0.1,
          u.z + (z - u.z) * $,
          0,
          -0.5,
          0,
          y0(0.35, 0.6),
          y0(0.09, 0.14),
          a,
          n,
          1,
          0.5,
          6,
          1,
        );
      }
    } else if (!m) {
      if (((m = !0), b)) return !0;
      (Ru(e, p, 18, c ? 0.3 : 0.42, 0.1),
        ps(e, p, 24, () => {
          var $, U, z, T;
          ((U = ($ = e.audio).slash) == null || U.call($),
            (T = (z = e.audio).whoosh) == null || T.call(z, c ? 0.6 : 0.9));
        }));
      const R = d ? 4 : c ? 7 : 10;
      for (const [$, U] of i) {
        for (let z = 0; z < R; z++) {
          const T = y0(0.8, t.len),
            D = y0(1, 4),
            P = y0(-0.4, 0.4) * t.w;
          Lf(
            s,
            t.x + $ * T - U * P,
            0.25,
            t.z + U * T + $ * P,
            -U * D * Math.sign(P || 1) + $ * 2,
            y0(1.5, 3.5),
            $ * D * Math.sign(P || 1) + U * 2,
            y0(0.35, 0.6),
            y0(0.11, 0.18),
            z % 3 ? a : Gl,
            n,
            1,
            1.5,
            8,
            1,
          );
        }
        if (!d)
          for (let z = 0; z < 3; z++) {
            const T = y0(2, t.len);
            fc(s, t.x + $ * T, 0.4, t.z + U * T, y0(-1, 1), y0(0.6, 1.4), y0(-1, 1), y0(0.6, 1));
          }
      }
    }
    return !0;
  });
}
const Dh = Math.SQRT1_2;
function Ey(e, t) {
  const o = Math.sign(e.pos.x) || 1,
    s = Math.sign(e.pos.z) || -1,
    a = o * 47.25,
    n = s * 47.25;
  return Math.hypot(e.pos.x - a, e.pos.z - n) < 12
    ? t.set(a + o * Dh * 7.4, 4.3, n + s * Dh * 7.4)
    : t.set(e.pos.x, 9, e.pos.z);
}
function By(e, t) {
  if (!Ve(t)) return;
  const { fx: o } = e,
    s = jl(l1(t)),
    a = Kl(e) === 'low',
    n = Math.random() * 30,
    i = t.pos.x,
    l = t.pos.z,
    r = Ey(t, new W()),
    c = t.rotY || 0,
    d = new W(),
    p = Array.from({ length: a ? 4 : 7 }, (f, u) => {
      const h = c + px + (u / ((a ? 4 : 7) - 1) - 0.5) * 2.2;
      return {
        x: r.x + Math.sin(h) * 2.2,
        y: r.y + y0(0.6, 2.4),
        z: r.z + Math.cos(h) * 2.2,
        seed: y0(0, 30),
        d: u * 0.04,
      };
    });
  (ps(e, t.pos, 26, () => {
    var f, u, h, x;
    ((u = (f = e.audio).serpentHiss) == null || u.call(f),
      (x = (h = e.audio).swarm) == null || x.call(h, 0.4));
  }),
    e.after(0.35, () => {
      Ve(t) &&
        ps(e, t.pos, 26, () => {
          var f, u;
          return (u = (f = e.audio).viper) == null ? void 0 : u.call(f);
        });
    }),
    o.burst(Mu(i, 0, l), {
      n: a ? 8 : 18,
      speed: 5,
      up: 4,
      life: 0.7,
      size: 0.2,
      y: 1.2,
      c0: Gl,
      c1: s,
      grav: 3,
    }),
    cc(e, t, 2.2, (f, u, h, x) => {
      const m = (1 - at(1.4, 2.2, f)) * u;
      (Gn(1, i, l, Math.sin(c), Math.cos(c), 6.5, 12, 0, 0, s, at(0.05, 0.7, f), -1, m * 0.95, n),
        Gn(2, i, l, 1, 0, 1 + f * 14, 0.12, 0, 0, s, 1, -1, (1 - at(0, 0.55, f)) * u, 0));
      const v = Ve(t) ? aa(t, 'chest', Th, 2) : Th.set(i, 2, l);
      for (const y of p) {
        const B = at(y.d, y.d + 0.3, f),
          L = B * (1 - at(0.8, 1.5, f)) * m;
        if (L <= 0) continue;
        Kn(
          y.x,
          y.y,
          y.z,
          y.x + (v.x - y.x) * B,
          y.y + (v.y - y.y) * B,
          y.z + (v.z - y.z) * B,
          0.45,
          s,
          L,
          0,
          y.seed,
          0.6 + 0.6 * (1 - B),
        );
        const b = bu((f - y.d - 0.15) / 0.5);
        b > 0 &&
          b < 1 &&
          Is(y.x + (v.x - y.x) * b, y.y + (v.y - y.y) * b, y.z + (v.z - y.z) * b, 0.9, s, L, 0.8);
      }
      if (Ve(t)) {
        aa(t, 'head', d, 2.6);
        const y = at(0.2, 0.45, f) * (1 - at(1.2, 1.9, f)) * u;
        Is(d.x, d.y + 0.1, d.z, 1.4, Cn, y * 0.8, 0.6);
      }
      return (
        !x &&
          f < 1 &&
          Math.random() < (a ? 0.3 : 0.7) &&
          fc(
            o,
            i + y0(-6, 6),
            y0(3, 6),
            l + y0(-6, 6),
            y0(-0.3, 0.3),
            y0(-0.8, -0.3),
            y0(-0.3, 0.3),
            y0(1.2, 2),
          ),
        !0
      );
    }));
}
function Dy(e, t) {
  if (!Ve(t)) return;
  const { fx: o } = e,
    s = jl(l1(t)),
    a = Kl(e) === 'low',
    n = Math.random() * 30,
    i = t.pos.x,
    l = t.pos.z,
    r = t.rotY || 0,
    c = new W(),
    d = new W();
  (t.model.play('castUp', 0.9),
    ps(e, t.pos, 26, () => {
      var u, h, x, m;
      ((h = (u = e.audio).viper) == null || h.call(u), (m = (x = e.audio).whoosh) == null || m.call(x, 0.9));
    }),
    Ru(e, t.pos, 18, 0.4),
    o.burst(Mu(i, 0, l), {
      n: a ? 10 : 24,
      speed: 8,
      up: 4,
      life: 0.7,
      size: 0.24,
      y: 1.4,
      c0: Cn,
      c1: s,
      grav: 6,
    }));
  const p = a ? 8 : 14,
    f = Array.from({ length: p }, (u, h) => {
      const x = r + (h / p) * yy + y0(-0.1, 0.1);
      return { c: Math.sin(x), s: Math.cos(x), r: y0(6, 8.5), seed: y0(0, 30) };
    });
  cc(e, t, 1.8, (u, h) => {
    const x = (1 - at(1.1, 1.8, u)) * h;
    (Gn(1, i, l, Math.sin(r), Math.cos(r), 7, 14, 1, 0, s, at(0, 0.35, u), -1, x, n),
      Gn(2, i, l, 1, 0, 1 + u * 18, 0.14, 0, 0, Cn, 1, -1, (1 - at(0, 0.5, u)) * h, 0),
      Ve(t) ? aa(t, 'chest', d, 2) : d.set(i, 2, l));
    const m = at(0, 0.22, u),
      v = at(0.25, 0.7, u),
      y = (1 - at(0.7, 1.2, u)) * h;
    if (y > 0)
      for (const B of f) {
        const L = i + B.c * B.r * m,
          b = l + B.s * B.r * m,
          A = 0.15 + (d.y + 1.5 - 0.15) * (1 - m) * 0.6 + 1.6 * (1 - v) * m;
        Cu(
          d.x,
          d.y,
          d.z,
          L,
          A * (1 - v) + 0.12 * v,
          b,
          0.3 + 0.8 * v,
          0.55,
          Cn,
          y,
          0,
          B.seed,
          1.2 * (1 - v),
          a ? 1 : 2,
        );
      }
    return (
      Ve(t) &&
        (aa(t, 'head', c, 2.6), Is(c.x, c.y + 0.1, c.z, 2.4 * (1 + Math.exp(-u * 5)), Cn, x * 0.9, 0.8)),
      !0
    );
  });
}
let Wc = 0,
  jc = 0,
  Gc = 0;
function Uy(e, t, o) {
  if (!Ve(t) || !e.near(t.pos, 26)) return;
  const s = e.fx,
    a = s.budget < 0.5,
    n = (t.flags & fe.ENRAGED) !== 0;
  if (
    ((Wc += o * (a ? 1 : 2.5)),
    (jc += o * (n ? 3 : 1.6) * (a ? 0.6 : 1)),
    (Gc += o),
    Wc >= 1 &&
      ((Wc = 0),
      fc(
        s,
        t.pos.x + y0(-4, 4),
        y0(3, 5.5),
        t.pos.z + y0(-4, 4),
        y0(-0.2, 0.2),
        y0(-0.6, -0.25),
        y0(-0.2, 0.2),
        y0(2.5, 4),
      )),
    jc >= 1)
  ) {
    jc = 0;
    const i = jl(l1(t));
    (aa(t, Math.random() < 0.5 ? 'handR' : 'handL', Ds, 1.6, 0.6),
      s.sparks.emit(
        Ds.x,
        Ds.y - 0.1,
        Ds.z,
        0,
        -0.3,
        0,
        y0(0.5, 0.8),
        y0(0.08, 0.12),
        0.03,
        i,
        Au(l1(t)),
        1,
        0.5,
        7,
        1,
      ));
  }
  n &&
    Gc >= 0.5 &&
    ((Gc = 0),
    aa(t, 'head', Ds, 2.6),
    s.sparks.emit(Ds.x, Ds.y + 0.1, Ds.z, 0, 0.2, 0, 0.45, 0.5, 0.2, Cn, [0.6, 0.05, 0.02], 0.5, 0, 0));
}
function ky(e) {
  (vx(e),
    e.fx.addKeeper((t) => {
      (St.g.setWarm(t), St.a.setWarm(t));
    }));
}
const Oy = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: Dy, kfan: Ty, kpull: $y, tick: Uy, wake: By, warm: ky },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  wx = Math.PI,
  En = wx * 2,
  Lu = { value: 0 },
  Su = { value: 0 },
  Uh = F0.map((e) => B0[e].rgb),
  qy = Math.max(0, F0.indexOf('thuy')),
  dc = (e) => Uh[e] || Uh[qy],
  uc = [2.4, 2.4, 2.45],
  se = [1.7, 0.1, 0.08],
  $u = [1.5, 1.6, 1.8],
  Ea = [0.9, 0.35, 1.6],
  Ns = new W(),
  Us = new W(),
  Or = { x: 0, y: 0, z: 0 },
  C0 = (e, t) => e + Math.random() * (t - e),
  Tu = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  ve = (e, t, o) => {
    const s = Tu((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  Ia = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  _o = (e, t, o) => ((Or.x = e), (Or.y = t), (Or.z = o), Or),
  Kc = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  Ks = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  yx = `
const vec3 INK = vec3(0.012, 0.008, 0.012);
const vec3 WHITE = ${Kc(uc)};
const vec3 BLOOD = ${Kc(se)};
const vec3 SILVER = ${Kc($u)};
const vec3 LACQ = vec3(0.3, 0.025, 0.03);
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  bx = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function Py() {
  return new U0({
    ...bx,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: Lu, uLite: Su },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) { lo = vec2(-aB.x - 0.6); hi = -lo; }
else if (mode < 1.5) { float r = aB.z + 0.6; lo = vec2(-r, aB.y - r); hi = vec2(r, aB.x * aB.y + r); }
else if (mode < 2.5) { float hw = aB.y * 0.5 + 0.4; lo = vec2(-hw, -0.5); hi = vec2(hw, aB.x + 0.5); }
else if (mode < 3.5) { lo = vec2(-aB.x - 0.4); hi = -lo; }
else { lo = vec2(-aB.x - aB.y - 0.4); hi = -lo; }
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${yx}

float glyph(vec2 q, float seed, float wid){
vec2 c = floor(q), f = q - c;
float hB = step(0.45, hash21(c + seed)), hT = step(0.45, hash21(c + vec2(0.0, 1.0) + seed));
float vL0 = step(0.5, hash21(c * 1.37 + seed + 7.0)), vR = step(0.5, hash21((c + vec2(1.0, 0.0)) * 1.37 + seed + 7.0));

hB *= step(-1.5, c.y); hT *= step(c.y, 0.5); vL0 *= step(-1.5, c.x); vR *= step(c.x, 0.5);
float d = 9.0;
if (hB > 0.5) d = min(d, f.y);
if (hT > 0.5) d = min(d, 1.0 - f.y);
if (vL0 > 0.5) d = min(d, f.x);
if (vR > 0.5) d = min(d, 1.0 - f.x);
float fd = fwidth(q.x) + 1e-3;
return 1.0 - smoothstep(wid - fd, wid + fd, d);
}
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float h = vB.x, age = vB.y, m = max(abs(vL.x), abs(vL.y)), e = m - h;
float line = band(e + 0.05, 0.065), dk = band(e - 0.22, 0.07);
float pulse = 0.85 + 0.15 * sin(uTime * (5.0 + 9.0 * u));
glow = C * line * (since < 0.0 ? (0.22 + 0.25 * u) * pulse : 0.5 * exp(-since * 4.0));
dark = dk * (since < 0.0 ? 0.55 : 0.5 * exp(-since * 3.0)) + line * 0.2;
if (age >= 0.0) {

float sc = 1.0 + 0.28 * (1.0 - smoothstep(0.0, 0.12, age)), sa = smoothstep(0.0, 0.07, age);
vec2 sp = vL / sc;
float g = h - 0.95, sm = max(abs(sp.x), abs(sp.y)), fw = fwidth(sm) + 1e-3;
float body = 1.0 - smoothstep(g - fw, g + fw, sm);
float border = body * smoothstep(g - 0.5 - fw, g - 0.5 + fw, sm);
float gq = g - 0.75;
float strokes = glyph(sp / gq * 2.0, seed, 0.13) * (1.0 - smoothstep(gq + 0.1 - fw, gq + 0.1 + fw, sm));
float ink = max(border, strokes);
float n = uLite > 0.5 ? 0.5 : vnoise(sp * 2.2 + seed);
float wet = 0.75 + 0.5 * n;
if (since < 0.0) {

float beat = pow(0.5 + 0.5 * sin(uTime * (4.5 + 8.0 * u) + seed), 6.0);
glow += BLOOD * ink * (0.05 + 0.12 * u + 0.07 * beat * (0.3 + u)) * wet * sa + BLOOD * body * (0.01 + 0.02 * u) * sa;
dark += (ink * 0.6 + body * 0.15) * sa;
} else {
float k = exp(-since * 6.0), kk = exp(-since * 1.4);
glow += (BLOOD * 0.7 + WHITE * 0.06) * ink * k + C * body * 0.06 * k + BLOOD * ink * 0.05 * kk;
dark += (ink * 0.65 + body * 0.2) * kk;
}
}
} else if (mode < 1.5) {

float n = vB.x, st = vB.y, r = vB.z, gap = vB.w, t = vD.x, T = vD.y;
float s = vL.x, a = vL.y;
float k = clamp(floor(a / st + 0.5) - 1.0, 0.0, n - 1.0);
float eP = 99.0, fill = 0.0, slit = 0.0, flash = 0.0, shock = 0.0, holes = 0.0;
for (int j = -1; j <= 1; j++) {
float i = k + float(j);
if (i < 0.0 || i > n - 1.0) continue;
vec2 q = vec2(s, a - (i + 1.0) * st);
float d = length(q), fd = fwidth(d) + 1e-3;
float ins = 1.0 - smoothstep(r - fd, r + fd, d);
float sn = t - i * gap - T;

float cx = clamp(floor(q.x / 0.8 + 0.5), -2.0, 2.0);
vec2 sq = vec2(q.x - cx * 0.8, q.y + (mod(cx, 2.0) - 0.5) * 0.35);
float sl = (1.0 - smoothstep(0.07, 0.07 + fd, abs(sq.x))) * (1.0 - smoothstep(0.32, 0.32 + fd, abs(sq.y)));
if (sn < 0.0) {
eP = min(eP, d - r);
float ui = clamp(t / (T + i * gap), 0.0, 1.0);
fill = max(fill, ins * ui);
slit = max(slit, sl * (0.25 + 0.75 * ui * ui));
} else {
flash = max(flash, ins * exp(-sn * 9.0));
shock = max(shock, band(d - min(r + 0.8, 0.5 + sn * 16.0), 0.14) * (1.0 - smoothstep(0.08, 0.22, sn)));
holes = max(holes, sl * exp(-sn * 1.6));
}
}
float fe = fwidth(eP) + 1e-3;
float inU = 1.0 - smoothstep(-fe, fe, eP);
float line = band(eP + 0.08, 0.065), dk = band(eP - 0.14, 0.06);

float F = st * (1.0 + (t - T) / gap);
float rip = exp(-pow((a - F) * 1.4, 2.0)) * (1.0 - smoothstep(r * 0.7, r * 0.95, abs(s))) * step(0.0, F + 1.0) * step(a, n * st + r);
float pulse = 0.85 + 0.15 * sin(uTime * 12.0);
glow = C * (line * 0.4 * pulse + fill * 0.04 + flash * 0.16 + shock * 0.3) + BLOOD * (slit * 0.35 + rip * 0.18 + holes * 0.08);
dark = inU * (0.24 + 0.16 * fill) + line * 0.25 + dk * 0.6 + slit * 0.5 + holes * 0.6 + flash * 0.15;
} else if (mode < 2.5) {

float len = vB.x, hw = vB.y * 0.5, way = vB.z, live = vB.w, s = vL.x * way, a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, abs(s));
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
float x = clamp(a / len, 0.0, 1.0);
float edgeL = band(abs(s) - hw + 0.06, 0.055) * inA, edgeA = band(a - len + 0.06, 0.055) * inS;
float dkL = band(abs(s) - hw - 0.16, 0.06) * step(0.0, a) * step(a, len + 0.2), dkA = band(a - len - 0.16, 0.06) * step(abs(s), hw + 0.2);

float cut = hw * (1.0 - 1.3 * sin(x * 3.1416) * 0.5) - 0.12;
float cutE = band(s - cut, 0.05) * inA * smoothstep(0.03, 0.12, x);
float behind = inside * smoothstep(-hw, cut, s);
float pulse = 0.8 + 0.2 * sin(uTime * 16.0);
if (live < 0.5) {
glow = C * ((edgeL + edgeA) * (0.3 + 0.25 * u) * pulse + behind * (0.04 + 0.08 * u) + cutE * (0.2 + 0.35 * u));
dark = inside * (0.25 + 0.15 * u) + (dkL + dkA) * 0.55;
} else {
glow = C * ((edgeL + edgeA) * 0.5 + behind * 0.16) + (WHITE * 0.35 + C * 0.3) * cutE;
dark = inside * 0.35 + (dkL + dkA) * 0.45;
}
} else if (mode < 3.5) {

float R = vB.x, Tn = abs(vB.y), sg = vB.y < 0.0 ? -1.0 : 1.0, kind = vB.z, span = vB.w;
float d = length(vL), fd = fwidth(d) + 1e-3;
float phi = atan(vL.x, vL.y), ar = mod(phi * sg + 6.2831853, 6.2831853);
float inR = smoothstep(0.9 - fd, 0.9 + fd, d) * (1.0 - smoothstep(R - fd, R + fd, d));
if (kind < 0.5) {

float onA = step(ar, span) * (1.0 - smoothstep(span * 0.55, span, ar));
float c = ar * d / 1.5 - uTime * 2.2, v = fract(c) - 0.5;
float rr = (d - R * 0.68) / (R * 0.22);
float chev = band(v + abs(rr) * 0.32 - 0.1, 0.07) * (1.0 - smoothstep(0.85, 1.0, abs(rr)));
glow = C * chev * onA * (0.22 + 0.2 * u);
dark = chev * onA * 0.2;
} else {

float valid = step(ar, Tn), behind = mod(Tn - ar, 6.2831853) * valid + (1.0 - valid) * 99.0;
float k = exp(-behind * 2.8), rim = band(d - R + 0.08, 0.06);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(ar * 6.0, d * 1.2) + seed);
float fadeOut = exp(-max(since, 0.0) * 3.0);
glow = (C * (0.12 + 0.12 * n) * smoothstep(0.0, R, d) * inR + C * rim * 0.4) * k * fadeOut;
dark = inR * k * 0.18 * fadeOut;
}
} else {

float R = vB.x, d = length(vL);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.45, fract(ang / 6.2831853 * vB.z - uTime * 0.25)) : 1.0;
float ring = band(d - R, vB.y) * dash, dk = band(d - R - vB.y - 0.06, 0.05) * dash;
glow = C * ring * 0.5 + WHITE * ring * 0.1 * step(vB.z, 0.5);
dark = ring * 0.2 + dk * 0.4;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function _y() {
  return new U0({
    ...bx,
    uniforms: { uTime: Lu, uLite: Su },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind < 0.5 || kind > 3.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else { side = cross(axis, normalize(cameraPosition - P)); side = length(side) > 1e-4 ? normalize(side) : camR; }
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE;
${xt}
${yx}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else if (kind < 1.5) {
float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(x * 3.0 + seed, v * 6.0 - uTime * 8.0));
float core = exp(-x * x * 16.0), soft = exp(-x * x * 3.0);
float ends = smoothstep(0.0, 0.06, v) * (1.0 - smoothstep(1.0 - max(ex, 0.05), 1.0, v));
col = (WHITE * core * 0.35 + C * (core * 0.6 + soft * 0.35 * (0.5 + n))) * ends;
} else if (kind < 2.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float bow = 0.42 * sin(v * 3.1416 * 0.92);
float hw = 0.22 + 0.5 * sin(min(v, 0.97) * 3.1416 * 0.6) * (1.0 - smoothstep(0.82, 1.0, v));
float xx = x + 0.2 - bow;
float body = (1.0 - smoothstep(hw - fx, hw + fx, abs(xx))) * smoothstep(0.0, 0.05, v);
float edge = band(xx - hw + 0.07, 0.06) * smoothstep(0.02, 0.1, v);
float n = uLite > 0.5 ? 0.5 : vnoise(vec2(xx * 4.0 + seed, v * 9.0 - uTime * 14.0));
col = C * body * (0.16 + 0.14 * n) + (WHITE * 0.45 + C * 0.35) * edge * (0.5 + 0.5 * u) + SILVER * band(xx + hw - 0.05, 0.04) * body * 0.12;
a = body * 0.06;
} else if (kind < 3.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, ax = abs(x), fx = fwidth(x) + 1e-3;
float haft = (1.0 - smoothstep(0.13 - fx, 0.13 + fx, ax)) * step(v, 0.8);
float hv = clamp((v - 0.74) / 0.26, 0.0, 1.0);
float lw = 0.62 * sin(hv * 3.1416 * 0.82 + 0.3) * (1.0 - hv * 0.15);
float head = (1.0 - smoothstep(lw - fx, lw + fx, ax)) * step(0.74, v);
float rim = head * smoothstep(lw - 0.2, lw - 0.02, ax);
float tw = 0.5 * (1.0 - smoothstep(0.6, 0.74, v)) * smoothstep(0.56, 0.62, v) + 0.05;
float tuft = (1.0 - smoothstep(tw - fx, tw + fx, ax)) * step(0.56, v) * step(v, 0.74);
col = vec3(0.03, 0.025, 0.03) * haft + SILVER * head * 0.32 + C * rim * 0.45 + LACQ * tuft * 1.6 + BLOOD * tuft * 0.12;
a = max(max(haft, head), tuft) * 0.95;
} else {

vec2 p = (vUv - 0.5) * 2.0;
float ca = cos(u), sa = sin(u);
p = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
float d, inner;
if (ex < 0.5) {
d = max(abs(p.x) - 0.82, abs(p.y + p.x * 0.15) - 0.48);
inner = band(p.y + 0.12, 0.04);
} else {
d = length(p * vec2(1.0, 1.25)) - 0.8;
vec2 e = vec2(abs(p.x) - 0.34, p.y - 0.12);
inner = 1.0 - smoothstep(0.0, 0.03, length(e * vec2(1.0, 2.6)) - 0.13);
}
float fd = fwidth(d) + 1e-3, body = 1.0 - smoothstep(-fd, fd, d);
float rim = band(d + 0.07, 0.06) * body;
vec3 face = ex < 0.5 ? LACQ * (0.9 + 0.5 * smoothstep(-0.5, 0.5, p.y)) : vec3(0.8, 0.77, 0.72);
col = (face + SILVER * rim * 0.3) * body - face * inner * 0.8 * body;
a = body * 0.97;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function Iy() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
let kh = class {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = Iy()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
};
const $t = { g: null, a: null, jobs: [], driver: null };
function Mx(e) {
  ($t.g || (($t.g = new kh(Py(), 48, 5)), ($t.a = new kh(_y(), 220, 12, ['aP', 'aD', 'aC', 'aE']))),
    $t.g.attach(e.scene),
    $t.a.attach(e.scene));
}
function Ny(e, t) {
  (Mx(e),
    $t.jobs.push(t),
    (!$t.driver || !e.fx.effects.includes($t.driver)) && ($t.driver = e.fx.add({ update: (o) => Fy(e, o) })));
}
function Fy(e, t) {
  ((Lu.value = e.fx.time), (Su.value = Ia(e) === 'low' ? 1 : 0), $t.g.begin(), $t.a.begin());
  for (let o = $t.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = $t.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] lacquerGeneral', a);
    }
    s || $t.jobs.splice(o, 1);
  }
  return ($t.g.end(), $t.a.end(), $t.jobs.length ? !0 : (($t.driver = null), !1));
}
function Vl(e, t, o, s) {
  let a = 0,
    n = -1;
  Ny(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Io(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = $t.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function Vn(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = $t.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const dl = (e, t, o, s, a, n, i = 0) => Vn(0, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i),
  gy = (e, t, o, s, a, n, i) => Vn(1, e, 0, t, 0, 1, 0, o, s, a, n, 0, i, 0.5),
  Ye = (e) => !!e && !e.dead;
function Ba(e, t, o, s, a = 0) {
  var n, i;
  if (
    (o.set(0, -99, 0),
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o),
    !(o.y > -1) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 8)
  ) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
function So(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const r1 = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
  e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h);
function Eu(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const Hy = (e, t, o, s, a) => e.fx.flash(t, new Ae(o[0] / 3, o[1] / 3, o[2] / 3), s, a, 2),
  Wy = (e) => Math.max(0, F0.indexOf(e.el)),
  Oh = new Map(),
  zx = (e) => {
    let t = Oh.get(e.id);
    return (t || ((t = { phAt: -9 }), Oh.set(e.id, t)), t);
  };
function Cx(e) {
  var t, o;
  if (!e.armorOff) {
    e.armorOff = !0;
    try {
      (o = (t = e.model) == null ? void 0 : t.setArmor) == null || o.call(t, !1);
    } catch {}
  }
}
function jy(e, t, o) {
  const { fx: s } = e,
    a = dc(t.el),
    n = Ks(a, 0.35),
    i = t.t,
    l = t.n || 1,
    r = t.len,
    c = t.w,
    d = t.dur,
    p = t.turn < 0 ? -1 : 1,
    f = Ia(e) === 'low',
    u = l > 1,
    h = { x: t.x, y: 0, z: t.z },
    x = Math.min(Math.abs(t.turn), u ? 1.6 : 1.9),
    m = C0(0, 30);
  (Ye(o) && o.model.play('cast', i + 0.1),
    So(e, h, 24, () => {
      var L, b, A, w;
      ((b = (L = e.audio).swordRing) == null || b.call(L, 0.5),
        (w = (A = e.audio).whoosh) == null || w.call(A, 0.4));
    }));
  let v = !1,
    y = 0,
    B = 0;
  Vl(e, o, i + d + 0.9, (L, b, A, w) => {
    const C = L - i,
      M = Math.min(1, L / i),
      R = Tu(C / d),
      $ = t.turn * R,
      U = Math.min(1, L / 0.1) * b,
      z = C >= 0,
      T = (1 - ve(d, d + 0.25, C)) * b;
    Io(4, t.x, t.z, 1, 0, r, 0.05, 40, 0, a, M, -1, U * 0.5 * (1 - ve(d, d + 0.3, C)), 0);
    for (let D = 0; D < l; D++) {
      const P = t.a0 + (D / l) * En,
        E = P + $,
        k = Math.cos(E),
        S = Math.sin(E);
      z
        ? (T > 0 && Io(2, t.x, t.z, k, S, r, c, p, 1, a, 1, C, T, m + D),
          Io(
            3,
            t.x,
            t.z,
            Math.cos(P),
            Math.sin(P),
            r,
            $,
            1,
            0,
            a,
            1,
            C - d,
            b * (1 - ve(d + 0.2, d + 0.8, C)),
            m + D,
          ))
        : (Io(2, t.x, t.z, k, S, r, c, p, 0, a, M, C, U, m + D),
          Io(3, t.x, t.z, k, S, r, p * x, 0, x, a, M, C, U, m + D));
      const q = z ? T : ve(0, i, L) * 0.7 * b;
      if (
        (q > 0 &&
          Vn(
            2,
            t.x + k * 0.7,
            1.1,
            t.z + S * 0.7,
            k,
            0,
            S,
            r - 0.5,
            c * 0.95,
            a,
            q,
            z ? 1 : M * 0.5,
            m + D,
            0,
          ),
        z && !f && T > 0)
      ) {
        const F = E - p * 0.16,
          O = Math.cos(F),
          _ = Math.sin(F);
        Vn(2, t.x + O * 0.7, 1.05, t.z + _ * 0.7, O, 0, _, r - 0.6, c * 0.85, a, T * 0.35, 0.2, m + D + 3, 0);
      }
    }
    if (w) return !0;
    if (!z) {
      for (y += A * (f ? 6 : 14) * l; y >= 1;) {
        y -= 1;
        const D = t.a0 + (((Math.random() * l) | 0) * En) / l,
          P = C0(1, r);
        r1(
          s,
          t.x + Math.cos(D) * P,
          0.15,
          t.z + Math.sin(D) * P,
          0,
          C0(0.8, 1.8),
          0,
          C0(0.3, 0.6),
          C0(0.1, 0.15),
          a,
          n,
          1,
          0.6,
          -0.3,
        );
      }
      return !0;
    }
    if (
      (v ||
        ((v = !0),
        Ye(o) && o.model.play(u ? 'spin' : 'attack', u ? d : 0.45),
        Eu(e, h, r + 2, u ? 0.25 : 0.3),
        So(e, h, 24, () => {
          var D, P, E, k;
          ((P = (D = e.audio).swordQi) == null || P.call(D), (k = (E = e.audio).slash) == null || k.call(E));
        })),
      C < d)
    )
      for (
        u &&
          (B += A * 3.2) >= 1 &&
          ((B = 0),
          So(e, h, 20, () => {
            var D, P;
            return (P = (D = e.audio).whoosh) == null ? void 0 : P.call(D, 0.5);
          })),
          y += A * (f ? 10 : 28) * l;
        y >= 1;
      ) {
        y -= 1;
        const D = (Math.random() * l) | 0,
          P = t.a0 + $ + (D * En) / l,
          E = C0(r * 0.5, r),
          k = -Math.sin(P) * p,
          S = Math.cos(P) * p,
          q = ((E * Math.abs(t.turn)) / d) * 0.25;
        r1(
          s,
          t.x + Math.cos(P) * E,
          C0(0.3, 1.2),
          t.z + Math.sin(P) * E,
          k * q,
          C0(0.5, 2),
          S * q,
          C0(0.25, 0.45),
          C0(0.1, 0.18),
          uc,
          a,
          1,
          2,
          0,
        );
      }
    return !0;
  });
}
function Gy(e, t, o) {
  const { fx: s } = e,
    a = dc(t.el),
    n = t.t,
    i = Ia(e) === 'low',
    l = t.half,
    r = Math.min(0.3, n * 0.3),
    c = Ye(o) ? Ba(o, 'handL', new W(), 2.2, 0.4) : new W(t.x, 2.2, t.z),
    d = t.cells.map(([h, x]) => ({ x: h, z: x, seed: C0(0, 30), stamped: !1 }));
  (Ye(o) && o.model.play('castUp', n / 0.82),
    So(e, _o(t.x, 0, t.z), 24, () => {
      var h, x;
      (x = (h = e.audio).kingWake) == null || x.call(h);
    }));
  let p = !1,
    f = !1,
    u = 0;
  Vl(e, o, n + 1.6, (h, x, m, v) => {
    const y = h - n,
      B = Math.min(1, h / n);
    if (y >= 0 && !p && ((p = !0), (f = !!e.floorRun || v), !f)) {
      const b = _o(t.x, 0, t.z);
      (Hy(e, b, se, 5, 0.35),
        Eu(e, b, 16, 0.35, 0.12),
        So(e, b, 26, () => {
          var A, w, C, M, R, $;
          ((w = (A = e.audio).boom) == null || w.call(A, 0.6),
            (M = (C = e.audio).slash) == null || M.call(C),
            ($ = (R = e.audio).gong) == null || $.call(R, 0.25));
        }));
      for (const A of d) {
        const w = _o(A.x, 0, A.z);
        (e.near(w, l + 1) && s.addShake(0.45),
          s.burst(w, {
            n: i ? 8 : 18,
            speed: 5,
            up: 8,
            life: 0.6,
            size: 0.24,
            y: 0.3,
            c0: se,
            c1: Ks(se, 0.3),
            grav: 14,
            spread: 0.6,
          }),
          i || s.burst(w, { n: 6, speed: 3, up: 5, life: 0.45, size: 0.18, y: 0.3, c0: uc, c1: a, grav: 6 }));
      }
    }
    const L = (f ? 1 - ve(0, 0.3, y) : 1 - ve(0.8, 1.6, y)) * x;
    for (const b of d) {
      if (
        (Io(0, b.x, b.z, 1, 0, l, h - r, 0, 0, a, B, f ? -1 : y, L * Math.min(1, h / 0.08), b.seed),
        h < r + 0.02)
      )
        for (let A = 0; A < 3; A++) {
          const w = Tu((h - A * 0.03) / (r - 0.06));
          if (w <= 0 || w >= 1) continue;
          const C = c.x + (b.x - c.x) * w,
            M = c.z + (b.z - c.z) * w,
            R = c.y * (1 - w) + Math.sin(w * wx) * 3;
          dl(C, R, M, 0.7 - A * 0.15, se, x * (1 - A * 0.25), 0.2);
        }
      else
        b.stamped ||
          ((b.stamped = !0),
          v ||
            (s.burst(_o(b.x, 0, b.z), {
              n: i ? 4 : 10,
              speed: 4,
              up: 2,
              life: 0.4,
              size: 0.2,
              y: 0.15,
              c0: se,
              c1: Ks(se, 0.3),
              grav: 10,
            }),
            b === d[0] &&
              So(e, _o(b.x, 0, b.z), 22, () => {
                var A, w, C, M;
                ((w = (A = e.audio).stab) == null || w.call(A, 0.5),
                  (M = (C = e.audio).boom) == null || M.call(C, 0.2));
              })));
      p &&
        !f &&
        y < 0.35 &&
        gy(b.x, b.z, 5 * ve(0, 0.07, y), (l - 1) * 1.4, se, (1 - y / 0.35) * 0.28 * x, b.seed);
    }
    if (v || y >= 0) return !0;
    for (u += m * (i ? 6 : 16) * B; u >= 1;) {
      u -= 1;
      const b = d[(Math.random() * d.length) | 0],
        A = l - 1;
      r1(
        s,
        b.x + C0(-A, A),
        0.12,
        b.z + C0(-A, A),
        0,
        C0(0.8, 1.8),
        0,
        C0(0.4, 0.7),
        C0(0.12, 0.18),
        se,
        Ks(se, 0.3),
        1,
        0.6,
        -0.3,
      );
    }
    return !0;
  });
}
const qh = [-1.6, -0.8, 0, 0.8, 1.6];
function Ky(e, t, o) {
  const { fx: s } = e,
    a = dc(t.el),
    n = t.t,
    i = t.r,
    l = Ia(e) === 'low',
    r = Ia(e) === 'mid',
    c = t.pts,
    d = Math.max(1, c.filter((B) => B[2] === 0).length),
    p = Math.max(1, Math.floor(c.length / d)),
    f = p > 1 ? c[1][2] : 0.15,
    u = [];
  for (let B = 0; B < d; B++) {
    const L = c[B * p],
      b = L[0] - t.x,
      A = L[1] - t.z,
      w = Math.hypot(b, A) || 1;
    u.push({ dx: b / w, dz: A / w, st: w, seed: C0(0, 30) });
  }
  const h = l ? [0, 2, 4] : r ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4],
    x = Array.from({ length: p * d * 5 }, () => [C0(-0.12, 0.12), C0(-0.12, 0.12), C0(-0.15, 0.15)]),
    m = (p - 1) * f + n,
    v = new Array(p).fill(!1);
  (Ye(o) && o.model.play('cast', Math.max(0.4, n - f + 0.3)),
    So(e, _o(t.x, 0, t.z), 24, () => {
      var B, L;
      (L = (B = e.audio).kingWake) == null || L.call(B);
    }));
  let y = 0;
  Vl(e, o, m + 1.4, (B, L, b, A) => {
    const w = (1 - ve(m + 0.5, m + 1.3, B)) * L;
    for (const C of u) Io(1, t.x, t.z, C.dx, C.dz, p, C.st, i, f, a, B, n, Math.min(1, B / 0.1) * w, C.seed);
    for (let C = 0; C < p; C++) {
      const M = B - C * f - n;
      if (M < -0.25 || M > 0.6) continue;
      for (let U = 0; U < d; U++) {
        const z = u[U],
          T = t.x + z.dx * z.st * (C + 1),
          D = t.z + z.dz * z.st * (C + 1);
        if (M < 0) {
          if (!l)
            for (const E of h) {
              const k = qh[E],
                S = ((E % 2) - 0.5) * 0.35;
              dl(
                T - z.dz * k + z.dx * S,
                0.15,
                D + z.dx * k + z.dz * S,
                0.5,
                $u,
                ve(-0.25, 0, M) * 0.5 * L,
                0.3,
              );
            }
          continue;
        }
        const P = 3 * ve(0, 0.06, M) - 3.6 * ve(0.32, 0.6, M);
        for (const E of h) {
          const k = qh[E],
            S = ((E % 2) - 0.5) * 0.35,
            q = x[(U * p + C) * 5 + E],
            F = T - z.dz * k + z.dx * S,
            O = D + z.dx * k + z.dz * S,
            _ = q[0] + z.dx * q[2] * 0.5,
            N = q[1] + z.dz * q[2] * 0.5;
          Vn(3, F - _ * 3, P - 3.2, O - N * 3, _, 1, N, 3.2, 0.42, a, L, 0, 0, 0);
        }
        M < 0.1 && dl(T, 0.4, D, i * 1.2, a, (1 - M / 0.1) * 0.25 * L, 0.2);
      }
      if (v[C] || ((v[C] = !0), A)) continue;
      let R = 99;
      for (const U of u) {
        const z = t.x + U.dx * U.st * (C + 1),
          T = t.z + U.dz * U.st * (C + 1),
          D = _o(z, 0, T);
        (s.burst(D, {
          n: l ? 3 : r ? 6 : 9,
          speed: 4,
          up: 6,
          life: 0.4,
          size: 0.18,
          y: 0.2,
          c0: uc,
          c1: a,
          grav: 12,
        }),
          l ||
            s.burst(D, {
              n: 4,
              speed: 3,
              up: 4,
              life: 0.45,
              size: 0.18,
              y: 0.2,
              c0: se,
              c1: Ks(se, 0.3),
              grav: 12,
            }),
          (R = Math.min(R, Math.hypot(e.player.pos.x - z, e.player.pos.z - T))));
      }
      R < i + 1.5 ? s.addShake(0.25) : R < 14 && s.addShake(0.06);
      const $ = u[0];
      So(e, _o(t.x + $.dx * $.st * (C + 1), 0, t.z + $.dz * $.st * (C + 1)), 22, () => {
        var U, z, T, D;
        ((z = (U = e.audio).stab) == null || z.call(U, 0.55),
          C % 2 === 0 && ((D = (T = e.audio).clank) == null || D.call(T, 0.3)));
      });
    }
    if (A || B > m) return !0;
    for (y += b * (l ? 5 : 12); y >= 1;) {
      y -= 1;
      const C = u[(Math.random() * d) | 0],
        M = (Math.random() * p) | 0;
      if (B - M * f - n > 0) continue;
      const R = C0(0, En),
        $ = Math.sqrt(Math.random()) * i;
      r1(
        s,
        t.x + C.dx * C.st * (M + 1) + Math.cos(R) * $,
        0.12,
        t.z + C.dz * C.st * (M + 1) + Math.sin(R) * $,
        0,
        C0(0.8, 1.8),
        0,
        C0(0.3, 0.6),
        C0(0.1, 0.15),
        a,
        Ks(a, 0.35),
        1,
        0.6,
        -0.3,
      );
    }
    return !0;
  });
}
function Vy(e, t, o) {
  if (!Ye(o)) return;
  const { fx: s } = e,
    a = Ia(e) === 'low',
    n = dc(Wy(o)),
    i = zx(o);
  ((i.phAt = e.fx.time),
    Cx(o),
    o.model.play('hit', 0.45),
    e.after(0.45, () => {
      Ye(o) && o.model.play('castUp', 0.8);
    }),
    So(e, o.pos, 30, () => {
      var u, h, x, m, v, y;
      ((h = (u = e.audio).clank) == null || h.call(u, 1),
        (m = (x = e.audio).strongHit) == null || m.call(x, 0.8),
        (y = (v = e.audio).whoosh) == null || y.call(v, 0.6));
    }),
    e.after(0.4, () => {
      Ye(o) &&
        So(e, o.pos, 32, () => {
          var u, h;
          return (h = (u = e.audio).kingWake) == null ? void 0 : h.call(u);
        });
    }),
    Eu(e, o.pos, 18, 0.5, 0.15));
  const l = o.pos.x,
    r = o.pos.z,
    c = Ba(o, 'chest', new W(), 2.2).y,
    d = Ba(o, 'head', new W(), 3.2).y;
  s.burst(_o(l, 0, r), {
    n: a ? 10 : 24,
    speed: 9,
    up: 5,
    life: 0.6,
    size: 0.24,
    y: c,
    c0: $u,
    c1: se,
    grav: 12,
  });
  const p = a ? 7 : 14,
    f = [];
  for (let u = 0; u <= p; u++) {
    const h = u === p,
      x = C0(0, En),
      m = h ? 3 : C0(4, 8);
    f.push({
      x: l + Math.cos(x) * 0.5,
      y: h ? d : c + C0(-0.6, 0.6),
      z: r + Math.sin(x) * 0.5,
      vx: Math.cos(x) * m,
      vy: h ? 9 : C0(3, 7),
      vz: Math.sin(x) * m,
      turn: C0(0, En),
      spin: C0(-12, 12),
      size: h ? 1.1 : C0(0.6, 1),
      mask: h,
      rest: !1,
    });
  }
  Vl(e, o, 2.2, (u, h, x) => {
    const m = (1 - ve(1.5, 2.2, u)) * h;
    for (const v of f)
      (v.rest
        ? ((v.x += v.vx * x), (v.z += v.vz * x), (v.vx *= Math.exp(-5 * x)), (v.vz *= Math.exp(-5 * x)))
        : ((v.vy -= 22 * x),
          (v.x += v.vx * x),
          (v.y += v.vy * x),
          (v.z += v.vz * x),
          (v.turn += v.spin * x),
          v.y < 0.25 &&
            v.vy < 0 &&
            ((v.y = 0.25),
            (v.vy *= -0.3),
            (v.vx *= 0.55),
            (v.vz *= 0.55),
            (v.spin *= 0.5),
            Math.abs(v.vy) < 1 && ((v.vy = 0), (v.rest = !0)))),
        Vn(4, v.x, v.y, v.z, 0, 1, 0, v.size, v.size, se, m, v.turn, 0, v.mask ? 1 : 0));
    return (
      u < 0.5 && Io(4, l, r, 1, 0, 1 + u * 22, 0.16, 0, 0, n, 1, u, (1 - u / 0.5) * h, 0),
      u > 0.35 &&
        u < 1.1 &&
        Io(4, l, r, 1, 0, 1 + (u - 0.35) * 12, 0.22, 0, 0, Ea, 1, u, (1 - (u - 0.35) / 0.75) * h, 0),
      Ye(o) &&
        u > 0.35 &&
        u < 1.3 &&
        (Ba(o, 'chest', Ns, 2.2),
        dl(Ns.x, Ns.y, Ns.z, 3.6 * ve(0.35, 0.6, u) + 1, Ea, (1 - ve(0.8, 1.3, u)) * 0.5 * h, 0.2)),
      !0
    );
  });
}
function Yy(e, t) {
  Ye(t) &&
    e.after(0.08, () => {
      if (!Ye(t) || e.fx.time - zx(t).phAt < 1.5) return;
      const { fx: o } = e,
        s = Ia(e) === 'low',
        a = t.pos.x,
        n = t.pos.z;
      (t.model.play('castUp', 0.8),
        So(e, t.pos, 30, () => {
          var i, l;
          return (l = (i = e.audio).kingWake) == null ? void 0 : l.call(i);
        }),
        o.burst(_o(a, 0, n), {
          n: s ? 8 : 18,
          speed: 7,
          up: 4,
          life: 0.6,
          size: 0.22,
          y: 1.6,
          c0: Ea,
          c1: se,
          grav: 6,
        }),
        Vl(
          e,
          t,
          1,
          (i, l) => (
            Io(4, a, n, 1, 0, 1 + i * 12, 0.22, 0, 0, Ea, 1, i, (1 - i) * l, 0),
            Ye(t) &&
              (Ba(t, 'chest', Ns, 2.2),
              dl(Ns.x, Ns.y, Ns.z, 3 * ve(0, 0.3, i) + 1, Ea, (1 - ve(0.5, 1, i)) * 0.45 * l, 0.2)),
            !0
          ),
        ));
    });
}
let qr = 0;
function Qy(e, t, o) {
  if ((!t.armorOff && t.hp < t.maxHp * 0.5 && Cx(t), !Ye(t) || !e.near(t.pos, 26))) return;
  const s = e.fx,
    a = s.budget < 0.5,
    n = (t.flags & fe.ENRAGED) !== 0;
  ((qr += o * (t.armorOff ? (n ? 5 : 3) : 1.2) * (a ? 0.5 : 1)),
    !(qr < 1) &&
      ((qr = Math.min(qr - 1, 2)),
      t.armorOff
        ? (Ba(t, 'chest', Us, 2.2),
          s.sparks.emit(
            Us.x + C0(-0.6, 0.6),
            Us.y + C0(-0.8, 0.6),
            Us.z + C0(-0.6, 0.6),
            C0(-0.3, 0.3),
            C0(0.6, 1.3),
            C0(-0.3, 0.3),
            C0(0.6, 1),
            C0(0.14, 0.22),
            0.02,
            Ea,
            Ks(Ea, 0.25),
            0.8,
            0.4,
            -0.4,
          ))
        : (Ba(t, 'weaponTip', Us, 3.4, 0.8),
          s.sparks.emit(
            Us.x,
            Us.y - 0.9,
            Us.z,
            0,
            -0.5,
            0,
            C0(0.5, 0.8),
            C0(0.1, 0.14),
            0.02,
            se,
            Ks(se, 0.3),
            1,
            0.2,
            9,
            1,
          ))));
}
function Zy(e) {
  (Mx(e),
    e.fx.addKeeper((t) => {
      ($t.g.setWarm(t), $t.a.setWarm(t));
    }));
}
const Xy = Object.freeze(
    Object.defineProperty(
      { __proto__: null, enrage: Yy, kcells: Gy, kdrop: Ky, ksweep: jy, phase: Vy, tick: Qy, warm: Zy },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Jy = Math.PI,
  ul = Jy * 2,
  Bu = { value: 0 },
  Du = { value: 0 },
  Ph = F0.map((e) => B0[e].rgb),
  xi = (e) => Ph[e] || Ph[1],
  ns = [2.4, 2.45, 2.5],
  tb = [2.5, 1.85, 0.75],
  eb = [1.9, 2.05, 2.35],
  Vc = [0.55, 1.6, 1.25],
  _h = new W(),
  gt = new W(),
  Pr = { x: 0, y: 0, z: 0 },
  ot = (e, t) => e + Math.random() * (t - e),
  Ax = (e) => (e < 0 ? 0 : e > 1 ? 1 : e),
  wt = (e, t, o) => {
    const s = Ax((o - e) / (t - e));
    return s * s * (3 - 2 * s);
  },
  an = (e) => {
    var t;
    return ((t = e.quality) == null ? void 0 : t.tier) || 'high';
  },
  Bn = (e, t, o) => ((Pr.x = e), (Pr.y = t), (Pr.z = o), Pr),
  Yc = (e) => `vec3(${e.map((t) => t.toFixed(3)).join(', ')})`,
  Rx = `
const vec3 INK = vec3(0.012, 0.01, 0.025);
const vec3 WHITE = ${Yc(ns)};
const vec3 GOLD = ${Yc(tb)};
const vec3 STEEL = ${Yc(eb)};
float band(float x, float w){ float f = fwidth(x) + 1e-3; return 1.0 - smoothstep(w, w + f * 1.5, abs(x)); }
`,
  Lx = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0, blending: Do, side: bt };
function ob() {
  return new U0({
    ...Lx,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uTime: Bu, uLite: Du },
    vertexShader: `
attribute vec4 aA, aB, aC, aD; varying vec2 vL; varying vec4 vB, vC, vD;
void main(){
float mode = aC.w; vec2 dir = aA.zw, nrm = vec2(-dir.y, dir.x);
vec2 lo, hi;
if (mode < 0.5) {
float hw = aB.y * 0.5 + 0.3, ext = aB.w > 0.0 ? aB.x * min(sin(aB.w), 1.0) + 0.3 : 0.0;
lo = vec2(-hw - (aB.z > 0.0 ? ext : 0.0), -0.6); hi = vec2(hw + (aB.z > 0.0 ? 0.0 : ext), aB.x + 0.4);
} else if (mode > 3.5 && mode < 4.5) { lo = vec2(-0.4, 0.0); hi = vec2(0.4, aB.x + 0.2); }
else {
float R = mode < 1.5 ? aB.x + 0.4 : mode < 2.5 ? aB.x + 1.0 : mode < 3.5 ? aB.x + aB.y + 0.4 : mode < 5.5 ? aB.x + 0.4 : aB.x + 0.8;
lo = vec2(-R); hi = vec2(R);
}
vec2 l = mix(lo, hi, position.xy);
vec2 p = aA.xy + dir * l.y + nrm * l.x;
vL = l; vB = aB; vC = aC; vD = aD;
gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.07, p.y, 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vL; varying vec4 vB, vC, vD;
${xt}
${Rx}

vec2 edge(float e){ return vec2(band(e + 0.09, 0.055), band(e - 0.02, 0.05)); }
void main(){
vec3 C = vC.rgb; float mode = vC.w, u = vD.x, since = vD.y, alpha = vD.z, seed = vD.w;
float pulse = 0.8 + 0.2 * sin(uTime * (9.0 + 20.0 * u));
float last = smoothstep(0.75, 1.0, u);
vec3 glow = vec3(0.0); float dark = 0.0;
if (mode < 0.5) {

float len = vB.x, hw = vB.y * 0.5, sg = vB.z, s = vL.x, as = abs(s), a = vL.y;
float fs = fwidth(s) + 1e-3, fa = fwidth(a) + 1e-3;
float inS = 1.0 - smoothstep(hw - fs, hw + fs, as);
float inA = smoothstep(-fa, fa, a) * (1.0 - smoothstep(len - fa, len + fa, a));
float inside = inS * inA;
vec2 eS = edge(as - hw), eA = edge(a - len);
float rimC = max(eS.x * inA, eA.x * inS), rimD = max(eS.y * step(0.0, a) * step(a, len + 0.1), eA.y * step(as, hw + 0.1));
float dash = step(0.4, fract(a / 0.8 - seed));
float mid = band(s, 0.045) * inA;
if (since < 0.0) {
float front = u * (len + 1.0);
float filled = inside * (1.0 - smoothstep(front - 0.8, front, a));
float sewn = mid * (1.0 - smoothstep(front - 0.5, front, a)) * dash;
glow = C * (rimC * (0.55 + 0.5 * u) * pulse + filled * (0.04 + 0.06 * u + 0.1 * last)) + GOLD * sewn * (0.45 + 0.4 * u);
dark = inside * (0.2 + 0.18 * u) + rimD * 0.55 + rimC * 0.2;
} else {
float core = exp(-s * s * 5.0);
glow = (C * (0.16 + 0.22 * core) + WHITE * mid * 0.55) * inside + C * rimC * 0.7;
dark = inside * 0.28 + rimD * 0.45;

float d = length(vL), behind = atan(-sg * s, a);
if (vB.w > 0.0 && behind > 0.0) {
float wake = exp(-behind / vB.w * 3.0) * (1.0 - smoothstep(len - 0.2, len + 0.1, d)) * smoothstep(0.6, 1.5, d) * (1.0 - inS);
float lines = 0.6 + 0.4 * sin(d * 5.0 + seed);
glow += C * wake * 0.11 * lines; dark += wake * 0.08;
}
}
} else if (mode < 1.5) {

float r = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float inside = 1.0 - smoothstep(r - fd, r + fd, d);
vec2 e = edge(d - r);
vec2 q = vec2(vL.x + vL.y, vL.x - vL.y) * 0.7071;
float xl = r * 0.42 * (0.4 + 0.6 * u);
float xs = max(band(q.x, 0.05) * step(abs(q.y), xl), band(q.y, 0.05) * step(abs(q.x), xl));
if (since < 0.0) {
float close = band(d - r * (1.0 - 0.82 * u), 0.05) * step(0.03, u);
glow = C * (e.x * (0.6 + 0.5 * u) * pulse + close * (0.35 + 0.45 * u) + inside * (0.03 + 0.06 * u + 0.12 * last)) + GOLD * xs * (0.35 + 0.55 * u);
dark = inside * (0.2 + 0.3 * u) + e.y * 0.6 + e.x * 0.2 + xs * 0.15;
} else {
float k = exp(-since * 9.0);
float sw = band(d - min(r, since * 14.0), 0.12) * step(since, 0.15);

float hole = 1.0 - smoothstep(0.1, 0.16, d);
float ang = atan(vL.y, vL.x), splits = band(sin(ang * 2.0 + seed), 0.06) * (1.0 - smoothstep(0.2, r * 0.6, d)) * step(0.12, d);
float h = exp(-since * 2.5);
glow = (C * 0.38 * k + WHITE * 0.4 * k * (1.0 - smoothstep(0.0, 0.45 * r, d))) * inside + WHITE * sw * 0.45 + C * splits * 0.4 * h;
dark = inside * 0.35 * exp(-since * 2.0) + e.y * 0.4 * exp(-since * 4.0) + hole * 0.6 * h + splits * 0.3 * h;
}
} else if (mode < 2.5) {

float R = vB.x, span = vB.y, sg = vB.z, d = length(vL);
float ang = atan(vL.x, vL.y) * sg;
float x = ang * R, y = d - R;
float inArc = smoothstep(-0.05, 0.25, ang) * (1.0 - smoothstep(span - 0.3, span, ang));
float inB = 1.0 - smoothstep(0.42, 0.5, abs(y));
float ch = band(fract((x + abs(y) * 0.9) / 1.3 - uTime * 2.4) - 0.5, 0.12);
float m = ch * inB * inArc;
glow = C * m * (0.5 + 0.4 * u) + WHITE * m * 0.18;
dark = m * 0.3;
} else if (mode < 3.5) {

float R = vB.x, d = length(vL), fd = fwidth(d) + 1e-3;
float line = band(d - R, vB.y), ln2 = band(d - R - vB.y - 0.04, 0.04);
float ang = atan(vL.y, vL.x);
float dash = vB.z > 0.5 ? step(0.42, fract(ang / 6.2831853 * vB.z - uTime * 0.2)) : 1.0;
float inside = 1.0 - smoothstep(R - fd, R + fd, d);
glow = C * (line * dash * (0.5 + 0.3 * u) + inside * vB.w * 0.05) + WHITE * line * dash * 0.12;
dark = line * dash * 0.2 + ln2 * dash * 0.35 + inside * vB.w * 0.18;
} else if (mode < 4.5) {

float len = vB.x, sewn = vB.y, a = vL.y, s = vL.x;
float inA = smoothstep(0.5, 0.9, a) * (1.0 - smoothstep(len - 0.2, len + 0.1, a));
float line = band(s, 0.04) * inA, halo = exp(-s * s * 40.0) * inA;
float dash = step(0.45, fract(a / 0.7 - seed));
float done = 1.0 - smoothstep(sewn - 0.2, sewn, a);
glow = GOLD * line * mix(dash * (0.3 + 0.35 * u), 0.9, done) + C * halo * (0.06 + 0.1 * done);
dark = line * 0.35;
} else if (mode < 5.5) {

float h = vB.x; vec2 q = abs(vL); float m = max(q.x, q.y), fm = fwidth(m) + 1e-3;
float inside = 1.0 - smoothstep(h - fm, h + fm, m);
vec2 e = edge(m - h);
float inlay = band(m - h + 0.4, 0.05) + band(m - h * 0.64, 0.03) * 0.5;
float sp = 2.0 * h / 5.0;
vec2 g = vL / sp + 2.5, cell = floor(g), fc = fract(g) - 0.5;
float inG = step(0.0, cell.x) * step(cell.x, 4.0) * step(0.0, cell.y) * step(cell.y, 4.0);
float hole = (1.0 - smoothstep(0.07, 0.13, length(fc))) * inG;
float ringH = band(length(fc) - 0.17, 0.025) * inG;
float show = step(hash21(cell + seed), u * 1.3 - 0.15);
if (since < 0.0) {
glow = C * (e.x * (0.55 + 0.5 * u) * pulse + inlay * (0.3 + 0.5 * u) + inside * (0.02 + 0.035 * u + 0.05 * last) + (hole + ringH * 0.5) * show * (0.3 + 0.5 * u))
+ WHITE * hole * show * last * 0.35;
dark = inside * (0.16 + 0.24 * u) + e.y * 0.6 + e.x * 0.2 + hole * show * 0.25;
} else {
float k = exp(-since * 6.0);
glow = (C * (0.32 * k + 0.04 * exp(-since * 1.5)) + WHITE * hole * k * 0.8) * inside + C * (inlay + e.x) * 0.4 * exp(-since * 3.0);
dark = inside * 0.28 * exp(-since * 1.6) + hole * 0.5 * exp(-since * 2.0) + e.y * 0.4 * exp(-since * 3.0);
}
} else {

float R = vB.x, d = length(vL);
float ang = atan(vL.x, vL.y), a01 = fract(ang / 6.2831853 + 1.0);
float reveal = smoothstep(a01 - 0.02, a01 + 0.02, u * 1.04);
float st = band(fract(a01 * floor(R * 7.0)) - 0.5, 0.18) * band(d - R, 0.32);
float rims = band(d - R - 0.45, 0.03) + band(d - R + 0.45, 0.03);
float m = (st + rims) * reveal;
glow = C * m * 0.7 + GOLD * st * reveal * 0.35;
dark = m * 0.3;
}
gl_FragColor = vec4(INK * dark + glow, dark) * alpha;
}`,
  });
}
function sb() {
  return new U0({
    ...Lx,
    uniforms: { uTime: Bu, uLite: Du },
    vertexShader: `
attribute vec4 aP, aD, aC, aE; varying vec2 vUv; varying vec4 vC, vE;
void main(){
vec3 P = aP.xyz, axis = aD.xyz, side;
float len = aP.w, wid = aD.w, kind = aC.w;
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
if (kind > 0.5 && kind < 1.5) { axis = camU; side = camR; P -= camU * len * 0.5; wid = len; }
else { side = cross(axis, normalize(cameraPosition - P)); side = length(side) > 1e-4 ? normalize(side) : camR; }
vUv = position.xy; vC = aC; vE = aE;
gl_Position = projectionMatrix * viewMatrix * vec4(P + axis * len * position.y + side * wid * (position.x - 0.5), 1.0);
}`,
    fragmentShader: `
uniform float uTime, uLite; varying vec2 vUv; varying vec4 vC, vE;
${Rx}
void main(){
vec3 C = vC.rgb; float kind = vC.w, alpha = vE.x, u = vE.y, seed = vE.z, ex = vE.w;
vec3 col = vec3(0.0); float a = 0.0;
if (kind < 0.5) {

float x = vUv.x * 2.0 - 1.0, v = vUv.y, fx = fwidth(x) + 1e-3;
float hw = 0.42 * (1.0 - smoothstep(0.62, 1.0, v)) * (0.75 + 0.25 * smoothstep(0.0, 0.06, v)) + 0.03;
float shaft = 1.0 - smoothstep(hw - fx, hw + fx, abs(x));
float slot = (1.0 - smoothstep(0.12, 0.12 + fx, abs(x))) * step(0.035, v) * step(v, 0.13);
shaft *= 1.0 - slot;
float spec = exp(-pow((x + hw * 0.35) / max(hw, 0.05), 2.0) * 6.0) * shaft;
float halo = (1.0 - shaft) * exp(-max(abs(x) - hw, 0.0) * 7.0) * step(0.02, v);
float g = fract(uTime * 1.3 + seed);
float glint = exp(-pow((v - g) * 7.0, 2.0)) * shaft * ex;
float rim = shaft * smoothstep(hw * 0.55, hw, abs(x));
col = STEEL * (shaft * 0.32 + spec * 0.55) + C * (halo * 0.3 + shaft * 0.08) + WHITE * glint * 0.8;
a = shaft * (0.95 - 0.5 * rim);
} else if (kind < 1.5) {
float d = length(vUv - 0.5) * 2.0;
col = C * pow(max(1.0 - d, 0.0), 2.2) + WHITE * pow(max(1.0 - d * 1.8, 0.0), 3.0) * ex;
} else {

float x = vUv.x * 2.0 - 1.0, v = vUv.y;
float core = exp(-x * x * 60.0), soft = exp(-x * x * 7.0);
float run = 0.75 + 0.25 * sin(v * 40.0 - uTime * 30.0 + seed) * ex;
col = (GOLD * core * 0.9 * run + mix(GOLD, C, 0.5) * soft * 0.1) * (0.6 + 0.4 * u);
a = core * 0.55;
}
gl_FragColor = vec4(INK * a + col, a) * alpha;
}`,
  });
}
function ab() {
  const e = new Je();
  return (
    e.setAttribute('position', new P0([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3)),
    e.setIndex([0, 1, 3, 0, 3, 2]),
    (e.instanceCount = 0),
    (e.boundingSphere = new Qt(new W(), 1e5)),
    e
  );
}
class Ih {
  constructor(t, o, s, a = ['aA', 'aB', 'aC', 'aD']) {
    ((this.cap = o), (this.n = 0), (this.warm = !1), (this.geo = ab()), (this.attrs = {}));
    for (const n of a) {
      const i = new Pe(new Float32Array(o * 4), 4).setUsage(_0);
      (this.geo.setAttribute(n, i), (this.attrs[n] = i));
    }
    ((this.keys = a),
      (this.mesh = new Yt(this.geo, t)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = s),
      (this.mesh.visible = !1));
  }
  attach(t) {
    this.mesh.parent !== t && t.add(this.mesh);
  }
  begin() {
    this.n = 0;
  }
  push() {
    return this.n < this.cap ? this.n++ : -1;
  }
  put(t, o, s, a, n, i) {
    const l = this.attrs[o].array,
      r = t * 4;
    ((l[r] = s), (l[r + 1] = a), (l[r + 2] = n), (l[r + 3] = i));
  }
  end() {
    const t = this.n;
    if (((this.geo.instanceCount = t), (this.mesh.visible = t > 0 || this.warm), t))
      for (const o of this.keys) {
        const s = this.attrs[o];
        (s.clearUpdateRanges(), s.addUpdateRange(0, t * 4), (s.needsUpdate = !0));
      }
  }
  setWarm(t) {
    ((this.warm = t), this.end());
  }
}
const Tt = { g: null, a: null, jobs: [], driver: null };
function Sx(e) {
  (Tt.g || ((Tt.g = new Ih(ob(), 64, 5)), (Tt.a = new Ih(sb(), 200, 12, ['aP', 'aD', 'aC', 'aE']))),
    Tt.g.attach(e.scene),
    Tt.a.attach(e.scene));
}
function nb(e, t) {
  (Sx(e),
    Tt.jobs.push(t),
    (!Tt.driver || !e.fx.effects.includes(Tt.driver)) && (Tt.driver = e.fx.add({ update: (o) => ib(e, o) })));
}
function ib(e, t) {
  ((Bu.value = e.fx.time), (Du.value = an(e) === 'low' ? 1 : 0), Tt.g.begin(), Tt.a.begin());
  for (let o = Tt.jobs.length - 1; o >= 0; o--) {
    let s = !1;
    try {
      s = Tt.jobs[o](t);
    } catch (a) {
      console.error('[kingfx] needleMaid', a);
    }
    s || Tt.jobs.splice(o, 1);
  }
  return (Tt.g.end(), Tt.a.end(), Tt.jobs.length ? !0 : ((Tt.driver = null), !1));
}
function mi(e, t, o, s) {
  let a = 0,
    n = -1;
  nb(e, (i) => {
    ((a += i), n < 0 && (!t || t.dead || e.over) && (n = a));
    const l = n < 0 ? 1 : 1 - (a - n) / 0.25;
    return l <= 0 || a > o ? !1 : s(a, l, i, n >= 0) !== !1;
  });
}
function Jo(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (f <= 0.003) return;
  const h = Tt.g,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aA', t, o, s, a),
    h.put(x, 'aB', n, i, l, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aD', d, p, f, u));
}
function Uu(e, t, o, s, a, n, i, l, r, c, d, p, f, u) {
  if (d <= 0.003 || l <= 0.001) return;
  const h = Tt.a,
    x = h.push();
  x < 0 ||
    (h.put(x, 'aP', t, o, s, l),
    h.put(x, 'aD', a, n, i, r),
    h.put(x, 'aC', c[0], c[1], c[2], e),
    h.put(x, 'aE', d, p, f, u));
}
const ku = (e, t, o, s, a, n, i = 0) => Uu(1, e, t, o, 0, 1, 0, s, s, a, n, 0, 0, i);
function lb(e, t, o, s, a, n, i, l, r, c, d, p, f) {
  const u = a - t,
    h = n - o,
    x = i - s,
    m = Math.hypot(u, h, x);
  m < 0.001 || Uu(e, t, o, s, u / m, h / m, x / m, m, l, r, c, d, p, f);
}
const Vs = 2.2,
  rb = 0.5;
function Yl(e, t, o, s, a, n, i, l, r, c = 0, d = Vs) {
  const p = Math.hypot(s, a, n) || 1;
  ((s /= p),
    (a /= p),
    (n /= p),
    Uu(0, e - s * d, t - a * d, o - n * d, s, a, n, d, rb * ((d / Vs) * 0.4 + 0.6), i, l, 0, r, c));
}
const Sf = (e, t, o, s, a, n, i, l, r, c = 1, d = 0.32) => lb(2, e, t, o, s, a, n, d, i, l, c, r, 1),
  nn = (e) => !!e && !e.dead;
function Ql(e, t, o, s, a = 0) {
  var n, i;
  if (!e) return null;
  o.set(0, -99, 0);
  try {
    (i = (n = e.model) == null ? void 0 : n.getAnchor) == null || i.call(n, t, o);
  } catch {
    o.set(0, -99, 0);
  }
  if (!(o.y > 0.2) || Math.hypot(o.x - e.pos.x, o.z - e.pos.z) > 6) {
    const l = e.grown || 1,
      r = e.rotY || 0;
    o.set(e.pos.x + Math.sin(r) * a * l, s * l, e.pos.z + Math.cos(r) * a * l);
  }
  return o;
}
function $o(e, t, o, s) {
  e.near(t, o) ? s() : e.near(t, o * 2.2) && e.audio.withVolume && e.audio.withVolume(0.4, s);
}
const c1 = (e, t, o, s, a, n, i, l, r, c, d, p = 1, f = 1, u = 0, h = 0) =>
    e.sparks.emit(t, o, s, a, n, i, l, r, 0.02, c, d, p, f, u, h),
  cb = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Ou = (e) => Math.max(0, F0.indexOf(e.el));
function qu(e, t, o, s, a = 0) {
  e.near(t, o) ? e.fx.addShake(s) : a && e.near(t, o * 2) && e.fx.addShake(a);
}
const Na = (e, t, o) => {
    var s, a;
    nn(e) && ((a = (s = e.model) == null ? void 0 : s.play) == null || a.call(s, t, o));
  },
  Nh = new Map(),
  $x = (e) => {
    let t = Nh.get(e.id);
    return (t || ((t = { bondAt: -9 }), Nh.set(e.id, t)), t);
  };
function fb(e, t, o) {
  const { fx: s } = e,
    a = xi(t.el),
    n = t.t,
    i = t.n || 1,
    l = t.dur,
    r = t.len,
    c = t.turn >= 0 ? 1 : -1,
    d = an(e) === 'low',
    p = { x: t.x, y: 0, z: t.z },
    f = Array.from({ length: i }, () => Math.random() * 20),
    u = Array.from({ length: i }, () => new W());
  (Na(o, 'cast', n),
    $o(e, p, 24, () => {
      var v, y, B, L;
      ((y = (v = e.audio).swordRing) == null || y.call(v, 0.35),
        (L = (B = e.audio).whoosh) == null || L.call(B, 0.5));
    }));
  let h = !1,
    x = 0,
    m = 0;
  mi(e, o, n + l + 0.6, (v, y, B, L) => {
    const b = v - n,
      A = Math.min(1, v / n),
      w = Ax(b / l),
      C = t.turn * w,
      M = Math.min(1, v / 0.1) * (1 - wt(l, l + 0.35, b)) * y;
    (Jo(3, t.x, t.z, 1, 0, r, 0.045, 64, 0, a, A, -1, M * (b < 0 ? 0.6 : 0.4), 0),
      !h &&
        b >= 0 &&
        !L &&
        ((h = !0),
        Na(o, 'spin', l + 0.1),
        $o(e, p, 24, () => {
          var $, U, z, T;
          ((U = ($ = e.audio).whoosh) == null || U.call($, 1),
            (T = (z = e.audio).slash) == null || T.call(z, 0.5));
        })));
    const R = b < 0 ? 0 : 0.55 * Math.min(1, b / 0.15);
    for (let $ = 0; $ < i; $++) {
      const U = t.a0 + C + ($ / i) * ul,
        z = Math.cos(U),
        T = Math.sin(U);
      (Jo(0, t.x, t.z, z, T, r, t.w, c, R, a, A, b, M, f[$]),
        b < 0 && Jo(2, t.x, t.z, z, T, r * 0.7, 1.05, c, 0, a, A, -1, M * wt(0.05, 0.3, v), f[$]));
      const D = nn(o) ? Ql(o, $ % 2 ? 'needleL' : 'needleR', _h, 1.5, 0.3) : _h.set(t.x, 1.5, t.z),
        P = b < 0 ? wt(0, n * 0.65, v) : 1,
        E = 0.8 + (r - 0.8) * P,
        k = 0.75 + (b < 0 ? 0.08 * Math.sin(v * 23 + $ * 2) : 0),
        S = t.x + z * E,
        q = t.z + T * E;
      u[$].set(S, k, q);
      const F = b < 0 ? 0 : -c * 0.06 * (1 - w * 0.5),
        O = E * 0.5,
        _ = t.x + Math.cos(U + F) * O,
        N = t.z + Math.sin(U + F) * O,
        I = M * (b < 0 ? wt(0, 0.12, v) : 1);
      (Sf(D.x, D.y, D.z, _, (D.y + k) * 0.5, N, a, I, f[$], 0.6 + 0.4 * A),
        Sf(_, (D.y + k) * 0.5, N, S, k, q, a, I, f[$] + 3, 0.6 + 0.4 * A),
        Yl(S + z * 0.4, k - 0.05, q + T * 0.4, z, -0.03, T, a, I, f[$], b < 0 ? 0.4 : 1),
        b >= 0 && b < l && ku(S, k, q, 1.1, a, 0.45 * y, 0.5));
    }
    if (L) return !0;
    if (b >= 0 && b < l)
      for (
        (m += B * 5) >= 1 &&
          ((m = 0),
          $o(e, p, 18, () => {
            var $, U;
            return (U = ($ = e.audio).whoosh) == null ? void 0 : U.call($, 0.45);
          })),
          x += B * (d ? 14 : 36);
        x >= 1;
      ) {
        x -= 1;
        const $ = (Math.random() * i) | 0,
          U = u[$],
          z = t.a0 + C + ($ / i) * ul,
          T = ot(0.35, 1),
          D = t.x + Math.cos(z) * r * T,
          P = t.z + Math.sin(z) * r * T,
          E = -Math.sin(z) * c,
          k = Math.cos(z) * c;
        c1(
          s,
          D,
          U.y * T,
          P,
          -E * ot(1, 3),
          ot(0.4, 1.4),
          -k * ot(1, 3),
          ot(0.2, 0.4),
          ot(0.08, 0.14),
          ns,
          a,
          1,
          1.5,
          4,
          1,
        );
      }
    else if (b < 0 && v > n * 0.4)
      for (x += B * (d ? 6 : 14); x >= 1;) {
        x -= 1;
        const $ = u[(Math.random() * i) | 0];
        c1(s, $.x, $.y, $.z, ot(-0.5, 0.5), ot(0.5, 1.2), ot(-0.5, 0.5), 0.3, 0.1, ns, a, 1, 1);
      }
    return !0;
  });
}
const _r = 0.17;
function db(e, t, o) {
  const { fx: s } = e,
    a = xi(t.el),
    n = t.t,
    i = t.r,
    l = an(e) === 'low',
    r = [];
  let c = null,
    d = -1;
  for (const [m, v, y] of t.pts)
    ((!c || y <= d) && ((c = { pts: [], dx: 0, dz: 0, len: 0, seed: Math.random() * 20, out: 0 }), r.push(c)),
      c.pts.push({ x: m, z: v, d: y, hit: !1, seed: Math.random() * 20, tilt: ot(-0.06, 0.06) }),
      (d = y));
  let p = 0;
  for (const m of r) {
    const v = m.pts[m.pts.length - 1],
      y = Math.hypot(v.x - t.x, v.z - t.z) || 1;
    ((m.dx = (v.x - t.x) / y),
      (m.dz = (v.z - t.z) / y),
      (m.len = y),
      (m.end = v.d + n),
      (p = Math.max(p, m.end)));
  }
  const f = new W(t.x, 1.4, t.z);
  (Na(o, 'cast', Math.max(0.3, n - 0.15)),
    e.after(Math.max(0, n - 0.18), () => Na(o, 'attack', 0.4)),
    $o(e, Bn(t.x, 0, t.z), 24, () => {
      var m, v;
      (v = (m = e.audio).swordRing) == null || v.call(m, 0.3);
    }));
  const u = 0.3,
    h = 0.3;
  let x = 0;
  mi(e, o, p + u + h + 0.1, (m, v, y, B) => {
    nn(o) && Ql(o, 'needleR', f, 1.4, 0.3);
    for (const L of r) {
      const b = wt(L.end + u, L.end + u + h, m);
      let A = 0;
      for (const $ of L.pts) m >= $.d + n && (A = Math.hypot($.x - t.x, $.z - t.z));
      const w = Math.min(1, m / 0.1) * (1 - b) * v;
      Jo(4, t.x, t.z, L.dx, L.dz, L.len, A, 0, 0, a, Math.min(1, m / n), -1, w, L.seed);
      let C = f.x,
        M = f.y,
        R = f.z;
      for (const $ of L.pts) {
        const U = $.d + n,
          z = m - U,
          T = Math.min(1, m / U),
          D = Math.min(1, m / 0.1) * (1 - wt(0.2, 0.55, z)) * v;
        Jo(1, $.x, $.z, L.dx, L.dz, i, 0, 0, 0, a, T, z, D, $.seed);
        const P = m - (U - _r);
        if (P < 0) continue;
        let E = $.x,
          k = 0,
          S = $.z,
          q = L.dx * 0.35 + $.tilt * L.dz,
          F = L.dz * 0.35 - $.tilt * L.dx,
          O = -1;
        const _ = v * (1 - b);
        if (P < _r) {
          const j = P / _r,
            G = 1 - j;
          ((E -= L.dx * 1.6 * G),
            (S -= L.dz * 1.6 * G),
            (k = -0.45 + 6 * G * G),
            (q = L.dx * 0.5),
            (F = L.dz * 0.5));
        } else k = -0.45 + b * 2.6;
        const N = Math.hypot(q, O, F),
          I = E - (q / N) * Vs,
          g = k - (O / N) * Vs,
          H = S - (F / N) * Vs;
        if (
          (Yl(E, k, S, q, O, F, a, _, $.seed, 1),
          Sf(C, M, R, I, g, H, a, _ * (0.75 + 0.25 * (1 - b)), $.seed, P < _r ? 0.7 : 1),
          (C = I),
          (M = g),
          (R = H),
          z >= 0 && !$.hit)
        ) {
          if ((($.hit = !0), B)) continue;
          const j = Bn($.x, 0, $.z);
          (s.burst(j, {
            n: l ? 4 : 9,
            speed: 5,
            up: 3,
            life: 0.35,
            size: 0.16,
            y: 0.25,
            c0: ns,
            c1: a,
            grav: 8,
          }),
            e.near(j, i + 1.2) ? s.addShake(0.22) : e.near(j, 9) && s.addShake(0.05),
            x++ % 2 === 0 &&
              $o(e, j, 18, () => {
                var G, V;
                return (V = (G = e.audio).stab) == null ? void 0 : V.call(G, 0.55);
              }));
        }
      }
    }
    return !0;
  });
}
function ub(e, t, o) {
  const { fx: s } = e,
    a = xi(t.el),
    n = t.t,
    i = t.half,
    l = an(e),
    r = l === 'low',
    c = (2 * i) / 5,
    d = [];
  for (let x = 0; x < 5; x++)
    for (let m = 0; m < 5; m++)
      (l === 'high' || (x % 2 === 0 && m % 2 === 0)) &&
        d.push([(x - 2) * c, (m - 2) * c, ot(-0.12, 0.12), ot(-0.12, 0.12), ot(0, 0.05), Math.random() * 20]);
  const p = t.cells.map(([x, m]) => ({ x, z: m, seed: Math.random() * 20 }));
  (Na(o, 'castUp', n + 0.2),
    $o(e, Bn(t.x, 0, t.z), 24, () => {
      var x, m, v, y;
      ((m = (x = e.audio).swordRing) == null || m.call(x, 0.4),
        (y = (v = e.audio).shimmer) == null || y.call(v));
    }));
  let f = !1,
    u = 0,
    h = null;
  mi(e, o, n + 1, (x, m, v, y) => {
    const B = x - n,
      L = Math.min(1, x / n);
    B >= 0 && h === null && (h = !!e.floorRun);
    const b = Math.min(1, x / 0.1) * (1 - wt(0.15, 0.6, B)) * (h ? 1 - wt(0, 0.2, B) : 1) * m;
    for (const A of p) {
      Jo(5, A.x, A.z, 1, 0, i, 0, 0, 0, a, L, B, b, A.seed);
      let w;
      if (
        (B < 0
          ? (w = 0.35 * wt(0.5, 1, L) + 0.05 * Math.sin(x * 40 + A.seed) * wt(0.5, 1, L))
          : (w = h ? 0 : 2.3 * wt(0, 0.06, B) * (1 - wt(0.25, 0.5, B))),
        w > 0.02)
      )
        for (const [C, M, R, $, U, z] of d) {
          const T = B < 0 ? w : w * (1 - U * 4 * (1 - wt(0, 0.1, B)));
          Yl(A.x + C + R * T, T, A.z + M + $ * T, R, 1, $, a, m, z, B < 0 ? 0 : 1, 2.4);
        }
    }
    if (y) return !0;
    if (B < 0)
      for (u += v * (r ? 6 : 18) * L; u >= 1;) {
        u -= 1;
        const A = p[(Math.random() * p.length) | 0],
          w = d[(Math.random() * d.length) | 0];
        c1(s, A.x + w[0], 0.15, A.z + w[1], 0, ot(0.6, 1.4), 0, ot(0.25, 0.4), ot(0.08, 0.12), ns, a, 1, 1);
      }
    else if (!f && !h) {
      ((f = !0),
        $o(e, Bn(t.x, 0, t.z), 26, () => {
          var A, w, C, M;
          ((w = (A = e.audio).stab) == null || w.call(A, 0.9),
            (M = (C = e.audio).slash) == null || M.call(C, 0.5));
        }));
      for (const A of p) {
        const w = Bn(A.x, 0, A.z);
        (s.burst(w, {
          n: r ? 6 : 14,
          speed: 4,
          up: 6,
          life: 0.45,
          size: 0.16,
          y: 0.3,
          c0: ns,
          c1: a,
          grav: 10,
          spread: 1,
        }),
          qu(e, w, i + 1, 0.3, 0.08));
      }
    }
    return !0;
  });
}
function hb(e, t, o) {
  if (!nn(o)) return;
  const { fx: s } = e,
    a = xi(Ou(o)),
    n = an(e) === 'low',
    i = o.pos.x,
    l = o.pos.z,
    r = Math.random() * 20,
    c = n ? 8 : 12,
    d = 2.6;
  (Na(o, 'castUp', 1),
    $o(e, o.pos, 28, () => {
      var f, u, h, x;
      ((u = (f = e.audio).swordRing) == null || u.call(f, 0.7),
        (x = (h = e.audio).kingWake) == null || x.call(h));
    }),
    qu(e, o.pos, 16, 0.3));
  let p = !1;
  mi(e, o, 1.5, (f, u, h, x) => {
    const m = wt(0, 0.35, f),
      v = wt(0.55, 0.72, f),
      y = 1 - wt(1, 1.4, f);
    for (let B = 0; B < c; B++) {
      const L = (B / c) * ul + f * 1.8 * (1 - v),
        b = Math.cos(L),
        A = Math.sin(L),
        w = d * (0.3 + 0.7 * m),
        C = 1.2 + 2 * m - 3.6 * v,
        M = 1 - 2 * wt(0.38, 0.55, f),
        R = Math.hypot(0.15, M) || 1,
        $ = (Vs * 0.5) / R;
      Yl(
        i + b * (w + 0.15 * $),
        C + M * $,
        l + A * (w + 0.15 * $),
        b * 0.15,
        M,
        A * 0.15,
        a,
        u * y,
        r + B,
        1,
      );
    }
    return (
      Jo(
        6,
        i,
        l,
        1,
        0,
        d,
        0,
        0,
        0,
        a,
        wt(0.6, 1, f),
        -1,
        Math.min(1, f / 0.6) * (1 - wt(0.9, 1.5, f)) * u,
        r,
      ),
      !p &&
        f > 0.72 &&
        !x &&
        ((p = !0),
        $o(e, o.pos, 22, () => {
          var B, L;
          return (L = (B = e.audio).stab) == null ? void 0 : L.call(B, 0.8);
        }),
        s.burst(Bn(i, 0, l), {
          n: n ? 10 : 22,
          speed: 6,
          up: 3,
          life: 0.45,
          size: 0.18,
          y: 0.2,
          c0: ns,
          c1: a,
          grav: 8,
        })),
      f > 0.72 &&
        f < 1.2 &&
        Jo(3, i, l, 1, 0, d + (f - 0.72) * 16, 0.1, 0, 0, a, 1, -1, (1 - (f - 0.72) / 0.48) * u, 0),
      !0
    );
  });
}
function pb(e, t, o) {
  if (!nn(o)) return;
  const { fx: s } = e;
  $x(o).bondAt = e.fx.time;
  const a = an(e) === 'low',
    n = o.pos.x,
    i = o.pos.z;
  ($o(e, o.pos, 30, () => {
    var l, r, c, d;
    ((r = (l = e.audio).bellRing) == null || r.call(l, 0.3),
      (d = (c = e.audio).chime) == null || d.call(c, 0.4));
  }),
    mi(e, o, 1.6, (l, r, c, d) => {
      if (
        (Ql(o, 'chest', gt, 2, 0.2),
        ku(gt.x, gt.y, gt.z, 0.8 + 1.4 * Math.exp(-l * 3), Vc, (1 - wt(1, 1.6, l)) * r, 0.6),
        l < 0.9 && Jo(3, n, i, 1, 0, 0.8 + l * 9, 0.16, 0, 0, Vc, 1, -1, (1 - l / 0.9) * 0.8 * r, 0),
        !d && l < 1.2 && Math.random() < (a ? 0.35 : 0.8))
      ) {
        const p = ot(0, ul),
          f = ot(1.4, 2.4);
        c1(
          s,
          gt.x + Math.cos(p) * f,
          gt.y + ot(-0.8, 0.8),
          gt.z + Math.sin(p) * f,
          -Math.cos(p) * f * 2.2,
          ot(-0.3, 0.3),
          -Math.sin(p) * f * 2.2,
          0.45,
          ot(0.12, 0.18),
          Vc,
          ns,
          0.8,
          0.3,
        );
      }
      return !0;
    }));
}
function xb(e, t) {
  if (!nn(t)) return;
  const { fx: o } = e,
    s = xi(Ou(t)),
    a = an(e) === 'low',
    n = t.pos.x,
    i = t.pos.z,
    l = Math.random() * 20,
    r = a ? 10 : 16,
    c = e.fx.time - $x(t).bondAt < 0.5 ? 0.35 : 0;
  (Na(t, 'castUp', 0.8),
    $o(e, t.pos, 28, () => {
      var p, f, u, h;
      ((f = (p = e.audio).swordRing) == null || f.call(p, 0.8),
        (h = (u = e.audio).whoosh) == null || h.call(u, 1));
    }));
  let d = !1;
  mi(e, t, c + 1, (p, f, u, h) => {
    const x = p - c;
    if (x < 0) return !0;
    Ql(t, 'chest', gt, 2, 0.2);
    const m = wt(0, 0.18, x),
      v = wt(0.25, 0.6, x),
      y = (1 - wt(0.45, 0.65, x)) * f;
    for (let B = 0; B < r; B++) {
      const L = (B / r) * ul + l,
        b = Math.cos(L),
        A = Math.sin(L),
        w = 0.6 + 1.6 * m + 6 * v;
      Yl(n + b * (w + Vs), gt.y + 0.2 * Math.sin(B * 1.7), i + A * (w + Vs), b, 0, A, s, y, l + B, 1);
    }
    return (
      ku(gt.x, gt.y, gt.z, 1 + 2.5 * m * (1 - v), s, 0.5 * y, 0.6),
      !d &&
        x > 0.25 &&
        !h &&
        ((d = !0),
        qu(e, t.pos, 16, 0.3),
        o.burst(gt, { n: a ? 8 : 18, speed: 9, up: 2, life: 0.4, size: 0.16, y: 0, c0: ns, c1: s, grav: 2 })),
      x > 0.25 &&
        x < 0.8 &&
        Jo(3, n, i, 1, 0, 1.5 + (x - 0.25) * 16, 0.1, 40, 0, s, 1, -1, (1 - (x - 0.25) / 0.55) * f, 0),
      !0
    );
  });
}
let Qc = 0;
function mb(e, t, o) {
  if (!nn(t) || !e.near(t.pos, 26)) return;
  const s = (t.flags & fe.ENRAGED) !== 0,
    a = e.fx;
  if (((Qc += o * (s ? 5 : 2) * (a.budget < 0.5 ? 0.6 : 1)), Qc < 1)) return;
  Qc = 0;
  const n = xi(Ou(t));
  (Ql(t, Math.random() < 0.5 ? 'needleR' : 'needleL', gt, 1.4, 0.3),
    a.sparks.emit(gt.x, gt.y, gt.z, 0, 0.2, 0, 0.3, s ? 0.5 : 0.36, 0.02, ns, n, 0.9, 0, 0),
    s &&
      a.sparks.emit(
        gt.x,
        gt.y,
        gt.z,
        ot(-0.4, 0.4),
        ot(0.3, 0.8),
        ot(-0.4, 0.4),
        ot(0.5, 0.8),
        0.1,
        0.01,
        n,
        cb(n, 0.4),
        1,
        0.4,
        -0.3,
      ));
}
function vb(e) {
  (Sx(e),
    e.fx.addKeeper((t) => {
      (Tt.g.setWarm(t), Tt.a.setWarm(t));
    }));
}
const wb = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        bond: pb,
        enrage: xb,
        kcells: ub,
        kdrop: db,
        ksweep: fb,
        phase: hb,
        tick: mb,
        warm: vb,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  Nb = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        asuraFist: $w,
        bellMonk: Zw,
        ironArms: w6,
        kingDrum: O6,
        kingIncense: oy,
        kingPainter: wy,
        kingSpider: Oy,
        lacquerGeneral: Xy,
        needleMaid: wb,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  );
export { Bb as daimac, Nb as huyenco };

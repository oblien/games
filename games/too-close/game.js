import {
  AudioBusName as e,
  Button as t,
  DeviceClass as n,
  Game as r,
  Hud as i,
  Icon as a,
  InputType as o,
  Joystick as s,
  Lighting as c,
  QualityLevel as l,
  Scene as u,
  Tap as d,
  TouchButtonLayout as f,
  TouchControls as p,
  Views as m,
  createGameRoot as h,
  findAudioMixer as g,
  loadImageTexture as _,
  openInvites as v,
  readControlled as y,
  readGameSeconds as b,
  readInput as x,
  readLocalPlayer as S,
  runAfterLoadingScreen as C,
  sendCommand as w,
  setInput as T,
  useAction as E,
  useActiveQualityLevel as D,
  useCanInvite as O,
  useCapturedCursor as k,
  useCoarsePointer as A,
  useFullscreen as j,
  useLoading as ee,
  useLoadingHold as te,
  usePreferredInput as ne,
  useQualityLevel as M,
  useQualityStore as re,
  useQuery as N,
  useSettings as ie,
  useSpeaking as ae,
  useWorld as oe,
  useWorldRead as se,
} from '@spawnite/engine';
import {
  BackfillRefusal as ce,
  BackfillRequestedEvent as le,
  MatchFoundEvent as ue,
  Phase as de,
  PlayerTrait as fe,
  PlayersReturnedEvent as pe,
  QueueJoinRefusal as me,
  QueueJoinedEvent as he,
  QueueLeaveRefusal as ge,
  QueueLeftEvent as _e,
  Reach as ve,
  Role as ye,
  TicketEndReason as be,
  TicketEndedEvent as xe,
  addBotPlayer as Se,
  addTrait as Ce,
  cancelAllBackfill as we,
  controls as Te,
  cosine as Ee,
  createQuery as et,
  defineCommand as tt,
  defineGame as nt,
  definePlugin as rt,
  defineSystem as it,
  defineTrait as at,
  destroy as ot,
  exponential as st,
  findController as ct,
  integer as lt,
  isQueueServiceConfigured as ut,
  isRoomKind as dt,
  isTicketMatchFound as ft,
  joinQueue as pt,
  kick as mt,
  leaveQueue as ht,
  measureLength as gt,
  readBackfill as _t,
  readCommands as vt,
  readControlled as yt,
  readEach as bt,
  readEvents as xt,
  readGameSeconds as St,
  readInput as Ct,
  readMatch as wt,
  readPlayerId as Tt,
  readPlayers as Et,
  readTickets as en,
  readTrait as tn,
  removeTrait as nn,
  requestBackfill as rn,
  returnPlayers as an,
  setTrait as on,
  sine as sn,
  updateEach as cn,
  writeInput as ln,
} from '@spawnite/engine/core';
import { cameras as un } from '@spawnite/engine/cameras';
import {
  $ as dn,
  A as fn,
  At as pn,
  B as mn,
  C as hn,
  Ct as gn,
  D as _n,
  Dt as vn,
  E as yn,
  Et as bn,
  F as xn,
  Ft as Sn,
  G as Cn,
  H as wn,
  I as Tn,
  J as En,
  K as er,
  L as tr,
  M as nr,
  Mt as rr,
  N as ir,
  Nt as ar,
  O as or,
  Ot as sr,
  P as cr,
  Pt as lr,
  Q as ur,
  R as dr,
  S as fr,
  St as pr,
  T as mr,
  Tt as hr,
  U as gr,
  V as _r,
  W as vr,
  X as yr,
  Y as br,
  Z as xr,
  _ as Sr,
  _t as Cr,
  a as wr,
  at as Tr,
  b as Er,
  bt as ei,
  c as ti,
  ct as ni,
  d as ri,
  dt as ii,
  et as ai,
  f as oi,
  ft as si,
  g as ci,
  gt as li,
  h as ui,
  ht as di,
  i as fi,
  it as pi,
  j as mi,
  jt as hi,
  k as gi,
  kt as _i,
  l as vi,
  lt as yi,
  m as bi,
  mt as xi,
  n as Si,
  nt as Ci,
  o as P,
  ot as wi,
  p as Ti,
  pt as Ei,
  q as ea,
  r as ta,
  rt as na,
  s as ra,
  st as ia,
  t as aa,
  tt as oa,
  u as sa,
  ut as ca,
  v as la,
  vt as ua,
  w as da,
  wt as fa,
  x as pa,
  xt as ma,
  y as ha,
  yt as ga,
  z as _a,
} from './simulation.js';
import { useFrame as va, useThree as ya } from '@react-three/fiber';
import {
  useCallback as ba,
  useEffect as xa,
  useLayoutEffect as Sa,
  useMemo as Ca,
  useRef as wa,
  useState as Ta,
} from 'react';
import { Fragment as Ea, jsx as eo, jsxs as to } from 'react/jsx-runtime';
import {
  BufferAttribute as no,
  BufferGeometry as ro,
  CanvasTexture as io,
  Color as ao,
  Data3DTexture as oo,
  DataArrayTexture as so,
  DataTexture as co,
  Euler as lo,
  Float32BufferAttribute as uo,
  Frustum as fo,
  HalfFloatType as po,
  LinearFilter as mo,
  LinearMipmapLinearFilter as ho,
  Matrix4 as go,
  NearestFilter as _o,
  NoColorSpace as vo,
  Quaternion as yo,
  RGBAFormat as bo,
  RedFormat as xo,
  RepeatWrapping as So,
  Texture as Co,
  UnsignedByteType as wo,
  Vector3 as To,
} from 'three';
import {
  AdditiveBlending as Eo,
  BackSide as es,
  BoxGeometry as ts,
  BufferAttribute as ns,
  BufferGeometry as rs,
  CanvasTexture as is,
  CircleGeometry as as,
  Color as os,
  CylinderGeometry as ss,
  DataTexture as cs,
  DirectionalLight as ls,
  DoubleSide as us,
  Float32BufferAttribute as ds,
  FloatType as fs,
  Group as ps,
  HalfFloatType as ms,
  HemisphereLight as hs,
  IcosahedronGeometry as gs,
  InstancedBufferAttribute as _s,
  InstancedBufferGeometry as vs,
  InstancedMesh as ys,
  LineBasicNodeMaterial as bs,
  LineSegments as xs,
  LinearFilter as Ss,
  LinearMipmapLinearFilter as Cs,
  Matrix4 as ws,
  Mesh as Ts,
  MeshBasicNodeMaterial as Es,
  MeshLambertNodeMaterial as ec,
  MeshStandardNodeMaterial as tc,
  NearestFilter as nc,
  NoBlending as rc,
  NodeMaterial as ic,
  Object3D as ac,
  OrthographicCamera as oc,
  PlaneGeometry as sc,
  PointLight as cc,
  QuadMesh as lc,
  Quaternion as uc,
  RGBAFormat as dc,
  RenderTarget as fc,
  RepeatWrapping as pc,
  Scene as mc,
  Shape as hc,
  ShapeGeometry as gc,
  SphereGeometry as _c,
  StreamDrawUsage as vc,
  Texture as yc,
  Vector2 as bc,
  Vector3 as xc,
  Vector4 as Sc,
} from 'three/webgpu';
import {
  Break as Cc,
  Discard as wc,
  Fn as Tc,
  If as Ec,
  Loop as el,
  abs as tl,
  atan as nl,
  attribute as rl,
  cameraFar as il,
  cameraNear as al,
  cameraPosition as ol,
  cameraProjectionMatrix as sl,
  cameraViewMatrix as cl,
  clamp as F,
  cos as ll,
  cross as ul,
  dFdx as dl,
  dFdy as fl,
  dot as I,
  exp as pl,
  float as L,
  floor as ml,
  fract as hl,
  frontFacing as gl,
  fwidth as _l,
  instanceIndex as vl,
  instancedBufferAttribute as yl,
  int as bl,
  length as R,
  lights as xl,
  log2 as Sl,
  max as z,
  min as Cl,
  mix as B,
  normalGeometry as wl,
  normalView as Tl,
  normalize as V,
  output as El,
  outputStruct as eu,
  perspectiveDepthToViewZ as tu,
  positionGeometry as nu,
  positionLocal as ru,
  positionView as iu,
  positionWorld as au,
  pow as ou,
  reference as su,
  reflect as cu,
  renderGroup as lu,
  rtt as uu,
  screenCoordinate as du,
  screenSize as fu,
  screenUV as pu,
  select as H,
  sign as mu,
  sin as U,
  smoothstep as W,
  sqrt as hu,
  step as G,
  texture as gu,
  texture as _u,
  texture3D as vu,
  transformNormalToView as yu,
  uniform as bu,
  uniformArray as xu,
  uv as Su,
  varying as K,
  varyingProperty as Cu,
  vec2 as q,
  vec3 as J,
  vec4 as wu,
  viewZToPerspectiveDepth as Tu,
  viewportDepthTexture as Eu,
} from 'three/tsl';
import { RoundedBoxGeometry as ed } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { overcast as td } from '@spawnite/engine/looks/overcast';
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) t(e);
  new MutationObserver((e) => {
    for (let n of e)
      if (n.type === `childList`)
        for (let e of n.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && t(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    var t;
    if (e.ep) return;
    e.ep = !0;
    let n =
      ((t = {}),
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t);
    fetch(e.href, n);
  }
})();
var nd = Cn.map(({ color: e }) => e),
  rd = (e) => ea(e).color,
  id = [`Juno`, `Marlow`, `Tess`, `Pike`, `Rooster`, `Wren`, `Hollis`, `Bram`],
  ad = {
    nerve: 36,
    temper: 0.5,
    lane: 0,
    thinkAt: 0,
    nerveNow: 36,
    boostUntil: 0,
    slamHeldUntil: 0,
    slamSide: 0,
    nextSlamAt: 8,
    metAt: -1,
    answer: 0,
    answerAt: 0,
    wits: 0.2,
    rival: -1,
    side: 1,
    visits: -1,
    visitsUntil: 0,
  },
  od = [7, 7.5, 8, 8.5, 9.5, 11, 14, 16],
  sd = (e) => ({
    nerve: 22 + (od[(e * 5) % 8] ?? 8),
    temper: 0.35 + ((e * 3) % 8) / 12,
    nextSlamAt: 6 + e * 1.3,
  }),
  cd = (e) => e - Math.PI * 2 * Math.round(e / (Math.PI * 2)),
  ld = (e, t, n) => Math.min(n, Math.max(t, e)),
  ud = 9,
  dd = 1.7,
  fd = (e, t) => e.slamAt >= 0 && t - e.slamAt < dd,
  pd = (e, t, n, r) =>
    fd(e, r) &&
    Math.hypot(t - e.x, n - e.z) < 6 &&
    ((t - e.x) * Math.cos(e.yaw) - (n - e.z) * Math.sin(e.yaw)) * e.slamSide > 0,
  md = 6.4,
  hd = 7.5,
  gd = 24,
  _d = 11,
  vd = (e, t, n) =>
    !!t &&
    e.shovedBy === t.seat &&
    n - e.shovedAt < gd &&
    e.mode !== na.Lifted &&
    t.mode !== na.Lifted &&
    Math.hypot(e.x - t.x, e.z - t.z) < (n - e.shovedAt < hd ? 32 : 14);
function yd(e, t, n) {
  let r;
  for (let e of t) (e.points ?? 0) > (r?.points ?? 0) && (r = e);
  if (!r || r.seat === e || r.mode !== na.Ground) return;
  let { x: i, z: a } = r,
    o = (e) =>
      e.seat !== r.seat &&
      !e.isPerson &&
      e.mode === na.Ground &&
      (n - e.slamAt > 9 || n - e.slamAt < Tr.windUp),
    s = t.find((t) => t.seat === e);
  if (!s || !o(s)) return;
  let c = Math.hypot(s.x - i, s.z - a);
  return t.some((e) => e !== s && o(e) && Math.hypot(e.x - i, e.z - a) < c) ? void 0 : r;
}
var bd = 20,
  xd = 60,
  Sd = 12,
  Cd = 10;
function wd(e, t, n, r) {
  let i,
    a = 1 / 0;
  for (let o of n) {
    if (!o.isPerson || o.mode !== na.Ground || Math.hypot(o.x - r.x, o.z - r.z) > xd) continue;
    let s = Math.hypot(o.x - e, o.z - t);
    s >= a ||
      n.some((e) => e !== o && e.mode !== na.Lifted && Math.hypot(e.x - o.x, e.z - o.z) < bd) ||
      ((i = o), (a = s));
  }
  return i;
}
var Td = 0,
  Ed = (e) => (Td = e),
  ef = 0,
  tf = 0;
function nf() {
  let e = (ef + Math.imul(++tf, 0x6d2b79f5)) | 0;
  return (
    (e = Math.imul(e ^ (e >>> 15), e | 1)),
    (((e ^= e + Math.imul(e ^ (e >>> 7), e | 61)) ^ (e >>> 14)) >>> 0) / 4294967296
  );
}
var rf = { throttle: 0, steer: 0, drift: !1, boost: !1, slamLeft: !1, slamRight: !1 };
function af(e, t, n, r, i, a, o, s, c = []) {
  (function (e, t) {
    ((ef =
      Math.imul(Td + 1, 0xc2b2ae35) ^
      Math.imul(e + 1, 0x9e3779b1) ^
      Math.imul(Math.round(t * 60) + 1, 0x85ebca6b)),
      (tf = 0));
  })(n, s);
  let { x: l, z: u } = t.position,
    d = [a, ...c],
    f = d.indexOf(n);
  if (s >= e.thinkAt) {
    e.thinkAt = s + 1.8 + nf() * 3;
    let t = a === n;
    ((e.nerveNow = e.nerve + (nf() - 0.5) * 7 + (t ? 1 : -0.5)),
      (e.nerveNow = nf() < 0.006 ? 19 : Math.max(28, e.nerveNow)));
    let i = f > 0 && nf() < 0.45;
    i && (e.nerveNow += 1.5);
    let o = f > 0 ? d[f - 1] : c.length > 0 && nf() < 0.7 ? d.filter((e) => e >= 0).at(-1) : a,
      p = r
        .filter((e) => e.seat !== n && e.mode === na.Ground)
        .sort((e, t) => Math.hypot(e.x - l, e.z - u) - Math.hypot(t.x - l, t.z - u)),
      m = nf();
    ((e.rival = m < 0.6 && !t && !i ? (o ?? a) : m < 0.9 ? (p[nf() < 0.6 ? 0 : 1]?.seat ?? -1) : -1),
      (e.side = nf() < 0.7 ? 1 : -1));
  }
  let p = o ? yd(n, r, s) : void 0;
  p && ((e.rival = p.seat), (e.side = 1), (e.nextSlamAt = Math.min(e.nextSlamAt, s + 1.2)));
  let m = o && !p && e.nerve > 22 + Cd && s >= e.visitsUntil ? wd(l, u, r, i) : void 0;
  m && ((e.visits = m.seat), (e.visitsUntil = s + Sd));
  let h = !p && f !== 0 && s < e.visitsUntil;
  h && ((e.rival = e.visits), (e.side = 1));
  let g = r.find((e) => e.seat === n),
    _ = g && s - g.shovedAt < gd ? r.find((e) => e.seat === g.shovedBy) : void 0,
    v = -1;
  g &&
    _ &&
    e.temper > 0.4 &&
    _.mode !== na.Lifted &&
    ((v = _.seat),
    (e.rival = _.seat),
    (e.side = 1),
    (e.nextSlamAt = Math.min(e.nextSlamAt, g.shovedAt + 2)));
  let y = Math.hypot(t.velocity.x, t.velocity.z),
    b = l - i.x,
    x = u - i.z,
    S = Math.hypot(b, x) || 1,
    C = Math.atan2(x, b),
    w = Math.atan2(-i.vz, -i.vx),
    T = cd(C - w),
    E = ((e.lane % 8) - 3.5) * 0.17,
    D = r.find((t) => t.seat === e.rival && t.mode === na.Ground);
  if (D) {
    let t = cd(Math.atan2(D.z - i.z, D.x - i.x) - w),
      n = t >= 0 ? 1 : -1;
    E = ld(t + (e.side * n * 5.2) / e.nerveNow, h ? -2.6 : -1, h ? 2.6 : 1);
  }
  let O = ld(cd(E - T), -0.55, 0.55),
    k = C + O,
    A = e.nerveNow + Math.abs(O) * 9 + Math.max(0, Math.abs(T) - 1.2) * (h ? 3 : 24),
    j = i.x + i.vx * 0.25 + Math.cos(k) * A - (l + t.velocity.x * 0.25),
    ee = i.z + i.vz * 0.25 + Math.sin(k) * A - (u + t.velocity.z * 0.25),
    te = Math.hypot(j, ee),
    ne = Math.min(1.35, Math.sqrt(20 / Math.max(1, te))),
    M = i.vx + j * ne,
    re = i.vz + ee * ne;
  if (D && (D === p || (h && D.seat === e.visits)) && Math.hypot(D.x - l, D.z - u) < (p ? 45 : 32)) {
    let e = Math.hypot(D.x - i.x, D.z - i.z) || 1,
      n = D.x + ((D.x - i.x) / e) * 3.6 + (D.vx - t.velocity.x) * 0.25 - l,
      r = D.z + ((D.z - i.z) / e) * 3.6 + (D.vz - t.velocity.z) * 0.25 - u;
    te = Math.hypot(n, r);
    let a = Math.min(1.6, Math.sqrt(40 / Math.max(1, te)));
    ((M = D.vx + n * a), (re = D.vz + r * a));
  }
  let N = 0.95,
    ie = Math.hypot(b + (t.velocity.x - i.vx) * N, x + (t.velocity.z - i.vz) * N),
    ae = e.nerveNow > 22 && Math.min(ie, S) < 26.6;
  ae && ((M = i.vx * 0.75 + (b / S) * 24), (re = i.vz * 0.75 + (x / S) * 24));
  let oe = s - (r.find((e) => e.seat === n)?.slamAt ?? -9) < dd;
  if (!oe && !ae)
    for (let e of r) {
      if (e.seat === n || !(e.mode === na.Air || fd(e, s))) continue;
      let t = l - e.x,
        r = u - e.z,
        i = Math.hypot(t, r) || 1;
      i > ud || pd(e, l, u, s) || ((M += (t / i) * (ud - i) * 1.3), (re += (r / i) * (ud - i) * 1.3));
    }
  if (!oe && !ae)
    for (let e of r) {
      if (e.seat === n || e.mode !== na.Ground || e.seat === p?.seat) continue;
      let t = l - e.x,
        i = u - e.z,
        a = Math.hypot(t, i) || 1;
      a > md ||
        (r.some(
          (t) =>
            t.seat !== n &&
            t.seat !== e.seat &&
            t.mode === na.Ground &&
            Math.hypot(t.x - e.x, t.z - e.z) < a,
        ) &&
          ((M += (t / a) * (md - a) * 1.5), (re += (i / a) * (md - a) * 1.5)));
    }
  let se = r.filter((e) =>
      e.seat === n || e.shovedBy === n
        ? !1
        : vd(
            e,
            r.find((t) => t.seat === e.shovedBy),
            s,
          ),
    ),
    ce = (e) => se.some((t) => t.seat === e || t.shovedBy === e);
  if (!oe && !ae && se.length)
    for (let e of r) {
      if (!ce(e.seat) || e.seat === n) continue;
      let t = l - e.x,
        r = u - e.z,
        i = Math.hypot(t, r) || 1;
      i > _d || ((M += (t / i) * (_d - i) * 1.1), (re += (r / i) * (_d - i) * 1.1));
    }
  let le = Math.hypot(M, re),
    ue = le < 4 ? 0 : cd(Math.atan2(-M, -re) - t.yaw),
    de = v >= 0 || !!p;
  if (
    (te > (de ? 9 : 24) && t.boost > (de ? 0.2 : 0.4) && (e.boostUntil = s + 0.9),
    ae && le > y && t.boost > 0.1 && (e.boostUntil = s + 0.25),
    (t.boost < 0.04 || y > le - 1.5) && (e.boostUntil = 0),
    o && s >= e.nextSlamAt - 4 && t.mode === na.Ground && S < 60)
  ) {
    let i = -Math.sin(t.yaw),
      a = -Math.cos(t.yaw),
      o = -b * -a - x * i;
    for (let c of r) {
      if (c.seat === n || c.mode !== na.Ground) continue;
      let m = d.indexOf(c.seat),
        h = m >= 0 && (f < 0 || m < f);
      if (
        (s < e.nextSlamAt && !h) ||
        (v >= 0 && c.seat !== v) ||
        (p && v < 0 && c.seat !== p.seat) ||
        ce(c.seat) ||
        r.some((e) => e.seat !== n && fd(e, s) && Math.hypot(e.x - c.x, e.z - c.z) < ud)
      )
        continue;
      let g = c.x - l + (c.vx - t.velocity.x) * 0.8,
        _ = c.z - u + (c.vz - t.velocity.z) * 0.8,
        y = g * i + _ * a,
        b = g * -a + _ * i;
      if (Math.abs(y) > 2.6 || Math.abs(b) > 5) continue;
      let x = c.x - l,
        C = c.z - u;
      if (Math.abs(x * i + C * a) > 4 || Math.abs(x * -a + C * i) < 2.3) continue;
      let w = Math.sign(b);
      if ((p || w === Math.sign(o)) && !(!p && Math.abs(o) < S * 0.3 && nf() > 0.02)) {
        ((e.nextSlamAt = s + (nf() < e.temper ? 7 : 13)), (e.slamHeldUntil = s + 0.12), (e.slamSide = w));
        break;
      }
    }
  }
  let fe = 0;
  for (let i of r) {
    let r = s - i.slamAt;
    if (i.seat === n || i.slamAt < 0 || r > Tr.windUp || t.mode !== na.Ground) continue;
    let a = i.x - l,
      o = i.z - u;
    if (Math.hypot(a, o) > 6) continue;
    let c = a * Math.cos(t.yaw) - o * Math.sin(t.yaw);
    if (!((-a * Math.cos(i.yaw) + o * Math.sin(i.yaw)) * i.slamSide < 0)) {
      if (Math.abs(e.metAt - i.slamAt) > 0.5) {
        e.metAt = i.slamAt;
        let t = nf();
        ((e.answer = t < e.wits ? 1 : t < e.wits + 0.18 ? 2 : 0), (e.answerAt = s + 0.35 + nf() * 0.3));
      }
      s < e.answerAt ||
        (e.answer === 1
          ? ((e.slamHeldUntil = s + 0.08), (e.slamSide = Math.sign(c)), (e.answer = 0))
          : e.answer === 2 && (fe = -Math.sign(c)));
    }
  }
  let pe = s < e.slamHeldUntil,
    me = y - le;
  return (
    (rf.throttle = Math.abs(ue) > 1.9 ? 0.5 : me > 6 ? -0.7 : me > 0.5 ? 0 : ld(0.45 - me * 0.4, 0, 1)),
    (rf.steer = ld(-ue * 2.6 + t.yawRate * 0.25, -1, 1)),
    fe && (rf.steer = fe),
    (rf.boost = o && (s < e.boostUntil || (t.mode === na.Lifted && s - t.modeAt > 1.7))),
    (rf.drift = Math.abs(ue) > 0.9 && y > 17),
    (rf.slamLeft = pe && e.slamSide < 0),
    (rf.slamRight = pe && e.slamSide > 0),
    rf
  );
}
var of = at(`computerDriver`, { ...ad }, { reach: ve.Authority }),
  sf = et(of),
  cf = wi(),
  lf = at(`cameIn`, { at: 0 }, { reach: ve.Authority }),
  uf = 14,
  [df, ff] = [0.82, 0.88];
function pf({ position: e, velocity: t, yaw: n, mode: r }, i, a) {
  let [o, s] = [i - e.x, a - e.z],
    c = Math.hypot(o, s);
  if (c > 60) return !0;
  let [l, u] = [Math.sin(n), Math.cos(n)],
    d = Math.hypot(t.x, t.z);
  return r === na.Ground && (d < 5 || -(t.x * l + t.z * u) > d * ff) && c > uf && o * l + s * u > c * df;
}
function mf(e, t) {
  let n = e.filter(({ far: n, isFirst: r }) => n > 60 && (t || !r || e.length === 1));
  return n.length > 0
    ? n.sort((e, t) => Number(e.isFirst) - Number(t.isFirst) || e.points - t.points)[0]
    : t
      ? [...e].sort((e, t) => Number(e.isFirst) - Number(t.isFirst) || t.far - e.far)[0]
      : void 0;
}
var hf = (e) => tn(e, fe)?.role !== ye.Bot || !!tn(e, of),
  gf = (e) => Et(e.world).filter(hf).length;
function _f(e, t, n) {
  let r = 0;
  bt(e.world, ur, ([, { points: e }]) => {
    r = Math.max(r, e);
  });
  let i = [];
  return (
    bt(e.world, sf, (a, o) => {
      let s = yt(e.world, o, yr)[0]?.get(bn);
      if (!s) return;
      let { seat: c, points: l, name: u, paint: d } = s;
      i.push({
        bot: o,
        name: u,
        paint: d,
        seat: c,
        points: l,
        isFirst: t && (c === n || (l > 0 && l === r)),
        far: Cf(e, o),
      });
    }),
    i
  );
}
function vf(e, t, n) {
  if (t) {
    if (n) for (let n of yt(e.world, t.bot, yr)) ot(e, n);
    (nn(e, t.bot, of), mt(e, t.bot, { message: `A driver took the seat.` }));
  }
}
function yf(e, t, n, r, i) {
  for (let a = gf(e) - 12; a > 0; a--) {
    let a = _f(e, t === fa.Storm, n);
    vf(
      e,
      t === fa.Over ? a.filter(({ seat: e }) => e !== r).sort((e, t) => e.points - t.points)[0] : mf(a, !0),
      i,
    );
  }
  (xf(e), i && bf(e));
}
function bf(e) {
  let t = St(e),
    n = (t) => yt(e.world, t, bn)[0],
    r = Et(e.world).filter(hf),
    i = new Set(r.map((e) => n(e)?.get(bn)?.seat));
  for (let a of r) {
    let r = n(a);
    if (tn(a, lf)?.at !== t || !r || r.get(bn).seat < 12) continue;
    let o = 0;
    for (; i.has(o);) o++;
    if (o >= 12) return;
    (i.add(o), ai(e, r, lr(o)), on(e, r, bn, { seat: o }));
  }
}
function xf(e) {
  let t = 0,
    n = !1;
  if (
    (bt(e.world, ur, ([, { paint: e }]) => {
      ((n ||= !!(t & (1 << e))), (t |= 1 << e));
    }),
    !n)
  )
    return;
  let r = new Set(_f(e, !1, -1).map(({ paint: e }) => e)),
    i = [];
  bt(e.world, ur, ([, { isPerson: e, paint: t }], n) => {
    e && i.push({ car: n, paint: t });
  });
  let a = new Set([...r, ...i.map(({ paint: e }) => e)]);
  for (let { car: t, paint: n } of i) {
    if (!r.has(n)) continue;
    let i = nd.findIndex((e, t) => !a.has(t));
    if (i < 0) return;
    (a.add(i), on(e, t, bn, { paint: i }));
  }
}
function Sf(e) {
  let {
      line: t,
      hasDrivers: n,
      phase: r,
      phaseAt: i,
      leader: a,
      winner: o,
    } = vn(e.world)?.get(hr) ?? {
      line: pr.Waiting,
      hasDrivers: !1,
      phase: fa.Ready,
      phaseAt: 0,
      leader: -1,
      winner: -1,
    },
    s = r === fa.Ready || (r === fa.Storm && i === St(e));
  if ((yf(e, r, a, o, s), r === fa.Over)) return;
  let c = t === pr.Waiting || !n ? 0 : 8,
    l = gf(e);
  if (l === c) return;
  let u = _f(e, r === fa.Storm, a);
  if (l < c) {
    let t = new Set(u.map(({ name: e }) => e)),
      n = id.find((e) => !t.has(e)) ?? `Wren`,
      r = Se(e, { name: n });
    if (!r) return;
    let i = id.indexOf(n);
    Ce(e, r, of, { ...sd(i), lane: i });
  } else
    u.length > 0 &&
      vf(
        e,
        mf(
          u,
          !(r === fa.Storm && c > 0) ||
            l - c >
              (function (e) {
                let t = St(e);
                return Et(e.world).filter((e) => t - (tn(e, lf)?.at ?? -1 / 0) < 15).length;
              })(e),
        ),
        s,
      );
}
function Cf(e, t) {
  let n = yt(e.world, t, yr)[0]?.get(yr)?.position,
    r = 1 / 0;
  return (
    bt(e.world, ur, ([e, { isPerson: t }]) => {
      n && t && !pf(e, n.x, n.z) && (r = Math.min(r, Math.hypot(e.position.x - n.x, e.position.z - n.z)));
    }),
    r
  );
}
var wf = [];
function Tf(e) {
  let t = St(e),
    n = vn(e.world)?.get(hr);
  if (!n) return;
  let r = n.phase === fa.Storm;
  (ia(n.seed, Math.max(0, t - n.startedAt), cf), Ed(n.seed), (wf.length = 0));
  let [i = -1, ...a] = ar(n);
  (bt(e.world, ur, ([e, t]) => {
    wf.push({
      x: e.position.x,
      z: e.position.z,
      vx: e.velocity.x,
      vz: e.velocity.z,
      yaw: e.yaw,
      mode: e.mode,
      seat: t.seat,
      slamAt: e.slamAt,
      slamSide: e.slamSide,
      shovedAt: e.shovedAt,
      shovedBy: e.shovedBy,
      points: t.points,
      isPerson: t.isPerson,
    });
  }),
    cn(e, sf, ([n], o) => {
      let [s] = yt(e.world, o, yr),
        c = s?.get(yr),
        l = s?.get(bn)?.seat ?? -1;
      if (!c) return;
      let u = af(n, c, l, wf, cf, i, r, t, a),
        d = (t, n) => ln(e, o, { handle: t, value: n });
      (d(Ci.inputs.throttle, u.throttle),
        d(Ci.inputs.steer, u.steer),
        d(Ci.inputs.boost, u.boost),
        d(Ci.inputs.drift, u.drift),
        d(Ci.inputs.slamLeft, u.slamLeft),
        d(Ci.inputs.slamRight, u.slamRight));
    }));
}
var Ef = rt(() => ({
    name: `bots`,
    onPlayerJoin: ({ step: e, player: t }) => {
      tn(t, fe)?.role !== ye.Bot && Ce(e, t, lf, { at: St(e) });
    },
    systems: [
      it({ name: `fillSeats`, phase: de.Rules, run: Sf }),
      it({ name: `driveBots`, phase: de.Input, run: Tf }),
    ],
  })),
  ep = 0.33,
  tp = 0.7,
  np = et(xr, bn),
  rp = (e, t) => Math.abs(e - t) < 0.32,
  ip = (e) => (vn(e)?.get(hr)?.line ?? pr.Off) !== pr.Off;
function ap(e) {
  let t = St(e),
    n = ip(e.world) ? 3 : 1;
  e.updateEachPredicted(np, ([e, { isPerson: r }], i) => {
    if (!r) return;
    let a = +!!Ct(i, Ci.inputs.horn) | (Ct(i, Ci.inputs.drift) ? 2 : 0),
      o = t - e.honkedAt >= 6;
    e.hornOffAt < e.honkedAt && (!(a & n) || o) && (e.hornOffAt = t);
    let s = a & n & ~e.down,
      c = t - e.honkedAt >= ep;
    (s && c && (e.honkedAt = t), (e.down = c ? a : a & ~s));
  });
}
function op(e) {
  let t = St(e),
    n = ip(e.world),
    r = [];
  bt(e.world, np, ([{ honkedAt: e }, { seat: t, paint: n, isPerson: i }], a) => {
    r.push({ car: a, seat: t, paint: n, honkedAt: e, isPerson: i });
  });
  let i = new Set(r.map(({ paint: e }) => e)),
    a = (t, n) => {
      (i.delete(t.paint), i.add(n), (t.paint = n), on(e, t.car, bn, { paint: n }));
    },
    o = (t) => {
      let [n] = yt(e.world, t, yr);
      return r.find((e) => e.car === n);
    },
    s = (e) => !!e && (n || e.car.has(nr));
  for (let t of vt(e, cp.commands.chooseBody)) {
    let n = o(t.player),
      { body: r } = t.payload;
    s(n) ? (on(e, n.car, bn, { body: r }), t.accept()) : t.refuse(`round-running`);
  }
  for (let t of vt(e, cp.commands.choosePaint)) {
    let e = o(t.player),
      { paint: n } = t.payload;
    s(e)
      ? n !== e.paint && i.has(n)
        ? t.refuse(`taken`)
        : (a(e, n), t.accept())
      : t.refuse(`round-running`);
  }
  if (n)
    for (let { isPerson: n, honkedAt: i, seat: a } of r) {
      let o = t - i - tp;
      if (!n || o < 0 || o >= e.deltaSeconds) continue;
      let [s] = r.filter((e) => !e.isPerson).sort((e, t) => Math.abs(e.seat - a) - Math.abs(t.seat - a));
      s && t - s.honkedAt >= ep && oa(e, s.car);
    }
}
var sp = { perSecond: 12, burst: 12 },
  cp = rt(() => ({
    name: `trucks`,
    commands: {
      chooseBody: tt({ body: lt(0, gr.length - 1) }, { refusals: [`round-running`], ...sp }),
      choosePaint: tt({ paint: lt(0, Cn.length - 1) }, { refusals: [`round-running`, `taken`], ...sp }),
    },
    systems: [
      it({ name: `horns`, phase: de.Rules, predicted: !0, run: ap }),
      it({ name: `run`, phase: de.Rules, answers: [`chooseBody`, `choosePaint`], run: op }),
    ],
  })),
  lp = 5;
function up({ isRunning: e, left: t, free: n, isAsked: r, isResting: i, isCancelled: a }) {
  return !e || t <= 60 ? (r && !a ? `cancel` : `wait`) : r || i || n < 1 ? `wait` : `ask`;
}
function dp(e, t) {
  switch (e) {
    case ce.NoBackfill:
    case ce.MatchEnded:
    case ce.VersionRetired:
    case ce.MatchSpreadTooWide:
    case ce.InvalidExpiry:
      return 1 / 0;
    case ce.Flooded:
      return Math.max(lp, t ?? 0);
    case ce.Cancelled:
      return 0;
    default:
      return lp;
  }
}
var fp = new WeakMap(),
  pp = new WeakMap();
function mp(e, t) {
  let n = St(e);
  for (let { record: t } of xt(e, le))
    t.reason !== null && fp.set(e.world, n + dp(t.reason, t.retryAfterSeconds));
  let r = vn(e.world)?.get(hr),
    i = !r || r.line === pr.Waiting ? n : r.startedAt,
    a = Number(mi.TAKE_STORM ?? 180) - (n - i),
    o = 12 - t,
    s = up({
      isRunning: !!r && r.phase !== fa.Over && t > 0 && !!wt(e)?.assembled,
      left: a,
      free: o,
      isAsked: _t(e) !== null,
      isResting: n < (fp.get(e.world) ?? 0),
      isCancelled: n < (pp.get(e.world) ?? 0),
    });
  s === `cancel`
    ? (we(e), pp.set(e.world, n + lp))
    : s === `ask` && rn(e, { seats: [{ count: o }], expiresInSeconds: Math.ceil(a - 60) });
}
var hp = (e) => en(e).filter(({ queueName: e }) => e === `quick`),
  gp = (e) => Et(e.world).filter((t) => yt(e.world, t, bn)[0]?.get(bn)?.isPerson);
function _p(e, t) {
  let n = Tt(t),
    r = wt(e)?.groups.find(({ members: e }) => e.some(({ playerId: e }) => e === n));
  if (!r) return [t];
  let i = new Set(r.members.map(({ playerId: e }) => e));
  return gp(e).filter((e) => i.has(Tt(e)));
}
function vp({
  state: e,
  isListed: t,
  tickets: n,
  joined: r,
  found: i,
  ended: a,
  left: o,
  isGone: s,
  since: c,
}) {
  if (s) return gn.Open;
  if (a && (a !== be.Left || e !== gn.Asking)) return a === be.Left ? gn.Open : gn.Failed;
  if (i || o === ge.AlreadyMatched) return gn.Found;
  if (e === gn.Asking && r !== void 0)
    return r === null || r === me.AlreadyQueued ? gn.Searching : gn.Failed;
  let l = n.length > 0,
    u = n.some((e) => !e.isFound);
  switch (e) {
    case gn.Asking:
      return l ? gn.Searching : c > xp ? gn.Failed : e;
    case gn.Stopping:
      return o === null ? gn.Open : c > Cp ? (l ? gn.Searching : gn.Open) : e;
    case gn.Searching:
      return n.some((e) => e.isFound) ? gn.Found : l ? e : t ? gn.Found : c > xp ? gn.Failed : e;
    case gn.Found:
      return c <= wp ? e : u ? gn.Searching : gn.Failed;
    default:
      return u ? gn.Searching : e === gn.Failed ? e : gn.Open;
  }
}
var yp = new WeakMap();
function bp(e) {
  let t = vn(e.world),
    n = t?.get(hr);
  if (!t || !n) return;
  let r = St(e),
    i = gp(e).filter((e) => !or(e)),
    a = n.quick,
    o = a,
    s = n.isListed;
  if (!ut(e)) o = gn.None;
  else {
    let t = hp(e).map((t) => ({ isFound: t.matchId !== null || ft(e, t) })),
      c = (e) => e.at(-1)?.record,
      l = c(xt(e, _e));
    ((o = vp({
      state: a === gn.None ? gn.Open : a,
      isListed: s,
      tickets: t,
      joined: c(xt(e, he))?.reason,
      found: xt(e, ue).length > 0,
      ended: c(xt(e, xe))?.reason,
      left: l ? (l.refused.find(({ reason: e }) => e !== ge.NotQueued)?.reason ?? null) : void 0,
      isGone: !i.some((t) => yp.get(e.world)?.has(Tt(t)) ?? !0),
      since: r - n.quickAt,
    })),
      (s = sr(o) && (s || t.length > 0)),
      sr(o) || yp.delete(e.world));
  }
  let c = gi(e),
    l = n.searchedAt;
  for (let t of vt(e, em.commands.search))
    o === gn.None
      ? t.refuse(`not-here`)
      : n.line === pr.Off
        ? t.refuse(`round-running`)
        : c >= 0 && fn(e, t.player) !== c
          ? t.refuse(`not-the-maker`)
          : (sr(o) ||
              (pt(e, i, br.queues.quick),
              yp.set(e.world, new Set(i.map(Tt))),
              (o = gn.Asking),
              (s = !1),
              (l = r)),
            t.accept());
  for (let t of vt(e, em.commands.cancel))
    c >= 0 && fn(e, t.player) !== c
      ? t.refuse(`not-the-maker`)
      : ((o === gn.Asking || o === gn.Searching) && (ht(e, i), (o = gn.Stopping)), t.accept());
  for (let t of [...vt(e, em.commands.goBack), ...vt(e, em.commands.again)]) t.refuse(`not-here`);
  on(e, t, hr, { isQuick: !1, quick: o, isListed: s, searchedAt: l, ...(o === a ? {} : { quickAt: r }) });
}
var xp = 30,
  Sp = 20,
  Cp = 8,
  wp = 75;
function Tp(e) {
  let t = vn(e.world);
  if (!t) return;
  on(e, t, hr, { isQuick: !0, quick: gn.None });
  let n = St(e),
    { phase: r, phaseAt: i } = t.get(hr);
  mp(e, gp(e).length);
  let a = r === fa.Over,
    o = (t) => yt(e.world, t, bn)[0],
    s = (e) => o(e)?.get(bn)?.after ?? ma.None,
    c = (t, r) => {
      for (let i of t) {
        let t = o(i);
        t && s(i) !== r && on(e, t, bn, { after: r, afterAt: n });
      }
    },
    l = gp(e).filter((e) => !or(e)),
    u = (e) => l.filter((t) => e.includes(Tt(t))),
    d = (e) => s(e) === ma.None || s(e) === ma.Refused,
    f = (t) => {
      t.length !== 0 && (an(e, t), c(t, ma.Home));
    };
  for (let { record: t } of xt(e, he))
    t.reason !== null &&
      c(
        u(t.playerIds).filter((e) => s(e) === ma.Asking),
        ma.None,
      );
  for (let { record: t } of xt(e, xe))
    c(
      u(t.playerIds).filter((e) => s(e) === ma.Searching),
      ma.None,
    );
  for (let { record: t } of xt(e, ue))
    c(
      u(t.playerIds).filter((e) => s(e) !== ma.Home),
      ma.Found,
    );
  for (let { record: t } of xt(e, pe))
    c(
      u(t.refused.map(({ playerId: e }) => e)).filter((e) => s(e) === ma.Home),
      ma.Refused,
    );
  let p = new Set(hp(e).flatMap(({ playerIds: e, waitingPlayerIds: t }) => [...e, ...t]));
  for (let e of l) {
    let t = s(e),
      r = n - (o(e)?.get(bn)?.afterAt ?? n),
      i = p.has(Tt(e));
    t === ma.Asking && i
      ? c([e], ma.Searching)
      : t === ma.Searching && !i
        ? c([e], ma.Found)
        : (t === ma.Asking && r > xp) || (t === ma.Found && r > Sp)
          ? c([e], ma.None)
          : t === ma.Home && r > Sp && c([e], ma.Refused);
  }
  for (let t of vt(e, em.commands.again)) {
    let n = _p(e, t.player).filter((e) => !or(e) && d(e));
    a
      ? (d(t.player) && (pt(e, n, br.queues.quick), c(n, ma.Asking)), t.accept())
      : t.refuse(`round-running`);
  }
  for (let t of vt(e, em.commands.goBack)) {
    let n = _p(e, t.player).filter((e) => !or(e));
    if (!a) t.refuse(`round-running`);
    else {
      let r = n.filter((e) => s(e) === ma.Asking || s(e) === ma.Searching);
      (r.length > 0 && ht(e, r), f([...r, ...n.filter(d)]), t.accept());
    }
  }
  for (let t of [...vt(e, em.commands.search), ...vt(e, em.commands.cancel)]) t.refuse(`not-here`);
  a && n - i >= 12 && f(l.filter((e) => s(e) === ma.None));
}
var Ep = [`not-here`, `not-the-maker`, `round-running`],
  em = rt(() => ({
    name: `quick-match`,
    commands: {
      search: tt({}, { refusals: Ep }),
      cancel: tt({}, { refusals: Ep }),
      goBack: tt({}, { refusals: Ep }),
      again: tt({}, { refusals: Ep }),
    },
    systems: [
      it({
        name: `run`,
        phase: de.Rules,
        answers: [`search`, `cancel`, `goBack`, `again`],
        run: (e) => (dt(e.world, En) ? Tp(e) : bp(e)),
      }),
    ],
  })),
  tm = nt({
    room: br,
    name: `Too Close`,
    start: `play`,
    plugins: [
      un(),
      Te({
        keys: { cameraLock: [], interact: [], zoomIn: [], zoomOut: [], textChat: [] },
        gamepad: { interact: [] },
      }),
      Ci(),
      ir(),
      _n(),
      cp(),
      em(),
      Ef(),
    ],
  });
function nm(e) {
  let t = vn(e)?.get(hr);
  if (!t || t.phase !== fa.Over) return null;
  let n = S(e),
    r = n && y(e, n, bn)[0]?.get(bn);
  return {
    isQuick: t.isQuick,
    after: r?.after ?? ma.None,
    canAgain: t.isQuick || t.starter < 0 || t.starter === r?.seat,
    seconds: Math.max(0, Math.ceil(t.phaseAt + 12 - b(e))),
  };
}
function rm({ isTouch: e }) {
  let n = oe(),
    r = se(nm);
  if (!r) return null;
  let { isQuick: i, after: a, canAgain: o, seconds: s } = r,
    c = a === ma.Asking || a === ma.Searching,
    l = a === ma.Refused,
    u = l || (a === ma.None && s > 0),
    d =
      a === ma.Found
        ? `Players found`
        : a === ma.Home || (a === ma.None && s === 0)
          ? `Going to the lobby`
          : c
            ? `Finding players`
            : null;
  return to(`div`, {
    className: `after${e ? ` is-touch` : ``}${l ? ` is-refused` : ``}`,
    children: [
      l ? eo(`p`, { className: `line-wait`, children: `The way back did not open. Try again.` }) : null,
      o && u
        ? eo(t, {
            className: `line-button is-start`,
            onPress: () => void w(n, i ? em.commands.again : _n.commands.start, {}),
            children: `Play again`,
          })
        : null,
      d ? eo(`p`, { className: `line-wait`, children: d }) : null,
      i && (c || u)
        ? to(t, {
            className: `line-button`,
            onPress: () => void w(n, em.commands.goBack, {}),
            children: [`Go to lobby`, c || l ? `` : ` ${s}`],
          })
        : null,
      !i && s > 0
        ? to(`p`, { className: `line-wait`, children: [`Back to the lobby in `, eo(`b`, { children: s })] })
        : null,
    ],
  });
}
var im = (function (e) {
    return (
      (e.Count = `count`),
      (e.Go = `go`),
      (e.Joined = `joined`),
      (e.Left = `left`),
      (e.Last = `last`),
      e
    );
  })({}),
  am = [60, 30],
  om = 1.8,
  sm = 0.9,
  cm = 3,
  lm = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, `0`)}`;
function um(e, t, n = 1 / 0) {
  if (e === fa.Ready) return t > 0 && t <= 5 ? { tone: `count`, words: String(Math.ceil(t)) } : void 0;
  if (e !== fa.Storm) return;
  if (-t < sm) return { tone: `go`, words: `Go` };
  let r = 180 + t;
  if (!(r <= 0)) {
    if (r <= 10) return { tone: `last`, words: String(Math.ceil(r)) };
    if (r > n - cm && r <= n) return { tone: `joined`, words: `Round running, ${lm(r)} left` };
    for (let e of am)
      if (e <= n - cm && r <= e && r > e - om) return { tone: `left`, words: `${e} seconds` };
  }
}
function dm(e, t) {
  if (e.slamAge >= Tr.windUp + Tr.lunge || e.mode !== na.Ground || t.mode !== na.Ground) return !1;
  let n = Math.max(0, Tr.windUp + Tr.closing - e.slamAge) * 0.85,
    r = t.position.x - e.position.x + (t.velocity.x - e.velocity.x) * n,
    i = t.position.z - e.position.z + (t.velocity.z - e.velocity.z) * n,
    a = -r * Math.sin(e.yaw) - i * Math.cos(e.yaw),
    o = (r * Math.cos(e.yaw) - i * Math.sin(e.yaw)) * e.slamSide,
    s = -(t.velocity.x - e.velocity.x) * Math.sin(e.yaw) - (t.velocity.z - e.velocity.z) * Math.cos(e.yaw);
  return Math.abs(s) < Tr.pass * 1.4 && Math.abs(a) < Tr.along * 2 && o > 0 && o < 9;
}
function fm(e, t) {
  let n = 1 / 0,
    r = 1;
  for (let i of t) {
    if (i === e || i.mode === na.Lifted) continue;
    let t = i.position.x - e.position.x,
      a = i.position.z - e.position.z,
      o = -t * Math.sin(e.yaw) - a * Math.cos(e.yaw),
      s = t * Math.cos(e.yaw) - a * Math.sin(e.yaw),
      c = Math.abs(s) + Math.abs(o) * 2;
    c >= n || ((n = c), (r = s < 0 ? -1 : 1));
  }
  return r;
}
var pm = (function (e) {
    return (
      (e.WindUp = `wind-up`),
      (e.Slammed = `slammed`),
      (e.Clashed = `clashed`),
      (e.Lifted = `lifted`),
      (e.Landed = `landed`),
      (e.Lead = `lead`),
      (e.Honked = `honked`),
      (e.Changed = `changed`),
      (e.Broke = `broke`),
      (e.Called = `called`),
      e
    );
  })({}),
  mm = new Set();
function hm(e) {
  return (
    mm.add(e),
    () => {
      mm.delete(e);
    }
  );
}
function gm(e) {
  for (let t of mm) t(e);
}
var _m = new Set();
function vm({ car: e }) {
  let t = ae(se(ba((t) => ct(t, e), [e])));
  return (
    xa(() => {
      if (t) return (_m.add(e), () => void _m.delete(e));
    }, [e, t]),
    null
  );
}
var ym = { html: `` };
function bm() {
  let e = oe(),
    t = wa(null);
  (Sa(() => void (ym.html = t.current?.innerHTML ?? ``), []), xa(() => {}, [e]));
  let n = N(yr);
  return to(Ea, {
    children: [
      eo(`span`, { ref: t, hidden: !0, children: eo(a, { name: `mic` }) }),
      n.map((e) => eo(vm, { car: e }, e)),
    ],
  });
}
var xm = (e, t, n = `div`) => {
    let r = document.createElement(n);
    return ((r.className = e), t.appendChild(r), r);
  },
  Sm = new WeakMap(),
  Cm = (e, t, n) => {
    let r = Sm.get(e);
    (r || Sm.set(e, (r = {})), r[t] !== n && ((r[t] = n), e.style.setProperty(t, n)));
  },
  wm = (e, t) => {
    e.textContent !== t && (e.textContent = t);
  },
  Tm = (e, t, n) => {
    e.classList.contains(t) !== n && e.classList.toggle(t, n);
  },
  Em = (e, t, n) => {
    e.dataset[t] !== n && (e.dataset[t] = n);
  },
  eh = (e) => {
    xm(`chase-speaks`, e).innerHTML = ym.html;
  },
  th = 400,
  nh = 0.2,
  rh = 0.8,
  ih = 1.4,
  ah = 72,
  oh = new To(),
  sh = new To(),
  ch = 8,
  lh = [`Closest`, `2nd closest`, `3rd closest`],
  uh = (e) => lh[e] ?? `${e + 1}th closest`,
  dh = 210,
  fh = 0.35;
function ph(e) {
  let t = xm(`chase`, e),
    n = { width: t.clientWidth, height: t.clientHeight },
    r = new ResizeObserver(([e]) => {
      e && ((n.width = e.contentRect.width), (n.height = e.contentRect.height));
    });
  r.observe(t);
  let i = xm(`chase-board`, t),
    a = { boardLeft: 0, boardFoot: 0, boardHalf: 0, footTop: 0, footHalf: 0, clockFoot: 0, runTall: 0 },
    o = new ResizeObserver(() => {
      let e = t.getBoundingClientRect(),
        n = i.getBoundingClientRect(),
        r = S.getBoundingClientRect();
      (n.width > 0 &&
        Object.assign(a, {
          boardLeft: (n.left + n.right) / 2 - e.left,
          boardFoot: n.bottom - e.top,
          boardHalf: n.width / 2,
        }),
        t.style.setProperty(`--board-foot`, `${a.boardFoot.toFixed(0)}px`),
        r.width > 0 && Object.assign(a, { footTop: r.top - e.top, footHalf: r.width / 2 }));
      let o = l.getBoundingClientRect();
      (o.width > 0 && (a.clockFoot = o.bottom - e.top), (a.runTall = h.offsetHeight || a.runTall));
    }),
    s = !1,
    c = [],
    l = xm(`chase-clock`, t),
    u = xm(`chase-call`, t),
    d = xm(`chase-moment`, t),
    f = xm(`chase-big`, d),
    p = xm(`chase-small`, d),
    m = xm(`chase-tags`, t),
    h = xm(`chase-run`, t),
    g = xm(`chase-run-points`, h),
    _ = xm(`chase-run-times`, h),
    v = 0,
    y = 1,
    b = !1,
    x = 0,
    S = xm(`chase-foot`, t),
    C = xm(`chase-state`, S),
    w = xm(`chase-state-name`, C),
    T = xm(`chase-state-far`, C),
    E = xm(`chase-way`, t),
    D = xm(`chase-key`, E);
  xm(`chase-way-word`, E).textContent = `Hold to break free`;
  let O = xm(`chase-find`, t);
  (xm(`chase-find-way`, O), xm(`chase-find-funnel`, O));
  let k = 0,
    A = 0,
    j = xm(`chase-line`, S);
  xm(`chase-line-lift`, j).style.width = `${(22 / ah) * 100}%`;
  let te = 22;
  for (let { within: e, times: t } of [..._i, { within: ah, times: 1 }]) {
    let n = xm(`chase-line-zone`, j);
    ((n.dataset.times = String(t)),
      (n.style.left = `${(te / ah) * 100}%`),
      (n.style.width = `${((e - te) / ah) * 100}%`),
      (xm(`chase-line-times`, n).textContent = `×${t}`),
      (te = e));
  }
  xm(`chase-line-funnel`, j);
  let ne = xm(`chase-line-gap`, j),
    M = xm(`chase-tools`, S),
    re = (e, t) => {
      let n = xm(`chase-tool`, M);
      xm(`chase-key`, n).textContent = e;
      let r = xm(`chase-tool-body`, n);
      return (
        (xm(`chase-tool-label`, r).textContent = t),
        { tool: n, fill: xm(`chase-tool-fill`, xm(`chase-tool-bar`, r)) }
      );
    },
    N = re(`WASD or arrows`, `Drive`),
    ie = !1,
    ae = re(`Q  E`, `Slam`),
    oe = re(`Space`, `Slide`);
  for (let { tool: e, fill: t } of [N, oe]) (Tm(e, `is-ready`, !0), t.parentElement?.remove());
  let se = re(`Shift`, `Boost`);
  for (let e of [t, i, S, l, h]) o.observe(e);
  let ce = new Map(),
    le = new Map(),
    ue = new WeakMap(),
    de = new ResizeObserver((e) => {
      for (let { target: t, borderBoxSize: n } of e) {
        let e = ue.get(t),
          r = n[0]?.inlineSize ?? 0;
        e && r > 0 && (e.wide = r);
      }
    }),
    fe = xm(`chase-over`, t),
    pe = xm(`chase-over-head`, fe),
    me = xm(`chase-over-board`, fe),
    he = new ResizeObserver(() => {
      let e = document.createRange(),
        t = 0;
      for (let n of me.querySelectorAll(`.chase-over-name`))
        (e.selectNodeContents(n), (t = Math.max(t, e.getBoundingClientRect().width)));
      me.style.setProperty(`--widest`, `${Math.ceil(t)}px`);
    }),
    ge = [],
    _e = 0,
    ve = { left: 0, right: 0, top: 0, foot: 0 },
    ye = -1,
    be = -1,
    xe = (e) => {
      let t = P.cars.find((t) => t.seat === e);
      return t?.isMine ? `You` : (t?.name ?? `Someone`);
    },
    Se = (e) => rd(P.cars.find((t) => t.seat === e)?.paint ?? 0),
    Ce = (e, t = !1) => {
      let n = xe(e),
        r = n === `You` && t ? `you` : n,
        i = document.createElement(`b`);
      return ((i.className = `chase-name`), (i.style.color = Se(e)), (i.textContent = r), i);
    },
    we = (e, n, r, i) => {
      f.replaceChildren();
      for (let t of e) typeof t == `string` ? (xm(``, f, `span`).textContent = t) : f.append(t);
      ((p.textContent = n), (d.dataset.tone = i), d.classList.remove(`is-in`));
      let a = t.getBoundingClientRect(),
        o = [...f.children].map((e) => e.getBoundingClientRect());
      ((ve.left = Math.min(...o.map((e) => e.left)) - a.left),
        (ve.right = Math.max(...o.map((e) => e.right)) - a.left),
        (ve.top = Math.min(...o.map((e) => e.top)) - a.top),
        (ve.foot = Math.max(...o.map((e) => e.bottom)) - a.top),
        d.classList.add(`is-in`),
        (_e = P.clock + r));
    },
    Te = ``,
    Ee = !0,
    et = 1 / 0,
    tt = (e) => {
      let { covered: t } = ee.getState();
      (Ee && !t
        ? (et = P.phase === fa.Storm && P.stormClock > 3 ? e : 1 / 0)
        : P.phase !== fa.Storm && (et = 1 / 0),
        (Ee = t));
    },
    nt = (e) => {
      let t = e ? (e.tone === im.Joined ? e.tone : `${e.tone} ${e.words}`) : ``;
      (e?.tone === im.Joined && wm(u, e.words),
        t !== Te &&
          ((Te = t),
          Tm(u, `is-in`, !!e),
          e &&
            (wm(u, e.words),
            Em(u, `tone`, e.tone),
            u.classList.remove(`is-new`),
            u.offsetWidth,
            u.classList.add(`is-new`),
            gm({ kind: pm.Called, seat: -1, by: -1, tone: e.tone }))));
    },
    rt = hm((e) => {
      let t = P.mine?.seat ?? -2;
      if (e.kind === pm.Slammed)
        e.seat === t
          ? we([Ce(e.by), ` slammed you`], ``, 1.3, `bad`)
          : e.by === t && we([`You slammed `, Ce(e.seat, !0)], ``, 1.2, `good`);
      else if (e.kind === pm.Clashed)
        e.seat === t
          ? we([`You flipped `, Ce(e.by, !0)], ``, 1.5, `good`)
          : e.by === t && we([Ce(e.seat), ` flipped you`], ``, 1.5, `bad`);
      else if (e.kind === pm.Lifted) {
        let n = e.by >= 0 && e.by !== e.seat;
        e.seat === t
          ? we(n ? [Ce(e.by), ` put you in`] : [`Too close`], ``, 1.9, `bad`)
          : n && e.by === t && we([`You put `, Ce(e.seat, !0), ` in`], ``, 1.7, `good`);
      }
    });
  function it(e) {
    let [t, n, r] = [1, 3, 5].map((t) => parseInt(e.slice(t, t + 2), 16));
    return t * 0.3 + n * 0.59 + r * 0.11 > 120;
  }
  let at = [],
    ot = [];
  function st() {
    ot.length = 0;
    for (let e of at) {
      let t = P.cars.find((t) => t.seat === e);
      t && ot.push(t);
    }
    ot.length < P.cars.length &&
      ot.push(
        ...P.cars
          .filter((e) => !at.includes(e.seat))
          .sort((e, t) => t.points - e.points || e.seat - t.seat),
      );
    for (let e = ot.length - 1; e > 0; e--) {
      let t = ot[e],
        n = ot[e - 1];
      Math.floor(t.points) <= Math.floor(n.points) + (t.share > 0 && n.share > 0 ? 12 : 0) ||
        ((ot[e] = n), (ot[e - 1] = t));
    }
    at.length = 0;
    for (let e of ot) at.push(e.seat);
    return ot;
  }
  function ct() {
    let e = st();
    for (; c.length < e.length;) {
      let e = xm(`chase-row`, i),
        t = xm(`chase-row-fill`, e),
        n = xm(`chase-chip`, e),
        r = xm(`chase-row-name`, e);
      eh(e);
      let a = xm(`chase-row-rate`, e);
      c.push({ root: e, fill: t, chip: n, name: r, rate: a, time: xm(`chase-row-time`, e) });
    }
    c.forEach((t, n) => {
      let r = e[n],
        i = !!r && r.seat === P.leader,
        a = r && (n < ch || r.isMine);
      if ((Cm(t.root, `display`, a ? `` : `none`), !r)) return;
      (Tm(t.root, `is-mine`, r.isMine),
        Tm(t.root, `is-lead`, i),
        Tm(t.root, `is-speaking`, _m.has(r.entity)));
      let o = rd(r.paint);
      (Cm(t.chip, `background`, o),
        Cm(t.fill, `background`, o),
        Tm(t.root, `is-pale`, it(o)),
        wm(t.name, r.isMine ? `You` : r.name),
        wm(t.time, String(Math.floor(r.points))));
    });
  }
  function lt(e) {
    for (let t of P.cars) {
      let n = ce.get(t.entity);
      if (!n) {
        let e = xm(`chase-pip`, j);
        ((n = { root: e, label: xm(`chase-pip-label`, e) }), ce.set(t.entity, n));
      }
      (Tm(n.root, `is-mine`, t.isMine),
        Tm(n.root, `is-lead`, t === e),
        Tm(n.root, `is-up`, t.mode === na.Lifted || (t.shovedAge >= 0 && t.shovedAge < 1.4)),
        Cm(n.root, `--paint`, rd(t.paint)));
      let r = e && t !== e && t.mode !== na.Lifted ? Math.max(t.distance, e.distance + 0.8) : t.distance;
      Cm(n.root, `left`, `${(Math.min(1, r / ah) * 100).toFixed(2)}%`);
    }
    for (let [e, t] of ce) P.cars.some((t) => t.entity === e) || (t.root.remove(), ce.delete(e));
    let t = P.mine;
    if (t && e && e !== t && t.mode !== na.Lifted) {
      let n = Math.min(1, e.distance / ah),
        r = Math.min(1, t.distance / ah);
      (Cm(ne, `left`, `${(n * 100).toFixed(2)}%`),
        Cm(ne, `width`, `${(Math.max(0, r - n) * 100).toFixed(2)}%`),
        Cm(ne, `opacity`, `1`));
    } else Cm(ne, `opacity`, `0`);
  }
  function ut(e) {
    let t = P.mine;
    if (t)
      return (
        (t.shovedAge >= 0 && t.shovedAge < 2.2
          ? e.find((e) => !e.isMine && e.seat === t.shovedBy)
          : void 0) ??
        e.find((e) => !e.isMine && dm(e, t)) ??
        e.find((e) => !e.isMine && e.shovedBy === t.seat && e.shovedAge >= 0 && e.shovedAge < 1.2)
      );
  }
  function dt(e, t, r) {
    let i = Math.max(s ? 1 : 0.85, Math.min(1.3, 11 / r));
    (Cm(e.root, `display`, oh.z < 1 && !(s && (n.width < n.height || n.height <= 600)) ? `` : `none`),
      Cm(
        e.root,
        `transform`,
        `translate(${(((oh.x + 1) / 2) * n.width).toFixed(1)}px, ${(((1 - oh.y) / 2) * n.height).toFixed(1)}px) translate(-50%, -100%) scale(${i.toFixed(3)})`,
      ),
      Cm(e.root, `--paint`, rd(t.paint)),
      wm(e.name, t.name),
      wm(e.rest, ``),
      Tm(e.root, `is-lead`, !1),
      Tm(e.root, `is-speaking`, _m.has(t.entity)),
      Tm(e.root, `is-winding`, !1));
  }
  function ft(e, t) {
    let { width: r, height: i } = n,
      o = 0,
      c = ({ entity: e }) => {
        let t = le.get(e);
        return t !== void 0 && t.isShown && P.clock - t.cameAt < rh;
      },
      l = [...P.cars].sort(
        (n, r) =>
          Number(_m.has(r.entity)) - Number(_m.has(n.entity)) ||
          Number(c(r)) - Number(c(n)) ||
          Number(r === t) - Number(n === t) ||
          n.position.distanceToSquared(e.position) - r.position.distanceToSquared(e.position),
      ),
      u = P.mine !== void 0 && P.mine !== null && P.mine.mode === na.Lifted,
      d = ut(l);
    d && l.unshift(...l.splice(l.indexOf(d), 1));
    let f = P.mine,
      p = f ? f.position.distanceTo(e.position) : 0;
    f &&
      sh
        .copy(f.position)
        .setY(f.position.y + 0.9)
        .project(e);
    let h = f ? 1.5 / (p * Math.tan((e.fov * Math.PI) / 360)) : 0,
      g = r < i,
      _ = (s ? 0.96 - (2 * a.footTop) / i : g ? -0.26 : -0.48) + (u ? 0.28 : 0),
      v = s ? (2 * a.footHalf) / r + 0.05 : g ? 0.9 : 0.5;
    for (let n of l) {
      if (n.isMine && !P.isLined) {
        let e = le.get(n.entity);
        e && Cm(e.root, `display`, `none`);
        continue;
      }
      let a = le.get(n.entity);
      if (!a) {
        let e = xm(`chase-tag`, m);
        eh(e);
        let t = xm(`chase-tag-name`, e);
        ((a = {
          root: e,
          name: xm(`chase-name`, t, `span`),
          rest: xm(`chase-tag-rest`, t, `span`),
          wide: 0,
          isShown: !1,
          settledAt: P.clock,
          cameAt: 0,
          x: NaN,
          pace: 0,
        }),
          le.set(n.entity, a),
          ue.set(t, a),
          de.observe(t, { box: `border-box` }));
      }
      (oh.copy(n.position), (oh.y += 2.7));
      let c = oh.distanceTo(e.position);
      if ((oh.project(e), P.isLined)) {
        dt(a, n, c);
        continue;
      }
      let l = _m.has(n.entity),
        y =
          oh.z < 1 &&
          Math.abs(oh.x) < 0.97 &&
          oh.y > -0.62 &&
          oh.y < 0.97 &&
          c < (l ? th : n === t ? 130 : 62),
        b = Math.max(n === d ? 1.4 : s ? 1 : 0.62, Math.min(1.15, 17 / c + 0.42)),
        x = s ? Math.max(i, 410) : i,
        S = Math.max(x * (n === t ? 0.12 : 0.06), a.wide / 2 + (l ? x * 0.037 : 0)) * b,
        C = Math.max(S, Math.min(r - S, ((oh.x + 1) / 2) * r)),
        w = ((1 - oh.y) / 2) * i,
        T = x * 0.045 * b,
        E = g && !s ? oh.y > 0.45 && Math.abs(oh.x - 0.32) < 0.65 : oh.y > 0.5 && Math.abs(oh.x) < 0.42,
        D = P.clock < _e && (E || (C + S > ve.left && C - S < ve.right && w > ve.top && w - T < ve.foot)),
        O = s && ((1 + oh.y) / 2) * i < dh && Math.abs(oh.x) > v,
        k = D || O || (oh.y < _ && Math.abs(oh.x) < v),
        j = n.shovedBy === P.mine?.seat ? n.blowAge : P.mine?.shovedBy === n.seat ? P.mine.blowAge : -1,
        ee =
          f != null &&
          n !== d &&
          !l &&
          c > p &&
          Math.abs(oh.y - sh.y) < h &&
          Math.abs(oh.x - sh.x) < (h * 1.7 * i) / r,
        te =
          y &&
          !k &&
          !ee &&
          !(j >= 0 && j < 0.5) &&
          (l ||
            (d
              ? n === d
              : n === t || n.mode === na.Lifted || n.slamAge < Tr.windUp + 0.15 || (!u && o++ < 1))),
        ne = a.isShown ? S : S * ih,
        M = !ge.some(
          (e, t) =>
            (n !== d || t === 0) &&
            Math.abs(e.left - C) < e.half + ne &&
            w > e.top - e.tall &&
            w - T < e.top,
        );
      (A > 0 && !Number.isNaN(a.x) && (a.pace += ((oh.x - a.x) / A - a.pace) * Math.min(1, A * 10)),
        (a.x = oh.x));
      let re = Math.abs(oh.x + a.pace * 1) < 0.97,
        N = te && M && (a.isShown || n === d || l || re);
      (N === a.isShown || a.settledAt > P.clock) && (a.settledAt = P.clock);
      let ie = !y || !M || D || (j >= 0 && j < 0.5);
      ((ie || P.clock - a.settledAt > (a.isShown ? rh : nh)) &&
        (a.isShown || (a.cameAt = P.clock), (a.isShown = N && !ie), (a.settledAt = P.clock)),
        a.isShown
          ? (ge.push({ left: C, top: w, tall: T, half: S }),
            Cm(a.root, `display`, ``),
            Cm(
              a.root,
              `transform`,
              `translate(${C.toFixed(1)}px, ${w.toFixed(1)}px) translate(-50%, -100%) scale(${b.toFixed(3)})`,
            ),
            Cm(a.root, `--paint`, rd(n.paint)),
            wm(a.name, n.name),
            wm(a.rest, n === t && n !== d ? ` is closest` : ``),
            Tm(a.root, `is-lead`, n === t),
            Tm(a.root, `is-speaking`, l),
            Tm(a.root, `is-winding`, n === d || n.slamAge < Tr.windUp + 0.15))
          : Cm(a.root, `display`, `none`));
    }
    for (let [e, t] of le)
      P.cars.some((t) => t.entity === e) ||
        (de.unobserve(t.name.parentElement), t.root.remove(), le.delete(e));
  }
  function pt(e, t) {
    let r = P.mine;
    v = (t || (r && r.share > 0)) && P.phase === fa.Storm ? fh : Math.max(0, v - A);
    let i = !!r && v > 0 && r.run >= 1 && r.mode !== na.Lifted;
    ge.length = 0;
    let o = n.width < n.height,
      l = o ? n.width * 0.019 : Math.min(n.width / 100, n.height * 0.0178),
      d = o ? n.height * (s ? 0.09 : 0.13) : l * 6.4;
    if (
      (s
        ? ge.push({ left: a.boardLeft, top: a.boardFoot, tall: a.boardFoot, half: a.boardHalf })
        : ge.push({
            left: l * 10,
            top: d + l * c.length * 2.4,
            tall: d + l * c.length * 2.4,
            half: l * 8.2,
          }),
      Cm(h, `display`, i ? `` : `none`),
      !i || !r)
    )
      return;
    (oh.copy(r.position), (oh.y += 4.5), oh.project(e));
    let f = 1 - v / fh,
      p = P.clock < _e + 0.5,
      m = P.stormClock > 169.5,
      b = ((oh.x + 1) / 2) * n.width,
      x = ((1 - oh.y) / 2 - f * 0.06) * n.height;
    if (o) {
      x = Math.max(x, d + l * ((m ? 16 : 10.5) + (p ? 6 : 0)));
      let e = h.offsetWidth * 0.65 + l,
        t = ge[0];
      (t && x - l * 5 < t.top && (b = Math.max(b, t.left + t.half + e)), (b = Math.min(b, n.width - e)));
    } else x = Math.max(x, (p ? 0.36 : m ? 0.33 : 0.2) * n.height, a.clockFoot + a.runTall + 2);
    (ge.push({ left: b, top: x, tall: n.height * 0.1, half: n.height * 0.12 }),
      Cm(h, `transform`, `translate(${b.toFixed(1)}px, ${x.toFixed(1)}px) translate(-50%, -100%)`));
    let S = Math.min(
        ...P.cars.map((e) => (e.shovedAge >= 0 && (e === r || e.shovedBy === r.seat) ? e.shovedAge : 9)),
      ),
      C = Te !== `` && u.dataset.tone !== im.Last;
    (Cm(h, `opacity`, C ? `0` : ((1 - f * f) * Math.max(0, Math.min(1, (S - 1.2) * 4))).toFixed(2)),
      Cm(h, `--paint`, rd(r.paint)),
      wm(g, `+${Math.floor(r.run)}`));
    let w = t ? 1 : r.share >= 0.5 ? 2 : r.share > 0 ? 3 : y;
    y = w;
    let T = rr(r.distance);
    (wm(_, w === 1 ? `Closest` : w === 2 ? `2nd` : `3rd`),
      Em(h, `times`, w === 1 ? String(T) : `place`),
      Em(h, `rank`, String(w)));
  }
  function mt(e) {
    oh.set(P.storm.x, 12, P.storm.z).applyMatrix4(e.matrixWorldInverse);
    let t = Math.tan((e.fov * Math.PI) / 360) * e.aspect,
      n = oh.z > -1 || Math.abs(oh.x) - 14 > -oh.z * t;
    ((k = n && P.phase === fa.Storm && P.mine?.mode !== na.Lifted ? k + A : 0),
      Tm(O, `is-in`, k > 0.5),
      n && Em(O, `side`, oh.x < 0 ? `left` : `right`));
  }
  return {
    step(e, n, r, i, a) {
      ((s = r), (A = i), Tm(t, `is-touch`, s), wm(D, s ? `Boost` : `Shift`));
      let o = P.closest,
        c = P.mine;
      (ct(), lt(o));
      let u = o ? String(rr(o.distance)) : ``;
      (Em(j, `lit`, u), Cm(j, `--lead`, o ? rd(o.paint) : `transparent`));
      let f = !!c && o === c;
      (pt(e, f), ft(e, o), mt(e));
      let p = P.phase === fa.Storm,
        m = Math.max(0, 180 - Math.max(0, P.stormClock));
      (wm(l, lm(m)), tt(m));
      let g = p && m <= 10;
      (Tm(l, `is-last`, g),
        Tm(t, `is-ending`, g),
        Tm(l, `is-near`, p && !g && m <= 30),
        Tm(t, `is-over`, P.phase === fa.Over),
        o && p && o.seat !== ye && ((ye = o.seat), gm({ kind: pm.Lead, seat: o.seat, by: -1 })),
        Tm(C, `is-mine`, f));
      let _ = !c || !p || c.mode === na.Lifted ? 0 : f ? 1 : c.share >= 0.5 ? 2 : c.share > 0 ? 3 : 0;
      (Em(C, `rank`, String(_)),
        c && (Cm(C, `--paint`, rd(c.paint)), Tm(C, `is-pale`, it(rd(c.paint)))),
        _ && (!x || _ < x) && (h.classList.remove(`is-up`), h.offsetWidth, h.classList.add(`is-up`)),
        (x = _));
      let v = P.cars.filter(
          (e) => e !== c && e.mode !== na.Lifted && !e.isTumbling && c && e.distance < c.distance,
        ).length,
        y = c ? c.position.y - ga(c.position.x, c.position.z) : 0,
        S = !!c && (c.mode === na.Lifted || (c.mode === na.Air && (b || (!f && y > 5))));
      if (
        ((b = S),
        wm(
          w,
          !c || S
            ? ``
            : f
              ? `Closest`
              : c.share >= 0.5
                ? uh(1)
                : c.share > 0
                  ? uh(2)
                  : uh(Math.max(P.phase === fa.Storm ? 3 : 1, v)),
        ),
        wm(T, c ? (S ? `${Math.max(1, Math.round(y))} m up` : `${Math.round(c.distance)} m`) : ``),
        c)
      ) {
        let e = Math.min(1, c.slamAge / Tr.cooldown);
        (Cm(ae.fill, `transform`, `scaleX(${e.toFixed(3)})`),
          Tm(ae.tool, `is-ready`, e >= 1),
          Cm(se.fill, `transform`, `scaleX(${c.boost.toFixed(3)})`),
          Tm(se.tool, `is-ready`, c.boost > 0.3));
      }
      Tm(E, `is-in`, c?.mode === na.Lifted && c.modeAge > 0.35 && !c.isBoosting);
      let O = !!n && n.line !== pr.Off;
      if (
        (Tm(t, `is-lined`, O),
        (ie = !O && P.phase !== fa.Over && (ie || a)),
        Cm(N.tool, `display`, ie ? `none` : ``),
        nt(n && !O ? um(P.phase, n.startedAt - P.clock, et) : void 0),
        (P.clock > _e || _e > P.clock + 10) && Tm(d, `is-in`, !1),
        P.phase === fa.Over && be !== P.seed)
      ) {
        be = P.seed;
        let e = [...P.cars].sort((e, t) => t.told - e.told),
          t = e[0];
        (pe.replaceChildren(t ? Ce(t.seat) : ``, t?.isMine ? ` win` : ` wins`),
          me.replaceChildren(),
          me.style.setProperty(`--rows`, String(e.length)));
        for (let n of e) {
          let e = xm(`chase-over-row`, me);
          ((xm(`chase-over-rank`, e).textContent = String(me.children.length)),
            (xm(`chase-over-name`, e).textContent = n.isMine ? `You` : n.name));
          let r = xm(`chase-over-bar`, e);
          ((r.style.background = rd(n.paint)),
            r.style.setProperty(`--share`, String(n.told / Math.max(1, t?.told ?? 1))),
            (xm(`chase-over-time`, e).textContent = String(Math.floor(n.told))),
            e.classList.toggle(`is-mine`, n.isMine));
        }
        (he.disconnect(), he.observe(fe));
      }
      P.phase !== fa.Over && (be = -1);
    },
    dispose() {
      (rt(), r.disconnect(), o.disconnect(), de.disconnect(), he.disconnect(), t.remove());
    },
  };
}
var mh = typeof location < `u` && new URLSearchParams(location.search).has(`held`),
  hh = new WeakMap();
function gh(e) {
  if (mh)
    for (let t of document.querySelectorAll(`.chase, .line`))
      for (let n of t.getAnimations({ subtree: !0 })) {
        let t = hh.get(n);
        t === void 0 && (hh.set(n, (t = e)), n.pause());
        let r = (e - t) * 1e3;
        r >= Number(n.effect?.getComputedTiming().endTime ?? 0) ? n.finish() : (n.currentTime = r);
      }
}
function _h({ isDriving: e }) {
  return (
    xa(() => {
      if (!e || !(`wakeLock` in navigator)) return;
      let t = !1,
        n,
        r = async () => {
          if (!(document.visibilityState !== `visible` || (n && !n.released)))
            try {
              let e = await navigator.wakeLock.request(`screen`);
              t ? e.release() : (n = e);
            } catch {}
        },
        i = () => void r();
      return (
        i(),
        document.addEventListener(`visibilitychange`, i),
        () => {
          ((t = !0), document.removeEventListener(`visibilitychange`, i), n?.release());
        }
      );
    }, [e]),
    null
  );
}
var vh = `too-close-truck`,
  yh;
function bh() {
  try {
    let e = JSON.parse(localStorage.getItem(vh) ?? `null`);
    if (e && typeof e == `object`) return e;
  } catch {}
  return {};
}
var xh = () => (yh ??= bh());
function Sh() {
  let { body: e, paint: t } = xh();
  return { body: vr(gr, e), paint: vr(Cn, t) };
}
function Ch({ kind: e, id: t }) {
  yh = { ...xh(), [e]: t };
  try {
    localStorage.setItem(vh, JSON.stringify(yh));
  } catch {}
}
function wh() {
  let e = oe(),
    t = se(pn);
  return (
    xa(() => {
      let n = t && hi(e);
      if (!n) return;
      let { body: r, paint: i } = Sh();
      (r >= 0 && r !== n.body && w(e, cp.commands.chooseBody, { body: r }),
        i >= 0 && i !== n.paint && w(e, cp.commands.choosePaint, { paint: i }));
    }, [t, e]),
    null
  );
}
function Th() {
  let e = oe(),
    t = ee((e) => e.shadersCompiled);
  return (
    xa(() => {
      t && w(e, ir.commands.pageShows, {});
    }, [t, e]),
    null
  );
}
var Eh = ({ x: e, y: t }) => (t < -0.5 && -t > Math.abs(e) ? -1 : 1);
function eg(e) {
  let t,
    n,
    r = (r) => {
      (clearTimeout(n), (n = void 0), (t = void 0), e(!1, r));
    };
  return {
    press() {
      (n !== void 0 && r(!1), t === void 0 && ((t = Date.now()), e(!0, !1)));
    },
    letGo(e = !1) {
      if (t === void 0) return;
      let i = t + 120 - Date.now();
      e || i <= 0 ? r(e) : (n ??= setTimeout(() => r(!1), i));
    },
  };
}
function tg(e) {
  let t = Ca(() => eg((t, n) => (n ? T(e, !1, { canceled: !0 }) : T(e, t))), [e]);
  return (xa(() => () => t.letGo(!0), [t]), t);
}
function ng(e) {
  let t = tg(e),
    n = wa(-1 / 0);
  xa(() => {
    let e = () => t.letGo(!0);
    return (
      window.addEventListener(`blur`, e),
      document.addEventListener(`visibilitychange`, e),
      () => {
        (window.removeEventListener(`blur`, e), document.removeEventListener(`visibilitychange`, e));
      }
    );
  }, [t]);
  let r = (e) => {
    ((n.current = performance.now()), t.letGo(e));
  };
  return {
    around: {
      onPointerDown: ({ target: e, pointerId: n }) => {
        (t.press(), e.setPointerCapture(n));
      },
      onPointerUp: () => r(!1),
      onPointerCancel: () => r(!0),
    },
    onPress: () => {
      performance.now() - n.current < 700 || (t.press(), t.letGo());
    },
  };
}
var rg = (e) => {
  let t = S(e);
  return t ? y(e, t, bn)[0] : void 0;
};
function ig(e) {
  let t = rg(e),
    n = t?.get(bn);
  if (!n) return null;
  let r = Cn.map(() => ``);
  for (let n of e.query(Sn)) {
    let { paint: e, name: i, isPerson: a } = n.get(bn);
    n !== t && a && (r[e] = i || `somebody`);
  }
  return { body: n.body, paint: n.paint, wearers: r };
}
var ag = (e) => {
    let t = rg(e);
    return t ? Math.sign(Math.round(x(t, Ci.inputs.steer))) : 0;
  },
  og = (e) => {
    let t = rg(e);
    return t ? Number(x(t, Ci.inputs.slamRight)) - Number(x(t, Ci.inputs.slamLeft)) : 0;
  };
function sg(e, t) {
  let n = wa(e),
    r = wa(t);
  ((r.current = t),
    xa(() => {
      (e !== n.current && e !== 0 && r.current(e), (n.current = e));
    }, [e]));
}
function cg(e, t, n, r) {
  for (let i = 1; i < n; i++) {
    let a = (((e + t * i) % n) + n) % n;
    if (r(a)) return a;
  }
  return e;
}
function lg() {
  let e = oe(),
    t = wa({}),
    n = ba(
      async (n, r) => {
        t.current[n] = r;
        let { status: i } = await (n === `paint`
          ? w(e, cp.commands.choosePaint, { paint: r })
          : w(e, cp.commands.chooseBody, { body: r }));
        t.current[n] === r && delete t.current[n];
        let a = (n === `paint` ? Cn : gr)[r];
        i === `accepted` && a && Ch(a);
      },
      [e],
    ),
    r = ba(
      (r, i) => {
        let a = ig(e);
        if (!a) return;
        let o = t.current[r] ?? a[r],
          s = cg(o, i, (r === `paint` ? Cn : gr).length, (e) => r === `body` || !a.wearers[e]);
        s !== o && n(r, s);
      },
      [e, n],
    );
  return { truck: se(ig), ask: n, step: r };
}
function ug({ paint: e, wearers: t }) {
  let n = Sh().paint;
  return n < 0 || n === e || !t[n]
    ? null
    : to(`p`, {
        className: `paints-say`,
        role: `status`,
        children: [
          ea(n).name,
          ` is taken. `,
          to(`span`, { children: [`You're `, ea(e).name.toLowerCase(), ` this match.`] }),
        ],
      });
}
function dg() {
  let { truck: e, ask: n, step: r } = lg();
  if ((sg(se(ag), (e) => r(`body`, e)), sg(se(og), (e) => r(`paint`, e)), !e)) return null;
  let { body: i, paint: a, wearers: o } = e;
  return to(`div`, {
    className: `truck`,
    children: [
      to(`div`, {
        className: `truck-body`,
        role: `group`,
        'aria-label': `Truck`,
        children: [
          eo(t, {
            className: `truck-turn`,
            label: `Last truck`,
            onPress: () => r(`body`, -1),
            children: eo(`span`, { className: `truck-arrow is-back` }),
          }),
          eo(`span`, { className: `truck-name`, role: `status`, children: er(i).name }),
          eo(t, {
            className: `truck-turn`,
            label: `Next truck`,
            onPress: () => r(`body`, 1),
            children: eo(`span`, { className: `truck-arrow` }),
          }),
        ],
      }),
      eo(`div`, {
        className: `paints`,
        role: `group`,
        'aria-label': `Paint`,
        children: Cn.map((e, r) => {
          let i = o[r];
          return eo(
            t,
            {
              className: `paint${r === a ? ` is-mine` : ``}${i ? ` is-taken` : ``}`,
              label: i ? `${e.name}, taken by ${i}` : e.name,
              pressed: r === a,
              onPress: () => i || void n(`paint`, r),
              children: eo(`span`, { className: `paint-swatch`, style: { '--swatch': e.color } }),
            },
            e.id,
          );
        }),
      }),
      eo(ug, { paint: a, wearers: o }),
    ],
  });
}
function fg(e) {
  let t = vn(e)?.get(hr);
  if (!t || t.line === pr.Off) return null;
  let n = S(e),
    r = n && y(e, n, bn)[0]?.get(bn)?.seat,
    i = e
      .query(Sn)
      .map((e) => ({ car: e, ...e.get(bn) }))
      .filter((e) => e.isPerson)
      .sort((e, t) => e.seat - t.seat)
      .map(({ car: e, seat: t, name: n, paint: i }) => ({
        car: e,
        seat: t,
        name: n,
        paint: i,
        isMine: t === r,
      })),
    a = i.find((e) => e.isMine),
    { isQuick: o, quick: s, hasDrivers: c } = t;
  return {
    people: i,
    host: i.length > 1 ? t.starter : -1,
    paint: rd(a?.paint ?? 0),
    isQuick: o,
    quick: s,
    hasDrivers: c,
    searched: sr(s) ? Math.max(0, Math.floor(b(e) - t.searchedAt)) : 0,
    maker: i.find((e) => e.seat === t.starter && !e.isMine)?.name ?? null,
  };
}
function pg() {
  let { around: e, onPress: n } = ng(Ci.inputs.horn);
  return eo(`span`, {
    className: `line-horn`,
    ...e,
    children: eo(t, { className: `line-button`, onPress: n, children: `Horn` }),
  });
}
var mg = [
  [`W A S D`, `Drive`],
  [`Q E`, `Slam left, right`],
  [`Space`, `Slide`],
  [`Shift`, `Boost`],
  [`H`, `Horn`],
];
function hg() {
  let e = [...tm.name],
    t = tm.name.indexOf(` `) + 1;
  return eo(`h1`, {
    'aria-label': tm.name,
    children: e.map((e, n) =>
      eo(`span`, { 'aria-hidden': !0, style: { '--up': Math.max(0, n - t) }, children: e }, n),
    ),
  });
}
function gg({ person: { car: e, name: t, paint: n, isMine: r }, isHost: i }) {
  let o = ae(se(ba((t) => ct(t, e), [e])));
  return to(`li`, {
    className: `line-row${r ? ` is-mine` : ``}${o ? ` is-speaking` : ``}`,
    style: { '--paint': rd(n) },
    children: [
      eo(`span`, { className: `line-row-name`, children: t }),
      eo(`span`, { className: `line-row-speaks`, children: eo(a, { name: `mic` }) }),
      i ? eo(`span`, { className: `line-row-host`, children: `Host` }) : null,
    ],
  });
}
var _g = {
    play: `M3 1v18l17-9z`,
    people: `M7 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM0 19c0-5 3-7.5 7-7.5s7 2.5 7 7.5zM15 3a3.4 3.4 0 1 0 0 6.8A3.4 3.4 0 0 0 15 3zM16 19h5c0-4.600-2.300-7-6-7-.5 0-.9 0-1.300.1C15.300 13.700 16 16 16 19z`,
    cross: `M3 1 1 3l7 7-7 7 2 2 7-7 7 7 2-2-7-7 7-7-2-2-7 7z`,
  },
  vg = ({ of: e }) =>
    eo(`svg`, {
      className: `line-mark`,
      viewBox: e === `people` ? `0 0 21 20` : `0 0 20 20`,
      'aria-hidden': !0,
      children: eo(`path`, { d: _g[e] }),
    }),
  yg = ({ says: e, children: t }) =>
    to(`div`, { className: `line-choice`, children: [t, eo(`span`, { children: e })] }),
  bg = ({ quick: e, searched: t }) =>
    to(`p`, {
      className: `line-wait line-search`,
      role: `status`,
      children: [
        e === gn.Stopping
          ? `Leaving the queue`
          : e === gn.Found
            ? `Match found, joining`
            : `Finding players`,
        ` `,
        to(`b`, { children: [Math.floor(t / 60), `:`, String(t % 60).padStart(2, `0`)] }),
      ],
    }),
  xg = 1500;
function Sg({ quick: e, searched: n, maker: r, hasDrivers: i, isPrivate: a, setPrivate: o }) {
  let s = oe(),
    [c, l] = Ta(!1),
    u = async () => {
      l(!0);
      let { status: e } = await w(s, em.commands.search, {});
      e === `accepted` ? setTimeout(() => l(!1), xg) : l(!1);
    };
  return sr(e) || c
    ? to(Ea, {
        children: [
          eo(bg, { quick: e, searched: n }),
          r || e === gn.Found || e === gn.Stopping
            ? null
            : to(t, {
                className: `line-button`,
                onPress: () => void w(s, em.commands.cancel, {}),
                children: [eo(vg, { of: `cross` }), ` Cancel`],
              }),
        ],
      })
    : r
      ? eo(yg, {
          says: i ? `computer drivers fill the open cars` : `no computer drivers`,
          children: to(`p`, {
            className: `line-wait`,
            children: [`Waiting for `, eo(`span`, { className: `line-name`, children: r }), ` to start`],
          }),
        })
      : a || e === gn.None
        ? to(Ea, {
            children: [
              eo(yg, {
                says: i ? `computer drivers fill the open cars` : `only who is here`,
                children: to(t, {
                  className: `line-button is-start`,
                  onPress: () => void w(s, _n.commands.start, {}),
                  children: [eo(vg, { of: `play` }), ` `, a ? `Start private match` : `Start round`],
                }),
              }),
              eo(yg, {
                says: `\xA0`,
                children: to(t, {
                  className: `line-button is-small line-switch${i ? ` is-on` : ``}`,
                  onPress: () => void w(s, _n.commands.drivers, { isOn: !i }),
                  children: [`Computer drivers `, eo(`b`, { children: i ? `On` : `Off` })],
                }),
              }),
              a
                ? eo(yg, {
                    says: `\xA0`,
                    children: eo(t, {
                      className: `line-button is-small`,
                      onPress: () => o(!1),
                      children: `Back`,
                    }),
                  })
                : null,
            ],
          })
        : to(Ea, {
            children: [
              eo(yg, {
                says: e === gn.Failed ? `no match that time` : `with other players`,
                children: to(t, {
                  className: `line-button is-start`,
                  onPress: () => void u(),
                  children: [eo(vg, { of: `play` }), ` `, e === gn.Failed ? `Try again` : `Quick play`],
                }),
              }),
              eo(yg, {
                says: `with friends`,
                children: to(t, {
                  className: `line-button is-small`,
                  onPress: () => o(!0),
                  children: [eo(vg, { of: `people` }), ` Private match`],
                }),
              }),
            ],
          });
}
var Cg = 4;
function wg({ isTouch: e }) {
  oe();
  let n = se(fg),
    r = O(),
    [i, a] = Ta(!1),
    o = !n || sr(n.quick);
  if (
    (xa(() => {
      o && a(!1);
    }, [o]),
    !n)
  )
    return null;
  let { isQuick: s, quick: c, hasDrivers: l, searched: u, maker: d, paint: f, people: p, host: m } = n,
    h = !s && p.length < 12 && (r || !1),
    g = Math.max(Cg, p.length + +!!h),
    _ = g - (h ? 2 : 1),
    y = {
      '--rows': g,
      '--pairs': Math.ceil(g / 2),
      '--rest': _,
      '--halves': Math.ceil(_ / 2),
      '--thirds': Math.ceil(_ / 3),
    };
  return to(`div`, {
    className: `line${e ? ` is-touch` : ``}`,
    style: { '--paint': f },
    children: [
      eo(hg, {}),
      eo(`p`, {
        className: `line-rule`,
        children: `The closest car scores most. Too close and it takes you.`,
      }),
      to(`div`, {
        className: `line-yard`,
        children: [
          to(`p`, {
            className: `line-count`,
            children: [i ? `Private lobby, players` : `Players`, ` `, p.length, `/`, 12],
          }),
          to(`ul`, {
            className: `line-crew${g > (e ? 5 : 7) ? ` is-many` : ``}`,
            style: y,
            children: [
              p.map((e) => eo(gg, { person: e, isHost: e.seat === m }, e.car)),
              Array.from({ length: g - p.length }, (e, n) =>
                n === 0 && h
                  ? eo(
                      `li`,
                      {
                        className: `line-row is-ask`,
                        children: to(t, {
                          className: `line-ask`,
                          onPress: () => void v(),
                          children: [
                            eo(`span`, { className: `line-plus`, children: `+` }),
                            ` Invite friends`,
                          ],
                        }),
                      },
                      `ask`,
                    )
                  : eo(`li`, { className: `line-row is-open`, children: `Open` }, n),
              ),
            ],
          }),
          eo(dg, {}),
        ],
      }),
      to(`div`, {
        className: `line-does`,
        children: [
          s
            ? eo(`p`, { className: `line-wait`, role: `status`, children: `Waiting for players` })
            : eo(Sg, { quick: c, searched: u, maker: d, hasDrivers: l, isPrivate: i, setPrivate: a }),
          e ? eo(pg, {}) : null,
        ],
      }),
      e
        ? null
        : eo(`dl`, {
            className: `line-keys`,
            children: mg.map(([e, t]) =>
              to(`div`, { children: [eo(`dt`, { children: e }), eo(`dd`, { children: t })] }, e),
            ),
          }),
    ],
  });
}
var { boost: Tg, drift: Eg, horn: e_, slamLeft: t_, slamRight: n_, steer: r_, throttle: i_ } = Ci.inputs,
  a_ = (e) => {
    let t = S(e);
    return t ? y(e, t, yr)[0]?.get(yr) : void 0;
  },
  o_ = (e) => a_(e)?.mode === na.Lifted,
  s_ = (e) => Math.round((a_(e)?.boost ?? 1) * 20) / 20,
  c_ = (e) => {
    let t = a_(e)?.slamAt ?? -1;
    return t < 0 ? 0 : Math.max(0, Math.ceil((t + Tr.cooldown - b(e)) * 10) / 10);
  },
  l_ = (e) => vn(e)?.get(hr)?.phase === fa.Ready;
function u_() {
  let e = se(l_),
    [t, n] = Ta(!1);
  return (
    xa(() => {
      if (t) return;
      let r = () => n(!0);
      return e
        ? r()
        : (window.addEventListener(`pointerdown`, r), () => window.removeEventListener(`pointerdown`, r));
    }, [e, t]),
    t
  );
}
function d_() {
  let e = se(o_),
    t = se(s_),
    n = se(c_);
  E(Ci.actions.slam, {
    onPress: () => {
      P.mine &&
        (function (e) {
          (T(e, !0), window.setTimeout(() => T(e, !1), 120));
        })(fm(P.mine, P.cars) < 0 ? t_ : n_);
    },
  });
  let r = tg(e_);
  return (
    E(Ci.actions.honk, { onPress: r.press, onRelease: ({ canceled: e }) => r.letGo(e) }),
    to(Ea, {
      children: [
        eo(d, {
          input: Tg,
          row: !0,
          children: eo(`span`, { className: `thumb-boost`, style: { '--left': t }, children: `Boost` }),
        }),
        eo(d, {
          input: Ci.actions.slam,
          row: !0,
          disabled: e || n > 0,
          cooldown: { seconds: Tr.cooldown, remainingSeconds: n },
        }),
        eo(d, { input: Eg, row: !0, disabled: e }),
      ],
    })
  );
}
function f_() {
  let e = u_(),
    [t, n] = Ta(1);
  (xa(() => T(i_, e ? t : 0), [e, t]),
    xa(
      () => () => {
        (T(i_, 0), T(r_, 0));
      },
      [],
    ));
  let r = ba((e) => {
    (T(r_, e.x), n(Eh(e)));
  }, []);
  return eo(s, { label: `Steer`, className: `thumb-stick`, onSteer: r });
}
function p_({ isTouch: e, isDriving: t }) {
  return to(Ea, {
    children: [
      eo(p, { buttons: { layout: f.Arc, primary: Tg, className: `thumb-arc`, hidden: !t || !e } }),
      e && t ? to(Ea, { children: [eo(f_, {}), eo(d_, {})] }) : null,
    ],
  });
}
function m_({ isTouch: e }) {
  let { isFullscreen: t } = j();
  return (
    xa(() => {
      e && t && screen.orientation?.lock?.(`landscape`).catch(() => {});
    }, [e, t]),
    null
  );
}
function h_(e) {
  let t = vn(e)?.get(hr);
  return !!t && t.line === pr.Off && t.phase !== fa.Over;
}
function g_() {
  let e = wa(void 0),
    t = ba((t) => {
      (e.current?.dispose(), (e.current = t ? ph(t) : void 0));
    }, []),
    n = (function () {
      let e = A();
      return ne() === o.Touch && e;
    })();
  xa(() => {
    let e = ({ detail: e }) => {
      e > 0 && document.activeElement instanceof HTMLButtonElement && document.activeElement.blur();
    };
    return (window.addEventListener(`click`, e), () => window.removeEventListener(`click`, e));
  }, []);
  let r = oe(),
    a = se(h_);
  k(a);
  let s = wa(0);
  return (
    va(({ camera: t }) => {
      ((s.current += P.delta),
        (ti.isBare && s.current > 0 && s.current < 0.022) ||
          (e.current?.step(
            t,
            vn(r)?.get(hr),
            n,
            s.current,
            !n &&
              (function (e) {
                let t = dn(e);
                return !!t && (x(t, Ci.inputs.throttle) !== 0 || x(t, Ci.inputs.steer) !== 0);
              })(r),
          ),
          (s.current = 0),
          gh(b(r))));
    }),
    to(i, {
      children: [
        eo(wh, {}),
        eo(Th, {}),
        eo(bm, {}),
        eo(`div`, { ref: t, style: { position: `absolute`, inset: 0, pointerEvents: `none` } }),
        eo(wg, { isTouch: n }),
        eo(rm, { isTouch: n }),
        eo(p_, { isTouch: n, isDriving: a }),
        eo(_h, { isDriving: n && a }),
        eo(m_, { isTouch: n }),
      ],
    })
  );
}
var __ =
    'const e=-1.36,t=1.32,n={skin:0,bolted:1,pane:2,wheel:3},r={none:0,number:1,plate:2,name:3},i=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function a(n,r,a){let o=e=>{let t=a-e;return Math.exp(-((t/(t>0?.85:.34))**2))*Math.exp(-((Math.max(0,r-.42-Math.max(0,t)*.22)/.36)**2))};return Math.max(o(e)*.95,o(t)*.95,i(.92,.36,r)*.8,i(1.7,2.1,a)*i(1.35,.5,r)*.85)}const o=(n,r,a)=>1-i(.54,.5,Math.min(Math.hypot(r-.45,a-e),Math.hypot(r-.45,a-t)))*i(.9,.86,Math.abs(n))*.86;function s(e,t,s){let c={position:[],normal:[],uv:[],tone:[],make:[],ink:[]},l=[],u=0;for(let{mesh:d,order:f,part:p}of e){let{position:e,normal:m,uv:h,tone:g,make:_}=d,v=/* @__PURE__ */ new Map;for(let d=0;d<f.length;d+=3){let y=[f[d],f[d+1],f[d+2]],b=[0,0,0];for(let e of y)b[0]+=m[e*3],b[1]+=m[e*3+1],b[2]+=m[e*3+2];let x=b.map(Math.abs),S=x[0]>=Math.max(x[1],x[2])?0:x[1]>=x[2]?1:2;for(let d of y){let f=d*3+S,y=v.get(f);if(y===void 0){v.set(f,y=u++);let l=e[d*3],b=e[d*3+1],x=e[d*3+2],C=Math.round(_[d*4]/255*255),w=Math.round(_[d*4+2]/255*255),T=h[d*2],E=h[d*2+1];c.position.push(l,b,x),c.normal.push(m[d*3],m[d*3+1],m[d*3+2]);let D=S===0?[x+Math.sign(l)*.41,-b]:S===1?[x,l]:[l+.31,b+.17];c.uv.push(T,E,D[0]/1.15,D[1]/1.15);let O=g[d*4+3]/255,k=a(l,b,x),A=.04,j=[0,0,0],M=r.none,N=o(l,b,x);if(p===n.skin){let e=E*4.4,n=e>=2.45;A=1,O=(O*.6+.4)*(m[d*3]*Math.sign(l)<=.3&&b<=.93?N:1),n&&x>0&&t.gate[1]>0?(M=r.number,j=[l/t.gate[1]+.5,(b-t.gate[0])/t.gate[1]+.5,0]):e<1.45&&(M=r.number,j=[(x-t.number[0])*-Math.sign(l)/t.number[2]+.5,(b-t.number[1])/t.number[2]+.5,0])}else if(p===n.bolted){let e=Math.max(Math.abs(l)-.8,b-t.out[0],Math.abs(x)-1.95)>0||x>=t.out[1]&&b>=.64,n=C<1.5?1:C<3.5?0:C<5.5?.35:C<9.5?0:C>12.5?1:.6;k*=Math.max(+!!e,i(.75,.5,b))*n*i(.1,.5,O),O=(.35+.65*i(.05,.5,O))*N,A=C===9?1:C===1?.45:C===4||C===5?.3:(1-_[d*4+3]/255)*.18,C===10&&(M=r.plate,j=[l/.2+.5,(b-t.plate)/.125+.5,0]),w>3.5&&w<8.5&&(j=[l-s[0],b-s[1],x-s[2]])}else p===n.pane?(k*=.4,O=1,A=1,C===2&&(M=r.name,j=[l/t.name[1]+.5,(b-t.name[0])/(t.name[1]*.228)+.5,0])):(k=.42+i(.24,.42,Math.hypot(b,x))*.38,A=C===1?.2:.02);c.tone.push(p===n.skin?1:g[d*4]/255,p===n.skin?1:g[d*4+1]/255,p===n.skin?1:g[d*4+2]/255,O),c.make.push(C/255,Math.min(1,k),w/255,A),c.ink.push(j[0],j[1],j[2],p+M*8)}l.push(y)}}}let d=e=>Uint8Array.from(e,e=>Math.round(Math.min(1,Math.max(0,e))*255));return{position:new Float32Array(c.position),normal:new Float32Array(c.normal),uv:new Float32Array(c.uv),tone:d(c.tone),make:d(c.make),ink:new Float32Array(c.ink),order:u<65536?new Uint16Array(l):new Uint32Array(l)}}const c=(e,t,n)=>e.map(e=>s(e,t,n)),l=async e=>new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer());function u(e){let t=e/220;return Math.abs(t-Math.round(t))*220}let d=/* @__PURE__ */ function(e){return e[e.Pasture=0]=`Pasture`,e[e.Wheat=1]=`Wheat`,e[e.Rows=2]=`Rows`,e[e.Plowed=3]=`Plowed`,e[e.Hay=4]=`Hay`,e[e.Stubble=5]=`Stubble`,e}({});const f=1540,p=12.6,m=(e,t)=>(e%t+t)%t,h=Math.PI*2/f,g=e=>118+46*Math.sin(e*h*2+.6)+21*Math.sin(e*h*5+2.1)+8*Math.sin(e*h*13),_=e=>-372+52*Math.sin(e*h*2+3.9)+19*Math.sin(e*h*7+1)+7*Math.sin(e*h*15+2),v=e=>m(e+f/2,f)-f/2;function y(e){let t=/* @__PURE__ */ new Map;return n=>{let r=t.get(n);if(!r){let i=(e(n+1)-e(n-1))/2;r=[e(n),Math.sqrt(1+i*i)],t.size>4096&&t.clear(),t.set(n,r)}return r}}const b=y(g),x=y(_);function S(e,t){let[n,r]=b(e),[i,a]=x(t);return Math.min(Math.abs(v(t-n))/r,Math.abs(v(e-i))/a)}const C=p,w=207.4;function T(e,t){let n=function(e){let t=(e*48271+11)%0x7fffffff,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff;return n(),n(),n}(e*131+t*17+5),r=[],i=[],a=Math.floor(n()*6),o=()=>{let e=n(),t;return(t=e<.26?1:e<.47?2:e<.63?3:e<.79?4:e<.9?0:5)===a&&(t=(t+1+Math.floor(n()*4))%6),a=t,t},s=(e,t,i,a,o,s,c=0,l=0)=>r.push({x0:e,z0:t,x1:i,z1:a,crop:o,isAlongZ:s,bend:c,round:l,seed:n()}),c=1.7,l=n()<.5,u=n();if(u<.27){let e=5+Math.floor(n()*4),t=194.8/e,r=n()<.65?5+n()*9:0,i=[o(),o(),o()];for(let a=0;a<e;a++){let e=C+a*t+.7,o=e+t-1.4,c=i[(a+ +(n()<.2))%3]??1;l?s(e,C,o,w,c,!0,r):s(C,e,w,o,c,!1,r)}}else if(u<.4)s(C,C,w,w,n()<.5?0:5,l),s(14.599999999999994,14.599999999999994,205.4,205.4,n()<.7?2:1,l,0,95.4);else if(u<.66){let e=78+n()*64,t=o(),r=o();l?(s(C,C,e-3,w,t,!0),s(e+3,C,w,w,r,n()<.7),i.push({x0:e,z0:0,x1:e,z1:220})):(s(C,C,w,e-3,t,!1),s(C,e+3,w,w,r,n()<.3),i.push({x0:0,z0:e,x1:220,z1:e}))}else{let e=84+n()*52,t=80+n()*60;l?(s(C,C,e-c,w,o(),!0),s(e+c,C,w,t-c,o(),n()<.5),s(e+c,t+c,w,w,o(),n()<.5)):(s(C,C,w,e-c,o(),!1),s(C,e+c,t-c,w,o(),n()<.5),s(t+c,e+c,w,w,o(),n()<.5))}let d,f=n()<.66;for(let r=0;f&&!d&&r<8;r++){let r=n()<.5,a=r?74:62,o=r?62:74,s=n()<.5,c=n()<.5,l=17.6,u=16+n()*40,f=r?s?l:202.4-a:s?u:220-u-a,p=r?c?u:220-u-o:c?l:202.4-o,m=1/0;for(let n=0;n<=1;n+=.25)for(let r=0;r<=1;r+=.25)m=Math.min(m,S(e*220+f+a*n,t*220+p+o*r));if(m<15)continue;d={x0:f,z0:p,x1:f+a,z1:p+o,isAlongX:r,seed:n()};let h=f+a/2,g=p+o/2;i.push(r?{x0:s?0:220,z0:g,x1:h,z1:g}:{x0:h,z0:c?0:220,x1:h,z1:g})}return{fields:r,yard:d,lanes:i}}const E=[];for(let e=0;e<7;e++)for(let t=0;t<7;t++)E.push(T(t,e));function D(e,t){let n=E[m(t,7)*7+m(e,7)];if(!n)throw Error(`no square ${e}, ${t}`);return n}const O=(e,t)=>e*Math.sin(t/220*Math.PI*2),k=1024,A=/* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));function j(e){A.setFloat32(0,e);let t=A.getUint32(0),n=t>>>16&32768,r=(t>>>23&255)-127;return r<-24?n:r<-14?(n|1024>>-r-14)+((t&8388607)>>-r-1):(n|r+15<<10)+((t&8388607)>>13)}const M={[d.Pasture]:[[.068,.076,.03],[.125,.108,.046],.34],[d.Wheat]:[[.27,.185,.075],[.34,.245,.108],.96],[d.Rows]:[[.033,.055,.019],[.049,.075,.025],.74],[d.Plowed]:[[.078,.047,.03],[.108,.069,.044],0],[d.Hay]:[[.088,.102,.034],[.122,.126,.045],.1],[d.Stubble]:[[.215,.162,.09],[.275,.212,.122],.15]},N=[.15,.12,.055],P=(...e)=>new Uint32Array(new Uint8Array(e).buffer)[0]??0,F=(e,t)=>P(Math.sqrt(e[0])*255,Math.sqrt(e[1])*255,Math.sqrt(e[2])*255,t),I=F(N,130);function L(e){let[t,n,r]=M[e.crop],i=r=>t[r]*(1-e.seed)+n[r]*e.seed;return{tint:F([i(0),i(1),i(2)],r*(.86+e.seed*.28)*200),way:P(e.crop*40,e.isAlongZ?255:0,e.seed*255,e.round?255:e.bend*8)}}function R(e){let t=new Float64Array(k),n=new Float64Array(k),r=new Uint8Array(k),i=new Uint8Array(k),a=new Float64Array(k),o=new Float64Array(k);for(let s=0;s<k;s++){let c=(s+.5)/k*f,l=(e(c+1)-e(c-1))/2;t[s]=c,r[s]=Math.floor(c/220),n[s]=c-(r[s]??0)*220,i[s]=u(c)>10?0:1,a[s]=e(c),o[s]=Math.sqrt(1+l*l)}return{at:t,inside:n,square:r,isRoad:i,bank:a,stretch:o}}const z=e=>{let t=e+f/2,n=(t>=f?t-f:t)+f;return(n>=f?n-f:n)-f/2},B=(e,t)=>e>0&&t>0?-Math.hypot(e,t):-Math.max(e,t);function V(e,t,n,r,i,a,o,s,c){let l=j(60),u=j(200),d=j(-60),{fields:f,lanes:m,yard:h}=D(s.square[r]??0,c.square[a]??0),g=p,_=207.4,v=i-r,y=s.inside.slice(r,i),b=s.at.slice(r,i),x=s.bank.slice(r,i),S=s.stretch.slice(r,i),C=f.map(L),w=f.map(e=>y.map(t=>e.bend&&!e.isAlongZ?O(e.bend,t):0)),T=new Float64Array(v),E=new Int8Array(v),A=new Float64Array(v);for(let i=a;i<o;i++){let a=c.at[i]??0,o=c.inside[i]??0;T.fill(-99),E.fill(-1),A.fill(99),f.forEach((e,t)=>{let{x0:n,x1:r,z0:i,z1:a,round:s,bend:c}=e;if(s){let e=o-(i+a)/2;for(let i=0;i<v;i++){let a=s-Math.hypot((y[i]??0)-(n+r)/2,e);a<0?T[i]=Math.min(T[i]??0,-a):(T[i]=a,E[i]=t)}return}let l=c&&e.isAlongZ?O(c,o):0,u=w[t]??y;for(let e=0;e<v;e++){let s=y[e]??0,d=s-l,f=o-(u[e]??0),p=Math.max(n-d,d-r),m=Math.max(i-f,f-a),h=T[e]??0;if(-Math.max(p,m)<=h)continue;let v=B(p,m);c&&(v=Math.min(v,s-g,_-s,o-g,_-o)),v>h&&(T[e]=v,E[e]=t)}});for(let e of m){let t=e.x1-e.x0,n=e.z1-e.z0;for(let r=0;r<v;r++){let i=y[r]??0,a=Math.min(1,Math.max(0,((i-e.x0)*t+(o-e.z0)*n)/(t*t+n*n))),s=Math.abs(i-e.x0-t*a),c=Math.abs(o-e.z0-n*a);A[r]=Math.min(A[r]??0,s<1e-9||c<1e-9?Math.max(s,c):Math.hypot(s,c))}}let p=c.bank[i]??0,D=c.stretch[i]??1,M=c.isRoad[i];for(let c=0;c<v;c++){let f=y[c]??0,m=A[c]??0,g=Math.min(Math.abs(z(a-(x[c]??0)))/(S[c]??1),Math.abs(z((b[c]??0)-p))/D),_=h?B(Math.max(h.x0-f,f-h.x1),Math.max(h.z0-o,o-h.z1)):-99,v=Math.min(T[c]??0,g-9,m-2.6,-_-1.5),w=C[E[c]??-1],O=i*k+r+c;e[O*4]=j(Math.max(-60,Math.min(120,v))),e[O*4+1]=m<60?j(m):l,e[O*4+2]=g<200?j(g):u,e[O*4+3]=_>-60?j(_):d,t[O]=w&&!s.isRoad[r+c]&&!M?w.tint:I,n[O]=w?w.way:0}}}const H=2048,U=1024;function W(){let e;typeof document>`u`?e=new OffscreenCanvas(H,U):(e=document.createElement(`canvas`),e.width=H,e.height=U);let t=e.getContext(`2d`,{willReadFrequently:!0});if(!t)throw Error(`No canvas to draw the leaves on.`);let n=4242,r=()=>(n=n*16807%0x7fffffff)/0x7fffffff,i=e=>(r()-.5)*2*e,a=(e,t=r(),n=r())=>`rgb(${Math.max(2,Math.min(255,e*255))},${t*255},${n*255})`,o=(e,n,i,o,s,c,l=.4)=>{let u=Math.cos(i),d=Math.sin(i),f=r(),p=r(),m=(t,r)=>[e+t*u-r*d,n+t*d+r*u],h=m(o,0);for(let r of[1,-1]){let i=m(o*l,s*r);t.fillStyle=a(c*(r>0?1.14:.9),f,p),t.beginPath(),t.moveTo(e,n),t.quadraticCurveTo(i[0],i[1],h[0],h[1]),t.closePath(),t.fill()}},s=(e,n,r,i,o,s,c,l)=>{t.strokeStyle=a(s,c,l),t.lineWidth=o,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke()},c=(e,t,n,r,a,o,c,l)=>{let u=n;for(let n=0;n<c;n++){let d=e+Math.cos(u)*r/c,f=t+Math.sin(u)*r/c;s(e,t,d,f,Math.max(1.2,a*(1-n/c)),.2,.3,.5),e=d,t=f,u+=i(o),l(e,t,u,(n+1)/c)}},l=-Math.PI/2,u=(e,t)=>e>10&&t>10&&e<502&&t<506,d=(e,t,n,a,s,l)=>{let d=Array.from({length:5},()=>[1+Math.floor(r()*5),r()*6.28,.05+r()*.07]),f=e=>d.reduce((t,[n,r,i])=>t+Math.sin(e*n+r)*i,.78)*512*.5;for(let d=0;d<e;d++)for(let p=0;p<t;p++){let m=p/t*Math.PI*2+d*.7+i(.3),h=d/Math.max(1,e-1);c(256+i(26),256+i(26),m,f(m)*(.62+r()*.44),3.4,.2,n,(e,t,n,c)=>{if(!(c<.14))for(let d=0;d<a;d++){let a=e+i(s*1.05),d=t+i(s*1.05),f=s*(.72+r()*.5);u(a,d)&&o(a,d,n+i(1.7),f,f*l*(.7+r()*.5),.2+h*.2+c*.1+r()*.2)}})}},f={0:()=>d(4,13,11,3,19,.62),1:()=>d(4,15,12,4,14.5,.46),5:()=>d(5,20,13,5,13,.55),2:()=>{let e=(t,n,a,o,c,d)=>{let f=Math.max(3,Math.round(o/13)),p=a;for(let a=0;a<f;a++){let m=a/f,h=t+Math.cos(p)*o/f,g=n+Math.sin(p)*o/f;if(!u(h,g))return;if(s(t,n,h,g,c===0?5:5.4-m*2.4,.1+d*.12+c/3*.12+m*.24+r()*.14),t=h,n=g,p+=i(.16)+(l-p)*.03,!(c>=3))for(let i of[-1,1])r()<(c===0?.36:.62)&&e(t,n,p+i*(.45+r()*.45),(c===0?215.04*(1.04-m)**.9*Math.min(1,.4+m*3):o*.4*(1.1-m))*(.45+r()*.75)+7,c+1,d)}};for(let t=0;t<2;t++)e(256+i(8),508,l+i(.1),512*(.84+r()*.09),0,t)},3:()=>{let e=(e,t,n,i,a)=>{for(let o of[-1,1])for(let c=0;c<2;c++){let c=n+o*(.4+r()*.55),l=i*(.7+r()*.6);s(e,t,e+Math.cos(c)*l,t+Math.sin(c)*l,1.9,a+r()*.16)}};c(256,508,l+i(.05),476.16,6,.06,21,(t,n,i,a)=>{e(t,n,i,12,.1+a*.3);for(let o of[-1,1]){if(r()<.24)continue;let s=256*Math.min(1,.3+a*2.6)*(1.02-a)**.8*(.4+r()*.75);c(t,n,i+o*(.52+r()*.26),s,2.2,.035,Math.max(3,Math.round(s/5)),(t,n,r,i)=>{u(t,n)&&e(t,n,r,9*(1.2-i*.75),.07+i*.36)})}})},4:()=>{for(let e=0;e<34;e++)c(512*(.08+r()*.84),512*(.03+r()*.26),Math.PI/2+i(.3),512*(.4+r()*.38),2,.09,20,(t,n,a)=>{for(let s of[-1,1])for(let c=0;c<2;c++)u(t,n)&&o(t+i(3),n+i(3),a+s*(.3+r()*.45),23+r()*13,4.4,.2+e/34*.22+r()*.24)})},6:()=>{for(let e=0;e<150;e++){let t=e/150,n=256+i(163.84),a=512*(.35+r()*.58)*(1.06-t*.35),c=(n-256)*.6+i(102.4),d=r(),f=e=>[n+c*e*e,515-a*e];for(let e=0;e<9;e++){let[n,r]=f(e/9),[i,a]=f((e+1)/9);u(i,a)&&s(n,r,i,a,2.4*(1-e/9*.7),.16+e/9*.2+t*.12,d)}if(e%3==0)for(let e=0;e<22;e++){let[t,n]=f(.76+e/22*.24);u(t,n)&&o(t,n,l+(e%2?1:-1)*(.4+r()*.5),7+r()*5,2,.32+r()*.22)}else if(e%6==1)for(let e=0;e<13;e++){let[t,n]=f(.1+e/13*.62);u(t,n)&&o(t,n,l+(e%2?1:-1)*(.7+r()*.6),38*(1.1-e/15),8,.16+r()*.22)}}},7:()=>{for(let e=0;e<15;e++){let t=e*2.39996,n=184.32*Math.sqrt((14.5-e)/15),a=256+Math.cos(t)*n+i(16),s=256+Math.sin(t)*n*.92+i(16),c=512*(.075+r()*.06);for(let e=0;e<210;e++){let t=r()*6.283,n=c*(r()**.6+(e%7==0?.35:0)),l=a+Math.cos(t)*n*1.25,d=s+Math.sin(t)*n,f=.26-(d-s)/c*.09+e/210*.12;u(l,d)&&o(l,d,t+i(1),9+r()*6,5,f+r()*.16)}}}};for(let e=0;e<8;e++)t.save(),t.beginPath(),t.rect(e%4*512,Math.floor(e/4)*512,512,512),t.clip(),t.translate(e%4*512,Math.floor(e/4)*512),t.lineCap=`round`,f[e](),t.restore();return t.getImageData(0,0,H,U).data}function G(e){let t=[{data:new Uint8Array(e),width:H,height:U}];for(let e=t[0];e&&(e.width>1||e.height>1);e=t[t.length-1]){let n=Math.max(1,e.width>>1),r=Math.max(1,e.height>>1),i=new Uint8Array(n*r*4);for(let t=0;t<r;t++)for(let r=0;r<n;r++){let a=0,o=0,s=0,c=0;for(let n=0;n<4;n++){let i=(Math.min(e.height-1,t*2+(n>>1))*e.width+Math.min(e.width-1,r*2+(n&1)))*4,l=e.data[i+3]??0;a+=(e.data[i]??0)*l,o+=(e.data[i+1]??0)*l,s+=(e.data[i+2]??0)*l,c+=l}let l=(t*n+r)*4;c>0&&(i[l]=a/c,i[l+1]=o/c,i[l+2]=s/c),i[l+3]=c/4}t.push({data:i,width:n,height:r})}for(let e=t.length-2;e>=0;e--){let n=t[e],r=t[e+1];if(n&&r)for(let e=0;e<n.height;e++)for(let t=0;t<n.width;t++){let i=(e*n.width+t)*4;if(n.data[i+3])continue;let a=(Math.min(r.height-1,e>>1)*r.width+Math.min(r.width-1,t>>1))*4;for(let e=0;e<3;e++)n.data[i+e]=r.data[a+e]??0}}let[n]=t;if(!n)return t;for(let e=0;e<8;e++){let r=(t,n)=>{let r=t.width/4,i=t.height/2;for(let a=Math.floor(e/4)*i;a<(Math.floor(e/4)+1)*i;a++)for(let i=e%4*r;i<(e%4+1)*r;i++)n((a*t.width+i)*4+3)},i=0;r(n,e=>i+=+((n.data[e]??0)>127)),i*=(e===2?.72:1)/262144;for(let e of t.slice(1)){if(e.width/4<4)break;let t=/* @__PURE__ */ new Uint32Array(256);r(e,n=>t[e.data[n]??0]++);let n=i*(e.width/4)*(e.height/2),a=255;for(;a>1&&n>0;)n-=t[a--]??0;r(e,t=>e.data[t]=Math.min(255,(e.data[t]??0)*127.5/a))}}return t}const K=()=>G(W());function q(e,t,n,r){let i=Math.imul(e,374761393)^Math.imul(t,668265263)^Math.imul(n,873357470)^Math.imul(r,0x5f356495);return i=Math.imul(i^i>>>13,0x4bf19f61),((i^=i>>>16)>>>0)/4294967296}const J=e=>e*e*(3-2*e);function Y(e,t,n,r,i){let a=new Float64Array(n**3);for(let e=0,t=0;e<n;e++)for(let i=0;i<n;i++)for(let o=0;o<n;o++)a[t++]=q(o,i,e,r);let o=new Uint8Array(t),s=new Uint8Array(t),c=new Float64Array(t),l=new Float64Array(t);for(let e=0;e<t;e++){let r=e/t*n;o[e]=Math.floor(r),s[e]=(Math.floor(r)+1)%n,l[e]=J(r-Math.floor(r)),c[e]=1-(l[e]??0)}let u=0;for(let r=0;r<t;r++)for(let d=0;d<t;d++){let f=(o[r]??0)*n,p=(s[r]??0)*n,m=o[d]??0,h=s[d]??0,g=[(f+m)*n,(f+h)*n,(p+m)*n,(p+h)*n],_=c[d]??0,v=l[d]??0,y=c[r]??0,b=l[r]??0;for(let n=0;n<t;n++){let t=o[n]??0,r=s[n]??0,d=c[n]??0,f=l[n]??0,p=(a[g[0]+t]??0)*d*_*y+(a[g[0]+r]??0)*f*_*y+(a[g[1]+t]??0)*d*v*y+(a[g[1]+r]??0)*f*v*y+(a[g[2]+t]??0)*d*_*b+(a[g[2]+r]??0)*f*_*b+(a[g[3]+t]??0)*d*v*b+(a[g[3]+r]??0)*f*v*b;e[u]=(e[u]??0)+p*i,u++}}}function X(e,t,n){let r=new Float32Array(t**3*3);for(let e=0;e<t**3;e++)for(let t=0;t<3;t++)r[e*3+t]=q(e,t,7,n);let i=new Float64Array(e**3),a=e/t,o=/* @__PURE__ */ new Float64Array(27),s=/* @__PURE__ */ new Float64Array(27),c=/* @__PURE__ */ new Float64Array(27),l=/* @__PURE__ */ new Float64Array(27);for(let n=0;n<t**3;n++){let u=n%t,d=Math.floor(n/t)%t,f=Math.floor(n/t**2);for(let e=0;e<27;e++){let n=u+e%3-1,i=d+Math.floor(e/3)%3-1,a=f+Math.floor(e/9)-1,l=((n+t)%t+t*((i+t)%t+t*((a+t)%t)))*3;o[e]=n+(r[l]??0),s[e]=i+(r[l+1]??0),c[e]=a+(r[l+2]??0)}for(let n=f*a;n<(f+1)*a;n++){for(let r=0;r<27;r++){let i=(c[r]??0)-n/e*t;l[r]=i*i}for(let r=d*a;r<(d+1)*a;r++){let c=r/e*t;for(let d=u*a;d<(u+1)*a;d++){let a=d/e*t,u=9;for(let e=0;e<27;e++){let t=(o[e]??0)-a,n=(s[e]??0)-c,r=t*t+n*n+(l[e]??0);r<u&&(u=r)}i[(n*e+r)*e+d]=1-Math.min(1,Math.sqrt(u))}}}}return i}const Z={leaves:K,noise:function(){let e=new Uint8Array(64**3*4),t=new Float64Array(64**3);Y(t,64,4,1,.5),Y(t,64,8,2,.3),Y(t,64,16,3,.2);let n=X(64,4,11),r=X(64,8,23),i=X(64,16,37);for(let a=0,o=0;a<64**3;a++){let s=t[a]??0,c=r[a]??0,l=i[a]??0,u=(n[a]??0)*.6+c*.28+l*.12,d=s*.45+u*.55;e[o++]=Math.min(255,Math.max(0,(d-.22)*1.75*255)),e[o++]=c*255,e[o++]=l*255,e[o++]=Math.min(255,Math.max(0,(s-.2)*1.66*255))}return e},fields:function(){let e=new Uint16Array(k*k*4),t=new Uint8Array(k*k*4),n=new Uint8Array(k*k*4),r=new Uint32Array(t.buffer),i=new Uint32Array(n.buffer),a=R(g),o=R(_),s=(e,t)=>{let n=t;for(;n<1024&&e[n]===e[t];)n++;return n};for(let t=0;t<k;t=s(o.square,t))for(let n=0;n<k;n=s(a.square,n))V(e,r,i,n,s(a.square,n),t,s(o.square,t),a,o);return{near:e,tints:t,ways:n}},model:async function(e){let t=await l(e),n=t.indexOf(10),{meshes:r,...i}=JSON.parse(new TextDecoder().decode(t.subarray(0,n))),a={...i,meshes:{}},o=n+1;for(let[e,{corners:n,index:i}]of Object.entries(r)){let r=(e,r,i,a)=>{for(let s=0;s<r;s++){let c=0;for(let l=0;l<n;l++){let u=(t[o+l]??0)+(i>1?(t[o+n+l]??0)*256:0);c+=u&1?-(u+1)/2:u/2,e[l*r+s]=(i>1?c:a<1?c<<24>>24:c&255)*a}o+=n*i}return e},s={position:r(new Float32Array(n*3),3,2,4/16383),normal:r(new Float32Array(n*3),3,1,1/127),uv:r(new Float32Array(n*2),2,2,1/16383),tone:r(new Uint8Array(n*4),4,1,1),make:r(new Uint8Array(n*4),4,1,1)},c=new Uint32Array(i),l=0;for(let e=0;e<i;e++){let n=l-((t[o+e]??0)+(t[o+i+e]??0)*256+(t[o+i*2+e]??0)*65536);c[e]=n,n===l&&l++}o+=i*3,a.meshes[e]={...s,index:c}}return a},plain:async function(e){let t=await l(e),n=t.indexOf(10),r=JSON.parse(new TextDecoder().decode(t.subarray(0,n))),i={},a=n+1;for(let[e,n]of Object.entries(r))for(let[r,o]of Object.entries(n)){let n=new Uint16Array(o),s=0;for(let e=0;e<o;e++)s=s+(t[a+e]??0)+(t[a+o+e]??0)*256&65535,n[e]=s;a+=o*2,i[`${e}.${r}`]=n}return i},join:c},Q=async(e,t)=>await Z[e](...t);function*$(e){if(ArrayBuffer.isView(e))yield e.buffer;else if(e&&typeof e==`object`)for(let t of Object.values(e))yield*$(t)}self.onmessage=async({data:[e,t,n]})=>{let r=self.postMessage.bind(self),i=performance.now();try{let a=await Q(t,n);r([e,a,void 0,performance.now()-i],[...new Set($(a))])}catch(t){r([e,void 0,String(t)])}};',
  v_ =
    typeof self < `u` &&
    self.Blob &&
    new Blob([`URL.revokeObjectURL(import.meta.url);`, __], { type: `text/javascript;charset=utf-8` });
function y_(e) {
  let t;
  try {
    if (!(t = v_ && (self.URL || self.webkitURL).createObjectURL(v_))) throw ``;
    let n = new Worker(t, { type: `module`, name: e?.name });
    return (
      n.addEventListener(`error`, () => {
        (self.URL || self.webkitURL).revokeObjectURL(t);
      }),
      n
    );
  } catch {
    return new Worker(`data:text/javascript;charset=utf-8,` + encodeURIComponent(__), {
      type: `module`,
      name: e?.name,
    });
  }
}
function b_(e, t) {
  let n = e,
    r = setInterval(() => {
      (typeof document < `u` && document.hidden) || --n > 0 || (clearInterval(r), t());
    }, 1e3);
  return () => clearInterval(r);
}
var x_ = 0.4,
  S_ = 0.444,
  C_ = -1.36,
  w_ = 1.32,
  T_ = 0.875,
  E_ = { half: 0.225, floor: 0.1, pivot: 0.13, cups: 0.27, lift: [0.42, 0.88, 1.12] },
  e1 = [0, 1.803, 1.32];
function t1(e, t = 0, n = 0, r = e1) {
  let i = Math.min(1, Math.max(0, (e - 0.2) / 0.8)),
    a = 0.52 + 0.48 * Math.min(1, Math.max(0, (e - 0.05) / 0.35)),
    o = 0.28 * a;
  return {
    x: r[0] - Math.sin(t) * Math.cos(n) * o,
    y: r[1] + E_.pivot * a + E_.lift[1] * i * i * (3 - 2 * i) + Math.sin(n) * o,
    z: r[2] - Math.cos(t) * Math.cos(n) * o,
  };
}
var n1 = { skin: 0, bolted: 1, pane: 2, wheel: 3 },
  r1 = { none: 0, number: 1, plate: 2, name: 3 },
  i1 = (e, t, n) => {
    let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
    return r * r * (3 - 2 * r);
  };
function a1(e, t, n) {
  let r = (e) => {
    let r = n - e;
    return (
      Math.exp(-((r / (r > 0 ? 0.85 : 0.34)) ** 2)) *
      Math.exp(-((Math.max(0, t - 0.42 - Math.max(0, r) * 0.22) / 0.36) ** 2))
    );
  };
  return Math.max(
    r(C_) * 0.95,
    r(w_) * 0.95,
    i1(0.92, 0.36, t) * 0.8,
    i1(1.7, 2.1, n) * i1(1.35, 0.5, t) * 0.85,
  );
}
var o1 = (e, t, n) =>
  1 -
  i1(0.54, 0.5, Math.min(Math.hypot(t - 0.45, n - C_), Math.hypot(t - 0.45, n - w_))) *
    i1(0.9, 0.86, Math.abs(e)) *
    0.86;
function s1(e, t, n) {
  let r = { position: [], normal: [], uv: [], tone: [], make: [], ink: [] },
    i = [],
    a = 0;
  for (let { mesh: o, order: s, part: c } of e) {
    let { position: e, normal: l, uv: u, tone: d, make: f } = o,
      p = new Map();
    for (let o = 0; o < s.length; o += 3) {
      let m = [s[o], s[o + 1], s[o + 2]],
        h = [0, 0, 0];
      for (let e of m) ((h[0] += l[e * 3]), (h[1] += l[e * 3 + 1]), (h[2] += l[e * 3 + 2]));
      let g = h.map(Math.abs),
        _ = g[0] >= Math.max(g[1], g[2]) ? 0 : g[1] >= g[2] ? 1 : 2;
      for (let o of m) {
        let s = o * 3 + _,
          m = p.get(s);
        if (m === void 0) {
          p.set(s, (m = a++));
          let i = e[o * 3],
            h = e[o * 3 + 1],
            g = e[o * 3 + 2],
            v = Math.round((f[o * 4] / 255) * 255),
            y = Math.round((f[o * 4 + 2] / 255) * 255),
            b = u[o * 2],
            x = u[o * 2 + 1];
          (r.position.push(i, h, g), r.normal.push(l[o * 3], l[o * 3 + 1], l[o * 3 + 2]));
          let S = _ === 0 ? [g + Math.sign(i) * 0.41, -h] : _ === 1 ? [g, i] : [i + 0.31, h + 0.17];
          r.uv.push(b, x, S[0] / 1.15, S[1] / 1.15);
          let C = d[o * 4 + 3] / 255,
            w = a1(i, h, g),
            T = 0.04,
            E = [0, 0, 0],
            D = r1.none,
            O = o1(i, h, g);
          if (c === n1.skin) {
            let e = x * 4.4,
              n = e >= 2.45;
            ((T = 1),
              (C = (C * 0.6 + 0.4) * (l[o * 3] * Math.sign(i) <= 0.3 && h <= 0.93 ? O : 1)),
              n && g > 0 && t.gate[1] > 0
                ? ((D = r1.number), (E = [i / t.gate[1] + 0.5, (h - t.gate[0]) / t.gate[1] + 0.5, 0]))
                : e < 1.45 &&
                  ((D = r1.number),
                  (E = [
                    ((g - t.number[0]) * -Math.sign(i)) / t.number[2] + 0.5,
                    (h - t.number[1]) / t.number[2] + 0.5,
                    0,
                  ])));
          } else if (c === n1.bolted) {
            let e =
                Math.max(Math.abs(i) - 0.8, h - t.out[0], Math.abs(g) - 1.95) > 0 ||
                (g >= t.out[1] && h >= 0.64),
              r = v < 1.5 ? 1 : v < 3.5 ? 0 : v < 5.5 ? 0.35 : v < 9.5 ? 0 : v > 12.5 ? 1 : 0.6;
            ((w *= Math.max(+!!e, i1(0.75, 0.5, h)) * r * i1(0.1, 0.5, C)),
              (C = (0.35 + 0.65 * i1(0.05, 0.5, C)) * O),
              (T =
                v === 9 ? 1 : v === 1 ? 0.45 : v === 4 || v === 5 ? 0.3 : (1 - f[o * 4 + 3] / 255) * 0.18),
              v === 10 && ((D = r1.plate), (E = [i / 0.2 + 0.5, (h - t.plate) / 0.125 + 0.5, 0])),
              y > 3.5 && y < 8.5 && (E = [i - n[0], h - n[1], g - n[2]]));
          } else
            c === n1.pane
              ? ((w *= 0.4),
                (C = 1),
                (T = 1),
                v === 2 &&
                  ((D = r1.name),
                  (E = [i / t.name[1] + 0.5, (h - t.name[0]) / (t.name[1] * 0.228) + 0.5, 0])))
              : ((w = 0.42 + i1(0.24, 0.42, Math.hypot(h, g)) * 0.38), (T = v === 1 ? 0.2 : 0.02));
          (r.tone.push(
            c === n1.skin ? 1 : d[o * 4] / 255,
            c === n1.skin ? 1 : d[o * 4 + 1] / 255,
            c === n1.skin ? 1 : d[o * 4 + 2] / 255,
            C,
          ),
            r.make.push(v / 255, Math.min(1, w), y / 255, T),
            r.ink.push(E[0], E[1], E[2], c + D * 8));
        }
        i.push(m);
      }
    }
  }
  let o = (e) => Uint8Array.from(e, (e) => Math.round(Math.min(1, Math.max(0, e)) * 255));
  return {
    position: new Float32Array(r.position),
    normal: new Float32Array(r.normal),
    uv: new Float32Array(r.uv),
    tone: o(r.tone),
    make: o(r.make),
    ink: new Float32Array(r.ink),
    order: a < 65536 ? new Uint16Array(i) : new Uint32Array(i),
  };
}
var c1 = (e, t, n) => e.map((e) => s1(e, t, n)),
  l1 = 4,
  u1 = async (e) =>
    new Uint8Array(
      await new Response(
        new Blob([e]).stream().pipeThrough(new DecompressionStream(`deflate`)),
      ).arrayBuffer(),
    ),
  d1 = 1024,
  f1 = new DataView(new ArrayBuffer(4));
function p1(e) {
  f1.setFloat32(0, e);
  let t = f1.getUint32(0),
    n = (t >>> 16) & 32768,
    r = ((t >>> 23) & 255) - 127;
  return r < -24
    ? n
    : r < -14
      ? (n | (1024 >> (-r - 14))) + ((t & 8388607) >> (-r - 1))
      : (n | ((r + 15) << 10)) + ((t & 8388607) >> 13);
}
var m1 = {
    [ni.Pasture]: [[0.068, 0.076, 0.03], [0.125, 0.108, 0.046], 0.34],
    [ni.Wheat]: [[0.27, 0.185, 0.075], [0.34, 0.245, 0.108], 0.96],
    [ni.Rows]: [[0.033, 0.055, 0.019], [0.049, 0.075, 0.025], 0.74],
    [ni.Plowed]: [[0.078, 0.047, 0.03], [0.108, 0.069, 0.044], 0],
    [ni.Hay]: [[0.088, 0.102, 0.034], [0.122, 0.126, 0.045], 0.1],
    [ni.Stubble]: [[0.215, 0.162, 0.09], [0.275, 0.212, 0.122], 0.15],
  },
  h1 = [0.15, 0.12, 0.055],
  g1 = (...e) => new Uint32Array(new Uint8Array(e).buffer)[0] ?? 0,
  _1 = (e, t) => g1(Math.sqrt(e[0]) * 255, Math.sqrt(e[1]) * 255, Math.sqrt(e[2]) * 255, t),
  v1 = _1(h1, 130);
function y1(e) {
  let [t, n, r] = m1[e.crop],
    i = (r) => t[r] * (1 - e.seed) + n[r] * e.seed;
  return {
    tint: _1([i(0), i(1), i(2)], r * (0.86 + e.seed * 0.28) * 200),
    way: g1(e.crop * 40, e.isAlongZ ? 255 : 0, e.seed * 255, e.round ? 255 : e.bend * 8),
  };
}
function b1(e) {
  let t = new Float64Array(d1),
    n = new Float64Array(d1),
    r = new Uint8Array(d1),
    i = new Uint8Array(d1),
    a = new Float64Array(d1),
    o = new Float64Array(d1);
  for (let s = 0; s < d1; s++) {
    let c = ((s + 0.5) / d1) * Ei,
      l = (e(c + 1) - e(c - 1)) / 2;
    ((t[s] = c),
      (r[s] = Math.floor(c / 220)),
      (n[s] = c - (r[s] ?? 0) * 220),
      (i[s] = ua(c) > 10 ? 0 : 1),
      (a[s] = e(c)),
      (o[s] = Math.sqrt(1 + l * l)));
  }
  return { at: t, inside: n, square: r, isRoad: i, bank: a, stretch: o };
}
var x1 = (e) => {
    let t = e + Ei / 2,
      n = (t >= Ei ? t - Ei : t) + Ei;
    return (n >= Ei ? n - Ei : n) - Ei / 2;
  },
  S1 = (e, t) => (e > 0 && t > 0 ? -Math.hypot(e, t) : -Math.max(e, t));
function C1(e, t, n, r, i, a, o, s, c) {
  let l = p1(60),
    u = p1(200),
    d = p1(-60),
    { fields: f, lanes: p, yard: m } = di(s.square[r] ?? 0, c.square[a] ?? 0),
    h = li,
    g = 220 - li,
    _ = i - r,
    v = s.inside.slice(r, i),
    y = s.at.slice(r, i),
    b = s.bank.slice(r, i),
    x = s.stretch.slice(r, i),
    S = f.map(y1),
    C = f.map((e) => v.map((t) => (e.bend && !e.isAlongZ ? yi(e.bend, t) : 0))),
    w = new Float64Array(_),
    T = new Int8Array(_),
    E = new Float64Array(_);
  for (let i = a; i < o; i++) {
    let a = c.at[i] ?? 0,
      o = c.inside[i] ?? 0;
    (w.fill(-99),
      T.fill(-1),
      E.fill(99),
      f.forEach((e, t) => {
        let { x0: n, x1: r, z0: i, z1: a, round: s, bend: c } = e;
        if (s) {
          let e = o - (i + a) / 2;
          for (let i = 0; i < _; i++) {
            let a = s - Math.hypot((v[i] ?? 0) - (n + r) / 2, e);
            a < 0 ? (w[i] = Math.min(w[i] ?? 0, -a)) : ((w[i] = a), (T[i] = t));
          }
          return;
        }
        let l = c && e.isAlongZ ? yi(c, o) : 0,
          u = C[t] ?? v;
        for (let e = 0; e < _; e++) {
          let s = v[e] ?? 0,
            d = s - l,
            f = o - (u[e] ?? 0),
            p = Math.max(n - d, d - r),
            m = Math.max(i - f, f - a),
            _ = w[e] ?? 0;
          if (-Math.max(p, m) <= _) continue;
          let y = S1(p, m);
          (c && (y = Math.min(y, s - h, g - s, o - h, g - o)), y > _ && ((w[e] = y), (T[e] = t)));
        }
      }));
    for (let e of p) {
      let t = e.x1 - e.x0,
        n = e.z1 - e.z0;
      for (let r = 0; r < _; r++) {
        let i = v[r] ?? 0,
          a = Math.min(1, Math.max(0, ((i - e.x0) * t + (o - e.z0) * n) / (t * t + n * n))),
          s = Math.abs(i - e.x0 - t * a),
          c = Math.abs(o - e.z0 - n * a);
        E[r] = Math.min(E[r] ?? 0, s < 1e-9 || c < 1e-9 ? Math.max(s, c) : Math.hypot(s, c));
      }
    }
    let D = c.bank[i] ?? 0,
      O = c.stretch[i] ?? 1,
      k = c.isRoad[i];
    for (let c = 0; c < _; c++) {
      let f = v[c] ?? 0,
        p = E[c] ?? 0,
        h = Math.min(Math.abs(x1(a - (b[c] ?? 0))) / (x[c] ?? 1), Math.abs(x1((y[c] ?? 0) - D)) / O),
        g = m ? S1(Math.max(m.x0 - f, f - m.x1), Math.max(m.z0 - o, o - m.z1)) : -99,
        _ = Math.min(w[c] ?? 0, h - 9, p - 2.6, -g - 1.5),
        C = S[T[c] ?? -1],
        A = i * d1 + r + c;
      ((e[A * 4] = p1(Math.max(-60, Math.min(120, _)))),
        (e[A * 4 + 1] = p < 60 ? p1(p) : l),
        (e[A * 4 + 2] = h < 200 ? p1(h) : u),
        (e[A * 4 + 3] = g > -60 ? p1(g) : d),
        (t[A] = C && !s.isRoad[r + c] && !k ? C.tint : v1),
        (n[A] = C ? C.way : 0));
    }
  }
}
var w1 = (function (e) {
    return (
      (e[(e.Broad = 0)] = `Broad`),
      (e[(e.Dense = 1)] = `Dense`),
      (e[(e.Plume = 2)] = `Plume`),
      (e[(e.Bough = 3)] = `Bough`),
      (e[(e.Willow = 4)] = `Willow`),
      (e[(e.Clump = 5)] = `Clump`),
      (e[(e.Weeds = 6)] = `Weeds`),
      (e[(e.Crown = 7)] = `Crown`),
      e
    );
  })({}),
  T1 = 512,
  E1 = T1 * 4,
  e0 = T1 * 2;
function t0() {
  let e;
  typeof document > `u`
    ? (e = new OffscreenCanvas(E1, e0))
    : ((e = document.createElement(`canvas`)), (e.width = E1), (e.height = e0));
  let t = e.getContext(`2d`, { willReadFrequently: !0 });
  if (!t) throw Error(`No canvas to draw the leaves on.`);
  let n = 4242,
    r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff,
    i = (e) => (r() - 0.5) * 2 * e,
    a = (e, t = r(), n = r()) => `rgb(${Math.max(2, Math.min(255, e * 255))},${t * 255},${n * 255})`,
    o = (e, n, i, o, s, c, l = 0.4) => {
      let u = Math.cos(i),
        d = Math.sin(i),
        f = r(),
        p = r(),
        m = (t, r) => [e + t * u - r * d, n + t * d + r * u],
        h = m(o, 0);
      for (let r of [1, -1]) {
        let i = m(o * l, s * r);
        ((t.fillStyle = a(c * (r > 0 ? 1.14 : 0.9), f, p)),
          t.beginPath(),
          t.moveTo(e, n),
          t.quadraticCurveTo(i[0], i[1], h[0], h[1]),
          t.closePath(),
          t.fill());
      }
    },
    s = (e, n, r, i, o, s, c, l) => {
      ((t.strokeStyle = a(s, c, l)),
        (t.lineWidth = o),
        t.beginPath(),
        t.moveTo(e, n),
        t.lineTo(r, i),
        t.stroke());
    },
    c = (e, t, n, r, a, o, c, l) => {
      let u = n;
      for (let n = 0; n < c; n++) {
        let d = e + (Math.cos(u) * r) / c,
          f = t + (Math.sin(u) * r) / c;
        (s(e, t, d, f, Math.max(1.2, a * (1 - n / c)), 0.2, 0.3, 0.5),
          (e = d),
          (t = f),
          (u += i(o)),
          l(e, t, u, (n + 1) / c));
      }
    },
    l = T1 / 2,
    u = -Math.PI / 2,
    d = (e, t) => e > 10 && t > 10 && e < 502 && t < 506,
    f = (e, t, n, a, s, u) => {
      let f = Array.from({ length: 5 }, () => [1 + Math.floor(r() * 5), r() * 6.28, 0.05 + r() * 0.07]),
        p = (e) => f.reduce((t, [n, r, i]) => t + Math.sin(e * n + r) * i, 0.78) * T1 * 0.5;
      for (let f = 0; f < e; f++)
        for (let m = 0; m < t; m++) {
          let h = (m / t) * Math.PI * 2 + f * 0.7 + i(0.3),
            g = f / Math.max(1, e - 1);
          c(l + i(26), l + i(26), h, p(h) * (0.62 + r() * 0.44), 3.4, 0.2, n, (e, t, n, c) => {
            if (!(c < 0.14))
              for (let l = 0; l < a; l++) {
                let a = e + i(s * 1.05),
                  l = t + i(s * 1.05),
                  f = s * (0.72 + r() * 0.5);
                d(a, l) &&
                  o(a, l, n + i(1.7), f, f * u * (0.7 + r() * 0.5), 0.2 + g * 0.2 + c * 0.1 + r() * 0.2);
              }
          });
        }
    },
    p = {
      0: () => f(4, 13, 11, 3, 19, 0.62),
      1: () => f(4, 15, 12, 4, 14.5, 0.46),
      5: () => f(5, 20, 13, 5, 13, 0.55),
      2: () => {
        let e = (t, n, a, o, c, l) => {
          let f = Math.max(3, Math.round(o / 13)),
            p = a;
          for (let a = 0; a < f; a++) {
            let m = a / f,
              h = t + (Math.cos(p) * o) / f,
              g = n + (Math.sin(p) * o) / f;
            if (!d(h, g)) return;
            if (
              (s(
                t,
                n,
                h,
                g,
                c === 0 ? 5 : 5.4 - m * 2.4,
                0.1 + l * 0.12 + (c / 3) * 0.12 + m * 0.24 + r() * 0.14,
              ),
              (t = h),
              (n = g),
              (p += i(0.16) + (u - p) * 0.03),
              !(c >= 3))
            )
              for (let i of [-1, 1])
                r() < (c === 0 ? 0.36 : 0.62) &&
                  e(
                    t,
                    n,
                    p + i * (0.45 + r() * 0.45),
                    (c === 0
                      ? T1 * 0.42 * (1.04 - m) ** 0.9 * Math.min(1, 0.4 + m * 3)
                      : o * 0.4 * (1.1 - m)) *
                      (0.45 + r() * 0.75) +
                      7,
                    c + 1,
                    l,
                  );
          }
        };
        for (let t = 0; t < 2; t++) e(l + i(8), 508, u + i(0.1), T1 * (0.84 + r() * 0.09), 0, t);
      },
      3: () => {
        let e = (e, t, n, i, a) => {
          for (let o of [-1, 1])
            for (let c = 0; c < 2; c++) {
              let c = n + o * (0.4 + r() * 0.55),
                l = i * (0.7 + r() * 0.6);
              s(e, t, e + Math.cos(c) * l, t + Math.sin(c) * l, 1.9, a + r() * 0.16);
            }
        };
        c(l, 508, u + i(0.05), T1 * 0.93, 6, 0.06, 21, (t, n, i, a) => {
          e(t, n, i, 12, 0.1 + a * 0.3);
          for (let o of [-1, 1]) {
            if (r() < 0.24) continue;
            let s = T1 * 0.5 * Math.min(1, 0.3 + a * 2.6) * (1.02 - a) ** 0.8 * (0.4 + r() * 0.75);
            c(
              t,
              n,
              i + o * (0.52 + r() * 0.26),
              s,
              2.2,
              0.035,
              Math.max(3, Math.round(s / 5)),
              (t, n, r, i) => {
                d(t, n) && e(t, n, r, 9 * (1.2 - i * 0.75), 0.07 + i * 0.36);
              },
            );
          }
        });
      },
      4: () => {
        for (let e = 0; e < 34; e++)
          c(
            T1 * (0.08 + r() * 0.84),
            T1 * (0.03 + r() * 0.26),
            Math.PI / 2 + i(0.3),
            T1 * (0.4 + r() * 0.38),
            2,
            0.09,
            20,
            (t, n, a) => {
              for (let s of [-1, 1])
                for (let c = 0; c < 2; c++)
                  d(t, n) &&
                    o(
                      t + i(3),
                      n + i(3),
                      a + s * (0.3 + r() * 0.45),
                      23 + r() * 13,
                      4.4,
                      0.2 + (e / 34) * 0.22 + r() * 0.24,
                    );
            },
          );
      },
      6: () => {
        for (let e = 0; e < 150; e++) {
          let t = e / 150,
            n = l + i(T1 * 0.32),
            a = T1 * (0.35 + r() * 0.58) * (1.06 - t * 0.35),
            c = (n - l) * 0.6 + i(T1 * 0.2),
            f = r(),
            p = (e) => [n + c * e * e, 515 - a * e];
          for (let e = 0; e < 9; e++) {
            let [n, r] = p(e / 9),
              [i, a] = p((e + 1) / 9);
            d(i, a) && s(n, r, i, a, 2.4 * (1 - (e / 9) * 0.7), 0.16 + (e / 9) * 0.2 + t * 0.12, f);
          }
          if (e % 3 == 0)
            for (let e = 0; e < 22; e++) {
              let [t, n] = p(0.76 + (e / 22) * 0.24);
              d(t, n) &&
                o(t, n, u + (e % 2 ? 1 : -1) * (0.4 + r() * 0.5), 7 + r() * 5, 2, 0.32 + r() * 0.22);
            }
          else if (e % 6 == 1)
            for (let e = 0; e < 13; e++) {
              let [t, n] = p(0.1 + (e / 13) * 0.62);
              d(t, n) &&
                o(
                  t,
                  n,
                  u + (e % 2 ? 1 : -1) * (0.7 + r() * 0.6),
                  38 * (1.1 - e / 15),
                  8,
                  0.16 + r() * 0.22,
                );
            }
        }
      },
      7: () => {
        for (let e = 0; e < 15; e++) {
          let t = e * 2.39996,
            n = T1 * 0.36 * Math.sqrt((14.5 - e) / 15),
            a = l + Math.cos(t) * n + i(16),
            s = l + Math.sin(t) * n * 0.92 + i(16),
            c = T1 * (0.075 + r() * 0.06);
          for (let e = 0; e < 210; e++) {
            let t = r() * 6.283,
              n = c * (r() ** 0.6 + (e % 7 == 0 ? 0.35 : 0)),
              l = a + Math.cos(t) * n * 1.25,
              u = s + Math.sin(t) * n,
              f = 0.26 - ((u - s) / c) * 0.09 + (e / 210) * 0.12;
            d(l, u) && o(l, u, t + i(1), 9 + r() * 6, 5, f + r() * 0.16);
          }
        }
      },
    };
  for (let e = 0; e < 8; e++)
    (t.save(),
      t.beginPath(),
      t.rect((e % 4) * T1, Math.floor(e / 4) * T1, T1, T1),
      t.clip(),
      t.translate((e % 4) * T1, Math.floor(e / 4) * T1),
      (t.lineCap = `round`),
      p[e](),
      t.restore());
  return t.getImageData(0, 0, E1, e0).data;
}
function n0(e) {
  let t = [{ data: new Uint8Array(e), width: E1, height: e0 }];
  for (let e = t[0]; e && (e.width > 1 || e.height > 1); e = t[t.length - 1]) {
    let n = Math.max(1, e.width >> 1),
      r = Math.max(1, e.height >> 1),
      i = new Uint8Array(n * r * 4);
    for (let t = 0; t < r; t++)
      for (let r = 0; r < n; r++) {
        let a = 0,
          o = 0,
          s = 0,
          c = 0;
        for (let n = 0; n < 4; n++) {
          let i =
              (Math.min(e.height - 1, t * 2 + (n >> 1)) * e.width +
                Math.min(e.width - 1, r * 2 + (n & 1))) *
              4,
            l = e.data[i + 3] ?? 0;
          ((a += (e.data[i] ?? 0) * l),
            (o += (e.data[i + 1] ?? 0) * l),
            (s += (e.data[i + 2] ?? 0) * l),
            (c += l));
        }
        let l = (t * n + r) * 4;
        (c > 0 && ((i[l] = a / c), (i[l + 1] = o / c), (i[l + 2] = s / c)), (i[l + 3] = c / 4));
      }
    t.push({ data: i, width: n, height: r });
  }
  for (let e = t.length - 2; e >= 0; e--) {
    let n = t[e],
      r = t[e + 1];
    if (n && r)
      for (let e = 0; e < n.height; e++)
        for (let t = 0; t < n.width; t++) {
          let i = (e * n.width + t) * 4;
          if (n.data[i + 3]) continue;
          let a = (Math.min(r.height - 1, e >> 1) * r.width + Math.min(r.width - 1, t >> 1)) * 4;
          for (let e = 0; e < 3; e++) n.data[i + e] = r.data[a + e] ?? 0;
        }
  }
  let [n] = t;
  if (!n) return t;
  for (let e = 0; e < 8; e++) {
    let r = (t, n) => {
        let r = t.width / 4,
          i = t.height / 2;
        for (let a = Math.floor(e / 4) * i; a < (Math.floor(e / 4) + 1) * i; a++)
          for (let i = (e % 4) * r; i < ((e % 4) + 1) * r; i++) n((a * t.width + i) * 4 + 3);
      },
      i = 0;
    (r(n, (e) => (i += +((n.data[e] ?? 0) > 127))), (i *= (e === 2 ? 0.72 : 1) / (T1 * T1)));
    for (let e of t.slice(1)) {
      if (e.width / 4 < 4) break;
      let t = new Uint32Array(256);
      r(e, (n) => t[e.data[n] ?? 0]++);
      let n = i * (e.width / 4) * (e.height / 2),
        a = 255;
      for (; a > 1 && n > 0;) n -= t[a--] ?? 0;
      r(e, (t) => (e.data[t] = Math.min(255, ((e.data[t] ?? 0) * 127.5) / a)));
    }
  }
  return t;
}
var r0 = () => n0(t0());
function i0(e, t, n, r) {
  let i =
    Math.imul(e, 374761393) ^ Math.imul(t, 668265263) ^ Math.imul(n, 873357470) ^ Math.imul(r, 0x5f356495);
  return ((i = Math.imul(i ^ (i >>> 13), 0x4bf19f61)), ((i ^= i >>> 16) >>> 0) / 4294967296);
}
var a0 = (e) => e * e * (3 - 2 * e);
function o0(e, t, n, r, i) {
  let a = new Float64Array(n ** 3);
  for (let e = 0, t = 0; e < n; e++)
    for (let i = 0; i < n; i++) for (let o = 0; o < n; o++) a[t++] = i0(o, i, e, r);
  let o = new Uint8Array(t),
    s = new Uint8Array(t),
    c = new Float64Array(t),
    l = new Float64Array(t);
  for (let e = 0; e < t; e++) {
    let r = (e / t) * n;
    ((o[e] = Math.floor(r)),
      (s[e] = (Math.floor(r) + 1) % n),
      (l[e] = a0(r - Math.floor(r))),
      (c[e] = 1 - (l[e] ?? 0)));
  }
  let u = 0;
  for (let r = 0; r < t; r++)
    for (let d = 0; d < t; d++) {
      let f = (o[r] ?? 0) * n,
        p = (s[r] ?? 0) * n,
        m = o[d] ?? 0,
        h = s[d] ?? 0,
        g = [(f + m) * n, (f + h) * n, (p + m) * n, (p + h) * n],
        _ = c[d] ?? 0,
        v = l[d] ?? 0,
        y = c[r] ?? 0,
        b = l[r] ?? 0;
      for (let n = 0; n < t; n++) {
        let t = o[n] ?? 0,
          r = s[n] ?? 0,
          d = c[n] ?? 0,
          f = l[n] ?? 0,
          p =
            (a[g[0] + t] ?? 0) * d * _ * y +
            (a[g[0] + r] ?? 0) * f * _ * y +
            (a[g[1] + t] ?? 0) * d * v * y +
            (a[g[1] + r] ?? 0) * f * v * y +
            (a[g[2] + t] ?? 0) * d * _ * b +
            (a[g[2] + r] ?? 0) * f * _ * b +
            (a[g[3] + t] ?? 0) * d * v * b +
            (a[g[3] + r] ?? 0) * f * v * b;
        ((e[u] = (e[u] ?? 0) + p * i), u++);
      }
    }
}
function s0(e, t, n) {
  let r = new Float32Array(t ** 3 * 3);
  for (let e = 0; e < t ** 3; e++) for (let t = 0; t < 3; t++) r[e * 3 + t] = i0(e, t, 7, n);
  let i = new Float64Array(e ** 3),
    a = e / t,
    o = new Float64Array(27),
    s = new Float64Array(27),
    c = new Float64Array(27),
    l = new Float64Array(27);
  for (let n = 0; n < t ** 3; n++) {
    let u = n % t,
      d = Math.floor(n / t) % t,
      f = Math.floor(n / t ** 2);
    for (let e = 0; e < 27; e++) {
      let n = u + (e % 3) - 1,
        i = d + (Math.floor(e / 3) % 3) - 1,
        a = f + Math.floor(e / 9) - 1,
        l = (((n + t) % t) + t * (((i + t) % t) + t * ((a + t) % t))) * 3;
      ((o[e] = n + (r[l] ?? 0)), (s[e] = i + (r[l + 1] ?? 0)), (c[e] = a + (r[l + 2] ?? 0)));
    }
    for (let n = f * a; n < (f + 1) * a; n++) {
      for (let r = 0; r < 27; r++) {
        let i = (c[r] ?? 0) - (n / e) * t;
        l[r] = i * i;
      }
      for (let r = d * a; r < (d + 1) * a; r++) {
        let c = (r / e) * t;
        for (let d = u * a; d < (u + 1) * a; d++) {
          let a = (d / e) * t,
            u = 9;
          for (let e = 0; e < 27; e++) {
            let t = (o[e] ?? 0) - a,
              n = (s[e] ?? 0) - c,
              r = t * t + n * n + (l[e] ?? 0);
            r < u && (u = r);
          }
          i[(n * e + r) * e + d] = 1 - Math.min(1, Math.sqrt(u));
        }
      }
    }
  }
  return i;
}
var c0 = {
    leaves: r0,
    noise: function () {
      let e = new Uint8Array(64 ** 3 * 4),
        t = new Float64Array(64 ** 3);
      (o0(t, 64, 4, 1, 0.5), o0(t, 64, 8, 2, 0.3), o0(t, 64, 16, 3, 0.2));
      let n = s0(64, 4, 11),
        r = s0(64, 8, 23),
        i = s0(64, 16, 37);
      for (let a = 0, o = 0; a < 64 ** 3; a++) {
        let s = t[a] ?? 0,
          c = r[a] ?? 0,
          l = i[a] ?? 0,
          u = (n[a] ?? 0) * 0.6 + c * 0.28 + l * 0.12,
          d = s * 0.45 + u * 0.55;
        ((e[o++] = Math.min(255, Math.max(0, (d - 0.22) * 1.75 * 255))),
          (e[o++] = c * 255),
          (e[o++] = l * 255),
          (e[o++] = Math.min(255, Math.max(0, (s - 0.2) * 1.66 * 255))));
      }
      return e;
    },
    fields: function () {
      let e = new Uint16Array(d1 * d1 * 4),
        t = new Uint8Array(d1 * d1 * 4),
        n = new Uint8Array(d1 * d1 * 4),
        r = new Uint32Array(t.buffer),
        i = new Uint32Array(n.buffer),
        a = b1(ii),
        o = b1(ca),
        s = (e, t) => {
          let n = t;
          for (; n < 1024 && e[n] === e[t];) n++;
          return n;
        };
      for (let t = 0; t < d1; t = s(o.square, t))
        for (let n = 0; n < d1; n = s(a.square, n)) C1(e, r, i, n, s(a.square, n), t, s(o.square, t), a, o);
      return { near: e, tints: t, ways: n };
    },
    model: async function (e) {
      let t = await u1(e),
        n = t.indexOf(10),
        { meshes: r, ...i } = JSON.parse(new TextDecoder().decode(t.subarray(0, n))),
        a = { ...i, meshes: {} },
        o = n + 1;
      for (let [e, { corners: n, index: i }] of Object.entries(r)) {
        let r = (e, r, i, a) => {
            for (let s = 0; s < r; s++) {
              let c = 0;
              for (let l = 0; l < n; l++) {
                let u = (t[o + l] ?? 0) + (i > 1 ? (t[o + n + l] ?? 0) * 256 : 0);
                ((c += u & 1 ? -(u + 1) / 2 : u / 2),
                  (e[l * r + s] = (i > 1 ? c : a < 1 ? (c << 24) >> 24 : c & 255) * a));
              }
              o += n * i;
            }
            return e;
          },
          s = {
            position: r(new Float32Array(n * 3), 3, 2, l1 / 16383),
            normal: r(new Float32Array(n * 3), 3, 1, 1 / 127),
            uv: r(new Float32Array(n * 2), 2, 2, 1 / 16383),
            tone: r(new Uint8Array(n * 4), 4, 1, 1),
            make: r(new Uint8Array(n * 4), 4, 1, 1),
          },
          c = new Uint32Array(i),
          l = 0;
        for (let e = 0; e < i; e++) {
          let n = l - ((t[o + e] ?? 0) + (t[o + i + e] ?? 0) * 256 + (t[o + i * 2 + e] ?? 0) * 65536);
          ((c[e] = n), n === l && l++);
        }
        ((o += i * 3), (a.meshes[e] = { ...s, index: c }));
      }
      return a;
    },
    plain: async function (e) {
      let t = await u1(e),
        n = t.indexOf(10),
        r = JSON.parse(new TextDecoder().decode(t.subarray(0, n))),
        i = {},
        a = n + 1;
      for (let [e, n] of Object.entries(r))
        for (let [r, o] of Object.entries(n)) {
          let n = new Uint16Array(o),
            s = 0;
          for (let e = 0; e < o; e++)
            ((s = (s + (t[a + e] ?? 0) + (t[a + o + e] ?? 0) * 256) & 65535), (n[e] = s));
          ((a += o * 2), (i[`${e}.${r}`] = n));
        }
      return i;
    },
    join: c1,
  },
  l0 = async (e, t) => await c0[e](...t),
  u0 = {},
  d0 = 0,
  f0 = !1;
function p0(e) {
  let t = new y_(),
    n = () => {
      (r.callOff?.(), t.terminate(), u0[e] === r && delete u0[e]);
    },
    r = {
      worker: t,
      waiting: new Map(),
      giveUp(e) {
        (console.warn(`A load worker is gone, so the page does its work itself:`, e), (f0 = !0), n());
        for (let e of r.waiting.values()) e(void 0);
        r.waiting.clear();
      },
    },
    i = (e, t) => {
      (r.waiting.get(e)?.(t), r.waiting.delete(e), r.waiting.size > 0 ? m0(r) : n());
    };
  return (
    (t.onmessage = ({ data: [e, t, n] }) => {
      (n && console.warn(`A load worker could not, so the page does it itself:`, n), i(e, t));
    }),
    (t.onerror = ({ message: e }) => r.giveUp(e || `it did not start`)),
    (t.onmessageerror = () => r.giveUp(`its answer could not be read`)),
    r
  );
}
function m0(e) {
  (e.callOff?.(), (e.callOff = b_(12, () => e.giveUp(`no answer in 12 s`))));
}
function h0(e, t) {
  if (f0 || typeof Worker > `u`) return;
  let n = e === `leaves` ? `leaves` : `rest`;
  try {
    let r = (u0[n] ??= p0(n)),
      i = ++d0;
    return (
      r.worker.postMessage([i, e, t]),
      r.waiting.size === 0 && m0(r),
      new Promise((e) => void r.waiting.set(i, e))
    );
  } catch (e) {
    u0[n]?.giveUp(String(e));
  }
}
async function g0(e, ...t) {
  let n = await h0(e, t);
  if (n !== void 0) return n;
  try {
    return await l0(e, t);
  } catch (t) {
    typeof Worker < `u` && console.error(`The load's ${e} failed.`, t);
  }
}
var _0 = new oo(new Uint8Array(64 ** 3 * 4), 64, 64, 64);
((_0.format = bo),
  (_0.type = wo),
  (_0.wrapS = _0.wrapT = _0.wrapR = So),
  (_0.magFilter = mo),
  (_0.minFilter = mo),
  (_0.generateMipmaps = !1),
  (_0.unpackAlignment = 1),
  (_0.needsUpdate = !0));
var v0 = g0(`noise`).then((e) => {
    e && (_0.image.data.set(e), (_0.needsUpdate = !0));
  }),
  y0 = () => _0,
  Y = {
    eye: bu(new xc()).setGroup(lu),
    unproject: bu(new ws()).setGroup(lu),
    seconds: bu(0).setGroup(lu),
    foot: bu(new xc(0, 0, 1)).setGroup(lu),
    lean: bu(new bc()).setGroup(lu),
    sun: bu(new xc(-0.5, 0.125, -0.86).normalize()).setGroup(lu),
    flash: bu(new Sc(0, 0, 0, 0)).setGroup(lu),
    frame: bu(0).setGroup(lu),
    before: bu(new ws()).setGroup(lu),
    moved: bu(new bc()).setGroup(lu),
    turned: bu(0).setGroup(lu),
    ground: bu(0).setGroup(lu),
    keep: bu(0).setGroup(lu),
    keepNear: bu(0).setGroup(lu),
    sunColor: bu(new os(1, 0.68, 0.3)).setGroup(lu),
    veil: bu(0.045).setGroup(lu),
    crisp: bu(1).setGroup(lu),
  },
  b0 = Math.PI * 2,
  x0 = Y,
  S0 = (e) =>
    Tc(([t]) => {
      let n = t.y,
        r = V(q(t.x, t.z).add(1e-5)),
        i = V(q(x0.sun.x, x0.sun.z)),
        a = I(r, i).mul(0.5).add(0.5),
        o = ou(a, L(5)),
        s = pl(z(n, 0).mul(-2.7)),
        c = J(0.044, 0.064, 0.092),
        l = B(
          B(
            B(J(0.24, 0.31, 0.38), J(0.52, 0.4, 0.49), W(0.3, 0.76, a)),
            J(1.05, 0.5, 0.31),
            W(0.74, 0.97, a),
          ),
          J(2.05, 0.98, 0.36),
          o.mul(o).mul(0.4).add(o.mul(0.6)),
        ),
        u = B(c, l, s.mul(B(L(0.85), L(1), a))),
        d = ou(z(I(t, x0.sun), 0), 1500).mul(16),
        f = ou(z(I(t, x0.sun), 0), 22).mul(0.6);
      return u.add(J(1, 0.62, 0.26).mul(e ? d.add(f) : f));
    }),
  C0 = S0(!0),
  w0 = S0(!1),
  T0 = (e) =>
    Tc(([t]) => {
      let n = y0(),
        r = z(t.y, 0),
        i = V(q(t.x, t.z).add(1e-5)),
        a = V(q(x0.sun.x, x0.sun.z)),
        o = I(i, a).mul(0.5).add(0.5),
        s = q(t.x, t.z).div(r.mul(0.62).add(0.44)).mul(1.25),
        c = x0.seconds,
        l = e ? wu(0.5) : vu(n, J(s.x.mul(0.31), c.mul(0.0015).add(0.55), s.y.mul(0.31)), 0),
        u = s.add(q(l.r, l.a).sub(0.5).mul(0.16)).toVar(),
        d = (e) =>
          vu(n, J(e.x.mul(0.17), c.mul(0.0012).add(r.mul(0.35)), e.y.mul(0.17)), 0)
            .r.mul(0.62)
            .add(vu(n, J(e.x.mul(0.46), c.mul(0.002).add(0.4), e.y.mul(0.46)), 0).r.mul(0.38)),
        f = (e) =>
          vu(n, J(e.x.mul(1.25), c.mul(0.003).add(0.7), e.y.mul(1.25)), 0)
            .r.mul(0.5)
            .add(vu(n, J(e.x.mul(2.9), c.mul(0.004).add(0.2), e.y.mul(2.9)), 0).r.mul(0.32))
            .add(vu(n, J(e.x.mul(6.7), c.mul(0.005).add(0.9), e.y.mul(6.7)), 0).r.mul(0.18)),
        p = d(u).toVar(),
        m = (e ? vu(n, J(u.x.mul(1.9), c.mul(0.003).add(0.7), u.y.mul(1.9)), 0).r : f(u)).toVar(),
        h = p.add(m.sub(0.5).mul(0.34)).toVar(),
        g = W(0.86, 0.42, o).toVar(),
        _ = g.mul(0.2),
        v = W(L(0.4).sub(_), L(0.465).sub(_.mul(0.55)), h).mul(
          B(W(0.01, 0.06, r), W(0.035, 0.16, r.add(m.sub(0.5).mul(0.12))), g),
        ),
        y = F(
          p
            .sub(d(u.add(a.mul(0.24))))
            .mul(5.5)
            .add(e ? m.sub(0.5) : m.sub(f(u.add(a.mul(0.055)))).mul(2.6))
            .add(0.34),
          0,
          1,
        ),
        b = C0(t),
        x = B(J(0.034, 0.05, 0.07), J(0.19, 0.095, 0.1), W(0.45, 0.97, o)),
        S = B(J(0.115, 0.135, 0.165), J(2.4, 1.05, 0.38), W(0.5, 0.96, o));
      return B(b, B(x, S, y.mul(y)), v.mul(B(L(0.9), L(0.97), g)));
    }),
  E0 = Tc(([e]) => {
    let t = F(e.div(118), 0, 1.4),
      n = q(U(e.mul(0.034).add(x0.seconds.mul(0.55))), ll(e.mul(0.029).add(x0.seconds.mul(0.47)))).mul(
        t.mul(5.5),
      );
    return q(x0.foot.x, x0.foot.y)
      .add(x0.lean.mul(ou(t, 1.35)))
      .add(n);
  }),
  ev = Tc(([e]) => {
    let t = F(e.div(118), 0, 1.3);
    return L(8.6)
      .add(t.mul(11))
      .add(ou(t, 2.4).mul(54))
      .mul(B(L(0.35), L(1), x0.foot.z));
  }),
  tv = (e) =>
    Tc(([t]) => {
      let n = y0(),
        r = t.y,
        i = F(R(t.sub(x0.eye)).div(170), 0, 2),
        a = q(t.x, t.z).sub(E0(r)).toVar(),
        o = R(a).toVar(),
        s = nl(a.y, a.x).div(b0),
        c = x0.seconds,
        l = r.div(110),
        u = vu(n, J(s.mul(2).add(l.mul(2.9)).sub(c.mul(0.42)), l.sub(c.mul(0.05)), o.div(95)), i),
        d = vu(n, J(s.mul(5).add(l.mul(7.2)).sub(c.mul(1.35)), l.mul(2.1).sub(c.mul(0.16)), o.div(48)), i),
        f = ev(r),
        p = vu(n, J(s.mul(11).add(l.mul(15.7)).sub(c.mul(2.6)), l.mul(5).sub(c.mul(0.4)), o.div(24)), i),
        m = e
          ? p
          : vu(n, J(s.mul(17).add(l.mul(24)).sub(c.mul(4.4)), l.mul(13).sub(c.mul(1.1)), o.div(13)), i),
        h = u.r
          .sub(0.5)
          .mul(1.3)
          .add(d.r.sub(0.5).mul(0.75))
          .add(p.r.sub(0.5).mul(0.5))
          .add(m.r.sub(0.5).mul(0.42)),
        g = B(L(4.2), L(38), ou(F(r.div(118), 0, 1), 1.7)),
        _ = pl(z(r, 0).div(-6.8)).mul(x0.foot.z).toVar(),
        v = f
          .sub(o)
          .add(_.mul(8.5))
          .add(h.mul(g.add(_.mul(13)))),
        y = F(r.sub(26).div(60), 0, 1).toVar(),
        b = (e ? u : vu(n, J(t.x.div(95), r.div(80).sub(c.mul(0.03)), t.z.div(95)), 0)).r,
        x = W(128, 52, r.add(b.sub(0.5).mul(70))).toVar(),
        S = W(46, 118, r).toVar(),
        C = W(
          B(L(-0.4), L(-3), y).sub(S.mul(12)).sub(_.mul(1.5)),
          B(L(2.6), L(8), y).add(S.mul(44)).add(_.mul(13)),
          v,
        ),
        w = B(C, C.mul(C).mul(W(0.36, 0.6, B(p.r.mul(0.4).add(m.r.mul(0.6)), L(1), C))), y).mul(
          W(-3, 0.5, r),
        ),
        T = W(B(L(-5), L(-40), S), -0.5, v)
          .mul(W(0.46, 0.64, B(p.r.mul(0.45).add(m.r.mul(0.55)), d.r.mul(0.6).add(p.r.mul(0.4)), S)))
          .mul(W(2, 14, r))
          .mul(x0.veil),
        E = vu(
          n,
          J(s.mul(4).sub(c.mul(0.8)).add(o.div(60)), r.div(38).sub(c.mul(0.22)), o.div(42).sub(c.mul(0.1))),
          i,
        ),
        D = e
          ? E
          : vu(
              n,
              J(
                s.mul(9).sub(c.mul(1.7)).add(o.div(21)),
                r.div(15).sub(c.mul(0.6)),
                o.div(16).sub(c.mul(0.25)),
              ),
              i,
            ),
        O = E.r.mul(0.58).add(D.r.mul(0.42)).toVar(),
        k = W(45, 130, R(q(x0.foot.x, x0.foot.y).sub(q(x0.eye.x, x0.eye.z)))),
        A = L(27)
          .add(k.mul(20))
          .add(O.sub(0.5).mul(B(L(26), L(46), k)))
          .add(r.mul(0.3)),
        j = W(A, A.sub(17), o)
          .mul(B(L(1.25), L(2.4), k))
          .mul(pl(r.div(B(L(-4.6), L(-11), k)).mul(B(L(1.8), L(0.7), O))))
          .mul(W(0.3, 0.56, O))
          .mul(W(46, 22, r))
          .mul(x0.foot.z),
        ee = u.r.mul(0.42).add(d.r.mul(0.34)).add(p.r.mul(0.14)).add(m.r.mul(0.1)),
        te = W(0.38, 0.62, B(ee, b, W(40, 100, r).mul(0.7)));
      return wu(w.add(T).mul(x), j, v, te);
    }),
  nv = (e) =>
    Tc(([t]) => {
      let n = y0(),
        r = x0.seconds,
        i = q(t.x, t.z)
          .sub(E0(L(118)))
          .toVar(),
        a = R(i).toVar(),
        o = L(520).div(a.add(190)).add(r.mul(0.028)),
        s = ll(o),
        c = U(o),
        l = q(i.x.mul(s).sub(i.y.mul(c)), i.x.mul(c).add(i.y.mul(s))),
        u = J(l.x.div(560), t.y.div(330), l.y.div(560)),
        d = vu(n, u),
        f = vu(n, u.mul(2.3).add(J(0.31, r.mul(0.003), 0.17))),
        p = e ? f : vu(n, u.mul(5.6).add(J(0, r.mul(0.004), 0))),
        m = W(210, 60, a).mul(58),
        h = a.add(d.r.sub(0.5).mul(330)).add(f.r.sub(0.5).mul(150)),
        g = W(330, 560, h).mul(260),
        _ = L(156).sub(m).add(g).sub(d.r.sub(0.42).mul(135)).sub(f.r.sub(0.45).mul(74));
      return F(
        t.y
          .sub(_)
          .div(26)
          .add(p.r.sub(0.55).mul(1.15))
          .add(
            W(170, 70, a)
              .mul(W(56, 100, t.y))
              .mul(1.1),
          ),
        0,
        1,
      );
    }),
  rv = bu(60),
  iv = bu(20);
function av([e, t]) {
  ((rv.value = e), (iv.value = t));
}
var ov = gu(new yc()),
  sv = gu(new yc()),
  cv = bu(new bc()),
  lv = Tc(() => {
    let e = (e, t) => sv.sample(pu.add(cv.mul(q(e, t))));
    return e(-0.5, -0.5).add(e(0.5, -0.5)).add(e(-0.5, 0.5)).add(e(0.5, 0.5)).mul(0.25);
  }),
  uv = (e) =>
    Tc(() => {
      let [t, n, r] = [tv(e), nv(e), T0(e)],
        i = q(pu.x, pu.y.oneMinus()).mul(2).sub(1),
        a = x0.unproject.mul(wu(i.x, i.y, 0.5, 1)),
        o = V(a.xyz.div(a.w).sub(x0.eye)).toVar(),
        s = x0.eye,
        c = hl(
          L(52.9829189).mul(hl(I(du.xy.add(x0.frame.mul(5.588238)), q(0.06711056, 0.00583715)))),
        ).toVar(),
        l = J(0).toVar(),
        u = L(1).toVar(),
        d = L(1).toVar(),
        f = L(0).toVar(),
        p = L(0).toVar(),
        m = x0.sun,
        h = F(I(o, m), 0, 1),
        g = W(0.35, -0.75, I(o, m)).toVar(),
        _ = z(R(q(o.x, o.z)), 0.02),
        v = q(x0.foot.x, x0.foot.y).add(x0.lean.mul(0.4)).sub(q(s.x, s.z)),
        y = I(v, q(o.x, o.z)).div(_.mul(_)),
        b = F(s.y.add(o.y.mul(z(y, 0))), 0, 178),
        x = E0(b).sub(q(s.x, s.z)),
        S = I(x, q(o.x, o.z)).div(_.mul(_)),
        C = ev(b)
          .add(26)
          .add(W(74, 44, b).mul(34))
          .add(W(50, 118, b).mul(70)),
        w = Cl(C.div(_), 230),
        T = tl(o.x.mul(x.y).sub(o.z.mul(x.x))).div(_),
        E = z(S.sub(w), 0.5).toVar(),
        D = S.add(w).toVar();
      (Ec(o.y.lessThan(-1e-4), () => {
        D.assign(Cl(D, z(s.y.sub(x0.ground), 0.1).div(o.y.negate())));
      }),
        Ec(o.y.greaterThan(1e-4), () => {
          D.assign(Cl(D, L(168).sub(s.y).div(o.y)));
        }),
        Ec(T.lessThan(C).and(D.greaterThan(E)), () => {
          let n = D.sub(E).div(rv),
            r = n.toVar(),
            i = E.add(n.mul(c)).toVar();
          el({ start: 0, end: rv, type: `int`, condition: `<` }, () => {
            let a = s.add(o.mul(i)).toVar(),
              c = t(a).toVar(),
              _ = c.x.mul(1.1).add(c.y.mul(0.17)).toVar(),
              v = e ? z(L(1.2), i.mul(0.022)) : z(L(0.5), i.mul(0.011));
            (r.assign(H(c.z.greaterThan(-0.5), v, F(c.z.negate().mul(0.5), v, n))),
              Ec(_.greaterThan(0.0015), () => {
                let n = q(a.x, a.z).sub(E0(a.y)),
                  o = I(V(n.add(1e-4)), V(q(m.x, m.z)))
                    .mul(0.5)
                    .add(0.5),
                  s = e ? void 0 : t(a.add(m.mul(11))),
                  v = s ? pl(s.x.mul(-3.4).sub(s.y.mul(0.9))) : W(0.4, 0.95, o),
                  y = e ? void 0 : t(a.add(J(m.x, 0.55, m.z).mul(1.9))),
                  b = y ? F(c.z.sub(y.z).mul(0.2).add(0.42), 0, 1) : c.w.mul(0.7).add(0.1),
                  x = F(a.y.div(118), 0, 1),
                  S = F(c.y.mul(0.8).add(pl(a.y.div(-7)).mul(0.95)), 0, 1),
                  C = B(J(0.0135, 0.0195, 0.0235), J(0.034, 0.0215, 0.013), S),
                  w = pl(z(a.y.sub(x0.ground), 0).div(-7))
                    .mul(0.62)
                    .oneMinus(),
                  T = W(-3, 16, c.z),
                  E = C.mul(B(L(1.5), L(0.34), T))
                    .mul(B(L(0.42), L(1.45), c.w))
                    .mul(B(L(0.22), L(2.1), b))
                    .mul(B(L(1.25), L(0.7), x)),
                  D = x0.sunColor
                    .mul(v)
                    .mul(L(0.04).add(ou(h, 5).mul(0.42)).add(g.mul(0.036)))
                    .mul(B(L(0.3), L(1.3), c.w))
                    .mul(B(L(0.12), L(1.9), b))
                    .mul(B(L(1), L(0.5), x))
                    .mul(B(L(0.25), B(L(2.1), L(0.95), g), ou(o, 3)))
                    .mul(w),
                  O = E.mul(B(L(1), L(0.42), g))
                    .add(J(0.0075, 0.0098, 0.0115))
                    .add(D.mul(B(B(J(0.72, 0.9, 1.35), J(0.5, 0.66, 0.92), g), J(0.62, 0.42, 0.26), S)))
                    .toVar(),
                  k = q(a.x, a.z).sub(x0.flash.xy);
                O.addAssign(
                  J(0.62, 0.74, 1)
                    .mul(x0.flash.z)
                    .mul(pl(I(k, k).div(-42e3)))
                    .mul(c.w.mul(0.34).add(0.03))
                    .mul(x),
                );
                let A = L(1).sub(pl(_.mul(r).negate()));
                l.addAssign(O.mul(A).mul(u));
                let j = A.mul(u);
                (f.addAssign(i.mul(j)), p.addAssign(j), u.mulAssign(L(1).sub(A)), d.mulAssign(L(1).sub(A)));
              }),
              i.addAssign(r),
              Ec(u.lessThan(0.015).or(i.greaterThan(D)), () => {
                Cc();
              }));
          });
        }));
      let O = F(d.sub(0.16).div(0.84), 0, 1).toVar();
      (l.mulAssign(
        L(1)
          .sub(O)
          .div(z(L(1).sub(d), 0.001)),
      ),
        u.assign(O),
        d.assign(O),
        Ec(o.y.greaterThan(0.012).and(u.greaterThan(0.02)), () => {
          let t = L(40),
            i = z(t.sub(s.y).div(o.y), 0),
            a = L(268).sub(s.y).div(o.y),
            d = Cl(a.sub(i), 900).div(iv),
            f = i.add(d.mul(c)).toVar(),
            p = L(1).toVar(),
            h = J(0).toVar();
          el({ start: 0, end: iv, type: `int`, condition: `<` }, () => {
            let t = s.add(o.mul(f)).toVar(),
              r = n(t).toVar();
            (Ec(r.greaterThan(0.01), () => {
              let i = J(m.x, -0.25, m.z).mul(46),
                a = e ? r.oneMinus().mul(0.22) : F(r.sub(n(t.add(i))).add(0.06), 0, 1),
                s = F(t.y.sub(78).div(150), 0, 1),
                c = B(J(0.075, 0.1, 0.11), J(0.006, 0.0105, 0.0135), W(0.05, 0.75, r)),
                l = V(q(o.x, o.z)),
                u = ou(
                  I(l, V(q(m.x, m.z)))
                    .mul(0.5)
                    .add(0.5),
                  3,
                ),
                f = x0.sunColor
                  .mul(a)
                  .mul(B(L(0.004), L(0.13), u))
                  .mul(L(1).sub(s.mul(0.6))),
                g = q(t.x, t.z).sub(x0.flash.xy),
                _ = x0.flash.z.mul(pl(I(g, g).div(-42e3))).mul(r),
                v = pl(t.y.sub(48).div(-34)),
                y = B(J(0.014, 0.03, 0.038), J(0.72, 0.29, 0.17), u.mul(u))
                  .mul(v)
                  .mul(L(1).sub(W(0.2, 0.95, r).mul(0.75))),
                b = W(520, 110, R(q(t.x, t.z).sub(x0.foot.xy).sub(x0.lean))),
                x = B(
                  c.add(f).add(y),
                  J(0.017, 0.024, 0.029).mul(r.oneMinus().mul(1.6).add(0.45)).add(f.mul(0.3)),
                  b.mul(0.88),
                ).add(J(0.62, 0.74, 1).mul(_)),
                S = L(1).sub(pl(r.mul(d).mul(-0.05)));
              (h.addAssign(x.mul(S).mul(p)), p.mulAssign(L(1).sub(S)));
            }),
              Ec(p.lessThan(0.02), () => {
                Cc();
              }),
              f.addAssign(d));
          });
          let g = pl(i.div(-2600)).mul(W(0.012, 0.085, o.y)),
            _ = r(o),
            v = B(_, h.add(_.mul(p)), g);
          (l.addAssign(v.mul(u)), u.assign(0));
        }),
        Ec(u.greaterThan(0.01), () => {
          l.addAssign(r(o).mul(u));
        }));
      let k = wu(l, L(1).sub(d)),
        A = H(l.r.add(l.g).add(l.b).greaterThanEqual(0), k, wu(0)).toVar(),
        j = W(0.05, 0.4, A.w),
        ee = H(p.greaterThan(0.02), f.div(z(p, 0.02)), z(S, 5)),
        te = B(L(2500), ee, j),
        ne = s.add(o.mul(te)).toVar(),
        M = E0(F(ne.y, 0, 118)),
        re = q(ne.x, ne.z).sub(M),
        N = ll(x0.turned),
        ie = U(x0.turned),
        ae = q(re.x.mul(N).add(re.y.mul(ie)), re.y.mul(N).sub(re.x.mul(ie))),
        oe = M.add(ae).sub(x0.moved),
        se = B(ne, J(oe.x, ne.y, oe.y), j),
        ce = x0.before.mul(wu(se, 1)),
        le = q(ce.x.div(ce.w), ce.y.div(ce.w).negate()).mul(0.5).add(0.5).toVar(),
        ue = le.x
          .greaterThan(0.001)
          .and(le.x.lessThan(0.999))
          .and(le.y.greaterThan(0.001))
          .and(le.y.lessThan(0.999))
          .and(ce.w.greaterThan(0)),
        de = ov.sample(le).toVar(),
        fe = de.r.greaterThanEqual(0).and(de.r.lessThan(1e3)),
        pe = R(le.sub(pu).mul(q(960, 540))),
        me = W(0.12, 0.45, tl(de.w.sub(A.w))).mul(W(3, 12, pe));
      return B(A, H(fe, de, A), H(ue, B(x0.keep, x0.keepNear, j).mul(me.oneMinus()), L(0)));
    }),
  dv = new ws(),
  fv = (e, t) => {
    let n = R(q(e.x, e.z).sub(q(Y.foot.x, Y.foot.y)));
    return W(58, 18, n)
      .mul(F(L(1).sub(e.y.div(26)), 0, 1))
      .mul(0.32)
      .mul(W(8, 70, t));
  },
  pv = J(0.16, 0.105, 0.058),
  mv = bu(1080).setGroup(lu),
  hv = bu(1.9).setGroup(lu),
  gv = (e) => F(L(1).sub(pl(ou(e.div(mv), hv).negate())), 0, 0.94),
  _v = Tc(([e, t]) => {
    let n = t.sub(ol),
      r = R(n),
      i = C0(V(J(n.x, z(n.y, r.mul(0.02)), n.z))).mul(B(L(0.86), L(1), W(500, 1500, r))),
      a = B(e, i, gv(r));
    return B(a, pv, fv(t, r));
  });
function vv(e, t) {
  let n = _v(El.rgb, au),
    r = t
      ? B(
          n,
          J(0.105, 0.1, 0.098),
          W(22, 105, R(au.sub(ol)))
            .mul(t)
            .mul(0.62),
        )
      : n,
    i = r.r.add(r.g).add(r.b);
  return (
    (e.outputNode = wu(H(i.greaterThanEqual(0).and(i.lessThan(300)), r, J(0.03)), El.a)),
    (e.fog = !1),
    yv.set(e, { much: t }),
    e
  );
}
var yv = new WeakMap(),
  bv = (e) => yv.get(e);
function xv(e, t) {
  let n = t.sub(ol),
    r = R(n),
    i = V(J(n.x, z(n.y, r.mul(0.02)), n.z)),
    a = K(wu(C0(i).mul(B(L(0.86), L(1), W(500, 1500, r))), gv(r))),
    o = K(fv(t, r));
  return B(B(e, a.rgb, a.a), pv, o);
}
function Sv(e, t) {
  let n = xv(F(El.rgb, 0, 100), au),
    r =
      t &&
      K(
        W(22, 105, R(au.sub(ol)))
          .mul(t)
          .mul(0.62),
      );
  return ((e.outputNode = wu(r ? B(n, J(0.105, 0.1, 0.098), r) : n, El.a)), (e.fog = !1), e);
}
var Cv = () => ({
    yaw: 0,
    pitch: 0,
    wantedYaw: 0,
    wantedPitch: 0,
    yawPace: 0,
    pitchPace: 0,
    rested: 1 / 0,
    nudged: 0,
    stilled: 1 / 0,
    isHeld: !1,
  }),
  wv = 3,
  Tv = 0.25,
  Ev = 0.0036,
  ey = -0.45,
  ty = 0.85,
  ny = 0.21,
  ry = 0.04,
  iy = 22,
  ay = 2.6,
  oy = 2.1,
  sy = 4.2;
function cy(e, t, n, r = 1) {
  (e.stilled > Tv && (e.nudged = 0), (e.stilled = 0), (e.nudged += Math.hypot(t, n)));
  let i = e.wantedYaw !== 0;
  if (e.nudged > (i ? wv : 14)) ((e.rested = 0), (e.yawPace = e.pitchPace = 0));
  else if (!i) return;
  ((e.wantedYaw += t * Ev * r), (e.wantedPitch = Math.max(ey, Math.min(ty, e.wantedPitch + n * Ev * r))));
}
function ly(e, t, n, r) {
  let i = Math.max(-2.1, Math.min(oy, t - (e * r + t * 2) * r * n)),
    a = e + i * n;
  return a * e <= 0 || Math.abs(a) < 0.002 ? [0, 0] : [a, i];
}
function uy(e, t, n, r) {
  if (((e.stilled += t), (e.rested = e.isHeld ? 0 : e.rested + t), !n || e.rested > 1.5)) {
    let t = Math.round(e.wantedYaw / (Math.PI * 2)) * Math.PI * 2;
    ((e.wantedYaw -= t), (e.yaw -= t));
  }
  if (!n)
    (([e.wantedYaw, e.yawPace] = ly(e.wantedYaw, e.yawPace, t, ay * 2)),
      ([e.wantedPitch, e.pitchPace] = ly(e.wantedPitch, e.pitchPace, t, ay * 2)));
  else if (e.rested > 1.5) {
    let n = t * Math.max(0, Math.min(1, (r - sy) / 4.2));
    [e.wantedYaw, e.yawPace] = ly(e.wantedYaw, e.yawPace, n, ay);
    let i = Math.abs(e.wantedPitch) < ry ? 0 : Math.max(-0.21, Math.min(ny, e.wantedPitch)),
      [a, o] = ly(e.wantedPitch - i, e.pitchPace, n, ay);
    ((e.wantedPitch = i + a), (e.pitchPace = o));
  }
  let i = 1 - Math.exp(-t * iy);
  ((e.yaw += (e.wantedYaw - e.yaw) * i),
    (e.pitch += (e.wantedPitch - e.pitch) * i),
    e.wantedYaw === 0 && Math.abs(e.yaw) < 5e-4 && (e.yaw = 0),
    e.wantedPitch === 0 && Math.abs(e.pitch) < 5e-4 && (e.pitch = 0));
}
var dy = new To(0, 1, 0),
  fy = new To(),
  py = new yo(),
  my = new yo();
function hy(e, t, n) {
  if (n.yaw === 0 && n.pitch === 0) return;
  (py.setFromAxisAngle(dy, -n.yaw),
    fy.set(1, 0, 0).applyQuaternion(e.quaternion).applyQuaternion(py).setY(0).normalize(),
    py.premultiply(my.setFromAxisAngle(fy, -n.pitch)),
    e.position.sub(t).applyQuaternion(py).add(t),
    e.quaternion.premultiply(py));
  let r = ga(e.position.x, e.position.z) + 0.8;
  e.position.y < r && (e.position.y = r);
}
var gy = Cv();
function _y(e, t) {
  let n = (n) => {
      if (
        !(function (e, t, n, r) {
          return t && e.pointerType === `mouse` && (n || (e.buttons !== 0 && r));
        })(n, e(), !!document.pointerLockElement, n.target instanceof HTMLCanvasElement)
      )
        return;
      let { speed: r, isInverted: i } = t();
      cy(gy, n.movementX, i ? -n.movementY : n.movementY, r);
    },
    r = (e) => {
      e.button === 2 && (gy.isHeld = e.type === `mousedown`);
    },
    i = () => {
      gy.isHeld = !1;
    };
  return (
    window.addEventListener(`pointermove`, n),
    window.addEventListener(`mousedown`, r),
    window.addEventListener(`mouseup`, r),
    window.addEventListener(`blur`, i),
    () => {
      (window.removeEventListener(`pointermove`, n),
        window.removeEventListener(`mousedown`, r),
        window.removeEventListener(`mouseup`, r),
        window.removeEventListener(`blur`, i),
        i());
    }
  );
}
var X = {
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
    look: new To(),
    eye: new To(),
  },
  vy = new To(),
  yy = new To(),
  by = new To(),
  xy = new To(),
  Sy = new To(),
  Cy = new To(),
  wy = 0.35,
  Ty = 9.6,
  Ey = 3.2,
  e2 = 1.3,
  t2 = 2.6,
  n2 = 0.7,
  r2 = 8,
  i2 = 2.3,
  a2 = 2.6,
  o2 = new yo(),
  s2 = (e) => e - Math.PI * 2 * Math.round(e / (Math.PI * 2)),
  c2 = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  };
function l2(e, t) {
  let n = P.mine;
  if (!n) {
    (e.position.set(0, 7, 150), e.lookAt(P.storm.x, 34, P.storm.z), (X.isPlaced = !1));
    return;
  }
  let { storm: r } = P,
    i = Math.hypot(n.velocity.x, n.velocity.z),
    a = n.mode === na.Ground,
    o = n.yaw,
    s = n.mode === na.Air && n.isTumbling;
  if (s) o = Math.atan2(-(r.x - n.position.x), -(r.z - n.position.z));
  else if (i > 5 && n.mode !== na.Lifted) {
    let e = s2(Math.atan2(-n.velocity.x, -n.velocity.z) - n.yaw);
    (Math.abs(e) < 1.9 || !a) && (o += e * (a ? 0.6 : 1));
  }
  let c = s2(Math.atan2(-(r.x - n.position.x), -(r.z - n.position.z)) - o),
    l = 1 - c2((n.distance - 45) / 110),
    u =
      Math.max(-0.8, Math.min(0.8, c * 0.62)) *
      (Math.abs(c) > 2.5 ? Math.max(0, 1 - (Math.abs(c) - 2.5) / 0.6) : 1) *
      (0.3 + 0.7 * l);
  n.position.distanceToSquared(Sy) > 900 && (X.isPlaced = !1);
  let d = X.isPlaced && !P.isLined;
  X.isPlaced || ((X.yaw = o + u), (X.yawRate = 0));
  let f = s ? 3.4 : Ey - 0.6 * l;
  X.yawRate += (s2(o + u - X.yaw) * f * f - X.yawRate * 2 * f) * Math.min(t, 0.05);
  let p = e2 + t2 * c2((Math.abs(s2(o + u - X.yaw)) - 0.6) / 0.7);
  X.yawRate = Math.max(-p, Math.min(p, X.yawRate));
  let m = X.yawRate * t;
  if (a && i > 5) {
    let e = s2(o - X.yaw - m),
      n = Math.abs(e) - n2;
    n > 0 && (m += Math.sign(e) * n * (1 - Math.exp(-t * r2)));
  }
  X.yaw += Math.max(-2.3 * t, Math.min(i2 * t, m));
  let { yaw: h } = X;
  by.set(-Math.sin(h), 0, -Math.cos(h));
  let g = n.mode === na.Lifted;
  (xy.copy(n.position).sub(Sy),
    (!X.isPlaced || xy.lengthSq() > 16) && xy.copy(n.velocity).multiplyScalar(t),
    Sy.copy(n.position));
  let _ = n.mode === na.Air && n.modeAge > 0.15 && !a;
  X.up += (+!!g - X.up) * Math.min(1, t * (g ? (n.shovedAge >= 0 && n.shovedAge < 1.3 ? 1.5 : 3.2) : 4));
  let v = 0;
  for (let e of P.cars) {
    if (e === n || e.mode === na.Lifted) continue;
    let t = e.position.x - n.position.x,
      r = e.position.z - n.position.z,
      i = -(t * by.x + r * by.z),
      a = Math.abs(t * by.z - r * by.x);
    v = Math.max(v, c2((i + 1) / 3) * c2((12 - i) / 3) * c2((4.6 - a) / 2.2));
  }
  let y =
    2.15 +
    Math.max(v * 1.3, P.clock < X.foeUntil ? 0.8 + 1 * X.trail : 0) -
    (P.clock < X.preyUntil ? 0.6 * (1 - v) : 0);
  X.height += (y - X.height) * Math.min(1, t * (y < X.height ? (a ? wy : 2) : v > 0.3 ? 4 : 2));
  for (let e of P.cars) e !== n && dm(e, n) && ((X.foe = e.seat), (X.foeUntil = P.clock + 0.7));
  let b = n.shovedAge >= 0 && n.shovedAge < 1.3;
  b && ((X.foe = n.shovedBy), (X.foeUntil = P.clock + 0.1));
  for (let e of P.cars) {
    if (e === n) continue;
    let t = e.shovedBy === n.seat && e.blowAge < 1.3;
    (t || dm(n, e)) && ((X.prey = e.seat), (X.preyUntil = P.clock + (t ? 0.1 : 0.5)));
  }
  let x =
      !(!b && P.cars.some((e) => e.seat === X.prey && e.shovedBy === n.seat && e.blowAge < 1.3)) &&
      P.clock <= X.foeUntil,
    S =
      (g && !b) || (!x && P.clock > X.preyUntil)
        ? void 0
        : P.cars.find((e) => e.seat === (x ? X.foe : X.prey)),
    C = 0,
    w = 0;
  if (S) {
    let e = S.position.x - n.position.x,
      t = S.position.z - n.position.z;
    ((C = x ? Math.min(5, Math.max(0, -(e * by.x + t * by.z))) : 0),
      (w = Math.max(-6, Math.min(6, t * by.x - e * by.z))));
  }
  S && Math.abs(w) > 0.6 && (X.foeSide = Math.sign(w));
  let T = c2((C - 0.8) / 3);
  X.trail += ((x ? T : 0) - X.trail) * Math.min(1, t * 6);
  let E = S ? w * 0.32 * (1 - T) - X.foeSide * 2.8 * T : 0,
    D = e.aspect < 1 ? 0.4 : 1;
  ((X.side += (E * D - X.side) * Math.min(1, t * (S ? 3 : 2))),
    (X.aside += (w * D - X.aside) * Math.min(1, t * (S ? 3 : 1.8))));
  let O = (S ? C * 0.5 + (x ? 0.7 : 0.3) : 0) + 5.9 + i * 0.02 + (_ ? 2.5 : 0) + (s ? 2 : 0);
  ((X.boom += (O - X.boom) * Math.min(1, t * (a ? 1.4 : 4))),
    (X.boosting = n.isBoosting && !g ? X.boosting + t : 0));
  let k =
    X.boosting > 0
      ? X.boosting < 0.12
        ? (0.95 * X.boosting) / 0.12
        : 0.5 + 0.45 * Math.exp((0.12 - X.boosting) * 3.2)
      : 0;
  if (
    ((X.gone += (k - X.gone) * Math.min(1, t * (k > X.gone ? 30 : 5))),
    vy.copy(n.position).addScaledVector(by, -X.boom - X.gone - Math.max(0, X.height - 2.15) * 0.7),
    (vy.y += X.height),
    yy.copy(n.position).addScaledVector(by, 7),
    (yy.y += 1.7 + l * 0.6 - Math.max(0, X.height - 2.15) * 1.1),
    (vy.x -= by.z * X.side),
    (vy.z += by.x * X.side),
    (yy.x -= by.z * X.aside * 0.3),
    (yy.z += by.x * X.aside * 0.3),
    s)
  ) {
    let e = n.position.y - ga(n.position.x, n.position.z),
      t = Math.min(1, e / 12);
    ((vy.y -= t * 2.2), (yy.y += t * 1.5));
  }
  let A = b && n.shovedAge < 0.8 ? P.cars.find((e) => e.seat === n.shovedBy) : void 0;
  A && (X.doer = A.seat);
  let j = A ?? (X.left > 0.01 ? P.cars.find((e) => e.seat === X.doer) : void 0),
    ee = j ? Math.hypot(n.position.x - j.position.x, n.position.z - j.position.z) : 0;
  X.left += ((A && g ? 1 : 0) - X.left) * Math.min(1, t * (A ? 9 : 3.2));
  let te = P.cars.find(
    (e) => e !== n && e.shovedBy === n.seat && e.mode === na.Lifted && e.blowAge < 2.6 && e.modeAge < 2,
  );
  te && (X.victim = te.seat);
  let ne = X.watch > 0.01 || te ? P.cars.find((e) => e.seat === X.victim) : void 0;
  if (
    ((X.watch += ((te && a && !b ? 1 : 0) - X.watch) * Math.min(1, t * (te ? 3.5 : 1.6))),
    ne && X.watch > 0.01)
  ) {
    let e = yy.distanceTo(vy);
    (by.copy(ne.position).sub(vy).setLength(e).add(vy), yy.lerp(by, 0.62 * D * c2(X.watch)));
  }
  if (X.up > 0.001) {
    let e = n.position.x - r.x,
      t = n.position.z - r.z,
      i = Math.hypot(e, t) || 1,
      a = c2(X.up),
      o = n.modeAge * 0.9,
      s = 8.8 - Math.cos(o),
      c = 4.5,
      l = n.position.x + (e / i) * s + (t / i) * c,
      u = n.position.z + (t / i) * s - (e / i) * c;
    (vy.lerp(by.set(l, n.position.y + 3.4, u), a),
      yy.lerp(by.set(n.position.x - (e / i) * 1.6, n.position.y - 1.6, n.position.z - (t / i) * 1.6), a));
  }
  if (j && X.left > 0.01) {
    let e = (n.position.x - j.position.x) / (ee || 1),
      t = (n.position.z - j.position.z) / (ee || 1);
    X.left < 0.15 &&
      (X.leftSide = Math.sign((P.storm.x - j.position.x) * t - (P.storm.z - j.position.z) * e) || 1);
    let r = c2(X.left),
      i = Math.min(7.4, 10.5 - ee);
    (by.set(
      j.position.x - e * i + t * X.leftSide * 2.6,
      j.position.y + 3.3,
      j.position.z - t * i - e * X.leftSide * 2.6,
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
  for (let e of P.cars) {
    if (e === n || e.mode === na.Lifted) continue;
    let t = Math.hypot(e.position.x - vy.x, e.position.z - vy.z);
    t < 6.4 &&
      e.position.y < vy.y + 1 &&
      (M = Math.max(M, e.position.y + 1.4 + 2.5 * c2((6.4 - t) / 3.6) - vy.y));
  }
  ((X.lift += (M - X.lift) * Math.min(1, t * (M < X.lift ? (a ? wy * 2 : 6) : 9))),
    (vy.y += X.lift),
    (X.isPlaced ||= (X.eye.copy(vy), X.look.copy(yy), !0)));
  let re = 1 - Math.exp(-t * (g ? 5 : 30 - X.left * 18));
  (X.eye.add(xy),
    X.look.add(xy),
    X.eye.distanceToSquared(vy) > 1600 && (X.eye.copy(vy), X.look.copy(yy)),
    X.eye.lerp(vy, re),
    X.look.lerp(yy, 1 - Math.exp(-t * (g ? 4 : 18))),
    Cy.copy(X.eye).sub(n.position));
  let N = Ty + 1.9000000000000004 * Math.max(c2(X.up), c2(X.left), +!a);
  Cy.length() > N && X.eye.copy(n.position).add(Cy.setLength(N));
  let ie = ga(X.eye.x, X.eye.z) + 0.8;
  (X.eye.y < ie && (X.eye.y = ie), (X.dread += (fi(n) - X.dread) * Math.min(1, t * 4)));
  let { dread: ae } = X,
    oe = l * l * 0.022 + ae * 0.055 * (g ? 0.3 : 1) + (g ? 0.012 : 0),
    se = n.shovedAge >= 0 && n.shovedAge < 0.5 ? (0.5 - n.shovedAge) * 0.6 : 0,
    ce =
      P.cars.reduce(
        (e, t) =>
          t !== n && t.shovedBy === n.seat && t.shovedAge >= 0 ? Math.max(e, 0.28 - t.shovedAge) : e,
        0,
      ) * 0.9,
    le = Math.max(0, 0.34 - n.landedAge) * 1.2,
    ue = oe + se + ce + le + (X.boosting > 0 ? 0.007 + 0.045 * Math.max(0, 1 - X.boosting / 0.16) : 0),
    de = P.clock;
  (e.position.copy(X.eye),
    (e.position.x += Math.sin(de * 31) * ue * 0.6),
    (e.position.y += Math.sin(de * 37 + 1) * ue),
    e.lookAt(X.look),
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
  ((X.fov += (pe - X.fov) * Math.min(1, t * (a ? 1.5 : 4))),
    (X.wide += ((X.boosting > 0 ? 9 : 0) - X.wide) * Math.min(1, t * (X.boosting > 0 ? 14 : 3.5))));
  let me = Math.min(n.struckAge, n.blowAge);
  ((e.fov = X.fov + X.wide - 3.5 * c2(me / 0.06) * Math.max(0, 1 - me / 0.5) ** 2),
    (e.near = 0.2),
    (e.far = 7e3));
  let he = a ? -(n.velocity.x * Math.sin(n.yaw) + n.velocity.z * Math.cos(n.yaw)) : i;
  (uy(gy, t, wr() && X.line === 0, he),
    hy(e, n.position, gy),
    (X.line = P.isLined ? 1 : Math.max(0, X.line - t / 1.5)),
    X.line > 0 && v2(e, c2(X.line)),
    e.aspect < 1 && !P.isLined && e.rotateX(-0.085),
    e.aspect < 1 && (e.fov = (Math.atan(Math.tan((e.fov * Math.PI) / 360) * 1.45) * 360) / Math.PI),
    P.isLined || d2(e, n.position, Math.max(c2(X.up / 0.5), c2(X.watch / 0.4))),
    e.updateProjectionMatrix(),
    e.updateMatrixWorld());
}
var u2 = new To();
function d2(e, t, n) {
  if (n <= 0 || (e.updateMatrixWorld(), e.worldToLocal(u2.copy(t)), u2.z > -1)) return;
  let r = Math.tan((e.fov * Math.PI) / 360),
    i = (e, t, n) => {
      let r = Math.atan2(e, -u2.z);
      return Math.max(0, r - Math.atan(n)) + Math.min(0, r - Math.atan(t));
    };
  (e.rotateY(-i(u2.x, -0.6 * r * e.aspect, 0.6 * r * e.aspect) * n),
    e.rotateX(i(u2.y, -0.42 * r, 0.46 * r) * n));
}
var f2 = new To(),
  p2 = new To(),
  m2 = new yo(),
  h2 = 17,
  g2 = new go(),
  _2 = new To(0, 1, 0);
function v2(e, t) {
  let n = 1 / 0,
    r = -1 / 0,
    i = 0;
  for (let { position: e } of P.cars)
    ((n = Math.min(n, e.x)), (r = Math.max(r, e.x)), (i = Math.max(i, e.z)));
  let a = P.mine?.position.x ?? (n + r) / 2,
    o = Math.min(r - n, h2);
  ((r = Math.min(r, Math.max(n + o, a + o / 2))), (n = r - o));
  let s = r - n,
    c = e.aspect < 1,
    l = Math.max(7.4, c ? (s + 3.4) / (1.35 * e.aspect) : 2 + (s + 2.6) / 0.76),
    u = Math.max(0, 1.65 - e.aspect) * 0.5 * l,
    d = Math.sin(P.clock * 0.17);
  (f2.set((c ? (n + r) / 2 : r + 1.3 - (l - 2) * 0.69 + u) + d * 0.35, 0, i + l),
    (f2.y = ga(f2.x, f2.z) + 1.25 + s * 0.09),
    p2.set(f2.x - (c ? 0 : 0.8), f2.y + (c ? 2.7 : 1.35 - s * 0.012) + d * 0.05, f2.z - 10),
    m2.setFromRotationMatrix(g2.lookAt(f2, p2, _2)),
    e.position.lerp(f2, t),
    e.quaternion.slerp(m2, t),
    (e.fov += (50 - e.fov) * t));
}
var y2 = new To(),
  b2 = {};
function x2(e, t, n) {
  let { camera: r } = b2;
  if (!r) return !0;
  if ((y2.set(e, t, n).project(r), Math.abs(y2.x) > 0.95 || Math.abs(y2.y) > 1.2 || y2.z > 1)) return !1;
  let { storm: i } = P,
    a = e - r.position.x,
    o = n - r.position.z,
    s = Math.hypot(a, o) || 1,
    c = i.x - r.position.x,
    l = i.z - r.position.z,
    u = (c * a + l * o) / s,
    d = Math.abs(c * o - l * a) / s;
  return !(u > 0 && u < s - 8 && d < 13);
}
function S2(e) {
  let [t, n] = Ta(!1),
    [r, i] = Ta(!1);
  (xa(() => {
    let t = () => {},
      { land: r, trucks: a } = e();
    return (
      a.then(() => i(!0)),
      r.then(() => {
        (n(!0), (t = b_(4, () => i(!0))));
      }),
      () => t()
    );
  }, []),
    te(`the fields and the leaves`, !t, { limitSeconds: 45 }),
    te(`the trucks`, !r, { limitSeconds: 45 }));
}
var C2 = (function () {
    let e = () => new fc(960, 540, { type: ms, depthBuffer: !1, magFilter: Ss, minFilter: Ss }),
      t = e(),
      n = e(),
      r = e(),
      i,
      a = gu(t.texture),
      o = !1,
      s = 0,
      c = new xc(),
      l = (e, t) => {
        let n = new ic();
        return ((n.name = e), (n.fragmentNode = t()), (n.depthTest = !1), (n.depthWrite = !1), n);
      },
      u = !1,
      d = new Map(),
      f = new lc(void 0);
    return {
      picture: a,
      setSize(e, i) {
        let a = Math.max(8, Math.round(e)),
          s = Math.max(8, Math.round(i));
        (t.width !== a || t.height !== s) && (t.setSize(a, s), n.setSize(a, s), r.setSize(a, s), (o = !1));
      },
      setBare(e) {
        u = e;
      },
      draw(e, p) {
        let m = d.get(u);
        (m || d.set(u, (m = l(`atmosphere`, uv(u)))),
          (f.material = m),
          p.updateMatrixWorld(),
          x0.eye.value.setFromMatrixPosition(p.matrixWorld),
          dv.copy(p.projectionMatrixInverse),
          x0.unproject.value.multiplyMatrices(p.matrixWorld, dv),
          (x0.frame.value = (x0.frame.value + 1) % 64));
        let h = e.getRenderTarget();
        (c.distanceToSquared(x0.eye.value) > 400 && (o = !1), c.copy(x0.eye.value));
        let g = Math.hypot(x0.foot.value.x - x0.eye.value.x, x0.foot.value.y - x0.eye.value.z);
        ((x0.keep.value = o ? 0.82 : 0),
          (x0.keepNear.value = o ? 0.62 + 0.2 * Math.min(1, Math.max(0, (g - 40) / 70)) : 0));
        let _ = x0.flash.value.z,
          v = Math.min(1, Math.abs(_ - s) / (Math.max(_, s) * 0.35 + 0.05));
        ((s = _),
          (x0.keep.value *= 1 - v * 0.9),
          (x0.keepNear.value *= 1 - v * 0.9),
          (ov.value = t.texture),
          e.setRenderTarget(n),
          f.render(e),
          ([t, n] = [n, t]),
          (a.value = t.texture),
          u &&
            ((i ??= l(`atmosphere soften`, lv)),
            (f.material = i),
            (sv.value = t.texture),
            cv.value.set(1 / t.width, 1 / t.height),
            e.setRenderTarget(r),
            f.render(e),
            (a.value = r.texture)),
          e.setRenderTarget(h),
          x0.before.value.multiplyMatrices(p.projectionMatrix, p.matrixWorldInverse),
          (o = !0));
      },
      dispose() {
        (t.dispose(), n.dispose(), r.dispose(), i?.dispose());
        for (let e of d.values()) e.dispose();
      },
    };
  })(),
  w2 = Tc(([e, t]) => {
    let n = V(J(e.x, z(e.y, 0.03), e.z)),
      r = sl.mul(cl.mul(wu(n, 0))),
      i = J(r.x.div(r.w).mul(0.5).add(0.5), r.y.div(r.w).mul(-0.5).add(0.5), r.w).toVar(),
      a = C2.picture.sample(i.xy).rgb,
      o = W(0.5, 0.42, tl(i.x.sub(0.5)))
        .mul(W(0.5, 0.42, tl(i.y.sub(0.5))))
        .mul(i.z.greaterThan(0).select(1, 0));
    return B(C0(n), a, o.mul(t.oneMinus()));
  }),
  T2 = { radius: bu(23.3), color: bu(new ao(`#ff8a1c`)), strength: bu(0) },
  E2 = (e) => {
    let t = nl(e.y.sub(Y.foot.y), e.x.sub(Y.foot.x)).mul(26 / (Math.PI * 2)),
      n = hl(t.sub(Y.seconds.mul(0.55)));
    return L(W(0, 0.05, n).mul(W(0.72, 0.66, n)));
  },
  e4 = new ao(`#ff8a1c`),
  t4 = new ao(),
  n4 = -2;
function r4() {
  let { mine: e, closest: t } = P,
    n = t && t.mode === na.Ground && P.phase === fa.Storm ? t : void 0;
  if ((n?.seat ?? -1) !== n4 && ((n4 = n?.seat ?? -1), t4.copy(e4), n)) {
    let { h: e, s: t } = t4.set(rd(n.paint)).getHSL({ h: 0, s: 0, l: 0 });
    t4.setHSL(e, Math.min(1, t * 1.2), 0.55);
  }
  T2.color.value.lerp(t4, 1 - Math.exp(-P.delta * 12));
  let r = P.phase === fa.Storm || P.phase === fa.Ready,
    i = e && e.mode === na.Ground ? Math.max(0, Math.min(1, 1 - (e.distance - 22 - 2) / 26)) : 0,
    a = r ? 0.5 + i * i * 0.75 : 0;
  T2.strength.value += (a - T2.strength.value) * Math.min(1, P.delta * 4);
}
var i4 = typeof location < `u` && new URLSearchParams(location.search).get(`quality`) === `film`,
  a4 = (e, t) => (i4 ? e : t);
function o4(e, t) {
  let n = new co(null, d1, d1, bo, e ? po : wo);
  return (
    (n.colorSpace = vo),
    (n.wrapS = n.wrapT = So),
    (n.magFilter = t ? _o : mo),
    (n.minFilter = t ? _o : e ? mo : ho),
    (n.generateMipmaps = !t && !e),
    (n.anisotropy = e || t ? 1 : a4(16, 8)),
    n
  );
}
var s4 = o4(!0, !1),
  c4 = o4(!1, !1),
  l4 = o4(!1, !0),
  u4 = new Uint16Array(),
  d4 = new Uint8Array(),
  f4 = g0(`fields`).then((e) => {
    if (e) {
      ({ near: u4, ways: d4 } = e);
      for (let [t, n] of [
        [s4, u4],
        [c4, e.tints],
        [l4, d4],
      ])
        ((t.image = { data: n, width: d1, height: d1 }), (t.needsUpdate = !0));
    }
  }),
  p4 = (e) => _u(s4, e.div(Ei)),
  m4 = (e) => {
    let t = _u(c4, e.div(Ei));
    return wu(t.rgb.mul(t.rgb), t.a.mul(1.275));
  },
  h4 = (e) => {
    let t = _u(l4, e.div(Ei));
    return wu(t.x.mul(6.375).add(0.1).floor(), t.y, t.z, t.w.mul(255 / 8));
  },
  g4 = () => d4.length > 0;
function _4(e, t, n, r) {
  for (let i = 0; i <= 6; i++)
    for (let a = 0; a <= 6; a++) {
      let o = Math.floor(((e - n + (a / 6) * n * 2) / Ei) * d1),
        s =
          ((((Math.floor(((t - n + (i / 6) * n * 2) / Ei) * d1) % d1) + d1) % d1) * d1 +
            (((o % d1) + d1) % d1)) *
          4;
      if (d4[s] === r * 40 && !v4(s)) return !0;
    }
  return !1;
}
var v4 = (e) => !!((u4[e] ?? 0) & 32768),
  y4 = Tc(([e]) => tl(hl(e.div(220).add(0.5)).sub(0.5)).mul(220)),
  b4 = Tc(([e]) => {
    let { x: t, y: n } = e,
      r = U(t.mul(0.0131).add(1.3))
        .mul(U(n.mul(0.0113).add(0.4)))
        .mul(2.1)
        .add(U(t.mul(0.031).add(n.mul(0.019))).mul(0.75))
        .add(U(n.mul(0.047).sub(t.mul(0.023)).add(2.1)).mul(0.4)),
      i = y4(e),
      a = Cl(i.x, i.y),
      o = L(1).sub(W(ei + 0.6, ei + 5, a)),
      s = W(ei + 2, ei + 6, a).mul(L(1).sub(W(ei + 6, ei + 11, a)));
    return r.add(o.mul(0.75)).sub(s.mul(0.45));
  }),
  x4 = Tc(([e]) => {
    let t = 0.6,
      n = b4(e.add(q(t, 0))).sub(b4(e.sub(q(t, 0)))),
      r = b4(e.add(q(0, t))).sub(b4(e.sub(q(0, t))));
    return q(n.div(-2 * t), r.div(-2 * t));
  }),
  S4 = 512,
  C4 = 700,
  w4 = new Uint8Array(S4 * S4),
  T4 = new co(w4, S4, S4, xo, wo);
((T4.magFilter = mo), (T4.minFilter = mo), (T4.needsUpdate = !0));
var E4 = Tc(([e]) => _u(T4, e.div(C4 * 2).add(0.5)).r),
  e3 = 0,
  t3 = -1,
  n3 = wi(),
  r3 = 0.25,
  i3 = 8.5;
function a3(e, t) {
  if (
    ((e !== t3 || t < e3 - 1) && (w4.fill(0), (t3 = e), (e3 = 0), (T4.needsUpdate = !0)), !(t < e3 + r3))
  ) {
    for (; e3 + r3 <= t; e3 += r3) (ia(e, e3, n3), o3(n3.x, n3.z, 21.2 + 2.5 * Math.sin(e3 * 1.7)));
    T4.needsUpdate = !0;
  }
}
function o3(e, t, n) {
  let r = (C4 * 2) / S4,
    i = (e / (C4 * 2) + 0.5) * S4,
    a = (t / (C4 * 2) + 0.5) * S4,
    o = Math.ceil(n / r) + 1;
  for (let e = Math.max(0, Math.floor(a - o)); e <= Math.min(511, a + o); e++)
    for (let t = Math.max(0, Math.floor(i - o)); t <= Math.min(511, i + o); t++) {
      let o = Math.hypot(t + 0.5 - i, e + 0.5 - a) * r,
        s = Math.min(1, Math.max(0, (n - o) / i3)),
        c = e * S4 + t;
      w4[c] = Math.max(w4[c] ?? 0, s * 255);
    }
}
function s3(e, t, n) {
  for (let r = 0; r <= 8; r++)
    for (let i = 0; i <= 8; i++) {
      let a = Math.floor(((e + (i / 8 - 0.5) * n * 2) / (C4 * 2) + 0.5) * S4),
        o = Math.floor(((t + (r / 8 - 0.5) * n * 2) / (C4 * 2) + 0.5) * S4);
      if (a >= 0 && o >= 0 && a < S4 && o < S4 && (w4[o * S4 + a] ?? 0) > 20) return !0;
    }
  return !1;
}
var c3 = q(0.62, 0.785),
  l3 = 1.75,
  u3 = Tc(([e]) => {
    let t = y0(),
      n = vu(t, J(e.x.div(41), 0.27, e.y.div(41))),
      r = vu(t, J(e.x.div(7.9), 0.55, e.y.div(7.9))),
      i = (e) =>
        vu(t, J(e.x.div(2.3), 0.13, e.y.div(2.3)))
          .r.mul(0.65)
          .add(vu(t, J(e.y.div(0.83), 0.71, e.x.div(0.83))).r.mul(0.35)),
      a = i(e).toVar(),
      o = 0.11,
      s = e
        .dot(c3)
        .div(l3)
        .add(n.r.sub(0.5).mul(5))
        .add(r.g.sub(0.5).mul(0.8))
        .mul(Math.PI * 2),
      c = W(0.24, 0.62, r.r.mul(0.5).add(n.g.mul(0.5)))
        .mul(0.8)
        .add(0.2),
      l = ll(s).mul(0.5).add(0.5),
      u = B(L(0.5), l, c).mul(0.6).add(a.mul(0.4)),
      d = c3
        .mul(U(s).mul(c).mul(-0.44))
        .add(q(i(e.add(q(o, 0))).sub(a), i(e.add(q(0, o))).sub(a)).mul(0.17 / o));
    return wu(u, d.x, d.y, n.b);
  }),
  d3 = Tc(([e, t]) => {
    let n = wu(0.5, 0, 0, 0).toVar();
    return (
      Ec(t.greaterThan(0.004), () => {
        n.assign(u3(e));
      }),
      n
    );
  }),
  f3 = Tc(([e]) => {
    let t = y4(e),
      n = R(e.sub(q(Y.foot.x, Y.foot.y))),
      r = z(W(0.2, 0.7, E4(e)), W(34, 22, n).mul(0.8));
    return u3(e)
      .x.sub(0.45)
      .mul(0.3)
      .mul(r)
      .mul(W(ei + 0.3, ei + 1.8, Cl(t.x, t.y)));
  }),
  p3 = typeof window < `u` && (window.matchMedia?.(`(pointer: coarse)`).matches ?? !1),
  m3 = (function (e) {
    return (
      (e[(e.Straw = 0)] = `Straw`),
      (e[(e.Turf = 1)] = `Turf`),
      (e[(e.Soil = 2)] = `Soil`),
      (e[(e.Mud = 3)] = `Mud`),
      (e[(e.Asphalt = 4)] = `Asphalt`),
      (e[(e.Gravel = 5)] = `Gravel`),
      e
    );
  })({}),
  h3 = (function (e) {
    return (
      (e[(e.Planks = 0)] = `Planks`),
      (e[(e.Siding = 1)] = `Siding`),
      (e[(e.Tin = 2)] = `Tin`),
      (e[(e.Rust = 3)] = `Rust`),
      (e[(e.Shingles = 4)] = `Shingles`),
      (e[(e.Brick = 5)] = `Brick`),
      (e[(e.Bark = 6)] = `Bark`),
      e
    );
  })({});
function g3(e, t, n, r = !1) {
  let i = new Uint8Array(t * t * n * 4).fill(128),
    a = new so(i, t, t, n);
  ((a.format = bo),
    (a.type = wo),
    (a.colorSpace = vo),
    (a.wrapS = a.wrapT = So),
    (a.magFilter = mo),
    (a.minFilter = ho),
    (a.generateMipmaps = !0),
    (a.anisotropy = a4(16, 8)),
    (a.needsUpdate = !0));
  let o = () =>
    void fetch(`./assets/${e}`)
      .then((e) => e.blob())
      .then((e) => createImageBitmap(e, { colorSpaceConversion: `none` }))
      .then((e) => {
        let r = document.createElement(`canvas`);
        ((r.width = t), (r.height = t * n));
        let o = r.getContext(`2d`, { willReadFrequently: !0 });
        o && (o.drawImage(e, 0, 0), i.set(o.getImageData(0, 0, t, t * n).data), (a.needsUpdate = !0));
      })
      .catch((t) => console.error(`${e} did not load`, t));
  return (typeof createImageBitmap == `function` && typeof document < `u` && (r ? C(o) : o()), a);
}
var _3 = p3 ? g3(`land-ground-small.webp`, 512, 6) : g3(`land-ground.webp`, 1024, 6),
  v3 = p3 ? g3(`land-ground-detail-small.webp`, 512, 6, !0) : g3(`land-ground-detail.webp`, 1024, 6),
  y3 = g3(`land-build.webp`, 512, 7),
  b3 = g3(`land-build-detail.webp`, 512, 7, p3),
  x3 = (e, t, n) => {
    let r = _u(e, t).depth(bl(n)).rgb;
    return r.mul(r).mul(4);
  },
  S3 = (e, t, n) => {
    let r = _u(e, t).depth(bl(n)).rgb;
    return J(r.xy.sub(0.5).mul(2), r.z);
  },
  C3 = (e, t) => x3(_3, e, t),
  w3 = (e, t) => S3(v3, e, t),
  T3 = (e, t) => x3(y3, e, t),
  E3 = (e, t) => S3(b3, e, t),
  e6 = 1536,
  t6 = 360,
  n6 = new fc(e6, e6, {
    type: ms,
    format: dc,
    magFilter: Ss,
    minFilter: Ss,
    depthBuffer: !1,
    generateMipmaps: !1,
  });
n6.texture.wrapS = n6.texture.wrapT = pc;
var r6 = bu(0),
  i6 = Tc(([e]) => {
    let t = _u(n6.texture, e.div(t6)).level(0).toVar(),
      n = r6.sub(t.w);
    return wu(t.xy.mul(W(150, 95, n)), t.z.mul(W(100, 30, n)), 0);
  }),
  a6 = (e) => i6(e).z,
  o6 = 1.3,
  s6 = 40,
  c6 = new _s(new Float32Array(160), 4),
  l6 = new _s(new Float32Array(s6), 1),
  {
    geometry: u6,
    scene: d6,
    camera: f6,
  } = (function () {
    let e = new sc(1, 1),
      t = new vs();
    (t.setIndex(e.index),
      t.setAttribute(`position`, e.getAttribute(`position`)),
      t.setAttribute(`run`, c6),
      t.setAttribute(`laid`, l6));
    let n = new ic();
    ((n.side = us), (n.name = `tracks`));
    let r = rl(`run`, `vec4`),
      i = r.zw.length().max(0.001),
      a = r.zw.div(i),
      o = nu.x.add(0.5).mul(i.add(0.5)).sub(0.25),
      s = rl(`laid`, `float`),
      c = nu.y.mul(s.max(o6).mul(2)),
      l = r.x.add(a.x.mul(o)).sub(a.y.mul(c)),
      u = r.y.add(a.y.mul(o)).add(a.x.mul(c));
    n.vertexNode = wu(l.div(t6).mul(2).sub(1), u.div(t6).mul(-2).add(1), 0, 1);
    let d = K(c).abs(),
      f = K(a),
      p = K(s);
    ((n.fragmentNode = Tc(
      () => (
        wc(d.greaterThan(p.max(1.1800000000000002))),
        wu(f.xy, H(p.greaterThan(0), W(p, p.mul(0.7), d), W(0.36, 0.16, d.sub(0.85).abs())), r6)
      ),
    )()),
      (n.depthTest = n.depthWrite = !1),
      (n.blending = rc));
    let m = new Ts(t, n);
    m.frustumCulled = !1;
    let h = new mc();
    return (h.add(m), { geometry: t, scene: h, camera: new oc() });
  })(),
  p6 = new Map(),
  m6 = 0,
  h6 = !0;
function g6(e, t, n, r, i = 0) {
  let a = (e) => ((e % t6) + t6) % t6,
    o = a(e),
    s = a(t),
    c = Math.hypot(n, r) + Math.max(o6, i) + 1,
    l = (e) => (e < c ? [0, t6] : e > t6 - c ? [0, -360] : [0]);
  for (let e of l(o)) for (let t of l(s)) m6 < s6 && (l6.setX(m6, i), c6.setXYZW(m6++, o + e, s + t, n, r));
}
function _6() {
  let e = Math.max(0, P.stormClock) + 1;
  (e < r6.value - 1 && (h6 = !0), (r6.value = e));
  for (let e of P.cars) {
    let { x: t, z: n } = e.position,
      r = p6.get(e.entity);
    if (!r) {
      p6.set(e.entity, { x: t, z: n });
      continue;
    }
    let i = t - r.x,
      a = n - r.z,
      o = Math.hypot(i, a);
    o < 0.25 || (e.mode === 0 && o < 12 && g6(r.x, r.z, i, a), (r.x = t), (r.z = n));
  }
}
function v6(e) {
  if (!h6 && m6 === 0) return;
  let t = e.getRenderTarget(),
    n = e.autoClear;
  if ((e.setRenderTarget(n6), (e.autoClear = !1), h6)) {
    let t = e.getClearAlpha(),
      n = e.getClearColor(new os());
    (e.setClearColor(0, 0), e.clearColor(), e.setClearColor(n, t), (h6 = !1));
  }
  (m6 > 0 && ((u6.instanceCount = m6), (c6.needsUpdate = l6.needsUpdate = !0), e.render(d6, f6), (m6 = 0)),
    (e.autoClear = n),
    e.setRenderTarget(t));
}
var y6 = Tc(([e]) => hl(U(I(e, q(127.1, 311.7))).mul(43758.5453))),
  b6 = (e, t) => t.slice(1).reduce((t, n, r) => e.greaterThan(r + 0.5).select(L(n), t), L(t[0] ?? 0)),
  x6 = Tc(([e, t]) => {
    let n = y0(),
      r = vu(n, J(e.x.div(58), 0.22, e.y.div(58))).r,
      i = vu(n, J(e.x.div(9), 0.81, e.y.div(9))).r,
      a = W(0.3, 0.62, r.mul(0.6).add(i.mul(0.4))),
      o = B(J(0.074, 0.076, 0.032), J(0.2, 0.156, 0.075), a);
    return B(J(0.042, 0.058, 0.021), o, W(3, 15, t.add(i.mul(5))));
  }),
  S6 = (e) => e.sub(0.5).mul(3.6).sub(0.35),
  C6 = Tc(([e]) => {
    let t = I(e, J(0.3, 0.5, 0.2)),
      n = z(t.sub(0.3), 0);
    return e.mul(
      Cl(t, 0.3)
        .add(n.div(n.div(0.34).add(1)))
        .div(z(t, 0.001)),
    );
  }),
  w6 = Tc(([e]) => {
    let t = y0(),
      n = Y.seconds.mul(0.0016),
      r = vu(t, J(e.x.div(760).add(n), 0.44, e.y.div(520).sub(n))).r;
    return B(J(0.76, 0.8, 0.86), J(1.42, 1.26, 1.02), W(0.36, 0.64, r));
  }),
  T6 = (e, t) => Array.from({ length: e + 1 }, (n, r) => (r - e / 2) * t);
function E6(e, t, n, r) {
  let i = T6(Math.round((e * 2) / t), t),
    a = 1.0001,
    o = (e) => (t * e * (e ** r - 1)) / (e - 1);
  for (; o(a) < n - e;) a += 5e-4;
  let s = e,
    c = t;
  for (let e = 0; e < r; e++) ((c *= a), (s = e === r - 1 ? n : s + c), i.push(s), i.unshift(-s));
  return i;
}
function eb(e) {
  let t = new rs(),
    n = [],
    r = [];
  for (let t of e) for (let r of e) n.push(r, 0, t);
  let i = e.length;
  for (let e = 0; e < i - 1; e++)
    for (let t = 0; t < i - 1; t++) {
      let n = e * i + t;
      r.push(n, n + i, n + 1, n + 1, n + i, n + i + 1);
    }
  return (t.setAttribute(`position`, new ds(n, 3)), t.setIndex(r), t);
}
var tb = [
    { lines: E6(33, 0.42, 132, 48), reach: 132, inset: 0, drop: 0, stride: 6 },
    { lines: T6(180, 5), reach: 450, inset: 10, drop: 0.5, stride: 30 },
    { lines: T6(120, 50), reach: 3e3, inset: 100, drop: 3, stride: 30 },
  ],
  nb = [
    { lines: E6(56, 2, 132, 17), reach: 132, inset: 0, drop: 0, stride: 6 },
    { lines: T6(60, 15), reach: 450, inset: 15, drop: 0.5, stride: 30 },
    { lines: T6(66, 90), reach: 2970, inset: 100, drop: 3, stride: 90 },
  ];
function rb(e, t, n) {
  let r = n.y.greaterThan(0.5),
    i = r.select(e.y, e.x),
    a = n.w.greaterThan(30),
    o = a.select(0, n.w).mul(U(i.mul((Math.PI * 2) / 220))),
    s = r.select(e.x, e.y).sub(o),
    c = t.x.lessThan(8.4).or(a),
    l = vu(y0(), J(e.x.div(34), 0.93, e.y.div(34)))
      .r.sub(0.5)
      .mul(b6(n.x, [0, 0, 0, 0.5, 2.4, 0.7]));
  return { across: c.select(t.x, s).add(l), along: i, isAlongZ: r, isTurned: c, straight: s };
}
var ib = 6.6,
  ab = (e, t) =>
    W(
      0.62,
      0.9,
      ll(e.div(ib).mul(Math.PI * 2))
        .mul(0.5)
        .add(0.5)
        .add(t.sub(0.5).mul(0.16)),
    ),
  ob = 9.1,
  sb = (e, t) => {
    let n = tl(hl(e.div(ob)).sub(0.5)).mul(ob),
      r = t.sub(0.5).mul(1.1);
    return q(W(1.75, 0.35, n.add(r)), W(0.42, 0.2, tl(n.sub(1.95)).add(r.mul(0.25))));
  },
  cb = 0.32,
  lb = Tc(([e]) => {
    let t = p4(e),
      n = h4(e);
    return ab(rb(e, t, n).across, L(0.5))
      .mul(W(0.4, 2, t.x))
      .mul(G(tl(n.x.sub(4)), 0.5))
      .mul(cb)
      .mul(a6(e).mul(0.8).oneMinus())
      .mul(W(0.3, 0.05, E4(e)));
  });
function ub(e, t, n, r) {
  let i = new ec(),
    a = q(ru.x, ru.z).add(n),
    o = a.sub(r).abs(),
    s = e.drop === 0 ? L(0) : W(t, t - e.inset, z(o.x, o.y)).mul(e.drop),
    c = y0();
  i.positionNode = J(ru.x, b4(a).sub(s), ru.z);
  let l = K(a),
    u = K(w6(a)),
    d = K(x4(a)),
    f = K(vu(c, J(a.x.div(230), 0.3, a.y.div(230)), 0).r),
    p = au.sub(ol),
    m = R(p).toVar(),
    h = vu(c, J(l.x.div(7.3), 0.2, l.y.div(7.3))).toVar(),
    g = e.drop === 0,
    _ = g
      ? K(vu(c, J(a.x.div(27), 0.62, a.y.div(27)), 0).r)
      : vu(c, J(l.x.div(27), 0.62, l.y.div(27))).r.toVar(),
    v = V(q(Y.sun.x, Y.sun.z)),
    y = y4(l),
    b = Cl(y.x, y.y).toVar(),
    x = p4(l).toVar(),
    S = m4(l).toVar(),
    C = h4(l).toVar(),
    w = C.x,
    T = b6(w, [0, 0, 0, 0, 1, 0]),
    E = b6(w, [0, 0, 0, 0, 0, 1]),
    D = W(-0.3, 0.45, x.x.add(S6(h.r))).toVar(),
    O = D.greaterThan(0.5).select(
      b6(w, [m3.Turf, m3.Straw, m3.Soil, m3.Soil, m3.Straw, m3.Straw]),
      L(m3.Turf),
    ),
    k = B(J(1), C3(l.div(2.3), b.lessThan(ei).select(L(m3.Asphalt), O)), W(160, 15, m).mul(0.75)),
    { across: A } = rb(l, x, C),
    j = R(q(dl(A), fl(A))),
    ee = b6(w, [3, 3, 0.94, 1.12, ib, 0.8]),
    te = ll(A.div(ee).mul(Math.PI * 2))
      .mul(0.5)
      .add(0.5),
    ne = W(0.42, 0.14, j.div(ee))
      .mul(D)
      .mul(b6(w, [0, 0.16, 0.62, 0.5, 0.35, 0.34])),
    M = b6(w, [9, 12, 7.5, 13, 13.2, 9.1]),
    re = W(-0.12, 0.12, U(A.div(M).mul(Math.PI)))
      .sub(0.5)
      .mul(W(0.7, 0.3, j.div(M)))
      .mul(b6(w, [0, 0.12, 0.1, 0.14, 0.22, 0.2]))
      .mul(D),
    N = B(S.xyz, J(0.37, 0.275, 0.11), T.mul(te).mul(0.5));
  ((N = B(N, J(0.4, 0.31, 0.165), E.mul(sb(A, h.r).x).mul(0.4))),
    (N = N.mul(ne.mul(te.sub(0.62)).mul(1.5).add(1)).mul(re.add(1))));
  let ie = B(
      J(0.042, 0.058, 0.021),
      B(J(0.074, 0.076, 0.032), J(0.2, 0.156, 0.075), W(0.34, 0.6, _)),
      W(3, 15, x.z.add(h.r.mul(5))),
    ),
    ae = B(ie, N, D)
      .mul(h.r.sub(0.5).mul(0.9).add(1))
      .mul(B(L(1.06), L(0.76), W(0.62, 0.36, f.mul(0.7).add(_.mul(0.3))))),
    oe = B(J(0.115, 0.078, 0.05), J(0.2, 0.15, 0.1), _),
    se = z(
      W(2.35, 1.75, x.y.add(h.r.sub(0.5).mul(0.9))).mul(0.7),
      W(-0.8, 1.6, x.w.add(h.r.sub(0.5).mul(4))).mul(0.75),
    );
  ae = B(ae, oe, se);
  let ce = W(8.5, 11, b),
    le = x.z.add(_.sub(0.5).mul(2.6));
  ((ae = B(ae, J(0.05, 0.034, 0.023), W(4.4, 2.3, le).mul(ce).mul(0.85))),
    (ae = B(
      ae,
      B(J(0.085, 0.068, 0.05), J(0.15, 0.122, 0.09), _),
      W(ei + 1.9, ei + 0.5, b.add(h.r.sub(0.5).mul(1.5))).mul(0.94),
    )));
  let ue = g ? K(E4(a)) : E4(l),
    de = R(l.sub(q(Y.foot.x, Y.foot.y))),
    fe = W(38, 21, de.add(_.sub(0.5).mul(22))),
    pe = z(W(0.15, 0.6, ue.add(h.r.sub(0.5).mul(0.75)).mul(G(0.02, ue))), fe.mul(0.9)).toVar();
  ae = B(ae, B(J(0.05, 0.034, 0.0235), J(0.108, 0.076, 0.052), W(0.3, 0.7, h.g)), pe);
  let me = y.x.lessThan(y.y).select(y.x, y.y),
    he = W(ei + 3, ei + 2, z(y.x, y.y)).oneMinus(),
    ge = z(R(q(dl(me), fl(me))).mul(0.7), 0.012),
    _e = B(J(0.026, 0.028, 0.031), J(0.046, 0.047, 0.05), _);
  ((_e = B(
    _e,
    J(0.46, 0.27, 0.035),
    W(ge.add(0.055), 0.05, tl(me.sub(0.13)))
      .mul(he)
      .mul(0.7),
  )),
    (_e = B(
      _e,
      J(0.4, 0.39, 0.36),
      W(ge.add(0.065), 0.06, tl(me.sub(ei - 0.62)))
        .mul(he)
        .mul(0.65),
    )),
    (_e = B(_e, J(0.075, 0.052, 0.033), pe.mul(0.75))));
  let ve = W(0.06, -0.03, b.sub(ei).add(h.r.sub(0.5).mul(0.6)));
  i.colorNode = B(ae, _e, ve)
    .mul(k)
    .mul(u)
    .mul(B(L(0.3), L(1), W(15, 33, de)));
  let ye = V(p.xz),
    be = v.mul(
      W(0.35, -0.75, I(ye, v))
        .mul(B(L(0.16), L(0.42), W(0.08, 0.5, B(L(0.5), S.w, D))))
        .mul(ve.oneMinus())
        .mul(pe.oneMinus()),
    );
  i.normalNode = yu(V(J(d.x.add(be.x), 1, d.y.add(be.y))));
  let xe = de.sub(T2.radius),
    Se = W(1.1, 0.25, tl(xe)).mul(E2(l)),
    Ce = W(-9, 0, xe)
      .mul(W(0.4, 0, xe))
      .mul(0.08)
      .add(W(2.6, 0, tl(xe)).mul(0.1));
  return ((i.emissiveNode = T2.color.mul(Se.mul(1.05).add(Ce)).mul(T2.strength)), Sv(i));
}
function db(e) {
  let t = new ps(),
    n = e ? nb : tb,
    r = tb.map(() => bu(new bc())),
    i = [],
    a = [],
    o = (e, t) => {
      let n = tb[e] ?? tb[0],
        i = new tc({ roughness: 1, metalness: 0 }),
        a = q(ru.x, ru.z).add(r[e]),
        o = tb[e - 1]?.reach ?? 0,
        s = a.sub(r[e - 1] ?? r[0]).abs(),
        c = e === 0 ? L(0) : W(o, o - n.inset, z(s.x, s.y)).mul(n.drop),
        l = W(40, 25, z(tl(ru.x), tl(ru.z))),
        u = e === 0 ? f3(a).add(lb(a).mul(l)) : L(0);
      i.positionNode = J(ru.x, b4(a).add(u).sub(c), ru.z);
      let d = q(au.x, au.z),
        f = au.sub(ol),
        p = R(f).toVar(),
        m = f.div(p),
        h = x4(d),
        g = y0(),
        _ = vu(g, J(d.x.div(7.3), 0.2, d.y.div(7.3))).toVar(),
        v = (t ? vu(g, J(d.x.div(1.7), 0.6, d.y.div(1.7))) : wu(0.5)).toVar(),
        y = vu(g, J(d.x.div(27), 0.62, d.y.div(27))).r.toVar(),
        b = vu(g, J(d.x.div(230), 0.3, d.y.div(230))).toVar(),
        x = V(q(Y.sun.x, Y.sun.z)),
        S = y4(d),
        C = Cl(S.x, S.y).toVar(),
        w = p4(d).toVar(),
        T = p4(d.add(x.mul(3))).toVar(),
        E = m4(d).toVar(),
        D = h4(d).toVar(),
        O = D.x,
        k = b6(O, [0, 1, 0, 0, 0, 0]),
        A = b6(O, [0, 0, 1, 0, 0, 0]),
        j = b6(O, [0, 0, 0, 1, 0, 0]),
        ee = b6(O, [0, 0, 0, 0, 1, 0]),
        te = b6(O, [0, 0, 0, 0, 0, 1]),
        ne = b6(O, [1, 0, 0, 0, 0, 0]),
        M = W(-0.3, 0.45, w.x.add(v.r.sub(0.5).mul(1.6)).add(S6(_.r))).toVar(),
        re = M.greaterThan(0.5).select(
          b6(O, [m3.Turf, m3.Straw, m3.Soil, m3.Soil, m3.Straw, m3.Straw]),
          L(m3.Turf),
        ),
        N = C3(q(d.x.mul(0.8).add(d.y.mul(0.6)), d.y.mul(0.8).sub(d.x.mul(0.6))).div(11.3), re)
          .mul(0.6)
          .add(0.4),
        ie = t ? C3(d.div(2.3), re).mul(N) : N,
        ae = (t ? w3(d.div(2.3), re) : wu(0, 0, 0.5, 1)).toVar(),
        oe = W(240, 25, p).toVar(),
        se = B(J(1), ie, oe.mul(0.6).add(0.4)),
        { across: ce, along: le, isAlongZ: ue, isTurned: de } = rb(d, w, D),
        fe = de.select(T.x.sub(w.x).div(3), ue.select(x.x, x.y)),
        pe = R(q(dl(ce), fl(ce))),
        me = b6(O, [3, 3, 0.94, 1.12, ib, 0.8]),
        he = ce
          .div(me)
          .add(_.a.sub(0.5).mul(j.mul(0.26)))
          .add(v.g.sub(0.5).mul(j.mul(0.22))),
        ge = W(0.42, 0.14, pe.div(me))
          .mul(B(L(0.3), L(1), W(z(me.mul(60), 120), z(me.mul(14), 25), p)))
          .mul(W(42, 9, ol.y.sub(au.y)).mul(0.72).add(0.28))
          .mul(M)
          .mul(z(z(A, j), z(ee, te)))
          .toVar(),
        _e = he.mul(Math.PI * 2),
        ve = ll(_e).mul(0.5).add(0.5),
        ye = ab(ce, v.r),
        be = B(ve, ye, ee),
        xe = b6(O, [0, 0, 0.55, 0.4, 0.42, 0.2]).mul(B(L(1), W(0.3, 0.7, ve).mul(1.4), ee)),
        Se = U(_e).mul(xe).mul(ge).mul(fe).mul(-1),
        Ce = b6(O, [9, 12, 7.5, 13, 13.2, 9.1]),
        we = ce.div(Ce.mul(2)),
        Te = W(-0.12, 0.12, U(we.mul(Math.PI * 2)))
          .sub(0.5)
          .mul(2)
          .mul(W(0.7, 0.3, pe.div(Ce))),
        Ee = V(m.xz),
        et = ue.select(Ee.y, Ee.x),
        tt = Te.mul(
          et.mul(b6(O, [0, 0.03, 0.01, 0.035, 0.1, 0.08])).add(b6(O, [0, 0.01, 0.01, 0.02, 0.05, 0.045])),
        ).mul(M),
        nt = tl(tl(hl(ce.div(24)).sub(0.5).mul(24)).sub(1)),
        rt = W(pe.mul(0.6).add(0.36), 0.16, nt)
          .mul(F(L(0.4).div(pe.add(0.2)), 0, 1))
          .mul(z(k, A))
          .mul(M),
        it = W(0.62, 0.36, b.r.mul(0.7).add(y.mul(0.3))),
        at = E.xyz,
        ot = B(J(0.052, 0.031, 0.02), J(0.1, 0.064, 0.042), y),
        st = B(L(0.74), W(0.16, 0.5, ve.add(v.r.sub(0.5).mul(0.35))), ge);
      ((at = B(at, B(ot, at.mul(1.12), st), A)),
        (at = at.mul(
          B(
            L(1),
            B(L(0.5), L(1.22), ve.mul(0.72).add(v.r.mul(0.28))),
            j.mul(ge).mul(W(0.24, 0.5, _.g).mul(0.6).add(0.4)),
          ),
        )));
      let ct = W(50, 150, p),
        lt = vu(g, ue.select(J(d.x.div(19), 0.13, d.y.div(210)), J(d.x.div(210), 0.13, d.y.div(19)))).r;
      ((at = at.mul(B(L(1), B(L(0.74), L(1.2), W(0.32, 0.68, lt)), z(j, ct)))),
        (at = B(at, J(0.37, 0.275, 0.11), ee.mul(B(L(0.22), be, ge)).mul(0.85))),
        (at = at.mul(B(L(1), B(L(0.62), L(1.12), W(0.2, 0.6, ve)), te.mul(ge)))));
      let ut = sb(ce, _.r.mul(0.6).add(v.r.mul(0.4)))
          .mul(W(0.55, 0.2, pe.div(ob)))
          .mul(te)
          .toVar(),
        dt = W(0.5, 0.68, y.mul(0.55).add(_.g.mul(0.45)));
      ((at = B(at, ot.mul(1.7), z(dt.mul(0.5), 0.2).mul(te))),
        (at = B(at, J(0.4, 0.31, 0.165), ut.x.mul(B(L(0.3), L(0.6), W(110, 30, p))))),
        (at = at.mul(ut.y.mul(B(L(0.12), L(0.42), W(110, 30, p))).oneMinus())));
      let ft = W(
        0.6,
        0.72,
        vu(g, J(d.x.div(64), 0.47, d.y.div(64)))
          .a.mul(0.75)
          .add(_.a.mul(0.25)),
      ).mul(k);
      at = B(at, at.mul(J(1.2, 1.12, 1.05)), ft);
      let pt = W(0.36, 0.68, y.mul(0.45).add(b.g.mul(0.42)).add(_.r.mul(0.13)));
      at = B(at, B(J(0.062, 0.071, 0.027), J(0.138, 0.118, 0.052), pt), ne.mul(0.8));
      let mt = W(
        0.012,
        0.004,
        tl(
          vu(g, J(d.x.div(120), 0.9, d.y.div(120)))
            .r.sub(0.5)
            .add(_.r.sub(0.5).mul(0.012)),
        ),
      )
        .mul(ne)
        .mul(M)
        .mul(W(900, 300, p));
      ((at = B(at, J(0.15, 0.115, 0.07), mt.mul(0.7))),
        (at = at
          .mul(B(J(1.08, 1.03, 1), J(0.72, 0.82, 0.78), it))
          .mul(tt.add(1))
          .mul(rt.mul(0.55).oneMinus())));
      let ht = _.r.sub(vu(g, J(d.x.add(x.x.mul(0.5)).div(7.3), 0.2, d.y.add(x.y.mul(0.5)).div(7.3))).r),
        gt = W(380, 50, p).mul(0.75).add(0.25);
      at = at.mul(
        ht
          .mul(gt)
          .mul(1.5)
          .mul(ne.mul(0.22).add(k.mul(0.7)).add(0.12))
          .add(1),
      );
      let _t = x6(d, w.z).mul(ht.mul(gt).mul(1.1).add(1)),
        vt = B(_t, at, M).mul(se);
      vt = vt.mul(
        B(
          J(1),
          J(0.5, 0.53, 0.44),
          W(3.4, 0.6, tl(w.x.add(1.2).add(_.r.sub(0.5).mul(3))))
            .mul(ct)
            .mul(0.8),
        ),
      );
      let yt = W(-0.4, 1.6, T.x)
          .mul(M.oneMinus())
          .mul(W(0.2, 0.9, m4(d.add(x.mul(3))).w)),
        bt = W(0.4, -0.6, T.x)
          .mul(M)
          .mul(W(0.2, 0.9, E.w));
      vt = vt.mul(yt.mul(0.5).oneMinus()).mul(bt.mul(0.4).add(1));
      let xt = t ? C3(d.div(2.6), L(m3.Gravel)) : J(1),
        St = w.y,
        Ct = W(2.35, 1.75, St.add(_.r.sub(0.5).mul(0.9))),
        wt = W(0.62, 0.3, tl(St.sub(0.88)).add(v.r.sub(0.5).mul(0.2))),
        Tt = B(J(0.115, 0.078, 0.05), J(0.2, 0.15, 0.1), y).mul(xt);
      vt = B(vt, B(_t.mul(0.8), Tt, wt.mul(0.8).add(0.16)), Ct);
      let Et = W(-0.8, 1.6, w.w.add(_.r.sub(0.5).mul(4)).add(v.r.sub(0.5).mul(1.5))),
        en = W(0.32, 0.55, _.r.mul(0.5).add(y.mul(0.5)));
      vt = B(vt, B(_t.mul(0.75), Tt.mul(1.15), en.mul(0.75).add(0.25)), Et);
      let tn = W(8.5, 11, C),
        nn = w.z.add(y.sub(0.5).mul(2.6)).add(_.r.sub(0.5).mul(0.9)),
        rn = W(4.4, 2.3, nn).mul(tn),
        an = W(2.05, 1.85, nn).mul(tn);
      vt = B(vt, J(0.05, 0.034, 0.023).mul(xt), rn.mul(0.85));
      let on = W(ei + 1.9, ei + 0.5, C.add(_.r.sub(0.5).mul(1.5)).add(v.g.sub(0.5).mul(1.1))),
        sn = B(J(0.085, 0.068, 0.05), J(0.15, 0.122, 0.09), y).mul(xt);
      vt = B(vt, sn, on.mul(0.94));
      let cn = E4(d),
        ln = W(0.22, 0.62, cn.add(_.r.sub(0.5).mul(0.75)).add(v.r.sub(0.5).mul(0.3))).mul(G(0.02, cn)),
        un = d.sub(q(Y.foot.x, Y.foot.y)),
        dn = R(un),
        fn = W(38, 21, dn.add(y.sub(0.5).mul(22)).add(_.r.sub(0.5).mul(8))),
        pn = d3(d, z(ln, fn)).toVar(),
        mn = pn.x,
        hn = B(J(1), t ? C3(d.div(3.4), L(m3.Mud)) : J(1), 0.42),
        gn = (t ? w3(d.div(3.4), L(m3.Mud)) : wu(0, 0, 0.5, 1)).toVar(),
        _n = B(J(0.082, 0.056, 0.038), J(0.108, 0.076, 0.052), y),
        vn = B(J(0.05, 0.034, 0.0235), _n, W(0.12, 0.8, mn.add(gn.z.sub(0.5).mul(0.16)))).mul(hn),
        yn = W(0.44, 0.7, _.g.mul(0.7).add(y.mul(0.3))).mul(fn.oneMinus().mul(0.55).add(0.2));
      ((vt = B(vt, B(vn, vt.mul(B(J(0.4, 0.35, 0.28), J(0.62, 0.56, 0.46), mn)), yn), fn.mul(0.96))),
        (vt = B(vt, vn, ln.mul(0.95))));
      let bn = W(0.02, 0.3, cn.add(_.g.sub(0.5).mul(0.3)).add(v.g.sub(0.5).mul(0.16)))
        .mul(G(0.01, cn))
        .mul(ln.oneMinus());
      vt = B(vt, B(vn.mul(1.25), vt.mul(J(0.6, 0.5, 0.4)), W(0.35, 0.62, v.r)), bn.mul(0.8));
      let xn = z(ln, fn.mul(0.85)).toVar();
      vt = vt.mul(B(L(0.3), L(1), W(15, 33, dn.add(v.r.sub(0.5).mul(5)))));
      let Sn = a6(d);
      vt = B(
        vt,
        B(J(0.06, 0.041, 0.027), J(0.1, 0.07, 0.044), v.r).mul(hn),
        Sn.mul(B(L(0.4), L(0.78), W(150, 30, p))),
      );
      let Cn = S.x.lessThan(S.y),
        wn = Cn.select(S.x, S.y),
        Tn = Cn.select(d.y, d.x),
        En = Cn.select(d.x, d.y),
        er = W(ei + 3, ei + 2, z(S.x, S.y)),
        tr = W(0.42, 0.7, vu(g, J(Tn.div(17), 0.71, wn.div(40))).r),
        nr = t ? W(0.45, 0.85, vu(g, J(Tn.div(15), 0.19, En.div(23))).r).mul(0.5) : L(0),
        rr = C.sub(ei)
          .add(tr.mul(0.55))
          .add(nr)
          .add(v.r.sub(0.5).mul(0.55))
          .add(_.r.sub(0.5).mul(0.4))
          .toVar(),
        ir = W(0.06, -0.03, rr).toVar();
      if (t) {
        let e = W(0.36, 0.05, rr).mul(W(40, 12, p)),
          t = W(0.6, 0.66, v.b)
            .mul(W(1.5, 0.2, rr))
            .mul(W(36, 14, p));
        ((vt = vt.mul(e.mul(0.62).oneMinus())), (vt = B(vt, J(0.034, 0.034, 0.036), t.mul(0.85))));
      }
      let ar = q(En.div(3.9), Tn.div(3.9)),
        or = t ? C3(ar, L(m3.Asphalt)) : J(1),
        sr = (t ? w3(ar, L(m3.Asphalt)) : wu(0, 0, 0.5, 1)).toVar(),
        cr = z(W(0.62, 0.1, tl(wn.sub(1.55))), W(0.62, 0.1, tl(wn.sub(3.55)))).mul(er.oneMinus()),
        lr = ml(Tn.div(7.5)),
        ur = G(0.8, y6(q(lr, ml(En.div(110).add(0.25))))).mul(
          G(0.3, y6(q(lr, G(0, En.sub(ml(En.div(220).add(0.5)).mul(220)))))),
        ),
        dr = hl(Tn.div(7.5)),
        fr = W(0.016, 0.006, Cl(dr, dr.oneMinus())).mul(ur),
        pr = vu(g, J(d.x.div(13), 0.52, d.y.div(13))).a,
        mr = t
          ? W(0.013, 0.006, tl(pr.sub(0.5).add(v.r.sub(0.5).mul(0.02))))
              .mul(W(0.42, 0.56, y))
              .mul(W(90, 40, p))
          : L(0),
        hr = B(J(0.026, 0.028, 0.031), J(0.046, 0.047, 0.05), y.mul(0.5).add(_.r.mul(0.5)))
          .mul(or)
          .mul(cr.mul(0.2).oneMinus())
          .mul(B(L(1), L(0.56), ur))
          .mul(z(mr, fr).mul(0.75).oneMinus()),
        gr = t
          ? W(0.03, 0.012, tl(vu(g, J(d.x.div(2.9), 0.34, d.y.div(2.9))).a.sub(0.5)))
              .mul(W(-1.3, -0.25, rr))
              .mul(W(45, 15, p))
          : L(0),
        _r = W(-0.2, -0.04, rr),
        vr = W(0.2, 0.52, _.g.mul(0.45).add(v.r.mul(0.35)).add(sr.z.mul(0.25))),
        yr = er.oneMinus(),
        br = pe.mul(0).add(z(R(q(dl(wn), fl(wn))).mul(0.7), 0.012)),
        xr = W(br.add(0.055), 0.05, tl(wn.sub(0.13))).mul(yr),
        Sr = W(br.add(0.065), 0.06, tl(wn.sub(ei - 0.62))).mul(yr),
        Cr = B(hr, J(0.46, 0.27, 0.035), xr.mul(vr).mul(0.88));
      ((Cr = B(Cr, J(0.4, 0.39, 0.36), Sr.mul(vr).mul(0.85))),
        (Cr = B(
          Cr,
          J(0.075, 0.052, 0.033).mul(xt),
          z(ln.mul(0.75), W(ei - 0.55, ei, C.add(_.r.sub(0.5).mul(0.9))).mul(0.55)),
        )),
        (Cr = B(Cr.mul(gr.mul(0.72).oneMinus()), J(0.1, 0.094, 0.086).mul(xt), _r.mul(0.6))));
      let wr = B(vt, Cr, ir).mul(w6(d)),
        Tr = vu(g, J(En.div(4.2), 0.37, Tn.div(46)))
          .r.mul(0.84)
          .add(y.mul(0.08))
          .add(_.r.mul(0.08))
          .add(cr.mul(0.075))
          .sub(sr.z.sub(0.5).mul(0.05)),
        Er = W(0.655, 0.677, Tr),
        ti = B(L(1), W(0.652, 0.745, Tr).mul(0.62).add(0.38), ir),
        ni = W(0.44, 0.655, Tr).mul(0.4).add(0.05),
        ri = ir.mul(z(Er, ni)).mul(ln.mul(0.7).oneMinus()),
        ii = W(0.55, 0.62, y.mul(0.6).add(b.r.mul(0.4)))
          .mul(j)
          .mul(M)
          .mul(W(0.34, 0.2, ve))
          .mul(ge)
          .mul(ir.oneMinus()),
        ai = Ct.mul(wt)
          .mul(W(0.5, 0.58, y.mul(0.7).add(v.r.mul(0.3))))
          .mul(ir.oneMinus())
          .mul(0.9),
        oi = B(L(-0.2), L(0.4), W(0.52, 0.72, pn.w.mul(0.65).add(y.mul(0.35)))),
        si = xn
          .mul(ir.oneMinus())
          .mul(W(0.03, -0.02, mn.sub(oi)))
          .mul(0.9),
        ci = z(z(z(ir.mul(Er), ii), z(ai, si)), an.mul(ir.oneMinus())).toVar(),
        li = xn
          .mul(ir.oneMinus())
          .mul(W(0.17, 0, mn.sub(oi)))
          .mul(0.62),
        ui = z(z(ri, ci), li);
      i.colorNode = B(wr.mul(ui.mul(0.42).oneMinus()), J(0.018, 0.017, 0.014), ci.mul(0.8).mul(ti));
      let di = B(B(ae.xy.mul(0.55), gn.xy.mul(0.2), xn), sr.xy.mul(0.7), ir)
          .mul(oe)
          .mul(ci.oneMinus()),
        fi = x.mul(Se.negate().mul(xn.oneMinus()).mul(ir.oneMinus()).mul(Et.max(Ct).oneMinus())),
        pi = W(0.35, -0.75, I(Ee, x))
          .mul(B(L(0.16), L(0.42), W(0.08, 0.5, B(L(0.5), E.w, M))))
          .mul(ir.oneMinus()),
        mi = x.mul(pi.mul(xn.oneMinus())),
        hi = pn.yz
          .mul(xn)
          .mul(ir.oneMinus())
          .mul(ci.oneMinus())
          .mul(B(L(0.09), L(0.31), W(90, 10, p)))
          .mul(-1);
      i.normalNode = yu(
        V(J(h.x.add(di.x).add(fi.x).add(mi.x).add(hi.x), 1, h.y.sub(di.y).add(fi.y).add(mi.y).add(hi.y))),
      );
      let gi = z(z(si, an), ii).mul(ir.oneMinus());
      i.roughnessNode = B(B(L(0.97), L(0.3), ui), B(L(0.48), L(0.74), gi), ci);
      let _i = t
          ? q(
              vu(g, J(d.x.div(2.1), Y.seconds.mul(0.21), d.y.div(2.1))).r.sub(0.5),
              vu(g, J(d.y.div(1.7), Y.seconds.mul(0.24), d.x.div(1.7))).r.sub(0.5),
            ).mul(W(80, 8, p).mul(0.03))
          : q(0),
        vi = V(
          J(h.x.mul(0.3).add(_i.x).add(di.x.mul(0.12)), 1, h.y.mul(0.3).add(_i.y).sub(di.y.mul(0.12))),
        ),
        yi = ou(F(L(1).add(I(m, vi)), 0, 1), 4),
        bi = ci
          .mul(ti)
          .mul(yi.mul(0.9).add(0.09))
          .add(ui.sub(ci).max(0).mul(yi.mul(0.55).add(0.012))),
        xi = C6(w2(cu(m, vi), L(0)).mul(bi)).mul(B(J(1), J(0.5, 0.43, 0.36), gi)),
        Si = dn.sub(T2.radius),
        Ci = W(1.1, 0.25, tl(Si)).mul(E2(d)),
        P = W(-9, 0, Si)
          .mul(W(0.4, 0, Si))
          .mul(0.08)
          .add(W(2.6, 0, tl(Si)).mul(0.1));
      return ((i.emissiveNode = xi.add(T2.color.mul(Ci.mul(1.05).add(P)).mul(T2.strength))), vv(i), i);
    };
  n.forEach((s, c) => {
    let l = e ? ub(s, n[c - 1]?.reach ?? 0, r[c], r[c - 1] ?? r[0]) : o(c, c === 0);
    i.push(l);
    let u = new Ts(eb(s.lines), l);
    ((u.receiveShadow = !0),
      (u.frustumCulled = !1),
      (u.renderOrder = c + (e ? 50 : 0)),
      t.add(u),
      a.push(u));
  });
  let s = i[0],
    c;
  return {
    object: t,
    setFine(t) {
      let [n] = a;
      n && s && !e && (!t && !c && i.push((c = o(0, !1))), (n.material = t ? s : (c ?? s)));
    },
    update(e) {
      a.forEach((t, i) => {
        let a = n[i]?.stride ?? 30,
          o = Math.round(e.position.x / a) * a,
          s = Math.round(e.position.z / a) * a;
        (r[i]?.value.set(o, s), t.position.set(o, 0, s));
      });
    },
    dispose() {
      for (let e of i) e.dispose();
      for (let e of a) e.geometry.dispose();
    },
  };
}
var fb = 1.2,
  pb = 64,
  mb = new Float64Array(4096),
  hb = new Int32Array(4096).fill(-1 << 30),
  gb = new Int32Array(4096);
function _b(e, t) {
  let n = (e & 63) + (t & 63) * pb;
  return (
    (hb[n] !== e || gb[n] !== t) && ((hb[n] = e), (gb[n] = t), (mb[n] = ga(e * fb, t * fb))),
    mb[n] ?? 0
  );
}
function vb(e, t) {
  let n = Math.floor(e / fb),
    r = Math.floor(t / fb),
    i = e / fb - n,
    a = t / fb - r,
    o = _b(n + 1, r),
    s = _b(n, r + 1);
  if (i + a < 1) {
    let e = _b(n, r);
    return e + (o - e) * i + (s - e) * a;
  }
  let c = _b(n + 1, r + 1);
  return c + (s - c) * (1 - i) + (o - c) * (1 - a);
}
var yb = 0.09,
  bb = 0.17,
  xb = 0.045;
function Sb(e, t) {
  let n = Math.min(ua(e), ua(t)) - ei;
  return Math.min(1, Math.max(0, (n - 1.6) / 4));
}
var Cb = 0.43,
  wb = [
    [-0.78, 0.45, -2.08],
    [0.78, 0.45, -2.08],
    [-0.78, 0.45, 2.08],
    [0.78, 0.45, 2.08],
    [-0.86, 0.95, -1.9],
    [0.86, 0.95, -1.9],
    [-0.86, 0.95, 1.95],
    [0.86, 0.95, 1.95],
    [-0.64, 1.62, -0.25],
    [0.64, 1.62, -0.25],
    [-0.62, 1.68, 1.1],
    [0.62, 1.68, 1.1],
  ],
  Tb = [
    [-T_, C_],
    [T_, C_],
    [-T_, w_],
    [T_, w_],
  ],
  Eb = () => ({
    drops: [0, 0, 0, 0],
    flats: [0.02, 0.02, 0.02, 0.02],
    lift: 0,
    pivot: 0,
    turned: 0,
    rate: 0,
    blur: 0,
    isDown: !0,
    ground: 0,
    sunk: 0,
  }),
  e8 = new To(),
  t8 = new To(),
  n8 = new yo(),
  r8 = new To(1, 0, 0),
  i8 = [0, 0, 0, 0],
  a8 = new To(1, 1, 1),
  o8 = new To();
function s8(e, t, n, r, i, a) {
  let o = e.mode === na.Ground && !(e.above > 0.02);
  t.pivot = o ? t.pivot * Math.exp(-i * 5) : 0.85;
  let { x: s, y: c, z: l } = e.position;
  if (o) {
    let r = Math.cos(e.yaw),
      i = Math.sin(e.yaw),
      a = 0,
      o = 0;
    for (let [e, t] of Tb) {
      let n = vb(s + r * e + i * t, l - i * e + r * t);
      t < 0 ? (a += n / 2) : (o += n / 2);
    }
    if (((t.ground = (a + o) / 2), e.carriedAge >= e.carriedFor || e.carriedFor === void 0)) {
      let e =
          Math.asin(Math.max(-1, Math.min(1, e8.set(0, 0, -1).applyQuaternion(n).y))) -
          Math.atan2(a - o, w_ - C_),
        t = 0.1;
      Math.abs(e) > t && n.multiply(n8.setFromAxisAngle(r8, Math.sign(e) * t - e));
    }
  } else t.ground = vb(s, l);
  (e8.set(0, -t.pivot, 0).applyQuaternion(n),
    (e8.x += s),
    (e8.y += (o ? t.ground : c) + t.pivot + x_ - Cb),
    (e8.z += l),
    a.compose(e8, n, a8));
  let u = -99;
  if (e.mode !== na.Lifted)
    for (let e of wb) {
      t8.set(e[0], e[1], e[2]).applyMatrix4(a);
      let t = vb(t8.x, t8.z) - t8.y - 0.03;
      t > u && ((u = t), o8.copy(t8));
    }
  (Tb.forEach(([t, n], r) => {
    t8.set(t, Cb, n).applyMatrix4(a);
    let i = vb(t8.x, t8.z),
      o = (i8[r] = t8.y - x_ - i);
    e.mode !== na.Lifted && -o - yb > u && ((u = -o - yb), o8.set(t8.x, i, t8.z));
  }),
    (t.lift = Math.max(0, u, t.lift * Math.exp(-i * (o ? 9 : 40)))));
  let d = t.lift + (o ? r : 0);
  ((t.sunk += ((o ? xb * Sb(s, l) : 0) - t.sunk) * Math.min(1, i * 12)),
    (a.elements[13] = (a.elements[13] ?? 0) + d - t.sunk));
  let f = t.isDown;
  u > -0.04 ? (t.isDown = !0) : u < -0.55 && !o && (t.isDown = !1);
  for (let e = 0; e < 4; e++) {
    let n = (i8[e] ?? 0) + d;
    if (o || t.isDown) {
      let r = Math.max(-0.09, Math.min(bb, n)),
        a = n > bb ? 0 : 0.02 + Math.max(0, -n) * 0.36,
        o = t.flats[e] ?? 0;
      ((t.flats[e] = o + (a - o) * Math.min(1, i * 30)), (t.drops[e] = r + (t.flats[e] ?? 0)));
    } else {
      let n = t.drops[e] ?? 0;
      ((t.drops[e] = n + (bb - n) * Math.min(1, i * 9)), (t.flats[e] = 0));
    }
  }
  o ? (t.rate = e.speed / x_) : (t.rate *= Math.exp(-i * 0.45));
  let p = t.rate * i;
  t.turned = (t.turned + Math.sign(p) * Math.min(Math.abs(p), 0.29)) % (Math.PI * 2);
  let m = Math.min(1, Math.max(0, (Math.abs(t.rate) - 9) / 26));
  return ((t.blur = m * m * (3 - 2 * m)), !f && t.isDown);
}
var c8 = (e, t, n) => n.set(Tb[t]?.[0] ?? 0, Cb - (e.drops[t] ?? 0), Tb[t]?.[1] ?? 0),
  l8 = new WeakMap(),
  u8 = new WeakMap();
function d8(e, t) {
  l8.set(e, t);
}
function f8(e, t) {
  u8.set(e, t);
}
var p8 = new WeakMap(),
  m8 = new WeakSet();
function h8(e, t) {
  let n = p8.get(e);
  if (n) return (e.lights && n.lightsNode !== t && Object.assign(n, { lightsNode: t, needsUpdate: !0 }), n);
  let r = e.isMeshStandardNodeMaterial ? new ec().copy(e) : e.clone();
  (Object.assign(r, l8.get(e)), (r.name = e.name), (r.forceSinglePass = !0));
  let i = bv(e);
  return (i && Sv(r, i.much), e.lights && (r.lightsNode = t), p8.set(e, r), m8.add(r), r);
}
var g8 = new WeakMap();
function _8(e) {
  let t = xl(e);
  return (e, n) =>
    e.traverse((e) => {
      let r = e;
      if (!r.material) return;
      if (!n) {
        let e = g8.get(r);
        (e && Object.assign(r, e), g8.delete(r));
        return;
      }
      let { material: i, geometry: a } = r;
      m8.has([i].flat()[0]) ||
        (g8.set(r, { material: i, geometry: a }),
        (r.material = Array.isArray(i) ? i.map((e) => h8(e, t)) : h8(i, t)),
        (r.geometry = u8.get(a) ?? a));
    });
}
async function v8(e, t, n) {
  let r = await fetch(e, t);
  if (!r.ok || !r.body) throw Error(`${e} answered ${r.status}.`);
  let i = [],
    a = r.body.getReader();
  for (let e = await a.read(); !e.done; e = await a.read()) (i.push(e.value), n?.());
  return new Uint8Array(await new Blob(i).arrayBuffer());
}
async function y8(e) {
  let t = new AbortController(),
    { signal: n } = t,
    r = () => {},
    i = () => {},
    a = new Promise((e) => {
      i = () => {
        (r(), (r = b_(8, () => e(void 0))));
      };
    });
  i();
  let o = v8(e, { signal: n }, i),
    s = Promise.race([a, o.catch(() => void 0)]).then((t) => t ?? v8(e, { signal: n, cache: `no-store` }));
  try {
    return await Promise.any([o, s]);
  } catch (t) {
    console.error(`${e} was not read.`, t);
    return;
  } finally {
    (r(), t.abort());
  }
}
var b8 = async (e) => {
    let t = await y8(e);
    return t && g0(`model`, t);
  },
  x8 = new Map();
async function S8(e) {
  let t = x8.get(e) ?? b8(e);
  x8.delete(e);
  let n = await t;
  if (!n) throw Error(`${e} was not read.`);
  let r = { ...n, meshes: {} };
  for (let [e, { index: t, ...i }] of Object.entries(n.meshes)) {
    let n = new vs();
    for (let [e, t] of Object.entries(i)) {
      let r = t instanceof Uint8Array;
      n.setAttribute(e, new ns(t, r ? 4 : e === `uv` ? 2 : 3, r));
    }
    (n.setIndex(new ns(t, 1)), (n.instanceCount = 0), (r.meshes[e] = n));
  }
  return r;
}
function C8(e, t = !1) {
  let n = _(e, { flipY: !1 }).clone();
  return (
    (n.anisotropy = a4(16, t ? 2 : 12)),
    t && (n.wrapS = n.wrapT = pc),
    (n.onUpdate = () => {
      let t = n.image;
      if (typeof ImageBitmap > `u` || !(t instanceof ImageBitmap)) return;
      n.onUpdate = null;
      let r = new Image();
      ((r.onload = () => {
        ((n.image = r), t.close());
      }),
        (r.src = e));
    }),
    n
  );
}
var w8,
  T8 = () =>
    (w8 ??= C8(
      p3
        ? `./assets/grime-small.webp`
        : new URL(new URL(`./assets/grime-B9vtZfao.webp`, import.meta.url).href, `` + import.meta.url).href,
      !0,
    ));
async function E8(e) {
  let t = await y8(e),
    n = t && (await g0(`plain`, t));
  if (!n) throw Error(`${e} was not read.`);
  return (t, r, i) => {
    let a = n[t];
    if (!a) throw Error(`${e} lacks ${t}. Run tools/plainCars.mjs again.`);
    return {
      mesh: Object.fromEntries(Object.entries(r.attributes).map(([e, { array: t }]) => [e, t])),
      order: a,
      part: i,
    };
  };
}
var ex = vc;
function tx(e, t, n) {
  (e.updateRanges.length > 16 ? nx(e) : e.addUpdateRange(t, n), (e.needsUpdate = !0));
}
function nx(e) {
  (e.clearUpdateRanges(), e.addUpdateRange(0, e.array.length), (e.needsUpdate = !0));
}
function rx(e, t, n = 1) {
  let r = -1,
    i = 0;
  return {
    note(e) {
      (r < 0 && (r = e), i++);
    },
    send() {
      if (!i) return;
      let a = Math.min(i, e - r);
      for (let o of t) {
        let t = o.itemSize * n;
        i >= e ? nx(o) : (tx(o, r * t, a * t), a < i && tx(o, 0, (i - a) * t));
      }
      ((r = -1), (i = 0));
    },
  };
}
var ix = bu(0).setGroup(lu),
  ax = bu(new xc()),
  ox = bu(new Sc());
function sx(e, t) {
  let n = new sc(1, 1),
    r = new vs();
  ((r.index = n.index),
    r.setAttribute(`position`, n.getAttribute(`position`)),
    r.setAttribute(`uv`, n.getAttribute(`uv`)));
  let i = () => {
      let t = new _s(new Float32Array(e * 4), 4);
      return (t.setUsage(ex), t);
    },
    a = i(),
    o = i(),
    s = i();
  for (let t = 0; t < e; t++) a.setW(t, -1e3);
  (r.setAttribute(`birth`, a), r.setAttribute(`way`, o), r.setAttribute(`look`, s), (r.instanceCount = e));
  let c = rl(`birth`, `vec4`),
    l = rl(`way`, `vec4`),
    u = rl(`look`, `vec4`),
    d = ix.sub(c.w),
    f = z(l.w, 0.01),
    p = F(d.div(f), 0, 1),
    m = t ? 1.1 : 1.9,
    h = L(1)
      .sub(pl(d.mul(-m)))
      .div(m),
    g = c.xyz,
    _ = q(Y.foot.x, Y.foot.y).sub(g.xz),
    v = z(R(_), 1),
    y = _.div(v),
    b = F(L(46).div(v), 0, 1.3).mul(t ? 0.3 : 1),
    x = J(y.y.mul(0.9).add(y.x.mul(0.35)), t ? 0 : 0.22, y.x.mul(-0.9).add(y.y.mul(0.35))).mul(
      b.mul(d).mul(d).mul(6),
    ),
    S = g
      .add(l.xyz.mul(h))
      .add(x)
      .add(J(0, t ? d.mul(d).mul(-6) : d.mul(0.5), 0)),
    C = u.w,
    w = d.greaterThan(0).and(d.lessThan(f)),
    T = new Es({ transparent: !0, depthWrite: !1 });
  T.fog = !1;
  let E = nu,
    D = u.z,
    O = S.sub(ol);
  if (t) {
    ((T.blending = Eo), (T.side = us));
    let e = l.xyz.mul(pl(d.mul(-m))).add(J(0, d.mul(-12), 0)),
      t = V(e),
      n = V(t.cross(O)),
      r = S.add(t.mul(E.y.mul(C).mul(F(R(e).mul(0.04), 0.3, 1.5)))).add(n.mul(E.x.mul(C).mul(0.032)));
    T.vertexNode = sl.mul(cl.mul(wu(H(w, r, J(0, -9999, 0)), 1)));
    let i = K(ou(p.oneMinus(), 1.5).mul(W(2.5, 7, R(O)))),
      a = W(0.5, 0.1, Su().x.sub(0.5).abs()).mul(W(0.5, 0.2, Su().y.sub(0.5).abs()));
    ((T.colorNode = K(u.xyz).mul(i).mul(a)), (T.opacityNode = L(1)));
  } else {
    let e = K(c.w.mul(17.3).add(g.x)),
      t = c.w.mul(9).add(g.z).add(d.mul(0.7)),
      n = ll(t),
      r = U(t),
      i = C.mul(B(L(0.42), L(1.9), ou(p, 0.6))),
      a = cl.mul(wu(S, 1)),
      o = q(E.x.mul(n).sub(E.y.mul(r)), E.x.mul(r).add(E.y.mul(n))).mul(i),
      s = wu(a.x.add(o.x), a.y.add(o.y), a.z, 1);
    T.vertexNode = H(w, sl.mul(s), wu(0, 0, 2, 1));
    let l = Su().sub(0.5),
      f = vu(y0(), J(l.x.mul(0.55), l.y.mul(0.55), e.mul(0.137).add(K(d).mul(0.05)))).r,
      m = W(0.5, 0.08, R(l).add(f.sub(0.5).mul(0.34))),
      h = ax.sub(ol),
      _ = O.dot(h).div(z(h.dot(h), 1)),
      v = R(O.sub(h.mul(_))),
      y = L(1).sub(
        W(8, 3, v)
          .mul(W(1.12, 0.92, _))
          .mul(W(0, 0.05, _))
          .mul(0.85),
      ),
      b = ox.xyz.sub(ol),
      x = O.dot(b).div(z(b.dot(b), 1)),
      k = L(1).sub(
        W(8.5, 4, R(O.sub(b.mul(x))))
          .mul(W(1.3, 1, x))
          .mul(ox.w),
      ),
      A = K(
        D.mul(W(0, 0.08, p))
          .mul(ou(p.oneMinus(), 1.4))
          .mul(W(2, 11, R(O)))
          .mul(y)
          .mul(k),
      ),
      j = K(S),
      ee = F(l.y.mul(0.9).add(0.55).add(f.sub(0.5).mul(0.8)), 0, 1),
      te = B(J(0.42, 0.45, 0.47), J(1.55, 1.24, 0.86), ee),
      ne = K(u.x),
      M = B(J(0.125, 0.088, 0.055), J(0.2, 0.2, 0.19), ne)
        .mul(te)
        .mul(K(u.y));
    ((T.colorNode = _v(M, j)), d8(T, { colorNode: xv(M, S) }), (T.opacityNode = m.mul(A)));
  }
  let k = new Ts(r, T);
  ((k.frustumCulled = !1), (k.renderOrder = t ? 32 : 24));
  let A = 0,
    j = rx(e, [a, o, s]);
  return {
    mesh: k,
    spawn(n, r, i, c, l, u, d, f, p, m, h, g) {
      (a.setXYZW(A, n, r, i, ix.value - 5e-4),
        o.setXYZW(A, c, l, u, d),
        s.setXYZW(A, p, m, t ? h : g, f),
        j.note(A),
        (A = (A + 1) % e));
    },
    flush() {
      j.send();
    },
  };
}
var cx = sx(2600, !1),
  lx = sx(900, !0),
  ux = 1,
  dx = 0;
function fx(e, t, n, r, i, a, o, s, c, l = 0, u = 1) {
  (dx += ux) < 1 || ((dx %= 1), cx.spawn(e, t, n, r, i, a, o, s * ux ** -0.3, l, u, 0, c));
}
function px(e, t, n, r, i, a, o, s, c, l, u) {
  lx.spawn(e, t, n, r, i, a, o, s, c, l, u, 1);
}
var mx = 12,
  hx = () => mx > 0,
  gx = [0.075, 0.047, 0.03],
  _x = [0.125, 0.084, 0.052],
  vx = {
    isPaved: !0,
    soil: [0.05, 0.048, 0.047],
    dust: [0.17, 0.165, 0.155],
    grown: [0.1, 0.09, 0.07],
    green: 0,
    wet: 1,
  },
  yx = {
    isPaved: !1,
    soil: _x,
    dust: [0.16, 0.117, 0.077],
    grown: [0.16, 0.13, 0.058],
    green: 0.8,
    wet: 0.3,
  },
  bx = {
    [ni.Pasture]: {
      isPaved: !1,
      soil: gx,
      dust: [0.115, 0.082, 0.054],
      grown: [0.1, 0.105, 0.04],
      green: 1,
      wet: 0.7,
    },
    [ni.Wheat]: {
      isPaved: !1,
      soil: _x,
      dust: [0.2, 0.147, 0.088],
      grown: [0.33, 0.235, 0.1],
      green: 1,
      wet: 0.1,
    },
    [ni.Rows]: {
      isPaved: !1,
      soil: gx,
      dust: [0.115, 0.08, 0.052],
      grown: [0.06, 0.08, 0.03],
      green: 0.7,
      wet: 0.8,
    },
    [ni.Plowed]: {
      isPaved: !1,
      soil: gx,
      dust: [0.12, 0.082, 0.055],
      grown: [0.1, 0.07, 0.04],
      green: 0.08,
      wet: 0.85,
    },
    [ni.Hay]: {
      isPaved: !1,
      soil: _x,
      dust: [0.24, 0.18, 0.1],
      grown: [0.36, 0.265, 0.11],
      green: 0.9,
      wet: 0,
    },
    [ni.Stubble]: {
      isPaved: !1,
      soil: _x,
      dust: [0.26, 0.195, 0.115],
      grown: [0.32, 0.24, 0.12],
      green: 0.7,
      wet: 0,
    },
  },
  xx = si();
function Sx(e, t) {
  return Cr(e, t) ? vx : (xi(e, t, xx), xx.edge > 0 && xx.field ? bx[xx.field.crop] : yx);
}
var Cx = [0.3, 0.325, 0.35];
function wx(e, t, n, r, i, a) {
  let o = Math.hypot(r.x, r.z),
    s = Math.min(1, o / 32);
  if (a.isPaved) {
    (p5.add(
      e + Z(0.2),
      t + 0.3,
      n + Z(0.2),
      r.x * 0.5 + Z(0.9),
      0.4 + Math.random() * 1.3 * s,
      r.z * 0.5 + Z(0.9),
      0.45 + Math.random() * 0.45,
      0.75 + Math.random() * 0.5 + i * 0.5,
      0,
      0.09 + s * 0.09 + i * 0.1,
      Cx,
      5e-4,
      t,
    ),
      Math.random() < 0.3 * s &&
        p5.add(
          e + Z(0.1),
          t + 0.1,
          n + Z(0.1),
          r.x * 0.55 + Z(0.8),
          1.4 + Math.random() * 2.2 * s,
          r.z * 0.55 + Z(0.8),
          0.35 + Math.random() * 0.25,
          0.22 + Math.random() * 0.25,
          1,
          0.34,
          Cx,
        ));
    return;
  }
  if (Math.random() < a.wet * 0.55) {
    p5.add(
      e + Z(0.12),
      t + 0.25,
      n + Z(0.12),
      r.x * (0.45 + Math.random() * 0.25) + Z(0.7),
      2 + Math.random() * 4.2 * s,
      r.z * (0.45 + Math.random() * 0.25) + Z(0.7),
      0.6 + Math.random() * 0.4,
      0.2 + Math.random() * 0.4 + i * 0.35,
      1,
      0.9,
      Math.random() < a.green * 0.35 ? Ex(a) : a.soil,
    );
    return;
  }
  let c = 1 - a.wet;
  p5.add(
    e + Z(0.25),
    t + 0.25,
    n + Z(0.25),
    r.x * 0.24 + Z(1.4),
    0.9 + Math.random() * 1.6,
    r.z * 0.24 + Z(1.4),
    0.9 + Math.random() * (0.5 + c * 0.9),
    1 + c * 0.5 + i * 0.7,
    0,
    0.18 + c * 0.15 + i * 0.1,
    a.dust,
    5e-4,
    t,
  );
}
var Tx = [0, 0, 0],
  Ex = ({ grown: e, soil: t }) => {
    for (let n = 0; n < 3; n++) Tx[n] = (e[n] ?? 0) * 0.55 + (t[n] ?? 0) * 0.5;
    return Tx;
  },
  Z = (e) => (Math.random() - 0.5) * 2 * e,
  e5 = 760,
  t5 = 440,
  n5 = 1,
  r5 = 1,
  i5 = 0.46;
function a5(e, t) {
  let n = new sc(1, 1),
    r = new vs();
  ((r.index = n.index),
    r.setAttribute(`position`, n.getAttribute(`position`)),
    r.setAttribute(`uv`, n.getAttribute(`uv`)),
    (r.instanceCount = e5));
  let i = [`birth`, `way`, `look`, `tint`].map((e) => {
      let t = new _s(new Float32Array(e5 * 4), 4);
      return (t.setUsage(ex), r.setAttribute(e, t), t);
    }),
    [a, o, s, c] = i;
  for (let e = 0; e < e5; e++) a.setW(e, -1e3);
  let l = new as(i5, 8),
    u = new vs();
  ((u.index = l.index),
    u.setAttribute(`position`, l.getAttribute(`position`)),
    [`birth`, `way`, `look`, `tint`].forEach((e, t) => u.setAttribute(e, i[t])),
    (u.instanceCount = t5),
    f8(r, u));
  let d = rl(`birth`, `vec4`),
    f = rl(`way`, `vec4`),
    p = rl(`look`, `vec4`),
    m = K(rl(`tint`, `vec4`)),
    h = ix.sub(d.w),
    g = F(h.div(z(f.w, 0.01)), 0, 1),
    _ = p.y,
    v = B(L(2.1), L(0.75), _),
    y = L(1)
      .sub(pl(h.mul(v).negate()))
      .div(v),
    b = q(Y.foot.x, Y.foot.y).sub(d.xz),
    x = z(R(b), 1),
    S = b.div(x),
    C = J(S.y.mul(0.9).add(S.x.mul(0.35)), 0.1, S.x.mul(-0.9).add(S.y.mul(0.35))).mul(
      F(L(40).div(x), 0, 1.2)
        .mul(h)
        .mul(h)
        .mul(B(L(4), L(0.8), _)),
    ),
    w = d.xyz
      .add(f.xyz.mul(y))
      .add(C)
      .add(J(0, h.mul(h).mul(_).mul(-7.5).add(h.mul(_.oneMinus()).mul(0.45)), 0)),
    T = f.xyz.mul(pl(h.mul(v).negate())).add(J(0, h.mul(_).mul(-15).add(0.01), 0)),
    E = w.sub(ol),
    D = R(E),
    O = p.w.mul(40).add(h.mul(0.5)),
    k = cl,
    A = J(k.element(0).x, k.element(1).x, k.element(2).x),
    j = J(k.element(0).y, k.element(1).y, k.element(2).y),
    ee = _.greaterThan(0.5),
    te = H(ee, V(T), A.mul(U(O)).add(j.mul(ll(O)))),
    ne = V(te.cross(E)),
    M = p.x.mul(H(ee, B(L(0.45), L(1.25), ou(g, 0.6)), B(L(0.35), L(1.75), ou(g, 0.5)))),
    re = H(ee, F(R(T).mul(0.09), 0, 1.1).add(1), p.w.mul(0.8).add(1)),
    N = nu,
    ie = h.greaterThan(0).and(h.lessThan(f.w)),
    ae = w.add(te.mul(N.y.mul(M).mul(re))).add(ne.mul(N.x.mul(M))),
    oe = new Es({ transparent: !0, depthWrite: !1, side: us });
  ((oe.fog = !1), (oe.vertexNode = H(ie, sl.mul(cl.mul(wu(ae, 1))), wu(0, 0, 2, 1))));
  let se = Su().sub(0.5),
    ce = K(p.w),
    le = K(_),
    ue = K(g),
    de = _u(typeof document > `u` ? new yc() : T8()),
    fe = q(ce.mul(7.13), ce.mul(3.77)),
    pe = de.sample(se.mul(q(0.62, 0.44)).add(fe)),
    me = de.sample(
      se
        .mul(0.16)
        .add(fe.mul(1.7))
        .add(q(0, K(h).mul(0.012))),
    ),
    he = R(se).mul(2),
    ge = pe.r
      .mul(0.62)
      .add(pe.g.mul(0.3))
      .add(me.g.mul(0.35))
      .add(he.oneMinus().mul(0.95))
      .sub(0.62)
      .sub(ue.mul(0.62)),
    _e = W(0, B(L(0.2), L(0.55), ue), ge)
      .mul(0.62)
      .add(W(-0.6, 0.35, ge).mul(0.38))
      .mul(W(1, 0.55, he))
      .mul(ue.mul(0.2).oneMinus()),
    ve = W(0.98, 0.1, he.add(me.g.sub(0.5).mul(0.85)).add(pe.g.sub(0.5).mul(0.75))).mul(W(1, 0.72, he)),
    ye = ax.sub(ol),
    be = ox.xyz.sub(ol),
    xe = (e) => {
      let t = e.dot(ye).div(z(ye.dot(ye), 1)),
        n = R(e.div(z(t, 0.05)).sub(ye)),
        r = L(1).sub(
          W(4.8, 1.7, n)
            .mul(W(1.12, 0.9, t))
            .mul(0.82),
        ),
        i = e.dot(be).div(z(be.dot(be), 1)),
        a = R(e.div(z(i, 0.05)).sub(be));
      return r.mul(
        L(1).sub(
          W(6, 2.8, a)
            .mul(W(1.25, 1, i))
            .mul(ox.w),
        ),
      );
    },
    Se = p.z
      .mul(W(0, 0.05, g))
      .mul(H(ee, W(1, 0.8, g), ou(g.oneMinus(), 1.3)))
      .mul(W(B(L(4), L(1.2), _), B(L(11), L(9), _), D)),
    Ce = K(Se),
    we = V(
      K(ne)
        .mul(se.x)
        .add(K(te).mul(se.y))
        .mul(2)
        .sub(V(K(E)).mul(0.55)),
    ),
    Te = B(me.g, pe.g, 0.45).sub(0.5),
    Ee = F(we.dot(Y.sun).mul(0.55).add(0.42).add(we.y.mul(0.2)).add(Te.mul(1.05)), 0, 1),
    et = B(J(0.4, 0.42, 0.46), J(1.75, 1.32, 0.88), Ee);
  oe.colorNode = _v(m.rgb.mul(et).mul(B(L(1), pe.r.mul(0.9).add(0.55), le)), K(ae));
  let tt = W(0.02, 0.5, K(ae).y.sub(m.w));
  ((oe.opacityNode = B(ve.mul(tt), _e, le)
    .mul(Ce)
    .mul(xe(K(ae.sub(ol))))),
    d8(
      oe,
      (function () {
        let e = nu.xy,
          t = de.sample(K(e.mul(q(0.5, 0.38)).add(fe))),
          n = K(e),
          r = R(n).mul(2),
          i = t.r.mul(0.62).add(t.g.mul(0.65)).add(r.oneMinus().mul(0.95)).sub(0.62).sub(ue.mul(0.62)),
          a = W(0, K(B(L(0.2), L(0.55), g)), i)
            .mul(0.62)
            .add(W(-0.6, 0.35, i).mul(0.38))
            .mul(W(i5 * 2, 0.55, r))
            .mul(ue.mul(0.2).oneMinus()),
          o = W(0.98, 0.1, r.add(t.g.sub(0.5).mul(1.6))).mul(W(i5 * 2, 0.66, r)),
          s = E.div(z(D, 0.01)).mul(0.55),
          c = ne.mul(e.x).add(te.mul(e.y)).mul(2).sub(s).mul(1.2),
          l = K(c.dot(Y.sun).mul(0.55).add(0.42).add(c.y.mul(0.2))),
          u = B(J(0.4, 0.42, 0.46), J(1.75, 1.32, 0.88), F(l.add(t.g.sub(0.5).mul(1.05)), 0, 1));
        return {
          colorNode: xv(m.rgb.mul(u).mul(B(L(1), t.r.mul(0.9).add(0.55), le)), ae),
          opacityNode: B(o.mul(tt), a, le).mul(K(Se.mul(xe(ae.sub(ol))))),
        };
      })(),
    ));
  let nt = new Ts(r, oe);
  ((nt.frustumCulled = !1), (nt.renderOrder = e));
  let rt = 0,
    it = 0,
    at = rx(e5, i);
  return {
    mesh: nt,
    add(e, n, r, i, l, u, d, f, p, m, h, _ = 5e-4, v = -1e3) {
      let y = p < 0.2,
        b = y ? r5 : 1;
      if (Math.random() > (y ? g * t : g) / b) return;
      let x = 0.75 + Math.random() * 0.5;
      (a.setXYZW(rt, e, n, r, ix.value - _),
        o.setXYZW(rt, i, l, u, d),
        s.setXYZW(rt, f, p, y ? (b > 1 ? 1 - (1 - m * 0.8) ** b : m * 0.8) : m, Math.random()),
        c.setXYZW(rt, h[0] * x, h[1] * x, h[2] * x, v),
        at.note(rt),
        (rt = (rt + 1) % (r5 > 1 ? t5 : e5)),
        (it = Math.max(it, ix.value + d)));
    },
    flush() {
      ((nt.visible = hx() || ix.value < it + 0.1), at.send());
    },
  };
}
var o5 = 21,
  s5 = new uc(),
  c5 = new xc();
function l5(e, t, n, r, i, a, o = !0) {
  let s = n > 100,
    c = new ys(e, vv(t), n);
  (c.instanceMatrix.setUsage(ex),
    (c.frustumCulled = !1),
    (c.castShadow = o),
    (c.receiveShadow = !0),
    (c.count = 0),
    (c.visible = !1));
  let l = new _s(new Float32Array(n * 3).fill(1), 3);
  c.instanceColor = l;
  let u = new Float64Array(n * o5),
    d = 0,
    f = !1;
  return {
    mesh: c,
    add(e, t, r, i, a, o, c, l, p, m = 14) {
      if (s && Math.random() > n5) return;
      d >= n && (u.copyWithin(0, o5, d * o5), d--);
      let h = d * o5;
      (d++,
        (f = !0),
        s5.random(),
        c5.set(Z(1), Z(1), Z(1)).normalize(),
        (u[h + 0] = e),
        (u[h + 1] = t),
        (u[h + 2] = r),
        (u[h + 3] = i),
        (u[h + 4] = a),
        (u[h + 5] = o),
        (u[h + 6] = s5.x),
        (u[h + 7] = s5.y),
        (u[h + 8] = s5.z),
        (u[h + 9] = s5.w),
        (u[h + 10] = c5.x),
        (u[h + 11] = c5.y),
        (u[h + 12] = c5.z),
        (u[h + 13] = Z(m)),
        (u[h + 14] = c),
        (u[h + 15] = 0),
        (u[h + 16] = l),
        (u[h + 17] = 0));
      let g = 0.7 + Math.random() * 0.6;
      ((u[h + 18] = p[0] * g), (u[h + 19] = p[1] * g), (u[h + 20] = p[2] * g));
    },
    step(e) {
      let t = 0;
      for (let n = 0; n < d; n++) {
        let r = n * o5,
          i = (u[r + 15] ?? 0) + e;
        i > (u[r + 16] ?? 0) || ((u[r + 15] = i), t !== n && u.copyWithin(t * o5, r, r + o5), t++);
      }
      (t !== d && (f = !0), (d = t), (c.count = Math.max(d, +!!hx())), (c.visible = c.count > 0));
      let { instanceMatrix: n } = c,
        o = n.array;
      if (!d) {
        if (!hx()) return;
        (o.fill(0, 0, 16), (o[15] = 1), n.clearUpdateRanges(), (n.needsUpdate = !0));
        return;
      }
      let s = Math.exp(-e * a),
        p = Y.eye.value,
        m = p.x,
        h = p.y,
        g = p.z;
      for (let t = 0; t < d; t++) {
        let n = t * o5,
          a = u[n + 14],
          c = u[n + 0],
          l = u[n + 1],
          d = u[n + 2],
          f = u[n + 6],
          p = u[n + 7],
          _ = u[n + 8],
          v = u[n + 9];
        if (!u[n + 17]) {
          let t = u[n + 3] * s,
            o = (u[n + 4] - 15 * e) * s,
            m = u[n + 5] * s;
          ((c += t * e), (l += o * e), (d += m * e));
          let h = (u[n + 13] * e) / 2,
            g = Math.sin(h),
            y = Math.cos(h),
            b = u[n + 10] * g,
            x = u[n + 11] * g,
            S = u[n + 12] * g,
            C = b * v + y * f + x * _ - S * p,
            w = x * v + y * p + S * f - b * _,
            T = S * v + y * _ + b * p - x * f;
          ((v = y * v - b * f - x * p - S * _), (f = C), (p = w), (_ = T));
          let E = ga(c, d) + r * a;
          if (l < E && o < 0) {
            l = E;
            let e = Math.sqrt(t * t + m * m);
            ((o *= -i * (0.6 + Math.random() * 0.8)),
              (t = t * 0.62 + Z(e * 0.12)),
              (m = m * 0.62 + Z(e * 0.12)),
              c5.set(m, Z(e * 0.3), -t).normalize(),
              (u[n + 10] = c5.x),
              (u[n + 11] = c5.y),
              (u[n + 12] = c5.z),
              (u[n + 13] = Math.min(22, e / Math.max(0.05, a))),
              o < 0.7 && e < 1.6 && (u[n + 17] = 1));
          }
          ((u[n + 0] = c),
            (u[n + 1] = l),
            (u[n + 2] = d),
            (u[n + 3] = t),
            (u[n + 4] = o),
            (u[n + 5] = m),
            (u[n + 6] = f),
            (u[n + 7] = p),
            (u[n + 8] = _),
            (u[n + 9] = v));
        }
        let y = Math.sqrt((c - m) ** 2 + (l - h) ** 2 + (d - g) ** 2),
          b = u[n + 15],
          x = a * Math.min(1, (u[n + 16] - b) * 2.5, b * 30, Math.max(0, (y - 2.5) / 5)),
          S = t * 16;
        ((o[S] = (1 - 2 * (p * p + _ * _)) * x),
          (o[S + 1] = 2 * (f * p + v * _) * x),
          (o[S + 2] = 2 * (f * _ - v * p) * x),
          (o[S + 3] = 0),
          (o[S + 4] = 2 * (f * p - v * _) * x),
          (o[S + 5] = (1 - 2 * (f * f + _ * _)) * x),
          (o[S + 6] = 2 * (p * _ + v * f) * x),
          (o[S + 7] = 0),
          (o[S + 8] = 2 * (f * _ + v * p) * x),
          (o[S + 9] = 2 * (p * _ - v * f) * x),
          (o[S + 10] = (1 - 2 * (f * f + p * p)) * x),
          (o[S + 11] = 0),
          (o[S + 12] = c),
          (o[S + 13] = l),
          (o[S + 14] = d),
          (o[S + 15] = 1));
      }
      if ((n.clearUpdateRanges(), n.addUpdateRange(0, d * 16), (n.needsUpdate = !0), f)) {
        f = !1;
        for (let e = 0; e < d; e++) for (let t = 0; t < 3; t++) l.array[e * 3 + t] = u[e * o5 + 18 + t];
        (l.clearUpdateRanges(), l.addUpdateRange(0, d * 3), (l.needsUpdate = !0));
      }
    },
  };
}
function u5(e) {
  let t = new gs(1, e),
    n = t.getAttribute(`position`);
  for (let e = 0; e < n.count; e++) {
    let [t, r, i] = [n.getX(e), n.getY(e), n.getZ(e)],
      a = Math.sin(t * 3.1 + r * 2.3 + 1) * Math.cos(i * 2.9 - t * 1.7),
      o = Math.sin(t * 11.7 + r * 8.9 + i * 13.3) * Math.cos(t * 7.1 - i * 9.7 + r * 5),
      s = 0.85 + a * 0.3 + o * 0.22;
    n.setXYZ(e, t * s * 1.25, r * s * 0.75, i * s);
  }
  return (t.computeVertexNormals(), t);
}
var d5 = (e, t) => {
    let n = new tc({ roughness: e, metalness: 0 });
    return (t && (n.side = t), n);
  },
  f5 = a5(25, 0.45),
  p5 = a5(24, 0.5),
  m5 = d5(0.97);
m5.colorNode = J(1).mul(
  W(-1, 1, ru.y.add(ru.x.mul(0.4)))
    .mul(0.6)
    .add(0.55),
);
var h5 = u5(2);
f8(h5, u5(0));
var g5 = l5(h5, m5, 420, 0.5, 0.36, 0.25),
  _5 = l5(
    (function () {
      let e = [],
        t = [],
        n = 7,
        r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff;
      for (let n = 0; n < 13; n++) {
        let n = r() * Math.PI * 2,
          i = 0.15 + r() * 0.7,
          a = 0.7 + r() * 0.6,
          [o, s] = [Math.cos(n), Math.sin(n)],
          c = (e, t) => {
            let n = i * e * e * a,
              r = 0.034 * (1 - e * 0.9) * t;
            return [o * n - s * r, e * a * (1 - i * 0.3 * e) - 0.2, s * n + o * r];
          };
        for (let [n, r] of [
          [0, 0.5],
          [0.5, 1],
        ]) {
          let i = [c(n, -1), c(n, 1), c(r, 1), c(n, -1), c(r, 1), c(r, -1)];
          for (let t of i) e.push(...t);
          for (let e = 0; e < 6; e++) t.push(o * 0.5, 0.8, s * 0.5);
        }
      }
      let i = new rs();
      return (i.setAttribute(`position`, new ds(e, 3)), i.setAttribute(`normal`, new ds(t, 3)), i);
    })(),
    d5(0.9, us),
    200,
    0.12,
    0.12,
    1.4,
  ),
  v5 = new rs();
(v5.setAttribute(`position`, new ds([-0.5, -0.3, 0, 0.6, -0.2, 0, 0.05, 0.6, 0], 3)),
  v5.setAttribute(`normal`, new ds([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)));
var y5 = l5(v5, d5(0.12, us), 300, 0.1, 0.4, 0.5, !1),
  b5 = new ss(0.1, 0.1, 0.62, 14),
  x5 = new ss(0.03, 0.03, 1.5, 7),
  S5 = {
    case: l5(new ed(0.4, 0.22, 0.52, 2, 0.03), d5(0.55), 10, 0.13, 0.4, 0.12),
    roll: l5(b5, d5(0.95), 10, 0.1, 0.3, 0.2),
    can: l5(new ed(0.15, 0.36, 0.28, 2, 0.035), d5(0.5), 10, 0.1, 0.45, 0.12),
    bale: l5(new ed(0.78, 0.36, 0.45, 2, 0.04), d5(0.97), 6, 0.2, 0.22, 0.12),
    pole: l5(x5, d5(0.85), 14, 0.05, 0.3, 0.12),
  },
  C5 = {
    wagon: [
      [`case`, [0.045, 0.05, 0.05]],
      [`roll`, [0.12, 0.115, 0.07]],
      [`can`, [0.18, 0.035, 0.02]],
    ],
    pickup: [
      [`bale`, [0.47, 0.29, 0.1]],
      [`can`, [0.18, 0.035, 0.02]],
      [`pole`, [0.15, 0.11, 0.07]],
      [`pole`, [0.15, 0.11, 0.07]],
      [`pole`, [0.15, 0.11, 0.07]],
    ],
    hatch: [
      [`roll`, [0.12, 0.115, 0.07]],
      [`roll`, [0.1, 0.035, 0.025]],
      [`can`, [0.18, 0.035, 0.02]],
      [`pole`, [0.1, 0.095, 0.09]],
      [`pole`, [0.1, 0.095, 0.09]],
    ],
  },
  w5 = d5(0.6),
  T5 = l5(new ed(0.95, 0.055, 0.02, 1, 0.008), w5, 10, 0.03, 0.35, 0.3),
  E5 = l5(new ed(0.08, 0.165, 0.235, 2, 0.03), d5(0.35), 8, 0.06, 0.4, 0.12),
  e7 = new hc();
for (let [e, t] of [
  [-0.56, -0.2],
  [-0.58, 0.16],
  [-0.44, 0.26],
  [0.1, 0.3],
  [0.5, 0.24],
  [0.6, 0.08],
  [0.56, -0.24],
  [0.36, -0.26],
])
  e7.lineTo(e, t);
e7.absarc(0.02, -0.26, 0.34, 0, Math.PI, !1);
var t7 = new gc(e7, 10),
  n7 = t7.getAttribute(`position`);
for (let e = 0; e < n7.count; e++)
  n7.setZ(e, 0.34 * n7.getX(e) ** 2 - 0.5 * Math.max(0, n7.getY(e)) ** 2 + 0.05 * Math.sin(e * 2.3));
t7.computeVertexNormals();
var r7 = d5(0.36, us),
  i7 = nu,
  a7 = W(
    0.62,
    0.36,
    R(i7.xy.sub(q(0.02, -0.26)))
      .add(U(i7.x.mul(31)).mul(0.035))
      .add(U(i7.x.mul(13).add(i7.y.mul(17))).mul(0.05)),
  ),
  o7 = U(i7.x.mul(9).add(i7.y.mul(14)))
    .mul(0.16)
    .add(0.62);
r7.colorNode = H(gl, J(B(o7, 0.12, a7)), J(0.1));
var s7 = l5(t7, r7, 8, 0.05, 0.38, 0.3),
  c7 = [T5, E5, s7, ...Object.values(S5)],
  l7 = new ys(new ts(1, 1, 1), d5(0.6), 96);
(l7.instanceMatrix.setUsage(ex),
  (l7.instanceColor = new _s(new Float32Array(288).fill(1), 3)),
  (l7.frustumCulled = !1),
  (l7.visible = !1),
  vv(l7.material));
var u7 = c7.map(({ mesh: e }) => {
  e.geometry.computeBoundingBox();
  let { min: t, max: n } = e.geometry.boundingBox;
  return { wide: n.clone().sub(t), middle: n.clone().add(t).multiplyScalar(0.5) };
});
function d7(e) {
  let t = 0;
  if (e)
    for (let [e, { mesh: n }] of c7.entries()) {
      let { wide: r, middle: i } = u7[e],
        a = n.instanceMatrix.array;
      n.visible = !1;
      for (let e = 0; e < n.count && t < 96; e++, t++) {
        let [o, s] = [e * 16, t * 16],
          c = l7.instanceMatrix.array;
        for (let e = 0; e < 4; e++) {
          let [t, n, l] = [a[o + e], a[o + 4 + e], a[o + 8 + e]];
          ((c[s + e] = t * r.x),
            (c[s + 4 + e] = n * r.y),
            (c[s + 8 + e] = l * r.z),
            (c[s + 12 + e] = a[o + 12 + e] + t * i.x + n * i.y + l * i.z));
        }
        for (let r = 0; r < 3; r++) l7.instanceColor.array[t * 3 + r] = n.instanceColor.array[e * 3 + r];
      }
    }
  ((l7.visible = t > 0),
    t && ((l7.count = t), (l7.instanceMatrix.needsUpdate = !0), (l7.instanceColor.needsUpdate = !0)));
}
var f7 = [g5, _5, y5, T5, E5, s7, ...Object.values(S5)],
  p7 = new ps();
p7.add(l7, f5.mesh, p5.mesh, ...f7.map((e) => e.mesh));
function m7(e, t, n, r, i) {
  let a = Sx(e, n),
    o = Math.hypot(r.x, r.z) || 1,
    s = r.x / o,
    c = r.z / o,
    l = (e, t) => {
      let n = Z(2.1),
        r = e + Math.random() * t,
        i = Math.cos(n) * r,
        a = Math.sin(n) * r * 1.25;
      return [s * i - c * a, c * i + s * a];
    },
    u = a.isPaved ? 0.6 : 1;
  for (let o = 0; o < (a.isPaved ? 0 : 120) * i; o++) {
    let [o, s] = l(2.5, 8.5),
      c = Math.random() < 0.7 ? 0.62 + Math.random() * 0.45 : 0.1 + Math.random() * 0.4;
    Math.random() < a.green * 0.3
      ? f5.add(
          e + o * 0.12,
          t + 0.2,
          n + s * 0.12,
          r.x * c + o,
          (2 + Math.random() * 6) * (0.5 + i * 0.5),
          r.z * c + s,
          0.7 + Math.random() * 0.6,
          0.45 + Math.random() * 0.6,
          0.72,
          0.85,
          Ex(a),
        )
      : f5.add(
          e + o * 0.12,
          t + 0.1,
          n + s * 0.12,
          r.x * c + o,
          (3 + Math.random() * 8.5) * (0.5 + i * 0.5),
          r.z * c + s,
          0.7 + Math.random() * 0.75,
          (0.8 + Math.random() * 1.5) * (0.55 + i * 0.45),
          1,
          0.95,
          a.soil,
        );
  }
  for (let o = 0; o < 17 * i; o++) {
    let [o, s] = l(1.5, 6),
      c = Math.random() < 0.65 ? 0.6 + Math.random() * 0.5 : 0.05 + Math.random() * 0.4;
    f5.add(
      e + o * 0.2,
      t + 0.4,
      n + s * 0.2,
      r.x * c + o,
      0.8 + Math.random() * 4 * i,
      r.z * c + s,
      1.3 + Math.random() * 1,
      (1.7 + Math.random() * 1.9) * (0.5 + i * 0.5),
      0,
      0.62,
      a.dust,
    );
  }
  for (let o = 0; o < 85 * i * u; o++) {
    let [o, s] = l(1.5, 7.5),
      c = 0.3 + Math.random() * 0.75;
    g5.add(
      e + o * 0.1,
      t + 0.15,
      n + s * 0.1,
      r.x * c + o,
      2.5 + Math.random() * 8 * (0.4 + i * 0.6),
      r.z * c + s,
      (0.035 + Math.random() ** 3 * 0.19) * (a.isPaved ? 0.45 : 1),
      5 + Math.random() * 9,
      a.soil,
    );
  }
  for (let o = 0; o < 80 * i * a.green; o++) {
    let [i, o] = l(1.5, 6),
      s = 0.5 + Math.random() * 0.6;
    _5.add(
      e + i * 0.1,
      t + 0.2,
      n + o * 0.1,
      r.x * s + i,
      3 + Math.random() * 7,
      r.z * s + o,
      0.16 + Math.random() * 0.28,
      2 + Math.random() * 3,
      Ex(a),
    );
  }
}
function h7(e, t, n, r, i, a) {
  let o = 0.35 + Math.random() * 0.5,
    s = 0.55 + i * 0.75;
  (!a.isPaved && Math.random() < 0.62
    ? f5.add(
        e + Z(0.2),
        t + 0.05,
        n + Z(0.2),
        r.x * o + Z(2.2),
        1.4 + Math.random() * 4.2 * (0.35 + i),
        r.z * o + Z(2.2),
        0.4 + Math.random() * 0.5,
        (0.5 + Math.random() * 0.9) * s,
        1,
        0.9,
        Math.random() < a.green * 0.12 ? Ex(a) : a.soil,
      )
    : f5.add(
        e + Z(0.3),
        t + 0.3,
        n + Z(0.3),
        r.x * o * 0.7 + Z(1.2),
        0.5 + Math.random() * 1.4,
        r.z * o * 0.7 + Z(1.2),
        0.9 + Math.random() * 0.8,
        (1.1 + Math.random() * 1.2) * s,
        0,
        0.42,
        a.dust,
      ),
    a.isPaved ||
      (Math.random() < 0.55 * i &&
        g5.add(
          e,
          t + 0.1,
          n,
          r.x * o + Z(2.5),
          1.5 + Math.random() * 5 * i,
          r.z * o + Z(2.5),
          0.03 + Math.random() ** 3 * 0.1,
          1.4 + Math.random() * 2,
          a.soil,
        ),
      Math.random() < 0.4 * i * a.green &&
        _5.add(
          e,
          t + 0.15,
          n,
          r.x * o + Z(2.5),
          2 + Math.random() * 4 * i,
          r.z * o + Z(2.5),
          0.13 + Math.random() * 0.2,
          1.4 + Math.random() * 2,
          Ex(a),
        )));
}
function g7(e, t, n, r, i) {
  for (let [a, o] of C5[e])
    S5[a].add(
      t + Z(0.4),
      n + 1.7,
      r + Z(0.5),
      i.x * (0.75 + Math.random() * 0.5) + Z(3.5),
      4 + Math.random() * 4.5,
      i.z * (0.75 + Math.random() * 0.5) + Z(3.5),
      1,
      9 + Math.random() * 3,
      o,
      11,
    );
  for (let e = 0; e < 60; e++)
    y5.add(
      t + Z(0.8),
      n + 1.2 + Z(0.3),
      r + Z(0.8),
      i.x * (0.5 + Math.random() * 0.5) + Z(4),
      1.5 + Math.random() * 5,
      i.z * (0.5 + Math.random() * 0.5) + Z(4),
      0.03 + Math.random() * 0.06,
      1.6 + Math.random() * 2,
      [0.45, 0.52, 0.5],
      24,
    );
}
function _7(e, t, n, r, i, a) {
  for (let o = 0; o < 26; o++) {
    let s = o % 4,
      c = Z(1.3),
      l = Z(4.5),
      u = Math.random() * 8,
      d = 0.75 + Math.random() * 0.25,
      f = s === 0 ? [0.45, 0.52, 0.5] : s === 1 ? a : _x;
    y5.add(
      e + i.bx * c,
      t + Z(0.35),
      n + i.bz * c,
      r.x * d + i.nx * l + i.bx * u,
      0.8 + Math.random() * 4.2,
      r.z * d + i.nz * l + i.bz * u,
      s > 1 ? 0.03 + Math.random() * 0.07 : 0.02 + Math.random() * 0.04,
      1.2 + Math.random() * 1.6,
      f,
      24,
    );
  }
}
function v7(e, t, n, r) {
  let { x: i, z: a } = t.velocity,
    o = t.position.y,
    s = (e, t, r) => [i * e + n.nx * t + n.bx * r, a * e + n.nz * t + n.bz * r],
    [c, l] = s(0.86, Z(1.5), 1 + Math.random() * 2);
  if ((s7.add(n.x, o + 1.25, n.z, c, 6 + Math.random() * 2, l, 1, 7, r, 13), e)) {
    let n = C5[e],
      [r, i] = n[Math.floor(Math.random() * n.length)] ?? n[0],
      [a, c] = s(0.88, -1 - Math.random() * 2, 1 + Math.random() * 3);
    S5[r].add(t.position.x, o + 1.9, t.position.z, a, 4.5 + Math.random() * 2.5, c, 1, 8, i, 10);
  }
  for (let e = 0; e < 54; e++) {
    let e = Z(1.1),
      [t, r] = s(0.8 + Math.random() * 0.2, Z(4.5), Z(5));
    y5.add(
      n.x + n.bx * e,
      o + 1.25 + Z(0.2),
      n.z + n.bz * e,
      t,
      1.5 + Math.random() ** 1.5 * 7,
      r,
      0.035 + Math.random() * 0.065,
      1 + Math.random() * 1.2,
      y7,
      26,
    );
  }
}
var y7 = [1.5, 1.8, 1.75];
function b7(e, t) {
  let n = Sx(e.x, e.z);
  for (let r = 0; r < 64; r++) {
    let i = Z(2.4),
      a = r % 3 != 0,
      o = (r % 2 ? 1 : -1) * (a ? 1.9 + Math.random() * 0.4 : 0.2),
      s = e.x + e.bx * i + e.nx * o,
      c = e.z + e.bz * i + e.nz * o,
      l = 0.7 + Math.random() * 0.28,
      u = Math.sign(o) * (0.6 + Math.random() * 3),
      d = t.x * l + e.nx * u + e.bx * i * 1.4,
      f = t.z * l + e.nz * u + e.bz * i * 1.4,
      p = a ? 4.5 + Math.random() * 5.5 : 2 + Math.random() * 3,
      m = ga(s, c) + 0.12;
    (r % 6 == 0 &&
      !n.isPaved &&
      f5.add(s, m, c, d, p, f, 0.3 + Math.random() * 0.2, 0.4 + Math.random() * 0.5, 1, 0.9, n.soil, 0.01),
      r % 3 == 0 && _5.add(s, m, c, d, p, f, 0.15 + Math.random() * 0.25, 1.4 + Math.random(), Ex(n)),
      g5.add(
        s,
        m,
        c,
        d,
        p * 1.1,
        f,
        (0.03 + Math.random() ** 3 * 0.14) * (n.isPaved ? 0.4 : 1),
        2 + Math.random() * 3,
        n.soil,
      ));
  }
}
function x7(e, t, n, r) {
  let i = Math.cos(r.yaw),
    a = Math.sin(r.yaw);
  for (let o = 0; o < 34; o++) {
    let s = o < 16,
      c = 0.72 + Math.random() * 0.2;
    if (s) {
      let r = Z(e.long * 1.15),
        i = o % 2 == 0,
        a = Z(2.6);
      f5.add(
        e.x + e.bx * r,
        t + (i ? 0.95 : 0.4),
        e.z + e.bz * r,
        n.x * c + e.nx * a + e.bx * (1 + r * 2),
        i ? 1.8 + Math.random() * 3.4 : 0.2 + Math.random(),
        n.z * c + e.nz * a + e.bz * (1 + r * 2),
        0.5 + Math.random() * 0.6,
        0.45 + Math.random() * 0.6,
        0,
        0.62,
        S7,
        0.035 + Math.random() * 0.03,
      );
      continue;
    }
    let l = Z(0.95),
      u = Z(2),
      d = 0.45 + Math.random() * (Math.abs(u) > 1 ? 0.5 : 1.1);
    f5.add(
      r.position.x + i * l + a * u,
      t + d,
      r.position.z - a * l + i * u,
      n.x * c + Z(1.1),
      0.5 + Math.random() * 1.1,
      n.z * c + Z(1.1),
      0.45 + Math.random() * 0.6,
      0.45 + Math.random() * 0.55,
      0,
      0.42,
      S7,
      0.04,
    );
  }
  for (let e = 0; e < 22; e++) {
    let o = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.2),
      s = e % 3 ? (e % 2 ? -1.36 : 1.32) + Z(0.45) : Z(0.8);
    g5.add(
      r.position.x + i * o + a * s,
      t + 0.35 + Math.random() * 0.35,
      r.position.z - a * o + i * s,
      n.x * (0.8 + Math.random() * 0.2) + Z(2),
      Z(1.4),
      n.z * (0.8 + Math.random() * 0.2) + Z(2),
      0.025 + Math.random() ** 3 * 0.09,
      2.5 + Math.random() * 3,
      _x,
    );
  }
}
var S7 = [0.2, 0.15, 0.1];
function C7(e, t, n) {
  let r = Sx(e.position.x, e.position.z),
    i = Math.cos(e.yaw),
    a = Math.sin(e.yaw),
    o = Math.sign(t.nx * i - t.nz * a) || 1,
    { x: s, z: c } = e.velocity;
  for (let l of [-1.36, 1.32]) {
    let u = e.position.x + i * o * 0.95 + a * l,
      d = e.position.z - a * o * 0.95 + i * l,
      f = ga(u, d),
      p = (e, n) => {
        let r = e + Math.random() * n,
          i = Z(0.55) * r,
          a = 0.55 + Math.random() * 0.45;
        return [s * a + t.nx * r + t.bx * i, c * a + t.nz * r + t.bz * i];
      };
    for (let e = 0; e < (r.isPaved ? 0 : 7) * n; e++) {
      let [e, t] = p(1.5, 6.5);
      f5.add(
        u + Z(0.25),
        f + 0.12,
        d + Z(0.25),
        e,
        1.8 + Math.random() * 4.6,
        t,
        0.5 + Math.random() * 0.5,
        0.5 + Math.random() * 0.95,
        1,
        0.95,
        Math.random() < r.green * 0.15 ? Ex(r) : r.soil,
        0.03 + Math.random() * 0.025,
      );
    }
    for (let e = 0; e < (r.isPaved ? 5 : 2) * n; e++) {
      let [e, t] = p(0.8, 3.5);
      f5.add(
        u + Z(0.4),
        f + 0.25,
        d + Z(0.4),
        e,
        0.4 + Math.random() * 1.6,
        t,
        0.7 + Math.random() * 0.7,
        0.8 + Math.random() * 0.9,
        0,
        0.48,
        r.dust,
        0.05,
      );
    }
    for (let e = 0; e < 26 * n; e++) {
      let [e, t] = p(1, 6);
      g5.add(
        u + Z(0.3),
        f + 0.12,
        d + Z(0.3),
        e,
        1.8 + Math.random() * 5,
        t,
        (0.03 + Math.random() ** 3 * 0.15) * (r.isPaved ? 0.35 : 1),
        2.5 + Math.random() * 4,
        r.soil,
      );
    }
    for (let e = 0; e < 26 * n * r.green; e++) {
      let [e, t] = p(1, 5);
      _5.add(
        u + Z(0.3),
        f + 0.2,
        d + Z(0.3),
        e,
        2 + Math.random() * 4.5,
        t,
        0.15 + Math.random() * 0.26,
        1.6 + Math.random() * 2.4,
        Ex(r),
      );
    }
  }
}
function w7(e, t, n, r, i, a, o) {
  let s = (e, t, n) => {
    let o = e + Math.random() * t,
      s = 0.72 + Math.random() * 0.22,
      c = Math.random() ** 1.5 * (2.2 + o * 0.6);
    return [r.x * s + i.x * o + a.x * c + Z(n * 0.6), r.z * s + i.z * o + a.z * c + Z(n * 0.6)];
  };
  if (o.isPaved) {
    for (let r = 0; r < 26; r++) {
      let [r, i] = s(0.5, 4.5, 1.6);
      f5.add(
        e + Z(0.2),
        t + 0.15,
        n + Z(0.2),
        r,
        1.2 + Math.random() * 3.6,
        i,
        0.4 + Math.random() * 0.35,
        0.45 + Math.random() * 0.75,
        1,
        0.62,
        Cx,
      );
    }
    for (let r = 0; r < 8; r++) {
      let [r, i] = s(0, 2.4, 0.9);
      f5.add(
        e + Z(0.25),
        t + 0.3,
        n + Z(0.25),
        r,
        0.5 + Math.random() * 1.1,
        i,
        0.7 + Math.random() * 0.6,
        0.7 + Math.random() * 0.7,
        0,
        0.34,
        i9,
        0.03,
      );
    }
  } else {
    for (let r = 0; r < 34; r++) {
      let [r, i] = s(0.5, 5.5, 1.5);
      f5.add(
        e + Z(0.18),
        t + 0.08,
        n + Z(0.18),
        r,
        1.8 + Math.random() * 5.4,
        i,
        0.5 + Math.random() * 0.5,
        0.5 + Math.random() * 1,
        1,
        0.95,
        Math.random() < o.green * 0.2 ? Ex(o) : o.soil,
      );
    }
    for (let r = 0; r < 7; r++) {
      let [r, i] = s(0.5, 3, 1.2);
      f5.add(
        e + Z(0.3),
        t + 0.35,
        n + Z(0.3),
        r,
        0.7 + Math.random() * 1.8,
        i,
        0.8 + Math.random() * 0.7,
        1 + Math.random() * 0.9,
        0,
        0.42,
        o.dust,
        0.03,
        t,
      );
    }
    for (let r = 0; r < 26; r++) {
      let [r, i] = s(0.5, 5, 1.6);
      (g5.add(
        e,
        t + 0.12,
        n,
        r,
        2 + Math.random() * 5,
        i,
        0.03 + Math.random() ** 3 * 0.12,
        1.6 + Math.random() * 2,
        o.soil,
      ),
        Math.random() < o.green * 0.7 &&
          _5.add(
            e,
            t + 0.15,
            n,
            r,
            2.2 + Math.random() * 4,
            i,
            0.13 + Math.random() * 0.2,
            1.4 + Math.random() * 1.6,
            Ex(o),
          ));
    }
  }
}
function T7(e, t, n, r, i, a) {
  p5.add(
    e + Z(0.08),
    t + Z(0.08),
    n + Z(0.08),
    r.x * 0.7 + i.x * 3 + Z(0.6),
    0.35 + Math.random() * 0.7,
    r.z * 0.7 + i.z * 3 + Z(0.6),
    0.45 + Math.random() * 0.45,
    0.45 + a * 0.6,
    0,
    0.1 + a * 0.16,
    E7,
  );
}
var E7 = [0.055, 0.05, 0.047];
function e9(e, t, n, r, i) {
  p5.add(
    e,
    t + 0.3 + Math.random() * 0.3,
    n,
    r.x,
    0.3 + Math.random() * 1,
    r.z,
    0.5 + Math.random() * 0.4,
    0.85 + Math.random() * 0.6,
    0,
    i.isPaved ? 0.34 : 0.55,
    i.isPaved ? Cx : i.dust,
    5e-4,
    t,
  );
}
var t9 = [0.48, 0.48, 0.5];
function n9(e, t, n, r, i, a) {
  let o = Math.random() < 0.6 ? 0.55 + Math.random() * 0.4 : 0.1 + Math.random() * 0.4;
  if (a.isPaved) {
    if (Math.random() < 0.4) return;
    p5.add(
      e + Z(0.25),
      t + 0.25,
      n + Z(0.25),
      r.x * o + Z(1.6),
      0.5 + Math.random() * 1.1,
      r.z * o + Z(1.6),
      0.9 + Math.random() * 0.9,
      1.1 + Math.random() * 1.1 + i * 0.9,
      0,
      0.28 + i * 0.3,
      t9,
      0.01,
      t,
    );
  } else
    Math.random() < 0.5
      ? p5.add(
          e + Z(0.3),
          t + 0.35,
          n + Z(0.3),
          r.x * o + Z(2),
          0.8 + Math.random() * 1.8,
          r.z * o + Z(2),
          0.9 + Math.random() * 0.9,
          1.4 + Math.random() * 1.2 + i,
          0,
          0.55 + i * 0.4,
          a.dust,
          0.01,
          t,
        )
      : p5.add(
          e + Z(0.2),
          t + 0.15,
          n + Z(0.2),
          r.x * (o + 0.2) + Z(2.4),
          2 + Math.random() * 4.5 * i,
          r.z * (o + 0.2) + Z(2.4),
          0.45 + Math.random() * 0.5,
          0.6 + Math.random() * (0.6 + i),
          0.45,
          1,
          Math.random() < a.green * 0.2 ? Ex(a) : a.soil,
        );
}
function r9(e, t, n, r, i) {
  p5.add(
    e + Z(0.12),
    t + Z(0.12),
    n + Z(0.12),
    r.x * 0.62 + Z(0.6),
    0.7 + Math.random() * 0.9,
    r.z * 0.62 + Z(0.6),
    0.7 + Math.random() * 0.5,
    0.5 + i * 0.55,
    0,
    0.12 + i * 0.17,
    i9,
  );
}
var i9 = [0.36, 0.36, 0.37];
function a9(e, t) {
  let n = Math.cos(e.yaw),
    r = Math.sin(e.yaw),
    i = t % 2 ? 0.7 : -0.7,
    a = t > 1 ? 2.1 : -2.1;
  for (let o = 0; o < 26; o++) {
    let s = 0.74 + Math.random() * 0.28;
    y5.add(
      e.position.x + n * i + r * a + Z(0.15),
      e.position.y + 0.85 + Z(0.12),
      e.position.z - r * i + n * a + Z(0.15),
      e.velocity.x * s + n * i * Math.random() * 4 + Z(1),
      0.8 + Math.random() * 3.4,
      e.velocity.z * s - r * i * Math.random() * 4 + Z(1),
      0.02 + Math.random() * 0.045,
      1.4 + Math.random() * 1.6,
      t > 1 && o % 4 ? [0.5, 0.02, 0.012] : [0.62, 0.7, 0.68],
      26,
    );
  }
}
function o9(e, t, n) {
  let r = Math.cos(e.yaw),
    i = Math.sin(e.yaw),
    { x: a, z: o } = e.velocity,
    s = (n, a) => [e.position.x + r * n * t + i * a, e.position.z - i * n * t + r * a],
    [c, l] = s(1, -0.45),
    u = e.position.y,
    d = () => 0.7 + Math.random() * 0.2;
  E5.add(
    c,
    u + 1.2,
    l,
    a * d() + r * t * 1.5,
    3.4 + Math.random() * 1.6,
    o * d() - i * t * 1.5,
    1,
    6,
    [0.03, 0.03, 0.032],
    16,
  );
  let [f, p] = s(1, -0.1);
  if (
    (T5.add(
      f,
      u + 0.9,
      p,
      a * d() + r * t * 1.2,
      2.6 + Math.random() * 2,
      o * d() - i * t * 1.2,
      1,
      6,
      [0.028, 0.028, 0.03],
      13,
    ),
    n)
  )
    for (let e = 0; e < 80; e++) {
      let [e, n] = s(0.8, -0.1 + Z(0.4)),
        c = (Math.random() < 0.7 ? 1 : -1) * t * Math.random() * 3.4,
        l = 0.72 + Math.random() * 0.25;
      y5.add(
        e,
        u + 1.3 + Z(0.2),
        n,
        a * l + r * c + Z(0.9),
        0.6 + Math.random() * 3.8,
        o * l - i * c + Z(0.9),
        0.016 + Math.random() * 0.03,
        1.2 + Math.random() * 1.4,
        [0.62, 0.74, 0.7],
        26,
      );
    }
}
var s9 = 8,
  c9 = 44,
  l9 = 21,
  u9 = 0.32,
  d9 = 1.62,
  f9 = 352 * l9,
  p9 = new ns(new Float32Array(f9 * 3), 3).setUsage(ex),
  m9 = new ns(new Float32Array(f9 * 3).fill(0.577), 3).setUsage(ex),
  h9 = new ns(new Float32Array(f9 * 4), 4).setUsage(ex);
function g9(e, t) {
  let n = new ec(),
    r = q(au.x, au.z),
    i = L(m3.Mud),
    a = w3(r.div(1.7), i).toVar(),
    o = w3(r.div(3.4), i).toVar(),
    s = a.z.mul(0.55).add(o.z.mul(0.45));
  n.colorNode = e
    .mul(C3(r.div(1.7), i))
    .mul(B(L(0.28), L(0.95), W(0.2, 0.75, s)))
    .mul(w6(r));
  let c = a.xy.mul(0.6).add(o.xy.mul(0.5));
  n.normalNode = Tl.add(cl.mul(wu(c.x, 0, c.y.negate(), 0)).xyz).normalize();
  let l = R(r.sub(q(Y.foot.x, Y.foot.y))).sub(T2.radius),
    u = W(1, 0.2, tl(l))
      .mul(1.05)
      .add(
        W(-7, 0, l)
          .mul(W(0.4, 0, l))
          .mul(0.05),
      )
      .add(W(2.6, 0, tl(l)).mul(0.1));
  return (
    (n.emissiveNode = T2.color.mul(u).mul(T2.strength).mul(s.mul(0.8).add(0.3))),
    (n.opacityNode = W(0.42, 0.46, t.add(s.sub(0.5).mul(1.1)))),
    (n.alphaTest = 0.5),
    vv(n)
  );
}
var _9 = (function () {
    let e = new rs(),
      t = [];
    for (let e = 0; e < s9; e++)
      for (let n = 0; n < 43; n++)
        for (let r = 0; r < 20; r++) {
          let i = (e * c9 + n) * l9 + r;
          t.push(i, i + 1, i + l9, i + 1, i + l9 + 1, i + l9);
        }
    (e.setIndex(t),
      e.setAttribute(`position`, p9),
      e.setAttribute(`normal`, m9),
      e.setAttribute(`tone`, h9));
    let n = K(rl(`tone`, `vec4`)),
      r = new Ts(e, g9(n.rgb, n.a));
    return ((r.frustumCulled = !1), (r.receiveShadow = !0), r);
  })(),
  v9 = [],
  y9 = 0,
  b9 = (e, t) => Math.exp(-((e / t) ** 2)),
  x9 = (e, t) =>
    Math.sin(e * 5.3 + t * 2.1) * Math.cos(t * 6.1 - e * 1.7) * 0.6 + Math.sin(e * 13.1 - t * 9.7) * 0.4,
  S9 = new xc(),
  C9 = new xc();
function w9(e, t, n, r, i, a, o) {
  let s = Sx(t, n),
    c = d9 * (0.72 + a * 0.42 + x9(t, n) * 0.1);
  a + o > 0.1 && g6(t, n, r * 0.5, i * 0.5, c * 1.25);
  let l = (e.index * c9 + e.row) * l9;
  for (let e = 0; e < l9; e++) {
    let u = (e / 20) * 2 - 1,
      d = Math.abs(u),
      f = t - i * u * c,
      p = n + r * u * c,
      m = Math.max(0.1, 1 + x9(f, p) * 0.55 + x9(f * 2.7 + 4, p * 2.7) * 0.6),
      h = a * (b9(d - 0.8, 0.12) * 0.34 + b9(u - 0.2, 0.2) * 0.1),
      g = o * (b9(d - 0.87, 0.09) * 0.15 + b9(d - 0.3, 0.13) * 0.11),
      _ = b9(d - 0.6, s.isPaved ? 0.13 : 0.2),
      v = Math.max(a * 1.5 * (1 - T9(0.78, 1, d)), o * 1.25 * _ + o * 0.35 * (1 - T9(0.75, 1, d))),
      y = s.isPaved ? 0.02 : 0.035 + (h + g) * m - T9(0.93, 1, d) * 0.09;
    p9.setXYZ(l + e, f, vb(f, p) + y, p);
    let b = (s.isPaved ? 0.3 : 0.55 + (h + g) * 1.8) * (1 + x9(p * 1.7, f * 1.3) * 0.2);
    h9.setXYZW(l + e, s.soil[0] * b, s.soil[1] * b, s.soil[2] * b, s.isPaved ? Math.max(o, a) * _ : v);
  }
  for (let t = e.row + 1; t < c9; t++)
    for (let n = 0; n < l9; n++) {
      let r = (e.index * c9 + t) * l9 + n;
      (p9.copyAt(r, p9, l + n), h9.setW(r, 0));
    }
  for (let t = Math.max(0, e.row - 1); t <= e.row; t++) E9(e, t);
  e.row++;
  for (let t of [p9, m9, h9])
    (t.addUpdateRange(e.index * c9 * l9 * t.itemSize, 924 * t.itemSize), (t.needsUpdate = !0));
}
var T9 = (e, t, n) => {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
};
function E9(e, t) {
  let n = e.index * c9 * l9,
    r = (t, r, i) =>
      i.fromBufferAttribute(p9, n + Math.min(e.row, Math.max(0, t)) * l9 + Math.min(20, Math.max(0, r))),
    i = new xc();
  for (let e = 0; e < l9; e++)
    (r(t + 1, e, S9).sub(r(t - 1, e, i)),
      r(t, e + 1, C9).sub(r(t, e - 1, i)),
      S9.lengthSq() < 1e-6 && S9.set(-C9.z, 0, C9.x),
      S9.cross(C9).normalize(),
      S9.y < 0 && S9.negate(),
      m9.setXYZ(n + t * l9 + e, S9.x, S9.y, S9.z));
}
var eS = (e, t) =>
  e.blows.reduce(
    (e, { far: n, hard: r }) =>
      Math.max(e, r * (t < n ? Math.max(0, 1 - ((n - t) / 0.95) ** 2) : Math.exp(-(((t - n) / 2.3) ** 2)))),
    0,
  );
function tS(e, t) {
  let n = v9.find((t) => t.car.entity === e.entity && !t.isDone);
  if (n) {
    n.blows.push({ far: n.far, hard: t * 1.2 });
    return;
  }
  if (t < 0.9) return;
  let r = y9;
  y9 = (y9 + 1) % s9;
  let i = v9.findIndex((e) => e.index === r);
  i >= 0 && v9.splice(i, 1);
  let a = Math.hypot(e.velocity.x, e.velocity.z) || 1,
    o = e.velocity.x / a,
    s = e.velocity.z / a,
    c = {
      car: e,
      index: r,
      row: 0,
      age: 0,
      far: 0,
      x: e.position.x,
      z: e.position.z,
      blows: [{ far: 0, hard: t }],
      isDone: !1,
    };
  v9.push(c);
  for (let e = 4; e >= 0; e--) w9(c, c.x - o * e * u9, c.z - s * e * u9, o, s, eS(c, -e * u9), 0);
}
function nS(e, t) {
  for (let n of v9) {
    if (n.isDone) continue;
    n.age += e;
    let { x: r, z: i } = n.car.position,
      a = Math.hypot(r - n.x, i - n.z);
    if (a > 14 || n.age > 2.4 || n.row >= 42) {
      n.isDone = !0;
      continue;
    }
    let o = (r - n.x) / (a || 1),
      s = (i - n.z) / (a || 1),
      c = Math.max(0, 1 - n.age / 1.9) ** 0.7 * (t(n.car.entity) > 0.05 ? 0.4 : 0.95);
    for (; a >= u9 && n.row < 42;) {
      ((a -= u9), (n.x += o * u9), (n.z += s * u9), (n.far += u9));
      let e = n.row === 41;
      w9(n, n.x, n.z, o, s, e ? 0 : eS(n, n.far), e ? 0 : c);
    }
  }
}
var rS = 560,
  iS = 0.021,
  aS = bu(new xc()).setGroup(lu),
  oS = (function () {
    let e = new sc(1, 1),
      t = new vs();
    ((t.index = e.index),
      t.setAttribute(`position`, e.getAttribute(`position`)),
      t.setAttribute(`uv`, e.getAttribute(`uv`)),
      (t.instanceCount = rS));
    let [n, r, i] = [`birth`, `way`, `look`].map((e) => {
      let n = new _s(new Float32Array(rS * 4), 4).setUsage(ex);
      return (t.setAttribute(e, n), n);
    });
    for (let e = 0; e < rS; e++) n.setW(e, -1e3);
    let a = rl(`birth`, `vec4`),
      o = rl(`way`, `vec4`),
      s = rl(`look`, `vec4`),
      c = ix.sub(a.w),
      l = F(c.div(z(o.w, 0.01)), 0, 1),
      u = (e) => {
        let t = a.xyz
            .add(
              o.xyz.mul(
                L(1)
                  .sub(pl(e.mul(-1.3)))
                  .div(1.3),
              ),
            )
            .add(J(0, e.mul(e).mul(-4.9), 0)),
          n = s.z.sub(t.y).max(0);
        return J(t.x, t.y.add(n.mul(1.32)), t.z);
      },
      d = c.min(iS),
      f = u(c),
      p = u(c.sub(d)).add(aS.mul(d)),
      m = nu.y.add(0.5),
      h = B(p, f, m),
      g = h.sub(ol),
      _ = R(g),
      v = V(
        f
          .sub(p)
          .add(J(0, 5e-4, 0))
          .cross(g),
      ),
      y = z(s.y, _.mul(0.0016)),
      b = new Es({ transparent: !0, depthWrite: !1, side: us, blending: Eo });
    b.fog = !1;
    let x = c.greaterThan(0).and(c.lessThan(o.w));
    b.vertexNode = H(x, sl.mul(cl.mul(wu(h.add(v.mul(nu.x.mul(y))), 1))), wu(0, 0, 2, 1));
    let S = tl(Su().x.sub(0.5)).mul(2),
      C = Su().y,
      w = K(l),
      T = K(s.x),
      E = F(C.mul(1.35).sub(0.25).sub(w.mul(0.75)).add(T.sub(1).mul(0.35)), 0, 1),
      D = W(0.55, 0.05, S).mul(E),
      O = B(B(J(1.5, 0.2, 0.012), J(4.6, 1.25, 0.1), E), J(12, 8.6, 4.4), D),
      k = K(W(1, 0.55, l).mul(W(2, 5, _)));
    ((b.colorNode = O.mul(T)
      .mul(W(1, 0.35, S))
      .mul(W(0, 0.45, C))
      .mul(W(1, 0.96, C))
      .mul(k)),
      (b.opacityNode = L(1)));
    let A = new Ts(t, b);
    ((A.frustumCulled = !1), (A.renderOrder = 32));
    let j = 0,
      ee = 0,
      te = rx(rS, [n, r, i]);
    return {
      mesh: A,
      add(e, t, a, o, s, c, l, u, d, f) {
        (n.setXYZW(j, e, t, a, ix.value - Math.random() * 0.016),
          r.setXYZW(j, o, s, c, l),
          i.setXYZW(j, u, d, f, 0),
          te.note(j),
          (j = (j + 1) % rS),
          (ee = Math.max(ee, ix.value + l)));
      },
      flush() {
        ((A.visible = hx() || ix.value < ee), te.send());
      },
    };
  })(),
  sS = [0, 1].map(() => ({ at: bu(new Sc()).setGroup(lu), along: bu(new Sc()).setGroup(lu), left: 0 })),
  cS = 0,
  lS = Tc(([e]) => {
    let t = J(0).toVar();
    for (let { at: n, along: r } of sS)
      Ec(n.w.greaterThan(0), () => {
        let i = au.sub(n.xyz),
          a = F(i.dot(r.xyz), r.w.negate(), r.w),
          o = r.xyz.mul(a).sub(i),
          s = o.dot(o),
          c = F(
            e
              .dot(o.div(s.add(1e-4).sqrt()))
              .mul(0.75)
              .add(0.25),
            0,
            1,
          );
        t.addAssign(
          J(1, 0.42, 0.11)
            .mul(n.w)
            .mul(c)
            .div(s.mul(2.6).add(0.14))
            .mul(W(6, 1, s)),
        );
      });
    return t;
  });
function uS(e, t, n, r, i, a, o, s) {
  s && (cS = 1 - cS);
  let c = sS[cS];
  c &&
    (c.at.value.set(e, t, n, c.at.value.w), c.along.value.set(r, 0, i, a), (c.left = Math.max(c.left, o)));
}
var dS = new xc();
function fS(e) {
  let t = Y.eye.value;
  (e > 0 &&
    (aS.value.copy(t).sub(dS).divideScalar(e), aS.value.lengthSq() > 14400 && aS.value.set(0, 0, 0)),
    dS.copy(t));
  for (let t of sS)
    ((t.left *= Math.exp(-e * 13)),
      t.left < 0.02 && (t.left = 0),
      (t.at.value.w = t.left * (0.55 + Math.random() * 0.75)));
  oS.flush();
}
var pS = 6e3,
  mS = 0.7,
  hS = new ns(new Float32Array(pS * 12), 3).setUsage(ex),
  gS = new ns(new Float32Array(pS * 16), 4).setUsage(ex),
  _S = new ns(new Float32Array(pS * 4).fill(-1e6), 1).setUsage(ex),
  vS = bu(0),
  yS = (function () {
    let e = new rs(),
      t = [];
    for (let e = 0; e < pS; e++) t.push(e * 4, e * 4 + 1, e * 4 + 2, e * 4 + 1, e * 4 + 3, e * 4 + 2);
    (e.setIndex(t), e.setAttribute(`position`, hS), e.setAttribute(`look`, gS), e.setAttribute(`born`, _S));
    let n = new Es({ transparent: !0, depthWrite: !1, side: 2 }),
      r = K(rl(`look`, `vec4`)),
      i = _u(typeof document > `u` ? new Co() : T8()),
      a = i.sample(q(r.x.mul(0.19), r.y.mul(0.035))),
      o = i.sample(q(r.x.mul(0.12), r.y.mul(0.34))),
      s = r.w,
      c = r.x.abs(),
      l = W(1, 0.62, c).mul(a.g.mul(1.1).add(0.42).min(1)).mul(c.sub(0.5).abs().mul(0.5).add(0.72)),
      u = W(0.55, 0.85, L(1.45).sub(c).add(o.r.sub(0.5).mul(0.95)));
    ((n.colorNode = B(J(0.02, 0.0125, 0.0075), J(0.0035, 0.0035, 0.004), s)),
      (n.opacityNode = B(u.mul(0.8), l.mul(0.86), s)
        .mul(r.z)
        .mul(W(pS, pS * 0.85, vS.sub(K(rl(`born`, `float`)))))),
      (n.fog = !1),
      (n.polygonOffset = !0),
      (n.polygonOffsetFactor = -1),
      (n.polygonOffsetUnits = -4));
    let d = new Ts(e, n);
    return ((d.frustumCulled = !1), (d.renderOrder = 0), d);
  })(),
  bS = new Map(),
  xS = 0,
  SS = NaN,
  CS = rx(pS, [hS, gS, _S], 4),
  wS = (e) => {
    if (e.mode !== na.Ground || e.above > 0.05 || Math.hypot(e.velocity.x, e.velocity.z) < 5) return 0;
    let t = Math.min(1, Math.max(0, (Math.abs(e.slide) - 4) / 7));
    return Math.max(t, e.isDrifting ? 0.45 : 0);
  };
function TS() {
  SS !== P.seed && ((SS = P.seed), _S.array.fill(-1e6), nx(_S), bS.clear());
  for (let e of P.cars) {
    let t = wS(e),
      n = bS.get(e.entity);
    if (!t) {
      n && (n[0] = n[1] = void 0);
      continue;
    }
    n || bS.set(e.entity, (n = [void 0, void 0]));
    let r = Math.cos(e.yaw),
      i = Math.sin(e.yaw);
    for (let a of [0, 1]) {
      let o = a ? T_ : -T_;
      ES(n, a, e.position.x + r * o + i * w_, e.position.z - i * o + r * w_, t, i, r);
    }
  }
  ((yS.visible = vS.value > 0 || hx()), CS.send());
}
function ES(e, t, n, r, i, a, o) {
  let s = e[t],
    c = n - (s?.x ?? n),
    l = r - (s?.z ?? r),
    u = Math.hypot(c, l);
  if (!s || u > 6) {
    e[t] = { x: n, z: r, along: Math.random() * 40, much: 0, ax: n, az: r, bx: n, bz: r };
    return;
  }
  if (u < mS) return;
  let d = c / u,
    f = l / u,
    p = 0.13 + Math.abs(d * o - f * a) * 0.12,
    m = Sx(n, r).isPaved,
    h = m ? p : p + 0.09,
    g = {
      x: n,
      z: r,
      along: s.along + u,
      much: i,
      ax: n - f * h,
      az: r + d * h,
      bx: n + f * h,
      bz: r - d * h,
    };
  (s.much === 0 && Object.assign(s, { ax: s.x - f * h, az: s.z + d * h, bx: s.x + f * h, bz: s.z - d * h }),
    m || g6(s.x, s.z, c, l, h + 0.12));
  let _ = xS * 4,
    v = (e, t, n, r, i, a) => {
      (hS.setXYZ(_ + e, t, vb(t, n) + 0.022, n),
        gS.setXYZW(_ + e, r, i, a, +!!m),
        _S.setX(_ + e, vS.value));
    };
  (v(0, s.ax, s.az, -1, s.along, s.much),
    v(1, s.bx, s.bz, 1, s.along, s.much),
    v(2, g.ax, g.az, -1, g.along, g.much),
    v(3, g.bx, g.bz, 1, g.along, g.much),
    CS.note(xS),
    (xS = (xS + 1) % pS),
    vS.value++,
    (e[t] = g));
}
var eC = ({ depthTexture: e, shadowCoord: t, shadow: n }) => {
    let r = su(`mapSize`, `vec2`, n).setGroup(lu),
      i = t.xy.mul(r).toVar(),
      a = ml(i.add(0.5)).toVar(),
      o = i.add(0.5).sub(a).toVar(),
      s = a.sub(0.5).toVar(),
      c = [o.mul(-3).add(4), q(7), o.mul(3).add(1)].map((e) => e.toVar()),
      l = [o.mul(-2).add(3).div(c[0]).sub(2), o.add(3).div(7), o.div(c[2]).add(2)].map((e) => e.toVar()),
      u;
    for (let n = 0; n < 3; n++)
      for (let i = 0; i < 3; i++) {
        let a = s.add(q(l[n].x, l[i].y)).div(r),
          o = _u(e, a).compare(t.z).mul(c[n].x).mul(c[i].y);
        u = u ? u.add(o) : o;
      }
    return u.div(144);
  },
  tC = [1, 2, 3, 4, 3, 2, 1],
  nC = 1.2,
  rC = ({ depthTexture: e, shadowCoord: t, shadow: n }) => {
    let r = q(nC)
        .div(su(`mapSize`, `vec2`, n).setGroup(lu))
        .toVar(),
      i;
    return (
      tC.forEach((n, a) =>
        tC.forEach((o, s) => {
          let c = _u(e, t.xy.add(r.mul(q(a - 3, s - 3))))
            .compare(t.z)
            .mul(n * o);
          i = i ? i.add(c) : c;
        }),
      ),
      i.div(256)
    );
  },
  iC = [0.85, -0.64],
  aC = { trim: 0.35, pane: 0.6, next: 0.88 },
  oC = (function (e) {
    return (
      (e[(e.Body = 0)] = `Body`),
      (e[(e.Tint = 3)] = `Tint`),
      (e[(e.Lamps = 4)] = `Lamps`),
      (e[(e.Hurt = 5)] = `Hurt`),
      (e[(e.Worn = 6)] = `Worn`),
      (e[(e.Loose = 7)] = `Loose`),
      (e[(e.Mast = 8)] = `Mast`),
      (e[(e.Wheels = 9)] = `Wheels`),
      (e[(e.Tires = 21)] = `Tires`),
      (e[(e.Broken = 22)] = `Broken`),
      (e[(e.Driver = 23)] = `Driver`),
      (e[(e.Corner = 24)] = `Corner`),
      (e[(e.Rubbed = 25)] = `Rubbed`),
      (e[(e.Boost = 26)] = `Boost`),
      e
    );
  })({}),
  sC = 27,
  cC = 0.45,
  lC = 0.52,
  uC = Array.from({ length: 324 }, () => new Sc()),
  dC = xu(uC, `vec4`).setGroup(lu),
  fC = (e, t) => uC[e * sC + t],
  pC = rl(`slot`, `float`),
  mC = K(pC),
  hC = (e) => dC.element(bl(pC.add(0.5)).mul(sC).add(e)),
  gC = (e) => dC.element(bl(mC.add(0.5)).mul(sC).add(e)),
  _C = (e, t, n, r) => {
    let i = wu(n, r);
    return J(e(t).dot(i), e(L(t).toInt().add(1)).dot(i), e(L(t).toInt().add(2)).dot(i));
  },
  vC = (e, t, n, r, i) => {
    let a = Math.cos(i),
      o = Math.sin(i),
      s = e.mul(a).add(t.mul(o)).div(n).abs(),
      c = t.mul(a).sub(e.mul(o)).div(r).abs(),
      l = L(1)
        .sub(s.max(c).max(s.add(c).mul(0.72)))
        .max(0);
    return l.mul(l).div(l.add(0.14)).mul(1.14);
  },
  yC = (e, t, n) =>
    e
      .mul(2.1)
      .add(t.mul(1.3))
      .add(U(e.mul(3.7).add(n.mul(9))).mul(0.42))
      .add(n.mul(3))
      .fract()
      .sub(0.5)
      .abs()
      .mul(2),
  bC = (e, t, n) => {
    let r = e.sub(n.sub(0.5).mul(1.1)),
      i = t.sub(0.84),
      a = vC(r, i, 1.05, 0.33, 0.1),
      o = yC(r, i, n);
    return a
      .mul(1.12)
      .sub(o.mul(a.min(0.4)).mul(0.62))
      .add(vC(r.add(H(n.greaterThan(0.5), L(0.95), L(-0.95))), i.sub(0.08), 0.34, 0.24, -0.5).mul(0.55))
      .clamp(0, 1.15);
  },
  xC = (e) => U(e.mul(12.9).add(4.1)).mul(437.5).fract().abs(),
  SC = (e) => {
    let t = xC(L(bl(mC.add(0.5)))),
      n = 0.028,
      r = bC(e.z, e.y, t);
    return J(0, bC(e.z, e.y.add(n), t).sub(r), bC(e.z.add(n), e.y, t).sub(r)).mul(0.36 / n);
  },
  CC = (e) => {
    let t = xC(L(bl(mC.add(0.5)))),
      n = e.z.sub(t.sub(0.5).mul(1.1));
    return W(0.72, 0.98, yC(n, e.y.sub(0.84), t).sub(0.5).abs().mul(2));
  },
  wC = (e, t, n) => {
    let r = e.mul(H(n.greaterThan(0.5), L(1), L(-1)));
    return W(-0.7, 0.95, r)
      .mul(0.5)
      .add(vC(r.sub(0.42), t.sub(0.8), 0.62, 0.62, 0.3).mul(0.6));
  },
  TC = (e, t) => {
    let n = t.x.lessThan(0),
      r = e(24),
      i = e(5);
    return { corner: H(t.z.lessThan(0), n.select(r.x, r.y), n.select(r.z, r.w)), side: n.select(i.z, i.w) };
  },
  EC = (e) =>
    W(0.12, 0.74, e.x.abs())
      .mul(W(1, 1.95, e.z.abs()))
      .mul(W(1.17, 0.99, e.y)),
  ew = (e) => TC(gC, e).corner.mul(EC(e)),
  tw = (e, t) => {
    let { corner: n, side: r } = TC(hC, e),
      i = H(e.x.lessThan(0), L(-1), L(1)),
      a = H(e.z.lessThan(0), L(-1), L(1)),
      o = e.y
        .mul(1.9)
        .add(e.z.abs().mul(1.5))
        .sub(e.x.abs().mul(1.7))
        .add(t.mul(5))
        .fract()
        .sub(0.5)
        .abs()
        .mul(2),
      s = n.mul(EC(e)).mul(o.mul(0.5).add(0.68)),
      c = W(0.5, 0.76, r)
        .mul(e.x.abs().div(0.7).min(1))
        .mul(e.z.add(1.1).div(0.8).clamp(0, 1))
        .mul(e.y.sub(0.98).div(0.5).clamp(0, 1.15)),
      l = W(0.3, 0.6, n)
        .mul(e.z.add(0.86).div(0.42).abs().oneMinus().max(0))
        .mul(W(0.42, 0.62, e.y))
        .mul(W(1.1, 0.92, e.y))
        .mul(W(0.55, 0.75, e.x.abs()));
    return {
      move: J(
        i.mul(l.mul(-0.24).add(s.mul(0.36)).add(c.mul(0.17))).negate(),
        s.mul(o.sub(0.6)).mul(0.13).sub(c.mul(0.15)),
        a.mul(s).mul(-0.34),
      ),
      much: s.add(l.mul(0.6)).add(c.mul(0.15)),
    };
  };
function nw(e, t, n = !1) {
  let r = nu,
    i = rl(`make`, `vec4`).z.mul(255),
    a = hC(5),
    o = hC(7),
    s = hC(6),
    c = (e) => i.sub(e).abs().lessThan(0.5),
    l = hC(22),
    u = J(
      r.x.add(o.z).add(r.z.mul(o.w)),
      r.y.add(o.z.abs().mul(0.12)).sub(r.x.mul(o.z).mul(0.55)),
      r.z.sub(r.x.mul(o.w)),
    ),
    d = H(c(10), H(l.z.greaterThan(0.5), J(0, 0.75, 0.2), u), r),
    f = wl,
    p = c(12);
  d = H(p.and(r.x.lessThan(0).select(a.z, a.w).greaterThan(aC.trim)), J(0, 0.75, 0.2), d);
  let m = ll(s.z),
    h = U(s.z),
    g = (e) => J(e.x.mul(m).add(e.z.mul(h)), e.y, e.z.mul(m).sub(e.x.mul(h))),
    _ = hC(23),
    v = (e) => J(e.x, e.y.add(e.z.mul(_.w)), e.z.sub(e.y.mul(_.w))),
    y = c(3);
  ((d = H(y, g(v(d.sub(e))).add(e), d)), (f = H(y, g(v(f)), f)));
  let b = J(0, 0.435, 0.9),
    x = e.add(J(-0.01, -0.26, -0.49)),
    S = (e, t) =>
      e
        .mul(ll(t))
        .add(b.cross(e).mul(U(t)))
        .add(b.mul(b.dot(e)).mul(L(1).sub(ll(t)))),
    C = c(11),
    w = d.sub(e),
    T = W(-0.46, -0.36, w.y),
    E = H(c(13), L(1), H(C, W(-0.22, -0.42, w.z).mul(T), L(0)));
  ((d = d.add(
    S(d.sub(x), _.z.mul(E))
      .add(x)
      .sub(d)
      .mul(H(E.greaterThan(0.001), L(1), L(0))),
  )),
    (f = H(E.greaterThan(0.5), S(f, _.z), f)));
  let D = H(y, L(1), H(C, W(-0.42, -0.04, w.y).mul(W(-0.42, -0.1, w.z)), L(0))),
    O = w.y.add(0.42);
  d = d.add(J(_.x.mul(O), _.x.mul(_.x).add(_.y.mul(_.y)).mul(O).mul(-0.5), _.y.mul(O).negate()).mul(D));
  let k = hC(8),
    A = W(0, 0.4, k.x)
      .mul(1.95)
      .mul(H(d.x.greaterThan(0), L(1), L(-1))),
    j = (e) => J(e.x.mul(ll(A)).add(e.y.mul(U(A))), e.y.mul(ll(A)).sub(e.x.mul(U(A))), e.z),
    ee = c(8),
    te = t.add(J(H(d.x.greaterThan(0), L(E_.half), L(-E_.half)), E_.floor, 0));
  ((d = H(ee, j(d.sub(te)).add(te), d)), (f = H(ee, j(f), f)));
  let ne = W(0.2, 1, k.x),
    M = i.greaterThan(3.5).and(i.lessThan(7.5)),
    re = d.y.sub(t.y).lessThan(0.05),
    N = H(
      c(4),
      H(re, L(0), L(E_.lift[0])),
      H(c(5), H(re, L(E_.lift[0]), L(E_.lift[1])), H(c(7), L(E_.lift[1]), L(E_.lift[2]))),
    ).mul(ne),
    ie = (e, t) => J(e.x.mul(ll(t)).add(e.z.mul(U(t))), e.y, e.z.mul(ll(t)).sub(e.x.mul(U(t)))),
    ae = (e) =>
      ie(J(e.x, e.y.mul(ll(k.w)).sub(e.z.mul(U(k.w))), e.y.mul(U(k.w)).add(e.z.mul(ll(k.w)))), k.z),
    oe = L(1)
      .sub(W(0.55, 1, k.x))
      .mul(1.4),
    se = (e, t) => {
      let n = q(e.x, e.z).length().max(1e-4),
        r = n.sub(t),
        i = n.greaterThan(0.056).or(t === 0),
        a = r
          .mul(ll(oe))
          .add(e.y.mul(U(oe)))
          .add(t);
      return ie(H(i, J(e.x.div(n).mul(a), e.y.mul(ll(oe)).sub(r.mul(U(oe))), e.z.div(n).mul(a)), e), k.y);
    },
    ce = d.sub(t),
    le = J(0, E_.pivot, 0),
    ue = J(0, E_.cups, 0),
    de = H(c(7), ae(ce.sub(le)).add(le), H(c(6), se(ce.sub(ue), 0.02).add(ue), ce)),
    fe = B(0.52, 1, W(0.05, 0.4, k.x));
  ((d = H(
    M,
    de
      .mul(fe)
      .add(J(0, N, 0))
      .add(t),
    d,
  )),
    (f = H(c(7), ae(f), H(c(6), ie(f, k.y), f))));
  let pe = H(c(1), o.x, H(c(2), o.y, L(0))),
    me = J(H(pe.greaterThan(0), L(-0.55), L(0.55)), 0.6, 0),
    he = (e) => J(e.x.mul(ll(pe)).add(e.y.mul(U(pe))), e.y.mul(ll(pe)).sub(e.x.mul(U(pe))), e.z);
  ((d = he(d.sub(me)).add(me)), (f = he(f)));
  let ge = xC(pC),
    _e = W(1.55, 1, d.y),
    ve = W(-1.15, -2.2, d.z).mul(a.x).mul(_e),
    ye = W(1.1, 2.2, d.z).mul(a.y).mul(_e),
    be = W(2.1, 1.5, d.z.abs()).mul(W(1.24, 0.99, d.y)),
    xe = W(-0.5, -0.72, d.x).mul(a.z.sqrt()).mul(be),
    Se = W(0.5, 0.72, d.x).mul(a.w.sqrt()).mul(be),
    Ce = bC(d.z, d.y, ge),
    we = wC(d.x, d.y, ge),
    Te = J(
      xe.sub(Se).mul(Ce).mul(0.25),
      ve.add(ye).mul(we).mul(-0.035),
      ve.mul(0.3).sub(ye.mul(0.22)).mul(we),
    ),
    Ee = ve
      .add(ye)
      .mul(we.min(1))
      .add(xe.add(Se).mul(Ce.min(1))),
    et = 0.02,
    tt = (e, t, n) => e.sub(t).mul(n / et),
    nt = xe.add(Se),
    rt = ve.add(ye),
    it = J(
      tt(wC(d.x.add(et), d.y, ge), we, 0.26)
        .mul(rt)
        .mul(f.z.abs()),
      (n
        ? L(0)
        : tt(bC(d.z, d.y.add(et), ge), Ce, 0.34)
            .mul(nt)
            .mul(f.x.abs())
      ).add(
        tt(wC(d.x, d.y.add(et), ge), we, 0.26)
          .mul(rt)
          .mul(f.z.abs()),
      ),
      n
        ? L(0)
        : tt(bC(d.z.add(et), d.y, ge), Ce, 0.34)
            .mul(nt)
            .mul(f.x.abs()),
    ),
    at = tw(d, ge),
    ot = 0.035,
    st = (e, t, n) =>
      tw(d.add(J(e, t, n)), ge)
        .move.sub(at.move)
        .dot(f)
        .div(ot),
    ct = J(st(ot, 0, 0), st(0, ot, 0), st(0, 0, ot)),
    lt = c(9).or(p).and(l.x.mul(r.x).greaterThan(0)),
    ut = H(lt, l.x, L(0)),
    dt = (e) =>
      J(
        e.x.mul(ll(ut)).add(e.z.mul(U(ut))),
        e.y.sub(e.z.mul(ut.abs()).mul(0.07)),
        e.z.mul(ll(ut)).sub(e.x.mul(U(ut))),
      ),
    ft = J(H(r.x.greaterThan(0), L(iC[0]), L(-iC[0])), 0, iC[1]);
  return {
    place: dt(d.add(Te).add(at.move).sub(ft)).add(ft),
    normal: V(dt(f.add(it).sub(ct))),
    bend: K(Ee.add(at.much)),
    dent: K(nt.mul(f.x.abs())),
  };
}
var rw = [
    [-0.5, 0.42, 2.17],
    [0.5, 0.42, 2.17],
  ],
  { x: iw, y: aw, z: ow } = { x: rw[1][0], y: rw[1][1], z: rw[1][2] },
  sw = new Map(),
  cw = { power: 0, kick: 0, isPressed: !1, isCough: !1, off: 9, isDry: !1, beat: 0, feed: 1 },
  lw = (e) => sw.get(e) ?? cw;
function uw(e, t) {
  let n = sw.get(e.entity);
  n || sw.set(e.entity, (n = { ...cw }));
  let r = e.isBoosting && e.mode !== na.Lifted;
  ((n.isPressed = r && n.off > 0.45),
    (n.isCough = !1),
    n.isPressed && (n.kick = 1),
    r && (n.isDry = e.boost < 0.2),
    (n.off = r ? 0 : n.off + t));
  let i = n.isDry ? (r ? 1 - e.boost / 0.2 : 1) : 0;
  if (((n.beat -= t), n.beat <= 0)) {
    n.beat = 0.035 + Math.random() * 0.075;
    let e = n.feed;
    ((n.feed = Math.random() < i * 0.72 ? 0.06 : 1),
      (n.isCough = i > 0.25 && e < 0.5 && n.feed === 1 && n.off < 0.5),
      n.isCough && (n.kick = Math.max(n.kick, 0.4)));
  }
  let a = r || (n.isDry && n.off < 0.5) ? n.feed * (0.88 + Math.random() * 0.24) * (r ? 1 : 0.7) : 0;
  return (
    (n.power += (a - n.power) * Math.min(1, t * (a > n.power ? 38 : 17))),
    n.power < 0.012 && (n.power = 0),
    (n.kick = n.kick < 0.015 ? 0 : n.kick * Math.exp(-t * 6.5)),
    n
  );
}
var dw = Tc(([e, t]) => {
    let n = gC(oC.Boost),
      r = n.x.add(n.y.mul(1.7)),
      i = J(L(iw).sub(e.x.abs()), L(aw).sub(e.y), L(ow + 0.3).sub(e.z)),
      a = I(i, i),
      o = F(
        I(J(t.x.mul(e.x.sign()), t.y, t.z), i.div(a.add(0.001).sqrt()))
          .mul(0.8)
          .add(0.2),
        0,
        1,
      );
    return J(0.68, 0.3, 0.09)
      .mul(r)
      .mul(o)
      .div(a.mul(3.4).add(0.16))
      .mul(W(4, 0.5, a));
  }),
  fw = (e, t) => {
    let n = new vs();
    n.index = e.index;
    for (let t of [`position`, `uv`]) n.setAttribute(t, e.getAttribute(t));
    let r = new _s(new Float32Array(12 * t), 1).setUsage(ex);
    return (n.setAttribute(`slot`, r), (n.instanceCount = 0), { made: n, slots: r });
  },
  pw = () => {
    let e = new Es({ transparent: !0, depthWrite: !1, blending: Eo });
    return ((e.fog = !1), (e.opacityNode = L(1)), e);
  },
  mw = (e) => sl.mul(cl.mul(wu(e, 1))),
  hw = (e) =>
    hC(oC.Body)
      .xyz.mul(e.x)
      .add(hC(oC.Body + 1).xyz.mul(e.y))
      .add(hC(oC.Body + 2).xyz.mul(e.z)),
  gw = (e, t = 1) => _C(hC, L(oC.Body).toInt(), e, t),
  _w = 0.42;
function vw() {
  let { made: e, slots: t } = fw(new ts(1, 1, 1), 2),
    n = new _s(
      new Float32Array(24).map((e, t) => (t % 2 ? 1 : -1)),
      1,
    );
  e.setAttribute(`side`, n);
  let r = pw(),
    i = hC(oC.Boost),
    a = rl(`side`, `float`),
    o = J(a.mul(iw), aw, ow),
    s = J(hC(oC.Body).w, hC(oC.Body + 1).w, hC(oC.Body + 2).w),
    c = hw(ol.sub(s)).sub(o),
    l = R(c),
    u = F(l.sub(11).div(30), 0, 1).mul(1.6).add(1),
    d = i.x.mul(0.95).add(i.y.mul(0.95)).add(0.02).mul(u),
    f = J(nu.xy.mul(_w * 2).mul(u), nu.z.add(0.5).mul(d).sub(0.02));
  r.vertexNode = mw(gw(o.add(f)));
  let p = K(f),
    m = K(c),
    h = K(wu(d, u, a, pC)),
    g = gC(oC.Boost);
  return (
    (r.colorNode = Tc(() => {
      let e = V(p.sub(m)).toVar(),
        t = J(1).div(e),
        n = J(h.y.mul(-0.42), h.y.mul(-0.42), -0.02),
        r = J(h.y.mul(_w), h.y.mul(_w), h.x),
        i = n.sub(p).mul(t),
        a = r.sub(p).mul(t),
        o = z(i, a),
        s = z(Cl(o.x, Cl(o.y, o.z)), 0)
          .div(14)
          .toVar(),
        c = hl(L(52.9829189).mul(hl(I(du.xy, q(0.06711056, 0.00583715))))),
        l = p.add(e.mul(s.mul(c))).toVar(),
        u = J(0).toVar(),
        d = ix.add(h.w.mul(3.7)).add(h.z.mul(0.61)).toVar();
      return (
        el(14, () => {
          let t = l.z.div(h.x).toVar(),
            n = vu(
              y0(),
              J(l.x.mul(0.9).add(d.mul(0.3)), l.y.mul(0.9), l.z.mul(0.42).sub(d.mul(3.1))),
              0,
            ).toVar(),
            r = l.xy
              .div(h.y)
              .add(q(n.r.sub(0.5), n.g.sub(0.5)).mul(t.mul(0.52)))
              .sub(q(g.z.mul(t).mul(t), t.mul(t).mul(0.1))),
            i = B(L(0.04), L(0.15), W(0, 0.5, t))
              .mul(g.y.mul(0.75).add(1))
              .mul(t.mul(-0.35).add(1)),
            a = R(r).div(i).toVar(),
            o = t.add(n.g.sub(0.5).mul(2.1)).add(n.r.sub(0.5).mul(1.1)),
            c = W(1, 0.15, a).mul(W(0.98, 0.3, o)),
            f = W(0.62, 0.05, a)
              .mul(W(0.62, 0.08, t))
              .toVar(),
            p = ll(l.z.div(h.y).mul(38)).mul(0.5).add(0.5),
            m = W(1.15, 0.2, a).mul(pl(t.mul(-9))),
            _ = B(J(4.6, 0.85, 0.07), J(8, 2.7, 0.45), W(0.75, 0.1, a).mul(W(0.9, 0.2, t)));
          (u.addAssign(
            _.mul(c)
              .add(J(20, 12, 5.5).mul(f).mul(p.mul(0.6).add(0.55)))
              .add(J(3, 5.5, 13).mul(m))
              .mul(s),
          ),
            l.addAssign(e.mul(s)));
        }),
        u
          .mul(Cl(g.x.add(g.y.mul(1.4)), 1.7))
          .mul(2.1)
          .div(h.y)
      );
    })()),
    bw(e, t, r, 31, 2)
  );
}
function yw() {
  let { made: e, slots: t } = fw(new sc(1, 1), 1),
    n = pw(),
    r = hC(oC.Boost),
    i = r.x.mul(0.75).add(r.y.mul(1.5)),
    a = gw(J(0, aw - 0.05, ow + 0.35)),
    o = ol.sub(a),
    s = cl,
    c = J(s.element(0).x, s.element(1).x, s.element(2).x),
    l = J(s.element(0).y, s.element(1).y, s.element(2).y),
    u = r.y
      .mul(1.3)
      .add(3.4)
      .add(F(R(o).sub(12).div(30), 0, 1).mul(2.2)),
    d = mw(
      a.add(c.mul(nu.x.mul(u))).add(
        l.mul(
          nu.y
            .mul(u)
            .mul(0.56)
            .add(z(u.mul(0.28).sub(0.62), 0).mul(W(8, 16, R(o)))),
        ),
      ),
    ).toVar(),
    f = mw(a.add(V(o).mul(R(o).mul(0.17).add(2))));
  n.vertexNode = wu(d.xy, f.z.div(f.w).mul(d.w), d.w);
  let p = Su().sub(0.5).mul(2),
    m = R(p),
    h = K(W(-0.2, 0.5, I(V(o), gw(J(0, 0, 1), 0))));
  return (
    (n.colorNode = J(0.34, 0.125, 0.032)
      .mul(pl(m.mul(m).mul(-4.5)).sub(0.011).max(0))
      .mul(K(i))
      .mul(h)),
    bw(e, t, n, 30, 1)
  );
}
function bw(e, t, n, r, i) {
  let a = new Ts(e, n);
  ((a.frustumCulled = !1), (a.renderOrder = r));
  let o = 0;
  return {
    mesh: a,
    begin() {
      o = 0;
    },
    put(e) {
      for (let n = 0; n < i; n++) (t.array[o] !== e && ((t.array[o] = e), (t.needsUpdate = !0)), o++);
    },
    flush() {
      ((e.instanceCount = hx() ? Math.max(o, 1) : o), (a.visible = e.instanceCount > 0));
    },
  };
}
function xw() {
  let e = new ps(),
    t = [yw(), vw()];
  return (
    e.add(...t.map(({ mesh: e }) => e)),
    {
      group: e,
      begin: () => t.forEach((e) => e.begin()),
      put: (e) => t.forEach((t) => t.put(e)),
      flush: () => t.forEach((e) => e.flush()),
    }
  );
}
function Sw(e, t, n, r, i, a = 0, o = 1, s) {
  let c = (n) => {
      let r = new vs();
      for (let [e, n] of Object.entries(t.attributes)) r.setAttribute(e, n);
      r.setIndex(t.index);
      let s = new _s(new Float32Array(12 * o), 1);
      (s.setUsage(ex), r.setAttribute(`slot`, s));
      let c = new Ts(r, n);
      ((c.frustumCulled = !1),
        (c.castShadow = i),
        (c.receiveShadow = !0),
        (c.renderOrder = a),
        (c.visible = !1),
        e.add(c));
      let l = { shape: r, slots: s, mesh: c, count: 0, casting: 0, isStale: !1 };
      return (
        (c.onBeforeShadow = () => {
          r.instanceCount = l.casting;
        }),
        (c.onAfterShadow = () => {
          r.instanceCount = l.count;
        }),
        l
      );
    },
    l = s?.[1] ?? n.clone();
  if (!s)
    for (let e of [
      `positionNode`,
      `colorNode`,
      `normalNode`,
      `emissiveNode`,
      `roughnessNode`,
      `aoNode`,
      `opacityNode`,
      `outputNode`,
    ])
      l[e] = n[e];
  l.maskNode = r;
  let u = [c(s?.[0] ?? n), c(l)];
  return {
    materials: [n, l],
    begin() {
      for (let e of u) e.count = e.casting = 0;
    },
    put(e, t, n = !0) {
      let r = u[+!!t];
      for (let t = 0; t < o; t++)
        (r.slots.array[r.count] !== e && ((r.slots.array[r.count] = e), (r.isStale = !0)),
          r.count++,
          n && (r.casting = r.count));
    },
    flush() {
      for (let e of u)
        ((e.shape.instanceCount = e.count),
          (e.mesh.visible = e.count > 0),
          e.isStale && e.count && ((e.slots.needsUpdate = !0), (e.isStale = !1)));
    },
    dispose() {
      for (let { shape: e } of u) e.dispose();
    },
  };
}
var Cw = 1024,
  ww = Math.PI * 2,
  Tw = Y,
  Ew = 0.095,
  eT = 0.25,
  tT = !1,
  nT = bu(Cw),
  rT = 4,
  iT = uu(
    Tc(() => {
      let e = y0(),
        t = Su(),
        n = t.y.mul(2).sub(1),
        r = mu(n).mul(n).mul(n).toVar(),
        i = t.x.sub(0.5).mul(ww),
        a = q(i.cos(), i.sin()),
        o = z(r, 0),
        s = J(a.x.mul(hu(o.mul(o).oneMinus().max(0))), o, a.y.mul(hu(o.mul(o).oneMinus().max(0)))).toVar(),
        c = V(q(Tw.sun.x, Tw.sun.z)),
        l = I(a, c).mul(0.5).add(0.5),
        u = q(s.x, s.z).div(o.mul(0.62).add(0.44)).mul(1.25),
        d = (t) =>
          vu(e, J(t.x.mul(0.17), o.mul(0.35).add(Tw.seconds.mul(0.0012)), t.y.mul(0.17)), 0)
            .r.mul(0.6)
            .add(vu(e, J(t.x.mul(0.46), o.mul(0.9).add(0.4), t.y.mul(0.46)), 0).r.mul(0.4)),
        f = d(u).toVar(),
        p = W(0.4, 0.5, f).mul(W(0.01, 0.07, o)),
        m = F(
          f
            .sub(d(u.add(c.mul(0.24))))
            .mul(6.5)
            .add(0.32),
          0,
          1,
        ),
        h = B(J(0.034, 0.05, 0.07), J(0.19, 0.095, 0.1), W(0.45, 0.97, l)),
        g = B(J(0.3, 0.3, 0.33), J(2.4, 1.05, 0.38), W(0.4, 0.95, l)),
        _ = B(C0(s), B(h, g, m.mul(m)), p.mul(0.9)),
        v = q(Tw.eye.x, Tw.eye.z).add(a.mul(L(125).div(z(o, 0.02)))),
        y = R(v.sub(q(Tw.foot.x, Tw.foot.y))).add(f.sub(0.45).mul(420)),
        b = vu(e, J(v.x.div(240), 0.3, v.y.div(240)), 0).r,
        x = B(J(0.01, 0.0165, 0.022), J(0.075, 0.095, 0.105), W(0.42, 0.72, b)),
        S = B(
          _,
          x,
          W(470, 190, y)
            .mul(W(0.1, 0.26, o))
            .mul(0.94),
        ),
        C = vu(e, J(a.x.mul(0.9), 0.63, a.y.mul(0.9)), 0).r,
        w = vu(e, J(a.x.mul(5), 0.2, a.y.mul(5)), 0).r,
        T = W(0.48, 0.62, C).mul(0.034).add(w.sub(0.35).mul(0.03)).max(0.004),
        E = B(J(0.014, 0.0145, 0.012), S, W(T.sub(0.003), T.add(0.004), r)),
        D = B(J(0.085, 0.062, 0.034), J(0.03, 0.024, 0.015), W(0.02, 0.55, r.negate())).mul(
          w.mul(0.9).add(0.55),
        ),
        O = B(D, E, G(0, r)).max(0);
      return O.mul(
        W(0.05, 0.75, I(O, J(0.3, 0.6, 0.1)))
          .mul(1.15)
          .add(0.4),
      );
    })(),
    Cw,
    256,
    {
      type: ms,
      depthBuffer: !1,
      generateMipmaps: !0,
      magFilter: Ss,
      minFilter: Cs,
      wrapS: pc,
      autoUpdate: !1,
    },
  ),
  aT = rT,
  oT = Ew,
  sT = (e, t) => {
    let n = q(
        nl(e.z, e.x).div(ww).add(0.5),
        mu(e.y)
          .mul(hu(tl(e.y).add(1e-6)))
          .mul(0.5)
          .add(0.5),
      ),
      r = Sl(R(_l(e)).mul(nT.div(ww)).max(0.5)),
      i = iT.sample(n).level(z(r, t.mul(7))).rgb,
      a = R(e.xz).max(0.03),
      o = Tw.foot.xy.add(Tw.lean.mul(0.3)).sub(au.xz),
      s = I(o, e.xz).div(a.mul(a)),
      c = F(au.y.add(e.y.mul(z(s, 0))), 0, 150),
      l = E0(c).sub(au.xz),
      u = tl(e.x.mul(l.y).sub(e.z.mul(l.x))).div(a),
      d = ev(c),
      f = t.mul(R(l)).mul(0.5).add(3.5),
      p = W(d.add(f), d.sub(f), u)
        .mul(G(0, s))
        .mul(W(-0.02, 0.01, e.y))
        .mul(Tw.foot.z),
      m = B(J(0.02, 0.027, 0.032), J(0.05, 0.036, 0.024), pl(c.div(-9))),
      h = J(0.62, 0.74, 1)
        .mul(Tw.flash.z)
        .mul(0.12)
        .mul(W(0, 0.2, e.y));
    return B(i, m, p).add(h);
  },
  cT = (e, t, n, r = 5) => L(t).add(ou(F(e.oneMinus(), 0, 1), r).mul(n - t)),
  lT = J(0.092, 0.06, 0.036),
  uT = J(0.24, 0.178, 0.112),
  dT = V(au.sub(ol)),
  fT = (...e) => (e.length > 2 ? bu(new xc(...e)) : bu(new bc(...e)));
function pT(e, t, n, r = !1) {
  let i = nw(t, n, r);
  e.positionNode = _C(hC, oC.Body, i.place, 1);
  let a = K(i.normal);
  return { normal: V(r ? a.add(SC(nu).mul(i.dent)) : a), bend: i.bend };
}
var mT = (e) => V(_C(gC, oC.Body, e, 0)),
  hT = (e, t) => {
    let n = (t) => {
        let n = e.z.sub(t),
          r = e.y.sub(0.42),
          i = H(n.greaterThan(0), L(0.85), L(0.34));
        return pl(n.div(i).pow(2).negate()).mul(
          pl(
            z(r.sub(n.max(0).mul(0.22)), 0)
              .div(0.36)
              .pow(2)
              .negate(),
          ),
        );
      },
      r = z(n(C_), n(w_)),
      i = W(0.92, 0.36, e.y),
      a = W(1.7, 2.1, e.z)
        .mul(W(1.35, 0.5, e.y))
        .mul(0.85),
      o = z(z(r.mul(0.95), i.mul(0.8)), a).mul(gC(oC.Worn).x),
      s = W(0.18, 0.95, o.add(t.g.sub(0.5).mul(0.5))).mul(0.62),
      c = W(o.oneMinus().sub(0.05), o.oneMinus().add(0.07), t.r.mul(0.93).add(0.02)).mul(W(0.02, 0.12, o));
    return { film: s, spots: c, all: z(s, c) };
  },
  gT = (e, t, n, r = L(1)) => {
    let i = B(lT, lT.mul(1.9), W(0.45, 0.95, n.g)),
      a = B(i, uT.mul(0.72), W(0.75, 0.25, t.film));
    return B(B(e, uT.mul(0.62), t.film.mul(r)), a, t.spots.mul(r).mul(0.93));
  },
  _T = (e, t) => {
    let n = tl(t),
      r = G(z(n.y, n.z), n.x),
      i = G(n.z, n.y).mul(r.oneMinus());
    return B(
      B(q(e.x, e.y).add(q(0.31, 0.17)), q(e.z, e.x), i),
      q(e.z.add(mu(e.x).mul(0.41)), e.y.negate()),
      r,
    ).div(1.15);
  },
  vT = (e, t) => {
    let n = (t) => R(q(e.y.sub(0.45), e.z.sub(t)));
    return W(0.54, 0.5, Cl(n(C_), n(w_)))
      .mul(W(t, t - 0.04, tl(e.x)))
      .mul(0.86)
      .oneMinus();
  },
  yT = (e) => F(L(0.5).sub(e.div(z(_l(e), 1e-4))), 0, 1),
  bT = (e, t, n) => yT(z(L(t).sub(e), e.sub(n))),
  xT = 0.1,
  ST = W(6, 15, au.y),
  CT = (e) => ou(F(I(dT.negate(), e), 0, 1).oneMinus(), 2.2).mul(ST);
function wT(e, t, n, r) {
  let i = new tc(),
    { normal: a, bend: o } = pT(i, t, n, !0),
    s = nu,
    c = Su(),
    l = rl(`tone`, `vec4`),
    u = rl(`make`, `vec4`),
    d = _u(e.lines),
    f = d.sample(c),
    p = z(_l(c), q(1 / 2048)).mul(0.75),
    m = d
      .sample(c.add(q(p.x, 0)))
      .r.sub(d.sample(c.sub(q(p.x, 0))).r)
      .div(p.x.mul(8.8))
      .mul(0.012),
    h = d
      .sample(c.add(q(0, p.y)))
      .r.sub(d.sample(c.sub(q(0, p.y))).r)
      .div(p.y.mul(8.8))
      .mul(0.012),
    g = c.y.mul(4.4),
    _ = G(g, 1.45),
    v = G(1.45, g).mul(G(g, 2.45)),
    y = G(2.45, g),
    b = J(mu(s.x), 0, 0),
    x = B(J(0, 0, 1), b, y),
    S = B(J(0, -1, 0), b, v),
    C = _u(e.grime),
    w = _T(s, a),
    T = C.sample(w),
    E = C.sample(w.mul(0.31).add(0.13)),
    D = hT(s, T),
    O = D.all,
    k = J(E.r.sub(0.5), E.g.sub(0.5), E.b.sub(0.2)).mul(0.035),
    A = x.mul(m).add(S.mul(h)),
    j = V(a.sub(A.sub(a.mul(I(A, a)))).add(k)),
    ee = mT(j);
  i.normalNode = yu(ee);
  let te = gC(oC.Tint),
    ne = ml(u.x.mul(255).add(0.5)),
    M = te.w,
    re = I(te.rgb, J(0.3, 0.6, 0.1)),
    N = B(te.rgb, J(re), 0.06).mul(B(0.54, 0.92, W(0.08, 0.92, E.g.mul(0.65).add(T.g.mul(0.35))))),
    ie = W(0.52, 0.74, E.r.mul(0.62).add(T.g.mul(0.38))).mul(W(-0.2, 0.8, j.y).mul(0.65).add(0.3));
  N = B(
    N,
    N.mul(0.86)
      .add(B(J(re), te.rgb, 0.7).mul(0.12))
      .add(0.024),
    ie.mul(0.4),
  );
  let ae = W(0.84, 0.4, l.a.add(T.g.sub(0.5).mul(0.25)).sub(f.b.mul(0.16)));
  N = B(N, N.mul(0.3).add(J(0.03, 0.021, 0.012)), ae.mul(0.75));
  let oe = C.sample(q(B(s.x, s.z, _).mul(1.9), s.y.mul(0.11))).g,
    se = W(0.52, 0.86, oe)
      .mul(v.oneMinus())
      .mul(W(1.45, 0.75, s.y).mul(0.62).add(0.12))
      .mul(gC(oC.Worn).y);
  ((N = B(N, N.mul(0.35).add(J(0.02, 0.0145, 0.009)), se)),
    (N = B(N, B(N.mul(1.1), J(0.34, 0.26, 0.18), 0.16), W(0.55, 1, j.y).mul(E.r.mul(0.7).add(0.3)))));
  let ce = M.mod(10).sub(ne).abs().lessThan(0.5).select(1, 0),
    le = M.greaterThan(9.5).select(J(0.34, 0.335, 0.31), J(0.15, 0.145, 0.14));
  N = B(N, le, ce.mul(ne.greaterThan(0.5).select(0.94, 0)));
  let ue = gC(oC.Worn).w,
    de = (t) =>
      _u(e.numbers).sample(q(ue.mod(4).add(t.x).div(4), L(1).sub(ml(ue.div(4)).add(t.y.oneMinus()).div(3))))
        .r,
    fe = fT(...r.number),
    pe = fT(...r.gate),
    me = y.mul(G(0, s.z)).mul(G(0.01, pe.y)),
    he = B(
      q(s.z.sub(fe.x).mul(mu(s.x).negate()), s.y.sub(fe.y)).div(fe.z),
      q(s.x, s.y.sub(pe.x)).div(z(pe.y, 0.01)),
      me,
    ).add(0.5),
    ge = bT(he.x, 0, 1)
      .mul(bT(he.y, 0, 1))
      .mul(z(_, me))
      .mul(de(F(he, 0.01, 0.99)))
      .mul(W(0.16, 0.3, T.g)),
    _e = ce.mul(ne.greaterThan(0.5).select(1, 0)).greaterThan(0.5),
    ve = B(re, M.greaterThan(9.5).select(1, 0), _e.select(1, 0))
      .greaterThan(0.42)
      .select(J(0.03, 0.03, 0.034), J(0.72, 0.69, 0.6));
  N = B(N, ve, ge.mul(0.93));
  let ye = z(f.b.mul(0.85), u.y)
      .add(o.mul(0.35))
      .mul(0.62)
      .add(T.g.mul(0.42))
      .add(E.r.mul(0.2))
      .add(T.r.mul(0.1)),
    be = W(0.83, 0.86, ye),
    xe = W(0.88, 0.95, ye),
    Se = W(0.42, 0.75, T.b)
      .mul(0.22)
      .mul(E.g)
      .add(
        W(0.35, 0.6, T.b)
          .mul(F(o, 0, 1))
          .mul(0.7),
      );
  ((N = B(N, B(J(0.38, 0.36, 0.33), J(0.15, 0.148, 0.146), W(0.05, 0.35, o)), F(Se, 0, 0.8))),
    (N = B(N, J(0.27, 0.25, 0.225), be)),
    (N = B(N, B(J(0.07, 0.026, 0.011), J(0.17, 0.066, 0.022), T.r), xe)));
  let Ce = gC(oC.Hurt),
    we = _.mul(W(0.48, 0.6, s.y))
      .mul(W(1.12, 0.94, s.y))
      .mul(W(2, 1.2, tl(s.z))),
    Te = y.mul(W(1.1, 0.95, s.y)),
    Ee = s.x
      .lessThan(0)
      .select(Ce.z, Ce.w)
      .mul(we)
      .add(s.z.lessThan(0).select(Ce.x, Ce.y).mul(Te))
      .max(ew(s).mul(1.25))
      .min(1),
    et = B(s.x, s.z, _),
    tt = C.sample(q(et.mul(0.09).add(s.y.mul(0.03)), s.y.mul(1.6))),
    nt = C.sample(q(et.mul(0.15).add(s.y.mul(0.06)).add(0.4), s.y.mul(4.7))),
    rt = F(o, 0, 1),
    it = Ee.mul(W(0.03, 0.4, rt).mul(0.6).add(0.4)),
    at = G(0.05, Ee),
    ot = it
      .mul(0.44)
      .add(nt.g.mul(0.36))
      .add(tt.g.mul(0.16))
      .add(CC(s).mul(rt.min(0.5)).mul(0.44));
  ((N = N.mul(rt.mul(Ee).mul(0.6).oneMinus())),
    (N = B(
      N,
      J(0.02, 0.019, 0.018),
      W(0.55, 0.85, it.mul(0.6).add(tt.g.mul(0.5)))
        .mul(0.6)
        .mul(at),
    )),
    (N = B(N, J(0.105, 0.087, 0.072), W(0.74, 0.79, ot).mul(at))));
  let st = W(0.81, 0.87, ot).mul(at);
  N = B(N, J(0.2, 0.195, 0.19).mul(nt.r.mul(0.8).add(0.35)), st);
  let ct = gC(oC.Rubbed),
    lt = W(0.56, 0.7, nt.g.mul(0.5).add(T.g.mul(0.32)).add(it.mul(0.2)))
      .mul(W(0.1, 0.42, rt))
      .mul(at)
      .mul(ct.w)
      .mul(0.6);
  ((N = B(N, ct.rgb.mul(nt.g.mul(0.5).add(0.5)), lt)),
    (N = B(N, ve, ge.mul(0.86).mul(G(0.05, Ee)).mul(st.mul(0.6).oneMinus()))),
    (N = B(N, J(0.018, 0.018, 0.019), f.g)));
  let ut = W(0.42, 0.04, f.r);
  N = N.mul(ut.mul(0.93).oneMinus());
  let dt = W(0.35, 0.95, j.y)
      .mul(0.2)
      .add(W(1.2, 0.5, s.y).mul(0.34))
      .add(l.a.oneMinus().mul(0.3))
      .add(0.05),
    ft = F(dt.mul(W(0.3, 0.95, T.g.mul(0.6).add(E.g.mul(0.5)))).mul(gC(oC.Worn).y), 0, 0.85);
  N = B(N, uT.mul(0.85), ft);
  let pt = B(L(1), vT(s, 0.9), G(0, j.x.mul(mu(s.x)).sub(0.3)).mul(G(s.y, 0.93)));
  i.colorNode = gT(N, D, T).mul(pt);
  let mt = z(z(ft.mul(1.15), O), z(z(xe, ut), ie.mul(0.42)));
  ((i.roughnessNode = F(
    B(B(L(0.24), L(0.46), E.g), L(0.96), z(mt, at.mul(rt.mul(1.6).min(1)).mul(0.75))),
    0.2,
    1,
  )),
    (i.metalness = 0),
    (i.aoNode = l.a));
  let ht = cT(F(I(dT.negate(), ee), 0, 1), 0.15, 0.95, 3.2)
    .mul(ou(F(mt.oneMinus(), 0, 1), 1.5))
    .mul(f.g.mul(0.6).oneMinus())
    .mul(z(be.mul(0.7), W(0.74, 0.79, ot).mul(at)).oneMinus())
    .mul(at.mul(rt.mul(1.6).min(1)).mul(0.72).oneMinus())
    .add(st.mul(0.16));
  return (
    (i.emissiveNode = sT(
      cu(dT, ee),
      E.g
        .mul(0.12)
        .add(ie.mul(0.25))
        .add(at.mul(rt.min(0.6)).mul(0.7)),
    )
      .mul(ht)
      .mul(pt)
      .mul(l.a.mul(0.85).add(0.15))
      .add(
        N.mul(sT(V(ee.add(J(0, 0.22, 0))), L(0.8)))
          .mul(l.a)
          .mul(pt)
          .mul(0.7),
      )
      .add(
        N.mul(te.rgb)
          .mul(mt.oneMinus().max(0))
          .mul(l.a)
          .mul(re.mul(-0.75).add(1))
          .mul(ST.mul(2.2).add(1))
          .mul(xT),
      )
      .add(
        N.mul(0.75)
          .add(0.02)
          .mul(J(1.25, 0.95, 0.7))
          .mul(CT(ee)),
      )
      .add(
        N.mul(0.8)
          .add(0.03)
          .mul(lS(ee).add(dw(s, a))),
      )),
    i
  );
}
function TT(e, t, n, r) {
  let i = new tc(),
    { normal: a, bend: o } = pT(i, t, n),
    s = nu,
    c = rl(`tone`, `vec4`),
    l = rl(`make`, `vec4`),
    u = mT(a);
  i.normalNode = yu(u);
  let d = ml(l.x.mul(255).add(0.5)),
    f = (e) => d.sub(e).abs().lessThan(0.5),
    p = _u(e.grime),
    m = p.sample(_T(s, a)),
    h = fT(...r.out),
    g = z(
      G(z(tl(s.x).sub(0.8), z(s.y.sub(h.x), tl(s.z).sub(1.95))), 0).oneMinus(),
      G(h.y, s.z).mul(G(0.64, s.y)),
    ),
    _ = W(0.75, 0.5, s.y),
    v = hT(s, m),
    y = z(g, _)
      .mul(
        d.greaterThan(1.5).select(
          d
            .greaterThan(3.5)
            .and(d.lessThan(5.5))
            .select(0.35, d.greaterThan(9.5).select(d.greaterThan(12.5).select(1, 0.6), 0)),
          1,
        ),
      )
      .mul(W(0.1, 0.5, c.a)),
    b = v.all.mul(y),
    x = F(
      W(0.2, 0.9, a.y)
        .mul(0.38)
        .add(0.1)
        .add(c.a.oneMinus().mul(0.14))
        .mul(W(0.1, 0.8, m.g))
        .mul(gC(oC.Worn).y)
        .mul(z(g, 0.12)),
      0,
      0.8,
    ),
    S = gC(oC.Tint),
    C = gC(oC.Lamps),
    w = gC(oC.Corner),
    T = c.rgb.mul(c.rgb),
    E = W(0.62, 0.7, l.y.mul(0.45).add(m.g.mul(0.3)).add(m.b.mul(0.4)).add(o.mul(0.3))),
    D = f(1),
    O = B(T, D.select(J(0.16, 0.075, 0.035), T.mul(1.9).add(0.03)), E.mul(0.75));
  O = f(7).select(B(S.rgb.mul(0.32), J(0.085, 0.078, 0.068), 0.6), O);
  let k = s.y.add(s.x.mul(0.45)),
    A = s.z.add(s.x.mul(0.3)),
    j = z(
      p.sample(q(k.mul(14).add(A.mul(2)), A.mul(1.3))).g,
      p.sample(q(k.mul(11).sub(A.mul(3.4)), A.mul(1.2).add(0.4))).g,
    );
  O = f(13).select(T.mul(B(0.45, 1.35, W(0.3, 0.85, j))), O);
  let ee = Su(),
    te = s.z.lessThan(0).select(s.x.lessThan(0).select(w.x, w.y), s.x.lessThan(0).select(w.z, w.w)),
    ne = G(te, cC),
    M = tl(hl(ee.y.mul(15)).sub(0.5)).mul(2),
    re = bT(ee.y, 0.34, 0.5),
    N = z(bT(ee.y, 0.325, 0.345), bT(ee.y, 0.495, 0.515)),
    ie = B(J(0.075, 0.002, 0.0015), J(0.26, 0.23, 0.19), re)
      .mul(M.mul(0.45).add(0.62))
      .mul(N.mul(0.85).oneMinus()),
    ae = ne.oneMinus().mul(W(0.4, 0.44, p.sample(ee.mul(q(0.21, 0.33)).add(gC(oC.Worn).w.mul(0.37))).g));
  ((O = f(4).select(
    B(ie, J(0.012, 0.011, 0.011), ae),
    f(5).select(J(0.3, 0.085, 0.006).mul(M.mul(0.4).add(0.6)), O),
  )),
    (O = f(2)
      .or(f(3))
      .select(B(J(0.035, 0.033, 0.03), O, ne), O)));
  let oe = gC(oC.Worn).w,
    se = q(s.x.div(0.2).add(0.5), s.y.sub(fT(r.plate, 0).x).div(0.125).add(0.5)),
    ce = _u(e.numbers)
      .sample(
        q(
          oe
            .mod(4)
            .add(F(se.x, 0.01, 0.99))
            .div(4),
          L(1).sub(
            ml(oe.div(4))
              .add(F(se.y, 0.01, 0.99).oneMinus())
              .div(3),
          ),
        ),
      )
      .r.mul(bT(se.x, 0, 1))
      .mul(bT(se.y, 0, 1));
  ((O = f(10).select(B(J(0.6, 0.58, 0.5), J(0.03, 0.04, 0.09), ce), O)),
    (O = B(O, uT.mul(0.8), x.mul(d.greaterThan(1.5).and(d.lessThan(12.5)).select(0.35, 1)))));
  let le = vT(s, 0.9);
  ((i.colorNode = gT(O, v, m, y)
    .mul(B(0.35, 1, W(0.05, 0.5, c.a)))
    .mul(le)),
    (i.aoNode = c.a.mul(le)));
  let ue = z(b, x);
  ((i.roughnessNode = F(B(l.w.add(m.g.sub(0.5).mul(0.2)), L(0.96), ue), 0.12, 1)), (i.metalness = 0));
  let de = F(I(dT.negate(), u), 0, 1),
    fe = sT(cu(dT, u), F(l.w, 0.05, 1)),
    pe = f(4).or(f(5)),
    me = D.select(
      T.mul(0.95).add(0.03),
      J(pe.select(0.045, 0.012)).add(
        ou(de.oneMinus(), 4).mul(pe.select(0.5, l.w.oneMinus().mul(0.35).add(0.04))),
      ),
    ),
    he = fe.mul(me).mul(ue.oneMinus()).mul(E.mul(0.5).oneMinus()).mul(c.a.mul(c.a)).mul(le),
    ge = ee.sub(0.5).mul(2),
    _e = R(ge),
    ve = tl(hl(ge.x.mul(4.5)).sub(0.5)).mul(2),
    ye = G(s.x, 0),
    be = ou(de, 2),
    xe = J(1.5, 1.18, 0.74)
      .mul(be.mul(1.35).add(0.06))
      .mul(ve.mul(0.75).add(0.3))
      .mul(
        pl(_e.mul(_e).mul(-4.6))
          .mul(1.7)
          .add(W(1, 0.72, _e).mul(0.13)),
      );
  ((he = f(4).or(f(2)).select(he.mul(ae.oneMinus()), he)),
    (he = f(2).select(
      fe
        .mul(B(0.5, 0.2, W(0.35, 1, _e)))
        .mul(B(ae.oneMinus().mul(0.4), 1, ne))
        .add(xe.mul(ne)),
      he,
    )));
  let Se = z(C.y.sub(1), 0);
  ((he = f(2).select(he.add(xe.mul(ne).mul(Se).mul(1.6)), he)),
    (he = f(3).select(J(9.5, 7.4, 4.8).mul(ne).mul(Se.mul(1.5).add(1)).add(0.05), he)),
    (he = f(8).select(J(3.4, 2.3, 1.05).mul(C.y.mul(0.8).add(0.2)).mul(be.mul(0.8).add(0.2)), he)));
  let Ce = (e, t) =>
      pl(
        R(q(ee.x.sub(0.42).mul(0.75), ee.y.sub(e).mul(t)))
          .pow(2)
          .mul(-14),
      ),
    we = C.x,
    Te = Ce(0.76, 1.15)
      .mul(we.mul(8).add(0.12))
      .add(Ce(0.16, 1.7).mul(we.mul(4).add(0.08)));
  he = f(4).select(
    he
      .add(J(1, 0.03, 0.006).mul(Te.mul(ne).mul(re.mul(0.9).oneMinus()).mul(M.mul(0.5).add(0.6))))
      .add(J(0.02, 6e-4, 3e-4).mul(ne)),
    he,
  );
  let Ee = B(C.w, C.z, ye);
  ((he = f(5).select(
    he
      .add(
        J(1.7, 0.5, 0.02)
          .mul(Ee)
          .mul(M.mul(0.6).add(0.5))
          .mul(pl(R(ee.sub(0.5)).pow(2).mul(-5)).add(0.25)),
      )
      .add(J(0.05, 0.017, 0.001)),
    he,
  )),
    (he = f(6).select(
      J(0.08, 0.9, 0.42).mul(
        G(0.5, hl(s.y.mul(70)))
          .mul(0.6)
          .add(0.4),
      ),
      he,
    )),
    (he = f(9).select(fe.mul(0.85), he)));
  let et = gC(oC.Mast).x,
    tt = B(S.rgb.div(z(z(S.r, S.g), z(S.b, 0.05))), J(1), 0).pow(1.6);
  ((he = f(11).select(tt.mul(et.mul(et).mul(1.7).add(0.05)), he)),
    (he = f(12).select(fe.mul(0.4).add(tt.mul(et.mul(et)).mul(be.mul(12).add(1.5))), he)));
  let nt = ml(l.z.mul(255).add(0.5)),
    rt = nt.equal(3).or(nt.equal(11)),
    it = sT(V(u.add(J(0, 0.35, 0))), L(0.9))
      .mul(1.1)
      .add(J(0.05, 0.056, 0.064));
  he = rt.select(
    he.mul(0.3).add(
      O.mul(it)
        .mul(W(0.05, 0.75, c.a).mul(0.8).add(0.2))
        .mul(a.z.mul(-0.35).add(a.y.mul(0.3)).add(0.65)),
    ),
    he,
  );
  let at = W(0.66, 0.5, s.y).mul(W(-0.15, -0.65, a.y));
  return (
    (he = he.add(
      O.add(0.012)
        .mul(sT(u, L(0.9)).add(J(0.16, 0.13, 0.1)))
        .mul(at)
        .mul(B(0.7, 2.5, W(0.2, 0.8, m.g))),
    )),
    (i.emissiveNode = he
      .add(
        O.add(0.05)
          .mul(J(0.9, 0.7, 0.52))
          .mul(CT(u)),
      )
      .add(O.add(0.02).mul(c.a).mul(lS(u)))
      .add(O.mul(f(4).select(5, 1)).add(0.012).mul(dw(s, a)))),
    i
  );
}
function ET(e, t, n, r) {
  let i = new Es({ transparent: !0, depthWrite: !1 }),
    { normal: a, bend: o } = pT(i, t, n),
    s = nu,
    c = rl(`make`, `vec4`),
    l = ml(c.x.mul(255).add(0.5)),
    u = (e) => l.sub(e).abs().lessThan(0.5),
    d = _u(e.grime).sample(_T(s, a)),
    f = Su(),
    p = u(3),
    m = l.sub(4).abs().lessThan(0.5),
    h = tl(hl(f.x.mul(9)).sub(0.5)).mul(2),
    g = mT(V(a.add(p.select(J(h.sub(0.5).mul(0.3), 0, 0), J(0))))),
    _ = cT(F(I(dT.negate(), g), 0, 1), 0.05, 0.97, 3.8),
    v = (e) => {
      let t = fT(...e);
      return R(q(s.x.sub(t.x), s.y.sub(t.y).mul(1.12))).sub(t.z);
    },
    y = r.wipers.front.map(v).reduce((e, t) => Cl(e, t)),
    b = u(0).select(y, u(2).select(v(r.wipers.rear), L(1))),
    x = W(0.012, -0.012, b),
    S = W(0.03, 0, tl(b)).mul(0.35),
    C = W(0.2, 0.95, d.g)
      .mul(0.09)
      .add(W(0.6, 0.9, d.r).mul(0.22))
      .add(0.01)
      .mul(gC(oC.Worn).y),
    w = p.select(L(0), W(1.28, 1.08, s.y).mul(0.22)),
    T = F(C.add(w).mul(x.mul(0.86).oneMinus()).add(S.mul(d.g)), 0, 0.85).mul(p.select(0.35, 1)),
    E = gC(oC.Worn).w.add(8),
    D = fT(...r.name),
    O = q(s.x.div(D.y).add(0.5), s.y.sub(D.x).div(D.y.mul(0.228)).add(0.5)),
    k = bT(O.x, 0, 1)
      .mul(bT(O.y, 0, 1))
      .mul(u(2).select(1, 0)),
    A = F(O, 0.004, 0.996),
    j = _u(e.words)
      .sample(q(E.mod(2).add(A.x).div(2), L(1).sub(ml(E.div(2)).add(A.y.oneMinus()).div(10))))
      .r.mul(k)
      .mul(0.8),
    ee = q(s.x.sub(0.2), s.y.sub(1.3)),
    te = R(ee),
    ne = ee.y.atan(ee.x).mul(2.2),
    M = tl(hl(ne.add(d.g.mul(0.25))).sub(0.5)),
    re = W(0.012, 0, Cl(M.mul(te), tl(hl(te.mul(7).add(d.g.mul(0.5))).sub(0.5)).mul(0.14)))
      .mul(
        W(
          0.55,
          0.85,
          gC(oC.Hurt)
            .y.mul(u(2).select(1, 0))
            .add(gC(oC.Hurt).x.mul(u(0).select(1, 0))),
        ),
      )
      .mul(W(0.75, 0.1, te))
      .mul(p.select(0, 1)),
    N = gC(oC.Corner),
    ie = (e, t) =>
      G(lC, e).mul(W(e.mul(-0.75).add(0.72), 1, s.x.mul(t).add(0.4).add(d.g.sub(0.5).mul(0.35)))),
    ae = ie(N.z, -1).max(ie(N.w, 1)).mul(u(2).select(1, 0)).mul(d.r.mul(0.35).add(0.5)),
    oe = gC(oC.Broken),
    se = u(2)
      .and(oe.y.greaterThan(0.5))
      .or(u(1).and(oe.x.mul(s.x).greaterThan(0.02)).and(s.z.lessThan(0.6)))
      .or(
        u(1).and(
          s.x
            .lessThan(0)
            .select(gC(oC.Hurt).z, gC(oC.Hurt).w)
            .greaterThan(s.z.lessThan(0.45).select(aC.pane, aC.next)),
        ),
      )
      .or(p.and(s.z.lessThan(0)).and(s.x.lessThan(0).select(N.x, N.y).greaterThan(cC))),
    ce = (e) => tl(hl(e).sub(0.5)).mul(2),
    le = ce(s.x.add(s.z).mul(3.7).add(s.y.mul(1.3)))
      .mul(ce(s.y.mul(3.3).add(s.x.mul(1.9)).add(0.2)))
      .pow(1.5)
      .mul(0.6)
      .add(d.g.mul(0.05))
      .add(0.04),
    ue = u(2)
      .and(tl(s.x).lessThan(0.5))
      .and(tl(s.y.sub(D.x).add(0.13)).lessThan(0.12))
      .select(L(1), c.y.sub(le)),
    de = se.select(W(0.03, 0, ue), L(1)),
    fe = se.select(W(-0.022, -0.002, ue).mul(0.26), L(0)),
    pe = F(se.select(fe, j.max(ae).add(re.mul(0.3))), 0, 1),
    me = p.select(L(0.06), L(0.36)),
    he = L(1).sub(_.mul(T.oneMinus()).oneMinus().mul(T.oneMinus()).mul(me.oneMinus()).mul(pe.oneMinus())),
    ge = F(g.y.mul(0.35).add(0.75), 0.4, 1.2),
    _e = sT(cu(dT, g), L(0))
      .mul(_)
      .mul(T.oneMinus())
      .add(uT.mul(T).mul(0.4).mul(ge))
      .add(J(0.004, 0.005, 0.005)),
    ve = u(4),
    ye = gC(oC.Tint),
    be = ye.rgb.div(z(z(ye.r, ye.g), z(ye.b, 0.05))).pow(1.6),
    xe = ou(F(L(1).sub(R(f.sub(0.5)).mul(2)), 0, 1), 2.4);
  ((i.colorNode = ve.select(be.mul(2.2).add(0.05), B(_e, J(0.6, 0.57, 0.49), pe).div(z(he, 0.02)))),
    (i.opacityNode = ve.select(xe.mul(0.6).mul(gC(oC.Mast).x.pow(3)), he.mul(de))));
  let Se = i.positionNode,
    Ce = Su().sub(0.5),
    we = cl,
    Te = J(we.element(0).x, we.element(1).x, we.element(2).x),
    Ee = J(we.element(0).y, we.element(1).y, we.element(2).y),
    et = z(R(Se.sub(ol)).mul(0.034), 0.6);
  return ((i.positionNode = m.select(Se.add(Te.mul(Ce.x).add(Ee.mul(Ce.y)).mul(et)), Se)), i);
}
function eE(e) {
  let t = new tc({ side: us }),
    n = nu,
    r = rl(`wheel`, `float`),
    i = r.add(0.5).toInt().mul(3).add(oC.Wheels),
    a = (e) => hC(e),
    o = hC(oC.Tires),
    s = r.lessThan(1.5).select(r.lessThan(0.5).select(o.x, o.y), r.lessThan(2.5).select(o.z, o.w)),
    c = _C(a, i, n, 1),
    l = I(n, hC(L(i).toInt().add(1)).xyz),
    u = z(s.sub(x_).sub(l), 0),
    d = J(hC(i).x, hC(L(i).toInt().add(1)).x, hC(L(i).toInt().add(2)).x).mul(mu(n.x)),
    f = W(-0.16, -0.36, l).mul(s).mul(0.75);
  t.positionNode = c.add(J(0, u, 0)).add(d.mul(f));
  let p = K(hC(oC.Broken).w),
    m = rl(`normal`, `vec3`),
    h = J(0, n.z.negate(), n.y).div(R(q(n.y, n.z)).max(0.01)),
    g = hC(oC.Broken).w,
    _ = R(q(n.y, n.z)),
    v = G(0.115, _)
      .mul(G(_, 0.2))
      .mul(0.9)
      .add(W(0.35, 0.39, _).mul(0.6))
      .mul(g),
    y = B(m.sub(h.mul(I(m, h)).mul(g)), J(mu(n.x).mul(0.8), n.y.mul(0.6), n.z.mul(0.6)), v),
    b = K(_C(a, i, y, 0)),
    x = V(b);
  t.normalNode = yu(x);
  let S = rl(`tone`, `vec4`),
    C = rl(`make`, `vec4`),
    w = B(S.a, 0.72, p.mul(0.95)),
    T = R(q(n.y, n.z)),
    E = G(T, 0.235).mul(G(0.1, T)),
    D = z(L(1).sub(tl(T.sub(0.158)).div(0.028)), 0)
      .sqrt()
      .mul(0.45),
    O = B(J(0.105, 0.1, 0.09), J(0.008), D),
    k = B(B(S.rgb.mul(S.rgb), O, p.mul(E)), J(0.022, 0.021, 0.02), p.mul(W(0.33, 0.37, T)).mul(0.9)),
    A = q(K(pC.mul(0.37).add(r.mul(0.21))), 0.2),
    j = _u(e.grime),
    ee = B(
      j.sample(q(n.y, n.z).div(0.9).add(A)),
      j.sample(q(T.div(0.9), n.x.mul(0.4)).add(A)),
      p.mul(0.85),
    ),
    te = gC(oC.Worn),
    ne = B(L(0.42), L(0.8), W(0.24, 0.42, T)),
    M = F(te.x.mul(ne).add(w.oneMinus().mul(0.25)), 0, 1),
    re = p.mul(0.16).add(0.06),
    N = W(M.oneMinus().sub(re), M.oneMinus().add(re), ee.r),
    ie = F(ee.g.mul(0.5).add(w.oneMinus().mul(0.4)).mul(te.y), 0, 0.7),
    ae = C.x.mul(255).sub(1).abs().lessThan(0.5),
    oe = W(0.6, 0.72, C.y.mul(0.4).add(ee.g.mul(0.45))),
    se = B(k, J(0.13, 0.058, 0.026), oe.mul(ae.select(0.8, 0)));
  ((se = B(se, uT.mul(0.42), ie.mul(0.62))),
    (t.colorNode = B(se, B(lT.mul(0.5), lT.mul(1.15), ee.g), N.mul(0.9))),
    (t.roughnessNode = B(C.w, L(0.97), z(N, ie))),
    (t.metalness = 0),
    (t.aoNode = w));
  let ce = F(I(dT.negate(), x), 0, 1);
  return (
    (t.emissiveNode = sT(cu(dT, x), L(0.5))
      .mul(ae.select(0.16, 0.012))
      .add(ou(ce.oneMinus(), 4).mul(0.03))
      .mul(z(N, ie).oneMinus())
      .mul(w)),
    t
  );
}
var tE = (e) => bu(new xc(...e)),
  nE = (...e) => wu(...e);
function rE({ order: e, ...t }) {
  let n = new vs();
  for (let [e, r] of Object.entries(t))
    n.setAttribute(e, new ns(r, e === `position` || e === `normal` ? 3 : 4, r instanceof Uint8Array));
  return (n.setIndex(new ns(e, 1)), (n.instanceCount = 0), n);
}
var iE = (e, t) => J(e.x.mul(ll(t)).add(e.z.mul(U(t))), e.y, e.z.mul(ll(t)).sub(e.x.mul(U(t)))),
  aE = (e, t) => J(e.x.mul(ll(t)).add(e.y.mul(U(t))), e.y.mul(ll(t)).sub(e.x.mul(U(t))), e.z);
function oE(e, t) {
  let n = new ec(),
    r = bu(new xc(...t)),
    i = Cu(`vec4`, `vBareWay`),
    a = Cu(`vec4`, `vBareColor`),
    o = Cu(`vec4`, `vBareGlow`),
    s = Cu(`vec4`, `vBareInk`),
    c = Cu(`vec4`, `vBareKind`);
  n.positionNode = Tc(() => {
    let e = rl(`make`, `vec4`),
      t = rl(`tone`, `vec4`),
      n = rl(`ink`, `vec4`),
      l = ml(n.w.add(0.5).div(8)).toVar(),
      u = n.w.sub(l.mul(8)).toVar(),
      d = e.x.mul(255).toVar(),
      f = e.z.mul(255).toVar(),
      p = nu.toVar(),
      m = p.toVar(),
      h = wl.toVar(),
      g = p.x.lessThan(0),
      _ = hC(oC.Hurt).toVar(),
      v = hC(oC.Loose).toVar(),
      y = hC(oC.Worn).toVar(),
      b = hC(oC.Broken).toVar(),
      x = hC(oC.Corner).toVar(),
      S = hC(oC.Mast).toVar(),
      C = hC(oC.Tint).toVar(),
      w = hC(oC.Lamps).toVar(),
      T = H(g, _.z, _.w).toVar(),
      E = H(p.z.lessThan(0), H(g, x.x, x.y), H(g, x.z, x.w)).toVar(),
      D = L(0).toVar(),
      O = (e) => f.sub(e).abs().lessThan(0.5);
    Ec(u.lessThan(2.5), () => {
      Ec(u.greaterThan(0.5), () => {
        (Ec(O(10), () => {
          m.assign(
            H(
              b.z.greaterThan(0.5),
              J(0, 0.75, 0.2),
              J(
                p.x.add(v.z).add(p.z.mul(v.w)),
                p.y.add(v.z.abs().mul(0.12)).sub(p.x.mul(v.z).mul(0.55)),
                p.z.sub(p.x.mul(v.w)),
              ),
            ),
          );
        }),
          Ec(O(12).and(T.greaterThan(aC.trim)), () => {
            m.assign(J(0, 0.75, 0.2));
          }),
          Ec(O(8), () => {
            let e = H(p.x.greaterThan(0), L(1), L(-1)),
              t = W(0, 0.4, S.x).mul(1.95).mul(e),
              i = J(e.mul(E_.half), E_.floor, 0);
            (m.assign(aE(n.xyz.sub(i), t).add(i).add(r)), h.assign(aE(h, t)));
          }),
          Ec(f.greaterThan(3.5).and(f.lessThan(7.5)), () => {
            let e = n.xyz.toVar(),
              t = W(0.2, 1, S.x),
              i = e.y.lessThan(0.05),
              a = H(
                O(4),
                H(i, L(0), L(E_.lift[0])),
                H(O(5), H(i, L(E_.lift[0]), L(E_.lift[1])), H(O(7), L(E_.lift[1]), L(E_.lift[2]))),
              ).mul(t),
              o = (e) =>
                iE(
                  J(e.x, e.y.mul(ll(S.w)).sub(e.z.mul(U(S.w))), e.y.mul(U(S.w)).add(e.z.mul(ll(S.w)))),
                  S.z,
                );
            (Ec(O(7), () => {
              let t = J(0, E_.pivot, 0);
              (e.assign(o(e.sub(t)).add(t)), h.assign(o(h)));
            }),
              Ec(O(6), () => {
                (e.assign(iE(e, S.y)), h.assign(iE(h, S.y)));
              }),
              m.assign(
                e
                  .mul(B(0.52, 1, W(0.05, 0.4, S.x)))
                  .add(J(0, a, 0))
                  .add(r),
              ));
          }),
          Ec(f.greaterThan(0.5).and(f.lessThan(2.5)), () => {
            let e = H(O(1), v.x, v.y).toVar(),
              t = J(H(e.greaterThan(0), L(-0.55), L(0.55)), 0.6, 0);
            (m.assign(aE(m.sub(t), e).add(t)), h.assign(aE(h, e)));
          }));
      });
      let e = U(hC(oC.Worn).w.mul(12.9).add(4.1)).mul(437.5).fract().abs().toVar(),
        t = W(1.55, 1, m.y),
        i = W(-1.15, -2.2, m.z).mul(_.x).mul(t).toVar(),
        a = W(1.1, 2.2, m.z).mul(_.y).mul(t).toVar(),
        o = W(0.5, 0.72, m.x.abs())
          .mul(hu(T))
          .mul(W(2.1, 1.5, m.z.abs()))
          .mul(W(1.24, 0.99, m.y))
          .toVar(),
        s = m.z.sub(e.sub(0.5).mul(1.1)).toVar(),
        c = s.mul(2.1).add(m.y.mul(1.3)).add(e.mul(3)).fract().sub(0.5).abs().mul(2).toVar(),
        l = z(L(1).sub(s.div(1.05).abs().max(m.y.sub(0.84).div(0.33).abs())), 0)
          .mul(1.2)
          .mul(c.mul(-0.35).add(1))
          .min(1.1)
          .toVar(),
        d = W(-0.7, 0.95, m.x.mul(H(e.greaterThan(0.5), L(1), L(-1))))
          .mul(0.5)
          .add(c.mul(0.3))
          .toVar(),
        y = H(m.x.lessThan(0), L(-1), L(1)).toVar(),
        x = H(m.z.lessThan(0), L(-1), L(1)).toVar(),
        C = m.y
          .mul(1.9)
          .add(m.z.abs().mul(1.5))
          .sub(m.x.abs().mul(1.7))
          .add(e.mul(5))
          .fract()
          .sub(0.5)
          .abs()
          .mul(2)
          .toVar(),
        w = E.mul(W(0.12, 0.74, m.x.abs()))
          .mul(W(1, 1.95, m.z.abs()))
          .mul(W(1.17, 0.99, m.y))
          .mul(C.mul(0.5).add(0.68))
          .toVar(),
        k = W(0.5, 0.76, T)
          .mul(m.x.abs().div(0.7).min(1))
          .mul(m.z.add(1.1).div(0.8).clamp(0, 1))
          .mul(m.y.sub(0.98).div(0.5).clamp(0, 1.15))
          .toVar();
      (m.addAssign(
        J(
          y.mul(o.mul(l).mul(0.25).add(w.mul(0.36)).add(k.mul(0.17))).negate(),
          i
            .add(a)
            .mul(d)
            .mul(-0.035)
            .add(w.mul(C.sub(0.6)).mul(0.13))
            .sub(k.mul(0.15)),
          i.mul(0.3).sub(a.mul(0.22)).mul(d).sub(x.mul(w).mul(0.34)),
        ),
      ),
        D.assign(i.add(a).mul(d.min(1)).add(o.mul(l)).add(w).add(k.mul(0.15))),
        h.assign(V(h.add(J(C.sub(0.5), c.sub(0.5), c.sub(C)).mul(D.min(1)).mul(0.7)))),
        Ec(O(9).or(O(12)).and(b.x.mul(p.x).greaterThan(0)), () => {
          let e = J(H(g, L(-0.85), L(0.85)), 0, -0.64),
            t = m.sub(e).toVar();
          (m.assign(iE(J(t.x, t.y.sub(t.z.mul(b.x.abs()).mul(0.07)), t.z), b.x).add(e)),
            h.assign(iE(h, b.x)));
        }));
    });
    let k = u.sub(n1.wheel).toVar(),
      A = k.greaterThan(-0.5).toVar(),
      j = H(A, k.add(0.5).toInt().mul(3).add(oC.Wheels), bl(oC.Body)).toVar(),
      ee = _C(hC, j, m, 1).toVar(),
      te = _C(hC, j, h, 0).toVar(),
      ne = (e) => d.sub(e).abs().lessThan(0.5),
      M = t.rgb.mul(t.rgb).toVar(),
      re = J(0).toVar(),
      N = e.w.toVar(),
      ie = y.w,
      ae = H(C.w.greaterThan(9.5), L(1), L(0)),
      oe = G(E, cC),
      se = L(0).toVar();
    (Ec(u.lessThan(0.5), () => {
      let e = C.w.mod(10).sub(d).abs().lessThan(0.5).and(d.greaterThan(0.5)).toVar();
      (M.assign(H(e, B(J(0.15, 0.145, 0.14), J(0.34, 0.335, 0.31), ae), C.rgb)),
        se.assign(H(H(e, ae, I(C.rgb, J(0.3, 0.6, 0.1))).greaterThan(0.42), L(0.03), L(0.69))));
    })
      .ElseIf(u.lessThan(1.5), () => {
        let e = ou(C.rgb.div(z(z(C.r, C.g), z(C.b, 0.05))), J(1.6));
        (se.assign(0.05),
          Ec(ne(7), () => {
            M.assign(B(C.rgb.mul(0.32), J(0.085, 0.078, 0.068), 0.6));
          }),
          Ec(ne(2), () => {
            (M.assign(J(0.05)),
              N.assign(0.4),
              re.assign(
                J(1.5, 1.18, 0.74)
                  .mul(oe)
                  .mul(z(w.y.sub(1), 0).mul(1.6).add(0.45)),
              ));
          }),
          Ec(ne(3), () => {
            re.assign(
              J(9.5, 7.4, 4.8)
                .mul(oe)
                .mul(z(w.y.sub(1), 0).mul(1.5).add(1)),
            );
          }),
          Ec(ne(4), () => {
            (M.assign(J(0.14, 0.004, 0.003)),
              re.assign(J(1, 0.03, 0.006).mul(oe).mul(w.x.mul(3.4).add(0.09))));
          }),
          Ec(ne(5), () => {
            (M.assign(J(0.3, 0.085, 0.006)),
              re.assign(
                J(1.7, 0.5, 0.02)
                  .mul(H(g, w.z, w.w))
                  .add(J(0.05, 0.017, 0.001)),
              ));
          }),
          Ec(ne(6), () => {
            re.assign(J(0.05, 0.56, 0.26));
          }),
          Ec(ne(8), () => {
            re.assign(J(3.4, 2.3, 1.05).mul(w.y.mul(0.8).add(0.2)).mul(0.5));
          }),
          Ec(ne(10), () => {
            M.assign(J(0.6, 0.58, 0.5));
          }),
          Ec(ne(11).or(ne(12)), () => {
            re.assign(
              e
                .mul(S.x.mul(S.x))
                .mul(H(ne(12), L(5), L(1.9)))
                .add(0.05),
            );
          }));
      })
      .ElseIf(u.lessThan(2.5), () => {
        (M.assign(J(0.012, 0.013, 0.014)), se.assign(0.62));
        let e = ne(2)
          .and(b.y.greaterThan(0.5))
          .or(
            ne(1).and(
              b.x
                .mul(p.x)
                .greaterThan(0.02)
                .and(p.z.lessThan(0.6))
                .or(T.greaterThan(H(p.z.lessThan(0.45), L(aC.pane), L(aC.next)))),
            ),
          );
        (Ec(e, () => {
          (N.assign(0), M.assign(J(0.004)));
        }),
          Ec(ne(2).and(z(x.z, x.w).greaterThan(lC)), () => {
            M.assign(B(M, J(0.42, 0.41, 0.37), W(0.1, 0.7, H(g, x.z, x.w))));
          }));
      })
      .Else(() => {
        let e = R(p.yz);
        M.assign(B(M, H(e.lessThan(0.235), J(0.075, 0.07, 0.063), J(0.022, 0.021, 0.02)), b.w.mul(0.85)));
        let t = hC(oC.Tires),
          n = H(k.lessThan(1.5), H(k.lessThan(0.5), t.x, t.y), H(k.lessThan(2.5), t.z, t.w));
        ee.y.addAssign(z(n.sub(x_).sub(ee.y.sub(hC(bl(j).add(1)).w)), 0));
      }),
      i.assign(nE(te, D.min(1))),
      a.assign(nE(M, t.a)),
      o.assign(nE(re, e.y.mul(y.x))));
    let ce = H(
        l.equal(r1.name),
        q(ie.mod(2).div(2), ml(ie.div(2)).add(4).mul(128).add(768).div(2048)),
        q(ie.mod(4).div(4), ml(ie.div(4)).mul(256).div(2048)),
      ),
      le = H(l.equal(r1.name), q(0.5, 0.0625), q(0.25, 0.125)),
      ue = q(n.x, n.y.oneMinus());
    return (
      s.assign(nE(n.x, n.y, ce.add(ue.mul(le)))),
      c.assign(nE(H(u.lessThan(0.5), L(1), L(0)), N, se, H(l.greaterThan(0.5), L(0.9), L(0)))),
      ee
    );
  })();
  let l = K(rl(`uv`, `vec4`)),
    u = _u(e.lines).sample(l.xy).toVar(),
    d = _u(e.grime).sample(l.zw).toVar(),
    f = V(i.xyz).toVar();
  n.normalNode = yu(f);
  let p = Tc(() => {
    let t = c.x,
      n = i.w,
      r = a.rgb.mul(B(0.62, 0.98, d.g)).toVar(),
      l = G(tl(s.x.sub(0.5)), 0.5)
        .mul(G(tl(s.y.sub(0.5)), 0.5))
        .mul(c.w);
    (r.assign(B(r, J(c.z), _u(e.words).sample(s.zw).r.mul(l))),
      r.assign(B(r, B(J(0.03, 0.028, 0.026), J(0.2, 0.195, 0.19), W(0.4, 0.7, d.r)), n.mul(t).mul(0.75))),
      r.assign(B(r, J(0.018), u.g.mul(t))),
      r.mulAssign(W(0.42, 0.04, u.r).mul(0.93).mul(t).oneMinus()));
    let f = o.w,
      p = W(0.18, 0.95, f.add(d.g.sub(0.5).mul(0.5))).mul(0.62),
      m = W(f.oneMinus().sub(0.05), f.oneMinus().add(0.07), d.r.mul(0.93).add(0.02))
        .mul(W(0.02, 0.12, f))
        .toVar();
    return (
      r.assign(B(B(r, J(0.149, 0.11, 0.069), p), lT.mul(B(1, 1.9, W(0.45, 0.95, d.g))), m.mul(0.93))),
      nE(r.mul(a.a), z(p, m).oneMinus().mul(n.mul(t).oneMinus()).mul(u.g.mul(t).mul(0.6).oneMinus()))
    );
  })().toVar();
  n.colorNode = p.rgb;
  let m = V(au.sub(ol)).toVar(),
    h = F(I(m.negate(), f), 0, 1),
    g = cu(m, f).toVar(),
    _ = iT
      .sample(
        q(
          nl(g.z, g.x)
            .div(Math.PI * 2)
            .add(0.5),
          mu(g.y)
            .mul(hu(tl(g.y).add(1e-6)))
            .mul(0.5)
            .add(0.5),
        ),
      )
      .level(1.5).rgb,
    v = ou(h.oneMinus(), 2.2);
  return (
    (n.emissiveNode = _.mul(v.mul(0.8).add(0.13))
      .mul(c.y)
      .mul(p.a)
      .mul(Cl(a.a.mul(1.2), 1))
      .add(p.rgb.mul(B(J(0.16, 0.17, 0.19), J(0.3, 0.32, 0.36).add(a.rgb.mul(p.a).mul(0.2)), c.x)))
      .add(
        p.rgb
          .mul(0.75)
          .add(0.02)
          .mul(J(1.25, 0.95, 0.7))
          .mul(v)
          .mul(W(6, 15, au.y)),
      )
      .add(o.rgb)),
    n
  );
}
function sE() {
  let e = new Es({ transparent: !0, depthWrite: !1, blending: Eo });
  ((e.opacityNode = ou(F(L(1).sub(R(Su().sub(0.5)).mul(2)), 0, 1), 2.4).mul(0.6)), (e.fog = !1));
  let t = new ys(new sc(1, 1), e, 12);
  (t.instanceMatrix.setUsage(ex),
    t.setColorAt(0, new os()),
    t.instanceColor.setUsage(ex),
    (t.frustumCulled = !1),
    (t.renderOrder = 22));
  let n = new xc(),
    r = new xc(),
    i = new ws(),
    a = new uc(),
    o = new os(),
    s = 0;
  return {
    mesh: t,
    begin() {
      s = 0;
    },
    put(e, c, l) {
      if (c.open < 0.2) return;
      let { x: u, y: d, z: f } = t1(c.open, c.headTurn, c.headTip, c.foot);
      (n.set(u, d, f).applyMatrix4(e),
        r.setScalar(Math.max(n.distanceTo(Y.eye.value) * 0.034, 0.6)),
        t.setMatrixAt(s, i.compose(n, b2.camera?.quaternion ?? a, r)));
      let p = Math.max(l.r, l.g, l.b, 0.05),
        m = c.open ** 3 * 2.2;
      (t.setColorAt(s, o.setRGB((l.r / p) ** 1.6 * m, (l.g / p) ** 1.6 * m, (l.b / p) ** 1.6 * m)), s++);
    },
    flush() {
      ((t.count = s),
        (t.visible = s > 0),
        s && (t.instanceMatrix.needsUpdate = t.instanceColor.needsUpdate = !0));
    },
  };
}
function cE(e, t, n) {
  if (t(e) <= n) return e;
  let r = [...e],
    i = () => `${r.join(``).replace(/[ _.-]+$/, ``)}…`;
  do r.pop();
  while (r.length > 1 && t(i()) > n);
  return i();
}
var lE = 15,
  uE = 13,
  dE = 0.135,
  fE = 0.62,
  pE = 0.36,
  mE = (e, t, n) => {
    let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
    return r * r * (3 - 2 * r);
  },
  hE = (e, t) => Math.exp(-((e / t) ** 2));
function gE() {
  let e = new Float32Array(585),
    t = new Float32Array(195),
    n = [];
  for (let r = 0; r < lE; r++)
    for (let i = 0; i < uE; i++) {
      let a = r * uE + i,
        o = ((i / 12) * 2 - 1) * pE,
        s = ((r / 14) * 2 - 1) * fE,
        c = 1 + Math.sin(o * 23 + s * 17) * 0.22 + Math.sin(s * 31 - o * 9) * 0.2,
        l = hE(Math.abs(o) - dE - 0.055, 0.06) * mE(-0.42, -0.1, s) * (1 - 0.45 * mE(0.1, 0.6, s)),
        u = hE(s + 0.25, 0.09) * hE(o, 0.19) * 0.75,
        d = Math.max(l, u) * 0.085 * c,
        f = Math.max(Math.abs(o) / pE, Math.abs(s) / fE);
      (e.set([o, d - mE(0.7, 1, f) * 0.03 + 0.012, s], a * 3),
        (t[a] =
          Math.min(1, Math.max(d * 15, 0.75 * (1 - mE(0.4, 0.8, Math.abs(o) / pE)))) *
          (1 - mE(0.62, 1, f))),
        r < 14 && i < 12 && n.push(a, a + uE, a + 1, a + 1, a + uE, a + uE + 1));
    }
  let r = new rs();
  return (
    r.setAttribute(`position`, new ns(e, 3)),
    r.setAttribute(`broken`, new ns(t, 1)),
    r.setIndex(n),
    r.computeVertexNormals(),
    r
  );
}
function _E() {
  let e = gE(),
    t = new _s(new Float32Array(192), 4).setUsage(ex);
  e.setAttribute(`soil`, t);
  let n = rl(`soil`, `vec4`),
    r = new ys(e, g9(n.rgb, n.a.mul(rl(`broken`, `float`))), 48);
  (r.instanceMatrix.setUsage(ex), (r.frustumCulled = !1), (r.receiveShadow = !0), (r.count = 0));
  let i = new xc(),
    a = new xc(0, 1, 0),
    o = new uc(),
    s = new uc(),
    c = new xc(),
    l = new xc(),
    u = new ws(),
    d = 0;
  return {
    mesh: r,
    begin() {
      d = 0;
    },
    put(e, n, f) {
      let p = e.elements[12] ?? 0,
        m = e.elements[14] ?? 0,
        h = Sb(p, m);
      if (h <= 0.1) return;
      let g = vb(p, m),
        _ = mE(-0.02, 0.03, g - ((e.elements[13] ?? 0) - x_)) * h;
      if (_ <= 0) return;
      (i.set(vb(p - 0.4, m) - vb(p + 0.4, m), 0.8, vb(p, m - 0.4) - vb(p, m + 0.4)).normalize(),
        o.setFromUnitVectors(a, i).multiply(s.setFromAxisAngle(a, n + (f < -0.5 ? Math.PI : 0))));
      let { soil: v, dust: y, green: b } = Sx(p, m);
      (l.set(1, _ * (1 + Math.min(0.6, Math.abs(f) * 0.018)) * (1 - b * 0.5), 1),
        r.setMatrixAt(d, u.compose(c.set(p, g, m), o, l)));
      let x = b * 0.45,
        S = (e) => v[e] * 1.05 * (1 - x) + y[e] * x;
      (t.setXYZW(d, S(0), S(1), S(2), _ * (1 - b * 0.18)), d++);
    },
    flush() {
      ((r.count = d), (r.visible = d > 0), d && (r.instanceMatrix.needsUpdate = t.needsUpdate = !0));
    },
  };
}
var vE = nd.map((e) => new os(e)),
  yE = bu(new Sc(0, 0, 0, 0)),
  bE = Tc(() => {
    let e = Y.eye,
      t = au.sub(e),
      n = V(yE.xyz.sub(e)),
      r = I(t, n),
      i = R(t.sub(n.mul(r))),
      a = r.div(z(yE.w, 1)).mul(1.5),
      o = W(a, a.mul(0.82), i)
        .mul(W(yE.w.sub(3), yE.w.sub(3.5), r))
        .mul(W(2.75, 3.1, R(au.sub(yE.xyz)))),
      s = du.xy.add(ml(Y.seconds.mul(60)).mod(64).mul(5.588238));
    return hl(L(52.9829189).mul(hl(I(s, q(0.06711056, 0.00583715))))).greaterThanEqual(o.mul(0.78));
  }),
  xE = {
    film: { close: 90, cabin: 220, shadow: 1 / 0, wheel: 1 / 0, soil: 1 },
    whole: { close: 14, cabin: 45, shadow: 1 / 0, wheel: 1 / 0, soil: 1 },
    plain: { close: 14, cabin: 20, shadow: 30, wheel: 25, soil: 0.5 },
    bare: { close: 18, cabin: 12, shadow: 0, wheel: 0, soil: 0.25 },
  },
  SE = new xc();
function CE(e) {
  let { x: t, y: n, z: r, w: i } = yE.value;
  if (i <= 0) return !1;
  SE.set(t, n, r).sub(Y.eye.value).divideScalar(i);
  let a = e.dot(SE);
  return a < -3 || a > i - 1.5
    ? !1
    : e.lengthSq() - a * a < ((Math.max(0, a + 2.5) / Math.max(i, 1)) * 1.5 + 2.1) ** 2;
}
var wE = [`17`, `4`, `88`, `31`, `9`, `52`, `66`, `23`, `71`, `5`, `40`, `12`];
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
function EE() {
  let e = document.createElement(`canvas`);
  ((e.width = 1024), (e.height = 768), TE(e.getContext(`2d`)));
  let t = new is(e);
  return ((t.anisotropy = 8), t);
}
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
function tD(e) {
  let t = document.createElement(`canvas`),
    n = e ? 768 : 0;
  ((t.width = 1024), (t.height = n + 1280));
  let r = t.getContext(`2d`);
  e && TE(r);
  let i = new is(t);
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
var nD = {
    wagon: {
      model: new URL(new URL(`./assets/wagon-0xNffIXA.bin`, import.meta.url).href, `` + import.meta.url)
        .href,
      lines: new URL(new URL(`./assets/wagon-BH-Z6kVj.png`, import.meta.url).href, `` + import.meta.url)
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
      model: new URL(new URL(`./assets/pickup-BkrKW_o2.bin`, import.meta.url).href, `` + import.meta.url)
        .href,
      lines: new URL(new URL(`./assets/pickup-DT7jmBZg.png`, import.meta.url).href, `` + import.meta.url)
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
      model: new URL(new URL(`./assets/hatch-BPMMdlxi.bin`, import.meta.url).href, `` + import.meta.url)
        .href,
      lines: new URL(new URL(`./assets/hatch-q_XJ-641.png`, import.meta.url).href, `` + import.meta.url)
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
  },
  rD = new URL(new URL(`./assets/wheel-CyIAZG06.bin`, import.meta.url).href, `` + import.meta.url).href;
{
  let e = [...Object.values(nD).map(({ model: e }) => e), rD];
  if (typeof Worker < `u`) for (let t of e) x8.set(t, b8(t));
}
var iD = (e) => er(e.body).model,
  aD = {},
  oD = 0.2,
  sD = 0.4,
  cD = (e) => ({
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
    drawn: new ws(),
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
  }),
  lD = new Map(),
  uD = [],
  dD = [];
function fD(e, t, n, r) {
  let i = t.corners[n] ?? 0,
    a = i + Math.max(0, 0.82 - i) * r;
  if (((t.corners[n] = a), a < 0.45)) return;
  ((t.bent = n), (t.bentAge = 0), i < 0.45 && dD.push({ car: e, corner: n }));
  let o = n % 2 == 0;
  (n > 1 && a > 0.52 && !t.hangRear && (t.hangRear = o ? -0.2 : 0.2),
    n < 2 && a > 0.7 && !t.hangFront && (t.hangFront = o ? -0.17 : 0.17));
}
function pD(e, t, n, r, i) {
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
var mD = [];
function hD(e, t, n) {
  let r = n ? 1 : 0.45;
  ((t.heaveRate -= 2.6 * r),
    (t.hopRate = 3.9 * r),
    (t.swayRate += (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 1.6) * r),
    (t.nodRate += (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random()) * r));
  let i = n && !t.isBare;
  if ((mD.push({ car: e, x: o8.x, y: o8.y, z: o8.z, hard: n ? 1 : 0.3, lost: i ? iD(e) : void 0 }), !n))
    return;
  _D.copy(o8).sub(e.position).applyQuaternion(xD.copy(e.rotation).invert());
  let a = Math.sign(_D.x) || 1;
  (pD(t, a, -2, 0.95),
    pD(t, a, 2, 0.95),
    fD(e, t, a < 0 ? 0 : 1, 0.6),
    fD(e, t, a < 0 ? 2 : 3, 0.6),
    (t.doorSide ||= a),
    (t.doorRate = 7),
    (t.isPaneOut = t.isBare = !0));
}
function gD(e, t, n, r) {
  let i = (t, n) => {
      let r = Math.atan2(-(t - e.position.x), -(n - e.position.z)) - e.yaw;
      return r - Math.PI * 2 * Math.round(r / (Math.PI * 2));
    },
    { storm: a } = P,
    o = i(a.x, a.z),
    s,
    c = 7.5,
    l = 0;
  for (let t of P.cars) {
    if (t === e) continue;
    let n = Math.hypot(t.position.x - e.position.x, t.position.z - e.position.z);
    if (n > c) continue;
    let r = i(t.position.x, t.position.z);
    Math.abs(r) > 2.1 ||
      Math.abs(r) < 0.35 ||
      ((c = n), (s = t), (l = t.slamAge < Tr.windUp + Tr.lunge && n < 6 ? -Math.sign(r) : 0));
  }
  (e.slamAge < Tr.windUp + Tr.lunge && (l = e.slamSide),
    (t.minds =
      s && (l || Math.sin(P.clock * 0.9 + e.seat * 2.1) > -0.35) ? 0.35 : Math.max(0, t.minds - r)));
  let u = s && t.minds > 0 ? i(s.position.x, s.position.z) : o;
  t.look += (Math.max(-1.3, Math.min(1.3, u)) - t.look) * Math.min(1, r * (l ? 11 : 5));
  let d = e.mode !== na.Ground;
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
var _D = new xc(),
  vD = new xc(),
  yD = [],
  bD = [],
  xD = new uc();
function SD(e, t, n) {
  if (t.seed !== P.seed || t.paint !== e.paint || t.body !== e.body) {
    let n = t.seed === P.seed;
    (Object.assign(t, cD(0.58 + ((e.paint * 37) % 10) * 0.026)),
      (t.seed = P.seed),
      (t.paint = e.paint),
      (t.body = e.body),
      (t.mode = e.mode),
      n && (t.hop = oD));
  }
  if (e.shovedAge >= 0 && e.shovedAge < 0.5 && t.shovedAge > e.shovedAge + 0.05) {
    let n = P.cars.find((t) => t.seat === e.shovedBy);
    if (n) {
      (_D.copy(n.position).sub(e.position).applyQuaternion(xD.copy(e.rotation).invert()),
        pD(t, _D.x, _D.z, 1, e),
        (t.leanRate += Math.sign(_D.x) * 6.5),
        (t.pitchRate += 1.6));
      let r = _D.x < 0 ? 0 : 1;
      (fD(e, t, 2 + r, _D.z > -1.8 ? 0.8 : 0.3),
        fD(e, t, r, _D.z > -1.8 ? 0.3 : 0.8),
        (t.loadTo = (r ? 1 : -1) * Math.min(0.3, Math.abs(t.loadTo) + 0.2)),
        (t.rubbed = Math.min(1, t.rubbed + 0.7)),
        (t.rubbedBy = n.paint));
      let i = lD.get(n.entity);
      if ((_D.copy(e.position).sub(n.position).applyQuaternion(xD.copy(n.rotation).invert()), i)) {
        let t = _D.x < 0 ? 0 : 1;
        (pD(i, _D.x, _D.z, 0.52, n),
          fD(n, i, 2 + t, 0.57),
          fD(n, i, t, 0.75),
          (i.rubbed = Math.min(1, i.rubbed + 0.45)),
          (i.rubbedBy = e.paint),
          (i.leanRate += Math.sign(_D.x) * 4.5),
          (i.pitchRate += 1.2),
          (i.nodRate -= 1.5),
          (i.heaveRate -= 0.7));
      }
    }
  }
  let r = Math.hypot(e.velocity.x, e.velocity.z),
    i = !Cr(e.position.x, e.position.z);
  e.mode === na.Ground && i && (t.mud = Math.min(0.92, t.mud + r * n * 16e-5));
  let a = t.ride.ground,
    o = (a - t.ground) / Math.max(n, 0.004),
    s = Math.abs(o) < 25 ? o - t.groundRate : 0;
  ((t.ground = a),
    (t.groundRate = Math.abs(o) < 25 ? o : 0),
    e.mode === na.Ground &&
      ((t.heaveRate -= s * 0.55),
      i && (t.heaveRate += (Math.random() - 0.5) * Math.min(1, r / 25) * 26 * n)));
  let c = uw(e, n),
    l = e.mode === na.Ground ? Math.min(1, c.power) : 0;
  (c.isPressed && l >= 0 && ((t.nodRate += 0.75), (t.heaveRate -= 0.5)),
    (t.heaveRate += ((l * -0.022 - t.heave) * 210 - t.heaveRate * 11) * n),
    (t.heave = Math.max(-0.11, Math.min(0.1, t.heave + t.heaveRate * n))),
    e.mode === na.Ground
      ? (t.hop > 0 || t.hopRate > 0) &&
        ((t.hopRate -= 15 * n),
        (t.hop += t.hopRate * n),
        t.hop <= 0 &&
          ((t.hop = 0),
          (t.heaveRate += t.hopRate * 0.5),
          (t.swayRate += t.hopRate * 0.3 * Math.sign(t.sway || 1)),
          t.hopRate < -2.2 &&
            mD.push({ car: e, x: e.position.x, y: a, z: e.position.z, hard: 0.4, lost: void 0 }),
          (t.hopRate = t.hopRate < -1.1 ? t.hopRate * -0.42 : 0)))
      : (t.hop = t.hopRate = 0));
  let [u, d, f, p] = t.corners,
    m = (u + f - d - p) * 0.034;
  if (
    ((t.bentAge += n),
    (t.loadRate += ((t.loadTo - t.load) * 130 - t.loadRate * 11) * n),
    (t.load += t.loadRate * n),
    (t.swayRate += ((m - t.sway) * 95 - t.swayRate * 4.2) * n),
    (t.sway = Math.max(-0.26, Math.min(0.26, t.sway + t.swayRate * n))),
    (t.nodRate += ((l * 0.05 - t.nod) * 110 - t.nodRate * 5) * n),
    (t.nod = Math.max(-0.13, Math.min(0.13, t.nod + t.nodRate * n))),
    t.doorSide)
  ) {
    let i =
      Math.max(0.42, 1.05 - r * 0.013) +
      e.yawRate * e.speed * t.doorSide * 0.012 +
      t.sway * t.doorSide * -1.5;
    ((t.doorRate +=
      ((i - t.door) * 46 - t.doorRate * 4.2 + (Math.random() - 0.5) * Math.min(1, r / 25) * 150) * n),
      (t.door += t.doorRate * n),
      (t.door > 1.3 || t.door < 0.12) &&
        ((t.door = Math.min(1.3, Math.max(0.12, t.door))), (t.doorRate *= -0.4)));
  }
  let h = gD(e, t, r, n);
  ((t.openRate += ((e.reading - t.open) * 42 - t.openRate * 9.5) * n),
    (t.open = Math.max(0, Math.min(1.06, t.open + t.openRate * n))));
  let g = Math.max(0, Math.min(1, 1 - (e.distance - 15) / 130));
  t.cups = (t.cups + (2 + r * 0.12 + g * g * 26) * Math.min(1, t.open) * n) % (Math.PI * 2);
  let _ = Math.min(1, n * 6),
    v = h - t.headTurn;
  ((t.headTurn += (v - Math.PI * 2 * Math.round(v / (Math.PI * 2))) * _ * t.open),
    t.open < 0.15 && (t.headTurn = 0),
    (t.headTip += (Math.atan2(26, Math.max(12, e.distance)) * t.open - t.headTip) * _),
    (t.mode = e.mode),
    (t.shovedAge = e.shovedAge),
    (t.slamAge = e.slamAge));
}
var CD = (e) => lD.get(e)?.drawn,
  wD = (e) => (lD.get(e.entity)?.isBare ? void 0 : iD(e)),
  TD = (e) => lD.get(e)?.hop ?? 0,
  ED = Promise.resolve();
function eO(e) {
  let t = new ps(),
    n = tD(e),
    r = { grime: T8(), numbers: e ? n.texture : EE(), words: n.texture },
    i = bE(),
    a = [],
    o = (n, r, o, s = 0, c = 1, l) => {
      let u = Sw(t, n, l || e ? r : vv(r), i, o, s, c, l?.materials);
      return (a.push(u), u);
    },
    s = {},
    c = {},
    l,
    u,
    d = xE.whole,
    f = e
      ? E8(new URL(new URL(`./assets/plain-KxuDhI2K.bin`, import.meta.url).href, `` + import.meta.url).href)
      : void 0,
    p = S8(rD),
    m = e ? sE() : void 0;
  (m && t.add(m.mesh),
    (ED = Promise.all([
      ...Object.keys(nD).map(async (e) => {
        let { model: t, lines: n, fit: i } = nD[e],
          a = { ...r, lines: C8(n) },
          { meshes: l, neck: u, mast: d } = await S8(t),
          { skin: m, parts: h, far: g, inner: _, glass: v } = l,
          y = await f;
        if (y) {
          let n = (await p).meshes.far;
          if (!m || !g || !_ || !v || !n)
            throw Error(`${t} lacks a mesh. Build it again with model/build.py.`);
          let r = d ?? e1,
            s = (t) => [
              y(`${e}.skin.${t}`, m, n1.skin),
              y(`${e}.far.${t}`, g, n1.bolted),
              y(`${e}.inner.${t}`, _, n1.bolted),
              y(`${e}.glass.${t}`, v, n1.pane),
              ...[0, 1, 2, 3].map((e) => y(`wheel.far.${t}`, n, n1.wheel + e)),
            ],
            [l, u] = (await g0(`join`, [s(`near`), s(`small`)], i, r)) ?? [];
          if (!l || !u) throw Error(`${t} was not joined.`);
          aD[e] = d;
          let f = Sv(oE(a, r)),
            h = o(rE(l), f, !1);
          c[e] = { near: h, small: o(rE(u), f, !1, 0, 1, h) };
          return;
        }
        let b = tE(u ?? [0, 0, 0]),
          x = tE(d ?? e1);
        if (((aD[e] = d), !m || !h || !g || !_ || !v))
          throw Error(`${t} lacks a mesh. Build it again with model/build.py.`);
        let S = TT(a, b, x, i),
          C = o(m, wT(a, b, x, i), !0);
        s[e] = {
          skin: C,
          farSkin: C,
          close: o(h, S, !0),
          far: o(g, S, !0),
          inner: o(_, S, !1),
          glass: o(v, ET(a, b, x, i), !1, 22),
        };
      }),
      p.then(({ meshes: t }) => {
        if (e) return;
        let { wheel: n, far: i } = t;
        if (!n || !i) throw Error(`wheel.bin lacks a mesh. Build it again with model/build.py.`);
        let a = new _s(
          new Float32Array(48).map((e, t) => t % 4),
          1,
        );
        for (let e of [n, i]) e.setAttribute(`wheel`, a);
        let s = eE({ ...r, lines: r.grime });
        ((l = o(n, s, !0, 0, 4)), (u = o(i, s, !0, 0, 4, l)));
      }),
    ]).then(
      () => void 0,
      (e) => console.error(`A car's file did not load.`, e),
    )));
  let h = new Es({ transparent: !0, depthWrite: !1 }),
    g = new _s(new Float32Array(12), 1);
  (g.setUsage(ex), (h.colorNode = J(0.004, 0.004, 0.005)));
  let _ = z(tl(Su().sub(0.5)).mul(q(3.1, 5.3)).sub(q(0.55, 1.6)), 0),
    v = Su().sub(0.5).mul(q(3.1, 5.3)),
    y = R(q(tl(v.x).sub(T_), tl(v.y.add((C_ + w_) / 2)).sub((w_ - C_) / 2)).div(q(0.24, 0.38)));
  ((h.opacityNode = z(W(e ? 1.05 : 0.85, 0, R(_)).mul(e ? 0.92 : 0.8), W(1, 0.25, y).mul(0.93)).mul(yl(g))),
    (h.fog = !1),
    (h.polygonOffset = !0),
    (h.polygonOffsetFactor = -2),
    (h.polygonOffsetUnits = -8));
  let b = new sc(3.1, 5.3);
  b.rotateX(-Math.PI / 2);
  let x = new ys(b, h, 12);
  (x.instanceMatrix.setUsage(ex), (x.frustumCulled = !1), (x.renderOrder = 1));
  let S = _E(),
    C = xw();
  t.add(yS, x, p7, _9, S.mesh, oS.mesh, C.group);
  let w = new xc(),
    T = new ws(),
    E = new ws(),
    D = new ws(),
    O = new xc(),
    k = new xc(1, 1, 1),
    A = new uc(),
    j = new uc(),
    ee = new xc(1, 0, 0),
    te = new xc(0, 1, 0),
    ne = new xc(0, 0, 1),
    M = new uc(),
    re = new uc(),
    N = new uc().setFromAxisAngle(te, Math.PI),
    ie = new xc().setScalar(x_ / S_),
    ae = (e, t, n) => {
      let r = n.elements;
      for (let n = 0; n < 3; n++) fC(e, t + n).set(r[n] ?? 0, r[n + 4] ?? 0, r[n + 8] ?? 0, r[n + 12] ?? 0);
    };
  return {
    object: t,
    setLevel(e) {
      ((d = xE[e]),
        (function (e) {
          n5 = e;
        })(d.soil));
    },
    update() {
      let { cars: t, mine: r } = P,
        i = P.delta;
      r
        ? (O.copy(r.position), (O.y += 0.9), yE.value.set(O.x, O.y, O.z, O.distanceTo(Y.eye.value)))
        : (yE.value.w = 0);
      let o = Math.min(12, t.length);
      ((oT += i), ++aT < rT || oT < (tT ? eT : Ew) || ((aT = oT = 0), (iT.textureNeedsUpdate = !0)));
      for (let e of a) e.begin();
      (S.begin(),
        C.begin(),
        m?.begin(),
        vD.set(0, 0, 0),
        r && vD.copy(r.position).sub(Y.eye.value).normalize(),
        (yD.length = 0));
      for (let e = 0; e < o; e++)
        (yD.push(e), (bD[e] = t[e]?.position.distanceToSquared(Y.eye.value) ?? 0));
      yD.sort((e, t) => (bD[e] ?? 0) - (bD[t] ?? 0));
      for (let r of yD) {
        let a = t[r];
        if (!a) continue;
        let o = lD.get(a.entity);
        (o || ((o = cD(0.5)), (o.seed = NaN), lD.set(a.entity, o)),
          SD(a, o, i),
          M.copy(a.rotation),
          a.mode === na.Ground &&
            M.multiply(A.setFromAxisAngle(ne, o.sway)).multiply(A.setFromAxisAngle(ee, o.nod)),
          a.isTumbling && !o.ride.isDown && (o.isFalling = !0),
          s8(a, o.ride, M, o.heave + o.hop, i, T) && (hD(a, o, o.isFalling), (o.isFalling = !1)),
          o.drawn.copy(T),
          ae(r, oC.Body, T));
        let { x: f, z: p } = a.position,
          h = o.ride.ground;
        (w.set(ga(f - 1, p) - ga(f + 1, p), 2, ga(f, p - 1) - ga(f, p + 1)).normalize(),
          A.setFromUnitVectors(te, w).multiply(j.setFromAxisAngle(te, a.yaw)),
          O.set(f, h + 0.05, p),
          E.compose(O, A, k),
          x.setMatrixAt(r, E),
          g.setX(r, Math.max(0, 1 - Math.max(0, a.position.y - h - 0.1) / 2.4)));
        let _ = vE[a.paint % vE.length] ?? new os(rd(0)),
          v = Math.max(0, a.paint) % nd.length,
          y = iD(a);
        ((o.foot = aD[y] ?? e1),
          fC(r, oC.Tint).set(_.r, _.g, _.b, ea(a.paint).panel),
          a.name && n.name(v, a.name));
        let b = lw(a.entity),
          oe = +(a.slamAge < Tr.windUp + 0.2),
          se = a.isHornHeld || a.honkAge < sD;
        (fC(r, oC.Lamps).set(
          se || a.speed < a.lastSpeed - 0.05 ? 1 : 0.08 + Math.min(1, b.power) * 0.1,
          se ? 2 : +!!a.isBoosting,
          se || (oe && a.slamSide < 0) ? 1 : 0,
          se || (oe && a.slamSide > 0) ? 1 : 0,
        ),
          fC(r, oC.Hurt).set(o.front, o.rear, o.left, o.right),
          fC(r, oC.Worn).set(o.mud, 1, o.look, v),
          fC(r, oC.Loose).set(o.hangFront, o.hangRear, o.load, o.load * -0.55),
          fC(r, oC.Corner).set(...o.corners));
        let ce = vE[o.rubbedBy % vE.length] ?? _;
        (fC(r, oC.Rubbed).set(ce.r, ce.g, ce.b, o.rubbed),
          fC(r, oC.Boost).set(b.power, b.kick, Math.max(-0.3, Math.min(0.3, a.slide * -0.03)), 0),
          fC(r, oC.Mast).set(o.open, o.cups, o.headTurn, o.headTip),
          fC(r, oC.Driver).set(
            o.lean,
            o.pitch,
            Math.max(-1.5, Math.min(1.5, a.steer * -1.7)),
            o.brace * 0.16 + o.pitch * 0.5,
          ),
          _D.copy(a.position).sub(Y.eye.value));
        let le = _D.dot(vD) > -20,
          ue = s[y],
          de = c[y];
        if (
          (le &&
            de &&
            (de[_D.lengthSq() < d.close ** 2 ? `near` : `small`].put(r, !a.isMine && CE(_D), !1),
            b.power + b.kick > 0 && C.put(r),
            m?.put(T, o, _)),
          le && ue)
        ) {
          let e = !a.isMine && CE(_D),
            t = _D.lengthSq(),
            n = t < d.shadow ** 2,
            i = t < d.close ** 2;
          ((i ? ue.skin : ue.farSkin).put(r, e, n),
            ue.glass.put(r, e),
            (i ? ue.close : ue.far).put(r, e, n),
            t < d.cabin ** 2 && ue.inner.put(r, e),
            (t < d.wheel ** 2 ? l : u)?.put(r, e, n),
            b.power + b.kick > 0 && C.put(r));
        }
        let { ride: fe } = o;
        (fC(r, oC.Tires).set(...fe.flats),
          fC(r, oC.Broken).set(o.door * o.doorSide, +!!o.isPaneOut, +!!o.isBare, fe.blur),
          A.setFromAxisAngle(ee, -fe.turned));
        for (let t = 0; t < 4; t++) {
          (j.setFromAxisAngle(te, t < 2 ? -a.steer * 0.45 : 0).multiply(A), t % 2 == 0 && j.multiply(N));
          let n = o.corners[t] ?? 0;
          (n > 0.1 &&
            j.premultiply(
              re.setFromAxisAngle(ne, (t % 2 ? 1 : -1) * n * (0.17 + Math.sin(fe.turned) * 0.05)),
            ),
            E.compose(c8(fe, t, O), j, ie),
            D.multiplyMatrices(T, E),
            ae(r, oC.Wheels + t * 3, D),
            le &&
              !e &&
              a.mode === na.Ground &&
              _D.lengthSq() < 3600 &&
              S.put(D, a.yaw + (t < 2 ? -a.steer * 0.45 : 0), a.speed));
        }
      }
      if (((g.needsUpdate = !0), (x.count = o), (x.instanceMatrix.needsUpdate = !0), hx() && o < 11)) {
        for (let e of a) (e.put(11, !1), e.put(11, !0));
        C.put(11);
      }
      for (let e of a) e.flush();
      (S.flush(), C.flush(), m?.flush());
    },
    dispose() {
      for (let e of a) e.dispose();
      b.dispose();
    },
  };
}
var tO = new To(),
  nO = new To(),
  rO = new To(),
  iO = new WeakMap(),
  aO = new ao(),
  oO = (e) => (Math.random() - 0.5) * 2 * e,
  sO = { x: 0, y: 0, z: 0 };
function cO(e, t) {
  let n = Math.hypot(e.velocity.x, e.velocity.z);
  if (e.mode !== na.Ground || n < 5) return t;
  let r = Cr(e.position.x, e.position.z),
    i = Math.min(1, Math.abs(e.slide) / 9),
    a = (r ? 48 : 34) * Math.min(1, n / 30) * (1 + lw(e.entity).power * 0.9) + i * 40;
  ((t += a * P.delta),
    nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)),
    rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)));
  let o = Sx(e.position.x, e.position.z);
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
      wx(tO.x, ga(tO.x, tO.z), tO.z, sO, i, o));
  return t;
}
function lO(e, t) {
  let n = Math.hypot(e.velocity.x, e.velocity.z);
  if (e.mode !== na.Ground || n < 6 || (P.mine && e.position.distanceToSquared(P.mine.position) > 8100))
    return 0;
  let r = Math.max(0, 1 - e.landedAge / 1.3),
    i = Math.max(Math.min(1, Math.max(0, (Math.abs(e.slide) - 2.5) / 9)), e.isDrifting ? 0.6 : 0),
    a = lw(e.entity).power * 0.42,
    o = Math.max(r, i * 0.75, a);
  if ((t += (o * 130 + r * 130 + Math.max(0, n - 14) * 0.35) * P.delta) < 1) return t;
  let s = Math.cos(e.yaw),
    c = Math.sin(e.yaw),
    l = Sx(e.position.x, e.position.z);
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
function uO(e, t, n, r, i, a) {
  let o = ga(e, n);
  for (let s = 0; s < i; s++) {
    let i = 0.35 + Math.random() * 0.8;
    oS.add(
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
function dO(e) {
  let {
      corner: t,
      much: n,
      age: r,
      isHung: i,
    } = (function (e) {
      let t = lD.get(e);
      return {
        corner: t?.bent ?? 0,
        much: t?.corners[t.bent] ?? 0,
        age: t?.bentAge ?? 99,
        isHung: !!t?.hangRear,
      };
    })(e.entity),
    a = Math.hypot(e.velocity.x, e.velocity.z);
  if (r > 2.6 || n <= 0 || e.mode !== na.Ground || a < 8) return;
  let o = 1 - r / 2.6,
    s = t % 2 ? 0.92 : -0.92,
    c = (t) => {
      tO.set(
        e.position.x + Math.cos(e.yaw) * s + Math.sin(e.yaw) * t,
        e.position.y,
        e.position.z - Math.sin(e.yaw) * s + Math.cos(e.yaw) * t,
      );
    };
  (Math.random() < P.delta * 46 * (0.35 + o) &&
    (c((t > 1 ? 1.32 : -1.36) + 0.35), r9(tO.x, tO.y + 0.75, tO.z, e.velocity, o)),
    t < 2 ||
      !i ||
      r > 1.6 ||
      !Cr(e.position.x, e.position.z) ||
      Math.random() > P.delta * 80 ||
      (c(2.15), uO(tO.x, tO.y, tO.z, e, 2, 2)));
}
var fO = new To(),
  pO = { x: 0, y: 0, z: 0 };
function mO(e, t) {
  let n = lw(e.entity);
  if (n.power + n.kick <= 0) return 0;
  let r = CD(e.entity);
  if (!r) return 0;
  (nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)), rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)));
  let i = ga(e.position.x, e.position.z),
    a = (t) => {
      for (let [n, a, o] of rw) {
        fO.set(n, a, o + 0.1).applyMatrix4(r);
        for (let n = 0; n < 11 * t; n++) {
          let t = 3 + Math.random() ** 2 * 13;
          oS.add(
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
  let o = e.mode === na.Ground;
  if (n.isPressed && o) {
    let t = Sx(e.position.x, e.position.z);
    for (let n of [-0.88, 0.88])
      (tO.copy(e.position).addScaledVector(rO, n).addScaledVector(nO, 1.5),
        w7(
          tO.x,
          ga(tO.x, tO.z),
          tO.z,
          e.velocity,
          nO,
          { x: rO.x * Math.sign(n), z: rO.z * Math.sign(n) },
          t,
        ));
  }
  for (t += P.delta * n.power * 78; t >= 1;) {
    t--;
    let n = Math.random(),
      [a, s, c] = rw[Math.random() < 0.5 ? 0 : 1];
    if (n < 0.24) {
      fO.set(a, s, c + 0.3).applyMatrix4(r);
      let t = 2 + Math.random() ** 2 * 11;
      oS.add(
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
        e9(tO.x, i, tO.z, pO, Sx(tO.x, tO.z)));
    }
  }
  return t;
}
var Q = { x: 0, y: 0, z: 0, nx: 0, nz: 0, bx: 0, bz: 0, long: 0, ground: 0, gap: 0 },
  hO = { x: 0, z: 0 };
function gO({ position: e, yaw: t }) {
  let n = Math.cos(t),
    r = Math.sin(t),
    i = hO.x - e.x,
    a = hO.z - e.z,
    o = Math.max(-mn, Math.min(mn, i * n - a * r)),
    s = Math.max(-_a, Math.min(_a, i * r + a * n));
  ((hO.x = e.x + o * n + s * r), (hO.z = e.z - o * r + s * n));
}
var _O = { x: 0, z: 0, yaw: 0 },
  vO = { x: 0, z: 0, yaw: 0 };
function yO(e, t) {
  (Object.assign(_O, { x: e.position.x, z: e.position.z, yaw: e.yaw }),
    Object.assign(vO, { x: t.position.x, z: t.position.z, yaw: t.yaw }),
    (Q.gap = -wn(_O, vO)),
    (Q.nx = _r.x),
    (Q.nz = _r.z));
  let n = Math.hypot(_O.x - vO.x, _O.z - vO.z);
  ((hO.x = (_O.x + vO.x) / 2), (hO.z = (_O.z + vO.z) / 2));
  for (let n = 0; n < 3; n++) (gO(t), (Q.x = hO.x), (Q.z = hO.z), gO(e));
  ((Q.x = (Q.x + hO.x) / 2),
    (Q.z = (Q.z + hO.z) / 2),
    (Q.y = Math.min(e.position.y, t.position.y)),
    (Q.ground = ga(Q.x, Q.z)));
  let r = e.velocity.x * Q.nz - e.velocity.z * Q.nx > 0 ? 1 : -1;
  return (
    (Q.bx = -Q.nz * r),
    (Q.bz = Q.nx * r),
    (Q.long = 0.35 + Math.abs(Q.bx * Math.sin(t.yaw) + Q.bz * Math.cos(t.yaw)) * 1.15),
    n
  );
}
function bO(e, t) {
  for (let n = 0; n < t; n++) {
    let t = Math.random(),
      n = t < 0.28,
      r = t > 0.72,
      i = n || r ? oO(Q.long) : Q.long * (0.75 + Math.random() * 0.35),
      a = 2 + Math.random() ** 1.4 * 17,
      o = oO(0.22) * a + oO(1.6);
    oS.add(
      Q.x + Q.bx * i + Q.nx * oO(0.08),
      Q.y + (n ? 1.02 : r ? 0.42 : 0.5 + Math.random() * 0.5),
      Q.z + Q.bz * i + Q.nz * oO(0.08),
      e.velocity.x * 0.9 + Q.bx * a + Q.nx * o,
      n ? 1 + Math.random() ** 2 * 6 : r ? -1 - Math.random() * 2 : oO(1.4) + Math.random() ** 3 * 4,
      e.velocity.z * 0.9 + Q.bz * a + Q.nz * o,
      0.08 + Math.random() ** 2.2 * 0.5,
      0.55 + Math.random() ** 2 * 0.9,
      0.008 + Math.random() ** 3 * 0.014,
      Q.ground,
    );
  }
}
function xO(e) {
  for (let t = 0; t < 150; t++) {
    let t = oO(Q.long),
      n = oO(1.45),
      r = 4 + Math.random() ** 1.6 * 13,
      i = Math.sin(n) * r,
      a = oO(2.6);
    oS.add(
      Q.x + Q.bx * t,
      Q.y + 0.75 + Math.random() * 0.45,
      Q.z + Q.bz * t,
      e.velocity.x * 0.95 + Q.bx * i + Q.nx * a,
      1 + Math.cos(n) * r * 0.75,
      e.velocity.z * 0.95 + Q.bz * i + Q.nz * a,
      0.12 + Math.random() ** 1.5 * 0.5,
      1.4 + Math.random() * 1.2,
      0.018 + Math.random() ** 2 * 0.03,
      Q.ground,
    );
  }
}
function SO(e) {
  let t = P.cars.find((t) => t.seat === e.shovedBy);
  t &&
    (yO(e, t),
    Q.gap < 1 && (bO(e, 70), xO(e), uS(Q.x, Q.y + 0.85, Q.z, Q.bx, Q.bz, Q.long, 14, !0)),
    b7(Q, e.velocity),
    aO.set(rd(t.paint)),
    _7(Q.x, Q.y + 0.75, Q.z, e.velocity, Q, [aO.r, aO.g, aO.b]),
    aO.set(rd(e.paint)),
    _7(Q.x, Q.y + 0.75, Q.z, e.velocity, Q, [aO.r, aO.g, aO.b]),
    v7(wD(e), e, Q, [aO.r, aO.g, aO.b]),
    x7(Q, Q.y, e.velocity, e),
    x7(Q, Q.y, t.velocity, t),
    C7(e, Q, 1));
}
function CO(e, t) {
  (yO(e, t), bO(e, 50), C7(e, Q, 0.6));
}
function wO(e, t) {
  for (let n = 0; n < 6 * t; n++) {
    let n = Math.random() * Math.PI * 2;
    fx(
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
var TO = 99,
  EO = (e) => 0.85 * Math.min(1, 0.4 + e * 8) * Math.min(1, (1.1 - e) * 2.5);
function ek() {
  let e = 4900,
    t = b2.camera?.position;
  if (((ox.value.w = 0), (TO += P.delta), t)) {
    if (P.mine && TO < 1.1) {
      let { x: n, y: r, z: i } = P.mine.position;
      ((e = P.mine.position.distanceToSquared(t)), ox.value.set(n, r + 0.8, i, EO(TO)));
    }
    for (let n of P.cars) {
      let r = iO.get(n)?.hitSeen ?? 99,
        i = r < 1.1 ? P.cars.find((e) => e.seat === n.shovedBy) : void 0;
      if (!i) continue;
      let a = n.position.distanceToSquared(t);
      a > e ||
        ((e = a), tO.lerpVectors(n.position, i.position, 0.5), ox.value.set(tO.x, tO.y + 0.8, tO.z, EO(r)));
    }
  }
}
function tk() {
  ((ix.value += P.delta), P.mine && ax.value.copy(P.mine.position).setY(P.mine.position.y + 0.8), ek());
  for (let e of P.cars) {
    let t = iO.get(e);
    for (
      t ||
        ((t = {
          isTumbling: !1,
          isRolling: !1,
          mode: e.mode,
          shovedAge: 99,
          slamAge: 99,
          debt: 0,
          torn: 0,
          rush: 0,
          slid: 0,
          hitSeen: 99,
          honkedAt: e.honkedAt,
          paint: e.paint,
          body: e.body,
        }),
        iO.set(e, t)),
        t.debt = cO(e, t.debt),
        t.torn = lO(e, t.torn),
        t.slid += wS(e) * P.delta * 150;
      t.slid >= 1;
      t.slid--
    ) {
      let t = Math.random() * P.delta;
      (tO
        .set(e.position.x - e.velocity.x * t, 0, e.position.z - e.velocity.z * t)
        .addScaledVector(rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)), Math.random() < 0.5 ? -0.88 : 0.88)
        .addScaledVector(nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)), 1.4),
        n9(tO.x, ga(tO.x, tO.z), tO.z, sO, wS(e), Sx(tO.x, tO.z)));
    }
    if (
      ((t.rush = mO(e, t.rush)),
      dO(e),
      (t.hitSeen += P.delta),
      e.shovedAge >= 0 && e.shovedAge < 0.5 && t.shovedAge > e.shovedAge + 0.05)
    ) {
      t.hitSeen = 0;
      let n = P.cars.find((t) => t.seat === e.shovedBy);
      (SO(e),
        e.isRolling && n
          ? (CO(e, n), gm({ kind: pm.Clashed, seat: n.seat, by: e.seat }))
          : gm({ kind: pm.Slammed, seat: e.seat, by: e.shovedBy }));
    }
    if (t.hitSeen > 0 && t.hitSeen < 0.24) {
      let n = P.cars.find((t) => t.seat === e.shovedBy);
      n &&
        yO(e, n) < 3.4 &&
        (bO(e, Math.min(6, Math.round(P.delta * 190))),
        uS(Q.x, Q.y + 0.75, Q.z, Q.bx, Q.bz, Q.long, t.hitSeen < 0.1 ? 2.6 : 1.1, !1));
    }
    if (
      e.contactAge === 0 &&
      e.contactSpeed > 5 &&
      e.seat < e.contactSeat &&
      Math.min(e.blowAge, e.struckAge) > 0.3
    ) {
      let t = P.cars.find((t) => t.seat === e.contactSeat);
      t &&
        (yO(e, t),
        bO(e, Math.min(30, Math.round(e.contactSpeed * 2))),
        uS(Q.x, Q.y + 0.75, Q.z, Q.bx, Q.bz, Q.long, Math.min(2.6, e.contactSpeed * 0.2), !0));
    }
    if (
      (e.honkedAt > t.honkedAt &&
        !rp(e.honkedAt, t.honkedAt) &&
        ((t.honkedAt = e.honkedAt), e.honkAge < 1 && gm({ kind: pm.Honked, seat: e.seat, by: e.seat })),
      (e.paint !== t.paint || e.body !== t.body) &&
        ((t.paint = e.paint), (t.body = e.body), gm({ kind: pm.Changed, seat: e.seat, by: e.seat })),
      e.slamAge < Tr.windUp &&
        t.slamAge > e.slamAge + 0.05 &&
        gm({ kind: pm.WindUp, seat: e.seat, by: e.seat }),
      e.mode === na.Lifted &&
        t.mode !== na.Lifted &&
        (wO(e, 1.6), gm({ kind: pm.Lifted, seat: e.seat, by: e.shovedAge < 3 ? e.shovedBy : -1 })),
      e.mode === na.Ground &&
        t.mode !== na.Ground &&
        t.isTumbling &&
        gm({ kind: pm.Landed, seat: e.seat, by: -1 }),
      e.mode === na.Lifted)
    ) {
      let t = Math.max(0, 1 - e.modeAge / 1.5);
      for (let n = 0; n < 3; n++) {
        if (Math.random() > t * Math.min(1, P.delta * 75)) continue;
        let n = Math.random();
        fx(
          e.position.x - e.velocity.x * P.delta * n + oO(1.2),
          e.position.y + 0.3 + oO(0.6),
          e.position.z - e.velocity.z * P.delta * n + oO(1.6),
          e.velocity.x * 0.35 + oO(2.5),
          e.velocity.y * 0.25 - 1.5,
          e.velocity.z * 0.35 + oO(2.5),
          0.9 + Math.random() * 0.8,
          1.3 + Math.random(),
          0.22 + t * 0.3,
          0.25,
          0.5,
        );
      }
    }
    ((t.mode = e.mode),
      (t.isTumbling = e.isTumbling),
      (t.isRolling = e.isRolling),
      (t.shovedAge = e.shovedAge),
      (t.slamAge = e.slamAge));
  }
  for (let { car: e, x: t, y: n, z: r, hard: i, lost: a } of mD)
    (m7(t, n, r, e.velocity, i),
      e.isMine && i > 0.35 && (TO = 0),
      tS(e, i),
      i > 0.35 && Cr(t, r) && uO(t, n, r, e, 110 * i, 9),
      a && g7(a, e.position.x, e.position.y, e.position.z, e.velocity));
  mD.length = 0;
  for (let { car: e, side: t, isPane: n } of uD) o9(e, t, n);
  uD.length = 0;
  for (let { car: e, corner: t } of dD) a9(e, t);
  ((dD.length = 0),
    nS(P.delta, TD),
    TS(),
    (function (e) {
      for (let t of f7) t.step(e);
      (d7(ti.isBare), f5.flush(), p5.flush());
    })(P.delta),
    fS(P.delta),
    cx.flush(),
    lx.flush());
}
var nk = (e, t, n) => {
    let r = ll(n),
      i = U(n);
    return e
      .mul(r)
      .add(ul(t, e).mul(i))
      .add(t.mul(I(t, e)).mul(r.oneMinus()));
  },
  rk = (e) => V(J(U(e.mul(91)), ll(e.mul(57)), U(e.mul(33).add(1))).add(0.01)),
  ik = (e, t, n, r, i) => {
    let a = V(J(t.z, 0, t.x.negate())),
      o = V(t.add(J(0, 1, 0).mul(r)).add(a.mul(i))),
      s = V(ul(J(0, 1, 0), o)),
      c = ul(o, s),
      l = ll(n),
      u = U(n);
    return s
      .mul(e.x.mul(l).sub(e.y.mul(u)))
      .add(c.mul(e.x.mul(u).add(e.y.mul(l))))
      .add(o.mul(e.z));
  },
  ak = 0.4,
  ok = 64,
  sk = Array.from({ length: ok }, () => new bc()),
  ck = xu(sk, `vec2`),
  lk = -1,
  uk = new bc(1e6, 0),
  dk = new bc();
function fk(e) {
  let { x: t, y: n } = Y.foot.value,
    r = ix.value / ak,
    i = Math.floor(r),
    a = Math.hypot(t - uk.x, n - uk.y) > 25;
  if (a) for (let e of sk) e.set(t, n);
  (!a && e > 0 ? dk.set(t - uk.x, n - uk.y).divideScalar(e) : dk.set(0, 0), uk.set(t, n));
  for (let e = Math.max(lk + 1, i - ok + 3); e <= i; e++)
    sk[e % ok]?.set(t + dk.x * (e - r) * ak, n + dk.y * (e - r) * ak);
  (sk[(i + 1) % ok]?.set(t + dk.x * (i + 1 - r) * ak, n + dk.y * (i + 1 - r) * ak), (lk = i));
}
var pk = (e) => {
    let t = z(ix.sub(F(e, 0, 20)).div(ak), 0),
      n = ml(t),
      r = (e) => ck.element(e.mod(ok).toInt());
    return B(r(n), r(n.add(1)), hl(t));
  },
  mk = (e, t, n, r, i) => {
    let a = L(i).div(L(t).add(7)),
      o = L(i).div(L(n).add(7)),
      s = F(e.div(r), 0, 1),
      c = r.mul(s.mul(s).mul(s).sub(s.mul(s).mul(s).mul(s).mul(0.5))).add(z(e.sub(r), 0));
    return a.mul(e).add(o.sub(a).mul(c));
  },
  hk = (e, t, n, r) => {
    let i = e.div(n),
      a = hl(i);
    return L(r)
      .div(L(t).add(7))
      .mul(n)
      .mul(ml(i).mul(0.8).add(a).sub(a.mul(a).mul(0.2)));
  },
  gk = (e, t, n, r) => {
    let i = F(t.div(165), 0, 1);
    return J(
      Y.foot.x.add(ll(r).mul(e)).add(Y.lean.x.mul(i)),
      t.add(n),
      Y.foot.y.add(U(r).mul(e)).add(Y.lean.y.mul(i)),
    );
  },
  _k = (e) => {
    let t = ol.xz.sub(q(Y.foot.x, Y.foot.y)),
      n = e.xz.sub(q(Y.foot.x, Y.foot.y)),
      r = z(R(t), 1),
      i = z(R(n), 1);
    return W(0.45, 0.9, I(t, n).div(r).div(i))
      .mul(W(6, 13, i))
      .mul(W(110, 70, r));
  },
  vk = (e) => {
    let t = ol.xz.sub(q(Y.foot.x, Y.foot.y)),
      n = e.xz.sub(q(Y.foot.x, Y.foot.y)),
      r = z(R(t), 1),
      i = z(R(n), 1);
    return W(-0.35, 0.92, I(t, n).div(r).div(i))
      .mul(W(4, 16, i))
      .mul(W(110, 70, r));
  },
  yk = (e) =>
    e.add(
      J(
        0,
        vk(e)
          .mul(W(16, 8, ol.y))
          .mul(15),
        0,
      ),
    );
function bk(e, t, n, r) {
  let i = mu(I(t, J(0.31, 0.87, 0.39)).add(1e-4)),
    a = t.mul(i),
    o = V(ul(a, J(U(n.mul(47)), ll(n.mul(29)).mul(0.6), ll(n.mul(71))).add(0.013))),
    s = I(e, o),
    c = z(r, 0.01),
    l = c.mul(s);
  return {
    off: e.add(o.mul(U(l).div(c).sub(s))).add(a.mul(ll(l).oneMinus().div(c))),
    facing: a
      .mul(ll(l))
      .sub(o.mul(U(l)))
      .mul(i),
  };
}
function xk(e, t, n, r, i, a, o, s = L(1), c = !1) {
  let l = n.mul(n).div(n.add(o)),
    u = t.y.add(hu(t.y.mul(t.y).add(z(e.w, 0).mul(30)))).div(15),
    d = Cl(l, u),
    f = e.xyz
      .add(J(t.x, 0, t.z).mul(d.mul(L(1).sub(F(d.mul(0.12), 0, 0.6)))))
      .add(J(0, t.y.mul(d).sub(d.mul(d).mul(7.5)), 0)),
    p = e.xz.sub(pk(n)),
    m = F(l.div(a), 0, 1),
    h = z(R(p), 6),
    g = L(15).add(r.mul(25)),
    _ = B(h, g, W(0, 0.45, m)),
    v = p.y.atan(p.x).add(mk(l, h, g, L(a).mul(0.45), L(33).mul(s))),
    y = gk(_, m.mul(m).mul(t.y.mul(3).add(34)).add(m.mul(t.y)), e.y, v),
    b = e.xyz.add(J(t.x, t.y.mul(0.5), t.z).mul(l.mul(0.6))),
    x = B(b, yk(y), W(0, 0.8, l)),
    S = L(1).add(r.mul(2.2)).mul(s),
    C = t.xz.div(z(R(t.xz), 0.1));
  return {
    way: V(B(J(C.x, 0, C.y), J(U(v).negate(), 0.16, ll(v)), i)),
    place: B(f, x, i),
    turned: B(d.mul(S.mul(1.8)), l.mul(S), i),
    rest: W(u.mul(0.86), u.add(0.2), l).mul(L(1).sub(i)),
    kept: B(c ? L(1) : W(26, 21, n), W(1, 0.8, m), i),
  };
}
function Sk(e, t, n) {
  let r = dl(iu),
    i = fl(iu),
    a = dl(t),
    o = fl(t),
    s = ul(i, e).mul(a.x).add(ul(e, r).mul(o.x)),
    c = ul(i, e).mul(a.y).add(ul(e, r).mul(o.y)),
    l = z(z(I(s, s), I(c, c)), 1e-12),
    u = L(1).div(hu(l));
  return V(e.add(s.mul(u).mul(n.x)).add(c.mul(u).mul(n.y)));
}
var $ = (function (e) {
    return (
      (e[(e.Plain = 0)] = `Plain`),
      (e[(e.Boards = 1)] = `Boards`),
      (e[(e.Siding = 2)] = `Siding`),
      (e[(e.Tin = 3)] = `Tin`),
      (e[(e.Rust = 4)] = `Rust`),
      (e[(e.Shingles = 5)] = `Shingles`),
      (e[(e.Brick = 6)] = `Brick`),
      (e[(e.Bark = 7)] = `Bark`),
      (e[(e.Glass = 8)] = `Glass`),
      (e[(e.Lit = 9)] = `Lit`),
      (e[(e.Cloth = 10)] = `Cloth`),
      (e[(e.Straw = 11)] = `Straw`),
      (e[(e.Sail = 12)] = `Sail`),
      (e[(e.Leaf = 13)] = `Leaf`),
      (e[(e.Timber = 14)] = `Timber`),
      (e[(e.TornBoards = 15)] = `TornBoards`),
      (e[(e.TornSiding = 16)] = `TornSiding`),
      e
    );
  })({}),
  Ck = new To(),
  wk = new To(),
  Tk = new To(),
  Ek = new To(),
  eA = new go(),
  tA = new lo();
function nA(e) {
  let t = Object.entries(e.attributes).map(([e, t]) => ({ name: e, size: t.itemSize, from: t.array })),
    n = e.getAttribute(`position`).count,
    r = t.reduce((e, { size: t }) => e + t, 0),
    i = new Int32Array(n * r),
    a = 0;
  for (let { size: e, from: o } of t)
    for (let t = 0; t < e; t++, a++)
      for (let s = 0, c = a; s < n; s++, c += r) i[c] = Math.round(o[s * e + t] * 1e4);
  let o = new Int32Array(2 ** Math.ceil(Math.log2(n * 2 + 2))),
    s = o.length - 1,
    c = new Int32Array(n),
    l = new Uint32Array(n),
    u = 0;
  for (let e = 0, t = 0; e < n; e++, t += r) {
    let n = 17;
    for (let e = 0; e < r; e++) ((n = Math.imul(n ^ i[t + e], 16777619)), (n ^= n >>> 15));
    let a = n & s;
    for (; o[a]; a = (a + 1) & s) {
      let e = c[o[a] - 1] * r,
        n = 0;
      for (; n < r && i[e + n] === i[t + n];) n++;
      if (n === r) break;
    }
    (o[a] || ((c[u++] = e), (o[a] = u)), (l[e] = o[a] - 1));
  }
  let d = new ro();
  for (let { name: e, size: n, from: r } of t) {
    let t = new Float32Array(u * n);
    for (let e = 0, i = 0; e < u; e++) for (let a = 0; a < n; a++) t[i++] = r[c[e] * n + a];
    d.setAttribute(e, new no(t, n));
  }
  return (d.setIndex(new no(u <= 65535 ? new Uint16Array(l) : l, 1)), d);
}
var rA = class {
    at = [];
    facing = [];
    uv = [];
    tint = [];
    pivot = [];
    middle = [0, 0, 0, 9];
    state;
    isFar;
    constructor(e = 7, t = !1) {
      ((this.isFar = t), (this.state = e));
    }
    random() {
      return ((this.state = (this.state * 16807) % 0x7fffffff), this.state / 0x7fffffff);
    }
    any(e) {
      return (this.random() - 0.5) * 2 * e;
    }
    piece(e, t, n, r) {
      return ((this.middle = [e, t, n, r]), this);
    }
    corner(e, t, n, r, i, a, o, s, c, l) {
      (this.at.push(e, t, n),
        this.facing.push(r, i, a),
        this.uv.push(o, s),
        this.tint.push(c[0], c[1], c[2], l));
      let { middle: u } = this;
      this.pivot.push(u[0], u[1], u[2], u[3]);
    }
    face(e, t, n, r = !1) {
      let [i, a, o] = e;
      if (i && a && o) {
        (Ck.set(i[0], i[1], i[2]),
          wk.set(a[0], a[1], a[2]).sub(Ck),
          Tk.set(o[0], o[1], o[2]).sub(Ck),
          Ek.crossVectors(wk, Tk).normalize());
        for (let a = 1; a < e.length - 1; a++) {
          let o = e[a],
            s = e[a + 1];
          if (o && s) {
            for (let e of [i, o, s]) this.corner(e[0], e[1], e[2], Ek.x, Ek.y, Ek.z, e[3], e[4], t, n);
            if (r)
              for (let e of [i, s, o]) this.corner(e[0], e[1], e[2], -Ek.x, -Ek.y, -Ek.z, e[3], e[4], t, n);
          }
        }
      }
    }
    box(e, t, n, r, i, a, o, s = 0, c = [0, 0, 0], l = e >= t && e >= n ? 0 : t >= n ? 1 : 2) {
      let u = this.random() * 4,
        d = this.random() * 4;
      eA.makeRotationFromEuler(tA.set(c[0], c[1], c[2]));
      let f = [e / 2, t / 2, n / 2];
      for (let e = 0; e < 3; e++)
        for (let t of [-1, 1]) {
          let n = (e + 1) % 3,
            c = (e + 2) % 3,
            p = [0, 0, 0];
          ((p[e] = t), Ek.set(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0).applyMatrix4(eA));
          let m =
            t > 0
              ? [
                  [-1, -1],
                  [1, -1],
                  [1, 1],
                  [-1, -1],
                  [1, 1],
                  [-1, 1],
                ]
              : [
                  [-1, -1],
                  [1, 1],
                  [1, -1],
                  [-1, -1],
                  [-1, 1],
                  [1, 1],
                ];
          for (let [p = 0, h = 0] of m) {
            let m = [0, 0, 0];
            ((m[e] = t * f[e]), (m[n] = p * f[n]), (m[c] = h * f[c]));
            let g = n === l,
              _ = g ? m[c] : m[n],
              v = g ? m[n] : m[c];
            (Ck.set(m[0] ?? 0, m[1] ?? 0, m[2] ?? 0).applyMatrix4(eA),
              this.corner(
                Ck.x + r,
                Ck.y + i,
                Ck.z + a,
                Ek.x,
                Ek.y,
                Ek.z,
                (_ ?? 0) + u,
                (v ?? 0) + d,
                o,
                s,
              ));
          }
        }
      return this;
    }
    rod(e, t, n, r, i, a, o = 0, s = !1) {
      let c = new To(t[0] - e[0], t[1] - e[1], t[2] - e[2]),
        l = c.length();
      c.normalize();
      let u = new To(+(Math.abs(c.y) > 0.9), Math.abs(c.y) > 0.9 ? 0 : 1, 0).cross(c).normalize(),
        d = new To().crossVectors(c, u),
        f = (e, t, n) => {
          let r = (e / i) * Math.PI * 2,
            a = u.x * Math.cos(r) + d.x * Math.sin(r),
            o = u.y * Math.cos(r) + d.y * Math.sin(r),
            s = u.z * Math.cos(r) + d.z * Math.sin(r);
          return { x: n[0] + a * t, y: n[1] + o * t, z: n[2] + s * t, ox: a, oy: o, oz: s };
        };
      for (let u = 0; u < i; u++) {
        let d = (u / i) * n * 6.28,
          p = ((u + 1) / i) * n * 6.28,
          m = f(u, n, e),
          h = f(u + 1, n, e),
          g = f(u + 1, r, t),
          _ = f(u, r, t);
        for (let [e, t, n] of [
          [m, d, 0],
          [h, p, 0],
          [g, p, l],
          [m, d, 0],
          [g, p, l],
          [_, d, l],
        ])
          this.corner(e.x, e.y, e.z, e.ox, e.oy, e.oz, t, n, a, o);
        if (s) {
          for (let e of [_, g]);
          (this.corner(t[0], t[1], t[2], c.x, c.y, c.z, 0, 0, a, o),
            this.corner(_.x, _.y, _.z, c.x, c.y, c.z, _.ox * r, _.oz * r, a, o),
            this.corner(g.x, g.y, g.z, c.x, c.y, c.z, g.ox * r, g.oz * r, a, o));
        }
      }
      return this;
    }
    lathe(e, t, n, r, i, a, o, s) {
      for (let c = 0; c < e.length - 1; c++) {
        let [l, u] = e[c] ?? [0, 0],
          [d, f] = e[c + 1] ?? [0, 0],
          p = Math.hypot(d - l, f - u) || 1,
          m = -(d - l) / p,
          h = (f - u) / p;
        for (let e = 0; e < a; e++) {
          let c = r + ((i - r) * e) / a,
            p = r + ((i - r) * (e + 1)) / a,
            g = (e, r, i) =>
              this.corner(
                t + Math.cos(i) * e,
                r,
                n + Math.sin(i) * e,
                Math.cos(i) * h,
                m,
                Math.sin(i) * h,
                i * Math.max(l, d),
                r + (Math.max(l, d) - e) * 0.5,
                o,
                s,
              );
          (g(l, u, c), g(d, f, p), g(l, u, p), g(l, u, c), g(d, f, c), g(d, f, p));
        }
      }
      return this;
    }
    finish() {
      let e = new ro();
      return (
        e.setAttribute(`position`, new uo(this.at, 3)),
        e.setAttribute(`normal`, new uo(this.facing, 3)),
        e.setAttribute(`uv`, new uo(this.uv, 2)),
        e.setAttribute(`tint`, new uo(this.tint, 4)),
        e.setAttribute(`pivot`, new uo(this.pivot, 4)),
        nA(e)
      );
    }
  },
  iA = new co(null, 1, 1, bo, wo);
((iA.colorSpace = vo),
  (iA.magFilter = mo),
  (iA.minFilter = ho),
  (iA.generateMipmaps = !1),
  (iA.anisotropy = a4(16, 4)),
  (iA.flipY = !1));
var aA = g0(`leaves`).then((e) => {
    let t = e?.[0];
    t && ((iA.image = t), (iA.mipmaps = e), (iA.needsUpdate = !0));
  }),
  oA = (e) => _u(iA, e),
  sA = (e) => [(e % 4) / 4, Math.floor(e / 4) / 2],
  cA = [0.25, 0.5],
  lA = (e, t) => G(t - 0.5, e).mul(G(e, t + 0.5)),
  uA = Tc(([e]) => hl(U(e.mul(78.233).add(1.7)).mul(43758.5453))),
  dA = [
    h3.Planks,
    h3.Planks,
    h3.Siding,
    h3.Tin,
    h3.Rust,
    h3.Shingles,
    h3.Brick,
    h3.Bark,
    h3.Planks,
    h3.Planks,
    h3.Planks,
    h3.Planks,
    h3.Tin,
    h3.Bark,
    h3.Planks,
  ];
function fA(e, t, n, r, i) {
  let a = e.w.add(0.01).toVar(),
    o = y0(),
    s = dA.slice(1).reduce((e, t, n) => a.greaterThan(n + 0.5).select(L(t), e), L(dA[0] ?? 0)),
    c = lA(a, $.Bark),
    l = L(2).sub(c.mul(0.7)),
    u = T3(t.div(l), s),
    d = E3(t.div(l), s),
    f = vu(o, n.mul(J(0.21, 0.09, 0.21)).add(r)).r,
    p = vu(o, J(t.x.mul(0.45), t.y.mul(0.035).add(r), 0.3)).r,
    m = lA(a, $.Boards),
    h = G(0.5, a)
      .mul(G(a, $.Bark + 0.5))
      .add(lA(a, $.Timber))
      .add(lA(a, $.Sail)),
    g = J(0.135, 0.112, 0.09),
    _ = i.greaterThan(0.7).select(g, i.greaterThan(0.3).select(J(0.4, 0.38, 0.33), e.xyz)),
    v = B(e.xyz, _, m).mul(B(J(1), u, h)),
    y = W(0.5, 0.68, p.mul(0.6).add(f.mul(0.3)).add(u.x.mul(0.06))).mul(m);
  v = B(v, g.mul(u), y.mul(0.8));
  let b = W(0.52, 0.66, p.mul(0.6).add(f.mul(0.4))).mul(lA(a, $.Tin));
  ((v = B(v, J(0.16, 0.06, 0.025).mul(u), b.mul(0.8))),
    (v = B(v, v.mul(J(1.05, 0.62, 0.42)), lA(a, $.Rust))),
    (v = v.mul(B(L(1), B(L(0.7), L(1.12), f), h))));
  let x = lA(a, $.Straw),
    S = C3(q(t.x.mul(1.35), t.y.mul(0.42)), L(m3.Straw)).mul(
      C3(q(t.x.mul(0.52).add(t.y.mul(0.07)).add(0.31), t.y.mul(0.2)), L(m3.Straw))
        .mul(0.7)
        .add(0.3),
    ),
    C = B(
      e.xyz,
      J(I(e.xyz, J(0.4, 0.45, 0.15))).mul(J(1.1, 0.96, 0.66)),
      W(0.35, 0.65, f).mul(0.42).add(0.06),
    );
  v = B(v, C.mul(B(J(1), S, 0.9)), x);
  let w = z(lA(a, $.Tin), lA(a, $.Sail));
  return { color: v, detail: d, rust: b, isTin: w, isScanned: h, skin: a };
}
var pA = (e) => J(0.38, 0.262, 0.15).mul(T3(e.mul(q(2.2, 0.35)), L(h3.Planks))),
  mA = bu(new xc(0, -999, 0)),
  hA = (e, t) => {
    let n = mA.sub(ol),
      r = z(R(n), 0.1),
      i = n.div(r),
      a = e.sub(ol),
      o = F(I(a, i), 0, r.lessThan(40).select(r.add(2), 0));
    return W(L(t).mul(0.45), t, R(a.sub(i.mul(o))));
  },
  gA = (function (e) {
    return ((e[(e.Plain = 0)] = `Plain`), (e[(e.Leafy = 1)] = `Leafy`), (e[(e.Thin = 2)] = `Thin`), e);
  })({});
function _A(e, t = !1) {
  let n = e === 1,
    r = n || t ? new ec({ side: n ? 2 : 0 }) : new tc({ roughness: 0.9 }),
    i = rl(`tint`, `vec4`),
    a = rl(`pivot`, `vec4`),
    o = rl(`stand`, `vec4`),
    s = rl(`broke`, `vec4`),
    c = rl(`own`, `vec4`),
    l = ll(o.w),
    u = U(o.w),
    d = (e) => J(e.x.mul(l).add(e.z.mul(u)), e.y, e.z.mul(l).sub(e.x.mul(u))),
    f = uA(a.x.mul(3.1).add(a.y.mul(7.7)).add(a.z.mul(1.3)).add(c.y.mul(31))),
    p = uA(f.mul(17).add(0.3)),
    m = i.w,
    h = Y.seconds,
    g = q(Y.foot.x, Y.foot.y).sub(o.xz),
    _ = z(R(g), 1),
    v = G(5, a.w),
    y = ix.sub(s.x).sub(a.w.mul(c.w)),
    b = z(y, 0).mul(v.oneMinus()),
    x = uA(f.mul(5.7).add(0.9)),
    S = c.x,
    C = uA(c.y.mul(13.7).add(0.21)),
    w = n
      ? J(
          B(L(1.16), L(0.86), C),
          B(L(0.84), L(1.22), C),
          B(L(1.16), L(0.86), C).mul(B(L(0.86), L(1.1), uA(c.y.mul(5.3)))),
        )
      : J(1),
    T = G(0.27, a.w)
      .mul(G(a.w, 0.79))
      .mul(G(uA(a.x.mul(2.3).add(a.z.mul(5.9)).add(a.y).add(c.y.mul(47))), 0.1)),
    E = a.xyz.mul(w),
    D = n ? B(nu, J(0, a.y, 0), T).mul(w) : nu,
    O = wl;
  if (e === 2) {
    let e = R(ol.sub(o.xyz));
    D = J(D.x.mul(e.div(150).add(1).min(3.2)), D.y, D.z.mul(e.div(150).add(1).min(3.2)));
  } else if (!n) {
    let e = lA(m, $.Sail),
      t = J(0, 10.6, 0),
      n = h.mul(4.2).add(c.y.mul(9)).mul(e);
    ((D = nk(D.sub(t), J(0, 0, 1), n).add(t)), (O = nk(O, J(0, 0, 1), n)));
    let r = lA(m, $.Cloth),
      i = z(a.y.sub(D.y), 0),
      o = U(h.mul(9).add(D.x.mul(2.4)).add(D.y.mul(3)).add(c.y.mul(20)))
        .mul(0.2)
        .add(0.8);
    D = D.add(J(0, i.mul(0.45), i.mul(o)).mul(r));
    let l = z(U(h.mul(21).add(f.mul(60))), 0)
      .mul(G(0.8, p))
      .mul(W(120, 45, _))
      .mul(lA(m, $.Tin))
      .mul(0.14);
    D = D.add(J(0, l, 0));
    let u = x,
      d = W(-0.4, 0.25, y).mul(u.mul(0.62).add(0.3)),
      g = U(h.mul(u.mul(4).add(5)).add(u.mul(40)))
        .mul(0.26)
        .mul(W(0, 0.3, y))
        .mul(W(9, 4, y)),
      b = bk(D.sub(a.xyz), O, u, d.add(g).mul(v.oneMinus())),
      S = G(0.2, hl(m));
    ((D = B(D, a.xyz.add(b.off), S)), (O = B(O, b.facing, S)));
    let C = W(0.75, 1.05, ix.sub(s.x).div(c.w));
    D = D.sub(J(0, G(7.5, a.w).mul(G(a.w, 8.5)).mul(C.oneMinus()).mul(2.5), 0));
  }
  let k = d(E.mul(S)).add(o.xyz),
    A = q(g.y, g.x.negate()).div(_).add(g.div(_).mul(0.35)),
    j = s.w.mul(G(0.5, uA(f.mul(41).add(0.7)))),
    ee = s.w.sub(j),
    te = d(V(J(a.x, 0, a.z).add(0.001))),
    ne = B(L(2.6), L(6), s.w),
    M = J(
      s.y.mul(f.mul(0.6).add(0.45)).add(te.x.mul(ne)).add(p.sub(0.5).mul(5)),
      B(L(2).add(p.mul(5)), L(4).add(p.mul(8)), s.w),
      s.z.mul(f.mul(0.6).add(0.45)).add(te.z.mul(ne)).add(f.sub(0.5).mul(5)),
    ).add(J(A.x, 0, A.y).mul(j).mul(p.mul(13).add(6))),
    re = xk(
      wu(k, z(a.y.mul(S).sub(0.25), 0)),
      M,
      b,
      f,
      ee,
      L(6.5).add(f.mul(6)),
      L(0.6),
      L(0.6).add(p.mul(0.4)),
      !n,
    ),
    N = rk(f),
    ie = B(L(1), n ? W(3, 1.5, b) : W(3.6, 2, b), ee.mul(G(n ? 0.11 : 0.24, p))),
    ae = b.greaterThan(0).select(re.kept.mul(ie), 1),
    oe = re.turned.mul(G(1e-4, b)),
    se = _k(re.place)
      .mul(W(0.3, 0.8, b))
      .mul(re.rest.oneMinus())
      .mul(G(0.2, uA(f.mul(23).add(c.y)))),
    ce = b
      .greaterThan(0.05)
      .select(hA(re.place, L(n ? 13 : 11)), 1)
      .mul(se.mul(0.8).oneMinus()),
    le = d(V(J(a.x, 0, a.z).add(0.001))),
    ue = re.way.negate(),
    de = ue.xz.div(z(R(ue.xz), 0.01)),
    fe = de.x
      .mul(le.z)
      .sub(de.y.mul(le.x))
      .atan(de.x.mul(le.x).add(de.y.mul(le.z)))
      .mul(W(0, 0.9, b)),
    pe = (e) => (n ? nk(nk(e, J(0, 1, 0), fe), ue, oe.mul(0.55)) : nk(e, N, oe)),
    me = pe(d(D.sub(E).mul(S))),
    he = B(L(1), L(n ? 0.2 : 0.42), re.rest.mul(G(1e-4, b))),
    ge = re.place.add(
      me
        .mul(J(1, he, 1))
        .mul(ae)
        .mul(ce),
    );
  if (!n) {
    let t = mA.xz.sub(ol.xz),
      n = z(R(t), 0.1),
      r = k.xz.sub(ol.xz),
      i = I(r, t).div(n),
      a = R(r.sub(t.div(n).mul(F(i, 0, n)))),
      s = e === 2 ? L(1) : G(b, 1e-4).mul(G(0.5, E.y)),
      c = W(2.7, 1.7, a)
        .mul(G(i, n.sub(1.5)))
        .mul(G(0, i.add(3)))
        .mul(G(n, 40))
        .mul(s);
    ge = B(ge, J(k.x, o.y, k.z), c);
  }
  if (n) {
    let e = F(L(64).div(_), 0.14, 1.35),
      t = v.mul(lA(m, $.Leaf)),
      n = B(W(0.8, 10, nu.y), z(nu.y, 0).mul(0.16), t),
      r = U(h.mul(1.9).add(o.x.mul(0.05)).add(o.z.mul(0.04)).add(c.y.mul(6)))
        .mul(0.24)
        .add(U(h.mul(5.3).add(c.y.mul(17))).mul(0.12))
        .add(1),
      i = z(ix.sub(s.x), 0),
      l = W(0, 1, F(i, 0, a.w.mul(c.w)).div(c.w)).mul(v.oneMinus()),
      u = B(s.yz.div(z(R(s.yz), 0.01)), A, s.w),
      d = A.mul(e.mul(n).mul(r).mul(2.6)).add(u.mul(l.mul(nu.y).mul(0.62))),
      p = U(h.mul(15).add(f.mul(40)).add(nu.x.mul(3)).add(nu.y.mul(2)))
        .mul(e)
        .mul(lA(m, $.Leaf))
        .mul(0.1),
      g = W(1.6, 0, b);
    ge = ge.add(
      J(d.x.add(p), I(d, d).mul(-0.07).add(p.mul(0.6)), d.y.sub(p))
        .mul(g)
        .mul(ce),
    );
  }
  r.positionNode = ge;
  let _e = K(pe(d(O))),
    ve = V(yu(V(_e))),
    ye = K(i),
    be = K(nu),
    xe = K(c.y),
    Se = Su(),
    Ce = V(au.sub(ol));
  if (n) {
    let e = G($.Leaf - 0.5, ye.w),
      n = oA(Se),
      i = t ? J(0.8) : T3(Se.div(1.3), L(h3.Bark)),
      a = R(au.sub(ol)),
      c = B(J(1.22, 0.95, 0.72), J(0.86, 1.02, 1.04), n.g.mul(0.55).add(xe.mul(0.45))),
      l = ye.xyz.mul(n.r.mul(2.6)).mul(c),
      u = B(J(I(l, J(0.3, 0.5, 0.2))), l, 0.82),
      d = V(_e),
      m = W(-0.15, 0.55, I(d, Ce)).mul(e),
      h = B(ye.xyz.mul(i), u.mul(B(J(1), J(0.72, 0.6, 0.36), m)), e);
    r.colorNode = h;
    let g = t
      ? J(0)
      : J(n.b.sub(0.5), n.g.sub(0.5).mul(0.7), n.r.sub(0.4)).mul(e.mul(W(90, 15, a)).mul(0.9));
    r.normalNode = V(yu(V(d.add(g))));
    let y = mA.sub(ol),
      x = R(y),
      S = y.div(x),
      C = F(I(au.sub(ol), S), 0, x.add(9)),
      w = R(
        au
          .sub(ol)
          .sub(S.mul(C))
          .mul(J(1, 0.42, 1)),
      ),
      T = W(9.5, 5, w).mul(W(40, 24, x)),
      E = G(b, 1e-4).max(re.rest.oneMinus()),
      D = z(T.mul(1.02), W(14, 7, a).mul(1.02)).mul(K(E)),
      O = W(2.6, 1.7, w).mul(G(C, x.sub(1.5))),
      k = ix.sub(s.x).sub(p.mul(0.5)),
      A = W(46, 26, _).mul(_k(o.xyz).mul(0.34).add(0.3)),
      j = W(0, 1.6, k)
        .mul(0.5)
        .add(W(1.4, 3.6, k).mul(s.w.mul(0.3).add(0.2))),
      ee = K(z(j, A).mul(v.oneMinus())),
      te = ml(Se.mul(q(104, 52))),
      ne = t
        ? L(0.5)
        : uA(te.x.add(te.y.mul(57)).add(ml(K(f).mul(9))))
            .mul(0.98)
            .add(0.01),
      M = ml(Se.mul(q(30, 15))),
      N = uA(M.x.add(M.y.mul(31)).add(ml(K(f).mul(9)).mul(3)))
        .mul(0.62)
        .add(ne.mul(0.38)),
      ie = n.a.greaterThan(
        ne
          .sub(0.5)
          .mul(W(14, 70, a))
          .mul(0.56)
          .add(0.5),
      ),
      ae = hl(hl(I(du.xy, q(0.06711056, 0.00583715))).mul(52.9829189)),
      oe = ou(z(I(Ce, Y.sun), 0), 4);
    return (
      (r.emissiveNode = u.mul(J(1.9, 1.25, 0.42).mul(oe).mul(e)).add(h.mul(0.07))),
      (r.maskNode = e
        .lessThan(0.5)
        .and(ae.greaterThan(D.mul(z(W(1.5, 3, be.y), O))))
        .or(e.greaterThan(0.5).and(ie).and(n.g.greaterThanEqual(D)).and(N.greaterThanEqual(ee)))),
      (r.maskShadowNode = e.lessThan(0.5).or(n.a.greaterThan(0.5))),
      vv(r, K(W(0.3, 1.5, b).mul(re.rest.oneMinus())))
    );
  }
  if (t) {
    let e = ye.w.add(0.01),
      t = dA.slice(1).reduce((t, n, r) => e.greaterThan(r + 0.5).select(L(n), t), L(dA[0] ?? 0)),
      n = K(c.z),
      i = lA(e, $.Boards),
      a = J(0.135, 0.112, 0.09),
      o = n.greaterThan(0.7).select(a, n.greaterThan(0.3).select(J(0.4, 0.38, 0.33), ye.xyz)),
      s = G(0.5, e)
        .mul(G(e, $.Bark + 0.5))
        .add(lA(e, $.Timber))
        .add(lA(e, $.Sail)),
      l = B(J(0.5, 0.44, 0.38), J(1), K(W(0, 1.4, nu.y))),
      u = B(ye.xyz, o, i)
        .mul(B(J(1), T3(Se.div(2), t), s))
        .mul(B(L(1), L(0.9), s))
        .mul(l),
      d = lA(e, $.Lit);
    return (
      (r.colorNode = u.mul(d.oneMinus())),
      (r.normalNode = ve),
      (r.emissiveNode = u.mul(0.06).add(ye.xyz.mul(d).mul(1.7))),
      vv(r)
    );
  }
  let we = G($.TornBoards - 0.5, ye.w),
    Te = B(ye.w, B(L($.Boards), L($.Siding), G($.TornSiding - 0.5, ye.w)), we),
    Ee = fA(wu(ye.xyz, Te), Se, be, xe, K(c.z)),
    et = K(W(0, 0.12, ix.sub(s.x).sub(Cl(a.w, 0.5).mul(c.w))));
  Ee.color = B(Ee.color, pA(Se), we.mul(et));
  let tt = B(J(0.5, 0.44, 0.38), J(1), W(0, 1.4, be.y.add(Ee.detail.z.sub(0.5).mul(0.5)))),
    nt = Sk(ve, Se, Ee.detail.xy.mul(Ee.isScanned).mul(0.8)),
    rt = lA(Ee.skin, $.Glass),
    it = lA(Ee.skin, $.Lit);
  ((r.colorNode = Ee.color.mul(tt).mul(it.oneMinus())),
    (r.normalNode = nt),
    (r.roughnessNode = B(L(0.93), L(0.5), Ee.isTin.mul(Ee.rust.oneMinus())).sub(rt.mul(0.6))));
  let at = ou(F(L(1).add(I(Ce, V(_e))), 0, 1), 3)
      .mul(0.5)
      .add(0.05),
    ot = w2(cu(Ce, V(_e)), L(0.4)),
    st = U(h.mul(11).add(xe.mul(50)))
      .mul(0.08)
      .add(1);
  return (
    (r.emissiveNode = ot
      .mul(at)
      .mul(rt.add(Ee.isTin.mul(Ee.rust.oneMinus()).mul(0.55)))
      .add(ye.xyz.mul(it).mul(1.7).mul(st))
      .add(
        Ee.color.mul(
          lA(Ee.skin, $.Cloth)
            .mul(0.25)
            .add(K(W(0, 0.4, b)).mul(0.1)),
        ),
      )),
    vv(r, K(W(0.3, 1.5, b).mul(re.rest.oneMinus())))
  );
}
var vA = (function (e) {
  return (
    (e[(e.Cottonwood = 0)] = `Cottonwood`),
    (e[(e.Oak = 1)] = `Oak`),
    (e[(e.Elm = 2)] = `Elm`),
    (e[(e.Cedar = 3)] = `Cedar`),
    (e[(e.Spruce = 4)] = `Spruce`),
    (e[(e.Willow = 5)] = `Willow`),
    (e[(e.Dead = 6)] = `Dead`),
    e
  );
})({});
function yA(e, t, n, r) {
  let i = Math.sin(Math.floor(t / 130) * 12.9 + Math.floor(n / 130) * 78.2) * 43758.5,
    a = i - Math.floor(i) < 0.45 ? r < 0.86 : r < 0.12;
  return e === xn.Cedar
    ? a
      ? 4
      : 3
    : e === xn.Oak
      ? a
        ? 2
        : 1
      : e === xn.Cottonwood
        ? 0
        : e === xn.Willow
          ? 5
          : 6;
}
var bA = {
    0: {
      spray: w1.Broad,
      leaf: [0.082, 0.088, 0.031],
      bark: [0.11, 0.095, 0.075],
      bole: 3.3,
      girth: 0.34,
      limbs: 13,
      reach: 3.8,
      climb: 0.74,
      top: 14.4,
      broad: 0.38,
      round: 1.25,
      cards: 10,
      droop: 0,
    },
    1: {
      spray: w1.Dense,
      leaf: [0.052, 0.062, 0.025],
      bark: [0.075, 0.06, 0.047],
      bole: 2,
      girth: 0.42,
      limbs: 13,
      reach: 4.7,
      climb: 0.34,
      top: 9.2,
      broad: 0.3,
      round: 1.35,
      cards: 10,
      droop: 0,
    },
    2: {
      spray: w1.Broad,
      leaf: [0.066, 0.075, 0.026],
      bark: [0.085, 0.072, 0.06],
      bole: 2.7,
      girth: 0.3,
      limbs: 11,
      reach: 4.7,
      climb: 1.05,
      top: 10.4,
      broad: 0.72,
      round: 1.25,
      cards: 10,
      droop: 0.12,
    },
    3: {
      spray: w1.Plume,
      leaf: [0.028, 0.043, 0.028],
      bark: [0.084, 0.05, 0.028],
      bole: 0.3,
      girth: 0.17,
      limbs: 0,
      reach: 1.75,
      climb: 0,
      top: 7.4,
      broad: 0,
      round: 0,
      cards: 0,
      droop: 0,
    },
    4: {
      spray: w1.Bough,
      leaf: [0.024, 0.044, 0.035],
      bark: [0.078, 0.048, 0.026],
      bole: 0.5,
      girth: 0.19,
      limbs: 0,
      reach: 2.2,
      climb: 0,
      top: 8.7,
      broad: 0,
      round: 0,
      cards: 0,
      droop: 0,
    },
    5: {
      spray: w1.Willow,
      leaf: [0.086, 0.096, 0.038],
      bark: [0.085, 0.07, 0.05],
      bole: 0.8,
      girth: 0.19,
      limbs: 9,
      reach: 2.7,
      climb: 0.72,
      top: 5.4,
      broad: 0.4,
      round: 1,
      cards: 8,
      droop: 0.42,
    },
    6: {
      spray: w1.Dense,
      leaf: [0.075, 0.08, 0.085],
      bark: [0.13, 0.118, 0.102],
      bole: 2.6,
      girth: 0.33,
      limbs: 8,
      reach: 3.4,
      climb: 0.62,
      top: 9.4,
      broad: 0.35,
      round: 0,
      cards: 0,
      droop: 0,
    },
  },
  xA = 2.39996;
function SA(e, t) {
  let n = bA[e],
    r = new rA(101 + e * 37),
    i = new rA(509 + e * 53),
    { leaf: a, bark: o, girth: s, bole: c, top: l } = n,
    u = new To(0, (n.bole + n.top) * 0.5, 0),
    d = new To(),
    f = new To(),
    p = new To(),
    m = new To(),
    h = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
    g = (e, t, o, s, g, _ = a) => {
      m.set(i.any(1), i.any(1) + 0.15, i.any(1)).normalize();
      let v = e[0] + m.x * t,
        y = e[1] + m.y * t * 0.85,
        b = e[2] + m.z * t;
      m.set(m.x + i.any(0.8), m.y + i.any(0.8), m.z + i.any(0.8)).normalize();
      let x = s === w1.Willow;
      (x && m.setY(m.y * 0.25).normalize(),
        d.set(0, 1, 0).cross(m),
        d.lengthSq() < 0.01 && d.set(1, 0, 0),
        d.normalize(),
        f.crossVectors(m, d));
      let S = x ? i.any(0.2) : i.random() * 6.28,
        C = Math.cos(S),
        w = Math.sin(S),
        T = Math.min(1, Math.hypot(v, (y - u.y) * 0.8, b) / n.reach),
        E = 0.62 + 0.38 * Math.min(1, Math.max(0, (y - e[1]) / Math.max(0.1, t) + 0.7)),
        D =
          g *
          (0.36 + 0.64 * T * T) *
          E *
          (0.68 + 0.4 * Math.min(1, Math.max(0, (y - c) / (l - c)))) *
          (0.86 + i.random() * 0.28),
        O = h(_, D),
        [k, A] = sA(s),
        j = (t, n) => {
          let i = t * C - n * w,
            a = t * w + n * C,
            s = v + (d.x * i + f.x * a) * o,
            c = y + (d.y * i + f.y * a) * o,
            l = b + (d.z * i + f.z * a) * o;
          (p.set(s - u.x, (c - u.y) * 0.9 + 0.9, l - u.z).normalize(),
            m.set(s - e[0], c - e[1] + 0.25, l - e[2]).normalize(),
            p.multiplyScalar(0.85).addScaledVector(m, 0.4).normalize(),
            r.corner(
              s,
              c,
              l,
              p.x,
              p.y,
              p.z,
              k + (t * 0.5 + 0.5) * cA[0],
              A + (0.5 - n * 0.5) * cA[1],
              O,
              $.Leaf,
            ));
        };
      for (let [e, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ])
        j(e, t);
    },
    _ = (e, n, i, a, o, s, c, l, u, m, g = 0.45) => {
      let _ = t || c === w1.Weeds ? 1 : 2,
        [v, y] = sA(c),
        b = new To(...n).normalize();
      (d.set(-b.z, 0, b.x),
        d.lengthSq() < 0.01 && d.set(1, 0, 0),
        d.normalize(),
        f.crossVectors(d, b),
        d.multiplyScalar(Math.cos(s)).addScaledVector(f, Math.sin(s)));
      let x = (t, n) => {
        let s = n / _,
          c = e[0] + b.x * i * s + d.x * t * a,
          f = e[1] + b.y * i * s + o * s * s * i + d.y * t * a,
          x = e[2] + b.z * i * s + d.z * t * a;
        (p.set(c, 0, x),
          p.lengthSq() < 1e-4 && p.set(b.x, 0, b.z),
          p
            .normalize()
            .multiplyScalar(0.9)
            .addScaledVector(b, 0.25)
            .addScaledVector(d, t * 0.35),
          (p.y += g),
          p.normalize());
        let S = u + (m - u) * s;
        r.corner(
          c,
          f,
          x,
          p.x,
          p.y,
          p.z,
          v + (t * 0.49 + 0.5) * cA[0],
          y + (1 - s * 0.995) * cA[1],
          h(l, S),
          $.Leaf,
        );
      };
      for (let e = 0; e < _; e++)
        for (let [t, n] of [
          [-1, 0],
          [1, 0],
          [1, 1],
          [-1, 0],
          [1, 1],
          [-1, 1],
        ])
          x(t, e + n);
    };
  r.piece(0, 0, 0, 9);
  let v = t ? 4 : 7;
  if ((r.rod([0, -0.4, 0], [0, 0.75, 0], s * 1.5, s * 1.06, v, o, $.Bark), !t))
    for (let e = 0; e < 7; e++) {
      let t = e * 0.9,
        n = s * (0.25 + (e % 3) * 0.24);
      r.rod(
        [Math.cos(t) * n, 0.5, Math.sin(t) * n],
        [Math.cos(t) * n * 0.8, 0.95 + i.random() * 0.85, Math.sin(t) * n * 0.8],
        s * 0.26,
        0.01,
        4,
        [0.24, 0.17, 0.1],
        $.Timber,
      );
    }
  let y = e === 3 || e === 4,
    b = y ? n.reach * 0.86 : 0.5;
  for (let e = 0; e < (t ? 3 : y ? 16 : 14); e++) {
    let n = e * xA + i.any(0.4),
      r = b + i.random() * (y ? 0.7 : 1.15),
      a = (t ? 1.05 : 0.55) + i.random() * 0.75 * (1.35 - (r - b) * 0.6),
      o = e % 4 == 1 ? [0.075, 0.086, 0.034] : e % 4 == 3 ? [0.112, 0.106, 0.048] : [0.155, 0.128, 0.066];
    _(
      [Math.cos(n) * r, -0.12, Math.sin(n) * r],
      [Math.cos(n) * 0.3 + i.any(0.28), 1, Math.sin(n) * 0.3 + i.any(0.28)],
      a,
      a * (t ? 0.9 : 0.8),
      0,
      i.random() * 3.14,
      w1.Weeds,
      o,
      0.5,
      1.15,
      1.6,
    );
  }
  if (y) {
    let c = e === 3,
      { reach: u } = n;
    (r.piece(0, 2.6, 0, 0.8), r.rod([0, 0.7, 0], [0, l * 0.93, 0], s, 0.02, t ? 3 : 5, o, $.Bark));
    let d = (e, t) => {
      let n = 1 + Math.sin(t * 2 + e * 5) * 0.13 + Math.sin(t * 5 - e * 14) * 0.1;
      return c
        ? u * Math.min(1, 0.72 + e * 2.4) * (1 - e) ** 0.62 * n
        : u * (1 - e) ** 0.88 * (0.92 + n * 0.08);
    };
    for (let e = 0; e < (t ? 3 : 9); e++) {
      let n = (e + 0.6) / (t ? 3.6 : 9.6),
        r = d(n, 0) * (t ? 0.8 : 0.62) + 0.12;
      _(
        [0, 0.35 + n * (l - 0.9) - r, 0],
        [0.001, 1, 0],
        r * 2.1,
        r,
        0,
        e * 1.1,
        w1.Clump,
        a,
        0.24,
        0.3,
        0.6,
      );
    }
    if (c) {
      let e = t ? 44 : 270;
      for (let n = 0; n < e; n++) {
        let o = 1 - Math.sqrt(1 - (n + 0.5) / e) * 0.99,
          s = n * xA + i.any(0.35),
          c = Math.floor((((s % 6.283) + 6.283) % 6.283) / 1.571),
          f = Math.floor(o * 3);
        r.piece(
          Math.cos(c * 1.571 + 0.78) * u * 0.4,
          1 + f * 2,
          Math.sin(c * 1.571 + 0.78) * u * 0.4,
          0.02 + ((c * 3 + f) % 6) * 0.045,
        );
        let p = d(o, s),
          m = 0.5 + o * 1.5 + i.any(0.4),
          h = 0.12 + o * (l - 1.1),
          g = [Math.cos(s) * p * 0.42, h - 0.1, Math.sin(s) * p * 0.42],
          v = (p * 0.62 + 0.42) * (0.78 + i.random() * 0.46) * (t ? 1.25 : 1),
          y = 0.72 + i.random() * 0.5;
        _(
          g,
          [Math.cos(s), m, Math.sin(s)],
          v,
          v * (t ? 0.6 : 0.42),
          0.16,
          i.random() * 3.14,
          t && n % 3 ? w1.Clump : w1.Plume,
          a,
          0.2 * y,
          y * (0.95 + o * 0.3),
        );
      }
      for (let e = 0; e < (t ? 1 : 4); e++)
        _(
          [i.any(0.12), l - 1.5 + i.any(0.25), i.any(0.12)],
          [i.any(0.16), 1, i.any(0.16)],
          1.35,
          t ? 0.5 : 0.36,
          0,
          e * 0.8,
          w1.Plume,
          a,
          0.6,
          1.1,
        );
    } else {
      let e = t ? 8 : 15;
      for (let n = 0; n < e; n++) {
        let o = n / (e - 0.4),
          s = Math.max(3, Math.round((t ? 5 : 13) * (1 - o * 0.6)));
        for (let e = 0; e < s; e++) {
          let c = (e / s) * 6.283 + n * xA + i.any(0.22),
            f = Math.floor((((c % 6.283) + 6.283) % 6.283) / 1.571),
            p = Math.floor(o * 3);
          r.piece(
            Math.cos(f * 1.571 + 0.78) * u * 0.4,
            1 + p * 2.6,
            Math.sin(f * 1.571 + 0.78) * u * 0.4,
            0.02 + ((f * 3 + p) % 6) * 0.045,
          );
          let m = (d(o, c) + 0.3) * (0.66 + i.random() * 0.5),
            h = 0.5 + o * (l - 1.35) + i.any(0.1),
            g = -0.36 + o * 0.92 + i.any(0.09),
            v = 0.74 + i.random() * 0.46;
          for (let e of t ? [0.5] : [0.35, -0.75])
            _(
              [0, h, 0],
              [Math.cos(c), g, Math.sin(c)],
              m * (e > 0 ? 1 : 0.86),
              m * (t ? 0.56 : 0.4) + 0.08,
              0.2,
              e + i.any(0.5),
              w1.Bough,
              a,
              0.07 * v,
              1.3 * v,
            );
        }
      }
      for (let e = 0; e < (t ? 1 : 3); e++)
        _([0, l - 1.45, 0], [i.any(0.06), 1, i.any(0.06)], 1.5, 0.34, 0, e * 1.05, w1.Bough, a, 0.6, 1.1);
    }
    return r.finish();
  }
  let x = (e) => [Math.sin(e * 0.33) * 0.32 * (e / l) * 2, e, Math.sin(e * 0.27 + 1.4) * 0.3 * (e / l) * 2];
  r.piece(0, c + 1, 0, 0.9);
  let S = t ? 2 : 5,
    C = l * 0.86;
  for (let e = 0; e < S; e++) {
    let t = 0.7 + ((C - 0.7) * e) / S,
      n = 0.7 + ((C - 0.7) * (e + 1)) / S,
      i = (e) => s * (1.05 - (e / l) * 0.98);
    r.rod(x(t), x(n), i(t), i(n), v, o, $.Bark);
  }
  let w = (e, r) => {
      let a = 0.9 + i.random() * 0.22;
      if (t) for (let t = 0; t < 2; t++) g(e, r * 0.5, r * 1.42, w1.Crown, a);
      else
        for (let t = 0; t < n.cards; t++)
          g(e, r * (0.25 + i.random() * 0.95), r * (0.58 + i.random() * 0.34), n.spray, a);
    },
    T = (e, t, n, a, s) => {
      for (let c = 0; c < 3; c++) {
        d.set(t[0], t[1], t[2]).normalize();
        let c = [
            e[0] + (d.x + i.any(0.62)) * n,
            e[1] + (d.y + i.any(0.5) + 0.12) * n,
            e[2] + (d.z + i.any(0.62)) * n,
          ],
          l = 0.55 + i.random() * 0.45,
          u = [e[0] + (c[0] - e[0]) * l, e[1] + (c[1] - e[1]) * l, e[2] + (c[2] - e[2]) * l];
        (r.rod(e, u, Math.max(0.011, a), 0.006, 3, o, $.Bark),
          s > 1 && T(u, [u[0] - e[0], u[1] - e[1], u[2] - e[2]], n * 0.62, a * 0.5, s - 1));
      }
    },
    E = [],
    { limbs: D } = n;
  for (let i = 0; i < D; i++) {
    let a = i / D,
      l = c + (C - c) * a * (e === 2 ? 0.62 : 1),
      u = i * xA + r.any(0.4),
      [d, , f] = x(l),
      p =
        n.reach *
        (e === 1 ? 0.84 : 1) *
        (0.5 + 0.62 * Math.max(0, Math.cos((a - n.broad) * 1.75))) *
        (0.88 + r.any(0.18)),
      m = n.climb * (0.7 + a * 0.7),
      h = (e) => [
        d + Math.cos(u + e * 0.25) * p * e,
        l + p * e * m + e * e * p * (0.16 - n.droop),
        f + Math.sin(u + e * 0.25) * p * e,
      ],
      g = h(0.6),
      _ = 0.28 + 0.5 * r.random();
    (E.push([...g, _]), r.piece(g[0], g[1], g[2], _));
    let v = s * 0.46 * (1 - a * 0.5);
    ((t && i % 2 != 0) ||
      (r.rod([d, l, f], h(0.5), v, v * 0.6, t ? 3 : 5, o, $.Bark),
      r.rod(h(0.5), h(1), v * 0.6, 0.02, t ? 3 : 4, o, $.Bark)),
      e !== 6 && w(h(0.97), n.round * (0.86 + r.random() * 0.3)));
    for (let i = 0; i < 4; i++) {
      let a = 0.36 + i * 0.19,
        s = h(a),
        c = u + (i % 2 ? 1 : -1) * (0.75 + r.random() * 0.5),
        l = p * 0.4 * (1.15 - a * 0.4),
        d = [
          s[0] + Math.cos(c) * l,
          s[1] + l * (0.35 + r.random() * 0.45 - n.droop),
          s[2] + Math.sin(c) * l,
        ];
      if ((t || r.rod(s, d, v * 0.32, 0.012, 3, o, $.Bark), e === 6)) {
        T(d, [d[0] - s[0], d[1] - s[1], d[2] - s[2]], 1.15, v * 0.17, t ? 1 : 2);
        continue;
      }
      let f = n.round * (0.78 + r.random() * 0.42);
      !t && i % 2 && w(d, f);
    }
  }
  if (e !== 6) {
    let t = e === 5 ? 9 : e === 1 ? 23 : 19,
      i = e === 2 ? 0.62 : 0.54;
    for (let a = 0; a < t; a++) {
      let o = 1 - ((a + 0.5) / t) * 1.72,
        s = Math.sqrt(Math.max(0, 1 - o * o)),
        u = a * xA + 0.6,
        d =
          n.reach *
          (e === 1 ? 0.86 : 0.76) *
          (e === 2 ? 0.86 + o * 0.32 : 1 - o * 0.14) *
          (0.84 + r.random() * 0.3),
        f = c + (l - c) * (i + o * 0.42),
        [p, , m] = x(f),
        h = [p + Math.cos(u) * s * d, f + r.any(0.3), m + Math.sin(u) * s * d],
        [g] = [...E].sort(
          (e, t) =>
            Math.hypot(e[0] - h[0], e[1] - h[1], e[2] - h[2]) -
            Math.hypot(t[0] - h[0], t[1] - h[1], t[2] - h[2]),
        );
      (g && r.piece(...g), w(h, n.round * (0.86 + r.random() * 0.36)));
    }
    r.piece(0, C, 0, 0.24);
    for (let e = 0; e < 3; e++)
      w([x(C)[0] + r.any(0.9), C + r.any(0.7) + 0.2, x(C)[2] + r.any(0.9)], n.round);
  } else T(x(C), [0.1, 1, 0.1], 1.4, s * 0.12, t ? 1 : 2);
  return r.finish();
}
function CA(e, t) {
  let n = e.random(),
    r = e.any(0.17);
  if (n < 0.42) return [t - r, t + r * 0.3 + e.any(0.05), t + r];
  if (n < 0.68) return [t + e.any(0.05), t + e.any(0.07), t + e.any(0.05)];
  let i = (e.random() < 0.5 ? -1 : 1) * (0.2 + e.random() * 0.36);
  return n < 0.84
    ? [t + i, t + i * 0.14, t + e.any(0.05)]
    : n < 0.94
      ? [t + e.any(0.05), t - i * 0.1, t + i]
      : [t, t + i, t + e.any(0.06)];
}
var wA = [0.12, 0.094, 0.07],
  TA = [0.095, 0.074, 0.054],
  EA = 0.2222,
  ej = 0.118,
  tj = 0.0952;
function nj(e, t, n, r, i, a, o, s, c, l, u, d) {
  let f = l === $.Siding ? $.TornSiding : $.TornBoards,
    p = [n, n + (r - n) * d, r],
    m = (t, n, r) =>
      n
        ? [
            t[0] + r * (0.012 + e.random() ** 2 * 0.15),
            t[1] + r * (0.012 + e.random() ** 2 * 0.24),
            t[2] + r * (0.012 + e.random() ** 2 * 0.15),
          ]
        : t,
    h = m(i, o, 1),
    g = m(a, s, -1),
    _ = (n, r, i, a, o = !1) => {
      for (let s of [0, 1]) {
        let c = s + 1,
          l = [t(p[s], n[s]), t(p[c], n[c]), t(p[c], r[c]), t(p[s], r[s])];
        e.face(o === u ? l : l.reverse(), a, i);
      }
    };
  (_(h, g, l, c), o && _(i, h, f, c), s && _(g, a, f, c), _(i, a, $.Timber, TA, !0));
}
function rj(e, t, n, r, i, a) {
  for (let o = 0; o < n; o++)
    for (let s = 0; s < r; s++)
      e.face(
        [t(o / n, s / r), t((o + 1) / n, s / r), t((o + 1) / n, (s + 1) / r), t(o / n, (s + 1) / r)],
        i,
        a + 0.3,
        !0,
      );
}
function ij(e, t, n, r, i, a, o, s, c) {
  let l = n[0] - t[0],
    u = n[2] - t[2],
    d = Math.hypot(l, u),
    f = o === $.Siding,
    p = Math.max(1, Math.round(d / r)),
    m = (e, n) => [t[0] + (l * e) / d, t[1] + n, t[2] + (u * e) / d, f ? n : e + ej, f ? e : n],
    h = Math.max(i(0), i(0.5), i(1)),
    g = (t) => s + (c - s) * (e.random() * 0.6 + (1 - Math.min(1, t / h)) * 0.4),
    _ = o === $.Tin || o === $.Rust;
  if (e.isFar || _) {
    for (let t = 0; t < p; t++) {
      let [n, r] = [t / p, (t + 1) / p],
        [s, c] = [i(n), i(r)],
        l = m(((n + r) / 2) * d, (s + c) / 4);
      e.piece(l[0], l[1], l[2], g((s + c) / 4));
      let u = (e, t) => m((n + (r - n) * e) * d, (s + (c - s) * e) * t);
      e.isFar ? e.face([u(0, 0), u(1, 0), u(1, 1), u(0, 1)], a, o, !0) : rj(e, u, 2, 4, a, o);
    }
    return;
  }
  let v = (t, n, r, i) => {
      let [a, o, s] = m(t, n);
      e.box(r, i, 0.045, a + (u / d) * 0.045, o, s - (l / d) * 0.045, wA, $.Timber, [
        0,
        Math.atan2(-u, l),
        0,
      ]);
    },
    y = () => (e.random() < 0.3 ? 1 : 2 + Math.floor(e.random() * 4));
  if (!f) {
    let n = Math.ceil(d / EA - 0.05),
      r = Array.from({ length: p }, () => 0.44 + e.random() * 0.2),
      s = Array.from({ length: p }, () => (e.random() < 0.24 ? 0.35 + e.random() * 0.7 : 0)),
      c = Array.from({ length: n }, (t, a) => {
        let o = Math.min(p - 1, Math.floor((a / n) * p)),
          c = Math.min(i(a / n), i((a + 1) / n)),
          l = s[o] ?? 0;
        return {
          share: 0.2 + e.random() * 0.6,
          foot: l && CA(e, Math.max(0.3, l * (0.35 + e.random() * 0.95))),
          mid: CA(e, Math.max(l + 0.75, c * (r[o] ?? 0.5) + e.any(0.42))),
        };
      }),
      l = (e) => Math.min(d, e * EA),
      u = (t, n) => {
        let r = c[t];
        if (!r) return;
        let [s, u] = [l(t), l(t + 1)],
          f = [i(s / d), i((s + u) / 2 / d), i(u / d)],
          p = [0, 0, 0],
          h = n === 2 ? r.mid : n === 1 && r.foot ? r.foot : p,
          g = n === 2 ? f : n === 1 ? r.mid : r.foot || p;
        nj(e, m, s, u, h, g, h !== p, g !== f, a, o, !1, r.share);
      };
    for (let r = 0; r < n; r++) c[r]?.foot && (e.piece(t[0], t[1], t[2], 9), u(r, 0));
    for (let t of [1, 2])
      for (let r = 0; r < n;) {
        let a = Math.min(n - r, y()),
          [o, s] = [l(r), l(r + a)],
          f = c[r]?.mid[1] ?? 1,
          p = i((o + s) / 2 / d),
          h = t === 1 ? f * 0.55 : (f + p) / 2,
          _ = m((o + s) / 2, h);
        e.piece(_[0], _[1], _[2], g(h));
        for (let e = 0; e < a; e++) u(r + e, t);
        (a > 1 && v((o + s) / 2, h + e.any(0.3), s - o - 0.03, 0.1), (r += a));
      }
    return;
  }
  let b = tj * (h > 12 ? 6 : 2),
    x = Math.ceil(h / b),
    S = (e) => {
      if (i(0) >= e) return [0, d];
      let [t, n] = [0, 0.5];
      for (let r = 0; r < 12; r++) {
        let r = (t + n) / 2;
        i(r) >= e ? (n = r) : (t = r);
      }
      return [n * d, (1 - n) * d];
    },
    C = Array.from({ length: x }, (t, n) => {
      let [r, i] = [n * b, Math.min(h, (n + 1) * b)],
        a = 0.2 + e.random() * 0.6,
        [o, s, c] = [S(r), S(r + (i - r) * a), S(i - 0.002)],
        l = [o[0], s[0], c[0]],
        u = [o[1], s[1], c[1]],
        f = new Map(),
        m = l,
        g = -1;
      for (let t = 1; t < p; t++) {
        let n = CA(e, (t / p) * d + e.any(0.3));
        Math.min(...n) < Math.max(...l) + 0.1 ||
          Math.max(...n) > Math.min(...u) - 0.1 ||
          (f.set(g < 0 ? t - 1 : g, { low: m, high: n }), ([m, g] = [n, t]));
      }
      return (
        f.set(g < 0 ? Math.floor(p / 2) : g, { low: m, high: u }),
        { y0: r, y1: i, share: a, lowest: l, highest: u, parts: f }
      );
    }),
    w = (t, n) => {
      let r = C[t],
        i = r?.parts.get(n);
      r &&
        i &&
        nj(
          e,
          (e, t) => m(t, e),
          r.y0,
          r.y1,
          i.low,
          i.high,
          i.low !== r.lowest,
          i.high !== r.highest,
          a,
          o,
          !0,
          r.share,
        );
    };
  for (let n = 0; n < p; n++) {
    let r = ((n + 0.5) / p) * d,
      i = e.random() < 0.28 ? Math.round((0.3 + e.random() * 0.9) / b) : 0;
    e.piece(t[0], t[1], t[2], 9);
    for (let e = 0; e < i; e++) w(e, n);
    for (let t = i; t < x;) {
      let i = Math.min(x - t, y() + 1),
        a = (t + i / 2) * b,
        [o, s] = S(Math.min(a, h - 0.05)),
        c = m(Math.max(o, Math.min(s, r)), a);
      e.piece(c[0], c[1], c[2], g(a));
      for (let e = 0; e < i; e++) w(t + e, n);
      (i > 2 && r > o && r < s && v(r + e.any(0.3), a, 0.09, i * b - 0.04), (t += i));
    }
  }
}
function aj(e, t, n, r, i, a, o, s, c, l, u) {
  let d = Math.hypot(n[0] - t[0], n[2] - t[2]),
    f = Math.hypot(r[0] - t[0], r[1] - t[1], r[2] - t[2]),
    p = Math.max(1, Math.round(d / o)),
    m = (e, a, o) => {
      let s = (o) => {
        let s = t[o] + (n[o] - t[o]) * e;
        return s + (r[o] + (i[o] - r[o]) * e - s) * a;
      };
      return [s(0), s(1) + o, s(2), e * d, a * f];
    },
    h = Math.max(2, Math.round(f / a / 0.3)),
    g = Array.from({ length: p + 1 }, (t, n) =>
      Array.from({ length: a * h }, () => (n === 0 || n === p ? 0 : e.any(0.2 / d)) + n / p),
    );
  for (let t = 0; t < p; t++)
    for (let n = 0; n < a; n++) {
      let r = 0.02 + e.random() * 0.05,
        i = t / p,
        o = (t + 1) / p + 0.006,
        _ = n / a - (n ? 0.02 : 0),
        v = (n + 1) / a,
        y = m((i + o) / 2, (_ + v) / 2, 0);
      if (
        (e.piece(y[0], y[1], y[2], l + (u - l) * (i * 0.62 + (1 - v) * 0.18 + e.random() * 0.2)), e.isFar)
      )
        e.face([m(i, _, r + 0.03), m(o, _, r + 0.03), m(o, v, r), m(i, v, r)], s, c, !0);
      else if (c !== $.Shingles)
        rj(
          e,
          (e, t) => m(i + (o - i) * e, _ + (v - _) * t, r + 0.03 * (1 - t)),
          2,
          f / a > 1.6 ? 6 : 4,
          s,
          c,
        );
      else {
        for (let l = 0; l < h; l++) {
          let [u, d] = [g[t]?.[n * h + l] ?? i, g[t + 1]?.[n * h + l] ?? o],
            [f, p] = [(n + l / h) / a - 0.012, (n + (l + 1) / h) / a];
          e.face(
            [m(u, f, r + 0.035), m(d, f, r + 0.035), m(d, p, r + 0.012), m(u, p, r + 0.012)],
            s,
            c,
            !0,
          );
        }
        for (let r = 0; r < 3; r++) {
          let o = (n + (r + 0.5) / 3) / a,
            s = 0.1 / f,
            [c, l] = [Math.max(0.004, i + e.any(0.3) / d), Math.min(0.996, (t + 1) / p + e.any(0.3) / d)];
          e.face(
            [
              m(c, o - s, -0.02),
              m(l, o - s, -0.02),
              m(l + e.any(0.1) / d, o + s, -0.02),
              m(c + e.any(0.1) / d, o + s, -0.02),
            ],
            wA,
            $.Timber,
            !0,
          );
        }
      }
    }
}
function oj(e, t, n, r, i, a, o, s, c) {
  let [l, u, d] = [Math.cos(a), Math.sin(a), Math.sin(o)],
    f = Math.cos(o),
    p = e.any(0.25);
  nj(
    e,
    (e, i) => [t + l * e + u * i * f, n + i * d + e * p, r - u * e + l * i * f, e + ej, i],
    0,
    EA,
    CA(e, -i / 2),
    CA(e, i / 2),
    !0,
    !0,
    s,
    c,
    !0,
    0.2 + e.random() * 0.6,
  );
}
function sj(e, t, n, r, i, a, o, s, c, l) {
  let u = Math.round(i / EA),
    d = i / u,
    f = Array.from({ length: u }, (t, n) => CA(e, (n / u - 0.5) * 0.7 + e.any(0.16))),
    p = (e, i) => [t + o * e, n + i, r, e + ej, i];
  for (let m of [-1, 1]) {
    e.piece(t, n + (m * a) / 4, r, l + (m < 0 ? 0.1 : 0));
    for (let t = 0; t < u; t++) {
      let n = (t - u / 2) * d,
        r = f[t] ?? [0, 0, 0],
        i = [(m * a) / 2, (m * a) / 2, (m * a) / 2];
      nj(e, p, n, n + d, m < 0 ? i : r, m < 0 ? r : i, m > 0, m < 0, s, $.Boards, !1, 0.5);
    }
    let h = r + o * 0.05;
    for (let r of [-1, 1]) {
      let s = r * 0.3 + e.any(0.1),
        l = a / 2 - m * s;
      e.box(0.18, l, 0.06, t + r * (i / 2 - 0.09), n + (m * a) / 2 - (m * l) / 2, h, c);
      let u = Math.hypot(i, a) / 2 - 0.12;
      e.box(0.16, u, 0.05, t + (r * m * i) / 4, n + (m * a) / 4, h + o * 0.012, c, $.Plain, [
        0,
        0,
        -r * Math.atan2(i, a),
      ]);
    }
    e.box(i, 0.18, 0.06, t, n + m * (a / 2 - 0.09), h, c);
  }
}
function cj(e, t, n, r, i, a, o) {
  if (e.isFar) return;
  let s = Array.from({ length: 4 }, () => [e.any(t * 0.75), e.any(n * 0.75), 0.7 + e.random() * 0.9]);
  e.piece(0, 0.1, 0, 8);
  for (let i = 0; i < r; i++) {
    let r = s[i % s.length] ?? [0, 0, 0.4],
      o = i % 3 == 0,
      c = e.random() ** 0.7 * 2.6,
      l = e.random() * 6.283,
      u = o ? e.any(t + 2.2) : r[0] + Math.cos(l) * c,
      d = o ? e.any(n + 2.2) : r[1] + Math.sin(l) * c,
      f = o ? 0.14 : 0.16 + r[2] * Math.max(0, 1 - c / 2.7) * (0.4 + e.random() * 0.8),
      p = e.random();
    oj(
      e,
      u,
      f,
      d,
      0.8 + e.random() * 2.2,
      e.random() * 6.283,
      o ? e.any(0.03) : e.any(0.62),
      p < 0.6 ? a : wA,
      p < 0.6 ? $.Boards : $.Timber,
    );
  }
  for (let r = 0; r < i; r++) {
    let i = e.any(t + 1.6),
      a = e.any(n + 1.6),
      s = e.random() * 6.283,
      [c, l] = [Math.cos(s), Math.sin(s)],
      u = 0.12 + e.random() * 0.34,
      d = (e, t) => {
        let [n, o] = [(e - 0.5) * 1.1, (t - 0.5) * 2.5];
        return [
          i + c * n + l * o,
          0.2 + u * o * o * (0.35 + 0.3 * e) + Math.sin(o * 3 + r) * 0.05,
          a - l * n + c * o,
          e + r,
          t * 2.5,
        ];
      };
    for (let t = 0; t < 2; t++)
      for (let n = 0; n < 5; n++)
        e.face(
          [d(t / 2, n / 5), d((t + 1) / 2, n / 5), d((t + 1) / 2, (n + 1) / 5), d(t / 2, (n + 1) / 5)],
          o,
          $.Tin,
          !0,
        );
  }
}
var lj = 900,
  uj = 1500,
  dj = 520,
  fj = [
    { count: 11, size: [0.9, 1.5], build: (e) => hj(e, pj, 2.6) },
    { count: 9, size: [0.8, 1.4], weather: 0.9, build: (e) => hj(e, pj, 3) },
    { count: 4, size: [0.9, 1.2], build: (e) => hj(e, [0.42, 0.4, 0.355], 2.1) },
    {
      count: 9,
      size: [1, 1.5],
      bend: 0.75,
      build: (e) => {
        let t = (e, t) => {
          let n = (e / 3 - 0.5) * 1.1,
            r = (t / 5 - 0.5) * 2.7;
          return [n, 0.5 * (t / 5) ** 2.4 + n * r * 0.16, r, n + 1, r + 2];
        };
        for (let n = 0; n < 3; n++)
          for (let r = 0; r < 5; r++)
            n + r < 7 &&
              e.face([t(n, r), t(n + 1, r), t(n + 1, r + 1), t(n, r + 1)], [0.2, 0.208, 0.212], $.Tin, !0);
      },
    },
    {
      count: 5,
      size: [0.8, 1.2],
      bend: 0.35,
      build: (e) => {
        for (let t = 0; t < 4; t++) {
          let [n, r, i] = [(t - 2) * 0.27, -0.6 + e.any(0.22), 0.6 + e.any(0.22)];
          e.face(
            [
              [r, 0.03, n - 0.02, r, n],
              [r, 0, n + 0.27, r, n + 0.27],
              [i, 0, n + 0.27, i, n + 0.27],
              [i, 0.03, n - 0.02, i, n],
            ],
            [0.075, 0.066, 0.06],
            $.Shingles,
            !0,
          );
        }
        for (let t of [-0.36, 0.05, 0.42])
          oj(e, t, -0.03, e.any(0.2), 1.1 + e.random() * 0.6, 0, 0, [0.12, 0.094, 0.07], $.Timber);
      },
    },
    {
      count: 4,
      size: [0.8, 1.2],
      bend: 0.12,
      build: (e) => {
        for (let t = 0; t < 4; t++)
          oj(e, (t - 1.5) * 0.215, 0, e.any(0.35), 1.7 + e.random() * 0.9, 0, 0, mj, $.Siding);
        e.box(0.95, 0.09, 0.05, 0, -0.07, e.any(0.3), [0.12, 0.094, 0.07], $.Timber);
      },
    },
    {
      count: 5,
      size: [0.9, 1.7],
      build: (e) => {
        let t = [0.07, 0.056, 0.042];
        e.rod([0, 0, -1.3], [0.12, 0.1, 0.1], 0.07, 0.05, 5, t, $.Bark, !0).rod(
          [0.12, 0.1, 0.1],
          [-0.05, 0.3, 1.2],
          0.05,
          0.012,
          4,
          t,
          $.Bark,
        );
        for (let [n, r, i] of [
          [-0.4, 0.7, 0.3],
          [0, -0.75, 0.4],
          [0.35, 0.6, 0.7],
          [0.7, -0.5, 0.2],
        ]) {
          e.rod([0.08, 0.08, n], [r, i, n + 0.7], 0.03, 0.006, 3, t, $.Bark);
          for (let t = 0; t < 22; t++) {
            let t = 0.35 + e.random() * 0.75,
              a = [r * t + e.any(0.2), i * t + e.any(0.16), n + 0.7 * t + e.any(0.2)],
              o = e.random() * 6.283,
              s = 0.13 + e.random() * 0.14,
              [c, l, u] = [Math.cos(o) * s, e.any(0.14), Math.sin(o) * s],
              [d, f] = [-u * 0.3, c * 0.3],
              p = e.random() < 0.3 ? [0.1, 0.085, 0.03] : [0.05, 0.06, 0.022];
            e.face(
              [
                [a[0], a[1], a[2], 0, 0],
                [a[0] + c * 0.45 + d, a[1] + l * 0.6, a[2] + u * 0.45 + f, 1, 0],
                [a[0] + c, a[1] + l, a[2] + u, 1, 1],
                [a[0] + c * 0.45 - d, a[1] + l * 0.6, a[2] + u * 0.45 - f, 0, 1],
              ],
              p,
              $.Plain,
              !0,
            );
          }
        }
      },
    },
    {
      count: 3,
      size: [1, 1.3],
      build: (e) => {
        e.rod([0, 0, -0.8], [0, 0, 0.8], 0.085, 0.075, 6, [0.13, 0.11, 0.088], $.Bark, !0);
        for (let t of [-0.3, 0.1, 0.5])
          for (let n = 0; n < 5; n++)
            e.rod(
              [Math.sin(n) * 0.3 + n * 0.5, n * 0.12 * t, t + Math.sin(n * 1.7 + t) * 0.2],
              [
                Math.sin(n + 1) * 0.3 + (n + 1) * 0.5,
                (n + 1) * 0.12 * t,
                t + Math.sin((n + 1) * 1.7 + t) * 0.2,
              ],
              0.014,
              0.014,
              3,
              [0.1, 0.09, 0.08],
            );
      },
    },
    {
      count: 2,
      size: [1, 1.1],
      isBig: !0,
      build: (e) => {
        for (let t = 0; t < 9; t++) {
          let n = t > 5 ? (t - 5) * (0.3 + e.random() * 0.12) : 0;
          oj(e, (t - 4) * 0.222, 0, -n / 2, 3 - n, 0, 0, pj, $.Boards);
        }
        for (let t of [-1, 1])
          e.box(0.16, 0.14, 3, t * 0.92, 0, 0, mj)
            .box(2, 0.14, 0.16, 0, 0, t * 1.42, mj)
            .box(0.15, 0.13, 3.3, 0, 0, 0, mj, $.Plain, [0, t * 0.55, 0]);
      },
    },
    {
      count: 2,
      size: [1, 1.2],
      build: (e) => {
        for (let t of [-1, 1])
          e.box(0.1, 0.1, 1.5, t * 0.45, 0, 0, mj).box(1, 0.1, 0.1, 0, 0, t * 0.72, mj);
        e.box(0.05, 0.06, 1.4, 0, 0, 0, mj).box(0.9, 0.06, 0.05, 0, 0, 0, mj);
      },
    },
    {
      count: 4,
      size: [0.9, 1.3],
      build: (e) =>
        e
          .box(0.16, 0.2, 3.8, 0, 0, 0, [0.12, 0.094, 0.07], $.Timber)
          .box(0.12, 0.16, 1.4, 0.5, 0, 0.9, [0.12, 0.094, 0.07], $.Timber, [0, 0.8, 0]),
    },
    {
      count: 2,
      size: [1, 1.1],
      isBig: !0,
      build: (e) => {
        let t = [0.2, 0.205, 0.205];
        for (let n = 0; n < 5; n++)
          e.rod([(n - 2) * 0.3, 0, -2.1], [(n - 2) * 0.3, 0, 2.1], 0.032, 0.032, 5, t, $.Tin);
        for (let n of [-2.1, -0.7, 0.7, 2.1]) e.rod([-0.64, 0, n], [0.64, 0, n], 0.036, 0.036, 5, t, $.Tin);
        e.rod([-0.6, 0.03, -2.1], [0.6, 0.03, 0.7], 0.026, 0.026, 5, t, $.Tin).rod(
          [-1.3, 0, -2.3],
          [0.95, 0, -2.3],
          0.11,
          0.1,
          7,
          [0.13, 0.11, 0.088],
          $.Bark,
          !0,
        );
      },
    },
    {
      count: 2,
      size: [1, 1.15],
      isBig: !0,
      bend: 0.2,
      build: (e) => {
        for (let t = 0; t < 5; t++) {
          let n = (t - 2) * 1.02,
            r = 2.3 + e.random() * 0.5,
            i = t > 2 ? 0.9 : 0.06,
            a = (e, t) => [
              n + (e - 0.5) * 1.05,
              0.14 + i * Math.max(0, t / 4 - 0.35) ** 2 * 2.2,
              (t / 4 - 0.5) * r * 2,
              n + e,
              t * r * 0.5,
            ];
          for (let t = 0; t < 4; t++)
            e.face([a(0, t), a(0, t + 1), a(1, t + 1), a(1, t)], [0.2, 0.208, 0.212], $.Tin, !0);
        }
        for (let t of [-2.1, -0.7, 0.7, 2])
          e.box(0.09, 0.2, 4.4 + e.any(0.5), t, 0, e.any(0.3), [0.12, 0.094, 0.07], $.Timber);
        for (let t of [-1.7, 0, 1.6])
          e.box(5 + e.any(0.4), 0.07, 0.14, 0, 0.1, t, [0.12, 0.094, 0.07], $.Timber);
      },
    },
  ],
  pj = [0.215, 0.034, 0.024],
  mj = [0.4, 0.38, 0.33];
function hj(e, t, n) {
  for (let r = 0; r < 3; r++) {
    let i = (r - 1) * 0.225,
      a = -n / 2 + e.random() * 0.7,
      o = n / 2 - e.random() * 0.7,
      s = (e) => 0.09 * e * e * 0.4;
    for (let n of [1, -1]) {
      let c = n * 0.02,
        l = [
          [i - 0.1, s(a) + c, a, 0, a],
          [i, s(a + 0.22) + c, a + 0.22, 0.1, a],
          [i + 0.1, s(a) + c, a + 0.05, 0.2, a],
          [i + 0.1, s(o) + c, o - 0.16, 0.2, o],
          [i + 0.02, s(o) + c, o, 0.1, o],
          [i - 0.1, s(o) + c, o - 0.24, 0, o],
        ].map(([e, t, n, i, a]) => [e, t, n, i + r * 0.2, a]);
      e.face(n > 0 ? [...l].reverse() : l, t, $.Boards);
    }
  }
  e.box(0.7, 0.05, 0.12, 0, -0.045, n * 0.18, [0.12, 0.094, 0.07], $.Timber);
}
function gj(e, t = !1) {
  let n = (t) => e.reduce((e, { shape: n, count: r }) => e + t(n) * r, 0),
    r = n((e) => e.getAttribute(`position`).count),
    i = { position: 3, normal: 3, uv: 2, tint: 4 },
    a = Object.keys(i),
    o = Object.fromEntries(a.map((e) => [e, new Float32Array(r * i[e])])),
    s = new Float32Array(r * 4),
    c = new Float32Array(r * 4),
    l = new Float32Array(r),
    u = new Uint32Array(n((e) => e.index?.count ?? e.getAttribute(`position`).count)),
    d = 0,
    f = 0,
    p = 0;
  for (let { shape: t, count: n, size: r, weather: m = 0, isBig: h = !1, bend: g = 0 } of e) {
    let e = t.getAttribute(`position`).count;
    for (let _ = 0; _ < n; _++, p++) {
      let n = (p * 0.6180339) % 1,
        _ = h
          ? [22 + Math.random() * 9, 52 + Math.random() * 30, 5 + Math.random() * 5, 9 + Math.random() * 4]
          : [
              14 + Math.random() * 17,
              26 + Math.random() * 74,
              0.6 + Math.random() * 5,
              6 + Math.random() * 7,
            ],
        v = [r[0] + (r[1] - r[0]) * Math.random(), n, m, +!!h];
      for (let e of a) o[e].set(t.getAttribute(e).array, d * i[e]);
      for (let t = 0; t < e; t++) (s.set(_, (d + t) * 4), c.set(v, (d + t) * 4), (l[d + t] = g));
      let y = t.index?.count ?? e;
      for (let e = 0; e < y; e++) u[f++] = d + (t.index ? t.index.getX(e) : e);
      d += e;
    }
  }
  let m = new rs();
  for (let e of a) m.setAttribute(e, new ns(o[e], i[e]));
  (m.setAttribute(`way`, new ns(s, 4)),
    m.setAttribute(`own`, new ns(c, 4)),
    m.setAttribute(`bend`, new ns(l, 1)),
    m.setIndex(new ns(u, 1)));
  let h = rl(`way`, `vec4`),
    g = rl(`own`, `vec4`),
    _ = g.y,
    v = Y.seconds.add(_.mul(50)),
    y = hl(v.div(h.w)),
    b = y.mul(h.y),
    x = h.x.add(y.mul(9)).add(U(v.mul(1.3).add(_.mul(30))).mul(2.5)),
    S = _.mul(60).add(hk(v, h.x, h.w, B(L(34), L(24), g.w))),
    C = gk(x, b, h.z, S),
    w = g.w,
    T = B(C, yk(C), w),
    E = V(J(U(S).negate(), 0.18, ll(S))),
    D = v.mul(B(L(0.7).add(_.mul(1.3)), L(0.35).add(_.mul(0.4)), w)).add(_.mul(40)),
    O = U(v.mul(1.3).add(_.mul(50))).mul(0.42),
    k = U(v.mul(0.9).add(_.mul(80))).mul(0.4),
    A = B(L(1.3), L(0.92), W(24, 80, R(T.sub(ol)))),
    j = W(0, 0.06, y)
      .mul(W(1, 0.8, y))
      .mul(W(B(L(12), L(t ? 17 : 11), w), B(L(26), L(t ? 28 : 20), w), R(T.sub(ol))))
      .mul(hA(T, B(L(5), L(t ? 13 : 9), w)))
      .mul(t ? W(120, 85, R(T.sub(ol))).mul(_k(T).oneMinus()) : 1),
    ee = t ? new ec({ side: 2 }) : new tc({ roughness: 0.88 }),
    te = rl(`bend`, `float`)
      .mul(
        _.mul(0.5)
          .add(0.65)
          .add(U(v.mul(_.mul(2.5).add(3.5))).mul(0.5)),
      )
      .max(0.004),
    ne = te.mul(nu.z),
    M = U(ne),
    re = ll(ne),
    N = J(nu.x, nu.y.mul(re).add(re.oneMinus().div(te)), M.div(te).sub(nu.y.mul(M))),
    ie = J(wl.x, wl.y.mul(re).add(wl.z.mul(M)), wl.z.mul(re).sub(wl.y.mul(M)));
  ((ee.positionNode = T.add(ik(N.mul(g.x).mul(A).mul(j), E, D, O, k))),
    (ee.normalNode = V(yu(K(ik(ie, E, D, O, k))))));
  let ae = K(rl(`tint`, `vec4`));
  if (t) {
    let e = oA(Su()),
      t = G($.Leaf - 0.5, ae.w),
      n = ae.xyz.mul(e.r.mul(2.6));
    ((ee.colorNode = B(ae.xyz, B(J(I(n, J(0.3, 0.5, 0.2))), n, 0.78), t)),
      (ee.maskNode = t.lessThan(0.5).or(e.a.greaterThan(0.5))));
  } else {
    let e = (function (e, t, n, r, i) {
      let a = G($.TornBoards - 0.5, e.w);
      return B(fA(wu(e.xyz, B(e.w, L($.Timber), a)), t, n, r, i).color, pA(t), a);
    })(ae, Su(), K(nu), K(_), K(g.z)).toVar();
    ((ee.colorNode = e), (ee.emissiveNode = e.mul(0.12)));
  }
  vv(ee, L(1));
  let oe = new Ts(m, ee);
  return ((oe.frustumCulled = !1), oe);
}
function _j(e) {
  let t = (e) => {
      let t = new _s(new Float32Array(e * 4), 4);
      return (t.setUsage(ex), t);
    },
    n = (e, n, r) => {
      let i = new vs();
      ((i.index = r.index),
        i.setAttribute(`position`, r.getAttribute(`position`)),
        i.setAttribute(`normal`, r.getAttribute(`normal`)));
      let a = [`start`, `throwBy`, `shape`, `hue`].map((n) => {
        let r = t(e);
        return (i.setAttribute(n, r), r);
      });
      i.instanceCount = e;
      let o = rl(`start`, `vec4`),
        s = rl(`throwBy`, `vec4`),
        c = rl(`shape`, `vec4`),
        l = rl(`hue`, `vec4`),
        u = c.w,
        d = new tc({ roughness: 0.88 }),
        f = n ? Y.seconds.add(u.mul(50)) : z(ix.sub(o.w), 0),
        p = J(Y.foot.x, 0, Y.foot.y),
        m = n ? hl(f.div(s.w)) : F(f.div(s.w), 0, 1),
        h = n ? m.mul(s.y) : m.mul(m).mul(s.y.mul(3).add(46)),
        g = o.xz.sub(n ? p.xz : pk(f)),
        _ = L(17).add(u.mul(16)),
        v = F(c.z, 0.25, 2),
        y = n ? s.x.add(m.mul(9)).add(U(f.mul(1.3).add(u.mul(30))).mul(2.5)) : B(R(g), _, W(0, 0.45, m)),
        b = (n ? u.mul(60) : g.y.atan(g.x)).add(
          n ? hk(f, s.x, s.w, L(38)) : mk(f, R(g), _, s.w.mul(0.45), B(L(37), L(27), W(0.3, 1.6, v))),
        ),
        x = F(h.div(165), 0, 1),
        S = p.add(
          J(ll(b).mul(y).add(Y.lean.x.mul(x)), h.add(n ? s.z : o.y), U(b).mul(y).add(Y.lean.y.mul(x))),
        ),
        C = S,
        w = n ? W(0, 0.06, m).mul(W(1, 0.8, m)) : L(1),
        T = u.mul(97),
        E = f.mul(n ? L(1.4).add(u.mul(2.4)) : L(1.6).add(u.mul(2.8)).div(v.add(0.5))).add(T);
      if (!n) {
        let e = l.w,
          t = s.y.add(s.y.mul(s.y).add(s.w.mul(e.oneMinus()).mul(30)).sqrt()).div(15),
          n = Cl(f, t),
          r = o.xyz
            .add(J(s.x, 0, s.z).mul(n.mul(L(1).sub(n.mul(0.12)))))
            .add(J(0, s.y.mul(n).sub(n.mul(n).mul(7.5)), 0)),
          i = o.xyz.add(J(s.x, s.y.mul(0.5), s.z).mul(f.mul(0.6))),
          a = B(i, S, W(0, 1.1, f));
        ((C = B(r, a, e)),
          (w = B(W(48, 40, f), W(1, 0.75, f.div(s.w)), e).mul(f.greaterThan(0).select(1, 0))),
          (E = B(n.mul(L(3).add(u.mul(5)).div(v.add(0.5))).add(T), E, e)));
      }
      let D = V(J(U(u.mul(91)), ll(u.mul(57)), U(u.mul(33).add(1))).add(0.01)),
        O = W(9, 24, R(C.sub(ol))).mul(hA(C, L(3.5))),
        k = W(0.3, 0.48, c.x.div(c.z)).mul(W(0.06, 0.12, c.y)),
        A = nu.x.mul(3).add(u.mul(17)).add(mu(nu.z).mul(5)),
        j = hl(U(A.mul(12.9898)).mul(43758.5)),
        ee = G(0.49, tl(nu.z)),
        te = Cl(0.42, c.x.div(c.z).mul(1.9)).mul(j).mul(ee),
        ne = J(nu.x, nu.y, nu.z.mul(te.oneMinus())),
        M = V(nu),
        re = U(M.x.mul(7.1).add(u.mul(40)))
          .mul(U(M.y.mul(6.3).add(u.mul(23))))
          .mul(U(M.z.mul(8.7).add(u.mul(61)))),
        N = M.mul(re.mul(0.2).add(0.52)),
        ie = B(ne, N, k).mul(c.xyz).mul(w).mul(O),
        ae = V(J(U(b).negate(), 0.12, ll(b))),
        oe = (e) =>
          n ? ik(e, ae, E, U(f.mul(2.3).add(T)).mul(0.3), U(f.mul(1.7).add(T)).mul(0.3)) : nk(e, D, E);
      d.positionNode = C.add(oe(n ? ie.mul(J(1, 1, 1.7)) : ie));
      let se = V(B(wl, M.add(re.mul(0.35)), k));
      d.normalNode = V(yu(K(oe(se))));
      let ce = K(J(l.x, l.y, l.z)),
        le = K(nu.x.mul(7).add(u.mul(40))),
        ue = hl(U(le.floor().mul(78.233)).mul(43758.5)),
        de = ce.x.mul(0.3).add(ce.y.mul(0.5)).add(ce.z.mul(0.2)),
        fe = J(de, de.mul(0.82), de.mul(0.66)).mul(0.8),
        pe = K(k),
        me = K(nu),
        he = C3(me.xz.add(me.y).mul(0.42).add(K(u)), L(m3.Mud));
      ((d.colorNode = B(B(ce, fe, 0.35).mul(ue.mul(0.75).add(0.5)), ce.mul(he).mul(1.15), pe)),
        vv(d, n ? L(1) : void 0));
      let ge = new Ts(i, d);
      return ((ge.frustumCulled = !1), (ge.castShadow = !1), { mesh: ge, values: a });
    },
    r = n(lj, !1, e ? new ts(1, 1, 1, 2, 2, 2) : new ts(1, 1, 1, 3, 3, 4)),
    i = n(uj, !1, new ts(1, 1, 1, 2, 1, 1)),
    a = ({ values: e }, t) => {
      let [n, r, i, a] = e;
      for (let e = 0; e < t; e++) n.setW(e, 1e9);
      return { start: n, throwBy: r, shape: i, hue: a, count: t, next: 0, first: 0, fresh: 0 };
    },
    o = [r.mesh, i.mesh],
    s = a(r, lj),
    c = a(i, uj),
    l = n(dj, !0, new ts(1, 1, 1, 2, 1, 1));
  {
    let [e, t, n, r] = l.values;
    for (let i = 0; i < dj; i++) {
      let a = (i * 0.6180339) % 1;
      (e.setXYZW(i, 0, 0, 0, 0),
        t.setXYZW(
          i,
          12 + Math.random() * 26,
          9 + Math.random() ** 2 * 44,
          0.4 + Math.random() * 5,
          4 + Math.random() * 7,
        ),
        n.setXYZW(i, 0.022 + Math.random() * 0.02, 0.012, 0.3 + Math.random() * 0.55, a),
        r.setXYZW(i, 0.3, 0.21, 0.09, 1));
    }
  }
  let u = [
    gj(
      fj.map(({ count: e, size: t, weather: n, isBig: r, bend: i, build: a }, o) => {
        let s = new rA(300 + o);
        return (a(s), { shape: s.finish(), count: e, size: t, weather: n, isBig: r, bend: i });
      }),
    ),
    gj(
      [
        {
          shape: SA(vA.Oak, !1)
            .translate(0, -4, 0)
            .rotateX(-Math.PI / 2),
          count: 1,
          size: [0.7, 0.9],
          isBig: !0,
        },
      ],
      !0,
    ),
  ];
  return {
    objects: [r.mesh, i.mesh, l.mesh, ...u],
    setShare(e) {
      ([s, c].forEach((t, n) => {
        ((t.count = Math.round([lj, uj][n] * Math.max(e, 0.25))),
          (t.next = t.first = t.fresh = 0),
          (o[n].geometry.instanceCount = t.count));
      }),
        (l.mesh.geometry.instanceCount = Math.round(dj * e)));
    },
    tear(e, t, n, r, i, a, o, l, u, d, f, p, m, h = 0, g = 0) {
      if (l > 0.08 && o / u > 0.42) {
        if (Math.random() < 0.67) return;
        let e = Math.min(1, 0.5 / u);
        ((o *= e), (l *= e), (u *= e));
      }
      let _ = o / u < 0.3 ? c : s;
      (_.start.setXYZW(_.next, e, t, n, ix.value + h),
        _.throwBy.setXYZW(_.next, r, i, a, m ? 5 + Math.random() * 4 : g),
        _.shape.setXYZW(_.next, o, l, u, Math.random()),
        _.hue.setXYZW(_.next, d, f, p, +!!m),
        (_.next = (_.next + 1) % _.count),
        _.fresh++);
    },
    flush() {
      for (let e of [s, c]) {
        if (!e.fresh) continue;
        let t = Math.min(e.fresh, e.count - e.first);
        for (let n of [e.start, e.throwBy, e.shape, e.hue])
          e.fresh >= e.count
            ? nx(n)
            : (tx(n, e.first * 4, t * 4), t < e.fresh && tx(n, 0, (e.fresh - t) * 4));
        ((e.first = e.next), (e.fresh = 0));
      }
    },
    clear() {
      for (let e of [s, c]) {
        for (let t = 0; t < e.count; t++) e.start.setW(t, 1e9);
        e.fresh = e.count;
      }
    },
  };
}
var vj = (e) => {
    let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
    return t - Math.floor(t);
  },
  yj = 4.2,
  bj = (e) =>
    e < 0 || e > 0.75
      ? 0
      : Math.max(
          Math.exp(-e * 22),
          e > 0.09 ? 0.75 * Math.exp(-(e - 0.09) * 15) : 0,
          e > 0.27 ? Math.exp(-(e - 0.27) * 8) : 0,
        ),
  xj = new cc(`#dbe9ff`, 0, 40, 1.8),
  Sj = 9;
function Cj(e, t, n) {
  (xj.position.set(e, t, n), (Sj = 0));
}
function wj(e, t) {
  let n = Math.max(0, P.stormClock),
    r = Math.floor(n / yj),
    i = P.seed + r * 17.3,
    a = vj(i) < 0.62,
    o = r * yj + vj(i + 3) * 3.4000000000000004,
    s = a ? bj(n - o) * (0.55 + vj(i + 5) * 0.6) : 0,
    c = vj(i + 7) * Math.PI * 2,
    l = 40 + vj(i + 9) * 260;
  (Y.flash.value.set(P.storm.x + Math.cos(c) * l, P.storm.z + Math.sin(c) * l, s * 2.6, 0),
    (e.intensity = t + s * 2.2),
    (Sj += P.delta),
    (xj.intensity = Sj < 0.7 ? 620 * bj(Sj) * (0.7 + 0.3 * Math.sin(Sj * 190)) : 0));
}
var Tj = [0.215, 0.034, 0.024],
  Ej = [0.42, 0.4, 0.355],
  eM = [0.2, 0.208, 0.212],
  tM = [0.12, 0.094, 0.07],
  nM = [0.012, 0.011, 0.01],
  rM = [0.16, 0.15, 0.135],
  iM = [0.33, 0.236, 0.078],
  aM = [0.075, 0.066, 0.06],
  oM = [1, 0.55, 0.2];
function sM(e, t, n, r, i, a, o, s, c, l, u = Ej) {
  e.piece(t, n, r, l);
  let d = (i, a, c, l, u, d, f) =>
    o
      ? e.box(c, l, u, t + i, n + a, r + s * u * 0.5, d, f)
      : e.box(u, l, c, t + s * u * 0.5, n + a, r + i, d, f);
  d(0, 0, i, a, 0.05, c ? oM : nM, c ? $.Lit : $.Glass);
  for (let e of [-1, 1]) d((e * (i + 0.12)) / 2, 0, 0.14, a + 0.28, 0.12, u, $.Plain);
  for (let e of [-1, 1]) d(0, (e * (a + 0.12)) / 2, i + 0.3, 0.14, 0.14, u, $.Plain);
  (d(0, 0, 0.05, a, 0.09, u, $.Plain), d(0, 0, i, 0.05, 0.09, u, $.Plain));
}
function cM(e, t, n, r, i, a) {
  for (let o of [-1, 1])
    (e.rod([t, n, r], [t + (o * a) / 2, n, r], i, i * 0.94, 12, [0.02, 0.019, 0.018], $.Plain, !0),
      e.rod(
        [t, n, r],
        [t + o * (a / 2 + 0.02), n, r],
        i * 0.5,
        i * 0.46,
        8,
        [0.3, 0.21, 0.04],
        $.Plain,
        !0,
      ));
}
function lM(e = !1, t = !1) {
  let n = new rA(95),
    r = 0.68,
    i = t ? 9 : e ? 12 : 28,
    a = Array.from({ length: 5 }, () => [2 + n.random() * 6, n.random() * 6.283, n.random() * 5]),
    o = (e, t) => {
      let n = 0.8;
      for (let [r, i, o] of a) n += Math.sin(e * Math.round(r) + i + t * o) * 0.017;
      let r = Math.max(0, -Math.sin(e));
      return n * (1 - 0.13 * r ** 6) * (1 - 0.055 * Math.min(1, Math.abs(t) / 0.72) ** 8);
    },
    s = (e, t, n = 1, i = 0) => {
      let a = o(e, t) * n + i;
      return [t, r + Math.sin(e) * a, Math.cos(e) * a];
    },
    c = (e) => [iM[0] * e * 1.6, iM[1] * e * 1.4, iM[2] * e * 1.2],
    l = (e, t, r, i) => {
      let [a, o, s] = e,
        l = 0.004 + n.random() * 0.005,
        u = n.random() * 6.283,
        [d, f, p] = [Math.cos(u) * l, Math.sin(u) * l, Math.cos(u * 1.7) * l],
        [m, h, g] = [a + t[0] * r, o + t[1] * r - r * r * 0.35, s + t[2] * r];
      n.face(
        [
          [a - d, o - f, s - p, 0, 0],
          [a + d, o + f, s + p, 0.05, 0],
          [m, h, g, 0.02, r],
        ],
        c(i),
        $.Straw,
        !0,
      );
    };
  for (let a = 0; a < 3; a++) {
    let o = -0.72 + a * 0.48;
    n.piece(o + 0.24, 0.8, 0, 0.28 + a * 0.22);
    for (let t = 0; t < (e ? 1 : 2); t++)
      for (let r = 0; r < i; r++) {
        let [a, l] = [(r / i) * Math.PI * 2, ((r + 1) / i) * Math.PI * 2],
          u = e ? 0.48 : 0.24,
          [d, f] = [o + t * u, o + t * u + u],
          p = (e, t, r) => {
            let [i, a, o] = s(e, t);
            n.corner(
              i,
              a,
              o,
              0,
              Math.sin(e),
              Math.cos(e),
              r,
              e * 0.8,
              c(0.86 + 0.2 * Math.abs(Math.sin(e * 5 + t * 9))),
              $.Straw,
            );
          };
        for (let [e, t] of [
          [a, d],
          [a, f],
          [l, f],
          [a, d],
          [l, f],
          [l, d],
        ])
          p(e, t, t);
      }
    for (let l of [-1, 1]) {
      if (t && a !== l + 1) continue;
      let u = l < 0 ? o : o + 0.48,
        d = t ? [1, 1, 1, 1, 0] : e ? [1, 1, 1, 0.5, 0] : [1, 0.8, 0.56, 0.3, 0];
      for (let a = t ? 3 : e ? 2 : 0; a < 4; a++)
        for (let e = 0; e < i; e++) {
          let [o, f] = [(e / i) * Math.PI * 2, ((e + 1) / i) * Math.PI * 2],
            p = (e, n) => {
              let [, r, i] = s(e, u, d[n]),
                a = n === 0 || t ? 0 : Math.sin(n * 2.6 + e) * 0.014;
              return [u + l * a, r, i, (d[n] ?? 0) * 1.1, e * 0.8];
            },
            m = [u, r, 0, 0, o * 0.8],
            h = a === 3 ? [p(o, 3), m, p(f, 3)] : [p(o, a), p(o, a + 1), p(f, a + 1), p(f, a)];
          n.face(l < 0 ? h.reverse() : h, c(a % 2 ? 0.62 : 0.88), $.Straw);
        }
    }
  }
  if (e) return n.finish();
  for (let e = 0; e < 16; e++) {
    let t = n.random() * 6.283,
      r = n.any(0.62),
      [, i, a] = s(t, r);
    n.piece(r, i, a, e * 0.04);
    let [o, c] = [n.any(0.5), n.random() < 0.5 ? -1 : 1];
    for (let e = 0; e < 30; e++) {
      let e = t + n.any(0.24),
        [i, a] = [Math.sin(e), Math.cos(e)],
        u = 0.3 + n.random() * 0.6;
      l(
        s(e, r + n.any(0.15), 0.985),
        [o + n.any(0.45), i * u + a * c * 0.8, a * u - i * c * 0.8],
        0.16 + n.random() * 0.26,
        0.8 + n.random() * 0.6,
      );
    }
  }
  for (let e = 0; e < 3; e++) {
    let t = -0.72 + e * 0.48;
    n.piece(t + 0.24, 0.8, 0, 0.28 + e * 0.22);
    for (let r = 0; r < 80; r++) {
      let i = n.random() * 6.283,
        a = e === 1 ? 0 : e - 1,
        o = a !== 0 && r % 3 == 0;
      l(
        s(i, o ? a * 0.72 : t + n.random() * 0.48, o ? Math.sqrt(n.random()) : 0.98),
        [o ? a * 0.8 : n.any(0.6), Math.sin(i) * 0.6 + n.any(0.6), Math.cos(i) * 0.6 + n.any(0.6)],
        0.1 + n.random() * 0.2,
        0.8 + n.random() * 0.6,
      );
    }
  }
  return n.finish();
}
var uM = {
    [cr.Barn]: function (e = !1) {
      let t = new rA(11, e),
        n = 7.6,
        r = 4.5,
        i = 6.9,
        a = 3.15;
      t.piece(0, 0, 0, 9);
      for (let e of [-1, 1])
        (t.box(0.3, 0.5, 15.399999999999999, e * 5, 0.12, 0, rM, $.Plain),
          t.box(10, 0.5, 0.3, 0, 0.12, e * n, rM, $.Plain));
      t.box(9.6, 0.06, n * 2 - 0.4, 0, 0.1, 0, [0.17, 0.128, 0.078], $.Straw);
      for (let e = 0; e < 9; e++) {
        let n = -3.4 + (e % 3) * 1.25,
          r = -5.4 + Math.floor(e / 3) * 1.1,
          i = 0.56 + (e % 2) * 0.86;
        t.piece(n, 0.9, r, e < 4 ? 9 : 0.75 + t.random() * 0.25).box(
          1.2,
          0.85,
          1.05,
          n,
          i,
          r,
          [0.66, 0.385, 0.095],
          $.Straw,
        );
        for (let e of [-0.33, 0.31]) t.box(0.035, 0.862, 1.062, n + e, i, r, [0.1, 0.072, 0.04]);
      }
      for (let e = 0; e <= 4; e++) {
        let i = -7.6 + 0.2 + (e / 4) * (n * 2 - 0.4);
        for (let e of [-1, 1]) {
          let n = t.random() < 0.3;
          (t
            .piece(e * 4.8, 2, i, n ? 9 : 0.72 + t.random() * 0.28)
            .box(0.24, n ? 1.5 : r, 0.24, e * 4.8, n ? 0.75 : r / 2, i, tM, $.Timber),
            t.piece(e * 4, 5.8, i, 0.62 + t.random() * 0.2),
            t.rod([e * 4.8, r, i], [e * a, 6.78, i], 0.12, 0.12, 4, tM, $.Timber),
            t.rod([e * a, 6.78, i], [0, 8.58, i], 0.12, 0.12, 4, tM, $.Timber));
        }
        t.piece(0, r, i, 0.7 + t.random() * 0.2).box(9.6, 0.24, 0.22, 0, 4.4, i, tM, $.Timber);
      }
      for (let e of [-1, 1])
        t.piece(e * a, i, 0, 0.66).box(0.18, 0.2, n * 2, e * a, 6.760000000000001, 0, tM, $.Timber);
      for (let e of [-1, 1]) {
        ij(t, [e * 5, 0.2, e * n], [e * 5, 0.2, -e * n], 1.27, () => 4.3, Tj, $.Boards, 0.42, 0.88);
        for (let n of [-5, -1.7, 1.7, 5])
          sM(t, e * 5.02, 2.5, n, 0.8, 0.9, !1, e, n === 1.7 && e > 0, 0.42 + t.random() * 0.3);
      }
      let o = (e) => {
        let t = Math.abs(e * 2 - 1) * 5;
        return (
          (t > a ? r + ((5 - t) / 1.85) * 2.4000000000000004 : i + ((a - t) / a) * 1.799999999999999) - 0.2
        );
      };
      for (let e of [-1, 1]) {
        ij(t, [-e * 5, 0.2, e * n], [e * 5, 0.2, e * n], 1, o, Tj, $.Boards, 0.36, 0.82);
        for (let o of [-1, 1])
          (t.piece(o * 5, 2.3, e * n, 0.8).box(0.2, r, 0.2, o * 5, 2.35, e * 7.63, Ej, $.Plain),
            t
              .piece(o * 4, 5.7, e * n, 0.4)
              .rod([o * 5, r, e * 7.68], [o * a, i, e * 7.68], 0.12, 0.12, 4, Ej, $.Plain),
            t
              .piece(o * 1.6, 7.8, e * n, 0.36)
              .rod([o * a, i, e * 7.68], [0, 8.7, e * 7.68], 0.12, 0.12, 4, Ej, $.Plain));
        let s = e * 7.67;
        t.piece(0, 6.3, s, 0.4).box(1.5, 1.6, 0.08, 0, 6.3, s, e > 0 ? nM : Tj, e > 0 ? $.Plain : $.Boards);
        for (let n of [-1, 1]) t.box(0.14, 1.85, 0.12, n * 0.8, 6.3, s + e * 0.03, Ej, $.Plain);
        for (let n of [-1, 1]) t.box(1.75, 0.14, 0.12, 0, 6.3 + n * 0.86, s + e * 0.03, Ej, $.Plain);
        t.piece(0, 8.2, s, 0.38).box(0.16, 0.16, 1.3, 0, 8.05, e * 8.2, tM, $.Timber);
        for (let n of [-1, 1])
          sj(
            t,
            n * (e > 0 && n > 0 ? 2.35 : 1.18),
            1.85,
            s + e * 0.05,
            2.3,
            3.3,
            e,
            Tj,
            Ej,
            0.46 + (n > 0 ? 0.12 : 0),
          );
        (t.piece(0, 3.7, s, 0.6).box(5.6, 0.16, 0.18, 0, 3.62, s + e * 0.08, [0.05, 0.045, 0.04], $.Plain),
          e > 0 && t.piece(0, 1.8, s, 0.5).box(4.5, 3.2, 0.02, 0, 1.8, s - 0.02, nM, $.Plain));
      }
      for (let e of [-1, 1])
        (aj(
          t,
          [e * 5.42, 4.18, e * 8.1],
          [e * 5.42, 4.18, -e * 8.1],
          [e * a, 6.95, e * 8.1],
          [e * a, 6.95, -e * 8.1],
          1,
          1.1,
          eM,
          $.Tin,
          0,
          0.42,
        ),
          aj(
            t,
            [e * 3.25, i, e * 8.1],
            [e * 3.25, i, -e * 8.1],
            [0, 8.75, e * 8.1],
            [0, 8.75, -e * 8.1],
            1,
            1.1,
            eM,
            $.Tin,
            0,
            0.36,
          ));
      return (
        t.piece(0, 9.299999999999999, 0, 0.02).box(1.1, 1, 1.1, 0, 9.1, 0, Ej, $.Plain),
        t.box(0.8, 0.6, 1.14, 0, 9.12, 0, [0.05, 0.045, 0.04], $.Siding),
        t.lathe(
          [
            [0.95, 9.6],
            [0.05, 10.35],
          ],
          0,
          0,
          0,
          6.283,
          4,
          eM,
          $.Rust,
        ),
        t
          .rod([0, 10.299999999999999, 0], [0, 11.1, 0], 0.03, 0.03, 4, nM)
          .box(0.04, 0.05, 1, 0, 10.899999999999999, 0, nM)
          .box(0.03, 0.26, 0.3, 0, 10.95, 0.45, nM),
        cj(t, 5, n, 96, 11, Tj, eM),
        t.finish()
      );
    },
    [cr.Silo]: function () {
      let e = new rA(21),
        t = 2.35;
      e.piece(0, 0, 0, 9).lathe(
        [
          [2.6, -0.4],
          [2.6, 0.45],
          [2.15, 0.46],
        ],
        0,
        0,
        0,
        6.283,
        16,
        rM,
        $.Plain,
      );
      for (let n = 0; n < 5; n++)
        for (let r = 0; r < 8; r++) {
          let i = (r / 8) * 6.2832,
            a = ((r + 1) / 8) * 6.2832,
            o = 0.4 + (n / 5) * 12,
            s = 0.4 + ((n + 1) / 5) * 12;
          (e.piece(
            Math.cos((i + a) / 2) * t,
            (o + s) / 2,
            Math.sin((i + a) / 2) * t,
            0.24 + (1 - n / 5) * 0.6 + e.random() * 0.14,
          ),
            e.lathe(
              [
                [t, o],
                [t, s + 0.02],
              ],
              0,
              0,
              i,
              a,
              3,
              eM,
              $.Tin,
            ),
            e.lathe(
              [
                [2.4, s - 0.09],
                [2.4, s + 0.03],
              ],
              0,
              0,
              i,
              a,
              3,
              [0.13, 0.13, 0.13],
              $.Rust,
            ));
        }
      let n = [];
      for (let e = 0; e <= 4; e++)
        n.push([Math.cos((e / 4) * 1.5) * 2.43, 12.4 + Math.sin((e / 4) * 1.5) * 1.7]);
      for (let t = 0; t < 6; t++) {
        let r = (t / 6) * 6.2832;
        e.piece(Math.cos(r + 0.5) * 1.4, 13.4, Math.sin(r + 0.5) * 1.4, 0.02 + t * 0.03).lathe(
          n,
          0,
          0,
          r,
          r + 1.0472,
          3,
          eM,
          $.Tin,
        );
      }
      e.piece(0, 14.1, 0, 0).rod([0, 13.9, 0], [0, 14.600000000000001, 0], 0.28, 0.2, 7, eM, $.Tin, !0);
      for (let t = 0; t < 3; t++) {
        let n = 0.5 + t * 4;
        e.piece(0, n + 2, 2.75, 0.3 + (2 - t) * 0.12).box(0.9, 4, 0.7, 0, n + 2, 2.65, eM, $.Rust);
      }
      return (cj(e, 2.6, 2.6, 5, 12, tM, eM), e.finish());
    },
    [cr.House]: function (e = !1) {
      let t = new rA(31, e),
        n = 3.6,
        r = 4.7;
      (t.piece(0, 0, 0, 9), t.box(7.4, 0.9, 9.6, 0, 0, 0, rM, $.Brick));
      for (let e = 0; e < 5; e++)
        t.box(0.14, 0.9 + t.random() * 1.6, 0.14, t.any(3.2), 0.9, t.any(4.3), tM, $.Timber);
      (t.piece(0, 3.1, 0, 0.8).box(n * 2 - 0.2, 0.2, r * 2 - 0.2, 0, 3.1, 0, tM, $.Timber),
        t.piece(0, 1.8, 0.5, 0.86).box(n * 2 - 0.2, 2.5, 0.12, 0, 1.75, 0.5, [0.3, 0.27, 0.2], $.Plain),
        t
          .piece(0.4, 4.4, -0.6, 0.7)
          .box(0.12, 2.2, r * 2 - 0.3, 0.4, 4.35, 0, [0.24, 0.28, 0.27], $.Plain));
      let i = [0.4, 0.385, 0.345];
      for (let e of [-1, 1]) {
        (ij(t, [e * n, 0.4, e * r], [e * n, 0.4, -e * r], 1.57, () => 5.1, i, $.Siding, 0.42, 0.88),
          ij(
            t,
            [-e * n, 0.4, e * r],
            [e * n, 0.4, e * r],
            1.2,
            (e) => 5.1 + (1 - Math.abs(e * 2 - 1)) * 2.8000000000000007,
            i,
            $.Siding,
            0.36,
            0.84,
          ));
        for (let n of [-3, 0, 3])
          for (let r of [1.9, 4.4])
            (e > 0 && r < 3 && n === 0) ||
              sM(
                t,
                e * 3.62,
                r,
                n,
                0.85,
                1.3,
                !1,
                e,
                e > 0 ? n === 3 || (r > 3 && n === -3) : n === 0 && r < 3,
                0.28 + t.random() * 0.24,
              );
        for (let n of [-1.7, 1.7])
          sM(t, n, 1.9, e * 4.72, 0.85, 1.3, !0, e, e > 0 && n < 0, 0.28 + t.random() * 0.2);
        sM(t, 0, 4.7, e * 4.72, 0.9, 1.3, !0, e, e < 0, 0.24);
        for (let i of [-1, 1])
          t.piece(e * n, 2.9, i * r, 0.44).box(0.16, 5.2, 0.16, e * n, 2.95, i * r, Ej, $.Plain);
        (aj(
          t,
          [e * 4.05, 5.2, e * 5.15],
          [e * 4.05, 5.2, -e * 5.15],
          [0, 8.360000000000001, e * 5.15],
          [0, 8.360000000000001, -e * 5.15],
          3,
          1.25,
          aM,
          $.Shingles,
          0,
          0.4,
        ),
          t.piece(e * n, 5.5, 0, 0.4).box(0.1, 0.22, 10.3, e * 4.0200000000000005, 5.14, 0, Ej, $.Plain));
        for (let r = 0; r < 5; r++)
          t.piece(e * 1.8, 6.8, -4 + r * 2, 0.5 + t.random() * 0.2).rod(
            [e * n, 5.4, -4 + r * 2],
            [0, 8.180000000000001, -4 + r * 2],
            0.07,
            0.07,
            4,
            tM,
            $.Timber,
          );
      }
      let a = 4.7;
      t.piece(a, 0.4, 0, 9)
        .box(2.2, 0.35, 7.4, a, 0.42, 0, tM, $.Timber)
        .box(0.7, 0.25, 1.6, 6.1, 0.2, 0, tM, $.Timber);
      for (let e of [-3.5, -1.2, 1.2, 3.5])
        t.piece(5.65, 1.7, e, 0.24 + t.random() * 0.2).box(0.15, 2.4, 0.15, 5.65, 1.75, e, Ej, $.Plain);
      for (let e of [-1, 1]) {
        t.piece(5.65, 1.1, e * 2.35, 0.3).box(0.07, 0.08, 2.2, 5.65, 1.4, e * 2.35, Ej, $.Plain);
        for (let n = 0; n < 7; n++) t.box(0.05, 0.75, 0.05, 5.65, 1, e * (1.4 + n * 0.3), Ej, $.Plain);
      }
      (aj(
        t,
        [6.050000000000001, 2.85, 3.9],
        [6.050000000000001, 2.85, -3.9],
        [n, 3.55, 3.9],
        [n, 3.55, -3.9],
        1,
        1.3,
        eM,
        $.Rust,
        0.02,
        0.3,
      ),
        t
          .piece(n, 1.65, 0, 0.36)
          .box(0.1, 2.15, 1, 3.65, 1.68, 0, [0.05, 0.1, 0.1], $.Plain)
          .box(0.06, 0.7, 0.55, 3.7, 2.2, 0, oM, $.Lit));
      for (let e of [-1, 1]) t.box(0.14, 2.3, 0.14, 3.66, 1.7, e * 0.58, Ej, $.Plain);
      return (
        t.piece(-1.1, 3, -1.9, 9).box(0.85, 5.4, 0.7, -1.1, 2.9, -1.9, [0.16, 0.075, 0.052], $.Brick),
        t
          .piece(-1.1, 7.4, -1.9, 0.6)
          .box(0.85, 3.7, 0.7, -1.1, 7.45, -1.9, [0.16, 0.075, 0.052], $.Brick)
          .box(1.05, 0.2, 0.9, -1.1, 9.3, -1.9, rM, $.Plain),
        cj(t, n, r, 60, 2, i, eM),
        t.finish()
      );
    },
    [cr.Tree]: () => SA(vA.Oak, !1),
    [cr.Pole]: function () {
      let e = new rA(81),
        t = [0.072, 0.054, 0.04];
      (e.piece(0, 0.6, 0, 9).rod([0, -0.4, 0], [0, 1.5, 0], 0.18, 0.17, 7, t, $.Bark),
        e.piece(0, 5, 0, 0.1).rod([0, 1.4, 0], [0, 9.6, 0], 0.17, 0.12, 7, t, $.Bark, !0),
        e.box(2.6, 0.14, 0.12, 0, 8.75, 0.1, t, $.Timber));
      for (let t of [-1, 1]) e.rod([t * 0.8, 8.72, 0.16], [0, 7.95, 0.13], 0.03, 0.03, 3, [0.1, 0.1, 0.1]);
      for (let t of [-1.15, 0.6, 1.15])
        e.rod([t, 8.8, 0.1], [t, 9, 0.1], 0.055, 0.04, 6, [0.2, 0.26, 0.26], $.Plain, !0);
      return (
        e
          .piece(0.35, 7.3, 0.2, 0)
          .rod([0.36, 6.9, 0.14], [0.36, 7.8, 0.14], 0.24, 0.24, 10, [0.16, 0.165, 0.17], $.Rust, !0),
        e.finish()
      );
    },
    [cr.Fence]: function () {
      let e = new rA(91);
      e.piece(0, 0.7, -1.8, 0.5).rod(
        [0, -0.3, -1.8],
        [0.04, 1.28, -1.77],
        0.082,
        0.07,
        5,
        [0.13, 0.11, 0.088],
        $.Bark,
        !0,
      );
      for (let t of [0.45, 0.8, 1.13]) {
        e.piece(0, t, 0, 0.1 + e.random() * 0.4);
        let n = 0.011,
          r = [0.13, 0.105, 0.085],
          i = (e) => t - 0.045 * (1 - (e / 1.8) ** 2);
        for (let [t, a] of [
          [-1.8, 0],
          [0, 1.8],
        ])
          (e.face(
            [
              [0.08, i(t) - n, t, 0, t],
              [0.08, i(a) - n, a, 0, a],
              [0.08, i(a) + n, a, 0.1, a],
              [0.08, i(t) + n, t, 0.1, t],
            ],
            r,
            $.Plain,
            !0,
          ),
            e.face(
              [
                [0.069, i(t), t, 0, t],
                [0.091, i(t), t, 0.1, t],
                [0.091, i(a), a, 0.1, a],
                [0.069, i(a), a, 0, a],
              ],
              r,
              $.Plain,
              !0,
            ));
      }
      return e.finish();
    },
    [cr.Bale]: lM,
    [cr.Tower]: function () {
      let e = new rA(71),
        t = 17.2,
        n = [0.44, 0.44, 0.42],
        r = (e, n) => {
          let r = (e / 6) * 6.2832,
            i = 4.7 - (n / t) * 1.2;
          return [Math.cos(r) * i, n, Math.sin(r) * i];
        };
      for (let i = 0; i < 6; i++) {
        let a = r(i, 0);
        e.piece(a[0], 0, a[2], 9).box(1, 0.8, 1, a[0], 0.1, a[2], rM);
        for (let a = 0; a < 3; a++) {
          let o = (a / 3) * t,
            s = ((a + 1) / 3) * t,
            c = r(i, (o + s) / 2);
          (e.piece(c[0], c[1], c[2], 0.35 + a * 0.12 + e.random() * 0.2),
            e.rod(r(i, o), r(i, s), 0.19, 0.18, 6, n, $.Plain),
            e.rod(r(i, o), r(i + 1, s), 0.04, 0.04, 3, n),
            e.rod(r(i + 1, o), r(i, s), 0.04, 0.04, 3, n),
            e.rod(r(i, s), r(i + 1, s), 0.09, 0.09, 4, n));
        }
      }
      e.piece(0, 8, 0, 0.7).rod([0, 0, 0], [0, t, 0], 0.42, 0.42, 10, n);
      let i = [
        [0.4, 15.6],
        [2.2, 16.3],
        [3.6, 17.599999999999998],
        [4.05, 19.4],
        [4.05, 22.2],
      ];
      for (let r = 0; r < 8; r++) {
        let a = (r / 8) * 6.2832,
          o = a + 0.7854;
        (e.piece(Math.cos(a + 0.39) * 3.4, 19.2, Math.sin(a + 0.39) * 3.4, 0.14 + e.random() * 0.4),
          e.lathe(i, 0, 0, a, o, 4, n, $.Tin),
          e.lathe(
            [
              [4.08, 19.9],
              [4.08, 21.099999999999998],
            ],
            0,
            0,
            a,
            o,
            4,
            Tj,
            $.Plain,
          ),
          e.lathe(
            [
              [3.6, 17.9],
              [4.85, 17.919999999999998],
              [4.85, 17.82],
              [3.6, 17.8],
            ],
            0,
            0,
            a,
            o,
            3,
            [0.15, 0.15, 0.15],
            $.Rust,
          ));
        for (let r of [1.2, 1.7])
          e.lathe(
            [
              [4.8, t + r],
              [4.8, t + r + 0.05],
            ],
            0,
            0,
            a,
            o,
            3,
            n,
            $.Plain,
          );
        e.piece(Math.cos(a + 0.39) * 2, 23.2, Math.sin(a + 0.39) * 2, 0.02 * r).lathe(
          [
            [4.3, 22.15],
            [0.3, 24.1],
          ],
          0,
          0,
          a,
          o,
          4,
          n,
          $.Rust,
        );
      }
      return (
        e
          .piece(0, 24.2, 0, 0)
          .rod([0, 23.9, 0], [0, 25, 0], 0.18, 0.12, 6, n)
          .box(0.34, 0.34, 0.34, 0, 25.1, 0, [1, 0.12, 0.05], $.Lit),
        e.finish()
      );
    },
    [cr.Pump]: function () {
      let e = new rA(61),
        t = 10.2,
        n = (e, n, r) => {
          let i = 1.25 - (r / t) * 1.02;
          return [e * i, r, n * i];
        },
        r = [0.13, 0.13, 0.13],
        i = [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ],
        a = [0, 2.8, 5.4, 7.8, t];
      for (let o = 0; o < 4; o++) {
        let s = a[o] ?? 0,
          c = a[o + 1] ?? t;
        (e.piece(0, (s + c) / 2, 0, o === 0 ? 9 : 0.75 - o * 0.12),
          i.forEach(([t, a], o) => {
            let l = i[(o + 1) % 4] ?? i[0];
            (e.rod(n(t, a, s), n(t, a, c), 0.05, 0.045, 4, r, $.Rust),
              e.rod(n(t, a, s), n(l[0], l[1], c), 0.022, 0.022, 3, r, $.Rust),
              e.rod(n(t, a, c), n(l[0], l[1], c), 0.03, 0.03, 3, r, $.Rust));
          }));
      }
      (e
        .piece(0, 0, 0, 9)
        .rod([1.9, -0.2, 0.6], [1.9, 0.7, 0.6], 1.05, 1.05, 14, eM, $.Rust)
        .rod([1.9, 0.5, 0.6], [1.9, 0.52, 0.6], 1.02, 1.02, 14, [0.02, 0.025, 0.028], $.Glass, !0),
        e.piece(0, 10.6, 0.5, 0.06));
      for (let t = 0; t < 16; t++) {
        let n = (t / 16) * 6.2832,
          r = (e, t, r) => [Math.cos(n + t) * e, 10.6 + Math.sin(n + t) * e, 0.55 + r, e, t];
        e.face(
          [r(0.42, -0.08, 0), r(1.5, -0.13, -0.1), r(1.5, 0.13, 0.12), r(0.42, 0.12, 0.06)],
          eM,
          $.Sail,
          !0,
        );
      }
      return (
        e.piece(0, 10.6, -0.6, 0.16).rod([0, 10.6, 0.5], [0, 10.6, -1.3], 0.05, 0.03, 4, r, $.Rust),
        e.face(
          [
            [0, 10.3, -1.1, 0, 0],
            [0, 10.1, -2.3, 1, 0],
            [0, 11.1, -2.3, 1, 1],
            [0, 10.85, -1.1, 0, 1],
          ],
          [0.3, 0.06, 0.04],
          $.Tin,
          !0,
        ),
        e.finish()
      );
    },
    [cr.Shed]: function (e = !1) {
      let t = new rA(41, e);
      for (let e = 0; e <= 4; e++) {
        let n = -5.85 + (e / 4) * 11.7;
        (t.piece(n, 1.8, 3, t.random() < 0.4 ? 9 : 0.7).box(0.2, 3.9, 0.2, n, 1.9, 2.9, tM, $.Timber),
          t.piece(n, 1.5, -3, t.random() < 0.6 ? 9 : 0.8).box(0.2, 3, 0.2, n, 1.4, -2.88, tM, $.Timber),
          t
            .piece(n, 3.5, 0, 0.5 + t.random() * 0.2)
            .rod([n, 3.75, 3], [n, 2.95, -3], 0.09, 0.09, 4, tM, $.Timber));
      }
      ij(t, [6, 0, -3], [-6, 0, -3], 1.2, () => 2.95, eM, $.Rust, 0.3, 0.7);
      for (let e of [-1, 1])
        ij(
          t,
          [e * 6, 0, e * 3],
          [e * 6, 0, -e * 3],
          1,
          (t) => (e > 0 ? 3.75 - t * 0.8 : 2.95 + t * 0.8),
          eM,
          $.Rust,
          0.25,
          0.65,
        );
      (t.piece(0, 3.75, 3, 0.45).box(12, 0.24, 0.12, 0, 3.7, 3, tM, $.Timber),
        aj(
          t,
          [6.3, 2.85, -3.4],
          [-6.3, 2.85, -3.4],
          [6.3, 3.98, 3.6],
          [-6.3, 3.98, 3.6],
          1,
          1.05,
          eM,
          $.Tin,
          0,
          0.4,
        ));
      let n = [0.045, 0.11, 0.13];
      (t.piece(-2.6, 1, 0.4, 0.95),
        t
          .box(0.75, 0.75, 1.9, -2.6, 1.25, 1.15, n)
          .box(0.95, 0.35, 1.5, -2.6, 0.95, -0.3, [0.05, 0.05, 0.05]),
        t.box(0.78, 0.5, 0.06, -2.6, 1.22, 2.12, nM).box(1.3, 0.1, 1.3, -2.6, 2.7, -0.4, n));
      for (let e of [-1, 1]) {
        (cM(t, -2.6 + e * 0.85, 0.82, -0.45, 0.82, 0.42), cM(t, -2.6 + e * 0.62, 0.45, 1.7, 0.45, 0.26));
        for (let n of [-0.95, 0.2])
          t.rod([-2.6 + e * 0.55, 1.3, n], [-2.6 + e * 0.58, 2.7, n], 0.035, 0.035, 4, nM);
      }
      t.rod([-2.35, 1.6, 1.4], [-2.35, 2.5, 1.4], 0.05, 0.05, 6, [0.06, 0.05, 0.045], $.Rust);
      for (let [e, n] of [
        [1.2, -1.8],
        [1.95, -2],
        [1.7, -1.2],
      ])
        t.piece(e, 0.5, n, 0.85).rod(
          [e, 0, n],
          [e, 0.95, n],
          0.32,
          0.32,
          10,
          e > 1.8 ? [0.05, 0.075, 0.14] : [0.17, 0.06, 0.03],
          $.Rust,
          !0,
        );
      for (let e = 0; e < 6; e++)
        t.piece(4, 0.3, -1.4 + e * 0.24, 0.9).rod(
          [2.9, 0.14 + (e % 2) * 0.2, -1.9 + e * 0.18],
          [5.2, 0.14 + (e % 2) * 0.2, -1.9 + e * 0.18],
          0.1,
          0.09,
          5,
          tM,
          $.Timber,
          !0,
        );
      return (cj(t, 6, 3, 16, 9, tM, eM), t.finish());
    },
    [cr.Bin]: function () {
      let e = new rA(22),
        t = 2.9;
      e.piece(0, 0, 0, 9).lathe(
        [
          [3.1999999999999997, -0.4],
          [3.1999999999999997, 0.3],
          [0, 0.31],
        ],
        0,
        0,
        0,
        6.283,
        16,
        rM,
        $.Plain,
      );
      for (let n = 0; n < 2; n++)
        for (let r = 0; r < 8; r++) {
          let i = (r / 8) * 6.2832,
            a = 0.3 + n * 2.3;
          (e.piece(
            Math.cos(i + 0.39) * t,
            a + 1.15,
            Math.sin(i + 0.39) * t,
            0.3 + (1 - n) * 0.4 + e.random() * 0.25,
          ),
            e.lathe(
              [
                [t, a],
                [t, a + 2.32],
              ],
              0,
              0,
              i,
              i + 0.7854,
              3,
              eM,
              $.Tin,
            ));
        }
      for (let t = 0; t < 8; t++) {
        let n = (t / 8) * 6.2832;
        e.piece(Math.cos(n + 0.39) * 1.6, 5.6000000000000005, Math.sin(n + 0.39) * 1.6, 0.03 * t).lathe(
          [
            [3.08, 4.78],
            [0.35, 6.45],
          ],
          0,
          0,
          n,
          n + 0.7854,
          2,
          eM,
          $.Tin,
        );
      }
      return (
        e
          .piece(0, 6.6000000000000005, 0, 0)
          .rod([0, 6.300000000000001, 0], [0, 6.75, 0], 0.4, 0.3, 8, eM, $.Tin, !0),
        e.piece(t, 1.3, 0, 0.42).box(0.1, 1.9, 0.95, 2.92, 1.35, 0, [0.12, 0.12, 0.12], $.Rust),
        cj(e, 2.4, 2.4, 3, 9, tM, eM),
        e.finish()
      );
    },
    [cr.Tank]: function () {
      let e = new rA(51),
        t = [0.46, 0.45, 0.42];
      e.piece(0, 0, 0, 9);
      for (let t of [-0.9, 0.9]) e.box(0.3, 0.7, 0.9, t, 0.2, 0, rM, $.Plain);
      e.piece(0, 1, 0, 0.5);
      for (let n of [-1, 1])
        (e.rod([0, 1.05, 0], [n * 1.45, 1.05, 0], 0.56, 0.56, 12, t),
          e.rod([n * 1.45, 1.05, 0], [n * 1.72, 1.05, 0], 0.56, 0.4, 12, t),
          e.rod([n * 1.72, 1.05, 0], [n * 1.86, 1.05, 0], 0.4, 0.05, 12, t));
      return (
        e.rod([0, 1.55, 0], [0, 1.82, 0], 0.17, 0.17, 8, [0.12, 0.12, 0.12], $.Plain, !0),
        e.finish()
      );
    },
    [cr.Wash]: function () {
      let e = new rA(52);
      for (let t of [-1, 1])
        (e
          .piece(t * 3.2, 1, 0, 0.9)
          .rod([t * 3.2, -0.2, 0], [t * 3.2, 2.15, 0], 0.06, 0.05, 6, tM, $.Timber),
          e.box(0.08, 0.08, 1, t * 3.2, 2.1, 0, tM, $.Timber),
          e
            .piece(0, 2.05, t * 0.4, 0.6)
            .rod([-3.2, 2.08, t * 0.4], [3.2, 2.08, t * 0.4], 0.009, 0.009, 3, [0.3, 0.3, 0.3]));
      for (let [t, n, r, i, a] of [
        [-2.3, 1.3, 1.25, 0.4, [0.62, 0.6, 0.55]],
        [-0.8, 1.2, 1.3, 0.4, [0.5, 0.56, 0.6]],
        [0.55, 0.62, 0.72, 0.4, [0.42, 0.09, 0.06]],
        [1.4, 0.55, 0.95, 0.4, [0.05, 0.075, 0.15]],
        [2.3, 0.7, 0.7, 0.4, [0.6, 0.57, 0.5]],
        [-1.9, 1.5, 1.1, -0.4, [0.55, 0.45, 0.24]],
        [0.1, 0.6, 0.75, -0.4, [0.16, 0.26, 0.2]],
        [1.6, 1.4, 1.2, -0.4, [0.62, 0.6, 0.56]],
      ]) {
        let o = 2.07;
        e.piece(t, o, i, e.random() * 0.3);
        for (let s = 0; s < 4; s++)
          for (let c = 0; c < 3; c++) {
            let l = (e, a) => [t + (e / 3 - 0.5) * n, o - (a / 4) * r, i, (e / 3) * n, (a / 4) * r];
            e.face([l(c, s + 1), l(c + 1, s + 1), l(c + 1, s), l(c, s)], a, $.Cloth, !0);
          }
      }
      return e.finish();
    },
    [cr.Elevator]: function (e = !1) {
      let t = new rA(97, e),
        n = [0.36, 0.35, 0.32],
        r = $.Siding;
      t.piece(0, 0, 0, 9).box(11, 1.4, 11, 0, 0.3, 0, rM);
      for (let e of [-1, 1])
        (ij(t, [e * 5, 1, e * 5], [e * 5, 1, -e * 5], 2.5, () => 21, n, r, 0.3, 0.8),
          ij(t, [-e * 5, 1, e * 5], [e * 5, 1, e * 5], 2.5, () => 21, n, r, 0.3, 0.8),
          aj(
            t,
            [e * 5.4, 21.6, e * 5.4],
            [e * 5.4, 21.6, -e * 5.4],
            [e * 2, 24.4, e * 5.4],
            [e * 2, 24.4, -e * 5.4],
            1,
            1.8,
            eM,
            $.Rust,
            0,
            0.3,
          ),
          ij(t, [e * 2.2, 23.5, e * 5], [e * 2.2, 23.5, -e * 5], 2.5, () => 5.4, n, r, 0.1, 0.4),
          ij(
            t,
            [-e * 2.2, 21, e * 5],
            [e * 2.2, 21, e * 5],
            2.2,
            (e) => 7.9 + (1 - Math.abs(e * 2 - 1)) * 1.5,
            n,
            r,
            0.1,
            0.4,
          ),
          aj(
            t,
            [e * 2.6, 28.7, e * 5.3],
            [e * 2.6, 28.7, -e * 5.3],
            [0, 30.5, e * 5.3],
            [0, 30.5, -e * 5.3],
            1,
            1.8,
            eM,
            $.Rust,
            0,
            0.2,
          ),
          sM(t, 0, 26.5, e * 5.02, 1.1, 1.4, !0, e, e > 0, 0.2));
      ij(t, [9, 0, 4], [9, 0, -4], 2, () => 5, eM, $.Rust, 0.2, 0.7);
      for (let e of [-1, 1]) ij(t, [5, 0, e * 4], [9, 0, e * 4], 2, () => 5, eM, $.Rust, 0.2, 0.7);
      return (
        aj(t, [9.4, 4.9, 4.3], [9.4, 4.9, -4.3], [5, 6.6, 4.3], [5, 6.6, -4.3], 1, 1.8, eM, $.Tin, 0, 0.2),
        cj(t, 6, 6, 90, 12, n, eM),
        t.finish()
      );
    },
    [cr.Church]: function (e = !1) {
      let t = new rA(98, e),
        n = [0.44, 0.425, 0.385];
      t.piece(0, 0, 0, 9).box(7.4, 0.9, 13.4, 0, 0.1, 0, rM, $.Brick);
      for (let e of [-1, 1]) {
        (ij(t, [e * 3.6, 0.4, e * 6.6], [e * 3.6, 0.4, -e * 6.6], 1.7, () => 4.4, n, $.Siding, 0.3, 0.7),
          ij(
            t,
            [-e * 3.6, 0.4, e * 6.6],
            [e * 3.6, 0.4, e * 6.6],
            1.2,
            (e) => 4.4 + (1 - Math.abs(e * 2 - 1)) * 3.6,
            n,
            $.Siding,
            0.25,
            0.7,
          ),
          aj(
            t,
            [e * 4, 4.5, e * 6.9],
            [e * 4, 4.5, -e * 6.9],
            [0, 8.5, e * 6.9],
            [0, 8.5, -e * 6.9],
            2,
            1.7,
            aM,
            $.Shingles,
            0,
            0.35,
          ));
        for (let n of [-4.4, -1.5, 1.5, 4.4]) sM(t, e * 3.62, 2.8, n, 0.8, 2.2, !1, e, !0, 0.35);
        ij(
          t,
          [e * 1.35, 0, 8.6 - (e > 0 ? 0 : 2.6)],
          [e * 1.35, 0, 8.6 - (e > 0 ? 2.6 : 0)],
          1.3,
          () => 11.5,
          n,
          $.Siding,
          0.2,
          0.6,
        );
      }
      return (
        ij(t, [-1.35, 0, 8.6], [1.35, 0, 8.6], 1.35, () => 11.5, n, $.Siding, 0.2, 0.6),
        ij(t, [1.35, 8, 6], [-1.35, 8, 6], 1.35, () => 3.5, n, $.Siding, 0.2, 0.6),
        sM(t, 0, 9.8, 8.62, 0.9, 1.5, !0, 1, !1, 0.15),
        t.piece(0, 1.4, 8.6, 0.4).box(1.5, 2.6, 0.1, 0, 1.5, 8.65, [0.16, 0.03, 0.022], $.Boards),
        t.piece(0, 14.5, 7.3, 0.08).lathe(
          [
            [2.05, 11.4],
            [0.04, 18.6],
          ],
          0,
          7.3,
          0.785,
          7.068,
          4,
          aM,
          $.Shingles,
        ),
        cj(t, 3.4, 6.4, 60, 0, n, eM),
        t.finish()
      );
    },
  },
  dM = new fo(),
  fM = new go(),
  pM = new go();
function mM(e) {
  (pM.copy(e.matrixWorld).invert(),
    dM.setFromProjectionMatrix(
      fM.multiplyMatrices(e.projectionMatrix, pM),
      e.coordinateSystem,
      e.reversedDepth,
    ));
}
function hM(e, t, n, r) {
  for (let { normal: i, constant: a } of dM.planes) if (i.x * e + i.y * t + i.z * n + a < -r) return !1;
  return !0;
}
var gM = {
    [cr.Barn]: 1.9,
    [cr.Silo]: 1.5,
    [cr.House]: 1.8,
    [cr.Tower]: 1.4,
    [cr.Shed]: 1.3,
    [cr.Elevator]: 2.4,
    [cr.Church]: 1.8,
    [cr.Tree]: 1.1,
    [cr.Fence]: 0.2,
    [cr.Bale]: 0.9,
    [cr.Pole]: 0.1,
  },
  _M = (e) =>
    e !== cr.Tree && e !== cr.Pole && e !== cr.Fence && e !== cr.Bale && e !== cr.Tank && e !== cr.Wash,
  vM = 125,
  yM = 330,
  bM = 170,
  xM = 75,
  SM = new Set([cr.Bale, cr.Barn, cr.House, cr.Shed, cr.Elevator, cr.Church]),
  CM = 44;
function wM(e) {
  let t = e.getAttribute(`pivot`),
    n = new Map(),
    { array: r } = t;
  for (let e = 0; e < t.count; e++) {
    let i = e * 4;
    if (e && r[i] === r[i - 4] && r[i + 1] === r[i - 3] && r[i + 2] === r[i - 2] && r[i + 3] === r[i - 1])
      continue;
    let a = Float32Array.of(t.getX(e), t.getY(e), t.getZ(e), t.getW(e));
    (a[3] ?? 9) <= 1 && n.set(a.join(), a);
  }
  let i = [...n.values()].sort((e, t) => (e[3] ?? 0) - (t[3] ?? 0)),
    a = Math.max(1, i.length / CM);
  return Array.from(
    { length: Math.min(i.length, CM) },
    (e, t) => i[Math.floor(t * a)] ?? new Float32Array(4),
  );
}
var TM = (e) => (Math.random() - 0.5) * 2 * e,
  EM = 1e9,
  eN = 380;
function tN(e, t, n) {
  let r = new vs();
  r.setIndex(e.index);
  for (let t of Object.keys(e.attributes)) r.setAttribute(t, e.getAttribute(t));
  let [i, a, o] = [`stand`, `broke`, `own`].map((e) => {
    let t = new _s(new Float32Array(Math.max(1, n) * 4), 4);
    return (t.setUsage(ex), r.setAttribute(e, t), t);
  });
  r.instanceCount = n;
  let s = new Ts(r, t);
  return (
    (s.frustumCulled = !1),
    (s.castShadow = !0),
    (s.receiveShadow = !0),
    { mesh: s, geometry: r, stand: i, broke: a, own: o }
  );
}
function nN(e, t) {
  let n = new ps(),
    r = _A(gA.Plain, t),
    i = _A(gA.Thin, t),
    a = _A(gA.Leafy, t),
    o = new Map(),
    s = [],
    c = [],
    l = (e, t, r, i, a) => {
      let o = { members: e, near: tN(r, t, e.length), far: i && tN(i, t, e.length), reach: a };
      return (n.add(o.near.mesh), o.far && ((o.far.mesh.castShadow = !1), n.add(o.far.mesh)), c.push(o), o);
    },
    u = (e) => Tn.flatMap((t, n) => (t.kind === e ? [n] : []));
  for (let e of Object.keys(uM).map(Number)) {
    if (e === cr.Tree) continue;
    let n = uM[e]();
    o.set(e, wM(n));
    let a = e === cr.Fence,
      s = t && !a && !SM.has(e),
      c = a || s ? void 0 : t && e === cr.Bale ? lM(!0, !0) : SM.has(e) ? uM[e](!0) : n,
      d = l(u(e), e === cr.Pole ? i : r, n, c, s ? 1 / 0 : a ? yM : e === cr.Bale ? xM : bM);
    a && (d.near.mesh.castShadow = !1);
  }
  let d = u(cr.Tree).map((e) => ({ index: e, prop: Tn[e] })),
    f = t ? { [vA.Elm]: vA.Oak, [vA.Willow]: vA.Cottonwood, [vA.Spruce]: vA.Cedar } : {},
    p = (e) => {
      let t = yA(e.look, e.x, e.z, e.seed);
      return f[t] ?? t;
    };
  for (let e of [vA.Cottonwood, vA.Oak, vA.Elm, vA.Cedar, vA.Spruce, vA.Willow, vA.Dead].filter(
    (e) => f[e] === void 0,
  ))
    l(
      d.flatMap(({ index: t, prop: n }) => (n && p(n) === e ? [t] : [])),
      a,
      SA(e, !1),
      SA(e, !0),
      vM,
    );
  let m;
  {
    let e = tN(SA(vA.Oak, !0), a, eN),
      t = 77,
      r = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
    for (let t = 0; t < eN;) {
      let n = r() < 0.5,
        i = 890 + r() ** 1.4 * 1100,
        a = r() * Math.PI * 2,
        o = Math.cos(a) * i,
        s = Math.sin(a) * i,
        c = (Math.floor((n ? o : s) / 220) + (r() < 0.5 ? 0.07 : 0.5)) * 220,
        l = 6 + Math.floor(r() * 20);
      for (let i = 0; i < l && t < eN; i++, t++) {
        let a = (n ? s : o) + i * 11 + TM(3),
          l = n ? c + TM(3) : a,
          u = n ? a : c + TM(3);
        (e.stand.setXYZW(t, l, ga(l, u), u, r() * 6),
          e.own.setXYZW(t, 0.7 + r() * 0.35, r(), 0, 1),
          e.broke.setXYZW(t, EM, 0, 0, 0));
      }
    }
    ((e.mesh.castShadow = !1), (m = e.mesh), n.add(e.mesh));
  }
  let h = new Float32Array(Tn.length * 4),
    g = new Uint8Array(Tn.length),
    _ = new Float64Array(Tn.length).fill(1 / 0),
    v = [],
    y = 0,
    b = -1,
    x = -1,
    S = Tn.map((e, t) => ({ prop: e, index: t })).filter(({ prop: e }) => e.kind === cr.Pole),
    C = [];
  for (let e = 1; e < S.length; e++) {
    let t = S[e - 1],
      n = S[e];
    t &&
      n &&
      t.prop.x === n.prop.x &&
      n.prop.z - t.prop.z < 100 &&
      n.prop.z > t.prop.z &&
      C.push({ a: t.index, b: n.index });
  }
  let w = new ds(new Float32Array(C.length * 3 * 8 * 2 * 3), 3),
    T = new xs(new rs(), vv(new bs({ color: 328965 })));
  (T.geometry.setAttribute(`position`, w), (T.frustumCulled = !1), n.add(T));
  function E() {
    let e = 0;
    for (let { a: t, b: n } of C) {
      let r = Tn[t],
        i = Tn[n];
      if (!r || !i) continue;
      let a = g[t] || g[n];
      for (let t of [-1.15, 0.6, 1.15])
        for (let n = 0; n < 8; n++)
          for (let o of [n, n + 1]) {
            let n = o / 8,
              s = 4 * n * (1 - n) * 1.5;
            w.setXYZ(e++, r.x + t, a ? -50 : r.y + (i.y - r.y) * n + 9 - s, r.z + (i.z - r.z) * n);
          }
    }
    w.needsUpdate = !0;
  }
  let D = new Float32Array(Tn.length * 4),
    O = new Float32Array(Tn.length * 4);
  Tn.forEach((e, t) => {
    (D.set([e.x, e.y - 0.05, e.z, e.yaw], t * 4),
      O.set([e.size, e.seed, e.look * 0.45, gM[e.kind] ?? 0.6], t * 4));
  });
  let k = new Int32Array(Tn.length).fill(-1),
    A = new Uint8Array(Tn.length),
    j = new Uint8Array(Tn.length);
  c.forEach(({ members: e }, t) => e.forEach((e) => (j[e] = t)));
  function ee(e, t, n) {
    let r = e.stand.array,
      i = e.own.array,
      a = e.broke.array;
    for (let e = 0, o = t * 4, s = n * 4; e < 4; e++, o++, s++)
      ((r[o] = D[s] ?? 0), (i[o] = O[s] ?? 0), (a[o] = h[s] ?? 0));
    k[n] = t;
  }
  let te = (e, t) => {
      ((e.geometry.instanceCount = t), (e.mesh.visible = t > 0));
      for (let n of [e.stand, e.broke, e.own])
        (n.clearUpdateRanges(), n.addUpdateRange(0, t * 4), (n.needsUpdate = t > 0));
    },
    ne = 1,
    M = 1,
    re = 1 / 0,
    N = ({ far: e, reach: t }) => (e || t === 1 / 0 ? t * ne : Math.min(t, re * 0.3)),
    ie = { x: 1 / 0, y: 0, z: 0, ax: 0, ay: 0, az: 0, fov: 0 },
    ae = c.length;
  function oe(e) {
    let { x: t, y: n, z: r } = e.position,
      i = e.matrixWorld.elements,
      a = (i[8] ?? 0) * ie.ax + (i[9] ?? 0) * ie.ay + (i[10] ?? 0) * ie.az,
      o = Math.hypot(t - ie.x, n - ie.y, r - ie.z),
      s = Math.abs(e.fov - ie.fov);
    return o > 12 || a < 0.996 || s > 6 ? 2 : +(o > 5 || a < 0.9988 || s > 2);
  }
  function se(e, t) {
    let { x: n, y: r, z: i } = e.position;
    if (ae >= c.length || t) {
      let t = e.matrixWorld.elements;
      (Object.assign(ie, { x: n, y: r, z: i, ax: t[8] ?? 0, ay: t[9] ?? 0, az: t[10] ?? 0, fov: e.fov }),
        (ae = 0));
    }
    mM(e);
    for (let e = t ? 1 / 0 : Tn.length / 4; ae < c.length && e > 0; ae++) {
      let t = c[ae];
      if (!t) continue;
      let { members: r, near: a, far: o } = t,
        s = N(t);
      e -= r.length;
      let l = a.mesh.castShadow ? 55 : 0,
        u = 0,
        d = 0;
      for (let e of r) {
        let t = D[e * 4] ?? 0,
          r = D[e * 4 + 1] ?? 0,
          c = D[e * 4 + 2] ?? 0,
          f = Math.abs(t - n),
          p = Math.abs(c - i),
          m = f < s && p < s;
        if (((k[e] = -1), (!m && !o) || f > re || p > re)) continue;
        let g = ix.value - (h[e * 4] ?? EM),
          _ = g > -1 && g < 16,
          v = 18 + (f + p) * 0.09 + (m ? l : 0);
        (_ || hM(t, r + 8, c, v)) && ((A[e] = +!!m), m ? ee(a, u++, e) : o && ee(o, d++, e));
      }
      (te(a, u), o && te(o, d));
    }
  }
  function ce(e) {
    let t = c[j[e] ?? 0],
      n = b2.camera?.position;
    if (!t || !n) return;
    let r = k[e] ?? -1;
    if (r >= 0) {
      let { broke: n } = A[e] || !t.far ? t.near : t.far;
      for (let t = 0; t < 4; t++) n.array[r * 4 + t] = h[e * 4 + t] ?? 0;
      tx(n, r * 4, 4);
      return;
    }
    let i = N(t),
      a = Math.abs((D[e * 4] ?? 0) - n.x) < i && Math.abs((D[e * 4 + 2] ?? 0) - n.z) < i,
      o = a ? t.near : t.far;
    if (!o) return;
    let s = o.mesh.visible ? o.geometry.instanceCount : 0;
    ((A[e] = +!!a), ee(o, s, e), te(o, s + 1));
  }
  function le(e) {
    let t = Tn[e],
      n = b2.camera?.position;
    if (!t || !n) return [0, 0];
    let r = Y.foot.value.x - n.x,
      i = Y.foot.value.y - n.z,
      a = Math.hypot(r, i) || 1,
      o = ((t.x - n.x) * r + (t.z - n.z) * i) / a,
      s = ((t.x - n.x) * -i + (t.z - n.z) * r) / a;
    if (a > 130 || o < 0 || o > a || Math.abs(s) > 16) return [0, 0];
    let c = (s < 0 ? -30 : 30) * (1 - Math.abs(s) / 20);
    return [(-i / a) * c, (r / a) * c];
  }
  function ue(t) {
    ((b = t), g.fill(0));
    for (let e = 0; e < Tn.length; e++) h.set([EM, 0, 0, 0], e * 4);
    ((ie.x = 1 / 0),
      (_ = tr(b, 180)),
      (v = [..._.keys()].filter((e) => _[e] !== 1 / 0).sort((e, t) => (_[e] ?? 0) - (_[t] ?? 0))),
      (y = 0),
      e.clear(),
      (s.length = 0),
      E());
  }
  function de(t, n, r, i, a) {
    let c = Tn[t];
    if (
      !c ||
      g[t] ||
      ((g[t] = 1),
      (function (e, t, n, r, i) {
        let [a, o] = i ? le(e) : [0, 0];
        (h.set([t, n + a, r + o, +!!i], e * 4), ce(e));
      })(t, a ? ix.value - 60 : ix.value, r * 0.55, i * 0.55, n),
      c.kind === cr.Pole && E(),
      a)
    )
      return;
    let { x: l, y: u, z: d, size: f } = c,
      p = Math.cos(c.yaw),
      m = Math.sin(c.yaw),
      _ = n ? 7 : 0.55,
      v = (t, a, o, s, c, h, g, v = 0) => {
        let y = (t * p + o * m) * f,
          b = (-t * m + o * p) * f,
          x = Math.hypot(y, b) || 1,
          S = 0.75 + Math.random() * 0.5;
        e.tear(
          l + y,
          u + a * f,
          d + b,
          n ? (y / x) * _ + TM(4) : r * _ * (0.5 + Math.random() * 0.7) + TM(4),
          n ? 5 + Math.random() * 9 : 4 + Math.random() * 5,
          n ? (b / x) * _ + TM(4) : i * _ * (0.5 + Math.random() * 0.7) + TM(4),
          s,
          c,
          h,
          g[0] * S,
          g[1] * S,
          g[2] * S,
          n,
          v,
          a * f,
        );
      },
      y = [0.17, 0.176, 0.18],
      b = [0.12, 0.09, 0.065],
      x = [0.36, 0.25, 0.1],
      S = (e = !1) => gm({ kind: pm.Broke, isSeen: x2(l, u + 4, d), seat: -1, by: -1, prop: c, isWall: e });
    (c.kind === cr.Tree || c.kind === cr.Pole) && S();
    let C = (e, t, n, r) => {
        for (let i = 0; i < e * M; i++) {
          let e = Math.random() * Math.PI * 2;
          fx(
            l + TM(t),
            u + Math.random() * n,
            d + TM(r),
            Math.cos(e) * 8,
            2 + Math.random() * 4,
            Math.sin(e) * 8,
            1.8 + Math.random() * 1.4,
            4.2,
            0.4,
            0.25,
            1.1,
          );
        }
      },
      w = (t, a, h, g = 1) => {
        let _ = gM[c.kind] ?? 1,
          v = Y.foot.value.x - l,
          y = Y.foot.value.y - d,
          x = Math.hypot(v, y) || 1,
          [S, C] = n ? [(y / x) * 11 + (v / x) * 3, (-v / x) * 11 + (y / x) * 3] : [r * 0.35, i * 0.35];
        for (let [r = 0, i = 0, a = 0, h = 0] of o.get(c.kind) ?? []) {
          let o = l + (r * p + a * m) * f,
            c = u + i * f,
            v = d + (-r * m + a * p) * f,
            y = h * _;
          for (let r = 0; r < 9 * M; r++) {
            let r = t[Math.floor(Math.random() * t.length)] ?? b,
              i = 0.7 + Math.random() * 0.6,
              a = n && Math.random() < 0.4;
            e.tear(
              o + TM(0.7),
              c + TM(0.6),
              v + TM(0.7),
              S * (0.4 + Math.random() * 0.8) + TM(5),
              1 + Math.random() * 7,
              C * (0.4 + Math.random() * 0.8) + TM(5),
              0.03 + Math.random() ** 2 * 0.09,
              0.016 + Math.random() * 0.02,
              0.28 + Math.random() ** 2 * 1.2,
              r[0] * i,
              r[1] * i,
              r[2] * i,
              a,
              y + Math.random() * 0.12,
              Math.max(0, c - u),
            );
          }
          s.push({
            at: ix.value + y,
            blow: () => {
              for (let e = 0; e < 3 * M; e++)
                fx(
                  o + TM(1.2),
                  c + TM(0.8),
                  v + TM(1.2),
                  S * 0.7 + TM(5),
                  0.5 + Math.random() * 3.5,
                  C * 0.7 + TM(5),
                  1.3 + Math.random() * 1.5,
                  2.2 + Math.random() * 2.2,
                  0.36 * g,
                  0.36,
                  1.45,
                );
            },
          });
        }
        for (let e = 0; e < 3; e++)
          s.push({
            at: ix.value + _ * (0.55 + e * 0.24),
            blow: () => {
              for (let e = 0; e < 12 * M; e++) {
                let e = Math.random() * Math.PI * 2,
                  [t, n] = [Math.cos(e), Math.sin(e)];
                fx(
                  l + t * a * 0.8,
                  u + 0.5 + Math.random() * 1.4,
                  d + n * h * 0.8,
                  t * 9 + S * 0.3,
                  0.4 + Math.random() * 1.6,
                  n * 9 + C * 0.3,
                  2.4 + Math.random() * 2,
                  4.4 + Math.random() * 2.4,
                  0.34 * g,
                  0.26,
                  1.25,
                );
              }
            },
          });
        s.sort((e, t) => e.at - t.at);
      },
      T = [0.56, 0.4, 0.23],
      D = [0.2, 0.034, 0.024],
      O = [0.4, 0.385, 0.345],
      k = c.look > 0;
    switch (c.kind) {
      case cr.Barn:
        w(k ? [T, b, b] : [T, D, D, b], 5, 7);
        for (let e = 0; e < 18; e++)
          v(TM(4), Math.random() * 4, TM(6), 0.07, 0.03, 0.4 + Math.random() * 0.4, x, Math.random() * 1.4);
        (C(24, 5, 6, 7), S(!0));
        break;
      case cr.Silo:
      case cr.Bin:
        (w([y, x, x], 2.4, 2.4, 0.8), C(9, 2, 8, 2), S());
        break;
      case cr.House:
      case cr.Church:
        w([T, O, O, b], 4, 5);
        for (let e = 0; e < 16; e++)
          v(
            TM(3.4),
            5.5 + Math.random() * 2,
            TM(4.6),
            0.3,
            0.025,
            0.42,
            [0.06, 0.054, 0.05],
            Math.random() * 0.9,
          );
        (C(16, 4, 5, 4), S(!0));
        break;
      case cr.Elevator:
        (w([T, O, b], 6, 6, 1.3), C(30, 6, 24, 6), S(!0));
        break;
      case cr.Shed:
        (w([b, y], 5, 3, 0.7), C(9, 5, 3, 3), S());
        break;
      case cr.Tower:
        for (let e = 0; e < 90; e++) {
          let e = Math.random() * 6.3,
            t = 3 + Math.random() * 11;
          fx(
            l + TM(3),
            u + 14 + Math.random() * 9,
            d + TM(3),
            Math.cos(e) * t,
            -2 - Math.random() * 9,
            Math.sin(e) * t,
            1.5 + Math.random() * 1.2,
            3.2,
            0.5,
            1,
            1.9,
          );
        }
        S();
        break;
      case cr.Pump:
      case cr.Tank:
      case cr.Wash:
        break;
      case cr.Tree:
        for (let e = 0; e < 4; e++)
          v(
            TM(1.6),
            2 + Math.random() * 5,
            TM(1.6),
            0.05,
            0.04,
            0.4 + Math.random() * 0.8,
            b,
            Math.random() * 0.4,
          );
        if (c.look !== xn.Dead)
          for (let e = 0; e < 18; e++)
            v(
              TM(3.6),
              3 + Math.random() * 6,
              TM(3.6),
              0.13,
              0.012,
              0.16 + Math.random() * 0.08,
              e % 3 ? [0.07, 0.078, 0.03] : [0.16, 0.12, 0.045],
              Math.random() * 0.6,
            );
        break;
      case cr.Pole:
        (Cj(l, u + 8.2, d),
          px(l, u + 8.4, d, 0, 0, 0, 0.22, 9, 1.6, 6.5, 8),
          px(l + TM(0.6), u + 8.2, d, 0, 0, 0, 0.5, 4, 1.2, 5, 6));
        for (let e = 0; e < 60; e++)
          px(l + TM(1), u + 8.7, d, TM(6), Math.random() * 5, TM(6), 0.5 + Math.random() * 0.5, 1, 3, 5, 8);
        break;
      case cr.Fence:
        fx(l, u + 0.5, d, r * 0.3, 1, i * 0.3, 0.9, 1.6, 0.35);
        break;
      case cr.Bale:
        for (let e = 0; e < 26; e++)
          v(
            TM(0.7),
            0.2 + Math.random() * 1.3,
            TM(0.7),
            0.03 + Math.random() ** 3 * 0.2,
            0.03,
            0.3 + Math.random() * 0.6,
            x,
          );
        for (let e = 0; e < 7; e++)
          fx(
            l + TM(0.6),
            u + 0.8,
            d + TM(0.6),
            r * 0.4 + TM(3),
            1.6 + Math.random() * 2,
            i * 0.4 + TM(3),
            1.3,
            2.2,
            0.42,
            0,
            1.9,
          );
    }
  }
  return {
    object: n,
    setLevel(e, t, n) {
      ((e !== ne || n !== re) && (ie.x = 1 / 0), ([ne, M, re] = [e, t, n]), m && (m.visible = re > 890));
    },
    update() {
      (P.mine && mA.value.copy(P.mine.position).setY(P.mine.position.y + 1),
        (function () {
          let { camera: e } = b2;
        })(),
        fk(P.delta));
      let t = P.stormClock;
      (P.seed !== b || (t < x - 5 && t >= 0)) && ue(P.seed);
      let n = t > x + 1.5;
      for (x = t; y < v.length && (_[v[y] ?? 0] ?? 1 / 0) <= t;) {
        let e = v[y++];
        e !== void 0 && de(e, !0, 0, 0, n);
      }
      for (; s[0] && s[0].at <= ix.value;) s.shift()?.blow();
      for (let e of P.cars)
        e.mode !== na.Lifted &&
          dr(e.position.x, e.position.z, (t) => {
            let n = Tn[t];
            n &&
              !g[t] &&
              (Math.hypot(n.x - e.position.x, n.z - e.position.z) > n.reach * n.size + 1.2 ||
                e.position.y - n.y > (_M(n.kind) ? 6 : 1.4) ||
                de(t, !1, e.velocity.x, e.velocity.z, !1));
          });
      let { camera: r } = b2,
        i = r ? oe(r) : 0;
      (r && (i > 0 || ae < c.length) && se(r, i > 1), e.flush());
    },
  };
}
var rN = a4(27e3, 9600),
  iN = a4(74, 44);
function aN() {
  let e = [],
    t = [],
    n = [],
    r = new gs(1, 1).getAttribute(`position`);
  for (let i = 0; i < r.count; i++) {
    let a = r.getX(i),
      o = r.getY(i),
      s = r.getZ(i),
      c = 0.84 + 0.3 * Math.abs(Math.sin(a * 12.7 + o * 7.9 + s * 17.3) * Math.cos(a * 5.1 - s * 9.7));
    (e.push(a * c * 1.15, o * c * 0.74, s * c), t.push(a, o, s), n.push(0));
  }
  for (let r = 0; r < 6; r++) {
    let i = r * 1.9 + 0.4,
      a = Math.cos(i),
      o = Math.sin(i),
      s = 0.34 + (r % 3) * 0.2,
      c = Math.sin(r * 4.1) * 1.3,
      l = Math.cos(r * 2.7) * 1.3,
      u = (i, u) => {
        let d = (i - 0.5) * s * 2,
          f = Math.sin(i * Math.PI) * (0.04 + (r % 2) * 0.1) + 0.04,
          p = u * 0.026 * (1.2 - i) + Math.sin(i * 3 + r) * 0.14;
        (e.push(c + a * d - o * p, f, l + o * d + a * p), t.push(-o * 0.3, 1, a * 0.3), n.push(1));
      };
    for (let [e, t] of [
      [0, 0.34],
      [0.34, 0.68],
      [0.68, 1],
    ])
      (u(e, -1), u(e, 1), u(t, 1), u(e, -1), u(t, 1), u(t, -1));
  }
  let i = new rs();
  return (
    i.setAttribute(`position`, new ds(e, 3)),
    i.setAttribute(`facing`, new ds(t, 3)),
    i.setAttribute(`kind`, new ds(n, 1)),
    nA(i)
  );
}
function oN() {
  let e = bu(new bc()),
    t = aN(),
    n = new vs();
  n.setIndex(t.index);
  for (let e of [`position`, `facing`, `kind`]) n.setAttribute(e, t.getAttribute(e));
  let r = new Float32Array(rN * 4),
    i = 19;
  for (let e = 0; e < r.length; e++) ((i = (i * 16807) % 0x7fffffff), (r[e] = i / 0x7fffffff));
  (n.setAttribute(`seed`, new _s(r, 4)), (n.instanceCount = rN));
  let a = new tc({ roughness: 1, side: 2 }),
    o = rl(`seed`, `vec4`),
    s = rl(`kind`, `float`),
    c = iN * 2,
    l = q(o.x, o.y).mul(c),
    u = l.add(ml(e.sub(l).div(c).add(0.5)).mul(c)),
    d = R(u.sub(e)),
    f = y4(u),
    p = G(ei - 0.6, Cl(f.x, f.y)),
    m = R(u.sub(q(Y.foot.x, Y.foot.y))),
    h = z(W(0.12, 0.45, E4(u)), W(35, 24, m).mul(0.7)).mul(W(iN, iN * 0.8, d)),
    g = hl(o.z.mul(37)),
    _ = G(0.7, o.w),
    v = o.z
      .lessThan(0.66)
      .select(
        B(L(0.025), L(0.055), g),
        o.z.lessThan(0.965).select(B(L(0.07), L(0.14), g), B(L(0.13), L(0.2), g)),
      ),
    y = B(v, B(L(0.16), L(0.44), g), _)
      .mul(h)
      .mul(p.mul(0.75).add(0.25))
      .mul(G(s.sub(_).abs(), 0.5)),
    b = hl(o.w.mul(91)).mul(6.283),
    x = ll(b),
    S = U(b),
    C = (e) => J(e.x.mul(x).sub(e.z.mul(S)), e.y, e.x.mul(S).add(e.z.mul(x))),
    w = B(y.mul(-0.24), L(0.01), _);
  a.positionNode = J(u.x, b4(u).add(f3(u)).add(w).sub(h.lessThan(0.05).select(4, 0)), u.y).add(
    C(nu).mul(y),
  );
  let T = rl(`facing`, `vec3`);
  a.normalNode = yu(V(K(C(T))));
  let E = K(g),
    D = K(T.y),
    O = K(_),
    k = B(J(0.064, 0.043, 0.028), J(0.106, 0.072, 0.046), D.mul(0.42).add(0.34).add(E.mul(0.24))).mul(
      B(J(1), C3(K(nu).xz.add(nu.y).mul(0.4), L(m3.Mud)), 0.55),
    ),
    A = E.lessThan(0.4).select(J(0.055, 0.036, 0.022), B(J(0.2, 0.145, 0.07), J(0.32, 0.245, 0.125), E));
  ((a.colorNode = B(k, A, O)), vv(a));
  let j = new Ts(n, a);
  return (
    (j.frustumCulled = !1),
    (j.receiveShadow = !0),
    (j.castShadow = !0),
    {
      object: j,
      setShare(e) {
        ((n.instanceCount = Math.round(rN * e)), (j.castShadow = e === 1));
      },
      update(t) {
        let r = t.matrixWorld.elements,
          i = -(r[8] ?? 0),
          a = -(r[10] ?? 1),
          o = Math.hypot(i, a) || 1,
          { x: s, z: c } = t.position;
        e.value.set(s + (i / o) * 28, c + (a / o) * 28);
        let { x: l, y: u } = Y.foot.value;
        j.visible =
          hx() ||
          (n.instanceCount > 0 &&
            (Math.hypot(l - e.value.x, u - e.value.y) < iN + 36 || s3(e.value.x, e.value.y, iN)));
      },
    }
  );
}
var sN = (function (e) {
    return (
      (e[(e.Grass = 0)] = `Grass`),
      (e[(e.Seeded = 1)] = `Seeded`),
      (e[(e.Wheat = 2)] = `Wheat`),
      (e[(e.Broad = 3)] = `Broad`),
      e
    );
  })({}),
  cN = 512,
  lN = (function () {
    if (typeof document > `u`) return;
    let e = document.createElement(`canvas`);
    ((e.width = cN * 4), (e.height = cN));
    let t = e.getContext(`2d`);
    if (!t) return;
    let n = 977,
      r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff,
      i = (e) => (r() - 0.5) * 2 * e,
      a = (e, t, n = 0) => `rgb(${Math.max(1, Math.min(255, e * 255))},${t * 255},${n * 255})`;
    t.lineCap = `round`;
    let o = (e, n, r, i, o, s, c = 0.2) => {
        let l = (t) => [
          (1 - t) ** 2 * e[0] + 2 * t * (1 - t) * n[0] + t * t * r[0],
          (1 - t) ** 2 * e[1] + 2 * t * (1 - t) * n[1] + t * t * r[1],
        ];
        for (let e of [0, 1]) {
          ((t.fillStyle = a(o * (e ? 1.16 : 0.9), s)), t.beginPath());
          for (let n = 0; n <= 29; n++) {
            let r = (n <= 14 ? n : 29 - n) / 14,
              [a, o] = l(r),
              [s, u] = l(Math.max(0, r - 0.02)),
              [d, f] = l(Math.min(1, r + 0.02)),
              p = Math.hypot(d - s, f - u) || 1,
              m = i * (r < c ? 0.6 + (0.4 * r) / c : Math.sqrt(1 - ((r - c) / (1 - c)) ** 1.6)),
              h = n <= 14 ? (e ? -0.3 : -m) : e ? m : 0.3,
              g = a - ((f - u) / p) * h,
              _ = o + ((d - s) / p) * h;
            n === 0 ? t.moveTo(g, _) : t.lineTo(g, _);
          }
          t.fill();
        }
      },
      s = (e, n, r) => {
        ((t.strokeStyle = r),
          (t.lineWidth = n),
          t.beginPath(),
          e.forEach(([e, n], r) => (r ? t.lineTo(e, n) : t.moveTo(e, n))),
          t.stroke());
      },
      c = (e, t, n) => {
        for (let a = 0; a < e; a++) {
          let s = a / e,
            c = cN * (0.1 + r() * 0.8),
            l = cN * (t + (n - t) * r()) * (1.08 - s * 0.3),
            u = i(cN * 0.2),
            d = Math.max(8, Math.min(504, c + u));
          o(
            [c, 516],
            [c + u * 0.15, cN - l * 0.72],
            [d, cN - l * (1 - Math.abs(u / cN) * 0.55)],
            1.9 + r() * 1.5,
            0.26 + s * 0.34 + i(0.09),
            r(),
          );
        }
      };
    for (let e = 0; e < 4; e++) {
      if (
        (t.save(),
        t.beginPath(),
        t.rect(e * cN, 0, cN, cN),
        t.clip(),
        t.translate(e * cN, 0),
        e === 0 && c(150, 0.4, 0.97),
        e === 1)
      ) {
        c(80, 0.3, 0.74);
        for (let e = 0; e < 17; e++) {
          let e = cN * (0.12 + r() * 0.76),
            n = cN * (0.76 + r() * 0.2),
            o = i(cN * 0.09),
            c = r(),
            l = (t) => [e + o * t * t, cN - n * t];
          s([0, 0.25, 0.5, 0.75, 1].map(l), 1.7, a(0.42, c));
          let u = o < 0 ? -1 : 1;
          for (let e = 0; e < 26; e++) {
            let e = 0.7 + r() * 0.3,
              [n, o] = l(e),
              d = (7 + r() * 17) * (1.15 - Math.abs(e - 0.8) * 2.8),
              f = r() < 0.74 ? u : -u,
              p = n + f * d * (0.3 + r() * 0.35),
              m = o - d * (0.75 - r() * 0.95);
            (s(
              [
                [n, o],
                [p, m],
              ],
              0.9,
              a(0.45, c, 0.8),
            ),
              (t.fillStyle = a(0.42 + r() * 0.3, c, 1)));
            for (let e = 0; e < 4; e++) {
              let r = 0.4 + e * 0.2;
              (t.beginPath(),
                t.ellipse(n + (p - n) * r + i(1.5), o + (m - o) * r + i(1.5), 1.15, 2.7, f * 0.35, 0, 6.3),
                t.fill());
            }
          }
        }
      }
      if (e === 2)
        for (let e = 0; e < 46; e++) {
          let n = e / 46,
            c = cN * (0.1 + r() * 0.8),
            l = cN * (0.52 + r() * 0.36) * (1.06 - n * 0.14),
            u = i(cN * 0.07),
            d = r(),
            f = 0.2 + n * 0.34 + i(0.08),
            p = (e) => [c + u * e * e, cN - l * e];
          if ((s([0, 0.3, 0.6, 1].map(p), 2.3, a(f * 0.92, d)), e % 2 == 0)) {
            let [e, t] = p(0.25 + r() * 0.45),
              n = r() < 0.5 ? -1 : 1;
            o(
              [e, t],
              [e + n * 22, t - 62],
              [Math.max(6, Math.min(506, e + n * (46 + r() * 30))), t - 22 + i(24)],
              2.4,
              f,
              d,
            );
          }
          let m = Math.sign(u || 1) * (0.12 + r() * 0.5),
            [h, g] = p(1);
          for (let e = 0; e < 9; e++) {
            let n = (e / 9) * m;
            ((h += Math.sin(n) * 6.4), (g -= Math.cos(n) * 6.4));
            for (let r of [-1, 1]) {
              let i = n + r * 0.34;
              (s(
                [
                  [h + r * 2, g],
                  [h + r * 2 + Math.sin(i) * (32 - e), g - Math.cos(i) * (32 - e)],
                ],
                0.8,
                a(f * 1.18, d, 0.75),
              ),
                (t.fillStyle = a(f * (r > 0 ? 1.32 : 1.02), d, 1)),
                t.beginPath(),
                t.ellipse(
                  h + r * 2.3 * Math.cos(n),
                  g + r * 2.3 * Math.sin(n),
                  2.5,
                  4.9,
                  n + r * 0.3,
                  0,
                  6.3,
                ),
                t.fill());
            }
          }
        }
      if (e === 3)
        for (let e = 0; e < 34; e++) {
          let t = e / 34,
            n = cN * (0.16 + r() * 0.68),
            c = cN * (1 - (0.12 + 0.55 * t + r() * 0.12)),
            l = r() < 0.5 ? -1 : 1,
            u = cN * (0.16 + r() * 0.12),
            d = Math.max(8, Math.min(504, n + l * u));
          (s(
            [
              [n, cN],
              [n, c],
            ],
            5,
            a(0.2 + t * 0.15, 0.4),
          ),
            o(
              [n, c],
              [n + l * u * 0.45, c - cN * (0.2 + r() * 0.1)],
              [d, c - i(cN * 0.06)],
              7 + r() * 6,
              0.22 + t * 0.36 + i(0.07),
              r(),
              0.34,
            ));
        }
      t.restore();
    }
    return e;
  })(),
  uN = new io(lN ?? { width: 1, height: 1 });
((uN.colorSpace = vo),
  (uN.magFilter = mo),
  (uN.minFilter = ho),
  (uN.generateMipmaps = !0),
  (uN.anisotropy = a4(16, 4)),
  (uN.premultiplyAlpha = !1),
  (uN.flipY = !1),
  (uN.needsUpdate = lN !== void 0));
var dN = (e, t, n) => {
  let r = _u(uN, q(e.add(t.mul(0.98).add(0.01)).div(4), L(1).sub(n))).toVar();
  return wu(r.rgb.div(z(r.a, 0.04)), r.a);
};
function fN(e) {
  let t = new rs();
  return (
    t.setAttribute(
      `position`,
      new ds(
        e.flatMap(({ at: e }) => e),
        3,
      ),
    ),
    t.setAttribute(
      `facing`,
      new ds(
        e.flatMap(({ facing: e }) => e),
        3,
      ),
    ),
    t.setAttribute(
      `side`,
      new ds(
        e.flatMap(({ across: e, part: t }) => [e, t]),
        2,
      ),
    ),
    nA(t)
  );
}
function pN(e, t, n) {
  let r = [];
  for (let i = 0; i < e; i++) {
    let a = (i / e) * Math.PI + 0.2 * i,
      o = Math.cos(a),
      s = Math.sin(a),
      c = e > 2 ? (i - 1) * 0.16 : 0,
      l = (e, n) => {
        let a = c + n * n * 0.1 * (i % 2 ? 1 : -1),
          l = (e - 0.5) * t;
        r.push({ at: [o * l - s * a, n, s * l + o * a], facing: [-s, 0, o], across: e, part: i });
      };
    for (let e = 0; e < n.length - 1; e++) {
      let t = n[e] ?? 0,
        r = n[e + 1] ?? 1;
      (l(0, t), l(1, t), l(1, r), l(0, t), l(1, r), l(0, r));
    }
  }
  return fN(r);
}
function mN(e) {
  let t = [],
    n = [0, 0.16, 0.36, 0.58, 0.8, 1];
  for (let r = 0; r < e; r++) {
    let i = r / (e - 1),
      a = (r % 2) * Math.PI + Math.sin(r * 5.3) * 0.7,
      o = Math.cos(a),
      s = Math.sin(a),
      c = 0.08 + i * 0.46,
      l = 0.32 + 0.26 * Math.sin(Math.PI * (0.22 + i * 0.62)),
      u = 0.62 + i * 0.62,
      d = 0.98 - i * 0.24 + Math.sin(r * 3.1) * 0.1,
      f = 0.027 + 0.012 * Math.sin(Math.PI * i),
      p = Math.sin(r * 2.7) * 0.5,
      m = (e) => {
        let t = 0.012 + l * e * (1 - 0.12 * e),
          n = a + p * e * e * 0.7;
        return [Math.cos(n) * t, c + l * (u * e * 1.5 - d * e * e * 1.25), Math.sin(n) * t];
      },
      h = (t, n) => {
        let [i, a, c] = m(t),
          [l, u, d] = m(Math.max(0, t - 0.04)),
          [h, g, _] = m(Math.min(1, t + 0.04)),
          v = Math.hypot(h - l, _ - d),
          y = g - u,
          b = Math.hypot(v, y) || 1,
          x = [(-o * y) / b, v / b, (-s * y) / b],
          S = f * Math.min(1, 0.55 + t * 2) * (1 - Math.max(0, (t - 0.3) / 0.7) ** 1.7),
          C = p * t * 0.6;
        return {
          at: [i - s * S * n, a + S * n * C, c + o * S * n],
          facing: x,
          across: n * 0.5 + 0.5,
          part: r / e,
        };
      };
    for (let e = 0; e < n.length - 1; e++) {
      let r = n[e] ?? 0,
        i = n[e + 1] ?? 1;
      (t.push(h(r, -1), h(r, 1), h(i, 1)), i < 1 && t.push(h(r, -1), h(i, 1), h(i, -1)));
    }
  }
  for (let e of [0.5, 2.1]) {
    let n = Math.cos(e) * 0.013,
      r = Math.sin(e) * 0.013,
      i = [-r * 70, 0.3, n * 70],
      a = (e, t) => ({
        at: [n * e * (1 - t * 0.7), t * 0.62, r * e * (1 - t * 0.7)],
        facing: i,
        across: e * 0.5 + 0.5,
        part: 0.1,
      });
    t.push(a(-1, 0), a(1, 0), a(1, 1), a(-1, 0), a(1, 1), a(-1, 1));
  }
  return fN(t);
}
function hN(e) {
  let t = [];
  for (let n = 0; n < e; n++) {
    let e = n * 2.2,
      r = Math.cos(e) * 0.07 * n,
      i = Math.sin(e) * 0.07 * n,
      a = 0.95 - n * 0.13,
      o = (n, o, s, c, l = n * a) =>
        t.push({
          at: [r + o + Math.cos(e) * 0.18 * n * n, l, i + s + Math.sin(e) * 0.18 * n * n],
          facing: [0, 1, 0],
          across: 0,
          part: c,
        });
    (o(0, -0.004, 0, 0), o(0, 0.004, 0, 0), o(1, 0, 0, 0));
    for (let [e, t] of [
      [1, 0.35],
      [-1, 0.52],
    ])
      (o(t, 0, 0, 0), o(t + 0.12, e * 0.07, 0.02, 0), o(t + 0.05, e * 0.04, -0.015, 0));
    for (let e = 0; e < 7; e++) {
      let t = (e / 7) * Math.PI * 2,
        n = t + ((Math.PI * 2) / 7) * 0.82,
        r = 0.024;
      (o(1, 0, 0, 1),
        o(1, Math.cos(t) * r, Math.sin(t) * r, 1, a + 0.018),
        o(1, Math.cos(n) * r, Math.sin(n) * r, 1, a + 0.018));
    }
    for (let e = 0; e < 3; e++) {
      let t = (e / 3) * Math.PI * 2,
        n = t + (Math.PI * 2) / 3;
      (o(1, 0, 0, 2, a + 0.022),
        o(1, Math.cos(t) * 0.009, Math.sin(t) * 0.009, 2, a + 0.012),
        o(1, Math.cos(n) * 0.009, Math.sin(n) * 0.009, 2, a + 0.012));
    }
  }
  return fN(t);
}
var gN = pN(2, 2.5, [0, 1]),
  _N = a4(
    [
      { plant: 0, shape: pN(3, 0.92, [0, 0.45, 1]), count: 13e4, side: 7, reach: 56 },
      { plant: 1, shape: gN, count: 11e4, side: 5, reach: 120 },
      { plant: 2, shape: mN(8), count: 1e5, side: 9, reach: 72 },
      { plant: 3, shape: hN(3), count: 2e4, side: 5, reach: 46 },
    ],
    [
      { plant: 0, shape: pN(3, 0.92, [0, 0.45, 1]), count: 44e3, side: 5, reach: 38 },
      { plant: 1, shape: gN, count: 62e3, side: 5, reach: 120 },
      { plant: 2, shape: mN(8), count: 34e3, side: 6, reach: 44 },
      { plant: 3, shape: hN(3), count: 8e3, side: 4, reach: 32 },
    ],
  ),
  vN = [
    { plant: 0, shape: pN(2, 1.5, [0, 1]), count: 7e3, side: 5, reach: 34 },
    { plant: 2, shape: mN(5), count: 4500, side: 5, reach: 34 },
  ],
  yN = 512,
  bN = (e) => {
    let t = 7,
      n = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff,
      r = e.map((e) => {
        let t = Math.round(Math.sqrt(e.count / e.side ** 2)),
          n = t ** 2;
        return { ...e, across: t, each: n, rows: Math.ceil((n * e.side ** 2) / yN), from: 0 };
      }),
      i = 0;
    for (let e of r) ((e.from = i), (i += e.rows));
    let a = new Float32Array(yN * i * 4);
    for (let { side: e, across: t, each: i, from: o } of r) {
      let r = Array.from({ length: i }, (e, t) => t);
      for (let s = 0; s < e ** 2; s++)
        for (let c of r) {
          let r = ((c % t) + n() * 0.98) / t,
            l = (Math.floor(c / t) + n() * 0.98) / t;
          a.set([((s % e) + r) / e, (Math.floor(s / e) + l) / e, n(), n()], (o * yN + s * i + c) * 4);
        }
    }
    return { parts: r, rows: i, seeds: a };
  },
  xN = (e, t, n, r) => {
    let i = e.xy.mul(t).floor().add(0.5).mul(L(n).div(t));
    return e.xy.mul(n).add(ml(r.sub(i).div(n).add(0.5)).mul(n));
  };
function SN({ parts: e, rows: t, seeds: n }, r, i) {
  let a = new cs(n, yN, t, dc, fs);
  a.needsUpdate = !0;
  let o = _u(a, Su()).toVar(),
    s = Su().y.mul(t),
    c = (t) => e.slice(1).reduce((e, n) => s.greaterThan(n.from).select(L(t(n)), e), L(t(e[0]))),
    l = c(({ plant: e }) => Number(e === 1)).toVar(),
    u = c(({ plant: e }) => Number(e === 2)).toVar(),
    d = c(({ plant: e }) => Number(e === 3)).toVar(),
    f = c((e) => e.reach).toVar(),
    p = c((e) => e.reach * (1 - 1 / e.side)).toVar(),
    m = xN(
      o,
      c((e) => e.side),
      f.mul(2),
      r,
    ).toVar(),
    h = (e) => {
      let t = hl(e.div(220).add(0.5)).sub(0.5).mul(220),
        n = t.abs();
      return e.add(
        G(n, ei + 0.9)
          .mul(t.sign())
          .mul(ei + 0.9 + 0.2),
      );
    },
    g = y4(m),
    _ = g.x.lessThan(g.y),
    v = q(_.select(h(m.x), m.x), _.select(m.y, h(m.y))).toVar(),
    y = p4(v).toVar(),
    b = h4(v).toVar(),
    x = b.x,
    S = b6(x, [0, 0, 1, 0, 0, 0]),
    C = b6(x, [0, 1, 0, 0, 0, 0]),
    w = b6(x, [0, 0, 0, 0, 1, 0]),
    T = b6(x, [0, 0, 0, 0, 0, 1]),
    E = rb(v, y, b),
    D = q(p4(v.add(q(1, 0))).x.sub(p4(v.sub(q(1, 0))).x), p4(v.add(q(0, 1))).x.sub(p4(v.sub(q(0, 1))).x)),
    O = D.div(z(R(D), 0.01)),
    k = ml(E.across.div(0.94).add(0.5)).mul(0.94).sub(E.across).mul(0.93).mul(S).mul(G(0.3, y.x)),
    A = v.add(E.isTurned.select(O.mul(k), E.isAlongZ.select(q(k, 0), q(0, k)))).toVar(),
    j = A.sub(r),
    ee = R(J(j.x, j.y, i)),
    te = y0(),
    ne = y4(A),
    M = Cl(ne.x, ne.y),
    re = vu(te, J(A.x.div(11), 0.4, A.y.div(11))).r.toVar(),
    N = vu(te, J(A.x.div(3.1), 0.8, A.y.div(3.1))).r.toVar(),
    ie = m4(A).toVar(),
    ae = E4(A),
    oe = i6(A),
    se = W(
      -0.2,
      0.3,
      y.x.add(S6(vu(te, J(A.x.div(7.3), 0.2, A.y.div(7.3))).r)).add(o.z.sub(0.5).mul(1.5)),
    ).toVar(),
    ce = hl(o.z.mul(7.31).add(o.w.mul(3.7))),
    le = W(p, p.mul(0.86), ee.add(ce.mul(p).mul(0.34))),
    ue = B(L(1), W(p.mul(0.2), p.mul(0.25), ee.add(ce.mul(p).mul(0.12))).mul(W(13, 3, i)), l),
    de = W(ei + 0.75, ei + 2.6, M.add(N.sub(0.5).mul(1.9))),
    fe = y.y,
    pe = W(2.6, 1.9, fe),
    me = W(0.75, 0.45, fe.sub(0.88).abs()),
    he = W(-1, 1, y.w),
    ge = y.z,
    _e = ab(E.across, L(0.5)).mul(w).mul(se).toVar(),
    ve = sb(E.across, N).mul(T).mul(se).toVar(),
    ye = B(L(0.3), L(0.95), W(0.24, 0.66, re.mul(0.7).add(N.mul(0.3))))
      .mul(B(L(0.42), L(1), W(ei + 1, ei + 4.6, M)))
      .add(W(7, 3.4, ge).mul(0.55)),
    be = de
      .mul(me.mul(pe).oneMinus())
      .mul(pe.mul(0.72).oneMinus())
      .mul(B(L(1), G(0.62, re.add(o.z.mul(0.35))).mul(0.4), he))
      .mul(W(1.7, 2.7, ge.add(N.sub(0.5)))),
    xe = o.z.mul(0.3).add(re.sub(0.5).mul(0.9)).add(N.sub(0.5).mul(0.7)).add(0.2),
    Se = B(L(1), W(0.08, -0.08, ae.sub(z(xe, 0.03))), G(0.02, ae)),
    Ce = W(0.01, 0.24, ae),
    we = z(z(w.mul(_e.oneMinus()), T), b6(x, [1, 0, 0, 0, 0, 0])).mul(se),
    Te = z(w, T).mul(se),
    Ee = W(50, 30, ee.add(ce.mul(14))),
    et = be
      .mul(B(L(1), W(7, 0.5, i), we))
      .mul(B(L(1), Ee, Te))
      .mul(le)
      .mul(ue)
      .mul(Se),
    tt = S.mul(se).toVar(),
    nt = B(L(0.7), L(1), W(0, 3.6, y.x.add(N.sub(0.5).mul(3)))),
    rt = C.mul(se),
    it = W(0.42, 0.26, E.across.div(24).fract().sub(0.5).mul(24).abs().sub(1).abs()).mul(rt),
    at = vu(te, J(A.x.div(31), 0.23, A.y.div(31))),
    ot = W(0.6, 0.7, at.r.add(N.sub(0.5).mul(0.16)))
      .mul(rt)
      .toVar(),
    st = se.oneMinus().mul(G(0.5, vu(te, J(A.x.div(23), 0.11, A.y.div(23))).g.add(o.w.sub(0.5).mul(0.3)))),
    ct = B(B(B(tt.oneMinus(), L(1), l), G(0.5, tt), u), st, d),
    lt = ie.w.mul(nt).add(_e.mul(0.13).mul(W(1.5, 9, i).mul(0.5).oneMinus())),
    ut = B(B(L(0.8), L(1.16), re).mul(B(L(0.88), L(1.1), N)), L(0.96), l.mul(0.6)),
    dt = B(B(ye.mul(0.92), lt.mul(ut), se), ye.mul(1.05).add(0.1), d).mul(B(L(0.78), L(1.22), o.z)),
    ft = q(Y.foot.x, Y.foot.y).sub(A),
    pt = z(R(ft), 1).toVar(),
    mt = ft.div(pt),
    ht = q(mt.y, mt.x.negate()),
    gt = W(96, 24, pt).toVar(),
    _t = W(37, 21, pt.add(re.sub(0.5).mul(16))).toVar(),
    vt = W(1.5, 9, i),
    yt = dt
      .mul(et)
      .mul(_t.mul(vt).mul(1.4).oneMinus().max(0))
      .mul(ct)
      .mul(B(L(1), L(0.5), _t))
      .mul(oe.z.mul(0.6).oneMinus())
      .mul(z(it, ve.y).mul(0.93).oneMinus())
      .mul(ot.mul(0.38).oneMinus())
      .mul(B(L(1), L(1.06), l)),
    bt = vu(
      te,
      J(
        A.x.div(46).sub(ht.x.mul(Y.seconds).mul(0.3)),
        Y.seconds.mul(0.05),
        A.y.div(46).sub(ht.y.mul(Y.seconds).mul(0.3)),
      ),
    ).r.toVar(),
    xt = U(Y.seconds.mul(15).add(o.w.mul(40)).add(A.x)).mul(gt.mul(0.15).add(0.03)),
    St = B(L(1), L(0.74), tt),
    Ct = B(bt.mul(0.62).add(0.05), bt.mul(0.62).add(0.52).add(_t.mul(0.5)), gt)
      .add(xt)
      .add(z(ot.mul(0.75), Ce.mul(0.8)))
      .mul(St)
      .mul(z(_e, ve.x).mul(0.6).oneMinus())
      .mul(z(_e, w).mul(vt).mul(0.75).oneMinus()),
    wt = ht
      .mul(B(L(0.9), L(0.4), gt))
      .add(mt.mul(B(L(0.5), L(0.95), gt)))
      .mul(Ct),
    Tt = q(ll(o.w.mul(6.283)), U(o.w.mul(6.283))).mul(o.z.mul(0.2).add(z(_e, ve.x).mul(1.1))),
    Et = F(R(oe.xy), 0, 1),
    en = B(wt.add(Tt), oe.xy.mul(1.9).add(Tt), Et),
    tn = B(
      B(L(sN.Grass), L(sN.Seeded), G(0.42, re.add(o.z.sub(0.5).mul(0.7))).mul(G(0.5, dt))),
      B(B(L(sN.Grass), L(sN.Wheat), C), L(sN.Broad), S),
      G(0.5, se),
    ),
    nn = S.mul(se)
      .greaterThan(0.5)
      .select(E.isAlongZ.select(0.25, 0).add(o.w.sub(0.5).mul(0.05)).add(0.03), o.w.mul(0.9).add(0.03)),
    rn = B(ie.xyz.mul(C.mul(0.14).oneMinus()), J(0.36, 0.265, 0.105), z(z(_e, w.mul(0.2)), ve.x.mul(0.75))),
    an = B(x6(A, y.z), rn, se),
    on = B(J(I(an, J(0.32, 0.5, 0.18))), an, 0.8),
    sn = B(L(1), L(0.35), l).mul(vt.mul(0.6).oneMinus()).mul(C.mul(se).mul(0.62).oneMinus()),
    cn = on
      .mul(B(J(1), B(J(0.84, 0.86, 0.82), J(1.1, 1.08, 1.02), W(0.35, 0.65, at.g)), rt))
      .mul(w6(A))
      .mul(B(L(1), B(L(0.7), L(1.28), o.z), sn))
      .mul(B(J(1), B(J(1.14, 0.95, 0.74), J(0.86, 1.05, 1), o.w), sn))
      .mul(B(J(1), J(0.62, 0.5, 0.4), Ce.mul(o.w.mul(0.5).add(0.5)))),
    ln = A.sub(m),
    un = new fc(yN, t, {
      count: 3,
      type: ms,
      format: dc,
      magFilter: nc,
      minFilter: nc,
      depthBuffer: !1,
      generateMipmaps: !1,
    }),
    dn = new ic();
  ((dn.name = `grass table`),
    (dn.fragmentNode = eu(
      wu(
        ln.x,
        ln.y,
        b4(A).add(
          _e
            .mul(_e)
            .mul(cb * 0.8)
            .mul(oe.z.mul(0.8).oneMinus()),
        ),
        yt,
      ),
      wu(en.x, en.y, tn.add(nn), _t.mul(0.9).add(G(0.5, Et))),
      wu(cn, bt.mul(gt.add(0.35))),
    )),
    (dn.depthTest = dn.depthWrite = !1));
  let fn = new lc(dn);
  return {
    seeds: a,
    pages: un.textures,
    draw(e) {
      let t = e.getRenderTarget();
      (e.setRenderTarget(un), fn.render(e), e.setRenderTarget(t));
    },
  };
}
function CN(e, t, n, r, i) {
  let { plant: a, shape: o, side: s, reach: c, each: l } = e,
    u = a === 0 || a === 1,
    d = a === 1,
    f = new vs();
  f.setIndex(o.index);
  for (let e of [`position`, `facing`, `side`]) f.setAttribute(e, o.getAttribute(e));
  let p = Array.from({ length: s ** 2 }, (e, t) => ({
      tile: t,
      x: (((t % s) + 0.5) / s) * c * 2,
      z: ((Math.floor(t / s) + 0.5) / s) * c * 2,
      away: 0,
    })),
    m = xu(
      p.map(({ tile: e }) => e),
      `float`,
    ),
    h = new ec({ side: 2 }),
    g = bu(l, `uint`),
    _ = vl.div(g),
    v = vl.sub(_.mul(g)).mul(7919).mod(l),
    y = m.element(_).mul(l).add(L(v)).add(0.5).toVar(),
    b = ml(y.div(yN)),
    x = q(y.sub(b.mul(yN)).div(yN), b.add(e.from + 0.5).div(t)),
    S = _u(n.seeds, x).level(0).toVar(),
    [C, w, T] = n.pages.map((e) => _u(e, x).level(0).toVar()),
    E = c * 2,
    D = c * (1 - 1 / s),
    O = xN(S, L(s), E, r).add(C.xy).toVar(),
    k = C.w,
    A = O.sub(r),
    j = R(J(A.x, A.y, i)),
    ee = hl(w.z).sub(0.03).mul(6.283),
    te = ll(ee),
    ne = U(ee),
    M = (e, t) => q(e.mul(te).sub(t.mul(ne)), e.mul(ne).add(t.mul(te))),
    re = rl(`facing`, `vec3`),
    N = rl(`side`, `vec2`),
    ie = nu.y,
    ae = u
      ? B(L(0.78), L(1.1), W(0.1, 0.8, k))
      : L(a === 2 ? 1.15 : 1)
          .mul(j.div(a === 2 ? 90 : 34).add(1))
          .mul(S.z.mul(0.4).add(0.8)),
    oe = G(sN.Broad - 0.5, w.z),
    se = d ? oe.mul(G(0.5, N.y)).oneMinus() : L(1),
    ce = M(nu.x, nu.z).mul(ae).mul(se).toVar(),
    le = G(0.95, w.w),
    ue = z(R(w.xy), 0.001).toVar(),
    de = Cl(ue, 2.2).mul(ie),
    fe = w.xy.div(ue).toVar(),
    pe = I(ce, fe),
    me = B(ce, fe.mul(pe.abs().mul(1.15)).add(ce.sub(fe.mul(pe)).mul(0.55)), le),
    he = fe.mul(U(de).mul(ie).mul(k)),
    ge = z(ll(de).mul(ie), ie.mul(0.05)).mul(k).mul(le.mul(0.8).oneMinus());
  h.positionNode = k
    .lessThan(0.03)
    .select(
      J(O.x, C.z.sub(4), O.y),
      J(O.x.add(me.x).add(he.x), C.z.add(ge).sub(0.02), O.y.add(me.y).add(he.y)),
    );
  let _e = K(T.xyz),
    ve = K(ie),
    ye = K(F(T.w, 0, 1)),
    be = K(z(hl(w.w).div(0.9), le.mul(0.5))),
    xe = K(N.x),
    Se = K(N.y),
    Ce = K(S.w),
    we = V(au.sub(ol)),
    Te = V(q(Y.sun.x, Y.sun.z)),
    Ee = V(we.xz),
    et = Te.mul(W(0.35, -0.75, I(Ee, Te)).mul(0.5)),
    tt = W(1.5, 9, i),
    nt = K(z(W(d ? 34 : 14, d ? D * 0.8 : 46, j), tt.mul(0.9))),
    rt = z(I(we, Y.sun), 0),
    it = ou(rt, 5),
    at,
    ot;
  if (u) {
    let e = K(ml(w.z)),
      t = dN(ml(e.add(0.5)), xe, ve).toVar();
    h.maskNode = t.a.greaterThan(B(L(d ? 0.3 : 0.42), L(0.13), nt));
    let n = W(0.4, 0.8, t.b),
      r = B(J(1.18, 0.96, 0.7), J(0.84, 1.04, 0.98), t.g),
      i = B(L(0.24), L(1.3), W(0, 0.85, ve)),
      a = t.r.mul(2.3).mul(i);
    at = _e
      .mul(B(a, L(0.94), nt.mul(e.greaterThan(2.5).select(0.45, 0.86))))
      .mul(B(r, J(1), z(nt.mul(0.7), e.sub(1).abs().sub(1).abs().oneMinus().max(0).mul(0.6))));
    let o = e.greaterThan(1.5).select(J(1.22, 1.1, 0.92), B(J(1.9, 1.35, 1), J(1.35, 0.92, 0.8), Ce));
    ((at = at.mul(B(J(1), o, n.mul(tt.mul(0.8).oneMinus())))),
      (ot = at
        .mul(J(1, 0.74, 0.34))
        .mul(ve.mul(0.8).add(0.2))
        .mul(it.mul(0.85).add(0.05))
        .mul(tt.mul(0.7).oneMinus())));
    let s = t.g.sub(0.5).mul(nt.oneMinus());
    h.normalNode = yu(V(J(et.x.add(s.mul(0.9)), 1, et.y.sub(s.mul(0.7)))));
  } else if (a === 2) {
    let e = M(re.x, re.z),
      t = V(K(J(e.x.add(w.x.mul(ie).mul(0.6)), re.y, e.y.add(w.y.mul(ie).mul(0.6))))),
      n = xe.sub(0.5).mul(2),
      r = W(0.16, 0.05, n.abs()),
      i = K(J(M(re.z, re.x.negate()).x, 0, M(re.z, re.x.negate()).y)),
      a = V(t.add(i.mul(n.sign()).mul(0.4))),
      o = I(a, we).negate(),
      s = a.mul(F(o.mul(5), -1, 1)),
      c = U(n.mul(21)).mul(0.06).mul(nt.oneMinus()),
      l = B(L(0.2), L(1.32), W(0.04, 0.72, ve)),
      u = B(J(1.2, 1, 0.62), J(0.8, 1.02, 0.9), hl(Ce.mul(7).add(Se.mul(3.7))));
    at = _e
      .mul(u)
      .mul(l)
      .mul(r.mul(0.45).add(c).add(1))
      .mul(B(L(1.18), L(1), nt));
    let d = W(0.72, 1, Se.add(Ce.mul(0.3))).mul(W(0.5, 0.9, hl(Ce.mul(13).add(Se.mul(9)))));
    at = B(at, J(0.13, 0.1, 0.045).mul(l), d.mul(0.5));
    let f = I(s, Y.sun),
      p = F(f.negate().mul(1.6), 0, 1).mul(W(0.12, 0.7, ve));
    ((ot = at
      .mul(J(2.1, 1.75, 0.5))
      .mul(p.mul(rt.mul(0.9).add(0.35)))
      .add(at.mul(0.05))),
      (h.normalNode = yu(V(B(s, J(et.x, 1, et.y), B(L(0.42), L(0.85), nt))))));
  } else {
    let e = Ce.lessThan(0.5).select(
        J(0.6, 0.58, 0.5),
        Ce.lessThan(0.82).select(J(0.5, 0.31, 0.04), J(0.25, 0.11, 0.22)),
      ),
      t = Ce.lessThan(0.5).select(J(0.6, 0.36, 0.03), J(0.12, 0.05, 0.02));
    ((at = Se.lessThan(0.4).select(J(0.05, 0.075, 0.02), Se.lessThan(1.4).select(e, t))),
      (ot = at.mul(it.mul(0.6).add(0.06))),
      (h.normalNode = yu(V(J(et.x, 1, et.y)))));
  }
  h.colorNode = at
    .mul(B(L(0.9), L(1.3), ye))
    .mul(B(J(1), J(0.66, 0.53, 0.42), be))
    .mul(B(J(1), J(1.5, 1.2, 1.05), K(le)));
  let st = K(R(O.sub(q(Y.foot.x, Y.foot.y))).sub(T2.radius)),
    ct = B(L(0.36), L(0.05), W(0.05, 0.75, ve)),
    lt = W(1.35, 0.3, st.abs())
      .mul(0.95)
      .mul(K(E2(O)))
      .add(
        W(-7, 0, st)
          .mul(W(0.4, 0, st))
          .mul(0.05),
      )
      .mul(ct);
  ((h.emissiveNode = ot.add(T2.color.mul(lt).mul(T2.strength))),
    (function (e) {
      let t = K(fv(au, R(au.sub(ol))));
      return ((e.outputNode = wu(B(F(El.rgb, 0, 100), pv, t), El.a)), (e.fog = !1), e);
    })(h));
  let ut = new ps(),
    dt = new Ts(f, h);
  ((dt.frustumCulled = !1),
    (dt.receiveShadow = !d),
    (dt.onBeforeRender = (e) => {
      wN = e;
    }),
    ut.add(dt));
  let ft = new Map(),
    pt = (e, t, n) => {
      if (a !== 2 || !g4()) return !0;
      let r = Math.round(e) * 100003 + Math.round(t),
        i = ft.get(r);
      return (
        i === void 0 && (ft.size > 4e3 && ft.clear(), (i = _4(e, t, n + 1, ni.Rows)), ft.set(r, i)),
        i
      );
    };
  return {
    group: ut,
    setShare(e) {
      g.value = Math.max(1, Math.round(l * e));
    },
    show(e, t, n) {
      let r = (c / s) * 1.42,
        i = p.filter((i) => {
          let a = i.x + Math.floor((e - i.x) / E + 0.5) * E,
            o = i.z + Math.floor((t - i.z) / E + 0.5) * E;
          return (
            (i.away = Math.hypot(a - e, o - t)),
            Math.hypot(i.away, n) - r < D && !(d && n > 13) && hM(a, ga(a, o), o, r + 4) && pt(a, o, c / s)
          );
        });
      (i.sort((e, t) => e.away - t.away).forEach(({ tile: e }, t) => (m.array[t] = e)),
        (f.instanceCount = i.length * g.value),
        (dt.visible = i.length > 0));
    },
  };
}
var wN;
function TN(e) {
  let t = bu(new bc()),
    n = bu(0),
    r = bN(e ? vN : _N),
    i = SN(r, t, n),
    a = r.parts.map((e) => CN(e, r.rows, i, t, n));
  return {
    objects: a.map(({ group: e }) => e),
    setShare(e) {
      for (let t of a) t.setShare(e);
    },
    update(r) {
      let o = r.matrixWorld.elements,
        s = -(o[8] ?? 0),
        c = -(o[10] ?? 1),
        l = Math.hypot(s, c) || 1,
        u = r.position.x + (s / l) * 20,
        d = r.position.z + (c / l) * 20;
      (t.value.set(u, d),
        (n.value = Math.max(0, r.position.y - ga(r.position.x, r.position.z) - 8) * 0.8),
        mM(r));
      let f = !1;
      for (let e of a) (e.show(u, d, n.value), (f ||= e.group.children[0]?.visible ?? !1));
      wN && (e || v6(wN), f && i.draw(wN));
    },
  };
}
var EN = Y,
  eP = {
    from: bu(new xc()),
    across: bu(new xc(1, 0, 0)),
    along: bu(new xc(0, 0, 1)),
    normal: bu(new xc(0, 1, 0)),
    spread: bu(0.7),
    color: bu(new os(`#ffffff`)),
    strength: bu(0),
    ring: bu(0),
    mineRing: bu(0),
    mineAt: bu(new xc()),
    mineColor: bu(new os(`#ffffff`)),
    mineStrength: bu(0),
  },
  tP = eP,
  nP = -0.02,
  rP = 9,
  iP = Tc(([e, t, n]) => {
    let r = E0(e.y),
      i = V(q(e.x, e.z).sub(r)),
      a = V(q(tP.from.x, tP.from.z).sub(r)),
      o = e.y
        .sub(tP.ring)
        .add(t.sub(0.5).mul(8))
        .add(i.x.mul(a.y).sub(i.y.mul(a.x)).mul(rP)),
      s = z(R(e.sub(EN.eye)).mul(0.03), 1.1),
      c = pl(o.div(s).mul(o.div(s)).negate()),
      l = W(0.36, 0.62, t).mul(1.15).add(0.1),
      u = pl(tl(o).mul(-0.2)).mul(0.34).mul(l.add(0.25)),
      d = W(0.2, -0.4, o)
        .mul(pl(Cl(o, 0).mul(0.3)))
        .mul(0.05)
        .mul(t.mul(1.6)),
      f = R(q(e.x, e.z).sub(r))
        .sub(ev(e.y))
        .sub(pl(z(e.y, 0).div(-6.8)).mul(10)),
      p = I(i, a),
      m = W(-0.35, 0.45, p)
        .mul(W(3.5, -0.5, f))
        .mul(W(0.08, 0.5, n))
        .mul(tP.strength),
      h = e.y.sub(tP.mineRing).add(t.sub(0.5).mul(5.5)),
      g = s.mul(0.8),
      _ = pl(h.div(g).mul(h.div(g)).negate()),
      v = pl(tl(h).mul(-0.28)).mul(0.26).mul(l.add(0.3)),
      y = I(i, V(q(tP.mineAt.x, tP.mineAt.z).sub(r))),
      b = W(-0.2, 0.5, y)
        .mul(W(3.5, -0.5, f))
        .mul(W(0.08, 0.5, n))
        .mul(tP.mineStrength),
      x = _.mul(0.55).mul(l).add(v).mul(b);
    return q(c.mul(0.62).mul(l).add(u).add(d).mul(m).sub(x), c.mul(l).mul(0.12));
  });
function aP() {
  let e = new Es({ side: es, transparent: !0, depthWrite: !1, blending: Eo });
  e.fog = !1;
  let t = () => {
      let e = q(pu.x, pu.y.oneMinus()).mul(2).sub(1),
        t = EN.unproject.mul(wu(e.x, e.y, 0.5, 1));
      return V(t.xyz.div(t.w).sub(EN.eye));
    },
    n = (e) => {
      let t = I(e, tP.normal),
        n = H(tl(t).lessThan(5e-4), L(5e-4), t);
      return I(tP.from.sub(EN.eye), tP.normal).div(n);
    };
  ((e.colorNode = Tc(() => {
    let e = y0(),
      r = t().toVar(),
      i = n(r).toVar(),
      a = EN.eye.add(r.mul(F(i, 0, 400))).toVar(),
      o = a.sub(tP.from),
      s = I(o, tP.along).toVar(),
      c = I(o, tP.across).div(z(s, 0.05).mul(tP.spread)).toVar(),
      l = EN.seconds,
      u = vu(e, J(a.x.div(19), a.y.div(13).add(l.mul(0.21)), a.z.div(19).sub(l.mul(0.33))), 0).r,
      d = vu(e, J(c.mul(1.7), l.mul(0.35), L(0.3)), 0)
        .r.mul(0.65)
        .add(vu(e, J(c.mul(5.3), l.mul(0.8), L(0.7)), 0).r.mul(0.35)),
      f = W(0.34, 0.72, u),
      p = W(0.46, 0.66, d).mul(f.mul(1.3).add(0.15)),
      m = L(1).sub(c.mul(c)).max(0).pow(0.8),
      h = F(L(0.16).div(z(tl(I(r, tP.normal)), 0.05)), 0.42, 2.2),
      g = E0(a.y),
      _ = ev(a.y).add(pl(z(a.y, 0).div(-7)).mul(10)),
      v = q(a.x, a.z).sub(g),
      y = W(_.sub(1), _.add(3), R(v)).mul(H(I(v, q(tP.along.x, tP.along.z)).lessThan(0), L(1), L(0))),
      b = m
        .mul(W(0.2, 1.4, s))
        .mul(y)
        .mul(H(i.greaterThan(0.4), L(1), L(0))),
      x = L(0.55)
        .add(pl(s.div(-6)).mul(1.1))
        .add(pl(s.div(-1.3)).mul(6)),
      S = f.mul(0.1).add(p.mul(0.085)).add(0.008).mul(h).mul(x).mul(b).mul(tP.strength);
    return wu(tP.color.mul(S), 1);
  })()),
    (e.depthNode = Tc(() => {
      let e = t(),
        r = F(n(e), 0.5, 900),
        i = cl.mul(wu(EN.eye.add(e.mul(r)), 1));
      return F(Tu(i.z, al, il), 0, 1);
    })()));
  let r = new Ts(new _c(60, 16, 8), e);
  return ((r.renderOrder = 21), (r.frustumCulled = !1), r);
}
var oP = 0,
  sP = 0,
  cP = -1,
  lP = new os();
function uP() {
  let e = P.closest;
  dP();
  let t = P.phase === fa.Storm && !!e && e.mode === na.Ground && e.distance < 75,
    n = t ? (e === P.mine ? 1.3 : 0.8) : 0;
  if (((tP.strength.value += (n - tP.strength.value) * Math.min(1, P.delta * (t ? 9 : 14))), !e || !t))
    return;
  if (e.seat !== cP) {
    ((cP = e.seat), (oP = 0), (tP.strength.value = 0), lP.set(rd(e.paint)));
    let { h: t, s: n } = lP.getHSL({ h: 0, s: 0, l: 0 });
    tP.color.value.setHSL(t, Math.min(1, n * 1.1), 0.56);
  }
  oP = (oP + P.delta * (0.34 + 0.16 * rr(e.distance))) % 1;
  let { storm: r } = P,
    i = (function (e) {
      let t = lD.get(e);
      return { open: t?.open ?? 0, turn: t?.headTurn ?? 0, tip: t?.headTip ?? 0, foot: t?.foot ?? e1 };
    })(e.entity),
    a = t1(i.open, i.turn, i.tip, i.foot);
  tP.from.value.set(a.x, a.y, a.z).applyQuaternion(e.rotation).add(e.position);
  let o = r.x - tP.from.value.x,
    s = r.z - tP.from.value.z,
    c = Math.max(1, Math.hypot(o, s)),
    l = nP + 0.8200000000000001 * oP,
    u = Math.cos(l) / c;
  ((tP.ring.value = tP.from.value.y + Math.tan(l) * Math.max(6, c - 11)),
    tP.across.value.set(-s / c, 0, o / c),
    tP.along.value.set(o * u, Math.sin(l), s * u),
    tP.normal.value.crossVectors(tP.across.value, tP.along.value).normalize(),
    tP.normal.value.y < 0 && tP.normal.value.negate(),
    (tP.spread.value = Math.min(1.1, 17 / c)));
}
function dP() {
  let { mine: e } = P,
    t =
      P.phase === fa.Storm &&
      !!e &&
      e !== P.closest &&
      e.share > 0 &&
      e.mode === na.Ground &&
      e.distance < 95,
    n = !!e && e.share >= 0.5;
  sP = t ? (sP + P.delta * (n ? 0.62 : 0.5)) % 1 : 0;
  let r = t ? (n ? 0.8 : 0.5) * (1 - sP ** 4) * Math.min(1, sP * 9) : 0;
  if (((tP.mineStrength.value += (r - tP.mineStrength.value) * Math.min(1, P.delta * 16)), !t || !e))
    return;
  (tP.mineAt.value.copy(e.position),
    (tP.mineRing.value = e.position.y + 1.5 + sP * (n ? 21 : 11)),
    lP.set(rd(e.paint)));
  let { h: i, s: a } = lP.getHSL({ h: 0, s: 0, l: 0 });
  tP.mineColor.value.setHSL(i, Math.min(1, a * 1.1), 0.56);
}
({ ...ad });
var fP = new URL(`./assets/altitude-CRDOyrLU.ogg`, import.meta.url).href,
  pP = new URL(`./assets/asphalt-DVz6vmGW.ogg`, import.meta.url).href,
  mP = new URL(`./assets/barn-wall-DD40gfKs.ogg`, import.meta.url).href,
  hP = new URL(`./assets/blower-DxBmRAct.ogg`, import.meta.url).href,
  gP = new URL(`./assets/buffet-DNbxtTM-.ogg`, import.meta.url).href,
  _P = new URL(`./assets/chassis-1-Dw9hFqkd.ogg`, import.meta.url).href,
  vP = new URL(`./assets/chassis-2-CY84cEwK.ogg`, import.meta.url).href,
  yP = new URL(`./assets/chassis-3-BK1HXIZN.ogg`, import.meta.url).href,
  bP = new URL(`./assets/chassis-4-ClAf8JkT.ogg`, import.meta.url).href,
  xP = new URL(`./assets/clatter-1-DLg48ozR.ogg`, import.meta.url).href,
  SP = new URL(`./assets/clatter-2-rdkmfiGr.ogg`, import.meta.url).href,
  CP = new URL(`./assets/clatter-3-C5xt9oH9.ogg`, import.meta.url).href,
  wP = new URL(`./assets/clatter-4-BuVb7bK5.ogg`, import.meta.url).href,
  TP = new URL(`./assets/clock-tick-D-q9qILF.ogg`, import.meta.url).href,
  EP = new URL(`./assets/count-1-CMM513Eq.ogg`, import.meta.url).href,
  eF = new URL(`./assets/count-2-IxW0QSdS.ogg`, import.meta.url).href,
  tF = new URL(`./assets/count-3-B6OTotcX.ogg`, import.meta.url).href,
  nF = new URL(`./assets/crumple-1-Clg8KaQI.ogg`, import.meta.url).href,
  rF = new URL(`./assets/crumple-2-O1yptvmh.ogg`, import.meta.url).href,
  iF = new URL(`./assets/crumple-3-KeqXI9hU.ogg`, import.meta.url).href,
  aF = new URL(`./assets/crumple-4-C2lb0v-Z.ogg`, import.meta.url).href,
  oF = new URL(`./assets/dirt-1-JwvM1_ov.ogg`, import.meta.url).href,
  sF = new URL(`./assets/dirt-2-Dqr9ZJCQ.ogg`, import.meta.url).href,
  cF = new URL(`./assets/dirt-3-xuNifLA0.ogg`, import.meta.url).href,
  lF = new URL(`./assets/draft-D5mxeoHU.ogg`, import.meta.url).href,
  uF = new URL(`./assets/finish-shutdown-BUWSCQNa.ogg`, import.meta.url).href,
  dF = new URL(`./assets/fragments-1-BAbeZBOe.ogg`, import.meta.url).href,
  fF = new URL(`./assets/fragments-2-CZ1yu6ty.ogg`, import.meta.url).href,
  pF = new URL(`./assets/fragments-3-B7jgyqPB.ogg`, import.meta.url).href,
  mF = new URL(`./assets/fragments-4-D4ITvAUM.ogg`, import.meta.url).href,
  hF = new URL(`./assets/funnel-BMyrJJ_N.ogg`, import.meta.url).href,
  gF = new URL(`./assets/go-throttle-BzySzWgt.ogg`, import.meta.url).href,
  _F = new URL(`./assets/grass-1-BeWAGI0r.ogg`, import.meta.url).href,
  vF = new URL(`./assets/grass-2-BeQHb0LD.ogg`, import.meta.url).href,
  yF = new URL(`./assets/grass-3-c15EJ7xW.ogg`, import.meta.url).href,
  bF = new URL(`./assets/gravel-Dknvr4Df.ogg`, import.meta.url).href,
  xF = new URL(`./assets/grip-1-BbIZjZTS.ogg`, import.meta.url).href,
  SF = new URL(`./assets/grip-2-Bk7edYDM.ogg`, import.meta.url).href,
  CF = new URL(`./assets/grip-3-CRe8OKzm.ogg`, import.meta.url).href,
  wF = new URL(`./assets/grit-1-B-C8DDkK.ogg`, import.meta.url).href,
  TF = new URL(`./assets/grit-2-CxLEma4j.ogg`, import.meta.url).href,
  EF = new URL(`./assets/grit-3-B243hVeD.ogg`, import.meta.url).href,
  eI = new URL(`./assets/grit-4-C-9v39Oi.ogg`, import.meta.url).href,
  tI = new URL(`./assets/grit-5-aVxX_K6I.ogg`, import.meta.url).href,
  nI = new URL(`./assets/hornend-DmcwgUX1.ogg`, import.meta.url).href,
  rI = new URL(`./assets/hornhold-BtkI-OiF.ogg`, import.meta.url).href,
  iI = new URL(`./assets/hornstart-vz5mfNbJ.ogg`, import.meta.url).href,
  aI = new URL(`./assets/idle-CKl_J_3x.ogg`, import.meta.url).href,
  oI = new URL(`./assets/ignition-page-BEeMDi6L.ogg`, import.meta.url).href,
  sI = new URL(`./assets/jet-1-xhOJYTVb.ogg`, import.meta.url).href,
  cI = new URL(`./assets/jet-2-DqVlykMI.ogg`, import.meta.url).href,
  lI = new URL(`./assets/jet-3-nED_RsFE.ogg`, import.meta.url).href,
  uI = new URL(`./assets/land-1-D5feCQc7.ogg`, import.meta.url).href,
  dI = new URL(`./assets/land-2-BLKLKPJa.ogg`, import.meta.url).href,
  fI = new URL(`./assets/land-3-zPJn0TAP.ogg`, import.meta.url).href,
  pI = new URL(`./assets/land-4-BlC0CZeR.ogg`, import.meta.url).href,
  mI = new URL(`./assets/last-1-C552FrKr.ogg`, import.meta.url).href,
  hI = new URL(`./assets/last-2-Jkjf9fY5.ogg`, import.meta.url).href,
  gI = new URL(`./assets/last-3-CX88HI-u.ogg`, import.meta.url).href,
  _I = new URL(`./assets/launch-round-BWgcuydB.ogg`, import.meta.url).href,
  vI = new URL(`./assets/left-radio-C7Syf7xz.ogg`, import.meta.url).href,
  yI = new URL(`./assets/lifted-1-DOijgxXs.ogg`, import.meta.url).href,
  bI = new URL(`./assets/lifted-2-CgaHymhd.ogg`, import.meta.url).href,
  xI = new URL(`./assets/mud-D3kgcWoR.ogg`, import.meta.url).href,
  SI = new URL(`./assets/nose-1-Bfce-2BW.ogg`, import.meta.url).href,
  CI = new URL(`./assets/nose-2-iqITapWh.ogg`, import.meta.url).href,
  wI = new URL(`./assets/nose-3-DMAebdT3.ogg`, import.meta.url).href,
  TI = new URL(`./assets/nose-4-B11Ss0St.ogg`, import.meta.url).href,
  EI = new URL(`./assets/overrun-1-BE643ozI.ogg`, import.meta.url).href,
  eL = new URL(`./assets/overrun-2-B3ZAMleR.ogg`, import.meta.url).href,
  tL = new URL(`./assets/overrun-3-BhnTM_oL.ogg`, import.meta.url).href,
  nL = new URL(`./assets/panel-1-9iN56wLj.ogg`, import.meta.url).href,
  rL = new URL(`./assets/panel-2-84ZDxPSt.ogg`, import.meta.url).href,
  iL = new URL(`./assets/panel-3-CRzQKhcQ.ogg`, import.meta.url).href,
  aL = new URL(`./assets/panel-4-BdrqhddZ.ogg`, import.meta.url).href,
  oL = new URL(`./assets/rival-1-2aquHWMw.ogg`, import.meta.url).href,
  sL = new URL(`./assets/rival-2-OC_ZDUY_.ogg`, import.meta.url).href,
  cL = new URL(`./assets/rival-3-C0dVCny2.ogg`, import.meta.url).href,
  lL = new URL(`./assets/roar-syPst4Dy.ogg`, import.meta.url).href,
  uL = new URL(`./assets/roof-1-BRb9ReA6.ogg`, import.meta.url).href,
  dL = new URL(`./assets/roof-2-WbieFmff.ogg`, import.meta.url).href,
  fL = new URL(`./assets/roof-3-CiXJnJ_z.ogg`, import.meta.url).href,
  pL = new URL(`./assets/roof-4-UTLoWVsJ.ogg`, import.meta.url).href,
  mL = new URL(`./assets/scrape-BoyuN71v.ogg`, import.meta.url).href,
  hL = new URL(`./assets/scrub-C5EhSrdq.ogg`, import.meta.url).href,
  gL = new URL(`./assets/sputter-1-D1uFNYLR.ogg`, import.meta.url).href,
  _L = new URL(`./assets/sputter-2-DvbbD03m.ogg`, import.meta.url).href,
  vL = new URL(`./assets/sputter-3-v7LjTXZS.ogg`, import.meta.url).href,
  yL = new URL(`./assets/surge-1-OWqwSoz9.ogg`, import.meta.url).href,
  bL = new URL(`./assets/surge-2-BHnmybGB.ogg`, import.meta.url).href,
  xL = new URL(`./assets/surge-3-CqZhuyO3.ogg`, import.meta.url).href,
  SL = new URL(`./assets/tar-1-B6T45v8H.ogg`, import.meta.url).href,
  CL = new URL(`./assets/tar-2-5W0BxsFc.ogg`, import.meta.url).href,
  wL = new URL(`./assets/tar-3-DxFdDqFx.ogg`, import.meta.url).href,
  TL = new URL(`./assets/thunder-1-CeO247hy.ogg`, import.meta.url).href,
  EL = new URL(`./assets/thunder-2-BQSnAgvN.ogg`, import.meta.url).href,
  eR = new URL(`./assets/thunder-3-CkQcw32G.ogg`, import.meta.url).href,
  tR = new URL(`./assets/timber-1-YIvJ2BWk.ogg`, import.meta.url).href,
  nR = new URL(`./assets/timber-2-Z7qfPuwu.ogg`, import.meta.url).href,
  rR = new URL(`./assets/timber-3-eHGHjBbR.ogg`, import.meta.url).href,
  iR = new URL(`./assets/torque-CD6GcV0h.ogg`, import.meta.url).href,
  aR = new URL(`./assets/vent-1-D8pu6IoO.ogg`, import.meta.url).href,
  oR = new URL(`./assets/vent-2-Cm1WaWAd.ogg`, import.meta.url).href,
  sR = new URL(`./assets/vent-3-BkDAt0f2.ogg`, import.meta.url).href,
  cR = new URL(`./assets/wall-Bk_iUa32.ogg`, import.meta.url).href,
  lR = new URL(`./assets/wind-1-DrF-Jcrx.ogg`, import.meta.url).href,
  uR = new URL(`./assets/wind-2-Dg5OIpyZ.ogg`, import.meta.url).href,
  dR = new URL(`./assets/wind-3-BxRB8GRb.ogg`, import.meta.url).href,
  fR = new URL(`./assets/wind-4-CYSKNrNZ.ogg`, import.meta.url).href,
  pR = new URL(`./assets/wind-5-Dk4sQmMn.ogg`, import.meta.url).href,
  mR = new URL(`./assets/wire-1-Ck8tWrov.ogg`, import.meta.url).href,
  hR = new URL(`./assets/wire-2-t95QK1OD.ogg`, import.meta.url).href,
  gR = Object.assign({
    '../../assets/sounds/altitude.ogg': fP,
    '../../assets/sounds/asphalt.ogg': pP,
    '../../assets/sounds/barn-wall.ogg': mP,
    '../../assets/sounds/blower.ogg': hP,
    '../../assets/sounds/buffet.ogg': gP,
    '../../assets/sounds/chassis-1.ogg': _P,
    '../../assets/sounds/chassis-2.ogg': vP,
    '../../assets/sounds/chassis-3.ogg': yP,
    '../../assets/sounds/chassis-4.ogg': bP,
    '../../assets/sounds/clatter-1.ogg': xP,
    '../../assets/sounds/clatter-2.ogg': SP,
    '../../assets/sounds/clatter-3.ogg': CP,
    '../../assets/sounds/clatter-4.ogg': wP,
    '../../assets/sounds/clock-tick.ogg': TP,
    '../../assets/sounds/count-1.ogg': EP,
    '../../assets/sounds/count-2.ogg': eF,
    '../../assets/sounds/count-3.ogg': tF,
    '../../assets/sounds/crumple-1.ogg': nF,
    '../../assets/sounds/crumple-2.ogg': rF,
    '../../assets/sounds/crumple-3.ogg': iF,
    '../../assets/sounds/crumple-4.ogg': aF,
    '../../assets/sounds/dirt-1.ogg': oF,
    '../../assets/sounds/dirt-2.ogg': sF,
    '../../assets/sounds/dirt-3.ogg': cF,
    '../../assets/sounds/draft.ogg': lF,
    '../../assets/sounds/finish-shutdown.ogg': uF,
    '../../assets/sounds/fragments-1.ogg': dF,
    '../../assets/sounds/fragments-2.ogg': fF,
    '../../assets/sounds/fragments-3.ogg': pF,
    '../../assets/sounds/fragments-4.ogg': mF,
    '../../assets/sounds/funnel.ogg': hF,
    '../../assets/sounds/go-throttle.ogg': gF,
    '../../assets/sounds/grass-1.ogg': _F,
    '../../assets/sounds/grass-2.ogg': vF,
    '../../assets/sounds/grass-3.ogg': yF,
    '../../assets/sounds/gravel.ogg': bF,
    '../../assets/sounds/grip-1.ogg': xF,
    '../../assets/sounds/grip-2.ogg': SF,
    '../../assets/sounds/grip-3.ogg': CF,
    '../../assets/sounds/grit-1.ogg': wF,
    '../../assets/sounds/grit-2.ogg': TF,
    '../../assets/sounds/grit-3.ogg': EF,
    '../../assets/sounds/grit-4.ogg': eI,
    '../../assets/sounds/grit-5.ogg': tI,
    '../../assets/sounds/hornend.ogg': nI,
    '../../assets/sounds/hornhold.ogg': rI,
    '../../assets/sounds/hornstart.ogg': iI,
    '../../assets/sounds/idle.ogg': aI,
    '../../assets/sounds/ignition-page.ogg': oI,
    '../../assets/sounds/jet-1.ogg': sI,
    '../../assets/sounds/jet-2.ogg': cI,
    '../../assets/sounds/jet-3.ogg': lI,
    '../../assets/sounds/land-1.ogg': uI,
    '../../assets/sounds/land-2.ogg': dI,
    '../../assets/sounds/land-3.ogg': fI,
    '../../assets/sounds/land-4.ogg': pI,
    '../../assets/sounds/last-1.ogg': mI,
    '../../assets/sounds/last-2.ogg': hI,
    '../../assets/sounds/last-3.ogg': gI,
    '../../assets/sounds/launch-round.ogg': _I,
    '../../assets/sounds/left-radio.ogg': vI,
    '../../assets/sounds/lifted-1.ogg': yI,
    '../../assets/sounds/lifted-2.ogg': bI,
    '../../assets/sounds/mud.ogg': xI,
    '../../assets/sounds/nose-1.ogg': SI,
    '../../assets/sounds/nose-2.ogg': CI,
    '../../assets/sounds/nose-3.ogg': wI,
    '../../assets/sounds/nose-4.ogg': TI,
    '../../assets/sounds/overrun-1.ogg': EI,
    '../../assets/sounds/overrun-2.ogg': eL,
    '../../assets/sounds/overrun-3.ogg': tL,
    '../../assets/sounds/panel-1.ogg': nL,
    '../../assets/sounds/panel-2.ogg': rL,
    '../../assets/sounds/panel-3.ogg': iL,
    '../../assets/sounds/panel-4.ogg': aL,
    '../../assets/sounds/rival-1.ogg': oL,
    '../../assets/sounds/rival-2.ogg': sL,
    '../../assets/sounds/rival-3.ogg': cL,
    '../../assets/sounds/roar.ogg': lL,
    '../../assets/sounds/roof-1.ogg': uL,
    '../../assets/sounds/roof-2.ogg': dL,
    '../../assets/sounds/roof-3.ogg': fL,
    '../../assets/sounds/roof-4.ogg': pL,
    '../../assets/sounds/scrape.ogg': mL,
    '../../assets/sounds/scrub.ogg': hL,
    '../../assets/sounds/sputter-1.ogg': gL,
    '../../assets/sounds/sputter-2.ogg': _L,
    '../../assets/sounds/sputter-3.ogg': vL,
    '../../assets/sounds/surge-1.ogg': yL,
    '../../assets/sounds/surge-2.ogg': bL,
    '../../assets/sounds/surge-3.ogg': xL,
    '../../assets/sounds/tar-1.ogg': SL,
    '../../assets/sounds/tar-2.ogg': CL,
    '../../assets/sounds/tar-3.ogg': wL,
    '../../assets/sounds/thunder-1.ogg': TL,
    '../../assets/sounds/thunder-2.ogg': EL,
    '../../assets/sounds/thunder-3.ogg': eR,
    '../../assets/sounds/timber-1.ogg': tR,
    '../../assets/sounds/timber-2.ogg': nR,
    '../../assets/sounds/timber-3.ogg': rR,
    '../../assets/sounds/torque.ogg': iR,
    '../../assets/sounds/vent-1.ogg': aR,
    '../../assets/sounds/vent-2.ogg': oR,
    '../../assets/sounds/vent-3.ogg': sR,
    '../../assets/sounds/wall.ogg': cR,
    '../../assets/sounds/wind-1.ogg': lR,
    '../../assets/sounds/wind-2.ogg': uR,
    '../../assets/sounds/wind-3.ogg': dR,
    '../../assets/sounds/wind-4.ogg': fR,
    '../../assets/sounds/wind-5.ogg': pR,
    '../../assets/sounds/wire-1.ogg': mR,
    '../../assets/sounds/wire-2.ogg': hR,
  }),
  _R = (e) =>
    [
      `hornstart`,
      `hornhold`,
      `hornend`,
      `wind`,
      `count`,
      `clock`,
      `go`,
      `ignition`,
      `launch`,
      `last`,
      `grip`,
      `surge`,
    ].includes(e),
  vR = (e) => [`jet`, `vent`, `sputter`, `overrun`].includes(e),
  yR = (e) => Math.max(0, Math.min(1, e));
function bR(e, t) {
  let n = P.mine;
  if (!n) return 0;
  let r = e - n.position.x,
    i = t - n.position.z,
    a = b2.camera?.matrixWorld.elements;
  return (a ? r * a[0] + i * a[2] : r * Ee(n.yaw) - i * sn(n.yaw)) / Math.max(1, gt(r, i));
}
function xR(e) {
  for (let t of P.cars) if (t.seat === e) return t;
}
var SR = class {
    source;
    level;
    pan;
    cutoff;
    constructor(e, t) {
      let { context: n } = e;
      ((this.source = n.createBufferSource()), (this.source.loop = !0));
      let r = n.createGain();
      if (((this.level = r.gain), (this.level.value = 0), this.source.connect(r), t)) {
        let t = n.createBiquadFilter();
        ((t.Q.value = -3), (this.cutoff = t.frequency), (this.cutoff.value = 14e3));
        let i = n.createStereoPanner();
        ((this.pan = i.pan), r.connect(t).connect(i).connect(e));
      } else r.connect(e);
    }
    follow(e, t) {
      let n = this.source.context.currentTime;
      (this.level.setTargetAtTime(e, n, 0.052), this.source.playbackRate.setTargetAtTime(t, n, 0.038));
    }
  },
  CR = class {
    context;
    out;
    recording;
    engineLevel;
    fullLevel;
    bed;
    main;
    loops = [];
    bags = new Map();
    voices = new Set();
    disposed = !1;
    sceneLevel = 1;
    stopWaiting;
    isFilm;
    constructor(e, t) {
      let { context: n } = e;
      ((this.isFilm = t),
        (this.context = n),
        (this.bed = n.createGain()),
        (this.main = n.createGain()),
        (this.fullLevel = t ? 1 : 0.405),
        (this.engineLevel = t ? 1 : 2.68));
      let r = t ? this.main : n.createGain();
      if (t) this.bed.connect(r);
      else {
        let e = n.createGain();
        e.gain.value = 0.59;
        let t = n.createBiquadFilter();
        ((t.type = `peaking`),
          (t.frequency.value = 2e3),
          (t.Q.value = 0.7),
          (t.gain.value = -3.5),
          this.bed.connect(t).connect(e).connect(r),
          this.main.connect(r));
      }
      ((this.out = this.limit(r)), (this.out.gain.value = this.fullLevel), this.out.connect(e));
    }
    limit(e) {
      let { context: t } = this,
        n = t.createGain();
      e.gain.value = 0.85;
      let r = t.createWaveShaper();
      return (
        (r.curve = Float32Array.from({ length: 4097 }, (e, t) => {
          let n = t / 2048 - 1,
            r = Math.abs(n) - 0.53;
          return r < 0 ? n : Math.sign(n) * (0.53 + 0.28 * sn(Math.min(Math.PI / 2, r / 0.28)));
        })),
        (r.oversample = `2x`),
        e.connect(r).connect(n),
        n
      );
    }
    get running() {
      return this.context.state === `running` || `startRendering` in this.context;
    }
    async ready() {
      await Promise.all(this.loads.values());
    }
    loop(e, t = !1) {
      let n = new SR(this.bed, t);
      return (
        this.loops.push(n),
        this.decode(e).then((e) => {
          this.disposed || ((n.source.buffer = e), n.source.start(0, Math.random() * e.duration));
        }),
        n
      );
    }
    loads = new Map();
    decode(e, t = `auto`) {
      let n = this.loads.get(e);
      if (n) return n;
      let r = gR[`../../assets/sounds/${e}.ogg`];
      if (!r) throw Error(`Missing chase recording ${e}.ogg`);
      let i = fetch(r, { priority: t }).then(async (t) => {
        if (!t.ok) throw Error(`Cannot load ${e}.ogg (${t.status})`);
        return this.context.decodeAudioData(await t.arrayBuffer());
      });
      return (this.loads.set(e, i), i);
    }
    loadCues() {
      let e = !this.isFilm && !(`startRendering` in this.context);
      (this.loadKinds((t) => !e || _R(t)),
        e &&
          (this.stopWaiting = C(() => {
            (this.loadKinds(vR), this.loadKinds(() => !0, `low`));
          })));
    }
    loadKinds(e, t) {
      for (let n of Object.keys(gR)) {
        let r = n.slice(n.lastIndexOf(`/`) + 1, -4),
          i = r.split(`-`)[0];
        !this.loads.has(r) &&
          e(i) &&
          this.decode(r, t).then((e) => {
            if (this.disposed) return;
            let t = this.bags.get(i);
            (t || ((t = { takes: [], left: 0 }), this.bags.set(i, t)),
              t.takes.push({ name: r, buffer: e }));
          });
      }
    }
    draw(e) {
      let t = this.bags.get(e);
      if (!t) return;
      let { takes: n } = t,
        r = !t.left && t.last && n.length > 1 ? 1 : 0;
      t.left ||= n.length;
      let i = r + Math.floor(Math.random() * (t.left - r)),
        a = n[i];
      return ((n[i] = n[--t.left]), (n[t.left] = a), (t.last = a), a);
    }
    makeRoom(e) {
      if (this.loops.length + this.voices.size < 24) return !0;
      let { currentTime: t } = this.context,
        n;
      for (let e of this.voices) (!n || e.priority < n.priority) && (n = e);
      return !n || n.priority > e
        ? !1
        : (n.gain.gain.setTargetAtTime(0, t, 0.004), n.stop(t + 0.02), this.voices.delete(n), !0);
    }
    hold(e) {
      return (this.voices.add(e), () => void this.voices.delete(e));
    }
    findTake(e) {
      return this.bags.get(e)?.takes[0]?.buffer;
    }
    get background() {
      return this.bed;
    }
    note(e) {}
    once(e, t) {
      let { level: n, pan: r, rate: i = 1, from: a = 0, cutoff: o, priority: s = 1 } = t,
        { context: c } = this;
      if (n < 0.004 || (!t.playOnResume && !this.running) || !this.makeRoom(s)) return;
      let l = this.draw(e);
      if (!l || a >= l.buffer.duration) return;
      let u = Math.max(c.currentTime, t.at ?? 0),
        d = c.createBufferSource();
      ((d.buffer = l.buffer), (d.playbackRate.value = i));
      let f = c.createGain();
      ((f.gain.value = a > 0.004 ? 0 : n), a > 0.004 && f.gain.linearRampToValueAtTime(n, u + 0.015));
      let p = d.connect(f);
      if (o !== void 0) {
        let e = c.createBiquadFilter();
        ((e.frequency.value = o), (e.Q.value = -3), (p = p.connect(e)));
      }
      if (r !== void 0) {
        let e = c.createStereoPanner();
        ((e.pan.value = r), (p = p.connect(e)));
      }
      return (
        p.connect(t.underImpact ? this.bed : this.main),
        (d.onended = this.hold({ gain: f, priority: s, stop: (e) => d.stop(e) })),
        d.start(u, Math.max(0, a)),
        this.note(`~ ${l.name} ${n.toFixed(2)}`),
        f
      );
    }
    setSceneLevel(e) {
      this.sceneLevel !== e &&
        ((this.sceneLevel = e),
        this.out.gain.setTargetAtTime(e * this.fullLevel, this.context.currentTime, 0.13),
        this.recording?.gain.setTargetAtTime(e, this.context.currentTime, 0.13));
    }
    duck(e, t) {
      let n = this.context.currentTime,
        { gain: r } = this.bed,
        i = r.value;
      (r.cancelScheduledValues(n),
        r.setValueAtTime(i, n),
        r.linearRampToValueAtTime(e, n + 0.007),
        r.setValueAtTime(e, n + t * 0.28),
        r.linearRampToValueAtTime(1, n + t));
    }
    dispose() {
      ((this.disposed = !0), this.stopWaiting?.());
      for (let e of this.loops) e.source.buffer && e.source.stop();
      for (let e of this.voices) e.stop();
      (this.out.disconnect(), this.recording?.disconnect());
    }
  },
  wR = [21, 13.2, 10, 7.55],
  TR = [12, 20, 26],
  ER = [0, 8, 14, 21],
  ez = class {
    gear = 0;
    shiftedAt = -1;
    speed = 0;
    load = 0;
    frequency = 61;
    level = 0;
    step(e, t, n) {
      let r = Math.min(pi.boostTopSpeed + 2, Math.abs(e.speed)),
        i = Math.max(0.001, P.delta),
        a = e.isMine
          ? P.phase === fa.Storm
            ? yR(n ?? Ct(e.entity, Ci.inputs.throttle))
            : 0
          : yR((r - this.speed) / (i * pi.push) + 0.35);
      this.speed = r;
      let o = e.isBoosting && e.boost > 0.02 ? 1 : 0;
      this.load += (Math.max(o, a) - this.load) * (1 - st(-i * 9));
      let s = e.mode !== na.Ground || e.above > 0;
      if (!s && t - this.shiftedAt > 0.5) {
        let e = this.gear;
        (e < TR.length && r > TR[e] + o ? this.gear++ : r < ER[e] && this.gear--,
          e !== this.gear && (this.shiftedAt = t));
      }
      let c = yR((t - this.shiftedAt) / 0.14),
        l = Math.min(32, Math.abs(e.slide) * (e.isDrifting ? 2.3 : 0.58)),
        u = Math.max(61 + this.load * 36, r * wR[this.gear] + 31 * this.load + 38 * o + l),
        d = e.mode === na.Lifted || e.isTumbling || e.isComingDown,
        f = d ? 128 : s ? 348 : Math.min(370, u);
      return (
        (this.frequency += (f - this.frequency) * (1 - st(-i * (d ? 1.7 : s ? 3 : 14)))),
        (this.level = (0.68 + this.load * 0.29 + o * 0.05) * (0.53 + 0.47 * c) * (d ? 0.25 : s ? 0.84 : 1)),
        this.frequency
      );
    }
  },
  tz = class {
    transmission = new ez();
    motor;
    seat = -1;
    rank = -1;
    distance = 1 / 0;
    constructor(e, t) {
      this.motor = e.loop(`rival-${1 + (t % 3)}`, !0);
    }
    step(e, t) {
      let n = xR(this.seat);
      if (!n || this.rank < 0) {
        ((this.seat = -1), this.motor.level.setTargetAtTime(0, t, 0.075));
        return;
      }
      let { distance: r, motor: i } = this,
        a = n.position.x - e.position.x,
        o = n.position.z - e.position.z,
        s = ((e.velocity.x - n.velocity.x) * a + (e.velocity.z - n.velocity.z) * o) / Math.max(1, r),
        c = 343 / (343 - Math.min(85, Math.max(-85, s))),
        l = 0.86 + ((n.seat * 17) % 11) * 0.027,
        u = this.transmission.step(n, t) * l * c,
        d = this.rank < 3,
        f = d ? 1 - this.rank * 0.18 : 0.15 / (this.rank - 2),
        p = r / 12,
        m = yR((65 - r) / 44) / (1 + p * Math.sqrt(p)),
        h = 0.64 * (1 + 0.31 * yR(Math.abs(s) / pi.topSpeed)) * f * m * this.transmission.level;
      (i.pan?.setTargetAtTime(0.92 * bR(n.position.x, n.position.z), t, 0.041),
        i.cutoff?.setTargetAtTime(d ? 800 + 9800 / (1 + r * 0.12) : 680, t, 0.11),
        i.follow(h, Math.max(0.43, u / 200)));
    }
  },
  nz = class {
    mix;
    blower;
    active = !1;
    startedAt = -1 / 0;
    stoppedAt = -1 / 0;
    surge;
    constructor(e) {
      ((this.mix = e), (this.blower = e.loop(`blower`)));
    }
    step(e, t) {
      let n = P.phase === fa.Storm && e.mode !== na.Lifted,
        r = e.mode === na.Air || e.above > 0.12,
        i = e.boost <= 0.011,
        a = n && e.isBoosting && (this.active ? !i : e.boost > 0.04);
      a && !this.active && t - this.startedAt > 0.23
        ? ((this.active = !0),
          (this.startedAt = t),
          (this.surge = this.mix.once(r ? `jet` : `surge`, {
            level: r ? 0.47 : 0.52,
            rate: 0.95 + 0.09 * Math.random(),
            priority: 3,
            underImpact: !0,
          })))
        : !a &&
          this.active &&
          ((this.active = !1),
          (this.stoppedAt = t),
          this.surge?.gain.setTargetAtTime(0, t, 0.026),
          n &&
            this.mix.once(i ? `sputter` : `vent`, {
              level: r ? 0.16 : i ? 0.43 : 0.41,
              underImpact: !0,
              rate: 0.89 + 0.14 * Math.random(),
              priority: 3,
            }));
      let o = yR((t - this.startedAt) / pi.boostSeconds),
        s = this.active ? (r ? 0.22 : 0.32 + 0.13 * o) : 0;
      this.blower.follow(s, 0.75 + 0.32 * o + 0.23 * yR(e.speed / pi.boostTopSpeed));
    }
  },
  rz = class {
    mix;
    idle;
    torque;
    roar;
    own = new ez();
    boost;
    onThrottle = !1;
    lastCrackle = -1 / 0;
    rivals;
    nearest = [];
    ranges = new Float32Array(5);
    constructor(e) {
      ((this.mix = e),
        (this.boost = new nz(e)),
        (this.idle = e.loop(`idle`)),
        (this.torque = e.loop(`torque`)),
        (this.roar = e.loop(`roar`)),
        (this.rivals = Array.from({ length: this.ranges.length }, (t, n) => new tz(e, n))));
    }
    placeRivals(e) {
      let t = 0;
      for (let n of P.cars) {
        if (n === e) continue;
        let r = n.position.distanceTo(e.position);
        if (r > 70) continue;
        let i = t;
        for (; i > 0 && r < this.ranges[i - 1];)
          (i < this.ranges.length &&
            ((this.nearest[i] = this.nearest[i - 1]), (this.ranges[i] = this.ranges[i - 1])),
            i--);
        i < this.ranges.length &&
          ((this.nearest[i] = n), (this.ranges[i] = r), (t = Math.min(t + 1, this.ranges.length)));
      }
      for (let e of this.rivals) {
        e.rank = -1;
        for (let n = 0; n < t; n++)
          if (this.nearest[n].seat === e.seat) {
            ((e.rank = n), (e.distance = this.ranges[n]));
            break;
          }
      }
      for (let e = 0; e < t; e++) {
        let t;
        for (let n of this.rivals) {
          if (n.rank === e) {
            t = void 0;
            break;
          }
          n.rank < 0 && (t = n);
        }
        t && ((t.rank = e), (t.seat = this.nearest[e].seat), (t.distance = this.ranges[e]));
      }
    }
    step(e, t, n) {
      let r = this.own.step(e, t, n),
        { load: i } = this.own;
      (this.mix.running && this.boost.step(e, t),
        i > 0.64 && (this.onThrottle = !0),
        this.onThrottle &&
          i < 0.42 &&
          ((this.onThrottle = !1),
          e.mode === na.Ground &&
            e.speed > 10 &&
            t - this.boost.stoppedAt > 0.37 &&
            t - this.lastCrackle > 0.68 &&
            ((this.lastCrackle = t),
            this.mix.once(`overrun`, {
              level: 0.1 + 0.13 * yR(r / 300),
              rate: 0.71 + r / 740,
              priority: 2,
              underImpact: !0,
            }))));
      let a = yR((r - 75) / 78),
        o = yR((r - 147) / 119),
        s = this.mix.engineLevel * this.own.level * (0.39 + 4e-4 * r);
      (this.idle.follow(s * Math.sqrt(1 - a), Math.min(2, r / 80)),
        this.torque.follow(s * Math.sqrt(a) * (1 - (0.42 + 0.37 * i) * o), r / 160),
        this.roar.follow(s * Math.sqrt(o) * (0.17 + 0.72 * i), Math.max(0.38, r / 282)),
        this.placeRivals(e));
      for (let n of this.rivals) n.step(e, t);
    }
  },
  iz = (e) => 0.82 + ((e * 5) % 12) * 0.033,
  az = 0.26,
  oz = 0.024,
  sz = { from: 0.16, to: 2.08, turns: 131 },
  cz = 3;
function lz({ join: e, at: t, rate: n }) {
  if (t <= e) return { isTap: !0, endsAt: e };
  let r = (sz.to - sz.from) / (sz.turns * n);
  return { isTap: !1, endsAt: e + Math.max(2, Math.ceil((t - e) / r)) * r };
}
function uz(e) {
  let t = yR((e - 1.5) / 3);
  return 10 ** ((-3 * t * t * (3 - 2 * t)) / 20);
}
function dz(e) {
  if (!(e.length <= cz)) return e.filter(({ isMine: e }) => !e).sort((e, t) => t.distance - e.distance)[0];
}
function fz(e, t) {
  let n = e.position.distanceTo(t.position),
    r = n / 16,
    i = 1 / (1 + r * Math.sqrt(r));
  return {
    distance: n,
    level: (e.isMine ? 0.96 : 0.48) * i,
    cutoff: 1200 + 9e3 * i,
    pan: bR(e.position.x, e.position.z) * 0.8 * yR(n / 8),
  };
}
var pz = class {
  mix;
  horns = [];
  unheard;
  constructor(e) {
    this.mix = e;
  }
  start(e, t) {
    let { mix: n } = this,
      { context: r } = n,
      [i, a, o] = [`hornstart`, `hornhold`, `hornend`].map((e) => n.findTake(e)),
      { distance: s, level: c, cutoff: l, pan: u } = fz(e, t);
    if (
      (e.isMine && (this.unheard = n.running ? void 0 : e),
      (e.isMine && this.horns.some((t) => t.car === e && !t.isLetGo)) ||
        !i ||
        !a ||
        !o ||
        !n.running ||
        c < 0.004)
    )
      return;
    let d = r.currentTime,
      { isMine: f, honkedAt: p } = e,
      m = dz([...this.horns.filter(({ until: e }) => d < e), { isMine: f, distance: s, drop: void 0 }]);
    if (m && !m.drop) return;
    m?.drop?.();
    let h = s < 60 ? 3 : 1;
    if (!n.makeRoom(h)) return;
    let g = iz(e.paint),
      _ = r.createGain(),
      v = r.createBiquadFilter(),
      y = r.createStereoPanner();
    ((_.gain.value = c),
      (v.frequency.value = l),
      (v.Q.value = -3),
      (y.pan.value = u),
      _.connect(v).connect(y).connect(n.background));
    let b = (e, t) => {
        let n = r.createBufferSource();
        return ((n.buffer = e), (n.playbackRate.value = g), n.connect(t), n);
      },
      x = r.createGain();
    x.connect(_);
    let S = b(i, _),
      C = b(a, x),
      w = b(o, _),
      T = d + az / g;
    ((C.loop = !0), (C.loopStart = sz.from), (C.loopEnd = sz.to));
    let E = (e) => {
      (x.gain.cancelScheduledValues(0),
        x.gain.setValueAtTime(1, e),
        x.gain.linearRampToValueAtTime(0, e + oz / g),
        C.stop(e + oz / g));
    };
    (S.start(d), C.start(T));
    let D = d + 6 + 1;
    E(D);
    let O = (e) => {
        for (let t of [S, C]) t.stop(e);
        (j.isLetGo && w.stop(e), (this.horns = this.horns.filter((e) => e !== j)));
      },
      k = n.hold({ gain: _, priority: h, stop: O }),
      A = () => {
        (k(), y.disconnect(), (this.horns = this.horns.filter((e) => e !== j)));
      },
      j = {
        car: e,
        honkedAt: p,
        isMine: f,
        distance: s,
        rate: g,
        startedAt: d,
        join: T,
        until: D,
        isLetGo: !1,
        gain: _,
        filter: v,
        side: y,
        letGo: () => {
          if (((j.isLetGo = !0), r.currentTime >= D)) return A();
          let { isTap: e, endsAt: t } = lz({ join: T, at: r.currentTime, rate: g });
          (e ? C.stop() : E(t), (j.until = t + oz / g), (w.onended = A), w.start(t));
        },
        drop: () => {
          let e = r.currentTime;
          (_.gain.cancelScheduledValues(e),
            _.gain.setValueAtTime(_.gain.value, e),
            _.gain.linearRampToValueAtTime(0, e + 0.03),
            O(e + 0.03),
            k());
        },
      };
    (this.horns.push(j), n.note(`~ horn ${c.toFixed(2)}`));
  }
  step() {
    let e = this.mix.context.currentTime,
      { unheard: t } = this;
    ((this.unheard = void 0), t && P.mine === t && (t.isHornHeld || t.honkAge < 0.4) && this.start(t, t));
    for (let t of [...this.horns]) {
      if (t.isLetGo) continue;
      let { car: n } = t,
        r = P.cars.includes(n) && n.isHornHeld && (n.isMine || rp(n.honkedAt, t.honkedAt));
      if (!P.mine || !r) {
        (t.letGo(), this.mix.note(`. horn let go after ${(e - t.startedAt).toFixed(2)}`));
        continue;
      }
      if (e < t.join) continue;
      let { distance: i, level: a, cutoff: o, pan: s } = fz(n, P.mine);
      ((t.distance = i),
        t.gain.gain.setTargetAtTime(a * uz(e - t.startedAt), e, 0.05),
        t.filter.frequency.setTargetAtTime(o, e, 0.05),
        t.side.pan.setTargetAtTime(s, e, 0.05));
    }
  }
};
function mz(e) {
  return bR(e.position.x, e.position.z);
}
function hz(e, t) {
  let n = t.position.x - e.position.x,
    r = t.position.z - e.position.z;
  if (n * n + r * r > 19 || Math.abs(t.position.y - e.position.y) > 1.35) return 0;
  let i = -sn(e.yaw),
    a = -Ee(e.yaw),
    o = Math.abs(r * i - n * a),
    s = Math.abs(n * i + r * a);
  return o > 2.38 || s > 2.88
    ? 0
    : yR((Math.abs((e.velocity.x - t.velocity.x) * i + (e.velocity.z - t.velocity.z) * a) - 0.5) / 13) *
        yR((2.38 - o) / 0.32) *
        yR((2.88 - s) / 0.61);
}
var gz = class {
    mix;
    scrape;
    airborne = new WeakSet();
    constructor(e) {
      ((this.mix = e), (this.scrape = e.loop(`scrape`, !0)));
    }
    slam(e, t) {
      let { mix: n } = this,
        r = e.isMine || t.isMine,
        i = e.isMine ? t : e,
        a = P.mine;
      if (!a) return;
      let o = r ? 0 : a.position.distanceTo(e.position);
      if (o > 62) return;
      let s = mz(i),
        c = yR(0.31 + e.velocity.distanceTo(t.velocity) / 62 + Math.abs(t.speed) / (2 * pi.boostTopSpeed)),
        l = (e.isMine ? 1.09 : 1.21) - 0.31 * c,
        u = n.context.currentTime;
      if (!r) {
        let e = o < 18 ? 3 : 2,
          t = ((0.31 + c * 0.35) * yR((62 - o) / 44)) / (1 + o / 16),
          r = 980 + 9e3 / (1 + o / 12);
        (n.once(`crumple`, { level: t, rate: l, pan: s, cutoff: r, priority: e }),
          n.once(`chassis`, { level: t * 0.77, rate: l, pan: s, priority: e }),
          o < 23 &&
            n.once(c > 0.66 ? `fragments` : `clatter`, { level: t * 0.55, rate: l, pan: s, at: u + 0.04 }));
        return;
      }
      n.duck(0.31, 0.43);
      let d = 0.65 + 0.43 * c;
      (n.once(`chassis`, { level: (e.isMine ? 0.85 : 0.63) * d, rate: l, priority: 5 }),
        n.once(`crumple`, { level: (e.isMine ? 0.7 : 0.85) * d, rate: l, pan: s * 0.69, priority: 5 }),
        n.once(`fragments`, {
          level: (e.isMine ? 0.61 : 0.54) * d,
          rate: l * 1.06,
          pan: s * 0.86,
          at: u + 0.017 + Math.random() * 0.035,
          priority: 4,
        }),
        n.once(`clatter`, {
          level: e.isRolling ? 0.65 : 0.29 + 0.21 * c,
          rate: l * (0.76 + Math.random() * 0.3),
          pan: s * 0.71,
          at: u + 0.105 + Math.random() * 0.16,
          priority: 4,
        }));
    }
    bump(e, t) {
      let n = xR(e.contactSeat);
      if (
        !n ||
        e.contactSpeed < 1.5 ||
        (n.contactAge === 0 && n.contactSeat === e.seat && !e.isMine && (n.isMine || e.seat > n.seat)) ||
        Math.min(e.blowAge, e.struckAge, n.blowAge, n.struckAge) < 0.3
      )
        return;
      let r = e.isMine || n.isMine,
        i = r ? 0 : t.position.distanceTo(e.position);
      if (i > 45 || (!r && e.contactSpeed < 3 && i > 10)) return;
      let a = yR(e.contactSpeed / 24),
        o = (0.17 + a * 0.59) * (r ? 1 : yR((45 - i) / 30) / (1 + i / 12)),
        s = 1.19 - 0.4 * a + Math.random() * 0.09,
        c = mz(e.isMine ? n : e) * (r ? 0.74 : 1),
        l = r ? (a > 0.43 ? 4 : 3) : 2,
        u = !e.contactSide && e.contactSpeed > 4;
      (this.mix.once(u ? `nose` : `panel`, {
        level: o,
        rate: s,
        pan: c,
        priority: l,
        cutoff: 9600 / (1 + i / 9),
      }),
        e.contactSpeed < 4 ||
          (this.mix.once(`chassis`, { level: o * (u ? 0.83 : 0.68), rate: s * 0.91, pan: c, priority: l }),
          r && a > 0.43 && this.mix.duck(0.62 - a * 0.23, 0.26),
          a > 0.28 &&
            i < 18 &&
            this.mix.once(a > 0.69 ? `fragments` : `clatter`, {
              level: o * 0.71,
              rate: s,
              pan: c,
              priority: l - 1,
              at: this.mix.context.currentTime + 0.032 + Math.random() * 0.067,
            })));
    }
    land(e, t) {
      let { mix: n } = this,
        { x: r, z: i } = e.rotation,
        a = 1 - 2 * (r * r + i * i) < 0,
        o = e.landedAge === 0 || a,
        s = o ? 1 : yR(e.falling / 23),
        c = 1.13 - 0.32 * s,
        l = a ? `roof` : `land`;
      if (e.isMine)
        s < 0.21 ||
          (n.duck(0.84 - 0.61 * s, 0.19 + 0.39 * s),
          n.once(l, { level: 0.99 * s, rate: c, priority: 6 }),
          o &&
            (n.once(a ? `chassis` : `crumple`, { level: a ? 0.75 : 0.39, rate: c * 0.87, priority: 5 }),
            n.once(a ? `fragments` : `clatter`, {
              level: a ? 0.58 : 0.39,
              rate: c,
              at: n.context.currentTime + 0.083,
              priority: 4,
            })));
      else {
        let r = t.position.distanceTo(e.position);
        r < 46 && n.once(l, { level: (0.52 * s) / (1 + r / 13), rate: c, pan: mz(e), cutoff: 4300 });
      }
    }
    step(e) {
      let t = 0,
        n = 0;
      for (let r of P.cars) {
        if (r.blowAge === 0) {
          let e = xR(r.shovedBy);
          e && this.slam(r, e);
        }
        if (
          (r.contactAge === 0 && this.bump(r, e),
          r.mode === na.Air && this.airborne.add(r),
          (r.landedAge === 0 || (r.mode === na.Ground && r.above <= 0.08 && this.airborne.has(r))) &&
            (this.airborne.delete(r), this.land(r, e)),
          r.isMine || e.mode !== na.Ground || r.mode !== na.Ground)
        )
          continue;
        let i = Math.max(hz(e, r), hz(r, e));
        i > t && ((t = i), (n = mz(r)));
      }
      (this.scrape.pan?.setTargetAtTime(n * 0.82, this.mix.context.currentTime, 0.036),
        this.scrape.follow(0.46 * Math.sqrt(t), 0.58 + 0.56 * t));
    }
  },
  _z = class {
    mix;
    asphalt;
    gravel;
    mud;
    scrub;
    nextGrit = 0;
    sliding = !1;
    lastSlide = -1 / 0;
    lastGrip = -1 / 0;
    peakSlip = 0;
    tear;
    constructor(e) {
      ((this.mix = e),
        (this.asphalt = e.loop(`asphalt`)),
        (this.gravel = e.loop(`gravel`)),
        (this.mud = e.loop(`mud`)),
        (this.scrub = e.loop(`scrub`)));
    }
    step(e, t, n = Sx(e.position.x, e.position.z)) {
      let r = e.mode === na.Ground && e.above < 0.12,
        i = r ? yR(e.velocity.length() / pi.boostTopSpeed) : 0,
        a = r ? yR((Math.abs(e.slide) - 2.2) / 9) : 0,
        o = r && e.isDrifting,
        s = n.green > 0.75;
      (o &&
        !this.sliding &&
        t - this.lastSlide > 0.47 &&
        ((this.sliding = !0),
        (this.lastSlide = t),
        (this.peakSlip = 0),
        (this.tear = this.mix.once(n.isPaved ? `tar` : s ? `grass` : `dirt`, {
          level: (n.isPaved ? 0.46 : 0.36) * Math.sqrt(i),
          rate: 0.84 + i * 0.26,
          pan: -e.steer * 0.26,
          priority: 3,
          underImpact: !0,
        }))),
        this.sliding &&
          ((this.peakSlip = Math.max(this.peakSlip, a)),
          !o &&
            (a < 0.21 || !r || i < 0.18) &&
            ((this.sliding = !1),
            this.tear?.gain.setTargetAtTime(0, t, 0.037),
            r &&
              n.isPaved &&
              this.peakSlip > 0.35 &&
              t - this.lastGrip > 1.5 &&
              ((this.lastGrip = t),
              this.mix.once(`grip`, {
                level: 0.09 + this.peakSlip * 0.12,
                rate: 0.66 + i * 0.27,
                cutoff: 1350,
                priority: 2,
                underImpact: !0,
              })))));
      let c = n.isPaved ? 0 : yR((n.wet - 0.15) / 0.6),
        l = 0.59 + 0.69 * i,
        u = this.sliding ? Math.max(0.46, a) : 0,
        d = Math.sqrt(i) * yR(i * 5) * (1 + 0.58 * a + 0.61 * u);
      (this.asphalt.follow(n.isPaved ? d * 0.29 : 0, l),
        this.gravel.follow(n.isPaved ? 0 : d * (1 - c) * 0.21, l),
        this.mud.follow(d * c * 0.22, l * 0.91));
      let f = n.isPaved ? 0.45 + 0.14 * u : s ? 0.1 : 0.19 - 0.12 * c;
      this.scrub.follow(Math.max(a, u) * f * yR(i * 3), 0.76 + 0.34 * a + 0.15 * i);
      let p = yR((73 - e.distance) / 48);
      t < this.nextGrit ||
        p < 0.05 ||
        e.isTumbling ||
        ((this.nextGrit = t + (0.6 + Math.random() * 1.6) / p),
        this.mix.once(`grit`, {
          level: (0.14 + Math.random() * 0.18) * p,
          rate: 0.77 + Math.random() * 0.52,
          pan: Math.random() * 1.74 - 0.87,
        }));
    }
  },
  vz = class {
    mix;
    recording;
    nextAt = 0;
    hasStarted = !1;
    wasReady = !1;
    lastSecond = -1;
    constructor(e, t) {
      ((this.mix = e), (this.recording = t));
    }
    call(e) {
      if (!this.recording) {
        if (e === im.Count) this.mix.once(e, { level: 0.61, priority: 4 });
        else if (e === im.Go) this.mix.once(e, { level: 0.42, priority: 5 });
        else if (e === im.Left || e === im.Joined) this.mix.once(im.Left, { level: 0.59, priority: 5 });
        else if (e === im.Last) {
          let t = yR((P.stormClock - 170) / 9);
          this.mix.once(e, { level: 0.69 + 0.16 * t, rate: 0.96 + 0.22 * t, priority: 5 });
        }
      }
    }
    prime() {
      this.hasStarted ||
        (this.mix.once(`ignition`, { level: 0.64, priority: 4, playOnResume: !0 }) &&
          ((this.hasStarted = !0),
          (this.wasReady = P.phase === fa.Ready),
          (this.nextAt = this.mix.context.currentTime + 0.86)));
    }
    countdown() {
      let e = Math.ceil(180 - P.stormClock);
      if (
        (P.phase === fa.Over &&
          this.lastSecond > 0 &&
          this.mix.once(`finish`, { level: 0.83, priority: 5 }),
        P.phase !== fa.Storm)
      )
        this.lastSecond = -1;
      else if (e > 0 && (this.lastSecond < 0 || e < this.lastSecond)) {
        if (this.recording && e <= 10) {
          let t = e <= 3;
          if (
            !this.mix.once(`clock`, { level: t ? 0.5 : 0.27, rate: 0.72, cutoff: 680, priority: t ? 5 : 4 })
          )
            return;
        }
        this.lastSecond = e;
      }
    }
    step() {
      let e = this.mix.context.currentTime;
      (this.countdown(),
        this.recording &&
          this.wasReady &&
          P.phase === fa.Storm &&
          e >= this.nextAt &&
          this.mix.once(`launch`, { level: 0.64, priority: 4 }),
        (this.wasReady = P.phase === fa.Ready));
    }
  },
  yz = 343,
  bz = class {
    mix;
    lastFlash = -1 / 0;
    nextWood = 0;
    nextWire = 0;
    nextWall = 0;
    funnel;
    wall;
    draft;
    buffet;
    altitude;
    constructor(e) {
      ((this.mix = e),
        (this.funnel = e.loop(`funnel`, !0)),
        (this.wall = e.loop(`wall`, !0)),
        (this.draft = e.loop(`draft`)),
        (this.buffet = e.loop(`buffet`)),
        (this.altitude = e.loop(`altitude`)));
    }
    breakAt(e, { mine: t, isWall: n, isSeen: r }) {
      let i = this.mix.context.currentTime,
        a = e.kind === cr.Pole,
        o = gt(e.x - t.position.x, e.y - t.position.y, e.z - t.position.z),
        s = ((r ? 1 : 0.73) * yR((145 - o) / 90)) / (1 + o / 71);
      if (!(s < 0.04)) {
        if (a) {
          if (i < this.nextWire) return;
          this.nextWire = i + 0.89;
        } else if (n) {
          if (i < this.nextWall) return;
          this.nextWall = i + 0.87;
        } else {
          if (i < this.nextWood) return;
          this.nextWood = i + 0.35;
        }
        this.mix.once(a ? `wire` : n ? `barn` : `timber`, {
          level: s * (a ? 0.46 : n ? 0.95 : 0.74),
          pan: bR(e.x, e.z),
          rate: (e.kind === cr.Tree ? 0.79 : 0.87) + Math.random() * (a ? 0.4 : 0.21),
          cutoff: 15e3 / (1 + o / 45),
          at: i + o / yz,
          priority: a || n ? 2 : 1,
        });
      }
    }
    thunder(e, t) {
      let n = Y.flash.value;
      if (P.phase !== fa.Storm || n.z <= 0 || t - this.lastFlash < 1) return;
      this.lastFlash = t;
      let r = gt(n.x - e.position.x, n.y - e.position.z);
      this.mix.once(`thunder`, {
        at: t + r / yz,
        pan: bR(n.x, n.y) * 0.79,
        level: 0.87 / (1 + r / 186),
        cutoff: 13200 / (1 + r / 44),
        rate: 0.88 + Math.random() * 0.18,
        priority: 2,
      });
    }
    step(e, t, n = ga(e.position.x, e.position.z)) {
      this.mix.running && this.thunder(e, t);
      let { storm: r } = P,
        i = e.mode === na.Lifted,
        a = yR((e.position.y - n - 9) / 31),
        o = 1 - a * 0.94,
        s = Math.max(0, e.distance - 22),
        c = fi(e),
        l = i ? 1 : 1 / (1 + s / 73),
        u = i ? 1 : yR(1 - s / 70),
        d = i ? 0 : bR(r.x, r.z),
        f = yR(gt(e.velocity.x, e.velocity.z) / pi.boostTopSpeed),
        p = e.isBoosting && e.boost > 0.02 && !i ? 1 : 0;
      (this.funnel.pan?.setTargetAtTime(d * 0.46, t, 0.13),
        this.funnel.cutoff?.setTargetAtTime(280 + 1450 * l, t, 0.15),
        this.funnel.follow((i ? 0.65 : 0.39 * l) * o, 0.85 + 0.17 * l),
        this.wall.pan?.setTargetAtTime(d * 0.72, t, 0.088),
        this.wall.cutoff?.setTargetAtTime(980 + 7400 * u, t, 0.14),
        this.wall.follow((i ? 0.68 : 0.32 * u * Math.sqrt(u)) * o, 0.87 + 0.22 * u + 0.11 * c),
        this.draft.follow(
          (0.039 + 0.22 * f * Math.sqrt(f) + 0.062 * u + 0.11 * p) * o,
          0.69 + 0.55 * f + 0.18 * p + 0.19 * c,
        ),
        this.buffet.follow(0.53 * c, 0.84 + 0.27 * c),
        this.altitude.follow(a * 0.38, 0.87 + 0.19 * a));
    }
  },
  xz = class {
    mix;
    engines;
    weather;
    impacts;
    horns;
    stopHearing;
    leans = new Map();
    warning = -1;
    road;
    receiver;
    lastMixTime = -1;
    constructor(e, t = i4) {
      ((this.mix = new CR(e, t)),
        (this.engines = new rz(this.mix)),
        (this.weather = new bz(this.mix)),
        (this.impacts = new gz(this.mix)),
        (this.horns = new pz(this.mix)),
        (this.road = new _z(this.mix)),
        (this.receiver = new vz(this.mix, t)),
        this.mix.loadCues(),
        (this.stopHearing = hm((e) => this.play(e))));
    }
    dropLean(e) {
      (this.leans.get(e)?.gain.setTargetAtTime(0, this.mix.context.currentTime, 0.005),
        this.leans.delete(e),
        this.warning === e && (this.warning = -1));
    }
    lean(e, t) {
      let n = this.warning === e.seat,
        r = e.position.distanceTo(t.position),
        i = this.mix.once(`wind`, {
          from: e.slamAge,
          level: e.isMine ? 0.23 : (n ? 0.62 : 0.17) * yR((24 - r) / 12),
          pan: bR(e.position.x, e.position.z) * 0.83,
          cutoff: e.isMine ? 1440 : 8800,
          priority: n ? 5 : 1,
        });
      i && this.leans.set(e.seat, i);
    }
    land(e, t) {
      let n = e.position.distanceTo(t.position),
        r = n / 45,
        i = 1 / (1 + r * Math.sqrt(r));
      this.mix.once(`land`, {
        level: 0.2 * i,
        pan: bR(e.position.x, e.position.z) * 0.8 * yR(n / 8),
        cutoff: 1200 + 9e3 * i,
        rate: 1.15,
      });
    }
    warn(e) {
      let t = xR(this.warning),
        n;
      (!t || t.slamAge > Tr.windUp) && (this.warning = -1);
      for (let t of P.cars)
        t.isMine || t.slamAge > Tr.windUp - 0.1 || (t.slamAge > (n?.slamAge ?? 0) && dm(t, e) && (n = t));
      n &&
        n.seat !== this.warning &&
        (this.dropLean(this.warning),
        this.dropLean(n.seat),
        this.dropLean(e.seat),
        (this.warning = n.seat),
        this.lean(n, e));
    }
    play({ kind: e, seat: t, by: n, isWall: r, isSeen: i, prop: a, tone: o }) {
      let { mine: s } = P;
      if (s) {
        if (e === pm.Called && o) this.receiver.call(o);
        else if (e === pm.WindUp) {
          let e = xR(t);
          if (!e || (e.isMine ? this.warning !== -1 : dm(e, s))) return;
          this.lean(e, s);
        } else if (e === pm.Slammed || e === pm.Clashed) (this.dropLean(t), this.dropLean(n));
        else if (e === pm.Lifted && t === s.seat)
          (this.dropLean(this.warning),
            this.mix.once(`lifted`, { level: 0.69, priority: 5 }),
            this.mix.duck(0.45, 0.57));
        else if (e === pm.Honked || e === pm.Changed) {
          let n = xR(t);
          if (!n) return;
          e === pm.Honked ? this.horns.start(n, s) : this.land(n, s);
        } else e === pm.Broke && a && this.weather.breakAt(a, { mine: s, isWall: r, isSeen: i });
      }
    }
    step(e) {
      let { mine: t } = P,
        { context: n } = this.mix;
      (this.mix.setSceneLevel(t ? (P.phase === fa.Over ? 0.48 : 1) : 0),
        t && this.receiver.prime(),
        this.horns.step(),
        t &&
          (this.mix.running || this.lastMixTime !== n.currentTime) &&
          ((this.lastMixTime = n.currentTime),
          this.engines.step(t, n.currentTime, e?.throttle),
          this.weather.step(t, n.currentTime, e?.height),
          this.mix.running &&
            (this.road.step(t, n.currentTime, e?.ground),
            this.impacts.step(t),
            this.warn(t),
            this.receiver.step())));
    }
    dispose() {
      (this.stopHearing(), this.mix.dispose());
    }
  },
  Sz = 8,
  Cz = 12,
  wz = 3,
  Tz = 0.93;
function Ez(e, t = 3) {
  let n = e,
    r = !1,
    i = Sz,
    a = 0,
    o = 0,
    s = 0,
    c = [],
    l = (e) => {
      ((a = Math.sign(e - n)), (n = e), (i = Sz), (o = s = 0));
    };
  return {
    get rung() {
      return n;
    },
    get isSettled() {
      return r;
    },
    rest() {
      ((i = Sz), (o = s = c.length = 0));
    },
    step({ took: e, card: u, sharp: d, isSeen: f }) {
      if (r) return;
      if (!f || e > 250) {
        ((i = Sz), (c.length = 0));
        return;
      }
      if (!(u > 0)) return;
      if (i > 0) return void i--;
      if ((c.push(u / (d * d)), c.length < Cz)) return;
      let p = c.sort((e, t) => e - t)[3] ?? 0;
      c.length = 0;
      let m = (function (e, t, n, r) {
          return t > 10 ? Math.max(0, e - 1) : t < 7.4074074074074066 && n >= 0 ? Math.min(r, e + 1) : e;
        })(n, p, a, t),
        h = p < s * Tz;
      ((s = p), (m < n && (o = h ? 1 : o + 1) < wz) || (m === n ? (r = !0) : l(m)));
    },
  };
}
var eB = 36.5,
  tB = 45,
  nB = 20,
  rB = 48,
  iB = 60,
  aB = 27;
function oB(e, t) {
  let n = Math.min(e, t),
    r = nB,
    i = 0,
    a = 0,
    o = 0,
    s = 0,
    c = !1,
    l = !1,
    u = 0,
    d = 0,
    f = n,
    p = (e = 0) => {
      ((r = e), (i = a = o = 0));
    };
  return {
    get step() {
      return n;
    },
    get isSpent() {
      return l || c || n >= t;
    },
    next(e, m, h) {
      if (l || (n >= t && !u)) return;
      if (!h || e > 250) return p(nB);
      if (r > 0) return void r--;
      if (((i += e), (a += m), ++o < tB)) return;
      let g = i / o;
      ((c = a / o > aB),
        p(),
        u && ((d = g > u * 0.95 ? d + 1 : 0) || (f = n), (u = 0), d > 1 && g > eB)
          ? ((n = f), (l = !0))
          : !(s = g > eB && !c && n < t ? s + 1 : 0) ||
            (s < 2 && g <= rB) ||
            ((u = g), (s = 0), (n = Math.min(t, n + (g > iB ? 2 : 1))), p(nB)));
    },
  };
}
var sB = 240;
function cB(e) {
  let t = 0,
    n = 0;
  return {
    get isLean() {
      return e;
    },
    step(r, i, a) {
      if (i) {
        if (!a || r > 250) return;
        ((t += r), n++);
      } else (n >= sB && t / n > eB && (e = !0), (t = n = 0));
    },
  };
}
var lB = typeof location > `u` ? void 0 : new URLSearchParams(location.search),
  uB = !!(lB?.has(`steady`) || lB?.has(`probe`)),
  dB = 1.99,
  fB =
    typeof window > `u` || !globalThis.screen
      ? 0
      : Math.max(((e, t) => Sr(e * Math.min(dB, t)))(hn(), window.devicePixelRatio), uB ? 0 : fr()),
  pB = (e, t = hn()) => Math.min(dB, bi(mr[e] ?? mr[0], t)),
  mB = typeof location < `u` && new URLSearchParams(location.search).has(`steady`),
  hB = typeof location < `u` && new URLSearchParams(location.search).has(`probe`),
  gB = typeof location < `u` && new URLSearchParams(location.search).has(`find`);
function _B() {
  let e = oe(),
    { gl: t } = ya(),
    n = M(),
    r = D(),
    i = re(),
    a = n === l.Auto && !mB,
    o = A(),
    s = Ca(() => ci({ held: la(), active: r, isTouch: o }), []),
    c = Ca(() => Ez(s), [s]),
    [u, d] = Ta(s),
    f = wa({ at: 0, frame: 0, told: 0, sharp: 0, ratio: 0, isTiming: !1 }),
    p = Ca(() => cB(!mB && !hB && ha()), []),
    [m, h] = Ta(p.isLean);
  hB && (ta.setLean = h);
  let g = Ca(() => oB(fB, mr.length - 1), []),
    _ = wa(0);
  return (
    va(() => {
      let t = performance.now(),
        n = t - _.current;
      if (((_.current = t), !o || i4 || mB || hB || r !== l.Minimum || !ee.getState().shadersCompiled))
        return;
      let a = g.step;
      (g.next(n, aa.busy, !document.hidden),
        g.step !== a &&
          (function (e, t) {
            let { levels: n } = e.getState();
            (e.setState({ levels: { ...n, [l.Minimum]: { ...n[l.Minimum], pixelRatio: pB(t) } } }), oi(t));
          })(i, g.step),
        !m &&
          g.isSpent &&
          (p.step(n, vn(e)?.get(hr)?.line === pr.Off, !document.hidden), p.isLean && (ri(), h(!0))));
    }),
    va(() => {
      if (i4 || !gB || !a || c.isSettled || !t.backend) return;
      let { current: n } = f,
        r = performance.now(),
        i = r - n.at;
      if (((n.at = r), !ee.getState().shadersCompiled)) return;
      let o = t,
        { backend: s } = o;
      if (!s.isWebGPUBackend || !s.hasFeature?.(`timestamp-query`)) return;
      let l = vn(e)?.get(hr)?.line === pr.Off;
      if (l) c.rest();
      else {
        let { timestamp: e } = o.info.render,
          t = e === n.told ? 0 : e;
        ((n.told = e),
          n.ratio !== window.devicePixelRatio &&
            Object.assign(n, { ratio: window.devicePixelRatio, sharp: 0 }),
          (n.sharp = Math.max(n.sharp, o.getPixelRatio())),
          c.step({ took: i, card: t, sharp: o.getPixelRatio() / n.sharp, isSeen: !document.hidden }));
      }
      c.rung !== u && (d(c.rung), sa(c.rung));
      let p = !c.isSettled && !l;
      ((p || n.isTiming) && (s.trackTimestamp = p),
        (n.isTiming = p),
        p && o.resolveTimestampsAsync(`render`),
        c.isSettled && sa(c.rung));
    }),
    Ca(() => {
      if (i4) return vi;
      let e = (e) => (e.isBare && m ? yn(e) : e);
      if (!a) return e(Er(r));
      let { hasFineGround: t, isBare: n } = Er(da[s] ?? r);
      return e({ ...Er(da[u] ?? r), hasFineGround: t, isBare: n });
    }, [a, r, u, s, m])
  );
}
var vB = Y,
  yB = () => {
    let e = q(pu.x, pu.y.oneMinus()).mul(2).sub(1),
      t = vB.unproject.mul(wu(e.x, e.y, 0.5, 1));
    return V(t.xyz.div(t.w).sub(vB.eye));
  },
  bB = (e, t) =>
    Tc(([n, r]) => {
      let i = q(n.x, n.z),
        a = q(vB.foot.x, vB.foot.y).add(vB.lean.mul(0.25)).sub(q(vB.eye.x, vB.eye.z)),
        o = z(I(a, i).div(z(I(i, i), 0.02)), 2),
        s = L(1e5).toVar();
      Ec(n.y.lessThan(0.05).and(o.lessThan(260)).and(r.greaterThan(0.004)), () => {
        el({ start: 1, end: e + 1, type: `int`, condition: `<` }, ({ i: r }) => {
          let i = o.mul(L(r).div(e)),
            a = vB.eye.add(n.mul(i));
          Ec(a.y.lessThan(b4(q(a.x, a.z)).add(0.4)), () => {
            let r = i.sub(o.div(e)).toVar(),
              a = L(i).toVar();
            (el({ start: 0, end: t, type: `int`, condition: `<`, name: `k` }, () => {
              let e = r.add(a).mul(0.5).toVar(),
                t = vB.eye.add(n.mul(e)),
                i = t.y.lessThan(b4(q(t.x, t.z)).add(0.22));
              (a.assign(H(i, e, a)), r.assign(H(i, r, e)));
            }),
              s.assign(z(r, 1)),
              Cc());
          });
        });
      });
      let c = Cl(o, s);
      return cl.mul(wu(vB.eye.add(n.mul(c)), 1));
    }),
  xB = { across: 48, down: 27 },
  SB = () => {
    let e = vB.unproject.mul(wu(nu.x, nu.y, 0.5, 1));
    return V(e.xyz.div(e.w).sub(vB.eye));
  };
function CB() {
  let { across: e, down: t } = xB,
    [n, r, i] = [[], [], []];
  for (let a = 0; a < t; a++)
    for (let o = 0; o < e; o++) {
      let s = n.length / 3;
      for (let [i, s] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ])
        (n.push(((o + i) / e) * 2 - 1, ((a + s) / t) * 2 - 1, 0), r.push((o + 0.5) / e, 1 - (a + 0.5) / t));
      i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }
  let a = new rs();
  return (a.setAttribute(`position`, new ds(n, 3)), a.setAttribute(`cell`, new ds(r, 2)), a.setIndex(i), a);
}
var wB = 0.62,
  TB = Tc(() => {
    let e = rl(`cell`, `vec2`),
      t = (t, n) => C2.picture.sample(e.add(q((t * wB) / xB.across, (n * wB) / xB.down))).level(0).a,
      n = z(z(z(t(-1, -1), t(1, -1)), z(t(-1, 1), t(1, 1))), t(0, 0)),
      r = wu(0, 0, 2, 1).toVar();
    return (
      Ec(n.greaterThan(0.003), () => {
        let e = sl.mul(bB(6, 4)(SB(), L(1)));
        r.assign(wu(nu.x, nu.y, e.z.div(e.w), 1));
      }),
      r
    );
  }),
  EB = 16,
  eV = Tc(([e]) => {
    let t = yB().toVar(),
      n = Cl(cl.mul(wu(t, 0)).z, -0.05),
      r = tu(Eu().r, al, il).div(n).toVar(),
      i = tu(e, al, il).div(n),
      a = vB.eye.add(t.mul(Cl(r, 400))),
      o = W(0.35, 1.6, a.y.sub(b4(q(a.x, a.z)))).mul(W(400, 300, r));
    return B(L(1), W(0, EB, r.sub(i)), o);
  }),
  tV = { across: bu(new bc(1.7, 0.68)), along: bu(new bc(-0.68, 1.7)), middle: bu(0.32) },
  nV = 0.7;
function rV(e, t) {
  let n = nV / Math.max(e, 0.05);
  (tV.across.value.set(t ? n : 1.7, t ? n : 0.68),
    tV.along.value.set(t ? -n : -0.68, t ? n : 1.7),
    (tV.middle.value = t ? 0 : 0.32));
}
var iV = (e) => {
    if (e) return C2.picture.sample(pu);
    let t = fu.reciprocal(),
      n = (e) => C2.picture.sample(pu.add(t.mul(e))),
      { across: r, along: i, middle: a } = tV;
    return n(q(0))
      .mul(a)
      .add(n(r).add(n(i)).add(n(r.negate())).add(n(i.negate())).mul(L(1).sub(a).div(4)));
  },
  aV = (e) =>
    Tc(([t]) => {
      let n = wu(1, 0.5, 0, 0).toVar();
      return (
        Ec(t.greaterThan(0.004), () => {
          let t = y0(),
            r = yB().toVar(),
            i = q(r.x, r.z),
            a = z(I(i, i), 4e-4),
            o = q(vB.foot.x, vB.foot.y).sub(q(vB.eye.x, vB.eye.z)),
            s = z(I(o, i).div(a), 0).toVar(),
            c = L(0).toVar(),
            l = L(0).toVar();
          el({ start: 0, end: 3, type: `int`, condition: `<` }, () => {
            let e = F(vB.eye.y.add(r.y.mul(s)), 0, 138),
              t = E0(e).sub(q(vB.eye.x, vB.eye.z)),
              n = I(t, i).div(a),
              o = t.sub(i.mul(n)),
              u = ev(e).add(pl(e.div(-7)).mul(10));
            c.assign(hu(z(L(1).sub(I(o, o).div(u.mul(u))), 0)));
            let d = hu(z(u.mul(u).sub(I(o, o)), 0).div(a)),
              f = z(H(n.sub(d).greaterThan(3), n.sub(d), n.add(d)), 1).toVar();
            (l.assign(tl(f.sub(s)).div(f)), s.assign(f));
          });
          let u = vB.eye.add(r.mul(s)),
            d = F(u.y, -24, 138),
            f = q(u.x, u.z).sub(E0(d)),
            p = nl(f.y, f.x).div(Math.PI * 2),
            m = vB.seconds,
            h = p.add(d.mul(0.013)).sub(m.mul(0.258)).toVar(),
            g = (e, n, r, i) => {
              let a = J(h.mul(e), d.div(n).sub(m.mul(r)), m.mul(0.05).add(e * 0.137)),
                o = vu(t, a, 0),
                s = vu(t, a.add(J(i, 0.045, 0)), 0);
              return q(o.r, o.r.sub(s.r));
            },
            _ = p.sub(m.mul(0.258)).toVar(),
            v = vu(t, J(_.mul(3), d.div(26).sub(m.mul(0.16)), L(0.62)), 0)
              .r.sub(0.5)
              .mul(3.4),
            y = (e, n, r, i) => {
              let a = J(
                  _.mul(e),
                  d
                    .add(v)
                    .div(n)
                    .add(_.mul(Math.round(62 / n)))
                    .sub(m.mul(r)),
                  m.mul(0.05).add(e * 0.137),
                ),
                o = vu(t, a, 0),
                s = vu(t, a.add(J(i, 0.06, 0)), 0);
              return q(o.r, o.r.sub(s.r));
            },
            b = q(vB.sun.x, vB.sun.z),
            x = f.x.mul(b.y).sub(f.y.mul(b.x)),
            S = H(x.greaterThan(0), L(0.03), L(-0.03)),
            C = g(e ? 9 : 5, e ? 9 : 15, 0.3, S);
          if (e) {
            let e = W(-0.1, 0.6, c)
                .mul(W(5, 16, s))
                .mul(W(420, 160, s))
                .mul(W(-1, 2.5, u.y.sub(vB.ground)))
                .mul(W(84.96, 38, d))
                .mul(W(0.3, 0.06, l)),
              t = F(L(1).add(C.x.sub(0.5).mul(0.7)).add(C.y.mul(1.6)), 0.4, 1.8);
            n.assign(wu(B(L(1), t, e), L(0.5), iP(u, C.x, c)));
            return;
          }
          let w = y(9, 5.2, 0.5, S),
            T = W(120, 45, s),
            E = y(16, 1.9, 1.1, S),
            D = W(62, 26, s).toVar(),
            O = g(9, 9, 0.35, S),
            k = W(0.4, 0.62, vu(t, J(h.mul(6), d.div(21).add(0.3), L(0.85)), 0).r)
              .mul(0.8)
              .add(0.2)
              .toVar(),
            A = B(
              B(C.x.mul(0.6).add(O.x.mul(0.4)), C.x.mul(0.4).add(O.x.mul(0.35)).add(w.x.mul(0.25)), T),
              C.x.mul(0.25).add(O.x.mul(0.35)).add(w.x.mul(0.25)).add(E.x.mul(0.15)),
              D,
            ).toVar(),
            j = C.y
              .mul(B(L(0.9), L(1.7), D))
              .add(w.y.mul(B(k.mul(0.8), k.mul(1.5), D)).mul(T))
              .add(O.y.mul(B(L(1.5), L(2.1), D)))
              .add(E.y.mul(0.9).mul(D).mul(k)),
            ee = W(0.48, 0.34, A).mul(D).mul(0.16),
            te = L(1)
              .add(A.sub(0.5).mul(B(L(0.6), L(0.7), D)))
              .add(j.mul(B(L(1), L(0.5), D)))
              .mul(ee.oneMinus()),
            ne = W(0.3, 0.7, vu(t, J(h.mul(2), d.div(70), L(0.4)), 0).r)
              .mul(0.75)
              .add(0.25),
            M = W(B(L(0.12), L(-0.1), D), 0.6, c)
              .mul(B(ne, L(1), D.mul(0.45)))
              .mul(W(5, 16, s))
              .mul(W(420, 160, s))
              .mul(W(-1, B(L(2.5), L(17), W(-0.12, -0.45, r.y)), u.y.sub(vB.ground)))
              .mul(W(84.96, 38, d))
              .mul(W(1.1, 0.35, R(_l(u))))
              .mul(W(0.3, 0.06, l))
              .mul(vB.crisp);
          n.assign(
            wu(
              B(L(1), F(te, 0.4, 1.8), M),
              B(B(L(0.5), A, M), A.sub(0.5).mul(1.8).add(0.5), D),
              iP(u, A, c),
            ),
          );
        }),
        n
      );
    });
function oV(e) {
  let t = new ps(),
    n = new Es({ side: es, depthWrite: !1, depthTest: e }),
    r = yB(),
    i = () => iV(e),
    a = i().toVar(),
    o = z(W(0, 0.14, r.y), W(0.04, 0, a.a));
  ((n.colorNode = e
    ? Tc(() => {
        let e = H(r.y.lessThan(0), L(0), o).toVar(),
          t = a.rgb.toVar();
        return (
          Ec(e.lessThan(1), () => {
            t.assign(B(C0(r), t, e));
          }),
          t
        );
      })()
    : H(r.y.lessThan(0), C0(r), B(C0(r), a.rgb, o))),
    (n.fog = !1));
  let s = new Ts(new _c(5e3, 24, 12), n);
  ((s.renderOrder = e ? 60 : -100), (s.frustumCulled = !1));
  let c = new Es({ side: es, transparent: !0, depthWrite: !1 }),
    l = i().toVar(),
    u = yB(),
    d = J(0.3, 0.59, 0.11),
    f = z(I(l.rgb, d), 1e-4),
    p = f.sub((e ? K(I(w0(SB()), d)) : I(C0(u), d)).mul(l.a.oneMinus())).div(f.mul(z(l.a, 0.04))),
    m = l.rgb.mul(F(p, 0.12, 1.4)),
    h = aV(e)(l.a).toVar();
  c.colorNode = B(m, l.rgb, W(0, 0.14, u.y))
    .mul(B(L(1), h.x, W(0.1, 0.6, l.a)))
    .add(
      B(eP.color, J(1), h.w)
        .mul(h.z.max(0))
        .add(eP.mineColor.mul(h.z.negate().max(0)))
        .mul(W(0.2, 0.8, l.a)),
    );
  let g = l.a.mul(l.a.oneMinus()).mul(4),
    _ = e ? void 0 : F(Tu(bB(8, 6)(u, l.a).z, al, il), 0, 1).toVar(),
    v = F(l.a.add(h.y.sub(0.5).mul(g).mul(0.5)), 0, 1);
  if (((c.opacityNode = _ ? v.mul(eV(_)) : v), e)) {
    let [e, t] = [c.colorNode, c.opacityNode],
      n = Tc(() => {
        let n = wu(0).toVar();
        return (
          Ec(l.a.greaterThan(0.004), () => {
            n.assign(wu(e, t));
          }),
          n
        );
      })().toVar();
    [c.colorNode, c.opacityNode] = [n.rgb, n.a];
  }
  (_ ? (c.depthNode = _) : Object.assign(c, { vertexNode: TB(), side: us }), (c.fog = !1));
  let y = new Ts(e ? CB() : new _c(60, 16, 8), c);
  ((y.renderOrder = 20), (y.frustumCulled = !1));
  let b = e ? void 0 : aP();
  (([s.name, y.name] = [`storm sky`, `storm front`]),
    b && (b.name = `storm scan`),
    ([n.name, c.name] = [`storm sky`, `storm front`]),
    t.add(s, y, ...(b ? [b] : [])));
  let x = 0,
    S = 0;
  return {
    object: t,
    update(e) {
      let { storm: t } = P;
      vB.seconds.value = P.clock % 4e3;
      let n = t.x - x,
        r = t.z - S,
        i = Math.abs(n) + Math.abs(r) > 12;
      (vB.moved.value.set(i ? 0 : n, i ? 0 : r),
        (vB.turned.value = i ? 0 : P.delta * 1.62),
        (x = t.x),
        (S = t.z),
        vB.foot.value.set(t.x, t.z, 1),
        vB.lean.value.set(t.leanX, t.leanZ));
      let a = P.mine?.position ?? e.position;
      ((vB.ground.value = ga(a.x, a.z)),
        s.position.copy(e.position),
        y.position.copy(e.position),
        b && (b.position.copy(e.position), (b.visible = hx() || eP.strength.value > 0.002)));
    },
  };
}
var sV = 0,
  cV = 34;
function lV(e) {
  let { storm: t, mine: n } = P;
  if (!(P.stormClock <= 0 || !n || n.distance > 170)) {
    for (sV = Math.min(6, sV + P.delta * cV); sV >= 1; sV--) {
      let n = Math.random() * Math.PI * 2,
        r = Math.cos(n),
        i = Math.sin(n),
        a = 15 + Math.random() * 4.5,
        o = t.x + r * a,
        s = t.z + i * a,
        c = ga(o, s) + 0.2,
        l = Math.random() < 0.45,
        u = 9 + Math.random() * 9,
        d = l ? 3 : 4 + Math.random() * 6,
        f = t.vx * 0.6 - i * u + r * d,
        p = t.vz * 0.6 + r * u + i * d,
        m = 0.22 + Math.random() ** 2 * 0.75,
        h = 0.6 + Math.random() * 0.8,
        g = Math.random() < 0.4;
      (e.tear(
        o,
        c,
        s,
        f,
        7 + Math.random() * 8,
        p,
        m,
        m * (0.45 + Math.random() * 0.4),
        m * (0.8 + Math.random() * 0.7),
        (g ? 0.06 : 0.085) * h,
        (g ? 0.065 : 0.056) * h,
        (g ? 0.022 : 0.034) * h,
        l,
      ),
        Math.random() < 0.55 &&
          fx(
            o + r * 3,
            c + 0.3,
            s + i * 3,
            f * 0.6 + r * 3,
            1 + Math.random() * 2.5,
            p * 0.6 + i * 3,
            1.1,
            1.9,
            0.42,
            0,
            0.42,
          ));
    }
    e.flush();
  }
}
function uV(e) {
  let t = new ps(),
    n = db(e),
    r = eO(e),
    i = TN(e),
    a = e ? void 0 : oN(),
    o = _j(e),
    s = nN(o, e),
    c = oV(e),
    l = new ls(`#ffcb90`, 4.6);
  ((l.castShadow = !e), l.shadow.mapSize.set(2048, 2048));
  let { camera: u } = l.shadow,
    d = a4(140, 62);
  ((u.left = u.bottom = -d),
    (u.right = u.top = d),
    (u.near = 1),
    (u.far = 420),
    (l.shadow.bias = -6e-4),
    (l.shadow.normalBias = 0.05),
    (l.shadow.radius = 4),
    (l.shadow.filterNode = a4(rC, eC)),
    (l.target = new ac()));
  let f = new hs(`#8a9ed0`, `#3b3836`, 2.9);
  (t.add(s.object, ...o.objects, cx.mesh, lx.mesh),
    (ta.parts = {
      storm: [c.object],
      land: [n.object],
      grass: i.objects,
      props: [s.object],
      cars: [r.object],
      bits: [...o.objects, cx.mesh, lx.mesh, ...(a ? [a.object] : [])],
    }),
    t.add(n.object, ...i.objects, ...(a ? [a.object] : []), r.object, c.object, l, l.target, f, xj));
  let p = [cx.mesh, lx.mesh, xj, yS, p7, _9, oS.mesh].map((e) => [e, e.parent]),
    m = _8([l, f, xj]);
  return (
    ED.then(() => m(r.object, e)),
    {
      enter: () => {
        for (let [e, t] of p) t?.add(e);
        m(t, e);
      },
      debris: o,
      sky: f,
      root: t,
      land: n,
      grass: i,
      clods: a,
      props: s,
      cars: r,
      storm: c,
      sun: l,
    }
  );
}
function dV() {
  let t = oe(),
    { gl: n, camera: r, size: i } = ya(),
    a = _B(),
    { isBare: o } = a,
    s = Ca(() => new Map(), []),
    c = Ca(() => {
      let e = s.get(o) ?? uV(o);
      return (s.set(o, e), e.enter(), e);
    }, [s, o]);
  (S2(() => ({ land: Promise.allSettled([aA, v0, f4]), trucks: ED })),
    xa(() => {
      (av(a.storm),
        (ti.isBare = a.isBare),
        C2.setBare(a.isBare),
        (function (e) {
          e !== tT && ((tT = e), (nT.value = e ? Cw / 4 : Cw), iT.setResolutionScale(e ? 0.25 : 1));
        })(a.isBare),
        (function (e) {
          [mv.value, hv.value] = e === 1 / 0 ? [1080, 1.9] : [e * 0.68, 2.4];
        })(a.view),
        (function (e) {
          ux = e;
        })(a.isBare ? 0.4 : 1),
        (function (e) {
          r5 = e;
        })(a.thick),
        c.grass.setShare(a.plants),
        c.cars.setLevel(a.cars),
        c.props.setLevel(a.whole, a.bits, a.view),
        c.debris.setShare(a.bits),
        c.land.setFine(a.hasFineGround),
        c.clods?.setShare(a.clods));
      let { shadow: e } = c.sun;
      e.mapSize.x !== a.sunMap && (e.mapSize.set(a.sunMap, a.sunMap), e.map?.setSize(a.sunMap, a.sunMap));
    }, [a, c]));
  let l = wa(void 0);
  return (
    xa(
      () => (
        (l.current = (function () {
          let t = g();
          return t ? new xz(t.buses[e.Effects].input) : void 0;
        })()),
        () => {
          (l.current?.dispose(), (l.current = void 0));
          for (let { land: e, cars: t } of s.values()) [e, t].forEach((e) => e.dispose());
          s.clear();
        }
      ),
      [s],
    ),
    xa(
      () => _y(wr, () => ({ speed: ie.getState().mouseSensitivity, isInverted: ie.getState().invertLook })),
      [],
    ),
    va((e, o) => {
      let s = r;
      ((b2.camera = s),
        ra(t, o),
        ta.place?.(t, n),
        ee.getState().shadersCompiled && mx > 0 && mx--,
        l2(s, P.delta),
        a3(P.seed, Math.max(0, P.stormClock)),
        c.cars.update(),
        c.props.update(),
        lV(c.debris),
        tk(),
        l.current?.step(),
        c.storm.update(s),
        c.land.update(s),
        c.grass.update(s),
        c.clods?.update(s),
        _6(),
        r4(),
        uP(),
        wj(c.sky, 3.5));
      let { sun: u } = c,
        d = P.mine?.position ?? s.position;
      (u.target.position.copy(d), u.position.copy(d).addScaledVector(Y.sun.value, 200));
      let f = Math.min(n.getPixelRatio(), a.skyRatio);
      (C2.setSize(i.width * f * a.sky, i.height * f * a.sky),
        rV((f / n.getPixelRatio()) * a.sky, a.isCoarse),
        !window.costDev?.skips.sky && !ta.isSkyOff && C2.draw(n, s));
    }),
    eo(`primitive`, { object: c.root })
  );
}
var fV = {
    base: td,
    environment: { intensity: 0 },
    sun: 0,
    fill: 0,
    exposure: 1.1,
    sunShadows: !1,
    fog: !1,
    bloom: { intensity: 0.55, threshold: 1.1 },
    ambientOcclusion: !1,
    vignette: { offset: 0.32, darkness: 0.28 },
    grading: { hue: 0, saturation: 0.08, brightness: 0, contrast: 0.05 },
    characterLight: !1,
  },
  pV = globalThis.matchMedia?.(`(pointer: coarse)`).matches
    ? { farShadowMapSize: 0, cachedShadowMapSize: 0 }
    : {};
var CV = window.matchMedia?.(`(pointer: coarse)`).matches ?? !1,
  wV = (e) => (CV ? e : 4),
  TV = CV ? hn() : 0;
CV && !i4 && Si();
var EV = eo(r, {
  game: tm,
  // The engine uses local play with computer drivers when room is false.
  room: false,
  defaultVolumes: i4 ? void 0 : { voiceVolume: 150 },
  quality: {
    levels: {
      [l.Minimum]: { pixelRatio: wV(pB(fB)), multisampling: 0 },
      [l.Low]: { pixelRatio: wV(pa(l.Low, TV)) },
      [l.Medium]: { pixelRatio: wV(pa(l.Medium, TV)) },
      [l.High]: { pixelRatio: wV(2), ...(i4 ? { multisampling: 4 } : {}) },
    },
    start: ({ deviceClass: e }) => {
      if (i4) return l.High;
      let t = e === n.GraphicsCard || e === n.GraphicsCardLargeScreen;
      return (
        da[la() ?? -1] ?? (e === n.Touch ? l.Minimum : t || e === n.Computer ? da[Ti(ui(), t)] : void 0)
      );
    },
    startPixelRatio: { [n.Computer]: 1 / 0, [n.Touch]: 1 / 0 },
    startFrameRateCap: () => (CV ? null : void 0),
    dynamicResolution: { enabled: !1, minimumScale: 0.9 },
  },
  loadingTimes: CV ? { assetsSeconds: 3, shadersSeconds: 4 } : void 0,
  children: eo(u, {
    name: `play`,
    component: function () {
      return to(Ea, {
        children: [eo(c, { look: fV, sky: !1, ...pV }), to(m, { children: [eo(dV, {}), eo(g_, {})] })],
      });
    },
  }),
});
h(document.getElementById(`root`)).render(EV);

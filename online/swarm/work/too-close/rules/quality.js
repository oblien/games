// quality
// Original code. The number above each piece is its line in the captured simulation.js.
import { QualityLevel } from './engine.js';

// 1775
var ih = {
    storm: [110, 36],
    sky: 0.75,
    skyRatio: 4,
    isCoarse: !1,
    sunMap: 8192,
    plants: 1,
    whole: 2.6,
    bits: 1,
    hasFineGround: !0,
    clods: 1,
    thick: 1,
    cars: `film`,
    isBare: !1,
    view: 1 / 0,
  };
// 1791
var ah = {
    storm: [60, 20],
    sky: 0.5,
    skyRatio: 1.5,
    isCoarse: !1,
    sunMap: 2048,
    plants: 1,
    whole: 1,
    bits: 1,
    hasFineGround: !0,
    clods: 1,
    thick: 1,
    cars: `whole`,
    isBare: !1,
    view: 1 / 0,
  };
// 1807
var oh = {
    [QualityLevel.Minimum]: {
      storm: [15, 6],
      sky: 0.3,
      skyRatio: 1.25,
      isCoarse: !0,
      sunMap: 1024,
      plants: 1,
      whole: 0.2,
      bits: 0.2,
      hasFineGround: !1,
      clods: 0,
      thick: 1.8,
      cars: `bare`,
      isBare: !0,
      view: 620,
    },
    [QualityLevel.Low]: {
      storm: [32, 11],
      sky: 0.32,
      skyRatio: 1.25,
      isCoarse: !0,
      sunMap: 1024,
      plants: 0.55,
      whole: 0.6,
      bits: 0.6,
      hasFineGround: !0,
      clods: 0.3,
      thick: 1,
      cars: `plain`,
      isBare: !1,
      view: 1 / 0,
    },
    [QualityLevel.Medium]: {
      storm: [40, 15],
      sky: 0.36,
      skyRatio: 1.25,
      isCoarse: !1,
      sunMap: 1536,
      plants: 0.8,
      whole: 0.8,
      bits: 0.8,
      hasFineGround: !0,
      clods: 1,
      thick: 1,
      cars: `whole`,
      isBare: !1,
      view: 1 / 0,
    },
  };
// 1857
var sh = (e) => ({
    ...e,
    storm: [12, 5],
    sky: e.sky * 0.85,
    view: 440,
    plants: 0.55,
    whole: 0.14,
    bits: 0.12,
    thick: 3,
  });
// 1867
var ch = (e) => oh[e] ?? ah;
// 1868
var lh = { isBare: !1 };
// 1869
var uh = [QualityLevel.Minimum, QualityLevel.Low, QualityLevel.Medium, QualityLevel.High];
// 1870
var dh = (e, t) => (t && e <= 3 ? 2 : 1);
// 1871
var eg = () => (screen.width * screen.height * window.devicePixelRatio ** 2) / 1e6;
// 1872
var tg = ({ held: e, active: t, isTouch: n }) =>
    e ??
    Math.max(
      0,
      Math.min(
        n ? 0 : 2,
        uh.findIndex((e) => e === t),
      ),
    );
// 1881
var ng = { [QualityLevel.Minimum]: 900, [QualityLevel.Low]: 680, [QualityLevel.Medium]: 780 };
// 1882
var rg = [ng[QualityLevel.Minimum], 756, 600, 540];
// 1883
var ig = (e, t) => Math.round((e / Math.max(1, t)) * 100) / 100;
// 1884
var ag = (e, t) => ig(ng[e], t);
// 1885
var og = () => Math.min(screen.width, screen.height) || Math.min(window.innerWidth, window.innerHeight);
// 1886
var sg = (e) => Math.max(0, rg.filter((t) => t >= e - 1).length - 1);
// 1887
var cg = `too-close.sharp`;
// 1888
function lg() {
  try {
    let e = Number(localStorage.getItem(cg) ?? 0);
    return e in rg ? Math.max(0, e - 1) : 0;
  } catch {
    return 0;
  }
}
// 1896
function ug(e) {
  try {
    localStorage.setItem(cg, String(e));
  } catch {}
}
// 1901
var dg = `too-close.leaner`;
// 1902
function e_() {
  try {
    return localStorage.getItem(dg) === `1`;
  } catch {
    return !1;
  }
}
// 1909
function t_() {
  try {
    localStorage.setItem(dg, `1`);
  } catch {}
}
// 1914
var n_ = `too-close.held`;
// 1915
function r_() {
  try {
    let e = localStorage.getItem(n_);
    return e !== null && Number(e) in uh ? Number(e) : void 0;
  } catch {}
}
// 1921
function i_(e) {
  try {
    localStorage.setItem(n_, String(e));
  } catch {}
}
// 1926
var a_ = new Map();
// 1927
var o_ = 0.04;
// 1928
var s_ = { x: 0, z: 0, yaw: 0 };
// 1929
var c_ = { x: 0, z: 0, yaw: 0 };
// 1930
var l_ = 0.22;
// 1931
var u_ = 0;
export function set_u_(value) {
  return (u_ = value);
}

export { a_, ag, c_, ch, dh, e_, eg, i_, ig, ih, l_, lg, lh, o_, og, r_, rg, s_, sg, sh, t_, tg, u_, ug, uh };

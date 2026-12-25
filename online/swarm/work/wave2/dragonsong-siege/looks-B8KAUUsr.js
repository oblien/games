import {
  e as f,
  i,
  f as h
} from './changbaiLook-BCefswYW.js';
const x = {
    lamdu: {
      x: 0,
      z: -6,
      facing: 0
    },
    truongbach: {
      x: 2.9,
      z: 2.9,
      facing: Math.PI / 4
    },
    daimac: {
      x: 5.5,
      z: 17.5,
      facing: 0
    },
    huyenco: {
      x: 7.5,
      z: 10.5,
      facing: Math.PI / 4
    },
    daohoa: {
      x: -7.5,
      z: 18,
      facing: 2.3
    },
    hoason: i,
  },
  d = (a) => x[a] || x.lamdu,
  g = 1.36,
  e = [4096, 8192],
  l = {
    lamdu: {
      sky: 5466255,
      fog: [43, 118],
      sun: [10598903, 1.49],
      hemi: [9018327, 10845826, 1.08],
      charFill: 0.32,
    },
    truongbach: {
      sky: 11652840,
      fog: [39, 110],
      sun: [16770516, 1.78],
      hemi: [9879279, 7895211, 1.14],
      charFill: 0.2,
      exp: 0.9,
    },
    daimac: {
      sky: 16104825,
      fog: [36, 98],
      sun: [16764303, 2.26],
      hemi: [14337717, 15312498, 0.95],
      charFill: 0.22,
    },
    huyenco: {
      sky: 3284246,
      fog: [39, 107],
      sun: [16768429, 1.92],
      hemi: [15120786, 7685173, 1.07],
      charFill: 0.26,
    },
    daohoa: {
      sky: 16762550,
      fog: e,
      sun: [16770503, 1.91],
      hemi: [16504796, 12092292, 1],
      charFill: 0.2
    },
    hoason: f(),
    ...h,
  },
  b = 1.03;

function u(a, s) {
  const c = s.facing - a.facing,
    o = Math.cos(c),
    n = Math.sin(c);
  return {
    rot: c,
    x: s.x - (a.x * o + a.z * n),
    z: s.z - (-a.x * n + a.z * o)
  };
}
export {
  g as D, b as E, l as M, e as N, d as l, u as s
};
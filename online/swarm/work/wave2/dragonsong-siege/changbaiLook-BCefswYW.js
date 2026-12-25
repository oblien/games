const f = {
    classic: {
      art: !1,
      sky: 12569560,
      fog: [55, 190],
      sun: [16769720, 2.2],
      hemi: [12571903, 7035464, 1],
      lamps: 0,
      sea: 15331060,
      puff: 10135220,
      sunAt: null,
      shaft: 0.1,
    },
    dusk: {
      art: !0,
      sky: 15186336,
      fog: [58, 186],
      sun: [16757870, 2.1],
      hemi: [10990574, 9069136, 0.9],
      charFill: 0.22,
      lamps: 0.95,
      sea: 16043956,
      puff: 12029060,
      sunAt: [-36, 24, 22],
      shaft: 0.16,
    },
    night: {
      art: !0,
      sky: 3425903,
      fog: [50, 164],
      sun: [10927606, 1.5],
      hemi: [8690130, 9398892, 1.04],
      charFill: 0.34,
      lamps: 0.95,
      sea: 7308982,
      puff: 4017268,
      sunAt: [-36, 24, 22],
      shaft: 0.22,
    },
  },
  x = 'dusk',
  h = {
    dusk: {
      art: !0,
      sky: 7897486,
      fog: [40, 112],
      sun: [16766121, 1.89],
      hemi: [9811660, 9462355, 0.86],
      charFill: 0.32,
      lamps: 0.78,
      sea: 11252669,
      puff: 4674923,
      sunAt: [-36, 28, 16],
      shaft: 0.064,
      exp: 1.05,
    },
    night: {
      art: !0,
      sky: 2637395,
      fog: [39, 102],
      sun: [11851007, 1.67],
      hemi: [8694216, 8870996, 0.84],
      charFill: 0.37,
      lamps: 0.78,
      sea: 6786214,
      puff: 2110540,
      sunAt: [-36, 28, 16],
      shaft: 0.098,
      exp: 1.05,
    },
  };
var e;
const c = new URLSearchParams((e = globalThis.location) == null ? void 0 : e.search),
  a = c.get('mod') === 'poe2' && c.get('hslook') !== 'classic',
  i = a ? h : f,
  m = a ? {
    x: 0,
    z: -80,
    facing: 0
  } : {
    x: 0,
    z: 9.5,
    facing: 0
  },
  g = (s) => (s > 0 && s % 2 === 0 ? 'night' : 'dusk'),
  p = (s) => s !== 'classic',
  l = (s) => (s === 'dusk' || s === 'night' || s === 'classic' ? s : 'auto');

function u() {
  let s = null;
  try {
    typeof location < 'u' && (s = new URLSearchParams(location.search).get('hslook'));
  } catch {}
  return l(s) === 'auto' ? x : s;
}
const r = () => i[u()];
var t;
const o = new URLSearchParams((t = globalThis.location) == null ? void 0 : t.search).get('mod'),
  k = (s) => s === 'truongbach' && o === 'poe2',
  d = {
    sky: 4942198,
    fog: [39, 106],
    sun: [12640244, 1.76],
    sunAt: [-38, 29, -8],
    hemi: [10337230, 8938325, 0.82],
    charFill: 0.36,
    exp: 1.05,
    zoom: 1.232,
  },
  n = {
    ...(a ? {
      hoason: r()
    } : {}),
    truongbach: d,
    lamdu: {
      sky: 4742771,
      fog: [40, 101],
      sun: [12310524, 1.79],
      sunAt: [-26, 32, 12],
      hemi: [10206680, 9725014, 0.85],
      charFill: 0.35,
      exp: 1.06,
      zoom: 1.21,
    },
    daimac: {
      sky: 11830893,
      fog: [37, 101],
      sun: [16764052, 2.12],
      hemi: [10070729, 13010283, 0.84],
      charFill: 0.31,
      exp: 1.04,
      zoom: 1.21,
    },
    huyenco: {
      sky: 1649718,
      fog: [38, 101],
      sun: [12967146, 1.9],
      hemi: [10271175, 11821884, 0.89],
      charFill: 0.32,
      exp: 1.07,
      zoom: 1.21,
    },
    daohoa: {
      sky: 7833484,
      fog: [46, 104],
      sun: [16768449, 1.72],
      hemi: [10470357, 9593956, 0.91],
      charFill: 0.3,
      exp: 1.04,
      zoom: 1.21,
    },
  },
  y = (s) => o === 'poe2' && Object.hasOwn(n, s),
  F = o === 'poe2' ? n : {};
export {
  k as a, l as b, y as c, g as d, r as e, F as f, a as g, p as h, m as i, i as s
};
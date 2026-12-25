const e = ['kim', 'moc', 'thuy', 'hoa', 'tho'],
  h = {
    kim: {
      id: 'kim',
      glyph: '金',
      color: '#ece6c8',
      rgb: [2.4, 2.3, 1.9],
      beats: 'moc',
      nameKey: 'el.kim'
    },
    moc: {
      id: 'moc',
      glyph: '木',
      color: '#5cc86e',
      rgb: [0.7, 2.4, 0.9],
      beats: 'tho',
      nameKey: 'el.moc'
    },
    thuy: {
      id: 'thuy',
      glyph: '水',
      color: '#4eaaf2',
      rgb: [0.6, 1.5, 2.8],
      beats: 'hoa',
      nameKey: 'el.thuy',
    },
    hoa: {
      id: 'hoa',
      glyph: '火',
      color: '#f2643c',
      rgb: [2.8, 0.9, 0.35],
      beats: 'kim',
      nameKey: 'el.hoa'
    },
    tho: {
      id: 'tho',
      glyph: '土',
      color: '#cfa65c',
      rgb: [2.2, 1.6, 0.7],
      beats: 'thuy',
      nameKey: 'el.tho'
    },
  };
for (const o of e) h[o].losesTo = e.find((a) => h[a].beats === o);
const c = 1.3,
  i = 0.75,
  m = 1.25,
  s = 0.8;

function g(o, a) {
  var t, n;
  return !o || !a ?
    0 :
    ((t = h[o]) == null ? void 0 : t.beats) === a ?
    1 :
    ((n = h[a]) == null ? void 0 : n.beats) === o ?
    -1 :
    0;
}
const r = {
  caibang: 'hoa',
  caibangBong: 'hoa',
  thieulam: 'kim',
  thieulamQuyen: 'kim',
  vodang: 'tho',
  vodangKhi: 'tho',
  ngami: 'thuy',
  ngamiKiem: 'thuy',
  ngudoc: 'moc',
  ngudocDao: 'moc',
  thienvuong: 'thuy',
  thienvuongThuong: 'thuy',
  hoason: 'kim',
  hoasonKhi: 'kim',
  thanhthanh: 'moc',
  thanhthanhXoa: 'moc',
};
export {
  h as E, m as H, r as S, i as W, e as a, c as b, s as c, g as r
};
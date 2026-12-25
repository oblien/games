b='/home/games/online/games/rooftails/src/worlds/village/'
def edit(p, reps):
    s=open(b+p).read()
    for a,c in reps:
        if s.count(a)<1: print('MISSING',p,a[:90]); continue
        s=s.replace(a,c,1)
    open(b+p,'w').write(s)
edit('props/tiny.js',[
 ("0.034 * w ** 2.4;","0.02 * w ** 2.4;"),
 ("(row ? 0.119 : 0.126) * Math.sin(t)","(row ? 0.119 : 0.124) * Math.sin(t)"),
 ("low * w * w * 0.012, y","low * w * w * 0.006, y"),
 ("m.sheet(4, 2, P, (u, w) => (u === 0.5 ? mix(c.rib, col, w * 0.55) : shade(col, w * 0.24 - 0.06)), { both: true });","m.sheet(4, 2, P, (u, w) => (u === 0.5 ? mix(c.rib, col, w * 0.55) : shade(col, w * 0.24 - 0.06)), { both: !row && k % 2 === 0 });"),
])
i='''/** Wheelbarrow, loaded. The wheel is in front, two handles behind */
export function trolley(m, v) {
'''
s=open(b+'props/medium.js').read()
a=s.index("/** Wheelbarrow, loaded."); z=s.index("/** Sheep. Front to -z.")
s=s[:a]+'''/** Wheelbarrow, loaded: pumpkins, hay or logs. The wheel is in front, two handles behind. One handle is mended with rope */
export function trolley(m, v) {
  const c = [{ w: C.honey, f: C.oak }, { w: '#a33a2c', f: '#6a3f28' }, { w: '#3f7f86', f: '#b98a52' }][v];
  m.at(0, 0.2, -0.29, 90, () => wheel(m, 0, 0, 0, 0.2, { color: c.f, spokes: m.detail ? 4 : 6, depth: 0.055, n: 12, thick: 0.2 }));
  for (const s of [-1, 1]) {
    m.use('beam').rod([s * 0.07, 0.2, -0.33], [s * 0.155, 0.33, -0.02], 0.022, c.f, { sides: 6 }).rod([s * 0.155, 0.33, -0.02], [s * 0.262, 0.46, 0.49], 0.023, c.f, { r1: 0.018, sides: 6, end: C.cut });
    m.use('post').rod([s * 0.2, 0.36, 0.17], [s * 0.225, 0, 0.23], 0.021, c.f, { sides: 6 });
  }
  m.use('metal').rod([-0.1, 0.2, -0.29], [0.1, 0.2, -0.29], 0.016, C.iron, { sides: 6 });
  loft(m.use('plank'), [[0.28, 0.165, 0.17, 0, 0.055, shade(c.w, -0.25)], [0.4, 0.232, 0.232, 0, 0.03, shade(c.w, -0.05)], [0.402, 0.235, 0.235, 0, 0.03, shade(c.w, 0.05)], [0.515, 0.292, 0.29, 0, 0.005, shade(c.w, 0.08)], [0.52, 0.264, 0.262, 0, 0.005, shade(c.w, 0.25)], [0.44, 0.23, 0.23, 0, 0.02, shade(c.w, -0.4)]], c.w, { sides: 12, pow: 9, turn: 0.5, flat: true, top: shade(C.dark, -0.1) });
  if (v === 0) {
    const list = m.detail ? [[0, 0.5, 0, 0.16]] : [[-0.125, 0.5, -0.09, 0.118], [0.12, 0.49, -0.06, 0.106], [-0.02, 0.51, 0.13, 0.126]];
    for (const [x, y, z, r] of list) {
      m.use('clay').lathe(x, y - r * 0.8, z, [[0, r * 0.4, '#b8531c'], [r * 0.3, r * 0.92], [r * 0.8, r], [r * 1.25, r * 0.82], [r * 1.5, r * 0.34, '#f0a04a'], [r * 1.42, 0, '#c96a26']], '#e07b2c', { sides: 10, vary: 0.1, open: true });
      m.fine(() => m.use('leaf').rod([x, y + r * 0.6, z], [x + r * 0.16, y + r * 1.04, z - r * 0.1], r * 0.14, '#6f8f3c', { sides: 5 }));
    }
  } else if (v === 1) {
    m.use('straw').ball(0, 0.49, 0.01, 0.25, 0.155, 0.245, C.straw, { sides: 9, rings: 6, jitter: 0.12, top: shade(C.straw, 0.2), bottom: C.straw2 });
    m.fine(() => { for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.13 + (k % 4) * 0.032, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.6 - r * 0.36; wisp(m, [x, y, z], [x * 1.4, y + 0.06, z * 1.4], 0.008, k % 2 ? C.straw : '#f4d584'); } });
  } else {
    const at = m.detail ? [[0, 0.5, 0.13]] : [[-0.13, 0.475, 0.072], [0.015, 0.48, 0.07], [0.15, 0.475, 0.066], [-0.055, 0.592, 0.066], [0.085, 0.59, 0.062]];
    for (const [x, y, r] of at) m.use('beam').rod([x, y, -0.235 + (y > 0.55 ? 0.03 : 0)], [x + 0.01, y, 0.26], r, m.vary(C.bark, 0.14), { sides: 7, end: C.cut });
  }
  m.fine(() => {
    m.use('straw').rod([0.236, 0.428, 0.365], [0.248, 0.443, 0.425], 0.027, '#dcc08a', { sides: 6 });
    m.use('metal'); for (const s of [-1, 1]) m.box(s * 0.12, 0.3, -0.152, 0.03, 0.17, 0.012, C.iron, { pitch: -17, bevel: 0 });
  });
}

'''+s[z:]
open(b+'props/medium.js','w').write(s)
edit('props/medium.js',[
 ("fleece(m, 0, 0.4, 0.075, 0.3, 0.235, 0.33, 15, 0.128, c.f);","fleece(m, 0, 0.4, 0.06, 0.3, 0.235, 0.3, 12, 0.136, c.f);"),
 ("m.use('fur').ball(0, 0.46, 0.405, 0.05, 0.07, 0.035,","m.use('fur').ball(0, 0.46, 0.375, 0.05, 0.07, 0.03,"),
 ("[1, -0.12], [-1, 0.27], [1, 0.27]]","[1, -0.12], [-1, 0.25], [1, 0.25]]"),
 ("m.at(0, 0.475, -0.26, { pitch: -100 }","m.at(0, 0.475, -0.24, { pitch: -100 }"),
 ("[s * 0.062, 0.52, -0.28], [s * 0.18, 0.515 + up, -0.275]","[s * 0.062, 0.52, -0.26], [s * 0.18, 0.515 + up, -0.255]"),
 ("ball(s * 0.058, 0.505, -0.348,","ball(s * 0.058, 0.505, -0.328,"),("ball(s * 0.061, 0.504, -0.361,","ball(s * 0.061, 0.504, -0.341,"),
 ("[-0.27, -0.265, -0.305, -0.25][k]","[-0.25, -0.245, -0.285, -0.23][k]"),
 ("at(0, 0.41, -0.235, { pitch: -28 }","at(0, 0.41, -0.215, { pitch: -28 }"),
 ("lathe(0, 0.29, -0.325,","lathe(0, 0.29, -0.305,"),("ball(0, 0.442, -0.428,","ball(0, 0.442, -0.408,"),("[0.02, 0.43, -0.42], [0.09, 0.455, -0.45]","[0.02, 0.43, -0.4], [0.09, 0.455, -0.41]"),
 ("[[0.17, -1], [0.17, 1], [0.56, 1], [0.56, -1]].map(([y, s]) => { const b = a + s * 0.2, r = y > 0.3 ? 0.2875 : 0.2895; return [Math.sin(b) * r, y, Math.cos(b) * r]; }), C.pale);","[[0.215, -1], [0.215, 1], [0.365, 1], [0.365, -1]].map(([y, s]) => { const b = a + s * 0.225, r = y > 0.3 ? 0.294 : 0.2825; return [Math.sin(b) * r, y, Math.cos(b) * r]; }), C.pale).quad(...[[0.365, -1], [0.365, 1], [0.52, 1], [0.52, -1]].map(([y, s]) => { const b = a + s * 0.225, r = y < 0.4 ? 0.294 : 0.2825; return [Math.sin(b) * r, y, Math.cos(b) * r]; }), C.pale);"),
 ("    m.use('leaf'); for (let k = 0; k < 4; k++) leaf(m, [Math.sin(k * 1.7) * 0.05, 0.34 + k * 0.09, Math.cos(k * 1.7) * 0.05], [Math.sin(k * 1.7 + 0.6) * 0.1, 0.38 + k * 0.09, Math.cos(k * 1.7 + 0.6) * 0.1], 0.024, k % 2 ? C.leaf : C.leaf2, 0.012); // ivy climbs up\n","    m.use('leaf'); for (let k = 0; k < 5; k++) { const a = k * 1.3 + 2.4, s = Math.sin(a), q = Math.cos(a); wisp(m, [s * 0.12, 0.1, q * 0.12], [s * 0.165, 0.2 + (k % 2) * 0.05, q * 0.165], 0.012, k % 2 ? C.leaf : C.leaf2); }\n"),
 ("[[-0.15, -0.075], [0.11, -0.075], [0.112, -0.1], [0.205, 0], [0.112, 0.1], [0.11, 0.075], [-0.15, 0.075], [-0.125, 0]]","[[-0.18, -0.08], [0.14, -0.08], [0.14, -0.108], [0.248, 0], [0.14, 0.108], [0.14, 0.08], [-0.18, 0.08]]"),
 ("[[-0.15, -0.075], [0.112, -0.075], [0.112, 0.075], [-0.15, 0.075]]","[[-0.18, -0.08], [0.14, -0.08], [0.14, 0.08], [-0.18, 0.08]]"),
 ("[[0.112, -0.1], [0.205, 0], [0.112, 0.1]]","[[0.14, -0.108], [0.248, 0], [0.14, 0.108]]"),
])

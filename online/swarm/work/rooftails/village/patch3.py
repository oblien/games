p='/home/games/online/games/rooftails/src/worlds/village/props/tiny.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSING',a[:80]); return
    s=s.replace(a,b,n)
# jug: fewer sides
rep("[0.226, 0.058, shade(c.glaze, -0.2)], [0.19, 0.042, C.dark]], c.clay, { sides: 12, open: true, top: C.dark });","[0.226, 0.058, shade(c.glaze, -0.2)]], c.clay, { sides: 11, open: true });")
rep("[0.05, 0.103], [0.098, 0.109],","[0.05, 0.104], [0.098, 0.11],")
rep("[[0.05, 0.212, 0], [0.095, 0.214, 0], [0.128, 0.19, 0], [0.131, 0.142, 0], [0.104, 0.092, 0], [0.078, 0.08, 0]], 0.0135, c.glaze, { sides: 5 }","[[0.045, 0.21, 0], [0.105, 0.21, 0], [0.138, 0.17, 0], [0.124, 0.112, 0], [0.08, 0.084, 0]], 0.0145, c.glaze, { sides: 5 }")
rep("[[0, 0.044], [0.014, 0.05], [0.026, 0.044], [0.03, 0.015], [0.046, 0.018], [0.05, 0.008]], C.honey, { sides: 8 }","[[0, 0.052], [0.016, 0.05], [0.024, 0.016], [0.046, 0.018]], C.honey, { sides: 7 }")
rep("for (let k = 0; k < 5; k++) { const a = -2.9 + k * 0.62, l = [0.018, 0.03, 0.014, 0.036, 0.02][k];","for (let k = 0; k < 4; k++) { const a = -2.75 + k * 0.7, l = [0.02, 0.034, 0.016, 0.028][k];")
rep("m.ball(-0.015 + Math.sin(a) * 0.102, 0.146, Math.cos(a) * 0.102, 0.013, 0.013, 0.006, c.dots, { sides: 5, rings: 2 });","m.ball(-0.015 + Math.sin(a) * 0.1, 0.146, Math.cos(a) * 0.1, 0.013, 0.013, 0.008, c.dots, { sides: 4, rings: 2 });")
# goat: legs grow out of the chest
rep("horn(m, [[s * 0.036, 0.142, -0.05], [s * 0.043, 0.09, -0.07], [s * 0.04, 0.032, -0.08]], 0.022, 0.017, c.w, shade(c.w, -0.3), 5);","horn(m, [[s * 0.034, 0.15, -0.032], [s * 0.042, 0.032, -0.068]], 0.027, 0.018, c.w, shade(c.w, -0.3), 5);")
rep(", { sides: 8, pow: 2.6, flat: true, turn: 0.5 });\n  for (const s of [-1, 1]) {",", { sides: 8, pow: 2.6, flat: true, turn: 0.5, bottom: C.dark });\n  for (const s of [-1, 1]) {")
rep("[s * 0.076, 0.336, 0.034], ...(s > 0 && !m.detail ? [[s * 0.11, 0.33, 0.05]] : [[s * 0.096, 0.338, 0.044]])], 0.017, 0.007, c.h, shade(c.h, 0.2), 5);","...(s > 0 ? [[s * 0.108, 0.338, 0.04]] : [[s * 0.088, 0.346, 0.034]])], 0.018, 0.008, c.h, shade(c.h, 0.2), 5);")
# cabbage: round leaves
i=s.index("/** Cabbage:"); s=s[:i]+'''/** Cabbage: thick round leaves with pale ribs, one leaf hangs down */
export function cabbage(m, v) {
  const c = [{ g: '#8cc054', o: '#4f9340', rib: '#dcebae' }, { g: '#a4528a', o: '#74386a', rib: '#f0c4d8' }, { g: '#e2e07c', o: '#a9bf4c', rib: '#fdf9d2' }][v], n = m.detail ? 5 : 6;
  m.use('leaf').ball(0, 0.146, 0, 0.106, 0.112, 0.106, c.g, { sides: 9, rings: 6, top: shade(c.g, 0.3), bottom: shade(c.g, -0.25) });
  for (let row = 0; row < (m.detail ? 1 : 2); row++)
    for (let k = 0; k < n; k++) {
      const a = ((k + row * 0.5) / n) * Math.PI * 2 + (row ? 0 : 0.2), low = !row && k === 2, wide = row ? 0.72 : 0.78, col = m.vary(row ? mix(c.g, c.o, 0.45) : c.o, 0.07);
      const P = (u, w) => {
        const side = Math.abs(u - 0.5) * 2, b = a + (u - 0.5) * 2 * wide * [0.45, 1, 0.92][Math.round(w * 2)] * (1 - side * 0.0), t = w * (row ? 2.05 : 1.62), curl = row ? 0 : w * w * 0.026;
        const r = (row ? 0.118 : 0.13) * Math.sin(Math.max(0.25, t)) + curl + (side < 0.5 ? 0.008 : 0) + (low ? w * 0.012 : 0), y = 0.13 - (row ? 0.118 : 0.126) * Math.cos(Math.max(0.25, t)) - side * w * 0.026 - (low ? w * 0.06 : 0);
        return [Math.sin(b) * r, Math.max(0.004, y), Math.cos(b) * r];
      };
      m.sheet(4, 2, P, (u, w) => (u === 0.5 ? mix(c.rib, col, w * 0.6) : shade(col, w * 0.2 - 0.05)), { both: false });
    }
}
'''
open(p,'w').write(s)

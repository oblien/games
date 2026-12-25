p='/home/games/online/games/rooftails/src/worlds/village/props/tiny.js'
s=open(p).read()
i=s.index("/** Cabbage:"); s=s[:i]+'''/** Cabbage: thick round leaves with pale ribs, one leaf hangs down */
export function cabbage(m, v) {
  const c = [{ g: '#8cc054', o: '#4a8f3c', rib: '#dcebae' }, { g: '#a4528a', o: '#6d3366', rib: '#f0c4d8' }, { g: '#e2e07c', o: '#9fb846', rib: '#fdf9d2' }][v], n = m.detail ? 5 : 6;
  m.use('leaf').ball(0, 0.142, 0, 0.108, 0.114, 0.108, c.g, { sides: 9, rings: 6, top: shade(c.g, 0.3), bottom: shade(c.g, -0.25) });
  for (let row = 0; row < (m.detail ? 1 : 2); row++)
    for (let k = 0; k < n; k++) {
      const a = ((k + row * 0.5) / n) * Math.PI * 2 + (row ? 0 : 0.2), low = !row && k === 2 ? 1 : 0, wide = row ? 0.62 : 0.74, col = m.vary(row ? mix(c.g, c.o, 0.4) : c.o, 0.08);
      // u across, w from the stalk up. The leaf lies on a ball and rolls outwards at its edge.
      const P = (u, w) => {
        const q = (u - 0.5) * 2, b = a + q * wide * (0.35 + 0.75 * Math.sin(Math.PI * (0.06 + w * 0.6))), t = 0.3 + w * (row ? 1.75 : 1.3), roll = row ? 0.012 * w ** 3 : 0.034 * w ** 2.4;
        const r = (row ? 0.119 : 0.126) * Math.sin(t) + roll + 0.007 * (1 - q * q) + low * w * w * 0.012, y = 0.128 - (row ? 0.121 : 0.124) * Math.cos(t) - q * q * w * 0.038 - low * w * w * 0.07;
        return [Math.sin(b) * r, Math.max(0.004, y), Math.cos(b) * r];
      };
      m.sheet(4, 2, P, (u, w) => (u === 0.5 ? mix(c.rib, col, w * 0.55) : shade(col, w * 0.24 - 0.06)), { both: true });
    }
}
'''
open(p,'w').write(s)
p='/home/games/online/games/rooftails/src/worlds/village/props/small.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSING',a[:80]); return
    s=s.replace(a,b,n)
# wicker moves to shapes
i=s.index("/** Wicker body: rods go over and under */"); j=s.index("/** Wicker basket. What lies in it")
w=s[i:j]; s=s[:i]+s[j:]
sh='/home/games/online/games/rooftails/src/worlds/village/shapes.js'
t=open(sh).read(); 
if 'export function wicker' not in t: open(sh,'w').write(t+w)
rep("staves, stud, taper, wisp }","staves, stud, taper, wicker, wisp }")
rep("const n = m.detail ? 7 : 12;\n","const n = m.detail ? 7 : 11;\n")
rep("s = (m.detail ? 0.092 : 0.066) * m.rand(0.9, 1.12)","s = (m.detail ? 0.092 : 0.078) * m.rand(0.9, 1.1)")
rep("m.ball(Math.sin(a + Math.PI) * 0.214, 0.122, Math.cos(a + Math.PI) * 0.214, s, s * 1.02, s, col, { sides: 6, rings: 4, top: shade(col, 0.14), bottom: shade(col, -0.25) });","m.ball(Math.sin(a + Math.PI) * 0.206, 0.112, Math.cos(a + Math.PI) * 0.206, s, s * 1.04, s, col, { sides: 7, rings: 4, jitter: 0.16, top: shade(col, 0.14), bottom: shade(col, -0.3) });")
rep("m.use('fur').ball(0.05, 0.1, 0.03, 0.07, 0.02, 0.05, shade(c.f, 0.1), { sides: 6, rings: 3 });","m.use('fur').ball(0.05, 0.096, 0.03, 0.08, 0.026, 0.06, shade(c.f, 0.1), { sides: 6, rings: 3, jitter: 0.2 }).ball(-0.06, 0.094, -0.05, 0.06, 0.022, 0.05, c.f, { sides: 6, rings: 3, jitter: 0.2 });")
rep("[0.09, 0, 0], [0, 0.02, 1], [-0.085, 0.05, 1], [0.04, 0.09, 0]]","[0.085, 0.03, 0], [-0.02, 0.05, 1], [0.0, 0.0, 0]]")
rep("m.use('clay').ball(x, 0.236, z, 0.036, 0.042, 0.036,","m.use('clay').ball(x, 0.238, z, 0.039, 0.046, 0.039,")
rep("m.rod([-0.034, 0.108 + k * 0.034, -0.046 + k * 0.022], [0.034, 0.112 + k * 0.034, -0.044 + k * 0.022], 0.0055,","m.rod([-0.032, 0.104 + k * 0.034, [-0.03, -0.014, -0.012][k]], [0.032, 0.11 + k * 0.034, [-0.028, -0.012, -0.01][k]], 0.0065,")
i=s.index("    const z = (y) => -0.19"); j=s.index("  });\n}\n\nfunction boot(")
s=s[:i]+'''    const prof = [[0, 0.142], [0.03, 0.176], [0.13, 0.186], [0.24, 0.168], [0.32, 0.134]], rz = (y) => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][0]) return prof[k - 1][1] + ((prof[k][1] - prof[k - 1][1]) * (y - prof[k - 1][0])) / (prof[k][0] - prof[k - 1][0]); return 0.13; };
    m.use('cloth');
    const P = (x, y) => [x, y, -rz(y) * 1.036 - 0.003 + Math.abs(x) * 0.17], L = (ax, ay, bx, by, w) => { const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * w, ny = ((bx - ax) / l) * w, mx = (ax + bx) / 2, my = (ay + by) / 2; m.quad(P(mx + nx, my + ny), P(bx, by), P(mx - nx, my - ny), P(ax, ay), c.p); };
    L(0, 0.07, 0, 0.29, 0.008); // an ear of grain
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) L(0, 0.115 + k * 0.037, s * 0.052, 0.158 + k * 0.037, 0.014);
    m.at(0.19, 0.085, -0.075, { yaw: -62, pitch: 4 }, () => m.box(0, 0, 0, 0.1, 0.09, 0.03, mix(c.s, c.p, 0.6), { roll: 9, bevel: 0 }));
'''+s[j:]
open(p,'w').write(s)

P='/home/games/online/games/rooftails/src/worlds/village/'
def sub(f, pairs):
    s=open(P+f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for: {a[:130]}')
        s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('terrain.js',[
("""  const zone = layout.zones[id], r = zone.rect, y = zone.y, blocked = (x, z) => layout.rooms.some((q) => Math.abs(x - q.x) < q.w / 2 + 0.3 && Math.abs(z - q.z) < q.d / 2 + 0.3) || layout.solids.some((s) => s.art !== 'hidden' && s.y < y + 0.5 && Math.abs(x - s.x) < s.w / 2 + 0.03 && Math.abs(z - s.z) < s.d / 2 + 0.03) || layout.floors.some((f) => f.y1 !== undefined && x > f.rect[0] - 0.3 && x < f.rect[2] + 0.3 && z > f.rect[1] - 0.3 && z < f.rect[3] + 0.3);""",
"""  const zone = layout.zones[id], r = zone.rect, y = zone.y, near = (x0, z0, x1, z1) => x1 > r[0] && x0 < r[2] && z1 > r[1] && z0 < r[3];
  const taken = [...layout.rooms.map((q) => [q.x - q.w / 2 - 0.3, q.z - q.d / 2 - 0.3, q.x + q.w / 2 + 0.3, q.z + q.d / 2 + 0.3]), ...layout.solids.filter((s) => s.art !== 'hidden' && s.y < y + 0.5).map((s) => [s.x - s.w / 2 - 0.03, s.z - s.d / 2 - 0.03, s.x + s.w / 2 + 0.03, s.z + s.d / 2 + 0.03]), ...layout.floors.filter((f) => f.y1 !== undefined).map((f) => [f.rect[0] - 0.3, f.rect[1] - 0.3, f.rect[2] + 0.3, f.rect[3] + 0.3])].filter((b) => near(...b));
  const blocked = (x, z) => taken.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3]);"""),
("""if (tone(x, z) < max && !blocked(x, z)) return [x, z]; } return null; };""","""if (!blocked(x, z) && tone(x, z) < max) return [x, z]; } return null; };"""),
("""    const n = 76, ridge""","""    const n = 66, ridge"""),
("""  for (let d = 0; d < L; d += each * m.rand(0.6, 1.5)) {""","""  for (let d = 0; d < L; d += each * m.rand(0.7, 1.75)) {"""),
])
sub('building.js',[
("""rows = Math.round(slope / { tile: 0.38, slate: 0.36, shingle: 0.36, thatch: 0.5 }[kind])""","""rows = Math.round(slope / { tile: 0.4, slate: 0.39, shingle: 0.39, thatch: 0.5 }[kind])"""),
("""const w0 = { tile: 0.36, slate: 0.38, shingle: 0.32, thatch: 0.52 }[kind]""","""const w0 = { tile: 0.38, slate: 0.42, shingle: 0.35, thatch: 0.52 }[kind]"""),
("""plain = '', size = 0.33, deep = 0.034 } = {}) {""","""plain = '', size = 0.36, row = 0.26, deep = 0.036 } = {}) {"""),
("""body = D - 0.05, o = { palette, moss, size, deep }""","""body = D - 0.05, o = { palette, moss, size, row, deep }"""),
])
print('ok')

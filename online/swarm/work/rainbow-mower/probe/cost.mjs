import './stubs.mjs'
const L = await import(process.env.LAB ?? './lab.mjs')
const tri = (m) => { const g = m.geometry; if (!g) return 0; const n = g.index ? g.index.count : g.attributes.position?.count ?? 0; return (n / 3) * (m.isInstancedMesh ? m.count : g.isInstancedBufferGeometry ? (Number.isFinite(g.instanceCount) ? g.instanceCount : 1) : 1) }
const frustum = (cam) => { cam.updateMatrixWorld(); const m = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements; const P = []; for (const [a, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const v = [0, 1, 2, 3].map((c) => m[c * 4 + 3] + s * m[c * 4 + a]); const l = Math.hypot(v[0], v[1], v[2]); P.push(v.map((x) => x / l)) } return (c, r) => P.every((p) => p[0] * c.x + p[1] * c.y + p[2] * c.z + p[3] >= -r) }
// Counts what WebGLRenderer would submit: visible, in frustum, transparent double-sided non-forceSinglePass twice.
export function count(root, cam) {
  root.updateMatrixWorld(true); const inside = cam && frustum(cam); const r = { draws: 0, tris: 0, objects: 0 }
  root.traverseVisible((o) => {
    r.objects++; if (!(o.isMesh || o.isSprite)) return
    if (o.isInstancedMesh && o.count === 0) return
    if (o.geometry?.isInstancedBufferGeometry && o.geometry.instanceCount === 0) return
    if (inside && o.frustumCulled) { const s0 = o.isInstancedMesh ? (o.boundingSphere ?? (o.computeBoundingSphere(), o.boundingSphere)) : o.isSprite ? { center: new L.G(), radius: 0.71 } : (o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)); const c = s0.center.clone().applyMatrix4(o.matrixWorld); if (!inside(c, s0.radius * o.matrixWorld.getMaxScaleOnAxis())) return }
    const mat = o.material; const two = mat.transparent && mat.side === 2 && mat.forceSinglePass === false ? 2 : 1
    r.draws += two; r.tris += Math.round((o.isSprite ? 2 : tri(o)) * two)
  }); return r }
const fmt = (r) => `${r.draws} draws ${r.tris} tris ${r.objects} obj`
if (process.argv[1].endsWith('cost.mjs')) {
  const hero = new L.Hd(); const saw = new L.Jd(); saw.update(0.016, 1, 0, 0)
  console.log('hero', fmt(count(hero.root))); hero.setBales(Array(20).fill(0)); console.log('hero+20 bales', fmt(count(hero.root)))
  console.log('saw lv0', fmt(count(saw.group))); saw.setLevels(9, 12, false); saw.update(0.016, 2, 0, 0); console.log('saw P9 W12 width', saw.width.toFixed(1), fmt(count(saw.group)))
  const tuft = L.Fp(3, 2, 11); console.log('tuft tris', tuft.index.count / 3, 'verts', tuft.attributes.position.count)
  const fx = [new L.Pf(1600, new L.G(0, 1, 0)), new L.Ff(500)]; console.log('clips/sparks tris at capacity', 1600 * 2, 500 * 2, 'floats', fx[0].data.length, fx[1].data.length)
  console.log('\nlvl name | w x h shape theme | chunks mowable | field draws/tris | yard | scenery | load ms (field,scenery)')
  for (const i of [0, 1, 2, 4, 5, 8, 11, 12, 13, 20, 29, 40]) {
    const lv = L.gf(i), f = new L.Qp(L.Sp(), 3, 2)
    f.setSurfaces('#7cc451', '#f0e2a8', '#e8d4a0', '#9aa3b2'); let t = performance.now(); f.loadLayout(lv, 0); const tf = performance.now() - t
    const y = new L.Lf(); y.build(lv); const s = new L.rp(); t = performance.now(); s.build(lv); const ts = performance.now() - t
    const a = count(f.group), b = count(y.group), c = count(s.group)
    const views = []
    for (const [n, asp, width] of [['16:10', 1.6, 2.6], ['phone portrait', 390 / 844, 2.6], ['phone landscape', 844 / 390, 2.6], ['16:10 saw 8m', 1.6, 8]]) {
      const cam = new L.cs(45, 1, 0.1, 800), rig = new L.Qd(cam); rig.setTitleMode(false, true)
      for (let k = 0; k < 400; k++) rig.update(1 / 60, k / 60, new L.G(lv.spawn.x, 0, lv.spawn.z), 0, 0, width, asp)
      const v = [f.group, y.group, s.group].map((g) => count(g, cam)); views.push(`${n}: ${v.reduce((q, x) => q + x.draws, 0)}d/${Math.round(v.reduce((q, x) => q + x.tris, 0) / 1000)}k (dist ${rig.distance.toFixed(0)}m)`)
    }
    console.log(`${i + 1} ${lv.name} | ${lv.w.toFixed(0)}x${lv.h.toFixed(0)} ${lv.shape} ${lv.theme} top${lv.toughest} | ${f.activeChunks} ${f.mowable} | ${a.draws}d ${Math.round(a.tris / 1000)}k | ${b.draws}d ${Math.round(b.tris / 1000)}k | ${c.draws}d ${Math.round(c.tris / 1000)}k | ${tf.toFixed(0)},${ts.toFixed(0)}`)
    console.log('     in view ->', views.join(' ; '))
  }
}

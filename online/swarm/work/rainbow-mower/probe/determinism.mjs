import './stubs.mjs'
import crypto from 'node:crypto'
const L = await import(process.env.LAB ?? './lab.mjs')
const h = (...arrs) => { const x = crypto.createHash('sha1'); for (const a of arrs) x.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); return x.digest('hex').slice(0, 12) }
const field = (i) => { const f = new L.Qp(L.Sp(), 3, 2); f.setSurfaces('#7cc451', '#f0e2a8', '#e8d4a0', '#9aa3b2'); f.loadLayout(L.gf(i), 0); return f }
const hashField = (f) => h(...f.active.flatMap((c) => [c.type, c.hp, c.px, c.pz, c.groundData, c.mesh.instanceMatrix.array.slice(0, c.instCount * 16)]))
const scen = (i) => { const s = new L.rp(); s.build(L.gf(i)); return h(...s.group.children.filter((m) => m.geometry).map((m) => m.geometry.attributes.position.array)) }
for (const i of [0, 5, 12, 25]) console.log('level', i + 1, 'field', hashField(field(i)) === hashField(field(i)), 'scenery', scen(i) === scen(i))
const picks = () => { const p = new L.Ef(); p.place(L.gf(3), 2); return p.items.map((a) => a.kind + a.x.toFixed(2)).join() }; console.log('pickups equal across clients:', picks() === picks())
// Same inputs into two original fields -> same cuts?
const drive = (f, n, w, half, dmg) => { const ev = new L.Yp(); let cuts = 0, t = 0, cpu = 0, worst = 0; const S = Array.from({ length: n }, (_, i) => ({ x: Math.cos(i * 2.4) * 12, z: Math.sin(i * 2.4) * 9, y: i })); for (let k = 0; k < 900; k++) { t += 1 / 30; const c0 = performance.now(); for (const s of S) { s.y += Math.sin(k * .05 + s.x) * .08; s.x += Math.sin(s.y) * 7.6 / 30; s.z += Math.cos(s.y) * 7.6 / 30; const b = L.bf(w, s.x, s.z); s.x = b.x; s.z = b.z; ev.reset(); f.applySaw(t, s.x + Math.sin(s.y) * 1.35, s.z + Math.cos(s.y) * 1.35, Math.sin(s.y), Math.cos(s.y), half, dmg, ev); cuts += ev.totalCuts } f.update(t); f.flush(); const d = performance.now() - c0; cpu += d; worst = Math.max(worst, d) } return { cuts, hash: hashField(f), ms: +(cpu / 900).toFixed(3), worst: +worst.toFixed(2) } }
for (const [i, half, dmg] of [[11, 1.3, 1e6], [25, 1.3, 1e6], [25, 4, 5]]) { const a = drive(field(i), 8, L.gf(i), half, dmg), b = drive(field(i), 8, L.gf(i), half, dmg); console.log('8 saws level', i + 1, 'half', half, 'dmg', dmg, 'equal', a.hash === b.hash && a.cuts === b.cuts, a) }
// Regrowth is already implemented, just disabled for yards
{ const f = field(0); f.allowRegrow = true; const ev = new L.Yp(); f.applyBlast(1, 0, 4, 5, 1e6, ev); const s0 = f.active.reduce((n, c) => n + c.standingCount, 0); for (let t = 1; t < 120; t += .5) f.update(t); console.log('regrow: cut', ev.totalCuts, 'standing after cut', s0, 'after 120 s', f.active.reduce((n, c) => n + c.standingCount, 0), 'of', f.mowable) }
// Economy + combo tables
const T = (f, n) => Array.from({ length: n }, (_, i) => f(i)).join(' ')
console.log('dmg', T(L.ud, 13)); console.log('width', T((i) => L.dd(i).toFixed(2), 13)); console.log('pack', T(L.hd, 8)); console.log('cost power', T(L.pd, 10), '| width', T(L.md, 10), '| pack', T(L.vd, 10), '| strength', T(L.bd, 10), '| speed', T(L.Cd, 4)); console.log('full-pack speed', T(L.yd, 11), '| speed mult', T(L.xd, 5)); console.log('hp', L.rd.map((r) => r.name + ':' + r.hp + 'hp/' + r.value + 'c/' + r.carry + 'carry').join(' ')); console.log('save default', JSON.stringify(L.hp()))

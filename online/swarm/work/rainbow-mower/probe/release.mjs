import './stubs.mjs'
import * as THREE from 'three'
const G = await import('../port/game.readable.mjs')
const l1 = G.buildLevel(0), l2 = G.buildLevel(5)
const tryIt = (name, fn) => { try { const r = fn(); console.log('ok  ', name, r ?? '') } catch (e) { console.log('FAIL', name, '|', String(e.message).slice(0, 110)) } }
// 1. the 0.180 break, stock code
tryIt('stock YardProps, second build', () => { const y = new G.YardProps(); y.build(l1); y.build(l2) })
// 2. recommended fix: n.dispose() on the InstancedMesh instead of disposing its attributes
const src = G.YardProps.prototype.release.toString(); console.log('release source:', src.replace(/\s+/g, ' ').slice(0, 260))
let disposed = 0
G.YardProps.prototype.release = function () { this.group.traverse((n) => { if (n.isInstancedMesh) { n.dispose(); disposed++ } }); this.group.clear() }
tryIt('patched YardProps, three builds', () => { const y = new G.YardProps(); y.build(l1); const a = y.group.children.length; y.build(l2); y.build(l1); return `children ${a} -> ${y.group.children.length}, InstancedMesh disposed ${disposed}` })
// 3. which reuse-table classes run outside Game here
const V = new THREE.Vector3(0, 1, 0), cam = new THREE.PerspectiveCamera(46, 16 / 9, .1, 400)
tryIt('GrassField', () => { const f = new G.GrassField(G.fieldUniforms(), 3, 2); f.setSurfaces('#7cc451', '#f0e2a8', '#e8d4a0', '#9aa3b2'); f.loadLayout(l1, 0); f.update(1); f.flush(); return f.mowable })
tryIt('Hero + Saw', () => { const h = new G.Hero(), s = new G.Saw(); h.tilt.add(s.group); s.setLevels(3, 2, false); h.setBales([0, 1, 2]); h.bounce(2); h.jump(); for (let i = 0; i < 60; i++) { h.update(1 / 60, i / 60, { input: 1, speed: 5, effort: .3, turn: .1 }); s.update(1 / 60, i / 60, .3, 5, false) } return `width ${s.width.toFixed(2)}` })
tryIt('CameraRig', () => { const c = new G.CameraRig(cam); for (let i = 0; i < 60; i++) c.update(1 / 60, i / 60, V, 1, 0, 2.6, 16 / 9); c.shake(.3); return cam.position.toArray().map((n) => n.toFixed(1)).join(' ') })
tryIt('Scenery', () => { const s = new G.Scenery(); s.build(l1); s.update(1) })
tryIt('ClipParticles', () => { const p = new G.ClipParticles(200, V); p.emit(0, 0, 1, 0, 1, 4, 1, new THREE.Color('#6c4'), 1, .1, 1, 3, 9, 1); p.setTime(.1); p.flush() })
tryIt('SparkParticles', () => { const p = new G.SparkParticles(200); p.emit(0, 0, 1, 0, 1, 4, 1, new THREE.Color('#fff'), .1, 1, 9, 1, 0); p.setTime(.1); p.flush() })
tryIt('RingBursts', () => { const r = new G.RingBursts(4); r.spawn(0, 0, 3, .5, new THREE.Color('#fff')); r.update(.1) })
tryIt('BaleToss', () => { const b = new G.BaleToss(); b.launch(new THREE.Vector3(0, 2, 0), 3, 3, 1); for (let i = 0; i < 30; i++) b.update(1 / 60) })
tryIt('Pickups', () => { const p = new G.Pickups(); p.add('bomb', 1, 1); p.update(.016, 1); p.clear() })
tryIt('MowerAudio', () => { const a = new G.MowerAudio(); a.unlock(); a.update(); a.cut(0, 3) })
tryIt('Hud', () => { new G.Hud(document.createElement('div'), {}) })
tryIt('PlayerInput', () => { new G.PlayerInput(document.createElement('canvas')) })

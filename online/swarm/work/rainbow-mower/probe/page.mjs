import * as G from '../port/game.readable.mjs'
import * as THREE from 'three'
const g = new G.Game(document.querySelector('#game'), document.querySelector('#ui')); g.start(); window.g = g; window.G = G; window.THREE_ = THREE
G.YardProps.prototype.release = function () { this.group.clear() } // r180 has no BufferAttribute.dispose
window.turf = () => { // probe only: owner colours through existing buffers, 8 stock rigs
  g.beginLevel(34, true); const f = g.field, m = f.grassMaterial, pal = ['#ffffff', '#ff4d6a', '#3aa8ff', '#ffd23f', '#b06bff', '#ff8a1f', '#2fd6b0', '#ff7ad9', '#7dff6a'].map((c) => new THREE.Color(c))
  m.uniforms.uOwner = { value: pal }; m.vertexShader = m.vertexShader.replace('uniform vec2 uWindDir;', 'uniform vec2 uWindDir;\nuniform vec3 uOwner[9];').replace('vec3 stub = uStubble[type]', 'vec3 stub = uOwner[int(aDyn.z + 0.5)]'); m.needsUpdate = true
  const rgb = pal.map((c) => { const h = c.getHex(); return [h >> 16 & 255, h >> 8 & 255, h & 255] })
  const paint = (i, j, o) => { const cx = Math.floor(i / 32), cz = Math.floor(j / 32), c = f.chunks.get(G.chunkKey(cx, cz)); if (!c) return; const k = (j - cz * 32) * 32 + (i - cx * 32), n = c.cellToInst[k]; if (n < 0) return; if (c.hp[k] > 0) f.cutCell(c, k, g.time - 2); c.dyn.array[n * 4 + 2] = o; c.markDyn(n); c.setGround(k, rgb[o], true) }
  for (let p = 0; p < 8; p++) { let x = -13 + p * 3.8, z = 9 - (p % 3) * 5, y = p * 1.3; for (let s = 0; s < 260; s++) { y += Math.sin(s * .045 + p) * .09; x += Math.sin(y) * .25; z += Math.cos(y) * .25; const r = G.collide(g.level, x, z); x = r.x; z = r.z; const fx = x + Math.sin(y) * 1.35, fz = z + Math.cos(y) * 1.35; for (let a = -1.3; a <= 1.3; a += .4) for (let b = -.5; b <= .5; b += .4) paint(Math.floor((fx + Math.cos(y) * a + Math.sin(y) * b) / .5), Math.floor((fz - Math.sin(y) * a + Math.cos(y) * b) / .5), p + 1) }
    const h = new G.Hero(), w = new G.Saw(); h.tilt.add(w.group); w.deckMaterial.color.copy(pal[p + 1]); h.setBales(Array(4 + p * 2).fill(0)); h.root.position.set(x, 0, z); h.root.rotation.y = y; h.update(.016, 1, { input: 1, speed: 1, effort: 0, turn: 0 }); w.update(.016, 1, 0, 7); g.scene.add(h.root) }
  f.flush(); g.hero.root.visible = false; g.mode = 'title'; g.hud.hud.hidden = false; g.hud.title.hidden = true; g.frameCamera = () => { g.camera.fov = 46; g.camera.aspect = g.width / g.height; g.camera.position.set(0, 27, 25); g.camera.lookAt(0, 0, 1); g.camera.updateProjectionMatrix(); g.camera.updateMatrixWorld() }
}

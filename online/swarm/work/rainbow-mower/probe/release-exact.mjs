import './stubs.mjs'
import fs from 'node:fs'
const src = fs.readFileSync(new URL('../port/game.readable.mjs', import.meta.url), 'utf8')
const from = 'n instanceof THREE.InstancedMesh && (t.has(n.instanceMatrix) || (t.add(n.instanceMatrix), n.instanceMatrix.dispose()), n.instanceColor && !t.has(n.instanceColor) && (t.add(n.instanceColor), n.instanceColor.dispose()))'
const to = 'n instanceof THREE.InstancedMesh && n.dispose()'
console.log('occurrences of the original expression:', src.split(from).length - 1)
const run = async (label, text) => {
  const f = new URL(`../port/tmp-${label}.mjs`, import.meta.url); fs.writeFileSync(f, text)
  try { const G = await import(f.href), y = new G.YardProps(), n = []; for (const i of [0, 5, 0, 11, 34]) { y.build(G.buildLevel(i)); n.push(y.group.children.length) } console.log(label, 'five builds ok, children', n.join(' ')) }
  catch (e) { console.log(label, 'FAIL', e.message) } finally { fs.rmSync(f) }
}
await run('stock', src)
await run('patched', src.replace(from, to))

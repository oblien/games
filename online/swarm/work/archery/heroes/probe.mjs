import { openOriginal, ORIGINAL } from '/home/games/online/games/archery/tools/bake/source.mjs';
import { HEROES } from '/home/games/online/games/archery/src/data/heroes.js';
console.log(ORIGINAL); let t = performance.now(); const lap = (n) => { console.log(n, Math.round(performance.now() - t), 'ms'); t = performance.now(); };
const X = await openOriginal(); lap('open');
for (const h of HEROES) {
  const A = X.makeModelArcher('Ranger', null);
  X.cosmetics.applyLook(A.model, { ...h.look, helmet: false, hair: 0, level: 1, crests: 0, cape: false });
  await A.model.userData.fitted?.ready;
  const list = [];
  A.root.traverse((o) => { let v = true; for (let p = o; p; p = p.parent) if (!p.visible) v = false; if (v && (o.isMesh || o.isLine)) list.push(`${o.name}[${o.type}] tri ${(o.geometry.index ?? o.geometry.attributes.position)?.count / 3 | 0} v ${o.geometry.attributes.position?.count} {${Object.keys(o.geometry.attributes)}} mat ${o.material.name}/${o.material.type} parent ${o.parent?.name}`); });
  console.log('==', h.id, 'scale', A.model.scale.x, '\n  ' + list.join('\n  ')); lap('dress');
  if (h.id === 'fox') { const tree = []; const walk = (o, d) => { tree.push(' '.repeat(d) + o.name + ':' + o.type + (o.isBone ? '' : ' T ' + o.position.toArray().map((v) => v.toFixed(3)) + ' R ' + o.quaternion.toArray().map((v) => v.toFixed(3)) + ' S ' + o.scale.toArray().map((v) => v.toFixed(4)))); for (const c of o.children) walk(c, d + 1); }; walk(A.root, 0); console.log(tree.join('\n').slice(0, 7000)); const c = X.clipsFor.Ranger; for (const k in c) console.log(k, c[k]?.name, c[k]?.duration.toFixed(3), c[k]?.tracks.length, [...new Set(c[k].tracks.map((q) => q.name.split('.').pop()))].join()); }
}
process.exit(0);

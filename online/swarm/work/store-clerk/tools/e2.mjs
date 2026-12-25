import { boot, countDraws } from './boot.mjs';
const [w, h, day, extra] = process.argv.slice(2).map(Number);
const a = await boot({ w, h, touch: false }); const { G, S, THREE } = a; const game = G.game;
const tag = () => { for (const i of S.items) i.mesh.userData.tag = 'items'; for (const s of S.shelves) s.mesh.userData.tag = 'shelves'; for (const c of S.carts) c.mesh.userData.tag = 'carts'; for (const p of S.actors) for (const o of [p.root, p.shadow, p.ring, p.mark]) if (o) o.userData.tag = 'actors'; };
const show = (label) => { tag(); const d = countDraws(THREE, S.scene, S.camera); const by = Object.entries(d.by).map(([k, v]) => `${k} ${v[0]}+${v[1]}sh`).join(', '); console.log(`${label.padEnd(34)} main ${d.main} + shadow ${d.shadow} = ${d.main + d.shadow} calls | tris ${Math.round(d.mainTri / 1000)}k + ${Math.round(d.shadowTri / 1000)}k | materials in view ${d.mats} | ${by}`); };
a.step(); show(`${w}x${h} title`);
game.day = day || 3; G.startRun(); const P = S.player.constructor;
for (let i = 0; i < (extra || 0); i++) new P('player', -4 + i * 1.3, 6.8, 'player');
for (let i = 0; i < 180; i++) a.step(); show(`${w}x${h} play day${game.day} t=3s`);
// walk the camera through the store: teleport the player and let the camera settle
let worst = null; for (const [x, z] of [[-12, -8], [-3, -2], [3, 7], [8, -4], [11, 5], [0, 0], [-10, 8]]) { S.player.body.position.set(x, 0.5, z); S.player.body.velocity.setZero(); for (let i = 0; i < 90; i++) a.step(); show(`  camera at ${x},${z}`); }
const n = (o) => { let m = 0, t = 0, sh = 0; o.traverse(q => { if (q.isMesh) { m++; if (q.castShadow) sh++; t += (q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count) / 3 * (q.count || 1); } }); return `${m} meshes (${sh} cast shadow), ${Math.round(t)} tris`; };
if (!extra) { console.log('one clerk  :', n(S.player.root), '+ blob, glow ring, you-ring'); const seen = new Set(); for (const c of S.actors) if (c !== S.player && !seen.has(c.kind)) { seen.add(c.kind); console.log('person', c.kind.padEnd(5), ':', n(c.root)); } console.log('one shelf  :', n(S.shelves[0].mesh)); console.log('one cart   :', n(S.carts[0].mesh)); const st = new Set(); for (const it of S.items) if (!st.has(it.type)) { st.add(it.type); console.log('item', it.type.padEnd(7), n(it.mesh)); } }

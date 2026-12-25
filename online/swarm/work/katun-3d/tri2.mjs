import { MeshBuilder } from '/home/games/online/games/katun-3d/src/engine/kit.js';
import * as B from '/home/games/online/games/katun-3d/src/engine/buildings.js';
import * as N from '/home/games/online/games/katun-3d/src/engine/nature.js';
import { lcg } from '/home/games/online/games/katun-3d/src/engine/kit.js';
const kit = { winter: false, summer: false, autumn: false, region: 0, season: 0, green: 0x5d9c50, moss: 0x216246, light: 0xb2cb7c, shade: 0x29555e, hues: [0x5d9c50, 0x29555e, 0xb2cb7c], rand: lcg(7) };
const box = (b) => { const lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for (let i=0;i<b.pos.length;i++){lo[i%3]=Math.min(lo[i%3],b.pos[i]);hi[i%3]=Math.max(hi[i%3],b.pos[i]);} return lo.map(v=>v.toFixed(2))+' .. '+hi.map(v=>v.toFixed(2)); };
for (const k of B.HOUSE_KINDS) for (const lite of [false, true]) { const b = new MeshBuilder(); B.addHouse(b, kit, k, 1, lite); console.log(k, lite, b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addFountain(b, kit); console.log('fountain', b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addHaystack(b, kit, 1); console.log('haystack', b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addBarrel(b, 0,0,0, 1); console.log('barrel', b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addLantern(b, 0,0,0, 1); console.log('lantern', b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addFence(b, 0,0,8,0, 7, 1, 0); console.log('fence8', b.triangles, box(b)); }
for (const o of [true,false]) { const b = new MeshBuilder(); N.addFir(b, 0,0,0, 4, kit, 0, o); console.log('fir', o, b.triangles, box(b)); }
{ const b = new MeshBuilder(); N.addRock(b, 0,0,0, 1,1,1, kit); console.log('rock', b.triangles, box(b)); }
{ const b = new MeshBuilder(); B.addRoof(b, kit, 1.4, .9, 2, 3, true); console.log('roof', b.triangles, box(b)); }

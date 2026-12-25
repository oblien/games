import { MeshBuilder } from '/home/games/online/games/katun-3d/src/engine/kit.js';
import * as B from '/home/games/online/games/katun-3d/src/engine/buildings.js';
import * as N from '/home/games/online/games/katun-3d/src/engine/nature.js';
import { paintKit } from '/home/games/online/games/katun-3d/src/world/valley.js';
const n = (f) => { const b = new MeshBuilder(); f(b, paintKit(3)); return b.triangles; };
console.log('home', n((b,k)=>B.addHouse(b,k,'home',2)), 'far home', n((b,k)=>B.addHouse(b,k,'home',1,true)), 'hut', n((b,k)=>B.addHouse(b,k,'hut',1)), 'far hut', n((b,k)=>B.addHouse(b,k,'hut',1,true)), 'barn', n((b,k)=>B.addHouse(b,k,'barn',1)));
console.log('roof', n((b,k)=>B.addRoof(b,k,2.1,2,2,4,true)), 'window', n((b,k)=>B.addWindow(b,0,0,0,0,false)), 'window flowers', n((b,k)=>B.addWindow(b,0,0,0,0,true)), 'paving', n((b,k)=>B.addPaving(b,k,0,0,1,1)), 'lantern', n((b)=>B.addLantern(b,0,0,0)), 'barrel', n((b)=>B.addBarrel(b,0,0,0)), 'stack', n((b,k)=>B.addHaystack(b,k,1)), 'fence8', n((b)=>B.addFence(b,0,0,8,0,7)));
console.log('fir0', n((b,k)=>N.addFir(b,0,0,0,5,k,0,true)), 'fir1', n((b,k)=>N.addFir(b,0,0,0,5,k,1,true)), 'fir2', n((b,k)=>N.addFir(b,0,0,0,5,k,2,false)), 'broad0', n((b,k)=>N.addBroadleaf(b,0,0,0,5,k,false,0)), 'broad1', n((b,k)=>N.addBroadleaf(b,0,0,0,5,k,false,1)), 'rock', n((b,k)=>N.addRock(b,0,0,0,1,1,1,k)), 'fern', n((b,k)=>N.addFern(b,0,0,0,1,0x55aa44,8)), 'tuft', n((b,k)=>N.addTuft(b,0,0,0,.4,k)), 'flower', n((b,k)=>N.addFlower(b,0,0,0,.4,k)));

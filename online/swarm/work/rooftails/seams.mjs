// Prove the seams the CODEMAP recommends, headless, against the CURRENT code.
import './stubs.mjs'; const G='/home/games/online/games/rooftails/src/'; const T=await import('/home/games/online/games/rooftails/node_modules/three/build/three.module.js');
const R=await import(G+'render.js'), {district}=await import(G+'city.js'), D=await import(G+'district.js'), M=await import(G+'match.js');
// 1. visual tells between a static prop and the same prop drawn through the live pool
const town=new T.Scene(), actors=new T.Scene(); const mats=district(town); const pool=new R.Batch(actors,mats,true); pool.put('box',0,0,0,1,1,1,0xffffff);
const stat=town.children.find(m=>m.name==='box'), live=actors.children[0];
console.log('1 static quick!==normal:',stat.userData.quick!==stat.userData.normal,'| live mesh has quick/mirror variants:',!!live.userData.quick,!!live.userData.mirror);
// 2. live pool overflow with 12 close cats
const C=await import(G+'cat.js'); pool.reset(); for(let i=0;i<12;i++) C.cat(pool,M.player('p'+i,true,i,true),1,0,false); const fur=pool.parts.get('fur').mesh; console.log('2 12 near cats -> fur count',fur.count,'capacity',fur.instanceMatrix.count,'overflow',fur.count>fur.instanceMatrix.count);
// 3. no ceilings: jump under a slab passes through
const slab={type:'slab'}; const c=M.player('x',true,0,true); Object.assign(c,{x:0,z:6,y:0}); const cell=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4); 
const o={x:0,z:6,w:3,d:3,b:1.0,h:.2,top:1.2,x0:-1.5,x1:1.5,z0:4.5,z1:7.5,type:'slab'}; D.solids.push(o); // grid is module-private: a runtime solid is NOT seen
console.log('3 runtime solid visible to physics (grid is private, no add/remove API):', D.floor(0,6)===1.2);
let top=0; for(let i=0;i<60;i++){M.locomotion(c,{jump:i===0},M.STEP); top=Math.max(top,c.y);} console.log('  standing jump apex m',top.toFixed(2));
// 4. baked prop: one geometry, per-vertex tint/detail, same attribute names as vert shader
const need=[...mats.solid.vertexShader.matchAll(/attribute\s+\w+\s+(\w+)/g)].map(m=>m[1]); const g=new T.BoxGeometry(); const n=g.attributes.position.count; g.setAttribute('tint',new T.BufferAttribute(new Float32Array(n*4),4)); g.setAttribute('detail',new T.BufferAttribute(new Float32Array(n*2),2)); const im=new T.InstancedMesh(g,mats.solid,4); console.log('4 shader custom attributes',need,'present per-vertex:',need.every(k=>im.geometry.attributes[k]));
// 5. hitscan accuracy of sight(): thinnest box it can miss (samples every 0.19 m)
let miss=0,tot=0; for(let i=0;i<4000;i++){const z=6+(i%100)/100*.2, a={x:-1,y:0,z:3+Math.random()*.19},b={x:-1,y:0,z:9}; const thin=.09; const s=Math.ceil(D.dist(a,b)/.19); let hit=false; for(let k=1;k<s;k++){const zz=a.z+(b.z-a.z)*k/s; if(Math.abs(zz-z)<thin/2)hit=true;} tot++; if(!hit)miss++;} console.log('5 marching ray misses a 9 cm thick wall in',(100*miss/tot).toFixed(0)+'% of tries');

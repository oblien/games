// Last checks for CODEMAP numbers: cat size and draw share, startup split, live light count.
import './stubs.mjs'; const G='/home/games/online/games/rooftails/src/'; const T=await import('/home/games/online/games/rooftails/node_modules/three/build/three.module.js');
const ink=await import(G+'ink.js'), R=await import(G+'render.js'), {district}=await import(G+'city.js'), M=await import(G+'match.js'), C=await import(G+'cat.js');
let t=performance.now(); const town=new T.Scene(); const mats=district(town); console.log('district() total ms',(performance.now()-t).toFixed(0));
for(const f of ['patina']){ t=performance.now(); ink[f](); console.log(f,'warm ms',(performance.now()-t).toFixed(0)); }
const actors=new T.Scene(), pool=new R.Batch(actors,mats,true); pool.reset(); const c=M.player('a',true,0,true); Object.assign(c,{x:0,y:0,z:0,yaw:0}); C.cat(pool,c,1,0,false); 
const box=new T.Box3(), m=new T.Matrix4(), v=new T.Vector3(); let used=0; const names=[];
for(const [k,b] of pool.parts){ const mesh=b.mesh; if(!mesh||!mesh.count) continue; used++; names.push(k+':'+mesh.count); if(k==='shadow'||k==='glow'||k==='decal') continue; const p=mesh.geometry.attributes.position; for(let i=0;i<mesh.count;i++){ mesh.getMatrixAt(i,m); for(let j=0;j<p.count;j++){ v.fromBufferAttribute(p,j).applyMatrix4(m); box.expandByPoint(v);} } }
const s=box.getSize(new T.Vector3()); console.log('one near cat pools used',used,names.join(' '),'| bbox m w',s.x.toFixed(2),'h',s.y.toFixed(2),'d',s.z.toFixed(2),'top y',box.max.y.toFixed(2));

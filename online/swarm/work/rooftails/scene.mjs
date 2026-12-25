// Build the real district scene graph in Node with a stub canvas; count draws, instances, triangles.
const noop=()=>{}; const grad={addColorStop:noop};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient')?()=>grad:(k==='measureText')?()=>({width:10}):(k==='getImageData')?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}):noop,set:(t,k,v)=>{t[k]=v;return true;}});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx,style:{},addEventListener:noop})};
globalThis.matchMedia=()=>({matches:false}); globalThis.devicePixelRatio=1;
const G='/home/games/online/games/rooftails/src/';
const THREE=await import(import.meta.resolve?'/home/games/node_modules/three/build/three.module.js':'three');
let t=performance.now(); const {district}=await import(G+'city.js'); const R=await import(G+'render.js'); const C=await import(G+'cat.js'); const M=await import(G+'match.js'); const D=await import(G+'district.js');
console.log('three', THREE.REVISION, 'import ms', (performance.now()-t).toFixed(0));
const T3=(await import(G+'../../../../node_modules/three/build/three.module.js').catch(()=>THREE));
const scene=new T3.Scene(); t=performance.now(); const mats=district(scene); console.log('district() build ms (incl. patina+radiance bake)', (performance.now()-t).toFixed(0));
const tris=g=>(g.index?g.index.count:g.attributes.position.count)/3; const by={}; let draws=0,inst=0,tri=0,low=0;
for(const m of scene.children){draws++;inst+=m.count;const a=tris(m.geometry)*m.count;tri+=a;R.geometryDetail(m,true);const b=tris(m.geometry)*m.count;low+=b;R.geometryDetail(m,false);const k=by[m.name]??={draws:0,inst:0,tri:0};k.draws++;k.inst+=m.count;k.tri+=a;}
console.log('TOWN draws',draws,'instances',inst,'tris',tri|0,'tris reduced LOD',low|0,'decorations',mats.decorations.length); console.table(by);
// frustum-ish: how many batches/tris a spawn-view camera sees
const cam=new T3.PerspectiveCamera(54,16/9,.038,90); cam.position.set(0,1.1,12.9); cam.rotation.set(-.055,0,0,'YXZ'); cam.updateMatrixWorld(); const f=new T3.Frustum().setFromProjectionMatrix(new T3.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
let vd=0,vt=0; for(const m of scene.children) if(f.intersectsObject(m)){vd++;vt+=tris(m.geometry)*m.count;} console.log('visible from spawn: draws',vd,'tris',vt|0,'(the reflection pass repeats a similar set)');
// actor cost
for (const [name,o,dist] of [['near idle',{},false],['near flying',{flying:true,grounded:false},false],['distant',{},true]]) {
  const s=new T3.Scene(),b=new R.Batch(s,mats,true),c=Object.assign(M.player('a',true,0,true),o); b.reset(); t=performance.now(); for(let i=0;i<200;i++){b.reset();C.cat(b,c,i/60,0,dist);} const ms=(performance.now()-t)/200; let n=0,q=0; for(const m of s.children){n+=m.count;q+=tris(m.geometry)*m.count;} console.log('cat',name,'instances',n,'tris',q|0,'cpu us/frame',(ms*1000).toFixed(0));
}
console.log('live pool capacity: fur 768, decal 480, other 512; near cats that fit in fur pool:', Math.floor(768/ (()=>{const s=new T3.Scene(),b=new R.Batch(s,mats,true);C.cat(b,M.player('a',true,0,true),0,0,false);return b.parts.get('fur').mesh.count;})()));

// Isolate every prop kind of the current market: primitives, triangles, and prove it can be baked to ONE geometry with the SAME shader attributes.
const noop=()=>{}; const grad={addColorStop:noop};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:(/Gradient/.test(k))?()=>grad:noop,set:(t,k,v)=>{t[k]=v;return true;}});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx,style:{}})}; globalThis.matchMedia=()=>({matches:false}); globalThis.devicePixelRatio=1;
const G='/home/games/online/games/rooftails/src/';
const T=await import('/home/games/online/games/rooftails/node_modules/three/build/three.module.js');
const D=await import(G+'district.js'), R=await import(G+'render.js'), {district}=await import(G+'city.js');
const all=D.objects.slice(), roofs=D.roofs.splice(0), bridges=D.bridges.splice(0);
const real=R.Batch.prototype.put, end=R.Batch.prototype.end; let rec;
R.Batch.prototype.put=function(...a){ if(!this.live) rec.push(a); return real.apply(this,a); };
const run=list=>{ D.objects.length=0; D.objects.push(...list); rec=[]; district(new T.Scene()); return rec.slice(); };
const f={box:()=>new T.BoxGeometry(),tube:()=>new T.CylinderGeometry(.5,.5,1,10),cable:()=>new T.CylinderGeometry(.5,.5,1,7,1,true),drum:()=>new T.CylinderGeometry(.5,.5,1,22),orb:()=>new T.SphereGeometry(.5,12,8),leaf:()=>new T.OctahedronGeometry(.5),plane:()=>new T.PlaneGeometry(),glow:()=>new T.PlaneGeometry(),decal:()=>new T.PlaneGeometry()};
const kinds=new Map(); for(const o of all){const k=o.type+(typeof o.style==='string'?':'+o.style:o.type==='shop'?':'+o.style:''); if(!kinds.has(k)) kinds.set(k,[]); kinds.get(k).push(o);}
const rows=[]; const q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4();
// objects are drawn right after roofs+bridges (now empty), so they are the FIRST puts of a run
const cut=r=>r.findIndex(a=>a[0]==='tube'&&a[1]===-2.27&&a[2]===1.82&&a[3]===-6.5);
const base=cut(run([])); console.log('puts before objects with empty lists (must be 0):',base);
for(const [k,list] of kinds){ const r=run([list[0]]); const n=cut(r); const items=r.slice(0,n); let tri=0,vert=0; const o=list[0]; const box=new T.Box3();
  for(const [kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,light=0,tex=0,mode=0] of items){ if(typeof rx==='object') q.copy(rx); else q.setFromEuler(e.set(rx,ry,rz,'YXZ')); m.compose(new T.Vector3(x-o.x,y-o.b,z-o.z),q,new T.Vector3(w,h,d)); const g=f[kind]().applyMatrix4(m); g.computeBoundingBox(); if(kind!=='glow') box.union(g.boundingBox); tri+=(g.index?g.index.count:g.attributes.position.count)/3; vert+=g.attributes.position.count; }
  const s=box.getSize(new T.Vector3()); rows.push({kind:k,copies:list.length,primitives:n,tris:tri,verts:vert,'w x h x d':[s.x,s.y,s.z].map(v=>v.toFixed(2)).join(' x '),'collider wxhxd':[o.w,o.h,o.d].join('x')}); }
console.table(rows);

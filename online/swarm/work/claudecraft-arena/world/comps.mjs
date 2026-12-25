import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const { NodeIO } = await import(require.resolve('@gltf-transform/core').replace(/index\.cjs$|core\.cjs$/, (m)=>m));
const { ALL_EXTENSIONS } = await import(require.resolve('@gltf-transform/extensions'));
const { MeshoptDecoder } = await import(require.resolve('meshoptimizer'));
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const A='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/';
const [file, name, ...f] = process.argv.slice(2);
const root=(await io.read(A+file)).getRoot();
const node=root.listNodes().find(n=>n.getName()===name), p=node.getMesh().listPrimitives()[0];
const pos=p.getAttribute('POSITION'), idx=p.getIndices().getArray(), n=pos.getCount(), M=node.getMatrix(), v=[0,0,0];
const P=new Float32Array(n*3); for(let i=0;i<n;i++){pos.getElement(i,v);for(let k=0;k<3;k++)P[i*3+k]=M[k]*v[0]+M[4+k]*v[1]+M[8+k]*v[2]+M[12+k];}
// weld by position
const key=new Map(), rep=new Int32Array(n); for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2000)+','+Math.round(P[i*3+1]*2000)+','+Math.round(P[i*3+2]*2000);let r=key.get(k);if(r===undefined)key.set(k,r=i);rep[i]=r;}
const par=new Int32Array(n).map((_,i)=>i); const find=(a)=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;};
for(let i=0;i<n;i++)par[find(i)]=find(rep[i]);
for(let i=0;i<idx.length;i+=3){const a=find(idx[i]);par[find(idx[i+1])]=a;par[find(idx[i+2])]=a;}
const C=new Map(); const col=p.getAttribute('COLOR_0');
for(let i=0;i<idx.length;i+=3){const r=find(idx[i]);let c=C.get(r);if(!c)C.set(r,c={t:0,min:[1e9,1e9,1e9],max:[-1e9,-1e9,-1e9]});c.t++;for(let k=0;k<3;k++)for(let j=0;j<3;j++){const q=P[idx[i+k]*3+j];if(q<c.min[j])c.min[j]=q;if(q>c.max[j])c.max[j]=q;}}
const list=[...C.values()].map(c=>({t:c.t,c:c.min.map((a,k)=>+((a+c.max[k])/2).toFixed(2)),s:c.min.map((a,k)=>+(c.max[k]-a).toFixed(2))}));
console.log(name,'components',list.length);
const by=new Map(); for(const c of list){const k=c.t+' '+c.s.map(x=>x.toFixed(1)).sort().join('x');(by.get(k)??by.set(k,[]).get(k)).push(c);}
const rows=[...by].map(([k,l])=>({k,n:l.length,t:l[0].t*l.length,ex:l[0]})).sort((a,b)=>b.t-a.t).slice(0,Number(f[0]||40));
for(const r of rows)console.log(r.n+'x', r.ex.t+'tri','size',r.ex.s.join(','),'at',r.ex.c.join(','));

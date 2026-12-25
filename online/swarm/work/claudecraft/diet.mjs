import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const rq=createRequire('/home/games/package.json'); const im=n=>import(pathToFileURL(rq.resolve(n)).href);
const { NodeIO } = await im('@gltf-transform/core');
const { ALL_EXTENSIONS } = await im('@gltf-transform/extensions');
const { simplify, weld, dedup, prune, meshopt, textureCompress } = await im('@gltf-transform/functions');
const { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } = await im('meshoptimizer');
const sharp=(await im('sharp')).default; import fs from 'node:fs';
sharp.concurrency(2);
const R='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/'; const O='/tmp/claude-0/s/473610495019/scratchpad/work/claudecraft/diet/';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const tris=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0)|0;
const jobs=[['characters/orc-warrior/rigged.glb',0.22,0.02,1024],['characters/orc-warrior/weapon_r.glb',0.35,0.02,512],['world/arena.glb',0.18,0.004,0],['world/land.glb',0.15,0.01,0],['world2/arena.glb',0.15,0.004,0],['world2/land.glb',0.25,0.01,0]];
for(const [f,ratio,err,tex] of jobs){ const t0=Date.now(); try{ const doc=await io.read(R+f); const a=tris(doc); const tr=[dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:err,lockBorder:false}),prune()]; if(tex) tr.push(textureCompress({encoder:sharp,targetFormat:'webp',resize:[tex,tex],quality:80})); tr.push(meshopt({encoder:MeshoptEncoder,level:'high'})); await doc.transform(...tr); const out=await io.writeBinary(doc); const name=f.replace(/\//g,'_'); fs.writeFileSync(O+name,out); console.log(f,(fs.statSync(R+f).size/1048576).toFixed(2)+'MB',a+' tris ->',(out.byteLength/1048576).toFixed(2)+'MB',tris(doc)+' tris',Date.now()-t0+'ms'); }catch(e){console.log(f,'ERR',e.message.slice(0,200))} }
const T=[['world/tex/sky.webp',4096,72],['world/tex/wood_n.webp',1024,78],['world/tex/wood_c.webp',1024,78],['world/tex/trim_n.webp',1024,78],['world/tex/lm_static.webp',0,72],['world/tex/pillar_c.webp',1024,78],['world2/tex/gulv.webp',2048,74],['world2/tex/mur_n.webp',1024,78],['world2/tex/fjell.webp',2048,72],['world2/tex/sky.webp',4096,72],['world2/tex/lm_static.webp',0,72],['world2/tex/statue_c.webp',1024,78],['puff-CPewNt-0.webp',1024,75],['ground-XgjqzKXp.webp',1024,75],['shapes--BvbayKM.webp',1024,75],['circles-BpHMkSTA.webp',1024,75]];
for(const [f,w,q] of T){ const m=await sharp(R+f).metadata(); let s=sharp(R+f); if(w&&m.width>w) s=s.resize({width:w}); const b=await s.webp({quality:q,alphaQuality:80,effort:4}).toBuffer(); console.log(f,m.width+'x'+m.height,(fs.statSync(R+f).size/1024|0)+'K ->',(b.length/1024|0)+'K'); }

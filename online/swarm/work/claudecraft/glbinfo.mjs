import fs from 'node:fs'; import path from 'node:path'; import sharp from '/home/games/node_modules/sharp/lib/index.js';
const R='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/';
const files=[]; const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f); fs.statSync(p).isDirectory()?walk(p):p.endsWith('.glb')&&files.push(p);}}; walk(R);
for(const f of files){ const b=fs.readFileSync(f); const jl=b.readUInt32LE(12); const j=JSON.parse(b.subarray(20,20+jl).toString()); const bs=20+jl+8;
 let tris=0,verts=0,prims=0; for(const m of j.meshes||[]) for(const p of m.primitives){prims++; if(p.indices!=null) tris+=j.accessors[p.indices].count/3; verts+=j.accessors[p.attributes.POSITION].count;}
 const imgs=[]; for(const im of j.images||[]){ const bv=j.bufferViews[im.bufferView]; const d=b.subarray(bs+(bv.byteOffset||0),bs+(bv.byteOffset||0)+bv.byteLength); let meta={}; try{meta=await sharp(d).metadata()}catch(e){meta={format:im.mimeType}} imgs.push(`${im.name||''}:${meta.width}x${meta.height}/${meta.format}/${(bv.byteLength/1024)|0}K`);}
 const imgBytes=(j.images||[]).reduce((s,im)=>s+j.bufferViews[im.bufferView].byteLength,0);
 console.log(`${path.relative(R,f)} ${(b.length/1048576).toFixed(2)}MB geo=${((b.length-imgBytes)/1024|0)}K nodes=${j.nodes?.length} meshes=${j.meshes?.length} prims=${prims} mats=${j.materials?.length||0} tris=${tris|0} verts=${verts} skins=${j.skins?.length||0} joints=${j.skins?.[0]?.joints.length||0} anims=${j.animations?.length||0} ext=${(j.extensionsUsed||[]).join(',')}\n     imgs: ${imgs.join(' ')}`);
 if(/arena\.glb|land\.glb|traer/.test(f)) console.log('     nodes:', (j.nodes||[]).map(n=>n.name).slice(0,70).join(' | '));
}

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
const src='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/rim-rush/lineups/nba/';
const list=['bos/derrick-white','bos/jayson-tatum','okc/chet-holmgren','okc/shai-gilgeous-alexander','sas/dylan-harper','sas/victor-wembanyama'];
for(const n of list){
  const t=readFileSync(src+n+'.js','utf8');
  const keys=[...t.matchAll(/dataset\.([a-zA-Z]+)\s*=\s*'data:([a-z\-\/0-9]+);base64,/g)].map(m=>[m[1],m[2],m.index]);
  console.log('\n==',n,JSON.stringify(keys));
  const m=t.match(/dataset\.rig='data:model\/gltf-binary;base64,([A-Za-z0-9+/=]+)'/);
  const buf=Buffer.from(m[1],'base64');
  const out='glb/'+basename(n)+'.glb';
  writeFileSync(out,buf);
  const jl=buf.readUInt32LE(12); const j=JSON.parse(buf.subarray(20,20+jl).toString('utf8'));
  const bin=buf.subarray(20+jl+8);
  console.log('bytes',buf.length,'json',jl,'keys',Object.keys(j).join(','));
  console.log('nodes',j.nodes.length,'meshes',j.meshes.map(m=>m.name+':'+m.primitives.map(p=>Object.keys(p.attributes).join('+')+' v'+j.accessors[p.attributes.POSITION].count+' i'+(j.accessors[p.indices]?.count)+' mat'+p.material)).join(' | '));
  console.log('skins',j.skins?.map(s=>s.joints.length),'anims',(j.animations||[]).map(a=>a.name+':'+a.channels.length).slice(0,30));
  console.log('materials',JSON.stringify(j.materials)?.slice(0,900));
  console.log('ext',j.extensionsUsed,j.extensionsRequired);
  (j.images||[]).forEach((im,i)=>{const bv=j.bufferViews[im.bufferView];const b=bin.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength);const f='glb/'+basename(n)+'-'+i+'.'+(im.mimeType.split('/')[1]);writeFileSync(f,b);console.log('image',i,im.name,im.mimeType,b.length,f)});
  if(n.includes('shai')){console.log(j.nodes.map((x,i)=>i+':'+x.name+(x.children?'>'+x.children.join(','):'')).join('  '));}
}

import fs from 'node:fs';
const R='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/';
const sk=JSON.parse(fs.readFileSync(R+'anims/skeletons.json','utf8'));
const an=JSON.parse(fs.readFileSync(R+'anims/anims.json','utf8'));
for(const c of Object.keys(sk)){
  const b=fs.readFileSync(R+'characters/'+c+'/rigged.glb'); const jl=b.readUInt32LE(12); const j=JSON.parse(b.subarray(20,20+jl).toString());
  const joints=j.skins[0].joints.map(i=>j.nodes[i].name); const names=sk[c].nodes.map(n=>n.name);
  const missing=joints.filter(n=>!names.includes(n)); const extra=names.filter(n=>!joints.includes(n));
  console.log(c,'h',sk[c].h,'skel',names.length,'joints',joints.length,'missing',missing.length,missing.slice(0,5).join(','),'| extra',extra.join(','));
  console.log('   non-animated:',names.slice(42).join(' '));
  console.log('   mats',JSON.stringify(j.materials.map(m=>({n:m.name,ds:m.doubleSided,a:m.alphaMode,mr:m.pbrMetallicRoughness&&{m:m.pbrMetallicRoughness.metallicFactor,r:m.pbrMetallicRoughness.roughnessFactor},e:m.emissiveFactor,nt:!!m.normalTexture,et:!!m.emissiveTexture,ot:!!m.occlusionTexture}))));
  console.log('   springs keys', Object.keys(sk[c]).join(','));
}
const clips=Object.entries(an.clips); const by={}; for(const [n,c] of clips){const [k,a]=n.split('/'); (by[k]??=[]).push(a+(c.loop?'~':'')+(c.hitAt!==undefined?'@'+c.hitAt:'')+'('+c.dur+')');}
for(const k in by) console.log('\n'+k+' '+by[k].length+': '+by[k].join(' '));

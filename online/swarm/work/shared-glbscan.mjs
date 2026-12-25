import { readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const byGame = {};
function walk(d, game){
  for (const e of readdirSync(d,{withFileTypes:true})) {
    const p = join(d,e.name);
    if (e.isDirectory()) walk(p, game ?? e.name);
    else {
      const ext = e.name.split('.').pop().toLowerCase();
      const g = byGame[game] ??= {files:{}, ext:{}, glb:0, bytes:0};
      g.files[ext] = (g.files[ext]||0)+1;
      if (ext==='glb') {
        const fd = openSync(p,'r'); const h = Buffer.alloc(20); readSync(fd,h,0,20,0);
        const len = h.readUInt32LE(12); const j = Buffer.alloc(len); readSync(fd,j,0,len,20); closeSync(fd);
        try { const json = JSON.parse(j.toString('utf8'));
          for (const x of json.extensionsUsed||[]) g.ext[x]=(g.ext[x]||0)+1;
          for (const im of json.images||[]) g.ext['img:'+(im.mimeType||im.uri)]=(g.ext['img:'+(im.mimeType||im.uri)]||0)+1;
          if ((json.skins||[]).length) g.skinned=(g.skinned||0)+1;
          if ((json.animations||[]).length) g.animated=(g.animated||0)+1;
        } catch(e) { g.bad=(g.bad||0)+1 }
        g.glb++; g.bytes+=statSync(p).size;
      }
    }
  }
}
walk(root);
for (const [k,g] of Object.entries(byGame)) if (g.glb || g.files.ktx2 || g.files.hdr) console.log(k, JSON.stringify(g));

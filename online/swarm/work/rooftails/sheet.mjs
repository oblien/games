import { createRequire } from 'node:module';
const require = createRequire('/home/games/');
const sharp = require('sharp');
const A='/home/games/online/games/rooftails/art/', S='/tmp/claude-0/s/473610495019/scratchpad/ref/games/screenshots/';
async function info(p){const m=await sharp(p).metadata();return `${p.split('/').pop()} ${m.width}x${m.height}`;}
for (const f of ['cover','hiding','landscape','lantern','mobile','online','party','rounds']) console.log(await info(A+f+'.jpg'));
for (const f of ['katun-3d','odbrana-3d','posljednji-junak-3d']) console.log(await info(S+f+'.jpg'));
async function sheet(files,out,w,h,cols){
  const tiles=await Promise.all(files.map(f=>sharp(f).resize(w,h,{fit:'contain',background:'#222'}).toBuffer()));
  const rows=Math.ceil(files.length/cols);
  await sharp({create:{width:w*cols,height:h*rows,channels:3,background:'#111'}}).composite(tiles.map((input,i)=>({input,left:(i%cols)*w,top:Math.floor(i/cols)*h}))).jpeg({quality:88}).toFile(out);
}
await sheet(['cover','party','hiding','online','lantern','rounds','landscape','mobile'].map(f=>A+f+'.jpg'),'captures.jpg',800,450,2);
await sheet(['katun-3d','odbrana-3d','posljednji-junak-3d'].map(f=>S+f+'.jpg'),'refs.jpg',1200,750,1);

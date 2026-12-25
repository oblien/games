import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
const [out, w, h, ...files] = process.argv.slice(2);
const comps=[];let i=0;const W=Number(w),H=Number(h),cols=Math.min(files.length, Math.floor(1500/W)||1);
for(const f of files){comps.push({input:await sharp(f).removeAlpha().resize(W,H,{fit:'inside'}).toColourspace('srgb').toBuffer(),left:(i%cols)*(W+4),top:((i/cols)|0)*(H+4)});i++;}
await sharp({create:{width:cols*(W+4),height:Math.ceil(files.length/cols)*(H+4),channels:3,background:'#333'}}).composite(comps).jpeg({quality:86}).toFile(out);

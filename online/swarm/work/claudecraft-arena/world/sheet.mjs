import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
const A='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/';
const items=[['world/tex/sky',0],['world/tex/moon',0],['world/tex/ground_mask',0],['world/tex/land_light',0],['world/tex/leaves',0],['world/tex/lm_ground',0],['world/tex/lm_static',0],['world/tex/banner_red',0],
['world2/tex/sky',0],['world2/tex/fjell',0],['world2/tex/gulv',0],['world2/tex/gulv_maske',0],['world2/tex/fane',0],['world2/tex/lm_ground',0],['world2/tex/lm_static',0],['world2/tex/snow_n',0]];
const comps=[];let i=0;
for(const [f] of items){const m=await sharp(A+f+'.webp').metadata();console.log(f,m.width,m.height,m.channels);
const buf=await sharp(A+f+'.webp').removeAlpha().resize(360,260,{fit:'inside'}).toBuffer();comps.push({input:buf,left:(i%4)*365,top:((i/4)|0)*265});i++;}
await sharp({create:{width:1460,height:1060,channels:3,background:'#333'}}).composite(comps).jpeg({quality:85}).toFile('sheet.jpg');

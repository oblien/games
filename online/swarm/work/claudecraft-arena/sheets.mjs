import sharp from '/home/games/node_modules/sharp/lib/index.js';
const dir='/home/games/online/games/claudecraft-arena/art/export/fx/';
for (const n of ['shapes','puff','ground','circles','noise']) {
  const m = await sharp(dir+n+'.webp').metadata();
  console.log(n, m.width, m.height, m.channels, m.hasAlpha);
  // rgb as is on black
  const { data, info } = await sharp(dir+n+'.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const min=[255,255,255,255],max=[0,0,0,0],sum=[0,0,0,0];
  for (let i=0;i<data.length;i+=4) for (let c=0;c<4;c++){min[c]=Math.min(min[c],data[i+c]);max[c]=Math.max(max[c],data[i+c]);sum[c]+=data[i+c];}
  console.log('  min',min,'max',max,'mean',sum.map(s=>(s/(data.length/4)).toFixed(1)));
}

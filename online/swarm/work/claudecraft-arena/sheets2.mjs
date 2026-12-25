import sharp from '/home/games/node_modules/sharp/lib/index.js';
const dir='/home/games/online/games/claudecraft-arena/art/export/fx/';
const out='/tmp/claude-0/s/473610495019/scratchpad/work/claudecraft-arena/';
async function chan(n, w) {
  const src = sharp(dir+n+'.webp').ensureAlpha();
  const { data, info } = await src.raw().toBuffer({resolveWithObject:true});
  const W=info.width,H=info.height; const parts=[];
  const nch = n==='puff'?4:3;
  const big=Buffer.alloc(W*nch*H);
  for (let c=0;c<nch;c++) for(let y=0;y<H;y++) for(let x=0;x<W;x++) big[y*W*nch+c*W+x]=data[(y*W+x)*4+c];
  await sharp(big,{raw:{width:W*nch,height:H,channels:1}}).resize({width:w}).jpeg({quality:82}).toFile(out+'sheet-'+n+'.jpg');
}
await chan('shapes',1800); await chan('ground',1500); await chan('circles',1500); await chan('puff',2000); await chan('noise',1200);

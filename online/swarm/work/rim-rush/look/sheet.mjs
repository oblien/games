import sharp from 'sharp';
const A='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/rim-rush/assets/';
for (const f of ['title-A4Vem5HW.webp','roster-BdGaZYYX.webp','poster-BSHOreTb.webp','matchup-DWMrowYD.webp','deck-K4tQp_d2.webp','badges-D91Vk6yz.webp','heads-CTW2GxHg.webp','profiles-DZzOPfsj.png','control-icons-DT0tMFaZ.png','eyes-CYEKsh90.png','cotton-i9sy-MtN.webp']) {
  const m = await sharp(A+f).metadata(); console.log(f, m.width, m.height, m.channels, m.hasAlpha);
}
const pic = async (f, w, h) => sharp(A+f).resize(w, h, { fit: 'contain', background: '#223' }).flatten({ background: '#223' }).toBuffer();
const comp = [];
let x=0,y=0; const cells=[['title-A4Vem5HW.webp',800,500],['roster-BdGaZYYX.webp',800,500],['poster-BSHOreTb.webp',800,500],['matchup-DWMrowYD.webp',800,500]];
for (let i=0;i<cells.length;i++){ const [f,w,h]=cells[i]; comp.push({ input: await pic(f,w,h), left:(i%2)*800, top:Math.floor(i/2)*500 }); }
await sharp({ create:{ width:1600, height:1000, channels:3, background:'#223' } }).composite(comp).jpeg({quality:80}).toFile('art1.jpg');
const cells2=[['deck-K4tQp_d2.webp',800,500],['badges-D91Vk6yz.webp',800,500],['heads-CTW2GxHg.webp',800,500],['eyes-CYEKsh90.png',400,250],['profiles-DZzOPfsj.png',400,250]]; const c2=[]; const pos=[[0,0],[800,0],[0,500],[800,500],[1200,500]];
for (let i=0;i<cells2.length;i++){ const [f,w,h]=cells2[i]; c2.push({ input: await pic(f,w,h), left:pos[i][0], top:pos[i][1] }); }
await sharp({ create:{ width:1600, height:1000, channels:3, background:'#223' } }).composite(c2).jpeg({quality:80}).toFile('art2.jpg');

import sharp from '/home/games/node_modules/sharp/lib/index.js';
const imgs = await Promise.all(['kira','nova','zane'].map(n => sharp(n + '_tex0.jpg').resize(640,640).toBuffer()));
await sharp({create:{width:1920,height:640,channels:3,background:'#000'}}).composite(imgs.map((input,i)=>({input,left:i*640,top:0}))).jpeg({quality:85}).toFile('textures.jpg');

import { createRequire } from 'node:module';
const require = createRequire('/home/games/');
const sharp = require('sharp');
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/assets/';
const G = '/home/games/online/games/league-of-football/art/export/ui/';
const items = [['hud_scoreboard.webp'], ['hud_player_plate.webp'], ['hud_hex_socket.webp'], ['hud_ult_medallion.webp']];
let y = 0; const comp = [];
for (const [f] of items) { const m = await sharp(A + f).metadata(); console.log(f, m.width, m.height, m.hasAlpha); comp.push({ input: await sharp(A + f).png().toBuffer(), left: 20, top: y + 10 }); y += m.height + 20; }
let x = 900, yy = 10;
for (const f of ['face_kira.webp', 'face_nova.webp', 'face_zane.webp']) { const m = await sharp(G + f).metadata(); console.log(f, m.width, m.height, m.hasAlpha); comp.push({ input: await sharp(G + f).png().toBuffer(), left: x, top: yy }); yy += m.height + 10; }
for (const f of ['poster_kira.jpg', 'poster_nova.jpg', 'poster_zane.jpg', 'loading_cover.jpg']) { const m = await sharp(A + f).metadata(); console.log(f, m.width, m.height); }
await sharp({ create: { width: 1400, height: Math.max(y, yy) + 20, channels: 4, background: '#3a5a7a' } }).composite(comp).png().toFile('/tmp/claude-0/s/473610495019/scratchpad/work/league-of-football/ui/hud-sheet.png');

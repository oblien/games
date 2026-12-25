import sharp from '/home/games/node_modules/sharp/lib/index.js';
const A='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/assets/';
for (const n of ['hud_scoreboard.webp','hud_player_plate.webp','hud_hex_socket.webp','hud_ult_medallion.webp']) { const m=await sharp(A+n).metadata(); console.log(n,m.width,m.height,m.hasAlpha); }

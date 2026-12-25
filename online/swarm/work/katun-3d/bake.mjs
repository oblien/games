import { createGround } from '/home/games/online/games/katun-3d/src/sim/ground.js';
import { createField } from '/home/games/online/games/katun-3d/src/world/field.js';
for (const id of ['kuci','durmitor','kuci']) { const g=createGround(id), f=createField(g); const c=process.cpuUsage(); f.bake(); console.log(id, Math.round(process.cpuUsage(c).user/1000)+' ms cpu'); }

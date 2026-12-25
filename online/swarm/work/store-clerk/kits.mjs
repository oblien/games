import * as h from '/home/games/online/games/store-clerk/src/view/people/hats.js';
import * as d from '/home/games/online/games/store-clerk/src/view/people/doll.js';
try { const b=h.bakeHats(); console.log(JSON.stringify(b.used), b.width, b.height); } catch (e) { console.log(e.message); }
for (const k of ['clerkKit','shopperKit','thiefKit','bossKit','henKit','goatKit','raccoonKit','gooseKit','cartKit','shadowKit']) { const kit=d[k](); console.log(k, 'tris', kit.triangles, 'verts', kit.p.length/3, kit.p.some(v=>!Number.isFinite(v)), kit.n.some(v=>!Number.isFinite(v))); }

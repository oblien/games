// slots per product and how many are filled right after populate(), day 1 and day 6. Also: what happens to the task of an evicted spill
import { boot } from './boot.mjs';
await boot(); const G = globalThis.window.__game, g = G.game;
const count = (label) => { let n = 0, f = 0; const row = []; for (const k in g.slots) { const s = g.slots[k], filled = G.items.filter(i => i.home && s.includes(i.home)).length; n += s.length; f += filled; row.push(`${k} ${filled}/${s.length}`); } console.log(label, 'filled/slots', f + '/' + n, '|', row.join(', ')); };
count('boot'); G.startRun({ day: 1 }); count('startRun day ' + g.day);
g.day = 6; G.startRun({ day: 6 }); count('startRun day ' + g.day);

import { openParty, pilot } from '/home/games/online/games/mosslight/test/harness.mjs';
import { setTempo } from '/home/games/online/games/mosslight/src/core/tempo.js';
setTempo(+process.argv[2] || 0.2);
const party = openParty({ people: 3, seed: 5 }); await party.run(1.5); party.players.forEach((p) => (p.drive = pilot));
party.host.act('start', {});
const t0 = Date.now(); let last = '', left = false, tick = 0;
const ok = await party.until(() => {
  const f = party.host.frame.fest, k = f.phase + ' ' + f.no + ' ' + f.plan.join();
  if (k !== last || ++tick % 300 === 0) { console.log(((Date.now() - t0) / 1000).toFixed(1), 'real |', (party.clock / 1000).toFixed(1), 's', k, 'actors', party.host.frame.actors.length, 'left', f.t1 ? ((f.t1 - party.host.frame.now) / 1000).toFixed(1) : '-'); last = k; }
  if (!left && f.phase === 'play' && f.no === 1) { left = true; const p = party.players[2]; p.gone = true; party.room.leave(p.game); console.log('left'); }
  return f.phase === 'results' || Date.now() - t0 > 90000;
}, 200);
console.log(ok, JSON.stringify(party.host.frame.fest).slice(0, 600)); for (const q of Object.values(party.sim().s.seats)) console.log(q.i, q.name, q.local, q.glow);
try { party.clean(); } catch (e) { console.log(e.stack); }
process.exit(0);

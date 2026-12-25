import { performance } from 'node:perf_hooks';
let t0 = performance.now();
const deck = await import('../copy/src/deck.js'); const tDeck = performance.now() - t0;
const { conductor } = await import('../copy/src/rules.js');
const { stations, spawns, rooms, corridors, furniture, hatches } = await import('../copy/src/layout.js');
const { encode } = await import('../copy/src/frames.js');
console.log('deck import (nav graph build) ms', tDeck.toFixed(1), 'props', deck.props.length, 'rooms', rooms.length, 'corridors', corridors.length, 'furniture', furniture.length);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const ids = Array.from({ length: 8 }, (_, i) => 'seat000' + i);
const sim = conductor({ random: rnd, stamp: () => 'tok' + Math.floor(rnd() * 1e9) });
sim.update({ host: ids[0], players: ids, reserved: ids });
sim.command(ids[0], [sim.state.token, 'begin']); sim.tick(3);
let ser = 0; const go = () => ids.forEach((id, i) => { const s = stations[Math.floor(rnd() * 8)]; sim.command(id, [sim.state.token, 'go', s.x, s.y, ++ser]); });
let a = performance.now(); for (let i = 0; i < 200; i++) go(); console.log('route+go ms each', ((performance.now() - a) / 1600).toFixed(3));
a = performance.now(); let n = 0; for (let k = 0; k < 40; k++) { go(); for (let i = 0; i < 50; i++) { sim.tick(0.05); n++; if (sim.state.phase !== 'play') break; } if (sim.state.phase !== 'play') { sim.command(ids[0], [sim.state.token, 'begin']); sim.tick(3); } }
console.log('tick(50ms) 8 walkers incl. 1 go/seat/2.5s: ms', ((performance.now() - a) / n).toFixed(4));
go(); sim.tick(0.3);
a = performance.now(); let bytes = 0; for (let k = 0; k < 500; k++) for (const id of ids) bytes = Math.max(bytes, JSON.stringify(sim.snapshot(id)).length); console.log('snapshot+JSON per seat ms', ((performance.now() - a) / 4000).toFixed(4), 'max view bytes', bytes);
const v = sim.snapshot(ids[1]); const f1 = encode(v, null, 0); const f2 = encode({ ...v, time: v.time + 50 }, { key: f1.key, moving: f1.moving, next: 1e9 }, 1);
console.log('full view bytes', JSON.stringify(f1.packet).length, 'motion packet bytes', JSON.stringify(f2.packet).length, 'visible', v.players.filter((p) => p.x != null).length);
console.log('checkpoint bytes (JSON)', JSON.stringify(sim.checkpoint()).length, 'contains killer in clear:', 'killer' in sim.checkpoint().game);
// line of sight / visibility cost
a = performance.now(); let hits = 0; for (let k = 0; k < 20000; k++) hits += deck.openLine(spawns[k % 8], stations[(k * 3) % 8], true); console.log('openLine us', (((performance.now() - a) / 20000) * 1000).toFixed(2));

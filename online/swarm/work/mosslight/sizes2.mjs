import { openParty, pilot } from '/home/games/online/games/mosslight/test/harness.mjs';
const party = openParty({ people: 8 }); await party.run(1.5); party.players.forEach((p) => (p.drive = pilot));
party.host.act('ring', { event: 'hotduck' }); await party.until(() => party.host.frame.fest?.phase === 'play', 20); await party.run(4);
const sim = party.host.session.sim, c = sim.checkpoint(), J = (v) => Buffer.byteLength(JSON.stringify(v));
console.log('checkpoint', J(c), 'world', J(c.w), 'fest', J(c.f), 'people', J(c.p));
const sh = sim.shared(); for (const k in sh) console.log('shared', k, sh[k] ? J(sh[k]) : 0);
const k = party.room.counters, b = { ...k }, t = party.clock; await party.run(10); console.log('motion/s', (k.signals - b.signals) / 10, 'events/s', (k.events - b.events) / 10, 'max signal', k.maxSignal, JSON.stringify(k).slice(0, 400));
process.exit(0);

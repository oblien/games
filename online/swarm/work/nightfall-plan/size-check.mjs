import { createRules } from '/home/games/online/games/nightfall/src/sim/conductor.js';
import { squeeze } from '/home/games/online/games/nightfall/src/net/seal.js';
import { encodeView } from '/home/games/online/games/nightfall/src/net/protocol.js';
let worst = 0, pj = 0, op = 0, sh = {}, vw = [0, 0, 0], n = 0, sec = 0, shTot = 0, step = 0, steps = 0;
for (const seed of [21, 22, 23]) {
  const rules = createRules({ seed }), seats = Array.from({ length: 10 }, (_, i) => ({ id: 'aaaaaaaaaaaaaaaaaa' + String(i).padStart(2, '0'), index: i, name: 'Player name ' + i, isBot: false, isHost: !i, connected: true, owner: null }));
  const ctx = { time: 1000, seats, solo: false, seat: (id) => seats.find((s) => s.id === id), save() {}, broadcast() {}, send() {} };
  const s = rules.init(ctx);
  seats.forEach((p) => rules.join(s, p, ctx)); Object.assign(s.lobby.opts, { bots: 10, map: 'any' });
  seats.slice(1).forEach((p) => rules.action(s, p, 'ready', { ready: true }, ctx)); rules.action(s, seats[0], 'start', {}, ctx);
  for (let k = 0; k < 30 * 600 && s.lobby.phase !== 'results'; k++) {
    ctx.time += 1000 / 30; const t = performance.now(); rules.step(s, 1 / 30, ctx); step += performance.now() - t; steps++;
    for (const a of s.actors) if (a?.seat && s.round.phase !== 'lobby') a.late = Infinity;
    if (k % 3 === 0 && s.lobby.phase === 'play') for (const p of seats) { const b = encodeView(rules.view(s, p.id)).length; vw[0] = Math.max(vw[0], b); vw[1] += b; vw[2]++; }
    if (k % 60 === 0) {
      const p = rules.pack(s), z = squeeze(p).length; pj = Math.max(pj, JSON.stringify(p).length); worst = Math.max(worst, z); op = Math.max(op, JSON.stringify(rules.open(s)).length);
      const x = rules.shared(s); for (const [key, v] of Object.entries(x)) sh[key] = Math.max(sh[key] ?? 0, JSON.stringify(v).length); shTot = Math.max(shTot, JSON.stringify(x).length);
    }
  }
  console.log(seed, s.round.map, s.win, 'mine max', Math.max(...seats.map((p) => JSON.stringify(rules.mine(s, p.id)).length)));
}
console.log({ packedJson: pj, sealedText: worst, openPart: op, checkpointTotal: worst + op, sharedMax: sh, sharedTotal: shTot, viewMax: vw[0], viewMean: +(vw[1] / vw[2]).toFixed(1), stepMs: +(step / steps).toFixed(3) });

import { CFG } from '/home/games/online/games/archery/src/config.js';
import { duel } from '/home/games/online/games/archery/test/fair.test.mjs';
for (const rew of [250, 320, 400]) { CFG.FAIR.REWIND_MAX = rew; CFG.FAIR.CLAIM_MAX = 400;
  for (const [latency, jitter] of [[40, 10], [80, 20], [110, 25]]) {
    const sum = { shots: 0, saw: 0, agreed: 0, extra: 0, refused: 0, dodged: 0 };
    for (const seed of [5, 6, 7]) { const r = await duel({ latency, jitter, seed }); for (const k in sum) sum[k] += r[k]; }
    console.log('rewind', rew, 'one way', latency, '+-', jitter, JSON.stringify(sum), (100 * sum.agreed / sum.saw).toFixed(0) + ' %');
  } }
process.exit(0);

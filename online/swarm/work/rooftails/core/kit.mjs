import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createNet } from '/home/games/online/shared/net.js';
import { createRules, createClient } from '/home/games/online/games/rooftails/src/core/index.js';
import { createQa } from '/home/games/online/games/rooftails/src/core/qa.js';
import greybox from '/home/games/online/games/rooftails/src/worlds/greybox/index.js';
export const about = { worlds: { greybox }, playable: ['greybox'], defaultWorld: 'greybox' };
export function sit(room, game) {
  const client = createClient(about), rules = createRules(about), net = createNet(game, { ...rules, ...client.handlers });
  client.bind(net, game);
  room.attach(game, net.handlers);
  return { net, client, rules, game, qa: createQa(net, client), controls: {}, frame: null, events: [] };
}
export async function play(room, list, ms, each) {
  for (let t = 0; t < ms; t += 16) {
    for (const p of list) {
      p.frame = p.client.update(0.016, typeof p.controls === 'function' ? p.controls(p) : p.controls, { portrait: false });
      for (const e of p.frame.events) p.events.push(e);
      p.controls = typeof p.controls === 'function' ? p.controls : { move: p.controls.move, run: p.controls.run };
    }
    if (each && (await each(t)) === false) return;
    await room.advance(16);
  }
}
export { fakeRoom };

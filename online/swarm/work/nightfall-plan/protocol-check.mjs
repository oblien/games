import * as P from '/home/games/online/games/nightfall/src/net/protocol.js';
import { newKeys, readKeys } from '/home/games/online/games/nightfall/src/net/seal.js';
const rnd = Math.random, ri = (n) => Math.floor(rnd() * n);
const V = (actors, bodies, things, fx, extra) => ({ me: { x: rnd() * 60, y: rnd() * 44, warp: 5, speed: 4.3, status: 9000, pose: 31, face: 11, flags: 9, work: 6, kill: 12.2, kit: 30, kit2: 0, sabo: 0, slam: 25, target: 3, hold: 7, hatch: -1, eye: 2 },
  actors: Array.from({ length: actors }, (_, k) => ({ h: k === 0 ? 17 : k, i: k === 0 ? 4 : k, x: rnd() * 60, y: rnd() * 44, facing: rnd() * 6 - 3, pose: ri(32), face: ri(12), flags: ri(16), work: ri(8) })),
  bodies: Array.from({ length: bodies }, (_, i) => ({ i, x: rnd() * 60, y: rnd() * 44 })), things: Array.from({ length: things }, (_, id) => ({ kind: P.THINGS[ri(16)], id, x: rnd() * 60, y: rnd() * 44, a: ri(32) })),
  fx: Array.from({ length: fx }, (_, n) => ({ n, kind: P.FX[ri(32)], x: rnd() * 60, y: rnd() * 44, i: -1 })), heads: extra ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : null, motes: extra ? 0xabcdef : null, duo: extra ? [1, 2, 3, 255] : null });
for (const [name, args] of Object.entries({ quiet: [0, 0, 0, 0], typical: [3, 0, 1, 0], busy: [6, 1, 4, 3], crowd: [9, 2, 4, 3, true], worst: [15, 9, 15, 7, true] })) {
  const v = V(...args), bytes = P.encodeView(v), back = P.decodeView(bytes);
  const keys = Array.from({ length: 9 }, () => readKeys(newKeys()));
  const text = P.sealViews(keys.map((k, n) => ({ index: n + 1, key: k.down, body: bytes })), 123456);
  const opened = P.openView(text, 5, keys[4].down);
  console.log(name.padEnd(8), 'section', bytes.length, 'bytes, 9 guests', text.length, 'characters, actors kept', back.actors.length + '/' + v.actors.length, 'same', JSON.stringify(opened) === JSON.stringify(back), 'peek with other key', P.openView(text, 5, keys[3].down));
}
const i = { x: 12.3, y: 40.1, facing: -1.2, go: 1, warp: 6, hold: true, sx: -0.5, sy: 1 }, k = readKeys(newKeys());
const t = P.sealInput(i, k.up, 77); console.log('input', t.length, JSON.stringify(P.openInput(t, k.up)));

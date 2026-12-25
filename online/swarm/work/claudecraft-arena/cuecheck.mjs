const root='/home/games/online/games/claudecraft-arena/';
const { createMockSession } = await import(root+'src/dev/mock.js');
const { cues } = await import(root+'src/sound/map.js');
const { EVENTS } = await import(root+'src/protocol.js');
const session = createMockSession({ settings: {} });
let n=0;
session.onEvent((e, frame) => { for (const c of cues(e, frame)) { const p = Array.isArray(c.at) ? c.at : c.at == null ? [0] : (() => { const u = frame.units[c.at]; return u?.on ? [u.x, u.y, u.z] : [0]; })(); n++; if (![c.v, c.r, c.d, ...p].every(Number.isFinite)) console.log(e.name, c.s, c.v, c.r, c.d, p); } });
for (let i = 0; i < 200; i++) session.update(1/60);
for (const name of Object.keys(EVENTS)) { for (let i = 0; i < 6; i++) session.update(1/60); session.demo.fire(name, { by: 0, to: 1, what: 'warrior.strike', amount: 120, ms: 400, x: 1, z: 1, vx: 6, vz: 3, on: 1, ok: 1, mark: 'cracked', owner: 2, r: 3 }); }
console.log('cues', n);

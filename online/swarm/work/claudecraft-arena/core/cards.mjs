// Direct measurement of the cards that showed no effect in the test
import { fight, match, named, press, run, tick } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
const scene = (boons, cls = 'warrior', spots = [[0, 0, 0], [-24, 10], [0, 2.4, Math.PI], [0, 9, Math.PI]], other = 'paladin') => fight(match([[cls, 'mage'], [other, 'mage']], { boons: [[boons, []], [[], []]], seed: 4 }), spots);
const both = (id, fn, ...more) => console.log(id.padEnd(12), JSON.stringify(fn(scene([], ...more))), '->', JSON.stringify(fn(scene([id], ...more))));
const R = (g) => g.sim.rules;
both('boots', (g) => { R(g).knock(g.S, 2, 0, 0, -1, 6); run(g, 1); return +g.S.slots[0].body.z.toFixed(2); });
both('boots', (g) => { Object.assign(g.S.slots[0].body, { x: 0, z: -17 }); R(g).knock(g.S, 2, 0, 0, -1, 6); run(g, 1); return [named(g, 'bonk').length, g.S.slots[0].hpMax - g.S.slots[0].hp]; });
both('loudmouth', (g) => { press(g, 2, 'big', {}); run(g, 0.4); const w = press(g, 0, 'hush', { target: 2, yaw: 0 }); run(g, 1); return [w, named(g, 'hush').map((e) => e.ok), g.S.slots[2].hpMax - g.S.slots[2].hp, +g.S.slots[2].body.z.toFixed(1)]; });
both('doubledash', (g) => { const a = press(g, 0, 'dash', { x: 1 }); run(g, 0.7); const spare = g.S.slots[0].spare, b = press(g, 0, 'dash', { x: -1 }); run(g, 0.7); const c = press(g, 0, 'dash', { x: 1 }); return [a, spare, b, c, g.S.slots[0].boons]; });
both('lunch', (g) => { const u = g.S.slots[0]; u.hp = u.hpMax * 0.35; R(g).hurt(g.S, 2, 0, 200, 'paladin.strike'); const at = u.hp; run(g, 4); return [Math.round(at), Math.round(u.hp)]; });
both('grudge', (g) => { g.S.slots[0].grudge = 2; R(g).hurt(g.S, 0, 2, 100, 'warrior.mark'); return g.S.slots[2].hpMax - g.S.slots[2].hp; });
both('fork', (g) => { run(g, 4, (s) => (s === 0 ? { x: 0, z: 0, yaw: 0, strike: true, target: 2 } : undefined)); return [2, 3].map((i) => g.S.slots[i].hpMax - g.S.slots[i].hp); }, 'shaman', [[0, 0, 0], [-24, 10], [0, 6, Math.PI], [2, 9, Math.PI]]);
both('fingers', (g) => { g.S.slots[2].hype = 80; press(g, 0, 'big', { target: 2 }); run(g, 1.5); return [Math.round(g.S.slots[2].hype), Math.round(g.S.slots[0].hype), +((g.S.slots[2].ready.dash - g.clock.now) / 1000).toFixed(1)]; }, 'rogue', [[0, 0, 0], [-24, 10], [0, 2, 0], [0, 9]]);
both('exit', (g) => { const u = g.S.slots[0]; u.hp = u.hpMax * 0.3; R(g).hurt(g.S, 2, 0, 200, 'paladin.strike'); return [u.faded, Math.round((u.until.vanish ?? 0) - g.clock.now), named(g, 'boon').length]; }, 'rogue');
both('flock', (g) => { press(g, 0, 'big', { target: 2 }); run(g, 1.8); return g.S.slots.map((u) => u.form); }, 'mage', [[0, 0, 0], [-24, 10], [0, 8, Math.PI], [2, 10, Math.PI]]);

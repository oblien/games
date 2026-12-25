import { cell, sheet, ACT, STATUS, FLAG } from './pose-sheet.mjs';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/', cells = [];
const run = (v, angle = 0) => (t) => ({ vx: Math.sin(angle) * v, vz: Math.cos(angle) * v, x: Math.sin(angle) * v * t, z: Math.cos(angle) * v * t });
for (const [label, v] of [['run 6.4', 6.4], ['sprint 9.6', 9.6]]) for (let i = 0; i < 10; i++) cells.push(await cell({ hero: v > 7 ? 'zane' : 'kira', t: i * 0.045, state: run(v), label: label + ' ' + i, eye: [3.8, 1.3, 1.3], fov: 32, world: () => ({ ball: { x: 0, y: 0.22, z: 900, owner: -1 } }) }));
// Actions: [name, hero, speed, times]
const acts = [['kick', 'nova', 6, [0, 0.03, 0.06, 0.1, 0.14, 0.2, 0.26, 0.32, 0.4, 0.46]], ['kick', 'zane', 0, [0, 0.03, 0.06, 0.1, 0.14, 0.2, 0.26, 0.32, 0.4, 0.46]], ['pass', 'kira', 5, [0, 0.03, 0.06, 0.1, 0.14, 0.2, 0.26, 0.32, 0.36, 0.42]], ['lob', 'nova', 2, [0, 0.03, 0.06, 0.1, 0.14, 0.2, 0.26, 0.32, 0.36, 0.42]],
  ['poke', 'zane', 5, [0, 0.03, 0.06, 0.09, 0.12, 0.16, 0.2, 0.24, 0.28, 0.34]], ['slide', 'kira', 12, [0, 0.03, 0.06, 0.1, 0.15, 0.2, 0.25, 0.3, 0.34, 0.4]]];
const dur = { kick: 0.42, pass: 0.34, lob: 0.34, poke: 0.28, slide: 0.35 };
for (const [name, hero, v, times] of acts) for (const t of times) cells.push(await cell({ hero, t, label: name + ' ' + t, eye: [3.8, 1.3, 1.3], fov: 32, state: (s) => ({ ...run(v)(s), act: s >= 0 && s < dur[name] ? ACT[name] : name === 'slide' && s < 0 ? ACT.windup : 0, at: s >= 0 ? s : name === 'slide' ? s + 0.24 : 9 }), world: (s) => ({ ball: s < 0 || name === 'slide' || name === 'poke' ? { x: 0, y: 0.22, z: v * s + 0.56, owner: 0 } : { x: 0, y: 0.22 + s * 2, z: 0.56 + s * 20, owner: -1 } }) }));
await sheet(cells, 10, S + 'pose-acts.jpg');

import { cell, sheet, ACT, STATUS, FLAG } from './pose-sheet.mjs';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/', cells = [];
const run = (v, angle = 0) => (t) => ({ vx: Math.sin(angle) * v, vz: Math.cos(angle) * v, x: Math.sin(angle) * v * t, z: Math.cos(angle) * v * t });
for (const [label, v, a] of [['idle', 0, 0], ['walk 1.5', 1.5, 0], ['run 6.4', 6.4, 0], ['sprint 9.6', 9.6, 0], ['strafe L 4', 4, 1.57], ['back 4', 4, 3.14]]) for (let i = 0; i < 8; i++) cells.push(await cell({ hero: ['kira', 'nova', 'zane'][cells.length >> 3 & 1 ? 1 : 0], t: i * 0.07, state: run(v, a), label: label + ' ' + i, eye: [3.8, 1.3, 1.3], fov: 32, world: () => ({ ball: { x: 0, y: 0.22, z: 900, owner: -1 } }) }));
await sheet(cells, 8, S + 'pose-run.jpg');

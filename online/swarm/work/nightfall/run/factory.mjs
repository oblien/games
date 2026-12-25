import { readFile, writeFile } from 'node:fs/promises';
import * as L from '../copy/src/layout.js'; import * as D from '../copy/src/deck.js';
// Purely textual refactor: same body, module constants become parameters.
let body = (await readFile('../copy/src/deck.js', 'utf8')).split('\n').slice(2).join('\n').replace(/^export (const|function)/gm, '$1');
await writeFile('deck.factory.mjs', 'export function createDeck({ cell, WIDTH, HEIGHT, clamp, furniture, stations, hub }) {\n' + body + '\nreturn { SPEED, distance, props, within, nearStation, clear, openLine, route, halt, pathTo, steer, slide, step, stats: { boxes: boxes.length, vertices: vertices.length } };\n}\n');
const { createDeck } = await import('./deck.factory.mjs');
const same = createDeck(L); let n = 0, bad = 0;
for (let i = 0; i < 3000; i++) { const p = { x: Math.random() * 420, y: Math.random() * 310 }; if (!D.clear(p.x, p.y)) continue; const x = Math.random() * 420, y = Math.random() * 310; n++; if (JSON.stringify(D.route(p, x, y)) !== JSON.stringify(same.route(p, x, y))) bad++; }
console.log('factory vs module on current map: routes compared', n, 'different', bad, JSON.stringify(same.stats));
// Synthetic bigger map: 5x4 grid of rooms with corridors and 2 props per room, on the same 10-unit grid.
const rooms = [], corridors = [], furniture = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = 10 + i * 130, y = 10 + j * 110; rooms.push([x, y, 90, 70]); if (i < 4) corridors.push([x + 90, y + 20, 40, 20]); if (j < 3) corridors.push([x + 30, y + 70, 20, 40]); furniture.push([0, x + 25, y + 30, 28], [1, x + 68, y + 32, 20]); }
const hit = (r, x, y) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; const cell = (x, y) => [...rooms, ...corridors].some((r) => hit(r, x, y));
const t = performance.now(); const big = createDeck({ cell, WIDTH: 660, HEIGHT: 430, clamp: L.clamp, furniture, stations: furniture.map(([, x, y], id) => ({ x, y: y + 4, id })), hub: { x: 55, y: 60 } });
console.log('synthetic 660x430 map, 20 rooms:', JSON.stringify(big.stats), 'build ms', (performance.now() - t).toFixed(0)); const a = performance.now(); let ok = 0; for (let i = 0; i < 200; i++) ok += big.route({ x: 55, y: 60 }, 60 + Math.random() * 540, 50 + Math.random() * 330).length > 0; console.log('routes found', ok + '/200', 'ms each', ((performance.now() - a) / 200).toFixed(2));
// Compact checkpoint estimate: 8 seats + 4 bots, everything needed to resume mid-meeting.
const member = (i) => ['seat' + String(i).padStart(16, '0'), i % 3, 210.5, 166.25, i % 2, [0, 3, 5], 61, 0, 1]; const cp = { f: 2, map: 1, t: 153.2, phase: 'vote', opt: [4, 3, 19, 0], m: Array.from({ length: 12 }, (_, i) => member(i)), bodies: [[210, 166, 3, 120.4]], vote: [7, 2, 3, 195.4, Array.from({ length: 12 }, (_, i) => [i, 3])], cd: [120, 130, 140, 150], score: [12, 24], hist: Array(20).fill([120, 3, 2, 1]) };
const len = JSON.stringify(cp).length; console.log('compact checkpoint 12 actors JSON bytes', len, '-> sealed base64', Math.ceil(len / 3) * 4, 'of 8192');

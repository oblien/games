import { cell, sheet, ACT, STATUS, FLAG } from './pose-sheet.mjs';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/', cells = [], more = [];
const run = (v, angle = 0) => (t) => ({ vx: Math.sin(angle) * v, vz: Math.cos(angle) * v, x: Math.sin(angle) * v * t, z: Math.cos(angle) * v * t });
const steps = (d) => [0.03, 0.12, 0.25, 0.4, 0.55, 0.7, 0.82, 0.95].map((k) => k * d);
const arc = (h, d) => (s) => (s < 0 || s > d ? 0 : Math.max(0, 4 * h * (s / d) * (1 - s / d)));
async function st(list, name, hero, d, { v = 0, angle = 0, y = () => 0, at, eye = [3.2, 1.7, 3], slow = 4 } = {}) {
  for (const t of steps(d)) list.push(await cell({ hero, t, label: name + ' ' + t.toFixed(2), eye, at: [0, 0.85 + (at ?? 0), 0], fov: 38, state: (s) => { const k = Math.max(0, v - slow * Math.max(0, s)); return { ...run(s < 0 ? 5 : k, s < 0 ? 0 : angle)(s), y: y(s), status: s >= 0 ? STATUS[name] : 0, left: s >= 0 ? d - s : 0 }; }, world: () => ({ ball: { x: 6, y: 0.22, z: 5, owner: -1 } }) }));
}
await st(cells, 'knocked', 'kira', 1.4, { v: 6, angle: 0, y: arc(0.35, 0.45), slow: 5 });
await st(cells, 'knocked', 'nova', 1.4, { v: 6, angle: 3.14, y: arc(0.35, 0.45), slow: 5 });
await st(cells, 'knocked', 'zane', 2, { v: 3, angle: 1.2, y: arc(2, 1.07), at: 0.7, slow: 2, eye: [4, 2.2, 4] });
await st(cells, 'frozen', 'kira', 1.2, { v: 5 });
await st(cells, 'zapped', 'nova', 0.7, { v: 3 });
await st(cells, 'lifted', 'zane', 1.2, { v: 1, y: arc(2, 1.2), at: 1, eye: [4, 2.2, 4] });
await st(cells, 'pancake', 'kira', 1.2, { v: 2, slow: 0 });
await sheet(cells, 8, S + 'pose-status.jpg');
const moods = [['win', 'kira'], ['lose', 'nova', 0], ['lose', 'zane', 1], ['lose', 'kira', 2], ['clap', 'nova', 1], ['line', 'kira', 0], ['line', 'nova', 1], ['line', 'zane', 2]];
for (const [mood, hero, slot = 0] of moods) for (let i = 0; i < 8; i++) more.push(await cell({ hero, t: i * 0.25, mood, label: mood + ' ' + hero, state: () => ({ slot }), world: () => ({ phase: 'end' }), eye: [2.2, 1.4, 3] }));
for (const [d, hero] of [['robot', 'kira'], ['chicken', 'zane'], ['guitar', 'nova'], ['royal', 'kira'], ['nap', 'zane'], ['knees', 'nova']]) for (let i = 0; i < 8; i++) more.push(await cell({ hero, t: d === 'nap' ? i * 0.65 : i * 0.27, mood: 'dance', dance: d, label: d, world: () => ({ phase: 'end' }), eye: [2.2, 1.4, 3] }));
for (const [name, extra] of [['charging', { flags: FLAG.charging }], ['slippery', { flags: FLAG.slippery, v: 6 }], ['calling', { flags: FLAG.calling, v: 4 }], ['tired', { act: ACT.tired }]]) for (let i = 0; i < 8; i++) more.push(await cell({ hero: 'zane', t: i * 0.12, label: name, state: (s) => ({ ...run(extra.v ?? 0)(s), flags: extra.flags ?? 0, act: extra.act ?? 0, at: Math.max(0, s + 0.6) }), world: () => ({ ball: { x: 0, y: 0.22, z: 0.56, owner: -1 } }), eye: [2.2, 1.4, 3] }));
for (let i = 0; i < 8; i++) more.push(await cell({ hero: 'kira', t: i * 0.08, label: 'bomb', state: run(6), world: (s) => ({ ball: { x: 0, y: 0.22, z: 6 * s + 0.56, owner: 0, charge: 3, fuse: 0.9 } }), eye: [2.2, 1.4, 3] }));
await sheet(more, 8, S + 'pose-mood.jpg');

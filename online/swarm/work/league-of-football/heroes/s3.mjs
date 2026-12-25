import { cell, sheet, ACT, STATUS, FLAG } from './pose-sheet.mjs';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/', cells = [], more = [];
const run = (v, angle = 0) => (t) => ({ vx: Math.sin(angle) * v, vz: Math.cos(angle) * v, x: Math.sin(angle) * v * t, z: Math.cos(angle) * v * t });
const steps = (d) => [0.03, 0.12, 0.25, 0.4, 0.55, 0.7, 0.82, 0.93].map((k) => k * d);
const arc = (h, d, g = 14) => (s) => (s < 0 || s > d ? 0 : Math.max(0, 4 * h * (s / d) * (1 - s / d)));
async function act(list, name, hero, d, { v = 0, angle = 0, y = () => 0, ball, keeper = false, slot = 0, prev, eye, grow, extra = {} } = {}) {
  for (const t of steps(d)) list.push(await cell({ hero, t, grow, label: name + ' ' + t.toFixed(2), eye: eye ?? [2.7, 1.5, 2.7], fov: 36, state: (s) => ({ ...run(v, angle)(s), slot, keeper, team: slot >> 2, y: y(s), act: s >= 0 ? ACT[name] : prev ? ACT[prev] : 0, at: s >= 0 ? s : 0.3, ...extra }), world: (s) => ({ phase: extra.phase ?? 'play', ball: ball ? ball(s) : { x: 1, y: 0.22, z: 5, owner: -1 } }) }));
}
await act(cells, 'volley', 'kira', 0.42, { ball: (s) => (s < 0 ? { x: 0.2, y: 1, z: 0.6, owner: -1 } : { x: 0, y: 1 + s, z: 0.6 + 20 * s, owner: -1 }) });
await act(cells, 'volley', 'nova', 0.42, { y: () => 1.4, ball: (s) => ({ x: 0, y: 3, z: s < 0 ? 0.4 : 0.4 + 20 * s, owner: -1 }) });
await act(cells, 'header', 'zane', 0.42, { ball: (s) => ({ x: 0, y: 2.2, z: s < 0 ? 0.4 : 0.4 + 20 * s, owner: -1 }) });
await act(cells, 'getup', 'kira', 0.27, { prev: undefined });
await act(cells, 'getup', 'nova', 0.7, { prev: 'slide' });
await act(cells, 'hop', 'zane', 0.68, { v: 5, y: arc(0.78, 0.68) });
await act(cells, 'leap', 'kira', 1.32, { v: 6, y: arc(1.2, 1.32), eye: [3.4, 1.9, 3.2] });
await act(cells, 'leap', 'zane', 1.32, { v: 6, y: arc(1.2, 1.32), eye: [3.4, 1.9, 3.2] });
await sheet(cells, 8, S + 'pose-air.jpg');
await act(more, 'diveL', 'zane', 0.95, { keeper: true, slot: 7, v: 6.4, angle: 1.57, eye: [0.8, 1.4, 4] });
await act(more, 'diveR', 'zane', 0.95, { keeper: true, slot: 7, v: 6.4, angle: -1.57, eye: [0.8, 1.4, 4] });
await act(more, 'catch', 'zane', 0.6, { keeper: true, slot: 7, extra: { hasBall: true }, ball: () => ({ x: 0, y: 1.15, z: 0.46, owner: 7 }) });
await act(more, 'throw', 'zane', 0.34, { keeper: true, slot: 7, ball: (s) => ({ x: 0, y: 1.6, z: 0.4 + Math.max(0, s) * 17, owner: -1 }) });
await act(more, 'jump', 'zane', 0.7, { keeper: true, slot: 7, y: arc(1, 0.7) });
await act(more, 'punch', 'zane', 0.5, { keeper: true, slot: 7 });
await act(more, 'none', 'zane', 1, { keeper: true, slot: 7, ball: () => ({ x: 3, y: 0.2, z: 9, owner: -1 }) });
await act(more, 'ult', 'kira', 0.85, {});
await act(more, 'cast', 'nova', 0.42, {});
await sheet(more, 8, S + 'pose-keeper.jpg');

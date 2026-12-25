import { maps, open, field } from './maps.mjs';
import { pods } from './swim.mjs';
export const extra = {
  reef: {
    table: [30, 18.8, 1.2],
    breach: { pumps: [9, 23.8], reactor: [53.5, 12.6], sonar: [22, 7.8], greenhouse: [49, 39.8], dock: [24.4, 40.8] },
    codeRed: { reader: [31.5, 15.2], keypad: [32.2, 33.4] },
    breakers: { pumps: [12.8, 23.6], med: [57, 25], dock: [21.4, 34] },
    watch: { kind: 'cameras', console: [25.5, 2.4], eyes: [[17, 6.5], [41.5, 14], [16.5, 36.5], [53.5, 16]] },
    vitals: [52, 25.6],
    kraken: [30, 23.8],
    duo: {
      crank: [{ room: 'cargo', a: [4, 35], b: [8, 35] }, { room: 'galley', a: [38, 6], b: [41, 6] }, { room: 'dock', a: [25.5, 36.6], b: [31.5, 36.6] }],
      crate: [{ room: 'cargo', a: [7, 38], to: [28.5, 38] }, { room: 'greenhouse', a: [49, 35.6], to: [28.5, 38] }],
      keys: [{ a: [35.8, 23.9], rooms: ['control', 'reactor'], b: [57.8, 8.5] }, { a: [35.8, 23.9], rooms: ['control', 'aquarium'], b: [3.2, 8.5] }],
      claw: [{ room: 'aquarium', a: [6.5, 9.5], b: [10, 9.5] }, { room: 'med', a: [50, 23], b: [54, 23] }],
    },
  },
  trench: {
    table: [31, 5.8, 1.2],
    breach: { smelter: [8.6, 25.8], servers: [56.4, 25.8], moonpool: [37.8, 26.2], mess: [25, 42.8], drill: [3.2, 8.6] },
    codeRed: { reader: [31, 3.2], keypad: [34.6, 18.4] },
    breakers: { drill: [8.3, 3.4], med: [57.8, 37], moonpool: [24.4, 25.6] },
    watch: { kind: 'doorlog', console: [54.2, 18.6], eyes: [[18, 22.5], [44, 22.5], [31.5, 14], [32, 39.5]] },
    vitals: [53, 40.6],
    kraken: [31, 23.5],
    duo: {
      crank: [{ room: 'winch', a: [6, 38], b: [10, 38] }, { room: 'mess', a: [23.5, 40], b: [27, 40] }],
      crate: [{ room: 'drill', a: [8.5, 8.2], to: [28.6, 28] }, { room: 'med', a: [53, 37.4], to: [33.4, 28] }],
      keys: [{ a: [26, 7], rooms: ['bridge', 'smelter'], b: [11.8, 25.6] }, { a: [26, 7], rooms: ['bridge', 'servers'], b: [58.8, 22] }],
      claw: [{ room: 'specimens', a: [52, 7.4], b: [56, 7.4] }, { room: 'bunks', a: [37.4, 40], b: [40.8, 40] }],
    },
  },
};
export function full(id) {
  const m = maps[id], e = extra[id], spawns = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (-.12 + 1.24 * i / 9); return [+(e.table[0] + 3.3 * Math.cos(a)).toFixed(1), +(e.table[1] + .6 + 3.1 * Math.sin(a)).toFixed(1)]; });
  return { size: m.size, rooms: Object.fromEntries(Object.entries(m.rooms).map(([k, r]) => [k, { name: r.name, wing: r.wing, rect: r.rect }])), halls: m.halls.map(([rect, a, b]) => ({ a, b, rect })), solids: m.solids ?? [], stations: m.stations, hatches: m.hatches, tubes: m.tubes, button: m.button, table: e.table, sub: m.sub, spawns, pods: pods[id], breach: e.breach, codeRed: e.codeRed, breakers: e.breakers, watch: e.watch, vitals: e.vitals, kraken: e.kraken, duo: e.duo };
}
export function validate(M, id) {
  const bad = [], roomAt = (p, k) => Object.entries(M.rooms).find(([, { rect: [x, y, w, h] }]) => p[0] >= x + k && p[0] <= x + w - k && p[1] >= y + k && p[1] <= y + h - k)?.[0];
  const pts = []; const add = (n, p, room, group = n) => { const r = roomAt(p, .7); if (!r || (room && r !== room)) bad.push(`${id} ${n} ${p} is in ${r}, wanted ${room}`); if (M.solids.some(([x, y, w, h]) => p[0] > x - .4 && p[0] < x + w + .4 && p[1] > y - .4 && p[1] < y + h + .4)) bad.push(`${id} ${n} inside a solid`); const [tx, ty, tr] = M.table; if (Math.hypot(p[0] - tx, p[1] - ty) < tr + .4) bad.push(`${id} ${n} inside the table`);
    for (const { rect: [x, y, w, h], a, b } of M.halls) if (p[0] > x - .9 && p[0] < x + w + .9 && p[1] > y - .9 && p[1] < y + h + .9) bad.push(`${id} ${n} ${p} blocks hall ${a}-${b}`);
    pts.push([n, p, group]); };
  for (const [r, l] of Object.entries(M.stations)) l.forEach((p, i) => add(`station ${r}${i}`, p, r));
  for (const [c, net] of Object.entries(M.hatches)) for (const [r, p] of Object.entries(net)) add(`hatch ${c} ${r}`, p, r);
  for (const k of ['breach', 'breakers']) for (const [r, p] of Object.entries(M[k])) add(`${k} ${r}`, p, r);
  add('reader', M.codeRed.reader); add('keypad', M.codeRed.keypad); add('console', M.watch.console); add('vitals', M.vitals); add('button', M.button); add('sub', M.sub);
  for (const [k, l] of Object.entries(M.duo)) l.forEach((d, i) => { add(`duo ${k}${i}a`, d.a, d.room ?? d.rooms?.[0], k + 'a' + d.a); if (d.b) add(`duo ${k}${i}b`, d.b, d.room ?? d.rooms?.[1]); if (d.to) add(`duo ${k}${i}to`, d.to, undefined, 'drop'); });
  for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) { const [n, p, g] = pts[i], [m, q, h] = pts[j]; if (g !== h && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.4 && !(/drop|sub/.test(g) && /drop|sub/.test(h))) bad.push(`${id} ${n} and ${m} overlap (${Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(1)} m)`); }
  for (const [r, p] of Object.entries(M.pods)) { if (roomAt(p, .7) !== r) bad.push(`${id} pod ${r}`); for (const [n, q] of pts) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.2) bad.push(`${id} pod ${r} overlaps ${n}`); }
  for (const p of M.spawns) if (!roomAt(p, .5) || Math.hypot(p[0] - M.table[0], p[1] - M.table[1]) < M.table[2] + .36) bad.push(`${id} spawn ${p}`);
  // Every flood state keeps two breach valves, a breaker panel, enough pods and at least one duo job.
  const wings = [...new Set(Object.values(M.rooms).map((r) => r.wing))].filter((w) => w !== 'hub');
  for (const f of [[], ...wings.map((w) => [w]), ...wings.flatMap((a, i) => wings.slice(i + 1).map((b) => [a, b]))]) { const ok = (r) => !f.includes(M.rooms[r].wing); const n = (o) => Object.keys(o).filter(ok).length; const duo = Object.entries(M.duo).filter(([, l]) => l.some((d) => (d.rooms ?? [d.room]).every(ok))).map(([k]) => k); if (n(M.breach) < 2 || n(M.breakers) < 1 || n(M.pods) < 3 || !duo.length) bad.push(`${id} ${f} short of content`); console.log(id.padEnd(7), ('flooded ' + (f.join('+') || 'none')).padEnd(20), 'valves', n(M.breach), 'panels', n(M.breakers), 'pods', n(M.pods), 'duo jobs', duo.join(' ')); }
  return bad;
}
if (process.argv[1].endsWith('points.mjs')) for (const id of ['reef', 'trench']) { const b = validate(full(id), id); console.log(b.length ? b.join('\n') : id + ' ok'); }

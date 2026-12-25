// Layout proposal in metres. rect = [x, y, w, h]. y grows south (towards the camera).
export const maps = {
  reef: {
    size: [60, 44],
    rooms: {
      control:    { rect: [23, 14, 14, 13], wing: 'hub',  name: 'Control' },
      dock:       { rect: [20, 32, 17, 10], wing: 'hub',  name: 'Dock' },
      aquarium:   { rect: [2, 3, 12, 11],   wing: 'west', name: 'Aquarium' },
      pumps:      { rect: [4, 18, 10, 7],   wing: 'west', name: 'Pumps' },
      cargo:      { rect: [1, 29, 12, 11],  wing: 'west', name: 'Cargo' },
      sonar:      { rect: [20, 1, 11, 8],   wing: 'north', name: 'Sonar' },
      galley:     { rect: [35, 1, 9, 8],    wing: 'north', name: 'Galley' },
      reactor:    { rect: [48, 3, 11, 11],  wing: 'east', name: 'Reactor' },
      med:        { rect: [46, 18, 12, 9],  wing: 'east', name: 'Med bay' },
      greenhouse: { rect: [43, 31, 12, 10], wing: 'east', name: 'Greenhouse' },
    },
    // [rect, a, b]. 'window' is the glass T junction, open while north or east is open.
    halls: [
      [[14, 5, 6, 3], 'aquarium', 'sonar'],
      [[31, 4, 4, 3], 'sonar', 'galley'],
      [[44, 5, 4, 3], 'galley', 'reactor'],
      [[25, 9, 3, 5], 'sonar', 'control'],
      [[40, 9, 3, 11], 'galley', 'window'],
      [[37, 20, 6, 3], 'control', 'window'],
      [[43, 20, 3, 3], 'window', 'med'],
      [[7, 14, 3, 4], 'aquarium', 'pumps'],
      [[14, 20, 9, 3], 'pumps', 'control'],
      [[6, 25, 3, 4], 'pumps', 'cargo'],
      [[13, 35, 7, 3], 'cargo', 'dock'],
      [[28, 27, 3, 5], 'control', 'dock'],
      [[52, 14, 3, 4], 'reactor', 'med'],
      [[49, 27, 3, 4], 'med', 'greenhouse'],
      [[37, 35, 6, 3], 'dock', 'greenhouse'],
    ],
    tubes: [],
    hatches: { amber: { aquarium: [12.5, 12.5], pumps: [5.5, 23.5], cargo: [2.5, 38] },
               cyan: { sonar: [29.5, 7.5], control: [24.5, 25.5], dock: [35.5, 40.5] },
               red: { galley: [36.5, 7.5], reactor: [57.5, 12.5], med: [47.5, 25.5], greenhouse: [53.5, 39.5] } },
    stations: {
      aquarium: [[5, 5], [11, 5]], sonar: [[23, 3], [28.5, 3]], galley: [[37.5, 3], [42, 3]],
      reactor: [[51, 5], [56.5, 5]], pumps: [[6, 20], [12, 20]], control: [[25, 16], [35, 16]],
      med: [[48.5, 20], [55.5, 20]], cargo: [[4, 31], [10.5, 31]], dock: [[23, 34], [34, 34]],
      greenhouse: [[45.5, 33], [52.5, 33]],
    },
    button: [30, 20.5], sub: [28.5, 39.5],
  },
  trench: {
    size: [62, 46],
    rooms: {
      bridge:    { rect: [24, 2, 14, 9],   wing: 'hub',  name: 'Bridge' },
      moonpool:  { rect: [23, 17, 16, 13], wing: 'hub',  name: 'Moonpool' },
      drill:     { rect: [2, 2, 13, 10],   wing: 'west', name: 'Drill' },
      smelter:   { rect: [2, 17, 11, 10],  wing: 'west', name: 'Smelter' },
      winch:     { rect: [3, 32, 12, 10],  wing: 'west', name: 'Winch' },
      specimens: { rect: [47, 2, 13, 10],  wing: 'east', name: 'Specimens' },
      servers:   { rect: [49, 17, 11, 10], wing: 'east', name: 'Servers' },
      med:       { rect: [47, 32, 12, 10], wing: 'east', name: 'Med bay' },
      mess:      { rect: [20, 35, 10, 9],  wing: 'south', name: 'Mess hall' },
      bunks:     { rect: [34, 35, 10, 9],  wing: 'south', name: 'Bunks' },
    },
    halls: [
      [[15, 5, 9, 3], 'drill', 'bridge'], [[38, 5, 9, 3], 'bridge', 'specimens'],
      [[30, 11, 3, 6], 'bridge', 'moonpool'], [[6, 12, 3, 5], 'drill', 'smelter'],
      [[13, 21, 10, 3], 'smelter', 'moonpool'], [[7, 27, 3, 5], 'smelter', 'winch'],
      [[53, 12, 3, 5], 'specimens', 'servers'], [[39, 21, 10, 3], 'moonpool', 'servers'],
      [[52, 27, 3, 5], 'servers', 'med'], [[15, 38, 5, 3], 'winch', 'mess'],
      [[30, 38, 4, 3], 'mess', 'bunks'], [[44, 38, 3, 3], 'bunks', 'med'],
      [[25, 30, 3, 5], 'moonpool', 'mess'], [[35, 30, 3, 5], 'moonpool', 'bunks'],
    ],
    tubes: [ { from: 'winch', to: 'drill', a: [4.5, 33.5], b: [3.5, 10.5] },
             { from: 'specimens', to: 'med', a: [58.5, 10.5], b: [57.5, 33.5] } ],
    hatches: { amber: { drill: [13.5, 10.5], smelter: [3.5, 25.5], moonpool: [24.5, 28.5] },
               cyan: { bridge: [36.5, 3.5], specimens: [48.5, 10.5], servers: [58.5, 25.5] },
               red: { winch: [13.5, 33.5], mess: [21.5, 42.5], bunks: [42.5, 42.5], med: [48.5, 33.5] } },
    stations: {
      bridge: [[26, 4], [35, 4]], moonpool: [[24.5, 19], [37.5, 19]], drill: [[5, 4], [11.5, 4]],
      smelter: [[4, 19], [10.5, 19]], winch: [[7.5, 34], [12.5, 39]], specimens: [[50, 4], [56.5, 4]],
      servers: [[51, 19], [57.5, 19]], med: [[50, 34], [55, 34]], mess: [[22, 37], [28, 37]],
      bunks: [[36, 37], [42, 37]],
    },
    solids: [[28, 21, 6, 5]], button: [31, 7.5], sub: [31, 27.5],
  },
};
export function open(map, flooded = []) {
  const ok = (id) => id === 'window' ? !(flooded.includes('north') && flooded.includes('east')) : !flooded.includes(map.rooms[id].wing);
  const rooms = Object.entries(map.rooms).filter(([id]) => ok(id));
  const halls = map.halls.filter(([, a, b]) => ok(a) && ok(b));
  return { rooms, halls, ok };
}
// 0.5 m grid Dijkstra with 8 neighbours.
export function field(map, flooded, from) {
  const [W, H] = map.size, N = W * 2, M = H * 2, { rooms, halls } = open(map, flooded);
  const rects = [...rooms.map(([, r]) => r.rect), ...halls.map((h) => h[0])];
  const inR = ([x, y, w, h], px, py, k = 0) => px >= x - k && px < x + w + k && py >= y - k && py < y + h + k;
  const walk = new Uint8Array(N * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const x = i / 2 + .25, y = j / 2 + .25;
    walk[j * N + i] = rects.some((r) => inR(r, x, y)) && !(map.solids ?? []).some((r) => inR(r, x, y, .36)) ? 1 : 0;
  }
  const d = new Float64Array(N * M).fill(Infinity), heap = [];
  const push = (c, id) => { let i = heap.push([c, id]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let l = 2 * i + 1; if (l >= heap.length) break; if (l + 1 < heap.length && heap[l + 1][0] < heap[l][0]) l++; if (heap[i][0] <= heap[l][0]) break; [heap[l], heap[i]] = [heap[i], heap[l]]; i = l; } } return top; };
  const s0 = Math.floor(from[1] * 2) * N + Math.floor(from[0] * 2); d[s0] = 0; push(0, s0);
  while (heap.length) {
    const [c, id] = pop();
    if (c > d[id]) continue;
    const i = id % N, j = (id - i) / N;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const a = i + di, e = j + dj; if ((!di && !dj) || a < 0 || e < 0 || a >= N || e >= M) continue;
      const n = e * N + a; if (!walk[n] || !walk[j * N + a] || !walk[e * N + i]) continue;
      const nc = c + (di && dj ? .7071 : .5); if (nc < d[n] - 1e-9) { d[n] = nc; push(nc, n); }
    }
  }
  const f = (p) => d[Math.floor(p[1] * 2) * N + Math.floor(p[0] * 2)]; f.d = d; f.N = N; f.M = M; f.walk = walk; return f;
}

// Shared by the artist, pathfinding and referee. All distances are deck units.
// Corridors overlap the floor of both rooms they connect.
export const WIDTH = 420,
  HEIGHT = 310;
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const rooms = [
  // x y width height label floor trim
  [20, 20, 90, 80, 'Aquarium', '#6fc6cc', '#41e6fb'],
  [150, 10, 90, 60, 'Sonar', '#8aafe4', '#509bff'],
  [310, 20, 90, 80, 'Reactor', '#dea686', '#ff793f'],
  [40, 130, 80, 40, 'Pumps', '#83bad0', '#3d9ec8'],
  [10, 200, 90, 80, 'Cargo', '#d1b188', '#ffbe38'],
  [150, 230, 120, 70, 'Dock', '#aaa9da', '#9771ff'],
  [310, 170, 100, 80, 'Med bay', '#9acec9', '#2bd5ad'],
  [170, 100, 100, 100, 'Control', '#80bcd2', '#29d5fc'],
  [110, 180, 50, 40, 'Cameras', '#8d98b8', '#ff5f74'],
];
export const corridors = [
  [110, 40, 40, 20],
  [240, 40, 70, 20],
  [190, 70, 20, 30],
  [60, 100, 20, 30],
  [120, 140, 50, 20],
  [270, 140, 90, 20],
  [340, 100, 20, 70],
  [50, 170, 20, 30],
  [100, 240, 50, 20],
  [220, 200, 20, 30],
  [270, 230, 40, 20],
  [360, 250, 20, 40],
  [260, 270, 100, 20],
  [150, 180, 30, 20],
  [120, 220, 20, 20],
];
const covers = ([l, t, w, h], x, y) => x >= l && x < l + w && y >= t && y < t + h;
const floor = [...rooms, ...corridors];
export const cell = (x, y) => floor.some((r) => covers(r, x, y));
export const area = (p) => rooms.findIndex((r) => covers(r, p.x, p.y));
export const place = (p) => rooms[area(p)]?.[4] ?? 'Passage';
export const hub = { x: 220, y: 166 };
export const spawns = [
  [218, 171],
  [232, 171],
  [204, 171],
  [245, 158],
  [192, 158],
  [243, 135],
  [195, 135],
  [218, 123],
].map(([x, y]) => ({ x, y }));
export const furniture = [
  // frame in equipment atlas, floor x, feet y, width. First eight are interactive.
  [0, 64, 55, 26],
  [1, 197, 36, 33],
  [2, 359, 54, 32],
  [8, 84, 144, 26],
  [6, 51, 236, 33],
  [3, 208, 265, 36],
  [7, 360, 211, 28],
  [4, 218, 148, 34],
  [5, 36, 84, 23],
  [5, 94, 83, 22],
  [5, 36, 38, 19],
  [8, 385, 83, 22],
  [6, 328, 84, 18],
  [6, 25, 264, 16],
  [6, 83, 219, 19],
  [6, 166, 282, 19],
  [8, 255, 286, 19],
  [5, 391, 190, 20],
  [1, 330, 192, 23],
  [5, 183, 187, 17],
  [5, 255, 187, 17],
  [1, 247, 118, 20],
  [5, 184, 119, 16],
  [6, 165, 55, 15],
  [9, 135, 193, 42],
];
// The wall of screens is drawn by the game, not taken from the equipment atlas.
export const SCREENS = 8;
export const tasks = [
  'Clear bubbles',
  'Track signals',
  'Connect wires',
  'Open valves',
  'Sort freight',
  'Fuel sub',
  'Check pulse',
];
export const stations = [...furniture.slice(0, 8), furniture.at(-1)].map(([type, x, y], id) => ({
  x,
  y: y + 4,
  id,
  type,
  name: rooms[id][4],
  task: tasks[id] ?? (id === SCREENS ? 'Watch the cameras' : 'Call meeting'),
}));
// One camera high on the north wall of each of these rooms: room, x and y of its mount.
export const cameras = [
  [0, 98, 20],
  [1, 228, 10],
  [2, 388, 20],
  [4, 88, 200],
  [5, 258, 230],
  [6, 398, 170],
].map(([room, x, y]) => ({ room, x, y }));
export const filmed = (p) => cameras.some((q) => q.room === area(p));
export const hatches = [
  { x: 92, y: 35 },
  { x: 377, y: 64 },
  { x: 389, y: 230 },
  { x: 169, y: 248 },
  { x: 32, y: 214 },
];
export const paints = [
  '#ff70a9',
  '#24e6ce',
  '#ffc72f',
  '#a480ff',
  '#ff6148',
  '#70de47',
  '#56acff',
  '#f4f3fc',
];
export const colors = ['Pink', 'Mint', 'Gold', 'Violet', 'Red', 'Lime', 'Blue', 'Pearl'];
export const minPlayers = 2;
export const reportRange = 24,
  killRange = 16;
export const hunt = (n) => n < 4;
export const clock = (t) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
// Distinct access points let a group use the same machine without their
// characters standing directly on top of each other.
const offsets = [
  [0, 1],
  [13, 1],
  [-13, 1],
  [6.5, 15],
  [-6.5, 15],
  [19, 14],
  [-19, 14],
  [25, 1],
];
export function approachPoint(n, station) {
  // The camera room is narrow.
  const [dx, dy] = station === SCREENS && n === 7 ? [-20, 2] : offsets[n],
    q = stations[station];
  return { x: q.x + dx, y: q.y + dy };
}

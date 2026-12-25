import { L } from './bake.mjs';
import { writeFileSync } from 'node:fs';
const EN = ['Letters for the camp', 'Ridge fires', 'The last caravan', 'Missing scouts', 'Night watch', 'The highland flag', 'Three voices', 'Southern lights', 'Wait at the bridge', 'Three seals', 'Under the cliffs', 'Keeper of the mist',
  'Thin ice', 'Shelter from the wind', 'Whispers in the forest', 'Echo of the canyon', 'Three fires in the night', 'When dawn breaks', 'The stone door', 'Missing watch', 'Lights below the peak', 'The last sack', 'Four roads', 'Homecoming'];
const WEATHER = 'clear mist rain wind clear wind rain mist rain mist wind mist snow snow mist wind snow snow mist wind rain wind clear clear'.split(' ');
const p = ({ x, y }) => '[' + x + ', ' + y + ']';
const rows = L._e.map((m, id) => {
  const zones = L.jv ? L.jv(id) : [];
  const rocks = m.rocks.map((r) => {
    const s = L.Gm.get(r), b = L.ro.get(r);
    return '[' + [r.x, r.y, r.r, "'" + r.kind + "'", ...(s ? ["'" + s.object + "'", Number(s.angle.toFixed(4))] : b ? ["'bridge:" + b + "'"] : [])].join(', ') + ']';
  });
  const lines = [];
  for (let i = 0; i < rocks.length; i += 6) lines.push('      ' + rocks.slice(i, i + 6).join(', ') + ',');
  return `  {
    id: ${id}, place: '${m.place}', title: '${EN[id]}', mission: '${m.mission}', weather: '${WEATHER[id]}', tone: ${m.tone}, night: ${m.night}, intensity: ${m.intensity ?? 1 + Math.floor(id / 3)},
    start: ${p(m.start)}, exit: ${p(m.exit)}, seal: ${p(m.seal)},
    stops: [${m.stops.map(p).join(', ')}],
    roads: [
${m.roads.map((r) => '      [' + r.map(p).join(', ') + '],').join('\n')}
    ],
    rocks: [
${lines.join('\n')}
    ],
  },`;
});
const code = `// The 24 original campaign maps. Coordinates in world units u: x right, y down, the middle of the map is 0, 0.
// Generated once from the captured 3D edition (MIT, (c) 2026 Stevan Bogosavljevic). Includes the colliders two of its view modules
// used to add at start-up, so host, bots and picture agree. Edit by hand from now on.
//
// rocks: every solid thing is a circle [x, y, radius, kind, special?, angle?].
//   kind: hut tower camp pine rock ruin fire post. special: a building from src/view/world/buildings.js, or 'bridge:part' on Crni kuk.

/** Playable area is |x| <= 935 and |y| <= 640. */
export const HALF = { x: 935, y: 640 };

const point = ([x, y]) => ({ x, y });
const rock = ([x, y, r, kind, special, angle = 0]) => {
  const bridge = special?.startsWith('bridge:') ? special.slice(7) : null;
  return { x, y, r, kind, place: special && !bridge ? special : null, angle, bridge };
};
// Three special places per map from book 2 on: spring heals, embers speed up, bog slows.
const ZONES = [
  ${JSON.stringify(L.d3).replaceAll('],[', '], [')},
][0];
const zones = (id) => (id < 6 ? [] : ZONES[(id - 6) % ZONES.length].map(([x, y], i) => ({ x, y, r: i === 2 ? 103 : 76, kind: ['spring', 'embers', 'bog'][i] })));

/**
 * @typedef {{x:number, y:number}} Point
 * @typedef {{x:number, y:number, r:number, kind:string, place:string|null, angle:number, bridge:string|null}} Rock  one object per collider, never copy it: the view keys buildings by it
 * @typedef {{id:number, book:number, place:string, title:string, mission:'letters'|'fires'|'caravan'|'scouts'|'defend'|'summit', weather:'clear'|'mist'|'rain'|'wind'|'snow',
 *   tone:number, night:number, intensity:number, start:Point, exit:Point, seal:Point, stops:Point[], roads:Point[][], rocks:Rock[], zones:{x:number,y:number,r:number,kind:'spring'|'embers'|'bog'}[]}} GameMap
 */
const RAW = [
${rows.join('\n')}
];

/** @type {GameMap[]} index = id. Book n (0 to 3) owns ids 6n to 6n + 5. */
export const MAPS = RAW.map((m) => ({
  ...m,
  book: Math.floor(m.id / 6),
  start: point(m.start), exit: point(m.exit), seal: point(m.seal),
  stops: m.stops.map(point),
  roads: m.roads.map((r) => r.map(point)),
  rocks: m.rocks.map(rock),
  zones: zones(m.id),
}));

const of = (book, ...missions) => MAPS.filter((m) => m.book === book && missions.includes(m.mission)).map((m) => m.id);
/** Every road is opener, middle, finale. Two openers, three middles, one finale per book. */
export const BOOKS = [
  { id: 0, title: 'Road to Vučji do', light: 'gold' },
  { id: 1, title: 'Across the Morača', light: 'silver' },
  { id: 2, title: 'White peaks', light: 'snow' },
  { id: 3, title: 'The Salt Road', light: 'morning' },
].map((b) => ({ ...b, openers: of(b.id, 'letters', 'fires'), middles: of(b.id, 'caravan', 'scouts', 'defend'), finale: of(b.id, 'summit')[0] }));
/** Until Dawn is played on the defend map of each book: Vrbica, Morača, Tara, Dubovik. */
export const DAWN_MAPS = BOOKS.map((b) => of(b.id, 'defend')[0]);
`;
writeFileSync('/home/games/online/games/posljednji-junak-3d/src/data/maps.js', code);
const { MAPS, BOOKS, DAWN_MAPS } = await import('/home/games/online/games/posljednji-junak-3d/src/data/maps.js');
let bad = 0;
MAPS.forEach((m, i) => { const o = L._e[i]; for (const k of ['start', 'exit', 'seal', 'stops', 'roads']) if (JSON.stringify(m[k]) !== JSON.stringify(o[k])) { bad++; console.log('differs', i, k); } m.rocks.forEach((r, k) => { const q = o.rocks[k]; if (r.x !== q.x || r.y !== q.y || r.r !== q.r || r.kind !== q.kind || (r.place ?? undefined) !== L.Gm.get(q)?.object || (r.bridge ?? undefined) !== L.ro.get(q)) { bad++; console.log('rock differs', i, k); } }); });
console.log('differences', bad, 'maps', MAPS.length, JSON.stringify(BOOKS), DAWN_MAPS, 'size', code.length);

import { rows, regions } from './dump-src.mjs'; import { writeFileSync, readFileSync } from 'node:fs';
const q = JSON.stringify, NAMES = { 5: 'Grahovo', 11: 'Black Horn', 17: 'Bišina', 23: 'Vrbica', 29: 'Wolf Valley', 32: 'Grahovac', 35: 'Nikšić', 36: 'The landing', 37: 'Vineyard road', 38: 'Reed beds', 39: 'Lake wind', 40: 'Night crossing', 41: 'Lights of Vir', 42: 'Under the pines', 43: "The drovers' path", 47: 'Watch at the Saddle' };
const chapters = [['The First Fields', 'Straw men on the mill road. Somebody left the barn open.'], ['Black Horn', 'The roads meet on the ridge. So do the straw men.'], ['The Way Home', 'Bridges, puddles and a very wet straw army.'], ['Night Fires', 'It is dark and something rustles. Build a Belfry.'], ['Wolf Valley', 'The largest barn in the valley has opened its doors.'], ['The Old Border', 'Grandfather says he won here. Prove him right.'], ['Snow and Ramparts', 'Frozen straw is still straw.'], ['Lake Skadar', 'They came over the lake. Nobody knows who taught them to row.'], ['Durmitor', 'The flocks come down from the high pastures. Bring them all.']];
const lines = rows.map((r, i) => { const [, en, terrain, weather, money, roads, waves, boss, size] = r; return '  ' + q([NAMES[i] ?? en, terrain, weather, money, roads, waves, boss ?? '', size ? [size.width, size.height, size.pads, size.strength] : 0]) + ','; });
const doc = readFileSync(process.env.G + '/docs/DESIGN.md', 'utf8').split('```').find((b) => b.includes('bridges roads'));
const maps = {}; let cur;
for (const l of doc.split('\n').filter((x) => x.trim())) { const m = l.match(/^(\w+)\s+roads\s+(.*)$/), p = l.match(/^\s+pads\s+(.*)$/); if (m) { cur = maps[m[1]] = { roads: [m[2].trim()], pads: '' }; continue; } if (p) { cur.pads = p[1].trim(); continue; } cur.roads.push(l.trim()); }
const META = { bridges: ['Two Bridges', 'sun', 'bell', '26,420', '80,240', '604,688', 1, 'No tricks. Just neighbours.'], market: ['Market Day', 'heat', 'merchant', '26,400', '120,150', '604,688', 2, 'Two roads, one merchant, thirsty heroes.'], mill: ['The Old Mill', 'rain', 'sluice', '26,400', '56,318', '604,734', 1, 'The longest road in the valley. It rains.'], rocks: ['Goat Rocks', 'wind', 'boulder', '26,400', '90,220', '604,664', 2, 'Short roads, big stones.'], snow: ['First Snow', 'frost', 'horn', '26,700', '250,590', '604,704', 1, 'The river is frozen. Sheep thieves love it.'], lantern: ['Lantern Night', 'night', 'beacon', '26,480', '250,580', '604,688', 2, 'Who carries that lantern? Whose sheep is that?'] };
const feud = Object.entries(META).map(([key, [name, weather, toy, gate, pen, barn, n, text]]) => `  { key: ${q(key)}, name: ${q(name)}, text: ${q(text)}, weather: ${q(weather)}, toy: ${q(toy)}, gate: ${q(gate)}, pen: ${q(pen)}, barn: ${q(barn)},\n    roads: ${q(maps[key].roads)},\n    pads: ${q(maps[key].pads)} },`);
writeFileSync(process.env.G + '/src/sim/maps.js', `// Maps. Campaign rows (roads, waves, weather, money, bosses) are the 48 of the original, the six Feud maps come from docs/DESIGN.md 3.3.
// loadMap(ref, options) is the only entry other modules need.
import { createRandom, dist, vec } from './math.js';
import { Path, nearestRoad } from './path.js';
import { COOP, SIDES, WAVE_TITLES } from './data.js';

export const FEUD_SIZE = { width: 1480, height: 800 };
export const RIVER = { x: 740, half: 44 };
export const STONES = vec(740, 400);

/** name, terrain, weather, money, roads, waves, boss, [width, height, pads, strength] | 0 */
const CAMPAIGN = [
${lines.join('\n')}
];
/** first map, last map, title, text */
export const CHAPTERS = [
${regions.map((r, i) => `  { from: ${r.start}, to: ${r.end}, name: ${q(chapters[i][0])}, text: ${q(chapters[i][1])} },`).join('\n')}
];
/** Left half only, the right half is the point mirror (width - x, height - y) */
export const FEUD_MAPS = [
${feud.join('\n')}
];
/** Letters of the original wave scripts: [kind, count, gap] */
const LETTERS = { l: ['line', 4, 0.8], s: ['scout', 4, 0.61], g: ['guard', 2, 1.05], h: ['horse', 3, 0.78], f: ['standard', 1, 1], b: ['chief', 1, 1] };

const points = (text) => text.split(' ').map((p) => p.split(',').map(Number));
const point = (text) => vec(...text.split(',').map(Number));

/** "a|n:b" = main road a, second road b that joins a at corner n */
function campaignRoads(text) {
  const [first, ...more] = text.split('|'), main = points(first);
  return [new Path(main), ...more.map((t) => {
    const [at, own] = t.split(':');
    return new Path([...points(own), ...main.slice(+at)]);
  })];
}
/** Waves as groups [road, kind, count, gap, start] */
function campaignWaves(text) {
  return text.split(' ').map((wave, i) => ({
    title: WAVE_TITLES[i % WAVE_TITLES.length],
    groups: wave.split('/').flatMap((letters, road) => [...letters].map((letter, k) => {
      const [kind, count, gap] = LETTERS[letter];
      return [road, kind, count, gap, k ? 0.52 : road * 1.25];
    })),
  }));
}
/** Building sites, the generator of the original (dense = false) or a tighter one for more players */
export function makePads(roads, { width, height, count, seed, river = false, dense = false, big = false }) {
  const rng = createRandom(2381 + seed), found = [], gap = dense ? (big ? 118 : 106) : 134;
  const [near, far, tries] = dense ? [74, 170, 2600] : [76, 166, big ? 1300 : 630];
  for (let i = 0; i < tries; i++) {
    const p = vec(73 + Math.round(rng() * (width - 159)), 83 + Math.round(rng() * (height - 159)));
    let away = Infinity;
    for (const road of roads) away = Math.min(away, dist(road.closest(p), p));
    if (away < near || away > far || (river && Math.abs(p.x - 530) < 86)) continue;
    if (dense ? roads.some((r) => dist(p, r.at(r.length)) < 120) : dist(p, roads[0].at(roads[0].length)) < 128) continue;
    let cover = 0;
    for (const road of roads) for (let d = 0; d < road.length; d += 34) if (dist(p, road.at(d)) < 178) cover++;
    found.push({ p, value: Math.min(dense ? 24 : 20, cover) + rng() * 3 });
  }
  const pads = [];
  const pick = (space) => {
    let best = -Infinity, at = null;
    for (const { p, value } of found) {
      let free = 370;
      for (const q of pads) free = Math.min(free, dist(p, q));
      if (free < space) continue;
      const v = value + free * (pads.length % 2 ? 0.065 : 0.022);
      if (v > best) {
        best = v;
        at = p;
      }
    }
    if (at) pads.push(at);
    return !!at;
  };
  while (pads.length < count && (pick(gap) || (dense && pick(100))));
  return pads;
}

/**
 * The field a battle is fought on. The view reads the same object.
 * @typedef {object} Field
 * @property {string} key 'feud:0' or 'map:12', same key = same scenery
 * @property {number} id @property {string} name @property {string} text @property {number} chapter
 * @property {'sun'|'wind'|'rain'|'night'|'frost'|'mist'|'heat'} weather
 * @property {number} terrain 0 meadow, 1 river, 2 night forest, 3 rocks (as in the original)
 * @property {{width:number,height:number}|undefined} size undefined = 1000 x 600
 * @property {number} width @property {number} height
 * @property {boolean} duel two villages
 * @property {number} river x of the river, 0 = none (terrain 1 has its own at x 530)
 * @property {Path[]} roads each with .side
 * @property {number[]} gates first road of every side
 * @property {{x:number,y:number,side:number}[]} sites
 * @property {{x:number,y:number}} start hero start in co-op
 * @property {{gate:{x,y},pen:{x,y},barn:{x,y},bridge:{x,y},center:{x,y}}[]} village one per side
 * @property {string|null} toy @property {string|null} boss
 * @property {{title:string,groups:any[]}[]} waves empty in a Feud
 * @property {number} money @property {number} strength health factor of the map
 */
const cache = new Map();
/** @param {{mode:'feud'|'campaign'|'night', map:number, sizes:number[]}} cfg sizes: players per side (bots count) @returns {Field} */
export function loadMap({ mode, map, sizes }) {
  const key = (mode === 'feud' ? 'feud:' : 'map:') + map + ':' + sizes.join('-');
  if (!cache.has(key)) cache.set(key, mode === 'feud' ? feudField(map, sizes) : campaignField(map, sizes[0]));
  return cache.get(key);
}
function feudField(index, sizes) {
  const m = FEUD_MAPS[index], { width, height } = FEUD_SIZE, turn = (p) => vec(width - p.x, height - p.y), flip = (list) => list.map(([x, y]) => [width - x, height - y]);
  const single = sizes[0] === 1 && sizes[1] === 1 && m.roads.length > 1; // 1v1: a hay cart closes the shorter road
  let texts = m.roads.map(points);
  if (single) texts = [texts.map((t) => [new Path(t).length, t]).sort((a, b) => b[0] - a[0])[0][1]];
  const road = (corners, side) => Object.assign(new Path(corners), { side });
  const roads = [...texts.map((t) => road(t, 0)), ...texts.map((t) => road(flip(t), 1))];
  const pads = points(m.pads), sites = [];
  for (const side of [0, 1]) for (const [x, y] of pads.slice(0, SIDES[sizes[side] - 1].pads)) sites.push({ ...(side ? turn(vec(x, y)) : vec(x, y)), side });
  const left = { gate: point(m.gate), pen: point(m.pen), barn: point(m.barn), bridge: vec(740, texts[0][1][1]), center: vec(370, 400) };
  const right = Object.fromEntries(Object.entries(left).map(([k, p]) => [k, turn(p)]));
  return { key: 'feud:' + index + (single ? ':1' : ''), id: 48 + index, name: m.name, text: m.text, chapter: m.weather === 'frost' ? 8 : 0, weather: m.weather, terrain: m.weather === 'frost' ? 3 : 0, size: { ...FEUD_SIZE, strength: 1, pads: sites.length }, width, height, duel: true,
    river: RIVER.x, roads, gates: [0, texts.length], sites, start: roads[0].at(roads[0].length - 160), village: [left, right], toy: m.toy, boss: null, waves: [], money: 300, strength: m.roads.length > 1 ? (single ? 0.9 : 0.65) : 1, frozen: m.weather === 'frost' };
}
function campaignField(id, players) {
  const [name, terrain, weather, money, roadText, waveText, boss, big] = CAMPAIGN[id], row = COOP[players - 1];
  const roads = campaignRoads(roadText).map((r) => Object.assign(r, { side: 0 })), [width, height] = big || [1000, 600];
  const chapter = Math.max(0, CHAPTERS.findIndex((c) => id <= c.to)), count = big ? (row.bigPads ?? big[2]) : row.pads;
  const sites = makePads(roads, { width, height, count, seed: id, river: terrain === 1, dense: players > 1, big: !!big }).map((p) => ({ ...p, side: 0 }));
  const end = roads[0], gate = end.at(end.length);
  return { key: 'map:' + id, id, name, text: CHAPTERS[chapter].text, chapter, weather, terrain, size: big ? { width, height, pads: count, strength: big[3] } : undefined, width, height, duel: false,
    river: 0, roads, gates: [0], sites, start: nearestRoad(roads, end.at(end.length - 163)), village: [{ gate, pen: end.at(end.length * 0.55), barn: gate, bridge: end.at(0), center: end.at(end.length * 0.6) }], toy: null, boss: boss || null, waves: campaignWaves(waveText), money,
    strength: big ? big[3] : id < 30 ? 0.85 + 0.078 * id + (id > 11 ? 0.28 : 0) : [1.86, 2.46, 3.18, 2.18, 2.84, 3.16][id - 30], frozen: false };
}
export const campaignName = (id) => CAMPAIGN[id][0];
export const campaignInfo = (id) => ({ id, name: CAMPAIGN[id][0], weather: CAMPAIGN[id][2], waves: CAMPAIGN[id][5].split(' ').length, boss: CAMPAIGN[id][6] || null, big: !!CAMPAIGN[id][7] });
export const CAMPAIGN_COUNT = CAMPAIGN.length;
`);

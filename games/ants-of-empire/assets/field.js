// The battlefield: how big it is, where the colonies live and what stands on it.
//
// A battle has 2 or 4 colonies, on a map of 100 x 100 or 160 x 160 steps.
// Everything is written down once, for your colony in the bottom left corner, and
// turned around the middle of the map for the others. So every colony gets exactly
// the same land, and the forest of the big map only has to be made for one quarter.

export const WILD = -1; // the "team" of resources and of the Sun Relic while it is free

// The colony of the person at this device. Against bots it is 0. In a battle with friends
// everyone has another one. Only the screen may ask for it: the rules have to do exactly
// the same on every device.
export let ME = 0;
export const playAs = (team) => (ME = team);

export const COLOURS = ['#59f4d2', '#ff624c', '#bd93ff', '#f6f1df'];
export const WILD_COLOUR = '#ffd773';
export const colourOf = (team) => COLOURS[team] ?? WILD_COLOUR;

const grounds = {
  // `limit` is the most ants of one colony. `dx` and `dz` say how far the first
  // buildings moved compared to the small map.
  2: { size: 100, limit: 84, home: { x: 26, z: 64 }, dx: 0, dz: 0 },
  4: { size: 160, limit: 60, home: { x: 37, z: 123 }, dx: 11, dz: 59 },
};
export const groundOf = (state) => grounds[state.sides.length];

// The size of the map in play. Every step of the rules sets it first.
export let SIZE = 100;
export function useField(state) {
  SIZE = groundOf(state).size;
}

/* ---- Turning places from one colony to another ---- */

// Quarter turns between your colony and another one.
export const turnsOf = (state, team) => (team * 4) / state.sides.length;

function turned(p, turns, size) {
  let { x, z } = p;
  for (let k = 0; k < turns; k++) [x, z] = [size - z, x];
  return { x, z };
}
// The same place for `team` as `p` is for your colony, and the way back.
export const placeFor = (state, team, p) => turned(p, turnsOf(state, team), groundOf(state).size);
export const placeBack = (state, team, p) => turned(p, (4 - turnsOf(state, team)) % 4, groundOf(state).size);
// Directions turn with the place.
export const angleFor = (state, team, angle) => angle - (turnsOf(state, team) * Math.PI) / 2;

// A place near the nest of `team`, written the way it is on the small map.
export function near(state, team, x, z) {
  const { dx, dz } = groundOf(state);
  return placeFor(state, team, { x: x + dx, z: z + dz });
}
export const homeOf = (state, team) => placeFor(state, team, groundOf(state).home);

/* ---- Who fights whom ---- */

// Two against two: you and the white colony in the south against red and violet in the
// north. Colonies with the same number here (`party` of a side) are friends. In a battle
// without parties every colony is alone. Any other split works too.
export const PAIRS = [0, 1, 1, 0];
const partyOf = (state, team) => state.sides[team]?.party ?? team;
export const friends = (state, a, b) => a === b || partyOf(state, a) === partyOf(state, b);
export const inTeams = (state) => state.sides[0].party !== undefined;

export const playing = (state, team) => state.sides[team] && !state.sides[team].out;
const others = (state, team, wanted) =>
  state.sides.map((_, i) => i).filter((i) => i !== team && playing(state, i) && friends(state, i, team) === wanted);
export const rivals = (state, team) => others(state, team, false);
export const allies = (state, team) => others(state, team, true);

/* ---- The big maps ---- */

// Obstacles: [kind, x, z, radius]. Resources: [kind, x, z].
// Only the bottom left quarter: x from 0 to 80 and z from 80 to 160.
const everywhere = [
  ['pond', 53, 115, 4.9],
  ['tree', 24, 112, 3],
  ['rock', 43, 136, 2.25],
  ['stump', 21, 131, 2.5],
  ['tree', 18, 142, 3.1],
  ['tree', 4, 119, 3.2],
  ['tree', 35, 155, 3.6],
  ['tree', 4, 91, 3.6],
  ['rock', 7, 101, 1.95],
  ['tree', 54, 155, 3.4],
  ['tree', 8, 132, 3.3],
  ['tree', 5, 152, 3.6],
  ['tree', 73, 154, 3.5],
  ['rock', 21, 154, 2.1],
];
const special = [
  [
    ['pond', 28, 92, 5.9],
    ['rock', 51, 88, 2.3],
    ['rock', 52, 98, 1.9],
    ['tree', 57, 92, 3.3],
    ['stump', 15, 103, 2.9],
    ['stump', 60, 136, 2.45],
    ['rock', 57, 143, 2.1],
    ['tree', 69, 106, 3.1],
    ['pond', 71, 135, 5],
    ['tree', 64, 125, 2.8],
    ['tree', 11, 83, 3.2],
    ['tree', 37, 86, 2.9],
  ],
  [
    ['tree', 33, 98, 3.3],
    ['tree', 27, 89, 3.1],
    ['pond', 17, 95, 5.6],
    ['rock', 53, 99, 2.2],
    ['tree', 56, 86, 2.9],
    ['stump', 36, 90, 2.7],
    ['pond', 62, 141, 6],
    ['rock', 52, 143, 2.1],
    ['tree', 75, 129, 3.2],
    ['stump', 70, 106, 2.6],
    ['rock', 64, 103, 1.9],
    ['tree', 75, 142, 2.9],
  ],
  [
    ['pond', 28, 96, 5.6],
    ['pond', 58, 90, 5],
    ['tree', 13, 116, 3.1],
    ['tree', 18, 87, 3.2],
    ['rock', 37, 92, 2.3],
    ['rock', 52, 101, 2.1],
    ['tree', 70, 109, 3.2],
    ['stump', 58, 136, 2.8],
    ['tree', 68, 133, 3],
    ['rock', 73, 139, 2.3],
    ['stump', 66, 123, 2.4],
    ['tree', 32, 84, 2.8],
  ],
];
const closest = [
  ['food', 35, 131],
  ['leaf', 28, 124],
  ['amber', 40, 113],
];
const further = [
  [
    ['food', 19, 83],
    ['leaf', 41, 97],
    ['food', 34, 104],
    ['amber', 63, 97],
    ['leaf', 29, 141],
    ['food', 47, 144],
    ['amber', 51, 131],
    ['leaf', 65, 146],
    ['food', 73, 124],
    ['amber', 12, 117],
  ],
  [
    ['food', 12, 86],
    ['leaf', 44, 101],
    ['food', 26, 102],
    ['amber', 61, 96],
    ['leaf', 31, 143],
    ['food', 43, 147],
    ['amber', 51, 130],
    ['leaf', 67, 132],
    ['food', 71, 98],
    ['amber', 13, 122],
  ],
  [
    ['food', 25, 81],
    ['leaf', 21, 103],
    ['food', 38, 102],
    ['amber', 63, 100],
    ['leaf', 47, 146],
    ['food', 28, 139],
    ['amber', 51, 131],
    ['leaf', 73, 124],
    ['food', 62, 146],
    ['amber', 13, 124],
  ],
];

// Everything on the big map: the quarter above, turned for every colony.
export function bigMap(seed) {
  const four = (list, make) => list.flatMap((entry) => [0, 1, 2, 3].map((k) => make(entry, turned({ x: entry[1], z: entry[2] }, k, 160))));
  return {
    obstacles: four([...everywhere, ...special[seed - 1]], ([kind, , , r], p) => ({ kind, ...p, r })),
    deposits: four([...closest, ...further[seed - 1]], ([kind], p) => [kind, p.x, p.z]),
  };
}

// The trails on the ground: [width, points]. Trails that leave the quarter meet the
// one of the next colony.
const trails = {
  2: [
    [2.85, [[2, 63], [12, 62], [26, 64], [32, 61], [36, 55], [42, 50], [50, 50]]],
    [2.25, [[26, 64], [32, 68], [41, 65], [48, 61], [50, 50]]],
    [2.05, [[24, 62], [24, 57], [29, 52], [29, 44], [23, 36], [23, 27], [26, 19], [38, 16], [50, 19]]],
    [1.95, [[26, 64], [22, 68], [24, 72], [21, 79], [24, 89], [17, 99]]],
    [2.4, [[21, 80], [28, 81], [39, 77], [47, 78], [50, 81]]],
    [1.95, [[50, 50], [51, 41], [47, 33], [50, 19]]],
    [1.8, [[4, 20], [14, 27], [23, 27]]],
  ],
  4: [
    [2.85, [[2, 125], [14, 124], [37, 123], [43, 120], [46, 112], [55, 106], [66, 96], [80, 80]]],
    [2.25, [[37, 123], [43, 128], [53, 124], [60, 120], [70, 115], [80, 116]]],
    [2.05, [[36, 122], [34, 115], [37, 107], [45, 104], [46, 92], [44, 80]]],
    [1.95, [[37, 123], [32, 128], [31, 135], [24, 137], [26, 148], [28, 159]]],
    [2.2, [[24, 137], [37, 141], [49, 138], [54, 131], [66, 130], [80, 116]]],
    [1.8, [[2, 111], [17, 108], [24, 104], [38, 105]]],
  ],
};
export const trailsOf = (state) => trails[state.sides.length];

/* ---- Saves ---- */

// Saves from before the big map had one rival, and counted the wilds as team 2.
export function upToDate(state) {
  if (state.sides.some((side) => side.ai) || !state.ai) return state;
  for (const e of state.entities) if (e.team === 2) e.team = WILD;
  if (state.claim?.team === 2) state.claim.team = WILD;
  state.sides[0].fence = state.fence;
  state.sides[1].fence = state.rivalFence;
  state.sides[1].ai = state.ai;
  delete state.fence;
  delete state.rivalFence;
  delete state.ai;
  return state;
}

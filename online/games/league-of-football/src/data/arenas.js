// What the simulation needs to know about an arena. Colours and geometry live in src/view/arena. Owner: core.
// half: half width (x) and half length (z) of the pitch. Blue (team 0) attacks -z, red (team 1) attacks +z.

/** @typedef {{id:string,name:string,hint:string,halfW:number,halfL:number,goalW:number,goalH:number,goalDepth:number,corner:number,wall:number,roof:number,
 *   zone:[number,number], vents:[number,number][], ventEvery:number}} Arena */
/** @type {Record<string, Arena>} */
export const ARENAS = {
  colosseum: { id: 'colosseum', name: 'Grand Colosseum', hint: 'Pure football under the lights', halfW: 19, halfL: 26, goalW: 6.4, goalH: 2.45, goalDepth: 1.9, corner: 4.2, wall: 0.74, roof: 0, zone: [16, 9], vents: [], ventEvery: 0 },
  skyforge: { id: 'skyforge', name: 'Skyforge', hint: 'Steam vents launch anything', halfW: 16, halfL: 22, goalW: 6.4, goalH: 2.45, goalDepth: 1.9, corner: 3.6, wall: 0.74, roof: 0, zone: [14, 8], vents: [[-11, -14], [11, -14], [-11, 14], [11, 14]], ventEvery: 6 },
  undercage: { id: 'undercage', name: 'The Undercage', hint: 'Small, fast, everything bounces', halfW: 11, halfL: 16, goalW: 5.2, goalH: 2.2, goalDepth: 1.7, corner: 2.8, wall: 0.86, roof: 9, zone: [11, 6], vents: [], ventEvery: 0 },
};
export const ARENA_IDS = Object.keys(ARENAS);
/** "auto" picks the arena by team size. */
export const autoArena = (perTeam) => ['undercage', 'undercage', 'skyforge', 'colosseum'][perTeam] ?? 'colosseum';

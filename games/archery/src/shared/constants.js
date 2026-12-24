// OWNER: architect. Shared constants. The game name is NOT decided: use GAME_NAME everywhere, never a literal.
export const GAME_NAME = 'ARCHERY';
export const STORAGE_PREFIX = 'archery-';
export const ME = 'you';
// Characters by Quaternius (RPG Characters, CC0). Every one gets the Ranger's bow and bow animations.
export const CHARS = ['Ranger', 'Rogue', 'Monk', 'Cleric', 'Warrior', 'Wizard'];
export const CHAR_URL = Object.fromEntries(CHARS.map(c => [c, `assets/${c}.fbx`]));
export const CHAR_WEAPON = { Rogue: 'Rogue_Dagger', Cleric: 'Cleric_Staff', Warrior: 'Warrior_Sword', Wizard: 'Wizard_Staff' };
// Races (cosmetic only: skin tone, body proportions, small head pieces; the hitbox never changes). Looks live in
// src/cosmetics/races.js; ids and skin-tone counts are here so the profile and net code can validate without three.js.
// src/net/town-rules.js keeps a copy (TOWN_RACES / TOWN_SKINS; net-test checks it).
export const RACE_IDS = ['human', 'elf', 'darkelf', 'dwarf', 'orc', 'ape', 'dragonborn'];
export const RACE_SKINS = { human: 4, elf: 6, darkelf: 2, dwarf: 1, orc: 6, ape: 6, dragonborn: 6 };
/** { race, skin } with unknown values -> human / 0 and the skin index clamped to the race's tones. */
export function normRace(race, skin) {
  // Saved Water Elf looks had four forms per tone. Preserve tone and body.
  if (race === 'waterelf') {
    const n = Math.floor(Number(skin));
    return {race:'elf', skin:n>=0 && n<12 ? 2*Math.floor(n/4)+n%2 : 0};
  }
  const r = RACE_IDS.includes(race) ? race : 'human', n = Math.floor(Number(skin));
  return { race: r, skin: n >= 0 && n < RACE_SKINS[r] ? n : 0 };
}
// Keep legacy ids valid for saved data and network peers.
export const HAIRSTYLES = ['Textured crop', 'Swept back', 'Side part', 'Tousled', 'High crest', 'Topknot'];
const FEMALE_HAIRSTYLES = ['Long waves', 'High ponytail', 'Side braid', 'Blunt bob', 'Twin braids', 'Twisted bun'];
export function hairNames(race, skin) {
  const look = fittedLook(race, skin);
  return look.race === 'elf' && look.skin % 2 === 1 ? FEMALE_HAIRSTYLES : HAIRSTYLES;
}
export const normHair = h => Number.isInteger(h) && h >= 0 && h < HAIRSTYLES.length ? h : 0;
export function hasHairChoice(race,skin){
  const look=fittedLook(race,skin);
  return look.race==='elf';
}
export const FANTASY_IDS = ['elf','orc','ape','dragonborn'];
export function fantasyLook(i){
  const race=FANTASY_IDS[i%FANTASY_IDS.length];
  return {race,skin:Math.floor(i/FANTASY_IDS.length)%RACE_SKINS[race]};
}
export function fittedLook(race,skin=0){
  if(race==='waterelf'||FANTASY_IDS.includes(race))return normRace(race,skin);
  return {race:race==='dwarf'?'ape':'elf',skin:skin&1};
}
export const ROSTER = [
  { id: ME, name: 'You', color: '#f4c542' },
  { id: 'b1', name: 'Rook', color: '#e4572e' },
  { id: 'b2', name: 'Wren', color: '#4ea8de' },
  { id: 'b3', name: 'Hawk', color: '#b07cd8' },
  { id: 'b4', name: 'Fox', color: '#59c27a' },
  { id: 'b5', name: 'Moss', color: '#ff9f43' },
];
export const isTouch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
// Co-op teams (team deathmatch). Index = sim player.team. UI colours: tokens.css --c-team-0 / --c-team-1 must match.
export const TEAMS = [
  { id: 0, name: 'Blue', color: '#4a8fe0', ink: '#a9cdf7' },
  { id: 1, name: 'Red', color: '#d8503c', ink: '#f5a99b' },
];

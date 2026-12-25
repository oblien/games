// The eight heroes. draw: seconds to full draw. body/head: damage at full draw. speed: arrow m/s. walk: m/s while drawing.
// look: ids of the original wardrobe (race, skin, outfit, bow). A second look adds 2 to skin, a third adds 4.

/**
 * @typedef {{id:string,name:string,text:string,cooldown:number,speed?:number,[k:string]:any}} Special
 * @typedef {{id:string,name:string,text:string,warn:number,[k:string]:any}} Ultimate
 * @typedef {{id:string,name:string,role:string,tip:string,color:string,draw:number,body:number,head:number,speed:number,walk:number,
 *   look:{race:string,skin:number,outfit:string,bow:string},hat:string,special:Special,ult:Ultimate,bot:{style:string,range:number}}} Hero
 */

/** @type {Hero[]} */
export const HEROES = [
  {
    id: 'fox', name: 'Fox', role: 'All-rounder', tip: 'Look behind you', color: '#42CFFF', hat: 'falcon',
    draw: 0.4, body: 34, head: 72, speed: 120, walk: 4.4,
    look: { race: 'elf', skin: 0, outfit: 'duskwing', bow: 'hunting' },
    special: { id: 'gust', name: 'Gust', text: 'Blows people away. Hats too.', cooldown: 9, radius: 3.5, damage: 10, push: 10, lift: 5, hatRadius: 5, hatPull: 4 },
    ult: { id: 'falcon', name: 'Falcon Heist', text: 'A falcon steals three hats for you.', warn: 0.5, speed: 28, length: 60, grab: 3, hats: 3, damage: 40, back: 1.6 },
    bot: { style: 'flanker', range: 14 },
  },
  {
    id: 'rook', name: 'Rook', role: 'Heavy hitter', tip: 'Keep moving away', color: '#FF5A14', hat: 'skull',
    draw: 0.75, body: 50, head: 82, speed: 96, walk: 3.2,
    look: { race: 'orc', skin: 0, outfit: 'emberfang', bow: 'heavy' },
    special: { id: 'boom', name: 'Boom', text: 'Goes boom. Stand back.', cooldown: 10, speed: 34, lob: true, radius: 3, damage: 45, edge: 20, push: 8, lift: 5, self: 15, selfPush: 11 },
    ult: { id: 'dragon', name: 'Dragon Drop', text: 'A dragon lands on that spot.', warn: 1.1, radius: 4.5, damage: 95, edge: 50, lift: 12 },
    bot: { style: 'brawler', range: 9 },
  },
  {
    id: 'wren', name: 'Wren', role: 'Sniper', tip: 'Close in on her', color: '#FFAD29', hat: 'sunhat',
    draw: 0.6, body: 32, head: 88, speed: 165, walk: 3.6,
    look: { race: 'elf', skin: 1, outfit: 'suncrest', bow: 'long' },
    special: { id: 'flare', name: 'Flare', text: 'Shows everyone hiding near it.', cooldown: 12, radius: 10, time: 4 },
    ult: { id: 'sunbeam', name: 'Sunbeam', text: 'Shoots through everything.', warn: 0.8, length: 60, radius: 0.5, damage: 80, head: 140, turn: 20 },
    bot: { style: 'sniper', range: 24 },
  },
  {
    id: 'hawk', name: 'Hawk', role: 'Trickster', tip: 'Wait for his landing', color: '#AD65FF', hat: 'banana',
    draw: 0.28, body: 26, head: 54, speed: 100, walk: 5,
    look: { race: 'ape', skin: 0, outfit: 'astral', bow: 'recurve' },
    special: { id: 'swap', name: 'Swap', text: 'Trade places with whoever it hits.', cooldown: 11, range: 30, damage: 15 },
    ult: { id: 'monkey', name: 'Monkey Business', text: 'Two fake Hawks. Which one is real?', warn: 0, time: 8, fakes: 2, peels: 3, peelTime: 10 },
    bot: { style: 'dancer', range: 13 },
  },
  {
    id: 'moss', name: 'Moss', role: 'Guard', tip: 'Go around him', color: '#8AFF5A', hat: 'flower',
    draw: 0.42, body: 30, head: 70, speed: 100, walk: 5.6,
    look: { race: 'dragonborn', skin: 0, outfit: 'thornveil', bow: 'wild' },
    special: { id: 'bramble', name: 'Bramble', text: 'Nobody runs through this.', cooldown: 11, radius: 2.8, time: 6, slow: 0.55, dps: 4, damage: 20, root: 1 },
    ult: { id: 'hedge', name: 'Royal Hedge', text: 'Only your team shoots through it.', warn: 0.4, width: 9, height: 2.6, thick: 0.8, health: 300, time: 8, heal: 12, healRadius: 3 },
    bot: { style: 'warden', range: 16 },
  },
  {
    id: 'snowdrop', name: 'Snowdrop', role: 'Shover', tip: 'Stay off the edge', color: '#6FD8FF', hat: 'snowglobe',
    draw: 0.6, body: 40, head: 68, speed: 150, walk: 3.6,
    look: { race: 'orc', skin: 1, outfit: 'frostguard', bow: 'frost' },
    special: { id: 'ice', name: 'Ice Rink', text: 'Nobody stops on ice.', cooldown: 12, radius: 4, time: 6, grip: 0.15, damage: 30, push: 9 },
    ult: { id: 'snowball', name: 'Snowball', text: 'Rolls up everyone in its way.', warn: 0.5, radius: 1.6, speed: 14, length: 32, damage: 55, hats: 2, health: 120 },
    bot: { style: 'edge', range: 10 },
  },
  {
    id: 'kite', name: 'Kite', role: 'Pest', tip: 'Bank early', color: '#38EDFF', hat: 'weathercock',
    draw: 0.48, body: 32, head: 68, speed: 110, walk: 4.2,
    look: { race: 'ape', skin: 1, outfit: 'aurora', bow: 'storm' },
    special: { id: 'rod', name: 'Lightning Rod', text: 'They get struck. So do their friends.', cooldown: 11, fuse: 1.6, damage: 35, radius: 3.5, splash: 18, hats: 1 },
    ult: { id: 'cloud', name: 'Storm Cloud', text: 'Hits the tallest tower first.', warn: 0.7, radius: 6.5, time: 6, every: 0.6, damage: 24 },
    bot: { style: 'chaser', range: 13 },
  },
  {
    id: 'raven', name: 'Raven', role: 'Hat thief', tip: 'Shoot the thief', color: '#FF59CF', hat: 'nest',
    draw: 0.62, body: 38, head: 74, speed: 100, walk: 3.4,
    look: { race: 'dragonborn', skin: 1, outfit: 'voidweave', bow: 'void' },
    special: { id: 'magnet', name: 'Magnet', text: 'All hats, one neat pile.', cooldown: 10, damage: 20, hats: 2, radius: 7 },
    ult: { id: 'rift', name: 'The Rift', text: 'Pulls everybody into one spot.', warn: 0.6, radius: 7, pull: 5.5, time: 1.6, damage: 45, core: 2.5 },
    bot: { style: 'thief', range: 15 },
  },
];
export const HERO_IDS = HEROES.map((h) => h.id);
export const HERO = Object.fromEntries(HEROES.map((h) => [h.id, h]));
/** Target Fair: everybody holds this bow. */
export const FAIR_BOW = { draw: 0.3, body: 0, head: 0, speed: 120, walk: 5 };
/** Special arrows a Royal Crate can lend. */
export const CRATE_SPECIALS = HEROES.map((h) => h.special.id);
export const SPECIAL = Object.fromEntries(HEROES.map((h) => [h.special.id, h.special]));
export const ULTIMATE = Object.fromEntries(HEROES.map((h) => [h.ult.id, h.ult]));
/** Everything that can fly off a bow. The position in this list is the number on the wire. */
export const ARROW_KINDS = ['arrow', 'gust', 'boom', 'flare', 'swap', 'bramble', 'ice', 'rod', 'magnet', 'falcon', 'dragon', 'sunbeam', 'monkey', 'hedge', 'snowball', 'cloud', 'rift', 'tomato'];

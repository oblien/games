// The six heroes: factors on data/tuning.js MOVE, texts and every number of their skill and ultimate. Owner: powers.
// `ready: false` hides a hero in the lobby and from bots. Set it to true when rules AND effects of skill and ultimate work.

/** @typedef {{id:string,name:string,number:number,element:string,color:string,job:string,blurb:string,ready:boolean,
 *   run:number,sprint:number,turn:number,shot:number,weight:number,size:number,hop:number,stats:Record<string,number>,
 *   skill:{name:string,text:string,icon:string,cooldown:number,aim:'none'|'dir'|'point',range?:number} & Record<string,any>,
 *   ult:{name:string,text:string,icon:string,windup:number,aim:'none'|'dir'|'point',range?:number} & Record<string,any>}} Hero */
/** @type {Record<string, Hero>} */
export const HEROES = {
  kira: {
    id: 'kira', name: 'KIRA', number: 9, element: 'frost', color: '#9be8ff', job: 'Playmaker', blurb: 'Skates through gaps and leaves the floor frozen.', ready: true,
    run: 1, sprint: 1, turn: 1, shot: 1, weight: 1, size: 1, hop: 1, stats: { Speed: 3, Shot: 3, Tricks: 4 },
    skill: { name: 'FROST DASH', text: 'Dash with the ball and leave an ice lane', icon: 'dash', cooldown: 8, aim: 'dir', distance: 7.5, time: 0.6, width: 2.4, laneTime: 4 },
    ult: { name: 'CRYO VORTEX', text: 'Freeze every rival around you, the ball comes to your feet', icon: 'snow', windup: 0.5, aim: 'none', radius: 7.5, freeze: 2, floorTime: 3 },
  },
  nova: {
    id: 'nova', name: 'NOVA', number: 7, element: 'void', color: '#c04bff', job: 'Finisher', blurb: 'Steps through people and shoots before they turn.', ready: true,
    run: 0.98, sprint: 1, turn: 0.96, shot: 1.08, weight: 1.05, size: 1.02, hop: 1, stats: { Speed: 3, Shot: 5, Tricks: 3 },
    skill: { name: 'VOID BLINK', text: 'Teleport with the ball. Land next to a rival to rob him', icon: 'eye', cooldown: 9, aim: 'point', range: 5.5, steal: 1.6, after: 0.35 },
    ult: { name: 'VOID SINGULARITY', text: 'A black hole pulls rivals and ball in, the ball ends at your feet', icon: 'magnet', windup: 0.45, aim: 'point', range: 12, radius: 8, pull: 1.4, throwOut: 12.5 },
  },
  zane: {
    id: 'zane', name: 'ZANE', number: 11, element: 'volt', color: '#ffd84d', job: 'Winger', blurb: 'Too fast to tackle, too loud to miss.', ready: true,
    run: 1.03, sprint: 1.06, turn: 1.15, shot: 0.96, weight: 0.9, size: 1, hop: 1, stats: { Speed: 5, Shot: 2, Tricks: 3 },
    skill: { name: 'VOLT SURGE', text: 'Two seconds of lightning speed. Touch rivals to zap them', icon: 'bolt', cooldown: 8, aim: 'none', time: 2, speed: 12.5, zap: 0.5, targets: 2 },
    ult: { name: 'THUNDERSTRIKE', text: 'Unstoppable for 5 s. Your next shot flies like thunder', icon: 'fire', windup: 0.35, aim: 'none', time: 5, speed: 1.3, shot: 38, zap: 0.9 },
  },
  brax: {
    id: 'brax', name: 'BRAX', number: 5, element: 'quake', color: '#ff8a3d', job: 'Defender', blurb: 'A walking wall that also builds walls.', ready: false,
    run: 0.93, sprint: 0.93, turn: 0.84, shot: 1.12, weight: 1.45, size: 1.16, hop: 0.95, stats: { Speed: 1, Shot: 5, Tricks: 2 },
    skill: { name: 'RAMPART', text: 'Raise a stone wall. The ball bounces off, people fly up', icon: 'shield', cooldown: 11, aim: 'dir', ahead: 2.2, width: 5, height: 1.9, depth: 0.7, time: 3.5, toss: 3 },
    ult: { name: 'EARTHSHAKER', text: 'Slam the ground. The ring throws rivals and ball into the air', icon: 'fist', windup: 0.55, aim: 'none', radius: 12, speed: 14, lift: 1.2, ballPop: 5 },
  },
  pip: {
    id: 'pip', name: 'PIP', number: 13, element: 'boom', color: '#ff6fb5', job: 'Trickster', blurb: 'Three balls, two of them are lies.', ready: false,
    run: 1.01, sprint: 1.01, turn: 1.18, shot: 0.93, weight: 0.7, size: 0.82, hop: 1.05, stats: { Speed: 4, Shot: 2, Tricks: 5 },
    skill: { name: 'FAKE OUT', text: 'Split the ball in three. Touching a fake one zaps', icon: 'swap', cooldown: 10, aim: 'dir', time: 2.5, zap: 0.5, spread: 28 },
    ult: { name: 'BIG BALL', text: 'A giant ball that only your team can push. It flattens rivals', icon: 'bomb', windup: 0.4, aim: 'none', time: 6, scale: 4, flat: 1.2, minSpeed: 3 },
  },
  ayla: {
    id: 'ayla', name: 'AYLA', number: 22, element: 'gale', color: '#5ef2a8', job: 'Aerial ace', blurb: 'Plays football one floor higher.', ready: false,
    run: 1, sprint: 1.02, turn: 1.05, shot: 0.97, weight: 0.85, size: 1, hop: 1.35, stats: { Speed: 3, Shot: 3, Tricks: 4 },
    skill: { name: 'UPDRAFT', text: 'A whirl that throws everything up. Shoot in the air to volley', icon: 'wind', cooldown: 9, aim: 'point', range: 3.5, radius: 1.8, time: 4, height: 4.2 },
    ult: { name: 'HURRICANE', text: 'Six seconds of wind towards the rival goal', icon: 'wing', windup: 0.5, aim: 'none', time: 6, ballAir: 5, ballGround: 2.5, rivals: 0.75, mates: 1.15 },
  },
};
export const HERO_IDS = Object.keys(HEROES);
/** Goalkeeper: a body like the others, no hero abilities of its own except these two. */
export const KEEPER = {
  id: 'warden', name: 'WARDEN', number: 1, element: 'rune', color: '#e0b25a', run: 1, sprint: 1, turn: 1.2, shot: 1, weight: 1.6, size: 1.15, hop: 1,
  skill: { name: 'ROCKET FIST', text: 'Punch the ball or a rival from 9 m', icon: 'fist', cooldown: 10, aim: 'dir', range: 9 },
  ult: { name: 'GIANT MITTS', text: 'Hands twice the size for 5 s', icon: 'hand', windup: 0.2, aim: 'none', time: 5 },
};
export const heroOf = (id) => HEROES[id] ?? KEEPER;
export const readyHeroes = () => HERO_IDS.filter((id) => HEROES[id].ready);

/** What a charged shot does. FLIGHT belongs to the last passer (charge 2 and 3), IMPACT to the shooter (charge 3). */
export const ELEMENTS = {
  frost: { color: '#9be8ff', name: 'FROST', flight: { name: 'BLACK ICE', width: 1.6, time: 3 }, impact: { name: 'FREEZE', radius: 4, freeze: 1.2 } },
  void: { color: '#c04bff', name: 'VOID', flight: { name: 'PHASE', from: 0.25, time: 0.3 }, impact: { name: 'IMPLODE', radius: 6, lift: 1 } },
  volt: { color: '#ffd84d', name: 'VOLT', flight: { name: 'ZIGZAG', width: 0.9, every: 0.16 }, impact: { name: 'CHAIN', targets: 3, zap: 0.9, radius: 9 } },
  quake: { color: '#ff8a3d', name: 'QUAKE', flight: { name: 'CANNONBALL', keep: 0.85 }, impact: { name: 'CRATER', radius: 5, lift: 1 } },
  boom: { color: '#ff6fb5', name: 'BOOM', flight: { name: 'SPLIT', spread: 9, time: 0.5 }, impact: { name: 'PARTY', radius: 5, push: 9, confetti: 1.5 } },
  gale: { color: '#5ef2a8', name: 'GALE', flight: { name: 'BIG BEND', bend: 2.2, time: 1.2 }, impact: { name: 'TWISTER', radius: 5, lift: 1, height: 3 } },
  rune: { color: '#ffe9b0', name: 'RUNE', flight: { name: 'LASER', time: 0.6, speed: 1.08 }, impact: null },
};

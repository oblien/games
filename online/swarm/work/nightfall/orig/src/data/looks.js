// Colours, clothes, faces, poses. Owner: actors. The order of POSES, FACES and COLORS is on the wire: append only.

/** Ten colours. Each has a symbol on name tag, boots and vote pearl, so nobody needs to tell colours apart. `ink` is readable on it. */
export const COLORS = [
  { id: 'pink', name: 'Pink', hex: '#ff70a9', symbol: 'heart', ink: '#071733' },
  { id: 'mint', name: 'Mint', hex: '#24e6ce', symbol: 'drop', ink: '#071733' },
  { id: 'gold', name: 'Gold', hex: '#ffc72f', symbol: 'star', ink: '#071733' },
  { id: 'violet', name: 'Violet', hex: '#a480ff', symbol: 'moon', ink: '#071733' },
  { id: 'red', name: 'Red', hex: '#ff6148', symbol: 'flame', ink: '#071733' },
  { id: 'lime', name: 'Lime', hex: '#70de47', symbol: 'leaf', ink: '#071733' },
  { id: 'blue', name: 'Blue', hex: '#56acff', symbol: 'wave', ink: '#071733' },
  { id: 'pearl', name: 'Pearl', hex: '#f4f3fc', symbol: 'ring', ink: '#071733' },
  { id: 'cocoa', name: 'Cocoa', hex: '#a56a4b', symbol: 'paw', ink: '#ffffff' },
  { id: 'onyx', name: 'Onyx', hex: '#3a4766', symbol: 'bolt', ink: '#ffffff' },
];

export const POSES = [
  'idle', 'walk', 'run', 'panic', 'work', 'kneel', 'crank', 'carry', 'push', 'hold', 'enter', 'exit', 'lunge', 'fall', 'ghost', 'swell',
  'balloon', 'slapped', 'blind', 'sit', 'point', 'shrug', 'bang', 'wave', 'cheer', 'dance', 'throw', 'cling', 'sleep', 'scan', 'whack', 'drag',
];
export const FACES = ['neutral', 'happy', 'laughing', 'scared', 'screaming', 'suspicious', 'shocked', 'sleepy', 'crying', 'angry', 'smug', 'dizzy'];
export const EMOTES = ['wave', 'laugh', 'shock', 'cry', 'angry', 'dance', 'point', 'shrug'];

/** level: unlocked at this level. deed: unlocked by story/progress.js. Index is on the wire: append only. */
export const HATS = [
  { id: 'none', name: 'No hat', level: 1 }, { id: 'hard', name: 'Hard hat', level: 1 }, { id: 'party', name: 'Party hat', level: 2 }, { id: 'snorkel', name: 'Snorkel', level: 5 },
  { id: 'cone', name: 'Traffic cone', level: 7 }, { id: 'bowl', name: 'Fish bowl helmet', level: 9 }, { id: 'duck', name: 'Rubber duck', level: 13 }, { id: 'captain', name: "Captain's hat", level: 17 },
  { id: 'nose', name: 'Clown nose', deed: 'clown' }, { id: 'halo', name: 'Halo', deed: 'plankton' }, { id: 'monocle', name: 'Monocle', deed: 'sherlock' }, { id: 'sock', name: 'Wet sock', deed: 'victim' },
  { id: 'goggles', name: 'Veteran goggles', deed: 'veteran' },
];
export const BOOTS = [
  { id: 'yellow', name: 'Yellow boots', level: 1, hex: '#ffcf2e' }, { id: 'red', name: 'Red boots', level: 3, hex: '#ff5a4a' }, { id: 'striped', name: 'Striped boots', level: 11, hex: '#ffcf2e', hex2: '#1d3157' },
  { id: 'disco', name: 'Disco boots', level: 19, hex: '#c77dff', hex2: '#63f8e5' },
];
/** How your victim goes. Seen by the victim for 1.4 s. */
export const STYLES = [
  { id: 'boot', name: 'Boot', level: 1 }, { id: 'bubble', name: 'Bubble Wrap', level: 4 }, { id: 'plunger', name: 'Plunger', level: 12 }, { id: 'anchor', name: 'Falling Anchor', level: 16 },
];
export const DANCES = [{ id: 'hop', name: 'Happy Hop', level: 1 }, { id: 'worm', name: 'The Worm', level: 8 }, { id: 'moon', name: 'Moon Wiggle', level: 18 }];
export const EXITS = { reef: ['tube', 'clam'], trench: ['crane', 'teeth'], none: 'duck' };

/** Moments of the close-up scenes in ms, for picture (actors) and sound (jobs) alike. */
export const SCENES = {
  kill: { ms: 1400, hit: 450 }, // hit: the boot lands, the picture inverts for two frames
  exit: { ms: 5000, shut: 900, launch: 1900, far: 3300, gag: 4000 }, // glass shuts, whoosh, silhouette outside, the joke
  stay: { ms: 2000, gag: 900 }, // nobody leaves: a rubber duck
  win: { ms: 5000, burst: 600 },
};

/** Wind-ups: the character decides name, colour and habits (sim/bots.js). */
export const WINDUPS = [
  { id: 'fizz', name: 'Fizz', color: 5, hat: 2 }, { id: 'noodle', name: 'Noodle', color: 2, hat: 0 }, { id: 'biscuit', name: 'Biscuit', color: 8, hat: 1 },
  { id: 'turnip', name: 'Turnip', color: 3, hat: 0 }, { id: 'gadget', name: 'Gadget', color: 6, hat: 3 }, { id: 'pearl', name: 'Pearl', color: 7, hat: 0 },
  { id: 'rascal', name: 'Rascal', color: 4, hat: 4 }, { id: 'crumb', name: 'Crumb', color: 0, hat: 1 }, { id: 'dot', name: 'Dot', color: 1, hat: 0 }, { id: 'pickle', name: 'Pickle', color: 9, hat: 6 },
];
/** @typedef {{color:number,hat:number,boots:number,style:number,dance:number}} Look indexes into the tables above */
/** @type {Look} */
export const DEFAULT_LOOK = { color: 0, hat: 1, boots: 0, style: 0, dance: 0 };

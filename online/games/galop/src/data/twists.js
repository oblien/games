// The road cards. Every ride after the first draws one. A twist only changes numbers the simulation reads through modsOf(), and how the road looks.
/** @typedef {{clock:number,dash:number,strings:number,baskets:number,gap:[number,number],kinds:[string,number][]|null,shoes:boolean,draft:number,wide:number,mud:boolean,clean:number,see:number}} Mods */
export const PLAIN = Object.freeze({ clock: 1, dash: 1, strings: 0, baskets: 1, gap: [55, 80], kinds: null, shoes: true, draft: 1, wide: 1, mud: false, clean: 1, see: 1 });
export const TWISTS = [
  { id: 'plain', name: 'The Old Road', text: 'No surprises. Except your friends.', mods: {} },
  { id: 'feast', name: 'Feast Day', text: 'Baskets everywhere.', mods: { baskets: 2.2 } },
  { id: 'fog', name: 'Fog in the Dale', text: 'You will hear them before you see them.', mods: { see: 0.28 } },
  { id: 'string', name: 'Two Strings', text: 'One more string of sausages.', mods: { strings: 1 } },
  { id: 'moon', name: 'Hungry Moon', text: 'The moon fills up much faster.', mods: { clock: 0.72, dash: 0.8 } },
  { id: 'rain', name: 'After the Rain', text: 'Water on the road, mud at the edges.', mods: { kinds: [['water', 7], ['hay', 2], ['rail', 1]], mud: true } },
  { id: 'hunt', name: 'Hunting Fences', text: 'Twice the fences. A clean jump gives twice the speed.', mods: { gap: [30, 44], kinds: [['rail', 7], ['hay', 2], ['water', 1]], clean: 2 } },
  { id: 'fat', name: 'Second Helpings', text: 'All horses are fat today.', mods: { wide: 1.45 } },
  { id: 'dry', name: 'Long Way Home', text: 'No horseshoes. Rest behind the others.', mods: { shoes: false, draft: 1.6 } },
];
const cache = TWISTS.map((t) => Object.freeze({ ...PLAIN, ...t.mods }));
export const modsOf = (twist) => cache[twist] ?? cache[0];

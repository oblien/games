// Half-time and Duel cards. `mods` multiply body values (see bodyMods in sim/body.js), `rule` names a special case in sim/powers/boosts.js.
// `look` is what the heroes view shows on the body. Owner: powers. Only cards with ready: true are dealt.
// mods keys: run sprint turn accel hop hopCooldown leapCost aftertouch trap shotSpeed slide poke recover size weight shotLoad perfect skillCooldown knock volley

/** @typedef {{id:string,name:string,text:string,price:string,icon:string,wild?:boolean,ready:boolean,mods?:Record<string,number>,rule?:string,look?:string}} Boost */
/** @type {Record<string, Boost>} */
export const BOOSTS = {
  bigHead: { id: 'bigHead', name: 'BIG HEAD', text: 'Volleys reach 45 % further and fly faster', price: 'Hops are lower', icon: 'user', ready: true, mods: { volley: 1.45, hop: 0.85 }, look: 'head' },
  springs: { id: 'springs', name: 'SPRING HEELS', text: 'Hop as high as the crossbar, twice as often', price: 'Everyone hears you', icon: 'jump', ready: true, mods: { hop: 2.4, hopCooldown: 0.5 }, look: 'springs' },
  banana: { id: 'banana', name: 'BANANA BOOTS', text: 'Your shots bend twice as much', price: 'Straight shots drift', icon: 'wind', ready: true, mods: { aftertouch: 2 }, rule: 'drift', look: 'banana' },
  sticky: { id: 'sticky', name: 'STICKY TOES', text: 'The ball sticks to you from further away', price: 'Weaker kicks', icon: 'magnet', ready: true, mods: { trap: 1.45, shotSpeed: 0.96 }, look: 'gum' },
  longLegs: { id: 'longLegs', name: 'LONG LEGS', text: 'Slides and pokes reach much further', price: 'Slower to get up', icon: 'run', ready: true, mods: { slide: 1.45, poke: 1.3, recover: 1.15 }, look: 'legs' },
  tiny: { id: 'tiny', name: 'TINY TERROR', text: 'Small, quick and hard to hit', price: 'Flies further when hit', icon: 'down', ready: true, mods: { size: 0.62, sprint: 1.08, weight: 0.6 }, look: 'tiny' },
  heavy: { id: 'heavy', name: 'HEAVY METAL', text: 'Sprint into a carrier and the ball pops free', price: 'Slower on foot', icon: 'shield', ready: true, mods: { size: 1.2, run: 0.95, sprint: 0.95, knock: 0.5, weight: 1.5 }, rule: 'ram', look: 'armour' },
  rocket: { id: 'rocket', name: 'ROCKET BOOTS', text: 'Sprint faster, leap for half the energy', price: 'Wide turns', icon: 'fire', ready: true, mods: { sprint: 1.1, leapCost: 0.5, turn: 0.88 }, look: 'rockets' },
  stamp: { id: 'stamp', name: 'DOUBLE STAMP', text: 'Every 10 s your pass charges twice', price: '', icon: 'pass', ready: true, rule: 'stamp', look: 'stamp' },
  quickDraw: { id: 'quickDraw', name: 'QUICK DRAW', text: 'Shots load twice as fast, wider gold zone', price: '', icon: 'aim', ready: true, mods: { shotLoad: 0.5, perfect: 1.5 }, look: 'holster' },
  encore: { id: 'encore', name: 'ENCORE', text: 'Your skill comes back 30 % sooner', price: '', icon: 'refresh', ready: true, mods: { skillCooldown: 0.7 }, look: 'hourglass' },
  lastLaugh: { id: 'lastLaugh', name: 'LAST LAUGH', text: 'Whoever knocks you down falls with you', price: '', icon: 'smile', ready: false, rule: 'lastLaugh', look: 'jester' },
  sock: { id: 'sock', name: 'GOLDEN SOCK', text: 'Your next goal counts one more', price: 'Whoever tackles you takes it', icon: 'star', wild: true, ready: false, rule: 'sock', look: 'sock' },
  colossus: { id: 'colossus', name: 'COLOSSUS', text: 'Huge. Nobody knocks you down', price: 'Slower', icon: 'fist', wild: true, ready: true, mods: { size: 1.5, run: 0.88, sprint: 0.88, knock: 0, weight: 3 }, look: 'colossus' },
  wideLoad: { id: 'wideLoad', name: 'WIDE LOAD', text: 'The rival goal grows by 1.2 m for 40 s', price: '', icon: 'plus', wild: true, ready: false, rule: 'wideLoad', look: '' },
};
export const readyBoosts = (wild = false) => Object.values(BOOSTS).filter((b) => b.ready && !!b.wild === wild).map((b) => b.id);

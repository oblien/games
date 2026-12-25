// The Chaos Cup reel. `env` changes the physics for host and predicting clients, `mods` changes bodies, `rule` is a special case. Owner: powers.

/** @typedef {{id:string,name:string,text:string,icon:string,ready:boolean,env?:Record<string,number>,mods?:Record<string,number>,rule?:string}} Card */
/** @type {Card[]} index + 1 travels in the snapshot, 0 = no card */
export const CARDS = [
  { id: 'lowGravity', name: 'LOW GRAVITY', text: 'Everything floats', icon: 'up', ready: false, env: { gravity: 0.35 }, mods: { hop: 2.2 } },
  { id: 'iceRink', name: 'ICE RINK', text: 'No grip, more speed', icon: 'snow', ready: false, env: { ice: 1 } },
  { id: 'tripleBall', name: 'TRIPLE BALL', text: 'Three balls, play never stops', icon: 'plus', ready: false, rule: 'balls' },
  { id: 'giantBall', name: 'GIANT BALL', text: 'It rolls over people', icon: 'bomb', ready: false, env: { ball: 4 }, rule: 'giant' },
  { id: 'runawayGoals', name: 'RUNAWAY GOALS', text: 'The goals slide sideways', icon: 'swap', ready: false, rule: 'goals' },
  { id: 'tinyTown', name: 'TINY TOWN', text: 'Everyone is small', icon: 'down', ready: false, mods: { size: 0.6 } },
  { id: 'blackout', name: 'BLACKOUT', text: 'Only the glow is left', icon: 'eye', ready: false },
  { id: 'bumpers', name: 'BUMPERS', text: 'Pinball time', icon: 'magnet', ready: false, rule: 'bumpers' },
];

// Sides and kits. `card` is the one sentence on the role card (eight words at most). Owner: core.
// target: 'actor' needs a player in range, 'body', 'hatch', 'none'. wait = cooldown in seconds. perTide = charges per tide (0 = by cooldown only).
// p: 1 must, 2 should, 3 only if everything else is finished. The conductor deals only kits with built: true.

export const SIDES = {
  crew: { name: 'CREW', color: '#63f8e5', goal: 'Charge the sub. Find the Lurker.' },
  lurker: { name: 'LURKER', color: '#ff627b', goal: 'Remove them. Lie about it.' },
  drifter: { name: 'DRIFTER', color: '#ffda3a', goal: 'You have your own plan.' },
};

/** @typedef {{id:string,side:string,name:string,icon:string,card:string,button:string|null,target:string,range:number,wait:number,perTide:number,built:boolean,p:number,n:Record<string,number>}} Kit */
/** @type {Record<string, Kit>} */
export const KITS = {
  deckhand: { id: 'deckhand', side: 'crew', name: 'Deckhand', icon: 'sonar', card: 'See how many are in each room', button: 'Sonar', target: 'none', range: 0, wait: 30, perTide: 0, built: true, p: 1, n: { lasts: 6 } },
  medic: { id: 'medic', side: 'crew', name: 'Medic', icon: 'shield', card: 'Give someone a shield bubble', button: 'Shield', target: 'actor', range: 2.4, wait: 3, perTide: 1, built: true, p: 1, n: { popWait: 12 } },
  plumber: { id: 'plumber', side: 'crew', name: 'Plumber', icon: 'wrench', card: 'Use tunnels and weld hatches shut', button: 'Weld', target: 'hatch', range: 1.6, wait: 3, perTide: 1, built: true, p: 1, n: { hide: 6, tunnelWait: 20, weld: 1.5 } },
  spark: { id: 'spark', side: 'crew', name: 'Spark', icon: 'bolt', card: 'Flash everyone close to you', button: 'Flash', target: 'none', range: 5, wait: 35, perTide: 0, built: true, p: 2, n: { blind: 1.6, noKill: 3 } },
  tracker: { id: 'tracker', side: 'crew', name: 'Tracker', icon: 'pin', card: 'Stick a tag on someone', button: 'Tag', target: 'actor', range: 2, wait: 40, perTide: 0, built: true, p: 2, n: { lasts: 45 } },
  lookout: { id: 'lookout', side: 'crew', name: 'Lookout', icon: 'buoy', card: 'Drop buoys that remember visitors', button: 'Buoy', target: 'none', range: 0, wait: 6, perTide: 2, built: false, p: 2, n: { radius: 3, visitors: 4 } },
  coroner: { id: 'coroner', side: 'crew', name: 'Coroner', icon: 'magnifier', card: 'Read what a body tells you', button: 'Examine', target: 'body', range: 1.6, wait: 0, perTide: 0, built: false, p: 2, n: { read: 2.5 } },
  captain: { id: 'captain', side: 'crew', name: 'Captain', icon: 'anchor', card: 'Once: your vote counts three times', button: null, target: 'none', range: 0, wait: 0, perTide: 0, built: false, p: 3, n: { votes: 3 } },
  stalker: { id: 'stalker', side: 'lurker', name: 'Stalker', icon: 'wind', card: 'Sprint for a moment', button: 'Sprint', target: 'none', range: 0, wait: 25, perTide: 0, built: true, p: 1, n: { lasts: 1.5, factor: 1.7, wake: 2 } },
  inkjet: { id: 'inkjet', side: 'lurker', name: 'Inkjet', icon: 'cloud', card: 'Fill the room with ink', button: 'Ink', target: 'none', range: 0, wait: 30, perTide: 0, built: true, p: 1, n: { radius: 4, lasts: 8, sight: 1.2 } },
  puffer: { id: 'puffer', side: 'lurker', name: 'Puffer', icon: 'puffer', card: 'Shoot a dart. They inflate and pop', button: null, target: 'actor', range: 4, wait: 0, perTide: 0, built: true, p: 1, n: { swellAfter: 4, popAfter: 10, speed: 0.7 } },
  mimic: { id: 'mimic', side: 'lurker', name: 'Mimic', icon: 'mask', card: "Wear someone else's look", button: 'Copy', target: 'actor', range: 2.4, wait: 32, perTide: 0, built: true, p: 2, n: { change: 1, lasts: 14, puddle: 5 } },
  janitor: { id: 'janitor', side: 'lurker', name: 'Janitor', icon: 'mop', card: 'Drag bodies and hide them', button: 'Drag', target: 'body', range: 1.6, wait: 4, perTide: 0, built: false, p: 2, n: { haul: 1.5, streak: 10 } },
  clownfish: { id: 'clownfish', side: 'drifter', name: 'Clownfish', icon: 'nose', card: 'Get yourself voted out', button: 'Honk', target: 'none', range: 0, wait: 20, perTide: 0, built: true, p: 1, n: { tideLoss: 15 } },
  barnacle: { id: 'barnacle', side: 'drifter', name: 'Barnacle', icon: 'barnacle', card: 'Your host must win. Cling to them', button: 'Cling', target: 'actor', range: 1.6, wait: 15, perTide: 0, built: false, p: 2, n: { lasts: 10 } },
  hermit: { id: 'hermit', side: 'drifter', name: 'Hermit', icon: 'shell', card: 'Take the kit of a body', button: 'Take', target: 'body', range: 1.6, wait: 0, perTide: 0, built: false, p: 3, n: { take: 2 } },
};
export const KIT_IDS = Object.keys(KITS);

/** What the host's Roles option puts into the bag. Crew places that stay empty become Deckhands (at least a third always are). */
export const SPICE = {
  mild: { crew: ['medic', 'plumber'], lurker: ['stalker', 'inkjet'], drifter: [], drifters: () => 0 },
  medium: { crew: ['medic', 'plumber', 'spark', 'tracker', 'lookout'], lurker: ['stalker', 'inkjet', 'puffer', 'mimic'], drifter: ['clownfish'], drifters: (n, table) => table },
  wild: {
    crew: ['medic', 'plumber', 'spark', 'tracker', 'lookout', 'coroner', 'captain'], lurker: ['stalker', 'inkjet', 'puffer', 'mimic', 'janitor'],
    drifter: ['clownfish', 'barnacle', 'hermit'], drifters: (n) => (n >= 9 ? 2 : n >= 6 ? 1 : 0),
  },
};

// Days, crew scaling, incidents and money. DESIGN.md 3.3, 3.6 and 9.1.

/**
 * plan: [seconds after opening, incident, extra]. stars: prices for a crew of 4, multiplied by CREW.stars.
 * arrivals: factor on shoppers per minute. vans: first van order, from which crew.
 */
export const DAYS = [
  { id: 'mon', name: 'MON', title: 'Opening day', map: 'corner-shop', length: 150, patience: 42, arrivals: 1.35, vanAt: 40, vanCrew: 4, stars: [1400, 1800, 2250],
    plan: [[50, 'thief'], [70, 'boss'], [105, 'rush']] },
  { id: 'tue', name: 'TUE', title: 'Delivery day', map: 'big-box', length: 180, patience: 40, arrivals: 1, vanAt: 25, vanCrew: 2, stars: [1400, 1900, 2350],
    plan: [[20, 'truck', 'fridge'], [55, 'fight'], [80, 'boss'], [110, 'goat'], [130, 'thief'], [150, 'rush']] },
  { id: 'wed', name: 'WED', title: 'Over the counter', map: 'the-hatch', length: 180, patience: 40, arrivals: 1.1, vanAt: 25, vanCrew: 2, stars: [1500, 2000, 2500],
    plan: [[15, 'truck'], [50, 'thief', 2], [75, 'boss'], [100, 'truck', 'piano'], [105, 'sale'], [150, 'rush']] },
  { id: 'thu', name: 'THU', title: 'Cold snap', map: 'deep-freeze', length: 180, patience: 38, arrivals: 0.95, vanAt: 25, vanCrew: 2, stars: [1400, 1850, 2300],
    plan: [[25, 'leak'], [40, 'thief'], [60, 'cake'], [85, 'fight'], [95, 'boss'], [120, 'goat'], [145, 'rush']] },
  { id: 'fri', name: 'FRI', title: 'High seas', map: 'the-ferry', length: 180, patience: 36, arrivals: 1.05, vanAt: 25, vanCrew: 2, stars: [1600, 2100, 2550],
    plan: [[15, 'truck'], [30, 'rush'], [50, 'thief'], [70, 'fight'], [95, 'boss'], [110, 'thief'], [130, 'cake'], [150, 'rush']] },
  { id: 'sat', name: 'SAT', title: 'The Grand Sale', map: 'night-shift', length: 210, patience: 34, arrivals: 0.9, vanAt: 25, vanCrew: 2, stars: [1400, 2000, 2550],
    plan: [[30, 'raccoon'], [60, 'rush'], [70, 'truck', 'statue'], [90, 'boss'], [100, 'thief'], [120, 'raccoon'], [140, 'fight'], [160, 'boss'], [165, 'rush']] },
];
export const DAY_OF_MAP = Object.fromEntries(DAYS.map((d, i) => [d.map, i]));

/** Index = crew strength 0..8 (humans + 0.5 per helper bot, rounded, at least 2). Big crews get more shared jobs, not more shoppers. */
export const CREW = {
  perMinute: [0, 0, 9, 13, 17, 17, 20, 22, 24],
  inStore: [0, 0, 9, 10, 11, 12, 14, 15, 16],
  vanEvery: [0, 0, 80, 50, 50, 34, 34, 25, 25],
  thieves: [0, 0, 1, 1, 2, 2, 2, 3, 3],
  fights: [0, 0, 1, 1, 1, 1, 2, 2, 2],
  bigs: [0, 0, 1, 1, 1, 2, 2, 2, 2],
  truck: [0, 0, 3, 4, 4, 5, 5, 6, 6],
  stars: [0, 0, 0.48, 0.75, 1, 1.2, 1.4, 1.55, 1.75],
  slips: [0, 0, 5, 5, 6, 6, 7, 7, 7],
};

export const SHIFT = {
  card: 7, // seconds: camera flight, news, 3-2-1
  opening: 30, openingGap: 1.35, startStock: 8,
  rush: 35, // Last part of a day in which "rush" lasts
  lastCall: 20, lastCallPay: 1.5,
  closing: 10,
  results: 16, vote: 15,
  happyRow: 8, // happy shoppers in a row tear up a slip
  allHands: 12,
  sale: 0.5, // price x (1 + sale x patience left)
  list: [0.45, 0.4, 0.15], // 1, 2 or 3 products
  patienceSpread: 0.2,
  queueSlow: 0.8, queueStop: 1.25, slowGap: 1.6, stopGap: 3,
  wrongShelf: 5, // patience lost by a shopper who finds the wrong thing
  rageShare: 0.5, rage: 15, calmed: 20,
  quietSpill: 45, quietShelf: 80, // the store makes its own trouble when nobody did for this long
  noVanAtEnd: 40,
};

/** Rival Stores and Clerk of the Month */
export const RIVAL = { length: 150, best: 3, think: 2, base: 0.35, perStar: 0.13, noStock: 0.35, queue: 0.35, starsAt: 3, happy: 0.1, angry: 0.4, busEvery: 24, busWarn: 2, truckAt: [15, 55, 95], inspector: [50, 95], megaphoneAt: 60, behind: 0.2, ban: 10, close: 20 };
export const MONTH = { length: 180, boss: [45, 90, 140], sash: 15, sashEvery: 4, favouriteAt: 60, favourite: 1.25, finale: 30, finalePay: 2, slips: 8, big: 40, join: 0.8 };

/** Incidents: time to react, reward for the store, fine. DESIGN.md 3.6 */
export const INCIDENTS = {
  spill: { win: 8 }, shelf: { win: 5 }, help: { win: 10, after: 2.4 },
  thief: { win: 25, lose: 30 }, fight: { win: 15, time: 45 }, rage: { time: 15 },
  goat: { win: 25, time: 30 }, raccoon: { win: 25, time: 25 },
  truck: { win: 5, time: 40 }, big: { win: 30, time: 45 }, cake: { win: 150, time: 45 },
  van: { win: 120, item: 10, time: 50, size: 5 }, leak: { win: 15 }, fuse: { win: 15 },
};

/** Personal value: pays commission in Clerk of the Month and finds the CLERK OF THE DAY everywhere. */
export const VALUE = {
  box: 12, loose: 4, thrown: 6, served: 4, beep: 1, help: 15, mop: 10, heave: 10, truck: 5,
  thief: 30, fighter: 15, animal: 30, calm: 10, van: 10, vanLast: 20, big: 40, catch: 5,
};
export const WEEK_RANKS = [[0, 'Trainee'], [6, 'Clerk'], [10, 'Supervisor'], [14, 'Manager'], [17, 'Legend of Retail']];

/** Mr. Crumb (and the Inspector in Rival Stores). DESIGN.md 2.6 */
export const BOSS = {
  warn: 4, walk: 28, speed: 1.9, cone: 70, sight: 7, stop: 0.4, point: 1.3, reach: 6,
  fine: 25, nobody: 40, slipFine: 60, sameClerk: 15, idle: 3, messR: 1.5, messN: 3, inspector: 60, month: 40,
};

/** Bots, DESIGN.md 4. pause, react and think in seconds */
export const BOTS = {
  trainee: { pause: 2.2, react: 0.9, scan: 1.45, bungle: 0.15, throws: 0.1, error: 1.6 },
  regular: { pause: 1.3, react: 0.5, scan: 1.15, bungle: 0.08, throws: 0.3, error: 0.9 },
  veteran: { pause: 0.6, react: 0.3, scan: 0.85, bungle: 0.03, throws: 0.55, error: 0.4 },
  names: ['Beep', 'Bop', 'Bib', 'Bup', 'Bap', 'Beb', 'Bob', 'Byp'],
  think: 0.5, stick: 2, sight: 12,
};

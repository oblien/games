// All interface text and comic words in one place. English, short, friendly. Loudspeaker lines live in lines.js.

export const TEXT = {
  title: 'Store Clerk', tagline: 'Every accident has a name on it',
  friends: 'Play with friends', solo: 'Start a shift', how: 'How it works',
  clockIn: 'CLOCK IN', clockOut: 'READY!', open: 'OPEN THE STORE', wait: 'Waiting for {name} to open', locker: 'LOCKER', invite: 'INVITE',
  hostPicks: 'The host picks the store',
  jobs: 'JOBS', allClear: 'All clear. Suspicious.', complaints: 'COMPLAINTS', cash: 'CASH',
  days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  next: 'NEXT DAY', again: 'AGAIN', retry: 'TRY AGAIN', moveOn: 'MOVE ON', revenge: 'REVENGE', change: 'CHANGE', finish: 'BACK TO THE BREAK ROOM',
  short: '${n} short of {k} stars', perfect: 'Three stars. Frame it.', shut: 'CLOSED BY CUSTOMER REQUEST',
  truth: 'THE TRUTH', truthRow: '{what}: blamed {blamed}. It was {by}.', truthClean: 'Nobody was blamed for anything. Suspicious.', truthFair: '{what}: blamed {blamed}. Correct, for once.',
  vote: 'PICK ONE. SHOVING ALLOWED.', stand: 'Stand on a mat',
  held: 'Mash to break free', down: 'Mash to get up', hostAway: 'Holding the line for {name}', back: 'Back in 3, 2, 1',
  nap: 'You fell asleep. Move to wake up.', late: 'You start as soon as the box lands',
  served: 'Shoppers served', vans: 'Van orders', tips: 'Tips', slips: 'Complaints', total: 'TOTAL', bestDay: 'Best so far',

  // title
  sign: ['STORE', 'CLERK'], since: 'Everything, nearly always', facts: ['1 to 8 clerks', '3 minutes a day', 'Phone and keyboard'],
  roomClosed: 'The host went home and took the key. You can open your own store.', roomLeft: 'You left the store.', roomKicked: 'You were sent home.',
  // break room
  modeLabel: 'TODAY', store: 'STORE', length: 'LENGTH', rules: 'HOUSE RULES', crew: 'THE CREW', you: 'YOU', bot: 'BOT', host: 'HOST', free: 'Free place', addBot: 'ADD A BOT', removeBot: 'Send {name} home',
  hostLine: '{name} is the boss today', youHost: 'You are the boss today', autoStore: 'Next in line', firstDay: 'Starts on {day}', noBest: 'Never tried', bestStars: 'Your best',
  opening: 'Opening in', cancel: 'WAIT!', allIn: 'Everybody is in!', needClock: '{n} still on a break', soloOpen: 'START THE SHIFT', switchTeam: 'SWITCH', shuffle: 'SHUFFLE', done: 'DONE', close: 'Close', more: 'More',
  // locker
  apron: 'APRON', colour: 'COLOUR', hat: 'HAT', taken: 'Taken', cannotNow: 'Change clothes in the Break Room',
  hats: { cap: 'Cap', paper: 'Paper hat', beanie: 'Bobble hat', visor: 'Visor', chef: 'Chef', melon: 'Melon', shower: 'Shower cap', headset: 'Headset', box: 'Box', disco: 'Disco', cone: 'Cone', goose: 'Goose', fox: 'Foxley', crown: 'Crown', propeller: 'Propeller', none: 'Hair' },
  // shift card
  day: 'DAY {n}', dayOf: 'DAY {n} OF {total}', goal: 'Sell things. Stars before complaints.', goalRival: 'More cash than the other store wins the day', goalMonth: 'The biggest commission wins', prices: 'TODAY WE NEED', bestOf: 'Best of {n}',
  pictures: [['Boxes', 'on shelves'], ['Stand at', 'the till'], ['Mop it', 'or hide']], opened: 'OPEN!', newsTag: 'NEWS', twists: { gate: 'The stock door opens every 16 seconds', ice: 'Ice in the middle. Things slide', waves: 'Big waves. Hold on to a shelf', power: 'The lights go out. Fix the fuse box', bus: 'Look out for the bus', shared: 'One stockroom for both stores' },
  // hud
  shift: 'SHIFT', closedClock: 'CLOSED', goalStar: '{n} to go', starGot: ['ONE STAR!', 'TWO STARS!', 'THREE STARS!'], rush: 'RUSH HOUR!', lastCall: 'LAST CALL!', closed: 'WE ARE CLOSED', allHands: 'ALL HANDS!', shutStamp: 'CLOSED', dayWon: '{name} won the day', torn: 'Eight happy shoppers. One complaint torn up', lastSlip: 'One more and we close!', sale: 'FLASH SALE', golden: 'LAST CUSTOMER!',
  mine: 'MINE', others: '+{n}', wins: 'Days won', rank: 'You are {n}', first: 'You lead!', behind: '${n} behind', ahead: '${n} ahead', beltHint: ['TAP ON THE RED LINE', '[J] ON THE RED LINE'], beltNeed: 'FORGOT {item}. SHOUT!', beltJam: 'JAMMED. SLAP IT!', beltIdle: 'Waiting for a shopper',
  status: { hen: 'You are Henrietta. Wave!', held: 'Mash to break free', down: 'Mash to get up', nap: 'You fell asleep. Move to wake up', tug: 'Mash! Pull!', gold: 'You lead. They know.', favourite: 'Mr. Crumb likes you right now', sticky: 'Sticky shoes' },
  // results
  receipt: "HENRIETTA'S", thanks: 'THANK YOU. PLEASE FORGET THIS.', toThird: '${n} short of 3 stars', toStar: '${n} short of {k}', oneStar: '1 star', newBest: 'NEW BEST!', oldBest: 'Best so far: ${n}', closedTitle: 'CLOSED', closedText: 'Too many complaints. Head office sent a card. It says no.',
  awards: 'STAFF AWARDS', innocent: 'INNOCENT', guilty: 'GUILTY', gotAway: 'GOT AWAY WITH IT', nobody: 'nobody', wasBlamed: 'blamed', wasIt: 'It was', aisle: '{what}, aisle {n}', skip: 'Tap to hurry up', nextIn: 'Goes on in {n}', waitFor: 'Waiting for {names}', pressed: '{n} of {total}', podium: 'THE FINAL BILL', weekRank: 'You are now: {name}', starsOf: '{n} of {total} stars', rematch: 'REMATCH', rematchSolo: 'PLAY AGAIN', rematchVotes: '{n} of {total} want revenge', winTeam: '{name} WINS', winClerk: '{name} WINS', draw: 'A DRAW', teamWork: 'WHAT A CREW', crewPhoto: 'CREW PHOTO', cashOf: '${n}',
  // vote
  voteLead: 'leads', voteTime: 'Doors close in {n}', week: 'THE WEEK', upgrades: 'WE HAVE', votePlus: '+', voteMinus: '-',
  // states
  watching: 'YOU ARE WATCHING', watchingText: 'You join at the next good moment', joining: 'Finding your apron', joiningSub: 'The crew makes room for you', reconnecting: 'The line is dead', reconnectingSub: 'Hold on. Your clerk is waiting for you', hostAwaySub: 'The store is frozen until then', inBox: 'You are in the box',
  // settings
  settings: 'SETTINGS', shake: 'Shaking camera', shakeHint: 'Bumps, crashes and falling shelves', swap: 'Swap sides', swapHint: 'Buttons left, walking right', hints: 'Hints', hintsHint: 'Little notes while you learn', volSfx: 'Store noise', volVoice: 'Loudspeaker', volMusic: 'Music', resetHints: 'Show all hints again',
  // calls and emotes
  wheel: 'Shout', emotes: ['Ha ha', 'Love', 'What?!', 'Grr', 'Sorry', 'Cluck', 'Bravo', 'Zzz'],
  callAt: '{what} {n}!',
  keysWalk: 'WALK',
};

/** Button labels that follow the situation. Keys are Hands.view.kind */
export const LABELS = {
  none: 'GRAB', take: 'GRAB', lift: 'LIFT', place: 'PLACE', wrong: 'PLACE HERE?', give: 'GIVE', throw: 'THROW', drop: 'PUT DOWN', scan: 'SCAN', sorry: 'SORRY!',
  heave: 'HEAVE', hold: 'HOLD ON', fix: 'FIX IT', mash: 'MASH!', cart: 'PUSH', hop: 'HOP IN', out: 'HOP OUT', big: 'CARRY', letgo: 'LET GO', shove: 'SHOVE', slap: 'SLAP', call: 'CALL',
};

/** Comic words over the world. view/people/fx.js draws them. One is picked at random. */
export const WORDS = {
  place: ['PLACED!'], wrong: ['HUH?', 'SURE?'], swish: ['SWISH!'], dunk: ['SLAM DUNK!'], catch: ['NICE CATCH!', 'GOT IT!'], shove: ['OOF!', 'HEY!'], slap: ['WHAP!', 'SMACK!', 'SLAP!'], down: ['BONK!'],
  yeet: ['YEET!'], spin: ['SPIN THROW!'], slip: ['WHOA!'], laugh: ['HA HA'], break: ['CRASH!'], timber: ['TIMBER!'], domino: ['DOMINO x{n}'], caught: ['GOTCHA!'], heave: ['HEAVE!'], out: ['OUT YOU GO!'],
  tug: ['TUG!'], mine: ['MINE!'], free: ['BREAK FREE!'], yoink: ['YOINK!'], clean: ['SPARKLING!'], beep: ['BEEP!'], perfect: ['PERFECT!'], boss: ['HARRUMPH!'], you: ['YOU!'], ohno: ['OH NO'], five: ['HIGH FIVE!'],
  bump: ['OUCH!', 'SORRY!'], burst: ['POOF!'], excuse: ['EXCUSE ME!'], fight: ['FIGHT!'], onit: ['ON IT!'], oops: ['OOPS'], zzz: ['Zzz'], honk: ['HONK!'],
};

/** World hints, five words at most, one at a time, gone once done. seen is kept in game.storage. */
export const HINTS = {
  move: { key: 'Walk with [WASD]', touch: 'Drag to walk' },
  grab: { key: '[J] picks things up', touch: 'GRAB picks things up' },
  throw: { key: 'Hold [J], let go: throw', touch: 'Hold GRAB, let go: throw' },
  shove: { key: '[K] shoves a friend', touch: 'SHOVE a friend' },
  restock: { key: 'Boxes go on their shelf', touch: 'Boxes go on their shelf' },
  till: { key: 'Stand at the till', touch: 'Stand at the till' },
  beep: { key: '[J] on the red line', touch: 'Tap on the red line' },
  mop: { key: 'Carry the mop over it', touch: 'Carry the mop over it' },
  boss: { key: 'Do not be the closest!', touch: 'Do not be the closest!' },
  help: { key: 'They want what the bubble shows', touch: 'They want what the bubble shows' },
  scan: { key: 'Hold still, sell things', touch: 'Hold still, sell things' },
  slap: { key: '[L] slaps things loose', touch: 'SLAP things loose' },
  call: { key: '[E] shouts for help', touch: 'CALL shouts for help' },
  ready: { key: 'Clock in when you are ready', touch: 'Clock in when you are ready' },
};

/** Cards for stage.howTo */
export const HOW = [
  { title: 'Keep the shelves full', text: 'Take a box from the stockroom to the shelf with the same picture. Walk it over, or throw it.', icon: 'box', keys: '[J] grab, hold to throw', touch: 'GRAB, hold to throw' },
  { title: 'Run the tills', text: 'Shoppers pay only when a clerk stands at the till. Tap when the item crosses the red line.', icon: 'cash', keys: '[J] on the line', touch: 'Tap on the line' },
  { title: 'Clean up. Or hide', text: 'Mr. Crumb blames whoever is standing closest to a mess. That can be a friend.', icon: 'mop', keys: '[K] shove  [L] slap  [E] call', touch: 'SHOVE, SLAP, CALL' },
];

/** What a mess is called in THE TRUTH and on the blame line */
export const MESSES = { spill: 'Spill', shelf: 'Fallen shelf', loose: 'Goods on the floor', fight: 'Fight', wrong: 'Wrong shelf', slap: 'Slapping', carry: 'Carrying people', ride: 'Cart racing', dance: 'Dancing', idle: 'Standing around', slip: 'Mr. Crumb on the floor' };

export const JOB_NAMES = {
  till: 'Queue at till {n}', restock: '{item} is running low', spill: 'Spill in aisle {n}', shelf: 'Shelf {n} fell over', help: 'Shopper wants {item}', thief: 'THIEF!', fight: 'Fight! Throw them out', rage: 'Say sorry',
  animal: 'Animal in the store', truck: 'Unload the truck', big: 'Move the {item}', cake: 'Cake to the van', van: 'Van order', leak: 'Freezer leaks', fuse: 'Fix the lights', wrong: 'Wrong goods in aisle {n}',
};
export const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (all, key) => (values?.[key] === undefined ? '' : values[key]));

// UI. Every English word a player can read that is not a name in src/data. One file, so the game can be translated.
export const TITLE = 'Katun';
export const TAGLINE = 'One valley. Too many cousins.';
export const META = ['1 to 6 players', 'A year takes 6 minutes', 'Alone or with friends'];

/** The three rules, and one card per kind of finger work. icon: a drawing of src/ui/icons.js */
export const HOW = [
  { icon: 'fold', title: 'Sheep in your fold pay', text: 'When the bell rings, every sheep in your fold is yours. Walk behind sheep and they walk ahead of you.', keys: '[WASD] Walk  [Q] Shout', touch: 'Left thumb walks. Shouting makes sheep run' },
  { icon: 'hay', title: 'What you carry, everyone sees', text: 'Lift sheep, hay, logs and cheese. Full hands? Then the shove button throws. Anybody can knock it off your back.', keys: '[E] Use  [Space] Shove or throw', touch: 'Big button uses. The one beside it shoves or throws' },
  { icon: 'thief', title: 'Rivals, until the wolf comes', text: 'Steal what is not locked up. Then help each other against the bear, the storm and Old Grey. Four seasons, most stars win.', keys: '[R] Big move  [1]-[6] Say something', touch: 'The small star is your big move' },
];

/** Call-outs by the id of the event `call`. {h} is a house. icon: drawing, tone: good warn bad */
export const CALLS = {
  spring: { text: 'Whose sheep is that?', icon: 'sheep' },
  summer: { text: 'Up the mountain!', icon: 'cheese' },
  autumn: { text: 'Hay before the storm!', icon: 'hay' },
  winter: { text: 'Keep the fire. Count the sheep.', icon: 'fire' },
  lambs: { text: 'Lambs! Carry two at once', icon: 'lamb', tone: 'good' },
  brown: { text: 'The brook is rising!', icon: 'wave', tone: 'warn' },
  flood: { text: 'Flood! Pull the sheep out!', icon: 'wave', tone: 'bad' },
  clover: { text: 'Milk the fat ones', icon: 'milk', tone: 'good' },
  caravan: { text: 'Vida is here. She wants something', icon: 'caravan', tone: 'good' },
  bear: { text: 'Bear! Shout at him together!', icon: 'bear', tone: 'bad' },
  dusk: { text: 'Dusk. Bring them home!', icon: 'wolf', tone: 'warn' },
  thunder: { text: 'The storm is coming', icon: 'storm', tone: 'warn' },
  gust: { text: 'Gust! Stand still!', icon: 'gust', tone: 'bad' },
  rain: { text: 'Rain! Hay on the ground is lost', icon: 'storm', tone: 'bad' },
  wolves: { text: 'Wolves! Keep the light big', icon: 'wolf', tone: 'bad' },
  grey: { text: 'Old Grey! Everybody!', icon: 'wolf', tone: 'bad' },
  hungry: { text: 'Hungry sheep leave you', icon: 'hay', tone: 'bad' },
  horn: { text: 'Ten seconds!', icon: 'horn', tone: 'warn' },
  moba: { text: 'Three cousins help {h}', icon: 'people', tone: 'good' },
  duo: { text: 'Handshake! Seven stars each', icon: 'star', tone: 'good' },
  lead: { text: '{h} house leads', icon: 'crown' },
  golden: { text: 'A tie! Bring the golden lamb home!', icon: 'lamb', tone: 'good' },
  alarm: { text: 'Someone is at your gate!', icon: 'thief', tone: 'bad' },
  firelow: { text: 'Your fire is dying!', icon: 'fire', tone: 'bad' },
  tug: { text: 'Pull! Tap, tap, tap!', icon: 'rope', tone: 'warn' },
  lifted: { text: 'Tap three times to get free!', icon: 'burst', tone: 'warn' },
  full: { text: 'Your fold is full', icon: 'fold', tone: 'warn' },
  kept: { text: 'The village keeps its word', icon: 'heart', tone: 'good' },
  missed: { text: 'A hearth goes out', icon: 'fire', tone: 'bad' },
  // Sheep Thieves
  angryBato: { text: 'Trouble: Bato is furious', icon: 'ram', tone: 'bad' },
  gusts: { text: 'Trouble: wind all night', icon: 'gust', tone: 'bad' },
  saltRain: { text: 'Trouble: it rains salt', icon: 'salt', tone: 'warn' },
  bigZvonko: { text: 'Zvonko pays double now', icon: 'zvonko', tone: 'good' },
};
/** What the year starts and every season asks for */
export const SEASON_CARD = {
  spring: { verb: 'Herd', line: 'Every sheep in your fold pays at the bell', icon: 'sheep' },
  summer: { verb: 'Milk and roll', line: 'Fat ewes, warm vats, cheese down the gully', icon: 'cheese' },
  autumn: { verb: 'Mow and stack', line: 'Every bundle on your stack is a star', icon: 'hay' },
  winter: { verb: 'Feed the fire', line: 'Sheep count double tonight', icon: 'fire' },
};

/** Rows of the feed. {b} {t} villagers, {a} animal, {h} {o} houses, {k} a thing */
export const FEED = {
  shove: '{b} shoved {t}', ram: 'Bato sent {t} flying', wheel: '{t} met a cheese wheel', bear: 'The bear swatted {t}', slipper: '{b} slippered {t}',
  dash: '{b} ran over {t}', thrown: '{b} flattened {t}', snowball: '{b} snowballed {t}', bounce: '{t} hit a wall', tree: 'A tree hugged {t}',
  stolen: '{b} stole {a}', moved: '{a} now lives with {h}', wrong: '{b} gave {a} to {h}', lost: 'The river took {a}', eaten: 'The wolves took {a}', washed: '{t} went for a swim',
  robbed: '{b} took {k} from {h}', built: '{h} built a {k}', wheelIn: '{b} brought a cheese home', wish: '{b} made Vida happy', neighbour: '{b} saved {a}. Good neighbour!',
  tug: '{b} won the tug for {a}', star: 'A wolf is a star now', greyLast: '{b} chased Old Grey away', hello: '{b} joined {h}', nap: '{b} fell asleep', contest: '{h} won the {k}',
};
/** Goods in a sentence: one or several */
export const GOODS = { hay: 'hay', log: 'logs', stone: 'stones', wheel: 'a cheese', milk: 'milk', lamb: 'a lamb', ewe: 'a ewe', wood: 'wood' };
/** Short names on the cart and the building site */
export const WANTS = { hay: 'hay', log: 'logs', stone: 'stones', wheel: 'cheese', milk: 'milk', lamb: 'lamb', ewe: 'ewe' };

/** Words on the USE button by what the aim says. One word, seven letters at most */
export const USE = {
  none: 'Use', grab: 'Lift', save: 'Save!', over: 'Lift out', put: 'Put', milk: 'Milk', open: 'Open', close: 'Close', force: 'Break in', rack: 'Take', vat: 'Pour', take: 'Take', steal: 'Steal', stealWheel: 'Steal', stealPart: 'Steal',
  hammer: 'Build', chop: 'Chop', saw: 'Saw', mine: 'Mine', mow: 'Mow', fire: 'Torch', snow: 'Snow', salt: 'Take', pet: 'Pet', tug: 'Pull!', free: 'Kick!', stone: 'Hold', shear: 'Shear', dance: 'Dance',
};
export const SHOVE = { none: 'Shove', load: 'Throw', wheel: 'Roll' };
export const SHOUT = 'Shout';
/** Big moves on their button */
export const BIG = { slipper: 'Slipper', lift: 'Lift', dash: 'Dash', dog: 'Šarko', salt: 'Salt', gusle: 'Gusle' };

/** First steps. Five words at most, shown when the situation exists. key: with a keyboard, touch: with thumbs */
export const HINTS = {
  walk: { key: '[WASD] Walk around', touch: 'Drag here to walk' },
  use: { key: '[E] Lift the sheep', touch: 'Big button lifts her' },
  home: { key: 'Follow the arrow home', touch: 'Follow the arrow home' },
  drive: { key: 'Walk behind them, they go', touch: 'Walk behind them, they go' },
  shout: { key: '[Q] Shout, they run', touch: 'Shout, and they run' },
  throw: { key: '[Space] Throw it at them', touch: 'Throw it at them' },
  shove: { key: '[Space] Shove, loot falls', touch: 'Shove, and loot falls' },
  gate: { key: '[E] Close your gate', touch: 'Close your gate' },
  milk: { key: '[E] Milk the fat ewe', touch: 'Milk the fat ewe' },
  vat: { key: 'Two milks make a cheese', touch: 'Two milks make a cheese' },
  roll: { key: '[Space] Roll it down', touch: 'Roll it down the gully' },
  mow: { key: 'Hold [E] and walk', touch: 'Hold the scythe and walk' },
  topple: { key: 'Four bundles wobble. Turn slowly', touch: 'Four bundles wobble. Turn slowly' },
  fire: { key: 'Bring logs to your fire', touch: 'Bring logs to your fire' },
  build: { key: 'Chop wood, then build', touch: 'Chop wood, then build' },
  big: { key: '[R] Your big move', touch: 'Try your big move' },
};

/** Quick chat: index as in SAY of src/protocol.js */
export const CHAT = { title: 'Say it', dance: 'Dance', open: 'Quick chat' };
export const HUD = {
  you: 'You', left: 'left', of: 'of', house: '{h} house', year: 'Year {n}', animals: '{n} of {max}', logs: 'logs', fireOut: 'Fire out!', hungry: 'Hungry!', fire: 'Fire', soon: 'soon', ready: 'ready', away: 'Playing in their sleep', free3: 'Tap USE three times!', tug: 'Tap USE, fast!', free3Key: 'Tap E three times!', tugKey: 'Tap E, fast!', build: 'Hammer it!', wood: 'wood', stone: 'stone',
  generation: 'Generation {n}', hearths: '{n} hearths burning', mode: { rivals: 'Most stars after four seasons', village: 'Meet every demand together', thieves: 'First house with 50 sheep-bells' }, clock: '{n} seconds left', score: '{h}: {n} stars, {m} at stake', tie: 'Tie',
};
export const INTRO = { you: 'You are {v}', with: 'with {names}', alone: 'on your own', big: 'Big move', home: 'Your home is in the {place}', places: ['west', 'east', 'south'], go: 'Four seasons. Most stars win.', village: 'One village. Meet every demand.', thieves: 'A bell every 30 seconds. First to 50.' };
export const COUNT = { title: 'The bell!', last: 'Dawn. The last count', sheep: 'sheep', stack: 'Tallest stack', leads: '{h} leads', kept: 'Kept!', missed: 'A hearth went out', thieves: 'Bell {n} of {m}' };
export const DEMAND = { title: 'The village needs', animals: 'animals home', wheels: 'cheese wheels', bundles: 'bundles stacked', alive: 'animals alive at dawn' };
export const PICK = { title: 'What do we build?', title1: 'Pick for your house', wood: 'wood', stone: 'stone', picked: 'We build it!', votes: '{n} votes', key: 'or press' };
export const CONTEST = {
  first: 'First', points: '+{n}', ring: 'Last one inside wins', out: 'Out! Serve the water', in: '{n} still inside', throwNow: 'Hold, let go in the gold', throwKey: 'Hold [E], let go in the gold', wait: 'Wait for your throw', metres: '{n} m', fall: 'Fell over!', gold: 'Golden throw!', round: 'Throw {n} of {m}',
  shear: 'Stay beside her and hold USE', bolt: 'She bolts!', bare: 'Bald!', cheese: 'Have it when the horn blows', has: '{b} has it', free: 'The cheese is loose!', par: 'Goal: {n}',
};
export const RESULTS = {
  wins: '{h} house wins {year}', village: 'Generation {n} is done', ended: 'The last hearth is out', year: 'The year {year}', mine: 'You', award: 'Your award', awards: 'Everybody gets one', order: 'The houses', next: 'Next year', nextIn: 'You are in!', host: 'Next year now',
  change: 'Change the game', votes: '{n} of {m} want another year', back: 'The yard in {n}', book: 'Family Book', stars: '{n} stars for your book', hat: 'New hat: {hat}!', toHat: '{n} more for the {hat}', wins1: '{n} years won', reached: 'Best generation {n}', kept: 'Demands kept', invite: 'Play with friends',
};
export const BOOK = {
  title: 'Family Book', stars: 'Stars', years: 'Years', wins: 'Won', gen: 'Best generation', hats: 'Hats', wearing: 'You wear this', at: '{n} stars', locked: 'Opens at {n} stars', close: 'Close', empty: 'Finish a year. Every star you bring home is written here.', generation: 'The family, generation {n}', settings: 'Settings', awards: 'Awards',
};
export const SETTINGS = {
  title: 'Settings', left: 'Left-handed', leftHint: 'Buttons on the left, stick on the right', hints: 'Hints', hintsHint: 'Short tips when something is new', music: 'Music', sfx: 'Sounds', shake: 'Screen shake', walk: 'Tap to walk', walkHint: 'Tap the ground to walk there', again: 'Show all hints again',
};
/** The feed line of a wish on the cart, and what a screen reader hears */
export const ARIA = { clock: 'Season clock', crests: 'Houses and their stars', card: '{name}. {wood} wood, {stone} stone. {gain}', hat: 'Hat: {name}' };
export const STAGE = { solo: 'Play with cousins', friends: 'Play with friends', ready: 'Ready', readyUp: 'I am ready', start: 'Start the year', startAnyway: 'Start anyway', choose: 'Who are you?', match: 'This year', pressReady: 'Pick a villager, then get ready', hostAway: 'The host stepped out', hostAwaySub: 'The sheep do not mind. We wait a minute', reconnectingSub: 'Your place in the house is kept', joiningSub: 'The neighbours are making room', how: 'How to play' };
export const NO_WEBGL = 'Katun needs WebGL 2. Please try another browser or switch on hardware acceleration.';

/** fill('{b} shoved {t}', { b: 'Nina', t: 'Luka' }) */
export const fill = (text, values = {}) => String(text).replace(/\{(\w+)\}/g, (all, key) => values[key] ?? '');

// Every sentence a player can read. Names of furniture, perks, taunts, awards and options live in core/tables.js,
// words that depend on the world in worlds/<id>/theme.js. Owned by the interface package. {name} is filled in by fill().

/** fill('{a} soaked {b}', { a: 'Bo', b: 'Maya' }) */
export const fill = (text, values = {}) => text.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);
/** Pick a line that stays the same for one event */
export const pick = (lines, n = 0) => lines[Math.abs(Math.floor(n)) % lines.length];

// ---- small grammar for furniture: 'an iron teapot', 'some rain boots', 'bread loaves' ---------------------------------

/** Names that are already more than one thing */
const many = (name) => /(boots|books)$/.test(name);
/** 'a stool', 'an apple crate', 'some rain boots' */
export const aProp = (name) => (many(name) ? 'some ' : /^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;
/** 'stools', 'cheese racks', 'bread loaves', 'sheep' */
export const props = (name) => (many(name) || /sheep$/.test(name) ? name : /(ch|sh|x|ss)$/.test(name) ? name + 'es' : /[^aeiou]y$/.test(name) ? name.slice(0, -1) + 'ies' : /(loaf|shelf)$/.test(name) ? name.slice(0, -1) + 'ves' : name + 's');
/** 'That stool', 'Those rain boots' */
export const thatProp = (name) => (many(name) ? 'Those ' : 'That ') + name;

export const TEXT = {
  title: 'Rooftails',
  tagline: 'Hide. Hunt. Haunt.',
  play: {
    solo: 'Play now', friends: 'Play with friends', start: 'Start', again: 'Again', againOther: 'Again in {world}', lobby: 'Lobby', looks: 'Looks', rules: 'How to play', settings: 'Settings',
    setup: 'Set up', back: 'Back', skip: 'Skip', invite: 'Invite', ready: 'Ready', notReady: 'Not ready', cancel: 'Cancel', close: 'Close', more: 'More rules', less: 'Fewer rules', addBot: 'Add a bot', change: 'Change',
  },
  /** Shown while the game builds its furniture. First line on the first visit */
  loading: { label: 'Arranging the furniture', world: 'Moving to {world}', game: 'One of them is a cat. Tap it.', found: ['Found it!', 'Again!', 'You are good at this', 'It is getting nervous', 'Somebody hire this cat'], count: '{n} found', tips: ['Shoot the wrong lamp and you get wet.', 'Two cats make a better set than one.', 'Ghosts can make a stool twitch.', 'A hat may ride on a Patrol cat.', 'The Patrol cannot see your name.'] },
  lobby: {
    yard: 'In the yard', here: '{n} of {max}', plusBots: 'plus {n} bots', plusBot: 'plus one bot', you: 'You', bot: 'Bot', host: 'Host', away: 'Reconnecting', ready: 'Ready', world: 'World', bots: 'Bots', rules: 'Rules',
    waitHost: 'Waiting for {name} to start', allReady: 'Everyone is ready', waitFor: 'Waiting for {names}', readyUp: 'Tap Ready when you are set', starting: 'Starting in {n}', alone: 'Bots fill the empty places', hostOnly: 'Only the host can change this',
    best2: 'Two players: one hunts, one hides', freeMouse: 'Esc gives the mouse back', clickYard: 'Click the yard to play', bonus: 'Try it out: become something', botsLeave: 'plus {n} bots', noBots: 'no bots',
    summary: { fill: 'Fill to {n}', off: 'No bots' },
  },
  roles: {
    hider: { title: 'You hide', line: 'Be furniture.', goal: 'Become a prop, lock, hold your breath.' },
    patrol: { title: 'You hunt', line: 'Trust nothing.', goal: 'Soak the furniture that is a cat.' },
    ghost: { title: 'You haunt', line: 'Be a nuisance.', goal: 'Make innocent furniture twitch.' },
    watch: { title: 'Next round is yours', line: 'Haunt a little until then.', goal: '' },
  },
  card: { round: 'Round {n} of {of}', golden: 'Golden round. Points x{x}', perk: 'Pick a perk', blaster: 'Pick a blaster', gadget: 'Pick a gadget', with: 'With you: {names}', against: 'Hunting: {names}' },
  caseThePlace: "You're alone with the furniture. Remember it.",
  hide: { title: 'Hide!', soon: 'The Patrol is coming', auto: 'Pick something. Quick!', free: 'Swaps are free now' },
  hunt: { hider: 'The Patrol is out', patrol: 'Go! Find the cats', bell: 'Ding ding!' },
  /** Buttons. Short, they sit on a thumb */
  tools: {
    become: 'Become', lock: 'Lock', unlock: 'Free', jump: 'Jump', bolt: 'Bolt', burst: 'Fly', decoy: 'Decoy', hairball: 'Hairball', taunt: 'Taunt', say: 'Say', swat: 'Swat', turn: 'Turn', squirt: 'Squirt',
    fire: 'Fire', zoom: 'Look', stomp: 'Stomp', reload: 'Reload', gadget: 'Gadget', twitch: 'Twitch', hop: 'Hop', whistle: 'Whistle', follow: 'Follow', wash: 'Haunt',
  },
  /** At most six words. {key} is the key for the action, the touch version names the button. Order = order of teaching */
  tips: {
    move: { touch: 'Push the stick to walk', keys: 'Walk with W A S D' },
    become: { touch: 'Look at something. Tap BECOME', keys: 'Look at something. Click' },
    turn: { touch: 'Slide LOCK to turn', keys: 'Scroll to turn yourself' },
    lock: { touch: 'Tap LOCK to freeze', keys: 'Press F to freeze' },
    fly: { touch: 'Jump twice and fly', keys: 'Space twice, and fly' },
    squirt: { touch: 'SQUIRT something. Anything', keys: 'Right click squirts water' },
    company: { touch: 'Stand where others like you stand', keys: 'Stand where others like you stand' },
    taunt: { touch: 'Feeling brave? TAUNT', keys: 'Feeling brave? Press T' },
    bolt: { touch: 'BOLT if they find you', keys: 'Space to bolt away' },
    remember: { touch: 'Remember where everything is', keys: 'Remember where everything is' },
    shoot: { touch: 'Something moved? Shoot it', keys: 'Something moved? Shoot it' },
    innocent: { touch: 'Innocent. That was your own face', keys: 'Innocent. That was your own face' },
    stomp: { touch: 'STOMP. Watch who lands late', keys: 'F stomps. Who lands late?' },
    pick: { touch: 'Pick a prop near the Patrol', keys: 'Pick a prop near the Patrol' },
    twitch: { touch: 'Tap to make it twitch', keys: 'Click to make it twitch' },
    ghostHop: { touch: 'Wait for a Stomp. Then hop', keys: 'Wait for a Stomp. Then hop' },
    bell: { touch: 'Ring the bell to win', keys: 'Ring the bell to win' },
  },
  /** Names of the controls in "How to play" */
  how: [
    { title: 'Hide', text: 'Turn into any object. Stand where it belongs, lock, and hold your breath.', keys: '[Click] Become  [F] Lock  [Wheel] Turn', touch: 'Tap BECOME, slide LOCK to turn, tap it to freeze' },
    { title: 'Hunt', text: 'Soak the furniture that is a cat. Hit an innocent lamp and the water comes back at you.', keys: '[Click] Fire  [F] Stomp  [E] Swat', touch: 'Hold FIRE and drag to aim. STOMP makes everything hop' },
    { title: 'Run', text: 'The first hit never ends it. Bolt, jump twice and fly, then become something else.', keys: '[Space] Bolt  [Space] [Space] Fly', touch: 'Tap BOLT, then JUMP twice to fly' },
    { title: 'Haunt', text: 'Caught cats come back as ghosts. Make innocent furniture twitch and watch the Patrol shoot it.', keys: '[Click] Twitch  [Right click] Hop', touch: 'Point at a prop, tap TWITCH' },
  ],
  fit: ['Odd', 'Okay', 'Good', 'Perfect'],
  fitTips: { company: 'Stand next to your own kind', tucked: 'Too much in the way', straight: 'Straighten up' },
  no: { far: 'Too far', busy: 'Just got wet', charges: 'No swaps left', air: 'Needs something under it', prop: 'No room', door: 'Not in a doorway', wall: 'No room', edge: 'Over the edge', slope: 'Too steep', wait: 'Not yet', haunted: 'Leave that one alone', zone: 'Somebody just haunted here', energy: 'Out of breath', wings: 'Wings too wet', same: 'You are one already', friend: 'Too close to a friend' },
  hud: { dry: 'Dry', nerve: 'Nerve', energy: 'Spook', tails: 'Tails left', clock: 'Time left', click: 'Click to look around', perfect: 'Perfect!', late: 'Late!', hop: 'Hop!', hit: 'Hit', reload: 'Reloading', wash: 'Splash', refill: 'Nerve! Tools are back', near: 'Close one!', mark: { '?': '?', '!': '!' }, points: '+{n}', locked: 'Locked', level: 'Level {n}' },
  feed: {
    backfire: ['{a} attacked {aprop}', '{a} has a problem with {props}', '{that} had a family', '{a} did not trust {aprop}', '{a} lost to {aprop}', '{that} did nothing wrong'],
    caught: '{a} soaked {b} ({prop})',
    caughtBy: '{b} was {aprop}. Was.',
    soaked: '{a} is soaked. Give them a moment',
    decoy: '{a} fell for a fake {prop}',
    left: { 1: 'One tail left', many: '{n} tails left' },
    joined: '{a} joined', gone: '{a} left', trip: '{a} saw a cucumber', escape: '{a} rang the bell and left',
  },
  tail: { title: 'Last Tail: {name}', me: 'Ring the bell or stay hidden', patrol: 'One left. Guard the bell', ghost: 'Help them. Haunt everything', short: 'Last tail', ring: 'Ringing' },
  soaked: 'Soaked! Shake it off.',
  watched: 'They are looking at you.',
  hat: 'Something is on your head',
  caught: { title: 'Soaked!', by: '{name} got you', line: 'You were {aprop}. Haunt them back.' },
  over: { hiders: 'Hiders win', patrol: 'Patrol wins', escape: 'The Great Escape', dry: '{n} stayed dry', one: 'One tail stayed dry', all: 'Every tail is soaked' },
  reveal: { was: '{name} was this {prop}.', passed: '{by} walked past {n} times.', passedOnce: '{by} walked right past it.', looked: '{by} looked right at it for {n} seconds.', quiet: 'Nobody ever suspected a thing.', you: 'You were this {prop}.', byYou: { passed: 'You walked past {n} times.', passedOnce: 'You walked right past it.', looked: 'You looked right at it for {n} seconds.' } },
  results: {
    next: { hider: 'Next round: you hide', patrol: 'Next round: you hunt' }, harmed: 'Innocent furniture harmed: {n}', grudge: '{name} soaked you {n} times.', startsIn: 'starts in {n}', last: 'That was the last round', round: 'Round {n} of {of}',
    winner: '{name} wins', youWin: 'You win', award: 'Your award', again: '{n} of {of} want more', waiting: 'Waiting for the others', auto: 'Back to the lobby in {n}', rematch: 'Next match in {n}', points: 'points', place: 'Place {n}', saved: 'Level {n}', xp: '{n} to level {next}', unlocked: 'New: {name}',
  },
  looks: { title: 'Looks', level: 'Level {n}', next: '{n} points to level {next}', locked: 'Level {n}', award: 'Win it 3 times', none: 'No title', group: { coat: 'Coat', collar: 'Collar', raincoat: 'Raincoat', wings: 'Wings', poof: 'Poof', ghost: 'Ghost', taunt: 'Taunt', title: 'Title' }, stats: 'Rounds won: {wins} of {rounds}' },
  settings: {
    calm: 'Shake and flashes', calmHint: 'Off: hardly any shake, no flashes', sensitivity: 'Look speed', invert: 'Invert up and down', fov: 'Field of view', left: 'Left-handed buttons', music: 'Music', sfx: 'Effects', arcs: 'Show where sounds come from', arcsHint: 'An arc at the edge for every whistle you can hear',
  },
  menu: { title: 'Taking a break', back: 'Back to the game', note: 'The game goes on without you' },
  net: { joining: 'Finding your seat', joiningSub: 'Almost there', reconnecting: 'Nobody move. Reconnecting', reconnectingSub: 'Your seat is safe', away: 'Nobody move. Waiting for {name}', awayPlain: 'Nobody move', awaySub: 'The host stepped away. The game continues when they return', hostGone: 'The host left. You are back in practice', yard: 'In the yard {n}/{max}', failed: 'That did not work. Try again' },
  profile: { failed: 'Progress could not be saved', level: 'Level {n}!' },
};

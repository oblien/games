// Every English text a player reads that does not belong to a data table (kits, jobs, claims, cards ... carry their own). Owner: hud.
export const TITLE = { name: 'Undertow', tagline: 'Work together. Trust nobody. Mind the axolotl.', meta: ['1 to 10 players', '4 minute rounds', 'Wind-ups fill empty places'] };
export const HOW = [
  { icon: 'wrench', title: 'Charge the sub', text: 'Do your jobs. Jobs for two charge three times as much.', keys: '[WASD] Swim  [E] Do it', touch: 'Left thumb swims, big button does it' },
  { icon: 'skull', title: 'One of us is a Lurker', text: 'Lurkers remove people when nobody looks. Found a body? Report it.', keys: '[R] Report', touch: 'Red button reports' },
  { icon: 'chat', title: 'Talk and vote', text: 'Say where you were. Red strings show who lied. Vote someone out.', keys: 'Tap a name, tap a reason', touch: 'Tap a name, tap a reason' },
  { icon: 'clock', title: 'The tide rises', text: 'Every tide floods a part of the lab. Full charge opens the sub: run!', keys: '', touch: '' },
];
export const PHASE = { deal: 'Dealing roles', tide: 'Tide', flood: 'The sea comes in', slam: 'Meeting', alibi: 'Where were you?', floor: 'Talk and vote', reveal: 'The votes', exit: '', masks: 'Masks off', run: 'Run!', win: '' };
export const ACT = { board: 'Get in', burp: 'Burp!', fix: 'Fix', job: 'Work', duo: 'Buddy job', door: 'Push', hatch: 'Tunnel', button: 'Button', watch: 'Watch', vitals: 'Read', ride: 'Ride' };
export const HOWS = {
  launch: 'The crew reached the sub', swim: 'Somebody made the last swim', breath: 'One last vote decided it', out: 'All Lurkers were voted out', alarm: 'The sabotage was not fixed in time',
  sunk: 'The clock ran out', caught: 'Too few made it', dead: 'Nobody was left', lost: 'The round was lost',
};
/** Codes of refused actions. Everything else is shown as "Not now". */
export const ERRORS = {
  not_now: 'Not now', not_ready: 'Not ready yet', too_far: 'Too far away', too_fast: 'Too fast to be true', wrong: 'Try that again', occupied: 'Somebody is there already', welded: 'This hatch is welded shut',
  slow_down: 'One moment', voted: 'You have voted', watching: 'You are watching this round', not_connected: 'No connection to the lab', timeout: 'The lab did not answer', rate_limited: 'One moment', bad_request: 'That did not work',
};
export const errorText = (code) => ERRORS[code] ?? (/\s/.test(code) ? code : 'Not now');
export const TRUST = {
  title: 'Who runs the lab?',
  host: 'This lab runs in the browser of the person who opened the room. Everybody else only receives what their own axolotl can see. Play with people you trust to be the host.',
  referee: 'This lab runs on the server. Nobody can look behind the curtain.',
  voice: 'Room chat and voice reach everybody. If you are out, use the ghost chat here and keep quiet there.',
};
export const WAIT = { joining: 'Opening the hatch', reconnecting: 'Back in a moment', 'host-away': 'The lab waits for its host', frozen: 'The lab wakes up', watching: 'You play from the next tide on' };

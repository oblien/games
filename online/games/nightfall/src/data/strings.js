// Every English text a player reads that does not belong to a data table (kits, jobs, claims, cards ... carry their own). Owner: hud.
// {name} style gaps are filled with fill(). Lines made by the host carry {3} instead of a name: withNames() in data/claims.js.
export const TITLE = { name: 'Undertow', tagline: 'Work together. Trust nobody. Mind the axolotl.', meta: ['1 to 10 players', '4 minute rounds', 'Wind-ups fill empty places'] };
export const HOW = [
  { icon: 'battery', title: 'Charge the sub', text: 'Yellow marks are your jobs. Cyan ones need two people and charge three times as much.', keys: '[WASD] Walk  [E] Do it', touch: 'Left thumb walks, the big button does it' },
  { icon: 'skull', title: 'One of us is a Lurker', text: 'Lurkers remove people when nobody looks. Boots without an owner? Report them.', keys: '[R] Report  [M] Map', touch: 'The yellow button reports' },
  { icon: 'chat', title: 'Where were you?', text: 'Everybody answers at the same time. A red string means two stories do not match.', keys: 'Pick a room, pick a face', touch: 'Pick a room, pick a face' },
  { icon: 'wave', title: 'The tide rises', text: 'The sea takes a wing with every tide. When the sub is full, or the crew is too small: run!', keys: '[Shift] Dash', touch: 'Double tap the stick side to dash' },
];
export const PHASE = { deal: 'Dealing roles', tide: 'Tide', flood: 'The sea comes in', slam: 'Meeting', alibi: 'Where were you?', floor: 'Talk and vote', reveal: 'The votes', exit: '', masks: 'Masks off', run: 'Run!', win: '' };
export const ACT = { board: 'Get in', burp: 'Burp!', fix: 'Fix', job: 'Work', duo: 'Buddy up', door: 'Push', hatch: 'Tunnel', button: 'Meeting', watch: 'Watch', vitals: 'Vitals', ride: 'Ride' };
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
  voice: 'Room chat and voice reach everybody. If you are out, use the ghost comments here and keep quiet there.',
  chipHost: "{name}'s device runs the lab", chipMine: 'Your device runs the lab', chipReferee: 'Refereed lab',
  leave: 'Leaving? Make somebody else host first, or the lab closes for everybody.',
};
export const WAIT = {
  joining: 'Opening the hatch', reconnecting: 'Back in a moment', 'host-away': 'The lab waits for its host', frozen: 'The lab wakes up', watching: 'You play from the next round on',
  joiningSub: 'Your friends are already wet', reconnectingSub: 'Your axolotl holds its breath', awaySub: 'Everything stands still until {name} is back', frozenSub: 'Everybody gets their role back',
  late: 'You play in a moment', closedTitle: 'The lab has closed', closedSub: 'The host left and did not come back. Your pearls are safe.', openNew: 'Open a new lab', somebody: 'the host',
};

/** Buttons and labels everywhere. */
export const UI = {
  friends: 'Play with friends', solo: 'Play with wind-ups', how: 'How to play', settings: 'Settings', close: 'Close', back: 'Back', leave: 'Leave', ok: 'Got it', more: 'More', level: 'Level {n}', loading: 'Filling the lab with water',
  inviteHint: 'Tap Invite in the bar at the top', hold: 'Hold', tapFast: 'Tap!', ready: 'Ready', you: 'You', host: 'Host', key: 'Key {k}',
};
export const PLAY = {
  tide: 'Tide {n}', last: 'Last tide', charge: 'Charge', full: 'Full!', report: 'Report', kill: 'Kill', dart: 'Dart', sabo: 'Sabotage', emote: 'Emotes', map: 'Map', dash: 'Dash', comment: 'Comment', taunt: 'Taunt', climb: 'Climb out',
  noJob: 'All jobs done', walkHere: 'Walk here', hatchTitle: 'In the tunnel', hatchSub: 'Pick a way out. The lid clanks.', eyes: 'Camera', eyesSub: 'The red light shows them you are watching', noTarget: 'Nobody close',
  buddyWait: 'Buddy needed!', buddySub: 'Stay here and wave somebody over', buddyLeave: 'Leave', asleep: 'You fell asleep. Touch anything to wake up',
  ghost: 'Ghost', plankton: '{n}/{of} plankton', combo: 'Combo x{n}', units: '{n} given to the sub', ghostSub: 'Ghosts: no spoilers', aboard: 'Aboard', needMore: '{n} more to go', enough: 'Enough! Go, go, go', youAboard: 'You made it. Wave!',
  opens: 'Pods open in {n}', runCrew: 'Run to the sub!', runSwim: 'Find an escape pod!', runLurker: 'Do not let them board!', nextWing: 'Next to flood: {wing}', noWing: 'Nothing else will flood', welded: 'welded', meters: '{n} m', shield: 'Shielded',
};
export const MASKS = { title: 'Masks off!', launch: 'The sub is charged. Run!', swim: 'Too few are left. Swim for it!' };
export const FLOOD = { title: 'The sea takes the {wing}', sub: 'Everybody to the table' };
export const TIDES_TEXT = [null, { title: 'Tide 1', sub: 'Daylight. All is well.' }, { title: 'Tide 2', sub: 'Dusk. The lab gets smaller.' }, { title: 'Tide 3', sub: 'Red water. This is the last one.' }];
/** One line above the big button, once per person (progress.hint). */
export const HINTS = {
  walk: 'Drag to walk', walkKeys: 'Walk with WASD', ball: 'Run into the puffer fish', wave: 'Wave at your friends', job: 'Yellow is your job', use: 'Press the big button', duo: 'Cyan needs two people', body: 'Boots without an owner? Report!', flood: 'The sea takes the {wing} next',
  alibi: 'Two taps: where were you, and with whom', string: "A red string means two stories don't match", ghost: "You're a ghost. Catch the plankton", lurker: 'Only you see the red buttons', hatch: "Hatches clank. Wait until you're alone", run: 'Eyes glow: run!',
  colleague: 'Join a buddy job. Nobody suspects a good colleague', door: 'Hold the button to push. Two are faster', fix: 'Follow the red arrow', kit: 'Try your kit: {kit}', deepen: 'Tap a face, then accuse or defend',
};
export const ROLE = {
  you: "You're", kit: 'Your kit', kits: 'Your kits', partner: 'With you', alone: 'You are alone in this', count: ['', 'One Lurker is among you', 'Two Lurkers are among you', 'Three Lurkers are among you'],
  took: 'You take over {name}', tookSub: 'Same body, same role, same enemies', secret: 'Keep this to yourself', tapAway: 'Got it',
};
/** Small words at the place of a sound, for muted phones. */
export const WORDS = {
  clank: 'CLANK', thump: 'THUMP!', pop: 'POP!', flash: 'FLASH!', dart: 'pfft', creak: 'creeeak', burp: 'BUUURP!', balloon: 'PFFFRRT!', ink: 'BLORP', slurp: 'sluuurp', squeak: 'squeak', honk: 'HONK!', slap: 'SLAP!', crash: 'CRASH!', splash: 'splash',
  door: 'SLAM!', groan: 'grrrnk', weld: 'tssssh', whack: 'WHACK!', board: 'CLUNK', giggle: 'hihihi', kick: 'boing', goal: 'GOAL!', whoosh: 'whoosh', highfive: 'CLAP!',
};
/** Private notes, newest last. Keys are Mine.notes[].k. */
export const NOTES = {
  shield: 'Your bubble on {who} popped. Somebody tried!', tagLost: 'You lost the tag on {who}', tag: '{who} carries your tag', buoy: 'Your buoy saw {list}', body: '{who} went down {t} s ago', foot: 'Left on foot', tunnel: 'Left through a tunnel', swell: 'You are swelling! Find somebody to burp you',
};
export const FACTS = { cold: 'Cold for {n} s', fresh: 'Still warm', clean: '{n} buddy jobs', clean1: '1 buddy job', spoiled: '{n} jobs spoiled', spoiled1: '1 job spoiled', clanks: '{n} hatch sounds', clanks1: '1 hatch sound', fell: 'Gone: {names}', quiet: 'A quiet tide' };
export const MEET = {
  body: '{by} found {body}', button: '{by} called everyone', tide: 'The tide is up', last: 'Last breath', lastSub: 'One vote. It has to hit a Lurker.', at: '{room}',
  where: 'Where were you?', room: 'I was in', with: 'with', nobody: 'Nobody', say: 'Say it', said: 'Said. Tap to change it', waiting: 'Waiting for the others', trueTag: 'True', kinds: { true: 'True', safe: 'Safe', bold: 'Bold' }, alone: '{room}, alone', plus: '{room} + {name}', silent: 'Said nothing', thinking: 'is thinking',
  accuse: 'Accuse', defend: 'Defend', ask: 'Ask', saw: 'I saw', role: "I'm the", answer: 'Answer', vote: 'Vote {name}', sure: 'Sure? {name}!', skip: 'Skip', skipSure: 'Really skip?', voted: 'Voted', votedFor: 'You voted for {name}', votedSkip: 'You skipped', tapFace: 'Tap a face', pick: 'What about {name}?', me: 'What do you say?',
  spot: '{name}, explain yourself!', spotMe: 'They mean you!', left: '{n} left', runoff: 'A tie! Once more', tie: 'A tie. Nobody leaves', nobodyOut: 'Nobody leaves', out: '{name} was', side: { crew: 'crew', lurker: 'a Lurker', drifter: 'a Drifter' }, unknown: 'gone', roleOut: 'the {kit}',
  bet: 'Bet on {name}', betOn: 'Bet: {name} leaves', betTitle: 'Ghost bet: who leaves?', watch: 'You are watching', hush: 'Ghosts keep quiet', words: 'Your last words', inRoom: 'in', skipped: 'Skip', secret: 'Votes are secret until the end', slow: 'Next line in a moment', none: 'Nobody has said anything yet',
  why: { partner: '{a} says {b} was there. {b} says no', alone: '{a} and {b}: both alone in the same room?', seen: '{a} saw {b} somewhere else' },
};
export const LOBBY_TEXT = {
  here: '{n} here', bots: '+ {n} wind-ups', start: 'Start', ready: 'Ready', unready: 'Not ready', cancel: 'Stop', picks: '{name} picks the lab', options: 'Lab options', wardrobe: 'Wardrobe', board: 'Tonight', invite: 'Invite', waiting: 'Waiting for {names}', all: 'Everybody is ready', startNow: 'Start now', hostOnly: 'Only the host changes the lab',
  empty: 'Play a round and the pearls show up here', wins: '{n} won', wish: 'I want to be', wishes: { any: 'Anything', crew: 'Crew', lurker: 'Lurker' }, on: 'On', off: 'Off', crown: 'wears the crown',
};
export const WARDROBE = { color: 'Colour', hat: 'Hat', boots: 'Boots', style: 'Kill style', dance: 'Dance', level: 'Level {n}', taken: 'Taken', deeds: { clown: 'Win as Clownfish', plankton: 'Catch 100 plankton', sherlock: 'Be first to name 5 Lurkers', victim: 'Go first five times', veteran: 'Played the old Undertow' } };
export const RESULTS_TEXT = {
  crew: 'Crew wins', lurker: 'Lurkers win', draw: 'Nobody wins', won: 'You won', lost: 'You lost', tape: 'Truth Tape', awards: 'Awards', roles: 'Who was who', next: 'Next tide brings', votes: '{n}', again: 'Again', againN: 'Again {n}/{of}', lobby: 'Lobby', unlocked: 'New: {what}', levelUp: 'Level {n}!', pearls: 'pearls', board: 'Tonight',
  minutes: '{n} min', noTape: 'Nobody told a good lie this time', in: 'Lobby in {n}', nextIn: 'Next round in {n}', survived: 'alive', gone: 'gone', aboard: 'aboard', noCard: 'No twist', watching: 'You were watching',
};
export const STAMPS = { LIE: 'bad', 'WRONG FISH': 'bad', 'SO CLOSE': 'warn', COLLEAGUE: 'warn', COLD: 'bad', 'TRUE STORY': 'good', 'BLIND SPOT': 'warn', BALLOON: 'info' };
export const SETTINGS_TEXT = { title: 'Settings', sfx: 'Sounds', music: 'Music', shake: 'Camera shake', calm: 'Less flashing', calmHint: 'Soft light instead of flashes' };
export const EMOTE_NAMES = { wave: 'Hello', laugh: 'Ha ha', shock: 'What?!', cry: 'Sniff', angry: 'Grrr', dance: 'Dance', point: 'You!', shrug: 'No idea' };
export const CINE = { died: '{name} got you!', diedNobody: 'That was the sea', stay: 'Nobody left. The tube coughs up a duck' };
export const TAUNT_TEXT = { title: 'One word to your killer', from: 'A ghost says: {text}' };
export const DONE = { job: '+1', duo: '+3', duoTitle: 'Buddy job done', fixed: 'Fixed!', aboard: '{name} is aboard', windup: '{name} is a wind-up now', tooFar: 'You walked away' };

/** fill('Hi {name}', { name: 'Ana' }) */
export const fill = (text, values = {}) => String(text ?? '').replace(/\{(\w+)\}/g, (all, k) => (values[k] === undefined || values[k] === null ? all : String(values[k])));

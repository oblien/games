// Every number of the rules. Metres and seconds, unless a name ends in Ms. No logic in this file.
// Owner: core. Everybody may read. Values may change, names may not (the other packages use them).

/** Raise when View, Input, Shared or Mine change shape. */
export const PROTOCOL = 1;
export const SEATS = 10;
/** Most actors on a map at once (people and wind-ups). Odd Fish uses more bodies than seats. */
export const ACTORS = 16;

export const NET = {
  tick: 30,
  snapshotHz: 12, // 12 + 9 guests x 10 = 102 of the 120 motion messages a free room allows
  inputHz: 10,
  refereeInputHz: 8, // reliable events, sent on change only
  refereeViewHz: 12,
  sectionMax: 120, // bytes of one sealed view before sealing. 9 x 122 bytes stay under 1,500 characters
  checkpointMs: 5000,
  packMax: 5000, // characters of the packed state. With the public part a checkpoint stays under 7,900 bytes
  idleMs: 30000, // snoring bubble
  sleepMs: 45000, // a wind-up takes over until the first touch
  leaveMs: 3000, // a leaver's axolotl stands still this long, then continues as a wind-up
  lateMs: 5000, // a late joiner plays after this time
};

export const BODY = { radius: 0.36, height: 1.7 };
export const SPEED = {
  walk: 4.3, run: 4.6, ghost: 7.0,
  swollen: 0.7, drag: 0.7, carry: 3.0, // factors, except carry in m/s
  sprint: 1.7, sprintMs: 1500,
  dash: 1.8, dashMs: 1000,
  ghostDash: 1.6, ghostDashMs: 800, ghostDashWait: 3,
};
export const SIGHT = {
  crew: 6.5, lurker: 8.5, ghost: 99,
  lamp: 6.5, lampAngle: 70, lampCircle: 1.8, // Blackout and Blackwater
  ink: 1.2, tunnel: 3, eye: 5, soft: 0.6,
};
export const REACH = { use: 1.6, kill: 1.6, report: 2.4, button: 2.2, hatch: 1.2, door: 1.5, burp: 1.6, board: 1.8, kraken: 3.2 };
export const HEAR = { hatch: 8, kill: 5, shield: 12, snore: 4, slurp: 6, door: 14, call: 20, honk: 14, swell: 6 };

/** Holding the big button this long. */
export const HOLD = { doorAlone: 5, doorPair: 1.5, valves: 2.2, breaker: 1, burp: 1.5, weld: 1.5, read: 2.5, haul: 1.5, board: 0.8, take: 2 };

export const TIDES = [90, 80, 70];
export const TIDE = { minAfterMeeting: 30, countsAsTide: 20, announceLast: 15, noButton: 15 };
export const DEAL = { cardMs: 6000 };
export const MEET = {
  slamMs: 2500, floodMs: 2500, alibiMs: 9000,
  floorMs: { short: 18000, normal: 28000, long: 60000 },
  quickMs: 5000, quickShare: 0.75, closeMs: 1500,
  revealMs: 3500, exitMs: 5000, stayMs: 2000, wordsMs: 3000,
  claimEveryMs: 2000, claims: 8,
  spotWindowMs: 6000, spotMs: 5000,
  lastMs: 30000, runoffMs: 10000,
};
export const KILL = { lungeMs: 350, stuckMs: 500, closeupMs: 1400, panicMs: 2000 };
export const HATCH = { enterMs: 400, travelMs: 1200, hide: 10, wait: 8, plumberHide: 6, plumberWait: 20, prints: 6 };
export const TUBE = { rideMs: 2400 };

/** Charge of the escape sub, in units. Deal: solo jobs per player and tide. */
export const WORK = {
  deal: 3, solo: 1, bonus: 1, duo: 3, spoil: -2, ghost: 1, motesPerUnit: 12, ghostUnits: 3,
  publicMs: 10000, duoOpen: 2, duoOpenFew: 1, fewPlayers: 5, duoWaitMs: 10000, firstWithin: 10, doubleAt: 3,
};
export const RUN = {
  launch: { opens: 0, length: 25, cooldown: 8 }, // half of the living crew (rounded up) has to be aboard
  swim: { opens: 12, length: 35, cooldown: 6 }, // pods = living Lurkers, one crew member is enough
  introMs: 1800,
};
export const SABOTAGE = { first: 15, wait: 28, slamWait: 25, slamMs: 8000, lateCharge: 75, lateFactor: 0.7 };
export const GHOST = { motes: 24, swarms: 3, reach: 0.8, comboMs: 3000, combo: 5, haunt: 30, lurkerUnit: 2 };
export const RESULTS = { winMs: 5000, showMs: 20000, countdownMs: 3500 };

/** By number of actors at the start (4 to 10). Seconds, goal in units of charge. */
export const LOBBY = {
  4: { lurkers: 1, drifters: 0, first: 20, after: 22, cooldown: 30, goal: 24, wet: 1 },
  5: { lurkers: 1, drifters: 0, first: 20, after: 22, cooldown: 28, goal: 32, wet: 1 },
  6: { lurkers: 1, drifters: 1, first: 16, after: 18, cooldown: 24, goal: 36, wet: 0 },
  7: { lurkers: 1, drifters: 1, first: 14, after: 15, cooldown: 22, goal: 45, wet: 0 },
  8: { lurkers: 2, drifters: 0, first: 24, after: 30, cooldown: 36, goal: 42, wet: 0 },
  9: { lurkers: 2, drifters: 1, first: 20, after: 26, cooldown: 32, goal: 42, wet: 0 },
  10: { lurkers: 2, drifters: 1, first: 18, after: 24, cooldown: 30, goal: 49, wet: 0 },
};
/** Fair deal: weight = 1 / (1 + repeat x times Lurker tonight), wind-ups x bot, never three rounds in a row. */
export const FAIR = { repeat: 2, bot: 0.6, streak: 2, partner: 0.6 };

export const PEARLS = {
  job: 10, duo: 20, voteLurker: 10, voteOut: 20, fix: 20, burp: 20, report: 15, out: 25, win: 50,
  kill: 20, calm: 15, innocent: 25, betray: 30, split: 10, winLurker: 60,
  clown: 100, clownVote: 5, barnacle: 70, mote: 1, motesMax: 20, bet: 10, haunt: 5, duelRound: 30,
  level: (n) => 120 + 20 * n,
};

/** Odd Fish, the game for two. True as soon as sim/oddfish.js, its picture and its HUD exist. */
export const DUEL_BUILT = false;
const MODE = { key: 'mode', label: 'Mode', icon: 'flag', default: 'deep', values: [
    { value: 'deep', label: 'Deep Trouble', hint: 'Work, lie, run. The main game' },
    { value: 'duel', label: 'Odd Fish', hint: 'Spot the human among wind-ups. Best for two' },
  ] };
/** Host options of the lobby. The label texts live here because lobby.js wants them in its definition. */
export const OPTIONS = [
  ...(DUEL_BUILT ? [MODE] : []),
  { key: 'map', label: 'Lab', icon: 'map', default: 'reef', values: [
    { value: 'reef', label: 'Reef Lab', hint: 'Bright, cameras, coral' },
    { value: 'trench', label: 'Black Trench', hint: 'Dark, door log, current tubes' },
    { value: 'any', label: 'Surprise', hint: 'Changes every round' },
  ] },
  { key: 'spice', label: 'Roles', icon: 'star', default: 'medium', values: [
    { value: 'mild', label: 'Mild', hint: 'Few kits, good for beginners' },
    { value: 'medium', label: 'Medium', hint: 'One of each kit' },
    { value: 'wild', label: 'Wild', hint: 'Everything' },
  ] },
  { key: 'bots', label: 'Wind-ups', icon: 'bot', default: 8, values: [
    { value: 0, label: 'Off' }, { value: 6, label: 'Fill to 6' }, { value: 8, label: 'Fill to 8' }, { value: 10, label: 'Fill to 10' },
  ] },
  { key: 'level', label: 'Wind-up level', icon: 'bolt', default: 'normal', values: [
    { value: 'easy', label: 'Easy' }, { value: 'normal', label: 'Normal' }, { value: 'hard', label: 'Hard' },
  ] },
  { key: 'pace', label: 'Tides', icon: 'clock', default: 1, values: [
    { value: 0.75, label: 'Short' }, { value: 1, label: 'Normal' }, { value: 1.25, label: 'Long' },
  ] },
  { key: 'floor', label: 'Talking time', icon: 'chat', default: 'normal', values: [
    { value: 'short', label: '18 s' }, { value: 'normal', label: '28 s' }, { value: 'long', label: '60 s, for voice' },
  ] },
  { key: 'names', label: 'Names on votes', icon: 'eye', type: 'toggle', default: true },
  { key: 'reveal', label: 'After an exit', icon: 'mask', default: 'side', values: [
    { value: 'side', label: 'Show the side' }, { value: 'role', label: 'Show the role' }, { value: 'none', label: 'Show nothing' },
  ] },
  { key: 'cards', label: 'Tide Cards', icon: 'cards', type: 'toggle', default: true },
  { key: 'lurkers', label: 'Lurkers', icon: 'skull', default: 0, values: [
    { value: 0, label: 'Auto' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' },
  ] },
];

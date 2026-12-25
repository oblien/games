// Every number and name of the game. Pure data, no imports, used by the rules on the host, the prediction and the views.
// Metres, seconds, metres per second. Frozen contract: only the core package changes numbers, and only after a balance run.

export const SIDES = [
  { name: 'TEAL', color: '#2fa79b', deep: '#1f6c66', shirt: [0.13, 0.6, 0.55], shorts: [0.75, 0.6, 0.39], ring: 2, stripe: 0 },
  { name: 'ORANGE', color: '#e17f36', deep: '#a53a32', shirt: [0.94, 0.42, 0.14], shorts: [0.2, 0.24, 0.3], ring: 3, stripe: 1 },
];
/** Free-for-all modes: one shirt per kid. */
export const SHIRTS = [[0.13, 0.6, 0.55], [0.94, 0.42, 0.14], [0.98, 0.8, 0.25], [0.52, 0.36, 0.7], [0.87, 0.26, 0.25], [0.3, 0.52, 0.86], [0.9, 0.55, 0.68], [0.5, 0.66, 0.27]];

// ---- pitches -------------------------------------------------------------------------------------------------------------------
export const PITCH = {
  S: { len: 26, wid: 16, goalW: 3.6, goalH: 2.0, perSide: 2 },
  M: { len: 32, wid: 20, goalW: 4.0, goalH: 2.1, perSide: 3 },
  L: { len: 38, wid: 23, goalW: 4.4, goalH: 2.2, perSide: 4 },
};
/** Format from the number of kids per side. */
export const pitchFor = (perSide) => (perSide <= 2 ? 'S' : perSide === 3 ? 'M' : 'L');
/** Where the ball stops: distance from the lines to the fence, its height, and the depth of the goal. */
export const FENCE = { gapX: 1.1, gapZ: 0.7, height: 0.9, bounce: 0.7, netDepth: 1.2 };
/** Places. surface: shader number in engine/patches.js. The street around it is always the same painted street. */
export const PLACES = {
  park: { name: 'CAFE CORNER', blurb: 'The honest one. Soft grass, long shadows.', surface: 0, bounce: 0.62, roll: 3.2, floor: 1.0, hours: [0, 1] },
  sand: { name: 'BEACH COURT', blurb: 'Sand is soft. Leap all day, passes die.', surface: 1, bounce: 0.35, roll: 7.0, floor: 0.6, hours: [0, 1] },
  court: { name: 'RED COURT', blurb: 'Hard clay. The ball never gets tired.', surface: 2, bounce: 0.72, roll: 2.2, floor: 1.1, hours: [0, 1] },
};

// ---- physics and moves ---------------------------------------------------------------------------------------------------------
export const BALL = { r: 0.16, drawR: 0.19, g: 12, vMax: 26, bounceKeep: 0.86, stop: 0.95, bodyPopAbove: 16 };
export const KID = {
  run: 5.6, dribble: 5.1, accelTime: 0.2, radius: 0.38, height: 1.65,
  controlR: 0.75, controlMaxSpeed: 9, controlHeight: 1.1, strikeReach: 1.3, carry: 0.55,
  burst: { speed: 10.5, time: 0.28, cooldown: 2.0, stealR: 0.8 },
  slide: { v0: 9, v1: 3, time: 0.55, recoverHit: 0.35, recoverMiss: 0.6, reach: 0.9 },
  jump: { rise: 0.18, reach: 2.25, air: 0.55 },
  down: { tumble: 0.7, bonk: 0.9, trip: 0.35, clash: 0.4 },
};
/** h: ball height at contact, best: ideal height, wind: press to contact, v: [good, perfect] speed, floor: time on the ground after contact, whiff: after a miss */
export const STRIKE = {
  drive: { h: [0, 0.35], best: 0, wind: 0.12, v: [14, 21], gold: 23, floor: 0, whiff: 0.2, pts: 1 },
  volley: { h: [0.35, 1.25], best: 0.8, wind: 0.2, v: [22, 24], floor: 0.15, whiff: 0.35, pts: 2 },
  header: { h: [1.25, 2.25], best: 1.9, wind: 0.2, v: [15, 17], floor: 0.25, whiff: 0.4, pts: 2 },
  bicycle: { h: [1.25, 2.2], best: 1.75, wind: 0.3, v: [24, 26], floor: 0.45, whiff: 0.9, pts: 3 },
  bikebike: { h: [1.6, 2.8], best: 2.4, wind: 0.3, v: [26, 26], floor: 0.6, whiff: 1.2, pts: 5 },
};
export const TIMING = { perfect: 0.06, good: 0.15, scuff: 0.28, ignoreEarlier: 0.35, lob: 1.25, wheels: 1.6, juggle: 0.9, capPerfect: 0.11, capGood: 0.26, clash: 0.04, scuffSpeed: 9, scuffAngle: 60 };
/** A stick within this cone of the enemy goal asks for a header instead of a bicycle kick. */
export const HEADER_CONE = { stick: 0.3, dot: 0.34 };
/** Within r metres of the ring and less than t seconds before contact the feet settle under the ball by themselves. Pushing away for `leave` seconds breaks it. */
export const RING_ASSIST = { r: 1.6, t: 1.0, speed: 5.2, leave: 0.4 };
/** Presses are judged this much earlier than they arrive in room time (finger and screen lag), and at most `past` ms back. */
export const PRESS = { touch: 50, keys: 20, pad: 30, past: 250 };
export const CHARGE = { full: 0.8, gold: [0.52, 0.64], overV: 26, overAngle: 25 };
export const PASS = { v: 12, holdFrom: 0.25, holdTo: 0.9, lobMin: 6, lobMax: 18, apex0: 2.6, apexPerM: 0.13, coneDeg: 50, lead: 0.35 };
export const FLICK = { still: 7.8, moving: 7.0, juggle: 7.4, carry: 2.2, from: 0.3 };
export const HEAT = { max: 3, shotSpeed: 0.06, scaredAt: 2, coolAfter: 0.5 };
/** Longer than in DESIGN.md: real people on phones need 1.5 s to look, choose and tap. wheels: extra time while somebody still learns. */
export const FREEZE = { range: 14, cooldown: 10, pickFrom: 0.2, pickTo: 1.7, revealAt: 1.85, resultAt: 2.15, wheels: 0.6 };
export const MATCH = { lengths: [120, 180, 300], length: 180, goalPause: 3.2, lastLight: 30, liftHint: 10, lastBallMax: 20, keepersLeave: 15, goalsGrow: 45, neighbour: 2.0, kickoffLead: 1.2, countdown: 3 };
export const BIKE = { window: [105, 45], ride: 8, speed: 8.2, turnR: 2.2, mount: 0.25, pop: 3.2, bias: 2, crash: 1.0, tumble: 0.7 };
export const DAD = { behind: 6, leaveGap: 2, max: 45, notInLast: 30, phoneEvery: 15, phone: 3 };
/** B.I.K.E.: src/sim/modes/keepup.js */
export const KEEPUP = {
  ring: 3.6, flight: 1.35, flightShrink: 0.965, flightMin: 0.85, window: 0.2, windowShrink: 0.93, duelShrink: 0.91, windowMin: 0.075, helpPerLetter: 0.12, secondBallAt: 25,
  shots: { pass: [1.35, 1, 1], kick: [0.85, 0.8, 0.78], flick: [2.2, 0.8, 1], burst: [1.35, 0.8, 1], bicycle: [0.75, 0.3, 0.6] }, // flight, your window, the window of the next kid
  letters: { 2: 4, 3: 4, 4: 4, 5: 3, 6: 3, 7: 2, 8: 2 },
};
/** Heads & Volleys: src/sim/modes/heads.js */
export const HEADS = { clock: 60, perKeeper: 0.6, volley: 5, header: 5, bicycle: 8, goalsPerKeeper: 4, ladder: ['littleKev', 'kevin', 'kim', 'dad', 'gran'], defenders: [0, 0, 1, 2, 3] };

export const KEEPER = {
  littleKev: { name: 'LITTLE KEV', react: 0.3, reach: 1.15, dive: 0.34, stand: 0.45, scale: 0.82, down: 0.9, look: 5, shirt: [0.98, 0.83, 0.3], hair: null, pitch: 1.35 },
  kevin: { name: 'KEVIN', react: 0.2, reach: 1.45, dive: 0.3, stand: 0.55, scale: 0.92, down: 0.9, look: 2, shirt: [0.98, 0.83, 0.3], hair: null, pitch: 1.2 },
  kevin2: { name: 'KEVIN', react: 0.2, reach: 1.45, dive: 0.3, stand: 0.55, scale: 0.92, down: 0.9, look: 5, shirt: [0.75, 0.86, 0.42], hair: null, pitch: 1.16 },
  kim: { name: 'KIM', react: 0.17, reach: 1.6, dive: 0.28, stand: 0.55, scale: 1.04, down: 0.8, look: 10, shirt: [0.52, 0.36, 0.7], hair: [0.36, 0.19, 0.15], pitch: 1.05 },
  dad: { name: 'DAD', react: 0.22, reach: 2.0, dive: 0.34, stand: 1.0, scale: 1.28, down: 1.6, look: 6, shirt: [0.9, 0.9, 0.82], hair: [0.3, 0.27, 0.26], pitch: 0.7 },
  gran: { name: 'GRAN', react: 0.1, reach: 1.5, dive: 0.26, stand: 0.6, scale: 0.98, down: 0.7, look: 10, shirt: [0.8, 0.5, 0.62], hair: [0.86, 0.86, 0.88], pitch: 0.9 },
};
export const KEEPER_IDS = ['kevin', 'kevin2', 'dad', 'littleKev', 'kim', 'gran'];
/** Shuffle speed on the line, slow balls he holds, seconds he keeps the ball, and the states that players can read and use. */
export const KEEPING = { shuffle: 2.4, holdBelow: 18, holds: 0.9, step: 0.9, boredAfter: 14, boredReact: 2.2, wakeAfter: 0.6, scaredReact: 0.08, heroTime: 10, heroReach: 0.15, volleyReact: 0.1, slapApex: 3, slapTo: [3, 5] };

// ---- kids ----------------------------------------------------------------------------------------------------------------------
// look: hair and mesh variant 0..10 (engine/index.js HAIR_PARTS). skin, hair: null keeps the original colours of that look. mod: overrides read by the rules.
export const KIDS = [
  { id: 'nico', name: 'NICO', look: 1, perk: 'STICKY FEET', blurb: 'The ball stays closer to him than his homework.', mod: { controlR: 0.9 }, scale: 1.0, pitch: 1.0, skin: null, hair: [0.16, 0.11, 0.11], party: 'shirt' },
  { id: 'pia', name: 'PIA', look: 8, perk: 'POSTCARD CROSS', blurb: 'Her lobs arrive with a stamp on them.', mod: { lob: 1.4 }, scale: 0.98, pitch: 1.12, skin: null, hair: null, party: 'cartwheel' },
  { id: 'zuri', name: 'ZURI', look: 9, perk: 'ROCKET', blurb: 'Bursts again after 1.5 seconds.', mod: { burstCooldown: 1.5 }, scale: 1.0, pitch: 1.06, skin: [0.4, 0.24, 0.17], hair: [0.12, 0.085, 0.09], party: 'aeroplane' },
  { id: 'teo', name: 'TEO', look: 0, perk: 'RUBBER BONES', blurb: 'Falls down a lot. Never stays there.', mod: { floor: 0.6 }, scale: 0.96, pitch: 1.15, skin: null, hair: [0.42, 0.25, 0.14], party: 'worm' },
  { id: 'mimi', name: 'MIMI', look: 4, perk: 'BACKPACK', blurb: 'Nobody steals from behind her.', mod: { shield: 100 }, scale: 0.92, pitch: 1.25, skin: null, hair: null, bag: true, party: 'juice' },
  { id: 'bruno', name: 'BRUNO', look: 6, perk: 'BIG UNIT', blurb: 'Wins every shove. Late to every bus.', mod: { shove: 1, run: 5.3 }, scale: 1.07, pitch: 0.86, skin: null, hair: [0.3, 0.2, 0.15], party: 'flex' },
  { id: 'lou', name: 'LOU', look: 7, perk: 'SPRINGS', blurb: 'Heads balls that others only wave at.', mod: { reach: 2.5 }, scale: 1.0, pitch: 0.95, skin: null, hair: null, party: 'moonwalk' },
  { id: 'ines', name: 'INES', look: 10, perk: 'COOL HEAD', blurb: 'A wider gold moment. Never sweats.', mod: { perfect: 0.08 }, scale: 1.0, pitch: 1.02, skin: null, hair: [0.66, 0.31, 0.14], party: 'shrug' },
];
export const kidById = Object.fromEntries(KIDS.map((k, i) => [k.id, { ...k, i }]));
/** Second palette when two people of one match pick the same kid. */
export const ALT = { skin: [0.55, 0.36, 0.26], hair: [0.2, 0.14, 0.13] };
export const PARTIES = ['shirt', 'cartwheel', 'aeroplane', 'worm', 'juice', 'flex', 'moonwalk', 'shrug'];

// ---- modes, options, twists ----------------------------------------------------------------------------------------------------
export const MODES = {
  street: { name: 'STREET MATCH', blurb: 'Two goals, two Kevins. How you score is what it is worth.', teams: true, people: [1, 8] },
  heads: { name: 'HEADS & VOLLEYS', blurb: 'All together against the clock. Only air goals count.', teams: false, people: [1, 8] },
  keepup: { name: 'B.I.K.E.', blurb: 'Miss the ball, take a letter. Last one standing wins.', teams: false, people: [2, 8] },
};
/** show: icon name of the UI. mod is merged into the rules (MODS below lists the keys). */
export const TWISTS = [
  { id: 'none', name: 'NO TWIST', blurb: 'Just football.', mod: {} },
  { id: 'beach', name: 'BEACH BALL', blurb: 'Twice the size, half the hurry.', mod: { ballR: 2, g: 0.55, vMax: 0.7 } },
  { id: 'bouncy', name: 'BOUNCY BALL', blurb: 'It never stops. Ever.', mod: { bounce: 0.9, roll: 0.35 } },
  { id: 'dads', name: "DADS IN GOAL", blurb: 'They know each other. They chat.', mod: { keepers: ['dad', 'dad'] } },
  { id: 'nokevins', name: 'NO KEVINS', blurb: 'Empty goals. Tiny goals.', mod: { keepers: [null, null], goalW: 0.6 } },
  { id: 'heads', name: 'BIG HEADS', blurb: 'More head, more headers, more BONK.', mod: { head: 1.8, reach: 0.3, bonk: 11 } },
  { id: 'air', name: 'AIR ONLY', blurb: 'Goals along the ground do not count.', mod: { airOnly: 1 } },
  { id: 'windy', name: 'WINDY', blurb: 'Watch the leaves. Then blame them.', mod: { wind: 1 } },
  { id: 'moon', name: 'MOON BOOTS', blurb: 'Everybody jumps like it is Sunday on the moon.', mod: { jump: 0.8, air: 1.35, g: 0.8 } },
  { id: 'bikes', name: 'BIKE DAY', blurb: 'A new bicycle every 35 seconds.', mod: { bikeEvery: 35 } },
];
/** Neutral value of every modifier. rules: { ...MODS, ...twist.mod } */
export const MODS = { ballR: 1, g: 1, vMax: 1, bounce: null, roll: 1, keepers: null, goalW: 1, head: 1, reach: 0, bonk: null, airOnly: 0, wind: 0, jump: 0, air: 1, bikeEvery: 0 };
export const twistById = Object.fromEntries(TWISTS.map((t, i) => [t.id, { ...t, i }]));

// ---- bots ----------------------------------------------------------------------------------------------------------------------
export const BOTS = {
  easy: { name: 'JUST FOR KICKS', blurb: 'Take your time. Plenty of room to dribble.', think: 3, react: 0.55, sigma: 0.17, contest: 0.25, steal: 0.3, honest: 0.75, fake: 0, repeat: 0.7, silly: 3 },
  normal: { name: 'RECESS RIVALS', blurb: 'Quick passes and a little pressure.', think: 5, react: 0.35, sigma: 0.1, contest: 0.55, steal: 0.7, honest: 0.45, fake: 0, repeat: 0.4, silly: 1.5 },
  hard: { name: 'SCHOOL CHAMPS', blurb: 'They close you down and aim for the corners.', think: 8, react: 0.22, sigma: 0.06, contest: 0.8, steal: 1.2, honest: 0.15, fake: 0.25, repeat: 0.2, silly: 0.5 },
};
export const BOT_NAMES = ['Lou', 'Enzo', 'Fleur', 'Max', 'Noa', 'Gigi', 'Oskar', 'Tilda', 'Rafa', 'Juno'];

// ---- style points and awards ---------------------------------------------------------------------------------------------------
export const STYLE = {
  bikebike: 500, bicycle: 200, volley: 100, header: 80, drive: 40, assist: 80, vote: 80, nutmeg: 60, spoil: 60, gag: 50, lob: 40, sombrero: 40, clash: 40, block: 40, clearance: 40, connect: 30, steal: 25, pileup: 20, juggle: 10,
};
/** stat: counter in the match state (sim/stats), need: threshold. The best ratio wins, one award per person. */
export const AWARDS = [
  { id: 'legend', title: 'STREET LEGEND', stat: 'style', need: 1, text: '{n} style points' },
  { id: 'grass', title: 'GRASS TASTER', stat: 'floor', need: 10, text: '{n} s on the floor' },
  { id: 'post', title: 'DELIVERED TO THE POST', stat: 'posts', need: 2, text: '{n} posts hit' },
  { id: 'face', title: 'MAGNET FACE', stat: 'bonks', need: 2, text: '{n} balls to the face' },
  { id: 'air', title: 'AIR MILES', stat: 'air', need: 12, text: '{n} s in the air' },
  { id: 'cake', title: 'CAKE DESTROYER', stat: 'outs', need: 3, text: '{n} balls out of the park' },
  { id: 'mind', title: 'MIND READER', stat: 'votesRight', need: 2, text: '{n} dives called right' },
  { id: 'wrong', title: 'WRONG WAY', stat: 'votesWrong', need: 3, text: '{n} dives called wrong' },
  { id: 'liar', title: 'BIG LIAR', stat: 'lies', need: 1, text: 'fooled them {n} times' },
  { id: 'pocket', title: 'PICKPOCKET', stat: 'steals', need: 4, text: '{n} balls stolen' },
  { id: 'postcard', title: 'POSTCARD', stat: 'lobs', need: 3, text: '{n} lobs that were struck' },
  { id: 'pooper', title: 'PARTY POOPER', stat: 'spoils', need: 2, text: '{n} bicycle kicks headed away' },
  { id: 'wall', title: 'HUMAN WALL', stat: 'blocks', need: 3, text: '{n} shots blocked' },
  { id: 'whiff', title: 'BALL? WHAT BALL?', stat: 'whiffs', need: 3, text: '{n} times nothing but air' },
  { id: 'bike', title: 'FELL OFF THE BIKE', stat: 'crashes', need: 1, text: '{n} crashes' },
  { id: 'nightmare', title: "KEVIN'S NIGHTMARE", stat: 'points', need: 6, text: '{n} points scored' },
  { id: 'loud', title: 'LOUDMOUTH', stat: 'bubbles', need: 15, text: '{n} bubbles' },
  { id: 'mum', title: "MUM'S FAVOURITE", stat: 'clean', need: 1, text: 'clean shirt, no complaints' },
];
/** Counters every kid has. The first ones go into the checkpoint, all are plain numbers. */
export const STATS = ['style', 'points', 'goals', 'bicycles', 'assists', 'floor', 'posts', 'bonks', 'air', 'outs', 'votesRight', 'votesWrong', 'lies', 'steals', 'lobs', 'spoils', 'blocks', 'whiffs', 'crashes', 'bubbles'];

// ---- talk ----------------------------------------------------------------------------------------------------------------------
export const BUBBLES = ['PASS!', 'MINE!', 'SHOOT!', 'LEFT!', 'RIGHT!', 'SORRY!', 'WOW!', 'HA HA!'];

/** What the flight maths needs to know about a pitch, a place and a twist. */
export function fieldFor(size, place, mods = MODS) {
  const p = PITCH[size], g = PLACES[place];
  return {
    halfLen: p.len / 2, halfWid: p.wid / 2, goalHalf: (p.goalW * mods.goalW) / 2, goalH: p.goalH,
    g: BALL.g * mods.g, r: BALL.r * mods.ballR, vMax: BALL.vMax * mods.vMax, bounce: mods.bounce ?? g.bounce, keep: BALL.bounceKeep, stop: BALL.stop, roll: g.roll * mods.roll,
    fenceX: p.len / 2 + FENCE.gapX, fenceZ: p.wid / 2 + FENCE.gapZ, fenceH: FENCE.height, fenceBounce: FENCE.bounce, netDepth: FENCE.netDepth,
  };
}

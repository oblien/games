// State of a room and small helpers every rule file uses. JSON only: no classes, no functions, no undefined on purpose. Owner: core.
import { createLobby } from '../../../../shared/lobby.js';
import { createRng } from '../../../../shared/rng.js';
import { OPTIONS, SEATS, RESULTS, LOBBY, SPEED, SIGHT } from '../data/config.js';
import { CARDS } from '../data/cards.js';
import { POSES, FACES } from '../data/looks.js';
import { getDeck } from './deck.js';

/** Lobby, options, ready, countdown, results. Wind-ups are actors of our own state, so lobby.js never sees them. */
export const lobby = createLobby({
  minPlayers: 1, maxPlayers: SEATS, options: OPTIONS, bots: { allowed: false },
  countdownMs: RESULTS.countdownMs, resultsMs: RESULTS.showMs, afterResults: 'lobby', readyStarts: true,
});

export function createState(seed = 1) {
  return {
    v: 1, now: 0, rng: seed >>> 0, nextId: 1, lobby: lobby.init(),
    night: { board: {}, hist: {}, offer: [], votes: {}, crown: null, nose: [], lastMap: '' },
    round: { id: 0, mode: 'deep', map: 'reef', phase: 'lobby', tide: 1, from: 0, until: 0, left: 0, card: null, frozen: false },
    lab: { wet: [], next: null, shut: [], weld: [], eyes: 0 },
    /** @type {(ReturnType<typeof createActor>|null)[]} slot = index on the wire */
    actors: [], bodies: [], things: [], fx: [], fxn: 0,
    work: { units: 0, goal: 1, shown: 0, shownAt: 0, spots: [], runs: [], again: 0, clean: 0, spoiled: 0 },
    alarm: null, saboAt: 0, meet: null, run: null, clanks: 0, fell: [],
    seats: {}, table: LOBBY[8], log: null, alone: {}, win: null, haunt: 0, passes: [], thingId: 0, score: [0, 0],
  };
}
export function createActor(i, look, x, y) {
  return {
    i, seat: null, bot: null, name: '', color: i, hat: 0, boots: 0, style: 0, dance: 0, ...look,
    x, y, facing: Math.PI / 2, go: 0, warp: 0, claim: null, farAt: 0,
    side: null, kits: [], alive: true, out: false, deadAt: -1, leftAt: 0, movedAt: 0, auto: false,
    killAt: 0, kitAt: [0, 0], charges: [-1, -1], slamAt: 0, stuck: 0, blind: 0, calm: 0, sprint: 0, dash: 0, dashes: 0,
    hatch: -1, hatchBusy: 0, hatchOut: 0, hatchWait: 0, wet: 0, swell: null, shield: -1, mask: null, eye: 0,
    jobs: [], buttons: 1, scanned: false, work: null, spot: null, duo: null, holding: false, stick: [0, 0], hold: null,
    act: null, mood: null, tag: null, sonar: 0, note: [], truth: null, seenBody: 0, emoteAt: 0, known: 0, passed: 0, saw: null, gate: -1, mark: null,
    said: 0, saidAt: 0, vote: null, bet: -2, motes: 0, units: 0, combo: [], aboard: -1, killer: null, took: null, brain: null,
  };
}

const RNG = new WeakMap(), PLAN = new WeakMap();
/** Seeded random of this room. rngOf(s)() is 0..1, plus .pick .int .shuffle .chance */
export function rngOf(s) {
  let r = RNG.get(s);
  if (!r) RNG.set(s, (r = createRng({ state: s.rng })));
  return r;
}
export const deckOf = (s) => getDeck(s.round.map);
/** Walls and doors as they are now. */
export function planOf(s) {
  const key = s.round.map + s.lab.wet.join() + '|' + s.lab.shut.map((d) => d[0]).join(), known = PLAN.get(s);
  if (known?.key === key) return known.plan;
  const plan = deckOf(s).plan(s.lab.wet, s.lab.shut.map((d) => d[0]));
  PLAN.set(s, { key, plan });
  return plan;
}
/** For finding ways: closed doors can be pushed open. */
export const openPlan = (s) => deckOf(s).plan(s.lab.wet);
export const cardOf = (s) => CARDS[s.round.card] ?? null;

export const everyone = (s) => s.actors.filter(Boolean);
export const living = (s) => s.actors.filter((a) => a?.alive);
export const team = (s, side) => s.actors.filter((a) => a?.alive && a.side === side);
export const actorOf = (s, seat) => s.actors[s.seats[seat]?.i ?? -1] ?? null;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const no = (reason) => {
  throw Error(reason);
};
/** Something to see or hear at a place. hear: metres in which it is heard through walls. */
export function fx(s, kind, x, y, i = -1, hear = 0) {
  s.fx.push({ n: (s.fxn = (s.fxn + 1) & 31), kind, x, y, i, at: s.now, hear });
}
export function thing(s, kind, x, y, ms, a = 0, extra = {}) {
  s.things.push({ kind, id: (s.thingId = (s.thingId + 1) & 15), x, y, a, until: s.now + ms, ...extra });
}
export const seconds = (s) => Math.round((s.now - (s.log?.start ?? s.now)) / 100) / 10;
/** One line for tape, awards and pearls. */
export function note(s, k, i, extra = {}) {
  s.log?.rows.push({ t: seconds(s), k, i, ...extra });
}
/** An angle as it travels in Thing.a: 32 steps. */
export const angle5 = (r) => ((Math.round((r / (Math.PI * 2)) * 32) % 32) + 32) % 32;
export const setPose = (a, pose, until) => (a.act = { pose: POSES.indexOf(pose), until });
export const setMood = (a, face, until) => (a.mood = { face: FACES.indexOf(face), until });
/** The host moves somebody: their own client has to snap to it. */
export function moveTo(a, x, y) {
  a.x = x;
  a.y = y;
  a.warp = (a.warp + 1) & 7;
  a.claim = null;
  a.go = 0;
  a.hold = null;
}
/** What this body may walk now, in metres per second. */
export function speedOf(s, a) {
  const phase = s.round.phase, n = cardOf(s)?.n;
  if (phase !== 'lobby' && phase !== 'tide' && phase !== 'run') return 0;
  if (!a.alive) return SPEED.ghost * (a.dash > s.now ? SPEED.ghostDash : 1);
  if (a.stuck > s.now || a.hatch >= 0 || a.aboard >= 0 || a.eye || a.duo || s.round.frozen) return 0;
  let v = phase === 'run' ? SPEED.run : SPEED.walk;
  if (n?.speed) v = n.speed > 2 ? Math.max(v, n.speed) : v * n.speed;
  if (a.swell && a.swell.at < s.now) v *= SPEED.swollen;
  if (a.sprint > s.now) v *= SPEED.sprint;
  if (a.dash > s.now) v *= SPEED.dash;
  return v;
}
export const sightOf = (s, a) => (a.side === 'lurker' ? SIGHT.lurker : (cardOf(s)?.n.sight ?? SIGHT.crew));

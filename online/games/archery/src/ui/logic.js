// What the interface says, worked out without a browser: the sentence under the crosshair, lines of the feed, hints, the best game for n people.
// Pure functions of the ViewState (types.js). Missing fields mean "not there yet", never an error.
import { CFG, FLAG, SLOT_COLORS, TEAMS } from '../config.js';
import { HERO, SPECIAL, ULTIMATE } from '../data/heroes.js';
import { HATS, hatValue } from '../data/hats.js';
import { DECREES, FESTIVAL, MODES } from '../data/modes.js';
import { T, clock, plural, say } from './strings.js';

const far = (a, b) => Math.hypot((a.x ?? 0) - (b.x ?? 0), (a.z ?? 0) - (b.z ?? 0));
const list = (v) => (Array.isArray(v) ? v : []);
export const archer = (view, i) => list(view?.archers).find((a) => a.i === i) ?? null;
export const nameOf = (view, i) => archer(view, i)?.name ?? 'Somebody';
export const teamOf = (view, i) => archer(view, i)?.team ?? null;
/** Colour of an archer: his team, or his own colour when everybody plays for himself. */
export const colorOf = (view, i) => {
  const team = teamOf(view, i);
  return team === 0 || team === 1 ? TEAMS[team].color : SLOT_COLORS[(i ?? 0) % SLOT_COLORS.length];
};
/** Stolen hats on a head, by value: what a walk home is worth. */
export function lootOf(view, a = view?.me) {
  if (!a) return 0;
  return hatValue(list(a.hats).filter((h) => h.o !== a.i && (a.team === null || a.team === undefined || teamOf(view, h.o) !== a.team)));
}
export const standOf = (view, team) => list(view?.stands).find((s) => s.team === team) ?? null;
export const secondsLeft = (view) => (view?.status?.ends ? Math.max(0, (view.status.ends - view.host) / 1000) : null);
/** Which game suits this many people best. */
export const bestMode = (people) => (people <= 1 ? 'heist' : people === 2 ? 'showdown' : people <= 5 ? 'festival' : 'heist');
export function crowdNote(people) {
  return people <= 1 ? T.crowd[1] : people === 2 ? T.crowd[2] : people <= 5 ? T.crowd.few : T.crowd.many;
}
/** Name of the hero with a glyph for his arrow, so that hats and arrows read the same everywhere. */
export const skillOf = (hero, borrowed) => SPECIAL[borrowed] ?? HERO[hero]?.special ?? null;
export const ultOf = (hero) => HERO[hero]?.ult ?? null;
export const isGolden = (ms, draw) => ms >= draw * 1000 && ms <= (draw + CFG.GOLDEN) * 1000;

/**
 * The one line that answers "what do I do now".
 * @param {import('../types.js').ViewState} view
 * @returns {{id:string, text:string, tone:'plain'|'gold'|'bad'|'good', icon:string, at:{x:number,z:number,y?:number}|null}|null} at: a place worth an arrow at the edge of the screen
 */
export function sentence(view) {
  const { me, mode, status = {} } = view ?? {};
  if (!me || !view.ready) return null;
  const line = (id, text, icon = '', tone = 'plain', at = null) => ({ id, text, icon, tone, at });
  if (me.out) return line('out', T.outSub, 'tomato', 'gold');
  if (!me.alive) return null; // the card of the defeat speaks
  const loot = lootOf(view), left = secondsLeft(view);
  if (mode === 'warmup') return warmup(view, line, loot);
  if (mode === 'heist') return heist(view, line, loot, left);
  if (mode === 'showdown' || mode === 'road') return duel(view, line, left);
  if (mode === 'festival') return festival(view, line, left);
  return line('goal', MODES[mode]?.goal ?? 'Shoot hats off', 'hat');
}

function nearestHat(view, reach, wanted) {
  const { me } = view;
  let best = null, near = reach;
  for (const h of list(view.loose)) {
    const d = far(h, me);
    if (h.s !== 0 && d < near && wanted(h)) (near = d), (best = h);
  }
  return best;
}
/** Hats that are worth something to me. In teams: theirs. */
const rival = (view) => (h) => h.o !== view.me.i && (!view.rules?.teams || teamOf(view, h.o) !== view.me.team);

function warmup(view, line, loot) {
  const stand = list(view.stands)[0];
  if (loot > 0 && stand) return line('home', 'Take it home, ' + Math.round(far(stand, view.me)) + ' m', 'home', 'gold', stand);
  if (nearestHat(view, 8, rival(view))) return line('grab', 'Grab that hat!', 'hat', 'gold', nearestHat(view, 8, rival(view)));
  if (loot > 0) return line('nice', loot > 2 ? 'Look at that tower!' : 'Nice hat. Get another one', 'hat', 'gold');
  return line('warm', 'Warm-up. Shoot hats off!', 'bow');
}

function heist(view, line, loot, left) {
  const { me, status } = view, S = CFG.STAND, home = standOf(view, me.team), theirs = standOf(view, 1 - me.team);
  const hats = plural(loot, 'hat'), metres = home ? Math.round(far(home, me)) : 0, tail = left !== null && left <= 30 ? ' ' + clock(left) : '';
  if (status.by === 'defeats') return line('fight', left !== null && left <= 10 ? 'Finish them!' + tail : 'Knock them out', 'bow');
  const inHome = home && far(home, me) < S.RADIUS, inTheirs = theirs && far(theirs, me) < S.RADIUS;
  const thieves = home?.open && list(home.hats).length > 0 && list(view.archers).filter((a) => a.alive && !a.out && a.team !== me.team && far(a, home) < S.RADIUS + 0.4).length;
  if (loot > 0 && inHome) return line('bank', 'Stay in the ring!', 'home', 'good');
  if (inTheirs && theirs.open && list(theirs.hats).length) return line('robbing', 'Hold still. Hats are coming', 'hand', 'good');
  if (inTheirs && !theirs.open) return line('gate', 'Closed. Only leaders get robbed', 'lock');
  if (thieves) return line('robbed', 'They are robbing us!', 'bell', 'bad', home);
  if (status.over) return loot > 0 ? line('over-home', 'Next hat wins! Bank it, ' + metres + ' m', 'home', 'gold', home) : line('over', 'Next hat banked wins!', 'crown', 'gold', golden(view));
  if (loot > 0 && left !== null && left <= 30) return line('hurry', 'Bank it! ' + clock(left), 'home', left <= 10 ? 'bad' : 'gold', home);
  if (loot > 0 && me.hats.length >= (view.rules?.maxHats ?? CFG.HAT.MAX)) return line('full', 'No room left. Go home, ' + metres + ' m', 'home', 'gold', home);
  const crown = golden(view);
  if (crown && loot < 6) return line('crown', crown.soon ? 'The crown lands here!' : 'Grab the crown!', 'crown', 'gold', crown);
  const near = nearestHat(view, 7, rival(view));
  if (near && loot < 3) return line('grab', 'Grab the hats!', 'hat', 'gold', near);
  if (loot > 0) return line('home', 'Take ' + hats + ' home, ' + metres + ' m', 'home', loot >= 3 ? 'gold' : 'plain', home);
  const mine = nearestHat(view, 6, (h) => h.o !== me.i && teamOf(view, h.o) === me.team);
  if (mine) return line('save', 'Save that hat!', 'heart', 'good', mine);
  if (theirs?.open && list(theirs.hats).length) return line('rob', 'Their stand is open. Rob it!' + tail, 'hand', 'gold', theirs);
  return line('get', 'Get some hats' + tail, 'hat');
}
function golden(view) {
  const crown = list(view.loose).find((h) => HATS[h.k]?.id === 'golden');
  if (crown) return crown;
  const light = list(view.zones).find((z) => z.k === 'light' && z.until > view.host);
  return light ? { x: light.x, z: light.z, soon: true } : null;
}

function duel(view, line, left) {
  const { me, status } = view, others = list(view.archers).filter((a) => a.i !== me.i && a.alive && !a.out);
  if (status.phase === 'ready') return line('ready', (status.round >= (status.of ?? 8) ? 'Everything' : plural(status.stake ?? 1, 'hat')) + ' at stake', 'hat', 'gold');
  if (status.phase === 'after') {
    if (status.won === -1 || status.won === undefined || status.won === null) return line('after', 'Nobody wins this one', 'hat');
    return status.won === me.team ? line('after', 'Their hats are yours!', 'crown', 'good') : line('after', 'They take your hats', 'hat', 'bad');
  }
  const rivals = others.filter((a) => a.team !== me.team).length, mates = others.length - rivals;
  if (outside(view)) return line('rain', 'Get into the circle!', 'arrow', 'bad', circle(view));
  if (shaking(view)) return line('bridge', 'The bridge is falling. Run in!', 'arrow', 'bad', { x: 0, z: 0 });
  if (status.onehit) return line('onehit', 'One hit wins!', 'bow', 'gold');
  if (rivals === 1 && list(view.archers).filter((a) => a.team !== me.team).length > 1) return line('last', 'One left. Finish it!', 'bow', 'gold');
  if (mates === 0 && rivals > 1) return line('alone', 'You are the last one. Win it!', 'bow', 'gold');
  return line('fight', left !== null && left <= 10 ? 'Hurry! ' + clock(left) : 'Knock them all out', 'bow');
}
const circle = (view) => list(view.zones).find((z) => z.k === 'rain') ?? null;
function outside(view) {
  const z = circle(view);
  if (!z) return false;
  const k = Math.max(0, Math.min(1, (view.host - z.from) / Math.max(1, z.until - z.from))), r = z.r + ((z.r2 ?? z.r) - z.r) * k;
  return far(z, view.me) > r - 0.5;
}
/** My segment of the bridge is the next one to go. `shake` is set by the HUD while a pair of segments trembles. */
function shaking(view) {
  if (!view.shake || !view.map?.segment) return false;
  return Math.abs(view.me.x) > view.map.bounds.x1 - view.map.segment * view.shake - 0.6;
}

function festival(view, line, left) {
  const { me, status } = view, event = FESTIVAL.events[status.event], own = status.now?.[me.i] ?? 0;
  if (status.phase === 'intro') return line('intro', event?.text ?? 'Get ready', 'crown', 'gold');
  if (status.phase === 'podium') return line('podium', leaderLine(view, 'total'), 'crown', 'gold');
  if (status.event === 'fair') {
    if (me.flags & FLAG.DIZZY) return line('dizzy', 'Dizzy! Catch your breath', 'star', 'bad');
    const goose = list(view.movers).find((m) => m.k === 'goose');
    if (goose) return line('goose', 'Golden goose! Land the last hit', 'star', 'gold', goose);
    return line('fair', own ? 'Shoot targets. ' + plural(own, 'hat') + ' so far' : 'Shoot targets, not turnips', 'target');
  }
  if (status.event === 'last') {
    if (shaking(view)) return line('bridge', 'The bridge is falling. Run in!', 'arrow', 'bad', { x: 0, z: 0 });
    const lives = list(me.hats).length;
    if (status.onehit) return line('onehit', 'One hit is enough now!', 'bow', 'gold');
    return lives <= 1 ? line('lives', 'Last hat. Stay up here!', 'hat', 'bad') : line('lives', 'Stay on the bridge. ' + plural(lives, 'life', 'lives') + ' left', 'hat');
  }
  if (status.event === 'king') {
    const hill = view.map?.hill, zone = list(view.zones).find((z) => z.k === 'hill');
    const up = hill && Math.abs(me.x - hill.x) < hill.w / 2 + 0.3 && Math.abs(me.z - hill.z) < hill.d / 2 + 0.3 && (me.y ?? 0) > hill.y - 1;
    if (up && zone && zone.on === me.i) return line('king', 'Alone on top. Your hats grow!', 'crown', 'good');
    if (up) return line('push', 'Get them off the keep!', 'bow', 'gold');
    return line('climb', 'Use a pink drum. Take the keep!', 'up', 'plain', hill ? { x: hill.x, z: hill.z, y: hill.y } : null);
  }
  if (status.event === 'rumble') return line('rumble', left !== null && left <= 10 ? 'Hold on to your hats! ' + clock(left) : leaderLine(view, 'hats'), 'hat', 'gold');
  return line('goal', MODES.festival.goal, 'crown');
}
function leaderLine(view, by) {
  const { me } = view, rank = by === 'hats' ? list(view.archers).map((a) => ({ i: a.i, n: hatValue(list(a.hats)) })) : Object.entries(view.status.total ?? {}).map(([i, n]) => ({ i: +i, n }));
  rank.sort((a, b) => b.n - a.n);
  if (!rank.length || !rank[0].n) return 'Tallest tower wins';
  const tie = rank.length > 1 && rank[1].n === rank[0].n;
  if (rank[0].i === me.i && !tie) return by === 'hats' ? 'You are the tallest. Run!' : 'You lead with ' + plural(rank[0].n, 'hat');
  if (tie) return 'A tie at the top. Get one more hat';
  return nameOf(view, rank[0].i) + (by === 'hats' ? ' is the tallest. Get him!' : ' leads with ' + plural(rank[0].n, 'hat')).replace('him', 'them');
}

/** Everybody in the Festival, best first. n: hats or points of this event, total: hats won so far. */
export function ranking(view) {
  const { status = {} } = view, now = status.now ?? {}, total = status.total ?? {}, live = status.phase !== 'play' ? total : now;
  return list(view.archers).map((a) => ({ i: a.i, name: a.name, bot: a.bot, me: a.me, out: a.out, n: +(live[a.i] ?? 0), total: +(total[a.i] ?? 0), color: colorOf(view, a.i) }))
    .sort((a, b) => b.n - a.n || b.total - a.total || a.i - b.i);
}

const BLASTS = new Set(['gust', 'boom', 'dragon', 'rod', 'cloud', 'rift', 'snowball', 'bolt', 'falcon', 'sunbeam', 'bramble', 'ice']);
/**
 * One line of the feed, or null. key: lines with the same key within two seconds are one line that counts up.
 * @returns {{key:string, a:{i:number,name:string}|null, icon:string, b:{i:number,name:string}|null, text:string, n:number, mine:boolean}|null}
 */
export function feedLine(e, view) {
  const me = view?.me?.i, who = (i) => (i === undefined || i === null || i < 0 || i > 14 ? null : { i, name: nameOf(view, i) }), mine = (...all) => me !== undefined && all.includes(me);
  if (e.name === 'defeat') {
    const icon = e.how === 'fall' ? 'drop' : e.h ? 'head' : BLASTS.has(e.how) ? (e.how === 'boom' ? 'boom' : e.how) : 'arrow';
    return { key: 'd' + e.i + ':' + e.time, a: who(e.by), icon, b: who(e.i), text: e.by < 0 && e.how === 'fall' ? T.fell : '', n: 0, mine: mine(e.i, e.by) };
  }
  if (e.name === 'pop' && e.n >= 3 && e.by >= 0 && e.why !== 'defeat') return { key: 'p' + e.i, a: who(e.by), icon: 'hat', b: who(e.i), text: '', n: e.n, mine: mine(e.i, e.by) };
  if (e.name === 'bank') return { key: 'b' + e.i, a: who(e.i), icon: 'home', b: null, text: 'banked', n: 1, mine: mine(e.i) };
  if (e.name === 'rob') return { key: 'r' + e.i, a: who(e.i), icon: 'hand', b: null, text: 'robbed ' + (TEAMS[e.t]?.name ?? 'them'), n: 1, mine: mine(e.i) };
  if (e.name === 'grab' && e.save) return { key: 's' + e.i, a: who(e.i), icon: 'heart', b: null, text: 'saved', n: 1, mine: mine(e.i) };
  if (e.name === 'grab' && HATS[e.k]?.id === 'golden') return { key: 'g' + e.i, a: who(e.i), icon: 'crown', b: null, text: 'wears the crown', n: 0, mine: mine(e.i) };
  return null;
}
/** "Mia got you. She is wearing your Chicken." wearer: who has my hat on his head right now, found in the picture itself. */
export function defeatCard(view, e) {
  const { me } = view, own = HATS[me?.hat]?.name ?? 'hat';
  const by = e.by >= 0 && e.by !== e.i ? nameOf(view, e.by) : null;
  const wearer = list(view.archers).find((a) => a.i !== e.i && list(a.hats).some((h) => h.o === e.i));
  return {
    title: e.dbl ? T.doubleKo : by ? say(T.gotYou, { name: by }) : e.how === 'fall' ? T.fellTitle : T.ownGoal,
    text: wearer ? say(T.wearing, { name: wearer.name, hat: own }) : say(T.floor, { hat: own }),
    lost: e.n > 1 ? say(T.lost, { n: plural(e.n, 'hat') }) : '', hero: e.by >= 0 ? archer(view, e.by)?.hero ?? null : null, by: e.by,
  };
}

/** What the big banner says when a mode enters a new phase. Reads the status, so it also works for a late guest. */
export function phaseBanner(view) {
  const { mode, status = {}, me } = view, team = (i) => TEAMS[i]?.name ?? '';
  if (mode === 'showdown' || mode === 'road') {
    const last = status.round >= (status.of ?? 8);
    if (status.phase === 'ready') return { title: last ? T.lastRound : say(T.round, { n: status.round ?? 1 }), sub: last ? T.stakeAll : say(T.stake, { n: plural(status.stake ?? 1, 'hat') }), tone: 'gold' };
    if (status.phase === 'fight') return { title: T.fight, sub: '', tone: 'gold', short: true };
    if (status.phase === 'after') return status.won === 0 || status.won === 1 ? { title: me && !me.out && status.won === me.team ? T.youWin : say(T.roundWon, { team: team(status.won) }), sub: '', tone: 'team' + status.won, won: me ? status.won === me.team : null } : { title: T.roundDraw, sub: '', tone: 'plain' };
  }
  if (mode === 'festival') {
    const event = FESTIVAL.events[status.event];
    if (status.phase === 'intro') return { title: event?.name ?? '', sub: event?.text ?? '', tone: 'gold', over: status.i >= 3 ? T.finale : say(T.event, { n: (status.i ?? 0) + 1 }) };
    if (status.phase === 'play') return { title: T.hatsOn, sub: '', tone: 'gold', short: true };
    if (status.phase === 'podium') return { title: T.podium, sub: leaderLine(view, 'total'), tone: 'gold' };
  }
  return null;
}
export const decreeOf = (id) => DECREES[id] ?? null;
export const abilityName = (kind) => SPECIAL[kind]?.name ?? ULTIMATE[kind]?.name ?? '';

// ---- hints of the first minute (DESIGN.md section 5) ---------------------------------------------------------------

/** In order of importance. at: the control or thing the hint points to. Five words at most. touch: other words for a phone. */
export const HINTS = [
  { id: 'roll', text: 'Roll!', at: 'roll' },
  { id: 'shoot', text: 'Hold. Aim. Let go.', at: 'fire' },
  { id: 'hold', text: 'Hold longer, hit harder', at: 'fire' },
  { id: 'grab', text: 'Grab it!', at: 'hat' },
  { id: 'rob', text: 'Rob it!', at: 'theirs' },
  { id: 'home', text: 'Take them home', at: 'home' },
  { id: 'peek', text: 'They can see your hats', at: 'hats' },
  { id: 'ult', text: 'Ultimate! Press Q', touch: 'Ultimate! Tap the diamond', at: 'ult' },
  { id: 'special', text: 'Try your special: E', touch: 'Try your special arrow', at: 'special' },
];
export const HINT = Object.fromEntries(HINTS.map((h) => [h.id, h]));
const SHOW = 9000, REST = 14000, TWICE = 2;
/**
 * One hint at a time. A hint goes when it was obeyed, or after nine seconds, and never comes back after it was obeyed twice.
 * @param {Record<string, number>} done how often each hint was obeyed, changed in place
 */
export function createHints(done = {}, { onChange = () => {} } = {}) {
  let now = null, since = 0, quiet = 0;
  const rest = {};
  return {
    get current() { return now; },
    /** @param {Record<string, boolean>} wants which situations are true @param {Record<string, boolean>} did what the player just did @param {number} time ms */
    step(wants, did, time) {
      for (const id in did) {
        if (!did[id] || !HINT[id] || (done[id] ?? 0) >= TWICE) continue;
        if (now !== id && id !== 'shoot') continue; // only what was hinted counts, shooting always does
        if (now !== id && time < (rest.shoot ?? 0)) continue;
        done[id] = (done[id] ?? 0) + 1;
        rest[id] = time + REST;
        if (now === id) (now = null), (quiet = time + 900);
        onChange(done);
      }
      if (now && (!wants[now] || time - since > SHOW)) {
        rest[now] = time + (time - since > SHOW ? REST * 2 : 1500);
        now = null;
        quiet = time + 900;
      }
      if (!now && time >= quiet) {
        const next = HINTS.find((h) => wants[h.id] && (done[h.id] ?? 0) < TWICE && time >= (rest[h.id] ?? 0));
        if (next) (now = next.id), (since = time);
      } else if (now) {
        // Danger interrupts everything else.
        const urgent = HINTS[0];
        if (now !== urgent.id && wants[urgent.id] && (done[urgent.id] ?? 0) < TWICE && time >= (rest[urgent.id] ?? 0)) (now = urgent.id), (since = time);
      }
      return now;
    },
    stop() { now = null; },
  };
}

/** Does an arrow of somebody else pass close to me within the next moment? */
export function arrowComing(view, reach = 1.5) {
  const { me } = view;
  if (!me) return false;
  return list(view.arrows).some((a) => {
    if (a.i === me.i || a.landed || (me.team !== null && me.team !== undefined && teamOf(view, a.i) === me.team)) return false;
    const dx = me.x - a.x, dy = (me.y ?? 0) + 1 - a.y, dz = me.z - a.z, speed = Math.hypot(a.vx, a.vy, a.vz) || 1, along = (dx * a.vx + dy * a.vy + dz * a.vz) / speed;
    return along > 0 && along < 45 && Math.hypot(dx, dy, dz) ** 2 - along ** 2 < reach ** 2;
  });
}

/** Rows of the scoreboard: per team, or one list. */
export function boardRows(view) {
  const rows = list(view.archers).map((a) => {
    const b = view.board?.[a.i] ?? [];
    return { i: a.i, name: a.name, hero: a.hero, team: a.team, bot: a.bot, me: a.me, alive: a.alive, out: a.out, away: !!(a.flags & FLAG.AWAY) && !a.bot, hats: list(a.hats).length, defeats: b[0] ?? 0, downs: b[1] ?? 0, banked: b[2] ?? 0, robbed: b[3] ?? 0, saved: b[4] ?? 0, heads: b[5] ?? 0, color: colorOf(view, a.i) };
  });
  const worth = (r) => r.banked * 2 + r.robbed + r.saved + r.defeats;
  rows.sort((a, b) => worth(b) - worth(a) || a.i - b.i);
  return view.rules?.teams ? [rows.filter((r) => r.team === 0), rows.filter((r) => r.team === 1)] : [rows];
}

/** Losers want their hat back, winners defend. Everybody else just wants another one. */
export function rematchLabel(result, id) {
  const row = list(result?.rows).find((r) => r.id === id);
  if (!row || result.win === -1 || result.win === undefined) return { text: T.again, kind: 'again' };
  const won = row.team === 0 || row.team === 1 ? row.team === result.win : row.slot === result.win;
  return won ? { text: T.defend, kind: 'defend' } : { text: T.winBack, kind: 'back' };
}
export const didWin = (result, id) => rematchLabel(result, id).kind === 'defend';

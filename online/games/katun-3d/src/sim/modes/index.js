// CONTENT. What a match consists of, and the segments that are not seasons.
// A plan is a list of rows { kind, ms, season?, contest?, last? }. sim.js plays them in order. All of it is JSON, so a new host goes on with it.
import { CLOCK } from '../../data/rules.js';
import { seasonMs } from '../../data/seasons.js';
import { CONTEST_IDS } from '../../data/contests.js';
import { createRng, hash } from '../../../../../shared/rng.js';
import { CONTEST_RULES, CONTEST_SEGMENT, contestPress } from '../contests/index.js';
import { throwStone } from '../contests/stone.js';
import { bestAwards } from '../awards.js';
import { openSite } from '../build.js';
import { castVote, pickSegment } from './pick.js';
import { FEAST, feastHouse, GOLDEN, judge, modsOf, openDemand, quietSeason, secondRam, startThieves, thiefBell, thievesPlan, tied, trouble, watchDemand } from './year.js';

/** @param {import('../state.js').Match} m @param {{length?:string, mode?:string}} opts @returns {any[]} */
export function planFor(m, opts = {}) {
  if (m.mode === 'thieves') return thievesPlan(m);
  if (m.mode === 'village') m.mods = modsOf(m.gen, m.seed);
  const seasons = opts.length === 'short' ? [m.seed % 2, 2 + ((m.seed >>> 1) % 2)] : [0, 1, 2, 3], plan = [{ kind: 'intro', ms: CLOCK.introMs, season: seasons[0] }];
  // Every contest of a year is a different one
  const games = createRng(hash('contests', m.seed)).shuffle(CONTEST_IDS.filter((id) => CONTEST_RULES[id]));
  seasons.forEach((season, i) => {
    const last = i === seasons.length - 1;
    plan.push({ kind: 'season', season, ms: seasonMs(season, m.mods) }, { kind: 'count', season, last, ms: last ? CLOCK.finalCountMs : CLOCK.countMs });
    if (!last) plan.push({ kind: 'contest', season, contest: games[i % games.length], ms: CLOCK.contestTitleMs + CLOCK.contestPlayMs + CLOCK.contestEndMs }, { kind: 'pick', season: seasons[i + 1], ms: CLOCK.pickMs });
  });
  return plan;
}

/** Called by sim.js in every mode. start: right after startMatch filled homes, bodies and flock. season: a season begins.
 * count: the bell was paid. step: 30 times per second, in every segment. */
export const MODE_HOOKS = {
  start(g) {
    if (g.m.mode === 'thieves') startThieves(g);
    if (g.m.mods.includes('twoBatos')) secondRam(g);
  },
  season(g) {
    if (g.m.mode === 'village') openDemand(g);
    if (g.m.mode === 'thieves') quietSeason(g);
  },
  count(g) {
    const { m } = g;
    if (m.mode === 'village') return judge(g);
    if (m.mode === 'thieves') thiefBell(g);
    // Two houses on top after the last bell: a golden lamb decides.
    if (m.last && tied(m).length > 1) {
      m.last = false;
      m.plan = [{ kind: 'golden', season: m.season, last: true, ms: CLOCK.goldenMs }];
    }
  },
  step(g) {
    if (g.m.mode === 'village') watchDemand(g);
    if (g.m.mode === 'thieves') trouble(g);
  },
};
/** A verb while a segment of this package runs. @returns {boolean} true: used up, the normal verb does not happen */
export function modePress(g, b, verb, data) {
  if (g.m.kind === 'contest') return contestPress(g, b, verb, data);
  return false;
}
/** Segments of this package, same shape as in sim.js: { enter(g, row), step(g, dt), exit(g) } */
export const MODE_SEGMENTS = { contest: CONTEST_SEGMENT, pick: pickSegment(openSite), golden: GOLDEN, feast: FEAST };

/** Reliable requests of this package: vote, release. @returns {any} or throws Error(reason) */
export function modeAction(g, b, name, data) {
  if (name === 'vote') return castVote(g, b, data);
  if (name === 'release') {
    const c = g.m.contest, power = Number(data?.power);
    if (g.m.kind !== 'contest' || c?.id !== 'stone') throw Error('Not possible now');
    if (!(power >= 0 && power <= 1)) throw Error('Nonsense');
    return throwStone(g, c, b, power);
  }
  throw Error('Not possible now');
}

/**
 * Results for the lobby's results screen. One Village has no winner: it kept its hearths or it did not, and `gen` is what comes next.
 * @returns {{winner:number, order:{house:number,stars:number,sheep:number}[], rows:any[], awards:{player:string,icon:string,title:string,text:string}[], gen?:number, reached?:number, kept?:boolean, demandMissed?:string[]}}
 */
export function resultsOf(g) {
  const { m } = g, sheep = (h) => m.animals.filter((a) => a.fold >= 0 && m.homes[a.fold].house === h && a.mode !== 'lost').length;
  const order = m.houseList.slice(0, m.houses).map((h, i) => ({ house: i, stars: h.banked, sheep: sheep(i) })).sort((a, b) => b.stars - a.stars || b.sheep - a.sheep || a.house - b.house);
  const place = (b) => order.findIndex((o) => o.house === b.house);
  const rows = m.bodies.filter((b) => !b.temp).map((b) => ({ id: b.seat ?? 'body-' + b.id, name: b.name, house: b.house, v: b.v, stars: b.stats.stars ?? 0, ...(b.seat ? {} : { cousin: true }) }))
    .sort((a, b) => place(a) - place(b) || b.stars - a.stars);
  const out = { winner: order[0].house, order, rows, awards: bestAwards(m) };
  if (m.mode !== 'village') return out;
  // A short year skips demands, so every bell wrote down which one it was about
  const lit = m.homes.filter((h) => !h.dark).length, past = m.demand?.past ?? [], asked = m.demand?.asked ?? [];
  return { ...out, winner: -1, reached: m.gen, kept: lit > 0, gen: lit > 0 ? m.gen + 1 : 1, hearths: lit, demandMissed: asked.filter((_, i) => past[i] === 'missed') };
}
export { feastHouse };

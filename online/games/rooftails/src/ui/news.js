// What the feed says. Pure: turns events into short lines and keeps the jokes apart from each other. test/unit/ui-strings.test.mjs
import { KINDS, kindName } from '../core/tables.js';
import { MOVER } from '../core/space.js';
import { TEXT, aProp, fill, pick, props, thatProp } from '../strings.js';

/** Seconds per stop of the Reveal, the rhythm of the camera in view/director.js */
export const STOP = 2.2;
/**
 * Keeps step with that camera: tour(match, clock) -> { n: stop on screen or -1, t: seconds into it }. Somebody who joins in the middle starts in the middle.
 * The furniture opens its eyes at 0.3 s and the cat jumps out at OUT.
 */
export const OUT = 1.3;
export function createTour() {
  let started = null;
  return (match, clock) => {
    const count = match.phase === 'reveal' ? (match.reveal?.length ?? 0) : 0;
    if (!count) return (started = null), { n: -1, t: 0 };
    if (started === null) {
      const whole = Math.min(match.total || 99, count * STOP + 1.2), from = Math.max(0, whole - match.left);
      started = clock - (from < whole ? from : 0);
    }
    const t = clock - started, n = Math.min(count - 1, Math.floor(t / STOP));
    return { n, t: t - n * STOP };
  };
}

export const shorten = (name, most) => ([...name].length > most ? [...name].slice(0, most - 1).join('') + '…' : name);
const F = TEXT.feed;
/** Joke about water in an innocent object's owner's face. n picks the line and stays the same on every screen */
export const backfireLine = (who, kind, world, n) => {
  const prop = kindName(kind, world);
  return fill(pick(F.backfire, n), { a: who, prop, props: props(prop), aprop: aProp(prop), that: thatProp(prop) });
};
/**
 * @param {{quiet?:number}} [o] seconds between two jokes about the same person
 */
export function createNews({ quiet = 5 } = {}) {
  const last = new Map(), kinds = new Map();
  let joke = -99;
  return {
    /**
     * @param {any} e event @param {any} f frame
     * @returns {{text:string, tone:string}|null}
     */
    line(e, f) {
      for (const m of f.movers) kinds.set(m.id, m.kind);
      const many = f.seats.length > 8 ? 10 : 14, name = (seat) => shorten(f.seats.find((s) => s.seat === seat)?.name ?? '?', many), mine = (seat) => seat === f.me.seat, world = f.match.world;
      if (e.type === 'caught') {
        const a = name(e.by), b = name(e.s), prop = e.kind >= 0 ? kindName(e.kind, world) : '';
        return { text: prop ? fill(F.caught, { a, b, prop }) : fill(F.caught, { a, b, prop: '' }).replace(/ ?\(\)/, ''), tone: 'catch' };
      }
      if ((e.type === 'shot' && e.sure !== 0) || e.type === 'verdict') {
        const s = e.type === 'verdict' ? f.me.seat : e.s;
        if (!e.back || e.target < 0 || e.target >= MOVER) return null;
        const kind = f.round.props[e.target]?.kind;
        if (kind == null || f.clock - (last.get(s) ?? -99) < quiet || f.clock - joke < 1.6) return null;
        last.set(s, f.clock);
        joke = f.clock;
        return { text: backfireLine(name(s), kind, world, e.target * 7 + s), tone: mine(s) ? 'me' : '' };
      }
      if (e.type === 'soaked') return { text: fill(F.soaked, { a: name(e.s) }), tone: mine(e.s) ? 'me' : '' };
      if (e.type === 'decoyhit') return kinds.has(e.m) && KINDS[kinds.get(e.m)] ? { text: fill(F.decoy, { a: name(e.by), prop: kindName(kinds.get(e.m), world) }), tone: mine(e.by) ? 'me' : '' } : null;
      if (e.type === 'trip' && e.s >= 0) return { text: fill(F.trip, { a: name(e.s) }), tone: '' };
      if (e.type === 'escape') return { text: fill(F.escape, { a: name(e.s) }), tone: 'catch' };
      return null;
    },
    reset() {
      last.clear();
      kinds.clear();
      joke = -99;
    },
  };
}

// The loudspeaker: one dry line every five seconds at most, the most important one wins, never the same text twice in a row.
import { GOODS } from '../data/goods.js';
import { NPC } from '../data/people.js';
import { LINES } from '../data/lines.js';
import { fact } from '../sim/emit.js';
import { clerkOf, has } from '../sim/state.js';
import { aisleAt, counts, nameable } from './kit.js';

const PAUSE = 5000, KEEP = 3500;

/** Ask for a line. a: values for the text, names are clerk ids, products are numbers. Lines that mention {name} need one. */
export function say(S, id, a = {}) {
  const L = S.life, line = LINES[id];
  if (!line || !L.say) return;
  const row = {};
  for (const k in a) if (a[k] !== undefined && a[k] !== null) row[k] = a[k];
  L.say.wait = L.say.wait.filter((w) => w.id !== id).concat({ id, a: row, at: S.t, pri: line.pri });
}
/** Which texts fit: every {name} must be known, and none that was heard lately. */
function pickText(S, id, a) {
  const L = S.life, fits = LINES[id].text.map((t, v) => [t, v]).filter(([t]) => [...t.matchAll(/\{(\w+)\}/g)].every(([, k]) => a[k] !== undefined && a[k] !== -1));
  const fresh = fits.filter(([, v]) => !L.say.used.includes(id + v)), list = fresh.length ? fresh : fits.filter(([, v]) => L.say.last !== id + v);
  return list.length ? S.rng.pick(list)[1] : fits.length ? fits[0][1] : -1;
}
export function stepSpeaker(S) {
  const P = S.life.say, pause = has(S, 'walkie') ? PAUSE / 2 : PAUSE;
  if (!P.wait.length || S.t - P.at < pause) return;
  P.wait = P.wait.filter((w) => S.t - w.at < (w.pri >= 7 ? KEEP * 2.5 : KEEP));
  const best = P.wait.sort((a, b) => b.pri - a.pri || b.at - a.at)[0];
  if (!best) return;
  P.wait = P.wait.filter((w) => w !== best && w.pri > 4);
  const v = pickText(S, best.id, best.a);
  // Small talk is only funny once.
  if (v < 0 || (best.pri < 5 && P.used.includes(best.id + v) && S.rng.chance(0.6))) return;
  P.at = S.t;
  P.last = best.id + v;
  P.used.push(P.last);
  if (P.used.length > 40) P.used.splice(0, 20);
  fact(S, 'say', { id: best.id, v, a: best.a });
}

/** What the voice makes of the facts. */
export function speakerFact(S, name, d) {
  const L = S.life, T = L.tally, open = counts(S), by = nameable(S, d.by ?? -1), n = 'x' in d ? aisleAt(S, d.x, d.z) : 1;
  switch (name) {
    case 'join': return say(S, 'join', { name: d.who });
    case 'leave': return say(S, 'leave', { name: d.who });
    case 'five': return say(S, 'high', { name: d.a, b: d.b });
    default:
  }
  if (!open || !T) return;
  switch (name) {
    case 'spill': return d.k === 5 ? undefined : by >= 0 || S.rng.chance(0.3) ? say(S, 'spill', { name: by, n }) : undefined;
    case 'timber': return d.n > 1 ? say(S, 'domino', { name: by, k: d.n, total: S.racks.length }) : say(S, 'shelf', { name: by, n: S.layout.racks[d.rack].aisle });
    case 'gone': return d.t >= 0 && S.layout && say(S, 'gone', { name: by, item: d.t });
    case 'caught': return d.how === 'body' ? say(S, 'bowled', { name: by }) : say(S, 'gotcha', { name: by });
    case 'thief': return say(S, 'thief', { n });
    case 'yeet': return d.who >= 0 && (T.thrown[d.who] ?? 0) % 3 === 0 ? say(S, 'thrown', { name: d.who }) : undefined;
    case 'catch': return d.n >= 3 ? say(S, 'hands', { name: by }) : undefined;
    case 'bossSlip': return say(S, 'bossSlip', { n, name: by });
    case 'blamed': return d.who >= 0 ? say(S, 'blamed', { name: d.who }) : say(S, 'nobody', {});
    case 'animal': return say(S, d.kind === NPC.RACCOON ? 'raccoon' : 'goat', { n });
    case 'happy': return say(S, 'happy');
    case 'fight': return say(S, 'fight', { n });
    case 'vanDone': return say(S, 'vanDone');
    case 'star': return say(S, 'star' + Math.min(3, d.n));
    case 'rage': return S.rng.chance(0.5) ? say(S, 'rage', { n }) : undefined;
    case 'bigDone': return say(S, 'bigDone', { name: [].concat(d.by ?? [])[0] ?? -1 });
    case 'power': return d.on ? undefined : say(S, 'power');
    case 'escort': return say(S, 'escort', { name: by, team: d.team });
    case 'laugh': return d.n >= 4 ? say(S, 'laugh', {}) : undefined;
    default:
  }
}

/** Things that are only visible over time: a wrong shelf nobody fixes, an empty product, a till nobody visits. */
export function stepGossip(S) {
  const L = S.life, T = L.tally;
  if (!T || !counts(S) || S.t < (T.gossip ?? 0)) return;
  T.gossip = S.t + 400;
  for (const [rack, w] of Object.entries(T.wrong)) {
    const spot = S.layout.racks[rack], still = S.racks[rack].slots.some((s) => s === w[1] + 1);
    if (!still) delete T.wrong[rack];
    else if (S.t - w[2] > 6000 && !w[3]) (w[3] = 1), say(S, 'wrong', { name: nameable(S, w[0]), a: w[1], b: spot.good });
  }
  const out = (T.out ??= {});
  for (const r of S.layout.racks) {
    const n = S.racks[r.i].slots.filter((s) => s === r.good + 1).length;
    if (n > 3) out[r.i] = 0;
    else if (!n && !out[r.i]) (out[r.i] = 1), say(S, 'soldout', { item: r.good });
  }
  for (const t of S.tills) {
    if (t.cashier >= 0 || t.queue.length < 3) T['q' + t.i] = 0;
    else if (!T['q' + t.i]) T['q' + t.i] = S.t;
    else if (S.t - T['q' + t.i] > 5000) (T['q' + t.i] = S.t + 12000), say(S, 'till', { n: t.i + 1 });
  }
}
void GOODS, clerkOf;

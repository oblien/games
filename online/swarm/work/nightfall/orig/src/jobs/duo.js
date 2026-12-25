// The rule side of the buddy jobs. Pure, runs on the host for people and wind-ups alike. State is JSON. Owner: jobs.
// Four bytes per frame go to both players (View.duo), readDuo turns them back into something to draw.
//
// turnDuo   one input of one end: k, v from the action `turn`      stepDuo  30 times per second, holds = big button of both ends
// autoDuo   what a wind-up at this end does now, or null

/** Strokes, beats and turns. Times in ms. */
export const DUO = { crank: { strokes: 12, gap: 170, sting: 450 }, keys: { turns: 3, wait: 2200, window: 400 } };

export function startDuo(kind, seed, now) {
  if (kind === 'keys') return { kind, seed, n: 0, at: now + DUO.keys.wait + 600, hit: [0, 0], miss: 0 };
  return { kind: 'crank', seed, n: 0, turn: seed & 1, last: now, bad: [0, 0] };
}
/** @returns {'ok'|'bad'|null} null = nothing happened */
export function turnDuo(d, part, k, v, now) {
  if (d.kind === 'crank') {
    if (now < d.bad[part]) return null;
    if (d.turn !== part || now - d.last < DUO.crank.gap) return (d.bad[part] = now + DUO.crank.sting), 'bad';
    d.n++;
    d.turn = 1 - part;
    d.last = now;
    return 'ok';
  }
  if (now < d.at - 250 || d.hit[part]) return now < d.at - 250 ? ((d.miss = now), (d.at = now + DUO.keys.wait), (d.hit = [0, 0]), 'bad') : null;
  d.hit[part] = now;
  return 'ok';
}
/** @returns {'done'|null} */
export function stepDuo(d, now) {
  if (d.kind === 'crank') return d.n >= DUO.crank.strokes ? 'done' : null;
  const [a, b] = d.hit;
  if (a && b && Math.abs(a - b) <= DUO.keys.window) {
    d.n++;
    d.hit = [0, 0];
    d.at = now + DUO.keys.wait;
  } else if ((a || b) && now - (a || b) > DUO.keys.window) {
    d.miss = now;
    d.hit = [0, 0];
    d.at = now + DUO.keys.wait;
  }
  return d.n >= DUO.keys.turns ? 'done' : null;
}
/** @returns {number[]} four bytes */
export function packDuo(d, now) {
  if (d.kind === 'crank') return [d.n, d.turn | (now < d.bad[0] ? 2 : 0) | (now < d.bad[1] ? 4 : 0), 0, 0];
  return [d.n, Math.max(0, Math.min(255, Math.round((d.at - now) / 20) + 20)), (d.hit[0] ? 1 : 0) | (d.hit[1] ? 2 : 0) | (now - d.miss < 700 && d.miss ? 4 : 0), 0];
}
/** @param {number[]} b four bytes @returns {{n:number, of:number, turn?:number, stung?:boolean[], toNow?:number, ready?:boolean[], missed?:boolean}} */
export function readDuo(kind, b) {
  if (kind === 'crank') return { n: b[0], of: DUO.crank.strokes, turn: b[1] & 1, stung: [!!(b[1] & 2), !!(b[1] & 4)] };
  return { n: b[0], of: DUO.keys.turns, toNow: (b[1] - 20) * 20, ready: [!!(b[2] & 1), !!(b[2] & 2)], missed: !!(b[2] & 4) };
}
/** @param {{late:number}} skill late = extra reaction in ms @param {() => number} random 0..1 @returns {{k:number, v:number}|null} */
export function autoDuo(d, part, now, skill, random) {
  if (d.kind === 'crank') return d.turn === part && now - d.last > 320 + skill.late + random() * 200 && now >= d.bad[part] ? { k: 1, v: 0 } : null;
  return !d.hit[part] && now >= d.at + skill.late * 0.2 + random() * 60 ? { k: 1, v: 0 } : null;
}

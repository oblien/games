// Red strings: pairs of statements that cannot both be true. Never says who lies. Pure. Owner: core.

/**
 * 1. A says "with B", and B names another room or says "alone".
 * 2. A and B both say the same room, each alone.
 * 3. A says "I saw B in X", and B's statement names another room.
 * @param {Record<number, {r:number, w:number}>} alibis @param {{i:number, c:any}[]} log
 * @returns {{a:number, b:number, why:'partner'|'alone'|'seen'}[]}
 */
export function contradictions(alibis, log = []) {
  const out = [], known = new Set();
  const add = (a, b, why) => {
    const key = Math.min(a, b) + ':' + Math.max(a, b);
    if (a !== b && !known.has(key)) known.add(key), out.push({ a, b, why });
  };
  const rows = Object.entries(alibis).map(([i, c]) => [Number(i), c]);
  for (const [a, c] of rows) {
    const b = alibis[c.w];
    if (c.w >= 0 && b && (b.r !== c.r || b.w === -1)) add(a, c.w, 'partner');
    if (c.w === -1) for (const [other, d] of rows) if (other > a && d.r === c.r && d.w === -1) add(a, other, 'alone');
  }
  for (const { i, c } of log) if (c.k === 'saw' && alibis[c.t] && alibis[c.t].r !== c.r) add(i, c.t, 'seen');
  return out;
}

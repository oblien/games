// Seeded dice that can be set back. Every building job gets its own numbers, so the order of the jobs never changes the geometry.

/** Same generator as seeded() of kit/original.js. next.seed(n) starts it again. */
export function dice(seed) {
  let state = seed | 0;
  const next = () => {
    state = (state + 1831565813) | 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
  next.seed = (n) => { state = n | 0; };
  return next;
}
/** One whole number out of several, for seeds */
export function hash(...parts) {
  let h = 0x9e3779b9 | 0;
  for (const p of parts) { h = Math.imul(h ^ (p | 0), 0x85ebca6b); h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0x3c6ef372) | 0; }
  h ^= h >>> 16; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 13)) | 0;
}

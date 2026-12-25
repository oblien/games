// Small questions about the frame that several screens ask. Pure, tested in test/profile.test.mjs.
import { LAWN, PICKS, TITLES } from '../content.js';
import { PICK_AT } from '../tune.js';
import { TEAMS } from '../sim/rules/feud.js';

/** Long names are cut with a dot, whole characters only. */
export function short(name, max = 12) {
  const c = [...String(name ?? '').trim()];
  return c.length > max ? c.slice(0, max - 1).join('').trimEnd() + '.' : c.join('');
}
/** First name of a bot: "Greedy Gus" -> "Gus". People keep their name. */
export const nick = (info, max = 10) => short(info?.bot ? info.name.split(' ').at(-1) : info?.name, max);

/** The colour a slot paints with: its own, or the one of its team in Neighbour Feud. */
export const paintOf = (mode, info) => LAWN[mode === 'feud' ? TEAMS[info?.team === 1 ? 1 : 0].lawn : info?.color ?? 0] ?? LAWN[0];
export const teamOf = (i) => ({ ...TEAMS[i], ...LAWN[TEAMS[i].lawn], name: TEAMS[i].name });

/** Dark or white text on a lawn colour. */
export function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140 ? '#2a1840' : '#ffffff';
}
export const clock = (seconds) => {
  const n = Math.max(0, Math.ceil(seconds - 1e-6));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
export const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

/** Way to the next upgrade card: { part 0..1, left coins } or null when all are taken. */
export function nextPick(coins) {
  const i = PICK_AT.findIndex((at) => coins < at);
  if (i < 0) return null;
  const from = i ? PICK_AT[i - 1] : 0;
  return { part: (coins - from) / (PICK_AT[i] - from), left: PICK_AT[i] - coins };
}
/** What an upgrade gives at this level: "19 bales" instead of "more bales". */
export const pickLevel = (info, pick) => info?.level?.[pick] ?? 0;
export const pickMax = (pick) => PICKS[pick]?.max ?? 1;

/** The stall a mower should drive to: the closest one it may use. */
export function stallFor(f, m) {
  let best = null, near = Infinity;
  for (const s of f.arena.stalls) {
    if (s.team >= 0 && s.team !== m.info.team) continue;
    const d = Math.hypot(s.x - m.x, s.z - m.z);
    if (d < near) (near = d), (best = s);
  }
  return best;
}
/**
 * Widths of the share bar in percent. Everybody keeps enough room for an emblem, the rest follows the lawn.
 * @param {{slot:number, share:number}[]} list best first  @returns {{slot:number, left:number, width:number}[]} plus the wild rest at the end (slot -1)
 */
export function barLayout(list, wild, min = 5.6) {
  const base = Math.min(min, 60 / Math.max(1, list.length)), free = 100 - base * list.length;
  const total = list.reduce((sum, q) => sum + q.share, 0) + wild || 1;
  let left = 0;
  const out = list.map((q) => {
    const width = base + (q.share / total) * free, row = { slot: q.slot, left, width };
    left += width;
    return row;
  });
  out.push({ slot: -1, left, width: Math.max(0, 100 - left) });
  return out;
}
/** Same order and same rounding everywhere, so the numbers on the screen never contradict each other. */
export const percent = (v) => Math.round(v * 100);
export const titleOf = (look) => TITLES[look?.[6] ?? 0]?.name ?? '';

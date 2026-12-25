// What can this player do right here? One answer for the big button (HUD), the host's validation and the wind-ups. Pure. Owner: core.
import { REACH, WORK, TIDE } from '../data/config.js';
import { KITS } from '../data/kits.js';
import { STATUS } from '../net/protocol.js';
import { POSES } from '../data/looks.js';

const SWELL = POSES.indexOf('swell');
const near = (x, y, p, r) => (p.x - x) ** 2 + (p.y - y) ** 2 <= r * r;

/**
 * @typedef {{act:'board'|'burp'|'fix'|'job'|'duo'|'door'|'hatch'|'button'|'watch'|'vitals'|'ride', id:number, x:number, y:number, hold:boolean, kind?:string, part?:number}} Choice
 *   act board: id = exit. burp: id = actor. fix: id = site. job: id = job id. duo: id = spot id, part = end. door: id = door index. hatch: id = room index. ride: id = tube.
 *   hold: true = keep the button down (Input.hold), false = send the action once.
 */
/**
 * Everything possible here, best first. The same list decides the label of the big button.
 * @param {{deck:any, x:number, y:number, shared:import('../net/protocol.js').Shared, mine:import('../net/protocol.js').Mine, view:import('../net/protocol.js').View, now:number}} w
 * @returns {Choice[]}
 */
export function choices({ deck, x, y, shared, mine, view, now }) {
  const out = [], s = view.me.status, phase = shared.round.phase;
  if (!mine || mine.i < 0 || mine.dead || s & STATUS.aboard) return out;
  if (s & STATUS.tunnel) return out; // the HUD shows the linked hatches instead
  if (phase === 'run') {
    if (mine.side !== 'lurker') shared.run?.exits.forEach((e, id) => e.open && near(x, y, e, REACH.board) && out.push({ act: 'board', id, x: e.x, y: e.y, hold: true }));
    if (mine.side === 'lurker') hatch();
    return out;
  }
  if (phase !== 'tide') return out;
  for (const a of view.actors) if (a.pose === SWELL && near(x, y, a, REACH.burp)) out.push({ act: 'burp', id: a.i, x: a.x, y: a.y, hold: true });
  const alarm = shared.alarm;
  if (alarm) alarm.sites.forEach((p, id) => near(x, y, p, alarm.kind === 'kraken' ? REACH.kraken : REACH.use) && out.push({ act: 'fix', id, x: p.x, y: p.y, hold: alarm.kind !== 'kraken' && alarm.kind !== 'codered', kind: alarm.kind }));
  for (const [index, until] of shared.lab.shut) {
    const d = deck.doors[index];
    if (until > now && near(x, y, { x: Math.max(d.x1, Math.min(d.x2, x)), y: Math.max(d.y1, Math.min(d.y2, y)) }, REACH.door)) out.push({ act: 'door', id: index, x: d.cx, y: d.cy, hold: true });
  }
  for (const j of mine.jobs) {
    const p = deck.stations[j.station];
    if (!j.done && near(x, y, p, REACH.use)) out.push({ act: 'job', id: j.id, x: p.x, y: p.y, hold: false, kind: j.kind });
  }
  for (const spot of shared.work.spots) {
    const d = deck.duos[spot.at];
    if (spot.busy) continue;
    for (const part of [0, 1]) if (near(x, y, part ? d.b : d.a, REACH.use)) out.push({ act: 'duo', id: spot.id, x: (part ? d.b : d.a).x, y: (part ? d.b : d.a).y, hold: false, kind: d.kind, part });
  }
  const b = deck.button;
  if (mine.buttons > 0 && near(x, y, b, REACH.button) && now - shared.round.from > TIDE.noButton * 1000 && !(alarm && (alarm.kind === 'kraken' || alarm.kind === 'pressure' || alarm.kind === 'codered'))) out.push({ act: 'button', id: 0, x: b.x, y: b.y, hold: false });
  hatch();
  const w = deck.map.watch.console, v = deck.map.vitals;
  if (near(x, y, { x: w[0], y: w[1] }, REACH.use)) out.push({ act: 'watch', id: 0, x: w[0], y: w[1], hold: false, kind: deck.map.watch.kind });
  if (near(x, y, { x: v[0], y: v[1] }, REACH.use)) out.push({ act: 'vitals', id: 0, x: v[0], y: v[1], hold: false });
  deck.map.tubes.forEach((t, id) => near(x, y, { x: t.a[0], y: t.a[1] }, REACH.use) && !shared.lab.wet.includes(deck.map.rooms[t.from].wing) && !shared.lab.wet.includes(deck.map.rooms[t.to].wing) && out.push({ act: 'ride', id, x: t.a[0], y: t.a[1], hold: false }));
  return out;

  function hatch() {
    if (mine.side !== 'lurker' && !mine.kits.includes('plumber')) return;
    for (const h of deck.hatches) if (near(x, y, h, REACH.hatch) && !shared.lab.weld.includes(h.index)) out.push({ act: 'hatch', id: h.index, x: h.x, y: h.y, hold: false });
  }
}
/** Nearest body the player could report now, or null. */
export function bodyNear(view, x, y) {
  let best = null, far = REACH.report ** 2;
  for (const b of view.bodies) {
    const d = (b.x - x) ** 2 + (b.y - y) ** 2;
    if (d <= far) (far = d), (best = b);
  }
  return best;
}
/** Hatches of the same tunnel that are dry and not welded. @returns {number[]} room indexes */
export const linkedHatches = (deck, plan, from, weld) => deck.hatches.filter((h) => h.net === deck.hatches[from].net && h.index !== from && plan.roomDry(h.room) && !weld.includes(h.index)).map((h) => h.index);
/** Range of the red button for these kits. */
export const killRange = (kits, card) => (kits.includes('puffer') ? KITS.puffer.range : (card?.n.kill ?? REACH.kill));
export { WORK };

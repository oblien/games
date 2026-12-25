// Is this a good place for a piece of furniture? The HUD shows it as paws, bots choose their hiding places with it, the host uses the
// legality check for locks. Also: which thing the crosshair means.
import { DEG, TURN, lineDistance, wrap } from './math.js';
import { HIDER, KINDS } from './tables.js';
import { MOVER } from './space.js';

const quarter = Math.PI / 2;
/** Smallest turn from yaw to `ref` when every quarter turn looks the same: against walls and other boxes */
const square = (yaw, ref) => {
  const d = (((ref - yaw) % quarter) + quarter) % quarter;
  return d > quarter / 2 ? d - quarter : d;
};
const DIRS = Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TURN), Math.cos((i / 8) * TURN)]);

/** Things that stand around a pose: rays into eight directions, so a wardrobe behind you counts and one in the next room does not */
function neighbours(space, kind, x, y, z, skip, reach) {
  const k = KINDS[kind], r = Math.hypot(k.w, k.d) / 2, found = [];
  for (const [dx, dz] of DIRS) {
    const h = space.ray(x, y + Math.min(0.12, k.h / 2), z, dx, 0, dz, r + reach, { floors: false, rails: true, skip });
    if (h.kind !== 'none') found.push(h.item);
  }
  return found;
}
/**
 * One paw each for company, being out of the way and standing straight.
 * @returns {{paws:0|1|2|3, tip:''|'company'|'tucked'|'straight'}} tip = the first thing that is wrong, key of TEXT.fitTips
 */
export function rateFit(space, kind, x, y, z, yaw, { skip } = {}) {
  const k = KINDS[kind], layout = space.layout, under = space.support(x, z, y, 0.05, { reach: 0.06, skip });
  const raised = !!under && (under.id >= 0 || under.tag === 'fixture');
  let company = raised && (k.belongs.includes('table') || k.belongs.includes('shelf'));
  if (!company)
    space.around(x, z, 4, (i) => {
      if (i.id !== skip && i.ref.index === kind && Math.abs(i.y - y) < 1.6 && Math.hypot(i.x - x, i.z - z) < 4) company = true;
    });
  const around = neighbours(space, kind, x, y, z, skip, 0.4);
  let tucked = raised || around.length > 0;
  if (!tucked) {
    const r = Math.hypot(k.w, k.d) / 2 + 0.4;
    tucked = DIRS.some(([dx, dz]) => !space.floor(x + dx * r, z + dz * r, y + 0.3) || Math.abs(space.floor(x + dx * r, z + dz * r, y + 0.3).y - y) > 0.3);
  }
  if (tucked && !raised) for (const line of layout.lanes) if (lineDistance(x, z, line) < 0.8) tucked = false;
  const boxes = around.filter((i) => !i.round);
  if (raised && under.item && !under.item.round) boxes.push(under.item);
  const straight = k.round || !boxes.length || boxes.some((i) => Math.abs(square(yaw, i.yaw)) <= 10 * DEG);
  const paws = /** @type {0|1|2|3} */ (Number(company) + Number(tucked) + Number(straight));
  return { paws, tip: !company ? 'company' : !tucked ? 'tucked' : !straight ? 'straight' : '' };
}
/** Locking turns a nearly straight prop straight. */
export function snapYaw(space, kind, x, y, z, yaw, skip) {
  if (KINDS[kind].round) return yaw;
  const limit = HIDER.lock.snap * DEG, turns = [];
  space.around(x, z, 2.2, (i) => {
    if (i.id !== skip && i.ref.index === kind && Math.abs(i.y - y) < 1) turns.push(wrap(i.yaw - yaw));
  });
  for (const i of neighbours(space, kind, x, y, z, skip, 0.4)) if (!i.round) turns.push(square(yaw, i.yaw));
  const best = turns.sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  return best !== undefined && Math.abs(best) <= limit ? wrap(yaw + best) : yaw;
}

/** Reasons of space.fits in the words of TEXT.no */
const WHY = { door: 'door', air: 'air', slope: 'air', solid: 'wall', prop: 'prop', edge: 'edge' };
/** '' when the prop may lock exactly here, otherwise why not */
export function lockable(space, kind, x, y, z, yaw, skip) {
  const fit = space.fits(kind, x, y, z, yaw, { skip });
  if (!fit.ok) return WHY[fit.why];
  const under = space.support(x, z, y, 0.05, { reach: 0.05, skip });
  if (under && under.id >= 0 && !KINDS[space.props.get(under.id).ref.index].flat) return 'air';
  return '';
}
/** The wanted pose, or the nearest legal one within `reach`. null = no room */
export function lockPose(space, kind, x, y, z, yaw, skip, reach = HIDER.lock.trust) {
  const s = space.support(x, z, y + 0.03, 0.05, { skip });
  if (s && Math.abs(s.y - y) < 0.12 && !lockable(space, kind, x, s.y, z, yaw, skip)) return { x, y: s.y, z, yaw };
  const spot = space.settle(kind, x, y, z, yaw, { skip, reach });
  return spot && !lockable(space, kind, spot.x, spot.y, spot.z, spot.yaw, skip) ? spot : null;
}

/**
 * What the crosshair means: the thing it touches, or the loose prop closest to it. Forgiving, because thumbs are not mice.
 * @param {any} space @param {{x:number,y:number,z:number,dx:number,dy:number,dz:number}} aim
 * @param {{x:number,y:number,z:number}} me @param {number} reach
 * @param {{skip?:number, cone?:number, ok?:(item:any) => boolean}} [options]
 * @returns {{item:any, near:boolean}|null}
 */
export function pickTarget(space, aim, me, reach, { skip, cone = 0.3, ok = () => true } = {}) {
  const near = (i) => Math.hypot(i.x - me.x, i.z - me.z) <= reach + Math.max(i.w, i.d) / 2;
  const hit = space.ray(aim.x, aim.y, aim.z, aim.dx, aim.dy, aim.dz, reach + 2.5, { radius: 0.05, skip });
  if (hit.kind === 'prop' && ok(hit.item) && near(hit.item)) return { item: hit.item, near: true };
  const close = [];
  space.around(me.x, me.z, reach, (i) => {
    if (i.id === skip || !ok(i)) return;
    const dx = i.x - aim.x, dy = i.y + i.h / 2 - aim.y, dz = i.z - aim.z, d = Math.hypot(dx, dy, dz) || 1, along = (dx * aim.dx + dy * aim.dy + dz * aim.dz) / d;
    const off = Math.max(0, Math.acos(Math.max(-1, Math.min(1, along))) - Math.atan2(Math.max(i.w, i.h) / 2, d));
    if (off < cone) close.push([off + d * 0.02, i]);
  });
  close.sort((a, b) => a[0] - b[0]);
  for (const [, i] of close.slice(0, 4)) if (near(i) && space.sees(aim.x, aim.y, aim.z, i.x, i.y + i.h / 2, i.z)) return { item: i, near: true };
  return hit.kind === 'prop' && ok(hit.item) ? { item: hit.item, near: false } : null;
}
export const isMover = (id) => id >= MOVER;

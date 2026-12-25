// The hands of an archer: turns held buttons into actions. Used by people on their own page and by bots on the host,
// so both play by exactly the same clock. The body is moved here too.
import { ACT, CFG, FLAG } from '../config.js';
import { moveBody } from './move.js';

/** @returns {import('../types.js').Pilot} */
export const newPilot = () => ({ drawAt: 0, drawing: false, shotAt: -1e9, armed: '', nonce: 0, tipAt: -1e9, holdTo: -1e9 });

/** 0 to 1, how far the bow is drawn after ms. */
export const drawPart = (ms, hero) => Math.max(0, Math.min(1, ms / (hero.draw * 1000)));

/**
 * Nobody holds a full draw forever: after SWAY_AFTER seconds the aim wanders, up to one degree. Added to the view itself, so the crosshair stays honest.
 * @returns {{yaw:number, pitch:number}} radians, the same object every time
 */
export function swayOf(p, now, bow) {
  const over = p.drawing ? (now - p.drawAt) / 1000 - bow.draw - CFG.SWAY_AFTER : 0, k = Math.max(0, Math.min(1, over / 1.5)) * CFG.SWAY * (Math.PI / 180), t = over * 2.1;
  sway.yaw = k * (0.6 * Math.sin(t) + 0.2 * Math.sin(t * 2.7));
  sway.pitch = k * (0.45 * Math.sin(t * 1.43 + 0.4) + 0.15 * Math.sin(t * 3.3));
  return sway;
}
const sway = { yaw: 0, pitch: 0 };

/**
 * @param {import('../types.js').Pilot} p
 * @param {import('../types.js').Body} b
 * @param {import('../types.js').Intent} it
 * @param {number} dt
 * @param {import('../types.js').PilotEnv} env
 * @returns {{actions:[string, any][], moves:string[]}} actions go to the host (net.press on a page, act() for a bot). moves are for local effects
 */
export function stepPilot(p, b, it, dt, env) {
  const actions = [], bits = env.status ?? 0, now = env.now;
  const busy = bits & (FLAG.DIZZY | FLAG.TIPPING) || now < p.holdTo || b.act === ACT.SLIP || b.act === ACT.BALL || b.act === ACT.FALL;
  const moves = moveBody(b, { ...it, drawing: p.drawing }, dt, env);
  if (moves.includes('roll')) {
    p.drawing = false;
    actions.push(['roll', { t: Math.round(now), x: round(b.ex), z: round(b.ez) }]);
  }
  if (moves.includes('pad')) actions.push(['pad', { t: Math.round(now) }]);
  if (moves.includes('slip')) actions.push(['slip', { id: b.peel }]);
  if (busy || moves.includes('slip')) p.drawing = false;
  if (!busy && it.special && env.special && p.armed !== 'special') actions.push(['arm', { k: (p.armed = 'special') }]);
  else if (!busy && it.special && p.armed === 'special') actions.push(['arm', { k: (p.armed = '') }]);
  if (!busy && it.ult && env.ult) actions.push(['arm', { k: (p.armed = p.armed === 'ult' ? '' : 'ult') }]);
  if (!busy && it.tip && now - p.tipAt > 1500 && b.act === ACT.RUN) {
    p.tipAt = now;
    p.drawing = false;
    actions.push(['tip']);
  }
  const ready = !busy && b.act !== ACT.ROLL && now - p.shotAt >= CFG.SHOT_GAP * 1000;
  if (it.cancel) p.drawing = false;
  else if (ready && it.draw && !p.drawing) {
    p.drawing = true;
    p.drawAt = now;
  } else if (ready && ((p.drawing && !it.draw) || (it.tap && !p.drawing))) {
    const held = p.drawing ? now - p.drawAt : 0, aim = it.aim ?? it;
    p.drawing = false;
    p.shotAt = now;
    p.nonce = (p.nonce + 1) % 1000;
    actions.push(['shot', { n: p.nonce, t: Math.round(now), v: Math.round(env.view ?? now), x: round(b.x), y: round(b.y), z: round(b.z), a: round4(aim.yaw), p: round4(aim.pitch), d: Math.round(held), k: p.armed }]);
    if (p.armed === 'ult') p.holdTo = now + (env.hold ?? 0);
    p.armed = '';
  }
  return { actions, moves };
}
const round = (v) => Math.round(v * 100) / 100;
const round4 = (v) => Math.round(v * 10000) / 10000;

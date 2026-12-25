// View + camera + bodies -> Scene (contract/scene.js) for engine.frame(). Owned by the world package.
import { RING } from '../contract/scene.js';
import { SIDES } from '../data.js';

export function createSceneBuilder() {
  let net = null, cheer = -1, wobble = 0, wobbleSide = 1;
  /** @param {import('../contract/view.js').Frame} F @returns {import('../contract/scene.js').Scene} */
  return function build({ V, dt, cam, cameras, actors }) {
    const { space } = V;
    for (const e of V.events) {
      if (e.name === 'goal') { const p = space.toPitch(e); net = { side: Math.sign(p.x) || 1, y: Math.min(1.8, Math.max(0.2, e.y ?? 0.8)), z: p.z, age: 0, depth: 0.9 }; cheer = 0; }
      if (e.name === 'post') { wobble = 0.14; wobbleSide = space.side ? -e.side : e.side; }
      if (e.name === 'leap' && e.kind === 'bicycle') cheer = Math.max(cheer, 0.8);
    }
    if (net && (net.age += dt) > 1.6) net = null;
    if (net) net.depth = 0.9 * Math.max(0, 1 - net.age / 1.5);
    if (cheer >= 0 && (cheer += dt) > 1.6) cheer = -1;
    wobble *= Math.exp(-dt * 6);
    const rings = [], b = V.ball, r = V.ring;
    if (r?.mine && r.grow > 0.02) rings.push({ x: r.x, z: r.z, r: 0.62 + r.grow, kind: r.gold ? RING.yellow : RING.chalk, plain: true, alpha: 0.9 });
    for (const k of V.kids) {
      if (rings.length >= 8) break;
      const own = { x: k.x, z: k.z, r: k.me ? 0.5 : 0.42, kind: k.me ? RING.yellow : SIDES[k.side].ring, plain: !k.me, alpha: k.me ? 1 : 0.8, dx: Math.cos(k.yaw), dz: Math.sin(k.yaw), rush: k.st === 'burst' || k.st === 'slide' ? 1 : 0 };
      if (k.me) rings.unshift(own); else rings.push(own);
    }
    return {
      cam, dusk: V.dusk, cast: actors.cast, near: cameras.near, me: V.me && V.screen === 'play' ? actors.body(V.me.slot) : -1,
      ball: b && b.st !== 'away' ? b : null, target: r ? { x: r.x, z: r.z, sx: r.sx, sz: r.sz, hot: r.gold ? 1 : r.mine ? 0.35 : 0 } : null,
      rings, boots: actors.boots, net, cheer, goals: { left: V.goals.open[0] ? 1 : 0, right: V.goals.open[1] ? 1 : 0, wobble: Math.sin(V.now / 22) * wobble, wobbleSide }, places: actors.places,
    };
  };
}

// The actors: every kid and keeper of the View becomes one posed body. Owned by the cast package.
// Baseline: the recorded original clips by state. Own key poses (headers, volleys, dives, parties, the bike) are the work of the package.
import { ALT, KEEPER, KIDS, SHIRTS, SIDES, STRIKE } from '../data.js';
import { BONE, createCast } from './buffers.js';
import { blendPose, compose, copyPose, createPose, pointOn, SPOT, turn } from './rig.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (v) => v * v * (3 - 2 * v);
const EMPTY = [1, 1, 1, 1];
/** @param {ReturnType<import('./clips.js').createClips>} clips */
export function createActors(clips) {
  const cast = createCast(), people = new Map(), bodies = new Map(), boots = [], places = [], a = createPose(), b = createPose(), tmp = {};
  const actor = (slot) => people.get(slot) ?? (people.set(slot, { pose: createPose(), from: createPose(), st: '', before: 'move', mix: 1, step: Math.random() * 60 }), people.get(slot));

  /** Running from the speed. */
  function run(p, speed, dt, out) {
    const clip = speed < 4.4 ? ['idle', 'jog', speed / 2.9] : ['jog', 'run', (speed - 4.4) / 1.4];
    p.step += dt * 60 * (speed < 0.4 ? 1 : speed < 4.4 ? Math.max(0.5, speed / 2.9) : speed / 6.2);
    clips.sample(clip[0], p.step, a); clips.sample(clip[1], p.step, b);
    return blendPose(a, b, ease(clamp(clip[2], 0, 1)), out);
  }
  /** Pose of a kid in its state. t: seconds in it */
  function pose(p, k, dt, out) {
    const { st, t } = k, w = STRIKE[st]?.wind ?? 0.08;
    if (st === 'bicycle' || st === 'bikebike') return clips.sample('bicycle', 12 + (t - w) * 60, out);
    if ((st === 'land' || st === 'whiff') && (p.before === 'bicycle' || p.before === 'bikebike')) return clips.sample('bicycle', 12 + t * 60, out);
    if (st === 'drive' || st === 'volley' || st === 'pass' || st === 'lob' || st === 'flick' || st === 'rainbow' || st === 'juggle') return clips.sample('drive', 23 + (t - w) * 60, out);
    if (st === 'header' || st === 'jump') { run(p, 0, dt, out); out.y += Math.sin(clamp(t / 0.5, 0, 1) * Math.PI) * 0.55; turn(out, BONE.head, -0.5 * ease(clamp(t / 0.2, 0, 1))); return out; }
    if (st === 'slide') return clips.sample('slide', t * 60, out);
    if (st === 'tumble' || st === 'bonk' || st === 'trip' || st === 'spin' || st === 'crash') return clips.sample('stumble', t * 60, out);
    if (st === 'joy' || st === 'cheer') return clips.sample('cheer', t * 60, out);
    if (st === 'grief') { run(p, k.speed, dt, out); return turn(out, BONE.head, -0.7); }
    return run(p, st === 'burst' ? 8 : k.speed, dt, out);
  }
  function keep(p, k, dt, out) {
    if (k.st === 'dive' || k.st === 'down') { clips.sample('cheer', 10, out); const q = ease(clamp(k.t / 0.3, 0, 1)); out.y = out.y * (1 - q * 0.75) + Math.sin(q * Math.PI) * 0.35; return turn(out, BONE.hips, 0, 0, -k.dir * q * 1.45); }
    if (k.st === 'joy' || k.st === 'hero') return clips.sample('cheer', k.t * 60, out);
    return run(p, k.st === 'shuffle' ? 2 : 0, dt, out);
  }
  function dress(body, look, shirt, shorts, skin, hair, stripe, bag) {
    cast.info.set([look, stripe, bag ? 1 : 0, 0], body * 4);
    cast.shirt.set(shirt ? [...shirt, 0] : EMPTY, body * 4); cast.shorts.set(shorts ? [...shorts, 0] : EMPTY, body * 4);
    cast.skin.set(skin ? [...skin, 0] : EMPTY, body * 4); cast.hair.set(hair ? [...hair, 0] : EMPTY, body * 4);
  }
  function put(k, scale, keeper, dt, head) {
    const body = bodies.size, p = actor(k.slot);
    bodies.set(k.slot, body);
    if (p.st !== k.st) { copyPose(p.pose, p.from); p.before = p.st; p.st = k.st; p.mix = 0; }
    p.mix = Math.min(1, p.mix + dt / 0.12);
    (keeper ? keep : pose)(p, k, dt, p.pose);
    if (p.mix < 1) blendPose(p.from, p.pose, ease(p.mix), p.pose);
    compose(cast, body, p.pose, { x: k.x, y: 0, z: k.z, yaw: k.yaw, scale, head });
    places.push({ x: k.x, y: 0, z: k.z });
    for (const s of [SPOT.bootL, SPOT.bootR]) if (boots.length < 16) { const o = pointOn(cast, body, ...s); boots.push({ x: o.x, z: o.z, y: Math.max(0.03, o.y), yaw: k.yaw }); }
    return body;
  }
  return {
    cast, /** Scene.boots */ boots, /** Scene.places */ places,
    /** body of a slot in the cast buffers, -1 when it is not on the pitch */
    body: (slot) => bodies.get(slot) ?? -1,
    /** World point of a body: 'crown' for tags and bubbles, 'toeR', 'handL', 'face' ... (SPOT in rig.js) */
    spot(slot, name, out = tmp) { const n = bodies.get(slot); return n === undefined ? null : pointOn(cast, n, ...SPOT[name], out); },
    /** @param {import('../contract/view.js').View} V */
    update(V, dt) {
      bodies.clear(); boots.length = places.length = 0;
      cast.bags = false;
      for (const k of V.kids) {
        const d = KIDS[k.kid], body = put(k, d.scale, false, dt, V.rules.mods.head), team = V.mode !== 'keepup', side = SIDES[k.side];
        dress(body, d.look, team ? side.shirt : SHIRTS[k.slot], side.shorts, k.alt ? ALT.skin : d.skin, k.alt ? ALT.hair : d.hair, team ? side.stripe : 0, d.bag);
        cast.bags ||= !!d.bag;
      }
      for (const k of V.keepers) { const d = KEEPER[k.who]; dress(put(k, d.scale, true, dt, V.rules.mods.head), d.look, d.shirt, null, null, d.hair, 0, false); }
      cast.count = bodies.size;
      cast.bikes = !!V.bike;
      if (V.bike) cast.bike.set([V.bike.x, 0, V.bike.z, V.bike.yaw, Math.cos(V.bike.lean), Math.sin(V.bike.lean), Math.cos(V.bike.roll), Math.sin(V.bike.roll), Math.cos(V.bike.pop), Math.sin(V.bike.pop), 0, 0]);
    },
  };
}

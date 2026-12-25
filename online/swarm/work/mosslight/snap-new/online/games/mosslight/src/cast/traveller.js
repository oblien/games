// One person on the screen: picks the body for the form they have right now, poses it, tints it, and says where its head and hands are.
import * as T from 'three';
import { clay } from './geo.js';
import { faceSheet, cellOf, FACE } from './faces.js';
import { makeSkeleton, B, BONES, LOCAL } from './rig.js';
import { sculptTraveller, bodyKey, hatOf } from './wardrobe.js';
import { newPose, newMemory, strike, squash, clamp, damp, wrap } from './pose.js';
import { createDuck } from './duck.js';
import { rgb } from './pools.js';
import { readLook, SCALES, LOCALS } from '../core/content.js';
import { CARRY, NOBODY } from '../core/protocol.js';

const { sin, cos, max, min, abs, hypot, PI } = Math;
const N = BONES.length, bodies = new Map(), up = new T.Vector3(0, 1, 0);

/** Geometry of a whole look. Built once, shared by everybody who wears it. */
export function bodyOf(look, gun = 0) {
  const key = bodyKey(look, gun);
  let g = bodies.get(key);
  if (!g) bodies.set(key, (g = sculptTraveller(look, gun).build({ skin: true })));
  return g;
}
export const bodiesBuilt = () => bodies.size;

/** A skinned mesh with its own colour and face. Also used by portraits. */
export function makePuppet(look = '0000000', gun = 0) {
  const skeleton = makeSkeleton(), material = clay({ faces: faceSheet(), skinned: true }), mesh = new T.SkinnedMesh(bodyOf(look, gun), material);
  for (const b of skeleton.bones) b.rotation.order = 'YXZ';
  mesh.add(skeleton.bones[0]);
  mesh.bind(skeleton, new T.Matrix4());
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.1, 0), 3.4);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.rotation.order = 'YXZ';
  mesh.name = 'traveller';
  const u = material.userData.u, puppet = {
    mesh, skeleton, bones: skeleton.bones, u, material,
    face: (name) => cellOf(FACE[name] ?? 0, u.uCell.value),
    tint(color) {
      const c = rgb(color);
      u.uTint.value.set(c[0], c[1], c[2], 0);
    },
    /** Write a pose of pose.js into the bones. */
    apply(pose, { head = 1, lamp = 1 } = {}) {
      const { rot, off } = pose.now, { scl } = pose, { bones } = skeleton;
      for (let i = 0; i < N; i++) {
        const b = bones[i], k = i * 3, l = LOCAL[i];
        b.position.set(l[0] + off[k], l[1] + off[k + 1], l[2] + off[k + 2]);
        b.rotation.set(rot[k], rot[k + 1], rot[k + 2]);
        b.scale.set(scl[k], scl[k + 1], scl[k + 2]);
      }
      if (head !== 1) bones[B.head].scale.setScalar(head);
      bones[B.lamp].scale.setScalar(lamp);
    },
    dispose() {
      mesh.removeFromParent();
      material.dispose();
      skeleton.dispose();
    },
  };
  puppet.face('happy');
  return puppet;
}

/**
 * @param {{scene:any, pen:any, ground:any, glow:any, film:any, herd:any, particles:any, island:any}} ctx
 * @param {number} slot
 */
export function createTraveller(ctx, slot) {
  const { scene, pen, ground, glow, film, herd, particles, island } = ctx;
  const puppet = makePuppet(), { mesh, bones, u } = puppet, pose = newPose(), m = newMemory(slot * 1.37 + 0.4), root = new T.Group();
  scene.add(mesh);
  mesh.visible = false;
  let duck = null, key = '', look = readLook('0000000'), lookText = null, lamp = 0.6, wet = 0, flash = 0, step = 0, form = '', shown = 0, dripped = 0, pushed = -1, drops = 0, carried = 0, wave = 0;
  const at = new T.Vector3(), dir = new T.Vector3(), topAt = new T.Vector3(), lampAt = new T.Vector3(), handAt = new T.Vector3(), sit = new T.Matrix4();
  const puff = (name, x, y, z, o) => (at.set(x, y, z), particles.emit(name, at, o));

  const me = {
    slot, mesh, pose, memory: m, root,
    /** Points in the world after update(). top: where hats end. */
    top: topAt, lamp: lampAt, hand: handAt, height: 2,
    get duck() { return duck; },
    get look() { return look; },
    get form() { return form; },
    visible: false,
    /** Things only the events know: fx rows and shots end here. */
    kick(gun) {
      m.kick = 1;
      if (gun === 1) m.swing = 0;
    },
    hit() {
      m.hit = 0;
      flash = 0.75;
      m.flinch = 1;
      squash(m, -0.22);
    },
    cheer: () => (m.happy = 0),
    threw: () => (m.thrown = 0),
    quack: () => duck?.quack(),
    stun: (s) => (m.dizzy = max(m.dizzy, s)),
    squash: (p) => squash(m, p),
    podium: (place) => (m.podium = place),

    /** @param {import('../core/types.js').Actor} a @param {any} f Frame @param {{carrier?:any, basket?:any, panic?:boolean, reach?:boolean, count:number}} o */
    update(a, f, o) {
      const { dt, clock: t } = f, st = a.st, next = st.form, mode = a.mode, size0 = SCALES[st.scale] ?? 1, bigHead = st.scale === 3 ? 2.1 : 1;
      if (a.look !== lookText) look = readLook((lookText = a.look));
      const own = bodyKey(look, st.gun);
      if (own !== key) {
        key = own;
        mesh.geometry = bodyOf(look, st.gun);
      }
      const hat = hatOf(look.hat), size = (me.size = (me.size ?? size0) + (size0 - (me.size ?? size0)) * damp(9, dt)) * (hat.size ?? 1);
      if (next !== form) changed(next, a, f);
      const isDuck = form === 'duck' || form === 'heckler', isBeast = form === 'sheep' || form === 'dog';
      me.visible = a.seen;
      if (!a.seen) {
        mesh.visible = false;
        duck?.hide();
        return;
      }
      watch(a, f);
      m.panicWant = !!o.panic;
      m.reachWant = !!o.reach;
      const face = strike(pose, a, m, look, t, dt);
      let x = a.x, y = a.y, z = a.z, yaw = a.yaw;
      if (o.carrier) {
        // On the hands of somebody else, on every screen at the same place.
        x = o.carrier.top.x;
        y = o.carrier.top.y + 0.02;
        z = o.carrier.top.z;
      }
      if (form === 'watch' && o.basket) ({ x, y, z, yaw } = o.basket(slot, a));

      if (isBeast) {
        mesh.visible = false;
        duck?.hide();
        if (form === 'sheep') herd.sheep('p' + slot, x, y, z, yaw, max(0, y - a.ground), t, dt, slot * 31 + 7, st.lock & 8 && st.safe);
        else {
          herd.beast('dog', 'd' + slot, x, y, z, yaw, t, dt, { color: a.color, hop: 0 });
          topAt.set(x, y + 1.0, z);
        }
        me.height = 1;
        topAt.set(x, y + 1.05, z);
        return;
      }
      if (isDuck) {
        mesh.visible = false;
        duck ??= createDuck(scene, look.duck);
        const fly = !a.grounded && hypot(a.vx, a.vz) > 6 && a.vy < 7.5 && m.air > 0.05 && !o.carrier;
        duck.update({ x, y, z, yaw, id: look.duck, speed: a.speed, vy: a.vy, grounded: a.grounded, swim: mode === 'swim' || (form === 'heckler' && y < 0.05), held: !!o.carrier, fly, scale: size * 1.12, color: a.color, panic: 0 }, t, dt);
        topAt.set(x, y + duck.top, z);
        me.height = duck.top;
        if (!o.carrier) ground.put(x, max(a.ground, -0.02) + 0.045, z, 0.52 * size, '#1d2a33', 0.5 / (1 + max(0, y - a.ground) * 0.5), 0);
        return;
      }
      duck?.hide();
      mesh.visible = form !== 'watch' || !!o.basket;

      // Where the body is: on its feet, in a car, on a dragon.
      const seat = mode === 'car' || mode === 'rider' || mode === 'dragon' ? island.saddle?.(slot) : null;
      if (seat) {
        sit.copy(seat.matrixWorld);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(sit);
        if (size !== 1) mesh.matrix.scale(at.setScalar(size));
        mesh.matrixWorldNeedsUpdate = true;
      } else {
        mesh.matrixAutoUpdate = true;
        mesh.position.set(x, y + (mode === 'dragon' ? 3.0 : mode === 'car' || mode === 'rider' ? 0.75 : 0), z);
        mesh.rotation.set(0, -yaw, pose.roll + (mode === 'fly' ? (a.bank ?? 0) : 0));
        mesh.scale.setScalar(size * grow(dt));
      }
      if (mode === 'fly' || mode === 'dragon') m.hat[0] = min(m.hat[0], 0.02);
      const rank = a.rank || 0, many = max(1, o.count - 1), want = f.fest?.mode === 'festival' || a.glow > 0 ? (rank ? 1.6 - ((rank - 1) / many) * 1 : 0.6 + min(0.25, a.glow / 400)) : 0.75;
      lamp += (want - lamp) * damp(3, dt);
      puppet.apply(pose, { head: 1 + (bigHead - 1) * 1, lamp: lamp * (1 + wave * 0.35 * sin(t * 26)) });
      wave = max(0, wave - dt * 2);
      puppet.face(face);
      puppet.tint(a.color);
      flash = max(0, flash - dt * 4.2);
      u.uFlash.value.set(0.75, 0.95, 1, flash * 0.75);
      const soaked = mode === 'swim' ? 1 : clamp(st.drops / 3);
      wet += (soaked - wet) * damp(soaked > wet ? 9 : 0.8, dt);
      u.uWet.value = wet;
      mesh.updateMatrixWorld();
      bones[B.hat].localToWorld(topAt.set(0, hat.top - 1.5 - (look.hat === 'sprout' ? 0 : 0), 0));
      bones[B.lamp].localToWorld(lampAt.set(0, -0.2, 0));
      bones[B.handR].localToWorld(handAt.set(0, -0.06, -0.05));
      me.height = topAt.y - y;
      // Two hands over the head hold the duck above the hat.
      if (CARRY[st.carry] === 'duck') topAt.y += 0.02;

      const shine = 0.22 + 0.55 * (island.night ?? 0);
      if (form !== 'watch') glow.put(lampAt.x, lampAt.y, lampAt.z, (0.55 + 0.35 * (island.night ?? 0)) * lamp * size, '#ffc45a', shine);
      if (!seat && form !== 'watch' && mode !== 'swim') {
        const high = max(0, y - a.ground);
        ground.put(x + 0.05, a.ground + 0.045, z + 0.05, (0.66 + high * 0.03) * size, '#1d2a33', 0.62 / (1 + high * 0.55), 0);
      }
      if (st.safe && form === 'traveller' && f.event) film.put(x, y + 0.95 * size, z, 1.12 * size, '#fff0b0', 0.5 + 0.2 * sin(t * 8), 0.5, slot);
      if (form === 'bubble' && !o.bubbled) film.put(x, y + 1.15 * size, z, 1.45 * size, '#cdf3ff', 1, 1, slot);
      feet(a, f, size);
      wetness(a, f, size);
      extras(a, f, size);
    },
    dispose() {
      puppet.dispose();
      duck?.dispose();
    },
  };

  const grow = (dt) => (shown < 1 ? (shown = min(1, shown + dt * 3.4)) && (shown < 0.7 ? shown * 1.6 : 1.12 - (shown - 0.7) * 0.4) : 1);
  function changed(next, a, f) {
    const was = form;
    form = next;
    const y = a.y + 0.5;
    if ((next === 'duck' || next === 'heckler') && was !== 'duck') {
      duck ??= createDuck(scene, look.duck);
      if (was) duck.pop();
    }
    if (next === 'traveller' && was && was !== 'traveller') {
      shown = 0.25;
      squash(m, 0.35);
      if (was === 'duck' || was === 'bubble' || was === 'heckler') puff('fluff', a.x, y, a.z);
    }
    if (next === 'dog' || next === 'sheep' || was === 'dog') if (was) puff('dust', a.x, y - 0.3, a.z);
  }
  /** Changes in the status that nobody announces: drops, shoves, a duck that left the hands. */
  function watch(a) {
    const st = a.st;
    if (st.drops > drops && st.form === 'traveller') me.hit();
    drops = st.drops;
    if (st.push && st.push.n !== pushed) {
      const p = hypot(st.push.x, st.push.z), forward = -(st.push.x * sin(a.yaw) - st.push.z * cos(a.yaw));
      if (pushed >= -1 && (p > 7.5 || st.push.y > 5) && st.form === 'traveller' && !a.car && a.mode !== 'dragon') {
        m.tumble = 0.01 * (forward > 0 ? 1 : -1);
        m.tumbleV = (forward > 0 ? 1 : -1) * (p > 14 ? 13 : 9);
        m.hit = 0;
      }
      pushed = st.push.n;
    }
    if (carried === CARRY.indexOf('duck') && !st.carry) m.thrown = 0;
    carried = st.carry;
  }
  function feet(a, f, size) {
    if (!a.grounded || a.mode !== 'walk') return;
    const phase = Math.floor(a.walk / PI + 0.5);
    if (a.speed > 4.5 && phase !== step) puff('step', a.x - sin(a.yaw) * 0.15, a.y + 0.08, a.z + cos(a.yaw) * 0.15, { count: a.speed > 8.5 ? 3 : 1, scale: size });
    step = phase;
    if (m.skid > 0.75) puff('dust', a.x + sin(a.yaw) * 0.3, a.y + 0.08, a.z - cos(a.yaw) * 0.3, { count: 2 });
    if (m.land > 0.55 && m.land < 0.9) (puff('dust', a.x, a.y + 0.1, a.z, { count: 10, power: 1.3 }), (m.land = 0.5));
  }
  function wetness(a, f, size) {
    dripped += f.dt * wet * (a.speed > 2 ? 9 : 5);
    if (dripped > 1 && a.mode !== 'swim') {
      dripped = 0;
      const k = (f.clock * 37.7 + slot) % 6.28;
      puff('drip', a.x + cos(k) * 0.32 * size, a.y + (0.5 + 0.9 * abs(sin(k * 3))) * size, a.z + sin(k) * 0.32 * size);
    }
  }
  let every = 0;
  function extras(a, f, size) {
    every -= f.dt;
    if (every > 0) return;
    every = 0.16;
    if (m.dizzy > 0) puff('dizzy', topAt.x + 0.4 * cos(f.clock * 7), topAt.y + 0.1, topAt.z + 0.4 * sin(f.clock * 7));
    else if (a.emote === 4 && a.speed < 0.4) for (const k of [-1, 1]) puff('tear', a.x + (cos(a.yaw) * k * 0.2 + sin(a.yaw) * 0.45) * size, a.y + 1.2 * size, a.z + (sin(a.yaw) * k * 0.2 - cos(a.yaw) * 0.45) * size, { dir: dir.set(cos(a.yaw) * k, 1.1, sin(a.yaw) * k) });
    if (a.speed > 3 && look.trail !== 'none' && form === 'traveller') {
      const kind = { petals: 'trailPetal', bubbles: 'trailBubble', rainbow: 'trailRainbow', sunbeams: 'trailSun' }[look.trail];
      if (kind) puff(kind, a.x - sin(a.yaw) * 0.5, a.y + 0.4 * size, a.z + cos(a.yaw) * 0.5);
    }
  }
  me.bounce = () => (wave = 1);
  return me;
}
export { LOCALS, NOBODY, up, wrap };

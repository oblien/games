import * as T from 'three';
import { pixelScale } from '../resolution.js';
import { thorn, swing } from './thorn.js';
import { direction, triggerFeedback } from './direction.js';
import { fallen } from './rescue.js';
import { surface, texture, node, Batch, unlit } from './geometry.js';
import { ranger, rangerDetail, weapon } from './ranger.js';
import { buildWorld } from './coast.js';
import { clamp, distance } from './map.js';
import { impacts, positionGrenade } from './impacts.js';
import { bounce, grenade, fuseTime } from './grenades.js';
import { islandEffects } from './island-effects.js';
import { mounted } from './kinetics.js';
import { zone } from './match.js';
import { lift } from './deployment.js';
import { gunOf, guns, cameraPose, trace } from './combat.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
function iconTexture() {
  const c = surface(128),
    g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.28, '#ffffff8a');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return texture(c.canvas);
}
function supplies(scene) {
  const models = guns.map((g, i) => weapon(i));
  for (let k = 6; k <= 11; k++) {
    const g = new T.Group(),
      b = new Batch(),
      color = [0xac6d2c, 0x3371a0, 0xed5342, 0x577043, 0xf34c2d][k - 6];
    if (k === 11) {
      b.ball(0, 0, 0, 0.63, 0.94, 0.63, 0x522470)
        .cone(0, -0.08, 0, 0.35, 0.34, 0.11, 0xf5b544, 10)
        .cone(0, 0.29, 0, 0.27, 0.11, 0.15, 0x47e1e6, 10);
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        b.rock(0.32 * Math.sin(a), 0.04, 0.32 * Math.cos(a), 0.14, 0.28, 0.14, 0xb7ffff);
      }
    } else if (k === 9) {
      b.ball(0, 0, 0, 0.37, 0.45, 0.37, color)
        .box(0, 0.248, 0, 0.197, 0.167, 0.195, 0x314047)
        .box(0.12, 0.249, 0, 0.31, 0.078, 0.115, 0x22292c);
    } else {
      b.round(0, 0, 0, 0.77, 0.53, 0.47, color).box(0, 0.052, 0, 0.81, 0.055, 0.497, 0x241d1c);
      if (k === 8)
        b.box(0, 0, 0.259, 0.304, 0.092, 0.04, 0xfffaeb).box(0, 0, 0.261, 0.09, 0.309, 0.04, 0xfffaeb);
      else for (const i of [-1, 1]) b.box(i * 0.234, 0, 0, 0.08, 0.56, 0.499, 0x242c32);
    }
    b.mount(g);
    if (k === 10) g.scale.setScalar(2.6);
    models.push(g);
  }
  const items = [];
  const rim = new T.RingGeometry(0.53, 0.59, 22);
  const beams = new T.CylinderGeometry(0.13, 0.35, 22, 10, 1, true);
  const beaconMat = new T.MeshBasicMaterial({ color: 0xff6a24, transparent: true, opacity: 0.58 });
  const mats = models.map(
    (_, k) =>
      new T.MeshBasicMaterial({
        color: guns[k]?.color || [0xffc64a, 0x5bcfff, 0xff534a, 0xf2ee7e, 0xff6828, 0xe59eff][k - 6],
        side: T.DoubleSide,
      }),
  );
  return (state, p, t, detail) => {
    for (let i = 0; i < Math.max(items.length, state.loot.length); i++) {
      const a = state.loot[i];
      let item = items[i];
      if (
        !a ||
        a.gone ||
        (a.k !== 10 &&
          distance(a, p) > (state.field.island ? (p.chute || mounted(p) ? 32 : 21) : p.chute ? 72 : 38))
      ) {
        if (item) item.parent.visible = false;
        continue;
      }
      if (!item || item.k !== a.k) {
        if (item) scene.remove(item.parent);
        const parent = node(scene),
          object = models[a.k].clone();
        parent.add(object);
        const ring = new T.Mesh(rim, mats[a.k]);
        ring.rotation.x = -Math.PI * 0.5;
        parent.add(ring);
        if (a.k === 10) {
          const beam = new T.Mesh(beams, beaconMat);
          beam.position.y = 11;
          parent.add(beam);
        }
        item = items[i] = { parent, object, k: a.k };
      }
      if (a.k < 6) {
        const low = distance(a, p) > detail * 0.62;
        if (low !== item.low) {
          rangerDetail(item.object, low);
          item.low = low;
        }
      }
      item.parent.visible = true;
      item.parent.position.set(a.x, a.y + 0.074, a.z);
      item.object.position.y = 0.583 + 0.09 * Math.sin(t * 2.7 + i);
      item.object.rotation.y = a.k === 10 ? 0.4 : t * 0.86 + i;
    }
  };
}
// Render the same 40 Hz arc a released grenade will follow, including
// rebounds and the final resting point. No markers can show through cover.
function trajectory(parent) {
  const guide = node(parent);
  const gold = new T.MeshBasicMaterial({ color: 0xffed66, depthWrite: false });
  const dots = new T.InstancedMesh(new T.CircleGeometry(1, 12), gold, 70);
  const outline = new T.InstancedMesh(
    dots.geometry,
    new T.MeshBasicMaterial({ color: 0x263344, depthWrite: false }),
    70,
  );
  outline.frustumCulled = false;
  outline.renderOrder = 1;
  dots.renderOrder = 2;
  outline.instanceMatrix.setUsage(T.DynamicDrawUsage);
  dots.frustumCulled = false;
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const landing = new T.Mesh(
    new T.RingGeometry(0.54, 0.65, 28),
    new T.MeshBasicMaterial({
      color: 0xff8736,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  landing.rotation.x = -Math.PI * 0.5;
  const mark = new T.Object3D(),
    screen = new T.Vector3();
  guide.add(landing, dots, outline);
  return (visible, s, p, yaw, pitch, t, camera) => {
    guide.visible = visible;
    if (!visible) return;
    const g = grenade(p, yaw, pitch);
    dots.count = 0;
    let x = -999,
      y = 0;
    mark.quaternion.copy(camera.quaternion);
    // Keep an even gap in screen space as the near end approaches the
    // eye. Discs retain depth testing behind trees and raised cover.
    const height = innerHeight,
      focal = height * 0.5 * camera.projectionMatrix.elements[5];
    for (let i = 1; i <= 70; i++) {
      bounce(s.field, g, 0.025);
      screen.set(g.x, g.y, g.z).applyMatrix4(camera.matrixWorldInverse);
      const depth = -screen.z;
      if (depth < 0.62) continue;
      const px = (screen.x * focal) / depth,
        py = (screen.y * focal) / depth;
      if (Math.hypot(x - px, y - py) < 10) continue;
      x = px;
      y = py;
      mark.position.set(g.x, g.y, g.z);
      mark.scale.setScalar(((2.72 + 0.57 * Math.cos(i * 0.37 - t * 9)) * depth) / focal);
      mark.updateMatrix();
      dots.setMatrixAt(dots.count, mark.matrix);
      mark.scale.multiplyScalar(1.43);
      mark.updateMatrix();
      outline.setMatrixAt(dots.count++, mark.matrix);
    }
    outline.count = dots.count;
    outline.instanceMatrix.needsUpdate = dots.instanceMatrix.needsUpdate = true;
    landing.position.set(g.x, g.y + 0.02, g.z);
    landing.scale.setScalar(1 + 0.12 * Math.sin(t * 7));
    return Math.round(distance(g, p));
  };
}
export function createView(stage, sounds) {
  const scene = new T.Group(),
    camera = new T.PerspectiveCamera(62, 1, 0.038, 560);
  const renderer = stage.renderer;
  const hands = firstPerson();
  const preview = trajectory(scene);
  const loot = supplies(scene),
    glow = iconTexture();
  const effects = islandEffects(scene, stage.paint, glow);
  let classic, world;
  const beacon = node(scene);
  const aid = new Batch()
    .round(0, 0, 0, 0.25, 1.14, 0.2, 0x64ffe1)
    .round(0, 0, 0, 1.09, 0.25, 0.2, 0x64ffe1)
    .mount(beacon, unlit);
  const dial = new T.Mesh(
    new T.RingGeometry(1.02, 1.12, 28),
    new T.MeshBasicMaterial({ color: 0x72ffce, side: T.DoubleSide }),
  );
  dial.rotation.x = -Math.PI * 0.5;
  beacon.add(dial);
  const heroes = Array.from({ length: 12 }, (_, i) => ranger(scene, i));
  const shadows = heroes.map(() => {
    const m = new T.Mesh(
      new T.PlaneGeometry(2.5, 2.1),
      new T.MeshBasicMaterial({
        map: glow,
        transparent: true,
        opacity: 0.89,
        color: 0x072731,
        depthWrite: false,
      }),
    );
    scene.add(m);
    return m;
  });
  const ordnance = [];
  for (let i = 0; i < 8; i++) {
    const p = new Batch()
      .ball(0, 0, 0, 0.29, 0.34, 0.29, 0x354e45)
      .cone(0, 0, 0, 0.152, 0.152, 0.048, 0x87a956, 10)
      .cone(0, 0.09, 0, 0.137, 0.115, 0.042, 0x87a956, 10)
      .box(0, 0.17, 0, 0.22, 0.076, 0.122, 0xff922c)
      .mount(scene);
    const warning = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        transparent: true,
        opacity: 0.88,
        color: 0xff512d,
        depthWrite: false,
      }),
    );
    p.add(warning);
    ordnance.push(p);
  }
  const shots = impacts(scene, glow);
  const soundField = direction(sounds),
    feedback = triggerFeedback();
  const { burst, tracer } = shots;
  let aim = 0,
    fov = 62,
    oldId = '',
    size = '',
    role = -1;
  const screen = v(0, 0, 0);
  const project = (x, y, z) => {
    screen.set(x, y, z).project(camera);
    if (screen.z < 0 || screen.z >= 1 || Math.abs(screen.x) > 1.14 || Math.abs(screen.y) > 1.1) return null;
    return { x: ((screen.x + 1) * innerWidth) / 2, y: ((1 - screen.y) * innerHeight) / 2 };
  };
  function draw(s, p, dt, yaw, pitch, ads, ui, now, fps, fidelity) {
    if (oldId !== s.seed) {
      oldId = s.seed;
      aim = 0;
      fov = 62;
      soundField.reset();
      effects.reset();
      shots.reset();
      for (const a of s.players) {
        a.renderShots = a.shots;
        a.visualKick = 0;
      }
    }
    if (role !== p.index) {
      aim = 0;
      role = p.index;
    }
    aim += ((ads && !p.cut ? 1 : 0) - aim) * (1 - Math.exp(-dt * 23));
    const g = gunOf(p);
    const riding = mounted(p),
      { ground } = s.field;
    const island = s.field.island;
    if (!island && !classic) {
      classic = new T.Scene();
      world = buildWorld(classic);
    }
    const base = island ? stage.scene : classic;
    if (scene.parent !== base) base.add(scene);
    const sky = lift(p, s.field);
    const desired = clamp(
      62 +
        (p.dash
          ? 15
          : p.slide
            ? 9
            : p.chute && s.field.wide
              ? sky * 14
              : riding || p.chute || p.glide
                ? 8
                : p.fast
                  ? 5
                  : 0),
      57,
      77,
    );
    fov += (desired - fov) * (1 - Math.exp(-dt * 12.7));
    camera.fov = fov / (1 + (riding ? 0.33 : g.zoom - 1) * aim);
    const first = fps && !p.chute && !riding;
    const pose = cameraPose(
      p,
      yaw,
      pitch,
      first ? 1 : fps && p.chute && s.field.wide ? 1 - Math.min(1, sky * 8) : aim,
      s.field,
    );
    camera.position.set(pose.x, pose.y, pose.z);
    camera.rotation.set(pitch, -yaw, riding ? p.bank * 0.117 : 0, 'YXZ');
    const w = innerWidth,
      h = innerHeight;
    const quality = fidelity === 0 ? stage.detail(dt) : 1;
    const scale = pixelScale(fidelity, quality, w, h, devicePixelRatio);
    const key = w + '-' + h + '-' + scale;
    if (size !== key) {
      size = key;
      renderer.setSize(Math.max(1, Math.floor(w * scale)), Math.max(1, Math.floor(h * scale)), false);
      camera.aspect = w / h;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const ring = zone(s);
    effects.root.visible = !!island;
    const low = fidelity === 2 || (fidelity === 0 && quality < 0.85);
    if (island) {
      const night = effects.begin(s, p, now, dt, ring);
      stage.update(p, camera, now, night, low);
    } else world(camera, ring, now);
    const detail = (low ? 16 : 27) * Math.max(1, 62 / camera.fov);
    loot(s, p, now, detail);
    const lost = fallen(s, p);
    beacon.visible = !!lost;
    if (lost) {
      beacon.position.set(lost.x, lost.y + 0.13, lost.z);
      // Float above the rescuer's helmet even in a narrow shoulder view.
      aid.position.y = 2.86 + Math.sin(now * 3) * 0.15;
      aid.scale.setScalar(clamp(distance(p, lost) * 0.046, 0.66, 1.4));
      aid.rotation.y = -yaw;
      dial.scale.setScalar(1 + Math.sin(now * 5) * 0.11);
    }
    for (let j = 0; j < heroes.length; j++) {
      const actor = heroes[j],
        a = s.players[j],
        shadow = shadows[j];
      if (!a || !a.hp) {
        actor.root.visible = shadow.visible = false;
        continue;
      }
      const current = a === p,
        shot = a.renderShots !== undefined && a.renderShots !== a.shots;
      if (a.renderShots === undefined) a.renderShots = a.shots;
      if (shot) {
        a.reportAt = s.time;
        a.renderShots = a.shots;
      }
      // Skip skeletons, terrain probes and effects beyond the longest
      // weapon's reach and the fog. Keep distant canopies during the drop.
      if (s.field.wide && !current && !p.chute && distance(a, p) > 255) {
        actor.root.visible = shadow.visible = false;
        continue;
      }
      const fired = current ? feedback(a, now, ui.pressed, shot) : shot;
      a.visualKick = fired ? 1 : (a.visualKick || 0) * Math.exp(-dt * 19);
      actor.update(
        a,
        dt,
        now,
        a.visualKick,
        current && !mounted(a) && (aim > 0.49 || pose.near < 2.72),
        !current && distance(a, p) > detail,
      );
      if (island) effects.motion(a, dt, now);
      soundField.hear(a, p, s.field, yaw, fired, now, dt);
      if (mounted(a)) {
        shadow.visible = false;
        const origin = effects.ride(a, actor.root, ground(a.x, a.z), now, dt);
        if (shot && a.lastImpact) {
          effects.cast(origin, a.lastImpact, a.mount, now);
        }
        continue;
      }
      const gy = ground(a.x, a.z);
      const top = a.grounded ? a.y : gy;
      shadow.position.set(a.x + 0.18, top + 0.07, a.z + 0.11);
      shadow.rotation.set(
        -1.571 - Math.atan((ground(a.x, a.z + 0.4) - ground(a.x, a.z - 0.4)) / 0.8),
        Math.atan((ground(a.x + 0.4, a.z) - ground(a.x - 0.4, a.z)) / 0.8),
        0,
      );
      shadow.visible = true;
      if (shot || fired) {
        const id = a.bag[a.slot].id;
        const origin = actor.tip();
        // The hands layer has a camera-space muzzle flash. World sparks
        // spawned at eye level would fill the sight when aiming near cover.
        const close = current && (first || aim > 0.3 || pose.near < 2.72);
        if (close)
          origin
            .copy(camera.position)
            .addScaledVector(pose.d, 0.72)
            .add(v(0.19 * Math.cos(yaw), -0.17, 0.19 * Math.sin(yaw)));
        if (fired) {
          if (!close) burst(origin.x, origin.y, origin.z);
          if (current) ui.fired(g);
        }
        if (shot) {
          let hit = a.lastImpact;
          if (!hit) {
            const cam = cameraPose(a, a.yaw, a.pitch, a.aim || (current && first) ? 1 : 0, s.field);
            hit = trace(s.players, a, cam, cam.d, 126, s);
          }
          tracer(origin, v(hit.x, hit.y, hit.z), a, close);
          if (hit.len < 116 && hit.len < guns[id].range * 1.6 - 0.02)
            burst(hit.x, hit.y, hit.z, false, hit.target?.armor > 0);
        }
      }
      if (current && a.reload > 0 && !a.reloading) sounds.reload();
      a.reloading = a.reload > 0;
    }
    let sinceThrow = fuseTime;
    for (const [j, g] of ordnance.entries()) {
      const b = s.grenades[j];
      g.visible = !!b;
      if (!b) continue;
      const age = Math.max(0, fuseTime - b.fuse);
      const own = b.by === p.index;
      if (own) sinceThrow = Math.min(sinceThrow, age);
      positionGrenade(g, b, camera, age, own && (first || aim > 0.45));
    }
    ui.throwRange = preview(ui.aimingFrag, s, p, yaw, pitch, now, camera);
    shots.draw(dt, camera.position);
    if (island) effects.end(now);
    const hover = trace(s.players, p, pose, pose.d, riding ? 88 : g.range * 1.6, s);
    const locked = hover.target && hover.target.hp > 0;
    renderer.clear();
    renderer.render(base, camera);
    if (!riding && (first || aim > 0.53) && !(aim > 0.76 && g.zoom >= 2.8) && p.hp > 0)
      hands(renderer, p, w / h, aim, now, ui.aimingFrag, sinceThrow);
    ui.paint(s, p, now, ring, project, !!locked, aim, hover.cover);
  }
  function exit() {
    scene.removeFromParent();
    effects.reset();
    size = oldId = '';
    role = -1;
    shots.reset();
  }
  return { draw, burst, renderer, exit, effects, cues: soundField.cues };
}

// A separate near plane lets the weapon animate without clipping through cover.
function firstPerson() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.01, 4);
  const sun = new T.DirectionalLight(0xffedcc, 2.18);
  sun.position.set(-2, 3, 2);
  scene.add(sun, new T.HemisphereLight(0xfaf8ed, 0xe0f3ff, 1.71));
  const hand = node(scene),
    sleeve = new Batch();
  sleeve.round(-0.178, -0.214, -0.355, 0.166, 0.155, 0.748, 0x19555b, 0.35, 0.36);
  sleeve.round(-0.045, -0.111, -0.595, 0.178, 0.176, 0.23, 0x63432a, 0.26, 0.4);
  sleeve.round(0.014, -0.163, 0.044, 0.182, 0.183, 0.22, 0x63432a);
  sleeve.round(0.127, -0.263, 0.25, 0.175, 0.19, 0.52, 0x164c51, 0.54, 0.38);
  sleeve.mount(hand);
  let last = -1,
    held,
    flash;
  const flame = iconTexture();
  const strike = node(scene);
  const blade = thorn(strike, true);
  blade.visible = true;
  strike.scale.setScalar(0.78);
  const glove = new Batch();
  glove.round(0.146, -0.19, 0.03, 0.19, 0.41, 0.19, 0x19555b, 0, 0, 0.68);
  glove.round(0.035, -0.03, 0.005, 0.146, 0.15, 0.235, 0x683f2b);
  glove.mount(strike);
  const grip = node(scene);
  const palm = new Batch();
  palm.round(0.052, -0.267, 0.106, 0.195, 0.34, 0.19, 0x19555b, -0.33);
  palm.round(0.017, -0.119, 0.046, 0.169, 0.158, 0.171, 0x623923);
  const grenade = new Batch();
  grenade.ball(0, 0, 0, 0.207, 0.245, 0.21, 0x354e45);
  for (const height of [-0.045, 0.019, 0.08])
    grenade.cone(
      0,
      height,
      0,
      height > 0.05 ? 0.092 : 0.111,
      height > 0.05 ? 0.076 : 0.11,
      0.026,
      0x678050,
      10,
    );
  grenade.cone(0, 0.122, 0, 0.053, 0.054, 0.058, 0x41434a, 8);
  grenade.round(0.024, 0.158, 0, 0.15, 0.033, 0.065, 0xffac40);
  grenade.round(0.121, 0.064, 0.013, 0.028, 0.202, 0.064, 0xe0722c, 0, 0, 0.26);
  for (let j = 0; j < 3; j++)
    palm.round(-0.029, -0.076 + 0.037 * j, 0.083, 0.154, 0.038, 0.071, 0x7d4930, 0, -0.17);
  palm.mount(grip);
  const heldFrag = grenade.mount(grip);
  const pin = new T.Mesh(
    new T.TorusGeometry(0.045, 0.007, 5, 16),
    new T.MeshLambertMaterial({ color: 0xf7de8e }),
  );
  pin.position.set(-0.073, 0.122, 0);
  grip.add(pin);
  return (renderer, p, aspect, aim, t, throwing, sinceThrow) => {
    const release = !throwing && !p.cut && sinceThrow < 0.265;
    const recover = clamp((0.47 - sinceThrow) / 0.21, 0, 1);
    hand.visible = !throwing && !release && !p.cut;
    strike.visible = !!p.cut;
    if (p.cut) {
      const phase = swing(p.cut);
      const moving = 1 - Math.abs(phase);
      strike.position.set(
        (0.198 - phase * 0.26) * clamp(aspect, 0.6, 1),
        -0.248 + moving * 0.085,
        -0.52 - 0.07 * moving,
      );
      strike.rotation.set(0.447 - 0.44 * phase, phase * 1.31 + 0.318, -0.92, 'YXZ');
    }
    grip.visible = throwing || release;
    heldFrag.visible = pin.visible = throwing;
    if (release) {
      const phase = sinceThrow / 0.265;
      const lift = Math.sin(phase * Math.PI);
      grip.position.set(
        (0.24 - 0.048 * lift) * clamp(aspect, 0.54, 1),
        -0.154 + 0.156 * lift - 0.35 * phase ** 2,
        -0.64 - 0.245 * lift,
      );
      grip.rotation.set(0.16 - 0.78 * lift, 0.29 - 0.17 * lift, -0.16 + 0.43 * lift);
    } else if (throwing) {
      grip.position.set(0.248 * clamp(aspect, 0.54, 1), -0.172 + 0.007 * Math.sin(t * 5), -0.638);
      grip.rotation.set(0.16, 0.29, -0.16 + 0.03 * Math.sin(t * 3));
    }
    const id = p.bag[p.slot].id,
      g = guns[id];
    if (id !== last) {
      if (held) hand.remove(held);
      held = weapon(id);
      hand.add(held);
      if (!flash) {
        flash = new T.Sprite(
          new T.SpriteMaterial({ map: flame, blending: T.AdditiveBlending, color: 0xffae33 }),
        );
        hand.add(flash);
      }
      last = id;
    }
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 64 : 54;
    camera.updateProjectionMatrix();
    const hip = 1 - aim,
      reload = p.reload > 0 ? Math.sin((p.reload / g.load) * Math.PI) : 0;
    const walk = p.move ? Math.sin(t * 11) * hip : 0;
    const x = (0.214 + 0.01 * walk) * hip * clamp(aspect, 0.58, 1),
      y = -(0.243 + walk * 0.011) * hip - aim * (id === 1 ? 0.121 : 0.149);
    hand.position.set(
      x,
      y - reload * 0.15 - Math.sin(t * 1.6) * 0.003 - recover ** 2 * 0.36,
      -0.452 + p.visualKick * 0.055 - reload * 0.055,
    );
    hand.rotation.set(
      0.07 * hip + p.visualKick * (0.071 - aim * 0.032) + 0.35 * reload + aim * (id === 1 ? 0.029 : 0.011),
      0.137 * hip,
      -0.065 * hip - 0.84 * reload,
    );
    flash.position.set(0, 0.026, held.userData.tip);
    flash.scale.setScalar((0.58 - aim * 0.34) * p.visualKick ** 1.5);
    flash.visible = p.visualKick > 0.14;
    renderer.clearDepth();
    renderer.render(scene, camera);
  };
}

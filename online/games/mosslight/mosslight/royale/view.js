import * as T from 'three';
import { surface, texture, node, Batch } from './geometry.js';
import { ranger, weapon } from './ranger.js';
import { buildWorld } from './coast.js';
import { ground, clamp, distance } from './map.js';
import { zone } from './match.js';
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
  for (let k = 6; k <= 10; k++) {
    const g = new T.Group(),
      b = new Batch(),
      color = [0xac6d2c, 0x3371a0, 0xed5342, 0x577043, 0xf34c2d][k - 6];
    if (k === 9) {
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
  const mats = models.map(
    (_, k) =>
      new T.MeshBasicMaterial({
        color: guns[k]?.color || [0xffc64a, 0x5bcfff, 0xff534a, 0xf2ee7e, 0xff6828][k - 6],
        side: T.DoubleSide,
      }),
  );
  return (state, p, t) => {
    for (let i = 0; i < Math.max(items.length, state.loot.length); i++) {
      const a = state.loot[i];
      let item = items[i];
      if (!a || a.gone || (a.k !== 10 && distance(a, p) > (p.chute ? 72 : 38))) {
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
          const beam = new T.Mesh(
            beams,
            new T.MeshBasicMaterial({ color: 0xff6a24, transparent: true, opacity: 0.58 }),
          );
          beam.position.y = 11;
          parent.add(beam);
        }
        item = items[i] = { parent, object, k: a.k };
      }
      item.parent.visible = true;
      item.parent.position.set(a.x, a.y + 0.074, a.z);
      item.object.position.y = 0.583 + 0.09 * Math.sin(t * 2.7 + i);
      item.object.rotation.y = a.k === 10 ? 0.4 : t * 0.86 + i;
    }
  };
}
export function createView(canvas, sounds) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(62, 1, 0.038, 560);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.autoClear = false;
  const hands = firstPerson();
  const world = buildWorld(scene),
    loot = supplies(scene),
    glow = iconTexture();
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
      .ball(0, 0, 0, 0.37, 0.37, 0.37, 0x344c3a)
      .box(0, 0.188, 0, 0.236, 0.13, 0.137, 0xff4116)
      .mount(scene);
    ordnance.push(p);
  }
  const particles = [],
    flash = new T.SpriteMaterial({
      map: glow,
      color: 0xffba39,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
  const particleMat = new T.MeshBasicMaterial({ color: 0xffc93c });
  const sparkGeo = new T.BoxGeometry(0.059, 0.063, 0.17);
  function burst(x, y, z, big = false, cyan = false) {
    const f = new T.Sprite(flash.clone());
    if (cyan) f.material.color.set(0x43f9ff);
    f.position.set(x, y, z);
    scene.add(f);
    particles.push({ obj: f, size: big ? 13 : 1.75, life: big ? 0.51 : 0.11, time: 0 });
    for (let j = 0; j < (big ? 25 : 4); j++) {
      const obj = new T.Mesh(sparkGeo, particleMat);
      obj.position.set(x, y, z);
      if (big) obj.scale.setScalar(2.2);
      const vel = v(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).multiplyScalar(
        big ? 15 : 5,
      );
      scene.add(obj);
      obj.lookAt(obj.position.clone().add(vel));
      particles.push({ obj, vel, time: 0, life: big ? 0.65 : 0.24 });
    }
  }
  const traceMat = new T.MeshBasicMaterial({ color: 0xffee8c, transparent: true, opacity: 0.89 }),
    lineGeo = new T.BoxGeometry(1, 1, 1);
  function tracer(start, end) {
    const obj = new T.Mesh(lineGeo, traceMat);
    const length = end.distanceTo(start);
    obj.position.copy(start).lerp(end, 0.5);
    obj.scale.set(0.026, 0.029, length);
    obj.lookAt(end);
    scene.add(obj);
    particles.push({ obj, time: 0, life: 0.076 });
  }
  let aim = 0,
    step = 0,
    oldId = '',
    size = '',
    quality = 1,
    count = 0,
    elapsed = 0,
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
      for (const a of s.players) {
        a.renderShots = a.shots;
        a.visualKick = 0;
      }
    }
    if (role !== p.index) {
      aim = 0;
      role = p.index;
    }
    aim += ((ads ? 1 : 0) - aim) * (1 - Math.exp(-dt * 23));
    const g = gunOf(p);
    const desired = clamp(62 + (p.fast ? 5 : p.chute ? 8 : 0), 57, 72);
    camera.fov = desired / (1 + (g.zoom - 1) * aim);
    const first = fps && !p.chute;
    const pose = cameraPose(p, yaw, pitch, first ? 1 : aim);
    camera.position.set(pose.x, pose.y, pose.z);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    const w = innerWidth,
      h = innerHeight;
    const scale =
      fidelity === 1
        ? Math.min(1.5, Math.sqrt(3200000 / (w * h)))
        : Math.min(devicePixelRatio, 1.65, Math.sqrt(1640000 / (w * h))) *
          (fidelity === 2 ? 0.62 : quality);
    const key = w + '-' + h + '-' + scale;
    if (size !== key) {
      size = key;
      renderer.setSize(Math.max(1, Math.floor(w * scale)), Math.max(1, Math.floor(h * scale)), false);
      camera.aspect = w / h;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const ring = zone(s);
    world(camera, ring, now);
    loot(s, p, now);
    const airborne = p.chute;
    for (let j = 0; j < heroes.length; j++) {
      const actor = heroes[j],
        a = s.players[j],
        shadow = shadows[j];
      if (!a || !a.hp) {
        actor.root.visible = shadow.visible = false;
        continue;
      }
      const current = a === p,
        shot = a.renderShots !== a.shots;
      if (shot) {
        a.reportAt = s.time;
        a.visualKick = 1;
        a.renderShots = a.shots;
      }
      a.visualKick = Math.max(0, (a.visualKick || 0) - dt * 6.2);
      actor.update(a, dt, now, a.visualKick, current && (aim > 0.49 || pose.near < 2.72));
      const gy = ground(a.x, a.z);
      const top = a.grounded ? a.y : gy;
      shadow.position.set(a.x + 0.18, top + 0.07, a.z + 0.11);
      shadow.rotation.set(
        -1.571 - Math.atan((ground(a.x, a.z + 0.4) - ground(a.x, a.z - 0.4)) / 0.8),
        Math.atan((ground(a.x + 0.4, a.z) - ground(a.x - 0.4, a.z)) / 0.8),
        0,
      );
      shadow.visible = true;
      if (shot) {
        const id = a.bag[a.slot].id,
          range = distance(p, a);
        sounds.shot(
          id,
          current ? 1 : 0.56 / (1 + range * 0.055),
          Math.sin(Math.atan2(a.x - p.x, p.z - a.z) - yaw),
        );
        const origin = actor.tip();
        if (current && (aim > 0.45 || first))
          origin
            .copy(camera.position)
            .addScaledVector(pose.d, 0.72)
            .add(v(0.19 * Math.cos(yaw), -0.17, 0.19 * Math.sin(yaw)));
        burst(origin.x, origin.y, origin.z);
        let hit = a.lastImpact;
        if (!hit) {
          const cam = cameraPose(a, a.yaw, a.pitch, a.aim || (current && first) ? 1 : 0);
          hit = trace(s.players, a, cam, cam.d, 126);
        }
        tracer(origin, v(hit.x, hit.y, hit.z));
        if (hit.len < 116) burst(hit.x, hit.y, hit.z);
        if (current) ui.fired(g);
      }
      if (current && a.reload > 0 && !a.reloading) sounds.reload();
      a.reloading = a.reload > 0;
    }
    for (const [j, g] of ordnance.entries()) {
      const b = s.grenades[j];
      g.visible = !!b;
      if (b) {
        g.position.set(b.x, b.y, b.z);
        g.rotation.x = now * 7;
      }
    }
    if (!airborne && p.move && p.grounded) {
      step += dt;
      if (step > (p.fast ? 0.26 : 0.36)) {
        sounds.step();
        step = 0;
      }
    }
    for (let j = particles.length - 1; j >= 0; j--) {
      const f = particles[j];
      f.time += dt;
      if (f.time > f.life) {
        scene.remove(f.obj);
        if (f.size) f.obj.material.dispose();
        particles.splice(j, 1);
        continue;
      }
      if (f.size) {
        f.obj.scale.setScalar(f.size * (1 - f.time / f.life));
        f.obj.material.opacity = 1 - f.time / f.life;
      }
      if (f.vel) {
        f.obj.position.addScaledVector(f.vel, dt);
        f.vel.y -= 18 * dt;
      }
    }
    const hover = trace(s.players, p, pose, pose.d, g.range * 1.6);
    const locked = hover.target && hover.target.hp > 0;
    renderer.clear();
    renderer.render(scene, camera);
    if ((first || aim > 0.53) && !(aim > 0.76 && g.zoom >= 2.8) && p.hp > 0)
      hands(renderer, p, w / h, aim, now);
    ui.paint(s, p, now, ring, project, !!locked, aim);
    if (count++ > 8) {
      if (elapsed > 0.43) quality = Math.max(0.56, quality - 0.14);
      else if (elapsed < 0.19) quality = Math.min(1, quality + 0.05);
      count = 0;
      elapsed = 0;
    }
    elapsed += dt;
  }
  return { draw, burst, renderer };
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
  return (renderer, p, aspect, aim, t) => {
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
      y - reload * 0.15 - Math.sin(t * 1.6) * 0.003,
      -0.452 + p.visualKick * 0.055 - reload * 0.055,
    );
    hand.rotation.set(
      0.07 * hip + p.visualKick * 0.071 + 0.35 * reload + aim * (id === 1 ? 0.029 : 0.011),
      0.137 * hip,
      -0.065 * hip - 0.84 * reload,
    );
    flash.position.set(0, 0.026, held.userData.tip);
    flash.scale.setScalar(0.81 * p.visualKick);
    renderer.clearDepth();
    renderer.render(scene, camera);
  };
}

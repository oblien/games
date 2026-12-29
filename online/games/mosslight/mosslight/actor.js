import * as T from 'three';
import { wings } from './wings.js';
import { clamp, floor, smooth } from './island.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const palette = [0xff9f24, 0x28bfb1, 0xff658c, 0x7d80ff, 0xa9d72d, 0xf25a30, 0x24b7fa, 0xd975ed];
const mats = new Map(),
  shapes = new Map();
const { sin, cos, PI } = Math;
const forwardNormal = new T.Vector3(0, 0, 1);
const bone = 0xffefc6,
  hair = 0x422337,
  ink = 0x201c32,
  skin = 0xffb375,
  leather = 0x873f25,
  strap = 0xce7b34;
function node(parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function part(parent, x, y, z, w, h, d, c, shape = 'ball') {
  if (!shapes.has(shape))
    shapes.set(
      shape,
      shape === 'box'
        ? new RoundedBoxGeometry(1, 1, 1, 2, 0.19)
        : shape === 'disc'
          ? new T.CylinderGeometry(0.5, 0.5, 1, 28)
          : shape === 'cap'
            ? new T.SphereGeometry(0.5, 32, 14, 0, PI * 2, 0, PI * 0.5)
            : new T.SphereGeometry(0.5, 20, 13),
    );
  if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.82 }));
  const m = new T.Mesh(shapes.get(shape), mats.get(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
// A traveller is built from about sixty small shapes. Shapes that move together are baked into one mesh with
// vertex colours (and one more for the parts in the player's colour), so a traveller costs under twenty draw
// calls. The baked shapes are the same for everybody and are made once.
const baked = new Map();
let paint;
function bake(group, key, tint, keep = []) {
  const own = group.children.filter((c) => c.isMesh && !keep.includes(c));
  for (const tinted of [false, true]) {
    const list = own.filter((m) => (m.material === tint) === tinted);
    if (!list.length) continue;
    const id = key + (tinted ? ':tint' : '');
    if (!baked.has(id))
      baked.set(
        id,
        mergeGeometries(
          list.map((m) => {
            m.updateMatrix();
            // Boxes come without an index and balls with one: bring them to one form before merging.
            const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(
              m.matrix,
            );
            if (!tinted) {
              const c = m.material.color,
                n = g.attributes.position.count,
                rgb = new Float32Array(n * 3);
              for (let i = 0; i < n; i++) rgb.set([c.r, c.g, c.b], i * 3);
              g.setAttribute('color', new T.BufferAttribute(rgb, 3));
            }
            return g;
          }),
        ),
      );
    paint ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
    group.add(new T.Mesh(baked.get(id), tinted ? tint : paint));
  }
  for (const m of own) group.remove(m);
}
// The stance foot travels back at the player's speed. During recovery the
// ankle rises and rolls, with two equal leg segments solving for the knee.
function plantFoot({ thigh, shin, boot }, phase, hip, speed, cadence, weight, sprint) {
  const angle = Math.atan2(sin(phase), cos(phase));
  const reach = 0.232 + 0.038 * sprint;
  const stance = clamp((reach * cadence) / Math.max(0.1, speed), 0.34, 1.48);
  let heel = 0,
    roll = 0;
  let z = (angle / stance) * reach;
  if (Math.abs(angle) > stance) {
    const swing = (PI * ((angle > 0 ? angle : angle + 2 * PI) - stance)) / (2 * PI - 2 * stance);
    heel = sin(swing) ** 2 * weight * (0.252 + 0.07 * sprint + 0.093 * cos(swing));
    z = cos(swing) * reach + sin(2 * swing) * 0.092;
    roll = -0.45 * sin(2 * swing) * weight;
  }
  z *= weight;
  const down = hip - 0.132 - heel;
  const bend = Math.acos(Math.min(1, Math.hypot(down, z) / 0.56));
  const angleToBoot = Math.atan2(-z, down);
  thigh.rotation.x = angleToBoot + bend;
  shin.rotation.x = -2 * bend;
  boot.rotation.x = roll - angleToBoot + bend;
}
export function actor(scene, index, trails) {
  const root = node(scene),
    torso = node(root, 0, 0.68),
    body = node(torso, 0, -0.68),
    head = node(body, 0, 1.56, 0);
  torso.name = 'torso';
  let color = palette[index % palette.length];
  const legs = [],
    arms = [],
    eyes = [];
  part(body, 0, 0.79, 0, 0.68, 0.5, 0.5, 0x233555, 'box');
  part(body, 0, 1.01, 0, 0.74, 0.72, 0.56, 0x10736c, 'box');
  part(body, 0, 1.29, 0, 0.85, 0.25, 0.68, 0xff3926);
  part(body, 0, 1.33, -0.042, 0.84, 0.16, 0.68, 0xff673a);
  const scarf = node(body, -0.28, 1.32, 0.26);
  part(scarf, -0.21, 0, 0.24, 0.21, 0.103, 0.75, 0xff4526, 'box').rotation.y = -0.63;
  part(scarf, -0.34, 0.017, 0.19, 0.175, 0.1, 0.51, 0xff7029, 'box').rotation.y = -1.24;
  // A canvas rucksack with brass fasteners and a rolled blanket.
  part(body, 0, 0.99, 0.332, 0.68, 0.68, 0.36, leather, 'box');
  part(body, 0, 0.96, 0.395, 0.584, 0.51, 0.29, strap, 'box');
  part(body, 0, 1.147, 0.514, 0.62, 0.22, 0.11, 0xf3a33c, 'box');
  part(body, 0, 1.026, 0.594, 0.13, 0.21, 0.049, leather, 'box');
  part(body, 0, 1.04, 0.623, 0.086, 0.084, 0.026, bone);
  part(body, 0, 1.308, 0.415, 0.196, 0.745, 0.185, 0x87ddbe, 'disc').rotation.z = PI / 2;
  part(head, 0, 0.136, 0.045, 1.02, 0.92, 0.89, hair);
  part(head, 0, 0.097, -0.119, 0.946, 0.819, 0.814, skin);
  for (const side of [-1, 1]) {
    const thigh = node(root, side * 0.184, 0.68, 0);
    const shin = node(thigh, 0, -0.28, 0);
    const boot = node(shin, 0, -0.28, 0);
    part(thigh, 0, -0.161, 0, 0.245, 0.364, 0.24, 0x263957, 'box');
    part(shin, 0, -0.042, 0, 0.242, 0.191, 0.238, 0x263957, 'box');
    part(shin, 0, -0.131, 0, 0.229, 0.197, 0.233, bone, 'disc');
    part(boot, 0, 0.02, -0.055, 0.3, 0.294, 0.443, leather, 'box');
    part(boot, 0, -0.063, -0.055, 0.318, 0.116, 0.458, ink, 'box');
    part(boot, 0, 0.11, 0, 0.317, 0.103, 0.317, strap, 'disc');
    boot.name = side < 0 ? 'leftBoot' : 'rightBoot';
    legs.push({ thigh, shin, boot });
    const arm = node(body, side * 0.375, 1.203, 0);
    arm.rotation.z = side * 0.19;
    part(arm, 0, -0.116, 0, 0.279, 0.417, 0.33, color, 'box');
    part(arm, 0, -0.335, 0, 0.232, 0.17, 0.247, bone, 'disc');
    part(arm, 0, -0.473, -0.032, 0.245, 0.246, 0.235, skin);
    arms.push(arm);
    part(body, side * 0.222, 1.064, -0.251, 0.09, 0.46, 0.101, leather, 'box');
    part(body, side * 0.222, 1.049, 0.541, 0.052, 0.48, 0.06, leather, 'box');
    part(body, side * 0.218, 1.316, 0.418, 0.213, 0.06, 0.202, leather, 'disc').rotation.z = PI / 2;
    part(head, side * 0.48, 0.101, -0.017, 0.154, 0.205, 0.152, skin);
    part(head, side * 0.421, 0.148, -0.251, 0.129, 0.415, 0.224, hair);
    const eye = part(head, side * 0.184, 0.079, -0.498, 0.075, 0.132, 0.065, ink);
    eyes.push(eye);
    part(head, side * 0.18, 0.1, -0.531, 0.028, 0.028, 0.009, 0xffffff);
    part(head, side * 0.282, -0.016, -0.43, 0.107, 0.04, 0.034, 0xef745b);
    for (let i = 0; i < 4; i++)
      part(
        head,
        side * (0.064 + 0.116 * i),
        0.071 + i * 0.047,
        0.357 - i * i * 0.015,
        0.223,
        0.412,
        0.267,
        hair,
      );
  }
  // Broad sun hat and two leaves, legible at a distance.
  part(head, 0, 0.379, -0.015, 1.37, 0.124, 1.26, color, 'disc');
  part(head, 0, 0.345, -0.015, 1.38, 0.053, 1.27, bone, 'disc');
  part(head, 0, 0.393, 0, 1.059, 0.827, 0.998, color, 'cap');
  part(head, 0, 0.467, 0, 1.052, 0.124, 1.003, 0xe04428, 'disc');
  const sprout = node(head, 0, 0.774, 0);
  part(sprout, 0, 0.117, 0, 0.044, 0.298, 0.047, 0x468740, 'disc');
  for (const s of [-1, 1])
    part(sprout, 0.135 * s, 0.269, 0, 0.348, 0.144, 0.147, s < 0 ? 0x58ab3b : 0xa3d932).rotation.z =
      s * 0.44;
  const rig = wings(root, scene);
  const sail = node(root, 0, 2.77, 0);
  part(sail, 0, 0, 0, 3.8, 0.29, 1.7, 0xaed931);
  for (const k of [-1, 1])
    part(sail, k * 0.999, -0.13, 0, 2.65, 0.24, 1.45, 0x51af4a).rotation.z = -k * 0.19;
  part(sail, 0, -0.177, 0, 0.082, 0.084, 1.71, bone, 'box');
  const pole = part(arms[1], 0, -0.6, -0.87, 0.043, 0.045, 1.76, leather, 'box');
  const squirt = node(arms[1], 0, -0.52, 0);
  part(squirt, 0, -0.14, 0, 0.24, 0.8, 0.29, 0x24bfea, 'box');
  part(squirt, 0, -0.27, -0.23, 0.26, 0.56, 0.22, 0xffcb27, 'box');
  part(squirt, 0, -0.57, 0.01, 0.32, 0.23, 0.31, 0xff7041, 'box');
  part(squirt, 0, 0.16, 0.012, 0.34, 0.26, 0.35, 0x89eafd);
  const tint = mats.get(color);
  bake(body, 'body', tint);
  bake(head, 'head', tint, eyes);
  for (const { thigh, shin, boot } of legs) {
    bake(thigh, 'thigh', tint);
    bake(shin, 'shin', tint);
    bake(boot, 'boot', tint);
  }
  arms.forEach((arm, i) => bake(arm, 'arm' + i, tint, [pole]));
  bake(scarf, 'scarf', tint);
  bake(sprout, 'sprout', tint);
  bake(sail, 'sail', tint);
  bake(squirt, 'squirt', tint);
  const slope = new T.Vector3();
  const disk = new T.RingGeometry(0, 1, 24, 3);
  const rgba = [];
  for (const opacity of [1, 1, 0.81, 0]) {
    for (let i = 0; i <= 24; i++) rgba.push(1, 1, 1, opacity);
  }
  disk.setAttribute('color', new T.Float32BufferAttribute(rgba, 4));
  const shade = new T.Mesh(
    disk,
    new T.MeshBasicMaterial({
      color: 0x1f2925,
      vertexColors: true,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  shade.visible = false;

  scene.add(shade);
  function outfit(slot) {
    if (slot < 0) return;
    const next = palette[slot % palette.length];
    if (color === next) return;
    if (!mats.has(next)) mats.set(next, new T.MeshStandardMaterial({ color: next, roughness: 0.82 }));
    root.traverse((obj) => {
      if (obj.isMesh && obj.material === mats.get(color)) obj.material = mats.get(next);
    });
    color = next;
  }
  let lastTime = null,
    phase = 0,
    flutter = 0,
    weight = 0,
    bank = 0,
    sprint = 0;
  let wasAir = false,
    fallSpeed = 0,
    impact = 0,
    landedAt = -1,
    wakeTime = 0;
  return {
    root,
    outfit,
    update(p, h, t, moving) {
      root.visible = !(p.vehicle >= 0);
      if (!root.visible) {
        shade.visible = false;
        rig.update(p, t, false);
        lastTime = null;
        return;
      }
      const mounted = p.dragon >= 0;
      const flying = !!p.flying && !mounted;
      const air = !mounted && !flying && !p.grounded;
      const grounded = !mounted && !flying && p.grounded;
      const swimming = grounded && p.y < -0.26;
      const sink = grounded ? smooth(0.04, 0.34, -p.y) * 0.47 : 0;
      const dt = lastTime === null ? 0 : t - lastTime;
      const travel = Math.hypot(p.x - root.position.x, p.z - root.position.z);
      const reset =
        dt <= 0 || dt > 0.32 || travel > 14 * dt + 0.8 || Math.abs(root.position.y - p.y) > 7 || mounted;
      const follow = reset ? 1 : 1 - Math.exp(-dt * 14);
      const turn = p.yaw + root.rotation.y;
      // Use physical displacement for local and replicated poses alike. A
      // blocked player stops stepping even if the stick is still held.
      const speed = reset ? 0 : Math.min(travel / dt, 12);
      const lean = reset ? 0 : clamp(Math.atan2(sin(turn), cos(turn)) / dt, -5, 5);
      const pace = grounded ? Math.min(speed / 5.2, 1) : 0;
      weight += (pace - weight) * follow;
      sprint += ((grounded ? clamp((speed - 7.6) / 3.4, 0, 1) : 0) - sprint) * follow;
      bank += (lean * pace - bank) * follow;
      if (reset) {
        phase = 0;
        impact = 0;
        wakeTime = t + 0.5;
      }

      // Landing compression is visual only. It never writes back into p or
      // affects the height used for collision, interactions, or the camera.
      const landed = !reset && wasAir && grounded && fallSpeed > 1.8;
      if (landed) {
        impact = Math.min(1, fallSpeed * 0.105);
        landedAt = t;
        trails?.contact(p, 0, impact, speed);
      }
      const age = t - landedAt;
      const compression = age < 0.24 ? impact * sin((age / 0.24) * PI) * Math.exp(-age * 5) : 0;
      const cadence = 4.5 + Math.min(speed, 11) * 1.1;
      const oldPhase = phase;
      if (grounded && speed > 0.12) phase += dt * cadence * Math.min(speed / 1.8, 1);
      const beat = Math.floor(phase / PI);
      if (!landed && grounded && (beat !== Math.floor(oldPhase / PI) || (swimming && wakeTime <= t))) {
        trails?.contact(p, beat % 2 ? -1 : 1, 0, speed);
        wakeTime = t + 0.78;
      }
      flutter += dt * (5 + weight * 6 + sprint * 4);
      lastTime = t;
      wasAir = air;
      fallSpeed = -p.vy;
      root.position.set(p.x, p.y, p.z);
      root.rotation.set(flying ? -0.19 : 0, -p.yaw, flying ? p.bank || 0 : 0, 'YXZ');
      rig.update(mounted ? { flying: false } : p, t, moving);

      const stride = weight * sin(phase);
      const lift = clamp(p.vy / 8.6, -1, 1);
      const rise = flying
        ? 0
        : swimming
          ? 0.047 * sin(t * 4.2)
          : grounded
            ? weight * (0.099 * sin(phase) ** 2 - 0.065) - compression * 0.23
            : 0;
      const hip = 0.68 + rise;
      const tilt = swimming
        ? -0.31 * weight
        : air
          ? -0.1 * lift
          : -weight * 0.102 - sprint * 0.14 - compression * 0.19;
      const roll = -0.046 * bank + 0.043 * stride;
      torso.position.y = hip - sink;
      torso.rotation.set(mounted ? -0.19 : tilt, swimming ? 0.21 * stride : 0.09 * stride, roll);
      body.position.y = -0.68 + (mounted ? -0.018 : 0.018 * sin(t * 3) * (1 - weight));
      head.rotation.set(-tilt * 0.66, -0.09 * stride + 0.053 * sin(t * 1.6), -roll * 0.38);
      sprout.rotation.set(
        0.1 * sin(t * 3.7) + compression * 0.59,
        0,
        0.15 * cos(t * 4) + 0.116 * stride + bank * 0.04,
      );
      scarf.rotation.set(
        0.17 * sin(flutter) - 0.17 - 0.17 * weight + lift * 0.12,
        bank * 0.075 + weight * 0.34,
        0,
      );
      eyes.forEach((e) => (e.scale.y = sin(t * 1.58) > 0.993 ? 0.019 : 0.132));
      for (let i = 0; i < 2; i++) {
        const { thigh, shin, boot } = legs[i];
        const side = i ? 1 : -1;
        thigh.position.y = hip - sink;
        thigh.visible = !swimming;
        thigh.rotation.z = mounted ? side * 0.96 : 0;
        const arm = arms[i];
        arm.rotation.set(side * stride * (0.74 + sprint * 0.35), 0, side * (0.16 + 0.09 * sprint));
        if (grounded && !swimming) {
          plantFoot(legs[i], phase + (i ? 0 : PI), hip, speed, cadence, weight, sprint);
        } else {
          // A knee tucks on ascent, then extends to meet the ground.
          const knee = air ? 0.6 + lift * 0.32 : 0.36;
          const raise = i ? 1.13 + lift * 0.28 : -0.23 + lift * 0.24;
          thigh.rotation.x = mounted ? 0.68 : flying ? -0.43 + side * sin(t * 5) * 0.11 : raise;
          shin.rotation.x = -knee;
          boot.rotation.x = -0.11;
          if (mounted) arm.rotation.set(1.02, 0, side * 0.31);
          else if (swimming) {
            arm.rotation.set(-side * stride, 0, side * (1.14 + 0.38 * cos(phase) * weight));
          } else {
            arm.rotation.x = flying || p.glide ? 0.16 : -side * 0.48 * lift;
            arm.rotation.z = side * (flying ? 1.37 : p.glide ? 2.45 : 1.03 - 0.34 * lift);
          }
        }
      }
      if (p.wave && !mounted) arms[1].rotation.z = 2.57 + sin(t * 13) * 0.38;
      squirt.visible = !!p.armed;
      if (p.armed) {
        arms[1].rotation.x = 1.62;
        arms[1].rotation.z = 0.22;
        arms[0].rotation.x = 1.19;
      }
      pole.visible = !!p.cast;
      if (p.cast) {
        arms[1].rotation.x = 1.27;
        pole.rotation.x = -0.96;
        pole.position.y = -1.29;
        pole.position.z = -0.49;
      }
      sail.visible = !!p.glide;
      shade.visible = !mounted && !swimming && p.y - h < 20;
      if (shade.visible) {
        // Follow the slope underfoot, but keep the shadow flat on blocks,
        // floating islands, ice paths and the water surface.
        slope.set(0, 1, 0);
        if (h > 0.06 && Math.abs(floor(p.x, p.z) - h) < 0.05) {
          slope.x = clamp(floor(p.x - 0.5, p.z) - floor(p.x + 0.5, p.z), -1, 1);
          slope.z = clamp(floor(p.x, p.z - 0.5) - floor(p.x, p.z + 0.5), -1, 1);
        }
        shade.quaternion.setFromUnitVectors(forwardNormal, slope.normalize());
        shade.position.set(p.x, Math.max(h, 0.01) + 0.047, p.z);
        shade.scale.set(0.63 + compression * 0.15, 0.51 + compression * 0.098, 1);
        shade.material.opacity = 0.43 / (1 + Math.max(p.y - h, 0) * 0.7);
      }
    },
    destroy() {
      rig.destroy();
      scene.remove(root, shade);
      shade.geometry.dispose();
      shade.material.dispose();
    },
  };
}
export function lights(scene) {
  const sun = new T.DirectionalLight(0xffecc9, 2.58);
  sun.position.set(-7, 12, -6);
  const fill = new T.HemisphereLight(0xfff3dd, 0xb6d5f2, 1.99);
  scene.add(sun, fill);
  return (night) => {
    sun.intensity = 2.58 - night * 1.6;
    fill.intensity = 1.99 - night * 0.78;
  };
}

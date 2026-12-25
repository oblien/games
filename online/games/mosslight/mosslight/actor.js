import * as T from 'three';
import { wings } from './wings.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const palette = [0xff9f24, 0x28bfb1, 0xff658c, 0x7d80ff, 0xa9d72d, 0xf25a30, 0x24b7fa, 0xd975ed];
const mats = new Map(),
  shapes = new Map();
const { sin, cos, PI } = Math;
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
// vertex colours (and one more for the parts in the player's colour), so a traveller costs about fifteen draw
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
            const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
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
export function actor(scene, index) {
  const root = node(scene),
    body = node(root),
    head = node(body, 0, 1.56, 0);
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
    const leg = node(root, side * 0.184, 0.68, 0);
    part(leg, 0, -0.196, 0, 0.245, 0.434, 0.24, 0x263957, 'box');
    part(leg, 0, -0.411, 0, 0.229, 0.197, 0.233, bone, 'disc');
    part(leg, 0, -0.54, -0.055, 0.3, 0.294, 0.443, leather, 'box');
    part(leg, 0, -0.613, -0.055, 0.318, 0.116, 0.458, ink, 'box');
    part(leg, 0, -0.45, 0, 0.317, 0.103, 0.317, strap, 'disc');
    legs.push(leg);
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
  legs.forEach((leg, i) => bake(leg, 'leg' + i, tint));
  arms.forEach((arm, i) => bake(arm, 'arm' + i, tint, [pole]));
  bake(scarf, 'scarf', tint);
  bake(sprout, 'sprout', tint);
  bake(sail, 'sail', tint);
  bake(squirt, 'squirt', tint);
  const shade = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x1f2925,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  shade.visible = false;
  shade.rotation.x = -PI / 2;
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
  return {
    root,
    outfit,
    update(p, h, t, moving) {
      root.visible = !(p.vehicle >= 0);
      if (!root.visible) {
        shade.visible = false;
        rig.update(p, t, false);
        return;
      }
      root.position.set(p.x, p.y, p.z);
      root.rotation.set(p.flying ? -0.19 : 0, -p.yaw, p.flying ? p.bank || 0 : 0, 'YXZ');
      const mounted = p.dragon >= 0;
      rig.update(mounted ? { flying: false } : p, t, moving);
      const wave = p.wave;
      const swimming = p.y < -0.12;
      const stride = (moving ? 1 : 0) * sin(p.walk),
        air = !p.grounded;
      body.position.y =
        (swimming ? 0.015 : 0) + (moving ? 0.067 * Math.abs(sin(p.walk)) : 0.019 * sin(t * 3));
      body.rotation.z = p.flying ? 0 : 0.049 * stride;
      head.rotation.y = 0.118 * stride + 0.06 * sin(t * 1.6);
      sprout.rotation.z = 0.15 * cos(t * 4) + 0.11 * stride;
      scarf.rotation.x = 0.21 * sin(t * 5) - 0.17;
      eyes.forEach((e) => (e.scale.y = sin(t * 1.58) > 0.993 ? 0.019 : 0.132));
      legs.forEach((leg, i) => {
        const side = i ? 1 : -1;
        leg.rotation.x = p.flying
          ? -0.64 + stride * 0.16
          : air
            ? i
              ? 0.52
              : -0.78
            : stride * side * 0.798;
        leg.visible = !swimming;
        arms[i].rotation.x = air ? 0.16 : stride * -side * 0.71;
        arms[i].rotation.z =
          side * (p.flying ? 1.37 : p.glide ? 2.45 : air ? 1.13 : swimming ? 1.45 : 0.16);
      });
      if (wave) arms[1].rotation.z = 2.57 + sin(t * 13) * 0.38;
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
      if (mounted) {
        body.rotation.x = -0.19;
        body.position.y = -0.018;
        for (let i = 0; i < 2; i++) {
          legs[i].rotation.z = i ? 0.96 : -0.96;
          legs[i].rotation.x = 0.64;
          arms[i].rotation.set(1.02, 0, i ? 0.31 : -0.31);
        }
      } else {
        body.rotation.x = 0;
        legs[0].rotation.z = legs[1].rotation.z = 0;
      }
      shade.visible = !mounted;
      shade.position.set(p.x + 0.09, Math.max(h, 0.01) + 0.047, p.z + 0.085);
      shade.scale.set(0.54, 0.44, 1);
      shade.material.opacity = 0.39 / (1 + Math.max(p.y - h, 0) * 0.7);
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

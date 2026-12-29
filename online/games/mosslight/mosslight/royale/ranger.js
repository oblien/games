import * as T from 'three';
import { node, Batch, unlit } from './geometry.js';
import { guns, gunOf } from './combat.js';

const dark = 0x202c38,
  steel = 0x40525c,
  boot = 0x613e2c,
  brass = 0xfcc261,
  leather = 0x9e5e30;
const uniforms = [
  0x487255, 0x236aa4, 0xab4430, 0x8e539f, 0x227e73, 0xd18d37, 0x415384, 0xbd5136, 0x7d8637, 0x803944,
  0x216d84, 0x916d52,
];
const gunModels = [];
export function weapon(id) {
  if (gunModels[id]) return gunModels[id].clone();
  const c = guns[id].color,
    b = new Batch(),
    pistol = id === 1,
    rifle = id >= 4,
    short = id === 2;
  const len = [0.71, 0.29, 0.5, 0.75, 1.08, 0.87][id];
  const obj = node(new T.Group());
  b.round(0, 0, -0.076, 0.164, 0.174, pistol ? 0.39 : 0.49, dark);
  b.round(0, -0.145, 0.037, 0.103, 0.25, 0.13, boot, -0.22);
  b.box(0, 0.081, -0.1, 0.148, 0.037, 0.424, steel);
  b.box(0, -0.054, -0.082, 0.175, 0.038, 0.39, c);
  if (!pistol) {
    b.box(0, 0, 0.259, 0.097, 0.097, 0.29, steel);
    b.round(0, -0.053, 0.397, 0.128, 0.187, 0.246, dark);
    b.box(0, -0.056, 0.51, 0.144, 0.22, 0.045, 0x131823);
    b.box(0, 0.033, 0.41, 0.13, 0.034, 0.15, c);
    if (id !== 3) {
      b.round(0, -0.179, -0.169, 0.119, short ? 0.36 : 0.27, 0.158, steel, 0.14);
      b.box(0, short ? -0.329 : -0.29, -0.19, 0.137, 0.055, 0.169, c, 0.14);
    }
    b.cone(0, 0.021, -len * 0.59 - 0.147, 0.045, 0.045, len * 0.77, dark, 10, Math.PI / 2);
    b.round(0, 0, -0.33, 0.167, 0.147, id === 4 ? 0.28 : 0.317, id === 3 ? boot : c);
    for (let i = 0; i < 4; i++) b.box(0, 0.022, -0.31 - i * 0.045, 0.173, 0.055, 0.017, dark);
    b.box(0, 0.104, -0.354, 0.02, 0.092, 0.03, iron());
    if (id === 3) b.cone(0, -0.052, -0.507, 0.039, 0.039, 0.395, iron(), 8, Math.PI / 2);
    if (rifle) {
      b.box(0, 0.107, -0.048, 0.078, 0.104, 0.18, steel);
      b.cone(0, 0.182, -0.056, 0.062, 0.063, 0.382, dark, 12, Math.PI / 2);
      for (const z of [0.115, -0.25]) b.cone(0, 0.182, z, 0.087, 0.087, 0.093, steel, 12, Math.PI / 2);
      b.cone(0, 0.182, 0.166, 0.064, 0.064, 0.015, 0x3f918f, 12, Math.PI / 2);
    } else {
      for (let i of [-1, 1]) b.box(i * 0.054, 0.14, -0.066, 0.022, 0.111, 0.063, dark);
      b.box(0, 0.193, -0.066, 0.124, 0.026, 0.067, steel);
      b.box(0, 0.122, -0.072, 0.022, 0.022, 0.041, 0xff3f15);
    }
  }
  b.cone(0, 0.025, -len, 0.064, 0.06, 0.133, dark, 10, Math.PI / 2);
  b.cone(0, 0.025, -len + 0.036, 0.066, 0.066, 0.047, c, 10, Math.PI / 2);
  b.mount(obj);
  obj.userData.tip = -len - 0.07;
  gunModels[id] = obj;
  return obj.clone();
}
function iron() {
  return 0x364650;
}

function build(index) {
  const color = uniforms[index],
    root = new T.Group(),
    body = node(root),
    top = node(body, 0, 0.76, 0);
  const b = new Batch(),
    a = new Batch(),
    face = new Batch(),
    kit = new Batch();
  const head = node(top, 0, 0.929, -0.014);
  // Sprout helmet, bands, ear cups and luminous eyes.
  a.ball(0, 0.014, 0, 0.916, 0.865, 0.908, 0x192a32);
  a.ball(0, 0.012, -0.124, 0.889, 0.64, 0.741, 0x121e2a);
  a.cone(0, 0.075, 0, 0.505, 0.493, 0.16, color, 20);
  for (let i = 0; i < 5; i++) {
    const radius = (t) => 0.494 * Math.sqrt(1 - t * t);
    a.cone(0, 0.19 + i * 0.069, 0, radius(i * 0.2), radius((i + 1) * 0.2), 0.075, color, 20);
  }
  for (let i = -6; i <= 6; i++) {
    let t = i * 0.231;
    a.box(0, 0.131 + 0.389 * Math.cos(t), Math.sin(t) * 0.5, 0.117, 0.037, 0.122, 0xffedad, t);
  }
  a.cone(0, 0.008, 0, 0.508, 0.513, 0.046, 0x314340, 20);
  a.box(0, -0.005, -0.421, 0.58, 0.058, 0.286, color);
  for (let k of [-1, 1]) {
    a.round(k * 0.445, -0.097, 0, 0.133, 0.272, 0.24, dark);
    a.round(k * 0.507, -0.074, 0.016, 0.083, 0.192, 0.197, color);
    a.box(k * 0.51, -0.066, 0.123, 0.048, 0.045, 0.024, brass);
    face.round(k * 0.151, -0.122, -0.465, 0.084, 0.173, 0.066, 0xffdd66);
    a.ball(k * 0.117, 0.626, 0, 0.308, 0.085, 0.157, k < 0 ? 0x87ce27 : 0xb5e92c, 0, 0, k * 0.46);
  }
  a.cone(0, 0.561, 0, 0.018, 0.014, 0.132, 0x63962f);
  a.mount(head);
  face.mount(head, unlit);
  const cloth = index === 0 ? 0x19555b : color;
  b.round(0, 0.271, 0, 0.666, 0.645, 0.477, cloth);
  b.round(0, 0.047, 0, 0.62, 0.204, 0.47, 0x443f31);
  for (const k of [-1, 1]) {
    b.round(0.223 * k, 0.044, -0.23, 0.174, 0.155, 0.092, leather);
    b.round(k * 0.216, 0.36, -0.227, 0.109, 0.474, 0.068, 0x5c4331, 0, 0, k * 0.15);
    b.round(k * 0.215, 0.293, -0.263, 0.132, 0.1, 0.047, 0xb09466);
  }
  b.round(0, 0.594, -0.025, 0.742, 0.229, 0.652, 0xf06512);
  b.round(0, 0.648, -0.018, 0.728, 0.158, 0.674, 0xff8a1f, 0.02, 0, 0.07);
  b.round(0, 0.055, -0.26, 0.162, 0.09, 0.04, brass);
  b.mount(top);
  const scarf = node(top, -0.28, 0.576, 0.17);
  new Batch()
    .round(-0.17, -0.036, 0.15, 0.46, 0.115, 0.194, 0xe8520a, 0, 0.59, 0.19)
    .round(-0.392, -0.032, 0.245, 0.224, 0.117, 0.195, 0xff7c18, 0, 0.14, -0.39)
    .mount(scarf);
  kit.round(0, 0.295, 0.319, 0.597, 0.61, 0.387, 0x724129);
  kit.round(0, 0.38, 0.392, 0.57, 0.386, 0.301, 0xbd7c3c);
  kit.round(0, 0.207, 0.456, 0.443, 0.252, 0.237, 0xb56d33);
  kit.round(0, 0.299, 0.496, 0.471, 0.106, 0.196, 0xe19643);
  for (const k of [-1, 1]) {
    kit.round(k * 0.191, 0.415, 0.543, 0.066, 0.258, 0.042, 0x4d3023);
    kit.box(k * 0.191, 0.358, 0.57, 0.078, 0.059, 0.044, brass);
    kit.round(k * 0.318, 0.274, 0.32, 0.11, 0.271, 0.204, leather);
  }
  kit.box(0, 0.265, 0.61, 0.153, 0.083, 0.034, 0xe6b670);
  kit.mount(top);
  const arms = node(top, 0, 0.386, -0.04),
    legs = [];
  for (let k of [-1, 1]) {
    const l = node(body, 0.17 * k, 0.82, 0.005);
    legs.push(l);
    const pants = new Batch();
    pants.round(0, -0.203, 0, 0.277, 0.426, 0.321, 0x695a40);
    pants.round(0, -0.456, 0, 0.241, 0.287, 0.28, 0x514b37);
    pants.round(k * 0.118, -0.183, 0, 0.087, 0.216, 0.233, 0x84724e);
    pants.round(0, -0.406, -0.114, 0.246, 0.209, 0.118, dark);
    pants.round(0, -0.653, -0.055, 0.279, 0.264, 0.415, boot);
    pants.round(0, -0.763, -0.063, 0.284, 0.096, 0.441, 0x322d29);
    pants.mount(l);
  }
  const sleeve = new Batch();
  sleeve.round(0.364, -0.07, 0.049, 0.223, 0.348, 0.236, cloth, 0.38);
  sleeve.round(0.356, -0.21, -0.105, 0.18, 0.188, 0.343, cloth, -0.36);
  sleeve.round(0.334, -0.143, -0.296, 0.171, 0.194, 0.181, boot);
  sleeve.round(-0.354, -0.071, -0.178, 0.224, 0.224, 0.48, cloth, -0.41);
  sleeve.round(-0.072, -0.194, -0.472, 0.194, 0.193, 0.714, cloth, 0.08, -0.956);
  sleeve.round(0.212, -0.116, -0.654, 0.201, 0.18, 0.163, boot);
  sleeve.mount(arms);
  const chute = node(root, 0, 2.1, 0),
    silk = new Batch();
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.242,
      x = 3.12 * Math.sin(a),
      y = 1.28 + 2.55 * Math.cos(a);
    silk.ball(
      x,
      y,
      0,
      1.21,
      0.99,
      3.35,
      Math.abs(j) === 3 ? cream : Math.abs(j) === 2 ? 0xf67425 : color,
      0,
      0,
      -a,
    );
    if (j % 2 === 0)
      for (let k of [-1, 1])
        silk.beam([x, y - 0.25, k * 1.14], [Math.sign(j) * 0.34, -0.88, 0], 0.024, 0x3f4945);
  }
  silk.mount(chute);
  return { root, body, top, head, arms, legs, scarf, chute };
}
const cream = 0xffefcf;
export function ranger(parent, index) {
  const r = build(index);
  parent.add(r.root);
  let step = 0,
    last = 0,
    gun = null,
    id = -1;
  const muzzle = new T.Vector3();
  return {
    ...r,
    update(p, dt, t, kick, first) {
      const next = p.bag[p.slot].id;
      if (id !== next) {
        if (gun) r.arms.remove(gun);
        id = next;
        gun = weapon(id);
        gun.scale.setScalar(1.19);
        r.arms.add(gun);
      }
      step += dt * (p.fast ? 14 : p.crouch ? 7 : 10);
      const stride = p.move ? Math.sin(step) : 0;
      r.root.position.set(p.x, p.y, p.z);
      r.root.rotation.y = -p.yaw;
      r.root.visible = !first && p.hp > 0;
      r.chute.visible = p.chute;
      r.chute.rotation.z = p.chute ? 0.064 * Math.sin(t * 2) : 0;
      r.body.position.y =
        (p.crouch ? -0.335 : 0) + (p.move ? 0.061 * Math.abs(stride) : 0.012 * Math.sin(3 * t));
      r.body.scale.y = p.crouch ? 0.897 : 1;
      r.top.rotation.x = p.fast ? -0.22 : -0.047;
      r.top.rotation.z = stride * 0.06;
      r.head.rotation.x = p.pitch * 0.56 + 0.07;
      r.scarf.rotation.z = Math.sin(t * 8) * 0.16;
      for (let k = 0; k < 2; k++) {
        const sign = k === 0 ? -1 : 1;
        r.legs[k].rotation.x = p.chute
          ? 0.48 * sign + 0.32
          : !p.grounded
            ? 0.55 * sign
            : p.crouch
              ? 0.91 + stride * 0.25 * sign
              : stride * (p.fast ? 0.9 : 0.65) * sign;
        r.legs[k].rotation.z = p.crouch ? sign * 0.35 : sign * 0.037;
      }
      const reloading = p.reload > 0 ? Math.sin((Math.PI * p.reload) / gunOf(p).load) : 0;
      last += (Number(p.fast || p.chute || p.heal > 0) - last) * (1 - Math.exp(-dt * 12));
      r.arms.rotation.x = (p.pitch + 0.11) * (1 - last) - last * 0.53 + kick * 0.22 + reloading * 0.47;
      r.arms.rotation.z = -reloading * 0.9;
      gun.position.set(0.301, -0.008, -0.37 + kick * 0.11);
    },
    tip() {
      return gun.localToWorld(muzzle.set(0, 0.025, gun.userData.tip)).clone();
    },
  };
}

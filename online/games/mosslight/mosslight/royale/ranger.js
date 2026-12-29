import * as T from 'three';
import { thorn } from './thorn.js';
import { plantFoot } from '../gait.js';
import { clamp } from './map.js';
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
// The low-detail mesh lives on the same articulated skeleton. Distances
// are scaled by the lens, so a scoped target still uses the full model.
// Weapon clones share the pair of meshes but can switch independently.
const detailPairs = new WeakMap();
class RangerBatch extends Batch {
  simple = new Batch();
  add(id, ...args) {
    const short =
      id === 'round'
        ? 'box'
        : id.startsWith('sphere:')
          ? 'sphere:6'
          : id.startsWith('cyl:')
            ? id.replace(/^cyl:\d+:/, 'cyl:6:')
            : id;
    this.simple.add(short, ...args);
    return super.add(id, ...args);
  }
  mount(parent, mat) {
    const mesh = super.mount(parent, mat);
    const pair = [mesh.geometry, this.simple.geometry()];
    for (const g of pair) detailPairs.set(g, pair);
    return mesh;
  }
}
export function rangerDetail(root, low) {
  root.traverse((obj) => {
    const pair = detailPairs.get(obj.geometry);
    if (pair) obj.geometry = pair[+low];
  });
}
const gunModels = [];
export function weapon(id) {
  if (gunModels[id]) return gunModels[id].clone();
  const c = guns[id].color,
    b = new RangerBatch(),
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
      for (let i of [-1, 1]) b.box(i * 0.059, 0.147, -0.066, 0.012, 0.119, 0.045, dark);
      b.box(0, 0.205, -0.066, 0.13, 0.012, 0.045, steel);
      b.box(0, 0.122, -0.072, 0.011, 0.013, 0.019, 0xff3f15);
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
  const b = new RangerBatch(),
    a = new RangerBatch(),
    face = new RangerBatch(),
    kit = new RangerBatch();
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
  new RangerBatch()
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
    const pivot = node(body, 0.17 * k, 0.82, 0.005);
    const thigh = node(pivot),
      shin = node(thigh, 0, -0.34, 0),
      ankle = node(shin, 0, -0.34, 0);
    legs.push({ pivot, thigh, shin, boot: ankle });
    const pants = new RangerBatch();
    pants.round(0, -0.158, 0, 0.277, 0.378, 0.321, 0x695a40);
    pants.round(k * 0.118, -0.167, 0, 0.087, 0.216, 0.233, 0x84724e);
    pants.mount(thigh);
    new RangerBatch()
      .round(0, -0.148, 0, 0.241, 0.372, 0.28, 0x514b37)
      .round(0, -0.033, -0.114, 0.246, 0.209, 0.118, dark)
      .mount(shin);
    new RangerBatch()
      .round(0, 0.027, -0.055, 0.279, 0.264, 0.415, boot)
      .round(0, -0.083, -0.063, 0.284, 0.096, 0.441, 0x322d29)
      .mount(ankle);
  }
  const sleeve = new RangerBatch();
  sleeve.round(0.364, -0.07, 0.049, 0.223, 0.348, 0.236, cloth, 0.38);
  sleeve.round(0.356, -0.21, -0.105, 0.18, 0.188, 0.343, cloth, -0.36);
  sleeve.round(0.334, -0.143, -0.296, 0.171, 0.194, 0.181, boot);
  sleeve.round(-0.354, -0.071, -0.178, 0.224, 0.224, 0.48, cloth, -0.41);
  sleeve.round(-0.072, -0.194, -0.472, 0.194, 0.193, 0.714, cloth, 0.08, -0.956);
  sleeve.round(0.212, -0.116, -0.654, 0.201, 0.18, 0.163, boot);
  sleeve.mount(arms);
  const chute = node(root, 0, 2.1, 0),
    silk = new RangerBatch();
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
  const blade = thorn(r.arms);
  let simple = false;
  let step = 0,
    pace = 0,
    angle = 0,
    low = 0,
    slide = 0,
    impact = 0,
    fall = 0,
    canopy = 0,
    seeded = false,
    bank = 0,
    reach = 0,
    last = 0,
    gun = null,
    id = -1;
  const muzzle = new T.Vector3();
  return {
    ...r,
    update(p, dt, t, kick, first, distant = false) {
      const next = p.bag[p.slot].id;
      if (id !== next) {
        if (gun) r.arms.remove(gun);
        id = next;
        gun = weapon(id);
        gun.scale.setScalar(1.19);
        r.arms.add(gun);
        if (simple) rangerDetail(gun, true);
      }
      if (simple !== distant) {
        simple = distant;
        rangerDetail(r.root, simple);
      }
      const { sin, cos, exp, min, hypot } = Math;
      const ride = p.mount >= 0,
        wing = p.chute || p.glide;
      const speed = hypot(p.vx || 0, p.vz || 0);
      // A classic guest only receives movement flags and pose corrections.
      const strideSpeed = speed > 0.02 ? min(speed, 13) : p.move ? (p.fast ? 9 : p.crouch ? 3 : 5.7) : 0;
      const strafe = p.vx * cos(p.yaw) + p.vz * sin(p.yaw) || 0;
      const forward = p.vx * sin(p.yaw) - p.vz * cos(p.yaw) || 0;
      const backwards = forward < -0.55 && Math.abs(strafe) < -forward * 1.75;
      const facing = Math.atan2(backwards ? -strafe : strafe, Math.abs(forward));
      const reset = !seeded || dt > 0.26 || hypot(p.x - r.root.position.x, p.z - r.root.position.z) > 6;
      seeded = true;
      const follow = reset ? 1 : 1 - exp(-dt * 17.5);
      const sprint = Number(!!p.fast),
        grounded = p.grounded && !ride;
      reach += ((p.mantle ? min(1, p.mantle * 8) : 0) - reach) * follow;
      slide += (Number(!!p.slide) - slide) * follow;
      low += (Number(!!p.crouch) - low) * follow;
      pace += ((grounded ? min(strideSpeed / 3.6, 1) : 0) - pace) * follow;
      angle += ((grounded && speed > 0.7 ? clamp(facing, -1.23, 1.23) : 0) - angle) * follow;
      bank += (clamp(strafe * 0.022, -0.19, 0.19) - bank) * follow;
      if (reset) impact = 0;
      else if (grounded && fall > 2) impact = min(0.165, fall * 0.0115);
      else impact *= exp(-dt * 14);
      fall = ride || grounded ? 0 : -p.vy;
      const cadence = (5.18 + min(11, strideSpeed) * 1.12) * min(1, strideSpeed / 1.82);
      if (grounded) step += cadence * dt * (backwards ? -1 : 1);
      const active = pace * (1 - slide);
      const stride = sin(step) * active;
      const rise = active * (0.086 * sin(step) ** 2 - 0.075);
      r.root.position.set(p.x, p.y, p.z);
      r.root.rotation.set(0, -p.yaw, 0);
      r.root.visible = !first && p.hp > 0;
      gun.visible = !ride && !p.cut;
      const swing = blade(p.cut, p.pitch);
      // Collapse the canopy over the landing spring instead of removing
      // the entire silhouette in the frame that foot contact occurs.
      const silk = p.chute ? 1 : wing ? 0.64 : 0;
      canopy += (silk - canopy) * (reset ? 1 : 1 - exp(-dt * (wing ? 16 : 9)));
      r.chute.visible = canopy > 0.025 && !ride;
      r.chute.scale.set(canopy, canopy * (0.45 + 0.55 * canopy), canopy);
      r.chute.rotation.x = -0.87 * (1 - canopy);
      r.chute.rotation.z = canopy * (0.064 * sin(t * 2) - bank);
      r.body.position.y = ride ? -0.64 : rise - impact - 0.33 * low - 0.14 * slide;
      r.body.scale.y = 1 - 0.103 * low - 0.048 * slide;
      const tilt = ride
        ? -0.36
        : slide * 0.44 - 0.042 - 0.16 * sprint - 0.08 * low - impact + 0.037 * kick - 0.45 * reach;
      r.top.rotation.set(
        tilt,
        ride ? 0 : 0.083 * stride - 0.16 * angle,
        ride ? 0 : stride * 0.049 - bank - 0.24 * slide,
      );
      r.head.rotation.set(p.pitch * 0.61 - tilt * 0.73, -r.top.rotation.y * 0.82, -r.top.rotation.z * 0.72);
      r.scarf.rotation.z = sin(t * (7 + 5 * pace)) * 0.17 + stride * 0.16;
      r.scarf.rotation.y = bank * 0.97 - 0.33 * pace - 0.44 * slide;
      const hip = 0.82 + r.body.position.y / r.body.scale.y;
      for (let k = 0; k < 2; k++) {
        const leg = r.legs[k],
          { pivot, thigh, shin, boot } = leg;
        const sign = k ? 1 : -1;
        pivot.rotation.y = -angle;
        pivot.rotation.z = sign * (ride ? 0.91 : 0.037 + low * 0.1 + slide * 0.11);
        if (grounded) {
          // Keep the ankle on the deck even when the body absorbs a landing.
          plantFoot(leg, step + (k ? 0 : Math.PI), hip, strideSpeed, cadence, active, sprint, 0.68, 0.131);
          if (slide > 0.001) {
            thigh.rotation.x += ((k ? 1.57 : 1.88) - thigh.rotation.x) * slide;
            shin.rotation.x += ((k ? -0.62 : -2.22) - shin.rotation.x) * slide;
            boot.rotation.x += ((k ? -0.3 : 0.27) - boot.rotation.x) * slide;
          }
        } else {
          const lift = clamp(p.vy / 8, -1, 1);
          thigh.rotation.x = ride
            ? 0.61
            : wing
              ? 0.62 + 0.37 * sign + 0.05 * sin(5 * t)
              : k
                ? 1.04 + lift * 0.36
                : -0.18 + lift * 0.21;
          shin.rotation.x = ride ? -0.79 : wing ? -0.75 : -0.81 - 0.32 * lift;
          thigh.rotation.x += reach * (k ? 0.29 : 0.74);
          shin.rotation.x -= reach * (k ? 0.72 : 0.52);
          boot.rotation.x = ride ? 0.15 : -0.08;
        }
      }
      const reloading = p.reload > 0 ? Math.sin((Math.PI * p.reload) / gunOf(p).load) : 0;
      last += (Number(ride || p.fast || wing || p.heal > 0) - last) * (1 - Math.exp(-dt * 12));
      r.arms.rotation.x =
        (p.pitch + 0.065 - tilt) * (1 - last) -
        last * 0.53 +
        kick * 0.155 +
        reloading * 0.47 +
        reach * 1.28;
      r.arms.rotation.y = -r.top.rotation.y - 0.06 * reloading;
      r.arms.position.z = -0.04 + kick * 0.063;
      r.arms.rotation.z = -reloading * 0.9 - 0.38 * reach;
      if (p.cut) {
        r.arms.rotation.set(
          p.pitch * 0.7 + 0.076 - swing * 0.24,
          swing * 1.35 + 0.09,
          0.08 + swing * 0.44,
          'YXZ',
        );
        r.top.rotation.y += swing * 0.33;
        r.top.rotation.x -= 0.21 * (1 - Math.abs(swing));
      }
      gun.position.set(0.301, -0.008, -0.37 + kick * 0.11);
    },
    tip() {
      return gun.localToWorld(muzzle.set(0, 0.025, gun.userData.tip)).clone();
    },
  };
}

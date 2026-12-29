import * as T from 'three';
import { Batch, blend, tint } from './mesh.js';
import { dragons } from './dragon-lands.js';
import { clamp } from './island.js';

const { sin, cos, PI, max, min, abs } = Math;
const ivory = 0xffefbd,
  gold = 0xffb64a,
  ink = 0x291e34,
  leather = 0x612c2a;
const sides = [-1, 1];
const even = () => 0.52;

// Elliptical sections run from the snout towards the tail. Faceted underbelly
// plates and darker side panels keep the silhouette readable in backlight.
function loft(b, sections, color, belly, back, n = 12) {
  let prev;
  for (const [z, y, w, h] of sections) {
    const ring = Array.from({ length: n }, (_, i) => [
      w * sin((i * 2 * PI) / n),
      y + h * cos((i * 2 * PI) / n),
      z,
    ]);
    if (prev)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          k = cos(((i + 0.5) * 2 * PI) / n);
        const c = k < -0.47 ? belly : k > 0.8 ? back : color;
        b.quad(prev[i], prev[j], ring[j], ring[i], tint(c, 0.87 + 0.13 * k), tint(c, 1 + 0.11 * k), c, c);
      }
    prev = ring;
  }
}
function spine(b, x, y, z, h, w, c) {
  const l = [x - w, y, z - 0.19],
    r = [x + w, y, z - 0.19],
    rear = [x, y - 0.05, z + 0.36],
    tip = [x, y + h, z + h * 0.5];
  b.tri(l, r, tip, tint(c, 0.73), c, c);
  b.tri(l, tip, rear, c, c, tint(c, 0.65));
  b.tri(r, tip, rear, tint(c, 0.66), c, tint(c, 0.82));
}
function horn(b, a, m, z, r, c) {
  b.pole(a, m, r, r * 0.68, tint(c, 0.72), 7);
  b.pole(m, z, r * 0.7, 0.009, c, 7);
}
function head(root, paint, d, id) {
  const skull = new T.Group();
  root.add(skull);
  skull.position.set(0, 1.52, -3.23);
  const b = new Batch(),
    lit = new Batch(),
    lower = new Batch();
  loft(
    b,
    [
      [-2.07, -0.24, 0.01, 0.01],
      [-1.95, -0.2, 0.39, 0.2],
      [-1.68, -0.14, 0.55, 0.3],
      [-1.2, -0.12, 0.52, 0.25],
      [-0.65, 0.012, 0.74, 0.54],
      [-0.16, 0.06, 0.81, 0.65],
      [0.4, 0.02, 0.66, 0.54],
      [0.7, 0, 0.06, 0.1],
    ],
    d.body,
    d.belly,
    d.body,
  );
  loft(
    lower,
    [
      [-1.89, -0.38, 0.04, 0.05],
      [-1.7, -0.43, 0.44, 0.155],
      [-1.15, -0.44, 0.478, 0.16],
      [-0.49, -0.41, 0.626, 0.23],
      [0.25, -0.32, 0.23, 0.09],
    ],
    d.belly,
    d.belly,
    0x522138,
  );
  lower.box(0, -0.282, -1.136, 0.68, 0.068, 1.14, 0xbf4245);
  const eyes = [];
  for (const s of sides) {
    // Flared bony cheeks, a ridged upper brow and a pair of curving horns.
    b.clump(s * 0.6, -0.076, -0.26, 0.282, 0.346, 0.69, d.body, even);
    b.pole([s * 0.43, 0.24, -1.07], [s * 0.842, 0.441, 0.093], 0.138, 0.19, d.back);
    b.pole([s * 0.51, 0.31, -0.96], [s * 0.782, 0.49, -0.1], 0.066, 0.12, d.tip);
    b.clump(s * 0.31, 0.082, -1.68, 0.112, 0.076, 0.146, ink, even);
    b.pole([s * 0.28, 0.004, -1.86], [s * 0.39, 0.153, -1.66], 0.078, 0.055, d.back);
    b.pole([s * 0.462, -0.338, -1.76], [s * 0.536, -0.312, -1.03], 0.035, 0.051, ink);
    for (let j = 0; j < 4; j++)
      b.pole(
        [s * (0.426 + j * 0.029), -0.343, -1.68 + j * 0.229],
        [s * (0.458 + j * 0.025), -0.45 - (j % 3 === 0 ? 0.146 : 0), -1.664 + j * 0.229],
        0.066,
        0.007,
        ivory,
      );
    const iris = new Batch();
    iris.clump(0, 0, 0, 0.108, 0.174, 0.298, ink, even);
    iris.clump(
      s * 0.044,
      0.008,
      -0.027,
      0.1,
      0.132,
      0.224,
      id === 0 ? 0xffdc46 : id === 1 ? 0x97fffe : 0xffae33,
      even,
    );
    iris.clump(s * 0.128, 0, -0.062, 0.034, 0.121, 0.046, ink, even);
    iris.clump(s * 0.14, 0.065, -0.122, 0.027, 0.039, 0.037, ivory, even);
    const eye = iris.mount(skull, paint.flat);
    eye.position.set(s * 0.703, 0.126, -0.606);
    eye.rotation.y = -s * 0.36;
    eye.rotation.x = -0.19;
    eyes.push(eye);
    horn(
      b,
      [s * 0.41, 0.33, -0.03],
      [s * 0.71, 0.81, 0.5],
      [s * (id === 2 ? 1.38 : 0.82), id === 1 ? 1.76 : 1.26, id === 0 ? 1.56 : 1.26],
      0.234,
      d.tip,
    );
    if (id !== 0) {
      horn(b, [s * 0.67, 0.85, 0.58], [s * 1.03, 1.04, 0.68], [s * 1.42, 1.67, 0.76], 0.117, d.tip);
      if (id === 1) b.pole([s * 0.58, 0.49, 0.08], [s * 0.54, 1.29, 0.34], 0.155, 0.018, 0xaefbff, 5);
    }
    for (let k = 0; k < 3; k++) {
      const c = k === 1 ? d.belly : d.back;
      horn(
        b,
        [s * 0.632, 0.235 - k * 0.237, -0.04],
        [s * 1.03, 0.453 - k * 0.39, 0.46],
        [s * (1.46 - 0.18 * k), 0.7 - k * 0.62, 1.04],
        0.158,
        c,
      );
    }
    if (id === 2) {
      let prev = [s * 0.45, -0.08, -1.64];
      for (let i = 1; i <= 9; i++) {
        const point = [s * (0.46 + sin(i * 0.28) * 0.88), -0.086 - 0.6 * sin(i * 0.36), -1.7 + i * 0.339];
        b.pole(prev, point, 0.04, 0.036, gold, 5);
        prev = point;
      }
    }
    lower.pole([s * 0.38, -0.54, -1.33], [s * 0.324, -0.84, -0.93], 0.088, 0.01, d.tip);
  }
  for (let k = 0; k < 3; k++)
    spine(b, 0, 0.49 + k * 0.063, -0.637 + k * 0.38, 0.24 + k * 0.128, 0.155, k === 0 ? d.tip : d.back);
  lit.clump(0, 0.515, -0.71, 0.12, 0.126, 0.184, d.glow, even, 5);
  b.mount(skull, paint.solid);
  lit.mount(skull, paint.flat);
  const jaw = lower.mount(skull, paint.solid);
  const mouth = new T.Object3D();
  mouth.position.set(0, -0.538, -1.96);
  skull.add(mouth);
  return { skull, jaw, eyes, mouth };
}

function torso(root, paint, d) {
  const b = new Batch();
  loft(
    b,
    [
      [-2, 0.12, 0.36, 0.38],
      [-1.46, 0.05, 0.97, 1.02],
      [-0.98, 0.02, 1.21, 1.16],
      [0, 0, 1.03, 0.95],
      [0.94, 0.04, 1.09, 0.93],
      [1.84, 0.01, 0.838, 0.76],
      [2.5, 0, 0.623, 0.545],
    ],
    d.body,
    d.belly,
    d.back,
  );
  loft(
    b,
    [
      [-3.73, 1.52, 0.47, 0.41],
      [-3.08, 1.53, 0.506, 0.568],
      [-2.66, 1.16, 0.537, 0.685],
      [-2.3, 0.77, 0.621, 0.744],
      [-1.68, 0.426, 0.789, 0.823],
      [-1.15, 0.18, 0.84, 0.83],
    ],
    d.body,
    d.belly,
    d.back,
  );
  for (let j = 0; j < 6; j++) {
    const k = j / 5;
    spine(b, 0, 2.025 - 0.98 * k, -2.97 + k * 1.81, 0.51 - 0.29 * k, 0.15, d.tip);
    for (const s of sides) {
      const x = s * (0.466 + 0.351 * k),
        y = 1.44 - 1.06 * k,
        z = -3.04 + 1.7 * k;
      b.pole([x, y, z], [x + s * 0.37, y + 0.313, z + 0.483], 0.17, 0.017, j % 2 ? d.back : d.wing);
    }
  }
  // Leather seat and barding with brass fittings.
  b.clump(0, 0.912, 0.211, 0.774, 0.269, 0.814, leather, even, 10);
  for (const side of sides) {
    for (const z of [-0.26, 0.704]) {
      b.pole([side * 0.36, 1, z], [side * 1.07, 0.35, z], 0.085, 0.094, leather, 6);
      b.pole([side * 1.07, 0.35, z], [side * 0.87, -0.57, z], 0.095, 0.098, leather, 6);
      b.box(side * 1.106, 0.227, z, 0.086, 0.16, 0.226, gold);
    }
    b.pole([side * 0.415, 1.085, -0.33], [side * 0.414, 1.33, -0.37], 0.081, 0.061, gold);
    for (let i = 0; i < 5; i++) {
      const z = 0.81 + i * 0.315,
        y = 0.633 - 0.091 * i,
        x = side * (0.91 - i * 0.062);
      b.tri(
        [x, y, z],
        [x + side * 0.155, y - 0.498, z + 0.42],
        [x, y - 0.08, z + 0.45],
        d.wing,
        d.back,
        d.tip,
      );
    }
  }
  for (let j = 0; j < 3; j++) spine(b, 0, 0.84 - 0.14 * j, 1.37 + 0.415 * j, 0.426, 0.132, d.tip);
  b.mount(root, paint.solid);
}

function wings(root, paint, d, id) {
  const b = new Batch();
  // A bat wing has an elbow, a wrist and long fingers. The trailing edge
  // scallops inwards between the fingers. Both skins share a single draw.
  for (const s of sides) {
    const wrist = [4.24 * s, 1.67, -1.84],
      elbow = [2.6 * s, 0.7, -0.184],
      joint = [0.747 * s, 0.63, -0.95];
    const ribs = [
      [8.99, 0.64, 0.06],
      [8.46, 0.092, 2.38],
      [7.01, -0.14, 3.83],
      [5.16, -0.19, 4.76],
      [3.16, -0.08, 4.23],
      [0.62, 0.26, 2.46],
    ].map(([x, y, z]) => [x * s, y, z]);
    const point = (a, c, k, bulge = 0) => [
      a[0] + (c[0] - a[0]) * k,
      a[1] + (c[1] - a[1]) * k + bulge,
      a[2] + (c[2] - a[2]) * k,
    ];
    for (let i = 0; i < ribs.length - 1; i++) {
      const l = ribs[i],
        r = ribs[i + 1];
      const bend = point(wrist, point(l, r, 0.5), 0.78, -0.165);
      for (const [a, c] of [
        [l, bend],
        [bend, r],
      ]) {
        const u = point(wrist, a, 0.68, 0.069),
          v = point(wrist, c, 0.68, 0.069);
        b.tri(wrist, u, v, d.back, d.wing, d.wing);
        b.quad(u, v, c, a, d.wing, d.wing, blend(d.tip, d.wing, 0.4), d.tip);
        const u2 = point(wrist, a, 0.845),
          v2 = point(wrist, c, 0.845);
        b.tri(
          point(u2, a, 0.29, 0.089),
          point(v2, c, 0.3, 0.089),
          point(wrist, point(u2, v2, 0.5), 0.78, 0.145),
          d.back,
          d.back,
          d.wing,
        );
      }
      const end = l;
      b.pole(wrist, end, i === 0 ? 0.146 : 0.075, 0.047, d.back, 5);
      b.pole(end, [end[0] + s * (0.22 - i * 0.05), end[1] - 0.12, end[2] + 0.32], 0.081, 0.002, d.tip, 5);
    }
    b.tri(joint, elbow, wrist, d.body, d.wing, d.back);
    b.tri(wrist, elbow, ribs[5], d.back, d.wing, d.wing);
    b.tri(joint, elbow, ribs[5], d.body, d.wing, d.body);
    b.pole(joint, elbow, 0.314, 0.242, d.body);
    b.pole(elbow, wrist, 0.254, 0.198, d.body);
    b.pole(wrist, ribs[0], 0.204, 0.073, d.body);
    b.clump(...wrist, 0.293, 0.277, 0.314, d.back, even, 7);
    horn(b, wrist, [4.44 * s, 2.18, -2.14], [4.63 * s, 2.34, -2.64], 0.171, d.tip);
    for (let k = 0; k < (id === 1 ? 6 : 3); k++) {
      const a = point(wrist, ribs[0], (k + 1) / 8);
      b.pole(a, [a[0] + s * 0.08, a[1] + 0.37, a[2] - 0.357], 0.132, 0.008, k % 2 ? d.tip : d.back, 5);
    }
  }
  const mesh = b.mount(root, paint.solid);
  const geo = mesh.geometry,
    attr = geo.attributes.position,
    rest = attr.array.slice();
  attr.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return function flap(phase, air, flurry) {
    const stroke = 0.112 + sin(phase) * flurry;
    const tip = stroke + sin(phase - 1.11) * flurry * 0.635 - 0.12;
    const co = cos(stroke),
      si = sin(stroke),
      tc = cos(tip),
      ts = sin(tip);
    const p = attr.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = abs(rest[i]) - 0.75,
        y = rest[i + 1] - 0.62,
        z = rest[i + 2];
      const outer = max(0, x - 3.49),
        arm = x - outer;
      // Fold the wing back along the flank while walking. In flight the
      // wrist lags behind the shoulder and cambers on each downstroke.
      const reach = co * arm + tc * outer - si * y;
      const lift = si * arm + ts * outer + co * y;
      const foldX = arm * 0.57 + outer * 0.119 - 0.23 * y;
      const foldY = arm * 0.51 - outer * 0.4 + y * 0.79;
      p[i] = Math.sign(rest[i]) * (0.75 + foldX + (reach - foldX) * air);
      p[i + 1] = 0.62 + foldY + (lift - foldY) * air;
      p[i + 2] =
        z + (1 - air) * (0.293 * arm + 0.728 * outer - 0.47 * z) + air * outer * 0.085 * (1 - cos(phase));
    }
    attr.needsUpdate = true;
  };
}
function tail(root, paint, d, id) {
  const parts = [];
  let anchor = root;
  for (let j = 0; j < 9; j++) {
    const r = 0.606 - j * 0.058,
      z = 0.666 - 0.015 * j,
      b = new Batch();
    b.pole([0, 0, -0.106], [0, 0, z + 0.04], r, r - 0.05, d.body, 9);
    b.pole([0, -r * 0.64, 0], [0, -r * 0.64 + 0.027, z], r * 0.36, r * 0.29, d.belly);
    spine(b, 0, r * 0.78, 0.035, r * 0.698 + 0.11, r * 0.25, j % 2 ? d.tip : d.back);
    if (j === 8) {
      for (const s of sides) {
        const x = s * (id === 2 ? 0.37 : 0.56);
        b.tri([0, 0.04, -0.37], [x, 0.12, 0.43], [0, 0, 1.29], d.back, d.wing, d.tip);
        b.tri([0, 0.04, -0.28], [x, 0.12, 0.43], [0, 0.24, 0.63], d.wing, d.tip, d.back);
      }
      b.pole([0, 0, 0.03], [0, 0, 1.34], 0.156, 0.009, d.tip);
    }
    const seg = b.mount(anchor, paint.solid);
    seg.position.set(0, 0, j ? z : 2.32);
    anchor = seg;
    parts.push(seg);
  }
  return (t, air, bank) => {
    parts.forEach((m, j) => {
      m.rotation.y = 0.102 * sin(t * 1.95 - j * 0.717) - bank * 0.144;
      m.rotation.x = 0.066 * sin(t * 2.35 - j * 0.57) + (!j ? 0.38 - 0.21 * air : j > 3 ? -0.073 : 0.006);
    });
  };
}
function paws(root, paint, d) {
  const legs = [];
  for (const s of sides)
    for (const front of [true, false]) {
      const b = new Batch(),
        dir = front ? -1 : 1;
      b.clump(0, -0.24, 0, 0.447, 0.61, 0.475, d.body, even);
      b.pole([0, 0, 0], [0.23 * s, -0.94, 0.27 * dir], 0.39, 0.264, d.body);
      b.pole([0.23 * s, -0.94, 0.27 * dir], [0.27 * s, -1.54, -0.055 * dir], 0.249, 0.155, d.back);
      b.pole([0.24 * s, -1.23, 0.144 * dir], [0.25 * s, -1.32, 0.081 * dir], 0.22, 0.215, gold);
      b.clump(0.276 * s, -1.64, -0.141, 0.342, 0.223, 0.431, d.back, even, 8);
      for (let i = -1; i <= 1; i++)
        b.pole(
          [0.277 * s + i * 0.18, -1.637, -0.33],
          [0.273 * s + i * 0.215, -1.79, -0.696 + abs(i) * 0.08],
          0.107,
          0.011,
          ivory,
        );
      const obj = b.mount(root, paint.solid);
      obj.position.set(s * 0.787, -0.19, front ? -1.127 : 1.291);
      legs.push({ obj, s, dir });
    }
  return (p, air) =>
    legs.forEach(({ obj, s, dir }) => {
      obj.rotation.x =
        (1 - air) * sin(p.walk + s * dir * 1.57) * min(0.55, p.wingSpeed * 0.104) -
        air * (dir === 1 ? 1.14 : 0.78);
      obj.rotation.z = s * 0.163 * air;
    });
}

export function wyrm(scene, paint, id) {
  const d = dragons[id],
    root = new T.Group();
  scene.add(root);
  torso(root, paint, d);
  const { skull, jaw, eyes, mouth } = head(root, paint, d, id);
  const beat = wings(root, paint, d, id),
    sway = tail(root, paint, d, id),
    tuck = paws(root, paint, d);
  const seat = new T.Object3D();
  seat.position.set(0, 0.622, 0.19);
  root.add(seat);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(10, 11),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      uniforms: { amount: { value: 0.44 } },
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float amount;void main(){gl_FragColor=vec4(.064,.061,.14,amount*(1.-smoothstep(.19,1.,length((v-.5)*vec2(2.5,2.1)))));}',
    }),
  );
  scene.add(shadow);
  let phase = id * 2,
    air = 0;
  const muzzle = new T.Vector3();
  function draw(p, h, t, dt, roost, casting, rider) {
    root.visible = shadow.visible = true;
    const fast = p.wingSpeed || 0;
    phase += dt * (p.boost ? 7.2 : fast > 12 ? 2.54 : 4.34);
    air += (Number(!!p.flying) - air) * (1 - Math.exp(-dt * 5.2));
    const stroke = p.downed ? 0.11 : p.boost ? 0.32 : fast > 12 ? 0.245 : 0.539;
    const bob = 0.051 * sin(t * 2.35) + air * 0.196 * sin(phase - 0.83);
    const roll = air * (p.downed ? 0.2 * sin(t * 4.1) : p.bank);
    const pitch = p.downed ? -0.28 * air : air * clamp((p.vy || 0) * 0.021 - fast * 0.0038, -0.34, 0.34);
    root.position.set(p.x, p.y + 2 + bob, p.z);
    root.rotation.set(pitch, -p.yaw, roll, 'YXZ');
    shadow.position.set(p.x, max(0.03, h) + 0.115, p.z);
    shadow.rotation.set(-PI / 2, -p.yaw, 0, 'YXZ');
    shadow.material.uniforms.amount.value = 0.55 / (1 + abs(p.y - h) * 0.179);
    skull.rotation.y = roost ? 0.22 + 0.159 * sin(t * 1.51) : 0.069 * sin(t * 1.946) + roll * 0.46;
    skull.rotation.x =
      (p.downed ? -0.56 : (p.lookDown ?? -0.111)) + 0.069 * sin(t * 2.77) - casting * 0.158;
    jaw.rotation.x = -0.047 - 0.046 * sin(t * 1.65) - casting * 0.434;
    for (const eye of eyes) eye.scale.y = p.downed || sin(t * 1.47 + id) > 0.993 ? 0.061 : 1;
    beat(phase, air, stroke);
    sway(t, air, roll);
    tuck(p, air);
    if (rider) {
      seat.getWorldPosition(rider.position);
      rider.quaternion.copy(root.quaternion);
    }
    mouth.getWorldPosition(muzzle);
    return muzzle;
  }
  function hide() {
    shadow.visible = root.visible = false;
  }
  function destroy() {
    root.traverse((n) => n.geometry?.dispose());
    shadow.material.dispose();
    shadow.geometry.dispose();
    scene.remove(root, shadow);
  }
  hide();
  return { draw, hide, destroy, root, shadow };
}

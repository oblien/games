import * as T from 'three';
import { Batch, tint } from '../core/mesh.js';
import { floor } from '../rules/island.js';
import { paintJobs } from '../rules/county.js';
const { sin, cos, abs, min, max } = Math;
const rubber = 0x1e1b2b,
  glass = 0x20354b,
  chrome = 0xc6d8d0,
  bone = 0xffefcf;

function wheel(side, paint, parent) {
  const b = new Batch(),
    rim = new Batch();
  const disc = (x, z, r, c) => b.pole([side * x, 0, 0], [side * z, 0, 0], r, r, c, 16);
  disc(-0.151, 0.151, 0.426, rubber);
  disc(0.151, 0.169, 0.331, 0x353441);
  disc(0.169, 0.173, 0.291, bone);
  disc(0.173, 0.186, 0.234, 0x293443);
  disc(0.187, 0.202, 0.094, 0xffbb31);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    rim.pole([side * 0.192, 0, 0], [side * 0.192, 0.26 * sin(a), 0.26 * cos(a)], 0.034, 0.046, bone, 4);
  }
  const w = new T.Group();
  parent.add(w);
  b.mount(w, paint.solid);
  rim.mount(w, paint.solid);
  return w;
}

export function coupe(scene, paint, id) {
  const [body, accent, stripe] = paintJobs[id];
  const root = new T.Group(),
    chassis = new T.Group();
  scene.add(root);
  root.add(chassis);
  const b = new Batch(),
    light = new Batch(),
    brake = new Batch();
  const wheels = [];
  // Hand-built body loft, with inset windscreen and wraparound quarter windows.
  function section(y, w, f, r, chamfer = 0.14) {
    return [
      [-w + chamfer, y, f],
      [w - chamfer, y, f],
      [w, y, f + chamfer],
      [w, y, r - chamfer],
      [w - chamfer, y, r],
      [-w + chamfer, y, r],
      [-w, y, r - chamfer],
      [-w, y, f + chamfer],
    ];
  }
  function panel(a, c, color) {
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      b.quad(a[i], a[j], c[j], c[i], tint(color, [1, 0.89, 0.86, 0.92, 0.93, 0.97, 1, 0.98][i]));
    }
  }
  const low = section(0.29, 1.04, -2.16, 2.1, 0.23),
    sill = section(0.58, 1.12, -2.26, 2.19, 0.18),
    belt = section(0.98, 1.05, -2.12, 2.08, 0.22);
  panel(low, sill, rubber);
  panel(sill, belt, body);
  const hood = section(1.05, 0.975, -2.05, 2, 0.19);
  panel(belt, hood, body);
  for (let i = 0; i < 8; i++) b.tri([0, 1.05, 0], hood[i], hood[(i + 1) % 8], body);
  const top = section(1.72, 0.786, -0.51, 1.06, 0.15);
  panel(section(1.054, 0.973, -1.34, 1.88), top, glass);
  panel(top, section(1.79, 0.746, -0.49, 1.04, 0.14), body);
  b.box(0, 1.776, 0.27, 1.42, 0.054, 1.44, body);
  for (const side of [-1, 1]) {
    const x = side * 1.065;
    const racing = side === 1 ? stripe : accent;
    b.quad(
      [side * 0.78, 1.063, -2.08],
      [side * 0.26, 1.063, -2.08],
      [side * 0.13, 1.064, -1.29],
      [side * 0.52, 1.064, -1.29],
      racing,
    );
    b.quad(
      [side * 0.12, 1.811, -0.45],
      [side * 0.55, 1.811, -0.45],
      [side * 0.22, 1.811, 0.95],
      [side * 0.038, 1.811, 0.95],
      racing,
    );
    b.box(side * 0.19, 0.797, 2.174, 0.34, 0.21, 0.069, racing);
    b.box(x, 0.715, -0.12, 0.069, 0.209, 3.54, racing);
    b.box(x, 0.857, 0.32, 0.068, 0.061, 0.28, rubber);
    b.box(x, 0.432, 0, 0.136, 0.173, 2.07, body);
    for (const [u, v] of [
      [-1.23, -0.42],
      [0.17, 0.17],
      [1.73, 0.98],
    ])
      b.pole([side * 0.96, 1.042, u], [side * 0.761, 1.727, v], 0.057, 0.042, body, 5);
    b.box(x * 1.018, 1.163, -0.82, 0.313, 0.157, 0.18, racing);
    b.box(x * 1.022, 1.172, -0.72, 0.24, 0.1, 0.041, chrome);
    b.box(x * 0.67, 0.803, -2.179, 0.48, 0.245, 0.118, rubber);
    light.box(x * 0.67, 0.804, -2.248, 0.396, 0.161, 0.051, 0xfffdda);
    b.box(x * 0.61, 0.799, 2.147, 0.581, 0.265, 0.123, 0x611832);
    for (let i = 0; i < 3; i++) {
      light.box(side * (0.454 + i * 0.197), 0.81, 2.22, 0.139, 0.154, 0.034, i === 2 ? 0xff8222 : 0xe32b2c);
      brake.box(side * (0.454 + i * 0.197), 0.81, 2.245, 0.156, 0.17, 0.025, 0xff5443);
    }
    b.box(x * 0.58, 1.24, 1.93, 0.105, 0.52, 0.153, rubber);
    b.box(x * 0.92, 1.52, 1.97, 0.121, 0.237, 0.48, racing);
    b.pole([x * 0.72, 0.354, 1.79], [x * 0.72, 0.354, 2.29], 0.134, 0.124, chrome, 10);
    b.pole([x * 0.72, 0.354, 2.29], [x * 0.72, 0.354, 2.309], 0.092, 0.092, rubber, 10);
    for (const axle of [-1, 1]) {
      const z = axle * 1.427;
      const tire = wheel(side, paint, root);
      tire.position.set(x * 0.978, 0.429, z);
      wheels.push({ tire, front: axle < 0 });
      const at = (i, r) => [x * 1.092, 0.44 + sin((i * Math.PI) / 9) * r, z + cos((i * Math.PI) / 9) * r];
      for (let i = 0; i < 9; i++)
        b.quad(at(i, 0.446), at(i, 0.568), at(i + 1, 0.568), at(i + 1, 0.446), rubber);
      b.box(x, 0.239, z + 0.457, 0.32, 0.37, 0.09, accent);
    }
  }
  b.box(0, 1.474, 1.943, 2.14, 0.095, 0.349, accent);
  b.box(0, 0.66, -2.254, 0.866, 0.24, 0.128, rubber);
  for (let k = 0; k < 4; k++) {
    const x = k * 0.35 - 0.525;
    b.pole([x, 1.138, -1.77], [x, 1.138, -1.94], 0.158, 0.158, rubber, 10);
    light.pole([x, 1.138, -1.946], [x, 1.138, -1.973], 0.127, 0.127, 0xfff6b6, 10);
  }
  b.box(0, 0.367, -2.173, 2.08, 0.088, 0.334, accent);
  b.box(0, 0.45, 2.155, 1.89, 0.117, 0.123, body);
  b.box(0, 0.562, 2.202, 0.61, 0.201, 0.068, 0xffba39);
  for (let i = 0; i < 6; i++) b.box(i * 0.07 - 0.183, 0.564, 2.241, 0.045, 0.099, 0.009, glass);
  b.box(0, 1.835, 0.51, 0.37, 0.065, 0.42, rubber);
  b.pole([0, 1.806, 0.77], [0, 2.11, 0.98], 0.02, 0.011, rubber, 4);
  for (let j = 0; j < 4; j++)
    b.box(0, 1.596 - j * 0.128, 1.244 + j * 0.158, 1.51 + j * 0.047, 0.045, 0.108, rubber);
  b.mount(chassis, paint.solid);
  light.mount(chassis, paint.flat);
  const tail = brake.mount(chassis, paint.flat);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.8, 6.1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){vec2 p=(v-.5)*2.;gl_FragColor=vec4(.075,.054,.096,.63*(1.-smoothstep(.44,1.,length(max(abs(p)-.2,0.)*1.26))));}',
    }),
  );
  scene.add(shadow);
  let roll = 0;
  return function draw(q, viewer, dt) {
    root.visible = shadow.visible = (q.x - viewer.x) ** 2 + (q.z - viewer.z) ** 2 < 94 ** 2;
    if (!root.visible) return;
    const { x, z, yaw } = q,
      h = floor(x, z),
      dx = sin(yaw),
      dz = -cos(yaw);
    const a = floor(x + dx * 1.39, z + dz * 1.39),
      b = floor(x - dx * 1.39, z - dz * 1.39);
    const s = floor(x - dz, z + dx) - floor(x + dz, z - dx);
    const lean = max(-0.38, min(0.38, Math.atan2(a - b, 2.78)));
    const tilt = max(-0.34, min(0.34, Math.atan2(s, 2)));
    root.rotation.set(lean + (q.vy || 0) * 0.019, -yaw, tilt, 'YXZ');
    root.position.set(x, max(h, (a + b) * 0.5, q.y ?? h) + 0.046, z);
    chassis.rotation.z = (q.steer || 0) * (q.speed || 0) * 0.0028;
    shadow.position.set(x, h + 0.126, z);
    shadow.rotation.set(lean - Math.PI / 2, -yaw, 0, 'YXZ');
    tail.visible = q.brake || q.speed < 0;
    roll -= ((q.speed || 0) * dt) / 0.42;
    for (const { tire, front } of wheels)
      tire.rotation.set(roll, front ? -(q.steer || 0) * 0.41 : 0, 0, 'YXZ');
  };
}

export function particles(scene, paint) {
  const particles = new Batch();
  const count = 240;
  for (let i = 0; i < count; i++) particles.dot([0, -40, 0], 0xffffff, 0.01);
  const mesh = particles.mount(scene, paint.leaf);
  mesh.frustumCulled = false;
  const { position, ink, diameter } = mesh.geometry.attributes;
  const pool = Array.from({ length: count }, () => ({ life: 0 }));
  let head = 0,
    dirty = false;
  function emit(start, v, life, size, blue) {
    const i = head++ % count,
      part = pool[i];
    Object.assign(part, { v, life, total: life, size, blue });
    position.setXYZ(i, ...start);
    if (blue) ink.setXYZ(i, 0.26 + Math.random() * 0.61, 0.88, 1);
    else ink.setXYZ(i, 0.97, 0.79 + Math.random() * 0.14, 0.64);
    dirty = true;
  }
  function splash({ start, end }) {
    const flight = Math.hypot(...start.map((v, i) => end[i] - v)) / 67;
    for (let k = 0; k < 30; k++) {
      const u = k / 30;
      emit(
        start.map((v, i) => v + (end[i] - v) * u),
        [0, 0, 0],
        0.115 + flight * 0.41,
        0.085 + Math.random() * 0.14,
        true,
      );
    }
    for (let k = 0; k < 27; k++) {
      const a = k * 2.39;
      emit(
        end,
        [sin(a) * 4, Math.random() * 6, cos(a) * 4],
        0.37 + Math.random() * 0.19,
        0.09 + Math.random() * 0.24,
        true,
      );
    }
  }
  function update(dt, p) {
    if (p.vehicle >= 0 && Math.abs(p.speed) > 9 && p.grounded) {
      for (const s of [-1, 1])
        emit(
          [p.x - 1.78 * sin(p.yaw) + s * cos(p.yaw), p.y + 0.26, p.z + 1.78 * cos(p.yaw) + s * sin(p.yaw)],
          [Math.random() - 0.5, 1.5, Math.random() - 0.5],
          0.33,
          0.18 + Math.random() * (p.brake ? 0.98 : 0.32),
          false,
        );
    }
    let live = dirty;
    for (let i = 0; i < count; i++) {
      const pt = pool[i];
      if (pt.life <= 0) continue;
      live = true;
      pt.life = max(0, pt.life - dt);
      const v = pt.v;
      if (pt.blue) v[1] -= 11 * dt;
      for (let k = 0; k < 3; k++) position.array[i * 3 + k] += v[k] * dt;
      diameter.setX(i, (pt.size * pt.life) / pt.total);
      if (!pt.life) position.setY(i, -40);
    }
    mesh.visible = live;
    if (live) position.needsUpdate = ink.needsUpdate = diameter.needsUpdate = true;
    dirty = false;
  }
  return { splash, update };
}

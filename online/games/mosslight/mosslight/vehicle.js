import { enamel, factory } from './clover/garage.js';
import * as T from 'three';
import { coachwork } from './clover/motor.js';
import { Batch, tint } from './mesh.js';
import { clamp, floor } from './island.js';
import { deltaAngle } from './drive.js';
import { asphalt, paintJobs } from './county.js';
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

function sport(root, chassis, paint, id, wheels) {
  const [, accent, stripe] = paintJobs[id];
  const body = enamel[id];
  const b = new Batch(),
    light = new Batch(),
    brake = new Batch();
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
  return (on) => {
    tail.visible = on;
  };
}

// Both islands share chassis dynamics and the four contact patches. Scale is
// the number of world metres per model metre on the narrower Clover Bay lanes.
function chassisModel(
  scene,
  paint,
  id,
  { skin = 24 + id, scale = 1, ground = floor, quality = 1, hero = false, ghost = false } = {},
) {
  const root = new T.Group(),
    chassis = new T.Group(),
    wheels = [];
  scene.add(root);
  root.add(chassis);
  root.scale.setScalar(scale);
  const lamp =
    skin >= 24
      ? sport(root, chassis, paint, skin % 8, wheels)
      : coachwork(root, chassis, wheels, skin, quality, hero, paint.enamel);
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
  // Suspension is rendered per car and never changes gameplay or packets.
  // Estimate load transfer from the previous pose, including for passengers.
  let spin = 0,
    speed,
    yaw,
    falling = 0,
    motorPitch = 0,
    sway = 0;
  let heave = 0,
    heaveRate = 0,
    droop = 0;
  function draw(q, viewer, dt) {
    root.visible = shadow.visible = (q.x - viewer.x) ** 2 + (q.z - viewer.z) ** 2 < 94 ** 2;
    if (ghost) shadow.visible = false;
    if (!root.visible) {
      speed = undefined;
      return;
    }
    const { x, z } = q,
      h = ground(x, z),
      dx = sin(q.yaw),
      dz = -cos(q.yaw);
    // Fit a plane to the four contact patches. The individual springs take
    // up any remaining difference between it and the camber under each tire.
    let mean = 0,
      pitchSlope = 0,
      rollSlope = 0;
    for (const w of wheels) {
      const u = w.tire.position.x * scale,
        v = w.tire.position.z * scale;
      w.height = clamp(ground(x - dz * u - dx * v, z + dx * u - dz * v), h - 0.82, h + 0.82);
      mean += w.height * 0.25;
      pitchSlope -= w.height / (4 * v);
      rollSlope += w.height / (4 * u);
    }
    const pitch = clamp(Math.atan(pitchSlope), -0.38, 0.38);
    const bank = clamp(Math.atan(rollSlope), -0.34, 0.34);
    const airborne = q.grounded === false,
      v = q.speed || 0;
    const frame = speed !== undefined && dt > 0 && dt < 0.28 && q.speed !== undefined;
    if (!frame) {
      falling = motorPitch = sway = heave = heaveRate = droop = 0;
    } else {
      const acceleration = (v - speed) / dt;
      const lateral = (deltaAngle(q.yaw, yaw) * v) / dt;
      const blend = 1 - Math.exp(-dt * 10);
      motorPitch += ((airborne ? 0 : clamp(acceleration * 0.0035, -0.083, 0.066)) - motorPitch) * blend;
      sway += ((airborne ? 0 : clamp(lateral * 0.003, -0.107, 0.107)) - sway) * blend;
      droop += ((airborne ? 0.083 : 0) - droop) * blend;
      if (!airborne && falling < -2) heaveRate = max(-3.2, falling * 0.26);
      // Exact damped spring response stays stable across uneven frame times.
      const k = Math.exp(-8 * dt),
        c = cos(16 * dt),
        s = sin(16 * dt) / 16;
      const old = heave;
      heave = k * (old * c + (heaveRate + 8 * old) * s);
      heaveRate = k * (heaveRate * c - (320 * old + 8 * heaveRate) * s);
    }
    speed = v;
    yaw = q.yaw;
    falling = airborne ? q.vy || 0 : 0;
    const height = max(h, mean, q.y ?? h);
    const lift = airborne ? clamp((height - h) / 0.7, 0, 1) : 0;
    root.rotation.set(pitch * (1 - lift) + falling * 0.018, -yaw, bank * (1 - lift), 'YXZ');
    root.position.set(x, height + 0.036 * scale, z);
    chassis.position.y = heave;
    chassis.rotation.set(motorPitch, 0, sway);
    shadow.position.set(x, h + 0.083 * scale, z);
    shadow.rotation.set(pitch, -yaw, bank, 'YXZ');
    shadow.rotateX(-Math.PI / 2);
    shadow.scale.setScalar(scale * (1 - min(0.38, (height - h) * 0.15)));
    lamp(!!q.brake || v < 0);
    spin -= (v * dt) / (0.426 * scale);
    for (const { tire, front, height: patch } of wheels) {
      const { x: u, z: w } = tire.position;
      const travel = (patch - height) / scale + w * pitchSlope - u * rollSlope;
      tire.position.y = 0.429 + (airborne ? 0 : clamp(travel, -0.11, 0.11)) - droop;
      tire.rotation.set(spin, front ? -(q.autoWheel || q.steer || 0) * 0.41 : 0, 0, 'YXZ');
    }
  }

  draw.hide = () => {
    root.visible = shadow.visible = false;
    speed = undefined;
  };
  draw.repaint = lamp.repaint;
  draw.dispose = () => {
    scene.remove(root, shadow);
    const geometry = new Set([shadow.geometry]);
    root.traverse((obj) => {
      if (obj.geometry) geometry.add(obj.geometry);
    });
    for (const g of geometry) g.dispose();
    shadow.material.dispose();
  };
  return draw;
}

// Keep idle vehicles inexpensive. Vehicle colours are small validated indices,
// so changes to a parked car or the local garage don't affect world physics.
export function fleetCar(scene, paint, options = {}) {
  let current = -1,
    draw;
  function show(q, viewer, dt, skin) {
    if (!q || (q.x - viewer.x) ** 2 + (q.z - viewer.z) ** 2 > (options.range ?? 94) ** 2) {
      draw?.hide();
      return;
    }
    if (skin !== current) {
      if (draw?.repaint && skin >> 3 === current >> 3) {
        draw.repaint(enamel[skin % 8]);
      } else {
        draw?.dispose();
        draw = chassisModel(scene, paint, skin % 8, { ...options, skin });
      }
      current = skin;
    }
    draw(q, viewer, dt);
  }
  show.dispose = () => {
    draw?.dispose();
    draw = undefined;
    current = -1;
  };
  return show;
}

// Mainland cars retain the original draw signature and slot identity.
export function coupe(scene, paint, id) {
  if (!paint.enamel) return chassisModel(scene, paint, id);
  const draw = fleetCar(scene, paint);
  return (pose, player, dt, skin = factory[id]) => draw(pose, player, dt, skin);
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
  const drawTracks = skidMarks(scene);
  let dustDistance = 0,
    falling = 0;
  function update(dt, p) {
    const driving = p.vehicle >= 0;
    const landing = driving && p.grounded && falling < -3;
    falling = driving && !p.grounded ? p.vy : 0;
    const speed = abs(p.speed);
    const sliding = driving && p.grounded && p.brake && speed > 5;
    drawTracks(dt, p, sliding);
    if (driving && p.grounded && (speed > 5 || landing)) {
      const rough = !asphalt(p.x, p.z);
      dustDistance += speed * dt;
      const interval = sliding ? 0.35 : rough ? 0.55 : 2.4;
      const n = landing ? 8 : min(3, Math.floor(dustDistance / interval));
      if (n) dustDistance %= interval;
      for (let j = 0; j < n; j++)
        for (const side of [-1, 1]) {
          const back = landing && j % 2 ? -1.42 : 1.55;
          const x = p.x - back * sin(p.yaw) + side * cos(p.yaw);
          const z = p.z + back * cos(p.yaw) + side * sin(p.yaw);
          const size = landing ? 0.42 : sliding ? 0.48 : rough ? 0.27 : 0.12;
          const spread = landing ? 6 : sliding ? 3 : 1;
          emit(
            [x, floor(x, z) + 0.16, z],
            [(Math.random() - 0.5) * spread, 0.8 + Math.random() * spread, (Math.random() - 0.5) * spread],
            sliding ? 0.54 : 0.33,
            size * (0.6 + Math.random()),
            false,
          );
        }
    } else dustDistance = 0;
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

// Both rear tracks share one fixed buffer. Only braking tires lay rubber.
export function skidMarks(scene, ground = floor, scale = 1) {
  const capacity = 192;
  const geometry = new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(capacity * 12 * 3), 3);
  const birth = new T.BufferAttribute(new Float32Array(capacity * 12), 1);
  position.setUsage(T.DynamicDrawUsage);
  birth.setUsage(T.DynamicDrawUsage);
  geometry.setDrawRange(0, 0);
  geometry.setAttribute('position', position);
  geometry.setAttribute('birth', birth);
  const now = { value: 0 };
  const tracks = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { now },
      vertexShader: `
      attribute float birth;
      uniform float now;
      varying float opacity;
      void main() {
        opacity = .46 * (1. - smoothstep(1.7, 4., now - birth));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying float opacity;
      void main() { gl_FragColor = vec4(.072, .06, .095, opacity); }`,
    }),
  );
  tracks.frustumCulled = false;
  scene.add(tracks);
  let next = 0,
    last = -10,
    tail;
  return (dt, p, sliding) => {
    now.value += dt;
    tracks.visible = now.value - last < 4;
    if (!sliding) {
      tail = null;
      return;
    }
    const distance = tail && Math.hypot(p.x - tail.x, p.z - tail.z);
    if (tail && distance < 0.25) return;
    const dx = sin(p.yaw),
      dz = -cos(p.yaw);
    const x = p.x - dx * 1.427 * scale,
      z = p.z - dz * 1.427 * scale;
    const edge = (side) => {
      const u = x - side * dz * scale,
        v = z + side * dx * scale;
      return [u, ground(u, v) + 0.069, v];
    };
    const strip = { x: p.x, z: p.z, points: [edge(-1.16), edge(-0.92), edge(0.92), edge(1.16)] };
    if (tail && distance < 4) {
      let i = next * 12;
      geometry.setDrawRange(0, max(i + 12, geometry.drawRange.count));
      position.clearUpdateRanges();
      position.addUpdateRange(i * 3, 36);
      birth.clearUpdateRanges();
      birth.addUpdateRange(i, 12);
      next = (next + 1) % capacity;
      for (const k of [0, 2]) {
        const [a, b, c, d] = [tail.points[k], tail.points[k + 1], strip.points[k], strip.points[k + 1]];
        for (const v of [a, b, c, b, d, c]) {
          position.setXYZ(i, ...v);
          birth.setX(i++, now.value);
        }
      }
      last = now.value;
      tracks.visible = position.needsUpdate = birth.needsUpdate = true;
    }
    tail = strip;
  };
}

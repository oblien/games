// The little world around a store: pavement things, trees, the van, pigeons, sea with gulls, snow. It breathes, it never matters for the rules.
import * as THREE from 'three';
import { createRng } from '../../../../../shared/rng.js';
import { patchMaterial } from '../../../../../shared/gfx.js';
import { C, createShape, pose, rgb } from './kit.js';
import { hen, write } from './atlas.js';
import { bench, busGeometry, gullGeometry, lampPost, pigeonGeometry, pine, tree, van } from './shapes.js';
import { hot } from './store.js';

/** Things that stand still, written into the shapes of the store */
export function buildOutside(L, theme, atlas, built, ground) {
  const { solid: s, glow } = built, x1 = ground.x0 + ground.w, z1 = ground.z0 + ground.d, night = L.theme === 'night', rng = createRng('outside' + L.id);
  const hydrant = (x, z) => s.cyl(x, 0, z, 0.13, 0.12, 0.42, '#e8392f', 10, 0.03).ball(x, 0.44, z, 0.12, '#e8392f', { sy: 0.8, seg: 9, rings: 5 }).box(x, 0.24, z, 0.36, 0.1, 0.1, C.sun, 0.03).cyl(x, 0, z, 0.17, 0.17, 0.05, '#b32319', 10, 0.01);
  const bush = (x, z, k = 1) => { for (const [a, b, r] of [[0, 0, 0.3], [0.26, 0.05, 0.22], [-0.24, 0.08, 0.23], [0.05, 0.2, 0.2]]) s.ball(x + a * k, 0.16 * k, z + b * k, r * k, (px, py) => (py > 0.24 * k ? [0.27, 0.58, 0.12] : [0.13, 0.4, 0.09]), { sy: 0.85, seg: 8, rings: 5 }); };
  const flowers = (x, z, n = 5) => { for (let i = 0; i < n; i++) { const a = x + rng.range(-0.5, 0.5), b = z + rng.range(-0.3, 0.3); s.bar(a, 0, b, a, 0.16, b, 0.012, '#4fa83c', 3).ball(a, 0.18, b, 0.05, rng.pick([C.berry, C.sun, '#ffffff', C.violet]), { seg: 5, rings: 3, sy: 0.7 }); } };
  const board = (x, z, yaw) => s.inside(pose(x, 0, z, yaw), () => { // sandwich board
    for (const k of [1, -1]) s.inside(pose(0, 0, k * 0.16, k > 0 ? 0 : Math.PI, -0.2), () => {
      s.box(0, 0, 0, 0.62, 0.92, 0.05, C.wood, 0.02);
      s.pic(atlas.put('board', 120, 170, (g, w, h) => ((g.fillStyle = '#274a4d'), g.fillRect(0, 0, w, h), hen(g, w / 2, 56, 72), write(g, 'WE HAVE', w / 2, 112, 20, '#fff'), write(g, 'MILK', w / 2, 142, 32, C.sun))), 0, 0.5, 0.03, 0.52, 0.78);
    });
  });
  if (theme.outside === 'sea') { // the ferry: railing with lifebuoys, funnel, bollards, crates
    const left = ground.x0 + 0.35, right = x1 - 0.35, up = ground.z0 + 0.35, low = z1 - 0.35;
    const rail = (ax, az, bx, bz) => {
      const n = Math.round(Math.hypot(bx - ax, bz - az) / 1.25);
      for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; s.bar(x, 0, z, x, 0.72, z, 0.035, '#ffffff', 5); }
      s.bar(ax, 0.72, az, bx, 0.72, bz, 0.05, '#e8392f', 6).bar(ax, 0.4, az, bx, 0.4, bz, 0.02, '#ffffff', 4);
    };
    const buoy = (x, z, yaw) => s.inside(pose(x, 0.44, z, yaw, Math.PI / 2), () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2; s.bar(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25, Math.sin(b) * 0.25, 0, Math.cos(b) * 0.25, 0.075, i % 3 ? '#ffffff' : '#e8392f', 6); } });
    rail(left + 1.1, low, right - 1.1, low), rail(right, up + 1.1, right, low - 1.1), rail(left, up + 1.1, left, low - 1.1);
    for (const [ax, az, bx, bz] of [[left + 1.1, low, left, low - 1.1], [right - 1.1, low, right, low - 1.1]]) s.bar(ax, 0.72, az, (ax + bx) / 2 + Math.sign(bx - ax) * 0.18, 0.72, (az + bz) / 2 + 0.18, 0.05, '#e8392f', 6).bar((ax + bx) / 2 + Math.sign(bx - ax) * 0.18, 0.72, (az + bz) / 2 + 0.18, bx, 0.72, bz, 0.05, '#e8392f', 6);
    for (let i = 1; i < 6; i++) buoy((left * (6 - i) + right * i) / 6, low + 0.08, 0);
    buoy(right + 0.08, L.d * 0.35, Math.PI / 2), buoy(right + 0.08, L.d * 0.75, Math.PI / 2);
    // funnel and mast stand on the right, where they hide nothing
    s.cyl(L.w + 0.85, 0, 1.3, 0.55, 0.5, 1.7, '#e8392f', 16, 0.05).cyl(L.w + 0.85, 1.05, 1.3, 0.545, 0.53, 0.35, '#ffffff', 16, 0.01).cyl(L.w + 0.85, 1.66, 1.3, 0.54, 0.54, 0.2, C.ink, 16, 0.05).cyl(L.w + 0.85, 0, 1.3, 0.66, 0.62, 0.14, '#a81f16', 16, 0.03);
    s.bar(L.w + 0.85, 0, 4.4, L.w + 0.85, 3.0, 4.4, 0.05, '#ffffff', 6), s.box(L.w + 0.85, 2.2, 4.4, 0.05, 0.05, 1.1, '#ffffff', 0.01);
    ['#e8392f', C.sun, C.sky, C.lime, '#ffffff'].forEach((c, i) => s.inside(pose(L.w + 0.86, 2.86 - i * 0.03, 4.55 + i * 0.32, Math.PI / 2), () => s.slab([[-0.12, 0], [0.12, 0], [0, -0.24]], c, -0.01, 0.02)));
    for (const [x, z] of [[L.w * 0.12, L.d + 0.85], [L.w * 0.5, L.d + 0.85], [L.w * 0.86, L.d + 0.85]]) s.cyl(x, 0, z, 0.15, 0.13, 0.3, C.ink, 10, 0.02).cyl(x, 0.28, z, 0.2, 0.2, 0.07, C.ink, 10, 0.02);
    for (let i = 0; i < 4; i++) s.cyl(L.w * 0.3, i * 0.075, L.d + 0.85, 0.32 - i * 0.03, 0.32 - i * 0.03, 0.08, i % 2 ? '#d9b277' : '#e8c892', 14, 0.03);
    s.box(L.w * 0.68, 0, L.d + 0.8, 0.7, 0.5, 0.6, C.wood, 0.04).box(L.w * 0.68, 0.5, L.d + 0.8, 0.74, 0.08, 0.64, C.dwood, 0.02).box(L.w * 0.72, 0, L.d + 0.85, 0.5, 0.4, 0.5, '#4fa9e6', 0.04);
    return;
  }
  const outer = theme.outside === 'snow' ? pine : tree;
  if (L.theme === 'break') {
    outer(s, x1 - 1.0, 2.0, 0.92), lampPost(s, glow, x1 - 1.35, L.d + 0.7), bush(L.w * 0.42, L.d + 1.25), flowers(L.w * 0.56, L.d + 1.2), flowers(L.w * 0.7, L.d + 1.35), bush(L.w * 0.76, L.d + 1.3, 0.9);
    return;
  }
  if (L.teams === 2) {
    const mid = L.street ? (L.street.x0 + L.street.x1) / 2 : L.w / 2;
    lampPost(s, glow, (L.street?.x0 ?? mid - 1) + 0.35, L.d + 0.9), lampPost(s, glow, (L.street?.x1 ?? mid + 1) - 0.8, L.d + 0.9);
    outer(s, L.w * 0.16, L.d + 0.95, 0.75), bush(L.w * 0.3, L.d + 0.9), bush(L.w * 0.72, L.d + 0.95), outer(s, L.w * 0.86, L.d + 0.95, 0.75);
    return;
  }
  const door = L.doors[0], side = ground.x0;
  // the street side on the left: van at the door, lamp above and below it
  lampPost(s, glow, -0.75, Math.max(1.2, door.z - 3.4), night), lampPost(s, glow, -0.75, L.d - 0.4, night);
  hydrant(-0.6, Math.min(L.d - 1.6, door.z + 2.1)), board(-0.75, door.z + 1.35 > L.d - 1 ? door.z - 1.6 : door.z + 1.4, 0.9);
  outer(s, side + 1.05, Math.max(0.8, door.z - 5.4), 0.95);
  outer(s, L.w + 1.35, 1.4, 1), outer(s, L.w + 1.25, L.d * 0.62, 0.85), bush(L.w + 1.2, L.d * 0.36), flowers(L.w + 1.2, L.d * 0.46), flowers(L.w + 1.3, L.d * 0.8, 6);
  bench(s, L.w * 0.72, L.d + 1.05, Math.PI), lampPost(s, glow, L.w * 0.87, L.d + 1.15, night), outer(s, L.w * 0.46, L.d + 1.35, 0.9), bush(L.w * 0.56, L.d + 1.35, 1.1), flowers(L.w * 0.3, L.d + 1.3, 6), hydrant(L.w * 0.2, L.d + 1.2);
}

/** Moving parts outside: van, pigeons, gulls, waves, bus */
export function createOutside({ group, layout: L, theme, model, atlas, solid, ground, built, scene3 }) {
  const parts = [], update = [], rng = createRng('life' + L.id), night = L.theme === 'night';
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3();
  const keep = (mesh, shadow = true) => (Object.assign(mesh, { castShadow: shadow, receiveShadow: true, frustumCulled: false }), group.add(mesh), parts.push(mesh), mesh);
  const off = [];

  // shade of the slab on the empty table below it
  const shade = keep(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uColor: { value: new THREE.Color(theme.drop) }, uSize: { value: new THREE.Vector2(ground.w / 2 + 2.6, ground.d / 2 + 2.6) } },
    vertexShader: 'varying vec2 v; uniform vec2 uSize; void main() { v = position.xy * 2. * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform vec2 uSize; uniform vec3 uColor; void main() { vec2 q = abs(v) - (uSize - 2.6) + 1.5; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 1.5; float k = 1. - smoothstep(-.6, 2.4, d); gl_FragColor = vec4(uColor, k * k * .9);
      #include <colorspace_fragment>
    }`,
  })), false);
  shade.rotation.x = -Math.PI / 2;
  shade.scale.set(ground.w + 5.2, ground.d + 5.2, 1);
  shade.position.set(ground.x0 + ground.w / 2 + 1.5, -2.6, ground.z0 + ground.d / 2 + 0.6);
  shade.renderOrder = -10;
  shade.receiveShadow = false;

  // ------------------------------------------------------------ van
  const spot = L.teams === 1 && L.theme !== 'break' && theme.outside !== 'sea' ? L.doors[0] : null;
  if (spot) {
    const shape = createShape({ ao: 0.15, aoHeight: 0.5 });
    van(shape, null, atlas.put('van', 230, 150, (g, w, h) => ((g.fillStyle = '#fffdf7'), g.fillRect(0, 0, w, h), hen(g, 58, h / 2 + 4, 104), write(g, 'WE', 160, 42, 32, C.berry), write(g, 'DELIVER', 164, 78, 27, C.berry, { max: 112 }), write(g, 'mostly', 164, 108, 22, C.ink, { font: 'Fredoka, sans-serif', weight: 600 }))));
    const mesh = keep(new THREE.Mesh(shape.geometry(), solid)), home = { x: -2.75, z: spot.z - 0.55 };
    const v = { mode: 'home', t: 0, z: 0, hop: 0, load: 0 };
    off.push(model.on('vanItem', () => (v.hop = 1)), model.on('van', () => (v.hop = 1)), model.on('vanDone', () => (v.mode = 'go', v.t = 0)));
    const box = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.4, 0.44), new THREE.MeshStandardMaterial({ color: '#d9a066', roughness: 0.7 }), 8);
    keep(box), (box.count = 0);
    update.push((dt, now) => {
      v.hop = Math.max(0, v.hop - dt * 2.6);
      let z = 0, k = 1;
      if (v.mode === 'go') {
        v.t += dt;
        z = -v.t * v.t * 5.5;
        const edge = home.z + z - 2 - ground.z0;
        k = Math.max(0, Math.min(1, edge / 1.6 + 1));
        if (k <= 0.01) (v.mode = 'back'), (v.t = 0), (v.load = 0);
      } else if (v.mode === 'back') { // the next one comes from below
        v.t += dt / 1.7;
        const e = 1 - Math.max(0, 1 - v.t) ** 3, from = ground.z0 + ground.d - 2.4 - home.z;
        (z = from * (1 - e)), (k = Math.min(1, v.t * 4));
        if (v.t >= 1) (v.mode = 'home'), (v.hop = 0.7);
      }
      const order = model.jobs.find((j) => j.k === 'van'), idle = v.mode === 'home' ? 0 : 0.03 * Math.sin(now * 40), y = Math.abs(Math.sin(v.hop * Math.PI * 2)) * 0.12 * v.hop + idle * 0.5;
      mesh.position.set(home.x, y, home.z + z), mesh.rotation.set(Math.sin(v.hop * 9) * 0.03 * v.hop, 0, Math.sin(v.hop * 13) * 0.025 * v.hop + (order ? Math.sin(now * 5) * 0.004 : 0)), mesh.scale.setScalar(Math.max(0.001, k));
      mesh.updateMatrix();
      const want = order ? Math.max(0, 6 - order.n) : v.mode === 'go' ? 6 : 0;
      if (want !== v.load || v.mode !== 'home' || v.hop > 0) {
        v.load = want, box.count = want;
        for (let i = 0; i < want; i++) M.makeTranslation((i % 3 - 1) * 0.47, 0.7 + Math.floor(i / 3) * 0.42, 0.45 + (i % 2) * 0.05).premultiply(mesh.matrix), box.setMatrixAt(i, M);
        box.instanceMatrix.needsUpdate = true;
      }
      box.visible = box.count > 0;
    });
  }

  // ------------------------------------------------------------ pigeons
  if (theme.outside !== 'sea' && !night) {
    const n = 5, mesh = keep(new THREE.InstancedMesh(pigeonGeometry(), solid, n));
    const birds = Array.from({ length: n }, (_, i) => { const x = L.teams === 2 ? L.w * (0.3 + 0.1 * i) : L.w * 0.3 + i * 0.7 + rng.range(-0.2, 0.2), z = L.d + 0.9 + rng.range(-0.25, 0.5); return { x, z, hx: x, hz: z, yaw: rng.range(0, 6), y: 0, next: rng.range(0, 3), tx: x, tz: z, up: 0 }; });
    update.push((dt, now) => {
      let scare = false;
      for (const c of model.clerks.values()) if (c.z > L.d - 0.2 && Math.abs(c.x - L.w * 0.4) < 6) scare = true;
      birds.forEach((b, i) => {
        if (scare && !b.up) (b.up = 1), (b.next = 2 + i * 0.3);
        b.next -= dt;
        if (b.next <= 0) (b.next = rng.range(0.6, 3)), (b.up = 0), (b.tx = b.hx + rng.range(-0.8, 0.8)), (b.tz = b.hz + rng.range(-0.3, 0.3));
        const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz), step = Math.min(d, dt * 0.7);
        if (d > 0.02) (b.x += (dx / d) * step), (b.z += (dz / d) * step), (b.yaw = Math.atan2(dx, dz));
        b.y += ((b.up ? 2.2 + Math.sin(now * 9 + i) * 0.2 : 0) - b.y) * Math.min(1, dt * 3);
        const peck = d < 0.03 && !b.up ? Math.max(0, Math.sin(now * 6 + i * 2)) * Math.max(0, Math.sin(now * 0.9 + i)) : 0;
        M.compose(P.set(b.x, b.y + (d > 0.02 ? Math.abs(Math.sin(now * 14 + i)) * 0.03 : 0), b.z), Q.setFromEuler(E.set(peck * 0.8, b.yaw, 0)), S.setScalar(1.15));
        mesh.setMatrixAt(i, M);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // ------------------------------------------------------------ sea
  if (theme.outside === 'sea') {
    const clock = { value: 0 }, water = new THREE.MeshStandardMaterial({ color: '#2fb2b8', roughness: 0.25 });
    patchMaterial(water, 'sc-sea', {
      uniforms: { uClock: clock, uHull: { value: new THREE.Vector4(ground.x0 + ground.w / 2, ground.z0 + ground.d / 2, ground.w / 2, ground.d / 2) } },
      vertexHead: 'uniform float uClock; varying vec3 vSea;',
      world: 'gfxWorld.y += sin(gfxWorld.x * .55 + uClock * 1.1) * .14 + sin(gfxWorld.z * .8 - uClock * .9 + gfxWorld.x * .3) * .11; vSea = gfxWorld.xyz;',
      fragmentHead: 'uniform float uClock; uniform vec4 uHull; varying vec3 vSea;',
      color: `float a = sin(vSea.x * 1.7 + sin(vSea.z * 1.1 + uClock * .6) * 1.4 + uClock * .5) * sin(vSea.z * 2.1 + sin(vSea.x * .9 - uClock * .5) * 1.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .62, .64), smoothstep(-.2, .9, a) * .55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85, 1., .98), smoothstep(.93, .97, a) * .8);
        vec2 q = abs(vSea.xz - uHull.xy) - uHull.zw + 1.5; float d = length(max(q, 0.)) - 1.5 - .1;
        float foam = 1. - smoothstep(0., .5, abs(d - .42 - .2 * sin(uClock * 1.4 + vSea.x * 1.3 + vSea.z) ) );
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), max(foam, 1. - smoothstep(.0, .35, d)) * .9);`,
    });
    const g = new THREE.PlaneGeometry(90, 90, 44, 44).rotateX(-Math.PI / 2), sea = keep(new THREE.Mesh(g, water), false);
    sea.position.set(L.w / 2, -1.12, L.d / 2);
    const gulls = keep(new THREE.InstancedMesh(gullGeometry(), solid, 4)), island = createShape({ ao: 0.1 });
    shade.visible = false;
    update.push((dt, now) => {
      clock.value = now;
      for (let i = 0; i < 4; i++) {
        const a = now * (0.16 + i * 0.03) + i * 1.7, r = 8 + i * 1.6, flap = Math.sin(now * (5 + i) + i) * Math.max(0, Math.sin(now * 0.7 + i * 2));
        M.compose(P.set(L.w / 2 + Math.cos(a) * r * 1.35, 4.2 + Math.sin(now * 0.8 + i) * 0.5 + i * 0.3, L.d / 2 + Math.sin(a) * r), Q.setFromEuler(E.set(0, -a, 0.3)), S.set(1.3, 1.3 * (1 + flap * 0.6), 1.3));
        gulls.setMatrixAt(i, M);
      }
      gulls.instanceMatrix.needsUpdate = true;
    });
    void island;
  }

  // ------------------------------------------------------------ bus of Main Street
  if (L.twist === 'bus' && L.street) {
    const mesh = keep(new THREE.Mesh(busGeometry(), solid)), x = (L.street.x0 + L.street.x1) / 2 - 0.0;
    mesh.visible = false;
    update.push((dt, now) => {
      const p = model.env.bus;
      mesh.visible = p > 0;
      if (!p) return;
      const from = ground.z0 - 1, to = ground.z0 + ground.d + 1, z = from + (to - from) * p;
      mesh.position.set(x, Math.abs(Math.sin(now * 17)) * 0.04, z), mesh.rotation.set(0, 0, Math.sin(now * 13) * 0.015);
      mesh.scale.setScalar(Math.min(1, Math.min(p, 1 - p) * 9 + 0.01));
    });
  }
  // snow falls around the freezer store and in front of its windows
  if (theme.outside === 'snow') {
    const n = scene3.phone ? 60 : 130, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { let x, z; do (x = rng.range(ground.x0, ground.x0 + ground.w)), (z = rng.range(ground.z0, ground.z0 + ground.d)); while (x > 0.5 && x < L.w - 0.5 && z > 0.5 && z < L.d - 0.5); a.set([x, rng.range(0, 7), z], i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const flakes = keep(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 5 * Math.min(2, globalThis.devicePixelRatio ?? 1), sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false })), false);
    update.push((dt, now) => {
      for (let i = 0; i < n; i++) { a[i * 3 + 1] -= dt * (0.7 + (i % 5) * 0.14); a[i * 3] += Math.sin(now + i) * dt * 0.12; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 7; }
      g.attributes.position.needsUpdate = true;
    });
    void flakes;
  }
  void built, hot, rgb;
  return {
    update(dt, now) {
      for (let i = 0; i < update.length; i++) update[i](dt, now);
    },
    dispose() {
      off.forEach((f) => f?.());
      for (const p of parts) p.removeFromParent(), p.geometry.dispose(), p.material !== solid && p.material.dispose(), p.dispose?.();
    },
  };
}

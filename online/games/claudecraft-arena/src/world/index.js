// The arenas: loads the converted meshes, lights them, and moves everything that is not a fighter.
//
// createWorld3D(ctx) -> {
//   preload(arena, onProgress?)  Promise. Loads one arena, keeps it. Calling it twice is free
//   show(arena)                  switches what is visible (also mood, fog, sky). Arena must be loaded
//   update(frame, dt)            gates, crowd (frame.heat), closing fire (frame.fire), stone ring, hazards, barrels, drumstick, totems
//   onEvent(event, frame)
//   height(x, z)                 metres, floor under a point, only for looks. Rules use 0
//   dim(share, ms)               darkens sun, sky and ambience: ultimates, Hour of Night. Comes back after ms, without ms it stays until dim(0)
//   dispose()
// }
//
// Files: layout.js where things stand · build.js geometry made in code · state.js what is going on · shaders.js the painted landscape ·
// materials.js walls, floors, land · fire.js flames, banners, air · crowd.js spectators. How the assets are made: art/tools/world.mjs.
import * as THREE from 'three';
import { isPhone } from '../../../../shared/gfx.js';
import { ARENAS, FIELD } from '../data/arenas.js';
import { TEAMS } from '../data/palette.js';
import { barrelGeometry, clothGeometry, drumstickGeometry, panoQuarter, standsGeometry, totemGeometry, tuftGeometry } from './build.js';
import { createCrowd } from './crowd.js';
import { bannerMesh, createAir, createBanners, createFireWall, createRingFlames, createTorches } from './fire.js';
import { TAU } from './layout.js';
import { atlasMaterial, createShared, grassMaterial, lionLand, panoMaterial, propMaterial, sandGround, slateGround, tuskLand } from './materials.js';
import { createBurn, createCheer, createDim, createEyes, createGates, createRing, gateLift } from './state.js';

/** Textures of an arena: name -> [srgb, tiled]. */
const TEXTURES = {
  tusk: {
    pillar_c: [1], pillar_n: [], pillar_orm: [], wood_c: [1], wood_n: [], wood_orm: [], trim_c: [1], trim_n: [], trim_orm: [], lm_static: [], lm_ground: [], sun_static: [], sun_ground: [],
    ground_mask: [], dirt_c: [1, 1], dirt_n: [0, 1], dirt2_c: [1, 1], gravel_c: [1, 1], gravel_n: [0, 1], grass_c: [1, 1], foot_n: [0, 1], cliff_c: [1, 1], bark_c: [1, 1], tre_c: [1, 1], leaves: [1], land_light: [], banner_red: [1], banner_blue: [1],
    pano_0: [1], pano_1: [1], pano_2: [1], pano_3: [1],
  },
  lion: {
    mur_c: [1], mur_n: [], mur_orm: [], pryd_c: [1], pryd_n: [], pryd_orm: [], statue_c: [1], statue_n: [], statue_orm: [], lm_static: [], lm_ground: [], sun_static: [], sun_ground: [],
    gulv: [], gulv_maske: [], skifer_c: [1, 1], skifer_n: [0, 1], snow_n: [0, 1], lys_c: [1, 1], fjell_near: [], fane: [1], pano_0: [1], pano_1: [1], pano_2: [1], pano_3: [1],
  },
};
/** Eyes of the two lion statues: x, y, z, size. */
export const LION_EYES = [[9, 8, -7, 0.5], [9, 8, -7, 0.5], [-9, 8, 7, 0.5], [-9, 8, 7, 0.5]];
const MOVING = { barrel: 8, drumstick: 3, totem: 8 };

export function createWorld3D(ctx) {
  const { engine, assets } = ctx, phone = isPhone(), loaded = new Map(), focus = new THREE.Vector3(), gain = 1.12;
  const teams = TEAMS.map((t) => new THREE.Color(t.color)), tint = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();
  const bodies = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
  const gates = createGates(), burn = createBurn(), night = createDim(), cheer = createCheer(), eyes = createEyes();
  const ring = createRing((side) => colorOf(side, last?.match.ffa));
  let shown = null, last = null, time = 0, gone = false, detail = { scatter: 1, particles: 1, distance: 1 }, dust = 0;

  function colorOf(side, ffa) {
    const u = last?.units.find((o) => o.on && (ffa ? o.slot : o.team) === side);
    tint.set(u?.color ?? TEAMS[side % 2].color);
    return [tint.r * 1.5, tint.g * 1.5, tint.b * 1.5];
  }
  const rename = (g) => {
    for (const [from, to] of [['uv1', 'aUv1'], ['color', 'aCol'], ['_extra', 'aExtra']]) if (g.attributes[from]) g.setAttribute(to, g.attributes[from]).deleteAttribute(from);
    return g;
  };
  /** Meshes of a GLB by name, without their scene. */
  async function meshes(path) {
    const { scene } = await assets.glb(path), out = {};
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = new THREE.Mesh(rename(o.geometry), null);
      m.name = o.name;
      m.matrixAutoUpdate = false;
      m.matrix.copy(o.matrixWorld);
      m.matrixWorld.copy(o.matrixWorld);
      out[o.name] = m;
    });
    return out;
  }
  /** Several copies of a mesh as one geometry in world space. */
  function copies(mesh, places) {
    const g = mesh.geometry, n = g.attributes.position.count, out = new THREE.BufferGeometry(), v = new THREE.Vector3(), N = new THREE.Matrix3();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['aCol', 4]]) {
      const data = new Float32Array(n * size * places.length), from = g.attributes[name];
      places.forEach((place, k) => {
        M.multiplyMatrices(place, mesh.matrix);
        N.getNormalMatrix(M);
        for (let i = 0; i < n; i++) {
          if (size === 3) {
            v.fromBufferAttribute(from, i);
            if (name === 'position') v.applyMatrix4(M);
            else v.applyMatrix3(N).normalize();
            v.toArray(data, (k * n + i) * 3);
          } else for (let c = 0; c < size; c++) data[(k * n + i) * size + c] = from.getComponent(i, c);
        }
      });
      out.setAttribute(name, new THREE.BufferAttribute(data, size));
    }
    const index = [];
    places.forEach((_, k) => { for (let i = 0; i < g.index.count; i++) index.push(g.index.getX(i) + k * n); });
    out.setIndex(index);
    out.computeBoundingSphere();
    return out;
  }

  async function load(id, onProgress) {
    const root = new THREE.Group(), dir = 'world/' + id, shared = createShared(id, gain / (engine.look.exposure ?? 1.05)), own = [], names = Object.entries(TEXTURES[id]);
    root.name = 'arena-' + id;
    root.visible = false;
    let done = 0;
    const count = (p) => p.then((v) => (onProgress?.(++done / (names.length + 4)), v)), t = {};
    const [parts, land, info, faces, tufts] = await Promise.all([
      count(meshes(dir + '.glb')), count(meshes(dir + '-land.glb')), count(assets.json(dir + '.json')), count(assets.texture('world/crowd.webp', { srgb: true, flipY: false, anisotropy: 2 })),
      id === 'tusk' ? assets.bytes('world/tusk-grass.bin') : null,
      ...names.map(([name, [srgb = 0, tiled = 0]]) => count(assets.texture(dir + '/' + name + '.webp', { srgb: !!srgb, repeat: tiled ? 1 : 0, flipY: false, anisotropy: /^pano/.test(name) ? 2 : phone ? 2 : 4 })).then((map) => (t[name] = map))),
    ]);
    if (gone) return null;
    const keep = (material) => (own.push(material), material);
    const put = (mesh, material, extra) => {
      mesh.material = material;
      Object.assign(mesh, extra);
      root.add(mesh);
      return mesh;
    };
    const arena = { id, root, shared, own, t, trees: [], gates: [], things: {} };
    const noise = id === 'tusk' ? { a: t.dirt_n, b: t.gravel_n } : { a: t.snow_n, b: t.skifer_n };
    const atlas = (name, o) => keep(atlasMaterial(shared, { c: t[name + '_c'], n: t[name + '_n'], orm: t[name + '_orm'], ...o })), baked = { lm: t.lm_static, sun: t.sun_static };

    // Walls and floor.
    const walls = id === 'tusk'
      ? {
          pillar: atlas('pillar', { ...baked, dust: 0.4, grade: [1.05, 1.1, 0.98], bounce: 1, shadow: true }), wood: atlas('wood', { ...baked, dust: 0.75, grade: [1.62, 1.58, 0.92], bounce: 0.28, mean: [0.15, 0.046, 0.015] }),
          trim: atlas('trim', { ...baked, dust: 0.16, bounce: 0.7 }),
        }
      : {
          mur: atlas('mur', { ...baked, snow: 1, floor: 0.16, snowMap: t.snow_n }), pryd: atlas('pryd', { ...baked, floor: 0.24, snowMap: t.snow_n }),
          statue: atlas('statue', { ...baked, floor: 0.42, snowMap: t.snow_n, shadow: true, eyes: LION_EYES }),
        };
    walls.gate = id === 'tusk' ? atlas('trim', { shade: true }) : atlas('pryd', { shade: true, snowMap: t.snow_n });
    walls.ground = keep(id === 'tusk'
      ? sandGround(shared, { dirt: t.dirt_c, dirtN: t.dirt_n, dirt2: t.dirt2_c, gravel: t.gravel_c, gravelN: t.gravel_n, grass: t.grass_c, mask: t.ground_mask, foot: t.foot_n, lm: t.lm_ground, sun: t.sun_ground })
      : slateGround(shared, { plan: t.gulv, mask: t.gulv_maske, slate: t.skifer_c, slateN: t.skifer_n, light: t.lys_c, snow: t.snow_n, lm: t.lm_ground, sun: t.sun_ground }));
    for (const [name, mesh] of Object.entries(parts)) {
      if (/^(gate|barricade|glow)/.test(name)) continue;
      const kind = name.split('_')[0];
      put(mesh, walls[kind], { receiveShadow: kind === 'ground' || kind === 'pillar' || kind === 'statue' });
    }
    // Shadows of the scenery are painted. These simple shapes put fighters into the shade of pillars and fence.
    root.add(casters(id, keep));

    // Two gates of two parts each.
    for (const side of [1, -1]) {
      const g = new THREE.Group(), lower = new THREE.Group(), upper = new THREE.Group();
      g.position.set(0, 0, id === 'tusk' ? side * 36.52 : side * 35.88);
      g.rotation.y = side > 0 ? Math.PI : 0;
      for (const [group, name] of [[lower, 'gateLower'], [upper, 'gateUpper']]) {
        const m = new THREE.Mesh(parts[name].geometry, walls.gate);
        m.applyMatrix4(parts[name].matrix);
        m.castShadow = !phone;
        group.add(m);
      }
      upper.position.z = -0.16;
      g.add(lower, upper);
      root.add(g);
      arena.gates.push({ lower, upper });
    }

    // Barricades: tusks and logs of the original fence.
    if (id === 'tusk') {
      const places = ARENAS.tusk.solids.filter((s) => s.kind === 'spikes').map((s) => new THREE.Matrix4().makeRotationY(Math.atan2(s.x, s.z)).setPosition(s.x, 0, s.z));
      const wood = atlas('wood', { dust: 0.6, grade: [1.62, 1.58, 0.92], mean: [0.15, 0.046, 0.015], shadow: true }), trim = atlas('trim', { dust: 0.1, shadow: true, tint: [1.12, 1.05, 0.98] });
      root.add(Object.assign(new THREE.Mesh(copies(parts.barricade_wood, places), wood), { name: 'barricade_wood', receiveShadow: true, castShadow: true }), Object.assign(new THREE.Mesh(copies(parts.barricade_trim, places), trim), { name: 'barricade_trim', receiveShadow: true, castShadow: true }));
    }

    // The landscape.
    for (let k = 0; k < 4; k++) root.add(Object.assign(new THREE.Mesh(panoQuarter(k), keep(panoMaterial(shared, t['pano_' + k]))), { name: 'pano_' + k, renderOrder: 3 }));
    const ground = id === 'tusk'
      ? tuskLand(shared, { dirtN: t.dirt_n, gravelN: t.gravel_n, grass: t.grass_c, cliff: t.cliff_c, bark: t.bark_c, leaves: t.leaves, light: t.land_light })
      : lionLand(shared, { fjell: t.fjell_near, snow: t.snow_n });
    Object.values(ground).forEach(keep);
    for (const [name, mesh] of Object.entries(land)) if (/^(hills|rocks)/.test(name)) put(mesh, ground[name.split('_')[0]], { renderOrder: 2 });
    plant(arena, land, info.trees, ground);

    // Grass.
    if (tufts) {
      const view = new DataView(tufts.buffer ?? tufts, tufts.byteOffset ?? 0), n = view.byteLength >> 3, pos = new Float32Array(n * 4), rnd = new Float32Array(n * 2), g = new THREE.InstancedBufferGeometry(), base = tuftGeometry(3);
      for (let i = 0; i < n; i++) {
        const o = i * 8;
        pos.set([view.getInt16(o, true) / 100, view.getInt16(o + 2, true) / 100, view.getInt16(o + 4, true) / 100, view.getUint8(o + 6) / 400], i * 4);
        rnd.set([(view.getUint8(o + 7) / 255) * TAU, (i * 0.618) % 1], i * 2);
      }
      for (const name in base.attributes) g.setAttribute(name, base.attributes[name]);
      g.setIndex(base.index);
      g.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 4));
      g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 2));
      arena.grass = { geometry: g, full: Math.min(n, phone ? 1700 : 4200) };
      root.add(Object.assign(new THREE.Mesh(g, keep(grassMaterial(shared, { lm: t.lm_ground, sun: t.sun_ground, gravelN: t.gravel_n, bodies }))), { name: 'grass', frustumCulled: false }));
    }

    // Cloth, fire, air, people.
    const cloth = clothGeometry(5, phone ? 7 : 10);
    for (const kind of new Set(info.banners.map((b) => b.kind))) {
      const m = bannerMesh(shared, cloth, createBanners(shared, info.banners.filter((b) => b.kind === kind), t[id === 'lion' ? 'fane' : 'banner_' + kind]));
      root.add(m), keep(m.material);
    }
    arena.wall = createFireWall(shared, noise), arena.hot = createRingFlames(shared, noise), arena.air = createAir(shared, id);
    for (const m of [createTorches(shared, noise, info), arena.wall, arena.hot, arena.air.points]) if (m) root.add(m), keep(m.material);
    const plank = keep(propMaterial(shared, { map: t.tre_c ?? t.lys_c, shade: true }));
    for (const side of [1, -1]) root.add(Object.assign(new THREE.Mesh(standsGeometry(id, side), plank), { name: 'stands' }));
    arena.crowd = createCrowd(shared, faces, { count: phone ? 160 : 230, seed: id === 'tusk' ? 11 : 12 });
    root.add(arena.crowd.mesh), keep(arena.crowd.mesh.material);

    // Things from the rules.
    const prop = keep(propMaterial(shared, { map: t.tre_c ?? t.lys_c, instanced: true, glow: true })), shapes = { barrel: barrelGeometry, drumstick: drumstickGeometry, totem: totemGeometry };
    for (const kind in MOVING) {
      const m = new THREE.InstancedMesh(shapes[kind](), prop, MOVING[kind]);
      Object.assign(m, { name: kind, castShadow: true, receiveShadow: true, frustumCulled: false, count: 0, visible: false });
      for (let i = 0; i < MOVING[kind]; i++) m.setColorAt(i, tint.set('#ffffff'));
      root.add(m);
      arena.things[kind] = { mesh: m, seen: new Map() };
    }
    engine.scene.add(root);
    apply(arena);
    return arena;
  }

  /** Simple shapes that only exist for the shadow map. */
  function casters(id, keep) {
    const pos = [], index = [];
    const tube = (x, z, rows, sides = 12, rx = 1, rz = 1, open = null) => rows.forEach(([r, y], j) => {
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * TAU, n = pos.length / 3;
        pos.push(x + Math.sin(a) * r * rx, y, z + Math.cos(a) * r * rz);
        if (i && j && !open?.(a)) index.push(n - sides - 2, n - 1, n - sides - 1, n - sides - 1, n - 1, n);
      }
    });
    for (const s of ARENAS[id].solids) if (s.kind !== 'spikes') tube(s.x, s.z, [[s.r * 0.93, 0], [s.r * 0.9, s.low * 0.85], [s.shaft, s.low], [s.shaft, s.high], [0.01, s.high]]);
    tube(0, 0, [[1, 0], [1, 4.4]], 72, FIELD.rx + 0.7, FIELD.rz + 0.7, (a) => Math.abs(Math.sin(a)) < 0.16);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return Object.assign(new THREE.Mesh(g, keep(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))), { name: 'casters', castShadow: true, renderOrder: -1 });
  }

  function plant(arena, land, trees, ground) {
    const kinds = {};
    trees.forEach((row, i) => {
      const lion = typeof row[0] === 'number', [x, y, z, size, yaw] = lion ? row : row.slice(1), kind = lion ? 'gran' + row[5] : row[0], k = (kinds[kind] ??= { pos: [], rnd: [] }), r = Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1;
      k.pos.push(x, y, z, size);
      k.rnd.push(yaw, 0.88 + r * 0.24, 0, (r * 7.3) % 1);
    });
    for (const [kind, { pos, rnd }] of Object.entries(kinds)) {
      for (const [name, material] of [[kind + '_stamme', ground.bark], [kind + '_lov', ground.leaves], [kind, ground.fir]]) {
        const from = land[name];
        if (!from) continue;
        const g = new THREE.InstancedBufferGeometry();
        for (const key in from.geometry.attributes) g.setAttribute(key, from.geometry.attributes[key]);
        g.setIndex(from.geometry.index);
        g.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(pos), 4));
        g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(new Float32Array(rnd), 4));
        g.instanceCount = pos.length / 4;
        const m = Object.assign(new THREE.Mesh(g, material), { name: 'plant_' + name, frustumCulled: false, matrixAutoUpdate: false, renderOrder: 1 });
        m.matrix.copy(from.matrix), m.matrixWorld.copy(from.matrix);
        arena.root.add(m);
        arena.trees.push({ geometry: g, full: pos.length / 4 });
      }
    }
  }

  function apply(arena) {
    if (arena.grass) arena.grass.geometry.instanceCount = Math.round(arena.grass.full * detail.scatter);
    arena.crowd.share(0.45 + 0.55 * detail.particles);
    arena.air.points.geometry.setDrawRange(0, Math.round(arena.air.full * detail.particles * (phone ? 0.6 : 1)));
    for (const p of arena.trees) p.geometry.instanceCount = Math.max(1, Math.round(p.full * Math.min(1, 0.4 + 0.6 * detail.distance)));
  }
  const ready = new Map();
  engine.quality.use({
    quality(q) {
      detail = { scatter: q.scatter ?? 1, particles: q.particles ?? 1, distance: q.distance ?? 1 };
      ready.forEach(apply);
    },
  });

  /** Barrels, drumstick, totems. */
  function place(arena, frame, dt) {
    for (const [kind, { mesh, seen }] of Object.entries(arena.things)) {
      let n = 0;
      for (const thing of frame.things) {
        if (thing.kind !== kind || n >= MOVING[kind]) continue;
        let s = seen.get(thing.id);
        if (!s) seen.set(thing.id, (s = { x: thing.x, z: thing.z, spin: 0, age: 0, yaw: thing.yaw }));
        s.age += dt;
        s.at = time;
        const grow = Math.min(1, s.age / 0.35), pop = 1 + Math.sin(Math.min(1, s.age / 0.45) * Math.PI) * 0.18;
        if (kind === 'barrel') {
          const dx = thing.x - s.x, dz = thing.z - s.z, way = Math.hypot(dx, dz);
          if (way > 0.001 && way < 3) (s.yaw = Math.atan2(dx, dz)), (s.spin += way / 0.68);
          M.compose(P.set(thing.x, thing.y + 0.68 + Math.abs(Math.sin(s.spin * 1.5)) * 0.06, thing.z), Q.setFromEuler(E.set(s.spin, s.yaw, 0, 'YXZ')), S.setScalar(1));
        } else if (kind === 'drumstick') {
          M.compose(P.set(thing.x, thing.y + 1.05 + Math.sin(time * 2.1) * 0.14, thing.z), Q.setFromEuler(E.set(0.35, time * 1.3, 0.25, 'YXZ')), S.setScalar(1.15 * grow * pop));
        } else {
          M.compose(P.set(thing.x, thing.y - (1 - grow) * 1.6, thing.z), Q.setFromEuler(E.set(0, thing.yaw + Math.sin(time * 2) * 0.05, 0, 'YXZ')), S.set(1, pop, 1));
        }
        s.x = thing.x, s.z = thing.z;
        mesh.setMatrixAt(n, M);
        mesh.setColorAt(n, kind === 'totem' ? teams[thing.team] ?? tint.set('#ffc53d') : tint.set('#ffffff'));
        n++;
      }
      for (const [key, s] of seen) if (s.at !== time) seen.delete(key);
      mesh.count = n;
      mesh.visible = n > 0;
      if (n) (mesh.instanceMatrix.needsUpdate = true), (mesh.instanceColor.needsUpdate = true);
    }
  }

  function paint(arena, frame, dt) {
    const u = arena.shared.uniforms;
    u.uTime.value = time;
    u.uDim.value = night.value;
    u.uFire.value.set(burn.radius, burn.power, burn.flicker, 0);
    u.uRing.value.set(ring.x, ring.z, 7, ring.power);
    u.uRingCol.value.setRGB(...ring.color);
    u.uNext.value.set(ring.next.x, ring.next.z, 7, ring.next.power);
    u.uEyes.value = eyes.value * (0.85 + 0.15 * Math.sin(time * 23));
    arena.wall.visible = burn.power > 0;
    arena.hot.visible = ring.power > 0.01;
    arena.hot.material.uniforms.uHot.value = ring.contested;
    arena.crowd.update(cheer);
    arena.gates.forEach((g, i) => {
      const lift = gateLift(gates.gates[i].open, time, gates.gates[i].moving);
      g.lower.position.y = lift.lower;
      g.upper.position.y = lift.upper;
    });
    // Grass bends under the fighters.
    let n = 0;
    for (const b of frame.units) if (b.on && n < 8) bodies[n++].set(b.x, b.z, 0.9, Math.max(0, 1 - b.y));
    while (n < 8) bodies[n++].w = 0;
    // Sparks along the wall of fire near the player, sand under a moving gate.
    dust -= dt;
    if (dust <= 0) {
      dust = 0.09;
      if (burn.power > 0.3) {
        const a = Math.atan2(focus.x, focus.z) + (Math.random() - 0.5) * 1.6, x = Math.sin(a) * burn.radius, z = Math.cos(a) * burn.radius;
        if ((x / FIELD.rx) ** 2 + (z / FIELD.rz) ** 2 < 1) engine.particles?.emit('ember', P.set(x, 0.6 + Math.random() * 2, z), { count: 2 });
      }
      gates.gates.forEach((g, i) => g.moving && engine.particles?.emit('dust', P.set((Math.random() - 0.5) * 7, 0.2, i ? -36 : 36), { count: 2, scale: 1.4 }));
    }
    place(arena, frame, dt);
  }

  // Real lights follow the darkness.
  const mood = { sun: 0, sky: 0, env: 0, fog: new THREE.Color() };
  function remember() {
    mood.sun = engine.look.sunIntensity, mood.sky = engine.look.ambient, mood.fog.copy(engine.scene.fog?.color ?? mood.fog), (mood.env = 0.5);
  }
  let dark = -1;
  function darken() {
    if (dark === night.value) return;
    dark = night.value;
    engine.sun.light.intensity = mood.sun * (1 - 0.72 * dark);
    engine.ambient.light.intensity = mood.sky * (1 - 0.55 * dark);
    engine.scene.environmentIntensity = mood.env * (1 - 0.55 * dark);
    engine.scene.fog?.color.copy(mood.fog).multiplyScalar(1 - 0.8 * dark);
  }

  return {
    preload(id, onProgress) {
      if (!loaded.has(id)) loaded.set(id, load(id, onProgress).then((arena) => (arena && ready.set(id, arena), arena), (error) => (loaded.delete(id), Promise.reject(error))));
      return loaded.get(id).then(() => {});
    },
    show(id) {
      if (shown === id || !loaded.has(id)) return;
      shown = id;
      loaded.get(id).then((arena) => {
        if (!arena || shown !== id) return;
        engine.mood(id);
        remember();
        dark = -1;
        for (const other of ready.values()) {
          other.root.visible = other === arena;
          // Phones keep only one arena in graphics memory. The pictures stay decoded, so coming back is quick.
          if (phone && other !== arena) for (const map of Object.values(other.t)) map.dispose();
        }
      }, () => {});
    },
    update(frame, dt) {
      last = frame;
      time = (time + dt) % 3600;
      gates.update(frame, dt), burn.update(frame, dt), ring.update(frame, dt), night.update(dt), cheer.update(frame, dt), eyes.update(dt);
      const who = frame.watch;
      engine.follow(focus.set(who?.x ?? 0, 0, who?.z ?? 0));
      const arena = ready.get(shown);
      if (!arena?.root.visible) return;
      darken();
      paint(arena, frame, dt);
    },
    onEvent(event, frame) {
      gates.onEvent(event), cheer.onEvent(event, frame), eyes.onEvent(event);
    },
    height: () => 0,
    dim: (share, ms) => night.set(share, ms),
    /** For tests and the demo page. */
    get debug() {
      return { arena: ready.get(shown), gates, burn, ring, night, cheer, eyes, ready };
    },
    dispose() {
      gone = true;
      for (const { root, own } of ready.values()) {
        root.removeFromParent();
        root.traverse((o) => o.geometry?.dispose());
        for (const material of own) material.dispose();
      }
      ready.clear(), loaded.clear();
      shown = null;
    },
  };
}

// The picture. One three.js pipeline draws both worlds, the furniture, the cats, the water and every funny moment.
// Interface: docs/PLAN.md 3 and 4. It reads only the Frame and the world's kit, look and theme, and decides nothing.
//   surface.js  the painted material       field.js   baked light      props.js   furniture, motion.js its movements
//   cats.js     cats, catkit.js, catpose.js            fx.js      water and events      air.js    sky, weather, wet ground, streams
//   director.js cameras of Reveal and podium, shake    mood.js    look.js of a world as numbers       quality.js  levels
import * as THREE from 'three';
import { createPost, createQuality, createRenderer, createSun } from '../../../../shared/gfx.js';
import { DEG } from '../core/math.js';
import { placeFixtures } from '../core/space.js';
import { bakeField } from './field.js';
import { mergeMeshes, toGeometry } from './geometry.js';
import { createLightUniforms, surfaceMaterial, volume } from './surface.js';
import { createPropField } from './props.js';
import { createCats } from './cats.js';
import { createEffects } from './fx.js';
import { createAir } from './air.js';
import { createDirector } from './director.js';
import { createMood } from './mood.js';
import { LEVELS } from './quality.js';

const BUDGET = 7; // ms of building work per picture while a round loads

export function createView(root, { worlds, onProgress = () => {}, onReady = () => {} }) {
  const gfx = createRenderer(root, { pixelBudgetDesktop: 2.2e6, pixelBudgetPhone: 8.7e5, toneMapping: 'neutral', background: '#0d0a14' }), { renderer } = gfx;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(56, 1, 0.07, 240), light = createLightUniforms();
  scene.name = 'rooftails';
  camera.rotation.order = 'YXZ';
  const post = createPost(gfx, { aa: 'msaa', ssao: 0.75, ssaoRadius: 0.42, bloomThreshold: 1.05, bloomRadius: 0.72, sharpen: 0.3 });
  const quality = createQuality(gfx, { levels: LEVELS, graphicsOptions: ['resolution', 'fps', 'reflections', 'rain'] });
  const sun = createSun(scene, { area: 34, depth: 60, mapSize: 2048 });
  const solid = surfaceMaterial(light, { defines: { SWAY: '0.6' } }), loose = surfaceMaterial(light);
  const props = createPropField(scene, light, loose), director = createDirector(camera, props), cats = createCats(scene, light), air = createAir(scene, light, gfx, sun);
  const fx = createEffects({ scene, light, camera, props, cats, post, director, gfx });
  const taste = { shake: 1, flashes: true, fov: 0 }, focus = new THREE.Vector3(), V = new THREE.Vector3();

  let stepper = null, world = null, level = null, mood = null, job = null, key = '', shown = '', last = null, clock = 0, before = null, lag = 0, stall = 0, extras = null, dirty = true, prepared = null;
  let sceneCalls = { calls: 0, triangles: 0 };

  // ---- building ------------------------------------------------------------------------------------------------------

  /** Everything of a world that does not change between rounds */
  function* buildWorld(next, round) {
    const { kit, layout, look } = next, group = new THREE.Group(), geometries = [];
    unload();
    world = next;
    mood = createMood(look);
    dirty = true;
    group.name = 'world ' + next.id;
    level = { group, chunks: [], moving: [], geometries, effects: null, field: null };
    yield [0.03, 'Building the roofs'];
    for (const c of kit.scene(layout)) {
      const g = toGeometry(c.mesh), mesh = new THREE.Mesh(g, solid);
      geometries.push(g);
      mesh.name = c.name;
      mesh.castShadow = c.cast !== false && !c.far;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
      level.chunks.push({ mesh, zone: c.zone ?? -1, far: !!c.far });
      yield [0.05 + 0.15 * (level.chunks.length / (level.chunks.length + 4)), 'Building the roofs'];
    }
    // Counters and ledges belong to the furniture scenes. One mesh per zone.
    const byZone = new Map();
    for (const p of layout.places)
      for (const f of placeFixtures({ ...p, y: p.y ?? round.space.floor(p.x, p.z)?.y ?? 0 }, layout)) {
        const zone = round.space.zoneAt(f.x, f.z);
        if (!byZone.has(zone)) byZone.set(zone, []);
        byZone.get(zone).push({ mesh: kit.fixture(f.skin, f.w, f.h, f.d), x: f.x, y: f.y, z: f.z, yaw: f.yaw * DEG });
      }
    for (const [zone, parts] of byZone) {
      const g = toGeometry(mergeMeshes(parts)), mesh = new THREE.Mesh(g, solid);
      geometries.push(g);
      mesh.name = 'fixtures ' + zone;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      level.chunks.push({ mesh, zone, far: false });
    }
    yield [0.22, 'Building the roofs'];
    for (const m of kit.moving(layout)) {
      const g = toGeometry(m.mesh), mesh = new THREE.Mesh(g, solid);
      geometries.push(g);
      mesh.name = m.id;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.position.set(m.x, m.y, m.z);
      mesh.rotation.order = 'YXZ';
      group.add(mesh);
      level.moving.push({ ...m, mesh, base: m.yaw * DEG });
    }
    // Light
    const d = sun.direction, bake = bakeField(layout, round.space, { sun: [d.x, d.y, d.z] });
    for (;;) {
      const step = bake.next();
      if (step.done) {
        level.field = step.value;
        break;
      }
      yield [0.24 + 0.3 * step.value, 'Lighting the lanterns'];
    }
    const f = level.field;
    level.volumes = [volume(f.light, f), volume(f.flow, f)];
    light.uField.value = level.volumes[0];
    light.uFlow.value = level.volumes[1];
    light.uFieldMin.value.fromArray(f.min);
    light.uFieldInv.value.set(1 / (f.nx * f.cell), 1 / (f.ny * f.cell), 1 / (f.nz * f.cell));
    // Furniture
    const work = props.build(kit);
    for (;;) {
      const step = work.next();
      if (step.done) break;
      yield [0.54 + 0.34 * step.value, 'Unpacking the furniture'];
    }
    air.load(next, level.field);
    cats.skin(next.id);
    const q = quality.settings, ctx = { THREE, scene: group, camera, layout, geometry: toGeometry, material: solid, quality: q };
    level.effects = look.effects?.(ctx) ?? null;
    level.effects?.quality?.(q);
    scene.add(group);
    yield [0.9, 'Waking the cats'];
  }

  function* loadRound(round) {
    const fresh = world?.id !== round.world.id;
    if (fresh) yield* buildWorld(worlds[round.world.id] ?? round.world, round);
    // Shutters in front of closed zones, one mesh
    if (extras) {
      extras.removeFromParent();
      extras.geometry.dispose();
      extras = null;
    }
    const { layout, kit } = world, shut = layout.shutters.filter((s) => s.zones.some((z) => !round.open[z]));
    if (shut.length) {
      extras = new THREE.Mesh(toGeometry(mergeMeshes(shut.map((s) => ({ mesh: kit.shutter(layout, s), x: s.x, y: s.y, z: s.z, yaw: (s.yaw ?? 0) * DEG })))), solid);
      extras.name = 'shutters';
      extras.castShadow = extras.receiveShadow = true;
      scene.add(extras);
    }
    props.load(round);
    fx.load(round, world);
    director.load(round, world);
    zones(round);
    if (fresh) {
      // Compile and upload behind the loading bar instead of in the first second of play.
      let ready = false;
      pose(last);
      prepared = round.key;
      gfx.warmup(scene, camera).then(() => (ready = true), () => (ready = true));
      while (!ready) yield [0.95, 'Waking the cats'];
    }
    quality.hold(2);
  }

  function zones(round) {
    const all = quality.settings.closed;
    for (const c of level?.chunks ?? []) c.mesh.visible = c.zone < 0 || all || round.open[c.zone];
  }

  function unload() {
    if (!level) return;
    level.effects?.dispose?.();
    level.group.removeFromParent();
    for (const g of level.geometries) g.dispose();
    for (const v of level.volumes ?? []) v.dispose();
    air.unload();
    level = null;
  }

  /** A few milliseconds of building per picture, so the page stays alive and the bar moves. */
  function work(frame) {
    if (frame.round && frame.round.key !== key) {
      key = frame.round.key;
      job = loadRound(frame.round);
      job.key = key;
    }
    if (!job) {
      // The same furniture in a new object (reconnect, practice again): only the pointers change.
      if (frame.round && props.round && frame.round !== props.round) {
        props.load(frame.round);
        fx.load(frame.round, world);
        director.load(frame.round, world);
      }
      return;
    }
    const from = performance.now();
    do {
      const step = job.next();
      if (step.done) {
        shown = job.key;
        job = null;
        onProgress(1, 'Ready');
        onReady(shown);
        return;
      }
      onProgress(step.value[0], step.value[1]);
      if (prepared === job.key) break;
    } while (performance.now() - from < view.budget);
  }

  // ---- every picture --------------------------------------------------------------------------------------------------

  function pose(frame) {
    if (!frame) return;
    const c = frame.camera;
    camera.position.set(c.x, c.y, c.z);
    camera.rotation.set(c.pitch, c.yaw, 0);
    const fov = c.fov + taste.fov * (1 - 0.6 * (c.zoom ?? 0)), aspect = gfx.width / Math.max(1, gfx.height);
    if (Math.abs(camera.fov - fov) > 0.005 || camera.aspect !== aspect) {
      camera.fov = fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    focus.set(frame.me.x, frame.me.y, frame.me.z);
  }

  /** look.js to uniforms, sky, fog and grade */
  function applyMood(changed) {
    if (!changed && !dirty) return;
    dirty = false;
    const { n, c } = mood, col = (u, key, k = 1) => u.value.setRGB(c(key)[0] * k, c(key)[1] * k, c(key)[2] * k);
    sun.setDirection(n('sun.azimuth'), n('sun.elevation'));
    light.uSunDir.value.copy(sun.direction);
    col(light.uSun, 'sun.color', n('sun.intensity') * 0.4);
    col(light.uSky, 'sky.light', n('sky.intensity') * 0.46);
    col(light.uGround, 'sky.ground', n('sky.intensity') * 0.4);
    light.uInside.value = n('sky.inside');
    light.uShade.value = n('sun.shadow');
    col(light.uFog, 'fog.color');
    light.uFogRange.value.set(n('fog.near'), n('fog.far'));
    col(light.uRim, 'surface.rim', n('surface.rimStrength'));
    light.uBrush.value = n('surface.brush');
    light.uWet.value = n('surface.wet');
    light.uLamp.value = 4 * n('lampPower');
    light.uGlow.value = 0.5 + 1.9 * Math.min(1.3, n('lampPower'));
    renderer.toneMappingExposure = n('post.exposure');
    const hex = (v) => new THREE.Color().setRGB(v[0], v[1], v[2], THREE.SRGBColorSpace);
    post.set({ bloom: n('post.bloom'), saturation: n('post.saturation'), contrast: n('post.contrast'), vignette: n('post.vignette'), lift: hex(c('post.lift')), gain: hex(c('post.gain')) });
    air.mood(mood);
  }

  function draw(frame) {
    last = frame;
    work(frame);
    const real = before === null ? 0 : Math.max(0, Math.min(0.1, frame.clock - before));
    before = frame.clock;
    gfx.timeScale = real > 0 ? 1 : 0; // clouds, stars and weather of the shared library stand still with the clock
    // Hit-stop: water, cats and furniture freeze for a moment and catch up, the camera never does.
    let dt = real;
    if (stall > 0) {
      const hold = Math.min(stall, real);
      stall -= hold;
      lag += hold * 0.92;
      dt = real - hold * 0.92;
    } else if (lag > 0) {
      const back = Math.min(lag, real * 0.35);
      lag -= back;
      dt = real + back;
    }
    clock += dt;
    light.uTime.value = clock % 3600;
    pose(frame);
    if (!mood) return;
    const event = frame.match.event, night = event?.id === 'dark' && frame.time < event.until + 200;
    applyMood(mood.update(real, frame.match.phase === 'tail' || (frame.match.phase === 'reveal' && mood.tail > 0.5), night));
    const ready = !!level?.group.parent && props.round === frame.round;
    if (ready) {
      for (const e of frame.events) fx.event(e, frame, clock);
      director.update(frame, clock, dt, taste);
      props.update(frame, clock, dt, camera.position, director.extra);
      cats.update(frame, clock, dt, camera, director, props, fx);
      fx.update(frame, clock, dt, taste);
      for (const m of level.moving) swing(m);
      level.effects?.update?.(dt, frame);
    }
    camera.updateMatrixWorld();
    camera.getWorldDirection(V);
    V.y = 0;
    const area = quality.settings.area;
    sun.update(V.normalize().multiplyScalar(area * 0.22).add(director.active ? director.focus : focus));
    air.update(frame, clock, dt, camera, focus, ready ? round() : null);
    light.uSize.value.set(gfx.canvas.width, gfx.canvas.height);
    light.uMirrorOn.value = 0;
    if (ready && quality.settings.reflections) air.reflect(renderer, scene, camera, frame, props);
    gfx.render(scene, camera);
    const { calls, triangles } = renderer.info.render;
    sceneCalls = { calls, triangles };
  }
  const round = () => props.round;

  function swing(m) {
    const bell = m.id.startsWith('bell'), t = bell ? clock - (fx.bells.get(Number(m.id.slice(4))) ?? -99) : 99, own = t < 6 ? Math.exp(-0.7 * t) * Math.sin(t * 5.2) : 0, a = m.swing ?? [0, 0, 0], s = m.spin ?? [0, 0, 0], idle = bell ? 0 : Math.sin(clock * 0.9 + m.x);
    m.mesh.rotation.set(s[0] * clock + a[0] * (own + idle), m.base + s[1] * clock + a[1] * (own + idle), s[2] * clock + a[2] * (own + idle));
  }

  quality.use(sun, post, fx, cats, air, director);
  quality.onChange((q) => {
    sun.setArea(q.area);
    props.detail = q.detail;
    for (const m of [solid, loose, cats.material]) {
      const want = { SOFT_SHADOW: q.rich, MIRROR: q.reflections && m === solid, RAINY: q.rich && m === solid };
      let change = false;
      for (const [k, on] of Object.entries(want)) {
        if (on === k in m.defines) continue;
        change = true;
        if (on) m.defines[k] = 1;
        else delete m.defines[k];
      }
      if (change) m.needsUpdate = true;
    }
    level?.effects?.quality?.(q);
    if (props.round) zones(props.round);
  });

  const view = {
    /** step(realSeconds) -> Frame, called before every picture */
    start(step) {
      stepper = step;
      gfx.frame((_, __, raw) => {
        if (view.hold) return;
        const frame = step(raw);
        if (frame) draw(frame);
      });
    },
    get portrait() { return gfx.height > gfx.width; },
    canvas: gfx.canvas,
    /** World point to CSS pixels */
    project(x, y, z) {
      V.set(x, y, z).project(camera);
      return { x: (V.x + 1) * 0.5 * gfx.width, y: (1 - V.y) * 0.5 * gfx.height, ok: V.z < 1 && V.z > -1 };
    },
    viewport() {},
    focus() {},
    settings: (next) => void Object.assign(taste, next),
    handlers: quality.handlers,
    stats: () => ({ ...gfx.stats(), ...sceneCalls, quality: quality.name }),
    /** Milliseconds of building per picture while a round loads */
    budget: BUDGET,
    /** Tools only: true = the loop stands still and only run() draws */
    hold: false,
    /** Tools only: try another look.js on the loaded world without a rebuild */
    relook(look) {
      mood = createMood(look);
      dirty = true;
      air.unload();
      air.load({ ...world, look }, level.field);
    },
    /** Tools only: play some seconds in small steps without waiting for the screen */
    run(seconds, fps = 30) {
      for (let i = Math.max(1, Math.round(seconds * fps)); i > 0; i--) {
        renderer.info.reset();
        draw(stepper(seconds ? 1 / fps : 0));
      }
    },
    /** Freeze water, cats and furniture for a moment. Used by the effects, never touches the camera. */
    stall: (seconds) => void (stall = Math.max(stall, seconds)),
    dispose() {
      unload();
      extras?.geometry.dispose();
      for (const part of [fx, cats, props, air, director]) part.dispose();
      for (const m of [solid, loose]) m.dispose();
      light.uPaint.value.dispose();
      sun.dispose();
      quality.dispose();
      post.dispose();
      gfx.dispose();
    },
    gfx, scene, camera, quality, post, props, cats, fx, air, sun, light, director,
  };
  fx.stall = view.stall;
  return view;
}

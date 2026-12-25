// The stadium: picks the arena of the frame, keeps all parts in step with the match. Owner: arena.
// Exports createArena(ctx): { group, load, update, event, quality, dispose, focus } and READY arenas in ARENA_BUILDERS.
import { createBlobShadows } from '../../../../../shared/gfx.js';
import { ARENAS } from '../../data/arenas.js';
import { FLIGHTS, SLOTS } from '../../protocol.js';
import { ELEMENT, LOOK_OF } from '../look.js';
import { BANNERS, buildColosseum } from './colosseum.js';
import { createCrowd, createMood } from './crowd.js';
import { createBanners, createCrystal, createLed, createShafts, createSkyline, createStandMaterial } from './decor.js';
import { createGoals } from './goals.js';
import { createPitch } from './pitch.js';
import { createWalls } from './walls.js';

/** Files that must be there before the first picture. */
const FILES = [{ path: 'arena/turf.webp', as: 'texture' }, { path: 'arena/skyline.webp', as: 'texture' }, { path: 'arena/trim.webp', as: 'texture' }, { path: 'arena/crowd.webp', as: 'texture' }, { path: 'arena/ribbon.webp', as: 'texture' }, { path: 'arena/banners.webp', as: 'texture' }];

/** Cards in the stands per quality level: desktop, phone. */
export const CROWD = { low: [900, 300], medium: [2600, 900], high: [4000, 1500], ultra: [4000, 1500] };

export function createArena(ctx) {
  const { THREE, scene, assets } = ctx, group = new THREE.Group(), mood = createMood(), glow = new THREE.Color();
  group.name = 'arena'; scene.add(group);
  let id = '', set = null, level = { name: 'medium', shadows: 1024, post: true }, blobs = null, holders = null, flicker = 0, line = 0, lineLeft = 0, hush = 0;

  function mesh(arrays, material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arrays.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(arrays.normal, 3)); g.setAttribute('uv', new THREE.BufferAttribute(arrays.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(arrays.color, 3)); g.setIndex(new THREE.BufferAttribute(arrays.index, 1));
    const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.noMerge = true; return m;
  }
  function build(a) {
    clear();
    const opening = { value: new THREE.Vector4(0, a.goalW / 2, a.goalH, 0) }, parts = [], stand = createStandMaterial(ctx);
    set = { a, opening, parts, stand };
    set.pitch = createPitch(ctx, a); set.walls = createWalls(ctx, a, stand.material, { opening }); set.goals = createGoals(ctx, a);
    group.add(set.pitch.mesh, set.walls.group, set.goals.group);
    parts.push(set.pitch, set.walls, set.goals);
    const bowl = buildColosseum(), solid = mesh(bowl.stand, stand.material);
    solid.name = 'stands'; group.add(solid);
    set.led = createLed(ctx, bowl.led); set.sky = createSkyline(ctx); set.shafts = createShafts(ctx, bowl.towers); set.banners = createBanners(ctx, BANNERS); set.crystal = createCrystal(ctx); set.crowd = createCrowd(ctx, a);
    group.add(set.led.mesh, set.sky.mesh, set.shafts.mesh, set.banners.mesh, set.crystal.group, set.crowd.mesh);
    parts.push(set.led, set.sky, set.shafts, set.banners, set.crystal, set.crowd, { dispose: () => { solid.geometry.dispose(); stand.material.dispose(); } });
    quality(level);
  }
  function clear() { if (!set) return; for (const p of set.parts) p.dispose?.(); group.clear(); set = null; }
  function quality(q) {
    level = q;
    if (blobs) blobs.mesh.visible = !q.shadows;
    if (!set) return;
    const row = CROWD[q.name] ?? CROWD.medium;
    set.crowd?.amount(row[ctx.phone ? 1 : 0]);
    if (set.shafts) set.shafts.mesh.visible = q.name !== 'low';
  }
  /** What the LED band shows for a while */
  const say = (n, seconds) => { line = n; lineLeft = seconds; };

  return {
    group, mood,
    get id() { return id; },
    get set() { return set; },
    async load() {
      await assets.preload(FILES);
      if (!id) { id = 'colosseum'; build(ARENAS[id]); } // built before the first picture, so warmup compiles everything
      blobs = createBlobShadows(scene, { max: SLOTS + 8, color: '#04120a' });
      holders = Array.from({ length: SLOTS + 7 }, (_, i) => { const o = { position: new THREE.Vector3(), visible: false }; blobs.add(o, { radius: i < SLOTS ? 0.62 : 0.3, opacity: i < SLOTS ? 0.5 : 0.55, fade: i < SLOTS ? 4 : 9 }); return o; });
      quality(level);
    },
    quality,
    update(dt, frame, time) {
      if (frame.arena !== id && ARENAS[frame.arena]) { id = frame.arena; build(ARENAS[id]); ctx.world.setLook(LOOK_OF[id] ?? LOOK_OF.colosseum); }
      const { pitch, walls, goals, crystal, crowd, led, shafts, banners, stand, opening } = set, u = pitch.uniforms, o = frame.ball, cam = ctx.world.camera.position;
      opening.value.set(frame.goalX, frame.goalW / 2, frame.goalH, 0);
      goals.update(dt, frame); goals.fade(cam); walls.update(dt); mood.update(dt, frame);
      crystal?.update(dt, frame, time); crowd?.update(dt, mood);
      // light of charged balls on the grass
      for (let i = 0; i < 3; i++) {
        const b = frame.balls[i], g = u.uGlow.value[i];
        if (!b) { g.z *= Math.exp(-8 * dt); continue; }
        const beat = b.charge === 3 ? 0.75 + 0.35 * Math.sin(time * 24) : 1, near = 1 / (1 + Math.max(0, b.y - 0.3) * 0.5);
        g.set(b.x, b.z, g.z + ((0.16 + b.charge * 0.5) * beat * near - g.z) * Math.min(1, dt * 14), 0.55 - b.charge * 0.09);
        glow.set(b.charge ? ELEMENT[FLIGHTS[b.el]] ?? '#ffffff' : '#dff2ff'); u.uGlowColor.value[i].lerp(glow, Math.min(1, dt * 10));
      }
      const f = ctx.camera?.focus; if (f) { u.uFocus.value.x += (f.x - u.uFocus.value.x) * Math.min(1, dt * 5); u.uFocus.value.y += (f.z - u.uFocus.value.y) * Math.min(1, dt * 5); }
      u.uIce.value += ((frame.ice ? 0.55 : 0) - u.uIce.value) * Math.min(1, dt * 2);
      // lamps: steady, flicker after a flux goal, a little lower while a bomb ticks
      flicker = Math.max(0, flicker - dt); hush += (mood.duck * 0.3 - hush) * Math.min(1, dt * 4);
      const shake = flicker > 0 && !ctx.reduce ? 0.55 + 0.45 * Math.sin(time * 31) * Math.sin(time * 17) : 1;
      stand.uniforms.uGlow.value = 2.1 * shake; stand.uniforms.uLift.value = 1.42 - hush; if (crowd) crowd.uniforms.uLight.value = 1 - hush * 0.8;
      if (shafts) shafts.uniforms.uStrength.value = 0.085 * shake;
      const w = stand.uniforms.uWave.value; if (w.w < 5) w.w += dt;
      if (banners) banners.time.value = time;
      if (led) {
        lineLeft -= dt;
        const danger = o && o.charge === 3 && o.fuse > 0, show = lineLeft > 0 ? line : danger ? 3 : frame.phase === 'golden' ? 4 : 0;
        led.uniforms.uLine.value = show; led.uniforms.uShift.value = (led.uniforms.uShift.value + dt * (show === 0 ? 0.035 : show === 3 ? 0.3 : 0.16)) % 1; led.uniforms.uPower.value = (show === 0 ? 1.15 : 1.9) * (show && !ctx.reduce ? 0.85 + 0.25 * Math.sin(time * 9) : 1);
      }
      // round shadows under everybody when there is no shadow map
      if (blobs?.mesh && !level.shadows) {
        for (let i = 0; i < SLOTS; i++) { const b = frame.bodies[i], h = holders[i]; h.visible = !!b; if (b) h.position.set(b.x, b.y, b.z); }
        for (let i = 0; i < 7; i++) { const b = frame.balls[i], h = holders[SLOTS + i]; h.visible = !!b; if (b) h.position.set(b.x, Math.max(0, b.y - b.r), b.z); }
        blobs.update();
      }
    },
    event(name, d) {
      if (!set) return;
      if (name === 'wall' && d.p) set.walls.hit(d.p[0], d.p[1], d.p[2], d.v ?? 12);
      else if (name === 'post' && d.p) { set.goals.ring(d.p[2], d.v ?? 15); mood.wow(0, 0.3); mood.wow(1, 0.3); }
      else if (name === 'goal' && d.p) {
        const big = d.value > 1;
        set.goals.catch(d.p[2], d.p[0], d.p[1], Math.max(12, (d.kmh ?? 70) / 3.6)); mood.goal(d.team, big); say(d.team === 0 ? 1 : 2, 7);
        if (big) { flicker = 0.7; const c = glow.set(d.team === 0 ? '#2e8bff' : '#ff3b4e'); set.stand.uniforms.uWave.value.set(c.r * 2.4, c.g * 2.4, c.b * 2.4, 0); }
      } else if (name === 'save') mood.wow(d.s >> 2, 0.5);
      else if (name === 'overload') { flicker = 0.4; mood.wow(0, 0.6); mood.wow(1, 0.6); if (d.p) set.walls.hit(d.p[0], d.p[1] + 1, d.p[2], 6); }
      else if (name === 'phase') { if (d.p === 'kickoff') set.crystal?.drop(); if (d.p === 'golden') say(4, 6); }
      else if (name === 'steal' || name === 'ankle' || name === 'clash') { const s = d.s ?? d.a; if (s !== undefined) mood.wow(s >> 2, 0.3); }
    },
    dispose() { clear(); blobs?.dispose(); scene.remove(group); },
  };
}

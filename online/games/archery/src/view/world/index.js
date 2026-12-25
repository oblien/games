// Scenery: the three places with light, sky, mountains, grass and everything that stands on the ground.
import * as THREE from 'three';
import { buildAqueduct } from './aqueduct.js';
import { buildFountainSquare } from './fountainSquare.js';
import { createLight, createReflections } from './look.js';
import { CLOCK, createMaterials } from './materials.js';
import { createGrass } from './nature.js';
import { wait } from './place.js';
import { createRange, createSky } from './sky.js';
import { createThings } from './things.js';
import { buildSunCourt } from './sunCourt.js';

const BUILDERS = { sunCourt: buildSunCourt, fountainSquare: buildFountainSquare, aqueduct: buildAqueduct };
/** Grass: field edge in metres, tufts, flower plants, per quality tier. Phones have their own row. */
const MEADOW = { phone: [[20, 1500, 60], [26, 3200, 160]], desktop: [[26, 3200, 160], [34, 8000, 400], [44, 15000, 700]] };

/** @param {import('../../types.js').ViewContext & {warm:(root:any)=>Promise<void>}} ctx */
export function createScenery(ctx) {
  const { scene, camera, assets, settings, renderer } = ctx, phone = settings.phone;
  const light = createLight(scene, settings), reflections = createReflections(renderer), places = new Map(), focus = new THREE.Vector3();
  scene.background = new THREE.Color('#A9D3F2');
  scene.environment = reflections.make();
  scene.environmentIntensity = 0.8;
  let M = null, kit = {}, sky = null, grass = null, things = null, shown = null, slice = performance.now(), gone = false, tier = -1;

  /** Let the browser draw a frame when this one has worked long enough. */
  const pause = async () => {
    if (performance.now() - slice < 9) return;
    await wait();
    slice = performance.now();
  };
  const base = (async () => {
    const [materials, trees, clouds] = await Promise.all([createMaterials(ctx), assets.glb('world/kit.glb', { shadows: false }), assets.texture('world/clouds.webp', { srgb: false, flipY: false })]);
    M = materials;
    trees.scene.updateMatrixWorld(true);
    trees.scene.traverse((o) => { if (o.isMesh) kit[o.userData.name ?? o.name] = { geometry: o.geometry, matrix: o.matrixWorld }; });
    sky = createSky(scene, clouds, light.direction);
    grass = createGrass(M, settings);
    scene.add(grass.root);
    things = createThings({ ...ctx, M, kit });
    scene.add(things.root);
    await pause();
    quality();
  })();

  /** One place, built once. */
  function get(map) {
    if (!places.has(map.id)) {
      const made = (async () => {
        await base;
        slice = performance.now();
        const place = await BUILDERS[map.id]({ ...ctx, map, M, kit, pause, light });
        const range = await createRange(light.direction, { ...place.range, detail: phone ? 0.34 : 0.5, pause });
        range.root.position.set(place.range.x, 0, place.range.z);
        range.set(place.look.dusk);
        place.root.add(range.root);
        place.root.updateMatrixWorld(true);
        place.root.traverse((o) => { if (o !== place.root && !o.userData.moves) o.matrixAutoUpdate = o.userData.live ?? false; });
        await ctx.warm?.(place.root);
        return { ...place, range };
      })();
      made.catch(() => places.delete(map.id)); // try again next time
      places.set(map.id, made);
    }
    return places.get(map.id);
  }
  function quality() {
    if (tier === settings.tier || !grass) return;
    tier = settings.tier;
    const rows = phone ? MEADOW.phone : MEADOW.desktop, row = rows[Math.min(tier, rows.length - 1)];
    grass.plant(...row);
    light.quality(phone ? (tier > 0 ? 1024 : 768) : tier > 0 ? 2048 : 1024, phone ? 2 : tier > 1 ? 1 : 2);
  }

  return {
    /** Put a map on screen. Resolves when it can be drawn. */
    async show(map) {
      const place = await get(map);
      if (gone) return;
      if (shown) scene.remove(shown.root);
      shown = place;
      scene.add(place.root);
      light.set(place.look, place.shadow);
      sky.set(place.look.dusk);
      grass.root.visible = !!place.lawn;
      if (place.lawn) grass.place(place.lawn.mask, place.lawn.area, place.lawn.bounds);
      things.show(map, place);
      await ctx.warm?.(scene);
    },
    /** Build a map in the background. */
    prepare: (map) => get(map).then(() => {}),
    get place() { return shown; },
    light,
    quality,
    /** After a lost context the filtered reflections and the shadow map are empty. */
    restore() { scene.environment = reflections.make(); light.refresh(); },
    update(view, dt) {
      CLOCK.value = (CLOCK.value + dt) % 3600;
      if (!shown) return;
      if (tier !== settings.tier) quality();
      camera.getWorldDirection(focus);
      const reach = shown.shadow * 0.26;
      if (shown.still) light.follow(shown.centre[0], 0, shown.centre[1], true);
      else light.follow(camera.position.x + focus.x * reach, 0, camera.position.z + focus.z * reach, true);
      sky.update(CLOCK.value);
      if (shown.lawn) grass.update(camera);
      shown.update?.(view, CLOCK.value, dt);
      things.update(view, dt, CLOCK.value);
    },
    dispose() {
      gone = true;
      for (const p of places.values()) p.then((place) => { place.dispose?.(); place.range.dispose(); scene.remove(place.root); }, () => {});
      things?.dispose();
      grass?.dispose();
      sky?.dispose();
      M?.dispose();
      reflections.dispose();
      light.dispose();
    },
  };
}

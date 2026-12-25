# gfx.js — three.js toolbox

Renderer, adaptive quality, light, sky, post, materials, water, particles, instancing, labels, cameras and animation helpers
for three 0.180. Everything is generated in code: no HDR files, no LUTs, no textures to ship. Works in the `html` and the strict
`script` package.

- Import only what you use. Nothing runs on import, unused parts are dropped by esbuild. Minified with three: renderer + quality
  476 KB (122 KB gzip), `createWorld` 544 KB (144 KB gzip), everything 633 KB (174 KB gzip). three alone is 470 KB.
- Every `create…` returns a plain object with `dispose()`. Parts that can save work have `quality(settings)`.
- No allocations per frame. Colours accept anything `THREE.Color` accepts. Angles are radians unless the name says degrees.
- Convention: **models face +Z**, `yaw` / `rotation.y = 0` looks along +Z (glTF standard). y is up, 1 unit is 1 metre.

## Start here

```js
import * as THREE from 'three';
import { createWorld, createFollowCamera, createBlobShadows, createLabels } from '../../../shared/gfx.js';

export function mount(root, game) {
  const world = createWorld(root, { look: 'golden', fov: 50 });      // renderer, scene, camera, sun, sky, fog, post, particles, quality
  const { scene, camera, particles, fx, gfx, post, quality } = world;

  const blobs = createBlobShadows(scene);
  const labels = createLabels(scene);
  const rig = createFollowCamera(camera, { distance: 7 });
  quality.use(blobs);                                                // keeps your parts in step with the quality level

  scene.add(level, hero);
  blobs.add(hero, { radius: 0.6 });
  const tag = labels.tag('Mia', { follow: hero, height: 2 });

  world.frame((dt, time) => {                                        // dt is clamped and slowed by hit-stop
    rig.update(dt, hero.position);
    world.follow(hero.position);                                     // shadows stay around this point
    blobs.update();
    labels.update(dt, camera);
  });                                                                // then: particles, shake, shadow camera, draw

  function onHit(point) {
    particles.emit('hit', point);
    labels.float('+25', point, { color: '#ffe27a' });
    fx.shake(0.4);
    gfx.hitStop(70);
  }
  return { ...quality.handlers, look: rig.invert };                  // ONVO graphics settings and camera inversion
}
```

Want full control instead? Use `createRenderer`, `createSun`, `createAmbient`, `createSky`, `createPost`, `createQuality` one by one.
`createWorld` is only those calls in order.

## Art styles

| Want | Do |
| --- | --- |
| A mood | `look: 'day' \| 'golden' \| 'sunset' \| 'overcast' \| 'night' \| 'candy' \| 'winter' \| 'desert' \| 'neon' \| 'underwater'`, or your own object: `{ ...LOOKS.day, top: '#1188ff', clouds: 0.8 }`. Optional fields: `mid` (sky colour between horizon and top), `fog` (default: the horizon colour), `stars`, `sunSize`, `glow`. `world.setLook('night')` changes it between rounds |
| Cartoon | `toonMaterial({ color })`, `addOutline(hero)` for heroes, or `post.set({ outline: 1 })` for everything solid (scattered plants stay free of lines) |
| Hand painted | `painterlyMaterial({ color, map })`, `createGround()` |
| Realistic-ish | `MeshStandardMaterial` + `createAmbient` (already in the world), `toneMapping: 'aces'` |
| Flat arcade | `sky: false`, look with `fogFar: 9999`, `MeshLambertMaterial` |
| Space / indoor | own look with `clouds: 0, stars: 1, sunSize: 0`, dark `top/horizon`, raise `ambient` |

## API

### Renderer and loop

`createRenderer(root, options)` → `gfx`

| Option | Default | |
| --- | --- | --- |
| `pixelBudgetDesktop` / `pixelBudgetPhone` | 2.3e6 / 1.15e6 | most pixels per frame, sets the pixel ratio |
| `maxPixelRatio` | 2 | |
| `toneMapping` | `'neutral'` | `neutral aces agx reinhard linear none` |
| `exposure` | 1 | |
| `background` | sky blue | `null` = transparent canvas (only without the post stack) |
| `shadows`, `antialias`, `maxDelta`, `canvas` | true, false, 0.1, – | leave `antialias` off when you use the post stack |

| `gfx.` | |
| --- | --- |
| `frame(fn)` → stop | `fn(dt, time, raw)`. `dt` clamped and scaled, `raw` real seconds |
| `render(scene, camera)` | through the post stack if there is one |
| `hitStop(ms, slow = 0.04)`, `timeScale` | freeze frames, slow motion |
| `fit(camera, { fov, minWidth, size })` | keeps the aspect. In portrait it widens the view so `minWidth` degrees fit across |
| `onResize(fn)` | `fn(width, height, pixelRatio)`, called now and on change |
| `warmup(scene, camera)` | compiles shaders, uploads textures and draws one frame, so play starts without a hitch. `await` it behind your loading bar, when scene and camera are in place |
| `stats()` | `{ fps, ms, calls, triangles, geometries, textures, programs, width, height }` |
| `showFps(bool)`, `phone`, `software`, `width`, `height`, `canvas`, `renderer` | |
| `soon(fn)` | run `fn` once before the next picture. Several calls with the same function count once: use it to rebuild something after many changes |
| `onRestore(fn)`, `onLost(fn)`, `dispose()` | context loss is handled, use onRestore for your own render targets |

### Quality

`createQuality(gfx, { levels, start, auto, graphicsOptions })`

Levels `low medium high ultra` (`QUALITY_LEVELS`). Starts at medium on phones, high on desktop, low on software WebGL, then adapts to
real frame times with hysteresis: down after about 1.5 s of slow frames, up after about 10 s of smooth ones, straight to the lowest
level when frames take longer than 0.4 s. When stepping down does not help (battery saver at 30 Hz, heavy game code) the old level
comes back. The player's ONVO choice (low / balanced / high / auto) wins.

| `quality.` | |
| --- | --- |
| `use(part, …)` | calls `part.quality(settings, gfx)` now and on every change |
| `onChange(fn)` | `fn(settings, index)` for your own switches, e.g. far plane or prop density |
| `name`, `index`, `auto` | the current level |
| `settings` | `{ name, pixels, shadows, post, bloom, aa, ssao, particles, scatter, distance, reflections, rain }` |
| `handlers` | `{ graphicsOptions, graphics }`: spread into what `mount` returns |
| `set('high')`, `set('auto')`, `hold(seconds)` | hold while a map loads |

Own levels: copy `QUALITY_LEVELS`, add fields, read them in `onChange`. Never change rules or hit tests by quality.

### Light and air

| | |
| --- | --- |
| `createSun(scene, { azimuth, elevation, color, intensity, area, mapSize, softness, strength })` | `update(target)` every frame, `setDirection(az, el)` in degrees, `setArea(metres)`. `area` is the width that has shadows: 30 for a small arena, 80 for a field |
| `createAmbient(gfx, scene, { sky, horizon, ground, sun, direction, intensity, reflections })` | hemisphere light + generated environment map. `set({…})` rebuilds it |
| `createSky(scene, { top, mid, horizon, bottom, sun, direction, sunSize, glow, clouds, cloud, cloudShade, stars })` | `set({…})` is cheap, animate it for a day cycle |
| `setFog(scene, { color, near, far })` or `{ color, density }` | use the sky's horizon colour |
| `sunDirection(azimuth, elevation)` | unit vector, 0° is +Z, 90° is +X |
| `setWind({ angle, strength, speed })` | grass, trees, clouds, weather, water |

### Post

`createPost(gfx, options)`. Installed as `gfx.post`, drawn by `gfx.render`. One HDR scene pass, tiny bloom passes, one final pass.
Options, all changeable with `post.set({…})`: `bloom 0.5, bloomThreshold 0.95, bloomRadius 0.75, aa 'msaa', sharpen 0.25, vignette 0.25,
saturation 1.06, contrast 1.04, lift, gamma, gain, ssao 0.6, ssaoRadius 0.7, outline 0, outlineColor, outlineWidth 1.2` (CSS pixels).
`lift` tints the blacks, `gain` the whites, `gamma` is a number (above 1 brightens the midtones) or a tint where `'#808080'` is neutral.

`post.flash('#ff2030', 0.4, 0.3)` damage or goal tint · `post.punch(1)` colour split for explosions.

To make something glow, give it `emissive` with `emissiveIntensity` above 1 (or a basic material colour multiplied above 1).

### Materials

| | |
| --- | --- |
| `toonMaterial({ color, map, steps: 3, softness, rim })` | cel shading with rim light. Skinned and instanced meshes work |
| `painterlyMaterial({ color, map, strokes, scale, shadowTint, rim })` | brush variation, coloured shadows |
| `addRim(material, { color, strength, power, sky, hard })` | returns a live handle |
| `addWind(material, { amount, height, flutter })` | sways more the higher a vertex is |
| `addTriplanar(material, { map, scale })` | world-space texture for rocks and blocks without UVs |
| `addOutline(object, { color, width })` | inverted hull, one more draw per mesh |
| `createHitFlash(object)` | `hit('#fff')`, `update(dt)` |
| `patchMaterial(material, key, { uniforms, vertexHead, world, fragmentHead, color, normal, light, final })` | your own GLSL snippet. Different keys stack, the same key replaces its earlier snippet. The key names the program: same key, same GLSL, values go into `uniforms`. Clones keep the patch and share the uniform values |

### Ground, water, nature

```js
const ground = createGround({ base: '#6fa544', accent: '#9cc454', sandHeight: [0, 0.6], mask, maskArea: [-50, -50, 100, 100] });
scene.add(createTerrain({ size: 160, segments: 128, height, material: ground.material }));
const water = world.water({ size: 60, level: 0 });
water.bake(gfx, scene);                       // once, after the static level is in the scene: depth colours and foam
const grass = createScatter(scene, {
  geometry: makeGrass(), ground, push: true, count: 20000, area: [-45, -45, 45, 45], height, distance: 50,
  place: (x, z, random, item) => height(x, z) > 0.4,   // false leaves the spot empty, item.scale / yaw / color can be changed
});
quality.use(grass);
const feet = [hero.position];                 // up to four points, keep one array
// every frame: grass.update(camera); grass.pushers(feet);
```

| | |
| --- | --- |
| `createGround({ base, accent, rock, slope, sand, sandHeight, snow, snowHeight, path, mask, maskArea, maps, mapScale, scale, variation, type })` | `.material`, `.tint(otherMaterial)`, `.colorAt(x, y, z, up = 1, out)` the same colour on the CPU (minimap, dust, props) |
| `createTerrain({ size, segments, height(x, z), material })` | mesh with exact normals |
| `createWater(scene, { size, center, level, shallow, deep, foam, clarity, foamWidth, waves, ripple, light, height })` | `bake(gfx, scene)`, `ring(x, z, strength)` for splashes, `set({…})`. `world.water({…})` takes sky and sun colours from the look and follows `setLook()`, colours you pass stay |
| `makeTree({ kind: 'round' \| 'pine' \| 'birch' \| 'palm' \| 'dead', height, leaf, trunk, seed })`, `makeBush`, `makeRock`, `makeGrass`, `makeFlower` | vertex-coloured geometry, use `vertexColors: true` |
| `createScatter(scene, { geometry, material, count, area, height, place, scale, tile, distance, shadows, wind, push, ground, seed })` | instanced tiles with frustum and distance culling. `distance: 0` never thins (trees, rocks). Your own `material` is copied when `distance` or `ground` is used, so change `scatter.material` afterwards |
| `mergeStatic(group, { tile, colors, keep })` | bakes a static level into a few draw calls, returns `{ before, after }`. Flag moving parts with `userData.dynamic = true` |
| `createBlobShadows(scene, { height })` | `add(object, { radius, opacity })`, `update()` |

### Particles

`createParticles(scene, { max })`: all effects in one draw call, motion on the GPU.

- `emit(name, position, { count, amount, color, dir, scale, power, floor })`: `count` is about how many particles in total, `amount`
  multiplies the preset (0.5 = half). `floor` is the height where bouncing and settling happens
- `stream(name, { at: vectorOrObject, rate, … })` → `{ rate, active, stop() }`
- `define(name, recipe)` for your own (see `PARTICLES` for the shape), `update(dt)` (createWorld does it)

Names: `dust step smoke steam fire sparks splash leaves petals confetti magic heal hearts coins hit stars stun zap shockwave explosion bubbles snow debris goo`.

`createWeather(scene, { type, count, box, ahead, y, color, size, opacity })`: `rain snow leaves petals motes fireflies embers bubbles ash`.
One draw call, no CPU work. The particles fill a box in front of the camera (24 m wide). Your own `box` is centred on the camera unless
you also pass `ahead: 0.34`. `y` keeps the box at one height, for fireflies near the ground seen from high above. Pass it to
`quality.use` so ONVO's rain switch works. To change the type, `dispose()` it and create the next one.

`createTrails(scene, { max, points })`: `add(target, { color, width, life, glow, tip })`, `update(dt, camera)`. All ribbons share one draw
call. They face the camera (balls, wheels, dashes), or span from `target` to `tip` (swords). `trail.active = false` lets one fade out.

### Labels

`createLabels(scene, { tags, font, minPixels, occlude })`: two draw calls in total.
`tag(text, { follow, height, color, bar, barColor, size })` → `{ text, color, bar, visible, opacity, remove() }` ·
`float('+25', position, { color, size, life, rise })` · `update(dt, camera)`.

### Cameras

| | |
| --- | --- |
| `createFollowCamera(camera, { distance, height, pitch, yaw, shoulder, headroom, colliders, ground, autoAlign, stiffness })` | `look(dx, dy)` radians, `update(dt, position, heading, moving)`, `direction(x, y)` stick → world, `snap()`, `invert` for ONVO's look handler |
| `createTopDownCamera(camera, { distance, tilt, yaw, lookAhead, padding, range, bounds })` | `update(dt, position or positions[])`: an array keeps everybody in view |
| `createCameraFx(camera)` | `shake(0..1)`, `fovKick(degrees)`, `punch(direction, metres)`, `strength` for a motion setting. Update after the rig |

`createCameraFx` owns `camera.fov`. To zoom, change the rest value: `camera.userData.fov = 30`.

`colliders` take `THREE.Box3` (fast), functions `(from, dir, length) => distance`, or meshes (raycast each frame: keep them simple).

### Animation and models

| | |
| --- | --- |
| `createAnimator(root, clips, { fade, aliases })` | `play('run', { speed, sync })` every frame is fine, `once('attack', { done, hold })`, `layer('wave', { bones: /arm\|spine/i })`, `update(dt)` |
| `createSquash(object)` | `hit(-0.35)` land, `hit(0.3)` jump, `update(dt)` |
| `fitModel(model, { height, turn })` | known size, feet at y 0, centred |
| `disposeScene(root)`, `disposeShared()` | free geometries, materials and textures below `root`, except those with `userData.shared = true`. `disposeShared()` frees the noise and particle sheets every world uses, only call it when no world is left |

Building blocks: `paintGeometry(geometry, bottom, top)` vertical colour gradient as vertex colours, `mergeParts([geometry, …])` one
geometry with position, normal and colour (frees the inputs, no UVs), `noiseTexture()` small tiling noise, `toonRamp(steps, softness)`, `isPhone()`.

## What it costs

Demo scene: 250 m terrain with 58,000 triangles, 13 kinds of trees, rocks, bushes, grass and flowers (30,000 grass spots), lake, hut, pier,
3 characters with outlines, camp fire with a point light, weather, a trail, labels. The numbers include the shadow pass and the post passes.

| Screen | Level | Drawn at | Draw calls | Triangles | Shader programs |
| --- | --- | --- | --- | --- | --- |
| Desktop 1280 x 720 | ultra (MSAA, ambient occlusion) | 1280 x 720 | 143 | 461,000 | 30 |
| Desktop 1280 x 720 | high | 1280 x 720 | 139 | 442,000 | 29 |
| Phone 390 x 844, ratio 2 | medium | 585 x 1266 | 127 | 304,000 | 28 |
| Phone 844 x 390, ratio 2 | low (no shadow map, no post) | 970 x 448 | 82 | 159,000 | 24 |

Good targets for a game: below 150 calls and 350,000 triangles on phones. `gfx.stats()` and ONVO's fps switch show the live numbers.

Order of what helps when a scene is too slow: fewer separate meshes (`mergeStatic`), smaller `shadowArea`, smaller `scatter.distance`,
no point lights, `pixelBudgetPhone`.

## Pitfalls

- **Grey or wrong colours on a texture:** colour maps need `colorSpace = SRGBColorSpace` (`assets.texture` does it).
- **Everything dark:** you use Standard materials without `createAmbient`, or a GLB with `metalness: 1`. Set `metalness = 0`.
- **No shadows far from the player:** they exist only within `area` metres of `sun.update(target)`.
- **Two copies of three:** a game folder with its own `node_modules/three` bundles three twice and `instanceof` fails. Alias it to one copy in the build.
- **mergeStatic** must run before `addOutline`, and never on things that move. Materials with your own `onBeforeCompile` are kept, not merged together. Transparent meshes that were merged are no longer sorted one by one: flag overlapping glass with `userData.noMerge = true`.
- **water.bake** sees what is in the scene at that moment. Build the level first, call it again after large changes.
- **Draw calls:** a character of 15 separate meshes costs 15, twice with shadows, three times with an outline. Merge its rigid parts with `mergeStatic(character)`.
- Point lights are expensive on phones. Prefer emissive + bloom, and at most one or two real ones.
- **After a lost and restored context** everything draws again. Freeing old objects later logs a harmless `object does not belong to this context`.
- In tests (`window.__QA__`) quality is pinned to `high`, so screenshots are stable. Pass `quality: { start: 'low' }` to test a level.

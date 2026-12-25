// The stage of the 3D picture: renderer, isometric camera, lights, post, quality, particles, labels. Built once per mount.
// Everything here is shared by all stores. A store brings its colours and light with setTheme (world/themes.js).
import * as THREE from 'three';
import { createAmbient, createCameraFx, createLabels, createParticles, createPost, createQuality, createRenderer, createSun, createTopDownCamera } from '../../../../shared/gfx.js';

/** Metres across the short side of the screen. Portrait shows 9.2 m of width and about 20 m of height. */
export const VIEW = { desktop: 13, landscape: 10.5, portrait: 9.2 };

/** Own quality levels: the store is small and flat, so sharpness and shadows come before effects. life: how much of the diorama moves */
export const LEVELS = [
  { name: 'low', pixels: 0.6, shadows: 0, shadowEvery: 1, post: false, bloom: false, aa: 'none', ssao: false, particles: 0.45, reflections: false, life: 0.4 },
  { name: 'medium', pixels: 0.8, shadows: 1024, shadowEvery: 2, post: true, bloom: true, aa: 'fxaa', ssao: false, particles: 0.75, reflections: true, life: 0.7 },
  { name: 'high', pixels: 1, shadows: 2048, shadowEvery: 1, post: true, bloom: true, aa: 'fxaa', ssao: false, particles: 1, reflections: true, life: 1 },
  { name: 'ultra', pixels: 1.35, shadows: 4096, shadowEvery: 1, post: true, bloom: true, aa: 'msaa', ssao: false, particles: 1, reflections: true, life: 1 },
];
const DAY = { key: '#fff0da', keyPower: 2.35, azimuth: -40, elevation: 53, sky: '#fff8ee', ground: '#c9a98d', hemi: 1.25, fill: '#cfe6ff', fillPower: 0.55, env: 0.32, bloom: 0.22, vignette: 0.16 };

/** @param {HTMLElement} root */
export function createScene3(root) {
  const gfx = createRenderer(root, { background: '#ff6f5e' });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 140);
  const rig = createTopDownCamera(camera, { distance: 60, tilt: 45, yaw: Math.PI / 4, lookAhead: 0.2, stiffness: 7 });
  // warm key light from the upper left, cool fill from the right. Shadows fall to the lower right, away from the tall walls.
  const sun = createSun(scene, { azimuth: DAY.azimuth, elevation: DAY.elevation, color: DAY.key, intensity: DAY.keyPower, area: 30, softness: 3 });
  const ambient = createAmbient(gfx, scene, { sky: DAY.sky, horizon: '#ffe9cf', ground: DAY.ground, sun: DAY.key, direction: sun.direction, intensity: DAY.hemi, reflections: DAY.env });
  const fill = new THREE.DirectionalLight(DAY.fill, DAY.fillPower);
  fill.position.set(12, 8, 10), scene.add(fill, fill.target);
  const post = createPost(gfx, { bloom: DAY.bloom, vignette: DAY.vignette, saturation: 1.1, ssao: 0 });
  const particles = createParticles(scene, { max: 400 }), labels = createLabels(scene), fx = createCameraFx(camera);
  const quality = createQuality(gfx, { levels: LEVELS });
  quality.use(sun, ambient, post, particles);
  const target = new THREE.Vector3(8, 0, 6), aim = new THREE.Vector3(), P = new THREE.Vector3();
  let zoom = 1, shown = 1, punch = 0, fitted = '', store = null, roll = 0, dim = 0, look = DAY;
  /** size: metres across the short side. (gfx.fit adds a listener per call, so it is not made for every frame.) */
  function fit(size) {
    const key = size.toFixed(3) + ',' + gfx.width + ',' + gfx.height, wide = gfx.width / gfx.height;
    if (key === fitted) return;
    fitted = key;
    camera.right = (size / 2) * Math.max(1, wide);
    camera.top = (size / 2) * Math.max(1, 1 / wide);
    camera.left = -camera.right;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  const sizeNow = () => (out.portrait ? VIEW.portrait : gfx.phone ? VIEW.landscape : VIEW.desktop);
  /**
   * The picture stays on the store. On the screen a store is a diamond: u to the right, v down. Close to a corner of the diamond
   * the camera may go less far, so that there is always store in the middle and little of the empty table.
   */
  function hold(p) {
    if (!store) return aim.copy(p);
    const half = Math.SQRT1_2, w = store.w, d = store.d, size = sizeNow() / shown, wide = gfx.width / gfx.height;
    const sx = (size / 2) * Math.max(1, wide), sy = (size / 2) * Math.max(1, 1 / wide) * Math.SQRT2; // half of the view in metres on the ground
    const cu = (w - d) * half * 0.5, cv = (w + d) * half * 0.5, ru = (w + d) * half * 0.5, rv = ru; // middle and reach of the diamond
    let u = (p.x - p.z) * half - cu, v = (p.x + p.z) * half - cv;
    const lu = Math.max(0, ru + 1.6 - sx * 0.86), lv = Math.max(0, rv + 1.5 - sy * 0.84);
    // a soft edge: the last metres are eased instead of cut
    u = soft(u, lu), v = soft(v, lv);
    u += cu, v += cv;
    // on a phone held upright the thumbs cover the lower part: my clerk stands a little above the middle
    if (out.portrait) v += sy * 0.1;
    return aim.set((u + v) * half, p.y, (v - u) * half);
  }
  const soft = (x, limit) => { const a = Math.abs(x), k = Math.min(2.2, limit * 0.5); return a <= limit - k ? x : Math.sign(x) * (limit - k + k * Math.tanh((a - limit + k) / Math.max(k, 0.001))); };

  const out = {
    THREE, gfx, scene, camera, rig, sun, ambient, post, particles, labels, quality, fx, fill,
    /** Where the camera wants to look. Only ui and main set it (own clerk, winner, camera flight) */
    target,
    get phone() {
      return gfx.phone;
    },
    get portrait() {
      return gfx.height > gfx.width;
    },
    /** 1 normal, 0.6 shows more. For the title, the camera flight over a store and the results */
    setZoom: (z) => (zoom = z),
    /** Stick or keys (x right, y down) to a direction on the ground */
    direction(x, y) {
      rig.direction(x, -y, P);
      return { x: P.x, z: P.z };
    },
    /** World point to CSS pixels inside root. in: inside the screen */
    project(x, y, z) {
      P.set(x, y, z).project(camera);
      return { x: ((P.x + 1) / 2) * gfx.width, y: ((1 - P.y) / 2) * gfx.height, in: Math.abs(P.x) < 1 && Math.abs(P.y) < 1 };
    },
    shake: (k) => fx.shake(k),
    /** Short zoom in, 1 is strong */
    punch: (k = 0.5) => (punch = Math.max(punch, k)),
    snap: () => ((shown = zoom), rig.snap()),
    /** Keep the view inside a store */
    setBounds: (layout) => (store = layout),
    /** Colours and light of a store, see world/themes.js */
    setTheme(theme) {
      (look = { ...DAY, ...theme.light }), (dim = 0);
      gfx.renderer.setClearColor(theme.backdrop, 1);
      if (scene.background?.isColor) scene.background.set(theme.backdrop);
      else scene.background = new THREE.Color(theme.backdrop);
      sun.light.color.set(look.key), (sun.light.intensity = look.keyPower), sun.setDirection(look.azimuth, look.elevation);
      ambient.set?.({ sky: look.sky, horizon: '#ffe9cf', ground: look.ground, sun: look.key, direction: sun.direction, intensity: look.hemi, reflections: look.env });
      fill.color.set(look.fill), (fill.intensity = look.fillPower);
      post.set?.({ bloom: look.bloom, vignette: look.vignette });
    },
    /** 0 normal light, 1 the power is out: moonlight, lamps and flashlights are left */
    setDim(k) {
      if (k === dim) return;
      dim = k;
      sun.light.intensity = look.keyPower * (1 - 0.84 * k), ambient.light.intensity = look.hemi * (1 - 0.74 * k), fill.intensity = look.fillPower * (1 - 0.6 * k);
      scene.environmentIntensity = look.env * (1 - 0.8 * k);
    },
    /** The ferry: degrees, turns the whole picture */
    setRoll: (degrees) => (roll = degrees),
    /** Main loop: fn(dt, time) moves things, then everything is drawn */
    frame(fn) {
      return gfx.frame((dt, time, raw) => {
        fn(dt, time, raw);
        shown += (zoom - shown) * Math.min(1, dt * 3.2);
        rig.update(dt, hold(target));
        punch *= Math.exp(-9 * dt);
        const size = (sizeNow() / shown) * (1 - 0.06 * punch);
        fit(size);
        // the shadow picture covers what is seen, no more
        const area = Math.min(64, Math.ceil((size * Math.max(1, gfx.width / gfx.height, gfx.height / gfx.width) * 1.24) / 4) * 4);
        if (area !== covered) (covered = area), sun.setArea(area);
        fx.update(dt);
        if (roll) camera.rotateZ((roll * Math.PI) / 180);
        sun.update(rig.focus);
        particles.update(dt);
        labels.update(dt, camera);
        gfx.render(scene, camera);
      });
    },
    dispose() {
      fill.removeFromParent();
      for (const part of [particles, labels, post, ambient, sun, quality, gfx]) part.dispose?.();
    },
  };
  let covered = 30;
  return out;
}

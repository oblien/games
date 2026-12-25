/**
 * gfx.js - three.js 0.180 toolbox for ONVO games: renderer, adaptive quality, light, sky, post, materials, water,
 * particles, instancing, labels, cameras and animation helpers.
 *
 * Fastest start (everything wired together, one look preset):
 *
 *   import { createWorld } from '../../shared/gfx.js';
 *   const world = createWorld(root, { look: 'golden' });
 *   world.scene.add(hero);
 *   world.frame((dt) => { world.follow(hero.position); });
 *
 * Every part also works alone. All of them return plain objects with `dispose()`, and the ones that can save work expose
 * `quality(settings)` so `quality.use(part, part, ...)` keeps them in step with the adaptive quality level.
 *
 * Rules inside this file: no side effects on import, no allocation per frame, no external files, no eval.
 * Docs: docs/gfx.md
 */
import * as THREE from 'three';

const V1 = /* @__PURE__ */ new THREE.Vector3();
const V2 = /* @__PURE__ */ new THREE.Vector3();
const V3 = /* @__PURE__ */ new THREE.Vector3();
const V4 = /* @__PURE__ */ new THREE.Vector3();
const M1 = /* @__PURE__ */ new THREE.Matrix4();
const M2 = /* @__PURE__ */ new THREE.Matrix4();
const Q1 = /* @__PURE__ */ new THREE.Quaternion();
const E1 = /* @__PURE__ */ new THREE.Euler();
const C1 = /* @__PURE__ */ new THREE.Color();
const UP = /* @__PURE__ */ new THREE.Vector3(0, 1, 0);

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent smoothing factor. `rate` is "how many times per second the gap shrinks to 37%". */
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const pick = (value, random) => (Array.isArray(value) ? value[0] + (value[1] - value[0]) * random() : value);
const color = (value) => (value?.isColor ? value : new THREE.Color(value));
const off = (list, item) => () => {
  const at = list.indexOf(item);
  if (at >= 0) list.splice(at, 1);
};

/** Uniforms shared by every animated material here. The render loop advances the clock. */
const CLOCK = { value: 0 };
const WIND = { value: /* @__PURE__ */ new THREE.Vector4(0.8, 0.6, 1, 1) };

/**
 * Wind for every material that uses `addWind`, grass scatter and clouds.
 * @param {{ angle?: number, strength?: number, speed?: number }} wind angle in radians on the ground plane
 */
export function setWind({ angle = 0.64, strength = 1, speed = 1 } = {}) {
  WIND.value.set(Math.cos(angle), Math.sin(angle), strength, speed);
}

// ================================================================ renderer and loop

/** @returns {boolean} true on touch devices with a small screen. */
export function isPhone() {
  if (typeof matchMedia !== 'function') return false;
  const small = Math.min(globalThis.screen?.width || 9999, globalThis.screen?.height || 9999) < 820;
  return small && matchMedia('(pointer: coarse)').matches;
}

const TONE = {
  neutral: THREE.NeutralToneMapping,
  aces: THREE.ACESFilmicToneMapping,
  agx: THREE.AgXToneMapping,
  reinhard: THREE.ReinhardToneMapping,
  linear: THREE.LinearToneMapping,
  none: THREE.NoToneMapping,
};

/**
 * Canvas, WebGLRenderer, sizing, context loss and the render loop.
 *
 * @param {HTMLElement} root element that the canvas should fill. `document.body` is fine
 * @param {object} [options]
 * @param {number} [options.pixelBudgetDesktop] most pixels to shade per frame, default 2.3 million
 * @param {number} [options.pixelBudgetPhone] default 1.15 million
 * @param {number} [options.maxPixelRatio] default 2
 * @param {boolean} [options.shadows] default true
 * @param {'neutral'|'aces'|'agx'|'reinhard'|'linear'|'none'} [options.toneMapping] default 'neutral' (keeps picked colours). 'aces' is more filmic
 * @param {number} [options.exposure] default 1
 * @param {THREE.ColorRepresentation|null} [options.background] clear colour until a sky covers it. null leaves the canvas transparent
 * @param {boolean} [options.antialias] canvas MSAA. Leave false when the post stack is used, it has its own
 * @param {number} [options.maxDelta] longest dt handed to frame callbacks, default 0.1 s
 * @param {HTMLCanvasElement} [options.canvas] use an existing canvas
 */
export function createRenderer(root, options = {}) {
  const {
    pixelBudgetDesktop = 2.3e6, pixelBudgetPhone = 1.15e6, maxPixelRatio = 2, shadows = true, toneMapping = 'neutral',
    exposure = 1, background = '#8fc7ee', antialias = false, maxDelta = 0.1,
  } = options;
  const phone = isPhone();
  const canvas = options.canvas ?? document.createElement('canvas');
  if (!options.canvas) {
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none;outline:none';
    if (root !== document.body && getComputedStyle(root).position === 'static') root.style.position = 'relative';
    root.prepend(canvas);
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias, alpha: background === null, stencil: false, powerPreference: 'high-performance',
    });
  } catch (cause) {
    if (!options.canvas) canvas.remove();
    throw Object.assign(Error('This device cannot show 3D graphics (WebGL 2 is not available).', { cause }), { code: 'no_webgl' });
  }
  const gl = renderer.getContext();
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(gl.getParameter(debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
  const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu);
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = phone || software ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = TONE[toneMapping] ?? toneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.info.autoReset = false; // Post passes would reset the counters several times per frame.
  if (background !== null) renderer.setClearColor(background, 1);

  const budget = phone ? pixelBudgetPhone : pixelBudgetDesktop;
  const resizers = [];
  const restorers = [];
  const losers = [];
  const disposers = [];
  let frames = [];
  let scale = 1;
  let dirty = true;
  let lost = false;
  let alive = true;
  let request = 0;
  let last = 0;
  let hold = 0;
  let holdScale = 0;
  let fpsNode = null;
  let fpsAt = 0;
  let fpsFrames = 0;

  const stats = { fps: 0, ms: 0, calls: 0, triangles: 0, geometries: 0, textures: 0, programs: 0, width: 0, height: 0, pixelRatio: 1 };

  function resize() {
    dirty = false;
    const body = root === document.body;
    const width = Math.max(1, Math.round((!body && root.clientWidth) || window.innerWidth));
    const height = Math.max(1, Math.round((!body && root.clientHeight) || window.innerHeight));
    const fit = Math.sqrt((budget * scale) / (width * height));
    // Steps of 1/20 keep tiny window changes from reallocating every buffer.
    const ratio = clamp(Math.floor(Math.min(window.devicePixelRatio || 1, maxPixelRatio, fit) * 20) / 20, 0.3, maxPixelRatio);
    if (width === gfx.width && height === gfx.height && ratio === gfx.pixelRatio) return;
    gfx.width = width;
    gfx.height = height;
    gfx.pixelRatio = ratio;
    renderer.setDrawingBufferSize(width, height, ratio);
    VIEW.value.set(width, height);
    for (const fn of resizers) fn(width, height, ratio);
  }

  function tick(now) {
    if (!alive) return;
    request = requestAnimationFrame(tick);
    const raw = last ? Math.max(0, (now - last) / 1000) : 1 / 60;
    last = now;
    if (lost) return;
    if (dirty) resize();
    let dt = Math.min(raw, maxDelta) * gfx.timeScale;
    if (hold > 0) {
      hold -= raw;
      dt *= holdScale;
    }
    gfx.time += dt;
    CLOCK.value = gfx.time % 3600;
    renderer.info.reset();
    const list = frames;
    for (let i = 0; i < list.length; i++) list[i](dt, gfx.time, raw);
    const { render, memory, programs } = renderer.info;
    stats.calls = render.calls;
    stats.triangles = render.triangles;
    stats.geometries = memory.geometries;
    stats.textures = memory.textures;
    stats.programs = programs?.length ?? 0;
    fpsFrames++;
    if (now - fpsAt >= 500) {
      stats.fps = Math.round((fpsFrames * 1000) / (now - fpsAt));
      stats.ms = (now - fpsAt) / fpsFrames;
      fpsAt = now;
      fpsFrames = 0;
      if (fpsNode) fpsNode.textContent = stats.fps + ' fps  ' + stats.calls + ' calls  ' + Math.round(stats.triangles / 1000) + 'k tris';
    }
  }

  const waiting = new Set();
  function settle() {
    if (lost || !alive) return void waiting.clear(); // onRestore rebuilds everything anyway.
    for (const fn of waiting) {
      waiting.delete(fn);
      fn();
    }
  }

  const markDirty = () => (dirty = true);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(markDirty) : null;
  observer?.observe(root);
  window.addEventListener('resize', markDirty);
  const onLost = (event) => {
    event.preventDefault();
    lost = true;
    for (const fn of losers) fn();
  };
  const onRestored = () => {
    lost = false;
    last = 0;
    for (const fn of restorers) fn();
  };
  const onVisible = () => (last = 0); // The first frame back must not see one huge step.
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  document.addEventListener('visibilitychange', onVisible);

  const gfx = {
    renderer,
    canvas,
    /** CSS pixels. */
    width: 0,
    height: 0,
    pixelRatio: 0,
    /** True on small touch devices. */
    phone,
    /** True when WebGL runs on the CPU. createQuality then starts at the lowest level. */
    software,
    gpu,
    /** Seconds of scaled time since start. */
    time: 0,
    /** 1 is normal speed. Affects dt of every frame callback. */
    timeScale: 1,
    /** Set by createPost. render() uses it when present. */
    post: null,
    /**
     * Run a function every frame. Also starts the loop.
     * @param {(dt: number, time: number, raw: number) => void} fn dt is clamped and scaled, raw is the real frame time
     * @returns {() => void} stop
     */
    frame(fn) {
      frames = [...frames, fn];
      if (!request) request = requestAnimationFrame(tick);
      return () => {
        frames = frames.filter((item) => item !== fn);
      };
    },
    /** Run once before the next picture (or at the end of this task). Several calls with the same function count once. */
    soon(fn) {
      if (!waiting.size) queueMicrotask(settle);
      waiting.add(fn);
    },
    /** Draw through the post stack when there is one, directly otherwise. */
    render(scene, camera) {
      if (dirty) resize();
      if (waiting.size) settle();
      if (gfx.post) gfx.post.render(scene, camera);
      else renderer.render(scene, camera);
    },
    /**
     * Freeze the action for a moment on a heavy hit. Longest request wins.
     * @param {number} ms 40-120 feels good
     * @param {number} [slow] time scale while frozen
     */
    hitStop(ms, slow = 0.04) {
      hold = Math.max(hold, ms / 1000);
      holdScale = slow;
    },
    /** @param {(width: number, height: number, pixelRatio: number) => void} fn called now and after every change @returns {() => void} */
    onResize(fn) {
      resizers.push(fn);
      if (dirty || !gfx.width) resize();
      fn(gfx.width, gfx.height, gfx.pixelRatio);
      return off(resizers, fn);
    },
    /**
     * Keep a camera's aspect right. In portrait it widens the vertical field so at least `minWidth` degrees fit across.
     * @param {THREE.PerspectiveCamera|THREE.OrthographicCamera} camera
     * @param {{ fov?: number, minWidth?: number, size?: number }} [view] size: world units across the short side (orthographic)
     * @returns {() => void} stop
     */
    fit(camera, { fov = camera.fov, minWidth = 46, size = 20 } = {}) {
      return gfx.onResize((width, height) => {
        const aspect = width / height;
        if (camera.isOrthographicCamera) {
          const half = size / 2;
          camera.right = aspect > 1 ? half * aspect : half;
          camera.top = aspect > 1 ? half : half / aspect;
          camera.left = -camera.right;
          camera.bottom = -camera.top;
        } else {
          const wide = 2 * Math.atan(Math.tan((minWidth * Math.PI) / 360) / aspect) * (180 / Math.PI);
          camera.aspect = aspect;
          camera.fov = camera.userData.fov = clamp(Math.max(fov, wide), fov, 100);
        }
        camera.updateProjectionMatrix();
      });
    },
    /** Rebuild GPU-only content (baked render targets) after a lost context came back. @returns {() => void} */
    onRestore(fn) {
      restorers.push(fn);
      return off(restorers, fn);
    },
    /** The GPU dropped the context. Drawing pauses until it is restored. @returns {() => void} */
    onLost(fn) {
      losers.push(fn);
      return off(losers, fn);
    },
    onDispose(fn) {
      disposers.push(fn);
      return off(disposers, fn);
    },
    /** Resolution knob used by createQuality. 1 is the configured pixel budget. */
    setPixelScale(value) {
      scale = value;
      dirty = true;
    },
    /**
     * Compile shaders and upload textures, then draw one frame, to avoid a hitch when play starts. Call it behind your
     * loading screen, when the scene and the camera are in place. Never rejects and takes 6 s at most.
     */
    async warmup(scene, camera) {
      if (lost || !alive) return;
      if (dirty) resize();
      settle();
      scene.traverse((node) => {
        for (const material of [node.material].flat()) {
          if (!material) continue;
          for (const key in material) if (material[key]?.isTexture && material[key].image) renderer.initTexture(material[key]);
        }
      });
      // A program depends on where it draws: the HDR buffer of the post stack needs other ones than the canvas.
      const before = renderer.getRenderTarget();
      let materials = [];
      try {
        renderer.setRenderTarget(gfx.post?.target?.() ?? null);
        materials = [...renderer.compile(scene, camera)];
      } catch (error) {
        console.warn('gfx.warmup: ' + error.message); // The first frame reports the real problem.
      }
      renderer.setRenderTarget(before);
      const pending = (material) => renderer.properties.get(material).currentProgram?.isReady() === false;
      const start = performance.now();
      while (alive && !lost && materials.some(pending) && performance.now() - start < 6000) await new Promise((done) => setTimeout(done, 16));
      if (alive && !lost) gfx.render(scene, camera);
    },
    /** Live numbers of the last frame: fps, ms, calls, triangles, geometries, textures, programs. The same object every time. */
    stats() {
      stats.width = canvas.width;
      stats.height = canvas.height;
      stats.pixelRatio = gfx.pixelRatio;
      return stats;
    },
    /** Small performance readout, wired to ONVO's fps setting by createQuality. */
    showFps(visible) {
      if (!visible) {
        fpsNode?.remove();
        fpsNode = null;
      } else if (!fpsNode) {
        fpsNode = document.createElement('div');
        fpsNode.style.cssText =
          'position:absolute;left:10px;top:calc(var(--safe-top, 0px) + 8px);z-index:50;padding:3px 7px;border-radius:6px;background:rgba(8,12,20,.6);color:#dff;font:600 11px/1.3 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;white-space:pre';
        root.append(fpsNode);
      }
    },
    dispose() {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(request);
      for (const fn of [...disposers].reverse()) fn();
      observer?.disconnect();
      window.removeEventListener('resize', markDirty);
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      fpsNode?.remove();
      renderer.dispose();
      renderer.forceContextLoss();
      if (!options.canvas) canvas.remove();
    },
  };
  return gfx;
}

// ================================================================ adaptive quality

/**
 * Default levels, lowest first. Pass your own list to `createQuality` with any extra fields your game reads.
 * pixels: share of the pixel budget. shadows: map size, 0 is off. shadowEvery: redraw the shadow map every n frames.
 * particles / scatter: share of the full amount. distance: share of the full view distance for scatter.
 */
export const QUALITY_LEVELS = [
  { name: 'low', pixels: 0.4, shadows: 0, shadowEvery: 1, post: false, bloom: false, aa: 'none', ssao: false, particles: 0.45, scatter: 0.35, distance: 0.55, reflections: false },
  { name: 'medium', pixels: 0.65, shadows: 1024, shadowEvery: 2, post: true, bloom: true, aa: 'fxaa', ssao: false, particles: 0.75, scatter: 0.65, distance: 0.8, reflections: false },
  { name: 'high', pixels: 1, shadows: 2048, shadowEvery: 1, post: true, bloom: true, aa: 'fxaa', ssao: false, particles: 1, scatter: 1, distance: 1, reflections: true },
  { name: 'ultra', pixels: 1.35, shadows: 2048, shadowEvery: 1, post: true, bloom: true, aa: 'msaa', ssao: true, particles: 1, scatter: 1, distance: 1.25, reflections: true },
];

/**
 * Picks a quality level from real frame times, and obeys ONVO's graphics settings.
 *
 * Steps down after about 1.5 s of slow frames, up after about 10 s of smooth ones. A level that proved too slow is not
 * tried again for a while (the wait doubles each time). When stepping down does not make frames faster, the limit is
 * somewhere else (battery saver at 30 Hz, heavy game code), so the previous quality comes back and stays.
 *
 * @param {ReturnType<typeof createRenderer>} gfx
 * @param {object} [options]
 * @param {object[]} [options.levels] lowest first, see QUALITY_LEVELS
 * @param {number|string} [options.start] index or name. Default: 'medium' on phones, 'high' on desktop, lowest on software WebGL
 * @param {boolean} [options.auto] default true. false keeps the start level until the player picks another
 * @param {string[]} [options.graphicsOptions] ONVO controls to show: resolution, fps, reflections, rain
 *
 * The testkit sets `window.__QA__`. The level is then pinned to 'high', so screenshots do not depend on the test machine.
 */
export function createQuality(gfx, options = {}) {
  // Tests compare pictures and run on slow software WebGL: the level stays put unless the test asks for `auto`.
  const pinned = !!globalThis.__QA__;
  const { levels = QUALITY_LEVELS, start = pinned ? Math.min(2, levels.length - 1) : undefined, auto = !pinned, graphicsOptions = ['resolution', 'fps'] } = options;
  const WINDOW = 45;
  const top = levels.length - 1;
  const find = (level) => (typeof level === 'number' ? clamp(level, 0, top) : Math.max(0, levels.findIndex((item) => item.name === level)));
  const best = gfx.phone ? Math.max(0, top - 1) : top;
  const parts = [];
  const listeners = [];
  const overrides = {};
  const failedUntil = levels.map(() => 0);
  const failures = levels.map(() => 0);
  let index = start !== undefined ? find(start) : gfx.software ? 0 : Math.min(best, gfx.phone ? 1 : 2);
  let automatic = auto;
  let clock = 0;
  let quietUntil = 2.5; // Loading hitches at the start say nothing about the device.
  let frames = 0;
  let slow = 0;
  let awful = 0;
  let fast = 0;
  let sum = 0;
  let badWindows = 0;
  let goodWindows = 0;
  let origin = -1; // level and mean frame time where the current descent began
  let before = 0;
  let limits = 0;
  let limitedUntil = 0;
  let stalls = 0;

  const settings = {};
  function apply() {
    for (const key in settings) delete settings[key];
    Object.assign(settings, levels[index], overrides);
    quality.index = index;
    quality.name = levels[index].name;
    gfx.setPixelScale(settings.pixels ?? 1);
    for (const part of parts) part.quality(settings, gfx);
    for (const fn of listeners) fn(settings, index);
  }
  function forget() {
    origin = -1;
    limits = limitedUntil = badWindows = goodWindows = 0;
  }
  function restart(wait) {
    frames = slow = awful = fast = sum = 0;
    quietUntil = Math.max(quietUntil, clock + wait);
  }
  function go(next, wait = 1.2) {
    next = clamp(next, 0, top);
    if (next === index) return false;
    index = next;
    badWindows = goodWindows = 0;
    apply();
    restart(wait);
    return true;
  }

  function sample(_, __, raw) {
    clock += raw;
    if (!automatic) return;
    if (raw > 0.4) {
      // One long frame is a hitch or a tab switch. Several in a row are a device that cannot cope.
      if (++stalls >= 4 && index > 0) {
        stalls = 0;
        failures[index]++;
        failedUntil[index] = clock + 120;
        go(0);
      } else restart(0.5);
      return;
    }
    stalls = 0;
    if (clock < quietUntil) return;
    frames++;
    sum += raw;
    if (raw > 1 / 44) slow++;
    if (raw > 1 / 20) awful++;
    if (raw < 1 / 54) fast++;
    if (frames < WINDOW && sum < 3) return;
    const mean = sum / frames;
    const bad = slow > frames * 0.4;
    const terrible = awful > frames * 0.6;
    const good = fast > frames * 0.9;
    restart(0);
    if (clock < limitedUntil && !terrible) return;
    if (bad) {
      goodWindows = 0;
      badWindows++;
      if (origin >= 0 && mean > before * 0.93 && mean < 1 / 24 && (index === 0 || origin - index >= 2)) {
        // Lower quality did not make it faster: a frame limit (low power mode) or the game's own code. Give the picture back.
        limitedUntil = clock + 120 * 2 ** Math.min(5, limits++);
        const back = origin;
        origin = -1;
        go(back);
      } else if ((badWindows >= 2 || terrible) && index > 0) {
        if (origin < 0) {
          origin = index;
          before = mean;
        }
        failures[index]++;
        failedUntil[index] = clock + 30 * 2 ** Math.min(4, failures[index]);
        go(index - (terrible && index > 1 ? 2 : 1));
      }
    } else {
      origin = -1;
      badWindows = 0;
      goodWindows = good ? goodWindows + 1 : 0;
      if (goodWindows >= 13 && index < best && clock > failedUntil[index + 1]) go(index + 1, 1.5);
    }
  }

  const quality = {
    index,
    name: levels[index].name,
    /** Current level merged with the player's choices. The same object is updated in place. */
    settings,
    get auto() {
      return automatic;
    },
    /** Keep these in step: anything with a `quality(settings, gfx)` method. Applied right away. @returns quality */
    use(...items) {
      for (const item of items.flat()) {
        if (typeof item?.quality !== 'function') continue;
        parts.push(item);
        item.quality(settings, gfx);
      }
      return quality;
    },
    /** @param {(settings: object, index: number) => void} fn called now and after each change @returns {() => void} */
    onChange(fn) {
      listeners.push(fn);
      fn(settings, index);
      return off(listeners, fn);
    },
    /** @param {number|string} level index, name or 'auto' */
    set(level) {
      automatic = level === 'auto';
      forget();
      if (automatic) return void restart(1);
      if (!go(find(level))) apply();
    },
    /** Ignore frame times for a while, e.g. while a new map loads. */
    hold(seconds) {
      restart(seconds);
    },
    /** Spread into the object returned by mount: `return { ...quality.handlers, change() {} }`. */
    handlers: {
      graphicsOptions,
      graphics(choice = {}) {
        if (choice.reflections === 'on') overrides.reflections = true;
        else if (choice.reflections === 'off') overrides.reflections = false;
        else delete overrides.reflections;
        if (typeof choice.rain === 'boolean') overrides.rain = choice.rain;
        if (choice.fps !== undefined) gfx.showFps(!!choice.fps);
        const level = { low: 0, balanced: Math.floor(top / 2), high: best }[choice.resolution];
        if (level !== undefined) {
          automatic = false;
          index = level;
        } else if (choice.resolution === 'auto' && !automatic) {
          automatic = auto;
          forget();
          restart(1);
        }
        apply();
      },
    },
    /** Feed one real frame time in seconds. The render loop does this. */
    sample: (raw) => sample(0, 0, raw),
    dispose() {
      stop();
      parts.length = listeners.length = 0;
    },
  };
  apply();
  const stop = gfx.frame(sample);
  return quality;
}

// ================================================================ generated textures

function seeded(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value-noise fbm, stretched to use the whole 0..1 range. */
function tileNoise(size, period, octaves, seed, gain = 0.5) {
  const out = new Float32Array(size * size);
  const random = seeded(seed);
  let amplitude = 1;
  for (let o = 0; o < octaves && period <= size; o++, period *= 2, amplitude *= gain) {
    const grid = new Float32Array(period * period);
    for (let i = 0; i < grid.length; i++) grid[i] = random();
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * period;
      const y0 = gy | 0;
      const ty = gy - y0;
      const sy = ty * ty * (3 - 2 * ty);
      const row = y0 * period;
      const below = ((y0 + 1) % period) * period;
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * period;
        const x0 = gx | 0;
        const tx = gx - x0;
        const sx = tx * tx * (3 - 2 * tx);
        const x1 = (x0 + 1) % period;
        const a = grid[row + x0] + (grid[row + x1] - grid[row + x0]) * sx;
        const b = grid[below + x0] + (grid[below + x1] - grid[below + x0]) * sx;
        out[y * size + x] += (a + (b - a) * sy) * amplitude;
      }
    }
  }
  let low = Infinity;
  let high = -Infinity;
  for (const v of out) {
    if (v < low) low = v;
    if (v > high) high = v;
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - low) / (high - low || 1);
  return out;
}

let sharedNoise = null;

/**
 * One small tileable texture used by clouds, water, ground and foliage. Created on first use, shared by everything.
 * R: soft large noise. G: finer noise. BA: x and z slope of small ripples.
 */
export function noiseTexture() {
  if (sharedNoise) return sharedNoise;
  const size = 128;
  const r = tileNoise(size, 4, 5, 11);
  const g = tileNoise(size, 8, 4, 23, 0.6);
  const h = tileNoise(size, 8, 3, 37, 0.45);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const dx = h[y * size + ((x + 1) % size)] - h[y * size + ((x + size - 1) % size)];
      const dy = h[((y + 1) % size) * size + x] - h[((y + size - 1) % size) * size + x];
      data[i * 4] = r[i] * 255;
      data[i * 4 + 1] = g[i] * 255;
      data[i * 4 + 2] = clamp(127.5 + dx * 900, 0, 255);
      data[i * 4 + 3] = clamp(127.5 + dy * 900, 0, 255);
    }
  const map = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  map.name = 'gfx-noise';
  map.userData.shared = true;
  return (sharedNoise = map);
}

function makeCanvas(width, height) {
  if (typeof document === 'undefined') return null; // Unit tests in Node build geometry and buffers without pixels.
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function canvasTexture(canvas, { mipmaps = true, srgb = true } = {}) {
  const map = canvas ? new THREE.CanvasTexture(canvas) : new THREE.Texture();
  map.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  map.generateMipmaps = mipmaps;
  map.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  map.anisotropy = 2;
  return map;
}

// ================================================================ light, sky, fog

/** Unit vector pointing from the ground to the sun. Angles in degrees. azimuth 0 is +Z, 90 is +X. */
export function sunDirection(azimuth = 40, elevation = 45, out = new THREE.Vector3()) {
  const a = (azimuth * Math.PI) / 180;
  const e = (elevation * Math.PI) / 180;
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
}

/**
 * Key light with one crisp shadow map that follows the action. The shadow camera moves in whole texels, so edges do not crawl.
 *
 * @param {THREE.Object3D} scene
 * @param {object} [options]
 * @param {number} [options.azimuth] degrees, default 40
 * @param {number} [options.elevation] degrees, default 48
 * @param {THREE.ColorRepresentation} [options.color]
 * @param {number} [options.intensity] default 3
 * @param {number} [options.area] width in world units covered by shadows, default 50. Smaller is sharper
 * @param {number} [options.depth] height range that can cast, default area * 2
 * @param {number} [options.mapSize] default 2048, quality levels override it
 * @param {number} [options.softness] blur radius of the edges, default 2.5
 * @param {number} [options.strength] 0..1 darkness of the shadow, default 1
 */
export function createSun(scene, options = {}) {
  const { azimuth = 40, elevation = 48, intensity = 3, area = 50, mapSize = 2048, softness = 2.5, strength = 1 } = options;
  const depth = options.depth ?? area * 2;
  const light = new THREE.DirectionalLight(options.color ?? '#fff0d6', intensity);
  const { shadow } = light;
  light.castShadow = true;
  shadow.mapSize.set(mapSize, mapSize);
  shadow.radius = softness;
  shadow.intensity = strength;
  const direction = sunDirection(azimuth, elevation);
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const focus = new THREE.Vector3();
  let extent = area;
  let every = 1;
  let count = 0;

  function configure() {
    const { camera } = shadow;
    camera.left = camera.bottom = -extent / 2;
    camera.right = camera.top = extent / 2;
    camera.near = 0.1;
    camera.far = depth * 2;
    camera.updateProjectionMatrix();
    const texel = extent / shadow.mapSize.x;
    shadow.bias = -0.00012 * (depth / 100) - texel * 0.0008;
    shadow.normalBias = texel * 1.4;
    M1.lookAt(direction, V1.set(0, 0, 0), UP);
    right.setFromMatrixColumn(M1, 0);
    up.setFromMatrixColumn(M1, 1);
  }

  const sun = {
    light,
    /** Unit vector towards the sun. Change it with setDirection. */
    direction,
    /**
     * Call once per frame with the point that needs shadows (usually the player, pushed a little towards the view).
     * @param {THREE.Vector3} target
     */
    update(target) {
      focus.copy(target);
      const texel = extent / shadow.mapSize.x;
      const x = Math.round(focus.dot(right) / texel) * texel;
      const y = Math.round(focus.dot(up) / texel) * texel;
      const z = focus.dot(direction);
      light.target.position.copy(right).multiplyScalar(x).addScaledVector(up, y).addScaledVector(direction, z);
      light.position.copy(light.target.position).addScaledVector(direction, depth);
      if (every > 1) {
        shadow.autoUpdate = false;
        if (count++ % every === 0) shadow.needsUpdate = true;
      } else shadow.autoUpdate = true;
    },
    setDirection(nextAzimuth, nextElevation) {
      sunDirection(nextAzimuth, nextElevation, direction);
      configure();
    },
    /** World units covered by the shadow map. */
    setArea(width) {
      extent = width;
      configure();
    },
    quality(q) {
      const size = q.shadows ?? mapSize;
      light.castShadow = size > 0;
      every = q.shadowEvery ?? 1;
      if (size > 0 && size !== shadow.mapSize.x) {
        shadow.mapSize.set(size, size);
        shadow.map?.dispose();
        shadow.map = null;
        configure();
      }
      shadow.needsUpdate = true;
    },
    dispose() {
      light.removeFromParent();
      light.target.removeFromParent();
      light.dispose();
    },
  };
  configure();
  light.target.position.set(0, 0, 0);
  light.position.copy(direction).multiplyScalar(depth);
  scene.add(light, light.target);
  return sun;
}

/**
 * Soft light from the whole sky, without HDR files: a hemisphere light for every material, plus a small generated
 * environment (PMREM) so MeshStandardMaterial gets believable reflections and metal is not black.
 *
 * @param {ReturnType<typeof createRenderer>} gfx
 * @param {THREE.Scene} scene
 * @param {object} [options]
 * @param {THREE.ColorRepresentation} [options.sky] light from above
 * @param {THREE.ColorRepresentation} [options.horizon]
 * @param {THREE.ColorRepresentation} [options.ground] bounce light from below
 * @param {THREE.ColorRepresentation} [options.sun]
 * @param {THREE.Vector3} [options.direction] towards the sun
 * @param {number} [options.intensity] hemisphere light, default 1.1
 * @param {number} [options.reflections] strength of the environment map, default 0.5
 */
export function createAmbient(gfx, scene, options = {}) {
  const state = { sky: '#a9d4ff', horizon: '#ffeccf', ground: '#6d7a55', sun: '#ffe3b0', direction: sunDirection(), intensity: 1.1, reflections: 0.5, ...options };
  const light = new THREE.HemisphereLight(state.sky, state.ground, state.intensity);
  scene.add(light);
  const uniforms = {
    uSky: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uDir: { value: new THREE.Vector3() },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(10, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
      uniforms,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uSky, uHorizon, uGround, uSun, uDir; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          vec3 c = mix(uHorizon, uSky, pow(clamp(d.y, 0.0, 1.0), 0.6));
          c = mix(c, uGround, smoothstep(0.0, -0.35, d.y));
          float s = max(dot(d, uDir), 0.0);
          c += uSun * (pow(s, 24.0) * 1.6 + smoothstep(0.985, 0.995, s) * 14.0);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  const world = new THREE.Scene();
  world.add(dome);
  let target = null;
  let gone = false;

  function bake() {
    uniforms.uSky.value.set(state.sky);
    uniforms.uHorizon.value.set(state.horizon);
    uniforms.uGround.value.set(state.ground);
    uniforms.uSun.value.set(state.sun);
    uniforms.uDir.value.copy(state.direction).normalize();
    if (gone) return;
    const generator = new THREE.PMREMGenerator(gfx.renderer);
    const next = generator.fromScene(world, 0.02);
    generator.dispose();
    target?.dispose();
    target = next;
    scene.environment = target.texture;
    scene.environmentIntensity = state.reflections;
  }

  const refresh = () => (gfx.soon ? gfx.soon(bake) : bake());

  const ambient = {
    light,
    /** Change any option later. Rebuilds the environment before the next picture, so do not call it every frame. */
    set(next) {
      Object.assign(state, next);
      light.color.set(state.sky);
      light.groundColor.set(state.ground);
      light.intensity = state.intensity;
      refresh();
    },
    dispose() {
      gone = true;
      stop();
      light.removeFromParent();
      light.dispose();
      if (target && scene.environment === target.texture) scene.environment = null;
      target?.dispose();
      dome.geometry.dispose();
      dome.material.dispose();
    },
  };
  refresh();
  const stop =
    gfx.onRestore?.(() => {
      target = null; // Its GPU memory went away with the old context.
      bake();
    }) ?? (() => {});
  return ambient;
}

/**
 * Gradient sky dome with sun, glow, drifting clouds and optional stars. One draw call, covers only what is empty.
 *
 * @param {THREE.Object3D} scene
 * @param {object} [options]
 * @param {THREE.ColorRepresentation} [options.top]
 * @param {THREE.ColorRepresentation} [options.mid] colour just above the horizon, default a mix. Gives sunsets a clean transition
 * @param {THREE.ColorRepresentation} [options.horizon] use the same colour for fog
 * @param {THREE.ColorRepresentation} [options.bottom]
 * @param {THREE.ColorRepresentation} [options.sun]
 * @param {THREE.Vector3} [options.direction] towards the sun, shared by reference with createSun
 * @param {number} [options.sunSize] degrees, default 2.6. 0 hides the disc
 * @param {number} [options.glow] default 1
 * @param {number} [options.clouds] cover 0..1, default 0.45
 * @param {THREE.ColorRepresentation} [options.cloud] lit colour
 * @param {THREE.ColorRepresentation} [options.cloudShade]
 * @param {number} [options.stars] 0..1
 */
export function createSky(scene, options = {}) {
  const defaults = {
    top: '#3f8fe6', mid: null, horizon: '#c9e8fb', bottom: '#9fc4d6', sun: '#fff2cf', sunSize: 2.6, glow: 1, clouds: 0.45,
    cloud: '#ffffff', cloudShade: '#a9c0dc', cloudScale: 0.22, cloudSpeed: 0.004, stars: 0,
  };
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uBottom: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uCloud: { value: new THREE.Color() },
    uShade: { value: new THREE.Color() },
    uDir: { value: options.direction ?? sunDirection() },
    uShape: { value: new THREE.Vector4() }, // disc cosine, glow, cloud cover, stars
    uDrift: { value: new THREE.Vector2() },
    uTime: CLOCK,
    uWind: WIND,
    uNoise: { value: noiseTexture() },
  };
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    // Fog is not tone mapped when drawing straight to the canvas, so the sky must not be either.
    toneMapped: false,
    uniforms,
    defines: { CLOUDS: 1 },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = position;
        gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0)).xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uMid, uHorizon, uBottom, uSunColor, uCloud, uShade, uDir;
      uniform vec4 uShape, uWind; uniform vec2 uDrift; uniform float uTime; uniform sampler2D uNoise;
      varying vec3 vDir;
      #include <common>
      #include <dithering_pars_fragment>
      float puff(vec2 p){ return texture2D(uNoise, p).r * 0.68 + texture2D(uNoise, p * 2.7 + 0.37).g * 0.32; }
      void main(){
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 c = mix(mix(uHorizon, uMid, smoothstep(0.0, 0.2, h)), uTop, smoothstep(0.08, 0.72, h));
        c = mix(c, uBottom, smoothstep(0.0, -0.22, d.y));
        float s = max(dot(d, uDir), 0.0);
        float haze = pow(s, 6.0) * 0.2 * (1.0 - h) + pow(s, 32.0) * 0.4 + pow(s, 260.0) * 0.9;
        c += uSunColor * haze * uShape.y;
        if (uShape.w > 0.0 && d.y > 0.0) {
          vec2 q = d.xz / (1.0 + d.y) * 46.0; vec2 cell = floor(q); vec2 f = fract(q) - 0.5;
          float r = rand(cell); vec2 o = (vec2(rand(cell + 3.1), rand(cell + 7.7)) - 0.5) * 0.7;
          float tw = 0.65 + 0.35 * sin(uTime * (1.0 + r * 3.0) + r * 40.0);
          c += vec3(0.9, 0.95, 1.0) * step(0.82, r) * smoothstep(0.09, 0.0, length(f - o)) * tw * uShape.w * smoothstep(0.02, 0.3, d.y) * 1.6;
        }
        float disc = uShape.x < 1.0 ? smoothstep(uShape.x, uShape.x + (1.0 - uShape.x) * 0.25, s) : 0.0;
        c += uSunColor * disc * 5.0;
        #ifdef CLOUDS
        if (d.y > 0.015) {
          vec2 p = d.xz / (d.y + 0.16) * uDrift.x + uTime * uDrift.y * uWind.xy * uWind.w;
          float n = puff(p);
          float edge = 1.0 - uShape.z;
          float cover = smoothstep(edge, edge + 0.2, n);
          float lit = clamp(0.62 + (n - puff(p + uDir.xz * 0.045)) * 5.2 * (1.1 - uShape.z) - cover * 0.18, 0.0, 1.0);
          vec3 k = mix(uShade, uCloud, lit) + uSunColor * pow(s, 10.0) * 0.35 * uShape.y;
          c = mix(c, k, cover * smoothstep(0.015, 0.2, d.y) * 0.94);
        }
        #endif
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <dithering_fragment>
      }`,
  });
  material.dithering = true;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
  mesh.name = 'sky';
  mesh.frustumCulled = false;
  mesh.renderOrder = 900; // After opaque objects: only empty pixels are shaded.
  mesh.userData.noMerge = mesh.userData.noBake = true;
  mesh.raycast = () => {};

  const sky = {
    mesh,
    /** Change any option later. Cheap, can run every frame for a day cycle. */
    set(next) {
      const { uTop, uMid, uHorizon, uBottom, uSunColor, uCloud, uShade, uShape, uDrift, uDir } = uniforms;
      if (next.top !== undefined) uTop.value.set(next.top);
      if (next.horizon !== undefined) uHorizon.value.set(next.horizon);
      if (next.mid) uMid.value.set(next.mid);
      else if (next.top !== undefined || next.horizon !== undefined || next.mid === null) uMid.value.copy(uHorizon.value).lerp(uTop.value, 0.42);
      if (next.bottom !== undefined) uBottom.value.set(next.bottom);
      if (next.sun !== undefined) uSunColor.value.set(next.sun);
      if (next.cloud !== undefined) uCloud.value.set(next.cloud);
      if (next.cloudShade !== undefined) uShade.value.set(next.cloudShade);
      if (next.direction !== undefined) uDir.value.copy(next.direction);
      if (next.sunSize !== undefined) uShape.value.x = next.sunSize > 0 ? Math.cos((next.sunSize * Math.PI) / 360) : 1;
      if (next.glow !== undefined) uShape.value.y = next.glow;
      if (next.clouds !== undefined) {
        uShape.value.z = next.clouds * 0.9;
        if ((next.clouds > 0) !== 'CLOUDS' in material.defines) {
          if (next.clouds > 0) material.defines.CLOUDS = 1;
          else delete material.defines.CLOUDS;
          material.needsUpdate = true;
        }
      }
      if (next.stars !== undefined) uShape.value.w = next.stars;
      if (next.cloudScale !== undefined) uDrift.value.x = next.cloudScale;
      if (next.cloudSpeed !== undefined) uDrift.value.y = next.cloudSpeed;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
  sky.set({ ...defaults, ...options, direction: undefined });
  scene.add(mesh);
  return sky;
}

/**
 * Distance fog in the horizon colour, which hides the end of the map and gives depth.
 * @param {THREE.Scene} scene
 * @param {{ color?: THREE.ColorRepresentation, near?: number, far?: number, density?: number }} [options]
 *   near/far gives linear fog, density gives exponential fog
 */
export function setFog(scene, { color: tint = '#c9e8fb', near = 40, far = 260, density = 0 } = {}) {
  scene.fog = density ? new THREE.FogExp2(tint, density) : new THREE.Fog(tint, near, far);
  return scene.fog;
}

/**
 * Ready-made moods for createWorld and applyLook. Copy one and change it: `{ ...LOOKS.golden, clouds: 0.8 }`.
 * Angles in degrees, colours in sRGB.
 */
export const LOOKS = {
  day: {
    azimuth: 38, elevation: 52, sun: '#fff0d2', sunIntensity: 2.7, sky: '#b9dcff', ground: '#7f8f5e', ambient: 1.9,
    top: '#2f86e8', horizon: '#c4e8ff', bottom: '#9cc9dc', clouds: 0.5, cloud: '#ffffff', cloudShade: '#a8c4e2',
    fogNear: 32, fogFar: 260, exposure: 1.02, saturation: 1.08, contrast: 1.04, gain: '#fffaf2', lift: '#06090f', bloom: 0.45, vignette: 0.22,
  },
  golden: {
    azimuth: 62, elevation: 24, sun: '#ffc98a', sunIntensity: 3.0, sky: '#c6cfee', ground: '#a08660', ambient: 1.75,
    top: '#3f8ad8', mid: '#e0e4d8', horizon: '#ffdca6', bottom: '#dcb98c', clouds: 0.5, cloud: '#fff1dc', cloudShade: '#b79ab0',
    fogNear: 24, fogFar: 230, exposure: 1.12, saturation: 1.08, contrast: 1.06, gain: '#fff4e2', lift: '#0c0a14', bloom: 0.6, vignette: 0.28,
  },
  sunset: {
    azimuth: 80, elevation: 13, sun: '#ffb07a', sunIntensity: 2.9, sky: '#c6b6f0', ground: '#a07c78', ambient: 2.0,
    top: '#4650a4', mid: '#f2a08e', horizon: '#ffbd7e', bottom: '#a5607a', clouds: 0.55, cloud: '#ffc9a0', cloudShade: '#7a4f88',
    fogNear: 20, fogFar: 200, exposure: 1.05, saturation: 1.12, contrast: 1.05, gain: '#fff0e6', lift: '#100a1c', bloom: 0.75, vignette: 0.32,
  },
  overcast: {
    azimuth: 30, elevation: 60, sun: '#e9eef6', sunIntensity: 1.1, sky: '#cfdbe8', ground: '#77796f', ambient: 2.5,
    top: '#8da2b8', horizon: '#d3dde4', bottom: '#aab5bb', clouds: 0.85, cloud: '#eef2f6', cloudShade: '#98a6b6', sunSize: 0,
    fogNear: 22, fogFar: 180, exposure: 1, saturation: 0.95, contrast: 1.05, gain: '#f6faff', lift: '#080a0e', bloom: 0.25, vignette: 0.26,
  },
  night: {
    azimuth: 320, elevation: 42, sun: '#a9c4ff', sunIntensity: 1.25, sky: '#4a63a8', ground: '#232c3f', ambient: 1.55,
    top: '#070d24', horizon: '#263a66', bottom: '#101a30', clouds: 0.34, cloud: '#46598a', cloudShade: '#121b38', sunSize: 3.4, glow: 0.7, stars: 1,
    fogNear: 22, fogFar: 190, exposure: 1.12, saturation: 1.06, contrast: 1.05, gain: '#eef4ff', lift: '#080c1c', bloom: 0.85, vignette: 0.38,
  },
  candy: {
    azimuth: 35, elevation: 55, sun: '#fff4e2', sunIntensity: 2.2, sky: '#ffd3f0', ground: '#b58fd0', ambient: 2.2,
    top: '#7fb8ff', horizon: '#ffd9ee', bottom: '#d8b9f0', clouds: 0.55, cloud: '#ffffff', cloudShade: '#e3b9e6',
    fogNear: 45, fogFar: 260, exposure: 1.02, saturation: 1.14, contrast: 1, gain: '#fffafd', lift: '#120c1a', bloom: 0.5, vignette: 0.16,
  },
  winter: {
    azimuth: 50, elevation: 30, sun: '#ffe9d0', sunIntensity: 2.2, sky: '#cfe2ff', ground: '#9fb2cc', ambient: 2.0,
    top: '#5f9bd8', horizon: '#e6f1fa', bottom: '#c2d5e6', clouds: 0.6, cloud: '#ffffff', cloudShade: '#aebfd8',
    fogNear: 28, fogFar: 210, exposure: 0.98, saturation: 1, contrast: 1.05, gain: '#f7fbff', lift: '#080c14', bloom: 0.45, vignette: 0.22,
  },
  desert: {
    azimuth: 48, elevation: 44, sun: '#ffe2ae', sunIntensity: 2.9, sky: '#c4d9ee', ground: '#b58a55', ambient: 1.8,
    top: '#3f8fd0', mid: '#cfe2e6', horizon: '#ffe3b8', bottom: '#dcb883', clouds: 0.22, cloud: '#fff7ea', cloudShade: '#d8bfa6',
    fogNear: 40, fogFar: 300, exposure: 1, saturation: 1.07, contrast: 1.06, gain: '#fff6e6', lift: '#0c0806', bloom: 0.5, vignette: 0.26,
  },
  neon: {
    azimuth: 300, elevation: 35, sun: '#8a7bff', sunIntensity: 1.4, sky: '#5a3bb8', ground: '#1c2a55', ambient: 1.9,
    top: '#090517', horizon: '#40206e', bottom: '#150a2c', clouds: 0.3, cloud: '#6a3aa8', cloudShade: '#180a35', sunSize: 0, stars: 0.7,
    fogNear: 20, fogFar: 170, exposure: 1.1, saturation: 1.2, contrast: 1.08, gain: '#fdf6ff', lift: '#0a0618', bloom: 1.15, vignette: 0.4,
  },
  underwater: {
    azimuth: 20, elevation: 74, sun: '#c8fff4', sunIntensity: 1.9, sky: '#6fd0dc', ground: '#1f5a66', ambient: 2.0,
    top: '#2fa6b8', horizon: '#1f7f97', bottom: '#0b3a52', clouds: 0, sunSize: 0, glow: 1.6,
    fogNear: 8, fogFar: 85, exposure: 1.02, saturation: 1.08, contrast: 1.02, gain: '#eefffb', lift: '#041018', bloom: 0.6, vignette: 0.4,
  },
};

// ================================================================ post processing

const FULL_VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function createFullscreen(renderer) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const mesh = new THREE.Mesh(geometry);
  mesh.frustumCulled = false;
  const camera = new THREE.Camera();
  return {
    draw(material, target) {
      mesh.material = material;
      renderer.setRenderTarget(target);
      renderer.render(mesh, camera);
    },
    dispose: () => geometry.dispose(),
  };
}

const passMaterial = (fragmentShader, uniforms, extra) =>
  new THREE.ShaderMaterial({ vertexShader: FULL_VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

/**
 * Post stack: bloom, antialiasing, optional ambient occlusion and ink outlines, colour grade, vignette and flashes.
 * The scene is drawn once into an HDR buffer. Bloom works on tiny buffers, everything else shares one final pass.
 * At the lowest quality level the scene goes straight to the canvas, with only the vignette and flashes on top.
 *
 * @param {ReturnType<typeof createRenderer>} gfx
 * @param {object} [options] every option can be changed later with set()
 * @param {number} [options.bloom] strength, default 0.5. 0 skips the passes
 * @param {number} [options.bloomThreshold] brightness where glow starts, default 0.95. Emissive colours above 1 glow
 * @param {number} [options.bloomRadius] 0..1, default 0.75
 * @param {'fxaa'|'msaa'|'none'} [options.aa] upper limit, quality levels may choose less
 * @param {number} [options.sharpen] 0..1 keeps lower resolutions crisp (needs fxaa), default 0.25
 * @param {number} [options.vignette] 0..1, default 0.25
 * @param {number} [options.saturation] default 1.06
 * @param {number} [options.contrast] default 1.04
 * @param {THREE.ColorRepresentation} [options.lift] tint of the blacks, default '#000000'
 * @param {number|THREE.ColorRepresentation} [options.gamma] midtones: a number above 1 brightens, a colour tints ('#808080' is neutral)
 * @param {THREE.ColorRepresentation} [options.gain] tint of the whites, default '#ffffff'
 * @param {number} [options.ssao] contact darkening 0..1, default 0.6. Only at levels with `ssao: true`
 * @param {number} [options.ssaoRadius] world units, default 0.7
 * @param {number} [options.outline] ink line strength 0..1, default 0 (off). Around everything solid, plants from createScatter stay free of lines
 * @param {THREE.ColorRepresentation} [options.outlineColor]
 * @param {number} [options.outlineWidth] CSS pixels, default 1.2
 */
export function createPost(gfx, options = {}) {
  const { renderer } = gfx;
  const wide = renderer.extensions.has('EXT_color_buffer_float');
  const hdr = wide || renderer.extensions.has('EXT_color_buffer_half_float');
  // Packed float needs half the bandwidth of half float. That matters most on phones.
  const small = wide && gfx.phone;
  const packed = { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat };
  const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat };
  const pixel = small ? packed : half;
  const state = {
    bloom: 0.5, bloomThreshold: 0.95, bloomRadius: 0.75, aa: 'msaa', sharpen: 0.25, vignette: 0.25, saturation: 1.06, contrast: 1.04,
    lift: '#000000', gamma: 1, gain: '#ffffff', ssao: 0.6, ssaoRadius: 0.7, outline: 0, outlineColor: '#1a1420', outlineWidth: 1.2,
    ...options,
  };
  const level = { post: true, bloom: true, aa: 'fxaa', ssao: false };
  const full = createFullscreen(renderer);
  const texel = new THREE.Vector2();
  const flash = new THREE.Vector4(1, 1, 1, 0);
  let flashFade = 0;
  let punch = 0;
  let sceneTarget = null;
  let occlusion = null;
  let mips = [];
  let width = 0;
  let height = 0;
  let builtFor = '';

  const pre = passMaterial(
    /* glsl */ `
    uniform sampler2D tMap; uniform vec2 uTexel; uniform vec2 uThreshold; varying vec2 vUv;
    vec3 tap(vec2 o){ vec3 c = clamp(texture2D(tMap, vUv + o * uTexel).rgb, 0.0, 24.0); return c == c ? c : vec3(0.0); }
    float peak(vec3 c){ return max(c.r, max(c.g, c.b)); }
    void main(){
      vec3 a = tap(vec2(-1.0, -1.0)), b = tap(vec2(1.0, -1.0)), c = tap(vec2(-1.0, 1.0)), d = tap(vec2(1.0, 1.0));
      vec4 w = 1.0 / (1.0 + vec4(peak(a), peak(b), peak(c), peak(d)));
      vec3 s = (a * w.x + b * w.y + c * w.z + d * w.w) / (w.x + w.y + w.z + w.w);
      float l = peak(s), k = uThreshold.y;
      float soft = clamp(l - uThreshold.x + k, 0.0, 2.0 * k);
      soft = soft * soft / (4.0 * k + 1e-4);
      gl_FragColor = vec4(s * max(soft, l - uThreshold.x) / max(l, 1e-4), 1.0);
    }`,
    { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: new THREE.Vector2() } },
  );
  const down = passMaterial(
    /* glsl */ `
    uniform sampler2D tMap; uniform vec2 uTexel; varying vec2 vUv;
    void main(){
      vec3 s = texture2D(tMap, vUv).rgb * 4.0;
      s += texture2D(tMap, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(1.0, -1.0)).rgb;
      s += texture2D(tMap, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(1.0, 1.0)).rgb;
      gl_FragColor = vec4(s * 0.125, 1.0);
    }`,
    { tMap: { value: null }, uTexel: { value: new THREE.Vector2() } },
  );
  const up = passMaterial(
    /* glsl */ `
    uniform sampler2D tMap; uniform vec2 uTexel; uniform float uRadius; varying vec2 vUv;
    void main(){
      vec2 t = uTexel;
      vec3 s = texture2D(tMap, vUv + vec2(-2.0, 0.0) * t).rgb + texture2D(tMap, vUv + vec2(2.0, 0.0) * t).rgb
             + texture2D(tMap, vUv + vec2(0.0, -2.0) * t).rgb + texture2D(tMap, vUv + vec2(0.0, 2.0) * t).rgb;
      s += (texture2D(tMap, vUv + vec2(-1.0, 1.0) * t).rgb + texture2D(tMap, vUv + vec2(1.0, 1.0) * t).rgb
          + texture2D(tMap, vUv + vec2(-1.0, -1.0) * t).rgb + texture2D(tMap, vUv + vec2(1.0, -1.0) * t).rgb) * 2.0;
      gl_FragColor = vec4(s / 12.0 * uRadius, 1.0);
    }`,
    { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: 0.75 } },
    { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true },
  );
  const ao = passMaterial(
    /* glsl */ `
    uniform sampler2D tDepth; uniform vec2 uTexel; uniform mat4 uProjection, uInverse; uniform vec2 uAo; varying vec2 vUv;
    vec3 view(vec2 uv){ vec4 p = uInverse * vec4(vec3(uv, texture2D(tDepth, uv).x) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    void main(){
      if (texture2D(tDepth, vUv).x >= 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = view(vUv);
      vec3 n = normalize(cross(dFdx(p), dFdy(p)));
      float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      float reach = clamp(uAo.x * uProjection[1][1] * 0.5 / (uProjection[3][3] > 0.5 ? 1.0 : -p.z), uTexel.y * 2.0, 0.12);
      vec2 scale = vec2(reach * uTexel.x / uTexel.y, reach);
      float dark = 0.0;
      for (int i = 0; i < 9; i++) {
        float f = (float(i) + 0.5) / 9.0, a = turn + float(i) * 2.399963;
        vec3 v = view(vUv + vec2(cos(a), sin(a)) * sqrt(f) * scale) - p;
        float d = length(v);
        dark += max(dot(v, n) / (d + 0.02) - 0.12, 0.0) * smoothstep(uAo.x * 1.4, uAo.x * 0.2, d);
      }
      gl_FragColor = vec4(vec3(clamp(1.0 - dark / 9.0 * 2.6, 0.0, 1.0)), 1.0);
    }`,
    { tDepth: { value: null }, uTexel: { value: new THREE.Vector2() }, uProjection: { value: null }, uInverse: { value: null }, uAo: { value: new THREE.Vector2() } },
  );
  const final = passMaterial(
    /* glsl */ `
    uniform sampler2D tScene, tBloom, tDepth, tAo;
    uniform vec2 uTexel, uAoTexel; uniform float uBloom, uVignette, uSaturation, uContrast, uSharpen, uPunch;
    uniform vec3 uLift, uGamma, uGain; uniform vec4 uFlash, uInk; uniform vec2 uInkSize; uniform float uAo;
    varying vec2 vUv;
    vec3 squash(vec3 c){ c = max(c, 0.0); return c / (1.0 + max(c.r, max(c.g, c.b))); }
    vec3 open(vec3 c){ return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
    vec3 tap(vec2 uv){ return squash(texture2D(tScene, uv).rgb); }
    float luma(vec3 c){ return sqrt(dot(c, vec3(0.299, 0.587, 0.114))); }
    vec3 smoothEdges(vec2 uv){
      vec3 m = tap(uv);
      #ifdef FXAA
        vec3 a = tap(uv + vec2(-1.0, -1.0) * uTexel), b = tap(uv + vec2(1.0, -1.0) * uTexel);
        vec3 c = tap(uv + vec2(-1.0, 1.0) * uTexel), d = tap(uv + vec2(1.0, 1.0) * uTexel);
        float la = luma(a), lb = luma(b), lc = luma(c), ld = luma(d), lm = luma(m);
        float low = min(lm, min(min(la, lb), min(lc, ld))), high = max(lm, max(max(la, lb), max(lc, ld)));
        if (high - low < max(0.035, high * 0.11)) return clamp(m + (m - (a + b + c + d) * 0.25) * uSharpen, 0.0, 0.996);
        vec2 dir = vec2((lc + ld) - (la + lb), (la + lc) - (lb + ld));
        float cut = max((la + lb + lc + ld) * 0.03125, 0.0078125);
        dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + cut), -8.0, 8.0) * uTexel;
        vec3 near = 0.5 * (tap(uv - dir * 0.16667) + tap(uv + dir * 0.16667));
        vec3 far = near * 0.5 + 0.25 * (tap(uv - dir * 0.5) + tap(uv + dir * 0.5));
        float lf = luma(far);
        return (lf < low || lf > high) ? near : far;
      #else
        return m;
      #endif
    }
    #ifdef INK
      // Raw depth is linear across flat surfaces, so only real creases and silhouettes respond.
      // Plants write alpha 0: they get no lines and draw none on what is behind them.
      float crease(vec2 o, float z){
        float a = texture2D(tDepth, vUv + o).x - z, b = texture2D(tDepth, vUv - o).x - z;
        if ((a < 0.0 && texture2D(tScene, vUv + o).a < 0.5) || (b < 0.0 && texture2D(tScene, vUv - o).a < 0.5)) return 0.0;
        return abs(a + b);
      }
    #endif
    void main(){
      vec3 c = open(smoothEdges(vUv));
      vec2 q = vUv - 0.5;
      float rim = dot(q, q);
      if (uPunch > 0.0) {
        vec2 o = q * rim * uPunch * 0.12;
        c.r = texture2D(tScene, vUv - o).r;
        c.b = texture2D(tScene, vUv + o).b;
      }
      #ifdef AO
        float shade = 0.25 * (texture2D(tAo, vUv + uAoTexel * vec2(-1.0, -1.0)).r + texture2D(tAo, vUv + uAoTexel * vec2(1.0, -1.0)).r
                            + texture2D(tAo, vUv + uAoTexel * vec2(-1.0, 1.0)).r + texture2D(tAo, vUv + uAoTexel * vec2(1.0, 1.0)).r);
        c *= mix(vec3(1.0), vec3(shade) + (1.0 - shade) * vec3(0.10, 0.07, 0.16), uAo * (1.0 - smoothstep(0.7, 1.8, luma(c))));
      #endif
      #ifdef INK
        float z = texture2D(tDepth, vUv).x;
        if (z < 0.99999 && texture2D(tScene, vUv).a > 0.5) {
          vec2 w = uTexel * uInkSize.x;
          float e = crease(vec2(w.x, 0.0), z) + crease(vec2(0.0, w.y), z);
          // uInkSize.y: near plane of a perspective camera, or minus the depth range of an orthographic one.
          float k = uInkSize.y > 0.0 ? 1.0 / max(1.0 - z, 1e-6) : -uInkSize.y * 0.12;
          float away = uInkSize.y > 0.0 ? uInkSize.y * k : 0.0;
          c = mix(c, uInk.rgb, smoothstep(0.02, 0.09, e * k) * uInk.a * mix(1.0, 0.3, smoothstep(30.0, 180.0, away)));
        }
      #endif
      #ifdef BLOOM
        c += texture2D(tBloom, vUv).rgb * uBloom;
      #endif
      #ifdef TONE_MAPPING
        c = toneMapping(c);
      #endif
      c = linearToOutputTexel(vec4(c, 1.0)).rgb;
      c = pow(max(c * (uGain - uLift) + uLift, 0.0), uGamma);
      c = (c - 0.5) * uContrast + 0.5;
      c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, uSaturation);
      c *= 1.0 - uVignette * smoothstep(0.08, 0.62, rim);
      c = mix(c, uFlash.rgb, uFlash.a);
      c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
      gl_FragColor = vec4(c, 1.0);
    }`,
    {
      tScene: { value: null }, tBloom: { value: null }, tDepth: { value: null }, tAo: { value: null },
      uTexel: { value: texel }, uAoTexel: { value: new THREE.Vector2() }, uBloom: { value: 0 }, uVignette: { value: 0 }, uSaturation: { value: 1 },
      uContrast: { value: 1 }, uSharpen: { value: 0 }, uPunch: { value: 0 }, uLift: { value: new THREE.Vector3() }, uGamma: { value: new THREE.Vector3(1, 1, 1) },
      uGain: { value: new THREE.Vector3(1, 1, 1) }, uFlash: { value: flash }, uInk: { value: new THREE.Vector4() }, uInkSize: { value: new THREE.Vector2() },
      uAo: { value: 0 },
    },
    { toneMapped: true },
  );
  // Without the HDR buffer (lowest level) only the vignette and flashes are blended over the picture.
  const overlay = passMaterial(
    /* glsl */ `
    uniform vec4 uFlash; uniform float uVignette; varying vec2 vUv;
    void main(){
      vec2 q = vUv - 0.5;
      float v = uVignette * smoothstep(0.08, 0.62, dot(q, q));
      gl_FragColor = vec4(uFlash.rgb * uFlash.a, uFlash.a + v * (1.0 - uFlash.a));
    }`,
    { uFlash: { value: flash }, uVignette: { value: 0 } },
    { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
  );

  const wants = () => ({
    bloom: level.bloom && state.bloom > 0,
    msaa: level.aa === 'msaa' && state.aa === 'msaa',
    fxaa: level.aa !== 'none' && state.aa !== 'none' && !(level.aa === 'msaa' && state.aa === 'msaa'),
    ao: !!level.ssao && state.ssao > 0,
    ink: state.outline > 0,
  });
  let want = wants();

  function display(value, out) {
    // Grade colours are display values: use them exactly as picked.
    color(value).getRGB(C1, THREE.SRGBColorSpace);
    return out.set(C1.r, C1.g, C1.b);
  }

  function sync() {
    want = wants();
    const u = final.uniforms;
    const defines = {};
    if (want.fxaa) defines.FXAA = 1;
    if (want.bloom) defines.BLOOM = 1;
    if (want.ao) defines.AO = 1;
    if (want.ink) defines.INK = 1;
    if (Object.keys(defines).join() !== Object.keys(final.defines ?? {}).join()) {
      final.defines = defines;
      final.needsUpdate = true;
    }
    const r = clamp(state.bloomRadius, 0, 1);
    up.uniforms.uRadius.value = r;
    let total = 1;
    for (let i = 1, w = r; i < mips.length; i++, w *= r) total += w;
    u.uBloom.value = (state.bloom * 1.6) / total;
    pre.uniforms.uThreshold.value.set(state.bloomThreshold, Math.max(0.05, state.bloomThreshold * 0.35));
    u.uVignette.value = overlay.uniforms.uVignette.value = state.vignette * 1.1;
    u.uSaturation.value = state.saturation;
    u.uContrast.value = state.contrast;
    u.uSharpen.value = state.sharpen;
    display(state.lift, u.uLift.value);
    display(state.gain, u.uGain.value);
    if (typeof state.gamma === 'number') u.uGamma.value.setScalar(1 / state.gamma);
    else {
      display(state.gamma, u.uGamma.value);
      u.uGamma.value.set(1 / (u.uGamma.value.x * 2 || 1), 1 / (u.uGamma.value.y * 2 || 1), 1 / (u.uGamma.value.z * 2 || 1));
    }
    const ink = color(state.outlineColor);
    u.uInk.value.set(ink.r, ink.g, ink.b, state.outline);
    u.uInkSize.value.x = Math.max(1, state.outlineWidth * (gfx.pixelRatio || 1));
    u.uAo.value = state.ssao;
  }

  function release() {
    sceneTarget?.depthTexture?.dispose();
    sceneTarget?.dispose();
    occlusion?.dispose();
    for (const target of mips) target.dispose();
    sceneTarget = occlusion = null;
    mips = [];
    builtFor = '';
  }

  function build() {
    const { width: w, height: h } = renderer.domElement;
    const key = [w, h, want.msaa, want.bloom, want.ao, want.ink].join();
    if (key === builtFor) return;
    release();
    builtFor = key;
    width = w;
    height = h;
    const needsDepth = want.ao || want.ink;
    sceneTarget = new THREE.WebGLRenderTarget(w, h, { ...(want.ink ? half : pixel), samples: want.msaa ? 4 : 0, depthBuffer: true, stencilBuffer: false, generateMipmaps: false });
    if (needsDepth) {
      sceneTarget.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      sceneTarget.depthTexture.minFilter = sceneTarget.depthTexture.magFilter = THREE.NearestFilter;
    }
    if (want.bloom) {
      // Phones start at a quarter of the resolution, others at half.
      const first = small || gfx.software ? 4 : 2;
      let mw = Math.max(2, Math.round(w / first));
      let mh = Math.max(2, Math.round(h / first));
      for (let i = 0; i < (first === 4 ? 4 : 5) && Math.min(mw, mh) >= 4; i++) {
        mips.push(new THREE.WebGLRenderTarget(mw, mh, { ...pixel, depthBuffer: false, generateMipmaps: false }));
        mw = Math.max(1, Math.round(mw / 2));
        mh = Math.max(1, Math.round(mh / 2));
      }
    }
    if (want.ao) {
      const aw = Math.max(2, w >> 1);
      const ah = Math.max(2, h >> 1);
      occlusion = new THREE.WebGLRenderTarget(aw, ah, { depthBuffer: false, generateMipmaps: false });
      final.uniforms.uAoTexel.value.set(1 / aw, 1 / ah);
    }
    texel.set(1 / w, 1 / h);
    sync();
  }

  const post = {
    /** False while drawing straight to the canvas (lowest level, or no HDR support). */
    get active() {
      return hdr && level.post;
    },
    /** The buffer the scene is drawn into, null when it goes straight to the canvas. gfx.warmup() compiles shaders for it. */
    target() {
      if (!post.active) return null;
      build();
      return sceneTarget;
    },
    /** Draw one frame. gfx.render() calls this. */
    render(scene, camera) {
      const autoClear = renderer.autoClear;
      if (!post.active) {
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        if (flash.w > 0.002 || overlay.uniforms.uVignette.value > 0) {
          renderer.autoClear = false;
          full.draw(overlay, null);
          renderer.autoClear = autoClear;
        }
        return;
      }
      build();
      const u = final.uniforms;
      if (want.ink) {
        PLANT_ALPHA.value = 0;
        u.uInkSize.value.y = camera.isOrthographicCamera ? camera.near - camera.far : camera.near;
      }
      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);
      PLANT_ALPHA.value = 1;
      renderer.autoClear = false;
      if (want.bloom && mips.length) {
        pre.uniforms.tMap.value = sceneTarget.texture;
        pre.uniforms.uTexel.value.copy(texel);
        full.draw(pre, mips[0]);
        for (let i = 1; i < mips.length; i++) {
          down.uniforms.tMap.value = mips[i - 1].texture;
          down.uniforms.uTexel.value.set(0.5 / mips[i - 1].width, 0.5 / mips[i - 1].height).multiplyScalar(2);
          full.draw(down, mips[i]);
        }
        for (let i = mips.length - 1; i > 0; i--) {
          up.uniforms.tMap.value = mips[i].texture;
          up.uniforms.uTexel.value.set(0.5 / mips[i].width, 0.5 / mips[i].height);
          full.draw(up, mips[i - 1]);
        }
        u.tBloom.value = mips[0].texture;
      }
      if (want.ao) {
        ao.uniforms.tDepth.value = sceneTarget.depthTexture;
        ao.uniforms.uTexel.value.copy(texel);
        ao.uniforms.uProjection.value = camera.projectionMatrix;
        ao.uniforms.uInverse.value = camera.projectionMatrixInverse;
        ao.uniforms.uAo.value.set(state.ssaoRadius, 0);
        full.draw(ao, occlusion);
        u.tAo.value = occlusion.texture;
      }
      u.tScene.value = sceneTarget.texture;
      u.tDepth.value = sceneTarget.depthTexture;
      full.draw(final, null);
      renderer.autoClear = autoClear;
    },
    /** Change options at any time. Turning bloom, outline or ssao on or off compiles one small shader. */
    set(next) {
      Object.assign(state, next);
      sync();
    },
    /**
     * Tint the whole picture for a moment: damage, pickup, goal.
     * @param {THREE.ColorRepresentation} tint @param {number} [strength] 0..1 @param {number} [seconds] fade time
     */
    flash(tint = '#ffffff', strength = 0.5, seconds = 0.25) {
      display(tint, V1);
      flash.set(V1.x, V1.y, V1.z, clamp(strength, 0, 1));
      flashFade = 1 / Math.max(0.016, seconds);
    },
    /** Short colour split at the screen edges for explosions and heavy hits. @param {number} [amount] about 1 */
    punch(amount = 1) {
      punch = Math.max(punch, amount);
    },
    quality(q) {
      level.post = q.post !== false;
      level.bloom = q.bloom !== false;
      level.aa = q.aa ?? 'fxaa';
      level.ssao = !!q.ssao;
      if (!level.post) release();
      sync();
    },
    dispose() {
      stop();
      release();
      if (gfx.post === post) gfx.post = null;
      full.dispose();
      for (const material of [pre, down, up, ao, final, overlay]) material.dispose();
    },
  };
  const stop = gfx.frame((dt, time, raw) => {
    if (flash.w > 0) flash.w = Math.max(0, flash.w - raw * flashFade * Math.max(flash.w, 0.15) * 1.6);
    if (punch > 0) punch = punch < 0.01 ? 0 : punch * Math.exp(-7 * raw);
    final.uniforms.uPunch.value = punch;
  });
  gfx.post = post;
  sync();
  return post;
}

// ================================================================ materials

const PATCHES = /* @__PURE__ */ new WeakMap();
const PLANT_ALPHA = { value: 1 }; // 0 while the post stack draws ink lines, which leaves plants out
const VIEW = { value: /* @__PURE__ */ new THREE.Vector2(1600, 900) }; // CSS pixels

const WORLD_VERTEX = /* glsl */ `
  vec4 gfxWorld = vec4(transformed, 1.0);
  #ifdef USE_BATCHING
    gfxWorld = batchingMatrix * gfxWorld;
  #endif
  #ifdef USE_INSTANCING
    gfxWorld = instanceMatrix * gfxWorld;
  #endif
  gfxWorld = modelMatrix * gfxWorld;
  //gfx-world
  vec4 mvPosition = viewMatrix * gfxWorld;
  gl_Position = projectionMatrix * mvPosition;`;

/**
 * Add shader snippets to a built-in material. Several patches stack, the same key replaces its earlier snippet.
 * material.clone() keeps them, and the uniform values stay linked to the original.
 * Prefer the ready-made addRim / addWind / addTriplanar. Use this for your own effect.
 *
 * @param {THREE.Material} material any built-in lit or basic material
 * @param {string} key names the snippet. The same key must always carry the same GLSL (values belong in uniforms)
 * @param {object} parts
 * @param {Record<string, { value: any }>} [parts.uniforms]
 * @param {string} [parts.vertexHead] declarations
 * @param {string} [parts.world] vertex code that may change `gfxWorld` (vec4, world space)
 * @param {string} [parts.fragmentHead] declarations
 * @param {string} [parts.color] fragment code that may change `diffuseColor`
 * @param {string} [parts.normal] fragment code that may change the view-space `normal` (lit materials)
 * @param {string} [parts.light] fragment code that may change `outgoingLight` (view-space `normal` is available on lit materials)
 * @param {string} [parts.final] fragment code that may change `gl_FragColor`, before tone mapping and fog
 */
export function patchMaterial(material, key, parts) {
  let list = PATCHES.get(material);
  if (!list) {
    list = [];
    PATCHES.set(material, list);
    const own = Object.hasOwn(material, 'onBeforeCompile') ? material.onBeforeCompile : null;
    list.foreign = !!own;
    const ownKey = own ? (Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey : () => own.toString()) : () => '';
    const { clone } = material;
    material.onBeforeCompile = (shader, renderer) => {
      own?.call(material, shader, renderer);
      let vertexHead = '';
      let world = '';
      let fragmentHead = '';
      let tint = '';
      let bend = '';
      let light = '';
      let final = '';
      for (const item of list) {
        Object.assign(shader.uniforms, item.uniforms);
        vertexHead += (item.vertexHead ?? '') + '\n';
        if (item.world) world += '{\n' + item.world + '\n}\n';
        fragmentHead += (item.fragmentHead ?? '') + '\n';
        if (item.color) tint += '{\n' + item.color + '\n}\n';
        if (item.normal) bend += '{\n' + item.normal + '\n}\n';
        if (item.light) light += '{\n' + item.light + '\n}\n';
        if (item.final) final += '{\n' + item.final + '\n}\n';
      }
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + vertexHead);
      if (world) shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', WORLD_VERTEX.replace('//gfx-world', world));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + fragmentHead)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + tint)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + bend)
        .replace('#include <opaque_fragment>', light + '#include <opaque_fragment>\n' + final);
    };
    material.customProgramCacheKey = () => ownKey.call(material) + list.map((item) => item.key).join('|');
    material.clone = function () {
      const copy = clone.call(this);
      if (own) {
        copy.onBeforeCompile = own;
        copy.customProgramCacheKey = ownKey;
      }
      for (const item of list) patchMaterial(copy, item.key, item);
      return copy;
    };
  }
  const at = list.findIndex((item) => item.key === key);
  list[at < 0 ? list.length : at] = { ...parts, key };
  material.needsUpdate = true;
  return material;
}

/** clone() that keeps shader hooks. three itself drops onBeforeCompile. */
function copyMaterial(material) {
  const copy = material.clone();
  if (!PATCHES.has(material) && Object.hasOwn(material, 'onBeforeCompile')) {
    copy.onBeforeCompile = material.onBeforeCompile;
    if (Object.hasOwn(material, 'customProgramCacheKey')) copy.customProgramCacheKey = material.customProgramCacheKey;
  }
  return copy;
}

/**
 * Bright edge that separates characters from the background.
 * @param {THREE.Material} material lit material (Standard, Lambert, Toon, Phong)
 * @param {object} [options]
 * @param {THREE.ColorRepresentation} [options.color]
 * @param {number} [options.strength] default 0.6
 * @param {number} [options.power] higher is thinner, default 3
 * @param {number} [options.sky] 0..1 how much the edge favours surfaces that face up, default 0.7
 * @param {boolean} [options.hard] crisp comic edge instead of a gradient
 * @returns {{ color: THREE.Color, strength: number, power: number }} live handle
 */
export function addRim(material, { color: tint = '#fff4dc', strength = 0.6, power = 3, sky = 0.7, hard = false } = {}) {
  const uRim = { value: new THREE.Vector4(strength, power, sky, hard ? 1 : 0) };
  const uRimColor = { value: new THREE.Color(tint) };
  patchMaterial(material, 'rim', {
    uniforms: { uRim, uRimColor },
    fragmentHead: 'uniform vec4 uRim; uniform vec3 uRimColor;',
    light: `
      float edge = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), uRim.y);
      edge = mix(edge, smoothstep(0.32, 0.4, edge), uRim.w);
      edge *= mix(1.0, smoothstep(-0.25, 0.75, dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), uRim.z);
      outgoingLight += uRimColor * edge * uRim.x;`,
  });
  return {
    color: uRimColor.value,
    get strength() {
      return uRim.value.x;
    },
    set strength(value) {
      uRim.value.x = value;
    },
    get power() {
      return uRim.value.y;
    },
    set power(value) {
      uRim.value.y = value;
    },
  };
}

const WIND_HEAD = 'uniform float gfxTime; uniform vec4 gfxWind; uniform vec3 uSway;';
const WIND_WORLD = /* glsl */ `
  vec2 root = modelMatrix[3].xz;
  #ifdef USE_INSTANCING
    root = (modelMatrix * instanceMatrix[3]).xz;
  #endif
  float bend = clamp(position.y / uSway.y, 0.0, 1.4); bend *= bend;
  float t = gfxTime * gfxWind.w;
  float gust = 0.55 + 0.45 * sin(dot(root, gfxWind.xy) * 0.21 - t * 1.5) + 0.22 * sin(t * 2.7 + root.x * 1.9 + root.y * 1.3);
  vec2 sway = gfxWind.xy * gust + uSway.z * sin(t * vec2(5.3, 4.1) + gfxWorld.yx * 3.0 + root * 2.0) * 0.35;
  gfxWorld.xz += sway * bend * uSway.x * gfxWind.z;
  gfxWorld.y -= dot(sway, sway) * bend * uSway.x * 0.12 * gfxWind.z;`;

/**
 * Sway in the shared wind (see setWind). Vertices bend more the higher they are above the object's origin.
 * @param {THREE.Material} material
 * @param {{ amount?: number, height?: number, flutter?: number }} [options]
 *   amount: metres of sway at full height. height: local height where sway is full. flutter: 0..1 small leaf movement
 */
export function addWind(material, { amount = 0.2, height = 1, flutter = 0.5 } = {}) {
  return patchMaterial(material, 'wind', {
    uniforms: { gfxTime: CLOCK, gfxWind: WIND, uSway: { value: new THREE.Vector3(amount, height, flutter) } },
    vertexHead: WIND_HEAD,
    world: WIND_WORLD,
  });
}

/**
 * Project a texture from three sides in world space, for rocks, cliffs and level blocks without good UVs.
 * @param {THREE.Material} material
 * @param {{ map: THREE.Texture, scale?: number, strength?: number }} options scale: repeats per world unit
 */
export function addTriplanar(material, { map, scale = 0.25, strength = 1 }) {
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return patchMaterial(material, 'triplanar', {
    uniforms: { uTriMap: { value: map }, uTri: { value: new THREE.Vector2(scale, strength) } },
    vertexHead: 'varying vec3 vTriPos;',
    world: 'vTriPos = gfxWorld.xyz;',
    fragmentHead: 'varying vec3 vTriPos; uniform sampler2D uTriMap; uniform vec2 uTri;',
    color: `
      vec3 flat_ = normalize(cross(dFdx(vTriPos), dFdy(vTriPos)));
      vec3 w = pow(abs(flat_), vec3(4.0)); w /= w.x + w.y + w.z;
      vec3 p = vTriPos * uTri.x;
      vec3 t = texture2D(uTriMap, p.zy).rgb * w.x + texture2D(uTriMap, p.xz).rgb * w.y + texture2D(uTriMap, p.xy).rgb * w.z;
      diffuseColor.rgb *= mix(vec3(1.0), t, uTri.y);`,
  });
}

const ramps = /* @__PURE__ */ new Map();

/** Shading ramp for toon materials. Shared and cached. @param {number} [steps] 2..5 @param {number} [softness] 0 is a hard edge */
export function toonRamp(steps = 3, softness = 0.06) {
  const key = steps + '|' + softness;
  if (ramps.has(key)) return ramps.get(key);
  const size = 64;
  const data = new Uint8Array(size * 4);
  for (let i = 0; i < size; i++) {
    const light = ((i + 0.5) / size) * 2 - 1;
    let value = 0;
    for (let s = 1; s < steps; s++) {
      const edge = s === 1 ? 0.04 : 0.04 + (0.62 * (s - 1)) / (steps - 1);
      value += smooth(edge - softness - 0.001, edge + softness + 0.001, light) * (s === 1 ? 0.62 : 0.38 / Math.max(1, steps - 2));
    }
    if (steps === 2) value /= 0.62;
    data.fill(clamp(value, 0, 1) * 255, i * 4, i * 4 + 4);
  }
  const map = new THREE.DataTexture(data, size, 1, THREE.RGBAFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  map.userData.shared = true;
  ramps.set(key, map);
  return map;
}

/**
 * Cel shaded material with a rim light. Skinned, instanced and vertex-coloured meshes work.
 * @param {object} [options] any MeshToonMaterial parameter, plus:
 * @param {number} [options.steps] shading bands, default 3
 * @param {number} [options.softness] default 0.06
 * @param {object|false} [options.rim] see addRim
 */
export function toonMaterial({ steps = 3, softness = 0.06, rim = { hard: true, strength: 0.35, power: 2.6 }, ...params } = {}) {
  const material = new THREE.MeshToonMaterial({ ...params, gradientMap: toonRamp(steps, softness) });
  if (rim) addRim(material, rim);
  return material;
}

/**
 * Matte, hand-painted look: brush-like colour variation, broken light edges and coloured shadows.
 * @param {object} [options] any MeshLambertMaterial parameter, plus:
 * @param {number} [options.strokes] colour variation 0..1, default 0.35
 * @param {number} [options.scale] strokes per world unit, default 0.35
 * @param {THREE.ColorRepresentation} [options.shadowTint] default '#7a78c8'
 * @param {object|false} [options.rim] see addRim
 */
export function painterlyMaterial({ strokes = 0.35, scale = 0.35, shadowTint = '#7a78c8', rim = { strength: 0.25 }, ...params } = {}) {
  const material = new THREE.MeshLambertMaterial(params);
  patchMaterial(material, 'paint', {
    uniforms: { gNoise: { value: noiseTexture() }, uPaint: { value: new THREE.Vector2(strokes, scale) }, uPaintShade: { value: new THREE.Color(shadowTint) } },
    vertexHead: 'varying vec3 vPaint;',
    world: 'vPaint = gfxWorld.xyz;',
    fragmentHead: 'varying vec3 vPaint; uniform sampler2D gNoise; uniform vec2 uPaint; uniform vec3 uPaintShade; float gfxStroke;',
    color: `
      vec3 p = vPaint * uPaint.y;
      gfxStroke = texture2D(gNoise, p.xz + p.y * 0.43).g * 0.6 + texture2D(gNoise, vec2(p.x + p.z, p.y * 1.3) * 1.9).r * 0.4 - 0.5;
      diffuseColor.rgb *= 1.0 + gfxStroke * uPaint.x * vec3(1.15, 1.0, 0.75);`,
    light: `
      float lit = dot(outgoingLight, vec3(0.3333)) / max(dot(diffuseColor.rgb, vec3(0.3333)), 0.002);
      float k = smoothstep(0.12, 0.85, lit + gfxStroke * uPaint.x * 0.9);
      outgoingLight *= mix(uPaintShade * 1.55, vec3(1.0), k);`,
  });
  if (rim) addRim(material, rim);
  return material;
}

/**
 * Flash a character white (or red) when it is hit. Copies the materials once, so other instances are not affected.
 * @param {THREE.Object3D} object
 * @returns {{ hit(color?: THREE.ColorRepresentation, seconds?: number, strength?: number): void, update(dt: number): void, dispose(): void }}
 */
export function createHitFlash(object) {
  const materials = [];
  const copies = new Map();
  const copy = (material) => {
    if (!material?.emissive) return material;
    if (!copies.has(material)) {
      const next = copyMaterial(material);
      copies.set(material, next);
      materials.push({ next, emissive: next.emissive.clone(), intensity: next.emissiveIntensity });
    }
    return copies.get(material);
  };
  object.traverse((node) => {
    if (node.isMesh) node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material);
  });
  const tint = new THREE.Color();
  let left = 0;
  let length = 1;
  let power = 1;
  return {
    hit(value = '#ffffff', seconds = 0.14, strength = 0.9) {
      tint.set(value);
      left = length = seconds;
      power = strength;
    },
    update(dt) {
      if (left <= 0) return;
      left -= dt;
      const k = Math.max(0, left / length) * power;
      for (const { next, emissive, intensity } of materials) {
        next.emissive.copy(emissive).multiplyScalar(intensity).lerp(tint, k);
        next.emissiveIntensity = left > 0 ? 1 : intensity;
        if (left <= 0) next.emissive.copy(emissive);
      }
    },
    dispose() {
      for (const { next } of materials) next.dispose();
    },
  };
}

/** Average normals of vertices that share a position, stored as `outlineNormal`, so hard-edged meshes get closed outlines. */
function outlineNormals(geometry) {
  if (geometry.attributes.outlineNormal) return;
  const { position, normal } = geometry.attributes;
  const sums = new Map();
  const keys = [];
  for (let i = 0; i < position.count; i++) {
    const key = Math.round(position.getX(i) * 1e4) + ',' + Math.round(position.getY(i) * 1e4) + ',' + Math.round(position.getZ(i) * 1e4);
    keys.push(key);
    const sum = sums.get(key) ?? new THREE.Vector3();
    sum.x += normal.getX(i);
    sum.y += normal.getY(i);
    sum.z += normal.getZ(i);
    sums.set(key, sum);
  }
  for (const sum of sums.values()) sum.normalize();
  const out = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) sums.get(keys[i]).toArray(out, i * 3);
  geometry.setAttribute('outlineNormal', new THREE.BufferAttribute(out, 3));
}

/**
 * Ink outline around one object (inverted hull). Costs one extra draw per mesh, so use it for heroes and pickups.
 * For everything on screen use createPost({ outline: 1 }) instead.
 * @param {THREE.Object3D} object skinned meshes work
 * @param {{ color?: THREE.ColorRepresentation, width?: number }} [options] width in CSS pixels, default 2.5
 * @returns {{ color: THREE.Color, visible: boolean, dispose(): void }}
 */
export function addOutline(object, { color: tint = '#1b1422', width = 2.5 } = {}) {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uInk: { value: new THREE.Color(tint) }, uWide: { value: width } }]);
  uniforms.uView = VIEW;
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: true,
    uniforms,
    vertexShader: /* glsl */ `
      #include <common>
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>
      #include <fog_pars_vertex>
      attribute vec3 outlineNormal; uniform vec2 uView; uniform float uWide;
      void main(){
        #include <beginnormal_vertex>
        objectNormal = outlineNormal;
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        vec3 n = objectNormal;
        #ifdef USE_INSTANCING
          n = mat3(instanceMatrix) * n;
        #endif
        vec2 dir = (projectionMatrix * vec4(normalMatrix * n, 0.0)).xy;
        // Thinner far away, so small characters do not turn into ink blots.
        float px = uWide * clamp(14.0 / gl_Position.w, 0.35, 1.25);
        gl_Position.xy += dir / max(length(dir), 1e-4) * px * 2.0 / uView * gl_Position.w;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        gl_FragColor = vec4(uInk, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const shells = [];
  const sources = [];
  object.traverse((node) => node.isMesh && !node.userData.isOutline && sources.push(node));
  for (const mesh of sources) {
    if (!mesh.geometry.attributes.normal) continue;
    outlineNormals(mesh.geometry);
    const shell = mesh.clone(false);
    shell.material = material;
    shell.castShadow = shell.receiveShadow = false;
    shell.position.set(0, 0, 0);
    shell.quaternion.identity();
    shell.scale.set(1, 1, 1);
    shell.userData = { isOutline: true, noMerge: true };
    shell.raycast = () => {};
    if (mesh.isSkinnedMesh) shell.bind(mesh.skeleton, mesh.bindMatrix);
    mesh.add(shell);
    shells.push(shell);
  }
  return {
    color: uniforms.uInk.value,
    get visible() {
      return shells[0]?.visible ?? false;
    },
    set visible(value) {
      for (const shell of shells) shell.visible = value;
    },
    dispose() {
      for (const shell of shells) shell.removeFromParent();
      material.dispose();
    },
  };
}

// ================================================================ ground and water

const GROUND_HEAD = /* glsl */ `
  uniform vec3 gBase, gAccent, gRock, gSand, gSnow, gPath; uniform vec4 gLevels, gShape, gMaskArea; uniform vec2 gMapScale;
  uniform sampler2D gNoise, gMask;
  #ifdef G_BASE_MAP
    uniform sampler2D gBaseMap;
  #endif
  #ifdef G_PATH_MAP
    uniform sampler2D gPathMap;
  #endif
  #ifdef G_ROCK_MAP
    uniform sampler2D gRockMap;
  #endif
  #ifdef G_SAND_MAP
    uniform sampler2D gSandMap;
  #endif
  vec3 gfxGround(vec3 p, float up){
    vec2 q = p.xz * gShape.x;
    float big = texture2D(gNoise, q * 0.23 + 0.7).r, mid = texture2D(gNoise, q).r, fine = texture2D(gNoise, q * 6.1 + 0.31).g;
    vec3 c = mix(gBase, gAccent, smoothstep(0.3, 0.7, mid * 0.55 + big * 0.45));
    #ifdef G_BASE_MAP
      c *= texture2D(gBaseMap, p.xz * gMapScale.x).rgb;
    #endif
    c *= 1.0 + (fine - 0.5) * gShape.w;
    #ifdef G_MASK
      vec4 m = texture2D(gMask, (p.xz - gMaskArea.xy) * gMaskArea.zw);
      vec3 way = gPath * (0.88 + 0.26 * fine);
      #ifdef G_PATH_MAP
        way *= texture2D(gPathMap, p.xz * gMapScale.x).rgb;
      #endif
      c = mix(c, way, smoothstep(0.3, 0.62, m.r + (mid - 0.5) * 0.35 + (fine - 0.5) * 0.2));
    #endif
    vec3 shore = gSand * (0.93 + 0.14 * fine);
    #ifdef G_SAND_MAP
      shore *= texture2D(gSandMap, p.xz * gMapScale.x).rgb;
    #endif
    c = mix(shore, c, smoothstep(gLevels.x, gLevels.x + gLevels.y, p.y + (mid - 0.5) * gLevels.y * 1.5));
    float strata = texture2D(gNoise, vec2((p.x + p.z) * 0.6, p.y * 2.1) * gShape.x * 2.4).g;
    vec3 stone = gRock * (0.72 + 0.56 * strata);
    #ifdef G_ROCK_MAP
      stone *= texture2D(gRockMap, vec2(p.x + p.z, p.y) * gMapScale.x).rgb;
    #endif
    c = mix(c, stone, smoothstep(gShape.y, gShape.z, 1.0 - up + (fine - 0.5) * 0.14));
    c = mix(c, gSnow * (0.95 + 0.1 * fine), smoothstep(gLevels.z, gLevels.z + gLevels.w, p.y + (mid - 0.5) * gLevels.w) * smoothstep(0.55, 0.75, up));
    return c;
  }`;

/** Pixels of a texture that JavaScript can read, or null (compressed textures, not loaded yet). */
function readTexture(texture) {
  const { image } = texture;
  if (!image) return null;
  // Canvas and image uploads are flipped by the GPU, bitmaps and data arrays are not.
  const flip = texture.flipY && !image.data && !(typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap);
  if (image.data) {
    const stride = Math.round(image.data.length / (image.width * image.height));
    return image.data instanceof Uint8Array || image.data instanceof Uint8ClampedArray ? { data: image.data, width: image.width, height: image.height, stride, flip } : null;
  }
  const width = Math.min(512, image.width || image.naturalWidth || 0);
  const height = Math.min(512, image.height || image.naturalHeight || 0);
  if (!width || !height || texture.isCompressedTexture) return null;
  try {
    const canvas = makeCanvas(width, height);
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    pen.drawImage(image, 0, 0, width, height);
    return { data: pen.getImageData(0, 0, width, height).data, width, height, stride: 4, flip };
  } catch {
    return null;
  }
}

/** Bilinear texture read, 0..1, matching the GPU. */
function texel({ data, width, height, stride = 4, flip = false }, u, v, channel, repeat) {
  const x = u * width - 0.5;
  const y = (flip ? 1 - v : v) * height - 0.5;
  const left = Math.floor(x);
  const top = Math.floor(y);
  const fx = x - left;
  const fy = y - top;
  const x0 = repeat ? ((left % width) + width) % width : clamp(left, 0, width - 1);
  const x1 = repeat ? (x0 + 1) % width : clamp(left + 1, 0, width - 1);
  const y0 = (repeat ? ((top % height) + height) % height : clamp(top, 0, height - 1)) * width;
  const y1 = (repeat ? (((top + 1) % height) + height) % height : clamp(top + 1, 0, height - 1)) * width;
  const a = data[(y0 + x0) * stride + channel] * (1 - fx) + data[(y0 + x1) * stride + channel] * fx;
  const b = data[(y1 + x0) * stride + channel] * (1 - fx) + data[(y1 + x1) * stride + channel] * fx;
  return (a * (1 - fy) + b * fy) / 255;
}

function averageColor(texture) {
  const pixels = readTexture(texture);
  if (!pixels) return new THREE.Color(1, 1, 1);
  const { data, width, height, stride } = pixels;
  const sum = [0, 0, 0];
  const step = Math.max(1, Math.floor((width * height) / 1024));
  let n = 0;
  for (let i = 0; i < width * height; i += step, n++) for (let k = 0; k < 3; k++) sum[k] += data[i * stride + Math.min(k, stride - 1)];
  return new THREE.Color().setRGB(sum[0] / n / 255, sum[1] / n / 255, sum[2] / n / 255, texture.colorSpace === THREE.SRGBColorSpace ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace);
}

/**
 * Terrain material: two grass tones, rock on slopes, sand near the water, snow on top and painted paths, blended by noise.
 * Works on any mesh, no UVs or splat textures needed. `tint(material)` lets grass take exactly the colour of the ground below it.
 *
 * @param {object} [options]
 * @param {THREE.ColorRepresentation} [options.base] main colour
 * @param {THREE.ColorRepresentation} [options.accent] second tone, large soft patches
 * @param {THREE.ColorRepresentation} [options.rock]
 * @param {[number, number]} [options.slope] steepness (0 flat, 1 vertical) where rock starts and is complete, default [0.2, 0.42]
 * @param {THREE.ColorRepresentation} [options.sand]
 * @param {[number, number]} [options.sandHeight] world y below which everything is sand, and blend height
 * @param {THREE.ColorRepresentation} [options.snow]
 * @param {[number, number]} [options.snowHeight] world y where snow starts, and blend height
 * @param {THREE.ColorRepresentation} [options.path]
 * @param {THREE.Texture} [options.mask] red channel paints the path layer
 * @param {[number, number, number, number]} [options.maskArea] minX, minZ, sizeX, sizeZ covered by the mask
 * @param {{ base?: THREE.Texture, path?: THREE.Texture, rock?: THREE.Texture, sand?: THREE.Texture }} [options.maps] textures multiplied with the colours
 * @param {number} [options.mapScale] texture repeats per world unit, default 0.25
 * @param {number} [options.scale] size of the colour patches, default 0.03
 * @param {number} [options.variation] fine brightness variation, default 0.22
 * @param {'lambert'|'standard'|'toon'} [options.type] default 'lambert' (cheapest)
 */
export function createGround(options = {}) {
  const o = {
    base: '#6fa544', accent: '#9cc454', rock: '#8c8478', sand: '#e3cb95', snow: '#f4f8ff', path: '#c9a874',
    slope: [0.2, 0.42], sandHeight: [-1e4, 1], snowHeight: [1e5, 1], mask: null, maskArea: [-50, -50, 100, 100], maps: {}, mapScale: 0.25,
    scale: 0.03, variation: 0.22, type: 'lambert', ...options,
  };
  const uniforms = {
    gBase: { value: new THREE.Color(o.base) }, gAccent: { value: new THREE.Color(o.accent) }, gRock: { value: new THREE.Color(o.rock) },
    gSand: { value: new THREE.Color(o.sand) }, gSnow: { value: new THREE.Color(o.snow) }, gPath: { value: new THREE.Color(o.path) },
    gLevels: { value: new THREE.Vector4(o.sandHeight[0], o.sandHeight[1], o.snowHeight[0], o.snowHeight[1]) },
    gShape: { value: new THREE.Vector4(o.scale, o.slope[0], o.slope[1], o.variation) },
    gMaskArea: { value: new THREE.Vector4(o.maskArea[0], o.maskArea[1], 1 / o.maskArea[2], 1 / o.maskArea[3]) },
    gMapScale: { value: new THREE.Vector2(o.mapScale, 0) }, gNoise: { value: noiseTexture() }, gMask: { value: o.mask },
  };
  let head = o.mask ? '#define G_MASK\n' : '';
  let key = 'ground' + (o.mask ? '-mask' : '');
  for (const layer of ['base', 'path', 'rock', 'sand']) {
    const map = o.maps[layer];
    if (!map) continue;
    key += '-' + layer;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    head += '#define G_' + layer.toUpperCase() + '_MAP\n';
    uniforms['g' + layer[0].toUpperCase() + layer.slice(1) + 'Map'] = { value: map };
  }
  head += GROUND_HEAD;
  const Type = { lambert: THREE.MeshLambertMaterial, standard: THREE.MeshStandardMaterial, toon: THREE.MeshToonMaterial }[o.type];
  const material = new Type(o.type === 'standard' ? { roughness: 1, metalness: 0 } : o.type === 'toon' ? { gradientMap: toonRamp(3, 0.12) } : {});
  patchMaterial(material, key, {
    uniforms,
    vertexHead: 'varying vec3 vGround;',
    world: 'vGround = gfxWorld.xyz;',
    fragmentHead: 'varying vec3 vGround;\n' + head,
    // The interpolated normal blends rock softly over a slope. Meshes without normals fall back to the flat triangle.
    color: `
      float up = abs(normalize(cross(dFdx(vGround), dFdy(vGround))).y);
      #ifndef FLAT_SHADED
        if (dot(vNormal, vNormal) > 0.01) up = abs(dot(normalize(vNormal), viewMatrix[1].xyz));
      #endif
      diffuseColor.rgb *= gfxGround(vGround, up);`,
  });
  // The same formula in JavaScript, so instances can carry their ground colour instead of four texture reads per vertex.
  let mask = null;
  let maskVersion = -1;
  const average = {};
  const averageOf = (layer) => (average[layer] ??= o.maps[layer] ? averageColor(o.maps[layer]) : new THREE.Color(1, 1, 1));
  function colorAt(x, y, z, up = 1, out = new THREE.Color()) {
    const { gBase, gAccent, gRock, gSand, gSnow, gPath, gLevels, gShape, gMaskArea, gNoise } = uniforms;
    const noise = gNoise.value.image;
    const { x: size, y: rockFrom, z: rockTo, w: vary } = gShape.value;
    const levels = gLevels.value;
    const big = texel(noise, x * size * 0.23 + 0.7, z * size * 0.23 + 0.7, 0, true);
    const mid = texel(noise, x * size, z * size, 0, true);
    const fine = texel(noise, x * size * 6.1 + 0.31, z * size * 6.1 + 0.31, 1, true);
    out.copy(gBase.value).lerp(gAccent.value, smooth(0.3, 0.7, mid * 0.55 + big * 0.45)).multiply(averageOf('base')).multiplyScalar(1 + (fine - 0.5) * vary);
    if (o.mask) {
      if (maskVersion !== o.mask.version) {
        maskVersion = o.mask.version;
        mask = readTexture(o.mask);
      }
      const area = gMaskArea.value;
      const m = mask ? texel(mask, (x - area.x) * area.z, (z - area.y) * area.w, 0, false) : 0;
      out.lerp(C1.copy(gPath.value).multiply(averageOf('path')).multiplyScalar(0.88 + 0.26 * fine), smooth(0.3, 0.62, m + (mid - 0.5) * 0.35 + (fine - 0.5) * 0.2));
    }
    out.lerp(C1.copy(gSand.value).multiply(averageOf('sand')).multiplyScalar(0.93 + 0.14 * fine), 1 - smooth(levels.x, levels.x + levels.y, y + (mid - 0.5) * levels.y * 1.5));
    const rocky = smooth(rockFrom, rockTo, 1 - up + (fine - 0.5) * 0.14);
    if (rocky > 0) {
      const strata = texel(noise, (x + z) * 0.6 * size * 2.4, y * 2.1 * size * 2.4, 1, true);
      out.lerp(C1.copy(gRock.value).multiply(averageOf('rock')).multiplyScalar(0.72 + 0.56 * strata), rocky);
    }
    const snowy = smooth(levels.z, levels.z + levels.w, y + (mid - 0.5) * levels.w) * smooth(0.55, 0.75, up);
    return snowy > 0 ? out.lerp(C1.copy(gSnow.value).multiplyScalar(0.95 + 0.1 * fine), snowy) : out;
  }

  return {
    material,
    uniforms,
    /**
     * Ground colour at a point, for props, minimaps or footstep dust.
     * @param {number} x @param {number} y @param {number} z @param {number} [up] y of the surface normal @param {THREE.Color} [out]
     * @returns {THREE.Color}
     */
    colorAt,
    /**
     * Give grass or flowers the ground colour at their root, fading into their own colour towards the tip.
     * createScatter({ ground }) does this in a cheaper way. Use tint() for your own instanced or single meshes.
     * @param {THREE.Material} target @param {{ height?: number, amount?: number, brighten?: number }} [options] height: local height of the tip
     */
    tint(target, { height = 0.5, amount = 1, brighten = 1.25 } = {}) {
      return patchMaterial(target, 'tint-' + key, {
        uniforms: { ...uniforms, uTint: { value: new THREE.Vector3(height, amount, brighten) } },
        vertexHead: 'varying vec4 vTint; uniform vec3 uTint;\n' + head,
        world: `
          vec3 foot = modelMatrix[3].xyz;
          #ifdef USE_INSTANCING
            foot = (modelMatrix * instanceMatrix[3]).xyz;
          #endif
          float tip = clamp(position.y / uTint.x, 0.0, 1.0);
          vTint = vec4(gfxGround(foot, 1.0) * mix(1.0, uTint.z, tip), uTint.y * (1.0 - tip * tip * 0.75));`,
        fragmentHead: 'varying vec4 vTint;',
        color: 'diffuseColor.rgb = mix(diffuseColor.rgb, vTint.rgb, vTint.a);',
      });
    },
    dispose: () => material.dispose(),
  };
}

/**
 * Height-field mesh with correct normals.
 * @param {object} options
 * @param {number} [options.size] width in world units, or [width, depth]
 * @param {number} [options.segments] default 96
 * @param {(x: number, z: number) => number} options.height
 * @param {THREE.Material} options.material
 * @returns {THREE.Mesh}
 */
export function createTerrain({ size = 100, segments = 96, height, material }) {
  const [width, deep] = Array.isArray(size) ? size : [size, size];
  const across = Math.max(1, Math.round(segments * Math.min(1, width / deep)));
  const along = Math.max(1, Math.round(segments * Math.min(1, deep / width)));
  const geometry = new THREE.PlaneGeometry(width, deep, across, along).rotateX(-Math.PI / 2);
  const { position, normal } = geometry.attributes;
  const step = Math.min(width / across, deep / along) * 0.5;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    position.setY(i, height(x, z));
    V1.set(height(x - step, z) - height(x + step, z), 2 * step, height(x, z - step) - height(x, z + step)).normalize();
    normal.setXYZ(i, V1.x, V1.y, V1.z);
  }
  geometry.deleteAttribute('uv');
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}

/**
 * Stylised water in one draw call: depth tint, moving ripples, sun glitter, sky reflection and foam where anything
 * touches the surface. Depth comes from a small height map baked once, so phones do not need a depth pass.
 *
 * @param {THREE.Object3D} scene
 * @param {object} [options]
 * @param {number|[number, number]} [options.size] default 200
 * @param {number} [options.level] world y, default 0
 * @param {[number, number]} [options.center] x, z
 * @param {THREE.ColorRepresentation} [options.shallow]
 * @param {THREE.ColorRepresentation} [options.deep]
 * @param {THREE.ColorRepresentation} [options.foam]
 * @param {number} [options.clarity] metres until the deep colour takes over, default 2.2
 * @param {number} [options.foamWidth] metres, default 0.55
 * @param {number} [options.waves] wave height in metres, default 0.05
 * @param {number} [options.ripple] ripple strength, default 1
 * @param {THREE.ColorRepresentation} [options.sky] reflected zenith colour
 * @param {THREE.ColorRepresentation} [options.horizon] reflected horizon colour
 * @param {THREE.ColorRepresentation} [options.sun]
 * @param {THREE.Vector3} [options.direction] towards the sun
 * @param {number} [options.light] overall brightness, lower it for night scenes
 * @param {(x: number, z: number) => number} [options.height] terrain height, used when bake() is not called
 */
export function createWater(scene, options = {}) {
  const o = {
    size: 200, level: 0, center: [0, 0], shallow: '#5fd4cf', deep: '#12639a', foam: '#ffffff', clarity: 2.2, foamWidth: 0.55, waves: 0.05,
    ripple: 1, sky: '#4f9be6', horizon: '#d3ecfa', sun: '#fff0cc', direction: sunDirection(), light: 1, height: null, ...options,
  };
  const [width, deep] = Array.isArray(o.size) ? o.size : [o.size, o.size];
  const rings = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -100, 0));
  let nextRing = 0;
  let map = null;
  let target = null;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);
  Object.assign(uniforms, {
    uTime: CLOCK, uWind: WIND, uNoise: { value: noiseTexture() }, uHeight: { value: null },
    uArea: { value: new THREE.Vector4(o.center[0] - width / 2, o.center[1] - deep / 2, 1 / width, 1 / deep) },
    uShallow: { value: new THREE.Color(o.shallow) }, uDeep: { value: new THREE.Color(o.deep) }, uFoam: { value: new THREE.Color(o.foam) },
    uSky: { value: new THREE.Color(o.sky) }, uHorizon: { value: new THREE.Color(o.horizon) }, uSun: { value: new THREE.Color(o.sun) }, uDir: { value: o.direction },
    uShape: { value: new THREE.Vector4(o.clarity, o.foamWidth, o.waves, o.ripple) }, uLight: { value: o.light }, uRings: { value: rings },
  });
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms,
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      uniform float uTime; uniform vec4 uShape, uWind; varying vec3 vWorld;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        float t = uTime * uWind.w;
        w.y += uShape.z * (sin(dot(w.xz, uWind.xy) * 0.55 - t * 1.3) + 0.6 * sin(dot(w.xz, vec2(-uWind.y, uWind.x)) * 0.8 + t * 1.7));
        vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime, uLight; uniform vec4 uShape, uWind, uArea; uniform sampler2D uNoise;
      uniform vec3 uShallow, uDeep, uFoam, uSky, uHorizon, uSun, uDir; uniform vec4 uRings[6];
      #ifdef HEIGHT
        uniform sampler2D uHeight;
      #endif
      varying vec3 vWorld;
      void main(){
        vec2 p = vWorld.xz;
        float t = uTime * uWind.w;
        float depth = 50.0;
        #ifdef HEIGHT
          vec2 uv = (p - uArea.xy) * uArea.zw;
          uv.y = 1.0 - uv.y;
          vec4 bed = texture2D(uHeight, uv);
          depth = vWorld.y - bed.r;
        #endif
        vec2 a = texture2D(uNoise, p * 0.043 + uWind.xy * t * 0.010).ba - 0.5;
        vec2 b = texture2D(uNoise, p * 0.117 - uWind.yx * t * 0.017).ba - 0.5;
        float n = texture2D(uNoise, p * 0.09 + t * vec2(0.013, -0.01)).g;
        // Ripples calm down with distance, otherwise far water turns into stripes.
        vec2 slope = (a * 0.5 + b * 0.42) * uShape.w * (0.35 + 0.65 * exp(-distance(cameraPosition, vWorld) * 0.03));
        float ringFoam = 0.0;
        for (int i = 0; i < 6; i++) {
          float age = uTime - uRings[i].z;
          if (age > 0.0 && age < 2.4) {
            vec2 d = p - uRings[i].xy; float r = length(d) + 1e-4, front = age * 2.1 + 0.15;
            float w = exp(-pow((r - front) * 3.2, 2.0)) * (1.0 - age / 2.4) * uRings[i].w;
            slope += d / r * sin((r - front) * 9.0) * w * 0.9;
            ringFoam += w * step(0.45, n + w * 0.4) * 0.6;
          }
        }
        vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
        vec3 V = normalize(cameraPosition - vWorld);
        float clear = exp(-max(depth, 0.0) / uShape.x);
        vec3 body = mix(uDeep, uShallow, clear);
        body *= 0.92 + 0.3 * (slope.x * uDir.x + slope.y * uDir.z + n * 0.3);
        float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
        vec3 R = reflect(-V, N);
        vec3 mirror = mix(uHorizon, uSky, pow(clamp(R.y, 0.0, 1.0), 0.55));
        vec3 c = mix(body * uLight, mirror * mix(uLight, 1.0, 0.5), clamp(fresnel * 0.8, 0.0, 0.72));
        float spec = pow(max(dot(R, uDir), 0.0), 220.0);
        c += uSun * (spec * 2.2 + smoothstep(0.35, 0.8, spec) * 2.0) * uLight;
        float foam = ringFoam;
        #ifdef HEIGHT
          // bed.g is a blurred copy, bed.ba its slope: depth / slope is about the distance to the shore in metres.
          float w = uShape.y;
          float away = max(vWorld.y - mix(bed.r, bed.g, 0.6), 0.0) / clamp(length(bed.ba), 0.16, 1.6);
          float wobble = (n - 0.5) * w * 1.3;
          float shore = 1.0 - smoothstep(w * 0.42, w * 0.6, away + wobble);
          float lines = smoothstep(0.86, 0.95, sin(away / w * 3.3 + t * 1.3 + n * 6.0) * 0.5 + 0.5) * (1.0 - smoothstep(w * 0.9, w * 3.4, away));
          foam = max(foam, max(shore, lines * smoothstep(0.38, 0.55, n) * 0.75));
        #endif
        foam = clamp(foam, 0.0, 1.0);
        c = mix(c, uFoam * mix(0.35, 1.05, uLight), foam * 0.92);
        float alpha = mix(0.96, 0.34, clear * clear);
        alpha = clamp(max(alpha, fresnel) + foam + spec, 0.0, 1.0);
        gl_FragColor = vec4(c, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const cells = clamp(Math.round(Math.max(width, deep) / 3), 8, 72);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, deep, cells, cells).rotateX(-Math.PI / 2), material);
  mesh.position.set(o.center[0], o.level, o.center[1]);
  mesh.renderOrder = 5;
  mesh.name = 'water';
  mesh.userData.noMerge = true;

  function useHeight(texture) {
    uniforms.uHeight.value = texture;
    if (!material.defines.HEIGHT) {
      material.defines.HEIGHT = 1;
      material.needsUpdate = true;
    }
  }
  material.defines = {};
  if (o.height) {
    const size = 128;
    const data = new Uint16Array(size * size * 4);
    const half = THREE.DataUtils.toHalfFloat;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const wx = uniforms.uArea.value.x + ((x + 0.5) / size) * width;
        const wz = uniforms.uArea.value.y + (1 - (y + 0.5) / size) * deep;
        const h = half(clamp(o.height(wx, wz), -1000, 1000));
        const slope = [half((o.height(wx + 0.4, wz) - o.height(wx - 0.4, wz)) / 0.8), half((o.height(wx, wz - 0.4) - o.height(wx, wz + 0.4)) / 0.8)];
        data.set([h, h, slope[0], slope[1]], (y * size + x) * 4);
      }
    map = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
    map.magFilter = map.minFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    useHeight(map);
  }
  let rebake = null;

  /** R: height, G: height blurred over about 0.4 m (gives posts and rocks a skirt for foam), BA: slope of the blurred height. */
  function finish(renderer, source) {
    const full = createFullscreen(renderer);
    const blur = passMaterial(
      /* glsl */ `
      uniform sampler2D tMap; uniform vec4 uStep; varying vec2 vUv;
      float soft(vec2 uv){
        float s = texture2D(tMap, uv).r * 2.0, w = 2.0;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 2.399963, r = sqrt((float(i) + 1.0) / 12.0);
          s += texture2D(tMap, uv + vec2(cos(a), sin(a)) * r * uStep.xy).r; w += 1.0;
        }
        return s / w;
      }
      void main(){
        vec2 e = uStep.xy * 0.6;
        float x = (soft(vUv + vec2(e.x, 0.0)) - soft(vUv - vec2(e.x, 0.0))) / (uStep.z * 1.2);
        float y = (soft(vUv + vec2(0.0, e.y)) - soft(vUv - vec2(0.0, e.y))) / (uStep.z * 1.2);
        gl_FragColor = vec4(texture2D(tMap, vUv).r, soft(vUv), x, y);
      }`,
      { tMap: { value: source.texture }, uStep: { value: new THREE.Vector4(0.42 / width, 0.42 / deep, 0.42, 0) } },
      { blending: THREE.NoBlending },
    );
    target ??= new THREE.WebGLRenderTarget(source.width, source.height, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false });
    const { autoClear } = renderer;
    renderer.autoClear = false;
    full.draw(blur, target);
    renderer.autoClear = autoClear;
    blur.dispose();
    full.dispose();
  }

  const water = {
    mesh,
    uniforms,
    /**
     * Measure the ground, rocks, piers and boats below and around the surface once, for depth colours and foam.
     * Call it after the static scene is built. Anything transparent, animated or flagged `userData.noBake` is skipped.
     * @param {ReturnType<typeof createRenderer>} gfx
     * @param {THREE.Scene} world @param {number} [size] texture size, default 512
     */
    bake(gfx, world = scene, size = 512) {
      const { renderer } = gfx;
      const camera = new THREE.OrthographicCamera(-width / 2, width / 2, deep / 2, -deep / 2, 0.1, 400);
      camera.position.set(o.center[0], o.level + 60, o.center[1]);
      camera.up.set(0, 0, -1);
      camera.lookAt(o.center[0], o.level, o.center[1]);
      camera.updateMatrixWorld();
      // Clip away what floats high above the water, bridges and tree crowns would look like shallow ground.
      camera.near = 60 - 1.2;
      camera.updateProjectionMatrix();
      const probe = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexShader: `varying float vY; void main(){ vec4 w = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            w = instanceMatrix * w;
          #endif
          w = modelMatrix * w; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0.0, 0.0, 1.0); }',
      });
      const hidden = [];
      world.traverse((node) => {
        const solid = !node.isMesh || !(node === mesh || node.isSkinnedMesh || node.userData.noBake || [node.material].flat().some((m) => m?.transparent));
        if ((!solid || node.isSprite || node.isPoints || node.isLine) && node.visible) {
          node.visible = false;
          hidden.push(node);
        }
      });
      const raw = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false });
      const state = [world.overrideMaterial, world.background, world.environment, renderer.shadowMap.autoUpdate, renderer.shadowMap.needsUpdate];
      const clear = renderer.getClearColor(new THREE.Color());
      const alpha = renderer.getClearAlpha();
      world.overrideMaterial = probe;
      world.background = null;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = false;
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(raw);
      // The clear colour cannot hold a negative height. Empty texels are marked by drawing one deep plane first.
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.1, deep * 1.1).rotateX(-Math.PI / 2), probe);
      floor.position.set(o.center[0], o.level - 40, o.center[1]);
      world.add(floor);
      renderer.render(world, camera);
      floor.removeFromParent();
      floor.geometry.dispose();
      finish(renderer, raw);
      renderer.setRenderTarget(null);
      renderer.setClearColor(clear, alpha);
      [world.overrideMaterial, world.background, world.environment, renderer.shadowMap.autoUpdate, renderer.shadowMap.needsUpdate] = state;
      for (const node of hidden) node.visible = true;
      probe.dispose();
      raw.dispose();
      useHeight(target.texture);
      if (!rebake) rebake = gfx.onRestore(() => water.bake(gfx, world, size));
    },
    /** Expanding ring where something lands or swims. @param {number} x @param {number} z @param {number} [strength] about 1 */
    ring(x, z, strength = 1) {
      rings[nextRing].set(x, z, CLOCK.value, strength);
      nextRing = (nextRing + 1) % rings.length;
    },
    /** @param {Partial<typeof o>} next colours, clarity, foamWidth, waves, ripple, light, level */
    set(next) {
      Object.assign(o, next);
      const names = { shallow: 'uShallow', deep: 'uDeep', foam: 'uFoam', sky: 'uSky', horizon: 'uHorizon', sun: 'uSun' };
      for (const key in names) if (next[key] !== undefined) uniforms[names[key]].value.set(next[key]);
      uniforms.uShape.value.set(o.clarity, o.foamWidth, o.waves, o.ripple);
      uniforms.uLight.value = o.light;
      if (next.direction) uniforms.uDir.value.copy(next.direction);
      mesh.position.y = o.level;
    },
    dispose() {
      rebake?.();
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
      target?.dispose();
      map?.dispose();
    },
  };
  scene.add(mesh);
  return water;
}

// ================================================================ low-poly props with vertex colours

/** Fill the `color` attribute: a vertical gradient from `bottom` to `top`, with optional random variation per call. */
export function paintGeometry(geometry, bottom, top = bottom, vary = 0, random = Math.random) {
  const { position } = geometry.attributes;
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const a = color(bottom).clone();
  const b = color(top).clone();
  const shift = 1 + (random() - 0.5) * vary * 2;
  const out = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const k = (position.getY(i) - min.y) / (max.y - min.y || 1);
    out[i * 3] = mix(a.r, b.r, k) * shift;
    out[i * 3 + 1] = mix(a.g, b.g, k) * shift;
    out[i * 3 + 2] = mix(a.b, b.b, k) * shift;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geometry;
}

/** Plain floats of an attribute. Geometry from GLB files is often interleaved or quantised, and colours can have four components. */
function floats(attribute, size) {
  const { array, count, itemSize, normalized } = attribute;
  if (array instanceof Float32Array && itemSize === size && !normalized && !attribute.isInterleavedBufferAttribute) return array.subarray(0, count * size);
  const out = new Float32Array(count * size);
  for (let i = 0; i < count; i++) for (let k = 0; k < size; k++) out[i * size + k] = attribute.getComponent(i, k);
  return out;
}

/** Merge geometries into one with position, normal and colour (missing colours become white). Inputs are disposed. */
export function mergeParts(parts) {
  let vertices = 0;
  let indices = 0;
  for (const part of parts) {
    vertices += part.attributes.position.count;
    indices += part.index ? part.index.count : part.attributes.position.count;
  }
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const tint = new Float32Array(vertices * 3).fill(1);
  const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  let v = 0;
  let n = 0;
  for (const part of parts) {
    const { count } = part.attributes.position;
    if (!part.attributes.normal) part.computeVertexNormals();
    position.set(floats(part.attributes.position, 3), v * 3);
    normal.set(floats(part.attributes.normal, 3), v * 3);
    if (part.attributes.color) tint.set(floats(part.attributes.color, 3), v * 3);
    if (part.index) for (let i = 0; i < part.index.count; i++) index[n++] = part.index.getX(i) + v;
    else for (let i = 0; i < count; i++) index[n++] = i + v;
    v += count;
    part.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  out.setIndex(new THREE.BufferAttribute(index, 1));
  out.computeBoundingSphere();
  return out;
}

/** Share vertices that are equal in every attribute. Cuts vertex work of smooth generated shapes to a fifth. */
function weld(geometry) {
  const names = Object.keys(geometry.attributes);
  const arrays = names.map((name) => geometry.attributes[name]);
  const { count } = geometry.attributes.position;
  let slots = 64;
  while (slots < count * 2) slots *= 2;
  const table = new Int32Array(slots).fill(-1);
  const index = new Uint16Array(count);
  const order = [];
  const same = (a, b) => {
    for (const { array, itemSize } of arrays) for (let k = 0; k < itemSize; k++) if (Math.abs(array[a * itemSize + k] - array[b * itemSize + k]) > 5e-4) return false;
    return true;
  };
  const { array: at } = geometry.attributes.position;
  for (let i = 0; i < count; i++) {
    let slot = (Math.imul(Math.round(at[i * 3] * 512), 73856093) ^ Math.imul(Math.round(at[i * 3 + 1] * 512), 19349663) ^ Math.imul(Math.round(at[i * 3 + 2] * 512), 83492791)) & (slots - 1);
    while (table[slot] >= 0 && !same(order[table[slot]], i)) slot = (slot + 1) & (slots - 1);
    if (table[slot] < 0) {
      table[slot] = order.length;
      order.push(i);
    }
    index[i] = table[slot];
  }
  const out = new THREE.BufferGeometry();
  names.forEach((name, n) => {
    const { array, itemSize } = arrays[n];
    const data = new Float32Array(order.length * itemSize);
    order.forEach((from, to) => {
      for (let k = 0; k < itemSize; k++) data[to * itemSize + k] = array[from * itemSize + k];
    });
    out.setAttribute(name, new THREE.BufferAttribute(data, itemSize));
  });
  out.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.dispose();
  return out;
}

/** Drop triangles of lump `self` that are completely inside one of the other lumps: nobody can see them. */
function dropHidden(geometry, lumps, self) {
  const { position } = geometry.attributes;
  const inside = new Uint8Array(position.count);
  for (let i = 0; i < position.count; i++) {
    for (let l = 0; l < lumps.length && !inside[i]; l++) {
      if (l === self) continue;
      const { at, radius } = lumps[l];
      const dx = position.getX(i) + lumps[self].at.x - at.x;
      const dy = position.getY(i) + lumps[self].at.y - at.y;
      const dz = position.getZ(i) + lumps[self].at.z - at.z;
      if (dx * dx + dy * dy + dz * dz < radius * radius * 0.6) inside[i] = 1;
    }
  }
  const { array } = geometry.index;
  const kept = [];
  for (let i = 0; i < array.length; i += 3) if (!(inside[array[i]] && inside[array[i + 1]] && inside[array[i + 2]])) kept.push(array[i], array[i + 1], array[i + 2]);
  geometry.setIndex(kept);
  return geometry;
}

/** Leafy lump: a bumpy sphere whose normals point away from `core`, so several lumps shade as one soft crown. */
function lump(radius, random, { detail = 1, bump = 0.16, squash = 0.86, core = null } = {}) {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const { position, normal } = geometry.attributes;
  const ax = random() * 9;
  const ay = random() * 9;
  for (let i = 0; i < position.count; i++) {
    V1.fromBufferAttribute(position, i);
    const k = 1 + bump * (Math.sin(V1.x * 4.1 / radius + ax) * Math.cos(V1.z * 3.7 / radius + ay) + 0.5 * Math.sin(V1.y * 5.3 / radius + ax));
    V1.multiplyScalar(k);
    V1.y *= squash;
    position.setXYZ(i, V1.x, V1.y, V1.z);
    if (core) V1.sub(core).normalize();
    else V1.normalize();
    normal.setXYZ(i, V1.x, V1.y, V1.z);
  }
  geometry.deleteAttribute('uv');
  return weld(geometry);
}

/** Vertical gradient over a whole crown, not per lump, so the tree reads as one volume. `at` is the lump's offset. */
function paintCrown(geometry, dark, light, at, low, high, random) {
  const { position } = geometry.attributes;
  const out = new Float32Array(position.count * 3);
  const shift = 0.93 + random() * 0.14;
  for (let i = 0; i < position.count; i++) {
    const k = clamp((position.getY(i) + at.y - low) / (high - low), 0, 1);
    C1.copy(dark).lerp(light, k * k * (3 - 2 * k)).multiplyScalar(shift).toArray(out, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geometry;
}

function stem(height, bottom, top, sides, bendX, bendZ) {
  const geometry = new THREE.CylinderGeometry(top, bottom, height, sides, 3, true).translate(0, height / 2, 0);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const k = position.getY(i) / height;
    position.setX(i, position.getX(i) + bendX * k * k);
    position.setZ(i, position.getZ(i) + bendZ * k * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Stylised tree as one vertex-coloured geometry (180 to 700 triangles), origin at the root.
 * Use with a material that has `vertexColors: true`.
 * @param {object} [options]
 * @param {'round'|'pine'|'birch'|'palm'|'dead'} [options.kind]
 * @param {number} [options.height] metres, default 5
 * @param {[string, string]} [options.leaf] dark and light leaf colour
 * @param {string} [options.trunk]
 * @param {number} [options.seed] shape variation
 */
export function makeTree({ kind = 'round', height = 5, leaf, trunk, seed = 1 } = {}) {
  const random = seeded(seed + 71);
  const parts = [];
  const h = height;
  const bx = (random() - 0.5) * h * 0.12;
  const bz = (random() - 0.5) * h * 0.12;
  if (kind === 'pine') {
    const [dark, light] = leaf ?? ['#23563f', '#5e9a55'];
    parts.push(paintGeometry(stem(h * 0.35, h * 0.042, h * 0.03, 6, 0, 0), trunk ?? '#6b4a33', '#8a6242'));
    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const k = t / (tiers - 1);
      const radius = mix(h * 0.235, h * 0.09, k) * (0.94 + random() * 0.12);
      const tall = h * mix(0.36, 0.27, k);
      const cone = new THREE.ConeGeometry(radius, tall, 11, 2, true);
      const { position } = cone.attributes;
      for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        if (y < -tall * 0.45) {
          // Ragged, drooping lower edge.
          const a = Math.atan2(position.getZ(i), position.getX(i));
          const wave = 1 + 0.13 * Math.sin(a * 5.5 + t * 2);
          position.setX(i, position.getX(i) * wave);
          position.setZ(i, position.getZ(i) * wave);
          position.setY(i, y - h * 0.022 * (1 + Math.sin(a * 5.5 + t * 2)));
        }
      }
      cone.rotateY(random() * 6);
      cone.translate(bx * k, h * mix(0.33, 0.855, k), bz * k);
      cone.computeVertexNormals();
      const c1 = new THREE.Color(dark).lerp(new THREE.Color(light), k * 0.45);
      const c2 = new THREE.Color(light).lerp(new THREE.Color('#d8e69a'), k * 0.25);
      parts.push(paintGeometry(cone, c1, c2, 0.05, random));
    }
  } else if (kind === 'palm') {
    const [dark, light] = leaf ?? ['#3c7d3a', '#9cc653'];
    const lean = h * 0.28;
    parts.push(paintGeometry(stem(h * 0.86, h * 0.034, h * 0.02, 7, lean, bz), trunk ?? '#8c6a48', '#b08d62'));
    for (let f = 0; f < 8; f++) {
      const length = h * (0.36 + random() * 0.08);
      const frond = new THREE.PlaneGeometry(length, h * 0.115, 5, 2).rotateX(-Math.PI / 2).translate(length / 2, 0, 0);
      const { position } = frond.attributes;
      for (let i = 0; i < position.count; i++) {
        const k = position.getX(i) / length;
        position.setZ(i, position.getZ(i) * Math.sin(Math.PI * clamp(k * 0.9 + 0.12, 0, 1)));
        position.setY(i, h * (0.11 * Math.sin(k * 2.2) - 0.2 * k * k) - Math.abs(position.getZ(i)) * 0.55);
      }
      frond.rotateY((f / 8) * Math.PI * 2 + random() * 0.4);
      frond.computeVertexNormals();
      frond.translate(lean * 0.98, h * 0.85, bz);
      parts.push(paintGeometry(frond, dark, light, 0.08, random));
    }
  } else if (kind === 'dead') {
    parts.push(paintGeometry(stem(h * 0.8, h * 0.05, h * 0.016, 6, bx * 2, bz * 2), trunk ?? '#5d5048', '#8b7b6e'));
    for (let b = 0; b < 5; b++) {
      const twig = stem(h * (0.32 - b * 0.03), h * 0.018, h * 0.005, 5, h * 0.05, 0);
      twig.rotateZ(-0.75 - random() * 0.3);
      twig.rotateY(b * 2.4);
      twig.translate(bx * 0.5, h * (0.36 + b * 0.09), bz * 0.5);
      parts.push(paintGeometry(twig, trunk ?? '#6b5d53', '#94857a'));
    }
  } else {
    const birch = kind === 'birch';
    const [dark, light] = leaf ?? (birch ? ['#6f9a3a', '#c9d965'] : ['#3f7f3a', '#a3cb56']);
    const top = h * (birch ? 0.7 : 0.55);
    parts.push(paintGeometry(stem(top, h * (birch ? 0.026 : 0.048), h * 0.02, 7, bx, bz), trunk ?? (birch ? '#cfc8bb' : '#6e4d36'), birch ? '#f1ece2' : '#8f6a49'));
    // Lumps in rings: [height, reach, radius, how many], as shares of the tree height.
    const rings = birch
      ? [[0, 0, 0.165, 1], [-0.13, 0.075, 0.1, 3], [0.12, 0.045, 0.105, 2], [0.2, 0, 0.075, 1]]
      : [[0, 0, 0.235, 1], [-0.075, 0.185, 0.135, 5], [0.075, 0.13, 0.15, 3], [0.17, 0.02, 0.12, 1]];
    const base = h * (birch ? 0.74 : 0.7);
    const core = new THREE.Vector3(0, -h * 0.08, 0);
    const darkTone = new THREE.Color(dark);
    const lightTone = new THREE.Color(light);
    const lumps = [];
    for (const [y, reach, size, many] of rings)
      for (let i = 0; i < many; i++) {
        const angle = (i / many) * 6.283 + y * 20 + random() * 0.7;
        lumps.push({
          at: new THREE.Vector3(Math.cos(angle) * reach * h, (y + (many > 1 ? (random() - 0.5) * 0.05 : 0)) * h, Math.sin(angle) * reach * h),
          radius: h * size * (many > 1 ? 0.88 + random() * 0.26 : 1),
          detail: size > 0.2 ? 2 : 1,
        });
      }
    lumps.forEach(({ at, radius, detail }, i) => {
      const part = lump(radius, random, { detail, bump: 0.13, squash: birch ? 1.05 : 0.92, core: V2.copy(core).sub(at).clone() });
      dropHidden(part, lumps, i);
      paintCrown(part, darkTone, lightTone, at, -h * 0.2, h * 0.24, random);
      parts.push(part.translate(at.x + bx, at.y + base, at.z + bz));
    });
  }
  return mergeParts(parts);
}

/** Bush, 1 metre wide by default. Origin on the ground. @param {{ size?: number, leaf?: [string, string], berries?: string|null, seed?: number }} [options] */
export function makeBush({ size = 1, leaf = ['#3f7a3a', '#94c050'], berries = null, seed = 1 } = {}) {
  const random = seeded(seed + 17);
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + random();
    const r = size * (i ? 0.26 + random() * 0.08 : 0.38);
    const at = new THREE.Vector3(i ? Math.cos(a) * size * 0.26 : 0, r * 0.62, i ? Math.sin(a) * size * 0.26 : 0);
    const part = lump(r, random, { core: new THREE.Vector3(-at.x, -size * 0.3, -at.z) });
    paintCrown(part, color(leaf[0]), color(leaf[1]), at, 0, size * 0.62, random);
    parts.push(part.translate(at.x, at.y, at.z));
  }
  if (berries)
    for (let i = 0; i < 9; i++) {
      const a = random() * 6.28;
      const y = 0.25 + random() * 0.5;
      const r = Math.cos((y - 0.3) * 1.5) * size * 0.5;
      parts.push(paintGeometry(new THREE.OctahedronGeometry(size * 0.045, 1), berries).translate(Math.cos(a) * r, y * size, Math.sin(a) * r));
    }
  return mergeParts(parts);
}

/** Faceted boulder, about `size` wide. @param {{ size?: number, color?: string, top?: string, seed?: number, detail?: number }} [options] top: colour of upward faces (moss, snow) */
export function makeRock({ size = 1, color: tint = '#a39d95', top = '#c2bfa8', seed = 1, detail = 1 } = {}) {
  const random = seeded(seed + 5);
  const planes = Array.from({ length: 9 }, () => {
    const n = new THREE.Vector3(random() - 0.5, (random() - 0.35) * 0.9, random() - 0.5).normalize();
    return { n, d: 0.34 + random() * 0.13 };
  });
  let geometry = new THREE.IcosahedronGeometry(0.5, detail + 1);
  const { position } = geometry.attributes;
  const sx = 0.9 + random() * 0.35;
  const sz = 0.8 + random() * 0.35;
  for (let i = 0; i < position.count; i++) {
    V1.fromBufferAttribute(position, i);
    // Cut a ball with a few planes: reads as broken stone instead of a dented sphere.
    for (const { n, d } of planes) {
      const over = V1.dot(n) - d;
      if (over > 0) V1.addScaledVector(n, -over);
    }
    position.setXYZ(i, V1.x * sx * size, (V1.y * 0.8 + 0.3) * size, V1.z * sz * size);
  }
  geometry = geometry.index ? geometry.toNonIndexed() : geometry;
  geometry.deleteAttribute('uv');
  geometry.computeVertexNormals();
  const { normal } = geometry.attributes;
  const a = new THREE.Color(tint);
  const b = new THREE.Color(top);
  const out = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    C1.copy(a).multiplyScalar(0.8 + 0.3 * clamp(geometry.attributes.position.getY(i) / size, 0, 1)).lerp(b, smooth(0.45, 0.85, normal.getY(i)));
    C1.toArray(out, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return mergeParts([geometry]);
}

/** Tuft of grass blades, normals up so it is lit like the ground. @param {{ blades?: number, height?: number, width?: number, spread?: number, colors?: [string, string], seed?: number }} [options] */
export function makeGrass({ blades = 5, height = 0.55, width = 0.075, spread = 0.22, colors = ['#5d9440', '#bfdc6a'], seed = 1 } = {}) {
  const random = seeded(seed + 3);
  const position = [];
  const tint = [];
  const index = [];
  const a = new THREE.Color(colors[0]);
  const b = new THREE.Color(colors[1]);
  for (let i = 0; i < blades; i++) {
    const angle = (i / blades) * 6.283 + random() * 0.9;
    const r = spread * (0.25 + random() * 0.75);
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const turn = random() * 6.283;
    const wx = Math.cos(turn) * width * 0.5;
    const wz = Math.sin(turn) * width * 0.5;
    const tall = height * (0.65 + random() * 0.45);
    const lean = height * (0.18 + random() * 0.3);
    const lx = Math.cos(angle) * lean;
    const lz = Math.sin(angle) * lean;
    const at = position.length / 3;
    position.push(x - wx, 0, z - wz, x + wx, 0, z + wz);
    position.push(x - wx * 0.75 + lx * 0.3, tall * 0.55, z - wz * 0.75 + lz * 0.3, x + wx * 0.75 + lx * 0.3, tall * 0.55, z + wz * 0.75 + lz * 0.3);
    position.push(x + lx, tall, z + lz);
    for (const k of [0, 0, 0.55, 0.55, 1]) {
      C1.copy(a).lerp(b, k);
      tint.push(C1.r, C1.g, C1.b);
    }
    index.push(at, at + 1, at + 3, at, at + 3, at + 2, at + 2, at + 3, at + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  const up = new Float32Array(position.length);
  for (let i = 1; i < up.length; i += 3) up[i] = 1;
  geometry.setAttribute('normal', new THREE.BufferAttribute(up, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Small flower with five petals. @param {{ height?: number, size?: number, petal?: string, core?: string, stem?: string }} [options] */
export function makeFlower({ height = 0.42, size = 0.13, petal = '#ffffff', core = '#ffc83d', stem: stalk = '#5d9440' } = {}) {
  const position = [];
  const tint = [];
  const index = [];
  const put = (x, y, z, c) => {
    position.push(x, y, z);
    tint.push(c.r, c.g, c.b);
    return position.length / 3 - 1;
  };
  const green = new THREE.Color(stalk);
  const outer = new THREE.Color(petal);
  const inner = outer.clone().multiplyScalar(0.72);
  const middle = new THREE.Color(core);
  const w = 0.012;
  index.push(put(-w, 0, 0, green), put(w, 0, 0, green), put(0, height, 0, green), put(0, 0, -w, green), put(0, 0, w, green), put(0, height, 0, green));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283;
    const ring = (angle, r, y) => [Math.cos(angle) * r, height + y, Math.sin(angle) * r];
    const base = put(0, height, 0, inner);
    const left = put(...ring(a - 0.5, size * 0.72, size * 0.24), outer);
    const tip = put(...ring(a, size, size * 0.16), outer);
    const right = put(...ring(a + 0.5, size * 0.72, size * 0.24), outer);
    index.push(base, tip, left, base, right, tip);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283;
    const b = ((i + 1) / 5) * 6.283;
    const r = size * 0.3;
    index.push(
      put(0, height + size * 0.3, 0, middle),
      put(Math.cos(b) * r, height + size * 0.12, Math.sin(b) * r, middle),
      put(Math.cos(a) * r, height + size * 0.12, Math.sin(a) * r, middle),
    );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  const up = new Float32Array(position.length);
  for (let i = 1; i < up.length; i += 3) up[i] = 1;
  geometry.setAttribute('normal', new THREE.BufferAttribute(up, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

// ================================================================ instancing

/**
 * Thousands of grass tufts, flowers, rocks or trees. The area is split into tiles: tiles outside the view or too far away
 * cost nothing, distant ones are thinned out smoothly.
 *
 * @param {THREE.Object3D} scene
 * @param {object} options
 * @param {THREE.BufferGeometry} options.geometry origin at the root
 * @param {THREE.Material} [options.material] default: matte, vertex colours, wind. A given material is copied when `distance` or `ground` is used
 * @param {number} options.count candidates over the whole area (places refused by `place` are skipped)
 * @param {[number, number, number, number]} options.area minX, minZ, maxX, maxZ
 * @param {(x: number, z: number) => number} [options.height] ground height, default 0
 * @param {(x: number, z: number, random: () => number, item: { y: number, scale: number, yaw: number, tilt: number, color: THREE.Color }) => boolean|void} [options.place]
 *   return false to leave a spot empty. May change item.scale, yaw, tilt, y and color
 * @param {[number, number]} [options.scale] random size, default [0.8, 1.25]
 * @param {number} [options.tile] tile width, default 18. Larger means fewer draw calls
 * @param {number} [options.distance] metres after which nothing is drawn, default 70. 0 draws everything that is in view
 * @param {boolean} [options.shadows] cast shadows, default false
 * @param {object|false} [options.wind] see addWind, only for the default material
 * @param {boolean} [options.push] bend away from points given to pushers(), only for the default material
 * @param {ReturnType<typeof createGround>} [options.ground] blend the roots into this ground
 * @param {number} [options.seed]
 * @param {number} [options.maxTilt] radians of random lean, default 0.12
 */
export function createScatter(scene, options) {
  const {
    geometry, count, area, height = () => 0, place = null, scale = [0.8, 1.25], tile = 18, distance = 70, shadows = false, wind = {}, push = false,
    ground = null, seed = 1, maxTilt = 0.12,
  } = options;
  const own = !options.material;
  geometry.computeBoundingBox();
  const tall = geometry.boundingBox.max.y || 1;
  // Fade distance and roots are set per scatter, so two scatters may share one material.
  const material = own
    ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
    : distance || ground ? copyMaterial(options.material) : options.material;
  const reach = { value: new THREE.Vector3(1e6, 1e6, 1) }; // fade start, end, instances per full tile
  const pushers = { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -1e4, 0, 1)) };
  if (own) {
    // Both sides of a blade are lit like the ground, back faces would turn dark otherwise.
    patchMaterial(material, 'upright', { normal: 'normal = normalize(vNormal);' });
    if (wind) patchMaterial(material, 'no-ink', { uniforms: { gfxPlant: PLANT_ALPHA }, fragmentHead: 'uniform float gfxPlant;', final: 'gl_FragColor.a = gfxPlant;' });
    if (wind) addWind(material, { height: tall, amount: tall * 0.35, ...wind });
    if (push)
      patchMaterial(material, 'push', {
        uniforms: { uPush: pushers, uTall: { value: tall } },
        vertexHead: 'uniform vec4 uPush[4]; uniform float uTall;',
        world: `
          float k = clamp(position.y / uTall, 0.0, 1.0);
          for (int i = 0; i < 4; i++) {
            vec3 d = gfxWorld.xyz - uPush[i].xyz; float r = length(d.xz) + 1e-3;
            float f = (1.0 - smoothstep(uPush[i].w * 0.35, uPush[i].w, r)) * step(abs(d.y), 2.0) * k;
            gfxWorld.xz += d.xz / r * f * uPush[i].w * 0.55; gfxWorld.y -= f * uTall * 0.45;
          }`,
      });
  }
  if (ground)
    patchMaterial(material, 'rooted', {
      uniforms: { uRoot: { value: new THREE.Vector3(tall, 1, 1.25) } },
      vertexHead: 'varying vec4 vRoot; uniform vec3 uRoot;',
      // instanceColor holds two colours: whole part = ground colour (square root, 10 bit), fraction = half the instance tint.
      world: `
        vRoot = vec4(0.0);
        #ifdef USE_INSTANCING_COLOR
          vec3 soil = floor(instanceColor) / 1023.0;
          float tip = clamp(position.y / uRoot.x, 0.0, 1.0);
          vRoot = vec4(soil * soil * mix(1.0, uRoot.z, tip), uRoot.y * (1.0 - tip * tip * 0.75));
          vColor.rgb = fract(instanceColor) * 2.0;
          #ifdef USE_COLOR
            vColor.rgb *= color.rgb;
          #endif
        #endif`,
      fragmentHead: 'varying vec4 vRoot;',
      color: 'diffuseColor.rgb = mix(diffuseColor.rgb, vRoot.rgb, vRoot.a);',
    });
  if (distance)
    patchMaterial(material, 'thin', {
      uniforms: { uReach: reach },
      vertexHead: 'uniform vec3 uReach;',
      world: `
        #ifdef USE_INSTANCING
          vec3 foot = (modelMatrix * instanceMatrix[3]).xyz;
          float far = smoothstep(uReach.x, uReach.y, distance(foot.xz, cameraPosition.xz));
          float keep = clamp((1.0 - far - float(gl_InstanceID) / uReach.z * 0.85) * 7.0, 0.0, 1.0);
          gfxWorld.xyz = mix(foot, gfxWorld.xyz, keep);
        #endif`,
    });

  const [minX, minZ, maxX, maxZ] = area;
  const columns = Math.max(1, Math.round((maxX - minX) / tile));
  const rows = Math.max(1, Math.round((maxZ - minZ) / tile));
  const random = seeded(seed);
  const item = { y: 0, scale: 1, yaw: 0, tilt: 0, color: new THREE.Color() };
  const soil = new THREE.Color();
  const pack = (under, tint) => Math.round(Math.sqrt(clamp(under, 0, 1)) * 1023) + clamp(tint / 2, 0, 0.998);
  const allMatrices = new Float32Array(count * 16);
  const allColors = new Float32Array(count * 3);
  const cellOf = new Uint32Array(count);
  const cells = Array.from({ length: columns * rows }, () => ({ total: 0, at: 0, mesh: null, box: new THREE.Box3(), largest: 0 }));
  let tinted = !!ground;
  let placed = 0;
  for (let i = 0; i < count; i++) {
    const x = mix(minX, maxX, random());
    const z = mix(minZ, maxZ, random());
    item.y = height(x, z);
    item.scale = pick(scale, random);
    item.yaw = random() * Math.PI * 2;
    item.tilt = random() * maxTilt;
    const tint = item.color.setRGB(1, 1, 1);
    if (place && place(x, z, random, item) === false) continue;
    Q1.setFromEuler(E1.set(Math.sin(item.yaw * 3) * item.tilt, item.yaw, Math.cos(item.yaw * 3) * item.tilt));
    M1.compose(V1.set(x, item.y, z), Q1, V2.setScalar(item.scale)).toArray(allMatrices, placed * 16);
    if (ground) {
      ground.colorAt(x, item.y, z, 1, soil);
      tint.setRGB(pack(soil.r, tint.r), pack(soil.g, tint.g), pack(soil.b, tint.b));
    } else if (tint.r !== 1 || tint.g !== 1 || tint.b !== 1) tinted = true;
    tint.toArray(allColors, placed * 3);
    const row = Math.min(rows - 1, (((z - minZ) / (maxZ - minZ)) * rows) | 0);
    const index = row * columns + Math.min(columns - 1, (((x - minX) / (maxX - minX)) * columns) | 0);
    const cell = cells[(cellOf[placed++] = index)];
    cell.total++;
    cell.box.expandByPoint(V1);
    cell.largest = Math.max(cell.largest, item.scale);
  }
  const group = new THREE.Group();
  group.name = 'scatter';
  const tiles = [];
  let fullest = 1;
  geometry.computeBoundingSphere();
  const size = geometry.boundingSphere.center.length() + geometry.boundingSphere.radius;
  for (const cell of cells) {
    if (!cell.total) continue;
    const mesh = (cell.mesh = new THREE.InstancedMesh(geometry, material, cell.total));
    if (tinted) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cell.total * 3), 3);
    mesh.boundingSphere = cell.box.getBoundingSphere(new THREE.Sphere());
    mesh.boundingSphere.radius += size * cell.largest;
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.userData.noMerge = true;
    mesh.userData.noBake = own && !!wind; // Grass must not count as solid ground for water.
    fullest = Math.max(fullest, cell.total);
    tiles.push({ mesh, total: cell.total, center: mesh.boundingSphere.center, radius: mesh.boundingSphere.radius });
    group.add(mesh);
  }
  for (let i = 0; i < placed; i++) {
    const cell = cells[cellOf[i]];
    const to = cell.at++;
    const matrices = cell.mesh.instanceMatrix.array;
    for (let k = 0; k < 16; k++) matrices[to * 16 + k] = allMatrices[i * 16 + k];
    if (!tinted) continue;
    const colors = cell.mesh.instanceColor.array;
    for (let k = 0; k < 3; k++) colors[to * 3 + k] = allColors[i * 3 + k];
  }
  reach.value.z = fullest;
  scene.add(group);
  let density = 1;
  let range = distance;
  function setRange(share) {
    range = distance * share;
    if (distance) reach.value.set(range * 0.45, range, fullest);
  }
  setRange(1);

  return {
    group,
    material,
    /** Instances that were placed. */
    count: placed,
    /** Call once per frame (or a few times per second) with the camera. Picks tiles and instance counts. */
    update(camera) {
      if (!distance && density === 1) return;
      const from = camera.position;
      for (let i = 0; i < tiles.length; i++) {
        const { mesh, total, center, radius } = tiles[i];
        const near = Math.max(0, Math.hypot(center.x - from.x, center.z - from.z) - radius);
        const share = distance ? (1 - smooth(range * 0.45, range, near)) / 0.85 : 1;
        const amount = Math.min(total, Math.ceil(fullest * Math.min(share, 1.2)), Math.ceil(total * density));
        mesh.visible = amount > 0 && (!distance || near < range);
        mesh.count = amount;
      }
    },
    /** Bend plants away from up to four points, needs `push: true`. Call it every frame with the same array. @param {THREE.Vector3[]} points @param {number} [radius] */
    pushers(points, radius = 0.9) {
      for (let i = 0; i < 4; i++) {
        const p = points[i];
        if (p) pushers.value[i].set(p.x, p.y, p.z, radius);
        else pushers.value[i].set(0, -1e4, 0, 1);
      }
    },
    quality(q) {
      density = q.scatter ?? 1;
      setRange(q.distance ?? 1);
      if (!distance) for (const { mesh, total } of tiles) mesh.count = Math.ceil(total * density);
    },
    dispose() {
      group.removeFromParent();
      for (const { mesh } of tiles) mesh.dispose();
      if (material !== options.material) material.dispose();
      geometry.dispose();
    },
  };
}

const MATERIAL_SKIP = /* @__PURE__ */ new Set(['uuid', 'name', 'version', 'userData', 'needsUpdate', 'color', 'vertexColors', 'onBeforeCompile', 'customProgramCacheKey', 'clone', '_listeners']);

const uniformText = (value) =>
  value === null || typeof value !== 'object' ? String(value) : value.isTexture ? value.uuid : value.isColor ? value.getHexString() : value.toArray ? value.toArray().join() : null;

/** Equal text means the materials draw the same. Patches made by patchMaterial are compared by value, unknown shader hooks by identity. */
function materialSignature(material, skipColor) {
  let out = material.type;
  if (Object.hasOwn(material, 'onBeforeCompile')) {
    const list = PATCHES.get(material);
    if (!list || list.foreign) return material.uuid;
    for (const { key, uniforms = {} } of list) {
      out += '|' + key;
      for (const name in uniforms) {
        const text = uniforms[name] === CLOCK || uniforms[name] === WIND ? name : uniformText(uniforms[name].value);
        if (text === null) return material.uuid;
        out += ',' + text;
      }
    }
  }
  if (!skipColor && material.color) out += material.color.getHexString();
  for (const key of Object.keys(material)) {
    if (MATERIAL_SKIP.has(key)) continue;
    const value = material[key];
    if (value === null || value === undefined || typeof value === 'function') continue;
    if (typeof value !== 'object') out += '|' + key + value;
    else if (value.isTexture) out += '|' + key + value.uuid;
    else if (value.isColor) out += '|' + key + value.getHexString();
    else if (value.toArray) out += '|' + key + value.toArray().join();
    else out += '|' + key + JSON.stringify(value);
  }
  return out;
}

/**
 * Bake a static scene into a few draw calls. Meshes that share a look are merged, plain colours are baked into vertex
 * colours so that differently coloured materials merge too. Skinned, instanced, morphing and flagged meshes stay as they are
 * (`mesh.userData.dynamic = true` or `noMerge`).
 *
 * @param {THREE.Object3D} root changed in place
 * @param {object} [options]
 * @param {number} [options.tile] split the result into squares of this many metres, so far parts can be culled. 0 merges all
 * @param {boolean} [options.colors] bake material colours, default true
 * @param {(mesh: THREE.Mesh) => boolean} [options.keep] return true to leave a mesh alone
 * @returns {{ group: THREE.Group, before: number, after: number, triangles: number }}
 */
export function mergeStatic(root, { tile = 0, colors = true, keep = null } = {}) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map();
  const sources = [];
  (function walk(node) {
    if (!node.visible || node.userData.dynamic || node.userData.noMerge) return;
    if (
      node.isMesh && !node.isSkinnedMesh && !node.isInstancedMesh && !node.isBatchedMesh && !node.morphTargetInfluences?.length &&
      node.geometry?.attributes.position && !keep?.(node)
    )
      sources.push(node);
    for (const child of node.children) walk(child);
  })(root);

  for (const mesh of sources) {
    const { geometry } = mesh;
    const matrix = new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld);
    const drawn = geometry.index ? geometry.index.count : geometry.attributes.position.count;
    const materials = [mesh.material].flat();
    const ranges = Array.isArray(mesh.material) && geometry.groups.length ? geometry.groups : [{ start: 0, count: drawn, materialIndex: 0 }];
    let square = '';
    if (tile) {
      geometry.boundingSphere ?? geometry.computeBoundingSphere();
      V1.copy(geometry.boundingSphere.center).applyMatrix4(matrix);
      square = Math.floor(V1.x / tile) + ',' + Math.floor(V1.z / tile);
    }
    for (const range of ranges) {
      const material = materials[range.materialIndex ?? 0];
      if (!material) continue;
      const foreign = Object.hasOwn(material, 'onBeforeCompile') && (!PATCHES.has(material) || PATCHES.get(material).foreign);
      const bake = colors && !!material.color && !foreign;
      const signature = [materialSignature(material, bake), material.vertexColors && !bake, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask, square].join('/');
      let bucket = buckets.get(signature);
      if (!bucket) buckets.set(signature, (bucket = { material, mesh, bake, parts: [], tints: new Set(), painted: false, uv: false, uv1: false, tangent: false }));
      const { attributes } = geometry;
      bucket.parts.push({ geometry, matrix, start: range.start, count: Math.min(range.count, drawn - range.start), tint: material.color });
      if (material.color) bucket.tints.add(material.color.getHexString());
      if (material.vertexColors && attributes.color) bucket.painted = true;
      if (attributes.uv && Object.values(material).some((value) => value?.isTexture)) bucket.uv = true;
      if (attributes.uv1 && (material.aoMap || material.lightMap)) bucket.uv1 = true;
      if (attributes.tangent && material.normalMap) bucket.tangent = true;
    }
  }

  const group = new THREE.Group();
  group.name = 'merged';
  let triangles = 0;
  const normalMatrix = new THREE.Matrix3();
  for (const bucket of buckets.values()) {
    const { parts, material } = bucket;
    const paint = bucket.painted || (bucket.bake && bucket.tints.size > 1);
    let vertices = 0;
    let indices = 0;
    for (const part of parts) {
      // Copy only the vertices this range uses.
      const { index, attributes } = part.geometry;
      const slots = new Int32Array(attributes.position.count).fill(-1);
      const order = [];
      for (let i = part.start; i < part.start + part.count; i++) {
        const v = index ? index.getX(i) : i;
        if (slots[v] < 0) {
          slots[v] = order.length;
          order.push(v);
        }
      }
      part.slots = slots;
      part.order = order;
      vertices += order.length;
      indices += part.count;
    }
    const position = new Float32Array(vertices * 3);
    const normal = new Float32Array(vertices * 3);
    const tint = paint ? new Float32Array(vertices * 3) : null;
    const uv = bucket.uv ? new Float32Array(vertices * 2) : null;
    const uv1 = bucket.uv1 ? new Float32Array(vertices * 2) : null;
    const tangent = bucket.tangent ? new Float32Array(vertices * 4) : null;
    const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    let v = 0;
    let n = 0;
    for (const { geometry, matrix, start, count, slots, order, tint: base } of parts) {
      const { attributes } = geometry;
      if (!attributes.normal) geometry.computeVertexNormals();
      normalMatrix.getNormalMatrix(matrix);
      for (let i = 0; i < order.length; i++) {
        const from = order[i];
        const to = v + i;
        V1.fromBufferAttribute(attributes.position, from).applyMatrix4(matrix).toArray(position, to * 3);
        V1.fromBufferAttribute(attributes.normal, from).applyMatrix3(normalMatrix).normalize().toArray(normal, to * 3);
        if (tint) {
          const own = material.vertexColors && attributes.color;
          C1.setRGB(own ? attributes.color.getX(from) : 1, own ? attributes.color.getY(from) : 1, own ? attributes.color.getZ(from) : 1);
          if (bucket.bake) C1.multiply(base);
          C1.toArray(tint, to * 3);
        }
        if (uv && attributes.uv) {
          uv[to * 2] = attributes.uv.getX(from);
          uv[to * 2 + 1] = attributes.uv.getY(from);
        }
        if (uv1 && attributes.uv1) {
          uv1[to * 2] = attributes.uv1.getX(from);
          uv1[to * 2 + 1] = attributes.uv1.getY(from);
        }
        if (tangent && attributes.tangent) {
          V1.fromBufferAttribute(attributes.tangent, from).transformDirection(matrix).toArray(tangent, to * 4);
          tangent[to * 4 + 3] = attributes.tangent.getW(from);
        }
      }
      const mirrored = matrix.determinant() < 0;
      const source = geometry.index;
      for (let i = 0; i < count; i += 3)
        for (let c = 0; c < 3; c++) {
          const at = start + i + (mirrored ? 2 - c : c);
          index[n++] = v + slots[source ? source.getX(at) : at];
        }
      v += order.length;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    if (tint) geometry.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    if (uv) geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (uv1) geometry.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
    if (tangent) geometry.setAttribute('tangent', new THREE.BufferAttribute(tangent, 4));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.computeBoundingSphere();
    let look = material;
    if (paint && bucket.bake) {
      look = material.clone();
      look.vertexColors = true;
      look.color.set(0xffffff);
    }
    const mesh = new THREE.Mesh(geometry, look);
    mesh.castShadow = bucket.mesh.castShadow;
    mesh.receiveShadow = bucket.mesh.receiveShadow;
    mesh.renderOrder = bucket.mesh.renderOrder;
    mesh.layers.mask = bucket.mesh.layers.mask;
    mesh.matrixAutoUpdate = false;
    mesh.name = 'merged ' + (material.name || material.type);
    triangles += indices / 3;
    group.add(mesh);
  }
  for (const mesh of sources) {
    // A mesh with children that were kept must stay in the tree as a plain node.
    if (mesh.children.length) {
      const node = new THREE.Object3D();
      node.name = mesh.name;
      node.position.copy(mesh.position);
      node.quaternion.copy(mesh.quaternion);
      node.scale.copy(mesh.scale);
      mesh.parent?.add(node);
      for (const child of [...mesh.children]) node.add(child);
    }
    mesh.removeFromParent();
  }
  root.add(group);
  group.updateMatrixWorld(true);
  return { group, before: sources.length, after: group.children.length, triangles };
}

/**
 * Soft dark spots under characters and props. One draw call for all of them. They ground objects even with shadow maps off.
 * @param {THREE.Object3D} scene
 * @param {{ max?: number, color?: THREE.ColorRepresentation, height?: (x: number, z: number) => number }} [options]
 *   height: ground height, default 0
 */
export function createBlobShadows(scene, { max = 64, color: tint = '#0b1020', height = null } = {}) {
  const geometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('aAlpha', alpha);
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uInk: { value: new THREE.Color(tint) } }]);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, uniforms, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float aAlpha; varying vec3 vSpot;
      void main(){
        vSpot = vec3(position.xz, aAlpha);
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; varying vec3 vSpot;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float k = 1.0 - smoothstep(0.1, 1.0, length(vSpot.xy));
        gl_FragColor = vec4(uInk, k * k * vSpot.z);
        #include <colorspace_fragment>
        #ifdef USE_FOG
          #ifdef FOG_EXP2
            gl_FragColor.a *= exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
          #else
            gl_FragColor.a *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
          #endif
        #endif
      }`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  mesh.count = 0;
  mesh.name = 'blob shadows';
  mesh.userData.noMerge = true;
  mesh.raycast = () => {};
  scene.add(mesh);
  const items = [];
  let boost = 1;
  return {
    mesh,
    /**
     * @param {THREE.Object3D|{ position: THREE.Vector3 }} target followed by reference
     * @param {{ radius?: number, opacity?: number, fade?: number }} [options] fade: metres above ground until the spot is gone
     * @returns {() => void} remove
     */
    add(target, { radius = 0.55, opacity = 0.42, fade = 5 } = {}) {
      const item = { target, radius, opacity, fade };
      items.push(item);
      return off(items, item);
    },
    /** Call once per frame. */
    update() {
      let n = 0;
      for (let i = 0; i < items.length && n < max; i++) {
        const { target, radius, opacity, fade } = items[i];
        if (target.visible === false) continue;
        if (target.matrixWorld && target.parent && !target.parent.isScene) V1.setFromMatrixPosition(target.matrixWorld);
        else V1.copy(target.position);
        const ground = height ? height(V1.x, V1.z) : 0;
        const up = Math.max(0, V1.y - ground);
        const k = 1 - clamp(up / fade, 0, 1);
        if (k <= 0.01) continue;
        const size = radius * (1 + up * 0.12);
        if (height) {
          V2.set(height(V1.x - 0.3, V1.z) - height(V1.x + 0.3, V1.z), 0.6, height(V1.x, V1.z - 0.3) - height(V1.x, V1.z + 0.3)).normalize();
          Q1.setFromUnitVectors(UP, V2);
        } else Q1.identity();
        M1.compose(V3.set(V1.x, ground + 0.025, V1.z), Q1, V4.set(size, 1, size));
        M1.toArray(mesh.instanceMatrix.array, n * 16);
        alpha.array[n] = Math.min(0.85, opacity * boost * k);
        n++;
      }
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
      alpha.needsUpdate = true;
    },
    quality(q) {
      boost = q.shadows === 0 ? 1.45 : 1;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}

// ================================================================ particles

const SPRITES = [
  'soft', 'dot', 'puff', 'streak', 'star', 'glint', 'ring', 'leaf', 'square', 'drop', 'heart', 'flame', 'burst', 'flake', 'shard', 'plus', 'coin', 'bubble', 'bolt', 'swirl',
];
const SHEET_UV = 'vec2 sheetUv(float i, vec2 q){ return (vec2(mod(i, 4.0), 4.0 - floor(i / 4.0)) + 0.5 + q * 0.97) * vec2(0.25, 0.2); }';
let sharedSheet = null;

/** The sprite texture of particles and weather, created on first use. */
function spriteSheet() {
  if (!sharedSheet) {
    sharedSheet = canvasTexture(drawSpriteSheet());
    sharedSheet.userData.shared = true;
  }
  return sharedSheet;
}

/** 4 x 5 sprite sheet, drawn once with canvas 2D. White shapes, the particles bring the colour. */
function drawSpriteSheet() {
  const cell = 128;
  const canvas = makeCanvas(cell * 4, cell * 5);
  if (!canvas) return null;
  const pen = canvas.getContext('2d');
  const radial = (x, y, r, stops) => {
    const fill = pen.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, alpha, shade = 255] of stops) fill.addColorStop(at, 'rgba(' + shade + ',' + shade + ',' + shade + ',' + alpha + ')');
    pen.fillStyle = fill;
    pen.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const spikes = (points, outer, inner, turn = -Math.PI / 2) => {
    pen.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = turn + (i * Math.PI) / points;
      const r = i % 2 ? inner : outer;
      pen.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    pen.closePath();
    pen.fill();
  };
  const random = seeded(9);
  const draw = {
    soft: () => radial(64, 64, 62, [[0, 1], [0.15, 0.86], [0.35, 0.5], [0.6, 0.18], [0.82, 0.04], [1, 0]]),
    dot: () => radial(64, 64, 58, [[0, 1], [0.86, 1], [1, 0]]),
    puff() {
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + random() * 0.4;
        const d = i ? 14 + random() * 13 : 0;
        const r = i ? 20 + random() * 13 : 36;
        radial(64 + Math.cos(a) * d, 64 + Math.sin(a) * d - 2, r, [[0, 0.85, 255], [0.6, 0.62, 246], [0.88, 0.2, 226], [1, 0, 215]]);
      }
    },
    streak() {
      const fill = pen.createLinearGradient(6, 0, 122, 0);
      fill.addColorStop(0, 'rgba(255,255,255,0)');
      fill.addColorStop(0.7, 'rgba(255,255,255,.85)');
      fill.addColorStop(1, 'rgba(255,255,255,1)');
      pen.fillStyle = fill;
      pen.beginPath();
      pen.moveTo(6, 64);
      pen.quadraticCurveTo(80, 44, 110, 44);
      pen.arc(104, 64, 20, -Math.PI / 2, Math.PI / 2);
      pen.quadraticCurveTo(80, 84, 6, 64);
      pen.fill();
    },
    star() {
      pen.lineJoin = 'round';
      pen.lineWidth = 12;
      pen.fillStyle = pen.strokeStyle = '#fff';
      spikes(5, 48, 23);
      pen.stroke();
    },
    glint() {
      radial(64, 64, 34, [[0, 0.95], [0.3, 0.35], [1, 0]]);
      pen.fillStyle = '#fff';
      pen.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const b = a + Math.PI / 4;
        pen.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60);
        pen.quadraticCurveTo(64 + Math.cos(b) * 7, 64 + Math.sin(b) * 7, 64 + Math.cos(a + Math.PI / 2) * 60, 64 + Math.sin(a + Math.PI / 2) * 60);
      }
      pen.fill();
    },
    ring: () => radial(64, 64, 62, [[0, 0], [0.62, 0.02], [0.8, 0.35], [0.9, 1], [0.95, 0.9], [1, 0]]),
    leaf() {
      pen.fillStyle = '#fff';
      pen.beginPath();
      pen.moveTo(10, 64);
      pen.quadraticCurveTo(46, 22, 116, 62);
      pen.quadraticCurveTo(50, 104, 10, 64);
      pen.fill();
      pen.strokeStyle = 'rgba(0,0,0,.22)';
      pen.lineWidth = 4;
      pen.beginPath();
      pen.moveTo(12, 64);
      pen.lineTo(108, 62);
      pen.stroke();
    },
    square() {
      pen.fillStyle = '#fff';
      pen.fillRect(22, 34, 84, 60);
    },
    drop() {
      radial(64, 64, 46, [[0, 0.75], [0.7, 0.8], [0.92, 1], [1, 0]]);
      radial(50, 48, 14, [[0, 1], [1, 0]]);
    },
    heart() {
      pen.fillStyle = '#fff';
      pen.beginPath();
      pen.moveTo(64, 108);
      pen.bezierCurveTo(-6, 58, 24, 8, 64, 40);
      pen.bezierCurveTo(104, 8, 134, 58, 64, 108);
      pen.fill();
    },
    flame() {
      // Nested tongues add up to a soft edge and a solid core. Canvas filters would be shorter, Safari ignores them.
      for (let i = 0; i < 16; i++) {
        const scale = 1 - i * 0.036;
        pen.save();
        pen.translate(64, 119);
        pen.scale(scale * (1 - i * 0.008), scale);
        pen.translate(-64, -119);
        pen.fillStyle = 'rgba(255,255,255,' + (0.07 + i * 0.012) + ')';
        pen.beginPath();
        pen.moveTo(66, 4);
        pen.bezierCurveTo(70, 40, 108, 58, 102, 92);
        pen.bezierCurveTo(98, 124, 30, 126, 25, 90);
        pen.bezierCurveTo(22, 70, 40, 64, 42, 44);
        pen.bezierCurveTo(54, 50, 58, 30, 66, 4);
        pen.fill();
        pen.restore();
      }
    },
    burst() {
      radial(64, 64, 60, [[0, 0.55], [1, 0]]);
      pen.fillStyle = '#fff';
      pen.beginPath();
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = i % 2 ? 26 : 44 + random() * 18;
        pen.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      pen.fill();
    },
    flake() {
      pen.strokeStyle = '#fff';
      pen.lineCap = 'round';
      pen.lineWidth = 7;
      pen.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const at = (r, b = a) => [64 + Math.cos(b) * r, 64 + Math.sin(b) * r];
        pen.moveTo(64, 64);
        pen.lineTo(...at(52));
        pen.moveTo(...at(30));
        pen.lineTo(...at(46, a + 0.36));
        pen.moveTo(...at(30));
        pen.lineTo(...at(46, a - 0.36));
      }
      pen.stroke();
    },
    shard() {
      pen.fillStyle = '#fff';
      pen.beginPath();
      pen.moveTo(24, 96);
      pen.lineTo(104, 78);
      pen.lineTo(56, 20);
      pen.fill();
    },
    plus() {
      pen.fillStyle = '#fff';
      pen.fillRect(50, 20, 28, 88);
      pen.fillRect(20, 50, 88, 28);
    },
    coin() {
      radial(64, 64, 56, [[0, 1, 236], [0.66, 1, 236], [0.7, 1, 178], [0.78, 1, 255], [0.95, 1, 226], [1, 0, 226]]);
      pen.fillStyle = 'rgb(255,255,255)';
      pen.save();
      pen.translate(64, 64);
      pen.scale(0.5, 0.5);
      pen.translate(-64, -64);
      spikes(5, 60, 28);
      pen.restore();
    },
    bubble() {
      radial(64, 64, 58, [[0, 0.06], [0.62, 0.1], [0.84, 0.32], [0.93, 0.95], [0.97, 0.7], [1, 0]]);
      radial(44, 42, 13, [[0, 1], [0.5, 0.75], [1, 0]]);
      radial(84, 86, 7, [[0, 0.7], [1, 0]]);
    },
    bolt() {
      pen.fillStyle = '#fff';
      pen.beginPath();
      for (const [x, y] of [[76, 8], [34, 70], [60, 72], [48, 120], [96, 52], [68, 52]]) pen.lineTo(x, y);
      pen.fill();
    },
    swirl() {
      pen.strokeStyle = '#fff';
      pen.lineCap = 'round';
      for (let i = 0; i < 40; i++) {
        const a = i * 0.29;
        const b = a + 0.32;
        pen.lineWidth = 4 + i * 0.22;
        pen.beginPath();
        pen.moveTo(64 + Math.cos(a) * (6 + i * 1.12), 64 + Math.sin(a) * (6 + i * 1.12));
        pen.lineTo(64 + Math.cos(b) * (7.1 + i * 1.12), 64 + Math.sin(b) * (7.1 + i * 1.12));
        pen.stroke();
      }
    },
  };
  SPRITES.forEach((name, i) => {
    pen.save();
    pen.beginPath();
    pen.rect((i % 4) * cell + 1, Math.floor(i / 4) * cell + 1, cell - 2, cell - 2);
    pen.clip();
    pen.translate((i % 4) * cell, Math.floor(i / 4) * cell);
    draw[name]();
    pen.restore();
  });
  return canvas;
}

/**
 * Particle recipes. A recipe is one layer or a list of layers. Pass your own with `particles.define(name, recipe)`.
 * Numbers in pairs are random ranges. speed m/s, life s, size m, gravity m/s2, cone degrees from `dir` (180 is a full ball),
 * grow: final size / first size, glow: brightness (above 1 blooms), additive: 0 paint .. 1 light,
 * stretch: length per speed, flat: lies on the ground, land: stops on the floor, upright: starts without random rotation.
 */
export const PARTICLES = {
  dust: { sprite: 'puff', count: 8, life: [0.45, 0.9], speed: [1, 2.4], cone: 80, gravity: -0.5, drag: 3.2, size: [0.28, 0.48], grow: 2.3, colors: ['#efe3c8', '#dccba9'], alpha: 0.62, spin: [-1, 1], radius: 0.18 },
  step: { sprite: 'puff', count: 2, life: [0.3, 0.5], speed: [0.3, 0.8], cone: 70, gravity: -0.4, drag: 3, size: [0.17, 0.27], grow: 2, colors: ['#efe3c8'], alpha: 0.5, spin: [-1, 1], radius: 0.06 },
  smoke: { sprite: 'puff', count: 8, life: [0.9, 1.7], speed: [0.5, 1.6], cone: 45, gravity: -1.1, drag: 1.4, size: [0.4, 0.65], grow: 3, colors: ['#6e6a72', '#8d8890'], end: '#b9b6bd', alpha: 0.5, spin: [-0.7, 0.7], radius: 0.2, fadeIn: 0.12 },
  steam: { sprite: 'puff', count: 6, life: [0.7, 1.2], speed: [0.8, 1.6], cone: 25, gravity: -1, drag: 1.6, size: [0.24, 0.38], grow: 3, colors: ['#ffffff'], alpha: 0.45, spin: [-0.7, 0.7], radius: 0.08, fadeIn: 0.15 },
  fire: { sprite: 'flame', count: 6, life: [0.35, 0.65], speed: [0.5, 1.4], cone: 14, gravity: -2.2, drag: 1, size: [0.45, 0.75], grow: 0.3, colors: ['#ffc54a', '#ff9a2e'], end: '#ff3a10', alpha: 0.9, additive: 0.65, glow: 1.9, spin: [-0.4, 0.4], upright: true, radius: 0.15, fadeIn: 0.15 },
  sparks: { sprite: 'streak', count: 16, life: [0.25, 0.6], speed: [4, 10], cone: 70, gravity: 13, drag: 1.2, size: [0.08, 0.15], grow: 0.4, colors: ['#fff0b0', '#ffc24a', '#ff9a3a'], end: '#ff5a1c', additive: 0.8, glow: 2.6, stretch: 0.13 },
  splash: [
    { sprite: 'drop', count: 18, life: [0.5, 0.9], speed: [3, 6], cone: 32, gravity: 12, drag: 0.4, size: [0.12, 0.23], grow: 0.6, colors: ['#eafcff', '#bfeefc'], alpha: 0.95, stretch: 0.05, radius: 0.22 },
    { sprite: 'puff', count: 5, life: [0.35, 0.6], speed: [0.8, 1.8], cone: 60, gravity: 1.5, drag: 2, size: [0.32, 0.5], grow: 2.2, colors: ['#ffffff'], alpha: 0.45, radius: 0.22 },
    { sprite: 'ring', count: 1, life: 0.85, speed: 0, size: 0.6, grow: 4.4, colors: ['#ffffff'], alpha: 0.7, flat: true },
  ],
  leaves: { sprite: 'leaf', count: 11, life: [2.2, 3.8], speed: [0.8, 2.6], cone: 80, gravity: 1.5, drag: 1.7, size: [0.2, 0.33], colors: ['#8fbf4a', '#c3cf52', '#e0a13c'], flutter: 1.4, spin: [-3, 3], radius: 0.5, land: true, fadeIn: 0.05 },
  petals: { sprite: 'leaf', count: 14, life: [2.4, 4], speed: [0.8, 2.4], cone: 80, gravity: 1.1, drag: 1.8, size: [0.16, 0.25], colors: ['#ffc2dc', '#ff9cc8', '#ffe3ef'], flutter: 1.8, spin: [-3, 3], radius: 0.4, land: true },
  confetti: { sprite: 'square', count: 60, life: [2.2, 4], speed: [5, 12], cone: 32, gravity: 7, drag: 1.9, size: [0.13, 0.22], colors: ['#ff4d6d', '#ffd23f', '#3bceac', '#4d8dff', '#b86bff', '#ff8c42'], flutter: 1.2, spin: [-9, 9], land: true, radius: 0.15 },
  magic: [
    { sprite: 'glint', count: 14, life: [0.6, 1.2], speed: [0.6, 2], cone: 180, gravity: -1.2, drag: 1.8, size: [0.18, 0.4], grow: 0.2, colors: ['#9ff0ff', '#c8a6ff', '#ffffff'], additive: 0.75, glow: 2.2, spin: [-2, 2], radius: 0.4, fadeIn: 0.15 },
    { sprite: 'soft', count: 6, life: [0.5, 0.9], speed: [0.2, 0.7], cone: 180, gravity: -0.6, size: [0.6, 1.1], grow: 1.6, colors: ['#8d7bff', '#5cc8ff'], alpha: 0.3, additive: 1, radius: 0.25, fadeIn: 0.2 },
  ],
  heal: { sprite: 'plus', count: 9, life: [0.7, 1.2], speed: [0.5, 1.3], cone: 30, gravity: -1, drag: 1, size: [0.22, 0.34], grow: 0.6, colors: ['#5dff8c', '#b8ffcb'], additive: 0.2, glow: 1.3, radius: 0.5, fadeIn: 0.1 },
  hearts: { sprite: 'heart', count: 7, life: [0.9, 1.5], speed: [0.7, 1.6], cone: 35, gravity: -0.8, drag: 1, size: [0.27, 0.44], grow: 0.85, colors: ['#ff4f86', '#ff8fb3'], upright: true, radius: 0.4, fadeIn: 0.08 },
  coins: [
    { sprite: 'coin', count: 8, life: [0.6, 0.95], speed: [3.4, 5.4], cone: 30, gravity: 12, drag: 0.5, size: [0.3, 0.38], colors: ['#ffd23c', '#ffdf6e'], glow: 1.1, flutter: 0.15, upright: true, radius: 0.15 },
    { sprite: 'glint', count: 6, life: [0.3, 0.7], speed: [1.5, 3.5], cone: 80, gravity: 3, drag: 1, size: [0.2, 0.38], grow: 0.2, colors: ['#fff3c0'], additive: 0.7, glow: 2, spin: [-3, 3], radius: 0.3 },
  ],
  hit: [
    { sprite: 'burst', count: 1, life: 0.17, speed: 0, size: 1.05, grow: 1.65, colors: ['#fff9e6'], additive: 0.15, glow: 1.7 },
    { sprite: 'streak', count: 10, life: [0.18, 0.34], speed: [6, 12], cone: 180, drag: 5, gravity: 0, size: [0.12, 0.2], grow: 0.4, colors: ['#ffffff', '#ffe08a'], additive: 0.4, glow: 2, stretch: 0.1 },
    { sprite: 'star', count: 5, life: [0.4, 0.65], speed: [3, 5.5], cone: 95, gravity: 9, drag: 1.5, size: [0.25, 0.38], grow: 0.5, colors: ['#ffd84a', '#ffb52e'], glow: 1.2, spin: [-9, 9] },
  ],
  stars: { sprite: 'star', count: 7, life: [0.55, 0.95], speed: [2, 4], cone: 90, gravity: 6, drag: 1.5, size: [0.28, 0.44], grow: 0.6, colors: ['#ffd84a', '#fff0a0'], glow: 1.2, spin: [-7, 7] },
  stun: { sprite: 'swirl', count: 4, life: [0.7, 1.1], speed: [0.2, 0.6], cone: 60, gravity: -0.4, drag: 1, size: [0.3, 0.45], grow: 0.8, colors: ['#fff0a0', '#ffd84a'], spin: [5, 8], radius: 0.4, fadeIn: 0.1 },
  zap: { sprite: 'bolt', count: 6, life: [0.18, 0.4], speed: [2, 5], cone: 180, drag: 5, size: [0.35, 0.6], grow: 0.6, colors: ['#bff4ff', '#fff6a8'], additive: 0.4, glow: 2.2, spin: [-3, 3], radius: 0.3 },
  shockwave: [
    { sprite: 'ring', count: 1, life: 0.5, speed: 0, size: 0.8, grow: 9, colors: ['#ffffff'], alpha: 0.95, additive: 0.25, glow: 1.3, flat: true },
    { sprite: 'puff', count: 14, life: [0.35, 0.65], speed: [5, 8], cone: 88, gravity: -0.3, drag: 5, size: [0.28, 0.45], grow: 2.2, colors: ['#efe3cc'], alpha: 0.5, radius: 0.3 },
  ],
  explosion: [
    { sprite: 'soft', count: 1, life: 0.22, speed: 0, size: 3.4, grow: 1.5, colors: ['#ffe2a0'], additive: 1, glow: 1.7 },
    { sprite: 'puff', count: 12, life: [0.8, 1.6], speed: [1.5, 3.8], cone: 110, gravity: -0.9, drag: 2.6, size: [0.6, 1], grow: 2.4, colors: ['#5b5560', '#7c7480'], alpha: 0.6, spin: [-0.8, 0.8], radius: 0.35, fadeIn: 0.2 },
    { sprite: 'puff', count: 14, life: [0.3, 0.7], speed: [2.5, 6.5], cone: 120, gravity: -1, drag: 4, size: [0.6, 1.1], grow: 1.2, colors: ['#ffe08a', '#ffab3d'], end: '#e0401a', additive: 0.3, glow: 1.9, spin: [-3, 3], radius: 0.25 },
    { sprite: 'streak', count: 18, life: [0.4, 0.9], speed: [7, 15], cone: 95, gravity: 14, drag: 0.9, size: [0.1, 0.18], grow: 0.4, colors: ['#ffe9a8', '#ffb74a'], end: '#ff5a1c', additive: 0.8, glow: 2.6, stretch: 0.1 },
    { sprite: 'ring', count: 1, life: 0.42, speed: 0, size: 1, grow: 8, colors: ['#ffe9c4'], alpha: 0.8, additive: 0.5, flat: true },
  ],
  bubbles: { sprite: 'bubble', count: 9, life: [0.9, 1.8], speed: [0.3, 0.9], cone: 40, gravity: -1.4, drag: 1, size: [0.14, 0.34], colors: ['#e4fbff'], alpha: 0.9, upright: true, radius: 0.35, fadeIn: 0.1 },
  snow: { sprite: 'puff', count: 9, life: [0.5, 0.9], speed: [1, 2.8], cone: 60, gravity: 5, drag: 1.4, size: [0.16, 0.3], grow: 1.4, colors: ['#ffffff', '#e4efff'], alpha: 0.9, radius: 0.15 },
  debris: { sprite: 'shard', count: 12, life: [0.6, 1.1], speed: [3, 7], cone: 65, gravity: 15, drag: 0.4, size: [0.15, 0.32], colors: ['#8c8072', '#b0a28e', '#6d6358'], spin: [-10, 10], land: true },
  goo: { sprite: 'dot', count: 14, life: [0.4, 0.8], speed: [2.5, 6], cone: 70, gravity: 13, drag: 0.6, size: [0.13, 0.3], grow: 0.3, colors: ['#8ee04a', '#5fb82c'], stretch: 0.04 },
};

/**
 * All particle effects of a game in one draw call. Motion runs on the GPU: the CPU only writes a particle when it is born.
 *
 * @example
 * const particles = createParticles(scene);
 * particles.emit('sparks', hitPoint, { dir: normal });
 * const smoke = particles.stream('smoke', { at: chimney, rate: 6 });  smoke.stop();
 * particles.update(dt); // every frame
 *
 * @param {THREE.Object3D} scene
 * @param {{ max?: number }} [options] most particles alive at once, default 1400. The oldest are replaced
 */
export function createParticles(scene, { max = 1400 } = {}) {
  const STRIDE = 28;
  const data = new Float32Array(max * STRIDE);
  const buffer = new THREE.InstancedInterleavedBuffer(data, STRIDE, 1);
  buffer.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  ['aPos', 'aVel', 'aSize', 'aPhys', 'aFx', 'aFrom', 'aTo'].forEach((name, i) => geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  geometry.instanceCount = 0;
  const sheet = spriteSheet();
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uNow: { value: 0 }, uSheet: { value: null } }]);
  uniforms.uSheet.value = sheet;
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, uniforms, toneMapped: false,
    side: THREE.DoubleSide, // Rings on the ground and tumbling leaves show their other side.
    // Premultiplied blending: paint-like and light-like particles share the same draw call.
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
    vertexShader: /* glsl */ `
      attribute vec4 aPos, aVel, aSize, aPhys, aFx, aFrom, aTo;
      uniform float uNow; varying vec4 vColor; varying vec3 vUvAdd;
      ${SHEET_UV}
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        float age = uNow - aPos.w, u = age / aVel.w;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float k = max(aPhys.y, 0.001), e = exp(-k * age), run = (1.0 - e) / k;
        vec3 p = aPos.xyz + aVel.xyz * run;
        p.y -= aPhys.x * (age - run) / k;
        vec3 v = aVel.xyz * e; v.y -= aPhys.x * run;
        p.xz += aFx.z * vec2(sin(age * 3.1 + aSize.z * 7.0), cos(age * 2.3 + aSize.z * 5.0)) * 0.28 * min(age, 1.0);
        bool landed = p.y <= aFx.w; p.y = max(p.y, aFx.w);
        float size = mix(aSize.x, aSize.y, 1.0 - (1.0 - u) * (1.0 - u));
        float turn = aSize.z + (landed ? 0.0 : aSize.w * age);
        vec2 q = position.xy;
        float c = cos(turn), s = sin(turn);
        vec2 r = vec2(q.x * c - q.y * s, q.x * s + q.y * c) * size;
        vec4 mvPosition;
        if (aPhys.w < -0.5 || landed) {
          mvPosition = viewMatrix * vec4(p + vec3(r.x, 0.03, r.y), 1.0);
        } else {
          mvPosition = viewMatrix * vec4(p, 1.0);
          if (aPhys.w > 0.0) {
            vec2 d = (viewMatrix * vec4(v, 0.0)).xy; float speed = length(d); d = speed > 1e-3 ? d / speed : vec2(0.0, 1.0);
            mvPosition.xy += d * q.x * (size + speed * aPhys.w) + vec2(-d.y, d.x) * q.y * size;
          } else {
            if (aFx.z > 0.0) r = vec2(q.x * c * cos(age * 6.0 + turn) - q.y * s, q.x * s * cos(age * 6.0 + turn) + q.y * c) * size;
            mvPosition.xy += r;
          }
        }
        gl_Position = projectionMatrix * mvPosition;
        // Pull sprites towards the camera, in depth only, so the ground does not cut them off in a straight line.
        float pull = aPhys.w < -0.5 || landed ? 0.02 : min(size * 0.75, 2.5);
        vec4 nearer = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + pull, 1.0);
        if (nearer.w > 0.0) gl_Position.z = max(nearer.z / nearer.w, -0.999) * gl_Position.w;
        float fade = smoothstep(0.0, max(aTo.w, 0.001), u) * (1.0 - smoothstep(0.55, 1.0, u)) * smoothstep(0.25, 1.1, -mvPosition.z);
        vColor = vec4(mix(aFrom.rgb, aTo.rgb, u) * aFx.y, aFrom.a * fade);
        vUvAdd = vec3(sheetUv(aPhys.z, q), aFx.x);
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet; varying vec4 vColor; varying vec3 vUvAdd;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        vec4 t = texture2D(uSheet, vUvAdd.xy);
        float a = t.a * vColor.a;
        if (a < 0.004) discard;
        gl_FragColor = vec4(t.rgb * vColor.rgb, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
        #ifdef USE_FOG
          a *= 1.0 - fogFactor * vUvAdd.z;
        #endif
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - vUvAdd.z));
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  mesh.visible = false;
  mesh.name = 'particles';
  mesh.userData.noMerge = true;
  mesh.raycast = () => {};
  scene.add(mesh);

  const recipes = new Map();
  const streams = [];
  const side = new THREE.Vector3();
  const over = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const point = new THREE.Vector3();
  let now = 0;
  let head = 0;
  let used = 0;
  let lastDeath = 0;
  let density = 1;
  let wrote = 0;
  let wroteFrom = 0;

  const linear = (value) => {
    const c = color(value);
    return [c.r, c.g, c.b];
  };
  function compile(recipe) {
    const layers = [recipe].flat().map((r) => ({
      sprite: Math.max(0, SPRITES.indexOf(r.sprite ?? 'soft')),
      count: r.count ?? 8, life: r.life ?? 0.6, speed: r.speed ?? 1, cone: ((r.cone ?? 180) * Math.PI) / 180, gravity: r.gravity ?? 0,
      drag: r.drag ?? 0, size: r.size ?? 0.2, grow: r.grow ?? 1, colors: (r.colors ?? ['#ffffff']).map(linear), end: r.end ? linear(r.end) : null,
      alpha: r.alpha ?? 1, fadeIn: r.fadeIn ?? 0, additive: r.additive ?? 0, glow: r.glow ?? 1, spin: r.spin ?? 0, stretch: r.stretch ?? 0,
      flutter: r.flutter ?? 0, flat: !!r.flat, land: !!r.land, radius: r.radius ?? 0, upright: !!r.upright,
    }));
    // Layers with a single particle (rings, flashes) always stay single.
    layers.many = layers.reduce((sum, layer) => sum + (layer.count > 1 ? layer.count : 0), 0) || 1;
    return layers;
  }
  function recipeOf(name) {
    let found = recipes.get(name);
    if (!found) {
      if (!PARTICLES[name]) throw Error('Unknown particle effect "' + name + '". Known: ' + [...new Set([...Object.keys(PARTICLES), ...recipes.keys()])].join(', '));
      recipes.set(name, (found = compile(PARTICLES[name])));
    }
    return found;
  }

  const NONE = {};
  function spawn(layer, x, y, z, options) {
    const { scale = 1, power = 1, dir = UP, tint = null, floor = -1e5 } = options;
    // Random direction inside a cone around `dir`, uniform over the cap.
    axis.copy(dir).normalize();
    if (Math.abs(axis.y) < 0.99) side.set(axis.z, 0, -axis.x).normalize();
    else side.set(1, 0, 0);
    over.crossVectors(axis, side);
    const cosine = 1 - Math.random() * (1 - Math.cos(layer.cone));
    const sine = Math.sqrt(Math.max(0, 1 - cosine * cosine));
    const angle = Math.random() * 6.2832;
    const speed = pick(layer.speed, Math.random) * power;
    axis.multiplyScalar(cosine).addScaledVector(side, Math.cos(angle) * sine).addScaledVector(over, Math.sin(angle) * sine);
    const life = pick(layer.life, Math.random);
    const size = pick(layer.size, Math.random) * scale;
    const from = tint ?? layer.colors[(Math.random() * layer.colors.length) | 0];
    const to = (tint ? null : layer.end) ?? from;
    const spreadAngle = Math.random() * 6.2832;
    const spread = Math.sqrt(Math.random()) * layer.radius * scale;
    const o = head * STRIDE;
    data[o] = x + Math.cos(spreadAngle) * spread;
    data[o + 1] = y;
    data[o + 2] = z + Math.sin(spreadAngle) * spread;
    data[o + 3] = now;
    data[o + 4] = axis.x * speed;
    data[o + 5] = axis.y * speed;
    data[o + 6] = axis.z * speed;
    data[o + 7] = life;
    data[o + 8] = size;
    data[o + 9] = size * layer.grow;
    data[o + 10] = layer.stretch ? 0 : layer.upright ? (Math.random() - 0.5) * 0.5 : Math.random() * 6.2832;
    data[o + 11] = pick(layer.spin, Math.random);
    data[o + 12] = layer.gravity;
    data[o + 13] = layer.drag;
    data[o + 14] = layer.sprite;
    data[o + 15] = layer.flat ? -1 : layer.stretch;
    data[o + 16] = layer.additive;
    data[o + 17] = layer.glow;
    data[o + 18] = layer.flutter;
    data[o + 19] = layer.land ? floor : -1e5;
    data[o + 20] = from[0];
    data[o + 21] = from[1];
    data[o + 22] = from[2];
    data[o + 23] = layer.alpha;
    data[o + 24] = to[0];
    data[o + 25] = to[1];
    data[o + 26] = to[2];
    data[o + 27] = layer.fadeIn;
    if (!wrote) wroteFrom = head;
    wrote++;
    head = (head + 1) % max;
    used = Math.min(max, Math.max(used, head || max));
    lastDeath = Math.max(lastDeath, now + life);
  }

  const tints = new Map();
  function prepare(options) {
    // Colour strings are converted once and remembered.
    if (options.color === undefined) options.tint = null;
    else {
      const key = options.color?.isColor ? options.color.getHex() : options.color;
      let tint = tints.get(key);
      if (!tint) {
        if (tints.size > 200) tints.clear();
        tints.set(key, (tint = linear(options.color)));
      }
      options.tint = tint;
    }
    return options;
  }

  const particles = {
    mesh,
    /**
     * Fire an effect once.
     * @param {string} name see PARTICLES
     * @param {THREE.Vector3} at world position
     * @param {object} [options]
     * @param {number} [options.count] about how many particles, default is the recipe's number. Lower quality levels use fewer
     * @param {number} [options.amount] multiplies the recipe's number instead, e.g. 0.5 for a small hit, 2 for a big one
     * @param {THREE.ColorRepresentation} [options.color] replaces the recipe's colours
     * @param {THREE.Vector3} [options.dir] main direction, default up
     * @param {number} [options.scale] particle size, default 1
     * @param {number} [options.power] speed, default 1
     * @param {number} [options.floor] world y where leaves, confetti and debris come to rest
     */
    emit(name, at, options = NONE) {
      const layers = recipeOf(name);
      const o = options === NONE ? options : prepare(options);
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const share = o.count === undefined ? 1 : layers.length === 1 ? o.count / layer.count : o.count / layers.many;
        const total = layer.count === 1 && layers.length > 1 ? 1 : Math.max(1, Math.round(layer.count * share * (o.amount ?? 1) * (layer.count > 1 ? density : 1)));
        for (let i = 0; i < total; i++) spawn(layer, at.x, at.y, at.z, o);
      }
      mesh.visible = true;
    },
    /**
     * Keep emitting until stopped.
     * @param {string} name
     * @param {{ at: THREE.Vector3|THREE.Object3D, rate?: number, offset?: THREE.Vector3, [option: string]: any }} options
     *   at is followed by reference. rate: particles per second, default 10. Other options as in emit()
     * @returns {{ rate: number, active: boolean, stop(): void }}
     */
    stream(name, options) {
      const stream = { layers: recipeOf(name), options: prepare({ ...options }), rate: options.rate ?? 10, active: true, debt: 0, stop: null };
      stream.stop = off(streams, stream);
      streams.push(stream);
      return stream;
    },
    /** Register or replace an effect. @param {string} name @param {object|object[]} recipe same shape as PARTICLES */
    define(name, recipe) {
      recipes.set(name, compile(recipe));
    },
    /** Call once per frame with scaled time, so hit-stop freezes the sparks too. */
    update(dt) {
      now += dt;
      for (let i = 0; i < streams.length; i++) {
        const stream = streams[i];
        if (!stream.active) continue;
        stream.debt = Math.min(20, stream.debt + stream.rate * dt * density);
        if (stream.debt < 1) continue;
        const { at, offset } = stream.options;
        if (at.isObject3D) at.getWorldPosition(point);
        else point.copy(at);
        if (offset) point.add(offset);
        for (; stream.debt >= 1; stream.debt--) spawn(stream.layers[(Math.random() * stream.layers.length) | 0], point.x, point.y, point.z, stream.options);
        mesh.visible = true;
      }
      if (now > lastDeath && !wrote) {
        // Nothing alive: start again at the front so the next burst touches few instances.
        head = used = 0;
        mesh.visible = false;
        if (now > 600) now = lastDeath = 0; // keep float precision in long sessions
        geometry.instanceCount = 0;
      } else geometry.instanceCount = used;
      uniforms.uNow.value = now;
      if (wrote) {
        if (wrote >= max || wroteFrom + wrote > max) buffer.addUpdateRange(0, max * STRIDE);
        else buffer.addUpdateRange(wroteFrom * STRIDE, wrote * STRIDE);
        buffer.needsUpdate = true;
        wrote = 0;
      }
    },
    /** Remove everything that is alive. */
    clear() {
      for (let i = 0; i < max; i++) data[i * STRIDE + 7] = 0.0001;
      buffer.needsUpdate = true;
      wrote = max; // The next update() uploads all of them, also when something new is emitted in the same frame.
      lastDeath = now;
      mesh.visible = false;
    },
    quality(q) {
      density = q.particles ?? 1;
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
      streams.length = 0;
    },
  };
  return particles;
}

const WEATHER = {
  rain: { sprite: 'streak', count: 1300, size: 0.038, fall: 16, drift: 2.2, stretch: 0.95, colors: ['#e2eefb'], alpha: 0.6 },
  snow: { sprite: 'soft', count: 900, size: 0.13, fall: 1.5, drift: 0.9, wobble: 0.8, colors: ['#ffffff'], alpha: 1 },
  leaves: { sprite: 'leaf', count: 130, size: 0.26, fall: 0.9, drift: 1.6, wobble: 1.4, spin: 2, colors: ['#e0a13c', '#c65f2e', '#c3cf52'], alpha: 1 },
  petals: { sprite: 'leaf', count: 200, size: 0.17, fall: 0.7, drift: 1.4, wobble: 1.5, spin: 2, colors: ['#ffc2dc', '#ffe3ef'], alpha: 1 },
  motes: { sprite: 'soft', count: 170, size: 0.075, fall: -0.05, drift: 0.25, wobble: 0.7, colors: ['#fff3cf'], alpha: 0.75, glow: 1.6, blink: 1, tall: 10 },
  fireflies: { sprite: 'soft', count: 90, size: 0.2, fall: 0, drift: 0.15, wobble: 1.6, colors: ['#e2ff7a', '#ffe27a'], alpha: 1, glow: 2.6, blink: 2.2, tall: 7 },
  embers: { sprite: 'soft', count: 220, size: 0.09, fall: -1.3, drift: 0.6, wobble: 0.9, colors: ['#ffb14a', '#ff6a2a'], alpha: 1, glow: 3, blink: 3, tall: 11 },
  bubbles: { sprite: 'bubble', count: 130, size: 0.18, fall: -0.8, drift: 0.1, wobble: 0.5, colors: ['#d8f7ff'], alpha: 0.65, tall: 12 },
  ash: { sprite: 'shard', count: 260, size: 0.07, fall: 0.5, drift: 0.8, wobble: 1, spin: 2, colors: ['#8e8890', '#5e5862'], alpha: 0.9 },
};

/**
 * Air that is alive: rain, snow, leaves, petals, motes, fireflies, embers, bubbles, ash. One draw call, no CPU work,
 * a box of particles that travels with the camera.
 * @param {THREE.Object3D} scene
 * @param {object} [options]
 * @param {keyof typeof WEATHER} [options.type] default 'motes'
 * @param {number} [options.count] default depends on the type
 * @param {[number, number, number]} [options.box] metres. Default 24 wide and deep, height by type, placed in front of the camera
 * @param {number} [options.ahead] 0 puts the camera in the middle of the box, 0.5 on its edge. Default 0.34, or 0 with your own box
 * @param {number} [options.y] keep the middle of the box at this height, for fireflies near the ground seen from high above
 * @param {THREE.ColorRepresentation} [options.color]
 * @param {number} [options.size] multiplies the particle size
 * @param {number} [options.opacity] multiplies the opacity
 */
export function createWeather(scene, options = {}) {
  const { type = 'motes', ahead = options.box ? 0 : 0.34, y = null } = options;
  const kind = WEATHER[type];
  if (!kind) throw Error('Unknown weather "' + type + '". Known: ' + Object.keys(WEATHER).join(', '));
  const box = options.box ?? [24, kind.tall ?? 14, 24];
  const count = options.count ?? kind.count;
  const seeds = new Float32Array(count * 4);
  const tints = new Float32Array(count * 3);
  const palette = (options.color ? [options.color] : kind.colors).map(color);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = Math.random();
    palette[i % palette.length].toArray(tints, i * 3);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 3));
  geometry.instanceCount = count;
  const sheet = spriteSheet();
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]);
  Object.assign(uniforms, {
    uSheet: { value: sheet }, uTime: CLOCK, uWind: WIND, uBox: { value: new THREE.Vector3(...box) },
    uMove: { value: new THREE.Vector4(kind.fall, kind.drift, kind.wobble ?? 0, kind.spin ?? 0) },
    uLook: { value: new THREE.Vector4(kind.size * (options.size ?? 1), kind.stretch ?? 0, Math.min(1, kind.alpha * (options.opacity ?? 1)), kind.blink ?? 0) },
    uGlow: { value: kind.glow ?? 1 }, uSprite: { value: SPRITES.indexOf(kind.sprite) },
    uPlace: { value: new THREE.Vector3(ahead, y ?? 0, y === null ? 0 : 1) },
  });
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, uniforms, toneMapped: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; attribute vec3 aTint; uniform float uTime, uSprite, uGlow; uniform vec4 uWind, uMove, uLook; uniform vec3 uBox, uPlace;
      varying vec4 vColor; varying vec2 vUv;
      ${SHEET_UV}
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        float speed = 0.75 + aSeed.w * 0.5;
        vec3 v = vec3(uWind.x * uMove.y * uWind.z, -uMove.x, uWind.y * uMove.y * uWind.z) * speed;
        vec3 p = aSeed.xyz * uBox + v * uTime;
        float a = uTime * (0.6 + aSeed.w) + aSeed.x * 40.0;
        p += uMove.z * vec3(sin(a), sin(a * 0.7 + 2.0) * 0.6, cos(a * 0.9));
        // The box repeats in all directions, so moving its middle in front of the camera shows more without moving a particle.
        vec3 middle = cameraPosition - vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * uBox * uPlace.x;
        middle.y = mix(middle.y, uPlace.y, uPlace.z);
        p = mod(p - middle + uBox * 0.5, uBox) - uBox * 0.5 + middle;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        float turn = aSeed.y * 6.28 + a * uMove.w;
        vec2 q = position.xy;
        if (uLook.y > 0.0) {
          vec2 d = normalize((viewMatrix * vec4(v, 0.0)).xy + vec2(0.0, -1e-4));
          mvPosition.xy += d * q.x * uLook.y + vec2(-d.y, d.x) * q.y * uLook.x;
        } else {
          float c = cos(turn), s = sin(turn);
          q.x *= uMove.w > 0.0 ? cos(a * 2.0) : 1.0;
          mvPosition.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c) * uLook.x * speed;
        }
        gl_Position = projectionMatrix * mvPosition;
        // Fade at the faces of the box so nothing pops in.
        vec3 edge = 1.0 - smoothstep(uBox * 0.38, uBox * 0.5, abs(p - middle));
        float blink = uLook.w > 0.0 ? 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * uLook.w + aSeed.z * 60.0), 2.0) : 1.0;
        vColor = vec4(aTint * uGlow, uLook.z * edge.x * edge.y * edge.z * blink * smoothstep(0.4, 2.0, -mvPosition.z));
        vUv = sheetUv(uSprite, position.xy);
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet; varying vec4 vColor; varying vec2 vUv;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        vec4 t = texture2D(uSheet, vUv);
        gl_FragColor = vec4(t.rgb * vColor.rgb, t.a * vColor.a);
        if (gl_FragColor.a < 0.004) discard;
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 11;
  mesh.name = 'weather ' + type;
  mesh.userData.noMerge = true;
  mesh.raycast = () => {};
  scene.add(mesh);
  let wanted = true;
  let allowed = true;
  const refresh = () => (mesh.visible = wanted && allowed);
  return {
    mesh,
    get visible() {
      return wanted;
    },
    set visible(value) {
      wanted = value;
      refresh();
    },
    quality(q) {
      geometry.instanceCount = Math.max(1, Math.round(count * (q.particles ?? 1)));
      allowed = !(type === 'rain' && q.rain === false);
      refresh();
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * Ribbons behind fast things: swords, balls, wheels, dashes. All trails share one draw call.
 *
 * @example
 * const trails = createTrails(scene);
 * trails.add(ball, { color: '#ffb547', width: 0.3 });          // faces the camera
 * const swing = trails.add(hilt, { tip: bladeTip, life: 0.18 }); // spans the blade itself
 * swing.active = false;                                         // only while the sword moves
 * trails.update(dt, camera);
 *
 * @param {THREE.Object3D} scene
 * @param {{ max?: number, points?: number }} [options] trails at once (12) and points per trail (22)
 */
export function createTrails(scene, { max = 12, points = 22 } = {}) {
  const STEP = 7; // per point: position, life, tip
  const vertices = max * points * 2;
  const position = new THREE.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const tint = new THREE.BufferAttribute(new Float32Array(vertices * 4), 4).setUsage(THREE.DynamicDrawUsage);
  const index = [];
  for (let t = 0; t < max; t++)
    for (let i = 0; i < points - 1; i++) {
      const a = (t * points + i) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', tint);
  geometry.setIndex(index);
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  mesh.visible = false;
  mesh.name = 'trails';
  mesh.userData.noMerge = true;
  mesh.raycast = () => {};
  scene.add(mesh);
  const slots = Array.from({ length: max }, () => null);
  const side = new THREE.Vector3();
  const last = new THREE.Vector3();
  const place = (target, out) => (target.isObject3D ? target.getWorldPosition(out) : out.copy(target));
  let drawnBefore = false;

  /** Age the points and add one where the target is now. */
  function grow(trail, dt) {
    const { path } = trail;
    for (let i = 0; i < trail.length; i++) path[i * STEP + 3] -= dt / trail.life;
    while (trail.length && path[(trail.length - 1) * STEP + 3] <= 0) trail.length--;
    if (!trail.active) return;
    place(trail.target, V1);
    if (trail.tip) place(trail.tip, V2);
    // Point 0 rides on the target. A new point is left behind after enough distance.
    let moved = 1;
    if (trail.length > 1) {
      moved = Math.hypot(V1.x - path[STEP], V1.y - path[STEP + 1], V1.z - path[STEP + 2]);
      if (trail.tip) moved = Math.max(moved, Math.hypot(V2.x - path[STEP + 4], V2.y - path[STEP + 5], V2.z - path[STEP + 6]));
    }
    if (moved > (trail.tip ? 0.12 : trail.width * 0.45) || trail.length < 2) {
      path.copyWithin(STEP, 0, (points - 1) * STEP);
      trail.length = Math.min(points, trail.length + 1);
    }
    V1.toArray(path, 0);
    path[3] = 1;
    if (trail.tip) V2.toArray(path, 4);
  }

  /** Write the two edges of one trail. */
  function weave(trail, base, camera) {
    const { path, length, tip } = trail;
    const out = position.array;
    const paint = tint.array;
    const near = tip ? 0.12 : 1; // A swing glows at the edge of the blade and fades towards the hand.
    for (let i = 0; i < length; i++) {
      const at = i * STEP;
      const o = (base + i * 2) * 3;
      const c = (base + i * 2) * 4;
      const k = Math.max(0, path[at + 3]);
      V3.fromArray(path, at);
      if (tip) {
        V3.toArray(out, o);
        out[o + 3] = path[at + 4];
        out[o + 4] = path[at + 5];
        out[o + 5] = path[at + 6];
      } else {
        const a = Math.max(0, i - 1) * STEP;
        const b = Math.min(length - 1, i + 1) * STEP;
        V2.set(path[a] - path[b], path[a + 1] - path[b + 1], path[a + 2] - path[b + 2]);
        side.copy(camera.position).sub(V3).cross(V2).normalize();
        // Where the path turns through the view direction this side flips over. Keep it, or the ribbon twists.
        if (i && side.dot(last) < 0) side.negate();
        last.copy(side);
        side.multiplyScalar(trail.width * 0.5 * (0.25 + 0.75 * k));
        V4.copy(V3).add(side).toArray(out, o);
        V4.copy(V3).sub(side).toArray(out, o + 3);
      }
      paint[c] = paint[c + 4] = trail.color.r * trail.glow;
      paint[c + 1] = paint[c + 5] = trail.color.g * trail.glow;
      paint[c + 2] = paint[c + 6] = trail.color.b * trail.glow;
      paint[c + 7] = k * k * 0.85;
      paint[c + 3] = paint[c + 7] * near;
    }
  }

  return {
    mesh,
    /**
     * @param {THREE.Vector3|THREE.Object3D} target followed by reference
     * @param {object} [options]
     * @param {THREE.ColorRepresentation} [options.color] default white
     * @param {number} [options.width] metres, default 0.25. Not used with `tip`
     * @param {number} [options.life] seconds until a point fades, default 0.35
     * @param {number} [options.glow] brightness, default 1.4
     * @param {THREE.Vector3|THREE.Object3D} [options.tip] second point: the ribbon spans from target to tip, for blades
     * @returns {{ active: boolean, width: number, color: THREE.Color, clear(): void, remove(): void }|null}
     *   `active = false` stops adding points. null when all trails are taken
     */
    add(target, { color: value = '#ffffff', width = 0.25, life = 0.35, glow = 1.4, tip = null } = {}) {
      const slot = slots.indexOf(null);
      if (slot < 0) return null;
      const trail = {
        active: true, width, color: new THREE.Color(value), life, glow, target, tip,
        path: new Float32Array(points * STEP), length: 0,
        clear() {
          trail.length = 0;
        },
        remove() {
          if (slots[slot] === trail) slots[slot] = null;
        },
      };
      slots[slot] = trail;
      return trail;
    },
    /** Call once per frame. */
    update(dt, camera) {
      let any = false;
      const out = position.array;
      const paint = tint.array;
      for (let t = 0; t < max; t++) {
        const trail = slots[t];
        const base = t * points * 2;
        let used = 0;
        if (trail) {
          grow(trail, dt);
          weave(trail, base, camera);
          used = trail.length * 2;
          if (used > 2) any = true;
        }
        // Collapse unused points onto the last used one.
        for (let i = used; i < points * 2; i++) {
          const o = (base + i) * 3;
          if (used) out.copyWithin(o, (base + used - 1) * 3, (base + used) * 3);
          else out[o] = out[o + 1] = out[o + 2] = 0;
          paint[(base + i) * 4 + 3] = 0;
        }
      }
      mesh.visible = any;
      if (any || drawnBefore) position.needsUpdate = tint.needsUpdate = true;
      drawnBefore = any;
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}

// ================================================================ name tags and floating numbers

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const GLYPHS = '0123456789+-X.,!?%:/$ABCDEFGHIJKLMNOPQRSTUVWYZ\'&#()♥★';

/**
 * Name tags with optional health bars, and floating numbers or short words. Two draw calls in total, however many there are.
 * Text keeps a readable size on phones: it scales with distance but never below `minPixels`.
 *
 * @example
 * const labels = createLabels(scene);
 * const tag = labels.tag('Mia', { follow: hero, height: 2.2, color: '#ffd84a' });
 * tag.bar = 0.7;                       // health 0..1, null hides it
 * labels.float('+25', hitPoint, { color: '#ffe27a' });
 * labels.update(dt, camera);
 *
 * @param {THREE.Object3D} scene
 * @param {object} [options]
 * @param {number} [options.tags] most tags, up to 64, default 32
 * @param {number} [options.letters] most floating letters alive, default 256
 * @param {string} [options.font] CSS font family. Load custom fonts first, or call refresh() afterwards
 * @param {number} [options.minPixels] smallest letter height of tags in CSS pixels, default 12
 * @param {boolean} [options.occlude] hide tags behind walls, default false
 */
export function createLabels(scene, { tags: most = 32, letters = 256, font = FONT, minPixels = 12, occlude = false } = {}) {
  const max = Math.min(64, most);
  const rows = Math.ceil(max / 4);
  const page = makeCanvas(1024, rows * 64);
  const pen = page?.getContext('2d');
  const sheet = canvasTexture(page);
  const quad = () => {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    return geometry;
  };
  const dynamic = (size, count) => new THREE.InstancedBufferAttribute(new Float32Array(size * count), size).setUsage(THREE.DynamicDrawUsage);
  const tagGeometry = quad();
  const at = dynamic(4, max); // position, size
  const look = dynamic(4, max); // cell, bar (-1 none), opacity
  const paint = dynamic(3, max); // bar colour
  tagGeometry.setAttribute('aAt', at);
  tagGeometry.setAttribute('aLook', look);
  tagGeometry.setAttribute('aBar', paint);
  tagGeometry.instanceCount = 0;
  const scaleCode = /* glsl */ `
    // World height that covers at least uPixels CSS pixels.
    float gfxHeight(float size, float w, float pixels){ return max(size, pixels * 2.0 * w / (uView.y * projectionMatrix[1][1])); }`;
  const tagMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: occlude, toneMapped: false,
    uniforms: { uSheet: { value: sheet }, uView: VIEW, uPixels: { value: minPixels }, uRows: { value: rows } },
    vertexShader: /* glsl */ `
      attribute vec4 aAt, aLook; attribute vec3 aBar; uniform vec2 uView; uniform float uPixels, uRows;
      varying vec2 vUv, vSpot; varying vec3 vBar; varying vec2 vState;
      ${scaleCode}
      void main(){
        vec4 mvPosition = viewMatrix * vec4(aAt.xyz, 1.0);
        vec4 clip = projectionMatrix * mvPosition;
        float h = gfxHeight(aAt.w, clip.w, uPixels) * 1.55;
        mvPosition.xy += vec2(position.x * 4.0, position.y * 1.3 + 0.65) * h;
        gl_Position = projectionMatrix * mvPosition;
        vSpot = position.xy + 0.5;
        // The lower quarter holds the bar, the rest the text.
        float v = (vSpot.y * 1.3 - 0.3);
        vUv = vec2((mod(aLook.x, 4.0) + vSpot.x) / 4.0, 1.0 - (floor(aLook.x / 4.0) + 1.0 - v) / uRows);
        vBar = aBar; vState = aLook.yz;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet; varying vec2 vUv, vSpot; varying vec3 vBar; varying vec2 vState;
      void main(){
        float y = vSpot.y * 1.3 - 0.3;
        vec4 c = vec4(0.0);
        if (y > 0.01) c = texture2D(uSheet, vUv);
        else if (vState.x >= 0.0) {
          vec2 p = vec2((vSpot.x - 0.5) * 4.0, (y + 0.16) * 1.0);
          vec2 d = abs(p) - vec2(0.95, 0.03);
          float r = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
          float shell = 1.0 - smoothstep(0.085, 0.105, r), body = 1.0 - smoothstep(0.035, 0.055, r);
          float fill = step(p.x, mix(-1.0, 1.0, vState.x));
          c = vec4(mix(vec3(0.03, 0.04, 0.07), mix(vec3(0.16, 0.18, 0.24), vBar * (1.0 + 0.35 * smoothstep(0.0, 0.05, p.y)), fill), body), shell * 0.92);
        }
        c.a *= vState.y;
        if (c.a < 0.01) discard;
        gl_FragColor = c;
        #include <colorspace_fragment>
      }`,
  });
  const tagMesh = new THREE.Mesh(tagGeometry, tagMaterial);
  tagMesh.name = 'name tags';
  tagMesh.renderOrder = 20;

  // Floating text is built from single letters, so a hit never redraws or uploads a texture.
  const cell = 64;
  const letterPage = makeCanvas(cell * 8, cell * 8);
  const widths = new Float32Array(GLYPHS.length).fill(0.6);
  function drawLetters() {
    if (!letterPage) return;
    const ink = letterPage.getContext('2d');
    ink.clearRect(0, 0, cell * 8, cell * 8);
    ink.font = '900 46px ' + font;
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.lineJoin = 'round';
    for (let i = 0; i < GLYPHS.length; i++) {
      const x = (i % 8) * cell + cell / 2;
      const y = Math.floor(i / 8) * cell + cell / 2 + 2;
      ink.lineWidth = 10;
      ink.strokeStyle = '#10131c';
      ink.strokeText(GLYPHS[i], x, y);
      ink.fillStyle = '#ffffff';
      ink.fillText(GLYPHS[i], x, y);
      widths[i] = ink.measureText(GLYPHS[i]).width / cell;
    }
  }
  drawLetters();
  const letterSheet = canvasTexture(letterPage);
  const letterGeometry = quad();
  const born = dynamic(4, letters); // position, birth
  const info = dynamic(4, letters); // x offset, glyph, size, life
  const tint = dynamic(4, letters); // colour, rise
  letterGeometry.setAttribute('aBorn', born);
  letterGeometry.setAttribute('aInfo', info);
  letterGeometry.setAttribute('aTint', tint);
  letterGeometry.instanceCount = 0;
  const letterMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { uSheet: { value: letterSheet }, uView: VIEW, uNow: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aBorn, aInfo, aTint; uniform vec2 uView; uniform float uNow; varying vec2 vUv; varying vec4 vTint;
      ${scaleCode}
      void main(){
        float age = uNow - aBorn.w, u = age / aInfo.w;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec3 p = aBorn.xyz; p.y += aTint.w * (1.0 - exp(-3.2 * age)) * 0.9;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mvPosition;
        float h = gfxHeight(aInfo.z, clip.w, 17.0) * mix(0.3, 1.0, smoothstep(0.0, 0.08, age)) * (1.0 + 0.55 * exp(-11.0 * age)) * 1.35;
        mvPosition.xy += (position.xy + vec2(aInfo.x, 0.0)) * h;
        gl_Position = projectionMatrix * mvPosition;
        vUv = (vec2(mod(aInfo.y, 8.0), 7.0 - floor(aInfo.y / 8.0)) + position.xy + 0.5) / 8.0;
        vTint = vec4(aTint.rgb, 1.0 - smoothstep(0.62, 1.0, u));
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet; varying vec2 vUv; varying vec4 vTint;
      void main(){
        vec4 t = texture2D(uSheet, vUv);
        gl_FragColor = vec4(t.rgb * vTint.rgb, t.a * vTint.a);
        if (gl_FragColor.a < 0.01) discard;
        #include <colorspace_fragment>
      }`,
  });
  const letterMesh = new THREE.Mesh(letterGeometry, letterMaterial);
  letterMesh.name = 'floating text';
  letterMesh.renderOrder = 21;
  for (const mesh of [tagMesh, letterMesh]) {
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.userData.noMerge = true;
    mesh.raycast = () => {};
    scene.add(mesh);
  }

  const items = [];
  const free = Array.from({ length: max }, (_, i) => max - 1 - i);
  let now = 0;
  let head = 0;
  let used = 0;
  let lastDeath = 0;

  function draw(tag) {
    if (!pen) return;
    const x = (tag.cell % 4) * 256;
    const y = Math.floor(tag.cell / 4) * 64;
    pen.clearRect(x, y, 256, 64);
    pen.save();
    pen.beginPath();
    pen.rect(x, y, 256, 64);
    pen.clip();
    let size = 38;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.lineJoin = 'round';
    pen.font = '800 ' + size + 'px ' + font;
    const wide = pen.measureText(tag.text).width;
    if (wide > 238) {
      size = Math.max(20, (size * 238) / wide);
      pen.font = '800 ' + size + 'px ' + font;
    }
    pen.lineWidth = 9;
    pen.strokeStyle = 'rgba(12,15,24,.88)';
    pen.strokeText(tag.text, x + 128, y + 34, 244);
    pen.fillStyle = tag.color;
    pen.fillText(tag.text, x + 128, y + 34, 244);
    pen.restore();
    sheet.needsUpdate = true;
  }

  const labels = {
    /**
     * @param {string} text
     * @param {object} [options]
     * @param {THREE.Object3D|{ position: THREE.Vector3 }|THREE.Vector3} [options.follow] read by reference every frame
     * @param {number} [options.height] metres above the followed point, default 2
     * @param {string} [options.color] CSS colour of the text
     * @param {number|null} [options.bar] 0..1 shows a bar below the name
     * @param {THREE.ColorRepresentation} [options.barColor] default green
     * @param {number} [options.size] letter height in metres, default 0.24
     * @returns {{ text: string, color: string, bar: number|null, barColor: THREE.Color, visible: boolean, opacity: number, height: number, remove(): void }}
     */
    tag(text, { follow = null, height = 2, color: ink = '#ffffff', bar = null, barColor = '#5fe07a', size = 0.24 } = {}) {
      if (!free.length) throw Error('createLabels: more than ' + max + ' tags. Raise { tags }, up to 64.');
      const state = { text: String(text), color: ink, cell: free.pop() };
      const tag = {
        follow, height, bar, barColor: new THREE.Color(barColor), size, visible: true, opacity: 1, cell: state.cell,
        get text() {
          return state.text;
        },
        set text(value) {
          if (state.text === String(value)) return;
          state.text = String(value);
          draw(state);
        },
        get color() {
          return state.color;
        },
        set color(value) {
          if (state.color === value) return;
          state.color = value;
          draw(state);
        },
        redraw: () => draw(state),
        remove() {
          const index = items.indexOf(tag);
          if (index < 0) return;
          items.splice(index, 1);
          free.push(state.cell);
        },
      };
      items.push(tag);
      draw(state);
      return tag;
    },
    /**
     * Pop a number or a short word that rises and fades. Known characters: digits, A-Z and + - . , ! ? % : / $ ' & # ( ) ♥ ★
     * @param {string|number} text
     * @param {THREE.Vector3} position
     * @param {{ color?: THREE.ColorRepresentation, size?: number, life?: number, rise?: number, scatter?: number }} [options]
     *   size: letter height in metres, default 0.42. scatter: random sideways offset, default 0.25
     */
    float(text, position, { color: ink = '#ffffff', size = 0.42, life = 0.95, rise = 1.1, scatter = 0.25 } = {}) {
      const word = String(text).toUpperCase();
      C1.set(ink);
      let total = 0;
      for (let i = 0; i < word.length; i++) {
        const glyph = GLYPHS.indexOf(word[i]);
        total += glyph < 0 ? 0.3 : widths[glyph];
      }
      const x = position.x + (Math.random() - 0.5) * scatter * 2;
      const y = position.y + (Math.random() - 0.5) * scatter;
      const z = position.z + (Math.random() - 0.5) * scatter * 2;
      let cursor = -total / 2;
      for (let i = 0; i < word.length; i++) {
        const glyph = GLYPHS.indexOf(word[i]);
        const width = glyph < 0 ? 0.3 : widths[glyph];
        if (glyph >= 0) {
          born.setXYZW(head, x, y, z, now);
          info.setXYZW(head, cursor + width / 2, glyph, size, life);
          tint.setXYZW(head, C1.r, C1.g, C1.b, rise);
          head = (head + 1) % letters;
          used = Math.max(used, head || letters);
        }
        cursor += width;
      }
      lastDeath = Math.max(lastDeath, now + life);
      born.needsUpdate = info.needsUpdate = tint.needsUpdate = true;
      letterMesh.visible = true;
    },
    /** Call once per frame. */
    update(dt, camera) {
      now += dt;
      letterMaterial.uniforms.uNow.value = now;
      if (letterMesh.visible) {
        letterGeometry.instanceCount = used;
        if (now > lastDeath) {
          letterMesh.visible = false;
          head = used = 0;
        }
      }
      let n = 0;
      for (let i = 0; i < items.length; i++) {
        const tag = items[i];
        const { follow } = tag;
        if (!tag.visible || tag.opacity <= 0 || !follow || follow.visible === false) continue;
        if (follow.isVector3) V1.copy(follow);
        else if (follow.isObject3D && follow.parent && !follow.parent.isScene) V1.setFromMatrixPosition(follow.matrixWorld);
        else V1.copy(follow.position);
        at.setXYZW(n, V1.x, V1.y + tag.height, V1.z, tag.size);
        look.setXYZW(n, tag.cell, tag.bar === null ? -1 : clamp(tag.bar, 0, 1), tag.opacity, 0);
        paint.setXYZ(n, tag.barColor.r, tag.barColor.g, tag.barColor.b);
        n++;
      }
      tagGeometry.instanceCount = n;
      tagMesh.visible = n > 0;
      if (n) at.needsUpdate = look.needsUpdate = paint.needsUpdate = true;
    },
    /** Redraw every text, e.g. after a web font finished loading: `document.fonts.ready.then(labels.refresh)`. */
    refresh() {
      drawLetters();
      letterSheet.needsUpdate = true;
      for (const tag of items) tag.redraw();
    },
    dispose() {
      for (const mesh of [tagMesh, letterMesh]) mesh.removeFromParent();
      for (const item of [tagGeometry, letterGeometry, tagMaterial, letterMaterial, sheet, letterSheet]) item.dispose();
      items.length = 0;
    },
  };
  return labels;
}

// ================================================================ cameras

const RAYCASTER = { value: null };

/** Distance along a ray to the nearest collider, or `length`. Colliders: Box3 (fast), Object3D (raycast), or (from, dir, length) => number. */
function castArm(colliders, from, dir, length, radius) {
  let best = length;
  for (let i = 0; i < colliders.length; i++) {
    const item = colliders[i];
    if (item.isBox3) {
      const { min, max } = item;
      let near = 0;
      let far = best;
      let hit = true;
      for (let axis = 0; axis < 3 && hit; axis++) {
        const key = axis === 0 ? 'x' : axis === 1 ? 'y' : 'z';
        const lo = min[key] - radius;
        const hi = max[key] + radius;
        const d = dir[key];
        const o = from[key];
        if (Math.abs(d) < 1e-6) hit = o >= lo && o <= hi;
        else {
          let a = (lo - o) / d;
          let b = (hi - o) / d;
          if (a > b) [a, b] = [b, a];
          if (a > near) near = a;
          if (b < far) far = b;
          if (near > far) hit = false;
        }
      }
      // Starting inside a box means the player hugs it: do not collapse the arm.
      if (hit && near > 0 && near < best) best = near;
    } else if (item.isObject3D) {
      const caster = (RAYCASTER.value ??= new THREE.Raycaster());
      caster.set(from, dir);
      caster.near = 0;
      caster.far = best + radius;
      const found = caster.intersectObject(item, true)[0];
      if (found) best = Math.min(best, Math.max(0, found.distance - radius));
    } else if (typeof item === 'function') {
      const found = item(from, dir, best);
      if (found < best) best = Math.max(0, found);
    }
  }
  return best;
}

/**
 * Third-person camera on a spring arm. It pulls in instantly when a wall is in the way and eases back out.
 * Yaw 0 looks along +Z, the direction glTF characters face, so `model.rotation.y = rig.yaw` faces away from the camera.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {object} [options] every value can also be changed on the returned rig
 * @param {number} [options.distance] default 6.5
 * @param {number} [options.height] pivot above the target position, default 1.5
 * @param {number} [options.pitch] radians, positive looks down, default 0.3
 * @param {number} [options.yaw] radians
 * @param {number} [options.shoulder] metres to the side, default 0
 * @param {number} [options.headroom] radians the view is tilted up, so the character stands below the middle and the horizon shows, default 0.12
 * @param {[number, number]} [options.pitchRange] default [-0.4, 1.25]
 * @param {number} [options.stiffness] how fast the pivot follows, default 16. Vertical movement is softer
 * @param {(THREE.Box3|THREE.Object3D|Function)[]} [options.colliders] prefer Box3 or a function, meshes are raycast every frame
 * @param {(x: number, z: number) => number} [options.ground] keeps the camera above the terrain
 * @param {number} [options.autoAlign] how fast the camera swings behind a moving target when nobody steers it. 0 is off, 1.5 suits phones
 */
export function createFollowCamera(camera, options = {}) {
  const pivot = new THREE.Vector3();
  const back = new THREE.Vector3();
  let arm = options.distance ?? 6.5;
  let started = false;
  let idle = 0;
  let signX = 1;
  let signY = 1;
  const rig = {
    distance: 6.5, height: 1.5, pitch: 0.3, yaw: 0, shoulder: 0, headroom: 0.12, pitchRange: [-0.4, 1.25], stiffness: 16, colliders: [], radius: 0.28,
    minDistance: 0.7, ground: null, autoAlign: 0, ...options,
    camera,
    /** Turn the camera. Radians, screen directions: right and down are positive. Multiply pointer pixels by about 0.004. */
    look(dx, dy) {
      rig.yaw -= dx * signX;
      rig.pitch = clamp(rig.pitch + dy * signY, rig.pitchRange[0], rig.pitchRange[1]);
      if (dx || dy) idle = 0;
    },
    /** Forward this to ONVO's look handler: `look: rig.invert`. */
    invert(x, y) {
      signX = x;
      signY = y;
    },
    /** Turn stick or WASD input (x right, y forward) into a world direction on the ground. */
    direction(x, y, out = new THREE.Vector3()) {
      const s = Math.sin(rig.yaw);
      const c = Math.cos(rig.yaw);
      return out.set(s * y - c * x, 0, c * y + s * x);
    },
    /** Jump to the target without easing: spawn, teleport, round start. */
    snap() {
      started = false;
    },
    /**
     * @param {number} dt
     * @param {THREE.Vector3} target feet of the character
     * @param {number} [heading] rotation.y of the character, for autoAlign
     * @param {boolean} [moving] for autoAlign
     */
    update(dt, target, heading = rig.yaw, moving = false) {
      V1.set(target.x, target.y + rig.height, target.z);
      if (!started || pivot.distanceToSquared(V1) > 400) {
        pivot.copy(V1);
        arm = rig.distance;
        started = true;
      } else {
        const k = ease(rig.stiffness, dt);
        pivot.x += (V1.x - pivot.x) * k;
        pivot.z += (V1.z - pivot.z) * k;
        pivot.y += (V1.y - pivot.y) * ease(rig.stiffness * 0.55, dt);
      }
      idle += dt;
      if (rig.autoAlign && moving && idle > 1.2) {
        const gap = Math.atan2(Math.sin(heading - rig.yaw), Math.cos(heading - rig.yaw));
        // Running towards the camera must not spin it around.
        if (Math.abs(gap) < 2.4) rig.yaw += gap * ease(rig.autoAlign, dt);
      }
      const cp = Math.cos(rig.pitch);
      back.set(-Math.sin(rig.yaw) * cp, Math.sin(rig.pitch), -Math.cos(rig.yaw) * cp);
      V2.copy(pivot);
      if (rig.shoulder) {
        V2.x -= Math.cos(rig.yaw) * rig.shoulder;
        V2.z += Math.sin(rig.yaw) * rig.shoulder;
      }
      const room = Math.max(rig.minDistance, castArm(rig.colliders, V2, back, rig.distance, rig.radius));
      arm = room < arm ? room : arm + (room - arm) * ease(5, dt);
      camera.position.copy(V2).addScaledVector(back, arm);
      if (rig.ground) camera.position.y = Math.max(camera.position.y, rig.ground(camera.position.x, camera.position.z) + 0.35);
      camera.lookAt(V3.copy(V2).addScaledVector(back, -4));
      if (rig.headroom) camera.rotateX(rig.headroom);
    },
  };
  return rig;
}

/**
 * Camera from above for arenas, tactics, party games. Follows one target or keeps a whole group in view.
 * @param {THREE.PerspectiveCamera|THREE.OrthographicCamera} camera
 * @param {object} [options] every value can also be changed on the returned rig
 * @param {number} [options.distance] default 18
 * @param {number} [options.tilt] degrees below the horizon, 90 looks straight down, default 56
 * @param {number} [options.yaw] radians, 0 looks along -Z (up on the screen is -Z)
 * @param {number} [options.stiffness] default 6
 * @param {number} [options.lookAhead] seconds of movement to look ahead, default 0.25
 * @param {number} [options.padding] metres around a group, default 4
 * @param {[number, number]} [options.range] nearest and farthest distance for groups, default [12, 45]
 * @param {[number, number, number, number]} [options.bounds] minX, minZ, maxX, maxZ for the point the camera looks at
 */
export function createTopDownCamera(camera, options = {}) {
  const focus = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  const lastTarget = new THREE.Vector3();
  let started = false;
  let reach = 0;
  const rig = {
    distance: 18, tilt: 56, yaw: 0, stiffness: 6, lookAhead: 0.25, padding: 4, range: [12, 45], bounds: null, ...options,
    camera,
    /** Point on the ground the camera looks at. */
    focus,
    /** Stick or WASD input (x right, y forward) to a world direction on the ground. */
    direction(x, y, out = new THREE.Vector3()) {
      const s = Math.sin(rig.yaw);
      const c = Math.cos(rig.yaw);
      return out.set(x * c - y * s, 0, -x * s - y * c);
    },
    snap() {
      started = false;
    },
    /** @param {number} dt @param {THREE.Vector3|THREE.Vector3[]} target one position, or all players to keep in view */
    update(dt, target) {
      let wanted = rig.distance;
      if (Array.isArray(target)) {
        if (!target.length) return;
        // Spread along the camera's own ground axes, so it also works for a turned camera.
        const s = Math.sin(rig.yaw);
        const c = Math.cos(rig.yaw);
        let left = Infinity;
        let right = -Infinity;
        let front = Infinity;
        let back = -Infinity;
        let y = 0;
        for (let i = 0; i < target.length; i++) {
          const p = target[i];
          const across = p.x * c - p.z * s;
          const along = p.x * s + p.z * c;
          left = Math.min(left, across);
          right = Math.max(right, across);
          front = Math.min(front, along);
          back = Math.max(back, along);
          y += p.y;
        }
        const across = (left + right) / 2;
        const along = (front + back) / 2;
        V1.set(across * c + along * s, y / target.length, along * c - across * s);
        if (camera.isPerspectiveCamera) {
          const half = Math.tan((camera.fov * Math.PI) / 360);
          const tilt = (rig.tilt * Math.PI) / 180;
          const wide = (right - left) / 2 + rig.padding;
          const deep = (back - front) / 2 + rig.padding;
          // The near edge is closer to the camera and needs more room than the middle.
          wanted = clamp(Math.max(deep * (Math.sin(tilt) / half + Math.cos(tilt)), wide / (half * camera.aspect) + deep * Math.cos(tilt)), rig.range[0], rig.range[1]);
        }
      } else V1.copy(target);
      if (started && dt > 0) {
        V2.copy(V1).sub(lastTarget).divideScalar(dt).setY(0).clampLength(0, 20);
        velocity.lerp(V2, ease(5, dt));
      } else velocity.set(0, 0, 0);
      lastTarget.copy(V1);
      V1.addScaledVector(velocity, rig.lookAhead);
      if (rig.bounds) {
        V1.x = clamp(V1.x, rig.bounds[0], rig.bounds[2]);
        V1.z = clamp(V1.z, rig.bounds[1], rig.bounds[3]);
      }
      if (!started) {
        started = true;
        focus.copy(V1);
        reach = wanted;
      }
      focus.lerp(V1, ease(rig.stiffness, dt));
      reach += (wanted - reach) * ease(rig.stiffness * 0.6, dt);
      const tilt = (rig.tilt * Math.PI) / 180;
      camera.position.set(
        focus.x + Math.sin(rig.yaw) * Math.cos(tilt) * reach,
        focus.y + Math.sin(tilt) * reach,
        focus.z + Math.cos(rig.yaw) * Math.cos(tilt) * reach,
      );
      if (rig.tilt > 88) camera.up.set(-Math.sin(rig.yaw), 0, -Math.cos(rig.yaw));
      camera.lookAt(focus);
    },
  };
  return rig;
}

/**
 * Impact on top of any camera rig: shake, field-of-view kick, directional punch. Call update() after the rig and before drawing.
 * @param {THREE.Camera} camera
 * @param {{ strength?: number }} [options] strength: master scale, 0 switches everything off (motion sensitivity setting)
 */
export function createCameraFx(camera, { strength = 1 } = {}) {
  const offset = new THREE.Vector3();
  const base = new THREE.Vector3();
  const turned = new THREE.Vector3();
  const baseTurn = new THREE.Quaternion();
  const shakenTurn = new THREE.Quaternion();
  let trauma = 0;
  let clock = 0;
  let kick = 0;
  let applied = false;
  const fx = {
    strength,
    /** Add shake. 0.2 is a footstep of something big, 0.5 a solid hit, 1 an explosion. Adds up, never above 1. */
    shake(amount = 0.4) {
      trauma = Math.min(1, trauma + amount);
    },
    /** Widen (positive) or narrow the view for a moment, in degrees. 6-10 suits a dash or boost. */
    fovKick(degrees = 7) {
      kick = Math.abs(degrees) > Math.abs(kick) ? degrees : kick;
    },
    /** Push the camera along a world direction, e.g. recoil or a heavy landing. @param {THREE.Vector3} direction @param {number} [metres] */
    punch(direction, metres = 0.25) {
      offset.addScaledVector(V1.copy(direction).normalize(), metres);
    },
    update(dt) {
      // Without a rig nobody resets the camera, so undo the previous frame first.
      if (applied && camera.position.equals(turned) && camera.quaternion.equals(shakenTurn)) {
        camera.position.copy(base);
        camera.quaternion.copy(baseTurn);
      }
      applied = false;
      clock += dt;
      trauma = Math.max(0, trauma - dt * 1.5);
      offset.multiplyScalar(Math.exp(-11 * dt));
      kick *= Math.exp(-7 * dt);
      const power = trauma * trauma * fx.strength;
      const moving = power > 0.0005 || offset.lengthSq() > 1e-7;
      if (moving) {
        base.copy(camera.position);
        baseTurn.copy(camera.quaternion);
        const t = clock * 31;
        const a = Math.sin(t * 1.13) * 0.6 + Math.sin(t * 2.31 + 1) * 0.4;
        const b = Math.sin(t * 1.37 + 2) * 0.6 + Math.sin(t * 2.07 + 4) * 0.4;
        const c = Math.sin(t * 0.91 + 5) * 0.7 + Math.sin(t * 1.91 + 3) * 0.3;
        V1.set(a, b, 0).multiplyScalar(power * 0.32).applyQuaternion(camera.quaternion);
        camera.position.add(V1).addScaledVector(offset, fx.strength);
        Q1.setFromEuler(E1.set(b * power * 0.022, a * power * 0.022, c * power * 0.05));
        camera.quaternion.multiply(Q1);
        turned.copy(camera.position);
        shakenTurn.copy(camera.quaternion);
        applied = true;
      }
      if (camera.isPerspectiveCamera) {
        const rest = camera.userData.fov ?? (camera.userData.fov = camera.fov);
        const fov = rest + (Math.abs(kick) > 0.02 ? kick * fx.strength : 0);
        if (Math.abs(camera.fov - fov) > 0.005) {
          camera.fov = fov;
          camera.updateProjectionMatrix();
        }
      }
    },
  };
  return fx;
}

// ================================================================ animation helpers

/**
 * Clip player with crossfades, one-shots and masked overlays. Clip names match loosely: 'run' finds 'Armature|Run_Loop'.
 *
 * @example
 * const anim = createAnimator(hero.scene, hero.animations);
 * anim.play('idle');                 // loops, fades from whatever is running
 * anim.once('attack');               // plays once, then returns to the loop
 * anim.layer('wave', { bones: /spine|arm|hand|head/i });   // upper body on top of the walk
 * anim.update(dt);
 *
 * @param {THREE.Object3D} root
 * @param {THREE.AnimationClip[]} clips
 * @param {{ fade?: number, aliases?: Record<string, string> }} [options]
 */
export function createAnimator(root, clips, { fade = 0.18, aliases = {} } = {}) {
  const mixer = new THREE.AnimationMixer(root);
  const found = new Map();
  const actions = new Map();
  const simple = (name) => name.toLowerCase().replace(/^.*\|/, '').replace(/[^a-z0-9]/g, '');

  function clipOf(name) {
    if (name?.isAnimationClip) return name;
    if (found.has(name)) return found.get(name);
    const wanted = aliases[name] ?? name;
    const key = simple(wanted);
    const clip =
      clips.find((c) => c.name === wanted) ??
      clips.find((c) => simple(c.name) === key) ??
      clips.find((c) => simple(c.name).startsWith(key)) ??
      clips.find((c) => simple(c.name).includes(key)) ??
      null;
    found.set(name, clip);
    return clip;
  }
  function actionOf(clip) {
    let action = actions.get(clip);
    if (!action) actions.set(clip, (action = mixer.clipAction(clip)));
    return action;
  }

  let loop = null; // action that runs underneath
  let loopSpeed = 1;
  let shot = null;
  let shotDone = null;
  const layers = new Map();

  function start(action, { speed, seconds, once, offset = 0, weight = 1 }) {
    action.reset();
    action.enabled = true;
    action.setEffectiveTimeScale(speed);
    action.setEffectiveWeight(weight); // Before fadeIn: setting it later would cancel the fade.
    action.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    action.clampWhenFinished = once;
    action.time = offset * action.getClip().duration;
    action.fadeIn(seconds);
    action.play();
  }

  const onFinished = ({ action }) => {
    if (action === shot) {
      const done = shotDone;
      shot.fadeOut(fade);
      shot = shotDone = null;
      if (loop) start(loop, { speed: loopSpeed, seconds: fade, once: false });
      done?.();
    }
    for (const [name, layer] of layers) {
      if (layer.action === action && layer.once) {
        action.fadeOut(fade);
        layers.delete(name);
      }
    }
  };
  mixer.addEventListener('finished', onFinished);

  const animator = {
    mixer,
    /** Overall speed of every clip, 1 is normal. */
    speed: 1,
    /** Name of the running loop. */
    current: '',
    /** @param {string} name @returns {boolean} */
    has: (name) => !!clipOf(name),
    /** Names of all clips. */
    names: clips.map((clip) => clip.name),
    /**
     * Loop a clip. Calling it every frame with the same name is free and only updates the speed.
     * @param {string} name @param {{ speed?: number, fade?: number, sync?: boolean }} [options] sync: keep the phase of the previous loop (walk to run)
     * @returns {boolean} false when there is no such clip
     */
    play(name, { speed = 1, fade: seconds = fade, sync = false } = {}) {
      const clip = clipOf(name);
      if (!clip) return false;
      const next = actionOf(clip);
      loopSpeed = speed;
      if (next === loop) {
        if (next !== shot) next.setEffectiveTimeScale(speed);
        return true;
      }
      const phase = sync && loop ? (loop.time / loop.getClip().duration) % 1 : 0;
      if (loop && !shot) loop.fadeOut(seconds);
      loop = next;
      animator.current = clip.name;
      if (!shot) start(next, { speed, seconds, once: false, offset: phase }); // Otherwise it starts when the shot ends.
      return true;
    },
    /**
     * Play a clip once on the whole body, then fade back to the loop.
     * @param {string} name @param {{ speed?: number, fade?: number, hold?: boolean, done?: () => void }} [options] hold: stay in the last pose (death)
     * @returns {number} length in seconds, 0 when there is no such clip
     */
    once(name, { speed = 1, fade: seconds = fade * 0.6, hold = false, done = null } = {}) {
      const clip = clipOf(name);
      if (!clip) return 0;
      const next = actionOf(clip);
      if (shot && shot !== next) shot.fadeOut(seconds);
      else if (!shot && loop && loop !== next) loop.fadeOut(seconds);
      start(next, { speed, seconds, once: true });
      shot = hold ? null : next;
      shotDone = hold ? null : done;
      if (hold) loop = next;
      return clip.duration / Math.abs(speed || 1);
    },
    /**
     * Overlay a clip on some bones only, e.g. wave or carry while walking.
     * @param {string} name @param {{ bones: RegExp|string[], speed?: number, loop?: boolean, weight?: number }} options
     * @returns {() => void} stop
     */
    layer(name, { bones, speed = 1, loop: looping = false, weight = 4 }) {
      const clip = clipOf(name);
      if (!clip) return () => {};
      const key = name + '|' + bones;
      let masked = found.get(key);
      if (!masked) {
        const keep = (track) => {
          const bone = track.name.split('.')[0];
          return bones instanceof RegExp ? bones.test(bone) : bones.includes(bone);
        };
        masked = new THREE.AnimationClip(clip.name + ' layer', clip.duration, clip.tracks.filter(keep));
        found.set(key, masked);
      }
      const action = actionOf(masked);
      // The mixer averages by weight, so a heavy layer wins over the loop on its bones.
      start(action, { speed, seconds: fade, once: !looping, weight });
      layers.set(name, { action, once: !looping });
      return () => {
        if (layers.get(name)?.action !== action) return;
        action.fadeOut(fade);
        layers.delete(name);
      };
    },
    update(dt) {
      mixer.update(dt * animator.speed);
    },
    dispose() {
      mixer.removeEventListener('finished', onFinished);
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
    },
  };
  return animator;
}

/**
 * Squash and stretch on a spring. Keeps the volume, works on any object, needs no bones.
 * @param {THREE.Object3D} object its current scale is the rest pose. Origin should be at the feet
 * @param {{ stiffness?: number, damping?: number, limit?: number }} [options]
 * @returns {{ hit(amount?: number): void, set(amount: number): void, update(dt: number): void, value: number }}
 *   hit(-0.35) squashes (landing, damage), hit(0.3) stretches (jump, dash)
 */
export function createSquash(object, { stiffness = 260, damping = 15, limit = 0.55 } = {}) {
  const rest = object.scale.clone();
  let velocity = 0;
  const squash = {
    value: 0,
    hit(amount = -0.3) {
      velocity += amount * Math.sqrt(stiffness) * 1.35;
    },
    set(amount) {
      squash.value = amount;
      velocity = 0;
    },
    update(dt) {
      if (Math.abs(squash.value) < 0.0004 && Math.abs(velocity) < 0.004) {
        if (squash.value !== 0) object.scale.copy(rest);
        squash.value = velocity = 0;
        return;
      }
      // Two half steps stay stable at 20 fps.
      const h = Math.min(dt, 0.05) / 2;
      for (let i = 0; i < 2; i++) {
        velocity += (-stiffness * squash.value - damping * velocity) * h;
        squash.value = clamp(squash.value + velocity * h, -limit, limit);
      }
      const y = 1 + squash.value;
      const xz = 1 / Math.sqrt(y);
      object.scale.set(rest.x * xz, rest.y * y, rest.z * xz);
    },
  };
  return squash;
}

// ================================================================ models and cleanup

/**
 * Bring any model to a known size with its feet on the ground. Returns a new group, so the model's own offset never leaks into the game.
 * @param {THREE.Object3D} model
 * @param {{ height?: number, width?: number, turn?: number }} [options] target height or width in metres, turn: radians around y (models that face -Z need Math.PI)
 * @returns {THREE.Group} `userData.size` holds the final size
 */
export function fitModel(model, { height, width, turn = 0 } = {}) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true);
  const size = box.getSize(new THREE.Vector3());
  const scale = height ? height / (size.y || 1) : width ? width / (Math.max(size.x, size.z) || 1) : 1;
  const inner = new THREE.Group();
  inner.add(model);
  inner.scale.setScalar(scale);
  inner.rotation.y = turn;
  const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale).applyAxisAngle(UP, turn);
  inner.position.set(-center.x, -box.min.y * scale, -center.z);
  const group = new THREE.Group();
  group.add(inner);
  group.userData.size = size.multiplyScalar(scale);
  return group;
}

/**
 * Free everything below a node: geometries, materials, textures, skeletons, instance buffers. Shared resources
 * (`userData.shared = true` on a geometry, material or texture) survive.
 * @param {THREE.Object3D} root removed from its parent
 */
export function disposeScene(root) {
  const seen = new Set();
  const add = (item) => item && !item.userData?.shared && seen.add(item);
  root.traverse((node) => {
    add(node.geometry);
    add(node.skeleton);
    add(node.customDepthMaterial);
    if (node.isInstancedMesh || node.isBatchedMesh || node.isLight) add(node);
    for (const material of [node.material].flat()) {
      if (!material) continue;
      add(material);
      for (const key in material) if (material[key]?.isTexture) add(material[key]);
      if (material.uniforms) for (const key in material.uniforms) if (material.uniforms[key]?.value?.isTexture) add(material.uniforms[key].value);
    }
  });
  if (root.isScene) {
    if (root.background?.isTexture) add(root.background);
    if (root.environment) add(root.environment);
  }
  for (const item of seen) item.dispose?.();
  root.removeFromParent();
  if (root.isScene) root.clear();
}

/** Free the small textures this file shares between scenes. Only needed when the game removes itself completely. */
export function disposeShared() {
  sharedNoise?.dispose();
  sharedSheet?.dispose();
  sharedNoise = sharedSheet = null;
  for (const map of ramps.values()) map.dispose();
  ramps.clear();
}

// ================================================================ everything together

/** How bright a flat surface is under this look, about 1 at day. Unlit shaders (water) use it. */
function brightness(look) {
  const luma = (value) => {
    C1.set(value);
    return C1.r * 0.2126 + C1.g * 0.7152 + C1.b * 0.0722;
  };
  return clamp((look.sunIntensity * Math.sin((look.elevation * Math.PI) / 180) * luma(look.sun) + look.ambient * luma(look.sky)) / 2.9, 0.14, 1.1);
}

/**
 * A lit, good looking, adaptive 3D scene in one call: renderer, scene, camera, sun with shadows, ambient light, sky, fog,
 * post stack, particles, camera effects and quality levels.
 *
 * @example
 * const world = createWorld(root, { look: 'day', fov: 50 });
 * world.scene.add(level, hero);
 * const rig = createFollowCamera(world.camera, { distance: 7 });
 * world.frame((dt) => {
 *   rig.update(dt, hero.position);
 *   world.follow(hero.position);   // shadows stay around this point
 * });
 * return { ...world.quality.handlers };
 *
 * @param {HTMLElement} root
 * @param {object} [options] everything from createRenderer, plus:
 * @param {keyof typeof LOOKS|object} [options.look] name or your own object, default 'day'
 * @param {number} [options.fov] default 50
 * @param {number} [options.near] default 0.1
 * @param {number} [options.far] default 700
 * @param {number} [options.shadowArea] world units covered by shadows, default 46
 * @param {boolean} [options.sky] default true. false uses the horizon colour as background
 * @param {boolean|object} [options.post] options for createPost, false to skip it
 * @param {number|false} [options.particles] pool size, default 1400
 * @param {object} [options.quality] options for createQuality
 */
export function createWorld(root, options = {}) {
  const { fov = 50, near = 0.1, far = 700, shadowArea = 46, sky: withSky = true, post: postOptions = true, particles: pool = 1400 } = options;
  const gfx = createRenderer(root, options);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  camera.position.set(0, 6, 12);
  camera.lookAt(0, 1, 0);
  gfx.fit(camera, { fov, minWidth: options.minWidth });
  scene.add(camera);
  let look = { ...LOOKS.day };
  const sun = createSun(scene, { area: shadowArea });
  const ambient = createAmbient(gfx, scene, { direction: sun.direction });
  const sky = withSky ? createSky(scene, { direction: sun.direction }) : null;
  const particles = pool ? createParticles(scene, { max: pool }) : null;
  const fx = createCameraFx(camera);
  const post = postOptions ? createPost(gfx, postOptions === true ? {} : postOptions) : null;
  const quality = createQuality(gfx, options.quality);
  const focus = new THREE.Vector3();
  let callbacks = [];
  let stop = null;
  const waters = [];
  const waterTone = () => ({ sky: look.top, horizon: look.horizon, sun: look.sun, direction: sun.direction, light: brightness(look) });

  const world = {
    gfx, scene, camera, sun, ambient, sky, particles, fx, post, quality,
    /** The active look, all fields filled in. */
    get look() {
      return look;
    },
    /**
     * Change the mood. Rebuilds the environment map, so call it between rounds, not every frame.
     * @param {keyof typeof LOOKS|object} next name or fields to change
     */
    setLook(next) {
      if (typeof next === 'string' && !LOOKS[next]) throw Error('Unknown look "' + next + '". Known: ' + Object.keys(LOOKS).join(', '));
      look = typeof next === 'string' ? { sunSize: 2.6, glow: 1, stars: 0, mid: null, ...LOOKS[next] } : { ...look, ...next };
      sun.setDirection(look.azimuth, look.elevation);
      sun.light.color.set(look.sun);
      sun.light.intensity = look.sunIntensity;
      ambient.set({ sky: look.sky, horizon: look.horizon, ground: look.ground, sun: look.sun, direction: sun.direction, intensity: look.ambient });
      sky?.set({
        top: look.top, mid: look.mid ?? null, horizon: look.horizon, bottom: look.bottom, sun: look.sun, sunSize: look.sunSize, glow: look.glow, clouds: look.clouds,
        cloud: look.cloud, cloudShade: look.cloudShade, stars: look.stars,
      });
      if (!sky) scene.background = new THREE.Color(look.horizon);
      setFog(scene, { color: look.fog ?? look.horizon, near: look.fogNear, far: look.fogFar });
      gfx.renderer.toneMappingExposure = look.exposure;
      post?.set({ bloom: look.bloom, vignette: look.vignette, saturation: look.saturation, contrast: look.contrast, lift: look.lift, gain: look.gain });
      if (typeof postOptions === 'object') post?.set(postOptions);
      for (const { water, own } of waters) {
        const tone = waterTone();
        for (const name in own) delete tone[name];
        water.set(tone);
      }
    },
    /** Point that needs shadows, usually the player. Remembered until the next call. */
    follow(position) {
      focus.copy(position);
    },
    /** Water in the colours of the look, also after setLook(). Same options as createWater, those you pass stay fixed. */
    water(waterOptions = {}) {
      const water = createWater(scene, { ...waterTone(), ...waterOptions });
      waters.push({ water, own: waterOptions });
      return water;
    },
    /**
     * Run a function every frame, before drawing. The first call starts the loop: your callbacks, then particles, camera effects,
     * shadows and the picture.
     * @param {(dt: number, time: number, raw: number) => void} fn @returns {() => void} stop
     */
    frame(fn) {
      callbacks = [...callbacks, fn];
      stop ??= gfx.frame((dt, time, raw) => {
        const list = callbacks;
        for (let i = 0; i < list.length; i++) list[i](dt, time, raw);
        particles?.update(dt);
        fx.update(raw > 0.1 ? 0.1 : raw);
        sun.update(focus);
        gfx.render(scene, camera);
      });
      return () => {
        callbacks = callbacks.filter((item) => item !== fn);
      };
    },
    dispose() {
      stop?.();
      callbacks = [];
      quality.dispose();
      post?.dispose();
      particles?.dispose();
      for (const { water } of waters) water.dispose();
      sky?.dispose();
      ambient.dispose();
      sun.dispose();
      disposeScene(scene);
      gfx.dispose();
    },
  };
  world.setLook(options.look ?? 'day');
  quality.use(sun, particles, post);
  return world;
}

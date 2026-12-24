// renderer.js: the engine object the game draws through. It owns the WebGL renderer, the world scene
// and camera, the first-person scene and camera, the post chain, the sky and the light rig, picks a
// quality tier, keeps the frame inside its time budget by scaling the scene's resolution, and counts
// what a frame costs.
//
// Exported API
//   TIERS                                 ['low', 'medium', 'high', 'ultra']
//   QUALITY                               one row per tier (see the table below): shadowMap, msaa, fxaa, ao,
//                                         aoSamples, bloom, bloomLevels, bloomLite, shafts, shaftSamples,
//                                         motionBlur (taps, 0 = off), rollingShutter, textureSize, anisotropy,
//                                         pixelRatioCap, bakeDensity, flashLights, envSize, skyDetail
//   verticalFov(horizontalDeg, aspect) -> degrees     the camera fov three.js wants for a horizontal angle
//   createEngine(canvas, opts) -> engine  opts: { tier: 'auto'|'low'|'medium'|'high'|'ultra' ('auto'),
//                                         pixelRatioCap (2), dynamicRes (true), frameBudgetMs (16.7) }.
//                                         Throws only when the browser gives no WebGL2 context at all.
//
//   engine.renderer, scene, camera        the world; camera is a PerspectiveCamera, rotation order YXZ
//   engine.vmScene, vmCamera              the first-person scene, drawn on top of the world with its own camera
//   engine.post, sky, lights              createPost / createSky / createLighting objects
//   engine.quality                        the QUALITY row in use (with .name)
//   engine.setQuality(tier)               'low'..'ultra', or 'auto' to measure again
//   engine.onQuality(fn) -> off()         fn(row, name) on every tier change (texture and map builders listen)
//   engine.setSize(w, h)                  size of the canvas in CSS pixels; the canvas's style is left alone
//   engine.setScale(s)                    the player's resolution scale, 0.8..1 (1). Dynamic resolution moves
//                                         between 0.8 and this; with dynamicRes false the scale stays here.
//   engine.setEnvironment(env, bounds)    sky, lights, fog and exposure from mkMap().env and the map's bounds
//   engine.render(dt, frame)              frame: { look, time, exposureBias, hurt, flash, fade, aim, sprint,
//                                         scoped, faces, cut } (all optional; see post.js)
//   engine.faceBox(position, out) -> out or null    a head at this world position as [x, y, half, square]
//                                         for frame.faces; null when behind the camera or past 90 m
//   engine.stats                          { fps, ms, msWorst (frame time: average and worst of the last
//                                         second), calls, triangles (world, first-person and shadow draws),
//                                         scale (resolution scale), tier, width, height (drawing buffer),
//                                         costMs (measured cost of one whole frame), gpu, software, lost }
//   engine.dispose()                      frees everything on the GPU; render() does nothing afterwards
//
// A frame: the world into the HDR target; the first-person scene on top, squeezed into the nearest
// slice of the depth range so it always wins and the world's depth survives for the post passes; then
// the post chain to the canvas.

import { THREE } from '../three.js';
import { createPost, VM_DEPTH_SPLIT } from './post.js';
import { createSky } from './sky.js';
import { createLighting } from './lighting.js';
import { HANDHELD } from './device.js';

export const TIERS = ['low', 'medium', 'high', 'ultra'];

// One table for everything a tier changes. textureSize, anisotropy and bakeDensity are hints for the
// modules that build textures and baked light; the rest is applied here.
export const QUALITY = {
  low: {
    name: 'low', shadowMap: 1024, msaa: 0, fxaa: true, ao: false, aoSamples: 0, bloom: true, bloomLevels: 4,
    bloomLite: true, shafts: false, shaftSamples: 0, motionBlur: 0, rollingShutter: false, textureSize: 512,
    anisotropy: 2, pixelRatioCap: 1, bakeDensity: 0.5, flashLights: 1, envSize: 128, skyDetail: 0,
  },
  medium: {
    name: 'medium', shadowMap: 2048, msaa: 0, fxaa: true, ao: true, aoSamples: 8, bloom: true, bloomLevels: 5,
    bloomLite: false, shafts: true, shaftSamples: 8, motionBlur: 5, rollingShutter: false, textureSize: 1024,
    anisotropy: 4, pixelRatioCap: 1.25, bakeDensity: 1, flashLights: 2, envSize: 256, skyDetail: 1,
  },
  high: {
    name: 'high', shadowMap: 4096, msaa: 4, fxaa: true, ao: true, aoSamples: 12, bloom: true, bloomLevels: 6,
    bloomLite: false, shafts: true, shaftSamples: 10, motionBlur: 7, rollingShutter: false, textureSize: 2048,
    anisotropy: 8, pixelRatioCap: 1.5, bakeDensity: 2, flashLights: 3, envSize: 256, skyDetail: 1,
  },
  ultra: {
    name: 'ultra', shadowMap: 4096, msaa: 4, fxaa: true, ao: true, aoSamples: 16, bloom: true, bloomLevels: 7,
    bloomLite: false, shafts: true, shaftSamples: 12, motionBlur: 10, rollingShutter: true, textureSize: 2048,
    anisotropy: 16, pixelRatioCap: 2, bakeDensity: 2, flashLights: 4, envSize: 256, skyDetail: 1,
  },
};

// The same table for a phone or a tablet. The look stays (light, grade, lens, bloom, fog); what goes is what a small
// screen does not show and a small chip pays most for: the smear of the motion blur, MSAA under FXAA, normals finer
// than a screen pixel, every light a surface has to add up. A change of tier during play changes no material shader
// (the same number of lights in every row), or it would stop the picture just when it was already slow.
const HAND_ROW = { msaa: 0, motionBlur: 0, rollingShutter: false, packedSize: 512, flashLights: 1, otherLights: 1, envSize: 256, skyDetail: 1 };
const HAND = {
  low: Object.assign({}, QUALITY.low, HAND_ROW, { shadowMap: 1024, pixelRatioCap: 1 }),
  medium: Object.assign({}, QUALITY.medium, HAND_ROW, { shadowMap: 1536, aoSamples: 6, shaftSamples: 6, bloomLite: true, anisotropy: 4 }),
  high: Object.assign({}, QUALITY.medium, HAND_ROW, { shadowMap: 2048, pixelRatioCap: 1.5 }),
};
HAND.ultra = Object.assign({}, HAND.high, { pixelRatioCap: 2 });
const ROWS = HANDHELD ? HAND : QUALITY;
// A phone is judged by the time between its frames, not by waiting for the GPU (that wait is itself a stutter there).
const HAND_STEPS = [['high', 1], ['high', 0.85], ['medium', 1], ['medium', 0.85], ['low', 1], ['low', 0.85], ['low', 0.72]];
const HAND_WINDOW = 45;           // frames looked at together
const HAND_SLOW_MS = 19.5;        // a middle frame longer than this is slow (under 51 a second)
const HAND_FAST_MS = 17.4;        // and one under this has room
const HAND_SCRIPT = 0.6;          // script over this share of the frame: the chip that draws is not what is slow
const HAND_GAIN = 0.95;           // a step down has to bring the time under this share of what it was ...
const HAND_FAST_FOR = 25000;      // ms of room before one step up is tried
const HAND_LOW_AT = 0.8;          // 'auto' at the start: cost on medium over this share of the budget picks low

const SCALE_MIN = 0.8;            // dynamic resolution never goes below 80 percent: under it the picture is plainly soft
const SCALE_STEP = 0.05;
const BUDGET_SHARE = 0.85;        // the frame aims for this share of the budget; the rest is the browser's
const SCALE_DOWN_AT = 1.08;       // cost over this times the aim: go down
const SCALE_UP_AT = 0.9;          // predicted cost of the next step under this times the aim: go up
const SCALE_HOLD_MS = 700;        // least time between two changes
const SCALE_UP_WAIT_MS = 2000;    // after going down, this long before trying to go up again
const LOAD_GRACE_MS = 4000;       // after a map is put up: shaders compile and textures upload, nothing is measured
const PROBE_SOON = 4;             // frames until the second look after one measurement over the line
const PROBE_EVERY = 30;           // frames between two cost measurements
const PROBE_SETTLE = 6;           // frames left alone after a size change
const CALIBRATE_MS = 1000;        // 'auto' measures this long
const CALIBRATE_SKIP = 8;         // first frames compile shaders; they do not count
const AUTO_HIGH_AT = 0.42;        // 'auto': cost on medium under this share of the budget picks high
const AUTO_LOW_AT = 1.25;         // and over this picks low
const DROP_AFTER = 2;             // measurements over budget at the lowest scale before 'auto' drops a tier
const FACE_FAR = 90;              // metres (spec: faces further away are not censored)
const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

// three.js leaves its 'dispose' listeners from before a lost context on everything made back then; a
// later resize would have them delete objects of the dead context, which raises GL errors. They are
// dropped here; three.js adds fresh ones when it sets a resource up again.
function forgetLostContext(targets) {
  for (const target of targets) {
    if (!target) continue;
    for (const part of [target, target.texture, target.depthTexture]) {
      if (part && part._listeners) delete part._listeners.dispose;
    }
  }
}

export function verticalFov(horizontalDeg, aspect) {
  return 2 * Math.atan(Math.tan(horizontalDeg * Math.PI / 360) / aspect) * 180 / Math.PI;
}

export function createEngine(canvas, opts) {
  const o = Object.assign({ tier: 'auto', pixelRatioCap: 2, dynamicRes: true, frameBudgetMs: 1000 / 60 }, opts || {});

  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance',
  });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // three.js would zero the counters on every render call; a frame here is many calls
  renderer.info.autoReset = false;

  const gl0 = renderer.getContext();
  const dbg = gl0.getExtension('WEBGL_debug_renderer_info');
  const gpu = dbg ? String(gl0.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  const software = SOFTWARE.test(gpu);

  const scene = new THREE.Scene();
  scene.name = 'world';
  const vmScene = new THREE.Scene();
  vmScene.name = 'viewmodel';
  // 120 degrees across at 16:9 (spec camera 13); the game owns the fov from here on
  const camera = new THREE.PerspectiveCamera(verticalFov(120, 16 / 9), 16 / 9, 0.05, 500);
  camera.rotation.order = 'YXZ';
  const vmCamera = new THREE.PerspectiveCamera(70, 16 / 9, 0.01, 10);
  vmCamera.rotation.order = 'YXZ';

  let tier = TIERS.includes(o.tier) ? o.tier : (software ? 'low' : 'medium');
  let row = ROWS[tier];
  let auto = o.tier === 'auto' || !TIERS.includes(o.tier);
  let calibrating = auto && !software;

  const post = createPost(renderer, { quality: row, width: canvas.width || 1, height: canvas.height || 1 });
  const sky = createSky(renderer, scene);
  const lights = createLighting(scene, renderer);
  lights.attachViewmodel(vmScene, vmCamera);
  lights.setQuality(row);
  sky.setQuality(row);
  post.setLook('bodycam');

  const stats = {
    fps: 0, ms: 0, msWorst: 0, calls: 0, triangles: 0, scale: 1, tier, width: 1, height: 1, costMs: 0,
    gpu, software, lost: false,
  };
  const listeners = [];

  // ---- size ----------------------------------------------------------------------------------------
  let cssW = canvas.clientWidth || canvas.width || 1;
  let cssH = canvas.clientHeight || canvas.height || 1;
  let dprSeen = 0;
  let scaleMax = 1;
  let scale = software && o.dynamicRes ? SCALE_MIN : 1;
  const bufSize = new THREE.Vector2();

  function applySize() {
    dprSeen = window.devicePixelRatio || 1;
    const ratio = Math.max(0.5, Math.min(dprSeen, row.pixelRatioCap, o.pixelRatioCap));
    const max = renderer.capabilities.maxTextureSize;
    renderer.setPixelRatio(Math.min(ratio, max / cssW, max / cssH));
    renderer.setSize(cssW, cssH, false);
    renderer.getDrawingBufferSize(bufSize);
    post.setSize(bufSize.x, bufSize.y, scale);
    const aspect = cssW / cssH;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    vmCamera.aspect = aspect;
    vmCamera.updateProjectionMatrix();
    stats.width = bufSize.x;
    stats.height = bufSize.y;
    stats.scale = scale;
    settle = PROBE_SETTLE;
  }

  function setSize(w, h) {
    const nw = Math.max(1, Math.floor(w) || 1);
    const nh = Math.max(1, Math.floor(h) || 1);
    if (nw === cssW && nh === cssH && dprSeen === (window.devicePixelRatio || 1)) return;
    cssW = nw;
    cssH = nh;
    applySize();
  }

  // ---- quality -------------------------------------------------------------------------------------
  function useTier(name) {
    tier = name;
    row = ROWS[name];
    stats.tier = name;
    post.setQuality(row);
    lights.setQuality(row);
    sky.setQuality(row);
    applySize();
    recent.length = 0;
    overCount = 0;
    for (const fn of listeners.slice()) fn(row, name);
  }

  function setQuality(name) {
    if (name === 'auto') {
      auto = true;
      calibrating = !software;
      calibrateStart = 0;
      calibrateFrames = 0;
      samples.length = 0;
      if (tier !== (software ? 'low' : 'medium')) useTier(software ? 'low' : 'medium');
      return;
    }
    if (!QUALITY[name]) {
      console.warn('engine: unknown quality tier "' + name + '"');
      return;
    }
    auto = false;
    calibrating = false;
    if (HANDHELD) changeScale(scaleMax, performance.now());
    if (name !== tier) useTier(name);
  }

  // ---- environment ---------------------------------------------------------------------------------
  let skyVersion = -1;
  let fogBaseY = 0;

  function syncEnvironment() {
    const st = sky.state;
    skyVersion = sky.version;
    post.setEnv({
      sunDir: st.sunDir, sunColor: st.sunLight, shaftAmount: st.shafts, fogColor: st.fog, fogSunColor: st.fogSun,
      fogDensity: st.env.fogDensity, fogBaseY, interior: st.interior, exposure: st.env.exposure * st.exposure,
      grade: st.env.grade,
    });
    post.resetExposure();
  }

  function setEnvironment(env, bounds) {
    if (bounds) fogBaseY = bounds.isBox3 ? bounds.min.y : bounds.min[1];
    graceUntil = performance.now() + LOAD_GRACE_MS;
    recent.length = 0;
    sky.apply(env);
    lights.apply(env, bounds);
    syncEnvironment();
  }

  // ---- cost of a frame -----------------------------------------------------------------------------
  // The time between frames says nothing once the display's refresh holds them back, and this build of
  // three.js keeps the GPU timer for itself. So now and then a frame is followed by reading one pixel
  // back, which waits for the GPU: the wait plus the frame's own script time is what the frame costs.
  const pixel = new Uint8Array(4);
  const samples = [];
  let frameNo = 0;
  let settle = PROBE_SETTLE;
  let probeAt = 0;
  let drained = false;
  const recent = [];
  let overCount = 0;
  let lastChange = 0;
  let lastDown = 0;
  let calibrateStart = 0;
  let calibrateFrames = 0;
  let graceUntil = 0;

  function waitForGpu() {
    const gl = renderer.getContext();
    renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  }

  function changeScale(next, now) {
    const s = HANDHELD ? next : Math.round(Math.min(scaleMax, Math.max(SCALE_MIN, next)) / SCALE_STEP) * SCALE_STEP;
    if (Math.abs(s - scale) < 1e-6) return;
    // what was measured belongs to the old size
    recent.length = 0;
    scale = s;
    renderer.getDrawingBufferSize(bufSize);
    post.setSize(bufSize.x, bufSize.y, scale);
    stats.scale = scale;
    settle = PROBE_SETTLE;
    lastChange = now;
  }

  function finishCalibration() {
    calibrating = false;
    if (!samples.length) return;
    samples.sort((a, b) => a - b);
    const cost = samples[samples.length >> 1];
    stats.costMs = cost;
    if (cost <= o.frameBudgetMs * AUTO_HIGH_AT) useTier('high');
    else if (cost >= o.frameBudgetMs * (HANDHELD ? HAND_LOW_AT : AUTO_LOW_AT)) useTier('low');
    samples.length = 0;
  }

  // ---- a phone: the picture follows the frame rate ----
  const hand = { last: 0, busy: 0, times: new Float32Array(HAND_WINDOW), n: 0, skipTo: 0, at: -1, before: 0, from: -1, poor: 0, fastFrom: 0, tries: 0, floor: false };
  const sorted = new Float32Array(HAND_WINDOW);
  function handStep(i, now) {
    hand.at = i;
    const [name, s] = HAND_STEPS[i];
    if (name !== tier) useTier(name);
    changeScale(Math.min(scaleMax, s), now);
    hand.n = 0;
    hand.busy = 0;
    hand.skipTo = now + 900;
    hand.fastFrom = 0;
  }
  function govern(now) {
    const ms = now - hand.last;
    hand.last = now;
    if (!auto || !o.dynamicRes || now < graceUntil || now < hand.skipTo || ms > 250 || ms <= 0) { if (ms > 250) { hand.n = 0; hand.busy = 0; } return; }
    // how much of the frame is script: the browser's frame clock against the time now, with the picture handed over
    hand.busy += Math.min(ms, Math.max(0, performance.now() - ((document.timeline && document.timeline.currentTime) || now)));
    hand.times[hand.n++] = ms;
    if (hand.n < HAND_WINDOW) return;
    const busy = hand.busy / hand.n;
    hand.n = 0;
    hand.busy = 0;
    sorted.set(hand.times);
    sorted.sort();
    const mid = sorted[HAND_WINDOW >> 1];
    stats.costMs = mid;
    if (hand.at < 0) hand.at = Math.max(0, HAND_STEPS.findIndex((x) => x[0] === (tier === 'ultra' ? 'high' : tier)));
    if (hand.before) {
      // was the last step down worth it? A phone held to 30 by its battery saver, or one whose script is the slow
      // part, gains nothing: after two such steps it gets its picture back and is left alone.
      if (mid > hand.before * HAND_GAIN) hand.poor++; else { hand.poor = 0; hand.from = hand.at; }
      hand.before = 0;
      if (hand.poor >= 2) { hand.floor = true; hand.poor = 0; handStep(hand.from, now); return; }
    }
    if (mid > HAND_SLOW_MS) {
      hand.fastFrom = 0;
      // the script alone fills the frame: fewer pixels would only make it ugly, not fast. (The next tier is lighter for both.)
      if (busy > mid * HAND_SCRIPT && (hand.at >= HAND_STEPS.length - 3 || HAND_STEPS[hand.at + 1][0] === tier)) {
        const next = HAND_STEPS.findIndex((x, i) => i > hand.at && x[0] !== tier);
        if (next > 0) handStep(next, now);
        return;
      }
      if (hand.floor || hand.at >= HAND_STEPS.length - 1) return;
      if (hand.poor === 0) hand.from = hand.at;
      hand.before = mid;
      handStep(hand.at + 1, now);
    } else if (mid < HAND_FAST_MS && hand.at > 0 && hand.tries < 2) {
      if (!hand.fastFrom) hand.fastFrom = now;
      else if (now - hand.fastFrom > HAND_FAST_FOR * (1 + hand.tries * 2)) { hand.tries++; handStep(hand.at - 1, now); }
    } else hand.fastFrom = 0;
  }

  function measure(t0, now) {
    if (calibrating) {
      // every frame is measured for the first second; the tier is picked from the middle value
      if (!calibrateStart) calibrateStart = now;
      waitForGpu();
      calibrateFrames++;
      if (calibrateFrames > CALIBRATE_SKIP) samples.push(performance.now() - t0);
      const elapsed = performance.now() - calibrateStart;
      if ((elapsed >= CALIBRATE_MS && samples.length >= 3) || elapsed >= CALIBRATE_MS * 4) finishCalibration();
      return;
    }
    if (HANDHELD) { govern(now); return; }
    // software GL sits at the lowest tier and scale whatever is measured; waiting on it only costs time
    if (software || (!o.dynamicRes && !auto)) return;
    // the frames of a map being put up say nothing about the frames of play
    if (now < graceUntil) return;
    if (settle > 0) {
      settle--;
      probeAt = frameNo + 2;
      drained = false;
      return;
    }
    if (frameNo < probeAt) return;
    waitForGpu();
    if (!drained) {
      // the first wait also pays for frames still queued; the one after it measures a single frame
      drained = true;
      return;
    }
    drained = false;
    probeAt = frameNo + PROBE_EVERY;
    recent.push(performance.now() - t0);
    if (recent.length > 3) recent.shift();
    const n = recent.length;
    const last = recent[n - 1];
    // One slow frame is the machine doing something else. Going down takes two in a row over the
    // line, going up three in a row under it: the lower of two and the highest of three decide.
    const low2 = n >= 2 ? Math.min(last, recent[n - 2]) : 0;
    const high3 = n >= 3 ? Math.max(recent[0], recent[1], recent[2]) : Infinity;
    stats.costMs = n >= 3 ? recent.slice().sort((a, b) => a - b)[1] : last;
    const aim = o.frameBudgetMs * BUDGET_SHARE;
    const over = aim * SCALE_DOWN_AT;
    if (last > over && n < 2) probeAt = frameNo + PROBE_SOON;

    if (o.dynamicRes && now - lastChange >= SCALE_HOLD_MS) {
      if (low2 > over && scale > SCALE_MIN + 1e-6) {
        // straight to the scale that should fit, at least one step
        const fit = scale * Math.sqrt(aim / low2);
        changeScale(Math.min(scale - SCALE_STEP, Math.floor(fit / SCALE_STEP) * SCALE_STEP), now);
        lastDown = now;
      } else if (scale < scaleMax - 1e-6 && now - lastDown >= SCALE_UP_WAIT_MS) {
        const up = scale + SCALE_STEP;
        if (high3 * (up * up) / (scale * scale) < aim * SCALE_UP_AT) changeScale(up, now);
      }
    }
    if (auto) {
      const stuck = (!o.dynamicRes || scale <= SCALE_MIN + 1e-6) && low2 > over * 1.2;
      overCount = stuck ? overCount + 1 : 0;
      const at = TIERS.indexOf(tier);
      if (overCount >= DROP_AFTER && at > 0) useTier(TIERS[at - 1]);
    }
  }

  function setScale(s) {
    scaleMax = Math.round(Math.min(1, Math.max(SCALE_MIN, s || 1)) / SCALE_STEP) * SCALE_STEP;
    if (scale > scaleMax || !o.dynamicRes) changeScale(scaleMax, performance.now());
  }

  // ---- context loss --------------------------------------------------------------------------------
  let lost = false;
  let rebuild = false;
  function onLost(event) {
    event.preventDefault();
    lost = true;
    stats.lost = true;
  }
  function onRestored() {
    lost = false;
    stats.lost = false;
    // textures drawn on the GPU are gone; they are made again at the start of the next frame
    rebuild = true;
  }
  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  // ---- the frame -----------------------------------------------------------------------------------
  const times = [];
  const clearColor = new THREE.Color();
  const black = new THREE.Color(0, 0, 0);
  let lastFrame = 0;
  let clock = 0;

  function vmHasContent() {
    const c = vmScene.children;
    for (let i = 0; i < c.length; i++) if (c[i].visible && !c[i].isLight) return true;
    return false;
  }

  function render(dt, frame) {
    if (lost || renderer.getContext().isContextLost()) return;
    const f = frame || {};
    const step = Math.min(Math.max(dt || 0, 0), 0.25);
    const t0 = performance.now();

    // frame time over the last second
    if (lastFrame && t0 - lastFrame < 1000) {
      times.push(t0, t0 - lastFrame);
      while (times.length && t0 - times[0] > 1000) times.splice(0, 2);
      let sum = 0;
      let worst = 0;
      for (let i = 1; i < times.length; i += 2) {
        sum += times[i];
        if (times[i] > worst) worst = times[i];
      }
      const n = times.length / 2;
      stats.ms = n ? sum / n : 0;
      stats.msWorst = worst;
      stats.fps = sum > 0 ? 1000 * n / sum : 0;
    }
    lastFrame = t0;
    frameNo++;

    if (rebuild) {
      rebuild = false;
      forgetLostContext(post.targets().concat(sky.targets(), [lights.sun.shadow.map]));
      sky.rebuild();
      lights.forget();
      post.resetExposure();
    }
    if ((window.devicePixelRatio || 1) !== dprSeen) applySize();

    clock = f.time !== undefined ? f.time : clock + step;
    camera.updateMatrixWorld();
    vmCamera.updateMatrixWorld();
    sky.update(step);
    lights.update(step, camera);
    if (lights.staticDirty) lights.drawStatic(camera);
    if (sky.version !== skyVersion) syncEnvironment();

    const info = renderer.info;
    info.reset();
    const autoClear = renderer.autoClear;
    const clearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(clearColor);
    renderer.autoClear = false;
    renderer.setClearColor(black, 1);
    renderer.setRenderTarget(post.sceneTarget);
    renderer.clear(true, true, false);
    // the soldiers' shadows every other frame on a phone; the ground under them does not tell
    if (HANDHELD) renderer.shadowMap.autoUpdate = (frameNo & 1) === 0 || !!f.cut || !lights.staticKept;
    renderer.render(scene, camera);
    if (HANDHELD) renderer.shadowMap.autoUpdate = true;
    if (f.viewmodel !== false && vmHasContent()) {
      const gl = renderer.getContext();
      gl.depthRange(0, VM_DEPTH_SPLIT);
      renderer.render(vmScene, vmCamera);
      gl.depthRange(0, 1);
    }
    stats.calls = info.render.calls;
    stats.triangles = info.render.triangles;

    renderer.setRenderTarget(null);
    post.render({
      camera, vmCamera, target: null, dt: step, time: clock, look: f.look, exposureBias: f.exposureBias,
      hurt: f.hurt, hurtDir: f.hurtDir, flash: f.flash, fade: f.fade, aim: f.aim, sprint: f.sprint, scoped: f.scoped, faces: f.faces,
      cut: f.cut, glitch: f.glitch,
    });
    renderer.setClearColor(clearColor, clearAlpha);
    renderer.autoClear = autoClear;

    measure(t0, t0);
  }

  // ---- helpers for the game ------------------------------------------------------------------------
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const up = new THREE.Vector3();

  // Spec 3: a face is covered by a box as tall as 15 cm at its distance, times 1.2, in squares of a
  // sixth of the box and never under 4 pixels.
  function faceBox(position, out) {
    p0.copy(position).applyMatrix4(camera.matrixWorldInverse);
    if (p0.z > -0.1 || p0.z < -FACE_FAR) return null;
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    p1.copy(position).addScaledVector(up, 0.15).project(camera);
    p0.copy(position).project(camera);
    if (Math.abs(p0.x) > 1.2 || Math.abs(p0.y) > 1.2) return null;
    const half = Math.abs(p1.y - p0.y) * 0.5 * 1.2;
    const box = out || [0, 0, 0, 0];
    box[0] = p0.x * 0.5 + 0.5;
    box[1] = p0.y * 0.5 + 0.5;
    box[2] = half;
    box[3] = Math.max(half * 2 / 6, 4 / stats.height);
    return box;
  }

  applySize();
  setEnvironment(null, null);

  return {
    renderer,
    scene,
    camera,
    vmScene,
    vmCamera,
    post,
    sky,
    lights,
    stats,
    get quality() { return row; },
    get calibrating() { return calibrating; },
    setQuality,
    onQuality(fn) {
      listeners.push(fn);
      return () => {
        const i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
    setSize,
    setScale,
    setEnvironment,
    render,
    faceBox,
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost, false);
      canvas.removeEventListener('webglcontextrestored', onRestored, false);
      listeners.length = 0;
      // a frame loop that is still running must not make three.js build the freed targets again
      lost = true;
      lights.dispose();
      sky.dispose();
      post.dispose();
      renderer.dispose();
    },
  };
}

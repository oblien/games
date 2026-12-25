// Everything you see. One ViewState (net/client.js) goes in per frame, nothing comes back except the camera pose and screen positions.
// Renderer, light, quality levels, last pass and device trouble (lost context, resize) live here, the places in ./world/.
import * as THREE from 'three';
import { createQuality } from '../../../../shared/gfx.js';
import { createScenery } from './world/index.js';
import { paintLight } from './world/look.js';
import { createPost } from './world/post.js';
import { createActors } from './actors/index.js';
import { createCamera } from './camera.js';
import { createEffects } from './fx/index.js';

/** Index = settings.tier. pixels: part of the pixel budget below. */
const LEVELS = [{ name: 'low', pixels: 0.55 }, { name: 'medium', pixels: 1 }, { name: 'high', pixels: 1 }];
const PIXELS = { phone: 1.0e6, desktop: 2.1e6 };

/**
 * @param {HTMLElement} root
 * @param {{assets:any, reducedMotion?:boolean}} options assets: createAssets() from shared/assets.js, paths relative to ./assets/
 * @returns {import('../types.js').View}
 */
export function createView(root, { assets, reducedMotion = false } = {}) {
  const phone = matchMedia('(pointer: coarse)').matches;
  paintLight({ phone });
  // Desktop draws into a picture of its own first, so the screen itself needs no multisampling there.
  const renderer = new THREE.WebGLRenderer({ antialias: phone, powerPreference: 'high-performance', stencil: false }), canvas = renderer.domElement, gl = renderer.getContext();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = phone ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.info.autoReset = false;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  root.prepend(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(74, 1, 0.08, 400);
  scene.add(camera);
  const debug = gl.getExtension('WEBGL_debug_renderer_info'), software = /swiftshader|llvmpipe|software|basic render/i.test(debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : '');
  const settings = { phone, tier: phone ? 1 : 2, reducedMotion }, post = phone ? null : createPost(renderer);

  let width = 1, height = 1, pixels = 1, dirty = true, lost = false, label = null, last = 0, sample = () => {}, shown = null, loading = null, begun = () => {};
  const point = new THREE.Vector3(), counts = { calls: 0, triangles: 0 };

  /** Compile everything below `node` for the target it will be drawn into, without stopping the frame loop. */
  async function warm(node) {
    if (lost) return;
    const target = renderer.getRenderTarget();
    renderer.setRenderTarget(post?.target ?? null);
    const job = renderer.compileAsync(node, camera, node === scene ? null : scene);
    renderer.setRenderTarget(target);
    await Promise.race([job.catch(() => {}), new Promise((done) => setTimeout(done, 5000))]);
  }
  /** @type {import('../types.js').ViewContext} */
  const ctx = { THREE, renderer, scene, camera, assets, settings, warm, head: () => false, bow: () => false, burst: () => {}, shake: () => {}, punch: () => {} };
  const quality = createQuality({
    phone, software, frame: (fn) => { sample = fn; return () => { sample = () => {}; }; }, setPixelScale: (v) => { pixels = v; dirty = true; },
    showFps(on) {
      if (!on) return void (label?.remove(), (label = null));
      if (label) return;
      label = document.createElement('div');
      label.style.cssText = 'position:absolute;left:8px;bottom:6px;font:600 12px system-ui;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;z-index:9';
      root.append(label);
    },
  }, { levels: LEVELS, start: globalThis.__QA__ ? (phone ? 1 : 2) : undefined });
  const scenery = createScenery(ctx), actors = createActors(ctx), rig = createCamera(ctx), effects = createEffects(ctx);
  ctx.head = actors.head;
  ctx.bow = actors.bow;
  ctx.burst = effects.burst;
  ctx.shake = rig.shake;
  ctx.punch = rig.punch;
  quality.onChange((_, index) => {
    settings.tier = /** @type {0|1|2} */ (phone ? Math.min(1, index) : index);
    post?.setup(settings.tier);
    scenery.quality();
  });

  /** Measure at once, touch the canvas only right before the next picture: setting its size clears it. */
  function resize() {
    width = root.clientWidth || innerWidth;
    height = root.clientHeight || innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  function applySize() {
    dirty = false;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(((phone ? PIXELS.phone : PIXELS.desktop) * pixels) / (width * height))));
    renderer.setSize(width, height, false);
    post?.fit();
  }
  const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  watcher?.observe(root);
  addEventListener('resize', resize);
  resize();

  // three.js uploads everything again after a lost context, except what only ever lived on the graphics card.
  const onLost = (e) => { e.preventDefault(); lost = true; };
  const onBack = () => { lost = false; dirty = true; scenery.restore(); quality.hold(3); };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);

  let beat = 0, seen = 0;
  const first = new Promise((done) => { begun = done; });
  return {
    canvas,
    camera,
    scene,
    get eye() { return rig.eye; },
    /** Id of the map on screen, null while the first one loads. */
    get place() { return shown?.id ?? null; },
    /** Characters are loaded and the first map can be drawn. */
    ready: Promise.all([actors.ready, first]).then(() => {}),
    /** Draw one frame. */
    render(view, dt) {
      const now = performance.now(), raw = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      sample(dt, 0, raw);
      if (label && ++seen && now - beat > 500) { label.textContent = Math.round((seen * 1000) / (now - beat)) + ' fps, ' + quality.name; beat = now; seen = 0; }
      if (view.map !== shown && !loading) {
        const map = view.map;
        quality.hold(2);
        loading = Promise.resolve(scenery.show(map)).then(() => { shown = map; loading = null; begun(); }, (e) => { loading = null; shown = map; begun(); console.error(e); });
      }
      if (lost) return;
      if (dirty) applySize();
      rig.update(view, dt);
      actors.update(view, dt);
      effects.update(view, dt);
      scenery.update(view, dt);
      renderer.info.reset();
      if (post) post.render(scene, camera);
      else renderer.render(scene, camera);
      counts.calls = renderer.info.render.calls;
      counts.triangles = renderer.info.render.triangles;
    },
    /** World point to CSS pixels inside root. behind: it is behind the camera. */
    project(x, y, z) {
      point.set(x, y, z).project(camera);
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height, behind: point.z > 1 };
    },
    head: (slot, out) => actors.head(slot, out),
    resize,
    /** Prepare a map in the background while something else is on screen (Festival). */
    prepare: (map) => scenery.prepare(map),
    handlers: quality.handlers,
    /** Of the last frame, shadows and last pass included. */
    stats: () => ({ ...counts, programs: renderer.info.programs?.length ?? 0, tier: settings.tier, width: canvas.width, height: canvas.height }),
    dispose() {
      watcher?.disconnect();
      removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onBack);
      quality.dispose();
      effects.dispose();
      actors.dispose();
      scenery.dispose();
      post?.dispose();
      renderer.dispose();
      label?.remove();
      canvas.remove();
    },
  };
}

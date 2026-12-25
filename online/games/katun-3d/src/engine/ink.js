// The renderer of the painted look: one still shadow map for the landscape, one small moving one for the living,
// the scene, glow and light shafts at quarter size, and a final print pass (edges, contact shade, grade, paper).
// Based on the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import {
  DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, Object3D, OrthographicCamera,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { GroundMask } from './mask.js';
import { MATERIALS, PRINT_FRAG, RIG_DEPTH_FRAG, RIG_DEPTH_VERT, SCATTER_FRAG, SCREEN_VERT, SKY_FRAG, WORLD_FRAG, WORLD_VERT } from './shaders.js';
import { paperTexture, reliefTexture } from './textures.js';

const NEAR = 0.3, FAR = 420;

function depthTarget(size, compare = false) {
  const target = new WebGLRenderTarget(size, size, { magFilter: LinearFilter, minFilter: LinearFilter });
  target.depthTexture = new DepthTexture(size, size);
  if (compare) {
    target.depthTexture.compareFunction = LessEqualCompare;
    target.depthTexture.magFilter = target.depthTexture.minFilter = LinearFilter;
  }
  return target;
}
function screen(fragmentShader, uniforms) {
  const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms, vertexShader: SCREEN_VERT, fragmentShader, depthTest: false, depthWrite: false }));
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * Layers, by how they get their shadow. Put every mesh into exactly one:
 *   env    ground, water, far forest, grass: receives shadows, casts none
 *   props  houses, trees, fences, rocks: cast into the still shadow map. Call ink.touch() after changing anything here
 *   cast   things that move and cast (caravan, rolling wheels, items): drawn into the small moving map every frame
 *   rigs   rig batches (actors/rig-batch.js): cast like `cast`, mesh.userData.depth is their shadow material
 *   air    smoke, rain, light flakes, labels in the world: no shadows, drawn last
 * @param {{phone?:boolean, pixels?:number}} [options] pixels: pixel budget at quality 1
 */
export function createInk({ phone = false, pixels = phone ? 1.25e6 : 2.5e6 } = {}) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, stencil: false, powerPreference: 'high-performance' });
  if (!context) throw Error('no_webgl');
  const gpu = new WebGLRenderer({ canvas, context, antialias: false, alpha: false, stencil: false });
  gpu.autoClear = false;
  gpu.info.autoReset = false;

  const camera = new PerspectiveCamera(34, 1, NEAR, FAR);
  const scene = new Scene(), env = new Object3D(), air = new Object3D(), props = new Scene(), cast = new Scene(), rigs = new Scene();
  scene.add(env);
  const airScene = new Scene();
  airScene.add(air);
  const ground = new GroundMask();
  let still = depthTarget(phone ? 1024 : 2048, true), moving = depthTarget(1024, true);
  const picture = depthTarget(32), scatter = new WebGLRenderTarget(16, 16, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false });
  const sunCam = new OrthographicCamera(-46, 46, 46, -46, 0.5, 192), nearCam = new OrthographicCamera(-20, 20, 20, -20, 0.1, 152);

  /** Shared by all materials. The scenery sets light, colours and elements here (see world/light.js). */
  const uniforms = {
    wash: { value: ground.map }, paper: { value: paperTexture() }, relief: { value: reliefTexture() },
    lightDir: { value: new Vector3(-0.67, 0.94, 0.36).normalize() }, sunDir: { value: new Vector3(0.23, 0.21, -1).normalize() },
    keyColor: { value: new Vector3(1.31, 1.075, 0.76) }, skyColor: { value: new Vector3(0.35, 0.47, 0.625) }, bounceColor: { value: new Vector3(0.205, 0.135, 0.115) },
    haze: { value: new Vector3(0.702, 0.865, 0.943) }, fogFalloff: { value: 0.0066 }, cloud: { value: 0 }, dusk: { value: 0 }, breeze: { value: 0 }, solarRadius: { value: 0.063 },
    grassA: { value: new Vector3(0.5, 0.65, 0.31) }, grassB: { value: new Vector3(0.66, 0.77, 0.35) }, snow: { value: 0 },
    // the season before, and how far east the new one has come (world/light.js)
    grassA0: { value: new Vector3(0.5, 0.65, 0.31) }, grassB0: { value: new Vector3(0.66, 0.77, 0.35) }, snow0: { value: 0 }, turnX: { value: 999 },
    foliageA: { value: new Vector3(0.45, 0.6, 0.25) }, foliageB: { value: new Vector3(0.62, 0.7, 0.3) },
    // weather, water and everything that moves the grass (world/world.js, world/grass.js)
    stormX: { value: 999 }, wet: { value: 0 }, flash: { value: 0 }, wind: { value: new Vector4(-99, 0, 0, 0) }, rings: { value: Array.from({ length: 4 }, () => new Vector4()) },
    clover: { value: Array.from({ length: 3 }, () => new Vector3()) }, cloverOn: { value: 0 }, waterY: { value: -0.26 }, flood: { value: 0 }, muddy: { value: 0 }, ice: { value: 0 },
    landMap: { value: null }, treadMap: { value: null }, peek: { value: new Vector4() },
    road: { value: Array.from({ length: 8 }, () => new Vector2(0, 999)) }, fires: { value: Array.from({ length: 6 }, () => new Vector4()) },
    lightSpace: { value: new Matrix4() }, actorsSpace: { value: new Matrix4() }, shadowMap3D: { value: still.depthTexture }, movingMap: { value: moving.depthTexture }, shadowTexel: { value: 1 / still.width },
    elapsed: { value: 0 }, planningRange: { value: 25 },
    orientation: { value: camera.matrixWorld }, unproject: { value: camera.projectionMatrixInverse }, scattering: { value: scatter.texture }, sceneColor: { value: picture.texture }, sceneDepth: { value: picture.depthTexture },
    stepPixel: { value: new Vector2() }, nearClip: { value: NEAR }, farClip: { value: FAR }, lineWidth: { value: 1.1 },
  };
  const material = (kind, more = {}) =>
    new ShaderMaterial({
      side: DoubleSide, transparent: kind === 'contact' || kind === 'smoke', depthWrite: kind !== 'contact' && kind !== 'smoke', forceSinglePass: true,
      vertexShader: WORLD_VERT, fragmentShader: WORLD_FRAG, ...more, uniforms: { ...uniforms, ...more.uniforms }, defines: { [kind.toUpperCase()]: 1, ...more.defines },
    });
  /** @type {Record<string, ShaderMaterial>} stone earth mountain stream leaf flat actor contact smoke woodland */
  const mat = Object.fromEntries(MATERIALS.map((kind) => [kind, material(kind)]));
  const depth = new MeshBasicMaterial({ side: DoubleSide });
  const sky = screen(SKY_FRAG, uniforms), glow = screen(SCATTER_FRAG, uniforms), print = screen(PRINT_FRAG, uniforms);
  sky.material.depthTest = true;
  sky.renderOrder = 800;
  scene.add(sky);

  let width = 0, height = 0, scale = 1, ratio = 1, needsStill = true, count = 0;
  let shadows = true, post = true, bloom = true, every = 1;
  const sampled = [], lastSun = new Vector3(), aim = new Vector3();
  const nowhere = new Matrix4().makeTranslation(9, 9, 9);
  const focus = new Vector3();
  let reach = 20;

  function resize() {
    if (!(width > 0 && height > 0)) return;
    const next = Math.max(0.55, Math.min(devicePixelRatio, 2, Math.sqrt((pixels * scale) / (width * height))));
    ratio = next;
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    gpu.setSize(w, h, false);
    picture.setSize(w, h);
    scatter.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    uniforms.stepPixel.value.set(1 / w, 1 / h);
    uniforms.lineWidth.value = Math.max(1, Math.min(2.1, h * 0.00115));
  }
  function shadowTo(target, light, scenes) {
    gpu.setRenderTarget(target);
    gpu.clear();
    for (const s of scenes) {
      if (s === rigs) {
        for (const m of rigs.children) [m.material, m.userData.paint] = [m.userData.depth, m.material];
        gpu.render(rigs, light);
        for (const m of rigs.children) m.material = m.userData.paint;
      } else {
        s.overrideMaterial = depth;
        gpu.render(s, light);
        s.overrideMaterial = null;
      }
    }
  }
  /** @param {number} time seconds, drives wind, water and flicker @param {number} [raw] real seconds since the last frame, for the quality steps */
  function render(time, raw = 0) {
    uniforms.elapsed.value = time;
    count++;
    camera.updateMatrixWorld();
    gpu.info.reset();
    if (shadows) {
      const sun = uniforms.lightDir.value;
      // The still map is drawn again when the sun has moved by about half a degree.
      if (needsStill || lastSun.angleTo(sun) > 0.009) {
        needsStill = false;
        lastSun.copy(sun);
        sunCam.position.copy(sun).multiplyScalar(81);
        sunCam.lookAt(0, 0, 0);
        sunCam.updateMatrixWorld();
        uniforms.lightSpace.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
        shadowTo(still, sunCam, [props]);
      }
      if (count % every === 0) {
        aim.set(Math.round(focus.x * 8) / 8, focus.y, Math.round(focus.z * 8) / 8);
        nearCam.position.copy(sun).multiplyScalar(77).add(aim);
        nearCam.lookAt(aim);
        nearCam.updateMatrixWorld();
        uniforms.actorsSpace.value.multiplyMatrices(nearCam.projectionMatrix, nearCam.matrixWorldInverse);
        shadowTo(moving, nearCam, [cast, rigs]);
      }
    }
    gpu.setRenderTarget(post ? picture : null);
    gpu.clear();
    gpu.render(scene, camera);
    gpu.render(props, camera);
    gpu.render(cast, camera);
    gpu.render(rigs, camera);
    gpu.render(airScene, camera);
    if (post) {
      if (bloom) {
        gpu.setRenderTarget(scatter);
        gpu.render(glow, camera);
      }
      gpu.setRenderTarget(null);
      gpu.render(print, camera);
    }
    for (const fn of sampled) fn(0, 0, raw);
  }

  const ink = {
    canvas, camera, gpu, uniforms, ground, mat, env, props, cast, rigs, air, phone,
    /** Software WebGL is only seen in tests and very old machines. Start low there. */
    software: /swiftshader|llvmpipe|software/i.test(context.getParameter(context.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER) ?? ''),
    /** A material of the painted look with extra uniforms or defines, for example { defines: { RIG: 1 }, uniforms: { rigMap } } */
    material,
    rigDepth: (more) => new ShaderMaterial({ side: DoubleSide, vertexShader: RIG_DEPTH_VERT, fragmentShader: RIG_DEPTH_FRAG, defines: { RIG: 1 }, ...more }),
    /** Size of the canvas in CSS pixels */
    fit(w, h) {
      if (w === width && h === height) return;
      width = w;
      height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      resize();
    },
    /** Middle and half width of the moving shadow map: the part of the world the camera sees */
    shadeAround(x, y, z, half = 20) {
      focus.set(x, y, z);
      if (half !== reach) {
        reach = half;
        Object.assign(nearCam, { left: -half, right: half, top: half, bottom: -half });
        nearCam.updateProjectionMatrix();
      }
    },
    /** Redraw the still shadow map: after adding, moving or removing anything in `props` */
    touch() {
      needsStill = true;
    },
    render,
    get size() {
      return { width, height, ratio };
    },
    // ---- what shared/gfx.js createQuality() needs
    setPixelScale(v) {
      scale = v;
      resize();
    },
    showFps() {},
    frame(fn) {
      sampled.push(fn);
      return () => sampled.splice(sampled.indexOf(fn) >>> 0, 1);
    },
    /** One of QUALITY_LEVELS in shared/gfx.js */
    quality(q) {
      const size = q.shadows ? Math.min(q.shadows, phone ? 1024 : 2048) : 0;
      if (size && size !== still.width) {
        still.dispose();
        still.depthTexture.dispose();
        still = depthTarget(size, true);
        uniforms.shadowMap3D.value = still.depthTexture;
        uniforms.shadowTexel.value = 1 / size;
      }
      shadows = size > 0;
      if (!shadows) {
        uniforms.lightSpace.value.copy(nowhere);
        uniforms.actorsSpace.value.copy(nowhere);
      }
      every = q.shadowEvery ?? 1;
      post = q.post !== false;
      bloom = post && q.bloom !== false && !(phone && (q.scatter ?? 1) < 1);
      needsStill = true;
    },
    dispose() {
      gpu.dispose();
      canvas.remove();
    },
  };
  canvas.addEventListener('webglcontextrestored', () => (needsStill = true));
  return ink;
}
/** @typedef {ReturnType<typeof createInk>} Ink */

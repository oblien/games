// lighting.js: the light rig. One directional sun whose shadow box is fitted to the map (or follows
// the camera in whole shadow texels when the map is too large for the shadow map), sky light from the
// environment map with a hemisphere term on top, and a small pool of short point lights for muzzle
// flashes. The first-person scene gets a copy of the rig turned into its own space, and reads the
// world's shadow map, so the gun goes dark under a roof.
//
// Exported API
//   createLighting(scene, renderer) -> lights
//     lights.apply(env, bounds)        env: mkMap().env; bounds: { min: [x, y, z], max: [x, y, z] } or a Box3.
//                                      env.interior true (or env.sky 'none'): no sun, no sun shadows.
//     lights.sun                       the DirectionalLight (colour holds colour times power; intensity stays 1)
//     lights.hemi                      the HemisphereLight
//     lights.flash(pos, power)         pos: Vector3 or [x, y, z] in the world; power 1 = a rifle shot. No shadows.
//     lights.key(pos, power)           a flash light held on at pos until key(null) (the end-of-round line-up)
//     lights.update(dt, camera)        fades flashes, moves the shadow box, keeps the first-person rig in step
//     lights.setQuality(q)             q: { shadowMap: size in texels or 0 for none, flashLights: pool size }
//     lights.attachViewmodel(vmScene, vmCamera)   lights that scene like the world at the eye
//     lights.shadowInfo                { mode: 'fit' | 'follow' | 'off', texel: metres, width, height, depth }
//     lights.setStatic(group | null)   phones and tablets: what stands in this group never moves. Its shadow is drawn
//                                      once and kept; each frame it is copied into the shadow map and only what
//                                      moves is drawn over it. Nothing on a desktop.
//     lights.staticChanged()           something in that group moved after all: draw it again
//     lights.staticDirty, drawStatic(camera), forget()   for the engine: draw the kept shadow; the context was lost
//     lights.dispose()
//
// Shadow casters should be closed meshes with one-sided materials: three.js then draws their far faces
// into the shadow map, which is what keeps lit faces free of acne with the small biases used here.
// First-person meshes that should darken under cover need receiveShadow = true.

import { THREE } from '../three.js';
import { skyColors } from './sky.js';
import { HANDHELD } from './device.js';

const SHADOW_TEXEL = 0.05;        // metres one shadow texel may cover before the box stops fitting the whole map
const SHADOW_MIN_WINDOW = 60;     // metres; the box that follows the camera is never smaller
const SHADOW_MARGIN = 2;          // metres added round the map so casters on its edge are whole
const SHADOW_BIAS = 0.012;        // metres toward the light; enough for two-sided sheets facing the sun
const SHADOW_NORMAL_BIAS = 0.6;   // texels along the surface normal; more lifts shadows off small things
const SHADOW_AHEAD = 0.3;         // the following box sits this share of its size ahead of the camera
const VM_SHADOW_LIFT = 1.2;       // metres toward the sun: the gun reads the shadow map above the player's own body
const FLASH_LIFE = 0.06;          // seconds
const FLASH_CANDELA = 26;         // at power 1
const FLASH_RANGE = 14;           // metres
const FLASH_COLOR = 0xffc27a;
const DEFAULT_BOUNDS = { min: [-60, 0, -60], max: [60, 20, 60] };

export function createLighting(scene, renderer) {
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.name = 'sun';
  sun.castShadow = true;
  scene.add(sun);
  scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1);
  hemi.name = 'skyFill';
  scene.add(hemi);

  const quality = { shadowMap: 2048, flashLights: 2 };
  const sunDir = new THREE.Vector3(0.35, 0.82, 0.45).normalize();
  const box = new THREE.Box3();
  const shadowInfo = { mode: 'off', texel: 0, width: 0, height: 0, depth: 0 };
  let state = null;
  let sunOn = false;

  // the shadow box in the light's own axes
  const axisX = new THREE.Vector3();
  const axisY = new THREE.Vector3();
  const lo = new THREE.Vector3();
  const hi = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  let follow = false;
  let followSize = 0;

  // ---- muzzle flashes: the lights always exist, so the shaders never change while playing ----
  const flashes = [];
  function makeFlashes() {
    while (flashes.length > quality.flashLights) {
      const f = flashes.pop();
      scene.remove(f.light);
      if (f.vmLight) f.vmLight.parent.remove(f.vmLight);
    }
    while (flashes.length < quality.flashLights) {
      const light = new THREE.PointLight(FLASH_COLOR, 0, FLASH_RANGE, 2);
      light.name = 'flash';
      scene.add(light);
      const f = { light, vmLight: null, life: 0, peak: 0 };
      if (vm) {
        f.vmLight = new THREE.PointLight(FLASH_COLOR, 0, FLASH_RANGE, 2);
        vm.scene.add(f.vmLight);
      }
      flashes.push(f);
    }
  }

  // ---- the first-person scene's copy of the rig ----
  let vm = null;
  const qWorldToVm = new THREE.Quaternion();
  const qTmp = new THREE.Quaternion();
  const mWorldToVm = new THREE.Matrix4();
  const mVmToWorld = new THREE.Matrix4();
  const mTmp = new THREE.Matrix4();

  function attachViewmodel(vmScene, vmCamera) {
    const vmSun = new THREE.DirectionalLight(0xffffff, 1);
    vmSun.name = 'sun';
    // it never draws a shadow map of its own: it borrows the world's
    vmSun.shadow.autoUpdate = false;
    vmSun.shadow.needsUpdate = false;
    const vmHemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1);
    vmScene.add(vmSun);
    vmScene.add(vmSun.target);
    vmScene.add(vmHemi);
    vm = { scene: vmScene, camera: vmCamera, sun: vmSun, hemi: vmHemi };
    for (const f of flashes) {
      f.vmLight = new THREE.PointLight(FLASH_COLOR, 0, FLASH_RANGE, 2);
      vmScene.add(f.vmLight);
    }
    syncVmStatic();
  }

  function syncVmStatic() {
    if (!vm) return;
    vm.sun.color.copy(sun.color);
    vm.sun.visible = sun.visible;
    vm.hemi.color.copy(hemi.color);
    vm.hemi.groundColor.copy(hemi.groundColor);
    vm.scene.environment = scene.environment;
    vm.scene.environmentIntensity = scene.environmentIntensity;
  }

  // ---- the kept shadow of what never moves (phones and tablets) ----
  // The map is most of what the shadow pass draws, and it draws the same every frame. Its depth is kept in a buffer
  // of its own; three.js clears the shadow map, asks the light for its matrices, then draws the casters, so the copy
  // goes in where it asks (updateMatrices) and the soldiers are drawn on top.
  const still = { group: null, casters: [], dirty: false, ok: true, buffer: null, frame: null, size: 0, target: null };
  const gl = renderer.getContext();
  const shadowFrame = () => (sun.shadow.map ? renderer.properties.get(sun.shadow.map).__webglFramebuffer : null);
  function copyDepth(from, to, back) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to);
    gl.blitFramebuffer(0, 0, still.size, still.size, 0, 0, still.size, still.size, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, back);
  }
  if (HANDHELD) {
    const matrices = sun.shadow.updateMatrices;
    sun.shadow.updateMatrices = function (light) {
      matrices.call(this, light);
      if (still.frame && !still.dirty && still.size === sun.shadow.mapSize.x && sun.shadow.map && renderer.getRenderTarget() === sun.shadow.map) {
        const fb = shadowFrame();
        copyDepth(still.frame, fb, fb);
      }
    };
  }
  function dropStill() {
    if (still.frame) { gl.deleteFramebuffer(still.frame); gl.deleteRenderbuffer(still.buffer); }
    still.frame = still.buffer = null;
    still.size = 0;
  }
  function setStatic(group) {
    if (!HANDHELD) return;
    for (const m of still.casters) m.castShadow = true;
    still.casters.length = 0;
    still.group = group;
    if (group) group.traverse((m) => { if (m.isMesh && m.castShadow) still.casters.push(m); });
    still.dirty = true;
    if (!group) dropStill();
  }
  // One small picture with nothing but the map in it: three.js draws the shadow map for it, and that is kept.
  function drawStatic(camera) {
    still.dirty = false;
    if (!still.group || !still.ok || !sun.castShadow || !still.group.parent) { for (const m of still.casters) m.castShadow = true; return; }
    const hidden = [];
    for (const c of scene.children) if (c !== still.group && c.visible && !c.isLight) { c.visible = false; hidden.push(c); }
    for (const m of still.casters) m.castShadow = true;
    dropStill();
    if (!still.target) still.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    const before = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(still.target);
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(before);
      for (const c of hidden) c.visible = true;
    }
    const map = sun.shadow.map;
    const fb = shadowFrame();
    if (!map || !fb || !map.depthTexture) return;
    const size = sun.shadow.mapSize.x;
    const type = map.depthTexture.type;
    still.buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, still.buffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, type === THREE.FloatType ? gl.DEPTH_COMPONENT32F : type === THREE.UnsignedShortType ? gl.DEPTH_COMPONENT16 : gl.DEPTH_COMPONENT24, size, size);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    still.frame = gl.createFramebuffer();
    const bound = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, still.frame);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, still.buffer);
    still.size = size;
    while (gl.getError() !== gl.NO_ERROR) { /* what came before is not ours */ }
    copyDepth(fb, still.frame, bound);
    if (gl.getError() !== gl.NO_ERROR) {
      // this GPU does not copy depth: the map is drawn every frame, as on a desktop
      still.ok = false;
      dropStill();
      return;
    }
    for (const m of still.casters) m.castShadow = false;
  }

  // ---- fitting the shadow box ----
  function fit() {
    const size = Math.min(quality.shadowMap | 0, renderer.capabilities.maxTextureSize);
    sunOn = !!state && !state.interior && (state.sunLight.r + state.sunLight.g + state.sunLight.b) > 0;
    sun.visible = sunOn;
    sun.castShadow = sunOn && size > 0;
    if (!sunOn || size <= 0) {
      shadowInfo.mode = 'off';
      return;
    }
    // light axes: z toward the sun, x along the map's own x (or z) so the box hugs a map built on those axes
    tmp.set(1, 0, 0);
    if (Math.abs(sunDir.x) > 0.95) tmp.set(0, 0, 1);
    axisX.copy(tmp).addScaledVector(sunDir, -tmp.dot(sunDir)).normalize();
    axisY.crossVectors(sunDir, axisX);
    lo.setScalar(Infinity);
    hi.setScalar(-Infinity);
    for (let i = 0; i < 8; i++) {
      tmp.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      tmp2.set(tmp.dot(axisX), tmp.dot(axisY), tmp.dot(sunDir));
      lo.min(tmp2);
      hi.max(tmp2);
    }
    lo.subScalar(SHADOW_MARGIN);
    hi.addScalar(SHADOW_MARGIN);
    const width = hi.x - lo.x;
    const height = hi.y - lo.y;
    const depth = hi.z - lo.z;
    followSize = Math.max(SHADOW_MIN_WINDOW, size * SHADOW_TEXEL);
    follow = !HANDHELD && Math.max(width, height) > followSize;       // a kept shadow stands still: it holds the whole map

    const shadow = sun.shadow;
    const cam = shadow.camera;
    const w = follow ? Math.min(followSize, width) : width;
    const h = follow ? Math.min(followSize, height) : height;
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.near = 0.1;
    cam.far = depth + 0.1;
    cam.up.copy(axisY);
    cam.updateProjectionMatrix();
    if (shadow.mapSize.x !== size) {
      shadow.mapSize.set(size, size);
      if (shadow.map) {
        shadow.map.dispose();
        shadow.map = null;
      }
    }
    const texel = Math.max(w, h) / size;
    shadow.bias = -SHADOW_BIAS / depth;
    shadow.normalBias = SHADOW_NORMAL_BIAS * texel;
    shadow.radius = state.shadowRadius;
    shadow.intensity = state.shadowStrength;
    shadowInfo.mode = follow ? 'follow' : 'fit';
    shadowInfo.texel = texel;
    shadowInfo.width = w;
    shadowInfo.height = h;
    shadowInfo.depth = depth;
    place(null);
    still.dirty = true;
  }

  // Puts the box where it belongs: on the whole map, or round the camera in whole-texel steps so the
  // shadow edges land on the same texels every frame.
  function place(camera) {
    const cam = sun.shadow.camera;
    let cx = (lo.x + hi.x) / 2;
    let cy = (lo.y + hi.y) / 2;
    if (follow && camera) {
      const w = cam.right - cam.left;
      const h = cam.top - cam.bottom;
      camera.getWorldDirection(tmp);
      tmp2.setFromMatrixPosition(camera.matrixWorld).addScaledVector(tmp, followSize * SHADOW_AHEAD);
      const tx = w / sun.shadow.mapSize.x;
      const ty = h / sun.shadow.mapSize.y;
      cx = Math.round(Math.min(hi.x - w / 2, Math.max(lo.x + w / 2, tmp2.dot(axisX))) / tx) * tx;
      cy = Math.round(Math.min(hi.y - h / 2, Math.max(lo.y + h / 2, tmp2.dot(axisY))) / ty) * ty;
    }
    centre.set(0, 0, 0).addScaledVector(axisX, cx).addScaledVector(axisY, cy);
    sun.target.position.copy(centre).addScaledVector(sunDir, lo.z);
    sun.position.copy(centre).addScaledVector(sunDir, hi.z);
    sun.target.updateMatrixWorld();
    sun.updateMatrixWorld();
    // the matrix three.js will use for this frame's map, ready now for the first-person copy
    sun.shadow.updateMatrices(sun);
  }

  function apply(env, bounds) {
    state = skyColors(env);
    sunDir.copy(state.sunDir);
    // straight overhead leaves the light's sideways axes undefined; a hair off is invisible
    if (Math.abs(sunDir.y) > 0.9995) sunDir.set(0.03, Math.sign(sunDir.y), 0.01).normalize();
    const b = bounds || DEFAULT_BOUNDS;
    if (b.isBox3) box.copy(b);
    else box.set(new THREE.Vector3().fromArray(b.min), new THREE.Vector3().fromArray(b.max));

    sun.color.copy(state.sunLight);
    sun.intensity = 1;
    // hemisphere: a share of the sky's light in the map's ambient colour from above, the lit ground from below
    const sky = state.average;
    const skyLuma = 0.2126 * sky.r + 0.7152 * sky.g + 0.0722 * sky.b;
    const amb = state.ambient;
    const ambLuma = Math.max(0.02, 0.2126 * amb.r + 0.7152 * amb.g + 0.0722 * amb.b);
    const k = Math.PI * state.fill * (state.interior ? 1 : state.envLight);
    hemi.color.copy(amb).multiplyScalar(skyLuma / ambLuma * k);
    hemi.groundColor.copy(state.ground).multiplyScalar(k);
    hemi.intensity = 1;
    scene.environmentIntensity = state.envLight;
    fit();
    syncVmStatic();
  }

  function flash(pos, power) {
    if (!flashes.length) return;
    let pick = flashes[0];
    for (const f of flashes) if (f.life < pick.life) pick = f;
    if (Array.isArray(pos)) pick.light.position.fromArray(pos);
    else pick.light.position.copy(pos);
    pick.peak = FLASH_CANDELA * (power === undefined ? 1 : power);
    pick.life = FLASH_LIFE;
    pick.light.intensity = pick.peak;
  }

  // A light held on (the round's best three standing in a line): the last of the flash pool, lit until key(null).
  // The pool's lights are always in the scene, so this changes no shader. No shadows.
  function key(pos, power) {
    const f = flashes[flashes.length - 1];
    if (!f) return;
    if (!pos) {
      if (f.life === Infinity) { f.life = 0; f.light.intensity = 0; }
      return;
    }
    if (Array.isArray(pos)) f.light.position.fromArray(pos);
    else f.light.position.copy(pos);
    f.peak = FLASH_CANDELA * (power === undefined ? 1 : power);
    f.life = Infinity;
    f.light.intensity = f.peak;
  }

  function update(dt, camera) {
    for (const f of flashes) {
      if (f.life <= 0 || f.life === Infinity) continue;
      f.life -= dt;
      const k = Math.max(0, f.life / FLASH_LIFE);
      f.light.intensity = f.peak * k * k;
    }
    if (sun.castShadow && follow && camera) place(camera);
    if (!vm || !camera) return;

    // the two cameras are one eye in two scenes: this takes a world point to the first-person scene
    mWorldToVm.multiplyMatrices(vm.camera.matrixWorld, camera.matrixWorldInverse);
    mVmToWorld.multiplyMatrices(camera.matrixWorld, vm.camera.matrixWorldInverse);
    camera.getWorldQuaternion(qTmp).invert();
    vm.camera.getWorldQuaternion(qWorldToVm).multiply(qTmp);

    const eye = tmp.setFromMatrixPosition(vm.camera.matrixWorld);
    vm.sun.target.position.copy(eye);
    vm.sun.position.copy(sunDir).applyQuaternion(qWorldToVm).multiplyScalar(10).add(eye);
    vm.hemi.position.set(0, 1, 0).applyQuaternion(qWorldToVm);
    // three samples the map along transpose(R(rotation)) * direction: R must turn world into this scene
    mTmp.makeRotationFromQuaternion(qWorldToVm);
    vm.scene.environmentRotation.setFromRotationMatrix(mTmp);
    if (vm.scene.environment !== scene.environment) vm.scene.environment = scene.environment;
    vm.scene.environmentIntensity = scene.environmentIntensity;

    // shadows: the world's map, looked up a little toward the sun so the player's own body is skipped
    const map = sun.castShadow ? sun.shadow.map : null;
    const s = vm.sun.shadow;
    if (map) {
      s.map = map;
      s.mapSize.copy(sun.shadow.mapSize);
      s.bias = sun.shadow.bias;
      s.normalBias = sun.shadow.normalBias * 0.25;
      s.radius = sun.shadow.radius;
      s.intensity = sun.shadow.intensity;
      mTmp.makeTranslation(sunDir.x * VM_SHADOW_LIFT, sunDir.y * VM_SHADOW_LIFT, sunDir.z * VM_SHADOW_LIFT);
      s.matrix.multiplyMatrices(sun.shadow.matrix, mTmp).multiply(mVmToWorld);
      vm.sun.castShadow = true;
    } else {
      vm.sun.castShadow = false;
      s.map = null;
    }

    for (const f of flashes) {
      if (!f.vmLight) continue;
      f.vmLight.intensity = f.light.intensity;
      if (f.light.intensity > 0) f.vmLight.position.copy(f.light.position).applyMatrix4(mWorldToVm);
    }
  }

  function setQuality(q) {
    if (q.shadowMap !== undefined) quality.shadowMap = q.shadowMap | 0;
    if (q.flashLights !== undefined) quality.flashLights = Math.max(0, q.flashLights | 0);
    makeFlashes();
    if (state) fit();
  }

  makeFlashes();

  return {
    sun,
    hemi,
    shadowInfo,
    apply,
    flash,
    key,
    update,
    setQuality,
    attachViewmodel,
    setStatic,
    staticChanged() { if (still.group) still.dirty = true; },
    get staticDirty() { return still.dirty; },
    get staticKept() { return !!still.frame; },
    drawStatic,
    forget() { still.frame = still.buffer = null; still.size = 0; still.dirty = HANDHELD; },
    dispose() {
      dropStill();
      if (still.target) still.target.dispose();
      scene.remove(sun);
      scene.remove(sun.target);
      scene.remove(hemi);
      if (sun.shadow.map) sun.shadow.map.dispose();
      for (const f of flashes) {
        scene.remove(f.light);
        if (f.vmLight) f.vmLight.parent.remove(f.vmLight);
      }
      flashes.length = 0;
      if (vm) {
        vm.sun.shadow.map = null;
        vm.scene.remove(vm.sun);
        vm.scene.remove(vm.sun.target);
        vm.scene.remove(vm.hemi);
      }
    },
  };
}

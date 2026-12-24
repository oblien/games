// weaponart.js: pictures of the weapons made from the game's own models (actors/guns.js buildGun) under studio
// light, with the game's renderer: a soft box room for reflections, a warm key from the front, a cool rim from
// behind. Thumbnails are rendered once per weapon and parts and kept; the gunsmith's turntable is drawn every
// frame into a render target that menuscene.js puts on the bench (setGun).
//
// Exported API
//   createWeaponArt(engine, libs) -> art           libs: { mats, geo } as buildGun takes them
//     art.thumb(weaponId, parts, w?, h?) -> canvas   a copy of the cached picture (side view, muzzle right);
//                                                    parts: the fitted part ids (null: the weapon's own)
//     art.turntable.set(weaponId, parts)           the weapon on the bench ('' takes it off)
//     art.turntable.render(cssW, cssH)             draws it now at that size (device pixels, capped); returns the
//                                                  texture (linear, premultiplied alpha) or null
//     art.turntable.drag(dx)                       turns it by a pointer drag (CSS pixels); it spins on by itself
//     art.partShots(weaponId, ids, w?, h?) -> { '': canvas, [id]: canvas | null }
//                                                  pictures of the parts of one place (ids: weapons.js wp_slotsFor's
//                                                  parts of that place) on that weapon, close up, all through one
//                                                  window; '' is the place with nothing fitted (iron sights, the
//                                                  bare muzzle, the issued magazine). null: the part changes nothing
//                                                  that shows. Made once per weapon and place, then copied.
//     art.dispose()

import { THREE } from '../three.js';
import { buildGun, buildPart } from '../actors/guns.js';

const VERT = /* glsl */`
in vec3 position;
out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// linear premultiplied HDR -> straight sRGB bytes for a 2D canvas
const DEVELOP = /* glsl */`
precision highp float;
uniform sampler2D tSrc;
uniform float uExposure;
in vec2 vUv;
out vec4 outColor;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec4 c = texture(tSrc, vUv);
  float a = clamp(c.a, 0.0, 1.0);
  vec3 rgb = a > 0.0001 ? c.rgb / a : vec3(0.0);
  outColor = vec4(pow(aces(rgb * uExposure), vec3(1.0 / 2.2)), a);
}`;

export function createWeaponArt(engine, libs) {
  const renderer = engine.renderer;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(16, 2.4, 0.05, 50);

  // the studio: soft boxes in a dark room, for the reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 12), new THREE.MeshBasicMaterial({ color: 0x0b0d10, side: THREE.BackSide }));
  room.add(box);
  const panel = (w, h, color, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
    return m;
  };
  panel(4, 2.2, 0xfff1dc, 9, 2.5, 3, 3.5);      // key soft box, warm
  panel(5, 1.4, 0xffffff, 6, 0, 4.5, 0);        // overhead strip: the top edges catch it
  panel(1.2, 5, 0xcfe3ff, 7, -4.5, 1, -3);      // rim strips, cool
  panel(1.2, 5, 0xcfe3ff, 4, 4.5, 1, -4);
  panel(6, 1, 0xffffff, 1.2, 0, -3, 2);         // floor bounce
  const envRT = pmrem.fromScene(room, 0.02);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.8;
  room.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xfff0dc, 5.5);
  key.position.set(2.5, 3, 4);
  const top = new THREE.DirectionalLight(0xffffff, 3);
  top.position.set(0.5, 5, -1);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 7);
  rim.position.set(-3, 2, -4);
  const fill = new THREE.HemisphereLight(0xdfe8f0, 0x1a1410, 0.9);
  scene.add(key, top, rim, fill);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(geometry, new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: DEVELOP, depthTest: false, depthWrite: false,
    uniforms: { tSrc: { value: null }, uExposure: { value: 1.5 } },
  }));
  quad.frustumCulled = false;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const hdrTarget = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true });
  const prevClear = new THREE.Color();
  function withState(fn) {
    const prevTarget = renderer.getRenderTarget();
    const autoClear = renderer.autoClear;
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(prevClear);
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);
    try { return fn(); } finally {
      renderer.setRenderTarget(prevTarget);
      renderer.setClearColor(prevClear, alpha);
      renderer.autoClear = autoClear;
    }
  }

  const pivot = new THREE.Group();
  scene.add(pivot);
  const tmpBox = new THREE.Box3();
  const tmpV = new THREE.Vector3();
  const sphere = new THREE.Sphere();
  // Builds a gun centred on the pivot; returns it with its size.
  function mount(weaponId, parts, skin) {
    const gun = buildGun(weaponId, parts || null, libs, { detail: 'fp', skin: skin || '' });
    if (gun.setReticle) gun.setReticle(1);
    gun.root.updateMatrixWorld(true);
    tmpBox.setFromObject(gun.root);
    tmpBox.getCenter(tmpV);
    gun.root.position.sub(tmpV);
    tmpBox.getBoundingSphere(sphere);
    const size = new THREE.Vector3();
    tmpBox.getSize(size);
    return { gun, radius: sphere.radius, size };
  }
  function unmount(m) {
    if (!m) return;
    pivot.remove(m.gun.root);
    try { m.gun.dispose(); } catch { /* geometry only */ }
  }

  // ---- thumbnails ---------------------------------------------------------------------------------------------
  const thumbs = new Map();
  let thumbHdr = null;
  let thumbOut = null;
  function thumb(weaponId, parts, w, h, skin) {
    const W = Math.round(w || 480);
    const H = Math.round(h || 200);
    const k = weaponId + '|' + (parts ? parts.slice().sort().join(',') : '*') + '|' + W + 'x' + H + '|' + (skin || '');
    let src = thumbs.get(k);
    if (!src) {
      src = document.createElement('canvas');
      src.width = W;
      src.height = H;
      try { renderThumb(weaponId, parts, src, skin); } catch (err) { console.warn('weaponart: ' + (err && err.message)); }
      thumbs.set(k, src);
    }
    const copy = document.createElement('canvas');
    copy.width = src.width;
    copy.height = src.height;
    copy.className = 'm-shot';
    copy.getContext('2d').drawImage(src, 0, 0);
    return copy;
  }
  function renderThumb(weaponId, parts, canvas, skin) {
    const W = canvas.width;
    const H = canvas.height;
    if (!thumbHdr || thumbHdr.width !== W || thumbHdr.height !== H) {
      if (thumbHdr) thumbHdr.dispose();
      if (thumbOut) thumbOut.dispose();
      thumbHdr = hdrTarget(W, H);
      thumbOut = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    }
    const m = mount(weaponId, parts, skin);
    pivot.add(m.gun.root);
    pivot.rotation.set(0, -0.16, 0);
    frame(m, W / H, 0.1, 1.06);
    withState(() => {
      renderer.setRenderTarget(thumbHdr);
      renderer.clear(true, true, false);
      renderer.render(scene, camera);
      quad.material.uniforms.tSrc.value = thumbHdr.texture;
      renderer.setRenderTarget(thumbOut);
      renderer.clear(true, false, false);
      renderer.render(quad, quadCam);
    });
    const px = new Uint8Array(W * H * 4);
    renderer.readRenderTargetPixels(thumbOut, 0, 0, W, H, px);
    unmount(m);
    const img = new ImageData(W, H);
    for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    canvas.getContext('2d').putImageData(img, 0, 0);
  }
  // Side view, muzzle to the right (the gun points along -Z; the camera stands off +X, a little above).
  function frame(m, aspect, lift, margin) {
    const len = Math.max(m.size.z, 0.1);
    const tall = Math.max(m.size.y, 0.05);
    camera.aspect = aspect;
    const vfov = camera.fov * Math.PI / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const dist = Math.max((len / 2) * margin / Math.tan(hfov / 2), (tall / 2) * margin * 1.6 / Math.tan(vfov / 2)) + m.size.x / 2;
    camera.position.set(dist * Math.cos(lift), dist * Math.sin(lift), 0);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  // ---- the parts --------------------------------------------------------------------------------------------------
  // guns.js builds a part only as a piece of its weapon, so the weapon is built bare and with each part of the place,
  // and all of them are drawn from one camera. Where a picture differs from the bare one is where its part is; the
  // window round all of them (and some of the weapon about it) is then drawn again at the tile's size, for each.
  const FIND_W = 480;
  const FIND_H = 200;
  const partSets = new Map();
  const targets = new Map();
  function targetsFor(W, H) {
    const k = W + 'x' + H;
    let t = targets.get(k);
    if (!t) {
      t = { hdr: hdrTarget(W, H), out: new THREE.WebGLRenderTarget(W, H, { depthBuffer: false }) };
      targets.set(k, t);
    }
    return t;
  }
  function draw(gun, centre, W, H) {
    const t = targetsFor(W, H);
    gun.root.position.copy(centre).negate();
    pivot.add(gun.root);
    withState(() => {
      renderer.setRenderTarget(t.hdr);
      renderer.clear(true, true, false);
      renderer.render(scene, camera);
      quad.material.uniforms.tSrc.value = t.hdr.texture;
      renderer.setRenderTarget(t.out);
      renderer.clear(true, false, false);
      renderer.render(quad, quadCam);
    });
    pivot.remove(gun.root);
    const px = new Uint8Array(W * H * 4);
    renderer.readRenderTargetPixels(t.out, 0, 0, W, H, px);
    return px;
  }
  // The box (top-down pixels, inclusive) of where two pictures differ most, or null. Only the densest run of columns
  // counts: a part, not a small change far from it (an iron sight post that one optic folds and another does not).
  const diffCols = new Int32Array(FIND_W);
  const diffHit = new Uint8Array(FIND_W * FIND_H);
  function differs(a, b, W, H) {
    diffCols.fill(0);
    diffHit.fill(0);
    let n = 0;
    for (let row = 0; row < H; row++) {
      const y = H - 1 - row;
      for (let x = 0, i = row * W * 4; x < W; x++, i += 4) {
        const dd = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + 2 * Math.abs(a[i + 3] - b[i + 3]);
        if (dd < 60) continue;
        n++;
        diffCols[x]++;
        diffHit[y * W + x] = 1;
      }
    }
    if (n < 6) return null;
    let x0 = 0;
    let x1 = -1;
    let best = 0;
    let start = -1;
    let last = -1;
    let sum = 0;
    for (let x = 0; x < W; x++) {
      if (!diffCols[x]) continue;
      if (start >= 0 && x - last > 8) {
        if (sum > best) { best = sum; x0 = start; x1 = last; }
        start = -1;
      }
      if (start < 0) { start = x; sum = 0; }
      sum += diffCols[x];
      last = x;
    }
    if (start >= 0 && sum > best) { best = sum; x0 = start; x1 = last; }
    let y0 = H;
    let y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!diffHit[y * W + x]) continue;
        if (y < y0) y0 = y;
        y1 = y;
        break;
      }
    }
    return y1 >= 0 ? [x0, y0, x1, y1] : null;
  }
  function toCanvas(px, W, H) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const img = new ImageData(W, H);
    for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    c.getContext('2d').putImageData(img, 0, 0);
    return c;
  }
  function copyOf(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    c.className = 'm-shot';
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  }
  function makePartSet(weaponId, ids, W, H) {
    const builds = [''].concat(ids).map((id) => {
      const gun = buildGun(weaponId, id ? [id] : [], libs, { detail: 'fp' });
      if (gun.setReticle) gun.setReticle(1);
      gun.root.updateMatrixWorld(true);
      return { id, gun };
    });
    const out = {};
    try {
      const all = new THREE.Box3();
      for (const b of builds) all.union(tmpBox.setFromObject(b.gun.root));
      const centre = all.getCenter(new THREE.Vector3());
      const size = all.getSize(new THREE.Vector3());
      pivot.rotation.set(0, -0.16, 0);
      frame({ size }, FIND_W / FIND_H, 0.1, 1.06);
      const pics = builds.map((b) => draw(b.gun, centre, FIND_W, FIND_H));
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -1;
      let y1 = -1;
      const seen = {};
      const n = builds.length - 1;
      for (let i = 1; i <= n; i++) {
        // A part shows when its picture differs from the bare one. Where it is: against another part of the place
        // when there is one, since what any part changes alike (iron sights folding away for every optic) is not it.
        const vsBare = differs(pics[0], pics[i], FIND_W, FIND_H);
        seen[builds[i].id] = !!vsBare;
        const box = n > 1 ? differs(pics[i === 1 ? 2 : 1], pics[i], FIND_W, FIND_H) || vsBare : vsBare;
        if (!box) continue;
        x0 = Math.min(x0, box[0]); y0 = Math.min(y0, box[1]); x1 = Math.max(x1, box[2]); y1 = Math.max(y1, box[3]);
      }
      if (x1 < 0) { for (const b of builds) out[b.id] = null; return out; }
      // the parts and some of the weapon round them (a sight on its rail, a magazine under its well), the tile's shape
      const aspect = W / H;
      let ww = Math.max((x1 - x0 + 1) * 1.6, FIND_W * 0.12);
      let wh = Math.max((y1 - y0 + 1) * 1.3, FIND_H * 0.12);
      if (ww / wh < aspect) ww = wh * aspect; else wh = ww / aspect;
      camera.setViewOffset(FIND_W, FIND_H, (x0 + x1 + 1) / 2 - ww / 2, (y0 + y1 + 1) / 2 - wh / 2, ww, wh);
      for (const b of builds) out[b.id] = b.id === '' || seen[b.id] ? toCanvas(draw(b.gun, centre, W, H), W, H) : null;
    } finally {
      camera.clearViewOffset();
      for (const b of builds) { pivot.remove(b.gun.root); try { b.gun.dispose(); } catch { /* geometry only */ } }
    }
    return out;
  }
  // One part by itself, turned a little toward the eye, as large as the picture takes it.
  const alone = new Map();
  function partAlone(weaponId, id, w, h) {
    const k = weaponId + '|' + id + '|' + w + 'x' + h;
    let src = alone.get(k);
    if (!src) {
      let gun = null;
      const env = scene.environmentIntensity;
      try {
        gun = buildPart(weaponId, id, libs);
        gun.root.updateMatrixWorld(true);
        const b = new THREE.Box3();
        const one = new THREE.Box3();
        gun.root.traverse((o) => { if (o.isMesh && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
        const centre = b.getCenter(new THREE.Vector3());
        const size = b.getSize(new THREE.Vector3());
        const yaw = -0.62;
        const lift = 0.24;
        pivot.rotation.set(0, yaw, 0);
        // what the turned box covers, across and up
        const across = size.z * Math.cos(yaw) + size.x * Math.abs(Math.sin(yaw));
        const tall = size.y * Math.cos(lift) + (size.z * Math.abs(Math.sin(yaw)) + size.x * Math.cos(yaw)) * Math.sin(lift);
        const t = Math.tan(camera.fov * Math.PI / 360);
        const dist = Math.max(across / 2 / (t * w / h), tall / 2 / t) * 1.02 + Math.max(size.x, size.z) * 0.25;
        camera.aspect = w / h;
        camera.position.set(dist * Math.cos(lift), dist * Math.sin(lift), 0);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        scene.environmentIntensity = 1.1;
        quad.material.uniforms.uExposure.value = 0.8;
        src = toCanvas(draw(gun, centre, w, h), w, h);
      } catch (err) { console.warn('weaponart: ' + (err && err.message)); return null; } finally {
        scene.environmentIntensity = env;
        quad.material.uniforms.uExposure.value = 1.5;
        if (gun) { try { gun.dispose(); } catch { /* geometry only */ } }
      }
      alone.set(k, src);
    }
    return copyOf(src);
  }
  function partShots(weaponId, ids, w, h) {
    const W = Math.round(w || 256);
    const H = Math.round(h || 128);
    const list = (Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string' && id);
    const k = weaponId + '|' + list.join(',') + '|' + W + 'x' + H;
    let set = partSets.get(k);
    if (!set) {
      try { set = makePartSet(weaponId, list, W, H); } catch (err) { console.warn('weaponart: ' + (err && err.message)); set = {}; }
      partSets.set(k, set);
    }
    const out = {};
    for (const id of [''].concat(list)) out[id] = set[id] ? copyOf(set[id]) : null;
    return out;
  }

  // ---- the turntable ----------------------------------------------------------------------------------------------
  let turnRT = null;
  let turn = null;
  let turnKey = '';
  let turnArgs = [];
  let yaw = -0.5;
  let spin = 0.32;
  let lastT = 0;
  let dragUntil = 0;
  const turntable = {
    set(weaponId, parts, skin) {
      const k = weaponId ? weaponId + '|' + (parts ? parts.slice().sort().join(',') : '*') + '|' + (skin || '') : '';
      if (k === turnKey) return;
      turnKey = k;
      turnArgs = [weaponId, parts, skin];
      unmount(turn);
      turn = null;
      if (!weaponId) return;
      try { turn = mount(weaponId, parts, skin); } catch (err) { console.warn('weaponart: ' + (err && err.message)); turn = null; }
    },
    drag(dx) {
      yaw += dx * 0.012;
      dragUntil = performance.now() + 1600;
    },
    render(cssW, cssH) {
      if (!turn) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(64, Math.min(1400, Math.round(cssW * dpr)));
      const H = Math.max(32, Math.min(800, Math.round(cssH * dpr)));
      if (!turnRT || turnRT.width !== W || turnRT.height !== H) {
        if (turnRT) turnRT.dispose();
        turnRT = hdrTarget(W, H);
      }
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - (lastT || now)) / 1000));
      lastT = now;
      if (now > dragUntil) yaw += dt * spin;
      for (const c of pivot.children.slice()) pivot.remove(c);
      pivot.add(turn.gun.root);
      // a slow turn with a gentle tilt, as on a display stand
      pivot.rotation.set(0.06 * Math.sin(now / 2300), yaw, 0, 'YXZ');
      // turning about Y, the gun stays inside a disc of its length across and its own height up and down
      const aspect = W / H;
      camera.aspect = aspect;
      const vfov = camera.fov * Math.PI / 180;
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      const across = Math.max(turn.size.z, turn.size.x) / 2;
      const dist = Math.max(across * 1.08 / Math.tan(hfov / 2), (turn.size.y / 2 + across * 0.2) * 1.15 / Math.tan(vfov / 2)) + across;
      camera.position.set(dist * 0.98, dist * 0.2, 0);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      withState(() => {
        renderer.setRenderTarget(turnRT);
        renderer.clear(true, true, false);
        renderer.render(scene, camera);
      });
      pivot.remove(turn.gun.root);
      return turnRT.texture;
    },
  };

  // the pictures made before the baked guns came are made again
  function refresh() {
    thumbs.clear();
    partSets.clear();
    alone.clear();
    if (turnKey) { turnKey = ''; turntable.set(...turnArgs); }
  }

  function dispose() {
    unmount(turn);
    turn = null;
    if (turnRT) turnRT.dispose();
    if (thumbHdr) thumbHdr.dispose();
    if (thumbOut) thumbOut.dispose();
    for (const t of targets.values()) { t.hdr.dispose(); t.out.dispose(); }
    targets.clear();
    partSets.clear();
    envRT.dispose();
    geometry.dispose();
    quad.material.dispose();
    thumbs.clear();
  }

  return { thumb, turntable, partShots, partAlone, refresh, dispose };
}

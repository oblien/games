import * as T from 'three';
import { district } from './city.js';
import { Batch, geometryDetail } from './render.js';
import { cat, surfaceRotation } from './cat.js';
import { floor, clamp, mix, blocked, random, spots } from './district.js';

function drizzle() {
  const n = matchMedia('(pointer:coarse)').matches ? 540 : 1250,
    pos = new Float32Array(n * 6),
    rng = random(4438);
  for (let i = 0; i < n; i++) {
    const j = i * 6;
    pos[j + 3] = (pos[j] = rng() * 24) - 0.012;
    pos[j + 4] = (pos[j + 1] = rng() * 12) + 0.15 + rng() * 0.16;
    pos[j + 5] = pos[j + 2] = rng() * 24;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { t: { value: 0 } },
    vertexShader: `
 uniform float t; varying float alpha;
 void main(){
  vec3 pt=position+vec3(t*.55,-t*8.,0.);
  vec3 offset=vec3(12.,6.,12.);
  vec3 p=mod(pt-cameraPosition,2.*offset)-offset;
  vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
  alpha=.094*smoothstep(1.,4.,-v.z)*(1.-smoothstep(8.,11.8,length(p)));
  if(abs(p.y)>5.5||abs(p.x)>11.8)alpha=0.;
  gl_Position=projectionMatrix*v;
 }`,
    fragmentShader: `varying float alpha;void main(){gl_FragColor=vec4(.7,.82,.98,alpha);}`,
  });
  const lines = new T.LineSegments(g, m);
  lines.frustumCulled = false;
  return lines;
}
function shadeMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, '#09020fff');
  g.addColorStop(0.49, '#080316df');
  g.addColorStop(1, '#0b071400');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function cameraPath(c, yaw, pitch, aspect, distance = 2.86) {
  if (c.hidden >= 0) {
    // Peek over the actual container. Keep the hidden cat's entrance free for
    // the same collision-safe exit when leaving or being flushed out.
    const box = spots[c.hidden];
    return { x: box.x, y: box.top + 0.16, z: box.z, pitch: clamp(pitch, -0.3, 0.57), amount: 0 };
  }
  const level = traceCamera(c, yaw, pitch, aspect, distance);
  // When the chase camera backs into a container, lift the boom over
  // the obstruction. Trace the entire alternate path to avoid seeing
  // through an overhang. Manual rotation still controls the heading.
  if (level.amount >= 0.58 || pitch >= 1.12) return level;
  const raised = traceCamera(c, yaw, Math.min(1.17, pitch + (0.58 - level.amount) * 2.22), aspect, distance);
  return raised.amount > level.amount + 0.06 ? raised : level;
}
function traceCamera(c, yaw, pitch, aspect, distance) {
  const offset = 0.49;
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  const target = offset + 0.45;
  const len = distance * (aspect < 1 ? 1.14 : 1);
  const x = -sin * len * Math.cos(pitch),
    z = cos * len * Math.cos(pitch),
    y = target - offset + len * Math.sin(pitch);
  let amount = 1;
  for (let i = 1; i <= 38; i++) {
    const t = i / 38;
    if (blocked(c.x + x * t, c.y + offset + y * t, c.z + z * t, 0.085, true)) {
      amount = Math.max(0.06, t - 0.043);
      break;
    }
  }
  return {
    x: c.x + x * amount,
    y: c.y + offset + y * amount,
    z: c.z + z * amount,
    pitch: pitch + (1 - amount) * 0.13,
    amount,
  };
}
// Only hanging decorations can move out of the line of sight. Walls,
// containers and other players never participate in this camera effect.
// Keep instance batching and upload only changed matrix ranges.
const away = new T.Matrix4().makeTranslation(0, -500, 0);
export function clearView(items, eye, cat) {
  const dx = cat.x - eye.x,
    dy = cat.y + 0.37 - eye.y,
    dz = cat.z - eye.z;
  const lengthSq = Math.max(0.001, dx * dx + dy * dy + dz * dz);
  let changed = false;
  for (const item of items) {
    const x = item.x - eye.x,
      y = item.y - eye.y,
      z = item.z - eye.z;
    const t = clamp((x * dx + y * dy + z * dz) / lengthSq, 0, 1);
    const range = item.radius + (item.hidden ? 0.48 : 0.35);
    const hide = (x - dx * t) ** 2 + (y - dy * t) ** 2 + (z - dz * t) ** 2 < range * range;
    if (hide === item.hidden) continue;
    item.hidden = hide;
    changed = true;
    for (const { mesh, index, matrix } of item.parts) {
      mesh.setMatrixAt(index, hide ? away : matrix);
      const attr = mesh.instanceMatrix;
      if (attr.updateRanges.length < 16) attr.addUpdateRange(index * 16, 16);
      else {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, mesh.count * 16);
      }
      attr.needsUpdate = true;
    }
  }
  return changed;
}
// The district is static. When the view is still on a slow device, preserve
// its color AND depth so rain and moving cats stay correctly occluded.
// The cached frame is discarded the moment the pose, roof or viewport changes.
function skylineCache() {
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) });
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { colorTex: { value: target.texture }, zTex: { value: target.depthTexture } },
      depthFunc: T.AlwaysDepth,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 v;uniform sampler2D colorTex,zTex;void main(){gl_FragColor=texture2D(colorTex,v);gl_FragDepth=texture2D(zTex,v).r;}',
    }),
  );
  quad.frustumCulled = false;
  const pose = new T.Matrix4();
  let cachedRevision = -1,
    roof,
    valid = false,
    stationary = 0;
  return (renderer, town, camera, water, enabled, revision) => {
    const { width: w, height: h } = renderer.domElement;
    const still =
      cachedRevision === revision &&
      (valid || enabled) &&
      w * h < 900000 &&
      pose.equals(camera.matrixWorld) &&
      water === roof;
    if (!still) {
      valid = false;
      stationary = 0;
      cachedRevision = revision;
      roof = water;
      pose.copy(camera.matrixWorld);
    }
    if (!still || ++stationary < 3) return renderer.render(town, camera);
    if (!valid || target.width !== w || target.height !== h) {
      target.setSize(w, h);
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(town, camera);
      renderer.setRenderTarget(null);
      valid = true;
    }
    renderer.render(quad, camera);
  };
}
// The target shares the existing instanced actor batches. Light motes and
// the capture circle move locally without per-frame network updates.
function lantern(batch, { x, y, z }, t) {
  const bob = 1.48 + Math.sin(t * 2.7) * 0.09,
    h = y + bob,
    size = 1.94 + 0.08 * Math.sin(t * 3.4),
    gold = 0xffb12f;
  const ring = (level, dia, light) =>
    batch.put('ring', x, level, z, dia, dia, 0.42, gold, Math.PI / 2, 0, 0, light);
  ring(y + 0.035, size, 1.26);
  batch.put('glow', x, y + 0.055, z, 2.1, 0.24, 1, gold, 0, 0, 0, 1.1);
  batch.put('orb', x, h, z, 0.69, 0.88, 0.69, 0xffd260, 0, t * 0.32, 0, 1.5);
  for (const i of [-1, 1]) {
    batch.put('tube', x, h + 0.425 * i, z, 0.345, 0.115, 0.345, 0x651e26, 0, 0, 0, 0.25);
    ring(h + 0.367 * i, 0.38, 0.96);
    ring(h + 0.197 * i, 0.648, 0.48);
  }
  batch.put('tube', x, h - 0.586, z, 0.075, 0.235, 0.075, 0xff5d23, 0, 0, 0, 0.8);
  batch.put('ring', x, h + 0.534, z, 0.184, 0.194, 0.41, 0xff913c, 0, t * 0.73, 0, 0.64);
  batch.put('glow', x, h, z, 3.8, 4.2, 1, gold, 0, 0, 0, 1.26);
  for (let i = 0; i < 14; i++) {
    const k = (i * 0.618 + t * 0.44) % 1,
      a = 2.4 * i + t,
      r = 0.9 - 0.64 * k,
      f = Math.sin(k * Math.PI);
    const xx = x + r * Math.sin(a),
      yy = y + 0.1 + 2.55 * k,
      zz = z + r * Math.cos(a);
    batch.put('orb', xx, yy, zz, 0.04 * f, 0.106 * f, 0.04 * f, 0xffe6a1, 0, 0, 0, 1.28);
    batch.put('glow', xx, yy, zz, 0.28, 0.28, 1, gold, 0, 0, 0, f * 0.85);
  }
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !matchMedia('(pointer:coarse)').matches,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const camera = new T.PerspectiveCamera(54, 1, 0.038, 90),
    virtual = new T.PerspectiveCamera();
  const town = new T.Scene(),
    actors = new T.Scene();
  town.background = new T.Color(0x482536);
  const mats = district(town),
    u = mats.u,
    backdrop = skylineCache();
  const pool = new Batch(actors, mats, true);
  const rain = drizzle(),
    frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 1.1);
  actors.add(rain);
  const blob = shadeMap(),
    shades = [];
  const target = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const aim = new T.Vector3(),
    forward = new T.Vector3();
  const phone = matchMedia('(pointer:coarse)').matches;
  let lastWater,
    refPose = new T.Matrix4(),
    step = 0,
    ratio = phone ? 0.82 : 1,
    width = 0,
    height = 0,
    average = 0.016,
    quick = 0,
    slow = 0;
  let cy,
    angleY = 0,
    still = 0;
  const lastPose = new T.Matrix4();
  renderer.autoClear = false;
  let preferences = { resolution: 'auto', reflections: 'auto', rain: true },
    revision = 0;
  function graphics(value) {
    const fixed = { low: 0.58, balanced: 0.8, high: 1 };
    if (preferences.resolution !== value.resolution) {
      ratio = fixed[value.resolution] ?? (phone ? 0.82 : 1);
      slow = quick = 0;
      average = 0.016;
    }
    preferences = { ...preferences, ...value };
    width = 0;
    revision++;
    rain.visible = preferences.rain;
    // Release the reflection framebuffer immediately when turning it off.
    if (preferences.reflections === 'off') target.dispose();
  }
  canvas.addEventListener('webglcontextrestored', () => {
    revision++;
    width = 0;
  });
  function fit() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight);
    if (w === width && h === height) return;
    width = w;
    height = h;
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 66 : camera.aspect > 2 ? 60 : 54;
    camera.updateProjectionMatrix();
    const scale =
      Math.min(devicePixelRatio, phone ? 1.42 : 1.55, Math.sqrt((phone ? 870000 : 2200000) / (w * h))) *
      ratio;
    renderer.setSize((w * scale) | 0, (h * scale) | 0, false);
    if (preferences.reflections !== 'off')
      target.setSize(Math.max(8, (w * scale * 0.43) | 0), Math.max(8, (h * scale * 0.43) | 0));
    lastWater = undefined;
  }
  let soar = 0,
    boomLift = 0;
  function render({ all, me, yaw, pitch, t, dt, interactive = true, coat, beacon }) {
    fit();
    const aimFlight = me.flying ? 1 : 0;
    soar = Math.abs(soar - aimFlight) < 0.002 ? aimFlight : mix(soar, aimFlight, 1 - Math.exp(-dt * 7));
    const basePitch = clamp(pitch + 0.285 * soar, -0.25, 1.18),
      distance = 2.86 + soar * 1.12;
    let path = cameraPath(me, yaw, basePitch, camera.aspect, distance);
    const targetLift = path.amount === 0 ? 0 : Math.max(0, path.pitch - basePitch - (1 - path.amount) * 0.13);
    if (path.amount === 0 || Math.abs(boomLift - targetLift) < 0.003) boomLift = targetLift;
    else {
      boomLift = mix(boomLift, targetLift, 1 - Math.exp(-dt * 12));
      path = traceCamera(me, yaw, Math.min(1.17, basePitch + boomLift), camera.aspect, distance);
    }
    if (
      cy == null ||
      Math.abs(cy - path.y) > 1.4 ||
      path.amount < 0.99 ||
      path.pitch > pitch + 0.42 ||
      blocked(path.x, cy, path.z, 0.085, true)
    )
      cy = path.y;
    cy = Math.abs(cy - path.y) < 0.0002 ? path.y : mix(cy, path.y, 1 - Math.exp(-dt * 15));
    angleY = path.pitch;
    camera.position.set(path.x, cy, path.z);
    camera.rotation.set(-angleY, -yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    if (clearView(mats.decorations, camera.position, me)) {
      revision++;
      lastWater = undefined;
    }
    u.time.value = t;

    const base = floor(me.x, me.z, me.y + 0.21);
    const water = base >= -0.2 ? base : (lastWater ?? 0);
    u.water.value = water;
    still = lastPose.equals(camera.matrixWorld) ? still + 1 : 0;
    lastPose.copy(camera.matrixWorld);
    const reduced = ratio < 0.87;
    for (const mesh of town.children) geometryDetail(mesh, reduced);
    const mirror =
      preferences.reflections === 'on' ||
      (preferences.reflections === 'auto' &&
        preferences.resolution !== 'low' &&
        (still >= 2 || ratio >= (phone ? 0.91 : 0.65)));
    if (
      mirror &&
      (lastWater !== water ||
        (!refPose.equals(camera.matrixWorld) &&
          (still >= 2 || step++ % (phone || ratio < 0.88 ? 2 : 1) === 0)))
    ) {
      refPose.copy(camera.matrixWorld);
      virtual.copy(camera);
      virtual.position.y = 2 * water - camera.position.y;
      camera.getWorldDirection(forward);
      forward.y *= -1;
      virtual.lookAt(aim.copy(virtual.position).add(forward));
      u.reflected.value = 1;
      u.wet.value = 0;
      u.mirror.value = null;
      u.size.value.set(target.width, target.height);
      renderer.setRenderTarget(target);
      renderer.clear();
      for (const mesh of town.children) {
        mesh.material = mesh.userData.mirror;
      }
      renderer.render(town, virtual);
      renderer.setRenderTarget(null);
      lastWater = water;
    }
    for (const mesh of town.children)
      mesh.material = ratio < 0.87 && still < 2 ? mesh.userData.quick : mesh.userData.normal;
    u.reflected.value = 0;
    u.wet.value = mirror ? 1 : 0;
    u.mirror.value = mirror ? target.texture : null;
    u.size.value.set(canvas.width, canvas.height);
    renderer.clear();
    backdrop(renderer, town, camera, water, average > 0.035 || ratio < 0.87, revision);
    pool.reset();
    for (const s of shades) s.visible = false;
    let i = 0;
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (beacon) {
      bounds.center.set(beacon.x, beacon.y + 1.15, beacon.z);
      if (frustum.intersectsSphere(bounds)) lantern(pool, beacon, t);
    }
    for (const c of all) {
      bounds.center.set(c.x, c.y + 0.35, c.z);
      if (!frustum.intersectsSphere(bounds)) continue;
      if (c.hidden !== -1 || c.out || (c === me && path.amount < 0.21)) continue;
      const d2 = path.amount === 0 && c === me ? 0 : bounds.center.distanceToSquared(camera.position);
      if (c !== me && d2 < 0.72) continue;
      cat(pool, c, t, coat(c), c !== me && d2 > (phone ? 64 : 169));
      if (!shades[i]) {
        const shadow = new T.Mesh(
          new T.PlaneGeometry(1, 1),
          new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }),
        );
        shadow.renderOrder = 1;
        actors.add(shadow);
        shades.push(shadow);
      }
      const shadow = shades[i++],
        y = floor(c.x, c.z, c.y + 0.1);
      shadow.visible = y > -2;
      shadow.position.set(c.x, y + 0.023, c.z);
      shadow.quaternion.copy(surfaceRotation(c.x, y, c.z, c.yaw));
      shadow.scale.set(0.82, 1.63, 1);
      shadow.material.opacity = clamp(0.94 - (c.y - y) * 0.34, 0.16, 0.94);
    }
    pool.end();
    for (const { mesh } of pool.parts.values()) geometryDetail(mesh, reduced);
    rain.material.uniforms.t.value = t;
    renderer.render(actors, camera);
    // Adapt slowly with hysteresis. Preserve simulation and input rates.
    if (!interactive) return;
    average = mix(average, Math.min(dt, 0.1), 0.065);
    slow = average > 0.036 ? slow + 1 : 0;
    quick = average < 0.02 ? quick + 1 : 0;
    if (preferences.resolution === 'auto' && ((slow > 15 && ratio > 0.6) || (quick > 210 && ratio < 1))) {
      ratio = clamp(ratio + (slow > 15 ? -0.15 : 0.08), 0.58, 1);
      width = 0;
      quick = slow = 0;
    }
  }
  return { render, graphics };
}

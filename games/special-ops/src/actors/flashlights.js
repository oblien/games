// flashlights.js: weapon lights on the night maps. Every soldier's gun carries one; bots keep theirs on.
// A few are real lights: the local player's own (with a small shadow map on the high tiers) and the 1 to 3
// nearest others (no shadows). Every light also shows as a faint beam in the dusty air and a glow on the
// lens that flares when it points at the camera; those two are one instanced draw each for everybody.
// The pool of real lights is fixed for a tier and a map (unused ones go dark, they never leave the scene),
// so no shader is rebuilt while playing.
//
// Exported API
//   createFlashlights(engine) -> fl     engine: renderer.js's engine (scene, quality, onQuality)
//     fl.setNight(on)                   a night map: lights into the scene, the own light switched on; off:
//                                       everything out of the scene
//     fl.night                          as set
//     fl.own                            the local player's light is switched on (toggle with F); read/write
//     fl.update(dt, camera, ownPose, list)
//                                       ownPose: { x, y, z, dx, dy, dz } where the own light is and points
//                                       (world), or null when it is not shining; list: [{ soldier, shown }]
//                                       (soldier.js objects); the nearest shown, living ones get real lights
//     fl.dispose()

import { THREE } from '../three.js';

const COLOR = 0xfff1de;
const OWN_CANDELA = 380;
const OTHER_CANDELA = 420;
const OWN_ANGLE = 0.4;              // radians, half the cone
const OTHER_ANGLE = 0.34;
const RANGE = 45;                   // metres
const REAL_NEAR = 38;               // metres: further soldiers only show their beam and glow
const BEAM_LEN = 7;                 // metres of visible beam
const MAX_BEAMS = 16;
const OTHERS_BY_TIER = { low: 1, medium: 2, high: 3, ultra: 3 };

const BEAM_VERT = /* glsl */`
attribute float aOn;
uniform float uLen;
varying float vT;
varying float vOn;
varying vec3 vN;
varying vec3 vV;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 wp = m * vec4(position, 1.0);
  vT = clamp(-position.z / uLen, 0.0, 1.0);
  vN = normalize(mat3(m) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  vOn = aOn;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const BEAM_FRAG = /* glsl */`
uniform vec3 uColor;
varying float vT;
varying float vOn;
varying vec3 vN;
varying vec3 vV;
void main() {
  // thickest light where the eye looks through most of the cone, fading along its length
  float through = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float along = (1.0 - vT);
  float k = through * along * along * smoothstep(0.0, 0.05, vT) * vOn;
  gl_FragColor = vec4(uColor * k, 1.0);
}`;
const GLOW_VERT = /* glsl */`
attribute float aOn;
varying vec2 vUv;
varying float vK;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec3 c = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 d = normalize(mat3(m) * vec3(0.0, 0.0, -1.0));
  vec3 toCam = cameraPosition - c;
  float dist = length(toCam);
  float facing = max(dot(d, toCam / max(dist, 1e-4)), 0.0);
  // a small hot point from any side; a big flare looking into the light
  vK = aOn * (0.06 + 1.3 * pow(facing, 7.0));
  float size = (0.05 + 0.4 * pow(facing, 5.0)) * (1.0 + dist * 0.035);
  vec4 vc = viewMatrix * vec4(c, 1.0);
  vc.xy += position.xy * size;
  vc.z += 0.12;          // in front of the gun that carries it
  vUv = uv;
  gl_Position = projectionMatrix * vc;
}`;
const GLOW_FRAG = /* glsl */`
uniform vec3 uColor;
varying vec2 vUv;
varying float vK;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  float g = exp(-r2 * 7.0) + 0.6 * exp(-r2 * 60.0);
  // a short horizontal streak, as a small sensor shows a bright point
  g += 0.35 * exp(-p.y * p.y * 400.0) * exp(-abs(p.x) * 3.0);
  g *= 1.0 - smoothstep(0.85, 1.0, sqrt(r2));
  gl_FragColor = vec4(uColor * g * vK, 1.0);
}`;

function additive(vert, frag, uniforms) {
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  });
}

export function createFlashlights(engine) {
  const scene = engine.scene;
  let night = false;
  let ownOn = true;
  const group = new THREE.Group();
  group.name = 'flashlights';

  // ---- real lights
  let own = null;
  const others = [];
  function makeSpot(angle, candela) {
    const l = new THREE.SpotLight(COLOR, 0, RANGE, angle, 0.85, 2);
    l.userData.candela = candela;
    l.target = new THREE.Object3D();
    group.add(l);
    group.add(l.target);
    return l;
  }
  function buildPool() {
    for (const l of others) { group.remove(l); group.remove(l.target); l.dispose(); }
    others.length = 0;
    if (own) { group.remove(own); group.remove(own.target); own.dispose(); own = null; }
    const q = engine.quality || { name: 'high' };
    own = makeSpot(OWN_ANGLE, OWN_CANDELA);
    own.name = 'flashlight-own';
    const shadows = !q.otherLights && (q.name === 'high' || q.name === 'ultra');
    own.castShadow = shadows;
    if (shadows) {
      own.shadow.mapSize.set(512, 512);
      own.shadow.camera.near = 0.15;
      own.shadow.camera.far = 30;
      own.shadow.bias = -0.0004;
      own.shadow.normalBias = 0.03;
    }
    const n = q.otherLights || OTHERS_BY_TIER[q.name] || 2;
    for (let i = 0; i < n; i++) {
      const l = makeSpot(OTHER_ANGLE, OTHER_CANDELA);
      l.name = 'flashlight-' + i;
      others.push(l);
    }
  }

  // ---- beams and glows, one instanced draw each
  const coneR = Math.tan(OTHER_ANGLE * 0.8) * BEAM_LEN;
  const coneGeo = new THREE.CylinderGeometry(coneR, 0.022, BEAM_LEN, 18, 1, true);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, -BEAM_LEN / 2);
  const beamOn = new THREE.InstancedBufferAttribute(new Float32Array(MAX_BEAMS), 1);
  beamOn.setUsage(THREE.DynamicDrawUsage);
  coneGeo.setAttribute('aOn', beamOn);
  const beamColor = new THREE.Color(COLOR).multiplyScalar(0.16);
  const beams = new THREE.InstancedMesh(coneGeo, additive(BEAM_VERT, BEAM_FRAG, { uColor: { value: beamColor }, uLen: { value: BEAM_LEN } }), MAX_BEAMS);
  beams.name = 'flashlight-beams';
  beams.frustumCulled = false;
  beams.renderOrder = 5;
  beams.count = 0;
  group.add(beams);

  const glowGeo = new THREE.PlaneGeometry(1, 1);
  const glowOn = new THREE.InstancedBufferAttribute(new Float32Array(MAX_BEAMS), 1);
  glowOn.setUsage(THREE.DynamicDrawUsage);
  glowGeo.setAttribute('aOn', glowOn);
  const glowColor = new THREE.Color(COLOR).multiplyScalar(9);
  const glows = new THREE.InstancedMesh(glowGeo, additive(GLOW_VERT, GLOW_FRAG, { uColor: { value: glowColor } }), MAX_BEAMS);
  glows.name = 'flashlight-glows';
  glows.frustumCulled = false;
  glows.renderOrder = 6;
  glows.count = 0;
  group.add(glows);

  const offQuality = engine.onQuality ? engine.onQuality(() => { if (night && !(engine.quality && engine.quality.otherLights)) buildPool(); }) : null;

  function setNight(on) {
    on = !!on;
    if (on === night) return;
    night = on;
    if (on) {
      buildPool();
      ownOn = true;
      scene.add(group);
    } else {
      scene.remove(group);
    }
  }

  // ---- per frame
  const pos = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const fwd = new THREE.Vector3(0, 0, -1);
  const cam = new THREE.Vector3();
  const near = [];
  const cands = [];
  for (let i = 0; i < MAX_BEAMS; i++) cands.push({ x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, d: 0 });

  function aimSpot(l, c, candela) {
    l.position.set(c.x, c.y, c.z);
    l.target.position.set(c.x + c.dx * 10, c.y + c.dy * 10, c.z + c.dz * 10);
    l.intensity = candela;
  }

  function update(dt, camera, ownPose, list) {
    if (!night) return;
    cam.setFromMatrixPosition(camera.matrixWorld);
    // the own light
    if (own) {
      const on = !!(ownOn && ownPose);
      if (on) aimSpot(own, ownPose, own.userData.candela);
      else own.intensity = 0;
      if (own.castShadow) own.shadow.autoUpdate = on;
    }
    // everybody else's: beams and glows for all, real lights for the nearest
    let n = 0;
    if (list) {
      for (let i = 0; i < list.length && n < MAX_BEAMS; i++) {
        const r = list[i];
        if (!r || !r.shown || !r.soldier || !r.soldier.alive) continue;
        if (!r.soldier.lightPose(pos, dir)) continue;
        const c = cands[n];
        c.x = pos.x; c.y = pos.y; c.z = pos.z;
        c.dx = dir.x; c.dy = dir.y; c.dz = dir.z;
        c.d = pos.distanceTo(cam);
        q.setFromUnitVectors(fwd, dir);
        m4.compose(pos, q, one);
        beams.setMatrixAt(n, m4);
        glows.setMatrixAt(n, m4);
        // a beam seen from right behind its light is the gun's own: fade it near the camera
        beamOn.array[n] = Math.min(1, Math.max(0, (c.d - 0.6) / 1.5));
        glowOn.array[n] = 1;
        n++;
      }
    }
    beams.count = n;
    glows.count = n;
    if (n) {
      beams.instanceMatrix.needsUpdate = true;
      glows.instanceMatrix.needsUpdate = true;
      beamOn.needsUpdate = true;
      glowOn.needsUpdate = true;
    }
    near.length = 0;
    for (let i = 0; i < n; i++) if (cands[i].d < REAL_NEAR) near.push(cands[i]);
    near.sort((a, b) => a.d - b.d);
    for (let i = 0; i < others.length; i++) {
      if (i < near.length) aimSpot(others[i], near[i], others[i].userData.candela);
      else others[i].intensity = 0;
    }
  }

  function dispose() {
    setNight(false);
    if (offQuality) offQuality();
    for (const l of others) l.dispose();
    if (own) own.dispose();
    coneGeo.dispose();
    glowGeo.dispose();
    beams.material.dispose();
    glows.material.dispose();
  }

  return {
    setNight,
    update,
    dispose,
    get night() { return night; },
    get own() { return ownOn; },
    set own(v) { ownOn = !!v; },
  };
}

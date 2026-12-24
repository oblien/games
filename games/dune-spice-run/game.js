import { advance, blastDamage, clamp, collectSpice, createRun, defaults, heightAt, trailOffset, mouthContact, devourPlane, trailPoint, interceptGuide, huntAssist } from './rules.mjs';

import { createDesert, groundGLSL } from './world.mjs';
import { createSoundEffects } from './sound.mjs';
import { createLeaderboard } from './leaderboard.mjs';
import { createSandEffects, sandEvent } from './sand.mjs';
import { collideRock } from './collision.mjs';
import { createOrnithopter } from './aircraft.mjs';
import { createFlight } from './flight.mjs';
import { woundGLSL } from './worm-damage.mjs';

const T = window.THREE;
const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const random = (() => { let s = 619; return () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296; }; })();
const range = (a, b) => a + random() * (b - a);
let tune = { ...defaults, exposure: 1.05 };
let mode = 'loading', run = createRun(), clock = 0, cameraMode = 0, invulnerable = 0, nextBomb = 12;
let ready = false, messageUntil = 0, best = 0, saveLoaded = false;
let secondBombAt = Infinity, nextRockHit = 0;
let role = 'worm', flightBest = 0;
const wildWormModels = [];
function createWormUniforms() { return {
  baseHeight: { value: 0 }, wormBaseY: { value: 0 }, wormHead: { value: new T.Vector2() }, wormForward: { value: new T.Vector2(0, 1) },
  wormLength: { value: 210 }, wormOffsets: { value: new Float32Array(32) }, wormTrail: { value: Array.from({ length: 32 }, (_, i) => new T.Vector2(0, -i * 210 / 31)) }, wormGulp: { value: 10 }, wormHit: { value: 0 }, otherWormTrail: { value: Array.from({ length: 24 }, () => new T.Vector4(0, 0, -100, 0)) }, sandTime: { value: 0 },
  wormSand: { value: new Float32Array(32).fill(1) }, sandImpacts: { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 10, 0)) },
  wormWounds: { value: Array.from({ length: 10 }, () => new T.Vector4()) }, wormWoundHeat: { value: new Float32Array(10) },
  wormDeath: { value: 0 }, wormDeathOrigin: { value: 0 }
}; }
const wormUniforms = createWormUniforms();
const wormProfileGLSL = `uniform vec2 wormHead;uniform vec2 wormForward;uniform float wormLength;uniform float wormOffsets[32];uniform vec2 wormTrail[32];
  float wormDepth(float d){float n=clamp(d/wormLength,0.,1.)*31.;int i=int(floor(n));return mix(wormOffsets[i],wormOffsets[min(31,i+1)],fract(n));}
  vec2 wormPath(float d){if(d<0.)return wormHead-wormForward*d;float n=clamp(d/wormLength,0.,1.)*31.;int i=int(floor(n));return mix(wormTrail[i],wormTrail[min(31,i+1)],fract(n));}
  vec2 wormTangent(float d){return normalize(wormPath(d-3.)-wormPath(d+3.));}`;
let trail = [{ distance: -300, x: 0, z: -300, offset: 0 }, { distance: 0, x: 0, z: 0, offset: 0 }];
let guideState = null;
let huntTarget = null, lastGulp = -10, lastCapture = -10, biteKick = 0;
let assistTarget = null, assistUntil = 0;
const mouth = new T.Vector3(), previousMouth = new T.Vector3(), mouthDirection = new T.Vector3(0, 0, 1);
let hero, rider, wormLength = 120, wormHeight = 16;
const input = { steer: 0, lift: 0, surge: false, brake: false };
const keys = new Set();
let touchSteer = 0, touchLift = 0, touchSurge = false, touchBoost = false, bombPressed = false, mouseFire = false;
const bombs = [], bursts = [], aircraft = [];
const look = new T.Vector3(), wantedCamera = new T.Vector3(), wantedLook = new T.Vector3();

function shapeWorm(model) {
  model.updateMatrixWorld(true);
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry = mesh.geometry.clone();
    mesh.geometry.applyMatrix4(mesh.matrixWorld);
    mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.setScalar(1);
    const geo = mesh.geometry; geo.computeBoundingBox();
    const box = geo.boundingBox, length = box.max.z - box.min.z;
    const bins = Array.from({ length: 128 }, () => ({ lowX: Infinity, highX: -Infinity, lowY: Infinity, highY: -Infinity }));
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (box.max.z - p.getZ(i)) / length;
      const bin = bins[Math.min(127, Math.floor(t * 128))];
      bin.lowX = Math.min(bin.lowX, p.getX(i)); bin.highX = Math.max(bin.highX, p.getX(i));
      bin.lowY = Math.min(bin.lowY, p.getY(i)); bin.highY = Math.max(bin.highY, p.getY(i));
    }
    const radius = (box.max.x - box.min.x) * .5;
    const profile = bins.map((_, index) => {
      let x = 0, y = 0, rx = 0, ry = 0, weight = 0;
      for (let j = Math.max(0, index - 4); j <= Math.min(127, index + 4); j++) {
        const b = bins[j];
        if (!Number.isFinite(b.lowX)) continue;
        const w = 5 - Math.abs(j - index);
        x += (b.lowX + b.highX) * .5 * w; y += (b.lowY + b.highY) * .5 * w;
        rx += (b.highX - b.lowX) * .5 * w; ry += (b.highY - b.lowY) * .5 * w; weight += w;
      }
      return { x: x / weight, y: y / weight, radiusX: rx / weight, radiusY: ry / weight };
    });
    for (let i = 0; i < p.count; i++) {
      const t = (box.max.z - p.getZ(i)) / length;
      if (t < .10) continue;
      const axial = clamp(t * 128 - .5, 0, 127), index = Math.floor(axial), f = axial - index;
      const a = profile[index], b = profile[Math.min(127, index + 1)];
      const centerX = T.MathUtils.lerp(a.x, b.x, f), centerY = T.MathUtils.lerp(a.y, b.y, f);
      const cap = t > .993 ? Math.sqrt(Math.max(0, 1 - ((t - .993) / .007) ** 2)) : 1;
      const desired = radius * .96 * cap;
      const blend = T.MathUtils.smoothstep(t, .10, .22);
      const scaleX = 1 + (desired / Math.max(radius * .002, T.MathUtils.lerp(a.radiusX, b.radiusX, f)) - 1) * blend;
      const scaleY = 1 + (desired / Math.max(radius * .002, T.MathUtils.lerp(a.radiusY, b.radiusY, f)) - 1) * blend;
      p.setX(i, centerX + (p.getX(i) - centerX) * scaleX);
      p.setY(i, centerY + (p.getY(i) - centerY) * scaleY);
    }
    model.userData.bodyProfile = [.24, .4, .6, .8, .94].map(t => {
      let lowX = Infinity, highX = -Infinity, lowY = Infinity, highY = -Infinity;
      for (let i = 0; i < p.count; i++) if (Math.abs((box.max.z - p.getZ(i)) / length - t) < .015) {
        lowX = Math.min(lowX, p.getX(i)); highX = Math.max(highX, p.getX(i));
        lowY = Math.min(lowY, p.getY(i)); highY = Math.max(highY, p.getY(i));
      }
      return { fraction: t, width: highX - lowX, height: highY - lowY };
    });
    geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  });
}

const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = tune.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
$('viewport').appendChild(renderer.domElement);
const scene = new T.Scene();
scene.fog = new T.FogExp2(0xbba587, 0.00049);
const camera = new T.PerspectiveCamera(52, innerWidth / innerHeight, 0.5, 18000);
const light = new T.DirectionalLight(0xffe5c5, 3.2);
light.position.set(-200, 100, 220);
light.castShadow = true;
light.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
Object.assign(light.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 20, far: 650 });
light.shadow.normalBias = 0.85;
light.shadow.bias = -0.00002;
scene.add(light, light.target);
scene.add(new T.HemisphereLight(0xc4c9cf, 0x65513a, .75));

const sky = new T.Mesh(new T.SphereGeometry(14000, 32, 20), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false,
  uniforms: { sun: { value: new T.Vector3(-0.58, 0.22, 0.69).normalize() } },
  vertexShader: 'varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 vD;uniform vec3 sun;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(vec3(.66,.55,.42),vec3(.31,.37,.42),pow(h,.48));float s=max(dot(d,sun),0.);c+=vec3(.43,.31,.17)*pow(s,14.);c+=vec3(1.5,1.2,.8)*pow(s,1600.);gl_FragColor=vec4(c,1.);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(';#include', ';\n#include')
}));
scene.add(sky);

function cloudTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,.6)');
  gradient.addColorStop(.28, 'rgba(255,255,255,.38)');
  gradient.addColorStop(.6, 'rgba(255,255,255,.12)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
const puffMap = cloudTexture();
const desert = createDesert({ T, scene, puffMap, wormUniforms, wormProfileGLSL });
const fields = desert.fields;
const sand = createSandEffects({ T, scene, renderer, camera, touch, uniforms: wormUniforms, random });

const metal = new T.MeshStandardMaterial({ color: 0x302e29, metalness: .58, roughness: .64 });
for (let i = 0; i < 6; i++) {
  const plane = createOrnithopter(T); scene.add(plane.root);
  aircraft.push({ ...plane, index: i, phase: 'hunting', rewarded: false });
}


const wormRoot = new T.Group(); scene.add(wormRoot);
const riderRoot = new T.Group(); wormRoot.add(riderRoot);
const sound = createSoundEffects();
let resumeAfterLeaderboard = false;
const leaderboard = createLeaderboard({
  onOpen() { resumeAfterLeaderboard = mode === 'playing'; if (resumeAfterLeaderboard) setPaused(true); },
  onClose() { if (resumeAfterLeaderboard && mode === 'paused') setPaused(false); resumeAfterLeaderboard = false; }
});
let soundOn = false, nextFlyby = 0;
const flight = createFlight({ T, scene, camera, desert, sand, puffMap, effect: playEffect, explode, announce, finish, touch, reducedMotion });
function playEffect(name, options) { return mode === 'playing' ? sound.play(name, options) : null; }
function spatialSound(position, volume = 1) {
  const dx = position.x - run.x, dz = position.z - run.z;
  const dy = position.y - heightAt(run.x, run.z) - Math.max(0, run.offset);
  const distance = Math.hypot(dx, dy, dz);
  return {
    volume: volume * clamp(1 - distance / 650, 0, 1) ** 1.2 * (run.offset < -8 ? .35 : 1),
    pan: clamp((-Math.cos(run.heading) * dx + Math.sin(run.heading) * dz) / Math.max(45, distance), -.9, .9)
  };
}
function setSound(on) {
  soundOn = on; sound.setEnabled(on);
  $('sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
  $('sound').setAttribute('aria-pressed', String(on));
  $('sound-waves').setAttribute('d', on ? 'M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'M16 9l6 6m0-6-6 6');
}

function announce(text, duration = 3) { $('message').textContent = text; $('message').classList.add('show'); messageUntil = clock + duration; }
function spawnBomb() {
  const bomber = aircraft.filter(p => p.phase === 'hunting' && Math.hypot(p.root.position.x - run.x, p.root.position.z - run.z) < 700).sort((a, b) => mouth.distanceTo(a.root.position) - mouth.distanceTo(b.root.position))[0];
  if (!bomber) return;
  const flight = 2.7;
  const x = run.x + Math.sin(run.heading) * run.speed * flight + range(-24, 24);
  const z = run.z + Math.cos(run.heading) * run.speed * flight + range(-12, 20);
  const y = heightAt(x, z);
  const group = new T.Group(); scene.add(group);
  const ringGeo = new T.RingGeometry(tune.blast_radius - 1, tune.blast_radius, 64); ringGeo.rotateX(-Math.PI / 2);
  const rp = ringGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) rp.setY(i, heightAt(x + rp.getX(i), z + rp.getZ(i)) + .8);
  const ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xe1a36b, side: T.DoubleSide, transparent: true, opacity: .65, depthWrite: false }));
  ring.position.set(x, 0, z); group.add(ring);
  const targetGeo = new T.PlaneGeometry(tune.blast_radius * 2, tune.blast_radius * 2, 12, 12); targetGeo.rotateX(-Math.PI / 2);
  const tp = targetGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, heightAt(x + tp.getX(i), z + tp.getZ(i)) + .5);
  const inner = new T.Mesh(targetGeo, new T.MeshBasicMaterial({ color: 0xa44222, map: puffMap, side: T.DoubleSide, transparent: true, opacity: .1, depthWrite: false }));
  inner.position.copy(ring.position); group.add(inner);
  const body = new T.Mesh(new T.CapsuleGeometry(.65, 2.1, 4, 8), metal); group.add(body);
  playEffect('bomb-drop', spatialSound(bomber.root.position, .85));
  bombs.push({ x, z, y, age: 0, flight, group, ring, inner, body, fromX: bomber.root.position.x, fromZ: bomber.root.position.z, fromY: bomber.root.position.y });
}
function explode(x, z, power = 1, sand = false, altitude = heightAt(x, z)) {
  const y = altitude;
  const group = new T.Group(); group.name = 'impact-flash'; group.position.set(x, y, z); scene.add(group);
  const parts = [];
  for (let i = 0; i < 18; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: puffMap, color: sand ? 0xcab08a : i < 3 ? 0xffc17c : 0x9e825c, transparent: true, depthWrite: false, opacity: .8 }));
    group.add(s); parts.push({ sprite: s, x: range(-20, 20), z: range(-20, 20), y: range(13, 50), size: range(14, 28) });
  }
  const flash = new T.Mesh(new T.SphereGeometry(9, 10, 8), new T.MeshBasicMaterial({ color: 0xffbd70, transparent: true, opacity: .8 }));
  flash.visible = !sand;
  group.add(flash); bursts.push({ group, parts, flash, age: 0, power, sand });
  if (!sand) playEffect('bomb-impact', spatialSound({ x, y, z }, Math.max(.4, power)));
}
function hit(damage) {
  if (invulnerable > 0) return;
  run.health = Math.max(0, run.health - damage); run.hits++; invulnerable = 1.4;
  $('hit-flash').style.opacity = '.65'; setTimeout(() => $('hit-flash').style.opacity = '0', 180);
  if (navigator.vibrate) navigator.vibrate(90);
  announce(run.health < 30 ? 'STAY WITH THE MAKER. HUNT TO RESTORE HEALTH.' : 'RIDER HIT · KEEP MOVING', 2);
  if (run.health <= 0) finish(false);
}
function clearHazards() {
  for (const bomb of bombs) { scene.remove(bomb.group); bomb.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== metal) o.material.dispose(); } }); }
  bombs.length = 0;
  for (const b of bursts) { scene.remove(b.group); for (const p of b.parts) p.sprite.material.dispose(); b.flash.geometry.dispose(); b.flash.material.dispose(); }
  bursts.length = 0;
}
function resetRun() {
  sound.stop(); nextFlyby = 0; flight.hide();
  run = createRun(); nextBomb = 12; secondBombAt = Infinity; nextRockHit = 0; invulnerable = 0; clearHazards();
  trail = [{ distance: -300, x: 0, z: -300, offset: 0 }, { distance: 0, x: 0, z: 0, offset: 0 }];
  desert.reset();
  huntTarget = null; lastGulp = -10; lastCapture = -10; biteKick = 0;
  assistTarget = null; assistUntil = 0;
  for (const plane of aircraft) {
    resetAircraft(plane, 230 + plane.index % 3 * 180);
    if (plane.index >= 3) { plane.phase = 'gone'; plane.root.visible = false; plane.respawnAt = 5 + (plane.index - 3) * 3; }
  }
  previousMouth.set(0, heightAt(0, 0) - 5, 4);
  keys.clear(); releaseSteer(); releaseSurge(); releaseBoost(); bombPressed = false; mouseFire = false;
  for (const field of fields) { field.remaining = 180; field.mesh.visible = true; field.motes.visible = true; }
  sand.reset();
}
function start(nextRole = 'worm') {
  if (!ready) return;
  resetRun(); role = nextRole; configureRole(); mode = 'playing';
  if (role === 'flight') run = flight.reset();
  for (const model of wildWormModels.slice(1)) model.root.visible = role === 'flight';
  for (const id of ['intro', 'intro-bottom', 'result', 'pause-panel']) $(id).hidden = true;
  $('hud').hidden = false; $('pause').hidden = false; $('camera').hidden = false; $('tutorial').style.opacity = '1';
  window.mindblown?.run?.start();
  if (soundOn) void sound.prepare();
  announce(role === 'flight' ? (touch ? 'TAP A WORM TO AIM AND FIRE' : 'MOUSE AIM · HOLD LEFT CLICK TO FIRE') : 'THE DESERT HAS NO END', 3);
  if (role === 'flight') flight.actors.forEach((actor, i) => updateHero(0, actor, wildWormModels[i]));
  else updateHero(0);
  flight.position(); updateCamera(1, true);
}
function setPaused(paused) {
  if (mode !== (paused ? 'playing' : 'paused')) return;
  mode = paused ? 'paused' : 'playing'; $('pause-panel').hidden = !paused;
  keys.clear(); releaseSurge(); releaseBoost(); releaseSteer(); bombPressed = false; mouseFire = false;
  if (paused) { window.mindblown?.run?.pause(); sound.stop(); }
  else { window.mindblown?.run?.resume(); if (soundOn) void sound.prepare(); }
}
function home() {
  if (mode === 'playing' || mode === 'paused') window.mindblown?.run?.end(runSummary(false));
  mode = 'menu'; role = 'worm'; resetRun(); configureRole();
  run.offset = 26; trail = [{ distance: -300, x: 0, z: -300, offset: 0 }, { distance: -110, x: 0, z: -110, offset: 0 }, { distance: -45, x: 0, z: -45, offset: 13 }, { distance: 0, x: 0, z: 0, offset: 26 }];
  for (const id of ['hud', 'pause', 'camera', 'result', 'pause-panel']) $(id).hidden = true;
  $('intro').hidden = false; $('intro-bottom').hidden = false;
  updateHero(0); updateCamera(1, true);
  if (soundOn) void sound.prepare();
}
async function finish(won) {
  if (mode !== 'playing' && mode !== 'paused') return;
  sound.stop();
  mode = 'result'; $('pause-panel').hidden = true; keys.clear(); releaseSurge(); releaseBoost(); releaseSteer(); bombPressed = false; mouseFire = false;
  window.mindblown?.run?.end(runSummary(won));
  flight.freeze();
  $('pause').hidden = true; $('result').hidden = false; $('warning').hidden = true; $('target').hidden = true; $('hunt-hint').hidden = true; $('intercept').hidden = true;
  $('result-eyebrow').textContent = role === 'flight' ? 'THE SKY OVER THE DESERT' : won ? 'AN ENDLESS DESERT · YOUR RIDE' : 'THE DEEP DESERT';
  $('result-title').innerHTML = role === 'flight' ? (won ? 'THE SKY<br>IS YOURS.' : 'THE DESERT<br>BITES BACK.') : won ? 'THE SPICE<br>MUST FLOW.' : 'THE DESERT<br>REMEMBERS.';
  $('result-copy').textContent = role === 'flight' ? `${run.kills} worms defeated. ${run.dodges} breaches evaded. Fly lower for more points.` : won ? run.planes ? 'You made the hunters your prey. The desert is yours.' : 'The desert has no end. Your next hunt awaits.' : 'The desert remembers. Rise again. Hunt the hunters.';
  $('result-spice').textContent = Math.floor(role === 'flight' ? run.score : run.spice);
  $('result-planes').textContent = role === 'flight' ? run.kills : run.planes;
  $('result-distance').textContent = `${(run.traveled / 1000).toFixed(1)} km`;
  const seconds = Math.floor(run.seconds); $('result-time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  $('save-note').textContent = '';
  leaderboard.setMode(role);
  void leaderboard.submit(run);
  const record = role === 'flight' ? run.score > flightBest : run.spice > best;
  if (record) {
    if (role === 'flight') flightBest = Math.floor(run.score); else best = Math.floor(run.spice);
    personalBest();
    if (window.mindblown?.save && saveLoaded) {
      try { await window.mindblown.save('progress', { best, flightBest }); $('save-note').textContent = 'Your best score is saved.'; }
      catch { $('save-note').textContent = 'Your score could not be saved. Keep this tab open to retain it.'; }
    }
  }
}

function runSummary(finished) {
  return role === 'flight' ? { role, seconds: Math.round(run.seconds), score: Math.floor(run.score), worms: run.kills, dodges: run.dodges, finished }
    : { role, seconds: Math.round(run.seconds), spice: Math.floor(run.spice), planes: run.planes, finished };
}
function personalBest() {
  $('personal-best').textContent = [best ? `BEST HARVEST · ${best} SPICE` : '', flightBest ? `BEST FLIGHT · ${flightBest}` : ''].filter(Boolean).join('  /  ');
}
function configureRole() {
  const flying = role === 'flight';
  $('game').classList.toggle('flight-mode', flying);
  riderRoot.visible = !flying;
  if (flying) for (const plane of aircraft) plane.root.visible = false;
  for (const model of wildWormModels.slice(1)) model.root.visible = flying;
  leaderboard.setMode(role);
  $('score-label').textContent = flying ? 'SCORE' : 'SPICE';
  $('hunt-label').textContent = flying ? 'WORMS DEFEATED' : 'PLANES SWALLOWED';
  $('health-label').textContent = flying ? 'HULL' : 'RIDER';
  $('energy-label').textContent = flying ? 'BOOST' : 'SURGE';
  $('stamina-label').textContent = flying ? 'ROCKETS' : 'STAMINA';
  $('result-score-label').textContent = flying ? 'SCORE' : 'SPICE';
  $('result-hunt-label').textContent = flying ? 'WORMS' : 'PLANES';
  $('resume').innerHTML = `${flying ? 'CONTINUE THE FLIGHT' : 'CONTINUE THE RIDE'} <span>→</span>`;
  $('quit').textContent = flying ? 'End the flight' : 'End the ride';
  $('retry').innerHTML = `${flying ? 'FLY AGAIN' : 'RIDE AGAIN'} <span>↗</span>`;
  $('surge-touch').innerHTML = flying ? 'FIRE <span>⌖</span>' : 'SURGE <span>↑</span>';
  $('surge-touch').setAttribute('aria-label', flying ? 'Fire rockets' : 'Hold to surge');
  $('steer-pad').setAttribute('aria-label', flying ? 'Drag to steer and change altitude' : 'Drag to steer, dive, and fly');
  $('target').setAttribute('aria-label', flying ? 'Worm position' : 'Aircraft position');
  $('intercept').setAttribute('aria-label', flying ? 'Rocket aim position' : 'Aircraft intercept position');
  $('tutorial').innerHTML = flying ? '<span><kbd>A</kbd><kbd>D</kbd> steer · <kbd>↑</kbd><kbd>↓</kbd> climb / descend</span><span>MOUSE aim · HOLD CLICK fire · <kbd>SHIFT</kbd> boost · <kbd>C</kbd> cockpit</span><span class="touch-hint">Drag to fly · Tap a worm to fire</span>' : '<span><kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd> steer</span><span>Hold <kbd>SPACE</kbd> to surge</span><span><kbd>↑</kbd> fly · <kbd>↓</kbd> dive · Return to restore stamina</span><span class="touch-hint">Drag up to fly · Return to restore stamina</span>';
  $('warning').innerHTML = '<span>⌖</span> BOMB LOCK · DIVE DEEP';
  for (const id of ['target', 'intercept', 'hunt-hint', 'worm-health', 'warning']) $(id).hidden = true;
}

function updateHero(dt, actor = run, model = { root: wormRoot, uniforms: wormUniforms, hero }) {
  const path = actor.trail || trail, uniforms = model.uniforms, root = model.root;
  const y = heightAt(actor.x, actor.z);
  if (actor.traveled > path.at(-1).distance + .6) path.push({ distance: actor.traveled, x: actor.x, z: actor.z, offset: actor.offset });
  else path.at(-1).offset = actor.offset;
  if (role === 'flight' && actor.phase === 'dead' && actor.age > 2.2) for (const point of path) point.offset = Math.max(-45, point.offset - dt * 16);
  while (path.length > 2 && path[1].distance < actor.traveled - wormLength - 80) path.shift();
  uniforms.wormHead.value.set(actor.x, actor.z);
  uniforms.wormForward.value.set(Math.sin(actor.heading), Math.cos(actor.heading));
  uniforms.wormLength.value = wormLength;
  for (let i = 0; i < 32; i++) {
    const point = trailPoint(path, actor.traveled - i * wormLength / 31);
    uniforms.wormOffsets.value[i] = point.offset; uniforms.wormTrail.value[i].set(point.x, point.z);
  }
  root.position.set(actor.x, y - 5 + Math.sin(clock * 1.3) * .45, actor.z);
  root.rotation.set(0, actor.heading, input.steer * (mode === 'playing' && role === 'worm' ? .025 : 0), 'YXZ');
  uniforms.baseHeight.value = y; uniforms.wormBaseY.value = root.position.y;
  uniforms.wormHit.value = actor.hitFlash || 0;
  for (let i = 0; i < 10; i++) {
    const wound = actor.wounds?.[i];
    uniforms.wormWounds.value[i].set(wound?.along || 0, wound?.angle || 0, wound?.radius || 0, wound?.depth || 0);
    uniforms.wormWoundHeat.value[i] = wound ? Math.exp(-Math.max(0, actor.seconds - wound.at) * 1.6) : 0;
  }
  uniforms.wormDeath.value = actor.phase === 'dead' ? Math.min(1.2, actor.age / 1.8) : 0;
  uniforms.wormDeathOrigin.value = actor.wounds?.[actor.lastWound]?.along || 0;
  uniforms.wormGulp.value = clock - lastGulp; uniforms.sandTime.value = clock;
  if (rider && role === 'worm') {
    const saddle = trailPoint(path, actor.traveled - 22), front = trailPoint(path, actor.traveled - 18), back = trailPoint(path, actor.traveled - 26);
    const pitch = Math.atan(clamp((heightAt(front.x, front.z) + front.offset - heightAt(back.x, back.z) - back.offset) / 8, -1.6, 1.6));
    const yaw = Math.atan2(front.x - back.x, front.z - back.z), crest = wormHeight - .55;
    const dx = saddle.x - actor.x - Math.sin(yaw) * Math.sin(pitch) * crest;
    const dz = saddle.z - actor.z - Math.cos(yaw) * Math.sin(pitch) * crest;
    riderRoot.position.set(dx * Math.cos(actor.heading) - dz * Math.sin(actor.heading), heightAt(saddle.x, saddle.z) - y + saddle.offset + Math.cos(pitch) * crest, dx * Math.sin(actor.heading) + dz * Math.cos(actor.heading));
    riderRoot.rotation.set(-pitch + (actor.surging ? .07 : 0), yaw - actor.heading, Math.sin(clock * 2.5) * .012 + input.steer * .1, 'YXZ');
  }
  if (model.hero) model.hero.rotation.x = Math.sin(clock * 1.3) * .006;
  const rise = Math.max(0, role === 'flight' ? run.offset : actor.offset);
  const focus = role === 'flight' ? run : actor, focusY = heightAt(focus.x, focus.z);
  light.position.set(focus.x - 200, focusY + 100 + rise, focus.z + 220); light.target.position.set(focus.x, focusY + rise, focus.z - 35);
  const forward = new T.Vector3(Math.sin(actor.heading), 0, Math.cos(actor.heading));
  mouth.set(actor.x + forward.x * 4, y - 5 + actor.offset, actor.z + forward.z * 4);
  const front = trailPoint(path, actor.traveled - 5), back = trailPoint(path, actor.traveled - 15);
  const slope = (heightAt(front.x, front.z) + front.offset - heightAt(back.x, back.z) - back.offset) / 10;
  mouthDirection.set(forward.x, clamp(slope, -1.6, 1.6), forward.z).normalize();
}

function resetAircraft(plane, ahead = 550) {
  const lanes = [0, -95, 105], f = new T.Vector3(Math.sin(run.heading), 0, Math.cos(run.heading)), right = new T.Vector3(-f.z, 0, f.x);
  const lane = plane.index % 3;
  plane.lastPass = -20; plane.passSound = null; plane.lastDistance = Infinity;
  plane.phase = 'hunting'; plane.rewarded = false; plane.age = 0; plane.heading = run.heading;
  plane.forward = f; plane.right = right;
  const x = run.x + f.x * ahead + right.x * lanes[lane], z = run.z + f.z * ahead + right.z * lanes[lane];
  plane.root.position.set(x, heightAt(x, z) + 65 + lane * 15, z);
  const wave = Math.sin(run.seconds * .22 + plane.index * 1.7) * 26;
  plane.path = plane.root.position.clone().addScaledVector(right, -wave);
  plane.altitude = plane.root.position.y; plane.root.scale.setScalar(1.75); plane.root.visible = true;
  plane.vx = f.x * (19 + lane * 4); plane.vz = f.z * (19 + lane * 4); plane.vy = 0;
}
function updateAircraft(dt) {
  if (role === 'flight' && mode !== 'menu' && mode !== 'loading') {
    for (const p of aircraft) p.root.visible = false;
    return;
  }
  let nearest = Infinity, candidate = null;
  for (const plane of aircraft) {
    const i = plane.index;
    if (mode === 'menu' || mode === 'loading') {
      const x = Math.sin(clock * .17 + i * 2.4) * (140 + i * 35), z = 130 + Math.sin(clock * .22 + i * 1.7) * 120 + i * 90;
      plane.root.position.set(x, heightAt(x, z) + 78 + i * 20, z);
      plane.root.rotation.set(0, Math.PI + Math.cos(clock * .17 + i * 2.4) * .48, Math.sin(clock * .17 + i * 2.4) * .13);
    } else if (mode === 'playing') {
      if (plane.phase === 'gone') {
        if (run.seconds > plane.respawnAt) resetAircraft(plane, 340 + i % 3 * 90);
        else continue;
      }
      if (plane.phase === 'swallowing') {
        plane.age += dt;
        const t = clamp(plane.age / 1.1, 0, 1), ease = t * t * (3 - 2 * t);
        const throat = mouth.clone().addScaledVector(mouthDirection, -14 * t);
        plane.root.position.lerpVectors(plane.caughtAt, throat, ease);
        plane.root.scale.setScalar(1.75 * (1 - t * .94));
        plane.root.rotation.z += dt * 2.5; plane.root.rotation.x += dt * 1.2;
        for (const w of plane.wings) w.wing.rotation.z = w.side * (1.45 * ease + .12);
        if (t === 1) {
          const reward = devourPlane(run, plane);
          plane.phase = 'gone'; plane.root.visible = false; plane.respawnAt = run.seconds + 2.5;
          lastGulp = clock; biteKick = 1;
          announce(`${run.chain > 1 ? run.chain + ' IN A ROW' : 'AIRCRAFT SWALLOWED'}\n+${reward} SPICE · SURGE RESTORED`, 2.5);
          $('meal-flash').classList.remove('show'); void $('meal-flash').offsetWidth; $('meal-flash').classList.add('show');
        }
        continue;
      }
      const previous = plane.root.position.clone(), speed = 19 + i % 3 * 4;
      plane.path.addScaledVector(plane.forward, speed * dt);
      const wave = Math.sin(run.seconds * .22 + i * 1.7) * 26;
      plane.root.position.x = plane.path.x + plane.right.x * wave;
      plane.root.position.z = plane.path.z + plane.right.z * wave;
      const altitude = Math.max(plane.altitude + Math.sin(run.seconds * .7 + i) * 5, heightAt(plane.root.position.x, plane.root.position.z) + 48);
      plane.root.position.y += (altitude - plane.root.position.y) * (1 - Math.exp(-dt * 2));
      if (dt > 0) { plane.vx = (plane.root.position.x - previous.x) / dt; plane.vz = (plane.root.position.z - previous.z) / dt; plane.vy = clamp((plane.root.position.y - previous.y) / dt, -4, 4); }
      const heading = Math.atan2(plane.vx, plane.vz);
      plane.root.rotation.set(Math.sin(clock * .6) * .025, heading, Math.sin(heading - plane.heading) * -.4);
      if (Math.hypot(plane.root.position.x - run.x, plane.root.position.z - run.z) > 1600) resetAircraft(plane, 540 + i * 120);
      if (run.offset > 15 && mouthContact(previousMouth, mouth, plane.root.position, mouthDirection, plane === assistTarget)) {
        plane.phase = 'swallowing'; plane.age = 0; plane.caughtAt = plane.root.position.clone(); biteKick = .45; lastCapture = clock;
        assistTarget = null;
        if (plane.passSound?.alive) plane.passSound.mix(.05, 0);
        playEffect('plane-swallow', { volume: 1 });
        continue;
      }
      const distance = mouth.distanceTo(plane.root.position);
      if (distance < 230 && distance < plane.lastDistance && run.seconds > plane.lastPass + 12 && run.seconds > nextFlyby) {
        plane.passSound = playEffect('aircraft-pass', spatialSound(plane.root.position, .65));
        if (plane.passSound) { plane.lastPass = run.seconds; nextFlyby = run.seconds + 4.2; }
      }
      if (plane.passSound?.alive) {
        const mix = spatialSound(plane.root.position, .65); plane.passSound.mix(mix.volume, mix.pan);
      }
      plane.lastDistance = distance;
      if (distance < nearest) { nearest = distance; candidate = plane; }
    }
    for (const w of plane.wings) w.wing.rotation.z = w.side * (.1 + Math.sin(clock * 34 + w.phase) * .24);
  }
  if (assistTarget?.phase === 'hunting') huntTarget = assistTarget;
  else if (!huntTarget || huntTarget.phase !== 'hunting' || mouth.distanceTo(huntTarget.root.position) > 1400 || candidate && nearest < mouth.distanceTo(huntTarget.root.position) * .45) huntTarget = candidate;
  previousMouth.copy(mouth); biteKick = Math.max(0, biteKick - dt * 2.4);
}

function assistedControls() {
  if (assistTarget && (assistTarget.phase !== 'hunting' || run.seconds > assistUntil)) assistTarget = null;
  const plane = assistTarget || huntTarget;
  if (!plane || plane.phase !== 'hunting' || aircraft.some(p => p.phase === 'swallowing')) return input;
  const p = plane.root.position;
  const controls = huntAssist(run, mouth, { x: p.x, y: p.y, z: p.z, vx: plane.vx, vy: plane.vy, vz: plane.vz }, input, !!assistTarget);
  if (!controls) { assistTarget = null; return input; }
  if (!assistTarget) { assistTarget = plane; assistUntil = run.seconds + 5.5; }
  return { ...input, ...controls };
}

function updateHazards(dt, before) {
  invulnerable = Math.max(0, invulnerable - dt);
  if (run.seconds > nextBomb) {
    spawnBomb(); nextBomb = run.seconds + Math.max(1.6, 4.1 - run.seconds * .025);
    if (run.seconds > 34 && random() > .6) secondBombAt = run.seconds + .45;
  }
  if (run.seconds > secondBombAt) { spawnBomb(); secondBombAt = Infinity; }
  let danger = false;
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.age += dt;
    const t = clamp(b.age / b.flight, 0, 1);
    b.ring.material.opacity = .35 + .45 * Math.pow(Math.sin(clock * 8), 2);
    b.inner.material.opacity = .04 + t * .13;
    b.body.position.set(b.fromX + (b.x - b.fromX) * t, b.y + (1 - t * t) * (b.fromY - b.y), b.fromZ + (b.z - b.fromZ) * t);
    b.body.rotation.x = .35;
    const distance = Math.hypot(b.x - run.x, b.z - run.z);
    if (t > .4 && distance < tune.blast_radius + 40 && run.offset > -22 && run.offset < tune.blast_radius + 9) danger = true;
    if (t >= 1) {
      explode(b.x, b.z, Math.max(.25, 1 - distance / 240));
      const damage = blastDamage(distance, tune.blast_radius + 9, run.offset);
      if (damage) hit(damage);
      scene.remove(b.group); b.ring.geometry.dispose(); b.ring.material.dispose(); b.inner.geometry.dispose(); b.inner.material.dispose(); b.body.geometry.dispose(); bombs.splice(i, 1);
    }
  }
  $('warning').hidden = !danger || mode !== 'playing';
  const planned = Math.hypot(run.x - before.x, run.z - before.z);
  for (const rock of desert.obstacles) {
    if (mode !== 'playing' || Math.hypot(rock.x - run.x, rock.z - run.z) > rock.radius + 45) continue;
    const contact = collideRock(before, run, rock, 22);
    if (!contact) continue;
    run.x = contact.x; run.z = contact.z;
    if (contact.top) { run.offset = contact.y - heightAt(run.x, run.z) + 5; run.verticalSpeed = 0; }
    if (contact.impact > 12) {
      run.speed = Math.min(run.speed, 12);
      if (invulnerable <= 0 && clock >= nextRockHit) {
        nextRockHit = clock + 2.5;
        sand.rockImpact(contact, run);
        playEffect('rock-hit', { volume: .95 });
        hit(rock.kind === 'cliff' ? 28 : 18);
        if (mode === 'playing') announce('ROCK IMPACT · STEER CLEAR', 2);
      }
    }
  }
  run.traveled = before.traveled + Math.min(planned, Math.hypot(run.x - before.x, run.z - before.z));
}
function updateBursts(dt) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.age += dt;
    for (const p of b.parts) {
      const t = b.age;
      p.sprite.position.set(p.x * t * .65, Math.max(1, p.y * t - 7 * t * t), p.z * t * .65);
      p.sprite.scale.setScalar(p.size * (.3 + t * .8));
      p.sprite.material.opacity = Math.max(0, .85 - t * .24);
      if (!b.sand && b.parts.indexOf(p) < 3 && t > .2) p.sprite.material.color.setHex(0x9e825c);
    }
    b.flash.scale.setScalar(1 + b.age * 6); b.flash.material.opacity = Math.max(0, .6 - b.age * 3);
    if (b.age > 3.5) {
      scene.remove(b.group); for (const p of b.parts) p.sprite.material.dispose(); b.flash.geometry.dispose(); b.flash.material.dispose(); bursts.splice(i, 1);
    }
  }
}
function updateFields(dt) {
  let collecting = false;
  for (const f of fields) {
    const visible = Math.hypot(f.x - run.x, f.z - run.z) < 1700 && f.remaining > 0;
    f.mesh.visible = visible; f.motes.visible = visible;
    if (!visible) continue;
    f.motes.rotation.y = Math.sin(clock * .2) * .002;
    if (mode === 'playing' && role === 'worm' && run.offset < 8 && run.offset > -25 && Math.hypot(f.x - run.x, f.z - run.z) < f.radius + 13) {
      collectSpice(run, f, dt, tune.spice_rate); collecting = true;
      f.mesh.material.opacity = .2 + f.remaining / 180 * .47;
    }
  }
  $('spice-feedback').style.opacity = collecting ? '1' : '0';
}
function updateCamera(dt, snap = false) {
  if (role === 'flight' && mode !== 'menu' && mode !== 'loading') { flight.updateCamera(dt, snap); sky.position.copy(camera.position); return; }
  const y = heightAt(run.x, run.z), f = new T.Vector3(Math.sin(run.heading), 0, Math.cos(run.heading));
  const side = new T.Vector3(-f.z, 0, f.x), rise = Math.max(0, run.offset);
  const air = T.MathUtils.smoothstep(rise, 12, 65), buried = T.MathUtils.smoothstep(-run.offset, 4, 20);
  const saddle = Math.max(0, trailOffset(trail, run.traveled - 22));
  if (mode === 'menu' || mode === 'loading') {
    const angle = clock * (reducedMotion ? 0 : .018);
    wantedCamera.set(80 + Math.sin(angle) * 12, y + 40, 92 + Math.cos(angle) * 8);
    wantedLook.set(-21, y + 4, -23);
  } else if (cameraMode === 1) {
    wantedCamera.copy(wormRoot.position).addScaledVector(f, -38).addScaledVector(side, 6);
    wantedCamera.y = y + wormHeight + 10 + saddle + buried * 28;
    wantedLook.copy(wormRoot.position).addScaledVector(f, 125);
    wantedLook.y = y + 18 + rise + Math.max(0, mouthDirection.y) * 65;
  } else if (cameraMode === 2) {
    const framing = Math.max(1, .85 / camera.aspect);
    wantedCamera.copy(wormRoot.position).addScaledVector(f, 70 * framing).addScaledVector(side, 125 * framing);
    wantedCamera.y = y + 65 * framing + rise + buried * 18;
    wantedLook.copy(wormRoot.position).addScaledVector(f, -18); wantedLook.y = y + 4 + rise;
  } else {
    wantedCamera.copy(wormRoot.position).addScaledVector(f, -80 - air * 35 - buried * 18).addScaledVector(side, 8 + air * 52 + buried * 70);
    wantedCamera.y = y + 40 + rise + buried * 40 + biteKick * 3;
    wantedLook.copy(wormRoot.position).addScaledVector(f, 100 - air * 65 - buried * 120);
    wantedLook.y = y + 16 + rise - buried * 9;
    if (huntTarget && air > 0 && huntTarget.root.position.clone().sub(wormRoot.position).dot(f) > 0) wantedLook.lerp(huntTarget.root.position, (touch ? .22 : .12) * air);
    if (!reducedMotion && clock - lastCapture < 1.65) {
      const framing = Math.max(1, .8 / camera.aspect);
      wantedCamera.copy(wormRoot.position).addScaledVector(f, 104 * framing).addScaledVector(side, 70 * framing);
      wantedCamera.y = y + rise + 44 * framing;
      wantedLook.copy(mouth).addScaledVector(f, -6);
    }
  }
  const bodyRise = Math.max(0, trailOffset(trail, run.traveled - (cameraMode === 1 ? 38 : 80)));
  const clearance = mode === 'menu' || cameraMode === 2 || air > .5 ? 20 : wormHeight + 12 + bodyRise;
  wantedCamera.y = Math.max(wantedCamera.y, heightAt(wantedCamera.x, wantedCamera.z) + clearance);
  if (cameraMode === 2 && mode !== 'menu' && mode !== 'loading') {
    const sightHeight = y + Math.max(4, rise - wormHeight - 5);
    for (let i = 1; i < 12; i++) {
      const t = i / 12, x = wantedLook.x + (wantedCamera.x - wantedLook.x) * t, z = wantedLook.z + (wantedCamera.z - wantedLook.z) * t;
      wantedCamera.y = Math.max(wantedCamera.y, (heightAt(x, z) + 6 - sightHeight * (1 - t)) / t);
    }
  }
  const capture = !reducedMotion && cameraMode === 0 && clock - lastCapture < 1.65;
  const a = snap ? 1 : 1 - Math.exp(-dt * (capture ? 9 : 3.6));
  camera.position.lerp(wantedCamera, a); look.lerp(wantedLook, a);
  camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + clearance);
  if (!reducedMotion && mode === 'playing') {
    const shake = biteKick * .9 + sand.shake + (invulnerable > 1 ? .5 : run.surging ? .12 : .035);
    camera.position.x += (Math.sin(clock * 31) + Math.sin(clock * 47) * .35) * shake;
    camera.position.y += (Math.cos(clock * 27) + Math.sin(clock * 39) * .3) * shake * .65;
  }
  camera.lookAt(look);
  if (!reducedMotion && mode === 'playing') camera.rotateZ(Math.sin(clock * 23) * sand.shake * .005);
  const targetFov = mode !== 'playing' ? 52 : (cameraMode === 1 ? 64 : 52) + (reducedMotion ? 0 : air * 7 + clamp((run.speed - tune.speed) * .08, 0, 6) - biteKick * 4) + (run.surging ? 4 : 0);
  camera.fov += (targetFov - camera.fov) * a; camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
}
function updateTargetHud() {
  const marker = $('target'), hint = $('hunt-hint'), lead = $('intercept');
  if (!huntTarget || mode !== 'playing') { marker.hidden = true; hint.hidden = true; lead.hidden = true; guideState = null; return; }
  const point = huntTarget.root.position;
  const guide = interceptGuide(run, mouth, { x: point.x, y: point.y, z: point.z, vx: huntTarget.vx, vy: huntTarget.vy, vz: huntTarget.vz });
  const degrees = Math.round(Math.abs(guide.bearing) * 180 / Math.PI), turn = degrees > 6 ? guide.bearing > 0 ? 'LEFT' : 'RIGHT' : 'CENTER';
  let action;
  if (run.recovering) action = run.offset === 0 ? 'RECOVER STAMINA AT THE SURFACE' : 'RETURNING TO THE SURFACE';
  else if (run.stamina < 28) action = '↓ LAND · LOW STAMINA';
  else if (run.offset < -3) action = '↑ RETURN TO THE SURFACE';
  else if (run.offset < 5) action = degrees > 22 ? 'ALIGN BEFORE YOU LAUNCH' : guide.time > 4.6 ? 'CLOSE THE DISTANCE' : '↑ FLY NOW';
  else if (guide.altitude > 14) action = `↑ CLIMB ${Math.round(guide.altitude)} M`;
  else if (guide.altitude < -14) action = `↓ DESCEND ${Math.round(-guide.altitude)} M`;
  else if (run.verticalSpeed > 12) action = '↓ LEVEL OUT';
  else if (run.verticalSpeed < -12) action = '↑ LEVEL OUT';
  else action = 'HOLD COURSE · MOUTH ON TARGET';
  hint.hidden = clock - lastCapture < 1.65;
  hint.classList.toggle('ready', !!assistTarget || action === '↑ FLY NOW' || guide.distance < 120 && Math.abs(guide.altitude) < 25);
  guideState = { ...guide, target: huntTarget.index, turn, action };
  const contacts = aircraft.filter(plane => plane.phase === 'hunting')
    .sort((a, b) => a === huntTarget ? -1 : b === huntTarget ? 1 : a.root.position.distanceToSquared(mouth) - b.root.position.distanceToSquared(mouth))
    .slice(0, 2);
  for (const plane of aircraft) {
    const dot = $('radar-' + plane.index); dot.toggleAttribute('hidden', !contacts.includes(plane));
    const dx = plane.root.position.x - run.x, dz = plane.root.position.z - run.z;
    const scale = Math.min(.084, 42 / Math.max(1, Math.hypot(dx, dz)));
    const x = (-dx * Math.cos(run.heading) + dz * Math.sin(run.heading)) * scale;
    const y = -(dx * Math.sin(run.heading) + dz * Math.cos(run.heading)) * scale;
    dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.classList.toggle('selected', plane === huntTarget);
    if (plane === huntTarget) { $('radar-line').setAttribute('x2', x); $('radar-line').setAttribute('y2', y); }
  }
  const projected = point.clone().project(camera), viewPoint = point.clone().applyMatrix4(camera.matrixWorldInverse);
  const visible = viewPoint.z < 0 && Math.abs(projected.x) < .84 && Math.abs(projected.y) < .7;
  let px = projected.x, py = projected.y;
  if (viewPoint.z > 0) { px = -px; py = -py; if (Math.abs(px) < .1) px = guide.bearing > 0 ? -2 : 2; }
  const x = clamp((px * .5 + .5) * innerWidth, 42, innerWidth - 42);
  const y = clamp((-py * .5 + .5) * innerHeight, touch ? 215 : 110, innerHeight - (touch ? 310 : 200));
  marker.hidden = clock - lastCapture < 1.65;
  marker.style.left = `${x}px`; marker.style.top = `${y}px`;
  marker.classList.toggle('offscreen', !visible);
  marker.style.setProperty('--direction', `${Math.atan2(y - innerHeight / 2, x - innerWidth / 2)}rad`);
  marker.classList.toggle('in-range', !!assistTarget || guide.distance < 120 && run.offset > 15);
  const aim = new T.Vector3(guide.aim.x, guide.aim.y, guide.aim.z).project(camera);
  lead.hidden = marker.hidden || !visible || guide.time > 8 || Math.abs(aim.x) > .8 || Math.abs(aim.y) > .68;
  lead.style.left = `${(aim.x * .5 + .5) * innerWidth}px`; lead.style.top = `${(-aim.y * .5 + .5) * innerHeight}px`;
}

function updateHud() {
  $('distance').textContent = `${(run.traveled / 1000).toFixed(1)} km`;
  const heading = (360 - run.heading * 180 / Math.PI) % 360;
  $('bearing').textContent = `${['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(heading / 45) % 8]} · ${String(Math.round(heading) % 360).padStart(3, '0')}°`;
  $('spice').textContent = String(Math.floor(run.spice)).padStart(3, '0');
  $('speed').textContent = Math.round(run.speed * 3.6);
  $('depth').textContent = run.offset < -5 ? `BURIED · ${Math.round(-run.offset)} M` : run.offset > 5 ? `AIRBORNE · ${Math.round(run.offset)} M` : 'SURFACE';
  $('planes').textContent = String(run.planes).padStart(2, '0');
  updateTargetHud();
  $('stamina').textContent = Math.ceil(run.stamina); $('stamina-fill').style.width = `${run.stamina}%`;
  $('stamina-fill').classList.toggle('low', run.stamina < 28 || run.recovering);
  $('stamina-label').textContent = run.recovering ? 'RECOVER' : 'STAMINA';
  $('health').textContent = Math.ceil(run.health); $('health-fill').style.width = `${run.health}%`;
  $('health-fill').style.background = run.health < 30 ? '#d49270' : '';
  $('energy').textContent = Math.floor(run.energy); $('energy-fill').style.width = `${run.energy}%`;
  $('tutorial').style.opacity = run.seconds > 15 ? '0' : '1';
  if (clock > messageUntil) $('message').classList.remove('show');
}

const loader = new T.GLTFLoader();
async function loadModel(path, label, fraction) {
  $('loading-label').textContent = label;
  const count = path.includes('worm') ? 3 : 2;
  let loaded = 0;
  const parts = await Promise.all(Array.from({ length: count }, async (_, index) => {
    const response = await fetch(`${path}.${index}.bin`);
    if (!response.ok) throw new Error(`Model part ${index} could not load`);
    const part = new Uint8Array(await response.arrayBuffer());
    $('loading-fill').style.width = `${fraction + ++loaded / count * 36}%`;
    return part;
  }));
  const bytes = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  const gltf = await loader.parseAsync(bytes.buffer, 'assets/');
  return gltf.scene;
}
function prepareModel(model) {
  model.traverse(child => {
    if (!child.isMesh) return;
    child.castShadow = true; child.receiveShadow = true;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const mat of materials) {
      mat.metalness = Math.min(mat.metalness || 0, .12);
      mat.roughness = Math.max(mat.roughness || 0, .8);
      if (mat.map) mat.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      mat.side = T.FrontSide;
    }
  });
}
function bindWorm(model, uniforms) {
  model.traverse(child => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material.side = T.DoubleSide;
      const bendWorm = shader => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = wormProfileGLSL + woundGLSL + groundGLSL + `uniform float baseHeight;uniform float wormBaseY;uniform float wormGulp;uniform float sandTime;
          uniform float wormHit;uniform float wormSand[32];varying float vWormSand;varying float vWormTop;varying vec3 vWormSkin;
          float wormPitch(float d){vec2 a=wormPath(d-5.),b=wormPath(d+5.);return atan(clamp((wormGround(a)+wormDepth(d-5.)-wormGround(b)-wormDepth(d+5.))*.1,-1.6,1.6));}
        ` + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 wormWorld=(modelMatrix*vec4(transformed,1.)).xyz;
          float wormAlong=-dot(wormWorld.xz-wormHead,wormForward);
          float swelling=1.+exp(-pow((wormAlong-wormGulp*90.-12.)/15.,2.))*max(0.,1.-wormGulp/1.5)*.11;
          float radialY=(wormWorld.y-wormBaseY)*swelling*(1.+sin(wormAlong*.4-sandTime*32.)*wormHit*.04),pitch=wormPitch(wormAlong);
          float across=dot(wormWorld.xz-wormHead,vec2(wormForward.y,-wormForward.x));
          vWormSkin=vec3(wormAlong,across,radialY);
          vec3 wound=woundField(vWormSkin);
          float radial=max(1.,length(vec2(across,radialY)));
          float erosion=max(.08,1.-wound.x/radial);
          float collapse=collapseAt(wormAlong);
          across*=erosion*(1.-collapse*.25);radialY*=erosion*(1.-collapse*.25);
          vec2 center=wormPath(wormAlong),tangent=wormTangent(wormAlong);
          vec3 bent=vec3(center.x,0.,center.y);
          bent.xz+=vec2(tangent.y,-tangent.x)*across-tangent*radialY*sin(pitch);
          bent.y=wormBaseY+wormGround(center)-baseHeight+wormDepth(wormAlong)+radialY*cos(pitch);
          float sandIndex=clamp(wormAlong/wormLength,0.,1.)*31.;int si=int(floor(sandIndex));
          vWormSand=mix(wormSand[si],wormSand[min(31,si+1)],fract(sandIndex));
          bent.y-=collapse*(4.+sin(wormAlong*.23)*3.);
          vWormTop=clamp(radialY/17.,0.,1.);
          transformed=(inverse(modelMatrix)*vec4(bent,1.)).xyz;
        `);
        shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          vec3 normalWorld=normalize(mat3(modelMatrix)*objectNormal);
          float normalAlong=-dot((modelMatrix*vec4(position,1.)).xz-wormHead,wormForward);
          float normalPitch=wormPitch(normalAlong),normalForward=dot(normalWorld.xz,wormForward);
          float normalAcross=dot(normalWorld.xz,vec2(wormForward.y,-wormForward.x));
          float rotatedForward=normalForward*cos(normalPitch)-normalWorld.y*sin(normalPitch);
          normalWorld.y=normalForward*sin(normalPitch)+normalWorld.y*cos(normalPitch);
          vec2 normalTangent=wormTangent(normalAlong);
          normalWorld.xz=normalTangent*rotatedForward+vec2(normalTangent.y,-normalTangent.x)*normalAcross;
          objectNormal=inverse(mat3(modelMatrix))*normalWorld;
        `);
      };
      const sandLayer = shader => {
        bendWorm(shader);
        shader.fragmentShader = woundGLSL + 'uniform float wormHit;varying float vWormSand;varying float vWormTop;varying vec3 vWormSkin;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          float sandPattern=sin(vWormSkin.x*1.7+sin(vWormSkin.y*.9)*2.)*.22+sin(vWormSkin.x*7.1+vWormSkin.z*3.7)*.1;
          float sandCover=smoothstep(.28,.75,vWormTop+sandPattern)*vWormSand*.72;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.34,.20)*(1.+sandPattern*.2),sandCover);
          vec3 wound=woundField(vWormSkin);
          float fibers=sin(vWormSkin.x*4.8+sin(vWormSkin.y*2.)*2.+vWormSkin.z*.8)*.5+.5;
          float cracks=pow(max(0.,sin(vWormSkin.x*1.7+sin(vWormSkin.y*1.2)*3.+vWormSkin.z*1.6)),18.);
          vec3 inner=mix(vec3(.075,.031,.014),vec3(.30,.12,.046),fibers*.55+clamp(wound.x/12.,0.,1.)*.45);
          diffuseColor.rgb=mix(diffuseColor.rgb,inner,wound.y);
          if(!gl_FrontFacing)diffuseColor.rgb=inner*.65;
          diffuseColor.rgb*=1.-wound.y*cracks*.72;
          float collapse=collapseAt(vWormSkin.x);
          if(collapse>.12 && woundNoise(vWormSkin*.33)<collapse*.97)discard;
        `);
        shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 craterNormal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
          if(dot(craterNormal,normal)<0.)craterNormal=-craterNormal;
          normal=normalize(mix(normal,craterNormal,wound.y*.9));
        `);
        shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.24,.035)*wound.z*.9;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.98,max(sandCover,wound.y));');
      };
      child.material.onBeforeCompile = sandLayer;
      child.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
      child.customDepthMaterial.onBeforeCompile = shader => {
        bendWorm(shader);
        shader.fragmentShader = woundGLSL + 'varying vec3 vWormSkin;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float collapse=collapseAt(vWormSkin.x);
          if(collapse>.12 && woundNoise(vWormSkin*.33)<collapse*.97)discard;
        `);
      };
    });
}

async function initialize() {
  try {
    await sand.ready;
    const config = await fetch('tune.json').then(r => r.json());
    Object.assign(tune, Object.fromEntries(Object.entries(config).map(([key, value]) => [key, value.value])));
    renderer.toneMappingExposure = tune.exposure;
    hero = await loadModel('assets/worm.glb', 'Calling the maker', 8);
    shapeWorm(hero);
    prepareModel(hero);
    flight.setSkin(hero);
    bindWorm(hero, wormUniforms);
    let box = new T.Box3().setFromObject(hero), size = box.getSize(new T.Vector3());
    if (size.x > size.z) hero.rotation.y = Math.PI / 2;
    hero.updateMatrixWorld(true);
    box = new T.Box3().setFromObject(hero); size = box.getSize(new T.Vector3());
    const center = box.getCenter(new T.Vector3());
    const scale = 34 / Math.max(size.x, size.y);
    hero.scale.setScalar(scale);
    hero.position.set(-center.x * scale, -center.y * scale, -center.z * scale - size.z * scale / 2 + 4);
    wormLength = size.z * scale; wormHeight = size.y * scale / 2;
    wormRoot.add(hero);
    wildWormModels.push({ root: wormRoot, uniforms: wormUniforms, hero });
    for (let i = 1; i < 4; i++) {
      const root = new T.Group(), copy = hero.clone(true), uniforms = createWormUniforms();
      copy.traverse(child => { if (child.isMesh) child.material = child.material.clone(); });
      bindWorm(copy, uniforms); root.add(copy); scene.add(root); root.visible = false; root.name = `wild-worm-${i}`;
      wildWormModels.push({ root, uniforms, hero: copy });
    }
    rider = await loadModel('assets/fremen.glb', 'Preparing the rider', 47);
    prepareModel(rider);
    box = new T.Box3().setFromObject(rider); size = box.getSize(new T.Vector3());
    const humanScale = 2.9 / size.y, humanCenter = box.getCenter(new T.Vector3());
    rider.scale.setScalar(humanScale);
    rider.position.set(-humanCenter.x * humanScale, -box.min.y * humanScale, -humanCenter.z * humanScale);
    rider.rotation.y = Math.PI;
    riderRoot.add(rider); riderRoot.position.set(0, wormHeight - .55, -22);
    $('loading-fill').style.width = '96%';
    $('loading-label').textContent = 'Shaping the desert light';
    flight.model.visible = true;
    for (const model of wildWormModels) model.root.visible = true;
    camera.layers.enable(1); await renderer.compileAsync(scene, camera); camera.layers.set(0);
    flight.model.visible = false;
    for (const model of wildWormModels.slice(1)) model.root.visible = false;
    $('loading-fill').style.width = '100%';
    ready = true; home();
    $('loader').style.opacity = '0'; setTimeout(() => $('loader').hidden = true, 850);
    window.__dune = { get role() { return role; }, get flight() { return flight.state; }, get run() { return { ...run }; }, get mode() { return mode; }, get camera() { return cameraMode; }, get profile() { return Array.from(wormUniforms.wormOffsets.value); }, get world() { return desert.state; }, get guide() { return guideState; }, get path() { return wormUniforms.wormTrail.value.map(p => ({ x: p.x, z: p.y })); }, get mouth() { return { x: mouth.x, y: mouth.y, z: mouth.z, direction: { x: mouthDirection.x, y: mouthDirection.y, z: mouthDirection.z } }; }, get aircraft() { return aircraft.map(p => ({ index: p.index, phase: p.phase, visible: p.root.visible, x: p.root.position.x, y: p.root.position.y, z: p.root.position.z, vx: p.vx, vy: p.vy, vz: p.vz })); }, get models() { return { wormLength, wormHeight, bodyProfile: hero.userData.bodyProfile }; }, get sand() { return sand.state; }, get sound() { return sound.state; }, get bombs() { return bombs.map(({ x, z, age, flight }) => ({ x, z, age, flight })); }, scene, renderer, render: sand.render, view: camera, get obstacles() { return desert.obstacles.map(({kind,x,z,radius,minY,maxY}) => ({kind,x,z,radius,minY,maxY})); }, start, home };
  } catch (error) {
    console.error('The desert could not load.', error);
    $('loading-label').textContent = 'The desert could not load. Check your connection.';
    $('load-retry').hidden = false;
  }
}

$('start').onclick = () => start('worm'); $('start-flight').onclick = () => start('flight'); $('retry').onclick = () => start(role); $('resume').onclick = () => setPaused(false);
$('pause').onclick = () => setPaused(true); $('quit').onclick = () => finish(true); $('result-home').onclick = home;
$('leaderboard').onclick = () => leaderboard.open(); $('result-leaderboard').onclick = () => leaderboard.open();
$('load-retry').onclick = () => location.reload();
document.querySelector('.wordmark').onclick = event => { event.preventDefault(); if (ready) { if (mode === 'playing') setPaused(true); else if (mode === 'result') home(); } };
$('sound').onclick = () => { const next = !soundOn; window.mindblown?.sound?.set(next); setSound(next); };
$('camera').onclick = () => {
  if (role === 'flight') { const view = flight.camera(); if (mode === 'playing') announce(view ? 'COCKPIT CAMERA' : 'CHASE CAMERA', 1.3); return; }
  cameraMode = (cameraMode + 1) % 3; if (mode === 'playing') announce(['CHASE CAMERA', 'RIDER CAMERA', 'CINEMATIC CAMERA'][cameraMode], 1.5);
};
window.addEventListener('keydown', event => {
  if (leaderboard.isOpen) return;
  if (mode === 'playing' && ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  keys.add(event.code);
  if (event.code === 'Space' && role === 'flight' && mode === 'playing') bombPressed = true;
  if (event.code === 'Escape' || event.code === 'KeyP') setPaused(mode === 'playing');
  if (event.code === 'KeyL' && ready) leaderboard.open();
  if (event.code === 'KeyM') $('sound').click();
  if (event.code === 'KeyC') $('camera').click();
  if (event.code === 'Enter' && !event.target.closest('button,a') && (mode === 'menu' || mode === 'result')) { event.preventDefault(); start(mode === 'result' ? role : 'worm'); }
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => { keys.clear(); releaseSteer(); releaseSurge(); releaseBoost(); bombPressed = false; mouseFire = false; if (mode === 'playing') setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'playing') setPaused(true); });
const pad = $('steer-pad');
function releaseSteer() { touchSteer = 0; touchLift = 0; $('steer-knob').style.transform = ''; }
pad.addEventListener('pointerdown', event => { pad.setPointerCapture(event.pointerId); steerTouch(event); });
function steerTouch(event) {
  if (!pad.hasPointerCapture(event.pointerId)) return;
  const rect = pad.getBoundingClientRect();
  touchSteer = clamp((event.clientX - rect.left - rect.width / 2) / 35, -1, 1);
  touchLift = clamp((rect.top + rect.height / 2 - event.clientY) / 35, -1, 1);
  if (Math.abs(touchSteer) < .15) touchSteer = 0;
  if (Math.abs(touchLift) < .15) touchLift = 0;
  $('steer-knob').style.transform = `translate(${touchSteer * 32}px,${-touchLift * 32}px)`;
}
pad.addEventListener('pointermove', steerTouch); pad.addEventListener('pointerup', releaseSteer); pad.addEventListener('pointercancel', releaseSteer); pad.addEventListener('lostpointercapture', releaseSteer);
const aimCanvas = renderer.domElement;
function canAim() { return role === 'flight' && mode === 'playing' && !leaderboard.isOpen; }
aimCanvas.addEventListener('pointermove', event => {
  if (canAim() && (event.pointerType === 'mouse' || aimCanvas.hasPointerCapture(event.pointerId))) flight.setAim(event.clientX, event.clientY);
});
aimCanvas.addEventListener('pointerdown', event => {
  if (!canAim() || event.button !== 0) return;
  event.preventDefault(); aimCanvas.setPointerCapture(event.pointerId);
  flight.setAim(event.clientX, event.clientY); mouseFire = true; bombPressed = true;
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) aimCanvas.addEventListener(name, () => { mouseFire = false; });
const surgeButton = $('surge-touch');
surgeButton.addEventListener('pointerdown', event => { surgeButton.setPointerCapture(event.pointerId); if (touch && role === 'flight') flight.autoAim(); touchSurge = true; if (role === 'flight' && mode === 'playing') bombPressed = true; surgeButton.style.background = '#d0a86a66'; });
function releaseSurge() { touchSurge = false; surgeButton.style.background = ''; }
surgeButton.addEventListener('pointerup', releaseSurge); surgeButton.addEventListener('pointercancel', releaseSurge); surgeButton.addEventListener('lostpointercapture', releaseSurge);
const boostButton = $('boost-touch');
boostButton.addEventListener('pointerdown', event => { boostButton.setPointerCapture(event.pointerId); touchBoost = true; boostButton.classList.add('active'); });
const releaseBoost = () => { touchBoost = false; boostButton.classList.remove('active'); };
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) boostButton.addEventListener(name, releaseBoost);
window.addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); if (mode === 'playing') setPaused(true); $('loading-label').textContent = 'The graphics connection stopped. Reload to return to the desert.'; $('loader').hidden = false; $('loader').style.opacity = '1'; $('load-retry').hidden = false; });
window.addEventListener('DOMContentLoaded', async () => {
  const mb = window.mindblown;
  if (mb?.sound) { setSound(mb.sound.on); mb.sound.onchange(setSound); }
  if (mb?.load) {
    try { const saved = await mb.load('progress'); best = saved?.value?.best || 0; flightBest = saved?.value?.flightBest || 0; saveLoaded = true; personalBest(); }
    catch { saveLoaded = false; }
  }
  if (mb?.tune) { Object.assign(tune, await mb.tune()); mb.tune.on(values => { Object.assign(tune, values); renderer.toneMappingExposure = tune.exposure; }); }
});

let previous = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const realDt = Math.min(.05, Math.max(0, (now - previous) / 1000)); previous = now;
  const dt = role === 'flight' && mode === 'playing' ? flight.timeStep(realDt) : realDt;
  if (mode !== 'paused') {
    clock += dt;
    if (mode === 'playing') {
      input.steer = touchSteer || ((keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0));
      input.lift = touchLift || ((keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0));
      input.surge = (role === 'flight' ? touchBoost : touchSurge || keys.has('Space')) || keys.has('ShiftLeft') || keys.has('ShiftRight');
      input.brake = keys.has('KeyX');
      if (role === 'flight') {
        flight.update(dt, input, touchSurge || mouseFire || keys.has('Space') || bombPressed); bombPressed = false;
        desert.update(run.x, run.z);
      } else {
      const before = { x: run.x, z: run.z, traveled: run.traveled, offset: run.offset, verticalSpeed: run.verticalSpeed, breaches: run.breaches, landings: run.landings };
      const wasRecovering = run.recovering;
      advance(run, assistedControls(), dt, tune);
      desert.update(run.x, run.z);
      if (!wasRecovering && run.recovering) announce('STAMINA EMPTY · RETURNING TO THE SURFACE', 2.5);
      sand.impact(sandEvent(before, run), run);
      if (run.breaches > before.breaches) playEffect('sand-breach', { volume: .9 });
      if (before.offset >= 0 && run.offset < 0 || run.landings > before.landings) playEffect('sand-dive', { volume: .85 });
      updateHazards(dt, before);
      }
    } else { input.steer = 0; input.lift = 0; input.surge = false; }
    const actor = role === 'flight' ? flight.enemy : run;
    if (role === 'flight') flight.actors.forEach((worm, i) => updateHero(dt, worm, wildWormModels[i]));
    else updateHero(dt, actor);
    for (let w = 0; w < 3; w++) for (let i = 0; i < 8; i++) {
      const u = wildWormModels[w + 1]?.uniforms, index = Math.round(i * 31 / 7);
      const p = u?.wormTrail.value[index];
      wormUniforms.otherWormTrail.value[w * 8 + i].set(p?.x || 0, p?.y || 0, role === 'flight' && u ? u.wormOffsets.value[index] : -100, role === 'flight' ? 1 : 0);
    }
    sand.update(dt, actor, actor.trail || trail, wormLength, mode === 'playing', role === 'flight' ? flight.actors.slice(1).map((worm, i) => ({ run: worm, trail: worm.trail, uniforms: wildWormModels[i + 1].uniforms })) : []); updateAircraft(dt); updateBursts(dt); updateFields(dt); updateCamera(dt);
    if (mode === 'playing') { if (role === 'flight') flight.updateHud(); else updateHud(); }
    if (clock > messageUntil) $('message').classList.remove('show');
  }
  if (ready) sand.render();
}
setSound(false); updateHero(0); updateCamera(1, true); requestAnimationFrame(frame); initialize();

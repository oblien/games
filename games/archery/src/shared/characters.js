// OWNER: architect (cosmetics may request hooks). Character + prop factory shared by town and war:
// FBX load, scale to 1.78 m, ground on the idle pose, Ranger bow on every body, two animation layers
// (legs / upper body), procedural fallback archer, arrows, bows and floating name tags.
// Cosmetics never edit this file: they post-process the returned archer (A.model) via applyOutfit / applyBowLook.
import { motionK } from '../fx/comfort.js';
import {loadFantasy} from '../cosmetics/fantasy.js';
import { THREE, FBXLoader, SkeletonUtils } from "./three.js";
import { CFG, drawFrac } from "../sim.js";
import { CHARS, CHAR_URL, CHAR_WEAPON, clamp } from "./constants.js";

const arrowGeo = {
  shaft: new THREE.CylinderGeometry(0.011, 0.011, 0.78, 5).rotateX(Math.PI / 2).translate(0, 0, -0.39),
  head: new THREE.ConeGeometry(0.028, 0.09, 6).rotateX(Math.PI / 2).translate(0, 0, 0.03),
  fl1: new THREE.PlaneGeometry(0.035, 0.16).rotateX(Math.PI / 2).translate(0, 0, -0.7),
  fl2: new THREE.PlaneGeometry(0.035, 0.16).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(0, 0, -0.7),
};
const shaftMat = new THREE.MeshStandardMaterial({ color: 0x8b6236, roughness: 0.9 });
const headMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.6, roughness: 0.4 });
const fletchMats = {};
export function makeArrow(color) {
  const fm = fletchMats[color] || (fletchMats[color] = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.8 }));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(arrowGeo.shaft, shaftMat), new THREE.Mesh(arrowGeo.head, headMat), new THREE.Mesh(arrowGeo.fl1, fm), new THREE.Mesh(arrowGeo.fl2, fm));
  g.children.forEach(c => { c.castShadow = true; });
  return g;
}
// A bow whose grip sits at the group origin; it shoots toward +Z
export function makeBow(R = 0.52, thick = 0.026, color = 0x5b3417) {
  const arc = Math.PI * 0.62, g = new THREE.Group();
  const limb = new THREE.Mesh(new THREE.TorusGeometry(R, thick, 6, 24, arc), new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  limb.rotation.z = -arc / 2; const holder = new THREE.Group(); holder.add(limb); holder.rotation.y = -Math.PI / 2; holder.position.z = -R;
  limb.castShadow = true; g.add(holder);
  const tipY = R * Math.sin(arc / 2), tipZ = -R + R * Math.cos(arc / 2);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([0, tipY, tipZ, 0, 0, tipZ, 0, -tipY, tipZ], 3));
  const string = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xf2ecd8 })); g.add(string);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(thick * 1.6, thick * 1.6, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0x2e1d10 })); g.add(grip);
  return { g, string, tipZ, nocked: null,
    setDraw(f, color) {
      const pull = tipZ - 0.06 - 0.5 * f, a = string.geometry.attributes.position; a.setZ(1, f > 0 ? pull : tipZ); a.needsUpdate = true;
      if (f > 0) { if (!this.nocked) { this.nocked = makeArrow(color); g.add(this.nocked); } this.nocked.position.set(0, 0, pull + 0.78); this.nocked.visible = true; }
      else if (this.nocked) this.nocked.visible = false;
    } };
}
const nameTagFont = '700 30px system-ui,sans-serif';
export function makeTag() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  spr.scale.set(1.4, 0.44, 1); spr.position.y = 2.25; return { spr, c, tex, hp: -1 };
}
/** color (optional): name ink, e.g. a team colour. tag.key caches name|hp|color so callers can redraw on any change. */
export function drawTag(tag, name, hp, color) {
  const g = tag.c.getContext('2d'); g.clearRect(0, 0, 256, 80);
  g.font = nameTagFont; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(name, 128, 36);
  g.fillStyle = color || '#f6f1e2'; g.fillText(name, 128, 36);
  const k = Math.max(0, Math.min(1, hp / CFG.HP));   // health bar
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(72, 48, 112, 16);
  g.fillStyle = k > 0.34 ? '#ff4b3e' : '#ff9a3e'; g.fillRect(74, 50, 108 * k, 12);
  tag.tex.needsUpdate = true; tag.hp = hp; tag.key = name + '|' + hp + '|' + (color || '');
}
export function makeArcher(color, parent) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.5), roughness: 0.9 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe0b089, roughness: 0.8 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 1 });
  const legs = [];
  for (const sx of [-0.12, 0.12]) {
    const hip = new THREE.Group(); hip.position.set(sx, 0.72, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.7, 0.17), legMat); leg.position.y = -0.36; leg.castShadow = true;
    hip.add(leg); body.add(hip); legs.push(hip);
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.72, 10), cloth); torso.position.y = 1.07;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.07, 10), dark); belt.position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skin); head.position.y = 1.62;
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), dark);
  hood.position.set(0, 1.64, -0.02); hood.rotation.x = -0.35;
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x1e1a16 });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeM), e2 = e1.clone();
  e1.position.set(-0.07, 1.64, 0.17); e2.position.set(0.07, 1.64, 0.17);
  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x5b3a20 }));
  quiver.position.set(0.12, 1.2, -0.27); quiver.rotation.set(0.35, 0, -0.25);
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.8), new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.7), side: THREE.DoubleSide }));
  cape.position.set(0, 1.05, -0.31); cape.rotation.x = 0.12;
  [torso, belt, head, hood, quiver, cape].forEach(m => { m.castShadow = true; });
  body.add(torso, belt, head, hood, e1, e2, quiver, cape);
  const arm = new THREE.Group(); arm.position.set(0.06, 1.3, 0.3); body.add(arm);
  const bow = makeBow(0.5); bow.g.rotation.z = 0.15; arm.add(bow.g);
  const tag = makeTag(); root.add(tag.spr);
  const pins = new THREE.Group(); body.add(pins);
  if (parent) parent.add(root);
  return { root, body, legs, arm, bow, tag, pins, pinCount: -1, phase: 0 };
}

/* ---------- Character models (FBX) ---------- */
const templates = {}, clipsFor = {};
let modelsReady = false;
const clipNamed = (list, n) => list.find(a => a.name.split('|').pop() === n);
/** seconds a dead body lies before it sinks; the UAL death falls slower than the rig's own */
export let deathHold = 1.15;
const UAL_ON = new URLSearchParams(location.search).get('ual') !== '0'; // ?ual=0 = the rig's own clips
// Ranger-rig clip -> another body of the same rig: shift every position track by that body's rest offset
function fitClip(clip, from, to) {
  if (!clip) return null;
  const k = clip.clone();
  for (const t of k.tracks) {
    if (!t.name.endsWith('.position')) continue;
    const b = t.name.slice(0, -9), a = from[b], c = to[b]; if (!a || !c) continue;
    for (let j = 0; j < t.values.length; j += 3) { t.values[j] += c.x - a.x; t.values[j + 1] += c.y - a.y; t.values[j + 2] += c.z - a.z; }
  }
  return k;
}
// Keep the Ranger's cadence and hand tracks. The library sprint has
// weight transfer through the pelvis, spine and neck that Run_Holding lacks.
// Bake once, aligning the two cycles by the swing of their independent feet.
function runningSpine(classic, sprint) {
  if (!classic || !sprint) return classic;
  const count = 48, names = ['Abdomen', 'Torso', 'Neck', 'Head'];
  const track = (clip, bone, prop = 'quaternion') => clip.tracks.find(t => t.name === bone + '.' + prop);
  const lead = clip => {
    const left = track(clip, 'FootL', 'position').createInterpolant();
    const right = track(clip, 'FootR', 'position').createInterpolant();
    let x = 0, y = 0;
    for (let i = 0; i < count; i++) {
      const t = i * clip.duration / count, angle = 2 * Math.PI * i / count;
      const step = left.evaluate(t)[2] - right.evaluate(t)[2];
      x += step * Math.cos(angle); y += step * Math.sin(angle);
    }
    return Math.atan2(y, x) / (2 * Math.PI);
  };
  const front = lead(classic), contact = front + .18, offset = lead(sprint) - front;
  const result = classic.clone();
  const channels = clip => Object.fromEntries(['Body','Hips',...names].map(n => [n, track(clip,n).createInterpolant()]));
  const base = channels(classic), pack = channels(sprint);
  const read = (set, n, t) => new THREE.Quaternion().fromArray(set[n].evaluate(t)).normalize();
  const pelvis = (set, t) => read(set, 'Body', t).multiply(read(set, 'Hips', t));
  const times = Array.from({ length: count + 1 }, (_, i) => classic.duration * i / count);
  for (const name of names) {
    const values = [];
    for (let i = 0; i <= count; i++) {
      const t = times[i], u = ((i / count + offset + 1) % 1) * sprint.duration;
      const q = read(pack, name, u);
      // Transfer the lean above the hip joint so the feet stay in place.
      if (name === 'Abdomen') q.premultiply(pelvis(pack, u)).premultiply(pelvis(base, t).invert());
      const pose = read(base, name, t).slerp(q, .4);
      // Run_Holding compresses much further than the sprint. Let the waist
      // flex into each landing and shift weight over the planted leg.
      if (name === 'Abdomen' || name === 'Neck') {
        const step = 2 * Math.PI * (i / count - contact);
        const amount = name === 'Abdomen' ? 1 : -.65;
        pose.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(
          amount * .058 * Math.cos(2 * step), 0, -amount * .056 * Math.cos(step)
        )));
      }
      pose.toArray(values, i * 4);
    }
    const original = track(result, name);
    result.tracks[result.tracks.indexOf(original)] = new THREE.QuaternionKeyframeTrack(original.name, times, values);
  }
  return result;
}
// Resample the sparse keys once on the source rig, before fitting the six
// bodies. Wrap the stride, but hold the ends of a one-shot tumble. Leave
// the bow arm and the upper-body run tracks on their original clock.
function smoothMotion(clip, loop) {
  if (!clip) return clip;
  const result = new THREE.AnimationClip(clip.name, clip.duration, []), count = 96;
  const times = Array.from({ length: count + 1 }, (_, i) => clip.duration * i / count);
  const sigma = loop ? 5.5 : 4, radius = Math.ceil(3 * sigma);
  const weights = Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-.5 * ((i - radius) / sigma) ** 2));
  result.tracks = clip.tracks.map(track => {
    if (loop && !/^(Body|Hips|UpperLeg[LR]|LowerLeg[LR]|Foot[LR])\./.test(track.name)) return track;
    const rotation = track.name.endsWith('.quaternion');
    if (!rotation && !track.name.endsWith('.position')) return track;
    // The right foot crosses the entire stance in two source frames.
    // Mirror the left leg half a cycle later, keeping the rig's hip width.
    const mirror = loop && /^(UpperLeg|LowerLeg|Foot)R\./.test(track.name)
      && clip.tracks.find(t => t.name === track.name.replace('R.', 'L.'));
    const sampler = track.createInterpolant(), other = mirror && mirror.createInterpolant();
    const size = rotation ? 4 : 3;
    const keys = times.map((t, i) => {
      const key = sampler.evaluate(t).slice();
      const opposite = times[(i + count / 2) % count];
      if (loop && track.name === 'Body.position') key[1] = (key[1] + sampler.evaluate(opposite)[1]) / 2;
      if (other) {
        const src = other.evaluate(opposite);
        if (rotation) key.set([src[0], -src[1], -src[2], src[3]]);
        else { key[1] = src[1]; key[2] = src[2]; }
      }
      return key;
    });
    const values = new Float32Array(times.length * size);
    for (let i = 0; i <= count; i++) {
      const center = keys[loop ? i % count : i], start = size * i;
      let total = 0;
      for (let j = -radius; j <= radius; j++) {
        const key = keys[loop ? (i + j + count) % count : clamp(i + j, 0, count)];
        let w = weights[j + radius];
        total += w;
        // q and -q represent the same orientation. Average on one hemisphere.
        if (rotation && key[0]*center[0] + key[1]*center[1] + key[2]*center[2] + key[3]*center[3] < 0) w = -w;
        for (let k = 0; k < size; k++) values[start + k] += key[k] * w;
      }
      if (rotation) total = Math.hypot(values[start], values[start+1], values[start+2], values[start+3]);
      for (let k = 0; k < size; k++) values[start + k] /= total;
    }
    const Track = rotation ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
    return new Track(track.name, times, values);
  });
  return result;
}
// hooks: file(url, 0..1) while downloading, step(0..1) while preparing (awaited: it hands the browser a frame in between)
export async function loadCharacters({ file = () => {}, step = async () => {} } = {}) {
  if (!FBXLoader || !SkeletonUtils) return false;
  const raw = new THREE.FileLoader(); raw.setResponseType('arraybuffer');
  const fetchFbx = url => raw.loadAsync(url, e => file(url, e.total ? e.loaded / e.total : 0)).then(b => { file(url, 1); return b; });
  const fbx = new FBXLoader(), tl = new THREE.TextureLoader();
  const loadTex = n => { const t = tl.load(`assets/${n}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const fantasy=loadFantasy().catch(e=>console.warn('Fantasy models unavailable',e));
  const bowTex = loadTex('Ranger_Bow_Texture');
  const clips = UAL_ON ? fetchFbx('assets/anim/ual.fbx').catch(() => null) : null;
  const files = await Promise.all(CHARS.map(c => fetchFbx(CHAR_URL[c])));
  const ualFile = await clips; await fantasy;
  const objs = [], work = CHARS.length * 2 + 1; let did = 0;
  for (const b of files) { objs.push(fbx.parse(b, 'assets/')); await step(++did / work); }
  const ranger = objs[0];
  // Retargeted Universal Animation Library clips (CC0, tools/blender/retarget.py), baked on the Ranger rig
  let ual = null; try { ual = ualFile && fbx.parse(ualFile, 'assets/anim/'); } catch (e) { console.warn('animation library unavailable', e); }
  // Keep the classic bow arm. A free sprint swing would sweep the bow through the legs.
  const bowRun = smoothMotion(runningSpine(clipNamed(ranger.animations, 'Run_Holding'), ual && clipNamed(ual.animations, 'Run_UAL')), true);
  const tumble = ual && smoothMotion(clipNamed(ual.animations, 'Roll_UAL'), false);
  await step(++did / work);
  if (ual && clipNamed(ual.animations, 'Death_UAL')) deathHold = 1.9;
  // First bone of each name only: the Wizard file nests an all-zero copy of every bone inside the real one.
  const restPos = objs.map(o => { const r = {}; o.traverse(b => { if (b.isBone && !r[b.name]) r[b.name] = b.position.clone(); }); return r; });
  CHARS.forEach((c, i) => {
    const obj = objs[i], tex = loadTex(`${c}_Texture`);
    obj.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      const conv = m => new THREE.MeshStandardMaterial({ name: m.name, map: /bow/i.test(m.name) ? bowTex : tex, roughness: 0.85, metalness: 0 });
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    });
  });
  // give every character the Ranger's bow, attached to the same bone
  const rb = ranger.getObjectByName('Ranger_Bow');
  // Keep the original idle socket. All bodies copy it from the Ranger.
  if (rb && !rb.isSkinnedMesh) rb.position.add(new THREE.Vector3(0.17 * rb.scale.x, 0, 0).applyQuaternion(rb.quaternion));
  for (const [i, c] of CHARS.entries()) {
    const obj = objs[i];
    if (CHAR_WEAPON[c]) { const w = obj.getObjectByName(CHAR_WEAPON[c]); if (w) w.visible = false; }
    if (i > 0 && rb && rb.parent) {
      const parent = (rb.parent === ranger ? obj : obj.getObjectByName(rb.parent.name)) || obj;
      let b = null;
      if (rb.isSkinnedMesh) {
        const bones = rb.skeleton.bones.map(x => obj.getObjectByName(x.name));
        if (bones.every(Boolean)) { b = new THREE.SkinnedMesh(rb.geometry, rb.material); b.bind(new THREE.Skeleton(bones, rb.skeleton.boneInverses), rb.bindMatrix); }
      } else b = rb.clone();
      if (b) { b.name = 'Ranger_Bow'; b.position.copy(rb.position); b.quaternion.copy(rb.quaternion); b.scale.copy(rb.scale); b.castShadow = true; b.frustumCulled = false; parent.add(b); }
    }
    // scale to 1.8 m and stand on the ground
    // measure the real skinned body in its idle pose, so the soles sit exactly on the ground
    const idleClip = (c === 'Ranger' && clipNamed(obj.animations, 'Idle_Weapon')) || clipNamed(obj.animations, 'Idle');
    const mm = new THREE.AnimationMixer(obj);
    if (idleClip) { mm.clipAction(idleClip).play(); mm.update(0); }
    obj.updateMatrixWorld(true);
    let top = -Infinity, bottom = Infinity; const v = new THREE.Vector3();
    obj.traverse(o => {
      if (!o.isSkinnedMesh || !o.visible || o.name === 'Ranger_Bow') return;
      o.skeleton.update();
      const pos = o.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) { o.getVertexPosition(j, v); v.applyMatrix4(o.matrixWorld); if (v.y < bottom) bottom = v.y; if (v.y > top) top = v.y; }
    });
    mm.stopAllAction(); mm.uncacheRoot(obj);
    if (!isFinite(top) || top <= bottom) { const box = new THREE.Box3().setFromObject(obj); top = box.max.y; bottom = box.min.y; }
    const k = 1.78 / ((top - bottom) || 1);
    obj.scale.multiplyScalar(k); obj.position.y = -bottom * k;
    const wrap = new THREE.Group(); wrap.add(obj); templates[c] = wrap;
    const own = obj.animations;
    clipsFor[c] = {
      Idle: (c === 'Ranger' && clipNamed(own, 'Idle_Weapon')) || clipNamed(own, 'Idle'),
      Run: (i === 0 ? bowRun : fitClip(bowRun, restPos[0], restPos[i])) || clipNamed(own, 'Run'),
      Walk: clipNamed(own, 'Walk'), Death: (ual && fitClip(clipNamed(ual.animations, 'Death_UAL'), restPos[0], restPos[i])) || clipNamed(own, 'Death'), Roll: clipNamed(own, 'Roll'),
      Hit: clipNamed(own, 'RecieveHit'),
    };
    if (ual) for (const key of ['Idle', 'Walk', 'Jog', 'Roll', 'Hit']) {
      const clip = fitClip(key === 'Roll' ? tumble : clipNamed(ual.animations, key + '_UAL'), restPos[0], restPos[i]);
      if (clip) clipsFor[c][key] = clip;
    }
    groundCurves[c] = sampleGroundCurves(obj, wrap, clipsFor[c]);
    await step(++did / work);
  }
  modelsReady = true;
  return true;
}
// Foot grounding. The model is grounded on its idle pose, but Run, Roll and Death move the body down
// (measured: Run -14..-20 cm, Roll -18 cm, Death -35 cm), so feet and bodies sank into the ground.
// Sample, per lower-body clip, how far the lowest skinned vertex goes below the ground over the clip,
// then offset the model by that amount each frame.
const groundCurves = {}, gv = new THREE.Vector3();
const GROUND_CLIPS = ['Idle', 'Walk', 'Jog', 'Run', 'Roll', 'Death'];
const GROUND_SAMPLES = 24;
// A sole that dips for a single sample must not pop the whole body up: widen each dip, then blur it around the loop.
function softLoop(c, radius) {
  const n = GROUND_SAMPLES, at = (a, i) => a[(i + n) % n], wide = new Float32Array(n), out = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) {
    wide[i] = c[i];
    for (let d = 1; d <= radius; d++) wide[i] = Math.max(wide[i], at(c, i - d), at(c, i + d));
  }
  for (let i = 0; i < n; i++) out[i] = (at(wide, i - 2) + 2 * at(wide, i - 1) + 3 * wide[i] + 2 * at(wide, i + 1) + at(wide, i + 2)) / 9;
  out[n] = out[0]; return out;
}
// Limit the excess height of the airborne keys while keeping room for
// the soles and armour. Other clips still only lift when below ground.
function groundOffset(k, low) {
  if (!isFinite(low)) return 0;
  if (k === 'Run') return Math.max(-.060, .024 - low);
  if (k === 'Roll') return Math.max(-.22, -low);
  return Math.max(0, -low);
}
// Spread impacts across neighbouring samples without wrapping the dive
// around to the end of the recovery.
function rollGround(curve) {
  return curve.map((y, i) => {
    const at = j => curve[clamp(i + j, 0, curve.length - 1)];
    const average = (at(-2) + 4 * at(-1) + 6 * y + 4 * at(1) + at(2)) / 16;
    return Math.max(y, average) + .024;
  });
}
// Gaits share one step cycle. speed = m/s at which a gait is fully on (they cross-fade in between), stride = metres
// covered by one cycle of the clip on a 1.78 m body (measured: planted-foot speed x clip length), so feet don't slide.
// Run_Holding originally played one 0.875 s cycle at 5.5 m/s (0c7abde).
const GAITS = { Walk: { speed: 1.5, stride: 1.11 }, Jog: { speed: 3.6, stride: 4.5 }, Run: { speed: 6.2, stride: 5.5 * .875 } };
const GAIT_ORDER = ['Walk', 'Jog', 'Run'];
function sampleGroundCurves(obj, wrap, clips) {
  const out = {}, v = new THREE.Vector3(), mm = new THREE.AnimationMixer(obj);
  const skinned = []; obj.traverse(o => { if (o.isSkinnedMesh && o.visible && o.name !== 'Ranger_Bow') skinned.push(o); });
  // Walking and running, the lowest point is always on the lower legs: only those vertices need posing (a third of the work).
  const legs = new Map(); wrap.updateMatrixWorld(true);
  for (const o of skinned) {
    const pos = o.geometry.attributes.position, list = []; o.skeleton.update();
    for (let j = 0; j < pos.count; j += 2) { o.getVertexPosition(j, v); if (v.applyMatrix4(o.matrixWorld).y < 0.5) list.push(j); }
    legs.set(o, list);
  }
  for (const k of GROUND_CLIPS) {
    const clip = clips[k]; if (!clip) continue; const upright = k !== 'Roll' && k !== 'Death';
    const a = mm.clipAction(clip); a.reset(); a.setEffectiveWeight(1); a.play();
    const curve = new Float32Array(GROUND_SAMPLES + 1), feet = ['FootL', 'FootR'].map(n => obj.getObjectByName(n));
    let re = 0, im = 0;
    for (let i = 0; i <= GROUND_SAMPLES; i++) {
      a.time = clip.duration * i / GROUND_SAMPLES; mm.update(0); wrap.updateMatrixWorld(true);
      let low = Infinity;
      for (const o of skinned) {
        o.skeleton.update(); const pos = o.geometry.attributes.position;
        const list = upright ? legs.get(o) : null, n = list ? list.length : pos.count, by = list ? 1 : 4;
        for (let j = 0; j < n; j += by) { o.getVertexPosition(list ? list[j] : j, v); v.applyMatrix4(o.matrixWorld); if (v.y < low) low = v.y; }
      }
      curve[i] = groundOffset(k, low);
      if (GAITS[k] && feet[0] && feet[1] && i < GROUND_SAMPLES) { // which foot leads, as the first harmonic of the cycle
        const z = v.setFromMatrixPosition(feet[0].matrixWorld).z - gv.setFromMatrixPosition(feet[1].matrixWorld).z, w = 2 * Math.PI * i / GROUND_SAMPLES;
        re += z * Math.cos(w); im += z * Math.sin(w);
      }
    }
    a.stop();
    // The run keys are already filtered. Keep the contact window short.
    out[k] = k === 'Roll' ? rollGround(curve) : GAITS[k] ? softLoop(curve, k === 'Run' ? 1 : 2) : curve;
    if (GAITS[k]) out[k].lead = Math.atan2(im, re) / (2 * Math.PI); // cycle fraction where the left foot is furthest forward
  }
  // leave the template in its idle pose (as the grounding step did): clones start from it
  if (clips.Idle) { const a = mm.clipAction(clips.Idle); a.reset(); a.play(); a.time = 0; mm.update(0); }
  mm.stopAllAction(); mm.uncacheRoot(obj);
  return out;
}
// Roll and Death lift. These were measured from the live pose every frame (a walk over the skinned vertices of every
// rolling or dying archer). Now each body has one curve per clip, read by clip time:
//  - the plain class body uses the curves sampled at load (sampleGroundCurves);
//  - a body the cosmetics changed (a fitted fantasy mesh, race proportions) is a different shape on the same bones, so
//    its curves are sampled once from the first archer that wears it and shared by every archer with the same body.
const LIFT_CLIPS = ['Roll', 'Death'];
const liftCurves = new Map(); // body key -> { Roll, Death } offsets in metres
let liftSampledAt = -Infinity;
/** The curves for the body this archer wears now. Looks the body up again only when the cosmetics swapped it. */
function liftFor(A) {
  const bones = A.model.userData.raceBones || null;
  if (A.liftSkin === A.skin && A.liftBones === bones) return A.lift;
  A.liftSkin = A.skin; A.liftBones = bones;
  if (A.skin === A.skin0 && !bones) return (A.lift = A.ground);
  const s = A.model.scale; let key = s.x.toFixed(3) + ',' + s.y.toFixed(3) + ',' + s.z.toFixed(3);
  for (const o of A.skin) key += '|' + o.geometry.uuid;
  if (bones) for (const [b, v] of bones) key += '|' + b.name + v.x.toFixed(3) + v.y.toFixed(3) + v.z.toFixed(3);
  let e = liftCurves.get(key); if (!e) liftCurves.set(key, e = {});
  return (A.lift = e);
}
/** Sample clip `k` alone on this archer's own rig (as the per-frame measurement saw it at full weight), then put the
 *  mixer back exactly as it was. Samples one pose per call, cached by body and clip. */
function sampleLift(A, k, R) {
  // Spread the skinned vertex scan across frames. Until it is ready
  // the original rig's grounding curve is already available.
  const samples = k === 'Roll' ? 32 : 16;
  const out = R.partial ??= new Float32Array(samples + 1);
  const i = R.next || 0;
  const fix = A.model.userData.raceFix, saved = [], mine = [];
  for (const L of [A.lo, A.up]) for (const n in L.acts) {
    const a = L.acts[n];
    if (n === k) { mine.push(a, a.time, a.weight, a.isScheduled()); if (!a.isScheduled()) a.play(); a.setEffectiveWeight(1); }
    else { saved.push(a, a.weight); a.setEffectiveWeight(0); }
  }
  const y = A.model.position.y; A.model.position.y = 0;
  {
    for (let j = 0; j < mine.length; j += 4) mine[j].time = mine[j].getClip().duration * i / samples;
    A.mixer.update(0); if (fix) fix(); A.root.updateMatrixWorld(true);
    const rootY = A.root.matrixWorld.elements[13]; let low = Infinity;
    for (const o of A.skin) {
      o.skeleton.update(); const pos = o.geometry.attributes.position;
      for (let j = 0; j < pos.count; j += 4) { o.getVertexPosition(j, gv); gv.applyMatrix4(o.matrixWorld); if (gv.y < low) low = gv.y; }
    }
    out[i] = groundOffset(k, low - rootY);
  }
  for (let j = 0; j < mine.length; j += 4) {
    const a = mine[j];
    if (mine[j + 3]) { a.time = mine[j + 1]; a.setEffectiveWeight(mine[j + 2]); } else { a.stop(); a.setEffectiveWeight(mine[j + 2]); }
  }
  for (let j = 0; j < saved.length; j += 2) saved[j].setEffectiveWeight(saved[j + 1]);
  A.model.position.y = y; A.mixer.update(0); if (fix) fix();
  liftSampledAt = performance.now();
  if (i === samples) { R[k] = k === 'Roll' ? rollGround(out) : out; R.partial = null; R.next = 0; }
  else R.next = i + 1;
}
// Lift for the current pose: each clip's curve is read at that clip's own time, mixed by the lower layer's weights.
function groundLift(A) {
  // Wardrobe models never roll or die. Sampling those clips on a visible
  // preview can send an intermediate pose to its skin for one frame.
  const L = A.lo, R = A.previewOnly ? A.ground : liftFor(A);
  if (R !== A.ground && !(R.Roll && R.Death) && !A.lo.once && !A.up.once && performance.now() - liftSampledAt > 10) {
    for (const k of LIFT_CLIPS) if (!R[k] && L.acts[k]) { sampleLift(A, k, R); break; }
  }
  let lift = 0;
  for (const k in L.w) {
    const w = L.w[k]; if (w < 0.001) continue;
    let c = A.ground[k];
    if (k === 'Roll' || k === 'Death') c = R[k] || c;
    if (!c) continue;
    const n = c.length - 1, a = L.acts[k], f = clamp(a.time / (a.getClip().duration || 1), 0, 1) * n, i = Math.floor(f);
    lift += w * (c[i] + (c[Math.min(n, i + 1)] - c[i]) * (f - i));
  }
  return lift;
}
const ONCE = new Set(['Death', 'Roll', 'Hit']);
// Two animation layers: legs (lower) keep walking or running while the upper body draws and shoots
const LOWER_BONES = /^(Root|Body|Hips|UpperLeg|LowerLeg|Foot|PoleTarget)/;
const trackNode = t => t.name.slice(0, t.name.lastIndexOf('.'));
function splitClip(clip) {
  const up = clip.clone(), lo = clip.clone();
  up.tracks = up.tracks.filter(t => !LOWER_BONES.test(trackNode(t))); up.name += '_up';
  lo.tracks = lo.tracks.filter(t => LOWER_BONES.test(trackNode(t))); lo.name += '_lo';
  return [up, lo];
}
/* ---------- Aiming: a procedural archer's stance over the locomotion clips ----------
   No bow clips exist in the animation library, so the upper body is posed from the real charge: side-on stance, bow arm
   straight at the aim, string hand from the string to the jaw as the draw fills, then release and follow-through.
   Solved in frame F: the body's own frame with x flipped (the rig sits under a mirror), so every rotation in it is a
   proper one. In F: +z = where the body faces, the rig's L side is +x (string hand), its R side is -x (bow hand). */
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const cordMat = new THREE.LineBasicMaterial({ color: 0xe8d3a4 });
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const F = new THREE.Matrix4(), Finv = new THREE.Matrix4(), flipX = new THREE.Matrix4().makeScale(-1, 1, 1), mt = new THREE.Matrix4();
const D = V(), U = V(), K = V(), G = V(), nock = V(), sh = V(), el = V(), wr = V(), tmp = V(), tmp2 = V(), palmP = V(), off = V();
const gripTarget = V(), drawTarget = V(), pole = V(), restOffset = V();
const qa = Q(), qb = Q(), qc = Q(), propQ = Q(), handQ = Q(), carryQ = Q();
const carryGrip = V(), carryWrist = V();
const AIM_BONES = ['Abdomen', 'Torso', 'Neck', 'Head', 'ShoulderR', 'UpperArmR', 'LowerArmR', 'FistR', 'ShoulderL', 'UpperArmL', 'LowerArmL', 'FistL'];
const frame = A => { F.copy(A.body.matrixWorld).multiply(flipX); Finv.copy(F).invert(); };
const rotF = (b, q) => q.setFromRotationMatrix(mt.extractRotation(mt.multiplyMatrices(Finv, b.matrixWorld)));
const posF = (b, v) => v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Finv);
function setRotF(b, q) { rotF(b.parent, qc).invert(); b.quaternion.copy(qc).multiply(q); b.updateMatrixWorld(true); }
/** Turn a limb bone (it runs along its own +y) from its rest attitude so it points along `dir`. */
function pointBone(P, n, dir) {
  const r = P.restF[n]; tmp2.copy(AY).applyQuaternion(r);
  setRotF(P.b[n], qa.setFromUnitVectors(tmp2, dir).multiply(r));
}
/** Two-bone arm: wrist to `target`, elbow bent toward `pole`. */
function solveArm(P, side, target, px, py, pz) {
  const up = P.b['UpperArm' + side], low = P.b['LowerArm' + side], fist = P.b['Fist' + side];
  posF(up, sh); const a = posF(low, el).distanceTo(sh), b = posF(fist, tmp).distanceTo(el);
  tmp.subVectors(target, sh); const d = clamp(tmp.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998); tmp.normalize();
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  el.set(px, py, pz).addScaledVector(tmp, -el.dot(tmp)).normalize();
  el.multiplyScalar(h).addScaledVector(tmp, x);                         // elbow, from the shoulder
  wr.copy(tmp).multiplyScalar(d).sub(el).normalize();
  pointBone(P, 'UpperArm' + side, tmp.copy(el).normalize()); pointBone(P, 'LowerArm' + side, tmp.copy(wr));
}
function setupPose(A) {
  const b = {}; for (const n of [...AIM_BONES, 'Fist1L']) if (!(b[n] = A.model.getObjectByName(n))) return;
  const prop = A.model.getObjectByName('Ranger_Bow'); if (!prop) return;
  A.root.updateMatrixWorld(true); frame(A);
  const restF = {}, rest = {}, base = {}, carry = {};
  for (const n of AIM_BONES) { restF[n] = rotF(b[n], Q()); rest[n] = b[n].quaternion.clone(); base[n] = Q(); carry[n] = Q(); }
  A.pose = { b, prop, restF, rest, base, carry, socket: prop.position.clone(), activeGrip: V(), on: false,
    w: 0, t: 0, f: 0, rel: -1, armed: false, reset: 0, priorSlide: 0 };
}
/** The two limb tips in the bow mesh's space (long axis y, string side +x). */
function bowTips(P) {
  const full = P.prop.userData.fullBow; if (full) return full.tips;
  const geo = P.prop.geometry; if (P.geo === geo) return P.tips;
  P.geo = geo; geo.computeBoundingBox(); const pos = geo.attributes.position;
  return (P.tips = [geo.boundingBox.max.y, geo.boundingBox.min.y].map(y => {
    const t = V(); let n = 0;
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getY(i) - y) < 0.025) { t.add(tmp.fromBufferAttribute(pos, i)); n++; }
    return t.divideScalar(Math.max(n, 1));
  }));
}
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function aimState(A, p, dt, busy, drawLen) {
  const P = A.pose, drawing = !busy && !!p.drawing;
  if (drawing) {
    if (!P.drawing) {
      // Re-nock from the previous follow-through on a rapid second shot.
      P.reset = P.rel >= 0 ? P.w : 0;
      P.priorSlide = P.slide || 0;
      P.t = 0; P.f = 0;
    }
    P.t += dt; P.rel = -1; P.armed = true;
    const t = p.drawShown > 0 ? p.drawShown : p.drawT > 0 ? p.drawT : P.t, f = p.bow ? drawFrac(t, p.bow) : clamp(t / drawLen, 0, 1);
    P.power = f;
    P.f += (ease(f) - P.f) * (1 - Math.exp(-28 * dt));
  } else {
    // A sub-tick tap skips the draw pose. Start the existing follow-through
    // immediately so the projectile never launches from an idle stance.
    if (!busy && !P.armed && A.shootT > 0) {
      P.armed = true; P.w = 1; P.reset = 0; P.f = P.power = .35;
    }
    if (P.armed && A.shootT > 0) { P.rel = 0; P.armed = false; A.shootT = 0; } else if (P.rel >= 0) P.rel += dt;
    if (P.rel < 0) P.f = Math.max(0, P.f - dt * 5);      // cancelled: ease the string back down
  }
  P.drawing = drawing;
  // A charged shot reads in silhouette for a beat before the bow comes down.
  const hold = drawing || (!busy && P.rel >= 0 && P.rel < 0.17 + 0.17 * P.power);
  P.w = clamp(P.w + (hold ? dt / Math.min(0.145, drawLen * 0.52) : -dt / (busy ? 0.08 : 0.3)), 0, 1);
  if (!P.w) { P.rel = -1; P.f = 0; P.armed = false; }
}
// The prop is a descendant of FistR. The hand must drive it, even on the
// way into the shot. Solve for the wrist rotation and wrist-to-grip vector
// from the socket in the sampled pose, including character scale.
function wristForGrip(P, orientation) {
  rotF(P.b.FistR, qa).invert(); rotF(P.prop, qb);
  handQ.copy(orientation).multiply(qb.premultiply(qa).invert());
  off.subVectors(posF(P.prop, tmp), posF(P.b.FistR, tmp2)).applyQuaternion(qa).applyQuaternion(handQ);
}

// During a dodge, keep the bow clear of the floor. Blend back into the
// sampled arm swing as the roll fades, even if the archer keeps running.
function dodgePose(A, weight) {
  const P = A.pose, b = P.b, gait = A.gait;
  const roll = A.up.w.Roll || 0;
  const stride = gait.on * Math.min(1, gait.speed / 5);
  const strafe = Math.abs(Math.sin(gait.yaw)) * gait.on;
  const swing = stride * Math.cos(gait.phase * 2 * Math.PI);
  const lift = stride * .065 + .045 * swing + .09 * strafe;
  posF(b.UpperArmR, sh);
  carryGrip.set(-.666 + .066 * stride, sh.y - .34 + lift, .315 + .107 * stride + .084 * swing + .105 * strafe);
  tmp.set(.80 + .13 * stride, .465 - .26 * stride - .05 * swing, -.4 + .11 * stride - .24 * strafe).normalize();
  tmp2.set(.077 - .15 * stride, -.75 - .09 * stride, -.65 + .13 * stride - .08 * swing + .36 * strafe);
  if (roll) {
    // Keep the limbs horizontal beside the rolling body. The source clip
    // tumbles the wrist all the way through the floor with a tall prop.
    carryGrip.lerp(wr.set(sh.x - .60, clamp(sh.y, .35, .95), sh.z + .08), roll);
    tmp.lerp(wr.set(.96, .1, -.22), roll).normalize();
    tmp2.lerp(wr.set(0, -.08, -1), roll);
  }
  wr.crossVectors(tmp, tmp2).normalize();
  tmp2.crossVectors(wr, tmp);
  carryQ.setFromRotationMatrix(mt.makeBasis(tmp, tmp2, wr));
  wristForGrip(P, carryQ);
  solveArm(P, 'R', carryWrist.copy(carryGrip).sub(off), -.55 + .63 * stride, -.45 - .5 * roll, -1 + .43 * stride);
  setRotF(b.FistR, handQ);
  if (weight < 1) {
    for (const n of ['UpperArmR','LowerArmR','FistR']) b[n].quaternion.slerp(P.base[n], 1 - weight);
    b.UpperArmR.updateMatrixWorld(true);
  }
}

function fitPose(A, pitch) {
  const P = A.pose; if (!P) return;
  const full = P.prop.userData.fullBow;
  const { b, restF, rest } = P, w = ease(P.w);
  const dodge = full && A.lo.once !== 'Death' ? (A.up.w.Roll || 0) : 0;
  // All locomotion clips own both the arm swing and the original bow socket.
  // Only a dodge or a shot needs the deeper grip.
  const highPalm = A.model.userData.fitted?.mesh.name.endsWith('_Female');
  if (highPalm !== P.highPalm || !P.gripReady) {
    P.highPalm = highPalm;
    P.gripReady = true;
    P.activeGrip.set(.066, highPalm ? -.077 : -.046, -.018)
      .multiply(P.prop.scale).applyQuaternion(P.prop.quaternion).add(P.socket);
  }
  P.prop.position.lerpVectors(P.socket, P.activeGrip, dodge + (1 - dodge) * w);
  const old = full ? full.string : P.prop.getObjectByName('bowString');
  P.releasing = P.rel === 0 && !!P.arrow?.visible;
  if (P.arrow) P.arrow.visible = P.cord.visible = false;
  if (old) old.visible = true;
  const since = Math.max(0, P.rel);
  const rebound = since > 0 ? .15 * motionK() * Math.exp(-since * 20) * Math.sin(106 * since) : 0;
  const flex = P.rel < 0 ? P.f : P.f * (1 - ease(since / .026) + rebound);
  full?.setDraw?.(w * flex);
  if (!w && !dodge) return;
  P.on = true; for (const n of AIM_BONES) P.base[n].copy(b[n].quaternion);
  P.prop.updateWorldMatrix(true, false); frame(A);
  if (w < 1) {
    if (dodge) {
      // Solve the grip beside the rolling shoulder in its direction of travel.
      F.multiply(mt.makeRotationY(-A.rollTurn)); Finv.copy(F).invert();
      dodgePose(A, dodge);
      if (w) frame(A);
    }
    if (!w) return;
    for (const n of AIM_BONES) P.carry[n].copy(b[n].quaternion);
  }
  pitch = clamp(pitch, -1.3, 1.3);
  // Clear the near knee before rotating into a downhill shot. At steep
  // angles keep the bow shoulder higher and cant the lower limb outboard.
  const clearance = ease((-pitch - .05) / .59);
  if (pitch < 0 && w < 1) pitch *= ease((w - .43) / .57);
  const downhill = ease((-pitch - .42) / .88);
  D.set(0, Math.sin(pitch), Math.cos(pitch)); U.set(0, D.z, -D.y);
  const motion = motionK();
  const load = 0.38 + 0.62 * P.power;
  const reset = P.reset * (1 - ease(P.t / 0.14));
  const tension = P.f + (1 - P.f) * reset;
  const follow = (1 - Math.exp(-since * 24)) * load;
  // Start open, rotate the chest into the draw, then let the shoulder blades
  // finish the movement together. The head stays on the shot line.
  const turn = 0.34 * (tension - 1) + 0.095 * follow;
  const spine = (n, lean, turn) => setRotF(b[n], qa.setFromAxisAngle(AX, -pitch * lean).multiply(qb.setFromAxisAngle(AY, turn)).multiply(restF[n]));
  spine('Abdomen', 0.64 - .29 * downhill, 0.89 + turn * 0.54);
  spine('Torso', 1 - .43 * downhill, 1.35 + turn);
  spine('Neck', 1 - .22 * downhill, 0.68 + turn * 0.25);
  spine('Head', 1, 0.18);
  for (const n of ['ShoulderR', 'ShoulderL', 'FistL']) { b[n].quaternion.copy(rest[n]); b[n].updateMatrixWorld(true); }
  // Let the collarbone rise with the draw, easing back after release.
  // The upper arm then clears the shoulder pad through the elbow sweep.
  rotF(b.ShoulderL, qb);
  setRotF(b.ShoulderL, qa.setFromAxisAngle(AX, 0.21 * (tension - 0.56 * follow)).multiply(qb));
  // Place the drawing fingers alongside the cheek of this oversized head.
  // Fitted fantasy heads are smaller and sit lower on the same skeleton.
  const fitted = !!A.model.userData.fitted;
  rotF(b.Head, qa);
  tmp.set(fitted ? 0.169 : 0.235, fitted ? -0.042 : 0.04, fitted ? 0.122 : 0.125);
  posF(b.Head, K).add(tmp.applyQuaternion(qa));
  // bow hand: the limbs stand across the aim line, the hand carries the bow
  // A short catch at the wrist leads into a heavier forward roll. Neither
  // rotation touches the simulated launch direction.
  const catchUp = Math.exp(-since * 28) * Math.sin(since * 62);
  const roll = ease((since - 0.025) / 0.14) * (1 - 0.7 * ease((since - 0.165) / 0.23));
  const snap = motion * load * ((.31 - .17 * clearance) * roll - .17 * catchUp);
  // Keep the top limb clear of the head in the over-shoulder view.
  const cant = -0.23 - 0.18 * (1 - tension) - 0.14 * roll * load * motion + .85 * clearance;
  tmp.copy(D).negate(); tmp2.copy(U).negate(); wr.crossVectors(tmp, tmp2);
  propQ.setFromRotationMatrix(mt.makeBasis(tmp, tmp2, wr)).premultiply(qa.setFromAxisAngle(D, cant)).premultiply(qa.setFromAxisAngle(AX, snap));
  wristForGrip(P, propQ);
  posF(b.UpperArmR, sh);
  const reach = (posF(b.LowerArmR, el).distanceTo(sh) + posF(b.FistR, wr).distanceTo(el)) * 0.992;
  // Keep the shaft above the knuckles. Solve for the grip along a parallel line.
  const k = tmp.setFromMatrixColumn(P.prop.matrixWorld, 0).length();
  if (full?.rest) restOffset.copy(full.rest).multiplyScalar(k).applyQuaternion(propQ);
  else restOffset.copy(U).multiplyScalar(.085).addScaledVector(AX, .025);
  tmp.subVectors(K, sh).sub(off).sub(restOffset); const along = tmp.dot(D), disc = along * along - tmp.lengthSq() + reach * reach;
  // The longest arms would put the rest inside the head of the fixed
  // 78 cm shaft. Move the anchor a little forward along the jaw instead.
  const extension = -along + Math.sqrt(Math.max(0, disc));
  const fullSpan = Math.min(.748, extension);
  K.addScaledVector(D, extension - fullSpan);
  const tips = bowTips(P);
  const brace = (tips[0].x + tips[1].x) / 2 * k;
  // Push the grip out early, leaving the last part of the draw to the elbow.
  const push = Math.min(0.10, Math.max(0, fullSpan - brace - 0.065));
  const span = fullSpan - push * (1 - tension) ** 2;
  G.copy(K).addScaledVector(D, span).sub(restOffset);
  solveArm(P, 'R', gripTarget.copy(G).sub(off), -0.6, -0.8 * U.y, -0.8 * U.z);
  setRotF(b.FistR, handQ);
  // Intersect the draw arm's reach sphere with the shaft. Long, shallow
  // bows would otherwise put the early nock well beyond the fingertips.
  posF(b.UpperArmL, sh); posF(b.LowerArmL, el); posF(b.FistL, wr);
  const arm = el.distanceTo(sh) + wr.distanceTo(el) + 0.84 * posF(b.Fist1L, tmp).distanceTo(wr);
  tmp.subVectors(K, sh);
  const proj = tmp.dot(D);
  const limit = Math.sqrt(Math.max(0, proj * proj - tmp.lengthSq() + (arm * 0.965) ** 2)) - proj;
  const travel = Math.max(0, Math.min(limit, fullSpan - push - brace)) * (1 - P.f);
  const drawSlide = travel * (1 - reset) + P.priorSlide * reset;
  // Let the hand carry past the cheek and settle at the neck.
  P.slide = drawSlide - follow * (0.165 - 0.025 * ease((since - 0.12) / 0.18));
  nock.copy(K).addScaledVector(D, P.slide).addScaledVector(AX, 0.038 * follow)
    .addScaledVector(U, -0.03 * follow);
  const fingerLift = fitted ? highPalm ? .066 : .044 : 0;
  drawTarget.copy(nock).addScaledVector(U, -fingerLift).addScaledVector(D, -.022);
  const anchor = ease(tension);
  pole.copy(AX).multiplyScalar(0.84 - 0.43 * anchor)
    .addScaledVector(U, 0.27 + 0.71 * anchor - 0.13 * follow)
    .addScaledVector(D, -0.45 - 0.48 * anchor);
  for (let i = 0; i < 4; i++) {
    solveArm(P, 'L', drawTarget, pole.x, pole.y, pole.z);
    posF(b.FistL, wr).lerp(posF(b.Fist1L, tmp), 0.84);
    drawTarget.add(wr.subVectors(nock, wr)).addScaledVector(U, -fingerLift).addScaledVector(D, -.022);
  }
  if (w < 1) {
    for (const n of AIM_BONES) b[n].quaternion.slerp(P.carry[n], 1 - w);
    b.Abdomen.updateMatrixWorld(true);
  }
  const loose = P.rel >= 0 && P.rel < .24;
  const held = P.drawing && w === 1 && reset <= .28;
  if (!loose && !held && !(flex > .001)) return;
  // The held mesh and cord share the same attachment point.
  if (!P.arrow) {
    P.arrow = makeArrow('#c93128'); P.arrow.name = 'HeldArrow';
    P.cord = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V(), V()]), cordMat); P.cord.frustumCulled = false;
    A.body.add(P.arrow, P.cord);
  }
  // F is mirrored across X. Use the intended nock and aim for both string
  // and shaft so small IK residuals cannot change pitch or stretch the arrow.
  palmP.copy(nock); palmP.x *= -1;
  P.arrow.visible = held;
  if (held) {
    P.arrow.position.copy(palmP).addScaledVector(D, 0.78);
    P.arrow.quaternion.setFromUnitVectors(AZ, D);
  }
  if (old) old.visible = false;
  P.cord.visible = true; const pts = P.cord.geometry.attributes.position;
  tips.forEach((t, i) => { A.body.worldToLocal(tmp.copy(t).applyMatrix4(P.prop.matrixWorld)); pts.setXYZ(i * 2, tmp.x, tmp.y, tmp.z); });
  if (loose) {
    // Both tips stay attached as the middle of the string whips past brace.
    tmp.fromBufferAttribute(pts, 0).lerp(tmp2.fromBufferAttribute(pts, 2), 0.5);
    const buzz = motion * load * 0.067 * Math.exp(-since * 18) * Math.sin(84 * since);
    palmP.lerp(tmp, ease(since / 0.022)).addScaledVector(D, buzz);
  } else if (!held) {
    // While raising, cancelling or re-nocking, follow the actual limb
    // tips. The first-person string uses a different draw length.
    tmp.fromBufferAttribute(pts, 0).lerp(tmp2.fromBufferAttribute(pts, 2), .5);
    palmP.lerp(tmp, 1 - ease((w - .55) / .45) * ease((.88 - reset) / .6));
  }
  pts.setXYZ(1, palmP.x, palmP.y, palmP.z); pts.needsUpdate = true;
}

export function makeModelArcher(char, parent) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const model = SkeletonUtils.clone(templates[char]);
  const mirror=new THREE.Group(); mirror.scale.x=-1; body.add(mirror); mirror.add(model);
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const mixer = new THREE.AnimationMixer(model), up = { acts: {}, cur: null, mix: {}, w: {} }, lo = { acts: {}, cur: null, mix: {}, w: {} };
  for (const [k, clip] of Object.entries(clipsFor[char])) {
    if (!clip) continue;
    const parts = splitClip(clip);
    [up, lo].forEach((layer, i) => {
      const a = mixer.clipAction(parts[i]);
      if (ONCE.has(k)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      layer.acts[k] = a;
    });
  }
  const tag = makeTag(); root.add(tag.spr);
  const pins = new THREE.Group(); body.add(pins);
  if (parent) parent.add(root);
  const A = { anim: true, model, root, body, mixer, up, lo, tag, pins, pinCount: -1, shootT: 0, rollT: 0, hitT: 0, ground: groundCurves[char] || {},
    hips: mirror, gait: { speed: 0, on: 0, phase: Math.random(), yaw: 0, back: false, idle: Math.random() * 2 }, twist: [] };
  for (const n of ['Abdomen', 'Torso']) { const b = model.getObjectByName(n); if (b) A.twist.push({ b, rest: new THREE.Quaternion() }); }
  A.skin = []; model.traverse(o => { if (o.isSkinnedMesh && !/bow/i.test(o.name)) A.skin.push(o); });
  A.skin0 = A.skin; // the class body the load-time ground curves were sampled from (cosmetics may swap A.skin)
  setupPose(A);
  model.userData.archer = A; // lets debug/test code find the animation state from the scene graph
  return A;
}
const ROLL_TIME = .45;
const FADE = { Hit: 0.07, Roll: 0.128, Death: 0.12 };
// The pack has one forward tumble. Keep the roll on the line of travel,
// even when the stick is released or the camera turns during the dodge.
export function beginRoll(A, player) {
  A.rollT = ROLL_TIME;
  A.rollExit = false;
  A.rollHeading = player && Math.hypot(player.vx, player.vy) > .1 ? Math.atan2(player.vx, player.vy) : null;
}
function rollDirection(A, dir) {
  const angle = A.rollHeading == null ? (dir ?? Math.PI) : A.rollHeading - A.body.rotation.y;
  A.rollBack = Math.cos(angle) < -.65;
  const turn = angle - (A.rollBack ? Math.PI : 0);
  A.rollYaw = Math.atan2(Math.sin(turn), Math.cos(turn));
  A.rollFacing = A.body.rotation.y;
}
const loco = {}; // scratch: share of each locomotion clip this frame
/** One layer: `once` (Hit / Roll / Death or null) fades in over locomotion. Weights always add up to 1:
 *  whatever is missing would be filled with the bind pose, which showed as a twitch on every change of pace. */
function mixLayer(L, once, dt, A) {
  if (once && once !== L.once) {
    const a = L.acts[once];
    a.reset();
    a.setEffectiveTimeScale(once === 'Roll' ? 0 : once === 'Hit' ? a.getClip().duration / .35 : 1);
    a.play();
  }
  if (once === 'Roll') {
    // Spend the dodge on the actual tumble. Crossfade to the next step
    // in place of the clip's last few standing frames.
    const t = 1 - A.rollT / ROLL_TIME;
    const phase = A.rollBack ? .87 * (1 - t) : .90 * t;
    L.acts.Roll.time = phase * L.acts.Roll.getClip().duration;
  }
  L.once = once;
  let sum = 0;
  for (const k in L.acts) {
    if (!ONCE.has(k)) continue;
    const m = L.mix[k] || 0; let t = m;
    if (k === 'Roll' && (once === k || !once)) {
      t = once ? ease((ROLL_TIME - A.rollT) / FADE.Roll) * ease(A.rollT / .15) : 0;
    } else if (k === once) t = Math.min(1, m + dt / FADE[k]);
    else if (m > 0) t = Math.max(0, m - dt / (once ? FADE[once] : 0.16));
    L.mix[k] = t; sum += t;
  }
  const squeeze = sum > 1 ? 1 / sum : 1, rest = Math.max(0, 1 - sum);
  let lead = 'Idle';
  for (const k in L.acts) {
    const a = L.acts[k], w = ONCE.has(k) ? L.mix[k] * squeeze : (loco[k] || 0) * rest;
    L.w[k] = w; a.setEffectiveWeight(w);
    if (ONCE.has(k)) { if (w <= 0 && k !== once && a.isScheduled()) a.stop(); }
    else if (!a.isScheduled()) a.play();
    if ((loco[k] || 0) > (loco[lead] || 0)) lead = k;
  }
  L.cur = once || lead;
}
// Critically damped move of o[key] toward target (exact for any dt): starts from the current speed, so a new target
// (start, stop, change of pace or direction) never shows as a snap.
function ease2(o, key, vkey, target, omega, dt) {
  const x = o[key] - target, v = o[vkey] || 0, e = Math.exp(-omega * dt), t = (v + omega * x) * dt;
  o[key] = target + (x + t) * e; o[vkey] = (v - omega * t) * e;
}
/** Shares of Idle / Walk / Jog / Run for the current speed, and the shared step cycle they all follow.
 *  The sim starts and stops a body at full speed in one tick. The pose must not: `on` (standing <-> moving) and the
 *  pace both ease, and a stop fades straight from the gait you were in to idle instead of dropping through jog and walk. */
function stepGait(A, spd, dir, dt) {
  const G = A.gait, acts = A.lo.acts;
  // Quick in (the body is already at full speed, so slow legs read as wading), gentler out.
  const go = clamp(spd / 0.7, 0, 1);
  ease2(G, 'on', 'onV', go, go > G.on ? 30 : 18, dt);
  if (!(G.on > 0.001)) G.on = 0; else if (G.on > 1) G.on = 1;
  // From a stand the pace is taken at once (the fade-in does the easing); while stopping it is kept.
  if (spd > 0.35) { if (G.on < 0.08) { G.speed = spd; G.speedV = 0; } else ease2(G, 'speed', 'speedV', spd, 16, dt); }
  const v = Math.max(0, G.speed), on = G.on;
  for (const k in loco) loco[k] = 0;
  const gaits = GAIT_ORDER.filter(k => acts[k]);
  let stride = 1;
  if (!gaits.length) loco.Idle = 1;
  else {
    const first = gaits[0], share = acts.Idle ? on : 1;
    loco.Idle = acts.Idle ? 1 - on : 0;
    let i = 0; while (i < gaits.length - 1 && v > GAITS[gaits[i + 1]].speed) i++;
    const a = gaits[i], b = gaits[i + 1] || a, lo = GAITS[a].speed, hi = GAITS[b].speed;
    const t = a === b ? 0 : clamp((v - lo) / (hi - lo), 0, 1);
    loco[a] = (1 - t) * share; if (b !== a) loco[b] = t * share;
    stride = GAITS[a].stride * (1 - t) + GAITS[b].stride * t;
    if (a === first && t === 0) stride *= clamp(0.55 + 0.45 * v / GAITS[first].speed, 0.55, 1.15); // short steps when slow
  }
  // The clips only run forward: turn the hips toward the direction of travel, and step backwards when backing up.
  const moving = spd > 0.4 && dir != null;
  let want = 0;
  if (moving) {
    // aiming stands side-on with the chest to the right, so backpedal on that side rather than wring the waist
    const c = A.pose && A.pose.w > 0.3 ? -0.6 : 0, off = Math.abs(Math.atan2(Math.sin(dir - c), Math.cos(dir - c)));
    const fwd = clamp(dir, -1.5, 1.5), rev = clamp(dir - Math.sign(dir || 1) * Math.PI, -1.5, 1.5);
    if (off > 1.85) G.back = true; else if (off < 1.42) G.back = false;
    // Sideways either works. Keep the one the hips are already turned for: flipping a strafe then reverses the step
    // instead of swinging the hips half a turn.
    else if (Math.abs((G.back ? fwd : rev) - G.yaw) + 0.6 < Math.abs((G.back ? rev : fwd) - G.yaw)) G.back = !G.back;
    want = G.back ? rev : fwd;
  } else if (on < 0.1) G.back = false;
  ease2(G, 'yaw', 'yawV', want, 14, dt);
  // Legs turn over at full rate from the first frame of a move; only a stop winds them down.
  G.phase = (G.phase + (G.back ? -1 : 1) * (spd > 0.35 ? 1 : on) * v * dt / stride + 1) % 1;
  G.idle += dt;
  for (const L of [A.lo, A.up]) for (const k of ['Idle', ...gaits]) {
    const a = L.acts[k]; if (!a) continue;
    const d = a.getClip().duration || 1;
    a.setEffectiveTimeScale(0);
    a.time = k === 'Idle' ? G.idle % d : ((G.phase + (A.ground[k]?.lead || 0) + 1) % 1) * d;
  }
}
const twistM = new THREE.Matrix4(), twistP = new THREE.Quaternion(), twistQ = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
// Let the chest follow part of a strafe. Aiming still unwinds the full
// turn, while a rolling archer tucks shoulders and hips together.
function unwindSpine(A) {
  const rolling = A.lo.once === 'Roll';
  const turn = rolling ? ease((ROLL_TIME - A.rollT) / FADE.Roll) * ease(A.rollT / .20) : 0;
  if (rolling) {
    const delta = A.rollFacing - A.body.rotation.y;
    A.rollYaw += Math.atan2(Math.sin(delta), Math.cos(delta));
    A.rollFacing = A.body.rotation.y;
  }
  A.rollTurn = rolling ? turn * A.rollYaw : 0;
  const strideYaw = A.gait.yaw * (1 - turn);
  A.hips.rotation.y = strideYaw + A.rollTurn;
  const follow = .38 * A.gait.on * (1 - ease(A.pose?.w || 0)) * (1 - (A.lo.w.Death || 0));
  const unwind = strideYaw * (1 - follow);
  if (Math.abs(unwind) < 0.002) return;
  A.hips.updateMatrixWorld(true);
  for (const T of A.twist) {
    T.on = true; T.rest.copy(T.b.quaternion);
    twistP.setFromRotationMatrix(twistM.extractRotation(twistM.copy(A.hips.matrixWorld).invert().multiply(T.b.parent.matrixWorld)));
    // hips mirrors x, so a turn by -yaw reads as +yaw inside it
    twistQ.setFromAxisAngle(UPV, unwind / A.twist.length).premultiply(twistP.clone().invert()).multiply(twistP);
    T.b.quaternion.premultiply(twistQ); T.b.updateMatrixWorld(true);
  }
}
/** The draw follows p.drawT (its own clock if the caller has none).
 *  dir: direction of travel relative to where the body faces (radians, + = toward the body's +x); omit = straight ahead. */
export function animateArcher(A, p, dt, spd, dir = 0, pitch = p.aimP || 0) {
  const drawLen = (p.bow && p.bow.drawFull) || CFG.DRAW_FULL;
  A.shootT -= dt; A.rollT -= dt; A.hitT -= dt;
  if (p.alive && A.lo.once === 'Death') for (const L of [A.lo, A.up]) { L.mix = {}; L.once = null; L.acts.Death?.stop(); }
  const full = !p.alive ? 'Death' : A.rollT > 0 ? 'Roll' : null;
  const top = full || (A.hitT > 0 ? 'Hit' : null);
  if (A.pose) aimState(A, p, dt, !!full, drawLen);
  if (full === 'Roll' && A.lo.once !== 'Roll') rollDirection(A, dir);
  // The dodge impulse is not a running speed. Blend out of the last real
  // step, then pick up the current gait as the feet return to the ground.
  const impulse = full === 'Roll' && spd > CFG.SPEED + .1;
  if (impulse) stepGait(A, 0, null, 0);
  else {
    if (full === 'Roll' && !A.rollExit && A.rollT > .2 && A.rollT < ROLL_TIME - FADE.Roll && dir != null) {
      // While tucked the gait is hidden. Choose the exit foot that avoids
      // unwinding through a half-turn on a rapid change of strafe direction.
      A.rollExit = true;
      A.gait.back = Math.cos(dir) < -.65;
      A.gait.yaw = A.rollYaw;
      A.gait.yawV = 0;
    }
    stepGait(A, p.alive ? spd : 0, dir, dt);
  }
  mixLayer(A.lo, full && A.lo.acts[full] ? full : null, dt, A);
  mixLayer(A.up, top && A.up.acts[top] ? top : null, dt, A);
  // Put back the bones that were bent after last frame's mixer pass (it only rewrites values that changed).
  if (A.pose?.on) { for (const n of AIM_BONES) A.pose.b[n].quaternion.copy(A.pose.base[n]); A.pose.on = false; }
  for (const T of A.twist) if (T.on) { T.b.quaternion.copy(T.rest); T.on = false; }
  A.mixer.update(dt);
  if (A.model.userData.raceFix) A.model.userData.raceFix(); // race proportions (cosmetics/races.js): re-set bone scales
  A.model.userData.fitted?.tail?.update(dt,spd);
  A.model.position.y = groundLift(A);
  unwindSpine(A);
  fitPose(A, pitch);
}
// Pin the wrists over the bench using the same arm lengths and joint limits as archery.
// The mixer restores the idle pose at the start of the next frame.
export function workAtCounter(A,shop,t,distance) {
  const P=A.pose;
  if (!P) return;
  const work=ease((distance-1.82)/1.4);
  const phase=t*(shop==='bowyer'?2.85:4.75);
  const stroke=Math.sin(phase)*motionK(), lift=(1-Math.cos(phase))*.5*motionK();
  P.on=true;
  for(const n of AIM_BONES) P.base[n].copy(P.b[n].quaternion);
  P.b.Head.rotateX(.285*work);
  P.b.Torso.rotateX(.068*work);
  A.root.updateMatrixWorld(true);
  frame(A);
  solveArm(P,'L',wr.set(.205,1.08,.427),.82,-.88,-.4);
  if(shop==='bowyer') solveArm(P,'R',wr.set(-.191+.145*stroke,1.088+.028*lift,.423),-.78,-.74,-.33);
  else solveArm(P,'R',wr.set(-.131+.064*stroke,1.057+.083*lift,.502),-.68,-.85,-.28);
}

/** Direction of travel (vx, vz in world) as seen from a body turned by `ry` (rotation.y, 0 = +z). For animateArcher's dir. */
export function travelDir(vx, vz, ry) {
  const d = Math.atan2(vx, vz) - ry;
  return Math.atan2(Math.sin(d), Math.cos(d));
}
/** A model archer for `char` if the FBX loaded, else the procedural block archer. Adds it to `parent`. */
export function makeAnyArcher(char, color, parent) {
  if (modelsReady && char && templates[char]) { try { return makeModelArcher(char, parent); } catch (e) { console.warn('model archer failed', e); } }
  return makeArcher(color, parent);
}
export const areModelsReady = () => modelsReady;

import { createDragon, WAKE_LENGTH, WAKE_FADE } from './dragon.js';
import { ULTIMATE_ARROW_SCALE } from './ultimate-vfx.js';
import { syncPins } from './pins.js';
import { prepareStreakAura, syncStreakAura } from './streak-aura.js';
import { hitTagAlpha } from './damage.js';
import { cometTrail } from '../cosmetics/mastery.js';
// OWNER: feel (war client feel). Dynamic war objects: archers, flying/stuck arrows, particles, event FX + sounds.
import THREE from '../shared/three.js';
import Sim, { CFG, WALLS, drawFrac } from '../sim.js';
import { ME, TEAMS, clamp } from '../shared/constants.js';
import { alignFlight } from '../shared/shot-guide.js';
import { makeArrow, makeAnyArcher, animateArcher, beginRoll, travelDir, drawTag, deathHold } from '../shared/characters.js';
import { noise, sfx as asfx } from '../shared/audio.js';
import { createFx } from '../shared/fx.js';
import { look } from '../shared/input.js';
import { W } from './ctx.js';
import { KICK_T, VIB_T, recoilImpulse } from '../shared/fpbow.js';
import { fovKick, punch, sfx, onKill, slowmo, timeScale } from './feel.js';
import { createWindStreaks } from '../fx/wind.js';
import { comfort, motionK } from '../fx/comfort.js';
import { COINS_PER_KILL } from './rewards.js';

export function createWorld(scene, camera, arena) {
  prepareStreakAura(scene);
  function makeArcherFor(p) {
    const A = makeAnyArcher(W.charOf[p.id], p.color, scene);
    if (W.onArcher) { try { W.onArcher(A, p); } catch (e) { console.warn('onArcher hook failed', e); } }
    return A;
  }
  const archers = {}, flying = new Map(), nearMissed = new Set(); W.archers = archers; // (read-only: tests)
  // Spirit-shot FX (one instanced draw call + one light, src/shared/fx.js).
  const dragon = createDragon(scene, camera); W.spirits = dragon;
  const fx = createFx(scene, THREE); W.fx = fx;
  const windFx = CFG.WIND_ENABLED && createWindStreaks(scene, THREE, { n: comfort.coarse ? 24 : 44 });
  // stuck arrows that just landed: quiver for ~0.5 s (only the newest few are rewritten per frame)
  const wob = [], WOB_MAX = 6, wobQ = new THREE.Quaternion(), wobAx = new THREE.Vector3();
  const shotF = {}; // last draw fraction per shooter
  // Stuck arrows: one InstancedMesh per arrow part (shaft, head, 2 fletches), up to CFG.STUCK_MAX each.
  // One mesh group per arrow cost 4 draw calls (x2 with shadows), ~900 calls late in a match.
  const stuckTmpl = makeArrow('#ffffff');
  const stuckFletch = stuckTmpl.children[2].material.clone(); stuckFletch.color.set(0xffffff);
  const stuckParts = stuckTmpl.children.map((c, i) => {
    const im = new THREE.InstancedMesh(c.geometry, i >= 2 ? stuckFletch : c.material, CFG.STUCK_MAX + 1);
    im.count = 0; im.castShadow = true; im.frustumCulled = false; scene.add(im); return im;
  });
  stuckParts[2].setColorAt(0, new THREE.Color(1, 1, 1)); stuckParts[3].setColorAt(0, new THREE.Color(1, 1, 1)); // instanceColor exists before first compile
  const stuckDummy = new THREE.Object3D();
  let stuckFirst = null, stuckLen = -1;
  const parts = [], PART_N = 240;
  const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial(), PART_N);
  partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); partMesh.frustumCulled = false; scene.add(partMesh);
  const tmpM = new THREE.Matrix4(), tmpC = new THREE.Color();
  for (let i = 0; i < PART_N; i++) { tmpM.makeScale(0, 0, 0); partMesh.setMatrixAt(i, tmpM); partMesh.setColorAt(i, tmpC.set(0xffffff)); }
  function burst(x, y, z, n, color, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random());
      parts.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 1 + Math.random() * 3, life: 0.5 + Math.random() * 0.4, color });
    }
    while (parts.length > PART_N) parts.shift();
  }

  // Arrow trails: camera-facing tapered ribbons for all flying arrows in ONE mesh (1 draw call), per-vertex alpha
  // fading toward the tail. Lines were tried first: 1 px reads as nothing at 10+ m.
  const TRAIL_N = 19, TRAIL_MAX = 40, SEG = TRAIL_N - 1, VPS = 6; // 6 verts (2 tris) per segment
  const trailPos = new Float32Array(TRAIL_MAX * SEG * VPS * 3), trailCol = new Float32Array(TRAIL_MAX * SEG * VPS * 4);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3).setUsage(THREE.DynamicDrawUsage));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 4).setUsage(THREE.DynamicDrawUsage));
  trailGeo.setDrawRange(0, 0);
  const trail = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  trail.frustumCulled = false; trail.renderOrder = 2; scene.add(trail);
  const trailC = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tD = new THREE.Vector3(), tV = new THREE.Vector3(), sA = new THREE.Vector3(), sB = new THREE.Vector3();
  // Sub-tick hits have no flying mesh. Keep a brief afterimage of the
  // actual shot segment, keyed by projectile so simultaneous hits stay distinct.
  const traces = new Map();
  function startTrace(e, archer) {
    if (comfort.reduced || e.pinId == null) return;
    const start = new THREE.Vector3(e.x, CFG.ARROW_Z0, e.y);
    const tip = archer?.pose?.arrow;
    const local = e.id === ME;
    const launch = local && W.guide?.departure();
    if (launch) start.copy(launch.origin).add(launch.delta);
    else if (tip?.visible && (!local || W.third)) tip.getWorldPosition(start);
    traces.set(e.pinId, { start, local, age: 0, end: null, ultimate: e.ultimate, bow: W.lookOf[e.id]?.bow || W.state?.players.find(p=>p.id===e.id)?.bow.id, tint: W.trailOf[e.id] ?? 0x167aff, comet: W.lookOf[e.id]?.level >= 5 });
  }
  function endTrace(e,x,y,z,incoming=false) {
    const tr = traces.get(e.pinId);
    if (!tr) return;
    tr.age = -1; // Draw a full first frame even for a hit inside one tick.
    tr.end = new THREE.Vector3(x,y,z);
    // The last stretch would cross the first-person camera. Stop the
    // afterimage short of it, even on a hit with no in-flight frame.
    if (incoming) {
      const distance = tr.start.distanceTo(tr.end);
      if (distance < 2.5) { traces.delete(e.pinId); return; }
      tr.end.lerp(tr.start, 2/distance);
    }
  }
  // A softer taper keeps the far end readable when viewed down the shaft.
  const taper = Array.from({length: TRAIL_N}, (_, i) => Math.sqrt(1 - i / SEG));
  const line = Array.from({length: TRAIL_N}, () => new THREE.Vector3());
  function updateTrails(s, dt) {
    let n = 0; const cam = camera.position;
    for (const a of s.arrows) {
      const m = flying.get(a.id);
      if (!m || n >= TRAIL_MAX) continue;
      const local = a.owner === ME, theme = W.trailOf[a.owner] ?? colorOf(s,a.owner);
      const p = m.position;
      // Reconstruct the last few metres, including the very first frame.
      // At 300 m/s there may be only one frame before contact.
      const span = Math.min(m.userData.distance, local ? WAKE_LENGTH : 24);
      tD.set(a.vx,a.vz,a.vy).normalize();
      for (let i=0;i<TRAIL_N;i++) {
        const sample = line[i].copy(m.userData.pathTip).addScaledVector(tD,-span*i/SEG);
        if (m.userData.departure) alignFlight(sample,m.userData.departure);
      }
      if (a.ultimate) dragon.ultimateWake(line[TRAIL_N-1],p,m.userData.bow,1,local);
      if (W.lookOf[a.owner]?.level >= 5) cometTrail(fx,line,1,local);
      trailC.set(theme);
      fx.spot(p.x,p.y,p.z,(local ? .36 : .21) * (a.ultimate ? ULTIMATE_ARROW_SCALE : 1),trailC,.85);
      writeRibbon(line, a.ultimate ? .145 : local ? .075 : .055, local ? .78 : .58);
      if (n < TRAIL_MAX) {
        trailC.lerp(WHITE,.65); writeRibbon(line, .018, local || a.ultimate ? .72 : .5);
      }
    }
    for (const [id,tr] of traces) {
      tr.age = tr.age < 0 ? 0 : tr.age + dt;
      const duration = tr.ultimate ? (tr.local ? .55 : .38) : tr.local ? WAKE_FADE : .18;
      if (comfort.reduced || tr.age >= (tr.end ? duration : 1)) { traces.delete(id); continue; }
      if (!tr.end || n + 2 > TRAIL_MAX) continue;
      const t = tr.age / duration, fade = 1 - t;
      const tail = Math.min(1, (tr.local ? WAKE_LENGTH : 24) / Math.max(.001,tr.start.distanceTo(tr.end)));
      for (let i=0; i<TRAIL_N; i++) line[i].lerpVectors(tr.end,tr.start,tail*(1-.16*t*t)*i/SEG);
      if (tr.ultimate) dragon.ultimateWake(line[TRAIL_N-1],tr.end,tr.bow,fade*fade,tr.local,t);
      if (tr.comet) cometTrail(fx,line,fade,tr.local);
      trailC.set(tr.tint);
      writeRibbon(line, (tr.ultimate ? .145 : tr.local ? .075 : .055) * (1-.5*t), (tr.local ? .75 : .58)*fade);
      trailC.lerp(WHITE,.65); writeRibbon(line, .018, (tr.local || tr.ultimate ? .65 : .48)*fade*fade);
    }
    function writeRibbon(h, hw, a0) {
      for (let i = 0; i < SEG; i++) {
        const o = (n * SEG + i) * VPS, j = Math.min(i, h.length - 1), k = Math.min(i + 1, h.length - 1);
        tA.copy(h[j]); tB.copy(h[k]);
        // side vector = segment x view direction, so the ribbon always faces the camera
        tD.subVectors(tB, tA); if (tD.lengthSq() < 1e-8) tD.set(0, 0, 1);
        tV.subVectors(cam, tA); sA.crossVectors(tD, tV).normalize();
        const wa = hw * taper[i], wb = hw * taper[i + 1];
        sB.copy(sA).multiplyScalar(wb); sA.multiplyScalar(wa);
        const al = a0 * taper[i], bl = a0 * taper[i + 1];
        const V = [[tA, sA, 1, al], [tA, sA, -1, al], [tB, sB, 1, bl], [tA, sA, -1, al], [tB, sB, -1, bl], [tB, sB, 1, bl]];
        for (let q = 0; q < 6; q++) {
          const [P, S, sg, al2] = V[q], pi = (o + q) * 3, ci = (o + q) * 4;
          trailPos[pi] = P.x + S.x * sg; trailPos[pi + 1] = P.y + S.y * sg; trailPos[pi + 2] = P.z + S.z * sg;
          // fade the ribbon out right next to the camera: your own fresh trail must not cover the aim point
          const dc = Math.hypot(P.x - cam.x, P.y - cam.y, P.z - cam.z), near = dc < 4 ? Math.max(0, (dc - 1) / 3) : 1;
          trailCol[ci] = trailC.r; trailCol[ci + 1] = trailC.g; trailCol[ci + 2] = trailC.b; trailCol[ci + 3] = al2 * near * near;
        }
      }
      n++;
    }
    trailGeo.setDrawRange(0, n * SEG * VPS);
    trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;
  }

  function clearWorld() {
    traces.clear(); trailGeo.setDrawRange(0, 0); fx.clear(); dragon.clear();
    for (const id in archers) { if (archers[id].invOn) invEnd(archers[id]); scene.remove(archers[id].root); delete archers[id]; } // (templates share materials: restore first)
    for (const [, m] of flying) scene.remove(m); flying.clear();
    for (const im of stuckParts) im.count = 0; stuckFirst = null; stuckLen = -1;
    parts.length = 0; nearMissed.clear(); wob.length = 0; if (windFx) windFx.clear();
  }

  // Respawn protection: a gold emissive pulse on the archer (0.35..1.0 at 2 Hz; steady under reduced motion). The model
  // stays visible: the old 110 ms on/off blink hid it half the time and was a flashing-content concern.
  // Materials can be shared (SkeletonUtils clones of one class template, cached bow materials, the first-person bow), so
  // when protection starts the archer's visible materials are checked against the rest of the scene: only the ones nothing
  // else uses are tinted; if any is shared the archer also gets a soft pulsing glow (fx.spot). Emissive is put back
  // exactly when protection ends. Lists are per archer and reused: nothing is allocated per frame.
  const INV_GOLD = new THREE.Color(0xffc94a), INV_PEAK = 0.6, invCand = [], invHit = [];
  const arrowGeos = new Set(stuckTmpl.children.map(c => c.geometry)); // nocked / pinned arrows share their materials: never tinted
  let invSkip = null;
  function invAdd(m) {
    if (m && m.emissive && !m.emissiveMap && m.emissive.r + m.emissive.g + m.emissive.b === 0 && invCand.indexOf(m) < 0) { invCand.push(m); invHit.push(false); }
  }
  function invGather(o, depth = 0) { // lit materials with no glow of their own, on visible parts only
    if (depth > 64 || o === invSkip || !o.visible) return;
    if (o.isMesh && !arrowGeos.has(o.geometry)) { const m = o.material; if (Array.isArray(m)) for (let i = 0; i < m.length; i++) invAdd(m[i]); else invAdd(m); }
    const ch = o.children; for (let i = 0; i < ch.length; i++) invGather(ch[i], depth + 1);
  }
  function invMark(m) { const i = invCand.indexOf(m); if (i >= 0) invHit[i] = true; }
  function invScan(o, depth = 0) { // anything else (visible or not) using a candidate material
    if (depth > 64 || o === invSkip) return;
    const m = o.material; if (m) { if (Array.isArray(m)) for (let i = 0; i < m.length; i++) invMark(m[i]); else invMark(m); }
    const ch = o.children; for (let i = 0; i < ch.length; i++) invScan(ch[i], depth + 1);
  }
  function invBegin(A) {
    const M = A.invM || (A.invM = []), I = A.invI || (A.invI = []);
    invCand.length = 0; invHit.length = 0; invSkip = A.pins;
    const ch = A.root.children; for (let i = 0; i < ch.length; i++) invGather(ch[i]); // (the root itself may be hidden: own body in first person)
    invSkip = A.root; invScan(scene); invScan(camera); invSkip = null;
    A.invAura = false;
    for (let i = 0; i < invCand.length; i++) {
      if (invHit[i]) { A.invAura = true; continue; }
      const m = invCand[i]; M.push(m); I.push(m.emissiveIntensity); m.emissive.copy(INV_GOLD);
    }
    invCand.length = 0; invHit.length = 0; A.invOn = true;
  }
  function invEnd(A) {
    const M = A.invM, I = A.invI;
    if (M) { for (let i = 0; i < M.length; i++) { M[i].emissive.setRGB(0, 0, 0); M[i].emissiveIntensity = I[i]; } M.length = 0; I.length = 0; }
    A.invOn = false; A.invAura = false;
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
  function syncWorld(s, alpha, dt, firstPerson) {
    // visual time: slowed through hit-stop / slow-mo (also online, where the sim clock never slows). Clips, legs, flinch,
    // particles and fx all run on it, so feet don't skate while the bodies barely move.
    const vdt = dt * (W.running ? Math.max(0.3, timeScale()) : 1);
    dragon.begin(vdt);
    const invK = comfort.reduced ? 0.7 : 0.675 + 0.325 * Math.sin(performance.now() * 0.004 * Math.PI); // 0.35..1.0 at 2 Hz
    for (const p of s.players) {
      let A = archers[p.id];
      if (!A) A = archers[p.id] = makeArcherFor(p);
      // Fit one generous local bound per skinned body. Let each camera
      // (including the shadow camera) cull it independently. Enclose the
      // entire roll, extended arms and tail without rescanning vertices.
      if (A.skin && A.boundedSkin !== A.skin) {
        A.boundedSkin = A.skin;
        for (const mesh of A.skin) {
          if (!mesh.isSkinnedMesh) continue;
          mesh.updateWorldMatrix(true, false);
          const center = new THREE.Vector3(0, 0.9, 0).applyMatrix4(A.root.matrixWorld);
          mesh.boundingSphere = new THREE.Sphere(center, 2.8).applyMatrix4(mesh.matrixWorld.clone().invert());
          mesh.frustumCulled = true;
        }
      }
      const hideSelf = firstPerson && p.id === ME;
      syncStreakAura(A, p, vdt, hideSelf);
      if (A.halo) A.halo.visible = p.alive;
      A.root.visible = !hideSelf && (p.alive || A.anim);
      if(hideSelf)W.selfModel=A.root;
      const hitTag = W.running && W.targets?.get(p.id);
      A.tag.spr.material.opacity = hitTag ? 1 - hitTagAlpha(hitTag.age) : 1;
      A.tag.spr.visible = p.alive && !hideSelf && A.tag.spr.material.opacity > 0;
      const safe = p.alive && p.invulnT > 0;
      if (safe !== !!A.invOn) { if (safe) invBegin(A); else invEnd(A); }
      const x = lerp(p.px, p.x, alpha), y = lerp(p.py, p.y, alpha);
      // Use the rendered displacement for stride. A blocked archer stops
      // walking, and network arrivals no longer change the gait mid-step.
      const frameDt = W.online ? dt : vdt;
      const continuous = p.alive && A.wasAlive && frameDt > 0;
      let vx = p.vx, vy = p.vy;
      if (continuous && p.dodgeT <= 0) {
        const dx = (x - A.lastX) / frameDt, dy = (y - A.lastY) / frameDt;
        if (dx * dx + dy * dy < 49) { vx = dx; vy = dy; }
      }
      A.wasAlive = p.alive; A.lastX = x; A.lastY = y;
      const spd = p.alive ? Math.hypot(vx, vy) : 0;
      // Face the camera immediately when walking. Blend opponents' 20 Hz
      // heading changes on the short arc, including across the +/-pi seam.
      const freeLook = hideSelf && !p.drawing && !A.pose?.w;
      const heading = freeLook ? Math.PI / 2 - look.yaw : Math.atan2(p.aimX, p.aimY);
      let ry = heading, pitch = p.aimP || 0;
      if (continuous && !hideSelf) {
        const delta = heading - A.body.rotation.y;
        const step = Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-22 * frameDt));
        ry = A.body.rotation.y + clamp(step, -11 * frameDt, 11 * frameDt);
        pitch = lerp(A.lastPitch, pitch, 1 - Math.exp(-24 * frameDt));
      }
      A.lastPitch = pitch;
      A.body.rotation.y = ry;
      if (A.anim) animateArcher(A, p, frameDt, spd, spd > 0.1 ? travelDir(vx, vy, ry) : null, pitch);
      if (!p.alive) {
        A.pendingRelease = false;
        // the fallen archer dissolves: after the death clip, a spirit flash and it sinks into the ground (visual only)
        A.deadT = (A.deadT || 0) + vdt;
        if (A.deadT > deathHold) {
          const k = Math.min(1, (A.deadT - deathHold) / 0.7); A.root.position.y = -1.4 * k * k;
          if (!A.wisped) { A.wisped = true; fx.burst([A.root.position.x, 0.6, A.root.position.z], { kind: 'soul', color: p.color, power: 0.7 }); }
        }
        syncPins(A, p);
        continue;
      }
      A.deadT = 0; A.wisped = false;
      A.root.position.set(x, 0, y);
      if (A.flinchT > 0) { // hit reaction: knocked back along the arrow, springs back (visual only)
        A.flinchT = Math.max(0, A.flinchT - vdt); const k = A.flinchT / 0.28, d = Math.sin(k * Math.PI) * k * 0.22 * A.flinchK;
        A.root.position.x += A.flinchX * d; A.root.position.z += A.flinchY * d;
      }
      if (safe) { // spawn protection glow (see invBegin)
        const M = A.invM, e = INV_PEAK * invK; for (let i = 0; i < M.length; i++) M[i].emissiveIntensity = e;
        // shared materials can't be tinted: a soft gold glow instead (not on your own body in first person: the camera is inside it)
        if (A.invAura && !(hideSelf && !W.third)) fx.spot(x, 1.0, y, 0.9, INV_GOLD, 0.3 * invK);
      }
      if (A.pose && (!hideSelf || W.third)) {
        const pose = A.pose, tint = W.trailOf[p.id] ?? 0xffbd45;
        if (A.pendingRelease) {
          dragon.release(pose.prop, W.lookOf[p.id]?.bow || p.bow.id, shotF[p.id], A.dragonRelease);
          A.pendingRelease = false;
        }
        if (p.drawing) dragon.draw(pose.arrow, pose.f, p.id === ME ? W.fullHold : Math.max(0, p.drawT - p.bow.drawFull),
          W.lookOf[p.id]?.bow || p.bow.id, p.armed, p.id === ME, false, pose.prop);
        if (pose.arrow?.visible) fx.charge(pose.arrow, pose.f, pose.t, tint);
        if (pose.releasing && !A.dragonRelease) fx.loose(pose.arrow, pose.power, tint);
      }
      if (!A.anim) {
        A.phase += vdt * spd * 2.2;
        const sw = Math.sin(A.phase) * 0.7 * Math.min(1, spd / 5);
        A.legs[0].rotation.x = sw; A.legs[1].rotation.x = -sw;
        A.body.position.y = Math.abs(Math.sin(A.phase)) * 0.05 * Math.min(1, spd / 5);
        A.arm.rotation.x = -pitch;
        A.bow.setDraw(p.drawing ? drawFrac(p.drawT, p.bow) : 0, p.color);
      }
      const tagInk = (p.team === 0 || p.team === 1) && TEAMS[p.team] ? (TEAMS[p.team].ink || TEAMS[p.team].color) : null;
      if (A.tag.key !== p.name + '|' + p.hp + '|' + (tagInk || '')) drawTag(A.tag, p.name, p.hp, tagInk);
      syncPins(A, p);
    }
    // flying arrows
    const live = new Set();
    for (const a of s.arrows) {
      live.add(a.id);
      let m = flying.get(a.id);
      if (!m) {
        m = makeArrow(colorOf(s, a.owner)); flying.set(a.id, m); scene.add(m);
        // The local shot follows the preview from the string all the way
        // to the marked surface. Remote archers use a short cosmetic blend.
        const shooter = archers[a.owner];
        m.userData.launchUp = dragon.releaseUp(shooter?.pose?.arrow, firstPerson && a.owner === ME && !W.third);
        const launch = a.owner === ME && firstPerson && W.guide?.departure();
        if (launch) m.userData.departure = launch;
        else if (shooter?.pose?.releasing && (a.owner !== ME || W.third || !firstPerson)) {
          const origin = new THREE.Vector3(0, CFG.ARROW_Z0, 0.4).applyQuaternion(shooter.body.quaternion).add(shooter.root.position);
          const tip = shooter.pose.arrow.getWorldPosition(new THREE.Vector3());
          m.userData.departure = { origin, delta: tip.sub(origin), range: 4 };
        }
        m.userData.bow = W.lookOf[a.owner]?.bow || s.players.find(p => p.id===a.owner)?.bow.id;
        m.userData.power = shotF[a.owner] ?? 1;
      }
      // A fast shot can pass the five-metre mark within one 20 Hz tick.
      // Interpolate the straight and falling parts separately.
      const interval = a.interval ?? CFG.TICK, back = interval * (1 - alpha);
      const fall = Sim.fallingTime(a, a.age, interval);
      const elapsedFall = Math.max(0, fall - back);
      const x = lerp(a.px, a.x, alpha), y = lerp(a.py, a.y, alpha);
      const z = lerp(a.pz, a.z, alpha) + 0.5 * a.gravity * (alpha * fall * fall - elapsedFall * elapsedFall);
      m.position.set(x, z, y);
      const departure = m.userData.departure;
      // Keep the launch offset until the tail clears it, so the ribbon
      // follows the displayed arrow all the way back to the bow.
      (m.userData.pathTip ??= new THREE.Vector3()).copy(m.position);
      if (departure) alignFlight(m.position, departure);
      m.lookAt(m.position.x + a.vx, m.position.y + a.vz + a.gravity * (fall - elapsedFall), m.position.z + a.vy);
      {
        const age = Math.max(0, a.age - back);
        const speed = Math.hypot(a.vx,a.vy,a.vz);
        m.userData.distance = age * speed;
        const close = firstPerson && a.owner === ME && !W.third;
        dragon.fly(m, age, speed, close, m.userData.bow, m.userData.power, a.ultimate, a.owner===ME, m.userData.launchUp);
        if (a.ultimate && !comfort.reduced && age < .065) {
          fx.spot(m.position.x, m.position.y, m.position.z, ULTIMATE_ARROW_SCALE * (close ? .24 : .64), 0xffffff, .85, age * 45 - .63);
        }
      }
      if (firstPerson && a.owner !== ME && !nearMissed.has(a.id)) {
        const d = m.position.distanceTo(camera.position);
        if (d < 2.6) { nearMissed.add(a.id); asfx.flyby({ power: 1 - d / 2.6, pan: panOf(x, y, z) }); }
      }
    }
    for (const [id, m] of flying) if (!live.has(id)) { scene.remove(m); flying.delete(id); }
    updateTrails(s, vdt);
    // stuck arrows
    if (s.stuck[0] !== stuckFirst || s.stuck.length !== stuckLen) { // push and/or shift happened: rewrite all instances
      stuckFirst = s.stuck[0] || null; stuckLen = s.stuck.length;
      const n = Math.min(stuckLen, stuckParts[0].instanceMatrix.count);
      for (let i = 0; i < n; i++) {
        const st = s.stuck[i], l = Math.hypot(st.vx, st.vy, st.vz) || 1, d = stuckDummy;
        d.position.set(st.x + st.vx / l * 0.12, st.z + st.vz / l * 0.12, st.y + st.vy / l * 0.12);
        d.lookAt(d.position.x + st.vx, d.position.y + st.vz, d.position.z + st.vy); d.updateMatrix();
        for (const im of stuckParts) im.setMatrixAt(i, d.matrix);
        tmpC.set(colorOf(s, st.owner)); stuckParts[2].setColorAt(i, tmpC); stuckParts[3].setColorAt(i, tmpC);
      }
      for (const im of stuckParts) { im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    }
    if (wob.length) wobble(s, dt);
    // particles (visual time, see the top of syncWorld)
    if (windFx && firstPerson && s.wind) windFx.update(dt, camera.position, s.wind.x, s.wind.y, CFG.WIND_MAX);
    for (let i = 0; i < PART_N; i++) {
      const q = parts[i];
      if (!q) { tmpM.makeScale(0, 0, 0); partMesh.setMatrixAt(i, tmpM); continue; }
      q.vz -= 9.8 * vdt; q.x += q.vx * vdt; q.y += q.vy * vdt; q.z = Math.max(0.02, q.z + q.vz * vdt); q.life -= vdt;
      const sc = Math.max(0, q.life) * 1.4; tmpM.makeScale(sc, sc, sc); tmpM.setPosition(q.x, q.z, q.y);
      partMesh.setMatrixAt(i, tmpM); partMesh.setColorAt(i, tmpC.set(q.color));
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    partMesh.instanceMatrix.needsUpdate = true; if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
    arena.update(s, performance.now() / 1000);
    dragon.finish();
    fx.update(vdt); // effects linger (slowed) through hit-stop / slow-mo, so the flash holds on impact
  }
  function wobble(s, dt) {
    for (let w = wob.length - 1; w >= 0; w--) {
      const o = wob[w]; o.t += dt; const i = s.stuck.lastIndexOf(o.st);
      const done = o.t >= 0.55 || i < 0 || i >= stuckParts[0].count;
      if (i >= 0 && i < stuckParts[0].count) {
        const st = o.st, l = Math.hypot(st.vx, st.vy, st.vz) || 1, d = stuckDummy;
        d.position.set(st.x + st.vx / l * 0.12, st.z + st.vz / l * 0.12, st.y + st.vy / l * 0.12);
        d.lookAt(d.position.x + st.vx, d.position.y + st.vz, d.position.z + st.vy);
        if (!done) { // damped quiver pivoting on the buried head (arrow origin), ~14 Hz
          const k = 1 - o.t / 0.55, ang = Math.sin(o.t * 88) * 0.09 * k * k;
          wobAx.set(1, 0, 0); wobQ.setFromAxisAngle(wobAx, ang); d.quaternion.multiply(wobQ);
        }
        d.updateMatrix(); for (const im of stuckParts) { im.setMatrixAt(i, d.matrix); im.instanceMatrix.needsUpdate = true; }
      }
      if (done) wob.splice(w, 1);
    }
  }
  function colorOf(s, id) { const p = s.players.find(q => q.id === id); return p ? p.color : '#ffffff'; }
  // listener-relative stereo pan (-1 left .. 1 right) of a three.js point, from the camera's right vector
  function panOf(x, y, z) {
    const e = camera.matrixWorld.elements, c = camera.position, dx = x - c.x, dy = y - c.y, dz = z - c.z, l = Math.hypot(dx, dy, dz) || 1;
    return clamp((dx * e[0] + dy * e[1] + dz * e[2]) / l, -1, 1) * 0.8;
  }
  // sim (x, y) ground point -> {dist (m) from me, pan}; spectators (menu demo) hear from the camera
  function where(x, y, z = 1) {
    const me = W.running && W.state && W.state.players.find(p => p.id === ME);
    const lx = me ? me.x : camera.position.x, ly = me ? me.y : camera.position.z;
    return { dist: Math.hypot(x - lx, y - ly) + (me ? 0 : 12), pan: panOf(x, z, y) };
  }
  function surface(wall) {
    const w = WALLS[wall];
    if (!w) return wall >= 0 ? 'wall' : 'ground';
    // The arena kit uses timber palisades and low crates, except for the long rubble walls.
    return w.ht >= 3 || (w.ht === 1.1 && Math.max(w.w,w.h) >= 8) ? 'wall' : 'wood';
  }
  // Align the impact with the struck face so the wall doesn't swallow half
  // the silhouette. Ground and roof contacts bloom upwards instead.
  function impactNormal(e) {
    const w = WALLS[e.wall];
    if (!w || e.z >= w.ht - .01) return null;
    const dx = e.x - w.x - w.w / 2, dz = e.y - w.y - w.h / 2;
    return w.w / 2 - Math.abs(dx) < w.h / 2 - Math.abs(dz)
      ? new THREE.Vector3(Math.sign(dx), 0, 0)
      : new THREE.Vector3(0, 0, Math.sign(dz));
  }
  function volAt(x, y) {
    const me = W.state && W.state.players.find(p => p.id === ME); if (!me) return 0.4;
    return clamp(1 - Math.hypot(x - me.x, y - me.y) / 45, 0.12, 1);
  }

  /* ---------- Events ---------- */
  function handleEvents(s, sound) {
    for (const e of s.events) {
      const A = archers[e.id];
      if (A && A.anim) {
        if (e.type === 'shot') A.shootT = 0.4;
        if (e.type === 'dodge') beginRoll(A, s.players.find(p => p.id === e.id));
        if (e.type === 'hit') A.hitT = 0.35;
      }
      if (e.type === 'shot') {
        startTrace(e,A);
        if (A) {
          A.dragonRelease = !!e.ultimate;
          A.pendingRelease = e.id !== ME && !comfort.reduced;
        }
        shotF[e.id] = e.f || 0;
      }
      if (e.type === 'stick') {
        endTrace(e, e.x, e.z, e.y);
        dragon.impact(e.x,e.z,e.y,W.lookOf[e.owner]?.bow,shotF[e.owner],e.ultimate,e.owner===ME,
          e.ultimate ? impactNormal(e) : null);
        const st = s.stuck[s.stuck.length - 1];
        if (st && st.x === e.x && st.y === e.y) { wob.push({ st, t: 0 }); if (wob.length > WOB_MAX) wob.shift(); }
        const k = surface(e.wall); burst(e.x, e.y, e.z, 5, k === 'ground' ? '#7d6a4a' : k === 'wood' ? '#a07a4c' : '#b8ae9c', 1.2);
        fx.burst([e.x, Math.max(0.05, e.z), e.y], { color: W.trailOf[e.owner], kind: e.ultimate ? 'dragon' : k, power: e.ultimate ? 1 : 0.6 });
      }
      if (e.type === 'hit') {
        // Resolve the contact against the last displayed pose, before the hit reaction.
        const victim = s.players.find(q => q.id === e.id), dead = victim && !victim.alive;
        const contact = !e.arc && A && victim ? syncPins(A, victim, e.pinId) : null;
        const l = Math.hypot(e.vx || 0, e.vy || 0) || 1;
        const ix = contact?.x ?? e.x, iy = contact?.z ?? e.y, iz = contact?.y ?? e.z ?? 1.2;
        const pw = 0.45 + 0.55 * (shotF[e.by] ?? 1), mine = e.by === ME;
        // Not on yourself: the camera sits inside your body, so the glow and particles would fill the screen
        // (the HUD hurt arcs + shake already sell being hit). Integration fix 2026-12-09.
        if (e.id === ME && !e.arc) endTrace(e, ix, iz, iy, true);
        if (e.id !== ME) {
          if (sound && mine && victim) {
            W.dmgPops.push({ x:ix, y:iy, z:iz, text:String(e.dmg ?? 1), head:e.head,
              critical:e.ultimate, kill:dead, t:0, life:.94 });
            if (W.dmgPops.length > 6) W.dmgPops.shift();
            const before = Math.min(CFG.HP, victim.hp + (e.dmg || 0));
            W.targets.set(e.id, { age:0, hp:victim.hp, shown:before,
              trail:Math.max(before, W.targets.get(e.id)?.trail ?? 0) });
          }
          if (e.arc) dragon.arc(e.ox, e.oz, e.oy, ix, iz, iy, mine);
          else {
            endTrace(e, ix, iz, iy);
            dragon.impact(ix,iz,iy,W.lookOf[e.by]?.bow,shotF[e.by],e.ultimate,mine);
          }
          fx.burst([ix, iz, iy], { color: W.trailOf[e.by], kind: e.ultimate ? 'dragon' : dead ? 'kill' : e.head ? 'head' : 'hit', power: e.ultimate ? 1 : mine ? pw : pw * 0.8, aura: [e.x, 1.0, e.y], flash: mine });
          burst(ix, iy, iz, mine ? 7 : 5, e.ultimate ? (W.trailOf[e.by] ?? '#65dcff') : dead ? '#ff3050' : '#c83a30', mine ? 2.6 : 2);
          // hit reaction: the victim is knocked back along the arrow's flight and springs back
          const VA = archers[e.id]; if (VA) { VA.flinchT = 0.28; VA.flinchX = (e.vx || 0) / l; VA.flinchY = (e.vy || 0) / l; VA.flinchK = (e.head ? 1.3 : 1) * (0.6 + 0.4 * pw); }
        }
      }
      if (e.type === 'kill' && e.id !== ME) {
        const p = s.players.find(q => q.id === e.id); burst(e.x, e.y, 1, 18, p ? p.color : '#fff', 3.2);
        fx.burst([e.x, 0.9, e.y], { kind: 'soul', color: p ? p.color : undefined, power: 1 }); // spirit wisps leave the body
      }
      if (e.type === 'dodge') burst(e.x, e.y, 0.1, 6, '#9c8a63', 1.5);
      if (!sound) continue;
      if (e.type === 'arm' && e.id === ME) asfx.ultimate('arm');
      if (e.ultimate) {
        const w = where(e.x, e.y, e.z ?? CFG.EYE);
        asfx.ultimate(e.type, w.dist, w.pan);
      }
      if (e.type === 'shot') {
        const p = s.players.find(q => q.id === e.id), bow = (p && p.bow && p.bow.id) || 'hunting';
        if (e.id === ME) {
          if (e.ultimate) fovKick(-4 * motionK());
          asfx.shot({ power: e.f, bow }); W.kickT = KICK_T;
          // release = power: camera kicks up on a spring, bow snaps, string buzzes, FOV punches out
          const P = Math.max(0.25, e.f || 0);
          W.recoilV += recoilImpulse(P); W.vibT = VIB_T; W.fovV += (20 + 50 * P + (e.ultimate ? 28 : 0)) * motionK();   // deg/s: the zoom-out starts with a push, no jump
        }
        else { const w = where(e.x, e.y, CFG.EYE); asfx.shot({ power: e.f, bow, dist: w.dist, pan: w.pan }); }
      } else if (e.type === 'stick') { const w = where(e.x, e.y, e.z); asfx.impact({ kind: surface(e.wall), power: 0.7, dist: w.dist, pan: w.pan }); }
      else if (e.type === 'hit') {
        if (e.id === ME) {
          W.hurtFlash = 0.45; sfx.hurt(); if (e.by !== ME) punch('hurt');
          W.hitsTaken.push({ by: e.by, dmg: e.dmg, head: e.head }); if (W.hitsTaken.length > 5) W.hitsTaken.shift();
          // where the arrow came from (sim angle), drawn as a red arc on the HUD
          if (e.vx || e.vy) {
            const ang = Math.atan2(-e.vy, -e.vx);
            W.hurtDirs.push({ ang, t: 1.4 }); if (W.hurtDirs.length > 3) W.hurtDirs.shift();
            // camera jolt away from the hit side (rel: 0 = ahead, +pi/2 = right) + an arrow shaft briefly in view on that side
            const rel = ang - look.yaw, side = Math.sin(rel);
            W.joltYV += side * 1.6; W.joltZV += -side * 1.2; W.recoilV -= Math.cos(rel) * 0.6;
            if (!W.third && !e.arc) {
              W.hurtArrows.push({ rel, t: 0, life: 0.9, seed: Math.random() });
              if (W.hurtArrows.length > 3) W.hurtArrows.shift();
            }
          }
        } else if (e.by === ME) {
          const dead = !(s.players.find(q => q.id === e.id) || {}).alive;
          W.hitMark = 0.3; W.hitPop = 1; if (!dead) { sfx.myHit(e.head, 0.45 + 0.55 * (shotF[ME] ?? 1)); punch(e.head ? 'head' : 'hit', 0.8 + 0.75 * (e.dmg || 0) / CFG.HP); }
          if (e.head) { W.headMark = 0.9; W.headPop = 1; }
        } else { const w = where(e.x, e.y, e.z || 1.2); asfx.impact({ kind: e.head ? 'head' : 'body', power: 0.6, dist: w.dist, pan: w.pan }); }
      } else if (e.type === 'kill') {
        if (e.by !== ME) { const w = where(e.x, e.y); asfx.kill({ dist: Math.max(1, w.dist), pan: w.pan }); }
        const banner = onKill(s, e); // big call-out shown? then skip the plain KILL line
        if (e.by === ME && e.id !== ME) {
          if (!banner) W.floaters.push({ text: 'Eliminated ' + (s.players.find(p => p.id === e.id)?.name || 'archer'), color: '#f4c542', duration: 1.3, t: 1.3 });
          sfx.myKill(e.streak || 1, e.head, 0.45 + 0.55 * (shotF[ME] ?? 1)); punch(e.head ? 'headKill' : 'kill');
          // triumph: kill marker, coins fly to the match purse. Slow motion only for the kill that ends the match:
          // on every kill it cost half a second of sluggish control each time.
          if (s.over) slowmo(1.3, 0.22);
          W.killMark = 0.6;
          W.matchCoins += COINS_PER_KILL;
          for (let c = 0; c < 4; c++) W.coinFly.push({ t: -c * 0.07, life: 0.75, sx: (Math.random() - 0.5) * 60, sy: -30 - Math.random() * 40, last: c === 3 });
          if (W.coinFly.length > 16) W.coinFly.splice(0, W.coinFly.length - 16);
        }
        if (e.id === ME) { const k = s.players.find(q => q.id === e.by); W.deathDist = k ? Math.hypot(k.x - e.x, k.y - e.y) : 0;
          W.lastKiller = e.by; W.deathAt = { x: e.x, y: e.y }; sfx.death(); punch('death'); slowmo(0.6, 0.35); }
      } else if (e.type === 'dodge') noise(0.14, 0.1 * volAt(e.x, e.y), 700);
      else if (CFG.WIND_ENABLED && e.type === 'wind') { if (s.t > 1) W.floaters.push({ text: 'The wind changed', color: '#cfe8ff', duration: 2, t: 2 }); }
      else if (e.type === 'spawn' && e.id === ME) {
        const me = s.players.find(p => p.id === ME); look.yaw = Math.atan2(me.aimY, me.aimX); look.pitch = 0; W.lastKiller = null; W.deathAt = null; W.hitsTaken.length = 0;
      } else if (e.type === 'over') {
        if (W.running && W.endT < 0) {
          W.endT = 0;
          const me = s.players.find(p => p.id === ME);
          W.endWon = s.mode === 'team' ? (me && s.winnerTeam === me.team ? true : s.winnerTeam == null || s.winnerTeam === -1 ? null : false) : s.winner === ME;
          if (!(W.slowT > 0)) slowmo(0.9, 0.35);
        }
      }
    }
  }
  return { syncWorld, clearWorld, handleEvents, burst, colorOf, archers, fx };
}

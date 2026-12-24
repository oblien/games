// OWNER: feel (war client feel). First-person camera, first-person bow, shot guide, death cam, menu orbit.
import THREE from '../shared/three.js';
import { follow, followWeight, resetFollow, viewMode } from '../shared/follow.js';
import Sim, { CFG, WALLS, drawFrac } from '../sim.js';
import { createShotGuide } from '../shared/shot-guide.js';
import { ME, lerp, clamp } from '../shared/constants.js';
import { makeBow } from '../shared/characters.js';
import { look, isDrawHeld } from '../shared/input.js';
import { sfx, walk } from '../shared/audio.js';
import { W } from './ctx.js';
import { shakeK, comfort } from '../fx/comfort.js';
import { heartbeat, timeScale } from './feel.js';
import { springStep, poseFpBow, VIB_T } from '../shared/fpbow.js';

// critically-damped-ish spring step (x toward 0), sub-stepped at 1/120 s: returns nothing, mutates the pair on W
const spring = (key, vkey, dt, k = 170, c = 15) => springStep(W, key, vkey, dt, k, c);
// death cam scratch (no per-frame allocation): target position, look-at point, look-at matrix / quaternion, eased view
const dcPos = new THREE.Vector3(), dcLook = new THREE.Vector3(), dcM = new THREE.Matrix4(), dcQ = new THREE.Quaternion(), dcView = new THREE.Quaternion();
// Critically damped move of o[key] toward target (exact for any dt). Unlike an exponential lerp it starts from the
// current speed, so a change of target never shows as a jerk; o[vkey] takes impulses (deg/s for the zoom).
function damp(o, key, vkey, target, omega, dt) {
  const x = o[key] - target, e = Math.exp(-omega * dt), t = (o[vkey] + omega * x) * dt;
  o[key] = target + (x + t) * e; o[vkey] = (o[vkey] - omega * t) * e;
}
const BASE_TAN = Math.tan(74 * Math.PI / 360);   // look speed is matched to the resting field of view
const FP_FADE = 0.12;   // seconds for the first-person bow to come up / go down when the boom collapses

export function createWarCamera(scene, camera) {
  // first-person bow on the camera (camera looks down -Z, so the bow is turned around)
  let aimBlend = 0, shownT = 0, eyeX = 0, eyeY = 0;
  const A = { k: 0, v: 0 };   // aim blend 0..1 and its speed
  let tension = 0, fpBow, fpDraw = 0, fpHolder = new THREE.Group();
  fpHolder.position.set(-0.2, -0.22, -0.5); fpHolder.rotation.z = -0.28; camera.add(fpHolder);
  /** Rebuild the first-person bow from a cosmetics bowLook {R, thick, color}. */
  function setFpBowLook(lk = {}) {
    resetFollow(camera);
    if (fpBow) fpHolder.remove(fpBow.g);
    tension = 0; aimBlend = A.k = A.v = 0; shownT = 0; fpDraw = 0; fpHolder.userData.lastDraw = fpHolder.userData.power = 0;
    fpBow = lk.build ? lk.build() : makeBow(lk.R || 0.42, lk.thick || 0.02, lk.color ?? 0x5b3417);
    fpHolder.add(fpBow.g); fpBow.g.rotation.y = Math.PI;
    fpBow.g.traverse(o => { o.castShadow = false; });
  }
  setFpBowLook();
  const guide = W.guide = createShotGuide();
  const eyeRotation = new THREE.Quaternion();
  const clearance = (x, z, h, radius) => {
    const pad = .16 + radius;
    let gap = Math.min(x, z, CFG.W - x, CFG.H - z) - pad;
    for (const w of WALLS) {
      const side = Math.max(w.x - x, x - w.x - w.w, w.y - z, z - w.y - w.h);
      gap = Math.min(gap, Math.max(side - pad, h - w.ht - .12));
    }
    return gap;
  };
  function updateCamera(alpha, dt) {
    if (W.running && W.state) {
      const me = W.state.players.find(p => p.id === ME);
      if (me.alive) {
        if (W.deadT > 0) resetFollow(camera);
        W.deadT = 0;
        const x = lerp(me.px, me.x, alpha), y = lerp(me.py, me.y, alpha), spd = Math.hypot(me.vx, me.vy);
        walk(me.dodgeT > 0 ? 0 : spd, dt);
        const bob = viewMode.third ? 0 : Math.sin(performance.now() / 1000 * 9) * 0.035 * Math.min(1, spd / 5); // third person: a bobbing camera shakes your archer
        camera.position.set(x, CFG.EYE + bob, y);
        camera.rotation.set(look.pitch, -look.yaw - Math.PI / 2, 0);
        eyeX = x; eyeY = y;
        // The sim counts the draw in 20 Hz steps (7 steps to full). Show it on a continuous clock that trails the sim
        // by at most one tick, so the bow, zoom, ring and arc move every frame and never show more power than you get.
        shownT = me.drawing ? clamp(shownT + (W.online ? dt : dt * timeScale()), Math.max(0, me.drawT - CFG.TICK), me.drawT) : 0;
        // The preview grants full damage immediately. Animate the pull separately
        // so the wing tips gather before the automatic release.
        tension = me.armed && me.drawing ? Math.min(1, tension + dt / me.bow.drawFull) : 0;
        if (W.dragonTest && tension) shownT = me.bow.drawMin + tension * (me.bow.drawFull - me.bow.drawMin);
        me.drawShown = shownT;
        const f = W.drawF = me.drawing ? drawFrac(shownT, me.bow) : 0, fe = f * f * (3 - 2 * f);   // smoothstep: slow start, firm settle
        W.fullHold = f >= 1 ? W.fullHold + dt : 0;
        // Track the draw shoulder between network samples and hold through
        // the release impulse so the hand can sweep back before the pullout.
        const settling = !me.drawing && W.kickT > 0 && me.dodgeT <= 0;
        const focus = me.drawing ? 0.23 + 0.77 * fe : settling ? A.k : 0;
        damp(A, 'k', 'v', focus, focus > A.k ? 24 : 16, dt); aimBlend = clamp(A.k, 0, 1);
        // Release: the zoom lets go part-way at once (pushed by the shot, world.js) and fully after the follow-through,
        // so it only ever moves outward. It used to jump out, sink back in, then zoom out again.
        const zoom = viewMode.third ? 15 * aimBlend * (me.drawing ? 1 : 0.55) : 14 * fe;
        const targetFov = 74 - zoom - (me.armed && !comfort.reduced ? (4 + 3 * Math.min(1, W.fullHold * 8)) * fe : 0) - (f >= 1 ? Math.min(2, W.fullHold * 1.2) : 0);
        if (!(W.fovBase > 0)) { W.fovBase = camera.fov; W.fovV = 0; }
        // After a quick shot the zoom is still behind the bow. Do not finish zooming in once the arrow is gone: coast.
        if (!me.drawing && targetFov <= W.fovBase) { W.fovV = Math.max(0, W.fovV) * Math.exp(-16 * dt); W.fovBase = Math.min(74, W.fovBase + W.fovV * dt); }
        else damp(W, 'fovBase', 'fovV', targetFov, f > 0 ? 14 : 16, dt);
        W.fovRoll = lerp(W.fovRoll || 0, me.dodgeT > 0 ? 8 : 0, 1 - Math.exp(-dt * 12));   // the roll's own push: unchanged
        W.fovPunch *= Math.exp(-dt * 9);                       // kill = brief zoom-in, hurt = brief zoom-out
        W.fovShown += (W.fovPunch - W.fovShown) * (1 - Math.exp(-dt * 40));   // a punch arrives over ~2 frames, not in one
        camera.fov = W.fovBase + W.fovRoll - W.fovShown; camera.updateProjectionMatrix();
        look.scale = Math.tan(W.fovBase * Math.PI / 360) / BASE_TAN;   // zoomed in: the same mouse move covers the same screen distance
        // Smooth the 20 Hz draw samples, but never delay the release event.
        fpDraw = f > 0 ? lerp(fpDraw, f, 1 - Math.exp(-44 * dt)) : 0;
        if (f - fpDraw < 0.002) fpDraw = f;
        sfx.draw(f, me.bow.id);
        // tension heartbeat: held at full draw for a while -> slow low thumps that quicken the longer you hold
        heartbeat(dt, me.hp <= CFG.HP * 0.34 && !W.state.over ? 96 : W.fullHold > 0.9 ? 62 + Math.min(40, W.fullHold * 10) : 0, me.hp <= CFG.HP * 0.34 ? 0.085 : 0.05); // 1 HP: danger pulse
        W.kickT = Math.max(0, W.kickT - dt);
        W.vibT = Math.max(0, Math.min(VIB_T, W.vibT) - dt);   // string buzz timer (the shot sets it; capped to the buzz length)
        // camera recoil (release) and hurt jolt springs: visual only, return to rest in ~0.3 s; aim (look) untouched
        spring('recoil', 'recoilV', dt, 260, 18); spring('joltY', 'joltYV', dt, 200, 16); spring('joltZ', 'joltZV', dt, 200, 16);
        // Narrow screens need more space behind the archer. Trace the
        // entire offset for cover, including the sideways part of the move.
        const wide = clamp((camera.aspect - 0.65) / 1.05, 0, 1);
        const push = aimBlend * (comfort.reduced ? 0.48 : 1);
        // Clear the left edge and the health bar with the hanging bow.
        // Both offsets fade out before full aim.
        const portrait = clamp((.69 - camera.aspect) / .25, 0, 1) * (1 - aimBlend) ** 2;
        const boom = 3.15 + .36 * portrait - push * (0.66 + 0.81 * wide);
        // Ease sideways first so the bow tip stays off the reticle
        // as the arm rises and during the return to idle.
        const shoulder = 0.63 - .4 * portrait
          + push * (2 - aimBlend) * (0.03 + 0.70 * wide);
        // Trim the backward component at the ground plane before tracing
        // for cover. Otherwise looking up also removes the lateral offset
        // and puts the camera behind the elbow, especially on phones.
        const uphill = Math.max(0, Math.sin(look.pitch));
        const lift = 0.36 + push * (-0.39 + 0.47 * uphill * uphill);
        const depth = uphill > 0 ? Math.min(boom, (camera.position.y - 0.30 + lift * Math.cos(look.pitch)) / uphill) : boom;
        const inset = 0.46 * wide * push * uphill ** 4;
        const third = W.third = follow(camera, clearance, depth, dt, { shoulder: shoulder - inset, lift, tilt: 0 });
        // Keep the camera independent of ballistic compensation. The guide
        // casts from this view, so a change of range never steers the camera.
        const weight = followWeight(camera);
        if (weight > 0) {
          eyeRotation.copy(camera.quaternion);
          const horizontal = 0.4 + 20 * Math.cos(look.pitch);
          camera.lookAt(x + horizontal * Math.cos(look.yaw), CFG.ARROW_Z0 + 20 * Math.sin(look.pitch), y + horizontal * Math.sin(look.yaw));
          if (weight < 1) camera.quaternion.slerp(eyeRotation, 1 - weight);
        }
        // Applied after the boom, so they turn the view in place instead of swinging the camera around your head.
        // Under the Screen shake slider: 0 at 0% and under reduced motion; half strength in third person.
        const mo = shakeK() * (third ? 0.5 : 1);
        if (mo > 0) { camera.rotation.x += W.recoil * mo; camera.rotation.y += W.joltY * mo; camera.rotation.z += W.joltZ * mo; }
        // first person <-> third person: W.thirdK runs 0..1 over FP_FADE (1 = third person); the bow rises / lowers with it
        const tk = third ? 1 : 0;
        W.thirdK = comfort.reduced || !(W.thirdK >= 0) ? tk : Math.max(0, Math.min(1, W.thirdK + (third ? dt : -dt) / FP_FADE));
        fpHolder.visible = W.thirdK < 1;
        // Bow only: the camera/crosshair never moves with it, so aim stays exact.
        // A hidden camera prop needs no morph or nock updates.
        if (fpHolder.visible) fpBow.setDraw(fpDraw, me.color);
        if (fpHolder.visible) poseFpBow(fpHolder, fpBow, fpDraw, camera.aspect, W.fullHold, W.kickT, W.recoil, W.vibT, bob, W.thirdK, me.armed ? null : W.fx, W.trailOf[ME] ?? 0xffbd45);
        if (fpHolder.visible && !third && me.drawing) {
          W.spirits.draw(fpBow.nocked,fpDraw,W.fullHold,me.bow.id,me.armed,true,true);
          W.spirits.finish();
        }
        if (W.selfModel) W.selfModel.visible = third;
      } else {
        tension = 0; aimBlend = A.k = A.v = 0; shownT = 0; W.drawF = 0; look.scale = 1; fpHolder.visible = false; guide.clear(); sfx.draw(0); W.fullHold = 0;
        const at = W.deathAt || { x: me.x, y: me.y };
        const k = W.lastKiller && W.state.players.find(p => p.id === W.lastKiller && p.alive && p.id !== ME);
        // hold the last view for 250 ms, then turn toward the killer (or the body); the shake below rides on top of dcView
        if (!(W.deadT > 0)) dcView.copy(camera.quaternion);
        W.deadT = (W.deadT || 0) + dt;
        dcPos.set(at.x - Math.cos(look.yaw) * 3, 4.5, at.y - Math.sin(look.yaw) * 3);
        camera.position.lerp(dcPos, 1 - Math.exp(-3 * dt));
        if (W.deadT > 0.25) {
          if (k) dcLook.set(k.x, 1.2, k.y); else dcLook.set(at.x, 0.5, at.y);
          dcM.lookAt(camera.position, dcLook, camera.up); dcQ.setFromRotationMatrix(dcM);
          dcView.slerp(dcQ, 1 - Math.exp(-5 * dt));
        }
        camera.quaternion.copy(dcView);
      }
      // Trauma shake (game-feel): shake = trauma^2, smooth summed sines (no per-frame random buzz), decays to rest.
      // Only rotates the view; aim (look.yaw/pitch) and the sim are untouched.
      if (W.trauma > 0) {
        const sh = W.trauma * W.trauma * shakeK(), t = performance.now() / 1000;
        camera.rotation.x += sh * 0.03 * (0.6 * Math.sin(t * 41) + 0.4 * Math.sin(t * 87 + 1.1));
        camera.rotation.y += sh * 0.03 * (0.6 * Math.sin(t * 37 + 2.3) + 0.4 * Math.sin(t * 79 + 0.4));
        camera.rotation.z += sh * 0.025 * Math.sin(t * 29 + 0.7);
        W.trauma = Math.max(0, W.trauma - dt * 1.2);
      }
      if (me.alive && me.drawing) {
        // Release can fall between 20 Hz simulation ticks. Retain the exact
        // last displayed shot until that tick consumes the release.
        if (isDrawHeld() || !guide.aim) {
          const tip = W.third ? W.archers?.[ME]?.pose?.arrow : fpBow.nocked;
          // The shot is solved from the sim's own position and draw; the arc is drawn from what is on screen.
          guide.trace(camera, tip, me.x, me.y, drawFrac(me.drawT, me.bow), me.bow, Sim.arrowSurface, dt, W.state, me, eyeX, eyeY, W.drawF);
        }
      } else guide.update(dt);
    } else { // menu: slow orbit over a bot match
      fpHolder.visible = false; guide.clear(); W.deadT = 0; look.scale = 1;
      const t = performance.now() / 1000 * 0.06;
      camera.position.set(CFG.W / 2 + Math.cos(t) * 46, 22, CFG.H / 2 + Math.sin(t) * 38);
      camera.fov = 55; camera.updateProjectionMatrix();
      camera.lookAt(CFG.W / 2, 0, CFG.H / 2);
    }
  }
  function hideFp() { fpHolder.visible = false; guide.clear(); look.scale = 1; }
  return { updateCamera, setFpBowLook, hideFp };
}

// weaponsys.js: the local player's weapons. Fire timing, the bullet's ray and what it met, spread bloom and
// view kick, ammunition, reload (its sounds on the view model's beats), switching, and the sprint carry with
// the raise out of it. Every number comes from src/sim/weapons.js, the table the room checks shots against,
// so the page never fires what the room would refuse (out of a sprint: not before the weapon's raise time).
// Rules: docs/spec/weapons_actions_input.md sections 6 (trigger, trace), 7.1 (view kick), 7.2 (spread bloom),
// 8 (aiming), 10.7 (reload), 10.10 (switch) and 16.3 (order of work in one frame).
//
// Exported API
//   createWeapons(deps) -> weapons
//       deps  { player, bodycam, viewmodel, fx, audio, input, settings, hud }   audio, hud and settings may be null
//   weapons.bind(client, world, targets, team)   the match this player is in: client (src/net/client.js),
//                                 world (sim/world.js), targets: the session's soldiers by slot as
//                                 [{ slot, team, soldier, alive, shown } | undefined], team: the player's own
//   weapons.setFfa(on)            free for all. Every other actor stops a round, one's own side too (friendly fire:
//                                 sim/match.js MT_TEAM_KILLS)
//   weapons.setBodyHit(fn)        fn(slot, pos, dir, zone) draws one of the player's own rounds on a body (blood on
//                                 it, around it); without it fx.bodyHit alone
//   weapons.setLoadout(lo)        the loadout the room says is carried (docs/PROTOCOL.md view.s.lo, six fields)
//   weapons.reset(am)             a spawn: primary in hands, magazines as the room has them (view.s.am or null)
//   weapons.cancel()              death, pause, leaving the body: every timer stops, nothing is held
//   weapons.update(dt, snap, on)  once a frame, after player.update. snap: input.frame(); on: in the body and
//                                 alive. Fires rounds (client.shoot, viewmodel.fire, bodycam.addKick), then
//                                 the spread and the kick (player.addLook), the reload (and the camera's dip
//                                 through it), the switch, the sprint carry
//   weapons.draw()                once a frame after the camera and the view model are in place: the flash, the
//                                 tracers, the holes, the case and the sound of the rounds fired this frame
//   weapons.sync(self, unacked, dt)   view.s and the number of shots the room has not answered: the magazines
//                                 follow the room's count whenever no shot of ours is on its way
//   weapons.slot                  0 primary, 1 secondary (what client.setInput reports as w)
//   weapons.stats                 wp_stats of the weapon in hands
//   weapons.clip, reserve, name, fireMode ('AUTO' | 'SEMI' | 'BURST'), reloading, swapping     for the HUD
//   weapons.aimTime, speedScale, canAim     for player.update's opts
//   weapons.carry                 0..1 for viewmodel.update's s.sprint: the gun let down while sprinting (in 0.2 s)
//                                 and brought up over the weapon's raise time once the sprint ends; no round
//                                 leaves before it is all the way up (a press meanwhile waits for it)
//   weapons.raising               seconds of the raise still to go
//   weapons.kick                  0..1 for viewmodel.update's s.kick
//   weapons.bloom, spread         the bloom and the spread multiplier the next round will use
//   weapons.fired                 rounds fired since createWeapons (tests)
//   SURF_IMPACT, SURF_STEP        audio.js's surface name for each SURF_* id: a bullet's, a foot's

import { THREE } from '../three.js';
import { WP_DEFAULT_LOADOUT, wp_stats, wp_spreadMult, wp_spreadOffset, wp_bloomStep, wp_kickAt } from '../sim/weapons.js';
import { rayBullet } from '../sim/world.js';

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

const BLOOM_MAX = 50;             // spec 7.2
const SHAKE_PER_RECOIL = 0.5;     // the shoot shake's scale: Recoil / 2 degrees (camera.md 14)
const SWAP_SECONDS = 0.5;         // key to able to fire: 0.22 s away, the rest up (ours: quicker than spec 10.10)

// Recoil of the true aim, per class (degrees). Each round kicks the aim up by `up` and sideways along the
// weapon's own pattern (sim/weapons.js wp_kickAt, read at `step` per round of the burst) by `side`, with
// `jitter` of chance either way; the kick reaches the aim over `time` seconds (a shove, not a snap). Once
// the trigger has rested `delay` seconds, `back` of the climb comes down again at `rate` per second.
// `aimed`: the share a shouldered, sighted gun keeps. `ref`, `refH`: the class's own kickV and kickH, so a
// lighter variant or a foregrip (both scale kickV, kickH) kicks less. `shake`: the chest camera's knock.
const RECOIL_ALL = 0.82;           // every kick a little smaller than the table
const RECOIL_AIM_CLIMB = 0.45;     // aimed: this much less climb ...
const RECOIL_AIM_SIDE = 0.35;      // ... and this much more side to side
const RECOIL = {
  lmg: { up: 0.86, side: 0.36, jitter: 0.15, step: 0.32, time: 0.06, delay: 0.12, back: 0.68, rate: 6, aimed: 0.68, ref: 1.22, refH: 0.7, shake: 1.18 },
  ar: { up: 0.62, side: 0.34, jitter: 0.11, step: 0.36, time: 0.045, delay: 0.09, back: 0.72, rate: 7, aimed: 0.72, ref: 0.9, refH: 0.5, shake: 1 },
  smg: { up: 0.42, side: 0.3, jitter: 0.14, step: 0.3, time: 0.035, delay: 0.08, back: 0.8, rate: 8, aimed: 0.75, ref: 1, refH: 1, shake: 0.8 },
  pistol: { up: 1.9, side: 0.35, jitter: 0.24, step: 0.5, time: 0.05, delay: 0.1, back: 0.86, rate: 8.5, aimed: 0.7, ref: 5, refH: 5, shake: 0.6 },
  shotgun: { up: 2.8, side: 0.5, jitter: 0.6, step: 0.6, time: 0.06, delay: 0.12, back: 0.8, rate: 6.5, aimed: 0.8, ref: 2, refH: 2, shake: 1.3 },
  dmr: { up: 1.25, side: 0.3, jitter: 0.25, step: 0.5, time: 0.05, delay: 0.1, back: 0.85, rate: 7.5, aimed: 0.72, ref: 0.3, refH: 0.3, shake: 1 },
  sniper: { up: 3.4, side: 0.45, jitter: 0.5, step: 0.7, time: 0.07, delay: 0.16, back: 0.75, rate: 5, aimed: 0.8, ref: 5, refH: 5, shake: 1.5 },
};
const BURST_GAP = 0.3;            // s without a round: the next one starts the pattern again
const PRESS_BUFFER = 0.12;        // s a trigger press waits for the action (ours: a press is never eaten by a frame)
const AIM_TIME_REF = 0.25;        // s for the sights at ADSSpeed 1 (FInterpTo at 10 per second: 92 % there)
const LOWER_TIME = 0.2;           // s for the gun to go down into the sprint carry (up again: the weapon's raise)
const RELOAD_LOOK_DIP = 1.1;      // degrees the eyes drop to the work in a reload (given back as it ends)
// the knocks the hard moments of a reload give the camera (degrees a second, + up)
const RELOAD_LOOK_KNOCK = { mag_out: -3, mag_in: 6, bolt_release: 7, slide_release: 7, cylinder_close: 5, shell_in: 4 };
// what plays for a reload's beat while audio.js has no foley(): its older handling sounds
const FOLEY_FALLBACK = { mag_out: 'mag_out', mag_in: 'mag_in', shell_in: 'mag_in', cylinder_open: 'mag_out', bolt_release: 'bolt', slide_release: 'bolt', cylinder_close: 'bolt' };
const TRACER_EVERY = 1;           // one round in so many draws a streak (the user's call, 12 Dec 2026: more tracers)
const ROUNDS_PER_FRAME = 3;       // a long frame never fires more than this
const SYNC_HOLD = 1.5;            // s the magazine keeps its own count after a reload, until the room agrees
const VIS_MAX = 32;               // traces drawn per frame (three shotgun shells)

const MODE_TEXT = { single: 'SEMI', auto: 'AUTO', burst: 'BURST' };
// What a bullet sounds like on each SURF_* id of sim/const.js, and a foot (audio.js's own surface names).
export const SURF_IMPACT = ['concrete', 'concrete', 'dirt', 'dirt', 'metal', 'metal', 'metal', 'wood', 'concrete', 'concrete', 'concrete', 'dirt', 'wood', 'dirt', 'glass', 'body'];
export const SURF_STEP = ['concrete', 'concrete', 'dirt', 'gravel', 'metal', 'metal', 'metal', 'wood', 'concrete', 'concrete', 'concrete', 'concrete', 'concrete', 'dirt', 'concrete', 'dirt'];
const FX_CLASS = { ar: 'rifle', lmg: 'dmr', smg: 'smg', pistol: 'pistol', shotgun: 'shotgun', dmr: 'dmr', sniper: 'sniper' };

export function createWeapons(deps) {
  const { player, bodycam, viewmodel, fx, input } = deps;
  const audio = deps.audio || null;
  const hud = deps.hud || null;
  const settings = deps.settings || null;

  let client = null;
  let world = null;
  let targets = null;
  let team = 0;

  let lo = WP_DEFAULT_LOADOUT.slice();
  let loKey = '';
  const stats = [wp_stats(lo, 0), wp_stats(lo, 1)];
  let slot = 0;
  let st = stats[0];
  const clip = [stats[0].mag, stats[1].mag];
  const hold = [0, 0];            // seconds each magazine still ignores the room's count

  let cool = 0;                   // seconds until the action is ready for the next round
  let pressBuf = 0;
  let burstLeft = 0;
  let reloading = false;
  let reloadT = 0;
  let reloadIn = false;
  let swapT = -1;
  let bloom = 0;
  let mult = stats[0].hipSpread;
  let pendV = 0;                  // degrees of kick still on their way into the aim: up, and yaw (+ left)
  let pendH = 0;
  let stackV = 0;                 // degrees up the aim still gives back when the trigger rests
  let stackH = 0;                 // and sideways
  let sinceShot = 9;              // s since the last round
  let burstN = 0;                 // rounds in this burst (where the pattern is read)
  let ffa = false;
  let fired = 0;
  let traces = 0;

  let carry = 0;                  // the sprint carry, 0..1 (weapons.carry)
  let raiseLeft = 0;              // s until the gun is up out of a sprint and may fire
  let beats = [];                 // the reload's sound moments from the view model: [[seconds, name], ...]
  let beatNext = 0;
  let lookOff = 0;                // degrees of the reload's camera dip now in the look, and its rate
  let lookVel = 0;

  // ---- scratch (nothing is allocated after this) ----------------------------------------------------------
  const eye = { x: 0, y: 0, z: 0 };
  const off = [0, 0];
  const hit = { t: 0, nx: 0, ny: 0, nz: 0, i: -1, surf: 0 };
  const body = { t: 0, zone: 1, x: 0, y: 0, z: 0 };
  const o3 = [0, 0, 0];
  const e3 = [0, 0, 0];
  const muzzle = new THREE.Vector3();
  const aimDir = new THREE.Vector3();
  const vEnd = new THREE.Vector3();
  const vNor = new THREE.Vector3();
  const vDir = new THREE.Vector3();
  const casePos = new THREE.Vector3();
  const caseVel = new THREE.Vector3();
  const OWN = { own: true, pitch: 1, suppressed: false };
  const FOLEY = { own: true, vol: 1, kind: 'ar', weapon: '' };
  const AT = { pos: [0, 0, 0], vol: 1, pitch: 1 };
  const FLAT = { pos: null, vol: 1, pitch: 1 };
  const vis = [];
  for (let i = 0; i < VIS_MAX; i++) vis.push({ x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, nx: 0, ny: 1, nz: 0, kind: 0, surf: 0, tracer: false, victim: -1, zone: 1 });
  // A round of ours on a body: blood on it and around it (main.js sets this; without it, fx.bodyHit alone)
  let onBodyHit = null;
  let onShotPath = null;
  let visN = 0;
  let roundsNow = 0;

  const sound = (name, vol, pitch) => {
    if (!audio) return;
    FLAT.vol = vol === undefined ? 1 : vol;
    FLAT.pitch = pitch || 1;
    audio.play(name, FLAT);
  };

  // The gun in the picture is built only when it is another gun: building one takes a frame or two.
  let shownKey = '';
  let skinOf = () => '';
  let built = 0;                    // counts up when the baked guns have come: what is in the hands is made again
  const keyOf = () => st.id + ':' + st.parts.join(',') + ':' + skinOf(st.id) + ':' + built;
  function showWeapon() {
    const key = keyOf();
    if (key === shownKey) return;
    shownKey = key;
    viewmodel.setWeapon(st.id, st.parts, skinOf(st.id));
  }

  function useSlot(s) {
    slot = s === 1 ? 1 : 0;
    st = stats[slot];
  }

  // A beat of the reload: its sound (audio.foley when audio.js has it, else the older handling sounds), the
  // camera's knock, and a revolver's cases thrown out with the ejector's stroke.
  function playBeat(name) {
    if (audio) {
      if (typeof audio.foley === 'function') {
        FOLEY.kind = st.snd;
        FOLEY.weapon = st.id;
        audio.foley(name, FOLEY);
      } else if (FOLEY_FALLBACK[name]) sound(FOLEY_FALLBACK[name], name === 'mag_in' || name === 'shell_in' ? 1 : 0.9);
    }
    if (RELOAD_LOOK_KNOCK[name]) lookVel += RELOAD_LOOK_KNOCK[name];
    if (name === 'mag_out' && st.model === 'mastiff' && fx && fx.shell) {
      for (let i = 0; i < 6; i++) {
        viewmodel.ejectWorld(casePos, caseVel, true);
        fx.shell(casePos, caseVel, FX_CLASS[st.snd] || 'pistol', player.body.y);
      }
    }
  }

  function stopTimers() {
    // a switch cut short: the view model must not finish it later with the other gun
    if (swapT >= 0) { viewmodel.swap(0.25); shownKey = ''; }
    if (reloading && viewmodel.stopReload) viewmodel.stopReload();
    cool = 0;
    pressBuf = 0;
    burstLeft = 0;
    reloading = false;
    reloadT = 0;
    reloadIn = false;
    swapT = -1;
    resetKick();
    bloom = 0;
    carry = 0;
    raiseLeft = 0;
    beats = [];
    lookOff = 0;
    lookVel = 0;
  }

  function resetKick() {
    pendV = 0;
    pendH = 0;
    stackV = 0;
    stackH = 0;
    sinceShot = 9;
    burstN = 0;
  }

  function setLoadout(next) {
    const src = Array.isArray(next) ? next : WP_DEFAULT_LOADOUT;
    const key = src[0] + '|' + src[1] + '|' + src[2] + '|' + src[3] + '|' + src[4] + '|' + src[5];
    if (key === loKey) return false;
    loKey = key;
    lo = src.slice(0, 6);
    stats[0] = wp_stats(lo, 0);
    stats[1] = wp_stats(lo, 1);
    useSlot(slot);
    showWeapon();
    return true;
  }

  function reset(am) {
    stopTimers();
    useSlot(0);
    clip[0] = am && Number.isFinite(am[0]) ? am[0] : stats[0].mag;
    clip[1] = am && Number.isFinite(am[2]) ? am[2] : stats[1].mag;
    hold[0] = 0;
    hold[1] = 0;
    mult = st.hipSpread;
    visN = 0;
    roundsNow = 0;
    showWeapon();
    input.lookScale = 1;
  }

  function cancel() {
    stopTimers();
    visN = 0;
    roundsNow = 0;
    input.lookScale = 1;
  }

  // ---- one round: its traces, its ammunition, its kick (spec 6.1, 6.2) --------------------------------------
  function fireRound() {
    player.eye(eye);
    // the round goes where the picture says: along the sight when aimed, the lens's middle from the hip (the camera
    // and the sight move with the kick, the shake and the lag of the view; the bare aim does not)
    let yaw = player.yaw;
    let pitch = player.pitch;
    if (viewmodel.aimWorld) {
      viewmodel.aimWorld(aimDir);
      if (aimDir.lengthSq() > 0.5) {
        pitch = Math.asin(Math.max(-1, Math.min(1, aimDir.y)));
        yaw = Math.atan2(-aimDir.x, -aimDir.z);
      }
    }
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const sy = Math.sin(yaw);
    const cy = Math.cos(yaw);
    const fx0 = -sy * cp;
    const fy0 = sp;
    const fz0 = -cy * cp;
    const ads = player.aim;
    o3[0] = eye.x; o3[1] = eye.y; o3[2] = eye.z;
    aimDir.set(fx0, fy0, fz0);
    for (let p = 0; p < st.pellets; p++) {
      wp_spreadOffset(st, mult, ads, Math.random(), Math.random(), Math.random(), off);
      // aimed, a round goes exactly where the dot is (a shotgun's pellets still spread from it)
      if (st.pellets <= 1) {
        const keep = 1 - ads;
        off[0] *= keep;
        off[1] *= keep;
      }
      // right = (cy, 0, -sy); up = (sy sp, cp, cy sp)
      let dx = fx0 + cy * off[0] + sy * sp * off[1];
      let dy = fy0 + cp * off[1];
      let dz = fz0 - sy * off[0] + cy * sp * off[1];
      const l = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      dx *= l; dy *= l; dz *= l;
      let t = st.range;
      let kind = 0;
      let surf = 0;
      let nx = 0;
      let ny = 1;
      let nz = 0;
      if (world && rayBullet(world, eye.x, eye.y, eye.z, dx, dy, dz, st.range, st.pen, hit)) {   // through thin bodywork, as the room traces it
        t = hit.t; kind = 1; surf = hit.surf; nx = hit.nx; ny = hit.ny; nz = hit.nz;
      }
      let victim = -1;
      let zone = 1;
      if (targets) {
        for (let i = 0; i < targets.length; i++) {
          const r = targets[i];
          if (!r || (client && r.slot === client.me) || !r.alive || !r.shown) continue;
          if (r.soldier.hitTest(eye.x, eye.y, eye.z, dx, dy, dz, t, body) && body.t < t) {
            t = body.t; victim = r.slot; kind = 2; zone = body.zone;
          }
        }
      }
      e3[0] = eye.x + dx * t; e3[1] = eye.y + dy * t; e3[2] = eye.z + dz * t;
      if (client) client.shoot(slot, o3, e3, victim, e3);
      if (visN < VIS_MAX) {
        const v = vis[visN++];
        v.x = e3[0]; v.y = e3[1]; v.z = e3[2];
        v.dx = dx; v.dy = dy; v.dz = dz;
        v.nx = nx; v.ny = ny; v.nz = nz;
        v.kind = kind; v.surf = surf;
        v.victim = victim; v.zone = zone;
        v.tracer = traces % TRACER_EVERY === 0;
      }
      traces++;
    }
    clip[slot]--;
    fired++;
    roundsNow++;
    bloom = Math.min(bloom + st.recoil, BLOOM_MAX);
    // the kick: up, and sideways along the weapon's pattern with a little chance in it
    const R = RECOIL[st.snd] || RECOIL.ar;
    const held = 1 + (R.aimed - 1) * player.aim;
    const sizeV = Math.min(Math.max(st.kickV / R.ref, 0.5), 1.6) * held;
    const sizeH = Math.min(Math.max(st.kickH / R.refH, 0.5), 1.6) * held;
    if (sinceShot > BURST_GAP) burstN = 0;
    // a little less kick all round; aimed, much less climb and a little more working left and right (the user's
    // call, 7 Dec 2026: the sight should move side to side, and the rounds go where the dot is)
    const climbK = RECOIL_ALL * (1 - RECOIL_AIM_CLIMB * player.aim);
    const sideK = RECOIL_ALL * (1 + RECOIL_AIM_SIDE * player.aim);
    pendV += R.up * sizeV * climbK * (0.86 + 0.28 * Math.random());
    pendH += (wp_kickAt(st, burstN * R.step) * R.side + (Math.random() * 2 - 1) * R.jitter) * sizeH * sideK;
    burstN++;
    sinceShot = 0;
    viewmodel.fire(sizeV);
    const shake = st.recoil * SHAKE_PER_RECOIL * R.shake * D2R;
    bodycam.addKick(shake, Math.random() < 0.5 ? -shake * 0.6 : shake * 0.6);
  }

  function startReload() {
    reloading = true;
    reloadT = 0;
    reloadIn = false;
    burstLeft = 0;
    pressBuf = 0;
    if (client) client.reload();
    // the view model stages the weapon's own drill on the room's two numbers and gives back its beats
    const b = viewmodel.reload(st.reload, { at: st.reloadAt / st.reload, empty: clip[slot] <= 0 });
    beats = Array.isArray(b) ? b : [];
    beatNext = 0;
  }

  function startSwap(to) {
    if (reloading && viewmodel.stopReload) viewmodel.stopReload();
    reloading = false;
    burstLeft = 0;
    pressBuf = 0;
    cool = 0;
    resetKick();
    bloom = 0;
    swapT = 0;
    useSlot(to);
    shownKey = keyOf();
    viewmodel.swap(SWAP_SECONDS, st.id, st.parts, skinOf(st.id));
    if (input.unlatch) input.unlatch('ads');
    sound('weapon_swap', 0.8);
  }


  function update(dt, snap, on) {
    visN = 0;
    roundsNow = 0;
    const flags = player.flags;
    if (!on) {
      burstLeft = 0;
      pressBuf = 0;
      if (cool > 0) cool -= dt;
      input.lookScale = 1;
      return;
    }

    // 1. what the hands did against the kick is not given back twice: pulling down takes it off the climb
    if (stackV > 0 && snap.lookDY < 0) stackV = Math.max(0, stackV + snap.lookDY * R2D);
    if (stackH !== 0 && snap.lookDX) {
      const d = Math.abs(snap.lookDX * R2D);
      stackH = stackH > 0 ? Math.max(0, stackH - d) : Math.min(0, stackH + d);
    }

    // 2. the switch (spec 10.10)
    let want = -1;
    if (snap.slot1) want = 0;
    else if (snap.slot2) want = 1;
    else if (snap.swap) want = 1 - slot;
    if (want >= 0 && want !== slot && swapT < 0 && !flags.climbing) startSwap(want);
    if (swapT >= 0) {
      swapT += dt;
      if (swapT >= SWAP_SECONDS) swapT = -1;
    }

    // 3. the reload (spec 10.7): rounds are in at the weapon's own moment, a climb throws it away; its sounds
    // come on the view model's beats (the same table its hands move on)
    if (snap.reload && !reloading && swapT < 0 && !flags.climbing && clip[slot] < st.mag) startReload();
    if (reloading) {
      if (flags.climbing) {
        reloading = false;
        if (viewmodel.stopReload) viewmodel.stopReload();
      } else {
        reloadT += dt;
        while (beatNext < beats.length && reloadT >= beats[beatNext][0]) playBeat(beats[beatNext++][1]);
        if (!reloadIn && reloadT >= st.reloadAt) {
          reloadIn = true;
          clip[slot] = st.mag;
          hold[slot] = SYNC_HOLD;
          // a view model that gave no beats: the older three sounds
          if (!beats.length) sound('mag_in');
        }
        if (reloadT >= st.reload) reloading = false;
      }
    }

    // 3b. the sprint carry: down while running, up over the weapon's raise time after it; no round before
    // the gun is all the way up (the room holds the same rule, sim/match.js mt_shot)
    if (flags.sprinting) {
      carry = Math.min(1, carry + dt / LOWER_TIME);
      raiseLeft = st.raise;
    } else if (raiseLeft > 0) {
      raiseLeft = Math.max(0, raiseLeft - dt);
      carry = Math.min(carry, raiseLeft / st.raise);
    } else carry = 0;

    // 4. the trigger (spec 6.1), on a timer that keeps the remainder so the rate holds at any frame rate; a
    // press made running or while the gun comes up waits for it
    const ready = flags.canFire && !reloading && swapT < 0 && raiseLeft <= 0;
    if (snap.fireDown) pressBuf = PRESS_BUFFER;
    else if (pressBuf > 0 && raiseLeft <= 0 && !flags.sprinting) pressBuf -= dt;
    cool -= dt;
    let n = 0;
    if (burstLeft > 0) {
      while (burstLeft > 0 && cool <= 0 && n < ROUNDS_PER_FRAME) {
        if (!ready || clip[slot] <= 0) { burstLeft = 0; break; }
        fireRound();
        n++;
        burstLeft--;
        cool += burstLeft > 0 ? st.shot : st.burstPause;
      }
    } else if (ready && cool <= 0 && (pressBuf > 0 || (st.mode === 'auto' && snap.fire))) {
      if (clip[slot] <= 0) {
        // the player's gun never reloads by itself: it clicks
        if (pressBuf > 0) {
          sound('dry_fire');
          if (hud) hud.message('Out of ammunition', 1200);
        }
      } else if (st.mode === 'burst') {
        fireRound();
        n++;
        burstLeft = Math.min(st.burst - 1, clip[slot]);
        cool += burstLeft > 0 ? st.shot : st.burstPause;
      } else {
        do {
          fireRound();
          n++;
          cool += st.shot;
        } while (st.mode === 'auto' && snap.fire && cool <= 0 && clip[slot] > 0 && n < ROUNDS_PER_FRAME);
      }
      pressBuf = 0;
    }
    if (n === 0 && burstLeft === 0 && cool < 0) cool = 0;

    // 5. spread bloom (spec 7.2), then the view kick (7.1): both act on the NEXT frame's rounds and picture
    const b = player.body;
    bloom = wp_bloomStep(st, bloom, dt);
    mult = wp_spreadMult(st, bloom, player.aim, b.cr, Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz));
    // the kick moves the true aim: shoved in over a few hundredths of a second, then part of it comes back
    const R = RECOIL[st.snd] || RECOIL.ar;
    sinceShot += dt;
    if (pendV !== 0 || pendH !== 0) {
      const k = 1 - Math.exp(-dt / R.time);
      const dv = pendV * k;
      const dh = pendH * k;
      const before = player.pitch;
      player.addLook(dh * D2R, dv * D2R);
      const climbed = (player.pitch - before) * R2D;   // what the look limit let through
      pendV -= dv;
      pendH -= dh;
      if (Math.abs(pendV) < 0.002) pendV = 0;
      if (Math.abs(pendH) < 0.002) pendH = 0;
      stackV += Math.max(climbed, 0) * R.back;
      stackH += dh * R.back;
    }
    if (sinceShot > R.delay && (stackV !== 0 || stackH !== 0)) {
      const k = 1 - Math.exp(-dt * R.rate);
      const rv = stackV * k;
      const rh = stackH * k;
      player.addLook(-rh * D2R, -rv * D2R);
      stackV -= rv;
      stackH -= rh;
      if (stackV < 0.002) stackV = 0;
      if (Math.abs(stackH) < 0.002) stackH = 0;
    }

    // 6. the camera's part in a reload: the eyes drop a little to the work and come back, knocked by the
    // hard moments; a change of the look that is all given back once the reload is over
    const dip = reloading && viewmodel.reloadWeight !== undefined ? -RELOAD_LOOK_DIP * viewmodel.reloadWeight * (1 - player.aim) : 0;
    lookVel += (-81 * (lookOff - dip) - 2 * 0.8 * 9 * lookVel) * dt;
    const nextOff = lookOff + lookVel * dt;
    if (!reloading && Math.abs(nextOff) < 0.002 && Math.abs(lookVel) < 0.05) {
      player.addLook(0, -lookOff * D2R);
      lookOff = 0;
      lookVel = 0;
    } else {
      player.addLook(0, (nextOff - lookOff) * D2R);
      lookOff = nextOff;
    }

    // 7. the hand's speed on the mouse that goes with the aim
    const sensAds = settings ? settings.get('sensAds') : 0.8;
    input.lookScale = (1 + (sensAds - 1) * player.aim) / (viewmodel.zoom || 1);      // through a scope the hand slows with the picture
  }

  // ---- what the rounds of this frame look and sound like ------------------------------------------------------
  function draw() {
    if (roundsNow === 0) return;
    const cls = FX_CLASS[st.snd] || 'rifle';
    viewmodel.muzzleWorld(muzzle);
    // a suppressor: no flash, a muffled report
    if (!st.suppressed) fx.muzzle(muzzle, aimDir, cls, true, st.hider);
    for (let i = 0; i < visN; i++) {
      const v = vis[i];
      vEnd.set(v.x, v.y, v.z);
      vDir.set(v.dx, v.dy, v.dz);
      if (v.tracer) fx.tracer(muzzle, vEnd, true);
      fx.through(eye, vEnd, st.pen);   // the holes it left in thin bodywork on its way
      if (onShotPath) onShotPath(eye, vEnd);
      if (v.kind === 1) {
        vNor.set(v.nx, v.ny, v.nz);
        fx.impact(vEnd, vNor, v.surf);
        if (audio && i === 0) {
          AT.pos[0] = v.x; AT.pos[1] = v.y; AT.pos[2] = v.z;
          AT.vol = 0.7;
          AT.pitch = 1 + Math.random() * 0.3;
          audio.impact(SURF_IMPACT[v.surf] || 'concrete', AT);
        }
      } else if (v.kind === 2) {
        if (onBodyHit) onBodyHit(v.victim, vEnd, vDir, v.zone); else fx.bodyHit(vEnd, vDir);
        if (audio && i === 0) {
          AT.pos[0] = v.x; AT.pos[1] = v.y; AT.pos[2] = v.z;
          AT.vol = 0.8;
          AT.pitch = 1;
          audio.impact('body', AT);
        }
      }
    }
    for (let r = 0; r < roundsNow; r++) {
      // a revolver keeps its cases until the reload throws them out
      if (st.model !== 'mastiff') {
        viewmodel.ejectWorld(casePos, caseVel);
        fx.shell(casePos, caseVel, cls, player.body.y);
      }
      if (audio) {
        OWN.pitch = st.pitch * (0.97 + Math.random() * 0.06);
        OWN.suppressed = !!st.suppressed;
        audio.gunshot(st.snd, OWN);
      }
    }
    visN = 0;
    roundsNow = 0;
  }

  function sync(self, unacked, dt) {
    if (!self || !self.am) return;
    for (let s = 0; s < 2; s++) {
      const room = self.am[s * 2];
      if (!Number.isFinite(room)) continue;
      if (hold[s] > 0) {
        hold[s] -= dt;
        if (room === clip[s]) hold[s] = 0;
        continue;
      }
      if (unacked === 0) clip[s] = room;
    }
  }

  return {
    bind(c, w, t, myTeam) { client = c; world = w; targets = t; team = myTeam === 1 ? 1 : 0; },
    setFfa(on) { ffa = !!on; },
    // fn(slot, pos, dir, zone): one of our rounds drawn on a body (slot -1: not known); null: fx.bodyHit alone
    setBodyHit(fn) { onBodyHit = typeof fn === 'function' ? fn : null; },
    setShotPath(fn) { onShotPath = typeof fn === 'function' ? fn : null; },   // (from, to) of every round drawn: the fallen on its way
    setLoadout,
    // fn(weaponId) -> the skin its owner gave it
    setSkins(fn) { skinOf = typeof fn === 'function' ? fn : () => ''; },
    refresh() { built++; if (client && swapT < 0 && !reloading) showWeapon(); },
    reset,
    cancel,
    update,
    draw,
    sync,
    get slot() { return slot; },
    get stats() { return st; },
    get clip() { return clip[slot]; },
    get reserve() { return st.reserve; },
    get name() { return st.name; },
    get fireMode() { return MODE_TEXT[st.mode] || 'SEMI'; },
    get reloading() { return reloading; },
    get swapping() { return swapT >= 0; },
    get aimTime() { return AIM_TIME_REF / st.ads; },
    get speedScale() { return st.scale; },
    get canAim() { return swapT < 0; },
    get carry() { return carry; },
    get raising() { return raiseLeft; },
    get kick() { return bloom > 12 ? 1 : bloom / 12; },
    get bloom() { return bloom; },
    get spread() { return mult; },
    get fired() { return fired; },
  };
}

// The bodies: five fighters, chickens, eggs, hats, props. Reads the frame, shows it, knows no rules.
//
// createFighters(ctx) -> {
//   preload(classes?, onProgress?)      Promise. Clips, models, weapons, one body of every class
//   update(frame, dt)                   reads frame.units and living things (egg goldegg goldie chick hen)
//   onEvent(event, frame)
//   position(slot, out, where)          world position of 'feet' 'chest' 'head' 'over' (above the head, for name plates) 'hand' 'weapon' (its tip). Returns out
//   freeze(slot, ms) flash(slot, color, ms) squash(slot, amount)      juice, called by fx
//   onStep(slot, x, z, speed, chicken)  set by the sound package: a foot touches the ground
//   dispose()
// }
//
// Layers: clips.js decodes, rig.js bends, animator.js moves, cloth.js swings, acts.js says what to play, body.js writes matrices, look.js paints.
import * as THREE from 'three';
import { isPhone } from '../../../../shared/gfx.js';
import { ability } from '../data/abilities.js';
import { BOON } from '../data/boons.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { has } from '../protocol.js';
import { FLINCH, FLOAT, GRACE, moveOf, STANCE, WEAPONS } from './acts.js';
import { Body, breadth, prepareClass } from './body.js';
import { Bird, Eggs, wobble } from './chicken.js';
import { decodeClips } from './clips.js';
import { hatGeometry } from './hats.js';
import { flashSkin, paintTeam, tickSkins } from './look.js';
import { trinketMaterial } from './shapes.js';

const { abs, atan2, cos, exp, hypot, max, min, random, sin } = Math;
const near = (value, goal, half, dt) => value + (goal - value) * (1 - exp((-Math.LN2 * dt) / half));
/** Ultimates make bigger. */
const GROW = { warrior: 1.14, shaman: 1.05, rogue: 1, mage: 1.12, paladin: 1.08 };
const HAMMER = { warrior: 1.25, shaman: 1, rogue: 1.15, mage: 1.1, paladin: 1.55 };
const AURA = { warrior: ['#ff3a12', 0.55], shaman: ['#63d8ff', 0.6], rogue: ['#8a4bff', 0.25], mage: ['#c46bff', 0.6], paladin: ['#ffcf5a', 0.75] };
/** What people do in the lobby when nobody asked them. */
const PARTY_TRICKS = { warrior: ['flex', 'krigsrus', 'attack_3', 'shout'], shaman: ['flex', 'stormand', 'totem', 'shout'], rogue: ['flex', 'attack_3', 'nattenstime', 'kick'], mage: ['flex', 'arkanglod', 'dragepust', 'cast_release'], paladin: ['flex', 'gyllenvrede', 'attack_3', 'shout'] };
const HELLO = { warrior: 'krigsrus', shaman: 'stormand', rogue: 'attack_3', mage: 'arkanglod', paladin: 'gyllenvrede' };
const TINTS = [['frozen', '#8fd8ff', 0.62], ['poison', '#78d83a', 0.34], ['burn', '#ff7a2a', 0.26], ['slow', '#9fc4ff', 0.18]];
const paint = new THREE.Color(), v1 = new THREE.Vector3(), sphere = new THREE.Sphere(), frustum = new THREE.Frustum(), view = new THREE.Matrix4();

export function createFighters(ctx) {
  const { engine, assets } = ctx, kits = {}, seats = [], birds = new Map(), phone = engine.gfx?.phone ?? isPhone(), group = new THREE.Group();
  engine.scene.add(group);
  let clips = null, eggs = null, clock = 0, dark = 0;
  const hatMaterials = [];

  const seatOf = (slot) => (seats[slot] ??= {
    slot, bodies: {}, body: null, bird: null, hat: null, hatId: '', cls: '', color: '', form: 'out', act: 'none', actT: 0, since: 0, mine: null, looping: false, released: false,
    size: 1, wide: 1, headSize: 1, ox: 0, oz: 0, hover: 0, fade: 0, hidden: 0, flash: 0, flashFor: 1, flashColor: '#ffffff', squash: 0, squashV: 0, stop: 0, step: 0, knockAt: -9, seen: false, shown: false, eggT: 0, hopT: 0, next: 4 + random() * 9, screen: '', phase: '', combo: 0, x: 0, y: 0, z: 0, yaw: 0, looks: '',
    view: { x: 0, y: 0, z: 0, yaw: 0, grounded: true, dead: false, stunned: false, feared: false, stealth: false, window: null, hover: false }, look: { x: 0, y: 0, z: 0 },
  });
  const lookAt = { x: 0, y: 0, z: 0 };

  // ---------------------------------------------------------------- loading

  async function loadClass(cls) {
    const base = 'fighters/' + CLASSES[cls].model, files = { body: await assets.glb(base + '.glb', { shadows: true }), weapons: {} };
    for (const file of new Set(Object.values(WEAPONS[cls]))) files.weapons[file] = await assets.glb(base + '-' + file + '.glb', { shadows: true });
    kits[cls] = prepareClass(cls, CLASSES[cls].model, clips, files);
  }
  function bodyOf(s, cls) {
    const body = (s.bodies[cls] ??= new Body(kits[cls], group));
    body.group.visible = false;
    return body;
  }
  function birdOf(key) {
    let bird = birds.get(key);
    if (!bird) birds.set(key, (bird = new Bird())), group.add(bird.mesh);
    return bird;
  }
  function hatOf(s, id) {
    if (s.hatId === id) return;
    s.hatId = id;
    const geometry = hatGeometry(id);
    if (!geometry) return void (s.hat && (s.hat.visible = false));
    if (!s.hat) {
      const material = hatMaterials[s.slot] ??= trinketMaterial();
      s.hat = new THREE.Mesh(geometry, material);
      s.hat.castShadow = true;
      s.hat.matrixAutoUpdate = s.hat.matrixWorldAutoUpdate = false;
      s.hat.frustumCulled = false;
      group.add(s.hat);
    }
    s.hat.geometry = geometry;
    s.hat.visible = true;
  }

  // ---------------------------------------------------------------- acts

  /** An act begins, t seconds ago. */
  function begin(s, u, act, t, frame) {
    const a = s.body.animator, move = moveOf(s.cls, act);
    s.looping = false;
    s.released = false;
    if (act === 'none') return void (a.act && (a.act.loop || a.act.hold) && a.end(0.1));
    if (act !== 'flex' && act !== 'win') a.combatT = 6;
    if (move.mode === 'down') {
      // The knock event usually was first and knows how long the flight is.
      if (clock - s.knockAt > 0.35) a.fly(0.3);
      return;
    }
    if (move.mode) return void (a.act && a.end(0.08));
    if (move.rush) {
      const d = ability(s.cls, 'dash');
      a.end(0.05);
      a.chargeT = move.blink ? 0.22 : max(0.1, d.range / d.speed - t);
      return;
    }
    if (move.air) return void (a.act && a.end(0.05));
    const done = act === 'win' ? t > 3 : false;
    s.looping = move.loop;
    a.play(done ? move.then : move.clip, { hitIn: move.hit > 0 ? max(0.03, move.hit - t) : undefined, loop: done || move.loop, hold: move.hold, full: move.full, look: move.look, from: move.from, id: act, half: move.loop ? 0.09 : undefined });
  }
  function acts(s, u, frame) {
    const a = s.body.animator, fresh = u.act !== s.act || u.actT < s.actT - 0.15;
    if (fresh) {
      const mine = s.mine && s.mine.act === (u.act.startsWith('strike') ? 'strike' : u.act) && clock - s.mine.at < 0.7;
      const early = u.act === 'release' && s.released;
      if (!mine && !early) begin(s, u, u.act, u.actT, frame);
      if (mine || early) s.looping = false;
      if (u.act !== 'none') s.mine = null;
    }
    s.act = u.act;
    s.actT = u.actT;
    const move = moveOf(s.cls, u.act);
    if (u.act === 'cast' && move.by && !s.released && u.castT > 0 && u.actT >= u.castT && s.looping) {
      s.released = true;
      a.play(move.by, { hitIn: max(0.05, GRACE - (u.actT - u.castT)), id: 'release' });
    }
    if (move.then && !a.act && u.act === 'win') a.play(move.then, { loop: true, look: 0, half: 0.16 }), (s.looping = true);
  }

  // ---------------------------------------------------------------- one slot, one frame

  function fighter(s, u, frame, dt) {
    if (!kits[u.cls]) return;
    const lineup = frame.screen === 'title' || frame.screen === 'lobby' || frame.screen === 'countdown', changed = s.cls !== u.cls && s.cls !== '' && s.shown;
    if (s.cls !== u.cls || !s.body) {
      if (s.body) s.body.group.visible = false;
      s.cls = u.cls;
      s.body = bodyOf(s, u.cls);
      s.color = '';
      s.looks = '';
      s.act = '';
      s.body.animator.first = true;
      s.body.cloth.reset();
    }
    const { body } = s, a = body.animator, { skin } = body, ffa = frame.match.ffa, ult = has(u, 'ult'), look = u.color + u.team + ffa;
    if (s.color !== look) (s.color = look), paintTeam(skin, u.team, u.color, ffa);
    const looks = u.boons.length ? u.boons.map((b) => BOON[b]?.look).filter(Boolean).join() : '';
    if (looks !== s.looks) (s.looks = looks), body.wear(looks ? looks.split(',') : []);
    const back = !s.shown;
    if (back) {
      a.first = true;
      a.act = a.knock = null;
      a.chargeT = 0;
      body.cloth.reset();
      s.ox = u.x;
      s.oz = u.z;
      s.view.x = s.view.z = 0;
      s.act = '';
    }
    a.calm = lineup || frame.screen === 'results' || frame.match.phase === 'intro';

    // Size: boons, ultimates and squash. The animator lives in a world that is scaled with the body, so feet stay where they are.
    const size = (u.size !== 1 ? u.size : 1) * (ult ? GROW[u.cls] : 1), before = s.size;
    s.size = back ? size : near(s.size, size, 0.12, dt);
    s.wide = back ? 1 : near(s.wide, looks.includes('wide') ? 1.13 : 1, 0.2, dt);
    s.headSize = near(s.headSize, frame.match.twist === 'bigheads' ? 1.9 : 1, 0.2, dt);
    if (s.size !== before) (s.ox = s.x - s.view.x * s.size), (s.oz = s.z - s.view.z * s.size);
    body.headScale = s.headSize * (looks.includes('wide') ? 0.96 : 1);
    body.weaponScale = near(body.weaponScale, (looks.includes('bigweapon') ? 1.4 : 1) * (ult ? HAMMER[u.cls] : 1), 0.12, dt);
    body.shieldAway -= dt;
    s.squashV += (-s.squash * 520 - s.squashV * 24) * dt;
    s.squash = max(-0.4, min(0.4, s.squash + s.squashV * dt));

    // Where and what.
    const unarmed = has(u, 'unarmed') || has(u, 'carry'), hovering = ult && FLOAT[u.cls] !== undefined, held = u.act === 'stun' || u.act === 'dizzy' || has(u, 'stun');
    s.hover = near(s.hover, hovering ? max(0, FLOAT[u.cls] - u.y) : 0, 0.16, dt);
    const y = u.y + (s.hover > 0.01 ? s.hover + (hovering ? sin(clock * 2.1 + s.slot) * 0.06 : 0) : 0), v = s.view;
    s.x = u.x;
    s.y = y;
    s.z = u.z;
    s.yaw = u.yaw;
    v.x = (u.x - s.ox) / s.size;
    v.z = (u.z - s.oz) / s.size;
    v.y = y / s.size;
    v.yaw = u.yaw;
    v.hover = hovering && u.act !== 'fall';
    v.grounded = y < 0.05;
    v.dead = u.act === 'fall';
    v.stunned = held && u.act !== 'break';
    v.stealth = has(u, 'fade') && !ult;
    v.window = unarmed ? STANCE.unarmed : ult && u.act !== 'ult' ? STANCE[u.cls] : null;
    a.handsFree = unarmed;
    if (frame.match.phase === 'fight' && frame.target?.slot === s.slot) a.combatT = max(a.combatT, 1);
    acts(s, u, frame);
    if (lineup) social(s, u, frame, dt, changed);
    if (s.phase !== frame.match.phase) (s.phase = frame.match.phase), (s.hopT = 0.2 + random() * 1.2);
    if (frame.screen === 'play' && frame.match.phase === 'intro' && s.hopT > 0 && (s.hopT -= dt) <= 0 && !a.act && a.speed < 0.5) a.play('intro', { look: 0.4 });

    // Vanishing. Enemies see nothing beyond the distance of the rogue's passive.
    const viewer = frame.me ?? frame.watch, passive = CLASSES[u.cls].passive, gone = has(u, 'fade'), ally = u.ally || frame.me === null;
    const d = viewer && viewer !== u ? hypot(viewer.x - u.x, viewer.z - u.z) : 0, sees = !gone || ally || d < (passive.seen ?? 6);
    s.fade = near(s.fade, gone ? 1 : 0, 0.11, dt);
    s.hidden = near(s.hidden, sees ? 0 : 1, 0.09, dt);
    const night = u.cls === 'rogue' && ult;
    skin.uNight.value = near(skin.uNight.value, night ? (ally ? 0.62 : 0.94) : dark * (u.me ? 0.2 : 0.5), 0.12, dt);
    skin.uFade.value = min(1, s.fade * (ally ? 0.82 : 1) + s.hidden);
    const on = s.hidden < 0.96;

    const seen = on && (frustum.intersectsSphere(sphere.set(v1.set(u.x, y + 1.1, u.z), 3.4)) || lineup);
    s.shown = true;
    body.group.visible = seen;
    if (!seen) return void (s.seen = false);
    if (!s.seen) (s.seen = true), (a.first = true), body.cloth.reset();
    const far = hypot(engine.camera.position.x - u.x, engine.camera.position.z - u.z);
    body.detail((phone && !u.me && !lineup) || far > 16);
    const shadow = s.fade < 0.5 && far < 40;
    if (shadow !== s.shadow) body.shadows((s.shadow = shadow));
    skin.uFill.value = 0.3 + (u.me ? 0.05 : 0) + (lineup ? 0.12 : 0);

    // Eyes on the locked enemy, on whoever is close, or into the camera in the line-up.
    const foe = lineup ? null : u.target != null ? frame.units[u.target] : null;
    let eyes = null;
    if (lineup || frame.screen === 'results') (lookAt.x = engine.camera.position.x), (lookAt.y = engine.camera.position.y), (lookAt.z = engine.camera.position.z), (eyes = lookAt);
    else if (foe?.on && foe.form !== 'out' && !has(foe, 'fade')) (lookAt.x = foe.x), (lookAt.y = foe.y + (foe.form === 'fighter' ? CLASSES[foe.cls].height * 0.75 : 0.6)), (lookAt.z = foe.z), (eyes = lookAt);
    if (eyes) (s.look.x = (eyes.x - s.ox) / s.size), (s.look.y = eyes.y / s.size), (s.look.z = (eyes.z - s.oz) / s.size);

    a.stop = max(0, s.stop);
    a.shake = 1;
    s.stop -= dt;
    a.update(dt, v, eyes ? s.look : null);
    body.cloth.update(a.stop > 0 ? dt * 0.3 : dt, a.jumped);
    const step = a.cycle();
    if (step !== s.step) (s.step = step), a.mode === 'move' && a.speed > 1.5 && !v.hover && api.onStep?.(s.slot, u.x, u.z, a.speed, false);
    const tall = (1 + s.squash) * s.size, w = breadth(1 + s.squash) * s.size * s.wide;
    body.write(u.x, y, u.z, u.yaw, w, tall, w);
    if (s.hat?.visible) s.hat.matrixWorld.copy(body.head);

    surface(s, u, skin, dt);
  }
  /** Colours that come and go. */
  function surface(s, u, skin, dt) {
    s.flash = max(0, s.flash - dt);
    const k = s.flash > 0 ? (s.flash / s.flashFor) ** 0.7 : 0;
    flashSkin(skin, s.flashColor, k * 0.85);
    let tint = null;
    for (const row of TINTS) {
      const on = row[0] === 'frozen' ? has(u, 'root') : has(u, row[0]);
      if (on) {
        tint = row;
        break;
      }
    }
    const t = skin.uTint.value, goal = tint ? tint[2] : 0;
    if (tint) paint.set(tint[1]), (t.x = paint.r), (t.y = paint.g), (t.z = paint.b);
    t.w = near(t.w, goal, 0.07, dt);
    const au = skin.uAura.value, row = has(u, 'ult') ? AURA[u.cls] : has(u, 'immune') || has(u, 'safe') ? ['#fff0b8', 0.5] : has(u, 'crown') ? ['#ffc53d', 0.28] : has(u, 'burn') ? ['#ff6a1e', 0.55] : null;
    if (row) paint.set(row[0]), (au.x = paint.r), (au.y = paint.g), (au.z = paint.b);
    au.w = near(au.w, row ? row[1] : 0, 0.12, dt);
    const live = s.hat ? hatMaterials[s.slot].userData.live : null, live2 = s.body?.trinkets?.userData.live;
    for (const l of [live, live2]) if (l) l.uHot.value.copy(skin.uFlash.value), (l.uGone.value = min(1, skin.uFade.value * 1.05)), l.uTeam.value.set(u.color);
  }
  /** Title and lobby: somebody always does something. */
  function social(s, u, frame, dt, changed) {
    const a = s.body.animator;
    if (changed) {
      s.next = 7 + random() * 6;
      s.squashV = -5;
      return void a.play(HELLO[u.cls], { look: 0.5, full: true, half: 0.02 });
    }
    if (a.act) return;
    s.next -= dt * (frame.screen === 'title' ? 1.4 : 1);
    if (s.next > 0) return;
    s.next = 8 + random() * 14;
    const list = PARTY_TRICKS[u.cls];
    a.play(list[(random() * list.length) | 0], { look: 0.4, full: true, half: 0.12, loop: false });
  }
  const birdView = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, act: 'none', t: 0, panic: false, sad: false, dance: false, size: 1 };
  function chicken(s, u, frame, dt) {
    const bird = (s.bird ??= birdOf('slot' + s.slot));
    if (s.form !== 'chicken') bird.hatch(), (bird.fresh = true);
    if (bird.color !== u.color) bird.team((bird.color = u.color));
    const o = birdView, results = frame.screen === 'results';
    o.x = s.x = u.x;
    o.y = s.y = u.y;
    o.z = s.z = u.z;
    o.yaw = s.yaw = u.yaw;
    o.speed = hypot(u.vx, u.vz);
    o.act = u.act === 'stun' || u.act === 'down' ? 'dizzy' : u.act;
    o.t = u.actT;
    o.panic = u.hp > 0 && !results && u.act !== 'dizzy' && frame.screen === 'play';
    o.sad = results && u.act !== 'win';
    o.dance = u.act === 'win';
    o.size = s.headSize > 1.2 ? 1.15 : 1;
    const seen = frustum.intersectsSphere(sphere.set(v1.set(u.x, u.y + 0.6, u.z), 2));
    bird.mesh.visible = seen;
    s.flash = max(0, s.flash - dt);
    paint.set(s.flashColor);
    bird.live.uHot.value.set(paint.r, paint.g, paint.b, s.flash > 0 ? (s.flash / s.flashFor) * 0.8 : 0);
    if (!seen) return;
    const phase = Math.floor(bird.legs / Math.PI);
    bird.update(dt, o);
    if (Math.floor(bird.legs / Math.PI) !== phase && o.speed > 1 && u.y < 0.1) api.onStep?.(s.slot, u.x, u.z, o.speed, true);
    if (s.hat?.visible) {
      s.hat.matrixWorld.multiplyMatrices(bird.headWorld, HAT_ON_BIRD);
      const live = hatMaterials[s.slot].userData.live;
      live.uHot.value.copy(bird.live.uHot.value);
      live.uGone.value = 0;
      live.uTeam.value.set(u.color);
    }
  }
  function egg(s, u, frame, dt) {
    s.eggT = s.form === 'egg' ? s.eggT + dt : 0;
    s.x = u.x;
    s.y = u.y;
    s.z = u.z;
    const t = min(1, s.eggT / 1), w = wobble(clock, t, s.slot * 1.7), pop = min(1, s.eggT / 0.18), size = 2.5 * (0.4 + 0.6 * pop) * (pop < 1 ? 1 + 0.25 * sin(pop * Math.PI) : 1);
    eggs.put(u.x, u.y, u.z, size, { tilt: w.tilt, roll: w.roll, turn: w.turn, squash: w.squash, color: u.color });
  }
  function hats(s, u) {
    const id = has(u, 'crown') ? 'king' : u.hat;
    hatOf(s, u.form === 'egg' || u.form === 'out' ? 'none' : hatGeometry(id) ? id : 'none');
    if (s.hat && s.hatId !== 'none') s.hat.visible = u.form === 'chicken' ? s.bird?.mesh.visible ?? false : !!s.body?.group.visible;
  }

  // ---------------------------------------------------------------- living things

  const seenBirds = new Set();
  function things(frame, dt) {
    seenBirds.clear();
    for (const t of frame.things) {
      if (t.kind === 'egg' || t.kind === 'goldegg') {
        // Armed eggs lie still and twitch now and then: a trap that is honest about it.
        const w = sin(clock * 1.7 + t.id) > 0.93 ? sin(clock * 34) * 0.12 : 0, color = t.team === 0 ? '#ff5a3c' : t.team === 1 ? '#4f8cff' : null;
        eggs.put(t.x, t.y, t.z, 1.15, { golden: t.kind === 'goldegg', tilt: t.y > 0.1 ? clock * 9 : 0.22 + w, turn: t.id * 1.9, color });
        continue;
      }
      if (t.kind !== 'goldie' && t.kind !== 'chick' && t.kind !== 'hen') continue;
      const key = t.kind + t.id, isNew = !birds.has(key), bird = birdOf(key);
      seenBirds.add(key);
      if (isNew || bird.kind !== t.kind) {
        bird.kind = t.kind;
        bird.material.dispose();
        bird.material = bird.mesh.material = trinketMaterial({ gold: t.kind === 'goldie' });
        bird.live = bird.material.userData.live;
        bird.material.color.set(t.kind === 'goldie' ? '#ffcf4a' : t.kind === 'chick' ? '#fff07a' : '#ffffff');
        bird.team(t.team === 0 ? '#e2452e' : t.team === 1 ? '#3f8cff' : '#ffc53d');
        bird.x = t.x;
        bird.z = t.z;
        bird.v = 0;
        bird.hatch();
      }
      const speed = dt > 0 ? hypot(t.x - bird.x, t.z - bird.z) / dt : 0, o = birdView;
      bird.v = near(bird.v, min(12, speed), 0.08, dt);
      (o.x = bird.x = t.x), (o.y = t.y), (o.z = bird.z = t.z), (o.yaw = t.yaw), (o.speed = bird.v), (o.act = t.y > 0.4 ? 'flutter' : 'none'), (o.t = 1), (o.panic = t.kind === 'goldie' && bird.v > 3), (o.sad = false), (o.dance = false), (o.size = t.kind === 'chick' ? 0.42 : t.kind === 'hen' ? 1.25 : 0.95);
      bird.mesh.visible = true;
      bird.update(dt, o);
    }
    for (const [key, bird] of birds) if (!key.startsWith('slot') && !seenBirds.has(key)) bird.mesh.visible = false;
  }

  // ---------------------------------------------------------------- events

  const at = (slot) => (slot == null ? null : seats[slot]);
  const handlers = {
    /** My own buttons move my body at once, long before the host has answered. */
    use(e, frame) {
      const s = at(e.by), u = frame.units[e.by];
      if (!s?.body || !e.local || u.form !== 'fighter') return;
      const button = e.what.split('.')[1], act = button === 'big' ? (ability(u.cls, 'big').channel ? 'channel' : 'cast') : button;
      if (act === 'strike') s.combo = (s.combo + 1) % 3;
      const name = act === 'strike' ? 'strike' + (1 + s.combo) : act;
      if (s.act === name && s.actT < 0.2) return;
      begin(s, u, name, 0, frame);
      s.mine = { act, at: clock };
    },
    hit(e, frame) {
      const s = at(e.to), u = frame.units[e.to], by = frame.units[e.by];
      if (!s || e.how === 'immune') return;
      if (u.form === 'chicken') return void s.bird?.poke(0.6);
      if (!s.body || u.form !== 'fighter') return;
      const a = s.body.animator, k = min(1.35, max(0.22, e.amount / 105)) * (e.how === 'tick' ? 0.35 : 1);
      a.combatT = 6;
      a.impulse(by?.on ? atan2(u.x - by.x, u.z - by.z) : random() * 6.28, k);
      if (e.how === 'tick' || a.act || a.knock || a.speed > 2.5 || v1.set(0, 0, 0).x) return;
      if (e.how === 'shield') a.play('block_hit', { half: 0.03, look: 0.6 });
      else if (e.amount >= 40) a.play(e.amount >= 120 ? FLINCH.heavy : FLINCH.light, { half: 0.03, look: 0.6 });
    },
    knock(e, frame) {
      const s = at(e.to), u = frame.units[e.to];
      if (!s?.body || u.form !== 'fighter') return;
      const metres = hypot(e.vx, e.vz) * e.ms * 0.0006;
      if (u.act === 'cast' || metres < 1.6) return void s.body.animator.impulse(atan2(e.vx, e.vz), 1.2);
      s.knockAt = clock;
      s.body.animator.fly(e.ms / 1000);
    },
    cc(e) {
      const s = at(e.to);
      if (e.kind === 'disarm' && s?.body) s.body.animator.play('avvaepning_hit', { half: 0.03, look: 0.5 });
    },
    shot(e, frame) {
      const s = at(e.by);
      if (e.what === 'paladin.hush' && s?.body) s.body.shieldAway = max(s.body.shieldAway, e.ms / 1000 + 0.35);
    },
    fall(e, frame) {
      const s = at(e.to);
      if (s) s.squashV += 2;
    },
    hatch(e, frame) {
      const s = at(e.to);
      if (!s) return;
      eggs.crack(e.x, 0.1, e.z, e.as === 'hen' ? 3 : 2.4, false, 10);
      if (e.as === 'fighter') (s.squash = -0.35), (s.squashV = 9);
    },
    egg(e, frame) {
      at(e.by)?.bird?.poke(-0.4);
    },
    slip(e, frame) {
      eggs.crack(e.x, 0, e.z, 1.2, false, 8);
    },
    punt(e) {
      at(e.to)?.bird?.poke(1.4);
    },
    peck(e, frame) {
      const s = at(e.to);
      if (s?.body) s.body.animator.impulse(random() * 6.28, 0.2);
    },
    say(e, frame) {
      const s = at(e.by);
      if (s?.body && frame.units[e.by].form === 'fighter' && !s.body.animator.act && s.body.animator.speed < 1) s.body.animator.play(e.line === 'help' || e.line === 'run' ? 'brytfri' : 'shout', { look: 0.3 });
    },
    flex(e, frame) {
      const s = at(e.by);
      if (e.how === 'fail' && s?.body) s.body.animator.play(FLINCH.heavy, { half: 0.03, look: 0.2 });
    },
    eat(e, frame) {
      const s = at(e.by);
      if (s?.body && !s.body.animator.act) s.body.animator.play('cast_instant', { look: 0 });
      if (s) s.squashV = 6;
    },
  };

  const api = {
    onStep: null,
    async preload(classes = CLASS_IDS) {
      const [bin, json] = await Promise.all([assets.bytes('fighters/clips.bin'), assets.json('fighters/clips.json')]);
      clips = decodeClips(bin, json);
      await Promise.all(classes.map(loadClass));
      eggs = new Eggs(group);
      // One body per slot of a small match and one bird, so that warmup() compiles and uploads everything. Others follow when somebody needs them.
      classes.forEach((cls, i) => (bodyOf(seatOf(i), cls).group.visible = true));
      birdOf('slot0').mesh.visible = true;
      seatOf(0).bird = birdOf('slot0');
      hatOf(seatOf(0), 'party');
      eggs.begin();
      eggs.put(0, -9, 0, 1);
      eggs.put(0, -9, 0, 1, { golden: true });
      eggs.crack(0, -9, 0, 1);
      eggs.end(0);
    },
    update(frame, dt) {
      if (!eggs) return;
      clock += dt;
      tickSkins(clock);
      const { camera } = engine;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      dark = near(dark, frame.units.some((u) => u.on && u.cls === 'rogue' && u.form === 'fighter' && has(u, 'ult')) ? 1 : 0, 0.15, dt);
      eggs.begin();
      for (const u of frame.units) {
        const s = u.on ? seatOf(u.slot) : seats[u.slot];
        if (!s) continue;
        const form = u.on ? u.form : 'out';
        if (form !== 'fighter' && s.shown) (s.shown = s.seen = false), (s.fade = s.hidden = 0);
        if (form !== 'fighter' && s.body) s.body.group.visible = false;
        if (form !== 'chicken' && s.bird) s.bird.mesh.visible = false;
        if (form === 'fighter') fighter(s, u, frame, dt);
        else if (form === 'chicken') chicken(s, u, frame, dt);
        else if (form === 'egg') egg(s, u, frame, dt);
        else if (s.hat) s.hat.visible = false;
        if (form !== 'out') hats(s, u);
        s.form = form;
        for (const cls in s.bodies) if (cls !== s.cls) s.bodies[cls].group.visible = false;
      }
      things(frame, dt);
      eggs.end(dt);
    },
    onEvent(event, frame) {
      if (eggs) handlers[event.name]?.(event, frame);
    },
    position(slot, out, where = 'chest') {
      const s = seats[slot], u = ctx.session.frame.units[slot];
      if (!u) return out.set(0, 1, 0);
      if (u.form !== 'fighter' || !s?.body || !s.seen) {
        const h = u.form === 'fighter' ? CLASSES[u.cls].height * u.size : u.form === 'chicken' ? 1.15 : 0.8;
        return out.set(u.x, (s?.y ?? u.y) + h * { feet: 0, chest: 0.55, head: 0.85, over: 1.22, hand: 0.5, weapon: 0.6 }[where], u.z);
      }
      const { rig, height } = s.body.kit;
      if (where === 'feet') return out.set(s.x, s.y, s.z);
      if (where === 'over') {
        // Follows somebody who lies down, ignores the bobbing of a run.
        s.body.bone(rig.index.head, out);
        const top = s.y + height * s.size * 1.1, low = out.y + height * s.size * 0.32;
        return out.set(s.x + (out.x - s.x) * 0.35, (abs(top - low) < 0.35 * s.size ? top : low) + (s.hatId && s.hatId !== 'none' ? 0.25 : 0), s.z + (out.z - s.z) * 0.35);
      }
      if (where === 'weapon') return s.body.tip(out);
      return s.body.bone(rig.index[{ chest: 'spine_03', head: 'head', hand: 'hand_r' }[where] ?? 'spine_03'], out);
    },
    freeze(slot, ms) {
      if (seats[slot]) seats[slot].stop = max(seats[slot].stop, ms / 1000);
    },
    flash(slot, color, ms) {
      const s = seats[slot];
      if (s) (s.flashColor = color), (s.flash = s.flashFor = max(0.03, ms / 1000));
    },
    /** amount > 0 flattens, < 0 stretches */
    squash(slot, amount) {
      const s = seats[slot];
      if (!s) return;
      s.squashV -= amount * 15;
      s.bird?.poke(amount);
    },
    /** For demos and tests. */
    debug: { seats, kits, birds },
    dispose() {
      for (const s of seats) for (const cls in s?.bodies ?? {}) s.bodies[cls].dispose();
      for (const bird of birds.values()) bird.dispose();
      for (const m of hatMaterials) m?.dispose();
      eggs?.dispose();
      group.removeFromParent();
    },
  };
  return api;
}
/** From the head of the bird to its comb. */
const HAT_ON_BIRD = new THREE.Matrix4().compose(new THREE.Vector3(0, 0.452, 0.03), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.08, 0, 0)), new THREE.Vector3(0.3, 0.3, 0.3));

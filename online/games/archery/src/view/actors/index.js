// Archers with their towers of hats, bows and strings, plus every other hat in the world (floor, stands, in the air).
//   pose.js      one body: legs, aiming, rolling, being silly        paint.js   materials          wardrobe.js  the baked models
//   hats/        25 models, one draw call, wobbling towers, flights  extras.js  strings, nocked arrows, soft shadows, signs
import * as THREE from 'three';
import { ACT, CFG, FLAG, SLOT_COLORS, TEAMS } from '../../config.js';
import { HERO } from '../../data/heroes.js';
import { HATS } from '../../data/hats.js';
import { floorAt } from '../../sim/collide.js';
import { createBeams } from './hats/beams.js';
import { createHatBatch } from './hats/batch.js';
import { HatField } from './hats/field.js';
import { newPose, Tower } from './hats/tower.js';
import { createBlobs, createCords, createNocked, createSigns, SIGN } from './extras.js';
import { clock, outlineMaterial } from './paint.js';
import { Pose } from './pose.js';
import { createWardrobe } from './wardrobe.js';

export const colorOf = (view, a) => (view.rules.teams && a.team !== null && a.team !== undefined ? TEAMS[a.team].color : SLOT_COLORS[a.i % 8]);

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), GOLD = new THREE.Color('#FFC93C'), LOOT = new THREE.Color('#FFB52E'), SAVE = new THREE.Color('#43E8FF'), BODY_TIME = 2.6;
const linear = new Map();
const colorFrom = (css) => { if (!linear.has(css)) linear.set(css, new THREE.Color(css)); return linear.get(css); };
const v = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), tint = new THREE.Color(), frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere(), none = [];

/** One archer on screen: body, bow, tower, moods. */
class Actor {
  constructor(key) {
    this.key = key;
    this.tower = new Tower();
    this.poses = [];
    this.head = { x: 0, y: 0, z: 0, ux: 0, uy: 1, uz: 0, yaw: 0 };
    this.chest = newPose();
    this.hats = none;
    this.visible = false;
    this.hero = '';
    this.look = -1;
    this.pose = this.suit = this.ghost = null;
    this.sm = { x: 0, z: 0 };
    this.fresh();
  }
  fresh() {
    this.px = NaN;
    this.sm.x = this.sm.z = 0;
    this.wait = 0;
    this.flash = this.still = this.lookUp = this.toss = this.air = 0;
    this.dead = -1;
    this.mood = '';
    this.wasAct = 0;
    this.fade = this.hatFade = 0;
    this.tower.reset();
    this.pose?.revive();
  }
}

/** @param {import('../../types.js').ViewContext} ctx */
export function createActors(ctx) {
  const { scene, camera, assets, settings } = ctx, group = new THREE.Group();
  group.name = 'Archers';
  scene.add(group);
  const wardrobe = createWardrobe(assets), batch = createHatBatch(THREE, { shadowOwn: settings.phone }), beams = createBeams(THREE), cords = createCords(), nocked = createNocked(), blobs = createBlobs(), signs = createSigns();
  group.add(beams.mesh, cords.mesh, nocked.mesh, blobs.mesh, signs.mesh);
  /** @type {Map<string|number, Actor>} */
  const actors = new Map();
  const field = new HatField({
    land: (p) => ctx.burst('dust', p.x, p.y, p.z, { color: '#E9DEC4', n: 5, size: 0.5 }),
    hang: (p, t) => ctx.burst('spark', p.x, p.y + 0.15, p.z, { color: TEAMS[t]?.color ?? '#FFC93C', n: 8, size: 0.6 }),
    save: (p) => ctx.burst('heart', p.x, p.y + 0.4, p.z, { color: '#FF7BA9', n: 6, size: 0.7 }),
    wear: (slot) => { const o = actors.get(slot), p = o?.poses.at(-1); if (p) ctx.burst('spark', p.x, p.y + 0.2, p.z, { color: '#FFE08A', n: 5, size: 0.4 }); },
  });
  let ready = false, time = 0, shown = null, mine = null, outline = null, calm = settings.reducedMotion ? 0.35 : 1;

  const loading = (async () => {
    const [, hats] = await Promise.all([wardrobe.load(), batch.build()]);
    group.add(hats);
    ready = true;
  })();

  /** Give an actor the body of this hero. The second and third look only change the colours, they may arrive a moment later. */
  function dress(o, hero, look) {
    if (o.hero === hero && o.look === look) return;
    const anew = o.hero !== hero;
    o.hero = hero;
    o.look = look;
    if (anew) {
      strip(o);
      o.pose = new Pose(wardrobe.rig, hero, { calm: calm < 1 });
      o.suit = wardrobe.wear(o.pose, hero, null);
      o.pose.root.visible = false;
      group.add(o.pose.root);
    }
    wardrobe.skin(hero, look).then((map) => { if (map && o.hero === hero && o.look === look && o.suit) o.suit.skin(map); });
  }
  function strip(o) {
    if (!o.pose) return;
    group.remove(o.pose.root);
    o.ghost?.removeFromParent();
    o.ghost = null;
    o.suit.dispose();
    o.pose.skeleton.dispose();
    o.pose = o.suit = null;
  }
  function reveal(o, on) {
    if (on && !o.ghost) {
      outline ??= outlineMaterial();
      o.ghost = o.suit.ghost(outline);
    }
    if (o.ghost) o.ghost.visible = on;
  }

  /**
   * @param {Actor} o  @param {any} a ArcherView, or the same shape made up for a false Hawk
   */
  function step(o, a, view, dt, eye) {
    const own = !!a.me, alive = a.alive && !a.out;
    if (!alive && o.dead < 0) o.dead = 0;
    if (alive && o.dead >= 0) { o.dead = -1; o.fresh(); }
    if (o.dead >= 0) o.dead += dt;
    o.visible = !a.out && (alive || o.dead < BODY_TIME) && !!o.pose;
    o.alive = alive;
    o.hats = alive ? a.hats : none;
    if (!o.visible) { if (o.pose) o.pose.root.visible = false; o.px = NaN; return; }
    // Speed over ground: known for the own body, seen for the others.
    const jump = Number.isNaN(o.px) || Math.abs(a.x - o.px) + Math.abs(a.z - o.pz) > 2.5;
    let wx = own ? a.vx : jump || dt <= 0 ? 0 : (a.x - o.px) / dt, wz = own ? a.vz : jump || dt <= 0 ? 0 : (a.z - o.pz) / dt;
    const most = 14, len = Math.hypot(wx, wz);
    if (len > most) (wx *= most / len), (wz *= most / len);
    const k = own ? 1 - Math.exp(-dt * 40) : 1 - Math.exp(-dt * 16);
    if (jump) (o.sm.x = 0), (o.sm.z = 0), o.tower.reset();
    o.sm.x += (wx - o.sm.x) * k;
    o.sm.z += (wz - o.sm.z) * k;
    o.px = a.x;
    o.pz = a.z;
    const speed = Math.hypot(o.sm.x, o.sm.z), P = o.pose, far = Math.hypot(a.x - eye.x, a.y + 1 - eye.y, a.z - eye.z);
    o.far = far;
    // Landing squashes, taking off stretches
    const off = a.act === ACT.PAD || a.act === ACT.AIR || a.act === ACT.FALL;
    if (off) o.air += dt;
    else if (o.air > 0) { if (o.air > 0.12) (P.extra.squashV += 2.6), o.tower.bump(1.1); o.air = 0; }
    if (a.act !== o.wasAct) {
      if (a.act === ACT.ROLL) P.roll(speed > 0.5 ? Math.atan2(o.sm.z, o.sm.x) : own ? Math.atan2(a.vz, a.vx) || a.yaw : a.yaw);
      if (a.act === ACT.PAD) P.extra.squashV -= 3.2, o.tower.bump(1.4);
      if (a.act === ACT.SLIP) o.tower.shove((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
      o.wasAct = a.act;
    }
    o.still = alive && speed < 0.3 && a.draw <= 0 && a.act === ACT.RUN ? o.still + dt : 0;
    o.lookUp = Math.max(0, o.lookUp - dt);
    o.flash = Math.max(0, o.flash - dt * 6.5);

    // How fine and how often: near ones every frame, far ones every second or third
    ball.center.set(a.x, a.y + 1.6, a.z);
    ball.radius = 2.6;
    const seen = frustum.intersectsSphere(ball), tier = settings.tier;
    const lod = tier === 2 ? (far < 13 || own ? 0 : far < 27 ? 1 : 2) : tier === 1 ? (own ? 0 : far < 11 ? 1 : 2) : own ? 1 : 2;
    if (lod !== o.suit.lod) o.suit.level(lod);
    const every = own ? 1 : !seen ? 4 : far > 30 ? 3 : far > (tier === 2 ? 17 : 10) ? 2 : 1;
    o.wait += dt;
    o.turn = (o.turn ?? o.key.length ?? o.key) + 1;
    const root = P.root;
    root.visible = true;
    if (o.turn % every === 0 || o.first !== o.hero) {
      o.first = o.hero;
      const hold = a.flags & FLAG.BUSY && a.draw <= 0 && alive;
      P.update(Math.min(o.wait, 0.1), {
        x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, speed, travel: speed > 0.05 ? Math.atan2(o.sm.z, o.sm.x) : a.yaw, draw: hold ? 1 : a.draw, drawTime: HERO[o.hero]?.draw ?? 0.45, act: a.act, actTime: a.actTime,
        alive, flags: a.flags, teeter: a.teeter, look: o.lookUp > 0 ? 1 : 0, cheer: o.mood === 'win' ? 1 : 0, sulk: o.mood === 'lose' ? 1 : alive && !a.hats.length && o.still > 2 ? 0.75 : 0,
      });
      o.wait = 0;
    } else {
      root.position.set(a.x, a.y, a.z);
      P.body.rotation.y = Math.PI / 2 - a.yaw;
      root.updateMatrixWorld(true);
    }

    // Top of the head. While he rolls the tower stays above him instead of diving into the ground.
    P.crown(v, v2);
    const roll = clamp(P.lo.w.Roll * 1.1, 0, 1), H = o.head, low = a.act === ACT.SLIP ? 1 : 0;
    H.x = v.x + (a.x - v.x) * roll * 0.8;
    H.z = v.z + (a.z - v.z) * roll * 0.8;
    H.y = v.y + (Math.max(v.y, a.y + 0.8) - v.y) * Math.max(roll, low);
    if (a.act === ACT.BALL) (H.y = a.y + 2.5), (H.x = a.x), (H.z = a.z);
    const lie = Math.max(roll, low, a.act === ACT.BALL ? 1 : 0, v2.y < 0.3 ? 1 : 0);
    (H.ux = v2.x * (1 - lie)), (H.uy = v2.y * (1 - lie) + lie), (H.uz = v2.z * (1 - lie));
    H.yaw = a.yaw;
    (o.chest.x = a.x), (o.chest.y = a.y + 1.15), (o.chest.z = a.z), (o.chest.yaw = a.yaw);
    o.tower.step(Math.min(dt, 0.1), a.x, a.z, o.hats.length, { vx: o.sm.x, vz: o.sm.z, rolling: a.act === ACT.ROLL ? 1 : 0, calm });
    if (o.mood === 'win') { o.toss += dt; if (o.toss > 1.1) (o.toss = 0), o.tower.bump(-1.6); }
    if (o.hats.length) o.tower.layout(H, o.hats, o.poses);
    if (o.mood === 'win' && o.hats.length) { const up = Math.max(0, Math.sin(o.toss * 2.856)) ** 1.5; o.poses.forEach((p, i) => { if (i < o.hats.length) (p.y += up * (0.35 + i * 0.16)), (p.yaw += up * (i % 2 ? 3 : -3)); }); }
    if (a.flags & FLAG.TIPPING && o.hats.length) { const p = o.poses[o.hats.length - 1], up = P.extra.tip; (p.y += 0.24 * up), (p.x += Math.cos(a.yaw) * 0.12 * up), (p.z += Math.sin(a.yaw) * 0.12 * up); }
  }

  /** Colours, lights, strings and shadows of one visible archer. */
  function paint(o, a, view, dt, eye) {
    const P = o.pose, own = !!a.me, S = o.suit, state = S.cloth.userData.u.state.value, more = S.cloth.userData.u.more.value, to = (t, key, goal, rate) => (t[key] += (goal - t[key]) * (1 - Math.exp(-dt * rate))), f = o.alive ? a.flags : 0, team = colorFrom(colorOf(view, a));
    S.cloth.userData.u.rim.value.copy(team).multiplyScalar(f & FLAG.REVEALED ? 2.2 : 1);
    state.x = o.flash;
    to(state, 'y', f & FLAG.SAFE ? 1 : 0, 8);
    to(state, 'z', f & FLAG.SLOWED ? 1 : 0, 6);
    to(state, 'w', f & FLAG.CRACKLE ? 1 : 0, 12);
    to(more, 'x', f & FLAG.ROOTED ? 1 : 0, 9);
    more.z = f & FLAG.AWAY && !a.bot && !a.fake ? 0.8 : 0;
    // A body fades when it has been lying for a while, and when the camera is inside it.
    const near = Math.hypot(P.root.position.x - eye.x, P.root.position.y + 1.3 - eye.y, P.root.position.z - eye.z), gone = o.dead > BODY_TIME - 0.7 ? (o.dead - BODY_TIME + 0.7) / 0.7 : 0;
    o.fade = Math.max(gone, own ? clamp((0.95 - near) / 0.35, 0, 1) * 0.92 : 0, f & FLAG.HIDDEN && (own || a.mate) ? 0.45 : 0);
    more.y = S.wood.userData.u.more.value.y = o.fade;
    const bow = P.bow, wu = S.wood.userData.u, armed = own ? view.armed : f & FLAG.ULT ? 'ult' : f & FLAG.SPECIAL ? 'special' : '';
    wu.flex.value = bow.flex;
    to(wu.power, 'value', armed ? (armed === 'ult' ? 1.2 : 0.7) : 0, 10);
    const cast = settings.tier === 2 || own;
    S.body.castShadow = S.bow.castShadow = cast && o.fade < 0.5;
    reveal(o, !!(f & FLAG.REVEALED) && !own);
    if (o.fade < 0.9 && (o.far < 45 || own)) {
      P.tips(0, v);
      P.tips(1, v2);
      if (!bow.taut) v3.lerpVectors(v, v2, 0.5);
      cords.push(v, bow.taut ? bow.nock : v3, v2, tint.copy(S.string).multiplyScalar(1 + bow.flex * 0.8), o.far);
      if (bow.held) nocked.push(bow.nock, bow.dir, tint.copy(colorFrom(HERO[o.hero].color)).multiplyScalar(armed === 'ult' ? 3.2 : armed ? 2.2 : 1), 0.8);
    }
    const p = P.root.position, floor = floorAt(view.map, view.cut, p.x, p.z, p.y + 0.3);
    if (floor > -5) {
      const high = Math.max(0, p.y - floor), ring = o.alive ? (own ? 0.55 : 0.85) : 0;
      blobs.push(p.x, floor + (high < 0.05 ? 0 : 0.01), p.z, 0.62 + Math.min(0.5, high * 0.1), team.r * ring, team.g * ring, team.b * ring, (cast ? 0.38 : 0.62) * (1 - Math.min(0.75, high / 7)) * (1 - o.fade));
    }
    // Signs above the head
    if (o.alive && o.far < 40) {
      const top = o.hats.length ? o.poses[0] : o.head, y = o.head.y + 0.28;
      if (f & FLAG.DIZZY) for (let i = 0; i < 4; i++) { const w = time * 4.4 + (i * Math.PI) / 2; signs.push(top.x + Math.cos(w) * 0.44, y + 0.07 * Math.sin(w * 2), top.z + Math.sin(w) * 0.44, 0.105, 1, 0.8, 0.16, SIGN.STAR + 0.98); }
      if (f & FLAG.SLOWED) for (let i = 0; i < 3; i++) { const w = (time * 0.7 + i / 3) % 1, q = i * 2.1 + Math.floor(time * 0.7 + i / 3) * 2.4; signs.push(p.x + Math.cos(q) * 0.5, p.y + 1.7 - w * 1.4, p.z + Math.sin(q) * 0.5, 0.085, 0.75, 0.93, 1, SIGN.FLAKE + 0.98 * Math.sin(w * Math.PI)); }
      if (f & FLAG.ROOTED) for (let i = 0; i < 4; i++) { const q = i * 1.57 + 0.4, w = 0.8 + 0.2 * Math.sin(time * 3 + i); signs.push(p.x + Math.cos(q) * 0.42, p.y + 0.22 + 0.16 * (i % 2), p.z + Math.sin(q) * 0.42, 0.13 * w, 0.3, 0.85, 0.2, SIGN.LEAF + 0.98); }
      if (f & FLAG.CRACKLE) for (let i = 0; i < 3; i++) { const n = Math.floor(time * 11) + i * 7, q = (n * 2.39) % 6.28; signs.push(p.x + Math.cos(q) * 0.5, p.y + 0.5 + ((n * 0.37) % 1) * 1.4, p.z + Math.sin(q) * 0.5, 0.14, 0.7, 0.86, 1, SIGN.SPARK + 0.98); }
      if (f & FLAG.AWAY && !a.bot && !a.fake) for (let i = 0; i < 3; i++) { const w = (time * 0.35 + i / 3) % 1; signs.push(top.x + 0.3 + w * 0.35, o.head.y + o.hats.length * CFG.HAT.SIZE + 0.25 + w * 0.7, top.z, 0.07 + w * 0.08, 0.85, 0.92, 1, SIGN.SLEEP + 0.98 * Math.sin(w * Math.PI)); }
      if (o.mood === 'lose') signs.push(o.head.x + Math.cos(o.head.yaw) * 0.16, o.head.y - 0.2 - ((time * 0.8) % 1) * 0.35, o.head.z + Math.sin(o.head.yaw) * 0.16, 0.045, 0.5, 0.8, 1, SIGN.TEAR + 0.98 * (1 - ((time * 0.8) % 1)));
    }
  }

  /** The own tower must never hide a rival or the middle of the screen. */
  function clearView(o, view, dt, eye) {
    let want = 0;
    if (o.hats.length) {
      camera.getWorldDirection(v3);
      const covers = (dx, dy, dz, reach, wide) => {
        for (let i = -1; i < o.hats.length; i++) {
          const p = i < 0 ? o.head : o.poses[i], x = p.x - eye.x, y = p.y + 0.13 - eye.y, z = p.z - eye.z, t = x * dx + y * dy + z * dz;
          if (t > 0.2 && t < reach && (x - dx * t) ** 2 + (y - dy * t) ** 2 + (z - dz * t) ** 2 < wide * wide) return true;
        }
        return false;
      };
      if (covers(v3.x, v3.y, v3.z, 1e3, 0.3)) want = 0.65;
      else for (const a of view.archers) {
        if (a.me || !a.alive || a.out || a.mate) continue;
        v.set(a.x - eye.x, a.y + 1.2 - eye.y, a.z - eye.z);
        const l = v.length();
        if (l < 60 && covers(v.x / l, v.y / l, v.z / l, l - 1, 0.34)) { want = 0.65; break; }
      }
    }
    o.hatFade += (want - o.hatFade) * (1 - Math.exp(-dt * 12));
  }

  function events(view) {
    for (const e of view.events) {
      const o = actors.get(e.i);
      if (e.name === 'hit' && o?.pose) {
        (o.flash = 1), (o.pose.extra.squashV += 3), o.pose.hit();
        const l = Math.hypot(e.ox ?? 0, e.oz ?? 0) || 1;
        o.tower.shove((-(e.ox ?? 0) / l) * 2.2, (-(e.oz ?? 0) / l) * 2.2);
        o.tower.bump(0.5);
      } else if (e.name === 'defeat' && o) {
        const a = view.archers.find((q) => q.i === e.i);
        if (a) ctx.burst('confetti', a.x, a.y + 1.2, a.z, { color: colorOf(view, a), n: 46, size: 1 });
      } else if (e.name === 'spawn') o?.fresh();
      else if (e.name === 'bank' && o) o.lookUp = 0.7;
      else if ((e.name === 'shot' || e.name === 'my:shot') && o?.pose && !(e.name === 'shot' && view.me?.i === e.i)) o.pose.shoot();
      else if (e.name === 'push' && o) o.tower.shove((e.x ?? 0) * 0.35, (e.z ?? 0) * 0.35);
      else if (e.name === 'over') for (const a of view.archers) { const q = actors.get(a.i); if (q) q.mood = e.win === -1 ? '' : (view.rules.teams ? a.team : a.i) === e.win ? 'win' : 'lose'; }
    }
  }

  /** False Hawks: the body of `by`, his tower, his colours. */
  function fakes(view) {
    const list = [];
    for (const m of view.movers) {
      if (m.k !== 'fake') continue;
      const a = view.archers.find((q) => q.i === m.by);
      if (a) list.push({ ...a, i: 'fake' + m.id, x: m.x, y: m.y, z: m.z, yaw: m.yaw ?? 0, pitch: 0, me: false, fake: true, alive: true, out: false, draw: m.n === 1 ? 1 : 0, act: m.n === 2 ? ACT.ROLL : ACT.RUN, actTime: 0, flags: FLAG.ALIVE, vx: 0, vz: 0, teeter: false, hats: m.hats ?? a.hats });
    }
    return list;
  }

  const headOf = (slot) => { const o = actors.get(slot); return o ? o : null; };
  return {
    ready: loading,
    /** @param {import('../../types.js').ViewState} view */
    update(view, dt) {
      if (!ready) return;
      time += dt;
      clock.value = time % 1000;
      if (view.n !== shown) { shown = view.n; for (const o of actors.values()) o.fresh(); }
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const eye = v3.setFromMatrixPosition(camera.matrixWorld).clone(), all = view.archers.concat(fakes(view)), team = view.rules.teams ? view.me?.team : null;
      mine = view.me?.i ?? null;
      cords.begin(); nocked.begin(); blobs.begin(); signs.begin(time); beams.begin(time);
      for (const a of all) {
        let o = actors.get(a.i);
        if (!o) actors.set(a.i, (o = new Actor(a.i)));
        a.mate = team !== null && team !== undefined && a.team === team;
        dress(o, HERO[a.hero] ? a.hero : 'fox', a.look | 0);
        step(o, a, view, dt, eye);
      }
      events(view);
      for (const a of all) { const o = actors.get(a.i); if (o.visible) paint(o, a, view, dt, eye); }
      for (const [k, o] of actors) if (!all.some((a) => a.i === k)) strip(o), actors.delete(k);

      // Hats
      const color = (o) => { const a = view.archers.find((q) => q.i === o); return a ? colorFrom(colorOf(view, a)) : GOLD; };
      field.update(view, dt, headOf);
      const self = actors.get(mine);
      if (self) clearView(self, view, dt, eye);
      batch.begin();
      const near = settings.tier === 2 ? 15 : settings.tier === 1 ? 7 : 4;
      for (let i = 0; i < field.used; i++) {
        const h = field.drawn[i], p = h.pose, far = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z), on = h.where === 'head' || h.where === 'air' ? actors.get(h.slot) : null, own = h.slot === mine && h.where === 'head';
        const side = h.where === 'floor' && mine !== null && (team === null || team === undefined ? h.o === mine : view.archers.find((a) => a.i === h.o)?.team === team);
        const blink = h.blink ? 0.5 + 0.5 * Math.sin(time * 17) : 0;
        batch.push(h.k, p, color(h.o), { far: far > near, own: own || h.where === 'floor', fade: Math.max(own ? self?.hatFade ?? 0 : 0, h.where === 'head' ? on?.fade ?? 0 : 0, h.blink ? (1 - blink) * 0.7 : 0), glow: h.where === 'floor' ? 0.16 + 0.1 * Math.sin(time * 4 + h.id) + blink * 0.4 : h.where === 'air' ? 0.25 : Math.min(0.9, (on?.flash ?? 0) * 0.8) });
        if (h.where === 'floor') {
          beams.push(p.x, p.y - 0.12, p.z, side ? SAVE : LOOT, side, !!h.blink);
          blobs.push(p.x, Math.max(0, p.y - 0.16), p.z, 0.36, 0, 0, 0, 0.42);
        }
      }
      // Towers of the false Hawks are copies, not hats of the world.
      for (const a of all) if (a.fake) { const o = actors.get(a.i); if (o.visible) o.hats.forEach((h, i) => batch.push(h.k, o.poses[i], color(h.o), { far: o.far > near })); }
      batch.end();
      cords.end(); nocked.end(); blobs.end(); signs.end(); beams.end();
    },
    /** Point above the head or the tower of an archer, for names and markers. */
    head(slot, out) {
      const o = actors.get(slot);
      if (!o?.visible || !o.alive) return false;
      const p = o.hats.length ? o.poses[o.hats.length - 1] : null;
      if (p) out.set(p.x + p.ux * 0.3, p.y + p.uy * 0.3 + 0.12, p.z + p.uz * 0.3);
      else out.set(o.head.x, o.head.y + 0.22, o.head.z);
      return true;
    },
    /** Where the arrow leaves the bow, so that trails start at the right place. */
    bow(slot, out) {
      const o = actors.get(slot);
      if (!o?.visible) return false;
      const b = o.pose.bow, r = o.pose.root.position, a = o.head.yaw;
      if (b.taut) out.copy(b.nock).addScaledVector(b.dir, 0.75);
      else out.set(r.x + Math.cos(a) * CFG.BOW_OUT, r.y + CFG.BOW_Y, r.z + Math.sin(a) * CFG.BOW_OUT);
      return true;
    },
    /** For tests and for the portrait tool. */
    debug: { actors, field, wardrobe, batch, HATS },
    dispose() {
      for (const o of actors.values()) strip(o);
      actors.clear();
      for (const x of [batch, beams, cords, nocked, blobs, signs, wardrobe]) x.dispose();
      outline?.dispose();
      scene.remove(group);
    },
  };
}

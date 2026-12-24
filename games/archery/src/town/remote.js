// OWNER: town role. Other real players in the shared town (data from ctx.townNet, src/net/town.js): their character,
// outfit, bow and race (+ skin tone), smoothed movement and practice shots.
//   createRemotes(scene, ctx) -> { sync(players: Map), update(dt, me:{x,z}, cam), clear(), list() }
// Same perf rules as actors.js: off-screen avatars are hidden and not animated; far ones animate every other frame.
import THREE from '../shared/three.js';
import { makeAnyArcher, animateArcher, travelDir } from '../shared/characters.js';
import Sim from '../sim.js';
import { bowStats } from '../war/bows.js';

const lookKey = l => [l.n, l.c, l.o, l.b, l.r, l.s, l.h, l.helmet, l.level, l.mastery, l.crests, l.cape].join('|');
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };

/** Keep the level medallion separate from the name. Townsfolk have plain text tags. */
function playerTag(name, level) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 64; const g = c.getContext('2d');
  g.font = '700 28px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(308, g.measureText(name).width + 76), x0 = 160 - w / 2;
  g.fillStyle = 'rgba(20,16,10,.82)'; g.beginPath();
  if (g.roundRect) g.roundRect(x0, 8, w, 48, 24); else g.rect(x0, 8, w, 48);
  g.fill();
  g.fillStyle = '#fffaf0'; g.fillText(name, 178, 33, w - 76);
  g.fillStyle = '#ffdb83'; g.beginPath(); g.arc(x0 + 24, 32, 20, 0, Math.PI * 2); g.fill();
  g.font = '800 24px system-ui, sans-serif'; g.fillStyle = '#28160d';
  g.fillText(String(level || 1), x0 + 24, 33, 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  spr.scale.set(1.625, 0.325, 1); spr.position.y = 2.34; spr.renderOrder = 2;
  return spr;
}

export function createRemotes(scene, ctx) {
  const avatars = new Map();   // seat -> { A, tag, look key, x, z, heading, spd, tx, tz, tyaw, ts }
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.7);
  let frame = 0;

  function build(o, look) {
    if (o.A) scene.remove(o.A.root);
    if (o.tag) { o.tag.material.map.dispose(); o.tag.material.dispose(); }
    const A = makeAnyArcher(look.c || 'Ranger', '#c08a4a', scene);
    if (A.tag && A.tag.spr) A.tag.spr.visible = false;
    const cos = ctx.cosmetics;
    if (A.model && cos) {
      try {
        cos.applyLook(A.model, { outfit: look.o || 'duskwing', bow: look.b || 'hunting', race: look.r,
          skin: look.s, hair: look.h, helmet: look.helmet, level: look.level, mastery: look.mastery || 0, crests: look.crests || 0, cape: !!look.cape });
      } catch (e) { console.warn('[town] remote look failed', e); }
    }
    o.tag = playerTag(look.n || 'Player', look.level); A.root.add(o.tag);
    o.A = A; o.key = lookKey(look);
    o.action = { alive: true, drawing: false, drawT: 0, bow: Sim.resolveBow(bowStats(look.b)) };
    o.tint = cos?.bowLook?.(look.b)?.detail?.legend?.glow ?? 0xffbd45;
    o.pitch = 0;
    A.root.position.set(o.x, 0, o.z); A.body.rotation.y = o.heading;
  }
  /** Take the latest server data (players from townNet.players()). */
  function sync(players) {
    for (const [s, o] of avatars) if (!players.has(s)) { scene.remove(o.A.root); o.tag.material.map.dispose(); o.tag.material.dispose(); avatars.delete(s); }
    for (const [s, p] of players) {
      let o = avatars.get(s);
      const look = p.look || { n: 'Player ' + s, c: 'Ranger', o: 'duskwing', b: 'hunting' };
      const heading = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw));   // war yaw (0 = +x) -> body rotation (0 = +z)
      if (!o && !p.look) continue;                   // wait for the look (<= ~1 s) instead of flashing a default archer
      if (!o) { o = { seat: s, x: p.x, z: p.z, heading, spd: 0, slot: s }; avatars.set(s, o); build(o, look); }
      else if (p.look && o.key !== lookKey(look)) build(o, look);
      o.tx = p.x; o.tz = p.z; o.tyaw = heading; o.ts = p.s;
      // The latest release is repeated in every snapshot. Baseline a new
      // seat (or a return to the stand) without replaying an old shot.
      const y = p.yard;
      o.release = y && o.seq != null && y.seq !== o.seq ? y : null;
      o.seq = y?.seq;
      o.targetPitch = y?.pitch ?? 0;
      o.action.drawing = !!y?.drawing && !o.release;
      o.action.drawT = o.action.drawing ? y.drawT : 0;
    }
  }
  function update(dt, me, cam) {
    frame++;
    if (cam) { pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pv); }
    const k = 1 - Math.exp(-dt * 10);
    for (const o of avatars.values()) {
      const dx = o.tx - o.x, dz = o.tz - o.z;
      if (Math.hypot(dx, dz) > 6) { o.x = o.tx; o.z = o.tz; } else { o.x += dx * k; o.z += dz * k; }   // jump on teleports
      o.heading += angDiff(o.heading, o.tyaw) * Math.min(1, dt * 10);
      o.pitch += (o.targetPitch - o.pitch) * k;
      o.spd += ((o.ts || 0) - o.spd) * Math.min(1, dt * 8);
      o.A.root.position.set(o.x, 0, o.z); o.A.body.rotation.y = o.heading;
      // visibility + animation LOD (as actors.js)
      o.animDt = (o.animDt || 0) + dt;
      const d = me ? Math.hypot(me.x - o.x, me.z - o.z) : 0;
      sph.center.set(o.x, 1, o.z);
      const vis = !cam || d < 6 || frustum.intersectsSphere(sph);
      if (o.A.root.visible !== vis) o.A.root.visible = vis;
      if (!vis) { if (o.animDt > 0.5) o.animDt = 0.5; continue; }
      if (d > 24 && ((frame + o.slot) & 1) && !o.release && !o.action.drawing && !o.A.pose?.w) continue;
      const a = o.animDt; o.animDt = 0;
      if (o.release) o.A.shootT = a + .4;
      if (o.A.anim) animateArcher(o.A, o.action, a, o.spd, Math.hypot(dx, dz) > 0.02 ? (o.dir = travelDir(dx, dz, o.heading)) : o.dir || 0, o.pitch);
      else o.A.bow?.setDraw(o.action.drawing ? Sim.drawFrac(o.action.drawT, o.action.bow) : 0, o.tint);
    }
  }
  // Share the local yard's effect buffers. A shooter outside the camera
  // frustum can still send an arrow through the visible part of the range.
  function drawBows(spirits, fx, launch) {
    for (const o of avatars.values()) {
      const pose = o.A.root.visible && o.A.pose;
      const { bow, drawing, drawT } = o.action;
      if (pose && drawing) {
        spirits.draw(pose.arrow, pose.f, Math.max(0, drawT - bow.drawFull), bow.id, false, false, false, pose.prop);
        fx.charge(pose.arrow, pose.f, pose.t, o.tint);
      }
      if (o.release) {
        if (pose) {
          spirits.release(pose.prop, bow.id, o.release.power);
          if (pose.releasing) fx.loose(pose.arrow, o.release.power, o.tint);
        }
        launch(o.x, o.z, bow, o.release, pose);
        o.release = null;
      }
    }
  }
  function clear() { sync(new Map()); }
  return { sync, update, drawBows, clear, list: () => [...avatars.values()] };
}

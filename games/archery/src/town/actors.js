import {applyBody} from '../cosmetics/races.js';
// OWNER: town role. Town characters: shop vendors (animated at the counters) and ambient walkers (NPC townsfolk, never in chat;
// their name tags are dim and small so they don't pass for real players, who are drawn by remote.js)
// wandering the waypoint graph from layout.js with different characters, outfits and races (cosmetics API; a fixed
// seed so the town looks the same each visit).
// Perf: a character outside the view (and not right next to you) is hidden and not animated, so its skinning is skipped
// in both the shadow and the main pass; far characters animate every other frame (their dt accumulates, no jumps).
import THREE from '../shared/three.js';
import { makeAnyArcher, animateArcher, workAtCounter } from '../shared/characters.js';
import { makeRng } from '../shared/textures.js';
import { TOWN } from './layout.js';
import { nameTexture } from './textures.js';


const IDLE = { alive: true, drawing: false, bow: null };
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };

export const residents={
  bowyer:['elf',2], tailor:['elf',3], arena:['orc',4],
  Rook:['ape',0], Wren:['elf',4], Hawk:['dragonborn',2],
  Fox:['elf',5], Moss:['orc',3], Ivy:['dragonborn',5]
};

export function createActors(scene, ctx) {
  const rr = makeRng(202), list = [];
  const P = id => TOWN.waypoints[id];
  const nbrs = {};
  for (const [a, b] of TOWN.edges) { (nbrs[a] = nbrs[a] || []).push(b); (nbrs[b] = nbrs[b] || []).push(a); }

  function dress(A, outfit, name) {
    const [race,skin]=residents[name]||['elf',0],look={race,skin};
    if (!A.model) return;
    if (!ctx.cosmetics) applyBody(A.model,race,skin);
    const prop=A.model.getObjectByName('Ranger_Bow');
    if(prop)prop.visible=false;
    try { ctx.cosmetics && ctx.cosmetics.applyLook(A.model, { outfit: outfit || 'duskwing', ...look }); } catch (e) { console.warn('town outfit failed', e); }
  }
  function nameTag(A, name, y = 2.15) {
    if (A.tag && A.tag.spr) A.tag.spr.visible = false;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTexture(name, '#bdb39c'), transparent: true, depthWrite: false, opacity: 0.8 }));
    spr.scale.set(0.95, 0.24, 1); spr.position.y = y; A.root.add(spr); return spr;
  }

  // vendors behind their counters (gate warden beside the gate)
  for (const n of TOWN.npcs) {
    const A = makeAnyArcher(n.char, '#c8a26a', scene);
    let x = n.x, z = n.z, face;
    if (n.gate) { x = n.x + 4.3; z = n.z + 0.8; face = Math.atan2(-0.5, 1); }
    else {
      face=-Math.sign(n.x)*Math.PI/2;
      x=n.x+Math.sign(n.x)*.478;
    }
    A.root.position.set(x, n.gate?0:.053, z); A.body.rotation.y = face;
    if (A.tag && A.tag.spr) A.tag.spr.visible = false;
    dress(A, n.outfit,n.id);
    list.push({ A, vendor: true, shop: !n.gate && n.id, time: 0, x, z });
  }

  // ambient walkers
  const ids = Object.keys(TOWN.waypoints);
  TOWN.walkers.forEach((w, i) => {
    const A = makeAnyArcher(w.char, '#8aa0c0', scene);
    dress(A, w.outfit,w.name);
    nameTag(A, w.name);
    const start = ids[(i * 5 + 3) % ids.length], p = P(start);
    const o = { A, name: w.name, x: p[0], z: p[1], node: start, prev: null, target: null, idle: 0.5 + rr() * 3, heading: rr() * 6, spd: 0,
      pace: 1.35 + rr() * 0.45, blockedT: 0, r: 0.4 };
    A.root.position.set(o.x, 0, o.z); A.body.rotation.y = o.heading;
    list.push(o);
  });
  const walkers = list.filter(o => !o.vendor);

  function pickNext(o) {
    const opts = nbrs[o.node] || [];
    const fresh = opts.filter(n => n !== o.prev);
    const pool = fresh.length ? fresh : opts;
    return pool[Math.floor(rr() * pool.length)];
  }

  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.7);
  let frame = 0;
  /** Visibility + animation LOD; returns the dt to animate with now (0 = skip this frame). */
  function lod(o, dt, player, cam) {
    o.animDt = (o.animDt || 0) + dt;
    if (!cam) { const d = o.animDt; o.animDt = 0; return d; }
    const d = player ? Math.hypot(player.x - o.x, player.z - o.z) : 0;
    sph.center.set(o.x, 1, o.z);
    const vis = d < 6 || frustum.intersectsSphere(sph);
    if (o.A.root.visible !== vis) o.A.root.visible = vis;
    if (!vis) { if (o.animDt > 0.5) o.animDt = 0.5; return 0; }       // catch up at most half a second when it comes back
    if (d > 24 && ((frame + o.slot) & 1)) return 0;                  // far: every other frame
    const out = o.animDt; o.animDt = 0; return out;
  }
  function update(dt, player, cam) {
    frame++;
    if (cam) { pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pv); }
    for (const o of list) {
      if (o.vendor) {
        const a=lod(o,dt,player,cam);
        if (a && o.A.anim) {
          animateArcher(o.A, IDLE, a, 0);
          if(o.shop) workAtCounter(o.A,o.shop,o.time+=a,Math.hypot(player.x-o.x,player.z-o.z));
        }
        continue;
      }
      let moving = false;
      if (!o.target) {
        o.idle -= dt;
        if (o.idle <= 0) { o.target = pickNext(o); o.blockedT = 0; }
      }
      if (o.target) {
        const t = P(o.target), dx = t[0] - o.x, dz = t[1] - o.z, d = Math.hypot(dx, dz);
        if (d < 0.15) {
          o.prev = o.node; o.node = o.target; o.target = null;
          o.idle = TOWN.linger[o.node] != null ? TOWN.linger[o.node] * (0.6 + rr() * 0.8) : 0.4 + rr() * 2.6;
        } else {
          const ux = dx / d, uz = dz / d;
          // yield to the player and to walkers just ahead (give up on walkers after a moment so nobody deadlocks)
          let blocked = false;
          if (player) { const px = player.x - o.x, pz = player.z - o.z; if (Math.hypot(px, pz) < 1.1 && px * ux + pz * uz > 0) blocked = true; }
          if (!blocked && o.blockedT < 1.2) for (const q of walkers) {
            if (q === o) continue; const qx = q.x - o.x, qz = q.z - o.z;
            if (Math.hypot(qx, qz) < 0.85 && qx * ux + qz * uz > 0.2) { blocked = true; break; }
          }
          if (blocked) {
            o.blockedT += dt;
            if (o.blockedT > 3) { const back = o.prev || o.node; o.target = back !== o.target ? back : pickNext(o); o.blockedT = 0; }
          } else {
            o.blockedT = Math.max(0, o.blockedT - dt * 0.5);
            const step = Math.min(d, o.pace * dt); o.x += ux * step; o.z += uz * step; moving = true;
            o.heading += angDiff(o.heading, Math.atan2(ux, uz)) * Math.min(1, dt * 8);
          }
        }
      }
      o.spd += ((moving ? o.pace : 0) - o.spd) * Math.min(1, dt * 8);
      o.A.root.position.set(o.x, 0, o.z); o.A.body.rotation.y = o.heading;
      const a = lod(o, dt, player, cam);
      if (a && o.A.anim) animateArcher(o.A, IDLE, a, o.spd);
    }
  }
  list.forEach((o, i) => { o.slot = i; });
  /** Dynamic colliders for the player (walkers + vendors). */
  function colliders() { return list.map(o => ({ x: o.x, z: o.z, r: o.vendor ? 0.45 : o.r })); }
  return { list, update, colliders };
}

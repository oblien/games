import {
  createSanctum
} from '../ui/sanctum.js';
// OWNER: town role. The peace hub: a medieval town with a plaza (Bowyer, Tailor, notice board), the training yard
// (yard.js; the only place you can shoot) and the Arena Gate. First-person walk with the shared input.
//   createTown(ctx) -> { scene, camera, enter(opts), exit(), update(dt), afterRender(dt), resize(w,h), dispose() }
//   enter(opts.at = 'spawn' | 'yard' | 'arena'); no `at` keeps your last spot (first visit: spawn; coming back from the
//   gate: a step back from it, so the "Enter the arena" prompt doesn't pop up at once).
// Emits 'town:interact' {npc: 'bowyer'|'tailor'|'arena'} when the player uses an NPC (E key or tapping the prompt).
// Uses ctx.ui.prompt(text|null, onTap) for the near-NPC prompt.
// Menu backdrop (main.js boot/menu modes): showcaseEnter(opts), updateShowcase(dt, {sx, sy}), showcaseExit(); see below.
// Additions (non-contract, for tests/debug): getPlayer() -> {x, z}, teleport(x, z, yaw?); export walkable(x, z, pad).
// Shared online town: createTown sets ctx.townNet (src/net/town.js); enter/exit join/leave the town room and the other
// real players are drawn by remote.js (solo when there is no network: the town works as before).
import THREE from '../shared/three.js';
import * as input from '../shared/input.js';
import {
  isTouch
} from '../shared/constants.js';
import {
  TOWN
} from './layout.js';
import {
  buildTown
} from './scenery.js';
import {
  follow,
  resetFollow,
  viewMode
} from '../shared/follow.js';
import {
  makeAnyArcher,
  animateArcher,
  travelDir
} from '../shared/characters.js';
import {
  createActors
} from './actors.js';
import {
  createYard
} from './yard.js';
import {
  createRemotes
} from './remote.js';
import {
  createTownNet
} from '../net/town.js';

/** Is (x, z) inside the walkable union, keeping `pad` metres from its edge? */
export function walkable(x, z, pad = 0) {
  for (const c of TOWN.walk.circles)
    if (Math.hypot(x - c.x, z - c.z) <= c.r - pad) return true;
  for (const r of TOWN.walk.rects)
    if (x >= r.x0 + pad && x <= r.x1 - pad && z >= r.z0 + pad && z <= r.z1 - pad) return true;
  return false;
}

export function createTown(ctx) {
  const {
    bus,
    ui
  } = ctx;
  const look = input.look;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9cc7e6');
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 700);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  const world = buildTown(scene, {
    isTouch
  });
  const yard = createYard(ctx, scene, camera);
  let actors = null; // built on first enter (character models finish loading after createTown)
  let remotes = null,
    speedNow = 0,
    goX = 0,
    goZ = 0;
  const net = ctx.townNet = createTownNet(ctx);
  const pos = {
    x: TOWN.spawn.x,
    z: TOWN.spawn.z
  };
  let near = null,
    saved = null,
    offKey = null,
    t = 0,
    bob = 0,
    promptNow = undefined,
    ys = null,
    warmed = false,
    fovNow = 70;
  const colliders = world.colliders.slice();
  let self = null,
    appearance = '',
    selfTurn = 0;
  // A doorway connects two overlapping walk rectangles. Extend its narrow
  // corridor through both rooms for the camera, so their internal seams
  // cannot register as walls. The player collision map stays unchanged.
  const cameraRects = TOWN.walk.rects.map(r => {
    const merged = {
      ...r
    };
    for (const other of TOWN.walk.rects) {
      if (other.z0 > r.z0 || other.z1 < r.z1 || other.x1 < r.x0 || other.x0 > r.x1) continue;
      merged.x0 = Math.min(merged.x0, other.x0);
      merged.x1 = Math.max(merged.x1, other.x1);
    }
    return merged;
  });
  const entry = {
    front: 17.6,
    back: 19.12,
    height: 2.42,
    halfWidth: 1.47
  };
  const passage = {
    eye: new THREE.Vector3(),
    approach({
      x,
      y,
      z
    }) {
      const u = Math.abs(x),
        span = entry.halfWidth - TOWN.playerR;
      this.eye.set(0, y, Math.max(-span, Math.min(span, z)));
      // Reserve half a metre on both sides of the shop door, so the
      // archer can enter at running speed without the camera catching up.
      return 1.23 * Math.max(0, entry.front - .5 - u, u - entry.back - .5, Math.abs(z) - span);
    },
    clearance(x, z, h, radius) {
      return Math.min(entry.halfWidth - .08 - Math.abs(z) - radius, entry.height - h);
    }
  };

  function clearance(x, z, h, radius) {
    let room = -Infinity;
    for (const c of TOWN.walk.circles) room = Math.max(room, c.r - Math.hypot(x - c.x, z - c.z));
    for (const r of cameraRects)
      room = Math.max(room, Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z));
    room -= .08 + radius;
    // The low lintel and the higher shop ceiling include their vertical
    // faces, so an orbit approaching from outdoors can ease under them.
    const u = Math.abs(x);
    room = Math.min(room, Math.max(entry.front - u - radius, 3.21 - h),
      Math.max(entry.front - u - radius, u - entry.back - radius, entry.height - h));
    if (room <= 0) return room;
    for (const o of colliders) {
      const dx = x - o.x,
        dz = z - o.z,
        d2 = dx * dx + dz * dz;
      const r = o.r + .13 + radius;
      if (d2 < (r + room) ** 2) room = Math.min(room, Math.sqrt(d2) - r);
    }
    return room;
  }

  function showPlayer(dt) {
    const show = !ys.inZone && follow(camera, clearance, 3.35, dt, {
      passage
    });
    if (self) self.root.visible = show;
    const reflected = pos.x > 16.65 && Math.abs(pos.z) < 4;
    if (!show && !reflected) {
      world.shops.player.root = null;
      return;
    }
    const profile = ctx.profile.get(),
      eq = profile.equipped;
    eq.level = profile.stats.level || 1;
    eq.mastery = ctx.cosmetics.masteryTier(eq.bow);
    eq.crests = ctx.cosmetics.crestCount(profile);
    eq.cape = eq.level >= 7 && profile.prefs.cape === true;
    const next = [eq.character, eq.race, eq.skin, eq.hair, eq.helmet, eq.outfit, eq.bow, eq.level, eq.mastery, eq.crests, eq.cape].join('|');
    if (!self || next !== appearance) {
      if (self) scene.remove(self.root);
      self = makeAnyArcher(eq.character || 'Ranger', '#dfba79', scene);
      if (self.model) ctx.cosmetics.applyLook(self.model, eq);
      if (self.tag) self.tag.spr.visible = false;
      appearance = next;
    }
    self.root.visible = show;
    world.shops.player.root = reflected ? self.root : null;
    self.root.position.set(pos.x, Math.abs(pos.x) > 18.2 ? .053 : 0, pos.z);
    selfTurn *= Math.exp(-dt * 4);
    if (Math.abs(selfTurn) < .004) selfTurn = 0;
    self.body.rotation.y = Math.PI / 2 - look.yaw + selfTurn;
    if (self.anim) animateArcher(self, {
      alive: true,
      drawing: false
    }, dt, speedNow, travelDir(goX, goZ, self.body.rotation.y - selfTurn));
  }
  const spots = [...TOWN.npcs.map(n => ({
      ...n,
      kind: 'npc'
    })),
    ...TOWN.sights.map(s => ({
      ...s,
      kind: s.id === 'notice' ? 'notice' : 'sight'
    }))
  ];

  for (const spot of world.shops.spots) {
    const kind = spot.id === 'tailor' ? 'outfits' : 'bows';
    spots.push({
      ...spot,
      label: ctx.cosmetics.catalog[kind].find(it => it.id === spot.item)?.name
    });
  }

  function interact() {
    if (near && near.kind !== 'sight') bus.emit('town:interact', {
      npc: near.id,
      item: near.item
    });
  }

  function promptText(s) {
    if (s.kind === 'notice') return 'Read today’s notice board';
    if (s.kind === 'display') return (s.id === 'tailor' ? 'Try on ' : 'Inspect ') + s.label;
    if (s.kind === 'mirror') return 'Try on armor';
    if (s.kind === 'sight') return s.text;
    // The ui adds the E key / Tap hint itself; pass only the action.
    return s.id === 'arena' ? 'Enter the arena' : `Talk to the ${s.label}`;
  }

  function place(p) {
    pos.x = p.x;
    pos.z = p.z;
    look.yaw = p.yaw;
    look.pitch = 0;
  }

  function enter(opts = {}) {
    if (!actors) {
      actors = createActors(scene, ctx);
      world.shops.stock(ctx);
    }
    if (!remotes) remotes = createRemotes(scene, ctx);
    net.enter();
    const at = opts && opts.at;
    if (at === 'spawn') place(TOWN.spawn);
    else if (at === 'yard') place(TOWN.yardAt);
    else if (at === 'arena') place(TOWN.arenaAt);
    else if (saved) {
      look.yaw = saved.yaw;
      look.pitch = saved.pitch;
      const g = TOWN.npcs.find(n => n.gate); // back from a match: step away from the gate
      if (g && Math.hypot(pos.x - g.x, pos.z - g.z) < TOWN.interactRadius + 1.5) place(TOWN.arenaAt);
    } else place(TOWN.spawn);
    selfTurn = 0;
    resetFollow(camera);
    if (!saved && !at && performance.now() - stage.left < 1000) {
      place({
        x: 4.4,
        z: 9.5,
        yaw: -Math.PI / 2 - .3
      });
      blend = handoff = null;
    }
    near = null;
    promptNow = undefined;
    ui.prompt(null);
    input.setTouchButtons({});
    // coming straight from the menu showcase: glide down into the player's eyes instead of cutting
    blend = !opts.precision && handoff && performance.now() - handoff.at < 1000 ? {
      ...handoff,
      t: 0,
      dur: 1.4
    } : null;
    handoff = null;
    warm();
    if (at === 'yard' && opts.precision) yard.startPrecision(opts.precision);
    if (offKey) offKey();
    offKey = bus.on('input:key', e => {
      if (e.down && !e.repeat && e.code === 'KeyE' && input.isActive()) interact();
    });
  }
  /** Compile every town shader once (incl. characters and the yard) so nothing stalls the first time it comes into view. */
  let warmKids = -1;

  function warm(force) {
    if ((warmed && !force) || !ctx.renderer) return;
    warmed = true;
    warmKids = scene.children.length;
    // ctx.post.compile: the variants actually drawn (into the post-processing target when that pass is on)
    try {
      if (ctx.post) ctx.post.compile(scene, camera);
      else ctx.renderer.compile(scene, camera);
    } catch (e) {
      /* compile is an optimisation only */ }
  }
  /* ---------- Menu showcase: a slow camera drift over the live plaza behind the menu screens ----------
     No player, no town room, no prompt, no HUD: only the walkers, the fountain and the labels run. The camera swings on
     the south arc of the plaza at roof height, facing north (fountain in front, the Arena Gate behind it).
     showcaseEnter({actors}) (actors: false while the character models still load), updateShowcase(dt, {sx, sy}),
     showcaseExit(). opts.sx / opts.sy slide the picture right / up so the subject clears a menu panel (left / bottom).
     The next enter() within a second of showcaseExit() eases the camera from the showcase pose down to the eye. */
  const show = {
    on: false,
    t: 0,
    sx: 0,
    sy: 0,
    fov: 55
  };
  let handoff = null,
    blend = null;
  const shPos = new THREE.Vector3(),
    shTgt = new THREE.Vector3(),
    tmpQ = new THREE.Quaternion(),
    camXZ = {
      x: 0,
      z: 0
    };

  function showcasePose(s) {
    const a = 0.62 * Math.sin(s * 0.045); // radians off due south
    const r = 10 + 1.4 * Math.sin(s * 0.031 + 1);
    const h = 3 + 2.6 * (0.5 + 0.5 * Math.sin(s * 0.052 + 2)); // human height .. roof height
    shPos.set(Math.sin(a) * r, h, Math.cos(a) * r + 0.6);
    const k = 0.5 + 0.5 * Math.sin(s * 0.037 + 0.6); // look from the fountain toward the gate and back
    shTgt.set(Math.sin(a) * -1.5, 1.8 + k * 3.6, -1 - k * 13);
  }

  function showcaseEnter(opts = {}) {
    if (opts.actors !== false && !actors) {
      actors = createActors(scene, ctx);
      world.shops.stock(ctx);
    }
    if (!show.on) {
      show.on = true;
      show.t = show.t || 40 * Math.random();
    }
    handoff = null;
    blend = null;
    ui.prompt(null);
    camera.fov = show.fov;
    camera.updateProjectionMatrix();
    if (opts.actors !== false) warm();
  }

  function updateShowcase(dt, opts = {}) {
    t += dt;
    show.t += dt;
    world.animate(t);
    if (warmed && scene.children.length !== warmKids) warm(true);
    showcasePose(show.t);
    camera.position.copy(shPos);
    camera.lookAt(shTgt);
    camera.updateMatrixWorld();
    // composition: ease the subject clear of the menu panel (sx: share of the width to slide right, sy: of the height up)
    const w = ctx.view.w,
      h = ctx.view.h,
      k = Math.min(1, dt * 3),
      wx = opts.sx || 0,
      wy = opts.sy || 0;
    show.sx += (wx - show.sx) * k;
    show.sy += (wy - show.sy) * k;
    if (Math.abs(show.sx - wx) < 1e-3) show.sx = wx;
    if (Math.abs(show.sy - wy) < 1e-3) show.sy = wy;
    if (show.sx || show.sy) camera.setViewOffset(w, h, -w * show.sx, h * show.sy, w, h);
    else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    // portrait screens see less of the plaza across: widen the lens
    const fov = w < h ? 68 : show.fov;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (actors) {
      camXZ.x = shPos.x;
      camXZ.z = shPos.z;
      actors.update(dt, camXZ, camera);
    }
    updateLabels();
  }

  function updateLabels(player) {
    for (const {
        sprite,
        baseY
      }
      of world.labels) {
      // At the counter the interaction prompt takes over. Fade the large
      // wayfinding sign before it fills the top of a portrait screen.
      const d = player ? Math.hypot(sprite.position.x - player.x, sprite.position.z - player.z) : Infinity;
      const alpha = THREE.MathUtils.smoothstep(d, TOWN.interactRadius, TOWN.interactRadius + 1.35);
      sprite.visible = alpha > 0;
      sprite.material.opacity = alpha;
      sprite.position.y = baseY + Math.sin(t * 1.6 + baseY) * .06;
    }
  }

  function showcaseExit() {
    if (!show.on) return;
    show.on = false;
    handoff = {
      sx: show.sx,
      sy: show.sy,
      pos: camera.position.clone(),
      q: camera.quaternion.clone(),
      fov: camera.fov,
      at: performance.now()
    };
    show.sx = show.sy = 0;
    camera.clearViewOffset();
    camera.fov = 70;
    camera.updateProjectionMatrix();
  }
  const stage = createSanctum(ctx);
  const easeInOut = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  function exit() {
    if (blend && camera.view && camera.view.enabled) camera.clearViewOffset();
    blend = null;
    if (self) self.root.visible = false;
    world.shops.player.root = null;
    net.leave();
    if (remotes) remotes.clear();
    saved = {
      yaw: look.yaw,
      pitch: look.pitch
    };
    ui.prompt(null);
    near = null;
    promptNow = undefined;
    yard.leave();
    yard.clearObservers();
    camera.fov = 70;
    camera.updateProjectionMatrix();
    if (offKey) offKey();
    offKey = null;
    const g = ctx.hud && ctx.hud.g;
    if (g) g.clearRect(0, 0, ctx.view.w, ctx.view.h);
  }

  function collide(nx, nz) {
    const R = TOWN.playerR;
    const dyn = actors ? actors.colliders() : null;
    for (let k = 0; k < 2; k++)
      for (let q = 0; q < 2; q++)
        for (const o of (q ? dyn || [] : colliders)) {
          const dx = nx - o.x,
            dz = nz - o.z,
            d = Math.hypot(dx, dz),
            m = o.r + R;
          if (d < m) {
            if (d < 1e-4) {
              nx += m;
              continue;
            }
            nx = o.x + dx / d * m;
            nz = o.z + dz / d * m;
          }
        }
    return [nx, nz];
  }

  function move(dt) {
    const {
      f,
      r
    } = input.readMoveAxes();
    let mx = f,
      mr = r;
    const l = Math.hypot(mx, mr);
    if (l > 1) {
      mx /= l;
      mr /= l;
    }
    if (!l) return 0;
    const c = Math.cos(look.yaw),
      s = Math.sin(look.yaw),
      sp = (ys && ys.speed != null ? ys.speed : TOWN.speed) * dt;
    // same convention as war: yaw 0 looks along +x; sim y == three z
    const dx = (c * mx - s * mr) * sp,
      dz = (s * mx + c * mr) * sp;
    let [nx, nz] = collide(pos.x + dx, pos.z + dz);
    const R = TOWN.playerR;
    if (!walkable(nx, nz, R)) { // slide along the edge: try the move turned by up to ~80 degrees
      let ok = false;
      for (const a of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
        const k = Math.cos(a),
          ca = Math.cos(a),
          sa = Math.sin(a);
        const c2 = collide(pos.x + (dx * ca - dz * sa) * k, pos.z + (dx * sa + dz * ca) * k);
        if (walkable(c2[0], c2[1], R)) {
          [nx, nz] = c2;
          ok = true;
          break;
        }
      }
      if (!ok) return 0;
    }
    const moved = Math.hypot(nx - pos.x, nz - pos.z);
    if (moved > 1e-4) {
      goX = nx - pos.x;
      goZ = nz - pos.z;
    }
    pos.x = nx;
    pos.z = nz;
    return moved / Math.max(dt, 1e-4);
  }

  function update(dt) {
    t += dt;
    world.animate(t, pos);
    if (warmed && scene.children.length !== warmKids) warm(true); // tree models / actors arrived later: compile them too
    const live = input.isActive();
    const speed = live ? move(dt) : 0;
    ctx.audio.walk(speed, dt, pos.z < 22);
    speedNow += (speed - speedNow) * Math.min(1, dt * 10);
    if (actors) actors.update(dt, pos, camera);
    if (remotes) {
      remotes.sync(net.players());
      remotes.update(dt, pos, camera);
    }
    bob += speed * dt * 1.9;
    camera.position.set(pos.x, 1.6 + Math.sin(bob * 2) * (viewMode.third && !yard.inZone() ? 0 : 0.03) * // no head bob in third person: it shakes your archer on screen
      Math.min(1, speed / 3), pos.z);
    camera.rotation.set(look.pitch, -look.yaw - Math.PI / 2, 0);
    camera.updateMatrixWorld();
    ys = yard.update(dt, pos, live, remotes);
    net.update({
      x: pos.x,
      z: pos.z,
      yaw: look.yaw,
      speed: speedNow < 0.05 ? 0 : speedNow,
      yard: ys.yard
    });
    showPlayer(dt);
    // A wider view only on the Tailor's threshold keeps both rows in frame.
    const doorway = Math.max(0, 1 - Math.abs(pos.x - 18.42) / 2.5) * Math.max(0, Math.cos(look.yaw));
    const fov = ys.inZone ? ys.fov : 70 + 10 * doorway;
    if (Math.abs(fov - fovNow) > 0.01) {
      fovNow += (fov - fovNow) * Math.min(1, dt * 12);
      camera.fov = fovNow;
      camera.updateProjectionMatrix();
    }
    if (blend) {
      blend.t += dt;
      const k = easeInOut(Math.min(1, blend.t / blend.dur));
      camera.position.lerpVectors(blend.pos, camera.position, k);
      tmpQ.copy(camera.quaternion);
      camera.quaternion.copy(blend.q).slerp(tmpQ, k);
      camera.fov = blend.fov + (fovNow - blend.fov) * k;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const w = ctx.view.w,
        h = ctx.view.h,
        u = 1 - k; // the picture slides back to the middle with the glide
      if ((blend.sx || blend.sy) && u > 0) camera.setViewOffset(w, h, -w * blend.sx * u, h * blend.sy * u, w, h);
      else if (camera.view && camera.view.enabled) camera.clearViewOffset();
      if (k >= 1) blend = null;
    }
    updateLabels(pos);
    let best = null,
      bd = Infinity;
    for (const s of spots) {
      const d = Math.hypot(s.x - pos.x, s.z - pos.z),
        r = s.r || TOWN.interactRadius;
      if (d >= r) continue;
      let score = d;
      if (s.kind === 'npc' && !s.gate) {
        // When the player turns from a counter toward its adjacent display,
        // favour what is in front of them even at the edge of the aisle.
        const ahead = Math.cos(look.yaw) * (s.x - pos.x) + Math.sin(look.yaw) * (s.z - pos.z);
        score += Math.max(0, d * .65 - ahead);
      }
      if (s.kind === 'display' || s.kind === 'mirror') {
        const along = Math.cos(look.yaw) * (s.x - pos.x) + Math.sin(look.yaw) * (s.z - pos.z);
        if (along < d * .54) continue;
        score += 5 * (d - along);
        if (s.kind === 'display') score -= .38;
      }
      if (score < bd) {
        bd = score;
        best = s;
      }
    }
    near = best;
    const text = near ? promptText(near) : yard.hint();
    if (text !== promptNow) {
      promptNow = text;
      ui.prompt(text, near && near.kind !== 'sight' ? interact : null);
    }
  }

  function afterRender() {
    const g = ctx.hud && ctx.hud.g;
    if (!g) return;
    g.clearRect(0, 0, ctx.view.w, ctx.view.h);
    yard.drawHud(g, ctx.view.w, ctx.view.h);
    if (isTouch && input.isActive()) {
      const m = input.touch.move;
      g.lineWidth = 2;
      g.strokeStyle = 'rgba(255,255,255,.35)';
      if (m) {
        g.beginPath();
        g.arc(m.sx, m.sy, 55, 0, 7);
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.3)';
        g.beginPath();
        g.arc(m.sx + Math.max(-55, Math.min(55, m.x - m.sx)), m.sy + Math.max(-55, Math.min(55, m.y - m.sy)), 24, 0, 7);
        g.fill();
      } else {
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.font = '600 14px system-ui, sans-serif';
        g.textAlign = 'left';
        g.fillText('Drag left side to walk · right side to look', 16, ctx.view.h - 20);
      }
    }
  }

  function resize(w, h) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function dispose() {
    exit();
    yard.dispose();
    scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material)[].concat(o.material).forEach(m => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    });
  }
  return {
    scene,
    camera,
    enter,
    exit,
    update,
    afterRender,
    resize,
    dispose,
    showcaseEnter,
    updateShowcase,
    showcaseExit,
    stage,
    getPlayer: () => ({
      x: pos.x,
      z: pos.z
    }),
    teleport(x, z, yaw) {
      pos.x = x;
      pos.z = z;
      if (yaw != null) look.yaw = yaw;
    },
    remotes: () => remotes, // debug/test handle: other players' avatars
    yard, // debug/test handle (yard.debug: arrows, wind, mover, score, setWind, fire)
  };
}
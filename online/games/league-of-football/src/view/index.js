// The 3D side: renderer, loading, and the three parts arena, heroes, fx. Reads ViewFrames, knows nothing about the network. Owner: arena.
import * as THREE from 'three';
import { createWorld } from '../../../../shared/gfx.js';
import { createAssets } from '../../../../shared/assets.js';
import { createArena } from './arena/index.js';
import { createCamera } from './camera.js';
import { createFx } from './fx/index.js';
import { createHeroes } from './heroes/index.js';
import { LOOK } from './look.js';
import { FLOW } from '../data/tuning.js';

/**
 * What every part gets. `anchor` is filled by heroes, `shake` and friends are world.fx.
 * @typedef {{ THREE:typeof THREE, world:ReturnType<typeof createWorld>, scene:THREE.Scene, assets:ReturnType<typeof createAssets>, phone:boolean, reduce:boolean,
 *   camera:ReturnType<typeof createCamera>, heroes:ReturnType<typeof createHeroes>, fx:ReturnType<typeof createFx>, arena:ReturnType<typeof createArena> }} Ctx
 * Every part: { load(progress?):Promise, update(dt, frame, time), event(name, data, info), quality?(settings), dispose() }
 */
export function createView(root) {
  const world = createWorld(root, { look: LOOK, fov: 48, near: 0.3, far: 420, shadowArea: 32, particles: { max: 1200 }, minWidth: 46, post: { bloom: 0.45, bloomThreshold: 1.05, ssao: 0, vignette: 0.22, saturation: 1.08 } });
  let heard = () => {}, loaded = false, ready = false;
  const assets = createAssets({ base: './assets/', onProgress: (p) => heard(p.ratio * 0.9) });
  /** @type {Ctx} */
  const ctx = { THREE, world, scene: world.scene, assets, phone: world.gfx.phone, reduce: false };
  ctx.camera = createCamera(ctx);
  ctx.arena = createArena(ctx);
  ctx.heroes = createHeroes(ctx);
  ctx.fx = createFx(ctx);
  const parts = [ctx.arena, ctx.heroes, ctx.fx, ctx.camera], point = new THREE.Vector3();
  for (const p of parts) if (p.quality) world.quality.use(p);

  return {
    ctx, world, camera: ctx.camera,
    /** Everything a match needs. Resolves when the first picture is ready. @param {(ratio:number)=>void} progress */
    async load(progress = () => {}) {
      heard = progress;
      await Promise.all(parts.map((p) => p.load?.()));
      loaded = true; // from here on every part may use assets.get(), before that nothing is drawn
      await world.gfx.warmup(world.scene, world.camera);
      progress(1);
      ready = true;
    },
    /** Everything loaded and compiled */
    get ready() { return ready; },
    /** fn(dt, raw): dt follows slow motion and hit-stop, raw is real time in seconds */
    loop: (fn) => world.frame((dt, time, raw) => fn(dt, raw, time)),
    draw(dt, frame, time) {
      if (!loaded) return;
      // Slow motion is a drawing effect of each client: right after a goal, and in replays.
      world.gfx.timeScale = frame.replay ? frame.slow ?? 1 : frame.phase === 'goal' && frame.phaseTime < FLOW.goalSlow ? 0.35 : 1;
      for (const p of [ctx.arena, ctx.heroes, ctx.fx, ctx.camera]) p.update(dt, frame, time);
      world.follow(ctx.camera.focus);
    },
    event(name, data, info) { for (const p of parts) p.event?.(name, data, info); },
    /** Stick (+y down) to world direction, attack is always up. */
    toWorld: (x, y) => ctx.camera.toWorld(x, y),
    /** Where the mouse points: { yaw, h } seen from `from`. h = height at the goal 0..1 or null. nx, ny in -1..1, ny up */
    aim: (nx, ny, from, frame) => ctx.camera.aim(nx, ny, from, frame),
    /** World position to CSS pixels. @returns {{x:number,y:number,behind:boolean}} reused */
    project(x, y, z, out = {}) {
      point.set(x, y, z).project(world.camera);
      out.behind = point.z > 1; out.x = (point.x * 0.5 + 0.5) * world.gfx.width; out.y = (-point.y * 0.5 + 0.5) * world.gfx.height;
      return out;
    },
    /** The same for a part of a body, for bubbles and tags. null when the slot is empty. */
    screenOf(slot, part = 'head', out) { const p = ctx.heroes.anchor(slot, part); return p ? this.project(p.x, p.y + (part === 'head' ? 0.35 : 0), p.z, out) : null; },
    /** Settings of the player: { tactic: high camera, reduce: no shake, no flashes } */
    options({ tactic, reduce } = {}) { if (tactic !== undefined) ctx.camera.tactic = tactic; if (reduce !== undefined) { ctx.reduce = reduce; world.fx.strength = reduce ? 0 : 1; } },
    /** 'match' normal play, 'menu' slow orbit behind menus, 'line' walk-in, 'podium' results with { mvp, rows, awards } */
    show(kind, data) { ctx.camera.show(kind, data); ctx.heroes.show(kind, data); },
    viewport(view) { ctx.camera.viewport?.(view); },
    handlers: world.quality.handlers,
    dispose() { for (const p of parts) p.dispose?.(); assets.dispose(); world.dispose(); },
  };
}

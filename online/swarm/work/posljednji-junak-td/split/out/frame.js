// Original frame order and camera.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { foeSize } from './actors/fighter.js';
import { drawFoe } from './actors/foe.js';
import { SmoothBodies } from './actors/gait.js';
import { drawHero } from './actors/hero.js';
import { theStage } from './engine/stage.js';
import { drawDangers } from './fx/dangers.js';
import { drawEffects } from './fx/effects.js';
import { Overlay } from './fx/overlay.js';
import { STEP, aboutToHit, clamp, deflectedAt, distance2, isGuarded } from './kit/original.js';
import { isBridgeMap } from './world/bridge.js';
import { buildMap, heightOf, lightOf, rivers } from './world/map.js';
import { drawDrops, drawObjectives } from './world/objectives.js';

export function drawFrame(t, e, n, i, r) {
  let { b: a, v: s } = t;
  (t.begin(e, n, i), drawDrops(a, e, i), drawObjectives(a, e, i), drawDangers(a, e));
  for (let o of e.enemies) o.hp > 0 && drawFoe(t, e, o, i);
  if ((drawHero(t, e, i, r[0]), e.ally)) {
    let o = e.ally;
    (distance2(e.hero, o.hero) > 422 ** 2 &&
      (a.c.setLineDash([5, 6]),
      a.line(a.at(e.hero), a.at(o.hero), '#ffdd9761', 1.64),
      a.c.setLineDash([])),
      drawHero(t, o, i, r[1]),
      drawEffects(a, o, i));
  }
  (drawEffects(a, e, i), a.weather(e.climate, e.now, i), s.end(n));
}

export const mapFires = new WeakMap();
export class GameView {
  zoom = 1;
  v = theStage();
  b;
  x = 0;
  z = 0;
  scale = 0;
  offsetY = 0;
  samples = new SmoothBodies();
  windup = new WeakMap();
  guards = new Map();
  fraction = 1;
  reach(e, n) {
    let i = Math.cos(n),
      r = Math.sin(n),
      a = 46;
    for (let s of this.game.enemies) {
      if (s.hp <= 0 || distance2(s, e) >= a * a) continue;
      let o = this.at(s),
        l = Math.sqrt(distance2(o, e));
      (o.x - e.x) * i + (o.y - e.y) * r > l * 0.7 && (a = Math.min(a, l));
    }
    return a;
  }
  guard(e) {
    return this.guards.get(e);
  }
  melee(e, n) {
    let i = this.game,
      r = this.windup.get(e),
      a,
      s = n;
    if (e.wind > 0 || n) {
      let d = i.ally?.hp && (!i.hp || distance2(e, i.ally.hero) < distance2(e, i.hero)) ? i.ally : i,
        c = i.now + e.wind;
      if (
        ((!r || (!n && Math.abs(r.contact - c) > STEP)) &&
          ((r = { contact: c, angle: e.angle }), this.windup.set(e, r)),
        d.hp && distance2(e, d.hero) < 74 ** 2)
      ) {
        let h = this.at(d.hero),
          u = this.at(e);
        n || (r.angle = Math.atan2(h.y - u.y, h.x - u.x));
        let f = r.angle + Math.PI,
          g = Math.sqrt(distance2(u, h));
        if (((a = g / foeSize(e)), n || (aboutToHit(e, d) && isGuarded(d, f) && (d.duel?.guard ?? 0) > e.wind))) {
          s = !0;
          let b = this.guards.get(d);
          (!n || i.now - deflectedAt(e) < 0.044) &&
            (!b || b.time > r.contact) &&
            this.guards.set(d, { angle: f, range: g, time: r.contact });
        }
      }
    }
    let o = this.clock - (r?.contact ?? -1 / 0);
    return {
      follow:
        e.wind <= 0 && e.charge <= 0 && e.cooldown >= 0.74 && o >= -STEP && o < 0.25
          ? clamp(1 - o / 0.25)
          : 0,
      checked: s,
      range: a,
      angle: r?.angle ?? e.angle,
    };
  }
  clock = 0;
  beforeStep(e) {
    (this.samples.capture(e.hero), e.ally && this.samples.capture(e.ally.hero));
    for (let n of e.enemies) this.samples.capture(n);
  }
  at(e) {
    return this.samples.at(e);
  }
  velocity(e) {
    return this.samples.velocity(e);
  }
  game;
  constructor(e, n, i, r) {
    ((this.game = r),
      this.v.mount(e.parentElement, n, i, r, lightOf(r), heightOf(r), (a) => mapFires.set(r, buildMap(a, r))),
      (this.b = new Overlay(e, this.v)));
  }
  pick(e, n) {
    let i = this.game,
      r = 1 / 0,
      a;
    for (let s of i.enemies) {
      if (s.hp <= 0) continue;
      let o = this.b.at(s, 36 * foeSize(s)),
        l = (e - o.x) ** 2 + (0.72 * (n - o.y)) ** 2;
      l < (s.r * 1.37 * this.scale) ** 2 && l < r && ((r = l), (a = s));
    }
    return a ? { x: a.x, y: a.y } : this.v.pick(e, n);
  }
  begin(e, n, i) {
    (this.guards.clear(),
      (this.samples.fraction = clamp(this.fraction)),
      (this.clock = Math.max(0, e.now - (1 - this.samples.fraction) * STEP)));
    let r = this.v,
      { w: a, h: s } = r,
      o = this.at(e.hero),
      l = e.ally && this.at(e.ally.hero),
      d = this.velocity(e.hero),
      c = e.ally && this.velocity(e.ally.hero),
      h = 0.616,
      u = n > 0 && !i ? 1 - Math.exp(-n * 9.1) : 1,
      f =
        (a < s ? Math.max(Math.min(a / 438, s / 631), s / 1180) : Math.min(a / 740, s / 449)) *
        this.zoom,
      g = l
        ? Math.min(f, a / (Math.abs(o.x - l.x) + 386), s / (Math.abs(o.y - l.y) * 0.736 + 375))
        : f;
    this.scale += (g - this.scale) * u;
    let b = a / this.scale,
      p = s / this.scale,
      m = c ? (d.vx + c.vx) / 2 : d.vx,
      M = c ? (d.vy + c.vy) / 2 : d.vy,
      x = i ? 0 : 0.102 * Math.min(1, 204 / (Math.hypot(m, M) || 1)),
      v = (l ? (o.x + l.x) * 0.5 : o.x) + m * x,
      T = (l ? (o.y + l.y) * 0.5 : o.y) + M * x,
      A = Math.min(921, Math.max(0, 1542 - b * 0.5)),
      _ = Math.min(605, Math.max(0, 1080 - p * 0.68));
    ((this.x += (clamp(v, -A, A) - this.x) * u),
      (this.z += (clamp(T, -_, _) - this.z) * u),
      (this.offsetY += (r.groundY(this.x, this.z) + 30 - this.offsetY) * u));
    let E = i ? 0 : Math.max(0, e.hit - 0.17, (e.ally?.hit ?? 0) - 0.17) * 10.2;
    if (
      (r.start(
        i ? 0 : this.clock,
        this.x + E * Math.cos(42 * this.clock),
        this.offsetY,
        this.z + E * Math.sin(56 * this.clock),
        this.scale,
        h,
        i,
      ),
      this.b.reset(),
      mapFires.get(e)?.light(r),
      rivers.get(e)?.animate(r),
      isBridgeMap(e.quest?.id))
    ) {
      r.lamp(-150, 59, 242, 189, !1, 1.89);
      for (let L = 0; L < 89; L++) {
        let y = (r.time * (0.041 + 0.023 * (L % 5)) + L * 0.329) % 1,
          R = 126 + ((L * 347) % 391),
          C = ((L * 94.31) % 731) - 328 + 41 * Math.sin(y * 3.92 + L);
        r.sparks.add(
          C,
          4 + y * 269,
          R,
          0.42 + (L % 2) * 0.29,
          1.17,
          L % 4 ? 15716518 : 16747313,
          0.62 * Math.sin(y * Math.PI),
          -0.89,
          0.33,
        );
      }
    }
  }
}

// Builds the whole scene, dust at the foot of the storm.
// Original picture code. The number above each piece is its line in the captured game.js.
import { capFrames, debug, view } from '../model.js';
import { STORM_DUST_RATE, createStormSky, set_stormDustDue, stormDustDue } from './sky.js';
import { heightAt } from '../../sim/fields.js';
import { createLightSet, dirtSpray, dustCloud, fineShadow, flashes, puff, skidMarks, softShadow, sparkGroup, streaks } from './cars.js';
import { DirectionalLight, Group, HemisphereLight, Object3D } from 'three/webgpu';
import { createLand } from './land.js';
import { createFleet, fleetReady } from './fleet.js';
import { createGrass } from './grass.js';
import { createClods } from './clods.js';
import { createDebris } from './debris.js';
import { createProps } from './props.js';
import { byQuality, isFilm } from './ring.js';
import { electricLight } from './prop-parts.js';

// 17128
function stepStormDust(e) {
  let { storm: t, mine: n } = view;
  if (!(view.stormClock <= 0 || !n || n.distance > 170)) {
    for (set_stormDustDue(Math.min(6, stormDustDue + view.delta * STORM_DUST_RATE)); stormDustDue >= 1; set_stormDustDue(stormDustDue - 1)) {
      let n = Math.random() * Math.PI * 2,
        r = Math.cos(n),
        i = Math.sin(n),
        a = 15 + Math.random() * 4.5,
        o = t.x + r * a,
        s = t.z + i * a,
        c = heightAt(o, s) + 0.2,
        l = Math.random() < 0.45,
        u = 9 + Math.random() * 9,
        d = l ? 3 : 4 + Math.random() * 6,
        f = t.vx * 0.6 - i * u + r * d,
        p = t.vz * 0.6 + r * u + i * d,
        m = 0.22 + Math.random() ** 2 * 0.75,
        h = 0.6 + Math.random() * 0.8,
        g = Math.random() < 0.4;
      (e.tear(
        o,
        c,
        s,
        f,
        7 + Math.random() * 8,
        p,
        m,
        m * (0.45 + Math.random() * 0.4),
        m * (0.8 + Math.random() * 0.7),
        (g ? 0.06 : 0.085) * h,
        (g ? 0.065 : 0.056) * h,
        (g ? 0.022 : 0.034) * h,
        l,
      ),
        Math.random() < 0.55 &&
          puff(
            o + r * 3,
            c + 0.3,
            s + i * 3,
            f * 0.6 + r * 3,
            1 + Math.random() * 2.5,
            p * 0.6 + i * 3,
            1.1,
            1.9,
            0.42,
            0,
            0.42,
          ));
    }
    e.flush();
  }
}
// 17180
function createScene(e) {
  let t = new Group(),
    n = createLand(e),
    r = createFleet(e),
    i = createGrass(e),
    a = e ? void 0 : createClods(),
    o = createDebris(e),
    s = createProps(o, e),
    c = createStormSky(e),
    l = new DirectionalLight(`#ffcb90`, 4.6);
  ((l.castShadow = !e), l.shadow.mapSize.set(2048, 2048));
  let { camera: u } = l.shadow,
    d = byQuality(140, 62);
  ((u.left = u.bottom = -d),
    (u.right = u.top = d),
    (u.near = 1),
    (u.far = 420),
    (l.shadow.bias = -6e-4),
    (l.shadow.normalBias = 0.05),
    (l.shadow.radius = 4),
    (l.shadow.filterNode = byQuality(fineShadow, softShadow)),
    (l.target = new Object3D()));
  let f = new HemisphereLight(`#8a9ed0`, `#3b3836`, 2.9);
  (t.add(s.object, ...o.objects, dustCloud.mesh, dirtSpray.mesh),
    (debug.parts = {
      storm: [c.object],
      land: [n.object],
      grass: i.objects,
      props: [s.object],
      cars: [r.object],
      bits: [...o.objects, dustCloud.mesh, dirtSpray.mesh, ...(a ? [a.object] : [])],
    }),
    t.add(n.object, ...i.objects, ...(a ? [a.object] : []), r.object, c.object, l, l.target, f, electricLight));
  let p = [dustCloud.mesh, dirtSpray.mesh, electricLight, skidMarks, sparkGroup, streaks, flashes.mesh].map((e) => [e, e.parent]),
    m = createLightSet([l, f, electricLight]);
  return (
    fleetReady.then(() => m(r.object, e)),
    {
      enter: () => {
        for (let [e, t] of p) t?.add(e);
        m(t, e);
      },
      debris: o,
      sky: f,
      root: t,
      land: n,
      grass: i,
      clods: a,
      props: s,
      cars: r,
      storm: c,
      sun: l,
    }
  );
}
// 17340
var CV = window.matchMedia?.(`(pointer: coarse)`).matches ?? !1;
// 17343
CV && !isFilm && capFrames();

export { createScene, stepStormDust };

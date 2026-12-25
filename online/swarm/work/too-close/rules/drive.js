// drive step and late places
// Original code. The number above each piece is its line in the captured simulation.js.
import { Phase, PlayerTrait, Reach, Role, Simulation, addTrait, control, core, createQuery, defineCommand, definePlugin, defineSystem, defineTrait, destroy, isPageLoaded, isRoomKind, readCommands, readControlled, readEach, readGameSeconds, readInput, readPlayerName, readPlayers, readTrait, removeTrait, setTrait, spawn } from './engine.js';
import { B, BODIES, V, el, lc, nc, oc, rc, sc, tc } from './skip.js';
import { D, O, PHASE, cr, ir } from './score.js';
import { MODE, createCar, createStormSample, stepCar } from './car.js';
import { bumpAll, createBox } from './bump.js';
import { heightAt, startPlace } from './fields.js';
import { stormAt } from './path.js';
import { PROPS, propsNear } from './props.js';
import { PAINTS } from './looks.js';
import { Quaternion } from 'three/webgpu';

// 1291
var U = { throttle: 0, steer: 0, drift: !1, boost: !1, slamLeft: !1, slamRight: !1 };
// 1292
function nf(e) {
  ((U.throttle = readInput(e, B.inputs.throttle)),
    (U.steer = readInput(e, B.inputs.steer)),
    (U.drift = readInput(e, B.inputs.drift)),
    (U.boost = readInput(e, B.inputs.boost)),
    (U.slamLeft = readInput(e, B.inputs.slamLeft)),
    (U.slamRight = readInput(e, B.inputs.slamRight)));
}
// 1300
var rf = [];
// 1301
var af = [];
// 1302
function of(e, t) {
  return !e || e.phase === PHASE.Ready ? -1 : Math.max(0, t - e.startedAt);
}
// 1305
function sf(e) {
  let t = readGameSeconds(e),
    n = ir(e.world)?.get(D),
    r = { now: t, seed: n?.seed ?? 1, stormSeconds: of(n, t), isHeld: n?.phase !== PHASE.Storm };
  e.updateEachPredicted(nc, ([t], n) => {
    (nf(n), stepCar(t, U, r, e.deltaSeconds));
  });
  let i = 0;
  (readEach(e.world, rc, ([e], n) => {
    let r = Math.min(0.5, Math.max(0, t - e.at)),
      { position: a, velocity: o } = e,
      s = (rf[i] ??= createBox());
    ((af[i++] = n),
      (s.vx = o.x),
      (s.vy = o.y),
      (s.vz = o.z),
      (s.x = a.x + s.vx * r),
      (s.y = a.y + (e.mode === MODE.Air ? s.vy * r : 0)),
      (s.z = a.z + s.vz * r),
      (s.yaw = e.yaw + e.yawRate * r),
      (s.yawRate = e.yawRate),
      (s.mode = e.mode),
      (s.leans = e.leans));
  }),
    bumpAll(rf, i, e.deltaSeconds),
    e.updateEachPredicted(nc, ([e, t], n) => {
      let r = rf[af.indexOf(n)];
      (r && r.leans !== e.leans && (e.leans = r.leans),
        r &&
          (r.x !== e.position.x || r.z !== e.position.z) &&
          ((e.position.x = r.x),
          (e.position.z = r.z),
          (e.velocity.x = r.vx),
          (e.velocity.z = r.vz),
          (e.yawRate = r.yawRate),
          e.mode === MODE.Ground && (e.position.y = heightAt(r.x, r.z))),
        t.position.copy(e.position),
        oc(e.yaw, t.rotation));
    }));
}
// 1345
var cf = 82;
// 1346
var lf = 126;
// 1347
var uf = 9;
// 1348
var df = 0.5;
// 1349
var ep = 3;
// 1350
var W = createStormSample();
// 1351
function roomAhead(e, t, n, r) {
  for (let i = 0; i <= uf; i += df) {
    stormAt(e, t + i, W);
    let a = Math.hypot(W.x - n, W.z - r);
    if (a < cf || a > lf) return i;
  }
  return uf;
}
// 1359
function np(e, t, n, r) {
  return (stormAt(e, t, W), Math.atan2(n - W.x, r - W.z));
}
// 1362
function latePlace(e, t, n) {
  let r = ir(e)?.get(D),
    i = of(r, n);
  if (!r || i < 3) return startPlace(t);
  stormAt(r.seed, i, W);
  let { x: a, z: o } = W,
    s = startPlace(t),
    c = -1 / 0;
  for (let n of [96, 108, 120])
    for (let l = 0; l < 24; l++) {
      let u = t * 0.8 + (l * Math.PI) / 12,
        d = a + Math.cos(u) * n,
        f = o + Math.sin(u) * n,
        p = Math.atan2(d - a, f - o),
        m = (isFree(e, t, d, f) ? 100 : 0) + roomAhead(r.seed, i, d, f) + (isClearRoad(d, f, p) ? 4 : 0);
      m <= c || ((c = m), (s = { x: d, z: f, yaw: p }));
    }
  return s;
}
// 1381
function isClearRoad(e, t, n) {
  let r = !0;
  for (let i = -8; i <= 40; i += 6) {
    let a = e - Math.sin(n) * i,
      o = t - Math.cos(n) * i;
    propsNear(a, o, (e) => {
      let t = PROPS[e];
      t && Math.hypot(t.x - a, t.z - o) < t.reach + 3 && (r = !1);
    });
  }
  return r;
}
// 1393
function isFree(e, t, n, r) {
  let i = !0;
  return (
    propsNear(n, r, (e) => {
      let t = PROPS[e];
      t && Math.hypot(t.x - n, t.z - r) < t.reach + 5 && (i = !1);
    }),
    readEach(e, rc, ([e, a]) => {
      a.seat !== t && Math.hypot(e.position.x - n, e.position.z - r) < 14 && (i = !1);
    }),
    i
  );
}
// 1406
var G = defineTrait(`lateCar`, { cameAt: 0, seenAt: 0, isShowing: !1 }, { reach: Reach.Authority });
// 1407
var op = createQuery(G, V, O);
// 1408
var sp = 90;
// 1409
var cp = (e) => {
    let { throttle: t, steer: n, boost: r, drift: i, slamLeft: a, slamRight: o } = B.inputs;
    return readInput(e, t) !== 0 || readInput(e, n) !== 0 || [r, i, a, o].some((t) => readInput(e, t));
  };
// 1413
function lp(e) {
  let t = readGameSeconds(e),
    n = ir(e.world)?.get(D),
    r = n?.phase === PHASE.Storm,
    i = n?.phase === PHASE.Ready && isRoomKind(e.world, el);
  for (let t of readCommands(e, dp.commands.pageShows)) {
    let [n] = readControlled(e.world, t.player, V);
    (n?.has(G) && setTrait(e, n, G, { isShowing: !0 }), t.accept());
  }
  let a = [];
  readEach(e.world, op, ([e, , { seat: t }], n) => {
    a.push({ entity: n, seat: t, cameAt: e.cameAt, seenAt: e.seenAt, isShowing: e.isShowing });
  });
  for (let { entity: o, seat: s, cameAt: c, seenAt: l, isShowing: u } of a) {
    let a = readPlayers(e.world).find((t) => readControlled(e.world, t, V)[0] === o),
      d = !!a && isPageLoaded(e, a);
    if ((!r && !i) || cp(o)) {
      removeTrait(e, o, G);
      continue;
    }
    if ((d && l === 0 && setTrait(e, o, G, { seenAt: t }), !r || d || u || t - c > sp)) continue;
    let f = t - n.startedAt;
    if (f <= 3) continue;
    let { position: p, yaw: m } = o.get(V);
    if (roomAhead(n.seed, f, p.x, p.z) >= Math.min(ep, 180 - f)) {
      let t = np(n.seed, f, p.x, p.z);
      Math.abs(Math.sin((t - m) / 2)) > 0.1 && sc(e, o, { yaw: t });
    } else lc(e, o, latePlace(e.world, s, t));
  }
}
// 1443
function up(e, t) {
  let n = new Set(),
    r = new Set();
  readEach(e, rc, ([, { paint: e, isPerson: t }]) => {
    (n.add(e), t && r.add(e));
  });
  for (let e of [n, r]) for (let n = t; n < PAINTS.length; n++) if (!e.has(n)) return n;
  return 0;
}
// 1452
var dp = definePlugin(() => ({
    name: `cars`,
    commands: { pageShows: defineCommand({}, { refusals: [] }) },
    onPlayerJoin: ({ step: e, player: t }) => {
      let n = cr(e.world),
        r = readTrait(t, PlayerTrait)?.role === Role.Bot,
        i = (function (e, t, n) {
          let r = createCar(t.x, t.z, t.yaw);
          return spawn(e, {
            position: r.position.clone(),
            rotation: oc(t.yaw, new Quaternion()),
            traits: [V(r), tc, O(n)],
          });
        })(e, latePlace(e.world, n, readGameSeconds(e)), {
          seat: n,
          name: readPlayerName(t),
          paint: up(e.world, r ? 2 : 0),
          body: n % BODIES.length,
          isPerson: !r,
        });
      (function (e, t, n) {
        control(e, t, n, {
          simulation: Simulation.Predicted,
          context: B.contexts.car,
          viewTarget: !0,
          poseTolerance: { position: 0.4, rotationRadians: 0.05 },
          smoothing: { snapDistance: 14 },
        });
      })(e, t, i);
      let a = ir(e.world)?.get(D)?.phase === PHASE.Storm;
      !r && (a || isRoomKind(e.world, el)) && addTrait(e, i, G, { cameAt: readGameSeconds(e) });
    },
    onPlayerLeave: ({ step: e, player: t }) => {
      for (let n of readControlled(e.world, t, V)) destroy(e, n);
    },
    systems: [
      defineSystem({ name: `placeLate`, phase: Phase.Rules, answers: [`pageShows`], run: lp }),
      defineSystem({ name: `drive`, phase: Phase.Physics, before: [core.systems.physics], predicted: !0, run: sf }),
    ],
  }));

export { G, dp, isClearRoad, isFree, latePlace, of, roomAhead };

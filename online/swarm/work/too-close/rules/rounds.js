// slams and round
// Original code. The number above each piece is its line in the captured simulation.js.
import { ConnectionState, ConnectionTrait, Phase, PlayerTrait, Role, boolean, defineCommand, definePlugin, defineSystem, isPageLoaded, isRoomKind, randomInt, readCommands, readControlled, readEach, readGameSeconds, readMatch, readPlayerId, readPlayerName, readPlayers, readPrivateRoom, readSecondsSince, readTrait, setTrait, spawn } from './engine.js';
import { D, LINE, O, PAY, PHASE, ir, ln, nr, places, rateFor } from './score.js';
import { CAR, MODE, SLAM, createStormSample } from './car.js';
import { V, el, lc, rc, sc } from './skip.js';
import { startPlace } from './fields.js';
import { stormAt } from './path.js';
import { G } from './drive.js';

// 1492
var K = {};
// 1493
var em = (e) => readTrait(e, ConnectionTrait)?.state === ConnectionState.Held;
// 1494
function tm(e, t) {
  let [n] = readControlled(e.world, t, O);
  return n?.get(O)?.seat ?? -1;
}
// 1498
function nm(e) {
  let t = readPrivateRoom(e.world)?.leaderPlayerId,
    n = K.TAKE_MAKER,
    r = readPlayers(e.world).find((e) => (t ? readPlayerId(e) === t : n && readPlayerName(e) === n));
  return !r || em(r) ? -1 : tm(e, r);
}
// 1504
function rm(e, t) {
  if (!t) return e;
  let n = new Set(
      t.flatMap(({ members: e }) => e.filter(({ isBackfill: e }) => !e).map(({ playerId: e }) => e)),
    ),
    r = e.filter((e) => n.has(e));
  return r.length > 0 ? r : e;
}
// 1512
function im({ since: e, sinceShown: t, isAssembled: n, isAllShown: r }) {
  return (n && r) || t >= 10 || e >= 25;
}
// 1515
function am(e) {
  let t = readMatch(e),
    n = readPlayers(e.world).filter((e) => readTrait(e, PlayerTrait)?.role !== Role.Bot),
    r = rm(n.map(readPlayerId), t?.groups),
    i = n.filter((e) => r.includes(readPlayerId(e))),
    a = i.filter((t) => isPageLoaded(e, t)).length;
  return { isAssembled: !t || t.assembled !== null, isShown: a > 0, isAllShown: a === i.length };
}
// 1523
var om = createStormSample();
// 1524
function sm(e) {
  let t = [];
  return (
    readEach(e.world, rc, ([e, n], r) => {
      t.push({
        entity: r,
        seat: n.seat,
        x: e.position.x,
        z: e.position.z,
        yaw: e.yaw,
        mode: e.mode,
        isFalling: e.mode === MODE.Air && e.tumbleTurns !== 0,
        slamAt: e.slamAt,
        slamSide: e.slamSide,
        slamLanded: e.slamLanded,
        shovedAt: e.shovedAt,
        vx: e.velocity.x,
        vz: e.velocity.z,
        points: n.points,
        throws: n.throws,
        distance: n.distance,
        modeAt: e.modeAt,
        isPerson: n.isPerson,
      });
    }),
    t
  );
}
// 1552
function stepSlams(e, t, n) {
  for (let r of t) {
    let i = n - r.slamAt;
    if (
      r.slamAt < 0 ||
      r.slamLanded ||
      r.mode !== MODE.Ground ||
      i < SLAM.windUp + SLAM.closing ||
      i > SLAM.windUp + SLAM.lunge
    )
      continue;
    let a = -Math.sin(r.yaw),
      o = -Math.cos(r.yaw),
      s = -o,
      c = a,
      l,
      u = SLAM.across;
    for (let e of t) {
      if (e === r || e.mode !== MODE.Ground) continue;
      let t = e.x - r.x,
        n = e.z - r.z,
        i = t * a + n * o,
        d = (t * s + n * c) * r.slamSide,
        f = (e.vx - r.vx) * a + (e.vz - r.vz) * o;
      Math.abs(f) > SLAM.pass || Math.abs(i) > SLAM.along || d < 0.2 || d > u || ((l = e), (u = d));
    }
    if (!l) continue;
    let { velocity: d } = lm(l.entity),
      f = n - l.slamAt;
    if (
      l.slamAt >= 0 &&
      !l.slamLanded &&
      f <= SLAM.windUp + SLAM.lunge &&
      ((r.x - l.x) * Math.cos(l.yaw) - (r.z - l.z) * Math.sin(l.yaw)) * l.slamSide > 0
    ) {
      let t = l.slamAt >= r.slamAt,
        i = t ? l : r,
        a = t ? r : l,
        o = SLAM.counterShove * (t ? -r.slamSide : r.slamSide);
      (sc(e, i.entity, { slamAt: -1, slamLanded: !0 }),
        sc(e, a.entity, {
          velocity: d.clone().set(a.vx + s * o, SLAM.counterHop, a.vz + c * o),
          mode: MODE.Air,
          modeAt: n,
          tumbleTurns: 0,
          rolls: -Math.sign(o),
          flightSeconds: (2 * SLAM.counterHop) / CAR.gravity,
          yawRate: 0,
          loose: SLAM.shoveLoose,
          shovedAt: n,
          shovedBy: i.seat,
          slamAt: -1,
          slamLanded: !0,
        }));
      continue;
    }
    let p = SLAM.shove * r.slamSide;
    (sc(e, l.entity, {
      velocity: d.clone().set(l.vx + s * p, SLAM.hop, l.vz + c * p),
      mode: MODE.Air,
      modeAt: n,
      tumbleTurns: 0,
      yawRate: -SLAM.spin * r.slamSide,
      loose: SLAM.shoveLoose,
      shovedAt: n,
      shovedBy: r.seat,
      slamAt: -1,
    }),
      sc(e, r.entity, {
        slamLanded: !0,
        velocity: d.clone().set(r.vx - s * p * 0.35, 0, r.vz - c * p * 0.35),
      }));
  }
}
// 1626
function lm(e) {
  let t = e.get(V);
  if (!t) throw Error(`A car in the round has no state.`);
  return t;
}
// 1631
var um = (e) => Number(K.TAKE_SEED ?? randomInt(e, 0, 9972));
// 1632
function dm(e, t, n, r) {
  setTrait(e, t, D, {
    seed: um(e),
    phase: PHASE.Ready,
    phaseAt: n,
    line: r,
    startedAt: n + (r === LINE.Off ? 5 : 10),
    leader: -1,
    second: -1,
    third: -1,
    leaderDistance: 0,
    winner: -1,
  });
  let i = sm(e).sort((e, t) => Number(t.isPerson) - Number(e.isPerson) || e.seat - t.seat);
  for (let [t, n] of i.entries())
    (lc(e, n.entity, startPlace(t)), setTrait(e, n.entity, O, { seat: t, points: 0, throws: 0, distance: 999 }));
}
// 1649
function eh(e, t, n) {
  let r = nm(e);
  setTrait(e, t, D, { starter: r });
  for (let i of readCommands(e, rh.commands.start)) {
    let { line: a, quick: o, phase: s, isQuick: c } = t.get(D),
      l = s === PHASE.Over && !c;
    a !== LINE.Waiting && !l
      ? i.refuse(`already-started`)
      : ln(o)
        ? i.refuse(`searching`)
        : r >= 0 && tm(e, i.player) !== r
          ? i.refuse(`not-the-maker`)
          : (l ? dm(e, t, n, LINE.Off) : setTrait(e, t, D, { line: LINE.Off, phaseAt: n, startedAt: n + 5 }),
            i.accept());
  }
}
// 1665
function th(e, t) {
  for (let n of readCommands(e, rh.commands.drivers)) {
    let { line: r, starter: i } = t.get(D);
    r !== LINE.Waiting || isRoomKind(e.world, el)
      ? n.refuse(`already-started`)
      : i >= 0 && tm(e, n.player) !== i
        ? n.refuse(`not-the-maker`)
        : (setTrait(e, t, D, { hasDrivers: n.payload.isOn }), n.accept());
  }
}
// 1675
function nh(e) {
  let t = readGameSeconds(e),
    n = ir(e.world);
  if (!n) {
    spawn(e, {
      traits: [
        D({
          seed: um(e),
          phaseAt: t,
          line: K.TAKE_WAIT ? LINE.Off : LINE.Waiting,
          startedAt: t + Number(K.TAKE_WAIT ?? 0),
        }),
      ],
    });
    return;
  }
  (eh(e, n, t), th(e, n));
  let r = n.get(D);
  if (!r) return;
  let i = sm(e).some((e) => e.isPerson);
  if (r.line === LINE.Waiting) {
    if (!isRoomKind(e.world, el)) return;
    let { isAssembled: a, isShown: o, isAllShown: s } = am(e),
      c = i ? r.searchedAt || t : 0,
      l = i ? r.shownAt || (o ? t : 0) : 0;
    i && im({ since: readSecondsSince(e, c), sinceShown: l > 0 ? readSecondsSince(e, l) : 0, isAssembled: a, isAllShown: s })
      ? setTrait(e, n, D, { line: LINE.Off, phaseAt: t, startedAt: t + 5 })
      : (c !== r.searchedAt || l !== r.shownAt) && setTrait(e, n, D, { searchedAt: c, shownAt: l });
    return;
  }
  if (!i && !K.TAKE_WAIT) {
    (dm(e, n, t, LINE.Waiting), setTrait(e, n, D, { searchedAt: 0, shownAt: 0 }));
    return;
  }
  if (r.phase === PHASE.Ready) {
    (r.line === LINE.Next && t >= r.startedAt - 5 && setTrait(e, n, D, { line: LINE.Off }),
      t >= r.startedAt && setTrait(e, n, D, { phase: PHASE.Storm, phaseAt: t }));
    return;
  }
  if (r.phase === PHASE.Over) {
    t - r.phaseAt >= 12 && !isRoomKind(e.world, el) && dm(e, n, t, LINE.Waiting);
    return;
  }
  let a = sm(e);
  stepSlams(e, a, t);
  let o = t - r.startedAt;
  stormAt(r.seed, o, om);
  for (let e of a) e.distance = Math.hypot(e.x - om.x, e.z - om.z);
  let s = nr(r),
    c = places(
      a.map(({ entity: e, seat: n, distance: i, mode: a, isFalling: o, shovedAt: s }) => ({
        seat: n,
        distance: i,
        canHold:
          a !== MODE.Lifted &&
          !o &&
          t - s > 1.4 &&
          !(function (e, t) {
            let n = e.get(G);
            return !!n && (n.seenAt === 0 || n.seenAt > t);
          })(e, r.startedAt),
      })),
      s,
      [r.leaderAt, r.secondAt, r.thirdAt].map((e) => t - e),
    ),
    [l = -1, u = -1, d = -1] = c,
    f = a.find((e) => e.seat === l);
  for (let n of a) {
    let r = PAY.shares[c.indexOf(n.seat)] ?? 0,
      i = n.mode === MODE.Lifted && n.modeAt >= t - e.deltaSeconds * 0.5;
    setTrait(e, n.entity, O, {
      distance: Math.round(n.distance * 10) / 10,
      ...(r > 0 ? { points: n.points + rateFor(n.distance) * r * e.deltaSeconds } : {}),
      ...(i ? { throws: n.throws + 1 } : {}),
    });
  }
  if (
    (setTrait(e, n, D, {
      leader: l,
      ...(l === r.leader ? {} : { leaderAt: t }),
      second: u,
      ...(u === r.second ? {} : { secondAt: t }),
      third: d,
      ...(d === r.third ? {} : { thirdAt: t }),
      leaderDistance: Math.round((f?.distance ?? 0) * 10) / 10,
    }),
    o >= Number(K.TAKE_STORM ?? 180))
  ) {
    let r = a.sort((e, t) => t.points - e.points)[0];
    setTrait(e, n, D, { phase: PHASE.Over, phaseAt: t, winner: r?.seat ?? -1 });
  }
}
// 1767
var rh = definePlugin(() => ({
    name: `rounds`,
    commands: {
      start: defineCommand({}, { refusals: [`already-started`, `not-the-maker`, `searching`] }),
      drivers: defineCommand({ isOn: boolean() }, { refusals: [`already-started`, `not-the-maker`] }),
    },
    systems: [defineSystem({ name: `run`, phase: Phase.Rules, answers: [`start`, `drivers`], run: nh })],
  }));

export { K, em, nm, rh, stepSlams, tm };

// Who holds places 1 to 3 and what they are worth.
// Original code. The number above each piece is its line in the captured simulation.js.
import { Reach, createQuery, defineTrait, findEntity, readControlled, readEach, readLocalPlayer } from './engine.js';

// 53
var rn = 1.4;
// 54
function holder(e, t, n) {
  let r, i;
  for (let n of e) n.canHold && (n.seat === t && (r = n), !i || n.distance < i.distance) && (i = n);
  return !r || !i ? (i?.seat ?? -1) : r.distance - i.distance > (n < 1 ? 2.5 : 1) ? i.seat : t;
}
// 59
var PAY = { shares: [1, 0.5, 0.25] };
// 60
function places(e, t, n, r = PAY.shares.length) {
  let i = e,
    a = [];
  for (let e = 0; e < r; e++) {
    let r = holder(i, t[e] ?? -1, n[e] ?? 0);
    (a.push(r), (i = i.filter((e) => e.seat !== r)));
  }
  return a;
}
// 69
var PHASE = (function (e) {
    return ((e.Ready = `ready`), (e.Storm = `storm`), (e.Over = `over`), e);
  })({});
// 72
var LINE = (function (e) {
    return ((e.Off = `off`), (e.Waiting = `waiting`), (e.Next = `next`), e);
  })({});
// 75
var cn = (function (e) {
    return (
      (e.None = `none`),
      (e.Open = `open`),
      (e.Asking = `asking`),
      (e.Searching = `searching`),
      (e.Found = `found`),
      (e.Stopping = `stopping`),
      (e.Failed = `failed`),
      e
    );
  })({});
// 87
var ln = (e) => e === `asking` || e === `searching` || e === `found` || e === `stopping`;
// 88
var un = (function (e) {
    return (
      (e.None = `none`),
      (e.Asking = `asking`),
      (e.Searching = `searching`),
      (e.Found = `found`),
      (e.Home = `home`),
      (e.Refused = `refused`),
      e
    );
  })({});
// 99
var RINGS = [
    { within: 28, times: 3 },
    { within: 36, times: 2 },
  ];
// 103
var timesFor = (e) => RINGS.find((t) => Math.round(e) <= t.within)?.times ?? 1;
// 104
var rateFor = (e) => 50 * timesFor(e);
// 105
var D = defineTrait(
    `round`,
    {
      seed: 1,
      phase: `ready`,
      line: `off`,
      starter: -1,
      hasDrivers: !0,
      isQuick: !1,
      quick: `none`,
      searchedAt: 0,
      shownAt: 0,
      quickAt: 0,
      isListed: !1,
      startedAt: 0,
      phaseAt: 0,
      leader: -1,
      leaderAt: 0,
      second: -1,
      secondAt: 0,
      third: -1,
      thirdAt: 0,
      leaderDistance: 0,
      winner: -1,
    },
    { reach: Reach.Everyone },
  );
// 132
var O = defineTrait(
    `standing`,
    {
      seat: 0,
      name: ``,
      points: 0,
      distance: 999,
      throws: 0,
      paint: 0,
      body: 0,
      isPerson: !0,
      after: `none`,
      afterAt: 0,
    },
    { reach: Reach.Everyone },
  );
// 148
var nr = (e) => [e.leader, e.second, e.third].slice(0, PAY.shares.length);
// 149
var rr = createQuery(D);
// 150
function ir(e) {
  return findEntity(e, rr);
}
// 153
var ar = createQuery(O);
// 154
function or(e) {
  let t = readLocalPlayer(e);
  return t ? readControlled(e, t, O)[0] : void 0;
}
// 158
var sr = (e) => or(e)?.get(O);
// 159
function cr(e) {
  let t = new Set();
  readEach(e, ar, ([e]) => {
    t.add(e.seat);
  });
  let n = 0;
  for (; t.has(n);) n++;
  return n;
}

export { D, LINE, O, PAY, PHASE, RINGS, ar, cn, cr, holder, ir, ln, nr, or, places, rateFor, rn, sr, timesFor, un };

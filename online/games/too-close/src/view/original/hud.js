// Race HUD as plain DOM code, the event bus of the picture, count and time calls.
// Original picture code. The number above each piece is its line in the captured game.js.
import { LINE, MODE, PAINTS, PHASE, RINGS, SLAM, paintOf, timesFor } from '../../sim/const.js';
import { Vector3 } from 'three/webgpu';
import { view } from '../model.js';
import { useLoading } from '../engine.js';
import { heightAt } from '../../sim/fields.js';

// 385
var PAINT_COLORS = PAINTS.map(({ color: e }) => e);
// 386
var paintColor = (e) => paintOf(e).color;
// 879
var isSameMoment = (e, t) => Math.abs(e - t) < 0.32;
// 1244
var CALL = (function (e) {
    return (
      (e.Count = `count`),
      (e.Go = `go`),
      (e.Joined = `joined`),
      (e.Left = `left`),
      (e.Last = `last`),
      e
    );
  })({});
// 1254
var am = [60, 30];
// 1255
var om = 1.8;
// 1256
var sm = 0.9;
// 1257
var cm = 3;
// 1258
var clockText = (e) => `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, `0`)}`;
// 1259
function callFor(e, t, n = 1 / 0) {
  if (e === PHASE.Ready) return t > 0 && t <= 5 ? { tone: `count`, words: String(Math.ceil(t)) } : void 0;
  if (e !== PHASE.Storm) return;
  if (-t < sm) return { tone: `go`, words: `Go` };
  let r = 180 + t;
  if (!(r <= 0)) {
    if (r <= 10) return { tone: `last`, words: String(Math.ceil(r)) };
    if (r > n - cm && r <= n) return { tone: `joined`, words: `Round running, ${clockText(r)} left` };
    for (let e of am)
      if (e <= n - cm && r <= e && r > e - om) return { tone: `left`, words: `${e} seconds` };
  }
}
// 1271
function isThreat(e, t) {
  if (e.slamAge >= SLAM.windUp + SLAM.lunge || e.mode !== MODE.Ground || t.mode !== MODE.Ground) return !1;
  let n = Math.max(0, SLAM.windUp + SLAM.closing - e.slamAge) * 0.85,
    r = t.position.x - e.position.x + (t.velocity.x - e.velocity.x) * n,
    i = t.position.z - e.position.z + (t.velocity.z - e.velocity.z) * n,
    a = -r * Math.sin(e.yaw) - i * Math.cos(e.yaw),
    o = (r * Math.cos(e.yaw) - i * Math.sin(e.yaw)) * e.slamSide,
    s = -(t.velocity.x - e.velocity.x) * Math.sin(e.yaw) - (t.velocity.z - e.velocity.z) * Math.cos(e.yaw);
  return Math.abs(s) < SLAM.pass * 1.4 && Math.abs(a) < SLAM.along * 2 && o > 0 && o < 9;
}
// 1281
function autoSlamSide(e, t) {
  let n = 1 / 0,
    r = 1;
  for (let i of t) {
    if (i === e || i.mode === MODE.Lifted) continue;
    let t = i.position.x - e.position.x,
      a = i.position.z - e.position.z,
      o = -t * Math.sin(e.yaw) - a * Math.cos(e.yaw),
      s = t * Math.cos(e.yaw) - a * Math.sin(e.yaw),
      c = Math.abs(s) + Math.abs(o) * 2;
    c >= n || ((n = c), (r = s < 0 ? -1 : 1));
  }
  return r;
}
// 1295
var EVENT = (function (e) {
    return (
      (e.WindUp = `wind-up`),
      (e.Slammed = `slammed`),
      (e.Clashed = `clashed`),
      (e.Lifted = `lifted`),
      (e.Landed = `landed`),
      (e.Lead = `lead`),
      (e.Honked = `honked`),
      (e.Changed = `changed`),
      (e.Broke = `broke`),
      (e.Called = `called`),
      e
    );
  })({});
// 1310
var listeners = new Set();
// 1311
function onEvent(e) {
  return (
    listeners.add(e),
    () => {
      listeners.delete(e);
    }
  );
}
// 1319
function emitEvent(e) {
  for (let t of listeners) t(e);
}
// 1322
var speaking = new Set();
// 1332
var ym = { html: `` };
// 1345
var addDiv = (e, t, n = `div`) => {
    let r = document.createElement(n);
    return ((r.className = e), t.appendChild(r), r);
  };
// 1349
var Sm = new WeakMap();
// 1350
var setStyle = (e, t, n) => {
    let r = Sm.get(e);
    (r || Sm.set(e, (r = {})), r[t] !== n && ((r[t] = n), e.style.setProperty(t, n)));
  };
// 1354
var setText = (e, t) => {
    e.textContent !== t && (e.textContent = t);
  };
// 1357
var setClass = (e, t, n) => {
    e.classList.contains(t) !== n && e.classList.toggle(t, n);
  };
// 1360
var setData = (e, t, n) => {
    e.dataset[t] !== n && (e.dataset[t] = n);
  };
// 1363
var addSpeaker = (e) => {
    addDiv(`chase-speaks`, e).innerHTML = ym.html;
  };
// 1366
var th = 400;
// 1367
var nh = 0.2;
// 1368
var rh = 0.8;
// 1369
var ih = 1.4;
// 1370
var ah = 72;
// 1371
var oh = new Vector3();
// 1372
var sh = new Vector3();
// 1373
var ch = 8;
// 1374
var lh = [`Closest`, `2nd closest`, `3rd closest`];
// 1375
var placeText = (e) => lh[e] ?? `${e + 1}th closest`;
// 1376
var dh = 210;
// 1377
var fh = 0.35;
// 1378
function createRaceHud(e) {
  let t = addDiv(`chase`, e),
    n = { width: t.clientWidth, height: t.clientHeight },
    r = new ResizeObserver(([e]) => {
      e && ((n.width = e.contentRect.width), (n.height = e.contentRect.height));
    });
  r.observe(t);
  let i = addDiv(`chase-board`, t),
    a = { boardLeft: 0, boardFoot: 0, boardHalf: 0, footTop: 0, footHalf: 0, clockFoot: 0, runTall: 0 },
    o = new ResizeObserver(() => {
      let e = t.getBoundingClientRect(),
        n = i.getBoundingClientRect(),
        r = S.getBoundingClientRect();
      (n.width > 0 &&
        Object.assign(a, {
          boardLeft: (n.left + n.right) / 2 - e.left,
          boardFoot: n.bottom - e.top,
          boardHalf: n.width / 2,
        }),
        t.style.setProperty(`--board-foot`, `${a.boardFoot.toFixed(0)}px`),
        r.width > 0 && Object.assign(a, { footTop: r.top - e.top, footHalf: r.width / 2 }));
      let o = l.getBoundingClientRect();
      (o.width > 0 && (a.clockFoot = o.bottom - e.top), (a.runTall = h.offsetHeight || a.runTall));
    }),
    s = !1,
    c = [],
    l = addDiv(`chase-clock`, t),
    u = addDiv(`chase-call`, t),
    d = addDiv(`chase-moment`, t),
    f = addDiv(`chase-big`, d),
    p = addDiv(`chase-small`, d),
    m = addDiv(`chase-tags`, t),
    h = addDiv(`chase-run`, t),
    g = addDiv(`chase-run-points`, h),
    _ = addDiv(`chase-run-times`, h),
    v = 0,
    y = 1,
    b = !1,
    x = 0,
    S = addDiv(`chase-foot`, t),
    C = addDiv(`chase-state`, S),
    w = addDiv(`chase-state-name`, C),
    T = addDiv(`chase-state-far`, C),
    E = addDiv(`chase-way`, t),
    D = addDiv(`chase-key`, E);
  addDiv(`chase-way-word`, E).textContent = `Hold to break free`;
  let O = addDiv(`chase-find`, t);
  (addDiv(`chase-find-way`, O), addDiv(`chase-find-funnel`, O));
  let k = 0,
    A = 0,
    j = addDiv(`chase-line`, S);
  addDiv(`chase-line-lift`, j).style.width = `${(22 / ah) * 100}%`;
  let te = 22;
  for (let { within: e, times: t } of [...RINGS, { within: ah, times: 1 }]) {
    let n = addDiv(`chase-line-zone`, j);
    ((n.dataset.times = String(t)),
      (n.style.left = `${(te / ah) * 100}%`),
      (n.style.width = `${((e - te) / ah) * 100}%`),
      (addDiv(`chase-line-times`, n).textContent = `×${t}`),
      (te = e));
  }
  addDiv(`chase-line-funnel`, j);
  let ne = addDiv(`chase-line-gap`, j),
    M = addDiv(`chase-tools`, S),
    re = (e, t) => {
      let n = addDiv(`chase-tool`, M);
      addDiv(`chase-key`, n).textContent = e;
      let r = addDiv(`chase-tool-body`, n);
      return (
        (addDiv(`chase-tool-label`, r).textContent = t),
        { tool: n, fill: addDiv(`chase-tool-fill`, addDiv(`chase-tool-bar`, r)) }
      );
    },
    N = re(`WASD or arrows`, `Drive`),
    ie = !1,
    ae = re(`Q  E`, `Slam`),
    oe = re(`Space`, `Slide`);
  for (let { tool: e, fill: t } of [N, oe]) (setClass(e, `is-ready`, !0), t.parentElement?.remove());
  let se = re(`Shift`, `Boost`);
  for (let e of [t, i, S, l, h]) o.observe(e);
  let ce = new Map(),
    le = new Map(),
    ue = new WeakMap(),
    de = new ResizeObserver((e) => {
      for (let { target: t, borderBoxSize: n } of e) {
        let e = ue.get(t),
          r = n[0]?.inlineSize ?? 0;
        e && r > 0 && (e.wide = r);
      }
    }),
    fe = addDiv(`chase-over`, t),
    pe = addDiv(`chase-over-head`, fe),
    me = addDiv(`chase-over-board`, fe),
    he = new ResizeObserver(() => {
      let e = document.createRange(),
        t = 0;
      for (let n of me.querySelectorAll(`.chase-over-name`))
        (e.selectNodeContents(n), (t = Math.max(t, e.getBoundingClientRect().width)));
      me.style.setProperty(`--widest`, `${Math.ceil(t)}px`);
    }),
    ge = [],
    _e = 0,
    ve = { left: 0, right: 0, top: 0, foot: 0 },
    ye = -1,
    be = -1,
    xe = (e) => {
      let t = view.cars.find((t) => t.seat === e);
      return t?.isMine ? `You` : (t?.name ?? `Someone`);
    },
    Se = (e) => paintColor(view.cars.find((t) => t.seat === e)?.paint ?? 0),
    Ce = (e, t = !1) => {
      let n = xe(e),
        r = n === `You` && t ? `you` : n,
        i = document.createElement(`b`);
      return ((i.className = `chase-name`), (i.style.color = Se(e)), (i.textContent = r), i);
    },
    we = (e, n, r, i) => {
      f.replaceChildren();
      for (let t of e) typeof t == `string` ? (addDiv(``, f, `span`).textContent = t) : f.append(t);
      ((p.textContent = n), (d.dataset.tone = i), d.classList.remove(`is-in`));
      let a = t.getBoundingClientRect(),
        o = [...f.children].map((e) => e.getBoundingClientRect());
      ((ve.left = Math.min(...o.map((e) => e.left)) - a.left),
        (ve.right = Math.max(...o.map((e) => e.right)) - a.left),
        (ve.top = Math.min(...o.map((e) => e.top)) - a.top),
        (ve.foot = Math.max(...o.map((e) => e.bottom)) - a.top),
        d.classList.add(`is-in`),
        (_e = view.clock + r));
    },
    Te = ``,
    Ee = !0,
    et = 1 / 0,
    tt = (e) => {
      let { covered: t } = useLoading.getState();
      (Ee && !t
        ? (et = view.phase === PHASE.Storm && view.stormClock > 3 ? e : 1 / 0)
        : view.phase !== PHASE.Storm && (et = 1 / 0),
        (Ee = t));
    },
    nt = (e) => {
      let t = e ? (e.tone === CALL.Joined ? e.tone : `${e.tone} ${e.words}`) : ``;
      (e?.tone === CALL.Joined && setText(u, e.words),
        t !== Te &&
          ((Te = t),
          setClass(u, `is-in`, !!e),
          e &&
            (setText(u, e.words),
            setData(u, `tone`, e.tone),
            u.classList.remove(`is-new`),
            u.offsetWidth,
            u.classList.add(`is-new`),
            emitEvent({ kind: EVENT.Called, seat: -1, by: -1, tone: e.tone }))));
    },
    rt = onEvent((e) => {
      let t = view.mine?.seat ?? -2;
      if (e.kind === EVENT.Slammed)
        e.seat === t
          ? we([Ce(e.by), ` slammed you`], ``, 1.3, `bad`)
          : e.by === t && we([`You slammed `, Ce(e.seat, !0)], ``, 1.2, `good`);
      else if (e.kind === EVENT.Clashed)
        e.seat === t
          ? we([`You flipped `, Ce(e.by, !0)], ``, 1.5, `good`)
          : e.by === t && we([Ce(e.seat), ` flipped you`], ``, 1.5, `bad`);
      else if (e.kind === EVENT.Lifted) {
        let n = e.by >= 0 && e.by !== e.seat;
        e.seat === t
          ? we(n ? [Ce(e.by), ` put you in`] : [`Too close`], ``, 1.9, `bad`)
          : n && e.by === t && we([`You put `, Ce(e.seat, !0), ` in`], ``, 1.7, `good`);
      }
    });
  function it(e) {
    let [t, n, r] = [1, 3, 5].map((t) => parseInt(e.slice(t, t + 2), 16));
    return t * 0.3 + n * 0.59 + r * 0.11 > 120;
  }
  let at = [],
    ot = [];
  function st() {
    ot.length = 0;
    for (let e of at) {
      let t = view.cars.find((t) => t.seat === e);
      t && ot.push(t);
    }
    ot.length < view.cars.length &&
      ot.push(
        ...view.cars
          .filter((e) => !at.includes(e.seat))
          .sort((e, t) => t.points - e.points || e.seat - t.seat),
      );
    for (let e = ot.length - 1; e > 0; e--) {
      let t = ot[e],
        n = ot[e - 1];
      Math.floor(t.points) <= Math.floor(n.points) + (t.share > 0 && n.share > 0 ? 12 : 0) ||
        ((ot[e] = n), (ot[e - 1] = t));
    }
    at.length = 0;
    for (let e of ot) at.push(e.seat);
    return ot;
  }
  function ct() {
    let e = st();
    for (; c.length < e.length;) {
      let e = addDiv(`chase-row`, i),
        t = addDiv(`chase-row-fill`, e),
        n = addDiv(`chase-chip`, e),
        r = addDiv(`chase-row-name`, e);
      addSpeaker(e);
      let a = addDiv(`chase-row-rate`, e);
      c.push({ root: e, fill: t, chip: n, name: r, rate: a, time: addDiv(`chase-row-time`, e) });
    }
    c.forEach((t, n) => {
      let r = e[n],
        i = !!r && r.seat === view.leader,
        a = r && (n < ch || r.isMine);
      if ((setStyle(t.root, `display`, a ? `` : `none`), !r)) return;
      (setClass(t.root, `is-mine`, r.isMine),
        setClass(t.root, `is-lead`, i),
        setClass(t.root, `is-speaking`, speaking.has(r.entity)));
      let o = paintColor(r.paint);
      (setStyle(t.chip, `background`, o),
        setStyle(t.fill, `background`, o),
        setClass(t.root, `is-pale`, it(o)),
        setText(t.name, r.isMine ? `You` : r.name),
        setText(t.time, String(Math.floor(r.points))));
    });
  }
  function lt(e) {
    for (let t of view.cars) {
      let n = ce.get(t.entity);
      if (!n) {
        let e = addDiv(`chase-pip`, j);
        ((n = { root: e, label: addDiv(`chase-pip-label`, e) }), ce.set(t.entity, n));
      }
      (setClass(n.root, `is-mine`, t.isMine),
        setClass(n.root, `is-lead`, t === e),
        setClass(n.root, `is-up`, t.mode === MODE.Lifted || (t.shovedAge >= 0 && t.shovedAge < 1.4)),
        setStyle(n.root, `--paint`, paintColor(t.paint)));
      let r = e && t !== e && t.mode !== MODE.Lifted ? Math.max(t.distance, e.distance + 0.8) : t.distance;
      setStyle(n.root, `left`, `${(Math.min(1, r / ah) * 100).toFixed(2)}%`);
    }
    for (let [e, t] of ce) view.cars.some((t) => t.entity === e) || (t.root.remove(), ce.delete(e));
    let t = view.mine;
    if (t && e && e !== t && t.mode !== MODE.Lifted) {
      let n = Math.min(1, e.distance / ah),
        r = Math.min(1, t.distance / ah);
      (setStyle(ne, `left`, `${(n * 100).toFixed(2)}%`),
        setStyle(ne, `width`, `${(Math.max(0, r - n) * 100).toFixed(2)}%`),
        setStyle(ne, `opacity`, `1`));
    } else setStyle(ne, `opacity`, `0`);
  }
  function ut(e) {
    let t = view.mine;
    if (t)
      return (
        (t.shovedAge >= 0 && t.shovedAge < 2.2
          ? e.find((e) => !e.isMine && e.seat === t.shovedBy)
          : void 0) ??
        e.find((e) => !e.isMine && isThreat(e, t)) ??
        e.find((e) => !e.isMine && e.shovedBy === t.seat && e.shovedAge >= 0 && e.shovedAge < 1.2)
      );
  }
  function dt(e, t, r) {
    let i = Math.max(s ? 1 : 0.85, Math.min(1.3, 11 / r));
    (setStyle(e.root, `display`, oh.z < 1 && !(s && (n.width < n.height || n.height <= 600)) ? `` : `none`),
      setStyle(
        e.root,
        `transform`,
        `translate(${(((oh.x + 1) / 2) * n.width).toFixed(1)}px, ${(((1 - oh.y) / 2) * n.height).toFixed(1)}px) translate(-50%, -100%) scale(${i.toFixed(3)})`,
      ),
      setStyle(e.root, `--paint`, paintColor(t.paint)),
      setText(e.name, t.name),
      setText(e.rest, ``),
      setClass(e.root, `is-lead`, !1),
      setClass(e.root, `is-speaking`, speaking.has(t.entity)),
      setClass(e.root, `is-winding`, !1));
  }
  function ft(e, t) {
    let { width: r, height: i } = n,
      o = 0,
      c = ({ entity: e }) => {
        let t = le.get(e);
        return t !== void 0 && t.isShown && view.clock - t.cameAt < rh;
      },
      l = [...view.cars].sort(
        (n, r) =>
          Number(speaking.has(r.entity)) - Number(speaking.has(n.entity)) ||
          Number(c(r)) - Number(c(n)) ||
          Number(r === t) - Number(n === t) ||
          n.position.distanceToSquared(e.position) - r.position.distanceToSquared(e.position),
      ),
      u = view.mine !== void 0 && view.mine !== null && view.mine.mode === MODE.Lifted,
      d = ut(l);
    d && l.unshift(...l.splice(l.indexOf(d), 1));
    let f = view.mine,
      p = f ? f.position.distanceTo(e.position) : 0;
    f &&
      sh
        .copy(f.position)
        .setY(f.position.y + 0.9)
        .project(e);
    let h = f ? 1.5 / (p * Math.tan((e.fov * Math.PI) / 360)) : 0,
      g = r < i,
      _ = (s ? 0.96 - (2 * a.footTop) / i : g ? -0.26 : -0.48) + (u ? 0.28 : 0),
      v = s ? (2 * a.footHalf) / r + 0.05 : g ? 0.9 : 0.5;
    for (let n of l) {
      if (n.isMine && !view.isLined) {
        let e = le.get(n.entity);
        e && setStyle(e.root, `display`, `none`);
        continue;
      }
      let a = le.get(n.entity);
      if (!a) {
        let e = addDiv(`chase-tag`, m);
        addSpeaker(e);
        let t = addDiv(`chase-tag-name`, e);
        ((a = {
          root: e,
          name: addDiv(`chase-name`, t, `span`),
          rest: addDiv(`chase-tag-rest`, t, `span`),
          wide: 0,
          isShown: !1,
          settledAt: view.clock,
          cameAt: 0,
          x: NaN,
          pace: 0,
        }),
          le.set(n.entity, a),
          ue.set(t, a),
          de.observe(t, { box: `border-box` }));
      }
      (oh.copy(n.position), (oh.y += 2.7));
      let c = oh.distanceTo(e.position);
      if ((oh.project(e), view.isLined)) {
        dt(a, n, c);
        continue;
      }
      let l = speaking.has(n.entity),
        y =
          oh.z < 1 &&
          Math.abs(oh.x) < 0.97 &&
          oh.y > -0.62 &&
          oh.y < 0.97 &&
          c < (l ? th : n === t ? 130 : 62),
        b = Math.max(n === d ? 1.4 : s ? 1 : 0.62, Math.min(1.15, 17 / c + 0.42)),
        x = s ? Math.max(i, 410) : i,
        S = Math.max(x * (n === t ? 0.12 : 0.06), a.wide / 2 + (l ? x * 0.037 : 0)) * b,
        C = Math.max(S, Math.min(r - S, ((oh.x + 1) / 2) * r)),
        w = ((1 - oh.y) / 2) * i,
        T = x * 0.045 * b,
        E = g && !s ? oh.y > 0.45 && Math.abs(oh.x - 0.32) < 0.65 : oh.y > 0.5 && Math.abs(oh.x) < 0.42,
        D = view.clock < _e && (E || (C + S > ve.left && C - S < ve.right && w > ve.top && w - T < ve.foot)),
        O = s && ((1 + oh.y) / 2) * i < dh && Math.abs(oh.x) > v,
        k = D || O || (oh.y < _ && Math.abs(oh.x) < v),
        j = n.shovedBy === view.mine?.seat ? n.blowAge : view.mine?.shovedBy === n.seat ? view.mine.blowAge : -1,
        ee =
          f != null &&
          n !== d &&
          !l &&
          c > p &&
          Math.abs(oh.y - sh.y) < h &&
          Math.abs(oh.x - sh.x) < (h * 1.7 * i) / r,
        te =
          y &&
          !k &&
          !ee &&
          !(j >= 0 && j < 0.5) &&
          (l ||
            (d
              ? n === d
              : n === t || n.mode === MODE.Lifted || n.slamAge < SLAM.windUp + 0.15 || (!u && o++ < 1))),
        ne = a.isShown ? S : S * ih,
        M = !ge.some(
          (e, t) =>
            (n !== d || t === 0) &&
            Math.abs(e.left - C) < e.half + ne &&
            w > e.top - e.tall &&
            w - T < e.top,
        );
      (A > 0 && !Number.isNaN(a.x) && (a.pace += ((oh.x - a.x) / A - a.pace) * Math.min(1, A * 10)),
        (a.x = oh.x));
      let re = Math.abs(oh.x + a.pace * 1) < 0.97,
        N = te && M && (a.isShown || n === d || l || re);
      (N === a.isShown || a.settledAt > view.clock) && (a.settledAt = view.clock);
      let ie = !y || !M || D || (j >= 0 && j < 0.5);
      ((ie || view.clock - a.settledAt > (a.isShown ? rh : nh)) &&
        (a.isShown || (a.cameAt = view.clock), (a.isShown = N && !ie), (a.settledAt = view.clock)),
        a.isShown
          ? (ge.push({ left: C, top: w, tall: T, half: S }),
            setStyle(a.root, `display`, ``),
            setStyle(
              a.root,
              `transform`,
              `translate(${C.toFixed(1)}px, ${w.toFixed(1)}px) translate(-50%, -100%) scale(${b.toFixed(3)})`,
            ),
            setStyle(a.root, `--paint`, paintColor(n.paint)),
            setText(a.name, n.name),
            setText(a.rest, n === t && n !== d ? ` is closest` : ``),
            setClass(a.root, `is-lead`, n === t),
            setClass(a.root, `is-speaking`, l),
            setClass(a.root, `is-winding`, n === d || n.slamAge < SLAM.windUp + 0.15))
          : setStyle(a.root, `display`, `none`));
    }
    for (let [e, t] of le)
      view.cars.some((t) => t.entity === e) ||
        (de.unobserve(t.name.parentElement), t.root.remove(), le.delete(e));
  }
  function pt(e, t) {
    let r = view.mine;
    v = (t || (r && r.share > 0)) && view.phase === PHASE.Storm ? fh : Math.max(0, v - A);
    let i = !!r && v > 0 && r.run >= 1 && r.mode !== MODE.Lifted;
    ge.length = 0;
    let o = n.width < n.height,
      l = o ? n.width * 0.019 : Math.min(n.width / 100, n.height * 0.0178),
      d = o ? n.height * (s ? 0.09 : 0.13) : l * 6.4;
    if (
      (s
        ? ge.push({ left: a.boardLeft, top: a.boardFoot, tall: a.boardFoot, half: a.boardHalf })
        : ge.push({
            left: l * 10,
            top: d + l * c.length * 2.4,
            tall: d + l * c.length * 2.4,
            half: l * 8.2,
          }),
      setStyle(h, `display`, i ? `` : `none`),
      !i || !r)
    )
      return;
    (oh.copy(r.position), (oh.y += 4.5), oh.project(e));
    let f = 1 - v / fh,
      p = view.clock < _e + 0.5,
      m = view.stormClock > 169.5,
      b = ((oh.x + 1) / 2) * n.width,
      x = ((1 - oh.y) / 2 - f * 0.06) * n.height;
    if (o) {
      x = Math.max(x, d + l * ((m ? 16 : 10.5) + (p ? 6 : 0)));
      let e = h.offsetWidth * 0.65 + l,
        t = ge[0];
      (t && x - l * 5 < t.top && (b = Math.max(b, t.left + t.half + e)), (b = Math.min(b, n.width - e)));
    } else x = Math.max(x, (p ? 0.36 : m ? 0.33 : 0.2) * n.height, a.clockFoot + a.runTall + 2);
    (ge.push({ left: b, top: x, tall: n.height * 0.1, half: n.height * 0.12 }),
      setStyle(h, `transform`, `translate(${b.toFixed(1)}px, ${x.toFixed(1)}px) translate(-50%, -100%)`));
    let S = Math.min(
        ...view.cars.map((e) => (e.shovedAge >= 0 && (e === r || e.shovedBy === r.seat) ? e.shovedAge : 9)),
      ),
      C = Te !== `` && u.dataset.tone !== CALL.Last;
    (setStyle(h, `opacity`, C ? `0` : ((1 - f * f) * Math.max(0, Math.min(1, (S - 1.2) * 4))).toFixed(2)),
      setStyle(h, `--paint`, paintColor(r.paint)),
      setText(g, `+${Math.floor(r.run)}`));
    let w = t ? 1 : r.share >= 0.5 ? 2 : r.share > 0 ? 3 : y;
    y = w;
    let T = timesFor(r.distance);
    (setText(_, w === 1 ? `Closest` : w === 2 ? `2nd` : `3rd`),
      setData(h, `times`, w === 1 ? String(T) : `place`),
      setData(h, `rank`, String(w)));
  }
  function mt(e) {
    oh.set(view.storm.x, 12, view.storm.z).applyMatrix4(e.matrixWorldInverse);
    let t = Math.tan((e.fov * Math.PI) / 360) * e.aspect,
      n = oh.z > -1 || Math.abs(oh.x) - 14 > -oh.z * t;
    ((k = n && view.phase === PHASE.Storm && view.mine?.mode !== MODE.Lifted ? k + A : 0),
      setClass(O, `is-in`, k > 0.5),
      n && setData(O, `side`, oh.x < 0 ? `left` : `right`));
  }
  return {
    step(e, n, r, i, a) {
      ((s = r), (A = i), setClass(t, `is-touch`, s), setText(D, s ? `Boost` : `Shift`));
      let o = view.closest,
        c = view.mine;
      (ct(), lt(o));
      let u = o ? String(timesFor(o.distance)) : ``;
      (setData(j, `lit`, u), setStyle(j, `--lead`, o ? paintColor(o.paint) : `transparent`));
      let f = !!c && o === c;
      (pt(e, f), ft(e, o), mt(e));
      let p = view.phase === PHASE.Storm,
        m = Math.max(0, 180 - Math.max(0, view.stormClock));
      (setText(l, clockText(m)), tt(m));
      let g = p && m <= 10;
      (setClass(l, `is-last`, g),
        setClass(t, `is-ending`, g),
        setClass(l, `is-near`, p && !g && m <= 30),
        setClass(t, `is-over`, view.phase === PHASE.Over),
        o && p && o.seat !== ye && ((ye = o.seat), emitEvent({ kind: EVENT.Lead, seat: o.seat, by: -1 })),
        setClass(C, `is-mine`, f));
      let _ = !c || !p || c.mode === MODE.Lifted ? 0 : f ? 1 : c.share >= 0.5 ? 2 : c.share > 0 ? 3 : 0;
      (setData(C, `rank`, String(_)),
        c && (setStyle(C, `--paint`, paintColor(c.paint)), setClass(C, `is-pale`, it(paintColor(c.paint)))),
        _ && (!x || _ < x) && (h.classList.remove(`is-up`), h.offsetWidth, h.classList.add(`is-up`)),
        (x = _));
      let v = view.cars.filter(
          (e) => e !== c && e.mode !== MODE.Lifted && !e.isTumbling && c && e.distance < c.distance,
        ).length,
        y = c ? c.position.y - heightAt(c.position.x, c.position.z) : 0,
        S = !!c && (c.mode === MODE.Lifted || (c.mode === MODE.Air && (b || (!f && y > 5))));
      if (
        ((b = S),
        setText(
          w,
          !c || S
            ? ``
            : f
              ? `Closest`
              : c.share >= 0.5
                ? placeText(1)
                : c.share > 0
                  ? placeText(2)
                  : placeText(Math.max(view.phase === PHASE.Storm ? 3 : 1, v)),
        ),
        setText(T, c ? (S ? `${Math.max(1, Math.round(y))} m up` : `${Math.round(c.distance)} m`) : ``),
        c)
      ) {
        let e = Math.min(1, c.slamAge / SLAM.cooldown);
        (setStyle(ae.fill, `transform`, `scaleX(${e.toFixed(3)})`),
          setClass(ae.tool, `is-ready`, e >= 1),
          setStyle(se.fill, `transform`, `scaleX(${c.boost.toFixed(3)})`),
          setClass(se.tool, `is-ready`, c.boost > 0.3));
      }
      setClass(E, `is-in`, c?.mode === MODE.Lifted && c.modeAge > 0.35 && !c.isBoosting);
      let O = !!n && n.line !== LINE.Off;
      if (
        (setClass(t, `is-lined`, O),
        (ie = !O && view.phase !== PHASE.Over && (ie || a)),
        setStyle(N.tool, `display`, ie ? `none` : ``),
        nt(n && !O ? callFor(view.phase, n.startedAt - view.clock, et) : void 0),
        (view.clock > _e || _e > view.clock + 10) && setClass(d, `is-in`, !1),
        view.phase === PHASE.Over && be !== view.seed)
      ) {
        be = view.seed;
        let e = [...view.cars].sort((e, t) => t.told - e.told),
          t = e[0];
        (pe.replaceChildren(t ? Ce(t.seat) : ``, t?.isMine ? ` win` : ` wins`),
          me.replaceChildren(),
          me.style.setProperty(`--rows`, String(e.length)));
        for (let n of e) {
          let e = addDiv(`chase-over-row`, me);
          ((addDiv(`chase-over-rank`, e).textContent = String(me.children.length)),
            (addDiv(`chase-over-name`, e).textContent = n.isMine ? `You` : n.name));
          let r = addDiv(`chase-over-bar`, e);
          ((r.style.background = paintColor(n.paint)),
            r.style.setProperty(`--share`, String(n.told / Math.max(1, t?.told ?? 1))),
            (addDiv(`chase-over-time`, e).textContent = String(Math.floor(n.told))),
            e.classList.toggle(`is-mine`, n.isMine));
        }
        (he.disconnect(), he.observe(fe));
      }
      view.phase !== PHASE.Over && (be = -1);
    },
    dispose() {
      (rt(), r.disconnect(), o.disconnect(), de.disconnect(), he.disconnect(), t.remove());
    },
  };
}
// 2603
var __ =
    'const e=-1.36,t=1.32,n={skin:0,bolted:1,pane:2,wheel:3},r={none:0,number:1,plate:2,name:3},i=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function a(n,r,a){let o=e=>{let t=a-e;return Math.exp(-((t/(t>0?.85:.34))**2))*Math.exp(-((Math.max(0,r-.42-Math.max(0,t)*.22)/.36)**2))};return Math.max(o(e)*.95,o(t)*.95,i(.92,.36,r)*.8,i(1.7,2.1,a)*i(1.35,.5,r)*.85)}const o=(n,r,a)=>1-i(.54,.5,Math.min(Math.hypot(r-.45,a-e),Math.hypot(r-.45,a-t)))*i(.9,.86,Math.abs(n))*.86;function s(e,t,s){let c={position:[],normal:[],uv:[],tone:[],make:[],ink:[]},l=[],u=0;for(let{mesh:d,order:f,part:p}of e){let{position:e,normal:m,uv:h,tone:g,make:_}=d,v=/* @__PURE__ */ new Map;for(let d=0;d<f.length;d+=3){let y=[f[d],f[d+1],f[d+2]],b=[0,0,0];for(let e of y)b[0]+=m[e*3],b[1]+=m[e*3+1],b[2]+=m[e*3+2];let x=b.map(Math.abs),S=x[0]>=Math.max(x[1],x[2])?0:x[1]>=x[2]?1:2;for(let d of y){let f=d*3+S,y=v.get(f);if(y===void 0){v.set(f,y=u++);let l=e[d*3],b=e[d*3+1],x=e[d*3+2],C=Math.round(_[d*4]/255*255),w=Math.round(_[d*4+2]/255*255),T=h[d*2],E=h[d*2+1];c.position.push(l,b,x),c.normal.push(m[d*3],m[d*3+1],m[d*3+2]);let D=S===0?[x+Math.sign(l)*.41,-b]:S===1?[x,l]:[l+.31,b+.17];c.uv.push(T,E,D[0]/1.15,D[1]/1.15);let O=g[d*4+3]/255,k=a(l,b,x),A=.04,j=[0,0,0],M=r.none,N=o(l,b,x);if(p===n.skin){let e=E*4.4,n=e>=2.45;A=1,O=(O*.6+.4)*(m[d*3]*Math.sign(l)<=.3&&b<=.93?N:1),n&&x>0&&t.gate[1]>0?(M=r.number,j=[l/t.gate[1]+.5,(b-t.gate[0])/t.gate[1]+.5,0]):e<1.45&&(M=r.number,j=[(x-t.number[0])*-Math.sign(l)/t.number[2]+.5,(b-t.number[1])/t.number[2]+.5,0])}else if(p===n.bolted){let e=Math.max(Math.abs(l)-.8,b-t.out[0],Math.abs(x)-1.95)>0||x>=t.out[1]&&b>=.64,n=C<1.5?1:C<3.5?0:C<5.5?.35:C<9.5?0:C>12.5?1:.6;k*=Math.max(+!!e,i(.75,.5,b))*n*i(.1,.5,O),O=(.35+.65*i(.05,.5,O))*N,A=C===9?1:C===1?.45:C===4||C===5?.3:(1-_[d*4+3]/255)*.18,C===10&&(M=r.plate,j=[l/.2+.5,(b-t.plate)/.125+.5,0]),w>3.5&&w<8.5&&(j=[l-s[0],b-s[1],x-s[2]])}else p===n.pane?(k*=.4,O=1,A=1,C===2&&(M=r.name,j=[l/t.name[1]+.5,(b-t.name[0])/(t.name[1]*.228)+.5,0])):(k=.42+i(.24,.42,Math.hypot(b,x))*.38,A=C===1?.2:.02);c.tone.push(p===n.skin?1:g[d*4]/255,p===n.skin?1:g[d*4+1]/255,p===n.skin?1:g[d*4+2]/255,O),c.make.push(C/255,Math.min(1,k),w/255,A),c.ink.push(j[0],j[1],j[2],p+M*8)}l.push(y)}}}let d=e=>Uint8Array.from(e,e=>Math.round(Math.min(1,Math.max(0,e))*255));return{position:new Float32Array(c.position),normal:new Float32Array(c.normal),uv:new Float32Array(c.uv),tone:d(c.tone),make:d(c.make),ink:new Float32Array(c.ink),order:u<65536?new Uint16Array(l):new Uint32Array(l)}}const c=(e,t,n)=>e.map(e=>s(e,t,n)),l=async e=>new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer());function u(e){let t=e/220;return Math.abs(t-Math.round(t))*220}let d=/* @__PURE__ */ function(e){return e[e.Pasture=0]=`Pasture`,e[e.Wheat=1]=`Wheat`,e[e.Rows=2]=`Rows`,e[e.Plowed=3]=`Plowed`,e[e.Hay=4]=`Hay`,e[e.Stubble=5]=`Stubble`,e}({});const f=1540,p=12.6,m=(e,t)=>(e%t+t)%t,h=Math.PI*2/f,g=e=>118+46*Math.sin(e*h*2+.6)+21*Math.sin(e*h*5+2.1)+8*Math.sin(e*h*13),_=e=>-372+52*Math.sin(e*h*2+3.9)+19*Math.sin(e*h*7+1)+7*Math.sin(e*h*15+2),v=e=>m(e+f/2,f)-f/2;function y(e){let t=/* @__PURE__ */ new Map;return n=>{let r=t.get(n);if(!r){let i=(e(n+1)-e(n-1))/2;r=[e(n),Math.sqrt(1+i*i)],t.size>4096&&t.clear(),t.set(n,r)}return r}}const b=y(g),x=y(_);function S(e,t){let[n,r]=b(e),[i,a]=x(t);return Math.min(Math.abs(v(t-n))/r,Math.abs(v(e-i))/a)}const C=p,w=207.4;function T(e,t){let n=function(e){let t=(e*48271+11)%0x7fffffff,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff;return n(),n(),n}(e*131+t*17+5),r=[],i=[],a=Math.floor(n()*6),o=()=>{let e=n(),t;return(t=e<.26?1:e<.47?2:e<.63?3:e<.79?4:e<.9?0:5)===a&&(t=(t+1+Math.floor(n()*4))%6),a=t,t},s=(e,t,i,a,o,s,c=0,l=0)=>r.push({x0:e,z0:t,x1:i,z1:a,crop:o,isAlongZ:s,bend:c,round:l,seed:n()}),c=1.7,l=n()<.5,u=n();if(u<.27){let e=5+Math.floor(n()*4),t=194.8/e,r=n()<.65?5+n()*9:0,i=[o(),o(),o()];for(let a=0;a<e;a++){let e=C+a*t+.7,o=e+t-1.4,c=i[(a+ +(n()<.2))%3]??1;l?s(e,C,o,w,c,!0,r):s(C,e,w,o,c,!1,r)}}else if(u<.4)s(C,C,w,w,n()<.5?0:5,l),s(14.599999999999994,14.599999999999994,205.4,205.4,n()<.7?2:1,l,0,95.4);else if(u<.66){let e=78+n()*64,t=o(),r=o();l?(s(C,C,e-3,w,t,!0),s(e+3,C,w,w,r,n()<.7),i.push({x0:e,z0:0,x1:e,z1:220})):(s(C,C,w,e-3,t,!1),s(C,e+3,w,w,r,n()<.3),i.push({x0:0,z0:e,x1:220,z1:e}))}else{let e=84+n()*52,t=80+n()*60;l?(s(C,C,e-c,w,o(),!0),s(e+c,C,w,t-c,o(),n()<.5),s(e+c,t+c,w,w,o(),n()<.5)):(s(C,C,w,e-c,o(),!1),s(C,e+c,t-c,w,o(),n()<.5),s(t+c,e+c,w,w,o(),n()<.5))}let d,f=n()<.66;for(let r=0;f&&!d&&r<8;r++){let r=n()<.5,a=r?74:62,o=r?62:74,s=n()<.5,c=n()<.5,l=17.6,u=16+n()*40,f=r?s?l:202.4-a:s?u:220-u-a,p=r?c?u:220-u-o:c?l:202.4-o,m=1/0;for(let n=0;n<=1;n+=.25)for(let r=0;r<=1;r+=.25)m=Math.min(m,S(e*220+f+a*n,t*220+p+o*r));if(m<15)continue;d={x0:f,z0:p,x1:f+a,z1:p+o,isAlongX:r,seed:n()};let h=f+a/2,g=p+o/2;i.push(r?{x0:s?0:220,z0:g,x1:h,z1:g}:{x0:h,z0:c?0:220,x1:h,z1:g})}return{fields:r,yard:d,lanes:i}}const E=[];for(let e=0;e<7;e++)for(let t=0;t<7;t++)E.push(T(t,e));function D(e,t){let n=E[m(t,7)*7+m(e,7)];if(!n)throw Error(`no square ${e}, ${t}`);return n}const O=(e,t)=>e*Math.sin(t/220*Math.PI*2),k=1024,A=/* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));function j(e){A.setFloat32(0,e);let t=A.getUint32(0),n=t>>>16&32768,r=(t>>>23&255)-127;return r<-24?n:r<-14?(n|1024>>-r-14)+((t&8388607)>>-r-1):(n|r+15<<10)+((t&8388607)>>13)}const M={[d.Pasture]:[[.068,.076,.03],[.125,.108,.046],.34],[d.Wheat]:[[.27,.185,.075],[.34,.245,.108],.96],[d.Rows]:[[.033,.055,.019],[.049,.075,.025],.74],[d.Plowed]:[[.078,.047,.03],[.108,.069,.044],0],[d.Hay]:[[.088,.102,.034],[.122,.126,.045],.1],[d.Stubble]:[[.215,.162,.09],[.275,.212,.122],.15]},N=[.15,.12,.055],P=(...e)=>new Uint32Array(new Uint8Array(e).buffer)[0]??0,F=(e,t)=>P(Math.sqrt(e[0])*255,Math.sqrt(e[1])*255,Math.sqrt(e[2])*255,t),I=F(N,130);function L(e){let[t,n,r]=M[e.crop],i=r=>t[r]*(1-e.seed)+n[r]*e.seed;return{tint:F([i(0),i(1),i(2)],r*(.86+e.seed*.28)*200),way:P(e.crop*40,e.isAlongZ?255:0,e.seed*255,e.round?255:e.bend*8)}}function R(e){let t=new Float64Array(k),n=new Float64Array(k),r=new Uint8Array(k),i=new Uint8Array(k),a=new Float64Array(k),o=new Float64Array(k);for(let s=0;s<k;s++){let c=(s+.5)/k*f,l=(e(c+1)-e(c-1))/2;t[s]=c,r[s]=Math.floor(c/220),n[s]=c-(r[s]??0)*220,i[s]=u(c)>10?0:1,a[s]=e(c),o[s]=Math.sqrt(1+l*l)}return{at:t,inside:n,square:r,isRoad:i,bank:a,stretch:o}}const z=e=>{let t=e+f/2,n=(t>=f?t-f:t)+f;return(n>=f?n-f:n)-f/2},B=(e,t)=>e>0&&t>0?-Math.hypot(e,t):-Math.max(e,t);function V(e,t,n,r,i,a,o,s,c){let l=j(60),u=j(200),d=j(-60),{fields:f,lanes:m,yard:h}=D(s.square[r]??0,c.square[a]??0),g=p,_=207.4,v=i-r,y=s.inside.slice(r,i),b=s.at.slice(r,i),x=s.bank.slice(r,i),S=s.stretch.slice(r,i),C=f.map(L),w=f.map(e=>y.map(t=>e.bend&&!e.isAlongZ?O(e.bend,t):0)),T=new Float64Array(v),E=new Int8Array(v),A=new Float64Array(v);for(let i=a;i<o;i++){let a=c.at[i]??0,o=c.inside[i]??0;T.fill(-99),E.fill(-1),A.fill(99),f.forEach((e,t)=>{let{x0:n,x1:r,z0:i,z1:a,round:s,bend:c}=e;if(s){let e=o-(i+a)/2;for(let i=0;i<v;i++){let a=s-Math.hypot((y[i]??0)-(n+r)/2,e);a<0?T[i]=Math.min(T[i]??0,-a):(T[i]=a,E[i]=t)}return}let l=c&&e.isAlongZ?O(c,o):0,u=w[t]??y;for(let e=0;e<v;e++){let s=y[e]??0,d=s-l,f=o-(u[e]??0),p=Math.max(n-d,d-r),m=Math.max(i-f,f-a),h=T[e]??0;if(-Math.max(p,m)<=h)continue;let v=B(p,m);c&&(v=Math.min(v,s-g,_-s,o-g,_-o)),v>h&&(T[e]=v,E[e]=t)}});for(let e of m){let t=e.x1-e.x0,n=e.z1-e.z0;for(let r=0;r<v;r++){let i=y[r]??0,a=Math.min(1,Math.max(0,((i-e.x0)*t+(o-e.z0)*n)/(t*t+n*n))),s=Math.abs(i-e.x0-t*a),c=Math.abs(o-e.z0-n*a);A[r]=Math.min(A[r]??0,s<1e-9||c<1e-9?Math.max(s,c):Math.hypot(s,c))}}let p=c.bank[i]??0,D=c.stretch[i]??1,M=c.isRoad[i];for(let c=0;c<v;c++){let f=y[c]??0,m=A[c]??0,g=Math.min(Math.abs(z(a-(x[c]??0)))/(S[c]??1),Math.abs(z((b[c]??0)-p))/D),_=h?B(Math.max(h.x0-f,f-h.x1),Math.max(h.z0-o,o-h.z1)):-99,v=Math.min(T[c]??0,g-9,m-2.6,-_-1.5),w=C[E[c]??-1],O=i*k+r+c;e[O*4]=j(Math.max(-60,Math.min(120,v))),e[O*4+1]=m<60?j(m):l,e[O*4+2]=g<200?j(g):u,e[O*4+3]=_>-60?j(_):d,t[O]=w&&!s.isRoad[r+c]&&!M?w.tint:I,n[O]=w?w.way:0}}}const H=2048,U=1024;function W(){let e;typeof document>`u`?e=new OffscreenCanvas(H,U):(e=document.createElement(`canvas`),e.width=H,e.height=U);let t=e.getContext(`2d`,{willReadFrequently:!0});if(!t)throw Error(`No canvas to draw the leaves on.`);let n=4242,r=()=>(n=n*16807%0x7fffffff)/0x7fffffff,i=e=>(r()-.5)*2*e,a=(e,t=r(),n=r())=>`rgb(${Math.max(2,Math.min(255,e*255))},${t*255},${n*255})`,o=(e,n,i,o,s,c,l=.4)=>{let u=Math.cos(i),d=Math.sin(i),f=r(),p=r(),m=(t,r)=>[e+t*u-r*d,n+t*d+r*u],h=m(o,0);for(let r of[1,-1]){let i=m(o*l,s*r);t.fillStyle=a(c*(r>0?1.14:.9),f,p),t.beginPath(),t.moveTo(e,n),t.quadraticCurveTo(i[0],i[1],h[0],h[1]),t.closePath(),t.fill()}},s=(e,n,r,i,o,s,c,l)=>{t.strokeStyle=a(s,c,l),t.lineWidth=o,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke()},c=(e,t,n,r,a,o,c,l)=>{let u=n;for(let n=0;n<c;n++){let d=e+Math.cos(u)*r/c,f=t+Math.sin(u)*r/c;s(e,t,d,f,Math.max(1.2,a*(1-n/c)),.2,.3,.5),e=d,t=f,u+=i(o),l(e,t,u,(n+1)/c)}},l=-Math.PI/2,u=(e,t)=>e>10&&t>10&&e<502&&t<506,d=(e,t,n,a,s,l)=>{let d=Array.from({length:5},()=>[1+Math.floor(r()*5),r()*6.28,.05+r()*.07]),f=e=>d.reduce((t,[n,r,i])=>t+Math.sin(e*n+r)*i,.78)*512*.5;for(let d=0;d<e;d++)for(let p=0;p<t;p++){let m=p/t*Math.PI*2+d*.7+i(.3),h=d/Math.max(1,e-1);c(256+i(26),256+i(26),m,f(m)*(.62+r()*.44),3.4,.2,n,(e,t,n,c)=>{if(!(c<.14))for(let d=0;d<a;d++){let a=e+i(s*1.05),d=t+i(s*1.05),f=s*(.72+r()*.5);u(a,d)&&o(a,d,n+i(1.7),f,f*l*(.7+r()*.5),.2+h*.2+c*.1+r()*.2)}})}},f={0:()=>d(4,13,11,3,19,.62),1:()=>d(4,15,12,4,14.5,.46),5:()=>d(5,20,13,5,13,.55),2:()=>{let e=(t,n,a,o,c,d)=>{let f=Math.max(3,Math.round(o/13)),p=a;for(let a=0;a<f;a++){let m=a/f,h=t+Math.cos(p)*o/f,g=n+Math.sin(p)*o/f;if(!u(h,g))return;if(s(t,n,h,g,c===0?5:5.4-m*2.4,.1+d*.12+c/3*.12+m*.24+r()*.14),t=h,n=g,p+=i(.16)+(l-p)*.03,!(c>=3))for(let i of[-1,1])r()<(c===0?.36:.62)&&e(t,n,p+i*(.45+r()*.45),(c===0?215.04*(1.04-m)**.9*Math.min(1,.4+m*3):o*.4*(1.1-m))*(.45+r()*.75)+7,c+1,d)}};for(let t=0;t<2;t++)e(256+i(8),508,l+i(.1),512*(.84+r()*.09),0,t)},3:()=>{let e=(e,t,n,i,a)=>{for(let o of[-1,1])for(let c=0;c<2;c++){let c=n+o*(.4+r()*.55),l=i*(.7+r()*.6);s(e,t,e+Math.cos(c)*l,t+Math.sin(c)*l,1.9,a+r()*.16)}};c(256,508,l+i(.05),476.16,6,.06,21,(t,n,i,a)=>{e(t,n,i,12,.1+a*.3);for(let o of[-1,1]){if(r()<.24)continue;let s=256*Math.min(1,.3+a*2.6)*(1.02-a)**.8*(.4+r()*.75);c(t,n,i+o*(.52+r()*.26),s,2.2,.035,Math.max(3,Math.round(s/5)),(t,n,r,i)=>{u(t,n)&&e(t,n,r,9*(1.2-i*.75),.07+i*.36)})}})},4:()=>{for(let e=0;e<34;e++)c(512*(.08+r()*.84),512*(.03+r()*.26),Math.PI/2+i(.3),512*(.4+r()*.38),2,.09,20,(t,n,a)=>{for(let s of[-1,1])for(let c=0;c<2;c++)u(t,n)&&o(t+i(3),n+i(3),a+s*(.3+r()*.45),23+r()*13,4.4,.2+e/34*.22+r()*.24)})},6:()=>{for(let e=0;e<150;e++){let t=e/150,n=256+i(163.84),a=512*(.35+r()*.58)*(1.06-t*.35),c=(n-256)*.6+i(102.4),d=r(),f=e=>[n+c*e*e,515-a*e];for(let e=0;e<9;e++){let[n,r]=f(e/9),[i,a]=f((e+1)/9);u(i,a)&&s(n,r,i,a,2.4*(1-e/9*.7),.16+e/9*.2+t*.12,d)}if(e%3==0)for(let e=0;e<22;e++){let[t,n]=f(.76+e/22*.24);u(t,n)&&o(t,n,l+(e%2?1:-1)*(.4+r()*.5),7+r()*5,2,.32+r()*.22)}else if(e%6==1)for(let e=0;e<13;e++){let[t,n]=f(.1+e/13*.62);u(t,n)&&o(t,n,l+(e%2?1:-1)*(.7+r()*.6),38*(1.1-e/15),8,.16+r()*.22)}}},7:()=>{for(let e=0;e<15;e++){let t=e*2.39996,n=184.32*Math.sqrt((14.5-e)/15),a=256+Math.cos(t)*n+i(16),s=256+Math.sin(t)*n*.92+i(16),c=512*(.075+r()*.06);for(let e=0;e<210;e++){let t=r()*6.283,n=c*(r()**.6+(e%7==0?.35:0)),l=a+Math.cos(t)*n*1.25,d=s+Math.sin(t)*n,f=.26-(d-s)/c*.09+e/210*.12;u(l,d)&&o(l,d,t+i(1),9+r()*6,5,f+r()*.16)}}}};for(let e=0;e<8;e++)t.save(),t.beginPath(),t.rect(e%4*512,Math.floor(e/4)*512,512,512),t.clip(),t.translate(e%4*512,Math.floor(e/4)*512),t.lineCap=`round`,f[e](),t.restore();return t.getImageData(0,0,H,U).data}function G(e){let t=[{data:new Uint8Array(e),width:H,height:U}];for(let e=t[0];e&&(e.width>1||e.height>1);e=t[t.length-1]){let n=Math.max(1,e.width>>1),r=Math.max(1,e.height>>1),i=new Uint8Array(n*r*4);for(let t=0;t<r;t++)for(let r=0;r<n;r++){let a=0,o=0,s=0,c=0;for(let n=0;n<4;n++){let i=(Math.min(e.height-1,t*2+(n>>1))*e.width+Math.min(e.width-1,r*2+(n&1)))*4,l=e.data[i+3]??0;a+=(e.data[i]??0)*l,o+=(e.data[i+1]??0)*l,s+=(e.data[i+2]??0)*l,c+=l}let l=(t*n+r)*4;c>0&&(i[l]=a/c,i[l+1]=o/c,i[l+2]=s/c),i[l+3]=c/4}t.push({data:i,width:n,height:r})}for(let e=t.length-2;e>=0;e--){let n=t[e],r=t[e+1];if(n&&r)for(let e=0;e<n.height;e++)for(let t=0;t<n.width;t++){let i=(e*n.width+t)*4;if(n.data[i+3])continue;let a=(Math.min(r.height-1,e>>1)*r.width+Math.min(r.width-1,t>>1))*4;for(let e=0;e<3;e++)n.data[i+e]=r.data[a+e]??0}}let[n]=t;if(!n)return t;for(let e=0;e<8;e++){let r=(t,n)=>{let r=t.width/4,i=t.height/2;for(let a=Math.floor(e/4)*i;a<(Math.floor(e/4)+1)*i;a++)for(let i=e%4*r;i<(e%4+1)*r;i++)n((a*t.width+i)*4+3)},i=0;r(n,e=>i+=+((n.data[e]??0)>127)),i*=(e===2?.72:1)/262144;for(let e of t.slice(1)){if(e.width/4<4)break;let t=/* @__PURE__ */ new Uint32Array(256);r(e,n=>t[e.data[n]??0]++);let n=i*(e.width/4)*(e.height/2),a=255;for(;a>1&&n>0;)n-=t[a--]??0;r(e,t=>e.data[t]=Math.min(255,(e.data[t]??0)*127.5/a))}}return t}const K=()=>G(W());function q(e,t,n,r){let i=Math.imul(e,374761393)^Math.imul(t,668265263)^Math.imul(n,873357470)^Math.imul(r,0x5f356495);return i=Math.imul(i^i>>>13,0x4bf19f61),((i^=i>>>16)>>>0)/4294967296}const J=e=>e*e*(3-2*e);function Y(e,t,n,r,i){let a=new Float64Array(n**3);for(let e=0,t=0;e<n;e++)for(let i=0;i<n;i++)for(let o=0;o<n;o++)a[t++]=q(o,i,e,r);let o=new Uint8Array(t),s=new Uint8Array(t),c=new Float64Array(t),l=new Float64Array(t);for(let e=0;e<t;e++){let r=e/t*n;o[e]=Math.floor(r),s[e]=(Math.floor(r)+1)%n,l[e]=J(r-Math.floor(r)),c[e]=1-(l[e]??0)}let u=0;for(let r=0;r<t;r++)for(let d=0;d<t;d++){let f=(o[r]??0)*n,p=(s[r]??0)*n,m=o[d]??0,h=s[d]??0,g=[(f+m)*n,(f+h)*n,(p+m)*n,(p+h)*n],_=c[d]??0,v=l[d]??0,y=c[r]??0,b=l[r]??0;for(let n=0;n<t;n++){let t=o[n]??0,r=s[n]??0,d=c[n]??0,f=l[n]??0,p=(a[g[0]+t]??0)*d*_*y+(a[g[0]+r]??0)*f*_*y+(a[g[1]+t]??0)*d*v*y+(a[g[1]+r]??0)*f*v*y+(a[g[2]+t]??0)*d*_*b+(a[g[2]+r]??0)*f*_*b+(a[g[3]+t]??0)*d*v*b+(a[g[3]+r]??0)*f*v*b;e[u]=(e[u]??0)+p*i,u++}}}function X(e,t,n){let r=new Float32Array(t**3*3);for(let e=0;e<t**3;e++)for(let t=0;t<3;t++)r[e*3+t]=q(e,t,7,n);let i=new Float64Array(e**3),a=e/t,o=/* @__PURE__ */ new Float64Array(27),s=/* @__PURE__ */ new Float64Array(27),c=/* @__PURE__ */ new Float64Array(27),l=/* @__PURE__ */ new Float64Array(27);for(let n=0;n<t**3;n++){let u=n%t,d=Math.floor(n/t)%t,f=Math.floor(n/t**2);for(let e=0;e<27;e++){let n=u+e%3-1,i=d+Math.floor(e/3)%3-1,a=f+Math.floor(e/9)-1,l=((n+t)%t+t*((i+t)%t+t*((a+t)%t)))*3;o[e]=n+(r[l]??0),s[e]=i+(r[l+1]??0),c[e]=a+(r[l+2]??0)}for(let n=f*a;n<(f+1)*a;n++){for(let r=0;r<27;r++){let i=(c[r]??0)-n/e*t;l[r]=i*i}for(let r=d*a;r<(d+1)*a;r++){let c=r/e*t;for(let d=u*a;d<(u+1)*a;d++){let a=d/e*t,u=9;for(let e=0;e<27;e++){let t=(o[e]??0)-a,n=(s[e]??0)-c,r=t*t+n*n+(l[e]??0);r<u&&(u=r)}i[(n*e+r)*e+d]=1-Math.min(1,Math.sqrt(u))}}}}return i}const Z={leaves:K,noise:function(){let e=new Uint8Array(64**3*4),t=new Float64Array(64**3);Y(t,64,4,1,.5),Y(t,64,8,2,.3),Y(t,64,16,3,.2);let n=X(64,4,11),r=X(64,8,23),i=X(64,16,37);for(let a=0,o=0;a<64**3;a++){let s=t[a]??0,c=r[a]??0,l=i[a]??0,u=(n[a]??0)*.6+c*.28+l*.12,d=s*.45+u*.55;e[o++]=Math.min(255,Math.max(0,(d-.22)*1.75*255)),e[o++]=c*255,e[o++]=l*255,e[o++]=Math.min(255,Math.max(0,(s-.2)*1.66*255))}return e},fields:function(){let e=new Uint16Array(k*k*4),t=new Uint8Array(k*k*4),n=new Uint8Array(k*k*4),r=new Uint32Array(t.buffer),i=new Uint32Array(n.buffer),a=R(g),o=R(_),s=(e,t)=>{let n=t;for(;n<1024&&e[n]===e[t];)n++;return n};for(let t=0;t<k;t=s(o.square,t))for(let n=0;n<k;n=s(a.square,n))V(e,r,i,n,s(a.square,n),t,s(o.square,t),a,o);return{near:e,tints:t,ways:n}},model:async function(e){let t=await l(e),n=t.indexOf(10),{meshes:r,...i}=JSON.parse(new TextDecoder().decode(t.subarray(0,n))),a={...i,meshes:{}},o=n+1;for(let[e,{corners:n,index:i}]of Object.entries(r)){let r=(e,r,i,a)=>{for(let s=0;s<r;s++){let c=0;for(let l=0;l<n;l++){let u=(t[o+l]??0)+(i>1?(t[o+n+l]??0)*256:0);c+=u&1?-(u+1)/2:u/2,e[l*r+s]=(i>1?c:a<1?c<<24>>24:c&255)*a}o+=n*i}return e},s={position:r(new Float32Array(n*3),3,2,4/16383),normal:r(new Float32Array(n*3),3,1,1/127),uv:r(new Float32Array(n*2),2,2,1/16383),tone:r(new Uint8Array(n*4),4,1,1),make:r(new Uint8Array(n*4),4,1,1)},c=new Uint32Array(i),l=0;for(let e=0;e<i;e++){let n=l-((t[o+e]??0)+(t[o+i+e]??0)*256+(t[o+i*2+e]??0)*65536);c[e]=n,n===l&&l++}o+=i*3,a.meshes[e]={...s,index:c}}return a},plain:async function(e){let t=await l(e),n=t.indexOf(10),r=JSON.parse(new TextDecoder().decode(t.subarray(0,n))),i={},a=n+1;for(let[e,n]of Object.entries(r))for(let[r,o]of Object.entries(n)){let n=new Uint16Array(o),s=0;for(let e=0;e<o;e++)s=s+(t[a+e]??0)+(t[a+o+e]??0)*256&65535,n[e]=s;a+=o*2,i[`${e}.${r}`]=n}return i},join:c},Q=async(e,t)=>await Z[e](...t);function*$(e){if(ArrayBuffer.isView(e))yield e.buffer;else if(e&&typeof e==`object`)for(let t of Object.values(e))yield*$(t)}self.onmessage=async({data:[e,t,n]})=>{let r=self.postMessage.bind(self),i=performance.now();try{let a=await Q(t,n);r([e,a,void 0,performance.now()-i],[...new Set($(a))])}catch(t){r([e,void 0,String(t)])}};';
// 2605
var v_ =
    typeof self < `u` &&
    self.Blob &&
    new Blob([`URL.revokeObjectURL(import.meta.url);`, __], { type: `text/javascript;charset=utf-8` });
// 2609
function LoadWorker(e) {
  let t;
  try {
    if (!(t = v_ && (self.URL || self.webkitURL).createObjectURL(v_))) throw ``;
    let n = new Worker(t, { type: `module`, name: e?.name });
    return (
      n.addEventListener(`error`, () => {
        (self.URL || self.webkitURL).revokeObjectURL(t);
      }),
      n
    );
  } catch {
    return new Worker(`data:text/javascript;charset=utf-8,` + encodeURIComponent(__), {
      type: `module`,
      name: e?.name,
    });
  }
}
// 2627
function afterVisibleSeconds(e, t) {
  let n = e,
    r = setInterval(() => {
      (typeof document < `u` && document.hidden) || --n > 0 || (clearInterval(r), t());
    }, 1e3);
  return () => clearInterval(r);
}
// 2634
var x_ = 0.4;
// 2635
var S_ = 0.444;
// 2636
var REAR_AXLE = -1.36;
// 2637
var FRONT_AXLE = 1.32;
// 2638
var T_ = 0.875;
// 2639
var DRIVER = { half: 0.225, floor: 0.1, pivot: 0.13, cups: 0.27, lift: [0.42, 0.88, 1.12] };

export { CALL, DRIVER, EVENT, FRONT_AXLE, LoadWorker, PAINT_COLORS, REAR_AXLE, S_, T_, afterVisibleSeconds, autoSlamSide, callFor, createRaceHud, emitEvent, isSameMoment, isThreat, onEvent, paintColor, x_ };

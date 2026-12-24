import { V as T, au as it } from './three.module-DmVVhVvg.js';
import { l as et } from './lifePose-DygOEbmG.js';
import { s as nt } from './mobileRigs-CpbNjA29.js';
import './preload-helper-ckwbz45p.js';
import './crowd-CNJqra3Q.js';
const E = 2 * Math.PI;
function V(t) {
  let i = t.rng;
  return ((i ^= i << 13), (i ^= i >>> 17), (i ^= i << 5), (t.rng = i), (i >>> 0) / 4294967296);
}
function _(t) {
  return t * t * (3 - 2 * t);
}
function at(t, i = !1) {
  const e = this,
    n = (e.time += t);
  if (n >= e.nextBlink || (!i && n >= e.nextLook)) {
    let o = e.rng;
    if (((o ^= o << 13), (o ^= o >>> 17), (o ^= o << 5), (e.rng = o), n >= e.nextBlink)) {
      ((e.start = e.nextBlink),
        (e.duration = 0.123 + (0.054 * (o & 255)) / 255),
        (e.double = e.reopen),
        (e.reopen = !e.reopen && ((o >>> 8) & 255) < 34));
      const w = (o >>> 16) / 65536;
      e.nextBlink += e.reopen ? 0.27 + 0.12 * w : 2.12 + 3.42 * w;
    } else
      ((e.fixation = e.nextLook),
        e.glance
          ? ((e.glance = e.lift = 0), (e.nextLook += 1.32 + (2.02 * (o >>> 16)) / 65536))
          : ((e.glance = e.side * (0.108 + (0.092 * (o & 255)) / 255)),
            (e.lift = (0.099 * ((o >>> 8) & 255)) / 255 - 0.052),
            ((o >>> 16) & 255) < 184 && (e.side = -e.side),
            (e.nextLook += 0.51 + (0.71 * (o >>> 24)) / 255)));
  }
  const c = e.duration ? (n - e.start) / e.duration : 1;
  ((e.blink = _(Math.max(0, Math.min(1, c / 0.32, (1 - c) / 0.44)))),
    (e.wind = Math.max(0, e.wind - t)),
    (e.effort = _(Math.min(1, e.wind / 3.9))),
    (e.period = e.rest / (1 + e.effort * 0.84)),
    (e.phase = (e.phase + (t * E) / e.period) % E),
    (e.breath = Math.sin(e.phase - 0.18 * Math.cos(e.phase)) * (1 + 0.49 * e.effort)));
}
function ot(t) {
  const i = {
    reset: e,
    advance: at,
    exert(n) {
      i.wind = n + 4.3;
    },
  };
  function e() {
    ((i.rng = Math.imul(t + 1, 2654435761) || 1),
      (i.rest = 3.22 + 0.66 * V(i)),
      (i.phase = E * V(i)),
      (i.nextBlink = 2.02 + 0.1 * Math.floor(5 * V(i))),
      (i.nextLook = 1.76 + 0.15 * V(i)),
      (i.side = V(i) < 0.5 ? -1 : 1),
      (i.wind = 0),
      (i.reopen = !1),
      (i.time = i.blink = i.start = i.duration = i.fixation = i.glance = i.lift = i.breath = i.effort = 0),
      (i.double = !1),
      (i.period = i.rest));
  }
  return (e(), i);
}
const { clamp: P, smoothstep: M } = it,
  { atan2: N, sin: G, cos: st, exp: Y, abs: $ } = Math,
  ct = (t) => N(G(t), st(t)),
  tt = 0.09;
function rt(t, i, e, n) {
  const c = new T(),
    o = new T(),
    w = new T(),
    { game: k } = t;
  return function (U, W) {
    var a, r;
    const B = i.group.position,
      O = e.head;
    (O.getWorldPosition(o), w.setFromMatrixColumn(O.matrixWorld, 2).normalize());
    const h = N(w.x, w.z),
      s = Math.asin(P(-w.y, -1, 1)),
      g = !k.started,
      j = t.live && ((a = k.ui) == null ? void 0 : a.aimDrag),
      l = t.target;
    let v = t.facing ?? i.group.rotation.y,
      x = 0,
      y = !1;
    if (
      (g
        ? (c.copy(k.camera.position), (y = !0))
        : j
          ? (k.screenDir(j.x, j.y, c), (v = N(c.x, c.z)))
          : l != null && l.pos && !l.dead && !l.gone
            ? (c.copy(l.pos), (c.y += (l.flyY || 0) + 0.72 * (l.height || o.y - B.y)), (y = !0))
            : t.live &&
              (r = k.input) != null &&
              r.mouseAim &&
              k.input.inside &&
              (c.copy(k.input.aim), (c.y = o.y), (y = !0)),
      y)
    ) {
      c.sub(o);
      const f = Math.sqrt(c.x * c.x + c.z * c.z);
      f > $(o.y - B.y) * 0.12 && ((v = N(c.x, c.z)), (x = -N(c.y, f)));
    }
    const p = ct(v - h),
      d = (1 - M($(p), 1.45, 2.55)) * (g ? 0.78 : 0.94),
      L = g ? 1 : y ? 0.26 : 0.8,
      z = P(p * d, -0.58, 0.58) + L * W.glance,
      b = P((x - s) * d, -0.29, 0.33) + L * W.lift,
      A = 1 - Y(-U * 39),
      m = 1 - Y(-U * 10),
      F = 1 - Y(-U * 6.2);
    ((n.eyeYaw += (P(z - n.yaw - n.neckYaw, -0.21, 0.21) - n.eyeYaw) * A),
      (n.eyePitch += (P(b - n.pitch - n.neckPitch, -0.13, 0.13) - n.eyePitch) * A));
    const R = g ? 0.17 : 0.38;
    ((n.yaw += (P(0.6 * z, -R, R) - n.yaw) * m),
      (n.pitch += (P(0.7 * b, g ? -0.105 : -0.18, g ? 0.105 : 0.2) - n.pitch) * m),
      (n.neckYaw += ((g ? 0.36 : 0.55) * n.yaw - n.neckYaw) * F),
      (n.neckPitch += ((g ? 0 : 0.1 * n.pitch) - n.neckPitch) * F));
  };
}
function xt(t, i) {
  return (
    i &&
    ((e, n, c) => {
      const o = i(e, n, c);
      return (o != null && o.fixedCostume && t.game.quality.mobile && nt(o), ft(o, t));
    })
  );
}
function ft(t, i, e) {
  if (!(t != null && t.fixedCostume) || t.life) return t;
  const n = et(t);
  if (!n.head) return t;
  const { group: c, play: o, update: w, flash: k, setDead: J, cancelAction: U, getAnchor: W } = t,
    { game: B } = i,
    O = n.head.position.length() / (n.head.parent.position.length() || 1),
    h = ot(Math.imul(i.variant || 0, 37) + ((O * 65536) | 0)),
    s = {
      x: 0,
      z: 0,
      moving: 0,
      brake: 0,
      yaw: 0,
      pitch: 0,
      neckYaw: 0,
      neckPitch: 0,
      eyeYaw: 0,
      eyePitch: 0,
      low: 0,
      pride: 0,
      cast: 0,
      hurt: 0,
      stop: 0,
      swing: 0,
      weight: 0,
    },
    g = Object.keys(s),
    j = rt(i, t, n, s);
  let l = !1,
    v = !1,
    x = !1,
    y = 0,
    p = 0,
    d = 0,
    L = 0,
    z = 0,
    b = 0,
    A = 0;
  function m(a = 0) {
    (n.restore(), h.reset());
    for (let r = 0; r < g.length; r++) s[g[r]] = 0;
    ((l = !1), (y = d = L = z = b = A = 0), (p = a), a || (x = !1));
  }
  function F(a) {
    var K;
    const r = c.position,
      f = r.x - s.x,
      H = r.z - s.z,
      D = t.height || n.head.getWorldPosition(R).y - r.y;
    (l && (f * f + H * H > D * D || a > 0.25) && m(Math.max(0, p - h.time)),
      (s.x = r.x),
      (s.z = r.z),
      (l = !0));
    const q = B.quality.tier === 'low';
    h.advance(a, q);
    const u = h.time,
      I = (s.weight = u > p ? M(u - p, 0, x ? tt : 0.17) : d ? A * (1 - M(u, y, y + d)) : 0);
    if (I === 0) return;
    const C = !!t.stepSide;
    if (!q && (!x || u > p)) {
      (n.gaze && j(a, h), B.over && (K = B.endInfo) != null && K.victory && !b && (b = u));
      const Q = b ? u - b : 0,
        X = i.frac ?? i.hp / i.maxHp;
      ((s.pride = M(Q, 0, 0.36) * (1 - M(Q, 1.3, 2.7))),
        (s.low += ((!b && Number.isFinite(X) ? 1 - M(X, 0.1, 0.34) : 0) - s.low) * (1 - Y(-a * 6))),
        (s.hurt += (M(z - u, 0, 0.45) - s.hurt) * (1 - Y(-a * 23))),
        (s.cast = M(L - u, 0, 0.51)),
        C && ((s.brake = u), (s.moving += (1 - s.moving) * (1 - Y(-a * 10)))));
      const S = u - s.brake,
        Z = s.moving * Y(-S * 4.4);
      ((s.stop = Z * G(14 * S)),
        (s.swing = Z * 0.14 * G(11 * S)),
        !C && S > 1.4 && (s.moving = s.swing = s.stop = 0));
    }
    n.apply(s, h, I, q, C ? 0.22 : 1);
  }
  const R = new T();
  return (
    (t.life = { pose: n, rhythm: h, state: s, advance: F, reset: m }),
    t.palms && (t.palms.owner = i),
    (t.expression && !n.gaze && n.info.breath === 'native' && !n.info.loose.length) ||
      ((t.update = function (a) {
        (n.restore(), w.call(t, a), v || F(a));
      }),
      (t.play = function (a, r = 0.5, f) {
        var H;
        if (
          ((x = f == null && (a === 'attack' || a === 'attack2' || a === 'hit' || a === 'dash')),
          x ? n.swap() : n.restore(),
          !v)
        ) {
          const D = (H = i.sect) == null ? void 0 : H.skills[f],
            q = (D == null ? void 0 : D.delay) || 0,
            u = a === 'castUp' && n.recovery ? (f === 4 ? n.recovery.ult : n.recovery.castUp) : 0,
            I = h.time;
          ((A = s.weight), (d = x ? Math.min(tt, r) : Math.min(0.095, q * 0.64)), (y = I));
          const C = Math.max(r, q, u || 0, 0.05);
          ((p = Math.max(p, I + C)),
            a === 'hit'
              ? (z = p + 0.37)
              : ((L = p + 0.49), (f > 0 || (a !== 'attack' && a !== 'attack2')) && h.exert(C)));
        }
        (o.call(t, a, r, f), x && n.swap());
      }),
      (t.flash = function (a) {
        ((z = h.time + 0.47), k.call(t, a));
      }),
      (t.cancelAction = function () {
        (m(), U.call(t));
      }),
      (t.setDead = function (a) {
        ((v !== !!a || !a) && m(), (v = !!a), J.call(t, a));
      }),
      (t.getAnchor = function (a, r) {
        if (!n.joints || (!t.palms && a !== 'head' && a !== 'chest')) return W.call(t, a, r);
        n.swap();
        const f = W.call(t, a, r);
        return (n.swap(), f);
      })),
    t
  );
}
export { ft as addLife, xt as livingHero };

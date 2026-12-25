import { o as _l, bt as pc, En as is, $t as go, F as as, V as nc, en as gc, on as eu, an as dc, Bt as ns, jt as cl, zt as hu, Zt as sc, Lt as cs, nn as gl, tn as iu, rn as ru, in as ol, Nt as us, It as os, Rt as _s } from './parts-rNNH5cEj.js';
import { n as Q } from './lang-D9csGyPz.js';
import { v as Z, u as od, d as _u, t as ad } from './classes-BBJhPp0P.js';
import { t as $, _ as dd, m as ef, a as fd, r as af, x as cf, S as ud, n as tf, h as hd, f as md, s as of } from './abilities-BijQv1Pl.js';
import { rn as _n, Sn as z, P as N, R as R, an as me, gt as ut, q as hn, lt as K, Zt as U, W as H, dt as it, nn as ln, un as ir, St as B, ln as G, Xt as se, ur as ar, wr as dr, $r as t, Fn as m, F as p, yn as gr, wn as ur, yr as _r } from './nodes-CZbcYd5U.js';
import { l as ui, i as li, t as _i, d as ai, n as fi, r as hi, s as gi, c as ii, o as pi, a as ri } from './world-3qRJ45ut.js';
import { t as mo } from './preload-helper-BX4g8YCu.js';
var __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
  (m.f = [
    'assets/lovegarden-BX8w37Fj.js',
    'assets/nodes-CZbcYd5U.js',
    'assets/rolldown-runtime-P3Pd_6ND.js',
    'assets/bare-BWEzrbH-.js',
    'assets/world-3qRJ45ut.js',
    'assets/lang-D9csGyPz.js',
    'assets/meshopt_decoder.module-DcjYmQN6.js',
    'assets/characters-BtbWIVTV.js',
    'assets/abilities-BijQv1Pl.js',
    'assets/audio-BLBuCkCT.js',
    'assets/classes-BBJhPp0P.js',
    'assets/panels-C3qJxo08.js',
    'assets/parts-rNNH5cEj.js',
    'assets/parts-RimlRJyS.css',
    'assets/panels-CFW7tdLl.css',
    'assets/vfx-BXEJCHVP.js',
    'assets/lights-Ct94mnQr.js',
  ]),
) => i.map((i) => d[i]);
function _y(e = 1) {
  let t = 0x9e3779b9 ^ e,
    n = 608135816 ^ Math.imul(e, 0x85ebca6b),
    r = 0xb7e15162,
    i = 1,
    a = () => {
      ((t |= 0), (n |= 0), (r |= 0), (i |= 0));
      let e = (((t + n) | 0) + i) | 0;
      return (
        (i = (i + 1) | 0),
        (t = n ^ (n >>> 9)),
        (n = (r + (r << 3)) | 0),
        (r = (r << 21) | (r >>> 11)),
        (r = (r + e) | 0),
        (e >>> 0) / 4294967296
      );
    };
  for (let e = 0; e < 12; e++) a();
  return {
    next: a,
    range: (e, t) => e + (t - e) * a(),
    chance: (e) => a() < e,
    bell: (e, t) => e + ((t - e) * (a() + a() + a())) / 3,
    pick: (e) => e[Math.floor(a() * e.length)],
  };
};
var l3 = 19.29110527;
var u3 = 7.955547;
var d3 = 4.5;
var f3 = 2.5;
function p3(e, t, n, r) {
  let i = t.fwd,
    a = t.strafe,
    o = Math.hypot(i, a);
  o > 1 && ((i /= o), (a /= o));
  let s = (i < -0.01 ? d3 : 7) * n,
    c = Math.sin(e.yaw),
    l = Math.cos(e.yaw);
  return ((r.x = (c * i - l * a) * s), (r.z = (l * i + c * a) * s), o > 0.01 && s > 0);
};
var m3 = {
  x: 0,
  z: 0
};
function h3(e, t, n, r, i) {
  let {
    pos: a,
    vel: o
  } = e,
  s = 0;
  if (!e.grounded) {
    if (e.flags?.rooted && !e.knocked) o.x = o.z = 0;
    else if (!e.nudged && !e.knocked && o.x === 0 && o.z === 0 && p3(e, t, Math.min(1, n), m3)) {
      let t = Math.min(1, f3 / (Math.hypot(m3.x, m3.z) || 1));
      ((o.x = m3.x * t), (o.z = m3.z * t), (e.nudged = !0));
    }
    let c = (o.y + Math.sqrt(Math.max(0, o.y * o.y + 2 * l3 * Math.max(0, a.y)))) / l3,
      l = Math.min(r, c);
    if (
      ((a.y += o.y * l - 0.5 * l3 * l * l),
        (o.y -= l3 * l),
        (a.x += o.x * l),
        (a.z += o.z * l),
        ui(a, null, e.radius, e.area, e.side, i),
        c > r)
    )
      return 0;
    ((s = -o.y), (a.y = 0), (o.y = 0), (e.grounded = !0), (e.knocked = !1), (e.nudged = !1), (r -= l));
  }
  return (
    p3(e, t, n, m3),
    (o.x = m3.x),
    (o.z = m3.z),
    (a.x += o.x * r),
    (a.z += o.z * r),
    ui(a, o, e.radius, e.area, e.side, i),
    s
  );
};
function g3(e) {
  let {
    sim: t,
    list: n,
    projectiles: r,
    now: i,
    emit: a,
    later: o,
    aura: s,
    applyAura: c,
    removeAura: l,
    sustain: u,
    damage: d,
    heal: f,
    shoot: p,
    addZone: m,
    besideMe: h,
    teleport: g,
    around: _,
    inCone: v,
    incapacitate: y,
    strip: b,
    los: x,
    chest: S,
    evades: C,
    hardCC: w,
    enterCombat: T,
    unstealth: E,
    setStacks: D,
    gain: O,
    worstOn: k,
    goodMagic: A,
    lift: j,
  } = e,
  M = (e, t, n) =>
    o(i() + t.windup, () => {
      !e.dead && !w(e) && n();
    }),
    N = (e, t) => n.filter((n) => n.team === e.team && !n.dead && gc(n.pos, e.pos) <= t),
    P =
    (e = () => ({})) =>
    (t, n, r) => {
      c(t, t, r.id, r.dur, e(t, r));
    },
    F = (e, t, n, {
      then: r,
      done: i,
      melee: a = !1
    } = {}) =>
    M(e, t, () => {
      let o = 0;
      for (let i of n()) {
        if (i.flags.incapacitated || !x(e, i)) continue;
        let n = t.school === `fysisk` && C(i, e, a);
        ((o += d(e, i, t.damage, t.school, t.id, {
          melee: a
        })), !i.dead && !n && r?.(i));
      }
      i?.(o);
    }),
    I = (e, t) => (n) => c(e, n, t.id, t.slowDur, {
      slow: t.slow
    }),
    ee = (e, t, n) => {
      m(e, n, h(e, 1.15), n.dur);
    },
    L = (e, t, n) => {
      let r = k(t, n.cleans);
      r && j(e, t, r, n.id);
    },
    R = (e, t, n) => ({
      dot: n.dot,
      school: n.school
    }),
    te = {
      kastoks: (e, t, n) => M(e, n, () => p(e, t, n)),
      jordtramp: (e, t, n) => F(e, n, () => _(e, n.radius), {
        then: I(e, n)
      }),
      kjempesprang(e, t, n, r) {
        let i = {
          x: r.x,
          y: 0,
          z: r.z
        };
        ui(i, null, e.radius, `arena`, e.side, !0);
        let o = Math.hypot(i.x - e.pos.x, i.z - e.pos.z),
          s = n.leap.dur * (0.55 + 0.45 * Math.min(1, o / n.range));
        ((e.motion = {
            kind: `leap`,
            ability: n.id,
            from: {
              x: e.pos.x,
              z: e.pos.z
            },
            to: i,
            t: 0,
            dur: s,
            up: n.leap.up * (0.4 + 0.6 * Math.min(1, o / n.range)),
          }),
          (e.vel.x = (i.x - e.pos.x) / s),
          (e.vel.z = (i.z - e.pos.z) / s),
          (e.grounded = !1),
          a(`leap`, {
            src: e.id,
            ability: n.id,
            pos: {
              ...e.pos
            },
            to: i,
            dur: s
          }));
      },
      dekkvenn(e, t, n) {
        let r = Math.max(0.1, (gc(e.pos, t.pos) - 2.4) / n.chargeSpeed);
        ((e.motion = {
            kind: `charge`,
            ability: n.id,
            dst: t.id,
            until: i() + r + 0.6
          }),
          a(`charge`, {
            src: e.id,
            dst: t.id,
            ability: n.id,
            dur: r,
            pos: {
              ...e.pos
            },
            to: {
              ...t.pos
            },
          }));
      },
      speilvern: P(),
      oksevern: P(),
      jernvilje: P(),
      samlingsrop(e, t, n) {
        for (let t of N(e, n.radius)) c(e, t, n.id, n.dur, {
          bonus: Math.round(t.hpMax * n.bonusHp)
        });
      },
      krigsbanner: ee,
      flammestot: (e, t, n) =>
        M(e, n, () => {
          (d(e, t, n.damage, n.school, n.id), t.dead || c(e, t, n.id, n.dotDur + 0.05, R(e, t, n)));
        }),
      lavaskudd: (e, t, n) => p(e, t, n),
      livsbolge(e, t, n) {
        let r = 1 + e.boost;
        (f(e, t, n.heal, n.id), c(e, t, n.id, n.hotDur + 0.05, {
          hot: n.hot * r
        }));
      },
      kjedehjelp(t, r, s) {
        let c = [r.id],
          l = s.heal * (1 + t.boost);
        t.boost = 0;
        let u = (r, l, d, p) => {
          if (l.dead) return;
          (a(`projectile`, {
              src: r.id,
              dst: l.id,
              ability: s.id,
              school: s.school,
              projectileId: e.nextId(),
              pos: S(r),
              to: S(l),
              instant: !0,
              dur: s.jumpDelay,
            }),
            f(t, l, d, s.id));
          let m =
            p &&
            n
            .filter(
              (e) =>
              e.team === t.team &&
              !e.dead &&
              !c.includes(e.id) &&
              e.hp < e.hpMax &&
              gc(e.pos, l.pos) < s.jumpRange &&
              x(l, e),
            )
            .sort((e, t) => e.hp / e.hpMax - t.hp / t.hpMax)[0];
          m && (c.push(m.id), o(i() + s.jumpDelay, () => u(l, m, d * s.jumpMult, p - 1)));
        };
        u(t, r, l, s.jumps);
      },
      forfedre: P(),
      rens: L,
      utrensk(e, t, n) {
        T(t);
        let r = A(t);
        r && j(e, t, r, n.id);
      },
      lenketotem: ee,
      vekketotem: ee,
      slukertotem: ee,
      rotgrep: (e, t, r) =>
        M(e, r, () => {
          for (let i of n)
            i.team !== e.team &&
            !i.dead &&
            (i === t || (gc(i.pos, t.pos) <= r.radius && !i.flags.incapacitated && !i.stealth)) &&
            (T(i), E(i), c(e, i, r.id, r.root));
        }),
      andeskall: P((e, t) => ({
        reduce: t.reduce
      })),
      kastedolk: (e, t, n) => M(e, n, () => p(e, t, n)),
      dvaletak: (e, t, n) =>
        M(e, n, () => {
          gc(e.pos, t.pos) <= n.range + 1.5 && y(e, t, n);
        }),
      bladrytme(e, t, n) {
        let r = e.combo;
        ((e.combo = 0),
          c(e, e, n.id, n.dur + n.durPerCombo * r, {
            swingFast: n.swingFast,
            swingGain: n.swingGain
          }));
      },
      sargift: P(),
      bladvirvel: (e, t, n) =>
        F(e, n, () => _(e, n.radius), {
          melee: !0,
          done: (t) => {
            t && (e.combo = Math.min(5, e.combo + n.combo));
          },
        }),
      kvikkfot: P((e, t) => ({
        fast: t.speed
      })),
      skyggekappe(e, t, n) {
        for (let t of [...e.auras])
          af[t.id].harmful && [`magi`, `forbannelse`].includes(af[t.id].dispel) && l(e, t, `dispel`);
        c(e, e, n.id, n.dur);
      },
      roykteppe(e, r, i) {
        let a = m(e, i, e.pos, i.dur);
        for (let r of n)
          r.team !== e.team &&
          !r.dead &&
          r.targetId &&
          t.unit(r.targetId) &&
          gc(r.pos, a.pos) <= a.radius != gc(t.unit(r.targetId).pos, a.pos) <= a.radius &&
          (r.autoOn = !1);
      },
      blodeliksir(e, t, n) {
        c(e, e, n.id, n.hotDur + 0.05, {
          hot: (e.hpMax * n.hotPct) / n.hotDur
        });
      },
      forvandling(e, t, n) {
        y(e, t, n, null, {
          extra: {
            hot: t.hpMax * n.regen,
            self: !0
          }
        });
      },
      isspyd: (e, t, n) => M(e, n, () => p(e, t, n)),
      flammesmell: (e, t, n) => M(e, n, () => d(e, t, n.damage, n.school, n.id)),
      brennmerke: (e, t, n) =>
        M(e, n, () => {
          (T(t), c(e, t, n.id, n.dotDur + 0.05, R(e, t, n)));
        }),
      iskjegle: (e, t, n) => F(e, n, () => v(e, n), {
        then: I(e, n)
      }),
      frostring(e, t, n, r) {
        let a = {
          x: r.x,
          y: 0,
          z: r.z
        };
        (ui(a, null, 0.4, `arena`, e.side, !0),
          m(e, n, a, n.dur, {
            armed: i() + n.arm,
            hit: new Set(),
            was: new Map()
          }));
      },
      magirover(e, t, n) {
        T(t);
        let r = A(t);
        if (!r) return;
        let {
          id: a,
          end: o,
          stacks: s,
          ability: l,
          absorb: u,
          fast: d,
          hot: f,
          reduce: p,
          start: m,
        } = r;
        j(e, t, r, n.id, `stolen`);
        let h = {
          stacks: s,
          ability: l
        };
        for (let [e, t] of Object.entries({
            absorb: u,
            fast: d,
            hot: f,
            reduce: p
          })) t && (h[e] = t);
        o > i() && c(e, e, a, Math.min(o - i(), o - m), h);
      },
      losne: L,
      tilbakespoling(e, n, r) {
        let i = e.trail[0] ?? {
            x: e.pos.x,
            z: e.pos.z,
            hp: e.hp
          },
          o = {
            ...e.pos
          },
          s = {
            x: i.x,
            y: 0,
            z: i.z
          };
        (ui(s, null, e.radius, e.area, e.side, t.gatesOpen),
          g(e, s, e.yaw, !1),
          a(`blink`, {
            src: e.id,
            dst: e.id,
            ability: r.id,
            pos: o,
            to: {
              ...e.pos
            }
          }),
          (e.trail.length = 0));
        let c = Math.min(i.hp - e.hp, e.hpMax * r.rewindMax);
        c > 0 && f(e, e, c, r.id, {
          dot: !0
        });
      },
      speilbilder(e, t, r) {
        c(e, e, r.id, r.dur, {
          stacks: r.images
        });
        for (let t of n)
          t.team !== e.team && t.targetId === e.id && ((t.targetId = null), (t.autoOn = !1));
      },
      lyspil: (e, t, n) =>
        M(e, n, () =>
          p(e, t, n, {
            damage: n.damage * (gc(e.pos, t.pos) > n.far ? 1 + n.farBonus : 1)
          }),
        ),
      vredeshammer: (e, t, n) => M(e, n, () => p(e, t, n)),
      lysvirvel: (e, t, n) =>
        F(e, n, () => _(e, n.radius), {
          done: (t) => {
            if (t)
              for (let r of N(e, 30)) f(e, r, t * n.share, n.id, {
                dot: !0
              });
          },
        }),
      ridderspore: P((e, t) => ({
        fast: t.speed
      })),
      blendendelys: (e, t, n) =>
        M(e, n, () => {
          for (let t of _(e, n.radius)) x(e, t) && y(e, t, n);
        }),
      rensendelys: L,
      offerhand(e, t, n) {
        c(e, t, n.id, n.dur);
      },
      vernesirkel(e, t, n) {
        m(e, n, e.pos, n.dur, {
          follow: 0.01
        });
      },
      helligskjerm: P((e, t) => ({
        reduce: t.reduce
      })),
      lysband(e, t, r) {
        for (let i of n) {
          let n = s(i, r.id);
          n && n.src === e.id && i !== t && l(i, n);
        }
        c(e, t, r.id, r.dur);
      },
      sistehap(e, t, n) {
        f(e, t, t.hpMax * n.healPct, n.id, {
          pure: !0
        });
      },
    },
    z = {
      brennmerke(e, t, r, i) {
        if (r !== `expired` && r !== `dispel`) return;
        let o = $.brennmerke;
        a(`burst`, {
          src: i.id,
          dst: e.id,
          ability: o.id,
          school: o.school,
          pos: {
            ...e.pos
          },
          radius: o.burstRadius,
        });
        for (let t of n)
          t.team === e.team &&
          !t.dead &&
          gc(t.pos, e.pos) <= o.burstRadius &&
          (t === e || (!t.flags.incapacitated && !t.stealth && x(e, t))) &&
          d(i, t, o.burst, o.school, o.id);
      },
    },
    B = (e, t) => n.filter((n) => !n.dead && (n.team !== e.team) === t && gc(n.pos, e.pos) <= e.radius);
  return {
    EFFECT: te,
    GONE: z,
    ZONE: {
      krigsbanner(e, t, n) {
        for (let r of B(e, !1)) u(n, r, t.id, 0.35);
      },
      lenketotem(e, t, n) {
        for (let r of B(e, !0))
          if (
            !r.stealth &&
            !r.flags.incapacitated &&
            !r.flags.immune &&
            !s(r, `frihet`) &&
            !s(r, `krigsrus`)
          ) {
            if (r.flags.cloaked) {
              if ((e.told ??= new Set()).has(r.id)) continue;
              e.told.add(r.id);
            }
            u(n, r, t.id, 0.35, {
              slow: t.slow
            });
          }
      },
      vernesirkel(e, t, n) {
        for (let r of B(e, !1)) u(n, r, t.id, 0.35, {
          reduce: t.reduce
        });
      },
      frostring(e, t, r) {
        for (let a of n) {
          if (a.team === e.team || a.dead) continue;
          let n = gc(a.pos, e.pos),
            o = e.was.get(a.id) ?? n;
          (e.was.set(a.id, n),
            i() < e.armed ||
            e.hit.has(a.id) ||
            a.flags.incapacitated ||
            a.motion ||
            a.pos.y > 1 ||
            ((Math.abs(n - e.radius) < 0.45 || o < e.radius != n < e.radius) &&
              (e.hit.add(a.id), T(a), E(a), c(r, a, t.id, t.root))));
        }
      },
    },
    TICK: {
      vekketotem(e, t, n) {
        for (let r of B(e, !1))
          for (let e of [...r.auras])[`fear`, `incap`].includes(af[e.id].control) && j(n, r, e, t.id);
      },
    },
  };
};
var _3 = 0.4;
var e6 = 1.04;
var t6 = 0.2;
var n6 = 1.8;
var r6 = 1.15;
function i6({
  sim: e,
  emit: t,
  forced: n
}) {
  function r(n, r) {
    ((n.ack = r.n),
      (n.input.fwd = r.fwd),
      (n.input.strafe = r.strafe),
      !n.flags.stunned && !n.flags.locked && (n.yaw = n.input.yaw = r.yaw));
    let i = r.x - n.pos.x,
      a = r.z - n.pos.z,
      o = Math.hypot(i, a),
      s = o > n.bank ? n.bank / o : 1;
    ((n.bank -= o * s),
      (n.pos.x += i * s),
      (n.pos.z += a * s),
      n.area === `room` && e.gatesOpen && Math.abs(n.pos.z) < 34.6 && (n.area = `arena`),
      ui(n.pos, null, n.radius, n.area, n.side, e.gatesOpen));
    let c = r.y > 0.01 && n.airT < r6;
    ((n.airT = c ? n.airT + ef : r.y > 0.01 ? n.airT : 0),
      (n.pos.y = c ? go(r.y, 0, n6) : 0),
      c === n.grounded &&
      ((n.grounded = !c),
        t(c ? `jump` : `land`, {
          src: n.id,
          pos: {
            ...n.pos
          },
          ...(c ? null : {
            amount: 8
          })
        })),
      Math.hypot(r.x - n.pos.x, r.z - n.pos.z) > 0.03 && (n.fix = [r.n, n.pos.x, n.pos.z]));
  }

  function i(e) {
    let t = !!(e.motion || e.knocked || e.flags.feared) && !e.dead;
    return (
      t &&
      !e.driven &&
      (e.epoch++,
        (e.claims.length = 0),
        (e.input.fwd = e.input.strafe = 0),
        (e.bank = 0),
        (e.airT = 0)),
      (e.driven = t),
      t
    );
  }
  return {
    add: (e) =>
      Object.assign(e, {
        claims: [],
        epoch: 0,
        driven: !1,
        bank: 0,
        heldAt: 0,
        airT: 0,
        dry: !0,
        flushTo: 0,
        ack: 0,
        fix: null,
        past: [],
        sees: 0,
      }),
    step: function(t) {
      let a = e.time;
      if (i(t)) {
        (n(t), i(t));
        return;
      }
      let o = t.claims,
        s = 7 * t.speed;
      if (
        (t.speed > 0 ?
          ((t.heldAt = a), (t.bank = Math.min(t.bank + s * ef * e6, Math.max(7, s) * _3))) :
          a - t.heldAt > t6 && (t.bank = 0),
          t.dead)
      )
        ((o.length = 0), (t.pos.y = 0));
      else {
        if (!o.length)
          ((t.dry = !0), t.airT && (t.airT += ef), t.airT > r6 && ((t.pos.y = 0), (t.grounded = !0)));
        else if (!t.dry || o.length > 1 || t.flushTo >= o[0].n || a - t.dryAt > 0.05) {
          t.dry = !1;
          let e = o.length > 12 ? o.length - 4 : o.length > 4 ? 2 : 1;
          for (; o.length && (e-- > 0 || o[0].n <= t.flushTo);) r(t, o.shift());
        }
        ((o.length && t.dry) || (t.dryAt = a),
          (t.vel.x = (t.pos.x - t.prev.x) / ef),
          (t.vel.z = (t.pos.z - t.prev.z) / ef),
          (t.moving = Math.hypot(t.vel.x, t.vel.z) > 0.3));
      }
    },
    remember: function(e) {
      for (let t of e)
        (i(t),
          t.past.push({
            x: t.pos.x,
            y: t.pos.y,
            z: t.pos.z,
            yaw: t.yaw
          }),
          t.past.length > 9 && t.past.shift());
    },
    ghost: function(e, t, n) {
      let r = Math.min(8, n - 1 - e.sees),
        i = t.past?.[t.past.length - 1 - r];
      return !(r > 0) || !i || t === e ?
        null :
        Object.create(t, {
          pos: {
            value: {
              x: i.x,
              y: i.y,
              z: i.z
            }
          },
          yaw: {
            value: i.yaw
          }
        });
    },
  };
};
var a6 = {
    prep: 10,
    teamHp: [1, 1, 1.18, 1.33],
    gateLift: 1,
    combatFor: 5,
    drReset: 15,
    drSteps: [1, 0.5],
    hitCap: 0.3,
    shieldCap: 0.25,
    recap: 8,
    dampStart: 30,
    dampPerSec: 0.013,
    furyStart: 90,
    furyPerSec: 0.014,
    furyAccel: 2e-4,
    doomStart: 130,
    stealthUntil: 90,
    front: 1.75,
    slideCast: 0.12,
    healCrit: 1.5,
  };
var o6 = (e) => e.school !== `fysisk`;
var s6 = [`stun`, `fear`, `incap`];
var c6 = [`frostnova`, `frostring`];
var l6 = [`storm`, `kjempesprang`, `dekkvenn`];
var u6 = [`helbredelse`, `kjedehjelp`, `livsbolge`];
var d6 = (e, t) =>
  e.talents === !1 ?
  {} :
  Array.isArray(e.talents) ?
  us(hu[e.klass], e.talents) :
  e.talents ?
  cl(hu[e.klass], e.talents) :
  e.control === `player` ?
  os[e.klass] :
  t.pick(_s[e.klass]).picks;
var f6 = Object.fromEntries(
    Object.values($)
    .filter((e) => e.shares)
    .flatMap((e) => [
      [e.id, e.shares],
      [e.shares, e.id],
    ]),
  );
function p6({
  seed: e = 1,
  difficulty: t = `normal`,
  teams: n,
  prep: r = a6.prep,
  brains: i = null,
  kit: a = `klare`,
  training: o = null,
  follow: s = !1,
  net: c = !1,
}) {
  let l = _y(e),
    u = new Map(),
    d = [],
    f = [],
    p = [],
    m = [],
    h = [],
    g = 0,
    _ = 1,
    v = 1,
    y = {
      seed: e,
      difficulty: t,
      units: u,
      list: d,
      projectiles: f,
      zones: p,
      phase: `prep`,
      time: 0,
      fightStart: r,
      fightTime: 0,
      prep: r,
      gatesOpen: !1,
      gatesShut: !1,
      winner: null,
      dampening: 0,
      fury: 0,
      stats: {},
      recaps: {},
      paused: !1,
      training: o,
      follow: s,
      step: function() {
        if (!y.paused) {
          (g++, (y.time = g * ef));
          for (let e of d)
            ((e.prev.x = e.pos.x), (e.prev.y = e.pos.y), (e.prev.z = e.pos.z), (e.prev.yaw = e.yaw));
          if ((oi(), y.phase !== `over`))
            for (let e of d) e.brain && !e.dead && e.brain.think(ef);
          if (y.training)
            for (let e of d)
              e.control === `dummy` ?
              si(e) :
              e.control === `player` &&
              y.training.noCooldowns &&
              ((e.cooldowns = {}), e.used.clear());
          for (let e of d) e.dead || ti(e);
          for (let e of d) mr(e);
          ei();
          for (let e of d)
            e.dead || (lr(e), _t(e, `quick`), _t(e, `queue`), y.phase === `fight` && ur(e));
          if (m.length) {
            let e = m.filter((e) => e.at <= y.time + 1e-6);
            if (e.length) {
              for (let t of e) m.splice(m.indexOf(t), 1);
              e.sort((e, t) => e.at - t.at);
              for (let t of e) t.fn();
            }
          }
          (ni(), ai(), li());
          for (let e of d) {
            let t = u.get(e.targetId);
            t && t.team !== e.team && !t.dead && !j(e.id, t.id) && (e.targetId = null);
          }
          x?.remember(d);
        }
      },
      mirror: function(e) {
        g++;
        for (let e of d)
          ((e.prev.x = e.pos.x), (e.prev.y = e.pos.y), (e.prev.z = e.pos.z), (e.prev.yaw = e.yaw));
        e(E);
        for (let e of d) e.control === `player` && !e.driven && !e.dead && hr(e);
      },
      forfeit: function(e) {
        if (y.phase !== `over`) {
          ((y.phase = `over`), (y.winner = 1 - e));
          for (let e of d)(e.cast && cr(e, `cancel`), (e.queue = e.quick = null), (e.autoOn = !1));
          E(`matchEnd`, {
            winner: y.winner,
            dur: y.fightTime,
            stats: y.stats,
            left: !0
          });
        }
      },
      setInput: function(e, t) {
        let n = u.get(e);
        if (!n) return;
        let r = n.input;
        if (
          (t.fwd !== void 0 && (r.fwd = go(t.fwd, -1, 1)),
            t.strafe !== void 0 && (r.strafe = go(t.strafe, -1, 1)),
            t.yaw !== void 0 && (r.yaw = t.yaw),
            t.targetId !== void 0 && (n.targetId = t.targetId),
            t.attack && (n.autoOn = !0),
            t.jump && (n.jumpUntil = S() + 0.15),
            t.cancel && (n.cast && cr(n, `cancel`), (n.queue = n.quick = null)),
            t.ability)
        ) {
          let e = $[t.ability];
          (e &&
            T(n, e.id) &&
            e.target === `enemy` &&
            !e.quiet &&
            !n.stealth &&
            !n.dead &&
            y.phase === `fight` &&
            (t.on ?? n.targetId) === n.targetId &&
            rt(n, n.targetId) &&
            (n.autoOn = !0),
            e &&
            T(n, e.id) &&
            (n[e.offGcd ? `quick` : `queue`] = {
              ability: e.id,
              t: S(),
              until: S() + fd,
              targetId: t.on ?? n.targetId,
              ground: t.ground ? {
                x: t.ground.x,
                z: t.ground.z
              } : null,
            }));
        }
      },
      drainEvents: function() {
        let e = h;
        return ((h = []), e);
      },
      canSee: j,
      los: A,
      check: lt,
      inRange: function(e, t, n) {
        let r = gc(e.pos, n.pos);
        return r <= R(e, t) && r >= t.minRange;
      },
      castTime: W,
      canCastMoving: ot,
      rangeOf: R,
      status: function(e) {
        let t = typeof e == `string` ? u.get(e) : e,
          n = S();
        if (!t) return null;
        let r = t.cooldowns.brytfri ?? 0,
          i = [],
          a = null,
          o = null,
          s = null,
          c = (e, t, r) =>
          !e || t.end > e.end ? {
            id: t.id,
            start: t.start,
            end: t.end,
            left: t.end - n,
            ...r
          } : e;
        for (let e of t.auras) {
          let t = af[e.id];
          (t.big === `angrep` ? (a = c(a, e)) : t.big === `forsvar` && (o = c(o, e)),
            (s6.includes(t.control) || t.control === `root` || t.control === `silence`) &&
            (s = c(s, e, {
              kind: t.control,
              src: e.src
            })));
        }
        for (let e in t.dr) {
          let r = t.dr[e];
          if (n > r.until) continue;
          let a = t.auras.some((t) => af[t.id].dr === e);
          i.push({
            cat: e,
            next: a6.drSteps[r.n] ?? 0,
            left: a ? a6.drReset : r.until - n,
            active: a
          });
        }
        return {
          free: {
            ready: r <= n,
            at: r,
            left: Math.max(0, r - n),
            cd: $.brytfri.cd
          },
          dr: i,
          burst: a,
          guard: o,
          control: s,
        };
      },
      has: T,
      setTalents: function(e, t) {
        let n = u.get(e);
        if (!n || n.dead || (y.phase !== `prep` && !y.training)) return !1;
        let r = ns(n.klass, cl(hu[n.klass], t)),
          i = ad[n.klass].hp,
          a = Math.round((r.stats.hp ?? i) * b) - Math.round((ns(n.klass, n.picks).stats.hp ?? i) * b),
          o = n.hp >= n.hpMax;
        return (
          (n.picks = cl(hu[n.klass], t)),
          (n.talents = r.big),
          (n.abilities = r.abilities),
          (n.hpMax += a),
          (n.hp = o ? n.hpMax : Math.min(n.hp, n.hpMax)),
          !0
        );
      },
      get alpha() {
        return v;
      },
      set alpha(e) {
        y.paused || ((v = e), fi(e));
      },
      unit: (e) => u.get(e) ?? null,
      enemiesOf: (e) => d.filter((t) => t.team !== e.team && !t.dead),
      alliesOf: (e) => d.filter((t) => t.team === e.team && !t.dead),
    },
    b = o ? 1 : (a6.teamHp[Math.max(...n.map((e) => e.length))] ?? a6.teamHp.at(-1));
  n.forEach((n, r) => {
    let i = gi.startRooms[r],
      a = Math.sign(i.z);
    n.forEach((s, c) => {
      let l = ad[s.klass];
      if (!l) throw Error(`Ukjent klasse: ` + s.klass);
      let f = (r === 0 ? `r` : `b`) + (c + 1),
        p = (c - (n.length - 1) / 2) * 2.6 * -a,
        m = i.z + a * (c % 2 ? 0.9 : 0),
        h = a > 0 ? Math.PI : 0,
        g = d6(s, _y(Math.imul(e, 131) + r * 17 + c)),
        _ = ns(s.klass, g),
        v = Math.round((_.stats.hp ?? l.hp) * b),
        x = {
          id: f,
          name: s.name ?? l.name,
          klass: s.klass,
          team: r,
          control: s.control ?? `bot`,
          difficulty: s.difficulty ?? t,
          pos: {
            x: p,
            y: 0,
            z: m
          },
          prev: {
            x: p,
            y: 0,
            z: m,
            yaw: h
          },
          view: {
            x: p,
            y: 0,
            z: m,
            yaw: h
          },
          yaw: h,
          vel: {
            x: 0,
            y: 0,
            z: 0
          },
          grounded: !0,
          height: l.height,
          radius: l.radius,
          hp: v,
          hpMax: v,
          res: l.resStart,
          resMax: l.resMax,
          resType: l.resType,
          combo: 0,
          targetId: null,
          cast: null,
          gcdStart: 0,
          gcdEnd: 0,
          cooldowns: {},
          auras: [],
          stealth: !1,
          dead: !1,
          deadAt: 0,
          flags: {
            stunned: !1,
            rooted: !1,
            feared: !1,
            silenced: !1,
            disarmed: !1,
            immune: !1,
            warded: !1,
            cloaked: !1,
            incapacitated: !1,
            locked: !1,
          },
          speed: 1,
          moving: !1,
          knocked: !1,
          area: `room`,
          side: a,
          faceSeq: 0,
          input: {
            fwd: 0,
            strafe: 0,
            yaw: h
          },
          jumpUntil: -1,
          queue: null,
          quick: null,
          motion: null,
          talents: _.big,
          picks: g,
          abilities: _.abilities,
          used: new Set(),
          trail: [],
          boost: 0,
          without: s.without ?? null,
          swingAt: 0,
          swingN: 0,
          autoOn: !1,
          combatUntil: 0,
          stealthHold: 0,
          dr: {},
          pressure: 0,
          ccEnd: 0,
          log: [],
          err: {
            x: 0,
            z: 0
          },
          ahead: 0,
          nudged: !1,
        };
      (x.control === `dummy` && ((x.resType = `mana`), (x.res = x.resMax = 1e4)),
        o &&
        ((x.area = `arena`),
          (x.pos.x = x.prev.x = x.view.x = p),
          (x.pos.z = x.prev.z = x.view.z = a * (r ? 0 : 9))),
        u.set(f, x),
        d.push(x),
        (y.stats[f] = {
          damage: 0,
          healing: 0,
          taken: 0,
          interrupts: 0,
          kills: 0,
          control: 0,
          casts: 0,
        }));
    });
  });
  let x = c ? i6({
    sim: y,
    emit: (...e) => E(...e),
    forced: (e) => hr(e)
  }) : null;
  if (x)
    for (let e of d) x.add(e);
  for (let t of d)
    t.control === `bot` &&
    (t.brain = (i?.[t.team] ?? sc)(y, t, _y(Math.imul(e, 31) + d.indexOf(t) * 7919 + 17)));
  let S = () => y.time,
    C = (e, t) => e?.abilities[t.id] ?? t;
  y.ability = (e, t) => e?.abilities[t] ?? $[t];
  let w = (e, t) => (e.talents.has(t) ? cs[t].n : null);

  function T(e, t) {
    return (
      dd(e.klass, t) &&
      !e.without?.includes(t) &&
      (a === `alle` || cf.has(t) || (a === `ferdige` ? ud.has(t) : Array.isArray(a) && a.includes(t)))
    );
  }

  function E(e, t = {}) {
    let n = {
      type: e,
      t: y.time,
      ...t
    };
    return (h.push(n), n);
  }
  let D = (e, t) => {
      m.push({
        at: e,
        fn: t
      });
    },
    O = (e, t) => {
      for (let n of e.auras)
        if (n.id === t) return n;
      return null;
    };
  y.aura = O;
  let k = (e) => ({
    x: e.pos.x,
    y: e.pos.y + e.height * 0.62,
    z: e.pos.z
  });

  function A(e, t) {
    return ii(e.pos.x, e.pos.y + e.height * 0.85, e.pos.z, t.pos.x, t.pos.y + t.height * 0.85, t.pos.z);
  }

  function j(e, t) {
    let n = u.get(e),
      r = u.get(t);
    if (!n || !r) return !1;
    if (!r.stealth || r.team === n.team) return !0;
    if (S() < r.stealthHold) return !1;
    let i = gc(n.pos, r.pos);
    return i > 5.5 || n.flags.stunned ? !1 : i < 2 || gl(n, r.pos) < Math.PI / 2;
  }

  function M(e) {
    let t = e.flags;
    t.stunned =
      t.rooted =
      t.feared =
      t.silenced =
      t.disarmed =
      t.immune =
      t.warded =
      t.cloaked =
      t.incapacitated =
      t.locked = !1;
    let n = 0,
      r = 0,
      i = 1,
      a = !1;
    for (let o of e.auras) {
      let e = af[o.id].control;
      (e === `stun` ?
        (t.stunned = !0) :
        e === `incap` ?
        ((t.stunned = !0), (t.incapacitated = !0)) :
        e === `root` ?
        (t.rooted = !0) :
        e === `fear` ?
        ((t.feared = !0), o.still && (a = !0)) :
        e === `silence` ?
        (t.silenced = !0) :
        e === `disarm` && (t.disarmed = !0),
        o.slow && (n = Math.max(n, o.slow)),
        o.fast && (r = Math.max(r, o.fast)),
        o.id === `isblokk` && ((t.immune = !0), (t.locked = !0)),
        o.id === `gudeskjold` && (t.immune = !0),
        o.id === `vernendehand` && (t.warded = !0),
        o.id === `skyggekappe` && (t.cloaked = !0),
        o.moveMult && (i *= o.moveMult));
    }
    (F(e) && ((n = 0), (t.rooted = !1)),
      (e.speed =
        t.locked || t.rooted || a || (t.stunned && !t.feared) ?
        0 :
        t.feared ?
        0.8 * (1 - n * 0.5) :
        (1 - n) * (1 + r) * i));
  }
  let N = (e) => e.flags.stunned || e.flags.feared || e.flags.locked;

  function P(e, t) {
    return e.flags.immune ?
      O(e, `isblokk`) ?
      `isblokk` :
      `gudeskjold` :
      e.flags.cloaked && t && t !== `fysisk` ?
      `skyggekappe` :
      e.flags.warded && t === `fysisk` ?
      `vernendehand` :
      null;
  }
  let F = (e) => (O(e, `frihet`) ? `frihet` : O(e, `krigsrus`) ? `krigsrus` : null);

  function I(e, t, n = !0) {
    if (N(e)) return null;
    let r = de(e, t);
    return n && O(e, `unnvik`) && (r || w(e, `ingenrygg`)) ?
      `unnvik` :
      r && !e.flags.disarmed && O(e, `oksevern`) ?
      `oksevern` :
      null;
  }
  let ee = (e, t, n = !0) =>
    p.find((r) => r.ability === t && (r.team === e.team) === n && gc(r.pos, e.pos) <= r.radius) ??
    null,
    L = (e, t) =>
    p.some(
      (n) =>
      n.ability === `roykteppe` &&
      n.team !== e.team &&
      gc(n.pos, e.pos) <= n.radius != gc(n.pos, t.pos) <= n.radius,
    );

  function R(e, t) {
    return (
      (t.id === `strupegrep` && w(e, `langsnare`)?.range) ||
      (t.id === `rettferdshammer` && w(e, `langhammer`)?.range) ||
      C(e, t).range
    );
  }
  let te = (e, t) => {
    let n = 0;
    for (let r of e.auras) r[t] > n && (n = r[t]);
    return n;
  };

  function z(e, t, n = `removed`) {
    let r = e.auras.indexOf(t);
    if (!(r < 0)) {
      if ((e.auras.splice(r, 1), af[t.id].dr)) {
        let n = e.dr[af[t.id].dr];
        n && (n.until = S() + a6.drReset);
      }
      (t.id === `krigsbrol` && ((e.input.yaw = e.yaw), e.faceSeq++),
        t.bonus && ((e.hpMax -= t.bonus), (e.hp = Math.min(e.hp, e.hpMax))),
        E(`auraOff`, {
          src: t.src,
          dst: e.id,
          ability: t.ability,
          aura: t.id,
          reason: n
        }),
        M(e),
        !e.dead && y.phase === `fight` && er[t.id]?.(e, t, n, u.get(t.src)));
    }
  }

  function B(e, t) {
    let n = af[e.id],
      r = n.control;
    return (
      n.harmful &&
      ((!!r && (t.includes(r) || (r === `incap` && t.includes(`stun`)))) ||
        (!!e.dot && t.includes(`dot`)))
    );
  }

  function ne(e, t, n = `removed`) {
    for (let r of [...e.auras]) B(r, t) && z(e, r, n);
  }

  function re(e, t) {
    let n = e.dr[t];
    return !n || (n.until && S() > n.until) ? 1 : (a6.drSteps[n.n] ?? 0);
  }
  y.drFactor = re;

  function V(e, t, n, r, i = {}) {
    let a = af[n];
    if (t.dead) return null;
    let o = (r) => (
        E(`miss`, {
          src: e.id,
          dst: t.id,
          ability: i.ability ?? n,
          reason: `immune`,
          ...r
        }),
        null
      ),
      s = a.harmful && P(t, i.school === `gift` ? `fysisk` : $[i.ability ?? n]?.school);
    if (s) return o({
      by: s
    });
    if ((a.control === `fear` || a.control === `incap`) && O(t, `jernvilje`))
      return o({
        by: `jernvilje`
      });
    if ((a.control === `slow` || a.control === `root`) && !i.dot) {
      let e = F(t);
      if (e) return o({
        by: e,
        stopped: a.control
      });
    }
    if (
      (a.harmful &&
        (s6.includes(a.control) || a.control === `root` || a.control === `silence`) &&
        ee(t, `krigsbanner`) &&
        (r *= 1 - $.krigsbanner.shorten),
        a.dr)
    ) {
      let e = re(t, a.dr);
      if (e === 0) return o({
        by: `dr`,
        cat: a.dr
      });
      let n = t.dr[a.dr];
      ((t.dr[a.dr] = {
          n: (n && !(n.until && S() > n.until) ? n.n : 0) + 1,
          until: S() + r * e + a6.drReset,
        }),
        (r *= e));
    }
    let c = O(t, n),
      l = S(),
      u = {
        id: n,
        src: e.id,
        start: l,
        end: l + r,
        stacks: 1,
        ability: a.icon ?? n,
        taken: 0,
        ...i
      };
    if (u.absorb) {
      let e = 0;
      for (let r of t.auras) r.id !== n && r.absorb > 0 && (e += r.absorb);
      u.full = u.absorb = go(a6.shieldCap * t.hpMax - e, 0, u.absorb);
    }
    if (((u.dot || u.hot) && (u.nextTick = c?.nextTick ?? l + 1), c)) {
      if (a.control && a.dr && c.end > u.end) return c;
      t.auras[t.auras.indexOf(c)] = u;
    } else t.auras.push(u);
    return (
      u.bonus && (c ? (u.bonus = c.bonus) : ((t.hpMax += u.bonus), (t.hp += u.bonus))),
      M(t),
      a.control === `disarm` && t.cast && $[t.cast.ability].weapon && cr(t, `control`),
      (s6.includes(a.control) || a.control === `silence`) &&
      (t.cast && (a.control !== `silence` || o6($[t.cast.ability])) && cr(t, `control`),
        ie(t, {
          kind: `control`,
          control: a.control,
          ability: u.ability,
          src: e.id,
          dur: r
        }),
        s6.includes(a.control) &&
        (ae(t, a.control),
          (t.motion &&= null),
          (y.stats[e.id].control += r),
          (t.ccEnd = Math.max(t.ccEnd, u.end)))),
      E(`auraOn`, {
        src: e.id,
        dst: t.id,
        ability: u.ability,
        aura: n,
        dur: r,
        stacks: u.stacks,
        refresh: !!c,
        school: i.school ?? a.school,
        icon: u.ability,
      }),
      u
    );
  }

  function ie(e, t) {
    let n = e.log;
    for (n.push({
        t: S(),
        ...t
      }); n[0].t < S() - a6.recap;) n.shift();
  }

  function H(e, t, n) {
    let r = S(),
      i = e.log.filter((e) => e.t >= r - a6.recap),
      a = i.filter((e) => e.kind === `damage`),
      o = (e, t) => i.filter((t) => t.kind === e).reduce((e, n) => e + (n[t] ?? 0), 0),
      s = i.some((e) => e.kind === `control`),
      c = tf[e.klass]
      .filter(
        (t) =>
        T(e, t) &&
        (e.cooldowns[t] ?? 0) <= r &&
        e.res >= y.ability(e, t).cost &&
        (t !== `brytfri` || s) &&
        !($[t].target === `friend` && !i.friends),
      )
      .map((t) => ({
        ability: t,
        blocked: [`stunned`, `feared`, `silenced`, `locked`].includes(lt(e, $[t], e)),
      }));
    return {
      id: e.id,
      t: r,
      killer: t.id,
      ability: n,
      seconds: a6.recap,
      hpBefore: a.length ? Math.min(1, a[0].hp / e.hpMax) : 0,
      damage: o(`damage`, `amount`),
      absorbed: o(`damage`, `absorbed`),
      healed: o(`heal`, `amount`),
      hits: a.map((e) => ({
        ago: r - e.t,
        src: e.src,
        ability: e.ability,
        amount: e.amount,
        absorbed: e.absorbed,
        crit: e.crit,
        dot: e.dot,
      })),
      control: i
        .filter((e) => e.kind === `control`)
        .map((e) => ({
          ago: r - e.t,
          src: e.src,
          ability: e.ability,
          control: e.control,
          dur: e.dur
        })),
      unused: c,
    };
  }

  function ae(e, t) {
    for (let n of [`queue`, `quick`]) {
      let r = e[n];
      r &&
        !$[r.ability].usableWhile.includes(t) &&
        ((e[n] = null),
          e.control === `player` && gt(e, $[r.ability], t === `fear` ? `feared` : `stunned`));
    }
  }

  function oe(e, t, n, r, {
    part: i = 1,
    extra: a
  } = {}) {
    if (t.dead) return null;
    if (n.cast)
      for (let r of d) {
        let i = O(r, n.id);
        i && i.src === e.id && r !== t && z(r, i);
      }
    return (
      n.quiet || (ce(t), le(t)),
      !P(t, n.school) && re(t, n.dr) > 0 && ne(t, [`dot`]),
      V(e, t, n.id, n.incap * i, a)
    );
  }

  function se(e, t, n) {
    ((t.stacks = n),
      E(`auraStack`, {
        src: t.src,
        dst: e.id,
        ability: t.ability,
        aura: t.id,
        stacks: n
      }));
  }

  function ce(e) {
    e.combatUntil = S() + a6.combatFor;
  }

  function le(e, t = `broken`) {
    if (!e.stealth) return;
    e.stealth = !1;
    let n = O(e, `snik`);
    (n && z(e, n, t), E(`stealthOff`, {
      src: e.id,
      dst: e.id,
      ability: `snik`,
      pos: {
        ...e.pos
      }
    }));
  }

  function ue(e, t, n = 0) {
    ((e.stealth = !0),
      (e.stealthHold = S() + n),
      (e.autoOn = !1),
      V(e, e, `snik`, 1e6, {
        moveMult: $.snik.moveMult,
        ability: t
      }),
      E(`stealthOn`, {
        src: e.id,
        dst: e.id,
        ability: t,
        pos: {
          ...e.pos
        }
      }));
  }
  let de = (e, t) => gl(e, t.pos) < Math.PI / 2;

  function U(e, t, n, r, i, a = {}) {
    if (t.dead || y.phase !== `fight`) return 0;
    let o = {
        src: e.id,
        dst: t.id,
        ability: i,
        school: r
      },
      s = a.melee ? `fysisk` : r,
      c = $[i];
    if (P(t, s)) return (a.dot || E(`miss`, {
      ...o,
      reason: `immune`,
      by: P(t, s)
    }), 0);
    if (a.raw) return fe(e, t, Math.min(n, t.hp), o, {
      opts: a,
      absorbed: 0,
      crit: !1
    });
    if (!a.dot && e.team !== t.team) {
      let s = O(t, `dekkvenn`),
        c = s && u.get(s.src);
      if (c && !c.dead && c !== t)
        return (
          z(t, s, `broken`),
          E(`intercept`, {
            ...o,
            dst: c.id,
            saved: t.id,
            by: `dekkvenn`
          }),
          U(e, c, n, r, i, a)
        );
    }
    let d = !a.dot && s === `fysisk` && I(t, e, !!a.melee);
    if (d) return (E(d === `unnvik` ? `dodge` : `parry`, {
      ...o,
      by: d
    }), 0);
    let f = ad[t.klass],
      p = !N(t);
    if (a.melee && p && de(t, e)) {
      if (a.auto) {
        let e = l.next();
        if (e < 0.03) return (E(`miss`, o), 0);
        if (e < 0.03 + f.dodge) return (E(`dodge`, o), 0);
        if (e < 0.03 + f.dodge + f.parry && !t.cast) return (E(`parry`, o), 0);
      }
      if (f.block && !t.cast && l.chance(f.block)) {
        let e = Math.round(n * 0.35);
        ((n -= e), E(`block`, {
          ...o,
          amount: e
        }));
      }
    }
    n *= 1 + (l.next() * 2 - 1) * hd;
    let m = !a.dot && t.auras.find((e) => c6.includes(e.id)),
      h = !!m && !m.spent && e.klass === md.splintre.klass && md.splintre.abilities.includes(i),
      g = i === `lysdom` && ((t.flags.stunned && !t.flags.incapacitated) || !!O(e, `gyllenvrede`)),
      _ = !a.dot && (c?.alwaysCrit || (i === `lavaskudd` && t.auras.some((e) => $[e.id]?.burns))),
      v = (tr = (!a.dot && !a.noCrit && l.chance(ad[e.klass].crit)) || h || _);
    (m && c?.frozenMult && (n *= c.frozenMult),
      v && (n *= of),
      g && (n *= 1 + md.dom.bonus),
      r === `fysisk` && (n *= (1 - f.armor) * (1 + te(t, `exposed`))),
      (n *= (1 + y.fury) * (1 + te(e, `power`))),
      h && (m.spent = !0),
      O(e, `gudeskjold`) && !w(e, `skarptskjold`) && (n *= $.gudeskjold.damageMult),
      (n *= 1 - te(t, `reduce`)));
    let b = !a.dot && O(t, `speilbilder`);
    (b && ((n *= 1 - $.speilbilder.soften), b.stacks > 1 ? se(t, b, b.stacks - 1) : z(t, b, `broken`)),
      r !== `fysisk` && O(t, `unnvik`) && (n *= 1 - $.unnvik.reduceMagic),
      (n = Math.round(Math.min(n, t.hpMax * a6.hitCap))));
    let x = 0,
      S = O(t, `offerhand`),
      C = S && u.get(S.src);
    if (C && C !== t && !C.dead) {
      let i = Math.round(n * $.offerhand.take);
      ((n -= i),
        U(e, C, i, r, `offerhand`, {
          dot: !0,
          raw: !0
        }),
        C.hp < C.hpMax * 0.15 && z(t, S, `broken`));
    }
    for (let e of t.auras.filter((e) => e.absorb > 0).sort((e, t) => e.end - t.end)) {
      if (n <= 0) break;
      let r = Math.min(e.absorb, n);
      ((e.absorb -= r),
        (n -= r),
        (x += r),
        E(`absorb`, {
          ...o,
          amount: r,
          left: e.absorb,
          aura: e.id
        }),
        e.absorb <= 0 && e.id !== `steinhud` && z(t, e, `broken`));
    }
    return fe(e, t, n, o, {
      opts: a,
      absorbed: x,
      crit: v,
      bonus: h ? `splintre` : g ? `dom` : m && c?.frozenMult ? `frosset` : void 0,
    });
  }

  function fe(e, t, n, r, {
    opts: i,
    absorbed: a,
    crit: o,
    bonus: s
  }) {
    let {
      ability: c
    } = r;
    if (
      (ce(e),
        ce(t),
        S() >= t.stealthHold && le(t),
        n > 0 && (n = Math.min(n, Math.ceil(t.hp))),
        ie(t, {
          kind: `damage`,
          src: e.id,
          ability: c,
          amount: n,
          absorbed: a,
          crit: o,
          dot: !!i.dot,
          hp: t.hp,
        }),
        n <= 0)
    )
      return 0;
    ((t.hp -= n),
      (t.pressure += n),
      (y.stats[e.id].damage += n),
      (y.stats[t.id].taken += n),
      t.resType === `raseri` && he(t, (n / t.hpMax) * 100 * ad[t.klass].rageOnHit),
      E(`damage`, {
        ...r,
        amount: n,
        crit: o,
        heavy: n > t.hpMax * 0.09,
        dot: !!i.dot,
        bonus: s,
        pos: k(t),
        dir: eu(e.pos, t.pos),
      }));
    for (let e of [...t.auras])
      af[e.id].breaks === `damage` ?
      (!e.hold || (e.taken += n) > e.hold) && z(t, e, `broken`) :
      ((e.id === `frostnova` && c !== `frostnova` && (e.taken += n) > $.frostnova.rootBreak) ||
        (e.id === `krigsbrol` && (e.taken += n) > $.krigsbrol.fearBreak)) &&
      z(t, e, `broken`);
    if (
      (y.training &&
        (t.control === `dummy` && y.training.hp === `evig` ?
          (t.hp = t.hpMax) :
          t.hp <= 0 &&
          ((t.hp = t.hpMax), E(`refill`, {
            src: e.id,
            dst: t.id,
            ability: c,
            pos: {
              ...t.pos
            }
          }))),
        t.hp <= 0 ?
        ge(t, e, c) :
        i.melee &&
        O(e, `sargift`) &&
        mn(e, t, `verkende`, $.sargift.cutDur, {
          healCut: $.sargift.healCut,
          ability: `sargift`
        }),
        O(e, `gyllenvrede`) && !e.dead)
    ) {
      let t = y.alliesOf(e).reduce((e, t) => (t.hp / t.hpMax < e.hp / e.hpMax ? t : e));
      t.hp < t.hpMax && pe(e, t, n * $.gyllenvrede.share, `gyllenvrede`, {
        dot: !0
      });
    }
    return n;
  }

  function pe(e, t, n, r, i = {}) {
    if (t.dead || y.phase === `over`) return 0;
    (i.dot || (n *= 1 + e.boost), (n *= 1 + (l.next() * 2 - 1) * hd));
    let a = !i.dot && !i.pure && l.chance(ad[e.klass].crit);
    (a && (n *= a6.healCrit),
      (n *= 1 - te(t, `healCut`)),
      (n = Math.round(n * (i.pure ? 1 : 1 - y.dampening))));
    let o = Math.min(n, Math.round(t.hpMax - t.hp));
    if (((t.hp = Math.min(t.hpMax, t.hp + o)), o <= 0 && i.dot)) return 0;
    if (
      (ie(t, {
          kind: `heal`,
          src: e.id,
          ability: r,
          amount: o
        }),
        (y.stats[e.id].healing += o),
        t.combatUntil > S() && ce(e),
        E(`heal`, {
          src: e.id,
          dst: t.id,
          ability: r,
          school: $[r]?.school ?? `hellig`,
          amount: o,
          over: n - o,
          crit: a,
          dot: !!i.dot,
          pos: k(t),
        }),
        r !== `lysband`)
    )
      for (let r of d) {
        let i = r !== t && !r.dead && O(r, `lysband`);
        i && i.src === e.id && e.id !== r.id && pe(e, r, n * $.lysband.share, `lysband`, {
          dot: !0
        });
      }
    return o;
  }

  function me(e, t) {
    e.res = go(e.res + t, 0, e.resMax);
  }
  let he = (e, t) => me(e, t * (O(e, `krigsrus`) ? $.krigsrus.rageMult : 1));

  function ge(e, t, n) {
    let r = (y.recaps[e.id] = H(e, t, n));
    (e.cast && cr(e, `dead`),
      (e.hp = 0),
      (e.dead = !0),
      (e.deadAt = S()),
      (e.stealth = !1),
      (e.queue = e.quick = null),
      (e.motion = null),
      (e.combo = 0),
      (e.input.fwd = e.input.strafe = 0),
      e.grounded && ((e.vel.x *= 0.3), (e.vel.z *= 0.3)));
    for (let t of [...e.auras]) z(e, t, `removed`);
    M(e);
    for (let t of f) t.src === e.id && t.ticksFrom && (t.dead = !0);
    (y.stats[t.id].kills++,
      E(`death`, {
        src: t.id,
        dst: e.id,
        ability: n,
        recap: r,
        pos: {
          ...e.pos
        },
        dir: eu(t.pos, e.pos),
      }));
  }

  function _e(e, t, n) {
    let r = t.cast,
      i = r && $[r.ability],
      a = P(t, n.school);
    return a || !r || !o6(i) ?
      ((a && n.damage) ||
        E(`miss`, {
          src: e.id,
          dst: t.id,
          ability: n.id,
          ...(a ? {
            reason: `immune`,
            by: a
          } : {
            reason: `nocast`
          }),
        }),
        !1) :
      (cr(t, `interrupt`),
        V(e, t, `skolesperre`, n.interrupt, {
          school: i.school,
          ability: n.id
        }),
        y.stats[e.id].interrupts++,
        E(`interrupt`, {
          src: e.id,
          dst: t.id,
          ability: n.id,
          interrupted: i.id,
          school: i.school,
          dur: n.interrupt,
        }),
        !0);
  }

  function et(e, t, n, r) {
    if (t.dead || t.flags.immune) return;
    let i = gc(e.pos, t.pos) || 1,
      a = i < 0.05 ? Math.sin(e.yaw) : (t.pos.x - e.pos.x) / i,
      o = i < 0.05 ? Math.cos(e.yaw) : (t.pos.z - e.pos.z) / i;
    (t.cast && cr(t, `control`),
      (t.motion = null),
      (t.knocked = !0),
      (t.grounded = !1),
      (t.vel.x = a * n.h),
      (t.vel.z = o * n.h),
      (t.vel.y = n.v),
      E(`knockback`, {
        src: e.id,
        dst: t.id,
        ability: r,
        pos: {
          ...t.pos
        },
        dir: Math.atan2(a, o),
        dur: (2 * n.v) / l3,
      }));
  }
  let tt = (e, t) => {
    let n = u.get(t);
    return n && n.team === e.team && !n.dead ? n : e;
  };

  function nt(e, t, n) {
    let r = u.get(t);
    if (r && r !== e && r.team === e.team && !r.dead) return r;
    let i = null;
    for (let t of d)
      t !== e &&
      t.team === e.team &&
      !t.dead &&
      gc(t.pos, e.pos) <= n.range &&
      (!i || t.hp / t.hpMax < i.hp / i.hpMax) &&
      (i = t);
    return i;
  }

  function rt(e, t) {
    let n = u.get(t);
    if (n && n.team !== e.team && !n.dead && j(e.id, n.id)) return n;
    if (e.control !== `player`) return null;
    let r = null,
      i = 1e9;
    for (let t of d)
      if (t.team !== e.team && !t.dead && j(e.id, t.id)) {
        let n = gc(e.pos, t.pos) + gl(e, t.pos) * 8;
        n < i && ((i = n), (r = t));
      }
    return (r && (e.targetId = r.id), r);
  }
  let it = (e, t) => (t.id === `snik` ? e.stealth : t.toggle ? !!O(e, t.id) : !1);

  function at(e, t) {
    if (!t.cast) return null;
    if (t.id === md.ladning.with) {
      let t = O(e, `ladning`);
      if (t && t.stacks >= md.ladning.stacks) return t;
    }
    if (u6.includes(t.id)) return O(e, `forfedre`);
    if (t.id === `frostbolt` || t.id === `ildkule`) {
      let t = O(e, `arkanglod`);
      if (t && t.stacks > 0) return t;
    }
    return null;
  }

  function W(e, t) {
    return at(e, t) || (t.id === `forheks` && w(e, `hurtigheks`)) ? 0 : t.cast;
  }

  function ot(e, t) {
    return (
      t.moving ||
      !!O(e, `stormand`) ||
      !!O(e, `arkanglod`) ||
      (t.id === `arkanstorm` && !!w(e, `stormgang`)) ||
      (!!O(e, `andelop`) && !!w(e, `vindgang`))
    );
  }
  let st = (e, t) =>
    (t.id === `hogg` && !!O(e, `krigsrus`)) ||
    (t.id === `kjedelyn` && !!O(e, `stormand`) && !!w(e, `uvaer`)) ||
    (t.id === `skyggesteg` && !!O(e, `nattenstime`) && !!w(e, `skyggedans`)) ||
    (!!y.training?.noCooldowns && e.control === `player`),
    ct = (e, t) => (t.id === `nadestot` && w(e, `boddel`)?.below) || t.requires.targetHpBelow;

  function lt(e, t, n, r = null, i = null) {
    let a = dt(e, t, n, r, i);
    if (!x || !ut.has(a) || !n || n === e) return a;
    let o = x.ghost(e, n, g);
    return o ? dt(e, t, o, r, i) : a;
  }
  let ut = new Set([`range`, `tooClose`, `los`, `facing`, `smoke`, `facingMe`]);

  function dt(e, t, n, r, i) {
    t = C(e, t);
    let a = S(),
      o = e.flags;
    if (e.dead) return `dead`;
    if (y.phase !== `fight` && t.id !== `snik`) return `phase`;
    if (it(e, t)) return null;
    if (o.locked) return `stunned`;
    if (o.incapacitated) {
      if (!t.usableWhile.includes(`incap`)) return `stunned`;
    } else if (o.stunned && !t.usableWhile.includes(`stun`)) return `stunned`;
    if (o.feared && !t.usableWhile.includes(`fear`)) return `feared`;
    if (e.resType === `mana` && o6(t) && !t.usableWhile.includes(`silence`)) {
      if (o.silenced) return `silenced`;
      for (let n of e.auras)
        if (n.id === `skolesperre` && n.school === t.school) return `locked`;
    }
    if (o.disarmed && t.weapon) return `disarmed`;
    if (o.rooted && l6.includes(t.id)) return `rooted`;
    if (t.once && e.used.has(t.id)) return `used`;
    if (t.requires.stealth && !e.stealth && !(!t.requires.sneaking && O(e, `nattenstime`)?.stacks > 0))
      return `stealth`;
    if (t.requires.controlled && !e.auras.some((e) => B(e, t.breaks))) return `free`;
    if (t.requires.notInCombat && (e.combatUntil > a || a - y.fightStart > a6.stealthUntil))
      return `combat`;
    if ((e.cooldowns[t.id] ?? 0) > a + 1e-6 && !st(e, t)) return `cooldown`;
    if (t.requires.combo && e.combo < t.requires.combo) return `combo`;
    if (e.res < t.cost) return `resource`;
    if (t.gcd > 0 && e.gcdEnd > a + 1e-6 && i !== `gcd`) return `gcd`;
    if (e.cast && t.gcd > 0) return `casting`;
    if (t.target === `enemy`) {
      if (!n) return `noTarget`;
      if (n.dead || n.team === e.team) return `badTarget`;
      if (t.requires.targetHpBelow && n.hp / n.hpMax >= ct(e, t)) return `hp`;
      if (t.requires.targetCalm && n.combatUntil > a) return `calm`;
      if ((t.purge || t.steal) && !gn(n)) return `nomagic`;
      let r = gc(e.pos, n.pos);
      if (r > R(e, t)) return `range`;
      if (r < t.minRange) return `tooClose`;
      if (!A(e, n)) return `los`;
      if (L(e, n)) return `smoke`;
      if (t.id !== `skyggesteg` && gl(e, n.pos) > a6.front) return `facing`;
      if (t.requires.facingMe && !de(n, e)) return `facingMe`;
    } else if (t.target === `friend` && (!n || n === e)) return `friend`;
    else if ((t.target === `ally` || t.target === `friend`) && (n !== e || t.cleans)) {
      if (t.cleans && !hn(n, t.cleans)) return `nothing`;
      if (n !== e) {
        if (gc(e.pos, n.pos) > t.range) return `range`;
        if (!A(e, n)) return `los`;
        if (L(e, n)) return `smoke`;
      }
    } else if (t.target === `ground`) {
      if (!r) return `noTarget`;
      if (t.leap) return e.area === `arena` ? null : `los`;
      if (!ii(e.pos.x, e.pos.y + e.height * 0.85, e.pos.z, r.x, 0.6, r.z)) return `los`;
    }
    return (W(e, t) > 0 || t.channel > 0) && !ot(e, t) && (ft(e) || !e.grounded) ? `moving` : null;
  }
  let ft = (e) => (Math.abs(e.input.fwd) > 0.01 || Math.abs(e.input.strafe) > 0.01) && e.speed > 0,
    pt = new Set([
      `gcd`,
      `cooldown`,
      `casting`,
      `moving`,
      `range`,
      `tooClose`,
      `facing`,
      `los`,
      `resource`,
      `combo`,
      `stunned`,
      `feared`,
      `silenced`,
      `locked`,
      `phase`,
      `disarmed`,
      `smoke`,
      `facingMe`,
    ]);

  function mt(e, t, n) {
    if (n === `cooldown`) return e.cooldowns[t.id];
    if (n === `gcd`) return e.gcdEnd;
    if (n === `casting`) return e.cast.end;
    if (n === `phase`) return y.phase === `prep` ? r : 1 / 0;
    let i = 0;
    if (n === `stunned` || n === `feared`)
      for (let t of e.auras)
        (s6.includes(af[t.id].control) || t.id === `isblokk`) && (i = Math.max(i, t.end));
    else if (n === `disarmed`)
      for (let t of e.auras) af[t.id].control === `disarm` && (i = Math.max(i, t.end));
    else if (n === `silenced`)
      for (let t of e.auras) af[t.id].control === `silence` && (i = Math.max(i, t.end));
    else if (n === `locked`)
      for (let n of e.auras) n.id === `skolesperre` && n.school === t.school && (i = Math.max(i, n.end));
    return i;
  }

  function ht(e, t, n, r) {
    return n === `combo` ?
      !0 :
      n === `resource` ?
      e.res + ad[e.klass].resRegen * fd < t.cost :
      n === `range` && !(ft(e) && gc(e.pos, r.pos) - R(e, t) < 7 * e.speed * 0.4);
  }

  function gt(e, t, n, r = !1) {
    let i = {
        stunned: [`stun`, `incap`],
        feared: [`fear`],
        silenced: [`silence`],
        locked: [`lock`],
        rooted: [`root`],
        disarmed: [`disarm`],
      } [n],
      a = i && e.auras.find((e) => i.includes(af[e.id].control));
    E(`fail`, {
      src: e.id,
      ability: t.id,
      reason: n,
      by: a?.ability ?? (n === `stunned` && e.flags.locked ? `isblokk` : void 0),
      warned: r || void 0,
    });
  }

  function _t(e, t) {
    let n = e[t];
    if (!n) return;
    let r = y.ability(e, n.ability),
      i = S(),
      a = n.ground;
    if (r.target === `ground` && a) {
      let t = a.x - e.pos.x,
        n = a.z - e.pos.z,
        i = Math.hypot(t, n);
      i > r.range && (a = {
        x: e.pos.x + (t / i) * r.range,
        z: e.pos.z + (n / i) * r.range
      });
    }
    let o =
      r.target === `enemy` ?
      rt(e, n.targetId) :
      r.target === `ally` ?
      tt(e, n.targetId) :
      r.target === `friend` ?
      nt(e, n.targetId, r) :
      e,
      s = lt(e, r, o, a);
    s
      ?
      !pt.has(s) || i >= n.until || mt(e, r, s) > n.until + 1e-6 ?
      ((e[t] = null),
        e.control === `player` ? gt(e, r, s, n.warned === s) : e.brain?.failed?.(r.id, s)) :
      e.control === `player` &&
      !n.warned &&
      ht(e, r, s, o) &&
      ((n.warned = s), E(`warn`, {
        src: e.id,
        ability: r.id,
        reason: s
      })) :
      ((e[t] = null), nn(e, r, o, a));
  }

  function en(e, t) {
    if ((t.once && !y.training?.noCooldowns && e.used.add(t.id), t.cd && !st(e, t)))
      for (let n of [t.id, f6[t.id]]) n && (e.cooldowns[n] = Math.max(e.cooldowns[n] ?? 0, S() + t.cd));
  }

  function tn(e, t) {
    e.res = Math.max(0, e.res - t.cost);
  }

  function nn(e, t, n, r) {
    t = C(e, t);
    let i = S();
    if ((y.stats[e.id].casts++, it(e, t))) {
      t.id === `snik` ? le(e, `removed`) : z(e, O(e, t.id));
      return;
    }
    e.cast && t.cancelsCast && cr(e, `cancel`);
    let a = at(e, t),
      o = W(e, t),
      s = e.stealth,
      c = ot(e, t);
    if (
      (t.gcd > 0 && ((e.gcdStart = i), (e.gcdEnd = i + t.gcd)),
        t.breaks.length && ne(e, t.breaks, t.id === `brytfri` ? `freed` : `removed`),
        t.target === `enemy` && !t.quiet && ((e.autoOn = !0), t.id !== `skyggesteg` && ce(e)),
        e.stealth &&
        !t.quiet &&
        ((t.target !== `self` && t.id !== `skyggesteg`) || t.cone || t.cast > 0) &&
        le(e),
        o > 0)
    ) {
      ((e.cast = {
          ability: t.id,
          start: i,
          end: i + o,
          channel: !1,
          free: c,
          dst: n?.id ?? null,
          ground: r,
        }),
        E(`castStart`, {
          src: e.id,
          dst: n?.id,
          ability: t.id,
          school: t.school,
          dur: o,
          channel: !1,
          ground: r,
        }));
      return;
    }
    (tn(e, t), en(e, t), a && (a.id === `arkanglod` ? se(e, a, a.stacks - 1) : z(e, a)));
    let l =
      a?.id === `forfedre` ?
      $.forfedre.boost :
      !t.cast && u6.includes(t.id) && O(e, `forfedre`) ?
      (z(e, O(e, `forfedre`)), $.forfedre.boost) :
      0;
    (t.gain && me(e, t.gain),
      t.channel > 0 ?
      ((e.cast = {
          ability: t.id,
          start: i,
          end: i + t.channel,
          channel: !0,
          free: c,
          dst: n?.id ?? null,
          ground: null,
          every: t.channel / t.ticks,
          next: i + (t.channel / t.ticks) * (t.id === `virvel` ? 0.35 : 0.5),
          left: t.ticks,
        }),
        E(`castStart`, {
          src: e.id,
          dst: n?.id,
          ability: t.id,
          school: t.school,
          dur: t.channel,
          channel: !0,
        }),
        t.id === `virvel` && V(e, e, `virvel`, t.channel, {
          moveMult: t.moveMult
        })) :
      (t.windup > 0 && t.range === 4.2) || t.id === `bakhold` ?
      K(e, t, n, s) :
      (E(`castRelease`, {
          src: e.id,
          dst: n?.id,
          ability: t.id,
          school: t.school,
          slot: t.cast > 0 ? t.anim.release : t.anim.instant,
          ground: r ?? rn(e, t),
          instant: t.cast > 0 || void 0,
        }),
        on(e, n, t, r, l)));
  }

  function rn(e, t) {
    let n = t.id === `frostnova` && w(e, `fjernfrost`),
      r = n && u.get(e.targetId);
    return r && r.team !== e.team && !r.dead && gc(e.pos, r.pos) <= n.range && j(e.id, r.id) && A(e, r) ?
      {
        x: r.pos.x,
        z: r.pos.z
      } :
      null;
  }

  function an(e, t, n) {
    let r = e.team !== t.team && o6(n) && ee(t, `slukertotem`);
    return r ?
      (E(`swallow`, {
          src: e.id,
          dst: t.id,
          ability: n.id,
          school: n.school,
          zoneId: r.id,
          by: `slukertotem`,
          from: k(e),
          pos: {
            ...r.pos
          },
        }),
        sr(r, `used`, e),
        !0) :
      !1;
  }

  function G(e, t, n) {
    let r = e.team !== t.team && o6(n) && O(t, `speilvern`);
    return r ?
      (z(t, r, `broken`),
        E(`reflect`, {
          src: t.id,
          dst: e.id,
          ability: n.id,
          school: n.school,
          by: `speilvern`,
          pos: k(t),
        }),
        !0) :
      !1;
  }

  function on(e, t, n, r, i = 0) {
    if (n.target === `enemy` && o6(n) && !n.projectile) {
      if (an(e, t, n)) return;
      if ((n.damage || n.dot || n.incap || n.stun || n.root) && G(e, t, n)) {
        pn[n.id](t, e, n, r);
        return;
      }
    }
    ((e.boost = i), pn[n.id](e, t, n, r), (e.boost = 0));
  }

  function K(e, t, n, r = !0) {
    let i = S() + t.windup,
      a = e.combo,
      o = O(e, `nattenstime`),
      s = t.id === `bakhold` && !r;
    (s && o && se(e, o, 0),
      t.finisher && (e.combo = 0),
      E(`swing`, {
        src: e.id,
        dst: n.id,
        ability: t.id,
        school: t.school,
        slot: t.anim.instant,
        hitAt: i,
        dur: t.windup + 0.35,
      }),
      t.interrupt && _e(e, n, t),
      (e.swingAt = Math.max(e.swingAt, i + 0.25)),
      D(i, () => {
        if (e.dead || n.dead || N(e)) return;
        if (gc(e.pos, n.pos) > R(e, t) + 2.2 || !j(e.id, n.id)) {
          E(`miss`, {
            src: e.id,
            dst: n.id,
            ability: t.id,
            reason: `range`
          });
          return;
        }
        let r = t.damage + (t.damagePerCombo ?? 0) * a;
        if (t.shatters && !P(n, t.school))
          for (let e of [...n.auras])
            e.absorb > 0 && ((e.absorb = 0), e.id !== `steinhud` && z(n, e, `broken`));
        t.id === `korsslag` && dn(e, n, (n) => U(e, n, t.damage, t.school, t.id));
        let i = P(n, `fysisk`),
          o = I(n, e);
        if (t.incap || t.disarm)
          o ?
          E(o === `unnvik` ? `dodge` : `parry`, {
            src: e.id,
            dst: n.id,
            ability: t.id,
            school: t.school,
            by: o,
          }) :
          t.incap ?
          oe(e, n, t) && (e.combo = Math.min(5, e.combo + t.combo)) :
          V(e, n, t.id, t.disarm);
        else if ((U(e, n, r, t.school, t.id, {
            melee: !0
          }), !(i || o || n.dead))) {
          if (
            (t.stun && V(e, n, t.id, s ? $.nattenstime.ambushStun : t.stun + (t.stunPerCombo ?? 0) * a),
              t.slow && V(e, n, t.id, t.slowDur, {
                slow: t.slow
              }),
              t.silence && V(e, n, t.id, t.silence),
              t.exposed && V(e, n, t.id, t.exposedDur, {
                exposed: t.exposed
              }),
              t.healCutDur && V(e, n, t.id, t.healCutDur, {
                healCut: t.healCut
              }),
              t.dot &&
              V(e, n, t.id, t.dotDur + (t.dotPerCombo ?? 0) * a + 0.05, {
                dot: t.dot,
                school: t.school,
                reveal: t.reveal,
              }),
              t.healPct && pe(e, e, e.hpMax * t.healPct, t.id),
              t.poison)
          ) {
            let r = (n) =>
              V(e, n, `gift`, 5, {
                slow: 0.3,
                dot: 55,
                school: `gift`,
                ability: t.id,
                healCut: t.healCut,
              }),
              i = w(e, `smitte`);
            if ((r(n), i))
              for (let t of d)
                t !== n &&
                t.team !== e.team &&
                !t.dead &&
                !t.stealth &&
                !t.flags.incapacitated &&
                gc(t.pos, n.pos) < i.reach &&
                r(t);
          }
          if (
            (t.id === `innvollsstikk` &&
              a >= 5 &&
              w(e, `blodrus`) &&
              (e.combo = Math.min(5, e.combo + w(e, `blodrus`).combo)),
              t.id === `hogg` && w(e, `blodtorst`))
          ) {
            let t = O(e, `krigsrus`),
              n = w(e, `blodtorst`),
              r = t && Math.min(n.more, n.most - (t.more ?? 0));
            r > 0 && ((t.more = (t.more ?? 0) + r), (t.end += r));
          }
          if (t.id === `sprekk` && w(e, `kloyving`)) {
            let r = w(e, `kloyving`);
            for (let i of sn(e, r.reach))
              i !== n &&
              !i.stealth &&
              !i.flags.incapacitated &&
              gl(e, i.pos) < 1.2 &&
              A(e, i) &&
              (U(e, i, t.damage * r.part, t.school, t.id, {
                  melee: !0
                }),
                i.dead || V(e, i, t.id, t.exposedDur, {
                  exposed: t.exposed
                }));
          }
          t.combo &&
            (e.combo = Math.min(
              5,
              e.combo +
              t.combo +
              (t.id === `nattsnitt` && O(e, `nattenstime`) ? $.nattenstime.extraCombo : 0),
            ));
        }
      }));
  }
  let sn = (e, t) =>
    d.filter((n) => n.team !== e.team && !n.dead && iu(e.pos, n.pos) < (t + n.radius * 0.5) ** 2),
    cn = (e, t) => {
      let n = t.id === `skjelvslag` && w(e, `jordsprekk`);
      return n ? {
        radius: n.reach,
        cone: n.cone
      } : t;
    },
    ln = (e, t, n = cn(e, t)) =>
    sn(e, n.radius).filter(
      (t) =>
      (gl(e, t.pos) < n.cone ||
        (gc(e.pos, t.pos) < e.radius + t.radius + 0.4 && gl(e, t.pos) < Math.PI / 2)) &&
      A(e, t),
    ),
    un = (e, t, n) => {
      for (let t of n.resets ?? []) delete e.cooldowns[t];
      n.id === `gyllenvrede` && w(e, `vredeskall`) && delete e.cooldowns.rettferdshammer;
      let r = n.id === `arkanglod` && w(e, `treglod`);
      V(e, e, n.id, r ? r.dur : n.dur, {
        stacks: r ? r.casts : (n.instants ?? 1),
        power: n.power
      });
    };

  function dn(e, t, n) {
    if (O(e, `gyllenvrede`))
      for (let r of d)
        r !== t &&
        r.team !== e.team &&
        !r.dead &&
        !r.stealth &&
        !r.flags.incapacitated &&
        gc(r.pos, t.pos) < $.gyllenvrede.cleave &&
        A(e, r) &&
        n(r);
  }

  function fn(e, t, n) {
    if (!O(e, `stormand`)) return;
    let r = $.stormand;
    D(S() + r.echoDelay, () => {
      let i = d
        .filter(
          (n) =>
          n !== t &&
          n.team !== e.team &&
          !n.dead &&
          !n.stealth &&
          !n.flags.incapacitated &&
          gc(n.pos, t.pos) < r.echoRange &&
          A(t, n),
        )
        .sort((e, n) => iu(e.pos, t.pos) - iu(n.pos, t.pos))[0],
        a = i ?? t;
      if (a.dead || a.flags.incapacitated || !j(e.id, a.id)) return;
      let o = i ? k(t) : {
        x: a.pos.x,
        y: a.pos.y + 9,
        z: a.pos.z
      };
      (E(`projectile`, {
          src: i ? t.id : e.id,
          dst: a.id,
          ability: r.id,
          school: r.school,
          projectileId: _++,
          pos: o,
          to: k(a),
          instant: !0,
          dur: 0.1,
        }),
        U(e, a, n * (i ? r.echo : r.echoSame), r.school, r.id));
    });
  }
  let pn = {
    brytfri(e, t, n) {
      let r = w(e, `ustoppelig`);
      r && V(e, e, `frihet`, r.dur, {
        ability: n.id
      });
    },
    krigsrus: un,
    stormand: un,
    nattenstime: un,
    arkanglod: un,
    gyllenvrede: un,
    skjelvslag(e, t, n) {
      D(S() + n.windup, () => {
        if (!(e.dead || N(e)))
          for (let t of ln(e, n)) {
            let r = I(t, e, !1);
            (U(e, t, n.damage, n.school, n.id), !t.dead && !r && V(e, t, n.id, n.stun));
          }
      });
    },
    dragepust(e, t, n) {
      D(S() + n.windup, () => {
        if (!(e.dead || N(e)))
          for (let t of ln(e, n)) {
            U(e, t, n.damage, n.school, n.id);
            let r = w(e, `dragestorm`);
            r ? et(e, t, r, n.id) : oe(e, t, n);
          }
      });
    },
    oyestov(e, t, n) {
      D(S() + n.windup, () => {
        if (e.dead || N(e)) return;
        let r = w(e, `stovsky`);
        if (!r) oe(e, t, n);
        else
          for (let i of new Set([t, ...sn(e, r.reach).filter((t) => gl(e, t.pos) < 1.1 && A(e, t))]))
            oe(e, i, n, null, {
              part: r.part
            });
      });
    },
    forheks(e, t, n) {
      oe(e, t, n, null, {
        part: w(e, `hurtigheks`)?.part
      });
    },
    anger(e, t, n) {
      let r = w(e, `dypanger`);
      oe(e, t, n, null, {
        extra: r ? {
          hold: r.hold * t.hpMax
        } : void 0
      });
    },
    isfengsel: oe,
    jordskjold(e, t, n) {
      V(e, t, n.id, n.dur, {
        absorb: n.absorb
      });
    },
    isbarriere(e, t, n) {
      V(e, e, n.id, n.dur, {
        absorb: n.absorb
      });
    },
    vernendehand(e, t, n) {
      V(e, t, n.id, n.dur);
    },
    storm(e, t, n) {
      let r = gc(e.pos, t.pos),
        i = Math.max(0.1, (r - 2.4) / n.chargeSpeed);
      ((e.motion = {
          kind: `charge`,
          ability: n.id,
          dst: t.id,
          until: S() + i + 0.6
        }),
        E(`charge`, {
          src: e.id,
          dst: t.id,
          ability: n.id,
          dur: i,
          pos: {
            ...e.pos
          },
          to: {
            ...t.pos
          },
        }));
    },
    krigsbrol(e, t, n) {
      D(S() + n.windup, () => {
        if (!e.dead)
          for (let t of sn(e, n.radius))
            A(e, t) &&
            (ce(t),
              le(t),
              V(e, t, n.id, n.fear, {
                yaw: eu(e.pos, t.pos) + l.range(-0.5, 0.5),
                turnAt: S() + l.range(0.7, 1.3),
                still: !!w(e, `stivavskrekk`),
              }));
      });
    },
    steinhud(e, t, n) {
      V(e, e, n.id, n.dur, {
        absorb: n.absorb,
        reduce: n.reduce
      });
    },
    froststot(e, t, n) {
      D(S() + n.windup, () => {
        let r = !t.auras.some((e) => e.slow);
        if (!U(e, t, n.damage, n.school, n.id) || t.dead) return;
        let i = n.id === `froststot` && r && w(e, `islenke`);
        (i && V(e, t, `rotgrep`, i.root, {
          ability: n.id
        }), V(e, t, n.id, n.slowDur, {
          slow: n.slow
        }));
      });
    },
    vindstot(e, t, n) {
      (ce(t), _e(e, t, n));
    },
    livstotem(e, t, n) {
      or(e, n, ar(e, 1.15), n.dur, {
        follow: w(e, `vandretotem`) ? 1.15 : 0
      });
    },
    tordenbrak(e, t, n) {
      D(S() + n.windup, () => {
        if (!e.dead) {
          for (let t of sn(e, n.radius))
            if (A(e, t)) {
              U(e, t, n.damage, n.school, n.id);
              let r = w(e, `tordenslag`);
              (r ? (ce(t), V(e, t, `storm`, r.stun, {
                  ability: n.id
                })) : et(e, t, n.knock, n.id),
                V(e, t, n.id, n.slowDur, {
                  slow: n.slow
                }));
            }
        }
      });
    },
    andelop(e, t, n) {
      V(e, e, n.id, n.dur, {
        fast: n.speed
      });
    },
    snik(e) {
      ue(e, `snik`);
    },
    skyggesteg(e, t, n) {
      let r = {
          ...e.pos
        },
        i = t.radius + e.radius + 0.9,
        a = {
          x: t.pos.x - Math.sin(t.yaw) * i,
          y: 0,
          z: t.pos.z - Math.cos(t.yaw) * i
        };
      (ui(a, null, e.radius, `arena`, 1, !0),
        rr(e, a, eu(a, t.pos)),
        E(`blink`, {
          src: e.id,
          dst: t.id,
          ability: n.id,
          pos: r,
          to: {
            ...e.pos
          }
        }),
        w(e, `lettpafot`) && ne(e, [`slow`, `root`]),
        V(e, e, n.id, n.dur, {
          fast: n.speed
        }));
    },
    unnvik(e, t, n) {
      V(e, e, n.id, n.dur);
    },
    forsvinn(e, t, n) {
      (ue(e, n.id, n.hold), (e.combatUntil = 0));
      for (let t of f) t.dst === e.id && !$[t.ability].homing && (t.lost = !0);
      for (let t of d)
        t.team !== e.team &&
        t.targetId === e.id &&
        ((t.targetId = null),
          t.cast?.dst === e.id && $[t.cast.ability].target === `enemy` && cr(t, `target`));
      for (let t of [...e.auras]) t.dot && !t.reveal && z(e, t);
    },
    frostnova(e, t, n) {
      let r = rn(e, n),
        i = r ?
        d.filter(
          (t) =>
          t.team !== e.team &&
          !t.dead &&
          Math.hypot(t.pos.x - r.x, t.pos.z - r.z) < n.radius * 0.6,
        ) :
        sn(e, n.radius);
      for (let t of i) A(e, t) && (U(e, t, n.damage, n.school, n.id), V(e, t, n.id, n.root));
    },
    glimt(e, t, n) {
      let r = e.input.fwd,
        i = e.input.strafe,
        a = Math.hypot(r, i),
        o = Math.sin(e.yaw),
        s = Math.cos(e.yaw),
        c = a > 0.01 ? (o * r - s * i) / a : o,
        l = a > 0.01 ? (s * r + o * i) / a : s,
        u = {
          ...e.pos
        },
        d = {
          x: u.x,
          y: 0,
          z: u.z
        };
      for (let t = 0; t < 24; t++) {
        let t = {
          x: d.x + (c * n.blink) / 24,
          z: d.z + (l * n.blink) / 24
        };
        if (
          ui(t, null, e.radius, e.area, e.side, y.gatesOpen) &&
          _i.some((n) => Math.hypot(t.x - n.x, t.z - n.z) < n.baseRadius + e.radius + 0.05)
        )
          break;
        ((d.x = t.x), (d.z = t.z));
      }
      rr(e, d, e.yaw, !1);
      let f = w(e, `medvind`);
      (f && V(e, e, `medvind`, f.dur, {
          fast: f.fast
        }),
        E(`blink`, {
          src: e.id,
          dst: e.id,
          ability: n.id,
          pos: u,
          to: {
            ...e.pos
          }
        }));
    },
    motformel(e, t, n) {
      (ce(t), _e(e, t, n));
    },
    isblokk(e, t, n) {
      (V(e, e, n.id, n.dur), (e.vel.x = e.vel.z = 0), pe(e, e, e.hpMax * n.healPct, n.id));
    },
    lysdom(e, t, n) {
      (pn.froststot(e, t, n),
        w(e, `strengdom`) && t.flags.stunned && !t.flags.incapacitated && delete e.cooldowns.korsslag,
        dn(e, t, (t) => pn.froststot(e, t, n)));
    },
    rettferdshammer(e, t, n) {
      D(S() + n.windup, () => {
        (ce(t), le(t), V(e, t, n.id, n.stun - (w(e, `langhammer`)?.less ?? 0)));
      });
    },
    gudeskjold(e, t, n) {
      for (let t of d)
        if (t.team !== e.team && !t.dead && t.targetId === e.id)
          for (let e of t.auras)
            af[e.id].big === `angrep` &&
            ((e.end += n.hold),
              E(`auraOn`, {
                src: e.src,
                dst: t.id,
                ability: e.ability,
                aura: e.id,
                dur: e.end - S(),
                stacks: e.stacks,
                refresh: !0,
                school: $[e.id].school,
                icon: e.ability,
              }));
      V(e, e, n.id, n.dur * (w(e, `skarptskjold`)?.part ?? 1));
    },
    frihet(e, t, n) {
      for (let r of w(e, `sammenfri`) ? new Set([t, e]) : [t])
        (ne(r, [`slow`, `root`]), V(e, r, n.id, n.dur, {
          fast: n.speed
        }));
    },
    innvigelse(e, t, n) {
      or(e, n, e.pos, n.dur, {
        follow: w(e, `helligmark`) ? 0.01 : 0
      });
    },
    skjoldkast(e, t, n) {
      D(S() + n.windup, () => {
        e.dead || ir(e, t, n, {
          jumps: w(e, `tungtskjold`) ? 0 : n.jumps,
          hit: [t.id]
        });
      });
    },
    lynbolt(e, t, n) {
      ir(e, t, n);
      let r = O(e, `ladning`),
        i = md.ladning,
        a = O(t, `froststot`) && w(e, `ledningsevne`) ? w(e, `ledningsevne`).stacks : 1;
      r
        ?
        ((r.end = S() + i.dur), r.stacks < i.stacks && se(e, r, Math.min(i.stacks, r.stacks + a))) :
        V(e, e, `ladning`, i.dur, {
          stacks: a
        });
    },
    frostbolt: (e, t, n) => ir(e, t, n),
    ildkule: (e, t, n) => ir(e, t, n),
    kjedelyn(e, t, n) {
      let r = [t.id],
        i = !1,
        a = (o, s, c, l) => {
          if (
            s.dead ||
            (E(`projectile`, {
                src: o.id,
                dst: s.id,
                ability: n.id,
                school: n.school,
                projectileId: _++,
                pos: k(o),
                to: k(s),
                instant: !0,
                dur: n.jumpDelay,
              }),
              U(e, s, c, n.school, n.id),
              s === t && fn(e, s, c),
              !l)
          )
            return;
          let u = d
            .filter(
              (t) =>
              t.team !== e.team &&
              !t.dead &&
              !r.includes(t.id) &&
              !t.stealth &&
              !t.flags.incapacitated &&
              gc(t.pos, s.pos) < n.jumpRange &&
              A(s, t),
            )
            .sort((e, t) => iu(e.pos, s.pos) - iu(t.pos, s.pos))[0];
          !u && !i && w(e, `tilbakelyn`) ?
            ((i = !0), D(S() + n.jumpDelay, () => a(s, t, c * n.jumpMult, 0))) :
            u && (r.push(u.id), D(S() + n.jumpDelay, () => a(s, u, c * n.jumpMult, l - 1)));
        };
      a(e, t, n.damage, n.jumps);
    },
    helbredelse: (e, t, n) => pe(e, t, n.heal, n.id),
    helliglys: (e, t, n) => pe(e, t, n.heal, n.id),
    lysglimt(e, t, n) {
      let r = pe(e, t, n.heal, n.id),
        i = t !== e && w(e, `deltlys`);
      i && pe(e, e, r * i.part, n.id, {
        dot: !0
      });
    },
    meteor(e, t, n, r) {
      let i = _++,
        a = S() + n.fall,
        o = or(e, n, r, n.fall + n.burn, {
          impactAt: a
        });
      (E(`projectile`, {
          src: e.id,
          ability: n.id,
          school: n.school,
          projectileId: i,
          ground: r,
          to: {
            x: r.x,
            y: 0,
            z: r.z
          },
          pos: {
            x: r.x - 6,
            y: 24,
            z: r.z - 5
          },
          hitAt: a,
          dur: n.fall,
        }),
        D(a, () => {
          E(`projectileHit`, {
            src: e.id,
            ability: n.id,
            school: n.school,
            projectileId: i,
            zoneId: o.id,
            pos: {
              x: r.x,
              y: 0,
              z: r.z
            },
            radius: n.radius,
          });
          for (let t of d)
            t.team !== e.team &&
            !t.dead &&
            Math.hypot(t.pos.x - r.x, t.pos.z - r.z) < n.radius &&
            U(e, t, n.damage, n.school, n.id);
          o.next = S() + n.tickEvery;
        }));
    },
  };

  function mn(e, t, n, r, i) {
    let a = O(t, n);
    a && a.src === e.id ? (a.end = Math.max(a.end, S() + r)) : V(e, t, n, r, i);
  }

  function hn(e, t) {
    let n = {
        incap: 6,
        stun: 5,
        fear: 5,
        root: 4,
        silence: 4
      },
      r = null,
      i = 0;
    for (let a of e.auras) {
      let e = af[a.id];
      if (!e.harmful || !(t.includes(e.dispel) || (e.control === `slow` && t.includes(`sakking`))))
        continue;
      let o = (n[e.control] ?? (a.dot ? 2 : 1)) + (a.end - S()) * 0.01;
      o > i && ((i = o), (r = a));
    }
    return r;
  }

  function gn(e) {
    let t = null,
      n = 0;
    for (let r of e.auras) {
      let e = af[r.id];
      if (e.harmful || e.dispel !== `magi`) continue;
      let i = (e.big === `angrep` ? 5 : e.big ? 4 : r.fast ? 3 : 2) + (r.end - S()) * 0.01;
      i > n && ((n = i), (t = r));
    }
    return t;
  }

  function _n(e, t, n, r, i = `dispel`) {
    (E(`dispel`, {
      src: e.id,
      dst: t.id,
      ability: r,
      aura: n.id,
      stolen: i === `stolen`
    }), z(t, n, i));
  }
  let er = {
      steinhud(e, t, n) {
        let r = w(e, `steinhjerte`);
        r && n === `expired` && pe(e, e, (t.full - Math.max(0, t.absorb)) * r.part, t.id);
      },
      jordskjold(e, t, n, r) {
        let i = w(r, `jordblod`);
        i && n === `broken` && pe(r, e, i.heal, t.id);
      },
      isbarriere(e, t, n) {
        let r = n === `broken` && w(e, `skarpis`);
        if (r)
          for (let n of sn(e, r.reach)) A(e, n) && V(e, n, `frostring`, r.root, {
            ability: t.id
          });
      },
      isblokk(e) {
        w(e, `nykulde`) && (delete e.cooldowns.frostnova, delete e.cooldowns.glimt);
      },
      nyrestot(e, t, n, r) {
        let i = w(r, `ettersleng`);
        i && V(r, e, `kastedolk`, i.dur, {
          slow: i.slow,
          ability: t.id
        });
      },
      isfengsel(e, t, n, r) {
        let i = w(r, `telehiv`);
        i && V(r, e, `iskjegle`, i.dur, {
          slow: i.slow,
          ability: t.id
        });
      },
    },
    tr = !1,
    nr = g3({
      sim: y,
      list: d,
      units: u,
      projectiles: f,
      now: S,
      emit: E,
      later: D,
      aura: O,
      applyAura: V,
      removeAura: z,
      sustain: mn,
      damage: U,
      heal: pe,
      shoot: ir,
      addZone: or,
      besideMe: ar,
      teleport: rr,
      around: sn,
      inCone: ln,
      incapacitate: oe,
      strip: ne,
      los: A,
      chest: k,
      evades: I,
      hardCC: N,
      enterCombat: ce,
      unstealth: le,
      setStacks: se,
      gain: me,
      worstOn: hn,
      goodMagic: gn,
      lift: _n,
      rng: l,
      nextId: () => _++,
    });
  (Object.assign(pn, nr.EFFECT), Object.assign(er, nr.GONE));

  function rr(e, t, n, r = !0) {
    ((e.pos.x = t.x),
      (e.pos.z = t.z),
      (e.pos.y = 0),
      (e.prev.x = t.x),
      (e.prev.y = 0),
      (e.prev.z = t.z),
      (e.vel.y = 0),
      (e.grounded = !0),
      (e.knocked = !1),
      (e.motion = null),
      r && ((e.yaw = e.prev.yaw = e.input.yaw = n), e.faceSeq++),
      (e.err.x = e.err.z = 0),
      (e.nudged = !1),
      x && (e.epoch++, (e.claims.length = 0)));
  }

  function ir(e, t, n, r = {}) {
    if (!r.mirrored && an(e, t, n)) return null;
    let i = r.from ?? {
        x: e.pos.x + Math.sin(e.yaw) * 0.6,
        y: e.pos.y + e.height * 0.7,
        z: e.pos.z + Math.cos(e.yaw) * 0.6,
      },
      a = {
        id: _++,
        ability: n.id,
        school: n.school,
        src: e.id,
        dst: t.id,
        pos: {
          ...i
        },
        prev: {
          ...i
        },
        speed: n.projectile.speed,
        damage: n.damage,
        born: S(),
        ...r,
      };
    return (
      delete a.from,
      f.push(a),
      E(`projectile`, {
        src: e.id,
        dst: t.id,
        ability: n.id,
        school: n.school,
        projectileId: a.id,
        pos: {
          ...i
        },
        to: k(t),
        speed: a.speed,
      }),
      a
    );
  }

  function ar(e, t) {
    for (let n of [-0.6, 0.6, -1.2, 1.2, -2, 2, Math.PI]) {
      let r = {
        x: e.pos.x + Math.sin(e.yaw + n) * t,
        y: 0,
        z: e.pos.z + Math.cos(e.yaw + n) * t
      };
      if (!ui({
          ...r
        }, null, 0.4, e.area, e.side, y.gatesOpen)) return r;
    }
    return e.pos;
  }

  function or(e, t, n, r, i = {}) {
    let a = {
      id: _++,
      ability: t.id,
      school: t.school,
      src: e.id,
      team: e.team,
      pos: {
        x: n.x,
        y: 0,
        z: n.z
      },
      radius: t.radius,
      start: S(),
      end: S() + r,
      next: i.impactAt || !t.tickEvery ? 1 / 0 : S() + t.tickEvery,
      stood: 0,
      follow: 0,
      ...i,
    };
    return (
      p.push(a),
      E(`zoneOn`, {
        src: e.id,
        ability: t.id,
        school: t.school,
        zoneId: a.id,
        pos: {
          ...a.pos
        },
        radius: t.radius,
        dur: r,
        impactAt: a.impactAt,
        follow: a.follow ? e.id : void 0,
      }),
      a
    );
  }

  function sr(e, t, n) {
    let r = p.indexOf(e);
    r < 0 ||
      (p.splice(r, 1),
        E(`zoneOff`, {
          src: e.src,
          ability: e.ability,
          school: e.school,
          zoneId: e.id,
          pos: {
            ...e.pos
          },
          reason: t,
          by: n?.id,
        }));
  }

  function cr(e, t) {
    let n = e.cast;
    if (!n) return;
    e.cast = null;
    let r = O(e, `virvel`);
    (r && z(e, r),
      !n.channel && t !== `done` && t !== `interrupt` && (e.gcdEnd = Math.min(e.gcdEnd, S() + 0.1)),
      E(`castStop`, {
        src: e.id,
        dst: n.dst,
        ability: n.ability,
        school: $[n.ability].school,
        reason: t,
        channel: n.channel,
      }));
  }

  function lr(e) {
    let t = e.cast;
    if (!t) return;
    let n = y.ability(e, t.ability),
      r = S(),
      i = t.dst ? u.get(t.dst) : null;
    if (!n.moving && !t.free && (ft(e) || !e.grounded) && (t.channel || t.end - r > a6.slideCast))
      cr(e, `moved`);
    else if (n.target === `enemy` && (i.dead || !j(e.id, i.id) || L(e, i))) cr(e, `target`);
    else if (t.channel) {
      for (; t.left > 0 && r >= t.next - 1e-6;) {
        if ((t.left--, (t.next += t.every), n.id === `virvel`)) {
          for (let t of sn(e, n.radius))
            if (!t.flags.incapacitated) {
              let r = U(e, t, n.tickDamage, n.school, n.id, {
                  melee: !0
                }),
                i = w(e, `blodvirvel`);
              r && i && pe(e, e, r * i.part, n.id, {
                dot: !0
              });
            }
        } else if (n.id === `nykraft`) me(e, e.resMax * n.manaPct);
        else {
          if (gc(e.pos, i.pos) > n.range + 4 || !A(e, i) || gl(e, i.pos) > a6.front) {
            cr(e, `target`);
            return;
          }
          let r = t.left % 2 ? 1 : -1,
            a = e.yaw + r * 0.5;
          ir(e, i, n, {
            damage: n.tickDamage,
            from: {
              x: e.pos.x + Math.sin(a) * 0.8,
              y: e.height * 0.85,
              z: e.pos.z + Math.cos(a) * 0.8
            },
          });
        }
        if (e.cast !== t) return;
      }
      r >= t.end - 1e-6 && cr(e, `done`);
    } else
      r < t.end - 1e-6 ||
      ((n.target === `enemy` || (n.target === `ally` && i !== e)) &&
        (i.dead ||
          gc(e.pos, i.pos) > n.range + 4 ||
          !A(e, i) ||
          (n.target === `enemy` && gl(e, i.pos) > a6.front)) ?
        (cr(e, `target`),
          e.control === `player` &&
          gt(
            e,
            n,
            i.dead ?
            `badTarget` :
            A(e, i) ?
            gc(e.pos, i.pos) > n.range + 4 ?
            `range` :
            `facing` :
            `los`,
          )) :
        e.res < n.cost ?
        cr(e, `cancel`) :
        ((e.cast = null),
          tn(e, n),
          en(e, n),
          n.target === `enemy` && ce(e),
          E(`castStop`, {
            src: e.id,
            dst: t.dst,
            ability: n.id,
            school: n.school,
            reason: `done`,
            channel: !1,
          }),
          E(`castRelease`, {
            src: e.id,
            dst: t.dst,
            ability: n.id,
            school: n.school,
            slot: n.anim.release,
            ground: t.ground,
          }),
          on(e, i, n, t.ground)));
  }

  function ur(e) {
    let t = ad[e.klass].swing ?? (e.control === `dummy` ? ci : null);
    if (
      !t ||
      !e.autoOn ||
      e.stealth ||
      N(e) ||
      e.flags.disarmed ||
      e.cast ||
      e.motion ||
      S() < e.swingAt
    )
      return;
    let n = u.get(e.targetId);
    if (!n || n.team === e.team || n.dead || !j(e.id, n.id) || n.flags.incapacitated || P(n, `fysisk`))
      return;
    let r = (t) => iu(e.pos, t.pos) <= 4.2 ** 2 && gl(e, t.pos) <= a6.front && A(e, t) && !L(e, t);
    if (!r(n)) {
      let t = x?.ghost(e, n, g);
      if (!t || !r(t)) return;
    }
    let i = `attack_` + ((e.swingN++ % 3) + 1),
      a = S() + t.windup;
    ((e.swingAt = S() + t.every / (1 + te(e, `swingFast`))),
      E(`swing`, {
        src: e.id,
        dst: n.id,
        ability: `auto`,
        school: `fysisk`,
        slot: i,
        hitAt: a,
        dur: t.windup + 0.35,
      }),
      D(a, () => {
        if (!(e.dead || n.dead || N(e) || n.flags.incapacitated)) {
          if (gc(e.pos, n.pos) > 6.2)
            E(`miss`, {
              src: e.id,
              dst: n.id,
              ability: `auto`,
              reason: `range`
            });
          else if (U(e, n, t.damage, `fysisk`, `auto`, {
              melee: !0,
              auto: !0
            })) {
            t.rage && he(e, t.rage);
            let n = O(e, `bladrytme`);
            n && me(e, n.swingGain);
          }
        }
      }));
  }

  function dr(e) {
    return e.flags.feared ? fr : e.input;
  }
  let fr = {
    fwd: 1,
    strafe: 0
  };

  function pr(e, t) {
    let n = S();
    if (e.motion?.kind === `charge`) {
      let n = u.get(e.motion.dst),
        r = gc(e.pos, n.pos),
        i = $[e.motion.ability].chargeSpeed,
        a = Math.min(i * t, Math.max(0, r - (e.radius + n.radius + 1))),
        o = (n.pos.x - e.pos.x) / (r || 1),
        s = (n.pos.z - e.pos.z) / (r || 1);
      ((e.pos.x += o * a),
        (e.pos.z += s * a),
        (e.vel.x = o * i),
        (e.vel.z = s * i),
        (e.yaw = e.input.yaw = Math.atan2(o, s)),
        e.faceSeq++,
        ui(e.pos, e.vel, e.radius, e.area, e.side, y.gatesOpen));
      return;
    }
    if (e.motion?.kind === `leap`) {
      let n = e.motion,
        r = Math.min(1, (n.t += t) / n.dur);
      ((e.pos.x = ru(n.from.x, n.to.x, r)),
        (e.pos.z = ru(n.from.z, n.to.z, r)),
        (e.pos.y = n.up * 4 * r * (1 - r)),
        (e.grounded = !1),
        (e.vel.y = 0),
        (e.moving = !0),
        r >= 1 &&
        ((e.pos.y = 0),
          (e.grounded = !0),
          (e.motion = null),
          E(`land`, {
            src: e.id,
            ability: n.ability,
            pos: {
              ...e.pos
            },
            amount: 9
          })));
      return;
    }
    if (e.flags.feared) {
      let r = O(e, `krigsbrol`);
      if (r && !r.still) {
        n > r.turnAt && ((r.yaw += l.range(-1.3, 1.3)), (r.turnAt = n + l.range(0.7, 1.3)));
        let i = {
            x: e.pos.x + Math.sin(r.yaw) * 2.5,
            z: e.pos.z + Math.cos(r.yaw) * 2.5
          },
          a = t / ef;
        ((!pi(i.x, i.z, 1.5) || _i.some((e) => Math.hypot(i.x - e.x, i.z - e.z) < e.baseRadius + 0.6)) &&
          (r.yaw += 0.14 * a),
          (e.yaw += go(dc(r.yaw - e.yaw), -0.22 * a, 0.22 * a)));
      }
    } else e.flags.stunned || e.flags.locked || e.dead || (e.yaw = e.input.yaw);
    n <= e.jumpUntil &&
      e.grounded &&
      !N(e) &&
      !e.flags.rooted &&
      !e.dead &&
      (h3(e, dr(e), e.speed, 0, y.gatesOpen),
        (e.jumpUntil = -1),
        (e.grounded = !1),
        (e.vel.y = u3),
        E(`jump`, {
          src: e.id,
          pos: {
            ...e.pos
          }
        }));
    let r = e.knocked,
      i = h3(e, e.dead ? gr : dr(e), e.dead ? 0 : e.speed, t, y.gatesOpen);
    (i && E(`land`, {
        src: e.id,
        pos: {
          ...e.pos
        },
        amount: i,
        knocked: r
      }),
      e.area === `room` && y.gatesOpen && Math.abs(e.pos.z) < 34.6 && (e.area = `arena`),
      (e.moving = Math.hypot(e.vel.x, e.vel.z) > 0.3));
  }

  function mr(e) {
    x && e.control === `player` ? x.step(e) : hr(e);
  }

  function hr(e) {
    let t = S(),
      n = Math.max(0, ef - e.ahead);
    if (
      ((e.ahead = 0),
        e.motion?.kind === `charge` &&
        (u.get(e.motion.dst).dead || t > e.motion.until) &&
        (e.motion = null),
        pr(e, n),
        e.motion?.kind !== `charge`)
    )
      return;
    let r = u.get(e.motion.dst),
      i = e.motion.ability === `storm` && w(e, `skrens`),
      a = (t) => mn(e, t, `jordtramp`, i.dur, {
        slow: i.slow,
        ability: `storm`
      });
    if (i)
      for (let t of sn(e, 2)) t !== r && !t.flags.incapacitated && a(t);
    if (gc(e.pos, r.pos) > e.radius + r.radius + 1.25) return;
    let o = y.ability(e, e.motion.ability);
    if (((e.motion = null), (e.vel.x *= 0.12), (e.vel.z *= 0.12), o.target === `friend`))
      V(e, r, o.id, o.dur);
    else {
      if (i)
        for (let t of sn(e, i.reach)) t.flags.incapacitated || a(t);
      (E(`swing`, {
          src: e.id,
          dst: r.id,
          ability: `storm`,
          school: `fysisk`,
          slot: `attack_1`,
          hitAt: t,
          dur: 0.35,
        }),
        U(e, r, o.damage, o.school, o.id),
        r.dead || V(e, r, `storm`, o.stun),
        (e.swingAt = Math.max(e.swingAt, t + 0.4)));
    }
  }
  let gr = {
    fwd: 0,
    strafe: 0
  };

  function _r(e, t, n) {
    (e.control === `player` &&
      ((e.err.x += e.pos.x - t), (e.err.z += e.pos.z - n), x && (e.epoch++, (e.claims.length = 0))),
      (e.pos.x = t),
      (e.pos.z = n));
  }

  function ei() {
    for (let e = 0; e < d.length; e++)
      for (let t = e + 1; t < d.length; t++) {
        let n = d[e],
          r = d[t],
          i = n.control === `player`,
          a = r.control === `player`;
        if (
          n.dead ||
          r.dead ||
          n.motion ||
          r.motion ||
          n.stealth ||
          r.stealth ||
          n.area !== r.area ||
          (i && (a || n.moving)) ||
          (a && r.moving)
        )
          continue;
        let o = (n.radius + r.radius) * 0.95,
          s = r.pos.x - n.pos.x,
          c = r.pos.z - n.pos.z,
          l = s * s + c * c;
        if (l >= o * o || Math.abs(n.pos.y - r.pos.y) > 1.2) continue;
        let u = Math.sqrt(l) || 0.01,
          f = Math.min(0.09, (o - u) * 0.3),
          p = l ? s / u : 1,
          m = l ? c / u : 0,
          h = i ? 0 : n.flags.stunned || n.flags.rooted ? 0.15 : 1,
          g = a ? 0 : r.flags.stunned || r.flags.rooted ? 0.15 : 1,
          _ = (f * 2) / (h + g);
        (h &&
          ((n.pos.x -= p * _ * h),
            (n.pos.z -= m * _ * h),
            ui(n.pos, null, n.radius, n.area, n.side, y.gatesOpen)),
          g &&
          ((r.pos.x += p * _ * g),
            (r.pos.z += m * _ * g),
            ui(r.pos, null, r.radius, r.area, r.side, y.gatesOpen)));
      }
  }

  function ti(e) {
    let t = S();
    for (let n of [...e.auras])
      if (e.auras.includes(n)) {
        for (;
          (n.dot || n.hot) &&
          t >= n.nextTick - 1e-6 &&
          n.nextTick <= n.end + 1e-6 &&
          !e.dead &&
          e.auras.includes(n);
        )
          ((n.nextTick += 1),
            n.dot ?
            U(u.get(n.src), e, n.dot, n.school ?? `fysisk`, n.ability, {
              dot: !0
            }) :
            pe(n.self ? e : u.get(n.src), e, n.hot, n.ability, {
              dot: !0
            }));
        t >= n.end - 1e-6 && z(e, n, `expired`);
      }
      (M(e),
        e.stealth &&
        g % 30 == 0 &&
        w(e, `skyggero`) &&
        pe(e, e, e.hpMax * w(e, `skyggero`).regen, `snik`, {
          dot: !0
        }),
        e.klass === `gnome-mage` &&
        (e.trail.push({
            x: e.pos.x,
            z: e.pos.z,
            hp: e.hp
          }),
          e.trail.length > $.tilbakespoling.rewind / 0.03333333333333333 && e.trail.shift()));
    let n = ad[e.klass];
    (n.resRegen && me(e, n.resRegen * ef),
      n.resDecay && e.combatUntil < t && me(e, -n.resDecay * ef),
      (e.pressure *= 0.989));
  }

  function ni() {
    for (let e = f.length - 1; e >= 0; e--) {
      let t = f[e],
        n = u.get(t.src),
        r = u.get(t.dst),
        i = y.ability(n, t.ability),
        a = (n = {}) => {
          (f.splice(e, 1),
            E(`projectileHit`, {
              src: t.src,
              dst: t.dst,
              ability: t.ability,
              school: t.school,
              projectileId: t.id,
              pos: {
                ...t.pos
              },
              ...n,
            }));
        };
      ((t.prev.x = t.pos.x),
        (t.prev.y = t.pos.y),
        (t.prev.z = t.pos.z),
        (r.dead || t.lost) && ((t.lost = !0), (t.lostAt ??= S())));
      let o = t.lost ? (t.aim ?? k(r)) : (t.aim = k(r)),
        s = o.x - t.pos.x,
        c = o.y - t.pos.y,
        l = o.z - t.pos.z,
        p = Math.hypot(s, c, l),
        m = t.speed * ef,
        h =
        p <= m ? o : {
          x: t.pos.x + (s / p) * m,
          y: t.pos.y + (c / p) * m,
          z: t.pos.z + (l / p) * m
        },
        g = {
          x: 0,
          y: 0,
          z: 0
        };
      if (ri(t.pos, h, g)) {
        ((t.pos = g),
          a({
            blocked: !0,
            dst: void 0
          }),
          t.lost || E(`miss`, {
            src: t.src,
            dst: t.dst,
            ability: t.ability,
            reason: `pillar`
          }));
        continue;
      }
      if (
        ((t.pos.x = h.x),
          (t.pos.y = h.y),
          (t.pos.z = h.z),
          p > m + 0.3 || (a(t.lost ? {
            fizzled: !0,
            dst: void 0
          } : {}), t.lost))
      )
        continue;
      if (!t.mirrored && G(n, r, i)) {
        ir(r, n, i, {
          damage: t.damage,
          from: {
            ...t.pos
          },
          mirrored: !0
        });
        continue;
      }
      let _ = P(r, t.school) || (t.school === `fysisk` && I(r, n, !1));
      if (
        (U(n, r, t.damage, t.school, t.ability),
          i.id === `ildkule` &&
          tr &&
          !_ &&
          w(n, `stjerneskudd`) &&
          n.cooldowns.meteor &&
          (n.cooldowns.meteor -= w(n, `stjerneskudd`).less),
          i.id === `lynbolt` && fn(n, r, t.damage),
          !r.dead &&
          !_ &&
          (i.slow && V(n, r, i.id, i.slowDur, {
              slow: i.slow
            }),
            i.dot && V(n, r, i.id, i.dotDur + 0.05, {
              dot: i.dot,
              school: i.school
            }),
            i.silence &&
            (r.cast && _e(n, r, i), V(n, r, i.id, i.silence + (w(n, `tungtskjold`)?.more ?? 0)))),
          t.jumps > 0)
      ) {
        let e = d
          .filter(
            (e) =>
            e.team !== n.team &&
            !e.dead &&
            !e.stealth &&
            !t.hit.includes(e.id) &&
            !e.flags.incapacitated &&
            gc(e.pos, r.pos) < i.jumpRange &&
            A(r, e),
          )
          .sort((e, t) => iu(e.pos, r.pos) - iu(t.pos, r.pos))[0];
        e &&
          ir(n, e, i, {
            from: {
              ...t.pos
            },
            damage: t.damage * i.jumpMult,
            jumps: t.jumps - 1,
            hit: [...t.hit, e.id],
          });
      }
    }
  }

  function ai() {
    let e = S();
    for (let t = p.length - 1; t >= 0; t--) {
      let n = p[t],
        r = u.get(n.src),
        i = y.ability(r, n.ability);
      if (e >= n.end - 1e-6 || (r.dead && n.ability !== `meteor`)) sr(n, `expired`);
      else {
        if (n.follow) {
          let e = n.follow > 0.1 ? ar(r, n.follow) : r.pos;
          ((n.pos.x += (e.x - n.pos.x) * 0.25), (n.pos.z += (e.z - n.pos.z) * 0.25));
        }
        if (i.stomp) {
          let e = d.find(
            (e) =>
            e.team !== n.team &&
            !e.dead &&
            !N(e) &&
            !e.stealth &&
            e.pos.y < 0.5 &&
            gc(e.pos, n.pos) < 1.1,
          );
          if (((n.stood = e ? n.stood + ef : 0), n.stood >= i.stomp - 1e-6)) {
            sr(n, `stomped`, e);
            continue;
          }
        }
        if ((nr.ZONE[n.ability]?.(n, i, r), !(e < n.next - 1e-6))) {
          ((n.next += i.tickEvery), nr.TICK[n.ability]?.(n, i, r));
          for (let e of d)
            if (!(e.dead || gc(e.pos, n.pos) > n.radius)) {
              if (i.tickHeal && e.team === n.team) {
                let t = i.cleanse && O(e, `gift`);
                (t && _n(r, e, t, i.id), pe(r, e, i.tickHeal, i.id, {
                  dot: !0
                }));
              } else
                i.tickDamage &&
                e.team !== n.team &&
                !e.flags.incapacitated &&
                U(r, e, i.tickDamage, i.school, i.id, {
                  dot: !0
                });
            }
        }
      }
    }
  }

  function oi() {
    let e = S();
    if (y.phase === `prep`) {
      let t = Math.ceil(r - e - 1e-6);
      if (
        (t !== (g === 1 ? -1 : Math.ceil(r - (e - 0.03333333333333333) - 1e-6)) &&
          t > 0 &&
          t <= r &&
          E(`countdown`, {
            left: t
          }),
          e >= r - 1e-6)
      ) {
        ((y.phase = `fight`), (y.fightStart = e));
        for (let e of d) {
          let t = ad[e.klass];
          ((e.hp = e.hpMax), (e.res = t.resStart));
        }
        (E(`countdown`, {
          left: 0
        }), E(`gates`, {
          open: !0
        }));
      }
      return;
    }
    if (y.phase !== `fight`) return;
    let t = (y.fightTime = e - y.fightStart);
    if ((!y.gatesOpen && !y.gatesShut && t >= a6.gateLift - 1e-6 && (y.gatesOpen = !0), y.gatesOpen)) {
      let e = d.filter((e) => e.area === `room`);
      if (t > 6 && (t > 16 || d.every((e) => e.dead || Math.abs(e.pos.z) < 25)) && !e.length)
        ((y.gatesOpen = !1), (y.gatesShut = !0), E(`gates`, {
          open: !1
        }));
      else if (t > 20)
        for (let t of e) _r(t, t.pos.x * 0.9, t.pos.z - t.side * 0.25);
    }
    if (y.training) {
      y.dampening = y.fury = 0;
      return;
    }
    y.dampening = go((t - a6.dampStart) * a6.dampPerSec, 0, 1);
    let n = Math.max(0, t - a6.furyStart);
    if (((y.fury = n * (a6.furyPerSec + n * a6.furyAccel)), t > a6.stealthUntil))
      for (let e of d) e.stealth && le(e);
    if (t > a6.doomStart && Math.floor(t) !== Math.floor(t - 0.03333333333333333)) {
      let e = 0.015 * (1 + (t - a6.doomStart) / 8);
      for (let t of d)
        if (!t.dead) {
          let n = Math.min(t.hp, Math.round(t.hpMax * e));
          ((t.hp -= n),
            E(`damage`, {
              src: t.id,
              dst: t.id,
              ability: `arena`,
              school: `ild`,
              amount: n,
              crit: !1,
              dot: !0,
              pos: k(t),
            }),
            t.hp <= 0 && (ge(t, t, `arena`), y.stats[t.id].kills--));
        }
    }
  }

  function si(e) {
    let t = y.training.dummy,
      n = y.enemiesOf(e).sort((t, n) => iu(t.pos, e.pos) - iu(n.pos, e.pos))[0];
    if (
      ((e.res = e.resMax),
        (e.autoOn = t === `slag`),
        (e.targetId = n?.id ?? null),
        !n ||
        t === `staa` ||
        N(e) ||
        ((e.input.yaw = e.yaw + go(dc(eu(e.pos, n.pos) - e.yaw), -0.2, 0.2)),
          t !== `kast` || e.cast || S() < (e.nextBolt ?? 0) || !j(e.id, n.id)))
    )
      return;
    let r = $[e.klass === `orc-shaman` ? `lynbolt` : `frostbolt`];
    lt(e, r, n) || ((e.nextBolt = S() + 3), nn(e, r, n, null));
  }
  let ci = {
    every: 2.4,
    windup: 9 * ef,
    damage: 420
  };

  function li() {
    if (y.phase !== `fight` || y.training) return;
    let e = [0, 1].map((e) => d.some((t) => t.team === e && !t.dead));
    if (!(e[0] && e[1])) {
      ((y.phase = `over`), (y.winner = e[0] ? 0 : e[1] ? 1 : null));
      for (let e of d)
        (e.cast && cr(e, `cancel`),
          (e.queue = e.quick = null),
          (e.autoOn = !1),
          e.brain && (e.input.fwd = e.input.strafe = 0));
      E(`matchEnd`, {
        winner: y.winner,
        dur: y.fightTime,
        stats: y.stats
      });
    }
  }
  let di = 0;

  function fi(e) {
    let t = g + e,
      n = Math.exp((-Math.max(0, t - di) * ef) / 0.05);
    di = t;
    for (let t of d)
      if (t.control === `player` && !t.driven && !(t.dead && y.remote)) {
        let r = Math.max(0, e * ef - t.ahead);
        ((t.ahead += r),
          pr(t, r),
          (t.err.x *= n),
          (t.err.z *= n),
          (t.view.x = t.pos.x + t.err.x),
          (t.view.y = t.pos.y),
          (t.view.z = t.pos.z + t.err.z),
          (t.view.yaw = t.yaw));
      } else
        ((t.view.x = ru(t.prev.x, t.pos.x, e)),
          (t.view.y = ru(t.prev.y, t.pos.y, e)),
          (t.view.z = ru(t.prev.z, t.pos.z, e)),
          (t.view.yaw = ol(t.prev.yaw, t.yaw, e)),
          y.remote && ((t.err.x *= n), (t.err.z *= n), (t.view.x += t.err.x), (t.view.z += t.err.z)));
  }
  return y;
};
var _x = Object.assign({
  './view/characters.js': () =>
    mo(() => import(`./characters-BtbWIVTV.js`), __vite__mapDeps([7, 6, 1, 2, 8, 5])),
});
async function e5(e, t) {
  let n = await _x[`./view/characters.js`]?.();
  return n?.loadCharacter ? n.loadCharacter(e, t) : n5(e, t);
};
var t5 = {
  'orc-warrior': 2.3,
  'orc-shaman': 2.15,
  'undead-rogue': 1.95,
  'gnome-mage': 1.25,
  'human-paladin': 2.05,
};
function n5(e, {
  team: t = 0
} = {}) {
  let n = ad[e]?.height ?? t5[e],
    r = new m(),
    i = {},
    a = new p({
      color: t ? 3498176 : 0xb03020,
      roughness: 0.6
    }),
    o = new ar(new gr(n * 0.18, n * 0.64, 8, 20), a);
  ((o.position.y = n / 2), (o.castShadow = o.receiveShadow = !0), r.add(o));
  let s = new ar(new ur(0.1, 0.35, 10), a);
  ((s.rotation.x = Math.PI / 2), s.position.set(0, n * 0.8, n * 0.22), (s.castShadow = !0), r.add(s));
  for (let [e, t, a] of [
      [`weapon_r`, 0.5, -0.4],
      [`weapon_l`, 0.5, 0.4],
      [`hand_r`, 0.45, -0.4],
      [`hand_l`, 0.45, 0.4],
      [`chest`, 0.65, 0],
      [`head`, 0.9, 0],
      [`feet`, 0, 0],
      [`overhead`, 1.12, 0],
    ]) {
    let o = new _r();
    (o.position.set(a, n * t, 0), r.add(o), (i[e] = o));
  }
  return {
    root: r,
    height: n,
    socket: (e) => i[e] ?? r,
    onEvent() {},
    setTint() {},
    setGhost() {},
    dispose() {},
    setStealth(e) {
      r.visible = e < 0.95;
    },
    update(e, t) {
      (r.position.set(t.view.x, t.view.y, t.view.z),
        (r.rotation.y = t.view.yaw),
        (o.rotation.x = t.dead ? Math.PI / 2 : 0));
    },
  };
};
var r5 = 0.25;
var i5 = 0.45;
var a5 = {
    stottannringen: {
      fence: {
        top: 4.6,
        tips: 6.4,
        thick: 0.9
      },
      edge: 8.3,
      foot: 2.1,
      port: [
        [3.75, 6.1, 0, 9.8, 35.25, 38.2],
        [4, 6.3, 0, 1.8, 38.2, 47.5],
      ],
      house: [
        [4.9, 7.1, 0, 5.4, 42.9, 44.2]
      ],
      solid: [
        [6, 8.3, 0, 6.9, 34.7, 37.3],
        [6.75, 7.15, 4.4, 5.4, 42.9, 44.2],
      ],
      beam: [0, 4, 3.4, 6.7, 35.5, 37.2],
      grid: [0, 4, 0, 5.3, 35.75, 36.45],
      pillar: {
        stein: [
          [3.1, 0, 1.3],
          [2.75, 1.3, 2.9],
          [2.05, 2.9, 8.8],
          [2.65, 3.5, 4.9],
          [2.75, 6.8, 8.8],
        ],
      },
    },
    lovegarden: {
      fence: {
        top: 3.7,
        tips: 5.5,
        thick: 2
      },
      edge: 8,
      clear: !0,
      foot: 1.8,
      port: [
        [3.55, 8, 0, 14, 34.9, 38.3],
        [4, 6.5, 0, 1.7, 38.2, 39.8],
        [5.4, 6.5, 0, 1.4, 39.7, 46.6],
      ],
      house: [
        [4.6, 7.1, 0, 4, 46.4, 49]
      ],
      solid: [],
      beam: [0, 4, 3.4, 7.4, 35.4, 38.1],
      grid: [0, 4, 0, 5.3, 35.7, 36.3],
      pillar: {
        bal: [
          [2.15, 0, 2.9],
          [1.2, 2.9, 4.5],
          [1.55, 4.5, 6.2],
        ],
        statue: [
          [3.45, 0, 2.9],
          [2.7, 2.8, 3.3],
          [2.1, 3.2, 6.4],
          [2.35, 6.4, 7.7],
          [2, 7.6, 8.9],
        ],
      },
    },
  };
var o5 = [0, 0];
var s5 = [0, 0];
function c5(e, t, n, r, i) {
  if (e + t * n < i) return n;
  if (t >= 0) return 1 / 0;
  let a = (i - e) / t;
  return a < r ? a : 1 / 0;
};
function l5(e) {
  if (!e?.heightAt) return () => 0;
  let t = new Float32Array(40401).fill(-1e3);
  return (
    e.root.updateMatrixWorld(!0),
    e.root.traverse((e) => {
      if (
        !e.isMesh ||
        (!/^land\d+/.test(e.name + `|` + (e.parent?.name ?? ``)) &&
          !/^land\d+/.test(e.parent?.name ?? ``))
      )
        return;
      let n = e.geometry.attributes.position,
        r = e.geometry.index,
        i = e.matrixWorld.elements,
        a = r ? r.count : n.count,
        o = [0, 0, 0],
        s = [0, 0, 0],
        c = [0, 0, 0];
      for (let e = 0; e + 2 < a; e += 3) {
        for (let t = 0; t < 3; t++) {
          let a = r ? r.getX(e + t) : e + t,
            l = n.getX(a),
            u = n.getY(a),
            d = n.getZ(a);
          ((o[t] = i[0] * l + i[4] * u + i[8] * d + i[12]),
            (s[t] = i[1] * l + i[5] * u + i[9] * d + i[13]),
            (c[t] = i[2] * l + i[6] * u + i[10] * d + i[14]));
        }
        let a = Math.max(-100, Math.floor(Math.min(...o))),
          l = Math.min(100, Math.ceil(Math.max(...o))),
          u = Math.max(-100, Math.floor(Math.min(...c))),
          d = Math.min(100, Math.ceil(Math.max(...c))),
          f = (c[1] - c[2]) * (o[0] - o[2]) + (o[2] - o[1]) * (c[0] - c[2]);
        if (!(a > l || u > d || Math.abs(f) < 1e-9))
          for (let e = u; e <= d; e++)
            for (let n = a; n <= l; n++) {
              let r = ((c[1] - c[2]) * (n - o[2]) + (o[2] - o[1]) * (e - c[2])) / f,
                i = ((c[2] - c[0]) * (n - o[2]) + (o[0] - o[2]) * (e - c[2])) / f,
                a = 1 - r - i;
              if (r < -0.01 || i < -0.01 || a < -0.01) continue;
              let l = r * s[0] + i * s[1] + a * s[2],
                u = (e + 100) * 201 + n + 100;
              l > t[u] && (t[u] = l);
            }
      }
    }),
    (n, r) => {
      if (Math.abs(n) < 43.5 && Math.abs(r) < 55.5) return e.heightAt(n, r);
      let i = Math.min(199.999, Math.max(0, n + 100)),
        a = Math.min(199.999, Math.max(0, r + 100)),
        o = i | 0,
        s = (a | 0) * 201 + o,
        c = Math.max(t[s], t[s + 1], t[s + 201], t[s + 201 + 1]);
      return c > -900 ? c : e.heightAt(n, r);
    }
  );
};
function u5(e, t, n, r, i, a) {
  if (Math.abs(t) < 1e-9) return e > i && e < a ? n : 1 / 0;
  let o = (i - e) / t,
    s = (a - e) / t,
    c = Math.max(n, Math.min(o, s));
  return c < Math.min(r, Math.max(o, s)) ? c : 1 / 0;
};
function d5(e) {
  let t = l5(e),
    n = a5[li] ?? a5.stottannringen,
    {
      top: r,
      tips: i,
      thick: a
    } = n.fence,
    o = n.edge,
    s = Array(8).fill(!1),
    c = (e, t, n, r) => (e * e) / (n * n) + (t * t) / (r * r),
    l = [],
    u = [],
    d = [];
  for (let e of [1, -1]) {
    let t = (t) => (e > 0 ? [t[4], t[5]] : [-t[5], -t[4]]),
      r = (e) => [1, -1].map((n) => [...(n > 0 ? [e[0], e[1]] : [-e[1], -e[0]]), e[2], e[3], ...t(e)]);
    for (let e of n.solid) l.push(...r(e));
    for (let [t, i] of [
        [n.port, 4],
        [n.house ?? [], 6],
      ])
      for (let a of t)
        for (let t of r(a))
          u.push({
            b: t,
            foot: [t[0], t[1], 0, Math.min(t[3], n.foot + 0.3), t[4], t[5]],
            k: e > 0 ? i : i + 1,
          });
    for (let [r, i] of [
        [n.beam, !1],
        [n.grid, !0],
      ])
      d.push([
        [-r[1], r[1], r[2], r[3], ...t(r)], e > 0 ? 4 : 5, i
      ]);
  }
  let f = _i.map((e) => n.pillar[e.kind] ?? Object.values(n.pillar)[0]),
    p = n.beam[4];
  return {
    cast: function(e, m, h, g, _ = !1, v = r5) {
      let y = h,
        b = _ === !0,
        x = e.x + m.x * h,
        S = e.z + m.z * h;
      _i.forEach((t, n) => {
        s[n] = !1;
        let r = Math.hypot(e.x - t.x, e.z - t.z);
        for (let [i, a, o] of f[n]) {
          let c = i + v + (b && r > i + v + i5 ? i5 : 0);
          if (!ai(e.x, e.z, x, S, t.x, t.z, c, o5) || o5[0] <= 0) continue;
          let l = u5(e.y, m.y, o5[0] * h, o5[1] * h, a - v, o + v);
          l !== 1 / 0 && ((s[n] = !0), b || (y = Math.min(y, l)));
        }
      });
      let C = fi - v,
        w = hi - v,
        T = fi + a + v,
        E = hi + a + v,
        D = c(e.x, e.z, C, w) < 1,
        O = f5(e, m, h, C, w, s5),
        k = s5[0],
        A = s5[1],
        j = f5(e, m, h, T, E, s5),
        M = s5[0],
        N = s5[1],
        P = (t, n) => {
          (Math.abs(e.x + m.x * t) < o &&
            Math.abs(e.z + m.z * t) > 30 &&
            (t = Math.abs(m.x) < 1e-6 ? 1 / 0 : Math.max(t, ((m.x > 0 ? o : -o) - e.x) / m.x)),
            n <= t ||
            ((y = Math.min(y, c5(e.y, m.y, t, n, r + v))),
              D && h - t < 4 + a && c5(e.y, m.y, t, h, i + v) < 1 / 0 && (y = Math.min(y, t))));
        };
      if (
        (j && (O ? (!D && M > 0 && P(M, k), A < h && P(A, N)) : P(M, N)),
          s.fill(!1, 4),
          Math.max(Math.abs(e.z), Math.abs(S)) > 34)
      ) {
        for (let t of l) y = Math.min(y, p5(e, m, h, t, v));
        let t = _ && Math.abs(e.z) > p - 1,
          r = [];
        for (let i of u) {
          let a = p5(e, m, h, i.b, v);
          if (a === 1 / 0) continue;
          let o = i.b[3] > n.foot;
          if (!_ || (!t && !(n.clear && o) && a >= 2.5)) {
            y = Math.min(y, a);
            continue;
          }
          o && r.push(i.k, a);
          let s = t || (n.clear && i.k > 5) ? p5(e, m, h, i.foot, v) : 1 / 0;
          s >= 2.5 && (y = Math.min(y, s));
        }
        for (let e = 0; e < r.length; e += 2) r[e + 1] < y && (s[r[e]] = !0);
        for (let [t, n, r] of d) {
          if (!_) {
            if (!r || !g) {
              let r = p5(e, m, h, t, v);
              r < 1 / 0 && ((s[n] = !0), (y = Math.min(y, r)));
            }
            continue;
          }
          let i = n === 4 ? 1 : -1,
            a = e.z * i,
            o = (e.z + m.z * y) * i;
          Math.min(a, o) < p && Math.max(a, o) > p && (s[n] = !0);
        }
      }
      if (
        (m.y < 0 && (y = Math.min(y, Math.max(0, (e.y - v) / -m.y))),
          Math.max(Math.abs(x) - fi, Math.abs(S) - hi) > 0 || c(x, S, fi, hi) > 1)
      ) {
        let n = (n) => e.y + m.y * n < t(e.x + m.x * n, e.z + m.z * n) + v;
        for (let e = 1; e < y + 1; e += 1) {
          let t = Math.min(e, y);
          if (!n(t)) continue;
          let r = t - 1,
            i = t;
          for (let e = 0; e < 6; e++) {
            let e = (r + i) / 2;
            n(e) ? (i = e) : (r = e);
          }
          y = Math.max(0, r);
          break;
        }
      }
      return Math.max(0, y);
    },
    gap: function(e, n, i) {
      let s = (e) => i?.[e] < 0.02,
        p = e.y - t(e.x, e.z);
      if (
        (_i.forEach((t, n) => {
            for (let [r, i, a] of f[n]) {
              let n = Math.hypot(e.x - t.x, e.z - t.z) - r,
                o = Math.max(i - e.y, e.y - a);
              p = Math.min(p, n > 0 && o > 0 ? Math.hypot(n, o) : Math.max(n, o));
            }
          }),
          e.y < r && !(Math.abs(e.x) < o && Math.abs(e.z) > 30))
      ) {
        let t = (1 - Math.sqrt(c(e.x, e.z, fi, hi))) * fi,
          n = (Math.sqrt(c(e.x, e.z, fi + a, hi + a)) - 1) * fi;
        p = Math.min(p, Math.max(t, n));
      }
      for (let t of [
          ...l,
          ...u.map((e) => (s(e.k) ? e.foot : e.b)),
          ...d.filter((e) => !s(e[1]) && (!e[2] || !n)).map((e) => e[0]),
        ]) {
        let n = [t[0] - e.x, e.x - t[1], t[2] - e.y, e.y - t[3], t[4] - e.z, e.z - t[5]],
          r = Math.max(...n);
        p = Math.min(
          p,
          r > 0 ?
          Math.hypot(Math.max(n[0], n[1], 0), Math.max(n[2], n[3], 0), Math.max(n[4], n[5], 0)) :
          r,
        );
      }
      return p;
    },
    ground: t,
    blocked: s,
    inside: (e) => Math.abs(e.z) > p,
  };
};
function f5(e, t, n, r, i, a) {
  a[0] = a[1] = 0;
  let o = e.x / r,
    s = e.z / i,
    c = t.x / r,
    l = t.z / i,
    u = c * c + l * l,
    d = o * c + s * l,
    f = o * o + s * s - 1,
    p = d * d - u * f;
  if (u < 1e-9) return (f < 0 && (a[1] = n), f < 0);
  if (p <= 0) return !1;
  let m = Math.sqrt(p),
    h = (-d - m) / u,
    g = (-d + m) / u;
  return g <= 0 || h >= n ? !1 : ((a[0] = Math.max(0, h)), (a[1] = Math.min(n, g)), !0);
};
function p5(e, t, n, r, i = r5) {
  let a = 0,
    o = n;
  for (let [n, s, c, l] of [
      [e.x, t.x, r[0], r[1]],
      [e.y, t.y, r[2], r[3]],
      [e.z, t.z, r[4], r[5]],
    ]) {
    let e = c - i,
      t = l + i;
    if (Math.abs(s) < 1e-9) {
      if (n < e || n > t) return 1 / 0;
      continue;
    }
    let r = (e - n) / s,
      u = (t - n) / s;
    if (((a = Math.max(a, Math.min(r, u))), (o = Math.min(o, Math.max(r, u))), a > o)) return 1 / 0;
  }
  return a > 0 ? a : 1 / 0;
};
var m5 = 0.9;
var h5 = 0.06;
var g5 = 60;
var _5 = 20;
var e7 = (89 * Math.PI) / 180;
var t7 = 1.2;
var n7 = 2;
var r7 = 0.11;
var i7 = 0.08;
var a7 = {
    far: 0.36,
    rays: 14,
    plan: 40,
    speed: 54,
    fade: 0.09,
    spin: 9,
    run: 13
  };
var o7 = Math.PI;
var s7 = Math.PI / 2;
var c7 = {
    dist: 7,
    pitch: (12 * Math.PI) / 180,
    time: 1.2,
    longest: 2.2,
    turn: (75 * Math.PI) / 180,
    front: 0.6,
    grace: 0.35,
    slip: 0.05,
  };
var l7 = {
    after: 1.5,
    glide: 0.8,
    next: 0.8,
    turn: (70 * Math.PI) / 180,
    calm: 0.35
  };
var u7 = (e) => (1 - Math.cos(Math.PI * go(e, 0, 1))) / 2;
var d7 = (e) => ((s7 / Math.hypot(e, 1)) * 180) / Math.PI;
var f7 = (e) => (e >= 1.83 ? 1 : u7(e / 1.83));
function p7(e, n, {
  arena: r
} = {}) {
  let i = e.camera,
    a = d5(r),
    o = Z.get(`camera`),
    s = go((o.pitch * Math.PI) / 180, -e7, e7),
    c = go(o.dist, 0, 39),
    l = c,
    u = !1,
    d = n.height * m5,
    f = !1,
    p = !0,
    m = null,
    h = null,
    g = 0,
    _ = null,
    v = null,
    y = 0,
    b = null,
    x = 0,
    S = null,
    C = {
      x: 0,
      z: 0,
      px: 0,
      pz: 0
    },
    w = Array(8).fill(!1),
    T = {
      x: 0,
      y: 0,
      z: 0
    },
    E = {
      x: 0,
      y: 0,
      z: 0
    },
    D = Array(8).fill(1),
    O = new t(),
    k = new t(),
    A = new t(),
    j = new t(),
    M = {
      o: i.position,
      d: new t()
    },
    N = {
      x: 0,
      y: 0,
      z: 0
    },
    P = {
      yaw: n.yaw,
      orbit: 0,
      dist: c,
      pivot: N,
      world: a,
      fade: D,
      fadePillars: !1,
      get pitch() {
        return s;
      },
      get wish() {
        return c;
      },
      zoomSteps(e, t = !1) {
        e && (F(), (c = go(c + e, 0, 39)), t && c < 0.65 && (c = e < 0 ? 0 : 0.65), (u = t), (g = 1));
      },
      zoomBy(e) {
        (F(), (c = l = go(Math.max(0.6, l) * e, 0, 39)) < 0.65 && e < 1 && (c = l = 0), (g = 1));
      },
      tilt(e) {
        e && ((s = go(s + e, -e7, e7)), (g = 1));
      },
      follow() {
        Math.abs(P.orbit) > 0.01 &&
          (m = {
            from: P.orbit,
            t: 0,
            dur: go(Math.abs(P.orbit) / o7, 0.1, 2)
          });
      },
      stay() {
        m = null;
      },
      reset(e) {
        ((P.yaw = e), (P.orbit = 0), (f = !1), (S = null), (h = m = _ = v = null), (y = 0));
      },
      get watching() {
        return v && !_ ? v.u : null;
      },
      watchNext(e = !1) {
        let t = te();
        if (!v || !t.length) return;
        let n = b.list,
          r = n.indexOf(v.u),
          i = n.length;
        for (let a = 1; a <= i; a++) {
          let o = n[(r + (e ? -a : a) + i * 2) % i];
          if (t.includes(o)) {
            o !== v.u && B(o);
            return;
          }
        }
      },
      get ending() {
        return _;
      },
      ray(e, t) {
        return (M.d.set(e, t, 0.5).unproject(i).sub(i.position).normalize(), M);
      },
      update: function(t, o, y) {
        if (
          ((t = Math.min(t, 0.1)),
            (p = y.gatesOpen),
            (b = y),
            ne(t, o),
            y.phase === `over` && !_ && f && R(y),
            _ &&
            ((_.t += t),
              (g = 0),
              !_.free &&
              (_.t > c7.grace &&
                ((_.slip += Math.abs(dc(o + P.orbit - _.last)) + Math.abs(s - _.tip)),
                  _.slip > c7.slip && (_.free = !0)),
                !_.free)))
        ) {
          let t = (e) => (_.still ? (_.t < c7.time ? 0 : 1) : u7(_.t / e)),
            n = t(c7.time);
          (_.still && n && !_.cut && ((_.cut = !0), e.cut?.()),
            (_.last = dc(_.from.yaw + _.turn * t(_.spin))),
            (P.orbit = dc(_.last - o)),
            (_.tip = s = _.from.pitch + (c7.pitch - _.from.pitch) * n),
            (c = l = _.from.dist + (_.dist - _.from.dist) * n),
            (m = h = null));
        }
        (m &&
          ((m.t += t),
            (P.orbit = m.from * (1 - u7(m.t / m.dur))),
            m.t >= m.dur && ((P.orbit = 0), (m = null))),
          (P.yaw = dc(o + P.orbit)));
        let x = n.view,
          S = I(n);
        if (
          (f || ((d = S), (f = !0), e.cut?.()),
            (d += go(S - d, -1.2 * t, t7 * t)),
            (N.x = x.x),
            (N.y = x.y + d),
            (N.z = x.z),
            v && !_)
        ) {
          let e = v,
            t = e.u.view,
            n = u7(e.t / l7.glide);
          ((N.x = e.x + (t.x - e.x) * n),
            (N.y = e.y + (t.y + I(e.u) - e.y) * n),
            (N.z = e.z + (t.z - e.z) * n));
        }
        if (_) {
          let e = _.hero.view,
            t = _.still ? (_.t < c7.time ? 0 : 1) : u7(_.t / c7.time),
            n = _.from;
          ((N.x = n.x + (e.x - n.x) * t),
            (N.y = n.y + (e.y + I(_.hero) - n.y) * t),
            (N.z = n.z + (e.z - n.z) * t));
        }
        let C = c - l,
          T = (u ? g5 : _5) * t;
        ((l += go(u && Math.abs(C) > 0.002 ? C * (1 - Math.exp(-t / h5)) : C, -T, T)),
          (v || _) && (e.focus = j.set(N.x, (_?.hero ?? v.u).view.y, N.z)));
        let E = Math.cos(s),
          M = Math.sin(s),
          F = Math.sin(P.yaw),
          ee = Math.cos(P.yaw);
        k.set(-F * E, M, -ee * E);
        let L = P.fadePillars || _ ? !0 : `port`,
          te = re(t, L),
          z = l > 0.05 ? a.cast(N, k, l, p, L) : l;
        for (let e = 0; e < 8; e++)
          D[e] += go(
            ((L === !0 || e > 3) && l > 0.05 && (a.blocked[e] || w[e]) ? 0 : 1) - D[e],
            -t / i7,
            t / i7,
          );
        r?.fadePillars?.(D);
        let B = l;
        h &&
          ((h.t += t), (B = h.from + (l - h.from) * u7(h.t / n7)), h.t >= n7 || h.from >= l) &&
          ((h = null), (B = l));
        let V = Math.max(0, Math.min(z, te));
        (B - V > r7 || (h && B > V) ?
          ((V = Math.max(V, P.dist - a7.speed * t)) > z &&
            a.cast(N, k, V, p, L, 0.03) < V &&
            (V = Math.max(0, z)),
            B > V && ((B = V), (h = {
              from: B,
              t: 0
            }))) :
          (V = Math.max(0, z)),
          (P.dist = B = Math.min(B, Math.max(V, 0))),
          O.set(N.x + k.x * B, N.y + k.y * B, N.z + k.z * B),
          i.position.copy(O),
          i.lookAt(A.copy(O).sub(k)));
        let ie = d7(i.aspect);
        (Math.abs(i.fov - ie) > 1e-4 && ((i.fov = ie), i.updateProjectionMatrix()),
          i.updateMatrixWorld(),
          g &&
          (g -= t) <= 0 &&
          ((g = 0),
            Z.set(`camera.dist`, Math.round(c * 10) / 10),
            Z.set(`camera.pitch`, Math.round((s * 1800) / Math.PI) / 10)));
      },
      dispose() {
        r?.fadePillars?.(Array(8).fill(1));
      },
      get gap() {
        return a.gap(i.position, p, D);
      },
    },
    F = () => {
      _ && _.t > c7.grace && (_.free = !0);
    },
    I = (e) => (e.dead ? Math.min(0.9, e.height * m5) : e.height * m5);

  function ee(e) {
    if (e.winner == null || (!n.dead && n.team === e.winner)) return n;
    let t = e.list.reduce((e, t) => (t.dead && (!e || t.deadAt > e.deadAt) ? t : e), null),
      r = e.recaps?.[t?.id]?.killer,
      i = e.list.filter((t) => !t.dead && t.team === e.winner);
    return (
      i.find((e) => e.id === r) ??
      i.find((e) => e === v?.u) ??
      i.sort(
        (e, t) =>
        Math.hypot(e.view.x - n.view.x, e.view.z - n.view.z) -
        Math.hypot(t.view.x - n.view.x, t.view.z - n.view.z),
      )[0] ??
      n
    );
  }

  function L(e, n, r) {
    let i = {
        x: n.view.x,
        y: n.view.y + I(n),
        z: n.view.z
      },
      o = new t(),
      s = Math.cos(c7.pitch),
      c = P.yaw,
      l = c,
      u = 1 / 0;
    for (let t = 0; t < 48; t++) {
      let d = dc(c + (t / 48) * Math.PI * 2),
        f = Math.abs(dc(d - n.view.yaw - Math.PI));
      o.set(-Math.sin(d) * s, Math.sin(c7.pitch), -Math.cos(d) * s);
      let m =
        Math.abs(f - c7.front) * +!n.dead + Math.abs(dc(d - c)) * 0.35 + (r - a.cast(i, o, r, p)) * 1.5;
      for (let t of e.list)
        if (t !== n && !t.dead) {
          let e = t.view.x - i.x,
            n = t.view.z - i.z,
            a = -(e * Math.sin(d) + n * Math.cos(d)),
            o = Math.abs(e * Math.cos(d) - n * Math.sin(d));
          a > 0 && a < r + 1 && o < 1.3 && (m += 1.3 - o);
        }
      m < u && ((u = m), (l = d));
    }
    return l;
  }

  function R(e) {
    let t = ee(e),
      n = c7.dist * go(t.height / 2, 0.75, 1),
      r = L(e, t, n),
      i = dc(r - P.yaw);
    ((_ = {
        t: 0,
        hero: t,
        dist: n,
        turn: i,
        free: !1,
        slip: 0,
        from: {
          yaw: P.yaw,
          pitch: s,
          dist: P.dist,
          x: N.x,
          y: N.y,
          z: N.z
        },
        spin: go(Math.abs(i) / c7.turn, c7.time, c7.longest),
        still: !!Z.get(`calm`),
        last: P.yaw,
        tip: s,
      }),
      (m = h = null));
  }
  let te = () => (b?.list ?? []).filter((e) => e !== n && e.team === n.team && !e.dead),
    z = (e) =>
    te().sort(
      (t, n) =>
      Math.hypot(t.view.x - e.x, t.view.z - e.z) - Math.hypot(n.view.x - e.x, n.view.z - e.z),
    )[0];

  function B(t) {
    let n = !!Z.get(`calm`);
    ((v = {
        u: t,
        t: n ? l7.glide : 0,
        gone: 0,
        slip: 0,
        still: n,
        hands: n,
        last: null,
        x: N.x,
        y: N.y,
        z: N.z,
      }),
      n && e.cut?.());
  }

  function ne(e, t) {
    if (n.dead && b.phase === `fight`) {
      if (((y += e), !v)) {
        if (y < l7.after) return;
        let e = z(n.view);
        if (!e) return;
        B(e);
      }
      if (((v.t += e), v.u.dead)) {
        v.gone += e;
        let t = v.gone > l7.next && z(v.u.view);
        t && B(t);
      }
      if (
        (v.last !== null &&
          !v.hands &&
          ((v.slip += Math.abs(dc(t + P.orbit - v.last))), v.slip > c7.slip && (v.hands = !0)),
          !v.hands && !v.u.dead)
      ) {
        let r = v.u.view,
          i = b.units?.get(v.u.targetId),
          a =
          i && !i.dead && i.team !== n.team && b.canSee(n.id, i.id) ?
          Math.atan2(i.view.x - r.x, i.view.z - r.z) :
          r.yaw,
          o = dc(a - t - P.orbit),
          s = Math.sign(o) * Math.max(0, Math.abs(o) - l7.calm);
        P.orbit = dc(P.orbit + go(s * 1.5, -l7.turn, l7.turn) * e * Math.min(1, v.t / l7.glide));
      }
      v.last = dc(t + P.orbit);
    }
  }

  function re(e, t) {
    w.fill(!1);
    let r = S === null || e <= 0 ? 0 : dc(P.yaw - S) / e,
      i = 1 - Math.exp(-e / 0.03),
      o = S === null || e <= 0 ? 0 : (N.x - C.px) / e,
      c = S === null || e <= 0 ? 0 : (N.z - C.pz) / e,
      u = Math.hypot(o, c) > a7.run;
    ((x += (go(r, -a7.spin, a7.spin) - x) * i),
      (C.x += ((u ? 0 : o) - C.x) * i),
      (C.z += ((u ? 0 : c) - C.z) * i),
      (S = P.yaw),
      (C.px = N.x),
      (C.pz = N.z));
    let d = Math.hypot(C.x, C.z) > 0.5,
      f = Math.abs(x) > Math.abs(r) ? r : x;
    if (!(l > 0.05) || (Math.abs(f) < 0.05 && !d)) return 1 / 0;
    let m = Math.cos(s),
      h = a7.far / a7.rays,
      g = 1 / 0;
    ((E.y = k.y), (T.y = N.y));
    for (let e = 1; e <= a7.rays; e++) {
      let r = e * h,
        i = P.yaw + go(f * r, -Math.PI * 0.6, Math.PI * 0.6),
        o = a7.plan * (r - h);
      if (o >= g || o >= l) break;
      ((E.x = -Math.sin(i) * m),
        (E.z = -Math.cos(i) * m),
        (T.x = N.x),
        (T.z = N.z),
        d &&
        !_ &&
        !v &&
        ((T.x += C.x * r),
          (T.z += C.z * r),
          ui(T, null, n.radius ?? 0.62, n.area ?? `arena`, Math.sign(N.z), p)));
      let s = a.cast(T, E, l, p, t);
      if (r <= a7.fade + h)
        for (let e = 0; e < 8; e++)
          w[e] ||= a.blocked[e] && (!d || (e !== 4 && e !== 5) || !a.inside(N));
      s < l && (g = Math.min(g, s + o));
    }
    return g;
  }
  return P;
};
var m7 = {
  sure: 200,
  max: 800,
  x: 9.2,
  y: 16.3
};
function h7(e, t, n, r) {
  let i = e.ownerDocument,
    a = i.defaultView,
    o = /Electron/.test(a.navigator.userAgent),
    s = /Mac/.test(a.navigator.platform),
    c = {
      l: !1,
      r: !1,
      free: !1,
      x: 0,
      y: 0,
      seen: !1,
      dx: 0,
      dy: 0,
      get locked() {
        return i.pointerLockElement === e;
      },
      get looking() {
        return c.l || c.r || c.free;
      },
      take: function() {
        let e = {
          x: c.dx,
          y: c.dy
        };
        return ((c.dx = c.dy = 0), e);
      },
      release: g,
      setFree: _,
    },
    l = null,
    u = null,
    d = !1,
    f = -1e9,
    p = !1;

  function m() {
    if (c.locked || performance.now() - f < 250) return;
    f = performance.now();
    let t = (t) => {
      try {
        return e.requestPointerLock?.(t);
      } catch {
        return null;
      }
    };
    r() ?
      t({
        unadjustedMovement: !0
      })?.catch?.((e) => {
        e?.name === `NotSupportedError` && t()?.catch?.(() => {});
      }) :
      t()?.catch?.(() => {});
  }

  function h() {
    ((f = -1e9), (l = null), (e.style.cursor = ``), c.locked && ((p = !0), i.exitPointerLock()));
  }

  function g() {
    ((c.l = c.r = c.free = !1), (u = null), (c.dx = c.dy = 0), h());
  }

  function _(t) {
    t !== c.free && ((c.free = t), t ? ((e.style.cursor = `none`), m()) : !c.l && !c.r && h());
  }
  return (
    t(e, `mousedown`, (t) => {
      if (n.blocked() || (t.button !== 0 && t.button !== 2)) return;
      (t.preventDefault(), i.activeElement && i.activeElement !== i.body && i.activeElement.blur?.());
      let r = t.button === 2 || (s && t.ctrlKey);
      (t.button === 0 && (d = r),
        c.locked ||
        ((c.x = t.clientX), (c.y = t.clientY), (c.seen = !0), (l = {
          x: t.screenX,
          y: t.screenY
        })),
        n.press(r ? 2 : 0, t) !== !1 &&
        ((u = c.l || c.r ? null : {
            t: t.timeStamp,
            x: 0,
            y: 0
          }),
          r ? (c.r = !0) : (c.l = !0),
          (e.style.cursor = `none`),
          o || !u) &&
        m());
    }),
    t(a, `mouseup`, (e) => {
      let t = e.button === 2 || (e.button === 0 && d);
      if ((e.button !== 0 && e.button !== 2) || (e.button === 0 && (d = !1), !(t ? c.r : c.l))) return;
      t ? (c.r = !1) : (c.l = !1);
      let r = u ? e.timeStamp - u.t : 1e9,
        i = r < m7.sure || (r < m7.max && u.x < m7.x && u.y < m7.y);
      ((u = null), c.looking ? c.free && m() : h(), n.release(t ? 2 : 0, i && !c.l && !c.r, e));
    }),
    t(a, `mousemove`, (e) => {
      let t = c.locked,
        n = e.movementX,
        r = e.movementY;
      (t ||
        (e.isTrusted && ((n = l ? e.screenX - l.x : 0), (r = l ? e.screenY - l.y : 0)),
          (l = {
            x: e.screenX,
            y: e.screenY
          }),
          (c.x = e.clientX),
          (c.y = e.clientY),
          (c.seen = !0)),
        c.looking &&
        (e.isTrusted && !c.free && e.buttons === 0 ?
          g() :
          (n || r) &&
          (u && ((u.x += Math.abs(n)), (u.y += Math.abs(r))), (c.dx += n), (c.dy += r), t || m())));
    }),
    t(i, `pointerlockchange`, () => {
      if (c.locked)((p = !1), c.looking || h());
      else {
        let e = p;
        ((p = !1), (l = null), c.free && (e ? m() : _(!1)));
      }
    }),
    t(e, `contextmenu`, (e) => e.preventDefault()),
    t(a, `contextmenu`, (e) => {
      c.looking && e.preventDefault();
    }),
    c
  );
};
function g7(e) {
  let t = _n(new z(0xff8a3c)),
    n = _n(0),
    r = _n(0),
    i = new N({
      transparent: !0,
      depthWrite: !1,
      side: 2
    }),
    a = R(() => {
      let e = me().sub(0.5).mul(2.1).toVar(),
        i = ut(e).toVar(),
        a = hn(e.y, e.x),
        o = K(0.012),
        s = (e, t) => U(t.add(o), t, H(i.sub(e))),
        c = s(K(1), K(0.018)),
        l = s(K(0.86), K(0.007)).mul(0.55),
        u = s(K(0.93), K(0.045))
        .mul(
          U(
            0.1,
            0.07,
            H(
              it(
                a
                .div(Math.PI * 2)
                .mul(24)
                .add(ln.mul(0.35)),
              ).sub(0.5),
            ),
          ),
        )
        .mul(0.8),
        d = U(0.02, 0.008, H(e.x))
        .add(U(0.02, 0.008, H(e.y)))
        .mul(U(0.16, 0.1, i))
        .mul(0.9),
        f = U(1, 0.2, i)
        .oneMinus()
        .mul(U(1, 0.98, i))
        .mul(0.26)
        .add(U(1, 0.98, i).mul(0.07)),
        p = s(it(r.mul(0.8)), K(0.03))
        .mul(U(1, 0.7, it(r.mul(0.8))))
        .mul(0.25),
        m = c.add(l).add(u).add(d).add(f).add(p).min(1);
      return ir(B(t, G(1, 0.95, 0.85), c.mul(0.35)).mul(K(1.35).add(se(ln.mul(5)).mul(0.1))), m.mul(n));
    })();
  ((i.colorNode = a.rgb), (i.opacityNode = a.a));
  let o = new ar(new dr(2.1, 2.1).rotateX(-Math.PI / 2), i);
  ((o.name = `bakkesikte`),
    (o.position.y = 0.06),
    (o.visible = !1),
    (o.renderOrder = 5),
    e.scene.add(o));
  let s = new z(0xff8a3c),
    c = new z(0xd21f1f),
    l = !1;
  return {
    show(e, n, i, a) {
      (l || ((l = !0), (r.value = 0)),
        (o.visible = !0),
        (o.position.x = e),
        (o.position.z = n),
        o.scale.set(i, 1, i),
        t.value.copy(a ? s : c));
    },
    hide() {
      l = !1;
    },
    update(e) {
      ((r.value += e),
        (n.value += (+!!l - n.value) * (1 - Math.exp(-e * 22))),
        !l && n.value < 0.01 && (o.visible = !1));
    },
    dispose() {
      (e.scene.remove(o), o.geometry.dispose(), i.dispose());
    },
  };
};
var _7 = 40;
var e9 = 90;
var t9 = 180;
var n9 = (e, t) => [1, t, t / 2].some((t) => Math.abs(e * t - Math.round(e * t)) < 1e-4);
function r9(
  e = globalThis.navigator,
  t = globalThis.WheelEvent,
  n = () => globalThis.devicePixelRatio ?? 1,
) {
  let r = /Mac/.test(e?.platform ?? e?.userAgent ?? ``),
    i = !!t && `momentum` in t.prototype,
    a = !1,
    o = {
      t: -1e9,
      way: null,
      x: 0,
      y: 0,
      rest: 0
    },
    s = {
      t: -1e9,
      size: 0,
      falls: 0,
      peak: 0,
      tail: !1
    };

  function c(e, t) {
    return (
      e.timeStamp - s.t > 90 && (s = {
        t: 0,
        size: 0,
        falls: 0,
        peak: 0,
        tail: !1
      }),
      t > s.size * 1.15 + 1 ? ((s.falls = 0), (s.tail = !1), (s.peak = t)) : t <= s.size && s.falls++,
      (s.peak = Math.max(s.peak, t)),
      (s.size = t),
      (s.t = e.timeStamp),
      s.falls >= 7 && t < s.peak * 0.75 && (s.tail = !0),
      s.tail
    );
  }
  return {
    read: function(e, t = `auto`) {
      let {
        deltaX: s,
        deltaY: l
      } = e,
      u = n(),
        d = n9(s, u) && n9(l, u);
      if (e.ctrlKey && !a)
        return {
          kind: `pinch`,
          factor: Math.exp(Math.max(-50, Math.min(50, l)) / 100),
          device: `flate`,
        };
      let f = e.deltaMode === 0 && ((s !== 0 && l !== 0) || (r ? d : d && Math.abs(l) < 60)),
        p = f ? `flate` : `mus`;
      if (f && (i ? e.momentum === !0 : c(e, Math.hypot(s, l)) && (t === `flate` || o.way === `pan`)))
        return {
          kind: `tail`,
          device: null
        };
      if (!f) {
        let t = Math.abs(l || s) / (e.deltaMode === 1 ? 3 : r ? _7 : 100);
        return (
          (o.t = -1e9), {
            kind: `zoom`,
            steps: Math.sign(l || s) * Math.max(1, Math.min(4, Math.round(t))),
            device: p
          }
        );
      }
      if (t !== `flate`) {
        if (
          (e.timeStamp - o.t > t9 && (o = {
              t: 0,
              way: null,
              x: 0,
              y: 0,
              rest: 0
            }),
            (o.t = e.timeStamp),
            (o.x = o.x * 0.9 + Math.abs(s)),
            (o.y = o.y * 0.9 + Math.abs(l)),
            t === `mus` ?
            (o.way ??= `zoom`) :
            (o.way === `zoom` ? o.x > 14 && o.x > o.y * 2 : o.way === null && o.x + o.y >= 3) &&
            (o.way = o.x > o.y ? `pan` : `zoom`),
            o.way === null)
        )
          return ((o.rest += l), {
            kind: `zoom`,
            steps: 0,
            device: null
          });
        if (o.way === `zoom`) {
          let t = (o.rest + l) / e9;
          return ((o.rest = 0), {
            kind: `zoom`,
            steps: t,
            glide: !0,
            device: e.buttons ? `mus` : null
          });
        }
      }
      let m = e.webkitDirectionInvertedFromDevice === !1 ? 1 : -1;
      return {
        kind: `pan`,
        dx: s * m,
        dy: l * m,
        device: p
      };
    },
    moved: (e) =>
      e.timeStamp - o.t < 50 && o.way === `zoom` && Math.abs(e.movementX) + Math.abs(e.movementY) > 1 ?
      `mus` :
      null,
    mac: r,
    key(e) {
      a = e.type === `keydown` ? a || /^Control/.test(e.code) : !/^Control/.test(e.code) && a;
    },
    clear() {
      a = !1;
    },
  };
};
var i9 = Math.PI;
var a9 = 0.75;
var o9 = Math.PI / 180;
var s9 = 0.225 * o9;
var c9 = 0.15 * o9;
var l9 = 0.4;
var u9 = {
    dance: `dans`,
    flex: `flex`,
    cheer: `victory`
  };
var d9 = [`fwd`, `back`, `left`, `right`, `strafeLeft`, `strafeRight`];
function f9(e, t, n, {
  canvas: r,
  arena: i,
  onEmote: a
}) {
  let o = t.units.get(n),
    s = r.ownerDocument,
    c = s.defaultView,
    l = new Set(),
    u = new Map(),
    d = [],
    f = (e, t, n, r) => {
      (e.addEventListener(t, n, r), d.push(() => e.removeEventListener(t, n, r)));
    },
    p = () => s.body.dataset.meny === `1`,
    m = p7(e, o, {
      arena: i
    }),
    h = g7(e),
    g = r9(c.navigator, c.WheelEvent),
    _ = {
      dx: 0,
      dy: 0,
      at: -9,
      steering: !1
    },
    v = o.yaw,
    y = o.faceSeq,
    b = !1,
    x = null,
    S = !1,
    C = [],
    w = 0,
    T = !1,
    E = [],
    D = null,
    O = !1,
    k = !1,
    A = !1,
    j = 0,
    M = null,
    N = !1,
    P = null,
    F = null;
  m.reset(v);
  let I = () => !(o.dead || o.flags.stunned || o.flags.feared || o.flags.locked || o.motion),
    ee = (e, t) => +!!l.has(e) - !!l.has(t),
    L = () => {
      let e = Z.get(`input`);
      return e === `auto` ? (Z.get(`lastDevice`) ?? (g.mac ? `flate` : `mus`)) : e;
    },
    R = (e) => {
      let t = Z.get(e);
      return t === `pa` || (t === `auto` && L() === `flate`);
    },
    te = (e) => {
      e && Z.get(`lastDevice`) !== e && Z.set(`lastDevice`, e);
    },
    z = () => ge.r || ge.free || !!D?.look,
    B = () => z() || _.steering || Z.get(`keyTurn`) === `side`,
    ne = () =>
    O ||
    (ge.l && ge.r) ||
    l.has(`fwd`) ||
    l.has(`back`) ||
    l.has(`strafeLeft`) ||
    l.has(`strafeRight`) ||
    (B() && (l.has(`left`) || l.has(`right`))) ||
    !!(D?.fwd || D?.strafe),
    re = {
      use(e) {
        if (p()) return !1;
        let r = typeof e == `number` ? as(o.klass)[e] : e,
          i = nc(r),
          a = i?.target ?? `maal`,
          s = i ? i.ability : r,
          c = $[s];
        if (!c || !dd(o.klass, s) || o.dead) return !1;
        if (c.target === `ground`) {
          if (a === `meg` || a === `peker`) {
            let e = a === `meg` ? o.pos : ue(c.range - 0.2);
            return (U(), t.setInput(n, {
              ability: s,
              ground: {
                x: e.x,
                z: e.z
              }
            }), !0);
          }
          return x?.id === s ?
            fe() :
            (o.cooldowns[s] ?? 0) > t.time + 0.4 || o.res < c.cost || t.phase !== `fight` ?
            (t.setInput(n, {
              ability: s,
              ground: {
                x: o.pos.x,
                z: o.pos.z
              }
            }), !1) :
            ((x = {
              id: s,
              a: c,
              ok: !1,
              x: 0,
              z: 0
            }), ge.free && ((S = !0), ge.setFree(!1)), !0);
        }
        let l = a === `maal` ? void 0 : oe(a);
        return (
          l !== null &&
          (U(),
            c.target === `enemy` ? V(c.range, l) : c.cone && V(c.radius, l),
            t.setInput(n, {
              ability: s,
              on: l
            }),
            !0)
        );
      },
      target(e) {
        p() || t.setInput(n, {
          targetId: e ?? null
        });
      },
      nextTarget: () => ce(),
      targetSelf() {
        t.setInput(n, {
          targetId: n
        });
      },
      cancel() {
        return x ?
          (U(), !0) :
          o.cast ?
          (t.setInput(n, {
            cancel: !0
          }), !0) :
          o.targetId ?
          (t.setInput(n, {
            targetId: null
          }), !0) :
          !1;
      },
      wantsEsc: () => !!(x || o.cast || o.targetId),
      get aiming() {
        return x?.id ?? null;
      },
      get focus() {
        return P && !t.units.get(P)?.dead ? P : null;
      },
      get focusId() {
        return re.focus;
      },
      setFocus(e = o.targetId) {
        P = e ?? null;
      },
      targetFocus() {
        se(re.focus);
      },
      get autorun() {
        return O;
      },
      freeLook(e) {
        (e && (p() || o.dead)) || (x ? (S = !!e) : ge.setFree(!!e));
      },
      looking: () => (ge.free || (x && S) ? `fri` : ge.l || ge.r ? `drag` : null),
      hover(e) {
        F = e ?? null;
      },
      get hoverId() {
        return F ?? (ge.seen && !ge.locked ? le(ge.x, ge.y)?.id : null) ?? null;
      },
      get device() {
        return L();
      },
    };

  function V(e, n = o.targetId) {
    if (!R(`faceTarget`) || z() || !I() || ne()) return;
    let r = t.units.get(n);
    if (!r || r.team === o.team || r.dead || gc(r.pos, o.pos) > e + 3) return;
    let i = eu(o.pos, r.pos);
    Math.abs(dc(i - v)) > 1 && ie(i);
  }

  function ie(e) {
    ((m.orbit = dc(m.orbit + v - e)), (v = e));
  }
  let H = () => t.list.filter((e) => e.team !== o.team && !e.dead && t.canSee(n, e.id)),
    ae = (e, r) => t.list.filter((t) => t.id !== n && (t.team === o.team) === e)[r - 1]?.id ?? null;

  function oe(e) {
    let r =
      e === `meg` ?
      n :
      e === `fokus` ?
      re.focus :
      e === `peker` ?
      re.hoverId :
      ae(e.startsWith(`venn`), +e.slice(-1)),
      i = t.units.get(r);
    return i && !i.dead && t.canSee(n, r) ? r : null;
  }

  function se(e) {
    let r = t.units.get(e);
    r && !r.dead && t.canSee(n, e) && t.setInput(n, {
      targetId: e
    });
  }

  function ce(e = !1) {
    let r = t.time;
    if ((r - w > 4 && (C = []), (w = r), e && C.length > 1)) {
      (C.pop(), se(C.at(-1)));
      return;
    }
    let i = m.yaw,
      a = (e) => {
        let n = gc(e.pos, o.pos),
          r = Math.abs(dc(eu(o.pos, e.pos) - i));
        return n * 0.8 + r * 14 + (r > 1.2 ? 60 : 0) + (t.los(o, e) ? 0 : 12);
      },
      s = H().sort((e, t) => a(e) - a(t));
    if (!s.length) return;
    let c = s.find((e) => !C.includes(e.id) && e.id !== o.targetId);
    ((c ||= ((C = []), s.find((e) => e.id !== o.targetId) ?? s[0])),
      C.push(c.id),
      t.setInput(n, {
        targetId: c.id
      }));
  }

  function le(e, i) {
    let a = r.getBoundingClientRect(),
      o = m.ray(((e - a.left) / a.width) * 2 - 1, 1 - ((i - a.top) / a.height) * 2),
      s = null,
      c = 1;
    for (let e of t.list) {
      if (e.id === n || !t.canSee(n, e.id)) continue;
      let r = e.view,
        i = r.y + e.height,
        a = o.o.x - r.x,
        l = o.o.z - r.z,
        u = o.d.x * o.d.x + o.d.z * o.d.z || 1e-6,
        d = -(a * o.d.x + l * o.d.z) / u;
      if (d < 0.5) continue;
      let f = o.o.y + o.d.y * d,
        p = Math.hypot(a + o.d.x * d, l + o.d.z * d),
        m = Math.max(0, f - i, r.y - f),
        h = e.radius + 0.25 + d * 0.012,
        g = Math.hypot(p, m) / h + (e.dead ? 0.5 : 0);
      g < c && ((c = g), (s = e));
    }
    return s;
  }

  function ue(e) {
    let t = r.getBoundingClientRect(),
      n = ge.seen ? ((ge.x - t.left) / t.width) * 2 - 1 : 0,
      i = ge.seen ? 1 - ((ge.y - t.top) / t.height) * 2 : -0.1,
      a = m.ray(n, i),
      s = o.view,
      c,
      l;
    if (a.d.y < -0.01) {
      let e = -a.o.y / a.d.y;
      ((c = a.o.x + a.d.x * e), (l = a.o.z + a.d.z * e));
    } else((c = s.x + a.d.x * 200), (l = s.z + a.d.z * 200));
    let u = c - s.x,
      d = l - s.z,
      f = Math.hypot(u, d);
    return f > e ? {
      x: s.x + (u / f) * e,
      z: s.z + (d / f) * e
    } : {
      x: c,
      z: l
    };
  }

  function de() {
    if (!x) {
      h.hide();
      return;
    }
    if (o.dead || o.flags.locked) {
      U();
      return;
    }
    let {
      x: e,
      z: n
    } = ue(x.a.range - 0.2);
    ((x.x = e),
      (x.z = n),
      (x.ok = t.check(o, x.a, null, {
        x: e,
        z: n
      }) !== `los`),
      h.show(e, n, x.a.radius, x.ok));
  }

  function U() {
    x && ((x = null), S && ((S = !1), ge.setFree(!0)));
  }

  function fe() {
    return x ?
      (R(`faceTarget`) && !z() && !ne() && I() && ie(Math.atan2(x.x - o.pos.x, x.z - o.pos.z)),
        t.setInput(n, {
          ability: x.id,
          ground: {
            x: x.x,
            z: x.z
          }
        }),
        U(),
        !0) :
      !1;
  }
  let pe = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;

  function me(e, r) {
    (l.add(e),
      u.set(r, e),
      (e === `fwd` || e === `back`) && (O = !1),
      d9.includes(e) && ((A = !0), j - _.at < l9 && (_.steering = !0)),
      e.startsWith(`ability`) ?
      re.use(e.slice(7) - 1) :
      m.watching && (e === `nextTarget` || e === `prevTarget`) ?
      m.watchNext(e === `prevTarget`) :
      e === `nextTarget` ?
      ce() :
      e === `targetSelf` ?
      re.targetSelf() :
      e === `prevTarget` ?
      ce(!0) :
      e === `focusSet` ?
      re.setFocus(o.targetId === P ? null : o.targetId) :
      e === `focusTarget` ?
      re.targetFocus() :
      /^(foe|ally)\d$/.test(e) ?
      se(ae(e.startsWith(`ally`), +e.at(-1))) :
      e === `jump` ?
      t.setInput(n, {
        jump: !0
      }) :
      e === `autorun` ?
      ((O = !O && I()), (A = O)) :
      e === `freeLook` ?
      ge.setFree(!ge.free) :
      u9[e] && a?.(u9[e]));
  }

  function he(e) {
    let t = u.get(e);
    t && (u.delete(e), [...u.values()].includes(t) || l.delete(t));
  }
  (f(c, `keydown`, (e) => {
      if ((g.key(e), p() || pe(e))) return;
      if (e.code === `Escape`) {
        e.repeat || re.cancel();
        return;
      }
      let t = od(e);
      t &&
        !t.startsWith(`panel`) &&
        ((!/^(Key|Digit)/.test(e.code) || e.ctrlKey || e.altKey) && e.preventDefault(),
          e.repeat || me(t, e.code));
    }),
    f(c, `keyup`, (e) => {
      (g.key(e), /^Meta/.test(e.code) ? (l.clear(), u.clear()) : he(e.code));
    }));
  for (let e of [`mousedown`, `mouseup`, `auxclick`])
    f(c, e, (t) => {
      if (t.button !== 1 && t.button !== 3 && t.button !== 4) return;
      t.preventDefault();
      let n = _u(t, !0);
      if ((e === `mouseup` && he(n), e !== `mousedown` || p())) return;
      t.button !== 1 && te(`mus`);
      let r = od(t);
      r && !r.startsWith(`panel`) && me(r, n);
    });
  let ge = h7(
      r,
      f, {
        blocked: p,
        press(e, t) {
          if (e === 0 && x) return (fe(), !1);
          ((M = le(t.clientX, t.clientY)), (e === 0 ? ge.r : ge.l) && ((k = !0), (O = !1)));
        },
        release(e, r) {
          (e === 0 && Z.get(`follow`) && ne() && !ge.r && m.follow(),
            r &&
            !p() &&
            (e === 2 && x ?
              U() :
              M && !M.dead ?
              t.setInput(n, {
                targetId: M.id,
                attack: e === 2 && M.team !== o.team
              }) :
              e === 0 && !M && t.setInput(n, {
                targetId: null
              })));
        },
      },
      () => Z.get(`rawMouse`),
    ),
    _e = () => {
      (l.clear(), u.clear(), g.clear(), (_.dx = _.dy = 0), (_.steering = !1), ge.release());
    };
  (f(c, `blur`, _e),
    f(s, `visibilitychange`, () => {
      s.hidden && _e();
    }),
    f(
      c,
      `wheel`,
      (e) => {
        if (p()) return;
        e.preventDefault();
        let t = g.read(e, Z.get(`input`));
        (t.kind !== `tail` && te(t.device),
          t.kind === `pan` ?
          ((_.dx += t.dx), (_.dy += t.dy), (_.at = j)) :
          t.kind === `zoom` ?
          m.zoomSteps(t.steps, t.glide) :
          t.kind === `pinch` && m.zoomBy(t.factor));
      }, {
        passive: !1
      },
    ),
    f(c, `mousemove`, (e) => te(g.moved(e))),
    f(c, `mousedown`, (e) => {
      (e.button === 1 || e.button > 2) && te(`mus`);
    }));
  let et = s.documentElement.style,
    tt = et.overscrollBehavior;
  ((et.overscrollBehavior = `none`),
    d.push(() => {
      et.overscrollBehavior = tt;
    }));
  let nt = {
    2: 0,
    3: 1,
    1: 2,
    4: 3,
    5: 4,
    6: 5,
    7: 6,
    12: 7,
    13: 9,
    10: 8
  };

  function rt(e) {
    let r = c.navigator.getGamepads?.().find?.((e) => e?.connected && e.mapping === `standard`);
    if (((D = null), !r)) return;
    let [i, a, o, s] = r.axes.map((e) => (Math.abs(e) < 0.16 ? 0 : (e - Math.sign(e) * 0.16) / 0.84));
    (r.buttons.forEach((e, r) => {
        (e.pressed &&
          !E[r] &&
          (r === 0 ?
            t.setInput(n, {
              jump: !0
            }) :
            r === 11 || r === 15 ?
            ce() :
            r === 14 ?
            re.targetSelf() :
            r === 8 ?
            re.cancel() :
            nt[r] !== void 0 && re.use(nt[r])),
          (E[r] = e.pressed));
      }),
      (i || a || o || s) &&
      (D = {
        fwd: -a,
        strafe: i,
        look: !0,
        x: -o * Math.abs(o) * 3.4 * e,
        y: s * Math.abs(s) * 1.8 * e,
      }));
  }

  function it() {
    let e = !!(o.flags.feared || o.motion);
    (e || b ? ie(o.yaw) : o.faceSeq !== y && (v = o.yaw), (y = o.faceSeq), (b = e));
  }
  return {
    update: function(e) {
      if (((j += e), p())) {
        (T || (_e(), (x = null), (S = O = !1)), (T = !0), t.setInput(n, {
          fwd: 0,
          strafe: 0
        }));
        return;
      }
      ((T = !1), rt(e), it());
      let r = I(),
        i = ge.l && ge.r;
      r ? o.flags.rooted && (O = !1) : (ie(o.yaw), o.motion || (O = !1));
      let a = ge.take(),
        s = Z.get(`invertX`) ? -1 : 1,
        c = Z.get(`invertY`) ? -1 : 1,
        u = Z.get(`pad`),
        d = Z.get(`mouse`),
        f = -a.x * s9 * d * s + (D?.x ?? 0),
        h = a.y * c9 * d * c + (D?.y ?? 0) * c,
        g = -_.dx * s9 * u * s,
        y = _.dy * c9 * u * c;
      _.dx = _.dy = 0;
      let b = ne(),
        C = !o.grounded,
        w = dc(v + m.orbit + f + g),
        E = k;
      ((k = !1),
        (f || h || g || y) && m.stay(),
        (f || h) && z() && (E = !0),
        (g || y) && (b || C) && ((_.steering = b), (E = !0)),
        A && !ge.l && ne() && !N && (_.steering || L() === `flate`) && (E = !0),
        f && ge.l && !ge.r ? (N = !0) : (g || E) && (N = !1),
        m.tilt(h + y),
        E && r ? ((v = w), (m.orbit = 0)) : (m.orbit = dc(w - v)));
      let M = B() || !r ? 0 : ee(`left`, `right`);
      if (M) {
        let t = M * i9 * (b || C ? a9 : 1) * e;
        ((v = dc(v + t)), ge.l && (m.orbit = dc(m.orbit - t)));
      }
      let P = go((i || O || l.has(`fwd`) ? 1 : 0) - !!l.has(`back`), -1, 1),
        F = go(ee(`strafeRight`, `strafeLeft`) + (B() ? ee(`right`, `left`) : 0), -1, 1);
      if (
        (D && (D.fwd || D.strafe) && ((P = D.fwd), (F = D.strafe)),
          r && o.cast && R(`faceTarget`) && !z() && !M && !P && !F)
      ) {
        let n = t.units.get(o.cast.dst);
        if (n && n !== o) {
          let t = dc(eu(o.view, n.view) - v);
          Math.abs(t) > 0.12 && ie(dc(v + t * (1 - Math.exp(-e * 10))));
        }
      }
      (Z.get(`follow`) && (A && !ge.looking && m.follow(), P || F || M || m.stay()),
        (A = !1),
        !d9.some((e) => l.has(e)) && !O && (_.steering = !1),
        t.setInput(n, r ? {
          fwd: P,
          strafe: F,
          yaw: v
        } : {
          fwd: P,
          strafe: F
        }));
    },
    lateUpdate: function(e) {
      (it(), (m.fadePillars = R(`pillars`)), m.update(e, v, t), p() ? h.hide() : de(), h.update(e));
    },
    actions: re,
    camera: m,
    dispose() {
      (_e(), m.dispose());
      for (let e of d) e();
      ((d.length = 0), h.dispose());
    },
  };
};
var p9 = 1 / 30;
var m9 = 5;
function h9(e, t) {
  let n = t.root.position;
  return e.y < n.y - 0.3 || e.y > n.y + (t.height ?? 2) + 0.3 ?
    0 :
    Math.min(1, Math.max(0, (1.2 - Math.hypot(e.x - n.x, e.z - n.z)) / 0.6));
};
async function g9({
  engine: e,
  arena: t,
  audio: n,
  createVfx: r,
  createHud: i,
  hudRoot: a,
  hudCallbacks: o = {},
  config: s,
  onProgress: c,
  onEvent: l,
  onEnd: u,
  onEmote: d,
}) {
  let f = s.makeSim ? s.makeSim() : p6(s),
    p = [...f.units.values()],
    m = p.find((e) => e.control === `player`) ?? p[0],
    h = new Map(),
    g = !1,
    _ = 0,
    v = s.teams.flat(),
    y = (e, t) => {
      let n = _l(m.klass);
      if (e === m) return t?.paint ? {
        paint: t.paint
      } : n;
      let r = t?.gear ? pc(t.gear.s, t.gear.f) : t?.paint ? {
        paint: t.paint
      } : null;
      return r && e.klass === m.klass && r.paint === n?.paint ? {
        ...r,
        paint: null
      } : r;
    },
    b = v
    .filter((e) => e.portrait)
    .map((e) => {
      let t = new Image();
      return ((t.src = e.portrait), t);
    }),
    x = (
      await Promise.allSettled([
        is(),
        ...b.map((e) => e.decode().catch(() => {})),
        ...p.map(async (t, n) => {
          t.portrait = v[n]?.portrait ?? null;
          let r = await e5(t.klass, {
            engine: e,
            team: t.team,
            look: y(t, v[n])
          });
          (h.set(t.id, r),
            e.scene.add(r.root),
            e.addFigure?.(r.root, {
              radius: 0.55,
              height: r.height
            }),
            c?.((++_ / p.length) * 0.6, Q(`Kaller inn kjemperne …`, `Calling in the fighters …`)));
        }),
      ])
    ).find((e) => e.status === `rejected`);
  if (x) throw (S(), x.reason);

  function S() {
    for (let t of h.values())(e.removeFigure?.(t.root), e.scene.remove(t.root), t.dispose?.());
  }
  let C = f9(e, f, m.id, {
    canvas: e.renderer.domElement,
    arena: t,
    onEmote: (e) => w(e)
  });

  function w(e) {
    let t = h.get(m.id);
    if (!t || m.dead) return !1;
    let n = e === `dans` && t.emo?.name === `dans`;
    return !t.emote(n ? null : e) && !n ?
      !1 :
      (d?.(n ? null : e),
        n ||
        (E(m, e), e !== `dans` || f.phase !== `prep`) ||
        p
        .filter((e) => e.team === m.team && e !== m)
        .forEach((e, n) =>
          setTimeout(
            () => {
              f.phase === `prep` && t.emo && h.get(e.id)?.emote(`dans`);
            },
            700 + n * 500,
          ),
        ),
        !0);
  }

  function T(e, t, n = 8) {
    let r = h.get(e),
      i = f.units.get(e);
    !g &&
      r &&
      i &&
      !i.dead &&
      (t === null ?
        r.emote(null) :
        r.emote(t) ?
        E(i, t) :
        n > 0 && setTimeout(() => T(e, t, n - 1), 120));
  }
  let E = (e, t) => n?.onEvent({
      type: `emote`,
      src: e.id,
      name: t
    }, f),
    D = r?.(e, {
      viewOf: (e) => h.get(e),
      arena: t
    }),
    O = i?.(a, {
      sim: f,
      playerId: m.id,
      actions: C.actions,
      camera: C.camera,
      viewOf: (e) => h.get(e),
      finish: function() {
        if (f.remote) M = !0;
        else {
          for (let e = 0; e < 12e3 && f.phase !== `over`; e++) {
            f.step();
            for (let e of f.drainEvents()) l?.(e, f);
          }
          M = !0;
        }
      },
      ...o,
    });

  function k() {
    g = !0;
    let t = [];
    (e.scene.traverse((e) => {
        (e.isMesh || e.isSprite || e.isPoints) && t.push(e);
      }),
      O?.destroy(),
      C.dispose?.(),
      D?.dispose?.(),
      S());
    for (let n of t) {
      let t = n;
      for (; t.parent;) t = t.parent;
      t !== e.scene && n.dispatchEvent({
        type: `dispose`
      });
    }
  }
  c?.(0.7, Q(`Porten gjøres klar …`, `Readying the gate …`));
  try {
    await e.precompile?.();
  } catch (e) {
    throw (k(), e);
  }
  (c?.(1, Q(`Klar`, `Ready`)), t.closeGates?.());
  for (let e of h.values()) e.play?.(`intro`);
  let A = new Map(),
    j = 0,
    M = !1;

  function N(e) {
    if (
      (e.type === `gates` && (e.open === !1 ? t.closeGates?.() : t.openGates?.()),
        h.get(e.src)?.onEvent(e),
        e.dst !== void 0 && e.dst !== e.src && h.get(e.dst)?.onEvent(e),
        D?.onEvent(e, f),
        O?.onEvent(e),
        n?.onEvent(e, f),
        l?.(e, f),
        e.type === `gates` && e.open !== !1 && n?.music(`kamp`),
        e.type === `matchEnd` && !M)
    ) {
      for (let t of p) !t.dead && t.team === e.winner && h.get(t.id).play?.(`victory`, {
        hold: !0
      });
      ((M = !0), u?.(e, f));
    }
  }
  return {
    sim: f,
    views: h,
    player: m,
    control: C,
    faces: b,
    emote: w,
    emoteOf: T,
    online: s.online ?? null,
    dress() {
      h.get(m.id)?.setLook?.(y(m, v[p.indexOf(m)]));
    },
    fastForward(e) {
      for (let t = Math.round(e / p9); t > 0; t--) {
        f.step();
        for (let e of f.drainEvents()) N(e);
      }
    },
    update(r) {
      let i = Math.min(r, 0.1) * (e.timeScale ?? 1);
      (C.update(r), (j += i));
      let a = 0;
      for (; j >= p9 && a < m9;) {
        f.step();
        for (let e of f.drainEvents()) N(e);
        ((j -= p9), a++);
      }
      (a === m9 && (j = Math.min(j, p9)), (f.alpha = j / p9));
      for (let e of f.drainEvents()) N(e);
      for (let t of p) {
        let n = t.stealth ? (f.canSee(m.id, t.id) ? 0.6 : 1) : 0;
        n =
          t === m ?
          Math.max(n, 1 - f7(C.camera?.dist ?? 9)) :
          Math.max(n, h9(e.camera.position, h.get(t.id)));
        let a = A.get(t.id) ?? 0,
          o = Math.abs(n - a) < 0.01 ? n : a + (n - a) * (1 - Math.exp(-r * 9));
        A.set(t.id, o);
        let s = h.get(t.id);
        (s.setStealth?.(o), s.update(i, t, f.alpha));
      }
      (C.lateUpdate?.(r),
        D?.update(i, f),
        t.setActors?.(
          p
          .filter((e) => !e.dead)
          .map((e) => {
            let t = h.get(e.id).root.position;
            return {
              x: t.x,
              z: t.z,
              r: 0.6
            };
          }),
        ),
        t.update(i, e.camera),
        O?.update(r, e.camera),
        n?.update(e.camera.position, C.camera?.yaw ?? 0));
    },
    dispose: k,
  };
};
export { g9 };

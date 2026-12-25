import { m as ef, t as $, a as fd, r as af, _ as dd, x as cf, S as ud, n as tf, h as hd, f as md, s as of } from './abilities-BijQv1Pl.js';
import { $t as go, en as gc, Bt as ns, jt as cl, zt as hu, Zt as sc, Lt as cs, nn as gl, on as eu, tn as iu, rn as ru, an as dc, in as ol, Nt as us, It as os, Rt as _s } from './parts-ffa.js';
import { t as ad } from './classes-BBJhPp0P.js';
import { s as gi, c as ii, l as ui, t as _i, o as pi, a as ri } from './world-3qRJ45ut.js';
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
  net: c = !1, mode = null,
}) {
 const NT_ = n.length;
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
    let i = mode ? { x: Math.sin(r * 6.2832 / NT_) * 20, z: Math.cos(r * 6.2832 / NT_) * 24 } : gi.startRooms[r],
      a = Math.sign(i.z);
    n.forEach((s, c) => {
      let l = ad[s.klass];
      if (!l) throw Error(`Ukjent klasse: ` + s.klass);
      let f = (mode ? String.fromCharCode(97 + r) : r === 0 ? `r` : `b`) + (c + 1),
        p = (mode ? i.x : 0) + (c - (n.length - 1) / 2) * 2.6 * -a,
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
          area: mode ? `arena` : `room`,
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
    let e = Array.from({ length: NT_ }, (_, e) => d.some((t) => t.team === e && !t.dead));
    if (mode === `koth` ? y.koth.some((v) => v >= 60) : e.filter(Boolean).length < 2) {
      ((y.phase = `over`), (y.winner = mode === `koth` ? y.koth.indexOf(Math.max(...y.koth)) : e.indexOf(true)));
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
var cS = [
    `stunned`,
    `rooted`,
    `feared`,
    `silenced`,
    `disarmed`,
    `immune`,
    `warded`,
    `cloaked`,
    `incapacitated`,
    `locked`,
  ];
var lS = {
    hp: `hp`,
    hpMax: `hm`,
    res: `rs`,
    combo: `co`,
    gcdStart: `g0`,
    gcdEnd: `g1`,
    stealth: `st`,
    stealthHold: `sh`,
    dead: `de`,
    deadAt: `da`,
    speed: `sp`,
    area: `ar`,
    grounded: `gr`,
    knocked: `kn`,
    combatUntil: `cu`,
    ccEnd: `cc`,
    boost: `bo`,
  };
function uS(e, t, n, r) {
  for (let i in t.u ?? {}) {
    let a = e.units.get(i),
      o = t.u[i],
      s = i === n;
    if (a) {
      for (let e in lS) {
        let t = o[lS[e]];
        t !== void 0 &&
          (!s || a.driven || o.dv || (e !== `grounded` && e !== `knocked` && e !== `area`)) &&
          (a[e] = t);
      }
      if (
        (o.ca !== void 0 && (a.cast = o.ca),
          o.cd && (a.cooldowns = o.cd),
          o.dr && (a.dr = o.dr),
          o.us && (a.used = new Set(o.us)),
          o.vi !== void 0 && (a.seen = o.vi),
          o.au &&
          (a.auras = o.au.map((e) => {
            let t = a.auras.find((t) => t.id === e.id && t.start === e.start);
            return t ? Object.assign(t, e) : e;
          })),
          o.fl !== void 0 &&
          cS.forEach((e, t) => {
            a.flags[e] = !!(o.fl & (1 << t));
          }),
          o.pk && JSON.stringify(o.pk) !== JSON.stringify(a.picks) && r.talents(a, o.pk),
          s)
      )
        r.place(a, o);
      else {
        o.tg !== void 0 && (a.targetId = o.tg);
        for (let e of [`x`, `y`, `z`, `w`]) o[e] !== void 0 && (a.at[e] = o[e]);
      }
    }
  }
  if ((Object.assign(e, t.g), t.z)) {
    let n = new Map(e.zones.map((e) => [e.id, e]));
    e.zones.splice(0, 1 / 0, ...t.z.map((e) => (n.has(e.id) ? Object.assign(n.get(e.id), e) : e)));
  }
  if (t.p) {
    let n = new Map(e.projectiles.map((e) => [e.id, e]));
    e.projectiles.splice(
      0,
      1 / 0,
      ...t.p
      .map((e) => {
        if (!Array.isArray(e)) return {
          ...e,
          prev: {
            ...e.pos
          }
        };
        let t = n.get(e[0]);
        return t ? ((t.prev = {
          ...t.pos
        }), (t.pos = {
          x: e[1],
          y: e[2],
          z: e[3]
        }), t) : null;
      })
      .filter(Boolean),
    );
  }
  for (let n of t.e ?? []) n.type === `death` && n.recap && (e.recaps[n.dst] = n.recap);
  return t.e ?? [];
};
var dS = 1 / 30;
var fS = 2;
var pS = 15;
var mS = new Set([
    `auraOn`,
    `auraOff`,
    `auraStack`,
    `zoneOn`,
    `zoneOff`,
    `stealthOn`,
    `stealthOff`,
    `castStart`,
    `castStop`,
    `death`,
    `gates`,
    `matchEnd`,
  ]);
var hS = (e) => Math.round(e * 1e3) / 1e3;
function gS({
  start: e,
  names: t = {},
  send: n
}) {
  let r = (n, r) => ({
      klass: r[0].klass,
      talents: r[0].talents ?? void 0,
      name: t[n],
      control: n === e.me ? `player` : `remote`,
    }),
    i = p6({
      seed: 1,
      difficulty: `nett`,
      prep: e.prep,
      teams: [
        [r(`r1`, e.teams[0])],
        [r(`b1`, e.teams[1])]
      ],
    }),
    a = i.units.get(e.me),
    o = {
      setInput: i.setInput,
      setTalents: i.setTalents,
      canSee: i.canSee
    },
    s = [],
    c = {
      x: a.pos.x,
      y: 0,
      z: a.pos.z,
      w: a.yaw
    },
    l = {
      starved: 0,
      skipped: 0,
      fixes: 0,
      off: 0,
      ping: 0,
      wait: 0
    },
    u = 0,
    d = 0,
    f = [],
    p = [],
    m = null,
    h = 0,
    g = 0,
    _ = 0,
    v = 0,
    y = 1 / 0,
    b = 0,
    x = 0,
    S = null,
    C = !1,
    w = 0,
    T = new Map(),
    E = i.list.filter((e) => e !== a);
  for (let e of E)((e.at = {
    x: e.pos.x,
    y: 0,
    z: e.pos.z,
    w: e.yaw
  }), (e.was = {
    ...e.at
  }));
  let D = 0,
    O = !1,
    k = 0,
    A = 200;
  ((i.remote = !0), (i.net = l));
  let j = {
    talents: (e, t) => {
      o.setTalents(e.id, t);
    },
    place(e, t) {
      for (let e in c) t[e] !== void 0 && (c[e] = t[e]);
      (t.tg && t.tg[1] >= _ && (e.targetId = t.tg[0]),
        t.mo !== void 0 && (e.motion = t.mo ? {
          kind: t.mo
        } : null));
      let n = e.driven,
        r = t.ep !== void 0 && t.ep !== u;
      if (
        (t.dv !== void 0 && (e.driven = t.dv),
          r && ((u = t.ep), (f = []), (p = [])),
          e.driven || n || r || e.dead)
      ) {
        let t = !n != !e.driven || r;
        ((e.pos.x = c.x),
          (e.pos.y = c.y),
          (e.pos.z = c.z),
          (e.ahead = 0),
          t &&
          ((e.prev.x = c.x),
            (e.prev.y = c.y),
            (e.prev.z = c.z),
            (e.err.x = e.view.x - c.x),
            (e.err.z = e.view.z - c.z),
            Math.hypot(e.err.x, e.err.z) > 2.5 && (e.err.x = e.err.z = 0)),
          e.driven ?
          (e.yaw = e.input.yaw = c.w) :
          ((e.grounded = c.y < 0.01),
            (e.knocked = e.nudged = !1),
            (e.vel.y = 0),
            (e.jumpUntil = -1)));
      }
      t.sq !== void 0 &&
        t.sq !== e.faceSeq &&
        ((e.faceSeq = t.sq), (e.yaw = e.prev.yaw = e.input.yaw = c.w));
    },
  };

  function M([e, t, n]) {
    let r = f.findIndex((t) => t[0] === e);
    if (r < 0) return;
    let i = t - f[r][1],
      o = n - f[r][3];
    if ((f.splice(0, r), !(Math.hypot(i, o) < 0.03))) {
      for (let e of f)((e[1] += i), (e[3] += o));
      ((a.pos.x += i),
        (a.pos.z += o),
        (a.err.x -= i),
        (a.err.z -= o),
        l.fixes++,
        (l.off = Math.max(l.off, Math.hypot(i, o))));
    }
  }

  function N(e) {
    for (let t of E) {
      let n = t.at.x - t.was.x,
        r = t.at.z - t.was.z,
        i = Math.hypot(n, r) > 1.6 * e;
      if (((t.pos.x = t.at.x), (t.pos.y = t.at.y), (t.pos.z = t.at.z), (t.yaw = t.at.w), i))
        ((t.prev.x = t.pos.x),
          (t.prev.y = t.pos.y),
          (t.prev.z = t.pos.z),
          (t.prev.yaw = t.yaw),
          (t.err.x = t.err.z = 0));
      else if (O) {
        let e = t.pos.x - t.prev.x - t.vel.x * dS,
          n = t.pos.z - t.prev.z - t.vel.z * dS;
        Math.hypot(e, n) < 1 && ((t.prev.x += e), (t.prev.z += n), (t.err.x -= e), (t.err.z -= n));
      }
      ((t.vel.x = i ? 0 : n / e / dS),
        (t.vel.z = i ? 0 : r / e / dS),
        (t.moving = Math.hypot(t.vel.x, t.vel.z) > 0.3),
        Object.assign(t.was, t.at));
    }
  }

  function P() {
    i.time += dS;
    for (let e of E) !e.dead && e.speed > 0 && ((e.pos.x += e.vel.x * dS), (e.pos.z += e.vel.z * dS));
  }

  function F(e) {
    k = Math.max(0, k - 0.05);
    let t = 1,
      n = s.length > 15,
      r = v;
    for (
      n ?
      ((t = s.length - 2), (D = 0)) :
      s.length ?
      D ?
      ((t = 1 + Math.min(D, s.length - 1)), (D = x++ > 30 ? 0 : D - t + 1), (O = !0)) :
      ((y = Math.min(y, s.length - 1)),
        x++,
        ++b >= 45 &&
        (y > (x > A ? 0 : 1) && ((t = 2), l.skipped++, (O = !0)), (b = 0), (y = 1 / 0))) :
      (v &&
        !C &&
        (l.starved++,
          (x = 0),
          (O = !0),
          D < 3 && (D++, P()),
          ++k >= 6 && ((k = 0), (D = 0), (A = Math.min(3600, A * 2)))),
        (t = 0)),
      l.wait = s.length; t-- > 0;
    ) {
      let t = s.shift();
      if (!t) break;
      ((v = t.k), (i.time = t.k * dS));
      for (let r of uS(i, t, a.id, j))
        if (!n || mS.has(r.type)) {
          if (
            (r.src === a.id &&
              S &&
              (r.type === `fail` || r.ability === S.id) &&
              (r.type === `fail` && a.gcdEnd === S.end && (a.gcdEnd = S.was), (S = null)),
              r.src === a.id && r.ability)
          ) {
            if (r.type === `castStart` || r.type === `castRelease` || r.type === `swing`)
              T.set(r.ability, i.time);
            else if (
              r.type === `fail` &&
              (r.reason === `cooldown` || r.reason === `gcd`) &&
              i.time - (T.get(r.ability) ?? -9) < 0.8
            )
              continue;
          }
          (r.type === `matchEnd` && (C = !0), e(r.type, r));
        }
      t.f && M(t.f);
    }
    (v > r && (N(r ? v - r : 1), !D && t < 0 && x > 1 && (O = !1)),
      S && i.time > S.t + 0.6 && (a.gcdEnd === S.end && (a.gcdEnd = S.was), (S = null)));
  }
  let I = () => Math.round(performance.now());

  function ee(e = null) {
    let t = {
      t: `i`,
      k: v,
      ...e
    };
    (p.length && ((t.c = p), (p = [])),
      performance.now() - w > 450 && ((w = performance.now()), (t.o = I())),
      (g = 0),
      n(t));
  }

  function L() {
    if (!C && v) {
      if ((g++, !a.driven && !a.dead)) {
        let e = [
            ++d,
            hS(a.pos.x),
            hS(a.pos.y),
            hS(a.pos.z),
            hS(a.yaw),
            hS(a.input.fwd),
            hS(a.input.strafe),
            u,
          ],
          t = m && e.every((e, t) => t === 0 || e === m[t]);
        ((m = e), f.push([...e]), f.length > 90 && f.shift(), (h = t ? h + 1 : 0) < 2 && p.push(e));
      }
      (p.length ? g >= fS : g >= pS) && ee();
    }
  }
  return (
    (i.step = () => {
      (i.mirror(F), L());
    }),
    (i.setInput = (e, t) => {
      if (e !== a.id || (o.setInput(e, {
          fwd: t.fwd,
          strafe: t.strafe,
          yaw: t.yaw,
          jump: t.jump
        }), C))
        return;
      let n = {},
        r = !1;
      if (
        (t.targetId !== void 0 &&
          t.targetId !== a.targetId &&
          ((a.targetId = t.targetId), (n.g = [t.targetId, ++_]), (r = !0)),
          t.attack && ((n.b = 1), (r = !0)),
          t.cancel && ((n.x = 1), (r = !0)),
          t.ability)
      ) {
        ((n.a = t.ability),
          t.on !== void 0 && (n.on = t.on),
          t.ground && (n.at = [hS(t.ground.x), hS(t.ground.z)]),
          (r = !0));
        let e = i.ability(a, t.ability),
          o =
          e.target === `enemy` ?
          i.units.get(t.on ?? a.targetId) :
          e.target === `self` || e.target === `ground` ?
          a :
          (i.units.get(t.on ?? a.targetId) ?? a);
        e.gcd > 0 &&
          !S &&
          !i.check(a, e, o?.team === a.team || e.target === `enemy` ? o : a, t.ground ?? null) &&
          ((S = {
              id: e.id,
              t: i.time,
              was: a.gcdEnd,
              end: i.time + e.gcd
            }),
            (a.gcdStart = i.time),
            (a.gcdEnd = S.end));
      }
      r && ee(n);
    }),
    (i.setTalents = (e, t) => {
      let r = e === a.id && o.setTalents(e, t);
      return (r && n({
        t: `tal`,
        picks: a.picks
      }), r);
    }),
    (i.canSee = (e, t) => {
      let n = i.units.get(t);
      return e === a.id && n && n.team !== a.team ? !n.stealth || n.seen !== !1 : o.canSee(e, t);
    }),
    (i.receive = (e) => {
      (e.o !== void 0 && (l.ping = l.ping ? l.ping * 0.7 + (I() - e.o) * 0.3 : I() - e.o),
        !C && e.k > v && s.push(e));
    }),
    i
  );
};
export { p6, gS, uS };

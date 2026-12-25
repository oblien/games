import { dn as hc, fn as tl, pn as Y, xn as pu, n as hl, vn as uu, Cn as q, yn as X, Tn as J, Sn as ec, ln as ul, bn as fc, On as fs, wn as fu, un as su, mn as pl, hn as il, lt as dl, Y as ac, Q as hs, X as rc, Z as oc, et as _c, jn as sl, An as es, _n as lc, cn as mc, kn as ll, Dn as rs, A as _o, P as ms, O as ds, B as ts, F as as, V as nc, z as mu, N as ls, Lt as cs, tt as au, Zt as sc, Qt as gs } from './parts-rNNH5cEj.js';
import { t as ad, v as Z, m as nd, h as ed, u as od, a as gu, r as id, i as td } from './classes-BBJhPp0P.js';
import { t as $, f as md, r as af, p as rf, l as _d, i as gd, v as sf, n as tf, c as pd } from './abilities-BijQv1Pl.js';
import { n as Q, a as sd, t as ld } from './lang-D9csGyPz.js';
import { n as lf } from './maal-DyYSpxIJ.js';
import { c as ii, p as mi, i as li } from './world-3qRJ45ut.js';
var l0 = Date.UTC(2026, 11, 23, 20);
var u0 = l0 + 72e5;
var d0 = 864e5;
var f0 = (e = Date.now()) => (e < l0 ? `for` : e < u0 ? `naa` : null);
function p0(e = Date.now()) {
  let t = Math.max(0, Math.ceil((l0 - e) / 1e3)),
    n = (e) => String(e).padStart(2, `0`),
    r = Math.floor(t / 3600),
    i = Math.floor(t / 60) % 60;
  return `${r ? `${r}:${n(i)}` : i}:${n(t % 60)}`;
};
function m0(e = Date.now(), t = l0) {
  let n = (e) => {
      let t = new Date(e);
      return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / d0;
    },
    r = n(t) - n(e),
    i = new Date(t).toLocaleTimeString(ld ? void 0 : `nb-NO`, {
      hour: `numeric`,
      minute: `2-digit`
    }),
    a = new Date(t).toLocaleDateString(ld ? `en` : `nb-NO`, {
      weekday: `long`
    });
  return r === 0 ?
    Q(`I dag kl. ${i}`, `Today, ${i}`) :
    r === 1 ?
    Q(`I morgen kl. ${i}`, `Tomorrow, ${i}`) :
    Q(`${a[0].toUpperCase() + a.slice(1)} kl. ${i}`, `${a}, ${i}`);
};
var g0 = !1;
var rv = () => Q(`Kampkveld`, `Fight night`);
var iv = () => Q(`Kampkvelden er i gang`, `Fight night is on`);
var ov = (e) => (ld ? e.replace(/^To/, `to`) : e[0].toLowerCase() + e.slice(1));
function sv() {
  if (!g0 || !f0()) return null;
  let e = Y(`span`),
    t = Y(`b`),
    n = Y(`p.rs-kveld`, null, e, t),
    r = () => {
      let r = f0();
      (J(n, r), J(t, r === `for`), q(e, r === `naa` ? iv() : `${rv()} ${ov(m0())}`), q(t, p0()));
    },
    i = setInterval(r, 250);
  return (r(), {
    el: n,
    stop: () => clearInterval(i)
  });
};
var mv = 1 / 30;
var hv = (e, t = 0) => Math.max(t, e.time + ((e.alpha ?? 1) - 1) * mv);
var gv = {
    stun: 5,
    incap: 5,
    fear: 4,
    silence: 3,
    disarm: 2,
    lock: 2,
    root: 1
  };
var _v = new Set([`gudeskjold`, `isblokk`]);
var ey = (e) => {
    let t = af[e.id];
    return gv[t.control] ? 4 : _v.has(e.id) ? 3 : t.big === `angrep` ? 2 : +(t.big === `forsvar`);
  };
var ty = [``, `vern`, `raser`, `urort`, ``];
var ny = ty.filter((e, t) => e && ty.indexOf(e) === t);
var ry = (e, t) => {
    for (let n of ny) X(e, n, ty[t] === n);
  };
function iy(e) {
  let t = oy(e);
  if (t) return t;
  for (let n of e.auras) ey(n) > (t ? ey(t) : 0) && (t = n);
  return t;
};
var ay = (e) => e.school !== `fysisk`;
function oy(e) {
  let t = null,
    n = 0;
  for (let r of e.auras) {
    let e = gv[af[r.id].control] ?? 0;
    (e > n || (e === n && e && r.end > t.end)) && ((t = r), (n = e));
  }
  return t;
};
var sy = new Set([`ladning`, `arkanglod`, `nattenstime`]);
function cy({
  max: e = 8,
  tips: t,
  only: n,
  mute: r
}) {
  let i = Y(`div.auraer`),
    a = [],
    o = {
      n: 0
    },
    s = null,
    c = () => {
      let e = Y(`i.au-skygge`),
        n = Y(`b.au-tid`),
        r = Y(`b.au-ant`),
        o = Y(`div.au-ik`, null, e),
        s = Y(`div.au`, null, o, n, r),
        c = {
          box: s,
          ik: o,
          shade: e,
          t: n,
          n: r,
          a: null,
          anim: null
        };
      return (t?.bind(s, () => c.a && mc(c.a)), (s.hidden = !0), i.append(s), a.push(c), c);
    };
  return {
    el: i,
    st: o,
    update(i, l, u = ``) {
      let d = u + `|`;
      for (let e of i.auras) d += e.id + e.start + `/` + e.end + `;`;
      if (d !== s) {
        s = d;
        let r = i.auras
          .filter((e) => !af[e.id].hidden && (!n || n(e)))
          .sort(
            (e, t) =>
            ey(t) - ey(e) ||
            (gv[af[t.id].control] ?? 0) - (gv[af[e.id].control] ?? 0) ||
            af[t.id].harmful - af[e.id].harmful ||
            e.end - t.end,
          )
          .slice(0, e);
        o.n = r.length;
        for (let e = 0; e < Math.max(r.length, a.length); e++) {
          let n = a[e] ?? c(),
            i = r[e] ?? null;
          if ((J(n.box, i), !i)) {
            ((n.a = null), t?.hide(n.box));
            continue;
          }
          let o = n.a?.id !== i.id || n.a.start !== i.start;
          ((n.a = i), fc(n.ik, ll(i)), X(n.box, `ond`, af[i.id].harmful));
          let s = ey(i);
          if ((X(n.box, `viktig`, s), ry(n.box, s), o)) {
            n.anim?.cancel();
            let e = (i.end - i.start) * 1e3;
            ((n.anim =
                e < 1e5 ?
                n.shade.animate([{
                  transform: `scaleY(0)`
                }, {
                  transform: `scaleY(1)`
                }], {
                  duration: e,
                  fill: `both`,
                }) :
                null),
              n.anim && (n.anim.currentTime = Math.max(0, l - i.start) * 1e3));
          }
        }
      }
      for (let e of a)
        if (e.a) {
          let t = e.a.end - l;
          (q(e.n, e.a.stacks > 1 || (e.a.stacks === 1 && sy.has(e.a.id)) ? String(e.a.stacks) : ``),
            q(e.t, t > 600 || r?.(e.a) ? `` : uu(t)),
            X(e.box, `snart`, t < 2));
        }
    },
  };
};
var ly = Q(`Avbrutt`, `Interrupted`);
var uy = Q(`Stanset`, `Stopped`);
var dy = {
    interrupt: ly,
    control: ly,
    moved: uy,
    cancel: uy,
    target: Q(`Målet er borte`, `Target is gone`),
    dead: uy,
  };
function fy(e = ``, {
  own: t = !1
} = {}) {
  let n = Y(`i.kl-fyll`),
    r = Y(`i.kl-kant`),
    i = Y(`span.kl-navn`),
    a = Y(`span.kl-tid`),
    o = Y(`div.kl-ik`),
    s = Y(`i.kl-las`),
    c = Y(
      `div.kl` + e, {
        hidden: !0
      },
      Y(`div.kl-spor`, null, n, r, Y(`div.kl-tekst`, null, i, a)),
      o,
      s,
    ),
    l = null,
    u = 0,
    d = {
      on: !1
    },
    f = (e) => {
      (J(c, e), (d.on = e));
    };
  return {
    el: c,
    st: d,
    update(e, s, d) {
      let p = e.cast;
      if (p) {
        let d = $[p.ability];
        (p !== l &&
          ((l = p),
            (u = 0),
            c.getAnimations().forEach((e) => e.cancel()),
            X(c, `stopp`, !1),
            X(c, `ferdig`, !1),
            X(c, `kanal`, p.channel),
            q(i, d.name),
            fc(o, sl(d.id)),
            ec(c, `--kl`, t ? lc(d.school) : `#f0b440`),
            f(!0)),
          X(c, `sperret`, !ay(d) || e.flags.immune),
          X(c, `stort`, !t && e.brain?.storkast));
        let m = Math.min(1, Math.max(0, (s - p.start) / (p.end - p.start))),
          h = p.channel ? 1 - m : m;
        (fu(n, h),
          ec(r, `left`, (h * 100).toFixed(1) + `%`),
          q(a, sd(Math.max(0, p.end - s).toFixed(1))));
      } else l ? ((l = null), u || this.stop(`done`, d)) : u && d > u && ((u = 0), f(!1));
    },
    stop(e, t) {
      if (!d.on) return;
      let r = e !== `done`;
      ((l = null),
        (u = t + (e === `interrupt` || e === `control` ? 0.75 : r ? 0.4 : 0.22)),
        X(c, `stopp`, r),
        X(c, `ferdig`, !r),
        X(c, `stort`, !1),
        r && (q(i, dy[e] ?? uy), q(a, ``)),
        fu(n, 1),
        (e === `interrupt` || e === `control`) &&
        c.animate(
          [{
              transform: `translateX(0)`
            },
            {
              transform: `translateX(-5px)`
            },
            {
              transform: `translateX(4px)`
            },
            {
              transform: `translateX(-2px)`
            },
            {
              transform: `translateX(0)`
            },
          ], {
            duration: 220
          },
        ),
        c.animate(
          [{
              opacity: 1,
              offset: 0
            },
            {
              opacity: 1,
              offset: 0.55
            },
            {
              opacity: 0,
              offset: 1
            },
          ], {
            duration: (u - t) * 1e3 + 40,
            fill: `forwards`
          },
        ));
    },
    clear() {
      ((l = null), (u = 0), f(!1));
    },
  };
};
function py(e, t = !1, n = !1) {
  let r = Y(`b`),
    i = Y(`div.bf` + (t ? `.brukt` : ``), {
      hidden: t
    }, Y(`i.bf-ik`), r),
    a = null,
    o = null;
  return (
    fc(i.firstChild, sl(`brytfri`)),
    e?.bind(i, () => ({
      title: Q(`Bryt fri`, `Break Free`),
      text: a ?
        n ?
        Q(
          `Klar. Du kan rive deg løs fra det neste som holder deg.`,
          `Ready. You can break out of the next thing that holds you.`,
        ) :
        Q(
          `Klar. Figuren kan rive seg løs fra det neste som holder den.`,
          `Ready. They can break out of the next thing that holds them.`,
        ) :
        Q(
          `Brukt. Klar igjen om ${o} s. Kontrolltap sitter til tida er ute.`,
          `Used. Ready again in ${o} s. Until then, control effects run their full time.`,
        ),
    })), {
      el: i,
      update(e, n, s = !1) {
        if ((s && J(i, !1), !e || s)) return;
        t && J(i, !e.ready && !n);
        let c = Math.ceil(e.left);
        (X(i, `klar`, e.ready && !n),
          o !== c && ((o = c), q(r, e.ready ? `` : String(c))),
          a !== e.ready &&
          (a !== null &&
            i.animate(
              e.ready ?
              [{
                transform: `scale(1)`
              }, {
                transform: `scale(1.3)`
              }, {
                transform: `scale(1)`
              }] :
              [{
                  transform: `scale(1.9)`,
                  filter: `brightness(2.4)`
                },
                {
                  transform: `scale(1)`,
                  filter: `brightness(1)`
                },
              ], {
                duration: 480,
                easing: `cubic-bezier(.16,1,.3,1)`
              },
            ),
            (a = e.ready)));
      },
    }
  );
};
var my = {
  lam: `nyrestot`,
  frykt: `krigsbrol`,
  rot: `frostnova`,
  fengsel: `isfengsel`,
  demp: `skjoldkast`,
};
function hy(e, t) {
  let n = Y(`div.dr-rad`),
    r = new Map();
  return {
    el: n,
    update(i) {
      for (let e of r.values()) e.on = !1;
      for (let a of i ?? []) {
        if (a.next >= 1) continue;
        let i = r.get(a.cat);
        if (!i) {
          let o = Y(`i.dr-ik`),
            s = Y(`b`),
            c = Y(`span`),
            l = Y(`div.dr`, null, o, s, c);
          (fc(o, sl(t[a.cat] ?? my[a.cat])),
            (i = {
              box: l,
              w: s,
              t: c,
              d: a,
              on: !1
            }),
            e?.bind(l, () => ({
              title: Q(`Avtakende virkning: `, `Diminishing returns: `) + pd[i.d.cat],
              text: i.d.next > 0 ?
                Q(
                  `Den neste varer bare halvparten så lenge.`,
                  `The next one lasts only half as long.`,
                ) :
                Q(
                  `Biter ikke nå. Vent til tida er ute.`,
                  `Has no effect now. Wait for the timer to run out.`,
                ),
            })),
            n.append(l),
            r.set(a.cat, i));
        }
        ((i.on = !0),
          (i.d = a),
          X(i.box, `null`, a.next <= 0),
          q(i.w, a.next > 0 ? Q(`Halv`, `Half`) : Q(`Urørlig`, `Immune`)),
          q(i.t, a.active ? `` : String(Math.ceil(a.left))));
      }
      for (let e of r.values()) J(e.box, e.on);
    },
  };
};
function gy({
  kind: e = `stor`,
  flip: t = !1,
  tips: n,
  onPick: r,
  onHover: i,
  auras: a = 0,
  cast: o = !1,
  own: s = !1,
  free: c = !1,
  kicks: l = !1,
  dr: u = null,
  badge: d,
}) {
  let f = Y(`span.uf-n`),
    p = Y(`span.uf-t`),
    m = Y(`span.uf-p`),
    h = Y(`i.fyll`),
    g = Y(`i.tap`),
    _ = Y(`i.skjold`),
    v = Y(`div.uf-hp`, null, g, h, _, Y(`div.uf-tekst`, null, m, p)),
    y = Y(`i.fyll`),
    b = Y(`span.uf-t`),
    x = Y(`div.uf-res`, null, y, Y(`div.uf-tekst`, null, b)),
    S = Y(`div.uf-bilde`),
    C = Y(`div.uf-cc-ik`),
    w = Y(`b`),
    T = Y(`div.uf-cc`, {
      hidden: !0
    }, C, w),
    E = Y(`i.uf-treff`),
    D = Y(`div.uf-ring`, null, Y(`div.uf-hull`, null, S, T, E)),
    O = null,
    k = ``,
    A = a ?
    cy({
      max: a,
      tips: n,
      only: e === `lag` && t ? (e) => ey(e) > 0 && ey(e) < 4 && e !== O : (e) => e !== O,
      mute: (e) => k && (k === `alle` || (ey(e) > 0 && ey(e) < 4)),
    }) :
    null,
    j = o ? fy(s ? `.kl-ramme.egen` : `.kl-ramme`, {
      own: s
    }) : null,
    M = c ? py(n, c === `brukt`, s) : null,
    N = l ? Y(`div.kd`) : null,
    P = u ? hy(n, u) : null,
    F = e === `lag` ? Y(`div.uf-side`, null, M?.el, N, A?.el) : null,
    I = Y(
      `div.uf.${e}${t ? `.flip` : ``}`, {
        hidden: !0,
        onpointerdown: r &&
          ((e) => {
            e.button === 0 && V.unit && (r(V.unit), e.preventDefault(), e.stopPropagation());
          }),
      },
      Y(`div.uf-boks`, null, Y(`div.uf-navn`, null, f), v, x),
      D,
      d ? Y(`b.uf-nr`, {
        text: d
      }) : null,
      F ?? A?.el,
      F ? null : M?.el,
      s ? null : j?.el,
      P?.el,
    ),
    ee = !1,
    L = (e) => {
      ((ee = e), i?.(e && V.unit ? V.unit.id : null));
    };
  i &&
    (I.addEventListener(`pointerenter`, () => L(!0)), I.addEventListener(`pointerleave`, () => L(!1)));
  let R = 1,
    te = 0,
    z = 1,
    B = null,
    ne = null,
    re = Y(`b`);
  (N?.append(re), N && n?.bind(N, () => ne && {
    ability: ne
  }));
  let V = {
    el: I,
    bar: j,
    unit: null,
    update(
      n,
      r,
      i,
      a, {
        seen: o = !0,
        target: c = !1,
        name: l,
        st: u = null,
        mute: d = ``,
        free: v = !0,
        hpText: x = `prosent`,
      } = {},
    ) {
      if ((J(I, n), !n)) {
        ((V.unit = null), ee && L(!1));
        return;
      }
      if (
        (V.unit !== n &&
          ((V.unit = n),
            ee && L(!0),
            (R = z = n.hp / n.hpMax),
            j?.clear(),
            (I.className = I.className.replace(/ ?lag[01]\b/g, ``) + ` lag` + n.team),
            (I.__c_vekk = I.__c_valgt = void 0),
            fc(S, n.portrait ?? il(n.klass)),
            B !== n.klass &&
            ((B = n.klass),
              X(S, `snu`, t),
              ec(f, `color`, ul(B)),
              ec(I, `--res`, td[n.resType].color),
              X(I, `mana`, n.resType === `mana`),
              N &&
              ((ne = ad[B].abilities.map((e) => $[e]).find((e) => e.interrupt) ?? null),
                J(N, ne),
                ne && fc(N, sl(ne.id))))),
          q(f, l ?? n.name),
          (k = d),
          X(I, `vekk`, !o),
          X(I, `valgt`, c),
          X(I, `dod`, n.dead),
          M && M.update(u?.free, n.dead, !v),
          !o)
      ) {
        (j?.st.on && j.clear(), J(T, !1), X(I, `raser`, !1), X(I, `vernet`, !1));
        return;
      }
      let E = n.hp / n.hpMax;
      (E < z - 0.002 && (te = i + 0.28),
        E > R && (R = E),
        (z = E),
        i > te && R > E && (R = Math.max(E, R - Math.max(0.25, (R - E) * 5) * a)),
        fu(h, E),
        fu(g, R),
        X(I, `lav`, E < 0.25 && !n.dead),
        q(
          m,
          n.dead ?
          Q(`Død`, `Dead`) :
          x === `tall` || x === `av` ?
          `` :
          Math.ceil(E * 100) + Q(` %`, `%`),
        ),
        e !== `mini` && q(p, n.dead || x === `prosent` || x === `av` ? `` : pl(n.hp)));
      let D = 0;
      for (let e of n.auras) e.absorb > 0 && (D += e.absorb);
      let F = Math.min(1, D / n.hpMax),
        ie = Math.min(E, 1 - F);
      (ec(_, `transform`, `translateX(${((t ? -ie : ie) * 100).toFixed(1)}%) scaleX(${F.toFixed(3)})`),
        fu(y, n.res / n.resMax),
        e === `stor` && q(b, pl(n.res)));
      let H = n.dead ? null : s ? oy(n) : iy(n);
      ((O = H), J(T, H), H && (ry(T, ey(H)), fc(C, fs(H)), q(w, k ? `` : uu(H.end - r))));
      let ae = !1,
        oe = !1;
      if (!n.dead)
        for (let e of n.auras) {
          let t = af[e.id].big;
          t === `angrep` ? (ae = !0) : t === `forsvar` && (oe = !0);
        }
      if (
        (X(I, `raser`, ae),
          X(I, `vernet`, oe && !ae),
          A?.update(n, r, H?.id ?? ``),
          j?.update(n, r, i),
          P?.update(n.dead ? null : u?.dr),
          ne)
      ) {
        let e = (n.cooldowns[ne.id] ?? 0) - r;
        (X(N, `brukt`, e > 0 || n.dead), q(re, e > 0 && !n.dead ? String(Math.ceil(e)) : ``));
      }
    },
    flash(e) {
      ((E.className = `uf-treff ` + e),
        E.animate([{
          opacity: 0.85
        }, {
          opacity: 0
        }], {
          duration: 260,
          easing: `ease-out`
        }));
    },
  };
  return V;
};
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
var e2 = () => {};
var t2 = new Set([null, `facing`, `moving`]);
var n2 = {
    'orc-warrior': [`hogg`, `knekk`],
    'orc-shaman': [`lynbolt`],
    'undead-rogue': [`nattsnitt`],
    'gnome-mage': [`frostbolt`, `ildkule`],
    'human-paladin': [`korsslag`],
  };
function r2(e, t) {
  let n = Object.create(e, {
      setInput: {
        value: e2
      }
    }),
    r = sc(n, t, _y(e.seed + 77));
  (Object.assign(r.P, gs.gladiator, {
      react: [0, 0],
      lag: [0, 0],
      juke: 0,
      rest: 0,
      slip: 0,
      trip: 0,
      pool: 0,
      uro: 0,
      pillar: 0,
      burst: 0,
      open: [0, 0],
      swap: 0,
    }),
    (r.planMove = r.hide = e2),
    (r.pinned = !0));
  let i = null,
    a = (n, r, i = null) => t2.has(e.check(t, $[n], r, i, `gcd`));
  return (n) => {
    if (e.phase !== `fight` || t.dead) return null;
    r.only = n;
    let o = r.advise();
    if (o && a(o.id, o.target ? e.unit(o.target) : t, o.ground))
      return ((i = null), {
        id: o.id,
        target: o.target
      });
    let s = e.unit(t.targetId);
    if (t.cast || !s || s.dead || s.team === t.team || s.flags.immune || s.flags.incapacitated)
      return ((i = null), null);
    i ??= e.time;
    let c = e.time - i > 0.5 && n2[t.klass].find((e) => n.has(e) && a(e, s));
    return c ? {
      id: c,
      target: s.id
    } : null;
  };
};
var i2 = Math.PI * 2;
var a2 = 0.08;
var o2 = 4;
var s2 = [52, 40];
var c2 = 38;
var l2 = 4;
var u2 = new Set([
    `dead`,
    `stunned`,
    `feared`,
    `silenced`,
    `locked`,
    `stealth`,
    `combat`,
    `combo`,
    `hp`,
    `rooted`,
  ]);
var d2 = new Set([`range`, `tooClose`, `los`]);
var f2 = new Set([`stun`, `fear`, `incap`]);
var p2 = (e, t) => e * (t + o2);
var m2 = (e) => p2(11, e) + e;
var g2 = {
    side1: 0,
    side2: 0
  };
function _2({
  root: e,
  sim: t,
  player: n,
  tips: r,
  onUse: i,
  onLayout: a
}) {
  let o = n.klass,
    s = [],
    c = [];

  function l(e, t, n) {
    let a = [Y(`div.rad-brett`, {
        hidden: !0
      }), Y(`div.rad-brett`, {
        hidden: !0
      })],
      l = Y(`canvas.rad-sveip`),
      u = Y(`div.rad-ruter`),
      d = Y(`div.rad-tall`),
      f = {
        el: Y(`div.` + e, null, a, u, l, d),
        boards: a,
        canvas: l,
        ctx: l.getContext(`2d`),
        w: 0,
        h: 0,
        cw: 0,
        ch: 0,
        drawn: !1,
        slots: [],
      };
    for (let e = t; e < t + n; e++) {
      let t = Y(`div.ik`),
        n = Y(`i.rt-tone`),
        a = Y(`i.rt-blink`),
        c = Y(`kbd`),
        l = Y(`i.rt-glod`, {
          hidden: !0
        }),
        p = Y(`b.rt-dr`, {
          hidden: !0
        }),
        m = Y(`b.rt-mk`, {
          hidden: !0
        }),
        h = Y(`b.rt-cd`),
        g = {
          i: e,
          ref: void 0,
          m: null,
          a: null,
          x: 0,
          y: 0,
          s: 52,
          on: null,
          ik: t,
          tone: n,
          flash: a,
          key: c,
          glow: l,
          half: p,
          mark: m,
          cd: h,
          state: ``,
          until: 0,
          cdDur: 1,
          lock: 0,
          shine: ``,
          strip: f,
        };
      ((g.b = Y(
          `button.rute.rt`, {
            'data-plass': e,
            tabindex: -1,
            onpointerdown: (t) => {
              t.button ||
                (t.preventDefault(),
                  t.stopPropagation(),
                  g.a &&
                  (t.shiftKey ?
                    (r.hide(g.b), ds(g.ref, t, {
                      klass: o,
                      from: e
                    })) :
                    (C(e), i?.(e, g.a.id))));
            },
          },
          l,
          t,
          n,
          a,
          c,
          p,
          m,
        )),
        r.bind(g.b, () => g.a && {
          ability: g.a,
          key: `ability` + (e + 1),
          note: g.m && ts(g.m)
        }),
        u.append(g.b),
        d.append(h),
        f.slots.push(g),
        s.push(g));
    }
    return (c.push(f), f);
  }
  let u = l(`rad`, 0, 24),
    d = l(`sidelinje.nr1`, 24, 12),
    f = l(`sidelinje.nr2`, 36, 12),
    p = !1,
    m = !1,
    h = 0,
    g = (e) => p || m || g2[e] > 0;

  function _() {
    let e = as(o);
    for (let t of s) {
      let n = e[t.i],
        r = nc(n),
        i = $[r ? r.ability : n] ?? null;
      if (n !== t.ref || i !== t.a || r !== t.m) {
        ((t.ref = n),
          (t.m = r),
          (t.a = i),
          J(t.mark, r),
          r && q(t.mark, mu(r.target)),
          (t.on = null),
          (t.until = 0),
          (t.lock = 0),
          (t.shine = ``),
          t.state && t.b.classList.remove(t.state),
          (t.state = ``),
          J(t.glow, !1),
          J(t.half, !1),
          q(t.cd, ``),
          fc(t.ik, i ? es(i.id) : ``),
          t.b.setAttribute(`aria-label`, i?.name ?? Q(`Tom plass`, `Empty slot`)),
          X(t.b, `ledig`, !i),
          X(t.b, `stor`, i?.big === `angrep`),
          X(t.b, `fri`, i?.big === `fri`));
        for (let e of [`aktiv`, `sikter`, `kald`, `klarstor`]) X(t.b, e, !1);
      }
    }
    y();
  }

  function v(e, t, n, r, i) {
    ((e.x = t), (e.y = n), (e.s = r), (e.vis = i));
    for (let a of [e.b, e.cd])
      (ec(a, `--x`, t),
        ec(a, `--y`, n),
        ec(a, `--s`, `calc(${r} * var(--u))`),
        ec(a, `--k`, r / 52),
        J(a, i));
  }

  function y() {
    let e = (e, t, n, r) => {
        let i = u.boards[e],
          a = t.length > 0;
        (J(i, a),
          a &&
          (ec(i, `--x0`, t[0].x),
            ec(i, `--x1`, t.at(-1).x + r),
            ec(i, `--y0`, n),
            ec(i, `--y1`, n + r)));
      },
      t = u.slots.slice(12),
      n = t.filter((e) => e.a || p),
      r = n.length === 1 ? n[0] : null,
      i = n.length > 1,
      o = r ? p2(12, s2[0]) + s2[0] : m2(s2[0]);
    ((u.w = o),
      (u.h = s2[0] + (i ? o2 + s2[1] : 0)),
      u.slots.slice(0, 12).forEach((e, t) => v(e, p2(t, s2[0]), 0, s2[0], !!e.a || p)));
    let s = i ? n[0].i - 12 : 0,
      l = (o - (p2(i ? n.at(-1).i - 12 : 0, s2[1]) + s2[1] - p2(s, s2[1]))) / 2 - p2(s, s2[1]);
    (t.forEach((e, t) =>
        e === r ?
        v(e, p2(12, s2[0]), 0, s2[0], !0) :
        v(e, p2(t, s2[1]) + l, s2[0] + o2, s2[1], !!e.a || p),
      ),
      X(u.el, `to`, i),
      e(
        0,
        [...u.slots.slice(0, 12), r].filter((e) => e?.vis),
        0,
        s2[0],
      ),
      e(1, i ? t.filter((e) => e.vis) : [], s2[0] + o2, s2[1]));
    let m = 0;
    for (let [e, t] of [
        [d, `side1`],
        [f, `side2`],
      ]) {
      let n = !!Z.get(`barsOn.` + t) && (g(t) || e.slots.some((e) => e.a));
      (J(e.el, n),
        (e.on = n),
        n && m++,
        (e.w = c2),
        (e.h = 12 * c2 + 11 * l2),
        e.slots.forEach((e, r) => v(e, 0, r * 42, c2, n && (!!e.a || g(t)))));
    }
    u.on = !0;
    for (let e of c)(ec(e.el, `--bw`, e.w), ec(e.el, `--bh`, e.h));
    a?.(o / 2 + 26, m);
  }

  function b() {
    for (let e of s) {
      let t = nd(`ability` + (e.i + 1)),
        n = t ? ed(t, !0) : ``,
        r = n.startsWith(`⇧`);
      (e.key.replaceChildren(...(r ? [Y(`i.shift`), n.slice(1)] : [n])),
        (e.key.className = n.length > 3 ? `lang` : ``));
    }
  }
  let x = () => {
    for (let e of c)
      (X(e.el, `uten-taster`, Z.get(`barKeys`) === !1), X(e.el, `uten-tall`, Z.get(`barCd`) === !1));
  };
  (b(), _(), x());
  let S = Z.on((e) => {
    e.startsWith(`key`) || e === `layout` ?
      b() :
      e.startsWith(`bars`) || e.startsWith(`macros`) ?
      _() :
      e.startsWith(`bar`) && x();
  });

  function C(e) {
    let t = s[e];
    t?.a &&
      t.b.animate(
        [{
            transform: `scale(.9)`,
            filter: `brightness(1.5)`
          },
          {
            transform: `scale(1)`,
            filter: `brightness(1)`
          },
        ], {
          duration: 170,
          easing: `cubic-bezier(.16,1,.3,1)`
        },
      );
  }
  let w = (e, t, n) => {
      ((e.flash.className = `rt-blink ` + t),
        e.flash.animate([{
          opacity: 1
        }, {
          opacity: 0
        }], {
          duration: n,
          easing: `ease-out`
        }));
    },
    T = (e, t) => {
      for (let n of s) n.a?.id === e && n.vis && t(n);
    };

  function E(e) {
    let t = e.a.big === `angrep` || e.a.big === `fri`;
    if ((w(e, `klarblink`, t ? 700 : 460), e.a.cd < 5)) return;
    let n = Y(`i.rt-ring` + (t ? `.stor` : ``));
    (e.b.append(n),
      (n.animate(
        [{
            transform: `scale(.92)`,
            opacity: 1
          },
          {
            transform: `scale(${t ? 1.75 : 1.28})`,
            opacity: 0
          },
        ], {
          duration: t ? 820 : 480,
          easing: `cubic-bezier(.16,1,.3,1)`
        },
      ).onfinish = () => n.remove()),
      t &&
      e.b.animate(
        [{
            transform: `scale(1)`
          },
          {
            transform: `scale(1.16)`,
            offset: 0.22
          },
          {
            transform: `scale(1)`
          },
        ], {
          duration: 520,
          easing: `cubic-bezier(.16,1,.3,1)`
        },
      ));
  }

  function D(t, n, r, i, a, o, s) {
    let c = n + i / 2,
      l = r + i / 2,
      u = -Math.PI / 2 + (1 - a) * i2,
      d = -Math.PI / 2 + i2;
    (t.save(),
      t.beginPath(),
      t.roundRect(n, r, i, i, 5 * e.st.u * devicePixelRatio),
      t.clip(),
      (t.fillStyle = o),
      t.beginPath(),
      t.moveTo(c, l),
      t.arc(c, l, i, u, d),
      t.closePath(),
      t.fill(),
      s &&
      ((t.strokeStyle = s),
        (t.lineWidth = Math.max(1.5, i * 0.035)),
        t.beginPath(),
        t.moveTo(c, l),
        t.lineTo(c + Math.cos(u) * i, l + Math.sin(u) * i),
        t.moveTo(c, l),
        t.lineTo(c, r),
        t.stroke()),
      t.restore());
  }
  let O = -1,
    k = new Set(),
    A,
    j = null,
    M = 0,
    N = null;

  function P(e) {
    if (!ls(t.difficulty) || t.training || t.phase !== `fight` || n.dead) return (j = null);
    k.clear();
    for (let e of s) e.a && e.vis && k.add(e.a.id);
    A ??= r2(t, n);
    let r = A(k)?.id ?? null,
      i = r === N;
    return (
      (N = r),
      r === j ||
      (j && r && e - M < 0.5 && s.some((e) => e.a?.id === j && e.vis && e.state === `klar`)) ||
      ((i || !j) && ((j = r), (M = e))),
      j
    );
  }

  function F(e, r, i, a, c) {
    let l = n,
      u = l.auras.some((t) => f2.has(af[t.id].control) && t.end - e > 0.4),
      d = r?.auras.some((e) => e.id === md.splintre.with),
      f = o === md.splintre.klass,
      p = l.auras.some((e) => e.id === `krigsrus`),
      m = l.auras.some((e) => e.id === `gyllenvrede`),
      h = t.phase !== `fight`,
      g = P(e);
    for (let n of s) {
      let o = n.a;
      if (!o || !n.vis) continue;
      let s = t.check(l, o, o.target === `enemy` ? r : o.target === `ally` ? i : l, null, `gcd`),
        _ =
        o.requires.targetHpBelow &&
        ((l.talents?.has?.(`boddel`) && o.id === `nadestot` && cs.boddel.n.below) ||
          o.requires.targetHpBelow),
        v =
        s === `stealth` || s === `hp` || (_ && r && r.hp / r.hpMax >= _) ?
        `umulig` :
        s === `casting` ?
        n.state || `klar` :
        u2.has(s) ?
        `laast` :
        s === `resource` ?
        `tom` :
        d2.has(s) ?
        `langt` :
        `klar`;
      v !== n.state && (n.state && n.b.classList.remove(n.state), n.b.classList.add(v), (n.state = v));
      let y = o.dr && o.target !== `self` && r ? c?.find((e) => e.cat === o.dr && e.next < 1) : null;
      if (
        (J(n.half, y),
          y && (q(n.half, y.next > 0 ? `½` : `×`), X(n.half, `null`, y.next <= 0)),
          (n.lock = 0),
          s === `silenced` || s === `locked`)
      )
        for (let e of l.auras)
          (s === `silenced` ?
            af[e.id].control === `silence` :
            e.id === `skolesperre` && e.school === o.school) && (n.lock = Math.max(n.lock, e.end));
      let b = !h &&
        !l.dead &&
        (l.cooldowns[o.id] ?? 0) <= e + 0.05 &&
        (s === null || s === `casting` || s === `facing` || s === `moving`),
        x = o.target === `enemy` && r && s === null,
        S = ``;
      (o.big === `fri` ?
        (S = u && b ? `fri` : ``) :
        o.big === `angrep` ?
        (S = b && a?.open ? `sterk` : ``) :
        b &&
        ((o.requires.targetHpBelow && x) ||
          (o.finisher && l.combo >= 5 && x) ||
          (o.requires.stealth && x) ||
          (o.cast > 0 && t.castTime(l, o) === 0) ||
          (o.id === `hogg` && p && x) ||
          (d && f && md.splintre.abilities.includes(o.id)) ||
          (o.id === md.dom.with && x && (m || (r.flags.stunned && !r.flags.incapacitated)))) &&
        (S = `glod`),
        g === o.id && S !== `fri` && (S = `neste`),
        S !== n.shine && ((n.shine = S), (n.glow.className = `rt-glod ` + S), J(n.glow, S)),
        X(n.b, `klarstor`, o.big === `angrep` && b),
        (n.on =
          o.id === `snik` ?
          null :
          (l.auras.find((t) => t.id === o.id && !af[t.id].harmful && t.end - e < 100) ?? null)));
    }
  }
  return {
    el: u.el,
    sides: [d.el, f.el],
    press: C,
    used(e) {
      T(e, (e) => w(e, `brukt`, 300));
    },
    failed(e) {
      T(e, (e) => {
        (w(e, `feil`, 260),
          e.b.animate(
            [{
                transform: `translateX(0)`
              },
              {
                transform: `translateX(-3px)`
              },
              {
                transform: `translateX(3px)`
              },
              {
                transform: `translateX(0)`
              },
            ], {
              duration: 150
            },
          ));
      });
    },
    update(r, i = null, a = null, o = null) {
      let s = n,
        l = t.units.get(s.targetId),
        u = l && l.team !== s.team && !l.dead ? l : null,
        d = l && l.team === s.team && !l.dead ? l : s,
        f = s.dead,
        g = document.body.dataset.drar === `1`,
        _ = au(`evnebok`),
        v = g | (_ << 1) | ((g2.side1 > 0) << 2) | ((g2.side2 > 0) << 3);
      v !== h && ((h = v), (p = g), (m = _), y(), X(e.el, `drar`, g));
      let b = performance.now() / 1e3;
      if (b - O > a2) {
        if (v > 3 && !au(`innstillinger`))
          for (let e in g2) g2[e] = Math.max(0, g2[e] - Math.min(b - O, 0.25));
        ((O = b), F(r, u, d, a, o));
      }
      let x = s.gcdEnd - r,
        S = Math.max(0.1, s.gcdEnd - (s.gcdStart ?? s.gcdEnd - 1.4));
      for (let t of c) {
        if (!t.on) continue;
        let n = t.ctx,
          a = Math.round(t.w * e.st.u * devicePixelRatio),
          o = Math.round(t.h * e.st.u * devicePixelRatio),
          c = a / t.w,
          l = !1;
        ((a !== t.cw || o !== t.ch) &&
          ((t.canvas.width = t.cw = a), (t.canvas.height = t.ch = o), (t.drawn = !1)),
          t.drawn && n.clearRect(0, 0, a, o));
        for (let e of t.slots) {
          let t = e.a;
          if (!t || !e.vis) continue;
          let a = s.cooldowns[t.id] ?? 0,
            o = a - r,
            u = e.x * c,
            d = e.y * c,
            p = e.s * c,
            m = t.id === `snik` ? s.stealth : e.on || s.cast?.ability === t.id,
            h = e.on ? e.on.end - r : 0;
          (X(e.b, `aktiv`, m || i === t.id), X(e.b, `sikter`, i === t.id));
          let g = o > 0.02,
            _ = h > 0.02 && !f && t.cd >= 5,
            v = e.lock - r;
          (g && e.until !== a && ((e.until = a), (e.cdDur = Math.max(o, 0.1))),
            !g && e.until && ((e.until = 0), f || E(e)),
            X(e.b, `kald`, g && !_));
          let y = _ ? h : v > o ? v : g ? o : 0;
          (q(
              e.cd,
              y <= 0 ?
              `` :
              y > 99 ?
              Math.ceil(y / 60) + `m` :
              y < 2.95 ?
              sd(y.toFixed(1)) :
              String(Math.ceil(y)),
            ),
            X(e.cd, `snart`, !_ && y < 2.95),
            X(e.cd, `varer`, _),
            X(e.cd, `sperre`, !_ && v > o),
            _ ||
            (g && o >= x ?
              (D(n, u, d, p, Math.min(1, o / e.cdDur), `rgba(9,6,4,.66)`, `rgba(255,214,130,.9)`),
                (l = !0)) :
              x > 0.02 &&
              t.gcd > 0 &&
              (D(n, u, d, p, Math.min(1, x / S), `rgba(9,6,4,.24)`, `rgba(255,240,205,.6)`),
                (l = !0))));
        }
        t.drawn = l;
      }
    },
    destroy() {
      S();
    },
  };
};
var e4 = (e, t, n, r, i, a) => {
  for (let o of i)
    if (e + n / 2 + a > o.l && e - n / 2 - a < o.r && t + r / 2 + a > o.t && t - r / 2 - a < o.b)
      return !1;
  return !0;
};
function t4(e, t, n, r, i, a) {
  let {
    u: o
  } = a,
  s = 5 * o,
    c = 230 * o,
    l = i.filter((i) => i.l < e + c + n && i.r > e - c - n && i.t < t + c + r && i.b > t - c - r),
    u = [e],
    d = [t],
    f = 0.01,
    p = null,
    m = c;
  for (let e of l)
    (u.push(e.l - n / 2 - s - f, e.r + n / 2 + s + f), d.push(e.t - r / 2 - s - f, e.b + r / 2 + s + f));
  for (let i of u) {
    let c = Math.abs(i - e);
    if (!(c >= m || i < n / 2 + s || i > a.w - n / 2 - s))
      for (let e of d) {
        if (e < r / 2 + s || e > a.h - r / 2 - s) continue;
        let u = c + (e > t ? 1.5 : 1) * Math.abs(e - t);
        if (!(u >= m)) {
          for (let t of l)
            t.id &&
            t.id !== a.own &&
            e < t.t &&
            t.t - e < r / 2 + 30 * o &&
            i + n / 2 > t.l &&
            i - n / 2 < t.r &&
            (u += 60 * o);
          u < m && e4(i, e, n, r, l, s) && ((m = u), (p = {
            x: i,
            y: e
          }));
        }
      }
  }
  return p;
};
function n4(e, t, n, r, i, a, o, s) {
  let {
    u: c
  } = o,
  l = 5 * c,
    u = !e.set,
    d = Math.max(r / 2 + l, Math.min(o.w - r / 2 - l, t)),
    f = Math.max(i / 2 + l, Math.min(o.h - i / 2 - l, n)),
    p = (e, t, n) =>
    e >= r / 2 + l - 1 &&
    e <= o.w - r / 2 - l + 1 &&
    t >= i / 2 + l - 1 &&
    t <= o.h - i / 2 - l + 1 &&
    e4(e, t, r, i, a, n);
  if (
    p(d, f, l) &&
    (u ||
      !(e.ox || e.oy) ||
      e4(
        d,
        f,
        r,
        i,
        a.filter((e) => !e.id || e.id !== o.own),
        l + 8 * c,
      ))
  )
    e.ox = e.oy = 0;
  else if (u || !p(d + e.ox, f + e.oy, l * 0.6)) {
    let t = t4(d, f, r, i, a, o);
    if (!t) return ((e.set = !1), !1);
    ((e.ox = t.x - d), (e.oy = t.y - f));
  }
  let m = 1 - Math.exp(-s / 0.05);
  return (
    u ?
    ((e.dx = e.ox), (e.dy = e.oy), (e.set = !0)) :
    ((e.dx += (e.ox - e.dx) * m), (e.dy += (e.oy - e.dy) * m)),
    (e.leap = !1),
    e4(d + e.dx, f + e.dy, r, i, a, 1) ||
    ((e.leap = Math.hypot(e.dx - e.ox, e.dy - e.oy) > 14 * c), (e.dx = e.ox), (e.dy = e.oy)),
    (e.X = d + e.dx),
    (e.Y = f + e.dy),
    !0
  );
};
var r4 = 30;
var i4 = 4;
var a4 = 0.6;
var o4 = 2.2;
var s4 = [0, 30, 60, 90, 120, 150];
var c4 = (e) => 1 - (1 - e) ** 3;
var l4 = (e) => e.size * (e.crit ? 0.7 : 0.54);
var u4 = (e, t) => e.el.textContent.length * 0.58 * e.size * t;
var d4 = new Map();
var f4 = null;
function p4(e) {
  let t = d4.get(e);
  return (
    t ||
    ((f4 ??= document.createElement(`canvas`).getContext(`2d`)),
      (f4.font = `600 100px Rubik`),
      (t = f4.measureText(e).width / 100),
      d4.set(e, t)),
    t
  );
};
function m4(e) {
  let t = [],
    n = [],
    r = new Map(),
    i = {
      size: 1,
      dots: !0,
      taken: !0,
      heal: !0
    },
    a = () =>
    t.pop() ??
    (n.length >= r4 ?
      o(0) :
      (() => {
        let t = Y(`b.ft`);
        return (e.append(t), {
          el: t
        });
      })());

  function o(e) {
    let [t] = n.splice(e, 1);
    return (t.lane.n--, (t.el.style.opacity = 0), t);
  }

  function s(e, t) {
    let n = e + t,
      i = r.get(n);
    return (
      i ||
      r.set(
        n,
        (i = {
          unitId: e,
          kind: t,
          dir: t === `inn` ? 1 : -1,
          side: t === `inn` ? -1 : 1,
          n: 0,
          floor: 0,
          count: 0,
          made: 0,
          seen: 0,
          born: 0,
          push: 0,
          dodge: 0,
          idle: 9,
          at: -1,
        }),
      ),
      i
    );
  }

  function c(e, t, r, a, o, s, c) {
    let l = [];
    for (let e of o) e.on && l.push({
      l: e.l,
      r: e.R,
      t: e.T,
      b: e.B,
      id: e.u.id
    });
    for (let e of s ?? []) e.on !== !1 && l.push(e);
    c && l.push(...c.taken);
    let u = n.filter((e) => !e.word && +e.last > 0.15);
    for (let s of n) {
      if (!s.word) continue;
      let n = s.lane.unitId,
        d = r(n),
        f = () => {
          ((s.set = !1), s.last !== `` && ((s.last = ``), (s.el.style.opacity = 0)));
        };
      if (!d) {
        f();
        continue;
      }
      let p = d.me ? null : o.find((e) => e.on && e.u.id === n),
        m = d.s * i.size,
        h = (s.soft ? 17 : 21) * a * m,
        g = p4(s.el.textContent) * h + 4 * a * m,
        _ = h * 1.16,
        v = e - s.t0,
        y = c4(Math.min(1, v / 0.9)) * 10 * a,
        b = p ? (p.l + p.r) / 2 : d.x + (s.me ? -1 : 1) * (d.half + 12 * a + g / 2),
        x = p ? p.T - 7 * a - _ / 2 - y : d.y - 30 * a - y,
        S = {
          u: a,
          w: c?.w ?? innerWidth,
          h: c?.h ?? innerHeight,
          own: n
        };
      if ((s.set || !n4(s, b, x, g, _, [...l, ...u], S, t)) && !n4(s, b, x, g, _, l, S, t)) {
        f();
        continue;
      }
      (l.push({
          l: s.X - g / 2,
          r: s.X + g / 2,
          t: s.Y - _ / 2,
          b: s.Y + _ / 2
        }),
        (s.el.style.transform = `translate(${s.X.toFixed(1)}px,${s.Y.toFixed(1)}px) translate(-50%,-50%) scale(${((v < 0.08 ? 0.8 + (v / 0.08) * 0.2 : 1) * m).toFixed(3)})`),
        s.leap && (s.moved = e));
      let C = (
        Math.min(1, (s.tl + s.hold + s.fade - e) / s.fade) * Math.min(1, (e - s.moved) / 0.14)
      ).toFixed(2);
      C !== s.last && ((s.last = C), (s.el.style.opacity = C));
    }
  }

  function l(e) {
    for (let t of n)
      if (t.lane === e && t.r) {
        for (let r of n)
          if (
            !r.word &&
            r.r &&
            r.lane !== e &&
            r.lane.born <= e.born &&
            +r.last > 0.15 &&
            Math.min(t.r, r.r) > Math.max(t.l, r.l) + 2 &&
            Math.min(t.b, r.b) > Math.max(t.t, r.t) + 2
          )
            return !0;
      }
    return !1;
  }
  return {
    get count() {
      return n.length;
    },
    get words() {
      return n.some((e) => e.word);
    },
    options(e) {
      i = e;
    },
    add(
      e,
      t, {
        text: r,
        value: i = 0,
        crit: o = !1,
        small: c = !1,
        word: l = !1,
        soft: u = !1,
        key: d = null,
        wall: f,
      },
    ) {
      let p = s(e, l ? `ord` : t);
      if (d)
        for (let e = n.length - 1; e >= 0; e--) {
          let r = n[e];
          if (!(r.lane !== p || r.key !== d || f - r.tl > a4 || f - r.t0 > o4)) {
            ((r.tl = f),
              (r.bump = f),
              o &&
              !r.crit &&
              ((r.crit = !0),
                (r.small = !1),
                (r.size = 45),
                (r.hold = 0.95),
                (r.el.className = `ft ${t} krit`)),
              i &&
              ((r.value += i),
                (r.el.textContent = (t === `inn` ? `−` : t === `hel` ? `+` : ``) + pl(r.value))));
            return;
          }
        }
      let m = a();
      (Object.assign(m, {
          lane: p,
          key: d,
          value: i,
          crit: o,
          small: c,
          word: l,
          t0: f,
          tl: f,
          bump: -9,
          hold: o ? 0.95 : c ? 0.62 : 0.8,
          fade: o ? 0.4 : 0.3,
          size: o ? 45 : l || c ? 22 : 31,
          off: null,
          last: ``,
          set: !1,
          ox: 0,
          oy: 0,
          moved: -9,
          soft: u,
          me: t === `inn`,
          l: 0,
          r: 0,
        }),
        p.n || (p.born = f),
        p.n++,
        p.made++,
        (m.el.className = `ft ${t}${o ? ` krit` : ``}${c ? ` liten` : ``}${l ? ` ord` : ``}${u ? ` svak` : ``}`),
        (m.el.textContent = r ?? (t === `inn` ? `−` : t === `hel` ? `+` : ``) + pl(i)),
        n.push(m));
    },
    update(e, a, s, u, d, f, p) {
      let m = 1 - Math.exp(-a / 0.045),
        h = 1 - Math.exp(-a / 0.14);
      for (let e of r.values())((e.floor = -1 / 0), (e.count = 0), (e.idle = e.n ? 0 : e.idle + a));
      for (let r = n.length - 1; r >= 0; r--) {
        let a = n[r],
          c = a.lane,
          p = e - a.t0,
          g = a.tl + a.hold + a.fade - e;
        if ((++c.count > (a.word ? 2 : i4) && (a.tl = Math.min(a.tl, e - a.hold)), g <= 0)) {
          t.push(o(r));
          continue;
        }
        if (a.word) continue;
        let _ = s(c.unitId);
        if (!_) {
          ((a.el.style.opacity = 0), (a.last = ``));
          continue;
        }
        if (c.at !== e) {
          let t = c.at < 0 || c.idle > 0.3 || e - c.at > 0.5;
          c.at = e;
          let r = 0,
            a = 0;
          if (!_.me)
            for (let e of d)
              e.on &&
              e.u.id === c.unitId &&
              ((r = e.hw + (e.sel ? 20 : 2) * u), (a = e.sel && e.fri ? 34 * u : 0));
          let o = (e) => Math.max(_.half, r + (e > 0 ? a : 0)) + 12 * u,
            s = 96 * u;
          for (let e of n) e.lane === c && (s = Math.max(s, u4(e, u * _.s * i.size)));
          let p = (e, t = 0, r = !0) => {
              let i = _.x + e * (o(e) + t * u),
                a = i + e * s,
                l = Math.min(i, a),
                p = Math.max(i, a),
                m = c.dir < 0 ? _.y - 130 * u : _.y,
                h = m + 130 * u,
                g = 0;
              for (let e of d)
                e.on &&
                (g +=
                  Math.max(0, Math.min(p, e.r) - Math.max(l, e.l)) *
                  Math.max(0, Math.min(h, e.b) - Math.max(m, e.t)));
              if (f)
                for (let e of f)
                  e.on !== !1 &&
                  (g +=
                    2 *
                    Math.max(0, Math.min(p, e.r) - Math.max(l, e.l)) *
                    Math.max(0, Math.min(h, e.b) - Math.max(m, e.t)));
              if (r)
                for (let e of n)
                  !e.word &&
                  e.lane !== c &&
                  e.r &&
                  +e.last > 0.15 &&
                  (g +=
                    3 *
                    Math.max(0, Math.min(p, e.r + 6 * u) - Math.max(l, e.l - 6 * u)) *
                    Math.max(0, Math.min(h, e.b) - Math.max(m, e.t)));
              return g / (u * u);
            },
            g = c.seen !== c.made || l(c);
          if (
            ((c.seen = c.made),
              t && c.kind === `ut` && (c.side = p(1) <= p(-1) + 400 ? 1 : -1),
              t && (c.out = 0),
              t || g || p(c.side, c.out, !1) > 120 || (c.out && p(c.side) < 20))
          ) {
            let e = 1 / 0;
            for (let t of s4) {
              let n = p(c.side, t) + t;
              n < e - 1 && ((e = n), (c.out = t));
            }
          }
          let v = c.out * u;
          ((c.push = t ? v : c.push + (v - c.push) * h),
            (c.x = _.x + c.side * (o(c.side) + c.push)),
            (c.y = _.y),
            (c.s = _.s * i.size));
          let y = 0;
          if (f) {
            for (let e of f)
              if (e.on) {
                let t = c.side > 0 ? c.x : c.x - 130 * u,
                  n = c.y - (c.dir > 0 ? 22 : 130) * u,
                  r = c.y + (c.dir > 0 ? 130 : 22) * u;
                if (t + 130 * u > e.l && t < e.r && r > e.t && n < e.b) {
                  let t = e.b - n + 4 * u,
                    i = r - e.t + 4 * u;
                  y = t < i ? t : -i;
                }
              }
          }
          ((c.dodge = t ? y : c.dodge + (y - c.dodge) * m), (c.y += c.dodge));
        }
        let v = Math.max(c4(Math.min(1, p / 1.1)) * (c.dir > 0 ? 74 : 54), c.floor + l4(a));
        if (((c.floor = v + l4(a)), a.off === null)) {
          a.off = v;
          for (let e = r - 1; e >= 0; e--) {
            let t = n[e];
            if (t.lane === c && t.off !== null) {
              a.off = Math.min(v, t.off - l4(a) - l4(t));
              break;
            }
          }
        } else a.off += (v - a.off) * m;
        let y = e - a.bump,
          b =
          (a.crit ?
            p < 0.08 ?
            0.7 + (p / 0.08) * 0.95 :
            p < 0.22 ?
            1.65 - ((p - 0.08) / 0.14) * 0.65 :
            1 :
            p < 0.07 ?
            0.75 + (p / 0.07) * 0.4 :
            p < 0.16 ?
            1.15 - ((p - 0.07) / 0.09) * 0.15 :
            1) * (y < 0.16 ? 1.22 - (y / 0.16) * 0.22 : 1);
        a.el.style.transform = `translate(${c.x.toFixed(1)}px,${(c.y + c.dir * a.off * u * c.s).toFixed(1)}px) translate(${c.side > 0 ? `0` : `-100%`},-50%) scale(${(b * c.s).toFixed(3)})`;
        {
          let e = u4(a, u * c.s),
            t = (a.size * u * c.s) / 2,
            n = c.y + c.dir * a.off * u * c.s;
          ((a.l = c.side > 0 ? c.x : c.x - e), (a.r = a.l + e), (a.t = n - t), (a.b = n + t));
        }
        let x = Math.min(1, g / a.fade).toFixed(2);
        x !== a.last && ((a.last = x), (a.el.style.opacity = x));
      }
      this.words && c(e, a, s, u, d, f, p);
    },
    event(e, t, n, r) {
      let a = e.src === t,
        o = e.dst === t;
      if (
        (!a && !o) ||
        (e.type === `heal` ? !i.heal || (e.dot && !i.dots) : (o && !i.taken) || (e.dot && !i.dots))
      )
        return;
      let s = $[e.ability],
        c = o ? `inn` : `ut`,
        l = (t, r = !0) => this.add(e.dst, c, {
          text: t,
          word: !0,
          soft: r,
          key: t,
          wall: n
        });
      switch (e.type) {
        case `damage`: {
          let t = !!(s?.channel || s?.ticks),
            i = !e.crit &&
            (e.dot || e.ability === `auto` || e.amount < 0.025 * (r.units.get(e.dst)?.hpMax ?? 1e4));
          this.add(e.dst, c, {
            value: e.amount,
            crit: e.crit,
            small: i,
            key: t ? e.ability : i ? `smaa` : null,
            wall: n,
          });
          break;
        }
        case `heal`:
          if (e.amount > 0) {
            let t = !e.crit && !!e.dot;
            this.add(e.dst, `hel`, {
              value: e.amount,
              crit: e.crit,
              small: t,
              key: t ? `smaa` : null,
              wall: n,
            });
          }
          break;
        case `absorb`:
          l(Q(`Absorbert`, `Absorbed`));
          break;
        case `miss`:
        case `dodge`:
          (e.reason !== `immune` || e.by !== `dr`) && l(sf(e), !1);
          break;
        case `parry`:
          l(Q(`Parert`, `Parried`), !1);
          break;
        case `block`:
          l(Q(`Blokkert`, `Blocked`));
      }
    },
  };
};
var h4 = 138;
var g4 = 35;
var _4 = 44;
var e3 = 43;
var t3 = 21;
var n3 = 6;
var r3 = 128;
var i3 = 112;
var a3 = 13;
function o3(e, {
  sim: t,
  player: n,
  viewOf: r
}) {
  let i = [],
    a = t.units.size,
    o = new Map(),
    s = 1,
    c = {
      size: 1,
      friends: !0,
      cast: !0
    };
  for (let r of t.units.values()) {
    if (r === n) continue;
    let a = r.team !== n.team,
      o = Y(`span.ns-n`, {
        text: r.name
      }),
      s = Y(`i.fyll`),
      c = Y(`i.tap`),
      l = Y(`i.ns-stilk`),
      u = {
        u: r,
        foe: a,
        i: i.length,
        g: 1,
        dy: null,
        op: 0,
        x: 0,
        y: 0,
        s: 1,
        d: 0,
        on: !1,
        free: !0,
        losAt: Math.random() * 0.1,
        sel: !1,
        ox: 0,
        oy: 0,
        sx: 0,
        sy: 0,
        qx: 0,
        qy: 0,
        ex: 0,
        ey: 0,
        vx: 0,
        vy: 0,
        X: 0,
        Y: 0,
        up: g4,
        dn: 0,
        hw: 0,
        z: -1,
        l: 0,
        r: 0,
        t: 0,
        b: 0,
        R: 0,
        T: 0,
        B: 0,
        fresh: !0,
      };
    ((u.row = cy({
        max: 3,
        only: (e) => ey(e) > 0 || (u.sel && a && (e.src === n.id || !af[e.id].harmful)),
      })),
      (u.bar = fy(`.ns-kl`)));
    let d = (u.el = Y(
      `div.ns.${a ? `fiende` : `venn`}`,
      null,
      l,
      u.row.el,
      Y(
        `div.ns-navn`,
        null,
        a && t.list.filter((e) => e.team !== n.team).length > 1 ?
        Y(`b.ns-nr`, {
          text: String(t.list.filter((e) => e.team !== n.team).indexOf(r) + 1)
        }) :
        null,
        o,
      ),
      Y(`div.ns-hp`, null, c, s),
      u.bar.el,
    ));
    (a &&
      ((u.fri = Y(`div.ns-fri`, null, Y(`i`), (u.friT = Y(`b`)))),
        fc(u.fri.firstChild, sl(`brytfri`)),
        d.append(u.fri)),
      (u.fill = s),
      (u.ghost = c),
      (u.stem = l),
      (o.style.color = ul(r.klass)),
      pu(d, 0),
      pu(l, 0),
      J(d, !1),
      e.append(d),
      i.push(u));
  }
  let l = (e, t) => {
    let n = e.i < t.i ? e.i * a + t.i : t.i * a + e.i,
      r = o.get(n);
    return (r || o.set(n, (r = {
      axis: 0,
      top: null,
      side: 0
    })), r);
  };

  function u(e, t) {
    let n = l(e, t),
      r = t.X - e.X,
      i = e.hw + t.hw + n3 * s - Math.abs(r),
      a = Math.min(e.Y + e.dn - (t.Y - t.up), t.Y + t.dn - (e.Y - e.up)) + n3 * s;
    if (i <= 0 || a <= 0) {
      (i < -30 * s || a < -30 * s) && ((n.axis = 0), (n.top = null), (n.side = 0));
      return;
    }
    let o = !n.top || Math.abs(e.y - t.y) > 20 * s ? (e.y < t.y ? e : t) : n.top,
      c = o === e ? t : e,
      u = e.hw + t.hw + n3 * s - Math.abs(t.x - e.x),
      d = o.y + o.dn - (c.y - c.up) + n3 * s;
    if (
      ((n.axis =
          (u > r3 * 0.95 * s ? 999 * s : u) * (n.axis === 1 ? 0.75 : 1) < d * (n.axis === 2 ? 0.75 : 1) ?
          1 :
          2),
        (n.top = o),
        n.axis === 1)
    ) {
      let i = t.x - e.x;
      (!n.side || (Math.abs(i) > 24 * s && Math.sign(i) !== n.side)) && (n.side = Math.sign(i) || 1);
      let a = +!e.sel,
        o = +!t.sel,
        c = a + o || 1,
        l = e.hw + t.hw + n3 * s - r * n.side;
      ((e.X -= (n.side * l * a) / c), (t.X += (n.side * l * o) / c));
    } else o.Y -= Math.max(0, o.Y + o.dn - (c.Y - c.up) + n3 * s);
  }

  function d(e, t) {
    let n = e.fri && !e.fri.hidden ? s * e.s : 0,
      r = Math.max(e.dn, 9 * n),
      i = Math.min(e.X + e.hw + 42 * n - t.l, t.r - (e.X - e.hw)),
      a = Math.min(e.Y + r - t.t, t.b - (e.Y - e.up));
    i <= 0 ||
      a <= 0 ||
      (t.top || a < i ?
        t.top || e.Y - e.up > (t.t + t.b) / 2 - 30 * s ?
        (e.Y += t.b - (e.Y - e.up)) :
        (e.Y -= e.Y + r - t.t) :
        (e.X += e.X < (t.l + t.r) / 2 ? -i : i));
  }
  let f = [],
    p = (e, t) => t.d - e.d;
  return {
    list: i,
    options(e) {
      c = e;
      for (let t of i) e.cast || t.bar.clear();
    },
    stop(e, t, n) {
      i.find((t) => t.u.id === e)?.bar.stop(t, n);
    },
    update({
      project: e,
      cam: a,
      now: o,
      wall: l,
      dt: m,
      u: h,
      w: g,
      hgt: _,
      blocks: v,
      hard: y,
      target: b,
    }) {
      s = h;
      let x = 1 - Math.exp(-m / 0.22),
        S = e.out;
      f.length = 0;
      for (let u of i) {
        let i = u.u,
          d = r?.(i.id),
          p = d?.socket?.(`overhead`),
          h = i.height * (i.dead ? 0.35 : 1) + 0.22;
        if (p) {
          let e = d.root.position.y,
            t = p.matrixWorld.elements[13];
          t - e > 0.15 && (h = t - e);
        }
        u.dy = u.dy === null ? h : u.dy + (h - u.dy) * x;
        let y = e(i.view.x, i.view.y + u.dy, i.view.z),
          C = (u.d = S.d);
        if (((u.x = S.x), (u.y = S.y - 7 * s), (u.sel = n.targetId === i.id), l - u.losAt > 0.08)) {
          u.losAt = l;
          let e = i.view.y + i.height * 0.92;
          u.free = ii(a.x, a.y, a.z, i.view.x, e, i.view.z);
        }
        let w =
          y &&
          !i.dead &&
          (u.foe || c.friends) &&
          u.free &&
          C < 58 &&
          S.x > -80 &&
          S.x < g + 80 &&
          S.y > -20 &&
          S.y < _ &&
          t.canSee(n.id, i.id) &&
          !(t.phase === `prep` && u.foe),
          T =
          w &&
          v.some(
            (e) =>
            u.x + u.sx + u.hw > e.l &&
            u.x + u.sx - u.hw < e.r &&
            u.y + u.sy > e.t &&
            u.y + u.sy - u.up < e.b,
          ),
          E = !w || T ? 0 : u.sel ? 1 : 0.88;
        ((u.op += (E - u.op) * (1 - Math.exp(-m / (w ? 0.07 : 0.05)))),
          Math.abs(u.op - E) < 0.015 && (u.op = E));
        let D = u.op > 0.01;
        if ((D !== u.on && ((u.on = D), J(u.el, D), (u.fresh = !0)), !D)) {
          u.hw = h4 * 0.5 * s;
          continue;
        }
        (f.push(u), pu(u.el, u.op));
        let O = Math.max(0.74, Math.min(1.04, 1.14 - C * 0.011)) * (u.sel ? 1.12 : 0.94) * c.size;
        u.s += (O - u.s) * (u.fresh ? 1 : 1 - Math.exp(-m / 0.09));
        let k = i.hp / i.hpMax;
        ((u.g = k > u.g ? k : Math.max(k, u.g - Math.max(0.2, (u.g - k) * 4) * m)),
          fu(u.fill, k),
          fu(u.ghost, u.g),
          X(u.el, `valgt`, u.sel),
          X(u.el, `svak`, k < 0.25),
          u.row.update(i, o, u.sel));
        {
          let e = !1;
          for (let t of i.auras) af[t.id].big === `angrep` && (e = !0);
          X(u.el, `raser`, e);
        }
        if (u.fri) {
          let e = u.sel && b?.free && !b.free.ready ? b.free : null;
          (J(u.fri, e), e && q(u.friT, String(Math.ceil(e.left))));
        }
        c.cast && u.bar.update(i, o, l);
        let A = u.fresh ? 1 : 1 - Math.exp(-m / 0.1),
          j = s * u.s;
        ((u.hw = h4 * 0.5 * j),
          (u.up += (j * ((u.sel ? _4 : g4) + (u.row.st.n ? e3 : 0)) - u.up) * A),
          (u.dn += (j * (u.bar.st.on ? t3 : 0) - u.dn) * A));
      }
      for (let e of f)((e.X = e.x), (e.Y = e.y));
      for (let e = 0; e < 6; e++) {
        for (let e = 1; e < f.length; e++)
          for (let t = 0; t < e; t++) u(f[t], f[e]);
        if (y)
          for (let e of f)
            for (let t of y) t.on !== !1 && d(e, t);
      }
      f.sort(p);
      for (let e = 0; e < f.length; e++) {
        let t = f[e],
          n = r3 * s,
          r = i3 * s;
        if (
          ((t.ox = Math.max(-n, Math.min(n, t.X - t.x))),
            (t.oy = Math.max(-r, Math.min(r, t.Y - t.y))),
            t.y + t.oy - t.up < 8 * s && (t.oy = 8 * s + t.up - t.y),
            t.fresh)
        )
          ((t.ex = t.ey = t.vx = t.vy = 0), (t.fresh = !1));
        else {
          let e = 260 * s * m + 0.5,
            n = t.qx - t.ox,
            r = t.qy - t.oy;
          (Math.abs(n) > e && (t.ex += n - Math.sign(n) * e),
            Math.abs(r) > e && (t.ey += r - Math.sign(r) * e));
          let i = Math.exp(-13 * m),
            a = (t.vx + a3 * t.ex) * m;
          ((t.ex = (t.ex + a) * i),
            (t.vx = (t.vx - a3 * a) * i),
            (a = (t.vy + a3 * t.ey) * m),
            (t.ey = (t.ey + a) * i),
            (t.vy = (t.vy - a3 * a) * i));
        }
        ((t.qx = t.ox), (t.qy = t.oy), (t.sx = t.ox + t.ex), (t.sy = t.oy + t.ey));
        let i = t.x + t.sx,
          a = t.y + t.sy;
        ((t.l = i - t.hw), (t.r = i + t.hw), (t.t = a - t.up), (t.b = a + t.dn));
        {
          let e = s * t.s,
            n = t.fri && !t.fri.hidden;
          ((t.T = a - Math.max(t.up, e * ((t.sel ? _4 : g4) + (t.row.st.n ? e3 : 0)))),
            (t.R = t.r + (n ? 42 * e : 0)),
            (t.B = a + Math.max(t.dn, e * (t.bar.st.on ? t3 : n ? 9 : 0))));
        }
        t.el.style.transform = `translate(${i.toFixed(1)}px,${a.toFixed(1)}px) translate(-50%,-100%) scale(${t.s.toFixed(3)})`;
        let o = t.sel ? 99 : e + 1;
        o !== t.z && ((t.z = o), (t.el.style.zIndex = o));
        let c = Math.hypot(t.sx, t.sy),
          l = Math.min(1, Math.max(0, (c / s - 22) / 22)) * (t.dn > 4 ? 0 : 1);
        (pu(t.stem, l * 0.9),
          l > 0 &&
          ec(
            t.stem,
            `transform`,
            `rotate(${Math.atan2(t.sx, -t.sy).toFixed(2)}rad) scaleY(${(c / s / t.s / 40).toFixed(2)})`,
          ));
      }
    },
  };
};
var s3 = 82;
function c3({
  sim: e,
  player: t,
  root: n
}) {
  let r = Y(`canvas.mk-lerret`),
    i = r.getContext(`2d`),
    a = Y(
      `div.mk`,
      null,
      Y(`div.mk-hull`, {
        style: {
          'background-image': `url(${rs}${mi[li].map})`
        }
      }, r),
      Y(`div.mk-navn`, {
        text: mi[li].name
      }),
    ),
    o = -1,
    s = 0;
  return {
    el: a,
    update(a, c) {
      if (a - o < 0.033) return;
      o = a;
      let l = Math.round(180 * n.st.u * devicePixelRatio);
      l !== s && (r.width = r.height = s = l);
      let u = s / s3,
        d = (e) => (e + s3 / 2) * u,
        f = s / 180;
      i.clearRect(0, 0, s, s);
      for (let t of e.zones) {
        (i.beginPath(), i.arc(d(t.pos.x), d(t.pos.z), t.radius * u, 0, 7));
        let e = $[t.ability].tickHeal;
        ((i.fillStyle = e ? `rgba(120,230,110,.32)` : `rgba(255,110,40,.38)`), i.fill());
      }
      let p = t.view,
        m = d(p.x),
        h = d(p.z),
        g = Math.sin(c),
        _ = Math.cos(c),
        v = i.createRadialGradient(m, h, 0, m, h, 46 * f);
      (v.addColorStop(0, `rgba(255,236,180,.5)`),
        v.addColorStop(1, `rgba(255,236,180,0)`),
        (i.fillStyle = v),
        i.beginPath(),
        i.moveTo(m, h));
      let y = Math.atan2(_, g);
      (i.arc(m, h, 46 * f, y - 0.55, y + 0.55), i.fill());
      for (let n of e.list ?? e.units.values()) {
        if (
          n === t ||
          (n.team !== t.team && !e.canSee(t.id, n.id)) ||
          (n.team !== t.team && e.phase === `prep`)
        )
          continue;
        let r = d(n.view.x),
          a = d(n.view.z),
          o = 5.4 * f;
        if (n.dead) {
          ((i.strokeStyle = `rgba(20,12,8,.9)`), (i.lineWidth = 3.4 * f));
          let e = 3.4 * f,
            t = () => {
              (i.beginPath(),
                i.moveTo(r - e, a - e),
                i.lineTo(r + e, a + e),
                i.moveTo(r + e, a - e),
                i.lineTo(r - e, a + e),
                i.stroke());
            };
          (t(), (i.strokeStyle = gu[n.team].color), (i.lineWidth = 1.6 * f), t());
        } else
          (i.beginPath(),
            i.arc(r, a, o, 0, 7),
            (i.fillStyle = gu[n.team].color),
            i.fill(),
            (i.lineWidth = 1.6 * f),
            (i.strokeStyle = `#140c07`),
            i.stroke(),
            t.targetId === n.id &&
            (i.beginPath(),
              i.arc(r, a, o + 2.6 * f, 0, 7),
              (i.strokeStyle = `#ffe2a0`),
              (i.lineWidth = 1.7 * f),
              i.stroke()));
      }
      if (!t.dead) {
        (i.save(), i.translate(m, h), i.rotate(Math.PI - p.yaw));
        let e = 7.4 * f;
        (i.beginPath(),
          i.moveTo(0, -e * 1.15),
          i.lineTo(e * 0.82, e * 0.85),
          i.lineTo(0, e * 0.42),
          i.lineTo(-e * 0.82, e * 0.85),
          i.closePath(),
          (i.fillStyle = `#fff3cf`),
          (i.strokeStyle = `#1a0f08`),
          (i.lineWidth = 2 * f),
          (i.lineJoin = `round`),
          i.stroke(),
          i.fill(),
          i.restore());
      }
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
var m6 = [{
      at: a6.furyStart,
      title: Q(`Skaden øker`, `Damage is rising`),
      sub: Q(`Alle gjør mer og mer skade fra nå av`, `Everyone deals more and more damage from now on`),
      tone: `gull`,
    },
    {
      at: a6.doomStart,
      title: Q(`Arenaen svir!`, `The arena burns!`),
      sub: Q(
        `Alle brenner, og det blir stadig verre`,
        `Everyone is burning, and it keeps getting worse`,
      ),
      tone: `rod`,
    },
  ];
var h6 = 3;
function g6({
  sim: e,
  note: t,
  say: n,
  free: r,
  onDoom: i
}) {
  let a = (e) => {
      let n = Y(`b`),
        r = Y(`span.vmk.` + e, {
          hidden: !0
        }, n);
      return (t.append(r), {
        el: r,
        t: n
      });
    },
    o = a(`helb`),
    s = a(`skade`),
    c = a(`svir`),
    l = 0,
    u = [];
  return {
    again(e) {
      e && !u.includes(e) && u.push(e);
    },
    update(a) {
      let d = a ? 0 : (e.fightTime ?? 0),
        f = e.phase === `fight`,
        p = Math.round(e.dampening * 100),
        m = Math.round(e.fury * 100);
      (J(o.el, !a && p > 0),
        p > 0 &&
        q(
          o.t,
          p >= 100 ? Q(`Ingen helbredelse`, `No healing`) : Q(`Helbredelse −${p} %`, `Healing −${p}%`),
        ),
        J(s.el, !a && d > a6.furyStart),
        m >= 0 && q(s.t, Q(`Skade +${m} %`, `Damage +${m}%`)));
      let h = !a && d > a6.doomStart;
      if ((J(c.el, h), h && q(c.t, Q(`Arenaen svir`, `Arena burning`)), X(t, `svir`, h), f))
        for (let e of m6)
          l <= e.at &&
          d > e.at &&
          (d - e.at < h6 && u.push(e), e.at === a6.doomStart && d - e.at < h6 && i?.());
      if (((l = d), !f)) u.length = 0;
      else if (u.length && r()) {
        let e = u.shift();
        n(e.title, e.sub, e.tone, 2600, e);
      }
    },
  };
};
var _6 = (e) =>
  e === `auto` ?
  gd.name :
  e === `arena` ?
  Q(`Arenaen`, `The arena`) :
  ($[e]?.name ?? af[e]?.name ?? Q(`Skade`, `Damage`));
var eb = (e) => (e === `arena` ? `dod` : e === `auto` ? `auto` : (af[e]?.icon ?? e));
function tb({
  sim: e,
  player: t,
  recap: n
}) {
  let r = e.units.get(n.killer),
    i = new Map();
  for (let e of n.hits) {
    let t = i.get(e.ability) ?? {
      id: e.ability,
      n: 0,
      times: 0
    };
    ((t.n += e.amount), t.times++, i.set(e.ability, t));
  }
  let a = [...i.values()]
    .filter((e) => e.n > 0)
    .sort((e, t) => t.n - e.n)
    .slice(0, 3),
    o = n.hits.at(-1)?.ago ?? 0,
    s = Math.max(...n.hits.map((e) => e.ago), 0),
    c = Math.max(1, Math.round(s - Math.min(o, s))),
    l = n.unused.filter((e) => !e.blocked).slice(0, 2),
    u = n.unused.filter((e) => e.blocked).slice(0, 2),
    d = (e) => {
      let t = Y(`i`);
      return ((t.style.backgroundImage = `url(${sl(e)})`), t);
    },
    f = (e) => e.map((e) => $[e.ability].name).join(Q(` og `, ` and `)),
    p = n.control[0] && $[n.control[0].ability]?.name,
    m =
    n.ability === `arena` && !n.damage ?
    [
      Y(`span`, {
        text: Q(
          `Arenaen svir alle når kampen drar ut. Skjold hjelper ikke.`,
          `The arena burns everyone when a match runs long. Shields don’t help.`,
        ),
      }),
    ] :
    l.length ?
    [
      l.map((e) => d(e.ability)),
      Y(
        `span`,
        null,
        Y(`b`, {
          text: f(l)
        }),
        Q(
          ` var ${l.length > 1 ? `klare` : `klar`} og kunne reddet deg.`,
          ` ${l.length > 1 ? `were` : `was`} ready and could have saved you.`,
        ),
      ),
    ] :
    u.length ?
    [
      u.map((e) => d(e.ability)),
      Y(
        `span`,
        null,
        Y(`b`, {
          text: f(u)
        }),
        Q(
          ` var ${u.length > 1 ? `klare` : `klar`}, men du var satt ut av spill${p ? ` av ` + p : ``}. Bruk ${u.length > 1 ? `dem` : `den`} før det skjer.`,
          ` ${u.length > 1 ? `were` : `was`} ready, but ${p ? p + ` had you locked down` : `you were locked down`}. Use ${u.length > 1 ? `them` : `it`} before that happens.`,
        ),
      ),
    ] :
    [
      Y(`span`, {
        text: Q(
          `Du hadde ingen svar igjen. Prøv å spare ett til slutten.`,
          `You had no answers left. Try to save one for the end.`,
        ),
      }),
    ],
    h = r && r !== t ? r.name : Q(`Fienden`, `The enemy`);
  return Y(
    `div.dk.panel`,
    null,
    Y(
      `div.dk-v`,
      null,
      Y(
        `h3`,
        null,
        n.ability === `arena` ?
        Q(`Arenaen tok deg`, `The arena got you`) :
        Q(`${h} tok deg`, `${h} got you`),
        n.damage > 0 &&
        Y(`small`, {
          text: Q(`${pl(n.damage)} skade på ${c} s`, `${pl(n.damage)} damage in ${c} s`)
        }),
      ),
      Y(
        `div.dk-rad`,
        null,
        a.map((e) => {
          let t = Y(`i`);
          return (
            (t.style.backgroundImage = `url(${es(eb(e.id))})`),
            Y(
              `div.dk-t`,
              null,
              t,
              Y(
                `div`,
                null,
                Y(`b`, {
                  text: _6(e.id) + (e.times > 1 ? ` ×${e.times}` : ``)
                }),
                Y(`span`, {
                  text: pl(e.n)
                }),
              ),
            )
          );
        }),
      ),
    ),
    Y(`p`, null, ...m.flat()),
  );
};
var nb = () => !!globalThis.document?.documentElement.dataset.kamp;
function rb({
  kode: e,
  foe: t,
  level: n
}) {
  if (e)
    return t ?
      Q(
        `Slo akkurat ${t} i World of Claudecraft. Hvem er neste?`,
        `Just beat ${t} in World of Claudecraft. Who's next?`,
      ) :
      Q(
        `Slo akkurat en ekte spiller i World of Claudecraft. Hvem er neste?`,
        `Just beat a real player in World of Claudecraft. Who's next?`,
      );
  let r = id[n]?.level >= 2 ? id[n].name : null;
  return r ?
    Q(
      `Vant akkurat på ${r} i World of Claudecraft. Hvem tør å møte meg?`,
      `Just won on ${r} in World of Claudecraft. Who wants to fight me?`,
    ) :
    Q(
      `Vant akkurat i World of Claudecraft. Hvem tør å møte meg?`,
      `Just won in World of Claudecraft. Who wants to fight me?`,
    );
};
var ib = (e, t = location.origin) =>
  `https://x.com/intent/post?text=${encodeURIComponent(rb(e))}&url=${encodeURIComponent(`${t}/v/${e.kode ?? e.klass}`)}`;
var gb = null;
var i8 = (e) =>
  `claudecraft-` +
  (e
    .map((e) =>
      String(e)
      .toLowerCase()
      .replace(/ø/g, `o`)
      .replace(/æ/g, `ae`)
      .normalize(`NFKD`)
      .replace(/\p{M}/gu, ``)
      .replace(/[^a-z0-9]+/g, `-`)
      .replace(/^-|-$/g, ``),
    )
    .filter(Boolean)
    .join(`-vs-`) || `arena`) +
  `.mp4`;
var _8 = () => !!gb?.ready;
async function ex() {
  try {
    let e = gb,
      t = await e?.save();
    if (!t) return !1;
    let n = URL.createObjectURL(t),
      r = document.createElement(`a`);
    return (
      (r.href = n),
      (r.download = i8(e.names)),
      r.click(),
      setTimeout(() => URL.revokeObjectURL(n), 6e4),
      !0
    );
  } catch (e) {
    return (console.warn(`Klippet kunne ikke lagres`, e), !1);
  }
};
var {
  hasPanel: tx,
  openPanel: nx,
  panelOpen: rx
} = _c;
var {
  hasPanel: tx,
  openPanel: nx,
  panelOpen: rx
} = _c;
var {
  hasPanel: tx,
  openPanel: nx,
  panelOpen: rx
} = _c;
var ix = Q(`Lagre klippet`, `Save clip`);
var ax = 2500;
var ox = 1700;
function sx({
  root: e,
  sim: t,
  player: n,
  ev: r,
  recap: i = null,
  online: a = null,
  wait: o = ax,
  onBoard: s,
  onRematch: c,
  onMenu: l,
}) {
  let u = r.winner === n.team,
    d = r.winner == null,
    f = [...t.units.values()],
    p = r.stats,
    m = [
      [Q(`Skade`, `Damage`), `damage`],
      [Q(`Helbredelse`, `Healing`), `healing`],
      [Q(`Tatt imot`, `Taken`), `taken`],
      [Q(`Avbrudd`, `Interrupts`), `interrupts`],
      [Q(`Kontroll`, `Control`), `control`, (e) => sd(Math.round(e * 10) / 10) + `\xA0s`],
      [Q(`Drap`, `Kills`), `kills`],
    ].filter(([, e]) => f.some((t) => p[t.id][e] > 0)),
    h = Object.fromEntries(m.map(([, e]) => [e, Math.max(...f.map((t) => p[t.id][e] ?? 0))])),
    g = (e, [, t, n = pl]) => {
      let r = e[t] ?? 0;
      return Y(`td.tall` + (r ? (r === h[t] && t !== `taken` ? `.topp` : ``) : `.null`), {
        text: r ? n(r) : `–`,
      });
    },
    _ = (e) => {
      let t = Y(`div.rs-p`),
        r = Y(`b`, {
          text: e.name
        });
      return (
        (t.style.backgroundImage = `url(${e.portrait ?? il(e.klass)})`),
        (r.style.color = ul(e.klass)),
        Y(
          `tr` + (e === n ? `.meg` : ``) + (e.dead ? `.dod` : ``),
          null,
          Y(
            `td.hvem`,
            null,
            Y(
              `div`,
              null,
              t,
              r,
              e === n && dl.all.title && Y(`small`, {
                text: dl.all.title
              }),
              e.dead && Y(`small`, {
                text: Q(`Falt`, `Fallen`)
              }),
            ),
          ),
          m.map((t) => g(p[e.id], t)),
        )
      );
    },
    v = (e) =>
    Y(
      `tbody.lag` + e,
      null,
      Y(`tr.lagrad`, null, Y(`th`, {
        colspan: m.length + 1,
        text: gu[e].name
      })),
      f
      .filter((t) => t.team === e)
      .sort((e, t) => p[t.id].damage + p[t.id].healing - p[e.id].damage - p[e.id].healing)
      .map(_),
    ),
    y = !1,
    b = 0,
    x = () => {
      if (!y) {
        if (a) {
          let e = a.offer();
          e.wait || e.run();
        } else((y = !0), c());
      }
    },
    S = () => {
      y || ((y = !0), l());
    },
    {
      line: C = null,
      offer: w = null,
      again: T = null
    } = ac?.(r) ?? {},
    E = Y(
      `div.rs-topp`,
      null,
      Y(`h1`, {
        text: d ? Q(`Uavgjort`, `Draw`) : u ? Q(`Seier`, `Victory`) : Q(`Tap`, `Defeat`)
      }),
      C &&
      Y(
        `p` + (C.gull ? `.gull` : ``),
        null,
        C.farge && Y(`i.rs-farge`, {
          style: {
            '--farge': C.farge
          }
        }),
        C.text,
      ),
      C?.stor && Y(`div.rs-stor`, null, Y(`h2`, {
        text: C.stor.tittel
      }), Y(`p`, {
        text: C.stor.text
      })),
    ),
    D = Y(`div.rs.${d ? `uavgjort` : u ? `seier` : `tap`}`, null, E),
    O = Y(`button.btn.stor`, {
      onclick: () => x()
    }, a ? `` : (T ?? Q(`Kjemp igjen`, `Fight again`))),
    k = a && Y(`p.rs-nett`, {
      role: `status`
    }),
    A = a?.on(() => j()),
    j = () => {
      let e = a.offer();
      (q(O, e.text), (O.disabled = !!e.wait), q(k, e.note), L(), F());
    },
    M = a && Y(`p.rs-rang`, {
      role: `status`,
      hidden: !0
    }),
    N = () => (!u || !nb() ? null : a ? (a.won?.() ?? null) : {
      klass: n.klass,
      level: t.difficulty
    }),
    P = Y(
      `button.btn.rs-del`, {
        type: `button`,
        hidden: !0,
        'aria-label': Q(`Del på X`, `Share on X`),
        onclick: (e) => {
          e.currentTarget.blur();
          let t = N();
          t &&
            (function(e) {
              (lf(`delt`), window.open(ib(e), `_blank`, `noopener`));
            })(t);
        },
      },
      Q(`Del på`, `Share on`),
      Y(`i`),
    ),
    F = () => {
      P.hidden = !N();
    },
    I = Y(
      `button.btn.rs-del.rs-klipp`, {
        type: `button`,
        hidden: !0,
        onclick: async (e) => {
          if ((e.currentTarget.blur(), I.disabled)) return;
          I.disabled = !0;
          let t = await ex();
          (q(ee, t ? Q(`Lagret`, `Saved`) : Q(`Gikk ikke`, `Failed`)),
            setTimeout(() => {
              ((I.disabled = !1), (I.hidden = !_8()), q(ee, ix));
            }, 1600));
        },
      },
      Y(`i`),
      Y(`span`, {
        text: ix
      }),
    ),
    ee = I.lastChild;
  a ? j() : F();

  function L() {
    let e = a.score?.(),
      t = JSON.stringify(e ?? null);
    M &&
      M.__p !== t &&
      ((M.__p = t),
        (M.hidden = !e),
        e &&
        M.replaceChildren(
          ...(e.why ?
            [Y(`small`, {
              text: e.why
            })] :
            [
              Y(`b`, {
                text: e.text
              }),
              Y(`span` + (e.delta < 0 ? `.ned` : ``), {
                text: (e.delta < 0 ? `−` : `+`) + Math.abs(e.delta),
              }),
              tx(`toppliste`) &&
              Y(`button.rs-navn`, {
                type: `button`,
                text: e.list,
                onclick: () => nx(`toppliste`)
              }),
            ].filter(Boolean)),
        ));
  }
  let R = null;

  function te() {
    if (b || y) return;
    (clearTimeout(ne), (b = performance.now()), (I.hidden = !_8()));
    let e = hs?.() ?? null;
    (D.append(
        Y(
          `div.rs-side`,
          null,
          Y(
            `div.rs-boks.panel`,
            null,
            M,
            e &&
            Y(
              `p.rs-rang`,
              null,
              Y(`b`, {
                text: `${e.rank}, ${e.rating}`
              }),
              e.delta !== 0 &&
              Y(`span` + (e.delta < 0 ? `.ned` : ``), {
                text: (e.delta < 0 ? `−` : `+`) + Math.abs(e.delta),
              }),
            ),
            Y(
              `table`,
              null,
              Y(
                `thead`,
                null,
                Y(
                  `tr`,
                  null,
                  Y(`th.rs-tid`, {
                    text: su(r.dur ?? t.fightTime ?? 0)
                  }),
                  m.map(([e]) => Y(`th`, {
                    text: e
                  })),
                ),
              ),
              v(n.team),
              v(1 - n.team),
            ),
          ),
          i && tb({
            sim: t,
            player: n,
            recap: i
          }),
          rc?.(),
          oc?.(),
          k,
          Y(
            `div.rs-knapper`,
            null,
            Y(
              `div`,
              null,
              tx(`maaler`) &&
              Y(
                `button.btn`, {
                  onclick: () => nx(`maaler`, {
                    view: `line`
                  })
                },
                Q(`Kampmåler`, `Damage meter`),
              ),
            ),
            O,
            Y(`button.btn`, {
              onclick: S
            }, Q(`Til menyen`, `Main menu`)),
            w &&
            Y(
              `button.rs-tilbud`, {
                onclick: () => {
                  y || ((y = !0), w.run());
                },
              },
              w.text,
            ),
          ),
          Y(`div.rs-deling`, null, I, P),
          (R = sv())?.el,
        ),
      ),
      D.classList.add(`tavle`),
      s?.());
  }
  let z = () => D.style.setProperty(`--u`, Math.min(e.st.u, e.st.w / ox).toFixed(4) + `px`),
    B = performance.now(),
    ne = setTimeout(te, o),
    re = (e) => {
      if (rx() || e.repeat || e.metaKey || e.ctrlKey || e.altKey || performance.now() - (b || B) < 500)
        return;
      let t = e.code === `KeyR`,
        n = b ?
        e.code === `Space` || t ?
        x :
        e.code === `Escape` ?
        S :
        null :
        t || e.code === `Escape` ?
        te :
        null;
      n && (e.preventDefault(), e.stopImmediatePropagation(), n());
    };
  z();
  let V = new ResizeObserver(z);
  return (
    V.observe(e.el),
    addEventListener(`keydown`, re, !0),
    e.el.append(D), {
      el: D,
      board: te,
      get shown() {
        return !!b;
      },
      destroy: () => {
        ((y = !0),
          R?.stop(),
          A?.(),
          clearTimeout(ne),
          V.disconnect(),
          removeEventListener(`keydown`, re, !0),
          D.remove());
      },
    }
  );
};
var cx = new Set([`stun`, `incap`, `fear`]);
var lx = new Set([`lett`, `normal`]);
var ux = (e) => {
    let t = Z.get(`hint`);
    return t === `pa` || (t !== `av` && lx.has(e));
  };
function dx({
  sim: e,
  player: t
}) {
  let n = ad[t.klass].abilities.filter((e) => !_o(t.klass, e)),
    r = n.map((e) => $[e]).find((e) => e.big === `angrep`),
    i = n.map((e) => $[e]).filter((e) => e.interrupt),
    a = !ad[t.klass].melee,
    o = (tf[t.klass] ?? []).filter((e) => e !== `brytfri` && n.includes(e)),
    s = {
      open: !1,
      hint: null
    },
    c = ad[t.klass].abilities.map((e) => $[e]).find((e) => e.target === `enemy` && e.range > 4),
    l = 1 / 0;
  return (u, d, f) => {
    if (((s.open = !1), (s.hint = null), e.phase !== `fight` || t.dead)) return s;
    let p = e.units.get(t.targetId),
      m = p && p.team !== t.team && !p.dead ? p : null,
      h = d?.control;
    m &&
      h &&
      h.left > 0.9 &&
      !d.free.ready &&
      !d.guard &&
      !m.flags.immune &&
      (s.open =
        h.kind === `stun` || (h.kind === `incap` && !af[h.id].breaks) || (a && h.kind === `root`));
    let g = (e) => (t.cooldowns[e] ?? 0) <= u,
      _ = f.control,
      v = t.hp / t.hpMax,
      y = !1;
    for (let n of e.list)
      n.team !== t.team &&
      !n.dead &&
      n.targetId === t.id &&
      e.canSee(t.id, n.id) &&
      n.auras.some((e) => af[e.id].big === `angrep`) &&
      (y = !0);
    let b =
      m?.cast &&
      m.brain?.storkast &&
      !(_ && cx.has(_.kind)) &&
      i.find((n) => g(n.id) && e.check(t, n, m, null, `gcd`) === null);
    if (b)
      s.hint = {
        key: `avbryt`,
        tone: `gull`,
        title: Q(`Avbryt nå!`, `Interrupt now!`),
        ability: b.id
      };
    else if (
      _ &&
      cx.has(_.kind) &&
      _.left > 1.2 &&
      n.includes(`brytfri`) &&
      g(`brytfri`) &&
      (v < 0.5 || (y && v < 0.8))
    )
      s.hint = {
        key: `fri`,
        tone: `gronn`,
        title: Q(`Riv deg løs`, `Break loose`),
        ability: `brytfri`
      };
    else if (!_ && !f.guard && (v < 0.42 || (y && v < 0.9))) {
      let n = o.find((n) => e.check(t, $[n], $[n].target === `enemy` ? m : t, null, `gcd`) === null);
      n &&
        (y || v < 0.35) &&
        (s.hint = {
          key: `vern`,
          tone: `bla`,
          title: y ?
            Q(`De slår til for fullt`, `They're going all in`) :
            Q(`Verg deg nå`, `Defend yourself`),
          ability: n,
        });
    }
    let x = r && g(r.id) && !(_ && cx.has(_.kind));
    return (
      x &&
      m &&
      !d.guard &&
      !m.flags.immune &&
      !(h?.kind === `incap` && af[h.id].breaks) &&
      v > 0.3 &&
      e.canSee(t.id, m.id) &&
      e.inRange(t, c, m) &&
      e.los(t, m) ?
      l === 1 / 0 && (l = u) :
      (l = 1 / 0),
      !s.hint &&
      x &&
      (s.open || u - l > 0.5) &&
      (s.hint = {
        key: `sjanse`,
        tone: `gull`,
        title: s.open ? Q(`Nå er sjansen`, `Now's your chance`) : Q(`Slå til for fullt`, `Go all in`),
        ability: r.id,
      }),
      s.hint?.key === `sjanse` && ux(e.difficulty) && (s.open = !0),
      s
    );
  };
};
function fx({
  player: e
}) {
  let t = Y(`i.raad-ik`),
    n = Y(`b`),
    r = Y(`span`),
    i = Y(`kbd`),
    a = Y(`div.raad`, null, t, Y(`div`, null, n, Y(`small`, null, r, i)));
  a.style.opacity = 0;
  let o = null,
    s = 0,
    c = null,
    l = {},
    u = () => {
      ((o = null),
        (c = a.animate([{
          opacity: getComputedStyle(a).opacity
        }, {
          opacity: 0
        }], {
          duration: 260,
          fill: `forwards`,
        })));
    };
  return {
    el: a,
    get on() {
      return !!o;
    },
    update(d, f, p) {
      let m = d?.key === `avbryt`;
      if ((m && o && o.key !== `avbryt` && (o = null), o)) {
        ((d?.key !== o.key && f - s > (o.key === `avbryt` ? 0.15 : 1.1)) || f - s > 3 || p) && u();
        return;
      }
      if (!d || p || f - (l[d.key] ?? -99) < (m ? 1.5 : 12)) return;
      ((o = d), (s = l[d.key] = f));
      let h = $[d.ability],
        g = ms(e.klass, d.ability),
        _ = g < 0 ? null : nd(`ability` + (g + 1));
      ((a.className = `raad ` + d.tone),
        fc(t, es(h.id)),
        q(n, d.title),
        q(r, h.name),
        q(i, _ ? ed(_) : ``),
        (i.hidden = !_),
        c?.cancel(),
        (c = a.animate([{
          opacity: 0
        }, {
          opacity: 1
        }], {
          duration: 110,
          easing: `ease-out`,
          fill: `forwards`,
        })));
    },
  };
};
var px = {
    stun: Q(`Lammet`, `Stunned`),
    fear: Q(`Skrekkslagen`, `Feared`),
    root: Q(`Sitter fast`, `Rooted`),
    silence: Q(`Dempet`, `Silenced`),
    disarm: Q(`Avvæpnet`, `Disarmed`),
    lock: Q(`Magien er sperret`, `Magic locked out`),
  };
var mx = {
    isfengsel: Q(`Fengslet i is`, `Frozen in ice`),
    anger: Q(`Fylt av anger`, `Full of remorse`),
    forvandling: Q(`Gjort til høne`, `Polymorphed`),
    oregrep: Q(`Fanget i øregrep`, `Held by the ear`),
  };
function hx() {
  let e = new Float64Array(16),
    t = {
      x: 0,
      y: 0,
      d: 0
    },
    n = 1,
    r = 1,
    i = (i, a, o) => {
      let s = e[3] * i + e[7] * a + e[11] * o + e[15];
      return (
        (t.d = s),
        s < 0.1 ?
        !1 :
        ((t.x = (((e[0] * i + e[4] * a + e[8] * o + e[12]) / s) * 0.5 + 0.5) * n),
          (t.y = (0.5 - ((e[1] * i + e[5] * a + e[9] * o + e[13]) / s) * 0.5) * r),
          !0)
      );
    };
  return (
    (i.out = t),
    (i.set = (t, i, a) => {
      (t.updateMatrixWorld?.(), (n = i), (r = a));
      let o = t.projectionMatrix.elements,
        s = t.matrixWorldInverse.elements;
      for (let t = 0; t < 4; t++) {
        let n = s[t * 4],
          r = s[t * 4 + 1],
          i = s[t * 4 + 2],
          a = s[t * 4 + 3];
        ((e[t * 4] = o[0] * n),
          (e[t * 4 + 1] = o[5] * r),
          (e[t * 4 + 2] = o[10] * i + o[14] * a),
          (e[t * 4 + 3] = -i));
      }
    }),
    i
  );
};
function gx(
  e, {
    sim: t,
    playerId: n,
    actions: r = {},
    camera: i = null,
    viewOf: a,
    finish: o,
    onPause: s,
    onRematch: c,
    onMenu: l,
    online: u = null,
  },
) {
  let d = hc(e, `hud`, {
      minWide: 1640
    }),
    f = tl(d, {
      corner: !0
    }),
    p = t.units.get(n),
    m = [...t.units.values()],
    h = hx(),
    g = m.filter((e) => e.team === p.team && e !== p),
    _ = m.filter((e) => e.team !== p.team),
    v = (e) => r.target?.(e.id),
    y = 0,
    b = 0,
    x = null,
    S = [`v`, `h`, `o`, `n`].map((e) => Y(`i.kant.` + e)),
    C = Y(`i.lavt`),
    w = Y(`div.verden`),
    T = Y(`div.lag-skilt`),
    E = Y(`div.lag-tall`);
  w.append(E, T);
  let D = ad[p.klass].abilities.map((e) => $[e]),
    O = D.some((e) => e.cast > 0),
    k = {
      ...my
    };
  for (let e of D) e.dr && (k[e.dr] = e.id);
  let A = (e) => r.hover?.(e),
    j = gy({
      kind: `stor`,
      tips: f,
      onHover: A,
      onPick: v,
      auras: 10,
      cast: !0,
      own: !0,
      dr: my
    }),
    M = gy({
      kind: `stor`,
      flip: !0,
      tips: f,
      onHover: A,
      auras: 10,
      cast: !0,
      free: `brukt`,
      dr: k
    }),
    N = gy({
      kind: `mini`,
      tips: f,
      onHover: A,
      onPick: v
    }),
    P = gy({
      kind: `lag`,
      flip: !0,
      tips: f,
      onHover: A,
      onPick: v,
      cast: !0,
      auras: 2,
      free: `brukt`,
      badge: `F`,
    }),
    F = g.map(() =>
      gy({
        kind: `lag`,
        tips: f,
        onHover: A,
        onPick: v,
        cast: !0,
        auras: 4,
        free: `brukt`
      }),
    ),
    I = _.map((e, t) =>
      gy({
        kind: `lag`,
        flip: !0,
        tips: f,
        onHover: A,
        onPick: v,
        cast: !0,
        auras: 2,
        free: !0,
        kicks: O,
        badge: t + 1,
      }),
    );
  (j.el.classList.add(`meg`),
    M.el.classList.add(`maal`),
    N.el.classList.add(`mam`),
    P.el.classList.add(`fokus`));
  let ee = Y(`div.mot-deg`, {
      hidden: !0
    }, Q(`Går etter deg`, `Targeting you`)),
    L = ``,
    R = _2({
      root: d,
      sim: t,
      player: p,
      tips: f,
      onUse: (e) => r.use?.(e),
      onLayout: (e, t) => {
        (d.el.style.setProperty(`--bh`, e), d.el.style.setProperty(`--sider`, t), (L = ``));
      },
    }),
    te = md.ladning.klass === p.klass,
    z = ad[p.klass].resType === `energi` ? 5 : te ? md.ladning.stacks : 0,
    B = z ?
    Y(
      `div.kombo` + (te ? `.lyn` : ``),
      null,
      Array.from({
        length: z
      }, () => Y(`i`)),
    ) :
    null,
    ne = fx({
      player: p
    }),
    re = dx({
      sim: t,
      player: p
    }),
    V = ux,
    ie = c3({
      sim: t,
      player: p,
      root: d
    }),
    H = m4(E),
    ae = o3(T, {
      sim: t,
      player: p,
      viewOf: a
    }),
    oe = [0, 1].map((e) => m.filter((t) => t.team === e).map((e) => ({
      u: e,
      el: Y(`i`)
    }))),
    se = Y(`b.st-tid`),
    ce = Y(`div.st-merknad`),
    le = Y(
      `div.st`, {
        hidden: !!t.training
      },
      Y(
        `div.st-lag`,
        null,
        oe[0].map((e) => e.el),
      ),
      se,
      Y(
        `div.st-lag.h`,
        null,
        oe[1].map((e) => e.el),
      ),
      ce,
    ),
    ue = Y(`div.vs-feil`),
    de = Y(`div.vs-stor`),
    U = Y(`small`),
    fe = Y(`b`),
    pe = Y(`div.vs-telle`),
    me = Y(`b`),
    he = Y(`small`);
  (de.append(fe, U), pe.append(he, me));
  for (let e of [ue, de, pe]) pu(e, 0);
  let ge = Y(`div.ct-ik`),
    _e = Y(`b`),
    et = Y(`span`),
    tt = Y(`i`),
    nt = Y(`div.ct-boks`, null, ge, Y(`div.ct-t`, null, _e, et), Y(`div.ct-l`, null, tt)),
    rt = Y(`div.ct`, {
      hidden: !0
    }, nt),
    it = Y(`i.ct-kant`);
  pu(it, 0);
  let at = Y(
      `div.lagrammer`,
      null,
      F.map((e) => e.el),
    ),
    W = Y(
      `div.fienderammer`,
      null,
      I.map((e) => e.el),
    );
  (d.el.prepend(
      ...S,
      C,
      it,
      w,
      ie.el,
      le,
      at,
      W,
      j.el,
      M.el,
      N.el,
      P.el,
      ee,
      R.el,
      B ?? ``,
      rt,
      ne.el,
      ue,
      de,
      pe,
    ),
    d.el.append(j.bar.el),
    d.el.append(...R.sides),
    B && d.el.classList.add(`har-poeng`));
  let ot = hl({
        meg: j.el,
        maal: M.el,
        maalmaal: N.el,
        fokus: P.el,
        lag: at,
        fiender: W,
        linje: R.el,
        side1: R.sides[0],
        side2: R.sides[1],
        kast: j.bar.el,
        poeng: B,
        klokke: le,
        kart: ie.el,
        varsel: de,
        raad: ne.el,
      },
      () => {
        L = ``;
      },
    ),
    st = -9,
    ct = (e) => {
      let t = $[e.interrupted]?.name ?? ``,
        n = uu(e.dur);
      return Q(`${t} er sperret i ${n} s`, `${t} is locked out for ${n} s`);
    };

  function lt(e) {
    (q(ue, e),
      ue.animate(
        [{
            opacity: 0,
            transform: `translate(-50%,6px)`
          },
          {
            opacity: 1,
            transform: `translate(-50%,0)`,
            offset: 0.06
          },
          {
            opacity: 1,
            transform: `translate(-50%,0)`,
            offset: 0.7
          },
          {
            opacity: 0,
            transform: `translate(-50%,-4px)`
          },
        ], {
          duration: y - st < 0.4 ? 1100 : 1350,
          fill: `forwards`
        },
      ),
      (st = y));
  }
  let ut = -9,
    dt = 0,
    ft = null;

  function pt(e, t = ``, n = `gull`, r = 1500, i = null) {
    (ft && y - ut < 1.1 && ht.again(ft),
      (ft = i),
      (ut = y),
      (dt = r / 1e3),
      pe.getAnimations().forEach((e) => e.cancel()),
      (de.className = `vs-stor ` + n),
      q(fe, e),
      q(U, t),
      de.animate(
        [{
            opacity: 0,
            transform: `translate(-50%,0) scale(1.08)`
          },
          {
            opacity: 1,
            transform: `translate(-50%,0) scale(1)`,
            offset: 110 / r,
            easing: `linear`
          },
          {
            opacity: 1,
            transform: `translate(-50%,0) scale(1)`,
            offset: r > 2e3 ? 0.86 : 0.72
          },
          {
            opacity: 0,
            transform: `translate(-50%,-10px) scale(1)`
          },
        ], {
          duration: r,
          easing: `cubic-bezier(.16,1,.3,1)`,
          fill: `forwards`
        },
      ));
  }

  function mt(e) {
    (q(me, e > 0 ? String(e) : Q(`Kjemp!`, `Fight!`)),
      q(he, e > 0 ? Q(`Portene åpner om`, `Gates open in`) : ``),
      X(pe, `start`, e <= 0),
      X(pe, `naer`, e > 0 && e <= 3),
      pe.animate([{
        opacity: 1
      }, {
        opacity: 1,
        offset: 0.8
      }, {
        opacity: +(e > 1)
      }], {
        duration: e > 0 ? 1050 : 1300,
        fill: `forwards`,
      }),
      me.animate(
        e > 0 ?
        [{
            transform: `scale(${e <= 3 ? 1.15 : 1.06})`,
            opacity: 0.2
          },
          {
            transform: `scale(1)`,
            opacity: 1
          },
        ] :
        [{
            transform: `scale(1.1)`,
            opacity: 0
          },
          {
            transform: `scale(1)`,
            opacity: 1
          },
        ], {
          duration: 110,
          easing: `ease-out`
        },
      ));
  }
  let ht = g6({
      sim: t,
      note: ce,
      say: pt,
      free: () => y - ut > dt * 0.85,
      onDoom: () => {
        (X(it, `svir`, !0),
          it.animate([{
            opacity: 0
          }, {
            opacity: 0.85,
            offset: 0.12
          }, {
            opacity: 0
          }], {
            duration: 1100,
            easing: `ease-out`,
          }));
      },
    }),
    gt = [0, 0, 0, 0],
    _t = -9;

  function en(e) {
    let n = t.units.get(e.src);
    if (!n) return;
    let r = e.amount / p.hpMax / 0.12,
      i = Math.max(0, p.hp / p.hpMax),
      a =
      Math.min(
        0.95,
        (r < 1 ? 0.05 + 0.65 * r ** 1.8 : 0.7 + 0.25 * Math.min(1, (r - 1) / 1.2)) *
        (1 + 0.5 * (1 - i) ** 1.5),
      ) * (y - _t < 0.5 ? 0.6 : 1);
    if (e.ability === `arena`) {
      for (let e = 0; e < 4; e++) gt[e] = Math.max(gt[e], 0.12);
      return;
    }
    if (n === p) {
      for (let e = 0; e < 4; e++) gt[e] = Math.max(gt[e], a * 0.6);
      return;
    }
    let o = Math.atan2(n.view.x - p.view.x, n.view.z - p.view.z) - tr,
      s = Math.cos(o),
      c = -Math.sin(o);
    ((gt[0] = Math.max(gt[0], a * Math.max(0, -c))),
      (gt[1] = Math.max(gt[1], a * Math.max(0, c))),
      (gt[2] = Math.max(gt[2], a * Math.max(0, s))),
      (gt[3] = Math.max(gt[3], a * Math.max(0, -s))));
  }
  let tn = {};

  function nn(e) {
    let n = t.units.get(e);
    !n ||
      n.team === p.team ||
      y - (tn[e] ?? -9) < 2 ||
      ((tn[e] = y),
        Z.get(`numbers`) &&
        H.add(e, `ut`, {
          text: Q(`Bryt fri brukt`, `Break Free used`),
          word: !0,
          key: `fri`,
          wall: y
        }));
  }
  let rn = (e) => d.el.dispatchEvent(new CustomEvent(`arena:` + e, {
      bubbles: !0
    })),
    an = () => {
      (c?.(), rn(`rematch`));
    },
    G = () => {
      (l?.(), rn(`menu`));
    },
    on = !1,
    K = (e) => () => {
      on || ((on = !0), o?.(), e());
    },
    sn = Y(`b`),
    cn = Y(`small`, null, Y(`kbd`), Q(`bytter venn`, `next teammate`)),
    ln = Y(
      `div.folg`, {
        hidden: !0
      },
      Y(`p`, null, Q(`Følger `, `Following `), sn, cn),
      Y(
        `div`,
        null,
        Y(`button.btn`, {
          type: `button`,
          onclick: K(an)
        }, Q(`Ny kamp`, `New match`)),
        Y(`button.btn`, {
          type: `button`,
          onclick: K(G)
        }, Q(`Til menyen`, `Main menu`)),
      ),
    ),
    un = null,
    dn = -1;
  d.el.append(ln);
  for (let e of [R.el, ...R.sides, j.el, B]) e?.classList.add(`din`);

  function fn() {
    let e = x ? null : (i?.watching ?? null),
      t = e ? g.filter((e) => !e.dead).length : 0;
    if (
      (e === un && t === dn) ||
      (!e != !un && (J(ln, !!e), X(d.el, `folger`, !!e)), (un = e), (dn = t), !e)
    )
      return;
    (q(sn, e.name), ec(sn, `color`, ul(e.klass)));
    let n = nd(`nextTarget`);
    (J(cn, t > 1 && n), n && q(cn.firstChild, ed(n)));
  }
  let pn = () => document.body.dataset.meny === `1`;

  function mn(e) {
    if (e.repeat || pn()) return;
    if (e.code === `Escape`) {
      !(r.wantsEsc ? r.wantsEsc() : p.targetId) && !x && s && (e.preventDefault(), s());
      return;
    }
    let t = /^ability(\d+)$/.exec(od(e) ?? ``);
    t && R.press(t[1] - 1);
  }
  let hn = (e) => {
    if (e.button === 0 || e.button === 2 || pn()) return;
    let t = /^ability(\d+)$/.exec(od(e) ?? ``);
    t && R.press(t[1] - 1);
  };
  (addEventListener(`keydown`, mn, !0), addEventListener(`mousedown`, hn, !0));
  let gn = `prosent`,
    _n = () => {
      ((gn = Z.get(`frames.hp`) ?? `prosent`),
        ae.options({
          size: Z.get(`plates.size`) ?? 1,
          friends: Z.get(`plates.friends`) !== !1,
          cast: Z.get(`plates.cast`) !== !1,
        }),
        H.options({
          size: Z.get(`numbersSize`) ?? 1,
          dots: Z.get(`numbersDots`) !== !1,
          taken: Z.get(`numbersIn`) !== !1,
          heal: Z.get(`numbersHeal`) !== !1,
        }));
    };
  _n();
  let er = Z.on((e) => {
      /^(frames|plates|numbers)/.test(e) && _n();
    }),
    tr = 0,
    nr = 0,
    rr = 0,
    ir = null,
    ar = 1,
    or = new Map(),
    sr = {
      x: 0,
      y: 0,
      z: 0
    };

  function cr(e) {
    let r = or.get(e);
    if (
      (r || or.set(e, (r = {
          t: -1,
          ok: !1,
          me: e === n,
          x: 0,
          y: 0,
          half: 0,
          s: 1,
          top: 0,
          foot: 0
        })),
        r.t !== y)
    ) {
      r.t = y;
      let n = t.units.get(e),
        i = n.view;
      if (((r.ok = h(i.x, i.y + n.height * 0.72, i.z)), r.ok)) {
        ((r.x = h.out.x), (r.y = h.out.y));
        let e = h.out.d,
          t = (hr / e) * n.height;
        ((r.half = (n.radius * 1.35 * hr) / e),
          (r.top = r.y - t * 0.32),
          (r.foot = r.y + t * 0.72),
          (r.s = Math.max(0.8, Math.min(1.12, 1.2 - e * 0.014))));
      }
    }
    return r.ok ? r : null;
  }
  let lr = {
      l: 0,
      r: 0,
      t: 0,
      b: 0,
      on: !1,
      x: 0,
      y: 0,
      key: ``
    },
    ur = [0, 0.1, 0.1, 0.16, 0.9, 0.12, 0.12, 0.14],
    dr = ur.map((e, t) => t);

  function fr(e, r, i, a) {
    let o = `${r}|${i}|${a}`;
    if (!e && o === lr.key) return;
    lr.key = o;
    let s = cr(n),
      c = (290 * a) / 2,
      l = (56 * a) / 2,
      u = s?.x ?? r / 2,
      d = s ? s.foot : i * 0.66,
      f = s ? s.top : i * 0.4,
      h = s?.half ?? 50 * a,
      g = i - 312 * a - l,
      _ = (e) =>
      e === 0 ?
      [u, d + 16 * a + l] :
      e === 3 ?
      [u, f - 26 * a - l] :
      e === 4 ?
      [r / 2, 200 * a] :
      e === 5 || e === 6 ?
      [u + (e === 5 ? 1 : -1) * (h + 40 * a + c), d + 16 * a + l] :
      e === 7 ?
      [u, Math.max(d + 16 * a + l, g)] :
      [u + (e === 1 ? 1 : -1) * (h + 24 * a + c), (f + d) / 2],
      v = (e) => {
        let [r, i] = _(e),
          o = ur[e];
        (i > g || i < 130 * a) && (o += 1.2);
        for (let e of m) {
          if (e.dead || (e.team !== p.team && !t.canSee(n, e.id))) continue;
          let a = cr(e.id);
          if (!a) continue;
          let s = Math.min(r + c, a.x + a.half * 1.15) - Math.max(r - c, a.x - a.half * 1.15),
            u = Math.min(i + l, a.foot) - Math.max(i - l, a.top);
          s > 0 && u > 0 && (o += 0.3 + (s / c) * Math.min(1, u / l));
        }
        return o;
      },
      y = () => dr.reduce((e, t) => (v(t) < v(e) - 0.01 ? t : e), 0);
    (([lr.x, lr.y] = _(y())),
      (lr.l = lr.x - c),
      (lr.r = lr.x + c),
      (lr.t = lr.y - l),
      (lr.b = lr.y + l),
      (rt.style.transform = `translate(${lr.x.toFixed(1)}px,${lr.y.toFixed(1)}px) translate(-50%,-50%)`));
  }
  let pr = 0;

  function mr(e, t, r, i) {
    let a = cr(n),
      o = ne.el.getBoundingClientRect(),
      s = ne.el.offsetWidth / 2,
      c = o.left + o.width / 2 - pr,
      l = a ? a.half + s + 22 * r : 0,
      u = a && a.foot + 8 * r > o.top && a.top < o.bottom && Math.abs(c - a.x) < l,
      d = i && i !== p ? cr(i.id) : null,
      f = d && d.x > a.x ? -1 : 1,
      m = u ? Math.round(a.x + f * l - c) : 0;
    (Math.abs(m - pr) > 12 || !m) && ((pr = m), ec(ne.el, `--rx`, m + `px`));
  }
  let hr = 1,
    gr = [],
    _r = [],
    ei = [lr],
    ti = -9,
    ni = null,
    ri = null,
    ii = null,
    ai = new Map(),
    oi = () => [
      ...d.el.querySelectorAll(`.lagrammer > .uf, .fienderammer > .uf`),
      j.el,
      M.el,
      ie.el,
      R.el,
      ...R.sides,
    ]
    .map((e) => e.getBoundingClientRect())
    .filter((e) => e.width)
    .map((e) => ({
      l: e.left,
      r: e.right,
      t: e.top,
      b: e.bottom
    })),
    si = (e) => ({
      hpText: gn,
      free: !1,
      mute: e?.team === p.team ? `alle` : `store`
    }),
    ci = {
      update: function(e, i) {
        let a = performance.now();
        ((y += e), (b = hv(t, b)));
        let {
          w: o,
          h: s,
          u: c
        } = d.st;
        (h.set(i, o, s), (hr = (i.projectionMatrix.elements[5] * s) / 2));
        let l = i.matrixWorld.elements;
        ((tr = Math.atan2(-l[8], -l[10])), (sr.x = l[12]), (sr.y = l[13]), (sr.z = l[14]));
        let u = `${o}|${s}|${c}`;
        if (u !== L && y > 0.2) {
          ((L = u), (gr = oi()));
          let e = le.getBoundingClientRect();
          ei = [{
            l: e.left,
            r: e.right,
            t: -99,
            b: e.bottom + 30 * c,
            top: !0
          }, lr];
        }
        let f = t.units.get(p.targetId) ?? null;
        if (y - ti > 0.1 || f !== ni) {
          ((ti = y), (ni = f));
          for (let e of m) ai.set(e, t.status(e));
          ri = re(b, f && ai.get(f), ai.get(p));
        }
        (fn(), j.update(p, b, y, e, {
          st: ai.get(p),
          hpText: gn
        }));
        let v = t.phase === `prep`;
        M.update(f, b, y, e, {
          ...si(f),
          st: f && ai.get(f)
        });
        let w = f && f !== p && !f.dead ? t.units.get(f.targetId) : null;
        (N.update(
            w && w !== p && w !== f && (w.team === p.team || t.canSee(n, w.id)) ? w : null,
            b,
            y,
            e,
            si(w),
          ),
          J(ee, g.length > 0 && w === p && !p.dead && f.team !== p.team));
        let T = r.focus == null ? null : (t.units.get(r.focus) ?? null);
        if (
          (P.update(T, b, y, e, {
              ...si(T),
              target: T && T === f,
              seen: !T || T.team === p.team || T.dead || t.canSee(n, T.id),
              st: T && ai.get(T),
            }),
            g.forEach((t, n) => F[n].update(t, b, y, e, {
              target: t === f,
              st: ai.get(t)
            })),
            _.forEach((r, i) =>
              I[i].update(r, b, y, e, {
                target: r === f,
                seen: v || r.dead || t.canSee(n, r.id),
                st: ai.get(r),
                hpText: gn,
              }),
            ),
            R.update(b, r.aiming ?? null, ri, f && f.team !== p.team ? ai.get(f)?.dr : null),
            B)
        ) {
          let e = te ? (t.aura(p, `ladning`)?.stacks ?? 0) : p.combo;
          for (let t = 0; t < z; t++) X(B.children[t], `paa`, t < e);
          (X(B, `full`, e >= z), J(B, !p.dead));
        }
        (ne.update(
            V(t.difficulty) ? ri?.hint : null,
            y,
            !!x || (y - ut < dt * 0.8 && ri?.hint?.key !== `avbryt`),
          ),
          ne.on && ti === y && mr(o, s, c, f));
        let E = p.dead ? null : oy(p),
          D = E && af[E.id].control;
        if ((J(rt, E), (lr.on = !!E), E)) {
          let e = ir !== E,
            t = ir === null;
          if (e) {
            ((ir = E), (ar = E.end - E.start), fc(ge, fs(E)), q(_e, mx[E.id] ?? px[D] ?? af[E.id].name));
            let e = gv[D] >= 4;
            (X(rt, `hard`, e), X(it, `svir`, !1), (_t = y));
            for (let e = 0; e < 4; e++) gt[e] *= 0.6;
            (nt.animate(
                [{
                    opacity: 0,
                    transform: `scale(1.12)`
                  },
                  {
                    opacity: 1,
                    transform: `scale(1)`
                  },
                ], {
                  duration: 100,
                  easing: `ease-out`
                },
              ),
              it.animate([{
                opacity: e ? 1 : 0.65
              }, {
                opacity: 0
              }], {
                duration: e ? 620 : 420,
                easing: `ease-out`,
              }));
          }
          (fr(t, o, s, c), q(et, uu(E.end - b) + ` s`), fu(tt, (E.end - b) / ar));
        } else ir = null;
        (ae.update({
            project: h,
            cam: sr,
            now: b,
            wall: y,
            dt: e,
            u: c,
            w: o,
            hgt: s,
            blocks: gr,
            hard: ei,
            target: f && ai.get(f),
          }),
          H.words &&
          (ti === y || !_r.length) &&
          (_r = [
            ...gr,
            ...[...d.el.querySelectorAll(`.uf-side`)]
            .map((e) => e.getBoundingClientRect())
            .filter((e) => e.width)
            .map((e) => ({
              l: e.left,
              r: e.right,
              t: e.top,
              b: e.bottom
            })),
          ]),
          H.update(y, e, cr, c, ae.list, ei, {
            w: o,
            h: s,
            taken: _r
          }),
          ie.update(y, tr),
          X(le, `vent`, v),
          q(se, su(v ? 0 : (t.fightTime ?? 0))));
        for (let e of oe)
          for (let t of e) X(t.el, `falt`, t.u.dead);
        t.training || ht.update(v);
        for (let t = 0; t < 4; t++)
          (pu(S[t], gt[t]), (gt[t] = gt[t] < 0.02 ? 0 : gt[t] * Math.exp(-e / 0.34)));
        X(C, `paa`, !p.dead && p.hp / p.hpMax < 0.3 && t.phase === `fight`);
        let O = performance.now() - a;
        ((nr += (O - nr) * 0.05), (rr = Math.max(O, rr * 0.995)));
      },
      onEvent: function(e) {
        switch (e.type) {
          case `auraOff`:
            e.reason === `freed` && nn(e.dst);
            break;
          case `damage`:
            e.dst === n ? (en(e), j.flash(`skade`)) : e.dst === p.targetId && !e.dot && M.flash(`skade`);
            break;
          case `heal`:
            e.dst === n && !e.dot && j.flash(`helb`);
            break;
          case `warn`:
          case `fail`:
            if (e.warned) break;
            (lt(
                e.reason === `resource` ?
                rf[p.resType] :
                (_d[e.reason] ?? Q(`Det går ikke nå`, `You can't do that now`)),
              ),
              e.ability && R.failed(e.ability));
            break;
          case `castStop`:
            (e.src === n &&
              (j.bar.stop(e.reason, y),
                e.reason === `moved` &&
                lt(Q(`Kastet ble stanset fordi du flyttet deg`, `Cast stopped because you moved`))),
              e.src === p.targetId && M.bar.stop(e.reason, y),
              e.src === r.focus && P.bar.stop(e.reason, y),
              F[g.findIndex((t) => t.id === e.src)]?.bar.stop(e.reason, y),
              I[_.findIndex((t) => t.id === e.src)]?.bar.stop(e.reason, y),
              ae.stop(e.src, e.reason, y));
            break;
          case `interrupt`:
            e.src === n ?
              pt(Q(`Avbrutt!`, `Interrupted!`), ct(e), `gull`) :
              e.dst === n && pt(Q(`Du ble avbrutt!`, `You were interrupted!`), ct(e), `rod`);
            break;
          case `castStart`:
          case `castRelease`:
          case `swing`:
            e.src === n && e.ability !== `auto` && R.used(e.ability);
            break;
          case `death`: {
            let r = t.units.get(e.dst),
              i = e.ability === `arena` ? Q(`Brant opp i arenaen`, `Burned up in the arena`) : ``;
            if (e.dst === n) {
              if (
                (pt(
                    Q(`Du falt`, `You have fallen`),
                    g.some((e) => !e.dead) ? Q(`Laget kjemper videre`, `Your team fights on`) : i,
                    `rod`,
                  ),
                  e.recap && g.some((e) => !e.dead))
              ) {
                (ii?.remove(), (ii = tb({
                  sim: t,
                  player: p,
                  recap: e.recap
                })), d.el.append(ii));
                let n = ii;
                setTimeout(() => n.classList.add(`bort`), 9e3);
              }
            } else
              pt(Q(`${r.name} falt`, `${r.name} has fallen`), i, r.team === p.team ? `rod` : `gull`);
            break;
          }
          case `countdown`:
            t.training || mt(e.left);
            break;
          case `matchEnd`:
            if (t.training) break;
            (de.getAnimations().forEach((e) => e.cancel()),
              d.el.classList.add(`ferdig`),
              (x = sx({
                root: d,
                sim: t,
                player: p,
                ev: e,
                recap: t.recaps?.[n] ?? null,
                online: u,
                onBoard: () => {
                  (d.el.classList.add(`slutt`), (document.body.dataset.meny = `1`));
                },
                onRematch: an,
                onMenu: G,
              })));
        }
        Z.get(`numbers`) && H.event(e, n, y, t);
      },
      root: d.el,
      stats: {
        get ms() {
          return nr;
        },
        get worst() {
          return rr;
        },
      },
      project: h,
      destroy() {
        (removeEventListener(`keydown`, mn, !0),
          removeEventListener(`mousedown`, hn, !0),
          R.destroy(),
          ot(),
          er(),
          x?.destroy(),
          document.body.dataset.meny && delete document.body.dataset.meny,
          d.destroy());
      },
    };
  return ((d.el.__signs = ae), (d.el.__hud = ci), ci);
};
export { gx };

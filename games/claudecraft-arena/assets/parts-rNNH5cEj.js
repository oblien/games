import { t as e } from './rolldown-runtime-P3Pd_6ND.js';
import { a as t, n, t as r } from './lang-D9csGyPz.js';
import { h as i, i as a, m as o, n as s, p as c, r as l, t as u, v as d } from './classes-BBJhPp0P.js';
import { d as f, f as p, g as m, o as h, r as g, t as _ } from './abilities-BijQv1Pl.js';
import { d as ee, m as v, n as y, o as te, p as ne, r as b, t as x, u as S } from './world-3qRJ45ut.js';
var re = `/assets/ui/`,
  ie = (e) => `${re}icons/${e}.webp`,
  ae = (e) => `${re}icons/liten/${e}.webp`,
  oe = (e) =>
    e.id === `gift` ? `gift` : e.id === `skolesperre` ? `skolesperre` : (g[e.id].icon ?? e.ability),
  se = (e) => ie(oe(e)),
  ce = (e) => ae(oe(e)),
  le = () => [
    ...new Set([
      `auto`,
      `gift`,
      `skolesperre`,
      `dod`,
      `or`,
      `tilfeldig`,
      ...Object.keys(_),
      ...Object.keys(p),
      ...Object.values(g)
        .map((e) => e.icon)
        .filter(Boolean),
    ]),
  ],
  ue = (e) => `${re}portraits/${e}.webp`,
  de = {
    'orc-warrior': `#e39a68`,
    'orc-shaman': `#4fcab2`,
    'undead-rogue': `#b49af5`,
    'gnome-mage': `#7fcdf7`,
    'human-paladin': `#f5d08c`,
  },
  fe = (e) => de[e] ?? `#efe9dc`;
function C(e, t, ...n) {
  let [r, ...i] = e.split(`.`),
    a = document.createElement(r || `div`);
  if ((i.length && (a.className = i.join(` `)), t))
    for (let e in t) {
      let n = t[e];
      if (n != null && n !== !1) {
        if (e.startsWith(`on`)) a.addEventListener(e.slice(2), n);
        else if (e === `style`) for (let e in n) a.style.setProperty(e, n[e]);
        else e === `text` ? (a.textContent = n) : a.setAttribute(e, n === !0 ? `` : n);
      }
    }
  for (let e of n.flat()) e != null && e !== !1 && a.append(e);
  return a;
}
var pe = (e, t) => {
    e.__t !== t && ((e.__t = t), (e.textContent = t));
  },
  me = (e, t, n) => {
    let r = `__c_` + t;
    ((n = !!n), e[r] !== n && ((e[r] = n), e.classList.toggle(t, n)));
  },
  he = (e, t) => {
    ((t = t < 0 ? 0 : t > 1 ? 1 : t),
      Math.abs((e.__x ?? -1) - t) > 8e-4 &&
        ((e.__x = t), (e.style.transform = `scaleX(${t.toFixed(4)})`)));
  },
  ge = (e, t) => {
    ((t = Math.round(t * 50) / 50), e.__o !== t && ((e.__o = t), (e.style.opacity = t)));
  },
  _e = (e, t, n) => {
    let r = `__s_` + t;
    e[r] !== n && ((e[r] = n), e.style.setProperty(t, n));
  },
  et = (e, t) => {
    e.__i !== t && ((e.__i = t), (e.style.backgroundImage = t ? `url(${t})` : `none`));
  },
  tt = (e, t) => {
    ((t = !!t), e.__v !== t && ((e.__v = t), (e.hidden = !t)));
  },
  nt = r
    ? (e) => String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g, `,`)
    : (e) => {
        let t = String(Math.round(e));
        return t.replace(`-`, ``).length < 5 ? t : t.replace(/\B(?=(\d{3})+(?!\d))/g, ` `);
      },
  rt = (e) =>
    e >= 60
      ? Math.ceil(e / 60) + ` m`
      : e >= 9.95 || e >= 3
        ? String(Math.ceil(e))
        : t(Math.max(0.1, e).toFixed(1)),
  w = (e) =>
    `${Math.floor(Math.max(0, e) / 60)}:${String(Math.floor(Math.max(0, e) % 60)).padStart(2, `0`)}`;
function it(e, t, { maxScale: n = 2, minWide: r = 0 } = {}) {
  let i = C(`div.ui` + (t ? `.` + t : ``));
  e.append(i);
  let a = { u: 1, w: 1920, h: 1080 },
    o = () => {
      let t = e.getBoundingClientRect();
      ((a.w = t.width || innerWidth), (a.h = t.height || innerHeight));
      let o = Math.min(a.w / 1920, a.h / 1080);
      ((a.u = Math.max(o, Math.min(0.78, o * 1.16)) * Math.min(n, d.get(`uiScale`))),
        r && (a.u = Math.min(a.u, a.w / r)),
        i.style.setProperty(`--u`, a.u.toFixed(4) + `px`),
        i.classList.toggle(`trang`, a.h / a.u < 1e3));
    };
  o();
  let s = new ResizeObserver(o);
  s.observe(e);
  let c = d.on((e) => {
    e === `uiScale` && o();
  });
  return {
    el: i,
    st: a,
    fit: o,
    destroy() {
      (s.disconnect(), c(), i.remove());
    },
  };
}
var at = (e) => t(e) + `\xA0m`,
  ot = {
    fysisk: n(`Fysisk`, `Physical`),
    frost: `Frost`,
    ild: n(`Ild`, `Fire`),
    arkan: n(`Arkan`, `Arcane`),
    natur: n(`Natur`, `Nature`),
    hellig: n(`Hellig`, `Holy`),
    skygge: n(`Skygge`, `Shadow`),
    gift: n(`Gift`, `Poison`),
  },
  st = (e) =>
    [
      e.requires.stealth && n(`Krever at du sniker`, `Requires Stealth`),
      e.requires.notInCombat && n(`Bare utenfor kamp`, `Only out of combat`),
      e.requires.combo && n(`Krever kombopoeng`, `Requires combo points`),
      e.requires.targetHpBelow &&
        n(
          `Krever mål under ${Math.round(e.requires.targetHpBelow * 100)} % helse`,
          `Requires a target below ${Math.round(e.requires.targetHpBelow * 100)}% health`,
        ),
    ]
      .filter(Boolean)
      .join(`. `);
function ct(e) {
  let t = [];
  return (
    e.cost && t.push([nt(e.cost), a[u[e.klass].resType].name.toLowerCase()]),
    e.range &&
      t.push([
        e.range === 4.2 ? n(`Nærkamp`, `Melee`) : (e.minRange ? `${e.minRange}–` : ``) + at(e.range),
        ``,
      ]),
    t.push(
      e.channel
        ? [at(e.channel).replace(`m`, `s`), n(`kanalisert`, `channel`)]
        : e.cast
          ? [at(e.cast).replace(`m`, `s`), n(`kast`, `cast`)]
          : [n(`Øyeblikkelig`, `Instant`), ``],
    ),
    e.cd && t.push([at(e.cd).replace(`m`, `s`), n(`nedkjøling`, `cooldown`)]),
    t
  );
}
var lt = {
    fysisk: `#d8c39a`,
    frost: `#8fd6ff`,
    ild: `#ff9c4a`,
    arkan: `#e39aff`,
    natur: `#9fe07a`,
    hellig: `#ffe08a`,
    skygge: `#b99aff`,
    gift: `#a8e04a`,
  },
  ut = (e) => lt[e] ?? lt.fysisk;
function dt(e, { corner: t = !1 } = {}) {
  let r = C(`div.tips.panel` + (t ? `.hjorne` : ``)),
    a = { el: null };
  e.el.append(r);
  function s(e) {
    if ((r.replaceChildren(), e.ability)) {
      let t = e.ability,
        a = st(t),
        s = [e.key && o(e.key), e.key && c(e.key)]
          .filter(Boolean)
          .map((e) => i(e))
          .join(n(` eller `, ` or `));
      r.append(
        C(`h4`, { text: t.name }),
        C(
          `div.fakta`,
          null,
          ct(t).map(([e, t]) => C(`span`, null, C(`b`, { text: e }), t ? ` ` + t : ``)),
          C(`span`, { text: ot[t.school] }),
        ),
        e.note ? C(`p.krav.makro`, { text: e.note }) : ``,
        C(`p`, { text: t.desc }),
        a ? C(`p.krav`, { text: a }) : ``,
        s ? C(`p.tast`, null, n(`Tast: `, `Key: `), C(`b`, { text: s })) : ``,
      );
    } else r.append(C(`h4`, { text: e.title }), C(`p`, { text: e.text }));
  }
  function l(n) {
    if (t) return;
    let i = n.getBoundingClientRect(),
      a = e.el.getBoundingClientRect(),
      o = r.getBoundingClientRect(),
      s = 10 * e.st.u,
      c = i.left + i.width / 2 - o.width / 2 - a.left,
      l = i.top - o.height - s - a.top;
    (l < s && (l = i.bottom + s - a.top),
      n.dataset.tips === `venstre` && ((c = i.left - o.width - 2 * s - a.left), (l = i.top - a.top)),
      (c = Math.max(s, Math.min(a.width - o.width - s, c))),
      (l = Math.max(s, Math.min(a.height - o.height - s, l))),
      (r.style.transform = `translate(${Math.round(c)}px, ${Math.round(l)}px)`));
  }
  let u = {
    box: r,
    show(e, t) {
      ((a.el = e), s(t), l(e), r.classList.add(`paa`));
    },
    hide(e) {
      (e && a.el !== e) || ((a.el = null), r.classList.remove(`paa`));
    },
    bind(e, t) {
      (e.addEventListener(`pointerenter`, () => {
        let n = t();
        n && u.show(e, n);
      }),
        e.addEventListener(`pointerleave`, () => u.hide(e)),
        e.addEventListener(`focus`, () => {
          if (e.matches(`:focus-visible`)) {
            let n = t();
            n && u.show(e, n);
          }
        }),
        e.addEventListener(`blur`, () => u.hide(e)));
    },
  };
  return u;
}
var ft = (e) => {
    let t = g[e.id],
      i = e.id === `skolesperre` ? _[e.ability]?.name : null,
      a = _[t.icon]?.healCut,
      o = a
        ? r
          ? t.desc.replace(/(?<!much |far )\bless\b/i, `${Math.round(a * 100)}% less`)
          : t.desc.replace(/(får) mindre ut/i, `$1 ${Math.round(a * 100)} % mindre ut`)
        : t.desc;
    return {
      title: t.name,
      text: i
        ? `${t.desc.split(`. `)[0].replace(/\.$/, ``)}. ${n(`Avbrutt av ${i}.`, `Interrupted by ${i}.`)}`
        : o,
    };
  },
  pt = [],
  mt = null;
function ht(e = s, t) {
  if (mt) return mt.then(() => t?.(1));
  let r = [...le(), ...e],
    i = [
      ...r.map(ae),
      ...e.map(ue),
      `${re}frames/logo.webp`,
      ...[`tusk-flame`, `sun-lion`, `sun-lion-cut`].map((e) => `/assets/characters/emblems/${e}.svg`),
    ],
    a = r.map(ie),
    o = 0,
    c = i.length + a.length + 1,
    l = (e) => {
      let t = new Image();
      return (
        pt.push(t),
        (t.fetchPriority = `low`),
        (t.src = e),
        t
          .decode()
          .catch(() => {})
          .then(u)
      );
    },
    u = () => t?.(++o / c);
  return (mt = Promise.all([
    Promise.all(i.map(l)).then(() => Promise.all(a.map(l))),
    Promise.all(
      [400, 500, 600].map((e) => document.fonts.load(`${e} 16px Rubik`, n(`Aæøå1`, `Aa1`))),
    ).then(u),
  ]));
}
var gt = () => Promise.race([ht(), new Promise((e) => setTimeout(e, 5e3))]),
  T = (e, t, n) => (e < t ? t : e > n ? n : e),
  _t = (e, t, n) => e + (t - e) * n,
  E = (e) => ((e = (e + Math.PI) % (Math.PI * 2)) < 0 ? e + Math.PI : e - Math.PI),
  en = (e, t, n) => e + E(t - e) * n,
  tn = (e, t) => {
    let n = e.x - t.x,
      r = e.z - t.z;
    return n * n + r * r;
  },
  D = (e, t) => Math.sqrt(tn(e, t)),
  nn = (e, t) => Math.atan2(t.x - e.x, t.z - e.z),
  rn = (e, t) => Math.abs(E(nn(e.pos, t) - e.yaw)),
  an = {
    lett: {
      react: [1, 1.8],
      tick: [0.3, 0.5],
      lag: [1.05, 1.75],
      turn: 2.6,
      aim: 0.3,
      know: 0.3,
      pool: 0,
      load: 0,
      moter: 0,
      svar: 0.04,
      coord: 0.1,
      pillar: 0.12,
      kick: 0.35,
      kicks: `alt`,
      juke: 0,
      burst: 0,
      free: `forste`,
      save: 0,
      dr: 0,
      ctrl: `nar`,
      open: [0, 0],
      rest: 0,
      swap: 0,
      chain: !1,
      fill: 0.2,
      slip: 0.75,
      trip: 0.5,
      uro: 2,
      keys: 0.4,
      heal: 0.5,
    },
    normal: {
      react: [0.7, 1.3],
      tick: [0.18, 0.32],
      lag: [0.7, 1.3],
      turn: 4,
      aim: 0.6,
      know: 0.65,
      pool: 0,
      load: 1,
      moter: 0.8,
      svar: 0.08,
      coord: 0.55,
      pillar: 0.45,
      kick: 0.65,
      kicks: `alt`,
      juke: 0.05,
      burst: 0.45,
      free: `stot`,
      save: 0.5,
      dr: 1,
      ctrl: `helb`,
      open: [2, 6],
      rest: 0,
      swap: 0.25,
      chain: !1,
      fill: 0.6,
      slip: 0.5,
      trip: 0.3,
      uro: 1.2,
      keys: 0.5,
      heal: 0.6,
    },
    vanskelig: {
      react: [0.45, 0.85],
      tick: [0.13, 0.22],
      lag: [0.36, 0.8],
      turn: 7.5,
      aim: 0.82,
      know: 0.78,
      pool: 0.7,
      load: 0,
      moter: 0.85,
      svar: 0.09,
      coord: 0.85,
      pillar: 0.85,
      kick: 0.55,
      kicks: `valg`,
      juke: 0.17,
      burst: 0.6,
      free: `stot`,
      save: 0.65,
      dr: 2,
      ctrl: `valg`,
      open: [7, 11],
      rest: 0.75,
      swap: 0.8,
      chain: !1,
      fill: 0.9,
      slip: 0.18,
      trip: 0.08,
      uro: 0.3,
      keys: 0.8,
      heal: 0.85,
    },
    gladiator: {
      react: [0.23, 0.42],
      tick: [0.09, 0.15],
      lag: [-0.2, -0.02],
      turn: 15,
      aim: 0.95,
      know: 1,
      pool: 1,
      load: 0,
      moter: 0,
      svar: 0.12,
      coord: 1,
      pillar: 1,
      kick: 0.92,
      kicks: `valg`,
      juke: 0.3,
      burst: 1,
      free: `smart`,
      save: 1,
      dr: 2,
      ctrl: `valg`,
      open: [8, 12],
      rest: 1,
      swap: 1,
      chain: !0,
      fill: 1,
      slip: 0,
      trip: 0,
      uro: 0,
      keys: 1,
      heal: 1,
    },
  },
  on = {
    lett: {
      'orc-warrior': [1.04, 2.2],
      'orc-shaman': [0.68, 0.57],
      'undead-rogue': [2.08, 0.6, 0.55],
      'gnome-mage': [0.68, 0.75],
      'human-paladin': [1.14, 0.93],
    },
    normal: {
      'orc-warrior': [0.93, 2.1],
      'orc-shaman': [1, 0.84, 1.05],
      'undead-rogue': [1.22, 1.01],
      'gnome-mage': [0.85, 0.79, 0.65],
      'human-paladin': [1.45, 1.25],
    },
    vanskelig: {
      'orc-warrior': [0.89, 1.27],
      'orc-shaman': [1, 0.92],
      'undead-rogue': [1.04, 1],
      'gnome-mage': [0.94, 1],
      'human-paladin': [1.44, 1.21],
    },
  },
  sn = Object.keys(an),
  cn = new Set([`kicks`, `free`, `ctrl`, `dr`, `chain`]),
  ln = 4.5;
function un(e, t, n = 1) {
  if (typeof e == `number`) {
    if (e < 0) {
      let r = un(`lett`, t, n),
        i = Math.min(ln, -e);
      return {
        ...r,
        lag: r.lag.map((e) => e * (1 + 0.5 * i)),
        react: r.react.map((e) => e * (1 + 0.25 * i)),
        kick: r.kick / (1 + i),
        heal: r.heal / (1 + 0.5 * i),
      };
    }
    let r = Math.min(3, e),
      i = Math.min(2, Math.floor(r)),
      a = r - i,
      o = un(sn[i], t, n),
      s = un(sn[i + 1], t, n),
      c = (e, t) => e + (t - e) * a;
    return Object.fromEntries(
      Object.keys(o).map((e) => [
        e,
        cn.has(e)
          ? (a < 0.5 ? o : s)[e]
          : Array.isArray(o[e])
            ? o[e].map((t, n) => c(t, s[e][n]))
            : c(o[e], s[e]),
      ]),
    );
  }
  if (!an[e] && l[e]) return un(l[e].level, t, n);
  let r = an[e] ?? an.normal,
    i = on[e]?.[t],
    a = i?.[Math.min(n, i.length) - 1] ?? 1;
  return a === 1
    ? r
    : {
        ...r,
        lag: r.lag.map((e) => e * Math.min(a, 1.3)),
        slip: Math.min(0.95, r.slip * a),
        trip: Math.min(0.9, r.trip * a),
        keys: Math.min(1, r.keys / Math.sqrt(a)),
        heal: Math.min(1, r.heal / Math.sqrt(a)),
      };
}
var dn = {
    lett: {
      'orc-warrior': [-3.8, 4.5],
      'orc-shaman': [0.3, 0.6],
      'undead-rogue': [-3.7, 4.5],
      'gnome-mage': [-0.9, 0.8],
      'human-paladin': [0.4, 1.1],
    },
    normal: {
      'orc-warrior': [-2.2, 4.5],
      'orc-shaman': [0.3, 0.6],
      'undead-rogue': [-2, 4.5],
      'gnome-mage': [-0.8, 2.2],
      'human-paladin': [0.4, 1.1],
    },
  },
  fn = {
    lett: {
      'orc-warrior': { 'orc-shaman': -1.7, 'gnome-mage': -0.5 },
      'undead-rogue': { 'gnome-mage': -1.2, 'orc-shaman': -0.5 },
      'gnome-mage': { 'orc-warrior': -0.7, 'human-paladin': -0.3 },
      'human-paladin': { 'orc-shaman': -1 },
    },
    normal: {
      'orc-warrior': { 'orc-shaman': -1.3 },
      'orc-shaman': { 'gnome-mage': -0.6 },
      'undead-rogue': {
        'human-paladin': -1.4,
        'orc-shaman': -1,
        'orc-warrior': -0.5,
        'gnome-mage': -1.2,
      },
      'human-paladin': { 'orc-shaman': -0.7, 'orc-warrior': -0.4 },
      'gnome-mage': { 'orc-warrior': -0.5, 'human-paladin': -0.4 },
    },
  },
  pn = (e) => ({
    ...e,
    load: 0,
    slip: e.slip * 0.8,
    trip: e.trip * 0.5,
    keys: (e.keys + 1) / 2,
    heal: 1,
    know: Math.max(e.know, 0.5),
    kind: e.know < 0.5,
  }),
  mn = { ridder: { duel: 0.6, lag: 0.55 }, sjaman: { duel: 0.35, lag: 0.45 } },
  hn = { 'gnome-mage': 19, 'undead-rogue': -9, 'orc-shaman': 7, 'human-paladin': -4, 'orc-warrior': 7 },
  gn = new Set(
    `brytfri.hogg.knekk.storm.nadestot.blodhogg.seiershogg.steinhud.krigsrus.lynbolt.froststot.flammestot.helbredelse.jordskjold.stormand.nattsnitt.innvollsstikk.snik.bakhold.unnvik.nattenstime.frostbolt.ildkule.frostnova.glimt.isbarriere.arkanglod.korsslag.lysdom.innvigelse.helliglys.gyllenvrede.skjoldkast`.split(
      `.`,
    ),
  ),
  _n = [0, 0];
function er(e, t, n, r, i) {
  let a = null,
    o = 2;
  for (let i of x)
    ee(e.x, e.z, t, n, i.x, i.z, i.baseRadius + r + 0.12, _n) && _n[0] < o && ((o = _n[0]), (a = i));
  let s = Math.atan2(t - e.x, n - e.z);
  if (!a) return ((i.pillar = null), s);
  let c = a.x - e.x,
    l = a.z - e.z,
    u = Math.hypot(c, l),
    d = a.baseRadius + r + 0.45,
    f = Math.atan2(c, l),
    p = u <= d ? Math.PI / 2 + Math.min(0.5, (d - u) * 0.9) : Math.asin(d / u) + 0.02,
    m = f + p,
    h = f - p,
    g = Math.atan2(e.x - a.x, e.z - a.z),
    _ = E(Math.atan2(t - a.x, n - a.z) - g),
    v = _ > 0 ? -1 : 1;
  return (
    i.pillar === a.id && Math.abs(_) > 2.2 && (v = i.side),
    (i.pillar = a.id),
    (i.side = v),
    v > 0 ? m : h
  );
}
function O(e, t = 1.6) {
  let n = y - t,
    r = b - t,
    i = Math.sqrt((e.x * e.x) / (n * n) + (e.z * e.z) / (r * r));
  i > 1 && ((e.x /= i), (e.z /= i));
  for (let t of x) {
    let n = e.x - t.x,
      r = e.z - t.z,
      i = Math.hypot(n, r) || 0.01,
      a = t.baseRadius + 0.9;
    i < a && ((e.x = t.x + (n / i) * a), (e.z = t.z + (r / i) * a));
  }
  return e;
}
var tr = Array.from({ length: 12 }, (e, t) => [
    Math.sin((t * Math.PI) / 6),
    Math.cos((t * Math.PI) / 6),
  ]),
  nr = (e, t) => {
    let n = 99;
    for (let r of x) n = Math.min(n, Math.hypot(e - r.x, t - r.z) - r.baseRadius);
    return n;
  };
function rr(e, t, n, r) {
  let i = [{ x: e.pos.x, z: e.pos.z, stay: !0 }];
  for (let [t, n, r] of [
    [4.5, 1, 0],
    [9, 1, 0],
    [15, 2, 1],
  ])
    for (let a = r; a < 12; a += n) {
      let n = e.pos.x + tr[a][0] * t,
        r = e.pos.z + tr[a][1] * t;
      te(n, r, 1.4) && i.push({ x: n, z: r });
    }
  for (let n of x)
    if (Math.hypot(n.x - e.pos.x, n.z - e.pos.z) < (t.reach ?? 24))
      for (let e = 0; e < 12; e++) {
        let t = n.baseRadius + 1.5;
        i.push({ x: n.x + tr[e][0] * t, z: n.z + tr[e][1] * t });
      }
  n && i.push({ x: n.x, z: n.z, prev: !0 });
  let a = null,
    o = -1e9,
    s = -1e9;
  for (let n of i) {
    let i = nr(n.x, n.z);
    if (i < 0.6 && !n.stay) continue;
    let c = Math.hypot(n.x - e.pos.x, n.z - e.pos.z),
      l = -c * (t.travel ?? 0.28) + (n.stay ? 1.6 : 0) + (n.prev ? 2.4 : 0) + r() * 0.6;
    if (t.offT) {
      let e = Math.hypot(n.x - t.offT.x, n.z - t.offT.z);
      (S(n.x, n.z, t.offT.x, t.offT.z) ? (l += t.off) : (l -= t.off * 0.4),
        e > t.far ? (l -= (e - t.far) * 1.1) : e < t.near && (l -= (t.near - e) * 0.5));
    }
    for (let e of t.hide ?? []) S(n.x, n.z, e.x, e.z) && (l -= e.w);
    for (let r of t.flee ?? []) {
      let t = Math.hypot(n.x - r.x, n.z - r.z);
      if ((t < r.safe && (l -= (r.safe - t) * r.w), c > 1)) {
        let t = (n.x - e.pos.x) / c,
          i = (n.z - e.pos.z) / c,
          a = r.x - e.pos.x,
          o = r.z - e.pos.z,
          s = a * t + o * i;
        if (s > 0 && s < c) {
          let e = Math.abs(a * i - o * t);
          e < 3.5 && (l -= (3.5 - e) * 4 * r.w);
        }
      }
    }
    for (let e of t.help ?? []) {
      let t = Math.hypot(n.x - e.x, n.z - e.z);
      (S(n.x, n.z, e.x, e.z) && (l += e.w), t > 25 && (l -= ((t - 25) * 0.8 * e.w) / 4));
    }
    (t.home && (l -= Math.hypot(n.x - t.home.x, n.z - t.home.z) * t.home.w),
      t.pillar && i < 3 && (l += t.pillar));
    let u = Math.sqrt((n.x / y) ** 2 + (n.z / b) ** 2);
    (u > 0.8 && (l -= (u - 0.8) * 26), n.stay && (s = l), l > o && ((o = l), (a = n)));
  }
  return ((a.gain = o - s), a);
}
function ir(e) {
  let { sim: t, u: n, P: r, C: i, rng: a, board: o } = e,
    s = () => t.time;
  Object.assign(e, {
    moveYaw: n.yaw,
    yawVel: 0,
    thrust: 0,
    nav: {},
    sway: a.range(1.7, 2.8),
    lateGo: a.range(0.1, 1.1),
    strafeDir: 1,
    strafeUntil: 0,
    nextStrafe: 0,
    aimOff: 0,
    aimNext: 0,
    lane: a.pick([-1, 0, 0, 1]),
    nextJump: a.range(6, 20),
    lostAt: 0,
  });
  function c(t, i, a) {
    let o = Math.hypot(t - n.pos.x, i - n.pos.z) > 3.5,
      c = er(n.pos, t, i, n.radius, e.nav);
    (o && !e.nav.pillar && n.area === `arena` && (c += Math.sin(s() * e.sway + e.bias * 9) * 0.13),
      e.thrust < 0.05 && (e.moveYaw = c));
    let l = E(c - e.moveYaw),
      u = Math.min(r.turn * 1.1, o && !e.nav.pillar ? 5.5 : 99) / 30;
    ((e.moveYaw = E(e.moveYaw + T(l, -u, u))), (e.thrust += T(a - e.thrust, -0.34, 0.34)));
  }
  let l = (t = 0.34) => {
    e.thrust = Math.max(0, e.thrust - t);
  };
  e.flee = (t, r = 0.7) => {
    let i = 0,
      a = -1e9,
      o = Math.atan2(n.pos.x - t.pos.x, n.pos.z - t.pos.z);
    for (let e = -4; e <= 4; e++) {
      let t = o + e * 0.35,
        r = n.pos.x + Math.sin(t) * 12,
        s = n.pos.z + Math.cos(t) * 12,
        c = -Math.abs(e) * 0.4 - (te(r, s, 1) ? 0 : 5) - (S(n.pos.x, n.pos.z, r, s) ? 0 : 6);
      c > a && ((a = c), (i = t));
    }
    ((e.moveYaw = i),
      (e.thrust = 1),
      (e.stand = 0),
      (e.goalOverride = {
        x: n.pos.x + Math.sin(i) * 15,
        z: n.pos.z + Math.cos(i) * 15,
        until: s() + r,
      }),
      O(e.goalOverride, 2));
  };
  function d(t) {
    let r = null,
      i = 99;
    for (let e of x) {
      let t = Math.hypot(e.x - n.pos.x, e.z - n.pos.z);
      t < i && ((i = t), (r = e));
    }
    if (!r || i > 14) return t;
    let a = Math.atan2(r.x - n.pos.x, r.z - n.pos.z),
      o = E(nn(n.pos, t.pos) - a),
      c = i <= r.baseRadius + 0.9 ? Math.PI / 2 : Math.asin(Math.min(1, (r.baseRadius + 0.9) / i));
    if (Math.abs(o) > c) return t;
    if (!e.edge || (Math.abs(o) > 0.2 && s() > e.edgeAt)) {
      let t = Math.sign(o) || 1;
      (t !== e.edge && (e.edgeAt = s() + 1.8), (e.edge = t));
    }
    let l = a + e.edge * (c + 0.1);
    return { pos: { x: n.pos.x + Math.sin(l) * 6, z: n.pos.z + Math.cos(l) * 6 } };
  }
  ((e.hide = (t, n) => {
    ((e.hideUntil = s() + t), (e.nextMove = 0), (e.why = n));
  }),
    (e.planMove = (r) => {
      let { t: o, target: s } = r,
        c = o < e.hideUntil;
      if (i.melee && !c && !e.ai.backline?.(e, r)) {
        ((e.moving = !1), (e.mode = s ? `jakt` : `leter`), (e.goal = null));
        return;
      }
      if (!s && !r.foes.length) {
        ((e.moving = !1), (e.mode = `leter`), (e.goal = null));
        return;
      }
      let l = { flee: [], hide: [], help: [], travel: 0.28 },
        d = i.healer && r.friends.length > 1;
      for (let t of r.foes) {
        let r = u[t.klass].melee,
          i = e.held(t);
        r
          ? l.flee.push({
              x: t.pos.x + t.vel.x * 0.4,
              z: t.pos.z + t.vel.z * 0.4,
              safe: i ? 11 : 15,
              w: t.targetId === n.id ? 1.25 : 0.5,
            })
          : c
            ? l.hide.push({ x: t.pos.x, z: t.pos.z, w: 16 })
            : l.flee.push({ x: t.pos.x, z: t.pos.z, safe: 9, w: 0.3 });
      }
      let f =
          d && r.friends.find((t) => t !== n && e.hp(t) < 0.7 && (!e.sees(t) || D(t.pos, n.pos) > 28)),
        p = !c && ((e.offSince !== null && o - e.offSince > (r.go ? 0.1 : 0.5)) || !!f),
        m = e.idleSince !== null && o - e.idleSince > 0.4;
      if (
        (s &&
          !c &&
          ((l.offT = { x: s.pos.x, z: s.pos.z }),
          (l.off = (p && !f) || r.go || r.raw ? 20 : 9),
          (l.near = i.melee ? 6 : 14),
          (l.far = 24)),
        d)
      )
        for (let t of r.friends)
          t !== n && l.help.push({ x: t.pos.x, z: t.pos.z, w: t === f ? 20 : e.hp(t) < 0.7 ? 8 : 4 });
      ((l.pillar =
        e.cover *
        (t.fightTime > 100 || r.raw ? 0 : r.casters.length ? 5 : i.healer ? 2.6 : 1.4) *
        (r.wary || r.resting ? 1.5 : 1)),
        (l.home = { x: 0, z: 0, w: 0.06 }));
      let h = rr(n, l, e.goal, a.next);
      ((e.mode = c ? `dekning` : `plass`), (e.goal = h && !h.stay ? { x: h.x, z: h.z } : null));
      let g = r.melee,
        _ = g && (e.held(g) || g.speed < n.speed * 0.9) && r.meleeD < 9,
        ee = !c && g && g.targetId === n.id && r.meleeD < 15 && !e.held(g) && g.speed >= n.speed * 0.9,
        v = !!e.goal && !ee && (c || h.gain > (p || m ? 1 : _ ? 2.5 : 6.5));
      (ee && r.meleeD < 7 && !d && (e.goal = null),
        v && !e.moving && (o > e.restUntil || p || m)
          ? ((e.moving = !0), (e.movedAt = o))
          : e.moving &&
            (!v || o - e.movedAt > (c ? 5 : 2.6)) &&
            ((e.moving = !1), (e.restUntil = o + (_ ? a.range(0.4, 1) : a.range(2, 4)))));
    }));
  function f(t) {
    let r = s(),
      o = D(n.pos, t.pos),
      u = n.stealth,
      d = u ? 2.4 : 2.5,
      { x: p, z: m } = u ? t.pos : e.guess(t),
      h = Math.atan2(n.pos.x - t.pos.x, n.pos.z - t.pos.z);
    if (u && e.sapping && e.sapping !== t && !e.sapping.dead) return f(e.sapping);
    if (u) {
      let r = E(h - t.yaw),
        i = Math.PI - Math.abs(r),
        a = e.sapping !== t && e.ai.lurk?.(e, e.ctx) ? 7.5 : 0;
      if ((o < 11 && i > 0.9 && !e.held(t)) || (a && o < 10)) {
        let e = t.yaw + Math.sign(r || 1) * Math.min(Math.PI, Math.abs(r) + (i > 0.5 ? 0.75 : 0)),
          s = a || Math.max(6.4, Math.min(o, 8));
        ((p = t.pos.x + Math.sin(e) * s), (m = t.pos.z + Math.cos(e) * s));
        let u = O({ x: p, z: m }, 1.2),
          d = Math.hypot(u.x - n.pos.x, u.z - n.pos.z);
        return (d > 0.6 ? c(u.x, u.z, T(d / 2, 0.4, 1)) : l(), a ? t : null);
      }
      ((p = t.pos.x - Math.sin(t.yaw) * 1.8), (m = t.pos.z - Math.cos(t.yaw) * 1.8));
      let s = Math.hypot(p - n.pos.x, m - n.pos.z);
      return (c(p, m, T(s, 0, 1)), o < 6 ? t : null);
    }
    let g = Math.hypot(t.vel.x, t.vel.z) > 1,
      _ = e.keepAt > 0 && r < e.keepUntil ? e.keepAt : 0;
    if ((t.flags.immune && o < 7) || _) {
      let n = _ || 6;
      if (o < n - 0.7) {
        let r = h + e.strafeDir * 0.35,
          i = O({ x: t.pos.x + Math.sin(r) * n, z: t.pos.z + Math.cos(r) * n }, 1.2);
        return (c(i.x, i.z, _ ? 1 : 0.6), _ ? null : t);
      }
      return o < n + 0.8 ? (l(0.25), t) : (c(p, m, 1), t);
    }
    if (o < 4.2 - 0.4) {
      if (r > e.nextStrafe) {
        ((e.nextStrafe = r + a.range(1.8, 4.5)), (e.strafeUntil = r + a.range(0.45, 1.1)));
        let n = E(h - t.yaw);
        e.strafeDir =
          (i.id === `undead-rogue` || e.getBehind) && Math.abs(n) < 2.4
            ? Math.sign(n) || 1
            : a.chance(0.5)
              ? 1
              : -1;
      }
      if (r < e.strafeUntil && !g) {
        let n = h + e.strafeDir * 0.6;
        c(t.pos.x + Math.sin(n) * d, t.pos.z + Math.cos(n) * d, 0.85);
      } else
        o > d + (e.thrust > 0.05 ? 0 : 0.6)
          ? c(p, m, T((o - d + 0.25) / 1.1, 0, 1) * (g ? 1 : 0.8))
          : l(0.25);
      return t;
    }
    return (c(p, m, 1), o < 9 && S(n.pos.x, n.pos.z, t.pos.x, t.pos.z) ? t : null);
  }
  function p() {
    let t = s();
    if (
      !e.wander ||
      t > e.wander.until ||
      Math.hypot(e.wander.x - n.pos.x, e.wander.z - n.pos.z) < 1.5
    ) {
      let r = e.lastSeen,
        i = r && t - r.t < 4,
        o = a.range(0, Math.PI * 2),
        s = a.range(3, 11),
        c = O(
          i
            ? { x: r.x + Math.sin(o) * 3, z: r.z + Math.cos(o) * 3 }
            : { x: Math.sin(o) * s, z: Math.cos(o) * s },
          3,
        );
      if (e.wander && a.chance(0.45)) {
        ((e.thrust = 0),
          (e.wander.until = t + a.range(0.4, 1.3)),
          (e.wander.x = n.pos.x),
          (e.wander.z = n.pos.z));
        return;
      }
      e.wander = { x: c.x, z: c.z, until: t + 5 };
    }
    Math.hypot(e.wander.x - n.pos.x, e.wander.z - n.pos.z) >= 1.5
      ? c(e.wander.x, e.wander.z, n.stealth ? 1 : 0.8)
      : l();
  }
  function m() {
    let r = s(),
      u = n.side,
      d = (e.holding ??= { next: 0 });
    if (r > d.next) {
      let s = x.find((e) => Math.sign(e.z) === u && Math.sign(e.x) === o.wing) ?? x[0],
        c = s.baseRadius,
        l = !i.melee || i.healer,
        f = (a.chance(0.4) ? -o.wing * (c + 1.6) : a.range(-2.4, 2.4)) + e.slot * 1.9,
        p = l ? a.range(c + 1, c + 2.6) : a.range(-1, c + 0.6),
        m = O({ x: s.x + (Math.abs(p) < c + 0.6 ? -o.wing * (c + 1.7) : f), z: s.z + u * p }, 2);
      ((d.x = m.x),
        (d.z = m.z),
        (d.next = r + a.range(1.1, 2.8)),
        Math.hypot(n.pos.x - d.x, n.pos.z - d.z) < 4 &&
          a.chance(0.22) &&
          t.setInput(n.id, { jump: !0 }));
    }
    let f = Math.hypot(d.x - n.pos.x, d.z - n.pos.z);
    f > 0.5 ? c(d.x, d.z, T(f / 1.4, 0.35, f > 5 ? 1 : 0.8)) : l();
    let p = e.ctx?.foes[0];
    return f < 4 && p ? p : f < 1 ? { pos: { x: 0, z: -u * 10 } } : null;
  }
  e.move = () => {
    let i = s(),
      o = null,
      u = e.target;
    if (n.area === `room`) {
      if ((!t.gatesOpen && !t.gatesShut) || t.fightTime < e.lateGo) {
        h();
        return;
      }
      c(T(n.pos.x, -2.6, 2.6) + (Math.abs(n.pos.z) < 37 ? e.lane * 4 : 0), n.side * 31, 1);
    } else if (i < e.stand || (n.cast && !n.cast.free)) ((e.thrust = 0), (o = e.castAim ?? u));
    else if (e.goalOverride && i < e.goalOverride.until) {
      let t = e.goalOverride;
      (Math.hypot(t.x - n.pos.x, t.z - n.pos.z) > 0.5 ? c(t.x, t.z, 1) : (e.thrust = 0),
        t.look && !t.look.dead && (o = t.look));
    } else if (e.mode === `venter`) o = m();
    else if (e.goal) {
      let t = Math.hypot(e.goal.x - n.pos.x, e.goal.z - n.pos.z);
      (t < 0.55
        ? ((e.moving = !1), l(), (t < 0.25 || e.thrust === 0) && (e.goal = null), (o = u))
        : c(e.goal.x, e.goal.z, T(t / 1.2, 0.35, 1)),
        t > 0.55 && t < 3 && u && (o = u));
    } else e.mode === `jakt` && u ? (o = f(u)) : e.mode === `leter` ? p() : (l(), (o = u));
    (n.cast?.free && e.castAim && (o = e.castAim), o?.id && !n.cast && !e.sees(o) && (o = d(o)));
    let g = o ? (o.id ?? `kant`) : `løp`;
    (g !== e.look.who && i < e.look.until && !n.cast
      ? (o = e.look.who === `løp` ? null : e.look.face?.dead ? o : e.look.face)
      : g === e.look.who
        ? (e.look.face = o)
        : (e.look = { who: g, face: o, until: i + a.range(0.4, 0.75) }),
      i < e.faceUntil &&
        e.faceWho &&
        ((o = e.faceWho),
        e.look.who !== o.id && (e.look = { who: o.id, face: o, until: i + a.range(0.3, 0.5) })),
      i > e.nextJump &&
        ((e.nextJump = i + a.range(9, 26)),
        e.thrust > 0.9 &&
          !o &&
          n.speed > 0.9 &&
          !e.intent &&
          !n.cast &&
          n.area === `arena` &&
          nr(n.pos.x, n.pos.z) > 4 &&
          t.setInput(n.id, { jump: !0 })),
      i > e.aimNext && ((e.aimNext = i + a.range(0.8, 2)), (e.aimOff = a.range(-0.12, 0.12))));
    let _ = E((o ? nn(n.pos, o.pos) + e.aimOff : e.thrust > 0.05 ? e.moveYaw : n.yaw) - n.yaw),
      ee = o && i >= e.faceUntil && !n.cast ? (o.pos && D(o.pos, n.pos) < 3.5 ? 0.5 : 0.22) : 0.05;
    ((e.turning ? Math.abs(_) < 0.05 : Math.abs(_) > ee) && (e.turning = !e.turning),
      e.turning || (_ = 0));
    let v = T(_ * 13, -r.turn, r.turn);
    e.yawVel += T(v - e.yawVel, -r.turn * 0.35, r.turn * 0.35);
    let y = Math.abs(_) < 0.004 ? n.yaw : E(n.yaw + T(e.yawVel / 30, -Math.abs(_), Math.abs(_))),
      te = e.moveYaw - y;
    t.setInput(n.id, {
      yaw: y,
      fwd: Math.abs(e.thrust) < 0.05 ? 0 : Math.cos(te) * e.thrust,
      strafe: Math.abs(e.thrust) < 0.05 ? 0 : -Math.sin(te) * e.thrust,
    });
  };
  function h() {
    let r = s(),
      i = t.prep - r;
    e.idle ||= { next: a.range(0.6, 3), x: n.pos.x, z: n.pos.z, face: n.yaw };
    let o = e.idle,
      u = n.side > 0 ? Math.PI : 0;
    if (i < 2.2 && !o.line)
      ((o.line = !0), (o.x = T(n.pos.x, -2.8, 2.8)), (o.z = n.side * a.range(38.3, 39.6)), (o.face = u));
    else if (r > o.next && i > 3) {
      o.next = r + a.range(1.2, 3.8);
      let e = a.next();
      e < 0.45
        ? ((o.x = a.range(-3.6, 3.6)),
          (o.z = n.side * a.range(38.5, 44.5)),
          (o.face = a.range(-Math.PI, Math.PI)))
        : e < 0.65
          ? t.setInput(n.id, { jump: !0 })
          : (o.face = u + a.range(-1.2, 1.2));
    }
    let d = Math.hypot(o.x - n.pos.x, o.z - n.pos.z);
    d > 0.4 ? c(o.x, o.z, T(d / 1.5, 0.25, 0.75)) : l(0.25);
    let f = e.thrust > 0.05 ? e.moveYaw : o.face,
      p = E(n.yaw + T(E(f - n.yaw) * 0.22, -0.2, 0.2)),
      m = e.moveYaw - p;
    (t.setInput(n.id, { yaw: p, fwd: Math.cos(m) * e.thrust, strafe: -Math.sin(m) * e.thrust }),
      e.ai.prep && r > 1.5 + Math.abs(e.bias) && e.ai.prep(e));
  }
  e.dodgeZones = () => {
    for (let r of t.zones) {
      if (
        r.team === n.team ||
        Math.hypot(r.pos.x - n.pos.x, r.pos.z - n.pos.z) > r.radius + 0.4 ||
        !(_[r.ability].tickDamage || r.impactAt) ||
        (r.ability !== `meteor` && (i.melee || !e.target)) ||
        (r.ability === `meteor` && !r.impactAt)
      )
        continue;
      let t = `z` + r.id;
      if (!e.noticed(t, r.start, 0.9)) continue;
      let a =
          Math.hypot(n.pos.x - r.pos.x, n.pos.z - r.pos.z) < 0.3
            ? e.moveYaw
            : Math.atan2(n.pos.x - r.pos.x, n.pos.z - r.pos.z),
        o = r.radius + 1.3,
        c = { x: r.pos.x + Math.sin(a) * o, z: r.pos.z + Math.cos(a) * o };
      (!te(c.x, c.z, 1.2) || nr(c.x, c.z) < 0.7) &&
        (c = { x: r.pos.x + Math.sin(a + 1.3) * o, z: r.pos.z + Math.cos(a + 1.3) * o });
      let l = r.impactAt && s() > r.impactAt - 0.15 && s() < r.impactAt;
      (!e.goalOverride || s() > e.goalOverride.until) &&
        (n.cast && !l && n.cast.end - s() > 0.3 && e.stopCast(`flytter seg fra ilden`),
        (e.goalOverride = { ...c, until: s() + 1.2 }),
        (e.stand = 0),
        (e.intent = null));
    }
  };
}
var k = (e) => u[e.klass].healer,
  A = (e) => u[e.klass].melee,
  j = (e, t) => t.auras.some((t) => t.slow && t.end - e.sim.time > 0.6),
  M = (e, t) => e.u.flags.silenced || e.u.auras.some((e) => e.id === `skolesperre` && e.school === t),
  ar = (e) => e.flags.incapacitated;
function or(e, t, n, r, i = 0, a = {}) {
  let o = null,
    s = 0.35,
    c = e.board.focus ?? t.target;
  for (let l of t.foes) {
    if (
      D(l.pos, e.u.pos) > r ||
      !e.lands(l, i) ||
      (!a.stun && (l === c || l === t.target)) ||
      !e.fresh(l, n, !!t.under) ||
      (!a.stun &&
        l.auras.some((e) => e.dot && e.end - t.t > i + 0.5 && g[e.id].school !== `gift`) &&
        t.friends.some((t) => t !== e.u && t.targetId === l.id)) ||
      t.friends.some(
        (t) =>
          t !== e.u &&
          t.cast &&
          t.cast.dst === l.id &&
          e.P.coord > 0.5 &&
          [`isfengsel`, `forheks`, `anger`, `forvandling`].includes(t.cast.ability),
      )
    )
      continue;
    let u = 0.5 - D(l.pos, e.u.pos) * 0.01;
    (e.P.ctrl === `nar`
      ? (u += 1 - D(l.pos, e.u.pos) * 0.05)
      : t.under && e.P.ctrl === `valg`
        ? l.targetId === t.under.id
          ? (u += 1.2 + (e.bigOn(l, `angrep`) ? 0.6 : 0))
          : (u += k(l) ? 0.3 : 0)
        : (k(l) && (u += 0.9), e.bigOn(l, `angrep`) && (u += 0.7), l.cast && (u += 0.2)),
      e.freeUsed(l) && (u += 0.2 * e.P.know),
      u > s && ((s = u), (o = l)));
  }
  return o;
}
var sr = (e, t) => (D(t.pos, e.u.pos) - 3.8) / Math.max(0.1, 7 * (t.speed || 1));
function cr(e, t, n) {
  for (let r of t.foes)
    if (
      A(r) &&
      r.targetId === e.u.id &&
      Math.max(e.cc(r), e.left(r, `frostnova`), e.left(r, `rotgrep`), e.left(r, `frostring`)) +
        Math.max(0, sr(e, r)) <
        n * 0.85
    )
      return !1;
  return !0;
}
var lr = (e) => e.duel && e.target?.flags.incapacitated,
  ur = (e, t) => t.reduce((t, n) => (e.hp(n) < e.hp(t) ? n : t));
function dr(e, t, n) {
  let r = t.friends.filter(
    (t) =>
      D(t.pos, e.u.pos) < 29.5 &&
      (t === e.u || S(t.pos.x, t.pos.z, e.u.pos.x, e.u.pos.z)) &&
      (t === e.u || !t.flags.immune),
  );
  if (!r.length) return null;
  let i = ur(e, r);
  return e.hp(i) < n * e.P.heal ? i : null;
}
function fr(e, t, n) {
  let r = null,
    i = 0;
  for (let a of t.friends) {
    if (a.flags.immune || D(a.pos, e.u.pos) > 27 || (a !== e.u && !e.sees(a))) continue;
    let t = e.hunted(a),
      o = e.pressure(a) * 2 + (t ? 0.35 : 0) + (1 - e.hp(a)) * 0.5;
    e.pressure(a) > 0.03 && e.hp(a) < n + (t ? 0.2 : 0) && o > i && ((i = o), (r = a));
  }
  return r;
}
var pr = (e, t, n, r) => e.P.dr > 0 && t.foes.some((e) => ar(e) && D(e.pos, n) < r),
  mr = (e, t) =>
    e.P.coord > 0.7 &&
    t.friends.some((t) => t !== e.u && t.klass === `gnome-mage` && t.cast) &&
    t.foes.some((t) => {
      let n = e.aura(t, `frostnova`);
      return n && !n.spent;
    }),
  hr = (e, t) => {
    let n = { 'orc-warrior': `storm`, 'undead-rogue': `skyggesteg`, 'human-paladin': `frihet` }[t.klass];
    return !n || e.cdLeft(t, n) > 1;
  },
  gr = new Set([
    `stormand`,
    `arkanglod`,
    `gyllenvrede`,
    `vernendehand`,
    `jordskjold`,
    `isbarriere`,
    `forfedre`,
    `frihet`,
    `offerhand`,
  ]);
function _r(e, t, n) {
  if (!e.ready(n)) return null;
  for (let r of t.foes)
    for (let i of r.auras) {
      if (
        !gr.has(i.id) ||
        g[i.id].dispel !== `magi` ||
        i.end - t.t < 1.8 ||
        (i.absorb !== void 0 && i.absorb < 600) ||
        (i.id === `frihet` && r.targetId !== e.u.id)
      )
        continue;
      let a = g[i.id].big === `angrep`,
        o = `tyv` + r.id + i.id + i.start.toFixed(1);
      if (
        (a || r === t.target) &&
        e.noticed(o, i.start) &&
        e.sure(o, e.P.know * (a ? 0.95 : 0.75)) &&
        e.can(n, r)
      )
        return r;
    }
  return null;
}
function ei(e, t, n, r, i = !1) {
  if (!e.ready(n)) return null;
  let a = null,
    o = 0;
  for (let s of t.friends)
    for (let c of s.auras) {
      let l = g[c.id];
      if (!l.harmful || !r.includes(l.dispel) || c.end - t.t < 1.2) continue;
      let u =
        c.dot && c.end - t.t > 5 && s === e.u && i
          ? 1
          : [`incap`, `stun`, `fear`].includes(l.control)
            ? 3
            : (l.control === `silence` && k(s)) || (l.control === `root` && (A(s) || s === e.u))
              ? 2
              : 0;
      !u ||
        (s === e.u && u === 3) ||
        (u > o &&
          e.noticed(`rens` + s.id + c.id + c.start.toFixed(1), c.start) &&
          e.sure(`rens` + s.id + c.id + c.start.toFixed(1), e.P.know) &&
          e.can(n, s) &&
          ((o = u), (a = s)));
    }
  return a;
}
var ti = (e, t) => {
    let n = e.aura(t, `speilvern`);
    return n && e.P.know > 0.5 && e.noticed(`speil` + t.id + n.start, n.start)
      ? !0
      : e.P.know > 0.8 &&
          e.sim.zones.some(
            (n) =>
              n.ability === `slukertotem` &&
              n.team === t.team &&
              D(n.pos, t.pos) <= n.radius &&
              e.noticed(`sluk` + n.id, n.start),
          );
  },
  ni = {
    ildkule: 0.8,
    lavaskudd: 0.8,
    frostbolt: 0.55,
    lynbolt: 0.6,
    kjedelyn: 0.6,
    isfengsel: 0.9,
    forvandling: 0.9,
    forheks: 0.95,
    anger: 0.8,
  };
function ri(e, t, n, r) {
  let i = null,
    a = n;
  for (let t of e.incoming()) {
    let n = (ni[t.c.ability] ?? 0) + (e.hp(t.dst) < 0.4 ? 0.3 : 0);
    n >= a && t.left > 0.1 && r(t) && ((a = n), (i = t));
  }
  return i;
}
var ii = (e, t, n) => t.foes.filter((t) => !t.flags.immune && D(t.pos, e.u.pos) < n).length,
  N = (e, t) => !!(e.aura(t, `frihet`) || e.aura(t, `krigsrus`)),
  ai = {
    trapped(e, t) {
      let n = e.u,
        r = n.flags.feared || n.flags.incapacitated,
        i = t.onMe.length || t.press > 0.05;
      return r &&
        e.cc(n) > 1.3 &&
        e.ready(`jernvilje`) &&
        (i || t.bursting || t.under || (t.target && e.hp(t.target) < 0.5)) &&
        e.use(`jernvilje`)
        ? !0
        : e.ready(`steinhud`) &&
            ((t.low(0.45) && t.press > 0.1) || (n.flags.feared && t.hp < 0.35)) &&
            e.use(`steinhud`);
    },
    reflex(e, t) {
      let n = t.target,
        r = e.u;
      if (
        e.tryKick(
          `nevestot`,
          t.foes.filter((e) => D(e.pos, r.pos) < 4.2),
        )
      )
        return !0;
      if (e.ready(`speilvern`)) {
        let n = ri(e, t, t.hp < 0.5 ? 0.5 : 0.75, (e) => e.dst === r && e.left < 2.2);
        if (n && e.sure(`speilvern` + n.e.id + n.c.start.toFixed(1), e.P.know * 0.85))
          return e.press(`speilvern`);
      }
      let i = t.onMe.filter((e) => A(e) && D(e.pos, r.pos) < 5);
      if (
        !(e.aura(r, `steinhud`) || e.aura(r, `oksevern`)) &&
        t.low(0.42) &&
        t.press > 0.08 &&
        (t.onMe.length || r.flags.rooted)
      ) {
        if (i.length && i.length === t.onMe.length && e.ready(`oksevern`) && !e.ready(`steinhud`))
          return e.press(`oksevern`);
        if (e.ready(`steinhud`)) return e.press(`steinhud`);
        if (i.length && e.ready(`oksevern`)) return e.press(`oksevern`);
      }
      if (
        e.ready(`samlingsrop`) &&
        !t.covered &&
        t.friends.some((t) => e.hp(t) < 0.45 && e.pressure(t) > 0.12 && (e.hunted(t) || e.hp(t) < 0.3))
      )
        return e.press(`samlingsrop`);
      if (e.ready(`dekkvenn`) && !r.flags.rooted && t.hp > 0.4) {
        let i = t.friends.find(
          (n) =>
            n !== r &&
            (n === t.under || (e.hunted(n) && e.hp(n) < 0.75)) &&
            D(n.pos, r.pos) > 4 &&
            e.can(`dekkvenn`, n),
        );
        if (i && !(n && e.hp(n) < 0.25 && t.d < 5)) return e.press(`dekkvenn`, i);
      }
      if (!n) return !1;
      let a =
        n.klass === `gnome-mage`
          ? e.cdLeft(n, `glimt`) > 3
          : n.klass === `orc-shaman` && e.cdLeft(n, `tordenbrak`) > 3;
      if (
        !n.flags.incapacitated &&
        e.tryBurst(t, {
          reach: e.ready(`storm`) ? 5 : 20,
          setup: a && t.d > 6 && !e.ready(`storm`),
          bonus:
            (r.flags.rooted && t.d > 5 ? 0.7 : 0) +
            (t.d > 7 && !e.ready(`storm`) ? 0.4 : 0) +
            (a ? 0.4 : 0),
        })
      )
        return !0;
      if (n.flags.incapacitated) return !1;
      if (e.ready(`storm`) && t.d > 7.3 && e.can(`storm`, n) && (t.d > 10 || n.vel.x || n.vel.z))
        return e.press(`storm`, n);
      if (
        e.ready(`kjempesprang`) &&
        !r.motion &&
        t.d > (t.go ? 5.5 : 7) &&
        t.d < 21 &&
        e.cdLeft(r, `storm`) > 1.5 &&
        !(e.ready(e.big) && e.primed(t)) &&
        (n.moving || t.d > 10)
      ) {
        let t = 0.7 * e.P.aim,
          i = O({ x: n.pos.x + n.vel.x * t, z: n.pos.z + n.vel.z * t }, 1.4),
          a = Math.hypot(i.x - r.pos.x, i.z - r.pos.z),
          o = Math.min(1, 17.5 / (a || 1)),
          s = { x: r.pos.x + (i.x - r.pos.x) * o, z: r.pos.z + (i.z - r.pos.z) * o };
        if (e.can(`kjempesprang`, null, s)) return e.press(`kjempesprang`, null, { ground: s });
      }
      return !1;
    },
    act(e, t) {
      let n = t.target,
        r = e.u;
      if (!n) return;
      let i = ii(e, t, 6),
        a = pr(e, t, r.pos, 6.5);
      if (e.slips(n))
        return (
          (e.getBehind = !0),
          t.d < _.krigsbrol.radius - 1 && e.ready(`krigsbrol`) && e.fresh(n, `frykt`)
            ? e.press(`krigsbrol`)
            : void 0
        );
      if (((e.getBehind = !1), (n.flags.incapacitated && e.P.know > 0.5) || e.use(`nadestot`, n)))
        return;
      if (e.ready(`avvaepning`)) {
        let n = t.foes.find(
          (n) =>
            A(n) &&
            D(n.pos, r.pos) < 4.2 &&
            !n.flags.disarmed &&
            e.cc(n) < 0.4 &&
            (e.bigOn(n, `angrep`) ||
              (t.low(0.5) && n.targetId === r.id && t.press > 0.08) ||
              (t.under && n.targetId === t.under.id)),
        );
        if (n && e.use(`avvaepning`, n)) return;
      }
      let o = e.P.pool > 0.5;
      if (
        o &&
        e.primed(t) &&
        t.d < 4.5 &&
        e.hp(n) > 0.35 &&
        e.ready(`skjelvslag`) &&
        e.fresh(n, `lam`) &&
        e.lands(n, 1.3) &&
        !e.wall(n) &&
        e.can(`sprekk`, n)
      )
        return e.press(`sprekk`, n);
      if (e.ready(`skjelvslag`) && !a) {
        let r = e.tal(`jordsprekk`) ? 11 : _.skjelvslag.radius - 1.5,
          i = t.under && or(e, t, `lam`, r, 0.3, { stun: !0 }),
          a = e
            .near(r, t.foes)
            .find(
              (t) =>
                k(t) &&
                e.lands(t, 0.3) &&
                e.fresh(t, `lam`) &&
                (t !== n || (t.cast && !e.ready(`nevestot`))),
            ),
          o = t.d < r - 1 && e.lands(n, 0.3) && e.fresh(n, `lam`, e.hp(n) < 0.45),
          s = o && (t.bursting || e.primed(t) || e.hp(n) < 0.45 || (!e.freeUsed(n) && e.P.burst < 1)),
          c = i || (a && e.hp(n) < 0.7 ? a : s ? n : t.low(0.4) && t.onMe.find((e) => e === n && o));
        if (c && e.can(`skjelvslag`)) return e.press(`skjelvslag`, c);
      }
      if (!(t.d > 8.1 && !r.motion && e.use(`kastoks`, n))) {
        if (
          e.can(`sprekk`, n) &&
          (t.bursting ||
            n.auras.some((e) => e.absorb > 300) ||
            (e.hp(n) < 0.65 && (n.flags.stunned || e.cdLeft(r, `krigsrus`) > 22)))
        )
          return e.press(`sprekk`, n);
        if (
          !(
            !j(e, n) &&
            !e.held(n) &&
            !N(e, n) &&
            (n.moving || !A(n) || n.klass === `undead-rogue`) &&
            e.P.fill > 0.5 &&
            ((!(t.bursting && t.d < (o ? 4.2 : 3) && (o || e.cc(n) > 0)) && e.use(`knekk`, n)) ||
              (t.d > 4 && t.d < 5.6 && !a && e.use(`jordtramp`)))
          ) &&
          !(t.hp < 0.8 && e.use(`seiershogg`, n)) &&
          !(
            e.ready(`krigsbanner`) &&
            t.d < 6 &&
            t.foes.some((t) => !e.held(t)) &&
            (e.primed(t) || t.bursting || t.low(0.6)) &&
            e.use(`krigsbanner`)
          ) &&
          !(n.klass === `undead-rogue` && e.left(n, `blodhogg`) < 1.5 && e.use(`blodhogg`, n)) &&
          !e.use(`hogg`, n)
        ) {
          if (e.ready(`krigsbrol`)) {
            let i = e
                .near(_.krigsbrol.radius - 1, t.foes)
                .filter(
                  (t) => S(r.pos.x, r.pos.z, t.pos.x, t.pos.z) && e.fresh(t, `frykt`) && e.cc(t) < 0.3,
                ),
              a = i.some((t) => k(t) && t !== n && e.hp(n) < 0.6),
              o = t.under && i.some((e) => e.targetId === t.under.id);
            if (
              i.length &&
              (a ||
                o ||
                (i.length >= 2 && e.hp(n) < 0.8 && e.P.ctrl !== `valg`) ||
                (t.low(0.32) && t.onMe.length) ||
                (t.duel && k(n) && e.hp(n) < 0.4 && n.cast && !e.ready(`nevestot`)))
            )
              return e.press(`krigsbrol`);
          }
          if (
            !(e.hp(n) > 0.2 && e.left(n, `blodhogg`) < 1.5 && e.use(`blodhogg`, n)) &&
            !(i >= 2 && !a && e.use(`jordtramp`))
          ) {
            if (e.can(`virvel`) && !a && !mr(e, t) && (i >= 2 || (t.d < 4.5 && r.res > 44)))
              return e.press(`virvel`);
            e.use(`seiershogg`, n) ||
              (r.res >= 62 - 32 * e.P.fill * (e.cdLeft(r, `hogg`) > 1.2) && e.use(`knekk`, n));
          }
        }
      }
    },
  },
  oi = new Set([`fear`, `incap`]),
  si = {
    trapped(e, t) {
      return t.low(0.4) && t.press > 0.1 && e.use(`andeskall`);
    },
    reflex(e, t) {
      let n = e.u,
        r = t.target,
        i = t.melee;
      if (
        e.tryKick(`vindstot`, t.foes, { weight: 1 }) ||
        (t.low(0.4) && t.press > 0.1 && t.onMe.length && !e.aura(n, `jordskjold`) && e.use(`andeskall`))
      )
        return !0;
      if (e.ready(`forfedre`) && !M(e, `natur`)) {
        let n = dr(e, t, t.duel ? 0.4 : 0.42);
        if (n && e.pressure(n) > 0.05) return e.press(`forfedre`);
      }
      return r &&
        !r.flags.incapacitated &&
        e.tryBurst(t, {
          reach: 26,
          setup: t.duel && e.aura(n, `ladning`)?.stacks >= 2,
          bonus:
            (e.aura(n, `ladning`)?.stacks >= 2 ? 0.25 : 0) +
            (i && i.targetId === n.id && t.meleeD < 9 ? 0.3 : 0) -
            (t.hp < 0.4 ? 0.5 : 0),
        })
        ? !0
        : e.ready(`andelop`) &&
            ((n.flags.rooted && t.onMe.length) ||
              (j(e, n) && i && t.meleeD < 8 && i.targetId === n.id) ||
              (t.t < e.hideUntil && t.press > 0.1))
          ? e.press(`andelop`)
          : !1;
    },
    storm(e, t, n, r, i) {
      let a = t.target,
        o = e.aura(e.u, `ladning`)?.stacks ?? 0,
        s = e.left(a, `flammestot`),
        c = pr(e, t, a.pos, 10);
      return (!n && !c && o >= 3 && e.use(`kjedelyn`, a)) || (!r && s < 1.8 && e.use(`flammestot`, a))
        ? !0
        : !r && s > 1.6 && e.can(`lavaskudd`, a)
          ? e.press(`lavaskudd`, a)
          : !n && !c && o === 0 && e.can(`kjedelyn`, a)
            ? e.press(`kjedelyn`, a)
            : !n && e.can(`lynbolt`, a)
              ? e.press(`lynbolt`, a)
              : !i && e.use(`froststot`, a);
    },
    act(e, t) {
      let n = e.u,
        r = t.target,
        i = t.melee,
        a = i && i.targetId === n.id,
        o = M(e, `natur`),
        s = M(e, `ild`),
        c = M(e, `frost`);
      if (t.go && this.storm(e, t, o, s, c)) return;
      let l = dr(e, t, (t.duel ? mn.sjaman.duel : mn.sjaman.lag) + (t.resting ? 0.25 : 0)),
        u = dr(e, t, 0.99);
      if (!o) {
        if (e.aura(n, `forfedre`) && u && e.hp(u) < 0.6 && e.use(`helbredelse`, u)) return;
        let r = ei(e, t, `rens`, [`magi`]);
        if (r) return e.press(`rens`, r);
        if (
          e.ready(`vekketotem`) &&
          t.friends.find(
            (r) =>
              D(r.pos, n.pos) < 13 &&
              r.auras.some(
                (n) =>
                  oi.has(g[n.id].control) &&
                  n.end - t.t > 2.3 &&
                  e.noticed(`vekk` + r.id + n.start.toFixed(1), n.start),
              ),
          ) &&
          e.use(`vekketotem`)
        )
          return;
        let i =
          e.ready(`slukertotem`) &&
          !e.ready(`vindstot`) &&
          ri(e, t, 0.75, (e) => D(e.dst.pos, n.pos) < 13 && e.left < 1.6);
        if (i && e.sure(`sluk` + i.e.id + i.c.start.toFixed(1), e.P.know * 0.8) && e.use(`slukertotem`))
          return;
        let a = _r(e, t, `utrensk`);
        if (a) return e.press(`utrensk`, a);
        let o = e.ready(`jordskjold`) && fr(e, t, t.duel ? 0.72 : 0.8);
        if (o && e.use(`jordskjold`, o)) return;
      }
      if (
        (l && e.hp(l) < 0.72 && e.pressure(l) > 0.05 && D(l.pos, n.pos) < 10 && e.use(`livstotem`)) ||
        (a &&
          t.meleeD < 6.4 &&
          !e.held(i) &&
          (hr(e, i) || t.press > 0.12 || t.hp < 0.6) &&
          (t.hp < 0.9 || t.press > 0.06) &&
          e.use(`tordenbrak`)) ||
        (a &&
          t.meleeD < 14 &&
          !j(e, i) &&
          !e.held(i) &&
          !N(e, i) &&
          ((!c && e.use(`froststot`, i)) || (t.meleeD < 7.5 && !o && e.use(`lenketotem`)))) ||
        (a &&
          t.meleeD < 11 &&
          !e.held(i) &&
          !N(e, i) &&
          !o &&
          (t.hp < 0.8 || t.hunted) &&
          e.fresh(i, `rot`) &&
          e.use(`rotgrep`, i)) ||
        (r &&
          !o &&
          e.P.pool > 0.5 &&
          e.primed(t) &&
          t.hp > 0.35 &&
          !e.held(r) &&
          !N(e, r) &&
          e.fresh(r, `rot`) &&
          t.d < 24 &&
          e.use(`rotgrep`, r))
      )
        return;
      let d =
        !o && e.ready(`livsbolge`)
          ? t.friends
              .filter(
                (n) =>
                  e.hp(n) < (t.duel ? 0.72 : 0.88) &&
                  e.left(n, `livsbolge`) < 2 &&
                  e.can(`livsbolge`, n),
              )
              .sort((t, n) => e.hp(t) - e.hp(n))[0]
          : null;
      if (d && !(t.bursting && e.hp(d) > 0.6)) return e.press(`livsbolge`, d);
      if (r && !o && e.ready(`forheks`) && !t.foes.some((t) => e.aura(t, `forheks`))) {
        let n = null;
        if (
          (t.duel
            ? (n =
                (t.hp < 0.6 || e.bigOn(r, `angrep`)) &&
                t.d > 4.5 &&
                e.lands(r, 1.5) &&
                !r.flags.rooted &&
                !e.aura(r, `gift`) &&
                e.fresh(r, `fengsel`)
                  ? r
                  : null)
            : (n = or(e, t, `fengsel`, 24.5, 1.5)) &&
              !t.under &&
              (!e.sure(`kontroll` + n.id + Math.floor(t.t / 10), 0.3 + 0.7 * e.coord) ||
                (l && e.hp(l) < 0.45)) &&
              (n = null),
          n && e.can(`forheks`, n) && (e.tal(`hurtigheks`) || cr(e, t, 1.3)))
        )
          return (e.maybeJuke(1.5, t.foes), e.press(`forheks`, n));
      }
      if (!t.duel && !o && t.friends.length > 1 && e.ready(`kjedehjelp`)) {
        let r = t.friends
          .filter((t) => e.hp(t) < 0.78 && D(t.pos, n.pos) < 29 && e.sees(t))
          .sort((t, n) => e.hp(t) - e.hp(n));
        if (
          r.length > 1 &&
          e.hp(r[0]) > 0.3 &&
          D(r[0].pos, r[1].pos) < 13 &&
          cr(e, t, 2) &&
          e.can(`kjedehjelp`, r[0])
        )
          return (e.maybeJuke(2, t.foes), e.press(`kjedehjelp`, r[0]));
      }
      if (
        (lr(t) && t.hp < 0.92 && e.cc(r) > 1 && !o && e.use(`helbredelse`, n)) ||
        (lr(t) && e.cc(r) > 1.9 && e.P.know > 0.5)
      )
        return;
      if (
        l &&
        !o &&
        !(e.sim.dampening > 0.7 && r && e.hp(r) < 0.4) &&
        (cr(e, t, 1.9) || e.hp(l) < 0.55)
      ) {
        if (
          t.friends.filter((t) => e.hp(t) < 0.85 && D(t.pos, l.pos) < 13).length >= 2 &&
          e.hp(l) > 0.35 &&
          e.can(`kjedehjelp`, l)
        )
          return (e.maybeJuke(2, t.foes), e.press(`kjedehjelp`, l));
        if (e.can(`helbredelse`, l)) return (e.maybeJuke(1.9, t.foes), e.press(`helbredelse`, l));
      }
      if (!r) return;
      let f = e.aura(n, `ladning`)?.stacks ?? 0,
        p = pr(e, t, r.pos, 10),
        m = !r.flags.incapacitated,
        h = e.left(r, `flammestot`);
      if (
        !(m && ti(e, r) && ((!c && e.use(`froststot`, r)) || (!s && e.use(`flammestot`, r)))) &&
        !(f >= 3 && !p && !o && e.use(`kjedelyn`, r)) &&
        !(!m && !t.duel && e.P.know > 0.5) &&
        !(!s && h < 1.5 && e.hp(r) > 0.1 && e.use(`flammestot`, r)) &&
        !(
          t.friends.length > 1 &&
          !o &&
          r.moving &&
          !j(e, r) &&
          D(r.pos, n.pos) < 7.5 &&
          t.friends.some((e) => e !== n && A(e) && e.targetId === r.id) &&
          e.use(`lenketotem`)
        )
      ) {
        if (t.bursting || t.bored || cr(e, t, 1.6) || (i && !j(e, i) && !e.held(i))) {
          if (!s && h > 2.2 && (o || f === 0 || f >= 3) && e.can(`lavaskudd`, r))
            return (e.maybeJuke(1.5, t.foes), e.press(`lavaskudd`, r));
          if (!o && f === 0 && !t.bursting && !p && (!t.duel || !cr(e, t, 4)) && e.can(`kjedelyn`, r))
            return (e.maybeJuke(1.4, t.foes), e.press(`kjedelyn`, r));
          if (!c && (r.moving || t.press > 0.1) && !j(e, r) && e.use(`froststot`, r)) return;
          if (!o && e.can(`lynbolt`, r)) return (e.maybeJuke(1.7, t.foes), e.press(`lynbolt`, r));
        }
        if ((c || !e.use(`froststot`, r)) && (s || !e.use(`flammestot`, r))) {
          if (!o && a && t.meleeD < 6 && e.can(`lynbolt`, r))
            return (e.maybeJuke(1.7, t.foes), e.press(`lynbolt`, r));
          if ((o || t.bored) && !s && e.can(`lavaskudd`, r))
            return (e.maybeJuke(1.5, t.foes), e.press(`lavaskudd`, r));
          if (!o && n.res > 1500) {
            let n = ei(e, t, `rens`, [`magi`], !0);
            n && e.press(`rens`, n);
          }
        }
      }
    },
  },
  ci = {
    prep(e) {
      !e.u.stealth && e.can(`snik`) && e.press(`snik`);
    },
    lurk(e, t) {
      let n = e.sim.fightTime,
        r = e.board;
      return !t || e.P.open[1] === 0 || n > 22 || (t.duel && t.foes[0]?.klass === `undead-rogue`)
        ? !1
        : t.friends.length > 1
          ? !t.friends.some((n) => n !== e.u && n.combatUntil > t.t) && n < (r.openAt ?? 10) + 8
          : n < (r.openAt ?? 9);
    },
    sap(e, t) {
      if (
        !e.u.stealth ||
        t.foes.length < 2 ||
        e.P.coord < 0.5 ||
        !e.has(`dvaletak`) ||
        t.foes.some((t) => e.aura(t, `dvaletak`))
      )
        return null;
      let n = t.foes.filter(
        (n) => n.combatUntil <= t.t && !n.stealth && n !== e.board.focus && e.fresh(n, `fengsel`),
      );
      return n.find(k) ?? n[0] ?? null;
    },
    reflex(e, t) {
      let n = e.u,
        r = t.target;
      if (n.stealth) {
        if (this.lurk(e, t)) return !1;
        let i = e.sim.fightTime > 6 && t.friends.some((e) => e !== n && e.combatUntil > t.t);
        return r &&
          !e.sapping &&
          e.can(`skyggesteg`, r) &&
          t.d > 7 &&
          t.d < 21 &&
          (i || t.d < 13 || e.sim.canSee(r.id, n.id)) &&
          e.dr(r, `lam`) >= 0.5 &&
          !(r.klass === `gnome-mage` && e.P.burst > 0.8 && e.cdLeft(r, `glimt`) <= 0 && t.d < 13)
          ? e.press(`skyggesteg`, r)
          : !1;
      }
      if (e.resetUntil > t.t) {
        if ((r && t.d < 9 && e.flee(r), t.hp < 0.8 && e.use(`blodeliksir`))) return !0;
        if (e.can(`snik`)) return ((e.resetUntil = 0), e.press(`snik`));
        if (!r?.flags.incapacitated) e.resetUntil = 0;
        else return !0;
      }
      if (
        e.tryKick(
          `spark`,
          t.foes.filter((e) => D(e.pos, n.pos) < 4.2),
        )
      )
        return !0;
      if (e.ready(`skyggekappe`)) {
        let r = ri(e, t, t.hp < 0.5 ? 0.55 : 0.85, (e) => e.dst === n && e.left < 1),
          i =
            n.flags.rooted &&
            n.auras.some(
              (n) =>
                (n.id === `frostnova` || n.id === `rotgrep` || n.id === `frostring`) &&
                n.end - t.t > 1.5 &&
                e.noticed(`is` + n.start, n.start),
            );
        if (
          (r && e.sure(`kappe` + r.c.start.toFixed(1), e.P.know * 0.8)) ||
          (i && t.d > 4.5) ||
          (t.low(0.35) && t.press > 0.1 && t.onMe.some((e) => !A(e)))
        )
          return e.press(`skyggekappe`);
      }
      let i = e.P.pool > 0.5 && e.cc(r ?? n) < 0.4 && n.combo >= 4 && n.res >= 50;
      if (
        r &&
        e.tryBurst(t, {
          reach: 7,
          setup: e.fresh(r, `lam`) && (i || e.freeUsed(r)),
          bonus:
            (e.dr(r, `lam`) === 1 && e.cc(r) < 0.4 ? 0.35 : 0) +
            (e.P.pool > 0.5 ? (i ? 0.5 : -0.2) : n.res < 45 ? 0.2 : -0.1),
        })
      )
        return !0;
      let a = t.onMe.filter((e) => A(e) && D(e.pos, n.pos) < 5);
      if (
        e.ready(`unnvik`) &&
        !e.aura(n, `snik`) &&
        ((a.length && t.low(0.62) && t.press > 0.1) ||
          (t.onMe.length && t.low(0.42) && t.press > 0.14 && !e.ready(`skyggekappe`)))
      )
        return e.press(`unnvik`);
      if (
        (t.low(0.6) && t.press > 0.04 && !e.aura(n, `gift`) && e.use(`blodeliksir`)) ||
        (r &&
          t.d < 5 &&
          (k(r) || t.foes.some(k)) &&
          (t.bursting || e.hp(r) < 0.65 || (r.cast && e.hp(r) < 0.85)) &&
          e.use(`sargift`))
      )
        return !0;
      if (r && t.d < 4 && e.ready(`roykteppe`)) {
        let i = t.foes.find((t) => k(t) && t !== r && !e.cc(t)),
          a = i && D(i.pos, n.pos) > 6.5 && e.hp(r) < 0.55,
          o = t.low(0.45) && t.onMe.length > 0 && t.onMe.every((e) => D(e.pos, n.pos) > 6);
        if (a || o) return e.press(`roykteppe`);
      }
      if (e.ready(`forsvinn`) && !e.aura(n, `unnvik`) && e.sim.fightTime < 86) {
        let n =
          r && e.hp(r) < 0.6 && e.dr(r, `lam`) === 1 && e.cc(r) <= 0 && !e.ready(`nyrestot`) && t.d < 8;
        if ((t.low(0.28) && t.onMe.length) || n) return e.press(`forsvinn`);
      }
      return r && e.can(`skyggesteg`, r) && t.d > 7.5 && !r.flags.incapacitated && (e.held(n) || t.d > 9)
        ? e.press(`skyggesteg`, r)
        : r &&
            t.d > 7 &&
            !r.flags.incapacitated &&
            e.cdLeft(n, `skyggesteg`) > 2 &&
            !n.flags.rooted &&
            e.sees(r) &&
            e.use(`kvikkfot`)
          ? !0
          : (!r && !n.stealth && e.can(`snik`) && !t.foes.length) ||
              (r && t.d > 16 && e.can(`snik`) && n.combatUntil < t.t)
            ? e.press(`snik`)
            : !1;
    },
    act(e, t) {
      let n = e.u,
        r = t.target;
      if (!r) {
        e.target && n.combo >= 2 && e.left(n, `bladrytme`) < 2 && t.d < 14 && e.use(`bladrytme`);
        return;
      }
      let i = this.sap(e, t);
      if (
        ((e.sapping = i),
        i &&
          (D(i.pos, n.pos) < 4.5 && e.use(`dvaletak`, i, { wait: 0.4 }),
          this.lurk(e, t) || D(i.pos, n.pos) < 9))
      )
        return;
      if (n.stealth) {
        !this.lurk(e, t) && t.d < 4.6 && e.use(`bakhold`, r, { wait: 0.4 });
        return;
      }
      if (
        t.duel &&
        t.low(0.5) &&
        t.d < 6.5 &&
        !n.auras.some((e) => e.dot || e.reveal) &&
        !r.auras.some((e) => e.dot && e.end - t.t > 0.3) &&
        !r.flags.stunned &&
        e.dr(r, `fengsel`) === 1 &&
        e.can(`oyestov`, r)
      )
        return ((e.resetUntil = t.t + 6.2), e.press(`oyestov`, r));
      if (!t.duel && e.ready(`oyestov`) && (t.under || e.hp(r) < 0.65 || t.bursting)) {
        let n = or(e, t, `fengsel`, 6.5, 0.15);
        if (n && (k(n) || t.under) && e.use(`oyestov`, n)) return;
      }
      if (r.flags.incapacitated && e.P.know > 0.5) {
        n.combo >= 2 && e.left(n, `bladrytme`) < 2 && t.d < 12 && e.use(`bladrytme`);
        return;
      }
      let a = e.aura(n, `nattenstime`),
        o = n.combo,
        s = e.cc(r),
        c = e.hp(r) < 0.45,
        l = e.slips(r),
        u = e.tal(`langsnare`) ? 13 : 4.2;
      if (
        t.d < u &&
        r.resType === `mana` &&
        !r.flags.silenced &&
        s < 0.3 &&
        e.fresh(r, `demp`) &&
        (r.cast || t.bursting || e.hp(r) < 0.55) &&
        e.use(`strupegrep`, r)
      )
        return;
      if (t.d > 4.6) {
        (o >= 3 && t.d > 7 && e.left(n, `bladrytme`) < 2 && e.use(`bladrytme`)) ||
          (t.d > 5.5 &&
            !j(e, r) &&
            !N(e, r) &&
            !e.held(r) &&
            (r.moving || n.res > 70) &&
            e.use(`kastedolk`, r)) ||
          (t.d < 6.6 &&
            !pr(e, t, n.pos, 7.5) &&
            (n.res > 60 || t.foes.length > 1) &&
            e.use(`bladvirvel`));
        return;
      }
      if (a?.stacks && e.lands(r, 0.15) && e.fresh(r, `lam`, c) && e.use(`bakhold`, r, { wait: 0.4 }))
        return;
      let d = t.foes.find(
        (t) => t !== r && k(t) && D(t.pos, n.pos) < 4.2 && e.lands(t, 0.15) && e.fresh(t, `lam`),
      );
      if (
        d &&
        o >= 3 &&
        e.hp(r) < 0.45 &&
        e.sure(`nyre` + d.id + Math.floor(t.t / 8), e.coord) &&
        e.use(`nyrestot`, d)
      )
        return;
      if (e.ready(`oregrep`)) {
        let i = t.foes.find(
            (i) =>
              i.cast &&
              !e.ready(`spark`) &&
              D(i.pos, n.pos) < 4.2 &&
              (i !== r || t.duel) &&
              i.cast.end - t.t > 0.3 &&
              e.noticed(`ore` + i.cast.start, i.cast.start),
          ),
          a =
            t.duel &&
            n.res < 42 &&
            !t.bursting &&
            s < 0.2 &&
            e.hp(r) > 0.35 &&
            !e.ready(`nyrestot`) &&
            r.auras.every((e) => !e.dot || e.id === `gift`),
          o = !t.duel && e.near(4.2, t.foes).find((t) => t !== r && k(t) && e.hp(r) < 0.5),
          c = i ?? o ?? (a && t.press > 0.05 ? r : null);
        if (c && e.lands(c, 0.15) && e.fresh(c, `fengsel`) && e.use(`oregrep`, c)) return;
      }
      if (l) {
        ((e.getBehind = !0), o >= 2 && e.left(n, `bladrytme`) < 2 && e.use(`bladrytme`));
        return;
      }
      e.getBehind = !1;
      let f = r.klass === `gnome-mage` && e.P.burst > 0.8 && e.cdLeft(r, `glimt`) <= 0 && !c;
      if (o >= 4 && e.lands(r, 0.15) && e.fresh(r, `lam`, c) && !f && !e.pooling && e.use(`nyrestot`, r))
        return;
      let p = _.innvollsstikk.damage + _.innvollsstikk.damagePerCombo * o;
      (o >= 2 && r.hp < e.bite(r, p) * 1.05 && e.use(`innvollsstikk`, r)) ||
        (o >= 4 &&
          e.hp(r) > 0.45 &&
          !t.bursting &&
          !e.pooling &&
          e.left(r, `blodspor`) < 1.5 &&
          !mr(e, t) &&
          e.use(`blodspor`, r)) ||
        (o >= 5 && !e.pooling && e.use(`innvollsstikk`, r)) ||
        o >= 5 ||
        (o >= 2 &&
          o <= 3 &&
          e.hp(r) > 0.7 &&
          e.left(n, `bladrytme`) < 1 &&
          !t.bursting &&
          e.use(`bladrytme`)) ||
        (r.cast && e.ready(`spark`) && n.res < 45 && e.P.kicks === `valg`) ||
        (ii(e, t, 6.5) >= 2 && !pr(e, t, n.pos, 7.5) && !mr(e, t) && e.use(`bladvirvel`)) ||
        e.use(`nattsnitt`, r);
    },
  },
  li = (e, t) => e.aura(t, `frostnova`) ?? e.aura(t, `frostring`),
  ui = {
    trapped(e, t) {
      let n = e.u,
        r = t.onMe.length || t.press > 0.12,
        i = e.cc(n);
      return !n.flags.stunned ||
        n.flags.incapacitated ||
        !r ||
        i < 0.8 ||
        !e.can(`glimt`) ||
        (e.P.free === `smart` &&
          t.hp > 0.55 &&
          t.foes.some((t) => t.klass === `undead-rogue` && e.cdLeft(t, `nyrestot`) < 2) &&
          e.sim.drFactor(n, `lam`) === 0.5)
        ? !1
        : e.press(`glimt`);
    },
    blocked(e, t) {
      e.aura(e.u, `isblokk`) &&
        t.hp > 0.3 &&
        !e.near(9, t.foes).length &&
        e.left(e.u, `isblokk`) < 3.2 &&
        e.press(`isblokk`);
    },
    reflex(e, t) {
      let n = e.u,
        r = t.target,
        i = t.melee,
        a = n.trail[0],
        o = a ? (a.hp - n.hp) / n.hpMax : 0;
      if (!t.covered && t.low(0.45) && o > 0.22 && e.use(`tilbakespoling`)) return !0;
      if (e.ready(`isblokk`) && t.low(0.2) && t.press > 0.12 && t.foes.length) return e.press(`isblokk`);
      if (e.tryKick(`motformel`, t.foes, { weight: t.duel ? 0.9 : 0.8 })) return !0;
      if (
        e.ready(`speilbilder`) &&
        t.onMe.length &&
        !e.aura(n, `isbarriere`) &&
        (t.hunted || (t.low(0.5) && t.press > 0.1))
      )
        return e.press(`speilbilder`);
      let s = r && li(e, r);
      return (r &&
        e.tryBurst(t, {
          reach: 27,
          bonus:
            (s && !s.spent ? 0.7 : 0) + (i && t.meleeD < 9 && i.targetId === n.id && j(e, i) ? 0.35 : 0),
        })) ||
        (r &&
          !r.flags.incapacitated &&
          !r.flags.immune &&
          !r.flags.cloaked &&
          !M(e, `ild`) &&
          t.d < 19.5 &&
          e.use(`flammesmell`, r))
        ? !0
        : e.ready(`glimt`) &&
            i &&
            t.meleeD < 5 &&
            i.targetId === n.id &&
            !e.held(i) &&
            (n.flags.rooted || j(e, n) || !e.ready(`frostnova`)) &&
            (t.press > 0.06 || t.hp < 0.8)
          ? (e.flee(i), e.press(`glimt`))
          : !1;
    },
    act(e, t) {
      let n = e.u,
        r = t.target,
        i = t.melee,
        a = M(e, `ild`),
        o = M(e, `frost`),
        s = M(e, `arkan`),
        c = i && i.targetId === n.id;
      if (
        !o &&
        !(t.go && t.hp > 0.5) &&
        ((t.onMe.length &&
          (t.press > 0.04 || t.hunted || (t.wary && t.t > e.sim.fightStart + 6) || t.d < 12)) ||
          (t.low(0.6) && t.foes.length)) &&
        e.use(`isbarriere`)
      )
        return;
      if (!s) {
        let a = !t.go && ei(e, t, `losne`, [`forbannelse`]);
        if (a) return e.press(`losne`, a);
        let o = (!t.go || r.auras.some((e) => e.absorb > 900)) && _r(e, t, `magirover`);
        if (o) return e.press(`magirover`, o);
        if (
          e.ready(`losne`) &&
          c &&
          t.meleeD < 5 &&
          t.press > 0.1 &&
          !e.held(i) &&
          j(e, n) &&
          !j(e, i) &&
          !e.ready(`glimt`) &&
          e.use(`losne`, n)
        )
          return;
        let s =
          e.ready(`losne`) &&
          !t.go &&
          t.friends.find(
            (t) =>
              t !== n &&
              A(t) &&
              j(e, t) &&
              !e.held(t) &&
              e.sim.unit(t.targetId) &&
              Math.hypot(
                t.pos.x - e.sim.unit(t.targetId).pos.x,
                t.pos.z - e.sim.unit(t.targetId).pos.z,
              ) > 5 &&
              e.can(`losne`, t),
          );
        if (s && e.noticed(`losne` + s.id + Math.floor(t.t / 5), t.t)) return e.press(`losne`, s);
      }
      let l = n.res / n.resMax;
      if (
        (!s &&
          l < 0.45 &&
          !t.foes.some((t) => e.kickReady(t)) &&
          ((!t.onMe.length && t.press < 0.03) || t.t < e.hideUntil) &&
          e.use(`nykraft`)) ||
        !r
      )
        return;
      if (!o && e.ready(`frostnova`)) {
        let a = e.tal(`fjernfrost`) && t.d < 19.5 && A(r) ? r : null,
          o = i && t.meleeD < 7.8 && !a ? i : a;
        if (
          o &&
          !e.held(o) &&
          e.fresh(o, `rot`, t.hp < 0.5) &&
          !N(e, o) &&
          S(n.pos.x, n.pos.z, o.pos.x, o.pos.z) &&
          (hr(e, o) || t.meleeD < 5.5) &&
          (!a || t.d < 9 || e.primed(t)) &&
          e.use(`frostnova`)
        )
          return;
      }
      if (
        !o &&
        e.P.pool > 0.5 &&
        e.primed(t) &&
        t.d < 8 &&
        !e.held(r) &&
        !N(e, r) &&
        e.fresh(r, `rot`) &&
        e.use(`frostnova`)
      )
        return;
      if (
        !a &&
        i &&
        t.meleeD < 6.5 &&
        c &&
        !e.held(i) &&
        !i.flags.immune &&
        e.fresh(i, `frykt`, t.hp < 0.5) &&
        (!e.ready(`frostnova`) || N(e, i)) &&
        (t.press > 0.05 || t.hp < 0.75) &&
        e.can(`dragepust`)
      )
        return e.press(`dragepust`, i);
      if (
        !o &&
        c &&
        t.meleeD < 8 &&
        !e.held(i) &&
        !j(e, i) &&
        !N(e, i) &&
        !i.flags.cloaked &&
        e.can(`iskjegle`)
      )
        return e.press(`iskjegle`, i);
      if (
        !o &&
        c &&
        t.meleeD > 6.4 &&
        t.meleeD < 15 &&
        !e.held(i) &&
        !N(e, i) &&
        !e.ready(`frostnova`) &&
        e.fresh(i, `rot`) &&
        e.can(`frostring`, null, n.pos)
      )
        return e.press(`frostring`, null, { ground: { x: n.pos.x, z: n.pos.z } });
      let u = li(e, r),
        d = e.aura(n, `arkanglod`),
        f = u ? u.end - t.t : 0,
        p = u && !u.spent,
        m = !e.wakes(r, 0.2);
      if (m && !o && ti(e, r) && e.use(`isspyd`, r)) return;
      if (d?.stacks > 0) {
        let t = p || d.stacks < 2 ? `ildkule` : `frostbolt`;
        for (let n of [t, `frostbolt`, `ildkule`])
          if (m && !(n === `ildkule` ? a : o) && e.use(n, r)) return;
      }
      if (
        (p &&
          !o &&
          f > 1.7 &&
          !e.wakes(r, 1.7) &&
          !(f > 2.6 && !a && e.can(`ildkule`, r)) &&
          e.use(`frostbolt`, r)) ||
        (u && m && (u.spent || f < 1.7) && !o && e.use(`isspyd`, r)) ||
        (m &&
          !a &&
          e.left(r, `brennmerke`) < 0.5 &&
          e.hp(r) > 0.12 &&
          !t.friends.some((e) => e.cast?.dst === r.id && g[e.cast.ability]?.breaks) &&
          e.use(`brennmerke`, r))
      )
        return;
      if (!(d || t.bored || cr(e, t, 1.5) || (i && !j(e, i) && !e.held(i)))) {
        m && !o
          ? e.use(`isspyd`, r)
          : (m && !s && e.use(`arkanstorm`, r)) || (m && !a && e.use(`ildkule`, r));
        return;
      }
      if (!o || !s) {
        let n = t.foes.length > 1 ? or(e, t, `fengsel`, 27, 1.5) : null;
        if (
          (n &&
            !t.under &&
            !e.sure(`kontroll` + n.id + Math.floor(t.t / 10), 0.35 + 0.65 * e.coord) &&
            (n = null),
          t.duel &&
            A(r) &&
            t.d < 14 &&
            t.d > 5 &&
            e.lands(r, 1.5) &&
            !r.flags.rooted &&
            e.fresh(r, `fengsel`) &&
            !e.aura(r, `gift`) &&
            (n = r),
          !t.duel &&
            i &&
            i !== e.board.focus &&
            c &&
            t.meleeD > 5 &&
            e.fresh(i, `fengsel`) &&
            !e.held(i) &&
            (n = i),
          n && !t.foes.some((t) => e.aura(t, `isfengsel`) || e.aura(t, `forvandling`)))
        ) {
          let i =
            !s && e.hp(n) > 0.8 && (n !== r || k(n)) && e.can(`forvandling`, n)
              ? `forvandling`
              : !o && e.can(`isfengsel`, n)
                ? `isfengsel`
                : !s && e.hp(n) > 0.7 && e.can(`forvandling`, n)
                  ? `forvandling`
                  : null;
          if (i) return (e.maybeJuke(1.5, t.foes), e.press(i, n));
        }
      }
      if (t.duel && e.cc(r) > 3 && r.flags.incapacitated && l < 0.7 && !s && e.use(`nykraft`)) return;
      let h = Math.max(e.cc(r), f),
        _ = Math.max(e.left(r, `isfengsel`), e.left(r, `forvandling`));
      if (
        e.ready(`meteor`) &&
        !a &&
        !e.wakes(r, 1.7) &&
        (h > 1.4 ||
          (r.cast && r.cast.end - t.t > 1) ||
          (!r.moving && t.d > 8 && e.sure(`meteor` + Math.floor(t.t / 3), 0.6)))
      ) {
        let t = (function (e, t, n) {
          let r = e.held(t) ? 0 : e.P.aim;
          return { x: t.pos.x + t.vel.x * n * r, z: t.pos.z + t.vel.z * n * r };
        })(e, r, 1.6);
        if (e.can(`meteor`, null, t)) return e.press(`meteor`, null, { ground: t });
      }
      if (!(_ > 2.4 && !t.duel)) {
        if (
          !a &&
          !e.wakes(r, 2.3) &&
          e.can(`ildkule`, r) &&
          (h > 1.6 || cr(e, t, 2.4)) &&
          (j(e, r) || !A(r) || h > 1.6)
        )
          return (e.maybeJuke(2.1, t.foes), e.press(`ildkule`, r));
        if (!(m && !s && (j(e, r) || t.d < 24) && e.use(`arkanstorm`, r))) {
          if (!o && !e.wakes(r, 1.7) && e.can(`frostbolt`, r))
            return (e.maybeJuke(1.6, t.foes), e.press(`frostbolt`, r));
          (a || e.wakes(r, 2.3) || !e.use(`ildkule`, r)) && m && !o && e.use(`isspyd`, r);
        }
      }
    },
  },
  di = new Set([`orc-warrior`, `undead-rogue`, `human-paladin`]),
  fi = {
    'orc-warrior': ai,
    'orc-shaman': si,
    'undead-rogue': ci,
    'gnome-mage': ui,
    'human-paladin': {
      backline(e, t) {
        return t.friends.length > 1 && t.friends.some((t) => e.hp(t) < 0.5) && t.d > 6;
      },
      trapped(e, t) {
        return (
          (t.low(0.45) && t.press > 0.1 && e.use(`helligskjerm`)) ||
          (e.ready(`gudeskjold`) &&
            t.low(0.27) &&
            t.press > 0.1 &&
            !e.aura(e.u, `helligskjerm`) &&
            e.use(`gudeskjold`))
        );
      },
      reflex(e, t) {
        let n = e.u,
          r = t.target;
        if (e.ready(`sistehap`)) {
          let n = dr(e, t, 0.24 + (1 - e.P.save) * 0.3);
          if (n && e.pressure(n) > 0.06 && e.use(`sistehap`, n)) return !0;
        }
        if (e.ready(`gudeskjold`) && t.low(0.2) && t.press > 0.08 && !n.flags.warded)
          return e.press(`gudeskjold`);
        if (
          t.low(0.45) &&
          t.press > 0.1 &&
          t.onMe.length &&
          !e.bigOn(n, `forsvar`) &&
          e.use(`helligskjerm`)
        )
          return !0;
        if (!M(e, `hellig`)) {
          let r = fr(e, t, 0.42 + (1 - e.P.save) * 0.3),
            i = r && !e.bigOn(r, `forsvar`);
          if (
            (i &&
              e.ready(`vernendehand`) &&
              t.foes.some((e) => e.targetId === r.id && di.has(e.klass) && D(e.pos, r.pos) < 7) &&
              e.use(`vernendehand`, r)) ||
            (i && r !== n && t.hp > 0.55 && e.use(`offerhand`, r)) ||
            (t.friends.some(
              (t) =>
                D(t.pos, n.pos) < 9 &&
                e.hp(t) < 0.6 &&
                e.pressure(t) > 0.12 &&
                (e.hunted(t) || e.hp(t) < 0.4),
            ) &&
              !e.aura(n, `helligskjerm`) &&
              !t.covered &&
              e.use(`vernesirkel`))
          )
            return !0;
        }
        if (
          r &&
          !r.flags.incapacitated &&
          e.tryBurst(t, {
            reach: e.P.pool > 0.5 ? 4.5 : 6,
            setup: t.friends.some((t) => e.hp(t) < 0.6),
            bonus:
              (t.friends.some((t) => e.hp(t) < 0.7) ? 0.45 : 0) -
              (e.P.pool > 0.5 && !e.held(r) && !j(e, r) && !A(r) && !e.ready(`ridderspore`) ? 0.4 : 0),
          })
        )
          return !0;
        if (e.ready(`frihet`)) {
          let r = t.friends.find((t) => {
            let r = e.sim.unit(t.targetId);
            return (
              A(t) && D(t.pos, n.pos) < 27 && (t.flags.rooted || (j(e, t) && r && D(t.pos, r.pos) > 4.6))
            );
          });
          if (r && e.noticed(`fri` + r.id + Math.floor(t.t / 4), t.t) && e.use(`frihet`, r)) return !0;
        }
        return !!(
          r &&
          t.d > (t.go ? 5 : 8) &&
          !r.flags.incapacitated &&
          e.mode === `jakt` &&
          !n.flags.rooted &&
          !e.aura(n, `frihet`) &&
          e.use(`ridderspore`)
        );
      },
      act(e, t) {
        let n = e.u,
          r = t.target,
          i = n.flags.immune,
          a = M(e, `hellig`),
          o = t.t > e.sim.fightStart + 14;
        if (
          (r && !r.flags.incapacitated && !a && e.use(`vredeshammer`, r)) ||
          e.tryKick(`skjoldkast`, t.foes, { weight: 0.95 }) ||
          (r &&
            !e.cc(r) &&
            (t.bursting || e.hp(r) < 0.45) &&
            e.dr(r, `demp`) === 1 &&
            (k(r) || t.foes.some((t) => t !== r && k(t) && !e.cc(t) && D(t.pos, r.pos) < 8.5)) &&
            e.use(`skjoldkast`, r))
        )
          return;
        if (!a && !t.go) {
          let n = ei(e, t, `rensendelys`, [`magi`, `gift`]);
          if (n) return e.press(`rensendelys`, n);
        }
        if (t.under && e.ready(`rettferdshammer`)) {
          let n = or(e, t, `lam`, e.tal(`langhammer`) ? 18 : 9.8, 0.15, { stun: !0 });
          if (n && e.use(`rettferdshammer`, n)) return;
        }
        if (e.ready(`blendendelys`) && !a) {
          let r = t.foes.filter(
              (t) =>
                D(t.pos, n.pos) < 7.2 &&
                e.lands(t, 0.2) &&
                e.fresh(t, `fengsel`) &&
                !t.auras.some((e) => e.dot && e.id !== `gift`),
            ),
            i = t.under && r.some((e) => e.targetId === t.under.id),
            a = t.duel && r.length && t.hp < 0.45 && t.press > 0.05;
          if ((i || a) && e.use(`blendendelys`)) return;
        }
        if (r && e.ready(`anger`) && !a && !t.bursting) {
          let n = null;
          if (
            (t.duel
              ? (n =
                  t.hp < 0.55 &&
                  e.lands(r, 1.2) &&
                  !r.flags.rooted &&
                  !e.aura(r, `gift`) &&
                  e.fresh(r, `fengsel`)
                    ? r
                    : null)
              : !(n = or(e, t, `fengsel`, 19.5, 1.2)) ||
                t.under ||
                (k(n) &&
                  (e.hp(r) < 0.8 || e.board.go?.until > t.t || e.primed(t)) &&
                  e.sure(`kontroll` + n.id + Math.floor(t.t / 10), 0.3 + 0.7 * e.coord)) ||
                (n = null),
            n && e.can(`anger`, n))
          )
            return (e.maybeJuke(1.2, t.foes), e.press(`anger`, n));
        }
        let s = dr(
          e,
          t,
          lr(t) && e.cc(r) > 1.2
            ? 0.93
            : i
              ? 0.92
              : (t.duel ? mn.ridder.duel : mn.ridder.lag) +
                (t.resting ? 0.15 : 0) -
                (t.go ? 0.3 : t.bursting ? 0.2 : 0),
        );
        if (lr(t) && !s && e.cc(r) > 0.4 && e.P.know > 0.5) return;
        if (
          (s && i && ((e.goalOverride = null), (e.stand = Math.max(e.stand, t.t + 0.3))),
          s && !a && !(e.sim.dampening > 0.65 && r && e.hp(r) < 0.45))
        ) {
          if (t.friends.length > 1 && e.ready(`lysband`) && e.hp(s) > 0.35 * e.P.heal) {
            let r = t.friends
              .filter((t) => t !== s && t !== n && e.hp(t) < 0.92 && e.can(`lysband`, t))
              .sort((t, n) => e.hp(t) - e.hp(n))[0];
            if (r) return e.press(`lysband`, r);
            if (s !== n && e.hp(n) < 0.6 && e.can(`lysband`, s)) return e.press(`lysband`, s);
          }
          let a = t.foes.some((t) => e.kickReady(t) && (e.P.kicks === `valg` || D(t.pos, n.pos) < 4.5));
          if (
            t.duel &&
            r &&
            !i &&
            t.d < 9.5 &&
            t.hp < 0.5 &&
            e.lands(r, 0.15) &&
            e.fresh(r, `lam`, t.hp < 0.35) &&
            e.use(`rettferdshammer`, r)
          )
            return;
          if (((e.hp(s) < 0.35 && !i) || a) && e.can(`lysglimt`, s))
            return (e.maybeJuke(1.2, t.foes), e.press(`lysglimt`, s));
          if (e.can(`helliglys`, s)) return (e.maybeJuke(2.1, t.foes), e.press(`helliglys`, s));
        }
        if (
          !r ||
          (t.go &&
            t.d > 3.8 &&
            r.moving &&
            e.lands(r, 0.15) &&
            e.fresh(r, `lam`, !0) &&
            e.use(`rettferdshammer`, r))
        )
          return;
        if (e.ready(`rettferdshammer`) && (o || t.hp < 0.35)) {
          let n = e.tal(`langhammer`) ? 18 : 9.8,
            i = !t.duel && e.hp(r) < 0.4 ? or(e, t, `lam`, n, 0.15, { stun: !0 }) : null;
          if (
            (i && i !== r && k(i) && e.use(`rettferdshammer`, i)) ||
            ((e.hp(r) < 0.5 ||
              (e.primed(t) && t.d < (e.P.pool > 0.5 ? 8 : 5)) ||
              (t.duel && r.moving && t.d > 5 && !A(r))) &&
              e.lands(r, 0.15) &&
              e.fresh(r, `lam`, e.hp(r) < 0.35) &&
              e.use(`rettferdshammer`, r))
          )
            return;
        }
        if (r.flags.incapacitated && e.P.know > 0.5) return;
        let c = pr(e, t, n.pos, 6),
          l = ii(e, t, 4.8);
        (ti(e, r) && e.use(`lyspil`, r)) ||
          ((r.flags.stunned || t.bursting) && e.use(`lysdom`, r)) ||
          (!e.slips(r) && !e.wall(r) && e.use(`korsslag`, r)) ||
          e.use(`lysdom`, r) ||
          (l && !c && !mr(e, t) && ((l >= 2 && e.use(`lysvirvel`)) || e.use(`innvigelse`))) ||
          (t.d > 5 && e.use(`lyspil`, r)) ||
          (!t.foes.some(
            (e) => e.flags.incapacitated || (u[e.klass].resType === `mana` && D(e.pos, r.pos) < 14),
          ) &&
            e.use(`skjoldkast`, r)) ||
          (l && !c && !mr(e, t) && e.use(`lysvirvel`)) ||
          e.use(`lyspil`, r);
      },
    },
  },
  pi = new WeakMap(),
  mi = (e, t) => {
    let n = pi.get(e);
    return (
      n ||
        pi.set(
          e,
          (n = [0, 1].map(() => ({
            focus: null,
            focusAt: 0,
            next: 0,
            claims: {},
            go: null,
            engaged: 0,
            openAt: null,
            wing: 1,
            plan: null,
          }))),
        ),
      n[t]
    );
  },
  hi = new WeakMap();
function gi(e) {
  let t = hi.get(e);
  if (
    (t ||
      hi.set(
        e,
        (t = {
          at: -1,
          k: 0,
          rows: new Map(
            e.list.map((e) => [
              e.id,
              {
                hp: new Float32Array(14).fill(1),
                press: new Float32Array(14),
                pos: Array.from({ length: 14 }, () => ({ x: e.pos.x, z: e.pos.z, vx: 0, vz: 0 })),
              },
            ]),
          ),
        }),
      ),
    e.time - t.at > 0.095)
  ) {
    ((t.at = e.time), (t.k = (t.k + 1) % 14));
    for (let n of e.list) {
      let e = t.rows.get(n.id);
      ((e.hp[t.k] = n.hp / n.hpMax), (e.press[t.k] = n.pressure / n.hpMax));
      let r = e.pos[t.k];
      ((r.x = n.pos.x), (r.z = n.pos.z), (r.vx = n.vel.x), (r.vz = n.vel.z));
    }
  }
  return t;
}
var _i = new Set([`helliglys`, `helbredelse`, `lysglimt`, `kjedehjelp`]),
  ea = new Set([`isfengsel`, `forheks`, `anger`, `forvandling`]),
  ta = {
    helliglys: 1,
    helbredelse: 1,
    kjedehjelp: 1,
    lysglimt: 0.9,
    isfengsel: 1,
    forheks: 1,
    anger: 0.9,
    forvandling: 1,
    ildkule: 0.8,
    lavaskudd: 0.8,
    meteor: 0.75,
    arkanstorm: 0.75,
    kjedelyn: 0.6,
    nykraft: 0.7,
    lynbolt: 0.45,
    frostbolt: 0.45,
  },
  na = {
    'orc-warrior': [`skjelvslag`, `storm`],
    'human-paladin': [`rettferdshammer`],
    'undead-rogue': [],
    'gnome-mage': [`frostnova`],
    'orc-shaman': [`rotgrep`],
  },
  ra = { 'gnome-mage': [`ildkule`, `frostbolt`], 'orc-shaman': [`lynbolt`, `lavaskudd`] },
  ia = {
    'orc-warrior': [`avvaepning`, `skjelvslag`, `steinhud`, `krigsbrol`, `oksevern`],
    'orc-shaman': [`rotgrep`, `jordskjold`, `andeskall`, `tordenbrak`],
    'undead-rogue': [`nyrestot`, `oyestov`, `unnvik`, `skyggekappe`],
    'gnome-mage': [`frostnova`, `dragepust`, `speilbilder`, `isbarriere`],
    'human-paladin': [`rettferdshammer`, `blendendelys`, `helligskjerm`, `vernendehand`],
  },
  aa = new Set([
    `meteor`,
    `arkanstorm`,
    `flammesmell`,
    `brennmerke`,
    `kjedelyn`,
    `lavaskudd`,
    `lysdom`,
    `virvel`,
  ]),
  oa = new Set([`stun`, `fear`, `incap`]),
  sa = Object.fromEntries(Object.entries(h).map(([e, t]) => [e, t.filter((e) => _[e].dr)]));
function ca(e, t, n) {
  let r = e.list.filter((e) => e.team === t.team),
    i = r.find((e) => e.control === `player`) ?? null,
    a = un(t.difficulty, t.klass, r.length),
    o = i ? pn(a) : { ...a },
    s = u[t.klass],
    c = fi[t.klass],
    l = mi(e, t.team),
    d = {
      sim: e,
      u: t,
      P: o,
      C: s,
      rng: n,
      board: l,
      ai: c,
      mode: `vent`,
      goal: null,
      target: null,
      why: ``,
      slot: r.indexOf(t) - (r.length - 1) / 2,
      cover: s.healer && !s.melee && e.list.length <= 2 ? 1 - (1 - o.pillar) * 0.3 : o.pillar,
      coord: i ? Math.max(o.coord, 0.85) : o.coord,
      nextThink: 0,
      nextAct: 0,
      nextTarget: 0,
      nextMove: 0,
      intent: null,
      stand: 0,
      faceUntil: 0,
      seen: new Map(),
      dice: new Map(),
      kicks: new Map(),
      hideUntil: 0,
      bias: n.range(-1, 1),
      likes: new Map(),
      moving: !1,
      movedAt: 0,
      restUntil: 0,
      lastSeen: null,
      juke: 0,
      big: s.abilities.find((e) => _[e].big === `angrep`),
      bigSince: null,
      bigDelay: 0,
      taken: 0,
      given: 0,
      hitAt: 0,
      hpWas: t.hp,
      hisWas: 0,
      moodAt: 0,
      storkast: !1,
      loud: -1,
      loadAt: 0,
      loading: null,
      wasBig: !1,
      restTill: 0,
      resetUntil: 0,
      idleSince: null,
      keepAt: 0,
      keepUntil: 0,
      tripAt: 0,
      nextFidget: 0,
      spinDir: n.chance(0.5) ? 1 : -1,
      look: { who: `løp`, face: null, until: 0 },
      turning: !1,
      stillAt: 0,
      offSince: null,
      failed: function (e) {
        (_[e].gcd > 0 && (d.nextAct = Math.min(d.nextAct, f() + 0.12)),
          (d.stand = Math.min(d.stand, f())));
      },
    };
  ir(d);
  let f = () => e.time,
    p = (e, t) => {
      e.size > t && e.delete(e.keys().next().value);
    };
  ((d.noticed = (e, t, r = 1) => {
    let i = d.seen.get(e);
    return (
      i === void 0 && ((i = t + n.bell(o.react[0], o.react[1]) * r), d.seen.set(e, i), p(d.seen, 90)),
      f() >= i
    );
  }),
    (d.sure = (e, t) => {
      let r = d.dice.get(e);
      return (r === void 0 && ((r = n.next()), d.dice.set(e, r), p(d.dice, 90)), r < t);
    }));
  let m = (n) => (e.castTime(t, n) > 0 || n.channel > 0) && !e.canCastMoving(t, n),
    ee = o.keys < 1 ? new Map(s.abilities.map((e) => [e, gn.has(e) ? 0 : n.next()])) : null;
  ((d.has = (n) => e.has(t, n) && (!ee || ee.get(n) <= o.keys) && (!d.only || d.only.has(n))),
    (d.can = (n, r = t, i = null) => {
      let a = _[n];
      if (!d.has(n) || (d.moving && m(a)) || (d.pooling && d.saves(n))) return !1;
      let o = t.cast;
      d.tail && (t.cast = null);
      let s = e.check(t, a, r, i, `gcd`);
      return ((t.cast = o), s === null || s === `facing` || s === `moving`);
    }),
    (d.ready = (e) =>
      d.has(e) && (t.cooldowns[e] ?? 0) <= f() && t.res >= _[e].cost && !(_[e].once && t.used.has(e))),
    (d.tal = (e) => t.talents.has(e)),
    (d.saves = (e) => aa.has(e) && _[e].cd > d.cdLeft(t, d.big) + 0.5),
    (d.cdLeft = (e, t) => Math.max(0, (e.cooldowns[t] ?? 0) - f())));
  let v = gi(e),
    y = Math.min(13, Math.ceil(o.react[0] * 10));
  ((d.hp = (e) => v.rows.get(e.id).hp[(v.k + 14 - y) % 14]),
    (d.pressure = (e = t) => v.rows.get(e.id).press[(v.k + 14 - y) % 14]),
    (d.guess = (e) => {
      let n = e.pos.x - t.pos.x,
        r = e.pos.z - t.pos.z,
        i = Math.hypot(n, r) || 1;
      if (i < 10 && (e.vel.x * n + e.vel.z * r) / i < 2.5)
        return { x: e.pos.x + e.vel.x * 0.15, z: e.pos.z + e.vel.z * 0.15 };
      let a = v.rows.get(e.id).pos[(v.k + 14 - y) % 14],
        s = (y * 0.1 + 0.2) * T(o.know * 1.6 - 0.6, 0, 1);
      return { x: a.x + a.vx * s, z: a.z + a.vz * s };
    }),
    (d.aura = (t, n) => e.aura(t, n)),
    (d.left = (t, n) => {
      let r = e.aura(t, n);
      return r ? r.end - f() : 0;
    }),
    (d.cc = (e) => {
      let t = 0;
      for (let n of e.auras) oa.has(g[n.id].control) && (t = Math.max(t, n.end - f()));
      return t;
    }),
    (d.held = (e) => e.flags.rooted || e.flags.stunned || e.flags.feared),
    (d.bigOn = (e, n) => {
      for (let r of e.auras)
        if (
          g[r.id].big === n &&
          (e.team === t.team ||
            (d.noticed(`stor` + e.id + r.id + r.start.toFixed(1), r.start) &&
              d.sure(`saa` + e.id + r.id + r.start.toFixed(1), o.know)))
        )
          return r;
      return null;
    }),
    (d.hunted = (t) =>
      e.list.some(
        (e) => e.team !== t.team && !e.dead && e.targetId === t.id && !d.cc(e) && d.bigOn(e, `angrep`),
      )),
    (d.freeUsed = (e) => (e.cooldowns.brytfri ?? 0) > f() + 4),
    (d.dr = (t, n) => {
      let r = e.drFactor(t, n);
      return r === 1 || d.sure(`dr` + t.id + n + t.dr[n]?.n, o.know) ? r : 1;
    }),
    (d.fresh = (e, n, r = !1) => {
      if (
        e.flags.immune ||
        ((n === `fengsel` || n === `frykt`) && d.aura(e, `jernvilje`) && o.know > 0.5) ||
        d.wall(e) ||
        (i && i !== t && !i.dead && i.targetId === e.id && !r && te(i, e, n))
      )
        return !1;
      if (o.dr === 0) return !0;
      let a = d.dr(e, n);
      return a === 0
        ? !1
        : a === 1 || o.dr === 1 || r || d.hp(e) < 0.45 || (!!e.cast && _i.has(e.cast.ability));
    }),
    (d.wall = (e) => {
      if (o.know < 0.5 || !(s.resType === `mana` ? e.flags.cloaked : e.flags.warded)) return null;
      let t = d.aura(e, s.resType === `mana` ? `skyggekappe` : `vernendehand`);
      return t &&
        d.noticed(`vegg` + e.id + t.start.toFixed(1), t.start) &&
        d.sure(`vegg` + e.id + t.start.toFixed(1), o.know)
        ? t
        : null;
    }),
    (d.slips = (e) => {
      let n = !e.flags.stunned && (d.aura(e, `unnvik`) ?? d.aura(e, `oksevern`));
      return n &&
        n.end - f() > 0.3 &&
        rn(e, t.pos) < 1.6 &&
        d.noticed(`unnvik` + n.start, n.start) &&
        d.sure(`unnvik` + n.start, o.know)
        ? n
        : null;
    }),
    (d.wakes = (e, t) => o.know > 0.5 && e.flags.incapacitated && d.cc(e) > t + 0.1),
    (d.bite = (e, t) => t * (1 - u[e.klass].armor) * (d.aura(e, `steinhud`) ? 0.6 : 1)));
  let te = (t, n, r) =>
    !d.held(t) &&
    sa[t.klass].some(
      (i) =>
        _[i].dr === r &&
        e.has(t, i) &&
        (t.cooldowns[i] ?? 0) <= f() &&
        D(t.pos, n.pos) < Math.max(_[i].range, _[i].radius) + 4,
    );
  ((d.lands = (e, t) => d.cc(e) < (o.chain ? t + 0.1 : 0.25)),
    (d.incoming = () => {
      let n = [];
      for (let r of e.list) {
        let i = r.cast;
        if (r.team === t.team || r.dead || !i || !i.dst || !e.canSee(t.id, r.id)) continue;
        let a = e.unit(i.dst);
        a?.team === t.team &&
          d.noticed(`kast` + r.id + i.start.toFixed(2), i.start) &&
          n.push({ e: r, c: i, left: i.end - f(), dst: a });
      }
      return n;
    }),
    (d.foes = () => e.list.filter((n) => n.team !== t.team && !n.dead && e.canSee(t.id, n.id))),
    (d.friends = () => e.list.filter((e) => e.team === t.team && !e.dead)),
    (d.near = (e, n) => n.filter((n) => D(n.pos, t.pos) < e)),
    (d.sees = (e) => S(t.pos.x, t.pos.z, e.pos.x, e.pos.z)),
    (d.press = (r, i = t, a = {}) => {
      let s = _[r];
      return (
        (d.intent = {
          id: r,
          target: i?.id ?? null,
          ground: a.ground ?? null,
          until: f() + (a.wait ?? 0.6),
          needFace: (s.target === `enemy` && r !== `skyggesteg`) || s.cone > 0,
          tol: s.cone ? s.cone * 0.6 : 1.25,
          stand: m(s),
          stop: a.stop,
        }),
        s.gcd > 0 &&
          (d.nextAct =
            Math.max(f(), d.tail ? t.cast.end : 0, t.gcdEnd) +
            s.gcd +
            n.bell(o.lag[0], o.lag[1]) * (o.load > 0.5 && (r === d.big || d.aura(t, d.big)) ? 0.45 : 1)),
        o.trip &&
          m(s) &&
          !d.juke &&
          n.chance(o.trip) &&
          (d.tripAt = f() + e.castTime(t, s) * n.range(0.35, 0.8)),
        !0
      );
    }),
    (d.use = (e, n = t, r = {}) => d.can(e, n, r.ground ?? null) && d.press(e, n, r)));
  function ne() {
    let n = d.intent;
    if (!n) return;
    if (f() > n.until) {
      d.intent = null;
      return;
    }
    let r = e.unit(n.target);
    if (
      (n.target && (!r || r.dead)) ||
      (n.stop && r.cast && r.cast.start > n.stop + 0.01 && f() - r.cast.start < o.react[0])
    ) {
      d.intent = null;
      return;
    }
    if (
      (n.stand && (d.stand = Math.max(d.stand, f() + 0.12)),
      (n.needFace && r && ((d.faceUntil = f() + 0.18), (d.faceWho = r), rn(t, r.pos) > n.tol)) ||
        (n.ground && ((d.faceUntil = f() + 0.3), (d.faceWho = { pos: n.ground })),
        n.stand && (t.input.fwd || t.input.strafe || !t.grounded)))
    )
      return;
    e.setInput(t.id, { ability: n.id, on: n.target ?? void 0, ground: n.ground ?? void 0 });
    let i = _[n.id];
    ((i.cast || (i.channel && !i.moving)) &&
      ((d.castAim = r),
      n.stand && (d.stand = Math.max(f(), t.cast?.end ?? 0) + i.cast + i.channel + 0.05)),
      (d.intent = null));
  }
  function b(r) {
    (e.setInput(t.id, { cancel: !0 }),
      (d.stand = 0),
      (d.nextAct = f() + n.range(0.1, 0.3)),
      (d.why = r));
  }
  d.stopCast = b;
  function x(e) {
    let r = D(t.pos, e.pos),
      i = d.hp(e),
      a = d.target === e;
    if (e.flags.immune) return -90 - r;
    if (o.ctrl === `nar`) return -r * 1.4 + (a ? 12 : 0) + (1 - i) * 6;
    let c = l.plan === `press` ? 0.6 : l.plan === `jag` ? 1.5 : 1,
      u = !!l.go && f() < l.go.until,
      p = (1 - i) * 42 + hn[e.klass] - r * (s.melee ? 0.55 : 0.25);
    return (
      i < 0.25 && (p += 18),
      d.sees(e) || (p -= 9 + (a && d.offSince !== null && f() - d.offSince > 3.5 ? 22 * o.swap : 0)),
      d.bigOn(e, `forsvar`) &&
        d.sure(`bytt` + e.id + Math.round(f() / 6), 0.3 + 0.7 * o.swap) &&
        (p -= u && d.sees(e) ? 34 : 14),
      s.melee &&
        (d.aura(e, `unnvik`) || d.aura(e, `oksevern`) || (e.flags.warded && s.id !== `human-paladin`)) &&
        (p -= 24 * o.know),
      d.freeUsed(e) && (p += 10 * o.know),
      e.flags.incapacitated && (p -= 60),
      a && (p += 11 * c),
      d.likes.has(e.id) || d.likes.set(e.id, n.next()),
      p + d.likes.get(e.id) * 34 * (1 - d.coord)
    );
  }
  function re(r) {
    if (!r.length) {
      d.target = null;
      return;
    }
    d.target && (d.target.dead || !r.includes(d.target)) && ((d.target = null), (d.nextTarget = 0));
    let a = d.target && r.length > 1 && o.swap > 0.5 && d.bigOn(d.target, `forsvar`);
    if (
      (a &&
        d.guardSeen !== a &&
        ((d.guardSeen = a), (d.nextTarget = 0), (l.next = Math.min(l.next, f()))),
      i && i !== t)
    ) {
      let n = e.unit(i.targetId);
      !i.dead &&
        n &&
        n.team !== t.team &&
        !n.dead &&
        !n.flags.immune &&
        n !== l.focus &&
        ((l.focus = n), (l.focusAt = f()), (d.nextTarget = Math.min(d.nextTarget, f() + 0.5)));
    }
    let c = i && i !== t && !i.dead && l.focus && !l.focus.dead && i.targetId === l.focus.id;
    if (!c && ((f() >= l.next && !s.healer) || !l.focus || l.focus.dead)) {
      l.next = f() + 1.4;
      let e = null,
        t = -1e9;
      for (let n of r) {
        let r = x(n) + (l.focus === n ? 9 : 0);
        r > t && ((t = r), (e = n));
      }
      e !== l.focus && ((l.focus = e), (l.focusAt = f()));
    }
    if (f() < d.nextTarget && d.target && !d.target.flags.immune && !d.target.flags.incapacitated)
      return;
    d.nextTarget = f() + n.range(0.7, 1.3);
    let u = null,
      p = -1e9;
    for (let e of r) {
      let t = x(e);
      (e === l.focus &&
        d.noticed(`focus` + e.id + l.focusAt, l.focusAt) &&
        (t += (c ? 60 : 26) * d.coord),
        t > p && ((p = t), (u = e)));
    }
    d.target = u;
  }
  function ie(n, r, i) {
    if (o.kicks === `alt`) return 1;
    let a = _i.has(r.ability);
    if (o.kicks === `helb`) return a ? 1 : ea.has(r.ability) ? 0.4 : 0.12;
    let s = ta[r.ability] ?? 0;
    return (
      a && (s *= 1.12 - 0.45 * d.hp(e.unit(r.dst) ?? n)),
      ea.has(r.ability) && r.dst !== t.id && d.hp(e.unit(r.dst) ?? t) > 0.7 && (s *= 0.8),
      s < 0.5 &&
        (u[n.klass].healer || n.klass === `gnome-mage`) &&
        (s *= n.klass === `orc-shaman` ? 0.5 : 0.35),
      r.dst === t.id && d.hp(t) < 0.35 && (s = Math.max(s, 1)),
      s * i
    );
  }
  d.tryKick = (r, i, a = {}) => {
    if (!d.ready(r)) return !1;
    for (let e of i) {
      let i = e.cast,
        s = i && e.id + i.ability + i.start.toFixed(2);
      if (!i || d.kicks.has(s) || !(ta[i.ability] > 0)) continue;
      let c = _[r],
        l = (c.windup ?? 0) + (c.projectile ? D(e.pos, t.pos) / c.projectile.speed : 0) + 0.12,
        u = i.end - i.start - l,
        f = n.bell(o.react[0], o.react[1]),
        m =
          o.kicks === `valg`
            ? Math.max(f, u * n.range(0.3, 0.68))
            : f + n.next() * Math.max(0, u - f - 0.25) * 0.5;
      (d.kicks.set(s, {
        want: n.chance(o.kick * ie(e, i, a.weight ?? 1)) && f < u,
        at: i.start + Math.min(m, Math.max(f, u - 0.2)),
        e,
        start: i.start,
        end: i.end - l + 0.1,
      }),
        p(d.kicks, 30));
    }
    for (let [n, i] of d.kicks) {
      if (!i.want || f() < i.at) continue;
      let a = i.e.cast,
        s = a && a.start === i.start;
      if (
        (d.kicks.delete(n),
        f() > i.end ||
          (!s && f() - i.at > 0.12) ||
          i.e.dead ||
          i.e.flags.immune ||
          !e.canSee(t.id, i.e.id) ||
          !d.can(r, i.e))
      )
        continue;
      let c = l.claims[n];
      if (c && c !== t.id && d.sure(`spark` + n, o.coord)) continue;
      let u = _[r],
        p =
          u.projectile && s
            ? a.end - (u.windup ?? 0) - D(i.e.pos, t.pos) / u.projectile.speed - 0.05
            : 1 / 0;
      if (!(f() > p))
        return ((l.claims[n] = t.id), d.press(r, i.e, { wait: Math.min(0.25, p - f()), stop: i.start }));
    }
    return !1;
  };
  let ae = {
    'orc-warrior': `nevestot`,
    'undead-rogue': `spark`,
    'gnome-mage': `motformel`,
    'orc-shaman': `vindstot`,
  };
  ((d.kickReady = (e) => {
    let n = ae[e.klass];
    return n && !d.held(e) && (e.cooldowns[n] ?? 0) < f() && D(e.pos, t.pos) < _[n].range + 1 ? n : null;
  }),
    (d.maybeJuke = (e, r) => {
      e >= 1.1 &&
        !t.flags.immune &&
        r.some(d.kickReady) &&
        n.chance(o.juke) &&
        (d.juke = f() + e * n.range(0.32, 0.5));
    }));
  function oe() {
    let r = t.cast;
    if (!r || r.channel) return;
    let i = _[r.ability],
      a = e.unit(r.dst),
      s = r.end - f();
    if (d.juke && f() >= d.juke) {
      ((d.juke = 0), b(`narrer`));
      return;
    }
    if (d.tripAt && f() >= d.tripAt) {
      ((d.tripAt = 0),
        b(`gikk i kastet`),
        (d.nextAct = f() + n.range(0.4, 0.9)),
        fe(e.unit(d.target?.id), n.range(0.5, 0.9)));
      return;
    }
    if (o.know < 0.5) return;
    i.target === `enemy` &&
      a &&
      s > 0.25 &&
      (a.flags.immune ||
        (a.flags.incapacitated && d.cc(a) > s + (i.incap ? 2 : 0.7) && e.list.length > 2)) &&
      d.noticed(`imm` + a.id + r.start, r.start) &&
      b(`urørlig`);
    let c = i.target === `enemy` && a && s > 0.2 && s < 2 && d.aura(a, `speilvern`);
    c && c.end - f() > s && o.know > 0.8 && d.noticed(`speil` + a.id + c.start, c.start)
      ? b(`speilet`)
      : i.target === `ally` && a && d.hp(a) > 0.96 && s > 0.3 && b(`fullt liv`);
  }
  ((d.opening = (e, t) => {
    let n = d.cc(e),
      r = t.foes.find((t) => u[t.klass].healer && t !== e),
      i = d.hp(e),
      a = 0;
    return (
      n > 0.8 ? (a += d.freeUsed(e) ? 1.2 : 0.8) : e.flags.rooted && (a += 0.5),
      d.freeUsed(e) && (a += 0.45),
      o.pool && d.spent(e) && (a += 0.35 * o.pool),
      r
        ? (a += d.cc(r) > 1.8 ? (l.plan === `kontroll` ? 1.3 : 1) : r.flags.silenced ? 0.5 : -0.15)
        : u[e.klass].healer || (a += 0.2),
      i < 0.72 && (a += 0.4),
      i < 0.45 && (a += 0.35),
      se(e) && (a += 1.3 * d.coord),
      d.bigOn(e, `forsvar`) && (a -= 0.9 * o.know),
      t.hp < 0.35 && t.onMe.length && (a -= 0.3),
      a
    );
  }),
    (d.spent = (e) =>
      !d.bigOn(e, `forsvar`) &&
      h[e.klass].some((t) => _[t].big === `forsvar` && (e.cooldowns[t] ?? 0) > f() + 6)),
    (d.canSetUp = (e) =>
      na[t.klass].some((n) => d.has(n) && d.cdLeft(t, n) < 4 && d.dr(e, _[n].dr) === 1)));
  let se = (e) => {
    let n = l.go;
    return (
      !!n && n.by !== t.id && n.target === e.id && f() < n.until - 2 && d.noticed(`go` + n.t, n.t, 1.6)
    );
  };
  d.tryBurst = (r, i = {}) => {
    let a = r.target;
    if (!d.ready(d.big)) return ((d.bigSince = null), !1);
    d.bigSince === null &&
      ((d.bigSince = f()), (d.bigDelay = o.burst < 0.2 ? 0 : n.range(1, 12) * (1 - o.burst)));
    let c = f() - d.bigSince;
    if (
      !a ||
      a.flags.immune ||
      a.flags.incapacitated ||
      c < d.bigDelay ||
      r.d > (i.reach ?? 30) ||
      !d.sees(a) ||
      r.resting
    )
      return !1;
    if (o.load > 0.5 && o.burst > 0.2) {
      if (r.t < e.fightStart + 12) return !1;
      if (ra[t.klass]) return ce(a, r);
      if (d.cc(a) < 0.5 && c < 24 && d.hp(a) > 0.25) return !1;
    }
    let p = se(a),
      m = r.foes.find((e) => u[e.klass].healer && e !== a),
      h = 9;
    if (o.burst > 0.5 && !p) {
      if (!d.freeUsed(a) && r.t < Math.max(e.fightStart + 12, l.engaged + 4)) return !1;
      let t = d.cc(a) > 0.8 || (m && d.cc(m) > 1.3) || (a.flags.rooted && !s.melee) || i.setup;
      if (((h = 9 + (d.canSetUp(a) ? 9 * o.pool : 0)), !t && c < h && d.hp(a) > 0.3)) return !1;
    }
    let g = T((c - h) / 20, 0, 0.75);
    return d.opening(a, r) + (i.bonus ?? 0) < 1.45 * o.burst * (1 - g)
      ? !1
      : ((l.go = { target: a.id, by: t.id, t: f(), until: f() + _[d.big].dur }),
        d.press(d.big, t, { wait: 0.3 }));
  };
  function ce(e, r) {
    let i = t.cast,
      a = d.loading;
    if (a)
      return i && i.ability === a.id && i.start >= a.t - 0.01
        ? ((a.on = !0),
          i.end - f() > 0.4
            ? !1
            : ((d.loading = null),
              (l.go = { target: e.id, by: t.id, t: f(), until: f() + _[d.big].dur }),
              d.press(d.big, t, { wait: 0.3 })))
        : ((!a.on && f() < a.t + 1.6) ||
            ((d.loading = null), (d.loadAt = f() + (a.on ? n.range(14, 20) : n.range(2, 4)))),
          !1);
    if (i || f() < d.loadAt || f() < d.nextAct || d.intent || r.d > 26 || d.cc(t) > 0) return !1;
    let o = ra[t.klass].find((t) => d.can(t, e));
    return o
      ? ((d.loading = { id: o, t: f(), on: !1 }),
        (d.moving = !1),
        (d.restUntil = f() + 3),
        (d.why = `lader støtet`),
        (d.tripAt = 0),
        d.press(o, e, { wait: 1.2 }))
      : !1;
  }
  d.primed = (t) => d.ready(d.big) && !t.resting && (o.burst < 0.8 || t.t > e.fightStart + 10);
  function le(e) {
    if (!d.ready(`brytfri`)) return !1;
    let n = null;
    for (let e of t.auras) oa.has(g[e.id].control) && (!n || e.end > n.end) && (n = e);
    if (!n) return !1;
    let r = n.end - f(),
      a = `fri` + n.id + n.start.toFixed(1);
    if (r < 0.6 || !d.noticed(a, n.start)) return !1;
    let c = () => d.press(`brytfri`, t, { wait: 0.3 }),
      l = e.onMe.length || e.press > 0.04;
    if (o.free === `forste`) return r > 0.8 && c();
    if (o.free === `halvt`) return e.hp < 0.5 && l && c();
    if (e.hp < 0.3 && r > 1.2 && l) return c();
    let u =
      e.press * 2.1 + (d.hunted(t) ? 0.45 : 0) + Math.max(0, 0.55 - e.hp) * 1.5 + (r > 2.2 ? 0.12 : 0);
    l || (u -= 0.5);
    for (let n of e.friends)
      n !== t &&
        d.hp(n) < 0.5 &&
        d.pressure(n) > 0.08 &&
        (u += (s.healer ? 0.75 : 0.2) + (d.hunted(n) ? 0.2 : 0) + (n === i ? 0.15 : 0));
    let p = d.aura(t, d.big);
    return (
      p && p.end - f() > 3 && r > 1.3 && e.hp > 0.3 && (u += 0.5),
      o.free === `smart` &&
        r < 2 &&
        e.hp > 0.35 &&
        e.foes.some(
          (e) =>
            D(e.pos, t.pos) < 12 &&
            sa[e.klass].some(
              (t) => _[t].dr === g[n.id].dr && _[t].cd > 15 && (e.cooldowns[t] ?? 0) < f() + 2,
            ),
        ) &&
        (u -= 0.25),
      u > 0.8 && c()
    );
  }
  function ue(e) {
    if (o.burst < 0.8 || !t.flags.rooted || !d.ready(`brytfri`) || !s.melee) return !1;
    let n = 0;
    for (let e of t.auras) g[e.id].control === `root` && (n = Math.max(n, e.end - f()));
    return (
      n > 1.8 &&
      ((e.hp < 0.3 && e.press > 0.12 && e.hunted) ||
        (e.bursting && e.target && e.d > 5 && d.left(t, d.big) > 3)) &&
      d.noticed(`rot` + t.ccEnd, f(), 0.8) &&
      d.press(`brytfri`, t, { wait: 0.3 })
    );
  }
  function de(e) {
    if (
      !o.slip ||
      d.slipFor === d.nextAct ||
      !e.target ||
      e.under ||
      (o.load > 0.5 && e.bursting) ||
      ((d.slipFor = d.nextAct), !n.chance(o.slip))
    )
      return !1;
    let r = h[t.klass].filter((n) => {
      let r = _[n];
      return (
        r.gcd > 0 &&
        r.big !== `angrep` &&
        !(i && r.incap) &&
        d.can(n, r.target === `enemy` ? e.target : t, r.target === `ground` ? e.target.pos : null)
      );
    });
    if (!r.length) return !1;
    let a = n.pick(r),
      s = _[a],
      c = s.target === `ally` && e.friends.length > 1 && n.chance(0.5) ? n.pick(e.friends) : t;
    return d.press(
      a,
      s.target === `enemy` ? e.target : c,
      s.target === `ground` ? { ground: { x: e.target.pos.x, z: e.target.pos.z } } : {},
    );
  }
  function fe(e, r, i = 1) {
    if (t.area !== `arena` || t.flags.rooted || (d.goalOverride && f() < d.goalOverride.until)) return;
    let a, o;
    if (e && s.melee && D(e.pos, t.pos) < 5) {
      let r =
        Math.atan2(t.pos.x - e.pos.x, t.pos.z - e.pos.z) +
        (d.spinDir = n.chance(0.8) ? d.spinDir : -d.spinDir) * n.range(0.5, 1.2) * i;
      ((a = e.pos.x + Math.sin(r) * 1.9), (o = e.pos.z + Math.cos(r) * 1.9));
    } else {
      let r =
          (e ? Math.atan2(e.pos.x - t.pos.x, e.pos.z - t.pos.z) : t.yaw) +
          (d.spinDir = n.chance(0.6) ? d.spinDir : -d.spinDir) * n.range(1, 2.2),
        s = n.range(1.5, 3.5) * i;
      ((a = t.pos.x + Math.sin(r) * s), (o = t.pos.z + Math.cos(r) * s));
    }
    let c = { x: a, z: o, until: f() + r, look: e };
    (O(c, 1.5), S(t.pos.x, t.pos.z, c.x, c.z) && (d.goalOverride = c));
  }
  function C(e) {
    if (t.moving || t.cast || t.flags.rooted || t.stealth || d.mode === `venter`)
      d.stillAt = e.t + n.range(0.7, 1.5);
    else if (e.t > d.stillAt && !d.intent && e.target) {
      ((d.stillAt = e.t + n.range(0.9, 1.8)), fe(e.target, n.range(0.25, 0.5), 0.6));
      return;
    }
    !o.uro ||
      t.cast ||
      t.stealth ||
      d.intent ||
      !e.target ||
      (s.melee && e.d > 5) ||
      e.t < d.nextFidget ||
      d.nextAct - e.t < 0.4 ||
      ((d.nextFidget = e.t + (n.range(1.4, 3.2) * (s.melee ? 1 : 1.7)) / o.uro),
      fe(e.target, n.range(0.45, 0.9)));
  }
  function pe(e) {
    let n = e.melee;
    if (
      !n ||
      o.know < 0.5 ||
      n.targetId !== t.id ||
      e.meleeD > 6.5 ||
      t.cast ||
      t.flags.rooted ||
      !d.held(n) ||
      (d.goalOverride && e.t < d.goalOverride.until)
    )
      return;
    let r = d.cc(n);
    for (let t of n.auras) g[t.id].control === `root` && (r = Math.max(r, t.end - e.t));
    r > 0.7 &&
      d.noticed(`fast` + n.id + Math.round((e.t + r) * 2), e.t, 0.5) &&
      (d.flee(n, Math.min(r - 0.3, (9.5 - e.meleeD) / (7 * (t.speed || 1)))), (d.why = `går unna`));
  }
  function me(e) {
    if (!o.moter || !e.hunted || t.stealth) return !1;
    let n = e.foes.find((e) => e.targetId === t.id && !d.cc(e) && d.bigOn(e, `angrep`));
    if (!n) return !1;
    let r = d.bigOn(n, `angrep`),
      i = `moter` + n.id + r.start.toFixed(1);
    if (!d.sure(i, o.moter) || r.end - e.t < 1.5 || d.met === i) return !1;
    let a = u[n.klass].melee,
      s = D(n.pos, t.pos);
    if (a && s > 9) return !1;
    for (let o of ia[t.klass]) {
      let c = _[o];
      if (
        !((c.gcd > 0 && (t.cast || e.t < t.gcdEnd)) || (c.gcd > 0 && d.intent)) &&
        !(c.dr
          ? !d.fresh(n, c.dr) || d.cc(n) > 0.2 || s > (c.range || c.radius) - 0.6 || !d.sees(n)
          : d.bigOn(t, `forsvar`)) &&
        !(
          (!a && (o === `avvaepning` || o === `unnvik` || o === `vernendehand` || o === `steinhud`)) ||
          (a && o === `skyggekappe`)
        ) &&
        d.can(o, c.target === `enemy` ? n : t)
      )
        return (
          (d.met = i),
          (d.why = `svarer på ` + r.id),
          d.press(o, c.target === `enemy` ? n : t, { wait: 0.4 }),
          a && !t.cast && ((d.keepAt = 7), (d.keepUntil = e.t + Math.min(4, r.end - e.t))),
          !0
        );
    }
    return !1;
  }
  function he(n) {
    if (!(
      t.stealth ||
      t.cast ||
      n.hp < 0.3 ||
      (t.flags.immune && s.healer && n.hp < 0.8) ||
      (d.goalOverride && n.t < d.goalOverride.until)
    ))
      for (let r of e.zones) {
        let e = _[r.ability];
        if (r.team === t.team || !e.stomp || r.end - n.t < 2.2) continue;
        let i = D(r.pos, t.pos),
          a = `totem` + r.id;
        if (
          i > (s.melee ? 9 : 4.5) ||
          (r.ability === `krigsbanner` && i > 5) ||
          (r.ability === `slukertotem` && !n.friends.some((e) => !u[e.klass].melee)) ||
          !d.noticed(a, r.start, 1.3) ||
          !d.sure(a, o.know * (s.melee ? 0.9 : 0.5))
        )
          continue;
        let c = l.claims[a];
        if (!(c && c !== t.id && o.coord > 0.5)) {
          ((l.claims[a] = t.id),
            (d.goalOverride = {
              x: r.pos.x,
              z: r.pos.z,
              until: n.t + i / (7 * (t.speed || 1)) + e.stomp + 0.35,
            }),
            (d.stand = 0),
            (d.why = `tramper ned ` + e.name));
          return;
        }
      }
  }
  function ge(a) {
    if (l.openAt === null) {
      let e = r.length > 1 ? o.open : [0, Math.min(3, o.open[1])];
      ((l.openAt = i ? e[1] + 4 : n.range(e[0], e[1])),
        (l.wing = n.chance(0.5) ? 1 : -1),
        (l.plan = r.length > 2 && o.coord > 0.8 ? n.pick([`jag`, `kontroll`, `press`]) : null));
    }
    if (!l.engaged) {
      let n = i && i !== t && !i.dead && a.foes.some((e) => D(e.pos, i.pos) < 25 && i.area === `arena`);
      if (
        o.open[1] === 0 ||
        e.fightTime > l.openAt ||
        n ||
        a.foes.some((e) => e.area === `arena` && D(e.pos, t.pos) < 21 && d.sees(e)) ||
        e.list.some((n) => !n.dead && n.combatUntil > f() && e.canSee(t.id, n.id))
      )
        l.engaged = f();
      else return !0;
    }
    return !d.noticed(`i gang`, l.engaged, 1.2) && !a.press;
  }
  function _e() {
    let r = d.foes(),
      a = d.friends(),
      p = f();
    (d.pinned ? (d.target = r.find((e) => e.id === t.targetId) ?? null) : re(r),
      d.target &&
        ((d.lastSeen = { x: d.target.pos.x, z: d.target.pos.z, t: p }),
        t.targetId !== d.target.id && e.setInput(t.id, { targetId: d.target.id })),
      d.target && !d.sees(d.target) ? (d.offSince ??= p) : (d.offSince = null));
    let m = (d.ctx = {
        t: p,
        foes: r,
        friends: a,
        target: d.target,
        d: d.target ? D(t.pos, d.target.pos) : 99,
        hp: d.hp(t),
        press: d.pressure(),
        onMe: r.filter(
          (e) => e.targetId === t.id && !d.held(e) && D(e.pos, t.pos) < (u[e.klass].melee ? 9 : 30),
        ),
        melee: null,
        casters: r.filter((e) => !u[e.klass].melee),
        duel: r.length <= 1 && a.length === 1,
        under: null,
      }),
      h = 99;
    for (let e of r)
      if (u[e.klass].melee && !e.flags.incapacitated) {
        let n = D(e.pos, t.pos);
        n < h && ((h = n), (m.melee = e));
      }
    ((m.raw = m.duel && p - e.time + e.fightTime < 25 && !d.met),
      m.raw && (t.hp < t.hpMax || r.some((e) => e.hp < e.hpMax)) && ((d.met = !0), (m.raw = !1)),
      (m.meleeD = h),
      (m.hunted = d.hunted(t)),
      (m.bursting = !!d.aura(t, d.big)),
      (m.resting = p < d.restTill),
      (m.bored = d.idleSince !== null && p - d.idleSince > 0.8 && !m.resting && p >= d.hideUntil),
      m.bored && d.moving && !s.melee && ((d.moving = !1), (d.restUntil = p + 1.5)));
    for (let e of a)
      e !== t &&
        d.hp(e) < 0.5 &&
        d.pressure(e) > 0.08 &&
        (!m.under || d.hp(e) < d.hp(m.under)) &&
        r.every((t) => d.hp(t) > d.hp(e)) &&
        (m.under = e);
    if (
      ((m.wary =
        o.know > 0.9 &&
        !m.hunted &&
        r.some(
          (e) =>
            e.targetId === t.id &&
            !d.held(e) &&
            d.sees(e) &&
            d.cdLeft(e, tt(e)) < 3 &&
            D(e.pos, t.pos) < (u[e.klass].melee ? 12 : 30),
        )),
      (m.covered = o.know > 0.6 && t.auras.some((e) => g[e.id].big === `forsvar` && e.end - p > 0.8)),
      (m.low = (e) =>
        m.hp <
        T(
          e +
            (1 - o.save) * (0.34 + d.bias * 0.12) +
            (m.covered ? (e > 0.3 ? -0.2 : 0) : m.hunted ? o.svar : 0),
          0.06,
          0.95,
        )),
      (d.pooling =
        o.pool > 0 &&
        !m.bursting &&
        !m.resting &&
        !!m.target &&
        d.hp(m.target) > 0.35 &&
        d.has(d.big) &&
        d.cdLeft(t, d.big) < 7 * o.pool),
      (m.soon = d.pooling && !d.ready(d.big)),
      (m.go =
        o.pool > 0.5 &&
        m.bursting &&
        !!m.target &&
        !m.target.flags.immune &&
        !m.target.flags.incapacitated &&
        m.hp > 0.25 &&
        !a.some((e) => d.hp(e) < 0.3 && d.pressure(e) > 0.05)),
      d.wasBig &&
        !m.bursting &&
        m.target &&
        d.hp(m.target) > 0.4 &&
        n.chance(o.rest) &&
        (d.restTill = p + n.range(4, 5.5)),
      (d.wasBig = m.bursting),
      t.flags.stunned || t.flags.feared)
    )
      d.noticed(`cc` + t.ccEnd.toFixed(1), p) && !c.trapped?.(d, m) && le(m);
    else if (t.flags.locked) c.blocked?.(d, m);
    else {
      if (!l.engaged || l.engaged > p - 2) {
        if (ge(m) && !t.stealth) {
          ((d.mode = `venter`), t.area === `arena` && c.wait?.(d, m));
          return;
        }
        d.mode === `venter` && ((d.mode = `jakt`), (d.nextMove = 0));
      }
      if (
        (oe(),
        rt(m),
        he(m),
        s.melee || pe(m),
        C(m),
        !(t.flags.rooted && ue(m)) && !(me(m) || c.reflex?.(d, m)))
      ) {
        if (
          (p >= d.nextMove && !t.cast && ((d.nextMove = p + n.range(0.3, 0.55)), d.planMove(m)),
          (d.tail =
            !!t.cast &&
            !t.cast.channel &&
            o.lag[0] < 0 &&
            t.cast.end - p < 0.2 &&
            !d.juke &&
            !ea.has(t.cast.ability)),
          i &&
            i !== t &&
            !i.dead &&
            d.hp(i) < 0.55 &&
            d.pressure(i) > 0.04 &&
            d.noticed(`hjelp` + Math.floor(p / 6), p, 0.6) &&
            (d.nextAct = Math.min(d.nextAct, Math.max(p, t.gcdEnd))),
          (!t.cast || d.tail) && p >= d.nextAct && !d.intent)
        ) {
          let e = m.target,
            n = e?.flags.immune && e.auras.find((e) => e.id === `isblokk` || e.id === `gudeskjold`);
          (n && o.know > 0.5 && d.noticed(`urørlig` + e.id + n.start, n.start) && (m.target = null),
            e &&
              d.wall(e) &&
              s.id !== `human-paladin` &&
              ((m.target = null),
              s.melee && m.press > 0.02 && ((d.keepAt = 6.5), (d.keepUntil = p + 0.4))),
            i && i !== t && e && nt(e) && (m.target = null),
            (m.go &&= !!m.target),
            de(m) || c.act(d, m),
            d.intent ? (d.idleSince = null) : (d.idleSince ??= p));
        } else (t.cast || d.intent) && (d.idleSince = null);
        d.tail = !1;
      }
    }
  }
  let et = Object.fromEntries(
      Object.entries(h).map(([e, t]) => [e, t.find((e) => _[e].big === `angrep`)]),
    ),
    tt = (e) => et[e.klass];
  function nt(e) {
    let t = o.kind;
    if (
      d.hp(e) > (t ? 0.2 : 0.09) ||
      i.dead ||
      i.targetId !== e.id ||
      d.held(i) ||
      D(i.pos, e.pos) > (u[i.klass].melee ? 6 : 28)
    )
      return !1;
    let n = `drap` + e.id;
    return (d.seen.has(n) || d.seen.set(n, f() + (t ? 3.2 : 1.3)), f() < d.seen.get(n));
  }
  function rt(r) {
    let { t: i } = r,
      a = T((e.fightTime - 75) / 40, 0, 1);
    if (
      r.go ||
      r.raw ||
      a >= 1 ||
      i < d.hideUntil ||
      !r.casters.length ||
      t.stealth ||
      d.sure(`sent` + Math.floor(i / 5), a)
    )
      return;
    for (let e of r.casters) {
      let n = e.cast;
      if (!n || n.dst !== t.id || n.channel || n.end - i < 0.4) continue;
      let a = `gjem` + e.id + n.start.toFixed(2);
      if (
        d.sure(a, d.cover * (ta[n.ability] > 0.7 ? 0.75 : 0.35) * (s.melee && r.d < 6 ? 0.1 : 1)) &&
        nr(t.pos.x, t.pos.z) < 5 &&
        d.noticed(a, n.start) &&
        !(t.cast && t.cast.end - i < 0.6)
      ) {
        (t.cast && b(`søkte dekning`), d.hide(0.9 + n.end - i, `dukker for ` + n.ability));
        return;
      }
    }
    if (i < (d.nextHide ?? 0)) return;
    let o = nr(t.pos.x, t.pos.z);
    r.hunted &&
    !d.bigOn(t, `forsvar`) &&
    !s.melee &&
    o < 9 &&
    ((d.nextHide = i + n.range(4, 8)), n.chance(d.cover * 0.6))
      ? (t.cast && t.cast.end - i > 0.5 && b(`rømmer vinduet`),
        d.hide(n.range(2, 3.5), `rømmer vinduet`))
      : ((r.hp < 0.42 && r.press > 0.05) || (r.resting && r.hp < 0.75 && o < 10 && !s.melee)) &&
        ((d.nextHide = i + n.range(5, 9)),
        ((s.healer && e.dampening < 0.75) || (s.melee && r.d > 12) || (!s.melee && r.meleeD > 12)) &&
          n.chance(d.cover * 0.8) &&
          d.hide(n.range(2.5, 4.5), `såret, søker dekning`));
  }
  let w =
      e.follow && dn[t.difficulty] && !i && r.length === 1 && e.list.length === 2
        ? (e.list.find((e) => e.control === `player`) ?? null)
        : null,
    it = sn.indexOf(t.difficulty),
    [at, ot] = w ? dn[t.difficulty][w.klass] : [0, 0],
    st = w ? (fn[t.difficulty][w.klass]?.[t.klass] ?? 0) : 0;
  function ct() {
    d.moodAt = f() + 1.5;
    let e = d.hitAt ? f() - d.hitAt : 0,
      n = e > 4 ? T(Math.log2((d.taken + 0.06) / (d.given + 0.06)), -1, 1) * Math.min(1, e / 10) : 0;
    Object.assign(o, un(Math.min(it + 1, it + at + st + ot * n), t.klass, 1));
  }
  return (
    (d.advise = () => (
      gi(e),
      (d.intent = null),
      (d.nextAct = d.hideUntil = d.restTill = 0),
      (d.moving = d.wasBig = !1),
      (l.engaged ||= f() - 3),
      _e(),
      d.intent
    )),
    (d.think = () => {
      let r = f();
      (w &&
        (t.hp < d.hpWas && ((d.taken += (d.hpWas - t.hp) / t.hpMax), (d.hitAt ||= r)),
        (d.hpWas = t.hp),
        w.hp < d.hisWas && ((d.given += (d.hisWas - w.hp) / w.hpMax), (d.hitAt ||= r)),
        (d.hisWas = w.hp)),
        w && r >= d.moodAt && ct(),
        gi(e));
      {
        let e = t.cast,
          n = d.loading;
        (n && e && e.ability === n.id && e.start >= n.t - 0.01 && (d.loud = e.start),
          (d.storkast = !!e && e.start === d.loud));
      }
      e.phase === `prep`
        ? d.move()
        : (r >= d.nextThink && ((d.nextThink = r + n.range(o.tick[0], o.tick[1])), _e()),
          t.area === `arena` && !t.flags.stunned && d.dodgeZones(),
          d.move(),
          ne());
    }),
    d
  );
}
var la = {
    'orc-warrior': [`oksevern`, `steinhud`],
    'orc-shaman': [`andeskall`, `jordskjold`],
    'undead-rogue': [`unnvik`, `skyggekappe`],
    'gnome-mage': [`speilbilder`, `isbarriere`],
    'human-paladin': [`vernendehand`, `gudeskjold`],
  },
  ua = (e) => (t, n, r) => {
    let i = ca(t, n, r),
      a = e[n.name];
    return (a && da(i, a, r), i);
  };
function da(e, t, n) {
  let { sim: r, u: i, P: a } = e,
    o = () => r.time,
    s = () => e.target ?? e.foes()[0] ?? null;
  if ((t.pause && (a.lag = a.lag.map((e) => e + t.pause)), t.hode && Object.assign(a, t.hode), t.kan)) {
    let n = e.has;
    e.has = (e) => (t.kan.includes(e) ? r.has(i, e) : n(e));
  }
  if (t.aapner) {
    let n = e.has;
    e.has = (e) => (!i.stealth || t.aapner.includes(e)) && n(e);
  }
  if (t.sparer) {
    let { liv: n, evner: o } = t.sparer,
      s = new Set([e.big, ...o]),
      c = e.has,
      l = !1,
      u = () =>
        l ||
        ((l = r.phase === `fight` && ((!!e.target && e.hp(e.target) < n) || e.hp(i) < 0.35)) &&
          ((a.burst = 0), !0));
    e.has = (e) => (s.has(e) && !u() ? !1 : c(e) || (s.has(e) && r.has(i, e)));
    let d = e.tryBurst;
    e.tryBurst = (e, t) => u() && d(e, t);
  }
  if (t.sloser) {
    let t = e.think,
      n = !1;
    e.think = () => {
      (!n && r.gatesOpen && !i.dead && ((n = !0), r.setInput(i.id, { ability: e.big })), t());
    };
  }
  if (t.svarer) {
    let t = e.tryKick,
      n = null;
    e.tryKick = (r, a, o) => {
      let c = s(),
        l = c && c.targetId === i.id && e.bigOn(c, `angrep`);
      if (l && l !== n) {
        n = l;
        let t = la[i.klass].find((t) => e.ready(t));
        if (t && !e.bigOn(i, `forsvar`)) return e.press(t, i);
      }
      return t(r, a, o);
    };
  }
  if (t.rolig) {
    let t = e.move;
    e.move = () => {
      t();
      let e = s();
      e &&
        i.area === `arena` &&
        Math.hypot(e.pos.x - i.pos.x, e.pos.z - i.pos.z) < 26 &&
        r.los(i, e) &&
        r.setInput(i.id, { fwd: 0, strafe: 0 });
    };
  }
  let c = [];
  if (t.soyle) {
    e.cover = 2.2;
    let r = 0;
    c.push(() => {
      let a = o();
      ((r ||= a + t.soyle.ute),
        a < r ||
          i.cast ||
          e.cc(i) ||
          !e.ctx?.target ||
          (e.hide(t.soyle.inne, `bak søylen`),
          (r = a + t.soyle.inne + t.soyle.ute * n.range(0.8, 1.2))));
    });
  }
  if (
    (t.borte &&
      c.push(() => {
        e.hp(i) < t.borte &&
          !i.flags.stunned &&
          !i.stealth &&
          e.ready(`forsvinn`) &&
          (r.setInput(i.id, { ability: `forsvinn` }), (e.intent = null));
      }),
    t.reiser)
  ) {
    let n = e.has,
      a = () => i.auras.some((e) => e.id === `gudeskjold`),
      s = [`sistehap`, `helligskjerm`, `vernendehand`];
    ((e.has = (e) => !(s.includes(e) && !i.cooldowns.gudeskjold) && n(e)),
      c.push(() => {
        let n = i.used.has(`sistehap`) || !r.has(i, `sistehap`);
        if (a() && n)
          return (
            (e.intent = null),
            r.setInput(
              i.id,
              i.cast?.ability === `helliglys`
                ? { fwd: 0, strafe: 0 }
                : { fwd: 0, strafe: 0, ability: `helliglys`, on: i.id },
            ),
            !0
          );
        let s = a() ? `sistehap` : e.hp(i) < t.reiser && e.ready(`gudeskjold`) ? `gudeskjold` : null;
        s &&
          (r.setInput(i.id, s === `sistehap` ? { ability: s, on: i.id } : { ability: s }),
          (e.intent = null),
          (e.nextAct = o()));
      }));
  }
  if (c.length) {
    let t = e.think;
    e.think = () => {
      if (r.phase === `fight` && !i.dead && i.area === `arena`) {
        for (let e of c) if (e() === !0) return;
      }
      t();
    };
  }
}
var P = [
    {
      id: `knoke`,
      name: `Knoke`,
      title: n(`Portvakten`, `The Gatekeeper`),
      klass: `orc-warrior`,
      paint: `#76803a`,
      arena: `stottannringen`,
      scene: `angrep`,
      how: n(`Stormer inn og bruker alt med en gang.`, `Storms in and uses everything at once.`),
      tip: n(
        `Hold avstand når porten går opp. Etter åtte sekunder er den store evnen hans brukt opp.`,
        `Keep your distance when the gate opens. After eight seconds, his big ability is spent.`,
      ),
      style: { sloser: !0, hode: { burst: 0, save: 0, open: [0, 0], kick: 0 } },
    },
    {
      id: `fnugg`,
      name: `Fnugg`,
      title: n(`Evig lærling`, `Eternal Apprentice`),
      klass: `gnome-mage`,
      paint: `#2b9c9a`,
      arena: `lovegarden`,
      scene: `kontroll`,
      how: n(
        `Står stille og kaster det samme om og om igjen.`,
        `Stands still and casts the same thing over and over.`,
      ),
      tip: n(
        `Avbryt kastet, eller gå bak en søyle før det er ferdig.`,
        `Interrupt the cast, or step behind a pillar before it finishes.`,
      ),
      without: [
        `arkanstorm`,
        `meteor`,
        `isfengsel`,
        `forvandling`,
        `isspyd`,
        `flammesmell`,
        `brennmerke`,
        `frostring`,
        `magirover`,
        `glimt`,
        `frostnova`,
        `losne`,
        `dragepust`,
        `speilbilder`,
      ],
      style: { rolig: !0, hode: { juke: 0, trip: 0, uro: 0, slip: 0, pillar: 0, load: 0, burst: 0 } },
    },
    {
      id: `hvisk`,
      name: `Hvisk`,
      title: n(`Skyggen`, `The Shadow`),
      klass: `undead-rogue`,
      paint: `#2c2a36`,
      arena: `stottannringen`,
      scene: `overlevelse`,
      gives: n(`Lysvåken`, `Wide Awake`),
      icon: `bakhold`,
      how: n(
        `Åpner alltid fra Snik, og forsvinner igjen ved halvt liv.`,
        `Always opens from Stealth, and vanishes again at half health.`,
      ),
      tip: n(
        `Spar Bryt fri til andre gang han lammer deg.`,
        `Save Break Free for the second time he stuns you.`,
      ),
      style: {
        hode: { open: [3, 6] },
        kan: [`bakhold`, `forsvinn`, `nyrestot`, `skyggesteg`, `snik`],
        aapner: [`bakhold`, `skyggesteg`],
        borte: 0.5,
      },
    },
    {
      id: `audun`,
      name: `Audun`,
      title: n(`Muren`, `The Wall`),
      klass: `human-paladin`,
      paint: `#7488a0`,
      arena: `lovegarden`,
      scene: `overlevelse`,
      how: n(
        `Helbreder seg hver gang han er under halvt liv.`,
        `Heals himself whenever he is below half health.`,
      ),
      tip: n(
        `Spar avbruddet til han kaster Helliglys.`,
        `Save your interrupt for when he casts Holy Light.`,
      ),
      without: [`lysglimt`],
      style: { hode: { heal: 1.15 }, kan: [`helliglys`] },
    },
    {
      id: `regnhild`,
      name: `Regnhild`,
      title: n(`Uværet`, `The Tempest`),
      klass: `orc-shaman`,
      paint: `#6a57c4`,
      arena: `stottannringen`,
      scene: `angrep`,
      how: n(`Kaster et par lyn og går bak søylen.`, `Casts a bolt or two and slips behind the pillar.`),
      tip: n(
        `Ikke jag henne rundt søylen. Snu, og møt henne på den andre siden.`,
        `Don't chase her around the pillar. Turn back and meet her on the other side.`,
      ),
      style: { soyle: { ute: 4, inne: 2.4 }, hode: { trip: 0 } },
    },
    {
      id: `harek`,
      name: `Hårek`,
      title: n(`Den tålmodige`, `The Patient One`),
      klass: `orc-warrior`,
      paint: `#8f4424`,
      arena: `stottannringen`,
      scene: `kontroll`,
      gives: n(`Klippefast`, `Rock Solid`),
      icon: `steinhud`,
      how: n(
        `Holder igjen til du er på 70 % liv. Da kommer alt på en gang.`,
        `Holds back until you are at 70% health. Then everything comes at once.`,
      ),
      tip: n(
        `Ha forsvaret og Bryt fri klare når du nærmer deg 70 % liv.`,
        `Have your defensive and Break Free ready as you get close to 70% health.`,
      ),
      style: { sparer: { liv: 0.7, evner: [`skjelvslag`, `krigsbanner`] } },
    },
    {
      id: `tagal`,
      name: `Tagal`,
      title: n(`Stillheten`, `The Silence`),
      klass: `undead-rogue`,
      paint: `#e4dac2`,
      arena: `lovegarden`,
      scene: `kontroll`,
      how: n(
        `Har et svar på alt. Avbryter kast og dukker unna slag.`,
        `Has an answer for everything. Interrupts casts and dodges blows.`,
      ),
      tip: {
        kast: n(
          `Begynn på et kast og stopp det igjen. Når han har brukt avbruddet, er det din tur.`,
          `Start a cast, then stop it. Once he has used his interrupt, it's your turn.`,
        ),
        slag: n(
          `Lokk ut Unnvik først. Slå på den store evnen etterpå.`,
          `Bait out Evade first. Then use your big ability.`,
        ),
      },
      style: {
        svarer: !0,
        hode: { kick: 1, kicks: `alt`, know: 1 },
        kan: [`spark`, `oregrep`, `strupegrep`, `unnvik`, `skyggekappe`],
      },
    },
    {
      id: `eldrun`,
      name: `Eldrun`,
      title: n(`Klanmoren`, `The Clan Mother`),
      klass: `orc-shaman`,
      paint: `#3f9a4e`,
      arena: `stottannringen`,
      scene: `overlevelse`,
      both: n(`Eldrun og Bjelke`, `Eldrun and Bjelke`),
      how: n(`Eldrun helbreder, Bjelke slår.`, `Eldrun heals, Bjelke hits.`),
      tip: {
        kast: n(
          `Ta Bjelke først. Eldrun gjør lite skade alene.`,
          `Go for Bjelke first. Eldrun does little damage alone.`,
        ),
        slag: n(
          `Ta Bjelke først. Eldrun gjør lite skade alene.`,
          `Go for Bjelke first. Eldrun does little damage alone.`,
        ),
        'gnome-mage': n(
          `Ta Eldrun først. Du får ikke has på Bjelke så lenge hun helbreder.`,
          `Go for Eldrun first. You can't bring Bjelke down as long as she is healing.`,
        ),
      },
      without: [`lynbolt`, `kjedelyn`, `lavaskudd`, `stormand`],
      style: { hode: { heal: 1.5 }, kan: [`helbredelse`, `livsbolge`, `livstotem`, `jordskjold`] },
      with: {
        id: `bjelke`,
        name: `Bjelke`,
        klass: `orc-warrior`,
        paint: `#3f9a4e`,
        style: { hode: { burst: 0.4 } },
      },
    },
    {
      id: `glo`,
      name: `Glo`,
      title: n(`Tvillingene`, `The Twins`),
      klass: `gnome-mage`,
      paint: `#e2611c`,
      arena: `lovegarden`,
      scene: `angrep`,
      both: n(`Rim og Glo`, `Rim and Glo`),
      how: n(`Rim fryser deg fast, Glo brenner deg.`, `Rim freezes you in place, Glo burns you.`),
      tip: n(
        `Ta Rim først. Da er det ingen som fryser deg fast mens Glo kaster.`,
        `Go for Rim first. Then no one can freeze you in place while Glo casts.`,
      ),
      without: [
        `frostbolt`,
        `isspyd`,
        `frostnova`,
        `frostring`,
        `isfengsel`,
        `arkanstorm`,
        `forvandling`,
      ],
      style: {
        hode: { burst: 0.3, pool: 0 },
        kan: [`arkanglod`, `ildkule`, `meteor`, `brennmerke`, `flammesmell`, `dragepust`],
      },
      with: {
        id: `rim`,
        name: `Rim`,
        klass: `gnome-mage`,
        paint: `#a5d8f0`,
        without: [`ildkule`, `meteor`, `brennmerke`, `flammesmell`, `arkanstorm`, `isspyd`],
        style: { kan: [`isfengsel`, `frostring`, `frostnova`, `frostbolt`] },
      },
    },
    {
      id: `gudbrand`,
      name: `Gudbrand`,
      title: n(`Den ubeslåtte`, `The Undefeated`),
      klass: `human-paladin`,
      paint: `#d8a426`,
      arena: `lovegarden`,
      scene: `angrep`,
      gives: n(`Mesterbane`, `Master's Bane`),
      icon: `ustoppelig`,
      how: n(
        `Når du tror du har ham, reiser han seg igjen.`,
        `Just when you think you have him, he gets back up.`,
      ),
      tip: n(
        `Spar avbruddet og den store evnen til Gudeskjold er brukt.`,
        `Save your interrupt and your big ability until Divine Aegis has been used.`,
      ),
      style: {
        reiser: 0.3,
        kan: [`gudeskjold`, `sistehap`, `helliglys`],
        hode: { heal: 1.1, moter: 1 },
      },
    },
  ],
  fa = Object.fromEntries(P.map((e, t) => [e.id, Object.assign(e, { n: t + 1 })])),
  pa = {
    'orc-warrior': `audun`,
    'undead-rogue': `audun`,
    'gnome-mage': `audun`,
    'orc-shaman': `harek`,
    'human-paladin': `harek`,
  },
  ma = (e, t) => (e.with ? fa[pa[t]] : null),
  ha = 1.5,
  ga = {
    knoke: -0.4,
    fnugg: -0.55,
    hvisk: 0.1,
    audun: 0.6,
    regnhild: 1.95,
    harek: 2,
    tagal: 1.35,
    eldrun: 2.6,
    glo: 2.8,
    gudbrand: 2.7,
  },
  _a = {
    knoke: [-0.5, 2.1, 0, -0.05, 0.6],
    fnugg: [-0.65, 0.7, -0.05, 0, 2.95],
    hvisk: [-0.9, 1.15, -0.4, 0, 1.1],
    audun: [-0.7, 0.7, -0.7, 0, 0.75],
    regnhild: [0.25, -0.1, 0, -0.25, 0],
    harek: [0.5, 0, 0.6, -1.25, -0.7],
    tagal: [1, -0.65, 1.3, -0.55, 0],
    eldrun: [-0.15, 0, -0.3, 0.1, 0.05],
    glo: [-0.1, 0, 0.1, -0.1, 0.2],
    gudbrand: [0.3, 0.25, 0, -0.25, -0.4],
  },
  eo = [`orc-warrior`, `orc-shaman`, `undead-rogue`, `gnome-mage`, `human-paladin`],
  to = (e, t) => ga[e.id] + (_a[e.id]?.[eo.indexOf(t)] ?? 0),
  no = (e) => P.filter((t) => so(e, t.id)).map((e) => ({ name: e.name, paint: e.paint }));
function ro(e, t, r = 0, i = to(e, t)) {
  let a = Math.max(0, Math.min(3, i)),
    o = Math.max(0, -i),
    s = [e, e.with].filter(Boolean),
    c = ma(e, t),
    l = [{ klass: t, name: n(`Du`, `You`), control: `player` }],
    u = s.map((e) => ({
      klass: e.klass,
      name: e.name,
      control: `bot`,
      difficulty: a,
      without: e.without ?? null,
      paint: e.paint,
    }));
  c && l.push({ klass: c.klass, name: c.name, control: `bot`, difficulty: ha, paint: c.paint });
  let d = ua(Object.fromEntries(s.map((e) => [e.name, { ...e.style, pause: o }])));
  return { teams: r ? [u, l] : [l, u], brains: r ? [d, void 0] : [void 0, d] };
}
var io = (e, t) =>
    typeof e.tip == `string`
      ? e.tip
      : (e.tip[t] ?? e.tip[t === `orc-warrior` || t === `undead-rogue` ? `slag` : `kast`]),
  ao = (e, t = 1e6) => (Number.isFinite(e) && e > 0 ? Math.min(t, Math.floor(e)) : 0),
  oo = (e) => {
    let t = {};
    if (e && typeof e == `object`)
      for (let n of P) {
        let r = e[n.id];
        r &&
          typeof r == `object` &&
          (t[n.id] = { won: ao(r.won), lost: ao(r.lost), best: ao(r.best, 3600) });
      }
    return t;
  },
  so = (e, t) => (e?.[t]?.won ?? 0) > 0,
  co = (e) => {
    let t = P.findIndex((t) => !so(e, t.id));
    return t < 0 ? P.length : t;
  };
function lo(e, t, n, r) {
  if (!fa[t]) return null;
  let i = (e[t] ??= { won: 0, lost: 0, best: 0 });
  if (!n) return (i.lost++, { first: !1, record: !1 });
  let a = !i.won,
    o = Math.max(1, Math.round(r)),
    s = !a && o < i.best;
  return (i.won++, (a || s) && (i.best = o), { first: a, record: s });
}
var { p: F, m: I, s: L, f: uo } = f,
  fo = {
    'orc-warrior': [
      [
        [
          `blodtorst`,
          n(`Blodtørst`, `Thirst for Blood`),
          `krigsrus`,
          { more: 0.5, most: 3 },
          (e) =>
            n(
              `Hvert Hogg som treffer under Krigsrus, gjør at Krigsrus varer ${L(e.more)} lenger, høyst ${L(e.most)} til sammen.`,
              `Each Hew that lands during War Frenzy extends it by ${L(e.more)}, up to ${L(e.most)} in total.`,
            ),
        ],
        [
          `kloyving`,
          n(`Kløyving`, `Cleaving Blow`),
          `sprekk`,
          { reach: 5, part: 0.6 },
          (e) =>
            n(
              `Sprekk kløyver videre: alle fiender innen ${I(e.reach)} foran deg tar ${F(e.part)} av skaden, og rustningen deres sprekker også.`,
              `Crack Armor cleaves on: all enemies within ${I(e.reach)} in front of you take ${F(e.part)} of the damage, and their armor cracks too.`,
            ),
        ],
        [
          `boddel`,
          n(`Bøddel`, `Headsman`),
          `nadestot`,
          { below: 0.35 },
          (e) =>
            n(
              `Nådestøt kan brukes på mål under ${F(e.below)} helse.`,
              `Finishing Blow can be used on targets below ${F(e.below)} health.`,
            ),
        ],
      ],
      [
        [
          `skrens`,
          n(`Bølgebryter`, `Wavebreaker`),
          `storm`,
          { reach: 4, slow: 0.4, dur: 4 },
          (e) =>
            n(
              `Alle fiender du stormer forbi, og de som står innen ${I(e.reach)} når du er framme, går ${F(e.slow)} saktere i ${L(e.dur)}.`,
              `All enemies you charge past, and those within ${I(e.reach)} when you arrive, are slowed by ${F(e.slow)} for ${L(e.dur)}.`,
            ),
        ],
        [
          `jordsprekk`,
          n(`Jordsprekk`, `Split Earth`),
          `skjelvslag`,
          { reach: 14, cone: 0.2 },
          (e) =>
            n(
              `Skjelvslag går i en smal sprekk ${I(e.reach)} rett fram i stedet for en kort og bred bølge.`,
              `Tremor Strike runs ${I(e.reach)} straight ahead in a narrow crack instead of a short, wide wave.`,
            ),
        ],
        [
          `stivavskrekk`,
          n(`Stiv av skrekk`, `Scared Stiff`),
          `krigsbrol`,
          {},
          () =>
            n(
              `De som skremmes av Krigsbrøl, blir stående og skjelve i stedet for å løpe sin vei.`,
              `Enemies feared by War Roar stand there trembling instead of running away.`,
            ),
        ],
      ],
      [
        [
          `steinhjerte`,
          n(`Steinhjerte`, `Heart of Stone`),
          `steinhud`,
          { part: 0.5 },
          (e) =>
            n(
              `Når Steinhud er over, får du tilbake liv for ${F(e.part)} av skaden den sugde opp.`,
              `When Stoneskin ends, you regain health equal to ${F(e.part)} of the damage it absorbed.`,
            ),
        ],
        [
          `ustoppelig`,
          n(`Ustoppelig`, `Unstoppable`),
          `brytfri`,
          { dur: 4 },
          (e) =>
            n(
              `Etter Bryt fri kan ingenting sakke deg eller holde deg fast i ${L(e.dur)}.`,
              `After Break Free, nothing can slow or root you for ${L(e.dur)}.`,
            ),
        ],
        [
          `blodvirvel`,
          n(`Blodvirvel`, `Blood Whirl`),
          `virvel`,
          { part: 0.35 },
          (e) =>
            n(
              `Virvel gir deg tilbake ${F(e.part)} av skaden som liv.`,
              `Whirling Axe heals you for ${F(e.part)} of the damage it deals.`,
            ),
        ],
      ],
    ],
    'orc-shaman': [
      [
        [
          `tilbakelyn`,
          n(`Tilbakelyn`, `Rebound`),
          `kjedelyn`,
          {},
          () =>
            n(
              `Kjedelyn hopper tilbake til målet når det ikke finnes flere fiender i nærheten.`,
              `Chain Lightning jumps back to the target when there are no other enemies nearby.`,
            ),
        ],
        [
          `ledningsevne`,
          n(`Våt til skinnet`, `Soaked to the Skin`),
          `lynbolt`,
          { stacks: 2 },
          (e) =>
            n(
              `Lynbolt gir ${e.stacks} ladninger når målet er sakket av Froststøt.`,
              `Lightning Bolt gives ${e.stacks} charges when the target is slowed by Frost Jolt.`,
            ),
        ],
        [
          `uvaer`,
          n(`Uvær`, `Foul Weather`),
          `stormand`,
          {},
          () =>
            n(
              `Kjedelyn har ingen nedkjøling mens Stormånd er i gang.`,
              `Chain Lightning has no cooldown while Storm Spirit is active.`,
            ),
        ],
      ],
      [
        [
          `islenke`,
          n(`Islenke`, `Ice Shackle`),
          `froststot`,
          { root: 1.5 },
          (e) =>
            n(
              `Froststøt holder målet fast i ${L(e.root)} når det ikke var sakket fra før.`,
              `Frost Jolt roots the target for ${L(e.root)} if it wasn't already slowed.`,
            ),
        ],
        [
          `hurtigheks`,
          n(`Kort forbannelse`, `Short Curse`),
          `forheks`,
          { part: 0.5 },
          (e) =>
            n(
              `Forheks går av med en gang, men varer ${F(e.part)} så lenge.`,
              `Hex is instant, but lasts only ${F(e.part)} as long.`,
            ),
        ],
        [
          `tordenslag`,
          n(`Tordenslag`, `Thunderstruck`),
          `tordenbrak`,
          { stun: 1.5 },
          (e) =>
            n(
              `Tordenbrak lammer fiendene i ${L(e.stun)} i stedet for å kaste dem bort.`,
              `Thundercrack stuns enemies for ${L(e.stun)} instead of knocking them back.`,
            ),
        ],
      ],
      [
        [
          `vandretotem`,
          n(`Vandretotem`, `Wandering Totem`),
          `livstotem`,
          {},
          () =>
            n(
              `Livstotemet svever etter deg i stedet for å stå stille.`,
              `Life Totem floats along with you instead of standing still.`,
            ),
        ],
        [
          `jordblod`,
          n(`Jordblod`, `Earthblood`),
          `jordskjold`,
          { heal: 700 },
          (e) =>
            n(
              `Når Jordskjold går i stykker, helbreder det den som bar det, for ${uo(e.heal)}.`,
              `When Earthen Shield breaks, it heals whoever carried it for ${uo(e.heal)}.`,
            ),
        ],
        [
          `vindgang`,
          n(`Vindgang`, `Windborne`),
          `andelop`,
          {},
          () =>
            n(
              `Du kan kaste mens du går, så lenge Åndeløp varer.`,
              `You can cast while moving for as long as Spirit Run lasts.`,
            ),
        ],
      ],
    ],
    'undead-rogue': [
      [
        [
          `smitte`,
          n(`Smitte`, `Contagion`),
          `nattsnitt`,
          { reach: 5 },
          (e) =>
            n(
              `Giften fra Nattsnitt smitter til alle fiender innen ${I(e.reach)} fra målet.`,
              `The poison from Night Cut spreads to all enemies within ${I(e.reach)} of the target.`,
            ),
        ],
        [
          `blodrus`,
          n(`Blod på tann`, `Taste for Blood`),
          `innvollsstikk`,
          { combo: 2 },
          (e) =>
            n(
              `Innvollsstikk med fem poeng gir deg ${e.combo} kombopoeng tilbake.`,
              `Gut Stab with five points gives you ${e.combo} combo points back.`,
            ),
        ],
        [
          `skyggedans`,
          n(`Skyggedans`, `Dance of Shadows`),
          `nattenstime`,
          {},
          () =>
            n(
              `Skyggesteg har ingen nedkjøling mens Nattens time er i gang.`,
              `Shadow Stride has no cooldown while Hour of Night is active.`,
            ),
        ],
      ],
      [
        [
          `ettersleng`,
          n(`Ettersleng`, `Aftermath`),
          `nyrestot`,
          { slow: 0.6, dur: 4 },
          (e) =>
            n(
              `Når lammelsen fra Nyrestøt slipper, går målet ${F(e.slow)} saktere i ${L(e.dur)}.`,
              `When the stun from Kidney Strike ends, the target is slowed by ${F(e.slow)} for ${L(e.dur)}.`,
            ),
        ],
        [
          `langsnare`,
          n(`Lang snare`, `Long Snare`),
          `strupegrep`,
          { range: 14 },
          (e) =>
            n(
              `Strupegrep er en snare du kaster: den når ${I(e.range)}.`,
              `Throat Grip becomes a snare you throw, with a range of ${I(e.range)}.`,
            ),
        ],
        [
          `stovsky`,
          n(`Støvsky`, `Dust Cloud`),
          `oyestov`,
          { reach: 6, part: 0.5 },
          (e) =>
            n(
              `Øyestøv treffer alle fiender innen ${I(e.reach)} foran deg, men varer ${F(e.part)} så lenge.`,
              `Eye Dust hits all enemies within ${I(e.reach)} in front of you, but lasts only ${F(e.part)} as long.`,
            ),
        ],
      ],
      [
        [
          `ingenrygg`,
          n(`Øyne i nakken`, `Eyes Behind You`),
          `unnvik`,
          {},
          () =>
            n(`Unnvik stopper også angrep som kommer bakfra.`, `Evade also stops attacks from behind.`),
        ],
        [
          `skyggero`,
          n(`Skyggero`, `Rest in Shadow`),
          `snik`,
          { regen: 0.03 },
          (e) =>
            n(
              `Mens du er i skjul, får du tilbake ${F(e.regen)} av livet i sekundet.`,
              `While stealthed, you regain ${F(e.regen)} of your health per second.`,
            ),
        ],
        [
          `lettpafot`,
          n(`Glatt som ål`, `Slick as an Eel`),
          `skyggesteg`,
          {},
          () =>
            n(
              `Skyggesteg river deg løs fra sakking og alt som holder deg fast.`,
              `Shadow Stride tears you free from slows and anything holding you in place.`,
            ),
        ],
      ],
    ],
    'gnome-mage': [
      [
        [
          `stjerneskudd`,
          n(`Stjernefall`, `Falling Stars`),
          `ildkule`,
          { less: 6 },
          (e) =>
            n(
              `Hver Ildkule som treffer kritisk, gjør Meteor klar ${L(e.less)} før.`,
              `Each Fire Orb that crits makes Meteor ready ${L(e.less)} sooner.`,
            ),
        ],
        [
          `treglod`,
          n(`Kort lunte`, `Short Fuse`),
          `arkanglod`,
          { casts: 3, dur: 5 },
          (e) =>
            n(
              `Arkan glød gir ${e.casts} umiddelbare kast, men varer bare ${L(e.dur)}.`,
              `Arcane Glow gives ${e.casts} instant casts, but lasts only ${L(e.dur)}.`,
            ),
        ],
        [
          `stormgang`,
          n(`Stormgang`, `Stormwalk`),
          `arkanstorm`,
          {},
          () => n(`Arkanstorm kan kastes mens du går.`, `Arcane Storm can be cast while moving.`),
        ],
      ],
      [
        [
          `fjernfrost`,
          n(`Fjernfrost`, `Distant Frost`),
          `frostnova`,
          { range: 20 },
          (e) =>
            n(
              `Frostbølge slår ut rundt målet ditt, inntil ${I(e.range)} unna. Uten mål i nærheten slår den ut rundt deg.`,
              `Frost Wave bursts out around your target, up to ${I(e.range)} away. With no target nearby, it bursts out around you.`,
            ),
        ],
        [
          `telehiv`,
          n(`Dyp tele`, `Deep Frost`),
          `isfengsel`,
          { slow: 0.6, dur: 4 },
          (e) =>
            n(
              `Når Isfengsel er over, går målet ${F(e.slow)} saktere i ${L(e.dur)}.`,
              `When Ice Prison ends, the target is slowed by ${F(e.slow)} for ${L(e.dur)}.`,
            ),
        ],
        [
          `dragestorm`,
          n(`Dragestorm`, `Dragon Gale`),
          `dragepust`,
          { h: 9, v: 6.5 },
          () =>
            n(
              `Dragepust kaster fiendene bort fra deg i stedet for å sette dem ut av spill.`,
              `Drakefire Breath blows enemies away from you instead of incapacitating them.`,
            ),
        ],
      ],
      [
        [
          `medvind`,
          n(`Medvind`, `Tailwind`),
          `glimt`,
          { fast: 0.5, dur: 3 },
          (e) =>
            n(
              `Etter Glimt løper du ${F(e.fast)} raskere i ${L(e.dur)}.`,
              `After Blink, you run ${F(e.fast)} faster for ${L(e.dur)}.`,
            ),
        ],
        [
          `skarpis`,
          n(`Skarp is`, `Jagged Ice`),
          `isbarriere`,
          { reach: 6, root: 2 },
          (e) =>
            n(
              `Når Isbarriere går i stykker, fryser fiender innen ${I(e.reach)} fast i ${L(e.root)}.`,
              `When Ice Barrier breaks, enemies within ${I(e.reach)} are frozen in place for ${L(e.root)}.`,
            ),
        ],
        [
          `nykulde`,
          n(`Ny kulde`, `Fresh Chill`),
          `isblokk`,
          {},
          () =>
            n(
              `Når Isblokk er over, er Frostbølge og Glimt klare igjen.`,
              `When Ice Block ends, Frost Wave and Blink are ready again.`,
            ),
        ],
      ],
    ],
    'human-paladin': [
      [
        [
          `strengdom`,
          n(`Streng dom`, `Harsh Verdict`),
          `lysdom`,
          {},
          () =>
            n(
              `Lysdom mot et lammet mål gjør Korsslag klart igjen med en gang.`,
              `Light's Verdict on a stunned target makes Cross Strike ready again at once.`,
            ),
        ],
        [
          `helligmark`,
          n(`Hellig gang`, `Hallowed Steps`),
          `innvigelse`,
          {},
          () =>
            n(
              `Innvigelse følger deg i stedet for å ligge på bakken.`,
              `Hallowed Ground follows you instead of staying where you cast it.`,
            ),
        ],
        [
          `vredeskall`,
          n(`Vredens kall`, `Call of Wrath`),
          `gyllenvrede`,
          {},
          () =>
            n(
              `Gyllen vrede gjør Rettferdshammer klar igjen.`,
              `Golden Wrath makes Righteous Hammer ready again.`,
            ),
        ],
      ],
      [
        [
          `langhammer`,
          n(`Kastet dom`, `Thrown Judgment`),
          `rettferdshammer`,
          { range: 20, less: 1 },
          (e) =>
            n(
              `Rettferdshammer når ${I(e.range)}, men lammer ${L(e.less)} kortere.`,
              `Righteous Hammer reaches ${I(e.range)}, but stuns for ${L(e.less)} less.`,
            ),
        ],
        [
          `tungtskjold`,
          n(`Tungt skjold`, `Heavy Shield`),
          `skjoldkast`,
          { more: 1.5 },
          (e) =>
            n(
              `Skjoldkast spretter ikke videre, men demper målet ${L(e.more)} lenger.`,
              `Shield Throw no longer bounces, but silences the target for ${L(e.more)} longer.`,
            ),
        ],
        [
          `dypanger`,
          n(`Dyp anger`, `Deep Remorse`),
          `anger`,
          { hold: 0.06 },
          (e) =>
            n(
              `Anger tåler litt: den slipper først når målet har tatt ${F(e.hold)} av livet i skade.`,
              `Remorse can take a little: it only breaks once the target has lost ${F(e.hold)} of its health to damage.`,
            ),
        ],
      ],
      [
        [
          `deltlys`,
          n(`Delt lys`, `Shared Light`),
          `lysglimt`,
          { part: 0.5 },
          (e) =>
            n(
              `Når Lysglimt helbreder en venn, får du ${F(e.part)} av det samme.`,
              `When Glint of Light heals an ally, you get ${F(e.part)} of the same healing.`,
            ),
        ],
        [
          `sammenfri`,
          n(`Fri sammen`, `Free Together`),
          `frihet`,
          {},
          () => n(`Frihet på en venn virker også på deg.`, `Freedom on an ally also works on you.`),
        ],
        [
          `skarptskjold`,
          n(`Stridsskjold`, `Battle Aegis`),
          `gudeskjold`,
          { part: 0.7 },
          (e) =>
            n(
              `Du gjør full skade under Gudeskjold, men det varer ${F(e.part)} så lenge.`,
              `You deal full damage during Divine Aegis, but it lasts only ${F(e.part)} as long.`,
            ),
        ],
      ],
    ],
  },
  po = [
    [`angrep`, n(`Angrep`, `Offense`)],
    [`kontroll`, n(`Kontroll`, `Control`)],
    [`overlevelse`, n(`Overlevelse`, `Survival`)],
  ],
  mo = Object.fromEntries(
    Object.entries(fo).map(([e, t]) => [
      e,
      t.map((t, n) => ({
        id: po[n][0],
        name: po[n][1],
        choices: t.map(([t, n, r, i, a]) => {
          if (_[r].klass !== e && _[r].klass !== `alle`)
            throw Error(`Talentet ` + t + ` hører ikke til ` + e);
          return { id: t, name: n, ability: r, n: i, desc: a(i), ready: !0 };
        }),
      })),
    ]),
  ),
  ho = Object.fromEntries(
    Object.values(mo)
      .flat()
      .flatMap((e) => e.choices.map((e) => [e.id, e])),
  ),
  R = (e) => F(Math.abs(e)),
  z = (e, t, n, r) => ({ pct: e, fields: [].concat(t), per: n, text: r }),
  B = (e, t = `damage`) =>
    z(!0, t, e, (e, t) =>
      n(`${t.name} gjør ${R(e)} mer skade.`, `${t.name} deals ${R(e)} more damage.`),
    ),
  V = (e) =>
    z(!1, `cd`, -e, (e, t) =>
      n(
        `Nedkjølingen på ${t.name} er ${L(-e)} kortere.`,
        `The cooldown of ${t.name} is ${L(-e)} shorter.`,
      ),
    ),
  go = (e) =>
    z(!1, `range`, e, (e, t) =>
      n(`${t.name} når ${I(e)} lenger.`, `${t.name} reaches ${I(e)} farther.`),
    ),
  _o = (
    e,
    t = `dur`,
    r = (e, t) => n(`${t.name} varer ${L(e)} lenger.`, `${t.name} lasts ${L(e)} longer.`),
  ) => z(!1, t, e, r),
  es = (e) => z(!0, `hp`, e, (e) => n(`Du har ${R(e)} mer helse.`, `You have ${R(e)} more health.`)),
  ts = (e) =>
    z(!0, `absorb`, e, (e, t) =>
      n(`${t.name} suger opp ${R(e)} mer skade.`, `${t.name} absorbs ${R(e)} more damage.`),
    ),
  ns = (e, t = `heal`) =>
    z(!0, t, e, (e, t) => n(`${t.name} helbreder ${R(e)} mer.`, `${t.name} heals ${R(e)} more.`)),
  rs = (e, t) =>
    z(!1, `cost`, -e, (e, r) =>
      n(`${r.name} koster ${uo(-e)} mindre ${t}.`, `${r.name} costs ${uo(-e)} less ${t}.`),
    ),
  is = {
    'orc-warrior': [
      [
        [`tungarm`, n(`Tung arm`, `Heavy Arm`), `hogg`, B(0.02)],
        [`slipteegg`, n(`Slipt egg`, `Honed Edge`), `sprekk`, V(1)],
        [`sisteord`, n(`Siste ord`, `Last Word`), `nadestot`, rs(4, n(`raseri`, `rage`))],
      ],
      [
        [`langttillop`, n(`Langt tilløp`, `Long Run-Up`), `storm`, go(1)],
        [`tungtramp`, n(`Tungt nedslag`, `Heavy Impact`), `skjelvslag`, V(1)],
        [`hesstemme`, n(`Hes stemme`, `Hoarse Voice`), `krigsbrol`, V(2)],
      ],
      [
        [`tykkhud`, n(`Tykk hud`, `Thick Skin`), `steinhud`, _o(0.4)],
        [`seigblod`, n(`Seigt blod`, `Tough Blood`), null, es(0.01), `brytfri`],
        [
          `langeark`,
          n(`Lange armer`, `Long Arms`),
          `virvel`,
          z(!1, `radius`, 0.5, (e, t) =>
            n(`${t.name} når ${I(e)} lenger ut.`, `${t.name} hits ${I(e)} farther out.`),
          ),
        ],
      ],
    ],
    'orc-shaman': [
      [
        [`tungluft`, n(`Tung luft`, `Heavy Air`), `kjedelyn`, B(0.02)],
        [`skarptlyn`, n(`Skarpt lyn`, `Sharp Lightning`), `lynbolt`, B(0.02)],
        [`uroligand`, n(`Urolig ånd`, `Restless Spirit`), `stormand`, V(1.5)],
      ],
      [
        [
          `seigfrost`,
          n(`Seig frost`, `Clinging Frost`),
          `froststot`,
          _o(0.4, `slowDur`, (e, t) =>
            n(
              `Sakkingen fra ${t.name} varer ${L(e)} lenger.`,
              `The slow from ${t.name} lasts ${L(e)} longer.`,
            ),
          ),
        ],
        [`ondtoye`, n(`Ondt øye`, `Evil Eye`), `forheks`, V(1)],
        [`raskhand`, n(`Rullende torden`, `Rolling Thunder`), `tordenbrak`, V(1)],
      ],
      [
        [`friskkilde`, n(`Frisk kilde`, `Fresh Spring`), `livstotem`, ns(0.03, `tickHeal`)],
        [`fastjord`, n(`Fast jord`, `Firm Earth`), `jordskjold`, ts(0.03)],
        [`lettand`, n(`Lett ånd`, `Nimble Spirit`), `andelop`, V(1)],
      ],
    ],
    'undead-rogue': [
      [
        [`kvassedolker`, n(`Kvasse dolker`, `Keen Daggers`), `nattsnitt`, B(0.02)],
        [
          `dypestikk`,
          n(`Dype stikk`, `Deep Stabs`),
          `innvollsstikk`,
          B(0.02, [`damage`, `damagePerCombo`]),
        ],
        [`langnatt`, n(`Tidlig mørke`, `Early Nightfall`), `nattenstime`, V(1.5)],
      ],
      [
        [`blindvinkel`, n(`Blindvinkel`, `Blind Spot`), `nyrestot`, V(0.7)],
        [`lettgrep`, n(`Lett grep`, `Light Grip`), `strupegrep`, rs(3, n(`energi`, `energy`))],
        [`langthand`, n(`Lang hånd`, `Long Reach`), `oyestov`, go(1)],
      ],
      [
        [`mykerygg`, n(`Myk rygg`, `Supple Spine`), `unnvik`, _o(0.3)],
        [`harddod`, n(`Hard å drepe`, `Hard to Kill`), null, es(0.01), `snik`],
        [`kortvei`, n(`Kort vei`, `Shortcut`), `skyggesteg`, V(1)],
      ],
    ],
    'gnome-mage': [
      [
        [`hetflamme`, n(`Het flamme`, `Hot Flame`), `ildkule`, B(0.02)],
        [`klarttanke`, n(`Klar tanke`, `Clear Mind`), `arkanglod`, V(1)],
        [`tettregn`, n(`Tett regn`, `Downpour`), `arkanstorm`, V(0.5)],
      ],
      [
        [`raskrim`, n(`Rask rim`, `Quick Rime`), `frostnova`, V(0.7)],
        [`langkulde`, n(`Lang kulde`, `Reaching Cold`), `isfengsel`, go(1)],
        [`varmtblod`, n(`Varmt blod`, `Warm Blood`), `dragepust`, V(1)],
      ],
      [
        [`korttblunk`, n(`Kort blunk`, `Quick Wink`), `glimt`, V(0.4)],
        [`tykkis`, n(`Tykk is`, `Thick Ice`), `isbarriere`, ts(0.03)],
        [`evigvinter`, n(`Evig vinter`, `Endless Winter`), `isblokk`, V(3)],
      ],
    ],
    'human-paladin': [
      [
        [`stodigarm`, n(`Stødig arm`, `Steady Arm`), `korsslag`, B(0.02)],
        [`varmgrunn`, n(`Varm grunn`, `Warm Ground`), `innvigelse`, B(0.03, `tickDamage`)],
        [`glodendetro`, n(`Glødende tro`, `Burning Faith`), `gyllenvrede`, V(1.5)],
      ],
      [
        [`stramdom`, n(`Rask dom`, `Swift Judgment`), `rettferdshammer`, V(1)],
        [`godtkast`, n(`Godt kast`, `Good Throw`), `skjoldkast`, go(1)],
        [`strengtblikk`, n(`Strengt blikk`, `Stern Gaze`), `anger`, V(1)],
      ],
      [
        [`mildhand`, n(`Mild hånd`, `Gentle Hand`), `lysglimt`, ns(0.02)],
        [`lettsko`, n(`Lett steg`, `Light Step`), `frihet`, V(1)],
        [`fastlofte`, n(`Fast løfte`, `Solemn Vow`), `gudeskjold`, V(3)],
      ],
    ],
  },
  as = [
    { col: 0, row: 0, max: 3 },
    { col: 2, row: 0, max: 3 },
    { col: 1, row: 1, max: 2 },
  ],
  os = [
    { col: 0, row: 2, max: 1, at: 5 },
    { col: 2, row: 2, max: 1, at: 5 },
    { col: 1, row: 3, max: 1, at: 8 },
  ],
  ss = {},
  cs = Object.fromEntries(
    Object.entries(is).map(([e, t]) => [
      e,
      t.map((t, n) => ({
        id: po[n][0],
        name: po[n][1],
        nodes: [
          ...t.map(([t, n, r, i, a], o) => {
            if (r && _[r]?.klass !== e) throw Error(`Ferdigheten ` + t + ` hører ikke til ` + e);
            let s = r ? _[r] : u[e];
            for (let e of i.fields) if (!s[e]) throw Error(`Ferdigheten ${t}: ${e} finnes ikke`);
            return (
              (ss[t] = { klass: e, ability: r, ...i }),
              {
                id: t,
                name: n,
                icon: a ?? r,
                ability: r ?? a,
                ...as[o],
                at: 0,
                needs: null,
                big: !1,
                ready: !0,
                desc: (e = 1) => i.text(i.per * Math.max(1, e), s),
              }
            );
          }),
          ...mo[e][n].choices.map((e, n) => ({
            id: e.id,
            name: e.name,
            icon: e.id,
            ability: e.ability,
            ...os[n],
            needs: t[n][0],
            big: !0,
            ready: e.ready,
            desc: () => e.desc,
          })),
        ],
      })),
    ]),
  ),
  H = (e, t, n, ...r) => ({
    id: t,
    name: n,
    picks: Object.fromEntries(
      r.flatMap((t, n) => t.map((t, r) => [cs[e][n].nodes[r].id, t])).filter(([, e]) => e),
    ),
  }),
  ls = `orc-warrior`,
  us = `orc-shaman`,
  ds = `undead-rogue`,
  fs = `gnome-mage`,
  ps = `human-paladin`,
  ms = {
    [ls]: [
      H(ls, `blodig`, n(`Blodig`, `Bloody`), [3, 2, 2, 1, 0, 1], [], [3, 2, 0, 1]),
      H(ls, `jeger`, n(`Jeger`, `Hunter`), [], [3, 2, 2, 1, 0, 1], [2, 3, 0, 0, 1]),
    ],
    [us]: [
      H(us, `storm`, n(`Storm`, `Storm`), [3, 3, 1, 1, 1], [], [3, 2, 0, 1]),
      H(us, `jordvokter`, n(`Jordvokter`, `Earth Warden`), [], [3, 2, 2, 1, 0, 1], [2, 3, 0, 0, 1]),
    ],
    [ds]: [
      H(ds, `nattjeger`, n(`Nattjeger`, `Night Hunter`), [3, 2, 2, 1, 0, 1], [], [2, 3, 0, 0, 1]),
      H(ds, `snare`, n(`Snare`, `Snare`), [2, 3, 0, 0, 1], [3, 3, 1, 1, 1], []),
    ],
    [fs]: [
      H(fs, `ildogstorm`, n(`Ild og storm`, `Fire and Storm`), [3, 2, 2, 1, 0, 1], [], [3, 2, 0, 1]),
      H(fs, `frost`, n(`Frost`, `Frost`), [], [3, 3, 1, 1, 1], [2, 3, 0, 0, 1]),
    ],
    [ps]: [
      H(ps, `dommer`, n(`Dommer`, `Judge`), [3, 2, 2, 1, 0, 1], [], [3, 2, 0, 1]),
      H(ps, `vokter`, n(`Vokter`, `Warden`), [], [3, 2, 2, 1, 0, 1], [2, 3, 0, 0, 1]),
    ],
  },
  hs = Object.fromEntries(Object.entries(ms).map(([e, t]) => [e, t[0].picks]));
function gs(e, t) {
  let n = new Set(),
    r = {},
    i = {};
  for (let [a, o] of Object.entries(t)) {
    if (!o) continue;
    let t = ss[a];
    if (!t) {
      ho[a] && n.add(a);
      continue;
    }
    let s = t.ability ? _[t.ability] : u[e],
      c = t.ability ? (r[t.ability] ??= { ...s }) : i;
    for (let e of t.fields) {
      let n = t.pct ? (c[e] ?? s[e]) * (1 + t.per * o) : (c[e] ?? s[e]) + t.per * o;
      c[e] = t.pct && s[e] >= 50 ? Math.round(n) : Math.round(n * 100) / 100;
    }
  }
  for (let e of Object.values(r)) e.desc = m(e);
  return { big: n, abilities: r, stats: i };
}
var _s = (e, t, n) => gs(e, t).abilities[n] ?? _[n],
  U = (e, t) => Math.floor(Number.isFinite(e?.[t]) ? e[t] : 0),
  ec = (e, t) => e.nodes.reduce((e, n) => e + U(t, n.id), 0),
  tc = (e, t) => e.reduce((e, n) => e + ec(n, t), 0),
  nc = (e, t) => {
    for (let n of e) for (let e of n.nodes) if (e.id === t) return [n, e];
    return [];
  },
  rc = (e, t) => nc(e, t)[1] ?? null,
  ic = (e, t, n) => e.nodes.reduce((e, r) => e + ((r.at ?? 0) < (n.at ?? 0) ? U(t, r.id) : 0), 0);
function ac(e, t, n) {
  let [r, i] = nc(e, n);
  return i
    ? U(t, n) >= i.max
      ? `full`
      : (i.at ?? 0) > 0 && ic(r, t, i) < i.at
        ? `felt`
        : i.needs && U(t, i.needs) < rc(e, i.needs).max
          ? `forst`
          : tc(e, t) >= 15
            ? `tomt`
            : null
    : `ukjent`;
}
function oc(e, t, n) {
  let [r, i] = nc(e, n);
  if (!i || U(t, n) < 1) return !1;
  let a = { ...t, [n]: U(t, n) - 1 };
  return r.nodes.every(
    (t) =>
      t.id === n ||
      !U(a, t.id) ||
      (ic(r, a, t) >= (t.at ?? 0) && (!t.needs || U(a, t.needs) >= rc(e, t.needs).max)),
  );
}
function sc(e, t) {
  let n = {},
    r = {};
  for (let n of e)
    for (let e of n.nodes) {
      let n = Math.max(0, Math.min(e.max, U(t, e.id)));
      n && (r[e.id] = n);
    }
  for (let t = !0; t;) {
    t = !1;
    for (let i in r) for (; U(n, i) < r[i] && !ac(e, n, i);) ((n[i] = U(n, i) + 1), (t = !0));
  }
  return n;
}
function cc(e, t) {
  let n = {},
    r = (t) => !ac(e, n, t) && ((n[t] = U(n, t) + 1), !0);
  for (let i of t) {
    let [t, a] = nc(e, i);
    if (!a) continue;
    let o = { ...n },
      s = t.nodes.filter((e) => (e.at ?? 0) < (a.at ?? 0) && e.id !== i);
    if (a.needs) for (; U(n, a.needs) < rc(e, a.needs).max && r(a.needs););
    for (; ac(e, n, i) === `felt` && s.some((e) => r(e.id)););
    r(i) || (n = o);
  }
  for (let t = !0; t;) {
    t = !1;
    for (let i of [...e].sort((e, t) => ec(t, n) - ec(e, n))) for (let e of i.nodes) r(e.id) && (t = !0);
  }
  return n;
}
var lc = 1e3,
  W = [950, 1e3, 1200, 1270, 1500, 1680, 1870],
  uc = Object.entries(l)
    .map(([e, t]) => ({
      id: e,
      name: t.name,
      level: t.level ?? { lett: 0, normal: 1, vanskelig: 2, gladiator: 3 }[e] ?? 1,
    }))
    .sort((e, t) => e.level - t.level),
  dc = (e) => uc.find((t) => t.id === e)?.level ?? 1,
  fc = [
    { id: `stein`, name: n(`Stein`, `Stone`), title: n(`Nykommer`, `Newcomer`), from: 0 },
    { id: `jern`, name: n(`Jern`, `Iron`), title: n(`Jernneve`, `Iron Fist`), from: 1050 },
    { id: `bronse`, name: n(`Bronse`, `Bronze`), title: n(`Bronsehorn`, `Bronze Horn`), from: 1200 },
    { id: `solv`, name: n(`Sølv`, `Silver`), title: n(`Sølvhorn`, `Silver Horn`), from: 1350 },
    { id: `gull`, name: n(`Gull`, `Gold`), title: n(`Gullhorn`, `Gold Horn`), from: 1500 },
    { id: `stottann`, name: n(`Støttann`, `Tusk`), title: n(`Støttann`, `Tusk`), from: 1680 },
    {
      id: `ringen`,
      name: n(`Ringens herre`, `Ring Champion`),
      title: n(`Ringens herre`, `Ring Champion`),
      from: 1870,
    },
  ].map((e, t, n) => ({ ...e, i: t, to: n[t + 1]?.from ?? null })),
  pc = (e) => fc.findLast((t) => e >= t.from);
function mc(e) {
  let t = pc(e),
    n = t.i ? t.from : lc,
    r = fc[t.i + 1];
  if (!r) return { rank: t, step: 0, name: t.name, from: n, to: null, next: null };
  let i = (e) => n + Math.round(((r.from - n) * e) / 3),
    a = e >= i(2) ? 2 : +(e >= i(1));
  return {
    rank: t,
    step: a,
    name: `${t.name} ${a + 1}`,
    from: i(a),
    to: i(a + 1),
    next: a < 2 ? `${t.name} ${a + 2}` : r.name,
  };
}
var hc = fc[1].from,
  gc = fc[2].from,
  _c = (e) =>
    typeof e == `number`
      ? uc.reduce((t, n) => (Math.abs(n.level - e) < Math.abs(t.level - e) ? n : t)).id
      : e,
  el = (e) => {
    if (e <= W[0]) return 0;
    let t = W.findIndex((t) => t > e);
    return t < 0 ? 3 : (t - 1 + (e - W[t - 1]) / (W[t] - W[t - 1])) / 2;
  };
function tl(e, t = Math.random) {
  if (e <= hc) return 0;
  let n = (t() - 0.5) * 80;
  return e >= gc ? el(e + n) : (el(gc + n) * (e - hc)) / (gc - hc);
}
var nl = (e, t, n = Math.random) => (t === 1 && e < hc ? (n() < 0.85 ? `normal` : `lett`) : null);
function rl(e, t, n, r) {
  let i =
      e < hc && typeof n == `string`
        ? 0.5
        : 1 /
          (1 +
            10 **
              (((function (e) {
                let t = 2 * Math.min(3, Math.max(0, typeof e == `number` ? e : dc(e))),
                  n = Math.min(W.length - 2, Math.floor(t));
                return W[n] + (W[n + 1] - W[n]) * (t - n);
              })(n) -
                e) /
                400)),
    a = t < 5 ? 64 : e >= 1680 ? 28 : 40,
    o = e < gc,
    s = Math.round(a * (r - i)),
    c = pc(e),
    l = c.i ? (e > c.from ? c.from : lc) : e;
  return Math.max(l - e, o && r === 1 ? Math.max(20, s) : o && r === 0 ? Math.max(-10, s) : s);
}
var il = [
    {
      id: `glod`,
      name: n(`Glødesmidd`, `Emberforged`),
      goal: 3,
      of: `alle`,
      paint: `#d0620c`,
      steel: `#35302f`,
      glow: `#ff6a14`,
      icon: `ildkule`,
    },
    {
      id: `frost`,
      name: n(`Frostbundet`, `Frostbound`),
      goal: 10,
      of: `alle`,
      paint: `#4f8fb8`,
      steel: `#a9d4ee`,
      glow: `#5cc8ff`,
      icon: `frostbolt`,
    },
    {
      id: `blod`,
      name: n(`Blodsvoren`, `Bloodsworn`),
      goal: 25,
      of: `alle`,
      paint: `#5c0a14`,
      steel: `#3a3438`,
      glow: `#ff1f2e`,
      icon: `krigsrus`,
    },
    {
      id: `storm`,
      name: n(`Stormmerket`, `Stormmarked`),
      goal: 50,
      of: `alle`,
      paint: `#4a2f9c`,
      steel: `#8d84c4`,
      glow: `#a06bff`,
      icon: `kjedelyn`,
    },
    {
      id: `gull`,
      name: n(`Mesterens gull`, `Champion's Gold`),
      goal: 100,
      of: `alle`,
      paint: `#e8dcc0`,
      steel: `#f0b93a`,
      glow: `#ffd05a`,
      icon: `gyllenvrede`,
    },
    {
      id: `gift`,
      name: n(`Giftbrann`, `Venomfire`),
      goal: 1,
      of: `ekte`,
      paint: `#2f5a24`,
      steel: `#5d6b4a`,
      glow: `#6dff2e`,
      icon: `innvollsstikk`,
    },
    {
      id: `natt`,
      name: n(`Nattsmidd`, `Nightforged`),
      goal: 10,
      of: `ekte`,
      paint: `#17151c`,
      steel: `#34303c`,
      glow: `#ff4fd8`,
      icon: `nattenstime`,
    },
  ],
  al = Object.fromEntries(il.map((e) => [e.id, e]));
new Set(P.map((e) => e.paint));
function ol(e, t = null) {
  let n = Object.hasOwn(al, e ?? ``) ? al[e] : null;
  return n || t ? { paint: t ?? n.paint, steel: n?.steel ?? null, glow: n?.glow ?? null } : null;
}
var sl = Object.keys(u),
  cl = (e, t) => (e?.won && t(e) ? 1 : 0),
  G = (e, t) => sl.reduce((n, r) => n + (t(e.stats[r] ?? {}, r) || 0), 0),
  ll = (e) => Math.max(0, ...sl.map((t) => e.ranks[t]?.best ?? 0)),
  ul = (e, t) =>
    t.map(([t, n, r, i, a, o = {}]) => ({
      id: t,
      name: n,
      text: r,
      goal: i,
      value: a,
      group: e,
      scope: `kamp`,
      title: null,
      icon: tu[t] ?? `gyllenvrede`,
      ...o,
    })),
  K = { scope: `alltid` },
  dl = n(`Grunnlaget`, `Basics`),
  fl = n(`Utstyr`, `Gear`),
  pl = n(`Timing`, `Timing`),
  ml = n(`Samspill`, `Teamwork`),
  hl = n(`Klassene`, `Classes`),
  gl = n(`Stigen`, `Ladder`),
  _l = n(`Rivaler`, `Rivals`),
  eu = [dl, fl, pl, ml, hl, gl, _l],
  tu = {
    forste: `seiershogg`,
    tast: `kvikkfot`,
    linje: `bladrytme`,
    dukke: `langhammer`,
    avbrudd: `nevestot`,
    fri: `brytfri`,
    vindu: `krigsrus`,
    tretreff: `motformel`,
    stein: `steinhud`,
    lenke: `islenke`,
    nesten: `sistehap`,
    fokus: `ingenrygg`,
    redning: `dekkvenn`,
    to: `deltlys`,
    tre: `samlingsrop`,
    nadestot: `nadestot`,
    ladet: `kjedelyn`,
    skygger: `bakhold`,
    splintre: `splintre`,
    dommer: `lysdom`,
    allefem: `forfedre`,
    kjennalle: `krigsbanner`,
    normal: `medvind`,
    vanskelig: `steinhjerte`,
    gladiator: `ustoppelig`,
  },
  nu = [
    ...ul(dl, [
      [
        `forste`,
        n(`Første seier`, `First Victory`),
        n(`Vinn en kamp.`, `Win a match.`),
        1,
        (e, t) => G(t, (e) => e.won),
        K,
      ],
      [
        `tast`,
        n(`Egne taster`, `Your Own Keys`),
        n(
          `Bytt en hurtigtast til en du når uten å flytte hånda.`,
          `Change a keybind to a key you can reach without moving your hand.`,
        ),
        1,
        (e, t) => +!!t.flags.taster,
        { ...K, go: [`taster`, n(`Hurtigtaster`, `Keybinds`)] },
      ],
      [
        `linje`,
        n(`Egen linje`, `Your Own Bar`),
        n(`Flytt en evne eller lag en makro.`, `Move an ability or make a macro.`),
        1,
        (e, t) => +!!t.flags.linje,
        { ...K, go: [`evnebok`, n(`Evnebok`, `Spellbook`)] },
      ],
      [
        `dukke`,
        n(`Tre minutter mot dukka`, `Three Minutes with the Dummy`),
        n(
          `Øv i tre minutter. Se på kampmåleren hva som gjør mest.`,
          `Train for three minutes. The damage meter shows what does the most.`,
        ),
        180,
        (e, t) => t.flags.oving ?? 0,
        { ...K, unit: `tid`, go: [`oving`, n(`Øving`, `Training`)] },
      ],
      [
        `avbrudd`,
        n(`Hold munn`, `Hush`),
        n(
          `Avbryt et kast. Vent til kastelinja er godt i gang.`,
          `Interrupt a cast. Wait until the cast bar is well under way.`,
        ),
        1,
        (e) => e.kicks,
      ],
    ]),
    ...ul(
      fl,
      il.map((e) => {
        let t = e.of === `ekte`,
          r = e.goal;
        return [
          `utstyr-` + e.id,
          e.name,
          t
            ? r === 1
              ? n(`Slå en ekte spiller.`, `Beat a real player.`)
              : n(`Slå ekte spillere ${r} ganger.`, `Beat real players ${r} times.`)
            : n(`Vinn ${r === 3 ? `tre` : r} kamper.`, `Win ${r === 3 ? `three` : r} matches.`),
          r,
          (e, n) => G(n, (e) => (t ? e.levels?.nett : e.won)),
          { ...K, gear: e.id, icon: e.icon, net: t },
        ];
      }),
    ),
    ...ul(pl, [
      [
        `fri`,
        n(`Riv deg løs`, `Tear Loose`),
        n(
          `Bruk Bryt fri mens du er lammet, skremt eller satt ut av spill.`,
          `Use Break Free while stunned, feared or incapacitated.`,
        ),
        1,
        (e) => e.freed,
      ],
      [
        `vindu`,
        n(`Vinduet`, `The Window`),
        n(
          `Slå på den store angrepsevnen innen ti sekunder etter at en fiende har brukt Bryt fri.`,
          `Use your big offensive ability within ten seconds of an enemy using Break Free.`,
        ),
        1,
        (e) => e.window,
        { title: n(`Tålmodig`, `Ever Patient`) },
      ],
      [
        `tretreff`,
        n(`Tre av tre`, `Three for Three`),
        n(`Avbryt tre kast i samme kamp.`, `Interrupt three casts in one match.`),
        3,
        (e) => e.kicks,
        { title: n(`Stemmetyv`, `Voice Thief`) },
      ],
      [
        `stein`,
        n(`Bak steinen`, `Behind the Stone`),
        n(
          `La en søyle ta imot noe som var på vei mot deg.`,
          `Let a pillar take something that was headed your way.`,
        ),
        1,
        (e) => e.pillar,
      ],
      [
        `lenke`,
        n(`Lang lenke`, `Long Chain`),
        n(
          `Hold en fiende ute av spill i seks sekunder på rad.`,
          `Keep an enemy out of action for six seconds straight.`,
        ),
        6,
        (e) => e.chain,
      ],
      [
        `nesten`,
        n(`På siste rest`, `By a Thread`),
        n(`Vinn etter å ha vært under ti prosent liv.`, `Win after dropping below ten percent health.`),
        1,
        (e, t, n) => cl(n, () => e.lowest < 0.1),
        { title: n(`Seiglivet`, `Diehard`) },
      ],
    ]),
    ...ul(ml, [
      [
        `fokus`,
        n(`Uten å snu seg`, `Without Turning Around`),
        n(
          `Avbryt en annen enn den du har som mål. En makro på fokusmålet gjør det lett.`,
          `Interrupt someone other than your target. A macro on your focus target makes it easy.`,
        ),
        1,
        (e) => e.focusKick,
        { title: n(`Todelt blikk`, `Split Gaze`), go: [`makroer`, n(`Lag makro`, `Make a macro`)] },
      ],
      [
        `redning`,
        n(`Redningsmann`, `Lifesaver`),
        n(
          `Sjaman eller ridder: helbred en venn som har under en fjerdedel av livet igjen.`,
          `Shaman or Paladin: heal an ally with less than a quarter of their health left.`,
        ),
        1,
        (e) => e.saved,
      ],
      [
        `to`,
        n(`To mot to`, `Two on Two`),
        n(`Vinn fem kamper med én venn.`, `Win five matches with one friend.`),
        5,
        (e, t) => G(t, (e) => e.sizes?.[2]),
        K,
      ],
      [
        `tre`,
        n(`Tre mot tre`, `Three on Three`),
        n(`Vinn fem kamper med to venner.`, `Win five matches with two friends.`),
        5,
        (e, t) => G(t, (e) => e.sizes?.[3]),
        K,
      ],
    ]),
    ...ul(hl, [
      [
        `nadestot`,
        n(`Nådestøtet`, `The Final Blow`),
        n(`Kriger: fell en fiende med Nådestøt.`, `Warrior: finish off an enemy with Finishing Blow.`),
        1,
        (e) => e.finisher,
        { klass: `orc-warrior` },
      ],
      [
        `ladet`,
        n(`Ladet`, `Fully Charged`),
        n(
          `Sjaman: lad opp med Lynbolt til Kjedelyn går av uten kastetid.`,
          `Shaman: charge up with Lightning Bolt until Chain Lightning is instant.`,
        ),
        1,
        (e) => e.instantChain,
        { klass: `orc-shaman` },
      ],
      [
        `skygger`,
        n(`Fra skyggene igjen`, `From the Shadows Again`),
        n(
          `Snikmorder: åpne med Bakhold to ganger i samme kamp.`,
          `Rogue: open with Ambush twice in one match.`,
        ),
        2,
        (e) => e.ambush,
        { klass: `undead-rogue` },
      ],
      [
        `splintre`,
        n(`Splintret`, `Shattered`),
        n(
          `Magiker: frys fienden med Frostbølge, og treff med Isbolt eller Ildkule før isen slipper.`,
          `Mage: freeze the enemy with Frost Wave, then hit with Ice Bolt or Fire Orb before the ice lets go.`,
        ),
        1,
        (e) => e.shatter,
        { klass: `gnome-mage` },
      ],
      [
        `dommer`,
        n(`Dommer`, `Judge`),
        n(
          `Ridder: treff lammede mål med Lysdom tre ganger i samme kamp.`,
          `Paladin: hit stunned targets with Light's Verdict three times in one match.`,
        ),
        3,
        (e) => e.verdict,
        { klass: `human-paladin` },
      ],
      [
        `allefem`,
        n(`Alle fem`, `All Five`),
        n(`Vinn med alle fem klassene.`, `Win with all five classes.`),
        5,
        (e, t) => G(t, (e) => +!!e.won),
        { ...K, title: n(`Allsidig`, `Versatile`) },
      ],
      [
        `kjennalle`,
        n(`Kjenner dem alle`, `Knows Them All`),
        n(`Slå hver av de fem klassene.`, `Beat each of the five classes.`),
        5,
        (e, t) => sl.filter((e) => G(t, (t) => t.vs?.[e]?.[1])).length,
        K,
      ],
    ]),
    ...ul(gl, [
      [
        `normal`,
        n(`Ikke lenger ny`, `No Longer New`),
        n(`Vinn på Normal.`, `Win on Normal.`),
        1,
        (e, t) => G(t, (e) => e.levels?.normal),
        K,
      ],
      [
        `vanskelig`,
        n(`Hard skole`, `School of Hard Knocks`),
        n(`Vinn på Vanskelig.`, `Win on Hard.`),
        1,
        (e, t) => G(t, (e) => e.levels?.vanskelig),
        K,
      ],
      [
        `gladiator`,
        n(`Mot de beste`, `Against the Best`),
        n(`Vinn på Gladiator.`, `Win on Gladiator.`),
        1,
        (e, t) => G(t, (e) => e.levels?.gladiator),
        { ...K, title: n(`Gladiator`, `Gladiator`) },
      ],
      ...fc
        .slice(1)
        .map((e) => [
          `rang-` + e.id,
          e.name,
          n(`Nå ${e.from} poeng i rangerte kamper.`, `Reach ${e.from} points in ranked matches.`),
          e.from,
          (e, t) => ll(t),
          { ...K, title: e.title },
        ]),
    ]),
    ...ul(
      _l,
      P.filter((e) => e.gives).map((e) => [
        `rival-` + e.id,
        n(`${e.name} er slått`, `${e.name} Defeated`),
        n(
          `Slå ${e.name}, ${e.title.toLowerCase()}.`,
          `Beat ${e.name}, ${e.title.replace(/^The /, `the `)}.`,
        ),
        1,
        (t, n) => +!!so(n.rivals, e.id),
        { ...K, title: e.gives, icon: e.icon },
      ]),
    ),
  ],
  ru = Object.fromEntries(nu.map((e) => [e.id, e])),
  iu = `tuskgard.profil.v1`,
  au = Object.keys(u),
  ou = [...uc.map((e) => e.id), `nett`],
  su = 200,
  cu = (e) => !!e && typeof e == `object` && !Array.isArray(e),
  q = (e, t = 0, n = 1e12) => (Number.isFinite(e) ? Math.min(n, Math.max(0, e)) : t),
  lu = (e) => (Array.isArray(e) ? e.filter((e) => au.includes(e)).slice(0, 3) : []),
  uu = (e, t) => Object.fromEntries(au.filter((t) => cu(e?.[t])).map((n) => [n, t(e[n])])),
  du = () => ({
    n: 0,
    won: 0,
    lost: 0,
    time: 0,
    damage: 0,
    healing: 0,
    kicks: 0,
    kills: 0,
    streak: 0,
    best: 0,
    vs: {},
    levels: {},
    sizes: {},
  }),
  fu = (e, t) => Object.fromEntries(t.filter((t) => e?.[t] !== void 0).map((t) => [t, q(e[t])])),
  pu = {
    Tålmodig: `vindu`,
    Stemmetyv: `tretreff`,
    Seiglivet: `nesten`,
    'Todelt blikk': `fokus`,
    Allsidig: `allefem`,
    Gladiator: `gladiator`,
    Jernneve: `rang-jern`,
    Bronsehorn: `rang-bronse`,
    Sølvhorn: `rang-solv`,
    Gullhorn: `rang-gull`,
    Støttann: `rang-stottann`,
    'Ringens herre': `rang-ringen`,
    Lysvåken: `rival-hvisk`,
    Klippefast: `rival-harek`,
    Mesterbane: `rival-gudbrand`,
  },
  mu = (e) => (e ? (Object.keys(pu).find((t) => ru[pu[t]]?.title === e) ?? e) : null),
  hu = {
    talents: (e) =>
      Object.fromEntries(
        au
          .filter((t) => e?.[t] && typeof e[t] == `object`)
          .map((t) => [t, Array.isArray(e[t]) ? cc(cs[t], e[t]) : sc(cs[t], e[t])]),
      ),
    ranks: (e) =>
      uu(e, (e) => {
        let t = Math.max(lc, Math.round(q(e.rating, lc, 4e3)));
        return {
          rating: t,
          best: Math.max(t, Math.round(q(e.best, t, 4e3))),
          n: q(e.n),
          won: q(e.won),
          curve: (Array.isArray(e.curve) ? e.curve : []).filter(Number.isFinite).slice(-60),
        };
      }),
    stats: (e) =>
      uu(e, (e) => ({
        ...du(),
        ...fu(e, [`n`, `won`, `lost`, `time`, `damage`, `healing`, `kicks`, `kills`, `streak`, `best`]),
        levels: fu(e.levels, ou),
        sizes: fu(e.sizes, [`1`, `2`, `3`]),
        vs: Object.fromEntries(
          au.filter((t) => Array.isArray(e.vs?.[t])).map((t) => [t, [q(e.vs[t][0]), q(e.vs[t][1])]]),
        ),
      })),
    history: (e) =>
      (Array.isArray(e) ? e : [])
        .filter((e) => cu(e) && au.includes(e.klass) && Number.isFinite(e.t))
        .slice(0, su)
        .map((e) => ({
          t: e.t,
          klass: e.klass,
          size: Math.max(1, q(e.size, 1, 3)),
          difficulty: ou.includes(e.difficulty) ? e.difficulty : `normal`,
          arena: Object.hasOwn(ne, e.arena) ? e.arena : v,
          won: typeof e.won == `boolean` ? e.won : null,
          left: !!e.left,
          ranked: !!e.ranked,
          rival: Object.hasOwn(fa, e.rival) ? e.rival : null,
          rating: q(e.rating, 0, 4e3),
          delta: Number.isFinite(e.delta) ? e.delta : 0,
          dur: q(e.dur),
          foes: lu(e.foes),
          friends: lu(e.friends),
          damage: q(e.damage),
          healing: q(e.healing),
          taken: q(e.taken),
          kicks: q(e.kicks),
          kills: q(e.kills),
          control: q(e.control),
        })),
    feats: (e) =>
      Object.fromEntries(Object.entries(cu(e) ? e : {}).filter(([e, t]) => ru[e] && Number.isFinite(t))),
    progress: (e) =>
      Object.fromEntries(Object.entries(cu(e) ? e : {}).filter(([e, t]) => ru[e] && Number.isFinite(t))),
    rivals: oo,
    flags: (e) => ({ taster: !!e?.taster, linje: !!e?.linje, oving: q(e?.oving) }),
    title: (e) =>
      typeof e == `string`
        ? (Object.hasOwn(pu, e) && ru[pu[e]]?.title) || (nu.some((t) => t.title === e) ? e : null)
        : null,
  },
  gu = (e) => Object.fromEntries(Object.entries(hu).map(([t, n]) => [t, n(cu(e) ? e[t] : void 0)])),
  J,
  _u = null,
  ed = null;
try {
  ((ed = globalThis.localStorage), (_u = ed?.getItem(iu) ?? null), (J = gu(JSON.parse(_u ?? `null`))));
} catch {
  J = gu(null);
  try {
    _u && ed.setItem(iu + `.odelagt`, _u);
  } catch {}
}
var td = new Set(),
  nd = (e) => {
    for (let t of [...td])
      try {
        t(e);
      } catch (t) {
        console.error(`Profil`, e, t);
      }
  },
  rd = (e) => {
    try {
      ed?.setItem(iu, JSON.stringify({ ...J, title: mu(J.title) }));
    } catch {}
    nd(e);
  };
globalThis.addEventListener?.(`storage`, (e) => {
  if (e.key === iu && e.newValue) {
    try {
      J = gu(JSON.parse(e.newValue));
    } catch {
      return;
    }
    nd(`history`);
  }
});
var id = {
    get all() {
      return J;
    },
    on(e) {
      return (td.add(e), () => td.delete(e));
    },
  },
  ad = (e) => J.talents[e] ?? hs[e];
function od(e, t) {
  return ((J.talents[e] = sc(cs[e], t)), rd(`talents`), J.talents[e]);
}
var sd = ad,
  cd = (e) => J.ranks[e] ?? { rating: 1e3, best: 1e3, n: 0, won: 0, curve: [] },
  ld = (e) => J.stats[e] ?? du(),
  ud = {
    kicks: 0,
    focusKick: 0,
    freed: 0,
    window: 0,
    pillar: 0,
    chain: 0,
    saved: 0,
    lowest: 1,
    finisher: 0,
    instantChain: 0,
    ambush: 0,
    shatter: 0,
    verdict: 0,
  },
  dd = (e) =>
    J.feats[e.id]
      ? e.goal
      : Math.min(
          e.goal,
          Math.max(J.progress[e.id] ?? 0, e.scope === `alltid` ? e.value(ud, J, null) : 0),
        );
function fd(e, t, n = nu) {
  let r = [];
  for (let i of n) {
    if (J.feats[i.id]) continue;
    let n = i.value(e ?? ud, J, t);
    n >= i.goal
      ? ((J.feats[i.id] = Date.now()), delete J.progress[i.id], r.push(i))
      : i.scope === `kamp` && n > (J.progress[i.id] ?? 0) && (J.progress[i.id] = n);
  }
  return r;
}
var pd = nu.filter((e) => e.scope === `kamp`);
function md(e) {
  let t = fd(e, null, pd);
  return (t.length && rd(`feats`), t);
}
var hd = (e) => {
    let t = ru[`utstyr-` + e];
    return !!t && dd(t) >= t.goal;
  },
  gd = () => nu.filter((e) => e.title && J.feats[e.id]).map((e) => e.title);
function _d(e) {
  ((J.title = e && gd().includes(e) ? e : null), rd(`title`));
}
function ef(e, t = !0) {
  let n = e === `oving` ? J.flags.oving + t : t;
  if (J.flags[e] === n) return [];
  J.flags[e] = n;
  let r = fd(null, null);
  return (rd(r.length ? `feats` : `flags`), r);
}
function tf(e, t) {
  let n = (J.stats[e.klass] = ld(e.klass)),
    r = e.won === null;
  (n.n++,
    (n.time += e.dur),
    (n.damage += e.damage),
    (n.healing += e.healing),
    (n.kicks += e.kicks),
    (n.kills += e.kills),
    e.won
      ? (n.won++,
        n.streak++,
        (n.best = Math.max(n.best, n.streak)),
        e.rival || (n.levels[e.difficulty] = (n.levels[e.difficulty] ?? 0) + 1),
        (n.sizes[e.size] = (n.sizes[e.size] ?? 0) + 1))
      : r || (n.lost++, (n.streak = 0)));
  for (let t of new Set(e.foes)) {
    let r = (n.vs[t] ??= [0, 0]);
    (r[0]++, e.won && r[1]++);
  }
  let i = { t: Date.now(), ...e, rating: 0, delta: 0 },
    a = null,
    o = null,
    s = null,
    c = null;
  if (e.ranked) {
    let t = (J.ranks[e.klass] = { ...cd(e.klass) });
    if (
      ((a = t.rating),
      (i.delta = rl(t.rating, t.n, e.level ?? e.difficulty, e.won ? 1 : r ? 0.5 : 0)),
      (t.rating += i.delta),
      (o = i.rating = t.rating),
      t.n++,
      e.won && t.won++,
      (t.curve = [...t.curve, t.rating].slice(-60)),
      t.rating > t.best)
    ) {
      let e = mc(t.best),
        n = mc(t.rating);
      ((t.best = t.rating), n.name !== e.name && (c = n.name), n.rank.i > e.rank.i && (s = n.rank));
    }
  }
  let l = e.rival && !r ? lo(J.rivals, e.rival, e.won, e.dur) : null;
  J.history = [hu.history([i])[0], ...J.history].slice(0, su);
  let u = fd(t, e);
  return (
    rd(`history`),
    { row: i, before: a, after: o, delta: i.delta, rankUp: s, stepUp: c, feats: u, rival: l }
  );
}
function nf() {
  let e = J.talents;
  ((J = { ...gu(null), talents: e }), rd(`history`));
}
var rf = e({
    closePanel: () => sf,
    hasPanel: () => lf,
    matchEnding: () => df,
    matchFeats: () => ff,
    matchGear: () => pf,
    matchNote: () => uf,
    openPanel: () => of,
    panelOpen: () => mf,
    setPanels: () => af,
    togglePanel: () => cf,
  }),
  Y = null,
  af = (e) => {
    Y = e;
  },
  of = (e, t) => Y?.open(e, t) ?? !1,
  sf = (e) => Y?.close(e) ?? !1,
  cf = (e, t) => Y?.toggle(e, t) ?? !1,
  lf = (e) => Y?.has(e) ?? !1,
  uf = () => Y?.matchNote?.() ?? null,
  df = (e) => Y?.matchEnding?.(e) ?? { line: null, offer: null },
  ff = () => Y?.matchFeats?.() ?? null,
  pf = () => Y?.matchGear?.() ?? null,
  mf = (e) => (e ? Y?.isOpen(e) : Y?.any()) ?? !1;
if (globalThis.addEventListener)
  for (let e of [`keydown`, `mousedown`, `mouseup`, `auxclick`])
    addEventListener(e, (t) => Y?.input(e, t), !0);
var hf = [
    { id: `fiende1`, name: n(`Fiende 1`, `Enemy 1`), mark: `1`, side: `enemy` },
    { id: `fiende2`, name: n(`Fiende 2`, `Enemy 2`), mark: `2`, side: `enemy` },
    { id: `fiende3`, name: n(`Fiende 3`, `Enemy 3`), mark: `3`, side: `enemy` },
    { id: `fokus`, name: n(`Fokusmålet`, `Focus target`), mark: `F`, side: `any` },
    { id: `peker`, name: n(`Den under pekeren`, `Under cursor`), mark: n(`P`, `C`), side: `any` },
    { id: `meg`, name: n(`Meg selv`, `Yourself`), mark: n(`Meg`, `Me`), side: `ally` },
    { id: `venn1`, name: n(`Venn 1`, `Ally 1`), mark: n(`V1`, `A1`), side: `ally` },
    { id: `venn2`, name: n(`Venn 2`, `Ally 2`), mark: n(`V2`, `A2`), side: `ally` },
  ],
  gf = Object.fromEntries(hf.map((e) => [e.id, e])),
  _f = (e) => gf[e]?.mark ?? ``,
  ep = (e) => gf[e]?.name ?? ``;
function tp(e) {
  return e
    ? e.target === `ground`
      ? hf.filter((e) => e.id === `peker` || e.id === `meg`)
      : e.target === `enemy`
        ? hf.filter((e) => e.side !== `ally`)
        : e.target === `ally`
          ? hf.filter((e) => e.side !== `enemy`)
          : []
    : [];
}
var np = (e) => !!e && e.ready !== !1 && tp(e).length > 0,
  rp = (e) => e.name || `${_[e.ability]?.name ?? ``}: ${ep(e.target).toLowerCase()}`,
  ip = null;
d.on((e) => {
  (e === `macros` || e.startsWith(`macros.`)) && (ip = null);
});
function ap() {
  if (ip) return ip;
  ip = new Map();
  for (let [e, t] of Object.entries(d.get(`macros`) ?? {}))
    for (let n of t ?? []) {
      let t = _[n.ability];
      np(t) &&
        h[e]?.includes(n.ability) &&
        tp(t).some((e) => e.id === n.target) &&
        ip.set(`m:` + n.id, { ...n, ref: `m:` + n.id, klass: e });
    }
  return ip;
}
var op = (e) => (typeof e == `string` && e.startsWith(`m:`) ? (ap().get(e) ?? null) : null),
  sp = (e) => [...ap().values()].filter((t) => t.klass === e),
  cp = (e) => d.get(`macros`)?.[e] ?? [];
function lp(e, { id: t, ability: n, target: r, name: i = `` }) {
  let a = [...cp(e)],
    o = {
      id: t ?? `k` + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
      ability: n,
      target: r,
      name: i.trim().slice(0, 24),
    },
    s = a.findIndex((e) => e.id === o.id);
  return (s < 0 ? a.push(o) : (a[s] = o), d.set(`macros.` + e, a), `m:` + o.id);
}
function up(e, t) {
  d.set(
    `macros.` + e,
    cp(e).filter((e) => e.id !== t),
  );
}
var dp = (e) => !!_[e] && _[e].ready !== !1,
  fp = (e) => (h[e] ?? []).filter(dp),
  pp = {
    'orc-warrior': [`hogg`, `virvel`, `knekk`, `sprekk`, `skjelvslag`, `storm`, `nevestot`, `nadestot`],
    'undead-rogue': [
      `nattsnitt`,
      `innvollsstikk`,
      `nyrestot`,
      `strupegrep`,
      `unnvik`,
      `skyggesteg`,
      `spark`,
      `snik`,
      `bakhold`,
    ],
  },
  mp = (e) => {
    let t = fp(e),
      n = (pp[e] ?? []).filter((e) => t.includes(e));
    return [...n, ...t.filter((e) => !n.includes(e))];
  },
  hp = (e) => {
    let t = ld(e).n;
    return !d.get(`barsFew`) || t >= 5 ? 48 : t >= 2 ? 12 : 6;
  },
  gp = new Map();
(id.on(() => {
  d.get(`barsFew`) && gp.clear();
}),
  d.on((e) => {
    (e.startsWith(`bars`) || e.startsWith(`macros`)) && gp.clear();
  }));
var _p = (e) => {
  let t = mp(e);
  return Array.from({ length: 48 }, (e, n) => t[n] ?? null);
};
function em(e) {
  let t = gp.get(e);
  if (t) return t;
  let n = d.get(`bars.` + e),
    r = fp(e);
  return (
    (t = Array.isArray(n)
      ? Array.from({ length: 48 }, (e, t) => (r.includes(n[t]) || op(n[t]) ? n[t] : null))
      : _p(e).map((t, n) => (n < hp(e) ? t : null))),
    gp.set(e, t),
    t
  );
}
var tm = (e) => {
    let t = d.get(`nextKey`);
    return (
      t === `pa` ||
      (t !== `av` &&
        (e === `lett` || (e === `nett` && !Object.values(id.all.stats).some((e) => e.won > 0))))
    );
  },
  nm = (e, t) => !Array.isArray(d.get(`bars.` + e)) && _p(e).indexOf(t) >= hp(e),
  rm = (e) =>
    d.get(`barsFew`) &&
    !Array.isArray(d.get(`bars.` + e)) &&
    [2, 5].includes(ld(e).n) &&
    fp(e).length > (ld(e).n === 2 ? 6 : 12),
  im = (e, t) => em(e).indexOf(t),
  am = (e, t) => d.set(`bars.` + e, t),
  om = (e) => (Array.isArray(d.get(`bars.` + e)) ? [...em(e)] : _p(e));
function sm(e, t, n) {
  let r = om(e),
    i = r.indexOf(n);
  i !== t && (i >= 0 && (r[i] = r[t]), (r[t] = n), am(e, r));
}
function cm(e, t, n, r = -1) {
  if (r >= 0)
    r !== t &&
      (function (e, t, n) {
        let r = om(e);
        (([r[t], r[n]] = [r[n], r[t]]), am(e, r));
      })(e, r, t);
  else if (om(e)[t] === null) {
    let r = om(e);
    ((r[t] = n), am(e, r));
  } else sm(e, t, n);
}
function lm(e, t) {
  let n = om(e);
  ((n[t] = null), am(e, n));
}
var um = (e) => am(e, null),
  dm = null;
function fm(e, t, { klass: n, from: r = -1 } = {}) {
  dm?.end(!1);
  let i = document.createElement(`div`);
  i.style.cssText = `position:fixed;z-index:9999;left:0;top:0;width:48px;height:48px;pointer-events:none;background:url(/assets/ui/icons/${op(e)?.ability ?? e}.webp) center/cover;box-shadow:0 0 0 2px #17100b,0 0 0 4px #d9a441,0 8px 18px rgb(0 0 0/.55);`;
  let a = t.clientX,
    o = t.clientY,
    s = !1,
    c = null,
    l = (e) =>
      document
        .elementsFromPoint(e.clientX, e.clientY)
        .map((e) => e.closest?.(`[data-plass]`))
        .find(Boolean) ?? null,
    u = (e) => {
      if (!s) {
        if (Math.hypot(e.clientX - a, e.clientY - o) < 5) return;
        ((s = !0), document.body.append(i), (document.body.dataset.drar = `1`));
      }
      i.style.transform = `translate(${e.clientX - 24}px,${e.clientY - 24}px)`;
      let t = l(e);
      t !== c && (c?.classList.remove(`slipp`), (c = t), c?.classList.add(`slipp`));
    },
    d = (t, a) => {
      (removeEventListener(`pointermove`, u, !0),
        removeEventListener(`pointerup`, f, !0),
        removeEventListener(`pointercancel`, p, !0),
        i.remove(),
        c?.classList.remove(`slipp`),
        delete document.body.dataset.drar);
      let o = s;
      if (((dm = null), !t || !o)) return;
      let d = l(a);
      d ? cm(n, +d.dataset.plass, e, r) : r >= 0 && lm(n, r);
    },
    f = (e) => d(!0, e),
    p = () => d(!1);
  (addEventListener(`pointermove`, u, !0),
    addEventListener(`pointerup`, f, !0),
    addEventListener(`pointercancel`, p, !0),
    (dm = { end: d }));
}
var pm = {
    'orc-warrior': [`Gromtann`, `Urzog`, `Barsk`, `Krogar`, `Drenn`],
    'orc-shaman': [`Moruga`, `Urda`, `Sjagga`, `Thyra`, `Yrsk`],
    'undead-rogue': [`Skarn`, `Vissen`, `Gravik`, `Morkel`, `Askar`],
    'gnome-mage': [`Tindrik`, `Knirkel`, `Fitjof`, `Pinnfus`, `Gnistre`],
    'human-paladin': [`Aldrik`, `Hallvard`, `Brage`, `Edmund`, `Sigvart`],
  },
  mm = { 'orc-warrior': 0, 'orc-shaman': 0, 'undead-rogue': 0, 'gnome-mage': 1, 'human-paladin': 1 },
  hm = [`orc-warrior`, `undead-rogue`, `human-paladin`],
  gm = n(
    [`Null`, `Ett`, `To`, `Tre`, `Fire`, `Fem`, `Seks`, `Sju`, `Åtte`, `Ni`, `Ti`],
    [`Zero`, `One`, `Two`, `Three`, `Four`, `Five`, `Six`, `Seven`, `Eight`, `Nine`, `Ten`],
  ),
  X = (e) => e.hp / e.hpMax,
  Z = (e) => `${Math.max(1, Math.round(e * 100))}${n(`\xA0%`, `%`)}`,
  _m = (e, t) => n(`${e} poeng til ${t}`, `${e} ${e === 1 ? `point` : `points`} to ${t}`);
function eh({ me: e, units: t, facts: r = {}, winner: i, dur: a = 0, note: o = null }) {
  if (o?.up) return { text: n(`Ny rang: ${o.up}`, `New rank: ${o.up}`), gull: !0 };
  let s = (e) => ({ text: e, gull: !1 }),
    c = i === e.team,
    l = t.filter((t) => t.team !== e.team && !t.dead),
    u = t.filter((t) => t.team === e.team && t !== e),
    d = u.filter((e) => !e.dead),
    f = (e) => (e.control === `remote` ? n(`Motstanderen`, `Your opponent`) : e.name),
    p = o?.next && o.left <= 30 ? s(_m(o.left, o.next) + `.`) : null;
  if (i == null) return p;
  if (!c) {
    let e = l.length === 1 ? l[0] : null;
    return e && X(e) <= 0.35
      ? s(
          t.length > 2
            ? n(`Bare ${e.name} sto igjen, med ${Z(X(e))}.`, `Only ${e.name} was left, at ${Z(X(e))}.`)
            : n(`${f(e)} hadde ${Z(X(e))} igjen.`, `${f(e)} had ${Z(X(e))} left.`),
        )
      : p ||
          (e && X(e) <= 0.5
            ? s(n(`${f(e)} hadde ${Z(X(e))} igjen.`, `${f(e)} had ${Z(X(e))} left.`))
            : o?.next
              ? s(_m(o.left, o.next) + `.`)
              : null);
  }
  return !e.dead && X(e) <= 0.15
    ? s(n(`Du vant med ${Z(X(e))} liv.`, `You won with ${Z(X(e))} health.`))
    : !e.dead && u.length && !d.length
      ? s(n(`Du sto alene igjen, og vant.`, `You were the last one standing, and won.`))
      : e.dead && d.length === 1
        ? s(
            n(
              `${d[0].name} fullførte alene, med ${Z(X(d[0]))} liv.`,
              `${d[0].name} finished it alone, with ${Z(X(d[0]))} health.`,
            ),
          )
        : !e.dead && r.lowest < 0.1
          ? s(
              n(
                `Du var nede i ${Z(r.lowest)} liv, og vant.`,
                `You dropped to ${Z(r.lowest)} health, and won.`,
              ),
            )
          : p ||
            (r.kicks >= 3
              ? s(
                  n(
                    `${gm[r.kicks] ?? r.kicks} avbrudd avgjorde.`,
                    `${gm[r.kicks] ?? r.kicks} interrupts decided it.`,
                  ),
                )
              : !e.dead && X(e) <= 0.3
                ? s(n(`Du vant med ${Z(X(e))} liv.`, `You won with ${Z(X(e))} health.`))
                : o?.next
                  ? s(_m(o.left, o.next) + `.`)
                  : a > 0 && a < 40
                    ? s(n(`Over på ${Math.floor(a)} sekunder.`, `Over in ${Math.floor(a)} seconds.`))
                    : null);
}
function th(e) {
  let t = e[0];
  if (!t || t.ranked || t.rival || t.won === null) return null;
  let r = 0;
  for (let n of e) {
    if (n.ranked || n.rival || n.difficulty !== t.difficulty || n.won !== t.won) break;
    r++;
  }
  let i = uc.findIndex((e) => e.id === t.difficulty),
    a = i >= 0 && r >= 2 ? uc[i + (t.won ? 1 : -1)] : null;
  return a ? { id: a.id, text: n(`Prøv ${a.name}`, `Try ${a.name}`) } : null;
}
function nh(e, t, n) {
  let r = n.filter((e) => e.team !== t.team),
    i = r.reduce((e, t) => e + (t.dead ? 0 : X(t)), 0) / Math.max(1, r.length);
  return !e.bigUsed || i < 0.35 ? 1 : e.chain > 2 || e.kicks > 0 ? 2 : 0;
}
var rh = 5,
  ih = new Map();
function ah(e, t) {
  t === null ? ih.delete(e) : ih.set(e, t);
}
function oh(e) {
  let t = u[e]?.win;
  if (!t) return null;
  let n = ld(e).n < rh ? t : ih.has(e) ? [t[ih.get(e)]] : [],
    r = new Set(em(e).map((e) => op(e)?.ability ?? e)),
    i = h[e].filter((e) => !r.has(e)).map((e) => _[e].name),
    a = n.filter((e) => !i.some((t) => e.includes(t)));
  return a.length ? a : null;
}
var sh = () => (Object.values(id.all.stats).some((e) => e.won > 0) ? `normal` : uc[0].id),
  ch = () => id.all.history.length < 3,
  lh = (e) =>
    String(e ?? ``)
      .normalize(`NFKC`)
      .replace(/\s+/g, ` `)
      .trim(),
  uh = {
    0: `o`,
    1: `i`,
    3: `e`,
    4: `a`,
    5: `s`,
    7: `t`,
    8: `b`,
    9: `g`,
    ı: `i`,
    ø: `o`,
    æ: `ae`,
    ß: `ss`,
    đ: `d`,
    ł: `l`,
    а: `a`,
    е: `e`,
    о: `o`,
    р: `p`,
    с: `c`,
    х: `x`,
    у: `y`,
    і: `i`,
    к: `k`,
    м: `m`,
    т: `t`,
    н: `h`,
    в: `b`,
  },
  dh = (e) =>
    [...e.toLowerCase().normalize(`NFD`).replace(/\p{M}/gu, ``)].map((e) => uh[e] ?? e).join(``),
  fh = (e) => dh(e).replace(/[^\p{L}\p{N}]/gu, ``),
  ph =
    `nigger nigga faggot fagot tranny wetback fuck cunt whore bitch pussy penis vagina dildo blowjob handjob cumshot jizz wank bollock motherf asshole arsehole shit porn hentai rapist molest pedo paedo incest hitler himmler goebbels nazi holocaust whitepower siegheil heilh jihad alqaeda terrorist suicide killyour retard spastic putain connard salope encule bougnoul mierda joder cabron maricon pendejo caralho buceta viado merda ficken fotze hurensohn schlampe wichser arschloch neger kanake cazzo stronzo vaffan puttana jævla faen kneger svarting blyat pizda pidor хуй пизд бляд ебат пидор нигер хохол kurwa jebac pierdol spierdal orospu siktir amcik aminako`
      .split(` `)
      .map(fh),
  mh =
    /scunthorpe|shiitake|nigeria|snigger|therapist|matsushita|torpedo|pedometer|schwarzenegger|slutt/g,
  hh =
    `slut sluts raping verga fitte fitta nig nigs niger fag fags kike kikes chink gook coon paki spic beaner dyke homo cum cums tit tits boob boobs ass arse anal anus sex sexy rape rapes raper dick cock cocks fuk fuq wtf kys kkk isis puta puto porra kuk hore hui suka сука chuj cul pute nique ss sieg heil adolf kunt fanny twat semen sperm milf hoe negro nword epstein diddy`
      .split(` `)
      .map(fh),
  gh =
    `you du realplayer ekteplayer ekteplayer ektespiller yourfriend vennendin admin administrator moderator mod owner developer dev staff support system server official claude anthropic claudecraft worldofclaudecraft blizzard warcraft openai computer null undefined`
      .split(` `)
      .map(fh),
  _h = [`anthropic`, `blizzard`, `claudecraft`, `moderator`, `administrator`, `offisiell`, `official`],
  eg = (e) => e.replace(/(.)\1+/gu, `$1`),
  tg = ph.map(eg),
  ng = hh.map((e) => RegExp(`^x*${e}x*$`, `u`));
function rg(e) {
  let t = fh(e),
    n = t.replace(mh, ``),
    r = eg(n),
    i = dh(e.replace(/(\p{Ll})(\p{Lu})/gu, `$1 $2`))
      .split(/[^\p{L}\p{N}]+/u)
      .flatMap((e) => [e, e.replace(/[a-z]?\d+$/, ``)]);
  if (ph.some((e) => n.includes(e)) || tg.some((e) => r.includes(e))) return !0;
  let a = dh(e.replace(/\d/g, ``)).replace(/[^\p{L}]/gu, ``);
  return hh.some((e, n) => i.includes(e) || t === e || r === e || ng[n].test(a));
}
function ig(e) {
  let t = [...e].length;
  if (t < 3) return `kort`;
  if (t > 14) return `lang`;
  if (
    !/^[\p{Script=Latin}\p{Script=Cyrillic}0-9]+(?:[ '_-][\p{Script=Latin}\p{Script=Cyrillic}0-9]+)*$/u.test(
      e,
    ) ||
    (e.match(/\p{L}/gu) ?? []).length < 2
  )
    return `tegn`;
  let n = fh(e);
  return rg(e) || gh.includes(n) || _h.some((e) => n.includes(e)) ? `stygt` : null;
}
var ag = {
  dance: `dans`,
  dans: `dans`,
  danse: `dans`,
  flex: `flex`,
  muskler: `flex`,
  cheer: `victory`,
  juble: `victory`,
  jubel: `victory`,
};
[...new Set(Object.values(ag))];
var og = /^(w|whisper|tell|t|r|reply|s|say|y|yell|p|party)$/;
function sg(e, t) {
  let n = e.trim(),
    r = /^\/(\S*)\s*([\s\S]*)$/.exec(n);
  if (!r) return { text: n };
  let i = r[1].toLowerCase();
  if (i === `mute` || i === `unmute` || i === `ignore`) return { mute: i !== `unmute` };
  if (Object.hasOwn(ag, i)) return { emote: ag[i] };
  if (!og.test(i)) return { wrong: !!i };
  let a = r[2].trim();
  return {
    text:
      t &&
      a.toLowerCase().startsWith(t.toLowerCase()) &&
      /^(\s|$)/.test(a.slice(t.length)) &&
      og.exec(i)[1][0] !== `r`
        ? a.slice(t.length).trim()
        : a,
  };
}
var cg = `tuskgard.navn`,
  lg = /^[0-9a-f]{32}$/,
  ug = new Set(),
  Q = {};
try {
  Q = JSON.parse(localStorage.getItem(cg)) ?? {};
} catch {}
(lg.test(Q.id ?? ``) || (Q = {}), (typeof Q.navn != `string` || ig(Q.navn)) && (Q.navn = null));
var dg = () => {
    try {
      localStorage.setItem(
        cg,
        JSON.stringify({ id: Q.id, navn: Q.navn ?? void 0, spurt: Q.spurt, nytt: Q.nytt }),
      );
    } catch {}
  },
  fg = () => {
    for (let e of ug) e();
  },
  $ = {
    get navn() {
      return Q.navn ?? null;
    },
    get plass() {
      return Q.navn ? (Q.plass ?? null) : null;
    },
    set plass(e) {
      e !== Q.plass && ((Q.plass = e), fg());
    },
    get id() {
      return (
        Q.id ||
          ((Q.id = [...crypto.getRandomValues(new Uint8Array(16))]
            .map((e) => e.toString(16).padStart(2, `0`))
            .join(``)),
          dg()),
        Q.id
      );
    },
    get spurt() {
      return !!Q.spurt || !!Q.navn;
    },
    set spurt(e) {
      ((Q.spurt = !!e), $.id, dg());
    },
  };
Object.defineProperty($, 'nytt', {
  get: () => Q.nytt ?? !!Q.navn,
  set(e) {
    ($.nytt !== e || Q.nytt === void 0) && ((Q.nytt = e), $.id, dg(), fg());
  },
});
var pg = (e) => (ug.add(e), () => ug.delete(e)),
  mg = {
    kort: n(`Minst 3 tegn`, `At least 3 characters`),
    lang: n(`Høyst 14 tegn`, `At most 14 characters`),
    tegn: n(`Bare bokstaver og tall`, `Letters and numbers only`),
    stygt: n(`Velg et annet navn`, `Please pick another name`),
    opptatt: n(`Navnet er opptatt`, `That name is taken`),
    mange: n(`Vent litt og prøv igjen`, `Wait a moment and try again`),
    nett: n(`Får ikke kontakt med tjeneren`, `Can't reach the server`),
  };
async function hg(e, t) {
  try {
    let n = await fetch(`/api/` + e, {
      method: `POST`,
      body: JSON.stringify(t),
      signal: AbortSignal.timeout(8e3),
    });
    return n.ok ? await n.json() : null;
  } catch {
    return null;
  }
}
async function gg(e) {
  let t = lh(e),
    n = ig(t);
  if (n) return mg[n];
  if (t === Q.navn) return null;
  let r = await hg(`navn`, { id: $.id, navn: t });
  return !r || r.feil
    ? (mg[r?.feil] ?? mg.nett)
    : ((Q.navn = r.navn), (Q.spurt = !0), (Q.nytt ??= !1), dg(), fg(), null);
}
async function _g() {
  let e = Q.id && (await hg(`navn`, { id: Q.id, navn: null }));
  return Q.id && (!e || e.feil) ? !1 : ((Q = { spurt: !0 }), $.id, dg(), fg(), !0);
}
async function e_() {
  let e = await hg(`liste`, { id: Q.id ?? null });
  return e?.topp ? (e.meg && Q.navn && ($.plass = e.meg.plass), e) : null;
}
function t_({ text: e, done: t }) {
  let r = C(`input`, {
      type: `text`,
      maxlength: 14,
      autocomplete: `off`,
      autocapitalize: `words`,
      spellcheck: `false`,
      enterkeyhint: `done`,
      'aria-label': n(`Navnet ditt`, `Your name`),
      placeholder: n(`Navnet ditt`, `Your name`),
    }),
    i = C(`p.nv-feil`, { role: `status` }),
    a = C(`button.btn`, { type: `submit`, text: e });
  r.addEventListener(`input`, () => pe(i, ``));
  async function o() {
    if (a.disabled) return;
    a.disabled = !0;
    let e = await gg(r.value);
    ((a.disabled = !1), pe(i, e ?? ``), e ? (r.focus(), r.select()) : t());
  }
  return {
    el: C(
      `form.nv`,
      {
        novalidate: !0,
        onsubmit: (e) => {
          (e.preventDefault(), o());
        },
      },
      C(`div.v-lenke`, null, r, a),
      i,
    ),
    focus() {
      ((r.value = $.navn ?? ``), pe(i, ``), r.focus({ preventScroll: !0 }), r.select());
    },
  };
}
var n_ = il.filter(
    (e) => e.of !== `ekte` || !globalThis.document || document.documentElement.dataset.kamp,
  ),
  r_ = (e) => {
    let t = d.get(`gear`)?.[e];
    return t && hd(t) ? t : null;
  },
  i_ = (e) => d.get(`paint`)?.[e] ?? null,
  a_ = (e) => ol(r_(e), i_(e)),
  o_ = (e) => {
    let t = r_(e),
      n = i_(e);
    return t || n ? { s: t, f: n } : null;
  };
function s_(e, t) {
  (d.set(`paint.` + e, null), d.set(`gear.` + e, t));
}
var c_ = () => n_.some((e) => !d.get(`gearSeen`)?.[e.id] && hd(e.id)),
  l_ = () => {
    for (let e of n_) hd(e.id) && d.set(`gearSeen.` + e.id, !0);
  },
  u_ = [
    [`meg`, n(`Deg selv`, `Yourself`)],
    [`maal`, n(`Målet`, `Target`)],
    [`maalmaal`, n(`Målets mål`, `Target's target`)],
    [`fokus`, n(`Fokusmål`, `Focus target`)],
    [`lag`, n(`Laget ditt`, `Your team`)],
    [`fiender`, n(`Motstanderne`, `Opponents`)],
    [`linje`, n(`Handlingslinjene`, `Action bars`)],
    [`side1`, n(`Sidelinje 1`, `Side bar 1`)],
    [`side2`, n(`Sidelinje 2`, `Side bar 2`)],
    [`kast`, n(`Kastelinja di`, `Your cast bar`)],
    [`poeng`, n(`Kombopoeng og ladninger`, `Combo points and charges`)],
    [`klokke`, n(`Klokke og stilling`, `Clock and score`)],
    [`kart`, n(`Kartet`, `Minimap`)],
    [`varsel`, n(`Varsler`, `Alerts`)],
    [`raad`, n(`Råd underveis`, `Combat hints`)],
  ].map(([e, t]) => ({ id: e, name: t }));
function d_(e, t) {
  let n = (t) => {
      let n = e[t];
      if (!n) return;
      let r = d.get(`hud.` + t);
      ((n.dataset.del = t),
        (n.style.translate =
          r && (r.x || r.y) ? `calc(${r.x ?? 0} * var(--u)) calc(${r.y ?? 0} * var(--u))` : ``),
        (n.style.scale = r?.s && r.s !== 1 ? String(Math.max(0.5, Math.min(1.8, r.s))) : ``));
    },
    r = () => {
      for (let t in e) n(t);
      t?.();
    };
  return (
    r(),
    d.on((e) => {
      (e === `hud` || e.startsWith(`hud.`)) && r();
    })
  );
}
export {
  of as $,
  T as $t,
  nm as A,
  ie as An,
  oc as At,
  rp as B,
  gs as Bt,
  _m as C,
  pe as Cn,
  lc as Ct,
  lm as D,
  re as Dn,
  pc as Dt,
  mm as E,
  gt as En,
  _c as Et,
  em as F,
  tc as Ft,
  ep as G,
  to as Gt,
  sp as H,
  fa as Ht,
  sm as I,
  hs as It,
  lf as J,
  ro as Jt,
  tp as K,
  ma as Kt,
  um as L,
  ho as Lt,
  fp as M,
  rc as Mt,
  tm as N,
  cc as Nt,
  fm as O,
  se as On,
  mc as Ot,
  im as P,
  ec as Pt,
  uf as Q,
  an as Qt,
  np as R,
  ms as Rt,
  oh as S,
  _e as Sn,
  fc as St,
  pm as T,
  tt as Tn,
  tl as Tt,
  up as U,
  P as Ut,
  op as V,
  _s as Vt,
  lp as W,
  so as Wt,
  ff as X,
  no as Xt,
  df as Y,
  io as Yt,
  pf as Z,
  ca as Zt,
  sh as _,
  ut as _n,
  ru as _t,
  o_ as a,
  E as an,
  hd as at,
  nh as b,
  et as bn,
  ol as bt,
  s_ as c,
  ft as cn,
  ad as ct,
  _g as d,
  it as dn,
  tf as dt,
  D as en,
  rf as et,
  e_ as f,
  dt as fn,
  od as ft,
  eh as g,
  ht as gn,
  nf as gt,
  sg as h,
  ue as hn,
  gd as ht,
  c_ as i,
  en as in,
  ef as it,
  dp as j,
  ae as jn,
  sc as jt,
  rm as k,
  ce as kn,
  ac as kt,
  r_ as l,
  fe as ln,
  id as lt,
  pg as m,
  nt as mn,
  sd as mt,
  d_ as n,
  rn as nn,
  af as nt,
  a_ as o,
  nn as on,
  md as ot,
  $ as p,
  C as pn,
  ld as pt,
  sf as q,
  co as qt,
  n_ as r,
  _t as rn,
  dd as rt,
  l_ as s,
  ct as sn,
  _d as st,
  u_ as t,
  tn,
  mf as tt,
  t_ as u,
  w as un,
  cd as ut,
  ch as v,
  rt as vn,
  nu as vt,
  hm as w,
  he as wn,
  nl as wt,
  th as x,
  ge as xn,
  uc as xt,
  ah as y,
  me as yn,
  eu as yt,
  _f as z,
  cs as zt,
};

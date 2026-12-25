import {
  An as e,
  At as t,
  B as n,
  C as r,
  Cn as i,
  Ct as a,
  D as o,
  Dn as s,
  Dt as c,
  E as l,
  Et as u,
  F as d,
  Ft as f,
  G as p,
  Gt as m,
  H as h,
  Ht as g,
  I as _,
  Jt as v,
  K as y,
  Kt as b,
  L as x,
  M as S,
  Mt as C,
  O as w,
  Ot as ee,
  P as T,
  Pt as E,
  R as D,
  S as te,
  St as O,
  T as k,
  Tn as A,
  Tt as j,
  U as M,
  Ut as N,
  V as ne,
  Vt as re,
  W as ie,
  Wt as ae,
  Xt as oe,
  Yt as se,
  _t as ce,
  at as le,
  b as ue,
  bn as de,
  bt as et,
  c as tt,
  ct as P,
  d as nt,
  dn as rt,
  dt as it,
  f as at,
  fn as ot,
  ft as st,
  g as ct,
  gt as lt,
  hn as ut,
  ht as dt,
  it as en,
  j as tn,
  jn as F,
  k as nn,
  kt as I,
  l as rn,
  ln as an,
  lt as L,
  m as on,
  mn as R,
  nt as sn,
  ot as cn,
  p as ln,
  pn as z,
  pt as un,
  qt as dn,
  r as B,
  rt as er,
  s as tr,
  sn as nr,
  st as rr,
  t as ir,
  u as ar,
  un as V,
  ut as H,
  v as or,
  vt as sr,
  w as cr,
  wt as lr,
  x as ur,
  xt as dr,
  y as ei,
  yt as ti,
  z as ni,
  zt as U,
} from './parts-rNNH5cEj.js';
import {
  _ as ri,
  c as ii,
  d as ai,
  f as oi,
  g as si,
  h as W,
  l as ci,
  m as G,
  o as li,
  p as ui,
  s as di,
  t as K,
  u as ea,
  v as q,
  y as ta,
} from './classes-BBJhPp0P.js';
import {
  f as na,
  i as ra,
  o as ia,
  r as aa,
  t as J
} from './abilities-BijQv1Pl.js';
import {
  a as oa,
  i as sa,
  n as Y,
  o as ca,
  r as la,
  t as ua
} from './lang-D9csGyPz.js';
import {
  g as da,
  i as eo,
  p as to
} from './world-3qRJ45ut.js';

function no(e, t) {
  let n = document.documentElement,
    r = e?.settings?.GRADE,
    a = r?.exposure.value ?? 1,
    o = null,
    s = 0;
  if (e)
    for (let [t, n] of [
        [`shake`, 1],
        [`punch`, 1],
      ]) {
      let r = e[t].bind(e);
      e[t] = (e = n, t) => {
        let i = q.get(`shake`);
        i > 0.001 && r(e * i, t);
      };
    }
  let c = () => {
      r && (r.exposure.value = a * q.get(`light`));
    },
    l = () => {
      n.dataset.farger = q.get(`colors`);
    },
    u = () => {
      q.get(`calm`) ? (n.dataset.rolig = `1`) : delete n.dataset.rolig;
    };

  function d() {
    if ((clearInterval(s), o?.remove(), (o = null), !q.get(`fps`))) return;
    let n = z(`b`),
      r = z(`span`);
    ((o = z(`div.pan-fps`, {
      'aria-hidden': !0
    }, n, Y(` bilder i sekundet`, ` fps`), r)), t.append(o));
    let a = () => {
      let t = e?.stats;
      t && (i(n, String(Math.round(t.fps ?? 0))), i(r, `${oa((t.frame ?? 0).toFixed(1))} ms`));
    };
    (a(), (s = setInterval(a, 500)));
  }
  (c(), l(), u(), d());
  let f = q.on((e) => {
    e === `light` ? c() : e === `colors` ? l() : e === `calm` ? u() : e === `fps` && d();
  });
  return () => {
    (f(), clearInterval(s), o?.remove());
  };
}
var ro = /[?&]utvikling\b/.test(globalThis.location?.search ?? ``),
  io = (e) => Math.round(e * 100) + Y(` %`, `%`),
  ao = (e, t = 1) => oa(e.toFixed(t));

function oo(e, t, {
  vertical: n = !1,
  pick: r = !1
} = {}) {
  return (
    e.addEventListener(`pankey`, (i) => {
      let a =
        i.detail === (n ? `ArrowDown` : `ArrowRight`) ?
        1 :
        i.detail === (n ? `ArrowUp` : `ArrowLeft`) ?
        -1 :
        0;
      if (!a) return;
      let o = [...e.querySelectorAll(t)].filter((e) => !e.disabled && e.offsetParent),
        s = o.indexOf(document.activeElement);
      if (s < 0) return;
      i.preventDefault();
      let c = o[(s + a + o.length) % o.length];
      (c.focus(), r && c.click());
    }),
    e
  );
}

function X(e, t, n, r) {
  let i = z(`div.pk-valg.faner`, {
      role: `radiogroup`,
      'aria-label': r
    }),
    a = e.map(([e, t]) => {
      let r = z(`button`, {
        type: `button`,
        role: `radio`,
        text: t,
        onclick: () => {
          (n(e), o());
        },
      });
      return (i.append(r), [e, r]);
    }),
    o = () =>
    a.forEach(([e, n]) => {
      let r = t() === e;
      (n.setAttribute(`aria-checked`, r),
        (n.tabIndex = r ? 0 : -1),
        r &&
        document.activeElement !== n &&
        i.contains(document.activeElement) &&
        n.focus({
          preventScroll: !0
        }));
    });
  return (
    o(),
    (i.sync = () => {
      (o(), a.some(([, e]) => e.tabIndex === 0) || (a[0][1].tabIndex = 0));
    }),
    i.sync(),
    oo(i, `button`, {
      pick: !0
    })
  );
}

function so(e, t, n) {
  let r = z(
    `button.pk-bryter`, {
      type: `button`,
      role: `switch`,
      'aria-label': n,
      onclick: () => {
        (t(!e()), r.sync());
      },
    },
    z(`i`),
  );
  return ((r.sync = () => r.setAttribute(`aria-checked`, !!e())), r.sync(), r);
}

function co({
  min: e,
  max: t,
  step: n,
  get: r,
  set: a,
  fmt: o,
  label: s,
  late: c
}) {
  let l = z(`output`),
    u = z(`input`, {
      type: `range`,
      min: e,
      max: t,
      step: n,
      'aria-label': s
    }),
    d = z(`div.pk-skyv`, null, u, l),
    f = () => {
      let n = +u.value;
      (i(l, o(n)),
        u.style.setProperty(`--p`, `${((n - e) / (t - e)) * 100}%`),
        u.setAttribute(`aria-valuetext`, o(n)));
    };
  return (
    u.addEventListener(`input`, () => {
      (f(), c || a(+u.value));
    }),
    u.addEventListener(`change`, () => {
      (f(), a(+u.value));
    }),
    (d.sync = () => {
      ((u.value = r()), f());
    }),
    d.sync(),
    d
  );
}
var lo = (e, {
    short: t = !1
  } = {}) => z(`span.pk-tast`, {
    text: W(e, t),
    'aria-label': W(e)
  }),
  uo = {
    '%': io,
    '×': (e) => ao(e, 2) + Y(` ×`, `×`)
  };

function es(e) {
  let t = () => q.get(e.path),
    n = (t) => q.set(e.path, t);
  return e.type === `valg` ?
    X(e.options, t, n, e.name) :
    e.type === `skyv` ?
    co({
      ...e,
      get: t,
      set: n,
      fmt: uo[e.unit] ?? String,
      label: e.name
    }) :
    so(t, n, e.name);
}
var Z = (e, t, n = ``) => z(`button.btn` + n, {
    type: `button`,
    text: e,
    onclick: t
  }),
  Q = (e, t, n = ``) => z(`button.pk-lenke` + n, {
    type: `button`,
    text: e,
    onclick: t
  });

function ts(e, t, n, r = Z, a = ``) {
  let o = 0,
    s = () => {
      (clearTimeout(o), (o = 0), i(c, e), c.classList.remove(`spor`));
    },
    c = r(
      e,
      () => {
        o ? (s(), n()) : (i(c, t), c.classList.add(`spor`), (o = setTimeout(s, 4e3)));
      },
      a,
    );
  return ((c.__t = e), c);
}
var ns = (e, t, ...n) => z(`div.pk-tomt`, null, z(`b`, {
  text: e
}), z(`p`, {
  text: t
}), n);

function rs(e) {
  let t = z(`img.pan-portrett`, {
    alt: ``
  });
  return (
    (t.sync = () => {
      let n = ut(e.klass());
      t.__k !== n && (t.src = t.__k = n);
    }),
    t.sync(),
    t
  );
}

function is(e) {
  let t = document.querySelector(`.meny`),
    n = e.ctx.menu?.intro?.();
  if (!n) return;
  let r = e.stash(),
    i = n.close;
  ((t.hidden = !1), n.el.querySelector(`.btn`)?.focus({
    preventScroll: !0
  }));
  let a = e.grab((e, t) =>
    e === `keydown` ?
    t.code === `Escape` ?
    (t.repeat || n.close(), !0) :
    (t.stopImmediatePropagation(), !1) :
    !1,
  );
  n.close = () => {
    (i(), a(), (t.hidden = !0), r());
  };
}
var as = (e) => ({
  id: `spillmeny`,
  title: Y(`Spillmeny`, `Game menu`),
  w: 300,
  place: `midt`,
  modal: !0,
  onClose: () => e.drop(`meny`),
  build() {
    let t = z(`div.sm`),
      n = (t) => () => e.open(t),
      r = () => {
        (e.close(void 0, {
          quietly: !0
        }), e.ctx.toMenu?.());
      };

    function i() {
      let i = !!e.match?.sim.training,
        a = !!e.match?.online,
        o = Z(Y(`Fortsett`, `Resume`), () => e.close(`spillmeny`), `.gull`);
      ((o.dataset.forst = `1`),
        t.replaceChildren(
          ...[
            a &&
            z(`p.sm-nett`, {
              text: Y(
                `Kampen går videre mens menyen er åpen.`,
                `The match goes on while this menu is open.`,
              ),
            }),
            o,
            i && Z(Y(`Øving`, `Training`), n(`oving`)),
            Z(Y(`Innstillinger`, `Settings`), n(`innstillinger`)),
            Z(Y(`Hurtigtaster`, `Keybinds`), n(`taster`)),
            Z(Y(`Rediger skjermen`, `Edit screen`), n(`rediger`)),
            Z(Y(`Slik spiller du`, `How to play`), () => is(e)),
            i ?
            Z(Y(`Avslutt øvingen`, `End training`), r) :
            ts(
              Y(`Gi opp kampen`, `Forfeit match`),
              a ?
              Y(`Den andre vinner. Gi opp?`, `The other player wins. Forfeit?`) :
              e.ranked ?
              Y(`Teller som tap. Gi opp?`, `Counts as a loss. Forfeit?`) :
              Y(`Gi opp? Trykk igjen`, `Forfeit? Press again`),
              r,
            ),
          ].filter(Boolean),
        ));
    }
    return (i(), {
      el: t,
      show: i
    });
  },
});

function os(e) {
  let t = ne(e),
    r = J[t ? t.ability : e];
  return r ? {
    ref: e,
    ability: r,
    macro: t,
    name: t ? n(t) : r.name,
    icon: r.id
  } : null;
}

function ss(t, {
  small: n = !1,
  tag: r = `div`,
  cls: i = ``
} = {}) {
  let a = os(t),
    o = z(`div.ik`),
    s = z(r + `.rute` + i, r === `button` ? {
      type: `button`
    } : null, o);
  return (
    a && de(o, (n ? F : e)(a.icon)),
    a?.macro && s.append(z(`b.mk-merke`, {
      text: ni(a.macro.target)
    })),
    s
  );
}
var cs = () => (q.get(`barsOn.side2`) ? 4 : q.get(`barsOn.side1`) ? 3 : 2),
  ls = (e) => d(e).findIndex((e) => !e);

function us(e, t) {
  let n = ls(e),
    r = n >= 36 ? `side2` : n >= 24 ? `side1` : null;
  return (n < 0 || (r && !q.get(`barsOn.` + r) && q.set(`barsOn.` + r, !0), _(e, n, t)), n);
}

function ds(e, {
  rows: t = cs,
  info: n = !0,
  klass: r = () => e.klass()
} = {}) {
  let a = z(`div.ls`),
    o = ``;

  function s() {
    let s = r(),
      c = t(),
      l = d(s).slice(0, c * 12),
      u = [s, c, ...l, ...l.map((e, t) => G(`ability` + (t + 1)))].join(`|`) +
      JSON.stringify(q.get(`macros`)?.[s] ?? 0);
    u !== o &&
      ((o = u),
        a.replaceChildren(
          ...Array.from({
              length: c
            }, (t, r) =>
            z(
              `div.ls-rad`, {
                role: `group`,
                'aria-label': r < 2 ?
                  Y(`Handlingslinje ${r + 1}`, `Action bar ${r + 1}`) :
                  Y(`Sidelinje ${r - 1}`, `Side bar ${r - 1}`),
              },
              l.slice(r * 12, (r + 1) * 12).map((t, a) => {
                let o = r * 12 + a,
                  c = os(t),
                  l = ss(t, {
                    tag: `button`,
                    cls: `.ls-plass` + (c ? `` : `.tom`)
                  }),
                  u = G(`ability` + (o + 1)) ?? ui(`ability` + (o + 1));
                ((l.dataset.plass = o),
                  l.setAttribute(
                    `aria-label`,
                    `${Y(`Plass`, `Slot`)} ${o + 1}: ${c?.name ?? Y(`tom`, `empty`)}${u ? `, ` + W(u) : ``}`,
                  ),
                  (l.tabIndex = -1));
                let d = z(`kbd`);
                return (
                  i(d, u ? W(u, !0) : ``),
                  l.append(d),
                  l.addEventListener(`pointerdown`, (n) => {
                    !n.button && c && (n.preventDefault(), e.tips.hide(), w(t, n, {
                      klass: s,
                      from: o
                    }));
                  }),
                  n &&
                  e.tips.bind(l, () =>
                    c && !document.body.dataset.drar ?
                    {
                      ability: c.ability,
                      key: `ability` + (o + 1)
                    } :
                    null,
                  ),
                  l
                );
              }),
            ),
          ),
        ));
  }
  return (
    s(), {
      el: a,
      draw: s,
      destroy: q.on((e) => {
        a.isConnected && /^(bars|keys|macros)/.test(e) && s();
      }),
    }
  );
}
var ec = (e) =>
  e
  .toLocaleLowerCase(`nb`)
  .normalize(`NFKD`)
  .replace(/[\u0300-\u036f]/g, ``),
  tc = (e) => {
    let t = ec(e.trim()).split(/\s+/);
    return (e, n = ``) => {
      let r = ec(e),
        i = ` ` + ec(n);
      return t.every((e) => r.includes(e) || i.includes(` ` + e));
    };
  },
  nc = {
    path: `fullskjerm`,
    name: Y(`Fullskjerm`, `Fullscreen`)
  },
  rc = {
    path: `sprak`,
    name: Y(`Språk / Language`, `Language`),
    words: Y(
      `språk sprog language norsk bokmål norwegian engelsk english oversettelse translation`,
      `sprak language norsk bokmal norwegian engelsk english translation locale`,
    ),
  },
  ic = Y({
    input: `scroll scrolle rulle hjul hjulet musehjul mousewheel wheel zoom zoome vipper vippe tilt kameraet hopper trackpad touchpad pekeplate controls`,
    mouse: `følsomhet sensitivity sensitivitet mouse speed dpi hastighet sakte rask snu kameraet`,
    pad: `styreflate følsomhet sensitivity trackpad touchpad pekeplate speed hastighet sveipe`,
    keyTurn: `strafe turn keyboard wasd svinge snu gå tastatur`,
    follow: `camera follow følge kamera bak ryggen`,
    pillars: `camera collision kollisjon gjennomsiktig vegg stolpe pillar kameraet stopper`,
    faceTarget: `face target auto facing snur ansikt retning`,
    invertY: `invert invertert invertere omvendt vertical loddrett y-akse`,
    invertX: `invert invertert invertere omvendt horizontal vannrett x-akse`,
    rawMouse: `raw input mouse acceleration akselerasjon`,
    'barsOn.side1': `action bar actionbar side bar sidebar ekstra flere knapper plasser`,
    'barsOn.side2': `action bar actionbar side bar sidebar ekstra flere knapper plasser evneboka`,
    barsFew: `nybegynner skjul evner beginner easy færre knapper enklere ny`,
    barKeys: `show keys bokstaver knapper skjul taster action bar`,
    barCd: `cooldown cooldowns cd nedtelling timer sekunder countdown`,
    uiScale: `skala grensesnitt ui scale hud interface stor liten større mindre`,
    'frames.hp': `livbar liv helse health bar healthbar hp unit frame unitframe`,
    'plates.size': `nameplate nameplates name plate navn livbar over hodet health bar healthbar større mindre`,
    'plates.friends': `nameplate nameplates name plate friendly party lagkamerater`,
    'plates.cast': `avbryte castbar cast bar nameplate kast kaste interrupt trylling`,
    nextKey: `hjelp nybegynner lett enklere neste knapp evne rotasjon glød lyser blå blått anbefalt rotation helper suggest assisted highlight glow beginner`,
    chat: `chat prat skrive melding meldinger samtale hviske dempe mute whisper motstander`,
    hint: `hjelp tips hint hints tutorial veiledning advice coach`,
    numbers: `skade damage numbers floating combat text fct dmg crit flytende tall`,
    numbersSize: `combat text damage size stor liten større mindre tall skrift`,
    numbersDots: `combat text dot dots periodic bleed poison burn tall`,
    numbersIn: `combat text damage taken incoming innkommende tall`,
    numbersHeal: `combat text heal heals healing hot hots helbrede tall`,
    quality: `ytelse graphics quality skygge skygger shadows uklart uskarpt uskarp blurry oppløsning resolution skarpere pikslete detaljer hakker hakke hakk lagger lagg treig treigt treg tregt sakte vifte varm performance`,
    rate: `ytelse fps takt hz framerate frame rate frames hakker hakke hakk stutter lagger lagg treig treigt treg tregt ujevnt jevnt smooth vsync performance batteri`,
    light: `mørk mørkt lys lyst lysere mørkere brightness gamma dark`,
    fps: `ytelse fps counter teller måler framerate frame rate show`,
    clip: `video opptak film ta opp lagre lagring record recording clip clips replay x twitter`,
    fullskjerm: `fullscreen full screen hele skjermen vindu window`,
    'volumes.hoved': `volum lydstyrke master volume sound audio mute demp dempe stille`,
    'volumes.musikk': `volum music sang låt volume sound`,
    'volumes.effekter': `volum sfx sound effects lydeffekter slag volume`,
    'volumes.omgivelser': `volum ambience ambient sound bakgrunn bakgrunnslyd vind volume`,
    textSize: `skrift størrelse lese font text size bokstaver liten stor større`,
    colors: `fargeblind fargesvak colorblind color blind colourblind protanopia deuteranopia tritanopia`,
    shake: `kvalm bevegelse screen shake camera rister risting skjelver motion sickness`,
    calm: `animasjon animasjoner menyene reduced motion kvalm`,
    panelPause: `pause stopp stoppe`,
    nextTarget: `tab target next enemy bytt motstander`,
    prevTarget: `tab target previous enemy bytt motstander`,
    foe1: `target enemy arena1 motstander`,
    foe2: `target enemy arena2 motstander`,
    foe3: `target enemy arena3 motstander`,
    targetSelf: `target self meg`,
    ally1: `target party friend lagkamerat`,
    ally2: `target party friend lagkamerat`,
    focusSet: `set focus`,
    focusTarget: `target focus`,
    fwd: `frem forover gå forward move`,
    back: `rygge backward move`,
    left: `snu turn left`,
    right: `snu turn right`,
    strafeLeft: `strafe left`,
    strafeRight: `strafe right`,
    jump: `hoppe jump`,
    autorun: `autorun auto run autoløp`,
    freeLook: `mouselook mouse look musepeker`,
    dance: `danse dance emote`,
    flex: `flex muskler emote`,
    cheer: `cheer juble emote`,
    panelEvnebok: `spellbook spell book ferdigheter abilities`,
    panelTalenter: `talents talent tree build`,
    panelFigur: `stats character karakter`,
    panelRangering: `rank ranked rating ladder pvp`,
    panelBragder: `achievement achievements prestasjoner`,
    panelMakroer: `macro macros`,
    panelMaaler: `damage meter dps skademåler`,
    panelInnstillinger: `settings options`,
  }, {
    input: `scroll scrolling wheel mousewheel zoom zooming tilt camera jumps jumpy trackpad touchpad controls control scheme`,
    mouse: `sensitivity mouse speed dpi fast turn camera`,
    pad: `sensitivity trackpad touchpad speed swipe fast`,
    keyTurn: `strafe strafing turn turning keyboard wasd keys`,
    follow: `camera follow auto behind back chase`,
    pillars: `camera collision transparent wall see through pillar column`,
    faceTarget: `face facing target auto turn direction`,
    invertY: `invert inverted reverse flip vertical y-axis`,
    invertX: `invert inverted reverse flip horizontal x-axis`,
    rawMouse: `raw input mouse acceleration`,
    'barsOn.side1': `action bar actionbar side bar sidebar extra more buttons slots right`,
    'barsOn.side2': `action bar actionbar side bar sidebar extra more buttons slots right spellbook`,
    barsFew: `beginner new starter easy fewer buttons hide abilities simple simpler`,
    barKeys: `show keys keybinds hotkeys letters buttons action bar`,
    barCd: `cooldown cooldowns cd timer timers seconds countdown`,
    uiScale: `ui scale hud interface size bigger smaller larger`,
    'frames.hp': `health bar healthbar hp life unit frame unitframe percent numbers`,
    'plates.size': `nameplate nameplates name plate health bar healthbar bigger smaller larger`,
    'plates.friends': `nameplate nameplates name plate friendly friends allies party teammates`,
    'plates.cast': `castbar cast bar casting nameplate interrupt kick`,
    nextKey: `help beginner easy easier next button ability rotation helper suggest assisted highlight glow glows blue recommended one button`,
    chat: `chat talk type message messages whisper mute say opponent text`,
    hint: `help tips hint hints tutorial advice coach guide`,
    numbers: `damage numbers floating scrolling combat text fct dmg crit crits`,
    numbersSize: `combat text damage numbers size bigger smaller larger`,
    numbersDots: `combat text dot dots periodic bleed poison burn ticks`,
    numbersIn: `combat text damage taken incoming`,
    numbersHeal: `combat text heal heals healing hot hots`,
    quality: `graphics quality performance shadows blurry sharp sharper resolution pixelated details detail stutter lag laggy fan hot`,
    rate: `fps framerate frame rate frames hz lag laggy lagging stutter stuttering choppy smooth vsync performance battery`,
    light: `dark darker light lighter bright brighter brightness gamma`,
    fps: `fps counter show framerate frame rate performance`,
    clip: `video record recording clip clips replay save capture x twitter`,
    fullskjerm: `fullscreen full screen window windowed`,
    'volumes.hoved': `master volume sound audio loud loudness mute quiet`,
    'volumes.musikk': `music volume sound song soundtrack mute`,
    'volumes.effekter': `sfx sound effects hits volume mute`,
    'volumes.omgivelser': `ambience ambient ambiance sound background wind volume mute`,
    textSize: `font text size letters reading bigger smaller larger`,
    colors: `colorblind color blind colourblind colour protanopia deuteranopia tritanopia red green`,
    shake: `screen shake camera shaking motion sickness nausea dizzy`,
    calm: `reduced reduce motion animation animations menus sickness nausea`,
    panelPause: `pause stop freeze menu`,
    nextTarget: `tab target next enemy switch opponent`,
    prevTarget: `tab target previous last enemy switch opponent`,
    foe1: `target enemy arena1 opponent`,
    foe2: `target enemy arena2 opponent`,
    foe3: `target enemy arena3 opponent`,
    targetSelf: `target self me`,
    ally1: `target ally party friend teammate party1`,
    ally2: `target ally party friend teammate party2`,
    focusSet: `set focus`,
    focusTarget: `target focus`,
    fwd: `forward forwards move walk run`,
    back: `backward backwards back move walk`,
    left: `turn left`,
    right: `turn right`,
    strafeLeft: `strafe left sidestep`,
    strafeRight: `strafe right sidestep`,
    jump: `jump`,
    autorun: `autorun auto run`,
    freeLook: `mouselook mouse look cursor free`,
    dance: `dance emote`,
    flex: `flex muscles emote`,
    cheer: `cheer emote`,
    panelEvnebok: `spellbook spell book spells skills abilities`,
    panelTalenter: `talents talent tree build spec`,
    panelFigur: `stats statistics character`,
    panelRangering: `rank ranked rating ladder pvp`,
    panelBragder: `achievement achievements feats titles`,
    panelMakroer: `macro macros`,
    panelMaaler: `damage meter dps hps recount details`,
    panelInnstillinger: `settings options menu`,
  }, ),
  ac = `keybind keybinds keybinding hotkey hotkeys keyboard tastatur snarvei snarveier shortcut`,
  oc = (e) => ic[e] ?? ``,
  sc = {
    'stun stuns stunned cc': `storm skjelvslag nyrestot bakhold rettferdshammer`,
    'interrupt interrupts kick counterspell pummel lockout': `nevestot vindstot spark motformel strupegrep skjoldkast`,
    'silence silenced': `strupegrep skjoldkast`,
    'slow slows slowed snare': `knekk kastoks jordtramp froststot tordenbrak lenketotem nattsnitt kastedolk frostbolt iskjegle lysdom`,
    'root roots rooted cc': `rotgrep frostnova frostring`,
    'fear fears cc': `krigsbrol`,
    'disarm disarms': `avvaepning`,
    'knockback knock': `tordenbrak`,
    'cc crowd control incapacitate disorient blind sleep': `forheks isfengsel forvandling dragepust oyestov dvaletak oregrep anger blendendelys`,
    'heal heals healing': `seiershogg helbredelse livstotem livsbolge kjedehjelp forfedre blodeliksir helliglys lysglimt lysvirvel lysband sistehap`,
    'defensive defensives defense survive': `steinhud oksevern speilvern jernvilje samlingsrop dekkvenn andeskall unnvik skyggekappe roykteppe isblokk speilbilder tilbakespoling gudeskjold vernendehand offerhand vernesirkel helligskjerm`,
    'absorb shield defensive': `steinhud jordskjold isbarriere`,
    'burst offensive': `krigsrus stormand nattenstime arkanglod gyllenvrede`,
    'dispel cleanse purge magic': `rens utrensk losne rensendelys magirover`,
    'freedom unsnare': `frihet andelop`,
    'stealth invisible hide': `snik forsvinn`,
    'mobility movement speed sprint dash gap closer': `storm kjempesprang andelop skyggesteg kvikkfot glimt ridderspore frihet`,
    'trinket break cc': `brytfri`,
    'execute finisher finish': `nadestot innvollsstikk vredeshammer flammesmell`,
    'aoe area': `virvel kjedelyn meteor bladvirvel innvigelse lysvirvel jordtramp`,
  },
  cc = new Map();
if (ua)
  for (let [e, t] of Object.entries(sc))
    for (let n of t.split(` `)) cc.set(n, [cc.get(n), e].filter(Boolean).join(` `));

function lc(e) {
  return ii
    .map((t) => [
      t,
      [...(t.id === `tilgang` ? [rc] : []), ...t.options, ...(t.id === `grafikk` ? [nc] : [])].filter(
        (n) =>
        e(
          `${t.name} ${n.name} ${n.help ?? ``} ${(n.options ?? []).map((e) => e[1]).join(` `)}`,
          n.words ?? oc(n.path),
        ),
      ),
    ])
    .filter(([, e]) => e.length);
}

function uc(e, t = () => ``, n = () => null) {
  return di
    .filter((e) => !e.id.startsWith(`side`) || q.get(`barsOn.` + e.id))
    .map((r) => [
      r,
      r.keys
      .filter(([i, a]) =>
        e(
          `${Y(`Hurtigtaster`, `Keybinds`)} ${r.group} ${a} ${t(i)}`,
          `${ac} ${oc(i)} ${cc.get(n(i)) ?? ``}`,
        ),
      )
      .map(([e]) => e),
    ])
    .filter(([, e]) => e.length);
}
var dc = /^(Shift|Control|Alt|Meta)(Left|Right)$/,
  el = (e) => {
    let t = /^ability(\d+)$/.exec(e);
    return t ? t[1] - 1 : -1;
  };

function tl(e, t) {
  let n = el(e),
    r = n >= 0 ? os(d(t)[n]) : null;
  return r ? r.name : (li[e] ?? e);
}

function nl(e, t) {
  let n = null;

  function r() {
    if (!n) return !1;
    let e = n;
    return ((n = null), e.release?.(), e.box.remove(), t(), !0);
  }

  function i(t, i) {
    let {
      act: a,
      which: o,
      box: s
    } = n,
    c = ci(t);
    if (!c || c === a) {
      (r(), si(a, o, t), i.focus());
      return;
    }
    (n.release(), (n.release = null));
    let l = o ? ui(a) : G(a),
      u = (e) => () => {
        (r(), e?.(), i.focus());
      },
      d = Z(
        l ? Y(`Bytt tastene`, `Swap keys`) : Y(`Flytt hit`, `Move here`),
        u(() => si(a, o, t, {
          swap: !!l
        })),
        `.liten`,
      );
    (s.replaceChildren(
        ...[
          z(
            `span`,
            null,
            z(`b`, {
              text: W(t)
            }),
            Y(` brukes av ${tl(c, e.klass())}.`, ` is used by ${tl(c, e.klass())}.`),
          ),
          d,
          l &&
          Q(
            Y(`Flytt hit`, `Move here`),
            u(() => si(a, o, t)),
          ),
          Q(Y(`Avbryt`, `Cancel`), u()),
        ].filter(Boolean),
      ),
      s.classList.add(`krasj`),
      s.scrollIntoView({
        block: `nearest`
      }),
      d.focus());
  }
  return {
    ask: function(a, o, s, c) {
      r();
      let l = z(
        `div.ky-svar`,
        null,
        z(`span`, {
          text: Y(
            `Trykk en tast eller en sideknapp på musa. Esc avbryter, Slett fjerner tasten.`,
            `Press a key or a side mouse button. Esc cancels, Backspace clears the key.`,
          ),
        }),
      );
      ((n = {
          act: a,
          which: o,
          box: l
        }),
        c.append(l),
        t(),
        (n.release = e.grab((e, t) => {
          if (e === `mousedown` && t.button === 0) {
            let e = s.contains(t.target);
            return (setTimeout(r), e);
          }
          if (e !== `keydown` && e !== `mousedown`) return t.button !== 0;
          if (t.type === `keydown` && (t.repeat || dc.test(t.code))) return !0;
          if (t.code === `Escape`) return (r(), s.focus(), !0);
          if (t.code === `Backspace` || t.code === `Delete`) return (r(), si(a, o, null), s.focus(), !0);
          let n = ai(t);
          return (n && i(n, s), !0);
        })));
    },
    cancel: r,
    waiting: (e, t) => n?.act === e && n.which === t,
  };
}

function rl(e) {
  let t = ``,
    n = nl(e, () => g()),
    r = n.cancel,
    a = z(`div.ky-grupper`),
    o = new Map(),
    s = X(
      [
        [!1, Y(`Felles for alle klasser`, `All classes`)],
        [!0, Y(`Egne for denne`, `This class only`)],
      ],
      () => oi(e.klass()),
      (t) => {
        (r(), ri(e.klass(), t));
      },
      Y(`Hvem tastene gjelder for`, `Who the keybinds apply to`),
    ),
    c = Z(Y(`Hurtigmodus`, `Quick bind`), () => e.open(`hurtig`), `.gull.liten`),
    l = z(`div.ky`, null, z(`div.ky-topp`, null, s, c), a);

  function u(t) {
    let a = e.klass(),
      o = el(t),
      s = o >= 0 ? os(d(a)[o]) : null,
      c = [0, 1].map((e) => {
        let i = z(`button.pk-tast`, {
          type: `button`,
          onclick: () => n.ask(t, e, i, l),
          oncontextmenu: (n) => {
            (n.preventDefault(), r(), si(t, e, null));
          },
        });
        return i;
      }),
      l = z(
        `div.ky-rad` + (o >= 0 ? `.ky-plass` : ``) + (o >= 0 && !s ? `.tom` : ``),
        null,
        o >= 0 && ss(d(a)[o], {
          small: !0
        }),
        z(
          `div.ky-navn`,
          null,
          z(`b`, {
            text: s?.name ?? (o >= 0 ? Y(`Tom plass`, `Empty slot`) : li[t])
          }),
        ),
        z(`div.ky-taster`, null, c),
      ),
      u = {
        act: t,
        el: l,
        caps: c,
        sync: f
      };

    function f() {
      [G(t), ui(t)].forEach((e, r) => {
        let a = n.waiting(t, r);
        ((c[r].className = `pk-tast` + (a ? ` venter` : e ? `` : ` tom`)),
          i(c[r], a ? Y(`Trykk tast`, `Press key`) : e ? W(e) : Y(`Ingen`, `None`)),
          c[r].setAttribute(
            `aria-label`,
            `${s?.name ?? li[t]}, ${r ? Y(`andre tast`, `second key`) : Y(`første tast`, `first key`)}: ${e ? W(e) : Y(`ingen`, `none`)}`,
          ));
      });
    }
    return (s && e.tips.bind(l.querySelector(`.rute`), () => ({
      ability: s.ability
    })), f(), u);
  }
  let f = (e) => {
      let t = u(e);
      return (o.set(e, [...(o.get(e) ?? []), t]), t.el);
    },
    p = new Set();

  function m(e) {
    let t = el(e[0]) + 1,
      n = el(e.at(-1)) + 1,
      i = `k` + t,
      a = z(`div.ky-tomme`),
      o = e.filter((e) => G(e) || ui(e)).length,
      s = z(
        `button.ky-apne`, {
          type: `button`,
          onclick: () => {
            (r(), p.has(i) ? p.delete(i) : p.add(i), l());
          },
        },
        z(`b`, {
          text: Y(`Tomme plasser ${t}–${n}`, `Empty slots ${t}–${n}`)
        }),
        z(`small`, {
          text: o ?
            Y(`${o} har tast`, `${o} ${o === 1 ? `has a key` : `have keys`}`) :
            Y(`Ingen taster`, `No keys`),
        }),
        z(`i`),
      );
    a.append(s);
    let c = z(`div.ky-liste`);
    a.append(c);
    let l = () => {
      let t = p.has(i);
      (s.setAttribute(`aria-expanded`, t),
        t && !c.childElementCount && c.append(...e.map(f)),
        (c.hidden = !t));
    };
    return (l(), a);
  }

  function h(t, n, r = !0) {
    let i = e.klass(),
      a = d(i),
      o = (e) => el(e) >= 0 && !os(a[el(e)]),
      s = [],
      c = null;
    for (let e = 0; e < n.length;) {
      let t = e;
      for (; r && t < n.length && o(n[t]);) t++;
      t - e > 1 ?
        (s.push(m(n.slice(e, t))), (c = null), (e = t)) :
        (c || s.push((c = z(`div.ky-liste`))), c.append(f(n[e])), e++);
    }
    return z(`section.ky-gruppe`, {
      'data-gruppe': t.id
    }, z(`h3`, {
      text: t.group
    }), s);
  }
  let g = () => {
    for (let e of o.values())
      for (let t of e) t.sync();
  };
  return (
    e.tool(`hurtig`, () => il(e)), {
      el: l,
      refresh: function(n) {
        let r = e.klass();
        ((s.querySelectorAll(`button`)[1].textContent = Y(
            `Egne for ${K[r].name.toLowerCase()}`,
            `${K[r].name} only`,
          )),
          s.sync());
        let i = r + `|` + d(r).join() + JSON.stringify(q.get(`macros`)?.[r] ?? 0);
        !n && i === t ?
          g() :
          ((t = i),
            o.clear(),
            a.replaceChildren(
              ...di
              .filter((e) => !e.id.startsWith(`side`) || q.get(`barsOn.` + e.id))
              .map((e) =>
                h(
                  e,
                  e.keys.map(([e]) => e),
                ),
              ),
            ));
      },
      cancel: r,
      reveal(e) {
        let t = l.querySelector(`[data-gruppe=${e}]`);
        t && t.scrollIntoView({
          block: `start`
        });
      },
      reset() {
        (r(), q.resetKeys());
      },
      search(n) {
        let r = uc(
          n,
          (t) => tl(t, e.klass()),
          (t) => os(d(e.klass())[el(t)])?.ability.id,
        );
        return r.length ?
          ((t = ``),
            o.clear(),
            z(
              `div`,
              null,
              r.map(([e, t]) => h(e, t, !1)),
            )) :
          null;
      },
    }
  );
}

function il(e) {
  let t = e.stash(),
    n = e.inFight(),
    r = z(`p.hm-svar`, {
      role: `status`
    }),
    a = n ? null : ds(e, {
      rows: () => 2,
      info: !1
    });
  e.hold(`hurtig`);
  let o = null,
    s = z(
      `div.hm.panel` + (n ? `` : `.meny`),
      null,
      z(`h2`, {
        text: Y(`Hurtigmodus`, `Quick bind`)
      }),
      z(`p`, {
        text: Y(
          `Hold pekeren over en evne og trykk tasten du vil ha.`,
          `Hover an ability and press the key you want.`,
        ),
      }),
      a?.el,
      r,
      z(
        `div.hm-bunn`,
        null,
        z(`small`, {
          text: Y(`Slett fjerner tastene fra evnen.`, `Backspace clears the keys of the ability.`),
        }),
        Z(Y(`Ferdig`, `Done`), () => d(), `.gull.liten`),
      ),
    );
  e.root.el.insertBefore(s, e.tips.box);
  let c = (e) => {
    (i(r, e), r.animate?.([{
      opacity: 0.2
    }, {
      opacity: 1
    }], {
      duration: 140
    }));
  };
  c(Y(`Ingen evne under pekeren`, `No ability under the cursor`));
  let l = (t) => {
    let n =
      document
      .elementsFromPoint(t.clientX, t.clientY)
      .map((e) => e.closest?.(`[data-plass]`))
      .find(Boolean) ?? null;
    if (n === o) return;
    if ((o?.classList.remove(`hurtig-her`), (o = n), !n)) {
      c(Y(`Ingen evne under pekeren`, `No ability under the cursor`));
      return;
    }
    n.classList.add(`hurtig-her`);
    let r = `ability` + (+n.dataset.plass + 1),
      i = [G(r), ui(r)].filter(Boolean).map((e) => W(e));
    c(`${tl(r, e.klass())}: ${i.length ? i.join(Y(` og `, ` and `)) : Y(`ingen tast`, `no key`)}`);
  };
  (addEventListener(`pointermove`, l, !0), (document.documentElement.dataset.hurtig = `1`));
  let u = e.grab((t, n) => {
    if (t === `keydown` && n.code === `Escape`) return (d(), !0);
    if (n.button === 0 && t !== `keydown`) return !s.contains(n.target);
    if ((t !== `keydown` && t !== `mousedown`) || n.repeat || dc.test(n.code)) return !0;
    if (!o) return (c(Y(`Hold pekeren over en evne først`, `Hover an ability first`)), !0);
    let r = `ability` + (+o.dataset.plass + 1),
      i = tl(r, e.klass()),
      a = o.dataset.plass,
      l = () => {
        ((o = document.querySelector(`[data-plass="${a}"]:hover`) ?? o),
          o.classList.add(`hurtig-her`),
          o.dispatchEvent(new PointerEvent(`pointerenter`)));
      };
    if (n.code === `Backspace` || n.code === `Delete`)
      return (si(r, 0, null), si(r, 1, null), c(Y(`${i}: ingen tast`, `${i}: no key`)), l(), !0);
    let u = ai(n);
    if (!u) return !0;
    let f = ci(u),
      p = G(r);
    return f === r ?
      (c(Y(`${i}: ${W(u)} fra før`, `${i}: already on ${W(u)}`)), !0) :
      (si(r, 0, u, {
          swap: !0
        }),
        c(
          `${i}: ${W(u)}${f ? `. ${tl(f, e.klass())} ${Y(`fikk`, `got`)} ${p ? W(p) : Y(`ingen tast`, `no key`)}` : ``}`,
        ),
        l(),
        !0);
  });

  function d() {
    (u(),
      removeEventListener(`pointermove`, l, !0),
      o?.classList.remove(`hurtig-her`),
      delete document.documentElement.dataset.hurtig,
      a?.destroy(),
      s.remove(),
      e.tips.hide(),
      t(),
      e.drop(`hurtig`));
  }
  return !0;
}
var al = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 9a6.200 6.200 0 1 1 1.700 5.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M1.500 4.800 4.200 9.900 9.300 7.400" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function ol(e) {
  return {
    id: `innstillinger`,
    title: Y(`Innstillinger`, `Settings`),
    w: 1060,
    place: `midt`,
    build() {
      let t = `mus`,
        n = [],
        r = rl(e),
        a = z(`input.pk-sok`, {
          type: `search`,
          placeholder: Y(`Søk`, `Search`),
          'aria-label': Y(`Søk i innstillingene`, `Search settings`),
          spellcheck: `false`,
          autocomplete: `off`,
        }),
        o = z(`nav.op-nav`, {
          role: `tablist`,
          'aria-label': Y(`Kategorier`, `Categories`)
        }),
        s = z(`div.op-side`, {
          tabindex: -1
        }),
        c = z(`span.op-endret`),
        l = [ii[0], {
          id: `taster`,
          name: Y(`Hurtigtaster`, `Keybinds`)
        }, ...ii.slice(1)],
        u = l.map((e) => {
          let t = z(`button.rad-valg`, {
            type: `button`,
            role: `tab`,
            text: e.name,
            onclick: () => {
              ((a.value = ``), h(e.id));
            },
          });
          return (o.append(t), [e.id, t]);
        });
      oo(o, `button`, {
        vertical: !0,
        pick: !0
      });

      function d(t) {
        let n = es(t),
          r = z(`button.op-angre`, {
            type: `button`,
            'aria-label': Y(`Tilbake til standard: ${t.name}`, `Reset to default: ${t.name}`),
            onclick: () => {
              (q.reset(t.path), a.sync(), y());
            },
          });
        r.innerHTML = al;
        let i = z(`div.op-rad`, null, z(`div.op-tekst`, null, z(`b`, {
            text: t.name
          })), n, r),
          a = {
            o: t,
            sync() {
              (n.sync(), r.classList.toggle(`synlig`, q.get(t.path) !== q.defaultOf(t.path)));
            },
          };
        return (
          (a.el = i),
          t.help &&
          (e.tips.bind(i.firstChild, () => ({
              title: t.name,
              text: t.help
            })),
            (n.querySelector(`input`) ?? n).setAttribute(`aria-description`, t.help)),
          a.sync(),
          a
        );
      }
      let f = document.fullscreenEnabled ?
        (function() {
          let t = so(
            () => !!document.fullscreenElement,
            async (e) => {
                try {
                  e
                    ?
                    (await document.documentElement.requestFullscreen({
                        navigationUI: `hide`
                      }),
                      await navigator.keyboard?.lock?.([`Escape`])) :
                    await document.exitFullscreen();
                } catch {}
                t.sync();
              },
              Y(`Fullskjerm`, `Fullscreen`),
          );
          document.addEventListener(`fullscreenchange`, t.sync);
          let n = z(
            `div.op-rad`,
            null,
            z(`div.op-tekst`, null, z(`b`, {
              text: Y(`Fullskjerm`, `Fullscreen`)
            })),
            t,
            z(`span`),
          );
          return (
            e.tips.bind(n.firstChild, () => ({
              title: Y(`Fullskjerm`, `Fullscreen`),
              text: Y(
                `Esc åpner fortsatt spillmenyen. Hold Esc for å gå ut.`,
                `Esc still opens the game menu. Hold Esc to exit.`,
              ),
            })),
            n
          );
        })() :
        null,
        p = (() => {
          let t = X(
              [
                [`nb`, `Norsk`],
                [`en`, `English`],
              ],
              () => la,
              ca,
              rc.name,
            ),
            n = z(`div.op-rad`, null, z(`div.op-tekst`, null, z(`b`, {
              text: rc.name
            })), t, z(`span`));
          return (
            e.tips.bind(n.firstChild, () => ({
              title: rc.name,
              text: e.inFight() ?
                Y(`Kan byttes på hovedmenyen.`, `Change it from the main menu.`) :
                Y(`Spillet lastes på nytt når du bytter.`, `The game reloads when you switch.`),
            })), {
              el: n,
              sync() {
                for (let n of t.children) n.disabled = e.inFight();
                t.sync();
              },
            }
          );
        })(),
        m = (e, t, r) => {
          let i = t.filter((e) => e !== nc && e !== rc).map(d);
          return (
            n.push(...i),
            z(
              `section.op-gruppe`,
              null,
              r && z(`h3`, {
                text: e.name
              }),
              e.id === `tilgang` && (!r || t.includes(rc)) && p.el,
              i.map((e) => e.el),
              e.id === `grafikk` && (!r || t.includes(nc)) && f,
            )
          );
        };

      function h(e) {
        ((t = l.some((t) => t.id === e) ? e : `mus`), g(), (s.scrollTop = 0));
      }

      function g() {
        let e = a.value.trim();
        ((n = []), p.sync());
        let i = [];
        for (let [n, r] of u) {
          let i = !e && n === t;
          (r.setAttribute(`aria-selected`, i), (r.tabIndex = i || (e && n === t) ? 0 : -1));
        }
        if (e) {
          let t = tc(e);
          for (let [e, n] of lc(t)) {
            let t = f ? n : n.filter((e) => e !== nc);
            t.length && i.push(m(e, t, !0));
          }
          let n = r.search(t);
          (n && i.push(n),
            i.length ||
            i.push(
              ns(
                Y(`Fant ingenting`, `Nothing found`),
                Y(
                  `Ingen innstilling eller tast heter noe med «${a.value.trim()}».`,
                  `No setting or keybind matches “${a.value.trim()}”.`,
                ),
                Q(Y(`Tøm søket`, `Clear search`), () => {
                  ((a.value = ``), g(), a.focus());
                }),
              ),
            ));
        } else
          t === `taster` ?
          (r.refresh(), i.push(r.el)) :
          i.push(
            m(
              l.find((e) => e.id === t),
              l.find((e) => e.id === t).options,
            ),
          );
        (s.replaceChildren(...i), s.classList.toggle(`med-taster`, !e && t === `taster`), y());
      }
      let _ = () =>
        (t === `taster` ? [] : (ii.find((e) => e.id === t)?.options ?? [])).filter(
          (e) => q.get(e.path) !== q.defaultOf(e.path),
        ),
        v = Q(Y(`Tilbake til standard`, `Reset to default`), () => {
          if (t === `taster`) r.reset();
          else
            for (let e of _()) q.reset(e.path);
          g();
        });

      function y() {
        let e = !a.value.trim(),
          n = _().length;
        ((v.hidden = !e || (t !== `taster` && !n)),
          (c.hidden = !e || t === `taster` || !n),
          i(
            c,
            n === 1 ?
            Y(`Ett valg er endret`, `One setting changed`) :
            Y(`${n} valg er endret`, `${n} settings changed`),
          ));
      }
      (a.addEventListener(`input`, g),
        q.on((i) => {
          if (b.isConnected && e.isOpen(`innstillinger`)) {
            (t === `taster` || a.value) &&
            (i === `keys` || i === `keySets` || i.startsWith(`bars`) || i.startsWith(`macros`)) &&
            r.refresh();
            for (let e of n) e.sync();
            y();
          }
        }));
      let b = z(`div.op`, null, z(`div.op-meny`, null, z(`label.pk-sokfelt`, null, a), o), s);
      return (
        g(), {
          el: b,
          foot: [c, v, Z(Y(`Ferdig`, `Done`), () => e.close(`innstillinger`), `.gull.liten`)],
          refresh: () => {
            (r.refresh(!0), g());
          },
          beforeClose: () => !r.cancel(),
          show(i) {
            if (i?.page)
              ((a.value = ``), h(i.page), i.group && requestAnimationFrame(() => r.reveal(i.group)));
            else {
              p.sync();
              for (let e of n) e.sync();
            }
            for (let [n, r] of u) r.toggleAttribute(`data-forst`, n === t && !e.live());
          },
        }
      );
    },
  };
}
var sl = [
    [`skade`, Y(`Skade`, `Damage`), ``],
    [
      `stopp`,
      Y(`Stoppe og holde`, `Control`),
      `knekk nevestot skjelvslag krigsbrol jordtramp avvaepning kastoks froststot vindstot tordenbrak forheks utrensk lenketotem slukertotem rotgrep nyrestot strupegrep spark oyestov dvaletak oregrep roykteppe sargift isfengsel motformel frostnova dragepust forvandling iskjegle frostring magirover skjoldkast rettferdshammer anger blendendelys`,
    ],
    [
      `vern`,
      Y(`Overleve og hjelpe`, `Survive and support`),
      `steinhud brytfri seiershogg dekkvenn speilvern oksevern jernvilje samlingsrop krigsbanner helbredelse livstotem jordskjold livsbolge kjedehjelp forfedre rens vekketotem andeskall unnvik skyggekappe blodeliksir isbarriere isblokk losne tilbakespoling speilbilder nykraft helliglys lysglimt frihet gudeskjold vernendehand rensendelys offerhand vernesirkel helligskjerm lysband sistehap`,
    ],
    [
      `flytt`,
      Y(`Komme fram og unna`, `Movement`),
      `storm kjempesprang andelop skyggesteg snik forsvinn kvikkfot glimt ridderspore`,
    ],
  ],
  cl = new Map(
    sl.flatMap(([e, , t]) =>
      t
      .split(` `)
      .filter(Boolean)
      .map((t) => [t, e]),
    ),
  ),
  ll = (e) => e[0].toUpperCase() + e.slice(1);

function ul(t) {
  return {
    id: `evnebok`,
    title: Y(`Evnebok`, `Spellbook`),
    w: 940,
    place: `venstre`,
    build() {
      let n = t.klass(),
        r = null,
        i = new Map(),
        a = rs(t),
        s = z(`div.eb-liste.rull`, {
          tabindex: -1
        }),
        c = z(`div.eb-side`),
        l = ds(t, {
          rows: () => 2,
          klass: () => n
        }),
        u = z(`div.eb-linjer`, null, l.el),
        d = z(`div.eb`, null, z(`div.eb-inn`, null, s, c), u),
        f = (e) => tn(e),
        p = () => ia[n].filter((e) => f(e) || ro),
        m = (e) => {
          let t = T(n, e);
          return t < 0 ? null : [G(`ability` + (t + 1)), ui(`ability` + (t + 1))].filter(Boolean);
        };

      function h(e) {
        let a = na[e],
          o = J[e],
          s = z(`span.eb-taster`),
          c = z(
            `button.eb-rad.rad-valg` + (a ? `.fast` : ``) + (o && !f(e) ? `.uklar` : ``), {
              type: `button`,
              tabindex: -1,
              onclick: () => y(e)
            },
            a ? g(e) : ss(e),
            z(`span.eb-navn`, null, z(`b`, {
              text: (a ?? o).name
            })),
            s,
          );
        return (
          o &&
          c.addEventListener(`pointerdown`, (r) => {
            r.button ||
              (r.preventDefault(),
                t.live() || c.focus({
                  preventScroll: !0
                }),
                f(e) && w(e, r, {
                  klass: n
                }));
          }), {
            el: c,
            sync() {
              let t = o && m(e);
              (s.replaceChildren(...(t?.length ? [lo(t[0], {
                  short: !0
                })] : [])),
                c.setAttribute(`aria-pressed`, e === r),
                (c.tabIndex = e === (r ?? i.keys().next().value) ? 0 : -1),
                c.setAttribute(
                  `aria-label`,
                  `${(a ?? o).name}. ${a ? Y(`Virker alltid`, `Always active`) : o.answers}`,
                ));
            },
          }
        );
      }
      let g = (t) => {
        let n = z(`div.ik`);
        return (de(n, e(t)), z(`div.rute`, null, n));
      };

      function _() {
        i.clear();
        let e = p(),
          t = (e) => {
            let t = h(e);
            return (i.set(e, t), t.el);
          },
          o = (e, n) =>
          n.length > 0 &&
          z(`section`, {
            role: `group`,
            'aria-label': e
          }, z(`h4`, {
            text: e
          }), n.map(t)),
          c = [
            ...sl.map(([t, n]) =>
              o(
                n,
                e.filter((e) => (cl.get(e) ?? `skade`) === t),
              ),
            ),
            o(Y(`Alltid på`, `Always on`), K[n].passives ?? []),
          ].filter(Boolean),
          l = c.map((e) => e.childElementCount),
          u = [z(`div`), z(`div`)],
          d = 0,
          f = 1 / 0;
        for (let e = 0; e < 1 << c.length; e += 2) {
          let t = 0,
            n = 0;
          (l.forEach((r, i) => {
              (e >> i) & 1 ? (t += r) : (n += r);
            }),
            Math.max(n, t) < f && ((f = Math.max(n, t)), (d = e)));
        }
        (c.forEach((e, t) => u[(d >> t) & 1].append(e)),
          s.replaceChildren(...u),
          i.has(r) || (r = null),
          a.sync(),
          v());
      }

      function v() {
        for (let e of i.values()) e.sync();
        (l.draw(), S());
      }

      function y(e) {
        r = e;
        for (let e of i.values()) e.sync();
        S();
      }

      function b() {
        let e = p()
          .map((e) => J[e].name)
          .sort((e, t) => t.length - e.length),
          t = RegExp(`(${e.join(`|`)})`);
        c.replaceChildren(
          z(`h3`, {
            text: Y(`Slik vinner du`, `How to win`)
          }),
          ...K[n].win.map((n) =>
            z(
              `p.eb-vinn`,
              null,
              n
              .split(t)
              .filter(Boolean)
              .map((t) => (e.includes(t) ? z(`b`, {
                text: t
              }) : t)),
            ),
          ),
        );
      }

      function S() {
        if (!r) return b();
        let e = na[r],
          i = J[r] && re(n, P(n), r),
          a = e ?? i,
          s = i ? T(n, r) : -1,
          l = i && m(r),
          u = P(n),
          d = U[n].flatMap((e) => e.nodes).filter((e) => e.ability === r && u[e.id]),
          p = Object.values(na).filter((e) => e.klass === n && i && e.with === r),
          h = !i || !f(r) ?
          [] :
          [
            s >= 0 ?
            Z(Y(`Ta av linja`, `Take off bar`), () => o(n, s), `.liten`) :
            Z(Y(`Legg på linja`, `Add to bar`), () => us(n, r), `.gull.liten`),
            D(i) &&
            t.has(`makroer`) &&
            Q(Y(`Lag makro`, `Make macro`), () => t.open(`makroer`, {
              ability: r
            })),
          ].filter(Boolean);
        (h[0] && s < 0 && ls(n) < 0 && (h[0].disabled = !0),
          c.replaceChildren(
            ...[
              z(
                `div.eb-topp`,
                null,
                e ? g(r) : ss(r),
                z(
                  `div`,
                  null,
                  z(`h3`, {
                    text: a.name
                  }),
                  i && z(`small`, {
                    text: ll(i.answers ?? ``)
                  }),
                ),
              ),
              i &&
              z(
                `div.eb-fakta`,
                null,
                nr(i).map(([e, t]) => z(`span`, null, z(`b`, {
                  text: e
                }), t ? ` ` + t : ``)),
              ),
              z(`p`, {
                text: a.desc
              }),
              ...d.map((e) => z(`p.eb-talent`, null, z(`b`, {
                text: e.name + `. `
              }), e.desc(u[e.id]))),
              ...p.map((e) => z(`p.eb-talent`, null, z(`b`, {
                text: e.name + `. `
              }), e.desc)),
              z(`div.eb-fyll`),
              i &&
              !f(r) &&
              z(`p.eb-talent`, {
                text: Y(
                  `Ikke ferdig. Vises bare under utvikling.`,
                  `Not finished. Only shown during development.`,
                ),
              }),
              i &&
              f(r) &&
              z(
                `div.eb-tast`,
                null,
                z(`span`, {
                  text: s < 0 ?
                    Y(`Ligger ikke på linja`, `Not on your bars`) :
                    l.length ?
                    Y(`Tast`, `Key`) :
                    Y(`Plassen har ingen tast`, `This slot has no key`),
                }),
                (l ?? []).map((e) => lo(e)),
                s >= 0 && Q(Y(`Endre`, `Change`), () => t.open(`innstillinger`, {
                  page: `taster`
                })),
              ),
              z(`div.eb-valg`, null, h),
            ].filter(Boolean),
          ));
      }
      return (
        oo(s, `.eb-rad`, {
          vertical: !0,
          pick: !0
        }),
        q.on((e) => {
          t.isOpen(`evnebok`) && /^(bars|keys|macros)/.test(e) && v();
        }),
        L.on((e) => {
          e === `talents` && t.isOpen(`evnebok`) && S();
        }),
        _(), {
          el: d,
          face: a,
          foot: [
            ts(
              Y(`Tilbake til standard`, `Reset to default`),
              Y(`Flytte alle evnene?`, `Move every ability?`),
              () => x(n),
              Q,
            ),
          ],
          refresh() {
            ((n = t.klass()), _());
          },
          show(e) {
            let a = t.klass();
            if (
              ((u.hidden = t.inFight()),
                a !== n && ((n = a), (r = null)),
                e?.ability && (r = e.ability),
                _(),
                !t.live())
            )
              for (let e of i.values()) e.el.toggleAttribute(`data-forst`, e.el.tabIndex === 0);
          },
        }
      );
    },
  };
}

function dl(n) {
  return {
    id: `talenter`,
    title: Y(`Talenter`, `Talents`),
    w: 1040,
    place: `midt`,
    build() {
      let r = n.klass(),
        i = [],
        a = null,
        o = rs(n),
        c = z(`div.tt-felter`),
        l = z(`b`),
        u = Z(Y(`Nullstill`, `Reset`), () => h({})),
        d = z(`div.tips.panel.tt-tips`, {
          role: `status`
        }),
        p = () => n.inFight() && !(n.match.sim.phase === `prep` || n.match.sim.training),
        m = z(`div.tt`, null, c),
        h = (e) => {
          if (p()) return;
          let t = st(r, e);
          n.inFight() && n.match.sim.setTalents(n.match.player.id, t);
        },
        g = (e) => {
          let t = P(r);
          I(U[r], t, e.id) || h({
            ...t,
            [e.id]: (t[e.id] ?? 0) + 1
          });
        },
        _ = (e) => {
          let n = P(r);
          t(U[r], n, e.id) && h({
            ...n,
            [e.id]: n[e.id] - 1
          });
        };

      function v(t, n, i) {
        let a = z(`i.ik`),
          o = z(`em`),
          s = z(
            `button.tt-node`, {
              type: `button`,
              tabindex: -1,
              'data-node': i.id,
              style: {
                '--k': i.col - 1,
                '--r': i.row
              },
              onclick: () => g(i),
              oncontextmenu: (e) => {
                (e.preventDefault(), _(i));
              },
              onpointerenter: () => x(c),
              onpointerleave: S,
              onfocus: () => {
                s.matches(`:focus-visible`) && x(c);
              },
              onblur: S,
            },
            z(`span.rute`, null, a),
            o,
          );
        de(a, e(i.icon));
        let c = {
          n: i,
          f: t,
          b: s,
          x: n * 4 + i.col,
          y: i.row,
          arrow: null,
          sync() {
            let e = P(r),
              t = e[i.id] ?? 0,
              n = !p() && !I(U[r], e, i.id),
              a = t >= i.max ? `full` : n ? `kan` : t ? `delvis` : `laast`;
            ((s.dataset.er = a),
              (o.textContent = `${t}/${i.max}`),
              s.setAttribute(
                `aria-label`,
                `${i.name}, ${t} ${Y(`av`, `of`)} ${i.max}. ${i.desc(Math.max(1, t))}`,
              ),
              s.setAttribute(`aria-disabled`, !n),
              c.arrow?.classList.toggle(`paa`, t > 0));
          },
        };
        if (i.needs) {
          let e = C(U[r], i.needs);
          c.arrow = z(`i.tt-pil`, {
            style: {
              '--k': i.col - 1,
              '--r': e.row,
              '--n': i.row - e.row
            }
          });
        }
        return c;
      }

      function y() {
        (o.sync(),
          (i = []),
          S(),
          (a = r),
          c.replaceChildren(
            ...U[r].map((e, t) => {
              let n = e.nodes.map((n) => v(e, t, n));
              i.push(...n);
              let a = z(`span.tt-antall`);
              return (
                (n[0].count = a),
                z(
                  `section.tt-felt`, {
                    'data-felt': e.id,
                    'aria-label': e.name,
                    style: {
                      '--bilde': `url(${s}talent/${r}-${e.id}.webp)`
                    },
                  },
                  z(`header`, null, z(`h3`, {
                    text: e.name
                  }), a),
                  n.map((e) => e.arrow).filter(Boolean),
                  n.map((e) => e.b),
                )
              );
            }),
          ),
          (i[0].b.tabIndex = 0),
          b());
      }

      function b() {
        let e = P(r);
        for (let t of i)(t.sync(), t.count && (t.count.textContent = E(t.f, e)));
        ((l.textContent = 15 - f(U[r], e)),
          (u.hidden = p()),
          (u.disabled = !f(U[r], e)),
          d.for && x(d.for));
      }

      function x(e) {
        let {
          n: t,
          f: a
        } = e,
        o = P(r),
          s = o[t.id] ?? 0,
          c = I(U[r], o, t.id),
          l = t.needs && C(U[r], t.needs);
        ((d.for = e),
          d.replaceChildren(
            ...[
              z(`h4`, {
                text: t.name
              }),
              z(`div.fakta`, {
                text: Y(`Nivå ${s}/${t.max}`, `Rank ${s}/${t.max}`)
              }),
              !s &&
              c === `felt` &&
              z(`p.krav`, {
                text: Y(`Krever ${t.at} poeng i ${a.name}`, `Requires ${t.at} points in ${a.name}`),
              }),
              !s &&
              l &&
              (o[l.id] ?? 0) < l.max &&
              z(`p.krav`, {
                text: Y(`Krever ${l.name} ${l.max}/${l.max}`, `Requires ${l.name} ${l.max}/${l.max}`),
              }),
              z(`p`, {
                text: t.desc(Math.max(1, s))
              }),
              s > 0 &&
              s < t.max &&
              z(`p.neste`, {
                text: Y(`Neste nivå: ${t.desc(s + 1)}`, `Next rank: ${t.desc(s + 1)}`)
              }),
            ].filter(Boolean),
          ));
        let u = e.b.getBoundingClientRect(),
          f = n.root.el.getBoundingClientRect(),
          p = n.root.st.u,
          m = d.offsetWidth,
          h = d.offsetHeight,
          g = 8 * p,
          _ = u.left - f.left,
          v = u.top - f.top,
          y = _ + (u.width - m) / 2,
          b = i.filter((e) => e.f === a).map((e) => e.b.getBoundingClientRect()),
          x = Math.max(...b.map((e) => e.right)) - f.left + 24 * p,
          S = Math.min(...b.map((e) => e.left)) - f.left - m - 12 * p,
          w = [
            [y, v + u.height + 14 * p],
            [y, v - h - g],
            [_ + u.width + 24 * p, v],
            [_ - m - 12 * p, v],
            [x, v],
            [S, v],
          ]
          .map(([t, n]) => {
            ((t = Math.max(g, Math.min(f.width - m - g, t))),
              (n = Math.max(g, Math.min(f.height - h - g, n))));
            let r = 0;
            for (let o of i) {
              let i = o.b.getBoundingClientRect(),
                s = i.left - f.left,
                c = i.top - f.top;
              t < s + i.width + 12 * p &&
                t + m > s &&
                n < c + i.height + 9 * p &&
                n + h > c &&
                (r += o === e ? 1e3 : o.f === a ? 100 : 1);
            }
            return {
              px: t,
              py: n,
              cost: r
            };
          })
          .reduce((e, t) => (t.cost < e.cost ? t : e));
        ((d.style.transform = `translate(${Math.round(w.px)}px, ${Math.round(w.py)}px)`),
          d.classList.add(`paa`));
      }

      function S() {
        ((d.for = null), d.classList.remove(`paa`));
      }
      return (
        m.addEventListener(`pankey`, (e) => {
          let t = i.find((e) => e.b === document.activeElement);
          if (!t) return;
          if (e.detail === `Backspace` || e.detail === `Delete`) {
            (e.preventDefault(), _(t.n));
            return;
          }
          let [n, r] = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1]
          } [e.detail] ?? [];
          if (n === void 0) return;
          e.preventDefault();
          let a = null,
            o = 1e9;
          for (let e of i) {
            let i = e.x - t.x,
              s = e.y - t.y,
              c = i * n + s * r,
              l = Math.abs(i * r) + Math.abs(s * n);
            if (c <= 0) continue;
            let u = c + l * 1.6;
            u < o && ((o = u), (a = e));
          }
          if (a) {
            for (let e of i) e.b.tabIndex = e === a ? 0 : -1;
            a.b.focus({
              focusVisible: !0
            });
          }
        }),
        L.on((e) => {
          e === `talents` && n.isOpen(`talenter`) && b();
        }),
        n.root.el.append(d),
        y(), {
          el: m,
          face: o,
          foot: [z(`span.pan-merk`, null, Y(`Poeng igjen: `, `Points left: `), l), u],
          refresh() {
            ((r = n.klass()), y());
          },
          show() {
            n.klass() === a ? b() : ((r = n.klass()), y());
          },
          hide: S,
        }
      );
    },
  };
}
var eu = {
    'orc-warrior': [
      [`nevestot`, `fokus`],
      [`storm`, `fokus`],
      [`knekk`, `peker`],
      [`dekkvenn`, `venn1`],
    ],
    'orc-shaman': [
      [`vindstot`, `fokus`],
      [`forheks`, `fokus`],
      [`helbredelse`, `meg`],
      [`jordskjold`, `venn1`],
    ],
    'undead-rogue': [
      [`spark`, `fokus`],
      [`oyestov`, `fokus`],
      [`skyggesteg`, `fokus`],
    ],
    'gnome-mage': [
      [`motformel`, `fokus`],
      [`isfengsel`, `fokus`],
      [`forvandling`, `fokus`],
      [`losne`, `venn1`],
    ],
    'human-paladin': [
      [`rettferdshammer`, `fokus`],
      [`lysglimt`, `meg`],
      [`frihet`, `venn1`],
      [`vernendehand`, `venn1`],
    ],
  },
  tu = [
    [`focusSet`, Y(`Sett fokus`, `Set focus`)],
    [`foe1`, Y(`Fiende 1`, `Enemy 1`)],
    [`foe2`, Y(`Fiende 2`, `Enemy 2`)],
    [`foe3`, Y(`Fiende 3`, `Enemy 3`)],
    [`ally1`, Y(`Venn 1`, `Ally 1`)],
    [`ally2`, Y(`Venn 2`, `Ally 2`)],
  ],
  nu = {
    fokus: `your focus target`,
    peker: `whatever is under your cursor`,
    meg: `yourself`
  },
  ru = (e) => (ua && nu[e]) || p(e)[0].toLowerCase() + p(e).slice(1);

function iu(e) {
  return {
    id: `makroer`,
    title: Y(`Makroer`, `Macros`),
    w: 900,
    place: `venstre`,
    build() {
      let t = e.klass(),
        n = null,
        r = null,
        a = rs(e),
        s = z(`div.ma-liste.rull`, {
          tabindex: -1
        }),
        c = z(`div.ma-side`),
        l = z(`div.ma-maal`),
        u = ds(e, {
          klass: () => t
        }),
        d = z(`div.eb-linjer`, null, u.el),
        f = z(`div.ma`, null, z(`div.ma-inn`, null, s, c), d),
        m = nl(e, () => g?.()),
        g = null,
        _ = () => S(t).filter((e) => D(J[e])),
        v = () => h(t),
        b = () => v().find((e) => e.id === n) ?? r;

      function x(e, t) {
        (m.cancel(), (n = null));
        let i = _().includes(e) ? e : _()[0],
          a = y(J[i]);
        r = {
          ability: i,
          target: a.some((e) => e.id === t) ? t : (a.find((e) => e.id === `fokus`) ?? a[0])?.id,
          name: ``,
        };
      }

      function C(e) {
        let i = {
            ...b(),
            ...e
          },
          a = y(J[i.ability]);
        (a.some((e) => e.id === i.target) || (i.target = (a.find((e) => e.id === `fokus`) ?? a[0]).id),
          n ? ie(t, i) : (r = i),
          k());
      }

      function ee(e = r) {
        let i = ie(t, e),
          a = us(t, i);
        ((n = i.slice(2)),
          k(),
          a >= 0 && !G(`ability` + (a + 1)) && c.querySelector(`.ma-tast .pk-tast`)?.click());
      }

      function E() {
        let e = v(),
          r = (eu[t] ?? []).filter(
            ([t, n]) => _().includes(t) && !e.some((e) => e.ability === t && e.target === n),
          ),
          i = s.contains(document.activeElement);
        (s.replaceChildren(
            ...[
              z(
                `section`,
                null,
                z(`h4`, {
                  text: Y(`Dine makroer`, `Your macros`)
                }),
                e.length ?
                e.map((e) => {
                  let r = T(t, e.ref),
                    i = r >= 0 ? G(`ability` + (r + 1)) : null,
                    a = z(
                      `button.eb-rad.rad-valg`, {
                        type: `button`,
                        'aria-pressed': String(e.id === n),
                        tabindex: e.id === n ? 0 : -1,
                        onclick: () => {
                          n !== e.id && (m.cancel(), (n = e.id), k());
                        },
                      },
                      ss(e.ref),
                      z(
                        `span.eb-navn`,
                        null,
                        z(`b`, {
                          text: e.name || J[e.ability].name
                        }),
                        z(`small`, {
                          text: p(e.target)
                        }),
                      ),
                      z(`span.eb-taster`, null, i ? lo(i, {
                        short: !0
                      }) : null),
                    );
                  return (
                    a.addEventListener(`pointerdown`, (n) => {
                      n.button || (n.preventDefault(), w(e.ref, n, {
                        klass: t
                      }));
                    }),
                    a
                  );
                }) :
                z(`p.ma-ingen`, {
                  text: Y(`Ingen ennå`, `None yet`)
                }),
              ),
              r.length > 0 &&
              z(
                `section`,
                null,
                z(`h4`, {
                  text: Y(`Forslag`, `Suggestions`)
                }),
                r.map(([e, t]) =>
                  z(
                    `button.eb-rad.rad-valg.ma-ide`, {
                      type: `button`,
                      onclick: () => ee({
                        ability: e,
                        target: t,
                        name: ``
                      })
                    },
                    ss(e),
                    z(`span.eb-navn`, null, z(`b`, {
                      text: J[e].name
                    }), z(`small`, {
                      text: p(t)
                    })),
                    z(`span.ma-pluss`, {
                      'aria-hidden': !0
                    }),
                  ),
                ),
              ),
            ].filter(Boolean),
          ),
          i && s.querySelector(`[aria-pressed=true]`)?.focus({
            preventScroll: !0
          }));
      }

      function te() {
        let r = b(),
          a = J[r.ability];
        (m.cancel(), (g = null));
        let s = oo(
            z(
              `div.ma-evner`, {
                role: `radiogroup`,
                'aria-label': Y(`Evne`, `Ability`)
              },
              _().map((t) => {
                let n = ss(t, {
                    tag: `button`,
                    cls: `.ma-evne`
                  }),
                  i = t === r.ability;
                return (
                  n.setAttribute(`role`, `radio`),
                  n.setAttribute(`aria-checked`, i),
                  n.setAttribute(`aria-label`, J[t].name),
                  (n.tabIndex = i ? 0 : -1),
                  n.addEventListener(`click`, () => {
                    (C({
                        ability: t
                      }),
                      c.querySelector(`.ma-evne[aria-checked=true]`)?.focus({
                        preventScroll: !0
                      }));
                  }),
                  e.tips.bind(n, () => ({
                    ability: J[t]
                  })),
                  n
                );
              }),
            ),
            `button`,
          ),
          l = X(
            y(a).map((e) => [e.id, e.name]),
            () => r.target,
            (e) => {
              (C({
                  target: e
                }),
                c.querySelector(`.ma-hvem [aria-checked=true]`)?.focus({
                  preventScroll: !0
                }));
            },
            Y(`Hvem`, `Target`),
          );
        l.classList.add(`ma-hvem`);
        let u = n ? T(t, `m:` + n) : -1,
          d = z(`div.ma-fot`);
        if (n) {
          let e = `ability` + (u + 1),
            r = z(`button.pk-tast`, {
              type: `button`,
              onclick: () => m.ask(e, 0, r, a)
            }),
            a = z(
              `div.ma-tast`,
              null,
              z(`span`, {
                text: u < 0 ? Y(`Ligger ikke på linja.`, `Not on your bars.`) : Y(`Tast`, `Key`),
              }),
              u >= 0 && r,
              u < 0 &&
              Z(
                Y(`Legg på linja`, `Add to bar`),
                () => {
                  (us(t, `m:` + n), k());
                },
                `.liten`,
              ),
            );
          ((g = () => {
              let t = m.waiting(e, 0),
                n = G(e);
              ((r.className = `pk-tast` + (t ? ` venter` : n ? `` : ` tom`)),
                i(r, t ? Y(`Trykk tast`, `Press key`) : n ? W(n) : Y(`Ingen`, `None`)));
            }),
            g(),
            d.append(
              a,
              ts(
                Y(`Slett`, `Delete`),
                Y(`Slette makroen?`, `Delete macro?`),
                () => {
                  let e = n;
                  (u >= 0 && o(t, u), M(t, e), x(), k());
                },
                Q,
              ),
            ));
        } else {
          let e = ls(t),
            n = Z(Y(`Lag makro`, `Make macro`), () => ee(), `.gull.liten`);
          d.append(
            n,
            z(`small`, {
              text: e >= 24 ?
                Y(
                  `Legger seg på sidelinja til høyre. Du velger tast etterpå.`,
                  `Goes on the side bar to the right. You pick the key next.`,
                ) :
                e >= 0 ?
                `${Y(`Legger seg på plass`, `Goes in slot`)} ${e + 1}${G(`ability` + (e + 1)) ? `, ${Y(`tast`, `key`)} ${W(G(`ability` + (e + 1)))}` : ``}.` :
                Y(
                  `Linjene er fulle. Dra den dit du vil ha den etterpå.`,
                  `Your bars are full. Drag it where you want it afterwards.`,
                ),
            }),
          );
        }
        c.replaceChildren(
          z(
            `div.ma-setning`,
            null,
            ss(n ? `m:` + n : r.ability),
            z(
              `p`,
              null,
              z(`b`, {
                text: a.name
              }),
              Y(
                ` treffer ${ru(r.target)}, uten at du bytter mål.`,
                ` goes to ${ru(r.target)}. You keep your target.`,
              ),
            ),
          ),
          s,
          l,
          d,
        );
      }

      function O() {
        let t = _().some((e) => J[e].target !== `enemy` && J[e].target !== `ground`);
        l.replaceChildren(
          ...tu
          .filter(([e]) => t || !e.startsWith(`ally`))
          .map(([e, t]) => {
            let n = G(e);
            return z(`span`, null, n ? lo(n) : z(`small`, {
              text: Y(`Ingen`, `None`)
            }), t);
          }),
          Q(Y(`Endre`, `Change`), () => e.open(`innstillinger`, {
            page: `taster`,
            group: `mal`
          })),
        );
      }

      function k() {
        (a.sync(), E(), te(), O(), u.draw(), (A.hidden = !n));
      }
      q.on((t) => {
        e.isOpen(`makroer`) &&
          /^(bars|keys|macros)/.test(t) &&
          (E(), O(), g?.(), t.startsWith(`bars`) || t.startsWith(`macros`)) &&
          te();
      });
      let A = Z(
        Y(`Ny makro`, `New macro`),
        () => {
          (x(), k());
        },
        `.liten`,
      );
      return (
        x(),
        k(), {
          el: f,
          face: a,
          foot: [l, A],
          refresh() {
            ((t = e.klass()), x(), k());
          },
          beforeClose: () => !m.cancel(),
          show(r) {
            let i = e.klass();
            ((d.hidden = e.inFight()),
              i !== t && ((t = i), x()),
              r?.ability && x(r.ability),
              n && !v().some((e) => e.id === n) && x(),
              k());
          },
        }
      );
    },
  };
}
var au = `Standard`,
  ou = Y(`Standard`, `Default`),
  su = 0.6,
  cu = 1.6,
  lu = 10,
  uu = Object.fromEntries(ir.map((e) => [e.id, e.name])),
  du = {
    varsel: [460, 84],
    poeng: [150, 26],
    raad: [300, 60],
    kast: [300, 28]
  },
  $ = (e) => JSON.parse(JSON.stringify(e ?? {})),
  ed = (e, t) => [...new Set([...Object.keys(e), ...Object.keys(t)])].every((n) => [`x`, `y`, `s`].every((r) => (e[n]?.[r] ?? +(r === `s`)) === (t[n]?.[r] ?? +(r === `s`))), );

function td(e) {
  let t = !1;
  e.tool(`rediger`, () => (!e.inFight() || t ? !1 : (n(), !0)));

  function n() {
    t = !0;
    let n = e.stash();
    (e.hold(`rediger`), (document.documentElement.dataset.rediger = `1`));
    let r = $(q.get(`hud`)),
      a = z(`div.re`),
      o = z(`i.re-midt.x`, {
        hidden: !0
      }),
      s = z(`i.re-midt.y`, {
        hidden: !0
      }),
      c = new Map(),
      l = null,
      u = !0,
      d = (e) => ({
        x: 0,
        y: 0,
        s: 1,
        ...q.get(`hud.` + e)
      }),
      f = (e) => parseFloat(getComputedStyle(e).getPropertyValue(`--u`)) || 1,
      p = (e, t) => {
        let n = $(q.get(`hud`)),
          r = {
            x: Math.round(t.x),
            y: Math.round(t.y),
            s: Math.round(t.s * 100) / 100
          };
        (!r.x && !r.y && r.s === 1 ? delete n[e] : (n[e] = r), q.set(`hud`, n), j());
      };

    function m(e) {
      let t = e.el.getBoundingClientRect(),
        n = d(e.id).s,
        r = f(e.el),
        i = du[e.id],
        {
          x: a,
          y: o,
          width: s,
          height: c
        } = t;
      if (i && s < i[0] * r * n * 0.5) {
        let e = i[0] * r * n;
        ((a += (s - e) / 2), (s = e));
      }
      return (
        i && c < i[1] * r * n * 0.5 && (c = i[1] * r * n), {
          x: a - 6 * r,
          y: o - 6 * r,
          w: s + 12 * r,
          h: c + 12 * r,
          u: r
        }
      );
    }

    function h(e) {
      let t = document.querySelector(`.hud [data-del="${e}"]`);
      if (!t || (e.startsWith(`side`) && !q.get(`barsOn.` + e))) return;
      let n = z(`i.re-hjorne`),
        r = {
          id: e,
          el: t,
          node: z(
            `button.re-boks`, {
              type: `button`,
              'aria-label': Y(
                `${uu[e]}. Flytt med piltastene, skaler med pluss og minus.`,
                `${uu[e]}. Move with the arrow keys, scale with plus and minus.`,
              ),
            },
            z(`span`, {
              text: uu[e]
            }),
            n,
          ),
        },
        i = null;
      (r.node.addEventListener(`focus`, () => O(e)),
        r.node.addEventListener(`pointerdown`, (t) => {
          t.button ||
            (t.preventDefault(),
              O(e),
              r.node.focus({
                preventScroll: !0
              }),
              (i = {
                x: t.clientX,
                y: t.clientY,
                p: d(e),
                f: m(r),
                scale: t.target === n
              }),
              r.node.setPointerCapture(t.pointerId));
        }),
        r.node.addEventListener(`pointermove`, (t) => {
          if (!i) return;
          let {
            f: n,
            p: a
          } = i,
          o = t.clientX - i.x,
            s = t.clientY - i.y;
          if (i.scale) {
            let t = Math.max(0.2, 1 + (o / n.w + s / n.h));
            p(e, {
              ...a,
              s: Math.min(cu, Math.max(su, Math.round(a.s * t * 20) / 20))
            });
          } else g(r, n, a, o, s, !t.altKey);
        }));
      for (let e of [`pointerup`, `pointercancel`])
        r.node.addEventListener(e, () => {
          ((i = null), (o.hidden = s.hidden = !0));
        });
      (r.node.addEventListener(
          `wheel`,
          (t) => {
            (t.preventDefault(), O(e));
            let n = d(e);
            (p(e, {
              ...n,
              s: Math.min(cu, Math.max(su, n.s + (t.deltaY < 0 ? 0.05 : -0.05)))
            }), _(r));
          }, {
            passive: !1
          },
        ),
        r.node.addEventListener(`dblclick`, () => p(e, {
          x: 0,
          y: 0,
          s: 1
        })),
        c.set(e, r),
        a.append(r.node));
    }

    function g(e, t, n, r, i, a) {
      let c = t.u,
        l = innerWidth,
        d = innerHeight,
        f = t.x + r,
        m = t.y + i,
        h = !1,
        g = !1;
      (a && Math.abs(f + t.w / 2 - l / 2) < 9 * c ?
        ((f = (l - t.w) / 2), (h = !0)) :
        a && u && (f = Math.round(f / (lu * c)) * lu * c),
        a && Math.abs(m + t.h / 2 - d / 2) < 9 * c ?
        ((m = (d - t.h) / 2), (g = !0)) :
        a && u && (m = Math.round(m / (lu * c)) * lu * c),
        (f = Math.max(0, Math.min(l - t.w, f))),
        (m = Math.max(0, Math.min(d - t.h, m))),
        (o.hidden = !h),
        (s.hidden = !g),
        p(e.id, {
          ...n,
          x: n.x + (f - t.x) / c,
          y: n.y + (m - t.y) / c
        }));
    }
    let _ = (e) => {
        (g(e, m(e), d(e.id), 0, 0, !1), (o.hidden = s.hidden = !0));
      },
      v = co({
        min: su,
        max: cu,
        step: 0.05,
        get: () => (l ? d(l).s : 1),
        set: (e) => {
          l && (p(l, {
            ...d(l),
            s: e
          }), _(c.get(l)));
        },
        fmt: io,
        label: Y(`Størrelse`, `Size`),
      }),
      y = z(`b.re-valgt`),
      b = Q(Y(`Nullstill`, `Reset`), () => {
        l && p(l, {
          x: 0,
          y: 0,
          s: 1
        });
      }),
      x = so(
        () => u,
        (e) => {
          ((u = e), a.classList.toggle(`nett`, e));
        },
        Y(`Rutenett`, `Grid`),
      ),
      S = z(`div.re-sett`),
      C = z(`input.pk-sok.re-navn`, {
        type: `text`,
        maxlength: 24,
        placeholder: Y(`Navn på oppsettet`, `Layout name`),
        'aria-label': Y(`Navn på oppsettet`, `Layout name`),
        spellcheck: `false`,
        autocomplete: `off`,
      }),
      w = () => {
        let e = C.value.trim();
        !e || e === au || e === ou ?
          C.focus() :
          (q.set(`hudSets`, {
            ...$(q.get(`hudSets`)),
            [e]: $(q.get(`hud`))
          }), (C.value = ``), j());
      },
      ee = Z(Y(`Lagre`, `Save`), w, `.liten`),
      T = Q(Y(`Angre alt`, `Undo all`), () => {
        (q.set(`hud`, $(r)), j());
      }),
      E = z(
        `div.re-verktoy.panel`,
        null,
        z(`h2`, {
          text: Y(`Rediger skjermen`, `Edit screen`)
        }),
        z(`div.re-rad`, null, y, v, b),
        z(`div.re-rad`, null, z(`span`, {
          text: Y(`Rutenett`, `Grid`)
        }), x),
        z(`div.re-rad.oppsett`, null, z(`span`, {
          text: Y(`Oppsett`, `Layouts`)
        }), S),
        z(`div.re-rad.lagre`, null, C, ee),
        z(
          `div.re-bunn`,
          null,
          T,
          Z(Y(`Ferdig`, `Done`), () => ie(), `.gull.liten`),
        ),
      ),
      D = null,
      te = E.firstElementChild;
    (te.addEventListener(`pointerdown`, (e) => {
        let t = E.getBoundingClientRect();
        ((D = {
          x: e.clientX - t.x,
          y: e.clientY - t.y
        }), te.setPointerCapture(e.pointerId));
      }),
      te.addEventListener(`pointermove`, (e) => {
        D &&
          ((E.style.translate = `none`),
            (E.style.left = `${Math.max(0, Math.min(innerWidth - E.offsetWidth, e.clientX - D.x))}px`),
            (E.style.top = `${Math.max(0, Math.min(innerHeight - E.offsetHeight, e.clientY - D.y))}px`));
      }),
      te.addEventListener(`pointerup`, () => {
        D = null;
      }));

    function O(e) {
      l = e;
      for (let t of c.values()) t.node.classList.toggle(`valgt`, t.id === e);
      (e && a.append(c.get(e).node), j());
    }

    function k() {
      let e = $(q.get(`hud`)),
        t = {
          [au]: {},
          ...q.get(`hudSets`)
        };
      S.replaceChildren(
        ...Object.entries(t).map(([t, n]) => {
          let r = ed(e, n);
          return z(
            `span.re-ett` + (r ? `.paa` : ``),
            null,
            z(`button`, {
              type: `button`,
              text: t === au ? ou : t,
              'aria-pressed': String(r),
              onclick: () => {
                (q.set(`hud`, $(n)), j());
              },
            }),
            t !== au &&
            ts(
              `×`,
              Y(`Slett?`, `Delete?`),
              () => {
                let e = $(q.get(`hudSets`));
                (delete e[t], q.set(`hudSets`, e), j());
              },
              (e, n) =>
              z(`button.re-fjern`, {
                type: `button`,
                text: e,
                'aria-label': Y(`Slett ${t}`, `Delete ${t}`),
                onclick: n,
              }),
            ),
          );
        }),
      );
    }
    let A = 0,
      j = () => {
        A ||= requestAnimationFrame(M);
      };

    function M() {
      if (((A = 0), !t)) return;
      for (let e of c.values()) {
        let t = m(e);
        ((e.node.style.cssText = `left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.h}px`),
          e.node.classList.toggle(`lav`, t.h < 44 * t.u));
      }
      (i(y, l ? uu[l] : Y(`Velg en del`, `Select a part`)),
        v.sync(),
        v.classList.toggle(`av`, !l),
        (b.style.visibility = l && q.get(`hud`)[l] ? `visible` : `hidden`),
        (T.style.visibility = ed(r, $(q.get(`hud`))) ? `hidden` : `visible`));
      let e = JSON.stringify([q.get(`hud`), q.get(`hudSets`)]);
      e !== N && ((N = e), k());
    }
    let N = ``;
    (a.classList.add(`nett`), a.append(o, s));
    for (let e of ir) h(e.id);
    (a.addEventListener(`pointerdown`, (e) => {
        e.target === a && O(null);
      }),
      e.root.el.insertBefore(a, e.tips.box),
      e.root.el.insertBefore(E, e.tips.box),
      addEventListener(`resize`, j));
    let ne = e.grab((e, t) => {
      if (e !== `keydown`) return !1;
      let n = t.target === C,
        r = l && c.get(l);
      if (t.code === `Escape`) return (n && C.value ? (C.value = ``) : t.repeat || ie(), !0);
      if (n) return t.code === `Enter` ? (w(), !0) : (t.stopImmediatePropagation(), !1);
      if (t.code === `Tab` || t.code === `Enter` || t.code === `Space`)
        return (t.stopImmediatePropagation(), t.code === `Tab` && re(t), !1);
      if (t.target.type === `range`) return (t.stopImmediatePropagation(), !1);
      if (r && t.code.startsWith(`Arrow`)) {
        let e = (t.shiftKey ? 10 : 1) * f(r.el),
          n = {
            ArrowLeft: [-e, 0],
            ArrowRight: [e, 0],
            ArrowUp: [0, -e],
            ArrowDown: [0, e]
          } [t.code];
        g(r, m(r), d(l), n[0], n[1], !1);
      } else if (r && /^[+-]$/.test(t.key)) {
        let e = d(l);
        (p(l, {
          ...e,
          s: Math.min(cu, Math.max(su, e.s + (t.key === `+` ? 0.05 : -0.05)))
        }), _(r));
      } else r && (t.code === `Backspace` || t.code === `Delete`) && p(l, {
        x: 0,
        y: 0,
        s: 1
      });
      return !0;
    });

    function re(e) {
      let t = [
          ...ir.map((e) => c.get(e.id)?.node).filter(Boolean),
          ...E.querySelectorAll(`button, input`),
        ].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== `hidden`),
        n = t.indexOf(document.activeElement);
      (e.preventDefault(),
        t[(n + (e.shiftKey ? -1 : 1) + t.length) % t.length].focus({
          focusVisible: !0
        }));
    }

    function ie() {
      t &&
        ((t = !1),
          ne(),
          removeEventListener(`resize`, j),
          delete document.documentElement.dataset.rediger,
          a.remove(),
          E.remove(),
          n(),
          e.drop(`rediger`));
    }
    (e.onStop(ie), M(), requestAnimationFrame(j));
  }
}
var nd = (e) => e[Math.floor(Math.random() * e.length)],
  rd = () => (Math.random() * 2 ** 31) | 0,
  id = (e, t, n) => (l[e] === 0 ? [t, n] : [n, t]),
  ad = (e) => ({
    klass: e,
    name: Y(`Du`, `You`),
    control: `player`
  });

function od(e, t, n = null) {
  let r = H(e).rating,
    i = lr(r, t),
    a = i ?? j(r),
    o = new Set(),
    s = (e, t, n = Object.keys(K)) =>
    Array.from({
      length: e
    }, () => {
      let e = nd(n.filter((e) => !t.has(e)));
      t.add(e);
      let r = nd(k[e].filter((e) => !o.has(e)));
      return (o.add(r), {
        klass: e,
        name: r,
        control: `bot`,
        difficulty: a
      });
    }),
    c = s(t, new Set(t === 1 && n ? [n] : []), or() ? cr : void 0);
  return {
    seed: rd(),
    difficulty: u(a),
    follow: !!i,
    arena: `tilfeldig`,
    ranked: !0,
    again: () => od(e, t, c[0].klass),
    teams: id(e, [ad(e), ...s(t - 1, new Set([e]))], c),
  };
}
var sd = (e) => ({
  dummy: e.dummy,
  noCooldowns: e.noCooldowns,
  hp: e.endless ? `evig` : `vanlig`
});

function cd(e, t) {
  return {
    seed: rd(),
    difficulty: `normal`,
    prep: 0,
    training: sd(t),
    teams: id(
      e,
      [ad(e)],
      Array.from({
        length: t.count
      }, (e, n) => ({
        klass: t.foe,
        name: t.count > 1 ? Y(`Dukke ${n + 1}`, `Dummy ${n + 1}`) : Y(`Dukke`, `Dummy`),
        control: `dummy`,
      })),
    ),
  };
}

function ld(e, t) {
  e.close(void 0, {
    quietly: !0
  });
  let n = e.ctx.menu;
  if (!n?.play) return e.ctx.start?.(t);
  if (q.get(`seenIntro`) || e.inFight()) return n.play(t);
  let r = n.intro().el.querySelector(`.btn`);
  ((r.textContent = Y(`Jeg er klar`, `I'm ready`)),
    r.addEventListener(`click`, () => {
      (q.set(`seenIntro`, !0), n.play(t));
    }));
}

function ud(e) {
  return {
    id: `oving`,
    title: Y(`Øving`, `Training`),
    w: 620,
    place: `hoyre`,
    build() {
      let t = rs(e),
        n = () => !!e.match?.sim.training,
        r = (e) => q.get(`training.` + e),
        i = (t) => (r) => {
          (q.set(`training.` + t, r), n() && (e.match.sim.training = sd(q.get(`training`))));
        },
        a = [],
        o = (e, t, n) => {
          let r = z(`div.op-rad.to`, null, z(`div.op-tekst`, null, z(`b`, {
            text: e
          })), t);
          return (a.push([r, t, n]), r);
        },
        s = Z(
          Y(`Start øving`, `Start training`),
          () => ld(e, cd(e.klass(), q.get(`training`))),
          `.gull.liten`,
        ),
        c = Z(
          Y(`Avslutt øvingen`, `End training`),
          () => {
            (e.close(void 0, {
              quietly: !0
            }), e.ctx.toMenu?.());
          },
          `.liten`,
        ),
        l = Z(
          Y(`Nullstill måleren`, `Reset meter`),
          () => {
            (e.recorder?.reset(), e.open(`maaler`));
          },
          `.liten`,
        ),
        u = z(
          `div.ov`,
          null,
          o(
            Y(`Dukka`, `Dummy`),
            X(
              [
                [`staa`, Y(`Står stille`, `Stands still`)],
                [`kast`, Y(`Kaster`, `Casts`)],
                [`slag`, Y(`Slår`, `Attacks`)],
              ],
              () => r(`dummy`),
              i(`dummy`),
              Y(`Hva dukka gjør`, `What the dummy does`),
            ),
          ),
          o(
            Y(`Dukkas klasse`, `Dummy class`),
            X(
              Object.values(K).map((e) => [e.id, e.name]),
              () => r(`foe`),
              i(`foe`),
              Y(`Klassen til dukka`, `Class of the dummy`),
            ),
            !0,
          ),
          o(
            Y(`Antall`, `Count`),
            X(
              [
                [1, `1`],
                [2, `2`],
                [3, `3`],
              ],
              () => r(`count`),
              i(`count`),
              Y(`Antall dukker`, `Number of dummies`),
            ),
            !0,
          ),
          o(
            Y(`Uten nedkjøling`, `No cooldowns`),
            so(() => r(`noCooldowns`), i(`noCooldowns`), Y(`Uten nedkjøling`, `No cooldowns`)),
          ),
          o(
            Y(`Dukka mister aldri liv`, `Dummy never loses health`),
            so(
              () => r(`endless`),
              i(`endless`),
              Y(`Dukka mister aldri liv`, `Dummy never loses health`),
            ),
          ),
        ),
        d = () => {
          let e = n();
          t.sync();
          for (let [t, n, r] of a)((t.hidden = !!r && e), n.sync());
          ((s.hidden = e), (c.hidden = l.hidden = !e));
        };
      return (d(), {
        el: u,
        face: t,
        foot: [l, c, s],
        refresh: d,
        show: d
      });
    },
  };
}
var dd = (e) =>
  e === `auto` ?
  ra.name :
  e === `arena` ?
  Y(`Arenaen`, `The arena`) :
  (J[e]?.name ?? aa[e]?.name ?? Y(`Annet`, `Other`)),
  ef = (e) => (e === `arena` ? `dod` : e === `auto` ? `auto` : J[e] ? e : (aa[e]?.icon ?? `auto`)),
  tf = {
    angrep: Y(`Stor angrepsevne`, `Burst`),
    forsvar: Y(`Forsvar`, `Defensive`),
    fri: Y(`Bryt fri`, `Break Free`),
    dod: Y(`Falt`, `Died`),
    avbrudd: Y(`Avbrutt`, `Interrupted`),
    kontroll: Y(`Satt ut av spill`, `Controlled`),
  },
  nf = {
    fri: 1,
    dod: 1,
    angrep: 1,
    forsvar: 1,
    avbrudd: 1
  },
  rf = (t, n = !0) => z(`i.ik`, {
    style: {
      'background-image': `url(${(n ? F : e)(t)})`
    }
  });

function af(e) {
  return {
    id: `maaler`,
    title: Y(`Kampmåler`, `Damage meter`),
    w: 780,
    small: 370,
    place: `venstre`,
    build() {
      let t = !1,
        n = `damage`,
        r = null,
        a = 0,
        o = -1,
        s = ``,
        c = X(
          [
            [`damage`, Y(`Skade`, `Damage`)],
            [`healing`, Y(`Helbredelse`, `Healing`)],
            [`taken`, Y(`Tatt imot`, `Taken`)],
            [`line`, Y(`Tidslinje`, `Timeline`)],
          ],
          () => n,
          (e) => {
            ((n = e), (r = null), _(!0));
          },
          Y(`Hva måleren viser`, `What the meter shows`),
        ),
        l = z(`div.mt-inn.rull`, {
          tabindex: -1
        }),
        u = z(`span.op-endret`),
        d = z(`div.mt`, null, c, l),
        f = () => e.recorder,
        p = (e) => Math.max(1, e.dur),
        m = (e) => {
          let t = e.units[e.playerId].team;
          return Object.values(e.units).sort((e, n) => (e.team !== t) - (n.team !== t));
        },
        h = (e) => {
          let t = z(
            (e.go ? `button` : `div`) + `.mt-rad` + (e.cls ?? ``),
            e.go ? {
              type: `button`,
              onclick: e.go
            } : null,
            z(`i.mt-fyll`),
            rf(e.pic),
            z(`b`, {
              text: e.name
            }),
            z(`span.mt-del`),
            z(`span.mt-tall`),
          );
          return {
            b: t,
            set(e, n, r) {
              ((t.firstChild.style.transform = `scaleX(${e.toFixed(3)})`),
                i(t.children[3], n),
                i(t.children[4], r));
            },
          };
        },
        g = new Map();

      function _(e) {
        let a = f();
        if (
          (c.sync(),
            (c.lastChild.hidden = t),
            a && l.style.setProperty(`--rader`, Math.max(4, Object.keys(a.units).length)),
            !a || (!a.dur && !a.done))
        ) {
          s !== `tom` &&
            ((s = `tom`),
              l.replaceChildren(
                ns(
                  Y(`Ingen kamp å måle ennå`, `No match to measure yet`),
                  Y(
                    `Skade, helbredelse og tidslinje vises her under og etter kampen.`,
                    `Damage, healing and a timeline show up here during and after the match.`,
                  ),
                ),
              ),
              i(u, ``));
          return;
        }
        if (!e && a.dirty === o && a.done) return;
        if (
          ((o = a.dirty),
            i(
              u,
              a.done ?
              Y(`Kampen varte ${V(a.dur)}`, `The match lasted ${V(a.dur)}`) :
              Y(`${V(a.dur)} så langt`, `${V(a.dur)} so far`),
            ),
            n === `line`)
        ) {
          ((e || !a.done || s !== `linje`) && v(a), (s = `linje`));
          return;
        }
        let d = r ?
          [...a.units[r][n].entries()].map(([e, t]) => ({
            id: e,
            n: t.n,
            x: t
          })) :
          Object.values(a.units).map((e) => ({
            id: e.id,
            n: e.total[n],
            u: e
          }));
        d.sort((e, t) => t.n - e.n);
        let m = Math.max(1, d[0]?.n ?? 0),
          y = Math.max(
            1,
            d.reduce((e, t) => e + t.n, 0),
          ),
          b = n + r + d.map((e) => e.id).join();
        if (b !== s || e) {
          ((s = b), (g = new Map()));
          let e = [];
          r &&
            e.push(
              z(
                `div.mt-hode`,
                null,
                Q(Y(`Alle`, `All`), () => {
                  ((r = null), _(!0));
                }),
                z(`b`, {
                  text: a.units[r].name
                }),
              ),
            );
          for (let t of d) {
            let n = a.units[a.playerId].team,
              i = t.u ?
              h({
                name: t.u.name,
                pic: t.u.klass,
                cls: t.u.team === n ? `.venn` : `.fiende`,
                go: () => {
                  ((r = t.id), _(!0));
                },
              }) :
              h({
                name: dd(t.id),
                pic: ef(t.id),
                cls: a.units[r].team === n ? `.venn` : `.fiende`
              });
            (g.set(t.id, i), e.push(i.b), t.u && t.id === a.playerId && i.b.classList.add(`meg`));
          }
          (d.length || e.push(z(`p.mt-ingen`, {
              text: Y(`Ingenting ennå.`, `Nothing yet.`)
            })),
            l.replaceChildren(...e));
        }
        for (let e of d)
          g.get(e.id).set(
            e.n / m,
            e.u ?
            Y(`${R(e.n / p(a))} i sekundet`, `${R(e.n / p(a))} per second`) :
            `${e.x.hits} ${Y(`treff`, e.x.hits === 1 ? `hit` : `hits`)}${e.x.crits ? `, ${io(e.x.crits / e.x.hits)} ${Y(`kritisk`, `crit`)}` : ``}`,
            e.u ? R(e.n) : `${R(e.n)}  ${io(e.n / y)}`,
          );
      }

      function v(e) {
        let t = Math.max(10, Math.ceil(e.dur)),
          n = 1e3,
          r = m(e),
          i = [5, 10, 15, 30, 60, 120].find((e) => t / e <= 8) ?? 240,
          a = (e) => (e / t) * 100,
          o = e.units[e.playerId].team,
          s = z(`i.mt-kryss`, {
            hidden: !0
          }),
          c = z(`div.mt-tips`, {
            hidden: !0
          }),
          u = r.map((r) => {
            let i = e.line[r.id].hp,
              s = Array.from(
                i,
                (e, r) =>
                `${((Math.min(r, t) / t) * n).toFixed(1)},${(100 - (e ?? 0) * 100).toFixed(1)}`,
              ).join(` `),
              c = ((Math.min(i.length - 1, t) / t) * n).toFixed(1),
              l = z(`div.mt-kurve`);
            l.innerHTML = `<svg viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${s} ${c},100"/><polyline points="${s}" vector-effect="non-scaling-stroke"/></svg>`;
            let u = -99,
              d = 0,
              f = e.marks
              .filter(
                (e) =>
                nf[e.kind] && (e.kind === `dod` || e.kind === `avbrudd` ? e.dst : e.src) === r.id,
              )
              .map((e) => {
                let t = a(e.t);
                ((d = t - u < 3.6 ? (d + 1) % 2 : 0), (u = t));
                let n = rf(e.kind === `dod` ? `dod` : ef(e.ability));
                return (
                  (n.className = `ik mt-merke ${e.kind}${d ? ` ned` : ``}`),
                  (n.style.left = t + `%`),
                  n.setAttribute(`role`, `img`),
                  n.setAttribute(`aria-label`, `${V(e.t)} ${tf[e.kind]}: ${dd(e.ability)}`),
                  n
                );
              });
            return z(
              `div.mt-bane` + (r.team === o ? `.venn` : `.fiende`),
              null,
              z(`div.mt-navn`, null, rf(r.klass), z(`b`, {
                text: r.name
              })),
              z(`div.mt-spor`, null, l, f),
            );
          }),
          d = z(
            `div.mt-akse`,
            null,
            Array.from({
                length: Math.floor(t / i) + 1
              }, (e, t) =>
              z(`span`, {
                text: V(t * i),
                style: {
                  left: a(t * i) + `%`
                }
              }),
            ),
          ),
          f = z(
            `div.mt-linje`, {
              onpointermove: function(n) {
                let i = u[0].lastChild.getBoundingClientRect(),
                  a = f.getBoundingClientRect(),
                  o = (n.clientX - i.left) / i.width;
                if (o < 0 || o > 1) {
                  s.hidden = c.hidden = !0;
                  return;
                }
                let l = o * t,
                  d = e.marks.filter((e) => Math.abs(e.t - l) < t * 0.018).slice(0, 5);
                ((s.hidden = c.hidden = !1),
                  (s.style.left = `${n.clientX - a.left}px`),
                  c.replaceChildren(
                    z(`b`, {
                      text: V(l)
                    }),
                    ...r.map((t) =>
                      z(`span`, {
                        text: `${t.name} ${io(e.line[t.id].hp[Math.min(e.line[t.id].hp.length - 1, Math.floor(l))] ?? 0)}`,
                      }),
                    ),
                    ...d.map((t) =>
                      z(`em`, {
                        text: `${e.units[t.kind === `dod` || t.kind === `avbrudd` ? t.dst : t.src]?.name ?? ``}: ${tf[t.kind].toLowerCase()}, ${dd(t.ability)}`,
                      }),
                    ),
                  ));
                let p = c.offsetWidth,
                  m = n.clientX - a.left;
                c.style.left = `${m + p + 16 > a.width ? m - p - 12 : m + 12}px`;
              },
              onpointerleave: () => {
                s.hidden = c.hidden = !0;
              },
            },
            u,
            z(`div.mt-bane.akse`, null, z(`span`), d),
            s,
            c,
          );
        l.replaceChildren(f);
      }
      let y = () => {
        (clearInterval(a),
          (a = setInterval(() => {
            !e.paused && !f()?.done && _();
          }, 500)));
      };
      return {
        el: d,
        foot: [u],
        refresh: () => _(!0),
        show(i) {
          (f()?.done && !e.inFight() && (n = i?.view ?? n),
            i?.view && (n = i.view),
            (t = e.live()) && n === `line` && (n = `damage`),
            (r = null),
            _(!0),
            y());
        },
        hide() {
          clearInterval(a);
        },
      };
    },
  };
}
var of = new Set([`orc-shaman`, `human-paladin`]),
  sf = (e) =>
  e < 60 ?
  `${Math.round(e)} s` :
  e < 3600 ?
  `${Math.round(e / 60)} min` :
  `${ao(e / 3600)} ${Y(`timer`, `hours`)}`;

function cf(e) {
  let t = z(`div.fi-inn.rull`, {
    tabindex: 0
  });

  function n() {
    let n = e.klass(),
      r = un(n),
      i = H(n),
      a = dt(),
      o = ([e, t]) => z(`div.fi-rad`, null, z(`span`, {
        text: e
      }), z(`b`, {
        text: t
      })),
      s = z(
        `div.fi-topp`,
        null,
        z(`h3`, {
          text: K[n].name
        }),
        a.length > 0 &&
        z(
          `div.fi-titler`,
          null,
          z(`span`, {
            text: Y(`Tittel`, `Title`)
          }),
          z(
            `div.faner`, {
              role: `group`,
              'aria-label': Y(`Tittel`, `Title`)
            },
            [null, ...a].map((e) =>
              z(`button`, {
                type: `button`,
                text: e ?? Y(`Ingen`, `None`),
                'aria-pressed': String((L.all.title ?? null) === e),
                onclick: () => rr(e),
              }),
            ),
          ),
        ),
      ),
      c = r.n ?
      z(
        `div.fi-tall`,
        null,
        [
          [Y(`Kamper`, `Matches`), r.n],
          [Y(`Seire`, `Wins`), `${r.won} (${io(r.won / r.n)})`],
          [
            Y(`Rang`, `Rank`),
            i.n ? `${ee(i.rating).name}, ${R(i.rating)}` : Y(`Ikke spilt`, `Not played`),
          ],
          [Y(`Seire på rad`, `Win streak`), `${r.streak}, best ${r.best}`],
          [Y(`Tid i ringen`, `Time in the arena`), sf(r.time)],
          [Y(`Skade per kamp`, `Damage per match`), R(r.damage / r.n)],
          [Y(`Avbrudd per kamp`, `Interrupts per match`), ao(r.kicks / r.n)],
          of.has(n) ?
          [Y(`Helbredelse per kamp`, `Healing per match`), R(r.healing / r.n)] :
          [Y(`Felt`, `Kills`), r.kills],
        ].map(o),
      ) :
      ns(
        Y(`Ingen kamper ennå`, `No matches yet`),
        Y(
          `Tallene kommer når du har spilt med ${K[n].name.toLowerCase()}en.`,
          `Your numbers show up once you have played a ${K[n].name}.`,
        ),
      ),
      l = Object.keys(K).filter((e) => r.vs[e]?.[0]),
      u =
      l.length > 0 &&
      z(
        `div.fi-mot`,
        null,
        z(`h3`, {
          text: Y(`Seire mot`, `Wins against`)
        }),
        l.map((e) => {
          let [t, n] = r.vs[e];
          return z(
            `div.fi-klasse`,
            null,
            z(`i.ik`, {
              style: {
                'background-image': `url(${F(e)})`
              }
            }),
            z(`span`, {
              text: K[e].name
            }),
            z(`div.ra-bar`, null, z(`i`, {
              style: {
                transform: `scaleX(${(n / t).toFixed(3)})`
              }
            })),
            z(`b`, {
              text: Y(`${n} av ${t}`, `${n} of ${t}`)
            }),
          );
        }),
      );
    t.replaceChildren(...[s, c, u].filter(Boolean));
  }
  return {
    el: t,
    foot: ts(
      Y(`Slett all framgang`, `Erase all progress`),
      Y(`Kan ikke angres. Slette?`, `No way back. Erase?`),
      () => {
        (lt(), n());
      },
      Q,
    ),
    draw: n,
  };
}
var lf = !!globalThis.document?.documentElement.dataset.kamp,
  uf = sr.filter((e) => !e.net || lf),
  df = (e, t) => (t.unit === `tid` ? V(e) : R(Math.floor(e)));

function ep(e) {
  let t = z(`div.br-liste.rull`, {
      tabindex: 0
    }),
    n = z(`span.op-endret`);
  return {
    el: t,
    foot: n,
    draw: function() {
      let r = L.all.feats,
        i = uf.filter((e) => r[e.id]).length;
      ((n.textContent = Y(`${i} av ${uf.length} tatt`, `${i} of ${uf.length} earned`)),
        t.replaceChildren(
          ...ti.map((t) =>
            z(
              `section`,
              null,
              z(`h3`, {
                text: t
              }),
              uf
              .filter((e) => e.group === t)
              .map((t) => {
                let n = er(t),
                  i = !!r[t.id];
                return z(
                  `div.br-rad` + (i ? `.tatt` : ``),
                  null,
                  z(`i.br-merke`, {
                    'aria-label': i ? Y(`Tatt`, `Earned`) : Y(`Ikke tatt`, `Not earned`),
                    role: `img`,
                  }),
                  z(`div`, null, z(`b`, {
                    text: t.name
                  }), z(`small`, {
                    text: t.text
                  })),
                  z(
                    `div.br-hoyre`,
                    null,
                    t.title && z(`em`, {
                      text: Y(`Tittel: ${t.title}`, `Title: ${t.title}`)
                    }),
                    t.gear && z(`em`, {
                      text: Y(`Nytt utstyr`, `New gear`)
                    }),
                    !i && t.go && Q(t.go[1], () => e.open(t.go[0])),
                    !i &&
                    t.goal > 1 &&
                    z(
                      `div.br-frem`,
                      null,
                      z(
                        `div.ra-bar`,
                        null,
                        z(`i`, {
                          style: {
                            transform: `scaleX(${(n / t.goal).toFixed(3)})`
                          }
                        }),
                      ),
                      z(`small`, {
                        text: Y(
                          `${df(n, t)} av ${df(t.goal, t)}`,
                          `${df(n, t)} of ${df(t.goal, t)}`,
                        ),
                      }),
                    ),
                  ),
                );
              }),
            ),
          ),
        ));
    },
  };
}

function tp(e, t, n = () => !0) {
  let r = [...t].sort((e, t) => !!t.title - !!e.title),
    i = (e) => (e.id.startsWith(`rang-`) ? e.title : e.name),
    a = (e) => (e.title ? Y(`Ny tittel: ${e.title}`, `New title: ${e.title}`) : null),
    o = (t) => {
      let n = z(
        `span.bl-en`, {
          tabindex: 0
        },
        z(`i`, {
          style: {
            'background-image': `url(${F(t.icon)})`
          }
        }),
        z(`b`, {
          text: i(t)
        }),
      );
      return (
        e.tips.bind(n, () => ({
          title: i(t),
          text: t.id.startsWith(`rang-`) ?
            Y(`Ny tittel for å nå ${t.name}.`, `New title for reaching ${t.name}.`) :
            [t.text, a(t) && a(t) + `.`].filter(Boolean).join(` `),
        })),
        n
      );
    },
    s = (t) => {
      let n = r.slice(t),
        a = n.length > 0 && z(`span.bl-en`, {
          tabindex: 0,
          text: `+${n.length}`
        });
      return (
        a &&
        e.tips.bind(a, () => ({
          title: Y(`Flere bragder`, `More feats`),
          text: n.map(i).join(`, `) + `.`,
        })),
        z(
          `div.bragdlinje`, {
            role: `group`,
            'aria-label': Y(`Nye bragder`, `New feats`)
          },
          z(`span`, {
            text: r.length > 1 ? Y(`Nye bragder`, `New feats`) : Y(`Ny bragd`, `New feat`)
          }),
          r.slice(0, t).map(o),
          a,
        )
      );
    };
  for (let e = Math.min(3, r.length); e > 1; e--) {
    let t = s(e);
    if (n(t)) return t;
  }
  return s(1);
}
var np = {
    ...Object.fromEntries(dr.map((e) => [e.id, e.name])),
    nett: Y(`Ekte spiller`, `Real player`),
  },
  rp = (e) =>
  z(`i.ik`, {
    style: {
      'background-image': `url(${F(e)})`
    },
    role: `img`,
    'aria-label': K[e].name
  }),
  ip = new Intl.DateTimeFormat(sa, {
    day: `numeric`,
    month: `short`
  }),
  ap = new Intl.DateTimeFormat(sa, {
    hour: `2-digit`,
    minute: `2-digit`
  }),
  op = (e) =>
  new Date(e).toDateString() === new Date().toDateString() ?
  Y(`I dag `, `Today `) + ap.format(e) :
  ip.format(e);

function sp(e) {
  let t = z(`div.ra-kurve`);
  if (e.length < 2) return t;
  let n = Math.min(...e) - 12,
    r = Math.max(...e) + 12,
    i = (t) => (t / (e.length - 1)) * 100,
    a = (e) => 100 - ((e - n) / (r - n)) * 100;
  t.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${e.map((e, t) => `${i(t).toFixed(2)},${a(e).toFixed(2)}`).join(` `)}" vector-effect="non-scaling-stroke"/></svg>`;
  let o = z(`i.ra-prikk`, {
      style: {
        left: `100%`,
        top: a(e.at(-1)) + `%`
      }
    }),
    s = z(`span.ra-tips`, {
      hidden: !0
    });
  return (
    t.append(o, s),
    t.setAttribute(`role`, `img`),
    t.setAttribute(
      `aria-label`,
      Y(
        `Poengene i de siste ${e.length} rangerte kampene, fra ${e[0]} til ${e.at(-1)}`,
        `Your rating over the last ${e.length} ranked matches, from ${e[0]} to ${e.at(-1)}`,
      ),
    ),
    t.addEventListener(`pointermove`, (n) => {
      let r = t.getBoundingClientRect(),
        c = Math.max(
          0,
          Math.min(e.length - 1, Math.round(((n.clientX - r.left) / r.width) * (e.length - 1))),
        );
      ((s.hidden = !1),
        (s.textContent = e[c]),
        (s.style.left = o.style.left = i(c) + `%`),
        (s.style.top = o.style.top = a(e[c]) + `%`));
    }),
    t.addEventListener(`pointerleave`, () => {
      ((s.hidden = !0), (o.style.left = `100%`), (o.style.top = a(e.at(-1)) + `%`));
    }),
    t
  );
}

function cp(e) {
  return {
    id: `rangering`,
    title: Y(`Rangering`, `Ranked`),
    w: 860,
    place: `midt`,
    build() {
      let t = {
          figur: cf(e),
          bragder: ep(e)
        },
        n = e.klass(),
        i = `stige`,
        o = z(`div.ra-inn`),
        s = X(
          [
            [`stige`, Y(`Stigen`, `Ladder`)],
            [`kamper`, Y(`Kampene`, `Matches`)],
            [`figur`, Y(`Statistikk`, `Statistics`)],
            [`bragder`, Y(`Bragder`, `Feats`)],
          ],
          () => i,
          (e) => {
            ((i = e), h());
          },
          Y(`Side`, `Page`),
        ),
        l = X(
          [
            [1, Y(`1 mot 1`, `1v1`)],
            [2, Y(`2 mot 2`, `2v2`)],
            [3, Y(`3 mot 3`, `3v3`)],
          ],
          () => q.get(`rankedSize`),
          (e) => {
            (q.set(`rankedSize`, e), h());
          },
          Y(`Kamp`, `Match`),
        ),
        u = Z(Y(`Finn kamp`, `Find match`), () => ld(e, od(n, q.get(`rankedSize`))), `.gull.liten`),
        d = (e) => (e.n ? `${ee(e.rating).name}, ${R(e.rating)}` : Y(`Ikke spilt`, `Not played`)),
        f = oo(
          z(
            `div.ra-klasser`, {
              role: `radiogroup`,
              'aria-label': Y(`Klasse`, `Class`)
            },
            Object.values(K).map((t) => {
              let r = z(`i.ik`);
              return (
                de(r, ut(t.id)),
                z(
                  `button.rad-valg`, {
                    type: `button`,
                    role: `radio`,
                    'aria-label': t.name,
                    'data-klasse': t.id,
                    onclick: () => {
                      n !== t.id &&
                        ((n = t.id),
                          e.ctx.menu?.choose?.(n),
                          h(),
                          f.querySelector(`[aria-checked=true]`).focus({
                            preventScroll: !0
                          }));
                    },
                  },
                  z(`span.rute`, null, r),
                  z(`span`, null, z(`b`, {
                    text: t.name
                  }), z(`small`)),
                )
              );
            }),
          ),
          `button`, {
            vertical: !0,
            pick: !0
          },
        );

      function p() {
        for (let e of f.children) {
          let t = e.dataset.klasse === n;
          (e.setAttribute(`aria-checked`, t),
            (e.tabIndex = t ? 0 : -1),
            (e.querySelector(`small`).textContent = d(H(e.dataset.klasse))));
        }
        let e = H(n),
          t = c(e.rating),
          i = ee(e.rating),
          o = O[t.i + 1],
          s = t.i ? t.from : a,
          l = o ? (e.rating - s) / (o.from - s) : 1;
        return z(
          `div.ra-stige`,
          null,
          f,
          z(
            `div.ra-midt`,
            null,
            z(`div.ra-topp`, null, z(`h3`, {
              text: i.name
            }), z(`span.ra-poeng`, {
              text: R(e.rating)
            })),
            z(
              `div.ra-bar` + (o ? `.tredelt` : ``),
              null,
              z(`i`, {
                style: {
                  transform: `scaleX(${Math.max(0, l).toFixed(3)})`
                }
              }),
            ),
            z(`small`, {
              text: o ?
                `${r(i.to - e.rating, i.next)}.${t.i ? `` : ` ${Y(`Tap koster ingenting i Stein`, `Losses cost nothing in ${O[0].name}`)}${q.get(`rankedSize`) === 1 ? Y(`, og motstanderen tilpasser seg deg`, `, and your opponent adapts to you`) : ``}.`}` :
                Y(`Øverste trinn`, `Highest rank`),
            }),
            sp(e.curve),
            z(
              `div.ra-tall`,
              null,
              [
                [Y(`Kamper`, `Matches`), e.n],
                [Y(`Seire`, `Wins`), e.won],
                [Y(`Beste`, `Best`), e.n ? R(e.best) : `–`],
              ].map(([e, t]) => z(`span`, null, z(`small`, {
                text: e
              }), z(`b`, {
                text: t
              }))),
            ),
          ),
          z(
            `ol.ra-trinn`, {
              reversed: !0
            },
            [...O]
            .reverse()
            .map((n) =>
              z(
                `li` + (n.i === t.i ? `.her` : n.from <= e.best && e.n ? `.naadd` : ``),
                null,
                z(`span`, {
                  text: n.name
                }),
                z(`small`, {
                  text: n.from ? R(n.from) : ``
                }),
              ),
            ),
          ),
        );
      }

      function m() {
        let t = L.all.history;
        if (!t.length)
          return ns(
            Y(`Ingen kamper ennå`, `No matches yet`),
            Y(
              `Alle kampene dine havner her, også de som ikke er rangert.`,
              `All your matches end up here, ranked or not.`,
            ),
          );
        let n = da().length > 1,
          r = (e) => ({
            title: `${e.size}${Y(` mot `, `v`)}${e.size}, ${to[e.arena].name}`,
            text: Y(
              `${R(e.damage)} skade, ${R(e.healing)} helbredelse, ${e.kicks} avbrudd.`,
              `${R(e.damage)} damage, ${R(e.healing)} healing, ${e.kicks} ${e.kicks === 1 ? `interrupt` : `interrupts`}.`,
            ),
          });
        return z(
          `div.ra-kamper.rull`, {
            tabindex: 0
          },
          t.map((t) => {
            let i = z(
              `div.ra-kamp` + (t.won ? `.vant` : t.won === null ? `` : `.tapte`),
              null,
              z(`b`, {
                text: t.left ?
                  Y(`Ga opp`, `Forfeit`) :
                  t.won ?
                  Y(`Seier`, `Victory`) :
                  t.won === null ?
                  Y(`Uavgjort`, `Draw`) :
                  Y(`Tap`, `Defeat`),
              }),
              z(
                `span.ra-hvem`,
                null,
                rp(t.klass),
                t.friends.map(rp),
                z(`small`, {
                  text: Y(`mot`, `vs`)
                }),
                t.foes.map(rp),
              ),
              z(`span`, {
                text: np[t.difficulty]
              }),
              z(`span`, {
                text: V(t.dur)
              }),
              z(`span`, {
                text: n ? to[t.arena].name : Y(`${R(t.damage)} skade`, `${R(t.damage)} damage`),
              }),
              z(`span.ra-delta`, {
                text: t.ranked ? (t.delta > 0 ? `+` : t.delta < 0 ? `−` : ``) + Math.abs(t.delta) : ``,
              }),
              z(`small`, {
                text: op(t.t)
              }),
            );
            return (e.tips.bind(i, () => r(t)), i);
          }),
        );
      }

      function h() {
        (s.sync(),
          l.sync(),
          t[i]?.draw(),
          o.replaceChildren(t[i]?.el ?? (i === `stige` ? p() : m())),
          (l.hidden = u.hidden = e.inFight() || i !== `stige`));
        for (let e in t) t[e].foot.hidden = i !== e;
      }
      return (
        L.on(() => {
          e.isOpen(`rangering`) && h();
        }),
        h(), {
          el: z(`div.ra`, null, s, o),
          foot: [t.figur.foot, t.bragder.foot, l, u],
          page: () => i,
          refresh() {
            ((n = e.klass()), h());
          },
          show(e) {
            ((i = e?.page ?? `stige`), h());
          },
        }
      );
    },
  };
}
var lp = N.flatMap((e) => [e, e.with].filter(Boolean)),
  up = (e, t = ``) => `${s}rivaler/${e.id}${t}.webp`,
  dp = () => L.all.rivals ?? {},
  em = (e) => e.both ?? e.name,
  tm = (e, t) => {
    let n = z(`i.ik`);
    return (de(n, up(e, t)), z(`span.rute`, null, n));
  },
  nm = {
    'orc-warrior': `#a92a2c`,
    'orc-shaman': `#a92a2c`,
    'undead-rogue': `#5b3b63`,
    'gnome-mage': `#2d50a4`,
    'human-paladin': `#2d50a4`,
  };

function rm(e, t) {
  let n = {
    seed: (Math.random() * 2 ** 31) | 0,
    difficulty: u(Math.max(0, m(t, e))),
    arena: t.arena,
    rival: t.id,
    tip: {
      title: `${em(t)}, ${t.title}`,
      text: t.how
    },
    next: null,
    again: () => rm(e, n.next ?? t),
    ...v(t, e, l[e]),
  };
  for (let e of n.teams.flat()) {
    let t = lp.find((t) => t.name === e.name);
    t && (e.portrait = up(t, `-ansikt`));
  }
  let r = q.get(`paint`)?.[e];
  if (r)
    for (let t of n.teams.flat())
      t.control !== `player` && t.klass === e && t.paint === r && (t.paint = null);
  return n;
}

function im(e, {
  won: t,
  dur: n,
  note: r,
  foes: i,
  klass: a
}) {
  let o = g[e.rival],
    s = t ? N[o.n] : null;
  if (t === null) return {
    line: null,
    again: null
  };
  if (!t) {
    let e = Math.max(...i.map((e) => (e.dead ? 0 : e.hp / e.hpMax)));
    return {
      line: {
        text: (i.filter((e) => !e.dead).length === 1 && e <= 0.2 ?
          Y(
            `${i.find((e) => !e.dead).name} hadde ${Math.max(1, Math.round(e * 100))} % igjen. `,
            `${i.find((e) => !e.dead).name} had ${Math.max(1, Math.round(e * 100))}% left. `,
          ) :
          ``) + se(o, a),
        gull: !1,
      },
      again: null,
    };
  }
  return (
    s && !ae(dp(), s.id) && (e.next = s), {
      line: r?.first ?
        {
          text: Y(`Du vant fargen til ${o.name}`, `You won ${o.name}'s color`),
          gull: !0,
          farge: o.paint,
          stor: s ?
            null :
            {
              tittel: o.gives,
              text: Y(
                `Alle ti er slått. Nå er det du som er den ubeslåtte.`,
                `All ten are beaten. Now you are the undefeated one.`,
              ),
            },
        } :
        r?.record ?
        {
          text: Y(`Ny beste tid: ${V(n)}.`, `New best time: ${V(n)}.`),
          gull: !0
        } :
        null,
      again: e.next ? Y(`Neste: ${em(e.next)}`, `Next: ${em(e.next)}`) : null,
    }
  );
}

function am(e) {
  return {
    id: `rivaler`,
    title: Y(`Rivaler`, `Rivals`),
    w: 860,
    place: `midt`,
    build() {
      let t = 0,
        n = z(`div.rv-farger`, {
          role: `radiogroup`,
          'aria-label': Y(`Farge på rustningen`, `Armor color`),
        }),
        r = (t) => ld(e, rm(e.klass(), t)),
        i = z(`span.op-endret`),
        a = Z(Y(`Kjemp`, `Fight`), () => r(N[t]), `.gull.liten`),
        o = N.map((e, t) =>
          z(
            `button.rad-valg`, {
              type: `button`,
              'data-rival': e.id,
              onclick: () => {
                t <= dn(dp()) && r(e);
              },
              onpointerenter: () => l(t),
              onfocus: () => l(t),
            },
            tm(e, `-ansikt`),
            z(`b`, {
              text: em(e)
            }),
            z(`small`),
            z(`i.rv-merke`),
          ),
        ),
        s = oo(z(`div.rv-liste`, {
          role: `group`,
          'aria-label': Y(`Rivaler`, `Rivals`)
        }, o), `button`, {
          vertical: !0,
        }),
        c = z(`div.rv-kort`);

      function l(n) {
        t = n;
        let r = N[n],
          i = dp(),
          s = i[r.id],
          l = n > dn(i),
          u = b(r, e.klass()),
          d = [r, r.with].filter(Boolean),
          f = z(`h3`, {
            text: em(r)
          });
        (d.length === 1 && (f.style.color = an(r.klass)),
          o.forEach((e, t) => e.classList.toggle(`vist`, t === n)),
          c.classList.toggle(`laast`, l),
          (a.disabled = l),
          c.style.setProperty(`--bilde`, `url(/assets/ui/talent/${r.klass}-${r.scene}.webp)`),
          c.replaceChildren(
            ...[
              z(
                `div.rv-hoder`,
                null,
                d.map((e) => tm(e)),
              ),
              f,
              z(`small.rv-tittel`, {
                text: r.title
              }),
              z(`p`, {
                text: l ? Y(`Slå ${em(N[n - 1])} først.`, `Beat ${em(N[n - 1])} first.`) : r.how,
              }),
              !l && s?.lost > 0 && !s.won && z(`p.rv-raad`, {
                text: se(r, e.klass())
              }),
              !l &&
              u &&
              z(`p.rv-med`, {
                text: Y(`${u.name} kjemper sammen med deg.`, `${u.name} fights at your side.`),
              }),
              z(
                `p.rv-premie` + (s?.won ? `.vunnet` : ``),
                null,
                z(`i`, {
                  style: {
                    '--farge': r.paint
                  }
                }),
                Y(
                  `${s?.won ? `Du vant` : `Vinn`} fargen til ${r.name}${r.gives ? ` og tittelen ${r.gives}` : ``}`,
                  `${s?.won ? `You won` : `Win`} ${r.name}'s color${r.gives ? ` and the title ${r.gives}` : ``}`,
                ),
              ),
              z(
                `div.ra-tall.rv-tall`,
                null,
                [
                  s?.won && [Y(`Beste tid`, `Best time`), V(s.best)],
                  s?.won && [Y(`Seire`, `Wins`), s.won],
                  s?.lost && [Y(`Tap`, `Losses`), s.lost],
                ]
                .filter(Boolean)
                .map(([e, t]) => z(`span`, null, z(`small`, {
                  text: e
                }), z(`b`, {
                  text: t
                }))),
              ),
            ].filter(Boolean),
          ));
      }

      function u() {
        let t = e.klass(),
          r = oe(dp()),
          a = q.get(`paint`)?.[t] ?? null,
          o = n.contains(document.activeElement);
        (n.replaceChildren(
            ...(r.length ? [{
              name: Y(`Klassens egen`, `Class color`),
              paint: null
            }, ...r] : []).map(
              (n) => {
                let r = n.paint === a,
                  i = z(`button.rv-farge`, {
                    type: `button`,
                    role: `radio`,
                    'aria-checked': String(r),
                    'aria-label': n.name,
                    tabindex: r ? 0 : -1,
                    style: {
                      '--farge': n.paint ?? nm[t]
                    },
                    onclick: () => {
                      (q.set(`paint.` + t, n.paint), u());
                    },
                  });
                return (e.tips.bind(i, () => ({
                  title: n.name
                })), i);
              },
            ),
          ),
          (i.hidden = r.length > 0),
          o && n.querySelector(`[aria-checked=true]`)?.focus({
            preventScroll: !0
          }));
      }
      oo(n, `button`, {
        pick: !0
      });

      function d() {
        let t = dp(),
          n = dn(t);
        (u(),
          (i.textContent = Y(
            `${N.filter((e) => ae(t, e.id)).length} av ${N.length} slått`,
            `${N.filter((e) => ae(t, e.id)).length} of ${N.length} beaten`,
          )),
          o.forEach((e, r) => {
            let i = N[r],
              a = ae(t, i.id);
            (delete e.dataset.forst,
              (e.className = `rad-valg` + (a ? ` slaatt` : r === n ? ` neste` : r > n ? ` laast` : ``)),
              e.setAttribute(`aria-disabled`, r > n),
              e.setAttribute(
                `aria-label`,
                `${em(i)}, ${i.title}${a ? Y(`, slått på `, `, beaten in `) + V(t[i.id].best) : r > n ? Y(`, låst`, `, locked`) : ``}`,
              ),
              (e.querySelector(`small`).textContent = a ?
                V(t[i.id].best) :
                i.with ?
                Y(`2 mot 2`, `2v2`) :
                ``));
          }),
          (o[Math.min(n, N.length - 1)].dataset.forst = `1`),
          l(Math.min(n, N.length - 1)),
          (a.hidden = e.inFight()));
      }
      return (
        s.addEventListener(`pointerleave`, () => l(Math.min(dn(dp()), N.length - 1))),
        L.on(() => {
          e.isOpen(`rivaler`) && d();
        }),
        d(), {
          el: z(`div.rv`, null, s, c),
          foot: [i, n, a],
          refresh: d,
          show: d
        }
      );
    },
  };
}
var om = (e) =>
  K[e] ?
  z(`i.ik`, {
    style: {
      'background-image': `url(${F(e)})`
    },
    role: `img`,
    'aria-label': K[e].name,
  }) :
  z(`i.ik`),
  sm = (e) => Y(`${R(e.seire)} av ${R(e.kamper)}`, `${R(e.seire)} of ${R(e.kamper)}`);

function cm(e) {
  return {
    id: `toppliste`,
    title: Y(`Toppliste`, `Leaderboard`),
    w: 640,
    place: `midt`,
    build() {
      let t = null,
        n = !1,
        r = !1,
        a = z(`b`),
        o = z(`small`),
        s = Q(Y(`Bytt navn`, `Change name`), () => {
          ((r = !0), _(), l.focus());
        }),
        c = z(`div.tl-meg`, null, z(`div`, null, a, o), s),
        l = ar({
          text: Y(`Lagre`, `Save`),
          done() {
            ((r = !1), v());
          },
        }),
        u = z(`p.tl-lokk`, {
          text: Y(
            `Velg et navn for å komme på lista. Motstanderen ser det også.`,
            `Pick a name to get on the list. Your opponents will see it too.`,
          ),
        }),
        d = ts(
          Y(`Slett meg fra lista`, `Remove me from the list`),
          Y(`Slette navn og poeng?`, `Delete name and points?`),
          async () => {
              (await nt()) && ((r = !1), v());
            },
            Q,
        ),
        f = Q(Y(`Avbryt`, `Cancel`), () => {
          ((r = !1), _());
        }),
        p = z(`div.tl-under`, null, f, d),
        m = z(`div.tl-navn`, null, u, l.el, p),
        h = z(`div.tl-liste.rull`, {
          tabindex: 0
        }),
        g = z(
          `div.tl-rad.tl-hode`,
          null,
          z(`span`),
          z(`span`),
          z(`span`, {
            text: Y(`Navn`, `Name`)
          }),
          z(`span`, {
            text: Y(`Seire`, `Won`)
          }),
          z(`span`, {
            text: Y(`Poeng`, `Points`)
          }),
        );

      function _() {
        let e = t?.meg,
          s = r || !ln.navn;
        (A(c, !s),
          A(m, s),
          A(u, !ln.navn),
          A(p, !!ln.navn),
          i(a, ln.navn ?? ``),
          i(
            o,
            e?.kamper ?
            [
              Y(`${R(e.poeng)} poeng`, `${R(e.poeng)} points`),
              e.plass &&
              Y(
                `nummer ${R(e.plass)} av ${R(Math.max(e.plass, t.antall))}`,
                `#${R(e.plass)} of ${R(Math.max(e.plass, t.antall))}`,
              ),
            ]
            .filter(Boolean)
            .join(`, `) :
            Y(`Møt en ekte spiller for å få en plass`, `Meet a real player to get a place`),
          ));
        let l = t?.topp ?? [];
        A(g, l.length > 0);
        let d = h.scrollTop;
        (h.replaceChildren(
            ...(l.length ?
              l.map((e) =>
                z(
                  `div.tl-rad` + (e.meg ? `.meg` : ``),
                  null,
                  z(`span`, {
                    text: e.plass
                  }),
                  om(e.klasse),
                  z(`b`, {
                    text: e.navn
                  }),
                  z(`span`, {
                    text: sm(e)
                  }),
                  z(`strong`, {
                    text: R(e.poeng)
                  }),
                ),
              ) :
              [
                n ?
                ns(
                  Y(`Får ikke kontakt med tjeneren`, `Can't reach the server`),
                  Y(`Prøv igjen om litt.`, `Try again in a while.`),
                ) :
                t ?
                ns(
                  Y(`Ingen her ennå`, `Nobody here yet`),
                  Y(
                    `Den første som møter en ekte spiller, tar førsteplassen.`,
                    `The first to meet a real player takes the top spot.`,
                  ),
                ) :
                z(`div.tl-vent`),
              ]),
          ),
          (h.scrollTop = d));
      }
      async function v() {
        _();
        let e = await at();
        ((n = !e), (t = e ?? t), _());
      }
      return (
        on(() => {
          e.isOpen(`toppliste`) && _();
        }), {
          el: z(
            `div.tl`,
            null,
            c,
            m,
            g,
            h,
            z(`small.tl-fot`, {
              text: Y(
                `Bare kamper mot ekte spillere teller.`,
                `Only matches against real players count.`,
              ),
            }),
          ),
          refresh: _,
          show() {
            ((r = !1), (ln.nytt = !1), v());
          },
        }
      );
    },
  };
}
var lm = {
    'orc-warrior': `#a92a2c`,
    'orc-shaman': `#a92a2c`,
    'undead-rogue': `#5b3b63`,
    'gnome-mage': `#2d50a4`,
    'human-paladin': `#2d50a4`,
  },
  um = (e, t) =>
  z(`i.ut-prove`, {
    style: {
      '--farge': e?.paint ?? lm[t] ?? `#5b4a3a`,
      '--staal': e?.steel ?? `#8c8680`,
      '--glod': e?.glow ?? `transparent`,
    },
  }),
  dm = (e) => ce[`utstyr-` + e.id];

function eh(e) {
  let t = e.goal - Math.floor(er(dm(e)));
  return e.of === `ekte` ?
    Y(
      `${t} ${t === 1 ? `seier` : `seire`} igjen mot ekte spillere`,
      `${t} more ${t === 1 ? `win` : `wins`} against real players`,
    ) :
    Y(`${t} ${t === 1 ? `seier` : `seire`} igjen`, `${t} more ${t === 1 ? `win` : `wins`}`);
}

function th(e) {
  return {
    id: `utstyr`,
    title: Y(`Utstyr`, `Gear`),
    w: 440,
    menu: `hoyre`,
    place: `hoyre`,
    build() {
      let t = [null, ...B].map((t) => {
          let n = z(`i`);
          return {
            g: t,
            b: z(
              `button.rad-valg`, {
                type: `button`,
                role: `radio`,
                'data-sett': t?.id ?? `eget`,
                onclick: () =>
                  (function(t) {
                    let n = e.klass();
                    (!t || le(t.id)) && (tt(n, t?.id ?? null), a());
                  })(t),
                onpointerenter: () =>
                  e.ctx.tryOn?.(t ? et(t.id) : {
                    paint: null,
                    steel: null,
                    glow: null
                  }),
                onfocus: () => e.ctx.tryOn?.(t ? et(t.id) : {
                  paint: null,
                  steel: null,
                  glow: null
                }),
                onblur: () => e.ctx.tryOn?.(null),
              },
              z(`span.ut-rute`),
              z(`span.ut-navn`, null, z(`b`, {
                text: t?.name ?? ``
              }), z(`small`)),
              t && z(`div.ra-bar`, null, n),
              z(`i.ut-merke`),
            ),
            bar: n,
          };
        }),
        n = oo(
          z(
            `div.ut-liste`, {
              role: `radiogroup`,
              'aria-label': Y(`Utstyr`, `Gear`)
            },
            t.map((e) => e.b),
          ),
          `button`, {
            vertical: !0
          },
        ),
        r = z(`span.op-endret`);
      n.addEventListener(`pointerleave`, () => e.ctx.tryOn?.(null));

      function a() {
        let n = e.klass(),
          a = rn(n);
        for (let {
            g: e,
            b: r,
            bar: o
          }
          of t) {
          let t = !e || le(e.id),
            s = (e?.id ?? null) === a,
            c = r.querySelector(`small`),
            l = e ? er(dm(e)) : 0;
          (r.classList.toggle(`laast`, !t),
            r.setAttribute(`aria-checked`, s),
            r.setAttribute(`aria-disabled`, !t),
            (r.tabIndex = s ? 0 : -1),
            e || i(r.querySelector(`b`), K[n].name),
            r.firstChild.replaceChildren(um(e, n)),
            i(
              c,
              t ?
              s ?
              Y(`Har på`, `Wearing`) :
              e ?
              Y(`Vunnet`, `Won`) :
              Y(`Klassens eget`, `Class gear`) :
              e.goal === 1 ?
              Y(`Slå en ekte spiller`, `Beat a real player`) :
              e.of === `ekte` ?
              Y(
                `${R(l)} av ${e.goal} seire mot ekte spillere`,
                `${R(l)} of ${e.goal} wins against real players`,
              ) :
              Y(`${R(l)} av ${e.goal} seire`, `${R(l)} of ${e.goal} wins`),
            ),
            e &&
            (A(o.parentNode, !t && e.goal > 1),
              (o.style.transform = `scaleX(${(l / e.goal).toFixed(3)})`)));
        }
        i(
          r,
          Y(
            `${B.filter((e) => le(e.id)).length} av ${B.length} vunnet`,
            `${B.filter((e) => le(e.id)).length} of ${B.length} won`,
          ),
        );
      }
      let o = () => {
        e.isOpen(`utstyr`) && a();
      };
      return (
        L.on(o),
        q.on((e) => {
          (e.startsWith(`gear.`) || e === `last`) && o();
        }),
        a(), {
          el: z(`div.ut`, null, n),
          foot: r,
          refresh: a,
          show() {
            (a(), tr());
          },
          hide: () => e.ctx.tryOn?.(null),
        }
      );
    },
  };
}

function nh(e, t) {
  let n = e.klass(),
    r = B.filter((e) => t.some((t) => t.gear === e.id)).at(-1);
  if (r) {
    let e = z(`button.btn.liten`, {
      type: `button`,
      text: Y(`Ta på`, `Wear it`),
      onclick: (t) => {
        (t.currentTarget.blur(),
          tt(n, r.id),
          q.set(`gearSeen.` + r.id, !0),
          i(e, Y(`Har på`, `Wearing`)),
          (e.disabled = !0));
      },
    });
    return z(
      `div.ut-vunnet`,
      null,
      um(r, n),
      z(`div`, null, z(`small`, {
        text: Y(`Nytt utstyr`, `New gear`)
      }), z(`b`, {
        text: r.name
      })),
      e,
    );
  }
  let a = B.find((e) => e.of === `alle` && !le(e.id));
  return !a || a.goal - er(dm(a)) > 5 ?
    null :
    z(
      `p.ut-neste`,
      null,
      um(a, n),
      z(`span`, {
        text: `${eh(a)} ${Y(`til`, `for`)} `
      }),
      z(`b`, {
        text: a.name
      }),
    );
}

function rh(t) {
  let n = z(`div.toast`, {
      role: `status`,
      hidden: !0
    }),
    r = [];
  t.el.append(n);
  let i = 0,
    a = null,
    o = !1;

  function s() {
    clearTimeout(i);
    let t = (a = o ? null : r.shift());
    t
      ?
      (n.replaceChildren(
          ...[
            t.icon && z(`i.ik`, {
              style: {
                'background-image': `url(${e(t.icon)})`
              }
            }),
            z(`div`, null, z(`b`, {
              text: t.title
            }), t.text && z(`small`, {
              text: t.text
            })),
          ].filter(Boolean),
        ),
        (n.hidden = !1),
        (n.style.animation = `none`),
        n.offsetWidth,
        (n.style.animation = ``),
        (i = setTimeout(s, t.ms ?? 4200))) :
      (n.hidden = !0);
  }
  return {
    add(e) {
      (e.once ? r.unshift(e) : r.push(e), n.hidden && s());
    },
    box: n,
    hold(e) {
      o !== e && ((o = e), e && a && !a.once && r.unshift(a), s());
    },
  };
}
var ih = new Set([`stun`, `fear`, `incap`]),
  ah = () => ({
    damage: 0,
    healing: 0,
    taken: 0
  }),
  oh = () => ({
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
    bigUsed: 0,
    freeUsed: 0,
    killed: 0,
  });

function sh(e, t) {
  let n = {
      playerId: t,
      units: {},
      line: {},
      marks: [],
      facts: oh(),
      start: 0,
      dur: 0,
      done: !1,
      winner: void 0,
      dirty: 0,
      event: function(c) {
        if (n.done) return;
        let p = Math.max(0, c.t - n.start),
          m = n.facts,
          h = c.src === t;
        c.t >= n.start && ((n.dur = Math.max(n.dur, p)), p >= i && u(p));
        let g = n.units[c.src],
          _ = n.units[c.dst],
          v = Math.floor(p);
        switch (c.type) {
          case `damage`: {
            if (!_) return;
            n.dirty++;
            let e = c.src === c.dst;
            if (g && !e) {
              ((g.total.damage += c.amount), l(g.damage, c.ability, c.amount, c.crit));
              let e = n.line[c.src].damage;
              e[v] = (e[v] ?? 0) + c.amount;
            }
            ((_.total.taken += c.amount),
              l(_.taken, c.ability, c.amount, c.crit),
              c.dst === t && (m.lowest = Math.min(m.lowest, Math.max(0, r.hp) / r.hpMax)),
              h && c.bonus === `splintre` && m.shatter++,
              h && c.bonus === `dom` && m.verdict++);
            break;
          }
          case `heal`: {
            if (!g || !_) return;
            (n.dirty++, (g.total.healing += c.amount), l(g.healing, c.ability, c.amount, c.crit));
            let t = n.line[c.src].healing;
            t[v] = (t[v] ?? 0) + c.amount;
            let i = e.units.get(c.dst);
            h && i !== r && c.amount > 0 && (i.hp - c.amount) / i.hpMax < 0.25 && m.saved++;
            break;
          }
          case `interrupt`:
            (g && g.kicks++,
              d(`avbrudd`, c, {
                ability: c.interrupted
              }),
              h && (m.kicks++, r.targetId !== c.dst && m.focusKick++),
              n.dirty++);
            break;
          case `auraOn`: {
            let e = aa[c.aura];
            if (!e) return;
            if (
              (e.big &&
                !c.refresh &&
                (d(e.big === `angrep` ? `angrep` : `forsvar`, c),
                  h && e.big === `angrep` && (m.bigUsed++, c.t - a < 10 && m.window++)),
                ih.has(e.control) && c.src !== c.dst)
            ) {
              if ((g && (g.control += c.dur), d(`kontroll`, c, {
                  dur: c.dur
                }), h && f(c.dst))) {
                let e = o.get(c.dst);
                (!e || c.t > e.end + 0.4 ?
                  o.set(c.dst, {
                    from: c.t,
                    end: c.t + c.dur
                  }) :
                  (e.end = Math.max(e.end, c.t + c.dur)),
                  c.aura === `bakhold` && m.ambush++);
              }
              n.dirty++;
            }
            break;
          }
          case `auraOff`: {
            c.reason === `freed` && ih.has(aa[c.aura]?.control) && s.add(c.dst);
            let t = o.get(c.dst);
            t &&
              ih.has(aa[c.aura]?.control) &&
              ((m.chain = Math.max(m.chain, Math.min(c.t, t.end) - t.from)),
                e.units.get(c.dst)?.auras.some((e) => ih.has(aa[e.id]?.control)) || (t.end = c.t));
            break;
          }
          case `castRelease`:
            c.ability === `brytfri` ?
              (d(`fri`, c),
                f(c.src) ? (a = c.t) : h && (m.freeUsed++, s.has(t) && m.freed++),
                s.delete(c.src)) :
              h && c.ability === `kjedelyn` && c.instant && m.instantChain++;
            break;
          case `miss`:
            c.reason === `pillar` && c.dst === t && m.pillar++;
            break;
          case `death`:
            (_ && (_.dead = !0),
              d(`dod`, c),
              n.dirty++,
              h && f(c.dst) && (m.killed++, c.ability === `nadestot` && m.finisher++));
            break;
          case `matchEnd`:
            (u(p), (n.done = !0), (n.dur = c.dur ?? p), (n.winner = c.winner));
            for (let t of e.list) n.line[t.id].hp[i] = t.dead ? 0 : t.hp / t.hpMax;
            n.dirty++;
        }
      },
      summary: function(i = {}) {
        let a = n.units[t],
          o = (n) => e.list.filter((e) => e.id !== t && (e.team === r.team) === n).map((e) => e.klass);
        return {
          klass: r.klass,
          size: e.list.filter((e) => e.team === r.team).length,
          difficulty: e.difficulty,
          level: e.list.find((e) => e.team !== r.team)?.difficulty,
          won: n.winner === void 0 || n.winner === null ? null : n.winner === r.team,
          dur: Math.round(n.dur),
          foes: o(!1),
          friends: o(!0),
          damage: Math.round(a.total.damage),
          healing: Math.round(a.total.healing),
          taken: Math.round(a.total.taken),
          kicks: a.kicks,
          kills: n.facts.killed,
          control: Math.round(a.control * 10) / 10,
          died: r.dead,
          ...i,
        };
      },
      reset: c,
    },
    r = e.units.get(t),
    i = 0,
    a = -99,
    o = new Map(),
    s = new Set();

  function c() {
    ((n.start = Math.max(e.time, e.fightStart ?? 0)),
      (n.dur = 0),
      (n.marks = []),
      (n.facts = oh()),
      (n.done = !1),
      (i = 0),
      (a = -99),
      o.clear(),
      n.dirty++);
    for (let t of e.list)
      ((n.units[t.id] = {
          id: t.id,
          name: t.name,
          klass: t.klass,
          team: t.team,
          dead: !1,
          total: ah(),
          damage: new Map(),
          healing: new Map(),
          taken: new Map(),
          kicks: 0,
          control: 0,
        }),
        (n.line[t.id] = {
          hp: [],
          damage: [],
          healing: []
        }));
  }
  let l = (e, t, n, r) => {
    let i = e.get(t);
    (i || e.set(t, (i = {
        n: 0,
        hits: 0,
        crits: 0,
        max: 0
      })),
      (i.n += n),
      i.hits++,
      r && i.crits++,
      n > i.max && (i.max = n));
  };

  function u(t) {
    for (; i <= t && i < 1200;) {
      for (let t of e.list) {
        let e = n.line[t.id];
        ((e.hp[i] = t.dead ? 0 : t.hp / t.hpMax), (e.damage[i] ??= 0), (e.healing[i] ??= 0));
      }
      i++;
    }
  }
  let d = (e, t, r) => {
      n.marks.length < 400 &&
        n.marks.push({
          t: Math.max(0, t.t - n.start),
          kind: e,
          src: t.src,
          dst: t.dst,
          ability: t.ability,
          ...r,
        });
    },
    f = (e) => n.units[e] && n.units[e].team !== r.team;
  return (c(), n);
}
var ch = {
    panelEvnebok: `evnebok`,
    panelTalenter: `talenter`,
    panelFigur: `figur`,
    panelRangering: `rangering`,
    panelBragder: `bragder`,
    panelMakroer: `makroer`,
    panelMaaler: `maaler`,
    panelInnstillinger: `innstillinger`,
  },
  lh = {
    taster: [`innstillinger`, {
      page: `taster`
    }],
    figur: [`rangering`, {
      page: `figur`
    }],
    bragder: [`rangering`, {
      page: `bragder`
    }],
  },
  uh = /^(text|search|)$/,
  dh = `button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), [tabindex="0"]`;

function eg(t, n = {}) {
  let r = rt(t, `paneler`, {
      maxScale: 1.12
    }),
    i = ot(r),
    a = z(`div.pan-slor`, {
      hidden: !0
    });
  r.el.prepend(a);
  let o = new Map(),
    s = new Map(),
    c = new Set(),
    l = [],
    u = new Map(),
    d = null,
    f = [],
    p = !1,
    m = !1,
    h = null,
    g = !1,
    _ = rh(r),
    v = null,
    y = null,
    b = null,
    x = 0,
    S = null,
    C = [],
    w = 0,
    T = null,
    E = null,
    D = !1,
    O = !1,
    k = () => n.getMode?.() ?? `meny`,
    A = () => k() === `kamp` && !!h,
    j = () => A() && !p && h.sim.phase !== `over`,
    M = () => {
      let e = A() ? h.player.klass : q.get(`last`)?.klass;
      return K[e] ? e : `orc-warrior`;
    };
  r.el.addEventListener(`wheel`, (e) => e.stopPropagation(), {
    passive: !0
  });

  function N(e) {
    let t = s.get(e);
    if (t) return t;
    let n = o.get(e);
    if (!n) return null;
    let a = n.build(B),
      c = z(`h2`, {
        text: n.title,
        id: `pan-` + e
      }),
      l = z(`header.phode.pan-topp`, null, a.face, c),
      u = z(`button.lukk`, {
        type: `button`,
        'aria-label': Y(`Lukk `, `Close `) + n.title,
        onclick: () => F(e),
      }),
      d = z(
        `section.pan.panel`, {
          role: `dialog`,
          'aria-labelledby': `pan-` + e,
          tabindex: -1,
          hidden: !0,
          style: {
            '--w': n.w
          },
          'data-panel': e,
        },
        l,
        z(`div.pan-inn`, null, a.el),
        a.foot && z(`footer.pan-bunn`, null, a.foot),
        u,
      );
    return (
      (t = {
        id: e,
        def: n,
        el: d,
        top: l,
        body: a,
        title: c,
        x: 0,
        y: 0,
        back: null,
        open: !1
      }),
      s.set(e, t),
      r.el.insertBefore(d, i.box),
      d.addEventListener(`pointerdown`, () => ut(t), !0),
      tt(t),
      d.addEventListener(`click`, () => {
        let e = document.activeElement;
        j() && e && d.contains(e) && !ln(e) && e.blur();
      }),
      t
    );
  }
  let ne = (e) => ({
    w: e.el.offsetWidth,
    h: e.el.offsetHeight
  });

  function re(e) {
    let {
      w: t,
      h: n,
      u: i
    } = r.st,
      a = ne(e),
      o = 120 * i;
    ((e.x = Math.max(o - a.w, Math.min(t - o, e.x))),
      (e.y = Math.max(20 * i, Math.min(n - 60 * i, e.y))));
  }

  function ie(e) {
    e.el.style.transform = `translate(${Math.round(e.x)}px, ${Math.round(e.y)}px)`;
  }

  function ae(e) {
    let t = r.st.w / r.st.u,
      n = t / 2 - 120;
    (e.el.style.setProperty(
        `--w`,
        e.narrow ? (e.def.small ?? Math.min(e.def.w, Math.max(540, n))) : Math.min(e.def.w, t - 40),
      ),
      e.el.classList.toggle(`smal`, !!e.narrow && e.def.w > n),
      e.el.classList.toggle(`liten`, !!e.narrow && !!e.def.small));
  }
  let oe = (e) => e.id + (e.narrow ? `_kamp` : ``);

  function se(e, t = f.filter((t) => t !== e && !t.def.modal), n = !1) {
    ae(e);
    let {
      w: i,
      h: a,
      u: o
    } = r.st,
      s = ne(e),
      c = !e.def.modal && q.get(`panels`)[oe(e)],
      l = (a - s.h) / 2,
      u = Math.max(
        44 * o,
        e.narrow ? (e.def.small ? a - 170 * o - s.h : Math.min(l, a - 190 * o - s.h)) : l,
      ),
      d = 14 * o;
    if (c) return ((e.x = i / 2 + c.x * o), (e.y = a / 2 + c.y * o), re(e), ie(e), !0);
    let p = t.map((e) => ({
        l: e.x,
        r: e.x + ne(e).w
      })),
      m = (e) => e >= 0 && e + s.w <= i && p.every((t) => e + s.w <= t.l + 1 || e >= t.r - 1),
      h = 36 * o,
      g = i - s.w - 36 * o,
      _ = e.narrow ?
      e.def.place === `hoyre` ?
      g :
      h :
      e.def.menu === `hoyre` ?
      g - 8 * o :
      (i - s.w) / 2,
      v = [
        _,
        ...(e.narrow ? [h] : []),
        ...p.flatMap((e) => [e.r + d, e.l - d - s.w]),
        ...(e.narrow ? [g] : []),
      ].find(m);
    return v === void 0 && !n && !e.def.modal ? !1 : ((e.x = v ?? _), (e.y = u), re(e), ie(e), !0);
  }
  let ce = (e, t) => {
    let n = ne(e),
      r = ne(t);
    return e.x < t.x + r.w - 1 && t.x < e.x + n.w - 1 && e.y < t.y + r.h - 1 && t.y < e.y + n.h - 1;
  };

  function le(e) {
    if (!se(e)) {
      se(e, [], !0);
      for (let t of f.filter((t) => t !== e && !t.def.modal && ce(t, e))) F(t.id, {
        quietly: !0
      });
    }
  }

  function de() {
    for (let e of f) e.def.modal && se(e);
    for (;;) {
      let e = f.filter((e) => !e.def.modal),
        t = [];
      if (e.length < 2) {
        e[0] && se(e[0], [], !0);
        break;
      }
      if ([...e].sort((e, t) => e.x - t.x).every((e) => se(e, t) && t.push(e))) break;
      F(e[0].id, {
        quietly: !0
      });
    }
    et();
  }

  function et() {
    f.forEach((e, t) =>
      e.el.classList.toggle(
        `over`,
        f.slice(0, t).some((t) => ce(t, e)),
      ),
    );
  }

  function tt(e) {
    let t = null,
      n = () => {
        let {
          w: t,
          h: n,
          u: i
        } = r.st;
        q.set(`panels.` + oe(e), {
          x: Math.round((e.x - t / 2) / i),
          y: Math.round((e.y - n / 2) / i)
        });
      };
    (e.top.addEventListener(`pointerdown`, (n) => {
        n.button ||
          e.def.modal ||
          ((t = {
              x: n.clientX - e.x,
              y: n.clientY - e.y,
              moved: !1
            }),
            e.top.setPointerCapture(n.pointerId));
      }),
      e.top.addEventListener(`pointermove`, (n) => {
        t && ((e.x = n.clientX - t.x), (e.y = n.clientY - t.y), (t.moved = !0), re(e), ie(e), et());
      }));
    for (let r of [`pointerup`, `pointercancel`])
      e.top.addEventListener(r, () => {
        (t?.moved && n(), (t = null));
      });
    e.top.addEventListener(`dblclick`, () => {
      if (e.def.modal) return;
      let t = {
        ...q.get(`panels`)
      };
      (delete t[oe(e)], q.set(`panels`, t), le(e), et());
    });
  }
  let P = new ResizeObserver(() => {
    (r.fit(), de());
  });
  P.observe(t);
  let nt = [
      q.on((e) => {
        ((e === `uiScale` || e === `textSize`) && (at(), requestAnimationFrame(de)),
          e === `last` && (ta(M()), st()));
      }),
    ],
    at = () => r.el.style.setProperty(`--t`, q.get(`textSize`));
  at();
  let st = () => {
    for (let e of s.values()) e.open ? e.body.refresh?.() : (e.stale = !0);
  };

  function lt() {
    (et(),
      f.forEach((e, t) => {
        ((e.el.style.zIndex = 10 + t * 2), e.el.classList.toggle(`sist`, t === f.length - 1));
      }));
    let e = f.findLastIndex((e) => e.def.modal);
    ((a.hidden = e < 0 || (!!h?.online && j())),
      (a.style.zIndex = 9 + e * 2),
      f.length && (!A() || h.sim.phase === `over`) ?
      (document.body.dataset.panel = `1`) :
      delete document.body.dataset.panel);
  }

  function ut(e) {
    f.at(-1) !== e && e.open && ((f = f.filter((t) => t !== e)), f.push(e), lt());
  }

  function dt(e, t) {
    let [n, r] = lh[e] ?? [e],
      i = u.get(n);
    if (i) return i(t);
    if (k() === `laster`) return !1;
    let a = N(n);
    if (!a) return !1;
    if (((t = {
        ...r,
        ...t
      }), a.open))(a.body.show?.(t), ut(a));
    else {
      if (!A() && !a.def.modal)
        for (let e of f.filter((e) => !e.def.modal)) F(e.id, {
          quietly: !0
        });
      ((a.open = !0),
        (a.narrow = !a.def.modal && j()),
        (a.back = document.activeElement),
        (a.el.hidden = !1),
        f.push(a),
        a.stale && ((a.stale = !1), a.body.refresh?.()),
        a.body.show?.(t),
        le(a),
        lt(),
        j() ?
        (function() {
          let e = h?.control?.actions;
          e?.freeLook && e.looking?.() === `fri` && ((g = !0), e.freeLook(!1));
        })() :
        (document.activeElement !== document.body && a.el.contains(document.activeElement)) ||
        (a.el.querySelector(`[data-forst]`) ?? a.el).focus({
          preventScroll: !0
        }),
        !a.def.modal && q.get(`panelPause`) && on(`panel`));
    }
    return !0;
  }

  function F(e, {
    quietly: t = !1
  } = {}) {
    if (!e) {
      let e = f.length > 0;
      for (let e of [...f]) F(e.id, {
        quietly: t
      });
      return e;
    }
    let n = s.get((lh[e] ?? [e])[0]);
    return !n?.open || (n.body.beforeClose?.() === !1 && !t) ?
      !1 :
      ((n.open = !1),
        (n.el.hidden = !0),
        (f = f.filter((e) => e !== n)),
        lt(),
        i.hide(),
        n.body.hide?.(),
        n.el.contains(document.activeElement) && document.activeElement.blur(),
        t ||
        (!j() &&
          n.back?.isConnected &&
          n.back !== document.body &&
          n.back.focus?.({
            preventScroll: !0
          }),
          n.def.onClose?.(B),
          f.some((e) => !e.def.modal) || R(`panel`),
          f.length || an()),
        !0);
  }
  let I = (e) => !!s.get((lh[e] ?? [e])[0])?.open,
    rn = (e, t) => {
      let [n, r] = lh[e] ?? [e];
      return I(n) && (!r || s.get(n).body.page?.() === r.page) ? F(n) : dt(e, t);
    };

  function an() {
    (g && j() && h.control.actions.freeLook?.(!0), (g = !1));
  }

  function on(e) {
    if ((c.add(e), !h?.online && A() && !p && h.sim.phase !== `over`)) {
      m = !0;
      try {
        n.pause?.();
      } finally {
        m = !1;
      }
    }
  }

  function R(e) {
    c.delete(e) && !c.size && p && n.resume?.();
  }
  let ln = (e) =>
    !!e &&
    ((e.tagName === `INPUT` && uh.test(e.type)) || e.tagName === `TEXTAREA` || e.isContentEditable),
    un = (e) => {
      (e.preventDefault(), e.stopImmediatePropagation());
    };

  function dn(e) {
    let t = [...f.at(-1).el.querySelectorAll(dh)].filter((e) => e.offsetParent);
    if (!t.length) return;
    let n = t.indexOf(document.activeElement),
      r = n < 0 ? (e.shiftKey ? t.at(-1) : t[0]) : t[(n + (e.shiftKey ? -1 : 1) + t.length) % t.length];
    (un(e), r.focus({
      focusVisible: !0
    }));
  }
  let B = {
    root: r,
    tips: i,
    ctx: n,
    open: dt,
    close: F,
    toggle: rn,
    isOpen: I,
    hold: on,
    drop: R,
    klass: M,
    live: j,
    inFight: A,
    mode: k,
    refreshAll: st,
    get match() {
      return h;
    },
    get paused() {
      return p;
    },
    grab(e) {
      return (
        l.push(e),
        () => {
          let t = l.indexOf(e);
          t >= 0 && l.splice(t, 1);
        }
      );
    },
    has: (e) => o.has((lh[e] ?? [e])[0]) || u.has(e),
    tool: (e, t) => u.set(e, t),
    stash() {
      let e = f.map((e) => e.id);
      for (let t of [...e].reverse()) F(t, {
        quietly: !0
      });
      return () => e.forEach((e) => dt(e));
    },
    resume: () => n.resume?.(),
    toasts: _,
    get recorder() {
      return v;
    },
    get ranked() {
      return !!y?.ranked;
    },
    onStop(e) {
      d = e;
    },
  };
  for (let e of [
      as,
      ol,
      ul,
      dl,
      iu,
      cp,
      th,
      am,
      af,
      ud,
      ...(document.documentElement.dataset.kamp ? [cm] : []),
    ]) {
    let t = e(B);
    for (let e of Array.isArray(t) ? t : [t]) o.set(e.id, e);
  }
  td(B);
  let er = no(n.engine, r.el);
  ta(M());
  let tr = () => {
      for (let t in ia)
        for (let n of [...ia[t].filter(tn), ...U[t].flatMap((e) => e.nodes.map((e) => e.icon))])
          new Image().src = e(n);
    },
    nr = globalThis.requestIdleCallback ?? ((e) => setTimeout(e, 200)),
    rr = null,
    ir = () => {
      (rr ??= [...o.keys()]).length
        ?
        nr(() => {
          if (k() === `meny`) {
            let e = rr.shift();
            try {
              N(e);
            } catch (t) {
              console.error(`Panel`, e, t);
            }
          }
          setTimeout(ir, 150);
        }) :
        tr();
    };
  setTimeout(ir, 1500);
  let ar = new Set([`interrupt`, `castRelease`, `auraOff`, `auraOn`, `heal`, `miss`, `death`, `damage`]),
    V = (e) => {
      let t = e
        .replace(/^[^:.]+: /, ``)
        .split(`. `)[0]
        .replace(/\.$/, ``);
      return t[0].toLowerCase() + t.slice(1);
    },
    H = (e) => {
      h && !y?.training ? C.push(...e) : or(e);
    },
    or = (e) => {
      for (let t of e)
        _.add({
          icon: t.icon,
          title: t.name,
          text: t.gear ?
            Y(`Nytt utstyr. Du finner det under Utstyr.`, `New gear. Find it under Gear.`) :
            t.title ?
            Y(`Bragd. Ny tittel: ${t.title}`, `Feat. New title: ${t.title}`) :
            Y(`Bragd: ${V(t.text)}`, `Feat: ${V(t.text)}`),
        });
    };

  function sr(e = !1, t = !1) {
    if (y.training) return;
    let r = it(
      v.summary({
        ranked: !!y.ranked,
        rival: y.rival ?? null,
        arena: eo,
        left: e,
        ...(e ? {
          won: !1
        } : null),
      }),
      v.facts,
    );
    if (y.ranked && !e) {
      let e = ee(r.after);
      S = {
        delta: r.delta,
        rating: r.after,
        rank: e.name,
        up: r.stepUp,
        next: e.next,
        left: e.next ? e.to - r.after : 0,
      };
    }
    if (!e) {
      let e = h.sim.list,
        t = h.player,
        r = v.winner !== null && v.winner !== t.team;
      ei(t.klass, r ? ue(v.facts, t, e) : null);
      let i = ur(L.all.history);
      E = {
        line: ct({
          me: t,
          units: e,
          facts: v.facts,
          winner: v.winner,
          dur: v.dur,
          note: S
        }),
        offer: i && {
          text: i.text,
          run: () => {
            (n.menu?.setLevel?.(i.id),
              ld(B, {
                ...y,
                difficulty: i.id,
                seed: (Math.random() * 2 ** 31) | 0
              }));
          },
        },
      };
    }
    (t &&
      E &&
      v.winner === h.player.team &&
      (E.line = {
        text: Y(`Motstanderen forlot kampen.`, `Your opponent left the match.`),
        gull: !1
      }),
      y.rival &&
      !e &&
      (E = im(y, {
        won: v.winner === null ? null : v.winner === h.player.team,
        dur: v.dur,
        note: r.rival,
        foes: h.sim.list.filter((e) => e.team !== h.player.team),
        klass: h.player.klass,
      })),
      y.ranked &&
      e &&
      _.add({
        title: r.delta ?
          Y(`Tap, −${Math.abs(r.delta)} poeng`, `Defeat, −${Math.abs(r.delta)} points`) :
          Y(`Tap`, `Defeat`),
        text: `${ee(r.after).name}, ${r.after}`,
        ms: 6e3,
        once: !0,
      }),
      H(r.feats));
  }

  function cr() {
    let e = v.winner,
      t =
      e === null ?
      Y(`Uavgjort`, `Draw`) :
      e === h.player.team ?
      Y(`Seier`, `Victory`) :
      Y(`Tap`, `Defeat`),
      n = S?.delta,
      r = k() === `laster` ? Y(`Forrige kamp: ${t.toLowerCase()}`, `Last match: ${t.toLowerCase()}`) : t;
    _.add({
      title: n ? `${r}, ${n < 0 ? `−` : `+`}${Math.abs(n)} ${Y(`poeng`, `points`)}` : r,
      text: S ? `${S.rank}, ${S.rating}` : E?.line?.text,
      ms: 6e3,
      once: !0,
    });
  }

  function lr() {
    y.training ?
      H(en(`oving`, Math.round(v.dur))) :
      y.ranked && h && h.sim.phase !== `over` && !n.getOnline?.()?.taking && sr(!0);
  }
  nt.push(
    q.on((e) => {
      e === `keys` || e === `keySets` ? H(en(`taster`)) : e.startsWith(`bars.`) && H(en(`linje`));
    }),
  );
  let dr = z(`div.kampplan`, {
    hidden: !0
  });
  r.el.append(dr);
  let ti = {
    ...B,
    input: function(e, t) {
      let n = l.at(-1);
      if (n) {
        n(e, t) !== !1 && un(t);
        return;
      }
      if (e !== `keydown` || k() === `laster`) return;
      let i = f.length > 0 && r.el.contains(t.target),
        a = ln(t.target);
      if (t.code === `Escape`) {
        if (!f.length || (un(t), t.repeat)) return;
        if (a && t.target.value) {
          ((t.target.value = ``), t.target.dispatchEvent(new Event(`input`, {
            bubbles: !0
          })));
          return;
        }
        F(f.at(-1).id);
        return;
      }
      if (a) {
        if (t.code === `Tab` && !j()) return dn(t);
        t.stopImmediatePropagation();
        return;
      }
      let o = ch[t.repeat ? null : ea(t)];
      if (o && (!f.at(-1)?.def.modal || I(o)) && ti.has(o))(un(t), rn(o));
      else if (!j() && f.length) {
        if (t.code === `Tab`) return dn(t);
        (i || p) &&
        (t.stopImmediatePropagation(),
          i &&
          /^(Arrow|Backspace|Delete)/.test(t.code) &&
          !t.target.dispatchEvent(
            new CustomEvent(`pankey`, {
              bubbles: !0,
              cancelable: !0,
              detail: t.code
            }),
          ) &&
          t.preventDefault());
      }
    },
    any: () => f.length > 0,
    matchNote: () => ((O = !0), S),
    matchEnding(e) {
      return (e && !D && ti.event(e), (O = !0), E ?? {
        line: null,
        offer: null
      });
    },
    matchGear: () => (y?.training ? null : (b ??= nh(B, C))),
    matchFeats: () => {
      let e = C.filter((e) => !e.gear);
      return (
        e.length &&
        C.length > w &&
        (T = tp(B, e, (e) => {
          ((e.style.cssText = `position:absolute;width:max-content`), r.el.append(e));
          let t = e.offsetWidth <= 620 * r.st.u;
          return (e.remove(), (e.style.cssText = ``), t);
        })),
        (w = C.length),
        T
      );
    },
    event(e) {
      if (!v) return;
      (v.event(e),
        e.type === `gates` && ((dr.hidden = !0), _.hold(!y?.training)),
        e.type === `gates` && I(`talenter`) && s.get(`talenter`).body.refresh());
      let t = v.playerId;
      e.type === `matchEnd` ?
        ((dr.hidden = !0),
          I(`spillmeny`) && F(`spillmeny`, {
            quietly: !0
          }),
          D || ((D = !0), sr(!1, !!e.left))) :
        !y?.training &&
        (e.src === t || e.dst === t) &&
        ar.has(e.type) &&
        e.t > x &&
        ((x = e.t + 0.25), H(cn(v.facts)));
    },
    matchStart(e, t) {
      (F(void 0, {
          quietly: !0
        }),
        (h = e),
        (y = t ?? {}),
        (x = 0),
        (S = null),
        (E = null),
        (D = O = !1),
        (T = b = null),
        (C = []),
        (w = 0),
        _.hold(!y.training && e.sim.phase !== `prep`),
        (v = sh(e.sim, e.player.id)),
        (p = !1),
        c.clear(),
        ta(M()),
        st(),
        (function() {
          let e =
            y.training || q.get(`hint`) === `av` || h.sim.phase === `fight` ?
            null :
            y.tip ?
            [y.tip.text] :
            te(M());
          ((dr.hidden = !e),
            e &&
            dr.replaceChildren(
              z(`b`, {
                text: y.tip?.title ?? Y(`Slik vinner du`, `How to win`)
              }),
              ...e.map((e) => z(`p`, {
                text: e
              })),
            ));
        })(),
        !y.training &&
        nn(M()) &&
        _.add({
          title: Y(`Flere evner på linja`, `More abilities on your bar`),
          text: Y(`Pek på dem for å se hva de gjør.`, `Point at them to see what they do.`),
          ms: 7e3,
          once: !0,
        }));
    },
    matchStop() {
      ((dr.hidden = !0),
        d?.(),
        (d = null),
        v && !v.done && y ? lr() : D && !O && h && !y?.training && cr(),
        F(void 0, {
          quietly: !0
        }),
        (h = null),
        _.hold(k() === `laster`),
        or(C.splice(w)),
        (p = !1),
        c.clear(),
        (g = !1));
    },
    pause: function() {
      return ((p = !0), (document.body.dataset.meny = `1`), m || (c.add(`meny`), dt(`spillmeny`)), !0);
    },
    resume: function() {
      ((p = !1),
        c.clear(),
        delete document.body.dataset.meny,
        I(`spillmeny`) && F(`spillmeny`, {
          quietly: !0
        }),
        f.length || an());
    },
    destroy() {
      (sn(null), er(), P.disconnect(), nt.forEach((e) => e()), r.destroy());
    },
  };
  return (sn(ti), ti);
}
export {
  eg as createPanels
};
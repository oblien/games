import { dn as hc, fn as tl, _ as cc, pn as Y, $ as ho, Cn as q, p as tu, J as ss, bn as fc, jn as sl, hn as il, Tn as J, Dn as rs, i as al, ut as cu, Ot as ps, Xt as ic, lt as dl, Ut as tc, m as fl, f as el, v as lu, w as du, q as nu, u as ou, An as es, P as ms, N as ls, A as _o, ln as ul, tt as au, gn as nl } from './parts-rNNH5cEj.js';
import { v as Z, t as ad, r as id, n as rd, h as ed, m as nd } from './classes-BBJhPp0P.js';
import { g as si, p as mi, m as di } from './world-3qRJ45ut.js';
import { n as Q, o as cd, t as ld } from './lang-D9csGyPz.js';
import { o as nf, t as $ } from './abilities-BijQv1Pl.js';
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
var h0 = `tuskgard.kampkveld`;
var g0 = !1;
var _0 = () => {
    g0 = !0;
  };
var ev = (e) => `${l0}.${e}`;
var tv = (e) => {
    try {
      return localStorage.getItem(h0) === ev(e);
    } catch {
      return !1;
    }
  };
var nv = (e) => {
    try {
      localStorage.setItem(h0, ev(e));
    } catch {}
  };
var rv = () => Q(`Kampkveld`, `Fight night`);
var iv = () => Q(`Kampkvelden er i gang`, `Fight night is on`);
function av(e) {
  let t = Y(`b`),
    n = Y(`p`),
    r = Y(`span`),
    i = Y(`time`),
    a = Y(`button.btn`, {
      type: `button`,
      text: Q(`Spill på nett`, `Play online`),
      onclick: () => {
        (h(), e());
      },
    }),
    o = Y(`div.kv-tid`, null, r, i),
    s = Y(
      `div.kv-kort.panel`, {
        role: `status`
      },
      t,
      Y(`button.kv-x`, {
        type: `button`,
        'aria-label': Q(`Lukk`, `Close`),
        onclick: () => h()
      }),
      n,
      o,
      a,
    ),
    c = Y(`span`),
    l = Y(`b`),
    u = Y(
      `button.kv-linje`, {
        type: `button`,
        'aria-expanded': !1,
        onclick: () => {
          ((f = !0), g());
        },
      },
      c,
      l,
    ),
    d = Y(`div.kv`, {
      hidden: !0
    }, s, u),
    f = !1,
    p = null,
    m = 0,
    h = () => {
      ((f = !1), g());
    };

  function g() {
    let e = f0();
    if ((J(d, e), !e)) _();
    else {
      if (e !== p) {
        ((p = e), tv(e) || ((f = !0), nv(e)));
        let r = e === `naa`;
        (q(t, r ? iv() : rv()),
          q(c, r ? iv() : rv()),
          q(
            n,
            r ?
            Q(`Alle er her nå. Bli med.`, `Everyone's here now. Jump in.`) :
            Q(
              `Alle spiller samtidig, så du møter ekte folk.`,
              `Everyone plays at the same time, so you fight real people.`,
            ),
          ),
          J(o, !r),
          J(l, !r),
          J(a, r));
      }
      if ((J(s, f), J(u, !f), e === `for`)) {
        let e = p0();
        (q(i, e), q(l, e), q(r, m0()));
      }
    }
  }

  function _() {
    (clearInterval(m), (m = 0));
  }
  return {
    el: d,
    show() {
      (_(), g(), f0() && (m = setInterval(g, 250)));
    },
    hide() {
      (_(), (f = !1));
    },
  };
};
var cv = `tilfeldig`;
var lv = {
    'orc-warrior': 0,
    'orc-shaman': 0,
    'undead-rogue': 0,
    'gnome-mage': 1,
    'human-paladin': 1
  };
var uv = {
    'orc-warrior': [`Gromtann`, `Urzog`, `Barsk`, `Krogar`, `Drenn`],
    'orc-shaman': [`Moruga`, `Urda`, `Sjagga`, `Thyra`, `Yrsk`],
    'undead-rogue': [`Skarn`, `Vissen`, `Gravik`, `Morkel`, `Askar`],
    'gnome-mage': [`Tindrik`, `Knirkel`, `Fitjof`, `Pinnfus`, `Gnistre`],
    'human-paladin': [`Aldrik`, `Hallvard`, `Brage`, `Edmund`, `Sigvart`],
  };
var dv = (e) => e[Math.floor(Math.random() * e.length)];
var fv = (e) => (e === cv ? Q(`Tilfeldig`, `Random`) : ad[e].name);
function pv(e, {
  onStart: t,
  onPreview: n,
  onResume: r,
  onQuit: i,
  onSettings: a
} = {}) {
  let o = hc(e, `meny`, {
      maxScale: 1.1,
      minWide: 1640
    }),
    s = tl(o),
    c = Z.get(`last`) ?? {},
    l = (e, t) => (ad[e] || e === cv ? e : t),
    u = {
      klass: ad[c.klass] ? c.klass : `orc-warrior`,
      size: [1, 2, 3].includes(c.size) ? c.size : 1,
      difficulty: id[c.difficulty] && (c.chosen || c.difficulty !== `normal`) ? c.difficulty : cc(),
      chosen: !!c.chosen,
      mates: [0, 1].map((e) => l(c.mates?.[e], cv)),
      foes: [0, 1, 2].map((e) => l(c.foes?.[e], cv)),
      arena: si().some((e) => e.id === c.arena) ? c.arena : cv,
    },
    d = null,
    f = () => !!d && (d.state.phase !== `av` || !!d.state.invited),
    p = () => (f() ? 1 : u.size),
    m = null,
    h,
    g = [],
    _ = null,
    v = null;
  o.el.hidden = !0;
  let y = (e) => {
      e ? (document.body.dataset.meny = `1`) : delete document.body.dataset.meny;
    },
    b = [],
    x = (e, t, n) => {
      let r = Y(`button.btn`, {
          type: `button`,
          text: e,
          onclick: () => {
            (s.hide(), ho(t));
          },
        }),
        i = n && Y(`span.m-naa`, {
          'aria-hidden': `true`
        });
      return (i && (r.append(i), S.push(() => q(i, n()))), b.push([r, t]), r);
    },
    S = [],
    C = (e, t = () => tu.nytt) => (S.push(() => e.classList.toggle(`m-ny`, t())), e),
    w = () => {
      for (let [e, t] of b) e.disabled = !ss(t);
    };

  function T() {
    let e = (e, t) => {
        let n = Y(`div.ik`);
        return (fc(n, e === cv ? sl(cv) : il(e)), Y(`div.rute` + (t ? `.liten` : ``), null, n));
      },
      t = rd.map((t) => {
        let n = ad[t],
          r = Y(
            `button.rad-valg`, {
              type: `button`,
              'data-tips': `venstre`,
              onclick: () => D(t)
            },
            e(t),
            Y(`div`, null, Y(`b`, {
              text: n.name
            }), Y(`small`, {
              text: n.race
            })),
          );
        return (s.bind(r, () => ({
          title: n.name,
          text: n.desc
        })), [t, r]);
      }),
      n = Y(`h1`),
      r = [1, 2, 3].map((e) => [
        e,
        Y(`button`, {
          type: `button`,
          text: Q(`${e} mot ${e}`, `${e}v${e}`),
          onclick: () => z(e)
        }),
      ]),
      i = null,
      a = (e) => {
        i && !i.el.contains(e.target) && !i.by.contains(e.target) && c();
      },
      c = () => {
        i &&
          (i.el.remove(),
            i.by.setAttribute(`aria-expanded`, !1),
            (i = null),
            removeEventListener(`pointerdown`, a, !0));
      },
      l = [cv, ...rd].map((e) => [e, fv(e)]),
      p = (e, t) =>
      e.slice(0, t).map((t, n) => ({
        opts: l,
        faces: !0,
        get: () => e[n],
        set: (t) => {
          e[n] = t;
        },
      }));

    function h(t, n, r, o, s) {
      let l = Y(`button.m-verdi`, {
          type: `button`,
          'aria-haspopup': `listbox`,
          'aria-expanded': !1
        }),
        u = Y(`span`),
        d = Y(`span.m-valg`, null, u, l);
      return (
        l.addEventListener(`click`, () => {
          if (i?.by === l) {
            c();
            return;
          }
          c();
          let t = r(),
            o = [],
            u = s?.(),
            d = Y(
              `div.m-liste.panel.` + n + (u ? `.med` : ``),
              null,
              u && Y(`p`, {
                text: u
              }),
              t.map((n) =>
                Y(
                  `div`, {
                    role: `listbox`
                  },
                  n.opts.map(([r, i]) => {
                    let a = Y(
                      `button.rad-valg`, {
                        type: `button`,
                        role: `option`,
                        onclick: () => {
                          (n.set(r), te(), E(), o.forEach((e) => e()), t.length === 1 && c());
                        },
                      },
                      n.faces && e(r, !0),
                      Y(`span`, {
                        text: i
                      }),
                    );
                    return (o.push(() => a.setAttribute(`aria-selected`, n.get() === r)), a);
                  }),
                ),
              ),
            );
          (o.forEach((e) => e()),
            l.setAttribute(`aria-expanded`, !0),
            L.append(d),
            (i = {
              el: d,
              by: l
            }),
            addEventListener(`pointerdown`, a, !0));
        }), {
          el: d,
          sync: () => {
            (q(u, (typeof t == `function` ? t() : t) + `: `), q(l, o()));
          },
        }
      );
    }
    let g = (e, t) => {
        let n = e.slice(0, t).map(fv);
        return new Set(n).size === 1 ? n[0] : n.join(`, `);
      },
      _ = h(
        Q(`Vanskelighet`, `Difficulty`),
        `v`,
        () => [{
          opts: Object.entries(id).map(([e, t]) => [e, t.name]),
          get: () => u.difficulty,
          set: (e) => {
            ((u.difficulty = e), (u.chosen = !0));
          },
        }, ],
        () => id[u.difficulty].name,
        () =>
        u.size === 1 && Q(`Lett og Normal følger deg litt.`, `Easy and Normal adapt to you a little.`),
      ),
      v = h(
        Q(`Lag`, `Team`),
        `v`,
        () => p(u.mates, u.size - 1),
        () => g(u.mates, u.size - 1),
      ),
      y = h(
        () => (u.size > 1 ? Q(`Motstandere`, `Opponents`) : Q(`Motstander`, `Opponent`)),
        `h`,
        () => p(u.foes, u.size),
        () => g(u.foes, u.size),
      ),
      b = si(),
      w =
      b.length > 1 &&
      h(
        `Arena`,
        `h`,
        () => [{
          opts: [
            [cv, fv(cv)], ...b.map((e) => [e.id, e.name])
          ],
          get: () => u.arena,
          set: (e) => {
            u.arena = e;
          },
        }, ],
        () => b.find((e) => e.id === u.arena)?.name ?? fv(cv),
      ),
      T = Y(`button.btn.stor`, {
        type: `button`,
        onclick: () => A(!0)
      }),
      O = Y(`span.m-tekst`),
      k = [0, 1].map(() =>
        Y(`button.m-verdi`, {
          type: `button`,
          onclick: (e) => e.currentTarget.run?.()
        }),
      ),
      M = Y(`div.m-under`, null, O, k),
      N = Y(`div.m-under`, null, _.el, v.el, y.el, w && w.el),
      P = d ?
      [
        Y(`button.btn.v`, {
          type: `button`,
          text: Q(`Spill på nett`, `Play online`),
          onclick: () => j(d.find),
        }),
        Y(`button.btn.h`, {
          type: `button`,
          text: Q(`Utfordre en venn`, `Challenge a friend`),
          onclick: () => j(d.challenge),
        }),
      ] :
      [];

    function F() {
      let e = f() ? d.menu() : null;
      (q(T, e ? e.go : Q(`Kjemp`, `Fight`)), (T.disabled = !!e?.busy), J(N, !e), J(M, !!e));
      for (let t of P) J(t, !e);
      ((ee.style.visibility = e ? `hidden` : ``),
        e &&
        (c(),
          q(O, e.text),
          [e.link, e.more].forEach((e, t) => {
            (J(k[t], !!e), e && (q(k[t], e[0]), (k[t].run = e[1])));
          })));
    }
    let I = d ? av(() => j(d.find)) : null,
      ee = Y(
        `div.faner`, {
          role: `group`,
          'aria-label': Q(`Lagstørrelse`, `Team size`)
        },
        r.map(([, e]) => e),
      );
    d?.on(() => {
      m === `start` && F();
    });
    let L = Y(`div.m-bunn`, null, n, ee, Y(`div.m-kjemp`, null, T, P), N, M),
      R = Y(
        `div.m-start`, {
          hidden: !0
        },
        Y(`img.m-logo`, {
          src: rs + `frames/logo.webp`,
          alt: `World of Claudecraft`
        }),
        Y(
          `div.m-klasser.panel`, {
            role: `group`,
            'aria-label': Q(`Velg klasse`, `Choose class`)
          },
          t.map(([, e]) => e),
        ),
        Y(
          `div.m-dorer.v`,
          null,
          x(Q(`Evnebok`, `Spellbook`), `evnebok`),
          x(Q(`Talenter`, `Talents`), `talenter`),
          C(x(Q(`Utstyr`, `Gear`), `utstyr`), al),
          x(Q(`Rangering`, `Ranked`), `rangering`, () => {
            let e = cu(u.klass);
            return e.n ? ps(e.rating).name : ``;
          }),
          x(Q(`Rivaler`, `Rivals`), `rivaler`, () => {
            let e = ic(dl.all.rivals ?? {}).length;
            return e ? Q(`${e} av ${tc.length}`, `${e} of ${tc.length}`) : ``;
          }),
          x(Q(`Øving`, `Training`), `oving`),
          d && C(x(Q(`Toppliste`, `Leaderboard`), `toppliste`, () => (tu.plass ? `#${tu.plass}` : ``))),
        ),
        Y(`button.m-sprak`, {
          type: `button`,
          text: Q(`English`, `Norsk`),
          'aria-label': Q(`Bytt språk til English`, `Switch language to Norsk`),
          onclick: () => cd(ld ? `nb` : `en`),
        }),
        Y(
          `div.m-dorer.h`,
          null,
          Y(`button.btn`, {
            type: `button`,
            text: Q(`Innstillinger`, `Settings`),
            onclick: () => ho(`innstillinger`),
          }),
        ),
        I?.el,
        L,
      );
    (o.el.prepend(R),
      R.addEventListener(`click`, (e) => {
        e.detail && R.contains(document.activeElement) && document.activeElement.blur();
      }));

    function te() {
      q(n, ad[u.klass].name);
      for (let [e, n] of t) n.setAttribute(`aria-pressed`, e === u.klass);
      for (let [e, t] of r) t.setAttribute(`aria-pressed`, e === u.size);
      (F(), (v.el.hidden = u.size === 1));
      for (let e of [_, v, y, w]) e && e.sync();
      for (let e of S) e();
    }

    function z(e) {
      (c(), (u.size = e), te(), E());
    }
    return (
      Z.on((e) => {
        if (e.startsWith(`gear`))
          for (let e of S) e();
      }),
      te(),
      d &&
      (fl(() => {
          for (let e of S) e();
        }),
        tu.navn && el()), {
        el: R,
        sync: te,
        kveld: I,
        closePopup: c,
        popupOpen: () => !!i,
        step: (e) => D(rd[(rd.indexOf(u.klass) + e + rd.length) % rd.length]),
        resize: (e) => {
          f() || z(Math.max(1, Math.min(3, u.size + e)));
        },
      }
    );
  }
  let E = () => Z.set(`last`, JSON.parse(JSON.stringify(u)));

  function D(e) {
    e !== u.klass &&
      rd.includes(e) &&
      ((u.klass = e), h?.closePopup(), h?.sync(), E(), m === `start` && n?.(e));
  }

  function O(e = null) {
    let t = k();
    if (!e) return t;
    let n = lv[u.klass],
      r = e.teams[n],
      i = e.teams[1 - n],
      a = (e) =>
      e
      .map((e) => e.klass)
      .sort()
      .join(),
      o = new Set(r.map((e) => e.name));
    if (r[0].klass !== u.klass || r.length !== p()) return t;
    let s = t.teams[1 - n];
    for (let e = 0; e < 30 && (a(s) === a(i) || s.some((e) => o.has(e.name))); e++) s = k().teams[1 - n];
    if (
      ((t.teams[n] = r),
        (t.teams[1 - n] = s.map((e, t) => (u.foes[t] === cv ? e : i[t]))),
        u.arena === cv)
    ) {
      let e = si().filter((e) => e.id !== v);
      e.length && (t.arena = dv(e).id);
    }
    return t;
  }

  function k() {
    let e = {
        0: new Set([u.klass]),
        1: new Set()
      },
      t = new Set(),
      n = (t, n) => {
        if (t !== cv) return t;
        let r = rd.filter((t) => !e[n].has(t)),
          i = n === 1 && lu() ? r.filter((e) => du.includes(e)) : [],
          a = dv(i.length ? i : r);
        return (e[n].add(a), a);
      },
      r = (e) => {
        let n = dv(uv[e].filter((e) => !t.has(e)));
        return (t.add(n), {
          klass: e,
          name: n,
          control: `bot`
        });
      },
      i = (t) => t.forEach((n) => n !== cv && e[t === a ? 0 : 1].add(n)),
      a = u.mates.slice(0, p() - 1),
      o = u.foes.slice(0, p());
    (i(a), i(o));
    let s = [{
        klass: u.klass,
        name: Q(`Du`, `You`),
        control: `player`
      }, ...a.map((e) => r(n(e, 0)))],
      c = o.map((e) => r(n(e, 1))),
      l = {
        seed: (Math.random() * 2 ** 31) | 0,
        difficulty: u.difficulty,
        again: () => O(l),
        follow: p() === 1 && (u.difficulty === `lett` || u.difficulty === `normal`),
        arena: u.arena,
        teams: lv[u.klass] === 0 ? [s, c] : [c, s],
      };
    return l;
  }

  function A(e = !1) {
    if ((E(), h?.closePopup(), nu(), !Z.get(`seenIntro`)))
      I(() => {
        (Z.set(`seenIntro`, !0), A());
      });
    else if (f()) {
      if (e || d.state.phase === `av`) {
        let e = d.menu().run;
        d.state.phase === `av` && !tu.spurt ? M(() => e?.()) : e?.();
      }
    } else N(O());
  }

  function j(e) {
    (E(), h?.closePopup(), nu());
    let t = () => (tu.spurt ? e() : M(e));
    Z.get(`seenIntro`) ?
      t() :
      I(() => {
        (Z.set(`seenIntro`, !0), t());
      });
  }

  function M(e) {
    let t = () => {
        ((tu.spurt = !0), i.close(), e());
      },
      n = ou({
        text: Q(`Fortsett`, `Continue`),
        done: t
      }),
      r = Y(`button.nt-av`, {
        type: `button`,
        text: Q(`Hopp over`, `Skip`),
        onclick: t
      }),
      i = P(
        Y(
          `div.v-venn.panel`,
          null,
          Y(
            `div.phode`,
            null,
            Y(`h2`, {
              text: Q(`Hva skal du hete?`, `What's your name?`)
            }),
            Y(`button.lukk`, {
              type: `button`,
              'aria-label': Q(`Lukk`, `Close`),
              onclick: () => i.close(),
            }),
          ),
          Y(`p`, {
            text: Q(
              `Motstanderen ser det, og det kommer på topplista.`,
              `Your opponent will see it, and it goes on the leaderboard.`,
            ),
          }),
          n.el,
          Y(`div.nv-hopp`, null, r),
        ),
      );
    return (n.focus(), i);
  }

  function N(e) {
    (s.hide(), h?.closePopup(), nu(), (_ = {
      arena: mi[e.arena],
      teams: e.teams
    }), t?.(e));
  }

  function P(e, {
    onClose: t,
    veil: n = !0
  } = {}) {
    let r = Y(`div.vindu`, {
        role: `dialog`,
        'aria-modal': !0
      }, n && Y(`div.slor`), e),
      i = {
        el: r,
        close() {
          g.includes(i) && ((g = g.filter((e) => e !== i)), s.hide(), r.remove(), t?.());
        },
      };
    return (
      o.el.insertBefore(r, s.box),
      g.push(i),
      (e.querySelector(`.btn`) ?? e.querySelector(`button`))?.focus({
        preventScroll: !0
      }),
      i
    );
  }
  let F = (e) => {
    let t = document.createElementNS(`http://www.w3.org/2000/svg`, `svg`);
    return (
      t.setAttribute(`viewBox`, `0 0 24 32`),
      t.setAttribute(`class`, `mus`),
      (t.innerHTML = `<path d="${e === `h` ? `M12 1.500A9.500 9.500 0 0 1 21.500 11v2H12Z` : `M12 1.500A9.500 9.500 0 0 0 2.500 11v2H12Z`}" fill="#f3c64b"/><path d="M12 1.500A9.500 9.500 0 0 1 21.500 11v10a9.500 9.500 0 0 1-19 0V11A9.500 9.500 0 0 1 12 1.500ZM2.500 13h19M12 1.500V13" fill="none" stroke="#efe9dc" stroke-width="1.500"/>`),
      t
    );
  };

  function I(e) {
    let t = (e) => Y(`kbd.kap`, {
        text: ed(nd(e))
      }),
      n = () => Y(`span.til`, {
        text: `–`
      }),
      r = (e, t, n) =>
      Y(
        `div.l-rad`,
        null,
        Y(`div.t`, null, e),
        Y(`div`, null, Y(`b`, {
          text: t
        }), Y(`p`, {
          text: n
        })),
      ),
      i = (e) => {
        let t = Y(`div.ik`);
        return (fc(t, es(e)), Y(`div.rute`, null, t));
      },
      a = (e) => {
        let n = ms(u.klass, e);
        return n >= 0 ? t(`ability` + (n + 1)) : ``;
      },
      o = nf[u.klass].find((e) => $[e].interrupt),
      s = Z.get(`input`) === `flate` || (Z.get(`input`) === `auto` && Z.get(`lastDevice`) === `flate`),
      c = P(
        Y(
          `div.v-laer.panel`,
          null,
          Y(`div.phode`, null, Y(`h2`, {
            text: Q(`Slik spiller du`, `How to play`)
          })),
          Y(
            `div.laer`,
            null,
            r(
              [t(`fwd`), t(`left`), t(`back`), t(`right`)],
              Q(`Gå`, `Move`),
              Q(`De fleste kast stanser hvis du går.`, `Most casts stop if you move.`),
            ),
            s ?
            r(
              [Y(`kbd.kap`, {
                text: Q(`To fingre`, `Two fingers`)
              })],
              Q(`Se deg rundt`, `Look around`),
              Z.get(`input`) === `flate` ?
              Q(`Dra for å se, knip for å zoome.`, `Drag to look, pinch to zoom.`) :
              Q(
                `Sidelengs for å se, opp og ned for å zoome.`,
                `Sideways to look, up and down to zoom.`,
              ),
            ) :
            r(
              [F(`h`), F(`v`)],
              Q(`Se deg rundt`, `Look around`),
              Q(
                `Høyre knapp styrer figuren, venstre ser bare rundt.`,
                `The right button steers, the left just looks around.`,
              ),
            ),
            r(
              [t(`nextTarget`)],
              Q(`Velg mål`, `Pick a target`),
              Q(`Du kan også klikke på fienden.`, `You can also click the enemy.`),
            ),
            r(
              [t(`ability1`), n(), t(`ability5`), t(`ability6`)],
              Q(`Bruk evnene`, `Use your abilities`),
              ls(u.difficulty) ?
              Q(
                `Tasten står på ikonet. Den som lyser blått, passer best nå.`,
                `The key is on the icon. The one glowing blue is the best one right now.`,
              ) :
              Q(
                `Tasten står på ikonet. Pek på det for å se hva evnen gjør.`,
                `The key is on the icon. Point at it to see what the ability does.`,
              ),
            ),
            o &&
            !_o(u.klass, o) &&
            r(
              [i(o), a(o)],
              Q(`Avbryt kast`, `Interrupt casts`),
              Q(`Slå til før den gule linja er full.`, `Strike before the yellow bar is full.`),
            ),
            !_o(u.klass, `brytfri`) &&
            r(
              [i(`brytfri`), a(`brytfri`)],
              Q(`Bryt fri`, `Break Free`),
              Q(
                `River deg løs når du er fanget. Spar den til det gjelder.`,
                `Gets you out when you are trapped. Save it for when it counts.`,
              ),
            ),
          ),
          Y(
            `div.v-bunn`,
            null,
            Y(`button.btn`, {
              type: `button`,
              text: e ? Q(`Jeg er klar`, `I'm ready`) : Q(`Lukk`, `Close`),
              onclick: () => {
                (c.close(), e?.());
              },
            }),
          ),
        ),
      );
    return c;
  }
  let ee = Object.entries({
      [di]: `laster`,
      lovegarden: `laster-lovegarden`
    }).map(([e, t]) => [
      e,
      Y(`img.l-bilde`, {
        src: `${rs}${t}.webp`,
        alt: ``,
        decoding: `sync`
      }),
    ]),
    L = Y(`i`),
    R = Y(`h1`),
    te = Y(`div.l-lag`),
    z = Y(`div.l-lin`, {
      role: `progressbar`,
      'aria-label': Q(`Laster`, `Loading`)
    }, L),
    B = Y(
      `div.m-last`, {
        hidden: !0
      },
      ee.map(([, e]) => e),
      R,
      te,
      z,
    );
  o.el.append(B);
  let ne = 0;

  function re(e, t, n) {
    n && ((_ = n), (v = n.arena?.id ?? v));
    for (let e of B.getAnimations()) e.cancel();
    if (B.hidden || n) {
      B.hidden && ((B.hidden = !1), (B.style.opacity = 1), (ne = 0));
      let e = _?.arena?.id ?? `stottannringen`;
      for (let [t, n] of ee) n.hidden = t !== e;
      if (((R.textContent = _?.arena?.name ?? ``), te.replaceChildren(), _)) {
        let e = (e, t) => {
          let n = Y(`div.ik` + (t ? `.snu` : ``));
          fc(n, e.portrait ?? il(e.klass));
          let r = Y(`span`, {
            text: e.name
          });
          return ((r.style.color = ul(e.klass)), Y(`div.l-plass`, null, Y(`div.rute`, null, n), r));
        };
        te.append(
          Y(
            `div.l-side`,
            null,
            _.teams[0].map((t) => e(t, !1)),
          ),
          Y(`div.l-mot`, {
            text: Q(`mot`, `vs`)
          }),
          Y(
            `div.l-side`,
            null,
            _.teams[1].map((t) => e(t, !0)),
          ),
        );
      }
    }
    ((o.el.hidden = !1),
      y(!0),
      (m = `last`),
      (e = Math.max(0, Math.min(1, e))) < ne ?
      (L.style.transition = `none`) :
      (L.style.transition = `transform .25s ease-out`),
      (ne = e),
      (L.style.transform = `scaleX(${e})`),
      z.setAttribute(`aria-valuenow`, Math.round(e * 100)),
      t && z.setAttribute(`aria-valuetext`, t));
  }
  let V = () => {
      B.hidden ||
        ((_ = null),
          B.animate([{
            opacity: 1
          }, {
            opacity: 0
          }], {
            duration: 120
          })
          .finished.then(() => {
            m !== `last` && ((B.hidden = !0), m === null && (o.el.hidden = !0));
          })
          .catch(() => {}));
    },
    ie = () => {
      for (let e of [...g])((g = g.filter((t) => t !== e)), e.el.remove());
      s.hide();
    },
    H = {
      choose: D,
      challenge: function(e) {
        ie();
        let t = Y(`input`, {
            type: `text`,
            readonly: !0,
            value: e,
            'aria-label': Q(`Lenke til vennen din`, `Link for your friend`),
            onfocus: (e) => e.target.select(),
          }),
          n = Y(`span`),
          r = Y(`button.btn`, {
            type: `button`,
            text: Q(`Kopier lenka`, `Copy link`),
            onclick: async () => {
              (await d.copy(e)) ? q(r, Q(`Kopiert`, `Copied`)): t.focus();
            },
          }),
          i = () => {
            if (!o.el.isConnected) {
              a();
              return;
            }
            let e = d.menu();
            (q(n, e.text), d.state.phase === `av` && o.close());
          },
          a = d.on(i),
          o = P(
            Y(
              `div.v-venn.panel`,
              null,
              Y(
                `div.phode`,
                null,
                Y(`h2`, {
                  text: Q(`Utfordre en venn`, `Challenge a friend`)
                }),
                Y(`button.lukk`, {
                  type: `button`,
                  'aria-label': Q(`Lukk`, `Close`),
                  onclick: () => o.close(),
                }),
              ),
              Y(`p`, {
                text: Q(
                  `Send lenka til den du vil møte. Kampen starter når dere begge er inne.`,
                  `Send this link to whoever you want to fight. The match starts once you're both in.`,
                ),
              }),
              Y(`div.v-lenke`, null, t, r),
              Y(
                `div.v-status`,
                null,
                n,
                Y(`button.nt-av`, {
                  type: `button`,
                  text: Q(`Kjemp mot datastyrt imens`, `Fight the computer meanwhile`),
                  onclick: () => d.meanwhile(),
                }),
              ),
            ), {
              onClose: a
            },
          );
        i();
      },
      get klass() {
        return u.klass;
      },
      get online() {
        return f();
      },
      setOnline(e) {
        ((d = e), _0());
      },
      fight() {
        N(O());
      },
      setLevel(e) {
        id[e] && ((u.difficulty = e), (u.chosen = !0), h?.sync(), E());
      },
      show() {
        (ie(),
          (h ??= T()).sync(),
          (m = `start`),
          (o.el.hidden = !1),
          (h.el.hidden = !1),
          y(!0),
          w(),
          V(),
          h.kveld?.show(),
          n?.(u.klass));
      },
      hide() {
        ie();
        let e = !B.hidden;
        ((m = null), h && ((h.el.hidden = !0), h.kveld?.hide()), y(!1), e ? V() : (o.el.hidden = !0));
      },
      loading(e, t, n) {
        (h && (h.el.hidden = !0), ie(), re(e, t, n));
      },
      pause() {
        (ie(), (m = `pause`), (o.el.hidden = !1), y(!0), h && (h.el.hidden = !0));
        let e = () => {
          (H.hide(), r?.());
        };
        (P(
            Y(
              `div.v-pause.panel`,
              null,
              Y(`div.phode`, null, Y(`h2`, {
                text: Q(`Pause`, `Paused`)
              })),
              Y(`button.btn`, {
                text: Q(`Fortsett`, `Resume`),
                onclick: e
              }),
              Y(`button.btn`, {
                text: Q(`Innstillinger`, `Settings`),
                onclick: () => ho(`innstillinger`),
              }),
              Y(`button.btn`, {
                text: Q(`Slik spiller du`, `How to play`),
                onclick: () => I()
              }),
              Y(`button.btn`, {
                text: Q(`Gi opp kampen`, `Forfeit match`),
                onclick: () => {
                  (H.hide(), i?.());
                },
              }),
            ),
          ),
          (H.resume = e));
      },
      settings: () => ho(`innstillinger`),
      intro: () => I(),
      play: N,
      config: O,
      get screen() {
        return m;
      },
      destroy() {
        (removeEventListener(`keydown`, ae, !0), y(!1), o.destroy());
      },
    };

  function ae(e) {
    if (!o.el.hidden && m && !(m === `last` || au())) {
      if (e.code === `Escape`)
        (e.preventDefault(),
          e.stopImmediatePropagation(),
          g.length > 1 || (g.length && m === `start`) ?
          g.at(-1).close() :
          m === `pause` ?
          H.resume() :
          h?.popupOpen() && h.closePopup());
      else if (m === `start` && !g.length) {
        let t = {
          ArrowUp: () => h.step(-1),
          ArrowDown: () => h.step(1),
          ArrowLeft: () => h.resize(-1),
          ArrowRight: () => h.resize(1),
        } [e.code];
        t
          ?
          (e.preventDefault(), t()) :
          e.code === `Enter` && !document.activeElement?.closest?.(`.meny`) && A();
      }
    }
  }
  return (addEventListener(`keydown`, ae, !0), nl(rd), H);
};
export { pv };

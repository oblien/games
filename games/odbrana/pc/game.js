// The sound engine reads WAV data URLs. Keep the original audio in editable files.
const localSoundEffects = await Promise.all(
  [
    './audio/wav-01.wav',
    './audio/wav-02.wav',
    './audio/wav-03.wav',
    './audio/wav-04.wav',
    './audio/wav-05.wav',
    './audio/wav-06.wav',
    './audio/wav-07.wav',
    './audio/wav-08.wav',
    './audio/wav-09.wav',
    './audio/wav-10.wav',
    './audio/wav-11.wav',
    './audio/wav-12.wav',
    './audio/wav-13.wav',
    './audio/wav-14.wav',
    './audio/wav-15.wav',
  ].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }),
);
(() => {
  var m0 = Object.defineProperty;
  var C = (e, t, a) => () => {
    if (a) throw a[0];
    try {
      return (e && (t = e((e = 0))), t);
    } catch (d) {
      throw ((a = [d]), d);
    }
  };
  var $0 = (e, t) => {
    for (var a in t) m0(e, a, { get: t[a], enumerable: !0 });
  };
  var ot,
    Ka,
    zi,
    ia,
    Te,
    Ga = C(() => {
      'use strict';
      ((ot = window.highlands),
        (Ka = (typeof __DIORAMA__ < 'u' && __DIORAMA__ ? 'pc1876.3d.' : 'pc1876.') + 'odbrana.full.'),
        (zi = ot?.boot()),
        (ia = zi?.mirror ?? Object.create(null)));
      try {
        if (!ot)
          for (let e = 0; e < localStorage.length; e++) {
            let t = localStorage.key(e);
            t?.startsWith(Ka) && (ia[t.slice(Ka.length)] = localStorage.getItem(t));
          }
      } catch {}
      ia['1876.language'] ||
        (ia['1876.language'] = JSON.stringify(
          /^(cnr|sr|bs|hr)(-|$)/.test(navigator.language) ? 'cnr' : 'en',
        ));
      window.game1876 = { mirror: ia, namespace: Ka };
      window.Native1876 = {
        postMessage(e) {
          let { key: t, value: a, type: d } = JSON.parse(e);
          d === 'save'
            ? ot
              ? ot.put(t, a)
              : localStorage.setItem(Ka + t, a)
            : d === 'exit'
              ? ot?.setWindow('quit')
              : d === 'reload' && (ot ? ot.setWindow('reload') : location.reload());
        },
      };
      document.documentElement.classList.add('pc', 'odbrana', 'edition');
      ot?.notice((e) => window.dispatchEvent(new CustomEvent('pc-alert', { detail: e })));
      Te = zi ?? { connected: !1, cloud: !1, workshop: !1, store: !1, mirror: ia };
    });
  function c0() {
    try {
      return JSON.parse(window.Native1876?.initialState?.() ?? '{}');
    } catch {
      return {};
    }
  }
  function He(e, t) {
    try {
      return (
        JSON.parse(ra.get(e) ?? Fd?.[e] ?? (qe.namespace ? null : localStorage.getItem(e)) ?? 'null') ??
        t
      );
    } catch {
      return t;
    }
  }
  function be(e, t) {
    let a = JSON.stringify(t);
    if (a === void 0) return !1;
    let d = !1;
    if (wa && Fd)
      try {
        (wa.postMessage(JSON.stringify({ type: 'save', value: a, key: e })), (Fd[e] = a), (d = !0));
      } catch {}
    if (d && qe.namespace) return (ra.delete(e), !0);
    try {
      return (localStorage.setItem((qe.namespace ?? '') + e, a), ra.delete(e), !0);
    } catch {
      return d
        ? (ra.delete(e), !0)
        : (ra.set(e, a),
          xi && ((xi = !1), window.dispatchEvent(new Event('mountain-storage-error'))),
          !1);
    }
  }
  function u0(e) {
    return (
      Array.isArray(e) &&
      e.length === 4 &&
      e.every((t) => typeof t == 'number' && Number.isFinite(t) && t >= 0)
    );
  }
  function p0(e, t = '') {
    wa?.postMessage(JSON.stringify({ type: e, value: t }));
  }
  var qe,
    Fd,
    ra,
    wa,
    xi,
    f0,
    Pe,
    m,
    I1,
    j1,
    E,
    ie,
    g1,
    E1,
    k1,
    Z1,
    Oi,
    P0,
    Na,
    _i,
    lt = C(() => {
      'use strict';
      ((qe = window.game1876 ?? c0()),
        (Fd = qe.mirror),
        (ra = new Map()),
        (wa = window.Native1876 ?? window.webkit?.messageHandlers?.native1876));
      xi = !0;
      ((f0 = He('1876.language', 'cnr')), (Pe = f0 === 'en'), (m = (e, t) => (Pe ? t : e)));
      ((I1 = u0(qe.safeArea) ? qe.safeArea : void 0),
        (j1 = He('1876.cameraSpace', !1) === !0),
        (E = (e) => e[Pe ? 1 : 0]),
        (ie = (e) =>
          e
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;')),
        (g1 = new Set(qe.owned ?? [])),
        (E1 = qe.store === !0),
        (k1 = qe.service?.replace(/\/$/, '') ?? ''),
        (Z1 = He('1876.haptic', !0)));
      ((Oi = !1),
        (P0 = () => '1876.view:' + _i),
        (Na = (e = 'menu') => {
          if (Oi) return;
          let t = Pe ? 'cnr' : 'en';
          be('1876.language', t) &&
            ((Oi = !0),
            window.dispatchEvent(new Event('mountain-suspend')),
            _i && be(P0(), { target: t, view: e, at: Date.now() }),
            wa ? p0('reload') : location.reload());
        }));
    });
  function T0() {
    let e = He(ar, {});
    if (er) {
      let a = new Set(Object.values(e));
      for (let d of xe.slice(-6))
        if (!(d in e)) {
          let i = [d, ...'UIOTYGBNZXCV'.split('').map((r) => 'Key' + r)].find((r) => !a.has(r));
          i && ((e[d] = i), a.add(i));
        }
    }
    let t = xe.map((a) => e[a]);
    return t.some((a) => typeof a != 'string' || !Wa(a)) || new Set(t).size !== xe.length
      ? tr()
      : Object.fromEntries(xe.map((a) => [a, e[a]]));
  }
  function sr() {
    ((wd = dr()), be(ar, Ce));
    for (let e of document.querySelectorAll('kbd[data-legend]')) e.textContent = Et(e.dataset.legend);
  }
  function nr(e, t) {
    if (!xe.includes(e) || !Wa(t)) return !1;
    let a = wd.get(t);
    return (a === e || (a && (Ce[a] = Ce[e]), (Ce[e] = t), sr()), !0);
  }
  function or() {
    ((Ce = tr()), sr());
  }
  var M0,
    Gd,
    er,
    xe,
    B0,
    Yd,
    Wa,
    tr,
    ar,
    Ce,
    dr,
    wd,
    ir,
    Kd,
    Et,
    rr,
    ya = C(() => {
      'use strict';
      lt();
      ((M0 = ['KeyF', 'Brzina', 'Game speed']),
        (Gd = [
          ['Space', 'Pozovi talas', 'Call wave'],
          ['KeyP', 'Taktička pauza', 'Tactical pause'],
          M0,
          ['KeyH', 'Premjesti junaka', 'Move hero'],
          ['KeyQ', 'Moć junaka', 'Hero ability'],
          ['KeyW', 'Pojačanje', 'Recruits'],
          ['KeyE', 'Odron', 'Rockfall'],
          ['KeyU', 'Unaprijedi', 'Upgrade'],
          ['KeyT', 'Izaberi cilj', 'Target priority'],
          ['KeyR', 'Zborno mjesto', 'Rally point'],
          ['KeyX', 'Prodaj', 'Sell'],
        ]),
        (er = typeof __DIORAMA__ < 'u' && __DIORAMA__ && !1));
      if (er)
        for (let [e, t] of [
          ['KeyJ', 'KeyK', 'KeyL'],
          ['Comma', 'Period', 'Slash'],
        ].entries()) {
          let a = e + 1 + ' · ';
          Gd.push(
            [t[0], a + 'Udarac', a + 'Strike'],
            [t[1], a + 'Pariranje', a + 'Parry'],
            [t[2], a + 'Oružje', a + 'Weapon'],
          );
        }
      ((xe = Gd.map(([e]) => e)),
        (B0 = Object.fromEntries(xe.map((e) => [e, e]))),
        (Yd = {
          Space: 'Space',
          ArrowUp: '↑',
          ArrowDown: '↓',
          ArrowLeft: '←',
          ArrowRight: '→',
          ShiftRight: 'R Shift',
          Enter: 'Enter',
          Comma: ',',
          Period: '.',
          Slash: '/',
        }),
        (Wa = (e) => /^(Key[A-Z]|Space)$/.test(e) || xe.includes(e)),
        (tr = () => ({ ...B0 })),
        (ar = 'pc.shortcuts'));
      ((Ce = T0()),
        (dr = () => new Map(Object.entries(Ce).map(([e, t]) => [t, e]))),
        (wd = dr()),
        (ir = (e) => wd.get(e) ?? (xe.includes(e) ? '' : e)),
        (Kd = (e) => Yd[Ce[e] ?? e] ?? (Ce[e] ?? e).replace(/^Key/, '')),
        (Et = (e) =>
          e.replace(/\b(WASD|Space|Razmak|R Shift|Enter|[A-Z])\b|[↑←↓→]/gu, (t) => {
            if (t === 'WASD') {
              let d = [...t].map((i) => Kd('Key' + i));
              return d.join(d.some((i) => i.length > 1) ? ' ' : '');
            }
            let a = t === 'Razmak' ? 'Space' : (Object.keys(Yd).find((d) => Yd[d] === t) ?? 'Key' + t);
            return xe.includes(a) && Ce[a] !== a ? Kd(a) : t;
          })),
        (rr = () =>
          Gd.map(([e, t, a]) => ({ code: e, name: m(t, a), cap: Kd(e), changed: Ce[e] !== e }))));
    });
  function F(e) {
    let t = () => {
      e = (e + 1831565813) | 0;
      let a = Math.imul(e ^ (e >>> 15), e | 1);
      return ((a ^= a + Math.imul(a ^ (a >>> 7), a | 61)), ((a ^ (a >>> 14)) >>> 0) / 4294967296);
    };
    return ((t.state = () => e), t);
  }
  var ne,
    I,
    j,
    z,
    Oe,
    y = C(() => {
      'use strict';
      ((ne = Math.PI * 2),
        (I = (e, t = 0, a = 1) => Math.min(a, Math.max(t, e))),
        (j = (e, t, a) => e + (t - e) * a),
        (z = (e) => ((e = I(e)), e * e * (3 - 2 * e))),
        (Oe = (e, t) => ((e % t) + t) % t));
    });
  function sa(e, t, a, d, i, r, s = !1) {
    let o = Oe(r * 2.2, Math.PI * 2),
      n = Math.abs(d);
    (e.save(), e.translate(t, a), d < 0 && e.scale(-1, 1));
    let h = (f, M) => {
      let u = f * 7.6 - o + M * 1.5,
        P = Math.sin(u) * 0.095 + Math.cos(u * 2 - 0.65) * 0.037;
      return [
        n * (f + f * (0.065 * Math.sin(u - 0.9) + 0.077 * (1 - M))),
        i * (M + f * (P + (s ? -0.67 : -0.14)) + (0.48 - M) * Math.sin(u + 1) * f * 0.13),
      ];
    };
    function l(f, M, u = 5) {
      ((e.fillStyle = f), e.beginPath());
      for (let P = 0; P < M.length; P++) {
        let H = M[P],
          A = M[(P + 1) % M.length];
        for (let b = 0; b < u; b++) {
          let R = b / u,
            N = 1 - R,
            [g, te] = h(H[0] * N + A[0] * R, H[1] * N + A[1] * R);
          !b && !P ? e.moveTo(g, te) : e.lineTo(g, te);
        }
      }
      (e.closePath(), e.fill());
    }
    let L = (f, M, u, P, H, A = 12) =>
        l(
          H,
          [
            [f, M],
            [u, M],
            [u, P],
            [f, P],
          ],
          A,
        ),
      c = '#c22418',
      p = '#ffebbf';
    (L(0, 0, 1, 1, c, 26),
      L(0.014, 0.018, 0.98, 0.98, p, 26),
      L(0.072, 0.085, 0.921, 0.913, c, 26),
      l('#ed4220', [
        [0.074, 0.092],
        [0.91, 0.092],
        [0.66, 0.12],
        [0.43, 0.13],
        [0.56, 0.14],
        [0.074, 0.19],
      ]),
      l('#a61b18', [
        [0.065, 0.86],
        [0.41, 0.82],
        [0.21, 0.81],
        [0.86, 0.76],
        [0.93, 0.83],
        [0.93, 0.91],
        [0.08, 0.92],
      ]),
      l(p, [
        [0.418, 0.18],
        [0.582, 0.18],
        [0.548, 0.33],
        [0.54, 0.437],
        [0.611, 0.422],
        [0.722, 0.375],
        [0.722, 0.625],
        [0.611, 0.578],
        [0.54, 0.563],
        [0.548, 0.67],
        [0.582, 0.82],
        [0.418, 0.82],
        [0.452, 0.67],
        [0.46, 0.563],
        [0.39, 0.578],
        [0.278, 0.625],
        [0.278, 0.375],
        [0.39, 0.422],
        [0.46, 0.437],
        [0.452, 0.33],
      ]));
    for (let f of [0.459, 0.486, 0.53]) L(f, 0.46, f + 0.012, 0.54, '#a02a1f', 2);
    (L(0.459, 0.49, 0.487, 0.505, '#a02a1f', 2),
      L(0.513, 0.526, 0.524, 0.54, '#a02a1f', 1),
      L(0.523, 0.46, 0.55, 0.47, '#a02a1f', 2),
      L(0.523, 0.53, 0.55, 0.54, '#a02a1f', 2));
    let $ = s ? 64 : 14;
    for (let f = 0; f < $; f++) {
      let M = f / $,
        u = Math.sin(M * 7.6 - o + 0.3);
      e.globalAlpha = 0.02 + 0.44 * u * u;
      let P = M + 0.052 * Math.cos(o);
      l(
        u > 0 ? '#541423' : '#ff7930',
        [
          [Math.min(1, Math.max(0, P)), 0],
          [Math.min(1, Math.max(0, P + 1.06 / $)), 0],
          [Math.min(1, M + 1.06 / $), 1],
          [M, 1],
        ],
        3,
      );
    }
    ((e.globalAlpha = 0.42),
      l('#6d1320', [
        [0, 0],
        [0.27, 0.33],
        [0.08, 0.08],
        [0.29, 0.2],
        [0.02, 0.04],
      ]),
      l('#68121c', [
        [0, 1],
        [0.44, 0.59],
        [0.15, 0.761],
        [0.59, 0.38],
        [0.09, 0.65],
        [0, 0.73],
      ]),
      l('#741920', [
        [0.15, 0.99],
        [0.43, 0.79],
        [0.6, 0.77],
        [0.37, 0.84],
      ]),
      e.restore());
  }
  var za = C(() => {
    'use strict';
    y();
  });
  function Pt(e, t, a = 1) {
    let d = document.createElement('canvas');
    ((d.width = Math.ceil(e * a)), (d.height = Math.ceil(t * a)));
    let i = d.getContext('2d');
    return (i.scale(a, a), i);
  }
  function B(e, t, a, d = !0) {
    (e.beginPath(), e.moveTo(a[0], a[1]));
    for (let i = 2; i < a.length; i += 2) e.lineTo(a[i], a[i + 1]);
    d ? ((e.fillStyle = t), e.fill()) : ((e.strokeStyle = t), e.stroke());
  }
  function J(e, t, a, d, i, r, s = 0) {
    ((e.fillStyle = t),
      e.beginPath(),
      e.ellipse(a, d, Math.max(0, i), Math.max(0, r), s, 0, ne),
      e.fill());
  }
  function _e(e, t, a, d) {
    let i = e.createLinearGradient(0, t, 0, a);
    return (d.forEach((r, s) => i.addColorStop(s / (d.length - 1), r)), i);
  }
  function na(e, t, a, d, i, r = 0.3) {
    let s = F(i);
    ((e.fillStyle = _e(e, 0, a, d)), e.fillRect(0, 0, t, a), e.save());
    for (let o = 0; o < 25; o++) {
      let n = (s() * 1.2 - 0.1) * t,
        h = (s() * 0.64 - 0.04) * a,
        l = (0.08 + s() * 0.24) * t,
        L = l * (0.025 + 0.13 * s()),
        c = s() < 0.35 ? '#9c6951' : '#fff6d0';
      for (let p = 0; p < 22; p++) {
        let $ = s() * 2 - 1,
          f = n + $ * l,
          M = h - L * (1 - $ * $) * s() - 6 * $,
          u = (0.15 + s() * 0.8) * l;
        ((e.globalAlpha = r * (0.02 + 0.21 * s())),
          B(e, c, [
            f - u,
            M + 6,
            f - u * 0.45,
            M,
            f,
            M - s() * L * 0.7,
            f + u,
            M - 4,
            f + u * 0.1,
            M + s() * 5,
          ]));
      }
    }
    e.restore();
  }
  function oa(e, t, a, d, i, r) {
    let s = e.createRadialGradient(t, a, 0, t, a, 2.25 * d);
    (s.addColorStop(0, r),
      s.addColorStop(1, r.slice(0, 7) + '00'),
      (e.fillStyle = s),
      e.fillRect(t - 2.25 * d, a - 2.25 * d, d * 4.5, d * 4.5),
      J(e, i, t, a, d, d));
  }
  function ue(e, t, a, d, i, r, s) {
    let o = d * (r() - 0.5) * 0.17;
    B(e, i, [t - 0.024 * d, a, t + o, a - d, t + 0.03 * d, a]);
    for (let n = 0; n < 8; n++) {
      let h = n / 10,
        l = t + o * (1 - h),
        L = a - d + d * h,
        c = (0.07 + 0.23 * h) * d * (0.66 + r() * 0.45),
        p = c * (0.69 + 0.52 * r());
      (B(e, i, [
        l,
        L,
        l - c * 0.65,
        L + d * 0.14,
        l - c * 0.46,
        L + d * 0.13,
        l - c,
        L + d * 0.2,
        l - c * 0.45,
        L + d * 0.18,
        l - c * 0.64,
        L + d * 0.23,
        l,
        L + d * 0.19,
        l + p,
        L + d * 0.215,
        l + p * 0.75,
        L + d * 0.156,
        l + p * 0.88,
        L + d * 0.174,
      ]),
        s &&
          B(e, s, [
            l,
            L + 0.025 * d,
            l - c,
            L + 0.2 * d,
            l - c * 0.4,
            L + 0.14 * d,
            l - c * 0.5,
            L + 0.174 * d,
            l - c * 0.02,
            L + 0.136 * d,
          ]));
    }
  }
  function Ve(e, t, a, d, i, r, s) {
    let o = t + d * (0.12 + s() * 0.3),
      n = t + d * (0.46 + s() * 0.35);
    (B(e, r[0], [
      t,
      a,
      o,
      a - i * 0.86,
      n,
      a - i,
      t + d * 0.93,
      a - i * 0.61,
      t + d,
      a,
      t + d * 0.52,
      a + i * 0.1,
    ]),
      B(e, r[1], [
        t,
        a,
        o,
        a - i * 0.87,
        n,
        a - i,
        t + d * 0.35,
        a - i * 0.4,
        t + d * 0.4,
        a - i * 0.42,
        t + d * 0.24,
        a - i * 0.15,
        t + d * 0.13,
        a - i * 0.19,
      ]),
      B(e, r[2], [
        o,
        a - i * 0.86,
        n,
        a - i,
        t + d * 0.93,
        a - i * 0.61,
        n - d * 0.07,
        a - i * 0.76,
        t + d * 0.27,
        a - i * 0.65,
      ]),
      B(e, r[2], [t + d * 0.39, a - i * 0.19, n, a - i * 0.72, t + d * 0.51, a - i * 0.38]));
  }
  function Xe(e, t, a) {
    let d = F(a),
      i = [e[0]],
      r = ([s, o], [n, h], l) => {
        if (n - s < 4) {
          i.push([n, h]);
          return;
        }
        let L = 0.4 + d() * 0.2,
          c = [j(s, n, L), j(o, h, L) + (d() - 0.5) * l];
        (r([s, o], c, l * 0.61), r(c, [n, h], l * 0.61));
      };
    for (let s = 1; s < e.length; s++) r(e[s - 1], e[s], t);
    return i;
  }
  function Mt(e, t) {
    let a = 0,
      d = e.length - 1;
    for (; d - a > 1;) {
      let n = (a + d) >> 1;
      e[n][0] <= t ? (a = n) : (d = n);
    }
    let [i, r] = e[a],
      [s, o] = e[d];
    return j(r, o, I((t - i) / (s - i)));
  }
  function ht(e, t, a, d, i, r = 1) {
    let [s, o, n, h] = d,
      l = F(i),
      L = t.at(-1)[0];
    (e.save(), e.beginPath(), e.moveTo(t[0][0], a));
    for (let [c, p] of t) e.lineTo(c, p);
    (e.lineTo(L, a), e.closePath(), (e.fillStyle = s), e.fill(), e.clip());
    for (let c = 0; c < t.length - 2; c += 3) {
      let [p, $] = t[c],
        f = Math.min(t.length - 1, c + 3 + ((l() * 22) | 0)),
        M = (t[f][0] - p) * (0.68 + l() * 2) * r,
        u = t[f][1] > $ ? 1 : -1,
        P = p + M * u,
        H = t.slice(c, f + 1).flat(),
        A = [
          P + 6,
          $ + M * 0.51,
          P + M * 0.25,
          $ + M * 0.81,
          P,
          $ + M,
          p + M * u * 0.48,
          $ + M * 0.5,
          p + M * u * 0.32,
          $ + M * 0.45,
        ];
      ((e.globalAlpha = 0.17 + l() * 0.58), B(e, u > 0 ? n : o, [...H, ...A]));
      let b = u > 0 && l() < 0.78 ? s : h;
      for (let R = 0; R < 5; R++) {
        let N = j(p, t[f][0], l()),
          g = Mt(t, N) + l() * M * 0.33,
          te = M * (0.15 + l() * 0.49),
          ze = te * (u * 0.68 + (l() - 0.5) * 0.82);
        B(e, b, [
          N,
          g,
          N + 1.6 + l() * te * 0.18,
          g + te * 0.1,
          N + ze * 0.48,
          g + te * 0.54,
          N + ze * 0.6,
          g + te * 0.56,
          N + ze,
          g + te,
          N + ze * 0.22,
          g + te * 0.42,
          N + ze * 0.27,
          g + te * 0.39,
        ]);
      }
    }
    e.globalAlpha = 0.7;
    for (let c = 1; c < t.length; c += 2) {
      let [p, $] = t[c],
        [f, M] = t[c - 1];
      M > $ && B(e, h, [f, M, p, $, p - 2, $ + 2, p - 2 - l() * 8, $ + l() * 9]);
    }
    e.restore();
  }
  function pt(e, t, a, d, i) {
    let r = i ? '#75645b' : '#ffe1aa',
      s = i ? '#323941' : '#ac7962',
      o = i ? '#4a363c' : '#a14228',
      n = i ? '#15202c' : '#343944';
    (e.save(), e.translate(t, a), e.scale(d, d));
    let h = 27;
    (B(e, s, [0, 0, 0, -h, 22, -h + 1, 22, 0]),
      B(e, r, [-20, -1, -20, -h, -10, -h - 14, 1, -h, 1, 0]),
      B(e, o, [-11, -h - 15, 12, -h - 14, 26, -h + 2, 2, -h + 2]),
      B(e, n, [
        -23,
        -h + 3,
        -11,
        -h - 16,
        3,
        -h + 2,
        25,
        -h + 2,
        22,
        -h + 4,
        1,
        -h + 3,
        -11,
        -h - 11,
        -20,
        -h + 3,
      ]),
      (e.fillStyle = n),
      e.fillRect(-14, -14, 7, 14),
      e.fillRect(-13, -h + 3, 5, 6),
      e.fillRect(5, -h + 6, 4, 7),
      e.fillRect(14, -h + 6, 4, 7),
      i && ((e.fillStyle = '#ffae4d'), e.fillRect(5, -h + 6, 3, 5), e.fillRect(-12, -h + 4, 3, 4)),
      e.restore());
  }
  function Nd(e, t, a) {
    let d = '#ffdfa3',
      i = '#be885a',
      r = '#493a38',
      s = '#e7b778';
    (e.save(),
      e.translate(t, a),
      J(e, i, 49, -12, 11, 15),
      B(e, r, [40, -20, 51, -29, 61, -20]),
      B(e, i, [0, 0, 0, -33, 48, -36, 49, -6]),
      B(e, d, [-33, 0, -33, -34, -16, -51, 2, -34, 2, 0]),
      B(e, r, [-36, -31, -16, -55, 35, -54, 52, -34, 1, -32, -16, -49]),
      B(e, '#9c4931', [-13, -52, 34, -53, 50, -35, 3, -35]),
      B(e, d, [-25, -46, -25, -66, -16, -75, -7, -66, -7, -46]),
      B(e, r, [-28, -65, -16, -78, -4, -65, -9, -65, -16, -73, -24, -65]),
      (e.fillStyle = r),
      e.fillRect(-17, -85, 2, 10),
      e.fillRect(-20, -82, 8, 1.7),
      e.fillRect(-21, -61, 10, 11),
      J(e, r, -16, -61, 5, 6),
      B(e, s, [-20, -52, -18, -60, -14, -60, -12, -52]),
      (e.fillStyle = i),
      e.fillRect(-27, -48, 22, 2),
      (e.fillStyle = r),
      e.fillRect(-21, -14, 10, 14),
      e.fillRect(20, -28, 3.5, 13),
      e.fillRect(53, -17, 2, 6),
      J(e, i, -16, -32, 5.8, 5.8),
      J(e, d, -16, -32, 3.9, 3.9),
      J(e, i, -16, -32, 2.5, 2.5),
      (e.fillStyle = s));
    for (let o = 0; o < 6; o++) e.fillRect(o % 2 === 0 ? -33 : -5, -8 - o * 4, 6, 1.6);
    e.restore();
  }
  function la(e, t, a, d, i) {
    let r = F(424);
    (e.save(), e.translate(t, a), e.scale(d, d));
    let s = i ? '#1a2a33' : '#364541',
      o = i ? '#2a3b43' : '#757047';
    for (let n = 0; n < 16; n++) {
      let h = r() * 262 - 131;
      ue(e, h, 0.28 * Math.abs(h), 28 + r() * 38, s, r, o);
    }
    i ? pt(e, 20, -17, 1.12, !0) : Nd(e, 23, -11);
    for (let n = 0; n < 8; n++) {
      let h = n * 29 - 93;
      pt(e, h, Math.abs(h) * 0.27 + 3, 0.57 + r() * 0.35, i);
    }
    for (let n = 0; n < 44; n++) {
      let h = r() * 255 - 122;
      J(e, s, h, Math.abs(h) * 0.22 + 10, 8 + r() * 17, 4 + r() * 13);
    }
    for (let n = 0; n < 6; n++) {
      let h = n * 39 - 134;
      pt(e, h, Math.abs(h) * 0.16 + 31, 0.66 + r() * 0.38, i);
    }
    for (let n = 0; n < 38; n++) {
      let h = r() * 288 - 133;
      J(e, s, h, Math.abs(h) * 0.14 + 29, 9 + r() * 17, 5 + r() * 12);
    }
    e.restore();
  }
  function Wd(e, t, a, d, i, r) {
    let s = F(55);
    for (let o = 0; o < 7; o++) {
      let n = o * 0.14,
        h = i * (1.5 + s() * 0.85) + o * 3.1,
        l = Math.sin(h) * 0.48 - 0.22;
      (e.save(),
        e.translate(t - n * d * 145, a + d * (n * 40 + s() * 18 + 3 * Math.sin(h * 0.61))),
        e.scale(d * (1 - n * 0.42), d * (1 - n * 0.42)),
        (e.fillStyle = r),
        e.beginPath(),
        e.moveTo(-12, 6 * l),
        e.quadraticCurveTo(-4, 8 * l - 3, 0, 0),
        e.quadraticCurveTo(4, 8 * l - 4, 13, 8 * l - 1),
        e.quadraticCurveTo(5, 7 * l - 1, 0, 3),
        e.quadraticCurveTo(-5, 7 * l, -12, 6 * l),
        e.fill(),
        e.restore());
    }
  }
  var Qe = C(() => {
    'use strict';
    y();
  });
  var yd,
    lr = C(() => {
      yd = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 820 920" fill="#12212a" aria-hidden="true">
  <!-- The profile is built in separate ink, midtone and cut-light plates. -->
  <defs>
    <pattern id="etch" width="5.5" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <path fill="#141e25" d="M0 0H1.4L.8 6H0Z"/>
    </pattern>
    <pattern id="cross-etch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(55)">
      <path fill="#111d24" d="M0 0H2L1 9H0ZM9 5V6L0 7V5Z"/>
    </pattern>
    <pattern id="gold-stitch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <path fill="#ffda87" d="M0 0H3V8H0Z"/>
    </pattern>
    <linearGradient id="vest" x1="0" x2="0.8" y2="1">
      <stop stop-color="#fa5a26"/><stop offset=".37" stop-color="#bc271c"/><stop offset="1" stop-color="#541c22"/>
    </linearGradient>
    <linearGradient id="linen" x1=".2" x2=".72" y2=".84">
      <stop stop-color="#fff0bb"/><stop offset=".56" stop-color="#e9b679"/><stop offset="1" stop-color="#9c6950"/>
    </linearGradient>
    <linearGradient id="face" x1="0" x2=".95" y2=".4">
      <stop stop-color="#ffd180"/><stop offset=".5" stop-color="#e99150"/><stop offset="1" stop-color="#9d4833"/>
    </linearGradient>
    <linearGradient id="sash" x1=".3" x2=".52" y2="1">
      <stop stop-color="#422127"/><stop offset=".55" stop-color="#b64321"/><stop offset="1" stop-color="#391e22"/>
    </linearGradient>
    <g id="lace" fill="none" stroke="#e69d45" stroke-width="3.3">
      <path d="M0 1Q26 4 43 1C69-6 54-16 49-9C43 1 67 9 74 1C79-7 70-9 66-3C56 12 85 13 86 1C86-14 66-5 68 1C70 5 80 8 91 1M0 7Q27 10 43 6C57 3 57 15 52 15C42 15 50 4 63 7"/>
      <path stroke="#ffdb80" stroke-width="1.7" d="M0 4L43 4M75 1H94"/>
      <circle cx="95" cy="1" r="4" fill="#ffce71"/>
    </g>
    <g id="buckle">
      <path d="M-16-3L-11-9H8L15 0L7 10H-12Z" fill="#422527" stroke="#be7640" stroke-width="2"/>
      <circle r="7" fill="#efae56"/><circle r="4" fill="#70412d"/><circle cx="-2" cy="-3" r="2.7" fill="#ffe8ad"/>
    </g>
  </defs>

  <!-- Thick struka folded over the far shoulder -->
  <path d="M227 388Q186 380 142 420L103 466L67 561L63 671L16 771L-9 921H404L426 379Z"/>
  <path fill="#6e2c29" d="M147 422L100 489L65 629L136 516L198 396Z"/>
  <path fill="#b45029" d="M175 405Q122 422 82 536L112 480L109 504Z"/>
  <path fill="#f9b85d" d="M144 417Q110 439 78 532L95 496L80 554L111 469Z"/>

  <!-- Far arm and linen sleeve -->
  <path d="M217 394Q169 393 111 503L82 591L65 611L69 634L49 664L50 685L36 695L31 731L17 751L23 778L-.5 837L14 921H222L257 413Z"/>
  <path fill="url(#linen)" d="M208 405L174 414Q101 478 89 591L72 614L77 628L61 657L57 692L43 699L37 731L26 751L30 773L101 791L190 713Z"/>
  <path fill="#ffedb1" d="M174 420L141 452L99 569L92 566Q115 465 174 420M94 586L76 617L114 581L89 622L135 574L87 658L60 681L66 653L79 634L76 620ZM88 665L47 713L45 730L66 711L32 759L82 727L60 740L104 684Z"/>
  <path fill="#704738" d="M156 451L113 559L125 509L98 573L97 555L90 590L121 561L99 609L127 579L76 669L93 647L65 704L97 670L53 753L105 712L112 723L78 768L170 741L203 434Z"/>
  <path d="M145 468L130 555L106 606L136 579L83 685L87 691L63 725L120 669L73 762L117 743L91 799L173 821L217 405Z"/>
  <path fill="url(#etch)" d="M148 443L111 533L96 590L120 581L64 673L109 640L52 720L23 767L72 774L154 709L184 487Z"/>
  <path fill="none" stroke="#462e29" stroke-width="2" d="M163 427Q134 452 111 527M89 598L125 545M97 615L66 655M40 709L102 633M29 753L67 723M56 762L115 681"/>
  <path fill="#b36339" d="M30 779L89 808L49 920H-2L8 851Z"/>
  <path fill="#feae5d" d="M31 787L43 795L25 827L11 894L7 871Z"/>

  <!-- Neck and the head's cast shadow -->
  <path d="M341 291L350 356L304 387L331 525L545 460L523 335L492 238Z"/>
  <path fill="#8c392b" d="M348 327L355 367L328 401L348 472L409 460L513 367L476 256Z"/>
  <path fill="#e38145" d="M359 348L358 383L338 404L360 448L388 445L422 391L389 419L369 409L367 387L453 313Z"/>
  <path d="M341 312L354 379L367 403L368 375L406 354L391 372L448 335L415 382L480 322L493 355L486 263Z"/>
  <path fill="url(#etch)" d="M385 363L443 318L477 310L489 371L429 413L386 429Z"/>

  <!-- Red džamadan. The opening and hem follow the turned rib cage. -->
  <path d="M343 357L324 335L287 344L253 365L191 400L156 448L128 515L116 586L119 694L99 766L75 920H743L701 670L687 493L640 419L569 377L531 335L507 322L474 368L363 467Z"/>
  <path fill="url(#vest)" d="M320 342L281 356L202 406L168 449L138 530L128 611L128 694L104 775L448 774L629 764L658 494L617 418L552 385L512 334L472 383L354 475Z"/>
  <path fill="#6e2325" d="M292 353L214 421L170 531L138 672L163 599L137 754L115 701L104 774L324 741L358 515L315 344ZM526 400Q421 468 382 604L531 461L408 597L555 511L415 672L574 610L353 758L639 737L634 442Z"/>
  <path fill="#ed4821" d="M270 374L219 416L179 508L195 440L164 492L143 557L167 441L211 397ZM304 377L272 413L225 530L255 406L222 466L234 419ZM378 490L485 392L451 432L523 389L495 420L528 411L399 506Z"/>
  <path d="M308 354L260 466L210 676L197 648L169 788L323 741L378 464L332 419ZM151 509L129 596L135 697L157 573L158 660L175 527L167 543L181 460ZM533 710L488 674L522 660L534 611L578 495L610 431L664 477L677 737L368 773Z"/>
  <path fill="url(#cross-etch)" opacity=".68" d="M183 460L139 569L150 722L189 737L244 418ZM554 456L481 551L438 686L293 738L607 708L613 472Z"/>
  <path fill="none" stroke="#e49941" stroke-width="5" d="M200 412C155 485 137 586 127 720M212 405Q151 501 138 665M284 362Q205 446 183 673L162 754"/>
  <path fill="none" stroke="#ffd477" stroke-width="2" stroke-dasharray="3 5" d="M207 411Q148 504 135 684M291 362Q215 446 189 673L167 754"/>
  <path fill="#ffc462" d="M185 414L168 443L134 542L139 505L167 432L207 391L272 359L214 400Z"/>

  <!-- Cream standing collar and soft shirt folds -->
  <path d="M323 344L345 355L371 428L461 373L485 326L506 295L543 341L442 499L291 699L282 507Z"/>
  <path fill="url(#linen)" d="M326 349L343 360L366 435L396 420L470 365L505 304L529 350L421 482L300 666L294 521Z"/>
  <path fill="#fff2c4" d="M325 354L340 364L357 420L333 398L303 477L312 415ZM364 447L396 425L427 412L375 471L355 482L345 518L329 511ZM484 346L504 314L514 341L418 439L468 384L404 422Z"/>
  <path fill="#935539" d="M336 408L354 430L321 440L315 478L345 451L318 509L367 441L363 435L338 384ZM365 474L453 399L410 419L459 372L388 426L364 436L380 437ZM323 529L359 489L316 593L346 548L309 632Z"/>
  <path d="M336 415L348 428L333 433L313 484ZM356 422L364 437L392 420L366 448L345 472L355 439L331 459ZM352 494L368 467L324 590L306 609L342 523L312 557Z"/>
  <path fill="none" stroke="#5f3329" stroke-width="3" d="M339 360L319 376L305 429M321 452L303 530M403 428L486 363L504 327M364 493L302 631"/>
  <path fill="url(#etch)" d="M338 381L353 434L314 529L307 470ZM427 409L368 451L313 617L337 601L503 344Z"/>

  <!-- Interlacing soutache on the two lapels -->
  <path d="M318 347L289 352Q244 417 212 707L249 766L277 710L296 513L343 380Z"/>
  <path fill="#ad2c1a" d="M315 349Q268 394 249 570L232 681L250 713L269 689L292 506L337 376Z"/>
  <g fill="none" stroke="#ecaa52">
    <path stroke-width="6" d="M318 350Q270 379 245 567L232 688M331 373Q296 426 286 509L261 709"/>
    <path stroke-width="2" d="M309 349Q264 384 240 567L222 681M319 370Q288 399 276 513L251 686"/>
    <path stroke-width="6" stroke-dasharray="2 6" d="M320 369Q279 390 260 564L246 683"/>
  </g>
  <g transform="matrix(-.69 -.2 -.13 .95 268 462)">
    <use xlink:href="#lace"/><use xlink:href="#lace" y="37"/><use xlink:href="#lace" y="74"/><use xlink:href="#lace" y="111"/><use xlink:href="#lace" y="148"/><use xlink:href="#lace" y="185"/><use xlink:href="#lace" y="222"/>
  </g>
  <path d="M511 315Q497 368 414 428C327 491 328 578 244 724L294 761Q347 583 438 488L565 368Z"/>
  <path fill="#b8311c" d="M516 330Q493 388 418 436C340 489 323 593 258 721L288 754Q345 592 430 486L555 368Z"/>
  <g fill="none" stroke="#e7a04b">
    <path stroke-width="6" d="M515 323Q494 384 418 432C340 488 327 581 257 721M550 364L430 484Q341 590 287 754"/>
    <path stroke-width="2.5" d="M520 329Q500 384 423 438C344 493 332 586 264 724M541 359L420 480Q332 592 280 746"/>
    <path stroke-width="9" stroke-dasharray="3 5" d="M529 345Q513 395 430 443C351 504 336 589 270 739"/>
    <path stroke="#ffdb7b" stroke-width="1.5" d="M525 338Q509 388 424 443C349 498 336 587 267 732M534 350Q515 399 434 446C350 509 334 600 275 735"/>
  </g>
  <g transform="rotate(-11 445 519)">
    <use xlink:href="#lace" x="443" y="459"/><use xlink:href="#lace" transform="translate(405 490) scale(1.33 1)"/>
    <use xlink:href="#lace" transform="translate(368 523) scale(1.56 1)"/><use xlink:href="#lace" transform="translate(339 556) scale(1.75 1)"/>
    <use xlink:href="#lace" transform="translate(311 589) scale(1.87 1)"/><use xlink:href="#lace" transform="translate(286 622) scale(2.05 1)"/>
    <use xlink:href="#lace" transform="translate(271 655) scale(2.11 1)"/><use xlink:href="#lace" transform="translate(248 688) scale(2.19 1)"/>
    <use xlink:href="#lace" transform="translate(229 721) scale(2.38 1)"/>
  </g>
  <g transform="rotate(22 370 512)">
    <use xlink:href="#buckle" x="414" y="418"/><use xlink:href="#buckle" x="399" y="449"/><use xlink:href="#buckle" x="387" y="480"/><use xlink:href="#buckle" x="381" y="511"/><use xlink:href="#buckle" x="377" y="542"/><use xlink:href="#buckle" x="373" y="573"/><use xlink:href="#buckle" x="370" y="604"/><use xlink:href="#buckle" x="366" y="635"/><use xlink:href="#buckle" x="361" y="666"/>
  </g>

  <!-- Broad woven sash and embossed leather belt -->
  <path d="M114 671L242 695L409 677L572 606L617 860L512 920H72L72 859L87 765L85 733L101 722Z"/>
  <path fill="url(#sash)" d="M118 684Q283 725 567 620L587 768L347 853L165 829L90 817L104 760L97 739L115 718Z"/>
  <path fill="#e06a27" d="M123 692Q277 733 519 647Q327 735 132 714L211 731L105 724ZM131 743Q289 759 499 694Q364 754 188 756Z"/>
  <path fill="#471f24" d="M103 729L231 744L324 727L294 740L555 668L559 686L364 738L460 730L176 799L109 773Z"/>
  <path d="M90 751Q278 822 569 682L577 789L367 886L84 866Z"/>
  <path fill="#79402a" d="M100 767Q289 827 567 698L559 789Q348 881 89 837Z"/>
  <path fill="#ac592c" d="M100 772Q288 834 563 705L560 736Q354 827 228 813L254 817L97 795Z"/>
  <path fill="none" stroke="#e09047" stroke-width="3" d="M97 773Q289 834 564 706M88 829Q327 875 560 776"/>
  <path fill="none" stroke="#ffd486" stroke-width="2" stroke-dasharray="6 5" d="M95 780Q289 841 562 713M88 819Q327 867 557 770"/>
  <path fill="url(#cross-etch)" d="M108 798Q331 862 551 731L560 778Q345 879 91 828Z"/>
  <g transform="translate(238 817) rotate(-3)">
    <path stroke="#172027" stroke-width="8" fill="#d58b47" d="M-68-9L-50-38L-12-34L0-44L15-34L54-34L73-3L56 29L20 30L1 43L-14 30L-52 31Z"/>
    <path stroke="#ffcd78" stroke-width="4" fill="#692e23" d="M-55-5L-44-25L-11-24L1-34L16-23L48-23L62-3L48 19L15 20L0 31L-14 19L-44 20Z"/>
    <circle r="21" fill="#e59144"/><circle r="16" fill="#482025"/>
    <path fill="#ffcf76" d="M-8-13H8L4-4L13-8V8L4 4L8 13H-8L-4 4L-13 8V-8L-4-4Z"/>
    <use xlink:href="#buckle" x="-37" y="-2"/><use xlink:href="#buckle" x="38" y="-2"/>
  </g>
  <path fill="#8e271e" d="M91 847L129 885L260 918L188 921L75 890ZM293 851L560 792L405 868L348 920L329 883L239 857Z"/>
  <path fill="#b15c2f" d="M302 851L526 807L405 844L355 897L333 861Z"/>

  <!-- Near shoulder, lit ridges of folds and rolled cuff -->
  <path d="M530 366L611 386L653 404Q706 429 728 496L750 563L746 586L756 613L771 631L775 677L796 717L788 745L806 779L791 799L811 864L800 920H467L497 824L478 800L487 752L468 719L503 656L511 607L524 503L523 453Z"/>
  <path fill="url(#linen)" d="M568 388L623 402L671 426L700 454L722 511L741 564L738 590L750 621L763 634L769 675L782 717L777 742L797 782L764 807L663 843L515 818L491 786L498 755L480 716L507 661L530 570L527 469Z"/>
  <path fill="#fff0bc" d="M576 398Q663 401 700 471L669 451L635 446L591 490L624 437L595 450L547 542L564 464ZM597 503L662 454L632 490L675 463L602 565L623 514L564 598ZM608 571L624 546L604 625L646 578L598 666L582 681L606 594L592 617L543 650ZM677 478L709 490L718 546L697 519L691 594L676 511L648 577ZM532 653L512 701L568 661L533 714L621 662L519 753L492 713ZM502 774L575 739L562 756L680 730L580 780L518 806Z"/>
  <path fill="#89563e" d="M599 405L569 479L556 562L590 505L554 635L569 620L528 693L524 668L483 720L516 643L518 509ZM652 442L585 534L596 496ZM683 461L640 529L616 578L625 544L595 628L647 549L636 604L683 486L690 550L689 482ZM715 493L720 570L704 518L706 605L695 577L677 644L692 626L658 685L733 625L702 692L768 635L741 615L737 557ZM531 749L629 650L601 699L664 670L602 726L667 701L574 751L585 732L546 762ZM497 751L515 766L502 781L546 812L534 792L667 750L635 774L777 696L764 749L716 804L572 829L508 821L488 800Z"/>
  <path d="M617 411Q566 490 570 549L552 561L571 501L561 524L551 581L531 623L544 608L527 661L499 710L489 710L513 648L518 580L531 483ZM623 465L581 545L588 509ZM702 466L658 462L714 483L731 560L707 515L738 615L746 635L685 706L752 656L748 671L770 640L746 596L745 560ZM660 508L628 579L652 554L629 627L678 523L652 552ZM620 653L585 690L654 623L586 715L557 727ZM675 695L567 756L648 728L629 742L738 687L688 706L725 671ZM486 777L521 811L630 778L582 802L709 779L770 710L775 747L792 753L712 838L524 843L488 814Z"/>
  <path fill="url(#etch)" d="M597 411L554 510L570 510L542 607L563 590L490 731L538 544ZM678 455L621 560L653 536L616 613L673 539L686 590L710 556L699 645L749 608L729 534L698 484ZM486 716L572 666L529 727L604 693L487 775ZM598 777L714 692L665 740L770 671L750 733L667 791L594 819Z"/>
  <path fill="url(#cross-etch)" d="M531 490L615 402L552 516L498 711L485 723L545 739L509 757L536 816L493 812L487 771L468 727L505 643ZM681 614L754 582L774 673L657 763L736 680L691 689L756 633Z"/>
  <path fill="none" stroke="#522f28" stroke-width="2" d="M686 446L637 425L616 429M695 455L647 439L592 480M599 622L653 499M649 525L603 604M582 579L618 502M717 530L727 602M694 570L673 648M677 577L623 669M585 664L518 723M567 646L503 713M493 762L540 787L615 755M605 765L664 744M744 720L696 766"/>
  <path d="M545 819L633 807L773 757L798 791L810 865L804 920H469L493 870Z"/>
  <path fill="#a45332" d="M563 834L760 788L782 823L789 920H497L514 864Z"/>
  <path fill="#e88a47" d="M588 834L751 801L694 836L596 859L527 903L546 860Z"/>
  <path fill="#622f2b" d="M730 822L607 921L768 919L787 883L769 832L759 869L709 885Z"/>
  <path fill="url(#etch)" d="M506 872L712 813L663 840L771 788L801 884L671 920L546 915L662 842L547 890L500 920Z"/>
  <path fill="#e1a76a" d="M497 790L535 810L686 781L755 750L781 737L802 776L786 788L711 794L631 829L512 839L488 814Z"/>
  <path fill="#fff0b7" d="M500 806L547 823L602 809L593 819L703 784L691 778L780 750L762 767L715 778L750 774L637 812L581 830L510 826Z"/>
  <path fill="none" stroke="#4d302b" stroke-width="3" d="M509 815L547 818L681 785M577 831L656 809L779 777M668 795L768 753"/>

  <!-- Embroidered shoulder seam -->
  <path d="M494 344L528 325L603 371L655 405L605 415L577 450L548 561L522 641L478 709L448 676L497 565L510 464L572 395Z"/>
  <path fill="url(#vest)" d="M522 333L563 359L613 386L636 404L599 411Q568 432 544 547L519 630L476 699L444 670L490 548L508 453L560 394Z"/>
  <path fill="#e34321" d="M553 364L612 389L576 391L534 444L517 542L516 471L489 572L509 460L558 394Z"/>
  <path fill="none" stroke="#eda94f" stroke-width="4" d="M535 342L600 393Q554 412 534 531L509 624L471 685M627 404Q571 402 549 493L538 549L516 624L476 692M570 381Q521 428 508 526L485 610L453 667"/>
  <path fill="none" stroke="#ffcf70" stroke-width="9" stroke-dasharray="3 6" d="M584 387Q544 399 522 525L496 618L463 678"/>
  <path fill="none" stroke="#ffde83" stroke-width="2" d="M589 391Q545 410 527 527L502 622L467 682M559 373L622 400Q568 400 545 498L524 588"/>
  <path fill="#161e25" d="M505 338L562 369L592 385L557 383L514 411L498 391Z"/>


  <!-- Hair, windblown to the lee of the neck -->
  <path d="M303 111L327 75L506 95L556 153L566 210Q578 236 611 226Q600 241 566 241Q581 256 596 246Q587 269 558 259Q583 296 615 268Q595 308 550 281Q560 306 598 304Q578 319 554 313Q562 332 607 328Q577 353 532 322Q536 347 558 350L532 350Q546 368 563 369Q533 378 501 351L508 371L475 336L458 354L456 306L411 270L369 169L310 169L292 160L264 175L282 150Q247 165 245 187Q236 159 274 141Q241 155 213 142Q249 151 280 119Q249 132 234 117Q254 126 284 103Z"/>
  <path fill="#30404a" d="M506 146L549 184L543 168Q583 230 550 224L579 234Q541 239 522 202L538 221L521 193L520 229L528 277L508 244L511 286L492 247ZM537 235Q553 266 582 258Q565 269 547 260Q545 287 578 294Q554 295 536 276Q531 298 567 317Q542 316 526 299Q524 322 552 341Q518 337 509 305L508 334L480 304L500 311L500 253L514 279L521 232ZM260 146L297 122L320 133L289 140L306 136L282 150L285 142Z"/>
  <g fill="none" stroke="#0d1b24" stroke-linecap="round">
    <path stroke-width="3" d="M296 111C258 116 260 161 206 124M306 109C278 126 205 103 246 163M322 139C266 143 262 182 241 178M529 166Q571 197 582 167Q587 186 573 187M536 207C550 218 613 204 596 250M538 269Q567 333 620 277M545 287C561 308 620 302 605 336M527 329C548 355 563 345 581 367"/>
    <path stroke-width="1.7" d="M278 122Q261 102 234 107M278 147C251 132 214 202 220 160M549 209Q575 196 585 206M549 239Q581 286 615 247M572 321Q624 319 634 293M522 332Q546 392 587 344"/>
  </g>
  <path fill="none" stroke="#98603c" stroke-width="2.3" d="M535 179Q574 224 600 219M537 209L549 231L542 227L560 243M532 256Q552 297 582 292M544 282Q560 314 591 309M509 291Q515 321 534 328M528 312Q543 337 567 339M572 332L590 333M292 121L249 145M307 141L275 159"/>
  <path fill="none" stroke="#f0ab56" stroke-width="2" d="M306 113Q265 119 241 131M295 118Q241 165 221 140M296 141Q280 135 258 166M300 150L272 170M486 308L507 342"/>

  <!-- Face contours and planes -->
  <path d="M305 117L407 106L482 157L494 224L461 280Q455 304 401 339L368 353L332 361L312 353L302 336L306 316L300 305L288 299L287 283L281 269L260 264L255 253L281 222L291 206L286 192L294 160Z"/>
  <path fill="url(#face)" d="M310 120L419 132L477 186L483 225L452 287L421 317L365 345L335 355L314 346L307 335L310 313L300 301L292 297L296 279L291 264L264 258L261 253L287 220L297 204L292 191L301 161Z"/>
  <path fill="#803d2e" d="M307 129L429 145L448 216L475 202L452 280L408 326L360 346L328 351L316 343L341 344L373 332L398 314L374 319L405 282L393 288L412 250L435 222L422 186L394 177L367 180L353 167L336 168L313 162L296 175Z"/>
  <path fill="#e08044" d="M335 169L388 174L412 182L423 221L406 239L377 262L375 276L338 254L358 235L333 238L348 219L381 209L354 195L316 199L303 180Z"/>
  <path fill="#ffce7a" d="M308 151L361 162L326 167L319 177L305 175L311 182L294 190L303 164ZM303 201L311 209L303 217L280 251L261 254L285 223ZM289 252L308 244L320 251L297 257ZM344 224L372 219L400 204L373 232L352 234L364 228L330 237ZM355 239L382 234L366 250L347 248ZM304 285L328 284L343 290L325 295L294 295ZM316 313L342 312L360 328L336 338L314 337L310 327Z"/>
  <path fill="#ffe9ad" d="M303 156L311 154L300 178L294 182ZM293 210L304 209L264 254L279 256L263 257L260 254ZM314 244L324 249L310 248ZM350 224L377 218L360 225ZM294 294L320 296L299 300ZM313 315L328 318L310 332Z"/>
  <path fill="#aa512d" d="M293 170L327 176L311 175L328 185L317 195L299 199L292 193ZM301 212L328 201L358 208L348 215L325 225L315 221L308 216L311 238L326 240L314 241L304 248L296 253L283 250L298 230L300 233ZM332 242L354 244L371 261L350 252L380 290L375 304L338 264L313 259ZM367 280L371 311L352 335L357 319L333 304L339 296L349 304L333 281Z"/>
  <path d="M306 116L421 126L462 162L456 198L446 228L449 244L435 261L429 241L433 218L413 200L409 180L380 162L335 155L353 159L305 148L294 166Z"/>
  <path d="M413 161L412 199L446 234L454 270L448 275L456 277Q445 308 411 322L433 303L406 315L422 301L396 315L370 339L356 343L334 350L356 350L410 332L450 306L473 269L476 183Z"/>
  <path d="M397 158L404 184L389 174L410 207L415 191L423 214L430 215L417 176L452 226L444 185L426 162Z"/>
  <path fill="#35414a" d="M431 164L462 191L446 187L451 215L425 178L432 208L413 175L414 163Z"/>
  <path fill="url(#etch)" d="M343 156L393 155L411 183L379 167L353 170ZM368 218L412 195L427 225L399 249L378 264L387 290L369 276L373 257L402 221ZM407 241L444 225L441 278L393 319L356 337L380 304L395 275ZM282 225L303 213L302 231L277 247ZM297 262L330 240L348 263L327 278L295 275Z"/>
  <path fill="url(#cross-etch)" opacity=".72" d="M420 212L448 247L426 298L365 347L324 351L313 335L364 328L370 307L401 291L401 277Z"/>
  <!-- Ear -->
  <path d="M447 211Q463 176 490 194Q507 204 498 226L484 257Q481 276 459 275L445 264L443 251Z"/>
  <path fill="#cb6f3d" d="M450 215Q465 189 486 198Q500 204 493 224L479 254L477 265L463 271L450 262L452 247Z"/>
  <path fill="#733426" d="M451 229Q459 203 480 204Q489 207 484 220L474 238L472 253L458 261L454 250L462 238L456 232Z"/>
  <path fill="#ffbf66" d="M450 220Q460 195 482 198L491 205L474 201L460 209ZM457 225L478 211L465 232L472 231L460 241L466 227L454 234ZM463 267L480 248L476 263Z"/>
  <path d="M457 218Q466 201 482 205L487 211L482 222L483 210L471 211ZM454 237L465 226L459 241L469 237L460 251L453 251Z"/>

  <!-- Far brow, nose, expression and the nearer eye -->
  <path d="M285 191L293 182L310 189L302 202L291 208L288 198L278 196Z"/>
  <path fill="#fff0c0" d="M287 199L298 198L292 204Z"/>
  <path d="M278 193L290 195L293 206L285 203Z"/>
  <path d="M286 221L294 203L296 210L273 241ZM262 258L290 258L307 250L317 252L302 261L315 259L302 266L282 265L262 262ZM308 245L315 240L324 245L325 252L318 259L320 249Z"/>
  <path fill="#6c3026" d="M315 186L371 177L398 184L371 191L356 209L326 220L313 214L310 201Z"/>
  <path d="M309 190L319 194L348 176L340 183L366 173L397 177L381 179L403 184L377 184L389 188L365 188L343 196L316 203L307 196L325 186Z"/>
  <path fill="#ffdda0" d="M318 207L341 197L360 198L346 207L323 211Z"/>
  <path d="M315 209L326 198L346 193L369 195L350 199L334 201L321 208L342 207L363 199L350 208L331 212L324 211L314 215Z"/>
  <path d="M325 203L331 198L341 198Q347 211 330 210Z"/>
  <circle cx="333" cy="202" r="2.3" fill="#fff3cd"/>
  <path d="M324 217L348 211L368 201L351 214ZM352 216L375 204L388 206L373 207ZM365 200L390 195L376 200ZM309 177L304 164L323 185ZM321 179L334 170L323 184ZM372 173L356 166L391 176ZM312 153L352 164L328 162ZM370 325L386 294L391 291L386 306Z"/>
  <g fill="none" stroke="#743426" stroke-width="2" stroke-linecap="round">
    <path d="M307 164L333 168L360 164L393 175M333 174L354 170L368 172M322 218L316 228L316 234M361 218L385 218M366 212L383 211M375 208L401 202M376 221L398 217M330 243L347 235L373 233M336 245L352 251L371 272M330 247L338 252M385 275L403 257M400 272L420 237M395 257L414 231M392 248L407 230M425 267L433 248M336 331L346 324"/>
  </g>
  <!-- Upper lip, strong moustache and short stubble -->
  <path d="M289 281L306 284L352 279L333 291L306 292L291 296L305 285ZM298 300L324 299L343 294L333 308L316 310L307 306Z"/>
  <path fill="#a3492f" d="M294 292L313 288L341 287L329 295L311 294Z"/>
  <path fill="#552e28" d="M306 317L316 306L334 309L353 294L336 315L314 314Z"/>
  <path d="M301 262C277 255 261 289 245 281Q232 275 240 265Q225 278 241 289Q260 305 298 280L288 289L313 281C341 278 345 307 379 300Q398 295 404 272Q387 296 361 272Q332 247 301 262Z"/>
  <path d="M246 287L264 295L289 287L281 291L300 281L296 291L313 281L330 288L326 281L350 296L350 292L368 302L365 299L394 297L386 294L370 294L311 266L266 285Z"/>
  <path fill="#38404a" d="M264 286L289 266L303 265L287 270L277 282L282 273ZM314 265Q337 252 367 285L348 274L369 292L337 275L344 282Z"/>
  <path fill="none" stroke="#aa643d" stroke-width="1.8" d="M254 286Q263 288 278 271L292 264M300 267L280 284M313 263Q330 250 363 276M323 265L357 283M354 288Q372 302 393 286"/>
  <path fill="none" stroke="#141f27" stroke-width="2.5" d="M351 283Q390 315 405 280M268 281Q241 295 238 276M310 336L317 346M316 333L322 345M323 337L326 344M330 336L333 344M337 335L339 340M346 332L347 339M354 325L355 333M360 322L361 332M365 317L366 326M386 313L380 325M394 310L390 316M406 296L400 309M410 294L408 301M420 275L413 292M424 265L420 284M426 285L423 292"/>
  <path fill="#ffda85" d="M282 263L259 259L263 264L277 266ZM308 313L305 335L315 349L336 357L359 350L333 352L318 344L311 332Z"/>


  <!-- Kapa, a low, flat red crown with a black band -->
  <path d="M286 133L292 78Q300 49 384 48Q479 43 550 88L564 104L555 183L548 190Q471 149 379 142L319 141L288 143Z"/>
  <path fill="#b62319" d="M298 98L298 78Q308 52 392 54Q480 51 546 93L556 106L549 128L343 103Z"/>
  <path fill="#ee4c1f" d="M307 88L303 77Q322 54 401 57L460 63L410 66L448 72L353 71L386 76L319 84Z"/>
  <path fill="#721e20" d="M353 83L429 76L494 86L463 75L525 91L552 105L551 123L428 95L306 95Z"/>
  <path fill="url(#etch)" d="M421 58Q520 65 560 105L551 121L495 101L461 87L493 87Z"/>
  <path fill="#f5a449" d="M304 80Q315 60 385 57L437 62L378 61L326 70ZM311 85L345 80L360 81Z"/>
  <path d="M289 85Q416 66 559 121L556 184Q405 131 285 141Z"/>
  <path fill="#2e3c44" d="M296 91L360 84Q449 83 553 125L550 152Q512 125 476 126L524 142L428 117L375 108L388 112L345 107L300 112L330 103L303 105Z"/>
  <path fill="#1c2a33" d="M324 92Q405 80 535 121L502 118L464 112L504 125L419 111L431 108L395 104L408 101L360 97L380 91Z"/>
  <path fill="url(#cross-etch)" d="M319 91Q453 88 553 128L546 178L435 142L342 126L311 134Z"/>
  <path fill="#e49a49" d="M297 80L330 83L303 93L293 134L287 138Z"/>
  <path fill="#ffcf77" d="M300 74L294 84L289 134L295 124L307 81L341 71Z"/>
  <path fill="none" stroke="#a35b32" stroke-width="2" d="M296 95Q393 73 532 121M294 134Q391 122 491 154M540 127L538 164M544 131L544 143"/>
  <path fill="none" stroke="#e9ab5a" stroke-width="2" stroke-dasharray="3 5" d="M299 90Q395 72 551 120M295 137Q391 124 545 179"/>
  <path d="M298 130Q373 114 534 163L544 177Q380 130 296 145L267 158Z"/>
  <path fill="#dc8a43" d="M292 135L310 131L343 131L300 139L266 156Z"/>
  <path fill="none" stroke="#d08244" stroke-width="2.3" d="M310 140Q265 138 248 189M304 135Q258 148 238 137"/>
  <path fill="#ffde89" d="M156 446L189 404L239 381L199 406L162 446L118 504ZM651 406L688 430L706 454L678 430ZM117 690L117 709L104 726L110 710ZM489 714L488 729L499 747L493 751L482 723Z"/>
</svg>
`;
    });
  var Lr,
    hr = C(() => {
      Lr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 0 160 120" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#18272c" aria-hidden="true">
  <defs>
    <g id="eagle-half">
      <path d="M-1 52Q-1 41 10 35L16 32L11 30L6 31L10 26L4 27L15 21L25 24Q32 20 34 30L27 28L24 27L20 29L25 32L36 34L29 36L19 34L21 37L13 38L21 41L12 42L16 48L25 43L30 35L38 30L35 25L44 28Q58 27 73 12L72 19Q70 25 50 35L64 30L78 22L75 30Q69 36 54 40L66 39L80 33L77 40L55 48L77 45L73 52L53 55L73 57L69 63L49 61L66 67L60 72L42 65L55 76L48 79L33 68L38 77L29 72L21 78L12 74L0 94Z"/>
      <path d="M8 79L14 75L21 84L31 87L36 84L44 87L38 89L43 94L38 93L36 98L33 91L26 94L27 90L14 89Z"/>
      <path d="M7 75Q10 93 25 98L36 103L25 105L15 101L22 112L10 109L0 120L-2 77Z"/>
      <path d="M9 20L7 15L12 13L16 17L20 14L24 17L28 14L26 21L17 20Z"/>
      <path fill="#f7deaf" d="M17 24L22 25L19 27ZM34 42L45 36L35 45L32 52L38 49L32 57L27 55L22 60L24 54L30 50ZM44 44L40 51L52 44L42 54L47 56L39 57L35 61L34 56ZM17 55L22 52L16 63L19 70L14 68ZM8 92L17 101L10 98ZM5 100L8 106L4 110Z"/>
    </g>
  </defs>
  <use xlink:href="#eagle-half"/><use xlink:href="#eagle-half" transform="scale(-1 1)"/>
  <path d="M-5 16L-8 8L-4 11L0 7L4 11L8 8L5 16ZM-1 0H1V3H4V5H1V10H-1V5H-4V3H-1Z"/>
  <path fill="#f7deaf" d="M-11 51H11V67L0 76L-11 67Z"/>
  <path d="M-4 54H4L2 60L8 57V65L2 62L4 69H-4L-2 62L-8 65V57L-2 60Z"/>
</svg>
`;
    });
  function w(e) {
    return `<svg class="icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${J0[e]}</svg>`;
  }
  function mr() {
    let e = F(1876),
      t = (d, i) => Math.round(d + e() * i),
      a = '';
    for (let d = 0; d < 37; d++) {
      let i = t(8, 78),
        r = t(1, 9),
        s = t(4, 46),
        o = t(321, 47);
      a += `M${s} ${i}l${t(3, 25)} ${-r / 2}L${o} ${i - 3}l-${t(6, 35)} ${r}L${s + 8} ${i + r / 2}Z`;
    }
    return `<svg viewBox="0 0 370 100" preserveAspectRatio="none" class="ink" aria-hidden="true">
    <path d="M21 8L307 4L350 12L330 38L352 48L319 85L35 90L14 82L34 53L20 44L39 22Z${a}" fill="currentColor" fill-rule="nonzero"/>
    <path d="M13 10L132 5L263 6L315 2L337 6L144 7ZM8 89L122 91L327 86L293 91L77 95ZM48 97L202 94L159 97Z" fill="currentColor"/>
    <path d="M48 14L327 11M31 83L296 79L327 80" fill="none" stroke="#ffcc79" opacity=".5" stroke-width="1.1"/>
    <path d="M38 47l6-4 5 4-5 4ZM316 46l6-4 5 4-5 4Z" fill="#fada97"/>
  </svg>`;
  }
  var J0,
    ha = C(() => {
      'use strict';
      y();
      J0 = {
        sound:
          '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10M25 7q9 9 0 18"/>',
        music:
          '<path d="M11 24V8l15-4v16M11 12l15-4"/><g fill="currentColor"><ellipse cx="7.5" cy="24.2" rx="3.8" ry="3.1"/><ellipse cx="22.5" cy="20.2" rx="3.8" ry="3.1"/></g>',
        mute: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="m22 12 7 8m0-8-7 8"/>',
        fullscreen: '<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
        collapse: '<path d="M12 5v7H5m22 0h-7V5m0 22v-7h7M5 20h7v7"/>',
        map: '<path d="m3 8 9-4 9 4 8-4v20l-8 4-9-4-9 4ZM12 4v20m9-16v20"/><path stroke-dasharray="1 3" d="M6 20q9-10 11-5t8-2"/><path d="m23 10 3 3m0-3-3 3"/>',
        book: '<path d="M16 9Q11 5 3 6v19q8-1 13 2 5-3 13-2V6q-8-1-13 3v18Z"/><path d="M7 11q3-.2 5 1m-5 3q3-.2 5 1m-5 3q3-.2 5 1m8-8q2-1 5-1m-5 5q2-1 5-1m-5 5q2-1 5-1" stroke-width="1.4"/>',
        gamepad:
          '<path d="M9 7h14q4 0 5 7l2 9q0 5-4 4l-6-6h-8l-6 6q-4 1-4-4l2-9q1-7 5-7Z"/><path d="M7 14h6m-3-3v6"/><circle cx="21" cy="16" r="1.2" fill="currentColor"/><circle cx="24" cy="12" r="1.2" fill="currentColor"/>',
        play: '<path fill="currentColor" stroke-width="1" d="M7 4Q7 2 10 3l19 12q2 1 0 2L10 29q-3 2-3-1Z"/>',
        check: '<path d="m5 16 7 7L27 8" stroke-width="3.5"/>',
        lock: '<rect x="7" y="14" width="18" height="14" rx="2"/><path d="M10 14V9a6 6 0 0 1 12 0v5m-6 5v3"/>',
        close: '<path d="m7 7 18 18M25 7 7 25" stroke-width="2.6"/>',
        restart: '<path d="M6 9a11.8 11.8 0 1 1-1.5 11M5 3v8h8" stroke-width="2.8"/>',
        home: '<path d="M3 15 16 4l13 11m-23-2v15h7v-9h6v9h7V13"/>',
        pause: '<path fill="currentColor" stroke="none" d="M7 5h6v22H7zM19 5h6v22h-6z"/>',
        next: '<path d="M4 16h23m-9-9 9 9-9 9" stroke-width="2.8"/>',
        prev: '<path d="M28 16H5m9-9-9 9 9 9" stroke-width="2.8"/>',
        heart:
          '<path stroke-width="1.5" d="M16 28 4 16C-4 5 10 0 16 10 22 0 36 5 28 16Z" fill="currentColor"/>',
        star: '<path fill="currentColor" stroke-width="1" d="m16 1 4 10 11 1-8.5 7.3L25.2 30 16 24l-9.2 6 2.7-10.7L1 12l11-1z"/>',
        seal: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="10" stroke-width="1.2"/><path fill="currentColor" stroke="none" d="M12 9h8l-2 5 5-2v8l-5-2 2 5h-8l2-5-5 2v-8l5 2z"/>',
        flag: '<path d="M6 29V4m0 2c7-6 12 5 21-1v15c-9 6-14-5-21 1"/><path d="M16 10v7m-3-4 6 1"/>',
        attack:
          '<path d="M10 20 24 5l6-2-2 6-15 14z" fill="currentColor" stroke-width="1.4"/><path d="M6 17l10 10M5 28l6-6m-8 4 4 4" stroke-width="2.7"/><path d="M16 4C10 4 4 9 3 15" stroke-width="1.4"/>',
        jump: '<path fill="currentColor" stroke-width="1" d="M2 18 16 3l14 15-11-5v11h-6V13Z"/><path d="M10 28h12" stroke-width="2.8"/>',
        dash: '<path fill="currentColor" stroke-width="1" d="m3 5 14 11L3 27l6-11zm13 0 14 11-14 11 6-11z"/>',
        target:
          '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2" fill="currentColor"/>',
        clock: '<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 3"/>',
        leaf: '<path fill="currentColor" d="M5 25Q-1 8 27 3q2 24-19 24l13-17Z" stroke="none"/>',
        exit: '<path d="M14 5H5v22h9m-3-11h17m-7-7 7 7-7 7"/>',
      };
    });
  function $r() {
    let e = F(980);
    for (let t of [!1, !0]) {
      let a = t ? 364 : 400,
        d = document.createElement('canvas');
      d.width = d.height = a;
      let i = d.getContext('2d', { willReadFrequently: !0 });
      if (!i) continue;
      let r = i.createImageData(a, a);
      for (let o = 0; o < r.data.length; o += 4) {
        let n = (e() + e() + e()) / 3;
        ((r.data[o] = r.data[o + 1] = r.data[o + 2] = t ? 0 : 255 * n),
          (r.data[o + 3] = t ? 255 - 60 * n ** 4 : 255));
      }
      (i.putImageData(r, 0, 0), t && (i.globalCompositeOperation = 'destination-out'));
      for (let o = 0; o < 4400; o++) {
        i.globalAlpha = e() * 0.74;
        let n = e() ** 7,
          h = e() * a,
          l = e() * a,
          L = e() < 0.5 ? '#3c2919' : '#fcf5db';
        o % 9
          ? J(i, L, h, l, 0.4 + 1.2 * n, 0.3 + 0.9 * e(), e() * 6)
          : B(i, L, [h, l, h + n * 17, l - n * 7, h + n * 8, l + 1 - n * 3]);
      }
      let s = d.toDataURL();
      s === 'data:,' ||
        i.isContextLost?.() ||
        !i.getImageData(0, 0, 1, 1).data[3] ||
        document.documentElement.style.setProperty(t ? '--worn' : '--paper', `url(${s})`);
    }
  }
  function kt(e, t, a, d = 2) {
    let i = Math.min(d, window.devicePixelRatio || 1, Math.sqrt(36e5 / (t * a))),
      r = e.getContext('2d');
    return (
      (e.width = Math.max(1, Math.ceil(t * i))),
      (e.height = Math.max(1, Math.ceil(a * i))),
      r.scale(i, i),
      r
    );
  }
  var qa = C(() => {
    'use strict';
    y();
    za();
    Qe();
    ha();
  });
  function xa(e, t) {
    let a = t.map(([d, i, r]) => ({
      x: d * e.speed,
      kind: i,
      seal: Array.isArray(r) ? void 0 : r,
      sequence: Array.isArray(r) ? r : void 0,
    }));
    return { ...e, length: e.speed * e.duration, marks: a };
  }
  var b0,
    cr = C(() => {
      'use strict';
      y();
      b0 = [
        xa(
          {
            name: 'Grahovo',
            numeral: 'I',
            when: 'Početak jula 1876.',
            mission: 'Prenesi poruku četi na granici.',
            note: 'Na početku Veljeg rata crnogorska vojska kreće prema Hercegovini. Na tom putu pridružuju joj se hercegovački ustanici.',
            speed: 330,
            duration: 30,
          },
          [
            [3.9, 'wall', 'high'],
            [6.7, 'guard'],
            [9.1, 'guard'],
            [10.95, 'wall'],
            [13.05, 'guard', 'low'],
            [14.7, 'guard'],
            [16.3, 'wall'],
            [18.4, 'volley'],
            [21.1, 'guard'],
            [22.55, 'wall', 'high'],
            [24.35, 'volley'],
            [26.4, 'guard'],
            [27.55, 'guard'],
          ],
        ),
        xa(
          {
            name: 'Bišina',
            numeral: 'II',
            when: 'Jul 1876.',
            mission: 'Zaštiti odstupnicu Sjevernog odreda.',
            note: 'Poslije neuspjeha na Bišini, nedaleko od Nevesinja, Sjeverni odred se povlači. Put ga vodi nazad prema Vrbici.',
            speed: 354,
            duration: 34,
          },
          [
            [3, 'guard'],
            [4.3, 'guard'],
            [5.66, 'wall', 'high'],
            [7.25, 'volley'],
            [9, 'wall'],
            [10.65, 'guard'],
            [11.83, 'guard'],
            [13.15, 'volley', 'low'],
            [15.2, 'wall'],
            [16.54, 'guard'],
            [17.75, 'volley'],
            [19.55, 'guard'],
            [20.65, 'guard'],
            [22, 'wall', 'high'],
            [23.58, 'guard'],
            [25.1, 'duel', ['dash', 'attack']],
            [27.5, 'volley'],
            [29.27, 'wall'],
            [30.58, 'guard'],
            [31.65, 'guard'],
          ],
        ),
        xa(
          {
            name: 'Vrbica',
            numeral: 'III',
            when: '27. jul 1876. · Predveče',
            mission: 'Probij se do logora prije svitanja.',
            note: 'Uoči bitke crnogorski i hercegovački borci okupljaju se kod Vrbice. Osmanske snage pod Muktar-pašom stižu u Bileću.',
            speed: 370,
            duration: 38,
          },
          [
            [2.7, 'volley'],
            [4.45, 'wall'],
            [5.8, 'guard'],
            [6.76, 'guard'],
            [8.25, 'wall', 'high'],
            [9.58, 'guard'],
            [10.7, 'volley'],
            [12.46, 'wall'],
            [13.82, 'guard'],
            [14.9, 'guard'],
            [16.32, 'duel', ['jump', 'attack', 'attack']],
            [18.75, 'wall'],
            [20.32, 'volley', 'low'],
            [21.84, 'guard'],
            [22.95, 'guard'],
            [24.25, 'wall'],
            [25.6, 'volley'],
            [27.3, 'wall', 'high'],
            [28.78, 'guard'],
            [29.8, 'guard'],
            [30.77, 'guard'],
            [32.11, 'volley'],
            [33.84, 'wall'],
            [35.04, 'guard'],
            [36, 'guard'],
          ],
        ),
        xa(
          {
            name: 'Vučji do',
            numeral: 'IV',
            when: '28. jul 1876. · Jutro',
            mission: 'Odbij osmanski napad i stigni do barjaka.',
            note: 'Na Vučjem dolu, istočno od Bileće, crnogorske snage i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
            speed: 388,
            duration: 45,
          },
          [
            [2.8, 'guard'],
            [3.79, 'guard'],
            [4.95, 'wall'],
            [6.16, 'volley'],
            [7.65, 'guard'],
            [8.59, 'guard'],
            [9.9, 'wall', 'high'],
            [11.24, 'volley'],
            [12.98, 'wall'],
            [14.34, 'duel', ['dash', 'jump', 'attack']],
            [16.71, 'guard'],
            [17.79, 'volley'],
            [19.38, 'wall'],
            [20.64, 'guard'],
            [21.59, 'guard'],
            [22.88, 'volley', 'low'],
            [24.45, 'guard'],
            [25.54, 'wall'],
            [26.76, 'wall'],
            [28.1, 'volley'],
            [29.56, 'guard'],
            [30.54, 'guard'],
            [31.49, 'guard'],
            [32.71, 'wall', 'high'],
            [34.05, 'volley'],
            [35.54, 'guard'],
            [36.55, 'wall'],
            [37.73, 'guard'],
            [38.68, 'guard'],
            [40, 'volley'],
            [42.25, 'duel', ['jump', 'attack', 'dash', 'attack', 'jump', 'attack']],
          ],
        ),
      ];
    });
  var lo,
    Oa,
    fr,
    Q0,
    ho,
    La,
    ur,
    pr,
    Lo,
    mo,
    zd = C(() => {
      'use strict';
      y();
      cr();
      ((lo = 1 / 120),
        (Oa = 0.405),
        (fr = 0.52),
        (Q0 = 34),
        (ho = Q0 + 10),
        (La = 185),
        (ur = 32),
        (pr = 72),
        (Lo = pr * 9.81),
        (mo = pr * 4.3));
    });
  function ve(e, t, a) {
    return et(j(e.x, t.x, a), j(e.y, t.y, a));
  }
  function ee(e, t, a) {
    return et(e.x + t, e.y + a);
  }
  function Pr(e, t, a, d, i) {
    let r = t.x - e.x,
      s = t.y - e.y,
      o = Math.hypot(r, s),
      n = I(o, Math.abs(a - d) + 0.001, a + d - 0.001),
      h = o ? r / o : 0,
      l = o ? s / o : 1,
      L = (a * a - d * d + n * n) / (2 * n),
      c = i * Math.sqrt(Math.max(0, a * a - L * L));
    return { bend: ee(e, h * L + l * c, l * L - h * c), end: ee(e, h * n, l * n) };
  }
  function A0(e) {
    if (e <= 0.35) return { x: 32 - e * La, y: -6, roll: j(-0.06, 0.18, z((e - 0.21) / 0.14)) };
    let t = 1;
    for (; e > ma[t][0];) t++;
    let a = ma[t - 1],
      d = ma[t],
      i = (e - a[0]) / (d[0] - a[0]),
      r = ma[t - 2] ?? [0.29, a[1] + 0.06 * La, -6, 0],
      s = ma[t + 1] ?? [1.06, 32 - 0.06 * La, -6, 0],
      o = (n) => {
        let h = ((d[n] - r[n]) / (d[0] - r[0])) * (d[0] - a[0]),
          l = ((s[n] - a[n]) / (s[0] - a[0])) * (d[0] - a[0]);
        return j(a[n], d[n], z(i)) + i * (1 - i) * ((1 - i) * h - i * l);
      };
    return { x: o(1), y: o(2), roll: o(3) };
  }
  function qd(e) {
    let t = Oe(e.distance / La, 1),
      a = z((e.speed - 15) / 200),
      d = z(e.lift / 34),
      i = 1 - e.dodge / fr,
      r = z(i / 0.18) * z((1 - i) / 0.32),
      s = 1 - e.attack / Oa,
      o = z(s / 0.16) * z((1 - s) / 0.32),
      n = z((s - 0.14) / 0.49),
      h = Math.sin(n * Math.PI) * o,
      l = e.duelMove === 'jump' ? o : 0,
      L = z(e.victory ?? 0),
      c = Math.sin((t + 0.08) * ne),
      p = Math.cos((t - 0.16) * ne * 2),
      $ = a * (1 - d) * (1 - r),
      f =
        j(0.035 + a * 0.145 + 0.027 * c * $, 0.97, r) +
        o * (n * 0.23 - 0.085) -
        e.hurt * 0.38 +
        d * 0.105 -
        e.slope * 0.18 -
        0.065 * L +
        l * 0.27,
      M = et(
        3 * h - 6 * e.hurt,
        -56 + 3.3 * p * $ + e.landing * 7 + r * 24 + d * 4 + e.guard * 3 + h * 2 + l * 13,
      ),
      u = ee(M, Math.sin(f) * 36, -Math.cos(f) * 36 + Math.sin(e.time * 4) * 0.56),
      P = ee(u, 4 + 5 * r - e.hurt * 3, -17 + 9 * r),
      H = (c * $ + (n - 0.45) * o * 2) * 4.2;
    function A(R) {
      let g = ee(M, (R ? 1 : -1) * 2 - H * 0.36, 0),
        te = A0(Oe(t + (R ? 0 : 0.5), 1)),
        ze = et(R ? -18 - e.guard * 7 - 5 * L : 19 + e.guard * 5 + 4 * L, -6),
        aa = ve(ze, te, a);
      aa.y -= e.slope * aa.x;
      let se = j(-e.slope * 0.8, te.roll - e.slope, a),
        st = z((110 - e.vy) / 395),
        vd = R ? et(j(18, 32, st), j(-38, -12, st)) : et(j(-37, -19, st), j(-32, -24, st));
      se = j(se, R ? 0.15 : 1.08, d);
      let da = ve(aa, vd, d);
      return (
        (da = ve(da, R ? et(-49, -8) : et(31, -7), r)),
        (se = j(se, R ? 0.43 : -0.11, r)),
        { root: g, ...Pr(g, da, 32.6, 31.8, 1), roll: se }
      );
    }
    function b(R) {
      let N = R ? 1 : -1,
        g = ee(u, N * (H - 3), 4 + N * 1.1),
        te = Math.cos(ne * (t - 0.008)) * N,
        ze = ee(g, R ? 18 - 24 * te : 9 - 30 * te, 17 + 13 * te),
        aa = R ? ee(g, 29, 19) : ee(g, 34, -1),
        se = ve(aa, ze, a);
      ((se = ve(se, R ? ee(g, -25, 19) : ee(g, 34, -14), d)),
        (se = ve(se, R ? ee(g, -37, 16) : ee(g, 24, 26), r)));
      let st = e.side > 0,
        vd = st ? ee(g, 15, -36) : ee(g, 17, 32),
        da = st ? ee(g, 32, 24) : ee(g, 31, -23),
        nt = ve(vd, da, n);
      ((nt.x += Math.sin(Math.PI * n) * 26),
        e.duelMove === 'jump'
          ? ((nt.x = g.x + 18 + n * 19), (nt.y = g.y + 28 - 12 * n))
          : e.duelMove === 'dash'
            ? ((nt.x = g.x + 8 + n * 31), (nt.y = g.y - 35 + 29 * n))
            : e.duelMove === 'attack' && ((nt.x = g.x + 32), (nt.y = g.y - 6)),
        (se = ve(se, R ? nt : ee(g, -28, 15), o)),
        (se = ve(se, R ? ee(g, 21, 13) : ee(g, -21, 27), e.hurt)),
        (se = ve(se, R ? ee(g, -18, -42) : et(ur, -110), L)));
      let fe = j(-1.13, -0.72 + 0.57 * te, a);
      return (
        (fe = j(fe, 0.56, d)),
        (fe = j(fe, 2.95, r)),
        (fe = j(fe, st ? j(-2.35, 0.69, n) : j(1.21, -1.09, n), o)),
        e.duelMove === 'jump' && (fe = j(fe, j(0.97, 0.28, n), o)),
        e.duelMove === 'dash' && (fe = j(fe, j(-1.9, 0.08, n), o)),
        e.duelMove === 'attack' && (fe = j(fe, -1.38, o)),
        (fe = j(fe, -2.2, L)),
        { root: g, ...Pr(g, se, 23.5, 23.8, -1), blade: fe }
      );
    }
    return {
      hips: M,
      chest: u,
      head: P,
      lean: f,
      dip: r,
      legFar: A(!1),
      legNear: A(!0),
      armFar: b(!1),
      armNear: b(!0),
      punch: h,
      cut: n,
      attack: o,
      running: $,
      phase: t,
      victory: L,
    };
  }
  var et,
    ma,
    Mr = C(() => {
      'use strict';
      y();
      zd();
      et = (e, t) => ({ x: e, y: t });
      ma = [
        [0.35, -32.75, -6, 0.18],
        [0.48, -42, -29, 1.02],
        [0.61, -29, -43, 1.27],
        [0.74, -2, -32, 0.83],
        [0.85, 22, -25, 0.28],
        [0.95, 36, -13, -0.18],
        [1, 32, -6, -0.06],
      ];
    });
  function Q(e, t, a, d, i = 1.65) {
    let r = R0(t);
    ((e.fillStyle = a), e.fill(r), d && ((e.strokeStyle = d), (e.lineWidth = i), e.stroke(r)));
  }
  function _a(e, t, a, d) {
    (e.translate(t.x, t.y),
      e.rotate(Math.atan2(t.x - a.x, a.y - t.y)),
      e.scale(1, Math.hypot(t.x - a.x, t.y - a.y) / d));
  }
  function S0(e, t, a, d, i) {
    (e.save(),
      e.translate(t.x, t.y),
      e.rotate(a),
      Q(
        e,
        'M-5-6L4-5L6-2L13 1Q16 1 15 4L13 6L-5 6L-6 3Z',
        d ? (i ? '#b75d2e' : '#78422f') : '#392d2b',
        X,
      ),
      Q(e, 'M-5 2L2 4L15 2L13 6L-5 6Z', X),
      d
        ? Q(e, 'M-3-3L0-3L4 3H1ZM2-4L5-3L8 2L6 2ZM11 0L14 0L12 2L9 2Z', i ? '#ffd086' : '#b87f47')
        : Q(e, 'M-2-3L5-2L9 1L1 1Z', '#866048'),
      e.restore());
  }
  function Br(e, t, a, d) {
    (e.save(),
      _a(e, t.bend, t.end, 32),
      a
        ? (Q(e, 'M-6-3L6-2L7 8L4 31L-4 31L-7 13Z', d ? Od : '#bb956c', X),
          Q(e, 'M-6 2L5 3L4 7L-2 8L-1 15L-3 17L1 16L-2 24L3 22L-4 28L-6 14Z', d ? '#b67a4d' : '#644533'),
          Q(e, 'M-6 7L6 6L6 9L-6 10ZM-5 25L5 24L5 27L-5 28Z', '#81281c'),
          Q(e, 'M3 10L6 8L3 22L1 25Z', '#ffcf82'))
        : (Q(e, 'M-6-4L7-3L6 9L4 30L-5 30L-7 11Z', d ? '#31435b' : '#212f45', X),
          Q(e, 'M-7 10L6 10L5 31L-6 32Z', '#312729', X),
          Q(e, 'M-6 11L6 10L6 13L-6 14ZM2 15L4 14L3 26L0 29Z', '#76503a')),
      e.restore(),
      S0(e, t.end, t.roll, a, d),
      e.save(),
      _a(e, t.root, t.bend, 33),
      a
        ? (Q(
            e,
            'M-11-4Q-2-12 10-5L13 8L12 20L8 30Q10 38 0 38L-9 35L-8 31L-13 22L-14 8Z',
            d ? '#344a62' : '#1d3043',
            X,
            2,
          ),
          Q(e, 'M-12 0L1 1L-4 9L9 5L-3 16L-1 25L5 28L-4 31L4 37L-8 34L-7 30L-12 21Z', '#162536'),
          Q(e, 'M0 0L9-3L11 9L7 14L10 13L5 26L4 30L0 18L5 12L0 14L6 6L-2 8Z', d ? '#557188' : '#364b5e'),
          Q(e, 'M7-1L10 1L11 8L8 17L9 7L7 9L10 4Z', d ? '#b7b39b' : '#6b7b80'))
        : (Q(
            e,
            'M-10-4Q-1-10 9-6L10 12L8 23L8 32L5 37L-6 37L-8 31L-10 16Z',
            d ? '#2b4967' : '#1a3048',
            X,
          ),
          Q(e, 'M-9 0L4 4L-4 9L7 7L-4 19L2 27L-2 30L6 35L-6 36L-8 25Z', '#162438'),
          Q(e, 'M7 4L8 3L6 28L4 32L4 20Z', d ? '#ce4e30' : '#70332e')),
      e.restore());
  }
  function I0(e, t, a, d) {
    (e.save(),
      e.translate(t.head.x, t.head.y),
      e.rotate(
        0.13 * t.lean - 0.18 * d.hurt + t.running * 0.04 * Math.sin(t.phase * 12.56) - t.victory * 0.16,
      ),
      Q(e, 'M-7-3L1-6L6 13L-7 17L-9 9Z', '#b76538', X),
      Q(e, 'M-8-8L1-13L8-9L9-5L8-2L12 2L9 3L9 8L7 11L0 10L-5 6L-8 3Z', '#efa358', X),
      Q(e, 'M-1-8L5-8L7-4L4-4L8 1L6 3L3 1L-2 4L0 8L6 10L-1 10L-5 6L-6-5Z', '#b95b32'),
      Q(e, 'M7-7L8-3L6-2L10 1L7 1L4-1L0 2L2-4ZM8 6L8 9L4 9Z', '#ffda81'),
      Q(e, 'M-9-8L7-10L8-7L0-7L-2-4L-3 3L-6-1L-7 6L-12 8L-10 4L-14 4L-10-1L-12-4Z', X),
      Q(e, 'M-5-1L-3-2L-3 2L-5 2Z', '#efa051'),
      Q(e, 'M9-4L8-2L4-3L1-5L4-5ZM9 2Q5 1 1 4L-2 4L1 6L6 4L11 6L13 4L10 4Z', X),
      J(e, X, 6.6, -1.8, 1.2, 1.2),
      a === 'hero'
        ? (Q(e, 'M-12 0L-8 4L-10 8L-17 11L-13 6L-20 6L-14 4L-19 1L-12 2Z', X),
          Q(e, 'M-13 3L-8 3L-11 5L-16 5Z', '#534035'),
          Q(e, 'M-12-6L-11-14Q-3-18 8-14L10-8Q1-10-12-6Z', Hr, X, 1.7),
          Q(e, 'M-12-6L-12-11L8-13L10-7L4-7Z', X),
          Q(e, 'M-10-13L-2-15L7-14L-4-13Z', he),
          Q(e, 'M1-12L4-12L4-10L2-9Z', he))
        : (Q(e, 'M-12-7L-8-19L6-18L9-6Z', a === 'officer' ? '#a21618' : '#cb261e', X),
          Q(e, 'M-9-15L-7-18L6-17L7-15L-4-15L-5-8L-11-7Z', '#ff5d31'),
          Q(e, 'M-11-7L-8-17L-2-18L-5-11L-4-7Z', '#872126'),
          a === 'officer' && Q(e, 'M-11-10L8-9L8-7L-12-7Z', he),
          (e.lineWidth = 2.5),
          B(e, X, [-1, -19, -11, -18, -16, -9 + Math.sin(d.time * 10) * 2], !1),
          Q(e, 'M-2 5L1 9L8 10L6 14L0 12L-3 9Z', X)),
      e.restore());
  }
  function j0(e, t, a) {
    if ((e.save(), e.translate(t.hips.x, t.hips.y), e.rotate(t.lean), a === 'hero')) {
      (Q(e, 'M-14-3L-15-24Q-17-39-7-43L6-44L14-34L15-26L11-17L13-4L8 5L-13 4Z', Hr, X, 2.2),
        Q(e, 'M-13-2L-14-30L-8-41L-4-34L-1-16L11-20L2-11L12-8L10 1Z', '#8b1e1a'),
        Q(e, 'M-6-42L6-45L12-39L11-26L8-31L4-30Z', Od, X, 1),
        Q(e, 'M-5-42L6-31L8-14L6-11L4-29Z', he),
        Q(e, 'M12-35L16-28L13-17L11-16Z', '#ff9a46'),
        Q(e, 'M-15-36L-11-39L-8-30L-8-13L-11-14Z', he),
        (e.lineWidth = 1.5));
      for (let d = 0; d < 4; d++) {
        let i = -31 + d * 4.4;
        (B(e, he, [-2, i + 2, 5, i, 11, i - 0.6], !1), J(e, he, -2, i + 1, 1.5, 1.4));
      }
      (Q(e, 'M-15-11Q-2-9 13-13L15-4L-16-1Z', '#b46531', X),
        Q(e, 'M-13-8L13-11L14-9L-14-6Z', '#ffc565'),
        Q(e, 'M3-10L10-11L11-5L4-4Z', he, X, 1),
        Q(e, 'M-14-2L14-5L12 1L-12 4Z', '#bc231a', X, 1));
    } else {
      let d = a === 'officer';
      (Q(e, 'M-15-37L-6-44L10-42L16-29L12-6L17 10L-20 8L-14-12Z', d ? '#18354f' : '#2e5072', X, 2.2),
        Q(e, 'M-14-36L-8-38L-3-24L-4-19L9-17L-5-9L0 6L-18 7L-12-14Z', '#172b42'),
        Q(e, 'M-8-44H9L11-39L-6-37Z', '#c83122', X, 1),
        Q(e, 'M9-39L12-37L8 5L6 4Z', d ? he : '#bf4531'),
        Q(e, 'M-10-42L-4-43L14-17L12-10Z', d ? '#c83a1e' : '#ffe1a8', X, 1.2),
        Q(e, 'M-15-12L14-14L14-8L-15-6Z', d ? '#d04320' : '#714632', X),
        Q(e, 'M4-13L11-14L11-8L5-8Z', he, X, 0.8));
      for (let i = 0; i < 4; i++) J(e, he, 7, -34 + i * 5.3, 1.15, 1.15);
      d &&
        (Q(e, 'M-17-37L-13-42L1-40L3-34L-12-32L-15-27Z', he, X, 1.1),
        Q(e, 'M-20 6L14 8L16 10L-19 9Z', he));
    }
    e.restore();
  }
  function Tr(e, t, a, d) {
    let i = a === 'hero',
      r = i ? (d ? Od : '#d6975b') : d ? '#375b77' : '#253e55',
      s = i ? (d ? '#bd7744' : '#884832') : '#192e46';
    (e.save(),
      _a(e, t.root, t.bend, 24),
      Q(e, 'M-8-2Q-4-11 5-6L9-1L8 10L9 14L6 18L7 23Q3 31-6 26L-8 19L-7 16L-10 9Z', r, X, 1.9),
      Q(e, 'M-8-1L-4-5L-4 5L-2 10L5 4L0 13L4 11L-4 19L5 16L1 24L-6 25L-7 20L-4 16L-8 10Z', s),
      i
        ? (Q(e, 'M-7-2L-2-6L5-5L1 0L-2 1L0 6L-4 7Z', '#fff8d2'),
          Q(e, 'M-7 18L6 14L8 20L-6 24Z', r, X, 1.1))
        : (Q(e, 'M-7-4L4-7L7-4L-5 0L-8 3Z', a === 'officer' ? he : '#d0a263', X, 1),
          a === 'officer' && Q(e, 'M-7 3L7-1L8 5L-7 8Z', '#ecb751')),
      e.restore(),
      e.save(),
      _a(e, t.bend, t.end, 24),
      Q(e, 'M-6-1L-1-5L6-3L6 5L4 21L-4 22L-7 7Z', i ? '#d9813d' : r, X),
      Q(e, 'M-6 1L-1 1L1 9L5 8L1 11L0 21L-4 20Z', i ? '#9d4628' : s),
      i
        ? Q(e, 'M3-2L6 1L3 18L2 7Z', '#ffce78')
        : (Q(e, 'M-6 13L5 11L5 19L-5 20Z', '#c83c26', X, 1),
          a === 'officer' && Q(e, 'M-6 11L6 10L5 13L-6 15Z', he)),
      e.restore(),
      e.save(),
      e.translate(t.end.x, t.end.y),
      d && a !== 'sentinel'
        ? (e.rotate(t.blade),
          Q(e, 'M-10-2L0-2L3-6L9-6L8-2Q34 3 55-4Q42 6 8 5L9 8L4 8L2 2L-10 2Z', X, X),
          Q(e, 'M9-1Q35 3 53-3Q39 5 9 4Z', '#fff4cf'),
          Q(e, 'M9-1L32 1L11 2Z', '#9ba8a2'),
          Q(e, 'M4-6H7V7H4ZM-10-2H-6V2H-10Z', he))
        : d &&
          (Q(e, 'M-26 1L-19-4L52-5L53-1L-9 2L-23 9Z', '#835032', X, 2),
          Q(e, 'M0-5L57-6V-3L3-2Z', '#525864', X, 1)),
      Q(e, 'M-5-3L0-6L5-3L6 2L1 6L-4 4Z', '#d67c3c', X, 1.55),
      Q(e, 'M-4-3L0-5L4-2L0-2L-1 2Z', '#ffc46f'),
      e.restore());
  }
  function g0(e, t, a) {
    let d = t.hips.x - 10,
      i = t.hips.y - 4,
      r = a.time * 16,
      s = 24 + 33 * I(a.speed / 345),
      o = 12 - 12 * t.running + 7 * Math.sin(r) + a.vy * 0.034,
      n = i + o - 2;
    (e.beginPath(),
      e.moveTo(d + 7, i - 5),
      e.bezierCurveTo(d - 18, i + 12 * Math.cos(r - 0.8), d - s * 0.61, n - 18, d - s, n),
      e.lineTo(d - s + 12, n + 1),
      e.lineTo(d - s + 6, n + 8),
      e.bezierCurveTo(d - s * 0.7, n - 7, d - 15, i + 7 + 10 * Math.cos(r - 0.8), d + 6, i + 3),
      (e.fillStyle = '#d52615'),
      e.fill(),
      (e.lineWidth = 1.7),
      (e.strokeStyle = '#4e1c19'),
      e.stroke(),
      B(e, '#ff8c33', [
        d,
        i - 3,
        d - 19,
        i + 7 * Math.cos(r - 0.8),
        d - s + 14,
        n - 3,
        d - s * 0.58,
        n - 2,
      ]));
  }
  function E0(e, t, a, d) {
    let i = Oa - a.attack;
    if (i < 0.075 || i > 0.319) return;
    let r = [],
      s = [],
      o = Math.min(0.11, i - 0.051);
    for (let n = 0; n <= 7; n++) {
      let h = (o * n) / 7,
        l =
          n === 0
            ? t.armNear
            : qd({ ...a, attack: a.attack + h, distance: a.distance - a.speed * h, time: a.time - h })
                .armNear,
        L = Math.cos(l.blade),
        c = Math.sin(l.blade),
        p = l.end.x - h * a.speed + 3 * c,
        $ = l.end.y + h * a.vy - 3 * L,
        f = 55 - 14 * Math.sin((Math.PI * n) / 7);
      (r.push(p + 55 * L, $ + 55 * c), s.unshift(p + f * L, $ + f * c));
    }
    (e.save(),
      (e.globalAlpha *= z((0.32 - i) / 0.067) * z((i - 0.075) / 0.06)),
      B(e, d ? '#ffca5e8a' : '#ff6e4357', [...r, ...s]),
      (e.lineWidth = 3.3),
      B(e, d ? '#fff8cb' : '#ff995e', r, !1),
      (e.lineWidth = 1.1),
      B(e, d ? '#ffefaa' : '#ff9153', s, !1),
      e.restore());
  }
  function ed(e, t, a) {
    let d = qd(t),
      i = a === 'hero';
    ((e.lineJoin = 'round'),
      (e.lineCap = 'round'),
      i && g0(e, d, t),
      Tr(e, d.armFar, a, !1),
      Br(e, d.legFar, i, !1),
      Br(e, d.legNear, i, !0),
      j0(e, d, a),
      I0(e, d, a, t),
      d.attack && t.duelMove !== 'attack' && E0(e, d, t, i),
      Tr(e, d.armNear, a, !0));
  }
  var X,
    he,
    Od,
    Hr,
    xd,
    R0,
    _d = C(() => {
      'use strict';
      y();
      Mr();
      zd();
      Qe();
      ((X = '#101c25'),
        (he = '#ffcd67'),
        (Od = '#fff2c2'),
        (Hr = '#e43019'),
        (xd = new Map()),
        (R0 = (e) => (xd.has(e) || xd.set(e, new Path2D(e)), xd.get(e))));
    });
  function D(e, t, a, d) {
    ((e.lineWidth = a), B(e, t, d, !1));
  }
  function S(e, t, a, d = '', i = 1.2) {
    let r = new Path2D(t);
    ((e.fillStyle = a), e.fill(r), d && ((e.strokeStyle = d), (e.lineWidth = i), e.stroke(r)));
  }
  function V(e, t, a, d, i, r) {
    ((e.fillStyle = t), e.fillRect(a, d, i, r));
  }
  function q(e, t, a, d, i) {
    let r = e.createRadialGradient(t, a, 0, t, a, d);
    (r.addColorStop(0, i),
      r.addColorStop(1, i.slice(0, 7) + '00'),
      (e.fillStyle = r),
      e.fillRect(t - d, a - d, d * 2, d * 2));
  }
  function Zt(e, t, a, d, i, r = !1, s = !1) {
    let o = r
      ? ['#63584d', '#70624e', '#524e48', '#444647', '#373e41', '#474948', '#9b784d']
      : ['#fed68e', '#f5ca80', '#eeb673', '#de9e5b', '#ffdfa0', '#ffdfa0', '#e3a666'];
    (V(e, r ? '#222d32' : '#a36440', 0, -a, t, a),
      e.save(),
      e.beginPath(),
      e.rect(0, -a, t, a),
      e.clip());
    let h = 0;
    for (let l = -a; l < 0;) {
      let L = d * (0.8 + i() * 0.48);
      for (let c = -d * i(); c < t;) {
        let p = d * (1.1 + i() * 2.2),
          $ = 0.16 * d * i(),
          f = d * (s ? 0.047 : 0.095),
          M = c + p - f,
          u = l + L - f,
          P = o[Math.floor(i() * (o.length - 0.6))];
        if (
          (B(e, P, [
            c + $,
            l + $ * 0.3,
            M - $,
            l,
            M,
            l + $,
            M - 0.2 * $,
            u - $,
            M - $ * 1.2,
            u,
            c + $ * 0.4,
            u - $ * 0.35,
            c,
            u - $,
            c,
            l + $,
          ]),
          i() < 0.62 &&
            B(e, r ? '#c7996250' : '#ffeabaaf', [
              c + $,
              l + $ * 0.3,
              M - $,
              l,
              c + $ * 0.6,
              l + 0.06 * d,
              c + 0.06 * d,
              l + L * 0.6,
            ]),
          s)
        ) {
          for (let H = 0; H < 3; H++) {
            let A = c + i() * p,
              b = l + L * i(),
              R = 0.7 + i() * 2.5;
            B(e, i() < 0.5 ? '#15242d48' : '#ffe8aa66', [
              A,
              b,
              A + R,
              b - 0.8,
              A + R * 0.56,
              b + 0.19,
              A - 0.7,
              b + 0.62,
            ]);
          }
          if (i() < 0.26)
            for (let H = 0; H < 6; H++) {
              let A = c + 2 + H * 1.9;
              B(e, r ? '#18232a8d' : '#77473277', [A, u, A + L * 0.46, u - i() * L * 0.75, A + 1, u]);
            }
        }
        c += p;
      }
      (s && V(e, r ? '#d69a6066' : '#fff3b58c', h++ % 2 ? 0 : t - d * 1.2, l, d * 1.2, L * 0.94),
        (l += L));
    }
    e.restore();
  }
  function td(e, t, a, d, i, r = !1) {
    (e.save(), e.translate(t, a), e.scale(d / 24, i / 48));
    let s = r ? '#9b734d' : '#ffecaf';
    S(e, 'M-16 2V-35C-15-59 15-58 16-35V2Z', r ? '#242e32' : '#8b5536', T, 1.1);
    for (let o = 0; o < 7; o++) {
      let n = (o - 3) * 0.45;
      (e.save(),
        e.translate(0, -35),
        e.rotate(n),
        B(e, o === 3 ? s : r ? '#765d45' : '#dfa258', [-2.7, -12, -3.4, -18, 2.8, -18, 2.4, -11]),
        e.restore());
    }
    (S(e, 'M-12 0V-35C-11-52 11-52 12-35V0Z', T),
      S(e, 'M-12 0V-33Q-10-43-5-43L-6-5H11L12 0Z', r ? '#a65a29' : '#5d4030'),
      B(e, r ? '#4d4640' : '#af713e', [-14, 1, 15, 1, 17, 6, -14, 8]),
      V(e, s, -17, -2, 34, 4),
      D(e, T, 2.25, [-17, 2, 17, 2, 16, 5]),
      e.restore());
  }
  function Z0(e) {
    B(e, T, [-120, -251, -20, -332, 19, -333, 117, -260, 102, -249, 25, -266, -98, -242]);
    let t = [
      [-118, -256, 24, -273, -10, -331, 18, -332],
      [24, -273, 118, -257, 18, -332, 20, -332],
    ];
    for (let [a, [d, i, r, s, o, n, h, l]] of t.entries()) {
      let L = (c, p) => [j(j(d, r, c), j(o, h, c), p), j(j(i, s, c), j(n, l, c), p)];
      B(e, a ? '#6e281f' : '#c63b1b', [d, i, r, s, h, l, o, n]);
      for (let c = 0; c < 8; c++) {
        let p = c / 8,
          $ = p + 0.125,
          f = 18 - c * 2;
        for (let M = 0; M < f; M++) {
          let u = M / f,
            P = (M + 1) / f;
          (B(e, a ? (M % 3 ? '#291f24' : '#472126') : M % 2 ? '#8a2d19' : '#a82e17', [
            ...L(u, p),
            ...L(P, p),
            ...L(u + 0.36 / f, $),
          ]),
            B(e, a ? '#b13c1c' : '#f4792a', [...L(u, p), ...L(u + 0.08 / f, p), ...L(u + 0.8 / f, $)]));
        }
        D(e, a ? '#231f26' : '#6d2c22', 1, [...L(0, p), ...L(1, p)]);
      }
    }
    (D(e, T, 4, [-120, -252, -12, -334, 19, -334, 119, -257]),
      D(e, '#ffc66f', 3, [-118, -254, -10, -331, 16, -331, 24, -274]),
      D(e, '#ff802f', 2, [-117, -255, 26, -272]));
  }
  function ad(e) {
    let t = F(553);
    (e.save(), (e.lineJoin = 'round'), B(e, T, [-109, 22, -103, -254, 27, -273, 105, -254, 111, 20]));
    for (let a of [!1, !0]) {
      let d = a ? 76 : 125;
      (e.save(),
        a ? e.transform(1, 0.2, 0.012, 1, 26, -9) : e.transform(1, -0.14, -0.011, 1, -101, 9),
        Zt(e, d, 256, 10.4, t, a, !0),
        a
          ? B(e, '#101f2be5', [17, 0, 51, -120, 43, -117, 74, -238, 80, -230, 80, 0])
          : B(e, '#862e1740', [0, -35, 117, -151, 94, -99, 125, -136, 126, 0, 0, 0]));
      for (let i = 0; i < 2; i++) {
        let r = -154 - i * 70;
        (B(e, T, [0, r - 4, d, r - 3, d, r + 3, 5, r + 4]),
          V(e, a ? '#86684b' : Jr, -2, r - 5, d + 4, 4),
          B(e, a ? '#12212c70' : '#62342188', [0, r + 2, d, r + 1, d, r + 5, 0, r + 9]));
      }
      V(e, T, 0, -252, d, 16);
      for (let i = 2; i < d; i += 15)
        (B(e, T, [i, -244, i + 12, -243, i + 11, -228, i + 5, -226]),
          B(e, a ? '#795134' : '#c5662b', [i, -242, i + 9, -243, i + 3, -229]),
          V(e, a ? '#deb064' : '#fbd578', i, -242, 3, 8));
      if (a) {
        td(e, 37, -172, 21, 41, !0);
        for (let i of [14, 49]) V(e, T, i, -119, 7, 24);
        for (let i = 0; i < 68; i++) {
          let r = 8 + t() * 55,
            s = -201 + t() * 187;
          B(e, '#15242d96', [r, s, r + 14, s - 22, r + 1.55, s]);
        }
      } else {
        (td(e, 34, -170, 24, 43), td(e, 90, -170, 24, 43));
        for (let i of [19, 98]) (V(e, '#fff2b6', i, -109, 9, 25), V(e, T, i, -110, 7, 24));
        td(e, 62, 1, 33, 69);
        for (let i = 0; i < 7; i++)
          V(
            e,
            i % 2 ? '#50352a' : '#71452a',
            51 + i * 3,
            -44 + Math.abs(i - 3) * 2,
            2,
            44 - Math.abs(i - 3) * 2,
          );
        (V(e, T, 47, -14, 30, 3), V(e, T, 47, -32, 30, 3));
        for (let i = 0; i < 21; i++) V(e, i % 2 ? Jr : '#ffe5a1', 0, -233 + i * 10.2, 2 + t() * 6, 8.7);
        D(
          e,
          '#6f4832',
          1.5,
          [4, -136, 14, -128, 13, -122, 32, -115, 30, -95, 39, -88, 31, -83, 39, -69],
        );
      }
      e.restore();
    }
    (Z0(e), e.restore());
  }
  var T,
    Jr,
    tt = C(() => {
      'use strict';
      Qe();
      y();
      ((T = '#15242d'), (Jr = '#ffdfa1'));
    });
  function Dt(e, t, a = 0) {
    let d = 1 / 0,
      i;
    for (let [r, s] of e.entries()) {
      let o = I(s.closest(t).d, a, s.length - a),
        n = s.at(o),
        h = k(t, n);
      h < d && ((d = h), (i = { ...n, road: r, d: o }));
    }
    return i;
  }
  function hd(e, t, a, d, i, r, s, o, n, h) {
    return {
      name: e,
      roman: t,
      when: a,
      aim: d,
      after: i,
      money: r,
      roads: s.map((l) => new Ct(l)),
      sites: o.map(([l, L]) => K(l, L)),
      start: K(...n),
      waves: h,
    };
  }
  function Ir(e) {
    let t = [],
      a = [];
    for (let [d, i, r, s = 0.91, o = 0] of e.groups) {
      t[d] = (t[d] ?? 0) + o;
      for (let n = 0; n < r; n++) (a.push({ road: d, kind: i, time: t[d] }), (t[d] += s));
    }
    return a.sort((d, i) => d.time - i.time);
  }
  function jr(e, t) {
    let a = Vt[e];
    if (t < a.waves.length) return a.waves[t];
    let d = [
        'line',
        'horse',
        'guard',
        'standard',
        'scout',
        'guard',
        'line',
        'horse',
        'guard',
        'standard',
        'horse',
      ],
      i = [],
      r = t - a.waves.length;
    for (let s = 0; s < a.roads.length; s++)
      for (let o = 0; o < 4; o++) {
        let n = d[(r * 3 + s * 2 + o + e) % d.length];
        i.push([s, n, n === 'standard' ? 2 : n === 'line' ? 10 : 6, 0.69, 0.2 * s]);
      }
    return (r % 4 === 3 && i.push([r % a.roads.length, 'chief', 1]), W('Beskrajna straža', ...i));
  }
  var K,
    k,
    Ht,
    Rr,
    Sr,
    Ct,
    W,
    rn,
    Qr,
    Ar,
    hi,
    Vt,
    ca,
    at = C(() => {
      'use strict';
      y();
      ((K = (e, t) => ({ x: e, y: t })),
        (k = (e, t) => Math.hypot(e.x - t.x, e.y - t.y)),
        (Ht = (e, t, a) => K(j(e.x, t.x, a), j(e.y, t.y, a))),
        (Rr = 1e3),
        (Sr = 600),
        (Ct = class {
          dots = [];
          length = 0;
          constructor(t) {
            let a = t.map(([i, r]) => K(i, r)),
              d = (i) => {
                let r = this.dots.at(-1);
                if (r) {
                  let s = k(i, r);
                  if (s < 0.001) return;
                  this.length += s;
                }
                this.dots.push({ ...i, d: this.length });
              };
            d(a[0]);
            for (let i = 1; i < a.length - 1; i++) {
              let r = a[i],
                s = a[i - 1],
                o = a[i + 1],
                n = Math.min(94, 0.48 * k(r, s), 0.48 * k(r, o)),
                h = Ht(r, s, n / k(r, s)),
                l = Ht(r, o, n / k(r, o));
              for (let L = 0; L <= 12; L++) {
                let c = L / 12;
                d(Ht(Ht(h, r, c), Ht(r, l, c), c));
              }
            }
            d(a.at(-1));
          }
          at(t, a = 0) {
            let d = 0,
              i = this.dots.length - 1;
            for (; i - d > 1;) {
              let l = (i + d) >> 1;
              this.dots[l].d <= t ? (d = l) : (i = l);
            }
            let r = this.dots[d],
              s = this.dots[i],
              o = s.d - r.d,
              n = I((t - r.d) / o),
              h = a / o;
            return K(j(r.x, s.x, n) - (s.y - r.y) * h, j(r.y, s.y, n) + (s.x - r.x) * h);
          }
          closest(t) {
            let a = 1 / 0,
              d = 0;
            for (let i = 1; i < this.dots.length; i++) {
              let r = this.dots[i - 1],
                s = this.dots[i],
                o = s.x - r.x,
                n = s.y - r.y,
                h = I(((t.x - r.x) * o + (t.y - r.y) * n) / (o * o + n * n)),
                l = (t.x - r.x - h * o) ** 2 + (t.y - r.y - h * n) ** 2;
              l < a && ((a = l), (d = j(r.d, s.d, h)));
            }
            return { ...this.at(d), d };
          }
        }));
      W = (e, ...t) => ({ title: e, groups: t });
      ((rn = [
        [0, 306],
        [140, 302],
        [227, 142],
        [422, 115],
        [467, 262],
        [323, 435],
        [439, 510],
        [639, 478],
        [647, 229],
        [772, 166],
        [846, 304],
        [974, 306],
      ]),
        (Qr = [
          [480, 318],
          [620, 318],
          [698, 470],
          [836, 425],
          [832, 280],
          [973, 248],
        ]),
        (Ar = [
          [676, 300],
          [782, 320],
          [854, 169],
          [969, 171],
        ]),
        (hi = [
          [710, 325],
          [778, 198],
          [861, 312],
          [976, 313],
        ]),
        (Vt = [
          hd(
            'Grahovo',
            'I',
            'Početak jula 1876.',
            'Sačuvaj prilaz selu.',
            'S Grahova su crnogorski bataljoni krenuli prema Hercegovini. Na putu su im se pridružili hercegovački ustanici.',
            225,
            [rn],
            [
              [248, 286],
              [365, 209],
              [133, 413],
              [484, 385],
              [292, 529],
              [557, 152],
              [733, 335],
              [752, 498],
            ],
            [808, 248],
            [
              W('Izvidnica', [0, 'line', 7, 1.18]),
              W('U trku', [0, 'line', 4], [0, 'scout', 6, 0.68]),
              W('Zbijeni redovi', [0, 'line', 9, 0.57], [0, 'guard', 2, 1.1], [0, 'scout', 4]),
              W('Garda', [0, 'guard', 3], [0, 'line', 6, 0.63], [0, 'guard', 2], [0, 'scout', 5, 0.51]),
              W(
                'Pod barjakom',
                [0, 'standard', 1],
                [0, 'guard', 4, 0.84],
                [0, 'line', 10, 0.48],
                [0, 'scout', 7, 0.58],
                [0, 'guard', 2],
              ),
            ],
          ),
          hd(
            'Bišina',
            'II',
            'Jul 1876.',
            'Zadrži oba prilaza mostu.',
            'Poslije neuspjeha kod Bišine, nedaleko od Nevesinja, Sjeverni odred povukao se prema crnogorskoj granici.',
            285,
            [
              [[0, 146], [167, 134], [293, 269], [322, 107], [441, 125], ...Qr],
              [[0, 469], [148, 467], [230, 330], [324, 505], [455, 465], ...Qr],
            ],
            [
              [148, 249],
              [331, 356],
              [379, 226],
              [272, 537],
              [594, 197],
              [595, 438],
              [741, 325],
              [839, 539],
              [846, 125],
            ],
            [562, 318],
            [
              W('Dvije staze', [0, 'line', 7, 1.08], [1, 'line', 7, 1, 1.5]),
              W('Brza smjena', [1, 'scout', 8, 0.75], [0, 'guard', 3, 1.6, 0.8], [0, 'line', 5]),
              W(
                'Prvi konjanici',
                [0, 'horse', 3, 1.9],
                [1, 'line', 10, 0.76, 0.8],
                [0, 'scout', 6, 0.68],
              ),
              W(
                'Prolaz kroz šumu',
                [1, 'standard', 1],
                [0, 'guard', 5, 1.25],
                [1, 'line', 11, 0.64],
                [0, 'horse', 3, 1.15],
              ),
              W(
                'S obje strane',
                [0, 'horse', 5, 1.05],
                [1, 'guard', 5, 1.15],
                [1, 'scout', 9, 0.48],
                [0, 'line', 8, 0.6],
              ),
              W(
                'Preko mosta',
                [1, 'guard', 5, 0.95],
                [0, 'standard', 1],
                [0, 'line', 12, 0.6],
                [1, 'horse', 5, 1],
                [0, 'guard', 4],
                [1, 'scout', 5],
              ),
            ],
          ),
          hd(
            'Vrbica',
            'III',
            '27. jul 1876. · Predveče',
            'Odbrani logor prije svitanja.',
            'Uoči bitke crnogorski borci i hercegovački ustanici okupili su se kod sela Vrbice. Osmanska vojska stigla je u Bileću.',
            315,
            [
              [[0, 184], [178, 162], [267, 366], [466, 382], [421, 129], [595, 126], ...Ar],
              [[0, 460], [201, 481], [295, 272], [394, 205], [521, 493], [702, 482], ...Ar],
            ],
            [
              [113, 303],
              [271, 158],
              [365, 304],
              [378, 491],
              [535, 256],
              [592, 372],
              [692, 134],
              [801, 444],
              [911, 308],
            ],
            [696, 301],
            [
              W('U sumrak', [0, 'line', 7, 0.76], [1, 'scout', 7, 0.84, 0.85], [0, 'guard', 2]),
              W(
                'Noćna straža',
                [1, 'guard', 5, 1.2],
                [0, 'horse', 4, 1.55],
                [1, 'line', 6, 0.75],
                [0, 'scout', 5, 0.6],
              ),
              W(
                'Osmanski barjaci',
                [0, 'standard', 1],
                [1, 'standard', 1, 1, 2],
                [0, 'line', 10, 0.62],
                [1, 'line', 11, 0.58],
                [0, 'horse', 3],
              ),
              W(
                'Konjica',
                [1, 'horse', 6, 1.18],
                [0, 'guard', 6, 1.12],
                [0, 'scout', 8, 0.48],
                [1, 'horse', 3, 0.92],
              ),
              W(
                'Među borovima',
                [0, 'line', 14, 0.53],
                [1, 'guard', 6, 1.07, 1],
                [0, 'standard', 2, 1.3],
                [1, 'horse', 5, 1.08],
                [0, 'guard', 4],
              ),
              W(
                'Pred zoru',
                [0, 'guard', 6, 0.84],
                [1, 'horse', 6, 1.4],
                [1, 'scout', 10, 0.48],
                [0, 'horse', 4, 0.87],
                [0, 'guard', 4],
              ),
              W(
                'Napad na logor',
                [1, 'guard', 5, 0.9],
                [0, 'standard', 2, 1.6],
                [0, 'guard', 7, 0.84],
                [1, 'standard', 1],
                [1, 'line', 12, 0.48],
                [0, 'horse', 6, 0.99],
                [1, 'horse', 5, 0.96],
              ),
            ],
          ),
          hd(
            'Vučji do',
            'IV',
            '28. jul 1876. · Jutro',
            'Izdrži osam talasa i sačuvaj barjak.',
            'Na Vučjem dolu crnogorska vojska i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
            365,
            [
              [[0, 112], [170, 105], [310, 247], [363, 99], [609, 122], ...hi],
              [[0, 306], [168, 309], [327, 432], [479, 238], [569, 308], ...hi],
              [[0, 499], [179, 503], [284, 392], [452, 496], [621, 482], ...hi],
            ],
            [
              [126, 209],
              [129, 406],
              [280, 96],
              [314, 305],
              [428, 188],
              [509, 383],
              [578, 223],
              [705, 502],
              [820, 410],
              [878, 142],
            ],
            [730, 282],
            [
              W(
                'Tri pravca',
                [0, 'line', 7, 1.09],
                [1, 'line', 6, 0.97, 2.1],
                [2, 'scout', 7, 0.83, 1],
                [1, 'guard', 2],
              ),
              W(
                'Prvi pritisak',
                [0, 'scout', 6, 0.8],
                [1, 'guard', 5, 1.3],
                [2, 'horse', 5, 1.28, 0.92],
                [0, 'line', 6, 0.7],
                [1, 'scout', 5, 0.68],
              ),
              W(
                'Na visoravni',
                [0, 'guard', 6, 1.23],
                [1, 'standard', 2, 1.8],
                [1, 'line', 9, 0.69],
                [2, 'line', 10, 0.83],
                [0, 'horse', 3],
              ),
              W(
                'Konjanici iz doline',
                [0, 'horse', 6, 1.27],
                [1, 'horse', 5, 1.06, 1.65],
                [2, 'horse', 6, 1.06, 3.2],
                [1, 'guard', 5],
              ),
              W(
                'Zastave u dimu',
                [2, 'standard', 2, 1.25],
                [2, 'line', 12, 0.58],
                [1, 'guard', 7, 1.05],
                [0, 'line', 10, 0.67],
                [1, 'horse', 4],
                [0, 'guard', 4],
              ),
              W(
                'Juriš garde',
                [0, 'guard', 7, 1.03],
                [1, 'guard', 6, 1.12, 0.7],
                [2, 'guard', 6, 1.08, 1],
                [0, 'scout', 8, 0.51],
                [1, 'horse', 6, 0.8],
                [2, 'line', 6, 0.59],
              ),
              W(
                'Obruč',
                [0, 'standard', 2],
                [1, 'horse', 7, 1.19],
                [2, 'standard', 2, 1.3],
                [0, 'guard', 7, 0.91],
                [2, 'guard', 7, 0.91],
                [1, 'line', 10, 0.48],
                [0, 'horse', 5, 1.3],
                [2, 'horse', 5, 1.1],
              ),
              W(
                'Zapovjednik',
                [0, 'guard', 5, 1.17],
                [1, 'line', 7, 0.67],
                [2, 'guard', 5, 1.2],
                [1, 'chief', 1, 1, 1.2],
                [0, 'horse', 6, 1.1],
                [2, 'standard', 1],
                [2, 'horse', 5, 1.15],
                [1, 'guard', 7, 0.85],
                [2, 'scout', 7, 0.57],
                [0, 'line', 10, 0.49],
              ),
            ],
          ),
        ]),
        (ca = {
          line: {
            name: 'Pješak',
            hp: 65,
            speed: 65,
            reward: 9,
            cost: 1,
            hit: 9,
            info: 'Napreduje u velikim grupama.',
          },
          scout: {
            name: 'Izviđač',
            hp: 43,
            speed: 108,
            reward: 7,
            cost: 1,
            hit: 6,
            info: 'Brz i lak. Zvonik ga usporava.',
          },
          guard: {
            name: 'Gardista',
            hp: 170,
            speed: 49,
            reward: 14,
            cost: 2,
            hit: 18,
            info: 'Otporniji na kule. Zadrži ga kod gradine.',
          },
          horse: {
            name: 'Konjanik',
            hp: 123,
            speed: 121,
            reward: 13,
            cost: 2,
            hit: 21,
            info: 'Juri prema barjaku. Zaustavi ga pojačanjem.',
          },
          standard: {
            name: 'Barjaktar',
            hp: 152,
            speed: 55,
            reward: 15,
            cost: 2,
            hit: 12,
            info: 'Ubrzava obližnje osmanske jedinice.',
          },
          chief: {
            name: 'Zapovjednik',
            hp: 1990,
            speed: 46,
            reward: 110,
            cost: 20,
            hit: 64,
            info: 'Ako se probije do barjaka, bitka je izgubljena.',
          },
        }));
    });
  var Li,
    dt,
    fa = C(() => {
      'use strict';
      at();
      ((Li = ['coins', 'stone', 'hearts', 'time']),
        (dt = () => ({ coins: 0, stone: 0, hearts: 0, time: 0 })));
    });
  function kr(e, t, a) {
    return {
      x: t.x,
      y: t.y,
      id: e,
      hp: a,
      max: a,
      swing: 0,
      hurt: 0,
      run: 0,
      stride: 0,
      faceX: 1,
      faceY: 0,
      rest: 0,
      fighting: !1,
    };
  }
  function Cr(e, t) {
    let a = e.swing;
    return (
      (e.rest = Math.max(0, e.rest - t)),
      (e.swing = Math.max(0, e.swing - t)),
      (e.hurt = Math.max(0, e.hurt - t)),
      (e.run *= Math.exp(-16 * t)),
      (e.fighting = !1),
      a > Zr && e.swing <= Zr
    );
  }
  function $i(e, t) {
    let a = k(t, e);
    a < 0.1 || ((e.faceX = (t.x - e.x) / a), (e.faceY = (t.y - e.y) / a));
  }
  function Vr(e, t) {
    let a = k(e, t);
    a && ($i(e, t), (e.stride += a), (e.x = t.x), (e.y = t.y), (e.run = 1));
  }
  function mi(e, t, a, d, i = 0) {
    let r = k(e, t);
    if (r <= i + 0.2) return;
    let s = I((r - i) / 19, 0.32, 1),
      o = Math.min(r - i, a * d * s) / r;
    Vr(e, K(e.x + (t.x - e.x) * o, e.y + (t.y - e.y) * o));
  }
  var ae,
    Er,
    nn,
    Ld,
    on,
    ci,
    Lt,
    ln,
    Zr,
    md,
    fi = C(() => {
      'use strict';
      y();
      at();
      fa();
      ((ae = 1 / 60),
        (Er = 20),
        (nn = ['tower', 'company', 'keep', 'bell']),
        (Ld = {
          tower: {
            name: 'Kula',
            short: 'Brz napad',
            detail: 'Brzo pogađa po jednog protivnika.',
            price: [70, 95, 150],
            range: [190, 214, 238],
            damage: [23, 40, 63],
            period: [0.75, 0.68, 0.59],
          },
          company: {
            name: 'Četa',
            short: 'Zadržava',
            detail: 'Borci izlaze na put i zadržavaju protivnike. Mjesto okupljanja možeš pomjeriti.',
            price: [80, 105, 140],
            range: [185, 210, 244],
            damage: [13, 20, 28],
            period: [0.98, 0.88, 0.8],
          },
          keep: {
            name: 'Gradina',
            short: 'Po grupi',
            detail: 'Udarcem u zemlju pogađa cijelu grupu.',
            price: [115, 145, 195],
            range: [179, 206, 226],
            damage: [47, 79, 115],
            period: [2.32, 2.08, 1.87],
          },
          bell: {
            name: 'Zvonik',
            short: 'Usporava',
            detail: 'Zvuk zvona usporava i slabi sve protivnike u dometu.',
            price: [95, 110, 165],
            range: [147, 172, 191],
            damage: [7, 12, 19],
            period: [1.72, 1.59, 1.43],
          },
        }),
        (on = { aid: 24, slide: 32 }),
        (ci = [0.34, 0.46, 0.55]),
        (Lt = (e, t, a) => {
          let d = Ld[e],
            i = t - 1;
          return {
            range: d.range[i],
            damage: Math.round(d.damage[i] * (e === 'company' ? 1 : 1 + 0.06 * a.stone)),
            period: d.period[i],
          };
        }),
        (ln = K(0, 0)));
      Zr = 0.405 - 0.15;
      md = class {
        stage;
        field;
        endless;
        perks;
        mode = 'plan';
        cash;
        hp = Er;
        score = 0;
        kills = 0;
        wave = 0;
        cleared = 0;
        time = 0;
        countdown = 0;
        span = 1;
        flash = 0;
        powers = { aid: 0, slide: 0 };
        bases;
        enemies = [];
        friends = [];
        shots = [];
        hero;
        future = [];
        emit;
        #t = 0;
        #e;
        #a = 0;
        constructor(t = 0, a = dt(), d = !1, i = () => {}) {
          ((this.stage = t),
            (this.field = Vt[t]),
            (this.endless = d),
            (this.perks = { ...a }),
            (this.emit = i),
            (this.cash = this.field.money + 25 * a.coins),
            (this.bases = this.field.sites.map(() => null)),
            (this.#e = F(1876 + t * 407)));
          let r = Dt(this.field.roads, this.field.start);
          ((this.hero = this.addFriend('hero', r, r, 0, null)), (this.hero.faceX = -1));
        }
        stream() {
          return { seed: this.#e.state(), sequence: this.#t };
        }
        restoreStream(t, a) {
          ((this.#e = F(t)), (this.#t = a));
        }
        get over() {
          return this.mode === 'lost' || this.mode === 'won';
        }
        get stars() {
          return this.mode === 'won' ? 1 + +(this.hp >= 14) + +(this.hp === Er) : 0;
        }
        get last() {
          return !this.endless && this.wave >= this.field.waves.length;
        }
        get available() {
          return !this.over && !this.last && this.future.length === 0;
        }
        get reward() {
          return this.available && this.wave > 0 ? Math.ceil(this.countdown * 1.7) : 0;
        }
        get priceFactor() {
          return this.mode === 'plan' ? 1 : 0.7;
        }
        get boss() {
          return this.enemies.find((t) => t.kind === 'chief' && t.hp > 0);
        }
        get exit() {
          return this.field.roads[0].dots.at(-1);
        }
        get upcoming() {
          return this.last ? null : jr(this.stage, this.wave);
        }
        refund(t) {
          return Math.round(t.spent * this.priceFactor);
        }
        cooldown(t) {
          return on[t] * (1 - 0.1 * this.perks.time);
        }
        tap(t) {
          return Dt(this.field.roads, t, 42);
        }
        call() {
          if (!this.available) return !1;
          let t = this.upcoming,
            a = this.reward;
          ((this.cash += a), (this.score += a * 4), (this.mode = 'active'), this.wave++);
          let d = Ir(t);
          return (
            (this.future = d.map((i) => ({ ...i, time: this.time + 0.38 + i.time, wave: this.wave }))),
            (this.span = this.countdown = d.at(-1).time + 11.8 + Math.max(0, 3 - this.stage)),
            this.emit('start', this.field.roads[d[0].road].dots[0], a),
            !0
          );
        }
        build(t, a) {
          return this.construct(t, a, Ld[a]?.price[0]);
        }
        construct(t, a, d) {
          if (this.over || !this.field.sites[t] || this.bases[t] || !nn.includes(a)) return !1;
          let i = this.field.sites[t];
          if (this.cash < d) return !1;
          this.cash -= d;
          let r = {
            ...i,
            index: t,
            kind: a,
            level: 1,
            spent: d,
            cd: 0,
            kick: 0,
            born: this.time,
            priority: 'first',
            flag: this.tap(i),
            hits: 0,
          };
          return ((this.bases[t] = r), a === 'company' && this.muster(r), this.emit('build', r, -d), !0);
        }
        upgrade(t) {
          let a = this.bases[t];
          return a ? this.improve(t, Ld[a.kind].price[a.level]) : !1;
        }
        improve(t, a) {
          let d = this.bases[t];
          return !d || this.over || d.level >= 3 || a > this.cash
            ? !1
            : ((this.cash -= a),
              (d.spent += a),
              d.level++,
              (d.born = this.time),
              (d.cd = 0),
              d.kind === 'company' && this.muster(d),
              this.emit('upgrade', d, -a),
              !0);
        }
        sell(t) {
          let a = this.bases[t];
          if (!a || this.over) return !1;
          let d = this.refund(a);
          return (
            (this.cash += d),
            (this.bases[t] = null),
            (this.friends = this.friends.filter((i) => i.base !== a)),
            this.emit('sell', a, d),
            !0
          );
        }
        order(t, a, d = -1) {
          if (this.over) return !1;
          let i = this.tap(a);
          if (t === 'rally') {
            let r = this.bases[d];
            if (!r || r.kind !== 'company' || k(r, i) > Lt(r.kind, r.level, this.perks).range) return !1;
            r.flag = i;
            for (let s of this.friends)
              s.base === r && this.direct(s, this.formation(i, s.slot, r.level + 1));
          } else if (t === 'hero') {
            if (this.hero.hp <= 0) return !1;
            this.direct(this.hero, i);
          } else {
            if (this.mode !== 'active' || this.powers[t] > 0) return !1;
            if (((this.powers[t] = this.cooldown(t)), t === 'aid'))
              for (let r = 0; r < 3; r++) {
                let s = this.formation(i, r, 3),
                  o = this.addFriend('reserve', K(i.x - 30 + r * 20, i.y + 30), s, r, null);
                o.expires = this.time + 13;
              }
            else
              for (let r = 0; r < 5; r++) {
                let s = r * Math.PI * 0.5,
                  o = r === 0 ? i : K(i.x + Math.cos(s) * 48, i.y + Math.sin(s) * 48);
                this.shots.push({
                  kind: 'slide',
                  from: K(o.x + 33, o.y - 22),
                  to: o,
                  enemy: null,
                  time: 0,
                  duration: 0.33 + r * 0.115,
                  damage: (r === 0 ? 110 : 32) + this.stage * 5,
                  radius: r === 0 ? 108 : 82,
                  source: null,
                });
              }
          }
          return (this.emit('order', i, t === 'slide' ? 108 : t === 'aid' ? 55 : 29), !0);
        }
        direct(t, a) {
          ((t.home = a), (t.foe = null), (t.moving = !0), (t.swing = 0));
        }
        formation(t, a, d) {
          let i = this.tap(t);
          return this.field.roads[i.road].at(i.d + (a - (d - 1) / 2) * 25, a % 2 ? 10 : -10);
        }
        soldierHP(t, a) {
          return Math.round(
            (t === 'hero'
              ? 250 + this.stage * 42
              : t === 'reserve'
                ? 108 + this.stage * 14
                : 75 + a * 31) *
              (1 + this.perks.hearts * 0.2),
          );
        }
        addFriend(t, a, d, i, r) {
          let s = r?.level ?? 1,
            o = {
              ...kr(++this.#t, a, this.soldierHP(t, s)),
              role: t,
              base: r,
              slot: i,
              home: d,
              foe: null,
              level: s,
              expires: 1 / 0,
              ready: 0,
              moving: !0,
            };
          return (this.friends.push(o), o);
        }
        muster(t) {
          for (let a = 0; a <= t.level; a++) {
            let d = this.formation(t.flag, a, t.level + 1),
              i = this.friends.find((r) => r.base === t && r.slot === a);
            i
              ? ((i.level = t.level),
                (i.hp = i.max = this.soldierHP('ally', t.level)),
                (i.ready = 0),
                (i.home = d))
              : this.addFriend('ally', t, d, a, t);
          }
        }
        spawn(t) {
          let { kind: a, road: d, wave: i } = t,
            r = this.field.roads[d],
            s = ca[a],
            o = Math.max(0, i - this.field.waves.length),
            n = (1 + [0, 0.36, 0.72, 0.8][this.stage] + (i - 1) * 0.095) * (1 + 0.17 * o) ** 1.58,
            h = (this.#e() - 0.5) * 21,
            L = {
              ...kr(++this.#t, r.at(0, h), Math.round(s.hp * n)),
              kind: a,
              road: d,
              wave: i,
              lane: h,
              d: 0,
              speed: s.speed * (0.96 + 0.08 * this.#e()),
              remaining: r.length,
              slow: 0,
              strength: 0,
              stun: 0,
              waiting: 0,
              inspired: !1,
              marked: 0,
            };
          (this.enemies.push(L), a === 'chief' && this.emit('boss', L, 0));
        }
        damage(t, a, d = null) {
          if (
            !(t.hp <= 0) &&
            (t.kind === 'guard' && d?.kind === 'tower' && (a = Math.round(a * 0.64)),
            d && (d.hits += Math.min(a, t.hp)),
            (t.hp -= a),
            (t.hurt = 0.15),
            t.hp <= 0)
          ) {
            let i = ca[t.kind].reward;
            (this.kills++, (this.cash += i), (this.score += i * 5), this.emit('fall', t, i));
          }
        }
        moveFriend(t, a) {
          if (t.expires <= this.time) return;
          if (t.hp <= 0) {
            if (t.ready > this.time) return;
            let l = t.base ?? t.home;
            ((t.x = l.x),
              (t.y = l.y),
              (t.hp = t.max),
              (t.moving = !0),
              (t.rest = 0),
              this.emit('revive', t, t.role === 'hero' ? 1 : 0));
          }
          let d = Cr(t, a),
            i = t.role === 'hero',
            r = i ? 235 : 155;
          if (t.moving) {
            if ((mi(t, t.home, r, a), k(t, t.home) > 6)) return;
            ((t.moving = !1), (t.faceX = -1), (t.faceY = 0));
          }
          let s = i ? 96 : 70;
          if ((t.foe && (t.foe.hp <= 0 || k(t.home, t.foe) > s + 18) && (t.foe = null), !t.foe)) {
            let l = 1 / 0;
            for (let L of this.enemies) {
              if (L.hp <= 0 || k(t.home, L) > s) continue;
              let p =
                (this.friends.some(($) => $ !== t && $.foe === L) ? 100 : 0) +
                k(t, L) +
                0.013 * L.remaining;
              p < l && ((l = p), (t.foe = L));
            }
          }
          let o = t.foe;
          if (!o) {
            (mi(t, t.home, r * 0.74, a, 2),
              k(t, t.home) < 3 && ((t.faceX = -1), (t.faceY = 0)),
              t.rest <= 0 && (t.hp = Math.min(t.max, t.hp + t.max * a * 0.064)));
            return;
          }
          let n = o.kind === 'horse' || o.kind === 'chief' ? 25 : 20;
          if (k(t, o) > n + 2) {
            mi(t, o, r, a, n);
            return;
          }
          ($i(t, o), (t.fighting = !0));
          let h = Ld.company;
          (d &&
            (this.damage(
              o,
              i ? 39 + this.stage * 6 : t.base ? h.damage[t.level - 1] : 20 + this.stage * 3,
              t.base,
            ),
            this.emit('swing', o, i ? 1 : 0)),
            t.rest <= 0 &&
              ((t.rest = i ? 0.67 : t.base ? h.period[t.level - 1] : 0.8), (t.swing = 0.405)));
        }
        moveEnemy(t, a, d) {
          if (t.hp <= 0) return;
          let i = Cr(t, a);
          if (
            ((t.stun = Math.max(0, t.stun - a)),
            (t.slow = Math.max(0, t.slow - a)),
            t.slow || (t.strength = 0),
            t.stun > 0)
          )
            return;
          t.inspired = d.some((h) => h !== t && h.hp > 0 && k(h, t) < 108);
          let r = t.kind === 'chief',
            s = this.friends.find((h) => h.hp > 0 && h.fighting && h.foe === t);
          if (s) {
            if (
              ((t.fighting = !0),
              $i(t, s),
              t.rest <= 0 && ((t.rest = r ? 0.88 : 1.12), (t.swing = 0.405)),
              i &&
                ((s.hp -= Math.round(ca[t.kind].hit * (1 + this.stage * 0.12))),
                (s.hurt = 0.18),
                s.hp <= 0 &&
                  ((s.ready = this.time + (s.role === 'hero' ? 10 : 6)),
                  (s.foe = null),
                  (s.fighting = !1),
                  s.role === 'reserve' && (s.expires = 0),
                  this.emit('hurt', s, s.role === 'hero' ? 1 : 0))),
              (t.waiting += a),
              !r || t.waiting < 2.25)
            )
              return;
          } else t.waiting = 0;
          let o = t.speed * (1 - t.strength * (r ? 0.45 : 1)) * (t.inspired ? 1.21 : 1);
          t.d += o * a;
          let n = this.field.roads[t.road];
          if (((t.remaining = n.length - t.d), Vr(t, n.at(t.d, t.lane)), t.remaining <= 0)) {
            t.hp = 0;
            let h = ca[t.kind].cost;
            ((this.hp = Math.max(0, this.hp - h)), (this.flash = 0.44), this.emit('alert', t, -h));
          }
        }
        fire(t, a) {
          if (
            ((t.kick = Math.max(0, t.kick - a)),
            t.kind === 'company' || ((t.cd = Math.max(0, t.cd - a)), t.cd > 0))
          )
            return;
          let { range: d, damage: i, period: r } = Lt(t.kind, t.level, this.perks),
            s = null,
            o = 1 / 0;
          for (let c of this.enemies)
            if (!(c.hp <= 0 || k(c, t) > d))
              if (t.kind === 'bell')
                ((c.slow = r + 0.4),
                  (c.strength = Math.max(c.strength, ci[t.level - 1])),
                  this.damage(c, i, t),
                  (s = c));
              else {
                if (t.kind === 'tower' && c.hp <= c.marked) continue;
                let p = t.priority === 'strong' ? -(c.hp - c.marked) : c.remaining;
                p < o && ((s = c), (o = p));
              }
          if (!s) return;
          if (((t.cd = r), (t.kick = 0.26), t.kind === 'bell')) {
            this.emit('ring', t, d);
            return;
          }
          let n = t.kind === 'tower',
            h = n ? 0.1 + k(t, s) / 1780 : 0.43 + k(t, s) / 1410,
            l = s.fighting || s.stun > 0 ? 0 : h * s.speed * (1 - s.strength),
            L = this.field.roads[s.road].at(s.d + l, s.lane);
          (n && (s.marked += i),
            this.shots.push({
              from: t,
              to: L,
              enemy: n ? s : null,
              kind: t.kind,
              time: 0,
              duration: h,
              damage: i,
              radius: n ? 0 : 60 + t.level * 7,
              source: t,
            }));
        }
        impact(t) {
          let a = t.enemy;
          if (a)
            ((a.marked -= t.damage),
              a.hp > 0 && (this.damage(a, t.damage, t.source), this.emit('hit', a, 0)));
          else {
            let d = t.kind === 'slide';
            for (let i of this.enemies)
              k(i, t.to) > t.radius ||
                (this.damage(i, t.damage, t.source),
                d && (i.stun = Math.max(i.stun, i.kind === 'chief' ? 0.08 : 0.36)));
            this.emit('boom', t.to, t.radius);
          }
        }
        frame(t) {
          for (this.#a += I(t, 0, 0.25); this.#a >= ae;) (this.step(), (this.#a -= ae));
        }
        step() {
          if (this.over) return;
          if (((this.time += ae), (this.flash = Math.max(0, this.flash - ae)), this.mode === 'active')) {
            for (
              this.last ||
              ((this.countdown = Math.max(0, this.countdown - ae)), this.countdown === 0 && this.call());
              this.future.length && this.future[0].time <= this.time;
            )
              this.spawn(this.future.shift());
            for (let a of ['aid', 'slide'])
              this.powers[a] <= 0 ||
                ((this.powers[a] = Math.max(0, this.powers[a] - ae)),
                this.powers[a] === 0 && this.emit('ready', ln, a === 'aid' ? 0 : 1));
          }
          this.friends = this.friends.filter((a) => a.expires > this.time);
          for (let a of this.friends) this.moveFriend(a, ae);
          if (this.mode === 'plan') return;
          for (let a of this.bases) a && this.fire(a, ae);
          for (let a = this.shots.length - 1; a >= 0; a--) {
            let d = this.shots[a];
            ((d.time += ae), !(d.time < d.duration) && (this.impact(d), this.shots.splice(a, 1)));
          }
          let t = this.enemies.filter((a) => a.kind === 'standard');
          for (let a of this.enemies) if ((this.moveEnemy(a, ae, t), this.hp <= 0)) break;
          if (((this.enemies = this.enemies.filter((a) => a.hp > 0)), this.hp <= 0)) {
            ((this.mode = 'lost'), this.emit('end', this.exit, 0));
            return;
          }
          (!this.future.length &&
            !this.enemies.length &&
            (this.countdown = Math.min(this.countdown, 4.5)),
            (this.cleared = (this.enemies[0]?.wave ?? this.future[0]?.wave ?? this.wave + 1) - 1),
            this.last &&
              !this.future.length &&
              !this.enemies.length &&
              ((this.mode = 'won'),
              (this.score += this.hp * 45),
              this.emit('end', this.exit, this.stars)));
        }
      };
    });
  function cd(e) {
    return `<svg class="wax" viewBox="0 0 60 60" aria-hidden="true">
  <circle cx="30" cy="30" r="28" fill="#623919" stroke="#ffdb89" stroke-width="2"/>
  <circle cx="30" cy="30" r="25" fill="${Ln[e]}" stroke="#feb55b" stroke-dasharray="1.8 2.7" stroke-width="3"/>
  <circle cx="30" cy="30" r="21.5" fill="none" stroke="#e7b769"/>
  <path d="${hn[e]}" stroke="#ffe6a6" stroke-width="2.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
 </svg>`;
  }
  var Xt,
    $d,
    hn,
    Ln,
    fd = C(() => {
      'use strict';
      ((Xt = [
        {
          name: ['Četiri ognjišta', 'Four hearths'],
          detail: [
            'U istom trenutku smiješ imati najviše četiri građevine.',
            'Have at most four buildings on the field at once.',
          ],
        },
        {
          name: ['Razni zanati', 'Many trades'],
          detail: [
            'Od svake vrste možeš podići samo jednu građevinu.',
            'Build only one of each kind at a time.',
          ],
        },
        {
          name: ['Bez smjene', 'No relief'],
          detail: [
            'Osloni se na svoju družinu. Pojačanje ne stiže.',
            'Your company stands alone. Recruits are unavailable.',
          ],
        },
        {
          name: ['Niski bedemi', 'Low walls'],
          detail: [
            'Građevine se mogu poboljšati samo do II stepena.',
            'Buildings may only reach tier II.',
          ],
        },
        {
          name: ['Mirna brda', 'Quiet hills'],
          detail: ['Sačuvaj put bez odrona.', 'Defend the road without rockfall.'],
        },
        {
          name: ['Posljednji bedem', 'Last redoubt'],
          detail: [
            'Čuvaj samo deset srca. Ni obnova ne prelazi tu granicu.',
            'Guard ten hearts. Healing cannot raise that limit.',
          ],
        },
      ]),
        ($d = (e) => e % Xt.length),
        (hn = [
          'M30 13V47M13 30H47M18 18L42 42M18 42L42 18 M30 17a13 13 0 1 0 .01 0 M30 25a5 5 0 1 0 .01 0',
          'M12 41L29 16L36 26L40 21L49 41Z M22 28L26 30L30 26L35 30M39 29L31 41 M39 14v3',
          'M13 39V27Q30 13 47 27V39H41Q30 16 19 39Z M20 25L23 29M40 25L37 29M30 20V25M18 44Q24 40 30 44T42 44',
          'M18 37Q12 29 25 22Q24 29 29 29Q35 19 29 12Q48 23 41 37ZM25 37L30 29L34 37M21 46L39 40M21 40L39 46',
          'M22 45V14M23 17C30 10 35 24 45 16L43 32C33 39 30 24 23 31ZM14 45H31',
          'M20 45Q25 30 39 17M32 26Q33 12 44 14Q43 23 32 26M25 35Q34 25 43 33Q33 43 25 35M25 33Q12 25 23 16Q29 27 25 33',
          'M16 44L19 28H16V17H22V22H27V17H33V22H38V17H44V28H41L44 44H35V37A5 5 0 0 0 25 37V44ZM19 28H41',
        ]),
        (Ln = ['#276663', '#395370', '#246287', '#92281b', '#aa351c', '#416439', '#624662']));
    });
  var Xr,
    vr,
    Fr = C(() => {
      'use strict';
      ((Xr = [
        {
          name: ['Grahovo', 'Grahovo'],
          year: 1876,
          start: 0,
          end: 5,
          note: [
            'U julu 1876. Grahovo je mjesto okupljanja. Između njiva i sela vodi samo uzak drum.',
            'In July 1876 the column gathers at Grahovo. A narrow road links the fields and the village.',
          ],
        },
        {
          name: ['Crni kuk', 'Crni kuk'],
          year: 1876,
          start: 6,
          end: 11,
          note: [
            'Pristižu ustanici iz Hercegovine. Svi putevi vode ka istom barjaku.',
            'Volunteers arrive from Herzegovina. The winding roads meet at a single flag.',
          ],
        },
        {
          name: ['Bišina', 'Bišina'],
          year: 1876,
          start: 12,
          end: 17,
          note: [
            'Poslije Bišine, odred se povlači. Čuvaj prelaze dok se kolona ne vrati.',
            'After Bišina, the column turns back. Secure the crossings on the route home.',
          ],
        },
        {
          name: ['Vrbica', 'Vrbica'],
          year: 1876,
          start: 18,
          end: 23,
          note: [
            'Uveče 27. jula kod Vrbice se pale vatre. Glasnici stižu pred ponoć.',
            'Campfires burn near Vrbica on 27 July. Messengers arrive before midnight.',
          ],
        },
        {
          name: ['Vučji do', 'Vučji do'],
          year: 1876,
          start: 24,
          end: 29,
          note: [
            'Sviće 28. jul 1876. Na visoravni kraj Bileće počinje posljednja bitka ovog pohoda.',
            'Dawn on 28 July 1876. The final battle of this campaign begins near Bileća.',
          ],
        },
        {
          name: ['Grahovac', 'Grahovac'],
          year: 1858,
          start: 30,
          end: 32,
          note: [
            'Priča iz prošlosti. Na Grahovcu je u maju 1858. izvojevana važna pobjeda.',
            'A story from the past. A major victory was won at Grahovac in May 1858.',
          ],
        },
        {
          name: ['Nikšić', 'Nikšić'],
          year: 1877,
          start: 33,
          end: 35,
          note: [
            'Godinu poslije Vučjeg dola, Nikšić je u septembru 1877. prešao u crnogorske ruke.',
            'A year after Vučji do, Nikšić came under Montenegrin control in September 1877.',
          ],
        },
      ]),
        (vr = [
          [
            'Stari mlin',
            'Old mill',
            0,
            'sun',
            225,
            '0,264 165,264 235,114 446,114 434,434 663,493 760,295 981,295',
            'l sl ll lsll',
          ],
          [
            'Ograda',
            'Stone wall',
            0,
            'sun',
            235,
            '0,148 198,148 270,428 453,492 640,368 544,160 776,108 866,297 980,297',
            'ls ll lsl gl lsls',
          ],
          [
            'Pod lipom',
            'Under the lime tree',
            0,
            'rain',
            235,
            '0,323 157,323 207,485 393,473 393,132 637,104 792,194 667,425 980,419',
            'sl ll ssll gl slgl',
          ],
          [
            'Dvije njive',
            'Two fields',
            0,
            'wind',
            255,
            '0,396 132,398 266,142 436,106 577,331 413,453 677,525 840,201 980,198',
            'll hs lls gll hhsl',
          ],
          [
            'Karavanski put',
            'Caravan road',
            0,
            'heat',
            260,
            '0,222 198,209 286,102 404,236 270,470 554,473 572,156 763,147 809,357 980,357',
            'ls hl gll lhl lhgs sglh',
          ],
          [
            'Grahovo',
            'Grahovo',
            0,
            'sun',
            275,
            '0,301 145,304 226,145 405,105 484,254 315,449 466,503 641,444 654,211 801,145 857,308 980,308',
            'll lsl hsh lgl shgl bl',
            'ram',
          ],
          [
            'Kameni zub',
            'Stone tooth',
            3,
            'wind',
            270,
            '0,198 164,198 274,500 434,373 407,130 658,131 610,398 785,495 980,278',
            'sl llh slgs ghsl gfl',
          ],
          [
            'Raskršće',
            'Crossroads',
            3,
            'sun',
            290,
            '0,118 165,125 254,298 441,296 534,473 731,458 738,146 912,226 981,293|2:0,463 133,479',
            'll/s s/ll l/hsl gl/ls hl/gl fls/hl',
          ],
          [
            'Osoje',
            'Shadow slope',
            3,
            'mist',
            285,
            '0,444 158,441 260,110 434,155 509,360 300,471 587,512 781,92 980,190',
            'hsl slsl glgl fsll shgs ggshl',
          ],
          [
            'Zavala',
            'Hollow',
            0,
            'sun',
            300,
            '0,200 128,131 317,150 416,390 620,484 761,310 632,119 852,156 981,350|3:0,507 239,488',
            'ls/ls h/slh gs/ll hl/gsl gls/fl hfg/sh',
          ],
          [
            'Na buri',
            'Gale',
            3,
            'wind',
            300,
            '0,324 171,311 271,459 501,443 465,172 717,101 809,300 711,478 980,423|2:0,115 170,125',
            'hl/s lh/hs shh/gl gf/ll hh/ghl fsgh/lh',
          ],
          [
            'Crni kuk',
            'Crni kuk',
            3,
            'rain',
            320,
            '0,148 190,150 327,297 508,284 557,122 801,177 656,471 894,462 980,375|2:0,444 210,513',
            'll/ls hs/hl gls/fh gh/gs fgg/sh lhfl/hh b/ssl',
            'drummer',
          ],
          [
            'Vodenica',
            'Waterwheel',
            1,
            'sun',
            300,
            '0,394 190,438 222,133 397,110 466,318 622,318 706,149 861,187 764,448 980,407',
            'sll hlsh gfll shgl lfgh hsggs',
          ],
          [
            'Tri vrbe',
            'Three willows',
            1,
            'rain',
            310,
            '0,240 117,135 320,158 198,450 397,439 467,318 616,318 719,483 889,417 757,129 980,168',
            'gsl hllh gghl sfll hhgsl ghgfs',
          ],
          [
            'Zeleni vir',
            'Green pool',
            1,
            'mist',
            325,
            '0,142 162,122 308,276 469,318 620,318 705,112 905,183 762,464 981,461|2:0,441 187,466',
            'hl/ls gls/hl fg/ll slgh/hh gh/ggl hfg/lsl',
          ],
          [
            'Visoki most',
            'High bridge',
            1,
            'wind',
            325,
            '0,417 188,430 315,311 468,318 619,318 678,493 858,491 773,204 887,134 980,202|2:0,106 186,151',
            'sh/lh hh/sfl hgg/ls llh/ghh hfg/gll ghh/fgh',
          ],
          [
            'Klanac',
            'The narrows',
            1,
            'heat',
            335,
            '0,282 169,285 242,97 403,129 466,318 624,318 683,129 882,182 751,487 980,395|4:0,474 185,494 353,432',
            'sl/hl gls/hh hg/ffl lhgl/gsl ghl/hlg hhgs/fll hgl/gfg',
          ],
          [
            'Bišina',
            'Bišina',
            1,
            'mist',
            355,
            '0,131 155,117 241,286 455,318 625,318 701,490 881,405 736,167 897,109 980,213|2:0,457 172,483',
            'ls/llh gs/lhs hll/gg fgl/ghs hggh/hhl ghf/fgl b/hgl',
            'shade',
          ],
          [
            'Prvi logor',
            'First camp',
            2,
            'night',
            340,
            '0,213 210,162 114,412 380,474 488,233 628,94 792,182 659,439 980,394',
            'lslh ghls shhgl flgsl ggghl sshhgl fgghls',
          ],
          [
            'Straža',
            'Watchfire',
            2,
            'night',
            350,
            '0,124 212,103 321,292 478,383 718,383 651,130 885,207 868,466 980,472|2:0,468 130,371',
            'gs/lh hh/llh fg/gls slg/ghs lgh/fgh ghgs/gls hhgf/ghh',
          ],
          [
            'Glasnici',
            'Messengers',
            0,
            'rain',
            345,
            '0,323 130,478 322,448 397,146 603,105 727,334 591,446 822,489 980,245|2:0,147 201,150',
            'ls/hls hgs/gsl shg/lf hgl/ggh sgs/lfgh fhgg/hsl ggsh/hsg',
          ],
          [
            'Tihi drum',
            'Quiet road',
            2,
            'night',
            365,
            '0,394 147,443 299,333 487,318 521,474 716,460 709,127 857,146 980,285|2:0,138 171,170',
            'sl/gg gl/fsh ghl/ssh hhg/ggl fgh/gfs shhl/hgf lggg/flhh',
          ],
          [
            'Tri vatre',
            'Three fires',
            2,
            'night',
            370,
            '0,121 131,134 296,293 482,270 591,458 792,411 682,121 874,171 980,340|2:0,310 140,309|2:0,501 128,492',
            'l/s/ll hl/hl/s gs/g/lh fh/ls/gg gl/hsl/fh hgs/lg/gh fgg/sl/hgs',
          ],
          [
            'Vrbica',
            'Vrbica',
            2,
            'night',
            385,
            '0,197 189,95 325,301 560,166 773,172 676,411 438,505 793,507 980,361|2:0,454 169,490',
            'gl/lsl hgl/lsh slgl/fhh hgs/fgg lgh/gslh slgh/ghgs b/fgll',
            'rider',
          ],
          [
            'Ploče',
            'Stone slabs',
            3,
            'sun',
            380,
            '0,110 186,169 237,309 439,422 599,384 552,144 791,116 830,400 980,358|2:0,453 191,505',
            'gll/hl hl/ggs shfg/gl ggh/ssl glh/fhg glls/ghgg hggg/fsgl',
          ],
          [
            'Bijeli klanac',
            'White ravine',
            3,
            'mist',
            395,
            '0,210 173,137 349,287 514,134 754,113 619,359 818,482 980,304|2:0,465 187,475',
            'ss/ghl fgh/hsl sgsl/ggl hhh/gfg gfg/gsh hlgg/hhsl ggfg/hlgg',
          ],
          [
            'Tragovi',
            'Tracks',
            3,
            'wind',
            470,
            '0,108 141,111 362,300 498,473 705,473 587,121 793,118 866,306 980,298|2:0,262 171,331|2:0,468 199,500',
            'gs/l/hh sh/hh/gs hg/gl/fhl hhs/gg/hl ghh/fl/ghs hsg/gs/fgh hhgg/fg/hsl',
          ],
          [
            'Na visoravni',
            'Plateau',
            0,
            'heat',
            405,
            '0,447 216,488 386,315 482,110 711,137 537,460 799,477 876,240 980,211|2:0,152 239,116',
            'gls/hh ghsl/fg hgs/ggl lhhf/ggs hgg/gghh gghh/sggh hgfg/hhgl b/glh',
            'banner',
          ],
          [
            'Svitanje',
            'First light',
            3,
            'mist',
            420,
            '0,124 189,104 267,276 447,335 561,469 778,464 655,165 796,134 980,314|2:0,315 116,282|3:0,507 198,479',
            'll/hl/gs ghl/s/hl shg/sg/fhl fh/slh/ghg ghg/fgh/ghl hggl/gl/hfh ggfg/hhs/fll',
          ],
          [
            'Vučji do',
            'Vučji do',
            3,
            'sun',
            440,
            '0,106 155,134 318,292 491,291 578,137 799,102 667,433 832,459 980,252|2:0,326 179,306|3:0,507 271,501',
            'gl/sl/hl lh/ggh/sl hgh/gs/fhl fhh/ggl/gh ggl/ghh/shg ghgl/hgg/fhl gggh/hhg/fsl b/fhl/ghh',
            'marshal',
          ],
          [
            'Na granici',
            'Border post',
            0,
            'rain',
            300,
            '0,328 148,480 358,385 238,159 554,119 631,380 812,454 790,275 980,145',
            'gls llhgl hsfll gghh glfgs fghgh',
          ],
          [
            'Crveni kamen',
            'Red stone',
            3,
            'wind',
            345,
            '0,229 124,119 336,145 232,420 470,474 653,305 778,111 913,206 980,400|3:0,499 108,447',
            'ss/llh gg/hls ghl/fhh hgl/ggl gggh/hfg hghf/lggs',
          ],
          [
            'Grahovac',
            'Grahovac',
            0,
            'sun',
            385,
            '0,174 136,159 312,345 478,149 705,123 572,431 841,472 980,239|2:0,391 183,487',
            'glh/hl hgl/gls ggh/hlh lggs/ghs hggh/fgh fggl/ghgs b/hll',
            'ram',
          ],
          [
            'Sniježni put',
            'Snow road',
            3,
            'frost',
            335,
            '0,143 216,221 134,440 329,467 545,102 697,183 636,493 857,467 980,251',
            'ssh lghl gllh ggsfh fghls ghhgfl',
          ],
          [
            'Bedemi',
            'Ramparts',
            1,
            'rain',
            365,
            '0,150 158,130 283,291 462,318 617,318 655,475 893,477 766,127 980,222|2:0,439 185,488',
            'llh/gl glh/hlf ggl/gsh gflh/ghh ggfh/ghls ghlg/fghh',
          ],
          [
            'Nikšić',
            'Nikšić',
            2,
            'night',
            410,
            '0,126 185,116 331,291 516,314 544,476 797,449 655,135 904,161 980,332|2:0,282 179,308|3:0,460 212,502',
            'gls/l/hh hf/gl/lsh hgh/gh/fg ggs/ghl/hhg lgs/ggh/fhg ggfh/hhl/ghl b/fgs/hhs',
            'drummer',
          ],
        ]));
    });
  var Le,
    vt,
    Ft,
    Yr,
    Kr = C(() => {
      Fr();
      ((Le = [
        ...Xr,
        {
          name: ['Skadarsko jezero', 'Lake Skadar'],
          year: 1876,
          start: 36,
          end: 41,
          note: [
            'Zamišljeni pohod. Pod mjesečinom lađe prevoze žito preko jezera. Dočekaj ih kraj Vira i obezbijedi put za karavan.',
            'A fictional expedition. Boats carry grain across Lake Skadar by moonlight. Meet them at Vir and hold the caravan road.',
          ],
        },
        {
          name: ['Durmitor', 'Durmitor'],
          year: 1876,
          start: 42,
          end: 47,
          note: [
            'Zamišljeni pohod. Jesen stiže na Durmitor. Čuvaj stada na povratku sa katuna prije nego što snijeg zatvori prevoj.',
            'A fictional expedition. The high pastures are emptying. Guard the flocks on their descent before snow seals the pass.',
          ],
        },
      ]),
        (vt = (e, t = 16) => ({ width: 1440, height: 810, pads: t, strength: e })),
        (Ft = (e, t = 18) => ({ width: 1600, height: 940, pads: t, strength: e })),
        (Yr = [
          ...vr,
          [
            'Na pristanu',
            'The landing',
            0,
            'rain',
            310,
            '0,192 202,191 336,619 647,662 800,368 604,158 1072,127 1225,421 1412,421|2:0,664 210,647',
            'sl/ll h/ssl ls/gl gl/hs fhl/gl ghlf/hsl slgs/hh',
            void 0,
            vt(1.72),
          ],
          [
            'Crmnički drum',
            'Road through Crmnica',
            3,
            'heat',
            335,
            '0,415 165,420 346,177 494,368 348,620 644,652 762,317 982,104 1204,285 1012,525 1224,681 1410,446|2:0,87 185,84',
            'hs/ls ss/ll hgl/sl gll/hf gls/hhl ghhl/lsg flgh/ggh',
            void 0,
            vt(2.16),
          ],
          [
            'Trska',
            'Reed beds',
            0,
            'mist',
            375,
            '0,151 182,168 369,418 552,177 821,137 1072,356 956,644 760,444 648,636 1148,735 1270,391 1410,391|2:0,637 201,645|3:0,352 200,323 411,90',
            'sl/s/l hh/ll/h g/sl/sf gh/lhl/sg gsl/g/lf fgl/hh/g ggfl/hls/h b/gh/sls',
            'shade',
            vt(2.42, 17),
          ],
          [
            'Vjetar s vode',
            'Lake wind',
            3,
            'wind',
            385,
            '0,393 161,395 268,162 590,134 660,536 442,658 904,671 852,250 1130,129 1290,377 1124,601 1415,629|1:0,95 147,151|5:0,682 230,684',
            'hl/h/l hs/hh/sl hll/hs/f ghs/gh/h hhl/hl/gg hfh/ghl/l ggfh/hhh/gg',
            void 0,
            vt(2.71, 18),
          ],
          [
            'Noćna plovidba',
            'Night crossing',
            2,
            'night',
            410,
            '0,101 214,123 350,361 211,606 556,721 763,661 900,266 677,147 1174,96 1241,373 1048,611 1414,583|2:0,653 133,639|6:0,382 178,382 386,145 496,320 796,397',
            'sl/l/sl ls/h/gl gsl/hl/ls gls/gs/hf hg/sll/hg hgf/hhl/gl ggh/fhs/gh ggfl/ggs/hh',
            void 0,
            vt(2.94, 17),
          ],
          [
            'Svjetla Vira',
            'Lights of Vir',
            2,
            'night',
            445,
            '0,167 199,164 389,398 568,126 782,162 688,523 449,690 842,725 1129,499 919,344 1066,126 1242,175 1313,419 1416,417|2:0,678 145,681 285,429|3:0,388 155,375 340,102',
            'l/ls/s ls/fh/ll ghs/sg/gl gl/ghs/lh hfgl/sl/gs ggl/fsh/hg gfh/gls/lg gghh/ggh/fg bgh/gfh/hgl',
            'banner',
            vt(3.16, 18),
          ],
          [
            'Ispod bora',
            'Under the pines',
            0,
            'wind',
            355,
            '0,282 216,276 350,691 672,798 893,599 673,250 831,111 1160,209 1088,712 1339,780 1450,441 1570,441|2:0,802 193,811',
            'ls/ll hll/ls gls/hs hlgs/gh hlfh/sgh ggsl/hhfg hhhg/ggls',
            void 0,
            Ft(2.28),
          ],
          [
            'Put katuna',
            'The drovers’ path',
            3,
            'sun',
            390,
            '0,172 197,190 314,406 432,151 742,151 615,527 350,699 628,829 995,705 1150,333 985,134 1368,152 1376,640 1578,665|2:0,741 105,731 174,477|4:0,408 130,382 338,101',
            'sl/h/l sh/hl/g gls/hs/f hlh/gg/ss gsf/gh/hh hfh/ghs/gg ggfh/gg/hhh',
            void 0,
            Ft(2.53),
          ],
          [
            'Vučji trag',
            'Wolf tracks',
            3,
            'mist',
            405,
            '0,488 210,472 412,144 750,193 810,451 575,391 410,720 846,810 1008,580 1126,151 1359,265 1245,686 1441,743 1570,478|1:0,110 168,138|6:0,801 223,822',
            's/l/ll lls/h/gs gh/ls/hf hsl/gl/g hlh/ghf/h ggfl/hgh/gs fhlh/gg/lg bgl/fgh/hh',
            'rider',
            Ft(2.81, 19),
          ],
          [
            'Ledeni vjetar',
            'Ice wind',
            2,
            'frost',
            450,
            '0,140 290,158 514,461 604,170 1110,119 939,409 648,701 1066,808 1117,506 1348,221 1393,536 1563,554|2:0,779 198,807 383,614|2:0,437 221,475 329,325',
            'sl/ll/l hl/sg/l lgs/fh/hg gg/hll/gs hgf/ggl/hs gghh/fgs/hg hhgf/gg/hsg hggl/ghh/fgh',
            void 0,
            Ft(3.12, 19),
          ],
          [
            'Sniježna kapija',
            'Snow gate',
            3,
            'frost',
            490,
            '0,95 200,145 372,475 265,757 636,829 838,491 563,139 992,115 1104,387 986,712 1251,779 1434,484 1284,184 1574,194|2:0,455 178,396|3:0,764 136,775',
            'l/ls/s gll/l/ss lhf/hh/gs gs/ghl/hf ghl/hfs/lgs ggh/ghh/hll ghhf/ggg/hg sggg/ggh/ghf bgh/hgf/hhs',
            'ram',
            Ft(3.26, 20),
          ],
          [
            'Straža na Sedlu',
            'Watch at Sedlo',
            2,
            'night',
            510,
            '0,183 169,153 396,436 542,156 804,112 1006,401 799,509 554,741 952,844 1194,528 1143,148 1401,119 1395,543 1573,525|2:0,771 216,767|3:0,462 174,434 421,105|7:0,585 183,559 372,793',
            'sl/l/s/l ls/h/ls/s gls/h/gg/ls hgl/g/fs/hh gg/hh/gs/hf ghf/gh/sgl/gh hfg/ghh/gg/sgh ghgl/gg/gfh/hhl ggfh/gg/hhg/fhs bgh/fhh/gg/hgl',
            'marshal',
            Ft(3.4, 20),
          ],
        ]));
    });
  function Gr(e) {
    return e.split(' ').map((t) => t.split(',').map(Number));
  }
  function mn(e) {
    let [t, ...a] = e.split('|'),
      d = Gr(t);
    return [
      new Ct(d),
      ...a.map((i) => {
        let [r, s] = i.split(':');
        return new Ct([...Gr(s), ...d.slice(+r)]);
      }),
    ];
  }
  function $n(e, t, a, d) {
    let i = F(2381 + a),
      r = [];
    for (let o = 0; o < (d ? 1300 : 630); o++) {
      let n = K(
          73 + Math.round(i() * (d ? d.width - 159 : 841)),
          83 + Math.round(i() * (d ? d.height - 159 : 441)),
        ),
        h = Math.min(...e.map((L) => L.closest(n)).map((L) => k(L, n)));
      if (h < 76 || h > 166 || (t && Math.abs(n.x - 530) < 86) || k(n, e[0].at(e[0].length)) < 128)
        continue;
      let l = e.reduce((L, c) => {
        for (let p = 0; p < c.length; p += 34) k(n, c.at(p)) < 178 && L++;
        return L;
      }, 0);
      r.push({ p: n, exposure: Math.min(20, l) + i() * 3 });
    }
    let s = [];
    for (let o = 0; o < (d?.pads ?? 10); o++) {
      let n = -1 / 0,
        h;
      for (let { p: l, exposure: L } of r) {
        let c = Math.min(...s.map(($) => k(l, $)), 370);
        if (c < 134) continue;
        let p = L + c * (o % 2 ? 0.065 : 0.022);
        p > n && ((n = p), (h = l));
      }
      if (!h) break;
      s.push(h);
    }
    if (s.length < 5) throw Error('Too few building sites on map ' + a);
    return s;
  }
  function fn(e) {
    return e.split(' ').map((t, a) => {
      let d = [];
      return (
        t.split('/').forEach((i, r) =>
          Array.from(i).forEach((s, o) => {
            let [n, h, l] = cn[s];
            d.push([r, n, h, l, o ? 0.52 : r * 1.25]);
          }),
        ),
        { title: ud[a % ud.length][0], groups: d }
      );
    });
  }
  function ui([e, t, a, d, i, r, s, o, n], h) {
    let l = mn(r),
      L = Math.max(
        0,
        Le.findIndex(($) => h <= $.end),
      ),
      c,
      p = Dt(l, l[0].at(l[0].length - 163));
    return {
      id: h,
      size: n,
      name: e,
      en: t,
      chapter: L,
      terrain: a,
      weather: d,
      money: i,
      roads: l,
      get sites() {
        return (c ??= $n(l, a === 1, h, n));
      },
      start: p,
      waves: fn(s),
      boss: o,
      roman: String(h + 1),
      when: String(Le[L].year),
      aim: Ae[d][0],
      after: Le[L].note[0],
    };
  }
  function pd(e, t) {
    return t ? oe[e].en : oe[e].name;
  }
  function mt(e = Date.now()) {
    return Math.floor((e - 4 * 864e5) / 6048e5);
  }
  function ua(e) {
    let t = F(e * 179),
      a = 6 + Math.floor(t() * 24),
      d = 1 + Math.floor(t() * 7),
      i = Math.floor(t() * 4);
    return { id: a, banned: d, hero: i, week: e };
  }
  var Ae,
    Re,
    cn,
    ud,
    oe,
    wr,
    Fe = C(() => {
      'use strict';
      at();
      y();
      Kr();
      ((Ae = {
        sun: ['Vedro · svi dometi su puni', 'Clear · full range'],
        wind: ['Bura · jahači su 18% sporiji', 'High wind · riders 18% slower'],
        rain: ['Kiša · sporiji prolaz kroz blato', 'Rain · mud slows the march'],
        night: ['Noć · zvonici osvjetljavaju put', 'Night · bells light nearby towers'],
        frost: ['Mraz · nova gradnja košta 10 više', 'Frost · new buildings cost 10 more'],
        mist: ['Magla · 15% manji domet bez zvonika', 'Fog · 15% less range without a bell'],
        heat: ['Žega · zdenac oporavlja dvostruko', 'Heat · wells heal twice as fast'],
      }),
        (Re = {
          ram: [
            ['Oklopnik', 'Ironclad'],
            ['Prvi oklop popušta na polovini snage.', 'The first layer breaks at half health.'],
          ],
          drummer: [
            ['Dobošar', 'Drummer'],
            ['Na svaki znak dovodi pratnju.', 'Calls in escorts at each signal.'],
          ],
          shade: [
            ['Sjenka', 'Shade'],
            [
              'U naletima izmiče kulama. Zvonik ga otkriva.',
              'Fades from tower sight. Bells reveal him.',
            ],
          ],
          rider: [
            ['Konjanik', 'Rider'],
            ['Ubrzava na trećinama puta.', 'Surges at each third of the road.'],
          ],
          banner: [
            ['Crni barjak', 'Black banner'],
            ['Obnavlja snagu dok ima pratnju.', 'Recovers while his escort is near.'],
          ],
          marshal: [
            ['Serdar', 'The Marshal'],
            [
              'Mijenja zaštitu za brzinu i poziva pratnju.',
              'Trades armour for speed and calls escorts.',
            ],
          ],
        }));
      ((cn = {
        l: ['line', 4, 0.8],
        s: ['scout', 4, 0.61],
        g: ['guard', 2, 1.05],
        h: ['horse', 3, 0.78],
        f: ['standard', 1, 1],
        b: ['chief', 1, 1],
      }),
        (ud = [
          ['Prethodnica', 'Vanguard'],
          ['Brzi odred', 'Fast column'],
          ['Krila', 'Flanks'],
          ['Garda', 'Guard'],
          ['Zastave', 'Banners'],
          ['Nalet', 'Surge'],
          ['Obruč', 'Encirclement'],
          ['Posljednji talas', 'Final wave'],
        ]));
      oe = Yr.map(ui);
      wr = (e, t) => ud[e % ud.length][+t];
    });
  var pe,
    le,
    Pd,
    Yt,
    Jt = C(() => {
      'use strict';
      ((pe = [
        {
          title: ['Kula', 'Tower'],
          role: ['Brz napad', 'Rapid fire'],
          shape: 'tower',
          cost: [70, 95, 150],
          range: 190,
          description: [
            'Prati najbližeg protivnika do cilja. Dodirni za promjenu prioriteta.',
            'Tracks the nearest threat to the gate. Tap a built tower to change its priority.',
          ],
          forks: [
            { name: ['Stražara', 'Sentry'], tip: ['Dva brza pogotka.', 'Two rapid strikes.'] },
            {
              name: ['Vidikovac', 'Lookout'],
              tip: ['Duži domet i dvostruki udar.', 'Long range and double impact.'],
            },
          ],
        },
        {
          title: ['Četa', 'Company'],
          role: ['Zadržava', 'Blocks'],
          shape: 'company',
          cost: [80, 105, 140],
          range: 185,
          description: [
            'Čuva put oko znaka. Promijeni mjesto okupljanja po potrebi.',
            'Guards the rally point. Move it to another stretch of road when needed.',
          ],
          forks: [
            {
              name: ['Pobratimi', 'Brotherhood'],
              tip: ['Dvostruka snaga odbrane.', 'Twice the health.'],
            },
            {
              name: ['Izviđači', 'Pathfinders'],
              tip: ['Brže stižu i češće djeluju.', 'Move and act faster.'],
            },
          ],
        },
        {
          title: ['Gradina', 'Keep'],
          role: ['Po grupi', 'Area'],
          shape: 'keep',
          cost: [115, 145, 195],
          range: 179,
          description: [
            'Jedan udar zahvata grupu. Najbolje radi uz četu.',
            'Hits a group at once. Pair it with a company.',
          ],
          forks: [
            {
              name: ['Potres', 'Quake'],
              tip: ['Zaustavlja grupu na tren.', 'Briefly stuns the group.'],
            },
            {
              name: ['Lavina', 'Avalanche'],
              tip: ['Širi udar i više štete.', 'Larger, heavier impacts.'],
            },
          ],
        },
        {
          title: ['Zvonik', 'Belfry'],
          role: ['Usporava', 'Slows'],
          shape: 'bell',
          cost: [95, 110, 165],
          range: 147,
          description: [
            'Usporava i otkriva. Obližnje kule bolje vide kroz maglu i u mraku.',
            'Slows and reveals. Nearby buildings see through fog and darkness.',
          ],
          forks: [
            {
              name: ['Jeka', 'Echo'],
              tip: ['Usporava na širem prostoru.', 'Slows across a wider area.'],
            },
            {
              name: ['Otkucaj', 'Chime'],
              tip: ['Pogađa tri puta jače.', 'Each ring hits three times as hard.'],
            },
          ],
        },
        {
          title: ['Sokolana', 'Falconry'],
          role: ['Lov iz visine', 'Hunter'],
          shape: 'tower',
          cost: [135, 125, 180],
          range: 236,
          description: [
            'Soko prelijeće dug put i bira najjačeg u grupi.',
            'A long-ranging falcon seeks the strongest member of a group.',
          ],
          forks: [
            {
              name: ['Par sokola', 'Pair'],
              tip: ['Drugi soko bira drugu metu.', 'A second falcon seeks a second target.'],
            },
            {
              name: ['Orao', 'Eagle'],
              tip: ['Dvostruka snaga i duži domet.', 'Double strength and longer reach.'],
            },
          ],
        },
        {
          title: ['Zdenac', 'Well'],
          role: ['Liječi', 'Healing'],
          shape: 'bell',
          cost: [85, 90, 130],
          range: 164,
          description: [
            'Oporavlja borce i junaka. Posebno vrijedi po vrućini.',
            'Restores health to nearby allies. Especially effective in the heat.',
          ],
          forks: [
            {
              name: ['Vrelo', 'Spring'],
              tip: ['Budi pale borce ranije.', 'Revives nearby allies early.'],
            },
            { name: ['Travarka', 'Herbalist'], tip: ['Liječi dvostruko jače.', 'Doubles healing.'] },
          ],
        },
        {
          title: ['Kovačnica', 'Forge'],
          role: ['Podrška', 'Support'],
          shape: 'keep',
          cost: [115, 125, 165],
          range: 173,
          description: [
            'Ubrzava rad obližnjih kula, gradina i sokolana. Djeluje samo najjača.',
            'Speeds nearby towers, keeps and falconries. Only the strongest bonus applies.',
          ],
          forks: [
            { name: ['Mijeh', 'Bellows'], tip: ['Još brži rad.', 'A greater speed bonus.'] },
            {
              name: ['Žar', 'Embers'],
              tip: ['Jači pogoci u krugu.', 'Increases impact in its radius.'],
            },
          ],
        },
        {
          title: ['Pazar', 'Market'],
          role: ['Prihod', 'Income'],
          shape: 'company',
          cost: [95, 115, 145],
          range: 147,
          description: [
            'Donosi zlatnike dok traje talas. Samo jedan pazar po mapi.',
            'Earns gold during a wave. One market per map.',
          ],
          forks: [
            { name: ['Karavan', 'Caravan'], tip: ['Donosi zlato češće.', 'Brings gold more often.'] },
            {
              name: ['Moba', 'Gathering'],
              tip: ['Šalje dobrovoljce na put.', 'Sends volunteers to the road.'],
            },
          ],
        },
      ]),
        (le = [
          {
            name: 'Vuk',
            from: ['Grahovo', 'Grahovo'],
            ability: ['Poklič', 'Rally'],
            tip: [
              'Oporavlja i ubrzava sve saborce na 7 sekundi.',
              'Restores all allies and boosts their speed for 7 seconds.',
            ],
            wait: 23,
            unlock: 0,
            color: '#bd3b24',
          },
          {
            name: 'Jela',
            from: ['Kuči', 'Kuči'],
            ability: ['Izvor', 'Renewal'],
            tip: [
              'Oživljava pale i obnavlja dva srca barjaka.',
              'Revives allies and restores two flag hearts.',
            ],
            wait: 34,
            unlock: 3,
            color: '#117571',
          },
          {
            name: 'Novak',
            from: ['Banjani', 'Banjani'],
            ability: ['Zastoj', 'Stillness'],
            tip: ['Zaustavlja čitav talas na tri sekunde.', 'Stops the whole wave for three seconds.'],
            wait: 25,
            unlock: 8,
            color: '#354e79',
          },
          {
            name: 'Milica',
            from: ['Rudine', 'Rudine'],
            ability: ['Krilati zov', 'Hawk call'],
            tip: [
              'Sokolovi prelijeću sve prolaze i obaraju najjače.',
              'Hawks sweep every road, striking the strongest foes.',
            ],
            wait: 27,
            unlock: 14,
            color: '#99621c',
          },
        ]),
        (Pd = [
          {
            name: ['Graditelji', 'Builders'],
            tip: ['Prvo poboljšanje svake zgrade košta 20 manje.', 'Each first upgrade costs 20 less.'],
          },
          {
            name: ['Čuvari', 'Wardens'],
            tip: ['Svaki preživljeni talas vraća jedno srce.', 'Restore one heart after each wave.'],
          },
          {
            name: ['Glasnici', 'Heralds'],
            tip: [
              'Dvostruka nagrada za rani poziv. Moći su spremne 20% ranije.',
              'Double early-wave rewards. Powers recharge 20% faster.',
            ],
          },
        ]),
        (Yt = [
          {
            id: 'coins',
            name: ['Zalihe', 'Supplies'],
            info: ['+25 zlata na početku', '+25 starting gold'],
          },
          {
            id: 'stone',
            name: ['Zidari', 'Masons'],
            info: ['+6% snage građevina', '+6% building power'],
          },
          {
            id: 'hearts',
            name: ['Sloga', 'Kinship'],
            info: ['+20% zdravlja boraca', '+20% ally health'],
          },
          {
            id: 'time',
            name: ['Hitrost', 'Swiftness'],
            info: ['10% brži oporavak moći', '10% quicker powers'],
          },
        ]));
    });
  function pi(e = 0) {
    return { id: e, hero: 0, school: 0, perks: dt(), mode: 'story', week: 0 };
  }
  function Pa(e) {
    let { id: t, hero: a } = ua(e);
    return {
      ...pi(t),
      mode: 'weekly',
      week: e,
      hero: a,
      school: 2,
      perks: { coins: 1, hearts: 1, time: 1, stone: 1 },
    };
  }
  var un,
    Md,
    pa,
    pn,
    Pi = C(() => {
      'use strict';
      fi();
      fa();
      at();
      fd();
      Fe();
      Jt();
      ((un = ['place', 'raise', 'remove', 'send', 'target', 'rally', 'hero', 'aid', 'slide', 'skill']),
        (Md = (e) => K(e.x, e.y)),
        (pa = class e extends md {
          config;
          limit = -1;
          clock = 0;
          moves = [];
          bursts = [];
          skill = 0;
          rush = 0;
          bossTimer = 0;
          bossPhase = 0;
          bossVeil = !1;
          pending = 0;
          clearedWaves = 0;
          planCursor = 0;
          replaying = !1;
          constructor(t, a = () => {}) {
            let d = oe[t.id];
            if (!d || !le[t.hero]) throw Error('Unknown expedition');
            (super(Math.min(3, Math.floor(t.id / 7)), t.perks, t.mode === 'endless', a),
              (this.config = { ...t, perks: { ...t.perks } }),
              (this.field = d),
              (this.hp = this.maxHearts),
              t.mode === 'weekly' && (this.limit = ua(t.week).banned),
              (this.cash = d.money + 25 * this.perks.coins),
              (this.bases = d.sites.map(() => null)));
            let i = Dt(d.roads, d.start);
            (Object.assign(this.hero, i, { home: Md(i), moving: !1 }),
              (this.hero.max = Math.round(this.hero.max * [1.15, 1, 1.26, 0.98][t.hero])),
              (this.hero.hp = this.hero.max));
          }
          get upcoming() {
            if (this.last) return null;
            if (this.wave < this.field.waves.length) return this.field.waves[this.wave];
            let t = [],
              a = ['guard', 'scout', 'line', 'horse', 'standard', 'horse', 'line'];
            for (let d = 0; d < this.field.roads.length; d++)
              for (let i = 0; i < 5; i++) {
                let r = a[(this.wave * 3 + i + d) % 7];
                t.push([d, r, r === 'standard' ? 1 : 3, 0.72, i * 0.28]);
              }
            return (
              (this.wave + 1 - this.field.waves.length) % 4 === 0 && t.push([0, 'chief', 1]),
              { title: 'Straža', groups: t }
            );
          }
          get reward() {
            return super.reward * (this.config.school === 2 ? 2 : 1);
          }
          cooldown(t) {
            return super.cooldown(t) * (this.config.school === 2 ? 0.8 : 1);
          }
          get multiplier() {
            let t = this.field.id;
            return this.field.size
              ? this.field.size.strength
              : t < 30
                ? 0.85 + 0.078 * t + (t > 11 ? 0.28 : 0)
                : [1.86, 2.46, 3.18, 2.18, 2.84, 3.16][t - 30];
          }
          get enemyTime() {
            return this.time - this.planCursor;
          }
          visual(t, a, d = a, i = 0.55) {
            this.replaying ||
              this.bursts.push({ kind: t, from: Md(a), to: Md(d), t: this.time, life: i });
          }
          cost(t, a = 0) {
            return (
              pe[t].cost[a] +
              (a === 0 && this.field.weather === 'frost' ? 10 : 0) -
              (a === 1 && !this.config.school ? 20 : 0)
            );
          }
          get vow() {
            return this.config.mode === 'valor' ? $d(this.config.id) : -1;
          }
          get maxHearts() {
            return this.vow === 5 ? 10 : 20;
          }
          get levelCap() {
            return this.vow === 3 ? 2 : 3;
          }
          restricted(t) {
            return (this.vow === 2 && t === 'aid') || (this.vow === 4 && t === 'slide');
          }
          limited(t) {
            return this.vow === 0 && this.bases.filter(Boolean).length >= 4
              ? !0
              : t === this.limit ||
                  ((t === 7 || this.vow === 1) && this.bases.some((a) => a?.variant === t));
          }
          place(t, a) {
            let d = pe[a];
            if (!d || this.limited(a) || !this.field.sites[t]) return !1;
            let i = this.cost(a);
            if (this.cash < i) return !1;
            let r = a === 7 ? 'bell' : d.shape;
            if (!this.construct(t, r, i)) return !1;
            let s = this.bases[t];
            return (
              Object.assign(s, {
                variant: a,
                fork: -1,
                spent: i,
                priority: a === 4 ? 'strong' : 'first',
                cd: a === 7 ? 5 : 0,
              }),
              !0
            );
          }
          promote(t, a) {
            if (t.level >= this.levelCap || (a !== 0 && !(t.level === 2 && a === 1))) return !1;
            let d = this.cost(t.variant, t.level);
            if (d > this.cash || !this.improve(t.index, d)) return !1;
            if (t.level === 3 && ((t.fork = a), t.variant === 1 && a === 0))
              for (let i of this.friends) i.base === t && ((i.max *= 2), (i.hp = i.max));
            return (t.variant === 7 && (t.cd = 4), !0);
          }
          act(t, a = 0, d = 0, i = 0) {
            if (
              this.over ||
              (!this.endless && this.moves.length >= 1500) ||
              this.restricted(t) ||
              !un.includes(t) ||
              ((a = Math.round(a)),
              (d = Math.round(d)),
              (i = Math.round(i)),
              ![a, d, i].every(
                (o) => Number.isSafeInteger(o) && o >= -1 && o <= (this.field.size?.width ?? 1e3),
              ))
            )
              return !1;
            let r = this.bases[a],
              s = !1;
            switch (t) {
              case 'place':
                s = this.place(a, d);
                break;
              case 'raise':
                s = !!r && this.promote(r, d);
                break;
              case 'remove':
                s = this.sell(a);
                break;
              case 'send':
                if (this.mode === 'plan') {
                  this.time = this.planCursor = 0;
                  for (let o of this.bases) o && (o.born = -1);
                }
                s = this.call();
                break;
              case 'skill':
                s = this.activate();
                break;
              case 'target':
                r &&
                  [0, 2, 4].includes(r.variant) &&
                  ((r.priority = r.priority === 'first' ? 'strong' : 'first'), (s = !0));
                break;
              case 'hero':
              case 'aid':
              case 'slide':
              case 'rally':
                if (d > (this.field.size?.height ?? 600) || a < 0 || d < 0) return !1;
                if (((s = this.order(t, K(a, d), i)), s && this.mode === 'plan'))
                  for (let o of this.friends)
                    (t === 'hero' ? o === this.hero : t === 'rally' && o.base?.index === i) &&
                      ((o.x = o.home.x), (o.y = o.home.y), (o.moving = !1));
                break;
            }
            return (
              s &&
                !this.endless &&
                ((t === 'skill' || t === 'send') && (a = 0),
                (t === 'skill' || t === 'send' || t === 'remove' || t === 'target') && (d = 0),
                t !== 'rally' && (i = 0),
                this.moves.push([this.clock, t, a, d, i])),
              s
            );
          }
          activate() {
            if (this.skill > 0 || this.mode !== 'active' || this.hero.hp <= 0) return !1;
            let t = this.config.hero;
            if (
              ((this.skill = le[t].wait * (this.config.school === 2 ? 0.8 : 1)),
              t === 0 && (this.rush = 7),
              t <= 1)
            ) {
              for (let a of this.friends)
                (t === 1 && a.hp <= 0 && (a.ready = this.time),
                  a.hp > 0 &&
                    ((a.hp = Math.min(a.max, a.hp + a.max * (t ? 0.68 : 0.38))),
                    this.visual('heal', a)));
              t === 1 && (this.hp = Math.min(this.maxHearts, this.hp + 2));
            } else if (t === 2)
              for (let a of this.enemies)
                ((a.stun = Math.max(a.stun, a.kind === 'chief' ? 1.6 : 3)),
                  this.visual('frost', a, a, 1.6));
            else
              for (let a of [...this.enemies].sort((d, i) => i.hp - d.hp).slice(0, 7))
                (this.visual('falcon', this.hero, a), this.damage(a, 140));
            return (this.emit('ring', this.hero, 127), !0);
          }
          spawn(t) {
            super.spawn(t);
            let a = this.enemies.at(-1),
              d = a.kind === 'chief',
              i = 1 + [0, 0.36, 0.72, 0.8][this.stage] + (a.wave - 1) * 0.095;
            ((a.max = Math.max(
              1,
              Math.round(((a.max * (this.multiplier + (a.wave - 1) * 0.095)) / i) * (d ? 0.82 : 1)),
            )),
              (a.hp = a.max),
              this.vow !== -1 && (a.speed *= 1.12),
              this.field.weather === 'wind' && a.kind === 'horse' && (a.speed *= 0.82),
              this.field.weather === 'rain' && (a.speed *= 0.91),
              d && ((this.bossPhase = 0), (this.bossTimer = this.time + 3.7), (this.bossVeil = !1)));
          }
          moveFriend(t, a) {
            let d = t.base && t.base.fork === 1;
            super.moveFriend(t, a * (this.rush > 0 ? 1.35 : 1) * (d ? 1.4 : 1));
          }
          lit(t) {
            return this.bases.some((a) => a?.variant === 3 && k(t, a) < 215 + a.level * 23);
          }
          radius(t, a, d, i = -1) {
            let r = t < 4 ? Lt(pe[t].shape, a, this.perks).range : pe[t].range + 14 * (a - 1);
            ((t === 0 && i === 1) || (t === 3 && i === 0) || (t === 4 && i === 1)) && (r += 64);
            let s = this.field.weather;
            return (
              ![1, 3, 5, 6, 7].includes(t) &&
                !this.lit(d) &&
                (r *= s === 'night' ? 0.8 : s === 'mist' ? 0.85 : 1),
              r
            );
          }
          damage(t, a, d = null) {
            let i = d?.variant;
            if (t.kind === 'chief') {
              let r = this.field.boss;
              if (this.bossVeil && d && i !== 3 && !this.lit(d)) return;
              (r === 'ram' || r === 'marshal') && t.hp > t.max / 2 && (a *= 0.68);
            }
            (i === 4 && t.kind === 'guard' && (a /= 0.64), super.damage(t, Math.round(a), d));
          }
          allies(t, a) {
            for (let d of this.friends) {
              if (k(d, t) > a) continue;
              if (d.hp <= 0) {
                t.fork === 0 && (d.ready -= 1.35);
                continue;
              }
              let i = d.hp,
                r = (this.field.weather === 'heat' ? 2 : 1) * (t.fork === 1 ? 2 : 1);
              ((d.hp = Math.min(d.max, d.hp + (12 + t.level * 10) * r)),
                i < d.hp && (this.visual('heal', d), (t.hits += d.hp - i)));
            }
          }
          fire(t, a) {
            if (t.variant === 1) return super.fire(t, a);
            if (((t.kick = Math.max(0, t.kick - a)), (t.cd = Math.max(0, t.cd - a)), t.cd > 0)) return;
            let d = t.variant,
              i = t.level,
              r = i - 1,
              s = t.fork,
              o = this.radius(d, i, t, s);
            if (d === 5) {
              (this.allies(t, o), (t.cd = 2.4 - r * 0.3));
              return;
            }
            if (d === 6) {
              ((t.cd = 2), this.visual('aura', t));
              return;
            }
            if (d === 7) {
              if (!this.enemies.some((M) => M.hp > 0)) return;
              let f = 14 + i * 6;
              if (
                ((t.cd = s === 0 ? 5.5 : 10 - r * 0.9),
                (this.cash += f),
                (t.hits += f),
                this.emit('fall', t, f),
                this.visual('coin', t),
                s === 1 &&
                  this.friends.filter((u) => u.role === 'reserve' && u.expires > this.time).length < 6)
              ) {
                let u = this.powers.aid;
                ((this.powers.aid = 0), this.order('aid', t.flag), (this.powers.aid = u));
              }
              return;
            }
            let n = this.enemies.filter((f) => f.hp > 0 && k(f, t) <= o);
            if (!n.length) return;
            let h = Lt(t.kind, i, this.perks),
              l = h.damage,
              L = h.period,
              c = 0,
              p = 0;
            for (let f of this.bases)
              !f ||
                f.variant !== 6 ||
                k(f, t) > this.radius(6, f.level, f) ||
                ((c = Math.max(c, 0.11 * f.level + (f.fork === 0 ? 0.12 : 0))),
                f.fork === 1 && (p = 0.32));
            if (
              (d === 4 &&
                ((l = [74, 127, 176][r] * (s === 1 ? 2 : 1) * (1 + 0.06 * this.perks.stone)),
                (L = 1.54)),
              d === 3)
            ) {
              for (let f of n)
                ((f.slow = L + 0.48),
                  (f.strength = Math.max(f.strength, ci[r])),
                  this.damage(f, l * (s === 1 ? 3 : 1), t));
              ((t.cd = L), (t.kick = 0.26), this.emit('ring', t, o));
              return;
            }
            (d === 0 && (s === 0 && (L *= 0.5), s === 1 && (l *= 2)),
              d === 2 && s === 1 && (l *= 1.26),
              (L *= 1 - c),
              (l = Math.round(l * (1 + p))));
            let $ = n.filter(
              (f) =>
                (d === 2 || f.hp > f.marked) && !(f.kind === 'chief' && this.bossVeil && !this.lit(t)),
            );
            if (
              ($.sort((f, M) =>
                t.priority === 'first' ? f.remaining - M.remaining : M.hp - M.marked - f.hp + f.marked,
              ),
              !!$.length)
            ) {
              ((t.cd = L), (t.kick = 0.26));
              for (let f of $.slice(0, d === 4 && s === 0 ? 2 : 1)) {
                if (d === 4) {
                  (this.visual('falcon', t, f, 0.38), this.damage(f, l, t), this.emit('hit', f, 0));
                  continue;
                }
                let M = d === 0,
                  u = M ? 0.1 + k(t, f) / 1780 : 0.43 + k(t, f) / 1410,
                  P = f.fighting || f.stun ? 0 : u * f.speed * (1 - f.strength);
                (M && (f.marked += l),
                  this.shots.push({
                    from: t,
                    to: this.field.roads[f.road].at(f.d + P, f.lane),
                    enemy: M ? f : null,
                    kind: M ? 'tower' : 'keep',
                    time: 0,
                    duration: u,
                    damage: l,
                    radius: M ? 0 : 60 + i * 7 + (s === 1 ? 39 : 0),
                    source: t,
                  }));
              }
            }
          }
          impact(t) {
            if ((super.impact(t), t.kind === 'keep' && t.source?.fork === 0))
              for (let a of this.enemies) k(a, t.to) < t.radius && (a.stun = Math.max(a.stun, 0.93));
          }
          chief(t) {
            let a = this.field.boss ?? 'ram';
            if (
              (a === 'banner' &&
                this.enemies.some((d) => d !== t && d.hp > 0 && k(t, d) < 140) &&
                (t.hp = Math.min(t.max, t.hp + ae * 28)),
              a === 'shade')
            ) {
              let d = this.time % 6.1 < 2.3 && !this.lit(t);
              (d !== this.bossVeil && this.visual('vanish', t), (this.bossVeil = d));
            }
            if (
              (a === 'rider' &&
                this.bossPhase < 2 &&
                t.d >= (this.field.roads[t.road].length * (1 + this.bossPhase)) / 3 &&
                (this.bossPhase++, (t.speed *= 1.45), this.emit('ring', t, 82)),
              a === 'marshal' &&
                t.hp <= t.max / 2 &&
                !this.bossPhase &&
                (this.bossPhase++, (t.speed *= 1.5), this.emit('ring', t, 110)),
              (a === 'drummer' || a === 'marshal') && this.time >= this.bossTimer)
            ) {
              this.bossTimer = this.time + 6;
              for (let d = 0; d < 2; d++) {
                this.spawn({ time: this.time, road: t.road, kind: d ? 'line' : 'scout', wave: t.wave });
                let i = this.enemies.at(-1);
                ((i.d = Math.max(0, t.d - d * 35 - 16)),
                  Object.assign(i, this.field.roads[t.road].at(i.d, i.lane)),
                  (i.remaining = this.field.roads[t.road].length - i.d));
              }
              this.emit('boss', t, 0);
            }
          }
          step() {
            if (this.over) return;
            if (this.mode === 'plan') {
              ((this.planCursor += ae), (this.time = this.planCursor));
              return;
            }
            (this.clock++,
              (this.skill = Math.max(0, this.skill - ae)),
              (this.rush = Math.max(0, this.rush - ae)));
            let t = this.boss;
            (t ? this.chief(t) : (this.bossVeil = !1),
              super.step(),
              this.cleared > this.clearedWaves &&
                (this.config.school === 1 &&
                  !this.over &&
                  (this.hp = Math.min(this.maxHearts, this.hp + 1)),
                (this.clearedWaves = this.cleared)),
              this.bursts.length && (this.bursts = this.bursts.filter((a) => this.time - a.t < a.life)));
          }
          frame(t, a) {
            for (this.pending += Math.min(0.25, Math.max(0, t)); this.pending >= ae;)
              (this.pending < 2 * ae && a?.(), this.step(), (this.pending -= ae));
            return this.pending / ae;
          }
          checkpoint() {
            if (!this.endless) return this.snapshot();
            let {
              time: t,
              mode: a,
              clock: d,
              cash: i,
              hp: r,
              score: s,
              kills: o,
              wave: n,
              cleared: h,
              countdown: l,
              span: L,
              flash: c,
              powers: p,
              skill: $,
              rush: f,
              bossTimer: M,
              bossPhase: u,
              bossVeil: P,
            } = this;
            return {
              version: 2,
              config: this.config,
              stream: this.stream(),
              state: {
                time: t,
                mode: a,
                clock: d,
                cash: i,
                hp: r,
                score: s,
                kills: o,
                wave: n,
                cleared: h,
                countdown: l,
                span: L,
                flash: c,
                powers: p,
                skill: $,
                rush: f,
                bossTimer: M,
                bossPhase: u,
                bossVeil: P,
              },
              bases: this.bases,
              enemies: this.enemies,
              future: this.future,
              friends: this.friends.map(({ base: H, foe: A, expires: b, ...R }) => ({
                ...R,
                expires: Number.isFinite(b) ? b : null,
                base: H?.index ?? null,
                foe: A?.id ?? null,
              })),
              shots: this.shots.map(({ source: H, enemy: A, from: b, ...R }) => ({
                ...R,
                from: Md(b),
                enemy: A,
                source: H && this.bases[H.index] === H ? H.index : H,
              })),
            };
          }
          static resume(t, a = () => {}) {
            if (t.version === 1) return e.replay(t, a);
            if (
              t.version !== 2 ||
              t.config.mode !== 'endless' ||
              !['plan', 'active'].includes(t.state.mode) ||
              t.bases.length !== oe[t.config.id].sites.length ||
              !Number.isInteger(t.stream.seed) ||
              !Number.isSafeInteger(t.stream.sequence)
            )
              throw Error('Bad position');
            let d = new e(t.config, a);
            d.restoreStream(t.stream.seed, t.stream.sequence);
            for (let r of pn) {
              let s = t.state[r];
              if (r !== 'mode' && r !== 'powers' && !Number.isFinite(s) && typeof s != 'boolean')
                throw Error('Bad counter');
              Object.assign(d, { [r]: s });
            }
            ((d.clearedWaves = d.cleared),
              (d.planCursor = d.mode === 'plan' ? d.time : 0),
              (d.bases = t.bases),
              (d.enemies = t.enemies),
              (d.future = t.future));
            let i = new Map(d.enemies.map((r) => [r.id, r]));
            if (
              ((d.friends = t.friends.map(({ base: r, foe: s, expires: o, ...n }) => ({
                ...n,
                base: r === null ? null : d.bases[r],
                foe: s === null ? null : (i.get(s) ?? null),
                expires: o ?? 1 / 0,
              }))),
              (d.hero = d.friends.find((r) => r.role === 'hero')),
              !d.hero || d.bases.some((r, s) => r && (!pe[r.variant] || r.index !== s)))
            )
              throw Error('Bad company');
            return (
              (d.shots = t.shots.map(({ source: r, enemy: s, ...o }) => ({
                ...o,
                source: typeof r == 'number' ? d.bases[r] : r,
                enemy: s ? (i.get(s.id) ?? s) : null,
              }))),
              d
            );
          }
          snapshot() {
            if (this.endless) throw Error('Use a field checkpoint for endless play');
            return { version: 1, config: this.config, at: this.clock, moves: this.moves.slice() };
          }
          static replay(t, a = () => {}) {
            if (
              t?.version !== 1 ||
              !Number.isInteger(t.at) ||
              t.at < 0 ||
              t.at > 108e3 ||
              !Array.isArray(t.moves) ||
              t.moves.length > 1500
            )
              throw Error('Bad recording');
            let d = new e(t.config);
            d.replaying = !0;
            let i = (r) => {
              if (!Number.isSafeInteger(r) || r < d.clock || r > t.at) throw Error('Bad time');
              for (; d.clock < r;) {
                if (d.mode !== 'active') throw Error('Outside of battle');
                d.step();
              }
            };
            for (let r of t.moves) {
              if (!Array.isArray(r) || r.length !== 5 || !r.slice(2).every(Number.isInteger))
                throw Error('Bad action');
              if ((i(r[0]), !d.act(r[1], r[2], r[3], r[4]))) throw Error('Impossible order');
            }
            return (i(t.at), (d.replaying = !1), (d.emit = a), d);
          }
        }),
        (pn = [
          'time',
          'mode',
          'clock',
          'cash',
          'hp',
          'score',
          'kills',
          'wave',
          'cleared',
          'countdown',
          'span',
          'flash',
          'powers',
          'skill',
          'rush',
          'bossTimer',
          'bossPhase',
          'bossVeil',
        ]));
    });
  function je(e, t, a, d, i) {
    (J(e, '#0a1a2388', t, a, d, i), J(e, '#111d2345', t + d * 0.14, a, d * 1.2, i * 1.2));
  }
  function Mn(e, t, a, d, i) {
    let { width: r, height: s, u: o } = t,
      n = t.top + (t.portrait ? -12 : 53) * o,
      h = n + 44 * o;
    if (
      (na(e, r, h, a.sky, 457 + i, 0.39),
      i !== 1 &&
        oa(
          e,
          r * 0.72,
          n - 39 * o,
          o * (i === 2 ? 20 : 35),
          i === 2 ? '#ffefd0' : '#ffe8a1',
          '#fee7a155',
        ),
      i === 2)
    )
      for (let L = 0; L < 44; L++) J(e, '#fffadc', r * d(), n * d(), o, 1);
    for (let L = 0; L < 2; L++) {
      let c = Xe(
        Array.from({ length: 17 }, (p, $) => [($ * r) / 16, n + o * ((L - 1) * 17 - 12 - d() * 31)]),
        o * 27,
        i * 20 + L,
      );
      if ((e.save(), (e.globalAlpha = 0.65 + L * 0.35), ht(e, c, h, a.peak, 67 + L), e.restore(), L))
        for (let p = 0; p < 150; p++) {
          let $ = d() * r;
          ue(e, $, Mt(c, $) + o * 34, o * (15 + d() * 32), a.pines[p % 2], d);
        }
    }
    let l = Xe(
      Array.from({ length: 15 }, (L, c) => [(r * c) / 14, n + o * (d() * 21 - 11)]),
      o * 11,
      53,
    );
    (e.beginPath(), e.moveTo(0, s));
    for (let [L, c] of l) e.lineTo(L, c);
    (e.lineTo(r, s),
      e.closePath(),
      e.save(),
      e.clip(),
      (e.fillStyle = _e(e, n, s, a.field)),
      e.fillRect(0, 0, r, s));
    for (let L = 0; L < 1e3; L++) {
      let c = d() * r,
        p = d() * s,
        $ = (6 + 85 * d() ** 2) * o,
        f = L % 2 ? a.grass[L % 4] + '32' : a.field[L % 5] + '50';
      B(e, f, [
        c - $,
        p,
        c - $ * 0.4,
        p - $ * 0.2,
        c,
        p - $ * 0.13,
        c + $ * d(),
        p - $ * 0.32,
        c + $,
        p - $ * 0.11,
        c + $ * 0.25,
        p + $ * 0.12,
        c - $ * 0.3,
        p + $ * 0.06,
      ]);
    }
    for (let L = 0; L < 4500; L++) {
      let c = d() * r,
        p = s * d(),
        $ = (0.7 + 4 * d() ** 2) * o;
      if (
        (B(e, a.grass[L % 5] + '77', [c, p, c + $ * 1.7, p - $ * 0.14, c + $ * 0.8, p + $ * 0.38]),
        !(L % 4))
      )
        for (let f = 0; f < 4; f++) {
          let M = c + f * 1.6 * o;
          B(e, a.grass[(f + L) % 5] + 'aa', [
            M,
            p,
            M + o * (f - 1.3) * 2,
            p - (2 + d() * 5) * o,
            M + 1.35 * o,
            p,
          ]);
        }
    }
    e.restore();
  }
  function Bn(e, t, a, d) {
    let { u: i } = t,
      r = (o) => 527 + Math.sin((o - 313) * 0.021) * 15 + Math.sin((o - 313) * 0.035) * 8,
      s = (o, n = 0) => t.screen(K(r(o) + n, o));
    (e.save(), (e.lineJoin = 'round'));
    for (let [o, n] of [
      [99, '#283e36'],
      [91, a.rock[1]],
      [78, '#144953'],
      [70, '#14666c'],
      [51, '#20878a'],
      [32, '#43a19a'],
    ]) {
      let h = [];
      for (let l = t.portrait ? -240 : 46; l <= 900; l += 7) {
        let L = s(l, d() * 3 - 1.5);
        h.push(L.x, L.y);
      }
      D(e, n, o * (t.portrait ? t.sy : t.sx), h);
    }
    for (let o = 0; o < 260; o++) {
      let n = d() * 885 - 90,
        h = (d() - 0.5) * 66;
      if (!t.portrait && n < 48) continue;
      let l = s(n, h),
        L = s(n + d() * 21, h);
      if (o % 4) D(e, o % 3 ? '#acf1d9a3' : '#12656adf', i * (1 + d() * 2), [l.x, l.y, L.x, L.y]);
      else {
        let c = s(n, (o % 8 === 0 ? 1 : -1) * (34 + d() * 15));
        Ve(e, c.x, c.y, (4 + d() * 17) * i, (3 + d() * 11) * i, a.rock, d);
      }
    }
    e.restore();
  }
  function Tn(e, t) {
    let a = t.screen(K(527, 318));
    (e.save(),
      e.translate(a.x, a.y),
      t.portrait ? (e.rotate(Math.PI * 0.5), e.scale(t.sy, t.sx)) : e.scale(t.sx, t.sy),
      V(e, T, -63, -36, 126, 81));
    for (let d = -5; d <= 5; d++) {
      let i = d * 11;
      (V(e, d % 2 ? '#b66a33' : '#cd8642', i - 5, -34, 10, 69),
        B(e, '#ffcc6e', [i - 5, 30, i - 5, -36, i - 2, -28]),
        B(e, '#754531', [i + 3, -30, i + 4, 34, i + 1, 26]));
    }
    for (let d of [-1, 1]) {
      let i = d * 35;
      (V(e, T, -64, i - 4, 128, 8), V(e, '#e6a651', -64, i - 4, 128, 3));
      for (let r = -60; r <= 60; r += 30)
        (V(e, T, r - 5, i - 8, 10, 13),
          V(e, '#a0592d', r - 4, i - 7, 7, 8),
          V(e, '#efbc6b', r - 4, i - 7, 7, 3));
    }
    e.restore();
  }
  function Hn(e, t, a, d, i, r) {
    (e.save(), (e.lineJoin = 'round'), (e.lineCap = 'round'));
    let s = I(58 * t.u, 29, 133),
      o = r.map((n) => {
        let h = [],
          l = t.screen(n.at(0));
        t.portrait || h.push(-25, l.y);
        for (let c = 0; c < n.length + 8; c += 7) {
          let p = t.screen(n.at(c));
          h.push(p.x + d() * t.u, p.y + d() * t.u);
        }
        let L = t.screen(n.at(n.length));
        return (t.portrait || h.push(t.width + 20, L.y), h);
      });
    for (let [n, h] of [1.23, 1.16, 1.1, 1, 0.91].entries()) {
      let l = [a.earth[0] + '66', a.earth[0], a.earth[1], a.earth[2], a.earth[3]][n];
      for (let L of o) D(e, l, s * h, L);
    }
    for (let n of r) {
      for (let h = 0; h < n.length; h += 1 + d() * 2.5) {
        let l = t.screen(n.at(h)),
          L = t.screen(n.at(Math.min(n.length, h + 3))),
          c = k(l, L) || 1,
          p = (L.x - l.x) / c,
          $ = (L.y - l.y) / c,
          f = d(),
          M = d() < 0.5 ? -1 : 1,
          u = (f < 0.36 ? 0.38 + d() * 0.21 : d() * 0.4) * s * M,
          P = l.x + $ * u,
          H = l.y - p * u,
          A = (0.5 + 6 * d() ** 2) * t.u;
        f < 0.08
          ? (J(e, a.earth[0] + '9a', P, H, A * 0.87, A * 0.45),
            J(e, a.earth[4] + 'b6', P - A * 0.19, H - A * 0.27, A * 0.56, A * 0.21))
          : B(e, (f < 0.36 ? a.earth[1] : f < 0.7 ? a.earth[2] : a.earth[4]) + 'ad', [
              P - p * A,
              H - $ * A,
              P + p * A * 1.4,
              H + $ * A * 1.4,
              P + $ * 1.9 * t.u,
              H - p * 1.9 * t.u,
            ]);
      }
      for (let h = 0; h < n.length; h += 9 + d() * 32) {
        let l = t.screen(n.at(h, 9)),
          L = t.screen(n.at(h + 11, 9));
        D(e, a.earth[1] + '45', t.u, [l.x, l.y, L.x, L.y]);
      }
    }
    (e.restore(), i === 1 && Tn(e, t));
  }
  function Kt(e, t, a, d, i = !1) {
    (e.save(),
      e.translate(t, a),
      e.scale(d, d),
      (e.lineJoin = 'round'),
      je(e, 0, -1, 29, 7),
      S(e, 'M-29 0L-10-36L13-37L30-6L6 2Z', i ? '#ad311c' : '#c7a475', T, 2),
      B(e, i ? '#e85a22' : '#ffe1a0', [-27, -1, -10, -34, 6, 0]),
      B(e, '#563429', [-7, -34, 12, -35, 28, -6, 19, -5]),
      B(e, T, [-20, -1, -10, -23, -4, 1]),
      D(e, T, 1.4, [-35, 2, -8, -37, 14, -37, 36, -2]),
      B(e, '#fff9d1', [-26, -1, -12, -32, -20, -2, -10, -22, -19, 0]),
      i && (D(e, '#fee390', 2, [-3, -27, 17, -29]), D(e, '#fee390', 2, [3, -31, 14, -7])),
      e.restore());
  }
  function Dn(e, t, a, d, i) {
    (q(e, t, a, 79 * d, '#ff932783'), q(e, t, a, 26 * d, '#ffe1878c'), je(e, t, a, 13 * d, 6 * d));
    for (let r = 0; r < 8; r++) {
      let s = (ne * r) / 8;
      Ve(
        e,
        t + Math.cos(s) * 13 * d - 3 * d,
        a + Math.sin(s) * 6 * d,
        8 * d,
        5 * d,
        ['#432e28', '#9b5738', '#ffa957'],
        i,
      );
    }
    (D(e, T, 4 * d, [t - 9 * d, a + 2 * d, t + 9 * d, a - 4 * d]),
      D(e, '#562825', 3 * d, [t - 9 * d, a - 4 * d, t + 9 * d, a + 3 * d]));
  }
  function Jn(e, t, a, d, i, r) {
    (e.save(), e.translate(t, a), e.scale(d, d), e.rotate(0.33 - r() * 0.66));
    for (let s = 0; s < 3; s++)
      for (let o = -4; o < 4; o++) {
        let n = o * 8 + (s % 2) * 4,
          h = -s * 4;
        (V(e, T, n, h, 8, 5), V(e, i.rock[1], n, h, 7, 4), s === 2 && V(e, i.rock[2], n, h, 8, 1.5));
      }
    e.restore();
  }
  function Un(e, t, a, d, i, r) {
    let s = d * (0.6 + 0.55 * r());
    for (let o = 0; o < 6; o++) {
      let n = t + (r() - 0.6) * 36 * s,
        h = a + (r() - 0.5) * 9 * s;
      (D(e, i.pines[0], 3 * s, [n, h, n + 2 * s, h - s * 18, n - 4 * s, h - 29 * s]),
        D(e, i.pines[0], 2 * s, [n, h - 13 * s, n + 8 * s, h - 23 * s]));
    }
    for (let o = 0; o < 4; o++) Ve(e, t - s * 27 + r() * 31 * s, a, 17 * s, 13 * s, i.rock, r);
  }
  function Qn(e, t, a, d, i, r, s, o) {
    let { width: n, height: h, u: l } = t,
      L = [],
      c = s.sites.map((u) => t.screen(u)),
      p = s.roads.flatMap((u) =>
        Array.from({ length: Math.ceil(u.length / 17) + 1 }, (P, H) => t.screen(u.at(H * 17))),
      ),
      $ = (u) => {
        if (i !== 1) return !0;
        let { x: P, y: H } = t.world(u);
        return (
          Math.abs(P - 527 - Math.sin((H - 313) * 0.021) * 15 - Math.sin((H - 313) * 0.035) * 8) > 57
        );
      },
      f = (u, P, H) => {
        let A = (b, R) => (u.x - b.x) ** 2 + (u.y - I(u.y, b.y, b.y + H * l)) ** 2 > (R * l) ** 2;
        return (
          $(u) &&
          (!o || o(u, P, H)) &&
          c.every((b) => A(b, P + 42)) &&
          p.every((b) => A(b, P + 35)) &&
          L.every((b) => A(b, P + b.h * 0.25))
        );
      },
      M = bn[i];
    for (let [u, [P, H]] of M.entries()) {
      let A = t.screen(K(P, H));
      for (let b = 0; b < 20; b++) {
        let R = K(A.x + (d() - 0.5) * l * b * 6, A.y + (d() - 0.38) * l * b * 5);
        if (f(R, 25, 37)) {
          L.push({
            ...R,
            type: i === 2 ? 'camp' : i === 3 ? 'ruins' : !i && !u ? 'church' : 'village',
            h: 52,
          });
          break;
        }
      }
    }
    for (let u = 0; u < 940; u++) {
      let P = K(d() * n, d() * h);
      if (P.y < t.top + (t.portrait ? -5 : 50) * l) continue;
      let H = Math.min(P.x, n - P.x, h - P.y) / l,
        A = I((H < 82 ? 33 : 17) + d() ** 2 * (H < 76 ? 73 : 47), 15, 103),
        b = d(),
        R = b < 0.053 ? 'wall' : b < (i === 3 ? 0.59 : 0.25) ? 'cliff' : b < 0.63 ? 'cedar' : 'trees',
        N = R === 'cliff' ? A * 0.48 : R === 'wall' ? 16 : A;
      f(P, R === 'wall' ? 29 : Math.min(21, N * 0.29), N * 0.82) && L.push({ ...P, type: R, h: N });
    }
    L.sort((u, P) => u.y - P.y);
    for (let { x: u, y: P, type: H, h: A } of L) {
      let b = A * l;
      if (H === 'trees' || H === 'cedar')
        if ((je(e, u, P, 0.27 * b, 0.072 * b), H === 'trees'))
          for (let R = 0; R < 3; R++) {
            let N = u + (R - 1) * 0.18 * b;
            ue(
              e,
              N,
              P - 2 * l,
              R === 1 ? b * 0.93 : b * (d() * 0.35 + 0.41),
              a.pines[R % 2],
              d,
              a.pines[(R % 2) + 2],
            );
          }
        else ue(e, u, P, b, a.pines[0], d, a.pines[2]);
      else
        H === 'cliff'
          ? (je(e, u, P, 0.73 * b, 0.25 * b),
            Ve(e, u - b * 0.76, P, 1.55 * b, b, a.rock, d),
            Ve(e, u - b * 0.83, P + b * 0.18, 0.72 * b, b * 0.36, a.rock, d))
          : H === 'wall'
            ? Jn(e, u, P, l, a, d)
            : H === 'ruins'
              ? (Un(e, u, P, l, a, d), r.push({ x: u, y: P - 6 * l, kind: 'smoke', size: 1.1 }))
              : H === 'camp'
                ? (Kt(e, u - 14 * l, P - 8 * l, l * 0.68),
                  Kt(e, u + 19 * l, P - 9 * l, l * 0.58),
                  Dn(e, u, P + 8 * l, l, d),
                  r.push({ x: u, y: P + 8 * l, kind: 'flame', size: 1 }))
                : (je(e, u, P, l * 36, l * 8),
                  H === 'church'
                    ? (e.save(),
                      e.translate(u - 3 * l, P - 3 * l),
                      e.scale(0.74 * l, 0.74 * l),
                      Nd(e, 0, 0),
                      e.restore())
                    : (pt(e, u - 13 * l, P - 4 * l, l * 0.95, !1),
                      r.push({ x: u - 13 * l, y: P - l * 39, kind: 'smoke', size: 0.68 })),
                  pt(e, u + 19 * l, P + 4 * l, l * 0.68, !1),
                  pt(e, u - 15 * l, P + 8 * l, l * 0.56, !1));
    }
    if (i === 1)
      for (let u = t.portrait ? 0 : 1; u < 11; u++)
        r.push({ ...t.screen(K(530, 28 + 49 * u)), kind: 'mist', size: d() });
  }
  function Nr(e, t, a, d = Vt[a], i = a, r) {
    let s = r?.palette ?? Pn[a],
      o = F(480 + i),
      n = [];
    Mn(e, t, s, o, a);
    let h = r?.paint(e, t);
    (a === 1 && Bn(e, t, s, o), Hn(e, t, s, o, a, d.roads), Qn(e, t, s, o, a, n, d, h));
    let { width: l, height: L, u: c } = t,
      p = e.createRadialGradient(
        l * 0.5,
        L * 0.45,
        Math.min(l, L) * 0.15,
        l * 0.5,
        L * 0.45,
        Math.hypot(l, L) * 0.55,
      );
    return (
      p.addColorStop(0, '#101c2300'),
      p.addColorStop(0.54, '#101c2300'),
      p.addColorStop(1, '#0a16228b'),
      (e.fillStyle = p),
      e.fillRect(0, 0, l, L),
      (e.fillStyle = _e(e, 0, t.top + 26 * c, ['#101827ad', '#10182700'])),
      e.fillRect(0, 0, l, t.top + 26 * c),
      n
    );
  }
  function Wr(e, t, a, d, i) {
    let { u: r, width: s, height: o } = t;
    for (let [n, h] of i.entries()) {
      let { x: l, y: L, kind: c, size: p } = h;
      if (c === 'mist') {
        if (n === 0 || Math.abs(t.world(h).y - 317) < 46) continue;
        let $ = t.world(h),
          f = t.screen(K($.x + 16 * Math.cos(d + n), $.y + 9 * Math.sin(d + n))),
          M = Ht(f, t.screen(K($.x + 12, $.y + 30)), 0.4);
        D(e, '#bcf3e5aa', r, [f.x, f.y, M.x, M.y]);
        continue;
      }
      if (c === 'flame') {
        let $ = Math.sin(d * 17 + n) + Math.cos(d * 23);
        q(e, l, L - 9 * r, r * (29 + 2 * $), '#ff8f1593');
        for (let f = 0; f < 3; f++) {
          let M = l + r * 5 * (f - 1),
            u = 12 + 5 * Math.sin(f * 53 + 13 * d);
          B(e, f === 1 ? '#ffe958' : '#fc6f11', [
            M - 6 * r,
            L,
            M - r * $,
            L - u * r,
            M + 5 * r,
            L,
            M + r,
            L + 2 * r,
          ]);
        }
      }
      for (let $ = 0; $ < 6; $++) {
        let f = ($ / 6 + 0.31 * d + 0.2 * n) % 1,
          M = (3 + f * 7) * p * r,
          u = l + (f * 17 + Math.sin(d + n + f * 5) * 4) * r,
          P = L - (f * 54 + (c === 'flame' ? 9 : 0)) * r;
        ((e.globalAlpha = (1 - f) * 0.32),
          J(e, a === 3 ? '#251c26' : '#fff5dc', u, P, M * 1.39, M),
          (e.globalAlpha = 1));
      }
    }
    if (a === 2 || a === 3)
      for (let n = 0; n < 26; n++) {
        let h = (((n * 53.71 + 0.95 * d) % 26) * s) / 26,
          l = (1 - ((0.073 * d + n * 9.77) % 1)) * o,
          L = r * (1.1 + Math.sin(d * 3 + n));
        J(e, a === 2 ? '#ffe483' : '#ffc45b', h, l, L, L * 0.72);
      }
  }
  var Pn,
    bn,
    Bd = C(() => {
      'use strict';
      y();
      Qe();
      at();
      tt();
      Pn = [
        {
          sky: ['#e6a45c', '#ffdf90', '#ebad57'],
          peak: ['#536c71', '#b7a17b', '#344f5d', '#ffdb91'],
          field: ['#758148', '#a8994d', '#bd9d52', '#908845', '#506440'],
          pines: ['#142f31', '#274333', '#4b6236', '#9b9c43'],
          earth: ['#6f4b30', '#ae693d', '#dab063', '#eed18c', '#ffe9a3'],
          rock: ['#3e473d', '#897860', '#ebc07e'],
          grass: ['#8a7135', '#e6c354', '#ffe797', '#5a6735', '#414c2e'],
        },
        {
          sky: ['#72a0ab', '#cee1c9', '#a0baba'],
          peak: ['#3d5b65', '#779991', '#314c5e', '#c6d2b8'],
          field: ['#385956', '#627f60', '#80955f', '#57765a', '#254848'],
          pines: ['#102c33', '#143d3d', '#296149', '#809356'],
          earth: ['#483e2c', '#92623a', '#c29155', '#e2bd75', '#f6df9a'],
          rock: ['#2c4441', '#68796a', '#c6c598'],
          grass: ['#506138', '#afb34e', '#dfe58a', '#60804a', '#2d4e42'],
        },
        {
          sky: ['#162037', '#364369', '#c07a56'],
          peak: ['#2a3b50', '#5c5c6d', '#142939', '#b28e77'],
          field: ['#29454a', '#39545a', '#4d5c59', '#32464b', '#1b3040'],
          pines: ['#0a1a2c', '#112939', '#183a46', '#486064'],
          earth: ['#1c2835', '#685045', '#84715f', '#b68e61', '#ffce78'],
          rock: ['#102332', '#334650', '#768585'],
          grass: ['#4a544a', '#728164', '#d1b06c', '#354f4d', '#23373c'],
        },
        {
          sky: ['#99352b', '#ed7841', '#ffd26e'],
          peak: ['#824539', '#c26635', '#483333', '#ffb551'],
          field: ['#784831', '#9f5831', '#b3713c', '#956033', '#493734'],
          pines: ['#1b2529', '#373831', '#584d2a', '#a27c38'],
          earth: ['#583222', '#934725', '#cf884c', '#efb76a', '#ffdb8b'],
          rock: ['#363237', '#715346', '#e59d5a'],
          grass: ['#9c4f20', '#d9792b', '#ffcb61', '#77532a', '#4b4130'],
        },
      ];
      bn = [
        [
          [105, 155],
          [860, 492],
          [528, 274],
        ],
        [
          [686, 149],
          [103, 348],
          [939, 424],
        ],
        [
          [185, 239],
          [481, 540],
          [871, 419],
        ],
        [
          [408, 364],
          [698, 90],
          [941, 457],
        ],
      ];
    });
  function Rn(e, t, a, d) {
    let i = t * ne,
      r = a * Math.sin(i - 0.3) * 2,
      s = (o, n) => {
        let h = o ? 15 : -16,
          l = i + (o ? 0 : 3) + (n ? 1.19 : 0),
          L = Math.max(0, Math.sin(l)) * a,
          c = h + Math.cos(l) * 14 * a + (n ? -3 : 3),
          p = (h + c) * 0.5 + (o ? 1 : -1) * (2 + L * 6),
          $ = -12 - L * 4,
          f = -1 - 9 * L,
          M = [h, -22 + r, p, $, c, f];
        (D(e, T, 5.5, M), D(e, n ? '#984729' : '#5f3126', 3.1, M), J(e, T, c + 1, f, 3, 1.7));
      };
    (s(!1, !1),
      s(!0, !1),
      e.save(),
      e.translate(0, r),
      S(e, `M-21-30Q-32 -38 -40 ${-26 + 6 * Math.cos(i)}L-34-26L-39-18Q-29-18 -21-27Z`, T),
      S(
        e,
        'M-23-22Q-29-36-15-37L8-35L18-44L21-52L25-47L32-48L31-43L40-36L37-31L27-34L23-25Q20-18 10-18L-8-19Q-19-14-23-22Z',
        '#a14e2b',
        T,
        2.3,
      ),
      S(e, 'M-23-27Q-22-37-16-33L3-30L18-40L26-44L20-39L13-27L-7-30L-15-31Z', '#e28c45'),
      S(e, 'M6-35L14-47L18-45L21-50L22-44L15-37L10-31Z', T),
      J(e, T, 30, -41, 1.5, 1.5),
      D(e, '#ffe492', 1, [26, -45, 29, -36, 37, -33]),
      S(e, 'M-13-36L9-38L5-26L-10-25Z', '#b91e16', T, 1.6),
      D(e, '#f7c960', 1.7, [-9, -28, 3, -29]),
      e.save(),
      e.translate(-3, -36),
      e.rotate(0.16 + 0.21 * a * Math.sin(i + 0.22) + Math.sin(d * 7) * 0.37),
      S(e, 'M-9 0L-8-14Q-6-21 5-19L10-10L7 2Z', '#265575', T, 2),
      S(e, 'M-6-15L-4-18L8-5L6-1Z', '#ffe39c'),
      S(e, 'M-4-21L-4-28L6-26L8-21L4-18Z', '#edaa59', T, 1.8),
      S(e, 'M-6-26L-4-32L5-32L7-25Z', '#d7241b', T, 1.9),
      D(e, T, 6, [-3, -11, 2, -7, 17, -9]),
      D(e, '#3c6482', 3, [-3, -12, 3, -8, 16, -10]),
      e.restore(),
      D(e, T, 1.2, [10, -45, 28, -34]),
      D(e, T, 7, [-5, -36, 5, -31, 3, -21]),
      D(e, '#38516b', 4, [-5, -37, 5, -32, 3, -27]),
      e.restore(),
      s(!1, !0),
      s(!0, !0));
  }
  function zr(e, t, a, d, i, r) {
    let s = An[e],
      o = i > 0 ? 'strike' : r > 0.09 ? 'hit' : d > 0.25 ? 'walk' : 'wait',
      n =
        o === 'strike'
          ? 1 - i / 0.405
          : o === 'walk'
            ? a / (e === 'horse' ? 72 : Mi[e] * 1.32)
            : t * 0.69,
      h = o === 'strike' ? 22 : o === 'walk' ? 24 : o === 'hit' ? 1 : 9,
      l = Math.floor(Oe(n, 1) * h),
      L = (e === 'horse' ? e : s) + o + l,
      c = yr.get(L);
    if (!c) {
      let p = Pt(192, 161, 0.9);
      (p.translate(78, 149), (p.lineJoin = 'round'), (p.lineCap = 'round'));
      let $ = l / h;
      (e === 'horse'
        ? (p.scale(1.58, 1.58), Rn(p, $, o === 'walk' ? 1 : 0, o === 'strike' ? $ : 0))
        : ed(
            p,
            {
              time: $ * 1.56,
              distance: o === 'walk' ? $ * 185 : 0,
              speed: o === 'walk' ? 226 : 0,
              lift: 0,
              vy: 0,
              slope: 0,
              landing: 0,
              dodge: 0,
              attack: o === 'strike' ? 0.405 * (1 - $) : 0,
              side: 1,
              hurt: o === 'hit' ? 0.81 : 0,
              guard: o === 'wait' ? 0.22 : 0,
            },
            s,
          ),
        (c = p.canvas),
        yr.set(L, c));
    }
    return c;
  }
  function Bi(e, t, a, d, i, r) {
    (e.save(),
      e.translate(t, a),
      e.rotate(i),
      J(e, r, 0, 0, d, d),
      J(e, '#ae211b', d * 0.36, -d * 0.18, d * 0.8, d * 0.8));
    let s = [];
    for (let o = 0; o < 10; o++) {
      let n = d * (o % 2 ? 0.17 : 0.42);
      s.push(d * 0.99 + Math.cos(o * Math.PI * 0.2) * n, Math.sin(o * Math.PI * 0.2) * n);
    }
    (B(e, r, s), e.restore());
  }
  function Sn(e, t, a) {
    if (t === 'standard' || t === 'chief') {
      let d = Math.sin(a * 7) * 2.6;
      (D(e, T, 2, [-6, -14, -10, -67]),
        B(e, '#ae211b', [-10, -66, -23, -64, -34, -66 + d, -32, -49 + d, -24, -48, -9, -50]),
        D(e, '#ecad41', 1.3, [-10, -65, -23, -63, -33, -65 + d]),
        Bi(e, -24, -57, 4.4, 0, '#fff4c6'));
    }
    t === 'hero' &&
      (S(e, 'M-7-63L0-70L7-63L0-56Z', '#ffdb6a', T, 1.5), S(e, 'M-3-63L0-66L3-63L0-60Z', '#bf2a18'));
  }
  function qr(e, t, a, d) {
    let i = 'role' in a ? a.role : a.kind,
      r = Mi[i] / 126,
      s = t.screen(a),
      o = z(d / 0.78);
    (e.save(),
      e.translate(s.x, s.y),
      e.scale(t.u * t.facing(a), t.u),
      (e.globalAlpha = 1 - z((d - 0.24) / 0.76)),
      e.translate(-d * 6, -Math.sin(d * Math.PI) * 3),
      e.rotate(-1.5 * o),
      e.drawImage(zr(i, 0, 0, 0, 0, 0.15), -78 * r, -149 * r, 192 * r, 161 * r),
      e.restore());
  }
  function xr(e, t, a, d) {
    let i = 'role' in a,
      r = i ? a.role : a.kind,
      s = t.screen(a),
      o = t.u,
      n = t.facing(a),
      h = Mi[r],
      l = r === 'hero',
      L = r === 'chief';
    (e.save(), e.translate(s.x, s.y), e.scale(o, o));
    let c = r === 'horse' ? 24 : h * 0.33;
    if ((je(e, 1, 0, c, 4.5), l || L || i)) {
      let f = l ? '#ffe36c' : L ? '#ff4430' : '#5cf2b0';
      ((l || L) && q(e, 0, -19, 42, l ? '#ffce3977' : '#e13919aa'),
        e.beginPath(),
        e.ellipse(0, -1, c + 1.6, 6.4, 0, 0, ne),
        (e.lineWidth = 3.6),
        (e.strokeStyle = T),
        e.stroke(),
        (e.lineWidth = 1.9),
        (e.strokeStyle = f),
        e.stroke());
    } else (a.slow > 0 || a.inspired) && J(e, a.slow > 0 ? '#68ecefb0' : '#ff792cbb', 0, -2, 13, 4.6);
    if (a.run > 0.7) {
      e.globalAlpha = 0.51;
      let f = Oe(a.stride / 15, 1);
      (J(e, '#fff0bb', n * (-8 - f * 8), -f * 5, 2 + f * 2, 2), (e.globalAlpha = 1));
    }
    (e.save(), e.scale(n, 1), Sn(e, r, d));
    let p = zr(r, d + a.id, a.stride, a.run, a.swing, a.hurt),
      $ = h / 126;
    if (
      (e.drawImage(p, -78 * $, -149 * $, 192 * $, 161 * $),
      e.restore(),
      a.hurt > 0.1 && q(e, 1, -0.52 * h, 16, '#fff6cea5'),
      (i && a.role !== 'hero') || a.hp < a.max)
    ) {
      let f = L ? 48 : l ? 32 : 21,
        M = l ? -77 : -h - 6;
      (V(e, T, -f / 2 - 1, M - 1, f + 2, 5.4),
        V(e, i ? '#74fc93' : '#ff5130', -f / 2, M, f * I(a.hp / a.max), 3.3));
    }
    e.restore();
  }
  var Mi,
    An,
    yr,
    Or = C(() => {
      'use strict';
      y();
      Qe();
      _d();
      tt();
      Bd();
      ((Mi = {
        hero: 57,
        ally: 37,
        reserve: 38,
        line: 37,
        guard: 44,
        scout: 31,
        horse: 48,
        standard: 39,
        chief: 60,
      }),
        (An = {
          hero: 'hero',
          ally: 'hero',
          reserve: 'hero',
          line: 'guard',
          scout: 'sentinel',
          horse: 'sentinel',
          guard: 'officer',
          chief: 'officer',
          standard: 'sentinel',
        }));
      yr = new Map();
    });
  function Hd(e, t) {
    (je(e, 3, 5, 34, 12), J(e, T, 0, 0, 34, 19), J(e, t ? '#a57548' : '#d99947', 0, -2, 33, 18));
    let a = F(36);
    for (let d = 0; d < 14; d++) {
      let i = (d * ne) / 14,
        r = i + 0.413,
        s = (h, l) => [Math.cos(h) * l, Math.sin(h) * l * 0.54 - 3];
      (B(e, t ? (d % 2 ? '#735343' : '#594939') : d % 2 ? '#ffe196' : '#f2c16e', [
        ...s(i, 26),
        ...s(i, 33),
        ...s(r, 33),
        ...s(r, 26),
      ]),
        D(e, '#523628', 1, [...s(i, 26), ...s(i, 33)]));
      let o = (a() - 0.5) * 65,
        n = 4 + 11 * a();
      J(e, '#77451f', o, n, 2, 1);
    }
    (J(e, t ? '#553922' : '#463426', 0, -3, 27, 14),
      J(e, t ? '#835234' : '#9b5b2c', 0, -2, 25, 12),
      t ||
        (J(e, '#dda14e', 0, -1, 22, 10),
        S(e, 'M-5-24H5V-14H15V-4H5V6H-5V-4H-15V-14H-5Z', Gt, T, 3.5),
        B(e, '#ffbd45', [-3, -5, 4, -5, 4, 5, -4, 5, -4, 1, 10, -9, 14, -10, 14, -5])));
  }
  function Td(e, t, a, d, i, r = !1) {
    (e.save(),
      e.translate(t, a),
      e.scale(d / 54, i / 22),
      B(e, T, [-29, 0, -3, -22, 4, -22, 29, -1, 26, 3, 6, 0, -25, 4]),
      B(e, r ? '#1e7581' : In, [-26, -1, -2, -20, 2, -20, 6, -4]),
      B(e, r ? '#134152' : '#741e21', [5, -3, 2, -20, 25, -1]));
    for (let s = -2; s <= 2; s++)
      D(e, r ? '#359391' : '#ff7130', 0.93, [-1, -19, s * 6 - 9, -4.5 + s * -0.49]);
    (D(e, Gt, 1.5, [-26, -1, -2, -20, 2, -20, 6, -4, -25, 0]),
      D(e, r ? '#53beb6' : '#ff7024', 1.1, [5, -4, 25, -1]),
      e.restore());
  }
  function Ma(e, t, a, d = !1) {
    (D(e, T, 2, [t, a, t, a - 21]),
      B(e, T, [t - 1, a - 22, t + 22, a - 23, t + 16, a - 16, t + 23, a - 11, t - 1, a - 9]),
      B(e, d ? '#228f8c' : '#d52415', [
        t + 1,
        a - 20,
        t + 17,
        a - 21,
        t + 13,
        a - 16,
        t + 17,
        a - 13,
        t + 1,
        a - 11,
      ]),
      D(e, Gt, 1.5, [t + 2, a - 16, t + 12, a - 17]),
      D(e, Gt, 1.5, [t + 6, a - 20, t + 6, a - 12]),
      J(e, Ye, t, a - 23, 2, 2));
  }
  function Hi(e, t, a, d) {
    let i = t * 0.5,
      r = F(d);
    (B(e, T, [-i - 2, 0, -i - 2, -a, 6, -a - 5, i + 2, -a, i + 2, 0, 6, 5]),
      e.save(),
      e.transform(1, -0.125, 0, 1, -i, 2),
      Zt(e, i + 6, a + 1, 5, r),
      e.restore(),
      e.save(),
      e.transform(1, 0.19, 0, 1, 6, -1),
      Zt(e, i - 6, a, 4, r, !0),
      e.restore(),
      D(e, T, 1.6, [-i, 1, 6, -2, i, 1]));
  }
  function jn(e, t) {
    let a = 39 + 6 * t,
      d = t === 3 ? 50 : 42;
    if (
      (Hi(e, d, a, 48 + t),
      S(e, 'M-13 1V-12Q-8-21-3-12V0Z', T, '#8f5737'),
      D(e, '#e37629', 2, [-10, -9, -10, -1]),
      V(e, T, 11, -18, 4, 10),
      t > 1)
    ) {
      (V(e, T, -d / 2 - 2, -25, d + 4, 5), V(e, Ye, -d / 2 - 1, -24, d + 2, 2));
      for (let i of [-1, 1])
        (e.save(),
          e.translate(i * (d / 2 - 1), 4),
          Hi(e, 15, 18, 881),
          Td(e, 0, -14, 22, 12),
          V(e, T, -4, -12, 4, 7),
          e.restore());
    }
    (e.save(),
      e.translate(0, -a),
      B(e, T, [-d * 0.5 - 3, -3, d * 0.5 + 3, -3, d * 0.5 + 3, 15, 6, 13, -d * 0.5 - 3, 16]));
    for (let i of [-16, -6, 4, 14])
      (V(e, i > 5 ? '#935b35' : '#ffe298', i - 1, 1, 4, 13), V(e, Ye, i, 1, 2, 7));
    (D(e, Ye, 2.5, [-d * 0.5 - 3, 14, 6, 11, d * 0.5 + 3, 14]),
      t === 3 && Ma(e, 0, -14),
      Td(e, 0, -1, d + 15, t === 3 ? 23 : 19),
      e.restore());
  }
  function gn(e, t) {
    (e.save(),
      e.translate(0, -5),
      t >= 2 && Kt(e, 15, -8, 0.87, !1),
      Ma(e, -3, -30),
      Kt(e, t > 1 ? -10 : 0, 1, 1.1, !0),
      t >= 3 && (Kt(e, 17, 4, 0.88, !0), D(e, T, 2, [-34, 7, -34, -29]), Ma(e, -34, -26)));
    for (let a = 0; a < (t === 3 ? 5 : 3); a++) {
      let d = 24 - a * 5,
        i = 9 - a * 0.68;
      (S(e, `M${d} ${i}v-10l2 -4 3 4v10Z`, '#ad5e2b', T, 1.3),
        D(e, Ye, 1, [d + 1, i - 9, d + 1, i - 2]));
    }
    e.restore();
  }
  function En(e, t) {
    let a = -26 - t * 5;
    (e.save(),
      e.translate(0, a),
      S(e, `M-28 0H28L32 ${-a}Q3 ${-a + 12} -32 ${-a}Z`, '#785d4a', T, 3),
      e.save(),
      e.clip(new Path2D(`M-28 0H28L31 ${-a}Q3 ${-a + 11} -31 ${-a}Z`)),
      e.translate(-34, -a + 6),
      Zt(e, 68, -a + 5, 6, F(28), !0),
      e.translate(0, 1),
      Zt(e, 29, -a + 6, 7, F(81)),
      e.restore());
    for (let d of [-19, 0, 19]) (V(e, T, d - 3, 12, 5, 11), V(e, '#ffad3a', d - 2, 17, 2, 5));
    (J(e, T, 0, 2, 32, 12), J(e, '#ba8052', 0, 0, 30, 10), J(e, T, 0, -1, 22, 7));
    for (let d = 0; d < 9; d++) {
      let i = Math.cos((d * ne) / 9) * 27,
        r = Math.sin((d * ne) / 9) * 7;
      (S(e, `M${i - 5} ${r}v-10h10v10Z`, i < 3 ? '#c48b5b' : '#755747', T, 1.6),
        V(e, '#ffda8f', i - 5, r - 10, 10, 3));
    }
    t > 1 && Ma(e, -20, -10);
    for (let d = 0; d < t + 2; d++) {
      let i = ((d % 3) - 1) * 11,
        r = -9 - 9 * Math.floor(d / 3);
      (J(e, T, i, r, 8, 8),
        B(e, '#667478', [i - 6, r - 1, i - 2, r - 6, i + 4, r - 5, i + 1, r - 3, i - 4, r + 2]),
        D(e, Gt, 1, [i - 5, r - 3, i - 2, r - 6, i + 2, r - 6]));
    }
    (t === 3 && D(e, Ye, 2, [-31, 27, 0, 30, 31, 27]), e.restore());
  }
  function kn(e, t) {
    let a = 39 + t * 5;
    if (
      (Hi(e, 36, a, 80),
      S(e, `M-15 -16V${-a + 14}q13 -20 26 0V-16Z`, T, '#b07442', 1.5),
      e.save(),
      e.translate(-2, -a * 0.5 - 1),
      V(e, '#e18c2a', -1, -24, 2, 15),
      J(e, Ye, 0, 10, 3.2, 3.2),
      S(e, 'M-11 9L-7 4L-6-6Q0-14 6-6L8 4L11 9Z', '#dd771c', T, 1.7),
      S(e, 'M-9 7L-6 3L-5-5Q-2-9 3-7L0 3L5 7Z', Ye),
      D(e, Gt, 1.4, [-6, 5, -3, -5, 0, -7]),
      D(e, Ye, 2, [-11, 8, 11, 8]),
      e.restore(),
      t > 1)
    )
      for (let d of [-1, 1])
        (V(e, T, d * 20 - 4, -33, 9, 33),
          V(e, '#d69c58', d * 20 - 3, -32, 5, 29),
          Td(e, d * 20, -30, 15, 11, !0));
    (t === 3 && Ma(e, 0, -a - 17, !0), Td(e, 0, -a, 48, 20, !0), D(e, Ye, 3, [-20, -a + 4, 18, -a + 4]));
  }
  function es(e) {
    if (!Ti) {
      let t = Pt(92, 68, 2);
      (t.translate(46, 35), Hd(t, !1), (Ti = t.canvas));
    }
    e.drawImage(Ti, -46, -35, 92, 68);
  }
  function Dd(e, t) {
    let a = e + t,
      d = _r.get(a);
    if (!d) {
      let i = Pt(100, 132, 2);
      ((i.lineJoin = 'round'),
        (i.lineCap = 'round'),
        i.translate(50, 112),
        Hd(i, !0),
        { tower: jn, company: gn, keep: En, bell: kn }[e](i, t),
        (d = i.canvas),
        _r.set(a, d));
    }
    return d;
  }
  var Ye,
    Gt,
    In,
    Ti,
    _r,
    Di = C(() => {
      'use strict';
      Qe();
      y();
      tt();
      Bd();
      ((Ye = '#ffce65'), (Gt = '#fff1b8'), (In = '#bf3c1b'));
      _r = new Map();
    });
  var Jd,
    ts = C(() => {
      'use strict';
      y();
      at();
      Jd = class {
        width;
        height;
        portrait;
        left;
        top;
        sx;
        sy;
        u;
        constructor(t, a, d) {
          ((this.width = t), (this.height = a));
          let i = (this.portrait = t / a < 0.91),
            r = i ? I(t * 0.025, 7, 24) : I(t * 0.036, 18, 86);
          ((this.left = d.left + r),
            (this.top = d.top + (i ? I(a * 0.04, 22, 46) : -Math.min(12, a * 0.022))));
          let s = d.bottom + (i ? I(a * 0.029, 14, 36) : 0),
            { width: o, height: n } = d.world ?? { width: Rr, height: Sr };
          ((this.sx = Math.max(0.1, (t - d.left - d.right - 2 * r) / (i ? n : o))),
            (this.sy = Math.max(0.1, (a - this.top - s) / (i ? o : n))),
            (this.u = I(Math.sqrt(this.sx * this.sy), 0.49, Math.min(this.sx, this.sy) * 1.31 + 0.06)));
        }
        screen(t) {
          return K(
            this.left + this.sx * (this.portrait ? t.y : t.x),
            this.top + this.sy * (this.portrait ? t.x : t.y),
          );
        }
        world(t) {
          let a = (t.x - this.left) / this.sx,
            d = (t.y - this.top) / this.sy;
          return this.portrait ? K(d, a) : K(a, d);
        }
        facing(t) {
          let a = this.portrait ? t.faceY : t.faceX,
            d = this.portrait ? t.faceX : t.faceY;
          return Math.abs(a) > 0.13 ? Math.sign(a) : Math.sign(d) || 1;
        }
        get touch() {
          return Math.max(43, 58 * this.u);
        }
      };
    });
  function $t(e, t, a, d, i, r = 2, s = '', o = !1) {
    let n = t.screen(a);
    (e.save(),
      e.beginPath(),
      e.ellipse(n.x, n.y, Math.max(0, d * t.sx), Math.max(0, d * t.sy), 0, 0, ne),
      s && ((e.fillStyle = s), e.fill()),
      o && e.setLineDash([6 * t.u, 5 * t.u]),
      (e.lineWidth = Math.max(1, r * t.u)),
      (e.strokeStyle = i),
      e.stroke(),
      e.restore());
  }
  function Cn(e, t, a, d, i = !0) {
    ((e.textAlign = 'center'), (e.font = '900 21px Source, sans-serif'));
    let r = (t > 0 ? '+' : '') + t;
    ((e.lineWidth = 4.4),
      (e.strokeStyle = '#26191b'),
      (e.lineJoin = 'round'),
      e.strokeText(r, a, d),
      (e.fillStyle = i ? Ke : '#ffc0a0'),
      e.fillText(r, a, d));
  }
  function Vn(e, t, a, d) {
    let { x: i, y: r } = t.screen(a.exit),
      s = t.u;
    (e.save(),
      e.translate(i, r),
      e.scale(s, s),
      q(e, 0, -20, 51, '#ffd04f69'),
      je(e, 1, 0, 28, 8),
      D(e, T, 5, [0, 0, 0, -84]),
      D(e, '#d8994f', 2.5, [-0.9, 0, -0.9, -84]),
      J(e, T, 0, -84, 4.4, 4.4),
      J(e, Ke, -1, -85, 2.7, 2.7));
    let o = t.portrait && i < t.width / 2 ? 1 : -1;
    (sa(e, 0, -79, o * 50, 34, d),
      S(e, 'M-21 -13L-13 -17L13 -17L21 -13L25 0L1 6L-24 1Z', '#805643', T, 2.3),
      B(e, '#ffd88b', [-21, -12, -12, -16, 10, -16, 19, -12, 4, -10, -21, -9]),
      B(e, '#da9451', [-21, -8, 3, -9, 1, 4, -22, 0]),
      D(e, T, 1.6, [-11, -8, -10, -3, 1, -3, 3, -9]),
      e.restore());
  }
  function Xn(e, t, a, d) {
    let { u: i } = t;
    for (let [r, s] of a.field.roads.entries()) {
      let o = t.screen(s.at(1)),
        n = t.screen(s.at(50)),
        h = Math.atan2(n.y - o.y, n.x - o.x);
      if (a.mode === 'plan')
        for (let L = 58; L < s.length - 50; L += 107) {
          let c = (d * 41) % 107,
            p = t.screen(s.at(L + c)),
            $ = t.screen(s.at(L + c + 8));
          L + c > s.length - 42 ||
            (e.save(),
            e.translate(p.x, p.y),
            e.rotate(Math.atan2($.y - p.y, $.x - p.x)),
            e.scale(i, i),
            (e.globalAlpha = 0.24 + 0.23 * Math.cos(d * 3.5 - L * 0.007 + r)),
            B(e, '#7e391b', [-6, -8, 5, 0, -6, 8, -2, 0]),
            e.restore());
        }
      (e.save(),
        e.translate(o.x, o.y),
        e.scale(i, i),
        J(e, T, 0, 0, 19, 19),
        J(e, '#ffb553', 0, 0, 17, 17),
        J(e, '#ae211b', 0, 0, 15.3, 15.3),
        Bi(e, -3, 0, 9, 0, Ba),
        e.rotate(h));
      let l = 19 + Math.sin(d * 5) * 2;
      (B(e, T, [l, -12, l + 12, 0, l, 12, l + 3, 0]),
        B(e, Ke, [l + 3, -7, l + 9, 0, l + 3, 7, l + 5, 0]),
        e.restore());
    }
  }
  function vn(e, t, a, d, i, r) {
    let { x: s, y: o } = t.screen(a);
    (e.save(), e.translate(s, o + 6 * t.u));
    let n = r ? 1 : d - a.born,
      h = z(n / 0.28) + 0.085 * Math.sin(Math.PI * I((n - 0.21) / 0.23)),
      l = r ? 0 : 0.036 * Math.sin((Math.PI * a.kick) / 0.26);
    (e.scale((1 + l) * t.u, (1 - l) * t.u),
      e.scale(1, h),
      i && q(e, 0, -28, 50, '#fff899ce'),
      e.drawImage(Dd(a.kind, a.level), -50, -112, 100, 132),
      a.kick > 0.12 && a.kind === 'tower' && q(e, 0, -is.tower, 16, '#fff0aca5'));
    let L = 7 + a.level * 5;
    S(e, `M${-L} 5H${L}l4 6-4 7H${-L}l-4 -7Z`, T, '#dba861', 1.25);
    for (let c = 0; c < a.level; c++) {
      let p = (c - 0.5 * (a.level - 1)) * 10;
      B(e, Ke, [p - 4, 11, p, 7, p + 4, 11, p, 15]);
    }
    e.restore();
  }
  function as(e, t, a) {
    let d = t.screen(e.from),
      i = t.screen(e.enemy ?? e.to),
      r = t.u,
      s = e.kind === 'slide' ? 202 : is[e.source.kind] + (e.source.level - 1) * 5,
      o = e.kind === 'tower' ? 6 : e.kind === 'keep' ? 67 : 23;
    return K(j(d.x, i.x, a), j(d.y - s * r, i.y - (e.enemy ? 21 : 0) * r, a) - r * 4 * a * (1 - a) * o);
  }
  function Fn(e, t, a) {
    let d = I(a.time / a.duration),
      { x: i, y: r } = as(a, t, d),
      s = as(a, t, Math.max(0, d - 0.17));
    if (
      (e.save(),
      e.translate(i, r),
      e.rotate(Math.atan2(r - s.y, i - s.x)),
      e.scale(t.u, t.u),
      a.kind === 'tower')
    )
      (D(e, '#7c3613', 4, [-18, 0, 0, 0]), D(e, '#ffec9d', 2.8, [-18, 0, 0, 0]), J(e, Ba, 0, 0, 3, 3));
    else {
      let o = a.kind === 'keep' ? 0.78 : 1.28;
      (e.scale(o, o),
        B(e, '#fff2b1aa', [-37, -5, 2, -4, 3, 5, -29, 8, -16, 2]),
        e.rotate(d * 6),
        S(e, 'M-10-2L-5-10L6-8L11 1L4 9L-6 8Z', '#70452d', T, 2.7),
        B(e, '#f9bc60', [-9, -3, -5, -9, 6, -7, -3, -3, -4, 5]));
    }
    e.restore();
  }
  function Yn(e, t, a, d, i) {
    let r = I((d - a.start) / a.life),
      s = t.screen(a),
      o = a.kind === 'ring' ? ds : Ke;
    if (
      (e.save(),
      (e.globalAlpha = 1 - r * r),
      a.kind === 'ring' || a.kind === 'order' || a.kind === 'boom' || a.kind === 'revive')
    ) {
      let h = (Math.abs(a.value) > 4 ? Math.abs(a.value) : 39) * (1 - (1 - r) ** 2);
      ($t(e, t, a, h, o, 2.4, o + '32'), a.kind === 'ring' && $t(e, t, a, Math.max(0, h - 20), o, 1.6));
    }
    if (
      (e.translate(s.x, s.y),
      e.scale(t.u, t.u),
      a.kind === 'boom' || a.kind === 'hit' || a.kind === 'swing' || a.kind === 'hurt')
    ) {
      let n = a.kind === 'boom',
        h = n ? a.value : 21;
      if (
        (e.translate(0, n ? 0 : -18),
        q(e, 0, 0, (n ? 51 : 19) * (1 - r * 0.5), n ? '#ffad3be5' : '#ffefb4df'),
        !i)
      )
        for (let l = 0; l < (n ? 17 : 6); l++) {
          let L = l * 2.395 + a.start,
            c = (0.56 + (l % 3) * 0.13) * h * r,
            p = Math.cos(L) * c,
            $ = Math.sin(L) * c * 0.8 - 4 * r * (1 - r) * h * 0.49;
          n
            ? (J(e, l % 2 ? '#f2cd96a0' : '#7d523459', p * 0.76, $ * 0.43, 5 + r * 9, 6 + r * 6),
              J(e, l % 3 ? '#473235' : '#f9ae52', p, $, 3.1, 2.5))
            : D(e, Ba, 1.8, [p, $, p * 1.45, $ * 1.25]);
        }
    }
    if (['build', 'upgrade', 'sell', 'fall', 'alert'].includes(a.kind)) {
      if (a.kind === 'build' || a.kind === 'upgrade')
        for (let h = 0; h < 9; h++)
          J(e, Ke, Math.cos(h * 1.72) * 32, 5 - 4 * r * (1 - r) * (20 + h * 4), 1.9, 1.8);
      let n = a.kind === 'alert' ? -31 : a.kind === 'fall' ? -28 : -65;
      Cn(e, a.value, 0, n - (i ? 0 : 42 * z(r)), a.kind !== 'alert');
    }
    e.restore();
  }
  var Zn,
    Ke,
    Ba,
    ds,
    is,
    Ud,
    rs = C(() => {
      'use strict';
      y();
      za();
      qa();
      Qe();
      Or();
      fi();
      at();
      Di();
      ts();
      tt();
      Bd();
      ((Zn = {
        build: 0.81,
        sell: 0.85,
        fall: 0.88,
        upgrade: 0.93,
        swing: 0.16,
        hit: 0.18,
        boom: 0.49,
        ring: 0.87,
        order: 0.65,
        alert: 1.15,
        revive: 0.75,
        hurt: 0.51,
      }),
        (Ke = '#ffe597'),
        (Ba = '#fff2c4'),
        (ds = '#65f5e2'),
        (is = { tower: 42, company: 23, bell: 46, keep: 38 }));
      Ud = class {
        backdrop;
        live;
        ctx;
        a;
        marks = [];
        effects = [];
        reduced;
        biome = 0;
        constructor(t, a) {
          ((this.backdrop = t.querySelector('.terrain')),
            (this.live = t.querySelector('.action')),
            (this.reduced = a));
        }
        resize(t, a, d, i, r = i.stage, s = r, o) {
          ((this.a = new Jd(t, a, d)),
            (this.ctx = kt(this.live, t, a, 1.8)),
            (this.biome = r),
            (this.marks = Nr(kt(this.backdrop, t, a), this.a, r, i.field, s, o)));
        }
        event(t, a, d, i) {
          let r = Zn[t];
          if (!r) return;
          let s = (t === 'fall' || t === 'hurt') && 'hp' in a ? a : void 0;
          this.effects.push({ kind: t, x: a.x, y: a.y, value: d, start: i, life: r, unit: s });
        }
        drawUnit(t, a, d, i, r) {
          xr(t, a, d, i);
        }
        drawPost(t, a, d, i, r) {
          vn(t, a, d, i, r, this.reduced);
        }
        paint(t, a) {
          let { ctx: d, a: i, reduced: r } = this,
            { u: s, width: o, height: n } = i,
            h = r ? 0 : t.time;
          (d.clearRect(0, 0, o, n), Wr(d, i, this.biome, h, this.marks), Xn(d, i, t, h), Vn(d, i, t, h));
          let l = t.bases[a.site],
            L = t.field.sites[a.site];
          if (L) {
            let $ = a.radius ?? Lt(l?.kind ?? a.preview ?? 'tower', l?.level ?? 1, t.perks).range;
            if (
              ($t(d, i, L, $, '#293d38a6', 5),
              $t(d, i, L, $, Ke, 2.3, '#ffe08024', !0),
              $t(d, i, L, 42, Ke, 2.2, '#ffe47255'),
              l?.kind === 'company')
            ) {
              let f = i.screen(l),
                M = i.screen(l.flag);
              (d.save(),
                d.setLineDash([4 * s, 5 * s]),
                D(d, T, 3 * s, [f.x, f.y, M.x, M.y]),
                d.restore(),
                $t(d, i, l.flag, 28, Ke, 3, '#fffabc55'));
            }
          }
          if (
            t.hero.hp > 0 &&
            (t.hero.moving || a.order === 'hero') &&
            ($t(d, i, t.hero.home, 24, Ke, 2), k(t.hero, t.hero.home) > 25)
          ) {
            let $ = i.screen(t.hero),
              f = i.screen(t.hero.home);
            (d.save(),
              d.setLineDash([4 * s, 5 * s]),
              D(d, Ba, 2 * s, [$.x, $.y, f.x, f.y]),
              d.restore());
          }
          let c = t.mode === 'plan' && !t.bases.some(Boolean) && !L && !a.order;
          for (let [$, f] of t.field.sites.entries()) {
            if (t.bases[$]) continue;
            let M = i.screen(f);
            if ((d.save(), d.translate(M.x, M.y), d.scale(s, s), c && $ === 1)) {
              q(d, 0, -3, 59 + 9 * Math.sin(4 * h), '#ffffa9df');
              let u = -54 + Math.sin(h * 5) * 5;
              S(d, `M-7 ${u}h14v8h9l-16 14-16 -14h9Z`, '#e23917', Ba, 2);
            }
            (a.site === $ && d.scale(1.14, 1.14), a.order && (d.globalAlpha = 0.52), es(d), d.restore());
          }
          if (!r)
            for (let $ of this.effects)
              $.unit && t.time - $.start < 0.38 && qr(d, i, $.unit, (t.time - $.start) / 0.38);
          let p = [...t.enemies, ...t.friends.filter(($) => $.hp > 0), ...t.bases.filter(($) => !!$)];
          p.sort(($, f) => (i.portrait ? $.x - f.x : $.y - f.y));
          for (let $ of p)
            'hp' in $ ? this.drawUnit(d, i, $, h, t) : this.drawPost(d, i, $, t.time, $ === l);
          for (let $ of t.shots) Fn(d, i, $);
          this.effects = this.effects.filter(($) => t.time - $.start < $.life);
          for (let $ of this.effects) Yn(d, i, $, t.time, r);
          if (a.order && a.aim) {
            let $ = t.tap(a.aim),
              f = a.order !== 'rally' || (!!l && k($, l) <= Lt('company', l.level, t.perks).range);
            $t(
              d,
              i,
              $,
              a.order === 'slide' ? 108 : a.order === 'aid' ? 53 : 29,
              f ? ds : '#ff3520',
              3.5,
              f ? '#28ffe242' : '#ff332255',
            );
          }
          t.flash > 0 &&
            !r &&
            ((d.strokeStyle = `rgba(211,36,22,${t.flash})`),
            (d.lineWidth = s * 25),
            d.strokeRect(0, 0, o, n));
        }
      };
    });
  var Ji,
    ss = C(() => {
      Ji = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 327 590" aria-hidden="true" fill="#16242a" stroke-linejoin="round" stroke-linecap="round">
  <!-- Ink, warm midtone, thread and highlights are separate plates. -->
  <defs>
    <pattern id="flax" width="7" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(33)">
      <path d="M0 0H2L1 9H0Z" opacity=".37"/>
    </pattern>
    <pattern id="wool" width="19" height="22" patternUnits="userSpaceOnUse">
      <path fill="#dfa053" d="M0 11L9 1L19 11L9 21ZM4 11L9 16L15 11L9 6Z" style="fill-rule:evenodd"/>
      <path d="M5 11L9 7L14 11L9 15Z" fill="#842919"/>
    </pattern>
    <linearGradient id="sunlit"><stop stop-color="#ffefa9"/><stop offset=".37" stop-color="#f4a14b"/><stop offset="1" stop-color="#a04728"/></linearGradient>
  </defs>
  <!-- The crook. -->
  <path d="M12 123Q5 75 40 71Q63 69 68 100L57 563L41 567L53 101Q54 82 38 84Q18 87 24 121Z"/>
  <path d="M17 117Q11 80 39 76Q60 74 63 100L52 557L46 560L58 100Q57 77 37 80Q16 83 20 117Z" fill="#ad5b2d"/>
  <path d="M56 90L62 101L54 346L56 118L52 158Z" fill="#ffc670"/>
  <path d="M55 317L51 500M54 179L63 173M55 184L62 179M10 105L22 100M13 113L22 109" stroke="#793623" stroke-width="2"/>
  <!-- Shoes and stockings. -->
  <path d="M117 442L175 461L145 535L148 561Q142 574 61 564Q57 544 82 544L100 526Z"/>
  <path fill="#d39550" d="M110 513L141 518L139 536L84 547L106 531Z"/>
  <path fill="#fcdf96" d="M69 555Q116 547 119 536L134 539L92 556Z"/>
  <path fill="#a34120" d="M75 552L89 545L108 528L137 535L121 549L142 546L144 558L105 562L65 558Z"/>
  <path d="M87 546L102 555L109 539L118 552L124 539M69 557L107 561L141 555" fill="none" stroke="#eaad5a" stroke-width="3"/>
  <path d="M188 448L237 458L252 535L256 566Q216 584 158 579L155 568L192 549L199 533Z"/>
  <path fill="#f3ce88" d="M201 505L233 505L242 537L204 540Z"/>
  <path fill="#724432" d="M208 515L235 515L241 534L226 532L223 522L211 532Z"/>
  <path fill="#ad4721" d="M166 568L194 555L205 536L239 541L250 562L209 572L164 575Z"/>
  <path d="M180 564L212 539L219 553L230 540M166 574L209 570L249 561" stroke="#fbb65e" stroke-width="4" fill="none"/>
  <!-- Rear arm. -->
  <path d="M152 138L182 173L151 239L109 249L61 232L72 197L115 199Z" stroke="#18222b" stroke-width="6"/>
  <path fill="#fff2c5" d="M158 143L173 179L147 229L113 240L70 227L75 201L117 203Z"/>
  <path fill="#be7540" d="M76 221L123 231L110 218L132 222L116 206L131 212L155 183L143 230L111 240Z"/>
  <path fill="#bf3120" d="M71 198L90 202L85 234L68 230Z"/>
  <path fill="url(#wool)" d="M74 198L90 202L85 234L69 230Z"/>
  <path d="M75 204L65 193L46 188L34 196L31 211L38 228L64 229L73 225Z" fill="url(#sunlit)" stroke="#18232b" stroke-width="4"/>
  <path d="M39 199L56 202L55 217L39 214M35 206L55 209M59 206L65 212L62 222" stroke="#772d1c" stroke-width="2.6" fill="none"/>
  <path fill="#fff0ad" d="M35 200L44 191L57 194L46 195L42 202Z"/>
  <!-- Long wool skirt and an overlaid linen apron. -->
  <path d="M141 245L210 233L231 263L285 493L273 504L212 518L193 516L159 512L93 500L75 490L107 336Z"/>
  <path fill="#596461" d="M155 253L214 251L240 312L278 486L216 501L151 495L82 484L120 338Z"/>
  <path fill="#35434b" d="M187 268L220 293L264 477L238 470L217 360L226 464L197 485Z"/>
  <path d="M204 266L213 358L218 349L228 475L211 480L193 313ZM249 351L272 484L249 468L245 406L237 423Z"/>
  <path fill="#d19b59" d="M206 271L239 329L245 390L228 336L220 337ZM262 415L277 484L265 479L265 459Z"/>
  <path fill="#c4361b" d="M85 470L158 476L208 479L276 466L280 488L208 505L85 485Z"/>
  <path d="M85 472L206 484L275 470M83 482L210 499L279 483" fill="none" stroke="#f2b963" stroke-width="3.4"/>
  <path fill="url(#wool)" d="M90 470L205 482L277 467L278 488L207 505L85 485Z"/>
  <path d="M131 242L185 254L205 467L154 483L76 464L87 417L116 264Z" stroke="#16242a" stroke-width="6" fill="#df9753"/>
  <path fill="#ffefbe" d="M132 248L153 259L113 430L135 412L150 334L163 353L168 449L193 453L174 473L82 455Z"/>
  <path fill="#b46838" d="M167 269L176 283L193 453L179 454L166 389L170 433L160 394ZM138 267L91 452L91 434Z"/>
  <path fill="url(#flax)" d="M135 281L97 449L130 463L140 391L132 405ZM164 312L184 453L168 454L151 337Z"/>
  <path fill="#922e1d" d="M84 434L139 447L200 443L203 465L150 475L79 458Z"/>
  <path fill="url(#wool)" d="M86 435L147 449L201 442L202 465L153 475L79 458Z"/>
  <path d="M87 458L83 471M95 459L92 471M104 461L102 475M113 463L112 476M123 465L121 478M135 467L135 481M147 469L147 482M159 468L160 480M174 467L174 477M190 466L190 477" stroke="#e5bd75" stroke-width="3"/>
  <!-- Blouse, waistcoat and woven belt. -->
  <path d="M147 115L206 102L241 126L235 199L217 253L122 247L117 196Z"/>
  <path fill="#fff1ba" d="M149 115L185 110L188 149L157 227L130 236L124 189Z"/>
  <path fill="#bc6f36" d="M159 137L140 163L151 159L135 199L153 184L136 215L161 194L176 131Z"/>
  <path fill="#a71f18" d="M189 110L225 118L214 231L151 222L177 146Z"/>
  <path fill="#d9421c" d="M185 127L198 126L165 203L169 222L151 221Z"/>
  <path d="M185 115L150 224M193 123L166 207L170 223" fill="none" stroke="#ffc657" stroke-width="3.8"/>
  <g fill="#ffcb63" stroke="#69311d" stroke-width="2">
    <circle cx="176" cy="153" r="4"/><circle cx="169" cy="169" r="4"/><circle cx="164" cy="185" r="4"/><circle cx="159" cy="201" r="4"/>
  </g>
  <path fill="#ce3619" stroke="#17202a" stroke-width="6" d="M118 217L171 230L226 219L211 262L170 272L111 256Z"/>
  <path d="M118 225L167 237L216 229L210 255L172 265L114 250Z" fill="url(#wool)"/>
  <path stroke="#ffce72" stroke-width="3" fill="none" d="M119 222L173 234L220 225M113 252L172 267L211 257"/>
  <path fill="#e4421d" stroke="#74221b" stroke-width="3" d="M201 259L247 287L297 278L282 289L307 292L263 305L227 292L247 320L214 298Z"/>
  <path d="M198 134L213 111L240 124L262 208L244 276L197 262L201 197L184 157Z" fill="#ffe5ab" stroke="#19252c" stroke-width="6"/>
  <path fill="#fff7d7" d="M195 132L216 118L234 130L230 190L245 203L215 217L206 254L213 192L193 159Z"/>
  <path fill="#b57042" d="M239 128L259 206L239 270L221 268L240 231L225 243L236 211L214 200L241 198L225 177L234 179L225 145Z"/>
  <path d="M227 137L247 178L235 165L243 193L224 188L235 181ZM205 206L215 222L201 244ZM221 212L247 205L223 222ZM238 241L249 225L241 251Z"/>
  <path fill="url(#flax)" d="M245 138L261 203L245 250L242 213L215 201L241 197Z"/>
  <path d="M212 252L237 259L231 295L214 298L207 289L200 289L202 272Z" fill="url(#sunlit)" stroke="#15252a" stroke-width="4"/>
  <path d="M205 245L247 256L243 273L200 263Z" fill="#ae2b1e" stroke="#22272a" stroke-width="4"/>
  <path d="M207 249L245 259L241 269L203 260Z" fill="url(#wool)"/>
  <!-- Handled milk pail. -->
  <path d="M170 341Q175 272 216 283Q249 282 253 344" stroke="#17232c" stroke-width="7" fill="none"/>
  <path d="M169 336L254 335L244 405Q203 421 176 404Z" fill="#9b4925" stroke="#13232b" stroke-width="6"/>
  <path fill="#e59b47" d="M174 337L207 344L203 408L183 403Z"/>
  <path d="M183 339L190 402M195 341L198 404M213 342L214 408M233 343L228 405M248 340L240 403" stroke="#582c21" stroke-width="3"/>
  <path d="M171 350Q211 365 253 350L251 359Q218 375 172 359ZM177 386Q205 397 247 385L246 394Q221 405 178 395Z"/>
  <ellipse cx="211" cy="337" rx="43" ry="9" fill="#ffdc8b" stroke="#18232b" stroke-width="5"/>
  <path d="M210 280L213 293L225 296L229 282" stroke="#84391e" stroke-width="3" fill="#ffc776"/>
  <!-- Profile and headscarf. -->
  <path d="M146 21Q193-5 218 40L225 98L207 115L179 116L140 150L147 120L128 119L124 107L115 102L119 95L111 89L125 69L123 49Z" stroke="#16242a" stroke-width="5"/>
  <path fill="url(#sunlit)" d="M132 44L169 48L187 94L170 110L148 135L151 108L131 115L122 104L125 96L117 88L129 68Z"/>
  <path fill="#fff3b3" d="M131 52L148 59L132 66L135 75L119 88L130 68ZM128 92L146 83L135 96ZM128 107L147 104L131 112Z"/>
  <path fill="#ae4926" d="M148 53L160 52L175 75L167 99L151 117L139 115L152 96L161 88L147 92L158 73Z"/>
  <path d="M127 61L143 61L155 67L139 65L128 67ZM128 69L147 72L139 77L132 75ZM116 88L129 88L127 93L137 94L120 97L123 92ZM122 99L138 97L130 102L124 102ZM132 116L151 106L145 117ZM150 52L164 79L164 101L180 80L170 48Z"/>
  <path d="M161 74Q181 68 168 88L163 90Z" fill="#f49646"/>
  <ellipse cx="168" cy="94" rx="5" ry="10" stroke="#ffbe43" stroke-width="3" fill="none"/>
  <path d="M128 54Q121 29 146 15Q192-15 222 29Q251 62 219 95L240 118L286 163L256 150L257 167L229 148L208 113L229 180L184 146L179 106L171 69Q162 33 128 54Z" fill="#b12519" stroke="#17232b" stroke-width="6"/>
  <path fill="#e2471b" d="M127 44Q138 1 189 10L218 30L179 23L200 34L156 26Z"/>
  <path fill="#ffd27a" d="M133 32L148 17L179 9L163 17ZM131 48Q167 24 176 61L187 101L178 88Q166 31 131 48Z"/>
  <path fill="#651e21" d="M170 30L202 41L223 33L229 60L204 95L214 73L197 77L194 112L214 156L189 137L177 81L188 90Z"/>
  <path fill="url(#flax)" d="M196 36L228 50L209 95L235 141L206 116L222 164L193 140L179 83Z"/>
  <path d="M139 34Q156 20 179 32M177 41L185 58M221 103L263 145M189 112L214 157" fill="none" stroke="#ffae4c" stroke-width="2.4" stroke-dasharray="3 4"/>
</svg>
`;
    });
  var Gn,
    wn,
    Nn,
    ns,
    os = C(() => {
      'use strict';
      lr();
      ss();
      ((Gn = yd.replace(
        '</svg>',
        `<path d="M292 307L311 321L348 323L392 285L407 235L432 240L427 323L390 387L334 424L336 399L303 413L307 378L291 359Z" fill="#9a9885" stroke="#14242b" stroke-width="10"/>
<path d="M295 309L328 334L373 318L407 277L378 349L347 378L359 349L322 382L320 350L313 371Z" fill="#ffdfaa"/>
<path d="M435 208L456 261L485 281L458 245L494 264L450 214L473 224Z" fill="#e4ba84"/>
<path d="M287 284Q328 263 355 290L397 298L346 308L310 289L267 306Z" fill="#f8dfac" stroke="#15242b" stroke-width="5"/>
<path d="M290 127Q361 109 546 160" stroke="#dcac60" stroke-width="8" fill="none"/></svg>`,
      )),
        (wn = Ji.replaceAll('#b12519', '#215776')
          .replaceAll('#651e21', '#122e44')
          .replaceAll('#e2471b', '#377779')
          .replace(
            '</svg>',
            `<path d="M138 41L154 21L193 17L226 51L216 67L181 38L164 37L130 51Z" fill="#ffbe52" stroke="#2e252a" stroke-width="3"/>
 <path d="M190 43Q233 -20 249 -12L227 29L212 34L227 35L204 53Z" fill="#ffdfae" stroke="#17272b" stroke-width="4"/>
 <path d="M179 44l12 -10 10 10 -10 17Z" fill="#a8281a" stroke="#ffd580" stroke-width="4"/></svg>`,
          )),
        (Nn = [yd, Ji, Gn, wn].map((e, t) => {
          let a = t % 2 ? '50 -10 222 222' : '55 -35 575 575';
          return (
            'data:image/svg+xml;charset=utf-8,' +
            encodeURIComponent(e.replace(/viewBox="[^"]+"/, 'viewBox="' + a + '"'))
          );
        })),
        (ns = (e, t) =>
          '<span class="hero-face face-' +
          e +
          '" style="--trim:' +
          t +
          '"><img alt="" src="' +
          Nn[e] +
          '"></span>'));
    });
  function Qi(e, t) {
    let a = 15 + 10 * Math.cos(t * 13);
    for (let d of [-1, 1])
      (e.save(),
        e.scale(d, 1),
        B(e, T, [0, -1, 9, -9, 33, -a, 25, -a + 9, 29, -a + 8, 15, 2, 3, 5]),
        D(e, De, 2, [5, -1, 13, -7, 27, -a + 3]),
        e.restore());
    (J(e, T, 0, 1, 5, 10), J(e, Se, 0, -6, 4, 4), B(e, '#e78928', [-1, -7, 6, -5, 1, -3]));
  }
  function Ui(e, t, a) {
    let d = -29 - (a - 1) * 8;
    (S(e, 'M-27 0V' + d + 'L14 ' + (d - 2) + 'L26 ' + (d + 1) + 'V3L-11 8Z', '#d5ae72', T, 2.6),
      B(e, '#754834', [15, d, 25, d + 1, 25, 3, 14, 5]));
    for (let i = 0; i < 4; i++) {
      let r = i * 10 - 24;
      (S(e, 'M' + r + ' -5v-12h6v12Z', T), D(e, De, 1.7, [r + 2, -8, r + 2, -15]));
    }
    (B(e, T, [-36, d, -13, d - 26, 14, d - 23, 36, d, -4, d + 7]),
      B(e, t, [-29, d - 2, -12, d - 22, 11, d - 20, 28, d - 1, -4, d + 3]));
    for (let i = 0; i < 3; i++) D(e, '#ffe7a9', 2, [-11 + i * 9, d - 20 + i * 2, -26 + i * 18, d - 2]);
  }
  function ls(e, t) {
    if (e < 4) return Dd(pe[e].shape, t);
    let a = 10 * e + t;
    if (bi.has(a)) return bi.get(a);
    let d = Pt(100, 132, 2);
    if ((d.translate(50, 112), Hd(d, !0), e === 4))
      (Ui(d, '#406d72', t), d.translate(2, -61 - (t - 1) * 8), Qi(d, 0.1));
    else if (e === 5) {
      for (let i of [-1, 1])
        (D(d, T, 6, [i * 22, 0, i * 22, -34 - t * 5]),
          D(d, '#df9442', 2, [i * 22, 0, i * 22, -34 - t * 5]));
      S(d, 'M-29 -16L-29 2Q-1 17 29 2V-16Z', '#b98d5f', T, 2.5);
      for (let i = -2; i <= 2; i++) D(d, T, 1.25, [i * 11, -14, i * 11, 3]);
      (J(d, T, 0, -16, 31, 12),
        J(d, '#ffdd90', 0, -16, 27, 9),
        J(d, '#278a8a', 0, -15, 23, 7),
        J(d, '#a2f5e9', -7, -14, 10, 2),
        d.translate(0, -t * 5),
        S(d, 'M-34 -37L-5 -60L33 -38L8 -32Z', '#397a70', T, 3),
        D(d, Se, 2, [-29, -38, -5, -56, 21, -40]),
        D(d, T, 2, [0, -36, 0, -12]));
    } else if (e === 6)
      (S(d, 'M9 -18V-71H24V-15Z', '#ac6543', T, 3),
        S(d, 'M6 -69V-76H28V-69Z', '#ffd085', T, 2),
        Ui(d, '#ab3420', t),
        S(d, 'M-14 5V-14Q0 -34 13 -14V3Z', T),
        S(d, 'M-10 1L-7 -11L-3 -5L2 -19L10 1Z', '#ff7a20'),
        J(d, De, 0, -1, 7, 3));
    else {
      Ui(d, '#bb3220', t);
      for (let i = 0; i < 6; i++) {
        let r = -30 + i * 10;
        S(d, 'M' + r + ' -35h10l3 14q-6 9-11 2Z', i % 2 ? '#d54923' : Se, T, 1.5);
      }
      S(d, 'M-29 -8L17 -11L27 0L-22 7Z', '#a76a32', T, 2);
      for (let i = 0; i < 6; i++) J(d, i % 2 ? De : '#a03d17', i * 7 - 20, -10, 4, 4);
    }
    return (bi.set(a, d.canvas), d.canvas);
  }
  function wt(e) {
    for (let t of e.querySelectorAll('canvas[data-post]')) {
      let a = Number(t.dataset.post),
        d = Number(t.dataset.lv ?? 1),
        i = t.getContext('2d');
      (i.clearRect(0, 0, t.width, t.height), i.drawImage(ls(a, d), 6, d === 1 ? -32 : -16, 104, 139));
    }
  }
  function Nt(e, t) {
    let a = e.getContext('2d');
    a.save();
    let d = e.width,
      i = e.height;
    (a.scale(d / 1e3, i / 600), (a.lineJoin = 'round'), (a.lineCap = 'round'));
    let r = ['#26433d', '#384a50', '#202d42', '#513430'][t.terrain],
      s = a.createLinearGradient(0, 0, 300, 600);
    (s.addColorStop(0, ['#a0ad6c', '#8cada3', '#728694', '#c68e58'][t.terrain]),
      s.addColorStop(1, r),
      (a.fillStyle = s),
      a.fillRect(0, 0, 1e3, 600));
    for (let n = 0; n < 74; n++) {
      let h = (n * 277) % 1050,
        l = (n * 141 + t.id * 7) % 643;
      ((a.globalAlpha = n % 3 ? 0.18 : 0.34),
        B(a, r, [h - 80, l, h, l - 80 - (n % 4) * 23, h + 101, l]),
        B(a, Se, [h - 80, l, h, l - 80 - (n % 4) * 23, h - 12, l - 22]));
    }
    ((a.globalAlpha = 1),
      t.terrain === 1 && D(a, '#4480a0', 65, [500, 0, 525, 330, 473, 600]),
      t.size && a.scale(1e3 / t.size.width, 600 / t.size.height));
    for (let n of [41, 28, 6])
      for (let h of t.roads)
        (a.setLineDash(n === 6 ? [14, 18] : []),
          D(
            a,
            n === 41 ? T : n === 6 ? '#ac6a3c' : '#fce5ad',
            n,
            h.dots.flatMap((l) => [l.x, l.y]),
          ));
    a.setLineDash([]);
    for (let n of t.sites) (J(a, T, n.x, n.y, 21, 21), J(a, De, n.x, n.y, 14, 14));
    let o = t.roads[0].dots.at(-1);
    (D(a, T, 11, [o.x, o.y, o.x, o.y - 130]),
      S(a, 'M' + o.x + ' ' + (o.y - 124) + 'l-123 -21v84l123 17Z', '#bb3920', Se, 5),
      D(a, Se, 12, [o.x - 91, o.y - 103, o.x - 34, o.y - 93]),
      D(a, Se, 12, [o.x - 61, o.y - 126, o.x - 61, o.y - 70]),
      a.restore());
  }
  var De,
    Se,
    Ta,
    bi,
    bd,
    Wt = C(() => {
      'use strict';
      rs();
      Di();
      tt();
      Qe();
      y();
      Jt();
      os();
      ((De = '#ffce71'), (Se = '#fff0c1'), (Ta = (e) => ns(e, le[e].color)));
      bi = new Map();
      bd = class extends Ud {
        drawUnit(t, a, d, i, r) {
          let s = r.config.hero;
          if (d === r.hero && s !== 0) {
            let n = a.screen(d),
              h = a.facing(d),
              l = le[s].color,
              L = d.run,
              c = d.stride * 0.19,
              p = Math.sin(i * 5) * 1.4,
              $ = Math.abs(Math.sin(c)) * 3 * L + 0.9 * Math.sin(i * 3);
            (t.save(),
              t.translate(n.x, n.y),
              t.scale(a.u, a.u),
              q(t, 0, -18, 43, '#ffc03f99'),
              J(t, T, 0, 0, 22, 7),
              J(t, De, 0, 0, 20, 5),
              J(t, '#5a4323', 0, 0, 17, 4),
              t.save(),
              t.scale(h, 1));
            for (let M of [1, -1]) {
              let u = M * (5 + Math.cos(c) * 10 * L),
                P = Math.min(0, M * Math.sin(c) * 10 * L);
              (D(t, T, 8, [0, -22, u * 0.6 + 3, -12, u, P, u + 4, P]),
                D(t, Se, 4, [0, -20, u * 0.6 + 3, -12, u, P - 3]));
            }
            (t.translate(0, -$),
              t.rotate(0.08 * L + 0.16 * d.swing),
              S(t, 'M-5 -47L-17 -32L-20 -11L-8 -14L5 -35Z', l, T, 2),
              B(t, l, [-9, -39, -27 - 8 * L, -31 + p, -16, -34, -23, -16 - p, -7, -24]),
              S(t, 'M-7 -43Q0 -48 8 -41L6 -29L11 -14L-12 -14L-6 -29Z', Se, T, 2),
              S(t, 'M-8 -43L-3 -46L1 -32L6 -44L8 -39L4 -28L-5 -28Z', l, T, 1),
              D(t, '#bc3317', 4, [-6, -29, 7, -28]),
              D(t, T, 1.5, [-10, -18, 8, -18]),
              J(t, T, 0, -50, 9, 10),
              J(t, '#ffbd6e', 2, -50, 6.5, 8),
              J(t, T, 6, -51, 1, 1),
              s === 2
                ? (S(t, 'M-9 -54L-9 -61L7 -61L9 -55Z', '#c63b25', T, 2),
                  S(t, 'M-4 -49L2 -46L10 -48L7 -37L-1 -40Z', '#dfc698', T, 1.2))
                : (S(t, 'M9 -55Q-5 -68 -10 -53L-12 -44L-19 -37L-6 -41L-2 -53Z', l, T, 2),
                  s === 3
                    ? S(t, 'M-6 -56Q-16 -68 -21 -62L-9 -53Z', Se, T, 1)
                    : D(t, '#ffdb77', 2, [-2, -56, -9, -47, -17, -43])));
            let f = 13 + d.swing * 7 + Math.sin(c) * 3 * L;
            (D(t, T, 8, [3, -40, 7, -34, f, -36]),
              D(t, De, 4, [3, -40, 7, -34, f, -36]),
              s === 1 && S(t, 'M12 -33L19 -33L21 -21L12 -21Z', '#be6927', De, 2),
              s === 3 &&
                (t.translate(-21 + Math.sin(i * 2) * 10, -51 - p * 3), t.scale(0.7, 0.7), Qi(t, i)),
              t.restore(),
              d.hp < d.max &&
                (D(t, T, 6, [-16, -77, 16, -77]),
                D(t, '#8aff9d', 3, [-16, -77, -16 + (32 * d.hp) / d.max, -77])),
              d.hurt > 0.05 && q(t, 0, -23, 28, '#fff6c0d8'),
              t.restore());
            return;
          }
          let o = 'kind' in d && d.kind === 'chief';
          if (
            (o && r.bossVeil && (t.save(), (t.globalAlpha = 0.45)),
            super.drawUnit(t, a, d, i, r),
            o && r.bossVeil && t.restore(),
            o)
          ) {
            let n = a.screen(d);
            (t.save(), t.translate(n.x, n.y), t.scale(a.u, a.u));
            let h = { drummer: '✥', banner: '✦', ram: '⬟', marshal: '✹', rider: '»', shade: '☽' }[
              r.field.boss ?? 'ram'
            ];
            (J(t, T, -24, -49, 11, 11),
              (t.fillStyle = De),
              (t.textAlign = 'center'),
              (t.font = 'bold 15px Source, sans-serif'),
              t.fillText(h, -24, -44),
              t.restore());
          }
        }
        drawPost(t, a, d, i, r) {
          let s = d,
            o = a.screen(s);
          if (s.variant < 4) super.drawPost(t, a, s, i, r);
          else {
            (t.save(),
              t.translate(o.x, o.y + 6 * a.u),
              t.scale(a.u, a.u * (this.reduced ? 1 : z((i - s.born) / 0.26))),
              r && q(t, 0, -28, 53, '#ffdf8fbb'),
              t.drawImage(ls(s.variant, s.level), -50, -112, 100, 132),
              s.variant === 6 && q(t, 0, -5, this.reduced ? 12 : 14 + Math.sin(i * 7) * 4, '#ff8e3bb0'));
            for (let n = 0; n < s.level; n++) J(t, De, (n - (s.level - 1) / 2) * 12, 11, 4, 4);
            t.restore();
          }
          s.fork !== -1 &&
            (t.save(),
            t.translate(o.x + 23 * a.u, o.y + 4 * a.u),
            t.scale(a.u, a.u),
            S(t, 'M-11 -14L0 -19L11 -14L9 0L0 9L-9 0Z', s.fork ? '#146063' : '#9b231c', Se, 1.8),
            D(t, Se, 3, [-5, 0, 0, -11, 5, 0]),
            s.fork && D(t, De, 2, [-6, -3, 6, -3]),
            t.restore());
        }
        paint(t, a) {
          super.paint(t, a);
          let { a: d, ctx: i } = this,
            r = this.reduced ? 0 : t.time;
          i.save();
          let s = t.field.weather;
          if (s === 'mist' || s === 'night') {
            for (let o of t.bases)
              if (o?.variant === 3) {
                let n = d.screen(o);
                q(i, n.x, n.y, 175 * d.u, '#ffcc7536');
              }
          }
          if (!this.reduced && ['frost', 'wind', 'rain', 'mist'].includes(s)) {
            let o = s === 'mist';
            for (let n = 0; n < (o ? 12 : 62); n++) {
              let h = ((n * 117 + r * (o ? 8 : s === 'wind' ? 175 : 48)) % (d.width + 200)) - 100,
                l =
                  ((n * 91 + r * (s === 'wind' ? 15 : s === 'rain' ? 411 : 43)) % (d.height + 22)) - 11;
              s === 'rain'
                ? D(i, '#cfefff77', 1.2, [h, l, h - 3, l - 14])
                : o
                  ? q(i, h, l, 152, '#eee9d524')
                  : s === 'wind'
                    ? D(i, '#fff9cc80', 1.2, [h, l, h + 25, l + 3])
                    : J(i, '#fffbecbf', h, l, 1.6, 1.6);
            }
          }
          if (t.hero.hp > 0) {
            let o = d.screen(t.hero);
            (i.save(),
              i.translate(o.x, o.y),
              i.scale(d.u, d.u),
              S(i, 'M-8 -65L0 -58L8 -65Z', le[t.config.hero].color, De, 2),
              t.rush > 0 && q(i, 0, -18, 44, '#ffdc7d88'),
              i.restore());
          }
          if (t.boss) {
            let o = d.screen(t.boss);
            q(i, o.x, o.y - 16, d.u * 57, t.bossVeil ? '#90f1ff94' : '#ff67284a');
          }
          for (let o of t.bursts) {
            let n = I((t.time - o.t) / o.life),
              h = d.screen(o.from),
              l = d.screen(o.to);
            (i.save(),
              (i.globalAlpha = 1 - n ** 2),
              i.translate(j(h.x, l.x, n), j(h.y, l.y, n) - 19 * d.u),
              i.scale(d.u, d.u),
              o.kind === 'falcon'
                ? (i.translate(0, -(1 - n) * 50 - Math.sin(n * Math.PI) * 52), Qi(i, r))
                : o.kind === 'coin'
                  ? J(i, De, 0, -30 - 28 * n, 7, 9)
                  : o.kind === 'heal'
                    ? (i.translate(0, -32 - n * 23),
                      D(i, '#78ffd1', 5, [-8, 0, 8, 0]),
                      D(i, '#78ffd1', 5, [0, -8, 0, 8]))
                    : q(i, 0, -10, 27 + n * 30, o.kind === 'aura' ? '#ffbf5566' : '#b6fbff99'),
              i.restore());
          }
          i.restore();
        }
      };
    });
  var hs,
    Ls = C(() => {
      'use strict';
      hs = {
        odbrana: [
          ['FIRST_WATCH', 'Prva straža', 'First watch', 'Odbrani prvi put.', 'Win your first battle.'],
          [
            'NO_PASSAGE',
            'Niko ne prolazi',
            'None shall pass',
            'Završi bitku sa 20 srca.',
            'Finish with all 20 hearts.',
          ],
          ['GRAHOVO', 'Zbor', 'Muster', 'Osvoji Grahovo.', 'Clear the Grahovo chapter.'],
          [
            'ENGINEER',
            'Neimar',
            'Master builder',
            'Upotrijebi svih osam vrsta građevina u jednoj pobjedi.',
            'Win using all eight building types in one battle.',
          ],
          ['OATH', 'Zadata riječ', 'Word of honour', 'Ispuni zavjet.', 'Keep a vow.'],
          ['VUCJI_DO', 'Vučji do', 'Vučji do', 'Završi pohod iz 1876.', 'Finish the 1876 campaign.'],
          [
            'WEEK',
            'Sedam dana',
            'Seven days',
            'Pobijedi u sedmičnom izazovu.',
            'Win the weekly challenge.',
          ],
          [
            'NIGHT',
            'Duga noć',
            'Long night',
            'Izdrži 15 talasa u Straži.',
            'Clear 15 waves on endless watch.',
          ],
          ['LAKE', 'Svjetionik', 'Lamplighter', 'Završi pohod na jezeru.', 'Finish Lake Skadar.'],
          ['PASS', 'Iznad oblaka', 'Above the clouds', 'Završi pohod na Durmitoru.', 'Finish Durmitor.'],
          [
            'CARTOGRAPHER',
            'Kartograf',
            'Cartographer',
            'Pobijedi na sopstvenoj karti.',
            'Win a map you designed.',
          ],
          [
            'CONSTELLATION',
            'Sazvježđe',
            'Constellation',
            'Osvoji sve 144 zvijezde.',
            'Win all 144 campaign stars.',
          ],
        ],
        katun: [
          ['FLOCK', 'Pastir', 'Shepherd', 'Napasi stado.', 'Graze your first flock.'],
          ['ASCENT', 'Izdig', 'Summer ascent', 'Stigni u katun.', 'Reach a summer pasture.'],
          ['DAIRY', 'Sirar', 'Cheesemaker', 'Napravi sir.', 'Make your first cheese.'],
          ['HEARTH', 'Ognjište', 'Hearth', 'Prezimi prvi put.', 'Survive a winter.'],
          [
            'PLANNER',
            'Neimar',
            'Village planner',
            'Postavi šest ukrasa ili zgrada.',
            'Place six buildings or decorations.',
          ],
          ['TRADER', 'Karavan', 'Caravan', 'Ispuni tri narudžbe.', 'Fill three village orders.'],
          [
            'FRIEND',
            'Dobri susjedi',
            'Good neighbours',
            'Sprijatelji se sa susjedom.',
            'Befriend a neighbour.',
          ],
          ['WEDDING', 'Svadba', 'Wedding day', 'Priredi svadbu.', 'Celebrate a wedding.'],
          [
            'SHELTER',
            'Zaklon',
            'Shelter',
            'Zaštiti imanje od nepogode.',
            'Protect a household from a disaster.',
          ],
          ['LEGACY', 'Nasljeđe', 'Legacy', 'Predaj imanje nasljedniku.', 'Pass the farm to an heir.'],
        ],
        junak: [
          ['LETTER', 'Pismo', 'Sealed letter', 'Završi prvu misiju.', 'Complete your first mission.'],
          ['SECRET', 'Tajni znak', 'Hidden mark', 'Nađi skriveni pečat.', 'Find a hidden seal.'],
          ['COMBO', 'Sloga', 'Unity', 'Spoji dva dara.', 'Combine two gifts.'],
          ['ALLIES', 'Saborci', 'Comrades', 'Pobijedi u paru.', 'Win a chapter in local co-op.'],
          ['STEEL', 'Kaljeno gvožđe', 'Honed steel', 'Razvij oružje.', 'Evolve a weapon.'],
          [
            'BORDER',
            'Preko granice',
            'Across the border',
            'Završi prvu knjigu.',
            'Finish the first book.',
          ],
          ['HEROIC', 'Hrabrost', 'Valour', 'Završi junačku misiju.', 'Clear a heroic chapter.'],
          [
            'LAST',
            'Posljednji junak',
            'The last hero',
            'Završi treću knjigu.',
            'Finish the third book.',
          ],
          ['DAWN', 'Zora', 'First light', 'Preživi do zore.', 'Survive until dawn.'],
          ['RETURN', 'Povratak', 'Homecoming', 'Završi posljednju knjigu.', 'Finish the final book.'],
        ],
      };
    });
  function $s(e, t) {
    let [a, d, i, r, s, o] = t
      ? ['#531f13', '#f9ce7d', '#9e381b', '#ce5d27', '#b47834', '#fff0bc']
      : ['#0c1821', '#83918c', '#1b303b', '#263f48', '#455c61', '#a6b6b0'];
    return `<svg class="p-die" viewBox="0 0 96 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <circle cx="48" cy="48" r="46" fill="${a}" stroke="${d}" stroke-width="2"/>
 <circle cx="48" cy="48" r="42" fill="${s}" stroke="${d}" stroke-width="3" stroke-dasharray="2.3 3.2"/>
 <circle cx="48" cy="48" r="38" fill="${i}" stroke="${a}" stroke-width="2"/>
 <path d="M12 48 A36 36 0 0 1 84 48 Q54 26 12 48" fill="${r}"/>
 <circle cx="48" cy="48" r="35" fill="none" stroke="${d}"/>
 <g transform="translate(16 16)" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${ms[e]}" stroke-width="6.4" stroke="${a}" transform="translate(0 1.25)"/>
 <path d="${ms[e]}" stroke-width="3.5" stroke="${o}"/></g>
 </svg>`;
  }
  var ms,
    cs = C(() => {
      'use strict';
      ms = {
        FIRST_WATCH:
          'M10 50H54M17 49L19 23H45L47 49M22 23V18H42V23M14 18L32 8L50 18ZM25 49V39A7 7 0 0 1 39 39V49M25 26V30M39 26V30',
        NO_PASSAGE: 'M32 53Q10 42 12 15L32 9L52 15Q54 42 32 53ZM22 29L30 37L42 23',
        GRAHOVO: 'M13 47L38 10M33 19Q43 15 52 28L43 43Q34 31 24 33M13 53H51',
        ENGINEER:
          'M11 42L43 10L54 21L22 53ZM34 20L40 26M27 27L31 31M20 34L26 40M13 19L19 13L26 21M44 37L52 51L39 45',
        OATH: 'M11 26H53L49 44Q34 62 15 44ZM20 25V16Q22 10 26 16V26M26 23V11Q30 6 34 11V26M34 24V14Q39 9 42 14V26M42 24V17Q46 13 49 18V26M14 33H30L41 40',
        VUCJI_DO:
          'M12 12L26 20L38 20L52 12L49 32L41 44L32 53L23 44L15 32ZM21 29L26 32M43 29L38 32M28 42H36L32 46Z',
        WEEK: 'M12 19H52V49H12ZM12 27H52M22 13V22M42 13V22M19 34H24M30 34H35M41 34H46M19 42H24M30 42H35',
        NIGHT: 'M36 11A21 21 0 1 0 53 42A22 22 0 0 1 36 11ZM47 15V27M41 21H53',
        LAKE: 'M8 47Q14 43 20 47T32 47T44 47T56 47M23 44L27 25H37L41 44M24 25V18L32 11L40 18V25ZM11 18L17 21M53 18L47 21M32 29V34',
        PASS: 'M6 47L28 14L39 31L46 24L58 47ZM19 29L26 26L31 31L35 26M38 31L29 47M17 15L19 11M12 18L8 16',
        CARTOGRAPHER:
          'M10 15L25 11L39 16L54 11V48L39 53L25 48L10 53ZM25 11V48M39 16V53M15 35L20 30M29 29L34 35M44 26L49 21M49 26L44 21',
        CONSTELLATION:
          'M13 37L19 21L35 32L48 13L51 43L31 51ZM9 37H17M13 33V41M15 21H23M19 17V25M30 32H40M35 27V37M43 13H53M48 8V18M47 43H55M51 39V47',
        FLOCK:
          'M15 43C4 40 6 21 16 22Q19 9 32 17Q44 11 49 24M12 42Q30 51 42 39M36 24Q46 20 56 27L51 41Q38 41 36 24ZM46 28H47M18 45V51M35 45V51',
        ASCENT: 'M7 49L28 24L39 36L46 29L57 49ZM28 24V8L45 14L28 19M18 37L28 34L36 38',
        DAIRY: 'M11 32L42 14Q53 19 54 32V46H11ZM11 32H54M37 24H39M26 39H28M45 39H47',
        HEARTH: 'M10 32L32 12L54 32M15 30V51H49V30M26 51C14 37 34 38 31 24C38 29 45 44 36 51',
        PLANNER:
          'M10 50H54M12 50V33L26 20L40 33V50M22 50V39H30V50M37 27L45 19L54 29V50M8 33H41M12 16V26M7 21H17',
        TRADER:
          'M9 17H17L23 39H47L53 24H19M28 23V17H44V24M25 45A4 4 0 1 0 25.1 45M44 45A4 4 0 1 0 44.1 45',
        FRIEND:
          'M9 47V39Q9 32 22 32Q34 32 34 39V47ZM16 22A6 6 0 1 0 28 22A6 6 0 1 0 16 22M36 33Q55 28 55 39V47H40M37 22A6 6 0 1 0 49 22A6 6 0 1 0 37 22',
        WEDDING:
          'M8 36A15 15 0 1 0 38 36A15 15 0 1 0 8 36M26 36A15 15 0 1 0 56 36A15 15 0 1 0 26 36M28 14L32 8L36 14',
        SHELTER:
          'M9 39L32 22L55 39M16 36V51H48V36M18 11L14 19M28 8L24 16M41 8L37 16M51 14L47 22M27 51V40H37V51',
        LEGACY:
          'M32 51V31M21 50H43M32 40L19 28M32 35L45 21M20 35C2 35 5 16 19 18Q28 1 39 15C58 11 60 32 45 32Q41 42 32 37',
        LETTER:
          'M10 17H54V47H10ZM10 17L32 36L54 17M10 47L24 31M54 47L40 31M28 34A4 4 0 1 0 36 34A4 4 0 1 0 28 34',
        SECRET: 'M9 31Q32 7 55 31Q32 55 9 31ZM24 31A8 8 0 1 0 40 31A8 8 0 1 0 24 31M32 10V14M32 48V52',
        COMBO:
          'M28 20L34 14C49 1 63 24 49 34L40 42L33 39M36 44L30 50C15 63 1 40 15 30L24 22L31 25M22 42L42 22',
        ALLIES:
          'M12 11L24 15L48 43L43 48L15 20ZM38 50L50 38M45 45L52 52M53 11L41 15L35 21M24 34L12 46L18 51L30 39M12 39L25 52M17 46L11 52',
        STEEL:
          'M10 54L21 43M13 35L29 51M20 42L37 17L54 9L46 26L23 45M16 14V26M10 20H22M48 37V49M42 43H54',
        BORDER:
          'M8 44Q15 39 22 44T36 44T50 44M10 38Q32 3 54 38M18 38Q32 15 46 38M11 25V35M53 25V35M34 10H44L40 6M44 10L40 15',
        HEROIC:
          'M18 12H46V24Q46 34 32 41Q18 34 18 24ZM18 16H10Q7 33 21 32M46 16H54Q57 33 43 32M32 41V50M21 51H43M27 23L32 28L38 20',
        LAST: 'M11 50H53M16 44L23 31L30 28V21M21 21L23 15Q32 7 41 15L43 21ZM43 21L37 29L47 35L54 45M30 28L37 29M28 35L32 44L38 35',
        DAWN: 'M9 41H55M17 41A15 15 0 1 1 47 41M32 10V18M14 18L20 24M50 18L44 24M7 31L12 32M57 31L52 32M20 49H44',
        RETURN: 'M12 26L32 10L52 26V48H37M32 29H19Q9 29 9 40Q9 51 20 51H27M24 21L32 29L24 37M42 28V36',
      };
    });
  function U(e, t, a = '', d = '', i = !1) {
    return `<button type="button" data-pc="${ie(e)}" class="p-btn ${a.replace('primary', 'p-primary')}"${we(d)}${i ? ' disabled' : ''}>${t}</button>`;
  }
  function Ze(e, t, a, d = '') {
    return `<button type="button" data-pc="${e}" class="p-tool ${d}" aria-label="${ie(a)}"${we(a)}>${w(t)}</button>`;
  }
  function Bs() {
    if (!Ha.length) {
      Qd = 0;
      return;
    }
    let e = Z('#p-notice');
    ((e.textContent = Ha.shift()),
      e.classList.add('alive'),
      (Qd = window.setTimeout(() => {
        (e.classList.remove('alive'), (Qd = window.setTimeout(Bs, 200)));
      }, 2450)));
  }
  function O(e) {
    !e || Ha.at(-1) === e || (Ha.length < 5 && Ha.push(e), Qd || Bs());
  }
  function Be(e) {
    if (yt[e]) return;
    let t = Ja.find((a) => a[0] === e);
    if (!t) throw Error('Unknown medal ' + e);
    ((yt[e] = Date.now()),
      be('pc.medals', yt),
      window.highlands?.unlock(e),
      O('✦ ' + m('Odlikovanje', 'Achievement') + '  ·  ' + t[Pe ? 2 : 1]));
  }
  function Ee() {
    if (!x.open) return;
    ((Ua = ''),
      Ge && ((Ge.hidden = !0), document.body.append(Ge)),
      document.body.append(Z('#p-notice')),
      x.close(),
      (x.innerHTML = ''));
    let e = Ri;
    ((Ri = () => {}), e(), Ai?.focus({ preventScroll: !0 }), (Ai = null));
  }
  function me(e, t, a = !1, d) {
    (x.open || (Ai = document.activeElement),
      (Ua = ''),
      d && (Ri = d),
      (x.className = 'p-pane' + (a ? ' compact' : '')));
    let i = Z('#p-notice');
    (Ge && (Ge.hidden = !0),
      (x.innerHTML = `<header class="p-title"><h2 id="p-heading">${e}</h2>${Ze('closeDesk', 'close', m('Zatvori', 'Close') + ' · Esc')}</header><div class="p-inside">${t}</div>`),
      x.append(i),
      Ge && x.append(Ge),
      x.open || x.showModal(),
      Ge && (Ge.hidden = !0),
      (x.scrollTop = 0));
  }
  function Ii() {
    ((it.effectsVolume = ge.effects / 100),
      (it.musicVolume = ge.music / 100),
      it.level(),
      document.documentElement.classList.toggle('p-still', !ge.motion));
  }
  function Wn() {
    me(
      m('Odlikovanja', 'Achievements') + '   ·   ' + Ei(),
      `<div class="p-medals">${Ja.map(([e, t, a, d, i]) => {
        let r = yt[e];
        return `<article class="p-medal ${r ? 'won' : ''}">${$s(e, !!r)}<div><b>${m(t, a)}</b><span>${m(d, i)}</span></div></article>`;
      }).join('')}</div>`,
    );
  }
  function us(e, t) {
    return `<label class="p-slider"><b>${t}</b><input aria-label="${t}" type="range" min="0" max="100" step="5" value="${ge[e]}" data-level="${e}"><output>${ge[e]}%</output></label>`;
  }
  function Da(e = '', t = '') {
    let a = x.querySelector('.p-bindings')?.parentElement?.scrollTop ?? 0,
      d = m('Pritisni taster', 'Press a key'),
      i = m(
        'Izaberi komandu i pritisni slovo ili razmak. Zauzeti tasteri mijenjaju mjesta. Esc prekida izmjenu.',
        'Select an action, then press a letter or Space. Assigned keys swap places. Esc cancels an edit.',
      ),
      r = rr()
        .map(
          ({ code: n, name: h, cap: l, changed: L }) =>
            `<div><span>${h}</span>${U('remap:' + n, n === e ? d : l, 'small ' + (n === e ? 'brass' : L ? 'chosen' : ''))}</div>`,
        )
        .join('');
    (me(
      m('Tastatura', 'Keyboard controls'),
      `<p class="p-sub">${i}</p><section class="p-bindings">${r}</section>
  <div class="p-strip p-bindnav">${U('defaults', m('Početne komande', 'Restore defaults'), 'small')}${U('settings', m('Nazad', 'Back'), 'primary small')}</div>`,
    ),
      (Ua = e));
    let s = t || e,
      o = Z('.p-inside', x);
    ((o.scrollTop = a),
      s && x.querySelector('[data-pc="remap:' + s + '"]')?.focus({ preventScroll: !0 }));
  }
  function ps() {
    let e = (t, a) => `<div class="p-choice"><b>${t}</b>${a}</div>`;
    me(
      m('Podešavanja', 'Settings'),
      e(m('Jezik', 'Language'), ji()) +
        e(m('Tastatura', 'Keyboard'), U('bindings', m('Podesi', 'Remap keys'), 'small')) +
        us('music', m('Muzika', 'Music')) +
        us('effects', m('Zvučni efekti', 'Sound effects')) +
        e(m('Cijeli ekran', 'Fullscreen'), U('screen', w('fullscreen') + ' F11', 'small')) +
        e(
          m('Animacije menija', 'Menu animations'),
          U('motion', ge.motion ? m('Da', 'On') : m('Ne', 'Off'), 'small'),
        ) +
        e(
          m('Zasluge i licence', 'Credits and licenses'),
          U('legal', w('book') + ' ' + m('Otvori', 'Open'), 'small'),
        ) +
        `<p class="p-sub">${gi()}  ·  ${m('Napredak se čuva automatski.', 'Progress saves automatically.')}  ·  v1.1.0</p>`,
      !0,
    );
  }
  function yn() {
    me(
      m('Zasluge', 'Credits'),
      `<p class="p-gold">Crna Gora · Montenegro 1876</p>
    <p>© 2026 Stevan Bogosavljević</p>
    <p>${m('Izmišljene priče i junaci nadahnuti istorijom Crne Gore. Muzika i efekti su nastali uz pomoć alata Google Lyria.', 'Fictional stories and characters inspired by Montenegrin history. Music and sound effects created with Google Lyria.')}</p>
    <p>${m('Igra radi bez mreže. Sačuvane igre ostaju na računaru. Kada je Steam povezan i sinhronizacija dozvoljena, sačuvane igre koristi i Steam Cloud.', 'Play is available offline. Saves stay on your PC. When Steam is connected and syncing is enabled, Steam Cloud also stores saves.')}</p>
    <details><summary>${m('Licence', 'Licenses')}</summary><pre>${ie(
      Z('#game-license').textContent +
        `
` +
        Z('#font-licenses').textContent,
    )}</pre></details>
    ${U('settings', m('Nazad', 'Back'), 'small')}`,
    );
  }
  function Ts() {
    let e = window.highlands;
    e
      ? e.setWindow('toggle')
      : document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement
            .requestFullscreen()
            .catch(() => O(m('Cijeli ekran nije dostupan.', 'Fullscreen unavailable.')));
  }
  function zn(e) {
    switch (e) {
      case 'language':
        Ms();
        break;
      case 'settings':
        ps();
        break;
      case 'bindings':
        Da();
        break;
      case 'defaults':
        (or(), Da());
        break;
      case 'motion':
        ((ge.motion = !ge.motion), Ps(), Ii(), ps());
        break;
      case 'screen':
        Ts();
        break;
      case 'legal':
        yn();
        break;
      case 'achievements':
        Wn();
        break;
      case 'closeDesk':
        Ee();
        break;
      case 'wishlist':
        Te.store && window.highlands?.setWindow('store');
        break;
      case 'quit':
        window.highlands && (Si(), window.highlands.setWindow('quit'));
        break;
      default:
        if (e.startsWith('remap:')) {
          Da(e.slice(6));
          break;
        }
        return !1;
    }
    return !0;
  }
  function qn() {
    let e = (Ge = document.createElement('div'));
    ((e.id = 'p-hint'), (e.hidden = !0), document.body.append(e));
    let t = null;
    function a(r, s) {
      if (e.hidden) return;
      let o = t?.closest('[data-hints-left]'),
        n = o ? o.getBoundingClientRect().left - e.offsetWidth - 14 : r + 15;
      ((e.style.left = Math.max(8, Math.min(innerWidth - e.offsetWidth - 12, n)) + 'px'),
        (e.style.top =
          Math.max(8, s + e.offsetHeight + 28 > innerHeight ? s - e.offsetHeight - 13 : s + 21) + 'px'));
    }
    function d(r) {
      if (
        ((t = r.target?.closest?.('[data-tip]')), !t || (x.open && !x.contains(t)) || !t.dataset.tip)
      ) {
        e.hidden = !0;
        return;
      }
      ((e.textContent = t.dataset.tip.replace(/(^| · )([FM])(?= · |$)/, (o, n, h) => n + Et(h))),
        (e.hidden = !1));
      let s = t.getBoundingClientRect();
      r instanceof MouseEvent ? a(r.clientX, r.clientY) : a(s.left, s.bottom);
    }
    (document.addEventListener('pointerover', d),
      document.addEventListener('focusin', d),
      document.addEventListener('pointermove', (r) => {
        e.hidden || a(r.clientX, r.clientY);
      }));
    let i = () => {
      e.hidden = !0;
    };
    for (let r of ['pointerdown', 'pointerleave', 'wheel', 'keydown', 'focusout'])
      document.addEventListener(r, i, !0);
    new MutationObserver(() => {
      !e.hidden && !t?.isConnected && i();
    }).observe(document.body, { childList: !0, subtree: !0 });
  }
  function Hs(e, t) {
    if (
      ((it = e),
      (Si = t.suspend),
      t.language && (Ms = t.language),
      t.help && (fs = t.help),
      document.body.insertAdjacentHTML(
        'beforeend',
        '<dialog id="p-modal" aria-labelledby="p-heading"></dialog><div id="p-notice" role="status"></div>',
      ),
      (x = Z('#p-modal')),
      Ii(),
      Te.connected)
    )
      for (let [a] of Ja) yt[a] && window.highlands?.unlock(a);
    ((x.oncancel = (a) => {
      (a.preventDefault(), Ee());
    }),
      x.addEventListener('input', (a) => {
        let d = a.target,
          i = d.dataset.level;
        (i === 'music' || i === 'effects') &&
          ((ge[i] = d.valueAsNumber), (d.nextElementSibling.textContent = d.value + '%'), Ii(), Ps());
      }),
      x.addEventListener('change', () => it.tap()),
      document.addEventListener('click', (a) => {
        let d = a.target?.closest('button[data-pc]');
        if (!d || d.disabled) return;
        let i = d.dataset.pc;
        (it.unlock(), it.tap(), zn(i) || t.command(i, d));
      }),
      window.addEventListener(
        'keydown',
        (a) => {
          if (x.open && Ua) {
            if ((a.preventDefault(), a.stopImmediatePropagation(), a.repeat)) return;
            let d = Ua;
            if (a.code === 'Escape') {
              Da('', d);
              return;
            }
            if (a.ctrlKey || a.metaKey || a.altKey || !Wa(a.code)) {
              O(m('Upotrijebi slovo ili razmak.', 'Use a letter or Space.'));
              return;
            }
            nr(d, a.code) && (Da('', d), it.tap());
            return;
          }
          if (a.code === 'F11' || (a.altKey && a.code === 'Enter')) {
            (a.preventDefault(), a.repeat || Ts());
            return;
          }
          if (x.open) {
            (a.key === 'Escape' && (a.preventDefault(), Ee()), a.stopImmediatePropagation());
            return;
          }
          a.code === 'F1' && (a.preventDefault(), a.repeat || fs());
        },
        !0,
      ),
      window.addEventListener('pointerdown', () => it.unlock(), { passive: !0 }),
      window.addEventListener('beforeunload', Si),
      window.addEventListener('pc-alert', (a) => {
        let { detail: d } = a;
        if (d === 'overlay')
          return O(m('Steam prikaz nije dostupan.', 'The Steam overlay is unavailable.'));
        O(
          d === 'cloud'
            ? m(
                'Napredak je sačuvan samo na ovom računaru.',
                'Progress was saved on this computer only.',
              )
            : m('Provjeri slobodan prostor za čuvanje.', 'Could not save. Check available disk space.'),
        );
      }),
      Te.recovery && O(m('Obnovljena je rezervna kopija.', 'Recovered a backup save.')),
      qn());
  }
  var Z,
    ke,
    ba,
    Me,
    we,
    G,
    ji,
    Ut,
    gi,
    Ja,
    yt,
    ge,
    Qa,
    Ps,
    Ei,
    Qd,
    Ge,
    x,
    it,
    Ai,
    Ua,
    Ri,
    Si,
    Ms,
    fs,
    Ha,
    Aa,
    Ra,
    bt = C(() => {
      'use strict';
      Ga();
      Ls();
      cs();
      ya();
      lt();
      ha();
      ((Z = (e, t = document) => t.querySelector(e)),
        (ke = (e) => String(e).padStart(2, '0')),
        (ba = (e) => Math.floor(e / 60) + ':' + ke(Math.floor(e % 60))),
        (Me = (e) => `<kbd data-legend="${ie(e)}">${ie(Et(e))}</kbd>`),
        (we = (e) => (e ? ` data-tip="${ie(e)}"` : '')));
      ((G = (e, t) => w(e) + '<span>' + t + '</span>'),
        (ji = () =>
          U(
            'language',
            Pe ? 'Crnogorski' : 'English',
            'small p-text',
            m('Promijeni jezik', 'Change language'),
          )),
        (Ut = (e) => `<span class="p-money"><i></i>${e}</span>`),
        (gi = () =>
          Te.connected ? (Te.cloud ? 'Steam Cloud' : 'Steam') : m('Na računaru', 'Local save')),
        (Ja = hs.odbrana),
        (yt = He('pc.medals', {})),
        (ge = {
          music: 70,
          effects: 85,
          motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
          ...He('pc.prefs', {}),
        }),
        (Qa = () => !ge.motion),
        (Ps = () => be('pc.prefs', ge)),
        (Ei = () => Ja.filter((e) => yt[e[0]]).length + '/' + Ja.length),
        (Qd = 0),
        (Ai = null),
        (Ua = ''),
        (Ri = () => {}),
        (Si = () => {}),
        (Ms = () => Na('menu')),
        (fs = () => {}),
        (Ha = []));
      Aa = () => !!x?.open;
      Ra = () => (window.highlands ? U('quit', G('exit', m('Izađi', 'Quit')), 'p-text small') : '');
    });
  function Id(e = -1) {
    if (e >= 0 && rt(e + 1) && e + 1 < _ && !Sd(e + 1)) return e + 1;
    let t = $e.findIndex((a, d) => !a.stars && rt(d));
    return t < 0 ? 0 : t;
  }
  function ft(e) {
    let t = Le[e],
      a = $e.slice(t.start, t.end + 1);
    return {
      stars: a.reduce((d, i) => d + i.stars, 0),
      count: a.length,
      sealed: a.every((d) => d.vow > 0),
      cleared: a.every((d) => d.stars > 0),
    };
  }
  function Zi(e, t) {
    return !ja.includes(t) || e >= _ || !Number.isInteger(e) || e < 0
      ? !1
      : t === 'weekly'
        ? e === Pa(mt()).id
        : rt(e) && (t === 'story' || !!$e[e].stars);
  }
  function Rt() {
    return ja
      .flatMap((e) => {
        let t = He(Us(e), null);
        return !t?.save?.config ||
          !Zi(t.save.config.id, e) ||
          t.save.config.mode !== e ||
          (e === 'weekly' && t.save.config.week !== mt())
          ? []
          : [t];
      })
      .sort((e, t) => t.when - e.when);
  }
  function bs(e) {
    let t = e.field.id;
    if (t >= _) return [];
    let a = Ia(),
      d = Ad(),
      i = $e[t],
      r = [],
      s = e.config.mode;
    if ((ga(s, null), e.endless))
      (e.cleared > i.watch && r.push(m('Novi rekord', 'New record')),
        (i.watch = Math.max(i.watch, e.cleared)),
        i.watch >= 15 && Be('NIGHT'));
    else if (s === 'weekly')
      (v.week !== e.config.week && ((v.week = e.config.week), (v.high = 0)),
        e.score > v.high && r.push(m('Lični rekord', 'Personal best')),
        (v.high = Math.max(e.score, v.high)),
        e.mode === 'won' && Be('WEEK'));
    else if (e.mode === 'won') {
      if (s === 'valor') {
        let o = ft(e.field.chapter).sealed;
        ((i.vow = Math.max(i.vow, e.score)),
          Be('OATH'),
          !o &&
            ft(e.field.chapter).sealed &&
            ((v.seal = e.field.chapter),
            r.push(m('Pečat pokrajine', 'Region seal') + ' · ' + e.field.when)));
      } else {
        ((i.stars = Math.max(i.stars, e.stars)),
          (i.best = Math.max(i.best, e.score)),
          Ad() > d && r.push(m('Vještine', 'Talent points') + ' +' + (Ad() - d)));
        for (let [o, n] of le.entries()) {
          let h = n.unlock;
          a < h && Ia() >= h && zt(o) && r.push(n.name + ' · ' + m('Novi junak', 'Hero unlocked'));
        }
        (Be('FIRST_WATCH'),
          e.stars === 3 && Be('NO_PASSAGE'),
          t === 5 && Be('GRAHOVO'),
          t === 29 && Be('VUCJI_DO'),
          t === 41 && Be('LAKE'),
          t === 47 && Be('PASS'),
          Rd() === 144 && Be('CONSTELLATION'));
      }
      new Set(e.moves.filter((o) => o[1] === 'place').map((o) => o[3])).size === 8 && Be('ENGINEER');
    }
    return (At(), r);
  }
  var n1,
    ki,
    ct,
    Qt,
    _,
    ja,
    $e,
    Ia,
    Rd,
    Ad,
    zt,
    v,
    ut,
    At,
    Sd,
    rt,
    Js,
    Us,
    ga,
    St,
    Ea = C(() => {
      'use strict';
      Fe();
      Jt();
      Pi();
      fa();
      bt();
      ((n1 = () => ({ stars: 0, best: 0, vow: 0, watch: 0 })),
        (ki = 'odbrana.pc.1'),
        (ct = He(ki, { rows: [], hero: 0, school: 0, perks: dt(), week: 0, high: 0, seal: -1 })),
        (Qt = (e, t) => (Number.isSafeInteger(e) ? Math.min(t, Math.max(e, 0)) : 0)),
        (_ = oe.length),
        (ja = ['story', 'weekly', 'valor', 'endless']),
        ($e = oe.map(({ id: e }) => {
          let t = ct.rows?.[e] ?? n1();
          return {
            stars: Qt(t.stars, 3),
            best: Qt(t.best, 1e9),
            vow: Qt(t.vow, 1e9),
            watch: Qt(t.watch, 1e6),
          };
        })),
        (Ia = () => $e.filter((e) => e.stars > 0).length),
        (Rd = () => $e.reduce((e, t) => t.stars + e, 0)),
        (Ad = () => Math.min(8, Math.floor(Rd() / 2))),
        (zt = (e) => le[e] && le[e].unlock <= Ia()),
        (v = {
          rows: $e,
          hero: zt(ct.hero) ? ct.hero : 0,
          school: Qt(ct.school, 2),
          perks: dt(),
          week: ct.week,
          high: Qt(ct.high, 1e9),
          seal: ct.seal ?? -1,
        }),
        (ut = () => Ad() - Li.reduce((e, t) => e + v.perks[t], 0)));
      for (let e of Li) v.perks[e] = Math.min(Qt(ct.perks?.[e], 3), ut());
      ((At = () => be(ki, v)),
        (Sd = (e) => [0, 30, 33, 36, 42].includes(e)),
        (rt = (e) => !!$e[e] && (Sd(e) || $e[e - 1]?.stars > 0)));
      ((Js = (e, t) =>
        t === 'weekly'
          ? Pa(mt())
          : { ...pi(e), hero: v.hero, school: v.school, perks: { ...v.perks }, mode: t }),
        (Us = (e) => ki + '.' + e),
        (ga = (e, t) => be(Us(e), t ? { save: t.checkpoint(), when: Date.now() } : null)));
      St = (e) =>
        ({
          story: m('Pohod', 'Campaign'),
          weekly: m('Sedmični izazov', 'Weekly challenge'),
          valor: m('Zavjet', 'Vow'),
          endless: m('Straža', 'Endless watch'),
        })[e];
    });
  function Xs(e, t) {
    return (
      typeof e == 'object' &&
      e !== null &&
      !Array.isArray(e) &&
      Object.keys(e).length === t.length &&
      t.every((a) => Object.hasOwn(e, a))
    );
  }
  function Yi(e) {
    if (!Array.isArray(e) || !Ne(e.length, 1, 4)) return !1;
    for (let [t, a] of e.entries()) {
      if (
        !Xs(a, ['join', 'nodes']) ||
        !Array.isArray(a.nodes) ||
        !Ne(a.nodes.length, t ? 1 : 3, 18) ||
        !Ne(a.join, t ? 1 : 0, t ? e[0].nodes.length - 2 : 0) ||
        !a.nodes.every(vs) ||
        a.nodes[0][0] !== 0 ||
        (!t && a.nodes.at(-1)[0] !== 1410)
      )
        return !1;
      let d = t ? [...a.nodes, e[0].nodes[a.join]] : a.nodes;
      for (let i = 1; i < d.length; i++) if (vi(d[i], d[i - 1]) < 58 || d[i][0] < 52) return !1;
      if (e.slice(0, t).some((i) => vi(i.nodes[0], a.nodes[0]) < 65)) return !1;
    }
    return !0;
  }
  function u1(e, t, a) {
    let [d, i] = t,
      r = K(d, i);
    return (
      d >= 58 &&
      d <= Je - 70 &&
      i >= 70 &&
      i <= Ie - 62 &&
      !a.some((s) => vi(t, s) < 112) &&
      k(e[0].dots.at(-1), r) >= 120 &&
      e.every((s) => k(s.closest(r), r) >= 72)
    );
  }
  function xt(e, t, a = !1) {
    let d = e.roads
        .map(({ join: s, nodes: o }, n) => (n ? s + ':' : '') + o.map((h) => h.join(',')).join(' '))
        .join('|'),
      i = e.waves
        .map((s, o) =>
          s.map((n, h) => (e.boss && o === e.waves.length - 1 && !h ? 'b' : '') + n).join('/'),
        )
        .join(' '),
      r = ui(
        [
          e.name,
          e.name,
          e.terrain,
          e.weather,
          e.money,
          d,
          i,
          e.boss ?? void 0,
          { width: Je, height: Ie, pads: 16, strength: e.force / 100 },
        ],
        t,
      );
    if (e.plots) {
      if (
        !a &&
        (!Ne(e.plots.length, 5, 22) || e.plots.some((o, n) => !u1(r.roads, o, e.plots.slice(0, n))))
      )
        throw Error('Invalid build sites');
      let s = e.plots.map(([o, n]) => K(o, n));
      Object.defineProperty(r, 'sites', { value: s, enumerable: !0 });
    }
    if (!a && r.sites.length < 5) throw Error('Too few sites');
    return r;
  }
  function Ot(e) {
    if (
      !Xs(e, [
        'version',
        'name',
        'terrain',
        'weather',
        'money',
        'force',
        'roads',
        'waves',
        'boss',
        'plots',
      ]) ||
      e.version !== 1 ||
      !f1(e.name) ||
      ![0, 2, 3].includes(e.terrain) ||
      typeof e.weather != 'string' ||
      !Object.hasOwn(Ae, e.weather) ||
      !Ne(e.money, 100, 950) ||
      !Ne(e.force, 60, 280) ||
      !Yi(e.roads) ||
      !Array.isArray(e.waves) ||
      !Ne(e.waves.length, 1, 12) ||
      !(e.boss === null || (typeof e.boss == 'string' && Object.hasOwn(Re, e.boss))) ||
      !(e.plots === null || (Array.isArray(e.plots) && Ne(e.plots.length, 5, 22) && e.plots.every(vs)))
    )
      throw Error('Invalid map');
    let t = e;
    for (let a of t.waves)
      if (
        !Array.isArray(a) ||
        a.length !== t.roads.length ||
        !a.every((d) => typeof d == 'string' && /^[lsghf]{0,6}$/.test(d)) ||
        !a.some(Boolean)
      )
        throw Error('Invalid waves');
    return (xt(t, 0), t);
  }
  function Fs(e) {
    if (typeof e != 'string' || e.length > Fi) throw Error('Oversize map');
    return Ot(JSON.parse(e));
  }
  var Je,
    Ie,
    ka,
    Vs,
    Fi,
    Ne,
    vs,
    vi,
    f1,
    Cd = C(() => {
      'use strict';
      at();
      Fe();
      ((Je = 1440),
        (Ie = 810),
        (ka = 'lsghf'),
        (Vs = (e) => ({
          version: 1,
          name: e,
          terrain: 0,
          weather: 'sun',
          money: 330,
          force: 110,
          roads: [
            {
              join: 0,
              nodes: [
                [0, 165],
                [270, 164],
                [315, 492],
                [593, 650],
                [746, 426],
                [721, 155],
                [990, 127],
                [1137, 418],
                [1076, 654],
                [1317, 579],
                [1410, 356],
              ],
            },
            {
              join: 2,
              nodes: [
                [0, 649],
                [173, 642],
              ],
            },
          ],
          waves: [
            ['l', 's'],
            ['sl', 'll'],
            ['hg', 'ls'],
            ['lf', 'gl'],
            ['hgl', 'gsh'],
          ],
          boss: 'ram',
          plots: null,
        })),
        (Fi = 24576),
        (Ne = (e, t, a) => typeof e == 'number' && Number.isInteger(e) && e >= t && e <= a));
      ((vs = (e) => Array.isArray(e) && e.length === 2 && Ne(e[0], 0, Je) && Ne(e[1], 34, Ie - 34)),
        (vi = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1])),
        (f1 = (e) =>
          typeof e == 'string' &&
          e.length >= 1 &&
          e.length <= 42 &&
          /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,'’()!-]*$/u.test(e)));
    });
  function Ki(e, t, a, d, i) {
    Nt(a, t);
    let r = a.getContext('2d');
    (r.save(), r.scale(a.width / Je, a.height / Ie), (r.lineWidth = 1.3), (r.strokeStyle = '#32261733'));
    for (let s = 0; s < Je; s += 90) (r.beginPath(), r.moveTo(s, 0), r.lineTo(s, Ie), r.stroke());
    for (let s = 0; s < Ie; s += 90) (r.beginPath(), r.moveTo(0, s), r.lineTo(Je, s), r.stroke());
    if (d === 1 || d === 3)
      for (let s = e.roads.length - 1; s >= 0; s--) {
        let o = e.roads[s];
        (r.save(),
          (r.lineWidth = 9),
          (r.strokeStyle = Ys[s]),
          r.setLineDash([21, 11]),
          (r.lineCap = 'round'));
        let n = t.roads[s].dots;
        r.beginPath();
        let h = s ? e.roads[0].nodes[o.join] : null;
        for (let l of n) if ((r.lineTo(l.x, l.y), h && Math.hypot(h[0] - l.x, h[1] - l.y) < 60)) break;
        (r.stroke(), r.restore());
        for (let [l, [L, c]] of o.nodes.entries()) {
          if (d === 3 && l) continue;
          let p = L || 23;
          ((r.fillStyle = Ys[s]),
            (r.strokeStyle = i === s ? '#ffe783' : Ks[s]),
            (r.lineWidth = i === s ? 5 : 3),
            r.beginPath(),
            r.arc(p, c, 21, 0, 2 * Math.PI),
            r.fill(),
            r.stroke(),
            (r.fillStyle = Ks[s]),
            (r.font = 'bold 21px sans-serif'),
            (r.textBaseline = 'middle'),
            (r.textAlign = 'center'),
            r.fillText(String((d === 3 ? s : l) + 1).padStart(2, '0'), p, c + 1));
        }
      }
    if (d === 2)
      for (let s of t.sites)
        ((r.fillStyle = '#452417'),
          (r.textAlign = 'center'),
          (r.textBaseline = 'middle'),
          (r.font = 'bold 29px sans-serif'),
          r.fillText('+', s.x, s.y + 2));
    r.restore();
  }
  function Gs(e, t, a, d) {
    let i,
      r = 40,
      s = d ? [t.sites.map((o) => [o.x, o.y])] : e.roads.map((o) => o.nodes);
    for (let [o, n] of s.entries())
      for (let [h, [l, L]] of n.entries()) {
        let c = Math.hypot(a[0] - (l || 23), a[1] - L);
        c < r && ((r = c), (i = { lane: o, index: h }));
      }
    return i;
  }
  function ws(e, t, a) {
    let d = e.roads[t],
      i = t ? d.nodes.concat([e.roads[0].nodes[d.join]]) : d.nodes,
      r = 1,
      s = 1 / 0;
    for (let o = 1; o < i.length; o++) {
      let [n, h] = i[o - 1],
        l = i[o][0] - n,
        L = i[o][1] - h,
        c = I(((a[0] - n) * l + (a[1] - h) * L) / (l * l + L * L)),
        p = Math.hypot(n + c * l - a[0], h + c * L - a[1]);
      p < s && ((s = p), (r = o));
    }
    if ((d.nodes.splice(r, 0, a), !t)) for (let o of e.roads.slice(1)) o.join >= r && o.join++;
  }
  function Ns(e) {
    if (e.roads.length >= 4) return;
    let t = [148, 662, 396, 268, 530, 89, 736].find((d) =>
        e.roads.every((i) => Math.abs(i.nodes[0][1] - d) >= 65),
      ),
      a = Math.max(1, Math.min(e.roads[0].nodes.length - 2, 1 + e.roads.length * 2));
    if (t !== void 0) {
      e.roads.push({
        join: a,
        nodes: [
          [0, t],
          [155, t],
        ],
      });
      for (let d of e.waves) d.push('l');
    }
  }
  function Ws(e, t, a) {
    if (a === 0 || (!t && a === e.roads[0].nodes.length - 1)) return !1;
    if ((e.roads[t].nodes.splice(a, 1), !t))
      for (let d of e.roads.slice(1))
        (d.join > a && d.join--,
          d.join > e.roads[0].nodes.length - 2 && (d.join = e.roads[0].nodes.length - 2));
    return !0;
  }
  var Ys,
    Ks,
    ys = C(() => {
      'use strict';
      Wt();
      Cd();
      y();
      ((Ys = ['#802719', '#164052', '#1e4c36', '#693459']),
        (Ks = ['#ffdea0', '#b8e1eb', '#c7efa8', '#f9c6cc']));
    });
  function xs(e, t, a, d, i) {
    let r = `<div class="o-roadlist">${e.roads.map((o, n) => U('edit-lane:' + n, We.road + ' ' + (n + 1), 'small' + (n === a ? ' chosen' : ''))).join('')}</div>`,
      s = [
        `${Vd(
          m('Predio', 'Landscape'),
          'terrain',
          [
            [0, m('Dolina', 'Valley')],
            [2, m('Prevoj', 'Pass')],
            [3, m('Krš', 'Karst')],
          ]
            .map(([o, n]) => Za(o, String(n), e.terrain))
            .join(''),
        )}
      ${Vd(
        m('Vrijeme', 'Weather'),
        'weather',
        Object.keys(Ae)
          .map((o) => Za(o, E(Ae[o]).split(' · ')[0], e.weather))
          .join(''),
      )}
      ${Vd(
        m('Zapovjednik na kraju', 'Final commander'),
        'boss',
        Za('', m('Nema', 'None'), e.boss ?? '') +
          Object.keys(Re)
            .map((o) => Za(o, E(Re[o][0]), e.boss ?? ''))
            .join(''),
      )}
      ${[
        ['money', m('Početno zlato', 'Starting gold'), 100, 950, e.money],
        ['force', m('Snaga vojske', 'Enemy strength'), 60, 280, e.force],
      ]
        .map(
          ([o, n, h, l, L]) =>
            `<label>${n}<output>${L}${o === 'force' ? '%' : ''}</output><input type="range" data-prop="${o}" value="${L}" min="${h}" max="${l}" step="5"></label>`,
        )
        .join('')}`,
        `${r}
      ${
        a
          ? Vd(
              m('Spoji sa tačkom', 'Join main road at'),
              'join',
              e.roads[0].nodes
                .slice(1, -1)
                .map((o, n) => Za(n + 1, ke(n + 2), e.roads[a].join))
                .join(''),
            )
          : ''
      }
      <div class="p-strip">${U('edit-addroad', '+ ' + We.road, 'small', '', e.roads.length === 4)}${U('edit-cutroad', '− ' + We.road, 'small', '', !a)}</div>
      <p class="p-sub">${m('Putevi se spajaju sa glavnim putem i dijele isti barjak. Dodaj do četiri puta.', 'Up to four roads can converge on one flag. Set each branch’s junction using the numbered knots.')}</p>`,
        `<h3>${i} / 22</h3>${U('edit-auto', G('restart', m('Rasporedi iznova', 'Auto-place sites')), 'small', '', !e.plots)}
      <p class="p-sub">${e.plots ? m('Ručni raspored. Promjene puta moraju zaobići gradilišta.', 'Manual arrangement. Road edits must clear these sites.') : m('Automatski raspored prati put dok ga mijenjaš.', 'Sites will follow the road as you edit it until you place or move one.')}</p>`,
        `<div class="o-wavebar">${U('edit-prev', '‹', 'small', '', d === 0)}<b>${We.wave} ${d + 1} / ${e.waves.length}</b>${U('edit-next', '›', 'small', '', d === e.waves.length - 1)}</div>
      <div class="p-strip">${U('edit-addwave', '+ ' + We.wave, 'small', '', e.waves.length === 12)}${U('edit-cutwave', '− ' + We.wave, 'small', '', e.waves.length === 1)}</div>
      ${r}
      <div class="o-roster">${
        Array.from(e.waves[d][a])
          .map((o, n) =>
            U(
              'edit-delete:' + n,
              qs(ka.indexOf(o)),
              'small',
              m('Ukloni odred', 'Remove squad') + ' · ' + zs[ka.indexOf(o)],
            ),
          )
          .join('') || '—'
      }</div>
      <div class="o-invasive">${zs.map((o, n) => U('edit-addunit:' + n, qs(n) + o + ' ×' + P1[n], 'small', '', e.waves[d][a].length >= 6)).join('')}</div>`,
      ][t];
    return `<div class="o-editor-tabs">${[We.terrain, We.roads, We.sites, We.waves].map((o, n) => U('edit-tab:' + n, o, 'small' + (n === t ? ' chosen' : ''))).join('')}</div>
    <div class="o-properties">${s}</div><p class="o-explain">${p1[t]}</p>`;
  }
  function Os(e, t, a, d) {
    return `<header class="o-ribbon">
    ${Ze('home', 'prev', m('Nazad', 'Back') + ' · Esc')}
    <span class="p-kicker">${m('Kartograf', 'Map editor')}</span>
    <input id="o-mapname" aria-label="${m('Naziv', 'Name')}" maxlength="42" value="${ie(e.name)}">
    <i></i>
    ${U('edit-undo', '↶', 'small', 'Ctrl + Z', !a)}${U('edit-redo', '↷', 'small', 'Ctrl + Y', !d)}
    ${U('edit-library', G('book', m('Zbirka', 'Library')), 'small')}
    ${U('edit-play', G('play', m('Isprobaj', 'Playtest')) + Me('F5'), 'primary')}
  </header>
  <div class="o-studio">
    <div class="o-drafting">
      <div class="o-blueprint">
        <canvas id="o-chart" width="${Je}" height="${Ie}" aria-label="${m('Karta puta', 'Road map')}"></canvas>
        <div class="o-chart-label p-strip"></div>
      </div>
      <div class="o-shelf">
        <div class="p-strip">
        ${U('edit-new', '+ ' + m('Nova karta', 'New map'), 'small')}
        ${U('edit-load', m('Uvezi', 'Import'), 'small')}
        ${U('edit-export', m('Izvezi', 'Export'), 'small')}
        ${Te.workshop ? U('edit-share', 'Steam Workshop', 'small') : ''}
        </div>
        <span class="p-sub"${we(m('Promjene se čuvaju automatski.', 'Changes save automatically.'))}>${w(t ? 'seal' : 'check')} ${t ? m('Odbranjena', 'Playtest won') : m('Automatsko čuvanje', 'Autosave')}</span>
      </div>
    </div>
    <aside class="o-toolbox" data-hints-left></aside>
  </div>`;
  }
  var We,
    p1,
    Za,
    Vd,
    zs,
    P1,
    qs,
    _s = C(() => {
      'use strict';
      bt();
      lt();
      Fe();
      Cd();
      ((We = {
        terrain: m('Predio', 'Terrain'),
        roads: m('Putevi', 'Roads'),
        sites: m('Gradilišta', 'Sites'),
        waves: m('Talasi', 'Waves'),
        road: m('Put', 'Road'),
        tools: m('Pribor', 'Tools'),
        wave: m('Talas', 'Wave'),
      }),
        (p1 = [
          m(
            'Odredi uslove odbrane. Oblačići ispod karte prikazuju pravila vremena.',
            'Set the terms of the defence. The forecast below the chart shows the weather effect.',
          ),
          m(
            'Povuci tačku. Klik na prazno dodaje krivinu izabranom putu. Desni klik uklanja tačku.',
            'Drag any knot. Click beside a stretch of the selected road to bend it there. Right-click a knot to remove it.',
          ),
          m(
            'Klik gradi, desni klik uklanja. Ostavi dovoljno mjesta između gradilišta i puta. Potrebno je pet gradilišta.',
            'Click to place a site, drag to move it, right-click to remove it. Leave space by the road. Keep at least five.',
          ),
          m(
            'Izaberi put pa dodaj odred. Svi putevi napadaju u istom talasu. Pritisni znak odreda da ga ukloniš.',
            'Select a road, then add a unit. All roads march in the same wave. Click a unit in the roster to remove it.',
          ),
        ]),
        (Za = (e, t, a) => `<option value="${e}"${e === a ? ' selected' : ''}>${t}</option>`),
        (Vd = (e, t, a) => `<label>${e}<select data-prop="${t}">${a}</select></label>`),
        (zs = [
          m('Pješaci', 'Infantry'),
          m('Izviđači', 'Scouts'),
          m('Garda', 'Guards'),
          m('Konjica', 'Cavalry'),
          m('Barjaktar', 'Banner'),
        ]),
        (P1 = [4, 4, 2, 3, 1]),
        (qs = (e) => w(['attack', 'jump', 'seal', 'dash', 'flag'][e])));
    });
  var a0 = {};
  $0(a0, { Editor: () => Gi });
  var e0,
    t0,
    M1,
    de,
    B1,
    Gi,
    d0 = C(() => {
      'use strict';
      bt();
      lt();
      Fe();
      Wt();
      y();
      Cd();
      ys();
      _s();
      Ea();
      ((e0 = 'odbrana.maps.1'),
        (t0 = (e) => ({ chart: Vs(m('Straža', 'Watch') + ' ' + ke(e)), proved: !1, original: !0 })),
        (M1 = () => {
          let e = He(e0, { list: [], active: 0 }),
            t = [];
          if (Array.isArray(e.list))
            for (let a of e.list.slice(0, 40))
              try {
                let d = Ot(a.chart),
                  i =
                    typeof a.published == 'string' && /^[1-9]\d{0,19}$/.test(a.published)
                      ? a.published
                      : void 0;
                t.push({ chart: d, proved: a.proved === !0, original: a.original === !0, published: i });
              } catch {}
          return (
            t.length || t.push(t0(1)),
            { list: t, active: Number.isInteger(e.active) ? I(e.active, 0, t.length - 1) : 0 }
          );
        }),
        (de = M1()),
        (B1 = () =>
          O(m('Provjeri položaj, razmak i broj odreda.', 'Check spacing, positions and squad counts.'))),
        (Gi = class {
          wave = 0;
          lane = 0;
          tab = 1;
          undo = [];
          redo = [];
          subscribed = [];
          sharing = !1;
          root;
          play;
          constructor(t, a) {
            ((this.root = t), (this.play = a));
          }
          get row() {
            return de.list[de.active];
          }
          get chart() {
            return this.row.chart;
          }
          save() {
            be(e0, de);
          }
          won() {
            ((this.row.proved = !0), this.save(), this.row.original && Be('CARTOGRAPHER'));
          }
          show() {
            let t = this.chart;
            ((this.wave = Math.min(this.wave, t.waves.length - 1)),
              (this.lane = Math.min(this.lane, t.roads.length - 1)));
            let a = xt(t, _);
            ((this.root.innerHTML = Os(t, this.row.proved, !!this.undo.length, !!this.redo.length)),
              (Z('.o-toolbox', this.root).innerHTML = xs(
                t,
                this.tab,
                this.lane,
                this.wave,
                a.sites.length,
              )),
              (Z('.o-chart-label', this.root).innerHTML =
                `<b>${t.roads.length} ${m('puta', 'roads')}</b> · ${a.sites.length} ${m('mjesta', 'sites')} · ${t.waves.length} ${m('tal.', 'waves')}<span>${E(Ae[t.weather])}</span>`));
            let d = Z('#o-chart');
            (Ki(t, a, d, this.tab, this.lane), this.bind(d, a));
            let i = Z('#o-mapname');
            ((i.oninput = () => {
              let r = i.value.trim();
              try {
                let s = Ot({ ...this.chart, name: r });
                (i.dataset.edited || (this.remember(), (i.dataset.edited = '1')),
                  (this.row.chart = s),
                  (this.row.proved = !1),
                  this.save(),
                  i.removeAttribute('aria-invalid'));
              } catch {
                i.setAttribute('aria-invalid', 'true');
              }
            }),
              (i.onblur = () => {
                ((i.value = this.chart.name), i.removeAttribute('aria-invalid'));
              }),
              (i.onkeydown = (r) => {
                (r.key === 'Enter' || r.key === 'Escape') && (r.stopPropagation(), i.blur());
              }));
            for (let r of this.root.querySelectorAll('[data-prop]')) {
              let s = r.dataset.prop;
              (r.type === 'range' &&
                (r.oninput = () => {
                  r.previousElementSibling.textContent = r.value + (s === 'force' ? '%' : '');
                }),
                (r.onchange = () => {
                  let o = structuredClone(this.chart);
                  (s === 'join'
                    ? (o.roads[this.lane].join = +r.value)
                    : s === 'boss'
                      ? (o.boss = r.value || null)
                      : s === 'weather'
                        ? (o.weather = r.value)
                        : s === 'terrain'
                          ? (o.terrain = Number(r.value))
                          : (s === 'money' || s === 'force') && (o[s] = Number(r.value)),
                    this.commit(o));
                }));
            }
          }
          remember() {
            (this.undo.push(structuredClone(this.row)),
              this.undo.length > 64 && this.undo.shift(),
              (this.redo = []));
            let t = this.root.querySelector('[data-pc="edit-undo"]');
            t && (t.disabled = !1);
          }
          commit(t) {
            if (JSON.stringify(t) === JSON.stringify(this.chart)) {
              this.show();
              return;
            }
            try {
              (Ot(t), this.remember(), (this.row.chart = t), (this.row.proved = !1), this.save());
            } catch {
              t.plots
                ? O(
                    m(
                      'Ostavi pet slobodnih mjesta ili odaberi automatski raspored.',
                      'Keep five clear sites or switch to auto-placement.',
                    ),
                  )
                : B1();
            }
            this.show();
          }
          bind(t, a) {
            let d = this.tab === 2;
            if (this.tab !== 1 && !d) return;
            let i = this.chart,
              r = (n) => {
                let h = t.getBoundingClientRect();
                return [
                  I(Math.round((Je * (n.clientX - h.left)) / h.width), 52, Je - 32),
                  I(Math.round((Ie * (n.clientY - h.top)) / h.height), 36, Ie - 36),
                ];
              },
              s = (n) => {
                let h = r(n),
                  l = t.getBoundingClientRect();
                return ((h[0] = (Je * (n.clientX - l.left)) / l.width), Gs(i, a, h, d));
              },
              o = null;
            ((t.style.cursor = 'crosshair'),
              (t.oncontextmenu = (n) => n.preventDefault()),
              (t.onpointerdown = (n) => {
                if (o || n.button === 1) return;
                n.preventDefault();
                let h = s(n),
                  l = structuredClone(i);
                if ((d && !l.plots && (l.plots = a.sites.map((L) => [L.x, L.y])), n.button === 2)) {
                  if (!h) return;
                  if (d) l.plots.splice(h.index, 1);
                  else if (!Ws(l, h.lane, h.index)) return;
                  this.commit(l);
                  return;
                }
                h
                  ? ((this.lane = h.lane),
                    (o = { ...h, moved: !1, pointer: n.pointerId, next: l }),
                    t.setPointerCapture(n.pointerId),
                    (t.style.cursor = 'grabbing'))
                  : (d ? l.plots.push(r(n)) : ws(l, this.lane, r(n)), this.commit(l));
              }),
              (t.onpointermove = (n) => {
                if (!o) {
                  t.style.cursor = s(n) ? 'grab' : 'crosshair';
                  return;
                }
                if (o.pointer !== n.pointerId) return;
                let { lane: h, index: l, next: L } = o,
                  c = r(n);
                if (((o.moved = !0), d)) L.plots[l] = c;
                else {
                  let p = L.roads[h].nodes;
                  (l === 0 ? (c[0] = 0) : !h && l === p.length - 1 && (c[0] = 1410), (p[l] = c));
                }
                if (Yi(L.roads))
                  try {
                    let p = xt({ ...L, plots: L.plots ?? a.sites.map(($) => [$.x, $.y]) }, _, !0);
                    Ki(L, p, t, this.tab, h);
                  } catch {}
              }),
              (t.onpointerup = (n) => {
                if (o?.pointer !== n.pointerId) return;
                let h = o;
                ((o = null), h.moved ? this.commit(h.next) : this.show());
              }),
              (t.onpointercancel = () => {
                ((o = null), this.show());
              }));
          }
          open(t) {
            (Ee(),
              (de.active = t),
              (this.wave = this.lane = 0),
              (this.tab = 1),
              (this.undo = []),
              (this.redo = []),
              this.show(),
              this.save());
          }
          add(t) {
            if (de.list.length >= 40) {
              (Ee(), O(m('Zbirka je puna.', 'The library is full.')));
              return;
            }
            (de.list.push(t), this.open(de.list.length - 1));
          }
          async library() {
            let t = m('Zbirka karata', 'Map library'),
              a = (i) =>
                i
                  .map(
                    ({ chart: r, proved: s }, o) => `<div class="o-volume">
      ${U('edit-open:' + o, ie(r.name) + (s ? ' ✓' : ''), 'small' + (de.active === o ? ' chosen' : ''))}
      <span>${r.roads.length} · ${r.waves.length}</span>
      ${U('edit-copy:' + o, m('Kopija', 'Copy'), 'small')}
      ${U('edit-remove:' + o, m('Ukloni', 'Remove'), 'small p-text', '', de.list.length <= 1)}</div>`,
                  )
                  .join('');
            if (
              (me(
                t,
                `<p class="p-sub">${m('Naziv · putevi · talasi', 'Name · roads · waves')} · ${de.list.length}/40</p>${a(de.list)}
      ${Te.workshop ? `<div class="p-strip"><h3>Steam Workshop</h3>${U('edit-browse', m('Pretraži', 'Browse'), 'small')}</div><div class="o-subs">…</div>` : ''}`,
              ),
              !Te.workshop)
            )
              return;
            let d = Z('.o-subs');
            try {
              let i = await window.highlands.library();
              if (!d.isConnected) return;
              ((this.subscribed = i.flatMap((r) => {
                try {
                  return [Ot(r.map)];
                } catch {
                  return [];
                }
              })),
                (d.innerHTML =
                  this.subscribed.map((r, s) => U('edit-sub:' + s, ie(r.name), 'small')).join('') ||
                  m('Nema preuzetih karata.', 'No installed maps.')));
            } catch {
              d.textContent = m('Radionica je nedostupna.', 'Workshop is unavailable.');
            }
          }
          async load() {
            try {
              let t = null;
              if (window.highlands) t = await window.highlands.importChart();
              else {
                let a = document.createElement('input');
                ((a.type = 'file'), (a.accept = '.json'));
                let d = await new Promise((i) => {
                  ((a.onchange = () => i(a.files?.[0])), (a.oncancel = () => i(void 0)), a.click());
                });
                if (d && d.size > Fi) throw Error('size');
                d && (t = await d.text());
              }
              t !== null && this.add({ chart: Fs(t), proved: !1, original: !1 });
            } catch {
              O(m('Neispravna karta.', 'Invalid map file.'));
            }
          }
          async export() {
            try {
              let t = JSON.stringify(this.chart, null, 2);
              if (window.highlands) {
                if (!(await window.highlands.exportChart(t))) return;
              } else {
                let a = document.createElement('a');
                ((a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' }))),
                  (a.download = 'Odbrana.json'),
                  a.click(),
                  setTimeout(() => URL.revokeObjectURL(a.href), 3e3));
              }
              O(m('Karta izvezena.', 'Map exported.'));
            } catch {
              O(m('Izvoz nije uspio.', 'Export failed.'));
            }
          }
          async upload() {
            if (!Te.workshop || !this.row.proved || !this.row.original || this.sharing) return;
            this.sharing = !0;
            let t = this.row;
            Ee();
            try {
              let a = document.createElement('canvas');
              ((a.width = 768), (a.height = 432), Nt(a, xt(t.chart, _)));
              let d = await window.highlands.shareChart(
                JSON.stringify(t.chart),
                a.toDataURL('image/png'),
                t.published,
              );
              if (((t.published = d.id), this.save(), d.pending)) {
                O(m('Karta nije poslata. Pokušaj ponovo.', 'Map upload interrupted. Try again.'));
                return;
              }
              O(
                d.agreement
                  ? m('Prihvati Steam uslove za objavu.', 'Accept the Steam terms to finish.')
                  : m('Sačuvano privatno.', 'Saved privately.'),
              );
            } catch {
              O(m('Slanje nije uspjelo.', 'The upload failed.'));
            } finally {
              this.sharing = !1;
            }
          }
          key(t, a) {
            return a.target.matches('input,select')
              ? !1
              : t === 'F5'
                ? (this.command('edit-play', 0), !0)
                : a.ctrlKey && (t === 'KeyZ' || t === 'KeyY')
                  ? (this.command(t === 'KeyY' || a.shiftKey ? 'edit-redo' : 'edit-undo', 0), !0)
                  : !1;
          }
          command(t, a) {
            let d = structuredClone(this.chart),
              i = d.waves[this.wave];
            switch (t) {
              case 'edit-tab':
                this.tab = a;
                break;
              case 'edit-play':
                (this.save(), this.play(xt(this.chart, _)));
                return;
              case 'edit-lane':
                this.lane = a;
                break;
              case 'edit-addroad':
                (Ns(d), (this.lane = d.roads.length - 1));
                break;
              case 'edit-cutroad':
                if (!this.lane) return;
                d.roads.splice(this.lane, 1);
                for (let r of d.waves) r.splice(this.lane, 1);
                this.lane = 0;
                break;
              case 'edit-auto':
                d.plots = null;
                break;
              case 'edit-prev':
                this.wave--;
                break;
              case 'edit-next':
                this.wave++;
                break;
              case 'edit-addwave':
                d.waves.splice(++this.wave, 0, i.slice());
                break;
              case 'edit-cutwave':
                d.waves.splice(this.wave, 1);
                break;
              case 'edit-addunit':
                i[this.lane] += ka[a];
                break;
              case 'edit-delete':
                i[this.lane] = i[this.lane].slice(0, a) + i[this.lane].slice(a + 1);
                break;
              case 'edit-load':
                this.load();
                return;
              case 'edit-export':
                this.export();
                return;
              case 'edit-library':
                this.library();
                return;
              case 'edit-open':
                this.open(a);
                return;
              case 'edit-copy':
                this.add({
                  chart: structuredClone(de.list[a].chart),
                  proved: !1,
                  original: de.list[a].original,
                });
                return;
              case 'edit-new':
                this.add(t0(de.list.length + 1));
                return;
              case 'edit-undo':
              case 'edit-redo': {
                let r = t === 'edit-undo',
                  s = (r ? this.undo : this.redo).pop();
                if (!s) return;
                ((r ? this.redo : this.undo).push(structuredClone(this.row)),
                  (this.row.chart = s.chart),
                  (this.row.proved = s.proved),
                  this.save(),
                  this.show());
                return;
              }
              case 'edit-remove':
                me(
                  m('Ukloni kartu?', 'Remove this map?'),
                  `<p>${ie(de.list[a].chart.name)}</p><div class="p-strip">${U('edit-library', m('Otkaži', 'Cancel'))}${U('edit-confirm:' + a, m('Ukloni', 'Remove'), 'primary')}</div>`,
                  !0,
                );
                return;
              case 'edit-confirm':
                de.list.length > 1 &&
                  (de.list.splice(a, 1), this.open(Math.max(0, de.active - (de.active >= a ? 1 : 0))));
                return;
              case 'edit-sub':
                this.add({ chart: structuredClone(this.subscribed[a]), proved: !1, original: !1 });
                return;
              case 'edit-browse':
                window.highlands?.setWindow('browse');
                return;
              case 'edit-share':
                Te.workshop &&
                  me(
                    'Steam Workshop',
                    `<p>${ie(this.chart.name)}</p><p>${m('Prvo pobijedi na svojoj karti. Karta se šalje kao privatna.', 'Win a playtest on your own map first. It will be uploaded privately.')}</p>
          <p>${m('Slanjem prihvataš uslove usluge Steam Workshop.', 'By submitting this item, you agree to the Steam Workshop terms of service.')}</p>
          <div class="p-strip">${U('edit-terms', m('Uslovi', 'Read terms'), 'small')}${U('edit-upload', G('flag', m('Pošalji privatno', 'Upload privately')), 'primary', '', !this.row.original || !this.row.proved || this.sharing)}</div>`,
                    !0,
                  );
                return;
              case 'edit-upload':
                this.upload();
                return;
              case 'edit-terms':
                window.highlands?.setWindow('terms');
                return;
              default:
                return;
            }
            this.commit(d);
          }
        }));
    });
  Ga();
  function qi(e, t) {
    let a = 0,
      d = () => {
        a ||
          (a = requestAnimationFrame(() => {
            ((a = 0), t.resize(innerWidth, innerHeight));
          }));
      };
    for (let i of e.querySelectorAll('canvas.panorama, canvas.wind'))
      i.addEventListener('contextrestored', d);
    return t;
  }
  ya();
  Ga();
  qa();
  qa();
  za();
  _d();
  ha();
  Qe();
  y();
  var Dr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 831 151" fill="#14242b" fill-rule="evenodd" aria-hidden="true">
  <!-- Separate letterpress cuts with the original game's high-contrast slab serifs. -->
  <path d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  <path transform="translate(113)" d="M0 4H51C91 4 110 24 110 74C110 123 90 146 50 146H0V138L14 134V16L0 12ZM51 16V134C69 134 71 111 71 77C71 33 68 16 51 16Z"/>
  <path transform="translate(229)" d="M0 4H63C91 4 105 17 105 38C105 57 94 66 78 70C99 74 110 84 110 106C110 132 90 146 60 146H0V138L13 134V16L0 12ZM50 16V65H54Q69 65 69 40Q69 16 54 16ZM50 77V134H56C66 134 72 128 72 105C72 84 65 77 54 77Z"/>
  <path transform="translate(346)" d="M0 4H61C94 4 107 20 107 43Q107 70 81 78Q92 82 99 102L109 134L119 138V146H73L56 85H50V134L61 138V146H0V138L13 134V16L0 12ZM50 16V73H54C66 73 70 64 70 43C70 22 65 16 55 16Z"/>
  <path id="cap-a" transform="translate(468)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
  <path transform="translate(592)" d="M0 4H50L92 93V16L76 12V4H120V12L108 16V146H80L28 38V133L44 138V146H0V138L13 133V16L0 12Z"/>
  <path transform="translate(709)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
</svg>
`;
  tt();
  function C0(e, t, a, d) {
    let i = F(1101),
      r = Math.max(t / 1600, a / 1110),
      s = d ? 0.456 : 0.554,
      o = d ? 160 : 0;
    (e.save(), e.translate(-o * r, s * a), e.scale(r, a / 900));
    let n = [
        ['#bba298', '#edc88d', '#9b8777', '#fff0ba'],
        ['#778c91', '#c8b18d', '#74777b', '#ffe0a4'],
        ['#536e73', '#a9a283', '#395767', '#eed39e'],
        ['#435756', '#727454', '#304752', '#e6b06b'],
        ['#20363d', '#374843', '#1c3037', '#787b56'],
      ],
      h = [
        [-8, 44, 72, 61, 81, 54, 32, -26, 21, 11, -2, 101, 46, 74, 36, -2, 80],
        [35, 79, 103, 99, 71, 104, 128, 48, 80, 40, 78, 100, 98, 61, -1, 57, 93],
        [71, 99, 133, 150, 136, 164, 98, 156, 128, 97, 136, 113, 119, 98, 130, 124, 49],
        [146, 153, 170, 157, 180, 209, 205, 175, 158, 203, 211, 160, 165, 201, 154, 137, 121],
        [178, 214, 230, 244, 217, 261, 251, 201, 188, 167, 174, 194, 171, 147, 135, 141, 136],
      ];
    for (let [l, L] of h.entries()) {
      let c = Xe(
        L.map((p, $) => [$ * 100, p]),
        l < 3 ? 53 : 33,
        431 + l,
      );
      if ((ht(e, c, 640, n[l], 221 + l), l >= 2))
        for (let p = 0; p < 135; p++) {
          let $ = i() * 1600;
          ue(e, $, Mt(c, $) + 7, 7 + i() * l * l, n[l][2], i);
        }
      if (l === 3) {
        let p = d ? o + (t * 0.15) / r : 221;
        (e.save(),
          e.translate(p, Mt(c, p)),
          e.scale(1, r / (a / 900)),
          la(e, 0, 5, d ? 0.66 : 0.95, !1),
          e.restore());
      }
    }
    e.restore();
    for (let l = 0; l < 27; l++) {
      let L = i() * t * 0.16;
      ue(
        e,
        L,
        a * (0.93 + i() * 0.06),
        (0.24 - L / t) * a * (0.64 + i() * 0.47),
        '#142833',
        i,
        '#3e4e44',
      );
    }
    ((e.fillStyle = _e(e, a * 0.75, a, ['#11203000', '#111f29e8', '#101a23'])),
      e.fillRect(0, a * 0.75, t, a * 0.25));
  }
  function V0(e, t) {
    let a = F(1776);
    for (let i = 0; i < 18; i++) {
      let r = 102 + a() * Math.max(300, t - 102);
      ue(e, r, 30 + a() * 120, 105 + a() * 225, '#1e323a', a, '#576044');
    }
    let d = ['#1a2931', '#4d4b3d', '#ffc068'];
    for (let i = 0; i < 24; i++)
      Ve(e, -124 + a() * Math.max(460, t), 28 + a() * 38, 42 + a() * 95, 26 + a() * 68, d, a);
    B(e, '#111f29', [
      -380,
      257,
      -342,
      189,
      -280,
      145,
      -300,
      110,
      -222,
      83,
      -242,
      55,
      -179,
      36,
      -139,
      38,
      -61,
      6,
      3,
      -10,
      54,
      -20,
      152,
      8,
      212,
      45,
      t,
      120,
      t,
      580,
      -422,
      580,
    ]);
    for (let i = 0; i < 32; i++) {
      let r = -211 + a() * (t + 220),
        s = Math.min(139, Math.abs(r - 30) * 0.25);
      Ve(e, r, s + a() * 106 + 56, 52 + a() * 159, 31 + a() * 88, ['#0e1b26', '#25343a', '#806543'], a);
    }
    (B(e, T, [-249, 55, -192, 26, -139, 31, -98, 21, -34, 40, -84, 85, -150, 109, -232, 153, -205, 112]),
      B(
        e,
        '#725238',
        [
          -249, 55, -210, 34, -139, 31, -98, 21, -34, 40, -113, 44, -134, 54, -203, 54, -173, 72, -214,
          67, -240, 85,
        ],
      ),
      B(e, '#ffc673', [-252, 53, -207, 31, -164, 35, -86, 24, -39, 36, -112, 35, -140, 43, -218, 41]),
      B(e, '#c17d3d', [-252, 53, -193, 43, -232, 54, -249, 68]));
    for (let i = 0; i < 88; i++) {
      let r = -226 + a() * 116,
        s = 41 + (i % 3) * 3;
      B(e, i % 3 ? '#72432a' : '#d18839', [r, s, r + 1 + a() * 4, s - a() * 16, r + 2, s]);
    }
    for (let i = 0; i < 24; i++) {
      let r = 62 + a() * Math.max(220, t - 75);
      ue(e, r, 105 + a() * 141, 70 + a() * 210, '#101f29', a, i % 3 ? '#384237' : '#75572e');
    }
  }
  var dd = class {
    el;
    wind;
    w = 0;
    h = 0;
    cx = 0;
    cy = 0;
    s = 0;
    small = !1;
    constructor(t) {
      this.el = t;
      let a = F(88);
      this.el.querySelector('.motes').innerHTML = Array.from(
        { length: 32 },
        () =>
          `<i style="left:${a() * 101}%;--n:${2 + a() * 4}px;animation-delay:-${a() * 9}s;animation-duration:${6 + a() * 6}s"></i>`,
      ).join('');
    }
    resize(t, a, d) {
      ((this.w = t), (this.h = a));
      let i = (this.small = t / a <= 1.03),
        r = (this.cx = t * (d ?? (i ? 0.605 : 0.765))),
        s = (this.cy = a * (i ? 0.703 : 0.788)),
        o = (this.s = i ? Math.min((a * 0.412) / 449, t / 425) : Math.min(a / 630, t / 972)),
        n = kt(this.el.querySelector('.panorama'), t, a);
      ((this.wind = kt(this.el.querySelector('.wind'), t, a, 1.7)),
        na(n, t, a, ['#e5b676', '#f8e0af', '#ffe4af', '#ec9754'], 194, 0.42),
        oa(n, r - 43 * o, s - 226 * o, o * 182, '#fff0bd', '#ffcd6377'),
        C0(n, t, a, i),
        n.save(),
        n.translate(r, s),
        n.scale(o, o),
        D(n, T, 6, [0, -307, 0, -451]),
        D(n, '#b97535', 2, [-2, -316, -2, -452]),
        J(n, T, 0.1, -451, 5, 5),
        J(n, '#ef9627', -1, -452, 2, 2),
        ad(n),
        V0(n, (t - r) / o + 10),
        n.restore(),
        this.paint(0));
    }
    paint(t) {
      let { wind: a, w: d, h: i, s: r, cx: s, cy: o, small: n } = this;
      (a.clearRect(0, 0, d, i),
        a.save(),
        a.translate(s, o),
        a.scale(r, r),
        sa(a, 3, -444, n ? 156 : 203, 113, t),
        a.save(),
        a.translate(-153, 38),
        a.scale(-1.61, 1.61),
        ed(
          a,
          {
            time: t,
            distance: 0,
            speed: 0,
            lift: 0,
            vy: 0,
            slope: 0,
            landing: 0,
            dodge: 0,
            attack: 0,
            side: 1,
            hurt: 0,
            guard: 0.05,
          },
          'hero',
        ),
        a.restore(),
        a.restore());
      let h = ((t * 15 + 0.208 * d) % (d * 0.7 + 175)) - 23;
      Wd(a, h, (n ? 0.406 : 0.52) * i - 4 * Math.sin(t * 0.3), I(i / 1250, 0.36, 0.92), t, '#29333b');
    }
  };
  var id = localSoundEffects[0];
  var $a = localSoundEffects[1];
  var ei = localSoundEffects[2];
  var ti = localSoundEffects[3];
  var ai = localSoundEffects[4];
  var di = localSoundEffects[5];
  var rd = localSoundEffects[6];
  var Bt = localSoundEffects[7];
  var ii = localSoundEffects[8];
  var ri = localSoundEffects[9];
  var si = localSoundEffects[10];
  var ni = localSoundEffects[11];
  var Tt = localSoundEffects[12];
  var oi = localSoundEffects[13];
  var li = localSoundEffects[14];
  y();
  var en = 12;
  function tn(e, t) {
    let a = atob(t.slice(t.indexOf(',') + 1)),
      d = e.createBuffer(1, (a.length - 44) / 2, 24e3),
      i = d.getChannelData(0);
    for (let r = 0, s = 44; r < i.length; r++, s += 2) {
      let o = a.charCodeAt(s) | (a.charCodeAt(s + 1) << 8);
      i[r] = ((o << 16) >> 16) / 32768;
    }
    return d;
  }
  var sd = class {
    ctx;
    bus;
    buffers = new Map();
    voices = new Set();
    next = new Map();
    previous = new Map();
    vary = F(2304);
    constructor(t, a) {
      ((this.ctx = t), (this.bus = a));
    }
    release(t, a) {
      (t.gain.gain.setTargetAtTime(0, a, 0.003), t.source.stop(a + 0.016), this.voices.delete(t));
    }
    stop() {
      for (let t of this.voices) this.release(t, this.ctx.currentTime);
      this.next.clear();
    }
    play(t, a, { rate: d = 1, jitter: i = 0, wait: r = 0, pan: s = 0, gap: o = 0 } = {}) {
      let n = this.ctx,
        h = n.currentTime,
        l = typeof t == 'string' ? t : t[0];
      if (!l || a <= 0 || (o && h < (this.next.get(l) ?? 0))) return;
      if (this.voices.size >= en) {
        let P,
          H = a;
        for (let A of this.voices) {
          let b = A.level * I((A.until - h) / 0.12);
          b <= H && ((P = A), (H = b));
        }
        if (!P) return;
        this.release(P, h);
      }
      let L = l;
      if (typeof t != 'string' && t.length > 1) {
        let P = ((this.previous.get(l) ?? -1) + 1 + Math.floor(this.vary() * (t.length - 1))) % t.length;
        (this.previous.set(l, P), (L = t[P]));
      }
      let c = this.buffers.get(L);
      (c || ((c = tn(n, L)), this.buffers.set(L, c)), o && this.next.set(l, h + o));
      let p = n.createBufferSource(),
        $ = n.createGain();
      p.buffer = c;
      let f = I(d * (1 + i * (2 * this.vary() - 1)), 0.42, 2.7);
      if (((p.playbackRate.value = f), ($.gain.value = a), p.connect($), s && n.createStereoPanner)) {
        let P = n.createStereoPanner();
        ((P.pan.value = I(s, -1, 1)), $.connect(P).connect(this.bus));
      } else $.connect(this.bus);
      let M = h + Math.max(0, r),
        u = { source: p, gain: $, level: a, until: M + c.duration / f };
      return (
        this.voices.add(u),
        (p.onended = () => {
          (this.voices.delete(u), p.disconnect(), $.disconnect());
        }),
        p.start(M),
        !0
      );
    }
  };
  var nd = class {
    ctx;
    url;
    gain;
    bus;
    track;
    pauseTimer;
    volume = 0;
    constructor(t, a, d) {
      ((this.ctx = t),
        (this.url = d),
        (this.bus = t.createGain()),
        (this.gain = this.bus.gain),
        (this.gain.value = 0),
        this.bus.connect(a));
    }
    play() {
      if (!(!this.volume || (this.track && !this.track.paused)))
        try {
          if (!this.track) {
            let t = new Audio();
            ((t.loop = !0),
              this.ctx.createMediaElementSource(t).connect(this.bus),
              (t.src = this.url),
              (this.track = t));
          }
          this.track.play().catch(() => {});
        } catch {}
    }
    level(t, a) {
      this.volume = t;
      let d = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(d),
        this.gain.setTargetAtTime(t, d, t ? 0.08 : 0.018),
        window.clearTimeout(this.pauseTimer),
        t
          ? this.play()
          : this.track &&
            !this.track.paused &&
            (a
              ? this.track.pause()
              : (this.pauseTimer = window.setTimeout(() => this.track?.pause(), 115))));
    }
    accent() {
      if (!this.volume) return;
      let t = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(t),
        this.gain.setTargetAtTime(this.volume * 0.38, t, 0.012),
        this.gain.setTargetAtTime(this.volume, t + 0.16, 0.14));
    }
  };
  var br = '1876-melody';
  function an() {
    try {
      return localStorage.getItem(br) !== 'false';
    } catch {
      return !0;
    }
  }
  var od = class {
    enabled;
    effectsVolume = 1;
    musicVolume = 1;
    scene = 'quiet';
    ctx;
    song;
    soundtrack;
    master;
    foley;
    lastCue = -1;
    score = an();
    suspended = !1;
    constructor(t, a) {
      ((this.song = a), (this.enabled = t));
    }
    unlock() {
      if (!(!this.enabled || this.suspended)) {
        if (this.ctx?.state === 'running') {
          this.soundtrack?.play();
          return;
        }
        try {
          if (!this.ctx) {
            let t = new AudioContext({ latencyHint: 'interactive' });
            ((this.ctx = t), (this.master = t.createGain()), (this.master.gain.value = 0.78));
            let a = t.createDynamicsCompressor();
            ((a.threshold.value = -12),
              (a.knee.value = 9),
              (a.attack.value = 0.003),
              (a.release.value = 0.125),
              (a.ratio.value = 6),
              this.master.connect(a).connect(t.destination),
              (this.foley = new sd(t, this.master)),
              (this.soundtrack = new nd(t, this.master, this.song)));
          }
          (this.ctx.state !== 'running' && this.ctx.resume().catch(() => {}), this.level());
        } catch {}
      }
    }
    bed() {
      return !this.score || this.scene === 'quiet' || this.scene === 'end'
        ? 0
        : this.musicVolume * (this.scene === 'menu' ? 0.39 : 0.275);
    }
    level() {
      if (!this.ctx || !this.master) return;
      let t = this.ctx.currentTime,
        a = this.enabled && !this.suspended;
      (a || this.foley?.stop(),
        this.master.gain.setTargetAtTime(a ? 0.78 : 0, t, 0.007),
        this.soundtrack?.level(a ? this.bed() : 0, this.suspended));
    }
    toggleScore() {
      this.score = !this.score;
      try {
        localStorage.setItem(br, JSON.stringify(this.score));
      } catch {}
      this.level();
    }
    set(t) {
      ((t === 'quiet' || t === 'menu' || (this.scene === 'end' && t !== 'end')) &&
        (this.foley?.stop(), (this.lastCue = -1)),
        (this.scene = t),
        this.level());
    }
    sample(t, a, d) {
      this.enabled &&
        !this.suspended &&
        this.ctx &&
        this.effectsVolume > 0 &&
        this.foley?.play(t, a * this.effectsVolume, d) &&
        (this.lastCue = this.ctx.currentTime);
    }
    accent() {
      this.soundtrack?.accent();
    }
    tap() {
      this.ctx &&
        this.ctx.currentTime - this.lastCue > 0.035 &&
        this.sample(li, 0.138, { jitter: 0.063 });
    }
    chime(t = 1, a = 0.21, d = 0) {
      this.sample(oi, a, { rate: t, wait: d });
    }
    flourish(t = !0) {
      (this.accent(),
        this.sample(Bt, 0.35, { rate: t ? 0.89 : 1 }),
        (t ? [1, 1.5, 2] : [1.19, 1, 0.75]).forEach((d, i) =>
          this.chime(d, 0.33 - i * 0.035, 0.04 + i * (t ? 0.103 : 0.153)),
        ));
    }
    finish(t) {
      (this.foley?.stop(),
        this.set('end'),
        this.sample(Tt, 0.41, { rate: t ? 1.02 : 0.79 }),
        this.sample(Bt, 0.4, { rate: t ? 0.89 : 1, wait: 0.015 }),
        (t ? [1, 1.5, 2, 2.24, 2.52, 2] : [1.19, 1, 0.89, 0.75]).forEach((d, i) =>
          this.chime(d, 0.38 - 0.022 * i, 0.05 + i * (t ? 0.126 : 0.212)),
        ),
        this.sample(Bt, 0.28, { rate: t ? 1.333 : 0.667, wait: t ? 0.685 : 0.72 }));
    }
  };
  var dn = [ai, di, ti],
    ld = class extends od {
      signal(t, a, d) {
        switch (t) {
          case 'start':
            (this.accent(), this.sample(ri, 0.34, { rate: 1.19 }));
            break;
          case 'boss':
            (this.accent(),
              this.sample(id, 0.48, { pan: a, rate: 0.7 }),
              this.sample(Tt, 0.34, { wait: 0.16, rate: 0.87 }));
            break;
          case 'order':
            (this.sample(ii, 0.235, { pan: a, rate: 1.1, jitter: 0.05 }),
              d === 55 && this.chime(1.5, 0.22, 0.055));
            break;
          case 'hit':
            this.sample(ei, 0.131, { pan: a, rate: 1.32, jitter: 0.15, gap: 0.116 });
            break;
          case 'swing':
            this.sample(dn, d ? 0.186 : 0.142, { pan: a, jitter: 0.11, gap: 0.14 });
            break;
          case 'boom':
            this.sample(si, 0.31, { pan: a, rate: 1.17, jitter: 0.12, gap: 0.23 });
            break;
          case 'build':
          case 'upgrade':
            (this.sample(rd, 0.32, { rate: 0.83, pan: a, jitter: 0.05 }),
              this.sample(rd, 0.245, { rate: 1.19, pan: a, wait: 0.089 }),
              t === 'upgrade' && (this.chime(1.5, 0.22, 0.156), this.chime(2, 0.2, 0.253)));
            break;
          case 'fall':
            this.sample($a, 0.074, { pan: a, rate: 0.9, jitter: 0.12, gap: 0.285 });
            break;
          case 'sell':
            (this.sample($a, 0.24, { pan: a, rate: 0.81 }),
              this.sample($a, 0.12, { pan: a, rate: 1.13, wait: 0.088 }));
            break;
          case 'ring':
            this.sample(id, 0.18, { pan: a, gap: 0.46, rate: 1.05 });
            break;
          case 'alert':
            (this.accent(),
              this.sample(Bt, 0.36, { rate: 0.68, gap: 0.39 }),
              this.sample(Tt, 0.27, { rate: 0.83, gap: 0.26 }));
            break;
          case 'hurt':
            d && this.sample(Tt, 0.33, { rate: 0.71, gap: 0.26 });
            break;
          case 'revive':
            d && this.chime(2, 0.23);
            break;
          case 'ready':
            this.sample(ni, 0.15, { rate: d ? 1.122 : 1, gap: 0.13 });
            break;
        }
      }
    };
  fa();
  var gr = './audio/track.mp3';
  Pi();
  Fe();
  Wt();
  Jt();
  bt();
  lt();
  y();
  Qe();
  tt();
  function Sa([e, t, a, d, i, r, s]) {
    let o = (n) => n.split(' ').map((h) => '#' + h);
    return { sky: o(e), peak: o(t), field: o(a), pines: o(d), earth: o(i), rock: o(r), grass: o(s) };
  }
  var xn = Sa([
      '82b6b7 f5d58c f6ca77',
      '53747a b9ceb2 2b555e ffd998',
      '5c835e 85a861 b4b45b 85a150 476e4a',
      '142e34 1c463d 52773b a5b555',
      '714027 ab6337 d5914f ecc279 fce697',
      '334644 778474 d5c998',
      '72843d d9c952 ffd580 569045 2b633f',
    ]),
    On = Sa([
      '3e3864 da785a f8bf68',
      '54485f a46751 343b58 f9b578',
      '744637 974632 b8683a a35832 533734',
      '172336 453533 7c603a dd8b41',
      '4a3128 944521 ca7c40 eea96c ffd59b',
      '4c3236 8c5644 d68c61',
      '785137 e68a41 ffce77 9c4f33 564025',
    ]),
    _n = Sa([
      '1d2c47 5b6793 ff9e60',
      '293750 426184 172943 9ac4cc',
      '1e4952 345968 526c66 315558 192e42',
      '071a2a 10283d 15444d 3a665c',
      '19273b 615045 8c6a50 bd9666 f1c77d',
      '17233a 3c4961 77989b',
      '4b7271 6e8c69 d5a963 2a514e 173944',
    ]),
    e1 = Sa([
      '387da1 a0ced5 ffde91',
      '56798c b4bfb5 244060 f8ebcb',
      '39615b 4e7a71 8c9c70 597956 314651',
      '0c2536 163849 285249 68917b',
      '533e32 945636 c48c54 eaba7a ffdf94',
      '2c3949 667585 c6c9b7',
      '526b52 cbc76c f7e8a1 698245 214440',
    ]),
    t1 = Sa([
      '356785 9bc7da f2edc9',
      '6288a0 dce8ea 294966 fbf6da',
      '7b98b2 acc7d8 e8e6dd bccfdb 6e8ca4',
      '162f43 193348 457180 91aeb6',
      '50423e 865638 b28052 daa669 f2cf8a',
      '3b475c 748496 fff5e2',
      '83a4be e8f2f4 fdf6ee 96b3bc 657c95',
    ]);
  function a1(e, t) {
    let a = t.sites.map((d) => ({ ...e.screen(d), r: 67 * e.u }));
    for (let d of t.roads)
      for (let i = 0; i < d.length + 10; i += 10) a.push({ ...e.screen(d.at(i)), r: 50 * e.u });
    return a;
  }
  function d1(e, t) {
    let { width: a, u: d } = e,
      i = a1(e, t),
      r = e.top + 7 * d,
      s = [],
      o = Math.ceil(a / Math.max(4, 7 * d));
    for (let h = 0; h <= o; h++) {
      let l = (h * a) / o,
        L = r + (127 + 53 * Math.sin((h / o) * 17 + t.id * 3) + 29 * Math.sin((h / o) * 33)) * d;
      for (let c of i) L = Math.min(L, c.y - c.r + Math.max(0, Math.abs(c.x - l) - c.r * 0.8) * 0.59);
      s.push(Math.max(r + 8 * d, L));
    }
    return { at: (h) => s[I(Math.round((o * h) / a), 0, o)], horizon: r, line: s };
  }
  function i1(e, t, a, d, i, r) {
    (e.save(),
      e.translate(t, a),
      e.rotate(i),
      e.scale(d, d),
      J(e, '#0a263e73', 0, 4, 38, 6),
      S(e, 'M-42 -8 Q-8 1 42 -9 L31 1Q3 10 -29 3Z', r ? '#453229' : '#733f22', '#192b33', 2),
      S(e, 'M-40 -8Q-5 -15 41 -9Q0 1 -40 -8', '#3e2b25', '#da8940', 2.3));
    for (let s of [-22, -10, 4, 17]) D(e, '#efb654', 2, [s, -10, s + 3, -6]);
    (D(e, '#f2d585', 1.5, [-16, -12, 12, 10, 20, 11]),
      D(e, '#c69254', 2, [3, -7, 20, -21, 28, -23]),
      B(e, '#b7602c', [-6, -6, -5, -17, 4, -19, 9, -6]),
      J(e, '#251b1c', 1, -19, 4.4, 4.2),
      J(e, '#c9351b', 1, -22, 4, 1.9),
      r && (J(e, '#ffcb5866', -25, -12, 8, 8), J(e, '#fff2ab', -25, -12, 3, 3)),
      e.restore());
  }
  function r1(e, t, a, d, i) {
    let { width: r, u: s } = t,
      { at: o, horizon: n, line: h } = d1(t, a),
      l = a.terrain === 2,
      L = a.terrain === 3,
      c = h.flatMap((u, P) => [(r * P) / (h.length - 1), u + (d() - 0.5) * s * 7]),
      p = Xe(
        Array.from({ length: 26 }, (u, P) => [
          (P * r) / 25,
          n - (22 + 18 * Math.cos(P * 1.25) + d() * 27) * s,
        ]),
        16 * s,
        100 + a.id,
      );
    (ht(e, p, n + 2, i.palette.peak, 192 + a.id, 0.75),
      D(e, l ? '#141f2a' : '#625333', 11 * s, c),
      D(e, l ? '#524c45' : '#dfb267', 5 * s, c),
      e.save(),
      e.beginPath(),
      e.moveTo(0, n),
      e.lineTo(r, n));
    for (let u = c.length - 2; u >= 0; u -= 2) e.lineTo(c[u], c[u + 1]);
    (e.closePath(), e.clip());
    let $ = n + 158 * s;
    ((e.fillStyle = _e(
      e,
      n,
      $,
      l
        ? ['#616896', '#193e5e', '#155572', '#233f55']
        : L
          ? ['#fec588', '#748884', '#396979', '#203e57']
          : ['#b9dace', '#5aabb2', '#247888', '#185574'],
    )),
      e.fillRect(0, n, r, $ + 130 * s));
    for (let u = 0; u < 1e3; u++) {
      let P = d() * r,
        H = n + d() * s * 222,
        b =
          Math.abs(P - 0.72 * r) < s * (22 + 49 * d())
            ? l
              ? '#ace6edb8'
              : '#ffef9dac'
            : u % 2
              ? '#ceeeef55'
              : '#0c305d4a';
      J(e, b, P, H, (1 + d() * 11) * s, (0.35 + d() * 0.85) * s);
    }
    (D(e, l ? '#60a9b3' : '#94d3cc', 8 * s, c), D(e, l ? '#91bfcb' : '#d2f0c7', 3 * s, c));
    let f = [],
      M = Array.from({ length: 74 }, () => {
        let u = d() * r;
        return { x: u, y: n + (o(u) - n) * (0.14 + d() * 0.66), d: d() * 6.28, v: 0.7 + d() * 1.1 };
      });
    for (let u = 0; u < 65 && f.length < 3; u++) {
      let P = (0.074 + d() * 0.85) * r,
        H = Math.min(o(P - 37 * s), o(P), o(P + 37 * s)) - n;
      H < 53 * s ||
        f.some((A) => Math.abs(P - A.x) < r * 0.216) ||
        f.push({
          x: P,
          y: n + H * 0.62,
          size: Math.min(0.95, H / (107 * s)) * s,
          angle: (d() - 0.45) * 0.29,
        });
    }
    (e.restore(),
      (i.water = (u, P) => {
        u.save();
        for (let { x: H, y: A, d: b, v: R } of M) {
          let N = b + P * R,
            g = Math.sin(N);
          ((u.globalAlpha = 0.12 + 0.3 * g ** 2),
            J(u, l ? '#b0ebff' : '#fff5cf', H + Math.cos(N) * s * 6, A, (1 + g ** 2 * 8) * s, 0.88 * s));
        }
        u.globalAlpha = 0.9;
        for (let [H, { x: A, y: b, size: R, angle: N }] of f.entries()) {
          let g = P * 1.28 + H * 2;
          i1(
            u,
            A + Math.cos(g * 0.53) * s * 3,
            b + Math.sin(g) * s * 1.4,
            R,
            N + Math.cos(g) * 0.028,
            l,
          );
        }
        u.restore();
      }));
    for (let u = 0; u < 135; u++) {
      let P = d() * r,
        H = o(P);
      if (d() > 0.68) continue;
      let A = (5 + d() * 11) * s;
      for (let b = 0; b < 7; b++) {
        let R = P + s * (b - 3) * 2.3,
          N = (d() - 0.64) * 14 * s,
          g = H - A * (0.5 + d() * 0.95);
        (B(e, l ? (b % 2 ? '#396660' : '#203d45') : b % 2 ? '#a9b847' : '#425934', [
          R - 1.8 * s,
          H + 4 * s,
          R + N,
          g,
          R + 1.8 * s,
          H + 4 * s,
        ]),
          b === 3 && J(e, l ? '#927258' : '#cc853d', R + N, g, 1.22 * s, 3.1 * s, -0.23));
      }
    }
    return (u, P, H) => u.y - H * s > o(u.x) + P * 0.6 * s;
  }
  function s1(e, t, a, d, i) {
    let { width: r, height: s, u: o } = t,
      n = t.top + 32 * o,
      h = a.terrain === 2,
      l = [
        0.78, 0.49, 0.65, 0.26, 0.5, 0.08, 0.29, 0.18, 0.57, 0.38, 0.52, 0.1, 0.46, 0.28, 0.52, 0.6,
        0.29, 0.55, 0.73,
      ],
      L = l.map((M, u) => [(u * r) / (l.length - 1), n * (M + i() * 0.079)]),
      c = Xe(L, 17 * o, a.id + 192);
    ht(e, c, n + 16 * o, d.peak, 47 + a.id, 1.2);
    for (let M = 1; M < L.length - 1; M++) {
      let [u, P] = L[M];
      if (P > n * 0.5) continue;
      let H = (n - P) * 0.64;
      B(e, h ? '#a3cad1aa' : '#fff6dda9', [
        u - H * 0.57,
        P + H * 0.7,
        u - 0.17 * H,
        P + 0.2 * H,
        u,
        P + 2 * o,
        u + 0.57 * H,
        P + H * 0.65,
        u + 0.26 * H,
        P + 0.51 * H,
        u + 0.2 * H,
        P + 0.61 * H,
        u - 0.05 * H,
        P + 0.27 * H,
        u - 0.28 * H,
        P + 0.61 * H,
        u - 0.32 * H,
        P + 0.47 * H,
      ]);
    }
    let $ = Xe(
      Array.from({ length: 24 }, (M, u) => [(u * r) / 23, n + (12 + i() * 14) * o]),
      8 * o,
      a.id + 70,
    )
      .slice()
      .reverse()
      .flat();
    (B(e, d.pines[1], [0, n - o * 11, r, n - o * 11, ...$]),
      B(e, d.pines[0] + '63', [
        0,
        n + 3 * o,
        r,
        n + 3 * o,
        ...$.map((M, u) => (u % 2 ? M + 5 * o : M)),
      ]));
    for (let M = 0; M < 475; M++) {
      let u = i() * r,
        P = n + (i() - 0.4) * 39 * o;
      ue(e, u, P, (15 + i() * 43) * o, d.pines[M % 2], i, d.pines[2]);
    }
    let f = a.weather === 'frost';
    for (let M = 0; M < (f ? 195 : 74); M++) {
      let u = i() * r,
        P = n + i() * (s - n),
        H = (17 + i() * 61) * o;
      B(e, h ? '#bfd6e722' : f ? '#fefbef80' : '#d4eee639', [
        u - H,
        P,
        u - H * 0.6,
        P - H * 0.12,
        u,
        P - H * 0.065,
        u + H * 0.6,
        P - H * 0.23,
        u + H,
        P,
        u + H * 0.36,
        P + H * 0.09,
        u - H * 0.34,
        P + H * 0.15,
      ]);
    }
    return (M, u, P) => M.y - P * o > n - 7 * o;
  }
  function Ds(e) {
    if (e.chapter !== 7 && e.chapter !== 8) return;
    let t = e.chapter === 7,
      a = e.terrain === 2 ? _n : t ? (e.terrain === 3 ? On : xn) : e.weather === 'frost' ? t1 : e1,
      d = {
        palette: a,
        paint: (i, r) => {
          let s = F(2156 + e.id);
          return t ? r1(i, r, e, s, d) : s1(i, r, e, a, s);
        },
      };
    return d;
  }
  ya();
  bt();
  lt();
  Wt();
  Fe();
  Jt();
  fd();
  Ea();
  y();
  var Ed = (e, t = 1) => `<canvas data-post="${e}" data-lv="${t}" width="116" height="114"></canvas>`,
    o1 = {
      line: m('Pješaci', 'Infantry'),
      horse: m('Konjica', 'Cavalry'),
      standard: m('Barjaktari', 'Banners'),
      chief: m('Zapovjednik', 'Commander'),
      guard: m('Garda', 'Guards'),
      scout: m('Izviđači', 'Scouts'),
    },
    l1 = {
      line: 'attack',
      horse: 'dash',
      guard: 'seal',
      standard: 'flag',
      scout: 'jump',
      chief: 'star',
    },
    jd = (e) =>
      ({
        hero: m('Premjesti junaka', 'Move hero'),
        rally: m('Zborno mjesto', 'Rally point'),
        aid: m('Pojačanje', 'Recruits'),
        slide: m('Odron', 'Rockfall'),
      })[e],
    Ci = () => ({ site: -1, order: null, aim: null, preview: null });
  function gd(e, t, a, d, i) {
    return U(e, a + `<span>${d}</span><output></output>` + Me(t), 'o-power', i);
  }
  var kd = class {
    root;
    field;
    pane;
    map;
    art;
    b;
    focus = Ci();
    speed = 1;
    frozen = !1;
    view;
    overSite = -1;
    lastSave = 0;
    lastUI = '';
    lastLane = '';
    zoom = 1;
    camera;
    x = 0;
    y = 0;
    constructor(t, a) {
      ((this.root = t), (this.b = a));
      let d = le[a.config.hero],
        i = a.field;
      ((t.innerHTML = `<div class="o-theatre">
    <div class="o-stage">
      <div class="o-map"><canvas class="terrain"></canvas><canvas class="action"></canvas>
      <div class="o-pads">${i.sites.map((n, h) => `<button aria-label="${m('Gradilište', 'Build site')} ${h + 1}" class="o-pad" data-pad="${h}" data-pc="pad:${h}"></button>`).join('')}</div></div>
      <div class="o-topline">
        ${Ze('pause', 'pause', m('Pauza', 'Pause') + ' · Esc')}
        <div class="o-meters">
          <span>${w('heart')}<b id="o-hp"></b></span>${Ut('<b id="o-gold"></b>')}
          <span>${w('flag')}<b id="o-wave"></b></span>
        </div>
        <div class="o-speeds">${U('freeze', Me('P') + w('pause'), 'small', m('Taktička pauza', 'Tactical pause'))}${U('speed', '1×', 'small', 'F · ' + m('Promijeni brzinu', 'Change speed'))}</div>
      </div>
      <div class="o-message"></div>
      <div class="o-boss" hidden><strong></strong><progress max="1"></progress></div>
      <div class="o-zoom">${U('minus', '−', 'small', '−')}${U('fit', '100%', 'small', m('Prikaži sve', 'Fit map') + ' · 0')}${U('plus', '+', 'small', '+')}</div>
      <div class="o-belt">${gd('hero', 'H', Ta(a.config.hero), d.name, m('Desni klik na put pomjera junaka.', 'Right-click the road to move your hero.'))}
        ${gd('skill', 'Q', w('seal'), E(d.ability), E(d.tip))}
        ${gd('aid', 'W', w('flag'), jd('aid'), m('Tri borca čuvaju put 13 sekundi.', 'Three fighters guard a section of road for 13 seconds.'))}
        ${gd('slide', 'E', w('dash'), jd('slide'), m('Obruši kamenje na okupljene jedinice.', 'Bring rocks down on a group of enemies.'))}
      </div>
    </div>
    <aside class="o-sidebar" data-hints-left>
      <header><div class="p-kicker">${i.id >= _ ? m('Slobodna karta', 'Custom map') : St(a.config.mode)} · ${i.when}</div>
      <h2>${ie(Pe ? i.en : i.name)}</h2><small>${E(Ae[i.weather])}</small></header>
      <div class="o-supply"></div><footer>
      <div class="o-counter"></div>
      ${U('send', '', 'primary o-next', m('Ranim pozivom dobijaš zlato.', 'Call waves early to earn extra gold.'))}
      </footer>
    </aside></div>`),
        (this.field = Z('.o-stage', t)),
        (this.map = Z('.o-map', t)),
        (this.pane = Z('.o-supply', t)),
        (this.art = new bd(this.map, Qa())),
        typeof __DIORAMA__ < 'u' && __DIORAMA__ && 'viewport' in this.art && (this.camera = this.art),
        this.field.addEventListener(
          'wheel',
          (n) => {
            n.preventDefault();
            let h = this.field.getBoundingClientRect();
            this.magnify(this.zoom * (n.deltaY < 0 ? 1.18 : 1 / 1.18), n.clientX - h.x, n.clientY - h.y);
          },
          { passive: !1 },
        ),
        (this.field.oncontextmenu = (n) => {
          if ((n.preventDefault(), this.focus.order || this.focus.site !== -1)) {
            this.cancel();
            return;
          }
          if (!n.target.closest('.o-map')) return;
          let h = this.point(n);
          a.act('hero', h.x, h.y) && this.save();
        }));
      let r = null,
        s = new Map(),
        o = () => {
          let [n, h] = s.values(),
            l = this.field.getBoundingClientRect();
          return {
            x: (n.x + h.x) * 0.5 - l.x,
            y: (n.y + h.y) * 0.5 - l.y,
            d: Math.max(20, Math.hypot(n.x - h.x, n.y - h.y)),
          };
        };
      ((this.field.onpointerdown = (n) => {
        if (
          this.camera &&
          n.pointerType === 'touch' &&
          !this.focus.order &&
          n.target.closest('.o-map') &&
          (s.size > 0 || !n.target.closest('button'))
        ) {
          if ((n.preventDefault(), s.size === 2)) return;
          (s.set(n.pointerId, { x: n.clientX, y: n.clientY }),
            this.field.setPointerCapture(n.pointerId),
            s.size === 1 && this.cancel());
          return;
        }
        if (n.button === 1 && this.zoom > 1) {
          (n.preventDefault(),
            (r = { x: n.clientX, y: n.clientY, id: n.pointerId }),
            this.field.setPointerCapture(n.pointerId),
            this.field.classList.add('o-moving'));
          return;
        }
        if (n.button === 0 && n.target.closest('.o-map') && !n.target.closest('[data-pad]'))
          if (this.focus.order) {
            let l = this.point(n);
            a.act(this.focus.order, l.x, l.y, this.focus.site)
              ? (this.cancel(), this.save())
              : O(m('Odaberi put u dometu.', 'Choose a road in range.'));
          } else this.cancel();
      }),
        (this.field.onlostpointercapture =
          this.field.onpointerup =
          this.field.onpointercancel =
            (n) => {
              (s.delete(n.pointerId),
                r && r.id === n.pointerId && ((r = null), this.field.classList.remove('o-moving')));
            }),
        (this.field.onpointermove = (n) => {
          let h = s.get(n.pointerId);
          if (h) {
            let L = s.size === 2 ? o() : null,
              c = n.clientX - h.x,
              p = n.clientY - h.y;
            if (((h.x = n.clientX), (h.y = n.clientY), L)) {
              let $ = o();
              ((this.x += $.x - L.x),
                (this.y += $.y - L.y),
                this.magnify((this.zoom * $.d) / L.d, $.x, $.y));
            } else this.zoom > 1 && ((this.x += c), (this.y += p), this.shift());
            return;
          }
          if (r && r.id === n.pointerId) {
            ((this.x += n.clientX - r.x),
              (this.y += n.clientY - r.y),
              (r.x = n.clientX),
              (r.y = n.clientY),
              this.shift());
            return;
          }
          this.focus.order && (this.focus.aim = a.tap(this.point(n)));
          let l = n.target.closest('[data-pad]');
          this.overSite = l ? Number(l.dataset.pad) : -1;
        }),
        (this.field.onpointerleave = () => {
          ((this.overSite = -1), (this.focus.aim = null));
        }),
        (this.pane.onpointerover = (n) => {
          let h = n.target.closest('[data-pc^="build:"]');
          if (!h || this.focus.site < 0) return;
          let l = Number(h.dataset.pc.split(':')[1]);
          this.focus.radius = a.radius(l, 1, i.sites[this.focus.site]);
        }),
        this.resize(),
        this.scout(),
        this.draw());
    }
    point(t) {
      let a = this.map.getBoundingClientRect(),
        d = this.camera ? 1 : this.zoom,
        i = this.art.a.world({ x: (t.clientX - a.x) / d, y: (t.clientY - a.y) / d });
      return {
        x: I(i.x, 0, this.b.field.size?.width ?? 1e3),
        y: I(i.y, 0, this.b.field.size?.height ?? 600),
      };
    }
    shift() {
      ((this.x = I(this.x, this.field.clientWidth * (1 - this.zoom), 0)),
        (this.y = I(this.y, this.field.clientHeight * (1 - this.zoom), 0)),
        this.camera
          ? this.camera.viewport(this.zoom, this.x, this.y)
          : (this.map.style.transform = `translate(${this.x}px,${this.y}px) scale(${this.zoom})`),
        (Z('[data-pc="fit"]', this.field).textContent = Math.round(this.zoom * 100) + '%'));
    }
    magnify(t, a = this.field.clientWidth / 2, d = this.field.clientHeight / 2) {
      let i = this.zoom;
      ((this.zoom = I(t, 1, 2.8)),
        (this.x = a - ((a - this.x) * this.zoom) / i),
        (this.y = d - ((d - this.y) * this.zoom) / i),
        this.shift());
    }
    resize() {
      let t = this.field,
        a = t.clientWidth,
        d = t.clientHeight;
      if (!a || !d) return;
      let i = this.b.field,
        r = (this.view = Ds(i));
      if (
        (this.art.resize(
          a,
          d,
          {
            top: Math.max(d * (r ? 0.13 : 0.085), 58),
            bottom: Math.max(d * 0.101, 64),
            left: 0,
            right: 0,
            world: i.size,
          },
          this.b,
          i.terrain,
          1876 + i.id,
          r,
        ),
        !this.camera)
      )
        for (let [s, o] of this.map.querySelectorAll('[data-pad]').entries()) {
          let n = this.art.a.screen(i.sites[s]),
            h = I(72 * this.art.a.u, 30, 148);
          Object.assign(o.style, {
            left: n.x + 'px',
            top: n.y + 'px',
            width: h + 'px',
            height: h + 'px',
          });
        }
      this.shift();
    }
    save() {
      (!this.b.over && this.b.field.id < _ && ga(this.b.config.mode, this.b),
        (this.lastSave = this.b.clock));
    }
    cancel() {
      let t = this.focus.site !== -1 || !!this.focus.order;
      return (
        (this.focus = Ci()),
        (this.overSite = -1),
        this.root.classList.remove('o-aim', 'o-choice'),
        t && ((this.lastUI = ''), this.scout()),
        t
      );
    }
    scout() {
      let t = this.b,
        a = t.upcoming,
        d =
          t.vow !== -1
            ? E(Xt[t.vow].detail)
            : t.config.mode === 'weekly'
              ? m('Nedostupno', 'Unavailable') + ' · ' + E(pe[t.limit].title)
              : m(
                  'Izvidi prilaze. Odaberi znak + da podigneš građevinu.',
                  'Scout the approaches. Select a + to build beside the road.',
                ),
        i = {};
      for (let [, r, s] of a?.groups ?? []) i[r] = (i[r] ?? 0) + s;
      ((this.pane.innerHTML = `<div class="o-orders"><div class="p-kicker">${a ? m('Sljedeći talas', 'Next wave') + '   ' + ke(t.wave + 1) : m('Posljednji talas', 'Final wave')}</div>
      <h3>${a ? wr(t.wave, Pe) : m('Sačuvaj barjak', 'Hold the flag')}</h3>
      ${Object.entries(i)
        .map(([r, s]) => `<div class="o-unit">${w(l1[r])} <span>${o1[r]}</span><b>× ${s}</b></div>`)
        .join('')}
      ${t.field.boss ? `<div class="o-advice"><b>${E(Re[t.field.boss][0])}</b>${E(Re[t.field.boss][1])}</div>` : ''}
      <p>${t.wave && t.vow === -1 && t.config.mode !== 'weekly' ? (this.camera && matchMedia('(pointer:coarse)').matches ? m('Dodirni junaka, pa mjesto na putu. Dodirni kulu da je poboljšaš.', 'Tap the hero button, then a spot on the road. Tap a tower to upgrade it.') : m('Desni klik pomjera junaka. Izaberi kulu za poboljšanja.', 'Right-click to move your hero. Select a tower to upgrade it.')) : d}</p>
      ${v.seal >= 0 && v.seal < 7 ? cd(v.seal) : ''}</div>`),
        (this.lastLane = String(t.wave)));
    }
    choose(t) {
      let a = this.b,
        d = a.bases[t],
        i = a.field.sites[t];
      if (!i) return;
      ((this.focus = {
        ...Ci(),
        site: t,
        radius: a.radius(d?.variant ?? 0, d?.level ?? 1, i, d?.fork ?? -1),
      }),
        this.root.classList.remove('o-aim'),
        this.root.classList.add('o-choice'));
      let r, s;
      if (!d)
        ((r = m('Gradnja', 'Construction')),
          (s = `<div class="o-market">${pe
            .map((o, n) => {
              let h = a.cost(n);
              return `<div ${we(E(o.description).replace('Tap', 'Click').replace('Dodirni', 'Klikni'))}>
          ${U('build:' + n, Me(String(n + 1)) + Ed(n) + '<b>' + E(o.title) + '</b>' + (a.limited(n) ? w('lock') : Ut(h)), 'o-product', '', a.limited(n) || h > a.cash)}</div>`;
            })
            .join('')}</div>`));
      else {
        let o = d.variant,
          n = pe[o],
          h = a.cost(o, d.level);
        r = E(d.level === 3 ? n.forks[d.fork].name : n.title) + ' ' + ['I', 'II', 'III'][d.level - 1];
        let l = d.level === 3 ? E(n.forks[d.fork].tip) : E(n.role),
          L = (c, p, $) =>
            U(
              'raise:' + c,
              `<b>${Me(String(c + 1))} ${p}</b><small>${$}</small>${Ut(h)}`,
              'o-upgrade',
              '',
              h > a.cash,
            );
        s = `<div class="o-fort">${Ed(o, d.level)}<b>${l}</b>
        <small>${m('Domet', 'Range')} ${Math.round(this.focus.radius)}  ·  ${m('Pogoci', 'Hits')} ${d.hits}</small>
        ${d.level === 1 ? L(0, m('Poboljšaj', 'Improve'), E(n.role)) : d.level === 2 ? (a.levelCap === 2 ? E(Xt[a.vow].detail) : n.forks.map((c, p) => L(p, E(c.name), E(c.tip))).join('')) : ''}
        ${[0, 2, 4].includes(o) ? U('target', Me('T') + G('target', d.priority === 'first' ? m('Prvi', 'First') : m('Najjači', 'Strongest')), 'small') : o === 1 ? U('rally', Me('R') + jd('rally'), 'small') : ''}
        ${U('sell', Me('X') + m('Prodaj', 'Sell') + ' ' + Ut(a.refund(d)), 'small')}</div>`;
      }
      ((this.pane.innerHTML = `<div class="o-buytitle"><b>${r}</b>${Ze('cancel', 'close', 'Esc')}</div>${s}`),
        wt(this.pane),
        (this.pane.scrollTop = 0),
        (this.lastUI = ''));
    }
    command(t, a) {
      let d = this.b,
        i = this.focus.site;
      switch (t) {
        case 'cancel':
          this.cancel();
          break;
        case 'pad':
          i === a ? this.cancel() : this.choose(a);
          break;
        case 'speed':
          ((this.speed = (this.speed % 3) + 1),
            (Z('[data-pc="speed"]', this.field).textContent = this.speed + '×'));
          break;
        case 'freeze':
          ((this.frozen = !this.frozen),
            Z('[data-pc="freeze"]', this.field).classList.toggle('chosen', this.frozen));
          break;
        case 'plus':
          this.magnify(this.zoom * 1.24);
          break;
        case 'minus':
          this.magnify(this.zoom / 1.24);
          break;
        case 'fit':
          this.magnify(1);
          break;
        case 'aid':
        case 'slide':
        case 'rally':
        case 'hero': {
          let r = this.focus.order === t;
          (this.cancel(),
            r ||
              ((this.focus.order = t),
              t === 'rally' && (this.focus.site = i),
              this.root.classList.add('o-aim')));
          break;
        }
        case 'send':
          if (!d.wave && !d.bases.some(Boolean))
            return O(m('Prvo podigni kulu.', 'Build a tower first.'));
          d.act('send') &&
            ((this.frozen = !1),
            Z('[data-pc="freeze"]', this.field).classList.remove('chosen'),
            this.cancel(),
            this.save());
          break;
        case 'build':
        case 'raise':
        case 'sell':
        case 'target':
        case 'skill':
          d.act(t === 'build' ? 'place' : t === 'sell' ? 'remove' : t, i, a) &&
            (t === 'target' ? this.choose(i) : this.cancel(), this.save());
          break;
      }
      this.lastUI = '';
    }
    input(t) {
      let a = this.focus.site,
        d = this.focus.order;
      if (t === 'BracketLeft' || t === 'BracketRight') {
        let s = this.b.bases.length,
          o =
            a === -1 ? (t === 'BracketLeft' ? s - 1 : 0) : (a + (t === 'BracketLeft' ? -1 : 1) + s) % s;
        return (this.magnify(1), this.choose(o), !0);
      }
      let i = {
        KeyH: 'hero',
        KeyQ: 'skill',
        KeyW: 'aid',
        KeyE: 'slide',
        KeyP: 'freeze',
        KeyF: 'speed',
        Space: 'send',
        KeyT: 'target',
        KeyR: 'rally',
        KeyX: 'sell',
        Equal: 'plus',
        Minus: 'minus',
        Digit0: 'fit',
        KeyU: 'raise:0',
      }[t];
      if (
        (!d &&
          a >= 0 &&
          /^Digit[1-8]$/.test(t) &&
          (i = (this.b.bases[a] ? 'raise:' : 'build:') + (Number(t.slice(-1)) - 1)),
        !i)
      )
        return !1;
      let r = this.root.querySelector('[data-pc="' + i + '"]');
      return (r && !r.disabled && r.click(), !0);
    }
    info() {
      let t = this.b,
        a = t.hero,
        d = this.focus.order;
      ((Z('#o-hp').textContent = String(t.hp)),
        (Z('#o-gold').textContent = String(t.cash)),
        (Z('#o-wave').textContent = String(t.wave) + (t.endless ? '' : ' / ' + t.field.waves.length)));
      for (let [n, h] of ['hero', 'skill', 'aid', 'slide'].entries()) {
        let l = [a.hp <= 0 ? a.ready - t.time : 0, t.skill, t.powers.aid, t.powers.slide][n],
          L = Z('[data-pc="' + h + '"]', this.field);
        ((L.disabled =
          (n === 2 && t.restricted('aid')) ||
          (n === 3 && t.restricted('slide')) ||
          l > 0.01 ||
          (n <= 1 && a.hp <= 0) ||
          (n > 0 && !t.wave)),
          L.classList.toggle('chosen', d === h),
          (Z('output', L).textContent = l > 0.01 ? Math.ceil(l) + 's' : ''));
      }
      let i = d
          ? jd(d) + ' · ' + m('Odaberi put', 'Select a road')
          : this.frozen || this.focus.site >= 0
            ? m('Taktička pauza', 'Tactical pause')
            : t.wave
              ? ''
              : t.bases.some(Boolean)
                ? m('Pozovi prvi talas', 'Call the first wave') + '  ·  ' + Et('Space')
                : m('Klikni + za gradnju', 'Click + to build'),
        r = Z('.o-message', this.field);
      ((r.hidden = !i), (r.textContent = i));
      let s = Z('.o-boss', this.field);
      ((s.hidden = !t.boss || !!i),
        t.boss && (Z('strong', s).textContent = E(Re[t.field.boss ?? 'ram'][0])),
        this.lastLane !== String(t.wave) && !this.root.classList.contains('o-choice') && this.scout());
      let o = Z('[data-pc="send"]', this.root);
      ((o.disabled = !t.available),
        (o.innerHTML =
          Me('Space') +
          (t.available
            ? t.wave
              ? m('Talas', 'Wave') + ' +' + t.reward
              : m('Kreni', 'Start wave')
            : t.last
              ? m('Posljednji', 'Final wave')
              : Math.ceil(t.countdown) + 's')),
        (Z('.o-counter', this.root).innerHTML =
          w('clock') +
          ' ' +
          ba(t.time) +
          ' <span>' +
          m('Bodovi', 'Score') +
          '  ' +
          t.score +
          '</span>'));
    }
    draw() {
      let t = this.b,
        a = [t.cash, t.hp, t.wave, t.score, Math.floor(t.time * 4), t.mode, t.available, !!t.boss].join(
          '.',
        );
      (this.lastUI !== a && (this.info(), (this.lastUI = a)),
        t.boss && (Z('.o-boss progress').value = t.boss.hp / t.boss.max));
      let d = this.focus;
      if (this.overSite >= 0 && d.site < 0 && !d.order) {
        let i = t.bases[this.overSite];
        d = {
          ...d,
          site: this.overSite,
          radius: t.radius(i?.variant ?? 0, i?.level ?? 1, t.field.sites[this.overSite], i?.fork ?? -1),
        };
      }
      ((this.art.reduced = Qa()),
        this.art.paint(t, d),
        this.view?.water?.(this.art.ctx, this.art.reduced ? 0 : t.time));
    }
    advance(t) {
      if (!this.frozen && (this.focus.site < 0 || this.focus.order)) {
        let a = this.b.frame(t * this.speed * (this.focus.order ? 0.35 : 1), this.art.beforeStep);
        (this.art.beforeStep && (this.art.fraction = a),
          this.b.clock - this.lastSave > 360 && this.save());
      }
      this.draw();
    }
  };
  Ea();
  bt();
  ha();
  lt();
  Jt();
  Fe();
  fd();
  Wt();
  Fe();
  y();
  Qe();
  tt();
  var Qs = [
      [
        [13, 72],
        [25, 44],
        [43, 61],
        [59, 35],
        [74, 56],
        [87, 30],
      ],
      [
        [15, 36],
        [29, 69],
        [47, 48],
        [61, 70],
        [72, 37],
        [88, 56],
      ],
      [
        [13, 64],
        [26, 25],
        [42, 54],
        [56, 73],
        [71, 42],
        [87, 65],
      ],
      [
        [12, 43],
        [29, 71],
        [41, 34],
        [57, 62],
        [71, 25],
        [86, 53],
      ],
      [
        [11, 70],
        [25, 46],
        [41, 64],
        [54, 32],
        [73, 60],
        [87, 25],
      ],
    ],
    Vi = (e, t) =>
      t
        ? [
            [17, 66],
            [50, 37],
            [82, 60],
          ]
        : Qs[e % Qs.length];
  function h1(e, t, a, d, i) {
    (e.save(),
      e.translate(t, a),
      e.scale(d, d),
      e.rotate(i),
      B(e, '#977549', [-47, 16, -14, -9, 0, -51, 14, -27, 35, 6, 50, 16]),
      B(e, '#bb985d', [-38, 10, 0, -51, 8, -18, 1, -6, -27, 13]),
      B(e, '#fbdf9c', [-47, 16, -14, -12, 0, -51, -5, -15, -3, -4, -19, -3]),
      B(e, '#fff0bb', [-15, -11, 0, -51, 20, -18, 3, -27, 1, -15, -3, -25]));
    for (let r = 1; r <= 6; r++) D(e, '#5c4926a6', 1.5, [r * 3 - 4, r * 8 - 49, r * 4 + 9, r * 6 - 25]);
    (D(e, '#624d37', 1.5, [-48, 16, -15, -13, 0, -51, 12, -35, 40, 10]), e.restore());
  }
  function As(e, t, a) {
    let d = e.getContext('2d'),
      i = F(21314 + t),
      r = (e.width = 1360),
      s = (e.height = 884);
    d.lineCap = d.lineJoin = 'round';
    let o = d.createRadialGradient(680, 408, 70, 580, 480, 930);
    (o.addColorStop(0, '#f6db9f'),
      o.addColorStop(0.67, '#ddba7f'),
      o.addColorStop(1, '#a27345'),
      (d.fillStyle = o),
      d.fillRect(0, 0, r, s));
    for (let $ = 0; $ < 7; $++) {
      let f = i() * r,
        M = i() * s,
        u = 2 + ~~(i() * 5);
      for (let P = 1; P < 32; P++) {
        d.beginPath();
        for (let H = 0; H <= 201; H++) {
          let A = (H / 200) * Math.PI * 2,
            b = 10 * P * (1 + Math.sin(A * u) * 0.091 + Math.sin(A * 13) * 0.045);
          d.lineTo(f + b * Math.cos(A), M + 0.68 * b * Math.sin(A));
        }
        ((d.strokeStyle = '#7d542521'), (d.lineWidth = 1.1), d.stroke());
      }
    }
    let n = new Path2D('M584 -100 C379 80 791 139 611 325 S749 583 510 652 Q432 722 566 1000');
    for (let [$, f] of [
      [52, '#795c3b6a'],
      [46, '#f7da9a'],
      [37, '#54878a'],
      [31, '#81aca0'],
      [3, '#d8e6bf'],
    ])
      ((d.lineWidth = $), (d.strokeStyle = f), d.stroke(n));
    if (t === 7)
      for (let $ = 0; $ < 42; $++)
        J(d, '#588b88', 315 + $ * 19, 828 + Math.cos($ * 0.3) * 44, 138, 101, 0.2);
    for (let $ = 0; $ < 8500; $++) J(d, '#43281516', i() * r, i() * s, i() * 3.4 + 0.3, i() * 1.4 + 0.2);
    let h = Vi(t, a).map(([$, f]) => [($ * r) / 100, (f * s) / 100]),
      l = ($, f, M) => h.every(([u, P]) => Math.hypot($ - u, f - P) > M);
    for (let $ = 0; $ < 6; $++) {
      let f = i() * r,
        M = i() * s;
      for (let u = 0; u < 20; u++) {
        let P = f + i() * 340 - 150,
          H = M + i() * 170 - 90;
        l(P, H, 122) && ue(d, P, H, 14 + i() * 47, '#3e583dc9', i, '#819052');
      }
    }
    for (let $ = 0; $ < 4; $++)
      for (let f = 0; f < 16; f++) {
        let M = $ % 2 === 0 ? f * 61 : 730 + f * 51,
          P = ($ < 2 ? ($ ? 138 : 76) : 800 + $ * 9) + Math.cos(f * 0.7 + t) * 45 + i() * 45;
        l(M, P, 138) && h1(d, M, P, (0.5 + i() * 0.85) * (t === 8 ? 1.44 : 1), i() * 0.4 - 0.2);
      }
    (d.save(), (d.globalAlpha = 0.83), la(d, 260, 255, 0.74, !1), d.restore());
    let L = new Path2D();
    L.moveTo(...h[0]);
    for (let $ = 1; $ < h.length; $++) {
      let [f, M] = h[$],
        [u, P] = h[$ - 1];
      L.bezierCurveTo(u + 111, P - 4, f - 119, M + 9, f, M);
    }
    for (let [$, f] of [
      [22, '#a07342'],
      [17, '#fee6aa'],
      [6, '#93321e'],
    ])
      ((d.lineWidth = $), (d.strokeStyle = f), $ === 6 && d.setLineDash([10, 14]), d.stroke(L));
    d.setLineDash([]);
    let [c, p] = h.at(-1);
    (d.save(),
      d.translate(c + 37, p - 38),
      d.scale(0.39, 0.39),
      ad(d),
      d.restore(),
      d.save(),
      d.translate(115, 130));
    for (let $ = 0; $ < 16; $++) {
      let f = $ % 4 ? ($ % 2 ? 31 : 46) : 70;
      (d.rotate(Math.PI / 8),
        B(d, '#61452b', [-8, 0, 0, -f, 8, 0]),
        B(d, '#ffe8aa', [0, 0, 0, 1 - f, 6, 0]));
    }
    (J(d, '#842d20', 0, 0, 7, 7), d.restore());
    for (let $ of [12, 18, 25])
      ((d.lineWidth = $ === 18 ? 3 : 1),
        (d.strokeStyle = '#4e331aa2'),
        d.strokeRect($, $, r - $ * 2, s - $ * 2));
  }
  var Rs = (e) => Le[e].end - Le[e].start === 2,
    Ss = (e) => Vi(e, Rs(e)),
    Is = (e, t) => As(e, t, Rs(t));
  Ea();
  hr();
  var qt = (e) => pd(e, Pe),
    Zd = (e) =>
      `<span class="o-stars">${[0, 1, 2].map((t) => `<i class="${e > t ? 'bright' : ''}">${w('star')}</i>`).join('')}</span>`,
    m1 =
      '<svg viewBox="0 0 32 32" class="icon" stroke="currentColor" fill="none" stroke-width="2.5"><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="11"/><path d="M16 1V6M16 26V31M1 16H6M26 16H31M5 5L9 9M23 23L27 27M5 27L9 23M23 9L27 5" stroke-width="4"/></svg>';
  function js() {
    let e = Rt()[0],
      t = e ? m('Nastavi', 'Continue') : m('Pohod', 'Campaign'),
      a = e ? 'resume:' + e.save.config.mode : 'campaign';
    return `<div class="o-cover-shade"></div><div class="o-print">
    <div class="o-arms">${Lr}</div><h1 aria-label="Odbrana">${Dr}</h1>
    <div class="o-year">${m('Crna Gora', 'Montenegro')}  <em>✦</em> 1876</div>
    
    </div>
    <nav class="o-play">
    <button class="primary" data-pc="${a}">${mr()}<span>${w('play')} ${t}</span></button>
    ${e ? `<small>${St(e.save.config.mode)} · ${qt(e.save.config.id)}</small>` : ''}
    <div class="o-paths">${e ? U('campaign', G('map', m('Pohod', 'Campaign')), 'p-text') : ''}
    ${U('company', G('flag', m('Družina', 'Company')), 'p-text')}
    ${U('weekly', G('clock', m('Izazov', 'Weekly')), 'p-text') + U('editor', G('map', m('Kartograf', 'Map editor')), 'p-text')}
    </div>
    </nav>
    <div class="o-tools">${ji()}${Ze('screen', 'fullscreen', m('Cijeli ekran', 'Fullscreen') + ' · F11')}
    <button class="p-tool" data-pc="settings" aria-label="${m('Podešavanja', 'Settings')}"${we(m('Podešavanja', 'Settings'))}>${m1}</button></div>
    <div class="o-homefoot"><div class="p-strip">${U('achievements', G('seal', m('Odlikovanja', 'Achievements') + '  ' + Ei()), 'p-text small') + U('help', G('book', m('Priručnik', 'Field guide')), 'p-text small', 'F1')}
    ${Rt().length > 1 ? U('saves', G('restart', m('Snimci', 'Saves')), 'p-text small') : ''}</div>
    <div class="p-strip"><small>${gi()} &nbsp; · &nbsp; v1.1.0</small>${Ra()}</div></div>`;
  }
  function $1(e, t = 'home') {
    return `<header class="o-ribbon">${Ze(t, 'prev', m('Nazad', 'Back') + ' · Esc')}<div class="p-kicker">${e}</div><i></i><span class="o-total">${w('star')} ${Rd()} / ${_ * 3}</span>${U('company', Ta(v.hero) + ' ' + le[v.hero].name + (ut() ? ` <sup>+${ut()}</sup>` : ''), 'small')}${Ze('help', 'book', m('Vodič', 'Guide') + ' · F1')}</header>`;
  }
  function gs(e, t) {
    let a = Le[e],
      d = oe[t],
      i = !rt(t),
      r = $e[t],
      s = r.stars > 0,
      o = Le.map(
        (
          h,
          l,
        ) => `<button class="o-tab ${e === l ? 'current' : ''}" data-pc="region:${l}" ${e === l ? '' : we(E(h.note))}>
   <small>${ft(l).sealed ? '✦' : ft(l).cleared ? '✓' : ke(l + 1)}</small><b>${E(h.name)}</b></button>`,
      ).join(''),
      n = Ss(e)
        .map(([h, l], L) => {
          let c = L + a.start,
            p = rt(c);
          return `<button class="o-marker ${t === c ? 'selected' : ''} ${$e[c].stars ? 'won' : ''} ${p ? '' : 'unopened'}" style="left:${h}%;top:${l}%" data-pc="pick:${c}" aria-label="${qt(c)}" aria-pressed="${t === c}">
     <i>${p ? L + 1 : w('lock')}</i><span>${qt(c)}</span>${$e[c].stars ? Zd($e[c].stars) : ''}</button>`;
        })
        .join('');
    return (
      $1(m('Karta pohoda', 'Campaign atlas')) +
      `<div class="o-page">
    ${`<div role="navigation" class="o-regions">${o}</div>`}
    <section class="o-atlas">
      <div class="o-paper-area">
        <div class="o-papertitle"><h2>${E(a.name)}</h2><em>✦</em><b>${a.year}</b></div>
        <div class="o-paper"><canvas id="o-atlas"></canvas>${n}</div>
        <p>${E(a.note)}</p>
      </div>
      <div class="o-dispatch">
        <div class="o-caption"><span class="p-kicker">${m('Bitka', 'Battle')} ${ke(t - a.start + 1)} / ${ke(a.end - a.start + 1)}</span>${Zd(r.stars)}</div>
        <h2>${qt(t)}</h2>
        <canvas width="700" height="334" data-road="${t}"></canvas>
        <div class="o-facts">${Ut(d.money + v.perks.coins * 25)}<b>${w('flag')} ${d.waves.length} ${m('talasa', 'waves')}</b><b>${w('map')} ${d.sites.length} ${m('mjesta', 'sites')}</b></div>
        <p>${E(Ae[d.weather])}</p>
        ${d.boss ? `<div class="o-danger">${w('attack')}<span><b>${E(Re[d.boss][0])}</b> · ${E(Re[d.boss][1])}</span></div>` : ''}
        <div class="o-dispatch-actions">
        ${s ? `<div class="p-strip">${U('launch:valor', G('seal', m('Zavjet', 'Vow')) + (r.vow ? ' ✓' : ''), 'small', E(Xt[$d(t)].detail))}${U('launch:endless', G('clock', m('Straža', 'Endless')) + (r.watch ? ' · ' + r.watch : ''), 'small')}</div>` : ''}
        ${i ? `<div class="o-locked">${w('lock')} ${m('Prvo pobijedi', 'First clear')} · ${qt(t - 1)}</div>` : U('launch:story', G('play', s ? m('Ponovi bitku', 'Replay battle') : m('Odbrani put', 'Defend the pass')) + Me('↵'), 'primary')}
        </div>
      </div>
    </section></div>`
    );
  }
  function Xi(e, t) {
    let a = Z('#o-atlas', e);
    a && Is(a, t);
    for (let d of e.querySelectorAll('[data-road]')) Nt(d, oe[+d.dataset.road]);
    wt(e);
  }
  function Es(e) {
    return `<header class="o-ribbon">${Ze(e, 'prev', m('Nazad', 'Back'))}<div class="p-kicker">${m('Družina', 'Company')}</div><i></i>${m('Pobjede', 'Victories')}  ${Ia()}  /  ${_}</header>
    <div class="o-guild">
      <div class="o-heroes">${le
        .map((t, a) => {
          let d = zt(a);
          return U(
            'lead:' + a,
            Ta(a) +
              `<div><h3>${t.name}</h3><small>${E(t.from)}</small></div>
        <div class="o-ability"><b>${E(t.ability)}  ·  ${t.wait}s</b>${d ? E(t.tip) : m('Pobjede', 'Wins') + ' · ' + t.unlock}</div>` +
              w(d ? (v.hero === a ? 'check' : 'next') : 'lock'),
            'o-hero ' + (v.hero === a ? 'chosen' : ''),
            '',
            !d,
          );
        })
        .join('')}</div>
      <div class="o-skill"><h3>${m('Cehovi', 'Guilds')}</h3>
      ${Pd.map((t, a) => U('guild:' + a, w(v.school === a ? 'check' : 'seal') + `<span><b>${E(t.name)}</b><small>${E(t.tip)}</small></span>`, 'o-group ' + (v.school === a ? 'chosen' : ''))).join('')}
      <div class="o-caption"><h3>${m('Vještine', 'Talents')} · ${ut()}</h3>${U('reset', G('restart', m('Vrati poene', 'Refund')), 'p-text small')}</div>
      ${Yt.map((t, a) => `<div class="o-talent"><b>${E(t.name)}<small>${E(t.info)}</small></b><span>${'◆'.repeat(v.perks[t.id])}<i>${'◇'.repeat(3 - v.perks[t.id])}</i></span>${U('assign:' + a, '+', 'small', '', ut() === 0 || v.perks[t.id] >= 3)}</div>`).join('')}
      <p class="p-sub">${m('Poen za svake dvije zvijezde. Najviše osam poena.', 'One point for every two stars, up to eight points.')}</p>
      </div>
      <div class="o-guild-bottom"><div class="o-seals">${Le.map((t, a) => `<button data-pc="crest:${a}" class="${v.seal === a ? 'worn' : ''}" aria-label="${E(t.name)}" ${we(E(t.name))} ${ft(a).sealed ? '' : 'disabled'}>${cd(a % 7)}</button>`).join('')}</div>
      ${U('campaign', G('map', m('Na kartu', 'Campaign atlas')), 'primary')}</div>
    </div>`;
  }
  function ks() {
    let e = [
      [
        'H · ' + m('Desni klik', 'Right click'),
        m('Pošalji junaka na put.', 'Send the hero to a point on the road.'),
      ],
      [
        '1 – 8',
        m(
          'Odaberi + pa broj. Pređi mišem preko ponude za domet.',
          'Select a + then a building. Hover a choice to see its range.',
        ),
      ],
      ['[   ]', m('Prethodno ili sljedeće gradilište.', 'Select the previous or next site.')],
      ['Q · W · E', m('Moć junaka, pojačanje, odron.', 'Hero ability, recruits, rockfall.')],
      ['U · 1 / 2', m('Unaprijedi i izaberi posljednju granu.', 'Upgrade, then choose a final branch.')],
      ['T · R · X', m('Cilj, zborno mjesto, prodaja.', 'Target priority, rally point, sell.')],
      [
        'Space · F · P',
        m(
          'Pozovi talas, promijeni brzinu, zaustavi vrijeme.',
          'Call a wave, change speed, freeze time.',
        ),
      ],
      [
        m('Točkić', 'Mouse wheel') + ' · 0',
        m(
          'Zumiraj, povuci srednjim tasterom, vrati prikaz.',
          'Zoom, drag with the middle button to pan, reset view with 0.',
        ),
      ],
      ['Esc · F11', m('Odustani ili pauziraj. Cijeli ekran.', 'Cancel or pause. Toggle fullscreen.')],
    ];
    return `<p>${m('Sačuvaj barjak do kraja. Za drugu zvijezdu treba ti 14 srca, za treću svih 20. Pozovi sljedeći talas ranije za više zlata.', 'Keep the flag standing. Finish with 14 hearts for a second star or all 20 for three. Call waves early for extra gold.')}</p>
    <div class="o-bindings">${e.map(([t, a]) => `<div>${Me(t)}<span>${a}</span></div>`).join('')}</div>
    <div class="o-manual">${pe.map((t, a) => `<article>${Ed(a)}<div><b>${E(t.title)}</b><p>${E(t.description).replace('Tap', 'Click').replace('Dodirni', 'Klikni')}</p></div></article>`).join('')}</div>`;
  }
  function Zs() {
    let e = mt(),
      t = ua(e);
    return `<div class="o-week"><canvas width="740" height="330" data-road="${t.id}"></canvas>
    <h3>${qt(t.id)} · ${le[t.hero].name}</h3>
    <p>${m('Svake sedmice drugi put. Za sve igrače jednaka družina.', 'A new road every week. Everyone commands the same company.')}</p>
    <p>${m('Bez građevine', 'Unavailable')} · ${E(pe[t.banned].title)}</p>
    <p>${m('Lični rekord', 'Personal best')} · ${v.week === e ? v.high : 0}</p>
    ${U('launch:weekly', G('play', m('Počni', 'Start')), 'primary')}</div>`;
  }
  function Cs(e) {
    return e + 1 < _ && !Sd(e + 1)
      ? U('following', G('next', m('Sljedeća bitka', 'Next battle')), 'primary')
      : '';
  }
  var Ni = typeof __DIORAMA__ < 'u' && __DIORAMA__,
    Wi = Ni ? 'odbrana-3d-return' : 'o-return',
    n0 = Z('#app');
  $r();
  n0.innerHTML =
    '<section id="cover"><canvas class="panorama"></canvas><canvas class="wind"></canvas><div class="motes"></div></section><section id="o-pages"></section><section id="o-battle" hidden></section><div class="grain"></div>';
  var Xa = Z('#cover'),
    It = Z('#o-pages'),
    Ca = Z('#o-battle'),
    gt = new ld(!0, gr),
    Va = qi(Xa, new dd(Xa));
  document.documentElement.lang = Pe ? 'en' : 'cnr-Latn';
  var re = 'home',
    yi = 'home',
    Ue = Id(),
    va = oe[Ue].chapter,
    ye = null,
    Y = null,
    i0 = 0,
    Fa = performance.now(),
    r0 = 0,
    T1 = (e) => e === 'editor' || e === 'campaign' || e === 'company',
    Xd = (e) => ie(pd(e, Pe)),
    jt = () => Y && Y.b.field.id >= _,
    s0 = (e, t, a) => {
      if (!Y || e === 'end') return;
      let { art: d, b: i } = Y;
      (e === 'start' && i.wave === 1 && (d.effects = []),
        d.event(e, t, a, i.time),
        gt.signal(e, (d.a.screen(t).x / d.a.width - 0.5) * 0.9, a));
    };
  function ce(e) {
    if (
      (Ee(),
      Y &&
        e !== 'battle' &&
        (Y.save(), (Y = null), Ca.replaceChildren(), (Ca.className = ''), (oe.length = _)),
      (re = e),
      (n0.dataset.page = re),
      (It.hidden = e === 'battle'),
      (Ca.hidden = !It.hidden),
      (Xa.hidden = e === 'battle' || e === 'editor'),
      It.hidden || gt.set('menu'),
      It.classList.toggle('o-shade', T1(e)),
      e === 'editor')
    ) {
      ye?.show();
      return;
    }
    ((It.innerHTML =
      e === 'home' ? js() : e === 'campaign' ? gs(va, Ue) : e === 'company' ? Es(yi) : ''),
      e === 'campaign' && Xi(It, va),
      !Xa.hidden && (Va.w !== innerWidth || Va.h !== innerHeight) && Va.resize(innerWidth, innerHeight));
  }
  async function H1() {
    if (!ye) {
      let { Editor: e } = await Promise.resolve().then(() => (d0(), a0));
      ye = new e(It, (t) => {
        ((oe[_] = t), Ya('story', void 0, t));
      });
    }
    ye && ce('editor');
  }
  function ea(e) {
    e >= 0 && e < _ && ((Ue = e), (va = oe[e].chapter), ce('campaign'));
  }
  function D1(e) {
    let t = Le[e];
    if (!t) return;
    let a = $e.findIndex((d, i) => i >= t.start && i <= t.end && !d.stars);
    ea(a === -1 ? t.start : a);
  }
  function Ya(e, t, a) {
    let d = a ? _ : t ? t.config.id : e === 'weekly' ? Pa(mt()).id : Ue;
    if (!a && !Zi(d, e)) return;
    let i;
    try {
      if (((i = t ? pa.resume(t, s0) : new pa(Js(d, e), s0)), i.over)) throw Error('completed');
    } catch {
      return (
        t && ga(e, null),
        Ee(),
        O(m('Snimak se ne može otvoriti.', 'That save could not be restored.'))
      );
    }
    (a || ((Ue = d), (va = oe[d].chapter)),
      (Y = null),
      ce('battle'),
      (Ca.className = ''),
      (Y = new kd(Ca, i)),
      Y.save(),
      gt.set('run'),
      (Fa = performance.now()));
  }
  function o0(e) {
    if (!ja.includes(e)) return;
    let t = Rt().find((a) => a.save.config.mode === e);
    if (!t) return Ya(e);
    me(
      m('Sačuvana bitka', 'Battle in progress'),
      `<p>${Xd(t.save.config.id)} · ${St(e)}</p><p>${m('Novi pokušaj će zamijeniti snimak.', 'Starting over replaces this save.')}</p><div class="p-strip">${U('resume:' + e, m('Nastavi', 'Continue'), 'primary')}${U('fresh:' + e, m('Nova bitka', 'New battle'))}</div>`,
      !0,
    );
  }
  function l0(e) {
    let t = Rt().find((a) => a.save.config.mode === e);
    t ? Ya(e, t.save) : (Ee(), ce('home'), O(m('Izazov je istekao.', 'This challenge expired.')));
  }
  function J1() {
    me(
      m('Sačuvane bitke', 'Saved battles'),
      `<div class="o-column">${Rt()
        .map(({ save: e }) =>
          U('resume:' + e.config.mode, G('play', St(e.config.mode) + ' · ' + Xd(e.config.id))),
        )
        .join('')}</div>`,
      !0,
    );
  }
  function h0() {
    (me(m('Priručnik', 'Field guide'), ks()), wt(Z('#p-modal')));
  }
  function ta() {
    !Y ||
      Y.b.over ||
      Aa() ||
      (Y.save(),
      me(
        m('Pauza', 'Paused'),
        `<div class="o-column"><p>${Xd(Y.b.field.id)} · ${ba(Y.b.time)}</p>
  ${U('closeDesk', G('play', m('Nastavi', 'Resume')), 'primary')}
  ${U('retry', G('restart', m('Ponovi', 'Restart')))}
  ${U('help', G('book', m('Priručnik', 'Field guide')))}
  ${U('settings', G('sound', m('Podešavanja', 'Settings')))}
  ${jt() ? U('editor', G('map', m('Nazad na kartu', 'Back to editor'))) : U('home', G('home', m('Sačuvaj i izađi', 'Save and return to menu')))}
  ${Ra()}</div>`,
        !0,
        () => {
          Fa = performance.now();
        },
      ));
  }
  function U1() {
    let e = Y.b,
      t = e.mode === 'won',
      a = e.field.id,
      d = bs(e);
    (jt() && t && ye?.won(), gt.finish(t));
    let i = jt() ? 'editor' : 'campaign',
      r = e.config.mode === 'weekly' ? 'home' : i;
    me(
      !1
        ? m('Tri straže završene', 'Three watches complete')
        : t
          ? m('Pobjeda', 'Victory')
          : e.endless
            ? m('Kraj straže', 'Watch ended')
            : m('Put je izgubljen', 'The road fell'),
      `<div class="o-result">${t ? Zd(e.stars) : w('flag')}
    <h3>${Xd(a)}</h3>
    <div class="o-resultstats"><div>${m('Bodovi', 'Score')}<b>${e.score}</b></div><div>${m('Talasi', 'Waves')}<b>${e.cleared}</b></div><div>${m('Vrijeme', 'Time')}<b>${ba(e.time)}</b></div></div>
    ${d.map((o) => `<p class="p-gold">${o}</p>`).join('')}
    ${t && !jt() && e.config.mode === 'story' ? Cs(a) : ''}
    <div class="p-strip">${U('retry', G('restart', m('Ponovi', 'Retry')), t ? '' : 'primary')}
    ${U(r, G(r === 'home' ? 'home' : 'map', jt() ? m('Kartograf', 'Map editor') : r === 'home' ? m('Meni', 'Menu') : m('Karta', 'Atlas')))}</div></div>`,
      !0,
      () => {
        re === 'battle' &&
          Y?.b.over &&
          queueMicrotask(() => {
            re === 'battle' && Y?.b === e && ce(r);
          });
      },
    );
  }
  function b1() {
    re === 'battle'
      ? Y?.cancel() || ta()
      : re === 'company'
        ? ce(yi)
        : re === 'editor'
          ? (ye?.save(), ce('home'))
          : re !== 'home'
            ? ce('home')
            : window.highlands &&
              me(
                m('Izađi iz igre?', 'Quit game?'),
                `<div class="p-strip">${U('closeDesk', m('Nastavi', 'Continue'), 'primary')}${Ra()}</div>`,
                !0,
              );
  }
  function Q1(e, t) {
    let [a, d] = e.split(':'),
      i = Number(d ?? 0);
    if (a.startsWith('edit-')) return ye?.command(a, i, t);
    switch (a) {
      case 'home':
        (re === 'editor' && ye?.save(), ce('home'));
        break;
      case 'campaign':
        ((Ue >= _ || !rt(Ue)) && (Ue = Id()), ea(Ue));
        break;
      case 'editor':
        H1();
        break;
      case 'region':
        D1(i);
        break;
      case 'pick':
        ea(i);
        break;
      case 'launch':
        o0(d);
        break;
      case 'fresh':
        Ya(d);
        break;
      case 'resume':
        l0(d);
        break;
      case 'following':
        ea(Id(Ue));
        break;
      case 'company':
        ((yi = re === 'campaign' ? 'campaign' : 'home'), ce('company'));
        break;
      case 'lead':
        zt(i) && ((v.hero = i), At(), ce('company'));
        break;
      case 'guild':
        Pd[i] && ((v.school = i), At(), ce('company'));
        break;
      case 'reset':
        ((v.perks = dt()), At(), ce('company'));
        break;
      case 'assign':
        ut() > 0 && Yt[i] && v.perks[Yt[i].id] < 3 && (v.perks[Yt[i].id]++, At(), ce('company'));
        break;
      case 'crest':
        Le[i] && ft(i).sealed && ((v.seal = v.seal === i ? -1 : i), At(), ce('company'));
        break;
      case 'saves':
        J1();
        break;
      case 'weekly':
        (me(m('Sedmični izazov', 'Weekly challenge'), Zs(), !0), Xi(Z('#p-modal'), va));
        break;
      case 'help':
        h0();
        break;
      case 'pause':
        ta();
        break;
      case 'retry':
        Y && Ya(Y.b.config.mode, void 0, jt() ? Y.b.field : void 0);
        break;
      default:
        Y?.command(a, i);
    }
  }
  function wi() {
    (Y?.save(), re === 'editor' && ye?.save());
  }
  Hs(gt, {
    suspend: wi,
    command: Q1,
    help: h0,
    language: () => {
      wi();
      let e = Y && !Y.b.over && !jt() ? Y.b.config.mode : re === 'campaign' ? String(Ue) : 'menu';
      (sessionStorage.setItem(Wi, e), Na('menu'));
    },
  });
  window.addEventListener('keydown', (e) => {
    if (!(Aa() || e.altKey || e.metaKey)) {
      if (re === 'editor' && ye?.key(e.code, e)) {
        e.preventDefault();
        return;
      }
      if (!e.target.matches('input,textarea,select')) {
        if (e.code === 'Escape') {
          (e.preventDefault(), b1());
          return;
        }
        if (!e.repeat) {
          if (re === 'battle' && Y?.input(ir(e.code))) {
            e.preventDefault();
            return;
          }
          if (re === 'campaign' && ['ArrowRight', 'ArrowLeft'].includes(e.code)) {
            ea(Ue + (e.code === 'ArrowRight' ? 1 : -1));
            return;
          }
          e.code === 'Enter' &&
            !e.target.closest('button') &&
            (re === 'home' ? Z('.o-play button').click() : re === 'campaign' && rt(Ue) && o0('story'));
        }
      }
    }
  });
  Ni && window.addEventListener('diorama-lost', ta);
  window.addEventListener('blur', () => {
    !document.hidden && !Aa() && ta();
  });
  document.addEventListener('visibilitychange', () => {
    ((gt.suspended = document.hidden),
      gt.level(),
      document.hidden && (wi(), ta()),
      (Fa = performance.now()));
  });
  window.addEventListener('resize', () => {
    (cancelAnimationFrame(r0),
      (r0 = requestAnimationFrame(() => {
        Y ? (Y.resize(), Ni && Y.draw()) : Xa.hidden || Va.resize(innerWidth, innerHeight);
      })));
  });
  function L0(e) {
    let t = Math.min(0.095, Math.max(0, (e - Fa) / 1e3));
    ((Fa = e),
      !document.hidden &&
        !Aa() &&
        (re === 'home' && !Qa() && ((i0 += t), Va.paint(i0)),
        Y && !Y.b.over && (Y.advance(t), Y.b.over && U1())),
      requestAnimationFrame(L0));
  }
  ce('home');
  var _t = sessionStorage.getItem(Wi);
  sessionStorage.removeItem(Wi);
  _t && ja.includes(_t) ? (l0(_t), ta()) : _t && /^\d+$/.test(_t) && ea(+_t);
  requestAnimationFrame(L0);
})();

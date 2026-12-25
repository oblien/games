function E(a) {
  const e = {
    active: null,
    activeReady: !1,
    pending: null,
    pendingReady: !1,
    want: null,
    wantCover: !1,
    wantOpts: null,
    wantSig: '',
    settle: null,
    giveUp: null,
    coverTimer: null,
    fading: !1,
    covered: null,
  };
  function l() {
    (a.cancel(e.settle),
      (e.settle = null),
      a.cancel(e.giveUp),
      (e.giveUp = null),
      e.pending && a.remove(e.pending),
      (e.pending = null),
      (e.pendingReady = !1),
      (e.want = null),
      (e.wantOpts = null),
      (e.wantSig = ''));
  }
  function u() {
    e.covered && (a.cancel(e.coverTimer), (e.coverTimer = null), (e.covered = null), a.cover(null));
  }
  function v() {
    e.settle = null;
    const i = e.want,
      o = e.wantOpts;
    if (e.wantCover) {
      ((e.covered = i),
        (e.want = null),
        (e.wantOpts = null),
        (e.wantSig = ''),
        a.cover(i, () => {
          (e.active && a.remove(e.active),
            (e.active = a.create(i, o)),
            (e.activeReady = !1),
            (e.coverTimer = a.later(() => {
              ((e.coverTimer = null), u());
            }, 8e3)));
        }));
      return;
    }
    ((e.pending = a.create(i, o)),
      (e.pendingReady = !1),
      a.notify('loading', i),
      (e.giveUp = a.later(() => {
        ((e.giveUp = null), l(), a.notify('failed', i));
      }, 3e4)));
  }
  return {
    boot(i) {
      ((e.active = i), (e.activeReady = !1));
    },
    travel(i, o, c) {
      if (i !== e.active || e.fading || e.covered) return;
      if (!o) {
        const w = !!(e.pending || e.settle);
        (l(), w && a.notify('idle'));
        return;
      }
      const f = c ? JSON.stringify(c) : '';
      (o === e.want && f === e.wantSig) ||
        (l(),
        (e.want = o),
        (e.wantCover = !!(c && c.cover)),
        (e.wantOpts = c || null),
        (e.wantSig = f),
        (e.settle = a.later(v, 450)));
    },
    ready(i) {
      if (i && i === e.pending) {
        e.pendingReady = !0;
        return;
      }
      if (i && i === e.active && ((e.activeReady = !0), e.covered)) {
        const o = e.covered;
        (u(), a.notify('arrived', o));
      }
    },
    tick() {
      if (!e.pending || e.fading || !a.calm() || !e.pending || !e.pendingReady || e.fading) return;
      ((e.fading = !0), a.cancel(e.giveUp), (e.giveUp = null));
      const o = e.active,
        c = e.pending,
        f = e.want;
      a.fade(o, c, () => {
        (a.remove(o),
          (e.active = c),
          (e.activeReady = !0),
          (e.pending = null),
          (e.pendingReady = !1),
          (e.want = null),
          (e.wantOpts = null),
          (e.wantSig = ''),
          (e.fading = !1),
          a.notify('arrived', f));
      });
    },
    leaving(i) {
      i !== e.active || e.fading || (l(), (e.activeReady = !1));
    },
    state: () => ({
      active: e.active,
      activeReady: e.activeReady,
      pending: e.pending,
      pendingReady: e.pendingReady,
      want: e.want,
      fading: e.fading,
      covered: e.covered,
    }),
  };
}
const S = 240,
  q = '#3a1712';
function R() {
  const a = document;
  a.documentElement.classList.add('qshell');
  const e = a.createElement('style');
  ((e.textContent = `
html.qshell, html.qshell body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: ${q}; overscroll-behavior: none; touch-action: none; }
.qs-frame { position: fixed; left: 0; top: 0; width: 100%; height: 100%; border: 0; background: ${q}; z-index: 2; }
.qs-frame.qs-behind { z-index: 1; }
.qs-frame.qs-coming { z-index: 3; opacity: 0; pointer-events: none; transition: opacity ${S}ms ease-out; }
.qs-frame.qs-coming.qs-in { opacity: 1; }
#qs-cover { position: fixed; left: 0; top: 0; width: 100%; height: 100%; z-index: 5; background: ${q} center / cover no-repeat; opacity: 0; pointer-events: none; transition: opacity 160ms ease-out; }
#qs-cover.on { opacity: 1; pointer-events: auto; }
#qs-cover i { position: absolute; left: 50%; bottom: 12%; width: min(42vw, 220px); height: 3px; margin-left: calc(min(42vw, 220px) / -2); overflow: hidden; border-radius: 2px; background: rgba(233, 196, 106, 0.22); }
#qs-cover i::after { content: ''; position: absolute; left: 0; top: 0; width: 40%; height: 100%; border-radius: 2px; background: #e9c46a; animation: qs-run 1.1s ease-in-out infinite alternate; }
@keyframes qs-run { from { transform: translateX(0); } to { transform: translateX(150%); } }
#qs-safe { position: fixed; left: 0; top: 0; visibility: hidden; pointer-events: none; padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }
`),
    a.head.appendChild(e));
  const l = a.createElement('div');
  ((l.id = 'qs-cover'), l.appendChild(a.createElement('i')));
  const u = a.createElement('div');
  ((u.id = 'qs-safe'), a.body.append(l, u));
  const v = (t) => {
      try {
        return (t && t.contentWindow && t.contentWindow.__qalnHost) || null;
      } catch {
        return null;
      }
    },
    i = (t) => {
      try {
        t && t.contentWindow && t.contentWindow.focus();
      } catch {}
    };
  function o(t, n) {
    const r = a.createElement('iframe');
    return (
      (r.className = 'qs-frame' + (n ? ' qs-behind' : '')),
      r.setAttribute(
        'allow',
        'fullscreen; autoplay; microphone; screen-wake-lock; clipboard-write; web-share; gamepad',
      ),
      r.setAttribute('allowfullscreen', ''),
      (r.title = a.title),
      r.addEventListener('load', () => {
        const g = r.contentDocument.documentElement,
          p = () => {
            r === d().active && (a.documentElement.lang = g.lang);
          };
        (new MutationObserver(p).observe(g, { attributeFilter: ['lang'] }), p());
      }),
      (r.src = t),
      a.body.appendChild(r),
      r
    );
  }
  let c = location.href;
  const f = (t) => {
    try {
      return t.contentWindow.location.href;
    } catch {
      return '';
    }
  };
  function w(t, n) {
    const r = new URL(f(d().active) || c);
    return (r.searchParams.set('map', t), n && n.sect && r.searchParams.set('sect', n.sect), r.toString());
  }
  let h = 0;
  const _ = () => {
      h ||
        (h = setInterval(() => {
          s.tick();
          const t = s.state();
          !t.pending && !t.fading && (clearInterval(h), (h = 0));
        }, 80));
    },
    s = E({
      create(t, n) {
        return (_(), o(w(t, n), !s.state().covered));
      },
      remove(t) {
        t === s.state().active && (c = f(t) || c);
        const n = v(t);
        try {
          n && n.leave && n.leave();
        } catch {}
        t.remove();
      },
      calm() {
        const t = v(s.state().active);
        try {
          return !!(t && t.calm && t.calm());
        } catch {
          return !1;
        }
      },
      fade(t, n, r) {
        (n.classList.remove('qs-behind'),
          n.classList.add('qs-coming'),
          n.offsetWidth,
          n.classList.add('qs-in'));
        let g = !1;
        const p = () => {
          if (g) return;
          ((g = !0),
            n.removeEventListener('transitionend', p),
            n.classList.remove('qs-coming', 'qs-in'),
            r(),
            i(n));
          const b = v(n);
          try {
            b && b.front && b.front();
          } catch {}
        };
        (n.addEventListener('transitionend', p), setTimeout(p, S + 150));
      },
      cover(t, n) {
        if (!t) {
          (l.classList.remove('on'), i(s.state().active));
          return;
        }
        ((l.style.backgroundImage = `url("/lobby/${t}-${window.innerHeight > window.innerWidth ? 'port' : 'land'}.jpg")`),
          l.classList.add('on'),
          setTimeout(n, 190));
      },
      notify(t, n) {
        const r = v(s.state().active);
        try {
          r && r.note && r.note(t, n);
        } catch {}
      },
      now: () => performance.now(),
      later: (t, n) => setTimeout(t, n),
      cancel: (t) => clearTimeout(t),
    }),
    d = () => s.state(),
    m = (t) => {
      for (const n of a.querySelectorAll('iframe.qs-frame')) if (n.contentWindow === t) return n;
      return null;
    };
  ((window.__qalnShell = {
    ready(t) {
      s.ready(m(t));
    },
    travel(t, n, r) {
      s.travel(m(t), n, r ? JSON.parse(JSON.stringify(r)) : null);
    },
    leaving(t) {
      s.leaving(m(t));
    },
    front(t) {
      const n = m(t);
      return !!n && n === d().active;
    },
    quiet(t) {
      const n = m(t);
      return !!n && (n !== d().active || !!d().covered);
    },
    safe() {
      try {
        const t = getComputedStyle(u);
        return {
          t: parseFloat(t.paddingTop) || 0,
          r: parseFloat(t.paddingRight) || 0,
          b: parseFloat(t.paddingBottom) || 0,
          l: parseFloat(t.paddingLeft) || 0,
        };
      } catch {
        return { t: 0, r: 0, b: 0, l: 0 };
      }
    },
    state: d,
  }),
    window.addEventListener('focus', () => i(d().active)),
    window.addEventListener('keydown', () => i(d().active), !0));
  const y = o(location.href, !1);
  (s.boot(y), y.addEventListener('load', () => i(y), { once: !0 }));
}
try {
  R();
} catch {
  try {
    sessionStorage.setItem('qaln.through', String(Date.now()));
  } catch {}
  try {
    const e = new URL(location.href);
    (e.searchParams.set('shell', '0'), location.replace(e.toString()));
  } catch {}
}

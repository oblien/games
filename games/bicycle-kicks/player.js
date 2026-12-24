(function () {
  'use strict';
  function p(e, t, n) {
    const i = e.getAttribute('data-' + t);
    return i === null || i === '' ? n : i;
  }
  function k(e) {
    const t = document.getElementById('rive-status');
    if (!t) return;
    ((t.hidden = !1), t.classList.add('error'));
    const n = t.querySelector('.message');
    n && (n.textContent = e);
  }
  function ie() {
    const e = document.getElementById('rive-status');
    e && (e.hidden = !0);
  }
  const C = ['layout', 'contain', 'cover'],
    I = [];
  function ae() {
    const e = new URL(window.location.href).searchParams.get('fit');
    return C.includes(e) ? e : void 0;
  }
  function K(e) {
    I.forEach(function (n) {
      ((n.instance.layout = new rive.Layout({ fit: e, alignment: p(n.canvas, 'alignment', 'center') })),
        e !== 'layout' && n.instance.resetArtboardSize(),
        n.instance.resizeDrawingSurfaceToCanvas());
    });
    const t = new URL(window.location.href);
    (t.searchParams.set('fit', e), window.history.replaceState(null, '', t));
  }
  const G = ['ArrowLeft', 'KeyA'],
    j = ['ArrowRight', 'KeyD'],
    V = {
      jumpCount: ['Space', 'ArrowUp', 'KeyW'],
      downCount: ['ArrowDown', 'KeyS'],
      actCount: ['KeyE', 'Enter'],
      backCount: ['Escape'],
    };
  function Te(e) {
    const t = e.viewModelInstance,
      n = t && (t.viewModel('input') || t),
      i = n && n.number('moveX'),
      o = n && n.boolean('run');
    if (!i || !o) return;
    const d = Object.keys(V)
        .map(function (c) {
          return { counter: n.number(c), codes: V[c] };
        })
        .filter(function (c) {
          return c.counter;
        }),
      s = d.reduce(function (c, f) {
        return c.concat(f.codes);
      }, G.concat(j)),
      r = {},
      a = function (c) {
        return c.some(function (f) {
          return r[f];
        });
      },
      u = function () {
        ((i.value = (a(j) ? 1 : 0) - (a(G) ? 1 : 0)), (o.value = !!(r.ShiftLeft || r.ShiftRight)));
      };
    (window.addEventListener('keydown', function (c) {
      (s.includes(c.code) && c.preventDefault(),
        !c.repeat &&
          ((r[c.code] = !0),
          d.forEach(function (f) {
            f.codes.includes(c.code) && (f.counter.value += 1);
          }),
          u()));
    }),
      window.addEventListener('keyup', function (c) {
        ((r[c.code] = !1), u());
      }),
      window.addEventListener('blur', function () {
        (Object.keys(r).forEach(function (c) {
          r[c] = !1;
        }),
          u());
      }));
  }
  function R(e) {
    const t = p(e, 'fit', 'layout');
    return ae() || (C.includes(t) ? t : 'layout');
  }
  function Re(e, t) {
    const n = e.getInstance(),
      i = t ? n.artboardByName(t) : n.defaultArtboard();
    if (!i) return;
    const o = i.stateMachineCount() ? i.stateMachineByIndex(0).name : void 0;
    return (i.delete(), o);
  }
  function Ce(e, t) {
    let n = !1;
    const i = p(e, 'artboard'),
      o = R(e),
      d = {
        riveFile: t,
        canvas: e,
        autoplay: !0,
        autoBind: !0,
        enableGPUCanvas: !0,
        enableInkbleed: new URL(window.location.href).searchParams.get('shrinkbleed') === '1',
        enableMultiTouch: !0,
        stateMachine: p(e, 'state-machine') || Re(t, i),
        layout: new rive.Layout({ fit: o, alignment: p(e, 'alignment', 'center') }),
        focusOptions: { allowFocusInterrupt: !0 },
        onLoad: function () {
          ((n = !0),
            I.push({ instance: s, canvas: e }),
            R(e) !== o && K(R(e)),
            ie(),
            (!document.activeElement || document.activeElement === document.body) &&
              e.focus({ preventScroll: !0 }),
            Te(s),
            s.resizeDrawingSurfaceToCanvas());
        },
        onLoadError: function () {
          k('This animation could not be loaded.');
        },
      };
    (i && (d.artboard = i), e.hasAttribute('tabindex') || (e.tabIndex = -1));
    const s = new rive.Rive(d);
    if (p(e, 'muted') === 'true') {
      s.volume = 0;
      const r = function (a) {
        a.isTrusted &&
          ((s.volume = 1), e.removeEventListener('pointerdown', r), e.removeEventListener('keydown', r));
      };
      (e.addEventListener('pointerdown', r), e.addEventListener('keydown', r));
    }
    window.addEventListener('resize', function () {
      n && s.resizeDrawingSurfaceToCanvas();
    });
  }
  function $(e, t) {
    if (((t = t || e.getAttribute('data-src')), !t)) return;
    const n = new rive.RiveFile({ src: t, enableGPUCanvas: !0 });
    n.init()
      .then(
        function () {
          Ce(e, n);
        },
        function (i) {
          if (t.endsWith('?br')) {
            $(e, t.slice(0, -3));
            return;
          }
          throw i;
        },
      )
      .catch(function () {
        k('This animation could not be loaded.');
      });
  }
  function xe() {
    if (typeof window.matchMedia != 'function') return;
    let e = null;
    const t = function () {
        (I.forEach(function (i) {
          i.instance.resizeDrawingSurfaceToCanvas();
        }),
          n());
      },
      n = function () {
        e && (e.removeEventListener ? e.removeEventListener('change', t) : e.removeListener(t));
        const i = window.devicePixelRatio || 1;
        ((e = window.matchMedia(
          '(min-resolution: ' + (i - 0.001) + 'dppx) and (max-resolution: ' + (i + 0.001) + 'dppx)',
        )),
          e.addEventListener ? e.addEventListener('change', t) : e.addListener(t));
      };
    n();
  }
  function J() {
    if (typeof rive > 'u') {
      k('This animation could not be loaded.');
      return;
    }
    const e = document.querySelectorAll('canvas[data-src]');
    for (let n = 0; n < e.length; n += 1) $(e[n]);
    xe();
  }
  // The local runtime is already loaded by index.html.
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', J) : J();
})();

async function ke(i, I) {
  const {
      THREE: de,
      renderer: l,
      post: s,
      scene: x,
      camera: P,
      sun: f,
      quality: c,
      game: p,
      fx: Z,
      canvas: j,
    } = i,
    w = l.getContext(),
    M = I === 'mid' || I === 'low' ? I : 'high',
    D = (e) => new Promise((t) => setTimeout(t, e)),
    q = () => new Promise((e) => requestAnimationFrame(() => setTimeout(e, 0))),
    T = document.createElement('div');
  T.style.cssText =
    'position:fixed;inset:0;z-index:20000;background:#0d0a08;color:#f1e3c2;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;padding:max(14px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));overflow:auto;white-space:pre-wrap;-webkit-user-select:text;user-select:text;-webkit-overflow-scrolling:touch';
  const z = (e) => {
    T.textContent = e;
  };
  (z('Benchmark: starting a battle…'),
    await D(600),
    await i.play({ mode: 'solo', name: 'Bench' }),
    await D(500),
    i.setTier(M),
    (c.scale = 1),
    i.resize());
  const b = p.link.sim,
    u = p.player;
  ((b.phase = 'combat'), (b.wave = 7), (b.queue = []), (b.count = 28), u.pos.set(2, 0, 0));
  const ee = ['bandit', 'bandit', 'wolf', 'wolf', 'archer', 'runner', 'brute', 'bomber', 'shaman', 'bandit'];
  for (let e = 0; e < 28; e++) {
    const t = (e / 28) * Math.PI * 2,
      a = 5 + (e % 4) * 2.5,
      o = b.spawn(ee[e % ee.length], 2, !1, { x: 2 + Math.cos(t) * a, z: Math.sin(t) * a, wp: 4 });
    o.hp = o.mhp = 1e7;
  }
  ((b.spawn('wolfKing', 1, !1, { x: 8, z: 6, wp: 4 }).hp = 1e7), (b.hurtGate = () => {}));
  const we = setInterval(() => {
    if (((u.hp = u.maxHp), (u.mp = u.maxMp), (u.dead = !1), (u.level = 9), p.enemies.length)) {
      for (const e of [4, 2, 3, 1])
        if (u.cd[e] <= 0) {
          u.cast(e);
          break;
        }
    }
  }, 300);
  await D(1500);
  const h = { frames: 0, game: 0, fx: 0, draw: 0, t0: 0 },
    te = [],
    k = (e, t, a) => {
      const o = e[t];
      ((e[t] = function (...U) {
        const Y = performance.now(),
          B = o.apply(this, U);
        return ((h[a] += performance.now() - Y), B);
      }),
        te.push(() => {
          e[t] = o;
        }));
    };
  (k(p, 'update', 'game'), k(Z, 'update', 'fx'), c.post ? k(s, 'render', 'draw') : k(l, 'render', 'draw'));
  let ae = !0;
  ((function e() {
    ae && (h.frames++, requestAnimationFrame(e));
  })(),
    (h.t0 = performance.now()),
    await D(3500),
    (ae = !1));
  const be = performance.now() - h.t0;
  for (const e of te) e();
  (clearInterval(we), i.hold(!0), document.body.appendChild(T), await q());
  const ge = new Uint8Array(4),
    y = () => w.readPixels(0, 0, 1, 1, w.RGBA, w.UNSIGNED_BYTE, ge),
    xe = l.shadowMap.autoUpdate;
  l.shadowMap.autoUpdate = !1;
  let S = 'tier',
    ye = 0,
    C = !1;
  const G = () => {
      i.crowd && i.crowd.update(P, f);
    },
    v = () => {
      if (C) {
        (l.setRenderTarget(null), l.clear());
        return;
      }
      const e = S === 'tier' ? i.shadowEvery() : S === 'every' ? 1 : 0;
      (e > 0 && ++ye % e === 0 && (l.shadowMap.needsUpdate = !0), c.post ? s.render(x, P) : l.render(x, P));
    },
    se = (e) => {
      for (let o = 0; o < e; o++) v();
      y();
      const t = performance.now();
      for (let o = 0; o < 20; o++) v();
      const a = performance.now();
      return (y(), [(performance.now() - t) / 20, (a - t) / 20]);
    };
  {
    let e = 0;
    const t = performance.now();
    for (; performance.now() - t < 40;) for (let a = 0; a < 200; a++) e += Math.sqrt(a + e);
    window.__spin = e;
  }
  const ne = (e) => {
      for (let a = 0; a < e; a++) v();
      y();
      let t = 0;
      for (let a = 0; a < 14; a++) {
        const o = performance.now();
        (v(), y(), (t += performance.now() - o));
      }
      return t / 14;
    },
    oe = window.innerWidth,
    re = window.innerHeight,
    Se = l.getPixelRatio(),
    F = (e) => {
      const t = Se * e;
      (l.setPixelRatio(t), l.setSize(oe, re, !1), s.setSize(oe * t, re * t));
    },
    N = s.samples,
    ie = s.bloom ? s.bloomDiv : !1,
    ve = f.shadow.mapSize.x,
    L = s.format,
    _ = L === 'half' ? 'r11' : 'half',
    le = (e) => {
      (f.shadow.mapSize.set(e, e), f.shadow.map && (f.shadow.map.dispose(), (f.shadow.map = null)));
    },
    ce = () =>
      new Set(
        [u, ...p.enemies, ...p.allies.values(), ...p.npcs, ...p.extras]
          .map((e) => e && e.model && e.model.group)
          .filter(Boolean),
      ),
    Q = (e) => {
      const t = [];
      for (const a of x.children) a.visible && !a.isLight && e(a) && ((a.visible = !1), t.push(a));
      return () => {
        for (const a of t) a.visible = !0;
      };
    },
    Me = new de.MeshBasicMaterial({ color: 9077624 }),
    O = [];
  x.traverse((e) => {
    e.isPointLight && e.visible && O.push(e);
  });
  const pe = () => {
      for (let e = 0; e < 8; e++) {
        try {
          Z.update(0);
        } catch {}
        (G(), v());
      }
      y();
    },
    $e = (e) => () => (
      i.setTier(e),
      (c.scale = 1),
      i.resize(),
      (l.shadowMap.autoUpdate = !1),
      pe(),
      () => {
        (i.setTier(M), (c.scale = 1), i.resize(), (l.shadowMap.autoUpdate = !1), pe());
      }
    ),
    d = [
      [
        'clear only',
        'almost nothing: the cost of the measuring itself',
        () => (
          (C = !0),
          () => {
            C = !1;
          }
        ),
      ],
      ['empty scene', 'buffers and glow passes with nothing in them', () => Q(() => !0)],
      ['pixels x0.85', '72% of the pixels', () => (F(0.85), () => F(1)), 3],
      ['pixels x0.70', '49% of the pixels', () => (F(0.7), () => F(1)), 3],
      [
        'smoothing off',
        'no multisampling of the scene buffer',
        () => (s.setQuality({ samples: 0 }), () => s.setQuality({ samples: N })),
        3,
      ],
      [
        'smoothing x4',
        '4 samples a pixel',
        () => (s.setQuality({ samples: 4 }), () => s.setQuality({ samples: N })),
        3,
      ],
      [
        _ === 'half' ? 'buffer 16-bit' : 'buffer 11-bit',
        'alternate HDR colour format',
        () => (s.setFormat(_), () => s.setFormat(L)),
        3,
      ],
      [
        _ + ', no sm.',
        'alternate HDR colour without multisampling',
        () => (
          s.setFormat(_),
          s.setQuality({ samples: 0 }),
          () => {
            (s.setFormat(L), s.setQuality({ samples: N }));
          }
        ),
        3,
      ],
      ['glow off', 'no bloom chain', () => (s.setQuality({ bloom: !1 }), () => s.setQuality({ bloom: ie }))],
      [
        'glow smaller',
        'bloom chain at an eighth of the picture',
        () => (s.setQuality({ bloom: 8 }), () => s.setQuality({ bloom: ie })),
        3,
      ],
      [
        'straight',
        'no buffer, no glow: drawn straight to the screen',
        () => {
          const e = c.post;
          return (
            (c.post = !1),
            () => {
              c.post = e;
            }
          );
        },
        8,
      ],
      [
        'shadow frozen',
        'shadow map never redrawn',
        () => (
          (S = 'never'),
          () => {
            S = 'tier';
          }
        ),
      ],
      [
        'shadow always',
        'shadow map redrawn every frame',
        () => (
          (S = 'every'),
          () => {
            S = 'tier';
          }
        ),
      ],
      ['shadow map 1k', 'a quarter of the shadow-map pixels', () => (le(1024), () => le(ve)), 3],
      [
        'blob shadows',
        'characters get a round blob, only scenery is in the shadow map',
        () => {
          const e = c.light;
          return (
            (c.light = !0),
            p.applyQuality(),
            () => {
              ((c.light = e), p.applyQuality());
            }
          );
        },
        3,
      ],
      [
        'shadows off',
        'no shadows at all',
        () => {
          const e = f.castShadow;
          return (
            (f.castShadow = !1),
            () => {
              f.castShadow = e;
            }
          );
        },
        8,
      ],
      [
        'lamps off',
        'sun and sky only',
        () => {
          for (const e of O) e.visible = !1;
          return () => {
            for (const e of O) e.visible = !0;
          };
        },
        8,
      ],
      [
        'outlines off',
        'characters without ink outlines',
        () => {
          const e = c.outline;
          return (
            (c.outline = !1),
            p.applyQuality(),
            () => {
              ((c.outline = e), p.applyQuality());
            }
          );
        },
      ],
      [
        'flat paint',
        'every surface one plain colour: the cost of shading',
        () => (
          (x.overrideMaterial = Me),
          () => {
            x.overrideMaterial = null;
          }
        ),
        8,
      ],
      [
        'no characters',
        'heroes and raiders hidden',
        () => {
          const e = ce();
          return Q((t) => e.has(t));
        },
      ],
      ['no scenery', 'the world hidden', () => Q((e) => e.name === 'world')],
      [
        'no effects',
        'skill effects and markers hidden',
        () => {
          const e = ce();
          return Q((t) => t.name !== 'world' && t.name !== 'crowd' && !e.has(t));
        },
      ],
      [
        'one by one',
        'characters drawn singly, as before batching',
        () => (i.crowd.setEnabled(!1), () => i.crowd.setEnabled(!0)),
        3,
      ],
      ...['high', 'mid', 'low']
        .filter((e) => e !== M)
        .map((e) => [`tier ${e}`, `the whole ${e} tier`, $e(e), 8]),
    ],
    r = d.map(() => ({ ms: [], cpu: [], rel: [], one: [], oneD: [], bad: !1 })),
    $ = [],
    H = [],
    R = [];
  let A = '';
  const W = () => {
    const [e, t] = se(3),
      a = ne(0);
    return ($.push(e), H.push(t), R.push(a), [e, a]);
  };
  try {
    for (let e = 0; e < 3; e++) {
      let t = W();
      for (let a = 0; a < d.length; a++) {
        for (
          a % 4 === 0 &&
          (z(`Benchmark running — keep the screen on (about a minute).
round ${e + 1}/3   ${a + 1}/${d.length}   ${d[a][0]}`),
          await q(),
          (t = W()));
          w.getError();
        );
        const o = d[a][2]();
        G();
        const [U, Y] = se(3 + (d[a][3] || 0)),
          B = ne(0);
        if ((w.getError() && (r[a].bad = !0), o(), G(), d[a][3])) {
          for (let he = 0; he < d[a][3]; he++) v();
          y();
        }
        const X = W();
        if (
          (r[a].ms.push(U),
          r[a].cpu.push(Y),
          r[a].rel.push(U / ((t[0] + X[0]) / 2)),
          r[a].one.push(B),
          r[a].oneD.push(B - (t[1] + X[1]) / 2),
          (t = X),
          w.isContextLost())
        )
          throw new Error('graphics context lost');
      }
    }
  } catch (e) {
    A = String((e && e.message) || e);
  }
  l.shadowMap.autoUpdate = xe;
  let K = '';
  try {
    const e = w.getExtension('WEBGL_debug_renderer_info');
    K = String((e && w.getParameter(e.UNMASKED_RENDERER_WEBGL)) || '');
  } catch {}
  const g = (e) => {
      const t = e.slice().sort((a, o) => a - o);
      return t.length
        ? t.length % 2
          ? t[(t.length - 1) / 2]
          : (t[t.length / 2 - 1] + t[t.length / 2]) / 2
        : NaN;
    },
    n = (e) => +e.toFixed(2),
    Re = g($),
    me = d.map((e, t) => ({
      name: e[0],
      note: e[1],
      ms: n(g(r[t].ms)),
      rel: n(g(r[t].rel)),
      all: r[t].ms.map(n),
      rels: r[t].rel.map(n),
      cpu: r[t].cpu.map(n),
      one: n(g(r[t].one)),
      oneD: n(g(r[t].oneD)),
      ones: r[t].one.map(n),
      oneDs: r[t].oneD.map(n),
      bad: r[t].bad,
    })),
    J = Math.max(1, h.frames),
    E = {
      fps: +((h.frames * 1e3) / be).toFixed(1),
      game: n(h.game / J),
      fx: n(h.fx / J),
      draw: n(h.draw / J),
    },
    m = {
      v: 2,
      tier: M,
      px: j.width + 'x' + j.height,
      dpr: window.devicePixelRatio,
      samples: N,
      raiders: p.enemies.length,
      calls: s.calls,
      gpu: K,
      ua: navigator.userAgent,
      mem: navigator.deviceMemory,
      cores: navigator.hardwareConcurrency,
      base: n(Re),
      baseMin: n(Math.min(...$)),
      baseMax: n(Math.max(...$)),
      baseCpu: n(g(H)),
      one: n(g(R)),
      oneMin: n(Math.min(...R)),
      oneMax: n(Math.max(...R)),
      frames: 20,
      singles: 14,
      rounds: 3,
    },
    ue = (e, t) => String(e).padEnd(t),
    V = (e) => (Number.isFinite(e) ? e.toFixed(1) : '?'),
    Ee = (e) => (Number.isFinite(e) ? (e >= 1 ? '+' : '') + Math.round((e - 1) * 100) + '%' : '?'),
    De = [
      A ? `Benchmark stopped: ${A}` : 'Benchmark done — the result has been sent. Thank you!',
      '',
      `${m.px} px · tier ${M} · ${m.raiders} raiders · ${m.calls} draw calls`,
      `${K || 'graphics chip unknown'} · screen x${m.dpr}`,
      `playing: ${E.fps} fps · game ${E.game} ms, effects ${E.fx} ms, drawing ${E.draw} ms a frame`,
      `a frame in a burst: ${m.base} ms (${m.baseMin}–${m.baseMax}), ${m.baseCpu} ms of it in the page`,
      `a frame on its own: ${m.one} ms (${m.oneMin}–${m.oneMax})`,
      '',
      `${ue('', 15)}${'burst'.padStart(6)}${''.padStart(7)}${'alone'.padStart(7)}${''.padStart(7)}`,
      ...me.map(
        (e) =>
          `${ue(e.name, 15)}${V(e.ms).padStart(6)}${Ee(e.rel).padStart(7)}${V(e.one).padStart(7)}${((e.oneD >= 0 ? '+' : '') + V(e.oneD)).padStart(7)}${e.bad ? ' (!)' : ''}`,
      ),
    ];
  z(
    De.join(`
`),
  );
  const fe = {
    info: m,
    live: E,
    rows: me,
    baseRuns: $.map(n),
    baseCpu: H.map(n),
    baseOne: R.map(n),
    failed: A,
  };
  try {
    fetch('/__bench', { method: 'POST', body: JSON.stringify(fe), keepalive: !0 }).catch(() => {});
  } catch {}
  window.__bench = fe;
}
export { ke as run };

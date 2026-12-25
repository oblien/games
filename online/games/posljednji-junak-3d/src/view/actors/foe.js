// Soldier with warning shapes, badges and health bar.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { drawFighter, foeSize, yawOf } from './fighter.js';
import { INK_DARK, INK_RED, icon } from '../fx/overlay.js';
import { GLOW, METAL, WOOD, place } from '../kit/matter.js';
import { ROLE_MARK, STEP, aboutToHit, clamp, deflectedAt, leaderStyle } from '../kit/original.js';

export function drawFoe(t, e, n, i) {
  let { v: r, b: a } = t,
    s = t.at(n),
    o = s.x,
    l = s.y,
    d = r.groundY(o, l),
    c = foeSize(n);
  if (!r.visible(o, d, l, 110) && !n.prepare) return;
  let h = n.type === 'chief',
    u = n.type === 'runner',
    f = n.role,
    g = Math.hypot(n.vx, n.vy),
    b = Math.atan2(n.vx, n.vy),
    p = n.prepare
      ? yawOf(n.direction)
      : n.wind > 0 || n.charge > 0
        ? yawOf(n.angle)
        : n.brace !== void 0
          ? yawOf(n.brace)
          : g > 2
            ? b
            : Math.atan2(e.hero.x - o, e.hero.y - l),
    m = (1 - t.fraction) * STEP,
    M = h || u,
    x = M ? (h ? 0.81 : 0.53) : 0.39,
    v = (h ? 1.83 : 2.8) - n.cooldown - m,
    T = t.clock - deflectedAt(n),
    A = T >= -STEP && T < 0.26,
    _ = M ? void 0 : t.melee(n, A),
    E = _?.angle ?? n.angle,
    L = _ ? _.follow : v >= -STEP ? clamp(1 - v / 0.27) : 0,
    y = clamp(T / 0.26),
    R = A
      ? 0.39 + 0.61 * y * (1.45 - 0.45 * y)
      : n.wind > 0
        ? 1 - 0.61 * clamp(1 - (n.wind + m) / x)
        : n.charge > 0
          ? 0.39
          : L
            ? 0.39 * L
            : 0;
  if (
    (n.wind > 0 &&
      (h || u
        ? a.aimed(n, h ? 227 : 159, INK_RED + 'cd', '#b617183f', n.angle, 0.31)
        : a.aimed(n, n.r + 41, INK_RED, '#b2241b24', E, 2.4)),
    n.prepare)
  ) {
    let $ = n.direction,
      j = { x: o + 489 * Math.cos($), y: l + 489 * Math.sin($) };
    (a.trail([n, j], 4, '#ad241899', 7),
      a.trail([n, j], 4, '#ff6338d9', 3.32),
      a.c.setLineDash([6, 5]),
      a.trail([n, j], 4, '#fff0ba', 1.47),
      a.c.setLineDash([]));
  }
  (drawFighter(r, {
    x: o,
    y: d,
    z: l,
    key: n,
    clock: t.clock,
    yaw: A || L || n.wind > 0 || n.charge > 0 ? yawOf(E) : p,
    size: c,
    pace: clamp(g / 123),
    travel: n.travel,
    stride: b,
    offset: n.id * 0.47,
    gun: f === 'marksman' ? 2 : 0,
    pose: n.charge > 0 ? 'charge' : void 0,
    coat: f === 'doctor' ? 'doctor' : n.type,
    shield: f === 'shield',
    drum: f === 'drummer',
    attack: f === 'marksman' ? clamp(((n.skill ?? 0) - e.now - 3.78) / 0.22) : R,
    contact: 0.61,
    beat: M ? 4 : n.id % 2 ? 1 : 2,
    charging: n.charge > 0,
    deflected: A,
    checked: A || _?.checked,
    range: _?.range,
    lean: A ? -0.29 * Math.sin(Math.PI * y) : 0,
    stagger: clamp(n.hit / 0.16),
    low: i,
  }),
    n.burn > 0 && r.sparks.add(o, d + 24, l, 15, 40, 16737826, 0.72),
    e.blitz && r.sparks.add(o, d + 34, l, 20, 45, 7267071, 0.58),
    n.hit > 0.04 && r.sparks.add(o, d + 28, l, 29, 31, 16757604, clamp(n.hit * 5)));
  let C = a.at(s, 86 * c);
  if (n.wind > 0 || n.charge > 0) {
    let $ = a.c,
      j = aboutToHit(n, e) || (e.ally && aboutToHit(n, e.ally));
    ($.save(), $.translate(C.x, C.y - 13));
    let Q = j ? 1.28 : 0.94;
    ($.scale(Q, Q),
      icon($, 'M0 -10L8 -1L0 9L-8 -1Z', j ? '#ffe38a' : '#9d2818', INK_DARK, 2.52),
      icon($, 'M-1 -6L1 -6L.7 0H-.7ZM-1 2H1V4H-1Z', j ? '#42250e' : '#ffdfa1'),
      $.restore());
  } else if (f || h) {
    let $ = h ? ['#ff8934', '#69dbff', '#d78aff'][leaderStyle(e, n)] : ROLE_MARK[f].color,
      j = a.c;
    (j.save(),
      j.translate(C.x, C.y - 6),
      icon(
        j,
        h
          ? 'M-9 1L-12 -7L-5 -4L0 -11L5 -4L12 -7L9 1Z'
          : f === 'doctor'
            ? 'M-2 -7H2V-3H6V1H2V5H-2V1H-6V-3H-2Z'
            : 'M-5 -2L0 -8L5 -2L0 3Z',
        $,
        INK_DARK,
        1.81,
      ),
      j.restore(),
      f === 'sapper' &&
        r.put('fuse', place(o + 10, d + 32, l + 6), (Q) => {
          (Q.oval(0, 0, 0, 8, 8, 8, 3749699, METAL, 7),
            Q.rod([0, 5, 0], [4, 13, 0], 1.83, 7619626, WOOD),
            Q.cone(4, 12, 0, 2, 4, 0, 16755766, GLOW));
        }));
  }
  (n.hp < n.max || h) &&
    a.meter(C.x, C.y, h ? 59 : 26, n.hp / n.max, n.hit > 0.04 ? '#ffcf82' : INK_RED, h ? 5 : 3.2);
}

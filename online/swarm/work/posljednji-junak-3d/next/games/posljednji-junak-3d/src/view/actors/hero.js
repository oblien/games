// Hero with ring, guard arc, beat marks and aim.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { HERO_COAT, drawFighter, yawOf } from './fighter.js';
import { lastYaw } from './gait.js';
import { INK_BLUE, INK_DARK, INK_GOLD, icon } from '../fx/overlay.js';
import { TAU } from '../kit/matter.js';
import { REVIVE_RANGE, REVIVE_SECONDS, STEP, WEAPONS, clamp, onBeat } from '../kit/original.js';

export function drawHero(t, e, n, i) {
  let { b: r, v: a } = t,
    s = r.c,
    o = t.at(e.hero),
    { vx: l, vy: d } = t.velocity(e.hero),
    c = e.number === 1,
    h = o.x,
    u = o.y,
    f = a.groundY(h, u),
    g = Math.hypot(l, d),
    b = g > 9,
    p = Math.atan2(l, d),
    m = e.duel,
    M = m?.swing === 'cut' && (m.animation > 0 || m.link > 0),
    x = !!m?.guard,
    v = x ? t.guard(e) : void 0,
    T = x || M ? 0 : e.weapon,
    A = (1 - t.fraction) * STEP,
    _ = T
      ? clamp(e.recoil / 0.22)
      : m
        ? m.animation && m.span
          ? clamp((m.animation - STEP + A) / m.span)
          : 0
        : clamp(e.swing / 0.26),
    E = b ? p : lastYaw(e.hero, c ? -0.52 : 0.48);
  e.dash > 0
    ? (E = yawOf(e.dashAngle))
    : m && (m.guard || m.animation)
      ? (E = yawOf(v?.angle ?? m.angle))
      : _ > 0
        ? (E = yawOf(T ? e.lastAim : e.direction))
        : i.look !== void 0
          ? (E = yawOf(i.look))
          : M && m.beat === 1 && m.link > 0.28 && (E = yawOf(m.angle));
  let L = !T && m?.contact ? t.reach(o, m.angle) : v?.range,
    y = c ? INK_GOLD : INK_BLUE,
    R = 1.09;
  if (
    (a.guard(h, f + 34, u, c ? 0 : 1),
    a.lamp(h - 16, f + 84, u + 56, c ? 124 : -120, !1, 2.64),
    a.sparks.add(h, f + 3, u, 35, 31, c ? 16758085 : 5561343, 0.27, -1.75, 0, !0),
    drawFighter(a, {
      x: h,
      y: f,
      z: u,
      key: e.hero,
      clock: t.clock,
      yaw: E,
      stride: p,
      size: R,
      travel: e.hero.travel,
      pace: clamp(g / 152),
      player: !0,
      coat: HERO_COAT[e.kit.hero],
      gun: T,
      attack: _,
      guard: x,
      range: L,
      across: !!m && m.beats === 1 && m.link > 0.112,
      beat: m?.swing === 'weapon' ? 3 : m?.beat,
      contact: m?.beat === 3 || m?.swing === 'weapon' ? 0.184 / 0.46 : 0.117 / 0.34,
      stagger: clamp(e.hit * 4),
      dash: e.dash > 0 ? clamp((e.dash + A) / 0.275) : 0,
      pose: e.hp ? void 0 : 'kneel',
      low: n,
    }),
    a.shadow.add(h, f + 3.43, u, 25, 25, 1183002, 0.82, 0.76, 0, !0),
    a.sparks.add(h, f + 4.1, u, 24, 24, c ? 16757554 : 5356543, 1, 0.827, 0, !0),
    !e.hp)
  ) {
    (r.circle(o, REVIVE_RANGE, '#ffa590ae', 2, 1, '#b1251b2f'),
      r.circle(o, 38, y, 4, e.aid / REVIVE_SECONDS),
      r.prompt(o, 57, '#ff946a', ($) => icon($, 'M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z', '#fff')));
    return;
  }
  if (
    m &&
    (x &&
      (r.circle(o, 42, '#072535', 5, 0.462, '', m.angle - 1.45, 9),
      r.circle(o, 42, m.success ? INK_GOLD : '#a7efff', 3, 0.462, '', m.angle - 1.45, 9),
      a.sparks.add(
        h + Math.cos(m.angle) * 21,
        f + 40,
        u + Math.sin(m.angle) * 21,
        27,
        27,
        m.success ? 16761953 : 7919615,
        0.39,
      )),
    m.beats || m.counter)
  ) {
    let $ = r.at(o, 99),
      j = r.c;
    (j.save(), j.translate($.x, $.y));
    for (let Q = 0; Q < 3; Q++) {
      (j.save(), j.translate((Q - 1) * 10, 0));
      let N = m.counter > 0 || (Q === m.beats && onBeat(m));
      (N && j.scale(1.32, 1.32),
        icon(
          j,
          'M0 -4L4 0L0 4L-4 0Z',
          N ? '#ffffdd' : Q < m.beats ? INK_GOLD : '#402e1a',
          N ? '#ff9e23' : INK_DARK,
          1.58,
        ),
        j.restore());
    }
    j.restore();
  }
  (e.haste && r.circle(o, 33, INK_GOLD, 2.4, e.haste / 7), e.slowed && r.circle(o, 38, '#c183fe', 3));
  let C = r.at(o, 90 + Math.sin(a.time * 3.81) * 1.89);
  if (
    (s.save(),
    s.translate(C.x, C.y),
    icon(s, 'M-7 -3L0 0L7 -3L0 5Z', y, INK_DARK, 1.67),
    s.restore(),
    i.look !== void 0)
  ) {
    let $ = i.look,
      j = WEAPONS[e.weapon].reach,
      Q = { x: h + Math.cos($) * j, y: u + Math.sin($) * j },
      N = r.at(o, 6),
      z = r.at(Q, 6);
    (s.setLineDash([7, 5]),
      r.line(N, z, y + 'ba', 1.5),
      s.setLineDash([]),
      e.weapon || r.circle(o, j, y + 'a5', 1.8, 0.551, '', $ - TAU * 0.275),
      r.ring(z.x, z.y, 6.65, y, 2));
  }
  if (e.recoil > 0.124 && e.weapon) {
    let $ = e.weapon === 2 ? 52 : 32,
      j = h + $ * Math.cos(e.lastAim),
      Q = u + $ * Math.sin(e.lastAim);
    (a.sparks.add(j, f + 50, Q, 25, 25, 16764256, 0.94), a.lamp(j, f + 46, Q, 117, !1, 3));
  }
}

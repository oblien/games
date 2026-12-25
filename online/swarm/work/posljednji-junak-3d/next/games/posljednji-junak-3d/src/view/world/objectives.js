// Letters, seals, fires, cart, flag, goal arrow, drops and special ground.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { drawFighter } from '../actors/fighter.js';
import { INK_BLUE, INK_GOLD, INK_RED, icon } from '../fx/overlay.js';
import { BRASS, CLOTH, FLAME, GLOW, METAL, TAU, WOOD, place, placeIn } from '../kit/matter.js';
import { MAPS, clamp, goalsOf, nextGoal } from '../kit/original.js';
import { GOLD, cart, cartWheel, drawFlame, flagPole, signalFire } from '../kit/props.js';

export function letterModel(t) {
  (t.block(0, 0, 0, 26, 17, 3, 16769701, CLOTH, 0.8),
    t.timber([-12, 7, 1.5], [0, -1, 1.5], 1.4, 0.8, 10185527, WOOD),
    t.timber([12, 7, 1.5], [0, -1, 1.5], 1.4, 0.8, 10185527, WOOD),
    t.oval(0, -1, 2.2, 3.1, 3.11, 1.42, 12326427, CLOTH, 7));
}

export function sealModel(t) {
  (t.cone(0, -2, 0, 11, 5, 11.9, GOLD, BRASS, 12),
    t.cone(0, 3, 0, 9.7, 1.63, 9.3, 11671320, METAL, 12),
    t.block(0, 5.1, 0, 4, 1.7, 14, 16701064, BRASS),
    t.block(0, 5.1, 0, 12, 1.7, 3.76, 16438902, BRASS));
}

export function edgeArrow(t, e) {
  let { v: n, c: i } = t,
    r = n.w,
    a = n.h,
    s = t.at(e, 38);
  if (s.x > 18 && s.x < r - 18 && s.y > 18 && s.y < a - 18) return;
  let o = s.x - r * 0.5,
    l = s.y - a * 0.5,
    d = Math.min((r * 0.5 - 55) / (Math.abs(o) || 1), (a * 0.335) / (Math.abs(l) || 1));
  if (d > 1) return;
  let c = Math.atan2(l, o),
    h = r * 0.5 + o * d,
    u = a * 0.5 + l * d;
  (i.save(),
    i.translate(h, u),
    i.rotate(c),
    icon(i, 'M16 -8L27 0L16 8L19 0Z', INK_GOLD, '#25160f', 1.65),
    i.rotate(-c),
    t.spot(0, 0, 15, '#0c1624e8'),
    t.ring(0, 0, 14, INK_GOLD, 1.66),
    icon(i, GOAL_ICON[e.kind], INK_GOLD),
    i.restore());
}

export function drawObjectives(t, e, n) {
  let i = e.quest;
  if (!i) return;
  let { v: r, c: a } = t,
    s = n ? 0 : r.time,
    o = nextGoal(e),
    l = MAPS[i.id];
  if (i.path.length) {
    let d = i.path[i.path.length - 1];
    (a.setLineDash([2, 8]),
      (a.lineDashOffset = -s * 18),
      t.trail([e.hero, ...i.path], 2, '#20140caa', 4),
      t.trail([e.hero, ...i.path], 2, '#ffdb8dce', 2.35),
      a.setLineDash([]),
      (a.lineDashOffset = 0),
      t.circle(d, 11, INK_GOLD, 2.2));
  }
  for (let d of goalsOf(e)) {
    let { x: c, y: h, kind: u, lit: f } = d,
      g = r.groundY(c, h);
    if (!r.visible(c, g, h, 158)) continue;
    let b = o?.index === d.index,
      p = u === 'seal',
      m = Math.sin(s * 3.74) * 2.9,
      M = p ? INK_BLUE : f ? '#8cda9e' : u === 'chief' ? INK_RED : INK_GOLD,
      x = GOAL_RADIUS[u],
      v = 74;
    switch (u) {
      case 'fire': {
        (r.put('signal' + f, place(c, g, h, 0, 0, 0, 1.48), (T) => signalFire(T, f)),
          r.contact(c, g, h, 30),
          f || d.progress > 0.03
            ? drawFlame(r, c, g + 39, h, 0.48 + 1.74 * d.progress, 69 + d.progress * 167)
            : r.lamp(c, g + 46, h, -105),
          (v = 87));
        break;
      }
      case 'letter':
        (r.contact(c, g, h, 21), r.put('note', place(c, g + 24 + m, h, -0.23, -0.69), letterModel));
        break;
      case 'seal':
        (r.contact(c, g, h, 22),
          r.put('mark', place(c, g + 21, h, s * 1.8, 1.08), sealModel),
          r.lamp(c, g + 32, h, -89),
          (v = 62));
        break;
      case 'scout':
        drawFighter(r, { x: c, y: g, z: h, yaw: 0.37, coat: 'scout', pose: 'kneel', size: 0.91, low: n });
        break;
      case 'chief':
        v = 132;
        break;
      case 'home':
      case 'flag':
        (r.put('standard', place(c, g, h), (T) => flagPole(T, 89)), (v = 110));
        break;
      case 'cart': {
        let T = (N) => {
            let z = 48,
              J = { x: c, y: h };
            for (let pe = i.leg + (N === 1 ? 1 : 0); l.stops[pe]; pe += N) {
              let me = l.stops[pe],
                Re = me.x - J.x,
                rt = me.y - J.y,
                ht = Math.hypot(Re, rt);
              if (ht >= z) return { x: J.x + (Re * z) / ht, y: J.y + (rt * z) / ht };
              ((z -= ht), (J = me));
            }
            return J;
          },
          A = T(1),
          _ = T(-1),
          E = Math.atan2(A.y - _.y, A.x - _.x),
          L = Math.cos(E),
          y = Math.sin(E),
          R = c + 39 * L,
          C = h + 39 * y,
          $ = Math.atan2(r.groundY(R + 16 * L, C + 16 * y) - r.groundY(R - 16 * L, C - 16 * y), 32),
          j = r.groundY(R, C),
          Q = place(R, j, C, -E, 0, $);
        r.put('provisions', Q, cart);
        for (let N of [-1, 1])
          for (let z of [-1, 1]) r.put('rim', placeIn(Q, z * 15, 11, N * 19, 0, 0, -i.distance / 11), cartWheel);
        (r.contact(R, j, C, 33), (v = 76));
        break;
      }
    }
    if (u === 'flag' || u === 'cart') {
      let T = t.at(d, v - 14);
      (t.meter(T.x, T.y, 64, d.progress, d.progress > 0.32 ? INK_GOLD : INK_RED, 6), (v += 16));
    }
    if (!f) {
      if (
        (r.sparks.add(c, g + 22, h, x * 0.52, 61, p ? 3262463 : 16756026, 0.21, -2),
        t.circle(d, x, '#27192176', 3.6, 1, M + (b ? '12' : '0b')),
        t.circle(d, x, M + (b ? 'd8' : '9c'), 1.62),
        b)
      ) {
        (t.circle(d, x - 5, M + 'a4', 1.4, 0.21, '', s * 0.48),
          t.circle(d, x - 5, M + 'a4', 1.4, 0.21, '', Math.PI + s * 0.48));
        for (let T = 0; T < 6; T++) {
          let A = (T / 6 + s * 0.39) % 1;
          r.sparks.add(
            c + Math.sin(T * 3 + s) * 13,
            g + A * v,
            h + Math.cos(T * 3) * 8,
            1.4,
            2.6,
            16767865,
            0.81 * (1 - A),
            -0.65,
          );
        }
      }
      if (
        (d.progress > 0 &&
          (u === 'fire' || u === 'home') &&
          t.circle(d, x - 2.8, INK_GOLD, 5, clamp(d.progress)),
        u !== 'chief')
      ) {
        let T = t.at(d, v),
          A = t.at(d, 0);
        T.y > 38 && !(T.y < 86 && Math.abs(T.x - r.w / 2) < r.w * 0.15)
          ? t.prompt(d, v, M, (_) => icon(_, GOAL_ICON[u], M), m)
          : A.y > 0 && A.x > 0 && A.x < r.w && t.prompt(d, -36, M, (_) => icon(_, GOAL_ICON[u], M), m);
      }
    }
  }
  o && edgeArrow(t, o);
  for (let [d, c] of i.team.entries()) {
    let h = Math.atan2(e.hero.x - c.x, e.hero.y - c.y);
    (drawFighter(r, {
      x: c.x,
      y: r.groundY(c.x, c.y),
      z: c.y,
      yaw: h,
      coat: 'scout',
      size: 0.82,
      key: c,
      clock: e.now,
      travel: c.travel,
      pace: 0.7,
      gun: 2,
      attack: c.swing,
      offset: d,
      low: n,
    }),
      t.circle(c, 17, '#aaffc181', 1.7));
  }
}

export function drawDrops(t, e, n) {
  let { v: i } = t,
    r = n ? 0 : i.time;
  for (let a of e.drops) {
    let { x: s, y: o, kind: l } = a,
      d = i.groundY(s, o);
    if (!i.visible(s, d, o, 31)) continue;
    let c = l === 'star',
      h = l === 'fruit',
      u = c ? 16759619 : h ? 16729393 : 5304063,
      f = c ? Math.min(1.24, 0.66 + a.value * 0.04) : 1.24,
      g = d + 8 + Math.sin(s + r * 4) * 2.7;
    (i.sparks.add(s, g, o, 14 * f, 16 * f, u, 0.49, -2.43),
      i.put('drop' + l, place(s, g, o, r * 2 + s, 0.12, 0, f), (b) => {
        c
          ? (b.cone(0, -6, 0, 0.1, 7, 5.1, 16755224, BRASS, 5),
            b.cone(0, 1, 0, 5.1, 6, 0, 16763198, GLOW, 5))
          : h
            ? (b.oval(0, 0, 0, 6, 6, 6, 12524053, CLOTH, 8),
              b.rod([0, 4, 0], [3, 8, 2], 1.86, 7199301, CLOTH))
            : b.cone(0, -3, 0, 6, 9, 5.9, 2862823, GLOW);
      }));
  }
  for (let a of e.zones) {
    let { x: s, y: o, r: l, kind: d } = a,
      c = i.groundY(s, o);
    if (!i.visible(s, c, o, l + 18)) continue;
    let h = d === 'spring' ? INK_BLUE : d === 'coal' ? '#ff8139' : '#dc9cff';
    (t.circle(a, l, h + '75', 1, 1, h + '15'), t.circle(a, l, h, 2.2, 1 - a.cool / 22));
    for (let u = 0; u < 7; u++) {
      let f = (u * TAU) / 7,
        g = l * 0.61 * Math.cos(f),
        b = l * 0.56 * Math.sin(f),
        p = i.groundY(s + g, o + b);
      d === 'coal'
        ? i.put('ember', place(s + g, p + 2, o + b, r + f), (m) => m.cone(0, 0, 0, 3, 8, 0, 16746007, FLAME))
        : i.sparks.add(
            s + g,
            p + 6 + 4 * Math.cos(u + r * 2),
            o + b,
            6,
            4,
            d === 'spring' ? 5303039 : 12473821,
            0.55,
          );
    }
    (d !== 'bog' && i.lamp(s, c + 38, o, d === 'spring' ? -126 : 119, !1, 0.8),
      t.prompt(a, 41, h, (u) =>
        icon(
          u,
          d === 'spring'
            ? 'M0 -9Q11 4 4 7Q0 10 -4 7Q-11 4 0 -9Z'
            : d === 'coal'
              ? GOAL_ICON.fire
              : 'M-8 -7L0 -1L8 -7V-2L0 4L-8 -2Z M-8 1L0 7L8 1V5L0 11L-8 5Z',
          h,
        ),
      ));
  }
}

export const GOAL_ICON = {
fire: 'M-1 -10Q7 -4 3 1Q6 0 6 -3Q11 6 2 9Q3 4 -1 2Q0 6 -2 9Q-11 6 -5 -4L-4 0Q1 -4 -1 -10Z',
cart: 'M-9 -6H9L7 3H-7Z M-8 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
flag: 'M-7 -9H-5V9H-7Z M-4 -8Q1 -11 8 -7L7 2Q1 -1 -4 2Z',
home: 'M0 -9L10 0H7V8H2V2H-2V8H-7V0H-10Z',
seal: 'M0 -10L3 -3L9 0L3 3L0 9L-3 3L-9 0L-3 -3Z',
letter: 'M-9 -6H9L0 0Z M-9 -3L0 3L9 -3V6H-9Z',
scout: 'M-4 -5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M-8 8Q-7 -5 3 1Q8 2 8 8Z',
chief: 'M-8 6L-10 -5L-4 -1L0 -8L4 -1L10 -5L8 6Z',
};
export const GOAL_RADIUS = { fire: 99, chief: 43, flag: 52, scout: 93, cart: 67, home: 85, letter: 59, seal: 63 };

import * as T from 'three';
import { Batch, materials } from './render.js';
import { roofs, bridges, objects, random, mix } from './district.js';
import { tile as t } from './ink.js';
const pi = Math.PI,
  half = pi / 2;
const iron = 0x493d48,
  black = 0x241d2c,
  silver = 0x8e8382,
  rust = 0xb85c35,
  gold = 0xffb03e,
  amber = 0xff9134,
  red = 0xff2914,
  blue = 0x37d9ef,
  warm = 0xffe28a;
export function district(scene) {
  const lamps = [],
    mats = { decorations: [] },
    b = new Batch(scene, mats),
    rand = random(2019);
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const put = (...args) => b.put(...args);
  const line = (...args) => b.line(...args);
  const lamp = (x, y, z, c, r, g) => lamps.push([x, y, z, c, r, g]);
  const glow = (x, y, z, d, c, g = 0.7, h = d) => put('glow', x, y, z, d, h, 1, c, 0, 0, 0, g);
  const box = (x, y, z, w, h, d, c, ry = 0, e = 0, rx = 0) => put('box', x, y, z, w, h, d, c, rx, ry, 0, e);
  const rod = (x, y, z, w, h, c, light = 0) => put('tube', x, y, z, w, h, w, c, 0, 0, 0, light);
  function frame(x, y, z, theta = 0) {
    const co = Math.cos(theta),
      si = Math.sin(theta);
    const p = (u, v, l) => [x + co * u + si * l, y + v, z - si * u + co * l];
    return {
      p,
      box: (u, v, l, w, h, d, c, e = 0, rx = 0) => box(...p(u, v, l), w, h, d, c, theta, e, rx),
      line: (v, w, r, c, e = 0) => line(p(...v), p(...w), r, c, e),
      disc: (u, v, l, r, h, c, e = 0) => rod(...p(u, v, l), r, h, c, e),
      sign: (id, u, v, l, w, h, e = 0, c = 0xffffff, rz = 0, yaw = 0) =>
        put('plane', ...p(u, v, l), w, h, 1, c, 0, theta + yaw, rz, e, id),
      lamp: (u, v, l, c, r, g) => lamp(...p(u, v, l), c, r, g),
      glow: (u, v, l, d, c, g, h) => glow(...p(u, v, l), d, c, g, h),
    };
  }
  function decoration(x, y, z, radius) {
    b.decoration = { x, y, z, radius, parts: [], hidden: false };
    mats.decorations.push(b.decoration);
  }
  function lantern(x, y, z, size, c = red, mark = true) {
    decoration(x, y - 0.15 * size, z, size * 0.88);
    const f = size;
    put('orb', x, y, z, f, f * 1.24, f, 0xffce98, 0, 0, 0, 0.98, mark ? t.ribs : t.lum);
    for (let i = -1; i <= 1; i += 2) rod(x, y + i * f * 0.578, z, f * 0.5, f * 0.14, black);
    rod(x, y - f * 0.82, z, 0.065 * f, 0.36 * f, rust);
    glow(x, y, z, f * 4.6, c, 0.87);
    b.decoration = null;
  }
  function wire(a, end, sag, count = 0, kind = 0) {
    const n = count || 9;
    let last = a;
    for (let i = 1; i <= n; i++) {
      const u = i / n,
        cur = [mix(a[0], end[0], u), mix(a[1], end[1], u) - 4 * sag * u * (1 - u), mix(a[2], end[2], u)];
      decoration(
        (cur[0] + last[0]) / 2,
        (cur[1] + last[1]) / 2,
        (cur[2] + last[2]) / 2,
        0.5 * Math.hypot(cur[0] - last[0], cur[1] - last[1], cur[2] - last[2]),
      );
      line(last, cur, count ? 0.022 : 0.035, black, 0, 'cable');
      b.decoration = null;
      last = cur;
      if (i === n || !count) continue;
      const [x, y, z] = cur;
      if (kind === 1) {
        lantern(x, y - 0.22, z, 0.35);
        if (i % 3 === 0) lamp(x, y - 0.6, z, red, 2, 1.3);
      } else if (kind === 2) {
        const size = 0.64 + rand() * 0.45;
        decoration(x, y - size * 0.5, z, size * 0.76);
        put(
          'box',
          x,
          y - size * 0.5,
          z,
          0.72,
          size,
          0.035,
          pick([0x8a6878, 0xe87955, 0xd4b983, 0x356692]),
          rand() * 0.23,
          0.08,
          rand() * 0.2,
        );
      } else {
        decoration(x, y - 0.12, z, 0.15);
        rod(x, y - 0.075, z, 0.048, 0.15, black);
        put('orb', x, y - 0.16, z, 0.09, 0.13, 0.09, warm, 0, 0, 0, 2);
        glow(x, y - 0.16, z, 0.82, amber, 0.85);
      }
      b.decoration = null;
    }
  }
  function rails(x, y, z, w, theta = 0, h = 0.81) {
    const a = frame(x, y, z, theta);
    for (let j = 0; j <= Math.ceil(w / 2); j++)
      a.disc(-w / 2 + (w * j) / Math.ceil(w / 2), h * 0.5, 0, 0.055, h, iron);
    for (const v of [0.45, 1]) a.line([-w / 2, h * v, 0], [w / 2, h * v, 0], 0.053, iron);
    a.box(0, 0.045, 0, w, 0.09, 0.12, 0x936256);
  }
  function planter(x, y, z, w = 1) {
    box(x, y + 0.21, z, w, 0.42, 0.49, 0x774035);
    box(x, y + 0.412, z, w + 0.055, 0.07, 0.53, 0xa3613e);
    leaves(x, y + 0.39, z, w);
  }
  function leaves(x, y, z, w) {
    for (let i = 0; i < 34; i++) {
      const a = rand() * 6.28,
        height = 0.28 + rand() * 0.65;
      put(
        'leaf',
        x + Math.cos(a) * w * rand() * 0.6,
        y + height * 0.31,
        z + 0.28 * Math.sin(a),
        0.18,
        height,
        0.095,
        pick([0x47774b, 0x899743, 0x46654a, 0x1f5550, 0x668747]),
        rand() * 0.9,
        a,
        rand() - 0.5,
      );
    }
  }
  function ac(f, x, y, z, w, h, depth = 0.46) {
    f.box(x, y, z, w, h, depth, 0xa19683);
    f.box(x, y - h * 0.49, z, w + 0.025, 0.045, depth + 0.025, iron);
    f.sign(t.fan, x - w * 0.15, y, z + depth * 0.51, h * 0.9, h * 0.9, 0.05);
    f.sign(t.panel, x + w * 0.35, y - 0.06, z + depth * 0.511, w * 0.21, h * 0.73);
    f.box(x + w * 0.39, y + h * 0.35, z + depth * 0.52, 0.094, 0.035, 0.01, 0x69ffa4, 1.5);
    for (const dx of [-0.35, 0.35]) f.box(x + dx * w, y - h * 0.57, z, 0.065, 0.09, depth + 0.15, black);
  }
  function booth(o) {
    const { x, z, b: y, w, d, h, angle, style } = o;
    const theta = angle * half,
      W = angle % 2 ? d : w,
      D = angle % 2 ? w : d,
      base = frame(x, y, z, theta);
    const f = frame(...base.p(0, 0, D * 0.5), theta);
    const color = [0xb58a67, 0x873944, 0x89787a, 0x534e69, 0x456762][style];
    const col = [gold, red, 0x50ebe1, 0x70a7ff, 0xff7a37][style],
      white = [0xffdc86, 0xff5634, 0x7affeb, 0x91ceff, 0xffbd5a][style];
    base.box(0, h / 2, 0, W, h, D, color);
    base.box(0, h - 0.06, 0, W + 0.18, 0.17, D + 0.18, iron);
    for (const sign of [-1, 1]) {
      const side = frame(...base.p((sign * W) / 2, 0, 0), theta + sign * half);
      side.box(0, 0.23, 0, D, 0.45, 0.12, iron);
      side.disc(-0.35 * D, h / 2, 0.095, 0.16, h, iron);
      side.sign(t.shutter, 0.1, 1.04, 0.022, D * 0.59, 1.95);
      side.box(0.1, 2.1, 0.07, D * 0.78, 0.18, 0.23, black);
      side.box(0.1, 2.08, 0.22, D * 0.69, 0.046, 0.09, white, 1.8);
      side.lamp(0, 1.42, 0.61, col, 1.64, 1.76);
      side.glow(0.1, 2.07, 0.33, 1.9, col, 0.49);
      for (let q = 3.1; q < h - 0.4; q += 1.55) {
        ac(side, 0, q, 0.21, 1.18, 0.79);
        side.box(0, q + 0.71, 0.08, D, 0.09, 0.2, silver);
      }
    }
    for (let j = 0; j < W; j += 1.05) f.box(j - W * 0.5, 0.17, 0.054, 0.99, 0.3, 0.16, iron);
    for (let j = -1; j <= 1; j += 2) {
      const u = j * (W * 0.5 - 0.18);
      f.disc(u, h * 0.5, 0.12, 0.17, h, iron);
      f.disc(u - j * 0.17, h * 0.5, 0.1, 0.057, h, silver);
      for (let i = 0.24; i < h; i += 0.86) f.disc(u, i, 0.12, 0.196, 0.085, 0x736060);
    }
    if (W > 6) {
      for (let i = -1; i <= 1; i++) {
        const u = i * W * 0.27,
          span = W * 0.25;
        f.box(u, 1.11, 0.064, span, 2.2, 0.12, black);
        if (!i) {
          f.sign(t.shutter, u, 1.1, 0.142, span - 0.1, 2.12);
        } else {
          f.sign(t.window, u, 1.39, 0.141, span - 0.11, 1.2, 0.59, white);
          for (let j = 0; j < 7; j++)
            f.box(u + ((j - 3) * span) / 7, 0.437, 0.14, span / 7 - 0.014, 0.8, 0.046, 0x77402d);
          f.box(u, 0.88, 0.25, span, 0.17, 0.39, 0x764331);
          for (let j = 0; j < 12; j++) {
            const a = u + (rand() - 0.5) * (span - 0.15),
              b = 0.08 + rand() * 0.28;
            const hue = pick([0x754b2f, 0x346052, 0xbda868, 0x46465d]);
            f.disc(a, 0.98 + b * 0.43, 0.25, 0.086, b, hue);
            f.disc(a, 1 + b, 0.25, 0.048, 0.09, hue);
          }
        }
        f.box(u, 2.38, 0.14, span + 0.13, 0.53, 0.27, black);
        f.sign([t.menu, style ? t.wall : t.shop, t.walk][i + 1], u, 2.38, 0.281, span, 0.46, i ? 0.37 : 1.04);
        f.lamp(u, 1.64, 0.92, col, 1.82, i ? 2.08 : 2.9);
        f.glow(u, 2.35, 0.51, 3.55, col, 0.45, 2.5);
      }
      for (let j = 0; j < 19; j++) {
        const u = ((j - 9) * W) / 19;
        f.box(u, 2.78, 0.52, W / 19 + 0.004, 0.061, 1.38, j % 2 ? color : 0xc2a06f, 0, 0.24);
        f.box(u, 2.48, 1.18, W / 19, 0.24, 0.055, j % 2 ? color : 0xcab992);
      }
      f.box(0, 2.34, 1.13, W, 0.055, 0.069, white, 1.57);
      for (let j = -2; j <= 2; j++) {
        f.line([j * 1.94, 2, 0.15], [j * 1.94, 2.47, 1.2], 0.044, iron);
        if (j !== 0) lantern(...f.p(j * 1.94, 2.01, 1.3), 0.45, col, style === 1);
      }
    } else {
      const v = Math.min(2.46, h - 0.34);
      f.sign(t.window, 0, 1.21, 0.021, W * 0.67, 1.47, 0.36, white);
      f.box(0, v, 0.08, W * 0.84, 0.65, 0.16, black);
      f.sign([t.walk, t.wall, t.shop, t.walk, t.gate][style], 0, v, 0.17, W * 0.81, 0.58, 1.2);
      f.lamp(0, 1.63, 0.69, col, 2.15, 3.24);
      f.glow(0, v, 0.29, 3.8, col, 0.52);
      for (let k = 0; k < 4; k++) f.disc((k - 1.5) * W * 0.19, 1.1, 0.11, 0.08, 1.95, iron);
    }
    for (let y = 3.68; y < h - 0.38; y += 1.74) {
      f.box(0, y - 0.8, 0.03, W, 0.098, 0.26, iron);
      for (let u = -W / 2 + 1.23; u < W / 2 - 0.6; u += 1.78) {
        if (rand() > 0.36) {
          f.box(u, y, 0.02, 1.48, 1.26, 0.1, iron);
          f.sign(t.window, u, y, 0.1, 1.28, 1.14, rand() * 0.62, pick([white, warm, 0xc0e4ff]));
        } else ac(f, u, y, 0.28, 1.3, 0.91);
      }
      if (y < 5 && W > 5) rails(...f.p(0, y - 0.63, 0.39), W - 0.82, theta, 0.65);
    }
    for (let i = 0; i < 12; i++) {
      const x = pick([-1, 1]) * (W * 0.435 - rand() * 0.23);
      f.sign(
        t.poster + (i % 4),
        x,
        0.38 + rand() * 1.42,
        0.15 + i * 0.002,
        0.24 + rand() * 0.18,
        0.4 + rand() * 0.18,
        0,
        0xffffff,
        rand() * 0.38 - 0.19,
      );
    }
    if (h > 4) {
      const u = W * 0.29;
      f.box(u, 3.96, 0.97, 0.94, 2.62, 0.21, iron);
      f.sign([t.red, t.wash, t.tea, t.radio, t.moon][style], u, 3.96, 1.09, 0.85, 2.47, 1.18);
      f.box(u, 4.87, 0.58, 0.06, 0.12, 1, black);
      f.lamp(u, 3.81, 1.26, style === 1 ? blue : red, 2, 3.2);
      f.glow(u, 3.81, 1.24, 2.9, style === 1 ? blue : red, 0.52);
    }
  }

  for (const o of roofs) {
    const { x, z, w, d, top: y } = o;
    box(x, y - 7.5, z, w, 14.95, d, 0x524955);
    put('box', x, y - 0.025, z, w, 0.05, d, 0x60545d, 0, 0, 0, 0, 0, 1);
    for (let j = 0; j < 4; j++) {
      const theta = j * half,
        L = j % 2 ? d : w,
        A = j % 2 ? w : d;
      const base = frame(x, y, z, theta);
      const f = frame(...base.p(0, 0, A / 2), theta);
      for (let i = 0; i < 5; i++) {
        f.box(0, -0.22 - i * 2.7, 0.1, L, 0.26, 0.23, iron);
        for (let u = -L / 2 + 1; u < L / 2 - 0.71; u += 2.43) {
          f.sign(
            t.window,
            u,
            -1.34 - i * 2.7,
            0.025,
            1.63,
            1.44,
            0.15 + rand() * 0.65,
            pick([0xff9857, 0xbd4156, 0x4c81ac, 0x503047]),
          );
        }
      }
      f.line([-L / 2, 0.006, -0.12], [L / 2, 0.006, -0.12], 0.02, 0xff8844, 0.48);
    }
    if (z === 3) rails(x, y, 12.95, w, 0);
    else rails(x, y, -20.95, w, 0);
    if (x !== 0) rails(Math.sign(x) * 20.45, y, z, d, half);
  }
  for (const o of bridges) {
    const { x, z, axis, width, from, to, len } = o;
    const f = frame(x, 0, z, axis === 'x' ? half : 0);
    const n = Math.ceil(len / 0.21),
      slope = -Math.atan2(to - from, len);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n;
      f.box(
        0,
        mix(from, to, a) - 0.056,
        (a - 0.5) * len,
        width,
        0.1,
        Math.hypot(len, to - from) / n - 0.009,
        pick([0x84604b, 0x995735, 0x905e41]),
        0,
        slope,
      );
    }
    for (const sign of [-1, 1]) {
      f.line([(sign * width) / 2, from, -len / 2], [(sign * width) / 2, to, len / 2], 0.109, rust);
      f.line(
        [(sign * width) / 2, from + 0.04, -len / 2],
        [(sign * width) / 2, to + 0.04, len / 2],
        0.043,
        warm,
        1.15,
      );
      for (let j = 0; j <= 1; j++) {
        const v = j ? to : from;
        f.disc((sign * width) / 2, v + 0.22, (j - 0.5) * len, 0.13, 0.44, iron);
        f.disc((sign * width) / 2, v + 0.42, (j - 0.5) * len, 0.132, 0.16, warm, 1.5);
        f.glow((sign * width) / 2, v + 0.45, (j - 0.5) * len, 1.4, gold, 0.89);
      }
    }
    lamp(x, (from + to) / 2 + 0.7, z, amber, 1.94, 1.23);
  }
  for (const o of objects) {
    const { type, x, z, b: y, angle, w, d, h } = o;
    const a = angle * half,
      W = angle % 2 ? d : w,
      D = angle % 2 ? w : d;
    const f = frame(x, y, z, a);
    if (type === 'shop') booth(o);
    if (type === 'fan') ac(f, 0, h * 0.54, 0, W, h * 0.91, D);
    // A brass pull at the lip is shared by the usable containers. There is
    // no light or animation tied to occupancy.
    if (type === 'nest' && o.style === 'Basket') {
      f.disc(0, 0.5, 0, 0.95, 0.94, 0x885738);
      for (let j = 0; j < 7; j++) f.disc(0, 0.14 + j * 0.13, 0, 0.978, 0.044, j % 2 ? 0xa36938 : 0xb88658);
      for (let j = 0; j < 10; j++) {
        const a = (j * pi) / 5;
        f.box(0.469 * Math.cos(a), 0.49, 0.469 * Math.sin(a), 0.048, 0.91, 0.048, 0x5c3122);
      }
      f.disc(0, h - 0.06, 0, 1.055, 0.126, 0xbd8451);
      f.disc(0, h - 0.13, 0, 1.026, 0.03, black);
      f.box(0, 0.72, 0.477, 0.27, 0.12, 0.042, 0x3c202a);
      f.box(0, 0.73, 0.507, 0.18, 0.04, 0.034, gold, 0.12);
    } else if (type === 'nest' && o.style === 'Locker') {
      f.box(0, h / 2, 0, W, h, D, 0x2d545c);
      f.box(0, h - 0.03, 0, W + 0.035, 0.08, D + 0.04, 0x558281);
      for (const side of [-1, 1]) {
        f.box(0.24 * side, 0.834, 0.53, 0.45, 1.5, 0.04, 0x527777);
        for (let j = 0; j < 4; j++)
          f.box(0.24 * side, 1.21 + j * 0.072, 0.558, 0.305, 0.025, 0.022, 0x20343d);
        f.box(0.09 * side, 0.785, 0.575, 0.04, 0.23, 0.06, 0xe29d55, 0.14);
      }
      f.sign(t.sticker, 0.265, 0.53, 0.566, 0.28, 0.26, 0.12);
      f.box(0, 0.056, 0, W + 0.05, 0.106, D + 0.03, iron);
    } else if (type === 'nest' && o.style === 'Fish cooler') {
      f.box(0, h * 0.48, 0, W, h * 0.93, D, 0x37658a);
      f.box(0, h - 0.052, 0, W + 0.045, 0.113, D + 0.045, 0xffdda2);
      f.box(0, 0.091, 0, W + 0.01, 0.066, D + 0.01, 0xb0c3ca);
      for (const u of [-0.35, 0.35]) f.box(u, h - 0.127, 0.53, 0.112, 0.23, 0.07, 0xd18c45);
      f.box(0, 0.453, 0.54, 0.39, 0.089, 0.056, 0x84b9d1);
      f.sign(t.sticker, -0.222, 0.285, 0.541, 0.26, 0.25, 0.08);
    } else if (type === 'nest' && o.style === 'Tea chest') {
      f.box(0, h * 0.5, 0, W, h, D, 0x662632);
      for (const dir of [0, 1, 2, 3]) {
        const face = frame(x, y, z, half * dir);
        for (const v of [0.085, 0.71, 0.9]) face.box(0, v, 0.527, W + 0.035, 0.049, 0.043, 0xba7c41, 0.1);
        for (const k of [-1, 1]) face.box(0.429 * k, 0.47, 0.525, 0.042, 0.86, 0.036, 0x351b22);
        face.box(0, 0.663, 0.562, 0.15, 0.198, 0.027, 0xe8a95a, 0.14);
        face.box(0, 0.638, 0.584, 0.035, 0.065, 0.022, black);
        face.sign(t.sticker, 0.26, 0.356, 0.539, 0.256, 0.32, 0.065);
      }
      f.box(0, h + 0.016, 0, W + 0.05, 0.05, D + 0.05, 0x812d29);
    } else if (type === 'crate' || type === 'nest') {
      const nest = type === 'nest',
        cols = [0x9f4334, 0xa75135, 0x93503c],
        c = nest ? 0x946335 : pick(cols);
      box(x, y + h / 2, z, w, h, d, c);
      for (let i = 0; i < 4; i++) {
        const side = frame(x, y, z, half * i);
        side.sign(
          nest ? t.carton : t.crate,
          0,
          h * 0.5,
          (i % 2 ? w : d) * 0.5 + 0.003,
          i % 2 ? d : w,
          h,
          0.02,
        );
      }
      if (nest) {
        f.box(0, h, 0.0, W + 0.02, 0.035, D + 0.02, 0xb68850);
        f.box(0, h + 0.016, 0, 0.115, 0.012, D, 0xdeb97b);
        f.sign(t.sticker, 0, 0.405, 0.535, 0.363, 0.32, 0.09);
        f.box(0, 0.82, 0.52, 0.62, 0.083, 0.012, black);
      } else {
        f.box(0, h, 0, w, 0.054, d, 0x9a5832);
        for (let k = 0; k < 6; k++) f.box(((k - 2.5) * w) / 6, h + 0.028, 0, 0.009, 0.009, d, black);
        f.box(0, h - 0.144, 0.437, 0.24, 0.06, 0.044, gold, 0.18);
      }
    }
    if (type === 'duct') {
      f.box(0, h * 0.5, 0, w, h, d, 0x766f7a);
      for (let j = 0; j <= 3; j++)
        f.box(((j - 1.5) * (w - 0.07)) / 3, h * 0.5, 0, 0.04, h + 0.06, d + 0.04, 0x51474c);
      for (const a of [0, pi])
        frame(x, y, z, a).sign(t.panel, 0, h * 0.5, d * 0.5 + 0.003, w * 0.88, h * 0.84);
    }
    if (type === 'planter') planter(x, y, z, w);
    if (type === 'tank') {
      put('drum', x, y + h * 0.51, z, w, h * 0.93, w, 0x92674e);
      for (let i = 0; i <= 6; i++) rod(x, y + 0.22 + i * 0.572, z, w + 0.105, 0.086, iron);
      rod(x, y + h - 0.075, z, w + 0.07, 0.15, silver);
      rod(x, y + h + 0.09, z, 0.67, 0.16, black);
      for (let u of [-0.22, 0.22]) f.disc(u, h * 0.5, 1.17, 0.064, h, iron);
      for (let i = 0; i < 13; i++)
        f.line([-0.24, 0.2 + i * 0.28, 1.17], [0.24, 0.2 + i * 0.28, 1.17], 0.038, rust);
      f.sign(t.sticker, 0.0, 1.76, -1.11, 0.8, 0.9, 0, 0xffffff, 0, pi);
    }
  }
  // Market lighting and the overhead service gantry.
  for (const x of [-2.27, 2.27]) {
    rod(x, 1.82, -6.5, 0.165, 3.64, rust);
    rod(x, 0.33, -6.5, 0.33, 0.68, iron);
    rod(x, 0.63, -6.5, 0.35, 0.081, amber, 0.92);
    lantern(x, 2.56, -6.17, 0.57);
    lamp(x, 1.9, -6.1, red, 2, 2.26);
  }
  box(0, 3.59, -6.5, 5.75, 0.19, 0.3, iron);
  box(0, 3.66, -6.5, 6.51, 0.072, 0.63, 0xbd4732);
  box(0, 3.44, -6.5, 2.31, 0.86, 0.27, black);
  for (const a of [0, pi]) frame(0, 3.44, -6.5, a).sign(t.gate, 0, 0, 0.15, 2.2, 0.73, 1.22);
  glow(0, 3.39, -6.22, 5, gold, 0.62, 3);
  lamp(0, 2.55, -6.43, amber, 2.6, 2.1);
  wire([-4, 4.87, 4], [4, 4.15, 3.3], 1.28, 12, 1);
  wire([-4, 5.75, -1.26], [4, 5.15, 0.85], 1.25, 17);
  wire([-4, 4.76, -1.26], [4, 4.83, 1.28], 0.92, 12, 1);
  wire([-4, 5.9, 6.22], [4, 5.15, 5.8], 1.12, 19);
  for (let i = 0; i < 6; i++)
    wire([-4, 6.9 + rand() * 1.5, rand() * 8 - 1], [4, 4.9 + rand() * 1.5, rand() * 9 - 2], 1 + rand());
  for (const z of [-18.5, -12, 9.3]) {
    wire([-20, 7.36, z], [-4, 6.31, z + 0.1], 2, 19, z === 9.3 ? 0 : 1);
    wire([4, 6.33, z], [20, 6.95, z + 2], 2.42, 22, z === 9.3 ? 1 : 0);
  }
  for (let i = 0; i < 4; i++) wire([-18, 4.25, -15 + i * 1.12], [-11, 4.3, -15 + i * 1.12], 0.73, 9, 2);
  // Suspended shop signs project into the lane.
  for (const [x, y, z, id, c] of [
    [-2.47, 3.68, 5.52, t.noodles, red],
    [2.43, 3.54, 4.46, t.koi, amber],
    [-2.73, 3.64, -1.45, t.fish, blue],
    [2.56, 4.2, -1.14, t.moon, red],
  ]) {
    const dir = Math.sign(x);
    box(x, y, z, 1.32, 1.39, 0.21, black);
    for (const a of [0, pi]) frame(x, y, z, a).sign(id, 0, 0, 0.12, 1.24, 1.31, 1.1);
    for (const q of [-1, 1]) box(x + dir * 0.77, y + 0.58 * q, z, 1.54, 0.056, 0.075, iron);
    glow(x, y, z + 0.25, 4, c, 0.64);
    lamp(x, y, z + 0.45, c, 2, 2.4);
  }
  for (const sign of [-1, 1]) {
    const f = frame(sign * 2.34, 0, 3, -sign * half);
    f.line([-3, 0.007, 0], [4, 0.007, 0], 0.022, 0xd18d51, 0.22);
    for (let i = 0; i < 31; i++) f.box(i * 0.275 - 4, 0.011, -0.11, 0.17, 0.011, 0.16, 0x312332);
    for (let i = 0; i < 9; i++) {
      const q = (i - 4) * 0.123;
      box(q + sign * 0.72, 0.009, 7.34, 0.058, 0.009, 0.31, 0xc0ad95);
    }
    for (const z of [6.8, -1.49]) {
      const a = frame(sign * 3.13, 0, z, -sign * half);
      for (let i = 0; i < 3; i++) {
        const p = 0.53 + i * 0.085;
        a.line([0, p, 0], [0, p, 1.04], 0.057, iron);
      }
    }
  }
  for (const [x, y, z, c] of [
    [0, 2, 10, amber],
    [-14, 3, 7, 0xad6bb4],
    [-14, 3, -5, amber],
    [17, 3, 1, blue],
    [12, 3, 8, amber],
    [18, 4, -13, amber],
    [-13, 4, -15, 0x77ddff],
    [-2, 4, -19, red],
    [0, 4, -10, blue],
  ]) {
    lamp(x, y, z, c, 4, 1.74);
  }

  // Tower walls recede into damp haze. Their windows are cut from an atlas.
  for (let face = 0; face < 4; face++) {
    const yaw = face * half;
    const outer = frame(0, 0, -4, yaw);
    for (let i = -5; i <= 5; i++) {
      const [x, y, z] = outer.p(i * 7.7, 0, -(face % 2 ? 25 : 22) - rand() * 6.7);
      const f = frame(x, y, z, yaw),
        h = 8 + rand() * 22;
      const front = pick([0x77515b, 0x76505b, 0x8e6060, 0x595264, 0x915a50]);
      f.box(0, (h - 18) / 2, -3.96, 7.62, 18 + h, 7.91, front);
      for (let k = -8; k < h - 1; k += 2.67) {
        f.box(0, k - 0.93, 0.12, 7.61, 0.12, 0.43, iron);
        for (let q = -1; q <= 1; q++) {
          const c = pick([0xffae56, 0xff6838, 0x9cdbfc, 0xffdba6, 0xffcf82]);
          f.sign(t.window, q * 2.35, k, 0.037, 1.79, 1.49, rand() > 0.42 ? 0.29 + rand() * 0.84 : 0.04, c);
          if (rand() < 0.25) f.box(q * 2.35, k - 0.74, 0.23, 1.9, 0.13, 0.43, iron);
        }
        if (k < 11 && rand() < 0.48) ac(f, rand() > 0.5 ? 2.45 : -2.45, k + 0.21, 0.35, 1.04, 0.73);
      }
      f.disc(-3.43, h * 0.5, 0.13, 0.21, h, iron);
      f.disc(3.55, h * 0.5, 0.17, 0.12, h, black);
      f.disc(0.2, h + 1.85, 0, 0.068, 4, iron);
      f.disc(0.2, h + 3.82, 0, 0.16, 0.17, red, 2);
      if (i % 2 === 0) {
        const y0 = rand() * 6 + 3.7;
        f.box(2.12, y0, 0.31, 1.66, 6.9, 0.48, black);
        f.sign(pick([t.tea, t.wash, t.red, t.radio, t.moon]), 2.12, y0, 0.585, 1.48, 6.78, 1.23);
        f.glow(2.12, y0, 1.04, 8, rand() < 0.5 ? red : blue, 0.78, 11);
        wire(f.p(-3.3, y0 + 2, 0.2), f.p(8.7, y0 + 2.7, 2.4), 2.1);
      }
      if (i % 3 === 0) wire(f.p(0, h * 0.53, 0), outer.p(i * 6, 7, -4), 2.83, 0);
    }
  }
  // Rooftop service stacks, blinking aviation lamps and utility runs.
  for (const [x, z, y] of [
    [-18, 2, 5.1],
    [19, 10, 5.6],
    [5, 11, 2.38],
    [-4, -17, 6.7],
    [18, -20, 4.96],
  ]) {
    for (const dx of [-0.42, 0.42]) rod(x + dx, y + 2, z, 0.088, 4, silver);
    for (let i = 0; i < 8; i++) {
      const g = i % 2 ? 1 : -1;
      line([x - 0.42 * g, y + i * 0.5, z], [x + 0.42 * g, y + (i + 1) * 0.5, z], 0.05, rust);
    }
    rod(x, y + 5, z, 0.063, 3.8, iron);
    rod(x, y + 6.9, z, 0.19, 0.28, red, 2.2);
    glow(x, y + 6.9, z, 1.7, red, 1.25);
    for (let i = 0; i < 5; i++) box(x, y + 4.38 + i * 0.36, z, 1.39 - i * 0.19, 0.052, 0.049, silver);
  }
  // Scatter paper and small debris away from the sprint lanes.
  for (const roof of roofs) {
    for (let i = 0; i < 32; i++) {
      const x = roof.x + (rand() - 0.5) * (roof.w - 0.5),
        z = roof.z + (rand() - 0.5) * roof.d;
      if (Math.abs(x) < 1.17) continue;
      if (rand() < 0.29)
        put('tube', x, roof.top + 0.063, z, 0.095, 0.19, 0.095, pick([rust, silver, red]), half, rand() * 6);
      else
        box(
          x,
          roof.top + 0.008,
          z,
          0.07 + rand() * 0.18,
          0.005,
          0.14 + rand() * 0.14,
          pick([0x978176, 0x67525b, 0xc0ad8e]),
          rand() * 6,
        );
    }
  }
  Object.assign(mats, materials(lamps));
  b.end();
  return mats;
}

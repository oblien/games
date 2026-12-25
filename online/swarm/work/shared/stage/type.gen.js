/* ---------------------------------------------------------------- type foundry
 * Lettering that looks the same on every device without shipping a font file. Letters are skeletons, a pen with a shape
 * walks along them, and the outlines become a small TrueType font in memory. About ten milliseconds per typeface.
 *
 * Skeleton: 'width stroke|stroke'. Points are x,y with 0 to 1 from the baseline to the letter height. 'o' rounds a corner,
 * '*' closes a stroke, a single point is a dot. */
const UPPER = {
  A: '1.06 0,0 .5,1 1,0|.19,.3 .81,.3',
  B: '.98 0,0 0,1 .92,1o .92,.54o 0,.54|.5,.54 1,.54o 1,0o 0,0',
  C: '.98 1,.74 1,1o 0,1o 0,0o 1,0o 1,.26',
  D: '1.02 *0,0 0,1 1,1o 1,0o',
  E: '.84 1,1 0,1 0,0 1,0|0,.52 .86,.52',
  F: '.82 1,1 0,1 0,0|0,.5 .86,.5',
  G: '1.02 1,.76 1,1o 0,1o 0,0o 1,0o 1,.46 .56,.46',
  H: '1.02 0,1 0,0|1,1 1,0|0,.52 1,.52',
  I: '0 0,1 0,0',
  J: '.8 1,1 1,0o 0,0o 0,.3',
  K: '1.02 0,1 0,0|1,1 .04,.4|.34,.6 1,0',
  L: '.8 0,1 0,0 1,0',
  M: '1.3 0,0 0,1 .5,.3 1,1 1,0',
  N: '1.06 0,0 0,1 1,0 1,1',
  O: '1.04 *0,0o 0,1o 1,1o 1,0o',
  P: '.98 0,0 0,1 1,1o 1,.42o 0,.42',
  Q: '1.04 *0,0o 0,1o 1,1o 1,0o|.6,.3 1.06,-.1',
  R: '1.02 0,0 0,1 1,1o 1,.44o 0,.44|.5,.44 1,0',
  S: '.96 1,.78 1,1o 0,1o 0,.53o 1,.53o 1,0o 0,0o 0,.22',
  T: '.98 0,1 1,1|.5,1 .5,0',
  U: '1.02 0,1 0,0o 1,0o 1,1',
  V: '1.06 0,1 .5,0 1,1',
  W: '1.46 0,1 .25,0 .5,.74 .75,0 1,1',
  X: '1.04 0,1 1,0|1,1 0,0',
  Y: '1.04 0,1 .5,.46 1,1|.5,.46 .5,0',
  Z: '.94 0,1 1,1 0,0 1,0',
};
const DIGITS = {
  0: '.94 *0,0o 0,1o 1,1o 1,0o',
  1: '.46 0,.74 .8,1 .8,0',
  2: '.9 0,.72 0,1o 1,1o 1,.56o 0,0 1,0',
  3: '.9 0,.8 0,1o .94,1o .94,.54o .4,.54|.4,.54 1,.54o 1,0o 0,0o 0,.2',
  4: '.98 .74,0 .74,1 0,.26 1,.26',
  5: '.9 .94,1 .08,1 .04,.58 1,.58o 1,0o 0,0o 0,.2',
  6: '.92 .92,.84 .92,1o 0,1o 0,0o 1,0o 1,.57o 0,.57o',
  7: '.86 0,1 1,1 .34,0',
  8: '.94 *.06,.54o .06,1o .94,1o .94,.54o|*0,0o 0,.54o 1,.54o 1,0o',
  9: '.92 .08,.16 .08,0o 1,0o 1,1o 0,1o 0,.43o 1,.43o',
};
const SIGNS = {
  '!': '0 0,1 0,.36|0,0',
  '?': '.8 0,.74 0,1o 1,1o 1,.54o .5,.54o .5,.32|.5,0',
  '.': '0 0,0',
  ',': '.1 1,.02 0,-.15',
  ':': '0 0,.04|0,.6',
  ';': '.1 1,.6|1,.02 0,-.15',
  '-': '.52 0,.42 1,.42',
  '+': '.8 0,.42 1,.42|.5,.76 .5,.08',
  '=': '.78 0,.6 1,.6|0,.26 1,.26',
  '/': '.72 0,-.06 1,1.06',
  "'": '0 0,1 0,.76',
  '"': '.34 0,1 0,.76|1,1 1,.76',
  '(': '.34 1,1.1 0,.9o 0,.1o 1,-.1',
  ')': '.34 0,1.1 1,.9o 1,.1o 0,-.1',
  '&': '1.1 1,0 .14,.66o .14,1o .7,1o .7,.66o 0,.42o 0,0o .78,0o 1,.42',
  '%': '1.2 .9,1 .1,0|*0,.6o 0,1o .32,1o .32,.6o|*.68,0o .68,.4o 1,.4o 1,0o',
  '#': '1.1 .24,0 .4,1|.6,0 .76,1|0,.32 .94,.32|.06,.68 1,.68',
  '*': '.6 .5,1 .5,.5|0,.88 1,.62|1,.88 0,.62',
  '×': '.86 0,.04 1,.78|0,.78 1,.04',
  '·': '0 0,.42',
  '…': '1.1 0,0|.5,0|1,0',
};
const SAME = { '–': '-', '—': '-', '’': "'", '‘': "'", '“': '"', '”': '"' };
// Real lower case. 1 is the x-height here.
const LOWER = {
  a: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,0',
  b: '1 *0,0o 0,1o 1,1o 1,0o|0,1.44 0,0',
  c: '.9 1,.74 1,1o 0,1o 0,0o 1,0o 1,.26',
  d: '1 *0,0o 0,1o 1,1o 1,0o|1,1.44 1,0',
  e: '.98 0,.5 1,.5 1,1o 0,1o 0,0o 1,0o 1,.16',
  f: '.62 1,1.44 .42,1.44o .42,0|0,.96 .96,.96',
  g: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,-.4o .06,-.4',
  h: '.98 0,1.44 0,0|0,.5 0,1o 1,1o 1,0',
  i: '0 0,1 0,0|0,1.48',
  ı: '0 0,1 0,0',
  j: '.36 1,1 1,-.4o 0,-.4|1,1.48',
  k: '.94 0,1.44 0,0|1,1 .06,.4|.36,.6 1,0',
  l: '.52 0,1.44 0,0o 1,0',
  m: '1.56 0,1 0,0|0,.5 0,1o .5,1o .5,0|.5,.5 .5,1o 1,1o 1,0',
  n: '.98 0,1 0,0|0,.5 0,1o 1,1o 1,0',
  o: '1.02 *0,0o 0,1o 1,1o 1,0o',
  p: '1 *0,0o 0,1o 1,1o 1,0o|0,1 0,-.42',
  q: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,-.42',
  r: '.62 0,1 0,0|0,.5 0,1o 1,1',
  s: '.88 1,.8 1,1o 0,1o 0,.52o 1,.52o 1,0o 0,0o 0,.2',
  t: '.66 .4,1.36 .4,0o 1,0|0,.98 .96,.98',
  u: '.98 0,1 0,0o 1,0o 1,.5|1,1 1,0',
  v: '.98 0,1 .5,0 1,1',
  w: '1.44 0,1 .25,0 .5,.8 .75,0 1,1',
  x: '.96 0,1 1,0|1,1 0,0',
  y: '.98 0,1 .5,.06|1,1 .32,-.42',
  z: '.88 0,1 1,1 0,0 1,0',
};
// Accents around x = 0, from their lower edge at 0 to 1. A minus sign puts them under the letter.
const MARKS = {
  '\u0301': '-.35,0 .4,1', '\u0300': '.35,0 -.4,1', '\u0302': '-.7,0 0,.9 .7,0', '\u030c': '-.7,1 0,.1 .7,1', '\u0308': '-.6,.5|.6,.5',
  '\u0303': '-.85,.15 -.45,.9o .45,.1o .85,.85', '\u030a': '*-.5,0o -.5,1.1o .5,1.1o .5,0o', '\u0304': '-.7,.5 .7,.5', '\u0306': '-.65,1 -.6,.05o .6,.05o .65,1',
  '\u0307': '0,.5', '\u030b': '-.7,0 -.3,1|.2,0 .7,1', '\u0327': '-0,0 .12,-.45 -.4,-.62', '\u0328': '-0,0 -.25,-.6 .3,-.62',
};
const ACCENTED = 'ÁÀÂÄÃÅĀĂĄÇĆČĎÉÈÊËĒĖĘĚĞĢÍÌÎÏĪĮİĶĹĻĽŃŅŇÑÓÒÔÖÕŌŐŔŘŚŞŠŢŤÚÙÛÜŪŮŰÝŸŹŻŽ';
const BARRED = { Đ: ['D', '-.16,.52 .46,.52'], Ø: ['O', '-.04,-.08 1.04,1.08'], Ł: ['L', '-.2,.36 .5,.66'] };

/* Seven rows of seven pixels, two characters of base 16 per row. */
const PIXELS = {
  0: '1c26636363321c', 1: '1838181818187e', 2: '3e63071e3c707f', 3: '3f060c1e03633e', 4: '0e1e36667f0606',
  5: '7e607e0303633e', 6: '1e30607e63633e', 7: '7f63060c181818', 8: '3c62723c4f433e', 9: '3e63633f03063c',
  A: '1c3663637f6363', B: '7e63637e63637e', C: '1e33606060331e', D: '7c66636363667c', E: '7f60607e60607f',
  F: '7f60607e606060', G: '1f30606763331f', H: '6363637f636363', I: '7e18181818187e', J: '0303030303633e',
  K: '63666c787c6e67', L: '6060606060607f', M: '63777f7f6b6363', N: '63737b7f6f6763', O: '3e63636363633e',
  P: '7e6363637e6060', Q: '3e6363636f663d', R: '7e6363677c6e67', S: '3c66603e03633e', T: '7e181818181818',
  U: '6363636363633e', V: '636363773e1c08', W: '63636b7f7f7763', X: '63773e1c3e7763', Y: '6666663c181818',
  Z: '7f070e1c38707f', '!': '38383830300030', '?': '3e63030e180018', '.': '00000000006060', ',': '00000000303060',
  ':': '00606000606000', ';': '00303000303060', '-': '0000007c000000', '+': '0018187e181800', '=': '00007e007e0000',
  '/': '03060c18306000', "'": '30306000000000', '"': '6c6c4800000000', '(': '18306060603018', ')': '60301818183060',
  '&': '386c383b6e663b', '%': '63660c18306646', '#': '247e24247e2400', '*': '0028107c102800', '×': '00663c183c6600',
  '·': '00000060600000', '…': '00000000006c6c',
};

/** The pens. w and h are letter width and height, pen the half axes and angle of the nib, r the reach of a round corner. */
const TYPES = {
  round: { w: 600, h: 700, pen: [92, 86], r: 330, bend: 0.6, round: true, lower: 530, gap: 44 },
  comic: { w: 520, h: 720, pen: [96, 78], r: 210, bend: 0.66, slant: 0.13, wobble: 1, gap: 30 },
  nib: { w: 660, h: 700, pen: [70, 25, 0.5], r: 420, bend: 0.56, serif: 1, small: 0.78, gap: 62 },
  sans: { w: 590, h: 700, pen: [64, 57], r: 340, bend: 0.57, lower: 510, gap: 58 },
  sport: { w: 640, h: 700, pen: [84, 66], r: 230, bend: 0.62, slant: 0.2, lower: 530, gap: 40 },
  tech: { w: 600, h: 700, pen: [39, 39], r: 150, bend: 0, round: true, gap: 74 },
  pixel: { h: 700, gap: 50 },
};

/** Put arcs or chamfers on the marked corners. */
function bendCorners(points, closed, reach, bend) {
  const out = [];
  const n = points.length;
  points.forEach((v, i) => {
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    if (!v[2] || (!closed && (i === 0 || i === n - 1))) return out.push([v[0], v[1]]);
    const la = Math.hypot(a[0] - v[0], a[1] - v[1]);
    const lb = Math.hypot(b[0] - v[0], b[1] - v[1]);
    const ca = Math.min(reach, a[2] ? la / 2 : la);
    const cb = Math.min(reach, b[2] ? lb / 2 : lb);
    const at = (p, l, c) => [v[0] + ((p[0] - v[0]) / l) * c, v[1] + ((p[1] - v[1]) / l) * c];
    const from = at(a, la, ca), to = at(b, lb, cb);
    if (!bend) return out.push(from, to);
    const h1 = at(a, la, ca * (1 - bend)), h2 = at(b, lb, cb * (1 - bend));
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      out.push([0, 1].map((d) => u * u * u * from[d] + 3 * u * u * t * h1[d] + 3 * u * t * t * h2[d] + t * t * t * to[d]));
    }
  });
  return out.filter((p, i) => (!i && !closed) || Math.hypot(p[0] - out.at(i - 1)[0], p[1] - out.at(i - 1)[1]) > 0.8);
}

/** Outline of a stroke drawn with an elliptic pen. Overlaps are fine, fonts fill by winding number. */
function strokeOutline(points, closed, [a, b, tilt = 0], soft, flat) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  // The point of the pen that is furthest in direction n.
  const reach = (nx, ny) => {
    const x = nx * c + ny * s, y = ny * c - nx * s;
    const l = Math.hypot(a * x, b * y) || 1;
    const px = (a * a * x) / l, py = (b * b * y) / l;
    return [px * c - py * s, px * s + py * c];
  };
  const fan = (out, v, from, turn) => {
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.26));
    for (let k = 0; k <= steps; k++) {
      const p = reach(Math.cos(from + (turn * k) / steps), Math.sin(from + (turn * k) / steps));
      out.push([v[0] + p[0], v[1] + p[1]]);
    }
  };
  if (points.length === 1) {
    const out = [];
    fan(out, points[0], 0, -Math.PI * 2);
    return [out.slice(1)];
  }
  // One side of the path, always the left one. The other side is the left side of the way back.
  const side = (path, out) => {
    const n = path.length;
    const segments = closed ? n : n - 1;
    const dir = (i) => {
      const p = path[i % n], q = path[(i + 1) % n];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l];
    };
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
      const v = path[i];
      const d = dir((i + segments - 1) % segments), e = dir(i);
      const turn = Math.atan2(d[0] * e[1] - d[1] * e[0], d[0] * e[0] + d[1] * e[1]);
      const p = reach(-d[1], d[0]), q = reach(-e[1], e[0]);
      if (Math.abs(turn) < 0.02) {
        out.push([v[0] + q[0], v[1] + q[1]]);
        continue;
      }
      // Where both edges meet.
      const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
      const meet = [v[0] + p[0] + d[0] * k, v[1] + p[1] + d[1] * k];
      if (turn > 0) {
        if (-k < d[2] / 2 && -k < e[2] / 2) out.push(meet);
        else out.push([v[0] + p[0], v[1] + p[1]], v, [v[0] + q[0], v[1] + q[1]]);
      } else if (soft || turn > -0.3) fan(out, v, Math.atan2(d[0], -d[1]), turn);
      else if (k < Math.max(a, b) * (flat && Math.abs(d[1]) > 0.42 && Math.abs(e[1]) > 0.42 ? 14 : 2.2)) out.push(meet);
      else out.push([v[0] + p[0], v[1] + p[1]], [v[0] + q[0], v[1] + q[1]]);
    }
    if (closed) return;
    const d = dir(n - 2), v = path[n - 1];
    if (soft) fan(out, v, Math.atan2(d[0], -d[1]), -Math.PI);
    else {
      const p = reach(-d[1], d[0]);
      out.push([v[0] + p[0], v[1] + p[1]], [v[0] - p[0], v[1] - p[1]]);
    }
  };
  const back = [...points].reverse();
  const one = [];
  side(points, one);
  if (!closed) {
    side(back, one);
    return [one];
  }
  const two = [];
  side(back, two);
  return [one, two];
}

/** Keep the part of a contour between two heights. */
function clipHeight(contour, low, high) {
  for (const [edge, sign] of [[low, 1], [high, -1]]) {
    const out = [];
    contour.forEach((p, i) => {
      const q = contour[(i + 1) % contour.length];
      const inP = (p[1] - edge) * sign >= 0, inQ = (q[1] - edge) * sign >= 0;
      if (inP) out.push(p);
      if (inP !== inQ) out.push([p[0] + ((q[0] - p[0]) * (edge - p[1])) / (q[1] - p[1]), edge]);
    });
    contour = out;
  }
  return contour;
}

/** All contours of one letter. */
function drawLetter(spec, T, { w, h, pen, y0 = 0, marks = false }) {
  const [a, b, tilt = 0] = pen;
  const ex = Math.hypot(a * Math.cos(tilt), b * Math.sin(tilt)), ey = Math.hypot(a * Math.sin(tilt), b * Math.cos(tilt));
  const [width, ...rest] = spec.split(' ');
  const box = Math.max(0, +width * w - 2 * ex);
  const out = [];
  for (const stroke of rest.join(' ').split('|')) {
    const closed = stroke[0] === '*';
    const raw = stroke.replace('*', '').split(' ').map((p) => {
      const o = p.endsWith('o');
      const [x, y] = p.replace('o', '').split(',').map(Number);
      return [x, y, o];
    });
    const points = raw.map(([x, y, o]) => (marks ? [x * w, y0 + ey + y * h * 0.8, o] : [ex + x * box, y0 + ey + y * (h - 2 * ey), o]));
    let low = -1e4, high = 1e4;
    if (!T.round && !closed && points.length > 1 && !marks) {
      // Flat ends: run past the line, then cut there.
      for (const [i, j] of [[0, 1], [points.length - 1, points.length - 2]]) {
        const p = points[i], q = points[j], r = raw[i];
        const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
        const dx = (p[0] - q[0]) / l, dy = (p[1] - q[1]) / l;
        const onLine = Math.abs(dy) > 0.42 && (r[1] === 0 || r[1] === 1);
        if (onLine) {
          if (r[1] === 0) low = y0;
          else high = y0 + h;
          const reach = Math.max(a, b) * 2.4;
          if (T.serif) {
            // A wedge under the stem.
            const x = p[0] + (dx / Math.abs(dy)) * ey, line = r[1] === 0 ? y0 : y0 + h, up = r[1] === 0 ? 1 : -1;
            const half = ex * 1.02, wing = half + 46 * (pen[0] / 64);
            const wedge = [[x - wing, line], [x - wing, line + up * 17], [x - half * 0.8, line + up * 62], [x + half * 0.8, line + up * 62], [x + wing, line + up * 17], [x + wing, line]];
            out.push(up > 0 ? wedge : wedge.reverse());
          }
          points[i] = [p[0] + dx * reach, p[1] + dy * reach, false];
        } else if (Math.abs(dx) > 0.6 && (r[0] === 0 || r[0] === 1)) points[i] = [p[0] + Math.sign(dx) * ex, p[1], false];
      }
    }
    // Tips such as the top of an A are cut flat as well.
    if (!T.round && !marks)
      raw.forEach(([, y, o], i) => {
        const p = points[i], near = closed || (i > 0 && i < raw.length - 1) ? [points.at(i - 1), points[(i + 1) % raw.length]] : [];
        if (o || (y !== 0 && y !== 1) || !near.length || near.some((q) => Math.abs(q[1] - p[1]) < 0.42 * Math.hypot(q[0] - p[0], q[1] - p[1]))) return;
        if (y) high = y0 + h;
        else low = y0;
      });
    for (const c of strokeOutline(bendCorners(points, closed, T.r * (h / T.h), T.bend), closed, pen, T.round, low > -1e4 || high < 1e4)) out.push(low > -1e4 || high < 1e4 ? clipHeight(c, low, high) : c);
  }
  return out.filter((c) => c.length > 2);
}

/** Even rhythm without kerning tables: measure the white next to the ink at many heights. */
function bearings(contours, low, high, gap) {
  let left = 1e9, right = -1e9;
  for (const c of contours) for (const [x] of c) (left = Math.min(left, x)), (right = Math.max(right, x));
  let l = 0, r = 0;
  const lines = 11, most = 150;
  for (let k = 0; k < lines; k++) {
    const y = low + ((k + 0.5) / lines) * (high - low);
    let a = 1e9, b = -1e9;
    for (const c of contours)
      for (let i = 0; i < c.length; i++) {
        const p = c[i], q = c[(i + 1) % c.length];
        if (p[1] > y === q[1] > y) continue;
        const x = p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]);
        a = Math.min(a, x);
        b = Math.max(b, x);
      }
    l += Math.min(most, a - left);
    r += Math.min(most, right - b);
  }
  return { left, right, l: Math.max(gap * 0.12, gap - (l / lines) * 0.72), r: Math.max(gap * 0.12, gap - (r / lines) * 0.72) };
}

/** Pixel rows to rectangles. */
function pixelLetter(rows, u, y0 = 0) {
  const out = [];
  rows.forEach((row, j) => {
    for (let i = 0; i < 7; i++) {
      if (!(row & (64 >> i))) continue;
      let e = i;
      while (e < 6 && row & (64 >> (e + 1))) e++;
      const x0 = i * u, x1 = (e + 1) * u, top = y0 + (rows.length - j) * u;
      out.push([[x0, top - u], [x0, top], [x1, top], [x1, top - u]]);
      i = e;
    }
  });
  return out;
}

/** Draw a whole alphabet. @returns {Map<string, { contours: number[][][], advance: number }>} */
function* drawAlphabet(name, { weight = 1, width = 1, slant } = {}) {
  const T = { ...TYPES[name] };
  const all = new Map([[' ', { contours: [], advance: name === 'pixel' ? 500 : Math.round(T.w * 0.42) }]]);
  if (name === 'pixel') {
    const u = T.h / 7;
    for (const [ch, hex] of Object.entries(PIXELS)) {
      const rows = hex.match(/../g).map((x) => parseInt(x, 16));
      const used = 7 - Math.log2((rows.reduce((p, q) => p | q, 0) & -rows.reduce((p, q) => p | q, 0)) || 1);
      // Figures share one width, so that clocks stand still.
      const room = /\d/.test(ch) ? 7 : used, shift = Math.floor((room - used) / 2) * u;
      all.set(ch, { contours: pixelLetter(rows, u).map((c) => c.map(([x, y]) => [x + shift, y])), advance: Math.round((room + 1) * u), wide: used });
      if (/[A-Z]/.test(ch)) all.set(ch.toLowerCase(), all.get(ch));
    }
    for (const [mark, rows] of Object.entries({ '\u0301': [12, 24], '\u0300': [24, 12], '\u0302': [24, 36], '\u030c': [36, 24], '\u0308': [54, 0], '\u0303': [26, 44], '\u030a': [24, 24], '\u0304': [60, 0], '\u0306': [36, 24], '\u0307': [24, 0], '\u030b': [54, 108] }))
      for (const full of ACCENTED) {
        const [base, m] = full.normalize('NFD');
        if (m !== mark) continue;
        const g = all.get(base);
        const one = { contours: [...g.contours, ...pixelLetter(rows, u, 7.5 * u).map((c) => c.map(([x, y]) => [x + ((g.wide - 7) / 2) * u, y]))], advance: g.advance };
        all.set(full, one);
        if (full.toLowerCase().length === 1) all.set(full.toLowerCase(), one);
      }
    for (const [ch, [base]] of Object.entries(BARRED)) all.set(ch, all.get(base)).set(ch.toLowerCase(), all.get(base));
    for (const [ch, base] of Object.entries(SAME)) all.set(ch, all.get(base));
    return all;
  }
  const lean = slant ?? T.slant ?? 0;
  const pen = [T.pen[0] * weight, T.pen[1] * (T.serif ? 1 : weight), T.pen[2]];
  const W = T.w * width;
  let n = 0;
  const add = (ch, contours, low, high, fixed) => {
    n++;
    // A little irregularity keeps cartoon letters alive.
    const tip = T.wobble ? (((n * 37) % 7) - 3) * 0.006 : 0;
    const swell = T.wobble ? 1 + (((n * 53) % 5) - 2) * 0.008 : 1;
    // Spacing is judged on the upright letter, then everything leans around its middle.
    const m = bearings(contours, low, high, T.gap * (1.15 - weight * 0.15));
    let shift = m.l - m.left, advance = m.l + m.r + m.right - m.left;
    if (fixed) (shift += (fixed - advance) / 2), (advance = fixed);
    const place = (c) => c.map(([x, y]) => [(x + shift) * swell + (y - T.h * 0.4) * (lean + tip), y * swell]);
    all.set(ch, { contours: contours.map(place), advance: fixed ?? advance * swell, middle: (m.left + m.right) / 2, place });
    return advance;
  };
  const cap = { w: W, h: T.h, pen };
  const letters = function* (set, box, change = (c) => c) {
    for (const [ch, spec] of Object.entries(set)) yield add(change(ch), drawLetter(spec, T, box), 0, box.h);
  };
  yield* letters(UPPER, cap);
  // Busy signs need a finer pen or they fill in.
  for (const [ch, spec] of Object.entries(SIGNS)) yield add(ch, drawLetter(spec, T, /[×*#%&]/.test(ch) ? { ...cap, pen: pen.map((p, i) => (i < 2 ? Math.min(p, 40 + p * 0.3) : p)) } : cap), 0, T.h);
  // Every figure takes the same room, so clocks do not wobble.
  const figures = Object.entries(DIGITS).map(([ch, spec]) => [ch, drawLetter(spec, T, cap)]);
  yield;
  const room = Math.max(...figures.map(([ch, drawn]) => add(ch, drawn, 0, T.h)));
  for (const [ch, drawn] of figures) yield add(ch, drawn, 0, T.h, room);
  const low = T.lower ? { w: W * 0.86, h: T.lower, pen: pen.map((p, i) => (i < 2 ? p * 0.88 : p)) } : { w: W * (T.small || 1), h: T.h * (T.small || 1), pen: T.small ? [pen[0] * 0.86, pen[1] * 0.95, pen[2]] : pen };
  if (T.lower) yield* letters(LOWER, low);
  else if (T.small) yield* letters(UPPER, low, (c) => c.toLowerCase());
  else for (const ch of Object.keys(UPPER)) all.set(ch.toLowerCase(), all.get(ch));
  for (const [ch, base] of Object.entries(SAME)) all.set(ch, all.get(base));
  // Letters with accents.
  const plain = pen.map((p, i) => (i < 2 ? p * (T.serif ? 0.8 : 0.66) : p));
  for (const upper of ACCENTED)
    for (const full of [upper, upper.toLowerCase()]) {
      if (full.length > 1) continue; // the lower case of a dotted capital i
      const [base, mark, extra] = full.normalize('NFD');
      if (extra || !MARKS[mark] || !all.has(base)) continue;
      const small = full !== upper;
      if (small && !T.lower && !T.small) {
        all.set(full, all.get(upper));
        continue;
      }
      const letter = all.get(small && T.lower && base === 'i' ? 'ı' : base);
      const top = small ? (T.lower && /[dl]/.test(base) ? low.h * 1.44 : low.h) : T.h;
      const spec = MARKS[mark];
      const y0 = spec.startsWith('-0') ? 0 : top + T.h * 0.055;
      const nib = mark === '\u030a' ? plain.map((p, i) => (i < 2 ? Math.min(p, 40) : p)) : plain;
      const drawn = drawLetter('0 ' + spec, T, { w: T.h * 0.2, h: T.h * 0.2, pen: nib, y0, marks: true });
      yield all.set(full, { contours: [...letter.contours, ...drawn.map((c) => letter.place(c.map(([x, y]) => [x + letter.middle, y])))], advance: letter.advance });
    }
  const barred = (ch, base, spec, box) => {
    const letter = all.get(base);
    const thin = pen.map((p, i) => (i < 2 ? p * 0.72 : p));
    all.set(ch, { contours: [...letter.contours, ...drawLetter(spec, T, { ...box, pen: thin }).map(letter.place)], advance: letter.advance });
  };
  for (const [ch, [base, bar]] of Object.entries(BARRED)) {
    const width = UPPER[base].split(' ')[0] + ' ', small = ch.toLowerCase();
    yield barred(ch, base, width + bar, cap);
    if (T.lower) barred(small, base.toLowerCase(), { đ: '1 .5,1.2 1.2,1.2', ø: '1.02 -.04,-.1 1.04,1.1', ł: '.52 -.3,.6 .6,.95' }[small], low);
    else if (T.small) barred(small, base.toLowerCase(), width + bar, low);
    else all.set(small, all.get(ch));
  }
  return all;
}

/** A growing list of big-endian numbers. */
function writer(size = 4096) {
  let view = new DataView(new ArrayBuffer(size));
  const w = {
    n: 0,
    put(bytes, ...values) {
      for (const v of values) {
        if (w.n + 4 > view.byteLength) {
          const more = new Uint8Array(view.byteLength * 2);
          more.set(new Uint8Array(view.buffer));
          view = new DataView(more.buffer);
        }
        if (bytes === 1) view.setUint8(w.n, v);
        else if (bytes === 2) view.setUint16(w.n, v & 65535);
        else view.setUint32(w.n, v >>> 0);
        w.n += bytes;
      }
      return w;
    },
    pad: () => (w.n % 4 ? w.put(1, 0).pad() : w),
    add(other) {
      const from = other.done();
      for (let i = 0; i < from.length; i++) w.put(1, from[i]);
      return w;
    },
    done: () => new Uint8Array(view.buffer, 0, w.n),
  };
  return w;
}

/** Pack an alphabet into a TrueType file. */
function* typefaceSteps(name, options) {
  const alphabet = [...(yield* drawAlphabet(name, options))].sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0));
  const glyphs = [{ contours: [[[60, 0], [60, 700], [440, 700], [440, 0]], [[120, 60], [380, 60], [380, 640], [120, 640]]], advance: 500 }, ...alphabet.map((x) => x[1])];
  const glyf = writer(1 << 17), loca = writer().put(4, 0), hmtx = writer();
  let most = 0, deep = 0, wide = 0;
  const all = [0, 0, 0, 0];
  for (const g of glyphs) {
    const box = [32767, 32767, -32768, -32768];
    const points = [], ends = [];
    for (const c of g.contours) {
      const first = points.length;
      for (const [fx, fy] of c) {
        const x = Math.round(fx), y = Math.round(fy), last = points.at(-1);
        if (points.length > first && last[0] === x && last[1] === y) continue;
        points.push([x, y]);
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
      }
      ends.push(points.length - 1);
    }
    const advance = Math.round(g.advance);
    hmtx.put(2, advance, points.length ? box[0] : 0);
    if (points.length) {
      glyf.put(2, ends.length, ...box, ...ends, 0);
      // Bit 6 of the first point tells the rasteriser that contours may overlap.
      for (let i = 0; i < points.length; i++) glyf.put(1, i ? 1 : 65);
      for (const axis of [0, 1]) for (let i = 0; i < points.length; i++) glyf.put(2, points[i][axis] - (i ? points[i - 1][axis] : 0));
      glyf.pad();
      for (const i of [0, 1]) (all[i] = Math.min(all[i], box[i])), (all[i + 2] = Math.max(all[i + 2], box[i + 2]));
    }
    loca.put(4, glyf.n);
    wide = Math.max(wide, advance);
    most = Math.max(most, points.length);
    deep = Math.max(deep, ends.length);
    yield;
  }
  // Neighbouring characters share a segment.
  const runs = [];
  alphabet.forEach(([ch], i) => {
    const code = ch.codePointAt(0), last = runs.at(-1);
    if (last && last.end === code - 1) last.end = code;
    else runs.push({ start: code, end: code, delta: i + 1 - code });
  });
  runs.push({ start: 65535, end: 65535, delta: 1 });
  const bits = Math.floor(Math.log2(runs.length));
  const none = (n) => new Array(n).fill(0);
  const label = 'Stage' + name;
  const names = [[1, label], [2, 'Regular'], [3, label], [4, label], [6, label]];
  const naming = writer().put(2, 0, names.length, 6 + names.length * 12);
  let at = 0;
  for (const [id, t] of names) naming.put(2, 3, 1, 0x409, id, t.length * 2, (at += t.length * 2) - t.length * 2);
  for (const [, t] of names) for (const c of t) naming.put(2, c.charCodeAt(0));
  const tables = {
    'OS/2': writer().put(2, 4, 600, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0).put(1, ...none(10)).put(4, 3, 0, 0, 0).put(1, 83, 84, 71, 69).put(2, 64, 32, 382, 940, -240, 0, 940, 240).put(4, 1, 0).put(2, 520, 700, 0, 32, 1),
    cmap: writer().put(2, 0, 1, 3, 1).put(4, 12).put(2, 4, 16 + runs.length * 8, 0, runs.length * 2, 2 << bits, bits, (runs.length - (1 << bits)) * 2, ...runs.map((r) => r.end), 0, ...runs.map((r) => r.start), ...runs.map((r) => r.delta), ...none(runs.length)),
    glyf,
    head: writer().put(4, 65536, 65536, 0, 0x5f0f3cf5).put(2, 11, 1000).put(4, 0, 0xc0000000, 0, 0xc0000000).put(2, ...all, 0, 8, 2, 1, 0),
    hhea: writer().put(2, 1, 0, 940, -240, 0, wide, 0, 0, all[2], 1, ...none(7), glyphs.length),
    hmtx,
    loca,
    maxp: writer().put(4, 65536).put(2, glyphs.length, most, deep, 0, 0, 2, ...none(8)),
    name: naming,
    post: writer().put(4, 0x30000, 0).put(2, -75, 50).put(4, ...none(5)),
  };
  const list = Object.entries(tables);
  const sum = (b) => {
    let n = 0;
    for (let i = 0; i < b.length; i += 4) n = (n + ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])) | 0;
    return n >>> 0;
  };
  const file = writer(glyf.n + 16384).put(4, 65536).put(2, list.length, 128, 3, list.length * 16 - 128);
  let offset = 12 + list.length * 16, head = 0;
  for (const [tag, table] of list) {
    if (tag === 'head') head = offset;
    const length = table.n;
    file.put(1, ...[...tag].map((c) => c.charCodeAt(0))).put(4, sum(table.pad().done()), offset, length);
    offset += table.n;
  }
  for (const [, table] of list) file.add(table);
  const bytes = file.done().slice();
  new DataView(bytes.buffer).setUint32(head + 8, 0xb1b0afba - sum(bytes));
  return bytes;
}
/** The bytes at once. */
function buildTypeface(name, options) {
  const steps = typefaceSteps(name, options);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
/** The same in slices of a few milliseconds, so that the page keeps drawing. */
async function buildSoftly(name, options) {
  const steps = typefaceSteps(name, options);
  let since = performance.now();
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - since < 5) continue;
    await new Promise((resolve) => setTimeout(resolve));
    since = performance.now();
  }
}

export { buildTypeface, drawAlphabet };

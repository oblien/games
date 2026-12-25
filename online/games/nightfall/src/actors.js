import { paints } from './layout.js';
import { hats, slots, bare, tri } from './wardrobe.js';
const ink = '#0b1834';
const gills = ['#fa365b', '#00a89f', '#ff8525', '#8841e6', '#d92750', '#34ab34', '#2670e7', '#afa5dc'];
export const sheet = (w, h) => {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
};
const cache = new Map();
// Room around the diver for tall hats and wide wings, in pixels: the ground is at FLOOR.
const W = 240,
  FLOOR = 228;
// Draw at double resolution once per pose and look. Boots, hands, tail, gills and
// expression have separate articulation and a common ground contact point.
export function sprite(i, pose = 0, back = false, look = bare) {
  const key = i + ':' + pose + ':' + back + ':' + look;
  let a = cache.get(key);
  if (a) return a;
  a = draw(i, pose, back, look);
  cache.set(key, a);
  // Looks nobody wears any more make room for new ones.
  if (cache.size > 280) cache.delete(cache.keys().next().value);
  return a;
}
// Puts a diver with the feet at x, y. `sx` and `sy` are world units per pixel.
export function stamp(c, image, sx, sy, x = 0, y = 0) {
  c.drawImage(image, x - (W / 2) * sx, y - FLOOR * sy, image.width * sx, image.height * sy);
}
export const fallen = (c, i, look, x, y) => stamp(c, sprite(i, -1, false, look), 0.088, 0.08, x, y - 0.6);
// How far a hat rises above the bare head, in world units.
export const lift = (look = bare) => Math.max(0, (hats[look[0]]?.tall ?? 0) - 1) * 0.174;
export function draw(i, pose = 0, back = false, look = bare) {
  const [hat, eyewear, face, top, extra] = look.map((v, n) => slots[n][v] ?? {});
  // Somebody who fell lies across the ground line, so there is more room below it.
  const a = sheet(W, pose === -1 ? 296 : 244),
    c = a.getContext('2d', { willReadFrequently: true });
  c.translate(W / 2, FLOOR);
  c.scale(2, 2);
  c.lineWidth = 2.25;
  c.lineJoin = c.lineCap = 'round';
  const tone = paints[i],
    fin = gills[i];
  const fallen = pose === -1,
    moving = pose > 1;
  const pace = moving ? Math.sin(((pose - 2) * Math.PI) / 4) : 0;
  const bounce = moving ? Math.abs(pace) * 3.2 : pose;
  const grad = (x, y, n, col) => {
    const g = c.createRadialGradient(x, y, 0, x, y, n);
    col.forEach((v, j) => g.addColorStop(j / (col.length - 1), v));
    return g;
  };
  const paint = (fill, line = ink, p, rule) => {
    if (fill) {
      c.fillStyle = fill;
      p ? c.fill(p, rule ?? 'nonzero') : c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      p ? c.stroke(p) : c.stroke();
    }
  };
  const path = (d, f, l, rule) => paint(f, l, new Path2D(d), rule);
  const oval = (x, y, w, h, f, l, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, w, h, r, 0, Math.PI * 2);
    paint(f, l);
  };
  const cloth = (hex) => grad(4, -34, 29, tri(hex));
  const coat = top.body ? cloth(top.body) : grad(4, -34, 29, ['#64a4bc', '#336098', '#1b2b59']),
    // Bare arms and legs have the color of the diver.
    limb = (hex, x, y, n) => (hex === 'skin' ? tone : hex ? grad(x, y, n, tri(hex)) : coat),
    sleeve = limb(top.sleeve ?? top.body, -2, 2, 14),
    legs = limb(top.legs ?? top.body, -2, -15, 14),
    hand = top.glove ? grad(-2, 11, 9, tri(top.glove)) : tone;
  const yellow = grad(2, -14, 18, ['#fffa8c', '#ffc739', '#ea7121']),
    amber = top.trim ? grad(2, -14, 18, tri(top.trim)) : yellow,
    boots = top.boots ? grad(2, -14, 18, tri(top.boots)) : yellow;
  // The pen for everything in the wardrobe.
  const lin = (x, y, u, v, col) => {
    const g = c.createLinearGradient(x, y, u, v);
    col.forEach((q, n) => g.addColorStop(n / (col.length - 1), q));
    return g;
  };
  const star = (x, y, r, f, l) => {
    let d = '';
    for (let n = 0; n < 10; n++) {
      const t = (n * Math.PI) / 5 - Math.PI / 2,
        q = n % 2 ? r * 0.46 : r;
      d += (n ? 'L' : 'M') + (x + Math.cos(t) * q).toFixed(2) + ' ' + (y + Math.sin(t) * q).toFixed(2);
    }
    path(d + 'Z', f, l);
  };
  const heart = (x, y, r, f, l) => {
    const [u, v, w] = [r * 1.25, r * 0.95, r * 0.35];
    path(
      `M${x} ${y + r} C${x - u * 1.5} ${y - w} ${x - v} ${y - r * 1.4} ${x} ${y - w} C${x + v} ${y - r * 1.4} ${x + u * 1.5} ${y - w} ${x} ${y + r}Z`,
      f,
      l,
    );
  };
  if (fallen) {
    c.translate(-8, -4);
    c.rotate(1.37);
    c.scale(0.79, 0.79);
    c.translate(4, 26);
  }
  const pen = { c, path, oval, rad: grad, lin, star, heart, back, fallen, moving, pace, tone, fin };
  const wear = (item, layer) => {
    if (!item[layer]) return;
    c.save();
    c.lineWidth = 2.25;
    item[layer](pen);
    c.restore();
  };
  // Capes, wings and long hair hang behind the body, so from the front they come first.
  if (!back) {
    c.save();
    c.translate(0, -bounce);
    c.rotate(pace * 0.055);
    wear(extra, 'behind');
    c.translate(0, -53 - bounce * 0.36);
    wear(hat, 'under');
    c.restore();
  }
  // Finned tail.
  c.save();
  c.translate(-7, -22);
  c.rotate(pace * 0.24 - bounce * 0.085);
  path('M7 4 Q-14 -1 -26 -12 Q-24 13 -1 13 Q9 12 7 4Z', fin);
  path('M0 5 Q-11 5 -21 -4 Q-14 9 2 9Z', tone, null);
  c.restore();
  for (const sign of [-1, 1]) {
    const swing = pace * sign;
    c.save();
    c.translate(sign * 8 + swing * 5, Math.min(0, -swing * 6));
    c.rotate(swing * 0.42);
    oval(0, -11, 6.6, 9, legs);
    if (top.legstripes) path('M-6 -16 H6 M-6.5 -12 H6.5', null, top.legstripes);
    path('M-7 -11 Q1 -13 6 -11 L7 -8 Q12 -7 11 -3 Q11 1 -5 0 Q-8 -1 -7 -11Z', boots);
    path('M-5 -3 Q1 -1 10 -4', null, top.boots ? '#0b183480' : '#a04a2d');
    path('M-4 -9 L3 -9', null, top.boots ? '#ffffff80' : '#fffaac');
    c.restore();
  }
  c.save();
  c.translate(0, -bounce);
  c.rotate(pace * 0.055);
  function arm(side) {
    c.save();
    c.translate(12 * side, -32);
    c.rotate(-side * (0.25 + 0.68 * pace));
    oval(0, 6, 6.1, 10, sleeve);
    oval(0, 13, 5.6, 5.6, hand);
    path('M-4 8 L4 8', null, top.cuff ?? '#ffcf43');
    c.restore();
  }
  // Whatever the front hand holds is drawn last, so nothing covers it.
  function hold() {
    if (!extra.hold) return;
    c.save();
    c.translate(0, -bounce);
    c.rotate(pace * 0.055);
    c.translate(12, -32);
    c.rotate(-0.25 - 0.68 * pace);
    c.translate(1, 13);
    c.rotate(0.25);
    wear(extra, 'hold');
    if (extra.grip) {
      c.translate(0, -13);
      oval(0, 13, 4.8, 4.8, hand);
    }
    c.restore();
  }
  arm(1);
  path('M-14 -31 Q-15 -41 0 -41 Q15 -41 15 -31 L13 -14 Q0 -11 -14 -15Z', coat);
  path('M-14 -23 Q0 -20 14 -23 L14 -17 Q1 -14 -14 -17 Z', amber);
  if (!top.plain) path('M-3 -23 H5 V-17 H-3Z', '#b5edf7');
  if (top.plain) wear(top, 'front');
  else if (back) {
    oval(0, -30, 10, 9, '#354771');
    path('M-5 -27 H5', null, '#71f6fa');
  } else {
    path('M-7 -37 L1 -28 L9 -37', null, '#101d46');
    path('M1 -28 V-23', null, '#9cc5dd');
  }
  arm(-1);
  wear(extra, 'neck');
  if (back) wear(extra, 'behind');
  c.translate(0, -53 - bounce * 0.36);
  for (const side of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      c.save();
      c.scale(side, 1);
      c.translate(21, (f - 1) * 8);
      c.rotate((f - 1) * 0.81 + pace * 0.18 - 0.05);
      path(
        'M-3 -4 Q4 -9 6 -6 Q10 -10 12 -6 Q16 -8 16 -4 Q24 -3 18 2 Q18 6 14 4 Q13 9 9 6 Q7 9 2 5 L-3 5Z',
        fin,
      );
      c.lineWidth = 1.5;
      path('M0 1 Q8 2 15 -2', null, '#ffe9e8a8');
      path('M6 -5 L8 -5', null, '#fff6');
      c.restore();
    }
  }
  const skin = grad(-9, -12, 39, ['#ffffff', tone, tone, fin]);
  path('M-25 0 C-25 -14 -15 -23 0 -23 C14 -23 25 -15 26 0 Q28 20 1 20 Q-26 20 -25 0 Z', skin);
  path('M-21 -10 Q-11 -24 7 -20', null, '#fffe');
  oval(-11, -15, 4.7, 1.9, '#fffd', null, -0.41);
  const covered = hat.mask && !back;
  if ((!back || fallen) && hat.mask !== 'full') {
    c.save();
    c.translate(4, 0);
    for (const x of [-11, 11]) {
      oval(x * 1.35, 8, 4, 2.1, '#fd456c80', null);
      if (covered) continue;
      if (fallen) {
        c.lineWidth = 2.7;
        path('M' + (x - 3) + ' -3l6 7m0 -7l-6 7', null, ink);
      } else if (pose === 1) {
        path('M' + (x - 3) + ' 2q3 2 6 0', null, ink);
      } else {
        oval(x, 1, 3.8, 6.6, '#0a1028', null);
        oval(x - 0.85, -1.7, 1.55, 2, 'white', null);
        oval(x + 0.4, 4.7, 1.9, 1.1, '#8e98fb99', null);
      }
    }
    c.lineWidth = 1.8;
    if (fallen) path('M-4 9 Q0 5 4 9', null, ink);
    else if (moving) oval(0, 7, 2.6, 2.9, '#813654');
    else path('M-4 6 Q-2 9 0 7 Q2 9 4 6', null, ink);
    c.restore();
  }
  // Straps and frames do not show from behind.
  if (!back) {
    if (hat.mask !== 'full') wear(face, 'draw');
    if (!hat.mask && !fallen) wear(eyewear, 'draw');
  }
  wear(hat, 'draw');
  if (fallen && hat.mask) {
    c.lineWidth = 2.7;
    for (const x of [-7, 15]) path('M' + (x - 3) + ' -3l6 7m0 -7l-6 7', null, '#fff');
  }
  c.restore();
  hold();
  return a;
}
// The head and shoulders for lists, or all of the diver for cards. Taller when the hat is.
export function portrait(i, look = bare, full = false) {
  const top = Math.min(FLOOR, 184 + Math.max(0, (hats[look[0]]?.tall ?? 0) - 12) * 2),
    h = full ? top + 12 : top - 21,
    a = sheet(140, Math.round(h * 0.7));
  a.getContext('2d').drawImage(sprite(i, 0, false, look), 20, FLOOR - top, 200, h, 0, 0, a.width, a.height);
  return a.toDataURL();
}

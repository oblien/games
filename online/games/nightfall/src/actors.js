import { paints } from './layout.js';
const ink = '#0b1834';
const gills = ['#fa365b', '#00a89f', '#ff8525', '#8841e6', '#d92750', '#34ab34', '#2670e7', '#afa5dc'];
export const sheet = (w, h) => {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
};
const cache = new Map();
// Draw at double resolution once per pose. Boots, hands, tail, gills and
// expression have separate articulation and a common ground contact point.
export function sprite(i, pose = 0, back = false) {
  const key = i + ':' + pose + ':' + back;
  if (cache.has(key)) return cache.get(key);
  const a = sheet(208, 200),
    c = a.getContext('2d', { willReadFrequently: true });
  c.translate(104, 184);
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
  const paint = (fill, line = ink, p) => {
    if (fill) {
      c.fillStyle = fill;
      p ? c.fill(p) : c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      p ? c.stroke(p) : c.stroke();
    }
  };
  const path = (d, f, l) => paint(f, l, new Path2D(d));
  const oval = (x, y, w, h, f, l, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, w, h, r, 0, Math.PI * 2);
    paint(f, l);
  };
  const coat = grad(4, -34, 29, ['#64a4bc', '#336098', '#1b2b59']);
  const amber = grad(2, -14, 18, ['#fffa8c', '#ffc739', '#ea7121']);
  if (fallen) {
    c.translate(-8, -4);
    c.rotate(1.37);
    c.scale(0.79, 0.79);
    c.translate(4, 26);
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
    oval(0, -11, 6.6, 9, coat);
    path('M-7 -11 Q1 -13 6 -11 L7 -8 Q12 -7 11 -3 Q11 1 -5 0 Q-8 -1 -7 -11Z', amber);
    path('M-5 -3 Q1 -1 10 -4', null, '#a04a2d');
    path('M-4 -9 L3 -9', null, '#fffaac');
    c.restore();
  }
  c.translate(0, -bounce);
  c.rotate(pace * 0.055);
  function arm(side) {
    c.save();
    c.translate(12 * side, -32);
    c.rotate(-side * (0.25 + 0.68 * pace));
    oval(0, 6, 6.1, 10, coat);
    oval(0, 13, 5.6, 5.6, tone);
    path('M-4 8 L4 8', null, '#ffcf43');
    c.restore();
  }
  arm(1);
  path('M-14 -31 Q-15 -41 0 -41 Q15 -41 15 -31 L13 -14 Q0 -11 -14 -15Z', coat);
  path('M-14 -23 Q0 -20 14 -23 L14 -17 Q1 -14 -14 -17 Z', amber);
  path('M-3 -23 H5 V-17 H-3Z', '#b5edf7');
  if (back) {
    oval(0, -30, 10, 9, '#354771');
    path('M-5 -27 H5', null, '#71f6fa');
  } else {
    path('M-7 -37 L1 -28 L9 -37', null, '#101d46');
    path('M1 -28 V-23', null, '#9cc5dd');
  }
  arm(-1);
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
  if (!back || fallen) {
    c.translate(4, 0);
    for (const x of [-11, 11]) {
      oval(x * 1.35, 8, 4, 2.1, '#fd456c80', null);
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
  }
  cache.set(key, a);
  return a;
}
export function portrait(i) {
  const a = sheet(140, 113);
  a.getContext('2d').drawImage(sprite(i), 4, 0, 200, 163, 0, 0, 140, 113);
  return a.toDataURL();
}

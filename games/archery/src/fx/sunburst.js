import { comfort } from './comfort.js';

// Tapered rays with a clear centre. Reuse the event clock so pausing freezes every facet.
export function sunburst(g, x, y, age, major = false) {
  if (comfort.reduced || age < 0 || age >= 1) return;
  const n = major ? 16 : 8;
  const travel = 1 - (1 - age) ** 3;
  g.save();
  g.translate(x, y);
  g.globalAlpha *= (1 - age * age) * .94;
  for (let i = 0; i < n; i++) {
    const long = i % 2 === 0;
    const r = 22 + travel * (major ? 67 : 39) * (long ? 1 : .66);
    const width = (long ? 3 : 1.8) * (1 - age);
    const length = (major ? 31 : 18) * (1 - age) * (long ? 1 : .58);
    g.rotate(2 * Math.PI / n);
    g.fillStyle = long ? (major ? '#ffbf40' : '#56f5ee') : '#fff9dc';
    g.beginPath();
    g.moveTo(r, 0); g.lineTo(r + length * .36, width);
    g.lineTo(r + length, 0); g.lineTo(r + length * .36, -width);
    g.closePath(); g.fill();
    if (long) {
      g.fillStyle = '#fffcec';
      g.fillRect(r + length + 5, -width / 2, width, width);
    }
  }
  g.restore();
}

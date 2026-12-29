import { surface } from './geometry.js';
import { objects, houses, ground, roads, sectors, distance } from './map.js';
import { zone } from './match.js';
let plate;
function circle(c, x, y, r, fill, stroke, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function terrainMap() {
  const c = surface(1000);
  c.fillStyle = '#13587a';
  c.fillRect(0, 0, 1000, 1000);
  c.scale(4, 4);
  c.translate(125, 125);
  for (let x = -124; x <= 124; x += 0.5)
    for (let z = -124; z <= 124; z += 0.5) {
      const y = ground(x, z);
      if (y < -1.5) continue;
      c.fillStyle =
        y < -0.4
          ? '#218a9f'
          : y < 0.02
            ? '#40b3b0'
            : y < 1.04
              ? '#e7d59b'
              : y < 3
                ? '#7aa86e'
                : y < 5
                  ? '#86b56d'
                  : y < 7
                    ? '#729e5d'
                    : y < 9
                      ? '#608958'
                      : '#527c50';
      c.fillRect(x, z, 0.51, 0.51);
    }
  for (const [a, b] of roads) {
    c.beginPath();
    c.moveTo(sectors[a].x, sectors[a].z);
    c.lineTo(sectors[b].x, sectors[b].z);
    c.strokeStyle = '#cbb07c';
    c.lineWidth = 3.8;
    c.stroke();
  }
  for (const o of objects.concat(houses)) {
    if (o.type === 'pine' || o.type === 'oak') circle(c, o.x, o.z, 1.9, '#285e46a9');
    else if (o.type !== 'bush') {
      const w = o.w || 8,
        d = o.d || 6;
      c.fillStyle = o.type === 'boulder' ? '#6c7772' : o.type === 'stone' ? '#5c605c' : '#734f37';
      c.fillRect(o.x - w / 2 - 0.55, o.z - d / 2 - 0.5, w + 1, d + 1);
      c.fillStyle = o.type ? '#c3ac84' : '#ffb075';
      c.fillRect(o.x - w / 2, o.z - d / 2, w, d);
    }
  }
  return c.canvas;
}
export function drawMap(canvas, s, p, full = false) {
  if (!plate) plate = terrainMap();
  const c = canvas.getContext('2d'),
    n = canvas.width,
    scale = n / (full ? 250 : 94),
    cx = full ? 0 : p.x,
    cz = full ? 0 : p.z;
  const X = (x) => n * 0.5 + (x - cx) * scale,
    Z = (z) => n * 0.5 + (z - cz) * scale;
  c.fillStyle = '#15546d';
  c.fillRect(0, 0, n, n);
  c.drawImage(plate, X(-125), Z(-125), scale * 250, scale * 250);
  if (full) {
    c.strokeStyle = '#fffbde44';
    c.lineWidth = 1.5;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo((n * i) / 8, 0);
      c.lineTo((n * i) / 8, n);
      c.moveTo(0, (n * i) / 8);
      c.lineTo(n, (n * i) / 8);
      c.stroke();
    }
    for (const a of sectors) {
      c.font = '800 32px Barlow,sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 7;
      c.lineJoin = 'round';
      c.strokeStyle = '#142f31';
      c.strokeText(a.name.toUpperCase(), X(a.x), Z(a.z) + 9);
      c.fillStyle = 'white';
      c.fillText(a.name.toUpperCase(), X(a.x), Z(a.z) + 9);
    }
  }
  if (!s) return;
  const r = zone(s);
  c.beginPath();
  c.rect(0, 0, n, n);
  c.arc(X(r.x), Z(r.z), r.r * scale, 0, Math.PI * 2);
  c.fillStyle = '#2340c299';
  c.fill('evenodd');
  circle(c, X(r.x), Z(r.z), r.r * scale, null, '#5cf5ff', full ? 5 : 3);
  c.setLineDash(full ? [11, 7] : [6, 4]);
  circle(c, X(r.next.x), Z(r.next.z), r.next.r * scale, null, '#ffffe8', full ? 5 : 3);
  c.setLineDash([]);
  for (const a of s.loot)
    if (!a.gone && a.k === 10) {
      c.fillStyle = '#ff5a14';
      c.fillRect(X(a.x) - 9, Z(a.z) - 9, 18, 18);
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      c.strokeRect(X(a.x) - 9, Z(a.z) - 9, 18, 18);
    }
  const mark = s.markers[p.team];
  if (mark && mark.end > s.time) {
    c.beginPath();
    c.moveTo(X(p.x), Z(p.z));
    c.lineTo(X(mark.x), Z(mark.z));
    c.lineWidth = 3;
    c.strokeStyle = '#ffdc49';
    c.stroke();
    circle(c, X(mark.x), Z(mark.z), full ? 13 : 10, '#ffc635', '#122734', 4);
  }
  for (const a of s.players)
    if (a.hp > 0 && p !== a) {
      if (p.team === a.team) circle(c, X(a.x), Z(a.z), full ? 12 : 9, '#38ffcf', '#163b43', 4);
      else if (a.shots && s.time - a.reportAt < 0.32 && distance(p, a) < 46)
        circle(c, X(a.x), Z(a.z), full ? 11 : 8, '#ff553a', '#fff3bf', 2);
    }
  c.save();
  c.translate(X(p.x), Z(p.z));
  c.rotate(p.yaw);
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, n * 0.24, -2.14, -1);
  c.closePath();
  c.fillStyle = '#fffbcf59';
  c.fill();
  const w = full ? 19 : 15;
  c.beginPath();
  c.moveTo(0, -w * 1.45);
  c.lineTo(w, w);
  c.lineTo(0, w * 0.59);
  c.lineTo(-w, w);
  c.closePath();
  c.fillStyle = '#ffec59';
  c.fill();
  c.strokeStyle = '#172526';
  c.lineWidth = 4;
  c.stroke();
  c.restore();
}

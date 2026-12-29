import { surface } from './geometry.js';
import { objects, houses, ground, roads, sectors, distance } from './map.js';
import { zone } from './match.js';
import { terrain, road, deck, trees, landmarks, woods, northProps } from '../island.js';
import { route } from '../county.js';
import { lift, mapCenter, mapSize, districts, nearestSite, occupied } from './deployment.js';
import { HUNT, CLASSIC, ARENA, sectors as district } from './island-field.js';
import { marks } from './encounter.js';
let plate, isle, world;

// Bake a shaded relief once from the same height field used by locomotion.
// The minimap only copies the visible part of this canvas during the round.
function worldMap() {
  const n = mapSize,
    c = surface(n),
    image = c.createImageData(n, n),
    u = image.data;
  const water = [13, 82, 106],
    flat = [153, 195, 91],
    hill = [79, 143, 84];
  const heights = new Float32Array(n);
  for (let j = 0; j < n; j++) {
    const z = j + mapCenter - n / 2;
    let left = -3.4;
    for (let i = 0; i < n; i++) {
      const x = i - n / 2,
        y = terrain(x, z),
        k = 4 * (j * n + i);
      const color =
        y < -2.95
          ? water
          : y < -1.6
            ? [18, 116, 138]
            : y < -0.48
              ? [37, 153, 158]
              : y < 0
                ? [107, 210, 187]
                : y < 0.88
                  ? [247, 218, 156]
                  : z < -195
                    ? x < -18
                      ? [212, 115, 78]
                      : x > 18
                        ? [147, 131, 197]
                        : [160, 206, 214]
                    : y > 16
                      ? [78, 124, 91]
                      : y > 9
                        ? hill
                        : y > 4
                          ? [112, 169, 86]
                          : flat;
      const light =
        y < 0
          ? 0.98 + 0.02 * Math.sin(0.15 * z + 0.08 * x)
          : 1 + 0.21 * Math.tanh(y - left + (y - heights[i])) + 0.04 * Math.sin(y * 2);
      for (let h = 0; h < 3; h++) u[k + h] = color[h] * light;
      u[k + 3] = 255;
      left = heights[i] = y;
    }
  }
  c.putImageData(image, 0, 0);
  const b = surface(n * 2);
  b.drawImage(c.canvas, 0, 0, n * 2, n * 2);
  b.scale(2, 2);
  b.translate(n / 2, n / 2 - mapCenter);
  for (const a of woods) circle(b, a.x, a.z, 1.9, '#285d44a8');
  for (const a of northProps) circle(b, a.x, a.z, 1.6, '#32335d77');
  b.beginPath();
  for (const inner of [false, true]) {
    for (let j = 0; j <= 240; j++) {
      const q = route((j * Math.PI) / 120, 0, inner);
      if (!j) b.moveTo(q.x, q.z);
      else b.lineTo(q.x, q.z);
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = route((i * Math.PI) / 2),
      q = route((i * Math.PI) / 2, 0, true),
      x = i ? a.x : -2;
    b.moveTo(x, a.z);
    b.lineTo(i ? q.x : -2, i ? q.z : 40);
  }
  b.lineWidth = 7;
  b.strokeStyle = '#526e4d';
  b.stroke();
  b.lineWidth = 5;
  b.strokeStyle = '#f0cb8e';
  b.stroke();
  b.beginPath();
  b.arc(0, 0, 61, 0, Math.PI * 2);
  b.clip();
  b.drawImage((isle ??= homeMap()), -64, -64, 128, 128);
  return b.canvas;
}

export function mapPoint(canvas, field, e) {
  const r = canvas.getBoundingClientRect(),
    span = field.extent || 250;
  return {
    x: ((e.clientX - r.left - r.width / 2) * span) / r.height,
    z: ((e.clientY - r.top - r.height / 2) * span) / r.height + (field.centerZ || 0),
  };
}
function homeMap() {
  const c = surface(640);
  c.fillStyle = '#105475';
  c.fillRect(0, 0, 640, 640);
  c.scale(5, 5);
  c.translate(64, 64);
  for (let j = 0; j < 320; j++)
    for (let k = 0; k < 320; k++) {
      const x = j * 0.4 - 64,
        z = k * 0.4 - 64;
      const y = terrain(x, z);
      c.fillStyle =
        deck(x, z) > 0
          ? '#976546'
          : y < -2
            ? '#106785'
            : y < -0.74
              ? '#11889b'
              : y < 0
                ? '#43babc'
                : y < 0.64
                  ? '#f8da92'
                  : road(x, z) < 1.12
                    ? '#ddb870'
                    : y > 7.5
                      ? '#497d5a'
                      : y > 4
                        ? '#5c975b'
                        : y > 2.3
                          ? '#82b65b'
                          : '#9bc462';
      c.fillRect(x, z, 0.41, 0.41);
    }
  for (const a of trees) circle(c, a.x, a.z, a.size * 1.67, '#285f46a8', '#35634b88', 0.24);
  for (const [x, z, r] of landmarks) {
    c.fillStyle = '#643f29';
    c.fillRect(x - r, z - r, 2 * r, 2 * r);
    c.fillStyle = '#ffae6c';
    c.fillRect(x - r + 0.4, z - r + 0.4, 2 * r - 0.8, 2 * r - 0.8);
    c.fillStyle = '#b76743';
    c.fillRect(x - r + 0.4, z, 2 * r - 0.8, r - 0.4);
  }
  return c.canvas;
}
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
export function drawMap(canvas, s, p, full = false, mode = s?.mode ?? ARENA, landing = false) {
  const island = mode !== CLASSIC,
    wide = mode === ARENA;
  const bg = wide ? (world ??= worldMap()) : island ? (isle ??= homeMap()) : (plate ??= terrainMap());
  const span = wide ? mapSize : island ? 128 : 250;
  const mid = wide ? mapCenter : 0;
  const c = canvas.getContext('2d'),
    n = canvas.height,
    width = canvas.width,
    scale = n / (full ? span : wide ? 130 + lift(p, s.field) * 84 : island ? 56 : 94),
    cx = full ? 0 : p.x,
    cz = full ? mid : p.z;
  const X = (x) => width * 0.5 + (x - cx) * scale,
    Z = (z) => n * 0.5 + (z - cz) * scale;
  c.fillStyle = '#0d526a';
  c.fillRect(0, 0, n, n);
  c.drawImage(bg, X(-span / 2), Z(mid - span / 2), scale * span, scale * span);
  if (s && island && !landing) {
    c.fillStyle = '#523823';
    for (const a of s.field.blocks) c.fillRect(X(a.x - 0.5), Z(a.z - 0.5), scale, scale);
    for (const a of s.field.walls) {
      if (a.hp <= 0) continue;
      c.strokeStyle = '#303c27';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(X(a.x - 1.9 * a.c), Z(a.z - 1.9 * a.s));
      c.lineTo(X(a.x + 1.9 * a.c), Z(a.z + 1.9 * a.s));
      c.stroke();
    }
    for (const a of s.field.blooms) circle(c, X(a.x), Z(a.z), 6, '#65ffe1', '#275761', 2);
    for (const a of s.loot)
      if (a.k === 11 && !a.gone) circle(c, X(a.x), Z(a.z), full ? 10 : 7, '#be5dff', '#ffe4fa', 3);
  }
  if (full) {
    c.strokeStyle = '#fffbde44';
    c.lineWidth = 1.5;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo(width / 2 + (n * (i - 4)) / 8, 0);
      c.lineTo(width / 2 + (n * (i - 4)) / 8, n);
      c.moveTo(0, (n * i) / 8);
      c.lineTo(n, (n * i) / 8);
      c.stroke();
    }
    const sites = wide ? s?.field.sites || districts : island ? district : sectors;
    const chosen = landing && nearestSite(s.field, p);
    for (const a of sites) {
      const selected = a === chosen,
        taken = landing && occupied(s, p.team, a);
      const x = X(a.x),
        y = Z(a.z);
      if (landing) {
        if (selected) circle(c, x, y, 37, '#ffcb394a', '#ffdf77', 4);
        circle(
          c,
          x,
          y,
          selected ? 20 : 13,
          selected ? '#ffcd37' : taken ? '#647782' : '#fcffed',
          '#0c3442',
          5,
        );
        if (selected) circle(c, x, y, 7, '#102b34');
      }
      c.font = !wide
        ? '800 32px Barlow,sans-serif'
        : landing
          ? '800 31px Barlow,sans-serif'
          : '800 26px Barlow,sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 7;
      c.lineJoin = 'round';
      c.strokeStyle = '#142f31';
      const text = a.name.toUpperCase(),
        label = y + (landing ? 51 : wide ? 28 : 9),
        w = wide ? 123 : n;
      // Some mobile WebKit builds omit labels wider than the canvas
      // maxWidth argument. Scale the line explicitly in both passes.
      c.save();
      c.translate(x, label);
      c.scale(Math.min(1, w / c.measureText(text).width), 1);
      c.strokeText(text, 0, 0);
      c.fillStyle = selected ? '#ffe05c' : taken ? '#aac1cc' : 'white';
      c.fillText(text, 0, 0);
      c.restore();
    }
  }
  if (!s || landing) return;
  const r = zone(s);
  c.beginPath();
  c.rect(0, 0, n, n);
  c.arc(X(r.x), Z(r.z), r.r * scale, 0, Math.PI * 2);
  c.fillStyle = '#2340c299';
  c.fill('evenodd');
  circle(c, X(r.x), Z(r.z), r.r * scale, null, '#5cf5ff', full ? 5 : 3);
  if (mode !== HUNT) {
    c.setLineDash(full ? [11, 7] : [6, 4]);
    circle(c, X(r.next.x), Z(r.next.z), r.next.r * scale, null, '#ffffe8', full ? 5 : 3);
    c.setLineDash([]);
  }
  if (s.boss?.hp) {
    const b = s.boss;
    for (const a of marks(b)) circle(c, X(a.x), Z(a.z), a.r * scale, '#ff453f87', '#ff8d51', 3);
    const x = X(b.x),
      z = Z(b.z),
      w = full ? 17 : 13;
    c.fillStyle = ['#e5361c', '#0c87df', '#6731d8'][b.id];
    c.strokeStyle = '#fff7e2';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - w * 1.36, z - w * 0.63);
    c.lineTo(x, z - w * 0.19);
    c.lineTo(x + w * 1.36, z - w * 0.63);
    c.lineTo(x + w, z + w * 0.15);
    c.lineTo(x + w * 0.39, z + w * 0.26);
    c.lineTo(x, z + w);
    c.lineTo(x - w * 0.39, z + w * 0.26);
    c.lineTo(x - w, z + w * 0.15);
    c.closePath();
    c.fill();
    c.stroke();
  }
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
    if (a.rescueUntil > s.time && p.team === a.team && !a.hp) {
      const x = X(a.x),
        z = Z(a.z),
        r = full ? 15 : 10;
      circle(c, x, z, r, '#0e5c52', '#b8fff0', 2);
      c.fillStyle = '#b8fff0';
      c.fillRect(x - 2, z - r * 0.67, 4, r * 1.34);
      c.fillRect(x - r * 0.67, z - 2, r * 1.34, 4);
    } else if (a.hp > 0 && p !== a) {
      if (p.team === a.team) circle(c, X(a.x), Z(a.z), full ? 12 : 9, '#38ffcf', '#163b43', 4);
      else if (a.shots && s.time - a.reportAt < 0.32 && distance(p, a) < 46)
        circle(c, X(a.x), Z(a.z), full ? 11 : 8, '#ff553a', '#fff3bf', 2);
    }
  c.save();
  c.translate(X(p.x), Z(p.z));
  c.rotate(p.yaw);
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, n * (wide && full ? 0.064 : 0.24), -2.14, -1);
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

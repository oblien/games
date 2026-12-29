import { roads, shore, height } from './map.js';
import { paint, stamps, quay } from './routes.js';
import { enamel } from './garage.js';

const range = 248;
export function mapPoint(canvas, e) {
  const box = canvas.getBoundingClientRect();
  return [
    (e.clientX - box.left - canvas.clientLeft) / canvas.clientWidth,
    (e.clientY - box.top - canvas.clientTop) / canvas.clientHeight,
  ].map((t) => (t - 0.5) * range);
}
let chart;
const ink = '#325752';
function line(g, points, color, width) {
  g.beginPath();
  for (const p of points) g.lineTo(p.x, p.z);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}
function paper() {
  const c = document.createElement('canvas');
  const resolution = 2;
  c.width = c.height = range * resolution;
  const g = c.getContext('2d');
  // Bake a miniature contour map once. The silhouette comes from the same
  // function that stops the tyres at the tide line.
  const data = g.createImageData(c.width, c.height);
  for (let i = 0; i < c.width * c.height; i++) {
    const x = (i % c.width) / resolution - range / 2,
      z = Math.floor(i / c.width) / resolution - range / 2;
    const d = shore(x, z),
      h = height(x, z);
    const color =
      d < -6
        ? 0x66b2b9
        : d < -2
          ? 0x82c9ca
          : d < 0
            ? 0xb7e1d7
            : d < 7
              ? 0xf9dfaa
              : h > 11
                ? 0xf7fbf2
                : h > 8
                  ? 0xbfd9d4
                  : h > 5
                    ? 0x89b69b
                    : h > 3
                      ? 0x91bd7f
                      : 0xb6ce8c;
    data.data[i * 4] = color >> 16;
    data.data[i * 4 + 1] = (color >> 8) & 255;
    data.data[i * 4 + 2] = color & 255;
    data.data[i * 4 + 3] = 255;
  }
  g.putImageData(data, 0, 0);
  g.scale(resolution, resolution);
  g.translate(range / 2, range / 2);
  for (const pts of roads) line(g, pts, '#8e9b71', 5.3);
  for (const pts of roads) line(g, pts, '#fff3cd', 3.65);
  return c;
}
function marker(g, p, r, tint, label, rotation) {
  g.save();
  g.translate(p.x, p.z);
  g.rotate(rotation);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.lineWidth = 1.6;
  g.fillStyle = tint;
  g.fill();
  g.strokeStyle = '#fff9df';
  g.stroke();
  if (label) {
    g.fillStyle = '#fffee8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 ' + r * 1.35 + 'px system-ui, sans-serif';
    g.fillText(label, 0, 0, r * 1.6);
  }
  g.restore();
}
export function cartographer(sim) {
  const base = (chart ??= paper());
  return (canvas, big = false, course = null, peers) => {
    const g = canvas.getContext('2d'),
      size = canvas.width;
    const width = big ? range : 136;
    const r = sim.ride;
    g.save();
    g.setTransform(size / width, 0, 0, size / width, size / 2, size / 2);
    g.fillStyle = '#66b2b9';
    g.fillRect(-width / 2, -width / 2, width, width);
    if (!big) {
      g.rotate(-r.yaw);
      g.translate(-r.x, -r.z);
    }
    g.drawImage(base, -range / 2, -range / 2, range, range);
    const route = course ?? (sim.race ? sim.line : null);
    if (route) {
      const road = [...route.points, route.points[0]];
      line(g, road, '#fff7dd', 6);
      line(g, road, '#bf5137', 3.4);
      route.gates.forEach((p, i) => {
        if (!big && i !== sim.next) return;
        g.fillStyle = '#fffbea';
        g.strokeStyle = '#944327';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(p.x, p.z, i === sim.next ? 4 : 2.1, 0, 7);
        g.fill();
        g.stroke();
      });
    } else {
      for (const p of stamps)
        if (!sim.unlocked.has(p.id)) {
          g.save();
          g.translate(p.x, p.z);
          g.rotate(Math.PI / 4);
          g.fillStyle = '#a65827';
          g.fillRect(-2.6, -2.6, 5.2, 5.2);
          g.fillStyle = '#ffcf53';
          g.fillRect(-1.85, -1.85, 3.7, 3.7);
          g.restore();
        }
    }
    if (big && !course) {
      const size = Math.max(9.5, Math.min(14.5, (10.5 * range) / (canvas.clientWidth || 310)));
      g.font = '850 ' + size + 'px system-ui, sans-serif';
      g.lineWidth = size * 0.32;
      g.strokeStyle = '#fff1cc';
      g.textAlign = 'center';
      g.fillStyle = ink;
      for (const [text, x, y] of [
        ['Old Town', -32, 38],
        ['Snowdrop', -4, -59],
        ['Orchard', -64, -9],
        ['Marina', 67, 25],
      ]) {
        g.strokeText(text, x, y);
        g.fillText(text, x, y);
      }
    }
    if (!course) {
      if (!sim.race) {
        const angle = big ? 0 : r.yaw;
        marker(g, quay, 5.4, '#206878', 'F', angle);
        if (!sim.driving) marker(g, sim.car, 5.7, '#40516a', 'P', angle);
        if (peers)
          for (const peer of peers.values()) {
            if (!peer.race && peer.pose.vehicle !== 1) {
              marker(g, peer.pose, 4.7, ink, '', angle);
              marker(g, peer.pose, 2.95, paint(enamel[peer.skin % 8]), '', angle);
            }
          }
        if (sim.target) {
          g.save();
          const route = sim.directions();
          line(g, route.points, '#fff6d6', 4.2);
          if (!sim.driving) g.setLineDash([3.6, 1.9]);
          line(g, route.points, '#bf5137', 2.45);
          g.restore();
          marker(g, sim.target, 6.1, '#ae4528', sim.job ? String(sim.stop + 1) : '★', angle);
        }
      }
      if (sim.echo) marker(g, sim.echo, 4.4, '#15a8b7', '', big ? 0 : r.yaw);
      for (const d of sim.drivers) {
        g.beginPath();
        g.arc(d.pose.x, d.pose.z, big ? 3.7 : 3.3, 0, 7);
        g.fillStyle = paint(d.color);
        g.strokeStyle = '#fffae8';
        g.lineWidth = 1.7;
        g.fill();
        g.stroke();
      }
      g.translate(r.x, r.z);
      g.rotate(r.yaw);
      g.beginPath();
      g.moveTo(0, -8);
      g.lineTo(5.3, 5.8);
      g.lineTo(0, 3.9);
      g.lineTo(-5.3, 5.8);
      g.closePath();
      g.lineJoin = 'round';
      g.lineWidth = 2.6;
      g.strokeStyle = '#fff8e4';
      g.stroke();
      g.fillStyle = ink;
      g.fill();
    } else {
      const p = course.at(0);
      g.fillStyle = ink;
      g.fillRect(p.x - 6, p.z - 6, 12, 12);
      g.fillStyle = '#fff8e4';
      g.fillRect(p.x - 6, p.z - 6, 6, 6);
      g.fillRect(p.x, p.z, 6, 6);
    }
    g.restore();
  };
}

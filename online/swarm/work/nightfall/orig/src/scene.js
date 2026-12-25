import assets from 'onboard:art';
import { rooms, corridors, stations, hatches, paints, colors, clamp, WIDTH, HEIGHT } from './layout.js';
import { motion } from './motion.js';
import { distance } from './deck.js';
import { sheet, sprite } from './actors.js';
import { scale, margin, scenery, furnish, oval, box } from './environment.js';
export const cover = assets[0];
export function closestTask(s) {
  const p = s.players[s.me];
  if (p?.x == null) return -1;
  let best = Infinity,
    idx = -1;
  for (const q of stations.slice(0, 7)) {
    if (s.done.includes(q.id)) continue;
    const d = distance(p, q);
    if (d < best) {
      best = d;
      idx = q.id;
    }
  }
  return idx;
}
const img = async (src) => {
  const a = new Image();
  a.src = src;
  await a.decode();
  return a;
};
const ink = '#0b1b38';
const underwater = [...rooms, ...corridors];
function insideDeck(x, y) {
  return underwater.some(([l, t, w, h]) => x >= l - 4 && x <= l + w + 4 && y >= t - 10 && y <= t + h + 6);
}
export function miniMap(canvas, s) {
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.clearRect(0, 0, WIDTH, HEIGHT);
  for (const [x, y, w, h] of [...rooms, ...corridors]) box(c, x, y, w, h, 4, '#97c2e8a1');
  const me = s.players[s.me];
  for (const q of stations.slice(0, 7))
    if (!s.done.includes(q.id)) oval(c, q.x, q.y, 10, 10, '#ffd344', ink, 3);
  if (s.leak)
    for (const i of s.leak.sites) {
      const q = stations[i];
      oval(c, q.x, q.y, 20, 20, '#fc375a', '#ffdab2', 6);
    }
  if (s.scan) {
    c.font = '900 36px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    s.scan.forEach((n, i) => {
      if (!n) return;
      const q = stations[i];
      oval(c, q.x, q.y, 25, 25, '#57ffe7', ink, 4);
      c.fillStyle = ink;
      c.fillText(String(n), q.x, q.y);
    });
  }
  if (me?.x != null) oval(c, me.x, me.y, 17, 17, paints[me.i], 'white', 6);
}
export function scene(canvas) {
  const c = canvas.getContext('2d', { alpha: false }),
    track = motion();
  let sea,
    items,
    quality = 1,
    dest,
    cam,
    flash = -1,
    hitAt = 0;
  const ready = Promise.all(assets.slice(1).map(img)).then(async ([reef, atlas]) => {
    const floor = scenery(reef);
    sea = typeof createImageBitmap === 'function' ? await createImageBitmap(floor).catch(() => floor) : floor;
    items = furnish(atlas);
  });
  // Use one reusable stamp per visual variant. Text shaping and vector
  // tessellation are particularly expensive on software rasterizers.
  const stamps = new Map();
  function texture(key, w, h, draw) {
    let out = stamps.get(key);
    if (!out) {
      out = sheet(w, h);
      const pen = out.getContext('2d', { willReadFrequently: true });
      draw(pen);
      stamps.set(key, out);
    }
    return out;
  }
  const bubble = texture('bubble', 32, 32, (pen) => {
    oval(pen, 16, 16, 13, 13, '#ccffff30', '#ceffff89', 3);
    oval(pen, 12, 10, 3, 2, '#efffffaf');
  });
  function badge(x, y, text, fg, bg, size) {
    const stamp = texture(text + fg + bg, 192, 60, (pen) => {
      pen.font = '900 34px system-ui';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      const w = Math.min(188, pen.measureText(text).width + 36);
      box(pen, 96 - w / 2, 3, w, 54, 23, bg, ink, 3);
      pen.fillStyle = fg;
      pen.fillText(text, 96, 31, 161);
    });
    const k = size / 34;
    c.drawImage(stamp, x - 96 * k, y - 30 * k, 192 * k, 60 * k);
  }
  function ping(x, y, color, label, t) {
    const stamp = texture(label + color, 100, 110, (pen) => {
      pen.translate(50, 46);
      pen.scale(10, 10);
      pen.beginPath();
      pen.moveTo(-1.6, 2.6);
      pen.lineTo(0, 5.25);
      pen.lineTo(1.6, 2.6);
      pen.strokeStyle = ink;
      pen.lineWidth = 0.85;
      pen.stroke();
      pen.fillStyle = color;
      pen.fill();
      oval(pen, 0, 0, 3.8, 3.8, color, ink, 0.49);
      pen.textBaseline = 'middle';
      pen.textAlign = 'center';
      pen.font = '1000 5.2px system-ui';
      pen.fillStyle = ink;
      pen.fillText(label, 0, 0.13);
    });
    c.drawImage(stamp, x - 5, y + Math.sin(t * 4) * 0.68 - 4.6, 10, 11);
  }
  function paint(s, time, dt, top, bottom) {
    if (s.players[s.me]?.x == null) return;
    const w = innerWidth,
      h = innerHeight;
    const dpr = clamp(devicePixelRatio, 1, 1.35) * quality;
    const ratio = Math.min(dpr, Math.sqrt(2350000 / (w * h)));
    const pw = Math.round(w * ratio),
      ph = Math.round(h * ratio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const actors = s.players.filter((v) => v.x != null).map((p) => track.pose(p, s, dt, time));
    const self = actors.find((a) => a.own);
    const u = Math.max(w / 246, h / 210, Math.min(w / 82, Math.max(3.9, h / 99)));
    const left = self.x - (w * 0.5) / u,
      topEdge = self.y - (h * 0.54 + top * 0.3 - bottom * 0.4) / u;
    cam = { u, left, topEdge };
    const W = w / u,
      H = h / u;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(sea, (left + margin) * scale, (topEdge + margin) * scale, W * scale, H * scale, 0, 0, pw, ph);
    c.setTransform(u * ratio, 0, 0, u * ratio, -left * u * ratio, -topEdge * u * ratio);
    // Outside the windows, bubbles rise with a slight sideways drift.
    for (let n = 0; n < (quality < 0.85 ? 18 : 34); n++) {
      const x = (n * 59.7 - left * 0.84) % W;
      const h = (time * (1 + (n % 6)) + n * 37 + topEdge * 0.75) % H;
      const bx = left + ((x + W) % W) + Math.sin(time + 3 * n) * 0.72,
        by = topEdge + H - ((h + H) % H);
      if (bx >= 0 && bx <= WIDTH && by >= 0 && by <= HEIGHT && insideDeck(bx, by)) continue;
      const r = 0.42 + (n % 4) * 0.11;
      c.drawImage(bubble, bx - r, by - r, r * 2, r * 2);
    }
    const k = s.role === 'killer';
    const dot = (time * 2) % 1;
    for (const a of hatches) {
      if (Math.abs(a.x - self.x) > W * 0.6 || Math.abs(a.y - self.y) > H * 0.7) continue;
      if (k) oval(c, a.x, a.y, 7.6, 5.6, null, '#ff334d', 0.5 + 0.2 * dot);
    }
    if (dest) {
      if (distance(dest, self) < 2 || time - dest.at > 9) dest = null;
      else {
        oval(c, dest.x, dest.y, 3.7 + 0.6 * dot, 1.98 + 0.3 * dot, '#bfffff59', 'white', 0.48);
        oval(c, dest.x, dest.y, 1.1, 0.68, '#fff');
      }
    }
    for (const body of s.bodies) {
      const { x, y, i } = body;
      oval(c, x, y, 8.2, 3.45, '#8e2348aa', '#8b253c', 0.48);
      for (let n = 0; n < 6; n++)
        oval(c, x + Math.sin(i + n * 45) * 9, y + Math.cos(n * 16) * 3, 0.45 + n * 0.08, 0.42, '#92133e');
      c.drawImage(sprite(i, -1), x - 9.2, y - 14.2, 18.3, 16);
    }
    const visible = items.filter(
      (o) => o.x + o.w / 2 > left && o.x - o.w / 2 < left + W && o.y >= topEdge && o.y - o.h < topEdge + H,
    );
    const entries = [...visible, ...actors.map((a) => ({ ...a, depth: a.y + (a.own ? 6 : 0) }))].sort(
      (a, b) => a.depth - b.depth,
    );
    for (const it of entries) {
      const { x, y } = it;
      if (it.tex) {
        const hide = self.y < it.depth && self.y > y - it.h - 2 && Math.abs(self.x - x) < it.w * 0.52 + 3;
        if (hide) c.globalAlpha = 0.48;
        c.drawImage(it.tex, x - it.w * 0.5, y - it.h, it.w, it.h);
        c.globalAlpha = 1;
        continue;
      }
      const { p, own, b } = it;
      const target = s.victim === p.i || s.danger === p.i;
      oval(c, x, y, 5.45, 2.1, '#0e224571');
      if (own || target) oval(c, x, y, 6.25, 2.56, null, target ? '#ff203c' : '#fff', target ? 0.78 : 0.46);
      if (target) oval(c, x, y, 7.2 + dot, 3.2 + dot * 0.3, null, '#ed184877', 0.42);
      b.walk = (b.walk ?? 0) + (p.move ? dt * 14 : 0);
      const frame = p.move ? 2 + (Math.floor(b.walk) % 8) : (time + p.i * 0.8) % 4 < 0.1 ? 1 : 0;
      const bob = Math.sin(time * 3 + p.i) * 0.23;
      c.save();
      c.translate(x, y + (p.dead ? -3 + Math.sin(time * 3) : 0));
      c.scale(p.face || 1, 1);
      if (p.dead || p.away) c.globalAlpha = 0.54;
      const vy = y - (b.prevY ?? y);
      if (!p.move) b.back = false;
      if (Math.abs(vy) > 0.02 || Math.abs(x - (b.prevX ?? x)) > 0.03)
        b.back = vy < -0.03 && Math.abs(vy) > Math.abs(x - b.prevX) * 1.6;
      b.prevX = x;
      b.prevY = y;
      c.drawImage(sprite(p.i, frame, b.back), -9.1, -15.85 + bob, 18.2, 17.4 - bob);
      if (p.dead) oval(c, 0, -18, 3, 0.75, null, '#ffff94', 0.48);
      c.restore();
    }
    for (const a of actors.sort((a, b) => a.own - b.own)) {
      const { x, y, own, p } = a;
      if (!own && Math.abs(self.y - y) < 5 && Math.abs(self.x - x) < 10) continue;
      const target = s.victim === p.i || s.danger === p.i;
      const dy = p.dead ? 25 : 17.3;
      badge(
        x,
        y - dy,
        p.away ? 'Away' : own ? 'You' : colors[p.i],
        target ? '#fff' : own ? ink : '#fff',
        target ? '#de1745' : own ? '#fff' : ink,
        clamp(15 / u, 2.05, 3),
      );
    }
    if (s.scan) oval(c, self.x, self.y, 5 + dot * 65, 5 + dot * 65, null, '#3effe878', 0.6);
    if (s.leak) {
      const size = 1.2 + Math.sin(time * 5) * 0.6;
      c.strokeStyle = '#fe4767aa';
      c.lineWidth = size;
      c.strokeRect(left, topEdge, W, H);
    }
    if (s.dark && !(k || self.p.dead)) {
      const g = c.createRadialGradient(self.x, self.y, 9, self.x, self.y, 28);
      g.addColorStop(0, '#00031600');
      g.addColorStop(0.71, '#040a20bd');
      g.addColorStop(1, '#03081bfa');
      c.fillStyle = g;
      c.fillRect(left, topEdge, W, H);
    }
    for (const it of visible) {
      if (s.leak?.sites.includes(it.id)) {
        const x = it.x,
          y = it.y;
        for (let i = 0; i < 9; i++) {
          const f = (time * 1.6 + i * 0.347) % 1;
          const size = 0.6 + 1.4 * f;
          c.drawImage(bubble, x + Math.sin(i * 12) * f * 11 - size, y - f * 30, size * 2, size * 2);
        }
        ping(x + it.w * 0.34, y - it.h * 0.78, '#ff334d', '!', time);
        continue;
      }
      if (it.id > 6 || s.done.includes(it.id)) continue;
      if (!k && s.dark && distance(it, self) > 27) continue;
      ping(it.x + it.w * 0.34, it.y - it.h * 0.78, '#ffdb3a', '!', time);
    }
    for (const q of s.bodies) if (!s.hunt && !self.p.dead) ping(q.x - 5, q.y - 12, '#ff526a', '!', time);
    if (s.flash !== flash) {
      flash = s.flash;
      if (flash >= 0) hitAt = time;
    }
    if (flash >= 0) {
      const body = s.bodies.find((b) => b.i === flash);
      if (body) {
        const f = clamp((time - hitAt) / 0.49, 0, 1);
        c.save();
        c.translate(body.x, body.y - 6);
        c.globalAlpha = 1 - f;
        c.rotate(-0.8 + f * 0.46);
        c.scale(1 + f, 0.8 + f);
        c.fillStyle = '#ff2553';
        c.beginPath();
        c.moveTo(-14, -3);
        c.quadraticCurveTo(-3, 4, 16, -3);
        c.quadraticCurveTo(0, 11, -14, -3);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 0.79;
        c.stroke();
        c.restore();
      }
    }
  }
  return {
    ready,
    paint,
    receive: track.receive,
    configure: (q) => (quality = q),
    intent(x, y, no) {
      dest = null;
      track.intent(x, y, no);
    },
    destination(point, id) {
      dest = { ...point, at: performance.now() / 1000 };
      track.intent(0, 0, id, point);
    },
    point(x, y) {
      return cam ? { x: x / cam.u + cam.left, y: y / cam.u + cam.topEdge } : null;
    },
  };
}

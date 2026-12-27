import { short } from './names.js';
import assets from 'onboard:art';
import {
  rooms,
  corridors,
  stations,
  hatches,
  cameras,
  paints,
  clamp,
  WIDTH,
  HEIGHT,
  SCREENS,
} from './layout.js';
import { motion } from './motion.js';
import { distance, sees, shadows } from './deck.js';
import { sheet, sprite, stamp, fallen, frame, lift, rehearse } from './actors.js';
import { scale, margin, scenery, furnish, oval, box } from './environment.js';
import { lens, monitor, screenWall, wallScreens } from './cameras.js';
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
const shade = '#06122e70';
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
    else if (s.role === 'crew') oval(c, q.x, q.y, 10, 10, '#4fe07a', ink, 3);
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
  const fixedAt = new Map();
  let behind = 0,
    waited = 0;
  const ready = Promise.all(assets.slice(1).map(img)).then(async ([reef, atlas]) => {
    const floor = scenery(reef);
    sea = typeof createImageBitmap === 'function' ? await createImageBitmap(floor).catch(() => floor) : floor;
    items = furnish(atlas, screenWall);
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
  // The same tint as the floor below it, for equipment in a place out of view.
  const dimmed = (it) =>
    (it.dim ??= (() => {
      const out = sheet(it.tex.width, it.tex.height),
        pen = out.getContext('2d');
      pen.drawImage(it.tex, 0, 0);
      pen.globalCompositeOperation = 'source-atop';
      pen.fillStyle = shade;
      pen.fillRect(0, 0, out.width, out.height);
      return out;
    })());
  const deckFloor = new Path2D();
  for (const [x, y, w, h] of underwater) deckFloor.rect(x, y, w, h);
  const bubble = texture('bubble', 32, 32, (pen) => {
    oval(pen, 16, 16, 13, 13, '#ccffff30', '#ceffff89', 3);
    oval(pen, 12, 10, 3, 2, '#efffffaf');
  });
  function badge(x, y, text, fg, bg, size) {
    // Names can be longer than colours.
    const wide = text.length > 8 ? 340 : 192;
    const stamp = texture(text + fg + bg, wide, 60, (pen) => {
      pen.font = '900 34px system-ui';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      const w = Math.min(wide - 4, pen.measureText(text).width + 36);
      box(pen, wide / 2 - w / 2, 3, w, 54, 23, bg, ink, 3);
      pen.fillStyle = fg;
      pen.fillText(text, wide / 2, 31, wide - 31);
    });
    const k = size / 34;
    c.drawImage(stamp, x - (wide / 2) * k, y - 30 * k, wide * k, 60 * k);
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
  // The sign on something fixed: it pops up, then stays as a small green check.
  function check(x, y, age) {
    const stamp = texture('check', 100, 100, (pen) => {
      pen.translate(50, 50);
      oval(pen, 0, 0, 40, 40, '#35c964', '#fff', 7);
      pen.beginPath();
      pen.moveTo(-18, 1);
      pen.lineTo(-5, 15);
      pen.lineTo(19, -13);
      pen.strokeStyle = '#fff';
      pen.lineWidth = 10;
      pen.lineCap = pen.lineJoin = 'round';
      pen.stroke();
    });
    const pop = age < 0.18 ? (age / 0.18) * 1.4 : 1 + 0.4 * clamp((1.5 - age) / 0.35, 0, 1);
    const size = 4.2 * pop,
      rise = age < 1.5 ? 1.5 : 1.5 * clamp((1.8 - age) / 0.3, 0, 1);
    if (age < 0.7)
      oval(c, x, y - rise, 3 + age * 8, 3 + age * 8, null, 'rgba(95,255,140,' + (0.7 - age) + ')', 0.6);
    c.drawImage(stamp, x - size / 2, y - rise - size / 2, size, size);
  }
  function paint(s, time, dt, top, bottom, screens) {
    if (s.players[s.me]?.x == null) return;
    // A picture in every frame there is time for.
    if (dt < 0.03 || ++waited % 4 === 0) rehearse(s.looks);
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
    const actors = [
      ...s.players.filter((v) => v.x != null).map((p) => track.pose(p, s, dt, time)),
      ...track.fading(dt),
    ];
    const self = actors.find((a) => a.own);
    if (s.watch && screens) {
      monitor(screens, s, { sea, items, actors, time, dt });
      // The room behind the screens is mostly covered. Refresh it now and then.
      if (behind++ % 10) return;
    }
    const u = Math.max(w / 246, h / 210, Math.min(w / 82, Math.max(3.9, h / 99)));
    const left = self.x - (w * 0.5) / u,
      topEdge = self.y - (h * 0.54 + top * 0.3 - bottom * 0.4) / u;
    cam = { u, left, topEdge };
    const W = w / u,
      H = h / u;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(sea, (left + margin) * scale, (topEdge + margin) * scale, W * scale, H * scale, 0, 0, pw, ph);
    c.setTransform(u * ratio, 0, 0, u * ratio, -left * u * ratio, -topEdge * u * ratio);
    // Walls end the view. Darken the floor behind them, so it is clear why nobody shows there.
    // A ghost sees through them.
    const ghost = self.p.dead;
    c.save();
    c.clip(deckFloor);
    c.beginPath();
    for (const shape of ghost ? [] : shadows(self)) {
      shape.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    }
    c.fillStyle = shade;
    c.fill();
    c.restore();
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
      fallen(c, i, s.looks[i], x, y);
    }
    const visible = items.filter(
      (o) => o.x + o.w / 2 > left && o.x - o.w / 2 < left + W && o.y >= topEdge && o.y - o.h < topEdge + H,
    );
    const eyes = cameras.map((q) => ({ ...q, camera: true, depth: q.y }));
    const entries = [
      ...visible,
      ...eyes,
      ...actors.map((a) => ({ ...a, depth: a.y + (a.own ? 6 : 0) })),
    ].sort((a, b) => a.depth - b.depth);
    for (const it of entries) {
      const { x, y } = it;
      if (it.camera) {
        lens(c, it, time, s.watched);
        continue;
      }
      if (it.tex) {
        // See-through while anybody in view is behind it, not only you.
        const hide = actors.some(
          (a) => a.y < it.depth && a.y > y - it.h - 2 && Math.abs(a.x - x) < it.w * 0.5 + 6,
        );
        it.veil = clamp((it.veil ?? 0) + (hide ? dt : -dt) / 0.12, 0, 1);
        const alpha = 1 - 0.6 * it.veil,
          lit = ghost || sees(self, it, Infinity);
        it.lit = clamp((it.lit ?? +lit) + (lit ? dt : -dt) / 0.2, 0, 1);
        c.globalAlpha = alpha;
        if (it.lit < 1) c.drawImage(dimmed(it), x - it.w * 0.5, y - it.h, it.w, it.h);
        c.globalAlpha = alpha * it.lit;
        if (it.lit > 0) c.drawImage(it.tex, x - it.w * 0.5, y - it.h, it.w, it.h);
        c.globalAlpha = 1;
        if (it.live) wallScreens(c, it, s, { sea, items, time, lit: it.lit, alpha });
        continue;
      }
      const { p, own, b } = it;
      if (p.low || (own && s.inside >= 0)) {
        // Only the hidden killer and ghosts see it: the open hatch, with a pair of eyes looking out.
        oval(c, x, y, 7.6, 5.5, '#020a18', '#ff334d', 0.7);
        if ((time * 0.9) % 4 > 0.14)
          for (const side of [-2, 2]) {
            oval(c, x + side, y - 0.4, 1.35, 1.6, '#fff');
            oval(c, x + side + Math.sin(time * 0.8) * 0.5, y - 0.2, 0.62, 0.85, '#ff2553');
          }
        continue;
      }
      const target = s.victim === p.i;
      c.globalAlpha = it.shown;
      oval(c, x, y, 5.45, 2.1, '#0e224571');
      if (own || target) oval(c, x, y, 6.25, 2.56, null, target ? '#ff203c' : '#fff', target ? 0.78 : 0.46);
      if (target) oval(c, x, y, 7.2 + dot, 3.2 + dot * 0.3, null, '#ed184877', 0.42);
      b.walk = (b.walk ?? 0) + (p.move ? dt * 14 : 0);
      const pose = frame(s.looks[p.i], p.move, b.walk, time + p.i, (time + p.i * 0.8) % 4 < 0.1);
      const bob = Math.sin(time * 3 + p.i) * 0.23;
      c.save();
      c.translate(x, y + (p.dead ? -3 + Math.sin(time * 3) : 0));
      c.scale(p.face || 1, 1);
      if (p.dead || p.away) c.globalAlpha = 0.54 * it.shown;
      const vy = y - (b.prevY ?? y);
      if (!p.move) b.back = false;
      if (Math.abs(vy) > 0.02 || Math.abs(x - (b.prevX ?? x)) > 0.03)
        b.back = vy < -0.03 && Math.abs(vy) > Math.abs(x - b.prevX) * 1.6;
      b.prevX = x;
      b.prevY = y;
      stamp(c, sprite(p.i, pose, b.back, s.looks[p.i]), 0.0875, 0.087 - bob / 200, 0, 0.158 + bob * 0.08);
      if (p.dead) oval(c, 0, -18, 3, 0.75, null, '#ffff94', 0.48);
      c.restore();
      c.globalAlpha = 1;
    }
    // Names never cover each other: yours keeps its place, the others move up a line where it is crowded.
    const size = clamp(15 / u, 2.05, 3),
      labels = [];
    for (const a of actors.sort((a, b) => b.own - a.own || a.p.i - b.p.i)) {
      const { x, y, own, p } = a;
      // Your own label would cover the screens you came to look at.
      if (own && !ghost && distance(self, stations[SCREENS]) < 20) continue;
      const target = s.victim === p.i;
      const dy = (p.dead ? 25 : 17.3) + lift(s.looks[p.i]);
      const text = p.away ? 'Away' : own ? (s.inside >= 0 ? 'Hidden' : ghost ? 'You · Ghost' : 'You') : short(s.names[p.i]);
      const half = ([...text].length * 0.56 + 1.1) * size * 0.5,
        line = size * 1.75;
      let level = 0;
      while (level < 5 && labels.some((q) => Math.abs(q.x - x) < q.half + half && Math.abs(q.y - (y - dy - level * line)) < line * 0.92)) level++;
      labels.push({ x, y: y - dy - level * line, half });
      a.b.rise = own ? 0 : (a.b.rise ?? level) + (level - (a.b.rise ?? level)) * Math.min(1, dt * 10);
      c.globalAlpha = a.shown;
      badge(
        x,
        y - dy - a.b.rise * line,
        text,
        target ? '#fff' : own ? ink : '#fff',
        target ? '#de1745' : own ? '#fff' : ink,
        size,
      );
    }
    c.globalAlpha = 1;
    if (s.scan) oval(c, self.x, self.y, 5 + dot * 65, 5 + dot * 65, null, '#3effe878', 0.6);
    if (s.leak) {
      const size = 1.2 + Math.sin(time * 5) * 0.6;
      c.strokeStyle = '#fe4767aa';
      c.lineWidth = size;
      c.strokeRect(left, topEdge, W, H);
    }
    if (s.dark && !(k || ghost)) {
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
      if (it.id > 6) continue;
      if (!k && s.dark && distance(it, self) > 27) continue;
      const age = Math.max(0, time - (fixedAt.get(it.id) ?? -Infinity)),
        done = s.done.includes(it.id);
      if (!k && (done || age < 2.4)) check(it.x + it.w * 0.34, it.y - it.h * 0.78, age);
      if (done || (!k && age < 2.4)) continue;
      ping(it.x + it.w * 0.34, it.y - it.h * 0.78, '#ffdb3a', '!', time);
    }
    // Something to report. Without meetings a body is only a warning.
    if (!s.hunt && s.options.meetings === 'on' && !self.p.dead)
      for (const q of s.bodies) ping(q.x - 5, q.y - 12, '#ff526a', '!', time);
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
    where: track.where,
    configure: (q) => (quality = q),
    fixed: (i) => fixedAt.set(i, performance.now() / 1000),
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

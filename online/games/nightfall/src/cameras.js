import { short } from './names.js';
import { cameras, rooms, WIDTH, HEIGHT } from './layout.js';
import { sheet, sprite, stamp, fallen, frame, lift } from './actors.js';
import { scale, margin, oval, box, grad } from './environment.js';
const ink = '#0b1b38';
// The camera itself, mounted high on a wall. It sweeps the room, and its light blinks while somebody watches.
export function lens(c, { x, y }, time, watched) {
  const turn = Math.sin(time * 0.55 + x) * 0.5,
    on = watched && (time * 1.8) % 1 < 0.6;
  c.save();
  c.translate(x, y - 7.2);
  box(c, -1.5, -2.6, 3, 2.7, 0.5, '#5f7694', ink, 0.4);
  c.rotate(turn);
  box(c, -2.3, -0.7, 4.6, 6, 1.1, grad(c, -2.3, 0, 2.3, 0, '#f4f8fd', '#c3cfdf', '#8d9cb3'), ink, 0.45);
  box(c, -2.9, -1, 5.8, 1.5, 0.5, '#dfe7f1', ink, 0.4);
  oval(c, 0, 5.1, 2, 1.45, '#121d35', ink, 0.4);
  oval(c, 0, 5.2, 1.15, 0.8, '#2f79c9');
  oval(c, -0.4, 4.95, 0.35, 0.25, '#e6f6ff');
  if (on) oval(c, 0, 1.7, 2.3, 2.3, '#ff2b4a55');
  oval(c, 0, 1.7, 0.85, 0.85, on ? '#ff3355' : '#5b2230', ink, 0.25);
  c.restore();
}
// The desk in front of the screens takes this much of the bottom, in units.
const desk = 7;
// Where the six screens sit on the wall, in units from its top left corner.
const screens = (w, h) =>
  cameras.map((_, n) => {
    const sw = (w - 2.6) / 3,
      sh = (h - desk - 1.8) / 2;
    return [0.9 + (n % 3) * (sw + 0.4), 0.8 + Math.floor(n / 3) * (sh + 0.4), sw, sh];
  });
// The wall in the camera room: housing, desk and keyboards. The pictures are drawn live on top.
export function screenWall(c, w, h) {
  const top = h - desk;
  box(c, 0.2, 0.2, w - 0.4, top, 1.4, grad(c, 0, 0, 0, top, '#6a7da0', '#222e47'), ink, 0.6);
  for (const [x, y, sw, sh] of screens(w, h))
    box(c, x, y, sw, sh, 0.8, grad(c, 0, y, 0, y + sh, '#2c374e', '#0c1322'), '#05090f', 0.25);
  box(c, 1, top + 0.5, w - 2, desk - 0.9, 1, grad(c, 0, top, 0, h, '#d6dfeb', '#7f8ea8'), ink, 0.5);
  box(c, 1.6, top + 0.95, w - 3.2, 0.7, 0.3, '#ffffff8c');
  for (let n = 0; n < 3; n++) {
    const x = w * (0.2 + 0.3 * n);
    box(c, x - 3.6, top + 1.9, 7.2, 2.9, 0.45, '#1b2740', ink, 0.25);
    for (let j = 0; j < 12; j++)
      box(c, x - 3.1 + (j % 6) * 1.05, top + 2.4 + Math.floor(j / 6) * 1.05, 0.8, 0.75, 0.12, '#54709b');
  }
}
// How much wider than the screen each picture is, so the camera has room to sweep.
const spare = 1.12;
let reels;
// A still of each room as a security camera shows it, and the glass in front of it.
// Drawn once; people are added on top.
function film(sea, items, w, h) {
  return cameras.map(({ room }) => {
    const [x, y, rw, rh, name] = rooms[room],
      W = Math.round(26 * w * spare),
      H = Math.round(26 * h * spare),
      out = sheet(W, H),
      c = out.getContext('2d'),
      vw = Math.max(((rh + 4) * W) / H, rw * 0.98),
      vh = (vw * H) / W,
      vx = x + rw / 2 - vw / 2,
      vy = y + rh / 2 - 2 - vh / 2;
    c.imageSmoothingQuality = 'high';
    c.drawImage(sea, (vx + margin) * scale, (vy + margin) * scale, vw * scale, vh * scale, 0, 0, W, H);
    c.save();
    c.scale(W / vw, H / vh);
    c.translate(-vx, -vy);
    for (const it of items
      .filter((q) => q.x > x && q.x < x + rw && q.y > y && q.y < y + rh)
      .sort((a, b) => a.y - b.y))
      c.drawImage(it.tex, it.x - it.w / 2, it.y - it.h, it.w, it.h);
    c.restore();
    c.globalCompositeOperation = 'color';
    c.fillStyle = '#2f93a58c';
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = '#a9ced4';
    c.fillRect(0, 0, W, H);
    // The glass: scan lines, darker corners, a slanted reflection and the name of the place.
    const glass = sheet(Math.round(20 * w), Math.round(20 * h)),
      g = glass.getContext('2d');
    g.scale(20, 20);
    g.fillStyle = '#00101a3d';
    for (let v = 0; v < h; v += 0.6) g.fillRect(0, v, w, 0.22);
    const edge = g.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.75);
    edge.addColorStop(0, '#00101a00');
    edge.addColorStop(1, '#00101a94');
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
    g.beginPath();
    g.moveTo(w * 0.66, 0);
    g.lineTo(w * 0.9, 0);
    g.lineTo(w * 0.58, h);
    g.lineTo(w * 0.34, h);
    g.fillStyle = '#ffffff17';
    g.fill();
    g.font = '800 1.5px system-ui';
    g.textBaseline = 'middle';
    box(g, 0.3, 0.35, g.measureText(name).width + 0.9, 2, 0.4, '#02141bd9');
    g.fillStyle = '#e6fdff';
    g.fillText(name, 0.75, 1.42);
    return { out, glass, vx, vy, vw, vh };
  });
}
// Twelve pictures a second, like a real security camera, kept on one sheet. Drawing the wall
// again on every frame would slow the whole game down.
const rate = 12,
  detail = 11;
let tape, shine, taken;
// The live pictures on the wall, seen by anybody in the room.
export function wallScreens(c, it, s, { sea, items, time, lit, alpha }) {
  const blind = s.dark && s.role !== 'killer' && !s.players[s.me].dead,
    // Without a clear view the screens look off. Empty rooms there would be a lie.
    on = blind || s.wall ? lit : 0;
  if (!tape) {
    tape = sheet(Math.round(it.w * detail), Math.round(it.h * detail));
    shine = sheet(128, 128);
    const pen = shine.getContext('2d'),
      glow = pen.createRadialGradient(64, 64, 4, 64, 64, 64);
    glow.addColorStop(0, 'rgb(120,235,255)');
    glow.addColorStop(1, 'rgba(120,235,255,0)');
    pen.fillStyle = glow;
    pen.fillRect(0, 0, 128, 128);
  }
  const shot = Math.floor(time * rate);
  if (shot !== taken) {
    taken = shot;
    record(tape.getContext('2d'), it, s, { sea, items, time, on, blind });
  }
  c.save();
  c.globalAlpha = alpha;
  c.drawImage(tape, it.x - it.w / 2, it.y - it.h, it.w, it.h);
  // Their light falls on the desk and the floor.
  c.globalAlpha = alpha * on * (0.26 + 0.025 * Math.sin(time * 9) + 0.02 * Math.sin(time * 23));
  if (on) c.drawImage(shine, it.x - it.w * 0.55, it.y - 1 - it.w * 0.23, it.w * 1.1, it.w * 0.46);
  c.restore();
}
function record(c, it, s, { sea, items, time, on, blind }) {
  const spots = screens(it.w, it.h),
    w = spots[0][2] - 0.7,
    h = spots[0][3] - 0.7,
    top = it.h - desk;
  reels ??= film(sea, items, w, h);
  c.setTransform(detail, 0, 0, detail, 0, 0);
  c.clearRect(0, 0, it.w, it.h);
  spots.forEach(([sx, sy], n) => {
    const { out, glass, vx, vy, vw, vh } = reels[n];
    c.save();
    c.translate(sx + 0.35, sy + 0.35);
    c.beginPath();
    c.roundRect(0, 0, w, h, 0.6);
    c.clip();
    if (blind) snowfall(c, 0, 0, w, h, time + n);
    else if (on) {
      // The picture sweeps with its camera. Now and then it jumps for a moment.
      const beat = (time + n * 5.3) % 11,
        jump = beat < 0.12 ? Math.sin(beat * 160) * 0.6 : 0,
        sweep = Math.sin(time * 0.55 + cameras[n].x);
      c.save();
      c.translate((-w * (spare - 1) * (1 + sweep)) / 2 + jump, (-h * (spare - 1)) / 2);
      c.drawImage(out, 0, 0, w * spare, h * spare);
      c.scale((w * spare) / vw, (h * spare) / vh);
      c.translate(-vx, -vy);
      for (const [cam, x, y, move, face] of s.wall ?? []) {
        if (cam !== n) continue;
        // Everybody is the same pale figure here. Press Watch to see who it is.
        const pose = move ? 2 + (Math.floor(time * 12) % 8) : 0;
        oval(c, x, y, 11, 4, '#02141bb0');
        c.save();
        c.translate(x, y);
        c.scale(face || 1, 1);
        stamp(c, sprite(7, pose), 0.173, 0.173, 0, 0.5);
        c.restore();
        // The system marks whatever moves.
        if (!move) continue;
        c.strokeStyle = '#ffe14d';
        c.lineWidth = 2;
        c.beginPath();
        for (const [dx, dy, a, b] of [
          [-17, -34, 1, 1],
          [17, -34, -1, 1],
          [-17, 6, 1, -1],
          [17, 6, -1, -1],
        ]) {
          c.moveTo(x + dx + a * 8, y + dy);
          c.lineTo(x + dx, y + dy);
          c.lineTo(x + dx, y + dy + b * 8);
        }
        c.stroke();
      }
      c.restore();
      c.fillStyle = 'rgba(150,240,255,' + (0.05 + 0.025 * Math.sin(time * 13 + n)) + ')';
      c.fillRect(0, 0, w, h);
    }
    // A slow bright band rolls down the glass.
    c.fillStyle = '#d5fbff24';
    c.fillRect(0, ((time * 2.6 + n * 2.1) % (h + 2.4)) - 1.6, w, 1.3);
    c.drawImage(glass, 0, 0, w, h);
    if ((time + n * 0.2) % 1.2 < 0.75) oval(c, w - 1.2, 1.35, 0.55, 0.55, '#ff3355');
    if (on < 1) {
      c.fillStyle = 'rgba(9,20,34,' + 0.94 * (1 - on) + ')';
      c.fillRect(0, 0, w, h);
    }
    c.restore();
  });
  // Keys light up as the system works.
  for (let n = 0; on && n < 3; n++)
    for (let j = 0; j < 2; j++) {
      const key = Math.floor(
          Math.abs(Math.sin(Math.floor(time * 2.2 + n * 0.7) * 12.9 + n * 7 + j * 3.1)) * 12,
        ),
        x = it.w * (0.2 + 0.3 * n) - 3.1 + (key % 6) * 1.05;
      box(c, x, top + 2.4 + Math.floor(key / 6) * 1.05, 0.8, 0.75, 0.12, j ? '#ffcc33' : '#59f2ff');
    }
}
// What the person at the screens sees: six rooms, live.
export function monitor(canvas, s, { sea, items, actors, time, dt }) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = Math.min(devicePixelRatio || 1, 1.5);
  if (!w || !h) return;
  const pw = Math.round(w * ratio),
    ph = Math.round(h * ratio);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const c = canvas.getContext('2d', { alpha: false }),
    cols = w > h * 1.15 ? 3 : 2,
    lines = 6 / cols,
    gap = 5,
    cw = (w - gap * (cols - 1)) / cols,
    ch = (h - gap * (lines - 1)) / lines,
    blind = s.dark && s.role !== 'killer' && !s.players[s.me].dead;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.fillStyle = '#030b18';
  c.fillRect(0, 0, w, h);
  cameras.forEach((q, n) => {
    const [x, y, rw, rh, name] = rooms[q.room],
      left = (n % cols) * (cw + gap),
      top = Math.floor(n / cols) * (ch + gap);
    c.save();
    c.beginPath();
    c.roundRect(left, top, cw, ch, 7);
    c.clip();
    if (blind) {
      snowfall(c, left, top, cw, ch, time + n);
      tag(c, left + cw / 2, top + ch / 2, 'No signal', '#fff', ink);
    } else {
      const u = Math.min(cw / (rw + 8), ch / (rh + 18)),
        vw = cw / u,
        vh = ch / u,
        vx = Math.min(WIDTH + margin - vw, Math.max(-margin, x + rw / 2 - vw / 2)),
        vy = Math.min(HEIGHT + margin - vh, Math.max(-margin, y + rh / 2 - 3 - vh / 2));
      c.drawImage(
        sea,
        (vx + margin) * scale,
        (vy + margin) * scale,
        vw * scale,
        vh * scale,
        left,
        top,
        cw,
        ch,
      );
      c.save();
      c.translate(left, top);
      c.scale(u, u);
      c.translate(-vx, -vy);
      const here = (a) => a.x > x - 4 && a.x < x + rw + 4 && a.y > y - 4 && a.y < y + rh + 4;
      for (const b of s.bodies.filter(here)) {
        oval(c, b.x, b.y, 8.2, 3.45, '#8e2348aa', '#8b253c', 0.48);
        fallen(c, b.i, s.looks[b.i], b.x, b.y);
      }
      const people = actors.filter((a) => !a.p.low && here(a));
      for (const it of [...items.filter(here), ...people.map((a) => ({ ...a, depth: a.y }))].sort(
        (a, b) => a.depth - b.depth,
      )) {
        if (it.tex) {
          const behind = people.some(
            (a) => a.y < it.depth && a.y > it.y - it.h - 2 && Math.abs(a.x - it.x) < it.w / 2 + 6,
          );
          c.globalAlpha = behind ? 0.45 : 1;
          c.drawImage(it.tex, it.x - it.w / 2, it.y - it.h, it.w, it.h);
          c.globalAlpha = 1;
          continue;
        }
        const { p, b } = it;
        c.globalAlpha = it.shown * (p.dead ? 0.54 : 1);
        oval(c, it.x, it.y, 5.45, 2.1, '#0e224571');
        b.reel = (b.reel ?? 0) + (p.move ? dt * 14 : 0);
        c.save();
        c.translate(it.x, it.y);
        c.scale(p.face || 1, 1);
        stamp(
          c,
          sprite(p.i, frame(s.looks[p.i], p.move, b.reel, time + p.i), b.back, s.looks[p.i]),
          0.0875,
          0.087,
          0,
          0.158,
        );
        c.restore();
        c.globalAlpha = 1;
      }
      c.restore();
      // Names stay readable at any size of the picture.
      const size = cw < 190 ? 8 : 10;
      for (const a of people) {
        const cx = left + (a.x - vx) * u,
          cy = top + (a.y - 17 - lift(s.looks[a.p.i]) - vy) * u;
        tag(c, cx, Math.max(top + 24, cy - size * 0.6), a.own ? 'You' : short(s.names[a.p.i]), '#fff', ink, size);
        if (a.p.doing) tag(c, cx, top + (a.y + 3 - vy) * u + size * 0.7, 'Fixing', ink, '#ffd345', size);
      }
    }
    // The look of an old monitor.
    c.fillStyle = '#0d3a5a26';
    c.fillRect(left, top, cw, ch);
    c.fillStyle = '#0207122e';
    for (let v = (time * 9) % 4; v < ch; v += 4) c.fillRect(left, top + v, cw, 1.4);
    c.fillStyle = '#c9f4ff0d';
    c.fillRect(left, top + ((time * 34 + n * 40) % (ch + 60)) - 30, cw, 26);
    c.fillStyle = '#030b18b8';
    c.fillRect(left, top, cw, 17);
    c.font = '800 ' + (cw < 170 ? 9 : 11) + 'px system-ui';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillStyle = '#e8fbff';
    c.fillText('CAM ' + (n + 1) + '  ' + name.toUpperCase(), left + 7, top + 9);
    if (time % 1.2 < 0.75) oval(c, left + cw - 10, top + 8.5, 3.4, 3.4, '#ff3355');
    c.restore();
  });
}
function tag(c, x, y, text, fg, bg, size = 10) {
  c.font = '800 ' + size + 'px system-ui';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(text).width + size;
  box(c, x - w / 2, y - size * 0.7, w, size * 1.3, size / 2, bg);
  c.fillStyle = fg;
  c.fillText(text, x, y);
}
let snow;
function snowfall(c, x, y, w, h, time) {
  if (!snow) {
    snow = sheet(96, 72);
    const pen = snow.getContext('2d'),
      data = pen.createImageData(96, 72);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = 25 + Math.random() * 90;
      data.data.set([v, v * 1.1, v * 1.25, 255], i);
    }
    pen.putImageData(data, 0, 0);
  }
  const flip = Math.floor(time * 14) % 2 ? -1 : 1;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(flip, Math.floor(time * 9) % 2 ? -1 : 1);
  c.drawImage(snow, -w / 2, -h / 2, w, h);
  c.restore();
}

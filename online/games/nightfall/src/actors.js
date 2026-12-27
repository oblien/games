import { hats, slots, bare, SHAPE } from './wardrobe.js';
import { shapes, pen, mitt, ink } from './shapes.js';
export const sheet = (w, h) => {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
};
const cache = new Map(),
  ROOM = 420;
// Room around a character for tall hats, wide wings and held things, in pixels. The feet are at
// MID, FLOOR. Everything is drawn at double size.
export const MID = 130,
  FLOOR = 240;
const W = 302,
  HEIGHT = 264,
  // Somebody lying down also reaches below the feet.
  LYING = 360;
// The server always tells who somebody is. Without a name, as on the wall of screens, it is the first.
export const shapeOf = (look) => shapes[look?.[SHAPE]] ?? Object.values(shapes)[0];
// Which picture to show: 0 stands, 1 blinks, 2–9 walk, and from 10 on something that never stands still.
const LOOP = 16;
export const frame = (look, moving, walk, time, blink = false) =>
  moving
    ? 2 + (Math.floor(walk) % 8)
    : shapeOf(look).alive
      ? 10 + (Math.floor(time * 5) % LOOP)
      : blink
        ? 1
        : 0;
// On the small screen of a phone nobody can see the difference, and the pictures take half the room.
const detail = () => (Math.min(innerWidth, innerHeight) < 500 ? 1.4 : 2);
const named = (i, pose, back, look) => i + ':' + pose + ':' + back + ':' + look;
// Drawn once per pose and look.
export function sprite(i, pose = 0, back = false, look = bare) {
  const key = named(i, pose, back, look);
  let a = cache.get(key);
  // Whatever is in use goes to the end of the line.
  if (a) cache.delete(key);
  else a = draw(i, pose, back, look, { size: detail() });
  cache.set(key, a);
  // Looks nobody wears any more make room for new ones.
  if (cache.size > ROOM) cache.delete(cache.keys().next().value);
  return a;
}
// Drawing somebody takes longer than a frame may on a phone. Do it before they come round the corner, one picture at a
// time, instead of eight at once in the middle of a walk. Returns false when everything is there.
let ready = '',
  wanted = [];
export function rehearse(looks) {
  const all = looks.join('|');
  if (all !== ready) {
    ready = all;
    wanted = [];
    const poses = [
      [0, 0],
      [2, 9],
      [1, 1],
      [10, 9 + LOOP],
    ];
    for (const [first, end] of poses)
      looks.forEach((look, i) => {
        if (first >= 10 && !shapeOf(look).alive) return;
        for (const back of [false, true]) for (let n = first; n <= end; n++) wanted.push([i, n, back, look]);
      });
    looks.forEach((look, i) => wanted.push([i, -1, false, look]));
  }
  while (wanted.length) {
    const next = wanted.shift();
    if (cache.has(named(...next))) continue;
    sprite(...next);
    return true;
  }
  return false;
}
// Puts a character with the feet at x, y. `sx` and `sy` are world units per pixel.
export function stamp(c, image, sx, sy, x = 0, y = 0) {
  const k = W / image.width;
  c.drawImage(image, x - MID * sx, y - FLOOR * sy, W * sx, image.height * k * sy);
}
export const fallen = (c, i, look, x, y) => stamp(c, sprite(i, -1, false, look), 0.084, 0.08, x, y - 0.6);
// The highest point of a character with its hat, above the ground.
function peak(look) {
  const shape = shapeOf(look),
    hat = hats[look?.[0]];
  return hat ? Math.max(shape.top - 8, (23 + hat.tall) * shape.head[2] - shape.head[1]) : shape.top;
}
// How far that is above a bare head, in world units, so a name can make room.
export const lift = (look = bare) => Math.max(0, peak(look) - 77) * 0.174;
// For the death scenes: `size` makes it sharper, `mood` is scared, evil or dead, `part` is hat for the hat alone,
// and `free` leaves the front arm out, because the scene draws one that reaches further.
export function draw(i, pose = 0, back = false, look = bare, { size = 2, mood, part, free } = {}) {
  const down = pose === -1,
    shape = shapeOf(look),
    [hat, eyewear, face, top, extra] = look.slice(0, SHAPE).map((v, n) => slots[n][v] ?? {}),
    a = sheet(Math.round((W * size) / 2), Math.round(((down ? LYING : HEIGHT) * size) / 2)),
    c = a.getContext('2d', { willReadFrequently: true });
  c.scale(size / 2, size / 2);
  c.translate(MID, FLOOR);
  c.scale(2, 2);
  c.lineJoin = c.lineCap = 'round';
  c.lineWidth = 2.6;
  const moving = pose > 1 && pose < 10,
    step = ((pose - 2) * Math.PI) / 4;
  const k = pen(c, i, {
    walk: moving ? step : null,
    swim: moving ? step : pose >= 10 ? ((pose - 10) * Math.PI * 2) / LOOP : 0,
    blink: pose === 1,
    back,
    fallen: down || mood === 'dead',
    mood,
  });
  // More for the pen: everything in the wardrobe draws with it too.
  k.rad = (x, y, n, col) => fade(c.createRadialGradient(x, y, 0, x, y, n), col);
  k.lin = (x, y, u, v, col) => fade(c.createLinearGradient(x, y, u, v), col);
  k.star = (x, y, r, f, l) => {
    let d = '';
    for (let n = 0; n < 10; n++) {
      const t = (n * Math.PI) / 5 - Math.PI / 2,
        q = n % 2 ? r * 0.46 : r;
      d += (n ? 'L' : 'M') + (x + Math.cos(t) * q).toFixed(2) + ' ' + (y + Math.sin(t) * q).toFixed(2);
    }
    k.path(d + 'Z', f, l);
  };
  k.heart = (x, y, r, f, l) => {
    const [u, v, w] = [r * 1.25, r * 0.95, r * 0.35];
    k.path(
      `M${x} ${y + r} C${x - u * 1.5} ${y - w} ${x - v} ${y - r * 1.4} ${x} ${y - w} C${x + v} ${y - r * 1.4} ${x + u * 1.5} ${y - w} ${x} ${y + r}Z`,
      f,
      l,
    );
  };
  // The parts of the character that clothes give another color. Bare arms keep their own.
  k.sleeve = top.glove ?? (top.sleeve === 'skin' ? null : (top.sleeve ?? top.body));
  k.shoe = top.boots;
  const wear = (item, layer, [x, y, sx, sy = sx]) => {
    if (!item[layer]) return;
    c.save();
    c.translate(x, y);
    c.scale(sx, sy);
    c.lineWidth = 2.25;
    item[layer](k);
    c.restore();
  };
  if (part === 'hat') {
    wear(hat, 'under', shape.head);
    wear(hat, 'draw', shape.head);
    return a;
  }
  if (down) {
    c.translate(-10, -18);
    c.rotate(1.45);
    c.scale(0.88, 0.88);
    c.translate(0, 34);
  }
  // Everything above the legs hops and leans with every step.
  const upper = (fn) => {
    c.save();
    c.translate(0, moving ? -Math.abs(k.pace) * 3 : -0.8);
    c.rotate(k.pace * 0.05);
    fn();
    c.restore();
  };
  const arm = (n) => {
    const q = shape.arms[n];
    if (q && !(free && n)) k.at(q[0], q[1], q[2] + k.pace * 0.55, () => (shape.arm ?? mitt)(k));
  };
  const { suit, head, body } = shape,
    [edge, ...chest] = suit,
    around = [1, 2, 1.2, 1.12];
  // Capes, wings and long hair hang behind the body, so from the front they come first.
  upper(() => {
    if (!back) {
      wear(extra, 'behind', around);
      wear(hat, 'under', head);
    }
    shape.behind(k);
  });
  shape.legs(k);
  upper(() => {
    arm(1);
    k.form(body);
    shape.gloss(k);
    if (top.body) {
      c.save();
      c.clip(new Path2D(body));
      k.form(`M-60 ${edge} Q1 ${edge + 7} 62 ${edge} V10 H-60Z`, top.body, 0, 0, 2.6);
      c.globalAlpha = 0.22;
      k.path(`M12 ${edge} H60 V10 H-10 Q14 -8 12 ${edge}Z`, '#101a4a', null);
      c.restore();
      k.path(body, null);
      wear(top, 'front', chest);
    }
    // Clothes hide what is on the belly, but never the face.
    c.save();
    if (top.body) {
      const open = new Path2D();
      open.rect(-90, -130, 180, 130 + edge + 3);
      c.clip(open);
    }
    shape.front(k);
    c.restore();
    shape.over?.(k);
    arm(0);
    wear(extra, 'neck', [chest[0], chest[1], Math.min(1.8, chest[2]), chest[3]]);
    if (back) wear(extra, 'behind', around);
    if (shape.late) {
      wear(hat, 'draw', head);
      shape.late(k);
    }
    // Straps and frames do not show from behind.
    if (!back) {
      if (hat.mask !== 'full') wear(face, 'draw', shape.beard ?? shape.face);
      if (!hat.mask && !down) wear(eyewear, 'draw', shape.face);
    }
    if (!shape.late) {
      wear(hat, 'draw', head);
      if (k.fallen && hat.mask)
        k.at(head[0], head[1], 0, () => k.path('M-10 -6l6 7m0 -7l-6 7M12 -6l6 7m0 -7l-6 7', null, '#fff'));
    }
    // Whatever the front hand holds is drawn last, so nothing covers it.
    if (extra.hold) {
      const [x, y] = shape.arms[1] ?? shape.hand;
      k.at(x, y, k.pace * 0.55, () => {
        c.translate(shape.hand[0] - x, shape.hand[1] - y);
        wear(extra, 'hold', [0, 0, 0.92]);
        c.lineWidth = 2.6;
        if (extra.grip) k.oval(0, 0, 4.8, 4.8, k.sleeve ?? k.tone, ink);
      });
    }
  });
  return a;
}
function fade(g, col) {
  col.forEach((v, j) => g.addColorStop(j / (col.length - 1), v));
  return g;
}
// A picture for lists, or a larger one for cards. Both leave out the empty space around it.
export function portrait(i, look = bare, full = false) {
  const top = Math.min(FLOOR, Math.ceil(peak(look) * 2) + 8),
    h = top + (full ? 12 : 4),
    w = full ? 232 : 216,
    k = full ? 1 : 0.7,
    a = sheet(Math.round(w * k), Math.round(h * k));
  a.getContext('2d').drawImage(
    draw(i, 0, false, look),
    MID - w / 2,
    FLOOR - top,
    w,
    h,
    0,
    0,
    a.width,
    a.height,
  );
  return a.toDataURL();
}

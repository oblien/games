// Where every tile of the line lies. Measured in tile widths: a tile is 1 wide and 2 long, the tile in the middle is at 0,0.
// The long direction of the table is x here; on an upright phone the caller swaps x and y.
// Each arm runs until the edge, turns, and comes back in a part of the table that belongs to it alone:
// right → below, left → above.
import { board, isDouble, lo, hi } from './rules.js';

// half: how far an arm runs along the table before it turns
//   tiles: { t, x, y, r } in the order of the line. r is the turn in quarters, clockwise: 0 stands with the first number
//          on top, 1 lies with it on the right, 2 stands on its head, 3 lies with it on the left
//   ends:  the open places, { x, y, r } for a normal tile and { x2, y2, r2 } for a double
export function layout(line, half = 9) {
  if (!line.length) return { tiles: [], ends: { c: { x: 0, y: 0, r: 3, x2: 0, y2: 0, r2: 0 } } };
  const first = line[0][0], dbl = isDouble(first), long = dbl ? 0.5 : 1, tiles = [{ t: first, x: 0, y: 0, r: dbl ? 0 : 3 }], open = {};
  const walks = {
    r: { x: long, y: 0, h: [1, 0], dbl, n: hi(first), drift: 1, half },
    l: { x: -long, y: 0, h: [-1, 0], dbl, n: lo(first), drift: -1, half },
  };
  line.forEach(([t, arm], i) => {
    if (!i) return;
    const w = walks[arm];
    tiles[i] = put(w, t, isDouble(t), lo(t) !== w.n);
    w.n = lo(t) === w.n ? hi(t) : lo(t);
  });
  for (const arm of Object.keys(board(line))) {
    const a = put({ ...walks[arm] }, 1, false, false), b = put({ ...walks[arm] }, 11, true, false);
    open[arm] = { x: a.x, y: a.y, r: a.r, x2: b.x, y2: b.y, r2: b.r };
  }
  return { tiles, ends: open };
}

// Lays one tile at the end of an arm and moves the end on. w.x, w.y is the middle of the edge that the tile touches, w.h the
// direction. flip: the second number of the tile touches, not the first
function put(w, t, dbl, flip) {
  const [hx, hy] = w.h;
  let to = null;
  // At the edge a double still goes straight, and so does the tile after it: a corner is easier to read without one
  if (hx) { if (!dbl && w.half - w.x * hx < (w.dbl ? 0 : 2)) to = [0, w.drift]; }
  else if (!dbl && w.gone >= 2) to = [w.next, 0]; // never closer than two to the row before
  if (to) { // a corner: from the middle of the last half sideways
    const side = w.dbl ? 1 : 0.5;
    w.x += to[0] * side - hx * 0.5; w.y += to[1] * side - hy * 0.5;
    if (hx) w.next = -hx;
    w.gone = 0;
    w.h = to;
  }
  const [x, y] = w.h, long = dbl ? 1 : 2, at = { t, x: w.x + (x * long) / 2, y: w.y + (y * long) / 2, r: dbl ? (x ? 0 : 3) : ((x ? 2 + x : 1 - y) + (flip ? 2 : 0)) % 4 };
  w.x += x * long; w.y += y * long; w.dbl = dbl; w.gone = (w.gone ?? 0) + long;
  return at;
}

// The rectangle around everything, open places included
export function bounds({ tiles, ends }, places = true) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x, y, r) => { const w = r % 2 ? 1 : 0.5, h = r % 2 ? 0.5 : 1; x0 = Math.min(x0, x - w); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y - h); y1 = Math.max(y1, y + h); };
  for (const p of tiles) add(p.x, p.y, p.r);
  if (places) for (const e of Object.values(ends)) add(e.x, e.y, e.r);
  return { x0, y0, x1, y1 };
}

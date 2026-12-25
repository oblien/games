// The lawn as plain arrays. The host owns the true one, every client keeps the same class as a mirror (src/net/client.js).
// No DOM, no three.js, no randomness.
import { struct, list, varint, uint, cells as grid, encode, decode } from '../../../../shared/pack.js';

export const CELL = 0.5; // metres
/** Cell values. 1..8 is LAWN index + 1. In the Big Garden 0 is standing and MOWN is cut. */
export const WILD = 0;
export const GOLDEN = 9;
export const MOWN = 1;
export const NEVER = -1000;

export class Lawn {
  /** @param {import('./arenas.js').Arena} arena */
  constructor(arena) {
    const { W, H, N } = arena;
    this.arena = arena;
    this.W = W;
    this.H = H;
    this.N = N;
    /** 0 wild or standing, 1..8 owner, 9 golden */
    this.own = new Uint8Array(N);
    /** second in which the cell last changed */
    this.at = new Float32Array(N).fill(NEVER);
    /** safe patch of this owner, nobody else can take it */
    this.home = new Uint8Array(N);
    /** Big Garden: share of its toughness a standing tuft has left, 1..0. Not sent, every page estimates it */
    this.hp = new Float32Array(N).fill(1);
    /** second of the last hit on tough grass */
    this.hit = new Float32Array(N).fill(NEVER);
    /** cells with grass per value */
    this.count = new Int32Array(16);
    this.count[0] = arena.mowable;
    this.changed = [];
    this.marked = new Uint8Array(N);
    this.label = null;
  }
  /** Cell under a point, -1 outside the field. */
  index(x, z) {
    const i = Math.floor((x + this.arena.w / 2) / CELL), j = Math.floor((z + this.arena.h / 2) / CELL);
    return i < 0 || j < 0 || i >= this.W || j >= this.H ? -1 : j * this.W + i;
  }
  x(i) {
    return ((i % this.W) + 0.5) * CELL - this.arena.w / 2;
  }
  z(i) {
    return (Math.floor(i / this.W) + 0.5) * CELL - this.arena.h / 2;
  }
  /** Share of the lawn an owner holds, 0..1 */
  share(value) {
    return this.count[value] / Math.max(1, this.arena.mowable);
  }
  /** Give a cell a new value and remember it for the next delta (not when quiet: loops travel in their own event).
   * @returns {boolean} false when nothing grows there */
  set(i, value, time, quiet = false) {
    if (!this.arena.grass[i]) return false;
    const old = this.own[i];
    if (old !== value) {
      this.count[old]--;
      this.count[value]++;
      this.own[i] = value;
    }
    this.at[i] = time;
    if (value === WILD) this.hp[i] = 1;
    if (!quiet && !this.marked[i]) {
      this.marked[i] = 1;
      this.changed.push(i);
    }
    return true;
  }
  /** Changed cells since the last call, in grid order. */
  take() {
    const out = this.changed;
    this.changed = [];
    for (const i of out) this.marked[i] = 0;
    return out.sort((a, b) => a - b);
  }
  /** Every cell with grass under a saw. (x, z) is the middle of the saw. */
  under(x, z, yaw, width, depth, visit) {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = width / 2, hd = depth / 2, { W, H, arena } = this;
    const rx = Math.abs(c) * hw + Math.abs(s) * hd, rz = Math.abs(s) * hw + Math.abs(c) * hd;
    const i0 = Math.max(0, Math.floor((x - rx + arena.w / 2) / CELL)), i1 = Math.min(W - 1, Math.floor((x + rx + arena.w / 2) / CELL));
    const j0 = Math.max(0, Math.floor((z - rz + arena.h / 2) / CELL)), j1 = Math.min(H - 1, Math.floor((z + rz + arena.h / 2) / CELL));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const k = j * W + i;
        if (!arena.grass[k]) continue;
        const dx = (i + 0.5) * CELL - arena.w / 2 - x, dz = (j + 0.5) * CELL - arena.h / 2 - z;
        const along = dx * s + dz * c, across = dx * c - dz * s;
        if (along <= hd && along >= -hd && across <= hw && across >= -hw) visit(k, across / hw, along / hd);
      }
  }
  /** Sweep a saw from one pose to the next without gaps. Poses: { x, z, yaw } of the DRIVER. visit may see a cell twice. */
  sweep(from, to, width, depth, ahead, visit) {
    let turn = (to.yaw - from.yaw) % (Math.PI * 2);
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    const way = Math.hypot(to.x - from.x, to.z - from.z) + Math.abs(turn) * (ahead + width / 4);
    const n = Math.min(8, Math.max(1, Math.ceil(way / (depth * 0.6))));
    for (let k = 1; k <= n; k++) {
      const t = k / n, yaw = from.yaw + turn * t, x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t;
      this.under(x + Math.sin(yaw) * ahead, z + Math.cos(yaw) * ahead, yaw, width, depth, visit);
    }
  }
  /**
   * Land enclosed by rings of `owner`. Connected areas that are not the owner's are labelled, the largest is "outside".
   * An area counts when at least rules.edge of its coloured border is the owner's turf cut in the last rules.fresh seconds.
   * Fences, water and everything without grass close a ring too and do not count against that share.
   * @param {{edge:number, fresh:number, cap:number, tidy:number}} rules see LOOP in tune.js
   * @returns {number[]} cells to claim, nearest to (x, z) first, at most rules.cap of the lawn
   */
  enclosed(owner, x, z, time, rules) {
    const { N, W, own, at, home, arena } = this, grass = arena.grass;
    const label = (this.label ??= new Int32Array(N)).fill(0), queue = (this.queue ??= new Int32Array(N));
    const areas = [];
    let id = 0;
    for (let s = 0; s < N; s++) {
      if (label[s] || !grass[s] || own[s] === owner) continue;
      id++;
      let a = 0, b = 0, edge = 0, fresh = 0;
      queue[b++] = s;
      label[s] = id;
      while (a < b) {
        const i = queue[a++], col = i % W;
        for (let d = 0; d < 4; d++) {
          const j = d === 0 ? (col ? i - 1 : -1) : d === 1 ? (col < W - 1 ? i + 1 : -1) : d === 2 ? i - W : i + W < N ? i + W : -1;
          if (j < 0 || !grass[j]) continue;
          if (own[j] === owner) {
            edge++;
            if (time - at[j] < rules.fresh) fresh++;
          } else if (!label[j]) {
            label[j] = id;
            queue[b++] = j;
          }
        }
      }
      areas.push({ id, size: b, ok: fresh > 0 && (b < rules.tidy || fresh >= edge * rules.edge) });
    }
    if (areas.length < 2) return [];
    const outside = areas.reduce((m, r) => (r.size > m.size ? r : m));
    const good = new Uint8Array(id + 1);
    let any = false;
    for (const r of areas) if (r !== outside && r.ok) any = good[r.id] = 1;
    if (!any) return [];
    const found = [];
    for (let i = 0; i < N; i++) if (label[i] && good[label[i]] && !(home[i] && home[i] !== owner)) found.push(i);
    const far = (i) => (this.x(i) - x) ** 2 + (this.z(i) - z) ** 2;
    return found.sort((p, q) => far(p) - far(q)).slice(0, Math.floor(arena.mowable * rules.cap));
  }
}

/** Paint the safe patches. Host and clients call this for a new match, so the start needs no traffic. */
export function paintHomes(lawn, homes, radius, time = NEVER) {
  for (const h of homes)
    for (let i = 0; i < lawn.N; i++)
      if (lawn.arena.grass[i] && !lawn.home[i] && Math.hypot(lawn.x(i) - h.x, lawn.z(i) - h.z) < radius) {
        lawn.home[i] = h.value;
        lawn.set(i, h.value, time);
      }
}

/** The same without paint: nobody else can take these cells any more. */
export function markHome(lawn, x, z, value, radius) {
  for (let i = 0; i < lawn.N; i++) if (lawn.arena.grass[i] && !lawn.home[i] && Math.hypot(lawn.x(i) - x, lawn.z(i) - z) < radius) lawn.home[i] = value;
}

// ---- what travels

const Runs = list(struct({ skip: varint, size: varint, value: uint(4) }), 4095);
/** Changed cells as runs: about 2.5 bytes per run of neighbours in a row. */
export function encodeCells(lawn, sorted) {
  const runs = [];
  let end = 0;
  for (let k = 0; k < sorted.length; ) {
    const start = sorted[k], value = lawn.own[start];
    let size = 1;
    while (k + size < sorted.length && sorted[k + size] === start + size && lawn.own[start + size] === value) size++;
    runs.push({ skip: start - end, size, value });
    end = start + size;
    k += size;
  }
  return encode(Runs, runs);
}
/** @returns {boolean} false when the text is damaged. visit(cell, value) in grid order */
export function decodeCells(text, count, visit) {
  const runs = decode(Runs, text);
  if (!runs) return false;
  let at = 0;
  for (const r of runs) {
    at += r.skip;
    if (at + r.size > count) return false;
    for (let k = 0; k < r.size; k++) visit(at + k, r.value);
    at += r.size;
  }
  return true;
}

const versus = (n) => grid(4, n), garden = (n) => grid(1, n);
/**
 * The whole lawn as text for joiners, checkpoints and a new host. Cells without grass copy their neighbour to make runs longer.
 * A normal lawn is exact and far below the limit. Only a pathological one gets coarser: runs shorter than `least` cells join their neighbour.
 */
export function encodeLawn(lawn, { bits = 4, limit = 5600 } = {}) {
  const v = new Uint8Array(lawn.N), type = (bits === 1 ? garden : versus)(lawn.N);
  let text = '';
  for (const least of [1, 2, 3, 4, 6, 9, 14, 20, 32, 64]) {
    let last = 0;
    for (let i = 0; i < lawn.N; i++) v[i] = last = lawn.arena.grass[i] ? lawn.own[i] : last;
    if (least > 1)
      for (let i = 0, before = v[0]; i < lawn.N; ) {
        let n = 1;
        while (i + n < lawn.N && v[i + n] === v[i]) n++;
        if (n < least) v.fill(before, i, i + n);
        else before = v[i];
        i += n;
      }
    text = encode(type, v);
    if (text.length <= limit) break;
  }
  return text;
}
/** Fill a lawn from text. Only real differences call visit(cell, value). @returns {boolean} false when damaged */
export function decodeLawn(lawn, text, { bits = 4, time = NEVER, visit } = {}) {
  const v = decode((bits === 1 ? garden : versus)(lawn.N), text);
  if (!v) return false;
  for (let i = 0; i < lawn.N; i++) {
    if (!lawn.arena.grass[i] || lawn.own[i] === v[i]) continue;
    lawn.set(i, v[i], time);
    visit?.(i, v[i]);
  }
  return true;
}

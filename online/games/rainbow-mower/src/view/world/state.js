// The lawn as a small texture: one RGBA8 texel per cell, so repainting never touches a mesh. Pure data, no three.js.
//   R  low 4 bits: owner (lawn.own), high 4 bits: flags
//   G  versus: former owner, for the moment of the cut. Big Garden: hit points that are left, 0..255
//   B, A  time of the last change (garden: also of the last hit) in steps of 20 ms, modulo 65536, low byte first
import { cellsOf } from '../../sim/arenas.js';

export const STEP = 0.02;
export const WRAP = 65536;
/** settled: changed so long ago (or before this page joined) that no animation is left. home: safe patch of a porch.
 * sleeper: lava or ice may cover this cell later (props `river` and `freeze`), uSleep says how much of it is there */
export const FLAG = { settled: 16, home: 32, sleeper: 64 };
/** Kinds of props that lie under the grass until the event of the arena. */
export const SLEEPERS = new Set(['river', 'freeze']);
const SETTLE = 600; // seconds. Long before the 21 minutes after which the clock of the texture starts again

/** Match seconds as steps for the shader. One step ahead, so a cell cut in this very frame is never "in the future". */
export const clockOf = (t) => ((((t / STEP) + 1) % WRAP) + WRAP) % WRAP;

export class LawnState {
  /** @param {import('../../sim/lawn.js').Lawn} lawn @param {boolean} garden */
  constructor(lawn, garden = false) {
    this.lawn = lawn;
    this.garden = garden;
    this.W = lawn.W;
    this.H = lawn.H;
    this.data = new Uint8Array(lawn.N * 4);
    this.seenHit = new Float32Array(garden ? lawn.N : 0);
    /** cells that the arena's own event covers for a while */
    this.sleeps = new Uint8Array(lawn.N);
    for (const p of lawn.arena.props) if (SLEEPERS.has(p.kind)) for (const i of cellsOf(lawn.arena, p)) if (lawn.arena.grass[i]) this.sleeps[i] = FLAG.sleeper;
    /** rows with changes since the last upload */
    this.rows = new Uint8Array(lawn.H);
    this.row = 0; // where the slow scan is
    this.sweptAt = 0;
    for (let i = 0; i < lawn.N; i++) this.put(i, 0);
    // The first picture shows no former owners: nothing flips when somebody joins late.
    if (!garden) for (let i = 0; i < lawn.N; i++) this.data[i * 4 + 1] = lawn.own[i];
  }
  /** Copy one cell from the lawn. t: match seconds now */
  put(i, t) {
    const { lawn, data, garden } = this, k = i * 4, own = lawn.own[i];
    let at = lawn.at[i];
    if (garden) {
      const hit = lawn.hit[i];
      this.seenHit[i] = hit;
      if (!own && lawn.hp[i] < 1 && hit > at) at = hit;
      data[k + 1] = own ? 0 : Math.round(Math.max(0, Math.min(1, lawn.hp[i])) * 255);
    } else {
      const was = data[k] & 15;
      if (was !== own) data[k + 1] = was;
    }
    const settled = t - at > SETTLE || at < -900;
    data[k] = own | (settled ? FLAG.settled : 0) | (lawn.home[i] ? FLAG.home : 0) | this.sleeps[i];
    const stamp = settled ? 0 : ((Math.floor(at / STEP) % WRAP) + WRAP) % WRAP;
    data[k + 2] = stamp & 255;
    data[k + 3] = stamp >> 8;
    this.rows[Math.floor(i / this.W)] = 1;
  }
  /** Somebody joined at a new porch: their patch is marked without a cut. */
  homes(t) {
    for (let i = 0; i < this.lawn.N; i++) if (this.lawn.home[i] && !(this.data[i * 4] & FLAG.home)) this.put(i, t);
  }
  /** Cells the mirror reports as changed. */
  apply(cells, t) {
    for (const i of cells) this.put(i, t);
  }
  /** Tough grass gets shorter without a change of owner: look at the cells around every saw, and slowly at all others. */
  scan(mowers, t) {
    const { lawn, W, H } = this;
    if (this.garden) {
      const check = (i) => {
        if (lawn.arena.grass[i] && !lawn.own[i] && lawn.hit[i] !== this.seenHit[i]) this.put(i, t);
      };
      for (const m of mowers) {
        if (!m) continue;
        const c = (m.x + lawn.arena.w / 2) * 2, r = (m.z + lawn.arena.h / 2) * 2, reach = Math.ceil(m.width + 4);
        for (let j = Math.max(0, Math.floor(r - reach)); j <= Math.min(H - 1, r + reach); j++) for (let i = Math.max(0, Math.floor(c - reach)); i <= Math.min(W - 1, c + reach); i++) check(j * W + i);
      }
      for (let n = 0; n < 6; n++, this.row = (this.row + 1) % H) for (let i = this.row * W; i < (this.row + 1) * W; i++) check(i);
    }
    // Once in a while forget very old times, before the clock of the texture wraps around.
    if (Math.abs(t - this.sweptAt) < SETTLE / 2) return;
    this.sweptAt = t;
    for (let i = 0; i < lawn.N; i++) if (!(this.data[i * 4] & FLAG.settled) && t - Math.max(lawn.at[i], this.garden ? lawn.hit[i] : -1e9) > SETTLE) this.put(i, t);
  }
  /** Changed rows as a few bands: [first, last + 1]. Clears them. Null: nothing changed. */
  bands(most = 4) {
    const { rows, H } = this, out = [];
    for (let y = 0; y < H; y++) {
      if (!rows[y]) continue;
      rows[y] = 0;
      const last = out.at(-1);
      if (last && y - last[1] < 4) last[1] = y + 1;
      else out.push([y, y + 1]);
    }
    if (!out.length) return null;
    // Join the closest neighbours until few enough are left.
    while (out.length > most) {
      let best = 1;
      for (let k = 2; k < out.length; k++) if (out[k][0] - out[k - 1][1] < out[best][0] - out[best - 1][1]) best = k;
      out[best - 1][1] = out[best][1];
      out.splice(best, 1);
    }
    return out;
  }
}

/** What the shaders read out of a texel, in JavaScript. The tests and the shaders have to agree. */
export function readCell(data, i, now, garden = false) {
  const k = i * 4, settled = (data[k] & FLAG.settled) !== 0;
  let age = (((now - (data[k + 2] + data[k + 3] * 256)) % WRAP) + WRAP) % WRAP * STEP;
  if (age > 1300) age = 0;
  return { own: data[k] & 15, home: (data[k] & FLAG.home) !== 0, sleeper: (data[k] & FLAG.sleeper) !== 0, was: garden ? 0 : data[k + 1], hp: garden ? data[k + 1] / 255 : 1, age: settled ? 1e4 : age };
}

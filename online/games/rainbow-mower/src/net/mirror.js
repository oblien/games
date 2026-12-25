// The lawn as this page shows it. `truth` is what the host said, `lawn` adds what we already see fall under a saw and lets a
// claimed loop run across the grass as a wave. Whatever happens in between, lawn always ends up equal to truth.
import { Lawn, decodeCells, decodeLawn, NEVER } from '../sim/lawn.js';
import { SAW, LOOP, TURF } from '../tune.js';
import { unpackEvent, decodeLoose } from '../protocol.js';

const PATIENCE = 2500; // ms a missing frame may take. Refused packets are sent again after 0.2 to 1.5 s

export class Mirror {
  /** @param {import('../sim/arenas.js').Arena} arena  @param {number} world id  @param {() => Promise<any>} ask fetches the full lawn */
  constructor(arena, world, ask) {
    this.lawn = new Lawn(arena);
    this.truth = this.lawn.own.slice();
    this.world = world;
    this.ask = ask;
    this.n = 0;
    this.queue = [];
    this.waves = [];
    this.guess = new Map(); // cell -> second in which we saw it fall
    this.known = -1e9; // the host's lawn is known up to this second
    this.packs = Array(8).fill('');
    this.loose = [];
    this.asking = false;
    this.askedAt = -1e9;
    this.stats = { frames: 0, full: 0, reverted: 0 };
  }
  /** After the start position was painted. */
  settle() {
    this.truth.set(this.lawn.own);
  }
  push(time, [world, n, cells, events, more]) {
    if (world === this.world && n > this.n) this.queue.push({ time, n, cells, events, more });
  }
  /** Play everything up to `now` (host ms on the drawn timeline). t: the same moment in seconds since MOW!
   * hostN: newest frame number the snapshots mention. keep: seconds a predicted cut may need to come back @returns {object[]} events */
  advance(now, t, hostN, keep = 0.8) {
    const events = [];
    this.queue.sort((a, b) => a.n - b.n);
    while (this.queue.length) {
      const f = this.queue[0];
      if (f.n > this.n + 1 || f.time > now) break;
      this.queue.shift();
      if (f.n <= this.n) continue;
      this.n = f.n;
      this.stats.frames++;
      this.known = t - (now - f.time) / 1000;
      this.extra(f.more);
      // Loops first: `cells` holds the final values of this frame, also for cells somebody cut right after a loop took them.
      for (const row of f.events ?? []) {
        const e = unpackEvent(row);
        if (!e) continue;
        if (e.type === 'loop') this.loop(e, t);
        events.push(e);
      }
      if (f.cells && !decodeCells(f.cells, this.lawn.N, (i, v) => this.confirm(i, v, t))) this.lost = true;
    }
    // A number is missing, or the snapshots know more frames than ever arrived here.
    const ahead = (hostN - this.n) & 65535, gap = this.queue.length ? this.queue[0].n > this.n + 1 : ahead > 0 && ahead < 32768;
    if (!gap && !this.queue.length) this.known = t;
    this.behind = gap ? (this.behind ?? now) : undefined;
    // Joined in the middle: ask at once. Otherwise the missing frame is most likely on its way.
    if (this.lost || (gap && (now - this.behind > PATIENCE || (!this.n && ahead > 12 && ahead < 32768)))) this.fetch(now);
    while (this.waves.length && this.waves[0].t <= t) {
      const v = this.waves.shift();
      for (const i of v.cells) this.show(i, v.t);
    }
    for (const [i, cutAt] of this.guess) if (cutAt + keep < this.known) (this.guess.delete(i), this.lawn.own[i] !== this.truth[i] && (this.stats.reverted++, this.show(i, t)));
    return events;
  }
  extra(more) {
    if (more?.p) this.packs = more.p;
    if (more?.l !== undefined) this.loose = decodeLoose(more.l);
  }
  confirm(i, value, t) {
    this.truth[i] = value;
    this.guess.delete(i);
    if (this.lawn.own[i] !== value) this.lawn.set(i, value, t);
  }
  show(i, t) {
    this.guess.delete(i);
    if (this.lawn.own[i] !== this.truth[i]) this.lawn.set(i, this.truth[i], t);
  }
  loop(e, t) {
    const rings = [];
    decodeCells(e.cells, this.lawn.N, (i, v) => {
      this.truth[i] = v;
      const k = Math.floor((Math.hypot(this.lawn.x(i) - e.x, this.lawn.z(i) - e.z) / LOOP.wave) * 30);
      (rings[k] ??= []).push(i);
    });
    rings.forEach((cells, k) => this.waves.push({ t: t + k / 30, cells }));
    this.waves.sort((a, b) => a.t - b.t);
  }
  /** Cut what falls under a drawn saw at once. onCut(cell, former value, result of the rule) */
  predict(rule, at, from, to, onCut) {
    this.lawn.sweep(from, to, Math.max(1, at.m.width - TURF.sawPrediction * 2), SAW.depth, SAW.ahead, (i, across, along) => this.fall(rule, at, i, across, along, onCut));
  }
  /** The same for a saw that is not mounted on a mower. (x, z) is its middle. */
  stamp(rule, at, x, z, yaw, width, onCut) {
    this.lawn.under(x, z, yaw, Math.max(1, width - TURF.sawPrediction), SAW.depth, (i, across, along) => this.fall(rule, at, i, across, along, onCut));
  }
  fall(rule, at, i, across, along, onCut) {
    const old = this.lawn.own[i], what = rule(at, i, across, along);
    if (what === 1) {
      this.guess.set(i, at.t);
      this.lawn.set(i, at.value, at.t);
    }
    onCut?.(i, old, what || 0);
  }
  fetch(now) {
    if (this.asking || now - this.askedAt < 1200) return;
    this.asking = true;
    this.askedAt = now;
    this.ask()
      .then((full) => this.full(full))
      .catch(() => {})
      .finally(() => (this.asking = false));
  }
  full(d) {
    if (d?.world !== this.world || d.n < this.n) return;
    const copy = new Lawn(this.lawn.arena);
    if (!decodeLawn(copy, d.lawn)) return;
    this.n = d.n;
    this.extra(d.more);
    this.lost = false;
    this.behind = undefined;
    this.waves = [];
    this.guess.clear();
    this.truth.set(copy.own);
    for (let i = 0; i < this.lawn.N; i++) if (this.lawn.arena.grass[i] && this.lawn.own[i] !== copy.own[i]) this.lawn.set(i, copy.own[i], NEVER);
    this.queue = this.queue.filter((f) => f.n > this.n);
    this.stats.full++;
  }
}

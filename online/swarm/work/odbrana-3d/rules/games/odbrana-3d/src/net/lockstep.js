// Everybody computes the same battle. The host decides on which tick a command happens, guests follow its clock.
// This file knows nothing about ONVO or the network library, so it can be tested alone.
import { Battle } from '../sim/battle.js';
import { keyframe, restore } from '../sim/codec.js';
import { checksum } from '../sim/math.js';
import { KEY_TICKS, LEAD, OPS } from '../protocol.js';

export class Lockstep {
  /** @param {import('../sim/battle.js').BattleConfig} cfg @param {number} round @param {boolean} host decides ticks */
  constructor(cfg, round, host) {
    this.cfg = cfg;
    this.round = round;
    this.host = host;
    this.battle = new Battle(cfg);
    /** @type {import('../protocol.js').Row[]} commands after the last keyframe, in order of seq */
    this.rows = [];
    this.next = 0; // seq of the next row to stamp (host) or to receive (guest)
    this.early = new Map(); // rows that came before their turn
    this.key = { tick: 0, text: '', sum: 0 };
    this.sums = new Map(); // key tick -> checksum, guests compare
    this.limit = 0; // guest: last tick that may be played
    this.clock = 0; // guest: play position in ticks, a fraction
    this.slack = []; // guest: how far ahead of the clock the newest fences were
    this.waiting = null; // fence whose rows have not all arrived
    this.lost = false; // guest: state differs from the host or rows are missing for good. Ask for a Sync
    if (host) this.saveKey();
  }
  saveKey() {
    const text = keyframe(this.battle);
    this.key = { tick: this.battle.tick, text, sum: checksum(text) };
    this.rows = this.rows.filter((r) => r[1] > this.key.tick);
    this.sums.set(this.key.tick, this.key.sum);
    if (this.sums.size > 6) this.sums.delete(this.sums.keys().next().value);
  }
  /** Host: give a checked command its number and its tick. @returns {import('../protocol.js').Row} */
  stamp(slot, [op, a, b, c]) {
    const row = [this.next++, this.battle.tick + LEAD, slot, op, a, b, c];
    this.rows.push(row);
    return row;
  }
  /** Guest: a row from the host */
  receive(row) {
    if (row[0] < this.next) return;
    this.early.set(row[0], row);
    while (this.early.has(this.next)) {
      const r = this.early.get(this.next);
      this.early.delete(this.next++);
      if (r[1] <= this.battle.tick) this.lost = true; // too late, must not happen
      this.rows.push(r);
    }
    if (this.waiting) this.fence(this.waiting);
  }
  /** One tick: commands of this tick, then the rules */
  tick() {
    const t = this.battle.tick + 1;
    for (const r of this.rows) if (r[1] === t) this.battle.command(r[2], OPS[r[3]][0], r[4], r[5], r[6]);
    this.battle.step();
    if (this.battle.tick === t && t % KEY_TICKS === 0) this.saveKey();
  }
  /** Host: what goes into every snapshot. @returns {import('../protocol.js').Fence} */
  get now() {
    return [this.round, this.battle.tick, this.next, this.key.tick, this.key.sum];
  }
  /** Guest: a fence from the host */
  fence(f) {
    const [round, tick, rows, keyTick, keySum] = f;
    if (round !== this.round) return;
    const mine = this.sums.get(keyTick);
    if (mine !== undefined && mine !== keySum) this.lost = true;
    if (rows > this.next) {
      this.waiting = f;
      return;
    }
    this.waiting = null;
    if (tick + LEAD - 1 <= this.limit) return;
    this.limit = tick + LEAD - 1;
    this.slack.push(this.limit - this.clock);
    if (this.slack.length > 30) this.slack.shift();
  }
  /** Guest: play on. Returns the steps made. Runs a little faster or slower so that fences arrive just in time */
  advance(ms) {
    if (this.battle.over) return 0;
    const ahead = this.slack.length ? Math.min(...this.slack) : 0;
    let rate = ahead > 9 ? 1.04 : ahead < 4 ? 0.96 : 1;
    if (this.limit - this.clock > 45) rate = 6; // came back from a hidden tab or joined late
    if (rate !== 1) for (let i = 0; i < this.slack.length; i++) this.slack[i] -= ((rate - 1) * ms * 60) / 1000;
    this.clock = Math.min(this.limit, this.clock + (Math.min(ms, 1000) * 60 * rate) / 1000);
    let n = 0;
    const until = Math.min(Math.floor(this.clock), this.battle.tick + 90), far = until - this.battle.tick > 30;
    this.battle.muted = far;
    while (this.battle.tick < until && !this.battle.over) {
      this.tick();
      n++;
    }
    this.battle.muted = false;
    return n;
  }
  /** Part of the next tick that has already passed, for the picture */
  get fraction() {
    return Math.max(0, Math.min(1, this.clock - this.battle.tick));
  }
  /** Everything a new or lost player needs. @returns {import('../protocol.js').Sync} */
  sync() {
    return { round: this.round, tick: this.key.tick, next: this.next, key: this.key.text, rows: this.rows.slice() };
  }
  /** @param {import('../protocol.js').Sync} s @param {number} until play up to this tick at once */
  static from(cfg, s, host, until = 0) {
    const L = new Lockstep(cfg, s.round, false);
    if (s.tick > 0) {
      const b = restore(cfg, s.key);
      if (!b) return null;
      L.battle = b;
    } else L.saveKey();
    const text = s.tick > 0 ? s.key : L.key.text;
    L.key = { tick: s.tick, text, sum: checksum(text) };
    L.sums = new Map([[s.tick, L.key.sum]]);
    L.rows = s.rows.slice().sort((a, b) => a[0] - b[0]);
    L.next = L.rows.length ? L.rows.at(-1)[0] + 1 : (s.next ?? 0);
    L.battle.muted = true;
    while (L.battle.tick < until && !L.battle.over) L.tick();
    L.battle.muted = false;
    L.clock = L.limit = L.battle.tick;
    L.host = host;
    return L;
  }
}

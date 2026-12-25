// Everybody computes the same battle. The host decides on which tick a command happens, guests follow its clock.
// This file knows nothing about ONVO or the network library, so it can be tested alone.
//
// Two clocks. `limit` is the newest tick that is certain: the host's own beat, or fence + LEAD - 1 on a guest. `clock` is the tick on the screen, a
// fraction. It glides behind the limit just far enough that no late packet of the last seconds would have stopped it. Same code for host and guest.
import { Battle } from '../sim/battle.js';
import { keyframe, restore } from '../sim/codec.js';
import { checksum } from '../sim/math.js';
import { KEY_TICKS, LEAD, OPS, SIM_HZ } from '../protocol.js';

const HZ = SIM_HZ / 1000; // ticks per millisecond
/** Ticks a guest keeps in hand beyond the worst delay it has seen lately */
const MARGIN = 2.5;
/** The worst delay is remembered for SPAN x SPANS milliseconds. A host only has to hide the unevenness of its own timer */
const SPAN = 250, SPANS = 12, SPANS_HOST = 3;
/** No picture for so many milliseconds: hidden tab */
const HIDDEN = 500;
/** More ticks behind than this: run as fast as the computer can instead of a little faster */
const FAR = 45;
/** Commands of the last RECENT ticks travel again inside every fence, so a lost or late packet does not stop anybody */
const RECENT = 30, RECENT_ROWS = 32;
/** Milliseconds of extra work per picture frame while catching up: in view, behind an overlay */
const SPARE = 8, SPARE_COVERED = 24;

export class Lockstep {
  /** @param {import('../sim/battle.js').BattleConfig} cfg @param {number} round @param {boolean} host decides ticks @param {() => number} [time] clock in ms, tests bring their own */
  constructor(cfg, round, host, time = () => performance.now()) {
    this.cfg = cfg;
    this.round = round;
    this.host = host;
    this.time = time;
    this.battle = new Battle(cfg);
    /** @type {import('../protocol.js').Row[]} commands after the last keyframe, in order of seq */
    this.rows = [];
    this.next = 0; // seq of the next row to stamp (host) or to receive (guest)
    this.early = new Map(); // rows that came before their turn
    this.key = { tick: 0, text: '', sum: 0 };
    this.sums = new Map(); // key tick -> checksum, guests compare
    this.limit = 0; // last tick that may be played. Host: the tick the room has reached
    this.clock = 0; // play position in ticks, a fraction
    this.waiting = null; // fence whose rows have not all arrived
    this.waitingSince = 0;
    this.lost = false; // guest: state differs from the host or rows are missing for good. Ask for a Sync
    this.why = '';
    this.patience = 1500; // milliseconds to wait for a missing row
    this.life = 0; // MatchInfo.life of the host it belongs to
    this.seen = time(); // time of the last picture frame
    this.heard = -1e9; // time of the last fence or beat
    this.room = []; // smallest (limit - time) of the last SPANS spans
    this.spanAt = -1e9;
    /** what happened, for tests and the debug line */
    this.stats = { stalls: 0, jumps: 0, steps: 0, worst: 0 };
    this.saveKey();
  }
  saveKey() {
    const text = keyframe(this.battle);
    this.key = { tick: this.battle.tick, text, sum: checksum(text) };
    this.rows = this.rows.filter((r) => r[1] > this.key.tick);
    this.sums.set(this.key.tick, this.key.sum);
    if (this.sums.size > 6) this.sums.delete(this.sums.keys().next().value);
  }

  // ---- host -------------------------------------------------------------------------------------------------------------------
  /** Host: the room is one tick further. The steps themselves happen in advance(), with the picture, or here while nobody looks */
  beat() {
    if (this.battle.over) return;
    this.heard = this.time();
    if (this.heard - this.seen > HIDDEN) this.background();
    // a computer that cannot follow slows the room down instead of falling behind for good
    if (this.limit - this.battle.tick < 60) this.limit++;
  }
  /** Host: give a checked command its number and its tick. @returns {import('../protocol.js').Row} */
  stamp(slot, [op, a, b, c]) {
    const row = [this.next++, this.limit + LEAD, slot, op, a, b, c];
    this.rows.push(row);
    return row;
  }
  /** Host: what goes into every snapshot. @returns {import('../protocol.js').Fence} */
  get now() {
    const fence = [this.round, this.limit, this.next, this.key.tick, this.key.sum], fresh = [];
    for (let i = this.rows.length - 1; i >= 0 && fresh.length < RECENT_ROWS && this.rows[i][1] > this.limit + LEAD - RECENT; i--) fresh.unshift(this.rows[i]);
    if (fresh.length) fence.push(fresh);
    return fence;
  }

  // ---- guest ------------------------------------------------------------------------------------------------------------------
  give(why) {
    if (!this.lost) this.why = why;
    this.lost = true;
  }
  /** Guest: a row from the host, in any order, also twice */
  receive(row) {
    if (row[0] < this.next || this.early.has(row[0])) return;
    this.early.set(row[0], row);
    while (this.early.has(this.next)) {
      const r = this.early.get(this.next);
      this.early.delete(this.next++);
      if (r[1] <= this.battle.tick) this.give('late row'); // too late, must not happen
      this.rows.push(r);
    }
    if (this.waiting && this.waiting[2] <= this.next) this.fence(this.waiting);
  }
  /** Guest: a fence from the host */
  fence(f) {
    const [round, tick, rows, keyTick, keySum, fresh] = f;
    if (round !== this.round || this.host) return;
    const t = this.time();
    if (t - this.heard > 700) this.room = []; // the host was away: what we knew about delays is old
    this.heard = t;
    if (fresh) for (const row of fresh) this.receive(row);
    const mine = this.sums.get(keyTick);
    if (mine !== undefined && mine !== keySum) this.give('wrong state at ' + keyTick);
    if (rows > this.next) {
      if (!this.waiting) this.waitingSince = t;
      // An older fence may still help: its rows are here
      this.waiting = f;
      return;
    }
    if (this.waiting && this.waiting[2] <= this.next) this.waiting = null;
    if (tick + LEAD - 1 > this.limit) this.limit = tick + LEAD - 1;
    this.patience = 1500;
    if (t - this.seen > HIDDEN) this.background();
  }
  /** Rows are missing and will not come any more: the connection was away, or too much was lost */
  overdue() {
    if (this.waiting && this.time() - this.waitingSince > this.patience) this.give('missing rows');
  }

  // ---- both -------------------------------------------------------------------------------------------------------------------
  /** One tick: commands of this tick, then the rules */
  tick() {
    const t = this.battle.tick + 1;
    for (const r of this.rows) if (r[1] === t) this.battle.command(r[2], OPS[r[3]][0], r[4], r[5], r[6]);
    this.battle.step();
    this.stats.steps++;
    if (this.battle.tick === t && t % KEY_TICKS === 0) this.saveKey();
  }
  /** Nobody looks (hidden tab): keep up without pictures and sounds, so that coming back needs no catching up */
  background() {
    const goal = Math.min(this.limit, this.battle.tick + 240);
    this.battle.muted = true;
    while (this.battle.tick < goal && !this.battle.over) this.tick();
    this.battle.muted = false;
    this.clock = Math.max(this.clock, this.battle.tick);
    this.room = [];
  }
  /** Ticks between the picture and the newest certain tick */
  get reserve() {
    return this.limit + 1 - this.clock;
  }
  /** True while the picture is so far behind that it should be covered */
  get catching() {
    return !this.battle.over && this.limit - this.battle.tick > 90;
  }
  /** Where the clock should be now: as near to the limit as the delays of the last three seconds allow */
  goal(t, ms) {
    if (t - this.spanAt >= SPAN || !this.room.length) {
      this.spanAt = t;
      this.room.push(Infinity);
      if (this.room.length > (this.host ? SPANS_HOST : SPANS)) this.room.shift();
    }
    const last = this.room.length - 1, now = this.limit + 1 - t * HZ;
    // A silent host (reload, away) or a hitch of this page say nothing about the connection
    if ((t - this.heard < 700 && ms < 100) || this.room[last] === Infinity) this.room[last] = Math.min(this.room[last], now);
    let least = Infinity;
    for (const v of this.room) if (v < least) least = v;
    return t * HZ + least - (this.host ? 0 : MARGIN);
  }
  /**
   * Play on for `ms` milliseconds of picture time. Runs a few percent faster or slower to keep the right distance. Returns the steps made.
   * @param {number} ms @param {() => void} [before] called right before the last step: the picture keeps the old positions there and glides from them
   */
  advance(ms, before) {
    const t = this.time();
    this.seen = t;
    if (this.battle.over) return 0;
    this.overdue();
    ms = Math.min(ms, 1000);
    const end = this.limit + 0.999, goal = Math.min(end, this.goal(t, ms)), behind = goal - this.clock, far = behind > FAR, covered = this.catching;
    const rate = 1 + (behind > 12 ? Math.min(0.5, behind / 40) : Math.max(-0.1, Math.min(0.08, behind / 40)));
    const to = Math.min(end, far ? goal : Math.max(this.clock, this.clock + ms * HZ * rate));
    if (this.clock + ms * HZ > end + 1 && this.clock < end) this.stats.stalls++;
    const due = Math.floor(to) - this.battle.tick, must = Math.ceil(ms * HZ) + 1;
    if (far) this.stats.jumps++;
    let n = 0;
    this.battle.muted = due > 30;
    while (n < due && !this.battle.over && (n < must || this.time() - t < (covered ? SPARE_COVERED : SPARE))) {
      if (n === due - 1) before?.();
      this.tick();
      n++;
    }
    this.battle.muted = false;
    this.stats.worst = Math.max(this.stats.worst, n);
    this.clock = n < due ? Math.max(this.clock, this.battle.tick + 0.999) : to;
    return n;
  }
  /** Part of the next tick that has already passed, for the picture */
  get fraction() {
    return Math.max(0, Math.min(1, this.clock - this.battle.tick));
  }

  // ---- a new or lost player, a new host ---------------------------------------------------------------------------------------
  /** Everything a new or lost player needs. @returns {import('../protocol.js').Sync} */
  sync() {
    return { round: this.round, tick: this.key.tick, next: this.next, key: this.key.text, rows: this.rows.slice() };
  }
  /** @param {import('../protocol.js').Sync} s @param {boolean} host @param {number} until play up to this tick at once @returns {Lockstep|null} null = damaged text */
  static from(cfg, s, host, until = 0, time) {
    const L = new Lockstep(cfg, s.round, false, time);
    if (s.tick > 0) {
      const b = restore(cfg, s.key);
      if (!b) return null;
      L.battle = b;
      L.key = { tick: s.tick, text: s.key, sum: checksum(s.key) };
      // only the ticks of KEY_TICKS are rounded by everybody, a checkpoint between them says nothing about others
      L.sums = new Map(s.tick % KEY_TICKS ? [] : [[s.tick, L.key.sum]]);
    }
    L.rows = s.rows.slice().sort((a, b) => a[0] - b[0]);
    L.next = Math.max(L.rows.length ? L.rows.at(-1)[0] + 1 : 0, s.next ?? 0);
    L.battle.muted = true;
    while (L.battle.tick < until && !L.battle.over) L.tick();
    L.battle.muted = false;
    L.clock = L.limit = L.battle.tick;
    L.host = host;
    return L;
  }
  /** This device decides from now on. Everything up to the limit is certain, the rest is new */
  lead() {
    this.host = true;
    this.waiting = null;
    this.early.clear();
    this.lost = false;
    this.room = [];
    // rows of the old host that lie beyond the limit stay: they are ours now
    for (const r of this.rows) this.limit = Math.max(this.limit, r[1] - LEAD);
  }
  /** The host has gone on to another device or came back from a checkpoint: ask it again */
  follow() {
    this.host = false;
    this.give('new host');
  }
}

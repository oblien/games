// The battle: state, clock, waves, gold and commands. One Battle object runs on every client of the room in lockstep.
// No DOM, no network, no Math.random, no Date. Only exact arithmetic (see math.js). The other files of this folder add to it:
//   straw.js   enemies: spawn, march, fight, bosses        friends.js  heroes and fighters: walk, fight, wake
//   forts.js   buildings: prices, ranges, fire, shots       heroes.js   abilities, Shove, Cheer
//   sheep.js   sheep, purses, Golden Ram                    pranks.js   Spite, prank cards, toys, all "actors"
//   barn.js    buying straw                                 bonds.js    bonds between two buildings
//   codec.js   Battle <-> text (keyframe, late join, checkpoint)
import { DT, HZ, clamp, createRandom, dist, mixSeed, vec } from './math.js';
import { nearestRoad } from './path.js';
import { loadMap } from './maps.js';
import { COOP, FEUD_HEALTH, FEUD_LENGTHS, FEUD_PAY, FEUD_WAVES, HEROES, RULES, SIDES, STATS, UNITS } from './data.js';
import { addHero, moveHero, stepFriends } from './friends.js';
import { spawn, stepStraw } from './straw.js';
import { build, cycleTarget, raise, rally, sell, stepForts } from './forts.js';
import { cheer, shove, stepHero, useSkill } from './heroes.js';
import { drop, grab, initSheep, paySheep, stepSheep, startGoldenRam } from './sheep.js';
import { playPrank, shoo, stepPranks, stepSpite } from './pranks.js';
import { buy, marchOut } from './barn.js';
import { bond } from './bonds.js';
import { think } from '../bots/bots.js';

/**
 * @typedef {{side:number, hero:number, bot:number, name?:string}} SlotConfig bot: 0 person, 1 easy, 2 normal, 3 hard
 * @typedef {{mode:'feud'|'campaign'|'night', map:number, sizes:number[], length:'full'|'quick', hard:number, vow:number, seed:number, slots:SlotConfig[]}} BattleConfig
 *
 * @typedef {object} Side
 * @property {number} index @property {number} size players including bots @property {object} row line of SIDES or COOP
 * @property {number} hearts @property {number} max @property {number} bells gate bells already rung
 * @property {number} aid seconds until Recruits are ready @property {number} slide seconds until Rockfall is ready
 * @property {Spawn[]} future straw that will march on this side's road @property {Yard[]} yard bought by the rivals, marches with the next wave
 * @property {number} fog @property {number} magpies @property {number} toy seconds left of an effect ON this side
 * @property {number} flash @property {number} gone hearts lost @property {number} lost sheep lost to thieves
 * @typedef {{time:number, gap:number, n:number, road:number, alt:number, kind:string, wave:number, bought:number}} Spawn a group: the next unit appears at `time` (battle seconds),
 *   n are left, one every `gap` seconds. alt > 0: the units take turns on so many roads, starting with `road`. bought: slot + 1 of the buyer, 0 = own wave
 * @typedef {{item:number, slot:number, road:number}} Yard
 *
 * @typedef {object} Slot one player or bot
 * @property {number} index @property {number} side @property {number} place 0..3 on the side, the sash colour @property {number} hero index in HEROES
 * @property {import('./friends.js').Unit} unit the hero, always in battle.friends @property {number} bot @property {number} gold quarter gold steps
 * @property {number} tribute extra gold per wave @property {number} spite 0..1 @property {number} card -1 or index in PRANKS @property {number} cards cards drawn so far
 * @property {number} shove @property {number} skill @property {number} cheer @property {number} hat @property {number} hatWait seconds until ready again
 * @property {number} carry id of the sheep on the shoulders, 0 = none @property {number} errand id of the sheep he is after @property {number} lift 0..1 lifting it @property {number} vote campaign: wants the next wave
 * @property {number[]} stats in the order of STATS @property {number[]} brain memory of the bot: 8 integers 0..65535, nothing else survives a keyframe
 */

const STAT = Object.fromEntries(STATS.map((k, i) => [k, i]));
export const quarter = (v) => Math.round(v * 4) / 4;

export class Battle {
  /** @param {BattleConfig} cfg */
  constructor(cfg) {
    this.cfg = cfg;
    this.field = loadMap(cfg);
    this.duel = this.field.duel;
    this.stage = this.duel ? 1 : Math.min(3, Math.floor(cfg.map / 7));
    this.tick = 0;
    /** @type {'plan'|'active'|'over'} */
    this.mode = 'plan';
    this.seed = mixSeed(cfg.seed, cfg.map, 1876);
    this.rng = createRandom(this.seed);
    this.lastId = 0;
    /** Feud: numbers of FEUD_WAVES in playing order. Campaign: null */
    this.script = this.duel ? FEUD_LENGTHS[cfg.length === 'quick' ? 'quick' : 'full'] : null;
    this.wave = 0; // waves that have started
    this.countdown = this.duel ? RULES.buildTime : RULES.campaignBuildTime;
    this.span = this.countdown;
    this.ramTime = 0; // > 0: the Golden Ram is out
    /** @type {null|{winner:number, reason:'gate'|'points'|'ram'|'draw'|'held'|'fallen', points:number[], stars:number}} winner -1 = nobody */
    this.result = null;
    this.rows = cfg.sizes.map((n) => (this.duel ? SIDES : COOP)[n - 1]);
    /** @type {Side[]} */
    this.sides = cfg.sizes.map((size, index) => ({ index, size, row: this.rows[index], hearts: RULES.hearts, max: RULES.hearts, bells: 0, aid: 0, slide: 0, future: [], yard: [], fog: 0, magpies: 0, toy: 0, flash: 0, gone: 0, lost: 0 }));
    this.bases = this.field.sites.map(() => null);
    this.friends = [];
    this.enemies = [];
    this.shots = [];
    this.sheep = [];
    this.purses = [];
    /** everything that walks around for a while: cart, wedding, tax, pot, rams, boulder. See pranks.js */
    this.actors = [];
    /** pairs of pads @type {{a:number,b:number}[]} */
    this.bonds = [];
    /** what happened, for picture and sound. Not part of the state, take() empties it */
    this.events = [];
    this.muted = false; // true while catching up: no events
    /** the toy on the stepping stones: seconds until ready, seconds somebody stands there, his side */
    this.toy = { ready: 0, hold: 0, side: -1 };
    const places = [0, 0];
    /** @type {Slot[]} */
    this.slots = cfg.slots.map((s, index) => ({ index, side: s.side, place: places[s.side]++, hero: s.hero, unit: null, bot: s.bot, gold: 0, tribute: 0, spite: 0, card: -1, cards: 0, shove: 0, skill: 0, cheer: 0, hat: 0, hatWait: 0, carry: 0, errand: 0, lift: 0, vote: 0, stats: STATS.map((k) => (k === 'closest' ? 999 : 0)), brain: Array(8).fill(0) }));
    for (const slot of this.slots) {
      const side = this.sides[slot.side], start = this.duel ? side.row.gold : this.field.money * side.row.share;
      slot.gold = Math.ceil(start) + (this.perk(slot, 'pantry') ? 50 : 0);
      if (this.duel && this.perk(slot, 'warden')) side.hearts = side.max = RULES.hearts + 2;
      addHero(this, slot);
    }
    if (cfg.vow && cfg.map % 6 === 5) for (const side of this.sides) side.hearts = side.max = 10;
    initSheep(this);
  }

  // ---- questions, also for view, HUD and bots -------------------------------------------------------------------------------
  get time() {
    return this.tick / HZ;
  }
  get over() {
    return this.mode === 'over';
  }
  get warmup() {
    return this.wave === 0;
  }
  /** Number of the current wave script, 1..10 in a Feud */
  get act() {
    return this.script ? this.script[Math.max(0, Math.min(this.wave, this.script.length) - 1)] : Math.max(1, this.wave);
  }
  get waves() {
    return this.script ? this.script.length : this.cfg.mode === 'night' ? 15 : this.field.waves.length;
  }
  get lastWave() {
    return this.cfg.mode !== 'night' && this.wave >= this.waves;
  }
  /** Last seconds of a Feud */
  get lastLight() {
    return this.duel && this.lastWave && this.countdown <= RULES.lastLight;
  }
  get lastSale() {
    return this.duel && this.lastWave;
  }
  perk(slot, id) {
    return HEROES[slot.hero].perk === id;
  }
  side(slot) {
    return this.sides[slot.side];
  }
  rival(side) {
    return this.duel ? 1 - side : side;
  }
  team(side) {
    return this.slots.filter((s) => s.side === side);
  }
  roadsOf(side) {
    const out = [];
    for (let i = 0; i < this.field.roads.length; i++) if (this.field.roads[i].side === side) out.push(i);
    return out;
  }
  gateOf(side) {
    return this.field.village[side].gate;
  }
  /** Which side's land is this point on? -1 = river bank stones in the middle */
  land(p) {
    return this.duel ? (p.x < this.field.river ? 0 : 1) : 0;
  }
  /** Points of a side: hearts + 2 per sheep in the pen */
  points(side) {
    let n = this.sides[side].hearts;
    if (this.duel) for (const s of this.sheep) if (s.state === 'pen' && s.pen === side) n += RULES.sheep.points;
    return n;
  }
  /** > 0: this side is behind by so many points */
  behind(side) {
    return this.duel ? this.points(1 - side) - this.points(side) : 0;
  }
  /** Health factor of straw for a side */
  strength(side, wave = this.act) {
    if (this.duel) return (FEUD_HEALTH.base + FEUD_HEALTH.grow * (wave - 1)) * this.rows[side].health * this.field.strength;
    if (this.cfg.mode === 'night') return this.field.strength * this.rows[0].health[0] * (1.2 + 0.12 * (wave - 1));
    return (this.field.strength + (wave - 1) * 0.095) * this.rows[0].health[this.cfg.hard ? 1 : 0];
  }
  /** Heroes, Rockfall and pranks keep up with the straw: factor on their damage */
  get might() {
    return this.duel ? 0.85 * (FEUD_HEALTH.base + FEUD_HEALTH.grow * (this.act - 1)) : 1;
  }

  // ---- tools for the other files --------------------------------------------------------------------------------------------
  id() {
    return ++this.lastId;
  }
  /** Tell picture and sound. p: a point. more: { slot, side, to, id, ... } */
  emit(kind, p, value = 0, more = null) {
    if (!this.muted) this.events.push({ kind, x: p.x, y: p.y, value, time: this.time, ...more });
  }
  /** @returns {object[]} the events since the last call */
  take() {
    const out = this.events;
    this.events = [];
    return out;
  }
  count(slot, stat, amount = 1) {
    const s = typeof slot === 'number' ? this.slots[slot] : slot;
    if (s) s.stats[STAT[stat]] += amount;
  }
  stat(slot, stat) {
    return slot.stats[STAT[stat]];
  }
  /** Gold in or out of one purse. Quarter gold exact. */
  pay(slot, amount) {
    slot.gold = Math.max(0, quarter(slot.gold + amount));
  }
  /** The same gold for everybody on a side */
  payAll(side, amount) {
    for (const s of this.slots) if (s.side === side) this.pay(s, amount);
  }
  spend(slot, amount) {
    if (slot.gold < amount) return false;
    this.pay(slot, -amount);
    this.count(slot, 'spent', amount);
    return true;
  }
  /** Nearest road point of a side, away from both ends */
  onRoad(p, side, margin = 42) {
    return nearestRoad(this.field.roads, p, margin, this.duel ? this.roadsOf(side) : null);
  }
  hurtGate(side, hearts, at) {
    const s = this.sides[side];
    if (this.over || hearts <= 0) return;
    s.hearts = Math.max(0, s.hearts - hearts);
    s.gone += hearts;
    s.flash = 0.44;
    for (const slot of this.slots) if (slot.side === side) slot.spite += hearts * RULES.spite.heart;
    this.emit('alert', at, -hearts, { side });
    const at_ = RULES.bell.at;
    while (this.duel && s.bells < at_.length && s.hearts <= at_[s.bells] && s.hearts > 0) {
      s.bells++;
      this.ringGate(side);
    }
  }
  /** The gate bell: every straw man on this side's roads is pushed back and stunned */
  ringGate(side, push = RULES.bell.push, stun = RULES.bell.stun) {
    for (const e of this.enemies) if (e.side === side && e.hp > 0) this.pushStraw(e, push, stun);
    this.emit('gatebell', this.gateOf(side), push, { side });
  }
  /** A rival hero was shoved: he loses his sheep and the shover gets the credit */
  shaken(slot, by) {
    if (!slot.carry) return;
    drop(this, slot);
    this.count(by, 'stopped');
  }
  pushStraw(e, push, stun) {
    const road = this.field.roads[e.road];
    e.d = Math.max(0, e.d - push);
    e.remaining = road.length - e.d;
    Object.assign(e, road.at(e.d, e.lane));
    e.stun = Math.max(e.stun, stun);
  }

  // ---- waves ----------------------------------------------------------------------------------------------------------------
  /** Seconds between two units of the next wave are already in the lists. Returns the last spawn time from now. */
  startWave() {
    this.wave++;
    this.mode = 'active';
    let last = 0;
    if (this.duel) {
      const n = this.act;
      for (const side of this.sides) {
        const roads = this.roadsOf(side.index), pay = FEUD_PAY.base + FEUD_PAY.grow * n;
        let t = 0.4;
        for (const [kind, count, gap] of FEUD_WAVES[n - 1]) {
          const units = Math.round(count * (kind === 'chief' ? 1 : side.row.units));
          side.future.push({ time: this.time + t, gap, n: units, road: roads[n % roads.length], alt: roads.length, kind, wave: n, bought: 0 });
          t += gap * units;
        }
        last = Math.max(last, t);
        for (const slot of this.team(side.index)) this.pay(slot, Math.ceil((pay + slot.tribute) * side.row.share));
        paySheep(this, side.index);
      }
      marchOut(this);
      const final = this.wave >= this.script.length;
      this.countdown = this.span = final ? RULES.bellAfterLastWave : RULES.waveGap;
    } else {
      const side = this.sides[0], early = this.wave > 1 ? Math.ceil(this.countdown * 1.7) : 0, list = this.expand(this.nextGroups(this.wave - 1), side.row.units);
      if (early) this.payAll(0, early);
      for (const s of list) {
        side.future.push({ time: this.time + 0.38 + s.time, gap: s.gap, n: s.n, road: s.road, alt: 0, kind: s.kind, wave: this.wave, bought: 0 });
        last = Math.max(last, s.time + s.gap * (s.n - 1));
      }
      this.countdown = this.span = last + 11.8 + Math.max(0, 3 - this.stage);
      for (const s of this.slots) s.vote = 0;
    }
    this.emit('wave', this.field.roads[0].dots[0], this.wave, { last: this.lastWave });
    return last;
  }
  /** Groups [road, kind, count, gap, start] of a campaign wave, endless waves for the Night Watch */
  nextGroups(index) {
    if (this.cfg.mode !== 'night') return this.field.waves[index].groups;
    const kinds = ['guard', 'scout', 'line', 'horse', 'standard', 'horse', 'line'], out = [];
    for (let road = 0; road < this.field.roads.length; road++)
      for (let r = 0; r < 5; r++) {
        const kind = kinds[(index * 3 + r + road) % 7];
        out.push([road, kind, kind === 'standard' ? 1 : 3, 0.72, r * 0.28]);
      }
    if ((index + 1) % 5 === 0) out.push([0, 'chief', 1, 0.91, 0]);
    return out;
  }
  expand(groups, factor) {
    const clock = {}, list = [];
    for (const [road, kind, count, gap = 0.91, start = 0] of groups) {
      clock[road] = (clock[road] ?? 0) + start;
      const n = kind === 'chief' ? count : Math.round(count * factor), every = (gap * count) / n;
      list.push({ road, kind, time: clock[road], gap: every, n });
      clock[road] += every * n;
    }
    return list;
  }
  /** The group whose next unit is due first. Own waves before bought straw */
  nextGroup(side) {
    let best = null;
    for (const g of side.future) if (!best || g.time < best.time || (g.time === best.time && g.bought < best.bought)) best = g;
    return best;
  }
  /** Straw still in the yard for a side */
  waiting(side) {
    return this.sides[side].future.reduce((n, g) => n + g.n, 0);
  }
  /** Campaign: may the next wave be called now? */
  get callable() {
    return !this.duel && !this.over && !this.lastWave && this.sides[0].future.length === 0;
  }
  stepClock() {
    if (this.ramTime > 0) {
      this.ramTime = Math.max(0, this.ramTime - DT);
      if (this.ramTime === 0) this.finish(-1, 'draw');
      return;
    }
    if (this.duel) {
      this.countdown = Math.max(0, this.countdown - DT);
      if (this.countdown > 0) return;
      if (this.wave < this.script.length) this.startWave();
      else this.lastBell();
      return;
    }
    if (this.lastWave) return;
    this.countdown = Math.max(0, this.countdown - DT);
    if (this.countdown === 0 && this.callable) this.startWave();
  }
  lastBell() {
    const a = this.points(0), b = this.points(1);
    for (const e of this.enemies) this.emit('straw', e, 0);
    this.enemies = [];
    for (const side of this.sides) side.future = [];
    this.emit('lastbell', this.gateOf(0), 0);
    if (a !== b) return this.finish(a > b ? 0 : 1, 'points');
    this.ramTime = RULES.ramTime;
    startGoldenRam(this);
  }
  finish(winner, reason) {
    if (this.over) return;
    this.mode = 'over';
    const points = this.sides.map((s) => this.points(s.index)), hearts = this.sides[0].hearts;
    this.result = { winner, reason, points, stars: this.duel || winner !== 0 ? 0 : 1 + (hearts >= 14 ? 1 : 0) + (hearts >= this.sides[0].max ? 1 : 0) };
    this.emit('end', this.gateOf(Math.max(0, winner)), winner, { reason });
  }
  judge() {
    for (const side of this.sides) if (side.hearts <= 0) return this.finish(this.duel ? 1 - side.index : -1, this.duel ? 'gate' : 'fallen');
    if (this.duel) return;
    const side = this.sides[0], quiet = !side.future.length && !this.enemies.length;
    if (quiet && this.wave > 0 && !this.lastWave) this.countdown = Math.min(this.countdown, 4.5);
    if (quiet && this.lastWave && this.wave > 0) this.finish(0, 'held');
  }

  // ---- one step of 1/60 s -----------------------------------------------------------------------------------------------------
  step() {
    if (this.over) return;
    this.tick++;
    this.stepClock();
    if (this.over) return;
    for (const side of this.sides) {
      for (const key of ['fog', 'magpies', 'toy', 'flash']) if (side[key] > 0) side[key] = Math.max(0, side[key] - DT);
      for (const key of ['aid', 'slide'])
        if (side[key] > 0 && (side[key] = Math.max(0, side[key] - DT)) === 0) this.emit('ready', this.gateOf(side.index), key === 'aid' ? 0 : 1, { side: side.index });
      let living = 0;
      for (const e of this.enemies) if (e.side === side.index && e.hp > 0) living++;
      while (living < RULES.maxStraw) {
        const g = this.nextGroup(side);
        if (!g || g.time > this.time) break;
        spawn(this, g, side.index);
        g.time += g.gap;
        if (g.alt) g.road = this.field.gates[side.index] + ((g.road - this.field.gates[side.index] + 1) % g.alt);
        if (--g.n <= 0) side.future.splice(side.future.indexOf(g), 1);
        living++;
      }
    }
    for (const slot of this.slots) {
      stepHero(this, slot);
      stepSpite(this, slot);
      if (slot.bot) think(this, slot);
    }
    stepFriends(this);
    stepSheep(this);
    stepForts(this);
    stepPranks(this);
    stepStraw(this);
    this.judge();
  }

  // ---- commands ---------------------------------------------------------------------------------------------------------------
  /**
   * Execute one command. Runs at the same tick on every client, so it must decide only from the battle state. False = not possible (ignored).
   * The meaning of a, b, c is documented in OPS of ../protocol.js.
   */
  command(slotIndex, op, a = 0, b = 0, c = 0) {
    const slot = this.slots[slotIndex];
    if (!slot || this.over) return false;
    const base = this.bases[a], side = this.side(slot);
    switch (op) {
      case 'build':
        return build(this, slot, a, b);
      case 'raise':
        return !!base && raise(this, slot, base, b);
      case 'sell':
        return !!base && sell(this, slot, base);
      case 'target':
        return !!base && cycleTarget(this, slot, base);
      case 'rally':
        return !!base && rally(this, slot, base, vec(b, c));
      case 'move':
        return moveHero(this, slot, vec(a, b));
      case 'grab':
        return grab(this, slot, a);
      case 'shove':
        return shove(this, slot, vec(a, b));
      case 'skill':
        return useSkill(this, slot, vec(a, b));
      case 'aid':
      case 'slide':
        return this.power(slot, side, op, vec(a, b));
      case 'prank':
        return playPrank(this, slot);
      case 'buy':
        return buy(this, slot, a, b);
      case 'cheer':
        return !!base && cheer(this, slot, base);
      case 'bond':
        return !!base && !!this.bases[b] && bond(this, slot, base, this.bases[b]);
      case 'shoo':
        return shoo(this, slot, a);
      case 'give':
        return this.give(slot, this.slots[a]);
      case 'hat':
        return this.askGold(slot);
      case 'send':
        return this.vote(slot);
      case 'auto':
        return this.setBot(slot, a);
    }
    return false;
  }
  /** Shared powers of a side */
  power(slot, side, op, p) {
    if (this.mode !== 'active' || side[op] > 0) return false;
    if (this.cfg.vow && !this.duel && ((op === 'aid' && this.cfg.map % 6 === 2) || (op === 'slide' && this.cfg.map % 6 === 4))) return false;
    const at = this.onRoad(p, slot.side), row = side.row;
    side[op] = this.duel ? row[op] : (op === 'aid' ? 24 : 32) / (1 + 0.25 * (side.size - 1));
    if (op === 'aid') stepFriends.recruits(this, slot.side, at, slot.index);
    else stepForts.rockfall(this, slot, at);
    this.emit(op, at, op === 'aid' ? 55 : 108, { slot: slot.index });
    return true;
  }
  give(slot, to) {
    const coin = RULES.hat.coin;
    if (!to || to === slot || to.side !== slot.side || slot.gold < coin) return false;
    this.pay(slot, -coin);
    this.pay(to, coin);
    this.count(slot, 'given', coin);
    this.emit('give', slot.unit, coin, { slot: slot.index, to: to.index });
    return true;
  }
  askGold(slot) {
    if (slot.hatWait > 0 || slot.unit.hp <= 0) return false;
    slot.hat = RULES.hat.time;
    slot.hatWait = RULES.hat.time + RULES.hat.wait;
    this.count(slot, 'begged');
    this.emit('hat', slot.unit, 0, { slot: slot.index });
    return true;
  }
  vote(slot) {
    if (!this.callable) return false;
    slot.vote = slot.vote ? 0 : 1;
    const people = this.slots.filter((s) => !s.bot), votes = people.filter((s) => s.vote).length;
    if (votes * 2 >= people.length && votes > 0) this.startWave();
    return true;
  }
  setBot(slot, level) {
    if (level < 0 || level > 3 || slot.bot === level) return false;
    slot.bot = level;
    slot.brain.fill(0);
    slot.vote = 0;
    this.emit('auto', slot.unit, level, { slot: slot.index });
    return true;
  }
}
export { STAT, UNITS, clamp, dist };

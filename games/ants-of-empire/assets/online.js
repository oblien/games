// One battle on several devices at the same time.
//
// Sending every ant over the internet would be far too much. So every device works out
// the whole battle by itself, and only the orders travel:
//
// 1. An order goes to the host first. Nothing happens in the battle yet.
// 2. Five times in a second the host closes a "turn": a number, and the orders that came
//    in since the last one. Every device gets the same turns.
// 3. Every device plays turn after turn: first its orders, then four steps of the battle.
//    The same start and the same orders give the same battle, to the last digit.
// 4. Every five seconds the devices compare a number worked out from the whole battle. A
//    device where it differs gets a copy of the host's battle. So does one that comes late.
//
// There is no page and no network in here. room.js brings the messages, so the tests can
// run several devices in one program.
import { createBattle, command, advance, restore, giveToBot, giveToPerson, person } from './rules.js';
import { planRival } from './fence.js';
import { PAIRS } from './field.js';
import { pack, unpack } from './save.js';

export const STEP = 0.05, // seconds of the battle in one step
  STEPS = 4; // steps in one turn
export const SPEEDS = [0.5, 1, 1.5, 2];
const CHECK = 25, // turns between two comparisons
  FAR = 300, // whoever misses more turns than this gets a copy of the battle instead
  MANY = 30; // the most orders of one person in one turn

/* ---- The battle itself ---- */

// The same start on every device. `who` has something in it for every colony with a person.
export function newBattle({ map, difficulty, players, who }) {
  const people = who.flatMap((w, team) => (w ? [team] : [])),
    state = createBattle(map, difficulty, Math.min(players, 4), players === 22 ? PAIRS : undefined, people);
  state.sides.forEach((_, team) => planRival(state, team));
  return state;
}

// One number for the whole battle. Two devices with the same number have the same battle.
const number = new Float64Array(1),
  halves = new Uint32Array(number.buffer);
export function checkOf(state) {
  let sum = 2166136261;
  const add = (x) => {
    number[0] = (x ?? -1) + 0;
    sum = Math.imul(sum ^ halves[0], 16777619);
    sum = Math.imul(sum ^ halves[1], 16777619);
  };
  (add(state.time), add(state.nextId), add(state.claim.team), add(state.claim.progress));
  for (const s of state.sides) (add(s.food), add(s.leaf), add(s.amber), add(s.pop), add(s.age), add(s.kills));
  for (const e of state.entities) (add(e.id), add(e.team), add(e.x), add(e.z), add(e.hp), add(e.amount));
  return sum >>> 0;
}

const copy = (v) => {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(copy);
  const o = {};
  for (const k in v) o[k] = copy(v[k]);
  return o;
};
// A battle to try an order on. The trees never change, so they are not copied.
const trial = (state) => ({ ...copy({ ...state, obstacles: 0 }), obstacles: state.obstacles });

/* ---- Orders ---- */

const COMES = {
  order: ['ids', 'point'], attackMove: ['ids', 'point'], rally: ['ids', 'point'], stop: ['ids'],
  build: ['ids', 'kind', 'point'], power: ['kind', 'point'], fence: ['sections'], mend: [],
  gate: ['id'], removeFence: ['id'], produce: ['id', 'kind'], improve: ['id'], cancelImprove: ['id'],
  cancelBuild: ['id'], cancel: ['id', 'index'],
};
const MAYBE = { order: ['target'], build: ['append'], fence: ['ids'], mend: ['ids'], cancel: ['kind'] };
const KINDS = { build: ['nursery', 'barracks', 'farm', 'tower', 'shrine', 'lodge'], power: ['surge', 'summon'] };

const whole = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : undefined);
const near = (x, digits = 100) => (Number.isFinite(x) && Math.abs(x) < 1e4 ? Math.round(x * digits) / digits : undefined);
const read = {
  id: whole,
  index: whole,
  target: whole,
  kind: (x, type) => ((KINDS[type]?.includes(x) ?? /^[a-z]{2,20}$/.test(x)) ? x : undefined),
  append: (x) => (x === true ? true : undefined),
  ids: (x) => (Array.isArray(x) && x.length <= 400 && x.every((i) => whole(i) !== undefined) ? [...x] : undefined),
  point(p) {
    const x = near(p?.x),
      z = near(p?.z);
    return x === undefined || z === undefined ? undefined : { x, z };
  },
  sections(list) {
    if (!Array.isArray(list) || !list.length || list.length > 150) return;
    const good = list.map((s) => ({ ...read.point(s), angle: near(s?.angle, 1000), gate: s?.gate === true, level: 1 }));
    // A fence that is rebuilt comes back at its old level.
    good.forEach((s, i) => [2, 3].includes(list[i].level) && (s.level = list[i].level));
    return good.every((s) => s.x !== undefined && s.angle !== undefined) ? good : undefined;
  },
};
// Orders come from other people's devices. Only what an order needs gets through, and
// nothing when it does not look like an order.
export function clean(order) {
  const needs = Object.hasOwn(COMES, order?.type) && COMES[order.type];
  if (!needs) return;
  const good = { type: order.type };
  for (const k of [...needs, ...(MAYBE[order.type] ?? [])]) {
    const v = order[k] === undefined ? undefined : read[k](order[k], order.type);
    if (v !== undefined) good[k] = v;
    else if (needs.includes(k)) return;
  }
  return good;
}

/* ---- Copies of the battle ---- */

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function zip(text) {
  if (typeof CompressionStream !== 'function') return { text };
  const bytes = await through(text, new CompressionStream('gzip'));
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { zip: btoa(s) };
}
async function unzip(doc) {
  if (doc.text !== undefined) return doc.text;
  const bytes = Uint8Array.from(atob(doc.zip), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(await through(bytes, new DecompressionStream('gzip')));
}

/* ---- One device ---- */

export class Shared {
  state; // the battle on this device, or nothing until a copy has arrived
  turn = 0; // turns played
  step = 0; // steps played of the turn after that
  known = 0; // turns that are here, without a gap
  first = 0; // the oldest turn whose orders are still here
  log = new Map(); // the orders of a turn, when there are any
  early = new Map(); // turns that came before others that are still missing
  speed = 1; // set by the host
  asked = 1; // the speed the host has chosen last. It comes with the next turn
  pace = 0; // how fast the battle runs on this screen right now
  dry = 0; // how long this device has been waiting for the next turn
  behind = false; // far behind the others and catching up
  over = false;
  ready = false; // the battle is on the screen
  leads = false; // this device is the host
  sealing = false; // and closes the turns
  repairs = 0; // how often a copy had to put this device right
  host;
  inbox = [];

  // say(seat, message) sends to one device, or to all without a seat, and busy(seat) tells
  // whether something for that device is still waiting. keep(value) stores a copy where the
  // others can read it and answers with its address for get(address). others() gives the
  // seats of the other people, and events are { wrong, swapped }.
  constructor({ id, me, say, busy, keep, get, others, now, wait, events = {} }) {
    Object.assign(this, { id, me, say, busy, keep, get, others, events });
    this.now = now ?? (() => performance.now());
    this.wait = wait ?? ((ms) => new Promise((ok) => setTimeout(ok, ms)));
    this.heard = this.now();
    this.arrived = new Promise((ok) => (this.#arrive = ok));
  }

  #arrive; // `arrived` waits for the battle, whether it is new or a copy
  #counts = new Map();
  #here = new Set();
  #answers;
  #source; // who gives this device the battle when it becomes the host
  #term = 0;
  #sealed = 0;
  #told = Infinity; // the turns before this one were sent to the others. Only the host tells
  #whole = 0; // when no turn was missing last
  #askAt = 0;
  #level = 2;
  #due = 0;
  #reserve = 2;
  #dryAt = 0;
  #checks = new Map();
  #later = [];
  #wanted = new Set();
  #repaired = new Map();
  #copy; // the last copy that was handed out
  #end = Infinity; // the turn in which the battle ended for the host
  #serving = false;

  set(state, turn = 0) {
    (Object.assign(this, { state, turn, step: 0, known: turn, first: turn }), (this.heard = this.now()), this.#arrive());
  }

  /* ---- Orders of this device ---- */

  // What is wrong with an order, as far as this device can tell. It is tried on a copy.
  refuse(order) {
    const good = clean(order);
    return good ? command(trial(this.state), good, this.me) : 'Select a unit or training building';
  }
  give(order) {
    this.leads ? this.#take(this.me, order) : this.say(this.host, { t: 'order', r: clean(order) });
  }
  // Orders without a person: a colony goes to a bot or to a person, or the speed changes.
  system(order) {
    if (!this.leads) return;
    this.inbox.push([-1, order]);
    if (order.type === 'speed') this.asked = order.speed;
  }
  #take(team, order) {
    const good = clean(order),
      n = (this.#counts.get(team) ?? 0) + 1;
    if (!good || !(team >= 0) || n > MANY) return;
    (this.#counts.set(team, n), this.inbox.push([team, good]));
  }

  /* ---- Turns ---- */

  // Called many times in a second, also while the page is hidden.
  beat() {
    const t = this.now();
    if (this.sealing && !this.over) {
      const long = (1000 * STEP * STEPS) / this.asked;
      // This device was asleep. The time that is gone is not played.
      if (t - this.#sealed > 8 * long) this.#sealed = t - long;
      for (; t - this.#sealed >= long; this.#sealed += long) this.#seal();
    }
    if (this.#wanted.size && this.state && !this.step) this.#serve();
    if (!this.early.size) this.#whole = t;
    if (this.leads || t < this.#askAt) return;
    if (!this.state) this.#ask(t, { t: 'want' }, 6000);
    else if (this.over) return;
    // It ended for the host and not here, so something is different here.
    else if (this.turn >= this.#end) this.#ask(t, { t: 'want' }, 6000);
    else if (this.early.size) {
      // A turn that was held up on its way mostly comes by itself.
      if (t - this.#whole < 800) return;
      const gap = Math.min(...this.early.keys()) - this.known;
      this.#ask(t, gap > FAR ? { t: 'want' } : { t: 'again', from: this.known }, gap > FAR ? 6000 : 1500);
    } else if (t - this.heard > 2500) this.#ask(t, { t: 'again', from: this.known }, 2500);
  }
  #ask(t, message, next) {
    ((this.#askAt = t + next), this.say(this.host, message));
  }
  #seal() {
    (this.#counts.clear(), this.#learn(this.known, this.inbox.splice(0)));
  }
  // The turns the others do not have yet, in one message. room.js asks for it whenever ONVO
  // takes another message. So turns never stand in a line: what had to wait goes together.
  news() {
    const from = this.#told,
      to = this.known,
      o = [];
    if (!this.leads || from >= to) return;
    this.#told = to;
    if (!this.others().length) return;
    for (let n = from; n < to; n++) this.log.has(n) && o.push([n, this.log.get(n)]);
    if (to - from > 1) return { t: 'turns', from, to, o };
    return o.length ? { t: 'turn', n: from, o: o[0][1] } : { t: 'turn', n: from };
  }
  // That message has not arrived.
  untold({ from, n = from }) {
    this.#told = Math.min(this.#told, n);
  }
  #learn(n, orders) {
    if (n < this.known) return;
    this.early.set(n, orders);
    for (; this.early.has(this.known); this.known++) {
      const o = this.early.get(this.known);
      (this.early.delete(this.known), o?.length && this.log.set(this.known, o));
    }
  }

  // Plays what is due after `dt` seconds. Returns the number of steps.
  play(dt) {
    if (!this.state || this.over) return ((this.pace = 0), 0);
    const ahead = (this.known - this.turn) * STEPS - this.step,
      // The turns of the host itself are always on time. The others keep a small reserve,
      // so that a late message does not stop the battle.
      want = (this.leads ? 2.5 : this.#reserve + 2) * this.speed;
    this.behind = ahead > (this.behind ? 25 : 60) * this.speed;
    this.#level += (ahead - this.#level) * Math.min(1, dt * 3);
    let budget = 14;
    if (this.behind) {
      ((this.#due = ahead - want), (this.#level = want), (this.pace = 4 * this.speed), (budget = 45));
    } else {
      this.pace = this.speed * (1 + Math.max(-0.2, Math.min(0.5, (this.#level - want) * 0.05)));
      this.#due += (dt / STEP) * this.pace;
    }
    const t = this.now(),
      end = t + budget;
    let done = 0,
      empty = false;
    for (; this.#due >= 1 && !this.over; done++) {
      if ((empty = this.turn >= this.known)) break;
      if (done && this.now() > end) break;
      (this.#due--, this.#one());
    }
    // What this device could not do in time is not saved up. `ahead` brings it back.
    this.#due = empty ? 0 : Math.min(this.#due, 1);
    this.dry = this.turn >= this.known ? this.dry + dt : 0;
    if (empty && !this.leads && t - this.#dryAt > 1000) ((this.#dryAt = t), (this.#reserve = Math.min(12, this.#reserve + 1.5)));
    else if (this.#reserve > 2 && t - this.#dryAt > 20000) ((this.#dryAt = t), (this.#reserve = Math.max(2, this.#reserve - 1)));
    if (empty) this.pace = 0;
    return done;
  }
  #one() {
    if (!this.step) for (const [team, order] of this.log.get(this.turn) ?? []) this.#apply(team, order);
    advance(this.state, STEP);
    if (++this.step < STEPS) return;
    ((this.step = 0), this.turn++, (this.over = this.state.winner !== undefined));
    if (this.over && this.leads) ((this.#copy = undefined), this.say(undefined, { t: 'end', n: this.turn }));
    if (this.turn % CHECK === 0) this.#compare();
    if (this.#wanted.size) this.#serve();
  }
  #apply(team, order) {
    // An order that is not possible any more does nothing, on every device.
    try {
      if (team >= 0) {
        const wrong = command(this.state, order, team);
        wrong && team === this.me && !this.behind && this.events.wrong?.(wrong);
      } else if (order.type === 'bot') giveToBot(this.state, order.team);
      else if (order.type === 'person') giveToPerson(this.state, order.team);
      else if (order.type === 'speed') this.speed = SPEEDS.includes(order.speed) ? order.speed : 1;
    } catch (e) {
      console.error('This order did not work', order, e);
    }
  }

  /* ---- Comparing ---- */

  #compare() {
    const n = this.turn,
      c = checkOf(this.state);
    if (!this.leads) return void this.say(this.host, { t: 'check', n, c });
    (this.#checks.set(n, c), this.#checks.delete(n - 20 * CHECK));
    const now = this.#later.filter((x) => x.n <= n);
    this.#later = this.#later.filter((x) => x.n > n);
    for (const x of now) this.#judge(x.from, x.n, x.c);
  }
  #judge(from, n, c) {
    if (n > this.turn) return void (this.#later.length < 40 && this.#later.push({ from, n, c }));
    const own = this.#checks.get(n);
    if (own === undefined || own === c || this.now() - (this.#repaired.get(from) ?? -1e9) < 10000) return;
    console.warn('A device had another battle after turn', n);
    (this.#repaired.set(from, this.now()), (this.#copy = undefined), this.#wanted.add(from));
  }

  /* ---- Copies ---- */

  // Hands the battle out as it is between two turns.
  async #serve() {
    if (this.#serving) return;
    this.#serving = true;
    const to = [...this.#wanted];
    this.#wanted.clear();
    try {
      // A young copy still does, because everyone gets the turns after it.
      if (!this.#copy || this.turn - this.#copy.n > 100 || this.#copy.n < this.first) {
        const n = this.turn,
          speed = this.speed,
          text = JSON.stringify(pack({ ...this.state, events: [] }));
        this.#copy = { n, at: await this.keep({ v: 1, b: this.id, n, speed, ...(await zip(text)) }) };
      }
      for (const seat of to) this.say(seat, { t: 'copy', ...this.#copy });
    } catch (e) {
      // They ask again after a while.
      (console.warn('The battle could not be handed out', e?.code ?? e), (this.#copy = undefined));
    }
    this.#serving = false;
  }
  async #fetch({ at }) {
    try {
      const doc = await this.get(at);
      if (doc?.v !== 1 || doc.b !== this.id) return;
      const state = restore(unpack(JSON.parse(await unzip(doc))));
      this.#swap(state, doc.n, doc.speed);
    } catch (e) {
      console.warn('The copy could not be read', e?.code ?? e);
    }
  }
  #swap(state, n, speed) {
    if (this.state) {
      // The screen holds on to this object, so its contents are changed.
      for (const k in this.state) k in state || delete this.state[k];
      (Object.assign(this.state, state), this.repairs++);
    } else this.state = state;
    if (n > this.known || n < this.first) {
      (this.log.clear(), Object.assign(this, { known: n, first: n }));
      for (const old of [...this.early.keys()]) old < n && this.early.delete(old);
      if (this.early.has(n)) this.#learn(n, this.early.get(n));
    }
    Object.assign(this, { turn: n, step: 0, speed, over: state.winner !== undefined, heard: this.now() });
    ((this.#due = 0), (this.#askAt = 0), this.#arrive(), this.events.swapped?.());
  }

  /* ---- The host ---- */

  // A new battle. It starts when everyone has it on the screen, or after 45 seconds.
  async begin() {
    const term = ++this.#term;
    this.leads = true;
    await this.#until(() => term !== this.#term || (this.ready && !this.missing.length), 45000);
    term === this.#term && this.#resume();
  }
  get missing() {
    return this.others().filter((seat) => !this.#here.has(seat));
  }
  // This device becomes the host of a battle that is already running: the host has changed,
  // or the page was loaded again. The one who knows most of the battle hands it over.
  // False when nobody has it any more.
  async lead() {
    const term = ++this.#term,
      silent = new Set();
    ((this.leads = true), (this.sealing = false), (this.#told = Infinity));
    for (;;) {
      const answers = (this.#answers = new Map()),
        asked = this.others().filter((seat) => !silent.has(seat));
      asked.length && this.say(undefined, { t: 'who' });
      await this.#until(() => term !== this.#term || asked.every((seat) => answers.has(seat)), 2500);
      if (term !== this.#term) return true;
      const [seat, n] = [...answers].filter(([s]) => !silent.has(s)).reduce((a, b) => (b[1] > a[1] ? b : a), [undefined, -1]);
      if (this.state && n <= this.known) break;
      if (n < 0) return false;
      this.#source = seat;
      this.say(seat, this.state && n - this.known < FAR ? { t: 'again', from: this.known } : { t: 'want' });
      const start = this.now();
      let next = start + 1500;
      const done = () => {
        // A copy is a little older than the turns after it.
        if (this.state && this.known < n && this.now() > next) ((next = this.now() + 1500), this.say(seat, { t: 'again', from: this.known }));
        return this.state && this.known >= n;
      };
      await this.#until(() => term !== this.#term || done(), 9000);
      if (term !== this.#term) return true;
      this.#source = undefined;
      if (this.state && this.known >= n) break;
      silent.add(seat);
    }
    this.#resume();
    return true;
  }
  #resume() {
    ((this.asked = this.speed), (this.#sealed = this.now()), (this.#told = this.known), (this.sealing = true));
  }
  // Somebody else is the host now.
  follow() {
    (this.#term++, Object.assign(this, { leads: false, sealing: false, heard: this.now() }), this.inbox.splice(0));
  }
  async #until(test, ms) {
    for (const end = this.now() + ms; !test() && this.now() < end;) await this.wait(50);
  }

  /* ---- Messages ---- */

  // `team` is the colony of the person who sent it, if there is one.
  hear(from, m, team) {
    const trusted = from === this.host || from === this.#source;
    switch (m?.t) {
      case 'turn':
        if (from !== this.host || this.leads || whole(m.n) === undefined) return;
        return ((this.heard = this.now()), this.#learn(m.n, Array.isArray(m.o) ? m.o : undefined));
      case 'turns':
        if (!trusted || whole(m.from) === undefined || !(m.to < this.known + 1e5) || !Array.isArray(m.o)) return;
        for (let list = new Map(m.o), n = Math.max(m.from, this.known); n < m.to; n++) this.#learn(n, list.get(n));
        return (this.heard = this.now());
      case 'order':
        return this.leads && this.#take(team, m.r);
      case 'check':
        return this.leads && this.#judge(from, m.n, m.c);
      case 'here':
        return this.#here.add(from);
      case 'who':
        return from === this.host && this.say(from, { t: 'have', n: this.state ? this.known : -1 });
      case 'have':
        return this.#answers?.set(from, whole(m.n) ?? -1);
      case 'want':
        return this.state && this.#wanted.add(from);
      case 'copy':
        return trusted && this.#fetch(m);
      case 'end':
        if (trusted && whole(m.n) !== undefined) this.#end = m.n;
        return;
      case 'again': {
        if (this.busy?.(from)) return;
        if (this.over) this.say(from, { t: 'end', n: this.turn });
        if (!this.state || !(m.from < this.known)) return;
        if (m.from < this.first) return this.#wanted.add(from);
        const o = [...this.log].filter(([n]) => n >= m.from);
        return this.say(from, { t: 'turns', from: m.from, to: this.known, o });
      }
    }
  }
  // The battle is on the screen now.
  show() {
    this.ready = true;
    if (!this.leads) this.say(this.host, { t: 'here' });
  }
  // What to tell the person who waits: "copy" the battle is on its way, "catch" this device
  // catches up, "start" the others are still loading, "host" nothing comes from the host.
  get waiting() {
    if (this.over) return;
    if (!this.state) return 'copy';
    if (this.behind) return 'catch';
    if (!this.known) return 'start';
    if (this.dry > 1) return 'host';
  }

  // The room is gone. The battle goes on here, with bots for everyone else.
  alone() {
    this.follow();
    this.state.sides.forEach((_, team) => team !== this.me && person(this.state, team) && giveToBot(this.state, team));
    return this.state;
  }
}

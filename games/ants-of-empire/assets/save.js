// Keeps the settings and the battle.
//
// On an ordinary page they stay in this browser. Inside ONVO the browser's own
// storage is closed, so they go to the player's ONVO storage as two documents:
// "settings" and "battle". ONVO answers later, not at once, so everything is
// read into memory before the game starts and written back in the background.

export const LIMIT = 128 * 1024; // the most bytes ONVO keeps in one document
const SCHEMA = 1;
const SECOND = 1000;

// ---- a smaller battle ------------------------------------------------------

const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// A long list of ants repeats the name of every field for every ant. Here each
// set of names is written once and every ant becomes a row of values. Nothing is
// left out or rounded, so the battle goes on exactly as it was.
export function pack(v) {
  if (Array.isArray(v)) {
    if (v.length < 6 || !v.every(plain)) return v.map((x) => (x === undefined ? null : pack(x)));
    const known = new Map(),
      shapes = [];
    const rows = v.map((o) => {
      const keys = Object.keys(o).filter((k) => o[k] !== undefined),
        name = keys.join();
      if (!known.has(name)) known.set(name, shapes.push(keys) - 1);
      return [known.get(name), ...keys.map((k) => pack(o[k]))];
    });
    return { '#': shapes, rows };
  }
  if (plain(v))
    return Object.fromEntries(
      Object.entries(v)
        .filter(([, x]) => x !== undefined)
        .map(([k, x]) => [k, pack(x)]),
    );
  return v;
}

export function unpack(v) {
  if (Array.isArray(v)) return v.map(unpack);
  if (!plain(v)) return v;
  if (v['#'])
    return v.rows.map(([shape, ...values]) =>
      Object.fromEntries(v['#'][shape].map((k, i) => [k, unpack(values[i])])),
    );
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)]));
}

export const bytes = (v) => new TextEncoder().encode(JSON.stringify(v)).length;

// ---- one document on ONVO --------------------------------------------------

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
// These will not get better by trying again.
const final = ['validation_failed', 'quota_exceeded', 'unauthorized', 'suspended', 'forbidden'];

// Writes one document, one write at a time. When a write fails it first looks at
// what ONVO holds, because a write that timed out may still have arrived.
export class Slot {
  // clash(theirs, mine) is asked when another device has saved something else. It
  // returns the value to write, or nothing to leave the other save alone.
  constructor(key, { clash, trouble = () => {}, wait = SECOND }) {
    Object.assign(this, { key, clash, trouble, wait });
  }
  storage;
  revision; // undefined until ONVO has been read once, null when nothing is saved there
  next;
  busy = false;
  locked = false;

  async load(storage) {
    const doc = await storage.get(this.key);
    ((this.storage = storage), (this.revision = doc?.revision ?? null));
    // A later version of the game wrote this. Leave it as it is.
    this.locked = doc?.value?.schema > SCHEMA;
    return doc?.value;
  }
  put(value) {
    if (this.locked) return;
    this.next = { value: { schema: SCHEMA, id: Math.random().toString(36).slice(2), ...value } };
    this.done = this.busy ? this.done : this.run();
  }
  async run() {
    if (!this.storage) return;
    this.busy = true;
    let wait = this.wait;
    while (this.next) {
      const sent = this.next;
      try {
        if (this.revision === undefined || sent.look) await this.look(sent);
        if (this.next !== sent) continue;
        const saved = await this.storage.set(this.key, sent.value, this.revision);
        ((this.revision = saved.revision), (wait = this.wait));
        if (this.next === sent) this.next = undefined;
      } catch (e) {
        if (final.includes(e?.code)) {
          (console.warn('ONVO did not save', this.key, e.code), (this.next = undefined), this.trouble(e.code));
          break;
        }
        this.next.look = true;
        (await pause(wait), (wait = Math.min(wait * 2, 60 * SECOND)));
      }
    }
    this.busy = false;
  }
  async look(sent) {
    const doc = await this.storage.get(this.key),
      moved = (doc?.revision ?? null) !== this.revision;
    ((this.revision = doc?.revision ?? null), (sent.look = false));
    if (!moved || !doc) return;
    if (doc.value?.id === sent.value.id) {
      if (this.next === sent) this.next = undefined; // it had arrived after all
      return;
    }
    const answer = await this.clash(doc.value, this.next.value);
    // Something newer may have been put while the player was deciding.
    if (!answer) this.next = undefined;
    else if (this.next === sent) this.next = { value: answer };
  }
}

// ---- settings and battle ---------------------------------------------------

const memory = new Map(),
  changed = new Set();
// These belong to this device and are not worth sending.
const here = ['pace'];
let hosted = false,
  ask = async () => 'mine',
  tell = () => {},
  sentBattle,
  sentAt = -1e9;

const readable = (v) => plain(v) && v.schema === SCHEMA;
function battleOf(doc) {
  try {
    const b = readable(doc) && doc.battle ? unpack(doc.battle) : null;
    return b && Array.isArray(b.state?.entities) && Array.isArray(b.state.sides) ? b : null;
  } catch {
    return null;
  }
}

const settings = new Slot('settings', {
  // Both devices are right: what was changed here wins, the rest comes from there.
  clash: (theirs) => {
    for (const [k, v] of Object.entries(theirs?.values ?? {})) if (!changed.has(k)) memory.set(k, v);
    return allSettings();
  },
});
const battle = new Slot('battle', {
  clash: async (theirs, mine) => {
    const other = battleOf(theirs);
    if (!other) return mine; // the other device has finished, so this battle stays
    if (mine.battle && (await ask(other)) === 'mine') return battle.next?.value ?? mine;
    (memory.set('match1', other), (sentBattle = undefined), tell('other'));
  },
  trouble: (code) => tell(code),
});
const allSettings = () => ({
  schema: SCHEMA,
  id: Math.random().toString(36).slice(2),
  values: Object.fromEntries([...memory].filter(([k]) => k !== 'match1' && !here.includes(k))),
});

async function join(onvo) {
  if (hosted || !onvo?.storage) return;
  hosted = true;
  try {
    const [a, b] = await Promise.all([settings.load(onvo.storage), battle.load(onvo.storage)]);
    if (readable(a)) for (const [k, v] of Object.entries(a.values ?? {})) changed.has(k) || memory.set(k, v);
    changed.has('match1') || memory.set('match1', battleOf(b));
  } catch (e) {
    // Play on. The first write reads what is there before it changes anything.
    console.warn('ONVO storage did not answer', e?.code ?? e);
    settings.storage = battle.storage = onvo.storage;
  }
  // Saved here before ONVO had answered: compare with what is there first.
  for (const slot of [settings, battle])
    if (slot.next) ((slot.revision = undefined), slot.put(slot.next.value));
}

// In a locked frame even asking whether localStorage exists is an error.
function browserStorage() {
  try {
    localStorage.getItem('aoe.prefs');
    return true;
  } catch {
    return false;
  }
}
const local = browserStorage();

export function read(name, otherwise) {
  try {
    if (hosted || !local) return memory.get(name) ?? otherwise;
    return JSON.parse(localStorage.getItem('aoe.' + name) ?? 'null') ?? otherwise;
  } catch {
    return otherwise;
  }
}

// Says whether the value will still be there next time. "routine" marks the saves
// that happen by themselves: on ONVO those go out once in half a minute.
export function write(name, value, routine = false) {
  if (!hosted && local)
    try {
      return (localStorage.setItem('aoe.' + name, JSON.stringify(value)), true);
    } catch {
      return false;
    }
  (memory.set(name, value), changed.add(name));
  if (here.includes(name)) return hosted;
  if (name !== 'match1') settings.put(allSettings());
  else if (!routine || performance.now() - sentAt > 30 * SECOND) {
    const small = value && JSON.parse(JSON.stringify(pack(value))),
      text = JSON.stringify(small);
    // A paused game on one device must not cover the game played on another.
    if (text !== sentBattle) ((sentBattle = text), (sentAt = performance.now()), battle.put({ battle: small }));
  }
  return hosted && !(name === 'match1' ? battle : settings).locked;
}

// choose(other) is asked "mine" or "other" when two devices saved different
// battles. notice(what) hears that the other battle was taken or a save failed.
export function listen(choose, notice) {
  ((ask = choose), (tell = notice));
}

// The game waits here, so that it starts with the player's own settings. ONVO
// answers in a moment. A page with closed storage and no ONVO goes on after 4 s.
if (typeof window !== 'undefined') {
  let arrived;
  const ready = new Promise((ok) => (arrived = ok));
  // Nobody listens to "late" yet when ONVO answers in time.
  const meet = (onvo) => arrived(join(onvo).then(() => tell('late')));
  window.addEventListener('onvo:ready', (e) => meet(e.detail ?? window.onvo), { once: true });
  if (window.onvo) meet(window.onvo);
  if (window.onvo || (!local && window.parent !== window)) await Promise.race([ready, pause(4 * SECOND)]);
}

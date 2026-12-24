// mb.js: the one place that touches window.mindblown (the host's object, see docs/mindblown/sdk.md).
// It is absent on localhost and from a file, and may arrive after our first line, so every call
// here is guarded and none of them can throw into the game.

const LS_PREFIX = 'soi:';
const host = () => (typeof window !== 'undefined' && window.mindblown) || null;

const reasoned = (reason) => Object.assign(new Error(reason), { reason });

const loads = new Map();     // key -> Promise of the loaded value (the host wants one load per key, before any save)
const saving = new Map();    // key -> { timer, value } debounce
let runOn = false;
let runPaused = false;

function lsGet(key) {
  try { const s = localStorage.getItem(LS_PREFIX + key); return s ? JSON.parse(s) : null; } catch { return null; }
}
function lsSet(key, value) {
  try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}

// The name shown for somebody who is not signed in: 'Guest' and a number this device keeps.
let guest = '';
function guestName() {
  if (guest) return guest;
  let n = lsGet('guest');
  if (!Number.isInteger(n) || n < 10000 || n > 99999) {
    n = 10000 + Math.floor(Math.random() * 90000);
    lsSet('guest', n);
  }
  guest = 'Guest ' + n;
  return guest;
}
// On localhost, where nobody can sign in: ?user=Name plays as a signed-in player of that name.
const testUser = () => {
  if (host() || typeof location === 'undefined' || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return '';
  return (new URLSearchParams(location.search).get('user') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
};
const viewerOf = (v) => {
  const t = testUser();
  if (t) return { id: 'test', username: t, signedIn: true, name: t };
  const username = v?.username || '';
  return { id: v?.id || '', username, signedIn: !!v?.signedIn, name: username || guestName() };
};

// On localhost with ?user=Name the shared world is world.js itself, run over this browser's storage (dev/localworld.js):
// two windows of two names can make a squad. Never in the published page.
const localWorld = () => !host() && !!testUser();

export const MB = {
  // True when the page runs on mindblown.
  present() { return !!host(); },

  // The host's live rooms object, or null (offline play only).
  live() { const m = host(); return m && m.live && typeof m.live.match === 'function' ? m.live : null; },

  viewer() {
    return viewerOf(host()?.viewer);      // name: the username, or 'Guest 12345' for somebody not signed in
  },
  onViewer(fn) {
    const v = host()?.viewer;
    if (v && typeof v.onchange === 'function') { try { return v.onchange((w) => fn(viewerOf(w))); } catch { /* fall through */ } }
    fn(MB.viewer());
    return () => {};
  },

  // A run is one stay in a match: from the first drop into the body until the match is left or its round ends.
  runStart() {
    if (runOn) return;
    runOn = true; runPaused = false;
    try { host()?.run?.start?.(); } catch { /* host's problem */ }
  },
  runEnd(props) {
    if (!runOn) return;
    runOn = false; runPaused = false;
    try { host()?.run?.end?.(props || {}); } catch { /* */ }
  },
  runPause() {
    if (!runOn || runPaused) return;
    runPaused = true;
    try { host()?.run?.pause?.(); } catch { /* */ }
  },
  runResume() {
    if (!runOn || !runPaused) return;
    runPaused = false;
    try { host()?.run?.resume?.(); } catch { /* */ }
  },

  // True while the page moves with nobody steering (the surveillance cameras, a lobby).
  busy(on) { try { host()?.busy?.(!!on); } catch { /* */ } },

  // The visitor's own sound switch.
  soundOn() { const s = host()?.sound; return s ? s.on !== false : true; },
  setSound(on) { try { host()?.sound?.set?.(!!on); } catch { /* */ } },
  onSound(fn) {
    const s = host()?.sound;
    if (s && typeof s.onchange === 'function') { try { return s.onchange((on) => fn(on !== false)); } catch { /* */ } }
    return () => {};
  },

  // Private saves. load() answers the stored value or null; it never rejects. On mindblown a failed read is tried
  // again; if it still fails, the key is marked unread and nothing is written to it until a later read succeeds, so a
  // slow first load (often right after an update) can never write a fresh start over somebody's progress.
  load(key) {
    if (loads.has(key)) return loads.get(key);
    const m = host();
    const p = (m && typeof m.load === 'function')
      ? (async () => {
        for (let i = 0; i < 2; i++) {
          try { return await readHost(m, key); } catch { if (i < 1) await new Promise((r) => setTimeout(r, 700)); }
        }
        unread.add(key);
        return null;
      })()
      : Promise.resolve(lsGet(key));
    loads.set(key, p);
    return p;
  },
  // Debounced: the last value within a second is the one written. Never rejects.
  save(key, value) {
    const prev = saving.get(key);
    if (prev) clearTimeout(prev.timer);
    const entry = { value, timer: 0 };
    entry.timer = setTimeout(() => { saving.delete(key); writeNow(key, entry.value); }, 1000);
    saving.set(key, entry);
  },

  // The maker's values: tune.json through the host, or the file itself when the host is absent.
  async tune() {
    const m = host();
    try {
      if (m && typeof m.tune === 'function') return (await m.tune()) || {};
    } catch { /* fall back to the file */ }
    try {
      const f = await (await fetch('tune.json')).json();
      return Object.fromEntries(Object.entries(f).map(([k, e]) => [k, e.value]));
    } catch { return {}; }
  },
  onTune(fn) { try { return host()?.tune?.on?.(fn) || (() => {}); } catch { return () => {}; } },

  // A result made in the browser (offline play). Online rounds write their own boards from rules.js.
  // Resolves when the host has it (true) or not (false); never rejects.
  submitScore(metric, value, label) {
    try {
      const p = host()?.leaderboard?.submit?.(metric, value, label ? { label } : undefined);
      if (p && typeof p.then === 'function') return p.then(() => true, () => false);
    } catch { /* */ }
    return Promise.resolve(false);
  },
  async top(metric, limit) {
    try { return (await host()?.leaderboard?.top?.(metric, { limit: limit || 10 })) || []; } catch { return []; }
  },

  // One signal (sdk.md "event"). A host object that is there before its event() (an early stub) keeps the signal
  // in its own `events` queue, which the host replays when it arrives (sdk.md "events").
  event(name, props) {
    const m = host();
    try {
      if (m && typeof m.event === 'function') m.event(name, props);
      else if (m && Array.isArray(m.events)) m.events.push(props ? [name, props] : [name]);
    } catch { /* */ }
  },
  // Up to five of those events are what the maker's numbers are drawn from: declared once, at load.
  measure(list) { try { host()?.measure?.(list); } catch { /* */ } },

  // Mindytown, the town of mindblown: its files early (this also tells the host that this game is a place of its town,
  // so the host draws no Back button of its own), and the trip there. go() answers false where there is no host.
  prefetchTown() { try { host()?.prefetch?.('mindytown'); } catch { /* the trip still works, only slower */ } },
  goTown() {
    const m = host();
    if (!m || typeof m.go !== 'function') return false;
    try { m.go('mindytown', {}); return true; } catch { return false; }
  },

  // ---- boards, match history, creations, notices, items, travel. Each rejects with { reason } where the screens
  // ---- say why; off the host the reason is NO_HOST.
  // A board's top rows and the caller's own row: { rows: [{ username, profile_url, value, rank, at, mine }], mine }.
  async board(metric, limit) {
    const l = host()?.leaderboard;
    if (!l || typeof l.top !== 'function') throw reasoned('NO_HOST');
    const mine = typeof l.mine === 'function' ? Promise.resolve().then(() => l.mine(metric)).catch(() => null) : null;
    const rows = await l.top(metric, { limit: limit || 10 });
    return { rows: Array.isArray(rows) ? rows : [], mine: (await mine) || null };
  },
  // This account's recorded online matches, newest first: { items, nextCursor }.
  async matches(limit, cursor) {
    const m = host()?.matches;
    if (!m || typeof m.list !== 'function') throw reasoned('NO_HOST');
    const r = await m.list(cursor ? { limit: limit || 20, cursor } : { limit: limit || 20 });
    return { items: Array.isArray(r?.items) ? r.items : [], nextCursor: r && typeof r.nextCursor === 'string' ? r.nextCursor : null };
  },
  // Creations: public, immutable JSON documents of this page. publish(request) -> { id, ... }; creation(id) -> the document.
  async publish(request) {
    const c = host()?.creations;
    if (!c || typeof c.publish !== 'function') throw reasoned('NO_HOST');
    return c.publish(request);
  },
  async creation(id) {
    const c = host()?.creations;
    if (!c || typeof c.get !== 'function') throw reasoned('NO_HOST');
    return c.get(id);
  },
  // Notices on the person's phone. Only ever called from their own press.
  async pushEnable() {
    const p = host()?.push;
    if (!p || typeof p.enable !== 'function') throw reasoned('NO_HOST');
    return p.enable();
  },
  // The person's item in one of this page's slots (slots.json), or null. Never rejects.
  async item(slot) {
    try { const i = host()?.items; return i && typeof i.get === 'function' ? (await i.get(slot)) || null : null; } catch { return null; }
  },
  // The host's own picker over the page for a slot (slots.json): { picked } or { cancelled }; null off the host.
  async pickItem(slot) {
    try { const i = host()?.items; return i && typeof i.pick === 'function' ? (await i.pick(slot)) || null : null; } catch { return null; }
  },
  get canPick() { const i = host()?.items; return !!(i && typeof i.pick === 'function'); },
  // The page the person came from (its slug), or ''; go() opens a page outside this frame.
  arrivalFrom() { const a = host()?.arrival; return a && typeof a.from === 'string' ? a.from : ''; },
  go(slug, params) {
    const m = host();
    try { if (m && typeof m.go === 'function') { m.go(slug, params); return true; } } catch { /* */ }
    return false;
  },

  // The address to hand a person. Never location.href: the page runs in a frame.
  shareUrl(extra) {
    try { const u = host()?.shareUrl?.(extra); if (u) return u; } catch { /* */ }
    try {
      const u = new URL(location.href);
      for (const [k, v] of Object.entries(extra || {})) { if (v === null) u.searchParams.delete(k); else u.searchParams.set(k, v); }
      return u.toString();
    } catch { return ''; }
  },
  // Public address parameters as the host read them (or the page's own query when the host is absent).
  arrivalParams() {
    const p = host()?.arrival?.params;
    if (p && typeof p === 'object') return p;
    try { return Object.fromEntries(new URLSearchParams(location.search)); } catch { return {}; }
  },

  // Tell the host where people's names are drawn this frame, so a recorded view can black them out.
  maskNames(fn) { try { host()?.recording?.mask?.(fn); } catch { /* */ } },

  // The host's invitation card for a room. Resolves to how many invitations went out.
  async invite(roomName) {
    try { const r = await host()?.room?.invite?.(roomName); return r && typeof r.sent === 'number' ? r.sent : 0; } catch { return 0; }
  },

  // The page's shared world (world.js at the page root runs it). Resolves to world.js's answer; rejects with
  // { reason } (ACCOUNT_REQUIRED for a visitor who is not signed in, NO_WORLD off the host, ...).
  async world(input) {
    const w = host()?.world;
    if (localWorld()) return (await import('../../dev/' + 'localworld.js')).act(input, testUser());
    if (!w || typeof w.act !== 'function') throw Object.assign(new Error('NO_WORLD'), { reason: 'NO_WORLD' });
    const r = await w.act(input);
    return r && r.answer !== undefined ? r.answer : null;
  },
  hasWorld() { const w = host()?.world; if (localWorld()) return true; return !!(w && typeof w.act === 'function'); },

  build() { const b = host()?.build; return typeof b === 'string' ? b.slice(0, 8) : ''; },

  diagnostics(fn) { try { return host()?.diagnostics?.(fn) || (() => {}); } catch { return () => {}; } },
};

// ---- a save never replaces progress with less ----------------------------------------------------------------------
// When the stored value is not the one this page read (another tab, a sign-in, a read that failed), the stored value
// becomes a floor: every later write of the key is merged with it, the larger number and the union of lists, so what a
// player earned anywhere stays. Settings are choices, not progress: ours wins there.
const unread = new Set();
const floors = new Map();
const CHOICES = new Set(['settings']);
const CONFLICT = new Set(['REVISION_CONFLICT', 'AUTH_CHANGED', 'LOAD_FIRST']);

async function readHost(m, key) {
  const r = await m.load(key);
  return r && r.value !== undefined ? r.value : null;
}
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
function keepMore(stored, ours, depth = 0) {
  if (depth > 32) return ours;
  if (ours === undefined || ours === null) return stored;
  if (stored === undefined || stored === null) return ours;
  if (typeof stored === 'number' && typeof ours === 'number') return Math.max(stored, ours);
  if (Array.isArray(stored) && Array.isArray(ours)) {
    if (stored.every((x) => typeof x !== 'object') && ours.every((x) => typeof x !== 'object')) return [...new Set([...stored, ...ours])];
    return ours.length >= stored.length ? ours : stored;
  }
  if (isObj(stored) && isObj(ours)) {
    const out = Object.assign({}, stored);
    for (const k of Object.keys(ours)) out[k] = keepMore(stored[k], ours[k], depth + 1);
    return out;
  }
  return ours;
}
// after a merge, this page's own later changes are carried onto it: a number moves by what it moved here since the
// merge (coins spent go down, points earned go up), lists keep both, anything else is ours
function carry(floor, base, now, depth = 0) {
  if (depth > 32) return now === undefined ? floor : now;
  if (typeof floor === 'number' && typeof base === 'number' && typeof now === 'number') return floor + (now - base);
  if (Array.isArray(floor) && Array.isArray(now)) return keepMore(floor, now);
  if (isObj(floor) && isObj(now)) {
    const out = Object.assign({}, floor);
    for (const k of Object.keys(now)) out[k] = carry(floor[k], isObj(base) ? base[k] : undefined, now[k], depth + 1);
    return out;
  }
  return now === undefined ? floor : now;
}
// floors: key -> { merged, base }: the merged value written, and this page's own value at that moment
function withFloor(key, value) {
  const f = floors.get(key);
  if (CHOICES.has(key) || !f) return value;
  try { return f.base === undefined ? keepMore(f.merged, value) : carry(f.merged, f.base, value); } catch { return f.merged; }
}
function setFloor(key, stored, value) {
  if (CHOICES.has(key) || stored === null) return;
  const merged = withFloor(key, value), m = keepMore(stored, merged);
  floors.set(key, { merged: m, base: JSON.parse(JSON.stringify(value)) });
}

async function writeNow(key, value) {
  const m = host();
  if (!m || typeof m.save !== 'function') { lsSet(key, value); return; }
  if (unread.has(key)) {                // our first read failed: read now; until it works, write nothing
    try {
      const stored = await readHost(m, key);
      unread.delete(key); loads.set(key, Promise.resolve(stored));
      setFloor(key, stored, value);
    } catch { return; }                 // the value stays in memory; the next save tries again
  }
  try {
    await MB.load(key);                 // the host refuses a save of a key this page never loaded
    await m.save(key, withFloor(key, value));
  } catch (err) {
    if (!CONFLICT.has(err && err.reason)) return;
    try {                               // somebody else wrote it, or the account changed: read again and keep the more
      const stored = await readHost(m, key);
      loads.set(key, Promise.resolve(stored));
      setFloor(key, stored, value);
      await m.save(key, withFloor(key, value));
    } catch { /* give up quietly: the value stays in memory */ }
  }
}

// Fake DOM + virtual clock + in-memory ONVO room. Enough to mount the untouched main.js many times in one process.
import { register } from 'node:module';
register('./hooks.mjs', import.meta.url);
const realNow = performance.now.bind(performance);
export const clock = { ms: 1000, wall: 1766600000000, timers: [] };
Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => clock.ms, realNow, mark() {}, measure() {} } });
Date.now = () => clock.wall + Math.round(clock.ms);
let tid = 1;
globalThis.setTimeout = (fn, ms = 0, ...a) => { const id = tid++; clock.timers.push({ id, at: clock.ms + ms, fn, a }); return id; };
globalThis.clearTimeout = (id) => { clock.timers = clock.timers.filter((t) => t.id !== id); };
export function runTimers() {
  const due = clock.timers.filter((t) => t.at <= clock.ms);
  clock.timers = clock.timers.filter((t) => t.at > clock.ms);
  for (const t of due) t.fn(...t.a);
}
const ctx2d = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}, set: (t, k, v) => ((t[k] = v), true) });
class Node {
  constructor(tag = 'div', doc) { this.tagName = tag; this.doc = doc; this.children = []; this.dataset = {}; this.attrs = {}; this.hidden = false; this._l = {}; this.textContent = ''; this.scrollTop = 0; this.width = 300; this.height = 150;
    const cls = new Set(); this.classList = { add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, on) => (on ?? !cls.has(c)) ? (cls.add(c), true) : (cls.delete(c), false), contains: (c) => cls.has(c) };
    this.style = { setProperty(k, v) { this[k] = v; }, getPropertyValue(k) { return this[k] ?? ''; } }; }
  set innerHTML(v) { this._html = v; for (const m of String(v).matchAll(/<[a-z]+ [^>]*id="(\w+)"[^>]*>/g)) if (/\shidden[\s>]/.test(m[0])) this.doc.document.getElementById(m[1]).hidden = true; } get innerHTML() { return this._html ?? ''; }
  getContext() { return (this._ctx ??= ctx2d()); }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; }
  append(...n) { this.children.push(...n); } appendChild(n) { this.children.push(n); return n; } remove() { this.removed = true; }
  addEventListener(t, f) { (this._l[t] ??= []).push(f); } removeEventListener() {}
  querySelector(q) { return (this._q ??= {})[q] ??= new Node('i', this.doc); } querySelectorAll() { return []; }
  closest(q) { return q === '.mobile' && this.doc.mobile ? this : null; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }; }
  setPointerCapture() {} releasePointerCapture() {} getAnimations() { return []; } requestPointerLock() { return Promise.resolve(); } focus() {} blur() {}
}
export class Page {
  constructor({ mobile = false } = {}) {
    this.mobile = mobile; this.ids = {}; this.win = {}; this.raf = null;
    const page = this;
    this.document = { mobile, head: new Node('head', page), body: new Node('body', page), pointerLockElement: null, hidden: false, documentElement: new Node('html', page),
      createElement: (t) => new Node(t, page), createElementNS: (_, t) => new Node(t, page), getElementById: (id) => (page.ids[id] ??= new Node(id, page)),
      querySelector: (q) => (page.ids['q:' + q] ??= new Node('q', page)), querySelectorAll: (q) => page.list(q), addEventListener: (t, f) => (page.win['d:' + t] ??= []).push(f), exitPointerLock() {}, removeEventListener() {} };
  }
  list(q) { const keys = q === '[data-travel]' ? ['fire','frost','storm','parked','cars','splash','pets','jumps','rings','range','chimes','chests','spring','fish','shrine','duck'] : q === '[data-type]' ? ['0','1','2','3'] : [];
    return (this.lists ??= {})[q] ??= keys.map((k) => { const n = new Node('button', this); n.dataset[q === '[data-travel]' ? 'travel' : 'type'] = k; return n; }); }
  travel(key) { this.use(); this.list('[data-travel]').find((n) => n.dataset.travel === key).onclick(); }
  press(id) { this.use(); this.document.getElementById(id).onpointerdown({ button: 0, pointerId: 1, preventDefault() {} }); }
  use() { globalThis.document = this.document; globalThis.addEventListener = (t, f) => (this.win[t] ??= []).push(f); globalThis.requestAnimationFrame = (f) => { this.raf = f; return 1; }; }
  key(type, code) { this.use(); for (const f of this.win[type] ?? []) f({ code, preventDefault() {}, repeat: false }); }
  frame() { this.use(); const f = this.raf; this.raf = null; f?.(clock.ms); }
}
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { maxTouchPoints: 0, userActivation: null } });

const hex = (n) => (n.toString(16) + 'abcdef0123456789abcd').padStart(20, '0').slice(0, 20);
export class Room {
  constructor({ rates = { playerHz: 15, roomHz: 120, playerEvents: 20, roomEvents: 160 }, latency = 60, online = true, data = null } = {}) {
    Object.assign(this, { rates, latency, online, data, version: 1, clients: [], wire: [], errors: [] });
    this.tx = { sync: 0, syncBytes: 0, event: 0, eventBytes: 0, eventDropped: 0, save: 0, saveBytes: 0, saveMax: 0, saveFail: 0 };
  }
  async add(page) {
    const c = { id: hex(this.clients.length + 1), page, tx: { sync: 0, syncBytes: 0, event: 0, eventBytes: 0, dropped: 0 }, credits: 1, last: clock.ms, evt: 2 };
    this.clients.push(c);
    c.view = this.view(c);
    const room = this;
    c.game = {
      get snapshot() { return c.view; }, get players() { return []; }, get player() { return {}; }, storage: {}, openRoom() {},
      sync(name, data) {
        const s = JSON.stringify({ name, data }); c.tx.sync++; c.tx.syncBytes += s.length; room.tx.sync++; room.tx.syncBytes += s.length;
        room.deliver(c, (o) => o.h.sync?.(c.id, name, JSON.parse(s).data)); return true;
      },
      async emit(data, to) {
        const s = JSON.stringify(data); if (s.length > 8192) throw Error('too_large');
        if (c.evt < 1) { c.tx.dropped++; room.tx.eventDropped++; throw Error('rate_limited'); }
        c.evt--; c.tx.event++; c.tx.eventBytes += s.length; room.tx.event++; room.tx.eventBytes += s.length;
        room.deliver(c, (o) => o.h.event?.(c.id, JSON.parse(s)), to); await room.delay();
      },
      async save(data) {
        const s = JSON.stringify(data); room.tx.save++; room.tx.saveBytes += s.length; room.tx.saveMax = Math.max(room.tx.saveMax, s.length);
        if (Buffer.byteLength(s) > 8192) { room.tx.saveFail++; throw Error('too_large'); }
        if (room.online) { if (c.evt < 1) { room.tx.saveFail++; await room.delay(); throw Error('rate_limited'); } c.evt--; }
        await room.delay(); room.data = JSON.parse(s); room.version++; room.push();
      },
    };
    for (const o of this.clients) if (o !== c && o.h) this.swap(o);
    page.use(); c.h = this.mount(page.document.body, c.game); this.swap(c);
    return c;
  }
  view(c) { const ids = this.clients.map((x) => x.id); return Object.freeze({ session: this.online ? 'room' : 'solo', connection: this.online ? 'connected' : 'solo', online: this.online, connected: true, self: c.id, host: ids[0], players: ids, seats: ids, data: this.data, version: this.version, rates: this.rates }); }
  swap(c) { const old = c.view; c.view = this.view(c); c.page.use(); c.h.change?.(old); }
  push() { for (const c of this.clients) if (c.h) this.swap(c); }
  delay() { return new Promise((r) => this.wire.push({ at: clock.ms + this.latency, run: r })); }
  deliver(from, fn, to) { for (const o of this.clients) if (o !== from && (!to || o.id === to)) this.wire.push({ at: clock.ms + this.latency, run: () => { o.page.use(); try { fn(o); } catch (e) { this.errors.push(e); } } }); }
  async tick(dt) {
    clock.ms += dt * 1000;
    for (const c of this.clients) c.evt = Math.min(2, c.evt + dt * this.rates.playerEvents);
    runTimers();
    const due = this.wire.filter((w) => w.at <= clock.ms); this.wire = this.wire.filter((w) => w.at > clock.ms);
    for (const w of due) w.run();
    for (let i = 0; i < 6; i++) await null;
    for (const c of this.clients) c.page.frame();
    for (let i = 0; i < 6; i++) await null;
  }
}
export async function load() {
  new Page().use();
  const t = realNow();
  const { mount } = await import('/home/games/online/games/mosslight/mosslight/main.js');
  Room.prototype.mount = mount;
  const { stats } = await import('./three-stub.mjs');
  return { mount, stats, importMs: realNow() - t, realNow };
}

// Plays the upload folder in a copy of ONVO's locked frame, on this computer only.
// Run from the repository folder: node games/ants-of-empire/onvo/try.mjs
// Then open http://127.0.0.1:4321 and, for a second player, http://127.0.0.1:4321/?who=2
//
// The copy does what the real frame did on 25 December 2026: the whole game becomes one
// page without an origin, every file gets an address in memory, and only some kinds of
// addresses are translated. The room follows ONVO's documents (pretend.mjs). The real one
// may still differ, so a private preview on ONVO is needed as well.
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pack, upload } from './pack.mjs';
import { PretendRoom } from './pretend.mjs';

const RULES =
  "default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: data:; style-src 'unsafe-inline' blob: data:; connect-src blob: data:; img-src blob: data:; font-src blob: data:; media-src blob: data:; worker-src blob:";

// Runs first inside the frame and then writes the game's page.
function inside({ files, html, late }) {
  const types = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' },
    made = {},
    nameOf = (path, from = '') => new URL(path, 'http://x/' + from).pathname.slice(1),
    make = (name, body) => (made[name] = URL.createObjectURL(new Blob([body], { type: types[name.split('.').pop()] ?? 'application/octet-stream' }))),
    real = (path, from) => (typeof path === 'string' && !/^[a-z]+:/i.test(path) && made[nameOf(path, from)]) || path,
    data = Object.entries(files).map(([name, text]) => [name, Uint8Array.from(atob(text), (c) => c.charCodeAt(0))]),
    text = (body) => new TextDecoder().decode(body),
    imports = {};
  for (const [name, body] of data) /\.(css|js)$/.test(name) || make(name, body);
  for (const [name, body] of data) name.endsWith('.css') && make(name, text(body).replace(/url\((["']?)(?!data:|#)([^"')]+)\1\)/g, (all, q, path) => `url(${real(path, name)})`));
  // `import … from './x.js'` is translated, `import('./x.js')` is not.
  for (const [name, body] of data)
    if (name.endsWith('.js'))
      imports['game:' + name] = make(name, text(body).replace(/(\bfrom\s*|\bimport\s*)(["'])(\.[^"']+)\2/g, (all, word, q, path) => `${word}"game:${nameOf(path, name)}"`));
  const fetched = window.fetch,
    opened = XMLHttpRequest.prototype.open;
  window.fetch = (path, ...more) => fetched(real(path), ...more);
  XMLHttpRequest.prototype.open = function (method, path, ...more) {
    return opened.call(this, method, real(path), ...more);
  };
  for (const type of [HTMLImageElement, HTMLMediaElement, HTMLSourceElement, HTMLScriptElement]) {
    const src = Object.getOwnPropertyDescriptor(type.prototype, 'src');
    Object.defineProperty(type.prototype, 'src', { ...src, set(path) { src.set.call(this, real(path)); } });
  }

  // What the game gets as window.onvo. The page around this one does the work.
  const waiting = new Map(),
    listeners = { connection: [], people: [] };
  let last = 0,
    handlers = {},
    view,
    people = [];
  const call = (action, ...args) =>
    new Promise((ok, no) => {
      (waiting.set(++last, { ok, no }), parent.postMessage({ call: last, action, args }, '*'));
    });
  const storage = { mode: 'device' };
  for (const action of ['list', 'get', 'set', 'delete']) storage[action] = (...args) => call(action, ...args);
  const onvo = {
    storage,
    get snapshot() { return view; },
    get players() { return people; },
    get player() { return people.find((p) => p.id === view.self); },
    openRoom: () => void call('openRoom'),
    emit: (body, to) => call('emit', body, to),
    save: (state) => call('save', state),
    roomData: (name) => ({ get: (key) => call('roomGet', name, key), set: (key, value, revision) => call('roomSet', name, key, value, revision) }),
    onConnectionChanged: (f) => (listeners.connection.push(f), () => {}),
    onPlayersChanged: (f) => (listeners.people.push(f), () => {}),
  };
  const give = () => {
    window.onvo = onvo;
    dispatchEvent(new CustomEvent('onvo:ready', { detail: onvo }));
    handlers = window.OnvoGame?.mount?.(document.body, onvo) ?? {};
    parent.postMessage({ mounted: true }, '*');
  };
  addEventListener('message', ({ data: m }) => {
    if (m?.answer) {
      const w = waiting.get(m.answer);
      waiting.delete(m.answer);
      m.error ? w?.no(Object.assign(Error(m.error.code), m.error)) : w?.ok(m.value);
    } else if (m?.push === 'view') {
      const old = view;
      ({ view, people } = m);
      if (!old) return void (late === null || setTimeout(give, late));
      if (!window.onvo) return;
      handlers.change?.(old);
      if (old.connection !== view.connection || old.host !== view.host || old.hostReturnAt !== view.hostReturnAt) for (const f of listeners.connection) f(view);
      if (String(old.players) !== String(view.players) || String(old.seats) !== String(view.seats)) for (const f of listeners.people) f(people);
    } else if (m?.push === 'event') handlers.event?.(...m.args);
    else if (m?.push === 'viewport') handlers.viewport?.(m.view);
    else if (m?.push === 'sound') handlers.sound?.(m.enabled);
  });
  parent.postMessage({ hello: true }, '*');

  document.write(
    html
      .replace(/\b(src|href|poster)="([^"]+)"/g, (all, name, path) => `${name}="${real(path)}"`)
      .replace('<head>', `<head><script type="importmap">${JSON.stringify({ imports })}<\/script>`),
  );
}

// Runs in the page around the frame and plays the part of ONVO's own page.
function outside() {
  const who = new URLSearchParams(location.search).get('who') ?? '1',
    KEY = 'pretend-onvo-' + who,
    size = (v) => new TextEncoder().encode(JSON.stringify(v)).length,
    depth = (v) => (v && typeof v === 'object' ? 1 + Math.max(0, ...Object.values(v).map(depth)) : 0),
    frame = document.querySelector('iframe');
  window.docs = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  window.calls = [];
  window.fail = []; // error codes for the next calls. "lost" saves and then says timeout
  window.delay = 40;
  const act = {
    list: () => Object.entries(docs).map(([key, { value, ...rest }]) => ({ key, ...rest })),
    get: (key) => (docs[key] ? { key, ...docs[key] } : null),
    set(key, value, revision) {
      if (!/^[A-Za-z0-9][\w.-]{0,63}$/.test(key) || value === undefined || revision === undefined) throw 'validation_failed';
      if (size(value) > 131072 || depth(value) > 32) throw 'validation_failed';
      if ((docs[key]?.revision ?? null) !== revision) throw 'conflict';
      const others = Object.entries(docs).reduce((n, [k, d]) => n + (k === key ? 0 : d.bytes), 0);
      if (others + size(value) > 262144) throw 'quota_exceeded';
      docs[key] = { value, bytes: size(value), revision: crypto.randomUUID(), updated_at: new Date().toISOString() };
      localStorage.setItem(KEY, JSON.stringify(docs));
      const { value: _, ...rest } = docs[key];
      return { key, ...rest };
    },
    delete(key, revision) {
      if (docs[key]?.revision !== revision) throw 'conflict';
      (delete docs[key], localStorage.setItem(KEY, JSON.stringify(docs)));
    },
  };
  const tell = (m) => frame.contentWindow.postMessage(m, '*');
  let open = 0;
  async function saved({ call, action, args }) {
    const now = performance.now(),
      entry = { action, key: args[0], at: now },
      answer = {};
    (calls.push(entry), open++);
    try {
      if (open > 4 || calls.filter((c) => c.at > now - 1000).length > 12) throw 'rate_limited';
      const bad = fail.shift();
      if (bad && bad !== 'lost') throw bad;
      answer.value = act[action](...args);
      if (bad) throw 'timeout';
      if (action === 'set') entry.bytes = answer.value.bytes;
    } catch (error) {
      ((entry.error = String(error)), (answer.error = { code: String(error) }), delete answer.value);
    }
    (await new Promise((ok) => setTimeout(ok, delay)), open--);
    tell({ answer: call, ...answer });
  }
  // The room is in the program that serves this page. Messages stay in their order.
  let line = [],
    busy = false,
    view;
  window.send = async (m) => {
    line.push(m);
    if (busy) return;
    busy = true;
    while (line.length) await fetch('/act?who=' + who, { method: 'POST', body: JSON.stringify(line.splice(0)) });
    busy = false;
  };
  // ONVO's bar can float above the game, and ONVO has a sound switch of its own.
  const bar = document.querySelector('header'),
    mine = { float: false, quiet: false };
  function settings() {
    bar.style.cssText = mine.float ? 'position:fixed;inset:0 0 auto;background:#111c' : '';
    tell({ push: 'viewport', view: { width: frame.clientWidth, height: frame.clientHeight, insets: { top: mine.float ? bar.offsetHeight + 8 : 0, right: 0, bottom: 0, left: 0 } } });
    tell({ push: 'sound', enabled: !mine.quiet });
  }
  addEventListener('message', ({ data: m }) => {
    if (m?.hello) view && tell(view);
    else if (m?.mounted) settings();
    else if (act[m?.action]) saved(m);
    else if (m?.call) send(m);
  });
  new EventSource('/feed?who=' + who).onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.push === 'view') {
      view = m;
      const v = m.view;
      document.querySelector('span').textContent = v.connection === 'solo' ? 'alone' : v.connection + ' · ' + v.players.length + ' here' + (v.host === v.self ? ' · host' : '');
    }
    tell(m);
  };
  bar.onclick = ({ target: { value } }) => {
    if (value in mine) ((mine[value] = !mine[value]), settings());
    else value && send({ action: value, args: [] });
  };
  fetch('/game').then(async (r) => (frame.srcdoc = await r.text()));
}

const page = `<!doctype html><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pretend ONVO</title>
<style>html,body{margin:0;height:100%;background:#111;color:#ccc;font:14px system-ui}body{display:flex;flex-direction:column}header{padding:8px 14px}iframe{flex:1;border:0}</style>
<header>Pretend ONVO: <span></span> <button value="openRoom">Enter the room</button> <button value="leave">Leave</button> <button value="drop">Lose connection 5 s</button> <button value="float">Floating bar</button> <button value="quiet">Sound</button></header>
<iframe sandbox="allow-scripts" allow="autoplay"></iframe><script>(${outside})()</script>`;

// The game as ONVO hands it to the frame: one long page with every file inside.
async function whole(late, change) {
  const files = {};
  let html;
  for (const f of await readdir(upload, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const name = relative(upload, join(f.parentPath, f.name)).split(sep).join('/'),
      body = change(name, await readFile(join(upload, name)));
    if (name === 'index.html') html = body.toString();
    else files[name] = Buffer.from(body).toString('base64');
  }
  const all = JSON.stringify({ files, html, late: Number.isFinite(late) ? late : null }).replace(/</g, '\\u003c');
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="${RULES}"><script>(${inside})(${all})</script>`;
}

// late: how long ONVO takes to appear, Infinity for never. change: edits a file on its way.
// ping: the time in ms that a message needs to ONVO and from there.
export async function frame({ late = 0, port = 0, change = (name, body) => body, ping = 45 } = {}) {
  const game = await whole(late, change),
    people = new Map(); // who → { push, seat, onvo }
  let room;
  const meeting = () =>
    room && !room.closed ? room : (room = new PretendRoom({ now: () => performance.now(), after: (ms, run) => setTimeout(run, ms), delay: () => ping + Math.random() * ping }));
  const solo = { session: 'solo', roomId: null, connection: 'solo', self: 'me', host: 'me', players: ['me'], seats: ['me'], owners: {}, data: null, version: 0, rates: { playerEvents: 20 } };
  const show = (p) => p.push({ push: 'view', view: p.onvo?.snapshot ?? solo, people: p.onvo?.players ?? [] });
  const handlers = (p) => ({ event: (...args) => p.push({ push: 'event', args }), change: () => show(p) });
  const inRoom = (p) => p.seat && room?.members.has(p.seat);
  const act = {
    openRoom(p, who) {
      if (inRoom(p)) return;
      ((p.onvo = meeting().join({ owner: 'owner-' + who, name: 'Player ' + who, handlers: handlers(p) })), (p.seat = p.onvo.snapshot.self), show(p));
    },
    leave: (p) => void (inRoom(p) && room.leave(p.seat)),
    drop: (p) => void (inRoom(p) && (room.drop(p.seat), setTimeout(() => inRoom(p) && room.back(p.seat), 5000))),
    emit: (p, who, body, to) => p.onvo.emit(body, to ?? undefined),
    save: (p, who, state) => p.onvo.save(state),
    roomGet: (p, who, name, key) => p.onvo.roomData(name).get(key),
    roomSet: (p, who, name, key, value, revision) => p.onvo.roomData(name).set(key, value, revision),
  };
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'),
      who = url.searchParams.get('who') ?? '1',
      html = { 'content-type': 'text/html; charset=utf-8' };
    if (url.pathname === '/') return res.writeHead(200, html).end(page);
    if (url.pathname === '/game') return res.writeHead(200, html).end(game);
    if (url.pathname === '/feed') {
      const p = people.get(who) ?? {};
      people.set(who, p);
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      const push = (p.push = (m) => res.write(`data: ${JSON.stringify(m)}\n\n`));
      // The page was loaded again while its seat was still kept.
      if (inRoom(p)) p.onvo = room.reload(p.seat, { handlers: handlers(p) });
      show(p);
      return void req.on('close', () => p.push === push && ((p.push = () => {}), inRoom(p) && room.drop(p.seat)));
    }
    if (url.pathname !== '/act') return res.writeHead(404).end();
    let text = '';
    for await (const part of req) text += part;
    res.writeHead(204).end();
    const p = people.get(who);
    for (const { call, action, args } of JSON.parse(text))
      (async () => act[action](p, who, ...args))().then(
        (value) => p.push({ answer: call, value }),
        (e) => p.push({ answer: call, error: { code: e.code ?? String(e), retryAfterMs: e.retryAfterMs } }),
      );
  });
  await new Promise((ok, no) => server.once('error', no).listen(port, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + server.address().port, get room() { return meeting(); }, close: () => (server.close(), server.closeAllConnections()) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { problems } = await pack();
  if (problems.length) throw Error(problems.join('\n'));
  const { url } = await frame({ port: 4321 });
  console.log(`Open ${url} and, for a second player, ${url}/?who=2  (Ctrl+C to stop)`);
}

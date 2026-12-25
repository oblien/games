// The real thing: ONVO's player and room worker with N independent Chromium players in one room.
// const lab = await openLab({ game: 'rooftails', players: 3 }); await lab.host.shot('/tmp/a.png'); await lab.close();
import { fork } from 'node:child_process';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { acquire } from './slots.mjs';
import { drawGate, flags, setDraw, shot } from './browser.mjs';
import { findGame, requireOnvo } from './config.mjs';

const phone = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };
export const views = {
  desktop: { viewport: { width: 960, height: 540 } },
  wide: { viewport: { width: 1280, height: 720 } },
  phone,
  landscape: { ...phone, viewport: { width: 780, height: 390 } },
  small: { ...phone, viewport: { width: 320, height: 568 } },
};
const list = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name))
    .map((file) => ({ file, path: relative(dir, file).split('\\').join('/') }));

/** Files of a built game: dist/site/** for the html format, dist/game.js for the script format. */
export function builtFiles(dist) {
  const site = join(dist, 'site');
  if (existsSync(join(site, 'index.html'))) return list(site);
  if (existsSync(join(dist, 'game.js'))) return [{ path: 'game.js', file: join(dist, 'game.js') }];
  throw Error('Build the game first: node build.mjs in ' + dirname(dist));
}

class Player {
  constructor(page, context, index) {
    Object.assign(this, { page, context, index, errors: [], logs: [], closes: [], latency: 0, jitter: 0, cut: false, routes: new Set() });
  }
  /** The sandboxed game frame. */
  get frame() {
    return this.page.frames().find((f) => f.parentFrame() === this.page.mainFrame()) ?? this.page.mainFrame();
  }
  /** Run a function inside the game frame. */
  eval(fn, arg) {
    return this.frame.evaluate(fn, arg);
  }
  /** Poll a function inside the game frame until it returns something truthy, then return that value. */
  async until(fn, arg, { timeout = 15000, label = fn.toString().slice(0, 90) } = {}) {
    const end = Date.now() + timeout;
    let last;
    for (;;) {
      try {
        last = await this.eval(fn, arg);
        if (last) return last;
      } catch (e) {
        last = e.message;
      }
      if (Date.now() > end)
        throw Error('Player ' + this.index + ' timed out waiting for ' + label + ' (last: ' + JSON.stringify(last)?.slice(0, 200) + ')' + this.report());
      await new Promise((r) => setTimeout(r, 60));
    }
  }
  report() {
    return (this.errors.length ? '\n  page errors: ' + this.errors.slice(0, 5).join('\n  ') : '') + (this.closes.length ? '\n  sockets: ' + this.closes.join('; ') : '');
  }
  /** Game-frame screenshot with real drawing. Drawing is off otherwise to save CPU. */
  async shot(path, options = {}) {
    mkdirSync(dirname(path), { recursive: true });
    return shot(this.page, path, options);
  }
  draw(on) {
    return setDraw(this.page, on);
  }
  /** Draw calls and triangles of the last frame. Counted even while drawing is skipped. */
  stats() {
    return this.eval(() => ({ ...window.__qaStats.frame, tick: window.__qaTick }));
  }
  /** Average frames per second of the game loop over ms (drawing state as it is). */
  async fps(ms = 1500) {
    const a = await this.eval(() => [window.__qaTick, performance.now()]);
    await this.page.waitForTimeout(ms);
    const b = await this.eval(() => [window.__qaTick, performance.now()]);
    return ((b[0] - a[0]) * 1000) / (b[1] - a[1]);
  }
  async focusGame() {
    await this.page.evaluate(() => document.getElementById('game')?.focus());
  }
  async hold(key, ms = 300) {
    await this.page.keyboard.down(key);
    await this.page.waitForTimeout(ms);
    await this.page.keyboard.up(key);
  }
  /**
   * Press a button like a person: a real mouse click, or a real tap on touch views. Works while the button pulses,
   * where Playwright's own click() waits forever. Throws when it is missing, disabled or covered by something.
   * target: visible name of a button (text or regex), a CSS selector starting with . # or [, or a locator.
   */
  async click(target, { timeout = 10000 } = {}) {
    const f = this.frame;
    const locator =
      typeof target === 'string' && /^[.#[]/.test(target) ? f.locator(target) : typeof target === 'string' || target instanceof RegExp ? f.getByRole('button', { name: target }) : target;
    const end = Date.now() + timeout;
    let why;
    do {
      why = 'not on screen';
      for (const el of await locator.all().catch(() => [])) {
        // On a busy computer one answer of a drawing page can take seconds. That is not a missing button.
        const box = await el.boundingBox({ timeout: 6000 }).catch(() => 'slow');
        if (box === 'slow') why = 'the page did not answer within 6 s';
        if (!box?.width || !box.height) continue;
        const covered = await el
          .evaluate((node) => {
            if (node.disabled || node.getAttribute('aria-disabled') === 'true') return 'disabled';
            const r = node.getBoundingClientRect();
            const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return !top ? 'outside of the screen' : node.contains(top) ? '' : 'covered by ' + top.tagName + '.' + (top.getAttribute('class') || top.id);
          }, null, { timeout: 6000 })
          .catch(() => 'gone or too slow to answer');
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        const outer = covered || f === this.page.mainFrame() ? '' : await this.page.evaluate(([a, b]) => { const top = document.elementFromPoint(a, b); return top?.tagName === 'IFRAME' ? '' : 'covered by the ONVO bar or panel (' + (top?.id || top?.tagName) + ')'; }, [x, y]);
        why = covered || outer;
        if (why) continue;
        this.canTouch ??= await this.page.evaluate(() => navigator.maxTouchPoints > 0);
        if (this.canTouch) await this.page.touchscreen.tap(x, y);
        else await this.page.mouse.click(x, y);
        return;
      }
      await new Promise((r) => setTimeout(r, 120));
    } while (Date.now() < end);
    throw Error('Player ' + this.index + ' could not press ' + target + ': ' + why + this.report());
  }
  /** Multi-touch: await p.touch([{id:1,x,y}], 'start' | 'move' | 'end') in page pixels. */
  async touch(points, type = 'start') {
    this.cdp ??= await this.context.newCDPSession(this.page);
    const name = { start: 'touchStart', move: 'touchMove', end: 'touchEnd', cancel: 'touchCancel' }[type];
    await this.cdp.send('Input.dispatchTouchEvent', { type: name, touchPoints: type === 'end' || type === 'cancel' ? [] : points });
  }
  /** Close the socket abruptly. The SDK reconnects by itself within the grace period. */
  async drop() {
    this.dropped = true;
    for (const r of this.routes) r.close({ code: 3001, reason: 'test interruption' }).catch(() => {});
  }
  /** Leave through ONVO's own UI. */
  async leave() {
    this.dropped = true;
    await this.page.evaluate(() => document.getElementById('people').click());
    await this.page.locator('#leave').click({ timeout: 8000 });
  }
  /** ONVO's "Make host" button. The only way a room changes its host: a host who just leaves is waited for, then the room closes. */
  async makeHost(player) {
    const id = await player.eval(() => window.__net?.me?.id ?? null).catch(() => null);
    this.page.once('dialog', (d) => d.accept());
    await this.page.evaluate(() => document.getElementById('people').click());
    const buttons = this.page.locator('#members .person' + (id ? ':has([data-speaker="' + id + '"])' : '')).getByRole('button', { name: 'Make host' });
    await buttons.first().click({ timeout: 8000 });
    await this.page.keyboard.press('Escape');
  }
  /** Close the browser tab like a crashed player. */
  async crash() {
    await this.context.close();
  }
}

/**
 * @param {{game: string, variant?: string, players?: number, tier?: 'free'|'plus', view?: (string|object)[]|string, seconds?: number, room?: boolean,
 *   latency?: number, jitter?: number, rules?: string, draw?: boolean|'first'|(boolean|'first')[], label?: string, graceMs?: number}} options
 *   game: id under online/games or a folder. A second listing is its own id ('rooftails-village') or folder plus variant: 'village'. view: name per player, see `views`. room:false opens solo pages.
 *   draw: per player or one value for all. false (default): fastest, game logic and input work, shot() refuses.
 *     'first': shot() works and drawing is skipped between pictures. true: always drawing, slow, for watching motion.
 *   latency/jitter: extra one-way milliseconds on every socket message. rules: path of a trusted referee module.
 */
export async function openLab(options) {
  const { game, players = 2, tier = 'free', view = 'desktop', seconds = 100, room = true, latency = 0, jitter = 0, rules, draw, graceMs = 15000 } = options;
  const found = findGame(game, options.variant);
  const files = builtFiles(found.dist);
  const manifest = JSON.parse(readFileSync(found.manifest, 'utf8'));
  const repo = requireOnvo();
  const release = await acquire(options.label || 'lab ' + manifest.game);
  const require = createRequire(join(repo, 'package.json'));
  let child, browser, timer;
  let running = false; // Start-up is over, a lost room is news from here on.
  const all = [];
  const began = Date.now();
  const timings = {};
  const mark = (name) => (timings[name] = (Date.now() - began) / 1000);
  let closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    await Promise.race([browser?.close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
    if (child?.connected) child.send('close');
    const kill = setTimeout(() => child?.kill('SIGKILL'), 2500);
    kill.unref();
    release();
  }
  try {
    child = fork(fileURLToPath(new URL('./lab-server.mts', import.meta.url)), [], {
      execArgv: ['--import', pathToFileURL(require.resolve('tsx')).href],
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        ONVO_ROOM_RATES: process.env.ONVO_ROOM_RATES,
        LAB_CONFIG: JSON.stringify({ repo, manifest: found.manifest, files, tier, graceMs }),
        ...(rules ? { NODE_ENV: 'development', ONVO_LOCAL_WEB: '1', ONVO_LAB_RULES: JSON.stringify({ [manifest.game]: rules }) } : {}),
      },
      stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
    });
    const ready = await new Promise((resolve, reject) => {
      child.once('message', resolve);
      child.once('exit', (code) => reject(Error('Lab server stopped with code ' + code)));
      setTimeout(() => reject(Error('Lab server did not start')), 100000).unref();
    });
    mark('server');
    timer = setTimeout(() => {
      console.error('Lab time limit of ' + seconds + ' s reached, closing ' + manifest.game);
      close();
    }, seconds * 1000);
    timer.unref();
    browser = await chromium.launch({
      args: [
        ...flags,
        ...(ready.cdnPort ? ['--host-resolver-rules=MAP cdn.onvo.me 127.0.0.1:' + ready.cdnPort] : []),
      ],
    });
    const url = ready.origin + '/game/' + ready.game;

    // Drawing is opt-in per player: compiling a real 3D scene in software can take over ten seconds per page.
    const drawing = (i) => (Array.isArray(draw) ? draw[i] ?? draw.at(-1) : draw ?? false);
    async function addPlayer({ view: v = 'desktop', invite, solo = false, draw: d = drawing(all.length), latency: l = latency, jitter: j = jitter, expectInvite = true } = {}) {
      const context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'en-US', ...(typeof v === 'string' ? views[v] : v) });
      await context.addInitScript(drawGate, d);
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      const p = new Player(page, context, all.length);
      p.latency = l;
      p.jitter = j;
      all.push(p);
      page.on('pageerror', (e) => p.errors.push(String(e.stack || e.message).slice(0, 600)));
      page.on('console', (m) => {
        p.logs.push(m.type() + ': ' + m.text().slice(0, 400));
        // Sending while a test closes the socket logs this in Chromium. It only counts when no test dropped the player.
        if (p.dropped && /already in CLOSING or CLOSED state/.test(m.text())) return;
        if (m.type() === 'error' && !/favicon|GPU stall|Failed to load resource/.test(m.text())) p.errors.push('console: ' + m.text().slice(0, 400));
      });
      // Every socket message can be delayed, in order, to feel like a real connection.
      await page.routeWebSocket(/\/v3\/play\/socket/, (ws) => {
        const server = ws.connectToServer();
        p.routes.add(ws);
        // One queue per direction: messages may wait, but never overtake each other, also on a busy computer.
        const lane = (send) => {
          const queue = [];
          let last = 0;
          let timer;
          const drain = () => {
            timer = undefined;
            while (queue.length && queue[0].at <= performance.now() + 0.5) {
              try {
                send(queue.shift().message);
              } catch {}
            }
            if (queue.length) timer = setTimeout(drain, Math.max(1, queue[0].at - performance.now()));
          };
          return (message) => {
            if (!p.latency && !p.jitter && !queue.length) return send(message);
            last = Math.max(last, performance.now() + p.latency + Math.random() * p.jitter);
            queue.push({ at: last, message });
            timer ??= setTimeout(drain, Math.max(1, last - performance.now()));
          };
        };
        ws.onMessage(lane((m) => server.send(m)));
        server.onMessage(lane((m) => ws.send(m)));
        ws.onClose((code, reason) => {
          p.closes.push('page closed the socket: ' + code + ' ' + reason);
          p.routes.delete(ws);
          if (running && !closed && !p.dropped) console.error('[lab] player ' + p.index + ' lost the connection: ' + p.closes.at(-1));
          server.close({ code: code && code !== 1005 && code !== 1006 ? code : 3001, reason }).catch(() => {});
        });
        server.onClose((code, reason) => {
          p.closes.push('room closed the socket: ' + code + ' ' + reason);
          p.routes.delete(ws);
          if (running && !closed && !p.dropped) console.error('[lab] player ' + p.index + ' lost the connection: ' + p.closes.at(-1));
          ws.close({ code: code && code !== 1005 && code !== 1006 ? code : 3001, reason }).catch(() => {});
        });
      });
      await page.goto(invite || url, { waitUntil: 'domcontentloaded' });
      // A game that throws in mount never shows the bar. Report that at once.
      const started = page.waitForFunction(
        () => (!document.getElementById('bar').hidden ? 'yes' : /failed|reload/i.test(document.getElementById('status')?.textContent ?? '') ? 'no' : false),
        null,
        { timeout: 60000 },
      );
      await started.then(async (h) => { if ((await h.jsonValue()) === 'no') throw Error('failed'); }).catch(async () => {
        const text = await page.locator('#status').textContent().catch(() => '');
        throw Error('Game did not start: ' + text + p.report() + '\n  ' + p.logs.slice(-8).join('\n  '));
      });
      if (invite && !solo && expectInvite) {
        await page.locator('#create').click();
        await page.waitForFunction(() => document.getElementById('presence')?.dataset.online === 'true', null, { timeout: 20000 });
        await page.keyboard.press('Escape');
      }
      return p;
    }

    const at = (i) => (Array.isArray(view) ? view[i] ?? view.at(-1) : view);
    const host = await addPlayer({ view: at(0) });
    mark('host');
    let invite;
    async function createRoom(p = host) {
      await p.page.evaluate(() => document.getElementById('invite').click());
      await p.page.locator('#create').click();
      await p.page.waitForFunction(() => document.getElementById('link')?.value, null, { timeout: 20000 });
      invite = await p.page.inputValue('#link');
      await p.page.keyboard.press('Escape');
      await p.page.evaluate(() => (document.getElementById('panel').hidden ? 0 : document.getElementById('close').click()));
      await p.focusGame();
      return invite;
    }
    if (room) await createRoom();
    mark('room');
    const guests = [];
    // Joining in pairs keeps CPU spikes low while many teams share the machine.
    for (let i = 1; i < players; i += 2)
      guests.push(...(await Promise.all([i, i + 1].filter((n) => n < players).map((n) => addPlayer({ view: at(n), invite: room ? invite : undefined, solo: !room })))));
    // On an overloaded computer a join can miss ONVO's few-second deadlines. Join once more and say so, before the test starts.
    if (room)
      for (const p of guests) {
        const online = () => p.page.evaluate(() => document.getElementById('presence')?.dataset.online === 'true').catch(() => false);
        if (await online()) continue;
        console.error('[lab] player ' + p.index + ' fell out of the room during start-up (' + (p.closes.join('; ') || 'no close reason') + '). Joining once more.');
        await p.page.goto(invite, { waitUntil: 'domcontentloaded' });
        await p.page.locator('#create').click();
        await p.page.waitForFunction(() => document.getElementById('presence')?.dataset.online === 'true', null, { timeout: 20000 });
        await p.page.keyboard.press('Escape');
        p.errors.length = 0;
      }
    mark('guests');
    running = true;
    return {
      /** Seconds from the start until each stage was ready. */
      timings,
      host,
      guests,
      players: all,
      url,
      get invite() {
        return invite;
      },
      createRoom,
      addPlayer: (o = {}) => addPlayer({ invite: o.solo ? undefined : invite, ...o }),
      async metrics() {
        const reply = new Promise((r) => child.once('message', r));
        child.send('metrics');
        return (await reply).metrics;
      },
      /** Throws if any page logged an uncaught error. */
      assertClean() {
        const bad = all.flatMap((p) => p.errors.map((e) => 'player ' + p.index + ': ' + e));
        if (bad.length) throw Error('Page errors:\n' + bad.slice(0, 12).join('\n'));
      },
      close,
    };
  } catch (error) {
    await close();
    throw error;
  }
}

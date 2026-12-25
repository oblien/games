globalThis.Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length };
import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createClient } from '/home/games/online/games/rainbow-mower/src/net/client.js';
import { createUI } from '/home/games/online/games/rainbow-mower/src/ui/index.js';
import { createSound } from '/home/games/online/games/rainbow-mower/src/audio/index.js';
import { createProfile } from '/home/games/online/games/rainbow-mower/src/profile.js';
import { LAWN, WILD, GOLD, baleColor } from '/home/games/online/games/rainbow-mower/src/content.js';
import { GRASS } from '/home/games/online/games/rainbow-mower/src/content-garden.js';

function fakeView(root) {
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none' });
  root.append(canvas);
  const g = canvas.getContext('2d');
  let W = 0, H = 0, cam = { x: 0, z: 0 }, scale = 20;
  const size = () => {
    W = canvas.width = root.clientWidth;
    H = canvas.height = root.clientHeight;
    scale = Math.min(W, H) / (W < H ? 15 : 17);
  };
  size();
  addEventListener('resize', size);
  const view = {
    canvas, handlers: {}, loop: () => () => {}, event() {}, viewport() {}, dispose() {},
    portrait: () => null,
    top: (slot) => 1.6 + (view.last?.mowers[slot]?.bales ?? 0) * 0.16,
    project: (x, y, z) => ({ x: W / 2 + (x - cam.x) * scale, y: H * 0.55 + (z - cam.z) * scale * 0.86 - y * scale * 0.55, behind: false }),
    frame(f) {
      view.last = f;
      const m = f.mowers[f.view];
      if (f.screen === 'title' || !m) cam = { x: 0, z: 0 };
      else cam = { x: m.x, z: m.z };
    },
    draw() {
      const f = view.last;
      if (!f) return;
      g.fillStyle = '#7cc451';
      g.fillRect(0, 0, W, H);
      const L = f.lawn, c = 0.5 * scale;
      for (let i = 0; i < L.N; i++) {
        if (!f.arena.grass[i]) continue;
        const p = view.project(L.x(i), 0, L.z(i));
        if (p.x < -c || p.y < -c || p.x > W + c || p.y > H + c) continue;
        const v = L.own[i];
        g.fillStyle = f.mode === 'garden' ? (v ? '#c6ee78' : GRASS[f.arena.bed?.[i] ?? 0]?.tip ?? '#56b84a') : v === 0 ? WILD.tip : v === 9 ? GOLD.tip : LAWN[v - 1].tip;
        g.fillRect(p.x - c / 2, p.y - c * 0.43, c + 1, c * 0.86 + 1);
      }
      for (const s of f.arena.stalls ?? []) {
        const p = view.project(s.x, 0, s.z);
        g.fillStyle = '#ffffffaa';
        g.fillRect(p.x - s.rx * scale, p.y - s.rz * scale * 0.86, s.rx * 2 * scale, s.rz * 1.72 * scale);
      }
      for (const m of f.mowers) {
        if (!m) continue;
        for (let k = 0; k < m.bales + 1; k++) {
          const p = view.project(m.x, k * 0.16 + 0.4, m.z);
          g.fillStyle = k ? baleColor(parseInt(m.pack[k - 1] ?? '0', 16)) : LAWN[m.info.color].root;
          g.strokeStyle = '#2a1840';
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(p.x, p.y, scale * (k ? 0.5 : 0.8), scale * (k ? 0.3 : 0.6), 0, 0, 7);
          g.fill();
          g.stroke();
        }
      }
      for (const q of f.movers) {
        const p = view.project(q.x, q.y + 0.4, q.z);
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(p.x, p.y, scale * 0.45, 0, 7);
        g.fill();
        g.fillStyle = '#000';
        g.fillText(q.kind, p.x, p.y);
      }
    },
  };
  return view;
}

/** One page of the interface on a room with virtual time. */
window.boot = async ({ seats = 1, solo = true, as = 0, stored = null, names = ['Zoe', 'Max', 'Lena', 'Bartholomew III', 'Kim', 'Ada', 'Tom', 'Ingrid'], options = {} } = {}) => {
  window.demo?.stop?.();
  document.getElementById('root').replaceChildren();
  const root = document.getElementById('root'), room = fakeRoom({ seats: solo ? 1 : seats, solo, names, latency: 40, jitter: 10 }), clients = [], drive = [];
  let ui = null, frame = null, clock = 0, page = null, d = null, opened = 0;
  const doc = stored ? { value: stored, revision: 'r1' } : null, store = { doc };
  room.games.forEach((game, i) => {
    const mine = i === as;
    const client = createClient(game, mine ? { onPhase: () => ui?.refresh(), onShared: () => ui?.refresh() } : {});
    room.attach(game, client.net.handlers);
    clients.push(client);
    client.title(false);
    drive[i] ??= (f, c, s) => c.steer(Math.sin(s * 0.9 + i * 2), Math.cos(s * 0.7 + i));
    if (mine) {
      // Plain values only: the fake game has getters that must stay live.
      const api = Object.create(game, { storage: { value: { get: async () => structuredClone(store.doc), set: async (k, v) => ((store.doc = { value: structuredClone(v), revision: 'r' + Math.random() }), { revision: store.doc.revision }) } }, openRoom: { value: () => (opened++, Promise.resolve()) } });
      page = api;
    }
  });
  const me = clients[as], profile = createProfile(page, { wait: 0 }), sound = createSound(profile), view = fakeView(root);
  ui = createUI(root, { game: page, client: me, view, sound, profile });
  profile.ready.then(() => me.act('look', { look: profile.data.look }).catch(() => {}));
  d = window.demo = Object.defineProperties({}, Object.getOwnPropertyDescriptors({
    room, clients, drive, ui, view, profile, sound, store, own: false, names: [], errors: [],
    get f() { return frame; },
    get host() { return clients.find((c) => c.net.isHost) ?? clients[0]; },
    get world() { return d.host.net.state.world; },
    async tick(ms = 33) {
      await room.advance(ms);
      clock += ms / 1000;
      clients.forEach((c, i) => {
        if (i !== as) {
          const f = c.frame(ms / 1000);
          if (f && drive[i]) drive[i](f, c, clock);
          return;
        }
        ui.poll(ms / 1000);
        if (d.own) drive[i]?.(frame, c, clock);
        const f = c.frame(ms / 1000);
        if (!f) return;
        frame = f;
        for (const e of f.events) (ui.event(e, f), sound.event(e, f));
        view.frame(f);
        ui.frame(f);
        sound.frame(f);
      });
    },
    async run(ms) {
      for (let t = 0; t < ms; t += 33) await d.tick(33);
      view.draw();
    },
    async live() {
      for (let k = 0; k < 200 && !clients.every((c) => c.net.phase === 'live' || c.net.phase === 'solo'); k++) await d.tick();
      await d.run(300);
    },
    /** Real time: the page lives on by itself */
    play() {
      let last = performance.now(), busy = false;
      d.timer = setInterval(async () => {
        if (busy) return;
        busy = true;
        const now = performance.now();
        await d.tick(Math.min(100, now - last));
        last = now;
        view.draw();
        busy = false;
      }, 33);
    },
    stop() {
      clearInterval(d.timer);
      ui.dispose();
      clients.forEach((c) => c.dispose());
    },
    get opened() { return opened; },
  }));
  await d.live();
  for (const [key, value] of Object.entries(options)) d.host.act('option', { key, value });
  await d.run(300);
  return true;
};

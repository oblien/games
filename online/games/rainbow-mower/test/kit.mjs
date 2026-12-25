// Runs whole games without a browser: real rules, real netcode, virtual time.
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createClient } from '../src/net/client.js';

/**
 * const g = await play({ seats: 3, latency: 60 }); await g.start(); await g.run(20000); g.close();
 * Every client gets a simple driver: g.drive[i] = (frame, client, seconds) => {...}. Default: wander in curves.
 */
export async function play({ seats = 2, solo = false, options = {}, ...net } = {}) {
  const room = fakeRoom({ seats, solo, ...net }), clients = [], drive = [], seen = [];
  const add = (game) => {
    const c = createClient(game), i = clients.length;
    room.attach(game, c.net.handlers);
    c.title(false);
    clients.push(c);
    seen.push([]);
    drive[i] ??= (frame, client, s) => client.steer(Math.sin(s * 0.9 + i * 2), Math.cos(s * 0.7 + i));
    return c;
  };
  room.games.forEach(add);
  let clock = 0;
  const g = {
    room, clients, drive, seen,
    /** Virtual milliseconds. Frames are drawn 30 times per second. */
    async run(ms, each) {
      for (let t = 0; t < ms; t += 33) {
        await room.advance(33);
        clock += 0.033;
        clients.forEach((c, i) => {
          if (c.gone) return;
          const f = c.frame(0.033);
          if (!f) return;
          for (const e of f.events) seen[i].push(e);
          drive[i]?.(f, c, clock);
          each?.(f, c, i);
        });
      }
    },
    async start(more = {}) {
      await room.until(() => clients.every((c) => c.net.phase === 'live' || c.net.phase === 'solo'));
      for (const [key, value] of Object.entries({ ...options, ...more })) await g.ask(clients[0].act('option', { key, value }));
      await g.ask(clients[0].act('start'));
      await room.advance(250);
    },
    async join(name) {
      const c = add(await room.join(name));
      await g.run(1500);
      return c;
    },
    /** Answers of the host need virtual time, more when many ask at once: await g.ask(client.act('start')) */
    async ask(...promises) {
      let open = true;
      const all = Promise.all(promises).finally(() => (open = false));
      all.catch(() => {});
      for (let t = 0; open && t < 10000; t += 50) await room.advance(50);
      return all;
    },
    host: () => clients.find((c) => c.net.isHost && !c.gone),
    /** The true world on the host page */
    world: () => g.host().net.state.world,
    close: () => clients.forEach((c) => c.dispose()),
  };
  return g;
}

// People around one table: real sessions in an in-memory ONVO room, with hands that move, strike and press.
import { fakeRoom } from '../../../../testkit/fake-room.mjs';
import { createSession } from '../../src/net/session.js';
import { createRng } from '../../../../shared/rng.js';

const FRAME = 1000 / 30;
export function table(options = {}) {
  const room = fakeRoom({ seats: 2, latency: 40, jitter: 10, ...options }), seats = [], rng = createRng(options.seed ?? 5);
  function sit(game) {
    const session = createSession(game), seen = {}, log = [];
    room.attach(game, session.handlers);
    session.onEvent((e) => {
      const key = e.name + (e.local ? '*' : '');
      seen[key] = (seen[key] ?? 0) + 1;
      log.push(e);
    });
    const seat = { game, session, seen, log, idle: false, n: seats.length, get frame() { return session.frame; }, get net() { return session.net; }, get me() { return session.frame.me; }, get id() { return session.net.me?.id; } };
    seats.push(seat);
    return seat;
  }
  room.games.forEach(sit);
  const host = () => seats.find((s) => s.net.isHost && s.net.online) ?? seats.find((s) => s.net.isHost);
  /** Runs to the nearest enemy, holds strike, tries every button. */
  function hands(seat, t) {
    const f = seat.frame, me = f.me, v = f.target;
    if (seat.idle || !me || f.screen !== 'play') return seat.session.setIntent({ x: 0, z: 0, strike: false, flex: false });
    const a = v ? Math.atan2(v.x - me.x, v.z - me.z) : Math.atan2(-me.x, -me.z), far = v ? Math.hypot(v.x - me.x, v.z - me.z) > (me.cls === 'mage' || me.cls === 'shaman' ? 12 : 2.3) : Math.hypot(me.x, me.z) > 3;
    const side = Math.sin(t / 900 + seat.n) * 0.5;
    seat.session.setIntent({ x: far ? Math.sin(a + side) : Math.cos(a) * side, z: far ? Math.cos(a + side) : -Math.sin(a) * side, yaw: a, look: a, strike: true, flex: rng() < 0.002 });
    if (rng() < 0.08) seat.session.press(rng.pick(['mark', 'smash', 'smash', 'hush', 'big', 'dash', 'ult']));
    if (f.draft && f.match.phase === 'draft' && !f.draft.picked[me.slot] && f.draft.cards[me.slot] && rng() < 0.05) seat.session.act('boon', { id: rng.pick(f.draft.cards[me.slot]) }).catch(() => {});
  }
  const api = {
    room, seats, host,
    /** The state of the host, to look at and to shorten things. */
    get S() {
      return host()?.net.state?.S;
    },
    get lobby() {
      return host()?.net.state?.lobby;
    },
    async run(ms, each) {
      for (let t = 0; t < ms; t += FRAME) {
        for (const seat of seats) {
          if (seat.gone) continue;
          hands(seat, room.now);
          seat.session.update(FRAME / 1000);
        }
        each?.(api);
        await room.advance(FRAME);
      }
    },
    async until(fn, timeout = 20000) {
      const end = room.now + timeout;
      while (!fn(api)) {
        if (room.now > end) throw Error('waited ' + timeout + ' ms in vain: ' + fn + ' screens ' + seats.map((s) => s.net.phase + '/' + s.frame.screen + '/' + s.frame.match.phase) + room.errors.map((e) => '\n' + (e.error?.stack ?? e)).join(''));
        await api.run(FRAME * 2);
      }
    },
    /** An action with an answer. The clock runs on while the message travels. */
    async ask(seat, name, data) {
      let done = null;
      seat.session.act(name, data).then((value) => (done = [value]), (error) => (done = [null, error]));
      await api.until(() => done, 10000);
      if (done[1]) throw done[1];
      return done[0];
    },
    /** From the lobby into a running round. */
    async fight(options = {}) {
      await api.until(() => host()?.net.shared.lobby);
      for (const [key, value] of Object.entries(options)) await api.ask(host(), 'option', { key, value });
      await api.ask(host(), 'start');
      await api.until(() => host().net.state.S?.m.phase === 'fight', 30000);
      await api.run(300);
    },
    /** One side falls right now. */
    fell(team = 1) {
      const S = api.S;
      for (const u of S.slots) if (u.team === team && u.hp > 0 && u.form !== 'egg') (u.hp = 1), (u.shield = 0), (u.dots = [{ what: 'venom', by: null, amount: 99999, every: 500, next: S.now, until: S.now + 900 }]);
    },
    async join(name) {
      return sit(await room.join(name));
    },
    /** The same person opens the page again. */
    reload(seat) {
      room.back(seat.game);
      return sit(seat.game);
    },
    same(pick) {
      return new Set(seats.filter((s) => !s.gone && s.net.online).map((s) => JSON.stringify(pick(s))));
    },
  };
  return api;
}

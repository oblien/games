// The only source of round state is the private ONVO room referee.
import { unpack } from './frames.js';
export function connect(game, receive) {
  let previous = null,
    session = '',
    generation = 0,
    token = '',
    status = '',
    last = -Infinity,
    serial = 0;
  function hello() {
    const rev = generation;
    if (!game.snapshot.connected || !game.snapshot.online) return;
    last = performance.now();
    game.emit('hello', '@rules').catch(() => {
      if (rev === generation) status = 'Waiting for the room server…';
    });
  }
  function change() {
    const s = game.snapshot;
    if (s.session !== session) {
      session = s.session;
      previous = null;
      generation++;
      token = '';
      status = '';
      if (s.online) hello();
    }
    if (!s.online) return;
    if (!s.connected) status = 'Reconnecting…';
    else if (status) hello();
  }
  function send(op, n, v, at) {
    if (!token || !game.snapshot.connected || !game.snapshot.online) return 0;
    const msg = [token, op];
    if (n !== undefined) msg.push(n);
    if (v !== undefined) msg.push(v);
    const input = op === 'go' || op === 'walk' ? ++serial : 0;
    if (input) {
      msg.push(input);
      if (at) msg.push(at.x, at.y, at.transition);
    }
    game.emit(msg, '@rules').catch(() => {});
    return input;
  }
  return {
    change,
    send,
    advance(now) {
      if (game.snapshot.online && (!token || status) && now - last > 1800) hello();
    },
    event(from, payload) {
      if (from !== '@rules' || !game.snapshot.online) return;
      const next = unpack(previous, payload);
      if (!next) {
        if (performance.now() - last > 900) hello();
        return;
      }
      previous = next;
      token = next.token;
      status = '';
      receive(next);
    },
    get status() {
      return status;
    },
  };
}

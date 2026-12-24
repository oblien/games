// OWNER: chat role. Chat transport interface (town room now: createTownChatTransport; the bot transport below is kept
// for tests only -- townsfolk no longer chat, so nothing fake looks like a real player):
//   { send({text}) -> void, onMessage(fn({id, from, name, text, t, system?})) -> unsubscribe, close() }
// `from` is the sender's player id ('me' for you in the local transport). Every receiver filters again.
//
// ---- Moving to mb.live (multiplayer, later) ----
// Server (rules.js, a single ES module, no DOM/network): paste src/chat/filter.js into it unchanged (it has no
// imports) and keep `chat: createGuardState()` plus `log: []` in the room state.
//   step(state, inputs): for each seat whose input carries `chat` text:
//       const r = guardMessage(state.chat, seatId, input.chat, state.time);
//       if (r.ok) state.log.push({ id: ++state.chatSeq, from: seatId, name: seatName, text: r.text, t: state.time });
//       else state.chatReject[seatId] = r.reason + ':' + (r.detail || '');   // shown only to that seat
//     keep state.log to the last ~20 lines.
//   view(state, seat): include { chat: state.log.slice(-8), chatReject: state.chatReject[seat] } (~1 KB of the 5 KB).
// Client: createMbLiveTransport(channel) below sends `{ chat: text }` with the next input and turns new log ids
// from each tick into onMessage calls. Only the last input per tick is kept by mb.live, so queue one line per tick.
// The client still filters on send (instant feedback) and on receive (defence in depth); the server is the authority.

/** Default transport: the shared town room (ctx.townNet, src/net/town.js). Online, a line goes to the room and comes
 *  back (yours too) once the room accepted it; offline/solo it is echoed locally. */
export function createTownChatTransport(ctx, { getName = () => 'You' } = {}) {
  const subs = new Set(); let n = 0, closed = false;
  const deliver = m => { if (!closed) for (const f of [...subs]) f(m); };
  const off = ctx.bus.on('town:chat', m => deliver(m));
  return {
    send({ text }) {
      const net = ctx.townNet;
      if (net && net.say(text)) return;
      deliver({ id: 'm' + (++n), from: 'me', name: getName() || 'You', text, t: Date.now() });
    },
    onMessage(fn) { subs.add(fn); return () => subs.delete(fn); },
    close() { closed = true; off(); subs.clear(); },
  };
}

const BOTS = ['Rook', 'Wren', 'Hawk', 'Fox', 'Moss'];
const LINES = [
  'Anyone for the arena?', 'The longbow is worth saving for.', 'Love that gold glow at full draw.', 'Nice shot earlier!',
  'Heading to the tailor.', 'Lead your shots, they move fast.', 'Short bow draws so quick.', 'Who wants a duel?',
  'Aim a little high at long range.', 'That green cloak looks sharp.', 'Dodge right after you shoot!', 'Lovely weather for archery.',
];
const GREETING = /^(?:hi+|hello|hey+|yo|hiya|howdy|greetings|good (?:morning|day|evening)|sup|привет|здравствуй|здарова|ку|барев|բարև|բարեւ|hola|bonjour|salut|hallo|ciao|ola|olá|merhaba)(?![\p{L}])/iu;
const REPLIES = ['Hi{name}!', 'Hey{name}, welcome to town.', 'Hello{name}! Fancy a match?', 'Good to see you!', 'Hi! The arena gate is open.'];
const pick = a => a[Math.floor(Math.random() * a.length)];

// Local transport: echoes your messages; town bots chat now and then and answer greetings.
// opts: { getName() -> your display name, botLines = true, botEveryMs = [18000, 40000] }
export function createLocalTransport({ getName = () => 'You', botLines = true, botEveryMs = [18000, 40000] } = {}) {
  const subs = new Set(); const timers = new Set(); let n = 0, closed = false;
  const deliver = m => { if (!closed) for (const f of [...subs]) f(m); };
  const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  const bot = (text, who = pick(BOTS)) => deliver({ id: 'b' + (++n), from: 'bot-' + who.toLowerCase(), name: who, text, t: Date.now() });
  function chatter() {
    if (closed || !botLines) return;
    later(botEveryMs[0] + Math.random() * (botEveryMs[1] - botEveryMs[0]), () => { bot(pick(LINES)); chatter(); });
  }
  chatter();
  return {
    send({ text }) {
      const name = getName() || 'You';
      deliver({ id: 'm' + (++n), from: 'me', name, text, t: Date.now() });
      if (botLines && GREETING.test(String(text).trim())) later(900 + Math.random() * 1600, () => bot(pick(REPLIES).replace('{name}', /^you$/i.test(name) ? '' : ' ' + name)));
      else if (botLines) { const who = BOTS.find(b => new RegExp(`\\b${b}\\b`, 'i').test(text)); if (who) later(1200 + Math.random() * 1500, () => bot(pick(['Yes?', 'Hm?', 'Right here!', 'What’s up?']), who)); }
    },
    onMessage(fn) { subs.add(fn); return () => subs.delete(fn); },
    close() { closed = true; for (const id of timers) clearTimeout(id); timers.clear(); subs.clear(); },
  };
}

// Sketch for later (not used yet): wraps an mb.live channel. See the notes at the top of this file.
export function createMbLiveTransport(channel, { selfId } = {}) {
  const subs = new Set(); let lastId = 0, queued = null;
  const offTick = channel.on('tick', view => {
    for (const m of (view && view.chat) || []) {
      if (m.id <= lastId) continue; lastId = m.id;
      const msg = { ...m, from: m.from === selfId ? 'me' : m.from };
      for (const f of [...subs]) f(msg);
    }
  });
  return {
    send({ text }) { queued = text; },
    takeQueued() { const q = queued; queued = null; return q; }, // the input sender merges { chat } into the next input
    onMessage(fn) { subs.add(fn); return () => subs.delete(fn); },
    close() { subs.clear(); if (typeof offTick === 'function') offTick(); },
  };
}

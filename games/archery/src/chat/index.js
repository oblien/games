// OWNER: chat role. Town chat.
// createChat(ctx, {transport}) -> { send(text) -> filterResult, show(on), focus(), isFocused(), dispose(),
//                                   mute(id), unmute(id), isMuted(id), reports() }
// Emits 'chat:message' {id, from, name, text, t}, 'chat:focus' {focused}, 'chat:rejected' {reason, detail},
//       'chat:report' {id, from, name, text}.
// Transport: the shared town room (src/net/town.js via createTownChatTransport); the room filters again and is the authority.
// Every message is filtered on send (guardMessage: filter + rate limit + repeats) AND on receive (the server will
// filter too). Muted players are stored in profile prefs ('chatMuted'); reports go to a local log for now.
import { filterMessage, guardMessage, createGuardState, MAX_LEN } from './filter.js';
import { createTownChatTransport } from './transport.js';
import { createChatPanel } from './panel.js';
import { STORAGE_PREFIX } from '../shared/constants.js';

const REPORT_KEY = STORAGE_PREFIX + 'chat-reports';
const COPY = {
  welcome: 'Town chat. Be kind: links, contact details and slurs are blocked.',
  masked: 'Some words were hidden.',
  too_long: `Too long. Keep it under ${MAX_LEN} characters.`,
  hate: 'Not sent. Slurs, hate and threats aren’t allowed.',
  link: 'Not sent. Links aren’t allowed in chat.',
  email: 'Not sent. Keep email addresses private.',
  phone: 'Not sent. Keep phone numbers private.',
  flood: 'Not sent. That looks like spam.',
  repeat: 'You just said that.',
  rate: s => `Slow down a little. Try again in ${s} s.`,
  blocked: 'Not sent.',
  muted: n => `${n} is muted. You won’t see their messages.`,
  unmuted: n => `${n} is unmuted.`,
  reported: n => `Thanks. ${n}’s message was reported.`,
};

export function createChat(ctx, opts = {}) {
  const { bus, profile } = ctx;
  const myName = () => cleanName(profile.get().name, 'You');
  const transport = opts.transport || createTownChatTransport(ctx, { getName: myName });
  const sendGuard = createGuardState(), recvGuard = createGuardState();
  const muted = new Set(((profile.get().prefs || {}).chatMuted || []).filter(x => typeof x === 'string'));
  const recent = []; // last lines for report context
  let lastMaskNote = 0;

  const root = document.getElementById('ui') || document.body;
  const panel = createChatPanel(root, {
    maxLen: MAX_LEN, isTouch: !!ctx.isTouch, open: true,
    onSubmit: text => {
      const r = send(text);
      // keep the text in the box when the player can fix it and resend
      return !r.ok && ['too_long', 'spam'].includes(r.reason) || (r.reason === 'blocked' && r.detail !== 'hate');
    },
    onFocusChange: focused => bus.emit('chat:focus', { focused }),
    onAction: (act, msg, row) => { if (act === 'mute') mute(msg.from, msg.name); else if (act === 'report') report(msg, row); },
  });
  panel.system(COPY.welcome);
  // "N players in town" (town room presence, src/net/town.js)
  const offPresence = bus.on('town:presence', e => {
    if (!e) return;
    panel.setStatus(e.status === 'online' ? (e.count > 1 ? `${e.count} players in town` : 'Only you in town')
      : e.status === 'connecting' ? 'Connecting…' : e.status === 'solo' ? 'Offline' : '');
  });
  // the room refused a line the client let through (e.g. another tab of yours, or a modified client)
  const offRej = bus.on('town:chat-rejected', r => {
    panel.system(r.detail === 'rate' ? COPY.rate(Math.max(1, Math.ceil((r.retryMs || 1000) / 1000))) : COPY[r.detail] || COPY[r.reason] || COPY.blocked);
  });

  const off = transport.onMessage(m => {
    if (!m || typeof m.text !== 'string') return;
    const mine = m.from === 'me';
    if (!mine && muted.has(String(m.from))) return;
    // Receive-side filter. Others also get a per-sender rate limit; floods are dropped silently.
    const r = mine ? filterMessage(m.text) : guardMessage(recvGuard, String(m.from), m.text, Date.now());
    if (!r.ok) return;
    const msg = { id: String(m.id), from: String(m.from), name: mine ? myName() : cleanName(m.name, 'Archer'), text: r.text, t: +m.t || Date.now() };
    recent.push(msg); if (recent.length > 20) recent.shift();
    panel.add(msg, { mine });
    bus.emit('chat:message', msg);
  });

  function send(text) {
    const r = guardMessage(sendGuard, 'me', text, Date.now());
    if (r.ok) {
      transport.send({ text: r.text });
      if (r.masked && Date.now() - lastMaskNote > 60000) { lastMaskNote = Date.now(); panel.system(COPY.masked); }
    } else if (r.reason !== 'empty') {
      const line = r.detail === 'rate' ? COPY.rate(Math.max(1, Math.ceil((r.retryMs || 1000) / 1000)))
        : COPY[r.detail] || COPY[r.reason] || COPY.blocked;
      panel.system(line);
      bus.emit('chat:rejected', { reason: r.reason, detail: r.detail || null });
    }
    return r;
  }
  function saveMuted() { try { profile.setPref('chatMuted', [...muted]); } catch (e) { /* prefs optional */ } }
  function mute(id, name = 'Player') {
    id = String(id); if (id === 'me' || muted.has(id)) return;
    muted.add(id); saveMuted(); panel.setHidden(id, true);
    panel.system(COPY.muted(name), { label: 'Undo', run: () => unmute(id, name) });
  }
  function unmute(id, name = 'Player') {
    id = String(id); if (!muted.delete(id)) return;
    saveMuted(); panel.setHidden(id, false); panel.system(COPY.unmuted(name));
  }
  function reports() { try { return JSON.parse(localStorage.getItem(REPORT_KEY) || '[]'); } catch (e) { return []; } }
  function report(msg, row) {
    const entry = { t: Date.now(), id: msg.id, from: msg.from, name: msg.name, text: msg.text,
      context: recent.slice(-6).map(m => ({ from: m.from, name: m.name, text: m.text })) };
    try { const all = reports(); all.push(entry); localStorage.setItem(REPORT_KEY, JSON.stringify(all.slice(-50))); } catch (e) { /* storage full/blocked */ }
    panel.markReported(row);
    panel.system(COPY.reported(msg.name));
    bus.emit('chat:report', { id: msg.id, from: msg.from, name: msg.name, text: msg.text });
  }

  return {
    send,
    show: on => panel.show(on),
    focus: () => panel.focus(),
    isFocused: panel.isFocused,
    mute, unmute, isMuted: id => muted.has(String(id)), reports,
    dispose() { off(); offPresence(); offRej(); transport.close(); panel.el.remove(); },
  };
}

// Display names go through the same filter; anything odd becomes a neutral fallback.
function cleanName(name, fallback) {
  const r = filterMessage(String(name || ''));
  if (!r.ok || r.masked) return fallback;
  const n = Array.from(r.text).slice(0, 16).join('');
  return n || fallback;
}

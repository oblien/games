// squad.js: the squad this player is in: up to five people who go into every match together. The list lives in the
// page's shared world (world.js, kind 'squad'); this file asks it every few seconds and says what changed. The leader's
// page tells where it went (go), and everybody else's page follows.
//
//   createSquad({ mb, me }) -> squad          me(): { rank, rp } told to the others
//     squad.available         false: this page has no shared world          squad.signedIn   squads need an account
//     squad.now               null | { code, members: [{ name, me, lead, on, rank, rp }], go }
//     squad.invites           [{ from, code }]
//     squad.size  squad.lead  how many; whether this player leads (or is alone)      squad.mates  the others
//     squad.number            a number of the squad's code, for the rooms (client.setSquad); 0 without a squad
//     squad.create() join(code) leave() invite(name) refuse(code)     -> Promise<'' | a sentence that says why not>
//     squad.went({ pool, room, meta })   squad.back()                  the leader is in a match, and out of it
//     squad.link()            the address that joins this squad
//     squad.pace = 'menu' | 'match'    how often it asks
//     squad.on(fn) -> off()   fn('change' | 'invite' | 'join' | 'leave' | 'go', what)
//                             'go': the leader has gone into a match just now: { pool, room, meta }

const SAY = {
  gone: 'That squad is no longer there.', full: 'The squad is full: five people at most.', unknown: 'Nobody of that name has played here yet. Send them the link instead.',
  self: 'That is you.', already: 'They are in the squad already.', account: 'Squads need an account. Sign in on mindblown.ai first.', none: 'You are in no squad.',
  lead: 'Only the leader starts a match.', ACCOUNT_REQUIRED: 'Squads need an account. Sign in on mindblown.ai first.', NO_WORLD: 'Squads are not available here.',
};
const FRESH_MS = 60000;

export function createSquad(opts) {
  const mb = opts.mb;
  const fns = new Set();
  let now = null;
  let invites = [];
  let lastGo = -1;            // the go this page has seen; -1 before the first answer
  let timer = 0;
  let asking = null;
  let told = '';
  let pace = 'menu';
  let stopped = false;
  let fails = 0;

  const emit = (what, x) => { for (const fn of [...fns]) { try { fn(what, x); } catch (err) { console.warn(err); } } };
  const signed = () => { try { return !!mb.viewer().signedIn; } catch { return false; } };

  function take(a) {
    if (!a || typeof a !== 'object') return;
    const was = now;
    const inv = Array.isArray(a.invites) ? a.invites : [];
    const fresh = inv.filter((i) => !invites.some((o) => o.code === i.code));
    invites = inv;
    const sq = a.squad && Array.isArray(a.squad.members) ? a.squad : null;
    let meta = null;
    if (sq && sq.go) {
      try { meta = sq.go.meta ? JSON.parse(sq.go.meta) : null; } catch { meta = null; }
      sq.go.data = meta;
    }
    now = sq;
    const key = JSON.stringify([sq && sq.code, sq && sq.members, sq && sq.go && sq.go.n, inv]);
    if (was && sq && was.code === sq.code) {
      const had = new Set(was.members.map((m) => m.name));
      const has = new Set(sq.members.map((m) => m.name));
      for (const m of sq.members) if (!had.has(m.name)) emit('join', m.name);
      for (const m of was.members) if (!has.has(m.name)) emit('leave', m.name);
    }
    if (key !== told) { told = key; emit('change'); }
    for (const i of fresh) emit('invite', i);
    const n = sq && sq.go ? sq.go.n : 0;
    const joinedNow = !was || !sq || was.code !== sq.code;
    if (sq && sq.go && n !== lastGo && !joinedNow && !api.lead && sq.go.age < FRESH_MS) emit('go', { pool: sq.go.pool, room: sq.go.room, meta });
    lastGo = n;
  }
  async function ask(input) {
    if (!mb.hasWorld()) return 'NO_WORLD';
    if (!signed()) return 'account';
    try {
      const a = await mb.world(Object.assign({ kind: 'squad' }, input));
      fails = 0;
      take(a);
      return (a && a.refused) || '';
    } catch (err) {
      fails++;
      return (err && err.reason) || 'ERROR';
    }
  }
  const words = (r) => (r ? SAY[r] || 'That did not work. Try again.' : '');

  function next() {
    clearTimeout(timer);
    if (stopped) return;
    const hidden = typeof document !== 'undefined' && document.hidden;
    const ms = fails ? Math.min(60000, 4000 * 2 ** Math.min(4, fails)) : pace === 'match' || hidden ? 15000 : now ? (now.members.length > 1 ? 2000 : 3000) : 6000;
    timer = setTimeout(poll, ms);
  }
  async function poll() {
    if (!asking && signed() && mb.hasWorld()) {
      const m = opts.me ? opts.me() : {};
      asking = ask({ do: 'poll', rank: m.rank | 0, rp: m.rp | 0 });
      await asking;
      asking = null;
    }
    next();
  }
  async function act(input) {
    if (asking) await asking;
    const r = await ask(input);
    next();
    return words(r);
  }

  const api = {
    get available() { return !!mb.hasWorld(); },
    get signedIn() { return signed(); },
    get now() { return now; },
    get invites() { return invites; },
    get size() { return now ? now.members.length : 1; },
    get lead() { const m = now && now.members.find((x) => x.me); return !now || !!(m && m.lead); },
    get mates() { return now ? now.members.filter((m) => !m.me) : []; },
    get number() {
      if (!now || now.members.length < 2) return 0;
      let h = 7;
      for (const ch of now.code) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
      return h + 1;
    },
    create: () => act({ do: 'new' }),
    join: (code) => act({ do: 'join', code: String(code || '') }),
    leave: () => act({ do: 'leave' }),
    invite: (name) => act({ do: 'invite', name: String(name || '') }),
    refuse: (code) => act({ do: 'no', code }),
    went: (g) => (now && api.lead ? act({ do: 'go', pool: g.pool, room: g.room || '', meta: g.meta ? JSON.stringify(g.meta) : '' }) : Promise.resolve('')),
    back: () => (now && api.lead && now.go ? act({ do: 'go', pool: '' }) : Promise.resolve('')),
    link: () => (now ? mb.shareUrl({ squad: now.code, room: null, pool: null }) : ''),
    get pace() { return pace; },
    set pace(p) { if (p === pace) return; pace = p; if (p === 'menu') { clearTimeout(timer); poll(); } else next(); },
    start() { poll(); },
    poll,
    stop() { stopped = true; clearTimeout(timer); },
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
  };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && !stopped) { clearTimeout(timer); poll(); } });
  return api;
}

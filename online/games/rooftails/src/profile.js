import { coats } from './cat.js';

// Private scores are for display. Only a coat number crosses the room boundary.
const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n < coats.length;
const validScore = (data) =>
  data &&
  Number.isSafeInteger(data.rounds) &&
  data.rounds >= 0 &&
  data.rounds < 1e8 &&
  Number.isSafeInteger(data.wins) &&
  data.wins <= data.rounds &&
  data.wins >= 0;
export function profile(game, button, message) {
  const stats = { wins: 0, rounds: 0, coat: 0 };
  const wardrobe = new Map(),
    reads = new Set();
  let gen = 0,
    loaded = false,
    used = false,
    revision = null,
    again = false,
    busy = false;
  let saved = { ...stats };
  function paint() {
    button.style.setProperty('--cat', '#' + coats[stats.coat][0].toString(16).padStart(6, '0'));
  }

  // ONVO allows four concurrent document calls and twelve per second.
  // Reserve headroom for the private profile, including during reconnects.
  const calls = [];
  async function permit() {
    for (;;) {
      const now = performance.now();
      while (calls.length && now - calls[0] >= 1050) calls.shift();
      if (calls.length < 10) {
        calls.push(now);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, Math.max(1, calls[0] + 1050 - now)));
    }
  }

  // Membership changes can arrive faster than a single read. Remember empty
  // slots too. A room invalidation is enough to fetch the latest coat later.
  let running = false,
    inFlight;
  function queue(id) {
    if (!id) return;
    reads.add(id);
    void drain();
  }
  async function drain() {
    if (running || !loaded) return;
    running = true;
    try {
      while (reads.size) {
        const s = game.snapshot,
          token = gen,
          own = s.owners[s.self];
        const id = reads.has(own) ? own : reads.values().next().value;
        reads.delete(id);
        inFlight = id;
        const current = () =>
          gen === token &&
          game.snapshot.session === s.session &&
          Object.values(game.snapshot.owners).includes(id);
        if (!s.connected || !s.online || !s.collections.some((c) => c.name === 'coats') || !current())
          continue;
        try {
          await permit();
          if (!current()) continue;
          const rack = game.roomData('coats');
          const stored = await rack.get(id);
          if (!current()) continue;
          const coat = stored?.owner === id && valid(stored.value) ? stored.value : null;
          wardrobe.set(id, coat);
          if (id !== own || !game.snapshot.players.includes(s.self)) continue;
          if (coat !== null && !used) {
            stats.coat = coat;
            paint();
          }
          if (coat !== stats.coat) {
            await permit();
            if (!current() || !game.snapshot.players.includes(s.self)) continue;
            const chosen = stats.coat;
            const result = await rack.set(id, chosen, stored?.revision ?? null);
            if (current() && result.owner === id) wardrobe.set(id, chosen);
          }
        } catch (error) {
          // An account playing from another tab may have won the revision.
          if (current() && error.code === 'conflict') wardrobe.delete(id);
        } finally {
          if (inFlight === id) inFlight = undefined;
        }
      }
    } finally {
      running = false;
      inFlight = undefined;
    }
  }
  function refresh() {
    const s = game.snapshot;
    if (!s.connected || !s.online || !loaded) return;
    const live = new Set(s.seats.map((id) => s.owners[id]).filter(Boolean));
    for (const id of wardrobe.keys()) if (!live.has(id)) wardrobe.delete(id);
    for (const id of reads) if (!live.has(id)) reads.delete(id);
    for (const id of live) if (!wardrobe.has(id) && id !== inFlight) reads.add(id);
    void drain();
  }
  // Another tab may have completed a round. Merge only the rounds and wins
  // since our last successful write, with one bounded conflict retry.
  function merge(doc) {
    const data = doc?.value;
    const base = validScore(data) ? data : { wins: 0, rounds: 0 };
    stats.wins += base.wins - saved.wins;
    stats.rounds += base.rounds - saved.rounds;
    if (!used && valid(data?.coat)) stats.coat = data.coat;
    saved = { ...base };
    revision = doc?.revision ?? null;
    paint();
  }
  async function save() {
    again = true;
    if (!loaded || busy) return;
    busy = true;
    let retried = false;
    try {
      while (again) {
        await permit();
        again = false;
        const value = { ...stats };
        try {
          const written = await game.storage.set('profile', value, revision);
          revision = written.revision;
          saved = value;
        } catch (error) {
          if (retried || error.code !== 'conflict') throw error;
          retried = true;
          await permit();
          merge(await game.storage.get('profile'));
          again = true;
        }
      }
    } catch {
      message('Progress could not be saved');
    } finally {
      busy = false;
    }
  }
  button.onclick = () => {
    used = true;
    stats.coat = (stats.coat + 1) % coats.length;
    paint();
    message(['Cinnamon', 'Tuxedo', 'Calico', 'Smoke'][stats.coat], 1100);
    void save();
    const s = game.snapshot;
    if (s.online) queue(s.owners[s.self]);
  };
  paint();
  void permit()
    .then(() => game.storage.get('profile'))
    .then(merge)
    .catch(() => {})
    .finally(() => {
      loaded = true;
      if (again) void save();
      void refresh();
    });
  return {
    stats,
    coat(c) {
      if (c.id === game.snapshot.self) return stats.coat;
      return wardrobe.get(game.snapshot.owners[c.id]) ?? (c.id === 'bot-miso' ? 3 : c.seek ? 1 : 2);
    },
    record(win) {
      stats.rounds++;
      if (win) stats.wins++;
      void save();
    },
    change(old) {
      const s = game.snapshot;
      if (old.session !== s.session || s.connected !== old.connected) {
        reads.clear();
        inFlight = undefined;
        wardrobe.clear();
        gen++;
        void refresh();
      } else if (
        s.seats.length !== old.seats.length ||
        s.seats.some((id) => old.owners[id] !== s.owners[id])
      ) {
        void refresh();
      }
    },
    changed(e) {
      if (
        e.collection === 'coats' &&
        e.key !== game.snapshot.owners[game.snapshot.self] &&
        game.snapshot.seats.some((id) => game.snapshot.owners[id] === e.key)
      )
        queue(e.key);
    },
  };
}

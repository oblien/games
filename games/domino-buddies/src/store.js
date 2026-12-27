// Keeps things for the player: in ONVO's player storage inside ONVO, in the browser anywhere else.
// Every key is written by itself, one write after the other, and always the newest value.
const PREFIX = 'domino.';

export function makeStore(onvo) {
  if (!onvo?.storage) return {
    async get(key) { try { return JSON.parse(localStorage.getItem(PREFIX + key)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return Promise.resolve(true); } catch { return Promise.resolve(false); } },
    async update(key, change) { return this.set(key, change(await this.get(key))); },
  };
  const { storage } = onvo, revisions = new Map(), next = new Map(), busy = new Map();
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  async function write(key) {
    let ok = true;
    for (let tries = 0; next.has(key); ) {
      const value = next.get(key);
      try {
        if (!revisions.has(key)) revisions.set(key, (await storage.get(key))?.revision ?? null);
        const saved = await storage.set(key, value, revisions.get(key));
        revisions.set(key, saved.revision);
        if (next.get(key) === value) next.delete(key); // nothing newer came in the meantime
        tries = 0; ok = true;
      } catch (error) {
        revisions.delete(key); // written on another device, or no answer: read again before the next try
        if (++tries > 6) { ok = false; break; }
        await wait(error?.code === 'conflict' ? 60 : 400 * 2 ** tries);
      }
    }
    busy.delete(key);
    return ok;
  }
  return {
    async get(key) {
      for (let tries = 0; ; tries++) {
        try {
          const doc = await storage.get(key);
          revisions.set(key, doc?.revision ?? null);
          return doc?.value ?? null;
        } catch (error) {
          if (tries > 2) throw error;
          await wait(300 * 2 ** tries);
        }
      }
    },
    // Changes only a part of what is there, also when another device wrote it in the meantime. false: no luck now
    async update(key, change) {
      for (let tries = 0; tries < 6; tries++) {
        try {
          const doc = await storage.get(key);
          await storage.set(key, change(doc?.value ?? null), doc?.revision ?? null);
          return true;
        } catch (error) { await wait(error?.code === 'conflict' ? 60 : 300 * 2 ** tries); }
      }
      return false;
    },
    set(key, value) {
      next.set(key, value);
      if (!busy.has(key)) busy.set(key, write(key));
      return busy.get(key);
    },
  };
}

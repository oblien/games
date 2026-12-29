import { profile, readProfile, saveProfile, preferencesKey } from './routes.js';
import { recordBook } from './replay.js';

// The Wi-Fi build uses browser storage. In an isolated offline game frame,
// the platform's device store lives in its parent. Never route a personal
// time trial through an account, room document, or shared island save.
export function logbook(storage, failed) {
  const local = storage?.mode !== 'device';
  const options = local ? readProfile() : profile();
  const records = recordBook(local);
  if (local)
    return {
      options,
      records,
      save() {
        if (!saveProfile(options)) failed();
      },
    };
  let revision = null,
    busy,
    pending = false,
    initialized = false;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  const recoverable = (err) =>
    /timeout|rate_limited|temporarily_unavailable/.test(err?.code || String(err));
  async function read() {
    for (let i = 0; ; i++) {
      if (storage.mode !== 'device') throw Error('Storage unavailable');
      try {
        return await storage.get(preferencesKey);
      } catch (error) {
        if (i || !recoverable(error)) throw error;
        await delay(240);
      }
    }
  }
  function load(doc, merge) {
    revision = doc?.revision ?? null;
    const data = doc?.value,
      saved = profile(data?.options);
    if (!merge) Object.assign(options, saved);
    else {
      for (const field of ['done', 'found', 'wins']) {
        options[field] = [...new Set(options[field].concat(saved[field]))];
      }
      for (const [id, time] of Object.entries(saved.best)) {
        if (!options.best[id] || options.best[id] > time) options.best[id] = time;
      }
    }
    records.restore(data?.runs, options.best);
    initialized = true;
  }
  async function flush() {
    // Coalesce changes during a write and perform only one comparison at
    // a time. If another tab won a race, retain the faster of its laps.
    try {
      while (pending) {
        pending = false;
        if (!initialized) load(await read(), true);
        for (let attempt = 0; ; attempt++) {
          if (storage.mode !== 'device') throw Error('Storage unavailable');
          const data = { options: profile(options), runs: records.snapshot(options.best) };
          try {
            revision = (await storage.set(preferencesKey, data, revision)).revision;
            break;
          } catch (error) {
            if (attempt || (!String(error).includes('conflict') && !recoverable(error))) throw error;
            if (recoverable(error)) await delay(400);
            load(await read(), true);
          }
        }
        if (pending) await delay(130);
      }
    } catch {
      failed();
    }
  }
  const book = {
    options,
    records,
    save() {
      pending = true;
      return (busy ??= flush().finally(() => {
        busy = null;
      }));
    },
  };
  book.open = read()
    .then((doc) => load(doc, false))
    .catch(() => {
      initialized = false;
    })
    .finally(() => {
      book.open = null;
    });
  return book;
}

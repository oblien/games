// What the game remembers about a player: clothes, seen hints, settings, best results. Only through game.storage, never in the way of playing.
import { cleanProfile, freshProfile, noteBest } from './logic.js';

const KEY = 'profile';
export function createProfile(game, { onLoad } = {}) {
  let revision = null, timer = 0, busy = false, again = false, loaded = false;
  const api = {
    data: freshProfile(), get loaded() { return loaded; },
    /** @param {object} part */
    set(part) {
      Object.assign(api.data, part);
      api.save();
    },
    setting(key, value) {
      api.data.settings[key] = value;
      api.save();
    },
    best: (result) => {
      const r = noteBest(api.data, result);
      if (r === 'new') api.save();
      return r;
    },
    save() {
      clearTimeout(timer);
      timer = setTimeout(write, 900);
    },
    dispose() {
      clearTimeout(timer);
    },
  };
  async function write() {
    if (!game?.storage || !loaded) return;
    if (busy) return void (again = true);
    busy = true;
    try {
      const meta = await game.storage.set(KEY, structuredClone(api.data), revision);
      revision = meta?.revision ?? revision;
    } catch {
      // Another tab was faster: take its revision and write once more, next time something changes.
      try {
        revision = (await game.storage.get(KEY))?.revision ?? null;
      } catch {}
    }
    busy = false;
    if (again) (again = false), api.save();
  }
  (async () => {
    let entry = null;
    try {
      entry = await game?.storage?.get(KEY);
    } catch {}
    revision = entry?.revision ?? null;
    const old = api.data; // choices made before storage answered win over the stored ones
    const from = cleanProfile(entry?.value);
    for (const k of ['apron', 'color', 'hat']) if (old[k] !== null) from[k] = old[k];
    Object.assign(from.seen, old.seen);
    api.data = from;
    loaded = true;
    onLoad?.(from);
  })();
  return api;
}

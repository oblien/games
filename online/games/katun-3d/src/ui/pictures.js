// UI. Portraits and cards from the package, as object URLs. A missing file is only a missing picture: the drawings of icons.js take over.
import { VILLAGER_IDS } from '../data/villagers.js';
import { BLUEPRINT_IDS } from '../data/blueprints.js';

const FOLDERS = { portraits: VILLAGER_IDS, cards: BLUEPRINT_IDS };
export const portraitPath = (id) => './assets/portraits/' + id + '.webp';
export const cardPath = (id) => './assets/cards/' + id + '.webp';

/** @param {() => void} onReady after every folder that arrived */
export function createPictures(onReady) {
  const urls = new Map();
  let gone = false;
  async function one(path) {
    // ONVO wants every path as a plain string.
    const answer = await fetch(path);
    if (!answer.ok) throw Error('missing');
    const url = URL.createObjectURL(await answer.blob());
    if (gone) return URL.revokeObjectURL(url);
    urls.set(path, url);
  }
  async function folder(name) {
    const [first, ...rest] = FOLDERS[name].map((id) => './assets/' + name + '/' + id + '.webp');
    try {
      // One question tells whether the package has this folder at all.
      await one(first);
      await Promise.all(rest.map((path) => one(path).catch(() => {})));
    } catch {}
    if (!gone && urls.size) onReady();
  }
  return {
    /** @returns {string|null} */
    get: (path) => urls.get(path) ?? null,
    load: () => Object.keys(FOLDERS).reduce((before, name) => before.then(() => folder(name)), Promise.resolve()),
    dispose() {
      gone = true;
      for (const url of urls.values()) URL.revokeObjectURL(url);
    },
  };
}

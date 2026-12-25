// What a player keeps between battles: campaign stars, hints seen, favourite hero, renown. One small document in game.storage. Rules pure, tested in Node.
import { CAMPAIGN_COUNT, CHAPTERS, campaignInfo } from '../sim/maps.js';
import { HEROES } from '../sim/data.js';

const KEY = 'profile', VERSION = 1;
export const TITLES = [[0, 'New in the village'], [150, 'Fence mender'], [400, 'Gate keeper'], [800, 'Sheep counter'], [1400, 'Straw expert'], [2200, 'Bell ringer'], [3200, 'Goat diplomat'], [4600, 'Village elder'], [6500, 'Legend of the valley']];
const whole = (v, most = 1e6) => (Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);
const digits = (text) => Array.from({ length: CAMPAIGN_COUNT }, (_, i) => Math.min(3, whole(+(String(text ?? '')[i] ?? 0)))).join('');
/** Accept anything from the storage, return a full document */
export function clean(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, s = r.stats ?? {}, seen = {};
  for (const k of Object.keys(r.seen ?? {}).slice(0, 40)) if (/^[a-z]{2,12}$/.test(k)) seen[k] = 1;
  return { v: VERSION, xp: whole(r.xp), stars: digits(r.stars), seen, hero: HEROES.some((h) => h.id === r.hero) ? r.hero : '', stats: { battles: whole(s.battles), wins: whole(s.wins), sheep: whole(s.sheep), pranks: whole(s.pranks) } };
}
/** Two devices of one player: nothing that was won gets lost */
export function merge(a, b) {
  const x = clean(a), y = clean(b), top = (k) => Math.max(x.stats[k], y.stats[k]);
  return { ...x, xp: Math.max(x.xp, y.xp), stars: [...x.stars].map((c, i) => Math.max(+c, +y.stars[i])).join(''), seen: { ...y.seen, ...x.seen }, hero: x.hero || y.hero, stats: { battles: top('battles'), wins: top('wins'), sheep: top('sheep'), pranks: top('pranks') } };
}
/** Highest campaign map I may start: the one after the last map I held */
export function unlocked(p) {
  let n = 0;
  for (let i = 0; i < CAMPAIGN_COUNT; i++) if (+p.stars[i]) n = Math.min(CAMPAIGN_COUNT - 1, i + 1);
  return n;
}
/** Open maps of a room: all up to the highest anybody reached, the first of every chapter, and the large ones for five or more people */
export const isOpen = (map, highest, people = 1) => map <= highest || CHAPTERS.some((c) => c.from === map) || (people >= 5 && campaignInfo(map).big);
export const starSum = (p) => [...p.stars].reduce((n, c) => n + +c, 0);
/** @returns {{ title:string, next:string|null, share:number, left:number }} */
export function renown(xp) {
  let i = TITLES.length - 1;
  while (i > 0 && xp < TITLES[i][0]) i--;
  const from = TITLES[i][0], to = TITLES[i + 1]?.[0];
  return { title: TITLES[i][1], next: TITLES[i + 1]?.[1] ?? null, share: to ? (xp - from) / (to - from) : 1, left: to ? to - xp : 0 };
}
/**
 * A battle is over.
 * @param {object} p document @param {object} r results of match.js @param {string} me my net seat id
 * @returns {{ next:object, gained:number, lines:[string, number][], stars:number, before:string, after:string }}
 */
export function record(p, r, me) {
  const next = clean(p), row = r.rows?.find((x) => x.id === me), lines = [];
  if (!row) return { next, gained: 0, lines, stars: 0, before: renown(next.xp).title, after: renown(next.xp).title };
  const coop = r.mode !== 'feud', won = coop ? r.winner === 0 : r.winner === row.side, prizes = (r.awards ?? []).filter((a) => a.player === me).length;
  lines.push(['Battle fought', 50]);
  if (won) lines.push([coop ? 'Gate held' : 'Feud won', 40]);
  else if (!coop && r.winner < 0) lines.push(['A draw', 30]);
  if (prizes) lines.push([prizes > 1 ? 'Awards' : 'Award', 10 * prizes]);
  let fresh = 0;
  if (r.mode === 'campaign' && won) {
    const old = +next.stars[r.map] || 0;
    fresh = Math.max(0, (r.stars | 0) - old);
    if (fresh) {
      next.stars = [...next.stars].map((c, i) => (i === r.map ? String(r.stars) : c)).join('');
      lines.push([fresh > 1 ? 'New stars' : 'New star', 15 * fresh]);
    }
  }
  const gained = lines.reduce((n, l) => n + l[1], 0), before = renown(next.xp).title;
  next.xp += gained;
  next.stats.battles++;
  if (won) next.stats.wins++;
  next.stats.sheep += whole(row.sheep, 99);
  return { next, gained, lines, stars: fresh, before, after: renown(next.xp).title };
}
/** Storage with one write at a time. Works without storage as well (then everything lives as long as the page) */
export function createProgress(game, onChange = () => {}) {
  let doc = clean(null), revision = null, busy = false, dirty = false, dead = false, loaded = false;
  const store = game?.storage;
  async function pull() {
    const row = await store.get(KEY);
    revision = row?.revision ?? null;
    if (row) doc = merge(doc, row.value);
  }
  async function push() {
    if (!store || busy || dead) return void (dirty = true);
    busy = true;
    dirty = false;
    try {
      const saved = await store.set(KEY, doc, revision);
      revision = saved?.revision ?? revision;
    } catch {
      // somebody else wrote first (second tab) or no connection: take both and try once more later
      await pull().catch(() => {});
      dirty = true;
    }
    busy = false;
    if (dirty && !dead) setTimeout(() => dirty && push(), 4000);
  }
  const ready = store
    ? pull().catch(() => {}).then(() => {
        loaded = true;
        if (!dead) onChange(doc);
      })
    : Promise.resolve();
  return {
    ready,
    get doc() {
      return doc;
    },
    get loaded() {
      return loaded || !store;
    },
    see(id) {
      if (doc.seen[id]) return;
      doc = { ...doc, seen: { ...doc.seen, [id]: 1 } };
      push();
    },
    hero(id) {
      if (doc.hero === id) return;
      doc = { ...doc, hero: id };
      push();
    },
    finish(results, me) {
      const out = record(doc, results, me);
      doc = out.next;
      push();
      onChange(doc);
      return out;
    },
    dispose() {
      dead = true;
    },
  };
}
